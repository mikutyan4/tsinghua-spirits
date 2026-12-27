'use strict';
// Solve from the live hints, labels and projected scene, including touch picks.
const assert=require('node:assert/strict');
const fs=require('node:fs'),zlib=require('node:zlib');
const T=require('../campus/three.js'),studio=require('../src/studioKit.js');
const games=require('../src/artsGames.js');
const paths=zlib.gunzipSync(fs.readFileSync(require.resolve('../campus/paths.bin')));
const ground=(x,z)=>paths[Math.floor((z+910)*2)*3800+Math.floor((x+940)*2)];
const height=(x,z)=>{assert.ok(ground(x,z));return ground(x,z)===2?1.85:1.7};
const idle={x:0,y:0,dx:0,dy:0,tapX:0,tapY:0,action:false,alt:false,hit:null};
assert.deepEqual(Object.keys(games),['4','5','18','19','20']);
function start(id,seed){
 const root=new T.Group(),eye=new T.PerspectiveCamera(53,seed%2?390/844:16/9,.095,640);
 const data=games[id];
 for(const [key,len] of Object.entries({title:6,objective:19,help:74,primary:3,alternate:3,unit:2,keys:33})){
  assert.ok(data[key].length>0&&data[key].length<=len,key+' '+data[key])
 }
 if(!data.outdoor)root.position.set(241,0,562);
 const kit=studio({T,root,eye}),targets=new Map(),pick=kit.pick;
 kit.pick=(o,k)=>{targets.set(k,o);return pick(o,k)};
 const {update}=data.create({T,root,eye,id,seed,height,freeGround:ground,kit});
 if(!data.outdoor)kit.camera();
 function step(input={},dt=.1){
  const r=update(dt,{...idle,...input});
  assert.ok(Number.isInteger(r.score)&&r.score>=0&&r.score<=10000);
  assert.ok(Number.isInteger(r.total)&&Number.isInteger(r.count)&&r.count>=0&&r.count<=r.total);
  assert.ok(r.hint.length<=23&&r.metric.length<=8&&r.detail.length<30,JSON.stringify(r));
  assert.ok(['','win','fail'].includes(r.finish)&&typeof r.flash==='string'&&typeof r.ready==='boolean');
  return r
 }
 function hit(key){
  const o=targets.get(key);assert.ok(o,key);
  root.updateMatrixWorld(true);eye.updateMatrixWorld();
  const p=new T.Box3().setFromObject(o).getCenter(new T.Vector3()).project(eye);
  assert.ok(Math.abs(p.x)<.96&&Math.abs(p.y)<.91&&Math.abs(p.z)<1,key);
  assert.equal(kit.hit(p.x,p.y),key);
  return {hit:key}
 }
 function pose(){
  root.updateMatrixWorld(true);eye.updateMatrixWorld();
  const arr=[...eye.matrixWorld.elements,...eye.projectionMatrix.elements];
  root.traverse(o=>arr.push(...o.matrixWorld.elements,+o.visible));
  assert.ok(arr.length>180&&arr.every(Number.isFinite));return arr
 }
 const intro=step({},0),p=pose();
 assert.deepEqual(step({x:1,action:true,alt:true,tapX:1,hit:'panel1'},0),intro);
 assert.deepEqual(pose(),p);
 for(const k of targets.keys())hit(k);
 return {root,eye,step,hit,intro}
}
function complete(r,cap){
 assert.equal(r.finish,'win',JSON.stringify(r));assert.equal(r.count,r.total);
 assert.ok(r.summary&&r.score>0&&r.score<=cap)
}

