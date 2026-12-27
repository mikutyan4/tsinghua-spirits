'use strict';
// Two active partners per side. Slots 0/1 always belong to the player.
// Planning is deterministic and enemies commit before player input.
const Doubles=(()=>{
 const fields={
  sunny:['晴空','航院、化学、生命、美院招式增强',[1,13,14,5]],
  rain:['降雨','水利、环境招式增强，电击可传导',[10,12]],
  storm:['雷暴','自动化、电子、电机招式增强，电击可传导',[0,6,17]],
  snow:['飘雪','物理、数学、建筑、土木招式增强',[16,15,11,9]],
  fog:['薄雾','人文、新闻、法学、求真招式增强',[20,19,18,2]]
 };
 const powers=[
  ['charge','闭环增幅'],['charge','顺风加速'],['care','归纳修复'],['charge','并行计算'],
  ['care','经费补给'],['fog','烟墨晕染'],['storm','引雷天线'],['charge','双核并行'],
  ['shield','重装掩护'],['shield','抗震桩'],['rain','行云布雨'],['shield','拱券屏障'],
  ['rain','水汽循环'],['sunny','焰色放晴'],['care','春芽再生'],['snow','雪花分形'],
  ['snow','低温凝结'],['storm','高压云团'],['shield','法理庇护'],['charge','全场广播'],['fog','荷塘起雾']
 ];
 const partners=[10,7,15,4,6,16,18,3,17,11,0,12,14,8,20,16,5,13,19,5,15];
 const moves=['attack','skill','ultimate','guard','support'];
 const names={attack:'普攻',skill:'绝技',guard:'防守',ultimate:'专属技',support:'协作'};
 const costs={attack:0,skill:1,ultimate:3};
 const limit=12;
 const firstGuardian=147;
 const valid=s=>s.pairRecords===undefined||Array.isArray(s.pairRecords)&&s.pairRecords.length===21&&
  Array.from(s.pairRecords).every(t=>Number.isInteger(t)&&t>=0&&t<=limit);
 const eligible=(s,i)=>Number.isInteger(i)&&i>=0&&i<firstGuardian+5&&s.xp[i]>=0&&s.health[i]>0&&
  (i<firstGuardian||!!(s.relics&(1<<(i-firstGuardian))));
 function challenge(L,index){
  if(!Number.isInteger(index)||index<0||index>=21)return;
  return {index,title:L.book[index].dept+'系主任',ids:[index,partners[index]+21*(1+index%6)]}
 }
 // The almanac records two departments for each trial. The first one
 // represents the guardian itself. Leave the shared route table untouched.
 const foes=match=>match.legend==null?match.ids:[firstGuardian+match.legend,match.ids[1]];
 const rivals=i=>i<2?[2,3]:[0,1];
 const active=(b,i)=>b.units[i]?.hp>0;
 function link(L,u,v){
  const a=L.department(u.id),d=L.department(v.id);
  if(a===10&&[0,6,17].includes(d)||d===10&&[0,6,17].includes(a))return '水电共鸣';
  const j=L.cycles.findIndex(row=>a!==d&&row.slice(0,3).includes(a)&&row.slice(0,3).includes(d));
  return j<0?'并肩作战':L.teams[j]
 }
 function start(L,s,team,opponent,weather='sunny',traits){
  const match=typeof opponent==='number'?challenge(L,opponent):opponent;
  if(!Array.isArray(team)||team.length!==2||team[0]===team[1]||![0,1].every(i=>eligible(s,team[i]))||
   !Array.isArray(match?.ids)||match.ids.length!==2||![0,1].every(i=>Number.isInteger(match.ids[i])&&L.book[match.ids[i]])||
   !Number.isInteger(match.legend??match.index)||(match.legend==null?!challenge(L,match.index):match.legend<0||match.legend>4))return;
  const units=[...team,...foes(match)].map((id,i)=>{
   const enemy=i>=2;
   const u=L.unit(id,15,!enemy?1:match.legend!=null?(i===2?1.32:1.06):1+.04*Math.floor(match.index/7));
   if(!enemy&&traits){
    const t=traits(id);
    u.power*=t?.power??1;
    u.max=u.hp=Math.round(u.max*(t?.hp??1));
    u.shiny=!!t?.shiny
   }
   // Only a trial opponent gets the encounter's HP multiplier. Legacy
   // 'ally' is metadata only and never changes an ally's model or moves.
   if(id>=firstGuardian)u.legend=id-firstGuardian;
   else if(i===0&&match.ally!=null)u.guardian=match.ally;
   if(enemy&&u.legend==null&&match.names?.[i-2])u.name=match.names[i-2];
   u.cd=0;
   return u
  });
  const base=Object.hasOwn(fields,match.weather??weather)?match.weather??weather:'sunny';
  const b={units,match,round:1,base,weather:base,duration:0,outcome:null,settled:false,
   links:[link(L,units[0],units[1]),link(L,units[2],units[3])]};
  b.plan=plan(L,b,2);
  return b
 }
 function available(b,i,kind){
  if(!active(b,i)||b.outcome)return false;
  const u=b.units[i];
  if(kind==='guard')return !u.cool;
  if(kind==='support')return !u.cd&&(Object.hasOwn(fields,powers[u.school][0])||active(b,i^1));
  return Object.hasOwn(costs,kind)&&u.energy>=costs[kind]
 }
 function legal(b,i,action){
  if(!active(b,i))return action==null;
  return action&&available(b,i,action.kind)&&(!Object.hasOwn(costs,action.kind)||rivals(i).includes(action.to)&&active(b,action.to))
 }
 function describe(b,i){
  const [kind,label]=powers[b.units[i].school];
  const text=fields[kind]?'3 回合 · '+fields[kind][1]:
   kind==='care'?'队友恢复 26% 体力':kind==='shield'?'队友减伤 72%':'队友伤害 +48%，灵感 +1';
  return {label,text,kind}
 }
 function arc(weather,u){
  return ['rain','storm'].includes(weather)&&[0,6,17].includes(u.school)
 }
 function multiplier(b,i,j,weather=b.weather){
  const a=b.units[i],d=b.units[j];
  const bonus=fields[weather][2].includes(a.school)?1.18:1;
  const combo=d.marked?b.links[i>>1]==='并肩作战'?1.14:1.24:1;
  const cover=d.block??1;
  const pressure=b.round>=8?1.45:1;
  return .76*bonus*combo*cover*(a.boost??1)*pressure
 }
 function preview(L,b,i,j,kind,weather=b.weather){
  return Math.round(L.damage(b.units[i],b.units[j],kind,0)*multiplier(b,i,j,weather))
 }
 // Estimate both allies as a pair. Focus lethal threats, avoid overkill and
 // use a shield on a threatened partner. Hints never inspect a human plan.
 function plan(L,b,offset=0){
  const enumerate=i=>{
   if(!active(b,i))return [null];
   const list=[];
   for(const kind of moves){
    if(!available(b,i,kind))continue;
    if(Object.hasOwn(costs,kind)){
     for(const to of rivals(i))if(active(b,to))list.push({kind,to})
    }else list.push({kind})
   }
   return list
  };
  let best=-Infinity,choice;
  for(const x of enumerate(offset))for(const y of enumerate(offset+1)){
   let score=0,weather=b.weather;
   const calls=[x,y],projections=[0,0,0,0];
   for(const [n,call] of calls.entries()){
    if(call?.kind!=='support')continue;
    const i=n+offset,other=b.units[i^1],{kind}=describe(b,i);
    if(fields[kind]){
     weather=kind;
     if(weather!==b.weather&&arc(weather,other)&&!arc(b.weather,other)&&active(b,i^1))score+=35;
     else if(weather!==b.weather)score+=7
    }else if(kind==='care')score+=Math.min(other.max-other.hp,.26*other.max)*.92;
    else if(kind==='shield'&&other.hp<other.max*.39)score+=40;
    else if(kind==='charge'&&calls[1-n]?.to!=null)score+=10
   }
   for(const [n,call] of calls.entries()){
    if(!call)continue;
    const i=offset+n,u=b.units[i],to=call.to;
    if(to==null){
     if(call.kind==='guard'&&u.energy<3&&u.hp<u.max*.48)score+=u.energy?30:44;
     // One point of energy plus a guard is enough for next round's
     // signature. Value the charge when the heal won't go to waste.
     if(call.kind==='guard'&&u.energy===1&&u.hp<=u.max*.87)score+=u.power;
     continue
    }
    const target=b.units[to],second=projections[to]>0;
    const buff=calls[1-n]?.kind==='support'&&describe(b,i^1).kind==='charge';
    const hit=preview(L,b,i,to,call.kind,weather)*(second?1.14:1)*(buff?1.48:1);
    const hp=Math.max(0,target.hp-projections[to]);
    // The deer can chain two finishers if its first one scores a KO.
    if(u.legend===2&&hp>0&&hit){
     if(call.kind==='attack'&&u.energy===2)score+=u.power*.65;
     if(call.kind==='ultimate'&&hit>=hp)score+=u.power*.5
    }
    score+=Math.min(hit,hp)+(hit>=hp&&hp>0?26:0)+(call.kind==='attack'?5:0);
    projections[to]+=hit;
    if(arc(weather,u)&&active(b,to^1))score+=.3*hit
   }
   if(score>best){best=score;choice=calls}
  }
  return choice
 }
 function actionTitle(L,b,i,call){
  const {kind,to}=call,u=b.units[i];
  return kind==='support'?describe(b,i).label:kind==='ultimate'?u.ult??L.book[u.id].ult:
   kind==='skill'?L.skillName(u,b.units[to],kind):names[kind]
 }
 const snapshot=b=>({round:b.round,units:b.units.map(u=>({...u})),weather:b.weather,duration:b.duration});
 function turn(L,b,commands){
  if(b.outcome||!Array.isArray(commands)||commands.length!==2||
    ![0,1].every(i=>legal(b,i,commands[i])))return [];
  const queue=[...commands,...b.plan];
  const events=[];
  const record=e=>events.push({...e,after:snapshot(b)});
  // Priority rotates every round and is public. Guard and support happen
  // first. A partner defeated before acting cannot move this round.
  const order=b.round%2?[0,2,1,3]:[2,0,3,1];
  for(const u of b.units){u.marked=false;u.block=u.boost=1}
  for(const i of order){
   const a=queue[i],u=b.units[i];
   if(!a)continue;
   u.cd=Math.max(0,u.cd-1);
   if(a.kind==='guard'){
    const {heal}=L.resolveStrike(u,u,'guard',0,1,.13);
    u.block*=.28;
    record({i,to:i,kind:'guard',title:'稳住阵脚',heal})
   }else if(a.kind==='support'){
    const {kind,label}=describe(b,i),to=i^1,d=b.units[to];
    u.cd=2;u.cool=0;u.energy=Math.min(4,u.energy+1);
    let heal=0;
    if(fields[kind]){b.weather=kind;b.duration=3}
    else if(kind==='shield')d.block*=.28;
    else if(kind==='care'){heal=Math.min(d.max-d.hp,Math.round(d.max*.26));d.hp+=heal}
    else {d.boost=1.48;d.energy=Math.min(4,d.energy+1)}
    record({i,to:fields[kind]?i:to,kind:'support',title:label,heal})
   }
  }
  for(const i of order){
   const call=queue[i],u=b.units[i];
   if(call?.to==null||!active(b,i)||!Object.hasOwn(costs,call.kind))continue;
   const to=active(b,call.to)?call.to:call.to^1;
   if(!active(b,to))break;
   const d=b.units[to],kind=call.kind;
   const combo=d.marked?b.links[i>>1]:'';
   const strike=L.resolveStrike(u,d,kind,0,multiplier(b,i,to));
   if(strike.hit)d.marked=true;
   const secondary=b.units[to^1];
   let splash=0;
   if(strike.hit&&arc(b.weather,u)&&secondary.hp&&L.factor(u.id,secondary.id)){
    // Propagation is a secondary effect, never a second action (no
    // energy, proc or recursion). It still respects shell and cover.
    const shell=secondary.family===4&&secondary.intact?.8:1;
    splash=Math.min(secondary.hp,Math.round(strike.hit*.36*secondary.block*shell));
    secondary.hp-=splash;
    // A propagated bolt is not a direct hit. It may break the insect
    // shell, but cannot consume the lion's opening defence or gate ward.
    if(splash&&secondary.legend!==4)secondary.intact=false;
    if(splash&&secondary.family===5&&secondary.bloom&&secondary.hp&&secondary.hp<=secondary.max/2){
     secondary.bloom=false;secondary.hp+=Math.round(secondary.max*.06)
    }
   }
   record({i,to,kind,title:actionTitle(L,b,i,{kind,to}),combo,splash,...strike})
  }
  for(const u of b.units){u.marked=false;u.block=u.boost=1}
  const left=+active(b,0)+active(b,1),right=+active(b,2)+active(b,3);
  if(!left||!right)b.outcome=left?'win':'loss';
  else if(b.round===limit){
   const health=i=>b.units[i].hp/b.units[i].max;
   b.outcome=health(0)+health(1)>health(2)+health(3)?'win':'loss'
  }else{
   if(b.duration>0&&--b.duration===0)b.weather=b.base;
   b.round++;b.plan=plan(L,b,2)
  }
  return events
 }
 function settle(s,b){
  if(b.settled||!b.outcome)return;
  b.settled=true;
  if(b.outcome!=='win')return {win:false};
  if(b.match.legend!=null)return {win:true,legend:b.match.legend};
  const i=b.match.index;
  s.pairRecords??=Array(21).fill(0);
  const prev=s.pairRecords[i],first=!prev,best=first||b.round<prev;
  if(best)s.pairRecords[i]=b.round;
  if(first){
   s.credits=Math.min(1e8,s.credits+2);s.balance=Math.min(1e8,s.balance+4)
  }
  return {win:true,best,first,rounds:s.pairRecords[i]}
 }
 return {fields,powers,names,moves,limit,valid,eligible,challenge,foes,link,start,available,legal,
  describe,preview,plan,actionTitle,snapshot,turn,settle}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Doubles;
