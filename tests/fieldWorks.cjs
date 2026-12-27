'use strict';
const T=require('../campus/three.js'),assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs');
const works=require('../src/fieldWorks.js'),swim=require('../src/campusSwim.js');
const read=n=>require('node:zlib').gunzipSync(fs.readFileSync(require.resolve('../campus/'+n+'.bin')));
const data=read('campus'),grid=read('paths'),scene=new T.Scene(),ctx={};
vm.runInNewContext(fs.readFileSync(require.resolve('../campus/bridges.js'),'utf8'),ctx);
for(let i=0,p=4;i<data.readUInt32LE(0);i++){
 const n=data.readUInt32LE(p),size=data.readUInt32LE(p+4),kind=data.readUInt32LE(p+8);
 if(kind>=4)break;
 p+=12;
 const g=new T.BufferGeometry(),off=data.byteOffset+p;
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(data.buffer,off,n*3),3));
 g.setAttribute('mask',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Uint8Array(data.buffer,off+n*12,n*4),4),1,3,false));
 p=(p+18*n+3)&~3;
 const I=n<65536?Uint16Array:Uint32Array;
 g.setIndex(new T.BufferAttribute(new I(data.buffer,data.byteOffset+p,size),1));
 p=(p+size*I.BYTES_PER_ELEMENT+3)&~3;
 ctx.trimZijingCrossing(kind,g);scene.add(new T.Mesh(g))
}
const permanent=ctx.createBridges(T,scene);
const cell=(x,z)=>grid[Math.floor((z+910)*2)*3800+Math.floor((x+940)*2)];
const free=(x,z)=>cell(x,z)&&!permanent.blocked(x,z);
const ground=(x,z)=>permanent.height(x,z)??(cell(x,z)>=3?cell(x,z)*.01:cell(x,z)===2?.2:.05);
const river=swim.map(scene,free),opts={T,scene,free,ground,river};
// Real crossings: south river, north fork, west pond, permanent bridge and Zijing.
const forest=read('forest'),positions=new Float32Array(forest.buffer,forest.byteOffset,forest.length/4);
opts.trees=[];
for(let i=0;i<positions.length;i+=8)opts.trees.push(positions.subarray(i,i+4));
const count=scene.children.length;
for(const [x,z] of [[-150,145],[-136,-332],[-539,315],[-189,137],[18,-780]]){
 const b=works.build({...opts,x,z,yaw:0});
 assert.ok(b,'crossing near '+[x,z]);
 const len=Math.hypot(b.tx-b.x,b.tz-b.z),dx=(b.tx-b.x)/len,dz=(b.tz-b.z)/len;
 const at=(t,w=0)=>[b.x+dx*t-dz*w,b.z+dz*t+dx*w];
 assert.ok(len>=16&&len<=47);
 assert.ok(free(...at(-1))&&free(...at(len+1)));
 assert.equal(b.deck(...at(-.1)),null);assert.equal(b.deck(...at(len+.1)),null);
 assert.equal(b.deck(...at(len/2,1.8)),null);
 assert.ok(river.has(...at(len/2)));
 assert.ok(river.covered(...at(len/2)));
 assert.ok(river.clearance(...at(len/2))>1.8&&river.clearance(...at(len/2))<2.3);
 assert.equal(river.temporary,b);
 for(const t of [0,len])assert.ok(Math.abs(b.deck(...at(t))-ground(...at(t)))<.03);
 for(let t=0;t<=len;t+=.05){
  const y=b.deck(...at(t));
  assert.ok(Number.isFinite(y)&&!b.blocked(...at(t,.94)));
  if(t>.05)assert.ok(Math.abs(y-b.deck(...at(t-.05)))<.022);
  if(river.water(...at(t)))assert.ok(y>1.8);
  for(const w of [-1.22,1.22])assert.ok(b.blocked(...at(t,w)));
 }
 assert.equal(scene.children.length,count+1);
 const mesh=scene.children.at(-1);
 assert.ok(mesh.isInstancedMesh&&mesh.count>500);
 for(const t of [1.62,len/2,len-2.53]){
  const [u,v]=at(t);
  const ray=new T.Raycaster(new T.Vector3(u,5,v),new T.Vector3(0,-1,0));
  assert.ok(Math.abs(ray.intersectObject(mesh)[0].point.y-b.deck(u,v))<.02);
 }
 let disposed=0;
 for(const obj of [mesh,mesh.geometry,mesh.material])obj.addEventListener('dispose',()=>disposed++);
 b.dispose();b.dispose();
 assert.equal(disposed,3);assert.equal(scene.children.length,count);assert.equal(river.temporary,null);
 assert.equal(b.deck(...at(len/2)),null);assert.equal(b.blocked(...at(1,1.22)),false);
 for(let t=5.5;t<len-5.5;t+=.5)assert.ok(!river.covered(...at(t)));
}
assert.equal(works.build({...opts,x:-130,z:370}),null); // distant dry lawn

const flat={T,scene,x:0,z:5.5,yaw:0,ground:()=>.05,free:()=>true,river:{has:(x,z)=>z<0&&z>-14}};
assert.equal(works.build({...flat,river:{...flat.river,covered:()=>true}}),null);
assert.equal(works.build({...flat,free:(x,z)=>z>0}),null); // no exit
assert.equal(works.build({...flat,z:-5}),null); // swimming
assert.equal(works.build({...flat,river:{has:(x,z)=>z<0}}),null); // opposite bank too far
const first=works.build(flat),second=works.build({...flat,z:-19.5,yaw:Math.PI});
assert.ok(first.tz< -14&&second.tz>0);first.dispose();
assert.equal(flat.river.temporary,second);
second.dispose();assert.equal(scene.children.length,count);
console.log('FieldWorks: bank selection, deck geometry, railings and cleanup passed.');
