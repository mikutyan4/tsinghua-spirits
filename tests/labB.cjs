'use strict';
const assert=require('node:assert/strict');
const season=require('../src/season.js');
const labs=require('../src/labB.js');
assert.deepEqual(Object.keys(labs),['2','3','4','7','13','15','16']);

// Work exclusively through the public UI. Replaying a path must reconstruct
// the same board without mutating a previous session or relying on a clock.
function choices(html){
 const buttons=[...html.matchAll(/<button\b[^>]*>/g)].map(m=>m[0]);
 assert.ok(buttons.every(tag=>/data-do="lab:[a-zA-Z0-9-]+"/.test(tag)));
 return buttons.filter(tag=>!tag.includes('disabled')).map(tag=>tag.match(/lab:([a-zA-Z0-9-]+)/)[1])
}
function replay(id,seed,moves){
 const session=labs[id].create(seed);
 let status;
 for(const move of moves){
  assert.equal(status,undefined);
  status=session.act(move)
 }
 return {session,status}
}
function solve(id,seed,moves=[]){
 const {session,status}=replay(id,seed,moves);
 if(status==='win')return moves;
 if(status==='fail')return;
 assert.ok(moves.length<12);
 for(const token of choices(session.html())){
  if(token==='undo')continue;
  // Rotations, switches and pair changes commute. Only try each
  // combination once, in sorted order, and skip full cycles.
  const limit={13:2,15:3,16:1}[id];
  if(limit&&(token<moves.at(-1)||moves.filter(x=>x===token).length>=limit))continue;
  const path=solve(id,seed,moves.concat(token));
  if(path)return path
 }
}
for(const [id,lab] of Object.entries(labs)){
 assert.ok(lab.title.length>=2&&lab.title.length<=8&&lab.flavor&&lab.hint);
 let last='';
 for(const seed of [...Array.from({length:100},(_,i)=>i+1),4294967295]){
  const game=lab.create(seed),before=game.html();
  assert.notEqual(last,season.draw(lab,seed,last).initial,lab.title+' 重试换题');
  last=before;
  assert.ok(before.includes('class="lbLab"'));
  assert.doesNotMatch(before,/undefined|NaN|Infinity/);
  assert.equal(before,lab.create(seed).html());
  for(const invalid of ['',null,'exit','x0','mirror7','go9','__proto__'])assert.equal(game.act(invalid),undefined);
  assert.equal(game.html(),before);
  const path=solve(id,seed);
  assert.ok(path,lab.title+' '+seed);
  if(seed===1)console.log(lab.title+' · seed 1 · '+path.join(' → '));
  for(const [i,token] of path.entries()){
   assert.ok(choices(game.html()).includes(token));
   assert.equal(game.act(token),i===path.length-1?'win':undefined);
  }
  const end=game.html();
  assert.doesNotMatch(end,/undefined|NaN|Infinity/);
  assert.equal(game.act(path[0]),undefined);
  assert.equal(game.html(),end);
  if(id==='2'||id==='3'){
   const session=lab.create(seed);
   session.act(path[0]);session.act('undo');
   assert.equal(session.html(),before)
  }
 }
}
for(const [id,moves] of [[2,['go4','go3','go1','go0','go3']],[7,['right','right','right']]]){
 assert.equal(replay(id,1,moves).status,'fail')
}
for(const [id,token] of [[3,'cpu0'],[4,'order0'],[13,'pair0'],[15,'tile1'],[16,'mirror0']]){
 const game=labs[id].create(1);
 let status;
 for(let i=0;i<12&&!status;i++)status=game.act(token);
 assert.equal(status,'fail',labs[id].title);
 const html=game.html();game.act(token);assert.equal(game.html(),html)
}
console.log('7 馆各 101 种种子可解，界面按钮、撤销、重试和终局锁定通过。')
