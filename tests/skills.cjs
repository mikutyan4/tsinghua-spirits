'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const T=require('../campus/three.js');
const book=require('../src/league.js').book.slice(0,147); // The five pacts have dedicated guardianCasts tests.
const createSpectacle=require('../src/spectacle.js');
const create=vm.runInNewContext(fs.readFileSync(require.resolve('../src/models.js'),'utf8')+
 '\ncreateFamiliar',{SpiritFamilies:globalThis.SpiritFamilies});
for(let family=0;family<7;family++)require('../src/cast'+family+'.js');
const casts=globalThis.SpiritCasts;
assert.equal(Object.keys(casts).length,7);
assert.equal(book.length,147);
for(const group of Object.values(casts))assert.equal(group.length,21);

// Use the same batch across spells, including when seeking backwards in the viewer.
const parent=new T.Group(),fx=createSpectacle(T,parent),mesh=parent.children[0];
const {geometry}=fx,{position,tint,effect}=geometry.attributes;
const names=new Set(),paths=new Set(),motions=new Set();
let peak=0;
function checkFrame(n,label){
 assert.ok(Number.isInteger(n)&&n>=0&&n%3===0,label);
 assert.equal(geometry.drawRange.start,0,label);
 assert.equal(geometry.drawRange.count,n,label);
 assert.equal(mesh.visible,n>0,label);
 peak=Math.max(peak,n);
 for(const a of [position,tint,effect]){
  assert.ok(n<=a.count,label+' 超出顶点缓冲区');
  assert.equal(a.updateRanges[0].count,n*a.itemSize,label);
  for(let i=0;i<n*a.itemSize;i++){
   const v=a.array[i];
   if(!Number.isFinite(v)||a===tint&&(v<0||v>1))assert.fail(label+' 顶点属性无效 '+i);
  }
 }
}
function pose(joints){
 const result=[];
 for(const joint of joints){
  joint.updateMatrix();
  result.push(...joint.matrix.elements);
 }
 return result
}
const near=(a,b)=>a.every((v,i)=>v===b[i]||Math.abs(v-b[i])<1e-6);
const rounded=a=>a.map(v=>Math.round(v*1000)).join(',');
const movement=({position:b,rotation:g})=>Math.hypot(b.x,b.y,b.z,g.x,g.y,g.z);
for(const {id,family,school,ult} of book){
 const spell=casts[family][school];
 assert.equal(spell.name,ult);
 assert.ok(!names.has(ult),ult);
 names.add(ult);
 const {color,contact,end}=spell;
 assert.ok(Number.isInteger(color)&&color>=0&&color<=0xffffff,ult);
 assert.ok(contact>=780&&contact<=1300&&end-contact>=500&&end-contact<=900,ult);
 const model=create(T,id,2,false),body=new T.Group(),joints=[];
 model.traverse(o=>{if(o.name.startsWith('joint-'))joints.push(o)});
 // Freeze the idle clock so wing beats and blinking cannot simulate a cast.
 const clock=.73;
 model.userData.animate(clock);
 const idle=pose(joints),path=[],motion=[];
 for(const sign of [1,-1]){
  const from={model,body,sign,x:-2*sign,y:.11-.12*sign},to={x:2*sign,y:.11+.12*sign};
  let rest,last,fullMotion,fullAlpha;
  for(let frame=0;frame<=32;frame++){
   const step=sign===1?frame:32-frame,p=Math.min(1,step/20),r=Math.max(0,(step-20)/12);
   const label=ult+' '+sign+' / '+step;
   const n=fx.draw(spell,from,to,p,r,false,clock);
   checkFrame(n,label);
   let alpha=0,left=Infinity,right=-Infinity,low=Infinity,high=-Infinity;
   for(let i=0;i<n;i++){
    const a=tint.getW(i);
    alpha=Math.max(alpha,a);
    if(a<.15)continue;
    const x=sign*position.getX(i),y=position.getY(i)-from.y-(to.y-from.y)*T.MathUtils.clamp((x+2)/4,0,1);
    left=Math.min(left,x);right=Math.max(right,x);
    low=Math.min(low,y);high=Math.max(high,y);
   }
   const {position:b,rotation:g}=body,dx=b.x*sign;
   const actor=[dx,b.y-(to.y-from.y)*T.MathUtils.clamp(dx/4,0,1),g.x,g.y*sign,g.z*sign];
   const current=pose(joints);
   assert.ok(actor.every(Number.isFinite)&&current.every(Number.isFinite),label);
   if(last)assert.ok(actor.every((v,i)=>Math.abs(v-last[i])<1),label+' 动作跳变');
   last=actor;
   if(!frame)rest=current;
   if(step===0||step===32){
    assert.equal(alpha,0,label);
    assert.ok(actor.every(v=>Math.abs(v)<1e-6)&&near(current,rest),label+' 未复位');
   }
   if(step===5||step===14||step===20){
    assert.ok(actor.some(v=>Math.abs(v)>.01),label+' 缺少角色动作');
    if(step===5)assert.ok(!near(current,rest),label+' 关节未参与蓄力');
    else assert.ok(alpha>.5&&right>left&&high>low,label+' 缺少可见特效');
    if(step===20)assert.ok(left<2&&right>2&&low<.7&&high>-.7,label+' 未命中目标');
   }
   if(step===14){fullMotion=movement(body);fullAlpha=alpha}
   const bounds=[left,right,low,high];
   if(sign===1){
    path.push(bounds);
    motion.push(actor);
   }else{
    assert.ok(near(bounds,path[step]),label+' 特效镜像');
    assert.ok(near(actor,motion[step]),label+' 动作镜像');
   }
  }
  const count=fx.draw(spell,from,to,.7,0,true,clock);
  checkFrame(count,ult);
  let dimmed=0;
  for(let i=0;i<count;i++)dimmed=Math.max(dimmed,tint.getW(i));
  assert.ok(dimmed>0&&dimmed<fullAlpha,ult+' 特效亮度未降低');
  assert.ok(movement(body)<fullMotion&&near(pose(joints),idle),ult+' 减弱动态效果');
  fx.hide();
  assert.equal(mesh.visible,false);
 }
 const trajectory=path.map(rounded).join('|'),gesture=motion.map(rounded).join('|');
 assert.ok(!paths.has(trajectory),ult+' 特效轨迹重复');
 assert.ok(!motions.has(gesture),ult+' 角色动作重复');
 paths.add(trajectory);motions.add(gesture);
}
console.log('7 组 147 招专属技双向播放、镜像、动作复位与减弱动态效果通过，单帧最多 '+peak+' 个顶点。');
