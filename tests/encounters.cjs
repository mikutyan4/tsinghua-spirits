'use strict';
const assert=require('node:assert/strict');
const L=require('../src/league.js');
const E=require('../src/ecology.js');
const sites=require('../src/secretSites.js');
const ids=L.book.slice(0,L.ordinary).map(b=>b.id),wild=ids.slice(21);
for(const id of ids){
 const b=L.book[id];
 assert.equal(b.school,id%21);
 assert.equal(b.family,Math.floor(id/21));
 assert.equal(b.dept,L.departments[b.school].dept);
 assert.equal(b.names.length,3);
 assert.match(b.color,/^#[a-f0-9]{6}$/i);
 if(b.family)assert.ok(b.greeting.length>=8);
 for(const target of ids)assert.equal(L.factor(id,target),L.factor(b.school,target%21));
}
assert.deepEqual(L.roles.map((r,i)=>ids.filter(id=>L.book[id].role===i).length),[49,49,49]);
assert.deepEqual([0,1,2].map(tier=>wild.filter(id=>E.rarity(id)===tier).length),[72,36,18]);
assert.deepEqual(E.specialIds,[48,55,73,80]);
assert.deepEqual(sites.map(p=>p.id).sort((a,b)=>a-b),E.specialIds);
assert.deepEqual(ids.filter(E.exclusive),E.specialIds);
for(const id of E.specialIds)assert.equal(E.rarity(id),2);
const regular=wild.filter(id=>!E.exclusive(id)),rare=regular.filter(id=>E.rarity(id)===2);
assert.equal(regular.length,122);assert.equal(rare.length,14);
const fixed=E.routes.filter(r=>r.group),guests=E.routes.filter(r=>!r.group);
const timetable=seed=>Array.from({length:126},(_,t)=>E.routes.map(r=>E.spawn(r.index,t,seed)));
const initial=timetable();
assert.equal(E.locate(0,0),undefined);
assert.deepEqual(initial,timetable(1));
for(const seed of [1,2,985211,145213321,2147483646]){
 const slots=timetable(seed);
 if(seed!==1)assert.notDeepEqual(slots[0],initial[0]);
 for(let day=0;day<18;day++){
  const roster=slots.slice(day*7,day*7+7);
  assert.notDeepEqual(roster[0],slots[(day*7+7)%126]);
  const homes=roster.flatMap(row=>fixed.map(p=>row[p.index]));
  const visits=roster.flatMap(row=>guests.map(p=>row[p.index]));
  assert.deepEqual(new Set(homes),new Set(regular));
  assert.deepEqual(new Set(visits),new Set(rare));
  const appearances=rare.map(id=>roster.filter(row=>row.includes(id)).length);
  assert.deepEqual([2,3,4].map(n=>appearances.filter(v=>v===n).length),[5,7,2]);
  for(const site of E.routes){
   const ids=roster.map(row=>row[site.index]);
   assert.equal(new Set(ids).size,7);
   if(site.group)assert.deepEqual(ids.map(E.rarity).sort(),[0,0,0,0,1,1,2])
  }
 }
 let latest=0,crossYear=false,earlierGuest=false;
 for(const [t,roster] of slots.entries()){
  assert.equal(new Set(roster).size,21);
  for(const [index,id] of roster.entries()){
   const group=E.routes[index].group;
   if(group)assert.equal(L.book[id].family,group);
   else assert.equal(E.rarity(id),2);
   assert.equal(E.spawn(index,t+126,seed),id)
  }
  for(const id of E.specialIds){
   assert(!roster.includes(id));assert.equal(E.locate(id,t,seed),undefined)
  }
  for(const id of regular){
   const p=E.locate(id,t,seed);
   assert.ok(p.wait>=0&&p.wait<=12);
   assert.equal(E.spawn(p.index,(t+p.wait)%126,seed),id);
   assert.equal(p.period,(t+p.wait)%7);
   assert.equal(p.label,E.routes[p.index].label);
   assert.equal(p.time,E.periods[p.period]);
   assert.equal(p.rarity,E.rarity(id));
   for(let w=0;w<p.wait;w++)assert.ok(!slots[(t+w)%126].includes(id));
   latest=Math.max(latest,p.wait);
   if(t+p.wait>=126)crossYear=true;
   if(p.wait&&!E.routes[p.index].group)earlierGuest=true
  }
 }
 assert.equal(latest,12);assert.ok(crossYear&&earlierGuest)
}
// Changing saves or looking ahead must not advance the draw.
assert.deepEqual(timetable(1),initial);
for(const id of wild){
 const s=L.start(0);
 // Mark one suitable counter as already recruited. Use only normal commands.
 const counter=ids.slice(0,21).find(i=>L.factor(i,id)===2);
 s.party=[counter];s.xp[counter]=1400;s.clock=125;
 const reached=sites.find(p=>p.id===id);
 if(reached)s.xp[reached.dept]=0; // The pilot may be a reserve.
 const b=L.duel(s,'wild',id,undefined,reached);
 assert.equal(L.inviteOdds(b),0);
 assert.deepEqual(L.turn(b,'invite'),[]);
 while(L.inviteOdds(b)<100&&b.round<8&&!b.outcome){
  L.turn(b,'spare');
  assert.ok(L.enemy(b).hp>=1)
 }
 assert.equal(L.inviteOdds(b),100);
 assert.ok(L.turn(b,'invite',undefined,()=>.999)[0].accepted);
 const reward=L.settle(s,b);
 assert.ok(reward.recruit);
 assert.equal(L.settle(s,b),null);
 assert.equal(s.clock,0);
 assert.equal(L.level(s.xp[id]),15);
 assert.ok(L.valid(s));
 const again=L.duel(s,'wild',id,undefined,reached);
 assert.equal(again.canInvite,false);
 assert.equal(L.actions(again).length,4)
}
{
 const s=L.start(0);
 const b=L.duel(s,'wild',22);
 while(!b.outcome&&b.round<12)L.turn(b,'attack');
 assert.equal(b.outcome,'won');
 assert.equal(L.settle(s,b).recruit,false);
 assert.equal(s.xp[22],-1);
 assert.equal(s.clock,0);
 const retry=L.duel(s,'wild',22);
 L.turn(retry,'attack');
 if(L.enemy(retry).hp>L.enemy(retry).max/2)L.turn(retry,'attack');
 const reject=()=>L.turn(retry,'invite',undefined,()=>.9999);
 assert.ok(!reject()[0].accepted);
 assert.ok(!reject()[0].accepted);
 assert.equal(L.inviteOdds(retry),100);
 assert.ok(reject()[0].accepted);
 assert.ok(L.settle(s,retry).recruit)
}
{
 const s=L.start(0);s.xp[1]=300;s.party.push(1);s.badges.push(1);s.credits=7;
 const v6={...s,xp:s.xp.slice(0,147),health:s.health.slice(0,147),version:6,clock:29};
 delete v6.seed;delete v6.visits;
 const before=JSON.stringify(v6);
 const migrated=L.upgrade(v6);
 assert.ok(L.valid(migrated));
 assert.equal(JSON.stringify(v6),before);
 assert.deepEqual(migrated,{...v6,xp:s.xp,health:s.health,version:9,seed:migrated.seed,visits:{}});
 assert.deepEqual(L.upgrade(JSON.parse(JSON.stringify(migrated))),migrated);
 const old={...v6,xp:s.xp.slice(0,21),version:1};
 delete old.trials;delete old.clock;
 const u=L.upgrade(old);
 assert.ok(L.valid(u));
 assert.deepEqual(u.xp,s.xp);
 assert.deepEqual(u.party,s.party);
 assert.equal(u.credits,7);
 assert.equal(L.upgrade({...old,xp:[]}),null);
 assert.equal(L.upgrade({...old,party:[0,21]}),null);
 const b=L.duel(u,'dean',0);
 assert.ok(b.allies.every(a=>a.lv<=L.gymLevel(0)+2))
}
console.log('147 物种、21609 组克制、122 种课表同窗与 4 种秘境同窗分流、五种种子各 126 个时段的每日抽签和跨日预测、招募保底、重复相遇与旧存档迁移通过。')
