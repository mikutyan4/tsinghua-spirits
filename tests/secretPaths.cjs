'use strict';
const assert=require('node:assert/strict');
const {quests}=require('../src/expeditions.js');
const {blink}=require('../src/fieldSkills.js');
const grid=require('node:zlib').gunzipSync(require('node:fs').readFileSync(require.resolve('../campus/paths.bin')));
const width=3800;
const index=(x,z)=>Math.floor((x+940)*2)+width*Math.floor((z+910)*2);
const cell=(x,z)=>grid[index(x,z)];

// Flood the original half-metre raster from the Second Gate. Use only
// cardinal steps so isolated courtyards and diagonal squeezes cannot pass.
const seen=new Uint8Array(grid.length);
let edge=[index(-148,493)];
assert.ok(grid[edge[0]]);
seen[edge[0]]=1;
while(edge.length){
 const next=[];
 function add(i){
  if(grid[i]&&!seen[i]){seen[i]=1;next.push(i)}
 }
 for(const i of edge){
  if(i%width)add(i-1);
  if(i%width!==width-1)add(i+1);
  add(i-width);add(i+width)
 }
 edge=next
}

// Check the whole lane between consecutive gates, including the approach.
// The two sports tracks need room to steer around the centre line at speed.
function lane(q,[x,z],[tx,tz]){
 const d=Math.hypot(tx-x,tz-z),dx=(tx-x)/d,dz=(tz-z)/d;
 assert.ok(d>q.radius,q.title);
 for(let i=0;i<=Math.ceil(d*10);i++){
  const t=Math.min(i/10,d);
  for(let w=-q.radius;w<=q.radius;w+=.25){
   const u=x+t*dx-w*dz,v=z+t*dz+w*dx;
   assert.ok(cell(u,v),q.title+' 赛道障碍 '+[u,v])
  }
 }
}

// Air/water routes have their own mesh tests. The law mission can be
// completed at any encounter and has no fixed location.
const walks=quests.filter(q=>q.id==null&&q.key!==18);
assert.equal(walks.length,18);
for(const q of walks){
 for(const [x,z] of [q.from,...q.points]){
  assert.ok(seen[index(x,z)],q.title+' 无法步行抵达 '+[x,z])
 }
 if(q.kind==='gate'&&q.key!==15)
  q.points.forEach((p,i)=>lane(q,i?q.points[i-1]:q.from,p))
}
assert.equal(cell(...quests[14].points[0]),1,'生命系的种子需要草地');
const math=quests[15],[x,z]=math.from,[[tx,tz]]=math.points;
const [u,v]=blink(x,z,Math.atan2(tx-x,z-tz),cell);
assert.ok(Math.hypot(u-x,v-z)>=20&&Math.hypot(tx-u,tz-v)<=math.radius,math.title);
console.log('探索手记地面路线通过。18 处固定任务，含 4 条穿门路线、绿地疗愈和向量闪现。');
