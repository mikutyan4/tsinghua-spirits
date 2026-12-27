'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const T=require('../campus/three.js'),Y=require('../src/yearWheel.js');
const L=require('../src/league.js'),E=require('../src/ecology.js');
const Flight=require('../src/campusFlight.js'),Swim=require('../src/campusSwim.js');
const sites=require('../src/secretSites.js');
const [spring,summer,autumn,winter,gate]=Y.visits;
const ground=([x,z])=>({mode:'ground',x,z});
const start=()=>({...L.start(0),seed:114});
function reload(s){
 const parsed=JSON.parse(JSON.stringify(s));
 assert(Y.valid(parsed)&&L.valid(parsed));assert.deepEqual(L.upgrade(parsed),parsed);
 return parsed
}
function broken(extra){
 const s={...start(),...extra};
 assert(!Y.valid(s));assert(!L.valid(s));assert.equal(L.upgrade(s),null)
}
// 504 periods cover both the 126-slot encounter calendar and 56-slot year.
const guestSpots=new Map(),visitors=Y.weathers.map(()=>new Set());
assert.equal(Y.visits.length,5);
assert.deepEqual(Y.omen.map(i=>Y.weathers[i]),['rain','storm','sunny','snow']);
for(const seed of [1,42,99,2147483646]){
 const s={...start(),seed};
 for(let t=0;t<504;t++){
  const a=Y.now(s),g=Y.guest(s),p=t%7;
  assert.equal(Y.stamp(s),t);assert.equal(s.clock,t%126);
  assert.equal(a.period,p);assert.equal(a.idx,Math.floor(t/14)%4);
  assert.equal(a.night,p===6);assert.equal(a.dusk,p===5);
  assert.equal(a.weather,Y.weathers[a.w]);assert.equal(a.open,Y.omen[a.idx]===a.w);
  assert.equal(g.tick,t);assert.equal(g.w,a.w);assert.equal(g.mode,'ground');
  assert(!E.exclusive(g.id)&&g.id>=21&&g.id<L.count);
  if(guestSpots.has(g.w))assert.deepEqual([g.x,g.z],guestSpots.get(g.w));
  else guestSpots.set(g.w,[g.x,g.z]);
  visitors[g.w].add(g.id);
  for(let i=0;i<4;i++){
   assert.equal(Y.available(s,i),a.idx===i&&a.open);
   const wait=Y.wait(s,i),next={...s};
   assert(Number.isInteger(wait)&&wait>=0&&wait<56);
   for(let n=0;n<wait;n++){
    const earlier=Y.now(s,n);assert(!(earlier.idx===i&&earlier.open))
   }
   Y.shift(next,wait);
   assert.deepEqual(Y.now(next),Y.now(s,wait));
   const preview=Y.guest(s,wait);
   assert.deepEqual(Y.guest(next),preview);
   // The seven-period forecast and visitor encounter must roll the same
   // individual, including when their calendar crosses a 126-slot boundary.
   const actual=L.individuals.candidate(next,preview.id,60);
   const shown=L.individuals.candidate({...s,cycles:0,clock:preview.tick},preview.id,60);
   assert.equal(actual.roll,shown.roll);assert.equal(actual.tick,shown.tick);
   assert(Y.available(next,i))
  }
  const tomorrow=Y.now(s,1);
  Y.shift(s,1);assert.deepEqual(Y.now(s),tomorrow)
 }
}
assert.equal(guestSpots.size,5);
for(const ids of visitors){
 assert.equal(ids.size,6);
 for(const id of ids)assert(L.duel(start(),'wild',id))
}
assert.equal(new Set(visitors.flatMap(ids=>[...ids])).size,30);
for(const n of [-1,.5,127,NaN,Infinity,'1']){
 const original=start(),s={...original};Y.shift(s,n);assert.deepEqual(s,original)
}
// Restore a legacy v7 save, validate each intermediate leaf and relic, then
// test that an imported save cannot grant the last guardian before the gate.
let s=reload(start());
const credits=s.credits,balance=s.balance;
assert(!Y.available(s,4));assert(!Y.grant(s,4));assert(!Y.grant(s,2));
for(const i of [1,3,0,2,4]){
 if(i!==4){
  assert(!Y.available(s,4));assert(!Y.grant(s,4));
  Y.shift(s,Y.wait(s,i))
 }
 assert(Y.available(s,i));
 const q=Y.visits[i],here={mode:q.mode||'ground',x:q.x,y:q.y,z:q.z};
 if(i===2){
  assert(!Y.near(s,i,here));
  for(let j=0;j<3;j++){
   assert(!Y.grant(s,2));
   const leaf=ground(autumn.leaves[j]),later={...s};
   Y.shift(later,14);
   assert(!Y.gather(later,leaf));
   assert(!Y.gather(s,ground(autumn.leaves[(j+1)%3])));
   assert(!Y.gather(s,{...leaf,mode:'sky'}));assert(Y.gather(s,leaf));
   assert(!Y.gather(s,leaf));assert.equal(s.ginkgo,j+1);
   s=reload(s)
  }
  assert(!Y.gather(s,here))
 }
 assert(Y.near(s,i,here));
 assert(!Y.near(s,i,{...here,mode:q.mode?'ground':'swim'}));
 assert(!Y.near(s,i,{...here,z:q.z+q.r+.05}));
 if(q.mode)assert(!Y.near(s,i,{...here,y:q.y+(q.mode==='swim'?.3:5.1)}));
 if(i!==4){
  const later={...s};Y.shift(later,14);assert(!Y.near(later,i,here))
 }
 assert(Y.grant(s,i));assert(Y.owns(s,i));s.guardian=i;
 const after=reload(s);assert(!Y.grant(s,i));assert.deepEqual(s,after);s=after
}
assert.equal(s.relics,31);assert.equal(s.balance,balance+40);assert.equal(s.credits,credits+20);
for(const field of ['cycles','relics','ginkgo','guardian']){
 for(const v of [-1,.5,true,null,'1',{},NaN])broken({[field]:v})
}
for(const extra of [{cycles:1e7},{ginkgo:4},{relics:4,ginkgo:2},{guardian:1,relics:1},{guardian:4,relics:15,ginkgo:3}])broken(extra);
for(let i=16;i<31;i++)broken({relics:i,ginkgo:3});
const capped={...start(),credits:1e8,balance:1e8};
Y.shift(capped,Y.wait(capped,0));assert(Y.grant(capped,0));
assert.equal(capped.credits,1e8);assert.equal(capped.balance,1e8);

