import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
let count=0;const check=(name,run)=>{run();count++;console.log('PASS:',name);};
const code=read('assets/portfolio-theme.js');
function fixture({dark=false,saved=null,denied=false,embedded=false,layout='',body=true}={}){
 const events={},docs={},messages=[],writes=[],buttons=[];
 const icon={textContent:''};
 const make=tag=>({tagName:tag.toUpperCase(),dataset:{},style:{},attrs:{},handlers:{},hidden:true,classList:{add(){}},setAttribute(k,v){this.attrs[k]=String(v);if(k==='data-theme-toggle')buttons.push(this);},querySelector:()=>icon,append(){},prepend(){},closest(){return this;},addEventListener(name,fn){this.handlers[name]=fn;}});
 const button=make('button');buttons.push(button);
 const root=make('html'),bodyNode=make('body'),meta=make('meta');
 const parent={postMessage(){}},frame={tagName:'IFRAME',contentWindow:{postMessage:(data,origin)=>messages.push({data,origin})}};
 const system={matches:dark,addEventListener:(_name,fn)=>events.system=fn};
 const document={documentElement:root,body:body?bodyNode:null,readyState:'loading',querySelector:q=>q==='meta[name="theme-color"]'?(document.body?meta:null):q==='[data-theme-toggle]'?button:null,querySelectorAll:q=>q==='[data-theme-toggle]'?buttons:q==='iframe'?[frame]:[],addEventListener:(name,fn)=>{(docs[name]??=[]).push(fn);},dispatchEvent:event=>{for(const fn of docs[event.type]||[])fn(event);},createElement:make,getElementById:()=>null};
 // This fixture advances local clock time without relying on the runner's time zone.
 let now=new Date(2027,0,2,dark?22:12,0,0);
 class TestDate extends Date{constructor(...args){super(...(args.length?args:[now.getTime()]));}}
 const context={document,Date:TestDate,setInterval(fn,delay){assert.equal(delay,30000);events.tick=fn;},localStorage:{getItem(){if(denied)throw Error('Storage denied');return saved;},setItem(k,v){if(denied)throw Error('Storage denied');writes.push([k,v]);}},matchMedia:()=>system,addEventListener:(name,fn)=>events[name]=fn,location:{origin:'http://fixture.local',pathname:'/qa-suite/guide.html',search:layout?'?layout='+layout:''},URLSearchParams,CustomEvent:class{constructor(type,options){this.type=type;this.detail=options.detail;}}};
 context.window=context;context.parent=embedded?parent:context;
 vm.runInNewContext(code,context,{timeout:1000});
 return{api:context.PortfolioTheme,root,body:bodyNode,button,icon,meta,events,docs,messages,writes,system,parent,context,document,ready(){document.body=bodyNode;for(const fn of docs.DOMContentLoaded||[])fn();},toggle(){docs.click[0]({target:button});},at(hour,minute=0,day=2){now=new Date(2027,0,day,hour,minute);events.tick();},message(data,{source=parent,origin='http://fixture.local'}={}){events.message({data,source,origin});}};
}
check('first visit uses the local clock before body and updates later theme-color metadata',()=>{for(const dark of [false,true]){const f=fixture({dark,body:false});assert.equal(f.root.dataset.theme,dark?'dark':'light');assert.equal(f.root.style.colorScheme,dark?'dark':'light');assert.equal(f.meta.attrs.content,undefined);f.ready();assert.equal(f.body.dataset.theme,f.root.dataset.theme);assert.equal(f.meta.attrs.content,dark?'#0b1120':'#f1efea');}});
check('a current manual choice survives reload, midnight and the same night period',()=>{
 const f=fixture({dark:true,saved:'{"theme":"light","period":"2027:1:2:night"}'});f.ready();
 assert.equal(f.api.current,'light');f.at(1,0,3);assert.equal(f.api.current,'light');
 f.toggle();assert.equal(f.api.current,'dark');assert.equal(f.button.attrs['aria-pressed'],'true');
 assert.equal(f.button.attrs['aria-label'],'Dark theme');assert.equal(f.meta.attrs.content,'#0b1120');
 assert.deepEqual(JSON.parse(f.writes.at(-1)[1]),{theme:'dark',period:'2027:1:2:night'});
 assert.equal(fixture({dark:true,saved:f.writes.at(-1)[1]}).api.preference,'dark');
 assert.equal(fixture({dark:false,saved:f.writes.at(-1)[1]}).api.preference,null);
});
check('manual changes expire exactly at 07:00 and 19:00 local time',()=>{
 const f=fixture();f.at(6,59);assert.equal(f.api.current,'dark');f.api.set('light');
 f.at(7);assert.equal(f.api.preference,null);assert.equal(f.api.current,'light');
 f.at(18,59);f.api.set('dark');assert.equal(f.api.preference,'dark');
 f.at(19);assert.equal(f.api.preference,null);assert.equal(f.api.current,'dark');
 f.at(7,0,3);assert.equal(f.api.current,'light');
});
check('storage denial still permits a local manual theme without throwing',()=>{const f=fixture({dark:true,denied:true});f.ready();f.toggle();assert.equal(f.api.current,'light');assert.equal(f.writes.length,0);});
check('invalid stored values are ignored and same-origin storage updates synchronize',()=>{const f=fixture({saved:'private'});assert.equal(f.api.current,'light');f.events.storage({key:'unrelated',newValue:'dark'});assert.equal(f.api.current,'light');f.events.storage({key:'studio-local-theme-override-v1',newValue:'{"theme":"dark","period":"2027:1:2:day"}'});assert.equal(f.api.current,'dark');f.events.storage({key:'studio-local-theme-override-v1',newValue:null});assert.equal(f.api.preference,null);assert.equal(f.api.current,'light');});
check('frame relay is same-origin actual-parent-only and has no playback fields',()=>{const f=fixture({embedded:true});f.ready();f.message({type:'portfolio-theme',theme:'dark'},{source:{}});assert.equal(f.api.current,'light');f.message({type:'portfolio-theme',theme:'dark'},{origin:'https://forged.invalid'});assert.equal(f.api.current,'light');f.message({type:'portfolio-theme',theme:'private'});assert.equal(f.api.current,'light');f.message({type:'portfolio-theme',theme:'dark'});assert.equal(f.api.current,'dark');assert.equal(f.writes.length,0);for(const {data,origin}of f.messages){assert.equal(origin,'http://fixture.local');assert.deepEqual(Object.keys(data).sort(),['theme','type']);}});
check('new iframe load receives effective theme without loading an iframe itself',()=>{const f=fixture({saved:'{"theme":"dark","period":"2027:1:2:day"}'});f.ready();const sent=[];f.docs.load[0]({target:{tagName:'IFRAME',contentWindow:{postMessage:(data,origin)=>sent.push({data,origin})}}});assert.equal(sent[0].data.theme,'dark');assert(!code.includes('.src='));});
check('standalone QA theme has one click owner and does not double-toggle',()=>{const f=fixture();f.ready();f.document.getElementById=()=>f.button;const listener=read('qa-suite/guide.js').split('\n').find(line=>line.includes("getElementById('theme').addEventListener"));vm.runInNewContext(listener,f.context,{timeout:1000});f.button.handlers.click();f.toggle();assert.equal(f.api.current,'dark');assert.equal(f.writes.length,1);assert.equal(f.icon.textContent,'☀');});
function contrast(a,b){const rgb=s=>s.match(/[a-f\d]{2}/gi).map(v=>{const n=parseInt(v,16)/255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4;});const luminance=s=>rgb(s).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);const x=luminance(a),y=luminance(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
const palette=read('assets/palette-02.css');
function tokens(dark=false){
 const parse=block=>Object.fromEntries([...block.matchAll(/--([a-z-]+):\s*([^;]+);/g)].map(m=>[m[1],m[2].trim()]));
 const normal=parse(palette.match(/:root \{([\s\S]*?)\n\}/)[1]);
 return dark?{...normal,...parse(palette.match(/:root\[data-theme=dark\] \{([\s\S]*?)\n\}/)[1])}:normal;
}
function color(map,key){let value=map[key];for(let i=0;i<8&&value?.startsWith('var(');i++)value=map[value.slice(6,-1)];assert(/^#[a-f\d]{6}$/i.test(value),key+': '+value);return value.slice(1);}
function tokenPairs(pairs,min=4.5){for(const dark of [false,true]){const t=tokens(dark);for(const[fg,bg]of pairs)assert(contrast(color(t,fg),color(t,bg))>=min,(dark?'dark ':'light ')+fg+'/'+bg);}}
check('named normal text and focus pairs meet AA; control borders meet 3:1',()=>{tokenPairs([['foreground','surface'],['secondary','surface'],['secondary','surface-raised'],['accent','surface'],['accent','surface-raised'],['action-fg','action-bg'],['inverse-fg','inverse-bg'],['inverse-muted','inverse-bg']]);tokenPairs([['control-border','surface'],['control-border','surface-raised'],['focus','surface']],3);});
check('raised sage cards and moss contact text meet AA; panel edges remain distinct',()=>{tokenPairs([['card-foreground','card-surface'],['card-secondary','card-surface'],['card-secondary','card-inset'],['contact-ink','contact-surface'],['contact-muted','contact-surface'],['contact-accent','contact-surface'],['contact-action-ink','contact-action']]);tokenPairs([['card-border','card-surface'],['contact-line','contact-surface']],3);});
check('homepage and six cases use the early theme owner, with local CSS and no remote fonts',()=>{
 for(const route of ['', 'exchange-universe/','exchange-universe-monitor-case/','seneschal/','digital-twin/','qa-suite/','afterlight-case/']){
  const h=read(route+'index.html');
  assert(h.includes('portfolio-theme.js')&&h.indexOf('portfolio-theme.js')<h.indexOf('<body'),route);
  assert(h.includes('data-page-theme')&&h.includes('name="theme-color"'),route);
  assert(h.includes(route?'/atelier/casework.css':'/atelier/river.css'),route);
  assert(!h.includes('fonts.googleapis.com')&&!h.includes('fonts.gstatic.com'),route);
 }
 for(const route of ['exchange-universe','seneschal','qa-suite','digital-twin'])for(const page of ['system-map','guide']){
  const file=route+'/'+page+'.html',h=read(file);
  assert(h.includes('portfolio-theme.js')&&h.includes('portfolio-theme.css'),file);
  assert(h.indexOf('portfolio-theme.js')<h.indexOf('<body')&&h.includes("connect-src 'none'"),file);
 }
});
check('Twin case preserves its source and keeps the assistant separate',()=>{
 const h=read('digital-twin/index.html');
 assert(h.includes('data-studio-assistant href="/digital-twin-demo/"'));
 assert(h.includes('/studio-assistant.mjs')&&!h.includes('mascot.js'));
 assert(read('tools/vendor/twin-case.original.html').includes('id="architecture"'));
});
check('static map exports remain script-free and hero timeline owner is unchanged',()=>{for(const file of ['exchange-universe/system-map-static.html','qa-suite/system-map-static.html','seneschal/flow-static.html','digital-twin/map-static.html']){assert(!/<script\b/.test(read(file)),file);assert(!read(file).includes('portfolio-theme.js'));}const hero=read('hero-scroll-native.mjs');assert(hero.includes('new ViewTimeline'));assert(!/scrollY|scrollTop/.test(hero));assert(!code.includes('requestAnimationFrame'));});
check('original hero accents retain readable text and action contrast in both themes',()=>{tokenPairs([['foreground','surface'],['secondary','surface'],['accent','surface'],['action-fg','action-bg']]);});
check('shared hover and keyboard focus pairs meet AA in light, dark and moss footer',()=>{tokenPairs([['surface','accent'],['contact-action-ink','contact-action']]);});
check('warm Twin reading surface, copper emphasis and sage action stay readable in both themes',()=>{tokenPairs([['card-foreground','card-surface'],['card-secondary','card-surface'],['accent','card-surface'],['action-fg','action-bg']]);tokenPairs([['card-border','card-surface']],3);});
console.log(count+' shared theme, persistence, contrast, isolation and delivery checks passed. No audio, providers or real services were invoked.');
