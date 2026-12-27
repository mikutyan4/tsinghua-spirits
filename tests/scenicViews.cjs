'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const T=require('../campus/three.js'),views=require('../src/scenicViews.js');
const paths=require('node:zlib').gunzipSync(fs.readFileSync(require.resolve('../campus/paths.bin')));
const scene=new T.Scene();
// Gate pavement is inserted at runtime. Use its real mesh builder and
// collision tests so the two gate photos cannot land outside the world.
const ctx={document:{createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}};
for(const file of ['inscription','gates']){
 vm.runInNewContext(fs.readFileSync(require.resolve('../campus/'+file+'.js'),'utf8'),ctx)
}
const gates=ctx.createGates(T,scene,{paths:paths.buffer});
const art=require('../campus/publicArt.js')(T,scene,()=>1.7);
const free=(x,z)=>paths[Math.floor((z+910)*2)*3800+Math.floor((x+940)*2)]&&!gates.blocked(x,z)&&!art.blocked(x,z);
assert.equal(views.length,36);
assert.equal(new Set(views.map(v=>v.name)).size,views.length);
for(const {name,x,z,tx,tz,elevation,half,vfov,detail} of views){
 const d=Math.hypot(x-tx,z-tz),u=(x-tx)/d,v=(z-tz)/d;
 assert.ok(d>4&&d<220&&half>0&&half<d&&vfov>=35&&vfov<70,name);
 assert.ok(Math.abs(Math.atan2(elevation-1.65,d))<.5&&detail.length>9,name);
 // Only a short camera arm fits on the canal bridge or inside the
 // narrow lane between dorms 18 and 19. Test real clearances there.
 const reach=name==='玉树园'?.5:name==='校河 · 两岸'?2.1:4.5;
 for(let l=0;l<reach+.01;l+=.15)for(const w of [-.13,0,.13]){
  assert.ok(free(x+u*l+w*v,z+v*l-w*u),name+' 后方 '+l);
 }
}
// Compass checks use the established game convention (+X east, -Z north).
const [west,gate,hall,dome,books,gym,pond,bridge,posters,theatre,music,pool,south]=views;
assert.ok(west.x<west.tx&&west.tx<gate.tx);
assert.ok(gate.z>gate.tz&&hall.tz<gate.tz&&hall.tx>dome.tx);
assert.ok(books.tz<dome.tz&&dome.tz<hall.tz&&dome.z>dome.tz);
assert.ok(gym.tx<gym.x&&bridge.tx<pond.tx&&pond.tz<230.8);
assert.ok(posters.z<music.tz&&music.tx<theatre.tx&&music.tz<theatre.tz);
assert.ok(Math.hypot(pool.tx-548.24,pool.tz-564.35)<1);
assert.ok(pool.z>pool.tz&&pool.z<south.tz&&south.z>south.tz);
console.log(views.length+' 处校园取景、楼宇相对方向和退镜空间通过。');
