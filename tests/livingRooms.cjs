'use strict';
const assert=require('node:assert/strict');
const T=require('../campus/three.js'),makeKit=require('../src/studioKit.js');
const rooms=require('../src/livingRooms.js');
assert.deepEqual(Object.keys(rooms),['dorm','service']);
function start(id,seed){
 const room=rooms[id],root=new T.Group();
 root.position.set(231,.28,-631);root.rotation.y=1.22;
 const eye=new T.PerspectiveCamera(52,seed%2?390/844:16/9,.095,640),kit=makeKit({T,root,eye});
 const sim=room.create({T,root,eye,kit,seed,id,site:room.site});
 kit.camera();
 const step=(input={},dt=.08)=>{
  const p=sim.update(dt,input);
  assert.ok(p.count>=0&&p.count<=p.total&&p.hint.length<24&&p.detail.length<30);
  assert.ok(Number.isInteger(p.score)&&p.score>0&&p.score<=10000);
  assert.ok(typeof p.ready==='boolean'&&typeof p.flash==='string');
  assert.ok(['','win'].includes(p.finish));
  return p
 };
 const intro=step({},0);
 assert.deepEqual(step({action:true,alt:true,hit:'bed2',tapX:-1},0),intro);
 for(let i=0;i<(id==='dorm'?4:6);i++){
  const name=id==='dorm'?'0'+(i+1):'取件架 '+'ABC'[i%3]+(i>=3?2:1);
  const point=root.getObjectByName(name).getWorldPosition(new T.Vector3()).project(eye);
  assert.ok(Math.abs(point.x)<.88&&Math.abs(point.y)<.78);
  assert.equal(kit.hit(point.x,point.y),(id==='dorm'?'bed':'shelf')+i)
 }
 return step
}
for(let seed=1;seed<=24;seed++){
 const dorm=start('dorm',seed);
 let p=dorm();
 for(let i=0;i<80&&!p.finish;i++){
  if(p.ready){p=dorm();continue}
  const next=dorm({alt:true});
  const n=Number(next.detail.match(/按 (\d)/)[1])-1;
  if(seed%2)p=dorm({hit:'bed'+n});
  else{
   for(let j=0;j<4&&!p.hint.includes((n+1)+' 号床');j++)p=dorm({tapX:1});
   p=dorm({action:true})
  }
 }
 assert.equal(p.finish,'win');
 assert.equal(p.count,3);assert.equal(p.metric,'9 次');
 const service=start('service',seed);
 p=service({action:true});
 assert.equal(p.metric,'1 误');assert.equal(p.count,0);
 if(seed%3===0)p=service({alt:true});
 for(let j=0;j<720&&!p.finish;j++){
  const match=p.hint.match(/([A-C])([12]) · 已选 ([A-C])([12])/);
  const [,lane,tier,currentLane,currentTier]=match;
  if(p.ready)p=service({action:true});
  else if(lane===currentLane&&tier===currentTier)p=service();
  else if(seed%2)p=service({hit:'shelf'+('ABC'.indexOf(lane)+(tier==='2'?3:0))});
  else if(currentLane!==lane)p=service({tapX:1});
  else p=service({tapY:tier==='2'?1:-1});
 }
 assert.equal(p.finish,'win');assert.equal(p.count,6);assert.equal(p.metric,'1 误');
 assert.equal(p.score,service({action:true}).score)
}
console.log('宿舍熄灯与紫荆驿站通过 24 组布局，含点选、键盘、慢放、暂停、误投与两种画幅。');
