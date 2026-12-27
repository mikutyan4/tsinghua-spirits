'use strict';
const assert=require('node:assert/strict');
const {path}=require('../src/fieldRoute.js');
const grid=require('node:zlib').gunzipSync(require('node:fs').readFileSync(require.resolve('../campus/paths.bin')));
const cell=(x,z)=>grid[Math.floor((z+910)*2)*3800+Math.floor((x+940)*2)];
const ground=(x,z)=>.1+x*.001+z*.002;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function check(opts){
 let queries=0;
 const points=path({...opts,ground,free:(u,v)=>{queries++;return opts.free(u,v)}});
 assert.ok(points?.length>=2);
 assert.equal(distance(points[0],opts),0);
 assert.ok(queries<500,'detailed collision queries: '+queries);
 let length=0;
 for(const [i,p] of points.entries()){
  assert.equal(p.y,ground(p.x,p.z));
  if(!i)continue;
  const a=points[i-1],d=distance(a,p);
  assert.ok(d>0&&d<=1.000001);length+=d;
  for(let j=0;j<=40;j++)assert.ok(opts.free(a.x+(p.x-a.x)*j/40,a.z+(p.z-a.z)*j/40));
 }
 assert.ok(length<=15.000001);
 return points
}
const empty={x:0,z:0,target:{x:3,z:4},free:()=>true};
assert.equal(distance(check(empty).at(-1),empty.target),0);
assert.equal(distance(check({...empty,target:{x:60,z:80}}).at(-1),empty),15);
assert.equal(path({...empty,target:empty,ground}),null);
assert.equal(path({...empty,free:(x,z)=>x===0&&z===0,ground}),null);

// A street prop is present in freeGround but not in the open raster.
const prop={x:.1,z:.1,target:{x:14,z:.1},free:(x,z)=>x<4||x>7||z< -3||z>2};
for(const map of [undefined,new Uint8Array(3800*4700).fill(1)]){
 const p=check({...prop,grid:map});
 assert.ok(p.some(a=>Math.abs(a.z)>2));
 assert.ok(distance(p.at(-1),prop.target)<2);
}
// The unmodified raster has no walkable cells here, but a temporary bridge
// has an unobstructed centre line and must take priority.
assert.equal(check({...empty,grid:new Uint8Array(3800*4700),target:{x:18,z:0}}).at(-1).x,15);

// Verify every printed segment, including the gap between trail samples, on
// the actual Qingfen, northern river and Second Gate navigation raster.
for(const [x,z,angle] of [[167,-106,0],[-136,-332,0],[-136,-332,9*Math.PI/50],[42,18,Math.PI/4]]){
 const dx=Math.cos(angle),dz=Math.sin(angle);
 const p=check({x,z,target:{x:x+24*dx,z:z+24*dz},grid,free:cell});
 assert.ok(p.some(a=>Math.abs((a.x-x)*dz-(a.z-z)*dx)>.2));
}
console.log('FieldRoute: campus detours, corner clearance, temporary spans and dynamic obstacles passed.');
