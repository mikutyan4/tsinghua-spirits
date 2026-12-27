'use strict';
// Three routes through the league without repeat battles or courier income.
const L=require('../src/league.js'),D=require('../src/canteen.js'),C=require('../src/cycling.js');
const assert=require('node:assert/strict');
function decide(b){
 const a=L.player(b),d=L.enemy(b),ratio=L.factor(a.id,d.id);
 const counter=b.allies.findIndex(v=>v.hp&&L.factor(v.id,d.id)>ratio);
 if(counter>=0&&ratio<1)return ['swap',counter];
 if(a.energy>=3&&a.lv>=12)return ['ultimate'];
 if(!a.cool&&(L.intent(b)==='ultimate'||a.hp<=a.max*.35))return ['guard'];
 return [a.energy?'skill':'attack']
}
function route([first,second,third],seed){
 const s=L.start(first);
 if(seed){
  s.seed=seed;
  s.clock=seed%126;
  L.individuals.add(s,first,L.individuals.candidate(s,first,-1),true)
 }
 let minimum=s.balance,meals=0;
 const check=()=>{assert.ok(L.valid(s));minimum=Math.min(minimum,s.balance)};
 const eat=id=>{
  const hall=D.dishes[id].hall;s.where=51+hall;
  assert.ok(D.buy(s,hall,id));meals++;check()
 };
 function challenge(mode,id){
  if(s.party.some(i=>s.health[i]<500))eat(3);
  if(mode==='final')eat(10);
  const b=L.duel(s,mode,id);
  if(seed&&mode==='student')assert(L.encounter(s,b,id===second?51:id));
  while(!b.outcome){
   assert.ok(b.round<80);
   assert.ok(L.turn(b,...decide(b)).length)
  }
  if(mode==='student')assert.ok(L.sign(s,b,s.party.length));
  assert.ok(L.settle(s,b));check();
  if(seed)L.year.shift(s,1);
  if(s.wins%4===0){
   const ride=C.start(s,[{row:0,x:0,z:0}],{20:{x:0,z:135}},0,0,0);
   assert.equal(ride.fee,1);check()
  }
 }
 challenge('student',second);challenge('student',third);
 for(let i=0;i<21;i++)challenge('dean',i);
 challenge('final',21);
 assert.ok(s.champ&&s.wins===24&&s.deliveries===0&&minimum>=2);
 assert.equal(s.balance,18+2*3+22*6-(meals-1)*4-6-6);
 if(!seed)console.log(L.book[first].dept+'开局，24 胜、6 次骑车、'+meals+' 次用餐，最低余额 '+minimum+'，结余 '+s.balance+' 餐点。')
 return s.balance
}
for(const team of [[0,1,20],[7,14,19],[2,15,18]]){
 route(team);
 const balances=Array.from({length:80},(_,i)=>route(team,i+1));
 console.log(L.book[team[0]].dept+'开局带个体差异并逐战换课，80 个种子结余 '+Math.min(...balances)+' 至 '+Math.max(...balances)+' 餐点。')
}
