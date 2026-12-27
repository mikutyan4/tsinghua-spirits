'use strict';
const assert=require('node:assert/strict');
const L=require('../src/league.js'),D=require('../src/canteen.js'),C=require('../src/cycling.js');
const R=require('../src/relay.js'),S=L.season;
const labs=['A','B','C'].map(name=>require('../src/lab'+name+'.js'));

// An exported V3 save keeps its roster, health, active meal and funds.
{
 const s=L.start(7);
 s.xp[143]=617;s.party.push(143);s.health[143]=0;s.health[7]=355;
 s.meal=10;s.balance=36;s.ridePass=true;s.badges.push(11);s.wins=7;
 const old=structuredClone(s);old.version=3;old.xp.length=old.health.length=147;
 for(const key of ['buddy','lunchbox','story',...Object.keys(S.init())])delete old[key];
 const before=structuredClone(old);
 assert.deepEqual(L.upgrade(old),s);assert.deepEqual(before,old);
 for(const bad of [{buddy:2},{buddy:147},{buddy:-3},{lunchbox:1},{story:5},{story:4},
  {stamps:[1,1]},{memories:[6]},{bestRun:-2},{skins:[0,4]},{skins:[0,5]},{skins:[0,6]}]){
  assert.equal(L.upgrade({...s,...bad}),null)
 }
 assert.equal(L.buddy(s),7);s.buddy=143;assert.equal(L.buddy(s),7);
 s.health[143]=400;assert.equal(L.buddy(s),143);
 s.buddy=-2;assert.equal(L.buddy(s),-1)
}

// On-site purchases, packaging, health caps and a free meal after a wipe.
{
 const s=L.start(0);
 s.xp[2]=s.xp[7]=s.xp[12]=1;s.party.push(2,7);s.where=52;s.balance=3;
 const before=structuredClone(s);
 assert.equal(D.buy(s,1,4,true),undefined);assert.deepEqual(before,s);
 s.balance=4;
 assert.equal(D.buy(s,1,4,true).cost,4);assert.equal(s.balance,0);
 assert.equal(D.unpack(s),false);assert.equal(s.lunchbox,true);
 s.balance=10;assert.equal(D.buy(s,1,5,true),undefined);assert.equal(s.balance,10);
 s.health[0]=s.health[12]=0;s.health[2]=100;s.health[7]=850;
 assert.equal(D.unpack(s),true);
 assert.deepEqual([0,2,7,12].map(i=>s.health[i]),[0,600,1000,0]);
 assert.equal(s.meal,4);assert.equal(D.unpack(s),false);
 s.health.fill(0);s.story=2;
 assert.equal(D.buy(s,1,11,true),undefined);
 assert.ok(D.buy(s,1,11).stop);assert.equal(s.story,3);assert.equal(s.balance,10)
}
for(const starter of L.starterIds){
 const s=L.start(starter);
 assert.equal(L.progress(s,'poster'),false);
 s.where=49;assert.ok(L.progress(s,'poster'));
 assert.equal(L.progress(s,'photo'),false);
 const bike=[{x:0,z:0,row:0}],locs={50:{x:640,z:100}};
 const ride=C.start(s,bike,locs,0,0,0);
 assert.equal(ride.target,locs[50]);assert.equal(C.step(s,ride,640,100,1),false);
 assert.ok(C.step(s,ride,640,100,ride.length));
 s.where=50;
 assert.ok(L.progress(s,'photo'));assert.equal(L.progress(s,'photo'),false);
 assert.equal(s.balance,18-1+8+4);
 s.where=51;D.buy(s,0,1);assert.equal(s.story,2);
 s.where=52;assert.ok(D.buy(s,1,5,true).stop);assert.equal(s.story,3);
 s.xp[20]=250;s.party.unshift(20);
 s.where=0;
 const fight=()=>{
  const b=L.duel(s,'dean',0);
  assert.equal(L.plan(b).title,'蓄电');
  while(!b.outcome&&b.round<12)L.turn(b,'attack');
  assert.equal(b.outcome,'won');return L.settle(s,b)
 };
 assert.equal(D.purchase(s,4),false);
 if(starter===7)s.badges.push(0); // Existing badge holders can replay the hall.
 assert.ok(fight().letter);assert.equal(s.story,4);
 assert.ok(D.purchase(s,4));assert.ok(!fight().letter);
 assert.deepEqual(s.skins,[0,4]);assert.ok(L.valid(s))
}

// Progression, repeat rewards and one support action shared by all three clubs.
{
 const s=L.start(0);
 s.party.push(3,4);s.xp[3]=s.xp[4]=100;
 s.health[0]=400;s.health[4]=0;
 assert.equal(S.assist(L.duel(s,'dean',0),1),false);
 assert.deepEqual(S.houses.flatMap(h=>h.ids).sort((a,b)=>a-b),L.departments.map(v=>v.id));
 for(let i=0;i<21;i++){
  const lab=labs[S.house(i)][i],first=S.draw(lab,1);
  const next=S.draw(lab,1,first.initial);
  assert.notEqual(first.initial,next.initial);
  assert.equal(first.initial,lab.create(1).html());
  assert.ok(!S.collect(s,i));s.where=i;
  assert.ok(S.collect(s,i));assert.ok(!S.collect(s,i));
  assert.ok(L.valid(s))
 }
 assert.deepEqual(s.skins,[0,6]);assert.equal(s.balance,60);assert.equal(s.credits,21);
 for(const i of [0,1,2]){
  const b=L.duel(s,'dean',0),a=L.player(b),hp=a.hp,e=a.energy;
  assert.ok(S.assist(b,i));assert.equal(b.round,1);
  assert.ok(!S.assist(b,(i+1)%3));assert.ok(!S.assist(b,i));
  if(!i)assert.equal(L.preview(b,'swap',1).taken,0);
  if(i===1)assert.equal(a.energy,Math.min(4,e+2));
  if(i===2){assert.equal(a.hp,hp+Math.round(a.max*.15));assert.equal(b.allies[2].hp,0)}
 }
 assert.ok(!S.assist(L.duel(s,'student',1),1));
 s.leaves=[0];s.meal=5;
 for(const [i,[site]] of S.clues.entries()){
  assert.equal(S.discover(s,i,site+1,true,1),false);
  assert.ok(S.discover(s,i,site,true,1));assert.ok(!S.discover(s,i,site,true,1))
 }
 assert.ok(s.skins.includes(5));assert.ok(L.valid(s))
}
{
 const s=L.start(2),race=R.create([2,15,18]);
 R.advance(race,.1,...R.start);
 assert.equal(race.elapsed,0);
 R.advance(race,.1,...R.gates[1]);assert.equal(race.index,0);
 let finish;
 for(const [i,g] of R.gates.entries()){
  assert.equal(race.runner,[2,15,18][Math.floor(i/2)%3]);
  finish=R.advance(race,.1,...g);assert.equal(race.index,i+1)
 }
 assert.equal(finish,'done');
 assert.ok(S.relay(s,18612));assert.ok(!S.relay(s,20001));assert.ok(S.relay(s,17432));
 assert.equal(s.balance,23);assert.equal(s.bestRun,17432);assert.ok(S.options(s)[0])
}
console.log('V3 存档、三个开局的观鲤委托、便当、接力、21 馆换题与奖励、应援和彩蛋通过。');
