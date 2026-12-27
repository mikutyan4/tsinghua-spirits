'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),zlib=require('node:zlib'),T=require('../campus/three.js');
const named=require('../src/namedBuildings.js');
const {createZijingSkyline,tintZijingSkyline,zijingBlock,zijingEaves}=require('../campus/zijingSkyline.js');
const {createNorthSports,tintNorthSports,skipNorthSportsTree,northRink}=require('../campus/northSports.js');
function load(key){
 const b=zlib.gunzipSync(fs.readFileSync(require.resolve('../campus/'+key+'.bin')));
 return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)
}
const d={panels:load('panels'),paths:load('paths')};
const scene=new T.Scene(),nav=new Uint8Array(d.paths),before=nav.slice();
const tile=(x,z)=>Math.floor((x+940)*2)+3800*Math.floor((z+910)*2);
const skyline=createZijingSkyline(T,scene,d);
const panels=new Float32Array(d.panels),counts={};
for(let i=0;i<panels.length;i+=7){
 const id=zijingBlock(panels[i],panels[i+2]);
 if(id&&panels[i+6]===6)counts[id]=(counts[id]||0)+1
}
assert.deepEqual(counts,{8:84,9:63,10:42,11:77,12:56,13:35});
for(const [id,x,z,u,v] of zijingEaves){
 const room=named.find(p=>p.name==='紫荆公寓 '+id+' 号楼');
 assert.equal(zijingBlock(room.x,room.z),id);
 assert.equal(zijingBlock((x+u)/2,(z+v)/2),id)
}
for(const [x,z] of [[340,-645],[245,-690],[290,-715],[412,-745],[170,-508],[214,-637]])assert.equal(zijingBlock(x,z),0);
const co=new Uint8Array([226,222,210,8,55,72,86,6,173,130,70,0,226,222,210,8]);
tintZijingSkyline([280,2,-645,400,22,-649,265,3,-368,170,2,-508],co);
assert.deepEqual([...co],[222,224,214,0,30,38,44,0,107,39,23,5,226,222,210,8]);
const north=createNorthSports(T,scene,d);
const gym=new Uint8Array([177,146,118,0,177,146,118,0,177,146,118,0,177,146,118,0]);
tintNorthSports([610,2,-237,538,2,-225,383,2,-269,533,3,-51],gym);
assert.deepEqual([...gym],[107,42,29,5,139,139,129,0,156,82,54,5,177,146,118,0]);

// Both open gates lead to the centre. The boards block the rest of the
// perimeter, including the two short ends. Skip foliage, retain paths.
const {x,z,angle,halfLength,halfWidth}=northRink;
const at=(u,v)=>nav[tile(x+Math.cos(angle)*u+Math.sin(angle)*v,z-Math.sin(angle)*u+Math.cos(angle)*v)];
for(let v=-halfWidth-1;v<=halfWidth+1;v+=.25)assert.equal(at(0,v),12);
for(const s of [-1,1]){
 assert.equal(at(12,s*halfWidth),0);
 assert.equal(at(s*halfLength,0),0);
 assert.equal(at(s*(halfLength-1),0),12)
}
const trees=new Float32Array(load('forest'));
let removed=0;
for(let i=0;i<trees.length;i+=8){
 const u=trees[i],v=trees[i+1],n=tile(u,v);
 if(skipNorthSportsTree(u,v)){
  removed++;
  assert.ok(Math.hypot(x-u,z-v)<31)
 }else assert.equal(nav[n],before[n],'retain every other trunk at '+[u,v])
}
assert.ok(removed>0&&removed<15);
let touched=0;
for(let i=0;i<nav.length;i++){
 if(nav[i]===before[i])continue;
 assert.ok(before[i]<=1,'leave walkways and sports grounds unchanged');
 const X=i%3800*.5-939.75,Z=Math.floor(i/3800)*.5-909.75;
 assert.ok(Math.hypot(X-x,Z-z)<31||X>367&&X<407&&Z> -451&&Z< -441);
 touched++
}
assert.ok(touched>4800);
for(const [u,v] of [[373.8,-444.55],[400.4,-447.32]]){
 assert.equal(nav[tile(u,v)],0);
 assert.equal(nav[tile(u,v+1.2)],8)
}
const update=(...args)=>{skyline.update(...args);north.update(...args)};
let meshes=0;
scene.traverse(m=>{
 if(!m.isMesh)return;
 meshes++;
 if(m.isInstancedMesh){
  assert.ok(m.count>0&&m.instanceMatrix.array.every(Number.isFinite));
  assert.ok(m.instanceColor.array.every(Number.isFinite));
  assert.ok(Number.isFinite(m.boundingSphere.radius))
 }
 assert.ok(m.geometry.attributes.position.array.every(Number.isFinite))
});
assert.ok(meshes>=40);
const dorm=scene.children.find(o=>o.name.startsWith('紫荆公寓 8'));
const rink=scene.children.find(o=>o.name.startsWith('北体东南'));
update(304,-508,false,'high');
assert.deepEqual(dorm.children.map(m=>m.visible),[true,true,false]);
update(269,-619,false,'high');
assert.ok(dorm.children.every(m=>m.visible));
update(x,z,false,'low');
assert.ok(rink.visible&&!dorm.visible&&rink.children.every(m=>m.visible));
update(x,z,true,'high');
assert.ok(scene.children.every(m=>m.visible));
assert.ok(rink.children.every(m=>m.visible!==!!m.userData.detail));
update(0,730,false,'high');
assert.ok(scene.children.every(m=>!m.visible));
console.log('紫操 6 栋公寓、357 面阳台、南区折墙与北体轮滑场通过。两入口可通行，原道路、周边运动场与保留树木碰撞未变。');
