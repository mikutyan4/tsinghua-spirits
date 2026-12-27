'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),T=require('../campus/three.js');
const read=name=>require('node:zlib').gunzipSync(fs.readFileSync(require.resolve('../campus/'+name+'.bin')));
const ctx={};
vm.runInNewContext(fs.readFileSync(require.resolve('../campus/bridges.js'),'utf8'),ctx);
const scene=new T.Scene(),bridges=ctx.createBridges(T,scene);
const bridge=scene.getObjectByName('紫荆公寓北 · 木拱桥');
assert.ok(bridge&&bridge.castShadow&&bridge.receiveShadow);
scene.updateMatrixWorld();
for(const attr of Object.values(bridge.geometry.attributes))assert.ok(attr.array.every(Number.isFinite));

// Follow the paved strip in the original path mask, independent of the
// model's world transform, so a shifted or rotated mesh fails this check.
const paths=read('paths'),s=.826/Math.hypot(.826,.563),c=.563/Math.hypot(.826,.563);
const at=(t,u=0)=>[3.2+s*t+c*u,-778.4+c*t-s*u];
const cell=(x,z)=>paths[Math.floor((z+910)*2)*3800+Math.floor((x+940)*2)];
const level=(t,u=0)=>bridges.height(...at(t,u));
const crown=level(0);
assert.ok(crown>1.9&&crown<2.2);
for(const u of [-1.4,0,1.4]){
 let previous=.2;
 for(let i=-360;i<=340;i++){
  const t=i/20,point=at(t,u),deck=level(t,u);
  assert.equal(cell(...point),2,'path cell '+[t,u]);
  assert.ok(!bridges.blocked(...point),'blocked at '+[t,u]);
  if(Math.abs(t)<10.74)assert.ok(deck!=null);
  if(Math.abs(t)>10.8)assert.equal(deck,null);
  const y=deck??.2;
  assert.ok(Math.abs(y-previous)<.024,'step at '+[t,u]);
  if(Math.abs(t)<10.7){
   assert.ok(t<=0?y>previous:y<previous,'unexpected slope at '+[t,u]);
   assert.ok(Math.abs(y-level(-t))<1e-6)
  }
  previous=y
 }
}
for(const side of [-1,1]){
 for(let i=-107;i<=107;i++)assert.ok(bridges.blocked(...at(i/10,side*1.85)));
 for(const end of [-11,11])assert.ok(!bridges.blocked(...at(end,side*1.85)));
 assert.equal(level(0,side*2.3),null)
}

// Load the actual indexed road mesh. The old span and the upstream ramp
// share their first vertex but only the span is to be removed.
function roadMesh(){
 const data=read('campus');
 for(let offset=4,i=0;i<data.readUInt32LE(0);i++){
  const n=data.readUInt32LE(offset),count=data.readUInt32LE(offset+4),id=data.readUInt32LE(offset+8);
  offset+=12;
  const pos=data.byteOffset+offset,Index=n<65536?Uint16Array:Uint32Array;
  offset=(offset+18*n+3)&~3;
  if(id===3){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.BufferAttribute(new Float32Array(data.buffer,pos,n*3),3));
   const col=new T.InterleavedBuffer(new Uint8Array(data.buffer,pos+n*12,n*4),4);
   g.setAttribute('mask',new T.InterleavedBufferAttribute(col,1,3,false));
   g.setIndex(new T.BufferAttribute(new Index(data.buffer,data.byteOffset+offset,count),1));
   return new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide}))
  }
  offset=(offset+count*Index.BYTES_PER_ELEMENT+3)&~3
 }
 throw Error('Missing campus road mesh')
}
const road=roadMesh(),count=road.geometry.index.count;
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
function top(mesh,t,u=0){
 const [x,z]=at(t,u);
 ray.set(new T.Vector3(x,5,z),down);
 return ray.intersectObject(mesh)[0]?.point.y
}
assert.ok(top(road,0)>.1);
ctx.trimZijingCrossing(3,road.geometry);
assert.equal(count-road.geometry.index.count,15);
assert.equal(top(road,0),undefined);
for(const t of [-18,-16,-15.08,-14.99,-12,-10.79,-10.73,-8.2,-3.4,0,2.3,8.6,10.73,10.79,12,15.6]){
 const surface=Math.max(top(road,t)??-Infinity,top(bridge,t)??-Infinity);
 assert.ok(Math.abs(surface-(level(t)??.2))<.052,'paving or deck gap at '+t)
}
for(const u of [-1.85,1.85])assert.ok(top(bridge,0,u)>crown+1);
bridges.update(3.2,-778.4,false,'low');assert.ok(bridge.visible);
bridges.update(0,200,false,'low');assert.ok(!bridge.visible);
bridges.update(0,200,true,'low');assert.ok(bridge.visible);
console.log('紫荆木拱桥通过。实测路网、桥面坡度、护栏、两岸铺装和桥下净空。');
