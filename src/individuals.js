'use strict';
// Each species keeps one training record. Switching to a different individual
// changes its look, innate stats and traversal bonus, never its XP or HP ratio.
const Individuals=(()=>{
 const Y=typeof module!=='undefined'&&module.exports?require('./yearWheel.js'):YearWheel;
 const cap=12;
 const nature=[['勇敢',1.06,.95,1],['沉稳',.95,1.06,1],['轻快',.99,.98,1.14],['温和',1,1.025,1],['好奇',1,1,1.08],['专注',1.025,1,1]];
 const talents=['晨读','夜研','雨行','追风','坚韧'];
 const effects=['早课、课间攻击 +4%','黄昏、晚课攻击 +4%','雨雪中体力 +4%','飞行和游泳速度 +10%','体力 +2%'];
 const hash=n=>{
  n=Math.imul(n^(n>>>16),0x7feb352d);
  n=Math.imul(n^(n>>>15),0x846ca68b);
  return (n^(n>>>16))>>>0
 };
 const day=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
 const fallback=(s,id)=>({roll:hash(s.seed^Math.imul(id+1,1597)),tick:0,site:-2,date:0});
 const list=(s,id)=>s.album?.[id]??(s.xp[id]>=0?[fallback(s,id)]:[]);
 function candidate(s,id,site){
  const tick=Y.stamp(s);
  const roll=hash(s.seed^Math.imul(id+1,8191)^Math.imul(tick+1,17027)^Math.imul(site+11,104729));
  return {roll,tick,site,date:day()}
 }
 function looks(record){
  const {roll,site}=record;
  if(site>=61)return {shiny:false,size:1,roll};
  const shiny=site!==-2&&roll%(site===60?12:64)===0;
  return {shiny,size:.9+(hash(roll^7)%21)*.01,roll}
 }
 function describe(s,id,record=list(s,id)[0]){
  if(id>=147){
   // Unique captures match the mean potential and nature of regular recruits.
   const ratio=s.xp[id]>=0?1.03:1;
   return {nature:'四季守护兽',talent:'契约',effect:'固定潜力 · 攻击和体力各 +3%',power:ratio,hp:ratio,speed:1,size:1,shiny:false}
  }
  if(!record)return {nature:'未相遇',power:1,hp:1,speed:1,size:1,shiny:false,talent:''};
  const look=looks(record),{roll,size}=look;
  const [m,p,h,v]=nature[hash(roll^11)%nature.length],k=hash(roll^19)%talents.length;
  const a=hash(roll^13)%32,d=hash(roll^17)%32;
  const {period,weather}=Y.now(s);
  const attack=k===0&&period<=1||k===1&&period>=5,wet=k===2&&['rain','storm','snow'].includes(weather);
  const power=p*(1+a/620)*(attack?1.04:1),hp=h*(1+d/620)*(wet?1.04:k===4?1.02:1);
  const height=Math.round((65+hash(id+1)%78)*size);
  const weight=Math.round((64+hash(id+1000)%435)*size**3)/10;
  return {...look,nature:m,power,hp,speed:v*(k===3?1.1:1),talent:talents[k],effect:effects[k],height,weight,a,d}
 }
 function canAdd(s,id,r){
  const a=list(s,id);
  return id<147&&a.length<cap&&!a.some(o=>o.roll===r.roll)
 }
 function add(s,id,r,first=false){
  if(id>=147&&(!first||s.xp[id]!==-1||r?.site!==id-147+61))return false;
  const all=first?[]:list(s,id);
  if(!r||all.some(v=>v.roll===r.roll)||all.length>=cap)return false;
  (s.album??={})[id]=[...all,r];
  return true
 }
 function restore(s){
  s.xp.forEach((xp,id)=>{
   if(xp>=0&&!s.album?.[id])(s.album??={})[id]=[fallback(s,id)]
  })
 }
 function choose(s,id,i){
  const a=s.album?.[id];if(!a?.[i])return;
  a.unshift(a.splice(i,1)[0]);return true
 }
 function release(s,id,i){
  const a=s.album?.[id];if(!a?.[i]||i===0||i<0)return;
  a.splice(i,1);return true
 }
 const int=(v,n)=>Number.isInteger(v)&&v>=0&&v<=n;
 function valid(s){
  if(s.album===undefined)return true;
  if(!s.album||Array.isArray(s.album)||typeof s.album!=='object')return false;
  return Object.entries(s.album).every(([k,a])=>String(+k)===k&&int(+k,151)&&s.xp[k]>=0&&
    Array.isArray(a)&&a.length>0&&a.length<=(+k<147?cap:1)&&a.every(r=>r&&int(r.roll,4294967295)&&int(r.tick,1500000000)&&
      Number.isInteger(r.site)&&(+k<147?r.site>=-2&&r.site<=60:r.site===61+(+k-147))&&int(r.date,99991231))&&new Set(a.map(r=>r.roll)).size===a.length)
 }
 function apply(unit,p){
  unit.look=p;unit.power*=p.power;unit.max=unit.hp=Math.round(unit.max*p.hp);
  return unit
 }
 return {cap,restore,candidate,list,looks,describe,canAdd,add,choose,release,valid,apply}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Individuals;
