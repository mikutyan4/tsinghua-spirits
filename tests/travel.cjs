'use strict';
// Paired runs use the route, moves, meal threshold and six fares from economy.cjs.
// No retries, optional rewards, deliveries or free meals in either run.
const assert=require('node:assert/strict');
const L=require('../src/league.js'),D=require('../src/canteen.js'),C=require('../src/cycling.js');

function decide(b){
 const a=L.player(b),d=L.enemy(b),ratio=L.factor(a.id,d.id);
 const counter=b.allies.findIndex(v=>v.hp&&L.factor(v.id,d.id)>ratio);
 if(counter>=0&&ratio<1)return ['swap',counter];
 if(a.energy>=3&&a.lv>=12)return ['ultimate'];
 if(!a.cool&&(L.intent(b)==='ultimate'||a.hp<=a.max*.35))return ['guard'];
 return [a.energy?'skill':'attack']
}

function run([first,second,third],takeaway){
 const s=L.start(first);
 let minimum=s.balance,visits=0,packed=0,used=0,rides=0;
 function check(){
  assert.ok(L.valid(s));
  assert.equal(packed-used,Number(s.lunchbox));
  minimum=Math.min(minimum,s.balance)
 }
 function eat(id,pack=false){
  const {hall,price}=D.dishes[id];
  s.where=51+hall;
  const bill=D.buy(s,hall,id,pack);
  assert.ok(bill,`${L.book[first].dept}第 ${s.wins+1} 战前无法支付，余额 ${s.balance}`);
  assert.equal(bill.cost,price+(pack?2:0));
  visits++;
  if(pack)packed++;
  check()
 }
 function challenge(mode,id){
  // Unpacking cannot revive anyone. Keep the box for later in that case.
  if(s.party.some(i=>s.health[i]<500)){
   if(s.lunchbox&&s.party.every(i=>s.health[i]>0)){
    const hungry=D.hungry(s),before=s.health.slice();
    assert.ok(D.unpack(s));
    used++;
    for(const i of s.party)assert.equal(s.health[i],hungry.includes(i)?Math.min(1000,before[i]+500):before[i]);
    check()
   }else eat(3,takeaway&&!s.lunchbox&&mode!=='final')
  }
  // The final's energy boost is bought at a different hall from the pancake.
  if(mode==='final')eat(10);
  s.where=id;
  assert.ok(s.party.every(i=>s.health[i]>=500));
  const b=L.duel(s,mode,id);
  while(!b.outcome){
   assert.ok(b.round<80);
   assert.ok(L.turn(b,...decide(b)).length)
  }
  assert.equal(b.outcome,'won');
  if(mode==='student')assert.ok(L.sign(s,b,s.party.length));
  assert.ok(L.settle(s,b));check();
  if(s.wins%4===0){
   const ride=C.start(s,[{row:0,x:0,z:0}],{20:{x:0,z:135}},0,0,0);
   assert.equal(ride.fee,1);rides++;check()
  }
 }
 challenge('student',second);challenge('student',third);
 for(let i=0;i<21;i++)challenge('dean',i);
 challenge('final',21);
 assert.ok(s.champ&&s.wins===24&&s.deliveries===0&&rides===6&&minimum>=2);
 // Charge even a box that happens to be left over after the final.
 assert.equal(s.balance,18+2*3+22*6-(visits-1)*4-6-packed*2-rides);
 return {visits,minimum,balance:s.balance,packed,used}
}

let before=0,after=0;
for(const team of [[0,1,20],[7,14,19],[2,15,18]]){
 const a=run(team,false),b=run(team,true);
 assert.ok(b.used>0&&b.visits<a.visits);
 before+=a.visits;after+=b.visits;
 console.log(`${L.book[team[0]].dept}开局，各 24 胜，回食堂 ${a.visits}→${b.visits} 次，`+
  `便当买 ${b.packed} 用 ${b.used}，最低余额 ${a.minimum}→${b.minimum}，结余 ${a.balance}→${b.balance} 餐点。`)
}
console.log(`三条路线合计回食堂 ${before}→${after} 次，减少 ${before-after} 次（${(100*(before-after)/before).toFixed(1)}%）。`)
