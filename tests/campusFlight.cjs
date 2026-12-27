'use strict';
const assert=require('node:assert/strict');
const T=require('../campus/three.js');
const L=require('../src/league.js');
const F=require('../src/campusFlight.js');
const near=(a,b,eps=1e-6)=>assert.ok(Math.abs(a-b)<eps,a+' ≠ '+b);
const start=opts=>F.start({id:1,x:0,y:.2,z:0,free:()=>true,ground:()=>.2,roof:()=>0,...opts});
function run(s,seconds,x=0,z=0,up=0,fast=false){
 for(let i=0;i<Math.round(seconds*60)&&!s.done;i++)s.step(1/60,x,z,up,fast)
}

// Test the actual roster and save format, including a full party of other
// students. Picking a pilot must not replace the player's selected buddy.
const aviators=L.book.filter(v=>v.dept==='航院').map(v=>v.id);
assert.equal(aviators.length,7);
assert.equal(F.pilot(L,null),-1);
for(const starter of L.starterIds)assert.equal(F.pilot(L,L.start(starter)),-1);
for(const id of aviators){
 const s=L.start(0);
 s.party=[0,7,2];s.buddy=7;
 for(const v of L.book)if(v.dept!=='航院')s.xp[v.id]=50;
 assert.equal(F.pilot(L,s),-1);
 s.xp[id]=0;
 const saved=JSON.stringify(s);
 const sky=start({id:F.pilot(L,s)});
 assert.equal(sky.id,id);
 run(sky,2);
 assert.ok(sky.y>30&&!sky.done&&!sky.landing);
 assert.equal(JSON.stringify(s),saved);
 s.party=[0,id,7];s.buddy=-2;
 assert.equal(F.pilot(L,s),id)
}
{
 const s=L.start(0);
 for(const id of aviators)s.xp[id]=300;
 s.party=[0,aviators[3],aviators[5]];
 assert.equal(F.pilot(L,s),aviators[3]);
 s.buddy=aviators[6];assert.equal(F.pilot(L,s),s.buddy)
}

// Turning should not preserve the old direction; diagonal input stays at
// walking-flight speed. Confirm a stable hover and both altitude stops.
{
 const s=start();
 run(s,2);
 near(s.y,44);near(s.speed,0);near(s.vertical,0);
 run(s,1,1,0);near(s.x,24);near(s.z,0);
 run(s,1,0,-1);near(s.x,24);near(s.z,-24);
 run(s,1,1,1);near(s.speed,24);near(s.x-24,s.z+24);
 const x=s.x;run(s,1,1,0,0,true);near(s.x-x,43);near(s.speed,43);
 run(s,8,0,0,1);near(s.y,145);
 run(s,8,0,0,-1);near(s.y,9);
 run(s,1);near(s.y,9)
}

// A severe turn beside a roof must climb first, even while descending
// and boosting. The mesh uses the campus shader's mask and indexed faces.
const scene=new T.Scene(),g=new T.BoxGeometry(24,54,24).translate(0,27,0);
g.setAttribute('mask',new T.BufferAttribute(new Uint8Array(g.attributes.position.count).fill(12),1));
const block=new T.Mesh(g);block.castShadow=true;scene.add(block);
const roof=F.map(scene,[[40,0,3,16],[0,0,2,9]]);
assert.ok(roof(0,0)>=54&&roof(40,0)>=16);
assert.equal(roof(-30,0),0);
for(const dt of [1/120,1/30,.1]){
 const s=start({x:-16,y:9,z:-6,roof});
 assert.ok(!s.clear(0,0)&&s.clear(-25,0));
 s.step(dt,0,1,0,true);
 let crossed=false;
 for(let i=0;i<5/dt&&s.x<26;i++){
  s.step(dt,1,0,-1,true);
  assert.ok(s.y>=roof(s.x,s.z)+2);
  if(Math.abs(s.x)<12){crossed=true;assert.ok(s.clear(0,0))}
 }
 assert.ok(crossed&&s.x>=26)
}

// Finding a landing needs room on all sides. A narrow stripe is not
// sufficient, and cancelling an active descent must return manual control.
{
 const free=(x,z)=>Math.abs(x)<.2&&Math.abs(z)<2||x*x+z*z>36;
 const s=start({y:42,free,ground:()=>1.23});
 assert.ok(s.toggle());
 const [x,z]=s.landing;
 assert.ok(Math.hypot(x,z)>6);
 for(const [u,v] of [[0,0],[.65,0],[-.65,0],[0,.65],[0,-.65]])assert.ok(free(x+u,z+v));
 run(s,1);
 assert.ok(s.y<42&&!s.done&&s.toggle()&&!s.landing);
 const oldX=s.x;
 run(s,1,1);assert.ok(s.x>oldX+20&&s.y>=29);
 assert.ok(s.toggle());
 const [a,b]=s.landing;
 run(s,8,-1,1,1,true);
 assert.ok(s.done);near(s.x,a);near(s.z,b);near(s.y,1.23)
}
{
 const s=start({y:44,free:()=>false});
 assert.ok(!s.toggle()&&!s.landing);
 run(s,1,1,0);assert.ok(!s.done&&s.x>20)
}
for(const [x,z,dx,dz] of [[-937,0,-1,0],[957,0,1,0],[0,-907,0,-1],[0,1437,0,1]]){
 const s=start({x,z,y:44,roof});
 assert.ok(!F.bounds(x+3*dx,z+3*dz));
 run(s,1,dx,dz,0,true);
 assert.ok(F.bounds(s.x,s.z));near(s.speed,0);
 run(s,1,-dx,-dz);
 assert.ok(Math.hypot(s.x-x,s.z-z)>20)
}

// Ground walkability alone is not a landing guarantee under a long roof.
{
 const covered=(x,z)=>Math.abs(x)<42?48:0;
 const s=start({y:54,roof:covered});
 assert.ok(s.toggle()&&covered(...s.landing)===0,'landing target under a roof');
 run(s,10);
 assert.ok(s.done&&covered(s.x,s.z)===0);near(s.y,.2)
}
// Manually replaced building shells have no remaining flat map triangles.
for(const [x,z,min] of [[302,966,44],[432,934,26],[210,244,19],[100,306,15],[541,383,40]])
 assert.ok(roof(x,z)>=min,'missing clearance for '+[x,z]);
console.log('校园飞行通过。七位航院伙伴、候补解锁、起落、取消、转向、加速、屋顶与边界。');
