'use strict';
const assert=require('node:assert/strict');
const T=require('../campus/three.js');
const createKit=require('../src/studioKit.js');
const games=require('../src/logicGames.js');

assert.deepEqual(Object.keys(games),['2','3','7','12','13']);
const noop={x:0,y:0,dx:0,dy:0,tapX:0,tapY:0,action:false,alt:false,hit:null};
const seen=new Map(Object.keys(games).map(id=>[+id,new Set()]));
function start(id,seed,aspect=seed%2?.46:16/9){
 const data=games[id];
 assert.ok(data.title.length<=6&&data.site&&data.unit.length<=2&&data.keys.length<34);
 assert.ok(data.primary.length<=3&&data.alternate.length<=3&&data.objective.length<20&&data.help.length<75);
 const root=new T.Group(),eye=new T.PerspectiveCamera(52,aspect,.095,640);
 if(!data.outdoor){root.position.set(213,0,-384);root.rotation.y=1.14}
 const kit=createKit({T,root,eye});
 const sim=data.create({T,root,eye,id,seed,kit});
 if(!data.outdoor)kit.camera();
 function step(input={},dt=.1){
  const r=sim.update(dt,{...noop,...input});
  assert.ok(Number.isInteger(r.count)&&Number.isInteger(r.total)&&r.count>=0&&r.count<=r.total&&r.total<=999);
  assert.ok(Number.isInteger(r.score)&&r.score>=0&&r.score<=1e4);
  assert.ok(r.hint&&r.hint.length<=23&&r.metric&&r.metric.length<=8&&(!r.detail||r.detail.length<30),JSON.stringify(r));
  assert.ok(typeof r.ready==='boolean'&&typeof r.flash==='string'&&['','win','fail'].includes(r.finish));
  if(r.finish)assert.ok(r.summary);
  return r
 }
 const intro=step({},0);
 seen.get(id).add(intro.hint+intro.detail+intro.metric+intro.total);
 const matrix=()=>{
  root.updateWorldMatrix(true,true);eye.updateMatrixWorld();
  const out=eye.matrixWorld.toArray().concat(eye.projectionMatrix.toArray());
  root.traverse(o=>out.push(o.visible?1:0,...o.matrixWorld.elements));
  return out
 };
 const idle=matrix();
 assert.ok(idle.length>500&&idle.every(Number.isFinite));
 assert.deepEqual(step({x:-1,y:1,action:true,alt:true,tapX:1,hit:'pair0'},0),intro);
 assert.deepEqual(matrix(),idle);
 // Check the viewport and depth at the centre of each initial sign. A
 // clickable board can otherwise sit completely behind its own props.
 if(seed<=2){
  const ray=new T.Raycaster(),meshes=[];
  root.traverseVisible(o=>{if(o.isMesh&&o.material.opacity>.5)meshes.push(o)});
  for(const sign of meshes.filter(o=>o.geometry.type==='PlaneGeometry'&&o.name)){
   const p=sign.getWorldPosition(new T.Vector3()).project(eye);
   assert.ok(Math.abs(p.x)<.9&&Math.abs(p.y)<.8,sign.name+' out of frame');
   ray.setFromCamera(p,eye);
   const first=ray.intersectObjects(meshes,false)[0]?.object;
   assert.ok(first===sign,sign.name+' hidden behind '+first?.parent?.name)
  }
 }
 function hit(name){
  const target=root.getObjectByName(name);
  assert.ok(target,name);
  eye.updateMatrixWorld();
  const p=target.getWorldPosition(new T.Vector3()).project(eye);
  assert.ok(Math.abs(p.x)<.92&&Math.abs(p.y)<.84&&Math.abs(p.z)<1,name+' should be tappable');
  return kit.hit(p.x,p.y)
 }
 function act(input){
  let result=step(input);
  for(let f=0;f<12&&!result.finish;f++)result=step();
  return result
 }
 return {root,step,act,hit,intro,matrix}
}
function win(r){
 assert.equal(r.finish,'win',JSON.stringify(r));assert.equal(r.count,r.total);
 assert.ok(r.score>0)
}

function walk(seed){
 const {root,hit,act,intro}=start(2,seed);
 const towers=root.children.filter(o=>o.name.startsWith('六教 · '));
 assert.equal(towers.length,6);
 const names=towers.map(o=>o.name.slice(-2));
 const i=names.indexOf(intro.hint.slice(0,2));
 const end=names.indexOf(intro.metric.slice(-2));
 // Infer both ends of each walkable segment from the actual 3D deck.
 const spans=root.children.filter(o=>o.name.startsWith('连廊 ')).map(o=>{
  const half=o.children[0].scale.z/2;
  return [-1,1].map(s=>{
   const v=new T.Vector3(0,0,s*half).applyQuaternion(o.quaternion).add(o.position);
   return towers.findIndex(p=>Math.hypot(p.position.x-v.x,p.position.z-v.z)<.77)
  })
 });
 function path(node,edges){
  if(!edges.length)return node===end?[]:null;
  for(const e of edges)if(e.includes(node)){
   const next=e.find(n=>n!==node),rest=path(next,edges.filter(link=>link!==e));
   if(rest)return [next,...rest]
  }
 }
 const route=path(i,spans);
 assert.equal(route.length,intro.total);
 let r=act({action:true});assert.equal(r.count,1);
 r=act({alt:true});assert.equal(r.count,0);
 for(const n of route){
  const token=hit(names[n]+(n===end?' 终':''));
  assert.equal(token,'stop'+n);
  r=act({hit:token})
 }
 win(r)
}

