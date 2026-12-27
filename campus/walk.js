'use strict';
const $=id=>document.getElementById(id),T=window.THREE,can=$('world'),pi=Math.PI,rad=pi/180,clamp=(v,l,h)=>Math.min(h,Math.max(l,v));
const isTouch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0&&innerWidth<1000;
document.body.classList.toggle('touch',isTouch);
const views=['全校鸟瞰','主楼','学堂路','C 楼','紫荆公寓','大礼堂','二校门','近春园','东大操场','清华学堂','荷塘桥畔','清华路银杏','万泉河畔','罗姆楼','六教','综合体育馆','日晷','看台标语','篮球场','足球场'];
const order=[6,5,1,2,3,4,7,8,9,10,11,12,13,14,15,16,17,18,19];
const coords=[[0,222,6,20,52,2450],[544,429,11,18,32,380],[145,336,7,14,34,340],[187,-512,7,65,32,153],[197,-606,8,30,38,620],[-148,186,9,17,28,126],[-148,476,4,12,24,36],[-563,335,4,-26,42,206],[525,-18,4,34,34,462],[-93.24,335.44,5,-35,29,53],[-577.92,308.05,1,74,30,66],[-121,482,4,28,33,92],[-190,138,2,48,34,114],[850,-13,18,-132,29,162],[322,271,9,-44,33,185],[536,100,12,7,32,198],[-134.4,358.3,2,15,27,24],[604.2,-55.3,9,-90,26,130],[417,-80,3,24,48,104],[523,-10,3,26,39,162]];
const starts=[[-148.038, 487.7, -148, 476], [547.79, 503, 544.44, 407.23], [148, 343, 134, 195], [243, -512, 183, -512], [226, -618, 251, -634], [-145.25, 224, -148, 173], [-148.038, 487.7, -148, 476], [-574.64, 322.4, -577.92, 308.05], [520, 49, 551, -70], [-107, 355, -93.24, 335.44], [-604.2, 307.9, -577.92, 308.05], [-146, 487, -115, 480.5], [-206, 145.8, -189.66, 138.56], [804, -60, 858, -5.45], [259.5, 334, 300, 303], [538.6, 181, 535.934, 100.199], [-134.4, 365.9, -134.4, 358.3], [529.2, -52.75, 604.2, -55.3], [417, -95, 421.82, -78.84], [518.5, -10, 524.78, 3.47]];
const pitchAngles=[10,9.1,1.7,8,13,14.2,10.7,3.4,3,11,-3.6,3.2,-4.9,13.7,13.2,9.9,-1.4,5.6,1,0];
const placeRadii=[1,215,145,92,144,140,100,194,163,70,44,46,48,105,78,77,27,34,55,54];
const labelHeights=[0,39,3,21,30,27,9,5,5,14,4,7,4,44,22,31,4,16,6,6];
// Each added destination keeps its walking view, plan marker and aerial framing together.
const newPlaces=[
 // Name, walker, pitch (degrees), marker x/z, height, neighbourhood, aerial angle / width.
 ['主楼喷泉',[549.28,588.9,544,407],1.3,548,564,2,60,4,98],
 ['自强科技楼',[690,102,765,113],16,768,113,26,105,-66,235],
 ['机械工程馆',[-65.784,486.596,-66.907,467.63],15.2,-67,459,17,31,16,74],
 ['美术学院',[688.52,620.571,707.506,619.842],14.3,730,620,18,58,-72,155],
 ['清芬园',[154.35,-115.83,175.215,-100.315],12,175,-59,17,64,-50,140],
 ['紫荆园',[216.74,-667.69,215.295,-696.65],13.3,212,-726,18,54,20,125],
 ['桃李园',[38.17,-594.32,17.94,-610.65],10.3,-10,-631,16,61,44,124],
 ['东南门',[565.31,1000.9,564.56,984.99],2.1,564,975,8,66,14,113],
 ['西校门',[-935.5,598.4,-914,597.4],8.2,-914,597,9,59,-70,75],
 ['新东门',[908,-171.3,888,-170.3],1.9,888,-170,5,46,72,84],
 ['紫荆门',[796,-445.1,779,-444.1],2.2,779,-444,5,46,75,82],
 ['南门',[229.5,1213,228,1194],2.1,228,1194,5,48,15,78],
 ['西北门',[-590,-251,-573,-253],2,-573,-253,5,48,-72,81],
 ['北门',[-620,-601,-603,-604],2,-603,-604,5,48,-72,80],
 ['西南门',[-425,1328,-418,1312],2,-418,1312,5,48,-18,80],
 ['图书馆老馆',[-105.54,77.72,-86.01,56.885],14.25,-86,57,18,45,-44,94],
 ['西体育馆',[-334.45,23.41,-381.61,27.13],7.55,-391,25,15,55,97,118],
 ['建华楼',[241.2,541.12,241.745,575.575],18.9,241.745,583,30,60,184,135],
 ['伟伦楼',[425.21,705.9,435,679],16.87,435,659,21,51,7,108],
 ['理科楼',[-560.49,64.52,-561.87,30.45],14.25,-562,22,21,44,9,119],
 ['新清华学堂',[209,411,247.1,407.9],15.4,281,407,31,69,-78,128],
 ['蒙民伟音乐厅',[164,379.7,182.75,378.53],17.5,202,376,19,36,-78,63],
 ['物理楼',[-393.63,-255.27,-395.185,-280.99],13.65,-395,-301,19,62,8,132],
 ['学堂路展板',[130.35,51,135.65,40],-.8,125,33,3,83,-14,105]
];
for(const [name,start,pitch,x,z,height,radius,angle,width] of newPlaces){
 if(name==='学堂路展板')order.splice(order.indexOf(2)+1,0,views.length);
 else order.push(views.length);
 views.push(name);starts.push(start);pitchAngles.push(pitch);
 coords.push([x,z,height*.44,angle,34,width]);labelHeights.push(height);placeRadii.push(radius)
}
let W=innerWidth,H=innerHeight,quality=isTouch||location.search.includes('low')?'low':'high',bob=!matchMedia('(prefers-reduced-motion: reduce)').matches;
let soundscape,paving,life,wayfinding,lobby=null;
let districtSigns,pocketArt,publicArt,wenting,exhibits,sunlight,renderOutdoor,gates,dining,labs,plaza,monuments=[],streamActive=false,waterFrameTime=-1e5,understory,sidewalk,waterplants,architecture,bridges,curbs,bikes,pond,world,forest,flower,renderer,scene,sun,ambient,grid,cam,eye,fly,walking=true,dusk=false,mist=false,ready=false,mapImage;
let px=-148.05,pz=490,py=1.85,yaw=0,pitch=.195,active=6,step=0,focus=0,zoom=0,ox=0,oz=0,oy=0,tilt=0,az=0;
let key={},fingers=new Map(),joy=[0,0],sprint=false,paused=false,needsShadow=true,lastTime=0,needDraw=true,frame=0,toastTimer,dirty=true,modeWidth=0;

