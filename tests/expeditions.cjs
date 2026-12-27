'use strict';
const assert=require('node:assert/strict');
const X=require('../src/expeditions.js'),L=require('../src/league.js');
const E=require('../src/ecology.js'),sites=require('../src/secretSites.js');
const fresh=()=>L.start(0),empty=()=>X.quests.map(()=>0);
const copy=s=>JSON.parse(JSON.stringify(s));
function reload(s){
 const v=L.upgrade(copy(s));
 assert(X.valid(s)&&L.valid(s));assert.deepEqual(v,s);
 return v
}
function reject(s,key,action){
 const before=copy(s);
 assert(!X.event(s,key,action),'unexpected progress on '+key+' '+JSON.stringify(action));
 assert.deepEqual(s,before)
}
function invalid(s){
 assert.equal(X.valid(s),false);assert.equal(L.valid(s),false);assert.equal(L.upgrade(s),null)
}

// Journal slots are persisted by index, independent of the order on screen.
assert.equal(X.quests.length,23);
assert.deepEqual(X.quests.map(q=>q.key),X.quests.map((_,i)=>i));
assert.equal(new Set(X.quests.map(q=>q.dept)).size,21);
assert.equal(new Set(X.quests.map(q=>q.title)).size,23);
assert.deepEqual(X.quests.map(q=>q.total),[2,1,1,1,1,3,2,1,3,1,1,2,1,1,1,1,1,3,1,1,1,1,1]);
assert.deepEqual(X.rare.map(q=>q.id).sort((a,b)=>a-b),E.specialIds);
assert.deepEqual(E.specialIds.map(id=>X.byId(id).key),[1,21,10,22]);
assert.equal(X.byId(22),undefined);
for(const q of X.quests)assert(q.title&&q.place&&q.hint&&q.ending&&q.action);

// Old V7 files may already own all four species. Keep them and let the
// player find the four journal entries independently, without retroactive XP.
{
 const s=fresh();
 for(const id of E.specialIds)s.xp[id]=700;
 s.buddy=55;s.party.push(73);s.anchor=[10,15,Math.PI];s.verses=17;
 delete s.traces;delete s.tracking;
 assert.equal(X.count(reload(s)),0);
 const old={...copy(s),version:6};
 old.xp.length=old.health.length=147;delete old.visits;delete old.seed;
 const before=copy(old),migrated=L.upgrade(old);
 assert.deepEqual(old,before);assert.equal(migrated.version,9);
 assert.deepEqual(migrated.xp,s.xp);assert.deepEqual(migrated.party,s.party);
 assert.equal(X.count(migrated),0);reload(migrated);
 const legacy=L.upgrade({version:1,starter:0,party:[0],xp:s.xp.slice(0,21),
  badges:[],leaves:[],credits:0,wins:0,champ:false,where:22,perk:[0,0,0]});
 assert(L.valid(legacy));assert.equal(X.count(legacy),0);
}
{
 const s=fresh();
 for(const tracking of [-1,23,1.5,'0',null,true,Infinity,{}])invalid({...s,tracking});
 for(const traces of [true,{},null,'',[],empty().slice(1),[...empty(),0]])invalid({...s,traces});
 for(const q of X.quests){
  for(const v of [q.total+1,-1,.5,'1',true,null,NaN]){
   const traces=empty();traces[q.key]=v;invalid({...s,traces})
  }
  const traces=empty();traces[q.key]=1;
  if(!X.unlocked(s,q))invalid({...s,traces});
  if(q.id!=null){
   const v=copy(s);v.xp[q.dept]=0;invalid({...v,traces})
  }
 }
 assert.equal(X.count(reload({...s,traces:empty()})),0);
 reload({...s,tracking:0});
 reject(s,-1,{});reject(s,23,{})
}

// Exercise the same public battle entry as the game. A hint or a nearby
// keyboard shortcut cannot replace the actual position and movement mode.
for(const site of sites){
 const {id,dept,x,y,z,from,radius,roofY}=site,q=X.byId(id),s=fresh();
 const base={id,dept,x,y,z};
 function denied(p){
  assert(!X.canMeet(s,id,p),site.label+' '+JSON.stringify(p));
  assert.equal(L.duel(s,'wild',id,undefined,p),undefined)
 }
 assert.equal(E.locate(id,0,s.seed),undefined);
 assert.equal(X.unlocked(s,q),false);denied(base);
 // A different family in reserve is sufficient.
 s.xp[dept+21]=0;
 assert(X.unlocked(s,q));assert(X.canMeet(s,id,base));
 assert(!X.canMeet(s,22,base));
 assert.equal(L.duel(s,'student',id),undefined);
 assert.equal(L.duel(s,'wild',id,base),undefined);
 denied(undefined);denied(null);denied({});
 for(const change of [
  {id:22},{dept:dept===1?10:1},{x:from[0],z:from[1]},{x:-148,z:493},{y:.05},
  {x:x+radius+.01},{z:z-radius-.01},{x:x+radius*.75,z:z+radius*.75},
  {x:NaN},{y:Infinity},{z:String(z)},{y:y+(dept===1?5.01:.25)}
 ])denied({...base,...change});
 if(dept===1){denied({...base,y:roofY});denied({...base,y:roofY-.1})}
 else denied({...base,y:y-.25});
 assert(X.canMeet(s,id,{...base,x:x+radius-.01,y:y+(dept===1?4.9:.23)}));
 assert(L.duel(s,'wild',23).canInvite);
 assert(L.duel(s,'wild',id,undefined,base).canInvite);
 reject(s,q.key,{kind:'won',id}); // No seal or pre-existing copy.
 const counter=L.departments.find(b=>L.factor(b.id,id)===2).id;
 s.party=[counter];s.xp[counter]=1400;
 const b=L.duel(s,'wild',id,undefined,base);
 while(!b.outcome&&L.inviteOdds(b)<100&&b.round<9)L.turn(b,'spare');
 assert.equal(L.inviteOdds(b),100);L.turn(b,'invite',undefined,()=>.99);
 assert(L.sign(s,b,-1));assert(L.settle(s,b).recruit);
 assert.equal(X.step(s,q),0);
 reject(s,q.key,{kind:'won',id:22});reject(s,q.key,{kind:'lost',id});
 const win={kind:'won',id},v=reload(s);
 assert(X.event(v,q.key,win).final);
 assert.equal(v.balance,s.balance+2);assert.equal(v.credits,s.credits+1);
 reject(reload(v),q.key,win);
 assert.equal(L.duel(v,'wild',id,undefined,base).canInvite,false)
}

