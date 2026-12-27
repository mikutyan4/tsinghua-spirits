'use strict';
// Public controls + visible tips only. Use the same Three and camera framing
// as the game, without requiring a document or a WebGL context.
const assert=require('node:assert/strict'),fs=require('node:fs'),zlib=require('node:zlib');
const T=require('../campus/three.js'),kitFor=require('../src/studioKit.js');
const games=require('../src/engineeringGames.js');
const flow=zlib.gunzipSync(fs.readFileSync(require.resolve('../campus/flow.bin')));
const depth=(x,z)=>flow[4*(Math.floor((x+940)*2048/1900)+2048*Math.floor((z+910)*2560/2350))+2];
const taps={tapX:-1,tapY:1,x:1,y:1,hit:'gear3',action:true,alt:true};
function open(id,seed,aspect=16/9){
 const game=games[id],root=new T.Group(),eye=new T.PerspectiveCamera(55,aspect,.095,640);
 const kit=kitFor({T,root,eye}),round=game.create({T,kit,root,eye,seed,id});
 const boat=root.getObjectByName('荷塘 · 双体采样艇');
 function tick(dt,input={}){
  const h=round.update(dt,input);
  if(!game.outdoor)kit.camera();
  eye.updateMatrixWorld();root.updateMatrixWorld();
  assert.ok(eye.matrixWorld.elements.every(Number.isFinite));
  assert.ok(h.metric.length<=8&&h.hint.length<=23&&h.detail.length<30);
  assert.ok(Number.isInteger(h.count)&&h.count>=0&&h.count<=h.total&&h.total<=999);
  assert.ok(typeof h.ready==='boolean'&&typeof h.flash==='string');
  assert.ok(['','win','fail'].includes(h.finish));
  assert.ok(Number.isInteger(h.score)&&h.score>=0&&h.score<=10000);
  if(boat){
   assert.ok(depth(boat.position.x,boat.position.z)>210,'船偏离深水');
   if(!h.finish){
    const p=root.getObjectByName('水样浮标 '+(h.count+1)).position;
    assert.ok(Math.hypot(p.x-boat.position.x,p.z-boat.position.z)>2,'船首穿入采样浮标')
   }
   const screen=boat.position.clone().project(eye);
   assert.ok(Math.max(Math.abs(screen.x),Math.abs(screen.y),Math.abs(screen.z))<1);
   assert.ok(eye.position.y>0)
  }
  return h
 }
 const first=tick(0);
 assert.deepEqual(tick(0,taps),first);
 assert.equal(first.finish,'');
 if(boat){
  const target=root.getObjectByName('水样浮标 1').position.clone();
  target.y+=1.1;target.project(eye);
  assert.ok(Math.abs(target.x)<.86&&Math.abs(target.y)<.77,'首个浮标不在开场视野')
 }
 if(seed===1){
  let calls=0,triangles=0;
  root.traverse(o=>{
   if(!o.isMesh)return;
   calls++;
   triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;
   for(const attr of Object.values(o.geometry.attributes))assert.ok(attr.array.every(Number.isFinite));
   assert.ok(o.matrixWorld.elements.every(Number.isFinite))
  });
  assert.ok(calls>5&&calls<100&&triangles<50000);
  if(!boat){
   kit.reset(true);
   for(let j=0;j<32;j++)kit.camera({dt:.075,y:1});
   assert.ok(eye.position.z>1.8&&eye.position.z<3.5,'步行穿过实验台');
   for(let j=0;j<21;j++)kit.camera({dt:.075,x:1});
   for(let j=0;j<22;j++)kit.camera({dt:.075,y:1});
   assert.ok(eye.position.z<0,'无法从侧面绕行');
   kit.reset();kit.camera()
  }
  if(boat)for(let i=1;i<=5;i++){
   const p=root.getObjectByName('水样浮标 '+i).position;
   assert.ok(depth(p.x,p.z)>210)
  }
 }
 function hit(name){
  const object=root.getObjectByName(name);assert.ok(object,name);
  const point=object.getWorldPosition(new T.Vector3()).project(eye);
  assert.ok(Math.abs(point.x)<1&&Math.abs(point.y)<1,name+' 镜头裁切');
  return kit.hit(point.x,point.y)
 }
 return {tick,hit,first,root,eye}
}
function solveGear(detail){
 const arrows=detail.match(/[↑→↓←]/g).map(s=>'↑→↓←'.indexOf(s));
 assert.equal(arrows.length,4);
 for(let b=0;b<256;b++){
  const turns=arrows.map((_,i)=>b>>2*i&3);
  if(arrows.every((v,i)=>(v+turns[i]-(turns[i-1]||0)-(turns[i+1]||0))%4===0))return turns
 }
 assert.fail('无法归位')
}
function solveCrane(h){
 const [,l,r]=h.hint.match(/左矩 (\d+)　右矩 (\d+)/);
 const [,a,b,c]=h.detail.match(/队列 (\d)、(\d)、(\d)/);
 const slots=[-3,-2,-1,1,2,3];
 for(const i of slots)for(const j of slots)for(const k of slots){
  if(i!==j&&j!==k&&i!==k&&i*a+j*b+k*c===l-r)return [i,j,k].map(s=>slots.indexOf(s))
 }
 assert.fail('无平衡解')
}
function play(id,seed,aspect){
 const {first,tick,hit}=open(id,seed,aspect);
 let h=first;
 const act=(keys={},dt=.1)=>h=tick(dt,keys);
 if(id===6){
  assert.equal(hit('频率'),'dial0');
  for(let j=0;j<55&&!h.finish;j++){
   if(h.ready)act({alt:true});
   else if(h.hint.includes('频率'))act({tapX:h.hint.includes('低')?1:-1});
   else if(h.hint.includes('峰值'))act({tapY:h.hint.includes('低')?1:-1});
   else act({action:true})
  }
 }else if(id===8){
  assert.equal(hit('传动轴2'),'gear1');
  act({hit:'gear1'});act({alt:true});assert.equal(h.detail,first.detail);
  const solution=solveGear(h.detail);
  for(const [i,n] of solution.entries()){
   if(n===3){
    for(let j=0;j<4&&!h.hint.includes('选中 '+(i+1)+' 号轴');j++)act({tapX:1});
    assert.ok(h.hint.includes('选中 '+(i+1)+' 号轴'));
    act({tapY:-1})
   }else for(let j=0;j<n;j++)act({hit:'gear'+i})
  }
 }else if(id===9){
  assert.equal(hit('吊位-1'),'bay2');
  act({action:true});act({alt:true});assert.equal(h.hint,first.hint);
  for(const i of solveCrane(h))act({hit:'bay'+i});
  assert.ok(h.ready);act({action:true});
  for(let j=0;j<20&&!h.finish;j++)act()
 }else if(id===10){
  for(let j=0;j<720&&!h.finish;j++){
   const x=Math.sin(h.arrow),y=Math.cos(h.arrow);
   act({x:Math.abs(x)>.35?Math.sign(x):0,y:Math.abs(y)>.35?Math.sign(y):0,action:h.ready,alt:j%38===3})
  }
 }else if(id===17){
  for(let i=0;i<7;i++)assert.equal(hit('风机档位 '+i),'wind'+i);
  for(let j=0;j<700&&!h.finish;j++){
   const x=h.hint.includes('向左')?-1:h.hint.includes('向右')?1:0;
   act({x,action:h.hint.includes('储能')})
  }
 }
 assert.equal(h.finish,'win',JSON.stringify({seed,id,h}));
 assert.equal(h.count,h.total);
 assert.ok(h.summary&&h.score>0);
 const settled=tick(0);assert.deepEqual(tick(.1,taps),settled);
 return [first.hint,first.detail,h.score]
}
assert.deepEqual(Object.keys(games),['6','8','9','10','17']);
for(const id of [6,8,9,10,17]){
 const game=games[id];
 assert.ok(game.title.length<=6&&game.objective.length<20&&game.help.length<75&&game.keys.length<34);
 assert.ok(game.primary.length<=3&&game.alternate.length<=3);
 const variants=new Set();
 for(const seed of [1,2,3,4,7,13,58,131,2709,14245,44977,65537]){
  const a=play(id,seed,16/9),b=play(id,seed,360/800);
  assert.deepEqual(a,b);variants.add(a.join())
 }
 assert.ok(variants.size>2);
 console.log(game.title+' · 横竖屏各 12 局通关，种子复现通过')
}
{
 const {tick}=open(10,1);
 let h;
 for(let i=0;i<760;i++)h=tick(.1,{x:1,y:-1});
 assert.equal(h.finish,'fail');assert.equal(h.count,0)
}
{
 const {tick,hit}=open(17,71);
 tick(.1,{hit:hit('风机档位 6')});
 for(let i=0;i<8;i++)tick(.1);
 assert.match(tick(0).detail,/风机 6.0/);
 assert.match(tick(.1,{hit:'battery'}).detail,/储能 3/);
 assert.match(tick(.1,{hit:'fine'}).detail,/微调/)
}
