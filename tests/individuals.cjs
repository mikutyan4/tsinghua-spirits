'use strict';
const assert=require('node:assert/strict');
const L=require('../src/league.js'),P=L.individuals,Y=L.year;
const copy=s=>JSON.parse(JSON.stringify(s));
const s=L.start(0);
s.seed=9;s.xp.fill(1600,0,L.ordinary);s.party=[3,2,11];s.health[57]=357;
assert.equal(Y.guest(s).id,57);
assert(L.valid(s));
P.restore(s);
const before=copy(s);
P.restore(s);
assert.deepEqual(s,before);
assert(!P.describe(s,57).shiny);
const r=P.candidate(s,57,60);
assert(P.looks(r).shiny);
assert.equal(P.candidate(L.upgrade(copy(s)),57,60).roll,r.roll);
assert.notEqual(P.candidate(s,57,30).roll,r.roll);
const returning=L.duel(s,'wild',57);
assert(!returning.canInvite);
assert(L.encounter(s,returning,60,true));
assert(!L.encounter(s,returning,60,true));
assert(returning.canInvite&&returning.foes[0].look.shiny);
for(let i=0;i<8&&!returning.outcome;i++)L.turn(returning,L.inviteOdds(returning)===100?'invite':'spare',-1,()=>0);
assert(returning.invited);
assert(!L.sign(s,returning,0));
assert(L.sign(s,returning,-1));
const got=L.settle(s,returning);
assert(got.individual&&!got.recruit);
assert.equal(L.settle(s,returning),null);
assert.deepEqual(s.party,before.party);
assert.equal(s.health[57],357);
assert.equal(P.list(s,57).length,2);
assert(!P.canAdd(s,57,r));
assert(!P.add(s,57,r));
assert.notEqual(P.candidate(s,57,60).roll,r.roll);
const xp=s.xp[57];
assert(P.choose(s,57,1));
assert(P.describe(s,57).shiny);
assert.equal(s.xp[57],xp);
assert.equal(s.health[57],357);
assert.deepEqual(L.upgrade(copy(s)),s);
assert(!P.release(s,57,0));
assert(P.release(s,57,1));
assert(!P.release(s,57,1));
assert(!P.choose(s,57,1));
// First invitation and a later individual from the same department.
for(const starter of L.starterIds){
 const first=L.start(starter),id=L.first(first);
 P.add(first,starter,P.candidate(first,starter,-1),true);
 first.xp[starter]=2900;
 for(const again of [false,true]){
  const b=L.duel(first,'student',id);
  assert(L.encounter(first,b,id,again));
  for(let i=0;i<30&&!b.outcome;i++)L.turn(b,'attack',-1,()=>0);
  assert.equal(b.outcome,'won');assert(L.sign(first,b,again?-1:1));
  const reward=L.settle(first,b);
  assert.equal(reward.recruit,!again);
  assert(reward.individual&&L.valid(first));
  assert.deepEqual(first.party,[starter,id]);
  assert.equal(P.list(first,id).length,again?2:1);
  assert(!L.encounter(first,L.duel(first,'student',id),id,true));
  Y.shift(first,1)
 }
}
const names=new Set(),skills=new Set();
let ordinary=0,seasonal=0;
for(let seed=1;seed<=20000;seed++){
 const stub={seed,clock:seed%126};
 const v=P.describe(stub,57,P.candidate(stub,57,30));
 skills.add(v.talent);names.add(v.nature);
 ordinary+=v.shiny;
 seasonal+=P.looks(P.candidate(stub,57,60)).shiny;
 assert(v.a>=0&&v.a<=31&&v.d>=0&&v.d<=31);
 assert(v.size>=.9&&v.size<=1.1&&v.height>0&&v.weight>0);
 assert(v.power>=.95&&v.power<=1.16&&v.hp>=.95&&v.hp<=1.16);
 assert(v.speed>=1&&v.speed<=1.255);
}
assert.equal(names.size,6);assert.equal(skills.size,5);
assert(ordinary>=230&&ordinary<=400);
assert(seasonal>=1460&&seasonal<=1900);
for(let id=0;id<L.ordinary;id++){
 for(let k=1;k<P.cap;k++){
  Y.shift(s,1);
  assert(P.add(s,id,P.candidate(s,id,id%21)))
 }
 assert(!P.add(s,id,P.candidate(s,id,59)));
 assert.equal(P.list(s,id).length,12)
}
assert(L.valid(s)&&L.upgrade(copy(s)));
const size=Buffer.byteLength(JSON.stringify(s));
assert(size<=262144);
for(const invalid of [null,[],{'-1':[r]},{147:[r]},{0:[]},{0:[r,r]},{0:[{...r,tick:-1}]},{0:[{...r,site:61}]},{0:[{...r,date:-1}]},{0:[...s.album[0],r]}]){
 assert(!L.upgrade({...s,album:invalid}))
}
console.log('个体名册通过。三种入学搭档、同种重复邀请与切换、异色概率抽样、满册 1764 位同窗和异常存档，满册样本 '+size+' 字节。');
