'use strict';
// The outdoor game entities live directly in the campus scene, in metres.
function createField(L) {
 const pages=[
  ['日晷',-133.5,362,'行胜于言','铜盘上有一道细细的影子。今天的第一场胜利，留在了这里。'],
  ['大礼堂',-145.25,224,'草坪来信','翻过草坪上的半枚银杏叶，背面是去年的社团招新时间。'],
  ['学堂路',130.35,51,'海报丛林','展板移走了，树下还留着两枚彩色图钉。'],
  ['主楼喷泉',549.28,588.9,'水镜','风停的一瞬间，楼顶和水底碰到了一起。'],
  ['荷塘桥畔',-608.2,307.9,'月下荷影','一尾小鲤钻进荷叶下，水面展开了三圈波纹。'],
  ['紫荆园',216.74,-667.69,'晚饭铃','最后一份热菜出锅了。有人帮你在窗边占了个座。'],
  ['东南门',565.31,999.8,'远行','门外是另一段路，回身一看，同窗们都还在。']
 ];
 let entities=[],pins=[],s,closest=null,hasAnimation=false,meetKey='',lastRadar=-1;
 const locs=SPOTS.map(p=>{
  const len=Math.hypot(p.x-p.tx,p.z-p.tz)||1;
  return {...p,px:p.px??p.x+5.5*(p.x-p.tx)/len,pz:p.pz??p.z+5.5*(p.z-p.tz)/len}
 });
 locs[22].pz=492.4;
 for(const [label,x,z] of pages){
  const [a,b]=nearestClear(x,z)||[x,z];
  const [u,v]=nearestClear(a,b+4.7)||[x,z];
  locs.push({label,x:a,z:b,px:u,pz:v})
 }
 const habitats=MEETS.map(({x,z},i)=>({x,z,px:x,pz:z+4,label:Ecology.routes[i].label}));
 locs.push(...habitats);
 let layoutKey='',guide;
 function layout(){
  const k=s.seed+'-'+s.clock;
  if(layoutKey===k)return;
  layoutKey=k;
  const used=locs.slice(0,30).concat(locs.slice(51));
  habitats.forEach((base,i)=>{
   const p=WildPlaces.place(i,s.clock,s.seed,used,freeGround,height,base);
   locs[30+i]=p;used.push(p)
  });
  guide=WildPlaces.place(21,s.clock,s.seed,used,freeGround,height,{x:520,z:2,px:520,pz:7,label:'东大操场'})
 }
 function freshStart(){
  if(!guide||s.xp[L.first(s)]>=0)return warp(L.first(s));
  releaseBuddy();land(guide.px,guide.pz,guide.x,guide.z,-.085);lastRadar=-1;refreshTarget()
 }
 for(const {label,x,z,tx,tz} of Canteen.halls){
  const [u,v]=nearestClear(x,z)||[x,z],r=(label==='玉树园'?3.8:5.25)/Math.hypot(u-tx,v-tz);
  const [a,b]=nearestClear(u+(u-tx)*r,v+(v-tz)*r)||[u,v];
  locs.push({label,x:u,z:v,px:a,pz:b})
 }
 const stations=locs.slice();
 function warp(i){
  const p=locs[i];
  releaseBuddy();
  land(p.px,p.pz,p.x,p.z,i===22?.16:i===23?.035:-.085);
  s.where=i;lastRadar=-1;refreshTarget()
 }
 function mount(state){
  s=state;
  clear();layout();
  if(s.xp[L.first(s)]<0)pins.push({...guide,i:-1,id:L.first(s)});
  locs.forEach((p,i)=>{
   if(i===22)return; // Arrival and the paper-plane event have no permanent recruit.
   const id=i>=51?null:i>=30?Ecology.spawn(i-30,s.clock,s.seed):i===21?20:i;
   if(i>22&&i<30&&s.leaves.includes(i-23))return;
   pins.push({...p,i,id})
  });

  lastRadar=-1;refreshTarget()
 }
 function clear(){
  releaseBuddy();
  for(const v of entities){v.model.removeFromParent();scene.remove(v.obj);v.tag.remove()}
  closest=null;entities=[];pins=[];meetKey='';hasAnimation=false;$('meet').hidden=true
 }
 const ring=new T.RingGeometry(.89,.93,64),line=new T.RingGeometry(.77,.78,60);
 const star=new T.OctahedronGeometry(.095),gem=new T.OctahedronGeometry(.42);
 const disk=new T.CircleGeometry(.86,40);
 const mats=new Map();
 function mat(color,opacity=1){
  const key=color+' '+opacity;
  if(!mats.has(key))mats.set(key,new T.MeshBasicMaterial({color,transparent:opacity<1,opacity,depthWrite:false,side:T.DoubleSide}));
  return mats.get(key)
 }
 const slab=new T.BoxGeometry(1.08,.695,.054),stripe=new T.BoxGeometry(.83,.075,.06),chip=new T.BoxGeometry(.18,.145,.078);
 function pass(obj){
  const g=new T.Group();obj.add(g);
  for(const [geo,c,x,y] of [[slab,0x562398,0,0],[stripe,0xffdf79,0,-.18],[chip,0xffdf79,-.3,.08]]){
   const m=new T.Mesh(geo,mat(c));g.add(m);m.position.set(x,y,0)
  }
  return g
 }
 const shadow=mat('#281533',.23);
 // Only the render groups move. Pins remain the authoritative E/radar sites.
 // The campus shadow map is cached when walking, so use a contact shadow
 // instead of leaving the outline of a previous pose baked into the road.
 function mover(obj,model,shade,id){
  const family=L.book[id].family;
  const flies=family===2||[1,4,6,16,19,20,85,88,89,90,106,127,132,138].includes(id);
  model.traverse(o=>{if(o.isMesh)o.castShadow=false});
  return {obj,model,shade,id,family,flies,swims:family===3&&![7,8,9,11,12,14,15,19].includes(id%21),
   clock:id*.31,stride:0,pace:0,bank:0,lift:0,wait:.8,leg:0,goal:null,scan:0,heading:id*2.4}
 }
 // Sample the whole swept path, including at sprint and bike speeds. Never
 // cross a blocked cell just because the destination is clear.
 function pathOpen(pos,x,z){
  const dx=x-pos.x,dz=z-pos.z,n=Math.ceil(Math.hypot(dx,dz)/.13);
  for(let i=1;i<=n;i++){
   if(!freeGround(pos.x+dx*i/n,pos.z+dz*i/n))return false
  }
  return Math.abs(height(x,z)-height(pos.x,pos.z))<.55
 }
 function advance(a,x,z,maxSpeed,dt){
  const {obj,model,shade,flies,swims}=a,p=obj.position;
  const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
  const travel=Math.min(maxSpeed*dt,d*(1-Math.exp(-(a.goal?5:14)*dt)));
  let moved=0;
  if(d>.025){
   const u=p.x+dx*travel/d,v=p.z+dz*travel/d;
   if(pathOpen(p,u,v)){
    moved=travel;p.set(u,height(u,v)-1.625,v)
   }
  }
  const blend=1-Math.exp(-10*dt);
  a.pace+=(Math.min(1,moved/(dt*2.35))-a.pace)*blend;
  const running=moved>.6*dt;
  if(running)a.heading=Math.atan2(dx,dz);
  else if(Math.hypot(px-p.x,pz-p.z)<8.5)a.heading=Math.atan2(px-p.x,pz-p.z);
  const dir=a.heading+(running?0:.12*Math.sin(a.clock*1.5)+a.scan);
  const turn=Math.atan2(Math.sin(dir-model.rotation.y),Math.cos(dir-model.rotation.y));
  model.rotation.y+=turn*blend;
  a.bank+=(clamp(-turn,-.5,.5)*a.pace-a.bank)*blend;
  a.clock+=dt*(1+a.pace*(flies?.9:.45));
  a.stride+=Math.min(13*dt,3*dt+moved*3.4);
  const foot=Math.sin(a.stride),bob=Math.abs(foot)*a.pace;
  const hovering=flies||swims;
  const rise=flies? .47+.14*a.pace+.1*Math.sin(a.clock*2.1):
   swims?.26+.11*Math.sin(a.clock*2.4):bob*(a.family===6?.055:.17);
  a.lift+=(rise-a.lift)*(hovering?blend:1);
  model.position.y=a.lift;
  model.rotation.x=hovering?.09*Math.cos(a.clock*2.1):.085*a.pace+.05*bob;
  model.rotation.z=a.bank*(hovering?.8:.28)+foot*a.pace*.063;
  shade.scale.setScalar(.92/(1+a.lift*.43));
  model.userData.animate(a.clock);
  return moved
 }
 function wander(a,p,dt){
  const pos=a.obj.position,near=Math.hypot(px-p.x,pz-p.z)<8.5;
  if(!a.goal&&(a.wait-=dt)<=0){
   // A different circuit per species. Check the whole leg before leaving.
   // Leave the approach free when a visitor is at this habitat.
   a.wait=.8;
   for(let j=0;j<8;j++){
    const phase=++a.leg*2.4+a.id,r=near?1.55:2.6;
    const x=p.x+r*Math.cos(phase),z=p.z+r*Math.sin(phase);
    if(Math.hypot(px-x,pz-z)<3.5||Math.hypot(pos.x-x,pos.z-z)<1)continue;
    if(buddy?.obj.visible&&Math.hypot(buddy.obj.position.x-x,buddy.obj.position.z-z)<1.65)continue;
    if(pathOpen(pos,x,z)){a.goal={x,z};break}
   }
   if(!a.goal&&pathOpen(pos,p.x,p.z))a.goal=p
  }
  const dest=a.goal||pos;
  const moved=advance(a,dest.x,dest.z,a.flies?2.5:a.family===5?1.1:1.85,dt);
  if(a.goal&&(!moved||Math.hypot(dest.x-pos.x,dest.z-pos.z)<.08)){
   a.goal=null;a.wait=1.25+(a.id%5)*.25
  }
  a.scan=0;
  if(!a.goal){
   // Forage, dip a wing, nod a blossom or scan from side to side.
   const beat=Math.sin(Math.max(0,Math.min(pi,a.wait*3.6)));
   if(a.flies||a.swims)a.model.position.y+=beat*.27;
   else if(a.family===6)a.scan=beat*.48;
   else if(a.family===5)a.model.rotation.z+=beat*.2;
   else a.model.rotation.x+=beat*(near?-.12:.23)
  }
 }
 let buddy=null,previousTime=0;
 const camera=AvatarCamera.create();
 function releaseBuddy(){
  camera.reset();
  if(!buddy)return;
  buddy.model.removeFromParent();buddy.bike?.dispose();scene.remove(buddy.obj);buddy=null
 }
 function avatar(dt,landmark){
  const sky=LeagueUI.sky?.(),swim=LeagueUI.swim?.(),id=swim?.id??sky?.id??LeagueUI.runner?.()??L.buddy(s),stage=id<0?-1:L.stage(L.level(s.xp[id]));
  const ride=!!LeagueUI.riding(),god=!ride&&!sky&&!swim&&!LeagueUI.racing?.()?s.guardian:undefined;
  if(buddy&&(god!==buddy.god||id!==buddy.id||stage!==buddy.stage||ride!==!!buddy.bike))releaseBuddy();
  if(id<0)return;
  const floor=swim?swim.y:sky?sky.y:height(px,pz)-1.65;
  if(!buddy){
   const obj=new T.Group(),model=god!=null?Guardians.model(T,god,false):createFamiliar(T,id,stage,false,L.individuals.describe(s,id)),shade=new T.Mesh(disk,shadow);
   shade.rotation.x=-pi/2;shade.position.y=.027;obj.add(shade);
   buddy=Object.assign(mover(obj,model,shade,id),{stage,god,heading:pi-yaw});
   obj.name='companion';scene.add(obj);obj.position.set(px,floor,pz);
   if(ride){
    const bike=buddy.bike=AvatarBike.create(T);
    obj.add(bike.root);bike.seat.add(model);shade.visible=false;
    model.scale.setScalar(.61);model.position.y=-.045
   }else{
    obj.add(model);
    const kind=god??L.book[id].legend;
    buddy.motion=AvatarMotion.create(T,model,kind!=null?
     {id:kind<2?1:14,family:kind<2?2:0,flies:kind<2,swims:false,yaw}:{...buddy,yaw})
   }
  }
  const a=buddy,{obj,model,bike,shade}=a;
  const dx=px-obj.position.x,dz=pz-obj.position.z,dist=Math.hypot(dx,dz);
  // Even a sharp camera turn cannot move the player. Jump displacement is
  // local to the model so that the shadow always remains on the pavement.
  obj.visible=true;obj.position.set(px,floor,pz);
  shade.visible=!bike&&!sky&&!swim;
  if(bike){
   const turn=dist>.001&&dist<4?Math.atan2(dx,dz)-a.heading:0;
   const delta=Math.atan2(Math.sin(turn),Math.cos(turn));
   a.heading+=delta*(1-Math.exp(-20*dt));bike.root.rotation.y=a.heading;
   bike.update({dt,distance:dist<4?dist:0,turn:-delta*2});
   a.clock+=dt;model.userData.animate(a.clock);
   model.rotation.x=.14;model.position.y=-.045+(a.flies?.06+.05*Math.sin(a.clock*3):0)
  }else{
   const {lift}=a.motion({dt,dx:dist>6?0:dx,dz:dist>6?0:dz,air:sky?.62:air,vy:sky?sky.vertical:vy,reduced:stillAir.matches});
   if(sky)model.position.y-=.62;
   if(swim){
    a.clock+=dt*(swim.speed*.29+2.6);
    const wave=stillAir.matches?0:Math.sin(a.clock);
    model.scale.multiplyScalar(.87);
    model.position.y=-.31+.036*wave;
    model.rotation.x=.08+Math.min(swim.speed*.014,.18);
    model.rotation.z=.045*wave;
    if(a.surfaceHeight==null){
     obj.updateMatrixWorld(true);
     a.surfaceHeight=new T.Box3().setFromObject(obj,true).max.y-floor
    }
    model.position.y-=Math.max(0,a.surfaceHeight-.66)*(swim.dive?.()??0)
   }
   shade.scale.setScalar((stage===2?.76:.61)/(1+lift*.55))
  }
  // Let the target rise into view above the player's head without moving
  // either actor, changing the saved pitch, or snapping on entry or exit.
  const distance=landmark?Math.hypot(landmark.x-px,landmark.z-pz):Infinity;
  const frame=clamp((24-distance)/16,0,1);
  a.framing=(a.framing||0)+(frame-(a.framing||0))*(1-Math.exp(-6*dt));
  const widen=a.framing*(sky?.18:swim?.11:.34);
  camera.place(eye,{x:px,y:swim?swim.y-.25:py-1.65,z:pz,yaw,pitch:pitch-widen*.72,zoom:avatarZoom*(sky?1.58:1)*(1+widen),air,ride,dt,
   free:swim?.clear??sky?.clear??freeGround,ground:swim?()=>swim.y:(x,z)=>height(x,z)-1.65});
  swim?.camera(eye);
  hasAnimation=true
 }
 const appearance=p=>p.look??=L.individuals.looks(L.individuals.candidate(s,p.id,p.i<0?51:p.i));
 const ename=p=>p.i>=51?p.label+' · 刷卡用餐':p.i>=30?(appearance(p).shiny?'✧ 异色 ':s.xp[p.id]<0?'✦ ':'✓ ')+L.book[p.id].dept+' · '+L.name(p.id,L.wildLevel(s,p.id)):p.i===21?'工字厅 · 校长':p.i>=23?pages[p.i-23][3]:L.book[p.id].dept+(p.i>=0&&p.i<21?'系馆':'同学');
 function spawn(p){
  const obj=new T.Group(),page=p.i>=51||p.i>=23&&p.i<30;
  const color=p.i>=51?"#28d4ad":page||p.i===21||p.i>=30&&Ecology.rarity(p.id)===2?'#ffcb41':L.book[p.id].color;
  obj.position.set(p.x,height(p.x,p.z)-1.625,p.z);
  const add=(geo,m)=>{const o=new T.Mesh(geo,m);obj.add(o);return o};
  const model=p.i>=51?pass(obj):page?add(gem,mat(color)):createFamiliar(T,p.id,p.i===21?2:L.stage(p.i>=30?L.wildLevel(s,p.id):L.studentLevel(s)),false,p.i===21?null:appearance(p));
  if(!page)obj.add(model);
  const shade=add(disk,shadow);shade.rotation.x=-pi/2;shade.scale.set(1,.65,1);
  for(const g of [ring,line]){const o=add(g,mat(g===ring?color:'#fff6c2',.92));o.rotation.x=-pi/2;o.position.y=.022}
  const sparks=Array.from({length:7},(_,i)=>add(star,mat(i%2?color:'#fff6aa',.95)));
  const tag=document.createElement('div');tag.className='pinName';
  tag.innerHTML='<i style="background:'+color+'"></i>'+ename(p);
  $('labels').append(tag);
  scene.add(obj);
  const wild=p.i>=30&&p.i<51?mover(obj,model,shade,p.id):null;
  if(wild)model.rotation.y=Math.atan2(px-p.x,pz-p.z);
  entities.push({obj,sparks,tag,p,model,page,wild})
 }
 function radar(t){
  if(t-lastRadar<.12&&t>=lastRadar)return;
  lastRadar=t;
  const c=minimap.getContext('2d'),r=165,q=LeagueUI.sky?.()?.52:1.5;
  c.fillStyle='#e8e5de';c.fillRect(0,0,330,330);
  c.drawImage(mapImage,r-(px+940)*q,r-(pz+910)*q,1900*q,2350*q);
  for(const p of pins){
   const u=(p.x-px)*q,v=(p.z-pz)*q,dr=Math.hypot(u,v);
   if(dr<19||dr>151)continue;
   c.beginPath();c.arc(r+u,r+v,12,0,2*pi);c.fillStyle=p.i>=51?"#118e8c":p.i>=30?(s.xp[p.id]>=0?'#778485':Ecology.rarity(p.id)===2?'#ed922a':'#009e84'):p.i===21||p.i>=23?'#db8622':p.i>=0&&p.i<21?'#56219c':'#009e84';c.fill();c.lineWidth=4;c.strokeStyle='#fff';c.stroke()
  }
  const target=LeagueUI.route?.();
  if(target){
   const u=(target.x-px)*q,v=(target.z-pz)*q,k=Math.min(1,138/(Math.hypot(u,v)||1));
   c.beginPath();c.moveTo(r,r);c.lineTo(r+u*k,r+v*k);c.strokeStyle='#472264';c.lineWidth=4;c.stroke();
   c.beginPath();c.arc(r+u*k,r+v*k,11,0,2*pi);c.fillStyle='#ffdb58';c.fill();c.stroke()
  }
  marker(c,r,r,yaw,1.52);
  c.fillStyle='#391751';c.beginPath();c.arc(r,26,21,0,pi*2);c.fill();c.textAlign='center';c.font='bold 28px sans-serif';c.fillStyle='#fff';c.fillText('N',r,36);
  const h=$('placeName');
  const label=closest?closest.label||currentPlace(px,pz):currentPlace(px,pz);
  if(h&&h.textContent!==label)h.textContent=label
 }
 const proj=new T.Vector3();
 function frame(t,landmark){
  hasAnimation=false;
  if(!s||!pins.length||!$('fight').hidden)return;
  const dt=clamp(t-previousTime,.001,.1);previousTime=t;
  if(LeagueUI.finder?.()){
   if(buddy)buddy.obj.visible=false
  }else avatar(dt,landmark);
  if(LeagueUI.onTrail?.()||LeagueUI.finder?.()||LeagueUI.sky?.()||LeagueUI.swim?.()){
   for(const v of entities){v.obj.visible=false;v.tag.hidden=true}
   if(LeagueUI.sky?.()||LeagueUI.swim?.()){closest=null;meetKey='';$('meet').hidden=true;radar(t)}
   return
  }

  for(const p of pins){
   const d=Math.hypot(px-p.x,pz-p.z);
   if(d<54&&!entities.some(v=>v.p===p))spawn(p)
  }
  for(let i=entities.length-1;i>=0;i--){
   const v=entities[i],{obj,tag,model,p,sparks}=v;
   const siteDistance=Math.hypot(px-p.x,pz-p.z);
   if(siteDistance>60){model.removeFromParent();scene.remove(obj);tag.remove();entities.splice(i,1);continue}
   const active=v.wild&&siteDistance<(quality==='low'?18:32);
   if(active)wander(v.wild,p,dt);
   const dx=px-obj.position.x,dz=pz-obj.position.z,d=Math.hypot(dx,dz);

   obj.visible=d>(v.wild?1.1:.68)&&!(buddy?.obj.visible&&d<11&&AvatarCamera.occludes(eye.position,buddy.obj.position,obj.position));
   proj.copy(obj.position);proj.y+=v.page?1.9:2.05+(v.wild?model.position.y:0);proj.project(eye);
   const show=proj.z<1&&proj.z>0&&Math.abs(proj.x)<1.18&&Math.abs(proj.y)<1.6;
   tag.hidden=!obj.visible||!show||d>27||d<2.3||Math.abs(proj.y)>.8;
   if(!tag.hidden)tag.style.transform='translate(-50%,-100%) translate('+Math.round((proj.x+1)*W/2)+'px,'+Math.round((1-proj.y)*H/2)+'px)';
   if(!show&&d>=5)continue;
   hasAnimation=true;
   if(p.i>=51){model.position.y=1+.1*Math.sin(t*2);model.rotation.set(.06,Math.atan2(dx,dz)+.35*Math.sin(t),.1)}
   else if(v.page){model.position.y=1+.12*Math.sin(t*2);model.rotation.y=t;model.scale.y=1.5}
   else if(!v.wild){
    model.rotation.y=Math.atan2(dx,dz)+.15*Math.sin(t*1.4);
    const roam=.12;
    model.position.x=roam*Math.cos(t+p.id);model.position.z=roam*.8*Math.sin(t*.75);
    model.userData.animate(t)
   }
   sparks.forEach((o,j)=>{
    const a=j*2.4+t*.62;
    o.position.set(Math.cos(a)*.98,.2+((t*.43+j*.37)%1)*1.74,Math.sin(a)*.98);
    o.scale.setScalar(.48+.35*Math.sin(t*3+j));o.rotation.y=t
   })
  }
  refreshTarget();radar(t)
 }
 function refreshTarget(){
  // Input may arrive before the GPU presents the first frame after travel.
  let best=8.5;closest=null;
  for(const pin of pins){
   const d=Math.hypot(px-pin.x,pz-pin.z);
   if(d<best){best=d;closest=pin}
  }
  const p=closest;
  const key=p?ename(p):'';
  if(key!==meetKey){
   meetKey=key;$('meet').hidden=!p;
   if(p)$('meet').innerHTML='<kbd>E</kbd> '+(p.i>=51?p.label+' · 刷卡用餐':p.i>=30?(s.xp[p.id]<0?'邀请野外同窗':'野外陪练'):p.i>=23?'拾取书签':p.i===21?'校长挑战':p.i>=0&&p.i<21?'进入'+L.book[p.id].dept+'系馆':'结识'+L.book[p.id].dept+'同学')+' <b>›</b>'
  }
 }
 return {frame,mount,clear,warp,locs,stations,pages,freshStart,guide:()=>guide,nearest:()=>closest,animating:()=>hasAnimation}
}
