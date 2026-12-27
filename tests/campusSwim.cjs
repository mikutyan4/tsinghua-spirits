'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const unzip=require('node:zlib').gunzipSync,T=require('../campus/three.js');
const Swim=require('../src/campusSwim.js');
const source=fs.readFileSync(require.resolve('../campus/bridges.js'),'utf8');
const read=n=>unzip(fs.readFileSync(require.resolve('../campus/'+n+'.bin')));
const campus=read('campus'),grid=read('paths'),scene=new T.Scene(),ctx={};
vm.runInNewContext(source,ctx);
const bridges=ctx.createBridges(T,scene);
const free=(x,z)=>grid[Math.floor((z+910)*2)*3800+Math.floor((x+940)*2)]&&!bridges.blocked(x,z);
// Recreate the terrain attributes and trimmed road deck from landscape.js.
for(let pos=4,i=0;i<campus.readUInt32LE(0);i++){
 const count=campus.readUInt32LE(pos),n=campus.readUInt32LE(pos+4),kind=campus.readUInt32LE(pos+8);pos+=12;
 if(kind>3)break;
 const vertices=new Float32Array(campus.buffer,campus.byteOffset+pos,3*count);
 const colors=new Uint8Array(campus.buffer,campus.byteOffset+pos+count*12,count*4);
 const geo=new T.BufferGeometry(),Index=count<65536?Uint16Array:Uint32Array;
 pos=(pos+18*count+3)&~3;
 geo.setAttribute('position',new T.BufferAttribute(vertices,3));
 geo.setAttribute('mask',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(colors,4),1,3,false));
 geo.setIndex(new T.BufferAttribute(new Index(campus.buffer,campus.byteOffset+pos,n),1));
 pos=(pos+n*Index.BYTES_PER_ELEMENT+3)&~3;
 if(kind===3)ctx.trimZijingCrossing(kind,geo);
 scene.add(new T.Mesh(geo))
}
// The mask path and actual water shader geometry must agree, including
// at negative coordinates and after the Zijing crossing is opened.
const terrain=Swim.map(scene,free);
vm.runInNewContext(fs.readFileSync(require.resolve('../campus/pond.js'),'utf8'),ctx);
ctx.createPond(T,scene,{flow:new Uint8Array(4)},{});
const river=Swim.map(scene,free);
assert(scene.children.some(m=>m.name==='万泉河 · 荷塘水面'));
for(const m of scene.children.filter(m=>m.castShadow)){
 const {x,z}=m.position;
 assert.deepEqual(river.nearest(x,z),terrain.nearest(x,z));
 assert.equal(river.clearance(x,z),terrain.clearance(x,z));
}
assert.equal(river.nearest(545,410,23),null);
assert.equal(river.nearest(24,-789,1),null);
assert.equal(river.nearest(NaN,0),null);
assert(!river.has(-999,0));
assert(!Swim.start({x:24,z:-789,id:10,river}));
const entry=river.nearest(24,-789,8);
assert(entry&&river.has(...entry)&&!river.covered(...entry));
assert.deepEqual(river.nearest(...entry,0),entry);
assert(!river.shore(-500,300,5));
assert(!Swim.map(scene,()=>false).shore(...entry,10));

const swimmer=(x,z)=>Swim.start({id:10,x,z,river});
function go(s,dx,dz,seconds,fast=false,fps=60){
 for(let i=0;i<Math.round(seconds*fps);i++){
  s.step(1/fps,dx,dz,fast);
  assert(river.has(s.x,s.z));
  assert(s.speed<=(fast?15:8)+1e-6)
 }
}
assert.equal(swimmer(-189.66,138.56).dive(),1);
assert.equal(swimmer(-500,300).dive(),0);
assert.equal(swimmer(3.2,-778.4).dive(),0);
const cam=require('../src/avatarCamera.js').create();
// Swim through the north timber bridge, the old garden marble arch,
// and a 1 m high stone span. Check the eye as well as the feet.
for(const [x,z,dx,dz] of [[3.2,-778.4,-.5632,.8263],[-577.92,308.05,-.9754,.2205],[-189.66,138.56,.9977,-.0678]]){
 assert(river.covered(x,z)&&river.has(x,z));
 const p=river.nearest(x,z,6);
 assert(!river.covered(...p));
 const s=swimmer(...p);
 assert.equal(s.y,-.92);
 assert.equal(s.id,10);
 go(s,dx,dz,1.4);
 assert((s.x-x)*dx+(s.z-z)*dz>5);
 const land=river.shore(s.x,s.z);
 assert(land&&free(...land)&&!river.water(...land)&&!river.covered(...land));
 const mid=swimmer(x,z),eye=new T.PerspectiveCamera(53,16/9,.095,640);
 for(let yaw=0;yaw<Math.PI*2;yaw+=Math.PI/4){
  cam.place(eye,{x,y:mid.y,z,yaw,pitch:-.12,dt:1/60,free:mid.clear,ground:()=>mid.y});
  mid.camera(eye);
  const p=eye.position;
  assert(p.y>mid.y&&p.y<mid.y+river.clearance(p.x,p.z));
  const projected=new T.Vector3(x,mid.y+.4,z).project(eye);
  assert(Math.abs(projected.x)<.01&&Math.abs(projected.y)<1)
 }
}
// A sprint into the pier cannot tunnel through it, even at a low frame rate.
assert(!river.has(-189.54,140.36));
const pier=swimmer(-189.66,138.56);
go(pier,0,1,1,true,8);
assert(pier.z<140);
const bank=swimmer(...entry);
go(bank,0,1,1.5,true);
assert(bank.x<entry[0]-2&&bank.z>entry[1]+4);
const lake=swimmer(-500,300);
go(lake,1,1,1,true);
assert(Math.abs(lake.x+500-(lake.z-300))<1e-6);
assert(lake.speed>14.9);
go(lake,0,0,1,true);
assert.equal(lake.speed,0);

// A removable civil-engineering bridge affects camera clearance without
// changing the underlying water or the permanent bridge raster.
const h=river.clearance(-500,300);
river.temporary={deck:(x,z)=>Math.abs(x+500)<1&&Math.abs(z-300)<9?2:null};
assert(river.covered(-500,300)&&river.has(-500,300));
assert(Math.abs(river.clearance(-500,300)-1.9)<1e-6);
assert(!river.covered(-496,300));
const [a,b]=river.shore(...entry);
river.temporary={deck:(x,z)=>Math.abs(x-a)<1&&Math.abs(z-b)<4?2:null};
const otherBank=river.shore(...entry);
assert(otherBank&&!river.covered(...otherBank));
river.temporary=null;
assert(!river.covered(-500,300));
assert.equal(river.clearance(-500,300),h);
console.log('校园游泳 · 实景水面、岸线、木桥与石拱、临时栈桥、镜头和上岸通过');
