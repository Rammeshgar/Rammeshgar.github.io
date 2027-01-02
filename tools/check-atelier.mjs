// Static contracts for the current site. Browser interactions and live tags
// are verified separately. This test is intentionally local and dependency-free.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const root=new URL('../',import.meta.url),host='https://rammeshgar.github.io';
const at=path=>new URL(path.replace(/^\//,''),root);
const read=path=>readFileSync(at(path),'utf8').replace(/\r/g,'');
let passed=0;
function check(name,run){run();passed++;console.log('PASS:',name)}
const projects=['exchange-universe','exchange-universe-monitor-case','seneschal','digital-twin','afterlight-case','qa-suite'];
const homepage=read('index.html'),owner=read('atelier/exposure.mjs');
const files=new Map(['',...projects].map(slug=>[slug?'/'+slug+'/':'/',read((slug?slug+'/':'')+'index.html')]));
const decode=text=>text.replaceAll('&amp;','&');
const blob=new Set(),titles=new Set(),descriptions=new Set();
for(const [path,h] of files){
 const scripts=[...h.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
 check(path+' headings, named controls and local jump links',()=>{
  const ids=[...h.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length,'duplicate ID on '+path);
  for (const [,id] of h.matchAll(/href="#([^"]+)"/g))assert(ids.includes(id),path+'#'+id);
  for(const [,names] of h.matchAll(/\saria-labelledby="([^"]+)"/g))for(const id of names.split(/\s+/))assert(ids.includes(id),path+' missing '+id);
  const levels=[...h.matchAll(/<h([1-6])\b/g)].map(m=>+m[1]);
  assert.equal(levels.filter(n=>n===1).length,1);assert.equal(levels[0],1);
  levels.slice(1).forEach((n,i)=>assert(n<=levels[i]+1,path+' skipped heading rank before h'+n));
  for (const [,tag] of h.matchAll(/<img\b([^>]+)>/g))assert(/\balt="[^"]*"/.test(tag),tag);
 });
 check(path+' unique search and sharing metadata',()=>{
  const meta=name=>{
   const list=[...h.matchAll(/<meta (?:name|property)="([^"]+)" content="([^"]*)"/g)].filter(m=>m[1]===name);
   assert.equal(list.length,1,path+' '+name);
   assert(list[0][2].trim());return decode(list[0][2]);
  };
  const title=decode(h.match(/<title>(.+?)<\/title>/)[1]),description=meta('description');
  assert(!titles.has(title)&&!descriptions.has(description));titles.add(title);descriptions.add(description);
  assert(title.length<=60&&description.length<=155);
  assert.equal(meta('og:title'),title);assert.equal(meta('og:description'),description);
  for(const key of ['title','description','image','image:alt'])assert.equal(meta('og:'+key),meta('twitter:'+key));
  assert.equal(meta('og:url'),host+path);assert.equal(meta('twitter:card'),'summary_large_image');
  assert.equal((h.match(/rel="canonical"/g)||[]).length,1);assert(h.includes('rel="canonical" href="'+host+path+'"'));
  const picture=new URL(meta('og:image'));assert.equal(picture.origin,host);assert(!blob.has(picture.href));blob.add(picture.href);
  const png=readFileSync(at(picture.pathname));
  assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert.equal(png.readUInt32BE(16),1200);assert.equal(png.readUInt32BE(20),630);
  assert.equal(meta('og:image:width'),'1200');assert.equal(meta('og:image:height'),'630');
  const records=scripts.filter(m=>m[1].includes('ld+json')).map(m=>JSON.parse(m[2]));
  assert(records.length>0);
  if(path==='/'){
   const graph=records[0]['@graph'],person=graph.find(n=>n['@type']==='Person'),profile=graph.find(n=>n['@type']==='ProfilePage');
   assert.equal(profile.name,title);assert.equal(profile.description,description);
   assert.equal(person.jobTitle,'Implementation and QA automation');assert.equal(person.name,'Sadeq Rezai');
   assert.equal(person['@id'],profile.mainEntity['@id']);
  }
 });
 check(path+' local media, script, font and image candidates',()=>{
  const validate=value=>{
   const url=new URL(decode(value),host+path);
   if(url.origin!==host||url.pathname.startsWith('/digital-twin-demo/'))return;
   const disk=at(decodeURIComponent(url.pathname));assert(existsSync(disk),fileURLToPath(disk));
  };
  for (const [,url] of h.matchAll(/\s(?:src|data-src|data-image|data-near)="([^"]+)"/g))validate(url);
  for(const [,set] of h.matchAll(/\s(?:srcset|imagesrcset)="([^"]+)"/g))for(const candidate of set.split(','))validate(candidate.trim().split(/\s+/)[0]);
  for(const [,url] of h.matchAll(/<link[^>]+(?:rel="(?:icon|preload|stylesheet)")[^>]+href="([^"]+)"/g))validate(url);
  for(const script of scripts)if(script[1].includes('importmap'))JSON.parse(script[2]);
  const policy=h.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/i)?.[1];
  assert(policy,'missing page policy '+path);
  for(const [,css] of h.matchAll(/<style>([\s\S]*?)<\/style>/g)){
   const digest=createHash('sha256').update(css).digest('base64');
   assert(policy.split(';').some(s=>s.trim().startsWith('style-src ')&&s.includes("'sha256-"+digest+"'")),path+' unrecognised inline CSS');
  }
 });
 if(path!=='/')check(path+' product evidence, four-part summary and contextual assistant',()=>{
  const start=h.indexOf('<h1'),intro=h.indexOf('class="study-image"'),end=h.indexOf('class="case-summary"');
  assert(start>0&&start<intro&&intro<end);
  assert.equal((h.slice(end,h.indexOf('</dl>',end)).match(/<dt\b/g)||[]).length,4);
  const topic=['exchange','monitor','seneschal','twin','afterlight','qa'][projects.indexOf(path.slice(1,-1))];
  assert(h.includes('data-studio-assistant href="/digital-twin-demo/?topic='+topic+'"'));
  assert(h.includes('sizes="')&&h.includes('srcset="')&&h.includes('fetchpriority="high"'));
  for(const [,frame] of h.matchAll(/<iframe\b([^>]+)>/g))assert(!/\ssrc=/.test(frame)&&frame.includes('data-src=')&&frame.includes('title='),frame);
 });
}
check('role, contact, work evidence and honest CV request appear at the start',()=>{
 const intro=homepage.split('<section id="exchange">')[0].split('<body')[1];
 for(const item of ['Sadeq','Rezai','FRAIA','QA automation','View work','Request CV','Contact','hero-proof','href="/qa-suite/"','mailto:rezaisadeq0@gmail.com?subject=CV%20request'])assert(intro.includes(item),item);
 assert(!/href="[^"]*(?:Desktop|Resume\.pdf|CV\.pdf)/i.test(homepage));
 assert(homepage.includes('Peroptyx'));
});
check('chapter order and complete direct project index',()=>{
 assert.deepEqual([...homepage.matchAll(/<section id="([^"]+)"/g)].map(m=>m[1]),['hello','exchange','monitor','seneschal','twin','afterlight','experience','contact']);
 const gallery=homepage.split('class="folio-grid"')[1].split('</dialog>')[0];
 assert.deepEqual([...gallery.matchAll(/<a href="\/([^"]+?)\/"/g)].map(m=>m[1]),projects);
 assert.equal((gallery.match(/<strong>/g)||[]).length,6);
 for(const slug of projects)assert(gallery.includes('/atelier/studies/'+slug+'-480.webp'));
});
check('linked test, two prerequisites and startup example have real controls',()=>{
 assert(homepage.includes('id="offset" type="range" min="0" max="12" value="0" step="1"'));
 for(const marker of ['aria-label="Build ready"','aria-label="Machine ready"','data-topic="startup"','for="offset"','data-effect="train"'])assert(homepage.includes(marker),marker);
 assert(owner.includes('offset>2'));assert(owner.includes('0.02 Ft limit.'));
 assert(files.get('/seneschal/').includes('id="windows-check"'));
});
check('reduced motion, data saver and user intent keep the first paint static',()=>{
 for(const marker of ['prefers-reduced-motion','navigator.connection?.saveData','portraitRequested',"import('./bust.mjs')","import('./orbit.mjs')","removeEventListener('deviceorientation'","document.hidden"])assert(owner.includes(marker),marker);
 assert(!/<(?:iframe|audio)\b/.test(homepage));
 assert(!homepage.includes('mascot.js')&&!homepage.includes('.glb'));
 assert(!homepage.includes('hero-scroll-native.mjs'));
 assert(read('atelier/bust.mjs').includes('sadeq-digital-twin.meshopt.glb'));
});
check('standalone source maps and inspectable archived QA record remain available',()=>{
 for(const file of ['exchange-universe/system-map-static.html','qa-suite/system-map-static.html','seneschal/flow-static.html','digital-twin/map-static.html']){
  const h=read(file);assert(!/<script\b/.test(h),file);assert(h.includes('<svg')&&h.includes('viewBox='),file);
 }
 assert(files.get('/qa-suite/').includes('Historical results only'));
});
check('preview server still limits access to public read-only files',()=>{
 const server=read('tools/serve-review.mjs');
 for(const part of ["s.startsWith('.')","target.startsWith(root+sep)","if(!['GET','HEAD'].includes(req.method))","'127.0.0.1'"])assert(server.includes(part),part);
});
console.log(passed+' local portfolio checks passed. Browser behaviour is verified separately.');
