'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),zlib=require('node:zlib');
const T=require('../campus/three.js'),L=require('../src/league.js');
const Ecology=require('../src/ecology.js'),Canteen=require('../src/canteen.js');
const read=p=>fs.readFileSync(require.resolve('../'+p));
const grid=zlib.gunzipSync(read('campus/paths.bin'));
const ground=(x,z)=>grid[Math.floor((z+910)*2)*3800+Math.floor((x+940)*2)];

// Use the real field, meshes and campus raster without a WebGL renderer.
// Dynamic buildings, terrain height and DOM projection are browser checks.
const canvas=new Proxy({},{get:()=>()=>{}});
const element=()=>({hidden:true,style:{},remove(){},append(){}});
const world={
 T,L,Ecology,Canteen,SpiritFamilies:globalThis.SpiritFamilies,quality:'low',
 W:400,H:880,eye:new T.PerspectiveCamera(80,400/880,.095,640),scene:new T.Scene(),
 px:0,pz:0,yaw:0,air:0,vy:0,py:1.65,pitch:-.085,stillAir:{matches:false},avatarZoom:1,pi:Math.PI,clamp:(x,a,b)=>Math.min(b,Math.max(a,x)),
 document:{createElement:element},$:element,currentPlace:()=>'',mapImage:{},minimap:{getContext:()=>canvas},marker(){},
 height:()=>1.65,freeGround:ground,nearestClear:(x,z)=>[x,z],
 LeagueUI:{riding:()=>world.ride,finder:()=>world.finder},
 land(x,z,tx,tz){world.px=x;world.pz=z;world.yaw=Math.atan2(tx-x,z-tz)}
};
const code=['spots','models','avatarMotion','avatarBike','avatarCamera','wildPlaces','field'].map(name=>read('src/'+name+'.js')).join('\n');
const field=vm.runInNewContext(code+'\ncreateField(L)',world);
const s=L.start(0),buddy=()=>world.scene.getObjectByName('companion');
s.seed=7;
let t=1;
function frame(){
 world.eye.position.set(world.px,1.65,world.pz);
 world.eye.rotation.set(-.085,-world.yaw,0,'YXZ');world.eye.updateMatrixWorld();
 field.frame(t+=.04)
}
// A schedule change must not transport fixed story, cycling or relay stops.
const stations=JSON.stringify(field.stations);
const places=new Set();
for(s.clock=0;s.clock<21;s.clock++){
 field.mount(s);
 assert.equal(JSON.stringify(field.stations),stations);
 for(const p of [field.guide(),...field.locs.slice(30,51)]){
  assert.ok(ground(p.x,p.z)&&ground(p.px,p.pz),p.label);
  assert.ok(Math.hypot(p.x+148,p.z-482)>31);
  assert.ok(Math.hypot(p.x-p.px,p.z-p.pz)<8.5)
 }
 places.add(field.guide().x);
 assert.equal(field.stations[49].label,'学堂路展板');
 assert.equal(field.stations[50].label,'近春园荷塘')
}
assert.ok(places.size>15);
s.clock=0;
field.mount(s);field.freshStart();frame();
assert.equal(field.nearest().i,-1);
assert.equal(field.nearest().id,L.first(s));
assert.equal(world.px,field.guide().px);assert.equal(world.pz,field.guide().pz);
for(let i=30;i<51;i++){
 field.warp(i);frame();
 const p=field.locs[i],distance=o=>Math.hypot(o.position.x-p.x,o.position.z-p.z);
 const wild=world.scene.children.find(o=>distance(o)<.2);
 assert.ok(wild&&buddy().visible,p.label);
 let radius=0;
 for(let j=0;j<125;j++){
  frame();assert.equal(field.nearest().i,i,p.label);
  assert.ok(ground(wild.position.x,wild.position.z),p.label);
  radius=Math.max(radius,distance(wild))
 }
 assert.ok(radius>1&&radius<3,p.label)
}
field.warp(22);frame();assert.equal(field.nearest(),null);
assert.ok(!world.scene.children.some(o=>o!==buddy()&&o.position.distanceTo(buddy().position)<8.5));
function centred(){
 const p=buddy().position;
 assert.ok(buddy().visible);
 assert.equal(p.x,world.px);assert.equal(p.z,world.pz);assert.equal(p.y,0);
 const screen=p.clone().add(new T.Vector3(0,.78+world.air,0)).project(world.eye);
 assert.ok(Math.abs(screen.x)<1e-8&&Math.abs(screen.y)<.75&&Math.abs(screen.z)<1)
}
const model=buddy().children[1],heading=model.rotation.y,startYaw=world.yaw;
for(let i=0;i<=72;i++){
 world.yaw=startYaw+i*Math.PI/36;frame();centred();
 assert.equal(model.rotation.y,heading);
 assert.equal(model.position.x,0);assert.equal(model.position.z,0)
}
const shade=buddy().children[0],radius=shade.scale.x;
for(const [air,vy] of [[.31,4],[.715,2],[.92,0],[.44,-3],[.22,-5],[0,0]]){
 world.air=air;world.vy=vy;frame();centred();
 assert.equal(model.position.y,air);
 assert.ok(shade.position.y<.05);
 if(air)assert.ok(shade.scale.x<radius);else assert.equal(shade.scale.x,radius)
}
const first=buddy();assert.equal(L.buddy(s),0);
world.finder=true;frame();assert.ok(!buddy().visible);
world.finder=false;frame();assert.ok(buddy().visible);
s.xp[1]=0;s.buddy=1;frame();assert.equal(L.buddy(s),1);
assert.notEqual(first,buddy());assert.equal(first.parent,null);
s.health[1]=0;frame();assert.equal(L.buddy(s),0);
s.health[0]=0;frame();assert.equal(L.buddy(s),-1);assert.ok(!buddy());
s.health[1]=1000;s.buddy=-2;frame();assert.ok(!buddy());

