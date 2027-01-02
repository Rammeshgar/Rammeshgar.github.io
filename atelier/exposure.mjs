import {atmosphere} from './danube.mjs?v=river2';
import {crossings} from './crossings.mjs';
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
 const full=capture.querySelector('img');
 const agent=button.closest('#seneschal');
 full.src=button.dataset.image;
 full.alt=agent?'Agent board showing sample tasks across planned, active and completed columns':'Smoke, regression and conversion timelines in Exchange Monitor';
 $('#image-caption').textContent=agent?'Seneschal · Sample tasks on the agent board':'Exchange Monitor · Recorded dashboard, separate from the demo';
 capture.showModal()
});
let offset=0,locks=[false,false],currency=0;
const routes=[['€',400,'Frankfurt','EUR'],['£',470,'London','GBP'],['$',365,'New York','USD']];
const slider=$('#offset'),dial=$('.needle'),fault=$('.fault');
const money=new Intl.NumberFormat('en-US',{maximumFractionDigits:2});
const svgNS='http://www.w3.org/2000/svg';
function path(parent,d,attrs){
 const node=document.createElementNS(svgNS,'path');
 for(const [k,v] of Object.entries({d,...attrs}))node.setAttribute(k,v);
 parent.append(node);return node
}
function markScale(){
 const divisions=document.createDocumentFragment();
for(let j=0;j<=60;j++){
 const major=j%5===0,angle=j*4-120;
 path(divisions,'M280 63v'+(major?15:7),{transform:'rotate('+angle+' 280 271)',opacity:major?.9:.38,'stroke-width':major?2:1});
 if(j%10===0){
  const n=document.createElementNS(svgNS,'text'),r=angle*Math.PI/180;
  n.setAttribute('x',280+157*Math.sin(r));n.setAttribute('y',277-157*Math.cos(r));
  n.setAttribute('text-anchor','middle');n.setAttribute('stroke','none');n.setAttribute('fill',j===10?'var(--ok)':'currentColor');
  n.textContent=(j/500).toFixed(2);divisions.append(n);
 }
}
 $('#divisions').append(divisions)
}
// The check operates on hundredths of a forint, so exactly .02 passes.
function calculate(){
 const [symbol,rate,from,code]=routes[currency];
 const expected=rate*20000,amount=expected+offset,pass=Math.abs(amount-expected)<=2;
 const difference=(offset/100).toFixed(2);
 html.classList.toggle('error',!pass);
 const row=$('.numbers').children;row[0].textContent=symbol+'100';row[1].textContent=money.format(rate*100)+' Ft';row[2].textContent=symbol+'200';
 $('#actual').textContent=money.format(amount/100)+' Ft';
 $('.map-note b').textContent=code;
 $('#result').textContent=from+' → Budapest · '+(offset?pass?'Within 0.02 Ft.':'Off by '+difference+' Ft.':'Demo rate '+rate+' Ft / '+symbol);
 $('#test').textContent=(pass?'Pass':'Fail')+' · '+difference+' Ft '+(pass?'≤':'>')+' 0.02 Ft limit.';
 $('#test').setAttribute('aria-label',(pass?'Pass. ':'Fail. ')+difference+' forints '+(pass?'is within':'exceeds')+' the limit of 0.02 forints.');
 $('#delta').textContent=difference;
 $('#verdict').textContent=pass?'Pass':'Fail';
 dial.setAttribute('transform','rotate('+(offset*20-120)+' 280 271)');
 slider.value=String(offset);slider.setAttribute('aria-valuetext',difference+' Ft, '+(pass?'pass':'fail'));
 slider.style.setProperty('--pos',offset/12*100+'%');
 fault.textContent=offset?'Reset demo':'Add 0.12 Ft';
 fault.setAttribute('aria-describedby','result');
 wake()
}
fault.onclick=()=>{offset=offset?0:12;calculate()};
slider.oninput=()=>{offset=slider.valueAsNumber;calculate()};
all('.routes button').forEach((el,i)=>el.onclick=()=>{
 currency=i;all('.routes button').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===currency)));calculate()
});
const diagram=$('.network'),traces=$('#filaments');
function traceWires(){
 const fragment=document.createDocumentFragment();
 for(let i=0;i<2;i++){
 const y=i?332:108;
 for(let j=-13;j<=13;j++){
  const bend=j*5;
  path(fragment,'M104 '+(y+bend*.66)+' C318 '+(y+bend*1.35)+' 261 '+(220-bend*.86)+' 458 '+(220+bend*.48),{'data-line':i,opacity:j%5?.21:.51,'stroke-width':j%5?.9:1.3});
 }
}
 traces.append(fragment)
}
function gates(){
 const [a,b]=locks;
 all('.locks button').forEach((el,i)=>el.setAttribute('aria-pressed',String(locks[i])));
 all('[data-line]').forEach(el=>el.classList.toggle('lit',locks[el.dataset.line]));
 diagram.classList.toggle('ready',a&&b);
 $('.agent b').textContent=a&&b?'Ready':'Blocked';
 $('#gate').textContent=a&&b?'Ready · Testing can start.':a?'Waiting for the machine.':b?'Waiting for the build.':'Waiting for both.';
 $('#reset').disabled=!a&&!b
}
all('.locks button').forEach((el,i)=>el.onclick=()=>{locks[i]=!locks[i];gates()});
$('#reset').onclick=()=>{locks=[false,false];gates();$('.locks button').focus({preventScroll:true})};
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
const live=new Set(),assets=new Map();
const sets=[0,1,4],screens=all('.instrument'),light=$('.canal div');
const air=[0,6,7].map(i=>[i,atmosphere(sections[i],i)]);
const picture=$('.canal canvas'),ctx=picture.getContext('2d');
let engine,loading,sceneName='city',sceneReady=false,filmTime=0,previousPaint=-100,playUntil=0;
const settings={palette:'nocturne',weather:'clear',intensity:44,quality:15,windows:true,parallax:false,reduced:false,worldActivity:68,worldGlow:61,worldFeature:true,musicStrength:0};
let filmRevision=0,sceneLoaded=Promise.resolve(false),settleScene;
const film=$('#afterlight'),sceneLink=$('#scene'),caption=film.querySelector('p');
const sceneCopy={
 city:'Tap the canal for ripples, the glasshouse for light, or send a train across the bridge.',
 observatory:'Tap the lake for ripples, switch the lights or send a meteor across the sky.'
};
function filmFailure(){
 sceneReady=false;
 picture.style.removeProperty('opacity');
 film.removeAttribute('aria-busy');
 caption.textContent='The moving scene couldn’t load. The case study has the full collection.';
 $('.effects').hidden=true;sceneLink.hidden=true
}
function selectPlace(){
 if(!engine)return;
 const generation=++filmRevision;
 settleScene?.(false);
 sceneReady=false;film.setAttribute('aria-busy','true');
 sceneLoaded=new Promise(resolve=>{
  settleScene=resolve;
  engine.select(sceneName,()=>{
   if(generation!==filmRevision){resolve(false);return}
   sceneReady=engine.ready();film.removeAttribute('aria-busy');
   if(sceneReady){
    $('.effects').hidden=false;sceneLink.hidden=false;
    const primary=$('.effects button'),city=sceneName==='city';
    primary.dataset.effect=city?'train':'meteor';primary.textContent=city?'Run train':'Meteor';
    sceneLink.textContent=city?'Observatory ⇄':'Canal ⇄';
    caption.textContent=sceneCopy[sceneName];
    $('[data-effect=light]').setAttribute('aria-pressed','true');
    if(city&&!paused)engine.effect('train',filmTime-1.6);
    previousPaint=-100;picture.style.opacity=1;
   }else filmFailure();
   resolve(sceneReady);wake()
  })
 })
}
async function loadFilm(){
 if(!loading)loading=import('/assets/afterlight-cinema.js').then(()=>{
  engine=window.AfterlightCinema.create();selectPlace()
 }).catch(filmFailure);
 await loading;return sceneLoaded
}
sceneLink.onclick=async()=>{
 if(!engine&&!(await loadFilm()))return;
 sceneName=sceneName==='city'?'observatory':'city';selectPlace()
};
async function perform(kind,point){
 if(!sceneReady&&!(await loadFilm()))return;
 if(kind==='rain'){
  const rain=settings.weather!=='rain';settings.weather=rain?'rain':'clear';
  $('[data-effect=rain]').setAttribute('aria-pressed',String(rain))
 }else{
  if(kind==='light'){
   const lights=$('[data-effect=light]');
   lights.setAttribute('aria-pressed',String(lights.getAttribute('aria-pressed')!=='true'))
  }
  engine.effect(kind,filmTime,point)
 }
 if(paused){
  // A deliberate action plays only this brief effect. The global pause stays on.
  const length={train:9,lantern:10,meteor:5,rain:5,water:4,light:0}[kind]||0;
  playUntil=Math.max(playUntil,filmTime+length)
 }
 previousPaint=-100;wake()
}
all('.effects button').forEach(el=>el.onclick=()=>perform(el.dataset.effect));
film.addEventListener('click',e=>{
 if(e.target.closest('.copy'))return;
 const r=picture.getBoundingClientRect(),scale=Math.max(r.width/960,r.height/540);
 if(e.clientY>r.bottom||e.clientY<r.top)return;
 const x=(e.clientX-r.left+(960*scale-r.width)*.7)/scale,y=(e.clientY-r.top+(540*scale-r.height)/2)/scale;
 const city=sceneName==='city';
 if(x>(city?718:636)&&y>240)return perform('light');
 if(y>(city?350:300))return perform('water',{x,y});
 if(y>258&&city)return perform('train');
 return perform(y>151?'lantern':'meteor')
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
 if(now-previousPaint>=(phone.matches?49:33)||paused){
  previousPaint=now;
  for(const [i,draw] of air)if(live.has(i))draw(time,tiltOn ? .5+tiltX*.4 : active?mx/innerWidth:.63,tiltOn ? .5+tiltY*.4 : active?my/innerHeight:.58,html.dataset.theme==='light');
  if(live.has(5)&&sceneReady)engine.draw(ctx,filmTime,settings,{level:0},{x:0,y:0})
 }
 if(live.has(5)){
  if(!loading&&!paused)loadFilm();
 }
 for(const i of sets){
  if(!live.has(i))continue;
  const name=select(i),rec=assets.get(name);
  if(!rec&&!paused&&(name==='planet'||portraitRequested||i===4)){prepare(i);continue}
  if(!rec?.draw||rec.lost)continue;
  if(!paused&&now-rec.lastFrame<(phone.matches?30:15)){running=true;continue}
  const step=rec.lastFrame ? Math.min(.075,(now-rec.lastFrame)/1000) : dt;
  rec.lastFrame=now;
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
  const x=tiltOn?tiltX:Math.min(1,Math.max(-1,(mx/innerWidth-(narrow?.5:.73))*(narrow?2:1.75)));
  const y=tiltOn?tiltY:Math.min(1,Math.max(-1,((my-host.getBoundingClientRect().top)/h-.45)*2));
  rec.draw(rec.r,{w,h,dt:paused?0:step,time,currency,error:offset>2,active:(active||tiltOn)&&!paused,day:html.dataset.theme==='light',x,y,twin:i===4,phone:narrow,short:short.matches});
  if(!host.classList.contains('painted'))host.classList.add('painted');
  running=true
 }
 if(filmPlaying||(!paused&&(running||air.some(([i])=>live.has(i)))))wake()
}
const io=new IntersectionObserver(entries=>{
 for(const e of entries){
  const i=sections.indexOf(e.target);
  if(i===5&&e.isIntersecting)picture.parentElement.classList.add('near');
  if(i===2||i===3)screens[i-2].classList.toggle('seen',e.isIntersecting);
  // Avoid waking WebGL when only the boundary intersects the viewport.
  const visible=e.isIntersecting && e.intersectionRatio >= (i===1 ? .16 : .005);
  if(visible)live.add(i);else live.delete(i);
  
  if(e.intersectionRatio>.49)links.forEach((a,j)=>{if(j===i)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current')})
 }wake()
},{threshold:[0,.005,.16,.49,.87]});
sections.forEach(s=>io.observe(s));
// Still views are sufficient for no-motion mode and slow or unsupported GPUs.
const nearby=new IntersectionObserver(entries=>{
 for(const e of entries)if(e.isIntersecting){
  e.target.classList.add('approaching');nearby.unobserve(e.target);
  if(e.target===sections[2])markScale();
  if(e.target===sections[3])traceWires();
 }
},{rootMargin:'-1px 0px'});
for(const i of [1,2,3,4])nearby.observe(sections[i]);
// A tap on a portrait, pointer movement, or a tilt enables 3D. Scrolling
// past the portrait on a phone shouldn't start the model download.
let portraitRequested=false;
function requestPortrait(){
 if(paused||busy()||portraitRequested)return;
 portraitRequested=true;
 wake();
}
function point(e){
 if(paused||busy()||e.pointerType==='touch'&&tiltOn)return;
 if(e.type==='pointermove'&&e.pointerType==='touch')return;
 if(e.target.closest('dialog,header')){if(active)neutral();return}
 // A first pointer event can precede the initial IntersectionObserver callback.
 // Use the hit section here. The observer still gates loading and painting.
 if(e.target.closest('#hello,#twin')&&!e.target.closest('button,a'))requestPortrait();
 mx=e.clientX;my=e.clientY;active=true;
 moveLayers(mx/innerWidth-.5,my/innerHeight-.5);
 wake()
}
function moveLayers(x,y){
 for(const [j,el] of screens.entries())if(live.has(j+2))el.style.transform='rotateY('+x*4+'deg) rotateX('+(-y*3)+'deg)';
 if(live.has(5))light.style.transform='translate('+x*87+'%,34%)';
}
function neutral(){
 active=false;
 for(const el of screens)el.style.transform='';
 light.style.transform='';
}
addEventListener('pointermove',point,{passive:true});
addEventListener('pointerdown',point,{passive:true});
html.addEventListener('pointerleave',()=>{neutral();wake()});
for(const event of ['pointerup','pointercancel'])addEventListener(event,e=>{if(e.pointerType==='touch'&&!tiltOn)neutral()});

let updateCrossing=null;
function refreshCrossing(){
 if(updateCrossing)return updateCrossing();
 if(scrollY<=0)return;
 updateCrossing=crossings(sections,phone,reduce);
 removeEventListener('scroll',refreshCrossing)
}
addEventListener('scroll',refreshCrossing,{passive:true});

const tilt=$('#tilt'),tiltStatus=$('#tilt-status'),sensor=window.DeviceOrientationEvent;
tilt.hidden=!(window.isSecureContext && sensor && (navigator.maxTouchPoints||matchMedia('(pointer:coarse)').matches));
let tiltOn=false,reference=null,tiltX=0,tiltY=0,noReading,subscribed=false;
const clamp=v=>Math.max(-1,Math.min(1,v));
function orient(e){
 if(!tiltOn||busy()||paused||!Number.isFinite(e.beta)||!Number.isFinite(e.gamma))return;
 const angle=(screen.orientation?.angle??window.orientation??0)*Math.PI/180;
 const beta=e.beta*Math.PI/180,gamma=e.gamma*Math.PI/180;
 // Project gravity onto the screen axes. This avoids wraparound at +/-180.
 const side=Math.sin(gamma)*Math.cos(beta),up=Math.sin(beta);
 const x=side*Math.cos(angle)+up*Math.sin(angle),y=up*Math.cos(angle)-side*Math.sin(angle);
 if(!reference){reference={x,y};clearTimeout(noReading);requestPortrait()}
 const filter=d=>Math.sign(d)*Math.max(0,Math.abs(d)-.013);
 tiltX+=.19*(clamp(filter(x-reference.x)*3.2)-tiltX);
 tiltY+=.19*(clamp(filter(y-reference.y)*3.6)-tiltY);
 moveLayers(tiltX*.6,tiltY*.6);wake();
}
function syncSensor(){
 const wanted=tiltOn&&!busy()&&!paused;
 if(wanted===subscribed)return;
 subscribed=wanted;reference=null;tiltX=tiltY=0;clearTimeout(noReading);
 if(wanted){
  addEventListener('deviceorientation',orient,{passive:true});
  noReading=setTimeout(()=>{if(!reference)setTilt(false,'No tilt signal. Check motion access in your browser settings.')},5000);
 }else{
  removeEventListener('deviceorientation',orient);neutral();
 }
}
function setTilt(on,message=''){
 tiltOn=on;tilt.setAttribute('aria-pressed',String(on));
 tiltStatus.textContent=message;
 syncSensor();wake();
}
tilt.onclick=async()=>{
 if(tiltOn){setTilt(false);return}
 tilt.disabled=true;
 try{
  if(typeof sensor.requestPermission==='function'&&await sensor.requestPermission()!=='granted'){
   setTilt(false,'Motion access was declined. Touch controls still work.');return;
  }
  if(paused)return;
  setTilt(true);contents.close();
 }catch{setTilt(false,'Tilt is unavailable in this browser. Touch controls still work.')}
 finally{tilt.disabled=paused}
};
screen.orientation?.addEventListener?.('change',()=>{reference=null;tiltX=tiltY=0});
function motion(value){
 paused=value;html.classList.toggle('paused',paused);
 control('#motion',paused?'Play motion':'Pause motion',paused?'<path d="M7 4L20 12 7 20Z"/>':'<path d="M8 5v14m8-14v14"/>');
 if(paused){playUntil=0;neutral();setTilt(false,tilt.hidden?'':'Resume motion to use phone tilt.')}
 else if(!tiltOn)tiltStatus.textContent='';
 tilt.disabled=paused;
 refreshCrossing();hintState();wake();
}
$('#motion').onclick=()=>{motion(!paused);if(!paused)requestPortrait()};
reduce.onchange=()=>motion(reduce.matches);
addEventListener('keydown',e=>{if(e.key==='Escape'&&!busy())motion(true)});
function visibility(){
 syncSensor();hintState();wake();
}
new MutationObserver(visibility).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
document.addEventListener('visibilitychange',visibility);addEventListener('resize',wake);

const assistant=$('.bar .ask');
let noticed=false,hintTimer,hintCount=0;
function hintState(){
 clearTimeout(hintTimer);
 assistant.classList.remove('hint');
 if(noticed||paused||busy()||reduce.matches||hintCount>=3)return;
 hintTimer=setTimeout(()=>{
  if(noticed||paused||busy()||reduce.matches)return;
  hintCount++;assistant.classList.add('hint');
  hintTimer=setTimeout(hintState,1750);
 },hintCount?14000:4200);
}
for(const launcher of all('[data-studio-assistant]'))launcher.addEventListener('click',()=>{
 noticed=true;hintState()
},{once:true});
theme();motion(paused);calculate();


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
