import {atmosphere} from './danube.mjs';
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)],html=document.documentElement;
const sections=all('main section'),reduce=matchMedia('(prefers-reduced-motion:reduce)'),phone=matchMedia('(max-aspect-ratio:1/1),(max-width:720px)'),short=matchMedia('(min-aspect-ratio:1/1) and (max-height:590px)');
const contents=$('#contents'),capture=$('#capture');
const links=sections.map((s,i)=>{
 const a=document.createElement('a');a.href='#'+s.id;
 a.textContent=String(i).padStart(2,'0')+'   /   '+['Sadeq Rezai','Exchange Universe','Exchange Monitor','Seneschal','Digital Twin','Afterlight','Experience','Contact'][i];
 a.addEventListener('click',()=>contents.close());contents.querySelector('nav').append(a);return a
});
$('#index').onclick=()=>contents.showModal();
for(const dialog of [contents,capture]){
 dialog.querySelector('.close').onclick=()=>dialog.close();
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
}
all('.screen').forEach(button=>button.onclick=()=>{
 const full=capture.querySelector('img');full.src=button.dataset.image;full.alt=button.querySelector('img').alt;capture.showModal()
});
let error=false,locks=[false,false],currency=0;
const routes=[['€',400,'Frankfurt'],['£',470,'London'],['$',365,'New York']];
function calculate(){
 html.classList.toggle('error',error);
 const [symbol,rate,from]=routes[currency];
 const expected=rate*20000,amount=expected+(error?12:0),pass=Math.abs(amount-expected)<=2;
 const goal=(expected/100).toLocaleString('en-US')+' Ft';
 const row=$('.numbers').children;row[0].textContent=symbol+'100';row[1].textContent=(rate*100).toLocaleString('en-US')+' Ft';row[2].textContent=symbol+'200';
 $('#actual').textContent=(amount/100).toLocaleString('en-US')+' Ft';
 $('#result').textContent=pass?from+' → Budapest · Demo rate '+rate+' Ft / '+symbol:'Fail · Expected '+goal+'.';
 $('#test').textContent=pass?'Demo passed · '+goal+' as expected.':'Demo failed · 0.12 Ft exceeds 0.02 Ft.';
 $('.reading').textContent=pass?'✓  Conversion passed':'×  Conversion failed';
 all('.fault').forEach(el=>{el.textContent=error?'Reset demo':'Add an error';el.setAttribute('aria-pressed',String(error))})
 wake()
}
all('.fault').forEach(b=>b.onclick=()=>{error=!error;calculate()});
all('.routes button').forEach((el,i)=>el.onclick=()=>{
 currency=i;all('.routes button').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===currency)));calculate()
});
function gates(){
 const [a,b]=locks;
 all('.locks button').forEach((el,i)=>el.setAttribute('aria-pressed',String(locks[i])));
 all('.flow span').forEach((el,i)=>el.classList.toggle('on',[a,b,a&&b][i]));
 screens[1].querySelectorAll('[data-trace]').forEach(el=>{
  el.classList.toggle('lit',[a,b,a&&b,a&&b][el.dataset.trace]);
 });
 $('.flow span:last-child').textContent=a&&b?'✓  Ready':'03  Test';
 $('#gate').textContent=a&&b?'Ready · Testing can start.':a?'Waiting for the machine.':b?'Waiting for the build.':'Waiting for both.'
}
all('.locks button').forEach((el,i)=>el.onclick=()=>{locks[i]=!locks[i];gates()});
$('#reset').onclick=()=>{locks=[false,false];gates()};
function localTime(){$('#hello time').textContent=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Budapest',hour:'2-digit',minute:'2-digit'}).format(new Date())}
localTime();setInterval(localTime,30000);
const icon=path=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">'+path+'</svg>';
function control(name,label,path){const el=$(name);el.innerHTML=icon(path);el.title=label;el.setAttribute('aria-label',label)}
function theme(){
 const day=html.dataset.theme==='light';
 settings.palette=day?'daylight':'nocturne';
 previousPaint=-100;
 control('#theme',day?'Use night lighting':'Use day lighting',day?'<path d="M20 14A9 9 0 0 1 10 3a9 9 0 1 0 10 11Z"/>':'<circle cx="12" cy="12" r="4.5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>');
 wake()
}
$('#theme').onclick=()=>PortfolioTheme.toggle();
document.addEventListener('portfolio-theme-change',theme);
let paused=reduce.matches||navigator.connection?.saveData===true,frame=0,last=0,time=0;
let mx=0,my=0,active=false;
const live=new Set(),assets=new Map(),bar=$('.bar');
const sets=[0,1,4],screens=all('.instrument'),light=$('.canal div');
const air=[0,6,7].map(i=>[i,atmosphere(sections[i],i)]);
const picture=$('.canal canvas'),ctx=picture.getContext('2d');
let engine,loading,sceneName='city',sceneReady=false,filmTime=0,previousPaint=-100,playUntil=0;
const settings={palette:'nocturne',weather:'clear',intensity:44,quality:15,windows:true,parallax:false,reduced:false,worldActivity:68,worldGlow:61,worldFeature:true,musicStrength:0};
function selectPlace(){
 sceneReady=false;
 engine.select(sceneName,()=>{
  sceneReady=engine.ready();
  if(sceneReady){
   if(sceneName==='city')engine.effect('train',filmTime-1.6);
   picture.style.opacity=1
  }else picture.style.removeProperty('opacity');
  wake()
 })
}
async function loadFilm(){
 if(engine)return;
 if(!loading)loading=import('/assets/afterlight-cinema.js').then(()=>{
  engine=window.AfterlightCinema.create();selectPlace()
 }).catch(()=>{picture.style.removeProperty('opacity');$('#afterlight p').textContent='The animated scene couldn’t load. Open the case study to see the collection.'});
 return loading
}
$('#scene').onclick=async()=>{
 if(!engine)await loadFilm();
 if(!engine)return;
 sceneName=sceneName==='city'?'observatory':'city';selectPlace();
 $('#scene').textContent=sceneName==='city'?'Observatory ⇄':'Canal ⇄';
 const primary=$('.effects button');
 primary.dataset.effect=sceneName==='city'?'train':'meteor';
 primary.textContent=sceneName==='city'?'Run train':'Meteor';
 $('#afterlight p').textContent=sceneName==='city'?'Send a train across the bridge or tap the water to make ripples.':'Watch the stars from the observatory. Tap the lake to make ripples.'
};
all('.effects button').forEach(el=>el.onclick=async()=>{
 if(!engine)await loadFilm();
 if(!engine)return;
 // Explicit playback here is local and finite. It never unpauses the page.
 if(paused)playUntil=filmTime+({train:9,lantern:10,meteor:5,rain:5}[el.dataset.effect]);
 if(el.dataset.effect==='rain'){
  const rain=settings.weather!=='rain';settings.weather=rain?'rain':'clear';el.setAttribute('aria-pressed',String(rain))
 }else engine?.effect(el.dataset.effect,filmTime);
 wake()
});
$('#afterlight').addEventListener('pointerdown',e=>{
 if(!sceneReady||e.target.closest('.copy'))return;
 const r=picture.getBoundingClientRect(),scale=Math.max(r.width/960,r.height/540);
 if(e.clientY>r.bottom)return;
 if(paused)playUntil=filmTime+5;
 const x=(e.clientX-r.left+(960*scale-r.width)*.7)/scale,y=(e.clientY-r.top+(540*scale-r.height)/2)/scale;
 engine.effect(y>307?'water':'meteor',filmTime,{x,y});wake()
});
// Route lines behind each product. The monitor pulse and the two incoming
// prerequisites share the state of their corresponding demonstration.
screens.forEach((screen,index)=>{
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
 svg.setAttribute('viewBox','0 0 1000 800');svg.setAttribute('aria-hidden','true');
 const traces=index?[
  'M85 148H255L337 230H491L598 337H1120',
  'M130 660H254L397 517H568L725 360H1160',
  'M330 745H563L725 583H1060',
  'M480 102H755L945 292H1060'
 ]:[
  'M30 408H104L124 361L163 480L194 255L230 436L258 408H1090',
  'M165 198H287V147H428V174H700V113H870V184H1130',
  'M142 608H233V660H315V590H410V621H870V672H1100'
 ];
 traces.forEach((d,i)=>{
  const path=document.createElementNS(ns,'path');
  for(const [k,v] of Object.entries({d,fill:'none',stroke:index?'#7ce4d8':'#96c4ff','stroke-width':'1.4',opacity:'.45'}))path.setAttribute(k,v);
  path.dataset.trace=i;svg.append(path);
  const runner=path.cloneNode();runner.classList.add('runner');runner.setAttribute('opacity','1');runner.setAttribute('stroke-width','2.3');runner.style.animationDelay=-i*1.83+'s';svg.append(runner);
  if(index)for(const p of [0,.16,.42,.71]){
   const {x,y}=path.getPointAtLength(p*path.getTotalLength()),pin=document.createElementNS(ns,'circle');
   pin.dataset.trace=i;pin.setAttribute('cx',x);pin.setAttribute('cy',y);pin.setAttribute('r',p?3:6);pin.setAttribute('fill','#88eadb');svg.append(pin)
  }
 });screen.prepend(svg)
});
const busy=()=>document.hidden||!!$('dialog[open]');
const select=i=>i===1?'planet':'portrait';
function prepare(i){
 const name=select(i);
 if(assets.has(name))return;
 const rec={};assets.set(name,rec);
 Promise.all([import('three'),i===1?import('./orbit.mjs'):import('./bust.mjs')]).then(async([T,lib])=>{
  const canvas=document.createElement('canvas');
  const r=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
  const draw=await (lib.orbit||lib.bust)();
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();rec.lost=true;canvas.parentElement?.classList.remove('painted');canvas.hidden=true;wake()});
  canvas.addEventListener('webglcontextrestored',()=>{rec.lost=false;canvas.hidden=false;wake()});
  Object.assign(rec,{r,draw,canvas});wake()
 }).catch(e=>{rec.lost=true;console.warn('Using still artwork',e.message)})
}
function wake(){if(!frame&&!busy())frame=requestAnimationFrame(paint)}
function paint(now){
 frame=0;if(busy())return;
 const elapsed=Math.min(.064,(now-last)/1000),dt=paused?0:elapsed;last=now;time+=dt;
 const filmPlaying=live.has(5)&&sceneReady&&(!paused||filmTime<playUntil);
 if(filmPlaying)filmTime+=elapsed;
 let running=false;
 if(now-previousPaint>=33||paused){
  previousPaint=now;
  for(const [i,draw] of air)if(live.has(i))draw(time,active?mx/innerWidth:.63,active?my/innerHeight:.58,html.dataset.theme==='light');
  if(live.has(5)&&sceneReady)engine.draw(ctx,filmTime,settings,{level:0},{x:0,y:0})
 }
 if(live.has(5)){
  if(!engine&&!paused)loadFilm();
 }
 for(const i of sets){
  if(!live.has(i))continue;
  const name=select(i),rec=assets.get(name);
  if(!rec&&!paused){prepare(i);continue}
  if(!rec?.draw||rec.lost)continue;
  const host=sections[i].querySelector('.visual');
  if(rec.canvas.parentElement!==host){
   rec.canvas.parentElement?.classList.remove('painted');host.append(rec.canvas);
  }
  const w=host.clientWidth,h=host.clientHeight;
  if(!w||!h)continue;
  const dpr=Math.min(devicePixelRatio,2,Math.sqrt(3300000/(w*h)));
  if(w!==rec.w||h!==rec.h||dpr!==rec.dpr){
   rec.r.setPixelRatio(dpr);rec.r.setSize(w,h,false);Object.assign(rec,{w,h,dpr})
  }
  const narrow=phone.matches&&!short.matches;
  const x=Math.min(1,Math.max(-1,(mx/innerWidth-(narrow?.5:.73))*(narrow?2:1.75)));
  const y=Math.min(1,Math.max(-1,(my/h-.45)*2));
  rec.draw(rec.r,{w,h,dt,time,currency,active:active&&!paused,day:html.dataset.theme==='light',x,y,twin:i===4,phone:narrow,short:short.matches});
  if(!host.classList.contains('painted'))host.classList.add('painted');
  running=true
 }
 if(filmPlaying||(!paused&&(running||air.some(([i])=>live.has(i)))))wake()
}
const io=new IntersectionObserver(entries=>{
 for(const e of entries){
  const i=sections.indexOf(e.target);
  if(i===2||i===3)screens[i-2].classList.toggle('seen',e.isIntersecting);
  if(e.isIntersecting)live.add(i);else live.delete(i);
  if(i===0)bar.classList.toggle('scrolled',e.intersectionRatio<.87);
  if(e.intersectionRatio>.49)links.forEach((a,j)=>{if(j===i)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current')})
 }wake()
},{threshold:[0,.49,.87]});
sections.forEach(s=>io.observe(s));
function point(e){
 if(paused||busy())return;
 mx=e.clientX;my=e.clientY;active=true;
 const x=mx/innerWidth-.5,y=my/innerHeight-.5;
 for(const [j,el] of screens.entries())if(live.has(j+2))el.style.transform='rotateY('+x*9+'deg) rotateX('+(-y*7)+'deg)';
 if(live.has(5))light.style.transform='translate('+x*87+'%,34%)';
 wake()
}
addEventListener('pointermove',point,{passive:true});addEventListener('pointerdown',point,{passive:true});
html.addEventListener('pointerleave',()=>{active=false;wake()});addEventListener('pointerup',e=>{if(e.pointerType==='touch')active=false});
function motion(value){
 paused=value;html.classList.toggle('paused',paused);
 control('#motion',paused?'Play motion':'Pause motion',paused?'<path d="M7 4L20 12 7 20Z"/>':'<path d="M8 5v14m8-14v14"/>');
 if(paused){playUntil=0;for(const item of screens)item.style.transform='';light.style.transform=''}
 wake()
}
$('#motion').onclick=()=>motion(!paused);reduce.onchange=()=>motion(reduce.matches);
addEventListener('keydown',e=>{if(e.key==='Escape'&&!busy())motion(true)});
new MutationObserver(wake).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
document.addEventListener('visibilitychange',wake);addEventListener('resize',wake);
theme();motion(paused);calculate();
const assistant=$('.bar .ask');
let noticed=false;
for(const name of ['pointerenter','focus','click'])assistant.addEventListener(name,()=>{
 noticed=true;assistant.classList.remove('hint')
},{once:true});
setTimeout(()=>{
 if(!noticed&&!paused&&!busy()&&!reduce.matches)assistant.classList.add('hint')
},5400);
assistant.addEventListener('animationend',()=>assistant.classList.remove('hint'),{once:true});

const panels=all('.folio-panel');
function openPanel(){
 const panel=panels.find(p=>'#'+p.id===location.hash);
 for(const p of panels)if(p.open&&p!==panel)p.close();
 if(panel&&!panel.open)panel.showModal();
 if(['#home','#top'].includes(location.hash))$('#hello').scrollIntoView();
 if(location.hash==='#lab')$('#twin').scrollIntoView();
 if(location.hash==='#approach')$('#experience').scrollIntoView();
}
for(const p of panels){
 p.querySelector('.close').onclick=()=>p.close();
 p.addEventListener('click',e=>{if(e.target===p)p.close()});
 p.addEventListener('close',()=>{if(location.hash==='#'+p.id)history.replaceState(null,'',location.pathname+location.search)});
}
const galleryLink=document.createElement('a');
galleryLink.href='#work';galleryLink.textContent='All projects ↗';galleryLink.onclick=()=>contents.close();
contents.querySelector('nav').append(galleryLink);
addEventListener('hashchange',openPanel);
openPanel();