const sunDir=new T.Vector3(),minimap=$('mini');
let avatarZoom=1,flightTrees;
let lastShadowX=0,lastShadowZ=0,air=0,vy=0;
const paceList=[['慢行',3,6.5],['标准',5.4,11],['快速',7.5,15]];
const pace=1;
function jump(){
 if(ready&&walking&&!lobby&&!paused&&!LeagueUI.riding()&&!LeagueUI.swim()&&air===0&&vy===0){vy=LeagueUI.power(16)?8:6.6;LeagueUI.leap();drawSoon()}
}
$('jump').onpointerdown=e=>{e.preventDefault();jump()};

function textToast(msg,t=2000){$('note').textContent=msg;$('note').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('note').classList.remove('show'),t)}
function drawSoon(shadow=false){if(shadow)needsShadow=true;needDraw=true;if(!frame&&ready)frame=requestAnimationFrame(tick)}
function at(x,z){
 const i=Math.floor((x+940)*2),j=Math.floor((z+910)*2);
 if(i<0||j<0||i>=3800||j>=4700)return 0;
 return grid[j*3800+i]||(mainPortico(x,z)!==null?2:0)
}
function walkable(x,z){
 return lobby?lobby.canWalk(x,z):freeGround(x,z)
}
// A removable bridge augments this session's walkable surface only.
let temporaryBridge=null;
function freeGround(x,z){return !temporaryBridge?.blocked(x,z)&&(temporaryBridge?.deck(x,z)!=null||dryGround(x,z))}
function dryGround(x,z){return at(x,z)&&!districtSigns?.blocked(x,z)&&!pocketArt?.blocked(x,z)&&!teachingBlocked(x,z)&&!bridges?.blocked(x,z)&&!gongHallBlocked(x,z)&&!researchBlocked(x,z)&&!publicArt?.blocked(x,z)&&!wenting?.blocked(x,z)&&!sundialBlocked(x,z)&&!historicObstacle(x,z)&&!rohmBlocked(x,z)&&!labs?.blocked(x,z)&&!dining?.blocked(x,z)&&!gates?.blocked(x,z)&&!plaza?.blocked(x,z)&&!exhibits?.blocked(x,z)&&!life?.blocked(x,z)&&!wayfinding?.blocked(x,z)}
function height(x,z){
 const deck=temporaryBridge?.deck(x,z);
 return deck==null?dryHeight(x,z):1.65+deck
}
function dryHeight(x,z){if(lobby)return lobby.height;const deck=districtPaving(x,z)??teachingDeck(x,z)??gongHallDeck(x,z)??researchDeck(x,z)??publicArt?.deck(x,z)??wenting?.deck(x,z)??sundialDeck(x,z)??onHistoricSteps(x,z)??bridges?.height(x,z)??paving?.height(x,z)??sidewalk?.height(x,z);if(deck!=null)return 1.65+deck;if(onForecourt(x,z))return 1.823;let y=at(x,z);return 1.65+(y>=3?y*.01:y===2?.2:.05)}
function nearestClear(x,z,limit=15){
 if(freeGround(x,z))return [x,z];
 for(let r=.5;r<=limit;r+=.5){
  let count=Math.ceil(2*pi*r/.45);
  for(let a=0;a<count;a++){let v=x+r*Math.cos(a*2*pi/count),w=z+r*Math.sin(a*2*pi/count);if(freeGround(v,w))return [v,w]}
 }
 return null
}
function move(dx,dz){
 let n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.13)),sx=dx/n,sz=dz/n,m=0;
 for(let j=0;j<n;j++){
  const ax=px,az=pz;
  if(walkable(px+sx,pz))px+=sx;if(walkable(px,pz+sz))pz+=sz;
  m+=Math.hypot(px-ax,pz-az)
 }
 return m
}
function resize(){
 W=innerWidth;H=innerHeight;
 if(!renderer)return;
 const hd=quality==='high';
 const pixelBudget=hd?(isTouch?1820000:3450000):1460000;
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,hd?1.8:1.15,Math.sqrt(pixelBudget/(W*H))));
 renderer.setSize(W,H,false);eye.aspect=W/H;eye.far=hd?1250:640;
 eye.fov=Math.max(45,Math.min(80,2*Math.atan(Math.tan(34*rad)/(W/H))/rad))-focus;
 eye.updateProjectionMatrix();drawSoon(true)
}
function light(){
 const a=walking?px:ox,b=walking?pz:oz;

 sunDir.set(dusk?-1.32:-.74,dusk?.48:.95,dusk?.83:1.03).normalize();
 sun.color.set(dusk?0xffad67:0xffedcf);sun.intensity=dusk?4.07:3.98;
 ambient.color.set(dusk?0xbdcdff:0xc2ddff);ambient.groundColor.set(dusk?0xc09885:0xd4c0a8);ambient.intensity=dusk?1.26:1.34;
 if(mist&&walking){
  sun.color.set(dusk?0xffd5ac:0xe1fff9);sun.intensity=dusk?1.34:1.68;
  ambient.color.set(0xb4dee7);ambient.groundColor.set(0x819697);ambient.intensity=1.07
 }
 const len=walking?300:3700;
 sun.target.position.set(a,0,b);
 const radius=sunlight.place(a,b,sunDir,walking,quality==='high',dusk);
 const size=walking?radius:clamp(zoom*Math.hypot(1,H/W)*.68,30,1900);
 sun.position.copy(sun.target.position).addScaledVector(sunDir,len);
 let sc=sun.shadow.camera;sc.left=sc.bottom=-size;sc.right=sc.top=size;sc.near=1;sc.far=len*2.1;sc.updateProjectionMatrix();
 sun.shadow.bias=-(walking?(quality==='high'?.024:.006)+size*.00011:.018+size*.00041)/sc.far;
 sun.shadow.normalBias=walking?.018:size*.0006;
 sun.shadow.radius=2;
 world.setLight(dusk,sunDir,sun.shadow,mist&&walking);gates.setLight(dusk);
 scene.fog=walking?new T.FogExp2(dusk?0xf6c19d:0xd5e5f0,quality==='low'?.0055:dusk?.00166:.00144):null;
 if(walking&&LeagueUI.clearAir())scene.fog.density*=.68;
 if(mist&&walking)scene.fog=new T.FogExp2(0xb2d7da,quality==='low'?.0088:.0044);
 scene.background.set(walking?0xd9e6f1:0xe2ecee);renderer.shadowMap.needsUpdate=true;
 lastShadowX=a;lastShadowZ=b;needsShadow=false;LeagueUI.weatherRelit()
}

