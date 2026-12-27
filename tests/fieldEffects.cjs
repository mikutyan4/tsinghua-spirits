'use strict';
const assert=require('node:assert/strict');
const T=require('../campus/three.js');
const FieldEffects=require('../src/fieldEffects.js');
const scene=new T.Scene(),fx=FieldEffects.create(T,scene);
const mesh=scene.children[0],g=mesh.geometry;
const attrs=Object.values(g.attributes),buffers=attrs.map(a=>a.array);
const modes=[0,5,6,10,13,14,16,17];
assert.equal(scene.children.length,1);
assert.equal(mesh.material.depthWrite,false);
assert.equal(mesh.material.depthTest,true);
assert.ok(mesh.renderOrder>3); // transparent river
assert.ok(!mesh.visible);

function read(){
 const n=g.drawRange.count;
 assert.equal(n%3,0);
 assert.ok(n>0&&n<=g.attributes.position.count);
 assert.equal(mesh.visible,true);
 for(const [i,attr] of attrs.entries()){
  assert.equal(attr.array,buffers[i]);
  assert.ok(attr.array.subarray(0,n*attr.itemSize).every(Number.isFinite))
 }
 return g.attributes.position.array.slice(0,n*3)
}
const size=new Set();
for(const mode of modes){
 for(const fps of [12,144]){
  fx.hide();
  for(let k=0;k<=2*fps;k++){
   const t=k/fps,x=4+Math.sin(t)*1.5,z=12-6*t;
   fx.frame({mode,t,dt:1/fps,yaw:t*.2,x,z,y:mode===10?-.92:.09,
    swim:mode===10,speed:6,moving:true,air:mode===16?2*Math.max(0,Math.sin(t*4)):0,
    target:{x:3,z:-30,y:.05,path:[{x:4,z:-1},{x:0,z:-3},{x:3,z:-30}]}});
   assert.ok(g.drawRange.count<=g.attributes.position.count);
   if(!(k%13)||k===2*fps)read()
  }
  size.add(g.drawRange.count);
  assert.equal(scene.children.length,1)
 }
 // A stationary reduced-motion preview keeps a visible cue without flicker.
 const still={mode,t:0,x:0,y:.2,z:0,swim:mode===10,target:{x:4,z:10},reduced:true};
 fx.frame(still);
 const snapshot=read();fx.frame({...still,t:1});assert.deepEqual(read(),snapshot)
}
assert.ok(size.size>=modes.length);
// While a cached route is still on screen, never send the player back along
// already traversed points. A single waypoint must also work as a path.
for(const path of [Array.from({length:16},(_,z)=>({x:0,z})),[{x:0,z:15}]]){
 for(const z of [4,4.1,4.99]){
  fx.frame({mode:0,x:0,z,y:.05,t:1,target:{x:410,z:0,path}});
  const vertices=read();
  let far=z;
  for(let i=2;i<vertices.length;i+=3){
   assert.ok(vertices[i]>=z);
   far=Math.max(far,vertices[i])
  }
  assert.ok(far-z>8)
 }
}
const moving={mode:-1,swim:true,y:-.92,z:0,moving:true,speed:8};
for(let j=0;j<90;j++)fx.frame({...moving,x:j/9,t:j/60});
const before=read();
// The old wake must not cross the entire campus after a teleport.
fx.frame({...moving,x:810,t:1.5});
const after=read();assert.ok(after.length<before.length);
for(let i=0;i<after.length;i+=3)assert.ok(Math.abs(after[i]-810)<2);
for(const mode of [null,-1,3,10,8,6,0]){
 fx.frame({mode,x:0,y:0,z:0,t:0,swim:false,target:null});
 assert.equal(mesh.visible,false);
 assert.equal(g.drawRange.count,0)
}
fx.hide();fx.hide();assert.equal(mesh.visible,false);
console.log('8 组校园能力特效通过，含水面绘制顺序、转弯、跨区重置、低动态模式和缓冲复用。')
