'use strict';
const assert=require('node:assert/strict');
const T=require('../campus/three.js'),createPublicArt=require('../campus/publicArt.js');
const sports=require('../src/sportsTrails.js');
const grid=require('node:zlib').gunzipSync(require('node:fs').readFileSync(require.resolve('../campus/paths.bin')));
const free=(x,z)=>grid[Math.floor((z+910)*2)*3800+Math.floor((x+940)*2)];
function height(x,z){
 const b=free(x,z);return 1.65+(b===2?.2:b===1?.05:b*.01)
}
const canvases=[],texts=[];
global.document={
 createElement(type){
  assert.equal(type,'canvas');
  const context=new Proxy({fillText(str,...p){
   assert.ok(p.every(Number.isFinite));
   if(this.fillStyle!=='#fff3daab')texts.push(str)
  }},{get:(ctx,k)=>ctx[k]||(()=>{})});
  const c={getContext:()=>context};
  canvases.push(c);return c
 }
};
const scene=new T.Scene(),art=createPublicArt(T,scene,height,free);
assert.equal(art.sites.length,13);
const catalog=createPublicArt.catalog;
const site=id=>art.sites.find(p=>p.id===id);
assert.ok(site(0).tz<-137&&site(0).tz>-145&&Math.abs(site(0).tx-520)<15&&site(0).z>site(0).tz);
assert.ok(site(8).tx>590&&site(8).x<site(8).tx);
assert.ok(site(9).tx<-360&&site(9).x>site(9).tx);
assert.ok(site(3).tz>site(10).tz&&site(14).tz>site(3).tz);
assert.ok(site(6).tz>site(5).tz&&site(6).z>site(6).tz&&site(5).x>site(5).tx);
assert.ok(site(16).x<site(16).tx&&site(16).z>site(16).tz);
assert.ok(!art.blocked(234.6,-524)&&!art.blocked(-365,107)&&!art.blocked(-130.91,343.5));
assert.deepEqual(require('../src/league.js').photoKeys.slice(0,13),catalog.map(([i])=>'photo'+i));
assert.ok(art.sites.every(p=>p.detail&&p.name));

assert.equal(canvases.length,0);
const gallery=scene.children[0];
assert.equal(gallery.children.length,0);
for(const {id,name,x,z,tx,tz} of art.sites){
 const d=Math.hypot(tx-x,tz-z),u=(x-tx)/d,v=(z-tz)/d;
 for(let L=0;L<4.51;L+=.15)for(const W of [-.13,0,.13]){
  const X=x+L*u+W*v,Z=z+L*v-W*u;
  assert.ok(free(X,Z),name);
  assert.ok(!art.blocked(X,Z),name);
 }
 art.update(x,z,false);
 if(name.includes('五十年')){
  assert.ok(!art.blocked(tx,tz));continue
 }
 assert.ok(free(tx,tz)&&art.blocked(tx,tz),name);
 const item=gallery.getObjectByName(name);
 assert.ok(item.visible);
 if(id===14){
  item.updateMatrixWorld(true);
  const top=new T.Box3().setFromObject(item.children[0]).max.y;
  for(const dx of [-5,-3,0,3,5]){
   assert.ok(Math.abs(top-art.deck(tx+dx,tz))<1e-6);
   assert.ok(top>height(tx+dx,tz)-1.65)
  }
  assert.equal(art.deck(tx+5.2,tz),null)
 }else assert.ok(Math.abs(item.position.y-height(tx,tz)+1.65)<1e-6);
 assert.ok(Math.abs(Math.sin(item.rotation.y)-u)<1e-6);
 const box=new T.Box3().setFromObject(item);
 assert.ok(box.max.y-box.min.y>1.1&&box.min.y<=item.position.y+.01,name);
 art.update(x,z,true);assert.ok(!item.visible)
}
assert.equal(gallery.children.length,11);
const allocated=canvases.length;assert.ok(allocated>=21);
assert.ok(canvases.reduce((sum,c)=>sum+c.width*c.height,0)<13e6);
const text=texts.join('');
for(const words of ['无体育不清华','行 健','自强不息','獨立之精神','西山蒼蒼','清華世紀鼎','悟','近春園遺址','海寧王靜安先生紀念碑','清芬挺秀'])assert.ok(text.includes(words),words);
let meshes=0,triangles=0;
gallery.traverse(o=>{
 if(o.isMesh){
  const geo=o.geometry;
  meshes++;triangles+=(geo.index?.count||geo.attributes.position.count)*(o.isInstancedMesh?o.count:1)/3;
  assert.ok(geo.attributes.position.array.every(Number.isFinite));
  assert.ok(o.matrixWorld.elements.every(Number.isFinite))
 }
});
assert.ok(meshes<=76&&triangles<21000);
for(const {id,x,z,tx,tz} of sports.sites){
 const w=id==='zijing'?4:1;
 for(let n=0;n<=250;n++)for(let s=-w;s<=w;s++){
  assert.ok(!art.blocked(x+(tx-x)*n/250+s,z+(tz-z)*n/250),id)
 }
}
for(const s of art.sites)art.update(s.x,s.z,false);
assert.equal(canvases.length,allocated);
art.update(0,1000,false);
assert.ok(gallery.children.every(o=>!o.visible));
console.log('校园景物通过。13 个视点、11 处实体、相机净空、铭文、体育路线与近景加载',meshes,'个绘制批次，',triangles,'个三角面。');
