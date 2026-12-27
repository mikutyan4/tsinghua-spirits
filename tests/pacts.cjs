'use strict';
// Contracts must survive save migration, training, healing, and reloading.
const assert=require('node:assert/strict');
const L=require('../src/league.js'),R=require('../src/pact.js'),D=require('../src/canteen.js');
const P=L.individuals;
const copy=s=>JSON.parse(JSON.stringify(s));
const old=L.start(0);
old.version=7;
old.health.length=old.xp.length=147;
old.xp[0]=390;
old.relics=31;
old.ginkgo=3;
old.guardian=0;
const original=copy(old);
const migrated=L.upgrade(old);
assert.deepEqual(old,original);
assert.equal(migrated.guardian,0);
assert.deepEqual(migrated.xp.slice(147),Array(5).fill(-1));
assert.deepEqual(migrated.health.slice(147),Array(5).fill(1000));
assert(!L.upgrade({...old,health:old.health.slice(1)}));
assert(!L.upgrade({...old,xp:old.xp.concat(-1)}));

for(let i=0;i<5;i++){
 const id=L.ordinary+i,ring=R.create(i);
 const span=ring.view().span;
 assert.equal(ring.seal().marks,0);
 assert(ring.view().span>span);
 for(let n=1;n<=3;n++){
  for(let j=0;j<8&&!ring.view().aligned;j++)ring.turn(i%2?-1/8:1/8);
  assert(ring.view().aligned);
  assert.equal(ring.seal().marks,n);
 }
 const done=ring.view();
 assert(done.done);
 assert.deepEqual(ring.turn(1/2),done);
 assert.deepEqual(ring.seal(),done);
 const timed=R.create(i);
 for(let step=0;step<400&&!timed.view().done;step++){
  if(timed.turn(.01).aligned)timed.seal()
 }
 assert(timed.view().done);

 const fresh=L.start(0);
 assert(!L.bindGuardian(fresh,i));
 assert(!L.duel(fresh,'wild',id));
 const s=L.upgrade({...copy(old),guardian:i});
 assert(!L.bindGuardian(s,i,2)); // cannot leave empty party slots
 assert(L.bindGuardian(s,i,0));
 assert.equal(s.guardian,undefined);
 assert.equal(s.buddy,id);
 assert.deepEqual(s.party,[id]);
 assert.equal(s.xp[id],300);
 assert.equal(s.health[id],1000);
 assert.equal(s.relics,31);
 assert.equal(s.balance,old.balance);
 assert.equal(P.list(s,id)[0].site,61+i);
 assert(L.valid(s));
 const bound=copy(s);
 assert(!L.bindGuardian(s,i,1));
 assert(!P.canAdd(s,id,P.candidate(s,id,61+i)));
 assert(!P.add(s,id,P.candidate(s,id,61+i),true));
 assert(!P.release(s,id,0));
 assert.deepEqual(s,bound);
 assert(!L.valid({...s,guardian:i}));
 assert(!L.valid({...s,relics:0}));
 assert(!L.valid({...s,album:{}}));
 const corrupt=copy(s);
 corrupt.album[id][0].site=60;
 assert(!L.upgrade(corrupt));
 corrupt.album[id].push(P.candidate(s,id,61+i));
 corrupt.album[id][0].site=61+i;
 assert(!L.valid(corrupt));
 // Cross each stage threshold via an actual victory, then buy dinner.
 for(const xp of [390,1090,2890]){
  s.xp[id]=xp;
  const foe=Array.from(L.edges[L.department(id)].keys())[0];
  const b=L.duel(s,'student',foe);
  assert.equal(L.player(b).id,id);
  while(!b.outcome&&b.round<40)assert(L.turn(b,'attack').length);
  assert.equal(b.outcome,'won');
  const report=L.settle(s,b);
  assert.equal(s.xp[id],Math.min(2900,xp+report.gain));
  assert.equal(report.evolves.includes(id),xp!==2890);
  assert.equal(L.settle(s,b),null);
  s.health[id]=377;s.where=52;
  assert(D.buy(s,1,3));
  assert.equal(s.health[id],1000);
  assert.deepEqual(L.upgrade(copy(s)),s);
 }
}

const squad=L.start(0);
squad.relics=31;squad.ginkgo=3;squad.xp[0]=2900;
for(let i=0;i<5;i++)assert(L.bindGuardian(squad,i,i<3?i:-1));
assert.deepEqual(squad.xp.slice(147),Array(5).fill(1100));
assert.deepEqual(squad.party,[147,148,149]);
assert(L.valid(squad));
L.lineUp(squad,151,1);
assert.deepEqual(squad.party,[147,151,149]);
assert(L.valid(squad));
console.log('五种契约的定时与手动落印、V8 迁移、唯一性、候补换位、双阶段成长、等级上限与食堂恢复通过。');
