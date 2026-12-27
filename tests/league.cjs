'use strict';
// Run with node tests/league.cjs. All campaigns use the same actions as the UI.
const assert = require('node:assert/strict');
const L = require('../src/league.js');
const D=require('../src/canteen.js');
function restore(s){
 s.where=52;
 if(s.party.some(i=>s.health[i]<1000)){
  const meal=D.aid(s)?11:3;
  assert.ok(D.buy(s,1,meal));
  assert.ok(s.party.every(i=>s.health[i]===1000))
 }
}
const ids = Array.from({length:21}, (_,i)=>i);
const copy = v => JSON.parse(JSON.stringify(v));

// The printed chart in reading order, one column per line. Each triple starts
// at the top, then follows the arrows to bottom right and bottom left.
const chart = [
 [1,2,7], [0,8,17], [3,4,5], [9,10,6], [12,13,14], [15,16,11], [18,19,20],
 [6,0,12], [2,15,18], [7,4,17], [1,19,5], [3,20,16], [9,11,14], [10,13,8],
 [0,1,20], [2,12,11], [7,14,19], [3,15,8], [4,6,18], [5,16,10], [9,17,13]
];
assert.deepEqual(L.departments.map(b=>b.id),ids);
assert.deepEqual(L.book.map(b=>b.id),Array.from({length:152},(_,i)=>i));
assert.equal(new Set(L.book.flatMap(b=>b.names)).size,446);
assert.equal(new Set(L.book.map(b=>b.ult)).size,152);
assert.deepEqual(L.cycles.map(c=>c.slice(0,3)),chart);
const beats = (a,d) => chart.some(c=>c.includes(a) && c[(c.indexOf(a)+1)%3]===d);
for(const a of ids){
 assert.equal(L.edges[a].size,3);
 for(const d of ids){
  const expected = a===2 && d===1 ? 0 : beats(a,d) ? 2 : beats(d,a) ? .5 : 1;
  assert.equal(L.factor(a,d),expected,L.book[a].dept+' → '+L.book[d].dept);
  assert.equal(L.edges[a].has(d),expected===2);
  if(expected===2)assert.ok(L.edges[a].get(d));
 }
}
assert.equal(L.skillName(L.unit(0,1),L.unit(1,1),'skill'),'雷雨停飞');
assert.equal(L.skillName(L.unit(7,1),L.unit(1,1),'skill'),'姚控飞机');
assert.deepEqual([4,5,11,12].map(L.stage),[0,1,1,2]);
assert.deepEqual(L.degreeLevels,[1,5,12]);
assert.deepEqual(L.degrees,['本科生','硕士生','博士生']);
for(const id of L.book.map(b=>b.id))for(let i=0;i<3;i++)
 assert.equal(L.name(id,L.degreeLevels[i]),L.book[id].names[i]);
assert.deepEqual([0,99,100,2899,2900,3000].map(L.level),[1,1,2,29,30,30]);

function checkSave(s){
 const parsed = copy(s);
 assert.deepEqual(parsed,s);
 assert.equal(L.valid(parsed),true);
}
{
 const s = L.start(0);
 checkSave(s);
 assert.throws(()=>L.start(21));
 for(const bad of [null,[],{},'0'])assert.equal(L.valid(bad),false);
 const invalid = {
  version:[1,2,3,4,5,6,7,8,'1'], seed:[0,'0',-1,2.5,2147483647], visits:[null,[],{a:-1},{a:0.1}], landing:[[],[1,2,2001]], starter:[1,-1,7], xp:[[],null,s.xp.slice(1),...[-1,-2,2901,1.5,'5',null].map(x=>[x,...s.xp.slice(1)])],
  party:[[],[0,0],[0,2],[0,21],[0,-1]], badges:[[0,0],[21],[1.5]], leaves:[[7],[4,4]],
  credits:[-1,0.5], wins:[-1,Infinity], champ:[true,1], where:[-1,51+D.halls.length,'22'], perk:[[0,0],[0,4,0],[0,0,-1]]
 };
 for(const [key,values] of Object.entries(invalid)){
  for(const value of values)assert.equal(L.valid({...s,[key]:value}),false,key);
 }
 assert.equal(L.duel(s,'student',21),undefined);
 assert.equal(L.duel(s,'dean',-1),undefined);
 assert.equal(L.duel(s,'final',21),undefined);
 assert.equal(L.learn(s,1),false);
 assert.equal(s.credits,0);
}

