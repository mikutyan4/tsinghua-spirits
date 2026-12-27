'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const T=require('../campus/three.js'),makeKit=require('../src/studioKit.js');
const src=n=>fs.readFileSync(require.resolve('../src/'+n+'.js'),'utf8');
const createFamiliar=vm.runInNewContext(src('models')+'\ncreateFamiliar');
const games=vm.runInNewContext(src('showRooms')+'\nShowRooms',{createFamiliar});
assert.deepEqual(Object.keys(require('../src/showRooms')),['stage','concert']);
function start(id,seed){
 const root=new T.Group(),eye=new T.PerspectiveCamera(57,seed%2?390/844:16/9,.095,640);
 root.position.set(-154,.28,218);root.rotation.y=.7;
 const kit=makeKit({T,root,eye});
 const sim=games[id].create({T,root,eye,kit,seed,id,site:'新清华学堂'});
 kit.camera();
 function step(k={},dt=.08){
  const p=sim.update(dt,k);
  assert.ok(p.hint&&p.hint.length<23&&p.detail&&p.detail.length<29);
  assert.ok(p.metric.length<=8&&p.count>=0&&p.count<=p.total);
  assert.ok(Number.isInteger(p.score)&&p.score>=0&&p.score<=1500);
  return p
 }
 const intro=step({},0);
 const before=eye.matrixWorld.clone();
 assert.deepEqual(step({x:1,tapX:1,action:true,alt:true},0),intro);
 assert.ok(eye.matrixWorld.equals(before));
 root.updateMatrixWorld();
 const actor=root.getObjectByName('巡演精灵');assert.equal(actor.userData.keep,true);
 let calls=0;
 root.traverse(o=>{
  assert.ok(o.matrixWorld.elements.every(Number.isFinite));
  if(o.isMesh){
   calls++;
   assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
  }
 });
 assert.ok(calls<220,calls+' meshes');
 function pick(o){
  const p=new T.Box3().setFromObject(o,true).getCenter(new T.Vector3()).project(eye);
  assert.ok(Math.abs(p.x)<.9&&Math.abs(p.y)<.8,'Out of frame: '+o.name+' '+p.toArray());
  return kit.hit(p.x,p.y)
 }
 if(id==='stage'){
  for(const [j,n] of ['星金','湖蓝','桃红'].entries())assert.equal(pick(root.getObjectByName(n)),'color'+j);
  assert.equal(pick(actor),'track')
 }else{
  for(let j=0;j<4;j++)assert.equal(pick(root.getObjectByName('应援区 '+(j+1))),'section'+j)
 }
 return step
}
for(let seed=1;seed<=16;seed++){
 const step=start('stage',seed);
 let p=step({action:true});
 assert.match(p.flash,/切换/);
 for(let j=0;j<700&&!p.finish;j++){
  if(p.hint==='亮相成功'||p.ready)p=step({action:true});
  else if(p.detail.includes('切换'))p=step({alt:true});
  else if(seed>8)p=step({hit:'track'});
  else p=step({x:p.detail.includes('左')?-1:1})
 }
 assert.equal(p.finish,'win');assert.equal(p.count,5);
}
for(let seed=1;seed<=16;seed++){
 const step=start('concert',seed);
 let p=step({alt:true}),seq=[],replayed=false;
 assert.match(p.flash,/重新/);
 for(let j=0;j<650&&!p.finish;j++){
  const m=p.hint.match(/第 (\d) 拍 · (.) 区/);
  if(m)seq[Number(m[1])-1]='一二三四'.indexOf(m[2]);
  if(p.ready){
   const index=+p.hint.match(/第 (\d) 拍/)[1]-1;
   assert.ok(seq.length===3+p.count&&seq[index]!==undefined);
   if(!replayed){
    p=step({hit:'section'+((seq[index]+1)%4)});
    assert.match(p.flash,/错|误/);replayed=true;seq=[];continue
   }
   const current='一二三四'.indexOf(p.detail.split(' ')[1]);
   if(seed%2)p=step({hit:'section'+seq[index]});
   else p=step(current===seq[index]?{action:true}:{tapX:1});
   if(p.flash.includes('成功'))seq=[]
  }else p=step()
 }
 assert.equal(p.finish,'win');assert.equal(p.count,3)
}
console.log('剧场与音乐厅两项挑战共 32 局通过，含横竖屏点选、追光移动、座区记忆、错拍重看和键盘操作。');
