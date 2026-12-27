'use strict';
// Journal indices are stable across saves. The first two airborne/aquatic
// pages use their pilot department's slot; the other two use 21 and 22.
const Expeditions=(()=>{
 const sites=typeof module!=='undefined'&&module.exports?require('./secretSites.js'):SecretSites;
 const S=typeof module!=='undefined'&&module.exports?require('./fieldSkills.js'):FieldSkills;
 const quests=[];
 function quest(key,title,place,hint,ending,from,points,action,kind='seal',radius=6){
  quests[key]={key,dept:key,title,place,hint,ending,from,points,action,kind,radius,total:points.length}
 }
 quest(0,'倒着读的日晷','大草坪 · 日晷北侧','打开引路箭头，沿草坪中线向北走过两道光环。','日晷的背面藏着一行铅笔字。「不看表也知道快上课了，听自行车铃。」',[-148,369],[[-148,351],[-148,319]],'开启引路','gate',3.8);
 quest(2,'最后一行证明','近春园西楼','靠近问号徽记。根据推演，选出能让纸翼燕停飞的院系。','纸条的背面只写着两个字「显然」。翻回正面，还有密密麻麻的三页验算。',[-817,384],[[-809,384]],'推演答题');
 quest(3,'寄给未来的坐标','工字厅南门','在门额前记录锚点，离开至少 40 米，再用空间锚点折返。会替换原锚点。','门口的信箱里多了一张明信片。邮戳是明天，发件人是刚才的你。',[-261,355],[[-261,340]],'空间锚点', 'seal',9);
 quest(4,'小票上的暗号','清芬园','在清芬园用团购优惠买鸡丝凉面。翻一翻刷卡小票。','小票印着「下次请同桌」。落款处画了一只算盘鹊，爪子上还挂着一根面。',[151,-106],[[167,-106]],'去点餐','seal',9);
 quest(5,'第三种校色','新清华学堂前','打开流彩画笔，依次踏过三枚调色盘，画出一道折线。','从台阶上回望，三道笔迹拼成了一个小小的山字。',[210,407],[[205,418],[217,429],[209,441]],'流彩画笔','gate',3.8);
 quest(6,'失联的频段','罗姆电子工程馆','启动野外雷达，循着两段脉冲前进。靠近两处信号源，听完它们的呼叫。','滴、滴、嗒。原来是波波蝠把晚饭铃录成了自己的呼号。',[832,-9],[[833,-15],[834,-27]],'扫频','seal',4);
 quest(7,'第八节课','FIT 楼北侧','把时间调到黄昏，在楼北的光标处冻结课间。','计时器上悄悄跳出一节没有教室的课。课名是「在夕阳下发呆」。',[468,834],[[468,848]],'课间调度');
 quest(8,'最后一辆车','紫荆操场','在北侧展开折叠单车，向南骑过三道齿轮门。共享单车的车架放不进去。','链条响了三声，车篮里弹出一把迷你扳手。扳手上刻着「骑慢点」。',[291,-579],[[291,-558],[291,-526],[291,-494]],'折叠单车','gate',4);
 quest(9,'不在地图上的桥','校河南段 · 也可自选河岸','架好一座临时栈桥。从桥头走过桥心，抵达另一岸。','桥板下刻着一条河狸家谱。最后一个空格，刚好能写下今天的日期。',[-150,145],[[-150,145]],'架设栈桥');
 quest(11,'门与穹顶','二校门 → 大礼堂','打开识楼望远镜，在两处取景点依次对准三拱门与礼堂穹顶。','把三拱门的弧线压在穹顶上，恰好拼出一个没画完的笑脸。',[-148,505],[[-148.04,493,-148,476],[-144.2,241,-148,173]],'识楼望远镜','seal',9);
 quest(12,'只在雾中行船','水木清华南岸','在池边调候，让青雾和晚霞同时出现。','水雾里飘来一只纸船，船舷上挤着三颗荷花种子。',[-351,230],[[-334,229.3]],'借风调候','seal',9);
 quest(13,'草坪上的焰色','主楼广场南端','站在镜面池南侧的光标内，面向主楼燃放焰火。','红、黄、紫三朵火花在水中又开了一遍。最后一朵写着「实验成功」。',[549,607],[[549.28,588.9,548.63,564.35]],'点燃焰火','seal',8);
 quest(14,'一平方米的春天','生命科学馆南侧','在草地的银杏芽旁使用绿地疗愈。即使满体力也能单独唤醒种子。','一株小苗顶开土，嫩叶上挂着比自己还大的露珠。',[-534,151],[[-534,137]],'唤醒种子');
 quest(15,'二十二米的直线','理科楼南侧','从南侧的起点面向理科楼，沿直线闪现，一次落进圆环。','纸条上写着「两点之间，抄近路最快」。下面被红笔改成了「线段最短」。',[-561,73],[[-561,51]],'向量闪现','gate',4.5);
 quest(16,'失重的粉笔','物理楼前','开启低重力，在标记下起跳，触碰离地四米的粉笔星。','粉笔在半空打了个转。等它落地，黑板上已经有一道完整的抛物线。',[-404,-263],[[-394,-263]],'低重力场','seal',5.5);
 quest(17,'东操一阵风','东大操场','开启电光疾驰，按住加速向北冲过三道门。每道门都要达到 18 米/秒。','终点的风把号码布翻了过来，背面写着「无体育，不清华」。',[515,30],[[515,10],[515,-24],[515,-60]],'电光疾驰','gate',4.5);
 quest(18,'最后一个签名','野外同窗出没点','开启同窗公约，去野外用留手成功签约。已招募的同窗也可用陪练胜利见证公约。','邀请函右下角盖了枚小爪印。附注一行「双方自愿，输了也一起吃饭」。',null,[[0,0]],'同窗公约');
 quest(19,'树下第一版','学堂路 · 树下展板','到树下的光标处，朝向展板用校园头版拍一张照片。','新鲜出炉的校报贴上了展板。角落的招新启事写着「急招一位会飞的摄影师」。',[130,66],[[130.35,51,135.65,40]],'校园头版','seal',7);
 quest(20,'诗页上的月亮','近春园 · 荷塘拱桥','用园中拾句追踪近春园，抵达拱桥西侧的取景点。','你找到了诗句的下半联。今晚的月亮，一半在水里，一半在你手心。',[-620,308],[[-604.2,307.9]],'园中拾句','seal',15);
 const rareTitles=['静默电台','屋脊上的太阳','莲叶下的歌','水中的闪电'];
 const rareTales=['电波的尽头，金色的羽冠收到了第一封回信。','太阳还没落山，一根火羽先飞进了你的信封。','荷叶托起一枚小小的水车，鲸歌从叶脉间流过。','河面上那道蓝光终于停下来，变成了掌中微弱的心跳。'];
 sites.forEach((site,i)=>{
  const key=[1,21,10,22][i];
  quests[key]={...site,key,title:rareTitles[i],ending:rareTales[i],place:site.label,total:1,
   action:site.dept===1?'起飞寻踪':'下水寻踪'}
 });
 const rare=quests.filter(q=>q.id!=null);
 const byId=id=>rare.find(q=>q.id===id);
 const step=(s,q)=>s.traces?.[q.key]??0;
 const done=(s,q)=>step(s,q)===q.total;
 const count=s=>quests.filter(q=>done(s,q)).length;
 const unlocked=(s,q)=>S.pilot(s,q.dept)>=0;
 function valid(s){
  return (s.tracking===undefined||Number.isInteger(s.tracking)&&!!quests[s.tracking])&&
   (s.traces===undefined||Array.isArray(s.traces)&&s.traces.length===quests.length&&
    s.traces.every((v,i)=>Number.isInteger(v)&&v>=0&&v<=quests[i].total&&(!v||unlocked(s,quests[i])&&
     (quests[i].id==null||s.xp[quests[i].id]>=0))))
 }
 function canMeet(s,id,p){
  const q=byId(id);
  return !!(q&&p&&p.id===id&&p.dept===q.dept&&unlocked(s,q)&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.z)&&
    (q.roofY==null||p.y>q.roofY)&&Math.hypot(p.x-q.x,p.z-q.z)<=q.radius&&Math.abs(p.y-q.y)<=(q.dept===1?5:.24))
 }
 function point(s,q){
  if(q.id!=null)return q;
  const [x,z,tx,tz]=q.points[Math.min(step(s,q),q.total-1)];
  return {x,z,tx,tz,dept:q.dept,kind:q.kind}
 }
 function facing(p,x,z,yaw){
  const a=Math.atan2(p.tx-x,z-p.tz);
  return Math.cos(a-yaw)>.84
 }
 // Only advance on a measured action, never on opening a card or warping.
 function mark(s,q){
  if(!q||done(s,q)||!unlocked(s,q)||q.id!=null&&s.xp[q.id]<0)return;
  s.traces??=quests.map(()=>0);
  const final=++s.traces[q.key]===q.total;
  if(final){
   s.balance=Math.min(1e8,s.balance+2);s.credits=Math.min(1e8,s.credits+1);
   if(s.tracking===q.key)delete s.tracking
  }
  return {q,final}
 }
 function event(s,key,a){
  const q=quests[key];
  if(!q||done(s,q)||!unlocked(s,q))return;
  if(q.id!=null)return a.kind==='won'&&a.id===q.id?mark(s,q):null;
  const p=point(s,q),d=Math.hypot(a.x-p.x,a.z-p.z),near=d<=q.radius;
  let ok=false;
  switch(key){
   case 0:case 5:case 6:case 8:case 17:
    ok=a.kind==='walk'&&near&&(key===8?a.portable:a.mode===key&&!a.riding)&&(key!==17||a.speed>=18);
    break;
   case 2:ok=near&&a.kind==='answer'&&a.mult===2;break;
   case 3:ok=near&&a.kind==='recall'&&a.distance>=40;break;
   case 4:ok=a.kind==='bill'&&a.dish===0&&a.saving===1&&near;break;
   case 7:ok=near&&a.mode===7&&s.clock%7===5;break;
   case 9:ok=a.kind==='crossed';break;
   case 11:ok=near&&a.mode===11&&facing(p,a.x,a.z,a.yaw);break;
   case 12:ok=near&&a.dusk&&a.mist&&a.kind==='weather';break;
   case 13:ok=near&&a.kind==='burst'&&facing(p,a.x,a.z,a.yaw);break;
   case 14:ok=near&&a.kind==='bloom'&&a.grass;break;
   case 15:ok=near&&a.kind==='blink'&&a.distance>=20;break;
   case 16:ok=near&&a.mode===16&&a.air>=4;break;
   case 18:ok=a.kind==='won'&&a.law;break;
   case 19:ok=near&&a.kind==='press'&&facing(p,a.x,a.z,a.yaw);break;
   case 20:ok=a.kind==='verse'&&near&&a.verse===3;break
  }
  if(ok)return mark(s,q)
 }
 return {quests,rare,byId,count,done,step,valid,canMeet,event,point,unlocked,facing}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Expeditions;