// One valid action and several near misses per department. For abilities
// sampled on every frame, vary the active mode, time or height directly.
const actions={
 0:[{kind:'walk',mode:0},{mode:5},{riding:true},{kind:'warp'}],
 2:[{kind:'answer',mult:2},{mult:1},{mult:0},{kind:'walk'}],
 3:[{kind:'recall',distance:40},{distance:39.99},{kind:'blink'}],
 4:[{kind:'bill',dish:0,saving:1},{dish:1},{saving:0},{kind:'menu'}],
 5:[{kind:'walk',mode:5},{mode:0},{riding:true},{kind:'warp'}],
 6:[{kind:'walk',mode:6},{mode:5},{riding:true},{kind:'warp'}],
 7:[{kind:'walk',mode:7},{mode:6}],
 8:[{kind:'walk',portable:true,riding:true},{portable:false},{kind:'warp'}],
 9:[{kind:'crossed'},{kind:'build'},{kind:'walk'}],
 11:[{kind:'walk',mode:11},{mode:6}],
 12:[{kind:'weather',dusk:true,mist:true},{dusk:false},{mist:false},{kind:'walk'}],
 13:[{kind:'burst'},{kind:'walk'}],
 14:[{kind:'bloom',grass:true},{grass:false},{kind:'walk'}],
 15:[{kind:'blink',distance:22},{distance:19.99},{kind:'walk'}],
 16:[{kind:'walk',mode:16,air:4},{mode:17},{air:3.99}],
 17:[{kind:'walk',mode:17,speed:18},{riding:true},{mode:16},{speed:17.99},{kind:'warp'}],
 18:[{kind:'won',law:true},{kind:'lost'},{law:false}],
 19:[{kind:'press'},{kind:'photo'}],
 20:[{kind:'verse',verse:3},{verse:2},{kind:'walk'}]
};
let s=fresh();
s.xp.fill(0,0,L.ordinary);s.clock=12;
const startBalance=s.balance,startCredits=s.credits;
for(const q of X.quests){
 const k=q.key;
 const [correct,...wrong]=q.id!=null?[{kind:'won',id:q.id},{id:22},{kind:'lost'}]:actions[k];
 s.tracking=k;
 for(let n=0;n<q.total;n++){
  const p=X.point(s,q),{x,z,tx,tz}=p;
  assert.equal(X.step(s,q),n);assert(!X.done(s,q));
  if(q.id==null)assert.deepEqual([x,z],q.points[n].slice(0,2));
  else assert.equal(p.id,q.id);
  const a={...correct,x,z};
  if(tx!=null){
   a.yaw=Math.atan2(tx-x,z-tz);
   assert(X.facing(p,x,z,a.yaw+2*Math.PI));
   reject(s,k,{...a,yaw:a.yaw+Math.PI})
  }
  if(n===0){
   const locked=L.start(q.dept===0?2:0);locked.clock=s.clock;
   assert(!X.unlocked(locked,q));reject(locked,k,a)
  }
  for(const change of wrong)reject(s,k,{...a,...change});
  if(q.id==null&&k!==9&&k!==18)reject(s,k,{...a,x:x+q.radius+1});
  if(k===7){s.clock=11;reject(s,k,a);s.clock=12}
  if(n+1<q.total){
   const [u,v]=q.points[n+1];
   reject(s,k,{...a,x:u,z:v})
  }
  const final=n+1===q.total;
  const result=X.event(s,k,a);
  assert.equal(result.q,q);assert.equal(result.final,final);
  assert.equal(X.step(s,q),n+1);assert.equal(X.done(s,q),final);
  assert.equal(s.tracking,final?undefined:k);
  assert.equal(X.count(s),k+Number(final));
  assert.equal(s.balance,startBalance+2*X.count(s));
  assert.equal(s.credits,startCredits+X.count(s));
  s=reload(s);reject(s,k,a)
 }
}
assert.equal(X.count(s),23);
assert.equal(s.balance,startBalance+46);assert.equal(s.credits,startCredits+23);
assert.equal(s.clock,12);assert.equal(s.wins,0);
{
 // Discoveries are also possible in passing, without dropping another lead.
 const v=fresh();v.xp[42+14]=0;v.tracking=0;v.balance=99999999;v.credits=100000000;
 const {x,z}=X.point(v,X.quests[14]);
 assert(X.event(v,14,{kind:'bloom',grass:true,x,z}).final);
 assert.equal(v.tracking,0);assert.equal(v.balance,1e8);assert.equal(v.credits,1e8);
 reload(v)
}
console.log('探索手记通过。23 条线索、21 系动作与失误、4 处限定招募、跨存档进度、首胜奖励与重复提交。');
