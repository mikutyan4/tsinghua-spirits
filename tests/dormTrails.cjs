'use strict';
const assert=require('node:assert/strict');
const T=require('../campus/three.js'),games=require('../src/dormTrails.js');
const fs=require('node:fs'),zlib=require('node:zlib');
const grid=zlib.gunzipSync(fs.readFileSync(require.resolve('../campus/paths.bin')));
const freeGround=(x,z)=>grid[Math.floor((z+910)*2)*3800+Math.floor((x+940)*2)];
const height=(x,z)=>1.65+(freeGround(x,z)===2?.2:freeGround(x,z)*.01);
function begin(site){
 const scene=new T.Scene();
 const game=games.create({T,site,scene,height,freeGround});
 const resources=new Set();
 scene.traverse(o=>{if(o.isMesh){resources.add(o.geometry);resources.add(o.material)}});
 let n=0;
 for(const g of resources)g.addEventListener('dispose',()=>n++);
 const step=(x=site.x,z=site.z,action=false,air=0,dt=.05)=>{
  assert.ok(freeGround(x,z));
  const p=game.step({dt,x,z,yaw:0,air,action,jump:air>0});
  assert.ok(freeGround(p.tx,p.tz));
  assert.ok(Number.isInteger(p.score)&&p.score>=1);
  assert.ok(p.hint.length<=14&&p.detail.length<=20,JSON.stringify(p));
  assert.ok(typeof p.done==='boolean'&&typeof p.flash==='string');
  return p
 };
 return {step,scene,end(){game.dispose();game.dispose();assert.equal(n,resources.size);assert.equal(scene.children.length,0)}}
}
assert.deepEqual(games.sites.map(p=>p.id),['clobby','dorm']);
const [lobby,dorm]=games.sites;
for(let i=0;i<14;i++){
 const {step,scene,end}=begin(lobby);
 const items=['蓝书包','红伞','金奖杯'].map(s=>scene.getObjectByName(s));
 const positions=()=>items.map(o=>o.getWorldPosition(new T.Vector3()).z);
 const intro=step(),before=positions();
 assert.deepEqual(step(lobby.x,lobby.z,true,0,0),intro);
 assert.ok(items.every(o=>o.visible));
 assert.match(step(lobby.x,lobby.z,true).hint,/换位/);
 let p;
 for(let j=0;j<35;j++)p=step();
 const after=positions();
 assert.equal(after.filter((z,k)=>Math.abs(z-before[k])>1).length,2);
 assert.ok(items.every(o=>!o.visible));
 if(i%2){
  const wrong=items.find(o=>!p.hint.includes(o.name));
  assert.match(step(lobby.tx+1.46,wrong.getWorldPosition(new T.Vector3()).z,true).flash,/换一个/);
  assert.match(step(lobby.x,lobby.z,true).flash,/再看一次/);
  assert.ok(items.every(o=>o.visible));
  p=step(lobby.x,lobby.z,true);assert.deepEqual(positions(),after)
 }
 for(let j=0;j<3;j++){
  const target=items.find(o=>p.hint.includes(o.name));
  const z=target.getWorldPosition(new T.Vector3()).z;
  p=step(lobby.tx+1.46,z,true);
  assert.ok(p.flash.includes('物归原主'));
  assert.equal(p.done,j===2);
  if(!p.done)assert.match(step(lobby.tx+1.46,z,true).flash,/领过/)
 }
 assert.equal(step().score,p.score);end()
}
for(const speed of [3,5.4,11]){
 const {step,end}=begin(dorm);
 let x=dorm.x,z=dorm.z,p=step(),won=0,air=0,v=0;
 for(let i=0;i<1800&&!p.done;i++){
  const dx=p.tx-x,dz=p.tz-z,len=Math.hypot(dx,dz);
  const speedStep=Math.min(1,speed*.05/Math.max(.0001,len));
  x+=dx*speedStep;z+=dz*speedStep;
  if(!air&&len<1.23)v=6.6;
  air=Math.max(0,air+.05*v-.0225);v-=.9;
  p=step(x,z,false,air);
  if(p.flash){won++;assert.ok(air>=.24)}
 }
 assert.ok(p.done&&won===5&&p.score>900);
 assert.equal(step(x,z).score,p.score);end()
}
console.log('C 楼失物招领与宿舍球衣追逐通过，含错领、重看、真实通行网格、三档奔跑与跳跃。')
