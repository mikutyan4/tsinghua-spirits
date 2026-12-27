'use strict';
// IDs follow the league table. Each of the seven families can lend its field skill.
const FieldSkills=(()=>{
 const groups=['全部','已解锁','行动','探索','生活'];
 const list=[
  [3,'引路箭头','跟随金色箭头找书签、系馆或食堂。'],
  [2,'乘风飞行','T 起降，空格升高，C 下降。'],
  [3,'赛前推演','看主任的阵容，为每场挑出克制对手的同窗。'],
  [2,'空间锚点','记住脚下的位置和朝向，随时折返。'],
  [4,'食堂团购','单价满 5 餐点的菜自动减 1，便当费不变。'],
  [4,'流彩画笔','在走过的地方留下一串会消散的彩墨。'],
  [3,'野外雷达','追踪本课间未招募或最稀有的野外精灵。'],
  [3,'课间调度','暂停自然换课，或挑一个好时段去寻踪。'],
  [2,'折叠单车','随地展开一辆快车，免费骑行，不接送信单。'],
  [2,'架设栈桥','在河岸间搭一座可步行、可骑车的临时木桥。'],
  [2,'踏浪游泳','河边按 U 入水，穿过桥洞，再按 U 靠岸。'],
  [3,'识楼望远镜','转动镜头，辨认视野中的教学楼和地标。'],
  [4,'借风调候','驱散薄雾、召来青雾或等一场金色晚霞。'],
  [4,'焰色反应','在前方燃放一组焰火，按 P 可取景留念。'],
  [4,'绿地疗愈','在草地给出战同窗恢复 25% 体力，每两胜充能。'],
  [2,'向量闪现','沿镜头方向闪现至最远 22 米的可落脚点。'],
  [2,'低重力场','跳得更高，缓缓落下。用空格或跳跃键。'],
  [2,'电光疾驰','步行与跑步都提速，按住 Shift 全速冲刺。'],
  [3,'同窗公约','野外用过留手，对方体力降至一半即可稳邀。'],
  [4,'校园头版','用镜头记录此刻，印一张自己的校园报。'],
  [3,'园中拾句','到六处风景里收集短诗，编成自己的园中诗集。']
 ].map(([group,title,desc],id)=>({group,title,desc,id}));
 const poems=[
  [1,'白门把春光分成三页，\n我从中间那页走进来。'],
  [3,'钟声沉到草尖，\n风一过，又响了一遍。'],
  [4,'一扇窗亮起来，\n书里的黄昏就晚了一章。'],
  [7,'小桥拱起一弯月，\n鱼儿衔走了下半边。'],
  [8,'风翻动路旁的海报，\n每一张都写着「一起」。'],
  [11,'天光在池中练字，\n写到主楼，落下一朵云。']
 ];
 function pilot(s,dept){
  if(!s||!list[dept])return -1;
  const knows=id=>id>=0&&s.xp[id]>=0&&(id<147?id%list.length:
   (typeof module!=='undefined'&&module.exports?require('./guardians.js'):Guardians).list[id-147]?.dept)===dept;
  if(knows(s.buddy))return s.buddy;
  return s.party.find(knows)??s.xp.findIndex((_,id)=>knows(id))
 }
 function blink(x,z,yaw,free){
  for(let n=22;n>=2;n-=.5){
   const u=x+n*Math.sin(yaw),v=z-n*Math.cos(yaw);
   if(free(u,v)&&free(u+.28,v)&&free(u-.28,v)&&free(u,v+.28)&&free(u,v-.28))return [u,v]
  }
 }
 function bloom(s,grass){
  if(!grass)return '需要站在草地上';
  const wait=Math.max(0,(s.bloomWin??-2)+2-s.wins);
  if(wait)return '再赢 '+wait+' 场切磋即可充能';
  const ids=s.party.filter(i=>s.health[i]>0&&s.health[i]<1000);
  if(!ids.length)return '没有能恢复的队员，体力耗尽请去食堂';
  ids.forEach(i=>s.health[i]=Math.min(1000,s.health[i]+250));
  s.bloomWin=s.wins;
  return ''
 }
 function wild(s,E,offset=0){
  return E.routes.map((_,i)=>{
   const id=E.spawn(i,(s.clock+offset)%126,s.seed);
   return {i:i+30,id,rare:E.rarity(id),fresh:s.xp[id]<0}
  })
 }
 function signal(s,E,locs,x,z,rare){
  const dist=a=>Math.hypot(locs[a.i].x-x,locs[a.i].z-z);
  return wild(s,E).sort((a,b)=>(rare?b.rare-a.rare:0)||b.fresh-a.fresh||dist(a)-dist(b))[0]
 }
 function counter(s,L,enemy){
  const score=i=>L.factor(i,enemy)*100+L.level(s.xp[i])-L.factor(enemy,i)*4;
  return s.xp.map((_,i)=>i).filter(i=>s.xp[i]>=0&&s.health[i]>0).sort((a,b)=>score(b)-score(a))[0]
 }
 return {list,groups,poems,pilot,blink,bloom,wild,signal,counter}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FieldSkills;
