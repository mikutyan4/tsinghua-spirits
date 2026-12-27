'use strict';
// Outdoor events and room instances share one camera, control loop and renderer.
// Temporary meshes belong to this round only. Cached familiars are borrowed.
function createOuting({T,scene,eye,id,seed,visit,height,freeGround,best,host,playSound,finish}){
 const info=visit?{site:visit.place.name,title:visit.game.title}:League.season.trips.find(v=>v.id===id);
 const driver=id===0,watch=id===14||id===19;
 const extra=visit?.game||StudioEvents[id],indoor=extra&&!extra.outdoor;
 const data=extra|| (driver?{
  objective:'一圈内夺得至少 6 面旗',
  help:'无人车自动巡航。按住左键或右键切入金旗一侧，避开路锥。直道可冲刺，过弯可减速。',
  primary:'冲刺',alternate:'视角',unit:'旗',start:'发车',keys:'A D 变道　W 加速　S 减速　空格 冲刺　F 视角'
 }:watch?{
  objective:'拍齐三种水岸鸟类',
  help:'顺着箭头拖动镜头，寻找指定的鸟。放大到 2 倍或以上，对准后等准星变绿再按快门。',
  primary:'拍照',alternate:'变焦',unit:'种',start:'开始观察',keys:'拖动或方向键观察　F 变焦　空格 拍照'
 }:{
  objective:'穿过 6 道光环中的 5 道',
  help:'纸翼燕会自己向前飞。沿金箭头微调，抵消侧风。光环变绿就能通过，越靠近圆心得分越高。',
  unit:'环',start:'起飞',keys:'W S 升降　A D 左右　或拖动微调'
 });
 const space=indoor?new T.Scene():scene;
 const root=new T.Group();root.name='校园实景 · '+info.title;space.add(root);
 const kit=createStudioKit({T,root,eye});
 const room=indoor&&createStudioRoom({T,scene:space,root,kit,id,spot:visit?.place,site:info.site,title:info.title});
 const create=extra?.create||(driver?Speedway.createEvent:watch?createBirding:createFlight);
 const sim=create({T,root,eye,seed,height,freeGround,kit,id,site:info.site});
 if(indoor)room.ready();
 let tapX=0,tapY=0,hit=null,travel=0;
 let mode='intro',last,notice=0,dragPointer,dragX,dragY,dx=0,dy=0,action=false,alt=false;
 const pressed=new Set(),held=new Map(),photos=[];
 const pad=id=>String(id).padStart(2,'0');
 const get=sel=>host.querySelector(sel);
 const tap=(token,label,css='')=>'<button type="button" class="'+css+'" data-trip="'+token+'">'+label+'</button>';
 const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
 const dir=(code,arrow,label)=>'<button type="button" aria-label="'+label+'" data-direction="'+code+'">'+arrow+'</button>';
 host.hidden=false;host.className='trip '+(driver?'drive':watch?'observe':indoor?'studio':'flyCourse')+(extra?' extended':'');
 host.innerHTML='<div class="tripHeading"><div class="tripName"><b>'+(visit?'游':pad(id+1))+'</b><span><small>'+info.site+'　/　'+(visit?'室内探索':League.book[id].dept)+'</small><strong>'+info.title+'</strong></span></div>'+
   '<div class="tripStats"><strong></strong><span></span></div>'+tap('pause',icon('pauseTour'),'pauseTrip')+tap('quit',icon('close'),'exitTrip')+'</div>'+
   '<div class="tripPlay"><div class="tripPrompt"><span></span><div><b></b><small></small></div></div><div class="tripTrack"><i></i></div>'+
   '<div class="tripAim"><i></i><em>↑</em></div><div class="tripFlash" role="status"></div>'+
   (indoor?'<div class="studioControls">'+tap('walk','步行 T')+tap('closer','＋')+tap('further','−')+tap('resetView','回正')+'</div>':'')+
   '<div class="tripKeys">'+data.keys+'　·　Esc 暂停</div>'+
   '<div class="tripPad">'+dir('up','▲',driver?'加速':'上')+dir('left','◀','左')+dir('down','▼',driver?'减速':'下')+dir('right','▶','右')+'</div>'+
   (data.primary?'<div class="tripActions">'+tap('alt',data.alternate)+tap('action',data.primary)+'</div>':'')+
   '</div><div class="tripSheet"></div>';
 const exit=get('.exitTrip'),pauseButton=get('.pauseTrip');
 exit.ariaLabel='退出实景';pauseButton.ariaLabel='暂停';
 const stat=get('.tripStats strong'),count=get('.tripStats span'),hudHint=get('.tripPrompt b'),side=get('.tripPrompt span');
 const meter=get('.tripTrack i'),aim=get('.tripAim em'),flash=get('.tripFlash'),primary=get('[data-trip=action]'),sheet=get('.tripSheet');
 const detail=get('.tripPrompt small'),secondary=get('[data-trip=alt]');
 const keysLabel=get('.tripKeys'),walkButton=get('[data-trip=walk]');
 const listeners=new AbortController();
 const bind=(el,event,fn)=>el.addEventListener(event,fn,{signal:listeners.signal});
 const print=(el,v)=>{if(el.textContent!==v)el.textContent=v};
 function clear(){
  pressed.clear();held.clear();dragPointer=undefined;dx=dy=tapX=tapY=0;hit=null;action=alt=false;
  host.querySelectorAll('.held').forEach(b=>b.classList.remove('held'))
 }
 function status(next){
  clear();mode=next;host.dataset.state=next;
  sheet.hidden=next==='play';
  pauseButton.hidden=next!=='play';
  if(sheet.hidden){sheet.replaceChildren();host.focus({preventScroll:true});drawSoon();return}
  sheet.innerHTML='<div><small>'+data.objective+(best?'　 /　最佳 '+best+' 分':'')+'</small><h3>'+(next==='intro'?info.title:'已暂停')+'</h3><p>'+data.help+'</p>'+
   (indoor?'<small class="roomInfo">拖动环看 · 点击器材互动 · 切换步行可进入场内</small>':'')+
   '<small class="introKeys">'+data.keys+'</small></div><section>'+tap('go',icon('runTour')+(next==='intro'?data.start:'继续'),'goTrip')+
   (next==='intro'?visit?tap('enterWalk','自由走动'):tap('table','玩桌面版'):tap('retry','重新开始'))+'</section>';
  get('.goTrip').focus({preventScroll:true})
 }
 function command(token){
  if(mode==='closed')return;
  if(token==='enterWalk'&&indoor){command('go');command('walk');return}
  if(token==='go'&&mode!=='play'){status('play');playSound('click');return}
  if(token==='pause'){status('paused');return}
  if(['quit','table','retry'].includes(token)){clear();mode='closed';finish(token);return}
  if(mode==='play'){
   host.focus({preventScroll:true});
   if(indoor&&['walk','resetView','closer','further'].includes(token)){
    if(token==='closer'||token==='further'){kit.lens(token==='closer'?1.18:1/1.18);return}
    clear();kit.reset(token==='walk'&&!kit.walking());
    print(walkButton,kit.walking()?'操作 T':'步行 T');
    print(keysLabel,kit.walking()?'WASD 走动　拖动环顾　点击互动　T 返回操作':data.keys+'　·　Esc 暂停');
    return
   }
   if(token==='action')action=true;
   if(token==='alt')alt=true
  }
 }
 function tapKey(code){
  if(['ArrowUp','KeyW','up'].includes(code))tapY=1;
  if(['ArrowDown','KeyS','down'].includes(code))tapY=-1;
  if(['ArrowLeft','KeyA','left'].includes(code))tapX=-1;
  if(['ArrowRight','KeyD','right'].includes(code))tapX=1
 }
 function keyboard(e){
  const key=e.code;
  if(key==='Tab')return;
  if((key==='Enter'||key==='Space')&&e.target?.tagName==='BUTTON'&&e.target.matches(':focus-visible'))return;
  if(!['KeyT','KeyW','KeyA','KeyS','KeyD','KeyF','KeyP','Space','Escape','Enter','ArrowUp','ArrowLeft','ArrowDown','ArrowRight'].includes(key))return;
  e.preventDefault();
  if(e.repeat||mode==='closed')return;
  if(key==='Escape'||(key==='KeyP'&&mode!=='intro'))return command(mode==='play'?'pause':mode==='intro'?'quit':'go');
  if(mode!=='play'){if(key==='Space'||key==='Enter')command('go');return}
  if(key==='Space')action=true;
  else if(key==='KeyF')alt=true;
  else if(key==='KeyT')command('walk');
  else{pressed.add(key);tapKey(key)}
 }
 bind(window,'keyup',e=>pressed.delete(e.code));
 const freeze=()=>{if(mode==='play')status('paused')};
 bind(window,'blur',freeze);
 bind(document,'visibilitychange',()=>{if(document.hidden)freeze()});
 bind(host,'click',e=>{
  const b=e.target.closest('[data-trip]');
  if(b)command(b.dataset.trip)
 });
 bind(host,'contextmenu',e=>e.preventDefault());
 bind(host,'wheel',e=>{
  if(indoor&&mode==='play'){e.preventDefault();kit.lens(Math.exp(-Math.max(-130,Math.min(130,e.deltaY))*.0015))}
 },{passive:false});
 bind(host,'pointerdown',e=>{
  if(mode!=='play')return;
  const b=e.target.closest('button');
  if(b?.dataset.direction){
   e.preventDefault();b.setPointerCapture(e.pointerId);
   held.set(e.pointerId,b);tapKey(b.dataset.direction);b.classList.add('held')
  }else if(!b&&!driver&&dragPointer==null){
   host.setPointerCapture(e.pointerId);
   dragPointer=e.pointerId;travel=0;dragX=e.clientX;dragY=e.clientY
  }
 });
 bind(host,'pointermove',e=>{
  if(e.pointerId!==dragPointer)return;
  travel+=Math.hypot(e.clientX-dragX,e.clientY-dragY);
  dx+=e.clientX-dragX;dy+=e.clientY-dragY;dragX=e.clientX;dragY=e.clientY
 });
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])bind(host,ev,e=>{
  if(e.pointerId===dragPointer){
   dragPointer=undefined;
   if(ev==='pointerup'&&travel<8&&mode==='play'&&extra){
    const b=host.getBoundingClientRect();
    hit=kit.hit((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2)
   }
  }
  const b=held.get(e.pointerId);held.delete(e.pointerId);
  if(b&&![...held.values()].includes(b))b.classList.remove('held')
 });
 const key=(a,b,dir)=>Number(pressed.has(a)||pressed.has(b)||[...held.values()].some(el=>el.dataset.direction===dir));
 function step(dt){
  if(mode==='closed')return;
  if(mode!=='play')dt=0;
  const input={x:key('KeyD','ArrowRight','right')-key('KeyA','ArrowLeft','left'),
   y:key('KeyW','ArrowUp','up')-key('KeyS','ArrowDown','down'),dx,dy,action,alt,tapX,tapY,hit};
  if(indoor){
   kit.camera({...input,dt});
   if(kit.walking())input.x=input.y=input.tapX=input.tapY=0
  }
  if(extra&&!extra.drag)input.dx=input.dy=0;
  const previous=last?.count??0;
  last=sim.update(dt,input);
  dx=dy=tapX=tapY=0;hit=null;action=alt=false;
  print(stat,last.metric);print(count,last.count+' / '+last.total+' '+data.unit);
  print(hudHint,last.hint);
  print(detail,last.detail||'');
  if(extra){
   print(primary,last.primary||data.primary);
   print(secondary,last.alternate||data.alternate)
  }
  if(driver){
   print(side,last.side===-1?'←':last.side===1?'→':'◆');
   meter.style.width=(last.progress*100)+'%';
   primary.disabled=last.boost>0;
   print(primary,last.boost>0?Math.ceil(last.boost)+' 秒':'冲刺')
  }else{
   aim.hidden=!Number.isFinite(last.arrow);
   if(!aim.hidden)aim.style.transform='rotate('+last.arrow+'rad)';
   if(extra||watch)primary.classList.toggle('aimed',last.ready)
  }
  host.classList.toggle('onLine',!!last.ready);
  notice=Math.max(0,notice-dt);
  if(last.flash&&dt){
   print(flash,last.flash);notice=1;
   playSound(last.count>previous?'pay':'click')
  }
  flash.hidden=!notice;
 }
 function rendered(){
  if(mode!=='play'||!last)return;
  if(last.photo&&photos.length<3){
   try{
    const url=can.toDataURL('image/jpeg',.93);
    if(url.startsWith('data:image/'))photos.push({url,species:last.species,points:last.points})
   }catch{
    // An unavailable canvas export must never cost the player the stamp.
    print(flash,'观察成功 · 浏览器无法导出本张照片')
   }
  }
  if(last.finish){
   mode='closed';clear();
   finish(last.finish,last,photos)
  }
 }
 function dispose(){
  listeners.abort();clear();host.replaceChildren();host.hidden=true;mode='closed';
  // A model's removed hook releases its reference in the shared model cache.
  const resources=new Set(),borrowed=[];
  function visit(o){
   if(o.userData.keep){borrowed.push(o);return}
   if(o.isInstancedMesh)resources.add(o);
   if(o.geometry)resources.add(o.geometry);
   for(const m of Array.isArray(o.material)?o.material:[o.material]){
    if(!m)continue;
    if(m.map)resources.add(m.map);
    resources.add(m)
   }
   o.children.forEach(visit)
  }
  if(indoor)room.dispose();
  visit(root);
  borrowed.forEach(o=>o.removeFromParent());root.removeFromParent();
  for(const item of resources)item.dispose()
 }
 status('intro');
 return {keyboard,step,rendered,dispose,renderRoom:indoor?(renderer)=>room.render(renderer,eye):null,playing:()=>mode==='play'}
}
