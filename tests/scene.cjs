'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const zlib=require('node:zlib');
const T=require('../campus/three.js');
const L=require('../src/league.js');
const file=p=>fs.readFileSync(path.join(__dirname,'..',p));
const run=(p,expression)=>vm.runInNewContext(file(p).toString()+'\n'+expression,{SpiritFamilies:globalThis.SpiritFamilies,Guardians:require('../src/guardians.js')});
const create=run('src/models.js','createFamiliar');
const {SPOTS,MEETS}=run('src/spots.js','({SPOTS,MEETS})');
assert.equal(SPOTS.length,23);
assert.equal(SPOTS[21].label,'工字厅');
assert.equal(SPOTS[22].label,'二校门');
assert.deepEqual([...MEETS].map(p=>p.id).sort((a,b)=>a-b),L.departments.map(b=>b.id));
const grid=zlib.gunzipSync(file('campus/paths.bin'));
assert.equal(grid.length,3800*4700);
// The newer Ziqiang plaza replaces a blocked footprint in the base raster.
const onLabPaving=run('campus/landmarks.js','onLabPaving');
const clear=(x,z)=>grid[Math.floor((z+910)*2)*3800+Math.floor((x+940)*2)]||onLabPaving(x,z);
const sites=SPOTS.concat(MEETS);
for(const p of sites){
 assert.ok(clear(p.x,p.z),'Blocked '+JSON.stringify(p));
 for(const q of sites)if(p!==q)assert.ok(Math.hypot(p.x-q.x,p.z-q.z)>17-1e-5);
 if(p.tx==null)continue;
 const d=Math.hypot(p.x-p.tx,p.z-p.tz);
 for(let j=0;j<=22;j++){
  const x=p.px??p.x+(p.x-p.tx)/d*5.5,z=p.pz??p.z+(p.z-p.tz)/d*5.5;
  assert.ok(clear(p.x+(x-p.x)*j/22,p.z+(z-p.z)*j/22),p.label)
 }
}
const box=new T.Box3(),size=new T.Vector3();
for(const {id} of L.book){
 for(let k=0;k<3;k++){
  const m=create(T,id,k),other=create(T,id,k);
  assert.notEqual(m,other);
  let meshes=0;
  m.traverse(o=>{
   if(!o.isMesh)return;
   meshes++;
   for(const a of Object.values(o.geometry.attributes))assert.ok(a.array.every(Number.isFinite));
  });
  assert.ok(meshes>0);
  for(let j=0;j<8;j++){
   m.userData.animate(j*.43);
   box.setFromObject(m,true).getSize(size);
   assert.ok(size.x>0&&size.x<2.6&&size.y>0&&size.y<2.6&&size.z>0&&size.z<3,'Bad bounds for '+L.book[id].names[k])
  }
 }
}
console.log('456 个模型和动画、23 个传送点、21 个野外招募点通过。');
// A parked actor must keep its geometry while the player previews the entire
// atlas. Once detached it becomes eligible for LRU eviction.
{
 const parent=new T.Group(),kept=create(T,0,0,false);
 parent.add(kept);
 let disposed=0;
 kept.traverse(o=>{if(o.isMesh)o.geometry.addEventListener('dispose',()=>disposed++)});
 for(let id=1;id<50;id++)create(T,id,2);
 assert.equal(disposed,0);
 kept.removeFromParent();
 for(let id=50;id<90;id++)create(T,id,2);
 assert.ok(disposed>0);
 console.log('图鉴翻页时保留场景中的模型，移除后允许淘汰。')
}
