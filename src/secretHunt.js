'use strict';
// Journal, field markers and action feedback. All durable progress goes
// through Expeditions.event; setting a waypoint never awards a stamp.
function createSecretHunt({L,view,btn,strong,rows,img,save,fx,sheet,explore,start,use,challenge,refreshScore}){
 const E=Expeditions,S=FieldSkills,{quests,rare,done,step,unlocked}=E;
 const player=()=>view().s;
 const validKey=k=>Number.isInteger(k)&&!!quests[k];
 const dist=p=>Math.hypot(px-p.x,pz-p.z);
 const rareCount=s=>rare.filter(q=>done(s,q)).length;
 const stamp=(s,q)=>done(s,q)?'已盖章':!unlocked(s,q)?'去招募':s.tracking===q.key?'追踪中':step(s,q)?step(s,q)+' / '+q.total:'未发现';
 const progress=s=>E.count(s)+' / '+quests.length;
 const title=count=>['初入园','踏青客','寻迹者','园中通','清华园寻星人'][[1,5,12,23].filter(n=>count>=n).length];
 const species=(s,q)=>L.name(q.id,s.xp[q.id]<0?L.wildLevel(s,q.id):L.level(s.xp[q.id]));
 const tracking=s=>quests[s.tracking];
 const ink=q=>q.dept===10?'#087573':q.dept===1?'#395db4':L.book[q.dept].color;
 let tab=0,selected,beacon,route,old,heading,caption,button,bridge,lastCrossing,markerKey;
 const pages=['全部','屋顶与水域','已解锁','已收录'];
 function tile(s,q){
  const seen=done(s,q),ready=unlocked(s,q),school=L.book[q.dept].dept;
  const who=q.id??(ready?S.pilot(s,q.dept):q.dept);
  return btn('clue:'+q.key,
   '<span class="journalPic" style="--school:'+ink(q)+'">'+img(who)+'</span>'+
   '<span><small>'+school+' · '+(q.id!=null?q.place:S.list[q.dept].title)+'</small>'+
   '<b>'+(q.id==null?q.title:species(s,q))+'</b></span><em>'+stamp(s,q)+'</em>',
   'entryTile'+(seen?' stamped':ready?' available':' sealed')+(q.id!=null?' rareTile':''))
 }
 function page(nextTab=tab){
  const s=player();tab=nextTab;
  const pin=tracking(s);
  const show=q=>!tab||tab===1&&q.id!=null||tab===2&&unlocked(s,q)&&!done(s,q)||tab===3&&done(s,q);
  const cards=list=>'<div class="entryGrid'+(list[0]?.id!=null?' rareGrid':'')+'">'+rows(list,q=>tile(s,q))+'</div>';
  const special=rare.filter(show),regular=quests.filter(q=>q.id==null&&show(q));
  const count=E.count(s);
  sheet('journal','探索手记','隐藏委托　 /　'+title(count)+'　·　'+progress(s),
   '<div class="stampStrip" aria-label="集章册">'+rows(quests,q=>{
    const state=done(s,q)?'filled':s.tracking===q.key?'pinned':'';
    const mark=done(s,q)?'✦':q.id!=null?'◇':String(q.key+1);
    return '<button data-do="clue:'+q.key+'" class="'+state+'" aria-label="'+q.title+' · '+stamp(s,q)+'">'+mark+'</button>'
   })+'</div>'+
   '<div class="tabs journalTabs">'+rows(pages,(v,i)=>btn('journal:'+i,v,i===tab?'on':''))+'</div>'+
   (pin?'<div class="pinStrip">'+btn('clue:'+pin.key,'追踪中 · '+pin.title+'　›')+btn('unpin','取消追踪')+'</div>':'')+
   (special.length?'<h3>四处秘遇　<small>'+rareCount(s)+' / 4</small></h3><p>课表上没有它们。到附近起飞或下水，亲自靠近后按 E。</p>'+cards(special):'')+
   (regular.length?'<h3>校园彩蛋　<small>'+(count-rareCount(s))+' / 19</small></h3>'+cards(regular):'')+
   (!regular.length&&!special.length?'<p>这里还没有手记。切回「全部」看看下一条线索。</p>':'')+
   '<p>每枚新印章奖励 1 学分、2 餐点。收齐 23 枚，获得手记称号「清华园寻星人」。</p>',
   'large journalWindow')
 }
 function detail(k){
  if(!validKey(k))return;
  const s=player(),q=quests[k],seen=done(s,q),able=unlocked(s,q),b=L.book[q.dept],r=q.id!=null;
  const who=r?q.id:able?S.pilot(s,q.dept):q.dept;
  const pilot=b.dept+' · '+S.list[q.dept].title;
  const already=r&&s.xp[q.id]>=0;
  sheet('clue',q.title,(r?'秘遇':'彩蛋')+'　 /　'+stamp(s,q),
   '<div class="clueSheet"><div class="clueArt" style="--school:'+ink(q)+'">'+img(who)+'<div><small>'+pilot+'</small>'+
   '<h3>'+(r?species(s,q):q.place)+'</h3>'+(r?'<small>'+q.place+'</small>':'')+'</div></div>'+
   '<p>'+q.hint+'</p>'+
   (seen?'<blockquote>✦　'+q.ending+'</blockquote>':
    '<div class="clueScore">'+(q.total>1?'已过 '+step(s,q)+' / '+q.total+'　·　':'')+'首次完成　学分 +1　餐点 +2</div>')+
   (r?'<small>'+(already?'已招募。到现场赢一场陪练也能盖章。':'靠近按 E，先留手再递邀请函。击倒只能获得切磋奖励。')+'</small>':'')+
   (!able?strong('power:'+q.dept,'先去招募'+b.dept+'同窗　›'):
    (r||!seen?strong('depart:'+k,r?(q.dept===1?'去附近起飞':'去附近下水')+'　›':step(s,q)?'从上一站继续　›':'前往附近　›'):'')+
    (s.tracking===k?btn('unpin','取消追踪','secondary'):!seen?btn('pinTrace:'+k,'从当前位置追踪','secondary'):'')+
    (!r&&!seen?btn('useTrace:'+k,'就地使用 · '+q.action,'secondary'):''))
   +btn('journal','‹　探索手记','link')+'</div>','narrow')
 }
 function point(s,q){
  if(!q)return null;
  const base=E.point(s,q);
  if(q.id!=null)return {...base,stage:L.stage(L.wildLevel(s,q.id)),look:L.individuals.looks(L.individuals.candidate(s,q.id,59))};
  if(q.key===9&&temporaryBridge){
   const b=temporaryBridge,f=lastCrossing?.mid?1:.5;
   const x=b.x+(b.tx-b.x)*f,z=b.z+(b.tz-b.z)*f;
   return {...base,x,z,y:height(x,z)-1.65,kind:'gate'}
  }
  if(q.key===18){
   const locs=view().field.locs;
   if(!markerKey||markerKey.clock!==s.clock||markerKey.seed!==s.seed){
    const pick=S.signal(s,Ecology,locs,px,pz,false);
    markerKey={clock:s.clock,seed:s.seed,i:pick.i}
   }
   const {x,z}=locs[markerKey.i];
   return {...base,x,z,i:markerKey.i,y:height(x,z)-1.65}
  }
  const [x,z]=nearestClear(base.x,base.z,3.5)??[base.x,base.z];
  const back=q.points[step(s,q)-1]??q.from;
  const yaw=back?Math.atan2(x-back[0],back[1]-z):undefined;
  return {...base,x,z,y:height(x,z)-1.65,yaw}
 }
 function track(k,depart=false){
  if(!validKey(k)||!unlocked(player(),quests[k]))return;
  const s=player(),q=quests[k];
  s.tracking=k;save();
  if(!depart){explore();textToast('已追踪「'+q.title+'」　·　N 看线索');return}
  start(q,point(s,q))
 }
 function unpin(){
  delete player().tracking;save();hide();explore()
 }
 function action(k){
  const s=player(),q=quests[k];
  if(!q||!unlocked(s,q))return;
  if(q.id!=null)return contact();
  if(!done(s,q)&&s.tracking!==q.key){s.tracking=k;save()}
  use(q,point(s,q))
 }
 function celebration(q){
  const n=E.count(player());
  textToast('',5600);
  $('note').innerHTML='<span class="traceToast"><strong>✦ '+q.title+'　·　'+n+' / '+quests.length+'</strong>'+
   q.ending+'<small>学分 +1　餐点 +2'+(n===quests.length?'　·　清华园寻星人':'')+'</small></span>'
 }
 function event(k,info={}){
  const {s,active,ride,sky,swim}=view();
  if(!s||sky||swim)return;
  const result=E.event(s,k,{x:px,z:pz,yaw,mode:active,riding:!!ride,portable:!!ride?.portable,...info});
  if(!result)return;
  const {q,final}=result;
  save();if(final)refreshScore();fx(final?'win':'pay');
  if(!final)textToast(q.title+'　·　'+step(s,q)+' / '+q.total+'　跟随下一个标记',2600);
  else if(!['won','bill','press'].includes(info.kind))celebration(q);
  if(final&&selected===q)hide();
  return result
 }
 function walked(m,dt){
  const {s,active,ride}=view();
  if(!s||m<=.001||!dt)return;
  const key=ride?.portable?8:active;
  if([0,5,6,8,17].includes(key)){
   const r=event(key,{kind:'walk',speed:m/dt});
   if(r&&[0,6].includes(key))use(r.q,r.final?null:point(s,r.q),true)
  }
  if(bridge!==temporaryBridge){bridge=temporaryBridge;lastCrossing=null}
  if(bridge&&!done(s,quests[9])){
   const b=bridge,l=Math.hypot(b.tx-b.x,b.tz-b.z),u=((px-b.x)*(b.tx-b.x)+(pz-b.z)*(b.tz-b.z))/(l*l);
   if(!lastCrossing&&u<.15&&b.deck(px,pz)!=null)lastCrossing={mid:false};
   if(lastCrossing){
    if(b.deck(px,pz)!=null&&u>.4&&u<.6)lastCrossing.mid=true;
    if(lastCrossing.mid&&Math.hypot(px-b.tx,pz-b.tz)<2){event(9,{kind:'crossed'});lastCrossing=null}
    else if(b.deck(px,pz)==null)lastCrossing=null
   }
  }
 }
 function travelMode(){
  const {sky,swim}=view();
  return sky&&!sky.landing?1:swim?10:-1
 }
 function proof(q){
  const {sky,swim}=view();
  return {id:q.id,dept:travelMode(),x:px,z:pz,y:sky?.y??swim?.y}
 }
 function contact(id,another=false){
  const {s}=view();
  const q=rare.find(r=>(id==null||r.id===id)&&E.canMeet(s,r.id,proof(r)));
  if(!q)return textToast('再靠近一点，留意方向和高度');
  challenge(q,proof(q),another)
 }
 function hide(){
  if(old)$('hunt').hidden=true;
  selected=route=old=null;beacon?.hide()
 }
 function reset(){
  hide();bridge=lastCrossing=markerKey=null;tab=0
 }
 function pick(s,mode){
  const q=tracking(s);
  if(mode>=0){
   // Always let the player deliberately encounter a nearby untracked species.
   return rare.find(r=>r.dept===mode&&dist(r)<80)??(q?.dept===mode?q:null)
  }
  if(q)return q;
  let nearest=null,best=22;
  for(const r of quests){
   if(done(s,r)||r.key===18)continue;
   const p=r.id!=null?{x:r.from[0],z:r.from[1]}:E.point(s,r);
   const d=dist(p);
   if(d<best){best=d;nearest=r}
  }
  return nearest
 }
 function photograph(t){
  if(old)$('hunt').hidden=true;
  old=route=null;
  if(selected?.id!=null&&travelMode()===selected.dept)drawMarker(point(player(),selected),t);
  else beacon?.hide()
 }
 function drawMarker(p,t){
  beacon??=SecretBeacon.create(T,scene);
  beacon.frame({point:p,t,px,pz,reduced:stillAir.matches})
 }
 function frame(t){
  const {s,sky,swim,active}=view();
  if(!s||sky?.landing)return hide();
  const mode=travelMode();
  if(mode<0){
   if(active===7||active===11||active===16)event(active,{air,kind:'field'})
  }
  const q=pick(s,mode);
  if(!q)return hide();
  selected=q;
  const special=q.id!=null,here=special&&mode>=0,pinned=s.tracking===q.key;
  const p=special&&!here?{x:q.from[0],z:q.from[1]}:point(s,q);
  const d=dist(p),dy=sky?q.y-sky.y:0;
  const ready=here&&E.canMeet(s,q.id,proof(q));
  route=pinned||here?p:null;
  if((!special||here)&&q.key!==18&&d<100){
   drawMarker(p,t)
  }else beacon?.hide();
  const el=$('hunt');
  const action=here?ready?'rareMeet':null:pinned&&!special?'useTrace:'+q.key:'clue:'+q.key;
  const label=here?ready?'相遇 E':Math.abs(dy)>5?(dy>0?'升高':'降低')+' '+Math.round(Math.abs(dy))+' m':'靠近':pinned&&!special?q.action:'看线索';
  const name=here?species(s,q):pinned?q.title:'附近有线索';
  const key=[q.key,action,name,pinned,ready].join('/');
  if(old!==key){
   old=key;el.hidden=false;
   el.className=ready?'nearSecret':here?'onVoyage':'';
   el.innerHTML='<i>↑</i><button class="huntNote" data-do="'+(here?'rareMeet':'clue:'+q.key)+'"><b>'+name+'</b><small></small></button>'+
    '<button class="huntAct" '+(action?'data-do="'+action+'"':'disabled')+'></button>';
   heading=el.firstElementChild;caption=el.querySelector('small');button=el.lastElementChild;
   if(!here)button.title='按 I '+label
  }
  const suffix=here&&sky?'　海拔 '+q.y+' m':q.total>1&&pinned?'　'+step(s,q)+' / '+q.total:'';
  const text=(ready?'已抵达':Math.ceil(d)+' m')+suffix;
  if(caption.textContent!==text)caption.textContent=text;
  if(button.textContent!==label)button.textContent=label;
  heading.style.transform='rotate('+(Math.atan2(p.x-px,pz-p.z)-yaw)+'rad)'
 }
 function interact(){
  if(selected)button.click();else page()
 }
 return {page,detail,track,unpin,action,interact,contact,walked,event,frame,photograph,hide,reset,progress,route:()=>route,selection:()=>selected}
}
