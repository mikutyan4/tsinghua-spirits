'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),zlib=require('node:zlib');
const T=require('../campus/three.js');
const createRover=require('../src/rover.js'),Speedway=require('../src/speedway.js');
const grid=zlib.gunzipSync(fs.readFileSync(require.resolve('../campus/paths.bin')));
assert.equal(grid.length,3800*4700);
function tile(x,z){
 const i=Math.floor((x+940)*2),j=Math.floor((z+910)*2);
 assert.ok(i>=0&&i<3800&&j>=0&&j<4700);
 return grid[j*3800+i]
}
const turf=tile(500,-26);
assert.ok(turf>2);
const height=(x,z)=>1.65+tile(x,z)*.01;

// Check the whole course on the half-metre campus raster, out to the
// ends of the gantry. A closed spline also has to work behind the start.
{
 const {length,sample}=Speedway.create(T,16);
 assert.ok(length>200&&length<240);
 for(let m=0;m<length;m+=.25){
  const a=sample(m),b=sample(m-length);
  assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<1e-7);
  assert.ok(Math.abs(Math.hypot(a.dx,a.dz)-1)<.001);
  for(let k=-29;k<=29;k++){
   const p=sample(m,k*7.16/29);
   assert.equal(tile(p.x,p.z),turf,'赛道离开东操草地 '+JSON.stringify(p))
  }
 }
}

// Geometry and articulation in a document-free Node process.
{
 const {root,update}=createRover(T);
 const box=new T.Box3().setFromObject(root,true),size=box.getSize(new T.Vector3());
 assert.ok(Math.abs(box.min.y)<.01);
 assert.ok(size.x>1.8&&size.x<2.1&&size.y>1.25&&size.y<1.55&&size.z>3.45&&size.z<3.8);
 let calls=0;
 root.traverse(o=>{
  if(!o.isMesh)return;
  calls++;
  const g=o.geometry;
  for(const attr of Object.values(g.attributes)){
   assert.equal(attr.count,g.attributes.position.count);
   assert.ok(attr.array.every(Number.isFinite),o.name)
  }
  if(g.index)assert.ok(g.index.array.every(i=>i<g.attributes.position.count),o.name)
 });
 assert.ok(calls<=12);
 const left=root.getObjectByName('前左轮'),right=root.getObjectByName('前右轮');
 const back=root.getObjectByName('后右轮'),light=root.getObjectByName('加速流光');
 update(.02,8,0,false,.02);assert.ok(right.rotation.x<0);
 update(.02,-8,0,false,.04);assert.ok(Math.abs(right.rotation.x)<1e-9);
 for(let i=1;i<=50;i++)update(.02,14,1,true,.04+i*.02);
 assert.ok(right.parent.rotation.y<left.parent.rotation.y&&left.parent.rotation.y<0);
 assert.equal(back.parent.rotation.y,0);
 assert.ok(light.visible&&light.material.opacity>.9);
 for(let i=1;i<=50;i++)update(.02,-8,-1,false,1.04+i*.02);
 assert.ok(left.parent.rotation.y>right.parent.rotation.y&&right.parent.rotation.y>0);
 assert.equal(light.visible,false);
 root.updateMatrixWorld();
 root.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
}

// Take the requested number of gates, then coast down the centre. A
// negative request deliberately aims at the cones in every lane.
function lap(seed,requested,dt=.04){
 const c=Speedway.create(T,seed);
 let peak=0;
 for(let n=0;n<3000&&!c.done;n++){
  const lane=c.gates[c.index]?.lane||0;
  const x=requested<0?-lane:c.index<requested?lane:0;
  const before=c.distance,crashes=c.crashes;
  Speedway.drive(c,dt,{x,y:1,action:c.cool<=0});
  assert.ok(c.distance>=before&&c.distance<=c.length&&Math.abs(c.offset)<=4.45);
  if(c.crashes>crashes)assert.ok(c.turbo===0&&c.speed<9);
  peak=Math.max(peak,c.speed)
 }
 assert.ok(peak>12.5&&c.time>0);
 assert.equal(c.done,requested>=6?'win':'fail');
 assert.equal(c.distance,c.length);assert.equal(c.index,8);
 assert.equal(c.flags,Math.max(0,requested));assert.equal(c.crashes,requested<0?8:0);
 assert.equal(c.gates.filter(g=>g.success).length,c.flags);
 assert.ok(c.gates.every((g,i)=>g.crossed>(i?c.gates[i-1].crossed:0)));
 const before=[c.distance,c.flags,c.time,c.done];
 Speedway.drive(c,.1,{x:1,y:1,action:true});
 assert.deepEqual([c.distance,c.flags,c.time,c.done],before);
 return {gates:c.gates,time:c.time}
}
for(const n of [-1,0,5,6])lap(16,n);
const patterns=new Set();
for(let seed=1;seed<=16;seed++){
 const run=lap(seed,8);
 assert.deepEqual(lap(seed,8),run);
 patterns.add(run.gates.map(g=>g.lane).join());
 lap(seed,8,1/15)
}
assert.ok(patterns.size>=4);
{
 const c=Speedway.create(T,1);
 Speedway.drive(c,.5,{x:0,y:1,action:true});
 const {cool,turbo}=c;
 Speedway.drive(c,.5,{x:0,y:1,action:true});
 assert.ok(c.cool<cool&&c.turbo<turbo,'冷却期间不能再次点火');
 const speed=c.speed;
 Speedway.drive(c,.5,{x:0,y:-1});
 assert.ok(c.speed<speed&&c.speed>0,'减速键没有降低车速')
}