function setQuality(q){
 quality=q;
 if(!ready)return;
 forest.setQuality(q);plaza.setQuality(q);world.setSurroundings(forest,q==='high');
 resize();drawSoon(true)
}
// Local captions use small radii before the broad district labels. In
// particular, launching from the aviation encounter is north of Rohm Hall.
const walkCaptions=[
 ['蒙民伟科技大楼',832,-93,54],['李兆基科技大楼',305,939,86],['FIT 楼',462,931,74],
 ['工字厅',-265,306,45],['水木清华',-269,232,20],['紫荆木拱桥',3.2,-778.4,22],
 ['紫荆操场',297,-523,83],['北体育馆',562,-252,57],['室外轮滑球场',611.6,-196.44,30],
 ['陈明游泳馆',421,-247,53],['地质之角',69.8,248.7,13],['三教',202,260,45],
 ['四教',104,309,34],['玉树园',521.57,-706.1,21],['芝兰园',670.99,-549.27,22],
 ['丁香园',44.88,-308.8,28],['听涛园',64.34,-171.63,23]
];
function currentPlace(x,z){
 if(x>410&&x<630&&z> -521&&z< -423)return '紫荆雕塑苑';
 for(const [name,cx,cz,r] of walkCaptions)if((x-cx)**2+(z-cz)**2<r*r)return name;
 if(active&&Math.hypot(x-starts[active][0],z-starts[active][1])<32)return views[active];
 let best=0,mn=Infinity;for(const i of order){
  let s=coords[i],d=Math.hypot(s[0]-x,s[1]-z)/placeRadii[i];if(d<mn){mn=d;best=i}
 }
 if(walking&&mn>1.16)return '清华园';
 return views[best]
}
function marker(c,u,v,a,s){
 c.save();c.translate(u,v);c.rotate(a);c.scale(s,s);
 c.beginPath();c.moveTo(0,-83);c.arc(0,0,83,-pi/2-.58,-pi/2+.58);c.lineTo(0,0);c.closePath();
 const f=c.createRadialGradient(0,0,0,0,0,84);f.addColorStop(0,'rgba(28,81,166,.36)');f.addColorStop(1,'rgba(28,81,166,.02)');c.fillStyle=f;c.fill();
 c.fillStyle='#2267ce';c.strokeStyle='white';c.lineWidth=4;c.lineJoin='round';c.shadowColor='#21364277';c.shadowBlur=7;c.beginPath();c.moveTo(0,-23);c.lineTo(16,16);c.lineTo(0,11);c.lineTo(-16,16);c.closePath();c.fill();c.stroke();c.restore()
}