function tea(seed){
 const {step,hit,intro}=start(4,seed);
 const tanks=['红茶','鲜奶','桂蜜'];
 let r=intro;
 for(let i=0;i<6;i++){
  const [,drink,amount]=r.hint.match(/· (..) (\d+)毫升/);
  for(let k=0;k<3&&!r.detail.includes('当前 '+drink);k++){
   r=step(seed%2?hit('tank'+tanks.indexOf(drink)):{tapX:1})
  }
  assert.ok(r.detail.includes('开阀'));
  r=step({action:true});
  for(let k=0;k<40&&parseInt(r.metric)<amount-6;k++)r=step();
  assert.ok(r.ready);r=step(seed%2?hit('pour'):{action:true});
  assert.equal(r.count,Math.floor((i+1)/2))
 }
 complete(r,600)
}
function dye(seed){
 const {step,hit,intro}=start(5,seed);
 let r=step(hit('panel0'));r=step({alt:true});assert.equal(r.detail,intro.detail);
 const target=r.hint.slice(2,4);
 for(let i=0;i<4;i++){
  if(i&&!(seed%2))r=step({tapX:1});
  for(let n=0;n<2&&r.detail.split('　')[i]!==target;n++)r=step(seed%2?hit('panel'+i):{action:true});
 }
 for(let i=0;i<25&&!r.finish;i++)r=step();
 complete(r,600)
}
function court(seed){
 const {step,hit,intro}=start(18,seed);
 let r=intro;
 for(let k=0;k<3;k++){
  let blocked=-1;
  for(let j=0;j<3;j++){
   r=step(hit('person'+j));
   const target=r.hint.slice(4,6);
   const selected=['红伞','蓝旗','金钟'].indexOf(target);
   if(seed%2)r=step(hit('item'+selected));
   else{
    for(let n=0;n<3&&!r.hint.endsWith(target);n++)r=step({tapY:1});
    r=step({action:true})
   }
   if(r.ready){
    assert.equal(blocked,-1);blocked=j
   }else assert.ok(r.detail.includes('畅通'))
  }
  assert.notEqual(blocked,-1);
  r=step(hit('person'+blocked));
  for(let i=0;i<3&&!r.hint.endsWith(r.hint.slice(4,6));i++)r=step({tapY:-1});
  r=step({action:true});assert.ok(r.ready);
  r=step({alt:true});assert.equal(r.count,k+1)
 }
 complete(r,450)
}
function press(seed){
 const {step,intro,eye,root}=start(19,seed);
 const dt=seed%2?.04:.1,sites=[];
 let r=intro;
 for(let i=0;i<750&&!r.finish;i++){
  const input={};
  if(r.ready)input.action=true;
  else if(Number.isFinite(r.arrow)){
   const x=Math.sin(r.arrow),y=Math.cos(r.arrow);
   if(seed%2){input.dx=11*x;input.dy=-11*y}
   else {input.x=Math.abs(x)>.5?Math.sign(x):0;input.y=Math.abs(y)>.5?Math.sign(y):0}
   input.alt=seed%3===0&&r.metric==='1×'
  }
  r=step(input,dt);
  if(!r.photo)continue;
  sites.push(r.species);assert.ok(r.points>=100&&r.points<=150);
  root.updateMatrixWorld(true);eye.updateMatrixWorld();
  const kite=root.getObjectByName('校报 · 纸鸢'),p=new T.Vector3();
  kite.traverse(o=>{
   if(!o.isMesh)return;
   const pos=o.geometry.attributes.position;
   for(let k=0;k<pos.count;k++){
    p.fromBufferAttribute(pos,k).applyMatrix4(o.matrixWorld).project(eye);
    assert.ok(Math.max(Math.abs(p.x),Math.abs(p.y),Math.abs(p.z))<1,'clipped kite')
   }
  });
  const hold=step({action:true});assert.equal(hold.count,sites.length);assert.ok(!hold.photo);
 }
 assert.deepEqual(sites,['大礼堂','二校门','主楼喷泉']);complete(r,450)
}
function poetry(seed){
 const {step,root,hit,intro}=start(20,seed);
 const boat=root.getObjectByName('诗舟'),lamps=root.getObjectByName('流觞池').children.filter(o=>o.name.startsWith('浮灯'));
 let r=intro;
 for(const letter of intro.hint.slice(0,5)){
  const i=lamps.findIndex(o=>o.name.endsWith(letter));
  const target=lamps[i];
  if(seed%2)r=step(hit('lamp'+i));
  else r=step({alt:true});
  // Move into the open channel before crossing between lamp rows.
  let via=Math.hypot(boat.position.x-target.position.x,boat.position.z-target.position.z)>3.1;
  for(let f=0;!r.ready&&f<120;f++){
   if(Math.hypot(boat.position.x,boat.position.z)<.48)via=false;
   const x=(via?0:target.position.x)-boat.position.x,z=(via?0:target.position.z)-boat.position.z;
   r=step(seed%2?{}:{x:Math.abs(x)>.3?Math.sign(x):0,y:Math.abs(z)>.3?-Math.sign(z):0})
  }
  assert.ok(r.ready,seed+' '+letter+' '+r.detail);
  r=step({action:true});assert.ok(!target.visible)
 }
 complete(r,500)
}
{
 const {step,intro}=start(4,1);
 const id=['红茶','鲜奶','桂蜜'].indexOf(intro.hint.match(/· (..) /)[1]);
 if(id!==1)step({hit:'tank'+id});
 step({action:true});
 let overflow=false;
 for(let i=0;i<35;i++)if(step().flash.includes('溢杯'))overflow=true;
 assert.ok(overflow)
}
// At this seed the 新 lantern drifts outside the catch radius exactly
// between the green prompt and the simulated player's next keypress.
poetry(15918);
for(let i=1;i<=24;i++){
 const seed=i===24?100000:i;
 for(const run of [tea,dye,court,press,poetry])run(seed)
}
console.log('五馆各 24 轮通过，含横竖屏取景、三维点选、键盘操作、暂停、撤回和溢杯重试。');
