'use strict';
const assert=require('node:assert/strict');
const L=require('../src/league.js');
const G=require('../src/guardians.js');
const E=require('../src/ecology.js');
const pair=require('./balance.cjs');
const roster=L.book.slice(L.ordinary);
const [jade,falcon,deer,wolf,lion]=roster.map(g=>g.id);
const unit=(id,energy=3)=>({...L.unit(id,15),energy});
// Computer science has a neutral matchup with all five guardians. Its large
// HP reserve keeps the tests independent of knockouts and stat rounding.
const target=()=>L.unit(3,15,5);
const duel=(a,d=target())=>({mode:'student',foes:[d],allies:[a],fi:0,ai:0,round:1,enemyTurns:0});
assert.deepEqual(roster.map(g=>g.id),[147,148,149,150,151]);
assert.deepEqual(roster.map(g=>g.school),[12,0,14,10,11]);
assert.equal(new Set(roster.map(g=>g.talent[0])).size,5);
assert.equal(new Set(roster.map(g=>g.ult)).size,5);
for(const g of roster){
 const info=G.list[g.legend],a=unit(g.id);
 assert.equal(g.family,7);
 assert.equal(g.ult,info.ult);
 assert.equal(g.role,info.role);
 assert.equal(g.color,info.color);
 assert(g.special&&g.talent[1]);
 assert.equal(a.school,info.dept);
 assert.equal(L.department(g.id),g.school);
 assert.equal(a.name,info.name);
 assert.equal(L.skillName(a,target(),'ultimate'),info.ult);
 for(const x of L.book){
  assert.equal(L.factor(g.id,x.id),L.factor(g.school,x.school));
  assert.equal(L.factor(x.id,g.id),L.factor(x.school,g.school))
 }
 for(const row of L.cycles){
  const trio=row.slice(0,3);
  if(trio.includes(g.school))assert.equal(L.synergy(trio.map(i=>i===g.school?g.id:i)),L.synergy(trio))
 }
 for(const lv of [1,4,5,11,12,20,30])for(const energy of [0,1,2,3,4]){
  const u={...L.unit(g.id,lv),energy};
  const action=L.actions(duel(u)).find(x=>x[0]==='ultimate');
  assert.equal(action[1],g.ult);
  assert.equal(action[3],energy>=3&&lv>=12)
 }
 // UI damage previews must include both directions of a turn without
 // granting or consuming new states on the actual battle.
 const b=duel(a),saved=structuredClone(b),forecast=L.preview(b,'ultimate');
 assert.deepEqual(b,saved);
 const [out,back]=L.turn(b,'ultimate');
 assert.equal(out.name,g.ult);
 assert.equal(out.hit,forecast.hit);assert.equal(back.hit,forecast.taken);
 assert.equal(out.after.a.hp,a.max);assert.equal(out.heal,0);
 assert.equal(back.after.a.hp,a.max-forecast.taken)
}
{
 const u=unit(jade);u.hp=1;
 assert.equal(L.resolveStrike(u,target(),'skill').heal,Math.round(u.max*.025));
 for(const [hp,ratio] of [[.5,.18],[.65,.1],[1,0]]){
  const a=unit(jade);a.hp=Math.floor(a.max*hp);
  const ev=L.resolveStrike(a,target(),'ultimate');
  assert.equal(ev.heal,Math.round(a.max*ratio));
  assert.equal(a.energy,0)
 }
}
{
 const a=unit(falcon,0),d=target();
 assert.equal(L.actions(duel(a))[0][2],'引雷 · +3');
 assert.equal(L.resolveStrike(a,d,'attack').hit,Math.round(a.power*1.14));
 assert.equal(a.energy,3);
 const plain=L.resolveStrike(a,d,'ultimate');assert.equal(a.energy,0);
 assert.equal(plain.hit,Math.round(a.power*3.02));
 a.energy=4;
 const charged=L.resolveStrike(a,d,'ultimate');
 assert.equal(charged.hit,Math.round(a.power*3.02*1.15));
 assert.equal(a.energy,1)
}
{
 const a=unit(deer,2);
 assert.equal(L.resolveStrike(a,target(),'skill').hit,Math.round(a.power*1.54*1.14));
 assert.equal(L.resolveStrike(a,target(),'skill').hit,Math.round(a.power*1.54));
 a.energy=3;
 L.resolveStrike(a,target(),'ultimate');
 assert.equal(a.energy,2);
 a.energy=4;
 const last=target();last.hp=1;
 L.resolveStrike(a,last,'ultimate');
 assert.equal(last.hp,0);assert.equal(a.energy,4)
}
{
 const a=unit(wolf),d=target();d.first=false;
 const weak={...d,hp:Math.floor(d.max/2)};
 for(const kind of ['skill','attack'])assert(L.damage(a,d,kind)>L.damage(a,weak,kind));
 const full=L.damage(d,a,'attack');
 L.resolveStrike(a,d,'ultimate');assert(d.chilled);
 L.resolveStrike(d,d,'guard');assert(d.chilled);
 assert.equal(L.damage(d,a,'attack'),Math.round(d.power*.8));
 assert.equal(L.resolveStrike(d,a,'attack').hit,Math.round(d.power*.8));
 assert(!d.chilled);
 assert.equal(L.damage(d,a,'attack'),full)
}
{
 const a=unit(lion),d=target();d.first=false;
 assert.equal(L.damage(d,a,'attack'),Math.round(d.power*.85));
 a.hp-=20;
 assert.equal(L.resolveStrike(a,d,'ultimate').heal,0);
 assert(a.warded&&a.intact);
 L.resolveStrike(d,d,'guard');assert(a.warded&&a.intact);
 // The ward replaces first-hit resistance rather than stacking with it.
 assert.equal(L.resolveStrike(d,a,'attack').hit,Math.round(d.power*.7));
 assert(!a.warded&&!a.intact);
 assert.equal(L.damage(d,a,'attack'),Math.round(d.power));
}
const fmt=v=>(v*100).toFixed(2)+'%';
let matches=0;
function rate(a,d,lv,profile){
 let wins=0;
 for(let x=0;x<3;x++)for(let y=0;y<3;y++){
  wins+=pair(a,d,lv,x,y,profile)+1-pair(d,a,lv,y,x,profile);
  matches+=2
 }
 return wins/18
}
// Each level, both attack orders, every pairing of rush, reactive and
// charge tactics. Each guardian gets exactly the same set of 147 opponents.
for(const {id,names} of roster){
 let avg=0,low=1,high=0,countered=0;
 for(let lv=1;lv<=30;lv++){
  const wins=Array.from({length:L.ordinary},(_,d)=>rate(id,d,lv));
  const mean=xs=>xs.reduce((a,b)=>a+b,0)/xs.length;
  const score=mean(wins),counters=wins.filter((_,d)=>L.factor(d,id)===2);
  assert.equal(counters.length,21);
  assert(mean(counters)<.1);
  countered+=mean(counters)/30;
  assert(score>.45&&score<.55,names[2]+' Lv.'+lv+' '+fmt(score));
  avg+=score/30;low=Math.min(low,score);high=Math.max(high,score)
 }
 assert(avg>.48&&avg<.52);
 console.log(names[2]+' 对普通同窗胜率 '+fmt(avg)+'，各等级 '+fmt(low)+'–'+fmt(high)+'，遇克星 '+fmt(countered))
}
for(const a of roster)for(const d of roster)if(a.id<d.id){
 let wins=0;
 for(let lv=1;lv<=30;lv++)wins+=rate(a.id,d.id,lv)/30;
 const advantage=L.factor(a.id,d.id);
 if(advantage===2)assert(wins>.9);
 else if(advantage===.5)assert(wins<.1);
 else assert(wins>.35&&wins<.65)
}
assert.equal(matches,402300);
console.log('神兽专属技、天赋与单打平衡通过。Lv.1–30，396900 场对普通同窗，5400 场神兽互战。')
// Each level gets a different reproducible save seed and class period.
// Roll 147 actual individuals once, then reuse that exact roster against
// every guardian. Neither side benefits from classes, meals or bookmarks.
const profiles=Array.from({length:30},(_,i)=>{
 const s=L.start(0),P=L.individuals;
 s.seed=1+Math.round(2147483645*i/30);s.clock=i*3;
 s.xp.fill(i*100,0,L.ordinary);
 for(let id=0;id<L.ordinary;id++){
  const site=id<21?id:E.exclusive(id)?59:30+L.department(id);
  assert(P.add(s,id,P.candidate(s,id,site),true))
 }
 s.relics=31;s.ginkgo=3;
 for(const {id,legend} of roster){
  assert(L.bindGuardian(s,legend));
  s.xp[id]=i*100;
  const base=L.unit(id,i+1),trained=L.unit(id,i+1,1,s);
  assert.equal(trained.power,base.power*1.03);
  assert.equal(trained.max,Math.round(base.max*1.03))
 }
 assert(L.valid(s));
 return s
});
const rates=roster.map(({id})=>{
 let wins=0;
 profiles.forEach((s,k)=>{
  for(let j=0;j<L.ordinary;j++)wins+=rate(id,j,k+1,s)
 });
 return wins/(profiles.length*L.ordinary)
});
assert.equal(matches,799200);
console.log('带个体差异的 396900 场单打。'+roster.map((g,i)=>g.names[2]+' '+fmt(rates[i])).join('，')+'。');
assert(rates.every(v=>v>.47&&v<.53));

// Play through the real encounter pipeline as a lone guardian, including
// the level cap, dean tactics, state carryover and post-match save checks.
for(const {id,ult} of roster){
 const s=structuredClone(profiles.at(-1));s.party=[id];
 let casts=0;
 for(let i=0;i<21;i++){
  s.health[id]=1000;
  const b=L.duel(s,'dean',i);
  assert.equal(L.player(b).lv,L.gymLevel(i)+2);
  assert.equal(L.player(b).id,id);
  while(!b.outcome){
   assert(b.round<80);
   const u=L.player(b);
   const kind=u.stage===2&&u.energy>=3?'ultimate':!u.cool?'guard':u.energy?'skill':'attack';
   const events=L.turn(b,kind);
   assert(events.length);
   if(kind==='ultimate'){assert.equal(events[0].name,ult);casts++}
   for(const a of [...b.allies,...b.foes]){
    assert(a.hp>=0&&a.hp<=a.max);
    assert(a.energy>=0&&a.energy<=4)
   }
  }
  L.settle(s,b);
  assert(L.valid(s))
 }
 assert(casts>0)
}
