'use strict';
const assert=require('node:assert/strict');
const T=require('../campus/three.js'),makeKit=require('../src/studioKit.js'),room=require('../src/packingRoom.js');
const items=['马杯球衣','高数课本','吹风机','保温杯','午睡毯'];
// Independent 4x4 bitmap tiler. Generate every final case and reach it using
// only the poses, buttons and coloured cells that a player can see.
function origin(mask){
 assert.ok(mask>0);
 while(!(mask&15))mask>>>=4;
 while(!(mask&0x1111))mask>>>=1;
 return mask
}
function placements(mask){
 const options=new Set();
 for(let j=0;j<4;j++){
  let next=0;
  for(let i=0;i<16;i++)if(mask&(1<<i))next|=1<<(3-(i>>2)+4*(i%4));
  mask=origin(next);
  for(let k=0;k<16;k++){
   const shifted=mask<<k;
   if(shifted>0&&shifted<65536&&origin(shifted)===mask)options.add(shifted)
  }
 }
 return [...options]
}
const possible=[0x27,0x33,0x23,0x07,0x03].map(placements),answers=[];
function fill(layout=[],mask=0){
 if(layout.length===5){assert.equal(mask,65535);answers.push(layout);return}
 for(const opt of possible[layout.length])if(!(mask&opt))fill(layout.concat(opt),mask|opt)
}
fill();assert.equal(answers.length,24);
function start(seed){
 const root=new T.Group(),eye=new T.PerspectiveCamera(53,seed%2?390/844:16/9,.1,600);
 root.position.set(179,.28,-623);root.rotation.y=.744;
 const kit=makeKit({T,root,eye});
 const sim=room.create({T,root,eye,kit,seed,site:'紫荆 12 号楼'});
 kit.camera();assert.ok(!kit.walking());
 assert.ok(!kitClear(0,0)&&kitClear(0,7.23));
 function kitClear(x,z){
  kit.reset(true);kit.camera({x:0,y:1,dt:(7.23-z)/4.8});
  const p=root.worldToLocal(eye.position.clone());kit.reset();kit.camera();
  return Math.abs(p.z-z)<.001
 }
 const get=name=>root.getObjectByName(name);
 function click(name){
  const p=get(name).getWorldPosition(new T.Vector3()).project(eye);
  assert.ok(Math.abs(p.x)<.83&&Math.abs(p.y)<.65,name);
  return kit.hit(p.x,p.y)
 }
 function step(input={},dt=.08){
  const p=sim.update(dt,input);
  assert.ok(p.hint.length<24&&p.detail.length<30);
  assert.ok(p.total===5&&p.count>=0&&p.count<=5&&p.score>0&&Number.isInteger(p.score));
  assert.ok(typeof p.ready==='boolean'&&typeof p.flash==='string');
  return p
 }
 const intro=step({},0);
 assert.deepEqual(step({alt:true,action:true,hit:'advice'},0),intro);
 const cells=Array.from({length:16},(_,k)=>{
  assert.equal(click('箱格'+k),'case'+k);
  return get('箱格'+k)
 });
 items.forEach((item,i)=>assert.equal(click('清单'+item),'item'+i));
 assert.equal(click('旋转'),'spin');assert.equal(click('室友提示'),'advice');
 const read=()=>cells.reduce((n,c,i)=>n|([0x92e7bf,0xff9173].includes(c.material.color.getHex())?1<<i:0),0);
 return {step,read,click,get}
}
for(const [seed,answer] of answers.entries()){
 const {step,read,click,get}=start(seed);
 let p=step(),mask=0;
 for(let j=0;j<5;j++){
  const i=items.findIndex(name=>p.hint.includes(name));
  const expect=answer[i];
  for(let k=0;k<4&&origin(read())!==origin(expect);k++)p=step(seed%2?{alt:true}:{hit:click('旋转')});
  assert.equal(origin(read()),origin(expect));
  const anchor=Math.log2(expect&-expect);
  if(seed%2){
   p=step({hit:click('箱格'+anchor)})
  }else{
   for(let k=0;k<8&&read()!==expect;k++){
    const cur=read(),at=Math.log2(cur&-cur);
    const dx=anchor%4-at%4,dy=(anchor>>2)-(at>>2);
    p=step(dx?{tapX:Math.sign(dx)}:{tapY:-Math.sign(dy)})
   }
   assert.equal(read(),expect);
   assert.ok(p.ready);p=step({action:true})
  }
  mask|=expect;assert.equal(p.count,j+1);
  // Actual item geometry should occupy exactly the intended pocket.
  const bb=new T.Box3().setFromObject(get(items[i]));
  assert.ok(get(items[i]).visible&&!bb.isEmpty());
  const item=get(items[i]),pos=new T.Vector3();
  let occupied=0;
  item.children.filter(m=>m.scale.x===.928&&m.scale.z===.928).forEach(m=>{
   pos.copy(m.position).applyMatrix4(item.matrix);
   const x=Math.round((pos.x+.883)/.386+1.5),z=Math.round(pos.z/.386+1.5);
   occupied|=1<<(x+4*z)
  });
  assert.equal(occupied,expect)
 }
 assert.equal(mask,65535);
 p=step({},.88);assert.equal(p.finish,'win');assert.equal(p.metric,'0 次调整');
 assert.equal(p.score,1470);assert.deepEqual(step({hit:'advice'}),p)
}
for(let seed=0;seed<8;seed++){
 const {step,read,click}=start(seed);
 let p=step({hit:click('清单高数课本')});
 assert.match(p.hint,/高数课本/);
 p=step({hit:'case5'});assert.equal(p.count,0);assert.match(p.flash,/死角/);
 p=step({action:true});assert.match(p.flash,/室友/);
 assert.ok(p.ready);p=step({action:true});assert.equal(p.count,1);
 p=step({hit:'item1'});assert.equal(p.count,1);assert.match(p.flash,/已经收好/);
 p=step({hit:'case0'});assert.equal(p.count,1);assert.match(p.flash,/叠/);
 for(let i=1;i<5;i++){
  p=step({hit:click('室友提示')});assert.ok(p.ready&&read()>0);
  assert.deepEqual(step({tapX:1,hit:'item1'},0),{...p,flash:''});
  p=step({action:true});assert.equal(p.count,i+1)
 }
 assert.equal(step({},1).finish,'win');assert.ok(p.score<1470)
}
console.log('行李拼箱通过全部 24 种拼法、两种画幅、实际网格点击、键盘旋转、收纳位置、暂停及死角引导。');
