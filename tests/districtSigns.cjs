'use strict';
const assert=require('node:assert/strict'),T=require('../campus/three.js');
const {districtEntries,createDistrictSigns,districtPaving}=require('../campus/districtSigns.js');
const fs=require('node:fs'),unzip=require('node:zlib').gunzipSync;
const grid=unzip(fs.readFileSync(require.resolve('../campus/paths.bin')));
const open=(x,z)=>grid[Math.floor((z+910)*2)*3800+Math.floor((x+940)*2)]>0;
const titles=[];
global.document={createElement:()=>({getContext:()=>new Proxy({
 fillText(t,x,y){assert.ok(Number.isFinite(x+y));titles.push(t)}
},{get:(ctx,k)=>ctx[k]||(()=>{})})})};
const scene=new T.Scene();
const signs=createDistrictSigns(T,scene,()=>1.73);
assert.equal(scene.children.length,6);
assert.ok(!scene.children.some(c=>c.children.length||c.visible));
for(const [name,x,z,a,width,depth,reach] of districtEntries){
 const near=scene.getObjectByName(name);
 const small=name.includes('导向柱')||name==='静音区';
 const s=Math.sin(a),c=Math.cos(a);
 assert.equal(signs.blocked(x,z),small);
 assert.equal(open(x,z),small);
 if(!small){
  for(let d=.5;d<reach;d+=.25)assert.equal(districtPaving(x+d*s,z+d*c),.211);
  assert.equal(districtPaving(x+s*(reach+.05),z+c*(reach+.05)),null);
  assert.equal(districtPaving(x+s+c*width,z+c-s*width),null)
 }else assert.equal(districtPaving(x,z),null);
 for(let r=2;r<=6;r+=.5){
  assert.ok(open(x+r*s,z+r*c),name+' approach');
  assert.ok(!signs.blocked(x+r*s,z+r*c),name+' blocked')
 }
 signs.update(x+6*s,z+6*c,false,'high');
 assert.ok(near.visible);
 assert.ok(near.children.length<=3);
 near.updateMatrixWorld(true);
 // Both oblique and head-on, the title should be visible from eye height.
 const label=near.children.find(n=>!n.isInstancedMesh);
 const target=label.getWorldPosition(new T.Vector3());
 for(const angle of [-.27,0,.27]){
  const range=small?3:10;
  const eye=new T.Vector3(x+range*Math.sin(a+angle),1.73,z+range*Math.cos(a+angle));
  const ray=new T.Raycaster(eye,target.clone().sub(eye).normalize());
  const hits=ray.intersectObject(near,true);
  assert.ok(hits.length&&hits[0].object===label,name+' occluded at '+angle)
 }
 for(const node of near.children){
  assert.ok(node.isMesh);
  if(node.isInstancedMesh){
   assert.ok(Array.from(node.instanceMatrix.array).every(Number.isFinite));
   if(node.geometry.type==='CylinderGeometry'&&!small){
    const m=new T.Matrix4();
    node.getMatrixAt(0,m);m.premultiply(near.matrixWorld);
    assert.ok(signs.blocked(m.elements[12],m.elements[14]),name+' post must block');
   }
  }
 }
 const count=near.children.length;
 signs.update(x,z,true,'high');assert.ok(!near.visible);
 signs.update(x,z,false,'low');assert.equal(near.children.length,count);
 signs.update(-540,550,false,'high');assert.ok(!near.visible)
}
const painted=titles.filter((_,i)=>!i||titles[i]!==titles[i-1]).join('');
for(const text of ['Z4-Z7','Z8-Z13','Z14-Z17','静音区','请保持安静','玉树园','芝兰园','丁香园','听涛园'])assert.ok(painted.includes(text),text);
console.log('District signs: all six sightlines, names, post collisions and doorway approaches OK');