// A transparent strategy using only the shown HP, matchups and next enemy move.
// Swap on a disadvantage, guard against an ultimate or when below 35% HP.
function choose(b){
 const a=L.player(b), d=L.enemy(b);
 const better=b.allies.findIndex(v=>v.hp>0 && L.factor(v.id,d.id)>L.factor(a.id,d.id));
 if(better!==-1 && L.factor(a.id,d.id)<1)return ['swap',better];
 const moves=L.actions(b).filter(row=>row[3]).map(row=>row[0]);
 if(moves.includes('ultimate'))return ['ultimate'];
 if(moves.includes('guard') && (L.intent(b)==='ultimate'||a.hp<=a.max*.35))return ['guard'];
 return [moves.includes('skill')?'skill':'attack'];
}
function win(s,mode,id){
 const initial=copy(s), b=L.duel(s,mode,id), label=mode+' '+id;
 assert.ok(b,label);
 assert.equal(L.settle(s,b),null);
 if(mode==='dean'){
  assert.equal(b.foes.length,id<7?1:2);
  assert.equal(b.foes.at(-1).id,id);
  assert.equal(b.foes.at(-1).lv,id+3);
 }
 if(mode==='final')assert.deepEqual(b.foes.map(v=>[v.id,v.lv]),[[11,25],[0,26],[20,28]]);
 while(!b.outcome){
  assert.ok(b.round<80,'Battle did not terminate at '+label);
  assert.ok(L.turn(b,...choose(b)).length,label);
  for(const v of [...b.allies,...b.foes])assert.ok(v.hp>=0&&v.hp<=v.max&&v.energy>=0&&v.energy<=4);
 }
 assert.equal(b.outcome,'won',label);
 assert.ok(b.foes.every(v=>v.hp===0));
 assert.deepEqual(L.turn(b,'attack'),[]);
 assert.deepEqual(s,initial);
 if(mode==='student'&&s.xp[id]<0)assert.ok(L.sign(s,b,s.party.length<3?s.party.length:-1));
 const reward=L.settle(s,b);
 assert.equal(s.wins,initial.wins+1);
 assert.equal(s.credits,initial.credits+reward.credits);
 const settled=copy(s);
 assert.equal(L.settle(s,b),null);
 assert.deepEqual(s,settled);
 restore(s);checkSave(s);
 return {...reward,rounds:b.round-1};
}

// Both an active student and a reserve should graduate exactly once
// when their respective shares of a victory cross a threshold.
for(const [xp,stage] of [[385,1],[1085,2]]){
 const s=L.start(0);s.xp[0]=xp;s.xp[2]=xp;
 const result=win(s,'student',1);
 assert.deepEqual(result.evolves,[0,2]);
 for(const id of [0,2])assert.equal(L.stage(L.level(s.xp[id])),stage);
 assert.equal(L.stage(L.level(s.xp[1])),stage-1);
 assert.deepEqual(win(s,'student',1).evolves,[])
}

// Immunity applies to both attacks and skills. A loss does not spend anything.
{
 const s=L.start(2), before=copy(s), b=L.duel(s,'student',1);
 assert.deepEqual(L.turn(b,'ultimate'),[]);
 assert.equal(b.round,1);
 const [miss]=L.turn(b,'skill');
 assert.equal(miss.hit,0);
 assert.equal(miss.factor,0);
 assert.deepEqual(L.turn(b,'skill'),[]);
 for(let n=0;n<10&&!b.outcome;n++)assert.equal(L.turn(b,'attack')[0].hit,0);
 assert.equal(b.outcome,'lost');
 assert.equal(L.settle(s,b),null);
 before.health[2]=0;
 assert.deepEqual(s,before);
 assert.equal(L.duel(s,b.mode,b.id),undefined);
 restore(s);
 const retry=L.duel(s,b.mode,b.id);
 assert.equal(retry.round,1);
 assert.equal(L.player(retry).hp,L.player(retry).max);
 assert.equal(L.enemy(retry).hp,L.enemy(retry).max);
 win(s,'student',15);
 win(s,'student',1); // Switch off the immune matchup.
}

{
 const s=L.start(0);
 assert.ok(win(s,'student',1).recruit);
 assert.deepEqual(s.party,[0,1]);
 const b=L.duel(s,'dean',0);
 assert.deepEqual(L.turn(b,'swap',2),[]);
 assert.deepEqual(L.turn(b,'swap',0),[]);
 const [swap,hit]=L.turn(b,'swap',1);
 assert.ok(swap.swap&&hit.blocked);
 assert.equal(swap.after.a.id,1);
 assert.equal(hit.hit,Math.round(L.damage(hit.before.d,hit.before.a,'attack',1)*.5));
 const firstFrame=copy(hit);
 const [heal,block]=L.turn(b,'guard');
 assert.ok(heal.heal>0 && block.blocked);
 assert.equal(block.hit,Math.round(L.damage(block.before.d,block.before.a,'skill',1)*.22));
 assert.equal(L.player(b).energy,4);
 assert.deepEqual(L.turn(b,'guard'),[]);
 assert.deepEqual(hit,firstFrame);
 const relay=L.duel(s,'dean',20);
 // A switch can absorb a knockout and put the original ally back on stage.
 for(const slot of [1,0,1])assert.ok(L.turn(relay,'swap',slot).length);
 assert.equal(relay.allies[1].hp,0);
 assert.equal(L.player(relay).id,0);
 assert.deepEqual(L.turn(relay,'swap',1),[]);
 assert.ok(win(s,'student',8).recruit);
 assert.ok(win(s,'student',12).recruit);
 assert.deepEqual(s.party,[0,1,8]); // Full team keeps the fourth recruit in reserve.
 assert.equal(L.valid({...s,party:[0,1,8,12]}),false);
 L.lineUp(s,12,1);
 L.lineUp(s,8,0);
 L.lineUp(s,20,1); // Not recruited.
 L.lineUp(s,1,3); // No fourth slot.
 assert.deepEqual(s.party,[8,12,0]);
 const old=s.xp[1], repeat=win(s,'student',1);
 assert.equal(repeat.recruit,false);
 assert.equal(s.xp[1]-old,Math.floor(repeat.gain*.7));
 assert.deepEqual(s.party,[8,12,0]);
}

