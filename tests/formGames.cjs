'use strict';
const assert=require('node:assert/strict');
const T=require('../campus/three.js');
const createKit=require('../src/studioKit.js');
const games=require('../src/formGames.js');
const optics=require('../src/opticsLab.js');

function start(id,seed){
 const root=new T.Group(),eye=new T.PerspectiveCamera(52,seed%2?390/844:16/9,.095,640);
 root.position.set(-124,0,346);root.rotation.y=.68;
 const kit=createKit({T,root,eye}),game=games[id].create({T,root,eye,seed,id,kit});
 kit.camera();
 const step=(input={},dt=.1)=>{
  const p=game.update(dt,input);
  assert.ok(p.hint&&p.count>=0&&p.count<=p.total&&Number.isInteger(p.score)&&p.score>0&&p.score<=10000);
  return p
 };
 const initial=step({},0);
 assert.deepEqual(step({action:true,alt:true,tapY:1,tapX:-1},0),initial);
 return {step,kit,root,eye}
}
function mirrors(seed){
 const {step,kit,root,eye}=start(16,seed);
 let hud;
 for(let round=0;round<3;round++){
  const layout=optics.model(seed+41*round,round);
  assert.equal(optics.trace(layout).lock,false);
  const n=2+round*2;
  assert.equal(layout.mirrors.length,n);
  for(const [i,m] of layout.mirrors.entries()){
   const point=root.getObjectByName('反射镜 '+(i+1)).getWorldPosition(new T.Vector3()).project(eye);
   assert.ok(Math.abs(point.x)<1&&Math.abs(point.y)<1);
   const hit=kit.hit(point.x,point.y);
   assert.equal(hit,'mirror'+i);
   const delta=(m.guide-m.a+12)%8-4;
   if(delta>0){
    hud=step({hit});
    if(delta===2)hud=step({action:true})
   }else{
    if(i)step({tapX:1});
    assert.match(step({alt:true}).detail,/参考/);
    for(let j=0;j< -delta;j++)hud=step({tapY:-1})
   }
   m.a=m.guide;
   assert.equal(hud.ready,i===n-1)
  }
  const path=optics.trace(layout);
  assert.ok(path.lock&&path.hits.size===n);
  assert.ok(Math.abs(path.points.at(-1)[1]-layout.target[1])<1e-6);
  // A correct set of dial angles cannot score if the detector is moved.
  layout.target[1]+=.6;
  assert.equal(optics.trace(layout).lock,false);
  for(let i=0;i<14;i++)hud=step();
  assert.equal(hud.finish,round===2?'win':'')
 }
 kit.reset(true);
 for(let i=0;i<30;i++)kit.camera({dt:.1,y:1});
 assert.ok(root.worldToLocal(eye.position.clone()).z>=3.64,'walked through the optics bench')
}
function crane(seed){
 const {step}=start(11,seed);
 let p=step({action:true});
 assert.equal(p.count,0);
 for(let i=0;i<95&&!p.finish;i++){
  const d=p.detail;
  if(p.ready){
   p=step({action:true});
   assert.match(p.hint,/落位中/);
   for(let j=0;j<9;j++)p=step()
  }else p=step(d.includes('再旋转')?{alt:true}:d.includes('←')?{tapX:-1}:d.includes('→')?{tapX:1}:{tapY:d.includes('↑')?1:-1})
 }
 assert.equal(p.finish,'win');assert.equal(p.count,5)
}
function windows(seed){
 const {step}=start(15,seed);
 let p=step();
 for(let i=0;i<32&&!p.finish;i++){
  if(p.ready){
   assert.match(p.hint,/18 \/ 18/);
   for(let j=0;j<14;j++)p=step()
  }else{
   const d=step({alt:true}).detail;
   assert.match(d,/提示/);
   p=step(d.includes('顺时针')?{action:true}:d.includes('向左')?{tapX:-1}:d.includes('向右')?{tapX:1}:{tapY:d.includes('向上')?1:-1})
  }
 }
 assert.equal(p.finish,'win');assert.equal(p.count,3)
}
const seeds=[...Array.from({length:14},(_,i)=>1+i),12345,100000];
for(const seed of seeds){mirrors(seed);windows(seed);crane(seed)}
console.log('3D optics, architecture and projection puzzles passed across',seeds.length,'seeds and two aspect ratios');
