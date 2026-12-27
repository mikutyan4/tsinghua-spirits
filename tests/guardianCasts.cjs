'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const T=require('../campus/three.js');
const Guardians=require('../src/guardians.js');
const familiar=vm.runInNewContext(fs.readFileSync(require.resolve('../src/models.js'),'utf8')+'\ncreateFamiliar',{Guardians});
require('../src/cast7.js');
const spells=globalThis.SpiritCasts[7];
const scene=new T.Group(),batch=require('../src/spectacle.js')(T,scene);
const {position,tint,effect}=batch.geometry.attributes;
const poses=new Set(),trajectories=new Set();
assert.equal(spells.length,5);
let peak=0;
const near=(a,b)=>Math.abs(a-b)<1e-5;
function pose(m){
 m.updateMatrixWorld(true);
 const entries=[];
 m.traverse(o=>{
  if(o.name.startsWith('joint-'))entries.push(...o.matrix.elements)
 });
 assert(entries.length>=4*16&&entries.every(Number.isFinite));
 return entries
}
function frame(n){
 assert(n%3===0&&batch.geometry.drawRange.count===n);
 peak=Math.max(peak,n);
 for(const a of [position,tint,effect]){
  assert(n<=a.count);
  assert.equal(a.updateRanges[0].count,n*a.itemSize);
  for(let k=0;k<n*a.itemSize;k++){
   const v=a.array[k];
   if(!Number.isFinite(v)||a===tint&&(v<0||v>1))assert.fail('Invalid spell geometry')
  }
 }
}
for(const [i,{name,ult}] of Guardians.list.entries()){
 const cast=spells[i],id=147+i;
 assert.equal(cast.name,ult);
 assert(cast.contact>=780&&cast.contact<=1300&&cast.end-cast.contact>=500&&cast.end-cast.contact<=900);
 const forms=[0,1,2].map(age=>familiar(T,id,age,false));
 const details=new Set();
 let lastTop=0;
 for(const model of forms){
  const box=new T.Box3();let n=0;
  for(let t=0;t<6;t+=.27){model.userData.animate(t);box.expandByObject(model,true)}
  assert(box.min.y>=-.015&&box.max.y>lastTop&&box.max.y<=1.9,name+' stage envelope');
  lastTop=box.max.y;
  model.traverse(o=>{if(o.isMesh)n+=o.geometry.index.count});
  details.add(n)
 }
 assert.equal(details.size,3,name+' should grow new details at both level thresholds');
 const body=new T.Group(),model=familiar(T,id),clock=.37;
 const actor={model,body,sign:1,x:-2,y:.24},target={x:2,y:.08};
 model.userData.animate(clock);
 const idle=pose(model);
 const curve=[],motion=[];
 // Seek both ways, then check the same timeline with mirrored opponents.
 for(const sign of [1,-1]){
  actor.x=-2*sign;actor.sign=sign;target.x=2*sign;
  for(let j=0;j<=40;j++){
   const k=sign===1?j:40-j,p=Math.min(1,k/24),r=Math.max(0,(k-24)/16);
   const n=batch.draw(cast,actor,target,p,r,false,clock);
   frame(n);
   const joints=pose(model);
   const delta=[body.position.x*sign,body.position.y,body.rotation.x,body.rotation.y*sign,body.rotation.z*sign];
   assert(delta.every(Number.isFinite));
   let min=Infinity,max=-Infinity,alpha=0;
   for(let v=0;v<n;v++){
    const a=tint.getW(v),x=position.getX(v)*sign;
    alpha=Math.max(alpha,a);
    if(a>.05){min=Math.min(min,x);max=Math.max(max,x)}
   }
   if(k===0||k===40){
    assert(alpha===0&&delta.every(x=>near(0,x)));
    assert(joints.every((x,n)=>near(x,idle[n])),name+' joints should return to rest')
   }
   if(k===6||k===16||k===24){
    assert(alpha>.5&&min<max&&delta.some(x=>Math.abs(x)>.01));
    assert.notDeepEqual(joints,idle);
    if(k===24)assert(min<2&&max>2,name+' must reach opponent')
   }
   const range=[min,max,alpha,n];
   if(sign===1){curve.push(range);motion.push(delta)}
   else{
    assert(range.every((x,i)=>x===curve[k][i]||near(x,curve[k][i])),name+' flipped path');
    assert(delta.every((x,i)=>near(x,motion[k][i])),name+' flipped pose')
   }
  }
 }
 trajectories.add(JSON.stringify(curve));poses.add(JSON.stringify(motion));
 // A narrow, vertically staggered doubles field uses the same effect batch.
 const from={...actor,x:-.42,y:.69,sign:1},to={x:.46,y:-.86};
 for(let k=0;k<=20;k++){
  const n=batch.draw(cast,from,to,Math.min(1,k/12),Math.max(0,(k-12)/8),true,clock);
  frame(n);
  assert.deepEqual(pose(model),idle);
  for(let v=0;v<n;v++)assert(tint.getW(v)<.63)
 }
 batch.hide();assert(!scene.children[0].visible)
}
assert.equal(poses.size,5);assert.equal(trajectories.size,5);
console.log('五只神兽、15 种独立形态通过。双向释放、命中、倒放复位、竖屏双打和低动态均正常，单帧最多 '+peak+' 个特效顶点。');
