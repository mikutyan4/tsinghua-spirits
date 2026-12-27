'use strict';
// Two room activities, in the local coordinates of the selected campus hall.
const LivingRooms=(()=>{
 const pi=Math.PI,gold=0xffbf42,ink=0x243046,cream=0xfff0c9,mint=0x5df5c5,wood=0xba7752,
  walnut=0x714335,metal=0x405669,linen=0xe4d7af;
 const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
 const code=n=>'ABC'[n%3]+(1+Math.floor(n/3));
 const light=(T,color)=>new T.MeshBasicMaterial({color,toneMapped:false});
 function shuffled(n,seed){
  const a=seq(n,i=>i);
  for(let i=n-1;i>0;i--){
   seed=Math.imul(seed,1664525)+1013904223>>>0;
   const k=(seed>>>11)%(i+1);
   [a[k],a[i]]=[a[i],a[k]]
  }
  return a
 }
 function group(T,parent,x,y,z,name){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g
 }
 // Batch fixed furniture by bed or parcel, preserving picking and movement.
 function furniture(T,parent,build){
  const items=[];
  build((x,y,z,w,h,d,color,rx=0,rz=0)=>{
   const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,0,rz));
   m.scale(new T.Vector3(w,h,d));m.setPosition(x,y,z);items.push([m,color])
  });
  const g=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshPhongMaterial({shininess:21}),items.length);
  items.forEach(([m,c],i)=>{g.setMatrixAt(i,m);g.setColorAt(i,new T.Color(c))});
  g.receiveShadow=g.castShadow=true;parent.add(g);return g
 }
 function dorm({T,root,kit,seed}){
  const {box,ring,cyl,ball,label,rod}=kit;
  kit.view({target:[0,1.85,-.62],width:15.63,elevation:13.4,distance:15.5});
  kit.barrier(-6.67,6.67,-2.55,.44);
  const yellow=light(T,gold),bulb=light(T,0xfff7c8),sleep=light(T,0x293645);
  const colors=[0x4789a1,0xb36066,0x705799,0x398371];
  const beds=seq(4,i=>{
   const x=(i-1.5)*3.16,c=colors[i],side=i%2?1:-1;
   const bed=group(T,root,x,0,-.85,'紫荆公寓 · '+(i+1)+' 号床');
   kit.pick(bed,'bed'+i);
   // A wardrobe and a bookcase under each loft, with individual bedding,
   // privacy curtains, a pinboard and a small wheeled desk chair.
   furniture(T,bed,B=>{
    B(0,.016,.61,2.61,.032,1.34,c);
    B(0,1.07,-.728,3.032,2.094,.081,walnut);
    for(const s of [-1,1]){
     for(const z of [-.717,.718]){
      B(s*1.48,1.945,z,.085,3.89,.085,metal);
      B(s*1.48,3.9,z,.124,.105,.124,gold)
     }
     B(s*1.476,2.54,0,.067,.066,1.47,metal);
     B(s*1.476,3.81,0,.063,.063,1.47,metal);
     B(0,3.81,s*.725,3,.054,.07,metal)
    }
    B(0,2.043,0,3.036,.162,1.47,wood);
    B(0,2.178,0,2.9,.146,1.35,cream);
    B(-side*.282,2.302,0,2.18,.155,1.3,c);
    B(side*.667,2.375,0,.193,.055,1.332,linen);
    for(let j=0;j<3;j++)B(-side*(.941+.115*j),2.385,0,.05,.014,1.308,cream);
    B(0,2.595,.738,1.81,.062,.059,metal);
    for(const s of [-1,1])B(s*.865,2.354,.74,.052,.484,.055,metal);
    // Ladder on the side opposite the closet.
    for(const s of [-1,1])B(-side*1.176+s*.215,1.01,.806,.044,2.11,.051,metal,-.079);
    for(let j=0;j<6;j++)B(-side*1.176,.26+j*.322,.864-j*.025,.433,.053,.08,linen);
    B(side*1.04,.99,-.04,.815,1.98,1.226,wood);
    for(const s of [-1,1]){
     B(side*1.04+.19*s,.99,.589,.365,1.914,.043,linen);
     B(side*1.04+.059*s,1.011,.641,.028,.24,.043,walnut);
     for(let j=0;j<3;j++)B(side*1.04+.19*s,1.774-j*.047,.615,.24,.016,.012,walnut)
    }
    B(-.123*side,.772,-.016,1.5,.082,1.18,wood);
    B(-.123*side,.723,.579,1.5,.075,.05,cream);
    B(-.75*side,.406,-.009,.108,.787,1.084,wood);
    B(-.123*side,1.491,-.45,1.521,.054,.494,wood);
    for(let j=0;j<9;j++){
     const h=.223+.04*((i+j*5)%5)+.022*(j%3);
     B(-.695+j*.127-.123*side,1.518+h/2,-.416,.112,h,.332,[c,cream,0x923620,0x35697d,0xab9b77][j%5]);
     B(-.695+j*.127-.123*side,1.589,-.242,.098,.034,.023,gold)
    }
    B(-.169*side,1.151,-.65,1.02,.51,.048,0x906548);
    for(let j=0;j<3;j++){
     B((j-1)*.273-.169*side,1.19,-.614,.231,.232,.016,[cream,0x7fc8ce,0xefad83][j],0,.115*(j-1));
     B((j-1)*.273-.169*side,1.287,-.597,.025,.025,.024,0xb24d41)
    }
    B(-.191*side,.851,.07,.607,.046,.426,cream);
    B(-.191*side,.876,.07,.009,.01,.42,walnut);
    B(-.054*side,.473,.977,.639,.098,.514,metal);
    B(-.054*side,.786,1.224,.623,.361,.089,c,-.058);
    for(const d of [-1,1])for(const z of [.787,1.156])B(-.054*side+.25*d,.241,z,.049,.472,.049,metal);
    for(const d of [-1,1])B(-.054*side+.25*d,.703,1.181,.04,.39,.04,metal);
    B(0,1.982,.768,3.061,.07,.079,c)
   });
   const pillow=ball(bed,side*1.066,2.337,-.006,.27,cream);
   pillow.scale.set(.383,.165,.566);
   // Creased drape on a brass rail. Keep one side open to reveal the bed.
   const folds=new T.PlaneGeometry(.558,1.427,24,12),v=folds.attributes.position;
   for(let j=0;j<v.count;j++){
    const k=v.getX(j)*44,y=v.getY(j);
    v.setXYZ(j,v.getX(j)-side*.047*Math.cos(3*y),y+.014*Math.sin(k),.045*Math.sin(k))
   }
   folds.computeVertexNormals();
   const drape=new T.Mesh(folds,new T.MeshPhongMaterial({color:c,side:T.DoubleSide}));
   drape.position.set(side*1.163,3.032,.782);bed.add(drape);
   const lampX=.43*side;
   cyl(bed,lampX,.84,.038,.161,.176,.057,metal);
   rod(bed,[lampX,.863,.038],[lampX,1.19,.023],.028,metal);
   rod(bed,[lampX,1.19,.023],[.196*side,1.34,.095],.026,gold);
   cyl(bed,.196*side,1.29,.095,.091,.178,.173,c);
   const glow=cyl(bed,.196*side,1.202,.095,.171,.163,.029,bulb);
   const pool=group(T,bed,0,0,0,'台灯光晕');
   cyl(pool,.196*side,1.023,.095,.154,.36,.353,
    new T.MeshBasicMaterial({color:0xffcd54,transparent:true,opacity:.168,depthWrite:false,blending:T.AdditiveBlending}));
   const halo=ball(pool,.196*side,.874,.095,.36,
    new T.MeshBasicMaterial({color:0xffd85f,transparent:true,depthWrite:false,opacity:.63,blending:T.AdditiveBlending}));
   halo.scale.y=.032;
   const plate=label(bed,'0'+(i+1),0,2.022,.804,.81,.365,'#263448','#fff6dc');
   plate.rotation.x=-.06;
   const led=box(bed,0,1.816,.785,.772,.058,.067,yellow);
   const cursor=cyl(bed,0,3.616,.85,.174,0,.327,yellow,4);
   const trim=ring(bed,.196*side,1.202,.095,.19,.017,gold);trim.rotation.x=Math.PI*.5;
   return {glow,pool,led,cursor}
  });
  // Each key toggles itself and immediately adjacent beds. Bit columns
  // are independent, so the 16 masks each have exactly one shortest solution.
  const flips=[3,7,14,12];
  const solutions=[];
  for(let m=0;m<16;m++){
   let lamps=0;
   for(let i=0;i<4;i++)if(m&(1<<i))lamps^=flips[i];
   solutions[lamps]=m
  }
  let round=0,selected=0,lamps=0,time=0,delay=0,moves=0,hints=0,tip='';
  function load(){
   const switches=shuffled(4,seed+round*4729).slice(0,round+2);
   lamps=switches.reduce((mask,i)=>mask^flips[i],0);
   selected=0;tip=''
  }
  load();
  return {update(dt=0,input={}){
   let flash='';
   if(dt>0&&round<3){
    time+=dt;
    if(delay>0){
     delay=Math.max(0,delay-dt);
     if(!delay&&++round<3)load()
    }else if(input.alt){
     const index=flips.findIndex((_,i)=>solutions[lamps]&(1<<i));
     tip='提示 · 按 '+(index+1)+' 号床的开关';hints++
    }else{
     const click=/^bed[0-3]$/.test(input.hit);
     if(click)selected=Number(input.hit[3]);
     else if(input.tapX)selected=(selected+input.tapX+4)%4;
     if(click||input.action){
      lamps^=flips[selected];moves++;tip='';
      if(!lamps){delay=.91;flash='全寝熄灯 · 晚安'}
     }
    }
   }
   beds.forEach(({glow,led,pool,cursor},i)=>{
    const on=!!(lamps&(1<<i));
    glow.material=led.material=on?bulb:sleep;pool.visible=on;
    cursor.visible=i===selected&&!!lamps;cursor.position.y=3.542+.067*Math.sin(3.9*time)
   });
   const hint=lamps?'选中 '+(selected+1)+' 号床 · '+beds.map((_,i)=>lamps&(1<<i)?'亮':'暗').join(' '):'熄灯完成 · 晚安';
   const detail=tip||'切换本床和相邻床，全部熄灭即可';
   return {metric:moves+' 次',hint,detail,count:round+Number(delay>0),total:3,ready:!lamps,
    score:Math.max(250,1320-14*moves-45*hints),flash,finish:round===3?'win':'',
    summary:'三轮熄灯 · 操作 '+moves+' 次 · 提示 '+hints+' 次'}
  }}
 }
 function service({T,root,kit,seed}){
  const {box,cyl,label}=kit;
  kit.view({target:[0,1.77,.3],width:14.84,elevation:23,distance:15});
  kit.barrier(-4.48,4.48,-4.29,4.28);
  for(const s of [-1,1])kit.barrier(s*5.967-1.08,s*5.967+1.08,-4.33,-.68);
  const blue=0x1e647b,steel=0x728394,colors=[0x2d75a4,0x9e4955,0x7755ac];
  const laneX=i=>2.814*(i%3-1),laneY=i=>1.39*Math.floor(i/3)+1.04;
  const lit=light(T,gold),ok=light(T,mint),idle=light(T,0x314562);
  // Cubbies, side lockers and a pair of ticket readers in the lobby.
  furniture(T,root,B=>{
   B(0,1.83,-4.079,8.81,3.65,.108,ink);
   for(const x of [-4.221,-1.407,1.407,4.221])B(x,1.808,-3.117,.13,3.616,1.806,steel);
   for(const y of [.42,1.81,3.2])B(0,y,-3.11,8.63,.116,1.797,blue);
   B(0,3.57,-3.329,8.84,.765,1.18,blue);
   B(0,3.941,-3.317,8.92,.091,1.267,gold);
   for(const s of [-1,1]){
    const X=5.818*s;
    B(X,1.673,-3.615,2.371,3.343,1.031,metal);
    for(let i=0;i<3;i++)for(let j=0;j<6;j++){
     const x=X+(i-1)*.758,y=.326+j*.542;
     B(x,y,-3.089,.723,.503,.085,[0x8ebbb5,0xe2c6a2,0x478592][(i+j)%3]);
     B(x+.227,y,-3.023,.098,.108,.055,walnut);
     B(x-.214,y+.094,-3.034,.116,.082,.034,cream)
    }
    B(X,.586,-1.459,1.153,1.16,.921,blue);
    B(X,1.382,-1.59,1.251,.649,.211,ink,-.27);
    B(X,1.386,-1.476,1.119,.551,.021,0x4dd8cb,-.27);
    B(X,.94,-.988,.63,.12,.035,gold);
    B(X,.9,-.962,.48,.061,.017,ink)
   }
  });
  label(root,'紫荆驿站   /   自助取件',0,3.574,-2.722,5.272,.635,'#1e647b','#fff5cc');
  for(const s of [-1,1])label(root,'取件码',s*5.818,1.42,-1.414,.932,.372,'#123f52').rotation.x=-.27;
  const slots=seq(6,i=>{
   const x=laneX(i),y=laneY(i);
   const s=group(T,root,x,y,-2.193,'取件架 '+code(i));
   kit.pick(s,'shelf'+i);
   const plate=label(s,code(i),0,.113,-1.709,1.667,.853,colors[i%3]);
   const edge=box(s,0,-.566,0,2.61,.087,.092,idle);
   // Click the whole open bay, including its edges.
   box(s,0,.11,-.144,2.59,1.283,.193,new T.MeshBasicMaterial({visible:false}));
   return {edge,plate}
  });
  const lanes=seq(3,i=>{
   const x=laneX(i),g=group(T,root,x,0,0,'传送带 '+'ABC'[i]);
   kit.pick(g,'belt'+i);
   furniture(T,g,B=>{
    B(0,.478,1.097,2.225,.34,5.69,ink);
    for(const s of [-1,1]){
     B(.976*s,.718,1.098,.14,.186,5.73,steel);
     for(const z of [-1.33,3.62])B(.865*s,.2,z,.142,.398,.211,metal);
     B(s*.961,1.013,1.13,.215,.486,.278,colors[i]);
     B(s*.958,.579,3.92,.116,.175,.097,gold)
    }
    for(let k=0;k<19;k++)B(0,.658,-1.563+k*.293,1.89,.022,.031,metal)
   });
   const gate=box(g,0,.683,1.13,1.82,.029,1.499,idle);
   label(g,'ABC'[i]+' 区',0,.514,3.961,.928,.397,colors[i]).rotation.x=-.36;
   const lamps=[-1,1].map(s=>cyl(g,s*.961,1.304,1.13,.082,.089,.136,idle));
   return {gate,lamps}
  });
  const order=shuffled(6,seed);
  const parcels=order.map((dest,j)=>{
   const p=group(T,root,0,0,0,'快递 '+(j+1));p.visible=false;
   furniture(T,p,B=>{
    B(0,0,0,1.432,.991,1.143,0xc89053);
    B(0,0,0,.164,1.002,1.157,0xf2d296);
    B(0,.341,0,1.441,.053,1.15,0x865332);
    B(0,.285,0,1.441,.027,1.15,0x865332);
    for(let i=0;i<6;i++)B(-.571+i*.047,-.238,.581,i%2?.026:.013,.199,.014,ink)
   });
   label(p,code(dest),.116,-.069,.584,.77,.508,colors[dest%3]);
   label(p,code(dest),0,.516,0,.79,.52,colors[dest%3]).rotation.x=-pi/2;
   return p
  });
  let index=0,slot=1,x=0,phase=-pi/2,slow=false,flight=0,launchZ=0,errors=0,elapsed=0;
  const gateZ=1.13;
  return {update(dt=0,input={}){
   let flash='';
   if(dt>0&&index<6){
    elapsed+=dt;
    if(flight){
     flight=Math.max(0,flight-dt);
     if(!flight){
      parcels[index].position.set(laneX(slot),laneY(slot),-3.02);
      index++;flash=code(slot)+' 已入柜';phase=-pi/2
     }
    }else{
     if(input.alt)slow=!slow;
     const col=slot%3;
     if(/^shelf[0-5]$/.test(input.hit))slot=+input.hit.slice(5);
     else if(/^belt[0-2]$/.test(input.hit))slot=+input.hit.slice(4)+(slot>=3?3:0);
     else if(input.tapX)slot+=(col+input.tapX+3)%3-col;
     else if(input.tapY)slot=col+(input.tapY>0?3:0);
     x+=(laneX(slot)-x)*(1-Math.exp(-15*dt));
     // Sample the position the player just saw before advancing the belt.
     const position=gateZ-1.864*Math.sin(phase);
     if(input.action){
      if(slot!==order[index]){errors++;flash='看包裹上的区号和楼层'}
      else if(Math.abs(x-laneX(slot))>.125)flash='等待切道完成';
      else if(Math.abs(position-gateZ)>.75){errors++;flash='等光带变绿再发件'}
      else {flight=.93;launchZ=position}
     }
     if(!flight)phase+=dt*(slow?.76:1.65)
    }
   }
   const done=index===6,location=gateZ-1.864*Math.sin(phase);
   const ready=!done&&!flight&&slot===order[index]&&Math.abs(x-laneX(slot))<=.125&&Math.abs(location-gateZ)<=.75;
   if(!done){
    const box=parcels[index];box.visible=true;
    if(flight){
     const t=1-flight/.93,f=t*t*(3-2*t);
     box.position.set(x+(laneX(slot)-x)*f,1.209+(laneY(slot)-1.209)*f+.189*Math.sin(t*pi),launchZ+(-3.02-launchZ)*f)
    }else box.position.set(x,1.209,location)
   }
   for(const [i,entry] of slots.entries()){
    entry.edge.material=i===slot?(ready||flight?ok:lit):idle;
    entry.plate.visible=!order.slice(0,index).includes(i)
   }
   for(const [i,lane] of lanes.entries()){
    const c=i!==slot%3?idle:ready||flight?ok:lit;
    lane.gate.material=c;for(const lamp of lane.lamps)lamp.material=c
   }
   const target=done?'':code(order[index]);
   return {count:index,total:6,metric:errors+' 误',hint:done?'今日快递已送达':'包裹 '+target+' · 已选 '+code(slot),
    detail:done?'六件全部归位':flight?'送往 '+target+' 柜':slot!==order[index]?'左右选区，上下选层':ready?'光带变绿 · 立即发件':'等包裹经过金色光带',
    alternate:slow?'常速':'慢放',flash,ready,score:Math.max(300,1430-errors*40-Math.round(elapsed*5)),finish:done?'win':'',
    summary:'分拣六件快递 · 用时 '+elapsed.toFixed(1)+' 秒 · 误投 '+errors+' 次'}
  }}
 }
 return {
  dorm:{title:'寝室熄灯',site:'紫荆公寓',objective:'让四张书桌的台灯全部熄灭，共三轮',
   help:'每个开关会同时切换本床和左右相邻床的台灯。点床铺或选中床号后按开关，灯下金光全部熄灭就能进入下一轮。',
   primary:'开关',alternate:'提示',unit:'轮',start:'查寝',keys:'A D 选床　空格 切换台灯　F 提示',create:dorm},
  service:{title:'驿站分拣',site:'紫荆 C 楼',objective:'将六件快递送进对应的取件柜',
   help:'字母代表分区，数字代表层数。点取件柜或用方向键选择，包裹到达光带、灯变绿时发件。按慢放可以降低带速。',
   primary:'发件',alternate:'慢放',unit:'件',start:'上岗',keys:'A D 选区　W S 选层　空格 发件　F 慢放',create:service}
 }
})();
if(typeof module!=='undefined'&&module.exports)module.exports=LivingRooms;