// Riding uses the exact same pivot, even at a wall and when camera yaw changes.
s.buddy=1;world.ride=true;world.freeGround=(x,z)=>x<211||z>736;
world.yaw=0;world.pz=820;world.px=210;
for(let i=0;i<125;i++){
 world.pz-=.76;frame();centred();
 const seat=buddy().getObjectByName('坐垫');
 assert.ok(seat&&seat.children.length);
 const rider=seat.children[0].getWorldPosition(new T.Vector3());
 assert.ok(Math.hypot(rider.x-world.px,rider.z-world.pz)<1e-6);
 assert.ok(rider.y>.8&&rider.y<1.2)
}
const bike=buddy().getObjectByName('校园共享单车'),angle=bike.rotation.y;
for(let j=0;j<=48;j++){
 world.yaw=j*Math.PI/24;frame();centred();assert.equal(bike.rotation.y,angle)
}
world.ride=false;frame();centred();assert.ok(!buddy().getObjectByName('坐垫'));
// A swim borrows another department's mesh, including all 21 growth forms.
// Rotating the camera and bobbing on the surface must not move the avatar.
let swim;
world.LeagueUI.swim=()=>swim;
for(let id=10;id<L.count;id+=21)for(const xp of [0,400,1100]){
 s.xp[id]=xp;
 swim={id,y:-.92,clear:()=>true,speed:7,camera(){}};
 for(let i=0;i<18;i++){
  world.yaw+=.2;frame();
  const o=buddy(),m=o.children[1];
  assert.equal(o.position.y,-.92);assert.equal(o.position.x,world.px);
  assert.equal(o.position.z,world.pz);assert(!o.children[0].visible);
  assert(m.scale.y>.1&&m.scale.y<2&&Number.isFinite(m.position.y));
  const head=o.position.clone().add(new T.Vector3(0,.43,0)).project(world.eye);
  assert.ok(Math.abs(head.x)<1e-7&&Math.abs(head.y)<.8)
 }
}
swim=null;frame();centred();assert.equal(L.buddy(s),1);
field.clear();assert.equal(world.scene.children.length,0);
console.log('初遇与野外漫游、二校门留空、原地环视、第三人称居中跳跃、换角、骑行定位和场景回收通过。');