let joyPointer=null;
function cancelKeys(){
 key={};joyPointer=null;fingers.clear();joy=[0,0];$('stick').firstElementChild.style.transform='';
}
function land(x,z,X,Z,p=.018){
 [px,pz]=nearestClear(x,z)||starts[6];pitch=p;
 yaw=Math.atan2(X-px,pz-Z);py=height(px,pz);air=vy=0;step=0;focus=0;
 active=0;cancelKeys();resize();drawSoon(true)
}
function moveView(){
 if(LeagueUI.renderHall())return;
 if(!LeagueUI.onTrip()){
 eye.position.set(px,py+air+(LeagueUI.riding()?.12:0)+(bob&&!LeagueUI.riding()?.014*Math.sin(step):0),pz);
 eye.rotation.set(pitch,-yaw,0,'YXZ');
 cam.updateMatrixWorld();
 LeagueUI.frame(performance.now()*.001);
 }
 const x=walking?px:ox,z=walking?pz:oz,bird=!walking&&zoom>176;
 if(forest.update(x,z,bird))needsShadow=true;
 architecture.update(x,z,bird,quality);bridges.update(x,z,bird,quality);bikes.update(x,z,bird,quality);curbs.update(x,z,bird,quality);
 paving.update(x,z,bird);life.update(x,z,bird,quality);wayfinding.update(x,z,bird);
 flower.update(x,z,bird);sidewalk.update(x,z,bird,quality);understory.update(x,z,bird,quality);waterplants.update(x,z,bird,quality);
 for(const site of monuments)site.update(x,z,bird,quality);
 world.update(x,z,!walking,zoom,cam,quality);
 if(needsShadow||Math.hypot(x-lastShadowX,z-lastShadowZ)>7)light();
 LeagueUI.weatherFrame(performance.now()*.001);
 streamActive=pond.update(renderer,cam,x,z,walking,quality,dusk,sunDir,mist);
 world.updateGlass(renderer,scene,cam,x,z,walking,quality,dusk,mist);
 renderOutdoor(scene,cam,quality,dusk,sunDir,mist);
 LeagueUI.afterRender()
}
const stillAir=matchMedia('(prefers-reduced-motion: reduce)');
let breezeFrame=-1e5;
function setBreeze(time,amount){
 forest.setWind(time,amount);world.setWind(time,amount);understory.setWind(time,amount)
}
function tick(t){
 frame=0;if(!ready)return;
 const dt=lastTime===0?.016:clamp((t-lastTime)*.001,0,.1);lastTime=t;
 // Field games steer the same camera and update the same campus chunks.
 // Pause normal walking, jumping and delivery progression until the return.
 if(LeagueUI.onTrip()){
  if(document.hidden){lastTime=0;return}
  needDraw=false;waterFrameTime=breezeFrame=t;
  setBreeze(t*.001,quality==='high'&&!stillAir.matches?1:0);
  LeagueUI.fieldRound(dt);moveView();
  if(LeagueUI.playingTrip())drawSoon();else lastTime=0;
  return
 }
 let keep=false;
 const animate=!paused&&!document.hidden&&LeagueUI.animating();
 if(!paused&&walking){
  let x=(key.KeyD?1:0)-(key.KeyA?1:0)+joy[0],z=(key.KeyW||key.ArrowUp?1:0)-(key.KeyS||key.ArrowDown?1:0)+joy[1];
  let da=(key.ArrowRight?1:0)-(key.ArrowLeft?1:0);
  if(da){yaw+=da*dt*1.72;keep=true}
  if(LeagueUI.sky()){
   // Free flight owns movement and altitude. The shutter freezes the flyer.
   LeagueUI.skyStep(dt,x,z,key.ShiftLeft||key.ShiftRight||sprint);keep=!LeagueUI.postcard()
  }else if(LeagueUI.swim()){
   LeagueUI.swimStep(dt,x,z,key.ShiftLeft||key.ShiftRight||sprint);keep=!LeagueUI.postcard()
  }else{
  if(x||z){
   const fast=key.ShiftLeft||key.ShiftRight||sprint;
   const velocity=LeagueUI.riding()?(LeagueUI.portable()?(fast?24:15):(fast?19:12)):
    LeagueUI.power(17)?(fast?23:13):paceList[pace][fast?2:1];
   const dist=dt*(lobby?2.65:velocity)/Math.max(1,Math.hypot(x,z));
   let moved=move((x*Math.cos(yaw)+z*Math.sin(yaw))*dist,(x*Math.sin(yaw)-z*Math.cos(yaw))*dist);
   LeagueUI.walked(moved,dt);
   step+=Math.min(moved*2.9,dt*18);
   if(LeagueUI.riding())LeagueUI.pedal(moved,dt,x+da);else soundscape.steps(moved);
   keep=true
  }
  if(vy!==0||air>0){
   const gravity=LeagueUI.power(16)?6:18;
   air+=vy*dt-.5*gravity*dt*dt;vy-=gravity*dt;
   if(air<=0){air=0;vy=0}
   keep=true
  }
  const h=height(px,pz);if(Math.abs(py-h)>.001){py+=(h-py)*(1-Math.exp(-17*dt));keep=true}
  LeagueUI.runStep(dt);if(LeagueUI.racing())keep=true;
  }
 }
 const breeze=walking&&!lobby&&quality==='high'&&!stillAir.matches&&!document.hidden;
 const activeWind=breeze&&!paused;
 if(needDraw||keep||animate&&t-waterFrameTime>=39||(streamActive&&!paused&&t-waterFrameTime>=(quality==="low"?49:31))){
  needDraw=false;waterFrameTime=breezeFrame=t;
  setBreeze(t*.001,breeze?1:0);moveView()
 }else if(!animate&&activeWind&&!streamActive&&t-breezeFrame>=48){
  // At rest reuse visibility, HUD, shadow depth and reflection render targets.
  breezeFrame=t;setBreeze(t*.001,1);renderOutdoor(scene,cam,quality,dusk,sunDir,mist)
 }
 if(keep)drawSoon();else{
  lastTime=0;
  if((streamActive||activeWind||animate)&&!paused&&!frame)frame=requestAnimationFrame(tick)
 }
}
document.addEventListener('visibilitychange',()=>{if(ready&&!document.hidden)drawSoon()});
stillAir.addEventListener?.('change',()=>drawSoon());

