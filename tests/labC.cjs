'use strict';
// Reconstruct solutions from the displayed clues, without a hidden answer key.
const assert=require('node:assert/strict');
const labs=require('../src/labC.js');
const range=n=>Array.from({length:n},(_,i)=>i);
const buttons=html=>[...html.matchAll(/<button [^>]*data-do="lab:([a-zA-Z0-9-]+)"([^>]*)>([\s\S]*?)<\/button>/g)]
 .filter(m=>!m[2].includes('disabled')).map(m=>m[1]);

function cloth(html){
 const tiles=[...html.matchAll(/viewBox="(\d+) (\d+) 100 100"/g)].map(([,x,y])=>(+x+3*y)/100);
 const route=[];
 assert.equal(tiles.length,6);
 for(let i=0;i<6;i++){
  const j=tiles.indexOf(i);
  if(i===j)continue;
  route.push('p'+i,'p'+j);[tiles[i],tiles[j]]=[tiles[j],tiles[i]]
 }
 assert.ok(route.length>0&&route.length<=10);
 return route
}
function facade(html){
 const heights=[...html.matchAll(/>0\/(\d)<\/text>/g)].map(m=>+m[1]);
 const [left,,total,,right]=heights;
 return [...Array(left).fill('b0'),...Array(total-left-right).fill('b1'),...Array(right).fill('b2'),'check']
}
function pond(html,win=true){
 const [a,b]=[...html.matchAll(/现有(\d)格/g)].map(m=>+m[1]);
 const flow=[...html.matchAll(/>\+(\d)<\/b>/g)].map(m=>+m[1]);
 assert.equal(flow.length,6);
 function visit(x,y,i,route){
  if(Math.min(x,y)<1||Math.max(x,y)>7)return win?null:route;
  if(i===6)return win?route:null;
  return visit(x-1+flow[i],y-1,i+1,[...route,'w0'])||visit(x-1,y-1+flow[i],i+1,[...route,'w1'])
 }
 return visit(a,b,0,[])
}
function birds(html,other){
 const positions=Object.fromEntries([...html.matchAll(/lab:(v\d)[^>]*><svg[^]*?<\/svg>([^<]+)<\/button>/g)].map(m=>[m[2],m[1]]));
 other.act('hide');
 return ['hide',...other.html().match(/路线　([^<]+)/)[1].split(' → ').map(name=>positions[name])]
}
function court(html,win=true){
 const [,who,site]=html.match(/>(..)说「[^，]+，我一直在([^。]+)。/);
 const clips=[...html.matchAll(/lab:(e\d)[^>]*>(..) · (.+?)<small>\d+:(\d+) – \d+:(\d+)<\/small>/g)];
 assert.equal(clips.length,6);
 for(const x of clips)for(const y of clips)for(const z of clips){
  if(new Set([x,y,z]).size!==3)continue;
  const records=[x,y,z];
  const covered=range(6).every(i=>records.some(([,token,n,s,l,r])=>n===who&&s===site&&l<=i*5&&r>i*5));
  if(covered===win)return [...records.map(m=>m[1]),'file']
 }
}
function paper(html){
 const free=buttons(html).filter(t=>t.startsWith('n')).map(t=>+t.slice(1));
 const sizes=html.match(/稿件顺序　(.+?)<\/div>/)[1].split(/[^\u4e00-\u9fff]+/).filter(Boolean).map(s=>s.length);
 assert.equal(free.length,8);assert.equal(sizes.length,3);
 function place(blank,k,step){
  if(!blank.length)return [];
  for(const start of blank)for(const d of [1,4]){
   const cells=range(sizes[k]).map(j=>start+j*d);
   if(cells.some(i=>!blank.includes(i)||d===1&&Math.floor(i/4)!==Math.floor(start/4)))continue;
   const tail=place(blank.filter(i=>!cells.includes(i)),k+1,d);
   if(tail)return [...(d===step?[]:['turn']),'n'+start,...tail]
  }
 }
 return place(free,0,1)
}
function poem(html){
 const line=[...html.matchAll(/<span style="color:[^>]*>(.)<\/span>/g)].map(m=>m[1]);
 const tiles=[...html.matchAll(/lab:s\d+"[^>]*>(.)<\/button>/g)].map(m=>m[1]);
 assert.equal(line.length,10);assert.equal(tiles.length,16);
 function walk(path){
  if(path.length===line.length)return path.map(i=>'s'+i);
  const j=path.at(-1);
  for(const [i,c] of tiles.entries()){
   if(c!==line[path.length]||path.includes(i))continue;
   if(path.length&&Math.abs(i%4-j%4)+Math.abs(Math.floor(i/4)-Math.floor(j/4))!==1)continue;
   const end=walk([...path,i]);
   if(end)return end
  }
 }
 return walk([])
}
const solve={5:cloth,11:facade,12:pond,14:birds,18:court,19:paper,20:poem};
function play(game,moves,expected){
 for(const [i,t] of moves.entries()){
  assert.ok(buttons(game.html()).includes(t),'Inactive action '+t);
  assert.equal(game.act(t),i===moves.length-1?expected:undefined)
 }
 const final=game.html();
 for(const t of moves)assert.equal(game.act(t),undefined);
 assert.equal(game.html(),final)
}
for(const [id,solveBoard] of Object.entries(solve)){
 const lab=labs[id],boards=new Set();
 for(let seed=1;seed<=100;seed++){
  const game=lab.create(seed),html=game.html();
  boards.add(html);
  assert.equal(lab.create(seed).html(),html);
  assert.equal(game.act('unknown'),undefined);
  assert.equal(game.html(),html);
  const route=+id===14?birds(html,lab.create(seed)):solveBoard(html);
  assert.ok(route?.length,'No path for '+lab.title+' #'+seed);
  play(game,route,'win');
  if(seed===1)console.log(lab.title+'　'+route.join(' '));
 }
 assert.ok(boards.size>=6,lab.title+' needs more variation')
}
function lose(id,moves){play(labs[id].create(1),moves,'fail')}
lose(5,Array(6).fill(['p0','p1']).flat());
lose(11,['b0','undo','b1','b1','b1','b1','check']);
lose(12,pond(labs[12].create(1).html(),false));
const spots=birds(labs[14].create(1).html(),labs[14].create(1));
lose(14,['hide',spots[2],spots[3]]);
lose(18,court(labs[18].create(1).html(),false));
lose(19,['n3','n3','n3']);
const wrong=poem(labs[20].create(1).html())[1];
lose(20,[wrong,wrong,wrong]);
console.log('七馆各 100 局可解，换题、重复渲染、失败及结算锁定检查通过。');
