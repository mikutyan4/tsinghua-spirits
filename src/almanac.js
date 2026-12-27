'use strict';
function createAlmanac({L,T,state,context,btn,strong,img,sheet,save,fx,explore,advance,go,fly,swim,land,pairs,skill,info,fight,show,remount}){
 const Y=L.year,P=L.individuals,G=Guardians;
 const weatherIcons=['☀','☂','ϟ','❄','≋'];
 const palette=['#0f7766','#6753a5','#a55b19','#166e94','#543383'];
 const today=()=>Y.now(state());
 const nowName=a=>Y.hours[a.period]+' · '+Y.labels[a.w];
 const chips=s=>Y.visits.slice(0,4).map((q,i)=>'<span style="--season:'+palette[i]+'" class="'+(Y.owns(s,i)?'lit':'')+'">'+q.token+'</span>').join('');
 let track=null,guestTick,selected,art,artKey,notice,marker,temple,visitor;
 function dispose(){
  if(!art)return;
  art.removeFromParent();art.clear();art=artKey=null
 }
 function hide(){
  if(notice)$('omen').hidden=true;
  marker=notice=selected=null;dispose()
 }
 function reset(){hide();track=null;temple?.hide()}
 function guest(){
  const s=state(),tick=Y.stamp(s);
  if(visitor&&visitor.tick===tick&&visitor.seed===s.seed)return visitor;
  const q=Y.guest(s),[x,z]=nearestClear(q.x,q.z,6)??[q.x,q.z];
  return visitor={...q,x,z,r:7,seed:s.seed}
 }
 function title(q){return L.name(q.id,L.wildLevel(state(),q.id))}
 function page(){
  const s=state(),a=today(),g=guest(),v=P.looks(P.candidate(s,g.id,60));
  const list=Y.visits.map((q,i)=>{
   const d=i===4?null:Y.wait(s,i),owned=Y.owns(s,i);
   return btn('legend:'+i,'<span>'+(i<4?Y.names[i]:'门')+'</span><div><b>'+G.list[i].name+'</b><small>'+q.place+'</small><em>'+
    (s.xp[L.ordinary+i]>=0?'✓ 已结契 · Lv.'+L.level(s.xp[L.ordinary+i]):owned?'✦ '+q.token+' · 可结契':i===4?(Y.available(s,i)?'秘境已开启':'集齐四枚信物'):Y.labels[Y.omen[i]]+' · '+(!d?'此刻可寻':d+' 节课后'))+'</em></div>›','seasonTile s'+i)
  }).join('');
  const forecast=Array.from({length:7},(_,i)=>{
   const b=Y.now(s,i),g=Y.guest(s,i),rare=P.looks(P.candidate({...s,cycles:0,clock:b.tick},g.id,60)).shiny;
   return btn('forecast:'+i,'<small>'+(i?Y.hours[b.period]:'现在')+'</small><b>'+weatherIcons[b.w]+'</b>'+b.label+'<em>'+(rare?'✧ 异色':b.open?'有传说':'')+'</em>',i?'':'on')
  }).join('');
  sheet('almanac','四季传说','清华园　/　第 '+a.day+' 天　·　'+Y.names[a.idx]+'日 '+nowName(a),
   '<div class="yearHead"><div class="tokens">'+chips(s)+'</div>'+btn('pairs','院系双打　›','pairJump')+'</div>'+
   '<div class="seasonTiles">'+list+'</div>'+
   '<h3>七节课预报</h3><div class="forecast">'+forecast+'</div>'+
   '<p>每两天换季。点守护兽可等到试炼天气。首胜后凭信物结契，神兽可加入队伍。点预报查看来客。</p>'+
   btn('forecast:0',img(g.id)+'<span><small>当季来客　·　'+g.place+'</small><b>'+(v.shiny?'✧ 异色 ':'')+title(g)+'</b></span><em>异色率 1/12　›</em>','guestTile')+
   (track!=null?btn('forgetYear','取消当前追踪','link'):'')+btn('journal','查看探索手记','link'),'large yearWindow')
 }
 function detail(i){
  const s=state(),q=Y.visits[i],soul=G.list[i],owned=Y.owns(s,i);
  const id=L.ordinary+i,b=L.book[id],signed=s.xp[id]>=0;
  const wait=i===4?0:Y.wait(s,i),missing=i===4&&!Y.available(s,4);
  const dep=i===0?10:i===1?1:null,locked=dep!=null&&FieldSkills.pilot(s,dep)<0;
  sheet('legend',soul.name,'四季传说　 /　'+q.place,
   '<div class="godView s'+i+'"><canvas id="godView" aria-label="守护兽三维模型"></canvas><b>'+soul.ult+'</b></div>'+
   (i===4?'<div class="tokens">'+chips(s)+'</div>':'')+
   '<p>'+q.tip+' '+(i===2?'已收集 '+(s.ginkgo||0)+' / 3 枚金叶。':'')+'</p>'+
   '<p><b>'+b.dept+' · '+L.roles[b.role]+'　'+b.talent[0]+'</b>　'+b.talent[1]+'<br>'+b.ult+' · '+b.special+'</p>'+
   (signed?strong('book:'+id,'已结契 · Lv.'+L.level(s.xp[id])+'　查看与编队'):
    owned?strong('pact:'+i,'用'+q.token+'结契 · 招募'+soul.name):'')+
   (missing?'<p>还有信物没有点亮，先去找四季守护兽。</p>':
    locked?strong('power:'+dep,'先去招募'+L.book[dep].dept+'伙伴'):
    btn('seek:'+i,(wait?'等 '+wait+' 节课，':'')+(i===0?'从池边下水':i===1?'从广场起飞':'前往附近')+'　›',owned?'secondary':'primary'))+
   (i<4&&!locked&&!wait?btn('followYear:'+i,'从当前位置追踪','secondary'):'')+
   '<small>'+(signed?'神兽独立升级，每只限一位。再战可练习配合。':owned?'已获得信物，随时可结契。失手不消耗信物。':'双打需要两种有体力的同窗。首胜获得信物，可招募一只神兽。')+'</small>'+btn('almanac','‹ 四季传说','link'),'narrow godSheet');
  show($('godView'),soul.dept,2,null,G.model(T,i))
 }
 function forecast(n){
  const s=state(),a=Y.now(s,n),g=Y.guest(s,n),v=P.describe(s,g.id,P.candidate({...s,cycles:0,clock:a.tick},g.id,60));
  sheet('forecast',title(g),a.label+'　 /　'+Y.hours[a.period]+' · '+g.place,
   '<div class="godView s'+a.idx+'"><canvas id="guestView"></canvas><b>'+(v.shiny?'✧ 异色':'当季来客')+'</b></div>'+
   '<p>'+v.nature+' · '+v.talent+'　攻 '+v.a+'　体 '+v.d+'<br>'+v.effect+'。只在本节课的'+Y.labels[a.w]+'天来访。每节课的个体固定，重新加载不会改变。</p>'+
   strong('seek:5:'+n,(n?'等 '+n+' 节课，':'')+'前往附近')+(n?btn('skipYear:'+n,'只等待，不移动','secondary'):'')+
   btn('almanac','‹ 七节课预报','link'),'narrow godSheet');
  show($('guestView'),g.id,L.stage(L.wildLevel(s,g.id)),v)
 }
 function start(i,n=0,stay=false){
  const s=state();
  if(i===4&&!Y.available(s,4))return page();
  const wait=i===5?n:i===4?0:Y.wait(s,i);
  if(wait)advance(wait);
  track=i;
  if(i===5)guestTick=Y.stamp(s);
  const p=i===5?guest():Y.point(s,i),q=Y.visits[i];
  if(stay)explore();
  else if(i===0)swim(q);
  else if(i===1)fly(q);
  else{
   const origin=i===5?[p.x-12,p.z]:i===2&&s.ginkgo?q.leaves[s.ginkgo-1]:q.start;
   go(...origin,p.x,p.z)
  }
  textToast(i===5?'循星标靠近来客，按 E 互动':q.tip,3600)
 }
 function duel(i){
  const q=Y.visits[i],s=state();
  const weather=i===4?today().weather:Y.weathers[Y.omen[i]];
  track=null;hide();temple?.hide();
  pairs().boss({title:G.list[i].name+' · '+q.title,ids:q.ids,names:[G.list[i].name,L.name(q.ids[1],15)],legend:i,weather,
   onWin:saveState=>{
    const won=Y.grant(saveState,i),id=L.ordinary+i;
    const msg=won?'获得「'+q.token+'」　学分 +'+(i===4?8:3)+'　餐点 +8<br>'+q.ending:'已获得「'+q.token+'」。';
    return msg+'<br>'+(saveState.xp[id]<0?strong('pact:'+i,'缔结契约 · 招募'+G.list[i].name):btn('book:'+id,'查看已结契的'+G.list[i].name,'secondary'))
   },
   back:()=>detail(i)})
 }
 function shrine(){
  sheet('temple','四时之门','二校门地下　 /　四枚信物',
   '<div class="vault"><canvas id="vault"></canvas><p id="riddle"></p><div class="runes">'+Y.visits.slice(0,4).map((q,i)=>btn('rune:'+i,q.token,'s'+i)).join('')+'</div>'+
   strong('keeper','挑战四时镇门狮')+'</div>','large');
  temple??=createVault(T);temple.open(fx)
 }
 function pos(){
  const {sky,swim}=context();return {x:px,z:pz,y:sky?.y??swim?.y,mode:sky&&!sky.landing?'sky':swim?'swim':sky?'landing':'ground'}
 }
 function closeEnough(i){
  if(i==null)return false;
  const p=pos(),q=guest();
  return i===5?p.mode==='ground'&&Math.hypot(p.x-q.x,p.z-q.z)<=q.r:Y.near(state(),i,p)
 }
 function interact(){
  const i=selected,s=state();
  if(!closeEnough(i))return false;
  if(i===5){
   const g=guest();
   sheet('visitor',title(g),g.place+'　 /　当季来客','<div class="prize">'+img(g.id,'hero')+info(g.id,60,'visitor:1')+
    strong('visitor:0',s.xp[g.id]>=0?'陪练':'开始邀请')+btn('close','继续漫游','link')+'</div>','narrow')
  }else if(Y.point(s,i).leaf)return false;
  else if(s.xp.filter((_,id)=>Doubles.eligible(s,id)).length<2){
   textToast('双打需要两种有体力的同窗，候补也可以。请先招募或去食堂补给。',4500)
  }else if(i===4)shrine();
  else{
   if(i<2)land({...Y.visits[i],from:Y.visits[i].start});
   duel(i)
  }
  return true
 }
 function spawn(i,p,t,d){
  const s=state(),leaf=p.leaf,id=i===5?p.id:null;
  const key=[i,leaf,id,today().tick].join('.');
  if(artKey!==key){
   dispose();artKey=key;art=new T.Group();
   if(i===5){
    const look=P.looks(P.candidate(s,id,60));
    const m=createFamiliar(T,id,L.stage(L.wildLevel(s,id)),false,look);art.add(m);
    const sigil=G.shrine(T,today().idx);sigil.scale.setScalar(.74);art.add(sigil)
   }else{
    art.add(G.shrine(T,i,!!leaf));
    if(!leaf&&i<4){const m=G.model(T,i,false);m.scale.setScalar(1.25);art.add(m)}
   }
   scene.add(art)
  }
  const y=p.y??(height(p.x,p.z)-1.65);
  art.position.set(p.x,y,p.z);
  if(d>.1)art.rotation.y=Math.atan2(px-p.x,pz-p.z);
  for(const o of art.children)o.userData.animate(stillAir.matches?0:t)
 }
 function frame(t,photo=false,allow=true){
  const s=state(),a=today(),me=pos(),g=guest();
  if(track===5&&guestTick!==a.tick){
   track=null;
   textToast('上一节课的来客已离开，按 L 查看新来客')
  }
  if(track!=null&&track!==5&&!Y.available(s,track))track=null;
  let i=track;
  if(i==null&&!allow){hide();return false}
  const dist=p=>Math.hypot(p.x-px,p.z-pz);
  if(i==null){
   const q=Y.point(s,a.idx);
   if(a.open&&me.mode===(q.mode||'ground')&&dist(q)<38)i=a.idx;
   else if(me.mode==='ground'&&Y.available(s,4)&&dist(Y.visits[4])<20)i=4;
   else if(me.mode==='ground'&&dist(g)<22)i=5
  }
  if(i==null){hide();return false}
  const p=i===5?g:Y.point(s,i);
  if(me.mode!==(p.mode||'ground')){
   hide();return false
  }
  const d=dist(p);selected=i;
  if(!photo&&p.leaf&&Y.gather(s,me)){
   fx('pay');save();textToast('银杏叶　·　'+s.ginkgo+' / 3');return frame(t)
  }
  marker=p;
  if(d<110)spawn(i,p,t,d);else dispose();
  const el=$('omen');
  if(photo){el.hidden=true;return true}
  const ready=closeEnough(i),k=i+':'+!!p.leaf+':'+ready+':'+a.tick;
  if(k!==notice){
   notice=k;
   const label=p.leaf?'金叶 '+(s.ginkgo||0)+' / 3':i===5?title(g):i===4?'四时之门':G.list[i].name;
   el.innerHTML='<i>↑</i><div><b>'+label+'</b><small></small></div>'+
    btn('touchOmen',ready?(i===4?'入门':i===5?'相遇':'挑战')+' E':'追踪中','',!ready)
  }
  el.hidden=false;
  el.querySelector('i').style.transform='rotate('+(Math.atan2(p.x-px,pz-p.z)-yaw)+'rad)';
  const text=(ready?'已抵达':Math.ceil(d)+' m')+(i===1?' · 海拔 64 m':'');
  const sub=el.querySelector('small');if(sub.textContent!==text)sub.textContent=text;
  if(p.leaf)el.querySelector('b').textContent='金叶 '+(s.ginkgo||0)+' / 3';
  return true
 }
 function command(op,n,j,panel){
  if(op==='almanac')page();
  if(op==='legend')detail(n);
  if(op==='forecast')forecast(n);
  if(op==='skipYear'){advance(n);page()}
  if(op==='seek'||op==='followYear')start(n,+j||0,op==='followYear');
  if(op==='forgetYear'){reset();explore()}
  if(op==='touchOmen')interact();
  if(op==='visitor'&&panel==='visitor'&&closeEnough(5)){
   const id=guest().id;track=null;hide();fight(id,!!n)
  }
  if(panel==='temple'&&op==='rune')temple.turn(n);
  if(panel==='temple'&&op==='keeper'&&temple.ready()&&Y.available(state(),4))duel(4)
 }
 return {command,reset,hide,frame,interact,route:()=>marker,active:()=>selected!=null,nearby:()=>closeEnough(selected),stop:()=>{track=null;hide()},leaveRoom:()=>temple?.hide()}
}