can.addEventListener('contextmenu',e=>e.preventDefault());
can.onpointerdown=e=>{
 if(!ready||paused)return;
 can.focus({preventScroll:true});can.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);
};
can.onpointermove=e=>{
 const v=fingers.get(e.pointerId);if(paused||!ready||!v)return;
 const dx=e.clientX-v[0],dy=e.clientY-v[1];fingers.set(e.pointerId,[e.clientX,e.clientY]);
 if(fingers.size===2&&(LeagueUI.avatar()||LeagueUI.postcard())){
  const other=[...fingers.values()].find(p=>p!==fingers.get(e.pointerId));
  const length=(x,y)=>Math.max(12,Math.hypot(other[0]-x,other[1]-y));
  const ratio=length(v[0],v[1])/length(e.clientX,e.clientY);
  if(LeagueUI.postcard()){focus=clamp(focus-40*Math.log(ratio),-49,18);resize()}
  else avatarZoom=clamp(avatarZoom*ratio,.69,1.75)
 }else{
  yaw-=dx*.004;pitch=LeagueUI.avatar()?clamp(pitch+dy*.0036,-.92,.315):clamp(pitch+dy*.0036,-1.31,1.41)
 }
 drawSoon()
};
can.onpointerup=can.onpointercancel=can.onlostpointercapture=e=>fingers.delete(e.pointerId);
can.addEventListener('wheel',e=>{
 e.preventDefault();if(!ready||paused)return;
 if(LeagueUI.avatar()){
  avatarZoom=clamp(avatarZoom*Math.exp(clamp(e.deltaY*(e.deltaMode===1?.036:.00118),-.32,.32)),.69,1.75);
  drawSoon();return
 }
 focus=clamp(focus-clamp(e.deltaY*(e.deltaMode===1?.04:.00138),-.38,.38)*21,LeagueUI.postcard()?-49:-13,18);resize()
},{passive:false});
const joystick=e=>{
 if(joyPointer!==e.pointerId)return;
 const a=$('stick').getBoundingClientRect(),u=e.clientX-a.x-a.width/2,v=e.clientY-a.y-a.height/2,s=Math.max(a.width*.34,Math.hypot(u,v));
 joy=[u/s,-v/s];$('stick').firstElementChild.style.transform='translate('+u/s*33+'px,'+v/s*33+'px)';drawSoon()
};
$('stick').onpointerdown=e=>{joyPointer=e.pointerId;$('stick').setPointerCapture(joyPointer);joystick(e)};
$('stick').onpointermove=joystick;
$('stick').onpointerup=$('stick').onpointercancel=$('stick').onlostpointercapture=e=>{if(joyPointer===e.pointerId){joy=[0,0];joyPointer=null;$('stick').firstElementChild.style.transform=''}};
$('sprint').onclick=()=>{sprint=!sprint;$('sprint').setAttribute('aria-pressed',sprint)};

