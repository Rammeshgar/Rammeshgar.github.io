// A changing field of strands along a single river, from the studio sky
// to the water under the Chain Bridge. All positions are in scene space.
import {quays} from './quays.mjs';
const tau=Math.PI*2;
const rand=n=>{const f=Math.sin(783.47*n+483.94)*12743.85;return f-Math.floor(f)};
export function atmosphere(s,chapter){
 const sky=s.querySelector('.sky')||s;
 const element=document.createElement('canvas');
 element.className='air';element.ariaHidden='true';sky.append(element);
 const c=element.getContext('2d');
 let w,h,ratio,mx=.65,my=.56;
 let engraving,engravedDay,bank;
 const deck=x=>578-x*.055;
 const towers=[[944,.64],[1450,1]];
 const bridge=chapter===7,history=chapter===6;
 const stars=Array.from({length:bridge?260:matchMedia("(max-width:720px)").matches?190:430},(_,i)=>[rand(i),rand(900+i),rand(2000+i),rand(i+511),rand(i+633)]);
 function drawBridge(day){
  const tile=document.createElement('canvas');
  tile.width=1800;tile.height=720;
  const g=tile.getContext('2d');
  g.lineCap='round';
  function stroke(path,col,line){
   g.strokeStyle=col;g.lineWidth=line;g.stroke(new Path2D(path))
  }
  const stone=day?'#243e45':'#16172e',edge=day?'#bc593d':'#f9b575',lamp=day?'#fff5ba':'#ffe6b4';
  // Both spans meet the shoulders of the pylons. Each hanger terminates
  // at the top rail of the same deck the moving headlights travel along.
  for(const [left,right,sag] of [[435,906,32],[982,1390,112],[1510,2000,129]]){
   const y0=left===982?deck(944)-147:left===1510?deck(1450)-230:deck(left)-9;
   const y1=right===906?deck(944)-147:right===1390?deck(1450)-230:deck(right)-96;
   const steps=64;
   const chain=new Path2D();
   for(let i=0;i<=steps;i++){
    const u=i/steps,x=left+u*(right-left);
    const y=y0+(y1-y0)*u+4*u*(1-u)*sag;
    chain.lineTo(x,y);
    if(i%2===0)stroke('M'+x+' '+y+'V'+(deck(x)-8),day?'#95614c':'#d99879',1.45);
   }
   g.strokeStyle=stone;g.lineWidth=6;g.stroke(chain);
   g.strokeStyle=edge;g.lineWidth=3.4;g.stroke(chain);
   for(let i=0;i<=steps;i++){
    const u=i/steps;
    g.fillStyle=lamp;g.beginPath();g.arc(left+u*(right-left),y0+(y1-y0)*u+4*u*(1-u)*sag,1.9,0,tau);g.fill()
   }
  }
  g.save();g.transform(1,-.055,0,1,0,deck(0));
  g.fillStyle=stone;g.fillRect(-10,-9,1820,20);
  for(let i=0;i<1800;i+=16)stroke('M'+i+' 8l8 -8 8 8',day?'#758e89':'#786067',1.2);
  for(const y of [-9,-3,9])stroke('M0 '+y+'h1800',edge,1.6);
  g.restore();
  for(const [x,a] of towers){
   const y=deck(x);
   g.save();g.translate(x,y);g.scale(a,a);
   g.fillStyle=stone;
   const p=new Path2D('M-100 35V-16H-84L-70-221H-83V-244H-62V-262H62V-244H83V-221H70L84-16H100V35H33V-131A33 33 0 0 0-33-131V35Z');
   g.fill(p);g.strokeStyle=edge;g.lineWidth=2;g.stroke(p);
   // The stone pier spans the water beneath the arch, with a continuous roadway above.
   g.fillRect(-102,16,204,21);g.fillRect(-110,37,220,8);
   stroke('M-100 16H100M-110 37H110M-85-218H85M-62-246H62',edge,2.4);
   stroke('M-42-17V-131A42 42 0 0 1 42-131V-17',edge,2);
   for(const vx of [-60,60]){
    g.fillStyle=lamp;g.fillRect(vx-3,-235,6,6);
   }
   for(const v of [-1,1]){
    for(let i=0;i<5;i++){
     g.fillStyle='#edb985';g.fillRect(v*(47+4*i),-198,1,160)
    }
    for(const k of [-222,-213,-194,-29,-14])g.fillRect(v*75,k,-v*31,2);
    g.fillStyle='#112237';
   }
   for(let j=0;j<12;j++){g.fillStyle='#e6ac7d';g.fillRect(-53+j*9,-233,3,7)}
   g.restore()
  }
  return tile
 }
 return function draw(t,x,y,day){
  const W=element.clientWidth,H=element.clientHeight;
  if(!W||!H)return;
  if(W!==w||H!==h){
   w=W;h=H;ratio=Math.min(1.65,devicePixelRatio,Math.sqrt(2350000/(w*h)));
   element.width=Math.round(w*ratio);element.height=Math.round(h*ratio);c.setTransform(ratio,0,0,ratio,0,0);
  }
  c.clearRect(0,0,w,h);
  const mobile=w/h<1;
  mx+=(x-mx)*.1;my+=(y-my)*.1;
  const ink=day?'32,52,84':'205,221,255';
  const flame=bridge?(day?'92,65,41':'255,203,149'):(day?'59,80,131':'147,211,247');
  const glow=c.createRadialGradient(mx*w,my*h,2,mx*w,my*h,w*.29);
  glow.addColorStop(0,'rgba('+flame+',.105)');glow.addColorStop(1,'rgba('+flame+',0)');
  c.fillStyle=glow;c.fillRect(0,0,w,h);
  for(const [ax,ay,z,p,b] of stars){
   let px=((ax+.0016*t*z)%1)*w+(mx-.5)*z*24;
   let py=((ay+1-(.0017+b*.003)*t%1)%1)*h+Math.sin(7*p+t*.42)*6;
   const near=Math.max(0,1-Math.hypot(px-w*mx,py-h*my)/145);
   px+=(px-mx*w)*near*.21;py+=(py-my*h)*near*.21;
   const bright=.4+.34*Math.sin(6*b+t*(.4+p));
   const a=history?.27:bridge?.43:.81;
   c.fillStyle='rgba('+(p>.67?flame:ink)+','+a*(.17+.8*bright+near*.5)+')';
   c.beginPath();c.arc(px,py,.32+1.24*z**4+near*.65,0,tau);c.fill();
   if(z>.976){c.fillRect(px-3.5,py-.32,7,.64);c.fillRect(px-.32,py-3.5,.64,7)}
  }
  if(!history&&!bridge){
   // A tilted set of arcs picks up the stroke of the SR monogram.
   // The centre of the instrument is behind the head, not on the face.
   c.save();
   const narrow=w/h<1.17;
   const r=Math.min(w*(narrow?.62:.282),h*.51);
   c.translate(w*(narrow?.51:w/h>1.91?.733:.738)+16*(mx-.5),h*.55+11*(my-.5));
   c.rotate(-.74+.05*(mx-.5));
   c.strokeStyle='rgba('+ink+',.32)';c.lineWidth=.82;
   c.beginPath();c.ellipse(0,0,r*1.47,r*.51,0,0,tau);c.stroke();
   c.strokeStyle='rgba('+ink+',.14)';c.lineWidth=.65;
   c.beginPath();c.ellipse(0,0,r*1.53,r*.565,-.025,0,tau);c.stroke();
   c.setLineDash([.7,5.5]);c.strokeStyle='rgba('+ink+',.44)';
   c.beginPath();c.ellipse(0,0,r*1.43,r*.48,0,0,tau);c.stroke();c.setLineDash([]);
   // Fine engraved intervals on the near end of the ellipse.
   c.strokeStyle='rgba('+ink+',.36)';
   for(let j=0;j<=32;j++){
    const u=j*.017+2.94,ax=1.47*r*Math.cos(u),ay=.51*r*Math.sin(u);
    const v=j%4?1.014:1.027;
    c.beginPath();c.moveTo(ax,ay);c.lineTo(ax*v,ay*v);c.stroke()
   }
   for(let j=0;j<3;j++){
    const u=(t*.074+[3.63,.8,4.2][j])%tau;
    const px=1.47*r*Math.cos(u),py=.51*r*Math.sin(u);
    const color=day?'153,66,34':'255,203,153';
    const halo=c.createRadialGradient(px,py,0,px,py,16);
    halo.addColorStop(0,'rgba('+color+',.55)');halo.addColorStop(1,'rgba('+color+',0)');
    c.fillStyle=halo;c.fillRect(px-16,py-16,32,32);
    c.fillStyle='rgba('+color+',.94)';c.beginPath();c.arc(px,py,j===1?2:3.3,0,tau);c.fill()
   }
   c.restore()
  }
  const lines=history?34:22,steps=mobile?52:96;
  const flow=(u,k)=>{
   const f=k/lines,spread=history?.29:.11;
   return (history?.51:bridge?.8:mobile?.52:.79)
     +(.11+.07*f)*Math.sin(u*6.6-1.6+t*.13+f*.79)
     +spread*(f-.5)+.044*Math.cos(12*u+f*2.7-t*.19)+.13*(my-.5)*Math.exp(-((u-mx)**2)*13)
  };
  if(!bridge){
   for(let k=0;k<lines;k++){
    c.strokeStyle='rgba('+(k%5?ink:flame)+','+(k%5?history?.064:.098:.28)+')';
    c.lineWidth=k%5?.7:1;c.beginPath();
    for(let j=0;j<=steps;j++){
     const u=j/steps;c.lineTo(w*u,h*flow(u,k))
    }
    c.stroke();
    if(k%3===0){
     const u=(t*.037+rand(k))%1;
     c.beginPath();c.fillStyle='rgba('+flame+',.89)';c.arc(w*u,h*flow(u,k),1.6,0,tau);c.fill()
    }
   }
  }else{
   if(!engraving||day!==engravedDay){engraving=drawBridge(day);bank=quays(day,rand);engravedDay=day}
   const bw=mobile?w*1.67:Math.min(w*1.05,h*2.18),bh=bw*.4;
   const left=w-bw+(mx-.5)*13,top=(mobile?.41:.84)*h-.76*bh+(my-.5)*8;
   c.globalAlpha=day?.62:.79;
   const shiftX=(mx-.5)*16,shiftY=(my-.5)*5;
   c.drawImage(bank,left-shiftX,top-shiftY,bw,bh);
   c.globalAlpha=day?.91:.99;c.drawImage(engraving,left,top,bw,bh);
   // Mirror narrow strips of the illuminated bridge across the Danube.
   const waterline=top+.784*bh;
   for(let j=0;j<68;j++){
    const depth=j/68,phase=j*1.49+t*.95;
    const shift=(.003+.015*depth)*bw*(Math.sin(phase)+.67*Math.sin(phase*1.67));
    c.globalAlpha=(1-depth)**2*(day?.14:.24)*(.6+.4*Math.sin(phase*2.35));
    c.drawImage(engraving,0,558-4.6*j,1800,4,left+shift,waterline+j*bh*.004,bw,bh*.0035)
   }
   c.globalAlpha=1;
   // Pairs of moving headlights on the sloping deck.
   for(let i=0;i<9;i++){
    const travel=(rand(i+77)+t*(.018+.016*rand(i)))%1;
    const u=i%2?travel:1-travel;
    const roadX=u*1800;
    if(towers.some(([x,a])=>{const d=Math.abs(roadX-x)/a;return d>28&&d<105}))continue;
    const px=left+bw*u,py=top+bh*(deck(roadX)-(i%2?6:8))/720;
    c.fillStyle=i%2?'#ff9572':'#fff3bb';c.fillRect(px,py,2.8,1.3);
   }
   for(let j=0;j<500;j++){
    const u=rand(j+543),v=rand(j+219);
    const px=left+bw*u,py=top+bh*(.86-.137*u+.26*v);
    const alpha=(1-v)*(.24+.22*Math.sin(13*u+47*v+t*2.1));
    c.fillStyle='rgba('+flame+','+alpha+')';c.fillRect(px,py,bw*(.001+.016*v*rand(j)),.85)
   }
  }
 }
}
