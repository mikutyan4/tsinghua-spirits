'use strict';
// Run with node tests/canteen.cjs. No browser or external dependencies.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const L=require('../src/league.js');
const D=require('../src/canteen.js');
const copy=s=>JSON.parse(JSON.stringify(s));
function buy(s,id){
 const hall=D.dishes[id].hall;
 s.where=51+hall;
 const bill=D.buy(s,hall,id);
 assert.ok(bill,D.dishes[id].name);
 return bill
}
function play(b,move='attack'){
 while(!b.outcome&&b.round<40)assert.ok(L.turn(b,move).length);
 assert.ok(b.outcome);
 return b
}

// Simulate real exported saves, omitting fields that did not exist at the time.
for(const version of [1,2]){
 const s=L.start(7),partner=version===1?14:146;
 s.xp[7]=880;s.xp[partner]=710;s.party.push(partner);s.badges=[1,4];s.credits=19;
 if(version===2){s.clock=87;s.trials=[3];s.where=49}
 const old={...copy(s),version};
 for(const key of ['balance','meal','health'])delete old[key];
 old.xp.length=version===1?21:147;
 if(version===1)delete old.clock;
 const before=copy(old),upgraded=L.upgrade(old);
 assert.deepEqual(upgraded,s);
 assert.deepEqual(old,before);
 assert.equal(upgraded.balance,18);
 assert.deepEqual(upgraded.health,Array(152).fill(1000));
 assert.equal(upgraded.meal,-1)
}
{
 const s=L.start(0);
 for(const balance of [-1,.5,'10',1e8+1])assert.equal(L.upgrade({...s,balance}),null);
 for(const meal of [-2,3,11,D.dishes.length,'0',null])assert.equal(L.upgrade({...s,meal}),null);
 for(const hp of [-1,1001,.5,null])assert.equal(L.upgrade({...s,health:[hp,...s.health.slice(1)]}),null);
 assert.equal(L.upgrade({...s,health:s.health.slice(1)}),null)
}