addEventListener('keydown',e=>{
 if(!ready||e.ctrlKey||e.altKey||e.metaKey)return;
 if(LeagueUI.input(e)||paused)return;
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)jump();return}
 if(['KeyW','KeyS','KeyD','KeyA','ArrowLeft','ArrowDown','ArrowUp','ArrowRight','ShiftLeft','ShiftRight'].includes(e.code)){
  e.preventDefault();key[e.code]=true;drawSoon()
 }
});
addEventListener('keyup',e=>{key[e.code]=false;});addEventListener('blur',cancelKeys);addEventListener('resize',resize);
function progress(v,t){$('meter').firstElementChild.style.width=v+'%';$('progress').textContent=t}
async function getData(name){
 let bytes;
 if(ASSETS[name]){
  let s=atob(ASSETS[name]);bytes=new Uint8Array(s.length);for(let i=0;i<s.length;i++)bytes[i]=s.charCodeAt(i)
 }else{let r=await fetch('campus/'+name+'.bin');if(!r.ok)throw Error('Missing '+name);bytes=await r.arrayBuffer()}
 return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
function imageOf(name){let img=new Image();img.src=ASSETS[name]?'data:image/jpeg;base64,'+ASSETS[name]:'campus/'+name+'.jpg';return img.decode().then(()=>img)}
function failure(msg){$('loading').hidden=false;$('meter').hidden=true;$('progress').textContent=msg}
async function begin(){
 try{
  progress(13,'正在载入校园与建筑');
  const names=['campus','paths','contact','forest','Auditorium','SecondGate','curbs','panels','flow','sidewalk','understory'];
  const parts=await Promise.all([...names.map(getData),imageOf('brick'),imageOf('minimap'),
   quality==='high'?loadStudio().catch(e=>{console.warn(e);return null}):null]);
  const d=Object.fromEntries(names.map((n,i)=>[n,parts[i]]));
  grid=new Uint8Array(d.paths);mapImage=parts[names.length+1];
  // Drop the old proxy collision, leaving the lawn walkable. The sundial
  // now has its own solid base at the actual southern edge of the lawn.
  for(let row=2500;row<2508;row++)for(let col=1603;col<1611;col++){
   const i=row*3800+col;if(grid[i]===0)grid[i]=1
  }
  const f=new Float32Array(d.forest),pts=[];
  for(let i=0;i<f.length;i+=8){
   const tree=Array.from(f.subarray(i,i+8));
   // Keep foreground trees on the lawn, off the library and SEM
   // sightlines. Move just their occupied half-metre cells with the trunks.
   if(skipNorthSportsTree(tree[0],tree[1]))continue;
   const shift=Math.hypot(tree[0]-68.52,tree[1]-248.38)<.2?[-10,0]:
               Math.hypot(tree[0]-161.4,tree[1]-247.3)<.2?[0,-36]:
               Math.hypot(tree[0]-133.3,tree[1]-301.2)<.2?[0,-14]:
               Math.hypot(tree[0]-233.8,tree[1]-933.9)<.22?[0,-18]:
               Math.hypot(tree[0]-392.59,tree[1]-936.65)<.22?[0,16]:
               Math.hypot(tree[0]-395.87,tree[1]-956.89)<.22?[-16,-12]:
               Math.hypot(tree[0]-396.81,tree[1]-965.17)<.22?[-14,22]:
               Math.hypot(tree[0]+181.58,tree[1]-387.18)<.12?[0,8]:
               Math.hypot(tree[0]+79.77,tree[1]-366.02)<.12?[-11,-5]:
               Math.hypot(tree[0]-82.37,tree[1]-10.39)<.12?[9,6]:
               Math.hypot(tree[0]-174.19,tree[1]-384.59)<.3?[0,16]:
               Math.hypot(tree[0]+99.8,tree[1]-74.2)<.3?[-16,-10]:
               Math.hypot(tree[0]-437.1,tree[1]-676.68)<.3?[-24,0]:
               Math.hypot(tree[0]-237.23,tree[1]-557.54)<.3?[-13,0]:
               Math.hypot(tree[0]-246.64,tree[1]-555.88)<.3?[7,6]:null;
   if(shift){
    const [dx,dz]=shift;
    const centre=Math.floor((tree[1]+910)*2)*3800+Math.floor((tree[0]+940)*2);
    for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
     const i=centre+u+3800*v;
     if(!grid[i]){grid[i]=1;grid[i+dx+3800*dz]=0}
    }
    tree[0]+=dx*.5;tree[1]+=dz*.5
   }
   // Transplant the tree on the Zijing approach without reseeding the forest.
   if(onDiningPavement(tree[0],tree[1])){
    const dx=-10;
    for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++){
     const x=Math.floor((tree[0]+940)*2)+u,z=Math.floor((tree[1]+910)*2)+v;
     if(!grid[z*3800+x]&&Math.hypot(u,v)<2){
      grid[z*3800+x]=13;grid[z*3800+x+dx*2]=0
     }
    }
    tree[0]+=dx
   }
   // Bronze and yellow ginkgos on the main building's central avenue.
   const [x,z]=tree;
   if(z>536&&z<590&&Math.abs(Math.abs(x-550)-25)<2){
    tree[2]*=1.17;tree[3]*=1.18;tree[4]=205;tree[5]=165;tree[6]=26;tree[7]=0
   }
   pts.push(tree)
  }
  // Frame the timber arch, keeping the two landings and the paths clear.
  for(const [x,z,r,h] of [[-16.8,-769,4.75,12],[-23,-759,4,11],[-.6,-799,4.5,12],[13.15,-765,4.1,10.5],[8,-756,4.3,12.4]]){
   pts.push([x,z,r,h,46,78,24,0]);
   const k=Math.floor((z+910)*2)*3800+Math.floor((x+940)*2);grid[k]=0
  }
  progress(48,'正在铺设道路与光影');
  await new Promise(r=>setTimeout(r,20));
  renderer=new T.WebGLRenderer({canvas:can,antialias:true,powerPreference:'high-performance',alpha:false});
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.outputColorSpace=T.SRGBColorSpace;
  renderOutdoor=createOptics(T,renderer);
  scene=new T.Scene();scene.background=new T.Color(0xd9e6f1);
  eye=new T.PerspectiveCamera(53,W/H,.095,640);fly=new T.OrthographicCamera(-1,1,1,-1,1,8450);cam=eye;
  ambient=new T.HemisphereLight(0xd5eaff,0xbca794,1.86);scene.add(ambient);
  sun=new T.DirectionalLight(0xffebce,2.48);sun.castShadow=true;scene.add(sun,sun.target);
  sunlight=createSunlight(T,scene,sun,renderer);
  world=makeLandscape(T,scene,d,parts[names.length],renderer,parts[names.length+2]);
  plaza=createPlaza(T,scene);pond=createPond(T,scene,d,plaza);
  architecture=makeArchitecture(T,scene,d);bridges=createBridges(T,scene);preparePaving(d);
  sidewalk=createSidewalk(T,scene,d);paving=createPaving(T,scene,d,sidewalk,at);bikes=createBikes(T,scene,sidewalk);curbs=createCurbs(T,scene,d);
  exhibits=createExhibits(T,scene,sidewalk);life=createStreetLife(T,scene,d,sidewalk,at);wayfinding=createWayfinding(T,scene);soundscape=campusSound();
  progress(69,'正在生成树冠与花木');await new Promise(r=>setTimeout(r,15));
  flightTrees=pts;forest=createForest(T,scene,pts,quality,d);
  gates=createGates(T,scene,d);
  flower=createGarden(T,scene);understory=createUnderstory(T,scene,d);waterplants=createWaterPlants(T,scene);dining=createDining(T,scene,d);
  labs=createLandmarks(T,scene,d);
  monuments=[createGongHall(T,scene,d),createResearchHalls(T,scene,d),exhibits,dining,gates,labs,avenueDetails(T,scene,sidewalk),createHeritage(T,scene),createArts(T,scene,d),createManagement(T,scene,d),createStudentCenter(T,scene,d),createRohm(T,scene,d),createTeaching(T,scene,d),createSports(T,scene,d),createGrounds(T,scene,d),createFaculty(T,scene,d),createSundial(T,scene,d),createCourts(T,scene,d)];
  publicArt=createPublicArt(T,scene,height,freeGround);monuments.push(publicArt,createRiverbanks(T,scene,d));
  districtSigns=createDistrictSigns(T,scene,height);
  pocketArt=createPocketArt(T,scene,height);
  monuments.push(districtSigns,pocketArt);
  wenting=createWenting(T,scene,height,freeGround);monuments.push(wenting);
  ready=true;resize();setQuality(quality);LeagueUI.boot();progress(90,'正在进入二校门');
  await new Promise(r=>setTimeout(r,16));moveView();$('loading').hidden=true
 }catch(e){console.error(e);failure(!window.DecompressionStream?'请使用较新版本的 Chrome、Edge 或 Safari 打开。':!renderer?'未能载入三维场景，请检查浏览器硬件加速与文件是否完整。':'场景载入遇到问题，请重新打开。'+e.message)}
}
can.addEventListener('webglcontextlost',e=>{e.preventDefault();failure('图形设备暂停，请刷新页面后使用流畅画质。')});
can.addEventListener('webglcontextrestored',()=>location.reload());
begin();
