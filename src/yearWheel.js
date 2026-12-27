'use strict';
// The old 126-period schedule is the phase of the habitat generator.
// Keep its phase when waiting across a year boundary.
const YearWheel=(()=>{
 const seasons=['spring','summer','autumn','winter'],names=['春','夏','秋','冬'];
 const weathers=['sunny','rain','storm','snow','fog'],labels=['晴','细雨','雷雨','雪','薄雾'];
 const hours=['早课','课间','午休','午后','社团','黄昏','晚课'];
 const stamp=s=>(s.cycles||0)*126+s.clock;
 const pools=[[4,0,1,0,1,0,4,1],[0,0,1,2,2,1,0,0],[0,4,0,1,0,0,4,0],[3,0,4,3,0,4,3,0]];
 // Each season has a predictable window as well as weather from the save seed.
 const anchor=[2,4,5,0],omen=[1,2,0,3];
 function now(s,n=0){
  const t=stamp(s)+n,d=Math.floor(t/7),i=Math.floor(d/2)%4,p=t%7;
  const r=(Math.imul(t+1,0x45d9f3b)^s.seed)>>>0;
  const w=p===anchor[i]?omen[i]:pools[i][(r^(r>>>11)^(r>>>23))&7];
  return {tick:t,day:d+1,idx:i,period:p,weather:weathers[w],season:seasons[i],w,
   label:names[i]+' · '+labels[w],night:p===6,dusk:p===5,open:w===omen[i]}
 }
 function wait(s,idx){
  for(let n=0;n<=56;n++){const a=now(s,n);if(a.idx===idx&&a.open)return n}
 }
 function shift(s,n){
  if(!Number.isSafeInteger(n)||n<0||n>126)return;
  const t=stamp(s)+n;
  s.clock=t%126;
  if(t>=126)s.cycles=Math.floor(t/126)%10000000
 }
 const visits=[
  {title:'雨落莲心',place:'近春园 · 莲池西口',tip:'细雨里从石桥向东南游，沿荷叶寻找玉螭。',start:[-532,294],x:-501,z:306.6,y:-.92,mode:'swim',r:7,ids:[12,10],token:'莲玉',ending:'雨珠滚到荷叶中央，映出一座倒悬的白门。'},
  {title:'云中回声',place:'中央主楼 · 东侧屋脊',tip:'雷雨天由广场向北飞。升到 64 米附近，循雷光找霆隼。',start:[546,469],x:568,z:388,y:64,mode:'sky',r:14,ids:[0,1],token:'雷羽',ending:'你从羽毛上听到三声钟响，和一扇门开启的回音。'},
  {title:'三叶成秋',place:'清华路 · 银杏林',tip:'秋日晴空下，沿路向东走过三枚金叶，再靠近杏鹿。',start:[-138,485],x:-65,z:485,r:7,leaves:[[-124,485],[-104,485],[-84,485]],ids:[14,5],token:'金叶',ending:'三片金叶叠成了拱门的形状，叶脉指向地下。'},
  {title:'桥下冰纹',place:'万泉河 · 西石桥',tip:'落雪时从南岸沿石桥向北走，在冰纹旁听雪狼的呼唤。',start:[-188,157],x:-190,z:134,r:7,ids:[10,16],token:'冰晶',ending:'雪狼在桥面印下最后一枚爪印，四季的门环终于完整。'},
  {title:'四时归一',place:'二校门 · 门下秘境',tip:'带齐四枚信物，从二校门南面走进发光的拱门。',start:[-148,503],x:-148,z:482,r:6,ids:[11,2],token:'门徽',ending:'四枚信物在门上聚成一枚校徽，二校门重回天光之下。'}
 ];
 const owns=(s,i)=>!!((s.relics||0)&(1<<i));
 const available=(s,i)=>i===4?(s.relics&15)===15:now(s).idx===i&&now(s).open;
 function point(s,i){
  const q=visits[i],v=q?.leaves?.[s.ginkgo||0];
  return v?{x:v[0],z:v[1],leaf:true,r:3.8}:q
 }
 function near(s,i,p){
  if(!visits[i]||!available(s,i))return false;
  const q=point(s,i);
  return p.mode===(q.mode||'ground')&&Math.hypot(q.x-p.x,q.z-p.z)<=q.r&&
   (!q.mode||Math.abs(p.y-q.y)<=(q.mode==='sky'?5:.25))
 }
 function gather(s,p){
  if((s.ginkgo||0)>=3||!near(s,2,p))return false;
  s.ginkgo=(s.ginkgo||0)+1;return true
 }
 function grant(s,i){
  if(!visits[i]||owns(s,i)||i===4&&!available(s,4)||i===2&&s.ginkgo!==3)return false;
  s.relics=(s.relics||0)|(1<<i);
  s.credits=Math.min(1e8,s.credits+(i===4?8:3));s.balance=Math.min(1e8,s.balance+8);
  return true
 }
 // Visitors here are additional encounters and never include any journal exclusive.
 const guests=[
  [42,43,58,57,60,95],[72,63,74,75,71,76],[105,106,111,122,126,132],
  [69,79,65,83,81,77],[85,92,97,104,91,93]
 ];
 const gardens=[
  ['大草坪',-148,300],['水木清华',-334,229.3],['主楼广场',545,466],
  ['大礼堂前',-148,241],['学堂路',130,66]
 ];
 function guest(s,n=0){
  const a=now(s,n),[place,x,z]=gardens[a.w];
  const k=(Math.floor(a.tick/7)+a.period+(s.seed%6))%6;
  return {id:guests[a.w][k],x,z,place,mode:'ground',w:a.w,tick:a.tick}
 }
 const num=(x,h)=>Number.isInteger(x)&&x>=0&&x<=h;
 function valid(s){
  return (s.cycles===undefined||num(s.cycles,9999999))&&
   (s.relics===undefined||num(s.relics,15)||s.relics===31)&&
   (s.ginkgo===undefined||num(s.ginkgo,3))&&(!owns(s,2)||s.ginkgo===3)&&
   (s.guardian===undefined||num(s.guardian,4)&&owns(s,s.guardian))
 }
 return {names,weathers,labels,hours,omen,stamp,now,wait,shift,visits,owns,available,point,near,gather,grant,guest,valid}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=YearWheel;
