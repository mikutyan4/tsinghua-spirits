'use strict';
// Observe valid turns after combat resolves. The caller owns the win check.
// Only primitives belong here: the preview engine shallow-copies a duel.
const Honors=(()=>{
 const goals=[
  '蓄电时用普攻打断','俯冲时休息躲避','进攻只用普攻',
  '缓存时用绝技紧接绝技','每次收息都用普攻','普攻破叠色后紧接绝技',
  '全场不连续重复同一操作','两位伙伴各用过绝技','连钳时主动换人',
  '普攻击破支点且全员不倒','开闸时休息挡水','绝技破屏障并用绝技收尾',
  '净化时用绝技或专属技回血','普攻与绝技连续交替三招','用绝技或专属技封住再生',
  '按奇偶提示命中一次','借力时用普攻恢复体力','磁场时休息紧接专属技',
  '绝技申诉且全场不用专属技','用普攻击倒新闻主任','留白时休息紧接换人'
 ];
 function record(b,kind,plan,events){
  if(b.mode!=='dean'||!events?.length)return;
  const title=plan?.title,attack=kind==='attack',skill=kind==='skill',cast=skill||kind==='ultimate';
  const hit=events.find(e=>e.side===0);
  // For a two-move combination, only the very next action counts, including
  // a free relay switch. A later successful combination remains valid.
  function combo(start,finish){
   if(b.honorNext&&kind===finish)b.honorMet=true;
   b.honorNext=start
  }
  switch(b.id){
   case 0:if(title==='蓄电'&&attack)b.honorMet=true;break;
   case 1:if(title==='俯冲'&&kind==='guard')b.honorMet=true;break;
   case 2:
    if(attack)b.honorMet=true;
    if(cast)b.honorFailed=true;
    break;
   case 3:combo(title==='缓存'&&skill,'skill');break;
   case 4:
    if(title==='收息'){
     if(attack)b.honorMet=true;else b.honorFailed=true
    }
    break;
   case 5:combo(title==='叠色'&&attack,'skill');break;
   case 6:
    if(b.honorLast===kind)b.honorFailed=true;
    b.honorMet=true;b.honorLast=kind;
    break;
   case 7:
    if(skill){
     const id=hit.before.a.id;
     if(b.honorCaster!==undefined&&b.honorCaster!==id)b.honorMet=true;
     b.honorCaster=id
    }
    break;
   case 8:if(title==='连钳'&&kind==='swap')b.honorMet=true;break;
   case 9:
    if(title==='卸力'&&attack)b.honorMet=true;
    if(b.allies.some(a=>!a.hp))b.honorFailed=true;
    break;
   case 10:if(title==='开闸'&&kind==='guard')b.honorMet=true;break;
   case 11:
    if(title==='屏障'&&skill)b.honorBroke=true;
    if(b.honorBroke&&skill&&hit.after.fi===b.foes.length-1&&!hit.after.d.hp)b.honorMet=true;
    break;
   case 12:if(title==='净化'&&cast&&hit.heal>0)b.honorMet=true;break;
   case 13:
    b.honorChain=attack||skill?(b.honorLast!==kind?1+(b.honorChain||0):1):0;
    b.honorLast=kind;
    if(b.honorChain>=3)b.honorMet=true;
    break;
   case 14:if(title==='再生'&&cast)b.honorMet=true;break;
   case 15:if(title==='奇偶'&&kind===plan.counter&&hit.hit>0)b.honorMet=true;break;
   case 16:if(title==='借力'&&attack&&hit.heal>0)b.honorMet=true;break;
   case 17:combo(title==='磁场'&&kind==='guard','ultimate');break;
   case 18:
    if(title==='禁令'&&skill)b.honorMet=true;
    if(kind==='ultimate')b.honorFailed=true;
    break;
   case 19:if(attack&&hit.after.fi===b.foes.length-1&&!hit.after.d.hp)b.honorMet=true;break;
   case 20:combo(title==='留白'&&kind==='guard','swap');break
  }
 }
 const met=b=>b.mode==='dean'&&!!b.honorMet&&!b.honorFailed;
 return {goals,record,met}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Honors;
