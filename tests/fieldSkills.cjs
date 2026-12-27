'use strict';
const assert=require('node:assert/strict');
const L=require('../src/league.js'),E=require('../src/ecology.js');
const S=require('../src/fieldSkills.js');
assert.equal(S.list.length,L.departments.length);
assert.equal(new Set(S.list.map(p=>p.title)).size,21);
for(const {id,title,desc,group} of S.list){
 assert(title&&desc&&S.groups[group]);
 for(const {id:i,legend} of L.book.filter(b=>b.school===id)){
  const s=L.start(id===0?2:0);
  assert.equal(S.pilot(s,id),-1);
  if(legend!=null){s.relics=31;s.ginkgo=3;assert(L.bindGuardian(s,legend))}
  else s.xp[i]=0;
  assert.equal(S.pilot(s,id),i);
  s.xp[id]=100;s.party.push(i);
  assert.equal(S.pilot(s,id),i);
  s.buddy=id;
  assert.equal(S.pilot(s,id),id);
  assert(L.valid(s))
 }
}
const s=L.start(0);
assert(L.upgrade(JSON.parse(JSON.stringify(s))));
s.seed=828;s.clock=125;
const locs=Array.from({length:51},(_,i)=>({x:i,z:0}));
const actual=S.wild(s,E);
assert.equal(actual.length,21);
assert.equal(S.signal(s,E,locs,30,0,false).i,30);
s.xp[actual[0].id]=0;
assert.equal(S.signal(s,E,locs,30,0,false).i,31);
assert.equal(S.signal(s,E,locs,30,0,true).rare,Math.max(...actual.map(v=>v.rare)));
for(const p of S.wild(s,E,1))assert.equal(p.id,E.spawn(p.i-30,0,s.seed));
assert.deepEqual(S.blink(0,0,0,(x,z)=>z>-19),[0,-18.5]);
assert.equal(S.blink(0,0,0,()=>false),undefined);
s.party=[0,2,7];s.xp[2]=s.xp[7]=s.xp[18]=0;
assert.equal(S.counter(s,L,1),0); // Automation counters aerospace, Qiuzhen cannot damage it.
s.health[0]=400;s.health[2]=0;s.health[7]=890;s.health[18]=110;
assert(S.bloom(s,false));assert.equal(s.bloomWin,undefined);
assert.equal(S.bloom(s,true),'');
assert.deepEqual([0,2,7,18].map(id=>s.health[id]),[650,0,1000,110]);
s.wins++;assert(S.bloom(s,true));s.wins++;assert.equal(S.bloom(s,true),'');
assert.equal(s.health[0],900);s.anchor=[-90,720,Math.PI];s.verses=63;
assert(L.valid(s));
for(const bad of [{verses:64},{verses:-1},{bloomWin:3},{anchor:[1,2,NaN]},{anchor:[1,2]},{anchor:[-100,2,3000]}]){
 assert(!L.valid({...s,...bad}))
}
const b=L.duel(s,'wild',actual[1].id),foe=L.enemy(b);
foe.hp=Math.floor(foe.max*.5);b.assured=true;
assert(L.inviteOdds(b)<100);b.trust=1;
assert.equal(L.inviteOdds(b),100);foe.hp++;assert(L.inviteOdds(b)<100);
foe.hp--;b.assured=false;assert(L.inviteOdds(b)<100);
assert(!b.invited);
console.log('校园能力 · 21 系七族解锁、寻踪、推演、闪现、疗愈充能、公约与存档校验通过。');
