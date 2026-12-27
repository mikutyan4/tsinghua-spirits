'use strict';
const assert=require('node:assert/strict');
const L=require('../src/league.js');
const copy=b=>structuredClone(b);
function hall(id,party=[7,14,1],meal=-1){
 const s=L.start(party[0]);s.xp.fill(2900,0,L.ordinary);s.party=party;s.meal=meal;
 const b=L.duel(s,'dean',id);
 if(b.foes.length===2){
  assert.equal(L.plan(b),null);
  L.enemy(b).hp=1;
  assert.equal(L.turn(b,'attack').length,1);
  assert.equal(b.fi,1);
  assert.equal(b.enemyTurns,0)
 }
 return b
}
// A preview cannot spend the actual link, shield, first strike or cooldown.
function verify(b){
 const before=copy(b);
 const choices=L.actions(b).filter(row=>row[3]).map(row=>[row[0]]);
 b.allies.forEach((v,i)=>{if(v.hp&&b.ai!==i)choices.push(['swap',i])});
 for(const move of choices){
  const estimate=L.preview(b,...move);
  const events=L.turn(copy(b),...move);
  assert.deepEqual(estimate,{
   hit:events.find(e=>e.side===0)?.hit||0,
   taken:events.find(e=>e.side===1)?.hit||0
  });
  for(const ev of events){
   for(const unit of [ev.after.a,ev.after.d]){
    assert.ok(unit.hp>=0&&unit.hp<=unit.max);
    assert.ok(unit.energy>=0&&unit.energy<=4)
   }
  }
 }
 assert.deepEqual(b,before)
}
assert.equal(new Set(L.tactics.map(t=>t.title)).size,21);
for(const {id} of L.departments){
 const b=hall(id,[7,14,1],7);
 L.player(b).energy=4;
 const plan=L.plan(b);
 assert.equal(plan.title,L.tactics[id].title);
 assert.ok(plan.tip&&plan.damage>0);
 assert.equal(L.intent(b),'attack');
 verify(b);
 const events=L.turn(b,plan.counter);
 assert.ok(events.length);
 assert.ok(b.feedback,plan.title);
 assert.equal(events.at(-1).tactic,b.feedback);
 assert.equal(L.plan(b),null)
}
for(const starter of L.starterIds){
 const fresh=()=>L.duel(L.start(starter),'dean',0);
 const b=fresh(),opening=L.plan(b);
 assert.equal(opening.title,'蓄电');
 assert.equal(opening.counter,'attack');
 assert.deepEqual(L.turn(b,'ultimate'),[]);
 assert.deepEqual(L.plan(b),opening);
 const [,reply]=L.turn(b,'attack');
 assert.match(reply.tactic,/打断蓄电/);
 assert.equal(reply.hit,Math.round(opening.damage*.5));
 assert.equal(L.plan(b),null);
 const c=fresh();
 assert.equal(L.turn(c,'skill')[1].hit,opening.damage);
 assert.equal(L.intent(c),'skill');
 const release=L.plan(c);
 assert.equal(release.title,'放电');
 assert.equal(release.damage,Math.round(1.6*L.damage(L.enemy(c),L.player(c),'skill',1)));
 verify(c);
 assert.equal(L.turn(copy(c),'attack')[1].hit,release.damage);
 const [,guard]=L.turn(c,'guard');
 assert.ok(guard.blocked&&guard.hit<release.damage);
 assert.equal(L.plan(c),null);
 L.turn(c,'attack');
 assert.equal(L.plan(c).title,'蓄电');
 const d=fresh();
 L.turn(d,'guard');
 assert.equal(L.plan(d),null);
 assert.match(d.feedback,/阻止了蓄电/)
}
for(const link of [false,true]){
 const b=hall(0,link?[0,1,20]:[0,7]);
 L.turn(b,'skill');
 assert.equal(L.plan(b).title,'放电');
 verify(b);
 const events=L.turn(b,'swap',1);
 assert.equal(events.length,link?1:2);
 assert.equal(L.player(b).id,link?1:7);
 assert.equal(L.plan(b),null);
 assert.equal(b.enemyTurns,link?1:2);
 if(link)assert.equal(L.player(b).hp,L.player(b).max);
 else assert.ok(events[1].blocked)
}
{
 const b=hall(0,[0,7]);
 L.player(b).hp=1;
 L.turn(b,'skill');
 assert.equal(L.player(b).id,7);
 assert.equal(L.plan(b).title,'放电');
 L.player(b).hp=1;
 verify(b);
 L.turn(b,'attack');
 assert.equal(b.outcome,'lost');
 assert.equal(L.plan(b),null);
 assert.deepEqual(L.turn(b,'guard'),[])
}
{
 const b=hall(10);
 L.turn(b,'attack');
 assert.equal(L.plan(b).title,'开闸');
 verify(b);
 L.enemy(b).hp=1;
 assert.deepEqual(L.preview(b,'attack'),{hit:1,taken:0});
 assert.equal(L.turn(b,'attack').length,1);
 assert.equal(b.outcome,'won');
 assert.equal(L.plan(b),null);
 const wall=hall(11);
 for(const [move,scale] of [['attack',.5],['skill',1.25]]){
  const raw=L.damage(L.player(wall),L.enemy(wall),move);
  assert.equal(L.preview(wall,move).hit,Math.round(raw*scale))
 }
 const heal=hall(14);
 const [,regen]=L.turn(heal,'attack');
 assert.equal(regen.heal,Math.min(regen.before.d.max-regen.before.d.hp,Math.round(regen.before.d.max*.08)));
 const gravity=hall(16);
 L.player(gravity).hp=1;
 const [drain]=L.turn(gravity,'attack');
 assert.equal(drain.heal,Math.round(drain.hit*.25));
 const rest=hall(20);
 L.player(rest).hp=1;
 const [recovery,block]=L.turn(rest,'guard');
 assert.equal(recovery.heal,Math.round(recovery.before.a.max*.16)+Math.round(recovery.before.a.max*.08));
 assert.equal(block.hit,0)
}
{
 const s=L.start(0);s.xp.fill(2900,0,L.ordinary);s.badges=L.departments.map(d=>d.id);s.champ=true;
 for(const [mode,id] of [['student',0],['wild',21],['trial',0],['cup',0],['final',21]]){
  const b=L.duel(s,mode,id,[0,7,2]);
  assert.equal(L.plan(b),null);
  assert.ok(L.turn(b,'attack').every(ev=>!ev.tactic));
  assert.equal(b.feedback,undefined)
 }
}
console.log('21 位系主任战术、三位初始搭档打断蓄电、伤害预报、联携与轮换通过。')