function campaign(starter,targets,study=false){
 const s=L.start(starter);
 let rounds=0;
 const match=(mode,id)=>{
  const result=win(s,mode,id);
  rounds+=result.rounds;
  if(study)for(const i of [1,0,2]){
   const before=s.credits, rank=s.perk[i], fee=L.cost(rank);
   const enrolled=L.learn(s,i);
   assert.equal(enrolled,rank<3 && before>=fee);
   assert.equal(s.credits,before-(enrolled?fee:0));
   assert.equal(s.perk[i],rank+Number(enrolled));
  }
  return result;
 };
 assert.equal(targets[0],L.first(s));
 for(const id of targets)assert.ok(match('student',id).recruit);
 for(const id of ids){
  assert.equal(L.unlocked(s),false);
  assert.equal(L.duel(s,'final',21),undefined);
  assert.ok(match('dean',id).badge);
 }
 assert.deepEqual(s.badges,ids);
 if(targets.length===1){
  assert.equal(L.top(s),24);
  assert.equal(L.duel(s,'final',21),undefined);
  return;
 }
 assert.equal(L.unlocked(s),true);
 assert.equal(L.duel(s,'final',0),undefined);
 const lv=L.top(s);
 // Check each starter role's ultimate on a separate uncommitted battle.
 const b=L.duel(s,'final',21);
 L.turn(b,'guard');
 const [ultimate]=L.turn(b,'ultimate');
 assert.equal(ultimate.name,L.book[starter].ult);
 assert.equal(ultimate.after.a.energy,ultimate.before.a.energy-(starter===7?1:3));
 assert.equal(ultimate.heal>0,starter===2);
 assert.ok(match('final',21).champ);
 assert.equal(s.champ,true);
 console.log(L.book[starter].dept+'开局，'+(targets.length+1)+' 位同窗，决战前 Lv.'+lv+'，'+s.wins+' 胜，'+rounds+' 回合夺冠');
 if(study){
  assert.deepEqual(s.perk,[3,3,3]);
  assert.equal(L.learn(s,1),false);
  assert.equal(lv,30);
  assert.equal(match('dean',0).badge,false);
  assert.equal(match('final',21).champ,false);
  assert.deepEqual(s.badges,ids);
 }else assert.equal(lv,25);
}
campaign(0,[1]); // All badges alone should not bypass the level requirement.
campaign(0,[1,8]);
campaign(7,[14,1]);
campaign(2,[15,7]);
campaign(0,[1,8,12,...ids.filter(i=>![0,1,8,12].includes(i))],true);
console.log('21 个循环、441 组倍率、战斗、编队、存档和通关测试全部通过。');
for(const [index,row] of chart.entries()){
 const s=L.start(0);
 s.party=row.slice().reverse();
 s.xp=s.xp.map(()=>0);
 assert.equal(L.synergy(s.party),L.teams[index]);
 const b=L.duel(s,'dean',1), hp=b.allies[1].hp, charge=b.allies[1].energy;
 const ev=L.turn(b,'swap',1);
 assert.equal(ev.length,1);
 assert.equal(ev[0].link,L.teams[index]);
 assert.equal(L.player(b).hp,hp);
 assert.equal(L.player(b).energy,charge+1);
 assert.equal(L.turn(b,'swap',2).length,2);
}
console.log('全部 21 种联携首次换人通过。');
campaign(0,[1,20]);
campaign(7,[14,19]);
campaign(2,[15,18]);

// A champion can face each of the original 21 cycles as a 3-opponent relay.
{
 const s=L.start(0);
 assert.equal(L.duel(s,'cup',0),undefined);
 s.champ=true;s.badges=ids.slice();s.xp.fill(2900,0,L.ordinary);s.perk.fill(3);s.leaves=[0,1,2,3,4,5,6];
 for(const [i,team] of chart.entries()){
  // Choose the counters to the three upcoming opponents.
  s.party=[team[2],team[0],team[1]];
  const b=L.duel(s,'cup',i);
  assert.deepEqual(b.foes.map(v=>v.id%21),team);
  while(!b.outcome && b.round<90){
   if(b.ai!==b.fi && b.allies[b.fi].hp)L.turn(b,'swap',b.fi);
   else L.turn(b,...choose(b));
  }
  assert.equal(b.outcome,'won',L.teams[i]);
  assert.ok(L.settle(s,b).best);restore(s);
  assert.equal(s.records[i],b.round-1);
  assert.ok(L.valid(s));
 }
 assert.equal(s.records.filter(Boolean).length,21);
 console.log('冠军邀请赛 21 支三人队全部通过。')
}
