'use strict';
const LeagueUI = (() => {
 const L=League,{book,roles,name,level,stage,top,factor}=L;
 const KEY='tsinghua-spirits.save.v9';
 let trailGame=null,hunt;
 let s,field,arena,battle,panel='',selected=0,focusId=0,chartId=0;
 let viewer,halls;
 let busy=false,volatile=false,effects=true,audio,impact;
 const {degrees,degreeLevels}=L;
 const degree=(id,k)=>book[id].legend==null?degrees[k]:['初契','觉醒','真身'][k];
 const families=Ecology.families.concat('四季神兽');
 const pad=n=>String(n).padStart(2,'0');
 const count=()=>s.xp.filter(n=>n>=0).length;
 const lv=id=>level(s.xp[id]);
 const next=()=>L.departments.find(b=>!s.badges.includes(b.id))?.id??21;
 const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
 const img=(id,size='')=>id>=L.ordinary?
  '<i class="portrait model divine '+size+'" style="--sigil:'+(id-L.ordinary)+'" aria-hidden="true"></i>':'<i class="portrait model '+size+'" style="--col:'+(id%7)+';--row:'+Math.floor(id/7)+'" aria-hidden="true"></i>';
 const art=id=>'<i class="portrait big" style="--x:'+((id%3*486+55)/(1570-226)*100)+'%;--y:'+((Math.floor(id/3)*250+283)/(2220-222)*100)+'%" aria-hidden="true"></i>';
 const chip=id=>'<span class="chip" style="--c:'+book[id].color+'">'+book[id].dept+'</span>';
 const btn=(action,label,css='',disabled=false)=>'<button data-do="'+action+'" class="'+css+'" '+(disabled?'disabled':'')+'>'+label+'</button>';
 const strong=(action,label,off=false)=>btn(action,label,'primary',off);
 const bar=(v,max,cls='')=>'<span class="rail '+cls+'"><i style="width:'+Math.min(100,100*v/max)+'%"></i></span>';
 const frac=(a,b)=>'<b>'+a+'</b><small> / '+b+'</small>';
 const stars='<span class="flourish">✦</span>';
 const caption=t=>'<div class="caption">'+stars+t+stars+'</div>';
 const deptName=id=>book[id].dept+'系馆';
 const rows=(a,f)=>a.map(f).join('');
 function save(){
  // A temporary deck is not restored on reload. Keep the saved location on its bank.
  if(s.landing&&temporaryBridge?.deck(...s.landing)!=null)
   s.landing=[temporaryBridge.x,temporaryBridge.z,s.landing[2]];
  try{localStorage.setItem(KEY,JSON.stringify(s));return true}
  catch{if(!volatile){volatile=true;textToast('浏览器限制了存储，请在手册中导出存档',5000)}return false}
 }
 function load(){
  try{
   return L.upgrade(JSON.parse(localStorage.getItem(KEY)??localStorage.getItem('tsinghua-spirits.save.v8')??localStorage.getItem('tsinghua-spirits.save.v7')??localStorage.getItem('tsinghua-spirits.save.v6')??localStorage.getItem('tsinghua-spirits.save.v5')??localStorage.getItem('tsinghua-spirits.save.v4')??localStorage.getItem('tsinghua-spirits.save.v1')))
  }catch{}
 }
 function fx(kind){
  if(!effects||!window.AudioContext)return;
  try{
   audio??=new AudioContext();
   if(audio.state==='suspended')audio.resume().catch(()=>{});
   const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime;
   const [start,end,duration]=({pay:[1120,1590,.17],attack:[236,40,.17],skill:[560,54,.25],ultimate:[970,32,.39],guard:[240,690,.25],win:[360,1240,.39]})[kind]||[750,430,.062];
   osc.type=kind==='attack'||kind==='ultimate'?'triangle':'sine';
   osc.frequency.setValueAtTime(start,t);osc.frequency.exponentialRampToValueAtTime(end,t+duration);
   gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.093,t+.012);gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
   osc.connect(gain).connect(audio.destination);osc.start(t);osc.stop(t+duration)
  }catch{}
 }
 function pause(on){
  if(on)$('note').classList.remove('show');
  paused=on;cancelKeys();lastTime=0;soundscape?.update();
  $('field').hidden=on;
  if(!on){can.focus({preventScroll:true});drawSoon()}
 }
 function modal(key,html,cls=''){
  viewer?.hide();panel=key;
  const d=$('overlay');$('fight').inert=true;d.hidden=false;d.className=cls;
  d.innerHTML=html;d.scrollTop=0;pause(true);
  d.querySelector('.window,.admit')?.focus({preventScroll:true})
 }
 function sheet(key,title,tiny,content,cls=''){
  modal(key,'<section class="window '+cls+'" tabindex="-1"><div class="heading"><div><small>'+tiny+'</small><h2>'+title+'</h2></div>'+btn('close',icon('close'),'dismiss')+'</div><div class="body">'+content+'</div></section>');
  $('overlay').querySelector('.dismiss').ariaLabel='返回校园'
 }
 function hideOverlay(){
  panel='';$('overlay').hidden=true;$('overlay').innerHTML='';$('fight').inert=false
 }
 function unmount(){
  $('note').classList.remove('show');viewer?.hide();hideOverlay();
  $('fight').hidden=true;arena?.hide();battle=null;busy=false;impact=null;
  document.body.classList.remove('battling','indoor','theater');$('moves').className=''
 }
 function explore(){
  unmount();hud();pause(false)
 }
 let starter=0;
 function welcome(id=0){
  starter=id;
  const b=book[id];
  modal('welcome','<section class="admit" tabindex="-1" style="--accent:'+b.color+'">'+
   '<header>'+icon('gate')+'<span>清华园　/　神兽之契</span>'+btn('load','导入存档　↗')+'</header>'+
   '<div class="cover"><div class="chapter"><small>第 一 章　　/　　二 校 门 初 遇</small>'+
   '<h1>清华园<br><em>精灵联赛</em></h1><p>结识 147 种同窗，与五只神兽缔结契约。<br>最后一封挑战书，寄往工字厅。</p></div>'+
   '<div class="stage"><div class="orbit"><i></i><i></i><i></i></div>'+
   '<canvas id="lead" aria-label="最终形态模型，可拖动旋转"></canvas>'+
   '<div class="heroBadge"><small>博士生形态　·　可拖动旋转</small><strong>'+b.names[2]+'</strong>'+
    btn('demo:'+id,icon('runTour')+b.ult+'　演练')+'</div></div>'+
   '<div class="selection"><div class="enroll">选择你的入学搭档 <i></i></div><div class="admitPicks">'+
   rows(L.starterIds,j=>'<button data-do="starter:'+j+'" aria-pressed="'+(id===j)+'">'+art(j)+'<span>'+book[j].names[0]+'<small>'+book[j].dept+' · '+roles[book[j].role]+'</small></span></button>')+
   '</div>'+btn('choose:'+id,'与'+b.names[0]+'一起入学 <b>→</b>','register')+'</div></div></section>','opening');
  viewer??=createViewer(T);viewer.show($('lead'),id,2)
 }
 function restorePlace(){
  P.restore(s);
  field.mount(s);field.warp(s.where);
  if(s.landing){
   const [x,z,a]=s.landing;
   if(freeGround(x,z)){land(x,z,x+Math.sin(a),z-Math.cos(a),-.085);field.mount(s)}
   else delete s.landing
  }
  save();explore()
 }
 const Y=L.year,P=L.individuals;
 let collection,annual,pairUI,weatherFx,pact;
 function pairs(){
  return pairUI??=createDoublesUI({L,T,state:()=>s,weather:()=>Y.now(s).weather,traits:id=>P.describe(s,id),
   model:(u,enemy)=>createFamiliar(T,u.id,u.stage??2,true,enemy?null:P.describe(s,u.id)),btn,strong,img,rows,fx,save,modal,sheet,explore})
 }
 function weatherFrame(t){
  if(!s||outing||run||trailGame||battle||finder||lobby||!walking){weatherFx?.hide();return}
  weatherFx??=WeatherFX.create(T,scene);
  const a=Y.now(s);
  weatherFx.frame({t,...a,low:quality==='low',reduced:stillAir.matches,dusk,mist,clearAir})
 }
 function seasonalTools(){
  const tools={L,T,btn,strong,img,sheet,save,fx,remount:()=>field.mount(s),state:()=>s,
   show:(...args)=>{viewer??=createViewer(T);viewer.show(...args)}};
  collection=createCollection({...tools,bookScreen});
  pact=createPact(tools);
  annual=createAlmanac({...tools,context:()=>({sky,swim}),explore,advance,go,pairs,
   fly:q=>{if(landing(...q.start,q.x,q.z)){soar();sky.target=q.y;pitch=.02;drawSoon(true)}},
   swim:q=>water(undefined,{...q,from:q.start}),land:returnToLand,
   info:collection.info,fight:(id,another)=>startBattle('wild',id,null,another,60)})
 }
 function boot(){
  seasonalTools();
  hunt=createSecretHunt({L,view:()=>({s,active,ride,sky,swim,field}),btn,strong,rows,img,save,fx,sheet,explore,
   start:startDiscovery,use:useDiscovery,challenge:rareContact,refreshScore});
  field=createField(L);s=load();setInterval(timer,1000);
  $('arena').addEventListener('impact',()=>impact?.());
  if(s){restorePlace();welcomeBack('回到清华园 · 已读取上次进度')}
  else{land(...starts[6],innerWidth<680?-.12:.025);welcome()}
 }
 function welcomeBack(message){
  const waiting=Y.visits.filter((_,i)=>Y.owns(s,i)&&s.xp[L.ordinary+i]<0).length;
  if(waiting)textToast('有 '+waiting+' 只神兽可结契 · 点天气或按 L 查看',5000);
  else textToast(message)
 }
 function choose(id){
  lunchReturn=undefined;watchElapsed=0;photo=null;s=L.start(id);P.add(s,id,P.candidate(s,id,-1),true);field.mount(s);warp(22);
  textToast('L 四季传说　·　Z 院系双打　·　N 探索手记',4500)
 }
 // Unlock on any successful aerospace recruitment, including reserves.
 // Neither the saved avatar nor the battle lineup changes during the flight.
 let sky=null,airspace,previousSprint;
 function skyHud(){
  $('bar').innerHTML='<div class="skyPanel"><div><small>航院　·　'+name(sky.id,lv(sky.id))+'</small><strong id="placeName">'+currentPlace(px,pz)+'</strong></div><div class="airGauge"><b id="altitude"></b><small id="airSpeed"></small></div></div>'+
   '<div class="skyActions">'+btn('picture',icon('lens')+'航拍 <kbd>P</kbd>')+btn('soar',sky.landing?'取消着陆':'降落 <kbd>T</kbd>','goldLand')+'</div>'+
   '<div class="skyTips">WASD 飞行　Shift 加速　空格 上升　C 下降　拖动环看</div>'+
   '<div class="altKeys"><button data-rise="1">上升</button><button data-rise="-1">下降</button></div>';
  document.querySelectorAll('[data-rise]').forEach(el=>{
   el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);key.lift=+el.dataset.rise;drawSoon()};
   el.onlostpointercapture=el.onpointercancel=el.onpointerup=()=>{key.lift=0}
  });
  showAltitude()
 }
 function showAltitude(){
  if(!$('altitude'))return;
  const alt=Math.round(sky.y)+' m',speed=sky.landing?'自动着陆':Math.round(sky.speed*3.6)+' km/h';
  if($('altitude').textContent!==alt)$('altitude').textContent=alt;
  if($('airSpeed').textContent!==speed)$('airSpeed').textContent=speed
 }
 function soar(){
  if(sky){
   if(!sky.toggle())return textToast('下方没有合适的空地，先飞向道路或草坪');
   cancelKeys();skyHud();can.focus({preventScroll:true});drawSoon();return
  }
  const id=CampusFlight.pilot(L,s);
  if(id===-1){
   sheet('skyHelp','招募航院同窗','自由飞行　/　尚未解锁',
    '<p>去蒙民伟科技大楼找纸翼燕切磋，胜利后盖章递信。招到任意一位航院伙伴就能飞，候补也算。</p><p>户外按 T 起飞或降落，空格上升，C 下降，按 P 航拍。</p>'+strong('warp:1','去航院找纸翼燕　›'),'narrow');
   return
  }
  if(ride)dismount();
  stopPower();
  airspace??=SecretSites.reduce((map,p)=>SecretSites.approach(p,map),CampusFlight.map(scene,flightTrees));
  previousSprint=sprint;sprint=false;$('sprint').setAttribute('aria-pressed','false');$('sprint').textContent='加速';
  sky=CampusFlight.start({id,x:px,z:pz,y:height(px,pz)-1.65+air,roof:airspace,free:freeGround,ground:(u,v)=>height(u,v)-1.65});
  sky.boost=P.describe(s,id).speed;air=vy=0;pitch=-.26;document.body.classList.add('soaring');
  explore();drawSoon(true)
 }
 function skyStep(dt,x,z,fast){
  if(postcard||!dt)return;
  const c=Math.cos(yaw),d=Math.sin(yaw);
  sky.step(dt,x*c+z*d,x*d-z*c,key.lift||Number(!!key.Space)-Number(!!key.KeyC),fast);
  px=sky.x;pz=sky.z;py=sky.y+1.65;
  if(!sky.done){showAltitude();return}
  sky=null;document.body.classList.remove('soaring');sprint=previousSprint;
  $('sprint').textContent='跑步';$('sprint').setAttribute('aria-pressed',String(sprint));
  landing(px,pz,undefined,undefined,-.08);explore();textToast('已降落　·　按 T 再次起飞')
 }
 // Campus skills borrow a companion without changing the avatar or battle party.
 const skills=FieldSkills,knows=i=>skills.pilot(s,i)>=0;
 let swim=null,river,active=-1,target=null,powerFx,until=0,lastField,clearAir=false,skillTab=0;
 const getRiver=()=>river??=CampusSwim.map(scene,dryGround);
 const power=i=>active===i&&!sky&&!swim&&!ride&&!outing&&!run&&!trailGame&&!finder&&!postcard&&!battle;
 const riverSites=[
  ['紫荆木拱桥',11.08,-789.97,3.2,-778.4],
  ['近春园荷塘',-567.19,305.62,-577.92,308.05],
  ['万泉河石桥',-203.63,139.51,-189.66,138.56]
 ];
 const builds=[['紫荆东岸',18,-780],['近春园',-539,315],['校河南段',-150,145]];
 function swimHud(){
  $('bar').innerHTML='<div class="skyPanel"><div><small>水利　·　'+name(swim.id,lv(swim.id))+'</small><strong id="placeName">'+currentPlace(px,pz)+'</strong></div><div class="airGauge"><b id="waterSpeed">0 m/s</b><small>自由泳</small></div></div>'+
   '<div class="skyActions">'+btn('picture',icon('lens')+'拍照 <kbd>P</kbd>')+btn('water','上岸 <kbd>U</kbd>','goldLand')+'</div>'+
   '<div class="skyTips">WASD 游动　Shift 加速　拖动环看　U 就近上岸</div>'
 }
 function water(index,secret){
  if(swim){
   const bank=river.shore(px,pz,145)??swim.bank;
   if(!bank)return textToast('附近没有安全落脚点，沿河岸再游一段');
   swim=null;sprint=previousSprint;document.body.classList.remove('swimming');
   $('sprint').textContent='跑步';$('sprint').setAttribute('aria-pressed',String(sprint));
   // Look back over the water, with the orbit arm extending inland.
   // A tree behind the bank can otherwise push the camera straight overhead.
   const toward=Math.atan2(px-bank[0],bank[1]-pz);
   let view=toward,score=-1;
   for(const delta of [0,.35,-.35,.7,-.7,1.05,-1.05,1.45,-1.45,2,-2,Math.PI]){
    const a=toward+delta;
    let r=.2;
    for(;r<5;r+=.2){
     const u=bank[0]-r*Math.sin(a),v=bank[1]+r*Math.cos(a);
     if(!freeGround(u,v)||river.water(u,v))break
    }
    if(r-Math.abs(delta)>score){view=a;score=r-Math.abs(delta)}
   }
   landing(...bank,bank[0]+Math.sin(view),bank[1]-Math.cos(view),.01);explore();textToast('已靠岸　·　按 U 再次入水');return
  }
  if(!knows(10))return skill(10);
  const site=secret?[secret.label,...secret.from,secret.x,secret.z]:riverSites[index],r=getRiver(),spot=r.nearest(site?.[1]??px,site?.[2]??pz,21);
  if(!spot)return waterPage('附近没有开阔水面，可直接选一处下水。');
  const [x,z]=spot,id=skills.pilot(s,10);
  const bank=r.shore(x,z,145);
  if(!bank)return waterPage('这里没有安全的上岸点，换一处试试。');
  swim=CampusSwim.start({id,x,z,river:r});swim.bank=bank;swim.boost=P.describe(s,id).speed;
  dismount();lunchReturn=undefined;stopPower();
  previousSprint=sprint;sprint=false;
  $('sprint').setAttribute('aria-pressed','false');$('sprint').textContent='加速';
  document.body.classList.add('swimming');
  if(site)yaw=Math.atan2(site[3]-x,z-site[4]);
  else if(!r.has(x+2*Math.sin(yaw),z-2*Math.cos(yaw)))yaw=Math.atan2(x-px,pz-z);
  px=x;pz=z;py=swim.y+.68;pitch=.092;air=vy=0;
  explore();drawSoon(true)
 }
 function swimStep(dt,x,z,fast){
  if(postcard||!dt)return;
  const c=Math.cos(yaw),d=Math.sin(yaw);
  swim.step(dt,x*c+z*d,x*d-z*c,fast);
  px=swim.x;pz=swim.z;py=swim.y+.68;
  const el=$('waterSpeed'),label=Math.round(swim.speed)+' m/s';
  if(el&&el.textContent!==label)el.textContent=label
 }
 function waterPage(note){
  details(10,'<p>'+note+' 顺着水道游过桥洞，按 U 或点「上岸」回到岸边。</p>'+
   (getRiver().nearest(px,pz,21)?strong('water','从这里入水　U'):'')+
   rows(riverSites,([label],i)=>btn('water:'+i,'去'+label+'下水　›','secondary')))
 }
 function bridge(index){
  const site=builds[index];
  const b=FieldWorks.build({T,scene,trees:flightTrees,river:getRiver(),free:dryGround,ground:(x,z)=>dryHeight(x,z)-1.65,
   x:site?.[1]??px,z:site?.[2]??pz,yaw:site?0:yaw});
  if(!b)return bridgePage('没有找到两端都能落脚的窄河段，试试下面的河岸。');
  temporaryBridge?.dispose();temporaryBridge=b;
  go(b.x,b.z,b.tx,b.tz,-.015);textToast('栈桥已架好　·　可以步行或骑车过桥')
 }
 function bridgePage(note='靠近两岸开阔的窄河段，面向对岸。'){
  details(9,'<p>'+note+' 只保留最新一座，重新打开游戏时收起。</p>'+
   strong('power:9:build','就地架桥')+rows(builds,([label],i)=>btn('power:9:'+i,'到'+label+'架桥　›','secondary'))+
   (temporaryBridge?btn('power:9:remove','收起栈桥','link'):''))
 }
 function stopPower(){
  active=-1;target=null;until=0;lastField=null;powerFx?.hide()
 }
 function clearSkills(){
  annual?.reset();
  hunt?.reset();
  stopPower();temporaryBridge?.dispose();temporaryBridge=null;skillTab=0;clearAir=false
 }
 function activate(id,point=null,duration=0){
  stopPower();active=id;target=point;
  if(duration)until=performance.now()*.001+duration;
  if(point)yaw=Math.atan2(point.x-px,pz-point.z);
  explore();drawSoon(true)
 }
 function activeBadge(){
  if(active<0)return '';
  return btn('disableSkill','<span id="powerLabel">'+skills.list[active].title+'</span><b>×</b>','powerOn')
 }
 function skillsPage(tab=skillTab){
  skillTab=tab;
  const unlocked=skills.list.filter(p=>knows(p.id)).length;
  const cards=skills.list.filter(p=>!tab||(tab===1?knows(p.id):p.group===tab))
   .sort((a,b)=>Number(knows(b.id))-Number(knows(a.id)));
  sheet('skills','校园能力','同窗协力　 /　已解锁 '+unlocked+' / 21',
   '<div class="powerTabs tabs">'+rows(skills.groups,(g,i)=>btn('skills:'+i,g,tab===i?'on':''))+'</div>'+
   '<p class="skillHint">'+btn('journal','探索手记 '+hunt.progress(s)+'　›','link')+'　招募同系任意一位同窗即可解锁，候补也能帮忙。'+(active<0?'点击未解锁的能力可查看招募地点。':'正在使用「'+skills.list[active].title+'」　'+btn('disableSkill','停用','link'))+'</p>'+
   '<div class="skillGrid">'+rows(cards,({id,title,desc})=>{
    const member=skills.pilot(s,id),yes=member>=0;
    const status=!yes?'去招募 ›':active===id?'使用中':id===4?'已生效':'使用 ›';
    return btn('power:'+id,img(yes?member:id)+'<div><small>'+book[id].dept+'　·　'+(yes?name(member,lv(member)):'未解锁')+'</small><b>'+title+'</b></div><em>'+status+'</em><span>'+desc+'</span>',
     'skillCard'+(yes?' unlocked':'')+(active===id?' engaged':''))
   })+'</div>','large skillsPage')
 }
 function details(id,content){
  const n=skills.pilot(s,id),m=n<0?id:n;
  sheet('skill',skills.list[id].title,book[id].dept+'　 /　'+(n<0?'尚未解锁':name(n,lv(n))),
   '<div class="skillDetail"><div class="powerHero">'+img(m)+'<b>'+skills.list[id].desc+'</b></div>'+content+
   btn('skills:0','‹　全部能力','link')+'</div>','narrow')
 }
 function directions(kind){
  if(!kind)return details(0,'<p>按箭头和小地图上的金点走，遇到河流或围墙可绕行。</p>'+
   btn('power:0:leaf','最近的未收集书签　'+s.leaves.length+' / 7','primary',s.leaves.length===7)+
   btn('power:0:gym',next()===21?'工字厅':'下一站 · '+deptName(next()),'secondary')+btn('power:0:food','最近的食堂','secondary'));
  const choices=kind==='gym'?[next()]:field.locs.map((p,i)=>i).filter(i=>kind==='food'?i>=51:i>=23&&i<30&&!s.leaves.includes(i-23));
  const distance=i=>Math.hypot(field.locs[i].x-px,field.locs[i].z-pz);
  const i=choices.sort((a,b)=>distance(a)-distance(b))[0];
  if(i==null)return skillsPage();
  activate(0,{...field.locs[i],i,label:i<21?deptName(i):field.locs[i].label})
 }
 function tactics(index){
  const i=(index+21)%21,foes=L.opposition(i);
  const lineup=rows(foes,f=>{
   const n=skills.counter(s,L,f.id);
   return '<div class="matchup">'+img(f.id)+'<div><b>'+f.name+' · Lv.'+f.lv+'</b><small>'+
    (n==null?'请先去食堂恢复体力':'推荐 '+name(n,lv(n))+'　攻击 ×'+factor(n,f.id)+' · 受击 ×'+factor(f.id,n))+'</small></div></div>'
  });
  const lead=skills.counter(s,L,foes[0].id);
  details(2,'<div class="tabs">'+btn('power:2:'+(i-1),'‹')+'<b>'+deptName(i)+'</b>'+btn('power:2:'+(i+1),'›')+'</div>'+lineup+
   (lead==null?strong('dine','去食堂'):strong('power:2:lead'+i,'设推荐首发，前往系馆'))+btn('warp:'+i,'保留编队，前往系馆','secondary'))
 }
 function choosePeriod(){
  details(7,btn('power:7:pause',active===7?'恢复计时':'冻结当前课间','primary')+
   '<p>只暂停自然倒计时。切磋和主动等待仍能换课。选一行快进到对应课间。</p><div class="timetable">'+
   rows(Ecology.periods,(_,j)=>{
    const n=j+1,arr=skills.wild(s,Ecology,n);
    return btn('power:7:'+n,'<b>'+Ecology.periods[(s.clock+n)%7]+'</b><span>未收集 '+arr.filter(p=>p.fresh).length+'　珍稀 '+arr.filter(p=>p.rare===2).length+'</span>›')
   })+'</div>')
 }
 function poetry(j){
  const marked=i=>!!(s.verses&1<<i);
  if(j!=null){
   const p=ScenicViews[skills.poems[j][0]];
   activate(20,{...p,verse:+j,label:p.name.split(' · ')[0]});return
  }
  details(20,'<p>选择目的地，走到金色标记 15 米内拾句。已收录 '+skills.poems.filter((_,i)=>marked(i)).length+' / 6</p>'+
   '<div class="timetable">'+rows(skills.poems,([place,verse],i)=>btn('power:20:'+i,'<div><b>'+ScenicViews[place].name+'</b><small>'+(marked(i)?verse.replace('\n','<br>'):'跟随指引，抵达后揭晓')+'</small></div>›'))+'</div>')
 }
 function skill(i,option){
  if(!skills.list[i])return;
  if(!knows(i))return details(i,'<p>去'+field.locs[i].label+'找'+book[i].names[0]+'切磋，胜利后盖章递信。招到其他'+book[i].dept+'同窗也能解锁。</p>'+
   strong('warp:'+i,'去找'+book[i].names[0]+'　›')+btn('school:'+i,'查看同系伙伴','secondary'));
  if(active===i&&[5,11,16,17,18].includes(i)){stopPower();explore();return}
  switch(i){
   case 0:return directions(option);
   case 1:return soar();
   case 2:
    if(option?.startsWith('lead')){
     const gym=+option.slice(4),n=skills.counter(s,L,L.opposition(gym)[0].id);
     if(n!=null)L.lineUp(s,n,0);
     return warp(gym)
    }
    return tactics(option==null?Math.min(next(),20):+option);
   case 3:{
    const pos=s.anchor;
    if(option==='set'&&dryGround(px,pz)&&temporaryBridge?.deck(px,pz)==null){
     s.anchor=[px,pz,Math.atan2(Math.sin(yaw),Math.cos(yaw))];save();explore();return textToast('已记录 · '+currentPlace(px,pz))
    }
    if(option==='go'&&pos&&dryGround(pos[0],pos[1])){
     const distance=Math.hypot(px-pos[0],pz-pos[1]);
     go(pos[0],pos[1],pos[0]+Math.sin(pos[2]),pos[1]-Math.cos(pos[2]));
     hunt.event(3,{kind:'recall',distance});return
    }
    return details(i,'<p>'+(pos?'已记录 · '+currentPlace(...pos)+'　距此 '+Math.round(Math.hypot(px-pos[0],pz-pos[1]))+' m':'尚未记录地点。锚点会随进度保存。')+'</p>'+
     (pos?strong('power:3:go','返回锚点'):'')+
     (dryGround(px,pz)&&temporaryBridge?.deck(px,pz)==null?btn('power:3:set',pos?'用当前位置替换':'记住当前位置','secondary'):'<p>请先走到固定地面上。</p>'))
   }
   case 4:return dining();
   case 6:{
    if(!option)return details(6,btn('power:6:new','优先找最近的未收集同窗','primary')+btn('power:6:rare','优先寻找珍稀同窗','secondary')+'<p>跟随蓝色雷达和小地图上的金点，换课后自动重新搜索。</p>');
    return activate(6,radarTarget(option))
   }
   case 7:
    if(!option)return choosePeriod();
    if(option==='pause')return activate(active===7?-1:7);
    advance(+option);explore();return textToast('已经到'+Ecology.periods[s.clock%7]);
   case 8:
    if(ride){
     if(ride.portable){dismount();return explore()}
     return details(i,'<p>正在骑共享单车，换车会中断送信。</p>'+btn('bike','先归还共享单车','secondary'))
    }
    ride={portable:true,delivered:true,target:{x:px,z:pz}};
    document.body.classList.add('riding');$('sprint').textContent='加速';air=vy=0;
    explore();return textToast('折叠单车　·　Shift 加速，V 收车');
   case 9:
    if(!option)return bridgePage();
    if(option==='remove'&&temporaryBridge){
     const b=temporaryBridge,on=b.deck(px,pz)!=null;
     b.dispose();temporaryBridge=null;
     if(on)return go(b.x,b.z,b.tx,b.tz);
     explore();drawSoon(true);return
    }
    return bridge(+option);
   case 10:return waterPage('可从岸边直接下水，也可以选择一段水道。');
   case 12:
    if(!option)return details(i,'<p>只调整取景光影，课表和传说天气不变。</p>'+rows(['跟随四季','金色晚霞','水色青雾','雾里暮光','清透远眺'],(v,n)=>btn('power:12:'+n,v,'secondary')));
    dusk=!!(+option&1);mist=!!(+option&2);clearAir=+option===4;
    explore();drawSoon(true);hunt.event(12,{kind:'weather',dusk,mist});return;
   case 13:pitch=.14;activate(i,null,9);hunt.event(13,{kind:'burst'});return;
   case 14:{
    const grass=at(px,pz)===1&&height(px,pz)<1.76&&!ride&&air===0;
    const message=skills.bloom(s,grass);
    const sprout=Expeditions.quests[14],p=Expeditions.point(s,sprout);
    if(grass&&!Expeditions.done(s,sprout)&&Math.hypot(px-p.x,pz-p.z)<=sprout.radius){
     activate(i,null,2.6);hunt.event(14,{kind:'bloom',grass});return
    }
    if(message)return details(i,'<p>'+message+'。</p>'+btn('warp:24','去大礼堂草坪','secondary')+btn('dine','食堂补给','secondary'));
    save();fx('pay');activate(i,null,2.6);return textToast('绿地疗愈 · 未倒下的队员恢复 25% 体力')
   }
   case 15:{
    const p=skills.blink(px,pz,yaw,freeGround);
    if(!p){explore();return textToast('前方没有空地，换个方向再试')}
    const beforeX=px,beforeZ=pz;
    go(...p,p[0]+Math.sin(yaw),p[1]-Math.cos(yaw),pitch);
    hunt.event(15,{kind:'blink',distance:Math.hypot(px-beforeX,pz-beforeZ)});
    fx('skill');return
   }
   case 19:picture();postcard.press=true;return textToast('按 P 快门，生成专属校园头版');
   case 20:return poetry(option);
   default:
    if(i===16||i===17)dismount();
    activate(i);textToast(skills.list[i].desc,3200)
  }
 }
 function buildings(){
  const root=$('buildingNames');
  if(!root)return;
  const v=new T.Vector3(),shown=[];
  const dist=p=>Math.hypot(px-p.tx,pz-p.tz);
  for(const p of guidebook().doors.landmarks.filter(p=>dist(p)<235).sort((a,b)=>dist(a)-dist(b))){
   v.set(p.tx,Math.min(16,3+dist(p)*.11),p.tz).project(eye);
   if(v.z<0||v.z>1||Math.abs(v.x)>.98||Math.abs(v.y)>.9)continue;
   const x=(1+v.x)*W/2,y=Math.max(116,(1-v.y)*H/2);
   if(shown.some(a=>Math.abs(a.x-x)<154&&Math.abs(a.y-y)<53)||x<73||x>W-73)continue;
   shown.push({x,y,p});if(shown.length===4)break
  }
  root.innerHTML=rows(shown,({x,y,p})=>'<span style="left:'+x+'px;top:'+y+'px">'+p.name+' · '+Math.round(dist(p))+' m</span>')
 }
 // Sample on movement only. Using the same entry test as U keeps the hint honest.
 let waterHint;
 function shoreline(){
  const el=$('waterDock');
  if(!el)return;
  if(waterHint&&waterHint.el===el&&Math.hypot(waterHint.x-px,waterHint.z-pz)<2)return;
  waterHint={el,x:px,z:pz};
  el.hidden=!getRiver().nearest(px,pz,18)
 }
 function radarTarget(option){
  const p=skills.signal(s,Ecology,field.locs,px,pz,option==='rare');
  return {...field.locs[p.i],...p,option,clock:s.clock,label:Ecology.rank(p.id)+' · '+name(p.id,L.wildLevel(s,p.id))}
 }
 // A journal waypoint is only an approach. The final metres always use
 // the live movement controller, including roof clearance and water depth.
 function startDiscovery(q,p){
  if(q.id!=null&&!D.fit(s))return dining();
  dismount();stopPower();
  if(q.id!=null){
   if(q.dept===10){
    water(undefined,q);if(swim)textToast('向前游，靠近涟漪后按 E 或点「相遇」',3300);return
   }
   if(!landing(...q.from,q.x,q.z))return textToast('起飞点不可用');
   soar();sky.target=q.y;pitch=.015;drawSoon(true);
   textToast('向前飞，靠近金星后按 E 或点「相遇」',3300);return
  }
  const k=q.key;
  if(k===9)return bridge(2);
  if(k===18){stopAt(p.i);activate(18);return}
  if(k===4)return visitCafe(0);
  const [x,z]=q.points[Expeditions.step(s,q)-1]??q.from;
  go(x,z,p.x,p.z);
  if([0,5,6,8,11,16,17,20].includes(k))useDiscovery(q,p);
  textToast(q.hint,4700)
 }
 function useDiscovery(q,p,walking=false){
  const k=q.key;
  if(k===0||k===6){
   const next=p&&{...p,label:q.title,mission:true,clock:s.clock};
   if(!walking)return activate(k,next);
   if(target?.mission){if(next)target=next;else{stopPower();hud()}}
   return
  }
  if(k===2){
   if(Math.hypot(px-p.x,pz-p.z)>q.radius){explore();return textToast('先靠近问号徽记')}
   return sheet('proof','最后一行证明','求真　 /　战术推演',
    '<p>纸翼燕准备起飞了。哪个院系能打出两倍伤害，让它停飞？</p>'+
    rows([2,0,1],i=>btn('answer:'+i,img(i)+book[i].dept+'　·　'+book[i].names[0],'secondary')),'narrow')
  }
  if(k===4)return visitCafe(0);
  if([5,11,16,17,18].includes(k)){
   if(ride)dismount();
   if(k===11&&Math.hypot(px-p.x,pz-p.z)<=q.radius)yaw=Math.atan2(p.tx-px,pz-p.tz);
   activate(k);
   return textToast(q.hint,4000)
  }
  if(k===8&&ride?.portable){explore();return textToast(q.hint)}
  if(k===19&&Math.hypot(px-p.x,pz-p.z)<=q.radius)yaw=Math.atan2(p.tx-px,pz-p.tz);
  if(k===20)return poetry('3');
  return skill(k)
 }
 function answerProof(n){
  if(panel!=='proof'||![0,1,2].includes(n))return;
  const mult=factor(n,1);
  if(mult!==2)return textToast(book[n].dept+' → 航院　×'+mult+'　·　再想一想，哪种天气会让飞机停飞？');
  explore();hunt.event(2,{kind:'answer',mult})
 }
 function rareContact(q,position,another=false){
  if(!D.fit(s))return textToast('先回到陆地，到食堂恢复体力');
  if(panel==='rare')return startBattle('wild',q.id,position,another,59);
  const l=L.wildLevel(s,q.id),owned=s.xp[q.id]>=0;
  sheet('rare',name(q.id,l),q.place+'　 /　专属秘遇',
   '<div class="rareCard">'+img(q.id,'hero')+'<h3>'+chip(q.id)+'　Lv.'+l+'</h3><p>'+
   (owned?'这位伙伴已在图鉴中。赢一场陪练，也能留下足迹。':'用「留手」压低体力，再递邀请函。直接击倒无法招募，也不能盖章。')+
   '</p></div>'+collection.info(q.id,59,'rareMore:'+q.id)+strong('rareFight:'+q.id,owned?'回地面切磋':'回地面发出挑战')+btn('close',q.dept===1?'继续飞行':'继续游泳','secondary'),'narrow')
 }
 function returnToLand(q){
  const bank=swim?(river.shore(px,pz,145)??swim.bank):q.from;
  swim=sky=null;sprint=previousSprint;
  document.body.classList.remove('swimming','soaring');
  $('sprint').textContent='跑步';$('sprint').setAttribute('aria-pressed',String(sprint));
  landing(bank[0],bank[1],q.x,q.z)
 }
 function powerFrame(t){
  if(!s||sky||run||trailGame||finder||battle||outing||postcard&&!swim&&active!==13){
   powerFx?.hide();lastField=null;return
  }
  if(!swim&&!postcard)shoreline();
  if(active<0&&!swim)return;
  const x=px,z=pz,dt=t-(lastField?.t??t),v=dt>0?Math.hypot(x-lastField.x,z-lastField.z)/dt:0;
  if(until&&t>until&&!postcard){stopPower();hud();return}
  if(target){
   const d=Math.hypot(x-target.x,z-target.z),el=$('powerLabel');
   const label=target.label+' · '+Math.ceil(d)+' m';
   if(el&&el.textContent!==label)el.textContent=label;
   if(active===20&&d<15){
    const j=target.verse;
    s.verses=(s.verses||0)|(1<<j);save();fx('pay');
    stopPower();hud();textToast(skills.poems[j][1].replace('\n',''),5400);hunt.event(20,{kind:'verse',verse:j});return
   }
   if(active===0&&!target.mission&&d<5){stopPower();hud();textToast('已抵达 · 按 E 互动');return}
   if(!target.check||t-target.check>.8||Math.hypot(x-target.lastX,z-target.lastZ)>6){
    target.path=FieldRoute.path({x,z,target,free:freeGround,ground:(u,v)=>height(u,v)-1.65,grid});
    target.check=t;target.lastX=x;target.lastZ=z
   }
  }
  let caption=lastField?.caption??-Infinity;
  if(active===11&&t-caption>.12){buildings();caption=t}
  lastField={x,z,t,caption};
  if(!swim&&![0,5,6,13,14,16,17,20].includes(active))return;
  powerFx??=FieldEffects.create(T,scene);
  powerFx.frame({x,y:swim?swim.y:height(x,z)-1.65,z,t,dt,yaw,moving:swim?swim.speed>.1:v>.1&&v<40,
   speed:swim?.speed??v,swim:!!swim,air,mode:active===20?0:active,target,reduced:!bob})
 }
 function refreshScore(){
  if($('questCredits'))$('questCredits').textContent=s.credits;
  if($('questBalance'))$('questBalance').textContent=s.balance
 }
 function hud(){
  if(sky)return skyHud();
  if(swim)return swimHud();
  if(active===6&&!target.mission&&target.clock!==s.clock)target=radarTarget(target.option);
  if(active===0&&target.i>=23&&target.i<30&&s.leaves.includes(target.i-23))stopPower();
  const i=next(),first=L.first(s);
  const third=({0:20,7:19,2:18})[s.starter];
  const recruit=count()<3?(s.xp[first]<0?first:s.xp[third]<0?third:null):null;
  const goal=recruit===first?22:recruit??(i===21&&!L.unlocked(s)?L.department(s.party[0]):i);
  const verb=recruit===first?'去'+(field.guide?.()?.label||'找')+' · '+book[first].dept:recruit!==null?'招募'+book[recruit].dept+'同学':i<21?deptName(i)+' · Lv.'+L.gymLevel(i):s.champ?'冠军邀请赛 · '+(s.records||[]).filter(Boolean).length+'/21':L.unlocked(s)?'工字厅 · 校长决战':'队伍练至 Lv.25';
  $('bar').innerHTML='<div id="quest">'+btn(!D.fit(s)?'dine':s.champ?'cup':goal===22?'guideMeet':'warp:'+goal,'<span class="crest">'+icon('gate')+'</span><span><small id="placeName">'+currentPlace(px,pz)+'</small><strong>'+(D.fit(s)?verb:'去食堂恢复体力')+'　›</strong></span>')+
   '<div class="score"><span>院徽 '+frac(s.badges.length,21)+'</span><span>图鉴 '+frac(count(),L.count)+'</span><span>学分 <b id="questCredits">'+s.credits+'</b></span></div></div>'+
   '<nav>'+btn('map',icon('map')+'校园地图 <kbd>M</kbd>')+btn('habitats',icon('trail')+'寻踪 <kbd>R</kbd>')+btn('book',icon('layers')+'图鉴 <kbd>B</kbd>')+btn('dine',icon('card')+'食堂 <kbd>F</kbd>')+btn('help',icon('help')+'攻略')+'</nav>'+
   '<div class="fieldTools">'+btn('wallet',icon('card')+'<b id="questBalance">'+s.balance+'</b> 餐点','balance')+
   '<button id="bikeBtn" data-do="bike">'+icon('cycle')+'<span id="bikeLabel">'+(ride?'还车':'找单车')+'</span><kbd>V</kbd></button>'+
   btn('soar',icon('wings')+(CampusFlight.pilot(L,s)<0?'学飞':'起飞')+' <kbd>T</kbd>','skyBtn')+
   btn('skills','✦ 能力 <kbd>K</kbd>','skillOpen')+'</div>'+activeBadge()+(active===11?'<div id="buildingNames"></div>':'')+
   (ride?'<div class="cycling"><i id="bearing" '+(ride.delivered?'hidden':'')+'>↑</i><b id="range"></b><span id="speed"></span>'+btn('bike','还车 V')+'</div>':'')+
   (knows(10)&&!ride?'<button id="waterDock" data-do="water" hidden>≈　下水 <kbd>U</kbd></button>':'')+
   journeyBar()+btn('almanac','<i></i><b id="watchTime">'+clockText()+'</b>　'+Y.now(s).label.replace(' · ','')+' ›','timeBtn')+'<div id="squad">'+rows(s.party,id=>btn('book:'+id,img(id)+'<span>'+name(id,lv(id))+'<small>'+degree(id,stage(lv(id)))+' · Lv.'+lv(id)+'　'+hpPct(id)+'</small>'+bar(s.health[id],1000,s.health[id]>260?'green':'red')+'</span>'))+'</div>'
  if(!ride&&knows(10))shoreline();
 }
 // The poster, observation point and other stops share the normal world.
 // Q has its own interaction so wild invitations are always accessible via E.
 let moon,moving=false,finder=null,photo=null;
 const stops=['学堂路展板','近春园荷塘','桃李园','中央主楼','荷塘回信'];
 function seasonTabs(current){return "<div class=tabs>"+rows([["journey","荷塘来信"],["festival","百团游园"],["sports","马杯接力"],["secrets","园中彩蛋"]],([op,label])=>btn(op,label,current===op?"on":""))+"</div>"}
 const season=L.season;
 const booth=id=>[LabA,LabB,LabC][season.house(id)][id];
 let game=null,houseTab=0,track,run=null;
 // Outdoor rounds borrow the campus camera. Keep the return point independent
 // of the camera's current (sometimes airborne) position.
 let outing=null,nearby=null,tripPhotos=[],practice,habitat;
 const eventAt=id=>season.trips.find(v=>v.id===id);
 // Keep these little scenes visible when passing on foot. They are hidden
 // whenever a full event owns this patch of land or the walking camera.
 function scenery(id,t){
  if(id===0)practice??=Speedway.createPractice({T,scene,height});
  if(id===14&&!habitat){
   eye.layers.enable(4);
   habitat=createBirdHabitat({T,scene,layer:4})
  }
  practice?.(id===0,t,px,pz);
  habitat?.(id===14,t);
  return id===0||id===14
 }
 // Buildings are instanced on demand. Only the avatar and the game that
 // owns the current play space can accept movement at any one time.
 let guideMap,door;
 function guidebook(){
  return guideMap??=createCampusGuide({doors:CampusDoors.create(mapImage),btn,rows,icon,trip:eventAt})
 }
 function atActivity(){
  return guidebook().nearby(px,pz)||season.nearby(px,pz)
 }
 function landing(x,z,tx,tz,angle=-.035){
  const clear=nearestClear(x,z,55);
  if(!clear)return false;
  lunchReturn=undefined;
  dismount();
  land(...clear,tx??clear[0]+Math.sin(yaw),tz??clear[1]-Math.cos(yaw),angle);
  field.mount(s);s.landing=[px,pz,yaw];save();
  return true
 }
 function go(x,z,tx,tz,angle){
  if(!landing(x,z,tx,tz,angle)){
   const message='附近没有可落脚的地面，请点道路或空地';
   if($('mapReadout'))$('mapReadout').textContent=message;else textToast(message);
   return
  }
  explore();drawSoon(true);
  if(Math.hypot(x-px,z-pz)>3)textToast('已移到最近的可步行位置')
 }
 function outside(p){
  const x=p.x??p.tx,z=p.z??p.tz;
  return landing(x,z,p.tx,p.tz,.1)
 }
 function visitBuilding(p,fromMap=false){
  if(!p)return textToast('靠近楼体再按 J，也可以在地图上选楼');
  if(fromMap&&!outside(p))return textToast('这里没有入口，请从附近的道路进入');
  if(!fromMap){dismount();s.landing=[px,pz,yaw];save()}
  if(p.trip!=null)return startTrip(p.trip);
  const visit=guidebook().room({...p,x:px,z:pz});
  startTrip(-1,undefined,visit)
 }
 function awardVisit(key,title,site,score,summary,again,extra=''){
  const best=s.visits[key]||0;
  const unlock=L.visit(s,key,score);
  save();fx('win');
  sheet('tripResult',title+' · 达成',site+'　/　校园探索',
   '<div class="prize"><div class="tripScore"><b>'+Math.round(score)+'</b> 分　'+(score>best?'新纪录':'最佳 '+best+' 分')+
   '<small>'+summary+'</small></div><p>'+(!best?'该玩法首次完成 · 学分 +1　餐点 +3':'同一玩法共享纪录，首次奖励已领取')+'</p>'+
   (unlock?btn('wallet','解锁卡面 · '+unlock,'secondary'):'')+strong(again,'再玩一次')+extra+btn('passport','探索足迹　'+L.visitCount(s)+' / '+L.activities.length,'secondary')+btn('close','返回校园','link')+'</div>','narrow')
 }
 function activity(id,start=false){
  const site=guidebook().trails.find(p=>p.id===id);
  if(!site)return;
  const best=s.visits['outside'+id],{x,z,tx,tz,pitch}=site;
  if(!start)return sheet('trail',site.title,site.name+'　/　校园实景',
    '<div class="prize"><p>'+site.intro+'</p><p>'+(best?'最佳纪录　'+best+' 分':'首次完成　学分 +1　餐点 +3')+
    '</p>'+strong('beginTrail:'+id,'到场开玩')+btn('viewTrail:'+id,'先去现场转转','secondary')+btn('map','校园地图','link')+'</div>','narrow');
  if(!landing(x,z,tx,tz,pitch??-.035))return textToast('场地暂不可用');
  const provider=SportsTrails.sites.includes(site)?SportsTrails:DormTrails;
  trailGame={...provider.create({T,scene,site,height,freeGround}),site,action:false,jump:false};
  document.body.classList.add('onCourse');
  explore();
  const label={clobby:'认领',soccer:'射门',basket:'投篮'}[id];
  $('bar').innerHTML='<div class="raceHud courseHud"><i id="courseBearing">↑</i><span><b id="courseNext">'+site.title+'</b><small id="courseHelp">跑步 · Shift　跳跃 · 空格</small></span>'+
    (label?btn('trailAction',(id==='clobby'?'操作':label)+' <kbd>E</kbd>'):'')+btn('endTrail','退出')+'</div>';
  drawSoon(true)
 }
 function endTrail(out){
  const {site:{name,id,title},dispose}=trailGame;
  trailGame=null;dispose();
  document.body.classList.remove('onCourse');
  if(freeGround(px,pz)){s.landing=[px,pz,yaw];save()}
  hud();drawSoon(true);
  if(out)awardVisit('outside'+id,title,name,out.score,out.flash||'挑战完成','beginTrail:'+id)
 }
 function courseStep(dt){
  const t=trailGame;
  const out=t.step({dt,x:px,z:pz,air,yaw,action:t.action,jump:t.jump});
  t.action=t.jump=false;
  if(out.done)return endTrail(out);
  if(out.flash){fx('click');textToast(out.flash,1100)}
  $('courseNext').textContent=out.hint;
  $('courseHelp').textContent=out.detail;
  $('courseBearing').style.transform='rotate('+(Math.atan2(out.tx-px,pz-out.tz)-yaw)+'rad)'
 }
 function localActivity(t){
  const playing=s&&!sky&&!swim&&!run&&!finder&&!trailGame&&!postcard;
  const p=playing?guidebook().doors.near(px,pz):null;
  if(door!==p){
   door=p;
   $('enterBuilding').hidden=!p;
   if(p)$('enterBuilding').innerHTML=icon('door')+'进楼 · '+p.name+' <kbd>J</kbd>'
  }
  const next=playing?atActivity():null;
  moving=scenery(next?.id,t);
  if(next===nearby)return;
  nearby=next;
  const label=$('nearby');
  label.hidden=!next;
  if(next)label.innerHTML=icon([14,16,19].includes(next.id)?'lens':'trail')+'附近 · '+next.title+' <kbd>Y</kbd>'
 }
 let tableMode=false;
 function excursions(){
  const n=s.fieldScores.filter(score=>score>0).length;
  return '<div class="tourMode">'+btn('tourMode:0',icon('gate')+'3D 实景　'+n+'/21',tableMode?'':'on')+
   btn('tourMode:1','桌面挑战',tableMode?'on':'')+'</div>'+
   (tableMode?'':btn('travel:16','<span>'+icon('lens')+'物理楼 · 光路接力</span><b>进实验室　›</b>','featuredTrip'))
 }
 function startTrip(id,seed=1+Math.floor(Math.random()*100000),visit=null){
  const info=visit?{title:visit.game.title,site:visit.place.name}:eventAt(id);
  if(!info||battle||run||finder||outing)return;
  annual.hide();hunt.hide();
  // Steer only the camera. A delivery continues from the same position.
  powerFx?.hide();bars?.(false,0,0,0);unmount();pause(true);field.clear();
  scenery(null,0);moon?.(-1,0);moving=false;
  if(!visit)houseTab=season.house(id);tripPhotos=[];
  const origin={px,pz,py,yaw,pitch,focus,mist};
  cancelKeys();mist=false;
  const make=createOuting({T,scene,eye,id,seed,height,freeGround,host:$('outing'),playSound:fx,
   visit,best:visit?s.visits[visit.key]:s.fieldScores[season.trips.indexOf(info)],
   finish:(kind,result,shots)=>{
    make.dispose();outing=null;
    ({px,pz,py,yaw,pitch,focus,mist}=origin);
    eye.up.set(0,1,0);resize();field.mount(s);hud();drawSoon(true);
    if(kind==='retry')return startTrip(id,seed,visit);
    if(kind==='table')return enterLab(id,true,false,true);
    if(kind==='quit')return explore();
    const won=kind==='win',score=result.score;
    if(visit){
     const p=visit.place;
     if(!won)return explore();
     return awardVisit(visit.key,info.title,info.site,score,result.summary,'room:'+p.id,
      p.cafe==null?'':btn('lunch:'+p.cafe,'去刷卡吃饭','secondary'))
    }
    const award=season.settleTrip(s,id,won,score);
    if(won){save();fx('win')}
    tripPhotos=shots||[];
    const caption=award.first?'首胜 · 学分 +1　餐点 +2':won?'已盖章，重复挑战只更新纪录':id===0?'下一圈试试按住方向，穿过旗门再松开。':id===1?'跟着金箭头微调，光环变绿时保持方向。':'保留已获得的印记。再试一局，或换个系馆探索。';
    const next=season.trips[(season.trips.indexOf(info)+1)%season.trips.length];
    sheet('tripResult',info.title+(won?' · 达成':' · 再接再厉'),info.site+'　/　'+book[id].dept+'实景挑战',
     '<div class="prize"><div class="tripScore"><b>'+score+'</b> 分　'+(award.record?'个人新纪录':award.best?'最佳 '+award.best+' 分':'达标后记录最佳成绩')+
     '<small>'+result.summary+'</small></div>'+
     (tripPhotos.length?'<div class="birdAlbum">'+rows(tripPhotos,({url,species,points},i)=>btn('birdPhoto:'+i,'<img src="'+url+'" alt="保存'+species+'照片"><small>'+species+' '+points+' ↓</small>'))+'</div>':'')+
     (id===14||id===19?'<small>'+(tripPhotos.length===3?'点照片保存原图，离开结算页后清除':'浏览器仅导出 '+tripPhotos.length+' 张照片，观察成绩已保留')+'</small>':'')+
     '<p>'+caption+(award.unlock?'<br>已解锁应援 · '+season.houses[houseTab].skill:'')+
     (award.first&&s.stamps.length===21?'<br>已解锁「百团纪念」校园卡面':'')+'</p>'+
     (won?strong('deanDoor:'+id,'去'+deptName(id)+' · 挑战主任')+btn('travel:'+next.id,'下一站　'+next.title,'secondary'):strong('travel:'+id,'再来一局'))+
     (won?btn('travel:'+id,'刷新纪录','link'):'')+btn('festival','游园册','link')+btn('close','返回校园','link')+'</div>','narrow')
   }
  });
  outing=make;drawSoon(true)
 }
 function fieldRound(dt){
  outing.step(dt);
  px=eye.position.x;pz=eye.position.z;
  cam.updateMatrixWorld()
 }
 function festival(h=houseTab){
  if(battle)return;
  houseTab=h;
  const group=season.houses[h];
  const tabs=rows(season.houses,({title,ids},i)=>btn('house:'+i,title+'　'+ids.filter(id=>s.stamps.includes(id)).length+'/7',i===h?'on':''));
  const list=rows(group.ids,id=>{
   const won=s.stamps.includes(id),lab=tableMode?booth(id):eventAt(id);
   const best=tableMode?0:s.fieldScores[season.trips.indexOf(lab)];
   const note=tableMode?field.locs[id].label:best?best+' 分':lab.site;
   return btn((tableMode?'visitLab:':'travel:')+id,img(id)+'<span><b>'+lab.title+'</b><small>'+book[id].dept+' · '+note+'</small></span><em>'+(won?'✓':'›')+'</em>',won?'stamped':'')
  });
  sheet('festival','百团游园','集章册　 /　'+s.stamps.length+' 份印记　·　集齐 21 枚可领纪念卡面',
   seasonTabs('festival')+excursions()+'<div class="clubs">'+tabs+'</div><div class="boon"><b>'+group.skill+'</b>　'+group.tip+'<small>'+
    (season.options(s)[h]?'✓ 应援已解锁':'本社任意一馆通关即可解锁')+'　·　系主任战每场任选一次</small></div>'+
    '<div class="booths">'+list+'</div><p class="muted">两种模式共用同一枚游园印。每馆首胜得 1 学分和 2 餐点，不消耗伙伴体力。</p>','season')
 }
 function enterLab(id,travel=false,reuse=false,tabletop=false){
  if(battle||!Number.isInteger(id)||id<0||id>20)return;
  if(!tabletop&&eventAt(id))return startTrip(id);
  if(travel)warp(id);
  if(field.nearest()?.i!==id)return;
  s.where=id;focusId=id;houseTab=season.house(id);
  const lab=booth(id),seed=reuse&&game?.id===id?game.seed:1+Math.floor(Math.random()*100000);
  save();
  game={id,...season.draw(lab,seed,!reuse&&game?.id===id?game.initial:undefined)};
  sheet('lab',lab.title,book[id].dept+'　/　'+field.locs[id].label+'　·　'+(s.stamps.includes(id)?'已盖章':'游园挑战'),
   '<div class="labHeader">'+img(id)+'<div><small>'+lab.flavor+'</small><p>'+lab.hint+'</p></div></div>'+
   '<div class="labStage">'+game.round.html()+'</div><div class="bench">'+btn('resetLab','重来')+btn('newLab','换题')+
   btn('festival','游园册')+btn('meet','回系馆　›')+'</div>','experiment')
 }
 function playLab(token){
  if(panel!=='lab'||!game||game.done)return;
  const {round,id}=game;
  const result=round.act(token);
  const stageNode=document.querySelector('.labStage');
  stageNode.innerHTML=round.html();
  if(result!=='win'&&result!=='fail')return;
  game.done=true;
  const won=result==='win',h=season.house(id),group=season.houses[h];
  const before=season.options(s)[h],first=won&&season.collect(s,id);
  if(won){save();fx('win')}
  const nextId=group.ids.find(i=>!s.stamps.includes(i));
  const unlock=first&&!before?'新应援 · '+group.skill+'，'+group.tip+'。':'';
  const complete=s.stamps.length===21?'已解锁「百团纪念」校园卡面。':'';
  const text=first?'学分 +1　餐点 +2　印记 '+s.stamps.length+' / 21':won?'已收集本馆印记 · 重玩不重复领奖':'可以重试同一题，也可以换一道。';
  const panelNode=document.createElement('div');panelNode.className='labOutcome'+(won?' won':'');
  panelNode.setAttribute('role','status');
  panelNode.innerHTML='<strong>'+(won?'✦ 挑战成功':'再试一次')+'</strong><div>'+text+'</div><small>'+unlock+complete+'</small><div>'+
   (won?strong('meet','回系馆挑战主任')+(nextId!=null?btn('visitLab:'+nextId,'下一馆 · '+book[nextId].dept,'secondary'):btn('festival','看游园册','secondary')):
   strong('resetLab','再来一局')+btn('newLab','换一题','secondary'))+'</div>';
  stageNode.after(panelNode);stageNode.inert=true;
  panelNode.scrollIntoView({block:'nearest'})
 }
 function assistMenu(){
  if(busy||!battle||battle.cheer!==undefined||battle.mode!=='dean')return;
  sheet('assist','社团应援','本场仅限一次　/　不消耗回合',
   '<div class="supportList">'+rows(season.houses,({skill,tip,title},i)=>{
    const can=season.available(battle,i);
    const note=!battle.support[i]?title+' · 未解锁':can?'使用　›':['需要可替换队员且无免伤换人','当前灵感已满','没有可恢复的队友'][i];
    return btn('cheer:'+i,'<b>'+skill+'</b><span>'+tip+'</span><small>'+note+'</small>','',!can)
   })+'</div><p>参加百团游园，首次完成每个社团的任意一个挑战即可解锁该社应援。</p>','narrow')
 }
 function secrets(){
  let found='';
  for(const [i,[site]] of season.clues.entries()){
   if(atStop(site)&&season.discover(s,i,site,dusk,L.buddy(s))){
    found='✦ 发现一则彩蛋 · '+season.clues[i][2];fx('win');save()
   }
  }
  const list=rows(season.clues,([site,hint,title,detail],i)=>{
   const done=s.memories.includes(i);
   return btn('secret:'+i,'<em>'+pad(i+1)+'</em><span><b>'+(done?title:field.stations[site].label)+'</b><small>'+(done?detail:hint)+'</small></span><strong>'+(done?'✓':'›')+'</strong>',done?'stamped':'')
  });
  sheet('secrets','园中彩蛋','校园季　/　手记 '+s.memories.length+' / '+season.clues.length,
   seasonTabs('secrets')+'<div class="boon">'+(found||'沿着线索在附近打开这一页，收下校园手记。')+
   '<small>'+(s.memories.length===season.clues.length?'已解锁「园子拾光」卡面':'点一条线索前往。集齐全部手记可得纪念卡面。')+'</small></div><div class="booths stories">'+list+'</div>','season')
 }
 function sports(result){
  const best=s.bestRun?Relay.format(s.bestRun)+' · '+Relay.medal(s.bestRun):'尚未完赛';
  sheet('sports','东操接力','马杯特别活动　/　个人最佳 '+best,
   seasonTabs('sports')+
   '<div class="trackCard">'+icon('trail')+'<div><small>'+(result?result.note:'东大操场　/　8 道接力门')+'</small><b>'+(result?Relay.format(result.time)+' · '+Relay.medal(result.time):'无体育，不清华')+'</b></div></div>'+
   '<p>起步开始计时，先后穿过 8 道发光拱门，每两道门由下一位在队伙伴接棒。单人也可完赛。</p>'+
   '<p>按住 Shift 奔跑，拖动转向。触屏用摇杆和跑步键。箭头朝上表示方向正确，按 Esc 可退出。</p>'+
   '<div class="boon">金牌 ≤ 19.50 秒　·　银牌 ≤ 30 秒<small>首次完赛得 5 餐点，解锁社团应援「接力棒」。</small></div>'+
   '<div class="prize">'+strong('relay',result?'再跑一场':'前往东操起跑')+'</div>','season')
 }
 function startRelay(){
  if(panel!=='sports')return;
  stopAt(43);
  land(...Relay.start,530,-100,-.095);
  track??=Relay.build(T,scene,height);
  const team=s.party.filter(i=>s.health[i]);
  run=Relay.create(s.buddy===-2?[]:team);
  document.body.classList.add('relaying');
  $('bar').innerHTML='<div class="raceHud"><i id="flagBearing">↑</i><span><b id="relayNext">向前起跑</b><small id="relayTime">Shift 加速</small></span>'+btn('stopRun','退出 ×')+'</div>';
  drawSoon(true)
 }
 function stopRelay(result){
  run=null;track(null,0);
  document.body.classList.remove('relaying');
  hud();drawSoon(true);sports(result)
 }
 function runStep(dt){
  if(trailGame&&!document.hidden)return courseStep(dt);
  if(!run||document.hidden)return;
  const status=Relay.advance(run,dt,px,pz);
  if(status==='done'){
   const time=Math.round(run.elapsed),first=!s.bestRun,best=season.relay(s,time);
   save();fx('win');stopRelay({time,note:first?'首次完赛 · 餐点 +5':best?'刷新个人纪录':'顺利完赛'});return
  }
  if(status)fx(status==='pass'?'pay':'click');
  if(status==='pass'&&run.runner!==undefined)textToast(name(run.runner,lv(run.runner))+' 接棒',900);
  const [x,z]=Relay.gates[run.index];
  $('relayNext').textContent='第 '+(run.index+1)+' / 8 门　'+Math.ceil(Math.hypot(x-px,z-pz))+' m';
  $('relayTime').textContent=run.elapsed?Relay.format(run.elapsed)+' · 第 '+(Math.floor(run.index/2)+1)+' 棒':isTouch?'起步计时 · 点跑步加速':'起步计时 · Shift 加速';
  $('flagBearing').style.transform='rotate('+(Math.atan2(x-px,pz-z)-yaw)+'rad)'
 }
 function journeyBar(){
  return '<div class="journeyBar">'+btn('journey',icon('mail')+'校园季 · '+stops[s.story]+' <kbd>Q</kbd>','trailBtn')+btn('festival','游园 '+s.stamps.length+'/21','fairBtn')+btn('journal','✦ 手记 <kbd>N</kbd>','journalBtn')+
   (s.lunchbox?btn('box',icon('box')+'便当 <kbd>G</kbd>','boxBtn'):'')+'</div>'
 }
 const atStop=i=>Math.hypot(px-field.stations[i].x,pz-field.stations[i].z)<=13;
 function journey(){
  if(battle||finder)return;
  const phase=s.story,here=atStop(49);
  const prose=[
   '学堂路的海报丛里夹着一封信。落款只画了三圈涟漪，还沾着一瓣干荷花。',
   '“听说近春园有条背着月亮的鲤鱼。等它跃出水面，帮我留一张晚霞里的照片吧。”',
   '月亮落在了你的镜头里。信封背面写着 “别空着肚子去主楼”。到桃李园刷卡吃一顿，再带份便当吧。',
   '主楼的灯一闪一闪。自动化系主任正等着你。看准蓄电预告，用普通攻击打断，再趁机出招。',
   '“谢谢你的照片。有人看见月亮在天上，有人看见它在荷塘。” 信封里藏着一张月下回信卡面，还有一位想和你切磋的同窗。'
  ];
  const action=[here?'从展板取信':'前往学堂路 · 到达按 Q','进入荷塘取景框','去桃李园刷卡','进入自动化系馆','再去荷塘拍照'][phase];
  const bike=phase===1&&!ride&&!atStop(50)?btn('courier',icon('cycle')+'骑车送信去荷塘 · 另赚餐点','secondary'):'';
  const souvenir=photo?'<div class="keepsake"><img alt="近春园游戏留影" src="'+photo+'">'+btn('souvenir','保存照片 ↓')+'</div>':'';
  sheet('journey','荷塘来信','校园季　/　'+(phase===4?'已完成':'第 '+(phase+1)+' 站'),
   seasonTabs('journey')+'<div class="letterPath">'+rows(stops.slice(0,4),(label,i)=>'<span class="'+(i===phase?'current':i<phase?'past':'')+'"><i>'+(i<phase?'✓':pad(i+1))+'</i>'+['学堂路','近春园','桃李园','主楼'][i]+'</span>')+'</div>'+
   '<div class="postcard"><div>'+icon('mail')+'　'+stops[phase]+'</div><p>'+prose[phase]+'</p>'+souvenir+'</div>'+
   '<div class="prize">'+(phase===4?strong('moonDuel','荷塘特别切磋 · '+name(20,L.studentLevel(s)))+btn('wallet','换上纪念卡面','secondary'):'')+
   (phase===3&&top(s)<3?'<p>建议带两位伙伴，练至 Lv.3。人文、电子和电机克制自动化。</p>':'')+
   btn('step',action+'　›',phase===4?'secondary':'primary')+bike+
   (phase===1&&ride?'<small>直接取景会自动还车，送信请先骑到荷塘。</small>':'')+
   (phase===3&&s.party.length<2?btn('warp:20','先找人文同窗递信','link'):'')+
   (phase<4?'<small>完成后获得纪念卡面，解锁荷塘特别切磋</small>':'')+'</div>','season')
 }
 function journeyStep(){
  if(panel!=='journey')return;
  switch(s.story){
   case 0:
    if(!atStop(49)){s.where=49;go(130.45,24.4,135.2,24.1,-.07);textToast('学堂路 · 按 Q 从展板取信');return}
    s.where=49;
    if(L.progress(s,'poster')){save();fx('pay');journey()}
    break;
   case 1:case 4:beginFinder();break;
   case 2:visitCafe(1);break;
   case 3:warp(0);meet();break
  }
 }
 function beginFinder(){
  stopAt(50);finder={dusk};dusk=true;
  land(-579.8,319.4,-583,313.8,-.165);
  $('field').hidden=true;
  const el=$('finder');el.hidden=false;
  el.innerHTML='<header>'+icon('lens')+'近春园　 /　 暮色观鲤'+btn('quitLens','退出　×')+'</header>'+
   '<div class="focusRect"><i></i><i></i><i></i><i></i></div>'+
   '<footer><span id="lensHint" role="status">看准月鲤跃起，在金框亮起时按下快门</span>'+
   btn('snap',icon('lens')+'留影　Q')+btn('automatic','自动抓拍')+'</footer>'
 }
 function updateLens(t){
  finder.t=t;
  const h=moon.frame(t),lit=h>=.5&&moving;
  if(lit!==finder.lit||finder.missed){
   finder.lit=lit;
   $('finder').classList.toggle('lit',lit);
   $('lensHint').textContent=lit?'月鲤跃起 · 就是现在！':finder.missed?'再等下一次跃起，或选择自动抓拍':'等月鲤跃起，金框亮起时按快门'
  }
  if(lit)finder.missed=false;
  if(finder.auto&&h>=.8&&moving)shoot()
 }
 function shoot(){
  if(!finder||finder.locked!=null)return;
  if(!finder.lit){finder.missed=true;return}
  finder.locked=finder.t;drawSoon()
 }
 function endFinder(){
  dusk=finder.dusk;finder=null;
  $('finder').hidden=true;$('finder').innerHTML='';drawSoon(true)
 }
 // Clean, first-person postcard view. Capture the WebGL frame itself, not
 // the interface. The save only records visited subjects, never image data.
 let postcard=null;
 function photoSites(){
  return [...publicArt.sites,{name:'日晷 · 行胜于言',x:-134.4,z:366.6,tx:-134.4,tz:358.3,elevation:1.63,half:4.5,vfov:45,detail:'大礼堂前草坪南端的铺地上，向北看日晷。'},...wenting.sites,...ScenicViews]
 }
 function picture(i){
  const p=photoSites()[i];
  if(ride)dismount();
  if(p){
   const d=Math.hypot(p.x-p.tx,p.z-p.tz);
   if(!landing(p.x,p.z,p.tx,p.tz,Math.atan2(p.elevation-1.65,d)))return;
  }
  postcard={p,i,previousPitch:p?-.01:pitch,previousDusk:dusk,focus,shutter:false};
  if(!p&&sky)pitch-=.26;else if(!p&&swim)pitch=0;else if(!p&&active!==13&&L.buddy(s)>=0)pitch=Math.max(-.52,Math.min(.48,pitch-.1));
  explore();
  $('note').classList.remove('show');
  document.body.classList.add('takingPhoto');
  $('bar').innerHTML='<div class="photoTop">'+(sky||swim?'<span></span>':btn('mapPhoto','‹　校园地图'))+'<b>'+(p?.name||currentPlace(px,pz))+(p?'<small>'+p.detail+'</small>':'')+'</b>'+btn('photoExit',sky?'返回飞行':swim?'返回游泳':'返回漫游')+
   '</div><div class="photoBottom">'+btn('lightPhoto',dusk?'跟随时段':'晚霞')+btn('capture',icon('lens')+'拍照 <kbd>P</kbd>','shutter')+
   (p?btn('nextPhoto','下一处 ›'):btn('resetPhoto','回正'))+'</div>';
  // Keep the full inscription legible on portrait displays as well.
  if(p){
   const wide=2*Math.atan(p.half/(Math.hypot(p.x-p.tx,p.z-p.tz)*eye.aspect))*180/Math.PI;
   focus=clamp(eye.fov-Math.max(p.vfov,wide),-49,18)
  }else focus=0;
  resize();drawSoon(true)
 }
 function endPicture(){
  pitch=postcard.previousPitch;focus=postcard.focus;dusk=postcard.previousDusk;postcard=null;
  document.body.classList.remove('takingPhoto');
  resize();explore();drawSoon(true)
 }
 function expose(){
  postcard.shutter=false;
  const {p,i}=postcard;
  let url;
  try{
   const id=L.buddy(s);
   url=postcard.press?CampusPress.print(can,{place:currentPlace(px,pz),partner:id<0?'独自漫游':name(id,lv(id)),
    period:Ecology.periods[s.clock%7],wins:s.wins,badges:s.badges.length}):can.toDataURL('image/jpeg',.96)
  }catch{}
  if(!url||url.length<300)return textToast('此设备无法导出，请用系统截图');
  const story=postcard.press&&hunt.event(19,{kind:'press'});
  const unlock=p&&L.visit(s,L.photoKeys[i]);
  if(p)save();
  const title=postcard.press?'清华园精灵报':p?.name||currentPlace(px,pz);
  const count=L.photoKeys.filter(k=>s.visits[k]).length;
  fx('pay');
  sheet('print',title,(p?p.detail+'　':'')+'已拍摄 '+count+' / '+L.photoKeys.length+(unlock?'　·　解锁卡面「'+unlock+'」':''),
   (story?'<p>✦ '+story.q.title+'　·　'+story.q.ending+'　学分 +1　餐点 +2</p>':'')+
   '<div class="printPhoto"><img alt="校园留影"><div class="tabs"><a download class="primary">保存照片 ↓</a>'+
   btn('reshoot','继续取景')+(p?btn('nextPhoto','下一处 ›'):'')+btn('photoExit','结束拍摄')+'</div></div>','large');
  const subject=document.querySelector('.printPhoto');
  const link=subject.querySelector('a');
  link.href=subject.querySelector('img').src=url;link.download=(postcard.press?'': '清华园-')+title+'.jpg'
 }
 function afterRender(){
  if(postcard?.shutter)return expose();
  // Read just this frame, after the campus renderer and before WebGL releases it.
  if(outing)return outing.rendered();
  if(finder?.locked==null)return;
  try{photo=can.toDataURL('image/jpeg',.93)}catch{photo=null}
  endFinder();fx('win');
  const first=L.progress(s,'photo');
  if(first)save();
  journey();textToast(first?'观鲤成功 · 委托餐点 +4':'已留下新的荷塘照片')
 }
 function stopAt(i){
  if(i<30||i>=51)return warp(i);
  const p=field.stations[i];
  s.where=i;go(p.px,p.pz,p.x,p.z)
 }
 function warp(i){
  dismount();if(i<51)lunchReturn=undefined;delete s.landing;field.warp(i);save();explore();
  drawSoon(true)
 }
 function mapScreen(tab='atlas',pick=next()){
  let html='<div class="tabs">'+btn('map','校园漫游',tab==='atlas'?'on':'')+btn('gyms','系馆挑战',tab==='gyms'?'on':'')+btn('leaves','校园寻章 '+s.leaves.length+'/7',tab==='leaves'?'on':'')+
    btn('almanac','四季传说')+btn('journal','探索手记')+btn('festival','百团游园')+btn('picture',icon('lens')+'取景')+btn('warp:22','二校门')+btn('dine','食堂')+(tab!=='gyms'?'':btn('plan',icon('map'),'mobileMap'))+'</div>';
  if(tab==='atlas')return guidebook().open({sheet,tabs:html,go,spots:photoSites(),s});
  const sites=field.locs;
  if(s.champ)html+='<div class="cupNotice">'+btn('cup','✦　冠军邀请赛　›')+'</div>';
  if(tab==='leaves'){
   html+='<p>循线索去找金色的立体书签。每枚使全队体力永久增加 1%，并奖励 2 学分。</p><div class="leafList">'+rows(field.pages,([label,x,z,t,desc],j)=>
    btn('warp:'+(j+23),'<b>'+(s.leaves.includes(j)?'✓':'✦')+'</b><span><strong>'+t+' · '+label+'</strong><small>'+(s.leaves.includes(j)?desc:'尚未收集　·　点击前往')+'</small></span>'))+'</div>'
  }else{
   const list=L.departments.map(b=>b.id);
   // Keep all numbers tappable, even in the tight group around the main building.
   const markers=[],lines=[];
   const size=268,ratio=2350/1900;
   const ux=(px+940)/1900*size,uy=(pz+910)/1900*size;
   const taken=[[ux,uy]];
   for(const i of [...list,21]){
    const p=sites[i],x=(p.x+940)/1900*size,y=(p.z+910)/1900*size;
    let u=x,v=y;
    for(let j=0;j<1500;j++){
     const r=2.25*Math.sqrt(j),theta=j*2.4;
     u=x+r*Math.cos(theta);v=y+r*Math.sin(theta);
     if(u>13&&u<size-13&&v>13&&v<size*ratio-13&&taken.every(([a,b])=>Math.hypot(u-a,v-b)>26))break
    }
    taken.push([u,v]);
    lines.push('<path d="M'+x+' '+y+' L'+u+' '+v+'"/><circle cx="'+x+'" cy="'+y+'" r="2"/>');
    markers.push('<button title="'+p.label+'" class="marker '+(pick===i?'chosen':s.badges.includes(i)?'won':'')+'" data-do="focus:'+i+'" style="left:'+u/size*100+'%;top:'+v/size/ratio*100+'%">'+(i===21?'★':i+1)+'</button>')
   }
   html+='<div class="route"><div class="paperMap"><div class="mapArt"><svg viewBox="0 0 '+size+' '+(size*ratio)+'">'+lines.join('')+'</svg>'+markers.join('')+'<i style="left:'+ux/size*100+'%;top:'+uy/size/ratio*100+'%"></i></div>'+
    strong('warp:'+pick,'前往 '+sites[pick].label+'  ›')+'</div><div class="gymSide">'+
    btn('warp:21','<span>✦　工字厅 · 校长</span><small>'+(s.champ?'已夺冠':L.unlocked(s)?'已解锁':s.badges.length+' / 21 院徽　Lv.'+top(s)+' / 25')+'</small>','palace')+
    '<div class="gyms">'+rows(list,i=>btn('warp:'+i,'<span class="gymNo">'+(s.honors.includes(i)?'★':s.badges.includes(i)?'✓':pad(i+1))+'</span><span><strong>'+book[i].dept+' <small>Lv.'+L.gymLevel(i)+'</small></strong><small>'+sites[i].label+(s.xp[i]>=0?' · 已招募':'')+'</small></span>',
     (pick===i?'chosen ':'')+(s.badges.includes(i)?'won':'')))+'</div></div></div><p class="muted">点系馆直接前往，按 E 互动。列表中 ★ 表示通过加试。地图上 ★ 是工字厅。</p>'
  }
  sheet('map','院系地图','校园探索　 /　院徽 '+s.badges.length+' · 加试星 '+s.honors.length+' · 队伍最高 Lv.'+top(s),html,'large')
 }
 function invitational(){
  if(!s.champ)return;
  const wins=(s.records||[]).filter(Boolean).length;
  const page=rows(L.cycles,(row,i)=>{
   const level=26+2*Math.floor(i/7),record=s.records?.[i];
   return btn('challenge:'+i,'<b>'+(record?'★ ':'')+L.teams[i]+'</b><small>Lv.'+level+(record?'　最佳 '+record+' 回合':'　初胜 +5 学分')+'</small><span>'+rows(row.slice(0,3),id=>chip(id))+'</span>',record?'cleared':'')
  });
  sheet('cup','冠军邀请赛',wins===21?'全胜纪念　·　清华园全明星':'冠军专场　 /　已胜 '+wins+' 支代表队',
   '<p>每个克制循环组成一队，三位搭档依次出场。休息后须出招两次才能再次休息。一场打到底，争取刷新最少回合纪录。</p>'+
   '<div class="tabs">'+btn('book','调整出战伙伴')+btn('warp:21','回工字厅卫冕')+'</div><div class="cupGrid">'+page+'</div>','large')
 }
 // Field guide and timetable. A trip waits exactly as many periods as needed.
 let filters={dept:'',family:'',status:'',role:'',query:''};
 let watchElapsed=0;
 function advance(n=1){
  Y.shift(s,n);
  watchElapsed=0;field.mount(s);save();hud();drawSoon(true)
 }
 function timer(){
  if(!s||sky||swim||active===7||paused||outing||finder||postcard||run||trailGame||document.hidden||!ready)return;
  const near=field.nearest()?.i??0;if(near>=0&&(near<30||near>=51)&&!annual?.nearby())watchElapsed++;
  if(watchElapsed>=Ecology.duration){
   advance();textToast(Ecology.periods[s.clock%7]+' · 新一批同窗出现在园里')
  }
  const label=$('watchTime');
  if(label)label.textContent=clockText()
 }
 function clockText(){
  if(active===7)return Ecology.periods[s.clock%7]+' 已冻结';
  const t=Ecology.duration-watchElapsed;
  return Ecology.periods[s.clock%7]+' '+Math.floor(t/60)+':'+pad(t%60)
 }
 function district(index,offset){
  return offset?WildPlaces.area(index,s.clock+offset,s.seed)[0]:field.locs[index+30].label
 }
 function whereabouts(id){
  if(id>=L.ordinary)return;
  const p=Ecology.locate(id,s.clock,s.seed);
  if(p){p.label=district(p.index,p.wait);if(s.clock%7+p.wait>=7)p.time='次日'+p.time}
  return p
 }
 function trail(id){
  if(id>=L.ordinary)return annual.command('legend',book[id].legend);
  const q=Expeditions.byId(id);if(q)return hunt.detail(q.key);
  const p=whereabouts(id);
  if(!p){warp(id);return}
  if(p.wait)advance(p.wait);
  warp(p.index+30);
  textToast(p.time+' · '+p.label+'，按 E 或点金色按钮',2700)
 }
 function schedule(offset=0){
  const period=(s.clock+offset)%7;
  let html='<div class="clockHead"><div><b>现在 · '+clockText()+'</b><p>每 150 秒换课，精灵和地点一起随机刷新。互动和菜单中暂停。</p></div>'+btn('later','下一节课 ›','secondary')+'</div>'+
   '<div class="cupNotice">'+btn('almanac','四季传说　·　天气与当季来客　›')+btn('pairs','院系双打　›')+'</div>'+
   '<div class="cupNotice">'+btn('journal:1','屋顶与水域　·　4 处专属秘遇　›')+'</div>'+
   '<div class="cupNotice">'+btn('trials','✦　生态研习赛　·　印章 '+(s.trials?.length||0)+' / 7　›')+'</div>'+
   '<div class="week">' +rows(Ecology.periods,(t,j)=>btn('time:'+((7+j-s.clock%7)%7),t+(j===s.clock%7?' · 今':''),j===period?'on':''))+'</div>'+
   '<p class="fieldHint">点卡片即可'+(offset?'等到'+Ecology.periods[period]+'并':'')+'前往。先用「留手」，体力剩四分之一时递邀请函必定成功。<br>邀请成功会推进一节课。击倒只得切磋奖励。普通相遇可原地重试，秘遇需重新靠近。</p>';
  for(const group of [1,2,3,4,5,6,0]){
   const sites=Ecology.routes.filter(r=>r.group===group);
   html+='<div class="zoneTitle">'+(group?Ecology.families[group]:'流动来客 · 珍稀')+'</div><div class="zoneList">'+rows(sites,p=>{
    const i=Ecology.spawn(p.index,s.clock+offset,s.seed),o=s.xp[i]>=0;
    return btn('visit:'+p.index+':'+offset,img(i)+'<div><small>'+district(p.index,offset)+' · '+book[i].dept+'</small><b>'+name(i,L.wildLevel(s,i))+'</b><span class="rank r'+Ecology.rarity(i)+'">'+(o?'✓ 已招募':Ecology.rank(i))+'</span></div>','siteCard')
   })+'</div>'
  }
  sheet('habitats','野外寻踪','21 处相遇点　 /　野外图鉴 '+s.xp.slice(21,L.ordinary).filter(x=>x>=0).length+' / 126',html,'large')
 }
 // Exhibition arena: no perk advantage and a temporary same-family team.
 let trialParty=[],trialIndex;
 const researchRoster=i=>book.filter(b=>b.family===i&&s.xp[b.id]>=0);
 function trials(){
  sheet('trials','生态研习赛','野外寻踪　 /　已获 '+(s.trials?.length||0)+' 枚印章',
   '<p>从同一生态群选三位同窗临时组队。双方统一为 Lv.15 最终形态，不计选修课和书签加成。休息后须出招两次才能再次休息。首胜获得印章和 5 学分。</p>'+
   '<div class="cupGrid">'+rows(L.trialNames,(title,i)=>{
    const n=researchRoster(i).length,won=s.trials?.includes(i);
    return btn('draft:'+i,'<small>'+Ecology.families[i]+'　'+n+' / 21</small><b>'+(won?'★ ':'')+title+'</b><span>'+rows(L.trialFoes(i),id=>img(id))+'</span><small>'+(n<3?'再招募 '+(3-n)+' 位即可参赛 ›':'挑选阵容 ›')+'</small>',won?'cleared':'')
   })+'</div><div class="tabs">'+btn('habitats','返回寻踪','link')+'</div>','large')
 }
 function draft(i,add){
  if(add===undefined){trialIndex=i;trialParty=[]}
  else if(trialParty.includes(add))trialParty.splice(trialParty.indexOf(add),1);
  else if(trialParty.length<3)trialParty.push(add);
  const foes=L.trialFoes(i),available=researchRoster(i);
  const cards=available.map(b=>{
   const slot=trialParty.indexOf(b.id);
   return btn('draft:'+i+':'+b.id,img(b.id)+'<div><small>'+b.dept+' · '+roles[b.role]+'</small><b>'+(slot===-1?'':(slot+1)+'　')+b.names[2]+'</b><small>'+foes.map(id=>'×'+factor(b.id,id)).join('　')+'</small></div>',
    'siteCard'+(slot===-1?'':' selected'),slot===-1&&trialParty.length===3)
  }).join('');
  sheet('draft',L.trialNames[i],Ecology.families[i]+'　/　临时队伍 '+trialParty.length+' / 3',
   '<div class="tabs">'+btn('trials','‹ 全部研习赛')+btn('browse:'+i,'去图鉴招募')+strong('testMatch','开始研习赛',trialParty.length!==3)+'</div>'+
   '<div class="zoneTitle">对方出场顺序</div><div class="zoneList">'+rows(foes,(id,j)=>'<div class="siteCard enemy">'+img(id)+'<div><small>'+(j+1)+'　'+book[id].dept+' · '+book[id].talent[0]+'</small><b>'+name(id,15)+'</b></div></div>')+'</div>'+
   '<div class="zoneTitle">按出战顺序选三位同窗</div><p>三列倍率对应上方三位对手，点已选伙伴可取消。队伍只在本场生效。'+(available.length<3?'还缺 '+(3-available.length)+' 位，点「去图鉴招募」查看地点。':'')+'</p>'+
   '<div class="zoneList">'+cards+'</div>','large')
 }
 let reel,returnTo;
 function preview(id){
  if(!book[id])return;
  if(panel!=='demo'){
   $('note').classList.remove('show');
   if(panel==='welcome')returnTo=()=>welcome(starter);
   else {
    const old=selected,restore={form:[...document.querySelectorAll('.levels button')].findIndex(b=>b.classList.contains('viewing')),list:$('roster').scrollTop,page:document.querySelector('.atlasWindow .body').scrollTop};
    returnTo=()=>bookScreen(old,false,restore)
   }
   unmount();pause(true);panel='demo';
   document.body.classList.add('battling','theater');
   $('fight').hidden=false;
   arena??=createArena(T,$('arena'));
   $('impact').innerHTML=''
  }
  const b=book[id],spell=SpiritCasts[b.family][b.legend??b.school],slow=reel?.slow??false;
  const clock=reel={id,last:performance.now(),ms:-380,slow,paused:false};
  $('stats').innerHTML='<div class="skillTitle"><small>专属技演练　/　'+b.dept+' · '+b.names[2]+'</small><h2>'+spell.name+'</h2></div>'+btn('close','返回 ×','backReel');
  $('moves').className='reel';
  $('moves').innerHTML='<input id="seek" type="range" min="0" max="'+spell.end+'" value="0" aria-label="招式进度">'+
   '<div>'+btn('prevSkill','‹ 上一招')+btn('replay','重播')+btn('freeze','暂停')+btn('slow',slow?'½ 速':'原速')+btn('nextSkill','下一招 ›')+'</div>';
  const seek=$('seek');
  seek.oninput=()=>{clock.ms=+seek.value;hold(true)};
  arena.show(L.unit(id,12),L.unit([...L.edges[b.school].keys()][0],12));
  arena.play(0,'ultimate',b.color,null,now=>{
   if(!clock.paused){
    clock.ms+=Math.max(0,now-clock.last)*(clock.slow?.5:1);
    if(clock.ms>spell.end+840)clock.ms=0;
    seek.value=clock.ms
   }
   clock.last=now;
   return Math.min(1,Math.max(0,clock.ms/spell.end))
  })
 }
 function hold(v){
  reel.paused=v;reel.last=performance.now();
  document.querySelector('[data-do="freeze"]').textContent=v?'播放':'暂停'
 }
 function family(id){
  const b=book[id],owned=s.xp[id]>=0,l=owned?lv(id):0,st=owned?stage(l):-1,p=whereabouts(id);
  const rel=rows([2,.5,0],n=>{
   const a=L.departments.filter(x=>factor(id,x.id)===n);
   if(!a.length)return '';
   return '<div class="match"><b>×'+n+'</b>'+rows(a,x=>btn('school:'+x.id,x.dept))+'</div>'
  });
  const myth=b.legend!=null,oath=owned&&myth?s.album[id][0]:null;
  const route=myth?Y.visits[b.legend].place:Expeditions.byId(id)?.place??(p?p.label+' · '+p.time+(p.wait?'':' · 出现中'):field.locs[id].label);
  const number=String(id+1).padStart(3,'0');
  const growth=L.unit(id,l||1,1,s);
  return '<section class="profile" style="--c:'+b.color+'"><div class="idHead">'+chip(id)+'<span>'+families[b.family]+'　№ '+number+'</span></div>'+
   '<div class="viewBox">'+btn('inspect','放大 ⤢','zoomModel')+btn('demo:'+id,'▷ 专属技','watchSkill')+'<canvas id="viewer"  tabindex="0" aria-label="拖动旋转，滚轮或双指缩放，双击复位"></canvas></div>'+
   '<h3 id="formName"></h3>'+
   (owned?bar(s.xp[id]===2900?100:s.xp[id]%100,100)+(myth?'<div class="bondRecord"><b>✦ '+Y.visits[b.legend].token+' · 已结契</b>　'+Y.names[Y.now({seed:s.seed,clock:oath.tick}).idx]+'日 · 第 '+(Math.floor(oath.tick/7)+1)+' 天</div>':collection.button(id)):'')+
   '<div class="levels">'+rows(b.names,(t,i)=>btn('form:'+i,'<small>'+degree(id,i)+' · Lv.'+degreeLevels[i]+'</small>'+(myth?['回应信物','力量觉醒','专属技解锁'][i]:t),i===st?'current':''))+'</div>'+
   '<p><b>'+roles[b.role]+'</b>　Lv.'+(l||1)+'　体力 '+(owned?(s.health[id]?Math.max(1,Math.round(growth.max*s.health[id]/1000)):0)+' / ':'')+growth.max+'　攻击 '+Math.round(growth.power)+'<br>'+b.talent[0]+' · '+b.talent[1]+'<br>「'+b.ult+'」 · '+(b.special??L.effect[b.role])+'</p>'+rel+
   (owned&&st>0?'<div class="degreeReplay">'+rows(b.names.slice(1,st+1),(_,j)=>btn('graduate:'+id+':'+(j+1),'▷ '+(myth?degree(id,j+1):j?'超进化':'进化')+'回顾'))+'</div>':'')+
   (owned?'<div class="slots">'+rows([0,1,2],j=>btn('slot:'+id+':'+j,(s.party[j]===id?'✓ ':'设为')+['首发','二号','三号'][j],s.party[j]===id?'on':'',j>s.party.length||s.party.includes(id)&&j===s.party.length))+'</div>':'')+
   (owned?btn('buddy:'+id,icon('walk')+(s.buddy===id&&s.guardian==null?'当前主角':s.health[id]?'设为主角':'休整中'),'buddyPick',s.guardian==null&&s.buddy===id||!s.health[id]):'')+
   btn('power:'+L.department(id),'✦ '+skills.list[L.department(id)].title+'　›','buddyPick')+
   (myth&&!owned&&Y.owns(s,b.legend)?strong('pact:'+b.legend,'用'+Y.visits[b.legend].token+'结契'):btn('track:'+id,icon('pin')+route+' ›',owned?'link':'primary routeBtn'))+'</section>'
 }
 function previewForm(index){
  const id=selected,lvNow=s.xp[id]<0?0:lv(id);
  $('formName').textContent=book[id].names[index]+' · '+degree(id,index)+(lvNow&&stage(lvNow)===index?'　Lv.'+lvNow:'　·　预览');
  document.querySelectorAll('.levels button').forEach((b,j)=>b.classList.toggle('viewing',j===index));
  viewer??=createViewer(T);viewer.show($('viewer'),id,index,P.describe(s,id))
 }
 let inspection;
 function inspect(){
  const index=[...document.querySelectorAll('.levels button')].findIndex(b=>b.classList.contains('viewing'));
  inspection={form:index,list:$('roster').scrollTop,page:document.querySelector('.atlasWindow .body').scrollTop};
  const b=book[selected];
  sheet('inspect',b.names[2],b.dept+'　/　'+families[b.family]+'　/　拖动旋转，滚轮或双指缩放',
   '<div class="studio"><canvas id="viewer" tabindex="0" aria-label="旋转模型"></canvas>'+
   (selected<21?'<div class="artRef">'+art(selected)+'<small>图鉴原画 · 博士生形态</small></div>':'')+
   '</div><h3 id="formName"></h3><div class="levels">'+rows(b.names,(n,j)=>btn('form:'+j,'<small>'+degree(selected,j)+'</small>'+n))+'</div>','large showcase');
  previewForm(Math.max(0,index))
 }
 function profileFor(id,form){
  const box=document.querySelector('.profileArea');
  viewer?.hide();
  if(id===undefined){
   box.innerHTML='<div class="profile">调整筛选条件后选择一位同窗</div>';return
  }
  selected=id;
  box.innerHTML=family(id);
  const tabs=document.querySelectorAll('.atlasWindow .tabs button');
  tabs[0].dataset.do='book:'+id;
  tabs[1].dataset.do='chart:'+id;
  previewForm(form??(s.xp[id]<0?2:stage(lv(id))))
 }
 function pick(id){
  $('roster').querySelector('.chosen')?.classList.remove('chosen');
  $('roster').querySelector('[data-do="pick:'+id+'"]')?.classList.add('chosen');
  profileFor(id);
  if(innerWidth<=680)document.querySelector('.profileArea').scrollIntoView({block:'nearest'})
 }
 function populate(form){
  const {dept,family,status,role,query}=filters;
  const filtered=book.filter(b=>(dept===''||b.school===+dept)&&(family===''||b.family===+family)&&
   (status===''||(status==='3'?P.list(s,b.id).some(r=>P.looks(r).shiny):status==='2'?s.party.includes(b.id):(s.xp[b.id]>=0)===!!+status))&&
   (role===''||b.role===+role)&&(!query||[...b.names,b.dept,b.ult,b.talent[0],String(b.id+1).padStart(3,'0')].some(t=>t.includes(query))));
  const nextId=filtered.find(b=>b.id===selected)?.id??filtered[0]?.id;
  if(nextId!==selected||!$('viewer')||form!==undefined)profileFor(nextId,form);
  $('roster').innerHTML=rows(filtered,b=>{
   const i=b.id,o=s.xp[i]>=0;
   return btn('pick:'+i,img(i)+'<div><b>'+(P.list(s,i).some(r=>P.looks(r).shiny)?'✧ ':'')+b.names[2]+'</b><small>'+b.dept+' · '+(o?'Lv.'+lv(i):b.legend!=null?Y.owns(s,b.legend)?'可结契':'神兽':b.family?Ecology.rank(i):'系馆')+'</small></div>'+(s.party.includes(i)?'<em>'+(s.party.indexOf(i)+1)+'</em>':''),selected===i?'chosen':'')
  })||'<div class="empty">没有符合条件的同窗。'+btn('clear','清空筛选','link')+'</div>';
  $('shown').textContent=filtered.length+' 种'
 }
 function bookScreen(id=s.party[0],reset=true,restore){
  selected=id;
  if(reset)filters={dept:'',family:'',status:'',role:'',query:''};
  const prev=restore?.list??(!reset&&$('roster')?.scrollTop||0);
  const filter=(key,label,opts)=>'<select data-filter="'+key+'" aria-label="'+label+'"><option value="">'+label+'</option>'+
   rows(opts,(t,i)=>'<option value="'+i+'" '+(filters[key]===String(i)?'selected':'')+'>'+t+'</option>')+'</select>';
  const tabs='<div class="tabs">'+btn('book:'+id,'伙伴编队','on')+btn('chart:'+id,'克制速查')+btn('learn','选修课　'+s.credits+' 学分')+btn('habitats','野外寻踪')+btn('pairs','院系双打')+'</div>';
  const form='<div class="filters"><input id="query" placeholder="搜名字、院系、招式" aria-label="搜索图鉴" maxlength="18">'+
    filter('dept','院系',L.departments.map(b=>b.dept))+filter('family','生态',families)+filter('role','定位',roles)+filter('status','收集',['未招募','已招募','出战中','拥有异色'])+'</div>';
  sheet('book','同窗图鉴','已招募 '+count()+' / '+L.count+'　·　点选形态，拖动看模型',
   tabs+'<div class="collection"><div class="rosterSide">'+form+'<div class="rosterMeta"><span id="shown"></span><span>按最终形态列出</span>'+btn('clear','清空筛选')+'</div><div id="roster"></div></div><div class="profileArea"></div></div>','large atlasWindow');
  $('query').value=filters.query;
  $('query').oninput=e=>{filters.query=e.target.value.trim();populate()};
  document.querySelectorAll('[data-filter]').forEach(el=>el.onchange=()=>{filters[el.dataset.filter]=el.value;populate()});
  populate(restore?.form);$('roster').scrollTop=prev;
  if(reset&&$('roster').querySelector('.chosen')){
   const item=$('roster').querySelector('.chosen');
   const delta=item.getBoundingClientRect().top-$('roster').getBoundingClientRect().top;
   if(delta+item.offsetHeight>$('roster').clientHeight)$('roster').scrollTop=delta
  }
  if(restore)document.querySelector('.atlasWindow .body').scrollTop=restore.page
 }
 const lineupFor=cycle=>cycle.slice(0,3).map(school=>{
  const active=s.party.find(id=>L.department(id)===school);
  if(active!==undefined)return active;
  return book.filter(x=>x.school===school&&s.xp[x.id]>=0).sort((a,b)=>s.xp[b.id]-s.xp[a.id])[0]?.id
 });
 function chart(id){
  chartId=id;id=L.department(id);
  const opts=rows(L.departments,b=>'<option value="'+b.id+'" '+(id===b.id?'selected':'')+'>'+b.dept+' · '+b.names[2]+'</option>');
  const rel=rows(L.cycles,(a,i)=>{
   const j=a.slice(0,3).indexOf(id);if(j<0)return '';
   const target=a[(j+1)%3],weak=a[(j+2)%3];
   const ready=lineupFor(a).every(Number.isInteger);
   return '<div class="cycle"><small>'+['入门','进阶','挑战'][Math.floor(i/7)]+' · '+L.teams[i]+'</small>'+
    btn('team:'+i,L.teams[i]===L.synergy(s.party)?'已联携':ready?'一键编队':'还缺伙伴','assemble',!ready)+'<div>'+chip(id)+' → '+btn('chart:'+target,chip(target))+' → '+btn('chart:'+weak,chip(weak))+' → '+chip(id)+'</div><p>'+a[3+j]+'　·　'+a[3+(j+1)%3]+'　·　'+a[3+(j+2)%3]+'</p></div>'
  });
  sheet('chart','院系克制','21 个循环同时生效',
   '<div class="tabs">'+btn('book:'+chartId,'伙伴编队')+btn('chart:'+id,'克制速查','on')+btn('poster','查看原图')+'</div>'+
   '<select id="deptSelect" aria-label="查询院系">'+opts+'</select><p>顺箭头 ×2，逆箭头 ×0.5，其余 ×1。求真攻击航院无效。<br>凑齐一个循环出战，首次换人可抵消敌方行动，并为上场者补充 1 格灵感。</p>'+rel+
   '<p class="muted">雷系＝自动化　无系＝电子　贵系＝计算机　茶园＝叉院</p>')
 }
 function lessons(){
  sheet('learn','社团选修课','可用学分　'+s.credits,
   '<div class="tabs">'+btn('book','伙伴编队')+btn('chart:'+s.party[0],'克制速查')+btn('learn','选修课','on')+'</div><p>赢得对战或收集书签获得学分。每修一级，全队永久受益。</p>'+
   rows(L.perks,([t,d],i)=>{
    const p=s.perk[i],n=L.cost(p);
    return '<div class="lesson"><div><b>'+t+'　'+p+'/3</b><small>'+d+'</small></div>'+strong('buy:'+i,p===3?'已修满':'修读 · '+n+' 学分',s.credits<n||p===3)+'</div>'
   })+'<p>校园书签额外加成　体力 +'+s.leaves.length+'%</p>'+btn('leaves','去寻章 ›','link'))
 }
 function guide(){
  const first=L.first(s),third=({0:20,7:19,2:18})[s.starter],target=s.xp[first]<0?22:third;
  const school=next(),team=[s.starter,first,third];
  const n=team.find(i=>s.xp[i]<0);
  const tips=[
   ['从二校门开始，凑齐「'+L.synergy(team)+'」','先找'+book[first].dept+'，再去'+book[third].dept+'系馆。切磋赢了选位置，盖章递信。准确落印可多领 2 餐点。',n===undefined?'chart:'+first:target===22?'guideMeet':'warp:'+target,n===undefined],
   ['试试联携和院系克制','把'+team.map(i=>book[i].names[0]).join('、')+'放进队伍，首次换人免伤并加一格灵感。看对方下招，攒到 3 格灵感后用专属技，Lv.12 解锁。','chart:'+s.party[0],!!L.synergy(s.party)],
   ['野外留手，别打倒对方','按 R 选时段和地点，用有效的「留手」把对方体力压至 25% 以内，按 6 盖章就能招募。换时段免费。','habitats',s.xp.slice(21,L.ordinary).some(x=>x>=0)],
   ['与航院同窗一起飞','招到任意一只航院精灵即可自由飞行，候补也算。T 起降，WASD 前进，空格上升，C 下降，Shift 加速，P 航拍。降落时自动寻找附近空地。',CampusFlight.pilot(L,s)<0?'warp:1':'soar',CampusFlight.pilot(L,s)>=0],
   ['试试共享单车送信','V 寻车，选一站扫码骑行。跟随箭头到目标 12 米内即可送达，领 4–8 餐点。V 还车，传送和开战会结束骑行。','bike',s.deliveries>0],
   ['食堂刷卡恢复全员','按 F 到店，选菜后向右滑动或点击刷卡。桃李园的煎饼 4 点回满体力，豆浆增加开场灵感。点余额可查看收支规则、换卡面或买通票。','dine',false],
   ['收齐 21 枚院徽 · '+s.badges.length+'/21',school===21?'前往工字厅，准备终场答辩。':'推荐先去'+deptName(school)+'挑战系主任。用'+L.departments.filter(v=>factor(v.id,school)===2).map(v=>v.dept).join('、')+'伙伴能打出双倍伤害。','warp:'+school,school===21],
   ['冲到 Lv.25，挑战校长','最高等级 Lv.'+top(s)+'。集齐院徽并练足等级，去工字厅连续战胜三位搭档。校长战前先吃饱，带三位不同院系的同窗。',s.champ?'cup':L.unlocked(s)?'warp:21':'map',s.champ]
  ];
  sheet('guide','从入学到夺冠','游戏攻略　/　点任意一步前往',
   '<div class="journey">'+rows(tips,([t,d,a,done])=>btn(a,'<span><b>'+t+'</b><small>'+d+'</small></span>',done?'done':''))+'</div>'+btn('help','‹ 返回手册','link'))
 }
 function help(){
  const ops=[['light',dusk?'晚霞':'跟随时段'],['fog',mist?'青雾开':'青雾关'],['detail',quality==='high'?'精细画质':'流畅画质'],['fx',effects?'音效开':'音效关'],['sound',$('sound').ariaPressed==='true'?'环境声开':'环境声关']];
  sheet('help','联赛手册',s.champ?'清华园冠军　 /　自由探索中':'累计胜场　'+s.wins+'　 /　院徽　'+s.badges.length+' 枚',
   '<div class="tabs">'+strong('guide','攻略 · 从入学到夺冠　›')+btn('wallet','校园卡 · '+s.balance+' 餐点')+'</div>'+
   '<h3>第三人称漫游</h3><p>默认操控第一位有体力的伙伴，在图鉴里点「设为主角」也可操控候补。拖动环绕观察，滚轮或双指缩放，按空格让精灵起跳。选「独自漫游」切回第一人称。按 Y 就近参加实景活动，在其他地方按 Y 打开游园册。三组社团各 7 个实景挑战，可在游园册切换桌面玩法。在室内拖动环看，滚轮变焦，按 T 切换步行。按 Q 进入校园季，查收委托、玩 21 馆小游戏、跑东操接力或寻找彩蛋，按 G 分享便当。系主任会亮出战术，金框标记可用的反制招式。完成加试条件并获胜可摘星，7 星、21 星各解锁一款卡面。加试不影响院徽。</p>'+
   '<div class="tabs">'+btn('journey','荷塘来信')+btn('festival','百团游园')+btn('buddy:-1','操控首发',s.buddy===-1?'on':'')+btn('buddy:-2','独自漫游',s.buddy===-2?'on':'')+'</div>'+
   '<h3>探楼与留影</h3><p>M 打开校园地图，点道路就地落脚，点楼体可进楼。遇到门牌按 J，楼里按 T 自由走动。操场、C 楼和公寓旁按 Y 玩现场项目。地图里选「校园留影」，可以逐处打卡。漫游中随时按 P 进入取景，再按 P 拍照。照片可保存到设备。点地图里的「足迹」，完成 10 项和 30 项可解锁纪念卡面。</p>'+
   '<h3>四季传说</h3><p>点右上角天气或按 L，查预报、寻访当季来客、挑战四季神兽。收齐四件信物后从二校门进入地下秘境。试炼获胜后点「结契」，在星点进入金弧时落印三次。也可切换手动旋转，左右键调节。神兽可独立出战，Lv.5 觉醒，Lv.12 显现真身。B 图鉴可管理同种精灵的不同个体，异色只改变外观。</p>'+
   btn('almanac','打开四季历','secondary')+btn('pairs','院系双打　Z','secondary')+
   '<h3>01　遇见同窗</h3><p>拖动环顾，WASD 移动，Shift 跑步，空格跳跃，滚轮变焦。触屏用左侧摇杆。靠近精灵按 E 或点互动按钮。M 打开地图，R 查看野外寻踪，B 编队，Esc 返回。左上角可直达建议目标。</p>'+
   '<h3>02　组队切磋</h3><p>与系馆或迎新同窗切磋后，选择位置并在信笺上盖章，或只切磋不招募。按 R 查 122 种野外伙伴的课表。另有 4 种只在屋顶和水域出现，按 N 查看线索。用「留手」压低体力，剩余四分之一以内再递邀请函，必定入队。直接击倒只能获得切磋奖励。对方体力不高于一半时，前两次邀请失败后，第三封必定成功。招募后在图鉴安排三人队。收集同一生态群的三位伙伴，还能在寻踪里参加 15 级研习赛。全队共享经验，候补获七成。本科生在 Lv.5 进化为硕士生，Lv.12 超进化为博士生并解锁专属技。图鉴内可用学分修课。</p>'+
   '<p>普攻积攒灵感，休息减伤 78% 并回血。该同窗再出招一次才能继续休息，对面有三位队员时须出招两次。换人当回合减伤 50%。按图鉴克制速查中的循环组队，可触发联携，首次换人不受攻击。观察对方下招和克制倍率。战后保留体力，战败不扣分。按 F 选食堂，用游戏校园卡点餐恢复。体力耗尽不能参战，全队倒下或余额不足 2 餐点可领爱心套餐。研习赛使用临时队伍，不消耗体力和餐食加成。<br>'+roles.map((role,i)=>role+L.traits[i]).join('。')+'。不同物种还有各自的被动能力。</p>'+
   '<h3>校园能力</h3><p>户外按 K，或点左上角「能力」。每系招募一位即可解锁，候补也算。持续能力同一时间只启用一种，点名称旁的 × 关闭。外场加速与低重力不影响比赛。水边按 U 游泳，再按 U 上岸。数学系可按 X 朝前闪现。</p>'+btn('skills','✦ 查看 21 系能力','secondary')+
   '<h3>探索手记</h3><p>N 打开手记。21 系能力对应 23 枚印章。地面出现线索时按 I 或点下方按钮互动。飞上屋顶或游到水面标记，靠近按 E，留手后递邀请函。追踪只引路，最后一段要亲自完成。</p>'+btn('journal','探索手记　'+hunt.progress(s),'secondary')+
   '<h3>空中漫游</h3><p>招到航院伙伴即可起飞，候补也算。T 起降，空格升高，C 降低，Shift 加速，P 航拍。触屏按住升降键，拖动视角环看。降落会自动避开屋顶和水面，再按 T 可取消。</p>'+
   '<h3>03　系馆与校长</h3><p>每馆首次取胜获得一枚院徽。进阶系馆有两名对手。系馆内高等级伙伴暂时同步到主任等级加二。集齐 21 枚并有一位 Lv.25 伙伴，即可在工字厅挑战校长的三人队。</p>'+
   '<div class="options">'+rows(ops,([a,t])=>btn(a,t))+'</div><p>'+(volatile?'当前浏览器无法自动保存。':'对战结算、传送及编队时自动保存于本机。')+'更换设备前请导出存档。</p><div class="options">'+btn('export','导出存档')+btn('load','导入存档')+btn('reset','重新开局')+'</div><p class="muted">原创校园游戏。角色、赛事和系馆驻地均为虚构设定，与现实人物、学校规章无关。地图 © OpenStreetMap contributors。</p>')
 }
 function importSave(){
  const file=document.createElement('input');file.type='file';file.accept='.json,application/json';
  file.onchange=async()=>{
   try{
    const f=file.files[0];if(!f||f.size>262144)throw Error();
    const v=L.upgrade(JSON.parse(await f.text()));if(!v)throw Error();
    if(s&&!confirm('用导入的进度覆盖当前本机存档？'))return;
    photo=null;clearSkills();s=v;lunchReturn=undefined;watchElapsed=0;dismount();restorePlace();welcomeBack('已导入存档')
   }catch{textToast('无法读取这份存档，请选择本游戏导出的 JSON 文件。',4000)}
  };
  file.click()
 }
 function exportSave(){
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'}));
  a.download='清华园联赛-'+s.badges.length+'枚院徽.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2500)
 }
 const D=Canteen;
 let ride=null,dock=-1,bars,speed=0,steer=0,lastPedal=0;
 function wallet(){
  const choices=rows(D.skins,([label,price],i)=>{
   const owned=s.skins.includes(i);
   return btn('skin:'+i,'<i class="pass skin'+i+'">'+icon('gate')+'</i>'+label+'<small>'+(s.skin===i?'使用中':owned?'换用':price===null?['荷塘来信','集齐彩蛋','集齐游园印','7 颗加试星','21 颗加试星','10 项足迹','30 项足迹'][i-4]:price+' 餐点')+'</small>','',s.skin===i||!owned&&(price===null||s.balance<price))
  });
  sheet('wallet','我的校园卡','同窗联赛　/　虚拟餐点',
   '<div class="ledger">'+card()+'<div><h3>餐点怎么花？</h3><p>同窗切磋获胜 +3，系馆和联赛获胜 +6。准确盖章并签约另得 2 点。研习赛只奖励经验和学分。</p><p>每次骑行花 1 点，顺路送信赚 4–8 点。余额为零可以免费骑。已送达 '+s.deliveries+' 封。</p></div></div>'+
   (s.meal===-1?'':'<p>下场　'+D.active(s).name+' · '+D.active(s).text+'</p>')+
   '<div class="tabs">'+strong('dine','去食堂')+btn('bike',ride?'结束骑行':'找共享单车')+btn('skin:-1',s.ridePass?'✓ 骑行通票':'永久免车费 · 28 点','',s.ridePass||s.balance<28)+'</div>'+
   '<h3>纪念卡面</h3><p>解锁后可以随时换用。卡面只改变外观。</p><div class="skins">'+choices+'</div>','canteen')
 }
 function card(){
  return '<div class="pass skin'+s.skin+'">'+icon('gate')+'<strong>清华校园卡</strong><span>同窗联赛　 /　 虚拟卡</span><div><b>'+s.balance+'</b> 餐点</div></div>'
 }
 function stations(){
  const layout=bikes.layout;
  const near=Cycling.nearest(layout,px,pz);
  if(near!==-1)return scan(near);
  const stops=Cycling.sites(layout).map((id,i)=>({id,i,d:Cycling.dist(px,pz,layout[id])})).sort((a,b)=>a.d-b.d);
  sheet('stations','附近的共享单车','校园卡　·　余额 '+s.balance+' 餐点',
   '<p>选停车区前往，靠近车按 V 扫码。骑行按次计费，途中可以顺路送信。传送或开战会自动还车。</p><div class="cafes">'+
   rows(stops,({id,i,d})=>btn('dock:'+id,icon('cycle')+'<span>'+Cycling.routes[i][0]+'　<small>送信到'+field.stations[Cycling.destination(s,i)].label+'</small></span><strong>'+Math.ceil(d)+' m　›</strong>'))+'</div>')
 }
 function parkAt(id){
  const b=bikes.layout[id];
  if(!b||ride)return;
  let best;
  for(let j=0;j<24;j++){
   const theta=b.dir+Math.ceil(j/2)*(j%2?-1:1)*Math.PI/12;
   const x=b.x+2.75*Math.cos(theta),z=b.z+2.75*Math.sin(theta);
   if(freeGround(x,z)){best=[x,z];break}
  }
  best??=nearestClear(b.x,b.z,4.9);
  if(!best)return textToast('这个停车点有些拥挤，试试附近的车');
  land(...best,b.x,b.z,-.29);scan(id)
 }
 function ticket(id){
  // Decorative in-game marker. It encodes no URL or payment information.
  let path='';
  for(let x=0;x<21;x++)for(let y=0;y<21;y++){
   let on=((x*11+y*3+x*y+id**2)%13)<6;
   for(const [a,b] of [[3,3],[17,3],[3,17]]){
    const d=Math.max(Math.abs(x-a),Math.abs(y-b));if(d<5)on=d<2||d===3
   }
   if(on)path+='M'+x+' '+y+'h1v1h-1Z'
  }
  return '<div class="ticket"><svg viewBox="-2 -2 25 25" aria-hidden="true"><path d="'+path+'"/></svg></div>'
 }
 function scan(id){
  const b=bikes.layout[id],n=Cycling.zone(b);
  if(ride||Cycling.dist(px,pz,b)>5)return;
  dock=id;
  const line=Cycling.routes[n],fee=Cycling.fare(s);
  sheet('scan',line[0]+' · 共享单车','车号 THU–'+String(id+1).padStart(3,'0')+'　 /　余额 '+s.balance+' 餐点',
   '<div class="prize">'+ticket(id)+'<p>点击下方按钮模拟扫码，无需手机或摄像头。<br>顺路送信到「'+field.stations[Cycling.destination(s,n)].label+'」可赚餐点。</p>'+
   strong('unlock','扫码骑行　·　'+(fee?'1 餐点':s.ridePass?'通票免单':'零余额免单'))+
   '<small>WASD 骑行　Shift 加速　V 还车</small></div>','narrow')
 }
 function unlock(){
  if(panel!=='scan'||ride)return;
  const data=Cycling.start(s,bikes.layout,field.stations,dock,px,pz);
  if(!data)return;
  ride=data;bikes.borrow(dock);save();fx('pay');
  yaw=Math.atan2(ride.target.x-px,pz-ride.target.z);pitch=-.045;
  document.body.classList.add('riding');$('sprint').textContent='加速';
  explore();drawSoon(true);textToast('已解锁 · 跟随箭头送信可得 '+ride.reward+' 餐点')
 }
 function dismount(){
  if(!ride)return;
  ride=null;bars?.(false,0,0,0);speed=steer=0;bikes.borrow(-1);$('sprint').textContent='跑步';document.body.classList.remove('riding');
  drawSoon(true)
 }
 function pedal(m,dt,x){
  if(!ride)return;
  lastPedal=performance.now();speed=m/Math.max(.001,dt);steer=Math.max(-1,Math.min(1,x));
  if(Cycling.step(s,ride,px,pz,m)){
   save();fx('win');hud();textToast('已送达'+ride.target.label+'　餐点 +'+ride.reward,3200)
  }
 }
 function cycleFrame(t){
  if(!s)return;
  const handlebars=!!ride&&!avatar();
  if(handlebars&&!bars)bars=createHandlebars(T,eye);
  if(t*1000-lastPedal>90)speed=steer=0;
  bars?.(handlebars,speed,steer,t);
  if(paused)return;
  if(ride){
   const target=ride.target;
   $('bearing').style.transform='rotate('+(Math.atan2(target.x-px,pz-target.z)-yaw)+'rad)';
   $('range').textContent=ride.portable?'折叠单车':ride.delivered?'已送达　+'+ride.reward+' 餐点':target.label+' '+Math.ceil(Cycling.dist(px,pz,target))+' m';
   $('speed').textContent=Math.round(speed*3.6)+' km/h'
  }else{
   const near=Cycling.nearest(bikes.layout,px,pz)>=0;
   if($('bikeBtn').classList.contains('near')!==near){
    $('bikeBtn').classList.toggle('near',near);
    $('bikeLabel').textContent=near?'扫码骑车':'找单车'
   }
  }
 }

 const hpPct=id=>s.health[id]?Math.max(1,Math.round(s.health[id]/10))+'%':'休整中';
 let lunchReturn,table=0,order,packing=false;
 function openBox(){
  if(battle||!s.lunchbox)return textToast('付费点餐时可加 2 餐点外带一份便当');
  const n=D.hungry(s).length;
  sheet('box','一起吃便当','随身补给　/　1 份',
   '<div class="prize">'+plate(9)+partyHealth()+'<p>'+(n?'给 '+n+' 位在队伙伴各恢复 50% 体力。':'暂无受伤且能出战的队友，便当留在包里。')+'<br>保留餐食加成，倒下的伙伴需要去食堂。</p>'+
   strong('share','现在分享',!n)+btn('dine','去食堂','link')+'</div>','narrow')
 }
 function setBuddy(id){
  if(battle||!Number.isInteger(id)||id< -2||id>=0&&(!(s.xp[id]>=0)||!s.health[id]))return;
  delete s.guardian;s.buddy=id;focus=0;pitch=-.085;resize();save();
  if(panel==='help'||id<0)return help();
  explore();textToast(name(id,lv(id))+' · 已切换主角')
 }
 function partyHealth(){
  return '<div class="vitals">'+rows(s.party,id=>'<div>'+img(id)+'<span>'+name(id,lv(id))+'　<b>'+hpPct(id)+'</b>'+bar(s.health[id],1000,s.health[id]>260?'green':'red')+'</span></div>')+'</div>'
 }
 function dining(){
  const subtitle=D.fit(s)?'每场校园胜利获得 3–6 餐点':'队伍需要休整，七家食堂均可领免费餐';
  sheet('canteens','今天去哪儿吃？','校园卡　·　余额 '+s.balance+' 餐点',
   partyHealth()+(knows(4)?'<p>✦ 经管系团购生效 · 单价满 5 餐点自动减 1</p>':'')+'<p>'+subtitle+'。到店刷卡可为所有同窗恢复体力，候补也能一起吃。</p>'+
   (s.meal<0?'':'<p>下场加成　'+D.active(s).name+' · '+D.active(s).text+'</p>')+
   '<div class="cafes">'+rows(D.halls,(h,i)=>btn('lunch:'+i,'<b>'+h.label+'<small>'+h.special+'</small></b><span>'+D.dishes.filter(d=>d.hall===i).map(d=>d.name).join(' / ')+'</span>›'))+'</div><p>餐点只在联赛中使用，刷卡不会产生真实消费。</p>','canteen')
 }
 function visitCafe(i){
  if(!D.halls[i])return;
  const here=field.nearest();
  if(!(here?.i>=51))lunchReturn={x:px,z:pz,yaw,pitch,where:s.where,label:here?.label||currentPlace(px,pz)||'出发点'};
  warp(51+i);
  if(field.nearest()?.i===51+i)cafe(i)
 }
 function cafe(i,id,take=false){
  if(field.nearest()?.i!==51+i)return;
  table=i;s.where=51+i;delete s.landing;save();
  const menu=D.menu(s,i);
  if(id==null)id=D.aid(s)?11:menu.find(d=>d.price<=s.balance)?.id;
  const dish=menu.find(d=>d.id===id);
  const note=dish&&Object.keys(dish.buff).length&&s.meal>=0?'将替换「'+D.active(s).name+'」':'加成限下一场校园对战，不叠加';
  order=dish?.id;
  const canPack=!s.lunchbox&&dish?.price>0&&s.balance>=dish.price+D.boxPrice;
  packing=!!(canPack&&take);
  const extra=packing?D.boxPrice:0;
  const option=s.lunchbox?'已带便当 · 途中按 G 使用':!dish?.price?'付费菜可加购便当':!canPack?'便当需另付 '+D.boxPrice+' 点':(packing?'✓ 已加便当':'＋ 外带便当')+' · '+D.boxPrice+' 点';
  const list=rows(menu,d=>btn('dish:'+d.id,plate(d.id)+'<span><b>'+d.name+'</b><small>全体 +'+d.hp+'%　'+(Object.keys(d.buff).length?d.text:'含倒下的伙伴')+'</small></span><b>'+(d.listPrice>d.price?'<s>'+d.listPrice+'</s> ':'')+(d.price?d.price+' 点':'免费')+'</b>',dish===d?'sel':'',s.balance<d.price));
  sheet('cafe',D.halls[i].label+' · 点餐','校园食堂　/　'+D.halls[i].special,
    partyHealth()+'<div class="foodLayout"><div class="dishes">'+list+'</div><div class="cashier">'+
    card()+
    '<div class="cost">'+(dish?dish.name+(packing?'＋便当':'')+'　−'+(dish.price+extra)+' 点':'余额不足')+'</div>'+
    btn('swipe','<i>››</i><span>向右滑动或点击刷卡</span>','pay',!dish)+
    btn('pack',icon('box')+option,'pack'+(packing?' packed':''),!canPack)+
    '<small>便当为在队且未倒下的伙伴恢复 50% 体力<br>'+note+'</small></div></div>'+btn('dine','‹ 换一家食堂','link'),'canteen');
  const swipe=document.querySelector('.pay');
  if(!dish)return;
  let start;
  swipe.onpointerdown=e=>{if(e.isPrimary){swipe.setPointerCapture(e.pointerId);start=e.clientX}};
  swipe.onpointermove=e=>{
   if(start!==undefined&&e.isPrimary)swipe.style.setProperty('--dx',Math.max(0,Math.min(swipe.clientWidth-48,e.clientX-start))+'px')
  };
  swipe.onpointerup=e=>{
   if(start===undefined||!e.isPrimary)return;
   const dx=e.clientX-start;
   start=undefined;swipe.style.removeProperty('--dx');
   if(dx>=swipe.clientWidth*.57)pay();
   else if(Math.abs(dx)>8){
    swipe.onclick=event=>{event.stopPropagation();swipe.onclick=null};
    setTimeout(()=>{swipe.onclick=null},0)
   }
  };
  swipe.onpointercancel=()=>{start=undefined;swipe.style.removeProperty('--dx')}
 }
 function pay(){
  if(panel!=='cafe'||field.nearest()?.i!==51+table)return;
  const bill=D.buy(s,table,order,packing);
  if(!bill)return;
  const {dish:d,before}=bill;
  const stamp=hunt.event(4,{kind:'bill',dish:d.id,saving:d.listPrice-d.price});
  const changed=before.filter((v,i)=>s.health[i]>v).length;
  const revived=before.filter((v,i)=>!v&&s.health[i]).length;
  save();fx('pay');
  sheet('receipt','刷卡成功',D.halls[table].label+'　/　用餐小票',
    '<div class="receipt">'+plate(d.id)+'<h3>'+d.name+'</h3><p>'+(changed?changed+' 位同窗恢复体力':'伙伴们的体力已经全满')+(revived?'，其中 '+revived+' 位重新出战':'')+'</p>'+partyHealth()+
    (s.meal!==-1?'<p>下场对战　'+D.active(s).text+'</p>':'')+
    (bill.pack?'<b>便当已装好 · 途中按 G 分享</b>':'')+
    '<p>实付 '+bill.cost+' 餐点　 ·　余额 '+s.balance+' 餐点</p>'+
    (stamp?'<p>✦ '+stamp.q.ending+'　学分 +1　餐点 +2</p>':'')+
    (bill.stop?strong('journey','下一站 · 中央主楼'):'')+
    (lunchReturn!=null?strong('returnLunch','返回'+lunchReturn.label):strong('close','继续探索'))+
    btn('more','继续点餐','link')+'</div>','narrow')
 }
 let sealStart=0,seat=-1;
 const meter=()=>.5-.5*Math.cos((performance.now()-sealStart)*Math.PI/1350);
 function invitation(){
  const b=battle,id=b.id,student=b.mode==='student';
  const odds=student?100:L.inviteOdds(b);
  const hint=student?'切磋胜利，对方愿意加入你的队伍。':odds===100?'对方愿意加入你的队伍。':'基础成功率 '+odds+'% · 准确落印可提高至 '+Math.min(100,odds+12)+'%';
  seat=b.another?-1:s.party.length<3?s.party.length:-1;
  modal('seal','<section class="window narrow dispatch" tabindex="-1">'+caption('清 华 园　·　同 窗 信 笺')+
   img(id,'hero')+'<h2>'+L.enemy(b).name+'</h2><p>'+hint+'</p>'+
   (b.another?'<p>将收入个体名册，原伙伴继续出战。</p>':'<div class="seats">'+rows([0,1,2,-1],(i,j)=>btn('seat:'+i,['首发','二号','三号','候补'][j]+'<small>'+(i<0?'暂不出战':s.party[i]!==undefined?name(s.party[i],lv(s.party[i])):'空位')+'</small>',seat===i?'on':'',i>s.party.length))+'</div>'+
   '<small>选已有位置会把原伙伴移到候补</small>')+
   '<div class="sealRun"><i></i><b></b></div><small>'+(b.another?(student?'盖章后可在名册中切换出战个体':'在金色区域盖章，邀请成功率最多提高 12 个百分点'):'在金色区域盖章，首次签约额外领 2 餐点')+'</small>'+
   strong('stamp',student?'盖章并递出邀请函':'盖章递信　·　'+odds+'%')+
   btn('pass',student?'只切磋，暂不招募':'先不递信，继续对战','link')+'</section>');
  sealStart=performance.now();
  const needle=document.querySelector('.sealRun b');
  function tick(){
   if(panel!=='seal'||!needle.isConnected)return;
   needle.style.left=meter()*100+'%';requestAnimationFrame(tick)
  }
  tick()
 }
 function sendLetter(send){
  if(panel!=='seal')return;
  const b=battle;
  const shown=parseFloat(document.querySelector('.sealRun b').style.left)/100;
  const precise=matchMedia('(prefers-reduced-motion: reduce)').matches||Math.abs(.5-shown)<=.18;
  hideOverlay();
  if(b.mode==='student'){
   if(send)L.sign(s,b,seat,precise);
   if(!send)return finishBattle();
   busy=true;fx('win');
   $('impact').innerHTML='<span class="letter signed">✉</span>';
   setTimeout(finishBattle,650)
  }else if(send)act('invite',seat,precise)
 }
 function meet(){
  const p=field.nearest();
  if(!p&&!ride&&Cycling.nearest(bikes.layout,px,pz)>=0)return stations();
  if(!p){textToast('走近精灵或书签再互动 · 按 M 打开地图');return}
  const {id,i}=p;
  if(i>=51)return cafe(i-51);
  if(i>22&&i<30){
   if(s.leaves.includes(i-23))return;
   const [label,,,t,d]=field.pages[i-23];
   s.leaves.push(i-23);s.credits+=2;s.where=i;delete s.landing;field.mount(s);save();fx('win');
   sheet('found',t,'校园书签　'+s.leaves.length+' / 7　·　'+label,'<div class="prize"><strong>✦</strong><p>'+d+'</p><p>全队体力 +1%　·　学分 +2</p>'+strong('close','收进手册')+btn('leaves','其余书签','link')+'</div>','narrow');return
  }
  focusId=id;
  if(i>=0){s.where=i;delete s.landing}
  if(i===21){
   sheet('encounter','工字厅 · 校长','联赛终章　 /　最后的答辩','<div class="prize"><div class="lineup">'+rows([11,0,20],(n,j)=>'<div>'+img(n)+'<b>'+book[n].dept+' Lv.'+[25,26,28][j]+'</b></div>')+'</div><p>连续战胜校长的三位搭档，成为清华园冠军。</p><div class="requirements">院徽 '+s.badges.length+' / 21　　最高等级 '+top(s)+' / 25</div>'+
    strong('battle:final',s.champ?'再次挑战':L.unlocked(s)?'开始决战':'尚未解锁',!L.unlocked(s))+btn('gyms','查看系馆','link')+'</div>','narrow');return
  }
  const wild=i>=30,gym=i>=0&&i<21,lv0=wild?L.wildLevel(s,id):L.studentLevel(s);
  if(!D.fit(s)){
   if(!gym)return dining();
   return sheet('encounter',deptName(id),p.label,'<div class="prize"><p>伙伴们需要休整。可先玩本馆的游园挑战，无需体力。</p>'+strong('joinLab:'+id,eventAt(id)?.title||booth(id).title)+btn('dine','去食堂恢复','secondary')+'</div>','narrow')
  }
  const ally=s.party.find(j=>s.health[j]),x=factor(ally,id);
  const option=s.party.find(n=>s.health[n]&&factor(n,id)===2);
  const hint=(x===0?'求真对航院无效。':'首发 '+book[ally].dept+'　攻击 ×'+x+'　受击 ×'+factor(id,ally))+
   (option!==undefined&&x<2?'<br>换上'+name(option,lv(option))+'可打出双倍伤害。':x===0?'推荐找自动化同窗。':'');
  const greeting=book[id].greeting??[
   '比到最后才知道，谁的反馈更快。','纸飞机能飞多远？借一阵风试试！','等一下，这一步为什么显然？',
   '我还有一组隐藏样例。','这场切磋的回报率，我们各算一遍？','这是终稿，真的。文件名我都改好了。',
   '收到你的信号了，切换到对战频道。','茶还没凉，正好再下一盘。','稍等，我把左钳的螺母拧紧。',
   '这座桥的最后一根梁，等你来架。','认得万泉河的水声吗？听这一招！','我的模型在背上，欢迎绕场评图。',
   '荷叶上的水珠，能净化几次攻击？','护目镜戴好，反应要开始了！','猜猜我的角上长的是哪种叶子？',
   '绕一圈回来，我们可就换边了。','别眨眼，指针要越过正午了。','三相就位，准备起转。',
   '证据齐了，请你先陈述。','头条我想好了，就差一场精彩对决。','荷塘今夜月色正好，来对一句？'
  ][id];
  if(wild){
   const b=book[id],newcomer=s.xp[id]<0;
   sheet('encounter',name(id,lv0)+' · Lv.'+lv0,p.label+'　/　'+Ecology.rank(id)+' · '+b.dept,
    '<div class="prize encounter">'+img(id,'hero')+'<h3>'+b.talent[0]+' · '+roles[b.role]+'</h3><p>“'+greeting+'”<br>'+b.talent[1]+'<br>'+hint+'</p>'+
    (newcomer?'<div class="requirements">用「留手」后，体力 ≤25% 即可必定邀请。<br>击倒只能获得切磋奖励。</div>':'')+
    collection.info(id,i)+strong('battle:wild',newcomer?'开始邀请　›':'野外陪练　›')+btn('book:'+id,'查看图鉴','link')+btn('habitats','其他出没点','link')+'</div>','narrow');
   return
  }
  const lineup=gym?L.opposition(id).map(v=>book[v.id].dept+' · '+v.name).join(' → '):'';
  sheet('encounter',gym?deptName(id):book[id].dept+'同学',p.label||currentPlace(px,pz),
    '<div class="prize encounter'+(gym?' hallHome':'')+'">'+img(id,'hero')+'<h3>'+name(id,lv0)+'　Lv.'+lv0+'</h3><p>“'+greeting+'”<br>'+hint+'</p>'+
    (gym?btn('joinLab:'+id,'<span><small>百团游园　/　'+(s.stamps.includes(id)?'✓ 已盖章':'首胜 +1 学分　+2 餐点')+'</small><b>'+(eventAt(id)?'3D · '+eventAt(id).title:booth(id).title)+'</b></span>'+icon('trail'),'hallLab'):'')+
    collection.info(id,i<0?51:id)+strong('battle:student',s.xp[id]<0?'切磋后可递信　›':'同窗陪练　›')+
    (gym?btn('pairs:'+id,'双打挑战 · '+book[id].dept+'联队','secondary')+btn('battle:dean',(s.badges.includes(id)?'✓ 再战':'挑战')+'系主任　Lv.'+L.gymLevel(id),'secondary')+'<small>系主任阵容　'+lineup+'<br>等级上限 Lv.'+(L.gymLevel(id)+2)+'</small>':'')+
    (gym?'<div class="deanTip"><b>'+L.tactics[id].title+'</b>　'+L.tactics[id].tip+'<small>'+(s.honors.includes(id)?'★ 已获星':'☆ 选做加试')+'　'+L.honors.goals[id]+'</small></div>':'')+
    btn('book','调整首发','link')+'</div>','narrow')
 }
 function startBattle(mode,id,position,another=false,site){
  if(mode!=='trial'&&!D.fit(s))return dining();
  const b=L.duel(s,mode,id===undefined?(mode==='final'?21:focusId):id,trialParty,position);
  if(!b)return;
  if(['wild','student'].includes(mode)){
   site??=mode==='student'?(field.nearest()?.i===-1?51:b.id):field.nearest()?.i??s.where;
   if(!L.encounter(s,b,site,another))return textToast('这位同窗已在名册中')
  }
  annual.hide();hunt.hide();
  if(mode==='wild'&&position){
   b.secret=Expeditions.byId(b.id);
   if(Expeditions.done(s,b.secret)&&s.tracking===b.secret.key)delete s.tracking;
   returnToLand(b.secret)
  }
  if(mode==='wild'&&active===18)b.assured=true;
  powerFx?.hide();dismount();unmount();battle=b;pause(true);
  document.body.classList.add('battling');
  if(mode!=='student'&&mode!=='wild')document.body.classList.add('indoor');
  field.clear();drawSoon();
  $('fight').hidden=false;$('impact').innerHTML='';
  arena??=createArena(T,$('arena'));
  fightView(true)
 }
 function stats(v,round){
  const b=battle,foe=b.mode==='trial'?L.trialNames[b.id]:b.mode==='wild'?'野外相遇':b.mode==='cup'?L.teams[b.id]:b.mode==='student'?'同窗切磋':b.mode==='dean'?book[b.id].dept+'系主任':'校长决战';
  const card=(u,enemy)=>{
   const energy=rows([1,2,3,4],i=>'<i class="'+(u.energy>=i?'full':'')+'"></i>');
   return '<div class="health"><div>'+chip(u.id)+' <b>'+u.name+'</b> <small><span class="studyYear">'+degree(u.id,stage(u.lv))+' </span>Lv.'+u.lv+'</small></div>'+bar(u.hp,u.max,u.hp<=.26*u.max?'red':'green')+
    '<div><small>'+u.hp+' / '+u.max+(u.chilled?' · 寒霜':'')+(u.warded?' · 门盾':'')+'</small>'+(enemy?'<span>'+(v.fi+1)+' / '+b.foes.length+' 出战</span>':'<span class="orbs">灵感 '+energy+'</span>')+'</div></div>'
  };
  $('stats').innerHTML=card(v.a,false)+'<div class="vs"><small>'+foe+'</small><strong>第 '+round+' 回合</strong>'+(b.meal?'<small>'+b.meal.name+'</small>':'')+(b.mode==='dean'&&b.support.some(Boolean)&&b.cheer===undefined?btn('assist','✦ 应援','assist',busy):'')+btn('escape','撤退','',busy)+'</div>'+card(v.d,true)
 }
 function fightView(enter=false){
  const b=battle,a=L.player(b),d=L.enemy(b),mult=factor(a.id,d.id);
  if(enter)arena.show(a,d);
  stats(L.snapshot(b),b.round);
  const plan=L.plan(b),dean=b.mode==='dean';
  const actions=L.actions(b),moves=rows(actions.slice(0,4),([kind,title,cost,usable],i)=>{
   const p=dean&&usable?L.preview(b,kind):null;
   const estimate=p?'<span class="estimate">'+(kind==='guard'?'':'打 '+p.hit+'　')+'受 '+p.taken+'</span>':
    kind!=='guard'&&usable?'<span class="forecast"> · '+L.damage(a,d,kind,0)+' 伤害</span>':'';
   return btn('act:'+kind,'<kbd>'+(i+1)+'</kbd><span><b>'+title+'</b><small>'+cost+estimate+'</small></span>',kind+(usable&&plan?.counter===kind?' counter':''),!usable)
  });
  const odds=L.inviteOdds(b);
  const invites=!b.canInvite?'':'<div class="wildMoves">'+btn('act:spare','<kbd>5</kbd> 留手 · 不击倒','spare')+
   btn('act:invite','<kbd>6</kbd> '+(b.assured?'公约邀约':'递邀请函')+'　'+odds+'%','invite',!odds)+'</div>';
  const swaps=rows(b.allies,(v,j)=>j===b.ai?'':btn('swap:'+j,v.name+' '+v.hp+' HP · ×'+factor(v.id,d.id)+(dean&&v.hp?' · 受 '+L.preview(b,'swap',j).taken:''),'',!v.hp));
  const label=mult===0?'攻击无效 · 请换人':mult===2?'克制 ×2':mult===.5?'不利 ×0.5':'伤害 ×1';
  const nextMove=L.intent(b);
  $('moves').classList.toggle('catching',b.canInvite);
  const tactic=plan?'<span class="warning"><b>◆ '+plan.title+'</b>　'+plan.tip+'</span>':'';
  const goal=dean&&!s.honors.includes(b.id)?'<small class="extraGoal">☆ '+L.honors.goals[b.id]+'</small>':'';
  const reply=b.feedback?'<small class="reply">'+b.feedback+'</small>':'';
  $('moves').innerHTML='<div class="info'+(plan?' planned':'')+'" role="status">'+goal+reply+'<b>'+label+'</b><span>对方「'+L.skillName(d,a,nextMove)+'」'+(plan?' 最高 −'+plan.damage:' −'+L.damage(d,a,nextMove,1))+'</span>'+tactic+'</div>'+
   invites+'<div class="commands">'+moves+'</div><div class="swap">'+(swaps?'<span>'+(b.link?'✦ '+b.link+' · 免费换人':'换人')+'</span>'+swaps:'<small>'+(b.mode==='trial'?'研习赛不消耗体力':'战后按 F 去食堂恢复')+'</small>')+'</div>'
 }
 function showImpact(ev,round){
  if(ev.proc){
   const call=document.createElement('div');
   call.className='popNum passiveCue';call.textContent=ev.proc;
   $('impact').append(call);setTimeout(()=>call.remove(),1050)
  }
  const el=document.createElement('div');
  const heal=ev.kind==='guard';
  el.className='popNum '+(ev.side||heal?'left':'');
  if(ev.tactic)$('moves').firstElementChild.innerHTML='<b>战术</b><span>'+ev.tactic+'</span>';
  el.textContent=heal?'+'+ev.heal:!ev.hit?(ev.blocked&&ev.power?'完全格挡':ev.power?'留手':'无效'):(ev.blocked?'格挡 ':ev.factor===2?'克制 ':'')+'−'+ev.hit;
  for(const [amount,left] of [[heal?0:ev.heal,!ev.side],[ev.bloom,ev.side]]){
   if(!amount)continue;
   const extra=document.createElement('div');
   extra.className='popNum regen '+(left?'left':'');
   extra.textContent='+'+amount;$('impact').append(extra);
   setTimeout(()=>extra.remove(),900)
  }
  $('impact').append(el);setTimeout(()=>el.remove(),900);
  fx(ev.kind);stats(ev.after,round)
 }
 async function act(kind,slot,precise){
  if(busy||!battle||panel)return;
  const b=battle,round=b.round,fi=b.fi,ai=b.ai;
  if(kind==='invite'&&slot===undefined&&L.inviteOdds(b))return invitation();
  const events=L.turn(b,kind,slot,Math.random,precise);
  if(b.invited)L.sign(s,b,slot,precise);
  if(!events.length)return;
  busy=true;
  for(const button of $('moves').querySelectorAll('button'))button.disabled=true;
  for(const ev of events){
   if(ev.invitation){
    $('moves').firstElementChild.innerHTML='<b>递出邀请函</b><span>'+(ev.accepted?'对方接过了信！':'再切磋一回合吧！')+'</span>';
    const letter=document.createElement('span');
    letter.className='letter'+(ev.accepted?' signed':'');letter.textContent='✉';
    $('impact').append(letter);fx(ev.accepted?'win':'guard');
    await new Promise(r=>setTimeout(r,860));letter.remove();continue
   }
   if(ev.swap){if(ev.link)textToast(ev.link+' · 换人免伤，灵感 +1');arena.show(ev.after.a,ev.after.d);stats(ev.after,round);continue}
   const u=ev.side?ev.before.d:ev.before.a;
   $('moves').firstElementChild.innerHTML='<b>'+u.name+'</b><span>'+ev.name+'</span>';
   if(ev.kind==='ultimate'){
    const title=document.createElement('div');title.className='castName';title.textContent=ev.name;
    $('impact').append(title);fx('guard')
   }
   impact=()=>{impact=null;showImpact(ev,round)};
   await arena.play(ev.side,ev.kind,book[u.id].color,ev);impact?.();$('impact').querySelector('.castName')?.remove()
  }
  if(b.outcome){
   await new Promise(r=>setTimeout(r,420));
   if(b.mode==='student'&&b.outcome==='won'&&(s.xp[b.id]<0||b.another)){busy=false;invitation();return}
   finishBattle();return
  }
  busy=false;
  const changed=fi!==b.fi||(kind==='swap'?slot:ai)!==b.ai;
  if(changed)textToast((fi!==b.fi?'对方派出 ':'我方接替 ')+(fi!==b.fi?L.enemy(b):L.player(b)).name);
  fightView(changed)
 }
 function leave(){
  battle.outcome='retreated';L.settle(s,battle);save();
  field.mount(s);explore()
 }
 // Re-use the atlas renderer. Model and caption change together at the
 // brightest point. A replay never changes XP or grants another reward.
 function graduation(id,nextStage){
  const slot=$('degreeStage');
  if(!slot||!Number.isInteger(id)||!(nextStage===1||nextStage===2)||s.xp[id]<0||stage(lv(id))<nextStage)return;
  const b=book[id],verb=nextStage===1?'进化':'超进化';
  slot.style.setProperty('--school',b.color);
  slot.innerHTML='<div class="aura"><canvas id="ceremony" aria-label="拖动旋转查看升学形态"></canvas></div>'+
    '<small>'+b.dept+'　/　'+degree(id,nextStage-1)+'　→　'+degree(id,nextStage)+'</small>'+
    '<strong>'+(b.legend!=null?b.names[2]+' · '+(nextStage===1?'力量觉醒':'显现真身'):b.names[nextStage-1]+'　'+verb+'为　'+b.names[nextStage])+'</strong>';
  const canvas=$('ceremony');
  viewer??=createViewer(T);
  if(stillAir.matches){viewer.show(canvas,id,nextStage,P.describe(s,id));return}
  viewer.show(canvas,id,nextStage-1,P.describe(s,id));
  const reveal=()=>{
   if(!canvas.isConnected)return;
   viewer.show(canvas,id,nextStage,P.describe(s,id));
   canvas.className='emerge';fx('skill')
  };
  canvas.addEventListener('animationend',reveal,{once:true})
 }
 function finishBattle(){
  const b=battle,before=s.clock,dept=L.department(b.id),locked=!knows(dept),result=L.settle(s,b);
  const trace=result&&b.secret?hunt.event(b.secret.key,{kind:'won',id:b.id}):
   result&&b.mode==='wild'&&b.assured&&(result.recruit&&b.trust>0||!b.canInvite)?hunt.event(18,{kind:'won',law:true}):null;
  save();
  const missed=b.canInvite&&!b.invited;
  const title=!result?'下次再战':result.individual&&!result.recruit?'新个体加入':result.stamp?'获得研习印章':result.champ?'清华园冠军':b.mode==='cup'?(result.best?'刷新最佳纪录':'邀请赛胜利'):result.badge?book[b.id].dept+'院徽':result.recruit?'新同窗加入':'切磋胜利';
  const opponent=b.mode==='trial'?L.trialNames[b.id]:b.mode==='cup'?L.teams[b.id]:b.mode==='final'?'工字厅 · 校长':book[b.id].dept+(b.mode==='dean'?'系主任':'同学');
  let msg='';
  if(result){
   fx('win');
   const {recruit,badge,champ,ups,evolves,gain,credits}=result;
   const i=recruit?b.id:ups[0]??b.allies[0].id;
   msg=(evolves.length?'<div id="degreeStage"></div>':'')+
    (champ?'<div class="trophy">♛</div>':evolves.length&&!recruit?'':img(i,'hero'))+
   (champ?'<h3>工字厅终战告捷</h3><p>21 枚院徽，'+count()+' 位同窗，'+s.wins+' 场胜利。<br>园子还在，随时回来重逢。</p>':
    recruit?'<h3>'+name(i,lv(i))+' · '+degrees[stage(lv(i))]+' · Lv.'+lv(i)+'</h3><p>已加入'+(s.party.includes(i)?'出战队伍':'候补，可在图鉴中编队')+'</p>':
    badge?'<p>已获得 '+s.badges.length+' / 21 枚院徽</p>':'')+
    '<div class="requirements">出战经验 +'+gain+'　·　学分 +'+credits+(result.allowance?'　·　餐点 +'+result.allowance:'')+'</div>'+
    (ups.length?'<p>'+rows(ups,j=>name(j,lv(j))+' ↑'+lv(j)+'　')+'</p>':'')+
    rows(evolves,j=>btn('graduate:'+j+':'+stage(lv(j)),'▷ '+book[j].dept+' · '+degree(j,stage(lv(j)))+' · '+name(j,lv(j))+(stage(lv(j))===2?' · 解锁'+book[j].ult:''),'evo admission'))
  }else{
   const target=L.enemy(b).id,helpful=L.departments.filter(v=>factor(v.id,target)===2).map(v=>v.dept);
   msg='<p>试着让'+helpful.join('、')+'伙伴对付'+book[target].dept+'。<br>对手进攻前可用休息回血，减免 78% 伤害。</p><p>'+(b.mode==='trial'?'研习赛不影响体力。':'去食堂刷卡用餐，倒下的同窗也能恢复。')+'</p>'
  }
  if(result?.individual){
   const v=P.describe(s,b.id,b.candidate);
   msg+='<div class="evo">'+(v.shiny?'✧ 异色 · ':'')+v.nature+' · '+v.talent+'　已收入名册</div>'+btn('album:'+b.id,'查看个体名册','secondary')
  }
  const needs=b.mode!=='trial'&&s.party.some(i=>s.health[i]<1000);
  if(trace)msg+='<div class="evo">✦ '+trace.q.title+'　·　'+hunt.progress(s)+'<br>'+trace.q.ending+'<br>学分 +1　餐点 +2</div>';
  if(needs)msg+=partyHealth();
  if(result?.recruit&&locked)msg+=btn('power:'+dept,'✦ 已解锁 · '+skills.list[dept].title+'　›','evo admission');
  if(result?.recruit)msg+=btn('buddy:'+b.id,icon('walk')+'用'+name(b.id,lv(b.id))+'漫游','secondary');
  if(result?.honor)msg+='<div class="evo">★ 加试成功　'+L.honors.goals[b.id]+'<br>加试星 '+s.honors.length+' / 21'+([7,21].includes(s.honors.length)?' · 新卡面已解锁':'')+'</div>';
  if(result?.letter)msg+='<div class="evo">✦ 委托完成 · 获得「月下回信」卡面</div>'+strong('journey','拆开荷塘的回信');
  if(needs&&s.lunchbox&&D.hungry(s).length)msg+=btn('box',icon('box')+'分享便当 · 恢复 50%','secondary');
  const quick=D.aid(s)?'爱心套餐 · 免费':s.balance>=4?'煎饼 · 4 餐点':'豆浆 · 2 餐点';
  const options=(!D.fit(s)&&b.mode!=='trial'?'':!result||missed?b.secret?strong('depart:'+b.secret.key,'重新前往秘遇起点'):strong('retry','再试一次'):strong('close','继续探索'))+
   (needs?btn('lunch:1','去桃李园　'+quick,D.fit(s)?'secondary':'primary')+btn('dine','其他食堂 · 余额 '+s.balance+' 餐点','link'):'');
  if(s.clock!==before)watchElapsed=0;
  if(result&&missed)msg+='<p>这次没能邀请。再试试「留手」，留住最后一点体力。</p>';
  if(result?.stamp)msg+='<p>✦ '+L.trialNames[b.id]+'　·　研习印章 '+s.trials.length+' / 7</p>';
  if(result&&b.mode==='cup')msg+='<p>最佳 '+s.records[b.id]+' 回合　·　已胜 '+s.records.filter(Boolean).length+' / 21 支队伍</p>';
  if(result?.champ)msg+='<p>已解锁冠军邀请赛，21 支联队等你挑战。</p>';
  if(result?.recruit&&L.department(b.id)===1)msg+='<div class="evo">自由飞行已解锁　·　回到校园按 T 起飞</div>';
  if(result?.recruit&&L.synergy(s.party))msg+='<p>✦ '+L.synergy(s.party)+' · 每战首次换人免伤，灵感 +1</p>';
  const home=result&&b.mode==='student'&&s.where===b.id&&
    Math.hypot(px-field.locs[b.id].x,pz-field.locs[b.id].z)<8.5;
  let action='';
  if(home){
   const suggested=next();
   if(L.gymLevel(b.id)<=top(s)+2)action=btn('again','挑战本馆系主任 · Lv.'+L.gymLevel(b.id),'secondary');
   else if(suggested<21&&L.gymLevel(suggested)<=top(s)+2)
    action=btn('warp:'+suggested,'前往'+deptName(suggested)+' · Lv.'+L.gymLevel(suggested),'secondary')
  }
  unmount();field.mount(s);drawSoon();
  sheet('result',title,opponent+'　·　'+(b.round-1)+' 回合','<div class="prize">'+msg+options+action+(b.mode==='trial'?btn('trials','研习赛','secondary'):'')+(b.mode==='cup'||result?.champ?btn('cup','冠军邀请赛','secondary'):'')+btn('book','伙伴编队','link')+btn('map','院系地图','link')+'</div>','narrow');
  if(result?.evolves.length){
   const id=result.evolves.find(x=>s.party.includes(x))??result.evolves[0];
   graduation(id,stage(lv(id)))
  }
  retryInfo=[b.mode,b.id,null,b.another,b.candidate?.site]
 }
 let retryInfo;
 function close(){
  if(panel==='pairs')return pairs().close();
  if(panel==='pact')pact.stop();
  if(panel==='album'||panel==='farewell')return collection.close();
  if(panel==='temple')annual.leaveRoom();
  if(panel==='print')return command('reshoot');
  if(panel==='welcome'||panel==='seal')return;
  if(panel==='tripResult')tripPhotos=[];
  if(panel==='demo'){unmount();reel=null;return returnTo()}
  if(panel==='alumni')return bookScreen(selected,false);
  if(panel==='inspect')return bookScreen(selected,false,inspection);
  if(panel==='draft')return trials();
  if(panel==='poster')return chart(chartId);
  if(panel==='reset')return help();
  if(panel==='retreat'||panel==='assist'){hideOverlay();return}
  explore()
 }
 function command(a){
  const [op,t,j]=a.split(':'),n=Number(t);
  if(swim&&!postcard&&!['water','picture','rareMeet','rareFight','rareMore','touchOmen','close'].includes(op)){
   if(op==='map')textToast('按 U 或点上岸后可以打开地图');return
  }
  if(sky&&!postcard&&!['soar','picture','rareMeet','rareFight','rareMore','touchOmen','close'].includes(op)){
   if(op==='map')textToast('飞行中按 T 或点降落，着陆后可以打开地图');return
  }
  if(panel==='tripResult'&&op!=='birdPhoto')tripPhotos=[];
  if(trailGame&&!['trailAction','endTrail'].includes(op))return;
  if(outing||busy||run&&op!=='stopRun'||finder&&!['snap','automatic','quitLens'].includes(op))return;
  if(!['fx','act','pactStamp'].includes(op))fx('click');
  if(op.startsWith('pair'))return pairs().command(a);
  if(op.startsWith('pact')){
   const rosterId=pact.command(op,n,panel);
   if(rosterId!=null){bookScreen(rosterId);textToast(name(rosterId,lv(rosterId))+' · 已编入队伍')}
   return
  }
  switch(op){
   case 'almanac':case 'legend':case 'forecast':case 'skipYear':case 'seek':case 'followYear':
   case 'forgetYear':case 'touchOmen':case 'visitor':case 'rune':case 'keeper':
    annual.command(op,n,j,panel);break;
   case 'album':case 'copy':case 'adopt':case 'releaseCopy':case 'releaseYes':
    collection.command(op,n,panel);break;
   case 'inviteMore':if(panel==='encounter')startBattle(focusId<21?'student':'wild',focusId,null,true);break;
   case 'rareMore':if(panel==='rare')hunt.contact(n,true);break;
   case 'journal':hunt.page(t==null?undefined:n);break;
   case 'clue':hunt.detail(n);break;
   case 'depart':annual.stop();hunt.track(n,true);break;
   case 'pinTrace':annual.stop();hunt.track(n);break;
   case 'unpin':hunt.unpin();break;
   case 'useTrace':annual.stop();hunt.action(n);break;
   case 'traceInteract':hunt.interact();break;
   case 'rareMeet':hunt.contact();break;
   case 'rareFight':if(panel==='rare')hunt.contact(n);break;
   case 'answer':answerProof(n);break;
   case 'skills':skillsPage(t==null?undefined:n);break;
   case 'power':skill(n,j);break;
   case 'disableSkill':stopPower();explore();break;
   case 'water':water(n);break;
   case 'soar':soar();break;
   case 'demo':preview(n);break;
   case 'prevSkill':preview((reel.id+L.count-1)%L.count);break;
   case 'nextSkill':preview((reel.id+1)%L.count);break;
   case 'replay':reel.ms=0;hold(false);break;
   case 'freeze':hold(!reel.paused);break;
   case 'slow':reel.slow=!reel.slow;document.querySelector('[data-do="slow"]').textContent=reel.slow?'½ 速':'原速';break;
   case 'wallet':wallet();break;
   case 'journey':journey();break;
   case 'festival':festival();break;
   case 'travel':startTrip(n);break;
   case 'deanDoor':warp(n);meet();break;
   case 'nearby':{
    const event=atActivity();
    if(event&&typeof event.id==='string')return activity(event.id);
    if(event)startTrip(event.id);else festival();
    break
   }
   case 'birdPhoto':if(tripPhotos[n]){
    const a=document.createElement('a');a.href=tripPhotos[n].url;a.download='清华园-'+tripPhotos[n].species+'.jpg';a.click()
   }break;
   case 'tourMode':tableMode=!!n;festival();break;
   case 'house':festival(n);break;
   case 'visitLab':enterLab(n,true,false,true);break;
   case 'joinLab':enterLab(n);break;
   case 'newLab':enterLab(game.id,false,false,true);break;
   case 'resetLab':enterLab(game.id,false,true,true);break;
   case 'lab':playLab(t);break;
   case 'sports':sports();break;
   case 'relay':startRelay();break;
   case 'stopRun':stopRelay();break;
   case 'secrets':secrets();break;
   case 'secret':stopAt(season.clues[n][0]);textToast('满足线索后，按 Q 打开「园中彩蛋」');break;
   case 'assist':assistMenu();break;
   case 'cheer':
    if(panel==='assist'&&season.assist(battle,n)){close();fx('win');fightView()}
    break;
   case 'step':journeyStep();break;
   case 'courier':if(s.story===1&&!ride)parkAt(Cycling.sites(bikes.layout)[0]);break;
   case 'snap':shoot();break;
   case 'automatic':if(finder)finder.auto=true;break;
   case 'quitLens':if(finder){endFinder();explore()}break;
   case 'souvenir':if(photo){const a=document.createElement('a');a.href=photo;a.download='近春园-荷塘月鲤.jpg';a.click()}break;
   case 'moonDuel':if(s.story===4){stopAt(50);focusId=20;startBattle('student')}break;
   case 'skin':if(panel==='wallet'&&D.purchase(s,n)){save();wallet();fx('pay')}break;
   case 'bike':if(ride){dismount();explore();textToast('已还车')}else stations();break;
   case 'dock':parkAt(n);break;
   case 'unlock':unlock();break;
   case 'dine':dining();break;
   case 'lunch':visitCafe(n);break;
   case 'dish':cafe(table,n,packing);break;
   case 'pack':if(panel==='cafe')cafe(table,order,!packing);break;
   case 'box':openBox();break;
   case 'share':if(panel==='box'&&D.unpack(s)){save();explore();fx('pay');textToast('已分享便当 · 未倒下的在队伙伴恢复至多 50% 体力')}break;
   case 'buddy':setBuddy(n);break;
   case 'more':cafe(table);break;
   case 'swipe':pay();break;
   case 'returnLunch':if(lunchReturn){
    const r=lunchReturn;lunchReturn=undefined;s.where=r.where;
    go(r.x,r.z,r.x+Math.sin(r.yaw),r.z-Math.cos(r.yaw),r.pitch)
   }break;
   case 'seat':seat=n;document.querySelectorAll('.seats button').forEach(v=>v.classList.toggle('on',v.dataset.do===a));break;
   case 'stamp':sendLetter(true);break;
   case 'pass':sendLetter(false);break;
   case 'starter':welcome(n);break;
   case 'choose':choose(n);break;
   case 'map':mapScreen();break;
   case 'gyms':mapScreen('gyms');break;
   case 'passport':guidebook().passport();mapScreen();break;
   case 'enterDoor':visitBuilding(guidebook().doors.near(px,pz));break;
   case 'room':visitBuilding(guidebook().doors.places[n],true);break;
   case 'approach':if(outside(guidebook().doors.places[n]))explore();break;
   case 'activity':activity(t);break;
   case 'viewTrail':{
    const p=guidebook().trails.find(v=>v.id===t);go(p.x,p.z,p.tx,p.tz);break
   }
   case 'sight':picture(n);break;
   case 'picture':picture();break;
   case 'capture':if(postcard){postcard.shutter=true;drawSoon()}break;
   case 'photoExit':endPicture();break;
   case 'mapPhoto':endPicture();mapScreen();break;
   case 'nextPhoto':{
    const i=postcard.i;endPicture();picture((i+1)%photoSites().length);break
   }
   case 'resetPhoto':focus=0;pitch=0;resize();break;
   case 'reshoot':hideOverlay();pause(false);break;
   case 'lightPhoto':dusk=!dusk;document.querySelector('[data-do=lightPhoto]').textContent=dusk?'跟随时段':'晚霞';drawSoon(true);break;
   case 'beginTrail':activity(t,true);break;
   case 'trailAction':if(trailGame)trailGame.action=true;break;
   case 'endTrail':if(trailGame)endTrail();break;
   case 'cup':invitational();break;
   case 'challenge':startBattle('cup',n);break;
   case 'leaves':mapScreen('leaves');break;
   case 'plan':document.querySelector('.route').classList.toggle('mapOnly');break;
   case 'focus':mapScreen('gyms',n);document.querySelector('.route').classList.add('mapOnly');break;
   case 'close':close();break;
   case 'guideMeet':
    dismount();field.freshStart();s.landing=[px,pz,yaw];save();explore();drawSoon(true);textToast('走近同窗按 E 切磋');break;
   case 'warp':warp(n);break;
   case 'meet':meet();break;
   case 'trials':trials();break;
   case 'draft':draft(n,j===undefined?undefined:+j);break;
   case 'testMatch':startBattle('trial',trialIndex);break;
   case 'browse':filters={dept:'',family:t,status:'0',role:'',query:''};
    bookScreen(book.find(b=>b.family===n&&s.xp[b.id]<0)?.id??n*21,false);break;
   case 'inspect':inspect();break;
   case 'habitats':schedule();break;
   case 'time':schedule(n);break;
   case 'later':advance();schedule();break;
   case 'visit':if(+j)advance(+j);warp(n+30);break;
   case 'track':trail(n);break;
   case 'school':filters.dept=String(n);filters.status=filters.family=filters.query=filters.role='';bookScreen(n,false);break;
   case 'clear':bookScreen(selected);break;
   case 'pick':pick(n);break;
   case 'book':bookScreen(t?n:undefined);break;
   case 'form':previewForm(n);break;
   case 'graduate':
    if(panel!=='result'){
     sheet('alumni',book[n].legend!=null?'神兽 · '+degree(n,+j):+j===2?'博士生 · 超进化':'硕士生 · 进化',book[n].legend!=null?'清华园　/　契约回顾':'清华园　/　升学回顾',
      '<div id="degreeStage"></div><div class="degreeReplay">'+btn(a,'▷ 再看一次')+btn('book:'+n,'返回图鉴')+'</div>','narrow')
    }
    graduation(n,+j);$('degreeStage')?.scrollIntoView({block:'nearest'});break;
   case 'team':{
    const team=lineupFor(L.cycles[n]);
    if(team.every(i=>s.xp[i]>=0)){s.party=team;save();bookScreen(team[0]);textToast('队伍联携 · '+L.teams[n])}
    break
   }
   case 'slot':{
    const page=document.querySelector('.atlasWindow .body').scrollTop,list=$('roster').scrollTop;
    L.lineUp(s,n,+j);save();bookScreen(n,false,{list,page});
    textToast(name(n,lv(n))+' · 已设为'+['首发','二号','三号'][+j],1600);break
   }
   case 'chart':chart(n);break;
   case 'poster':sheet('poster','院系克制循环图','原图 · 可滚动查看','<div class="poster"><img src="art/cycles.png" alt="院系克制循环图"></div>','large');break;
   case 'learn':lessons();break;
   case 'buy':if(L.learn(s,n)){save();lessons();textToast('已修读'+L.perks[n][0])}break;
   case 'battle':startBattle(t);break;
   case 'retry':startBattle(...retryInfo);break;
   case 'again':startBattle('dean',retryInfo[1]);break;
   case 'act':act(t);break;
   case 'swap':act('swap',n);break;
   case 'escape':sheet('retreat','撤出对战？','对战暂停','<p>撤退不会扣除学分。校园对战出招后会保留体力变化，并消耗本场餐食加成。</p><div class="tabs">'+strong('close','继续对战')+btn('leave','撤退')+'</div>','narrow');break;
   case 'leave':leave();break;
   case 'guide':guide();break;
   case 'help':help();break;
   case 'detail':setQuality(quality==='high'?'low':'high');help();break;
   case 'light':dusk=!dusk;drawSoon(true);help();break;
   case 'fog':mist=!mist;drawSoon(true);help();break;
   case 'fx':effects=!effects;help();break;
   case 'sound':Promise.resolve(soundscape.toggle()).then(()=>{if(panel==='help')help()});break;
   case 'export':exportSave();break;
   case 'load':importSave();break;
   case 'reset':sheet('reset','重新报到？','本机进度','<p>重新开局会覆盖当前自动存档。建议先导出备份。</p><div class="tabs">'+strong('export','先导出')+btn('fresh','清空并重新开始')+'</div>','narrow');break;
   case 'fresh':
    try{localStorage.setItem(KEY,'null')}catch{}
    dismount();clearSkills();s=null;field.clear();land(...starts[6],innerWidth<680?-.12:.025);welcome();break
  }
 }
 function input(e){
  const k=e.code;
  if(panel==='pairs')return pairs().input(e);
  if(panel==='pact'&&['ArrowLeft','ArrowRight','Space','KeyE'].includes(k)){
   e.preventDefault();
   if(!e.repeat)command(k==='ArrowLeft'?'pactStep:-1':k==='ArrowRight'?'pactStep:1':'pactStamp');
   return true
  }
  if(outing){outing.keyboard(e);return true}
  if(postcard){
   if(!e.repeat&&k==='Escape')command(panel?'reshoot':'photoExit');
   if(!panel&&(k==='KeyP'||k==='Space')){
    e.preventDefault();if(!e.repeat)command('capture')
   }
   return true
  }
  if(k==='KeyE'&&!panel&&!battle&&!finder&&!run&&!trailGame&&!e.repeat&&annual.interact()){e.preventDefault();return true}
  if((swim||sky)&&panel==='rare'){if(k==='Escape'&&!e.repeat)close();return true}
  if((swim||sky)&&k==='KeyE'){e.preventDefault();if(!e.repeat)hunt.contact();return true}
  if(swim){
   if(['KeyU','Escape','KeyP','KeyM'].includes(k)){
    e.preventDefault();if(!e.repeat)command(k==='KeyP'?'picture':k==='KeyM'?'map':'water');return true
   }
   return !/^(Key[WASD]|Arrow(Up|Down|Left|Right)|Shift(Left|Right))$/.test(k)
  }
  if(sky){
   if(k==='Space'||k==='KeyC'){e.preventDefault();key[k]=true;drawSoon();return true}
   if(['KeyT','Escape','KeyP','KeyM'].includes(k)){
    e.preventDefault();if(!e.repeat)command(k==='KeyP'?'picture':k==='KeyM'?'map':'soar');return true
   }
   return !/^(Key[WASD]|Arrow(Up|Down|Left|Right)|Shift(Left|Right))$/.test(k)
  }
  if(trailGame){
   if(!e.repeat&&k==='Escape')endTrail();
   else if(!e.repeat&&k==='KeyE')trailGame.action=true;
   return !/^(Key[WASD]|Arrow(Up|Down|Left|Right)|Shift(Left|Right)|Space)$/.test(k)
  }
  if(run){
   if(k==='Escape'&&!e.repeat)stopRelay();
   return !/^(Key[WASD]|Arrow(Up|Down|Left|Right)|Shift(Left|Right)|Space)$/.test(k)
  }
  if(finder){
   if(k==='Escape'||k==='KeyQ'||k==='Space'){
    e.preventDefault();if(!e.repeat)command(k==='Escape'?'quitLens':'snap')
   }
   return true
  }
  if(panel==='seal'&&k==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)sendLetter(true);return true}
  if(k==='Escape'&&!e.repeat){
   if(panel)close();else if(battle)command('escape');else command('help');
   return true
  }
  if(battle&&!panel&&/^Digit[1-6]$/.test(k)){
   e.preventDefault();const action=L.actions(battle)[+k.at(-1)-1];if(!e.repeat&&action?.[3])act(action[0]);return true
  }
  if(k==='KeyL'&&['legend','almanac','forecast'].includes(panel)){if(!e.repeat)close();return true}
  if(k==='KeyN'&&['journal','clue'].includes(panel)){if(!e.repeat)close();return true}
  if(k==='KeyK'&&(panel==='skills'||panel==='skill')){if(!e.repeat)close();return true}
  if(panel||battle)return true;
  const c={KeyL:'almanac',KeyZ:'pairs',KeyI:'traceInteract',KeyN:'journal',KeyK:'skills',KeyU:'water',KeyX:'power:15',KeyT:'soar',KeyP:'picture',KeyJ:'enterDoor',KeyE:'meet',KeyY:'nearby',KeyG:'box',KeyQ:'journey',KeyV:'bike',KeyF:'dine',KeyB:'book',KeyM:'map',KeyH:'help',KeyR:'habitats'}[k];
  if(c){e.preventDefault();if(!e.repeat)command(c);return true}
  return false
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-do]');
  if(b&&!b.disabled)command(b.dataset.do);
  else if(e.target===$('overlay'))close()
 });
 document.addEventListener('change',e=>{if(e.target.id==='deptSelect')chart(+e.target.value)});
 function renderHall(){
  if(outing?.renderRoom){outing.renderRoom(renderer);afterRender();return true}
  if(!battle||battle.mode==='student'||battle.mode==='wild')return false;
  halls??=createHalls(T);halls.render(renderer,battle.mode==='cup'?L.cycles[battle.id][0]:battle.id,W,H);return true
 }
 function avatar(){return (!!sky||!!swim)&&!postcard||!!s&&!postcard&&!battle&&!finder&&!outing&&(run?.runner??L.buddy(s))>=0}
 return {boot,input,avatar,weatherFrame,weatherRelit:()=>weatherFx?.relit(),swim:()=>swim,swimStep,power,portable:()=>!!ride?.portable,clearAir:()=>clearAir,route:()=>annual?.route()??hunt?.route()??target,sky:()=>sky,skyStep,leap(){if(trailGame)trailGame.jump=true},onTrail:()=>!!trailGame,renderHall,pedal,runStep,fieldRound,onTrip:()=>!!outing,playingTrip:()=>outing?.playing(),racing:()=>!!run||!!trailGame,runner:()=>run?.runner,riding:()=>!!ride,finder:()=>!!finder||!!postcard,postcard:()=>!!postcard,afterRender,
  walked(m,dt){if(!run&&!trailGame&&!finder&&!postcard&&!battle&&!outing)hunt.walked(m,dt)},
  frame(t){
   field?.frame(t,annual?.route());powerFrame(t);
   if(s&&(!paused||postcard)&&!outing&&!run&&!trailGame&&!finder&&!battle){
    if(annual.frame(t,!!postcard,s.tracking==null))hunt.hide();
    else if(postcard)hunt.photograph(t);else hunt.frame(t)
   }else{annual.hide();hunt.hide()}
   if(sky||swim){localActivity(t);return}if(run)track(run,t);else if(!trailGame&&!postcard)cycleFrame(t);
   localActivity(t);
   if(s){
    moon??=createMoonPond(T,scene,field.stations);
    const moment=finder?.locked??t;
    moving=moon(finder?1:s.story,moment)||moving;
    if(finder)updateLens(moment)
   }else if(moon)moving=moon(-1,t)
  },animating:()=>!!annual?.active()||!!weatherFx?.animating()||!!hunt?.selection()||!!swim||!!until||[0,5,6,16,17,20].includes(active)||!!run||!!ride||moving||!!finder||field?.animating()}
})();
