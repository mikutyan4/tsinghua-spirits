'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),zlib=require('node:zlib');
const T=require('../campus/three.js'),trails=require('../src/sportsTrails.js');
const raw=zlib.gunzipSync(fs.readFileSync(require.resolve('../campus/paths.bin')));
const tile=(x,z)=>raw[Math.floor((x+940)*2)+3800*Math.floor((z+910)*2)];
const height=(x,z)=>1.65+tile(x,z)*.01;
const [hoops,fields]=vm.runInNewContext(fs.readFileSync(require.resolve('../campus/courts.js'),'utf8')+'\ncourtLayout');
assert.deepEqual(trails.sites.map(s=>s.id),['zijing','west','basket','soccer']);
for(const [i,s] of trails.sites.entries()){
 const data=[fields[2],fields[1],hoops[1],fields[3]][i];
 assert.ok(Math.hypot(s.cx-data[0],s.cz-data[1])<.001);
 assert.equal(tile(s.x,s.z),28);
 const norm=Math.hypot(s.tx-s.x,s.tz-s.z);
 for(let d=-6;d<=0;d+=.1)assert.equal(tile(s.x+d*(s.tx-s.x)/norm,s.z+d*(s.tz-s.z)/norm),28)
}
function race(index,dt,rough=false,runSpeed=11){
 const scene=new T.Scene(),site=trails.sites[index],sim=trails.create({T,scene,height,freeGround:tile,site});
 let air=0,x=site.x,z=site.z,vy=0;
 const step=(action=false,d=dt)=>{
  assert.equal(tile(x,z),28);
  const p=sim.step({dt:d,x,z,air,action,yaw:0});
  assert.ok(Number.isFinite(p.tx+p.tz)&&p.hint&&p.hint.length<=14&&p.detail.length<=20);
  assert.ok(Number.isInteger(p.score)&&p.score>=0);
  return p
 };
 let hud=step(false,0);
 assert.deepEqual(step(true,0),hud);
 const mesh=scene.children[0];let calls=0;
 mesh.updateWorldMatrix(true,true);
 mesh.traverse(o=>{
  if(!o.isMesh)return;
  calls++;
  assert.ok(o.matrixWorld.elements.every(Number.isFinite));
  assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
 });
 assert.ok(calls>10&&calls<100);
 if(index===2){
  const rim=mesh.getObjectByName('投篮力度');
  assert.ok(Math.abs(rim.position.z-.52+hoops[1][4]*.5-1.1-.468)<.001)
 }
 const walk=(a,b,speed=8)=>{
  const r=Math.hypot(a-x,b-z),u=r?Math.min(1,speed*dt/r):0;
  x+=(a-x)*u;z+=(b-z)*u
 };
 let misses=0,started=false;
 for(let n=0;n<1500&&!hud.done;n++){
  let shoot=false;
  if(index===0){
   // Use exactly the walking controller's jump velocity, launch and gravity.
   if(hud.hint==='跳跃！'&&air===0&&(!rough||misses>=2))vy=6.6;
   air=Math.max(0,air+vy*dt-9*dt*dt);vy=air?vy-18*dt:0;
   const d=Math.hypot(site.tx-site.x,site.tz-site.z);
   if(rough&&Math.hypot(x-site.x,z-site.z)>85)started=true;
   const pace=started?-runSpeed:runSpeed;
   x+=(site.tx-site.x)*dt*pace/d;z+=(site.tz-site.z)*dt*pace/d
  }else if(index===1)walk(hud.tx,hud.tz);
  else if(index===2){
   if(hud.hint.startsWith('站进'))walk(hud.tx,hud.tz);
   if(rough&&n===Math.floor(.94/dt))shoot=true;
   else if(!rough||misses)shoot=hud.hint.startsWith('青区');
   air=!rough&&shoot?.9:0
  }else{
   if(rough&&n===2)shoot=true;
   if(hud.hint.startsWith('向')&&(!rough||misses)){
    const s=hud.hint.startsWith('向左')?-1:1;
    x+=s*.084104*dt*4;z+=s*.996457*dt*4
   }
   if(hud.hint.startsWith('青色'))shoot=true
  }
  hud=step(shoot);
  if(/碰栏|偏出|被扑出/.test(hud.flash))misses++;
 }
 assert.equal(hud.done,true,site.id+' '+dt+' '+JSON.stringify(hud));
 assert.ok(hud.score>0);
 assert.equal(step(true).score,hud.score);
 if(rough&&index!==1)assert.ok(misses>0);
 sim.dispose();assert.equal(scene.children.length,0);
 return hud.score
}
for(const dt of [.016,.042,.1])for(let i=0;i<4;i++){
 const clean=race(i,dt),retry=race(i,dt,true);
 if(i!==1)assert.ok(clean>retry)
}
for(const dt of [.016,.042,.1])race(0,dt,false,5.4);
console.log('运动场地和场线对齐，四项挑战在 3 种帧率下通过，含漏栏补跳、投失重试与场景释放。');
