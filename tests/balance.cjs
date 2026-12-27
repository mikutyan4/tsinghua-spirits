'use strict';
// Two player-side fighters, both orders. An even mix of rush, charge and
// reactive play, at three milestones. A tie at 40 turns awards half a win.
const assert=require('node:assert/strict');
const L=require('../src/league.js');
const E=require('../src/ecology.js');
function pick(a,d,style){
 const heavy=a.stage===2&&a.energy>=3;
 if(heavy)return 'ultimate';
 if(style&&L.damage(a,d,'attack',0)>=d.hp)return 'attack';
 if(!a.cool&&style){
  if(style===1&&(a.hp/a.max<.36||d.stage===2&&d.energy>=3))return 'guard';
  if(style===2&&(a.stage===2||a.energy===0))return 'guard';
 }
 return a.energy?'skill':'attack'
}
function pair(i,j,lv,left,right,profile){
 let a=L.unit(i,lv,1,profile),d=L.unit(j,lv,1,profile),block=1;
 for(let n=0;n<40;n++){
  const move=pick(a,d,n%2===0?left:right);
  L.resolveStrike(a,d,move,0,block);
  if(d.hp<=0)return 1-n%2;
  block=move==='guard'?.22:1;
  const tmp=a;a=d;d=tmp
 }
 return .5
}
module.exports=pair;
if(require.main===module)run();
function run(){
 // Keep the seven full cohorts comparable across versions. guardianBalance
 // tests each guardian against this same opponent set and all other guardians.
 const roster=L.book.slice(0,L.ordinary);
 assert.equal(roster.length,147);
 const score=roster.map(()=>0);
 let games=0,ties=0;
 const by=(arr,group,names)=>{
  const values=names.map(()=>[0,0]);
  for(const b of roster){const v=values[group(b)];v[0]+=arr[b.id];v[1]++}
  const rates=values.map(([value,n])=>100*value/n);
  console.log(names.map((name,i)=>name+' '+rates[i].toFixed(2)+'%').join('　'));
  return rates
 };
 const levels=[4,12,25];
 const n=roster.length;
 for(const lv of levels){
  const result=score.map(()=>0);
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)for(let left=0;left<3;left++)for(let right=0;right<3;right++){
   const win=pair(i,j,lv,left,right);
   result[i]+=win;result[j]+=1-win;
   games++;ties+=+(win===.5)
  }
  for(let i=0;i<n;i++)score[i]+=result[i]/(18*n*levels.length);
  if(process.argv.includes('--detail')){
   const row=result.map(v=>v/(n*18));
   console.log('Lv.'+lv);
   by(row,b=>b.role,L.roles);by(row,b=>b.family,E.families)
  }
 }
 console.log(games+' 场同级模拟，'+ties+' 场平局');
 const roles=by(score,b=>b.role,L.roles),families=by(score,b=>b.family,E.families);
 const ranked=roster.slice().sort((a,b)=>score[a.id]-score[b.id]);
 console.log([...ranked.slice(0,3),...ranked.slice(-3)].map(b=>b.names[2]+' '+(score[b.id]*100).toFixed(2)+'%').join('　'));
 assert.ok([...roles,...families].every(v=>v>=45&&v<=55),'定位或生态群偏离 45–55%');
 assert.ok(score.every(v=>v>=.38&&v<=.62),'单个物种偏离 38–62%');
}
