'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const T=require('../campus/three.js'),{GardenWorks,createPocketArt}=require('../campus/pocketArt.js');
const scene=new T.Scene(),garden=createPocketArt(T,scene,()=>1.7);
const grid=require('node:zlib').gunzipSync(fs.readFileSync(require.resolve('../campus/paths.bin')));
assert.equal(GardenWorks.length,22);
assert.equal(new Set(GardenWorks.map(([name])=>name)).size,GardenWorks.length);
garden.update(535,-481,false,'low');
assert.equal(scene.children.length,19);
garden.update(0,0,true,'high');
assert.equal(scene.children.length,22);
for(const [name,x,z] of GardenWorks){
 const obj=scene.getObjectByName('校园雕塑 · '+name);
 assert.ok(obj&&obj.visible&&obj.children.length>0,name);
 assert.equal(grid[Math.floor((z+910)*2)*3800+Math.floor((x+940)*2)],1,name);
 assert.ok(garden.blocked(x,z),name);
 assert.ok(!garden.blocked(x+4,z),name);
 const box=new T.Box3().setFromObject(obj);
 assert.ok(box.min.y<=.18&&box.min.y>-.6&&box.max.y>1.4&&box.max.y<8,name);
 for(const m of obj.children){
  for(const k of ['normal','position','color'])assert.ok(m.geometry.attributes[k].array.every(Number.isFinite),name)
 }
}
garden.update(900,350,false,'high');
assert.ok(scene.children.every(o=>!o.visible));
console.log('22 处雕塑的落点、近景网格和碰撞边界通过。')