// Every menu has its own till. A purchase treats the entire recruited roster.
const menus=[[0,1,2],[3,4,5],[6,7,8,9,10],[12,13,14],[15,16,17],[18,19,20],[21,22,23]];
const prices=[5,4,8,4,2,6,8,3,8,7,6,0,5,6,7,6,5,9,3,6,6,4,7,6],recovery=[750,450,1000,1000,400,1000,900,600,1000,1000,650,1000,700,850,950,850,700,1000,550,750,900,650,800,900];
for(const [hall,ids] of menus.entries()){
 assert.deepEqual(D.menu(L.start(0),hall).map(d=>d.id),ids);
 for(const id of ids){
  const s=L.start(0);
  s.xp[146]=0;s.health[0]=800;s.health[146]=0;s.health[2]=117;
  const before=copy(s),bill=buy(s,id);
  assert.deepEqual(bill.before,before.health);
  assert.equal(s.balance,before.balance-prices[id]);
  assert.equal(s.health[0],1000);
  assert.equal(s.health[146],recovery[id]);
  assert.equal(s.health[2],117);
  assert.equal(s.meal,id===3?-1:id);
  assert.deepEqual(L.upgrade(copy(s)),s);
 }
 for(const [where,id,balance] of [[22,ids[0],18],[51+hall,menus[(hall+1)%menus.length][0],18],
  [51+hall,ids[0],prices[ids[0]]-1],[51+hall,11,18],[51+hall,-1,18],[51+hall,'1',18]]){
  const s={...L.start(0),where,balance},before=copy(s);
  assert.equal(D.buy(s,hall,id),undefined);
  assert.deepEqual(s,before)
 }
 for(const [balance,hp] of [[0,0],[0,400],[1,200],[18,0]]){
  const s={...L.start(0),where:51+hall,balance};
  s.health[0]=hp;
  if(!hp)assert.equal(L.duel(s,'student',1),undefined);
  assert.ok(D.menu(s,hall).some(d=>d.id===11));
  assert.ok(D.buy(s,hall,11));
  assert.equal(s.health[0],1000);
  assert.equal(s.balance,balance);
  assert.ok(L.duel(s,'student',1))
 }
}
{
 const s=L.start(0);
 buy(s,4);buy(s,3);
 assert.equal(s.meal,4);
 assert.equal(buy(s,6).prev,4);
 const a=L.player(L.duel(s,'student',1)),base=L.unit(0,1);
 assert.equal(a.power,base.power*1.08);
 assert.equal(a.energy,base.energy)
}
for(const [id,energy] of [[4,1],[5,1],[10,2]]){
 const s=L.start(0);s.xp[1]=0;s.party.push(1);buy(s,id);
 assert.deepEqual(L.duel(s,'student',1).allies.map(a=>a.energy),[1+energy,2+energy])
}
for(const id of [0,8]){
 const s=L.start(0);buy(s,id);s.health[0]=400;
 const b=L.duel(s,'student',1),[rest]=L.turn(b,'guard');
 assert.equal(rest.heal,Math.round(rest.before.a.max*(id===0?.24:.16)));
 assert.equal(rest.after.a.energy,id===8?4:3)
}
for(const id of [7,9]){
 const s=L.start(0);s.xp[1]=0;s.party.push(1);buy(s,id);
 const b=L.duel(s,'dean',3);
 for(const a of b.allies){
  const foe=L.enemy(b);
  const hit=()=>L.resolveStrike({...foe},a,'attack',1).hit;
  assert.equal(hit(),Math.round(foe.power*L.factor(foe.id,a.id)*1.18*.82*.75));
  assert.equal(hit(),Math.round(foe.power*L.factor(foe.id,a.id)*1.18*.82))
 }
}
{
 const s=L.start(0);s.xp[1]=0;s.party.push(1);buy(s,2);
 const b=L.duel(s,'dean',1);
 assert.equal(L.turn(b,'swap',1).length,1);
 assert.equal(L.turn(b,'swap',0).length,2)
}

// Group rates include reserves in each family, never stack, and exclude takeaway fees.
for(let partner=4;partner<147;partner+=21){
 const s=L.start(0);
 s.xp[partner]=0;
 for(const hall of menus.keys()){
  for(const d of D.menu(s,hall)){
   assert.equal(d.listPrice,prices[d.id]);
   assert.equal(d.price,d.listPrice-Number(d.listPrice>=5));
   assert.equal(buy(s,d.id).cost,d.price);
   s.balance=18
  }
 }
}
{
 const s=L.start(0);
 s.xp[4]=s.xp[25]=1;s.party.push(4);s.where=51;s.balance=5;
 const before=copy(s);
 assert.equal(D.buy(s,0,0,true),undefined);
 assert.deepEqual(s,before);
 s.balance=6;
 const bill=D.buy(s,0,0,true);
 assert.equal(bill.dish.listPrice,5);assert.equal(bill.dish.price,4);
 assert.equal(bill.cost,6);assert.equal(s.balance,0);
 assert.equal(D.menu(s,0).find(d=>d.id===11).price,0);
 assert.equal(D.menu(L.start(0),0)[0].price,5);
 assert.equal(D.dishes[0].price,5)
}

