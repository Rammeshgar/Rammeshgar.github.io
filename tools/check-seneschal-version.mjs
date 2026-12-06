import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {resolve,dirname,join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const numberPattern=/\b(?:beta\s+|v?0\.\d+\.\d+-beta\.)(\d+)\b/gi;
const releasePattern=/^v?\d+\.\d+\.\d+-beta\.(\d+)$/i;
export function inspectVersion(text,expected,label){
  // Only explicitly identified historical validation cards and dated capture
  // captions may refer to a superseded release. Asset filenames are not claims.
  const clean=text.replace(/<article\b[^>]*data-release-history="true"[^>]*>[\s\S]*?<\/article>/gi,card=>{
    assert.match(card,/Historical validation\s*\/\s*Beta \d+/i,`${label}: unlabelled historical release`);return '';
  }).replace(/<figcaption\b[^>]*>[\s\S]*?<\/figcaption>/gi,caption=>/Captured from Beta \d+,[^<]*\b20\d{2}\b/i.test(caption)?'':caption)
    .replace(/\b(?:src|srcset)="[^"]*"/gi,'').replace(/<!--.*?-->/gs,'');
  const wrong=[...clean.matchAll(numberPattern)].filter(x=>Number(x[1])!==expected);
  assert.equal(wrong.length,0,`${label}: ${wrong.map(x=>x[0]).join(', ')} is stale; expected Beta ${expected}`);
  return true;
}
export async function resolveTag(explicit){
  if(explicit){assert.match(explicit,releasePattern,'Provide the exact known release tag, e.g. v0.2.1-beta.30');return explicit;}
  const response=await fetch('https://api.github.com/repos/Rammeshgar/seneschal/releases?per_page=30',{headers:{Accept:'application/vnd.github+json','User-Agent':'Working-Studio-release-check'},signal:AbortSignal.timeout(20000)});
  if(!response.ok)throw Error(`GitHub release lookup failed (${response.status}); use --tag only for offline verification against a known tag.`);
  const releases=(await response.json()).filter(r=>!r.draft&&r.published_at&&releasePattern.test(r.tag_name)).sort((a,b)=>Date.parse(b.published_at)-Date.parse(a.published_at));
  assert(releases.length,'No public beta release found');return releases[0].tag_name;
}
export async function checkSeneschal({tag,profile}={}){
  const actual=await resolveTag(tag),expected=Number(actual.match(releasePattern)[1]);
  const directories=['seneschal','exchange-universe','exchange-universe-monitor-case','digital-twin','afterlight-case','qa-suite'];
  const files=['index.html','README.md',...directories.flatMap(dir=>readdirSync(join(root,dir)).filter(x=>x.endsWith('.html')).map(x=>dir+'/'+x))];
  for(const name of files)inspectVersion(readFileSync(join(root,name),'utf8'),expected,name);
  for(const name of ['index.html','seneschal/index.html','README.md'])assert.match(readFileSync(join(root,name),'utf8'),new RegExp(`Beta ${expected}\\b`,'i'),`${name}: current release missing`);
  assert(readFileSync(join(root,'seneschal/index.html'),'utf8').includes('/releases/tag/'+actual),'Current release link missing');
  if(profile)inspectVersion(readFileSync(resolve(profile),'utf8'),expected,profile);
  assert.throws(()=>inspectVersion(`<p>Beta ${expected-1} is current</p>`,expected,'negative fixture'),/stale/);
  assert(inspectVersion(`<figcaption>Captured from Beta ${expected-1}, November 2026.</figcaption>`,expected,'historical fixture'));
  console.log(`PASS Seneschal ${actual} (${tag?'explicit offline release':'live GitHub release'}); ${files.length+(profile?1:0)} files and historical/stale fixtures checked`);
  return actual;
}
if(import.meta.url===pathToFileURL(resolve(process.argv[1])).href){const args=process.argv.slice(2),get=arg=>args.includes(arg)?args[args.indexOf(arg)+1]:undefined;await checkSeneschal({tag:get('--tag'),profile:get('--profile')});}