// Decode the real half-metre paths, roof triangles and tree envelopes.
// createPond extracts rivers by triangle material. Only walkable paths,
// bridges and water are involved in these approaches, so omit textures.
const bin=name=>require('node:zlib').gunzipSync(fs.readFileSync(require.resolve('../campus/'+name+'.bin')));
const campus=bin('campus'),grid=bin('paths'),trees=bin('forest');
const scene=new T.Scene(),ctx={};
for(const file of ['bridges','pond','sundial']){
 vm.runInNewContext(fs.readFileSync(require.resolve('../campus/'+file+'.js'),'utf8'),ctx)
}
const spans=ctx.createBridges(T,scene);
for(let n=campus.readUInt32LE(0),offset=4;n>0;n--){
 const nv=campus.readUInt32LE(offset),ni=campus.readUInt32LE(offset+4),kind=campus.readUInt32LE(offset+8);
 offset+=12;
 const g=new T.BufferGeometry(),start=campus.byteOffset+offset;
 const positions=new Float32Array(campus.buffer,start,nv*3),colors=new Uint8Array(campus.buffer,start+nv*12,nv*4);
 g.setAttribute('position',new T.BufferAttribute(positions,3));
 g.setAttribute('mask',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(colors,4),1,3,false));
 offset=(offset+18*nv+3)&~3;
 const Index=nv<65536?Uint16Array:Uint32Array;
 const indices=new Index(campus.buffer,campus.byteOffset+offset,ni);
 offset=(offset+indices.byteLength+3)&~3;
 g.setIndex(new T.BufferAttribute(indices,1));
 if(kind===3)ctx.trimZijingCrossing(kind,g);
 const mesh=new T.Mesh(g);mesh.castShadow=kind>=4;scene.add(mesh)
}
const forest=new Float32Array(trees.buffer,trees.byteOffset,trees.length/4);
const roof=sites.reduce((fn,p)=>sites.approach(p,fn),
 Flight.map(scene,Array.from({length:forest.length/8},(_,i)=>forest.subarray(8*i,8*i+4))));
