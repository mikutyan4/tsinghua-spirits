'use strict';
const assert=require('node:assert/strict');
const L=require('../src/league.js'),D=require('../src/doubles.js'),Y=require('../src/yearWheel.js');
const deep=v=>JSON.parse(JSON.stringify(v));
const profile=()=>{const s=L.start(0);s.xp.fill(500,0,L.ordinary);s.health.fill(1000);return s};
const atk=to=>({kind:'attack',to}),skill=to=>({kind:'skill',to}),guard={kind:'guard'},assist={kind:'support'};
const simulate=b=>{
 while(!b.outcome){
  const before=b.round;
  for(const i of [2,3])assert(D.legal(b,i,b.plan[i-2]));
  const actions=D.plan(L,b);
  assert.deepEqual(actions,D.plan(L,b));
  const log=D.turn(L,b,actions);
  assert(log.length>0&&log.length<=4);
  for(const e of log)assert.equal(e.after.round,before);
  for(const a of b.units){
   assert(a.hp>=0&&a.hp<=a.max);
   assert(a.energy>=0&&a.energy<=4)
  }
  assert(b.round===before+1||b.outcome);assert(b.round<=12)
 }
 return b
};
{
 const s=L.start(0);
 assert(D.valid(s));assert.equal(D.start(L,s,[0,7],4),undefined);
 for(const bad of [[],Array(22).fill(0),Array(21),Array(21).fill('1'),Array(21).fill(1.5),Array(21).fill(13),null]){
  assert(!D.valid({...s,pairRecords:bad}));assert(!L.valid({...s,pairRecords:bad}))
 }
 const v=profile();v.health[1]=0;
 for(const team of [[0],[0,1],[0,0],[0,147],[0,-1],[0,3,4],new Array(2)])assert(!D.start(L,v,team,0));
 for(const bad of [-1,21,3.5,{ids:[1,2],legend:5}, {ids:[1,2],index:98}])assert(!D.start(L,v,[0,2],bad));
 assert.equal(D.powers.length,21);assert.equal(new Set(D.powers.map(t=>t[1])).size,21);
 for(let i=0;i<147;i++){
  const mate=(i+2)%147,b=D.start(L,profile(),[i,mate],i%21,'sunny');
  assert.equal(b.units[0].stage,2);
  assert.equal(D.describe(b,0).label,D.powers[i%21][1]);
  assert.equal(b.links[0],D.link(L,b.units[1],b.units[0]));
  assert.equal(b.units[2].id,i%21)
 }
}
{
 // Reject invalid actions atomically, including selecting a friendly target.
 const b=D.start(L,profile(),[10,0],4,'sunny');
 for(const invalid of [[],[atk(0),atk(2)],[skill(2),null],[guard,{kind:'ultimate',to:2}],[atk(4),atk(2)],[guard,{kind:'pass'}]]){
  const snapshot=JSON.stringify(b);assert.deepEqual(D.turn(L,b,invalid),[]);assert.equal(snapshot,JSON.stringify(b))
 }
 b.plan=[atk(0),atk(1)];
 const history=D.turn(L,b,[assist,skill(2)]);
 assert.equal(history[0].title,'行云布雨');assert.equal(b.weather,'rain');assert.equal(b.duration,2);
 assert(history.find(e=>e.i===1).splash>0);assert.equal(b.units[0].cd,2);
 assert(!D.available(b,0,'support'));
 for(let t=0;t<2;t++){
  b.plan=[atk(0),atk(1)];
  D.turn(L,b,[t===0?guard:atk(2),t===0?guard:atk(3)])
 }
 assert.equal(b.weather,'sunny');assert.equal(b.duration,0);
 assert.equal(history[0].after.weather,'rain');assert.equal(history[0].after.units[0].cd,2)
}
{
 const b=D.start(L,profile(),[2,18],1,'fog');
 b.plan=[atk(0),atk(1)];
 const log=D.turn(L,b,[atk(2),assist]);
 assert.equal(log[0].title,'法理庇护');
 assert.equal(log.find(e=>e.i===0).hit,0);
 assert.equal(log.find(e=>e.i===2).hit,Math.round(L.damage(log[0].after.units[2],log[0].after.units[0],'attack',0)*.76*.28));
 const all=D.start(L,profile(),[3,4],0,'snow');
 all.plan=[atk(0),atk(1)];
 const strikes=D.turn(L,all,[atk(2),atk(2)]);
 assert.equal(strikes[0].i,0);assert.equal(strikes[2].combo,all.links[0]);assert.equal(strikes[1].i,2);
 all.plan=[atk(0),atk(1)];
 assert.equal(D.turn(L,all,[atk(2),atk(2)])[0].i,2);
 const reroute=D.start(L,profile(),[3,4],0);reroute.units[2].hp=1;
 reroute.plan=[atk(0),atk(1)];
 const turn=D.turn(L,reroute,[atk(2),atk(2)]);
 assert(!turn.some(e=>e.i===2));assert.equal(turn.find(e=>e.i===1).to,3);
 const fixed=D.start(L,profile(),[0,1],1,'sunny',()=>({power:1.04,hp:1.06,shiny:true}));
 assert.equal(fixed.units[0].power,L.unit(0,15).power*1.04);
 assert.equal(fixed.units[0].max,Math.round(L.unit(0,15).max*1.06));
 assert(fixed.units[0].shiny);assert(!fixed.units[2].shiny)
}
{
 const s=profile(),start=deep(s),b=simulate(D.start(L,s,[9,16],0));
 assert.equal(b.outcome,'win');assert.deepEqual(s,start);
 assert(D.settle(s,b).first);assert(!D.settle(s,b));
 assert.equal(s.balance,start.balance+4);assert.equal(s.credits,start.credits+2);
 assert.equal(s.pairRecords[0],b.round);assert.deepEqual(s.health,start.health);
 assert.equal(s.meal,start.meal);assert.deepEqual(s.party,start.party);
 assert(L.valid(s));assert.deepEqual(L.upgrade(deep(s)),s);
 const before=deep(s),again=simulate(D.start(L,s,[9,16],0));
 assert(!D.settle(s,again).first);assert.deepEqual(s,before);
 const boss=simulate(D.start(L,s,[0,9],{...Y.visits[0],legend:0,ally:2,weather:'rain'}));
 assert.equal(boss.units[0].guardian,2);assert.equal(boss.units[2].legend,0);
 assert.equal(D.settle(s,boss).legend,0);assert.deepEqual(s,before)
}
// Every gym and guardian can be both defeated and lost to. Explicitly play
// every pair of the 21 base departments in a rotating weather sample.
const s=profile();
let games=0,wins=0,turns=0;
for(let i=0;i<26;i++){
 let won=0;
 const opponent=i<21?i:{...Y.visits[i-21],legend:i-21,weather:Y.weathers[Y.omen[i-21]]};
 for(let n=0;n<21;n++)for(let j=n+1;j<21;j++){
  const b=simulate(D.start(L,s,[n,j],opponent,Y.weathers[games%5]));
  games++;turns+=b.round;if(b.outcome==='win')won++
 }
 assert(won>0&&won<210,'no viable challenge '+i);wins+=won
}
assert.equal(games,5460);
console.log('双打通过。21 系、5 场传说、'+games+' 局，双方用推荐指令时玩家胜 '+wins+' 局，平均 '+(turns/games).toFixed(2)+' 回合。');
