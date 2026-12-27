'use strict';
const assert=require('node:assert/strict'),T=require('../campus/three.js');
const fs=require('node:fs'),unzip=require('node:zlib').gunzipSync;
const {createRiverbanks,riverPanels}=require('../campus/riverbanks.js');
const read=n=>unzip(fs.readFileSync(require.resolve('../campus/'+n+'.bin')));
const data={paths:read('paths')},campus=read('campus'),scene=new T.Scene();
for(let pos=4,i=0;i<campus.readUInt32LE(0);i++){
 const count=campus.readUInt32LE(pos),n=campus.readUInt32LE(pos+4),kind=campus.readUInt32LE(pos+8);pos+=12;
 if(kind===2){
  const vertices=new Float32Array(campus.buffer,campus.byteOffset+pos,3*count);
  const colors=new Uint8Array(campus.buffer,campus.byteOffset+pos+count*12,count*4);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(vertices,3));
  geo.setAttribute('mask',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(colors,4),1,3,false));
  scene.add(new T.Mesh(geo));break
 }
 pos=(pos+18*count+3)&~3;
 pos=(pos+n*(count<65536?2:4)+3)&~3
}
const panels=riverPanels(scene,data);
const distance=([x,z])=>Math.min(...panels.map(p=>{
 const a=x-p.x,b=z-p.z;
 const t=Math.max(-p.length/2,Math.min(p.length/2,a*p.dx+b*p.dz));
 return Math.hypot(a-p.dx*t,b-p.dz*t)
}));
assert.ok(panels.length>1000);
assert.ok(panels.every(b=>b.length>=1&&b.length<4));
for(const [x,z,r] of [[3.2,-778.4,42],[-541,367,105],[-290,213,42],[-206.46,145.44,10],[-189.66,138.56,6],[-146.27,504.7,6],[-118.44,133.77,5]]){
 assert.ok(distance([x,z])>r,x+','+z+' distance '+distance([x,z]))
}
for(const at of [[-150,141.4],[-161,131.3],[-65,500.7],[-135,-334],[25,-118]]){
 assert.ok(distance(at)<2.2,at+' distance '+distance(at))
}
global.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})};
const bars=createRiverbanks(T,scene,data),riverside=scene.children.at(-1);
let triangles=0;
for(const {x,z} of panels.filter((p,i)=>i%11===0)){
 bars.update(x,z,false,'high');
 let total=0;
 for(const o of riverside.children){
  if(!o.visible)continue;
  assert.ok(o.count<o.instanceMatrix.count,o.name+' reached batch limit');
  total+=o.geometry.attributes.position.count/3*o.count
 }
 triangles=Math.max(total,triangles)
}
bars.update(-191,137,false,'high');
assert.ok(riverside.children.filter(o=>o.visible).length>=6);
for(const o of riverside.children){
 assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));
 assert.ok(o.instanceMatrix.array.every(Number.isFinite))
}
bars.update(-190,137,true,'high');assert.ok(!riverside.visible);
bars.update(-189.66,138.56,false,'low');assert.ok(riverside.visible);
console.log('校河驳岸、望柱与地锦通过，桥口、水塘及紫荆木桥留空。',panels.length,'段，近景峰值',triangles,'面。');
