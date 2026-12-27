'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const T=require('../campus/three.js');
const Flight=require('../src/campusFlight.js'),Swim=require('../src/campusSwim.js');
const Camera=require('../src/avatarCamera.js'),sites=require('../src/secretSites.js');
const {researchBlocked,onResearchParcel,researchLocal,createResearchHalls}=require('../campus/researchHalls.js');
const read=name=>require('node:zlib').gunzipSync(fs.readFileSync(require.resolve('../campus/'+name+'.bin')));
const geometry=read('campus'),grid=read('paths'),trees=read('forest'),scene=new T.Scene(),ctx={};
const run=file=>vm.runInNewContext(fs.readFileSync(require.resolve('../campus/'+file+'.js'),'utf8'),ctx);
run('bridges');
const spans=ctx.createBridges(T,scene);
const free=(x,z)=>grid[Math.floor((z+910)*2)*3800+Math.floor((x+940)*2)]&&!spans.blocked(x,z)&&!researchBlocked(x,z);
const ground=()=>.2;
// Match the indexed roof faces and water masks used by the two navigation
// maps. Only the research hall replacement intersects these test routes.
for(let n=geometry.readUInt32LE(0),offset=4;n>0;n--){
 const nv=geometry.readUInt32LE(offset),ni=geometry.readUInt32LE(offset+4),kind=geometry.readUInt32LE(offset+8);
 offset+=12;
 const g=new T.BufferGeometry(),start=geometry.byteOffset+offset,buffer=geometry.buffer;
 const pos=new Float32Array(buffer,start,nv*3),colors=new Uint8Array(buffer,start+nv*12,nv*4);
 g.setAttribute('position',new T.BufferAttribute(pos,3));
 g.setAttribute('mask',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(colors,4),1,3,false));
 offset=(offset+18*nv+3)&~3;
 const Index=nv<65536?Uint16Array:Uint32Array;
 let indices=new Index(buffer,geometry.byteOffset+offset,ni);
 offset=(offset+indices.byteLength+3)&~3;
 if(kind===12)indices=indices.filter((_,k)=>{
  const p=3*indices[k-k%3];return !onResearchParcel(pos[p],pos[p+2])
 });
 g.setIndex(new T.BufferAttribute(indices,1));
 if(kind===3)ctx.trimZijingCrossing(kind,g);
 const m=new T.Mesh(g);m.castShadow=kind>=4;scene.add(m)
}
const forest=new Float32Array(trees.buffer,trees.byteOffset,trees.length/4);
const original=Flight.map(scene,Array.from({length:forest.length/8},(_,i)=>forest.subarray(i*8,i*8+4)));
run('pond');ctx.createPond(T,scene,{flow:new Uint8Array(4)},{});
const river=Swim.map(scene,free);
assert.deepEqual(sites.map(p=>[p.id,p.dept]),[[48,1],[55,1],[73,10],[80,10]]);
// Raycast the rendered roofs, including the bowed bay that replaces the
// flat FIT proxy in the original campus data.
const [fit,main]=sites;
const mat=new T.MeshPhongMaterial();
mat.customProgramCacheKey=()=>'campus';
scene.add(new T.Mesh(new T.BoxGeometry(),mat));
global.document={createElement:()=>({getContext:()=>({fillText(){}})})};
createResearchHalls(T,scene,{paths:grid.buffer});
const root=scene.getObjectByName('日新路 · 两院与空中连廊');
root.updateMatrixWorld(true);
const [u,v]=researchLocal(fit.x,fit.z);
assert(u>182&&u<186&&v>42&&v<45);
const roofs=scene.children.filter(o=>o.castShadow&&o.geometry?.attributes.mask).concat(root.children);
for(const p of [fit,main]){
 const cast=new T.Raycaster(new T.Vector3(p.x,100,p.z),new T.Vector3(0,-1,0));
 const hit=cast.intersectObjects(roofs)[0];
 assert(Math.abs(hit.point.y-p.roofY)<.01);
 assert(p.y>p.roofY+3&&p.y<p.roofY+5);
 const approach=sites.approach(p,original);
 // Catch future edits to the roof or equipment that break the approach.
 const point=new T.Vector3();
 for(const m of roofs){
  const vertices=m.geometry.attributes.position;
  for(let i=0;i<vertices.count;i++){
   point.fromBufferAttribute(vertices,i).applyMatrix4(m.matrixWorld);
   const {x,y,z}=point;
   if(Math.abs(x-p.x)>48||Math.abs(z-p.z)>48)continue;
   const h=approach(x,z);
   if(h<original(x,z))assert(y<h,p.label+' has an obstruction above the clearance map')
  }
 }
 assert(approach(p.x,p.z)<original(p.x,p.z));
 assert.equal(sites.approach(p,()=>90)(p.x,p.z),90);
 for(let dx=-50;dx<=50;dx+=2)for(let dz=-50;dz<=50;dz+=2){
  const x=p.x+dx,z=p.z+dz,h=approach(x,z);
  assert(h<=original(x,z));
  if(h<original(x,z))assert(Math.hypot(dx,dz)<48&&h>=p.roofY)
 }
}
assert.equal(sites.approach(sites[2],original),original);
for(const p of sites){
 const roof=sites.approach(p,original);
 const [x,z]=p.from,air=p.dept===1,d=Math.hypot(p.x-x,p.z-z);
 assert(d>=40&&d<=90&&d>3*p.radius,p.label);
 const dx=(p.x-x)/d,dz=(p.z-z)/d,yaw=Math.atan2(dx,-dz);
 if(air){
  assert(free(x,z)&&roof(x,z)<6);
  assert(p.y>=roof(p.x,p.z)+3&&p.y<=roof(p.x,p.z)+6);
 }else{
  assert.deepEqual(river.nearest(x,z),p.from);
  assert.deepEqual(river.nearest(p.x,p.z),[p.x,p.z]);
  assert(!river.shore(p.x,p.z,p.radius));
  assert(river.shore(p.x,p.z)&&river.shore(x,z))
 }
 // Use the actual analog movement integrators. Holding forward alone should
 // enter the volume and leave enough room to stop and interact.
 for(const fast of [false,true])for(const dt of [1/60,1/24,.1]){
  const actor=air?Flight.start({id:1,x,z,y:.2,roof,free,ground}):Swim.start({id:10,x,z,river});
  if(air)actor.target=p.y;
  const distance=()=>Math.hypot(p.x-actor.x,p.z-actor.z);
  let bridged=false;
  for(let t=0;t<15&&distance()>p.radius;t+=dt){
   if(air)actor.step(dt,dx,dz,0,fast);
   else actor.step(dt,dx,dz,fast);
   if(air&&actor.speed)assert(actor.y>=roof(actor.x,actor.z)+2);
   if(!air){
    assert(river.has(actor.x,actor.z));
    if(river.covered(actor.x,actor.z))bridged=true
   }
  }
  assert(distance()<=p.radius&&Math.abs(actor.y-p.y)<5,p.label+' missed');
  if(p.id===80)assert(bridged,'missed the timber bridge');
  for(let t=0;t<.6;t+=dt)actor.step(dt,0,0,0,false);
  assert(distance()<=p.radius&&Math.abs(actor.y-p.y)<5);
  for(const [aspect,fov] of [[16/9,45],[9/16,80]]){
   const eye=new T.PerspectiveCamera(fov,aspect,.095,640);
   Camera.create().place(eye,{x:actor.x,z:actor.z,y:actor.y-(air?0:.25),yaw,pitch:.015,
    zoom:air?1.58:1,dt,free:actor.clear,ground:air?ground:()=>p.y});
   actor.camera?.(eye);
   const mark=new T.Vector3(p.x,p.y+1,p.z).project(eye);
   assert(Math.abs(mark.x)<.9&&Math.abs(mark.y)<.85&&Math.abs(mark.z)<1,p.label+' off screen')
  }
  if(air){
   assert(actor.toggle());
   for(let t=0;t<10&&!actor.done;t+=dt)actor.step(dt,0,0,0,false);
   assert(actor.done&&free(actor.x,actor.z)&&roof(actor.x,actor.z)<6,p.label+' landing')
  }else assert(river.shore(actor.x,actor.z))
 }
}
console.log('楼顶与水域秘遇通过。四条实景路线、两档速度、三种帧率、横竖屏取景与返程。');
