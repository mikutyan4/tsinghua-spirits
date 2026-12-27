'use strict';
// The real-world versions of a booth share its reward, but keep a separate best.
const assert=require('node:assert/strict');
const L=require('../src/league.js'),S=L.season;
const sites=[[500,-26],[524,53],[-148,487.7],[-574.6,328.16],[-608,307.9]];
assert.deepEqual(sites.map(v=>S.nearby(...v)?.id),[0,0,1,14,14]);
for(const xy of [[0,0],[370,-26],[-84,487],[544,425]])assert.equal(S.nearby(...xy),null);
assert.deepEqual(S.trips.slice(0,3).map(v=>L.book[v.id].dept),['自动化','航院','生命']);
for(const [index,{id,max}] of S.trips.entries()){
 const a=L.start(7),b=L.start(2),before=structuredClone(a),points=[960,840,376][index]??700;
 // A failed attempt cannot issue or replace a personal record.
 assert.deepEqual(S.settleTrip(a,id,false,points),{first:false,unlock:false,record:false,best:0});
 assert.deepEqual(a,before);
 for(const value of [-1,NaN,2.9,max+1,null,'330'])assert.equal(S.settleTrip(a,id,true,value),undefined);
 assert.equal(S.settleTrip(a,21,true,840),undefined);
 assert.deepEqual(a,before);
 assert.deepEqual(S.settleTrip(a,id,true,points),{first:true,unlock:true,record:true,best:points});
 assert.equal(a.credits,before.credits+1);
 assert.equal(a.balance,before.balance+2);
 assert.equal(a.where,before.where);
 assert.deepEqual(a.stamps,[id]);
 assert.equal(a.fieldScores[index],points);
 assert.ok(S.options(a)[S.house(id)]);
 assert.deepEqual(L.upgrade(JSON.parse(JSON.stringify(a))),a);
 a.where=id;
 const won=structuredClone(a);
 assert.ok(!S.collect(a,id));
 for(const [win,score] of [[true,points-1],[true,points],[false,points+1]]){
  assert.deepEqual(S.settleTrip(a,id,win,score),{first:false,unlock:false,record:false,best:points});
  assert.deepEqual(a,won)
 }
 assert.ok(S.settleTrip(a,id,true,points+1).record);
 won.fieldScores[index]++;
 assert.deepEqual(a,won);

 // Migrate after a desktop victory. Outdoor results add a score only.
 b.where=id;
 assert.ok(S.collect(b,id));
 b.honors=[1];b.badges=[1];b.wins=1;b.buddy=2;b.ridePass=true;b.story=1;
 const old=structuredClone(b);
 old.version=4;old.xp.length=old.health.length=147;delete old.fieldScores;
 const string=JSON.stringify(old);
 const upgraded=L.upgrade(old);
 assert.deepEqual(upgraded,b);
 assert.equal(JSON.stringify(old),string);
 assert.deepEqual(S.settleTrip(upgraded,id,true,points),{first:false,unlock:false,record:true,best:points});
 b.fieldScores[index]=points;
 assert.deepEqual(b,upgraded);
 assert.deepEqual(L.upgrade(upgraded),upgraded)
}
const clean=L.start(0);
assert.equal(S.trips.length,21);
assert.equal(new Set(S.trips.map(v=>v.id)).size,21);
const old5={...L.start(7),version:5,stamps:[0,1,14,16],fieldScores:[980,800,380]};
old5.xp.length=old5.health.length=147;
const migrated=L.upgrade(old5);
assert.deepEqual(migrated.fieldScores,[980,800,380,...Array(18).fill(0)]);
assert.equal(old5.fieldScores.length,3);
assert.equal(S.settleTrip(migrated,16,true,840).first,false);
assert.equal(L.upgrade({...old5,fieldScores:[]}),null);
assert.equal(L.upgrade({...old5,fieldScores:[980,800,460]}),null);
for(const [i,p] of require('../src/spots.js').SPOTS.slice(0,21).entries()){
 assert.equal(S.nearby(p.x,p.z)?.id,i)
}
for(const fieldScores of [undefined,[],[0,0],[-1,0,0],[0,0,0,0],[.2,0,0],[1,0,0],[0,800,0],[0,'0',0]]){
 assert.equal(L.upgrade({...clean,fieldScores}),null);
 if(fieldScores?.length===3)assert.equal(L.upgrade({...clean,fieldScores:fieldScores.concat(Array(18).fill(0))}),null)
}
assert.equal(L.upgrade({...clean,stamps:null,fieldScores:[800,0,0]}),null);
for(let id=0;id<21;id++)if(id!==14){
 clean.where=id;
 assert.ok(S.collect(clean,id))
}
assert.ok(!clean.skins.includes(6));
assert.ok(S.settleTrip(clean,14,true,440).first);
assert.ok(!S.settleTrip(clean,14,true,450).first);
assert.equal(clean.skins.filter(i=>i===6).length,1);
assert.ok(L.upgrade(clean));
console.log('21 处现场识别、失败与破纪录、V4 和 V5 存档升级、双向共享游园印和第 21 枚纪念卡通过。');
