'use strict';
const assert=require('node:assert/strict');
const L=require('../src/league.js'),H=require('../src/honors.js');
assert.equal(L.honors,H);
assert.equal(H.goals.length,21);
assert.equal(new Set(H.goals).size,21);
assert.ok(H.goals.every(s=>s.length>0&&s.length<=14));

// Each row is a real pair of wins at the dean's level. No perks, meals or
// club assistance. a/s/g/u are attack, skill, guard, ultimate. 0–2 switch
// to a party slot. Each positive route has a negative control on the same team.
const teams=[[0,1,20],[7,14,1],[2,15,18]];
const routes=[
 [0,'a2sa','2ss'], [0,'gas','sa'], [0,'a1aa','1sa'],
 [0,'ssas','sass'], [1,'aas','ss'], [0,'assa','aasa'],
 [1,'asasa','asss'], [2,'2s0ass','aasss'], [2,'saa1sa','s1sss'],
 [1,'ss1aau','agusaus'], [0,'guagu2u','asa1auu'], [1,'s2aus','ss2asa'],
 [2,'saassa','asaau'], [0,'sas1ss','sa1us'], [1,'guasu','auaua'],
 [0,'2uaus','2aauss'], [0,'gua2u','gu2u'], [2,'sguagu','s1sus'],
 [0,'s2sss','2uau'], [0,'gau1sa','gu1u'], [0,'sgsg1u','1uss']
];
const moves={a:'attack',s:'skill',g:'guard',u:'ultimate'};
function fresh(team,id){
 const s=L.start(teams[team][0]);
 s.party=teams[team].slice();
 for(const slot of s.party)s.xp[slot]=(L.gymLevel(id)-1)*100;
 assert.ok(L.valid(s));return s
}
const regular=b=>Object.fromEntries(Object.entries(b).filter(([key])=>!key.startsWith('honor')));
// Replay a single turn with the observer disconnected, on an isolated duel.
function withoutObserver(b,kind,slot){
 const record=H.record;
 try{
  H.record=()=>{};
  return L.turn(b,kind,slot)
 }finally{H.record=record}
}
assert.equal(routes.length,H.goals.length);
let freeRelay=false;
for(const [id,[team,yes,no]] of routes.entries()){
 for(const [expected,route] of [[true,yes],[false,no]]){
  const s=fresh(team,id),b=L.duel(s,'dean',id),label=id+' '+H.goals[id]+' '+route;
  assert.equal(H.met(b),false);
  for(const t of route){
   const kind=moves[t]||'swap',slot=kind==='swap'?Number(t):undefined;
   const backup=structuredClone(b),plan=L.plan(b);
   L.preview(b,kind,slot);
   assert.deepEqual(b,backup,'预判修改了战斗 '+label);
   const events=L.turn(b,kind,slot);
   assert.ok(events.length,label);
   assert.deepEqual(events,withoutObserver(backup,kind,slot),label);
   assert.deepEqual(regular(b),regular(backup),label);
   for(const [key,value] of Object.entries(b))if(key.startsWith('honor'))
    assert.ok(['string','number','boolean'].includes(typeof value),key);
   if(plan?.title==='连钳'&&events[0].link){
    assert.equal(events.length,1);assert.ok(H.met(b));freeRelay=true
   }
  }
  assert.equal(b.outcome,'won',label);
  assert.equal(H.met(b),expected,label);
  const result=L.settle(s,b);
  assert.ok(result.badge,label);assert.equal(result.honor,expected,label);
  assert.deepEqual(s.honors,expected?[id]:[]);
  assert.equal(L.settle(s,b),null);
  assert.ok(L.valid(s),label)
 }
}
assert.ok(freeRelay);
{
 const s=fresh(0,1),b=L.duel(s,'student',1);
 L.turn(b,'guard');
 assert.equal(H.met(b),false);assert.deepEqual(b,regular(b))
}
console.log('21 馆同级对战各两胜，加试达标与未达标、联携换人、预判隔离和战斗不变性通过。')
