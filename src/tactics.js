'use strict';
// Only the dean's own partner runs this script. All state kept in a duel
// consists of primitive values so a preview can replay the exact same turn.
const DeanTactics=(()=>{
 const defending=move=>move==='guard'||move==='swap';
 const cast=move=>move==='skill'||move==='ultimate';
 const rule=(title,tip,counter,react)=>({title,tip,counter,react});
 function charge(title,counter,release,bonus){
  const action=counter==='attack'?'普攻':'绝技';
  const setup=rule(title,action+'打断并减伤一半，休息或换人阻止'+title+'。否则下回合伤害 +'+bonus+'%',counter,move=>{
   if(move===counter)return {incoming:.5,text:action+'打断'+title+' · 伤害减半'};
   if(defending(move))return {text:(move==='guard'?'休息':'换人')+'阻止了'+title};
   return {ready:true,text:title+'完成 · 下回合'+release}
  });
  setup.follow=rule(release,'伤害 +'+bonus+'%，休息或换人减伤','guard',move=>({
   incoming:1+bonus/100,text:defending(move)?'挡下'+release:release+'命中'
  }));
  return setup
 }
 function screen(title,counter){
  const action=counter==='attack'?'普攻':'绝技';
  return rule(title,action+'破防并增伤 25%，其余攻击伤害减半',counter,move=>{
   if(defending(move))return {text:'避开了'+title};
   if(move===counter)return {outgoing:1.25,text:action+'击破'+title};
   return {outgoing:.5,text:title+'挡住一半伤害'}
  })
 }
 const list=[
  charge('蓄电','attack','放电',60),
  rule('俯冲','休息或换人额外减伤一半，否则对方伤害 +25%','guard',move=>
   defending(move)?{incoming:.5,text:'避开俯冲'}:{incoming:1.25,text:'俯冲命中'}),
  rule('反证','绝技与专属技伤害减半，普攻增伤 30%','attack',move=>
   cast(move)?{outgoing:.5,text:'招式被反证'}:move==='attack'?{outgoing:1.3,text:'普攻突破反证'}:{}),
  rule('缓存','绝技消耗的 1 格灵感立即返还','skill',move=>
   move==='skill'?{energy:1,text:'缓存命中'}:{}),
  rule('收息','普攻打断收息，否则对方回复 5% 体力','attack',move=>
   move==='attack'?{text:'普攻打断收息'}:{heal:.05,text:'对方收息'}),
  screen('叠色','attack'),
  rule('干扰','绝技和专属技额外消耗 1 格灵感，普攻避开干扰','attack',move=>
   cast(move)?{energy:-1,text:'信号受扰'}:{text:'避开干扰'}),
  rule('猜招','普攻伤害 −40%，绝技与专属技伤害 +25%','skill',move=>
   cast(move)?{outgoing:1.25,text:'猜招得手'}:move==='attack'?{outgoing:.6,text:'普攻被识破'}:{}),
  rule('连钳','休息或换人拆招，否则伤害提高 30%','guard',move=>
   defending(move)?{text:'拆开连钳'}:{incoming:1.3,text:'连钳命中'}),
  rule('卸力','普攻破坏支点，使对方伤害减半','attack',move=>
   move==='attack'?{incoming:.5,text:'击破支点'}:{}),
  charge('蓄水','skill','开闸',50),
  screen('屏障','skill'),
  rule('净化','绝技或专属技吸收净化之力，额外回复 6% 体力','skill',move=>
   cast(move)?{recover:.06,text:'吸收净化之力'}:{}),
  rule('催化','绝技或专属技会使对方伤害提高 35%，建议普攻','attack',move=>
   cast(move)?{incoming:1.35,text:'触发催化'}:{text:'避开催化'}),
  rule('再生','绝技或专属技封住再生，否则对方回复 8% 体力','skill',move=>
   cast(move)?{text:'封住再生'}:{heal:.08,text:'对方再生'}),
  rule('奇偶','行动前灵感为奇数时绝技增伤，偶数时普攻增伤','skill'),
  rule('借力','普攻借力，回复本次造成伤害的 25%','attack',move=>
   move==='attack'?{drain:.25,text:'借力回复体力'}:{}),
  rule('磁场','休息或换人可额外获得 1 格灵感','guard',move=>
   defending(move)?{energy:1,text:'借磁场充能'}:{}),
  rule('禁令','专属技伤害减半，绝技可削弱对方 30% 伤害','skill',move=>
   move==='ultimate'?{outgoing:.5,text:'专属技受限'}:move==='skill'?{incoming:.7,text:'绝技申诉成功'}:{}),
  rule('抢头条','普攻抢先，伤害提高 40%，否则对方伤害提高 15%','attack',move=>
   move==='attack'?{outgoing:1.4,text:'抢到头条'}:{incoming:1.15,text:'对方抢到头条'}),
  rule('留白','休息时额外回复 8% 体力并减免本次全部伤害','guard',move=>
   move==='guard'?{recover:.08,incoming:0,text:'留白 · 完全格挡'}:{})
 ];
 function current(b){
  if(b.mode!=='dean'||b.outcome||b.fi!==b.foes.length-1||b.skippedTactic===b.enemyTurns)return null;
  const tactic=list[b.id];
  if(b.charged)return tactic.follow;
  if(b.enemyTurns%3)return null;
  if(b.id!==15)return tactic;
  const odd=b.allies[b.ai].energy%2,counter=odd?'skill':'attack';
  return rule(tactic.title,(odd?'奇数灵感 · 绝技':'偶数灵感 · 普攻')+'伤害提高 35%',counter,move=>
   move===counter?{outgoing:1.35,text:'奇偶相合'}:{})
 }
 return {list,current}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=DeanTactics;
