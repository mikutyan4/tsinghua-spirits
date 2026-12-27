'use strict';
const assert=require('node:assert/strict');
const T=require('../campus/three.js');
const rooms=require('../src/studyRooms.js');
const kitFactory=require('../src/studioKit.js');

function play(id,seed){
 const root=new T.Group();
 root.position.set(375,.28,-458);root.rotation.y=seed*.45;
 const eye=new T.PerspectiveCamera(52,seed%2?390/844:16/9,.095,640);
 const kit=kitFactory({T,root,eye});
 const game=rooms[id].create({T,root,eye,kit,seed,id,site:'清华园'});
 kit.camera();root.updateWorldMatrix(true,true);
 const tap=(input={},dt=.09)=>{
  const r=game.update(dt,input);
  assert.ok(r.count>=0&&r.count<=r.total);
  assert.ok(r.hint&&r.hint.length<=23&&r.detail.length<30&&r.metric.length<=8);
  assert.ok(Number.isInteger(r.score)&&r.score>=0&&r.score<=1200);
  return r
 };
 let hud=tap({},0);
 assert.deepEqual(hud,tap({tapX:1,action:true,alt:true},0));
 const pick=(o)=>{
  const p=o.getWorldPosition(new T.Vector3()).project(eye);
  assert.ok(Math.abs(p.x)<.85&&Math.abs(p.y)<.82);
  return kit.hit(p.x,p.y)
 };
 const tick=n=>{for(let i=0;i<n;i++)hud=tap()};
 const byName=name=>root.children.find(o=>o.visible&&o.name===name);
 if(id==='labcourse'){
  const aims=[];
  const read=text=>text.match(/-?\d+/g).map(Number);
  const input=(axis,dir)=>{hud=tap({[axis]:dir})};
  for(let j=0;j<8;j++)input('tapX',-1);
  hud=tap({action:true});tick(20);assert.equal(hud.count,0);
  for(let j=0;j<3;j++){
   const bin=hud.hint.slice(0,2),token=pick(byName(bin));
   assert.match(token,/^bin[012]$/);
   const [az,angle]=read(tap({alt:true}).detail);
   aims.push(bin,az,angle);
   if(seed%2)hud=tap({hit:token});
   for(let n=0;n<16&&read(hud.hint)[0]!==az;n++)input('tapX',Math.sign(az-read(hud.hint)[0]));
   assert.equal(read(hud.hint)[0],az);
   for(let n=0;n<8&&read(hud.hint)[1]!==angle;n++){
    const dir=Math.sign(angle-read(hud.hint)[1]);
    if(seed%2)hud=tap({hit:pick(byName(dir>0?'仰角 ＋':'仰角 −'))});
    else input('tapY',dir)
   }
   assert.ok(hud.ready);hud=tap({action:true});assert.match(hud.detail,/飞行中/);
   tick(20);assert.equal(hud.count,j+1)
  }
  assert.equal(hud.finish,'win');assert.equal(hud.metric,'4 投');
  return aims.join()
 }
 if(id==='museum'){
  const codes=root.children.filter(o=>o.name.startsWith('卯 ')).map(o=>o.name.slice(2));
  const beams=root.children.filter(o=>o.name.startsWith('榫头 '));
  const layout=codes.concat(beams.map(o=>o.name));
  let turns=0;
  for(const [j,code] of codes.entries()){
   const dest=beams.findIndex(o=>o.name.endsWith(code));
   assert.ok(dest>=0);
   if(!j){
    if(hud.ready)hud=tap({tapY:1});
    assert.ok(tap({action:true}).flash);
    assert.match(tap({alt:true}).detail,/第/)
   }
   if(seed%2){
    const sign=root.children.find(o=>o.visible&&o.name.startsWith('榫 ')&&o.position.x===beams[dest].position.x);
    const token=pick(sign);assert.equal(token,'beam'+dest);
    if(!hud.hint.endsWith(sign.name.slice(2)))hud=tap({hit:token})
   }else{
    const other=code.split('').reverse().join('');
    for(let n=0;n<3&&!hud.hint.endsWith(code)&&!hud.hint.endsWith(other);n++)hud=tap({tapX:1})
   }
   if(!hud.ready){hud=tap(seed%2?{hit:pick(beams[dest])}:{tapY:1});turns++}
   assert.ok(hud.ready);assert.ok(hud.hint.endsWith(code));
   hud=tap({action:true});assert.match(hud.flash,/吻合/);tick(11);
   assert.equal(hud.count,j+1);
   assert.equal(beams[dest].position.x,(j-1)*3.26);
   assert.ok(Math.abs(beams[dest].position.z+1.84)<1e-5)
  }
  assert.equal(hud.finish,'win');assert.ok(turns>0);
  return layout.join()
 }
 const classroom=id==='classroom',mode=classroom?'desk':'shelf';
 const targets=root.children.filter(o=>o.name.startsWith(mode));
 const tags=root.children.filter(o=>classroom?/^(\d\d|×)$/.test(o.name):o.name.includes('–'));
 assert.equal(targets.length,12);assert.equal(tags.length,12);
 tags.forEach((tag,i)=>{
  assert.equal(pick(tag),mode+i);
  assert.equal(pick(targets[i]),mode+i)
 });
 // Use the clues and the actual 3D signs. Even seeds use keyboard controls,
 // odd seeds click the projected seat numbers and shelf labels.
 const walk=(a,b)=>b%4!==a%4?{tapX:Math.sign(b%4-a%4)}:{tapY:Math.sign(a-b)};
 if(classroom){
  hud=tap({action:true});assert.match(hud.flash,/座号不对/);
  hud=tap({hit:pick(tags.find(t=>t.name==='×'))});assert.equal(hud.count,0);
  const current=()=>tags.findIndex(t=>Number(t.name)===Number(hud.hint.match(/当前 (\d+)/)[1]));
  for(let round=0;round<3;round++){
   const [a,sign,b]=hud.hint.split(' '),number=sign==='+'?+a + +b:sign==='−'?a-b:a/b;
   const seat=tags.findIndex(t=>+t.name===number);
   assert.ok(seat>=0);
   for(let j=0;j<8&&!hud.ready;j++){
    const from=current();
    const help=tap({alt:true}).detail.match(/下一桌 (\d+)/);
    const dest=tags.findIndex(t=>+t.name===Number(help[1]));
    hud=tap(seed%2?{hit:pick(tags[dest])}:walk(from,dest));
    assert.equal(current(),dest);
    tick(3)
   }
   assert.equal(current(),seat);
   assert.ok(hud.ready);
   hud=tap(seed%2?{hit:pick(tags[seat])}:{action:true});
   assert.match(hud.flash,/签到成功/);tick(6);assert.equal(hud.count,round+1)
  }
 }else{
  let cursor=5;
  for(let round=0;round<4;round++){
   const [,letter,digits]=hud.hint.match(/([IOT])(\d+)/);
   const dest=tags.findIndex(t=>{
    const [,prefix,lo,hi]=t.name.match(/([IOT]) (\d+)–(\d+)/);
    return letter===prefix&&+digits>=+lo&&+digits<=+hi
   });
   assert.ok(dest>=0);
   if(!round){
    cursor=(dest+1)%12;hud=tap({hit:pick(tags[cursor])});
    assert.ok(hud.flash&&!hud.ready);assert.match(tap({alt:true}).detail,/排/)
   }
   if(seed%2)hud=tap({hit:pick(tags[dest])});
   else{
    while(cursor!==dest){
     const key=walk(cursor,dest);
     cursor+=(key.tapX||0)-4*(key.tapY||0);hud=tap(key)
    }
    assert.ok(hud.ready);
    hud=tap({action:true})
   }
   assert.match(hud.flash,/归架/);tick(8);assert.equal(hud.count,round+1)
  }
 }
 assert.equal(hud.finish,'win');assert.ok(hud.summary);
 assert.deepEqual(hud,tap({action:true}));
 return tags.map(o=>o.name).join()
}
for(const id of Object.keys(rooms)){
 const maps=new Set(Array.from({length:32},(_,i)=>play(id,i+1)));
 assert.ok(maps.size>30);
 assert.equal(play(id,31),play(id,31))
}
console.log('阶梯传签、索书归架、粉笔投篮、木构修复各 32 局通过，含横竖屏点选、键盘、误操作、提示、暂停与重玩。');
