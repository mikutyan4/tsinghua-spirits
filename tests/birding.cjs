'use strict';
// Aim from the same arrow and magnification readout that a player sees.
// No WebGL, simulated clocks or browser globals required.
const assert=require('node:assert/strict');
const T=require('../campus/three.js'),create=require('../src/birding.js');
const fs=require('node:fs'),vm=require('node:vm'),zlib=require('node:zlib');
const read=path=>fs.readFileSync(require.resolve('../campus/'+path));
const paths=zlib.gunzipSync(read('paths.bin')),flow=zlib.gunzipSync(read('flow.bin'));
const ground=(x,z)=>paths[Math.floor((x+940)*2)+3800*Math.floor((z+910)*2)];
const depth=(x,z)=>flow[4*(Math.floor((x+940)*2048/1900)+2048*Math.floor((z+910)*2560/2350))+2];
const background=new T.Scene();
for(const [asset,init] of [['bridges','createBridges'],['waterplants','createWaterPlants']]){
 const site=vm.runInNewContext(read(asset+'.js')+'\n'+init+'(T,background)',{T,background});
 site.update(-579.8,319.4,false,'high')
}
background.updateMatrixWorld();
const obstacles=[];
background.traverseVisible(o=>{if(o.isMesh)obstacles.push(o)});
// A stroll or a bike ride reuses the same flock without controlling the eye.
for(const layer of [undefined,4]){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(65,1.3,.095,640);
 camera.position.set(-580,1.8,318);camera.rotation.set(-.2,.6,0);
 if(layer)camera.layers.enable(layer);
 scene.add(camera);
 const saved=camera.toJSON();
 const habitat=create.createBirdHabitat({T,scene,layer});
 assert.equal(habitat(false,0),false);
 assert.equal(scene.children.length,1);
 assert.equal(habitat(true,0),true);
 const root=scene.children[1],duck=root.getObjectByName('绿头鸭');
 const neck=root.getObjectByName('白鹭').children.at(-1).geometry.attributes.position;
 const bird=root.getObjectByName('喜鹊').getObjectByName('立姿');
 const p=duck.position.clone(),v=neck.array.slice();
 const resources=[];
 root.traverse(o=>{
  if(!o.isMesh)return;
  assert.ok(camera.layers.test(o.layers));
  for(const r of [o.geometry,o.material]){
   r.addEventListener('dispose',()=>assert.fail('outdoor resource disposed'));
   resources.push(r)
  }
 });
 habitat(true,.14);
 assert.ok(bird.position.y>0&&duck.position.distanceTo(p)>0);
 assert.notDeepEqual(neck.array,v);
 for(let i=1;i<=20;i++){
  const current=duck.position.clone(),version=neck.version;
  habitat(false,i);
  assert.ok(!root.visible&&duck.position.equals(current)&&neck.version===version);
  habitat(true,i);
  assert.ok(root.visible&&root===scene.children[1]&&scene.children.length===2);
  let j=0;
  root.traverse(o=>{
   if(!o.isMesh)return;
   assert.equal(o.geometry,resources[j++]);assert.equal(o.material,resources[j++])
  });
  assert.equal(j,resources.length)
 }
 assert.deepEqual(camera.toJSON(),saved);
}
function start(seed,aspect){
 const root=new T.Group(),eye=new T.PerspectiveCamera(55,aspect,.095,640);
 const {update}=create({T,root,eye,seed,height:(x,z)=>ground(x,z)===1?1.70:NaN,freeGround:ground});
 const next=(dt,input)=>{
  const hud=update(dt,input);
  eye.updateMatrixWorld();root.updateMatrixWorld();
  assert.ok(eye.position.toArray().every(Number.isFinite));
  assert.equal(hud.total,3);
  assert.ok(hud.score>=0&&hud.score<=450&&Number.isInteger(hud.score));
  assert.ok(!hud.ready||hud.metric!=='1×');
  return hud
 };
 return {root,eye,next}
}
function checkShot(root,eye,name){
 const obj=root.getObjectByName(name),p=new T.Vector3();
 let minX=1,maxX=-1,minY=1,maxY=-1;
 obj.traverse(o=>{
  if(!o.isMesh)return;
  assert.ok(o.layers.test(eye.layers));
  const positions=o.geometry.attributes.position;
  for(let i=0;i<positions.count;i++){
   p.fromBufferAttribute(positions,i).applyMatrix4(o.matrixWorld).project(eye);
   minX=Math.min(minX,p.x);maxX=Math.max(maxX,p.x);
   minY=Math.min(minY,p.y);maxY=Math.max(maxY,p.y)
  }
 });
 assert.ok(Math.max(-minX,maxX,-minY,maxY)<1,name+' clipped');
 assert.ok(Math.max(maxX-minX,maxY-minY)>.15,name+' too small');
 const centre=obj.position.clone();centre.y+=name==='白鹭'?.47:name==='喜鹊'?.20:.15;
 const ray=new T.Raycaster(eye.position,centre.clone().sub(eye.position).normalize(),0,centre.distanceTo(eye.position));
 assert.equal(ray.intersectObjects(obstacles,false).length,0,name+' blocked');
 if(name==='喜鹊'){
  const down=new T.Raycaster(centre,new T.Vector3(0,-1,0),0,.21);
  const hit=down.intersectObjects(obstacles,false)[0];
  assert.ok(hit&&Math.abs(hit.point.y-obj.position.y)<.001,'feet must meet the stone cap')
 }else assert.ok(depth(obj.position.x,obj.position.z)>0)
}
{
 const {eye,next,root}=start(1,.45);
 const intro=next(0),wide=eye.fov;
 assert.deepEqual(next(0),intro);
 const miss=next(0,{action:true});assert.ok(!miss.photo&&miss.flash&&!miss.count);
 assert.equal(next(0,{alt:true}).metric,'2×');assert.ok(eye.fov<wide);
 assert.equal(next(0,{alt:true}).metric,'3×');
 const away=next(.04,{dx:5000,dy:-5000,action:true});
 assert.ok(away.flash&&!away.ready&&!away.photo&&Number.isFinite(away.arrow));
 assert.equal(next(.04,{alt:true}).metric,'1×');
 eye.aspect=1.85;next(0);assert.ok(eye.fov<wide);
 const duck=root.getObjectByName('绿头鸭'),neck=root.getObjectByName('白鹭').children.at(-1).geometry;
 const p=duck.position.clone(),v=neck.attributes.position.array.slice();
 for(let i=0;i<60;i++)next(.1);
 assert.ok(p.distanceTo(duck.position)>.2);
 assert.notDeepEqual(neck.attributes.position.array,v);
 assert.ok(neck.attributes.position.array.every(Number.isFinite))
}
let runs=0;
for(const seed of [1,2,9,68,3891,100000])for(const aspect of [16/9,390/844])for(const drag of [false,true]){
 const {eye,root,next}=start(seed,aspect);
 const shots=new Set();
 let hud=next(0);
 for(let frame=0;frame<500&&!hud.finish;frame++){
  const cmd={};
  if(drag&&hud.metric==='2×')cmd.alt=true;
  else if(hud.ready)cmd.action=true;
  else if(Number.isFinite(hud.arrow)){
   const right=Math.sin(hud.arrow),up=Math.cos(hud.arrow);
   if(drag){cmd.dx=right*14;cmd.dy=-up*14}
   else {
    const key=v=>Math.abs(v)>.45?Math.sign(v):0;
    cmd.x=key(right);cmd.y=key(up)
   }
  }else if(hud.metric==='1×')cmd.alt=true;
  hud=next(.05,cmd);
  if(!hud.photo)continue;
  assert.equal(hud.metric,drag?'3×':'2×');
  const name=hud.hint.split(' ')[0];
  assert.ok(!shots.has(name));shots.add(name);
  assert.equal(hud.count,shots.size);checkShot(root,eye,name);
  const pose=eye.matrixWorld.clone(),still=next(.1,{action:true,alt:true,x:1,dy:100});
  assert.ok(!still.photo&&!still.flash);assert.equal(still.score,hud.score);
  assert.ok(eye.matrixWorld.equals(pose))
 }
 assert.equal(hud.finish,'win');assert.equal(shots.size,3);
 assert.ok(hud.score>=300);runs++
}
console.log(runs+' 局荷塘观鸟通过，已验证漫游鸟群复用、横竖屏、方向键、拖动、变焦、错拍、三鸟取景与定格防重。');
