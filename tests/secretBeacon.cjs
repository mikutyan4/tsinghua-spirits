'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const T=require('../campus/three.js');
require('../src/league.js'); // loads the family-specific meshes
const source=fs.readFileSync(require.resolve('../src/models.js'),'utf8');
const make=vm.runInNewContext(source+'\ncreateFamiliar',{SpiritFamilies:globalThis.SpiritFamilies});
const seen=[];
globalThis.createFamiliar=(three,id,stage,outline)=>{
 const obj=make(three,id,stage,outline);
 seen.push({obj,id,stage,outline});return obj
};
const api=require('../src/secretBeacon.js');
const scene=new T.Scene(),other=new T.Group();scene.add(other);
const fx=api.create(T,scene);
function frame(point,t=1,reduced=false,px=5,pz=0){
 fx.frame({point,t,px,pz,reduced});scene.updateMatrixWorld();
 assert.equal(scene.children[0],other);
 return scene.children[1]
}
function snapshot(o){
 const a=[];
 o.traverse(v=>{
  a.push(...v.matrixWorld.elements);
  if(v.material?.uniforms?.clock)a.push(v.material.uniforms.clock.value)
 });
 assert(a.every(Number.isFinite));return a
}
function check(root,spirit){
 assert.equal(scene.children.length,2);
 const own=root.children.filter(m=>m!==spirit);
 assert(own.length<= (spirit?5:4));
 let triangles=0,shimmer=false,disposed=0;
 const resources=new Set();
 for(const m of own){
  assert(m.isMesh);resources.add(m.geometry);resources.add(m.material);
  for(const data of Object.values(m.geometry.attributes))assert(data.array.every(Number.isFinite));
  if(m.material.transparent){
   assert(m.renderOrder>3);assert(!m.material.depthWrite);assert(m.material.depthTest)
  }
  if(m.material.uniforms?.clock)shimmer=true;
  triangles+=m.geometry.attributes.position.count/3
 }
 assert(shimmer);assert(triangles>100&&triangles<5800);
 for(const item of resources)item.addEventListener('dispose',()=>disposed++);
 return ()=>{assert(!root.parent);assert.equal(disposed,resources.size)}
}
assert(!frame(null));
assert(!frame({id:73,x:0,z:0},0,false,101,0));assert(!seen.length);
let released=()=>{};
const symbols=new Set();
for(const kind of ['gate','seal'])for(let dept=0;dept<21;dept++){
 const point={kind,dept,x:3,y:.2,z:7};
 const obj=frame(point);released();released=check(obj);
 assert.deepEqual(obj.position.toArray(),[3,.2,7]);
 const icon=obj.children.find(m=>!m.material.transparent);
 const verts=icon.geometry.attributes.position.array;
 if(kind==='seal'&&dept===16)assert(Math.abs(icon.position.y-4)<.1);
 if(kind==='seal')symbols.add(Buffer.from(verts.buffer).toString('base64'));
 assert.equal(frame({...point},2),obj);
 const before=snapshot(obj);
 assert.notDeepEqual(snapshot(frame(point,3)),before);
 const calm=snapshot(frame(point,3,true));
 assert.deepEqual(calm,snapshot(frame(point,11,true)));
 if(kind==='gate'){
  const hoop=obj.children.find(m=>m.material.transparent&&m.position.y>1);
  const heading=hoop.rotation.y;
  frame(point,12,false,0,9);assert.equal(hoop.rotation.y,heading);
  frame({...point,x:17},12,false,3,16);
  assert.notEqual(hoop.rotation.y,heading)
 }
}
assert.equal(symbols.size,21);assert.equal(seen.length,0);
let sharedDisposals=0;
for(const id of [48,55,73,80])for(let stage=0;stage<3;stage++){
 const point={id,x:7,y:id<63?44:-.92,roofY:id<63?39:undefined,z:-5,stage};
 const root=frame(point);released();
 const model=seen.at(-1);
 assert.equal(model.id,id);assert.equal(model.stage,stage);assert.equal(model.outline,false);
 assert.equal(root,model.obj.parent);
 const shaft=root.children.find(o=>o.renderOrder===5);
 assert.equal(!!shaft,id<63);
 if(shaft)assert(Math.abs(point.y+shaft.position.y-shaft.scale.y/2-point.roofY)<.1);
 model.obj.traverse(child=>{
  if(!child.isMesh)return;
  for(const asset of [child.geometry,child.material])asset.addEventListener('dispose',()=>sharedDisposals++)
 });
 const cleanup=check(root,model.obj);
 released=()=>{cleanup();assert(!model.obj.parent);assert.equal(sharedDisposals,0)};
 const calm=snapshot(frame(point,1,true));assert.deepEqual(calm,snapshot(frame(point,4,true)));
 assert.notDeepEqual(calm,snapshot(frame(point,2)));
 const n=seen.length;
 for(let t=1;t<90;t++)assert.equal(frame({...point},t/20),root);
 assert.equal(seen.length,n)
}
assert.equal(seen.length,12);
fx.hide();fx.hide();released();assert.equal(scene.children.length,1);
const root=frame({dept:8,x:0,z:0});assert(root);assert(!frame(null));assert(!root.parent);
delete globalThis.createFamiliar;
console.log('秘遇信标通过。21 种立体院徽、穿越环、四位珍稀同窗三阶形态、镜头深度、低动态及资源回收。');
