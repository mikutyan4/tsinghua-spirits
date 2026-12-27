'use strict';
// Activities give a choice, never a compulsory prerequisite for a gym.
const CampusSeason=(()=>{
 const houses=[
  {title:'造物社',ids:[0,1,6,8,9,10,17],skill:'接力棒',tip:'获得一次免伤换人，接棒者灵感 +1'},
  {title:'推演社',ids:[2,3,4,7,13,15,16],skill:'灵光一闪',tip:'立即补 2 格灵感，仍可正常出招'},
  {title:'采风社',ids:[5,11,12,14,18,19,20],skill:'草坪野餐',tip:'在队未倒下的伙伴各恢复 15% 体力'}
 ];
 const spots=typeof module!=='undefined'&&module.exports?require('./spots.js').SPOTS:SPOTS;
 // Keep the first three record slots stable for V5. Subsequent activities
 // use the department order so new saves can carry every personal best.
 const trips=[
  {id:0,site:'东大操场',title:'东操无人车',max:1200},
  {id:1,site:'二校门',title:'纸翼穿环',max:900},
  {id:14,site:'近春园',title:'荷塘观鸟',max:450},
  ...Object.entries(typeof module!=='undefined'&&module.exports?require('./studioEvents.js'):StudioEvents)
    .map(([id,game])=>({id:Number(id),site:game.site,title:game.title,max:10000}))
 ];
 function nearby(x,z){
  if(x>480&&x<568&&z> -138&&z<57)return trips[0];
  if(Math.hypot(x+148,z-478)<20)return trips[1];
  if(Math.hypot(x+582,z-315)<32)return trips[2];
  const landmarks=[[2,322,271,36],[10,-592,400,21],[12,-181,138,27],[19,-145,224,32]];
  const place=landmarks.find(([,a,b,r])=>Math.hypot(x-a,z-b)<r);
  if(place)return trips.find(t=>t.id===place[0]);
  const zone=spots.findIndex((p,i)=>i<21&&Math.hypot(x-p.x,z-p.z)<14);
  return zone<0?null:trips.find(t=>t.id===zone)
 }
 const house=id=>houses.findIndex(h=>h.ids.includes(id));
 const init=()=>({honors:[],stamps:[],memories:[],bestRun:0});
 function draw(lab,seed,previous){
  // Two different seeds may produce an identical starting layout.
  for(let i=0;i<40;i++){
   const round=lab.create(seed+i),initial=round.html();
   if(initial!==previous)return {seed:seed+i,round,initial}
  }
  throw Error('没有找到下一道题 · '+lab.title)
 }
 function collect(s,id){
  return s.where===id&&award(s,id)
 }
 function settleTrip(s,id,won,score){
  const i=trips.findIndex(t=>t.id===id);
  if(i<0||typeof won!=='boolean'||!Number.isInteger(score)||score<0||score>trips[i].max)return;
  const before=options(s)[house(id)],first=won&&award(s,id);
  const record=won&&score>s.fieldScores[i];
  if(record)s.fieldScores[i]=score;
  return {first,unlock:first&&!before,record,best:s.fieldScores[i]}
 }
 function award(s,id){
  if(house(id)<0||s.stamps.includes(id))return false;
  s.stamps.push(id);
  s.balance=Math.min(1e8,s.balance+2);
  s.credits=Math.min(1e8,s.credits+1);
  if(s.stamps.length===21)s.skins.push(6);
  return true
 }
 function relay(s,ms){
  if(!Number.isInteger(ms)||ms<1||ms>86400000)return false;
  if(s.bestRun&&s.bestRun<=ms)return false;
  if(!s.bestRun)s.balance=Math.min(1e8,s.balance+5);
  s.bestRun=ms;return true
 }
 const clues=[
  [22,'三拱门下，和纸翼燕一起看一看天空。','纸飞机的航线','纸翼燕从三座门洞轮流穿过，把最后一张没写完的草稿纸塞回你手里。'],
  [23,'读过日晷旁的书签，再来看看刻字。','行胜于言','“这学期一定早起。” 你把闹钟从八点整调到了七点五十九。'],
  [24,'打开手册，把大礼堂的光调成晚霞。','草坪首映','草坪上忽然安静下来。散场时你才发现，大家一直在看天边那块像精灵的云。'],
  [38,'带着至少三枚游园印，到六教找教室。','六教生存指南','A、B、C 三个区都绕过了。你终于找到了教室，隔壁传来一句 “我们这周线上”。'],
  [49,'学堂路的展板前，给三家社团各留一个印。','百团大战','一袋子传单换来三张面试邀请。巧了，全约在周五晚七点。'],
  [52,'在桃李园点一份煎饼配豆浆，趁热翻开手册。','早餐搭子','豆浆只喝了一口，饼里的薄脆已经被搭档叼走了。它假装没看见你。']
 ];
 function discover(s,id,site,dusk,buddy){
  if(!clues[id]||site!==clues[id][0]||s.memories.includes(id))return false;
  const ready=[buddy===1,s.leaves.includes(0),dusk,s.stamps.length>=3,
   houses.every(h=>h.ids.some(j=>s.stamps.includes(j))),s.meal===5];
  if(!ready[id])return false;
  s.memories.push(id);
  if(s.memories.length===clues.length)s.skins.push(5);
  return true
 }
 function options(s){
  return houses.map((h,i)=>h.ids.some(id=>s.stamps.includes(id))||i===0&&s.bestRun>0)
 }
 function available(b,i){
  if(b.mode!=='dean'||b.outcome||b.cheer!==undefined||!b.support[i])return false;
  const a=b.allies[b.ai];
  return i===0?!b.link&&b.allies.some(v=>v!==a&&v.hp>0):i===1?a.energy<4:b.allies.some(v=>v.hp>0&&v.hp<v.max)
 }
 function assist(b,i){
  if(!available(b,i))return false;
  b.cheer=i;
  const a=b.allies[b.ai];
  if(i===0)b.link=houses[0].skill;
  if(i===1)a.energy=Math.min(4,a.energy+2);
  if(i===2)for(const v of b.allies)if(v.hp)v.hp=Math.min(v.max,v.hp+Math.round(v.max*.15));
  b.feedback='社团应援 · '+houses[i].skill;
  return true
 }
 return {trips,nearby,settleTrip,houses,house,draw,init,collect,relay,clues,discover,options,available,assist}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=CampusSeason;