function schedule(seed){
 const {intro,hit,act}=start(3,seed);
 const jobs=intro.detail.split('待排 ')[1].split(' ').map(Number);
 const cap=Number(intro.metric.split(' ')[1]);
 assert.equal(jobs.length,7);
 const loads=[0,0,0];
 function allocate(i){
  if(i===jobs.length)return [];
  for(let n=0;n<3;n++)if(loads[n]+jobs[i]<=cap){
   loads[n]+=jobs[i];const rest=allocate(i+1);loads[n]-=jobs[i];
   if(rest)return [n,...rest]
  }
 }
 const plan=allocate(0);
 assert.equal(plan.length,7);
 let r=act({tapX:1,action:true});assert.equal(r.count,1);
 r=act({alt:true});assert.equal(r.count,0);
 for(const i of plan){
  const token=hit('甲乙丙'[i]+'机');assert.equal(token,'rack'+i);
  r=act({hit:token})
 }
 win(r)
}

function tea(seed){
 const {intro,act,hit}=start(7,seed);
 let r=intro;
 const initial=intro.detail.split('余 ')[1].split(' ').map(Number);
 const target=initial.reduce((s,v,i)=>s+(i%2?-v:v),0)>0?0:1;
 // Taking the better parity beats even an optimal rival.
 for(let i=0;i<4;i++){
  const first=initial.indexOf(Number(r.hint.split(' ')[1]));
  const last=initial.indexOf(Number(r.hint.split(' ')[3]));
  const n=first%2===target?first:last;
  const token=hit('茶盏 '+n);
  assert.equal(token,'tea'+n);
  r=act(seed%2?{hit:token}:{tapX:n===first?-1:1})
 }
 win(r)
}

function pour(seed,miss=false){
 const {intro,step,hit}=start(12,seed);
 const names=['星金','云蓝','荆紫'];
 const tokens=names.map((name,i)=>{
  const token=hit(name);assert.equal(token,'pool'+i);return token
 });
 let r=intro;
 const dt=seed%2?.1:1/60;
 for(let f=0;f<60/dt&&!r.finish;f++){
  const i=names.findIndex(name=>r.hint.startsWith(name));
  let input={};
  if(i>=0){
   if(miss?!r.ready:r.ready)input.action=true;
   else if(miss)input.hit=tokens[(i+1)%3];
   else if(seed%4<2)input.hit=tokens[i];
   else input.x=r.hint.includes('向左')?-1:1
  }
  r=step(input,dt)
 }
 if(miss){assert.equal(r.finish,'fail');assert.equal(r.count,0)}
 else win(r)
}

function light(seed){
 const {intro,hit,act}=start(13,seed);
 const state=intro.detail.split('　').slice(0,3).map(s=>'金蓝紫'.indexOf(s.at(-1)));
 const names=['甲乙','乙丙','甲丙'];
 const budget=Number(intro.metric.split(' ')[1]);
 const plans=[];
 for(let a=0;a<3;a++)for(let b=0;b<3;b++)for(let c=0;c<3;c++){
  if((state[0]+a+c)%3===2&&(state[1]+a+b)%3===2&&(state[2]+b+c)%3===2)plans.push([a,b,c])
 }
 assert.equal(plans.length,1);
 const [plan]=plans;
 assert.ok(plan.reduce((a,b)=>a+b)<=budget);
 assert.equal(act({action:true}).metric,'余 '+(budget-1)+' 次');
 assert.equal(act({alt:true}).detail,intro.detail);
 let r;
 for(let i=0;i<3;i++)for(let j=0;j<plan[i];j++){
  const token=hit(names[i]);assert.equal(token,'pair'+i);
  r=act({hit:token})
 }
 win(r)
}

for(let seed=1;seed<=24;seed++){
 walk(seed);schedule(seed);tea(seed);pour(seed);light(seed)
}
for(const [id,rounds] of seen)assert.ok(rounds.size>=3,'seed variation '+id);
pour(12,true);
for(const id of [2,3,7,12,13]){
 const {step,matrix}=start(id,1);
 step({action:true});
 const mid=step(),still=matrix();
 for(let j=0;j<3;j++)assert.deepEqual(step({action:true,hit:'rack0',tapX:1},0),mid);
 assert.deepEqual(matrix(),still)
}
{
 const {act,step}=start(3,1);
 act({action:true});act({action:true});
 const before=step();
 const result=step({action:true});
 assert.match(result.flash,/不足/);
 assert.equal(result.count,before.count)
}
{
 const {act,step}=start(7,1);
 const rejected=step({hit:'tea3'});
 assert.match(rejected.flash,/最左/);
 let r;
 for(let i=0;i<4;i++)r=act({action:true});
 assert.equal(r.finish,'fail');
 assert.equal(step({alt:true}).count,4)
}
{
 const {act}=start(13,5);
 let r;
 for(let i=0;i<7;i++)r=act({action:true});
 assert.equal(r.finish,'fail')
}
console.log('LogicGames: verified all five 3D activities over 24 seeds, with picking, undo, pause, wins and losses.');
