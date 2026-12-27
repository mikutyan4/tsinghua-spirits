'use strict';
const assert=require('node:assert/strict'),T=require('../campus/three.js');
const fs=require('node:fs'),unzip=require('node:zlib').gunzipSync;
const {createGongHall,isGongHall,gongHallBlocked,gongHallDeck,gongCoords}=require('../campus/gongHall.js');
const read=n=>unzip(fs.readFileSync(require.resolve('../campus/'+n+'.bin')));
const grid=read('paths'),campus=read('campus'),scene=new T.Scene();
const walkable=(x,z)=>grid[Math.floor((z+910)*2)*3800+Math.floor((x+940)*2)]&&!gongHallBlocked(x,z);
// Copy the real triangle arrays so a future change to campus.bin cannot
// leave a flat office building inside the new tiled roof.
const chunks=[];
let pos=4,old=0;
for(let i=0;i<campus.readUInt32LE(0);i++){
 const count=campus.readUInt32LE(pos),n=campus.readUInt32LE(pos+4),kind=campus.readUInt32LE(pos+8);pos+=12;
 const vertices=new Float32Array(campus.buffer,campus.byteOffset+pos,3*count);pos=(pos+18*count+3)&~3;
 const I=count<65536?Uint16Array:Uint32Array;
 const index=new I(campus.buffer,campus.byteOffset+pos,n);pos=(pos+index.byteLength+3)&~3;
 if(kind!==12||!index.some(k=>isGongHall(vertices[k*3],vertices[k*3+2])))continue;
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(vertices,3));
 geo.setAttribute('mask',new T.BufferAttribute(new Uint8Array(count),1));
 geo.setIndex(new T.BufferAttribute(index,1));
 chunks.push(geo);scene.add(new T.Mesh(geo));old+=index.length
}
assert.equal(chunks.length,3);
const letters=[];
global.document={createElement:()=>({getContext:()=>new Proxy({
 createLinearGradient(){return {addColorStop(){}}},fillText(t,x,y){assert.ok(Number.isFinite(x+y));letters.push(t)}
},{get:(c,p)=>c[p]||(()=>{})})})};
const model=createGongHall(T,scene);
let kept=0;
for(const g of chunks){
 const p=g.attributes.position;
 for(const j of g.index.array)assert.ok(!isGongHall(p.getX(j),p.getZ(j)));
 kept+=g.index.count
}
assert.ok(kept>0&&kept<old/3);
const title=letters.filter((_,i)=>!(i%2)).join('');
for(const phrase of ['清華園','水木清華','檻外山光','窗中雲影','為人民服務'])assert.ok(title.includes(phrase));
const root=scene.getObjectByName('工字厅 · 四进院落');
const detail=root.children[1];
let triangles=0,draws=0;
root.traverse(o=>{
 if(!o.isMesh)return;
 const g=o.geometry;
 assert.ok(g.attributes.position.array.every(Number.isFinite));
 if(o.isInstancedMesh)assert.ok(o.instanceMatrix.array.every(Number.isFinite));
 triangles+=(g.index?.count??g.attributes.position.count)/3*(o.count||1);draws++
});
assert.ok(triangles<81000&&draws<=26);
model.update(-262,340,false,'low');assert.ok(root.visible&&detail.visible);
model.update(-262,340,true,'high');assert.ok(root.visible&&!detail.visible);
model.update(680,-360,false,'low');assert.ok(!root.visible);
const views=require('../src/scenicViews.js').filter(v=>v.name.startsWith('工字厅'));
assert.equal(views.length,2);
for(const {x,z,tx,tz} of views){
 const d=Math.hypot(x-tx,z-tz),ux=(x-tx)/d,uz=(z-tz)/d;
 assert.ok(walkable(x,z));
 const [u,v]=gongCoords(tx,tz);
 assert.ok(v>0?Math.abs(u-1.27)<.3:Math.abs(u-.1)<.5);
}
assert.ok(gongHallBlocked(-262.02,327.99));
assert.ok(gongHallDeck(-261.97,329.37)>gongHallDeck(-261.94,330.1));
assert.ok(gongHallDeck(-269.28,235.55)>.7);
assert.equal(gongHallDeck(-269.7,229.6),null);
console.log('工字厅三处旧楼坯、门额、北廊、台阶、取景点及远景切换通过。',draws,'批，',triangles,'面。');
