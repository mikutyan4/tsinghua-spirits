'use strict';
// Solve the same labels and diagrams a player sees. No private game state.
const assert=require('node:assert/strict');
const LabA=require('../src/labA.js');
const ints=str=>str.split('，').map(Number);
const adjacent=(i,d,n)=>{
 const x=i%n+[0,1,0,-1][d],y=Math.floor(i/n)+[-1,0,1,0][d];
 return x<0||y<0||x>=n||y>=n?-1:y*n+x
};
const solvers={
 0(html){
  const board=[...html.matchAll(/aria-label="([车旗空墙])"/g)].map(m=>m[1]);
  const q=[[board.indexOf('车'),[],[]]],seen=new Set();
  for(const [pos,flags,path] of q){
   if(flags.length===2)return path;
   const key=[pos,...flags].join();if(seen.has(key))continue;
   seen.add(key);
   for(let d=0;d<4;d++){
    let i=pos;const found=flags.slice();
    while(true){
     const j=adjacent(i,d,5);if(j<0||board[j]==='墙')break;
     i=j;if(board[i]==='旗'&&!found.includes(i))found.push(i)
    }
    if(i!==pos)q.push([i,found,path.concat(['up','right','down','left'][d])])
   }
  }
 },
 1(html,seed){
  const game=LabA[1].create(seed);
  return Array.from({length:6},()=>{
   const [,h,w,target]=game.html().match(/当前 (\d) 层，风力 ([+-]?\d)，目标 (\d) 层/);
   const action=['dive','hold','rise'][target-h-w+1];game.act(action);return action
  })
 },
 6(html){
  const goal=ints(html.match(/aria-label="目标 ([^。]+)/)[1]);
  const signals=[...html.matchAll(/波形 ([^"]+)"/g)].map(m=>ints(m[1]));
  for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)
   if(goal.every((v,k)=>v===signals[i][k]+signals[j][k]))return ['ch'+i,'ch'+j,'emit']
 },
 8(html){
  const a=[...html.matchAll(/轴 \d 朝(.)/g)].map(m=>'上右下左'.indexOf(m[1]));
  for(let i=0;i<256;i++){
   const n=a.map((_,j)=>i>>2*j&3);
   if(a.every((v,j)=>(v+n[j]-(n[j-1]||0)-(n[j+1]||0))%4===0))
    return n.flatMap((v,j)=>Array(v).fill('g'+j))
  }
 },
 9(html){
  const [,side,n,a,b,c]=html.match(/木料固定力矩 (左|右)(\d+).*?〔(\d)〕<\/b> (\d) (\d)/);
  const slots=[-3,-2,-1,1,2,3];
  for(const i of slots)for(const j of slots)for(const k of slots){
   if(i!==j&&i!==k&&j!==k&&i*a+j*b+k*c===n*(side==='左'?1:-1))return [i,j,k].map(s=>'s'+slots.indexOf(s)).concat('test')
  }
 },
 10(html){
  const pipes=[...html.matchAll(/水管 \d (..)/g)].map(m=>[...m[1]].map(c=>'上右下左'.indexOf(c)));
  let best;
  function trace(i,entry,visited,actions){
   if(i<0||visited.includes(i)||(best&&actions.length>=best.length))return;
   for(let k=0;k<4;k++){
    const ends=pipes[i].map(d=>(d+k)%4);
    if(!ends.includes(entry))continue;
    const exit=ends.find(d=>d!==entry),path=actions.concat(Array(k).fill('p'+i));
    if(i===8&&exit===2){if(!best||path.length<best.length)best=path}
    else trace(adjacent(i,exit,3),(exit+2)%4,visited.concat(i),path)
   }
  }
  trace(0,0,[],[]);return best
 },
 17(html){
  const net=ints(html.match(/净变化 ([^"]+)"/)[1]);
  function schedule(i,battery,stock){
   if(battery<0||battery>5)return;
   if(i===6)return battery>=1?[]:undefined;
   for(let fee=0;fee<=Math.min(1,stock);fee++){
    const tail=schedule(i+1,battery+net[i]+3*fee,stock-fee);
    if(tail)return [fee?'boost':'pass',...tail]
   }
  }
  return schedule(0,3,2)
 }
};
assert.deepEqual(Object.keys(LabA),Object.keys(solvers));
for(const [id,lab] of Object.entries(LabA)){
 const variants=new Set();
 for(let seed=1;seed<=100;seed++){
  const g=lab.create(seed),html=g.html(),label=lab.title+' #'+seed;
  variants.add(html);
  assert.equal(html,lab.create(seed).html());
  assert.equal(g.act('bad-token'),undefined);assert.equal(g.html(),html);
  const path=solvers[id](html,seed);assert.ok(path?.length,label);
  for(const [idx,token] of path.entries()){
   const button=g.html().match(new RegExp('<button [^>]*data-do="lab:'+token+'"[^>]*>'));
   assert.ok(button&&!button[0].includes(' disabled'),label+' '+token);
   assert.equal(g.act(token),idx===path.length-1?'win':undefined,label+' '+path.join(' '))
  }
  const final=g.html();assert.equal(g.act(path[0]),undefined);assert.equal(g.html(),final);
  if(seed===1)console.log(lab.title+' #1  '+path.join(' '))
 }
 assert.ok(variants.size>8,lab.title)
}
for(const [id,moves] of Object.entries({
 0:'up down up down up',1:'dive dive dive',6:'ch0 ch1 emit ch0 ch1 emit',
 8:'g0 g0 g0 g0 g0 g0 g0',9:'s0 s1 s2 test',10:'p0 p0 p0 p0 p0 p0 p0 p0',17:'pass pass pass pass'
})){
 const g=LabA[id].create(1),path=moves.split(' ');
 for(const [idx,t] of path.entries())assert.equal(g.act(t),idx===path.length-1?'fail':undefined);
 const terminal=g.html();assert.equal(g.act(path[0]),undefined);assert.equal(g.html(),terminal)
}
for(const [id,choose,cancel] of [[6,'ch2','ch2'],[9,'s0','undo']]){
 const g=LabA[id].create(1),initial=g.html();
 g.act(choose);assert.notEqual(g.html(),initial);g.act(cancel);assert.equal(g.html(),initial)
}
console.log('7 个实验各 100 个种子通过，所有解均可从可见控件完成，失败、撤回和终局保护通过。')