const free=(x,z)=>grid[Math.floor((z+910)*2)*3800+Math.floor((x+940)*2)]&&!spans.blocked(x,z)&&!ctx.sundialBlocked(x,z);
ctx.createPond(T,scene,{flow:new Uint8Array(4)},{});
const river=Swim.map(scene,free);
// The visitor entry is twelve metres west, including over the strip of
// dry ground south of the Shui Mu pond.
for(const [x,z] of guestSpots.values()){
 for(let n=0;n<=120;n++)assert(free(x-n/10,z),'Blocked visitor approach '+[x-n/10,z])
}
for(const q of [spring,summer]){
 const air=q.mode==='sky',[x,z]=q.start,d=Math.hypot(q.x-x,q.z-z),dx=(q.x-x)/d,dz=(q.z-z)/d;
 const route=start(),i=air?1:0;Y.shift(route,Y.wait(route,i));
 assert(d>2*q.r);assert(!Y.near(route,i,{x,z,y:q.y,mode:q.mode}));
 if(air){
  assert(free(x,z)&&roof(x,z)<6);assert(q.y>=roof(q.x,q.z)+3)
 }else{
  assert.deepEqual(river.nearest(x,z),q.start);
  assert.deepEqual(river.nearest(q.x,q.z),[q.x,q.z]);
  assert(river.shore(x,z)&&river.shore(q.x,q.z))
 }
 for(const fast of [false,true])for(const dt of [1/60,1/24,.1]){
  const hero=air?Flight.start({id:1,x,z,y:.2,free,roof,ground:()=>.2}):Swim.start({id:10,x,z,river});
  if(air)hero.target=q.y;
  const reached=()=>Y.near(route,i,{x:hero.x,z:hero.z,y:hero.y,mode:q.mode});
  for(let t=0;t<12&&!reached();t+=dt){
   if(air)hero.step(dt,dx,dz,0,fast);else hero.step(dt,dx,dz,fast);
   if(air&&hero.speed)assert(hero.y>=roof(hero.x,hero.z)+2);else if(!air)assert(river.has(hero.x,hero.z))
  }
  assert(reached(),q.title+' unreachable');
  for(let t=0;t<.65;t+=dt)hero.step(dt,0,0,0,false);
  assert(reached(),q.title+' insufficient stopping distance');
  if(air){
   assert(hero.toggle());
   for(let t=0;t<10&&!hero.done;t+=dt)hero.step(dt,0,0,0,false);
   assert(hero.done&&free(hero.x,hero.z)&&roof(hero.x,hero.z)<6)
  }else assert(river.shore(hero.x,hero.z))
 }
}
for(const q of [autumn,winter,gate]){
 let [x,z]=q.start;
 for(const [u,v] of [...(q.leaves||[]),[q.x,q.z]]){
  const distance=Math.hypot(u-x,v-z);
  for(let i=0;i<=Math.ceil(5*distance);i++){
   const f=Math.min(i/5/distance,1),a=x+(u-x)*f,b=z+(v-z)*f;
   assert(free(a,b),q.title+' obstacle '+[a,b])
  }
  x=u;z=v
 }
}
assert(spans.height(winter.x,winter.z)!=null,'Snow wolf should be on the river bridge');
console.log('四季传说通过。4 组种子各 504 个时段、30 位天气来客、五枚信物、三片金叶、旧档校验与五条实景路线。');
