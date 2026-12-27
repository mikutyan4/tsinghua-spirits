'use strict';
const assert=require('node:assert/strict');
const T=require('../campus/three.js'),createKit=require('../src/studioKit.js');
const course=require('../src/courseRoom.js');
const row=i=>Math.floor(i/3),col=i=>i%3;
const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8]];
const count=slots=>lines.filter(line=>new Set(line.map(i=>slots[i])).size===3).length;
// Independent breadth-first search over reachable schedules to check the
// actual score and suggested trades, including boards with multiple answers.
function shortest(slots,pins){
 const seen=new Set([slots.join()]),queue=[[slots,0]];
 for(const [s,d] of queue){
  if(count(s)===6)return d;
  for(let a=0;a<8;a++)for(let b=a+1;b<9;b++){
   if(pins.includes(a)||pins.includes(b)||s[a]===s[b])continue;
   const t=s.slice();[t[a],t[b]]=[s[b],s[a]];
   const key=t.join();
   if(!seen.has(key)){seen.add(key);queue.push([t,d+1])}
  }
 }
 assert.fail('课表无解')
}
function play(seed,advanced){
 const eye=new T.PerspectiveCamera(57,seed%2?390/844:16/9,.095,640);
 const root=new T.Group();root.position.set(99,.28,344);root.rotation.y=.63;
 const kit=createKit({T,root,eye});
 const game=course.create({T,root,eye,kit,seed,site:advanced?'第六教学楼 B 区':'第四教学楼'});
 kit.camera();root.updateWorldMatrix(true,true);
 const step=(input={},dt=.05)=>{
  const r=game.update(dt,input);
  assert.ok(r.hint&&r.hint.length<=23&&r.detail.length<=29&&r.metric.length<=8);
  assert.ok(r.count>=0&&r.count<=6&&r.total===6);
  assert.ok(Number.isInteger(r.score)&&r.score>0&&r.score<=1200);
  return r
 };
 const intro=step({},0);
 assert.deepEqual(step({action:true,tapX:1,alt:true},0),intro);
 const targets=Array.from({length:9},(_,i)=>root.getObjectByName('slot'+i));
 const pick=i=>{
  const pos=targets[i].getWorldPosition(new T.Vector3()).project(eye);
  assert.ok(Math.abs(pos.x)<.84&&Math.abs(pos.y)<.78);
  const hit=kit.hit(pos.x,pos.y);
  assert.equal(hit,'slot'+i);
  return hit
 };
 const board=root.getObjectByName('选课黑板');
 const cards=board.children.filter(o=>o.isGroup);
 assert.equal(cards.length,9);
 const read=()=>targets.map(slot=>cards.find(c=>c.position.x===slot.position.x&&c.position.y===slot.position.y).name);
 const start=read(),slots=start.slice(),pins=[];
 assert.equal(new Set(slots).size,3);
 assert.equal(intro.count,count(slots));
 for(let i=0;i<9;i++){
  const res=step({hit:pick(i)});
  if(res.flash.includes('固定'))pins.push(i);
  else assert.equal(step({hit:pick(i)}).primary,'选课')
 }
 assert.equal(pins.length,advanced?2:1);
 const optimal=shortest(slots,pins);
 assert.ok(optimal>=2);
 const a=slots.findIndex((n,i)=>!pins.includes(i)&&slots.some((v,j)=>i!==j&&v===n&&!pins.includes(j)));
 const b=slots.findIndex((n,i)=>!pins.includes(i)&&a!==i&&slots[a]===n);
 step({hit:pick(a)});
 assert.match(step({hit:pick(b)}).flash,/同一/);
 assert.equal(step({hit:pick(a)}).metric,'0 步');
 let cursor=a;
 function confirm(i){
  if(seed%2)return step({hit:pick(i)});
  while(col(cursor)!==col(i)){const tapX=Math.sign(col(i)-col(cursor));step({tapX});cursor+=tapX}
  while(row(cursor)!==row(i)){const tapY=Math.sign(row(cursor)-row(i));step({tapY});cursor-=3*tapY}
  return step({action:true})
 }
 for(let n=1;n<=optimal;n++){
  const hud=step({alt:true});
  assert.deepEqual(step({alt:true}),hud);
  const [i,j]=hud.detail.match(/\d+/g).map(k=>Number(k)-1);
  assert.ok(!pins.includes(i)&&!pins.includes(j));
  confirm(i);
  const flight=confirm(j);
  assert.match(flight.hint,/调课/);
  const middle=step({hit:pick(i)},.14);
  assert.deepEqual(step({action:true},0),middle);
  assert.ok(cards.some(c=>c.position.z>1));
  [slots[i],slots[j]]=[slots[j],slots[i]];
  const r=step({},.28);
  assert.equal(r.metric,n+' 步');
  assert.equal(r.count,count(slots));
  assert.deepEqual(read(),slots);
  if(n<optimal)assert.ok(!r.finish);
  else{
   assert.equal(r.finish,'win');
   assert.equal(r.count,6);
   assert.equal(r.score,1200-80*optimal);
   assert.ok(r.summary.includes('最少 '+optimal+' 步'));
   assert.equal(step({hit:pick(i)}).metric,r.metric)
  }
 }
 return start.join()+pins.join()
}
for(const advanced of [false,true]){
 const maps=new Set(Array.from({length:20},(_,i)=>play(i+1,advanced)));
 assert.equal(maps.size,20);
 assert.equal(play(37,advanced),play(37,advanced))
}
console.log('自主排课两档均通过，含独立最短路校验、固定课程、暂停、重玩、横竖屏点选和键盘操作。');
