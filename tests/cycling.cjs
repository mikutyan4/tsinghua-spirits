'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const L=require('../src/league.js'),D=require('../src/canteen.js'),C=require('../src/cycling.js');
const load=(file,expression)=>vm.runInNewContext(fs.readFileSync(require.resolve('../'+file),'utf8')+'\n'+expression);
const bikes=load('campus/bikes.js','campusBikeLayout()');
const sites=C.sites(bikes),targets=load('src/spots.js','SPOTS');
targets[23]={label:'日晷',x:-133.5,z:362};
D.halls.forEach((h,i)=>targets[51+i]=h);
assert.equal(sites.length,6);
assert.equal(C.nearest(bikes,-148,482),-1);
for(const [i,t] of bikes.entries()){
 const s=L.start(0);
 assert.ok(C.zone(t)>=0);
 assert.equal(C.nearest(bikes,t.x,t.z),i);
 assert.equal(C.start(s,bikes,targets,i,t.x+7,t.z),undefined);
 const ride=C.start(s,bikes,targets,i,t.x,t.z);
 assert.equal(s.balance,17);
 const {target,length,reward}=ride;
 assert.ok(reward>=4&&reward<=8&&length>90);
 assert.equal(C.step(s,ride,target.x,target.z,0),false);
 assert.equal(C.step(s,ride,t.x,t.z,length),false);
 assert.equal(C.step(s,ride,target.x,target.z,.1),true);
 assert.equal(C.step(s,ride,target.x,target.z,length),false);
 assert.equal(s.deliveries,1);
 assert.equal(s.balance,17+reward);
 assert.ok(L.valid(s))
}
{
 const s=L.start(0),id=sites[4],{x,z}=bikes[id],rent=()=>C.start(s,bikes,targets,id,x,z);
 assert.equal(D.purchase(s,-1),false);
 assert.equal(D.purchase(s,3),false);
 assert.equal(D.purchase(s,1),true);
 assert.equal(s.balance,2);
 assert.ok(D.purchase(s,0)&&D.purchase(s,1));
 assert.equal(s.balance,2);
 assert.equal(rent().fee,1);assert.equal(rent().fee,1);
 assert.equal(rent().fee,0);assert.equal(s.balance,0);
 s.where=52;s.health[0]=0;
 assert.ok(D.buy(s,1,11));assert.ok(D.fit(s));
 for(let i=0;i<12;i++){
  const r=rent();
  assert.ok(C.step(s,r,r.target.x,r.target.z,r.length))
 }
 assert.ok(D.purchase(s,-1));assert.equal(D.purchase(s,-1),false);
 const balance=s.balance;
 assert.equal(rent().fee,0);assert.equal(s.balance,balance);
 assert.ok(L.valid(s));
 for(const bad of [{skins:[0,0]},{skins:[0,1,6]},{skin:3},{ridePass:1},{deliveries:-1}])assert.equal(L.valid({...s,...bad}),false);
 assert.deepEqual(L.upgrade(JSON.parse(JSON.stringify(s))),s)
}
console.log(bikes.length+' 辆单车、六条送信路线、距离校验、计费、免单、卡面与通票通过。');
