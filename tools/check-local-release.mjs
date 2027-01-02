/* Local release qualification: checks source files, not a purported deployment. */
import assert from 'node:assert/strict';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {resolve,dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {checkSeneschal} from './check-seneschal-version.mjs';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),origin='https://rammeshgar.github.io';
const routes=['/','/exchange-universe/','/exchange-universe-monitor-case/','/seneschal/','/digital-twin/','/afterlight-case/','/qa-suite/'];
const separate=['/digital-twin-demo/','/exchange-universe-monitor/','/PC-test-automation/'];
const read=p=>readFileSync(join(root,p),'utf8');const fileFor=route=>route==='/'?'index.html':route.slice(1)+'index.html';
const results=[];const check=(name,fn)=>{try{fn();results.push({name,ok:true});console.log('PASS',name);}catch(e){results.push({name,ok:false,error:e.message});console.error('FAIL',name,e.message);}};
const titles=new Set(),descriptions=new Set();
const get=(html,name,attr='name')=>html.match(new RegExp(`<meta\\s+${attr}="${name}"\\s+content="([^"]+)"`,'i'))?.[1];
function realFile(pathname){let f=resolve(root,'.'+decodeURIComponent(pathname));if(!f.startsWith(root))return null;if(existsSync(f)&&statSync(f).isDirectory())f=join(f,'index.html');return existsSync(f)&&statSync(f).isFile()?f:null;}
function checkUrl(ref,route){if(ref.startsWith('#')||/^(?:mailto:|data:|blob:|javascript:|tel:)/i.test(ref))return true;const url=new URL(ref.replaceAll('&amp;','&'),origin+route);if(url.origin!==origin||separate.some(s=>url.pathname.startsWith(s)))return true;return !!realFile(url.pathname);}
for(const route of routes){const html=read(fileFor(route)),title=html.match(/<title>([^<]+)<\/title>/)?.[1],desc=get(html,'description'),canonical=html.match(/<link rel="canonical" href="([^"]+)"/i)?.[1];
 check(`${route} title unique and concise`,()=>{assert(title&&title.replaceAll('&amp;','&').length<=60);assert(!titles.has(title));titles.add(title);});
 check(`${route} description unique and concise`,()=>{assert(desc&&desc.length<=155);assert(!descriptions.has(desc));descriptions.add(desc);});
 check(`${route} canonical`,()=>assert.equal(canonical,origin+route));
 check(`${route} indexable`,()=>assert(!/name="robots"[^>]+content="noindex/i.test(html)));
 check(`${route} social metadata`,()=>{assert.equal(get(html,'og:url','property'),canonical);assert.equal(get(html,'og:title','property'),title);assert.equal(get(html,'twitter:title'),title);assert.equal(get(html,'og:description','property'),desc);assert.equal(get(html,'twitter:description'),desc);assert.equal(get(html,'twitter:card'),'summary_large_image');assert(get(html,'og:image:alt','property'));assert(get(html,'twitter:image:alt'));});
 check(`${route} 1200×630 social image`,()=>{const image=get(html,'og:image','property');assert.equal(get(html,'twitter:image'),image);const f=realFile(new URL(image).pathname);assert(f);const b=readFileSync(f);assert.equal(b.readUInt32BE(16),1200);assert.equal(b.readUInt32BE(20),630);});
 check(`${route} structured data parses and dates are valid`,()=>{const blocks=[...html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];assert(blocks.length);const nodes=blocks.flatMap(m=>{const v=JSON.parse(m[1]);return v['@graph']||[v];});assert(nodes.some(n=>n.url===canonical));for(const n of nodes.filter(n=>n.dateModified)){assert.match(n.dateModified,/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})$/);assert(Number.isFinite(Date.parse(n.dateModified)));}if(route==='/')assert(nodes.some(n=>n['@type']==='Person'&&n.jobTitle==='Implementation and QA automation'));else assert(nodes.some(n=>n['@type']==='Article'&&n.about));});
 check(`${route} internal asset and navigation URLs resolve`,()=>{const matches=[...html.matchAll(/\b(?:src|href|data-src|data-preview-src)="([^"]+)"/gi)].map(m=>m[1]);const missing=matches.filter(u=>!checkUrl(u,route));assert.equal(missing.length,0,missing.join(', '));});
 check(`${route} every image has alt`,()=>{for(const m of html.matchAll(/<img\b[^>]*>/gi))assert(/\balt="[^"]*"/i.test(m[0]),m[0]);});
 check(`${route} scripts and fonts retain local architecture`,()=>{for(const m of html.matchAll(/<(?:script|link)\b[^>]*(?:src|href)="([^"]+)"[^>]*>/gi)){if(m[0].includes('rel="canonical"'))continue;if(/(?:stylesheet|script\b|as="font")/i.test(m[0]))assert(!/^https?:\/\//i.test(m[1]),m[0]);}assert(html.includes('/assets/portfolio-analytics.js'));});
 check(`${route} professional content present`,()=>{if(route==='/'){assert(html.includes('Implementation &amp; QA Automation')&&html.includes('hero-proof')&&html.includes('Apr 2025 – Sep 2026')&&html.includes('Jul 2024 – Jul 2025'));}else{assert.equal((html.match(/class="case-summary"/g)||[]).length,1);for(const field of ['My role','Stack','Problem','Outcome'])assert(html.includes(`<dt>${field}</dt>`));}if(route==='/'){
    assert.match(html,/<a class="hero-proof" href="\/qa-suite\/">[\s\S]*?FRAIA/);
    assert(html.includes('href="/atelier/river.css"')&&read('atelier/river.css').includes('.hero-proof'));
    assert(html.includes('/atelier/exposure.css')&&html.includes('/atelier/exposure.mjs'));
   }else{
    assert(html.includes('/studio-professional.css'));
    assert(html.includes('/atelier/casework.css')&&html.includes('/atelier/casework.mjs'));
    assert.match(html,/<figure class="study-shot">[\s\S]*?<a class="study-image" href="([^"]+)".*?><img [^>]*?src="\1"[\s\S]*?<figcaption>[^<]+<\/figcaption>/);
   }});
}
check('Sitemap lists exactly the eight public URLs',()=>{const urls=[...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);assert.deepEqual(new Set(urls),new Set([...routes,'/digital-twin-demo/'].map(x=>origin+x)));assert.equal(urls.length,8);});
check('Robots allows public URLs and declares sitemap',()=>{const robot=read('robots.txt');assert(robot.includes('Allow: /'));assert(robot.includes('Sitemap: '+origin+'/sitemap.xml'));assert(!routes.some(r=>r!=='/'&&robot.includes('Disallow: '+r)));});
check('No runtime package dependency added',()=>{assert(!existsSync(join(root,'package.json')));assert(existsSync(join(root,'assets/space-grotesk-latin.woff2')));assert(existsSync(join(root,'assets/vendor/lenis/lenis.css')));});
check('CV is requested by email',()=>{assert(read('index.html').includes('mailto:rezaisadeq0@gmail.com?subject=CV%20request'));assert(!/href="[^\"]*(?:CV|resume)\.pdf/i.test(read('index.html')));});
const tag=process.argv.includes('--tag')?process.argv[process.argv.indexOf('--tag')+1]:undefined;const profile=process.argv.includes('--profile')?process.argv[process.argv.indexOf('--profile')+1]:undefined;
if(profile)check('Profile README local screenshots exist',()=>{const file=resolve(profile),html=readFileSync(file,'utf8');for(const m of html.matchAll(/\b(?:src|srcset)="(assets\/[^\"]+)"/g))assert(existsSync(resolve(dirname(file),m[1])),m[1]);});
try{await checkSeneschal({tag,profile});results.push({name:'Seneschal version guard',ok:true});}catch(e){results.push({name:'Seneschal version guard',ok:false,error:e.message});console.error(e.message);}
const failed=results.filter(x=>!x.ok);console.log(`${results.length-failed.length}/${results.length} local release checks passed.`);if(failed.length)process.exitCode=1;