// Drive the real payment handlers against a minimal field, DOM and save slot.
// Test both entry points since pointerup can also fire a click on the same card.
{
 const noop=()=>{},listeners={};
 const swipe={clientWidth:200,setPointerCapture:noop,style:{removeProperty:noop,setProperty:noop}};
 const node={classList:{remove:noop},addEventListener:noop,focus:noop,querySelector:()=>node};
 const document={body:node,addEventListener:(k,v)=>listeners[k]=v,querySelector:()=>swipe};
 let state,near,saved=L.start(0);
 saved.health[0]=100;
 const field={mount:s=>state=s,warp:i=>near=state.where=i,nearest:()=>({i:near}),locs:{22:{label:'二校门'}}};
 const localStorage={getItem:()=>JSON.stringify(saved),setItem:(_,v)=>saved=JSON.parse(v)};
 const context={temporaryBridge:null,T:{},Guardians:{},League:L,CampusFlight:require('../src/campusFlight.js'),Ecology:require('../src/ecology.js'),document,window:{},localStorage,
  createField:()=>field,$:()=>node,setInterval:noop,setTimeout,cancelKeys:noop,drawSoon:noop,textToast:noop,
  currentPlace:()=>'',px:47,pz:18,yaw:1.3,pitch:0,can:node,soundscape:null,paused:false,lastTime:0};
 const script=name=>fs.readFileSync(require.resolve('../src/'+name+'.js'),'utf8');
 vm.runInNewContext(script('fieldSkills')+'\n'+script('canteen')+'\n'+script('secretSites')+'\n'+script('expeditions')+'\n'+script('secretHunt')+'\n'+script('pact')+'\n'+script('collection')+'\n'+script('almanac')+'\n'+script('game')+'\nLeagueUI.boot()',context);
 context.nearestClear=(x,z)=>[x,z];
 context.land=(x,z,tx,tz)=>{context.px=x;context.pz=z;context.yaw=Math.atan2(tx-x,z-tz)};
 const click=action=>listeners.click({target:{closest:()=>({dataset:{do:action}})}});
 const point=clientX=>({clientX,pointerId:1,isPrimary:true});
 click('dine');click('lunch:1');click('dish:4');
 assert.equal(saved.balance,18);
 near=51;click('swipe');near=52;
 assert.equal(state.balance,18);
 swipe.onpointerdown(point(10));swipe.onpointerup(point(80));
 assert.equal(state.balance,18);
 swipe.onpointerdown(point(10));swipe.onpointercancel();swipe.onpointerup(point(170));
 assert.equal(state.balance,18);
 swipe.onpointerdown(point(10));swipe.onpointerup(point(170));
 assert.equal(saved.balance,16);
 assert.equal(saved.health[0],500);
 click('swipe');
 assert.equal(state.balance,16);
 click('more');click('dish:4');click('swipe');
 assert.equal(saved.balance,14);
 assert.equal(saved.health[0],900);
 context.px=24;context.pz=-605;context.yaw=.25;
 click('returnLunch');
 assert.deepEqual([context.px,context.pz],[47,18]);
 assert.ok(Math.abs(context.yaw-1.3)<1e-6);assert.ok(L.valid(saved));
 click('close');click('swipe');
 assert.equal(state.balance,14)
}

// During combat only the battle snapshot changes. Retreat before acting is free.
{
 const s=L.start(0);buy(s,10);
 const before=copy(s),fresh=L.duel(s,'student',1);
 fresh.outcome='retreated';L.settle(s,fresh);
 assert.deepEqual(s,before);
 const b=L.duel(s,'student',1);
 L.turn(b,'attack');
 assert.deepEqual(s,before);
 b.outcome='retreated';assert.equal(L.settle(s,b),null);
 const a=L.player(b);
 assert.ok(a.hp<a.max);
 assert.equal(s.health[0],Math.round(a.hp*1000/a.max));
 assert.equal(s.balance,before.balance);
 assert.equal(s.meal,-1);
 const retry=L.duel(L.upgrade(copy(s)),'student',1);
 assert.equal(L.player(retry).hp,a.hp);
 assert.equal(L.player(retry).energy,1)
}
{
 const s=L.start(2);buy(s,4);
 const b=play(L.duel(s,'student',1));
 assert.equal(b.outcome,'lost');
 assert.equal(L.sign(s,b,1),false);
 assert.equal(L.settle(s,b),null);
 assert.equal(s.meal,-1);
 assert.equal(s.health[2],0);
 assert.equal(s.balance,16);
 s.xp[0]=0;s.party.push(0);
 const retry=L.duel(s,'student',1);
 assert.equal(L.player(retry).id,0);
 assert.deepEqual(L.turn(retry,'swap',0),[])
}
{
 const s=L.start(0);buy(s,6);
 const team=[7,1,2];
 for(const id of team)s.xp[id]=500;
 s.health.fill(0);
 const before=copy(s),b=L.duel(s,'trial',0,team);
 assert.deepEqual(b.allies,team.map(id=>L.unit(id,15)));
 while(!b.outcome&&b.round<40){
  const a=L.player(b);
  if(b.ai!==b.fi&&b.allies[b.fi].hp)L.turn(b,'swap',b.fi);
  else L.turn(b,a.energy>=3?'ultimate':a.energy?'skill':'attack')
 }
 assert.equal(b.outcome,'won');
 assert.equal(L.settle(s,b).allowance,0);
 for(const key of ['health','party','meal','balance'])assert.deepEqual(s[key],before[key])
}

