'use strict';
const assert=require('node:assert/strict');
const T=require('../campus/three.js');
const {researchSite,researchLocal,onResearchParcel,researchBlocked,researchDeck,createResearchHalls}=require('../campus/researchHalls.js');
const read=name=>require('node:zlib').gunzipSync(require('node:fs').readFileSync(require.resolve('../campus/'+name+'.bin')));
const grid=read('paths'),data=read('campus');
const {x,z,angle}=researchSite,c=Math.cos(angle),s=Math.sin(angle);
const world=(u,v)=>[x+u*c+v*s,z-u*s+v*c];
const cell=(x,z)=>grid[Math.floor((x+940)*2)+3800*Math.floor((z+910)*2)];
const free=(x,z)=>cell(x,z)&&!researchBlocked(x,z);
const scene=new T.Scene(),mat=new T.MeshPhongMaterial();
mat.customProgramCacheKey=()=>'campus';scene.add(new T.Mesh(new T.BoxGeometry(),mat));
const script=[];
global.document={createElement:()=>({getContext:()=>({fillText:char=>script.push(char)})})};
const halls=createResearchHalls(T,scene,{paths:grid.buffer});
const root=scene.getObjectByName('日新路 · 两院与空中连廊');
assert.ok(root&&root.children.length<=15);
assert.ok(root.getObjectByName('李兆基科技大楼')&&root.getObjectByName('信息科学技术大楼')&&root.getObjectByName('FIT'));
assert.ok(script.length>40);
let tris=0;
for(const m of root.children){
 const g=m.geometry;tris+=g.index.count/3;
 for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite));
 if(m.material===mat){
  for(const name of ['color','mask','uv','occ'])assert.equal(g.attributes[name].count,g.attributes.position.count);
  assert.ok(g.index.array.every(i=>i<g.attributes.position.count))
 }
}
assert.ok(tris<70000);
const bounds=new T.Box3().setFromObject(root);
assert.ok(bounds.max.y>=44.4&&bounds.max.y<45);
for(const lat of [0,10,40,50,70,83]){
 const point=world(79.4,lat);
 assert.ok(Math.abs(researchLocal(...point)[0]-79.4)<1e-6);
 assert.ok(Math.abs(researchDeck(...point)-.293)<.001)
}
for(let v=-.8;v<88.3;v+=.145)for(let u=-4;u<=4;u+=.5)assert.ok(free(...world(79.4+u,v)),'blocked lane '+[u,v]);
for(const u of [56,68])assert.ok(!free(...world(u,30)));
assert.ok(!free(...world(150,63))&&free(...world(164,63)));
assert.ok(free(471,865)&&free(390.6,929.7)&&free(223.8,933.1));
for(const [u,v] of [[15,40.2],[170,43.8]])assert.ok(researchDeck(...world(u,v))>.7);
assert.equal(researchDeck(0,0),null);
assert.equal(researchBlocked(0,0),false);
// Compare the parcel guard to every old wall, cap and window fragment.
let cursor=4,removed=0;
for(let i=0;i<data.readUInt32LE(0);i++){
 const nv=data.readUInt32LE(cursor),ni=data.readUInt32LE(cursor+4),id=data.readUInt32LE(cursor+8);
 cursor+=12;
 if(id===12)for(let k=0;k<nv;k++){
  const x=data.readFloatLE(cursor+12*k),z=data.readFloatLE(cursor+12*k+8);
  const flag=onResearchParcel(x,z);
  assert.equal(flag,x>230&&x<530&&z>875&&z<990,'old geometry '+[x,z]);
  if(flag)removed++
 }
 cursor=(cursor+18*nv+3)&~3;
 cursor=(cursor+ni*(nv<65536?2:4)+3)&~3
}
assert.equal(removed,8876);
halls.update(-110,-650,false,'high');assert.ok(root.children.every(m=>!m.visible));
halls.update(370,927,true,'high');assert.ok(root.children.some(m=>m.visible)&&root.children.some(m=>!m.visible));
halls.update(370,927,false,'high');assert.ok(root.children.every(m=>m.visible));
console.log('李兆基与 FIT 通过。穿楼自行车道、庭院、门廊、原楼体替换、分级显示及 '+tris+' 个三角形。');
