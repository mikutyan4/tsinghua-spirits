'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {gunzipSync}=require('node:zlib');
const T=require('../campus/three.js'),build=require('../campus/wenting.js');
const read=file=>gunzipSync(fs.readFileSync(require.resolve('../campus/'+file+'.bin')));
const grid=read('paths'),forest=read('forest');
const trees=new Float32Array(forest.buffer,forest.byteOffset,forest.length/4);
const free=(x,z)=>grid[Math.floor((z+910)*2)*3800+Math.floor((x+940)*2)];
const height=(x,z)=>free(x,z)===2?1.85:1.7;
const scene=new T.Scene(),pavilion=build(T,scene,height,free);
const {sites,blocked,deck,update}=pavilion;
assert.equal(sites.length,1);
const {x,z,tx,tz,elevation,vfov,half}=sites[0];
assert.ok(free(x,z)&&!blocked(x,z));
assert.ok(tx< -170&&tx> -228&&tz>150&&tz<206);
assert.equal(deck(x,z),null);
assert.ok(blocked(tx,tz));
for(let i=0;i<trees.length;i+=8){
 assert.ok(Math.hypot(trees[i]-tx,trees[i+1]-tz)>trees[i+2]+7)
}
update(0,-500,false);assert.equal(scene.children.length,0);
update(x,z,false);assert.equal(scene.children.length,1);
const root=scene.children[0];
scene.updateMatrixWorld();
assert.ok(root.getObjectByName('闻亭大钟'));
assert.ok(root.getObjectByName('六角攒尖 · 筒瓦飞檐'));
const pos=(a,b)=>{
 const p=root.localToWorld(new T.Vector3(a,0,b));return [p.x,p.z]
};
for(const s of [-1,1]){
 let previous=.05;
 for(let i=0;i<=194;i++){
  const p=pos(0,s*(6-i*.025)),y=deck(...p)??.05;
  assert.ok(free(...p)&&!blocked(...p));
  assert.ok(y>=previous-1e-6&&y<=previous+.15);
  previous=y
 }
 assert.ok(previous>1.3);
 // Both halves of the gallery remain passable between the bell and seats.
 for(let i=0;i<=100;i++){
  const p=pos(1.324*s*Math.sin(i*Math.PI/100),1.324*Math.cos(i*Math.PI/100));
  assert.ok(!blocked(...p)&&free(...p));
  assert.ok(Math.abs(deck(...p)-previous)<1e-6)
 }
 assert.ok(blocked(...pos(1.14*s,1.975)));
 assert.ok(blocked(...pos(2*s,0)))
}
assert.ok(blocked(...pos(2.27,5.46)));
let draws=0;
root.traverse(o=>{
 if(!o.geometry)return;
 draws++;
 if(o.isInstancedMesh)assert.ok(o.instanceMatrix.array.every(Number.isFinite));
 for(const a of Object.values(o.geometry.attributes))assert.ok(a.array.every(Number.isFinite))
});
assert.ok(draws<=30);
const bounds=new T.Box3().setFromObject(scene,true);
assert.ok(bounds.max.y>7&&bounds.max.y<8);
for(const aspect of [16/9,390/844]){
 const angle=2*Math.atan(half/(Math.hypot(x-tx,z-tz)*aspect))*180/Math.PI;
 const eye=new T.PerspectiveCamera(Math.max(vfov,angle),aspect,.1,1000);
 eye.position.set(x,height(x,z),z);eye.lookAt(tx,height(x,z)+elevation-1.65,tz);eye.updateMatrixWorld();
 for(const [a,y,b] of [[0,7.4,0],[0,.142,5.878],[3.91,5.16,.02],[-3.91,5.16,.02],[3.03,1.35,5.624]]){
  const p=root.localToWorld(new T.Vector3(a,y,b)).project(eye);
  assert.ok(Math.abs(p.x)<1&&Math.abs(p.y)<1&&p.z<1)
 }
}
update(x,z,true);assert.ok(!root.visible);
update(x,z,false);assert.ok(root.visible);assert.equal(scene.children.length,1);
update(0,-500,false);assert.ok(!root.visible);
console.log('闻亭的双向石阶、环钟步行、碰撞、树冠间距和横竖屏取景通过。');
