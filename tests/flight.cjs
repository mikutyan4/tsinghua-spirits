'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),zlib=require('node:zlib');
const T=require('../campus/three.js');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file));
const createFamiliar=vm.runInNewContext(read('src/models.js')+'\ncreateFamiliar');
const createFlight=vm.runInNewContext(read('src/flight.js')+'\ncreateFlight',{createFamiliar});
assert.equal(typeof require('../src/flight.js'),'function');

function start(seed,aspect=16/9){
 const scene=new T.Scene(),root=new T.Group();
 scene.add(root);
 const eye=new T.PerspectiveCamera(60,aspect,.095,640);
 const {update}=createFlight({T,root,eye,seed});
 const pilot=root.getObjectByName('航院 · 纸翼燕');
 const bird=pilot.children[0];
 const hoops=root.children.filter(o=>o.name.startsWith('穿环 · '));
 assert.equal(hoops.length,6);
 assert.equal(bird.userData.keep,true);
 return {root,eye,pilot,bird,hoops,update}
}

// Check the actual campus mesh in the three-dimensional flight corridor.
// The gate and auditorium have their own mesh files, outside campus.bin.
function heights(){
 const data=zlib.gunzipSync(read('campus/campus.bin'));
 const cells=new Map();
 const key=(x,z)=>x*1000+z;
 const add=(x,y,z)=>{
  const k=key(Math.floor(x/15),Math.floor(z/15));
  if(y>(cells.get(k)||0))cells.set(k,y)
 };
 let pos=0;
 const word=()=>data.readUInt32LE((pos+=4)-4);
 for(let j=word();j>0;j--){
  const count=word(),indices=word(),id=word();
  const p=new Float32Array(data.buffer,data.byteOffset+pos,count*3);
  if(id>=6)for(let i=0;i<p.length;i+=3)add(p[i],p[i+1],p[i+2]);
  pos=(pos+18*count+3)&~3;
  pos=(pos+(count<65536?2:4)*indices+3)&~3
 }
 for(const [name,z,angle] of [['SecondGate',476,.03],['Auditorium',173,.055]]){
  const a=zlib.gunzipSync(read('campus/'+name+'.bin'));
  const p=new Float32Array(a.buffer,a.byteOffset+8,a.readUInt32LE(0)*3);
  for(let i=0;i<p.length;i+=3)add(-148+p[i]*Math.cos(angle)+p[i+2]*Math.sin(angle),p[i+1]+.2,z+p[i+2]*Math.cos(angle)-p[i]*Math.sin(angle))
 }
 return p=>{
  const x=Math.floor(p.x/15),z=Math.floor(p.z/15);
  let max=0;
  for(let i=x-1;i<=x+1;i++)for(let j=z-1;j<=z+1;j++)max=Math.max(max,cells.get(key(i,j))||0);
  return max
 }
}
const roof=heights();

{
 const {update,pilot,eye,root,bird}=start(1);
 const intro=update(0);
 assert.equal(intro.total,6);
 assert.equal(intro.count,0);
 assert.equal(intro.ready,true);
 assert.match(intro.hint,/二校门/);
 const origin=pilot.position.clone(),camera=eye.position.clone();
 for(let i=0;i<10;i++)assert.deepEqual(update(0,{x:1,y:1,dx:80,dy:90}),intro);
 assert.equal(pilot.position.distanceTo(origin),0);
 assert.equal(eye.position.distanceTo(camera),0);
 const oldFov=eye.fov;
 eye.aspect=.45;eye.updateProjectionMatrix();update(0);
 assert.ok(eye.fov>oldFov);
 assert.equal(pilot.position.distanceTo(origin),0);
 assert.ok(eye.position.distanceTo(camera)>1);
 const dragged=start(1);
 dragged.update(.1,{dx:110,dy:-70});
 update(.1);
 assert.ok(dragged.pilot.position.x>pilot.position.x+7);
 assert.ok(dragged.pilot.position.y>pilot.position.y+4);
 dragged.root.removeFromParent();
 root.removeFromParent();
 assert.equal(bird.parent,null)
}

// A simulated player only has the public HUD and visible controls. For the
// coarse policy, press just one direction for 300 ms, then check the arrow.
function fly(seed,policy,dt=.1,aspect=16/9){
 const {root,eye,pilot,hoops,update}=start(seed,aspect);
 let s=update(0),keys={},passed=0,lastCamera=eye.quaternion.clone();
 const events=[];
 for(let i=0;!s.finish;i++){
  assert.ok(i*dt<31);
  if(policy==='idle')keys={};
  else if(policy==='missLast'&&passed===5)keys={y:-1};
  else if(policy==='floor')keys={y:-1,x:seed===1?-1:1};
  else if(policy!=='coarse'||i%3===0){
   const a=s.arrow,x=Math.sin(a),y=Math.cos(a);
   if(a===undefined||s.ready&&policy==='coarse')keys={};
   else if(policy==='coarse')keys=Math.abs(x)>Math.abs(y)?{x:Math.sign(x)}:{y:Math.sign(y)};
   else keys={x,y}
  }
  const prev=s;
  s=update(dt,keys);
  eye.updateMatrixWorld();
  assert.ok(Number.isInteger(s.score)&&s.score>=s.count*100&&s.score<=s.count*150);
  assert.ok(s.count>=prev.count&&s.count<=prev.count+1);
  assert.ok(eye.quaternion.angleTo(lastCamera)<dt*1.2,'abrupt turn');
  lastCamera.copy(eye.quaternion);
  assert.ok(pilot.position.y-roof(pilot.position)>4,'roof clearance');
  assert.ok(eye.position.y-roof(eye.position)>4,'camera clearance');
  const ndc=pilot.position.clone().project(eye);
  assert.ok(Math.abs(ndc.x)<.02&&ndc.y>-.45&&ndc.y<-.2&&Math.abs(ndc.z)<1);
  if(s.flash){
   const gate=hoops[passed++];
   assert.ok(prev.hint.startsWith(gate.name.slice(5)));
   events.push(s.flash);
   assert.equal(update(0).flash,'')
  }
 }
 assert.equal(passed,6);
 assert.equal(s.finish,s.count>=5?'win':'fail');
 assert.ok(s.summary.includes(String(s.score)));
 assert.deepEqual(update(.1,{x:1,y:1}),s);
 root.removeFromParent();
 return {events,count:s.count,score:s.score}
}
for(const seed of [1,2,3,4,17,57,365,941,50000,100000]){
 assert.ok(fly(seed,'idle').count<5);
 assert.ok(fly(seed,'coarse',.1,9/20).count>=5);
 assert.equal(fly(seed,'fine',.05).count,6)
}
assert.equal(fly(2,'missLast').count,5);
assert.equal(fly(1,'floor').count,0);
assert.equal(fly(2,'floor').count,0);
assert.deepEqual(fly(37,'fine',1/30),fly(37,'fine',1/30,9/20));
console.log('纸翼燕穿环通过 · 实景净空、模型释放、暂停、触控、横竖屏、侧风和五环及格线。')
