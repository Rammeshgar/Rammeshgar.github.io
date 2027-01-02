// A little engraving of the riverfront, drawn once per palette.
// Place the dome between the bridge pylons. The receding quays have
// their own waterline behind the deck and the two foreground piers.
const tau=2*Math.PI;
export function quays(day,rand){
 const plate=document.createElement('canvas');
 plate.width=2700;plate.height=1080;
 const c=plate.getContext('2d');c.scale(1.5,1.5);
 const far=day?'#8e9ba8':'#635f85';
 const roof=day?'#707783':'#242748';
 const shade=day?'#868991':'#303355';
 const stone=day?'#c2af9e':'#614651';
 const lantern=day?'#ffe9c2':'#ffce94';
 const light=day?'#fff5ce':'#ffdfa7';
 const slate=day?'#897675':'#423147';
 function fill(path,color){c.fillStyle=color;c.fill(new Path2D(path))}
 function rect(x,y,w,h,tone){c.fillStyle=tone;c.fillRect(x,y,w,h)}
 function stroke(path,color,width=1){c.lineWidth=width;c.strokeStyle=color;c.stroke(new Path2D(path))}
 // Buda Hills. Distant ridge is hazier with much less contrast.
 for(let i=0;i<3;i++){
  const p=new Path2D();p.moveTo(0,535);
  for(let x=0;x<=1802;x+=3){
   const f=x/1800;
   const h=387+i*34+18*Math.sin(f*12+.5*i)+Math.sin(f*37+i*1.3)*13+4*Math.sin(f*75+i)+5*rand(x+i);
   p.lineTo(x,h)
  }
  p.lineTo(1802,536);c.globalAlpha=.22+i*.12;c.fillStyle=i?shade:far;c.fill(p)
 }
 c.globalAlpha=1;
 const haze=c.createLinearGradient(0,350,0,490);
 haze.addColorStop(0,'transparent');haze.addColorStop(1,day?'#f7ead885':'#e8977736');rect(0,350,1800,141,haze);
 // Moon and halo.
 const halo=c.createRadialGradient(1642,257,17,1642,257,145);
 const disk=day?'#fff5d5':'#ffe6c2';
 halo.addColorStop(0,disk+'52');halo.addColorStop(1,disk+'00');
 rect(1497,112,290,290,halo);
 c.fillStyle=disk;c.beginPath();c.arc(1642,257,day?27:18,0,tau);c.fill();
 for(let i=0;i<7;i++){
  c.globalAlpha=.21;rect(1531+rand(206+i)*82,260+rand(992+i)*14,78+rand(i+292)*70,1.6,far)
 }
 c.globalAlpha=1;
 function block(x,y,w,h,tone,n){
  rect(x,y-h,w,h,tone);
  rect(x+1.6,y-h+1,w-2,1.1,stone);
  if(n%4===0){
   c.save();c.translate(x,y-h);
   fill('M-1 0L'+(w*.22)+' -7H'+(w*.8)+'L'+(w+1)+' 0Z',tone);c.restore();
   rect(x+4,y-h-11,2,8,tone)
  }
  for(let v=6;v<h-4;v+=6.5){
   for(let j=3;j<w-1;j+=5){
    c.globalAlpha=.24+rand(v*38+j+n)*.58;
    rect(x+j,y-h+v,1.85,3.35,rand(j*3+n*88+v)>(day?.77:.52)?lantern:slate)
   }
  }c.globalAlpha=1
 }
 for(let r=0;r<2;r++)for(let x=0,n=1;x<1800;n++){
  const w=Math.round(13+rand(n+r*90)*27);
  const height=Math.round(14+rand(n*12+r)*31);
  block(x,507+r*16,w,height,r?(n%2?roof:shade):shade,n+r);x+=w+1
 }
 // Parliament. Each wing mirrors the gothic bays and their narrow finials.
 c.save();c.translate(1176,517);c.scale(1.05,1.22);
 function spire(x,y,s){
  c.save();c.translate(x,y);c.scale(s,s);
  fill('M-6 2V-16L-4 -21L-2 -34L0 -47L2 -34L4 -21L6 -16V2Z',slate);
  fill('M-5 0V-14H5V0Z',stone);
  stroke('M-5 -14H5M-4 -17H4M0 -46V-52',light,1.2);
  for(let v=-3;v<=3;v+=3)rect(v,-12,1,7,lantern);
  c.restore()
 }
 for(const side of [1,-1]){
  c.save();c.scale(side,1);
  rect(0,-39,139,43,stone);rect(0,-37,137,8,slate);
  for(let x=32;x<140;x+=9){
   c.save();c.translate(x,0);
   fill('M-4 -30V-36L0 -45L4 -36V-30Z',stone);
   fill('M-3 -8V-22Q-3 -26 0 -29Q3 -26 3 -22V-8Z',slate);
   rect(-2,-22,1.4,8,lantern);rect(1,-22,1.4,8,lantern);
   stroke('M-4 -8V-34L0 -41',light,.8);c.restore()
  }
  for(const x of [51,113]){
   rect(x-10,-49,20,48,stone);
   for(let v=x-6;v<=x+6;v+=4)rect(v,-38,2,20,lantern);
   fill('M'+(x-12)+' -49l12 -19 12 19Z',slate);
   spire(x-11,-38,.69);spire(x+11,-38,.69)
  }
  spire(32,-41,1.14);spire(138,-32,.96);
  for(const y of [-32,-8,-4])rect(0,y,142,1.4,light);
  c.restore()
 }
 rect(-27,-72,54,70,stone);rect(-20,-79,40,9,slate);
 fill('M-24 -76Q-23 -106 0 -113Q23 -106 24 -76Z',day?'#a87869':'#915147');
 for(let i=-2;i<=2;i++)stroke('M'+(11*i)+' -76Q'+(i*10)+' -105 0 -113',lantern,1.4);
 stroke('M0 -111V-130M-3 -126H3M-25 -75H25M-28 -52H28',light,1.6);
 for(let x=-22;x<=22;x+=4)rect(x,-68,2,12,lantern);
 for(let x=-21;x<=21;x+=6)rect(x,-43,3.6,25,lantern);
 spire(-24,-46,.89);spire(24,-46,.89);
 c.restore();
 rect(0,523,1800,6,roof);rect(0,523,1800,1.3,stone);
 for(let j=0;j<1800;j+=17){
  rect(j,514,1,9,roof);c.beginPath();c.arc(j,514,1.7,0,tau);c.fillStyle=light;c.fill()
 }
 // Fractured light in the water between the two quays.
 for(let i=0;i<620;i++){
  const x=rand(i*17)*1800,d=rand(i*471);
  c.globalAlpha=(1-d)*.37;rect(x,530+d*66,1+rand(i+441)*9,1,rand(i+91)>.56?lantern:shade)
 }
 c.globalAlpha=1;
 return plate
}
