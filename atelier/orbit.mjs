import * as T from 'three';
const pi=Math.PI;
const world=(lon,lat,r=1)=>new T.Vector3().setFromSphericalCoords(r,(90-lat)*pi/180,lon*pi/180);
export async function orbit(){
 const land=await fetch(new URL('./land.json',import.meta.url)).then(r=>r.json());
 const mask=document.createElement('canvas');mask.width=1800;mask.height=900;
 const c=mask.getContext('2d');
 for(const poly of land){
  c.beginPath();for(const ring of poly){
   ring.forEach(([lon,lat],i)=>c[i?'lineTo':'moveTo']((lon+180)*5,(90-lat)*5));c.closePath()
  }c.fill('evenodd')
 }
 const data=c.getImageData(0,0,1800,900).data;
 const dots=[];
 for(let y=1;y<900;y+=3){
  for(let x=0;x<1800;x+=3/Math.sin(pi*y/900)){
   if(data[4*(y*1800+Math.floor(x))+3]>0)dots.push(...world(x/5-180,90-y/5,1.003).toArray())
  }
 }
 const scene=new T.Scene(),group=new T.Group();scene.add(group);
 const daylight={value:0};
 const sphere=new T.Mesh(new T.SphereGeometry(1,128,96),new T.ShaderMaterial({uniforms:{daylight},
  vertexShader:'varying vec3 n; varying vec3 v; void main(){ n=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);v=-p.xyz;gl_Position=projectionMatrix*p;}',
  fragmentShader:`varying vec3 n; varying vec3 v; uniform float daylight;
   void main(){
    vec3 normal=normalize(n);float d=max(dot(normal,normalize(v)),0.);
    float sun=max(0.,dot(normal,normalize(vec3(-.72,.8,.42))));
    vec3 color=mix(vec3(.026,.046,.09),vec3(.113,.24,.374),sun*sun);
    color+=pow(1.-d,3.)*mix(vec3(.17,.43,.85),vec3(1.,.61,.39),sun);
    color+=pow(1.-d,10.)*.47;
    vec3 noon=mix(vec3(.045,.127,.225), vec3(.19,.465,.52), sun);
    noon+=pow(1.-d,2.4)*mix(vec3(.31,.52,.65),vec3(.97,.79,.53),sun);
    color=mix(color,noon,daylight);
    gl_FragColor=vec4(color,1.);
   }`
 }));group.add(sphere);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(dots,3));
 const landDots=new T.PointsMaterial({color:0xb0deff,size:.0102,transparent:true,opacity:.76});
 group.add(new T.Points(geo,landDots));
 const line=new T.LineBasicMaterial({color:0x9acfff,opacity:.19,transparent:true});
 const grid=[];
 for(let k=0;k<23;k++){
  const pts=Array.from({length:161},(_,i)=>k<12?world(k*30,i*180/160-90,1.001):world(i*360/160,(k-17)*15,1.001));
  for(let j=1;j<pts.length;j++)grid.push(pts[j-1],pts[j])
 }
 group.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(grid),line))
 const city=world(19,47.5,1.014),paths=[];
 for(const [lon,lat] of [[139.7,35.6],[55.2,25],[103.8,1.3],[-46,-23],[28.9,41]]){
  const to=world(lon,lat,1.014);
  const pts=Array.from({length:90},(_,j)=>city.clone().lerp(to,j/89).normalize().multiplyScalar(1.014+city.distanceTo(to)*.24*Math.sin(pi*j/89)));
  group.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0xe9dbd1,opacity:.33,transparent:true})));
  const pulse=new T.Mesh(new T.SphereGeometry(.0075,10,7),new T.MeshBasicMaterial({color:0xc6f5ff,transparent:true,opacity:.81}));
  const pin=pulse.clone();pin.position.copy(to);group.add(pulse,pin);paths.push([pulse,new T.CatmullRomCurve3(pts)])
 }
 const camera=new T.PerspectiveCamera(33,1,.05,12);camera.position.z=4;
 const routes=[[8.7,50.1],[-.12,51.5],[-74,40.7]].map(([lon,lat])=>{
  const start=world(lon,lat,1.016);
  const pts=Array.from({length:64},(_,i)=>start.clone().lerp(city,i/63).normalize().multiplyScalar(1.015+(.078+city.distanceTo(start)*.24)*Math.sin(pi*i/63)));
  const route=new T.Group();group.add(route);
  const spline=new T.CatmullRomCurve3(pts),gold=new T.MeshBasicMaterial({color:0xffb594});
  route.add(new T.Mesh(new T.TubeGeometry(spline,64,.005,7,false),gold));
  const dot=new T.Mesh(new T.SphereGeometry(.014,16,12),new T.MeshBasicMaterial({color:0xfff9ef}));route.add(dot);
  const halo=[];
  for(const p of [start,city]){
   const circle=new T.Mesh(new T.RingGeometry(.032,.036,45),new T.MeshBasicMaterial({side:T.DoubleSide,color:0xffb08e,transparent:true}));
   circle.position.copy(p);circle.lookAt(p.clone().multiplyScalar(2));route.add(circle);halo.push(circle)
  }
  return {dot,spline,route,halo,gold}
 });
 let a=0,b=0,turn=-.26,zoom=1;
 return (r,{w,h,time,dt,x,y,phone,short,active,currency,day,error})=>{
  daylight.value=day?1:0;
  landDots.color.set(day?0xfff0d7:0xb0deff);
  landDots.opacity=day?.88:.76;
  line.color.set(day?0xf9eedf:0x9acfff);
  camera.setViewOffset(w,h,(phone||short?0:-.29)*w,0,w,h);
  const spin=[-.2,-.067,.47][currency];
  turn=dt?T.MathUtils.damp(turn,spin,3.8,dt):spin;
  zoom=dt?T.MathUtils.damp(zoom,[1,.98,.89][currency],4,dt):[1,.98,.89][currency];
  group.scale.setScalar(Math.min(phone?1:short?.89:1.04,w/h*.81)*zoom);
  a=T.MathUtils.damp(a,active?x:0,4,dt);b=T.MathUtils.damp(b,active?y:0,5,dt);
  group.rotation.set(.61+b*.24,turn+a*.32+Math.sin(time*.15)*.09,-.23,'ZXY');
  routes.forEach(({dot,route,halo,spline,gold},i)=>{
   route.visible=i===currency;
   if(!route.visible)return;
   gold.color.set(error?0xff613f:day?0xffca70:0xffba8b);
   dot.position.copy(spline.getPointAt(time*.54%1));
   halo.forEach((v,j)=>{const beat=(time*.8+j*.5)%1;v.material.color.copy(gold.color);v.scale.setScalar(.5+beat*1.6);v.material.opacity=1-beat*.96})
  });
  paths.forEach(([pulse,path],i)=>pulse.position.copy(path.getPointAt((time*.28+i*.27)%1)));
  r.toneMapping=T.NoToneMapping;r.render(scene,camera)
 }
}
