'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const T=require('../campus/three.js'),L=require('../src/league.js');
const Motion=require('../src/avatarMotion.js');
const create=vm.runInNewContext(fs.readFileSync(require.resolve('../src/models.js'),'utf8')+'\ncreateFamiliar',
 {SpiritFamilies:globalThis.SpiritFamilies,Guardians:require('../src/guardians.js')});
const pose=model=>{
 const state=[];
 model.traverse(o=>state.push(...o.position.toArray(),...o.quaternion.toArray(),...o.scale.toArray()));
 return state
};
const dt=1/60;
for(const {id,family} of L.book)for(let stage=0;stage<=2;stage++){
 const model=create(T,id,stage,false),group=new T.Group();
 group.add(model);
 model.scale.setScalar(.85);
 const flies=family===2||[1,4,6,16,19,20,85,88,89,90,106,127,132,138].includes(id);
 const swims=family===3&&![7,8,9,11,12,14,15,19].includes(id%21);
 const body=model.getObjectByName('joint-0').children.find(c=>c.isMesh);
 const base=body?.geometry,raw=base?.attributes.position.array.slice();
 const initialYaw=.38;
 const step=Motion.create(T,model,{id,family,stage,flies,swims,yaw:initialYaw});
 assert.equal(step({dt}).heading,Math.PI-initialYaw);
 for(let n=0;n<26;n++)step({dt,dx:.08,dz:.02});
 const heading=step({dt}).heading;
 assert.ok(Math.abs(heading-Math.atan2(.08,.02))<.001);
 if([2,7].includes(id)){
  assert.notEqual(body.geometry,base);
  assert.notDeepEqual(body.geometry.attributes.position.array,raw);
  assert.deepEqual(base.attributes.position.array,raw);
  assert.equal(create(T,id,stage,false).getObjectByName('joint-0').children.find(c=>c.isMesh).geometry,base)
 }
 for(let n=0;n<10;n++){
  const p=step({dt,air:1.13,vy:2,reduced:stage===2});
  assert.equal(p.heading,heading);
  assert.equal(model.position.y,p.lift);
  assert.ok(p.lift>=1.13&&p.lift<1.7);
  assert.equal(model.position.x,0);assert.equal(model.position.z,0)
 }
 const state=pose(model);
 assert.ok(state.every(Number.isFinite));
 for(let j=0;j<5;j++)step({dt:0,air:1.13,vy:2,reduced:stage===2});
 assert.deepEqual(pose(model),state,'Repeated pose '+id+'/'+stage);
 for(let j=0;j<46;j++)step({dt});
 assert.equal(model.scale.y,.85);
 assert.equal(model.rotation.y,heading);
 if(base)assert.deepEqual(body.geometry.attributes.position.array,raw);
 group.remove(model);
 if(base)assert.equal(body.geometry,base);
 assert.equal(model.position.y,0);
 assert.deepEqual(model.scale.toArray(),[.85,.85,.85])
}
console.log('456 个本体形态的移动朝向、跳跃、落地、重复帧、网格隔离与释放通过。');