// Follow only the public HUD hints. Validate the physical car, camera
// projection and gate status throughout a desktop and a portrait lap.
function driveEvent(aspect,overhead,wrong=false){
 const root=new T.Group(),eye=new T.PerspectiveCamera(55,aspect,.095,640);
 const {update,state}=Speedway.createEvent({T,root,eye,seed:16,height});
 const car=root.getObjectByName('东操 · THU 01');
 assert.ok(car);
 const wheels=['前左轮','前右轮','后左轮','后右轮'].map(name=>car.getObjectByName(name));
 let hud=update(0,{}),flashes=0;
 assert.equal(hud.progress,0);assert.equal(hud.total,8);
 const startY=eye.position.y,projected=new T.Vector3();
 for(let frame=0;frame<1500&&!hud.finish;frame++){
  const x=(wrong?-1:1)*(hud.side||0);
  hud=update(.04,{x,y:1,action:!hud.boost,alt:overhead&&!frame});
  assert.equal(state.overhead,overhead);
  const arch=root.getObjectByName('东操 · 起终点拱门');
  if(state.distance<11&&(overhead||aspect<1))assert.ok(!arch.visible);
  if(state.distance>190)assert.ok(arch.visible);
  if(overhead)assert.ok(eye.position.y>startY+5);
  assert.equal(hud.progress,state.distance/state.length);
  assert.equal(hud.count,state.flags);
  assert.equal(tile(car.position.x,car.position.z),turf);
  assert.ok(eye.position.y>car.position.y+2);
  eye.updateMatrixWorld();
  projected.copy(car.position);projected.y+=.6;projected.project(eye);
  assert.ok(Math.abs(projected.x)<1&&Math.abs(projected.y)<1&&projected.z>0&&projected.z<1,
   '追车相机丢失赛车 '+[aspect,overhead,state.distance,projected.x,projected.y]);
  for(const wheel of wheels){
   wheel.getWorldPosition(projected).project(eye);
   assert.ok(Math.abs(projected.x)<1&&Math.abs(projected.y)<1,
    '镜头裁到'+wheel.name+' '+[aspect,overhead,state.distance,projected.x,projected.y])
  }
  if(hud.flash)flashes++
 }
 assert.equal(flashes,8);assert.equal(hud.progress,1);
 assert.equal(hud.finish,wrong?'fail':'win');assert.equal(hud.count,wrong?0:8);
 assert.ok(Number.isFinite(hud.score)&&hud.summary);
 if(wrong)assert.equal(hud.score,0);
 return hud.score
}
for(const aspect of [16/9,360/800])for(const overhead of [false,true]){
 assert.ok(driveEvent(aspect,overhead)>driveEvent(aspect,overhead,true))
}

// Ambient practice is lazy, does not depend on a camera or player position,
// and leaves one mesh of markings visible while the car yields to pedestrians.
{
 const scene=new T.Scene(),practice=Speedway.createPractice({T,scene,height});
 function draws(){
  let count=0;
  scene.traverseVisible(o=>{if(o.isMesh)count++});
  return count
 }
 practice(false,0);assert.equal(scene.children.length,0);
 practice(true,0);
 const car=scene.getObjectByName('东操 · THU 01'),wheel=car.getObjectByName('前左轮');
 const start=car.position.clone(),previous=start.clone(),total=draws();
 const course=Speedway.create(T,1),speed=8.5;
 assert.ok(total>1&&total<=9);
 for(let i=1;i<=640;i++){
  const t=i*.04,p=course.sample(t*speed);
  practice(true,t);
  assert.equal(tile(car.position.x,car.position.z),turf);
  assert.ok(Math.hypot(p.x-car.position.x,p.z-car.position.z)<1e-6);
  assert.ok(Math.abs(previous.distanceTo(car.position)-.04*speed)<.002);
  previous.copy(car.position)
 }
 const loop=course.length/speed;
 practice(true,loop);assert.ok(car.position.distanceTo(start)<1e-6);
 practice(true,loop,start.x+3.6,start.z);
 assert.ok(car.visible&&wheel.material.opacity>0&&wheel.material.opacity<1);
 practice(true,loop,start.x,start.z);assert.equal(draws(),1);
 practice(false,loop);assert.equal(draws(),0);
 practice(true,loop+1);assert.equal(draws(),total);
 assert.equal(wheel.material.opacity,1);
 assert.equal(scene.getObjectByName(car.name),car);
 assert.equal(scene.children.length,1)
}
console.log('东操全赛道栅格、赛车模型、16 种子复现、冲刺变道、撞锥与 6 旗判定、横竖屏相机和练车避让通过。')
