'use strict';
const assert=require('node:assert/strict');
const T=require('../campus/three.js');
const G=require('../src/guardians.js');
const Motion=require('../src/avatarMotion.js');
function state(obj,t,cast){
 obj.userData.animate(t,cast);
 obj.updateMatrixWorld(true);
 const matrices=[];
 obj.traverse(o=>matrices.push(...o.matrixWorld.elements));
 assert(matrices.every(Number.isFinite));
 return matrices
}
function meshData(obj){
 const meshes=[];
 obj.traverse(m=>{if(m.isMesh)meshes.push(m)});
 return meshes
}
function checkMesh(obj){
 const meshes=meshData(obj);let triangles=0;
 for(const m of meshes){
  const geo=m.geometry,n=geo.attributes.position.count;
  assert(geo.index.array.every(i=>i<n));
  for(const a of Object.values(geo.attributes))assert(a.array.every(Number.isFinite));
  for(let i=0;i<n;i++)assert(new T.Vector3().fromBufferAttribute(geo.attributes.normal,i).length()>.99);
  triangles+=geo.index.count/3
 }
 assert(meshes.length<=18&&triangles>3000&&triangles<36000);
 return meshes
}
assert.equal(G.list.length,5);
assert.equal(new Set(G.list.map(x=>x.ult)).size,5);
assert.throws(()=>G.model(T,5),RangeError);
for(const [i,g] of G.list.entries()){
 assert(g.dept>=0&&g.dept<=20);
 const a=G.model(T,i,false),b=G.model(T,i,false),c=G.model(T,i);
 const meshes=checkMesh(a),other=meshData(b);
 assert(meshData(c).length>meshes.length);
 assert.equal(meshes.length,other.length);
 meshes.forEach((m,k)=>{
  assert.notEqual(m,other[k]);
  assert.equal(m.geometry,other[k].geometry);assert.equal(m.material,other[k].material)
 });
 const pose=state(a,.67);
 assert.notDeepEqual(state(a,.67,{fire:1}),pose);
 assert.deepEqual(state(b,.67),pose);
 assert.deepEqual(state(a,.67),pose);
 const box=new T.Box3();
 for(let t=0;t<7;t+=.27){a.userData.animate(t);box.expandByObject(a,true)}
 const span=box.getSize(new T.Vector3());
 assert(box.min.y>=-.015&&box.min.y<.13&&box.max.y<=1.9&&box.max.y>=1.5);
 assert(span.x<2.45&&span.z<2.25);
 const flies=i<2;
 const group=new T.Group();group.add(a);
 const step=Motion.create(T,a,{id:flies?1:14,family:flies?2:0,flies,swims:false,yaw:.24});
 for(let n=0;n<12;n++)step({dt:1/60,dx:.1,dz:.12,air:n/8,vy:2,reduced:false});
 a.removeFromParent();
 assert.deepEqual(state(a,.67),pose);
 const sign=G.shrine(T,i);
 checkMesh(sign);
 assert.notDeepEqual(state(sign,.1),state(sign,1));
 if(i===4){
  const door=sign.getObjectByName('four-seasons-door');
  assert(door.material.transparent&&!door.material.depthWrite);
  const alt=G.shrine(T,i),otherDoor=alt.getObjectByName('four-seasons-door');
  state(alt,6);
  for(const [mesh,t] of [[otherDoor,6],[door,1]]){
   mesh.onBeforeRender();assert.equal(mesh.material.uniforms.time.value,t)
  }
 }else{
  const b=new T.Box3().setFromObject(sign,true);
  assert(b.min.y>-.02&&b.max.y>2.5)
 }
}
const leaf=G.shrine(T,2,true);
checkMesh(leaf);
assert(new T.Box3().setFromObject(leaf,true).max.y<2.1);
console.log('五位四季守灵与季节阵、银杏叶、三拱门通过。检查几何、姿态、共用资源、漫游与双打动作、传送门计时。');
