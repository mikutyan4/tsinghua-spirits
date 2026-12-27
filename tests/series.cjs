'use strict';
const assert=require('node:assert/strict');
const L=require('../src/league.js');
for(const family of L.trialNames.keys()){
 const s=L.start(0);s.leaves=[0,1,2];s.perk.fill(3);
 assert.equal(L.duel(s,'trial',family),undefined);
 const row=L.cycles[family*3];
 const team=[row[2],row[0],row[1]].map(d=>family*21+d);
 assert.equal(L.duel(s,'trial',family,team),undefined);
 for(const i of team)s.xp[i]=500;
 assert.equal(L.duel(s,'trial',family,team.slice(1)),undefined);
 assert.equal(L.duel(s,'trial',family,[team[0],team[1],team[0]]),undefined);
 for(let n=0;n<2;n++){
  const b=L.duel(s,'trial',family,team);
  assert.deepEqual(b.allies,team.map(id=>L.unit(id,15)));
  assert.equal(b.heal,.16);
  assert.equal(b.link,L.teams[family*3]);
  assert.deepEqual(b.foes.map(x=>L.department(x.id)),row.slice(0,3));
  while(!b.outcome&&b.round<40){
   const a=L.player(b);
   if(b.ai!==b.fi&&b.allies[b.fi].hp)L.turn(b,'swap',b.fi);
   else L.turn(b,a.energy>=3?'ultimate':a.energy?'skill':'attack')
  }
  assert.equal(b.outcome,'won');
  const reward=L.settle(s,b);
  assert.equal(!!reward.stamp,n===0);
  assert.equal(s.credits,5);
  assert.deepEqual(s.trials,[family]);
  assert.deepEqual(s.party,[0]);
  assert.equal(s.xp[team[0]],n?635:600);
  assert.equal(L.valid(s),true);
  assert.equal(L.settle(s,b),null)
 }
 assert.equal(L.valid({...s,trials:[7]}),false);
 assert.equal(L.valid({...s,trials:[family,family]}),false)
}
console.log('7 场生态研习赛、临时阵容、等级同步、印章与重赛通过。')
