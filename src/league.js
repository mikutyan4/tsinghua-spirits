'use strict';
// Pure rules. IDs follow the supplied atlas in reading order, independent of map order.
const League = (() => {
 const D=typeof module!=='undefined'&&module.exports?require('./canteen.js'):Canteen;
 const H=typeof module!=='undefined'&&module.exports?require('./honors.js'):Honors;
 const T=typeof module!=='undefined'&&module.exports?require('./tactics.js'):DeanTactics;
 const roles = ['强攻','坚守','灵巧'];
 const traits = ['伤害提高 12%','体力提高 9%','伤害提高 7%，初始灵感 +1'];
 const book = [
  ['自动化','雷芽羊','云电羊','雷厉风羊','闭环风暴','#9261dc',0],
  ['航院','纸翼燕','穿云燕','直博雨燕','超音速俯冲','#307ccc',2],
  ['求真','问号貂','引理貂','证毕貂','证毕方印','#177c80',1],
  ['计算机','芯栗鼠','多核松鼠','贵算松鼠','超算洪流','#d0463f',0],
  ['经管','小金翎','算盘鹊','贡大金鹊','复利浪潮','#445b9d',1],
  ['美院','色点蜥','调色龙','终稿变色龙','万彩定稿','#c83980',2],
  ['电子','波波蝠','天线蝠','无线电蝠','全频共振','#196eac',2],
  ['叉院','茶芽熊','博弈熊','姚控茶熊','量子纠缠','#228069',2],
  ['机械','螺帽蟹','扳手机蟹','一钳机蟹','过载连钳','#b35039',0],
  ['土木','木桩狸','拱桥狸','结构河狸','钢桁堡垒','#ab5c24',1],
  ['水利','小泉獭','水车獭','万泉通獭','万泉奔涌','#34788d',2],
  ['建筑','小砖龟','穹顶龟','龟划大师','空间重构','#677830',1],
  ['环境','新荷蛙','碧叶蛙','水木清蛙','净水莲华','#2f8752',1],
  ['化学','火星蜥','催化蜥','自强不蜥','焰色反应','#cd5317',0],
  ['生命','茸芽鹿','银杏鹿','学堂鹿','生生不息','#a67017',1],
  ['数学','圆环蛇','扭结蛇','莫比乌蛇','无穷回路','#268467',2],
  ['物理','小晷鸮','星轨鸮','行胜晷鸮','时空坍缩','#6056a7',0],
  ['电机','电火驹','双相麟','三相麒麟','旋转磁场','#b67716',0],
  ['法学','小角兽','衡律兽','明理獬豸','终审判决','#804957',1],
  ['新闻','初鸣鸟','快讯鸟','清新报晓鸟','头条轰鸣','#ad4055',0],
  ['人文','墨点鲤','映月鲤','荷塘月鲤','月满荷塘','#7850a4',2],
 ].map(([dept,a,b,c,ult,color,role],id)=>({id,dept,names:[a,b,c],ult,color,role}));
 const guardians=typeof module!=='undefined'&&module.exports?require('./guardians.js').list:Guardians.list;
 // The seven original cohorts are in department order. A guardian inherits
 // matchups and team links from its own school, independent of roster order.
 const ordinary=147,count=ordinary+guardians.length;
 const [jade,falcon,deer,wolf,lion]=guardians.map((_,i)=>ordinary+i);
 const department=id=>id<ordinary?id%21:guardians[id-ordinary]?.dept;
 const P=typeof module!=='undefined'&&module.exports?require('./individuals.js'):Individuals;
 const Y=typeof module!=='undefined'&&module.exports?require('./yearWheel.js'):YearWheel;
 const pairs=typeof module!=='undefined'&&module.exports?require('./doubles.js'):Doubles;
 const E=typeof module!=='undefined'&&module.exports?require('./ecology.js'):Ecology;
 const discoveries=typeof module!=='undefined'&&module.exports?require('./expeditions.js'):Expeditions;
 const departments=book.slice();
 const talents=[
  ['先声','第一次命中伤害提高 18%'],
  ['追猎','目标体力不高于一半时，伤害提高 14%'],
  ['凌空','自身体力高于一半时，伤害提高 8%'],
  ['回潮','绝技或专属技命中回复 2% 体力'],
  ['硬壳','第一次受到的伤害降低 20%'],
  ['绽放','首次负伤降到半血以下且仍存活，回复 6% 体力'],
  ['超频','普攻伤害提高 20%，命中额外获得 1 格灵感']
 ];
 for(let family=1;family<=6;family++){
  if(typeof module!=='undefined'&&module.exports&&!globalThis.SpiritFamilies?.[family])require('./fauna'+family+'.js');
  const rows=globalThis.SpiritFamilies[family].entries;
  if(rows.length!==21)throw Error('Incomplete roster '+family);
  rows.forEach(([a,b,c,ult,color,greeting],d)=>{
   const base=departments[d];
   book.push({id:family*21+d,dept:base.dept,names:[a,b,c],ult,color,greeting,role:(base.role+family)%3})
  })
 }
 for(const b of book){
  b.school=department(b.id);b.family=Math.floor(b.id/21);
  b.talent=talents[b.family];
  // Each species invests in power or endurance, at the same HP x damage budget.
  b.build=((b.school*5+b.family*3)%7-3)*.024
 }
 // Same reciprocal attack/HP trade as ordinary partners. The signature
 // replaces the generic role finisher (it does not stack with its healing).
 const guardianKit=[
  {build:-.048,talent:['清露','院系绝技命中时，回复 2.5% 体力'],tag:'回春',ultPower:2.49,
   special:'命中回复 10% 体力，自身不高于半血时改为 18%',greeting:'听，荷叶上的雨声轻了。'},
  {build:.072,talent:['引雷','零灵感时，普攻伤害提高 14%，命中额外获得 2 格灵感'],tag:'满蓄',ultPower:3.02,
   special:'满 4 格灵感时伤害提高 15%，仍只消耗 3 格',greeting:'数到下一声雷鸣，跟我冲上云层！'},
  {build:.024,talent:['双叶','恰好有 2 格灵感时，院系绝技伤害提高 14%'],tag:'回旋',ultPower:2.65,
   special:'返还 2 格灵感，击倒目标时改为返还 3 格',greeting:'看见第三片金叶了吗？轮到你领路了。'},
  {build:-.024,talent:['踏雪','目标高于半血时，普攻与院系绝技伤害提高 10%'],tag:'寒霜',ultPower:2.87,
   special:'附上寒霜，目标下次直接命中的伤害降低 20%',greeting:'雪藏住了足迹，却藏不住你的决心。'},
  {build:-.072,talent:['镇门','首次受到的直接伤害降低 15%'],tag:'门盾',ultPower:2.75,
   special:'命中获得门盾，下次直接受击减伤 30%，与镇门取较高值',greeting:'四季轮转，守住身后的门。'}
 ];
 guardians.forEach(({name,dept:school,role,ult,color},legend)=>{
  book.push({id:ordinary+legend,legend,school,dept:departments[school].dept,role,ult,color,
   names:[name,name,name],family:7,...guardianKit[legend]})
 });
 const cycles = [
  [1,2,7,'放心低飞','请证算法','姚控飞机'],
  [0,8,17,'雷课堂点名','抱死转轴','雷也欠费'],
  [3,4,5,'贵系报价','贡献很大','再改一版'],
  [9,10,6,'筑坝拦洪','无中生水','无中生缝'],
  [12,13,14,'吸附净化','消毒喷雾','藻群暴发'],
  [15,16,11,'请补证明','恢复重力','一门二号'],
  [18,19,20,'肖像授权','荷塘快讯','重新断句'],
  [6,0,12,'无系无网','雷雨联动','沙尘侵袭'],
  [2,15,18,'不能不妨','逻辑质询','传唤证人'],
  [7,4,17,'指数超时','峰时电价','茶凉了没'],
  [1,19,5,'音爆盖章','急求头图','翅膀缩小'],
  [3,20,16,'全文查重','揣摩心境','过热降频'],
  [9,11,14,'承重验算','高墙遮光','树根破路'],
  [10,13,8,'开闸稀释','齿轮掉牙','强泵排水'],
  [0,1,20,'雷雨停飞','纸短情长','东门南开'],
  [2,12,11,'极限追问','环评叫停','六教寻路'],
  [7,14,19,'删除根系','当场发芽','茶园专访'],
  [3,15,8,'样例九千','无理齿比','常数断电'],
  [4,6,18,'芯片涨价','原声回放','反垄断令'],
  [5,16,10,'以假乱真','低温冰封','万泉洇墨'],
  [9,17,13,'接地防雷','通电分解','酸蚀水泥']
 ];
 const teams = [
  '安全起飞','实训车间','社团招新','万泉河畔','荷塘攻防','六教答辩','校刊截稿',
  '温室保卫','存在证明','茶园路演','首飞直播','跨系选修','学堂路上','泵房混战',
  '雷雨预警','六教迷宫','茶园春招','极限精度','创业路演','近春写生','材料试炼'
 ];
 function synergy(party){
  const ids=party.map(department);
  return teams[cycles.findIndex(row=>row.slice(0,3).every(i=>ids.includes(i)))]
 }
 const edges = departments.map(()=>new Map());
 for(const row of cycles)for(let i=0;i<3;i++)edges[row[i]].set(row[(i+1)%3],row[3+i]);
 function factor(a,b){
  a=department(a);b=department(b);
  if(a===2&&b===1)return 0;
  return edges[a].has(b)?2:edges[b].has(a)?.5:1
 }
 const degrees=['本科生','硕士生','博士生'],degreeLevels=[1,5,12];
 const stage=lv=>lv>=degreeLevels[2]?2:lv>=degreeLevels[1]?1:0;
 const name=(id,lv)=>book[id].names[stage(lv)];
 const level=xp=>Math.min(30,1+Math.floor(xp/100));
 const top=s=>level(Math.max(...s.xp));
 const unlocked=s=>s.badges.length===21&&top(s)>=25;
 const gymLevel=id=>id+3;
 const studentLevel=s=>Math.max(1,top(s)-2);
 const starterIds=[0,7,2];
 const first=s=>({0:1,7:14,2:15})[s.starter];
 const number=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max;
 const unique=(arr,max)=>Array.isArray(arr)&&arr.length===new Set(arr).size&&arr.every(v=>number(v,max));
 const season=typeof module!=='undefined'&&module.exports?require('./season.js'):CampusSeason;
 const adventure=()=>({...season.init(),buddy:-1,story:0,lunchbox:false});
 function buddy(s){
  if(s.buddy===-2)return -1;
  if(s.buddy>=0&&s.xp[s.buddy]>=0&&s.health[s.buddy])return s.buddy;
  return s.party.find(i=>s.health[i])??-1
 }
 function progress(s,event){
  // The first two stops are outdoor interactions. Dining and winning are
  // advanced by their usual transactions, including free meals and rematches.
  if(event==='poster'&&s.story===0&&s.where===49){s.story=1;return true}
  if(event==='photo'&&s.story===1&&s.where===50){
   s.story=2;s.balance=Math.min(1e8,s.balance+4);return true
  }
  return false
 }
 // A high score belongs to the game, not the door it was played at.
 // Photo numbers are stable even when the directory is re-sorted.
 const catalog=typeof module!=='undefined'&&module.exports?require('../campus/publicArt.js').catalog:createPublicArt.catalog;
 const views=typeof module!=='undefined'&&module.exports?require('./scenicViews.js'):ScenicViews;
 // Retired V7 subjects still count towards the two cards. Never attribute
 // their stamps to an unrelated replacement just because rows moved.
 const retired=['photo1','photo2','photo7'];
 const photoKeys=[...catalog.map(row=>row[0]),11,12,...views.map((_,i)=>18+i)].map(id=>'photo'+id);
 const activities=[
  ...['stage','concert','library','classroom','course','labcourse','museum','service','cafe','packing','dorm'].map(v=>'room'+v),
  ...['zijing','west','soccer','basket','clobby','dorm'].map(v=>'outside'+v),
  ...photoKeys
 ];
 const visitCount=s=>activities.filter(k=>s.visits[k]).length;
 const cardProgress=s=>visitCount(s)+retired.filter(k=>s.visits[k]).length;
 function visit(s,key,score=1){
  if(!activities.includes(key)||!Number.isFinite(score)||score<=0)return;
  const best=s.visits[key]||0;
  s.visits[key]=Math.min(1e7,Math.max(best,1,Math.round(score)));
  if(!best&&!key.startsWith('photo')){
   s.balance=Math.min(1e8,s.balance+3);
   s.credits=Math.min(1e8,s.credits+1)
  }
  const n=cardProgress(s);
  const unlock=n===10?9:n===30?10:0;
  if(!best&&unlock&&!s.skins.includes(unlock)){
   s.skins.push(unlock);return D.skins[unlock][0]
  }
 }
 const newSeed=()=>1+Math.floor(Math.random()*2147483646);
 // The five relics open a pact, never an automatic team change. The new
 // partner starts no higher than the most experienced recruit or Lv.12.
 const pactLevel=s=>Math.min(12,top(s));
 function bindGuardian(s,i,slot=-1){
  const id=ordinary+i;
  if(!number(i,4)||!Y.owns(s,i)||s.xp[id]!==-1||
     (slot!==-1&&!number(slot,Math.min(s.party.length,2))))return false;
  const r=P.candidate(s,id,61+i);
  if(!P.add(s,id,r,true))return false;
  s.xp[id]=(pactLevel(s)-1)*100;s.health[id]=1000;
  if(slot!==-1)lineUp(s,id,slot);
  if(s.guardian===i){delete s.guardian;s.buddy=id}
  return true
 }
 function validPacts(s){
  return Y.visits.every((_,i)=>{
   const id=ordinary+i;
   if(s.xp[id]===-1)return true;
   const a=s.album?.[id];
   return Y.owns(s,i)&&a?.length===1&&a[0]?.site===61+i&&s.guardian!==i
  })
 }
 function start(id){
  if(!starterIds.includes(id))throw Error('请选择入学伙伴');
  return {version:9,seed:newSeed(),visits:{},fieldScores:season.trips.map(()=>0),...D.init(count),...adventure(),clock:0,starter:id,xp:book.map(v=>v.id===id?0:-1),party:[id],
   badges:[],leaves:[],trials:[],records:departments.map(()=>0),credits:0,wins:0,champ:false,where:22,perk:[0,0,0]}
 }
 function upgrade(v){
  if(v?.version===1&&Array.isArray(v.xp)&&v.xp.length===21&&v.party?.every?.(id=>number(id,20))){
   v={...v,version:2,clock:0,xp:v.xp.concat(Array(ordinary-21).fill(-1))}
  }
  if(v?.version===2)v={...v,version:3,...D.init()};
  if(v?.version===3)v={...v,version:4,...adventure()};
  if(v?.version===4)v={...v,version:5,fieldScores:[0,0,0]};
  if(v?.version===5&&Array.isArray(v.fieldScores)&&v.fieldScores.length===3){
   v={...v,version:6,fieldScores:v.fieldScores.concat(season.trips.slice(3).map(()=>0))}
  }
  if(v?.version===6)v={seed:newSeed(),visits:{},...v,version:7};
  // Both V7 and V8 used schema 7. Copy their arrays without touching the
  // previous save. Relics, book progress and an active travel form survive.
  if(v?.version===7&&Array.isArray(v.xp)&&v.xp.length===ordinary&&
     Array.isArray(v.health)&&v.health.length===ordinary){
   v={...v,version:9,xp:v.xp.concat(Array(count-ordinary).fill(-1)),
     health:v.health.concat(Array(count-ordinary).fill(1000))}
  }
  return valid(v)?v:null
 }
 function valid(s){
  return s?.version===9&&number(s.seed,2147483646)&&s.seed>0&&
   s.visits!=null&&typeof s.visits==='object'&&!Array.isArray(s.visits)&&Object.keys(s.visits).length<=activities.length+retired.length&&
   Object.entries(s.visits).every(([id,value])=> (activities.includes(id)||retired.includes(id))&&number(value,1e7)&&value>0)&&
   (s.anchor===undefined||Array.isArray(s.anchor)&&s.anchor.length===3&&s.anchor.every(v=>Number.isFinite(v)&&Math.abs(v)<2000))&&
   (s.bloomWin===undefined||number(s.bloomWin,s.wins))&&(s.verses===undefined||number(s.verses,63))&&
   (s.landing===undefined||Array.isArray(s.landing)&&s.landing.length===3&&s.landing.every(v=>Number.isFinite(v)&&Math.abs(v)<2000))&&
   unique(s.stamps,20)&&unique(s.honors,20)&&Array.isArray(s.fieldScores)&&s.fieldScores.length===season.trips.length&&
   s.fieldScores.every((n,i)=>number(n,season.trips[i].max)&&(!n||s.stamps.includes(season.trips[i].id)))&&unique(s.memories,season.clues.length-1)&&number(s.bestRun,86400000)&&number(s.story,4)&&typeof s.lunchbox==='boolean'&&
   (s.buddy===-1||s.buddy===-2||number(s.buddy,count-1)&&s.xp?.[s.buddy]>=0)&&
   number(s.balance,1e8)&&typeof s.ridePass==='boolean'&&number(s.deliveries,1e8)&&
   unique(s.skins,D.skins.length-1)&&s.skins.includes(0)&&s.skins.includes(9)===(cardProgress(s)>=10)&&s.skins.includes(10)===(cardProgress(s)>=30)&&
   s.skins.includes(7)===(s.honors.length>=7)&&s.skins.includes(8)===(s.honors.length===21)&&s.skins.includes(5)===(s.memories.length===season.clues.length)&&s.skins.includes(6)===(s.stamps.length===21)&&s.skins.includes(4)===(s.story===4)&&s.skins.includes(s.skin)&&Array.isArray(s.health)&&s.health.length===count&&
   s.health.every(v=>number(v,1000))&&(s.meal===-1||number(s.meal,D.dishes.length-1)&&Object.keys(D.active(s).buff).length>0)&&
   number(s.clock,1e8)&&starterIds.includes(s.starter)&&Array.isArray(s.xp)&&s.xp.length===count&&
   s.xp.every(x=>x===-1||number(x,2900))&&s.xp[s.starter]>=0&&validPacts(s)&&unique(s.party,count-1)&&s.party.length>0&&s.party.length<=3&&
   discoveries.valid(s)&&Y.valid(s)&&P.valid(s)&&pairs.valid(s)&&s.party.every(i=>s.xp[i]>=0)&&unique(s.badges,20)&&s.honors.every(i=>s.badges.includes(i))&&(s.trials===undefined||unique(s.trials,6))&&unique(s.leaves,6)&&
   (s.records===undefined||Array.isArray(s.records)&&s.records.length===21&&s.records.every(v=>number(v,1e8)&&(s.champ||v===0)))&&number(s.credits,1e8)&&number(s.wins,1e8)&&
   typeof s.champ==='boolean'&&(!s.champ||unlocked(s))&&number(s.where,50+D.halls.length)&&
   Array.isArray(s.perk)&&s.perk.length===3&&s.perk.every(x=>number(x,3))
 }
 const perks=[
  ['体训课','全队体力 +3%'],['实战课','全队伤害 +3%'],['自习课','课间休息多恢复 2% 体力']
 ];
 const cost=n=>5+5*n;
 function learn(s,i){
  const p=s.perk[i];
  if(!number(p,2)||s.credits<cost(p))return false;
  s.credits-=cost(p);s.perk[i]++;return true
 }
 function lineUp(s,id,slot){
  if(!number(id,count-1)||s.xp[id]<0||!number(slot,2)||slot>s.party.length)return;
  const old=s.party.indexOf(id);
  if(old!==-1){
   if(slot===s.party.length)return;
   s.party[old]=s.party[slot]
  }
  s.party[slot]=id
 }
 const ults=['爆发','回春','回能'];
 const effect=['额外伤害','恢复 10% 体力','返还 2 格灵感'];
 function unit(id,lv,scale=1,s=null){
  const {role,build,family}=book[id];
  const max=Math.round((67+7*lv)*(role===1?1.09:1)*scale/(1+build)*(s?1+.03*s.perk[0]+.01*s.leaves.length:1));
  const power=(14+1.55*lv)*(role===0?1.12:role===2?1.07:1)*(1+build)*(s?1+.03*s.perk[1]:1);
  const actor={id,school:department(id),lv,stage:stage(lv),name:name(id,lv),max,hp:max,power,energy:role===2?2:1,cool:0,
    family,first:true,intact:true,bloom:true};
  return s?.album?.[id]?P.apply(actor,P.describe(s,id)):actor
 }
 const wildLevel=(s,id)=>Math.min(30,Math.max(1,top(s)-1+E.rarity(id)));
 function opposition(id){
  const lv=gymLevel(id),team=[];
  if(id>=7){
   const helper=[...edges[id].keys()][1]+21*(1+id%6);
   team.push(unit(helper,lv-2,.8))
  }
  team.push(unit(id,lv,id<7?1.19:1.33));
  return team
 }
 // Research matches reward raising a varied roster. Their temporary line-up
 // is explicit and never overwrites the exploration team or its real levels.
 const trialNames=['初见二校门','白杨林夜巡','飞越主楼','万泉夜航','草丛奇袭','莲池花会','齿轮竞速'];
 function trialFoes(family){
  const row=cycles[family*3];
  return row.slice(0,3).map((d,i)=>d+21*((family+i+1)%7))
 }
 function duel(s,mode,id,lineup,position){
  const wild=mode==='wild';
  const trial=mode==='trial';
  if(!['student','dean','final','cup','wild','trial'].includes(mode)||!number(id,trial?6:wild?count-1:mode==='final'?21:20))return;
  if(wild&&(id<21||id>=ordinary||E.exclusive(id)&&!discoveries.canMeet(s,id,position)))return;
  if(mode==='final'&&(!unlocked(s)||id!==21))return;
  if(mode==='cup'&&!s.champ)return;
  // Keeps early halls competitive while letting their player-level rewards persist.
  const cap=mode==='dean'?gymLevel(id)+2:30;
  if(trial&&(!unique(lineup,count-1)||lineup.length!==3||lineup.some(i=>book[i].family!==id||s.xp[i]<0)))return;
  const team=trial?lineup:s.party;
  const allies=trial?team.map(i=>unit(i,15)):team.map(i=>unit(i,Math.min(level(s.xp[i]),cap),1,s));
  const meal=trial?null:D.active(s);
  const boost=meal?.buff||{};
  if(!trial){
   if(!D.fit(s))return;
   for(const a of allies){
    const v=s.health[a.id];
    a.entryHP=a.hp=v?Math.max(1,Math.round(a.max*v/1000)):0;
    a.energy=Math.min(4,a.energy+(boost.energy||0));
    a.power*=1+(boost.power||0);
    a.shield=boost.shell||0;
    a.focus=boost.focus||0
   }
  }
  const foes=[];
  // Exhibition and champion battles test the whole line-up, including
  // rotating counters. Challenge cups ramp more steeply with each tier.
  if(trial)for(const n of trialFoes(id)){
   const foe=unit(n,15,1.379);
   foe.power*=1.19;foes.push(foe)
  }
  if(mode==='student')foes.push(unit(id,studentLevel(s),s.wins?.94:.72));
  if(wild)foes.push(unit(id,wildLevel(s,id),1.04));
  if(mode==='dean')foes.push(...opposition(id));
  if(mode==='cup'){
   const tier=Math.floor(id/7);
   for(const [j,d] of cycles[id].slice(0,3).entries()){
    const foe=unit(d+21*((id+j*3)%7),26+2*tier,(1+.10*tier)*(1+0.070*tier));
    foe.power*=(1.05+.055*tier)*(1.1+0.110*tier);
    foes.push(foe)
   }
  }
  if(mode==='final')foes.push(unit(11,25,1.15),unit(0,26,1.23),unit(20,28,1.45));
  return {mode,support:mode==='dean'?season.options(s):[],id,allies,foes,cap,link:synergy(allies.filter(a=>a.hp).map(a=>a.id))||(boost.swap?"水果排骨":null),ai:allies.findIndex(v=>v.hp),meal,charm:boost.charm||0,fi:0,round:1,enemyTurns:0,outcome:null,settled:false,
    heal:trial?.16:.16+s.perk[2]*.02+(boost.rest||0),canInvite:wild&&s.xp[id]<0,trust:0,attempts:0,invited:false}
 }
 const player=b=>b.allies[b.ai], enemy=b=>b.foes[b.fi];
 function intent(b){
  if(['student','wild'].includes(b.mode))return b.enemyTurns%3===2?'skill':'attack';
  if(b.enemyTurns%3===2)return enemy(b).stage===2?'ultimate':'skill';
  return b.enemyTurns%3===1?'skill':'attack'
 }
 function plan(b){
  const tactic=T.current(b);
  if(!tactic)return null;
  const {title,tip,counter}=tactic;
  const power=damage(enemy(b),player(b),intent(b),1);
  const multiplier=Math.max(...['attack','skill','ultimate'].map(move=>tactic.react(move).incoming??1));
  return {title,tip,counter,damage:Math.round(power*multiplier)}
 }
 // Replay on isolated units. This accounts for knockouts, relay switches,
 // first-hit talents, meal effects, healing and shell consumption.
 function preview(b,kind,slot){
  const clone=u=>({...u});
  const sim={...b,allies:b.allies.map(clone),foes:b.foes.map(clone)};
  const events=turn(sim,kind,slot,()=>1);
  return {hit:events.find(e=>e.side===0)?.hit||0,taken:events.find(e=>e.side===1)?.hit||0}
 }
 function inviteOdds(b){
  if(!b.canInvite||b.outcome)return 0;
  const d=enemy(b),ratio=d.hp/d.max;
  if((ratio<=(b.assured?.5:.25)&&b.trust>0)||(b.attempts>=2&&ratio<=.5))return 100;
  if(ratio>.8&&!b.trust)return 0;
  return Math.min(100,Math.round(20-6*E.rarity(d.id)+70*(1-ratio)+9*b.trust+18*b.attempts+(b.charm||0)))
 }
 function actions(b){
  const a=player(b),d=enemy(b);
  const list=[
   ['attack','普通攻击',a.family===6?'灵感 +2':a.id===falcon&&!a.energy?'引雷 · +3':'灵感 +1',true],
   ['skill',skillName(a,d,'skill'),'灵感 −1',a.energy>0],
   ['guard','课间休息',a.cool?'还需出招 '+a.cool+' 次':'减伤回血 · +'+(2+(a.focus||0)),!a.cool],
   ['ultimate',book[a.id].ult,a.stage<2?'Lv.12 解锁':(book[a.id].tag??ults[book[a.id].role])+' · −3',a.stage===2&&a.energy>=3],
  ];
  if(b.canInvite)list.push(['spare','留手','保留 1 HP',true],['invite','递邀请函',inviteOdds(b)+'%',inviteOdds(b)>0]);
  return list
 }
 function skillName(a,d,kind){
  if(kind==='ultimate')return book[a.id].ult;
  if(kind==='skill')return edges[department(a.id)].get(department(d.id))||'院系绝技';
  if(kind==='spare')return '留手';
  return kind==='guard'?'课间休息':'普通攻击'
 }
 function guardianBoost(a,d,move){
  if(a.id===falcon&&move==='ultimate'&&a.energy===4)return 1.15;
  if(a.id===falcon&&move==='attack'&&!a.energy)return 1.14;
  if(a.id===deer&&move==='skill'&&a.energy===2)return 1.14;
  if(a.id===wolf&&(move==='attack'||move==='skill')&&d.hp>d.max*.5)return 1.1;
  return 1
 }
 function damage(a,d,kind,side){
  const k=kind==='attack'?(a.family===6?1.2:1):kind==='spare'?.96:kind==='skill'?1.54:kind==='guard'?0:
   book[a.id].ultPower??(book[a.id].role===0?3.08:2.72);
  const boost=a.family===0&&a.first?1.18:a.family===1&&d.hp<=d.max*.5?1.14:a.family===2&&a.hp>a.max*.5?1.08:
   a.family===7?guardianBoost(a,d,kind):1;
  const shell=d.warded ? .7 : d.family===4&&d.intact ? .8 : d.id===lion&&d.intact ? .85 : 1;
  return Math.round(a.power*k*factor(a.id,d.id)*boost*shell*(a.chilled ? .8 : 1)*(d.intact&&d.shield?1-d.shield:1)*(side?.82:1))
 }
 // Shared by active combat and symmetric balance trials. Both trial combatants
 // use the playable energy rules, unlike scripted campus NPCs.
 function resolveStrike(a,d,move,side=0,block=1,recovery=.16,restInterval=1){
  const power=damage(a,d,move,side);
  const spare=move==='spare';
  const hit=Math.min(d.hp-Number(spare),Math.round(power*block)),oldHp=a.hp;
  const enhanced=a.family===7&&guardianBoost(a,d,move)>1;
  d.hp-=hit;
  let bloom=0,proc;
  if(hit){
   if(d.warded){proc='门盾减伤';d.warded=false}
   else if(d.id===lion&&d.intact)proc='镇门减伤';
   if(a.chilled){proc='寒霜减攻';a.chilled=false}
   a.first=false;d.intact=false;
   if(d.family===5&&d.bloom&&d.hp&&d.hp<=d.max/2){
    d.bloom=false;bloom=Math.round(d.max*.06);d.hp+=bloom
   }
  }
  let boost=hit&&a.family===3&&['skill','ultimate'].includes(move)?0.02:0;
  if(!side){
   const role=book[a.id].role;
   a.cool=move==='guard'?restInterval:Math.max(0,a.cool-1);
   let delta={attack:a.family===6&&hit?2:1,skill:-1,guard:2+(a.focus||0),ultimate:role===2?-1:-3,spare:1}[move];
   if(a.family===7&&hit){
    if(a.id===jade&&move==='skill'){boost=.025;proc='清露'}
    if(a.id===falcon&&move==='attack'&&!a.energy){delta=3;proc='引雷 · 灵感 +3'}
    if(a.id===deer&&enhanced)proc='双叶增伤';
    if(a.id===wolf&&enhanced)proc='踏雪增伤';
    if(move==='ultimate'){
     if(a.id===jade){boost=a.hp<=a.max*.5 ? .18 : .1;proc=boost>.1?'莲心盛放':'莲华回春'}
     if(a.id===falcon&&enhanced)proc='满蓄霆击';
     if(a.id===deer){if(!d.hp)delta=0;proc=d.hp?'回旋 · 返还 2 格':'收割 · 返还 3 格'}
     if(a.id===wolf&&d.hp){d.chilled=true;proc='附加寒霜'}
     if(a.id===lion){a.warded=true;proc='获得门盾'}
    }
   }
   a.energy=Math.min(4,a.energy+delta);
   boost+=move==='guard'?recovery:move==='ultimate'&&role===1&&a.family!==7?0.1:0;
  }
  a.hp=Math.min(a.max,a.hp+Math.round(boost*a.max));
  const result={hit,power,heal:a.hp-oldHp,bloom};
  if(proc)result.proc=proc;
  return result
 }
 // Compute events and their before/after snapshots once, then play them back.
 const snapshot=b=>({a:{...player(b)},d:{...enemy(b)},ai:b.ai,fi:b.fi});
 function turn(b,kind,slot,random=Math.random,precise=false){
  if(b.outcome)return [];
  const swap=kind==='swap';
  if(swap?(!b.allies[slot]?.hp||b.ai===slot):!actions(b).some(x=>x[0]===kind&&x[3]))return [];
  const tactic=T.current(b),effect=tactic?.react(kind);
  if(b.mode==='dean')b.feedback='';
  const events=[];
  function feedback(message){
   if(message)events.at(-1).tactic=b.feedback=message
  }
  function strike(side,move,block){
   const a=side?enemy(b):player(b),d=side?player(b):enemy(b);
   const before=snapshot(b),result=resolveStrike(a,d,move,side,block,b.heal,b.foes.length===3?2:1);
   if(effect){
    const fraction=side?effect.heal:effect.recover;
    if(fraction||!side&&effect.drain){
     const extra=Math.min(a.max-a.hp,Math.round(fraction?a.max*fraction:result.hit*effect.drain));
     a.hp+=extra;result.heal+=extra
    }
    if(!side&&effect.energy)a.energy=Math.max(0,Math.min(4,a.energy+effect.energy))
   }
   if(move==='spare'&&result.power)b.trust=Math.min(3,b.trust+1);
   events.push({side,kind:move==='spare'?'attack':move,before,after:snapshot(b),...result,
    factor:factor(a.id,d.id),blocked:block<1,name:skillName(a,d,move)})
  }
  if(kind==='invite'){
   const odds=Math.min(100,inviteOdds(b)+(precise?12:0));
   const accepted=odds===100||100*random()<odds;
   b.attempts++;
   events.push({invitation:true,accepted,odds,after:snapshot(b)});
   if(accepted){b.invited=true;b.outcome='won';b.round++;return events}
  }else if(swap){
   b.ai=slot;
   const link=b.link;
   if(link){player(b).energy=Math.min(4,player(b).energy+1);b.link=null}
   if(effect?.energy)player(b).energy=Math.min(4,player(b).energy+effect.energy);
   events.push({swap:true,link,after:snapshot(b)});
   if(link){
    // A free switch evades the current tactic without advancing the foe's move cycle.
    if(tactic){
     b.skippedTactic=b.enemyTurns;b.charged=false;
     feedback('联携避开'+tactic.title)
    }
    if(b.mode==='dean')H.record(b,kind,tactic,events);
    b.round++;return events
   }
  }else strike(0,kind,effect?.outgoing??1);
  if(!enemy(b).hp){
   if(tactic){b.charged=false;feedback('抢先击倒 · '+tactic.title+'解除')}
   if(b.fi+1===b.foes.length)b.outcome='won';
   else {b.fi++;b.enemyTurns=0}
  }else{
   const block=kind==='guard'?.22:swap?.5:1;
   strike(1,intent(b),block*(effect?.incoming??1));
   b.enemyTurns++;
   if(!player(b).hp){
    const next=b.allies.findIndex(p=>p.hp>0);
    if(next===-1)b.outcome='lost';else b.ai=next
   }
   if(tactic){
    b.charged=!b.outcome&&!!effect.ready;
    feedback(b.outcome&&effect.ready?tactic.title+'完成':effect.text)
   }
  }
  if(b.mode==='dean')H.record(b,kind,tactic,events);
  b.round++;
  return events
 }
 // A win opens a conversation. Only a sealed offer recruits a student.
 function encounter(s,b,site,again=false){
  if(!b||!['student','wild'].includes(b.mode)||b.round!==1||b.candidate)return;
  const r=P.candidate(s,b.id,site);
  if(again){
   if(s.xp[b.id]<0||!P.canAdd(s,b.id,r))return;
   b.another=true;
   if(b.mode==='wild')b.canInvite=true
  }
  b.candidate=r;
  P.apply(b.foes[0],P.describe(s,b.id,r));
  return true
 }
 function sign(s,b,slot=-1,precise=false){
  if(b.settled||b.slot!==undefined||b.outcome!=='won'||s.xp[b.id]>=0&&!b.another||!(b.mode==='student'||b.mode==='wild'&&b.invited))return false;
  if(slot!==-1&&(b.another||!number(slot,Math.min(s.party.length,2))))return false;
  b.invited=true;b.slot=slot;b.precise=precise;return true
 }
 function settle(s,b){
  if(!b.outcome||b.settled)return null;
  b.settled=true;
  if(b.mode!=='trial'&&b.round>1){
   for(const a of b.allies)if(a.entryHP!==a.hp)s.health[a.id]=Math.round(1000*a.hp/a.max);
   s.meal=-1
  }
  if(b.outcome!=='won')return null;
  const id=b.id,student=b.mode==='student'||b.mode==='wild',recruit=student&&b.invited&&s.xp[id]<0;
  const badge=b.mode==='dean'&&!s.badges.includes(id),champ=b.mode==='final'&&!s.champ;
  const trial=b.mode==='trial',stamp=trial&&!s.trials?.includes(id);
  if(stamp)(s.trials??=[]).push(id);
  const cup=b.mode==='cup',newCup=cup&&!s.records?.[id];
  let best=false;
  if(cup){
   s.records??=departments.map(()=>0);
   best=newCup||s.records[id]>b.round-1;
   if(best)s.records[id]=b.round-1
  }
  const gain=trial?(stamp?100:35):champ?240:newCup?125:badge?108:recruit?86:student?52:67;
  const credits=trial?(stamp?5:0):champ?15:newCup?5:badge?4:recruit?2:1,ups=[],evolves=[];
  const active=b.allies.map(a=>a.id);
  const lv=top(s);
  s.xp.forEach((xp,i)=>{
   if(xp<0)return;
   const old=level(xp);
   s.xp[i]=Math.min(2900,xp+(active.includes(i)?gain:Math.floor(gain*.7)));
   const now=level(s.xp[i]);
   if(now!==old&&active.includes(i))ups.push(i);
   if(stage(now)!==stage(old))evolves.push(i)
  });
  if(recruit){
   s.xp[id]=Math.max(0,lv-1)*100;
   s.health[id]=1000;
   if(b.slot>=0)s.party[b.slot]=id
  }
  const individual=!!(b.invited&&student&&b.candidate&&(recruit||b.another)&&P.add(s,id,b.candidate,recruit));
  if(badge)s.badges.push(id);
  const honor=b.mode==='dean'&&!s.honors.includes(id)&&H.met(b);
  if(honor){
   s.honors.push(id);
   if(s.honors.length===7)s.skins.push(7);
   if(s.honors.length===21)s.skins.push(8)
  }
  const letter=b.mode==='dean'&&id===0&&s.story===3;
  if(letter){s.story=4;s.skins.push(4)}
  if(champ)s.champ=true;
  s.credits+=credits;s.wins++;
  const allowance=(trial?0:student?3:6)+(recruit&&b.precise?2:0);
  s.balance=Math.min(1e8,s.balance+allowance);
  if(b.invited&&b.mode==='wild')Y.shift(s,1);
  return {id,recruit,individual,badge,honor,letter,champ,stamp,best,gain,allowance,credits,ups,evolves}
 }
 return {season,individuals:P,year:Y,encounter,honors:H,buddy,progress,visit,activities,visitCount,cardProgress,photoKeys,book,trialNames,trialFoes,departments,count,department,talents,upgrade,wildLevel,inviteOdds,opposition,roles,traits,teams,synergy,cycles,edges,factor,stage,degrees,degreeLevels,name,level,top,unlocked,starterIds,first,start,valid,
  ordinary,bindGuardian,pactLevel,gymLevel,studentLevel,perks,cost,learn,lineUp,effect,unit,duel,player,enemy,intent,plan,preview,tactics:T.list,actions,skillName,damage,resolveStrike,snapshot,turn,sign,settle}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=League;
