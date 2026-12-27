'use strict';
const assert=require('node:assert/strict'),T=require('../campus/three.js');
const cafe=require('../src/cafeRoom.js'),menu=require('../src/canteen.js');
const factory=require('../src/studioKit.js');

const seen=new Set(),palettes=new Set(),specials=new Map();
function serve(hall,seed){
 const root=new T.Group(),site=menu.halls[hall].label,touch=!!(seed%2);
 root.position.set(217,.28,-677);root.rotation.y=seed*.23;
 const eye=new T.PerspectiveCamera(48,touch?390/844:16/9,.095,640);
 const kit=factory({T,eye,root});
 const sim=cafe.create({T,root,kit,eye,seed,site});
 kit.camera();root.updateWorldMatrix(true,true);
 const step=(input={},dt=.08)=>{
  const h=sim.update(dt,input);
  assert.ok(Number.isInteger(h.score)&&h.score>=160&&h.score<=1200);
  assert.ok(h.hint&&h.hint.length<=23&&h.detail.length<30&&h.metric.length<=8);
  assert.equal(h.total,3);return h
 };
 const pick=name=>{
  const p=root.getObjectByName(name).getWorldPosition(new T.Vector3()).project(eye);
  assert.ok(Math.abs(p.x)<.86&&Math.abs(p.y)<.82,name);
  return kit.hit(p.x,p.y)
 };
 const names=menu.dishes.filter(d=>d.hall===hall&&root.getObjectByName(d.name)).map(d=>d.name);
 assert.equal(names.length,3);names.forEach(n=>seen.add(n));
 if(seed===1){
  const wall=root.children.find(m=>m.isInstancedMesh);
  const color=new T.Color();wall.getColorAt(0,color);
  palettes.add(color.getHex())
 }
 assert.equal(pick('出餐铃'),'bell');
 assert.equal(pick('出餐'),'bell');
 names.forEach((name,i)=>{
  assert.equal(pick(name),'dish'+i);
  assert.equal(pick(name+'样品'),'dish'+i);
  if(hall>=3&&seed===1){
   const sample=root.getObjectByName(name+'样品');
   const servings=root.children.filter(o=>o.name==='装盘 '+name);
   assert.equal(servings.length,2);
   // Compare geometry separately from hall-specific rim colours.
   const signature=sample.children.map((o,j)=>{
    assert.ok(o.isInstancedMesh&&o.instanceMatrix.array.every(Number.isFinite));
    assert.ok(o.instanceColor.array.every(Number.isFinite));
    for(const serving of servings){
     assert.deepEqual(serving.children[j].instanceMatrix.array,o.instanceMatrix.array);
     assert.deepEqual(serving.children[j].instanceColor.array,o.instanceColor.array)
    }
    return [o.geometry.type,...o.instanceMatrix.array]
   });
   specials.set(name,JSON.stringify(signature))
  }
 });
 let hud=step({},0);
 assert.deepEqual(hud,step({action:true,hit:'bell'},0));
 const orders=[];
 const wrong=seed%4<2;
 for(let round=0;round<3;round++){
  const text=hud.hint;
  assert.match(text,/^还差 /);
  const requested=text.slice(3).split('、').map(s=>names.indexOf(s)).sort();
  assert.equal(requested.length,round===0?2:3);
  assert.equal(new Set(requested).size,round===2?3:2);
  assert.ok(requested.every(i=>i>=0));
  orders.push(requested);
  const before=step({alt:true});
  assert.equal(before.count,round);assert.match(before.flash,/还差/);
  if(!round&&wrong){
   const bad=names.find((name,i)=>!requested.includes(i));
   hud=step({hit:pick(bad)});
   assert.match(hud.flash,/用不上/);assert.equal(hud.hint,text)
  }
  for(const [j,i] of requested.entries()){
   if(touch)hud=step({hit:pick(names[i])});
   else{
    let selected=names.indexOf(hud.detail.split(' · ')[0]);
    assert.ok(selected>=0);
    while(selected!==i){
     const tapX=Math.sign(i-selected);
     hud=step({tapX});selected+=tapX
    }
    hud=step({action:true})
   }
   assert.equal(hud.ready,j===requested.length-1);
   for(let t=0;t<7;t++)hud=step();
   assert.equal(root.children.filter(o=>o.name.startsWith('装盘 ')&&o.visible).length,j+1)
  }
  hud=step(touch?{hit:pick('出餐')}:{alt:true});
  assert.match(hud.flash,/出餐/);
  assert.deepEqual(step({},0),step({action:true,hit:'dish2'},0));
  for(let t=0;t<12;t++)hud=step();
  assert.equal(hud.count,round+1)
 }
 assert.equal(hud.finish,'win');assert.ok(hud.summary.startsWith(site));
 assert.equal(hud.score===1200,!wrong);
 assert.deepEqual(hud,step({action:true,alt:true}));
 return orders.join('/')
}
for(let hall=0;hall<menu.halls.length;hall++){
 const runs=new Set(Array.from({length:32},(_,i)=>serve(hall,i+1)));
 assert.ok(runs.size>=10);
 assert.equal(serve(hall,22),serve(hall,22))
}
assert.equal(seen.size,menu.dishes.filter(d=>d.hall>=0).length);
assert.equal(palettes.size,menu.halls.length);
assert.deepEqual([...specials.keys()],menu.dishes.slice(12).map(d=>d.name));
assert.equal(new Set(specials.values()).size,12);
console.log(menu.halls.map(h=>h.label).join('、')+'档口配餐各 32 局通过，含 '+seen.size+' 道菜、样品与实物一致性、键鼠、触控、错配、暂停与重玩。');
