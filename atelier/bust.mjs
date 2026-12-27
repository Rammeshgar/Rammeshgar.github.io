import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {applyPapercutFinish} from './original-finish.mjs';

// Add only transient eye positions and blinks. Leave the resting head,
// lip line, brows, texture maps and silhouette exactly as authored.
function gazeControls(mesh){
 const g=mesh.geometry=mesh.geometry.clone(),count=g.attributes.position.count;
 const v=new T.Vector3(),a=Array.from({length:3},()=>new Float32Array(count*3));
 for(let k=0;k<count;k++){
  mesh.getVertexPosition(k,v);
  const x=Math.abs(v.x+.037)-.201, y=v.y-5.027,front=T.MathUtils.smoothstep(v.z,.24,.35);
  const eye=front*Math.exp(-((x/.088)**4)-((y/.05)**4));
  a[0][3*k]=.024*eye/2.926;a[1][3*k+1]=.011*eye/2.926;
  a[2][3*k+1]=(-.011+.01*Math.min(1,(x/.112)**2)-y)*front*Math.exp(-((x/.134)**8)-((y/.089)**6))*.95/2.926;
 }
 const keys=['followX','followY','blink'];
 for(let i=0;i<3;i++){
  const b=new T.Float32BufferAttribute(a[i],3);b.name=keys[i];
  if(!g.morphTargetsRelative)for(let k=0;k<b.array.length;k++)b.array[k]+=g.attributes.position.array[k];
  g.morphAttributes.position.push(b)
 }
 mesh.updateMorphTargets();
 return (...values)=>values.forEach((v,i)=>{mesh.morphTargetInfluences[mesh.morphTargetDictionary[keys[i]]]=v})
}

export async function bust(){
 const {scene:model}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('/digital-twin-demo/assets/sadeq-digital-twin.meshopt.glb');
 model.updateMatrixWorld(true);
 model.traverse(o=>{
  if(!o.isMesh)return;
  if(/^Studio_|^node_0+$|^node_000[12]$/.test(o.name)){o.visible=false;return}
  applyPapercutFinish(o);
  if(o.material.name==='lences'){o.material.transmission=0;o.material.transparent=true;o.material.opacity=.018;o.material.depthWrite=false}
 });
 const moveEyes=gazeControls(model.getObjectByName('new_head'));
 const rig=new T.Group();rig.add(model);
 const joints=['bone_50','bone_51'].map(name=>model.getObjectByName(name));
 const rest=joints.map(j=>j.quaternion.clone());
 const pose=new T.Quaternion(),e=new T.Euler(0,0,0,'YXZ');
 const eyes=new T.Vector2(),head=new T.Vector2();
 let nextBlink=3;
 const scene=new T.Scene();scene.add(rig);
 const base=new T.HemisphereLight(0xfff1de,0x263244,.98);scene.add(base);
 function sun(color,power,x,y,z){const l=new T.DirectionalLight(color,power);l.position.set(x,y,z);scene.add(l);return l}
 const key=sun(0xffe6d3,1.98,-4,4,4);
 sun(0x87baff,.72,5,1,1);
 sun(0xffaa89,3.8,4,1,-3);
 sun(0xb7d8ff,3.2,-4,4,-3);
 const camera=new T.PerspectiveCamera(26,1,.08,26);camera.position.z=6;
 const grain=new T.BufferGeometry(),pts=[];
 for(let i=0;i<95;i++)pts.push(Math.sin(i*37.11)*4,Math.cos(i*13.53)*2.5,-1.7+Math.sin(i*.27)*2.2);
 grain.setAttribute('position',new T.Float32BufferAttribute(pts,3));
 const dust=new T.Points(grain,new T.PointsMaterial({color:0xffe4c2,transparent:true,opacity:.39,size:.019,depthWrite:false}));scene.add(dust);
 return (renderer,{w,h,time,dt,x,y,day,twin,phone,short,active})=>{
  const ratio=w/h;
  const cx=phone||short?.5:.738,cy=phone?.49:twin?.5:.483;
  camera.setViewOffset(w,h,(.5-cx)*w,(.5-cy)*h,w,h);
  const targetX=active?x:.13*Math.sin(time*.49),targetY=active?y:.09*Math.sin(time*.72);
  eyes.x=T.MathUtils.damp(eyes.x,targetX,18,dt);eyes.y=T.MathUtils.damp(eyes.y,targetY,18,dt);
  head.lerp(eyes,1-Math.exp(-dt*5.25));
  if(time>nextBlink+.22)nextBlink=time+2.6+Math.random()*3.2;
  const blink=T.MathUtils.smoothstep(time,nextBlink,nextBlink+.08)*(1-T.MathUtils.smoothstep(time,nextBlink+.09,nextBlink+.22));
  moveEyes(eyes.x*.94,-eyes.y*.8,blink);
  const pitch=head.y*.27-.056+.013*Math.sin(time*1.16);
  const yaw=head.x*(twin?.31:.48)+.018*Math.sin(.82*time);
  const tilt=-.044-.076*head.x+.018*Math.sin(.89*time);
  joints.forEach((j,k)=>{
   const f=k?.67:.33;
   j.quaternion.copy(rest[k]).multiply(pose.setFromEuler(e.set(pitch*f,yaw*f,tilt*f)));
  });
  const s=phone?Math.min(.86,ratio*.95):short?.71:twin?1.18:.85;
  rig.scale.setScalar(s);
  rig.rotation.set(-.073,twin?-.86:phone?-.17:-.39,-.025,'YXZ');
  model.position.set(.04,-5.027+.009*Math.sin(time*1.49),0);
  dust.rotation.z=time*.011;dust.position.y=.12*Math.sin(time*.29);dust.position.x=head.x*.13;
  key.intensity=day?2.16:1.75;base.intensity=day?1.18:.9;
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.09;
  renderer.render(scene,camera)
 }
}
