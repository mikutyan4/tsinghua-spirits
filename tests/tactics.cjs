'use strict';
// A predictable strategy must not auto-win the advanced relay cup. Run the
// actual campaign AI, not the symmetric player rules in balance.cjs.
const assert=require('node:assert/strict');
const L=require('../src/league.js');
const s=L.start(0);s.xp.fill(2900,0,L.ordinary);s.champ=true;s.badges=L.departments.map(b=>b.id);
function play(b,read){
 while(!b.outcome&&b.round<=60){
  const a=L.player(b);
  const guard=!a.cool&&(!read||L.intent(b)==='ultimate'||a.hp/a.max<.35);
  const move=a.energy>=3?'ultimate':guard?'guard':a.energy?'skill':'attack';
  assert.ok(L.turn(b,move).length)
 }
 assert.ok(b.outcome);
 return +(b.outcome==='won')
}
function sweep(read){
 let matches=0,wins=0;
 for(let i=0;i<147;i++)for(let j=1;j<=20;j++){
  s.party=[i,(i+j)%147,(i+2*j)%147];
  for(let k=14;k<21;k++){
   wins+=play(L.duel(s,'cup',k),read);matches++
  }
 }
 console.log((read?'预判休息':'固定休息')+'，高档邀请赛 '+wins+' / '+matches+'，胜率 '+(100*wins/matches).toFixed(2)+'%');
 return wins/matches
}
const fixed=sweep(false),reading=sweep(true);
assert.ok(fixed>.15&&fixed<.7);
assert.ok(reading>fixed+.025);
