// The Danube thread continues across each scene cut. One small transparent
// surface travels between boundaries. It never changes scroll or focus.
const clamp=x=>Math.min(1,Math.max(0,x));
const ease=t=>t*t*(3-2*t);
const arc=Math.PI*2;
const tones=['244,191,154','173,208,255','152,229,226','184,182,251','248,195,169','176,213,250','245,194,139'];
const bends=[.43,.57,.45,.52,.62,.48,.54];

export function crossings(chapters,phone,reduce){
 const main=chapters[0].parentNode;
 const canvas=document.createElement('canvas');
 canvas.setAttribute('aria-hidden','true');
 canvas.className='crossing';canvas.hidden=true;
 main.append(canvas);
 const ctx=canvas.getContext('2d');
 let seams=[],w=0,h=0,ratio=1,request=0,signature='';
 const bar=document.querySelector('.bar');
 const dark=()=>document.documentElement.dataset.theme==='dark';
 const refresh=()=>{
  seams=chapters.slice(1).map(s=>s.offsetTop+main.offsetTop);
  w=main.clientWidth;h=Math.round(innerHeight*(phone.matches?.27:.49));
  ratio=Math.min(devicePixelRatio,1.8);
  canvas.width=Math.ceil(w*ratio);canvas.height=Math.ceil(h*ratio);
  canvas.style.height=h+'px';ctx.setTransform(ratio,0,0,ratio,0,0);
  signature='';queue()
 };
 const paint=()=>{
  request=0;
  if(document.hidden)return;
  bar.classList.toggle('scrolled',scrollY>40);
  const fraction=clamp(scrollY/(innerHeight*.19));
  const hero=chapters[0];
  const next=String(ease(fraction));
  if(hero.style.getPropertyValue('--departure')!==next)hero.style.setProperty('--departure',next);
  const i=seams.findIndex(y=>y>scrollY&&y<scrollY+innerHeight);
  if(i<0){canvas.hidden=true;signature='';return}
  const u=(scrollY+innerHeight-seams[i])/innerHeight;
  const intro=clamp((u-.035)/.31),outro=clamp((.935-u)/.28);
  const visible=ease(intro)*ease(outro);
  if(visible<.005){canvas.hidden=true;signature='';return}
  const moving=!reduce.matches&&!document.documentElement.classList.contains('paused');
  const t=moving?ease(clamp((u-.05)/.86)):.46;
  const night=dark(),narrow=phone.matches;
  const id=[i,night,t.toFixed(3)].join('/');
  canvas.hidden=false;canvas.style.opacity=String(visible);
  if(signature===id)return;
  signature=id;
  canvas.style.top=(seams[i]-main.offsetTop-h*.5)+'px';
  ctx.clearRect(0,0,w,h);
  const tint=night?tones[i]:'54,87,117';
  const base=night?'170,202,252':'60,81,118';
  const hot=night?'255,227,187':'156,63,29';
  const ink=(color,opacity)=>'rgba('+color+','+opacity+')';
  const scaleY=narrow?.64:1;
  const turn=narrow?.72:bends[i];
  const drift=(t-.5)*.084;
  const knots=(v,k)=>{
   const a=v-.5,spine=turn+drift+(.975-turn)*Math.pow(Math.abs(a*2),1.79);
   const x=(spine+.098*Math.sin(6.28*v+i*.42)+k*(.093+.076*Math.sin(7.5*v+i)))*w;
   const y=(.5+scaleY*(a+.11*Math.cos(4.35*v+i*.6)*k+.051*Math.sin(v*7+i)))*h;
   return [x,y]
  };
  ctx.save();
  // Dust is strongest over the seam, away from labels and controls.
  ctx.globalCompositeOperation=night?'lighter':'source-over';
  const [fx,fy]=knots(.5,0);
  const light=ctx.createRadialGradient(fx,fy,.5,fx,fy,w*.35);
  light.addColorStop(0,ink(tint,.105));light.addColorStop(1,ink(tint,0));
  ctx.fillStyle=light;ctx.fillRect(0,0,w,h);
  const strands=narrow?6:11;
  for(let k=-strands;k<=strands;k++){
   const line=new Path2D();
   for(let j=0;j<=56;j++){
    const [x,y]=knots(j/56,k/strands);
    line.lineTo(x,y)
   }
   ctx.lineWidth=k===0?1.06:.7;
   ctx.strokeStyle=ink(k===0?hot:k%4===0?tint:base,k===0?.62:k%4===0?.31:.14);
   ctx.stroke(line);
   if(k%3===0){
    const [px,py]=knots((t+.2*k+3)%1,k/strands);
    ctx.beginPath();ctx.fillStyle=ink(k?tint:hot,k?.83:1);
    ctx.arc(px,py,k?1.45:3,0,arc);ctx.fill();
    if(!k){
     ctx.strokeStyle=ink(hot,.52);ctx.lineWidth=1;ctx.beginPath();ctx.arc(px,py,8,0,arc);ctx.stroke()
    }
   }
  }
  ctx.restore()
 };
 function queue(){if(!request)request=requestAnimationFrame(paint)}
 const changes=new ResizeObserver(refresh);
 for(const section of chapters)changes.observe(section);
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',refresh);
 document.addEventListener('visibilitychange',queue);
 document.addEventListener('portfolio-theme-change',queue);
 refresh();
 return queue
}
