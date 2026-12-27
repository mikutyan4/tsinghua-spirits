'use strict';
// Real contracts, with all seven ordinary families available as controls.
const assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs');
const L=require('../src/league.js'),D=require('../src/doubles.js'),Y=L.year;
const s=L.start(0);
s.seed=9;s.xp.fill(1600,0,L.ordinary);
const trials=Y.visits.map((q,i)=>({legend:i,ids:q.ids,weather:Y.weathers[Y.omen[i]]}));
const guard={kind:'guard'};
const schools=[12,0,14,10,11];
const traits=id=>L.individuals.describe(s,id);
for(let i=0;i<trials.length;i++){
 const id=L.ordinary+i;
 assert(!D.eligible(s,id));
 if(i===2)s.ginkgo=3;
 assert(Y.grant(s,i));
 assert(!D.eligible(s,id)); // The relic alone cannot fill a team slot.
 assert(L.bindGuardian(s,i));
 assert(L.valid(s)&&D.eligible(s,id));
 assert(!D.start(L,s,[id,id],i));
 s.health[id]=0;
 assert(!D.start(L,s,[0,id],i));
 s.health[id]=400;
 const trial=trials[i],record=JSON.stringify(s);
 for(const slot of [0,1]){
  const b=D.start(L,s,slot?[0,id]:[id,0],trial,'sunny',traits);
  const u=b.units[slot],foe=b.units[2],row=L.book[id];
  assert.equal(u.id,id);assert.equal(u.legend,i);
  assert.equal(u.school,schools[i]);assert.equal(u.family,7);
  assert.equal(foe.id,id);assert.equal(foe.name,u.name);assert.equal(foe.legend,i);
  assert.equal(foe.power,L.unit(id,15).power);assert(foe.max>u.max);
  assert.equal(foe.max,L.unit(id,15,1.32).max);
  const base=L.unit(id,15);
  assert.equal(u.lv,15);assert.equal(u.hp,Math.round(base.max*traits(id).hp));assert.equal(u.power,base.power*traits(id).power);
  assert.equal(D.describe(b,slot).label,D.powers[schools[i]][1]);
  assert.equal(D.describe(b,slot).label,D.describe(b,2).label);
  assert.equal(D.link(L,u,{id:0}),D.link(L,{id:schools[i]},{id:0}));
  assert.equal(b.links[0],D.link(L,u,{id:0}));
  assert.equal(trial.ids[0],schools[i]);
  u.energy=4;u.hp=Math.ceil(u.max*.4);
  b.plan=[guard,guard];
  const orders=[guard,guard];
  orders[slot]={kind:'ultimate',to:2};
  const hit=D.turn(L,b,orders).find(e=>e.i===slot);
  assert.equal(hit.title,row.ult);assert(hit.hit>0);
  if(i===0)assert(hit.heal>0);
  if(i===1)assert.equal(u.energy,1);
  if(i===2)assert.equal(u.energy,3);
  if(i===3)assert(foe.chilled);
  if(i===4)assert(u.warded)
 }
 assert.equal(JSON.stringify(s),record)
}
// A charged bolt splashes a shielded lion. Only a direct hit can break the
// gate ward. A separate direct hit must still consume it.
{
 const b=D.start(L,s,[148,149],trials[4],'rain');
 const [falcon,,lion]=b.units;falcon.energy=0;lion.warded=true;
 b.plan=[guard,guard];
 const bolt=D.turn(L,b,[{kind:'attack',to:3},guard]).find(e=>e.i===0);
 assert(bolt.hit&&bolt.splash);assert.equal(falcon.energy,3);
 assert(lion.intact&&lion.warded);
 b.plan=[{kind:'attack',to:1},{kind:'attack',to:1}];
 const strike=D.turn(L,b,[{kind:'ultimate',to:2},{kind:'attack',to:3}]).find(e=>e.i===0);
 assert(strike.hit&&!lion.intact&&!lion.warded)
}
// The draft must use roster portraits and moves on both sides and allow
// either of two guardians to take the lead, without changing the save.
{
 let html;
 const panel={scrollTop:0};
 const env=vm.createContext({Doubles:D,matchMedia:()=>({matches:true}),document:{querySelector:()=>panel}});
 vm.runInContext(fs.readFileSync(require.resolve('../src/doublesUI.js'),'utf8'),env);
 const controller=env.createDoublesUI({L,T:{},state:()=>s,traits,
  img:id=>'#'+id+'#',rows:(xs,fn)=>xs.map(fn).join(''),
  btn:(cmd,body)=>'['+cmd+']'+body,strong:()=>'',
  sheet:(_a,_b,_c,body)=>{html=body}});
 const start=JSON.stringify(s);
 controller.boss({...trials[3],ally:2});
 assert(html.includes('#150#'));assert(html.includes('#0#'));
 assert(html.includes('已结契的神兽'));
 assert(!html.includes('助阵'));
 for(let i=147;i<=151;i++)assert(html.includes('[pairPick:'+i+']#'+i+'#'));
 controller.command('pairPick:148');
 controller.command('pairPick:151');
 assert.match(html,/pairSlot:0\]<em>1<\/em>#148#.*pairSlot:1\]<em>2<\/em>#151#/);
 controller.command('pairPick:151');
 assert.match(html,/pairSlot:0\]<em>1<\/em>#151#.*pairSlot:1\]<em>2<\/em>#148#/);
 assert.equal(JSON.stringify(s),start)
}
// Matched comparisons cover both slots, all 26 opponents, 20 off-school
// partners, all weather types and ordinary families. First isolate the
// effect of species and role, then apply actual individual traits.
const opponents=[...L.departments.map(d=>d.id),...trials];
for(const useTraits of [false,true]){
 const casts=new Set(),rivalCasts=new Set();
 function win(a,b,target,weather){
  const battle=D.start(L,s,[a,b],target,weather,useTraits?traits:undefined);
  while(!battle.outcome){
   const events=D.turn(L,battle,D.plan(L,battle));
   assert(events.length);
   for(const ev of events)if(ev.kind==='ultimate'){
    const unit=battle.units[ev.i];
    if(unit.legend!=null)(ev.i<2?casts:rivalCasts).add(unit.legend)
   }
   for(const u of battle.units){
    assert(u.hp>=0&&u.hp<=u.max);
    assert(u.energy>=0&&u.energy<=4)
   }
  }
  return +(battle.outcome==='win')
 }
 let guardianWins=0,ordinaryWins=0;
 const summaries=[];
 for(const [i,dept] of schools.entries()){
  let n=0,w=0,base=0;
  for(const [j,target] of opponents.entries())for(let d=0;d<21;d++)if(d!==dept){
   const other=d+21*((j+d)%7);
   const normal=dept+21*((3*j+d)%7);
   // New random individuals and a reproducible season for each comparison.
   s.seed=1+i*546+j*21+d;s.clock=s.seed%126;
   delete s.cycles;
   if(target.legend<4)Y.shift(s,Y.wait(s,target.legend));
   const weather=useTraits?Y.now(s).weather:Y.weathers[(j+2*d+i)%5];
   for(const lead of [true,false]){
    const test=id=>lead?win(id,other,target,weather):win(other,id,target,weather);
    w+=test(147+i);base+=test(normal);n++
   }
  }
  guardianWins+=w;ordinaryWins+=base;
  assert.equal(n,1040);
  assert(w>.23*n&&w<.65*n);
  assert(Math.abs(w-base)<.15*n);
  summaries.push(L.book[147+i].names[2]+' '+w+'/'+base)
 }
 assert.equal(casts.size,5);assert.equal(rivalCasts.size,5);
 assert(Math.abs(guardianWins-ordinaryWins)<.06*5200);
 console.log('神兽双打 10400 场，'+(useTraits?'计入个体差异':'使用基础属性')+'。神兽与同系普通伙伴各 5200 场，分别获胜 '+guardianWins+'、'+ordinaryWins+' 场。');
 console.log('各 1040 场的胜场对照　'+summaries.join('　')+'。')
 if(useTraits){
  const results=[];
  for(let a=147;a<152;a++)for(let b=a+1;b<152;b++){
   let wins=0;
   for(const target of opponents)for(const w of Y.weathers){
    wins+=win(a,b,target,w)+win(b,a,target,w)
   }
   assert(wins>65&&wins<195,'Unbalanced pair '+[a,b]);
   results.push(wins)
  }
  assert.equal(results.length,10);
  console.log('10 种双神兽组合各 260 场，最少获胜 '+Math.min(...results)+' 场，最多 '+Math.max(...results)+' 场。')
 }
}