// A win alone earns points. Signing decides who joins and where they play.
for(const slot of [null,-1,0,1,2]){
 const s=L.start(0);
 if(slot===2){s.xp[7]=0;s.xp[3]=0;s.party.push(7,3);s.health[7]=377}
 s.xp[146]=0;s.health[146]=369;
 const b=L.duel(s,'student',1),party=s.party.slice();
 assert.equal(L.sign(s,b),false);
 play(b);assert.equal(b.outcome,'won');
 for(const bad of [-2,3,'1',1.5,...(slot===2?[]:[2])])assert.equal(L.sign(s,b,bad),false);
 if(slot!==null){
  assert.ok(L.sign(s,b,slot,slot===0));
  assert.equal(L.sign(s,b,slot===0?1:0,slot!==0),false)
 }
 assert.equal(s.xp[1],-1);
 const result=L.settle(s,b),a=L.player(b);
 if(slot!==null&&slot>=0)party[slot]=1;
 assert.deepEqual(s.party,party);
 assert.equal(result.recruit,slot!==null);
 assert.equal(s.xp[1]>=0,slot!==null);
 assert.equal(s.balance,18+(slot===0?5:3));
 assert.equal(s.health[0],Math.round(1000*a.hp/a.max));
 assert.ok(s.health[0]<1000);
 assert.equal(s.health[146],369);
 if(slot===2)assert.equal(s.health[7],377);
 assert.equal(L.sign(s,b,0),false);
 const done=copy(s);
 assert.equal(L.settle(s,b),null);
 assert.deepEqual(s,done);
 assert.ok(L.valid(s))
}
{
 const s=L.start(0),wild=()=>{
  const b=L.duel(s,'wild',22);
  L.turn(b,'spare');return b
 };
 const base=L.inviteOdds(wild());
 buy(s,1);
 const miss=wild(),hit=wild(),odds=L.inviteOdds(hit);
 assert.equal(odds,base+15);
 const roll=()=>(odds+6)/100;
 assert.equal(L.turn(miss,'invite',0,roll,false)[0].accepted,false);
 assert.equal(L.sign(s,miss,0,true),false);
 const [ev]=L.turn(hit,'invite',0,roll,true);
 assert.equal(ev.odds,odds+12);
 assert.ok(ev.accepted);
 assert.ok(L.sign(s,hit,0,true));
 assert.equal(L.sign(s,hit,1),false);
 assert.equal(L.settle(s,hit).allowance,5);
 assert.deepEqual(s.party,[22]);
 assert.equal(s.health[22],1000);
 assert.equal(s.balance,19);
 assert.equal(s.meal,-1);
 assert.equal(s.clock,1)
}
console.log('V1 / V2 迁移、食堂菜单与救济、餐食加成、战后体力、研习赛和组队邀请通过。');
