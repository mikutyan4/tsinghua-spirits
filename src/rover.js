'use strict';
// Autonomous cross-country racer. Metres, +Y up, the nose points down -Z.
function createRover(T){
 const root=new T.Group(),body=new T.Group(),V=T.Vector3;
 root.name='东操 · THU 01';body.name='簧载车身';root.add(body);
 const pi=Math.PI,tau=2*pi,sides=[-1,1],axle=1.14,track=.8,radius=.382;
 const iris=0x7734d2,violet=0x5820af,plum=0x341061;
 const ivory=0xfff9e5,gold=0xffb519,honey=0xdb7415;
 const ink=0x151329,carbon=0x28253a,alloy=0x88879c,silver=0xdddbea;
 const rubber=0x1c1a26,tread=0x302f40,glass=0x18203d,cyan=0x48fff8;
 const paint=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:48,specular:0x363145});
 const light=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,side:T.DoubleSide});
 // Bake all geometry that shares a transform. The wheels share a single buffer.
 let p=[],n=[],c=[],idx=[];
 const colors=new Map();
 function vertex(rgb){
  if(!colors.has(rgb))colors.set(rgb,new T.Color(rgb));
  const col=colors.get(rgb);c.push(col.r,col.g,col.b)
 }
 function shape(g,rgb){
  const first=p.length/3,{position,normal}=g.attributes;
  p.push(...position.array);n.push(...normal.array);
  for(let i=0;i<position.count;i++)vertex(rgb);
  if(g.index)for(const i of g.index.array)idx.push(first+i);
  else for(let i=0;i<position.count;i++)idx.push(first+i)
 }
 function finish(){
  const g=new T.BufferGeometry();
  for(const [key,data] of [['position',p],['normal',n],['color',c]])g.setAttribute(key,new T.Float32BufferAttribute(data,3));
  g.setIndex(idx);p=[];n=[];c=[];idx=[];return g
 }
 function attach(parent,name,g=finish(),material=paint){
  const m=new T.Mesh(g,material);m.name=name;m.receiveShadow=material.isMeshPhongMaterial===true;
  parent.add(m);return m
 }
 // Flat-faceted folded panels and lofts use hard seams at each crease.
 function plate(rgb,...points){
  const first=p.length/3,a=new V(...points[0]);
  const normal=new V(...points[1]).sub(a).cross(new V(...points[2]).sub(a)).normalize();
  for(const pt of points){p.push(...pt);n.push(normal.x,normal.y,normal.z);vertex(rgb)}
  for(let i=2;i<points.length;i++)idx.push(first,first+i-1,first+i)
 }
 function loft(rows,palette){
  for(let j=1;j<rows.length;j++){
   const a=rows[j-1],b=rows[j];
   for(let i=0;i<a.length;i++){
    const k=(i+1)%a.length;
    plate(palette[i],a[i],a[k],b[k],b[i])
   }
  }
  plate(palette.at(-1),...rows[0]);plate(palette.at(-1),...rows.at(-1))
 }
 // A section is [fore/aft station, half width, keel, crown, centreline offset].
 function hull(stations,base,side,shoulder,top){
  const profile=[[-.74,0],[-1,.27],[-1,.69],[-.69,1],[.69,1],[1,.69],[1,.27],[.74,0]];
  loft(stations.map(([z,w,l,h,x=0])=>profile.map(([u,v])=>[x+u*w,l+v*(h-l),z])),
   [base,side,shoulder,top,shoulder,side,base,base,side])
 }
 function block(x,y,z,w,h,d,rgb,tilt=0){
  shape(new T.BoxGeometry(w,h,d).rotateX(tilt).translate(x,y,z),rgb)
 }
 function strut(a,b,r,rgb,slices=9){
  const u=new V(...a),v=new V(...b),axis=v.clone().sub(u),mid=u.lerp(v,.5);
  const g=new T.CylinderGeometry(r,r,axis.length(),slices);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),axis.normalize()));
  shape(g.translate(mid.x,mid.y,mid.z),rgb)
 }
 function tube(line,r,rgb,segments=16){
  shape(new T.TubeGeometry(new T.CatmullRomCurve3(line.map(v=>new V(...v))),segments,r,6,false),rgb)
 }
 function drum(y,r,h,rgb){
  shape(new T.CylinderGeometry(r,r,h,24).translate(0,y,0),rgb)
 }
 // Draw the race livery as vector strokes on the actual panels. No canvas,
 // downloaded font, UV atlas or fallback logo needed in the offline build.
 function mark(map,rgb,numberOnly=false){
  const bars=[[0,0,4,1.2],[1.35,1,2.65,6],[5,0,6.25,6],[7.75,0,9,6],[6,2.4,8,3.6],
   [10,0,11.25,5],[12.75,0,14,5],[10,4.8,14,6]];
  const digits=[[0,0,4,1.2],[0,4.8,4,6],[0,1.2,1.2,4.8],[2.8,1.2,4,4.8],[5.2,0,7.6,1.2],[6.25,1.2,7.6,6]];
  const spans=numberOnly?digits:bars.concat(digits.map(([x,y,u,v])=>[x+16,y,u+16,v]));
  const at=(x,y)=>map((x+.16*(6-y))/(numberOnly?8.6:24.6)-.5,y/6-.5);
  for(const [x,y,u,v] of spans)plate(rgb,at(x,y),at(u,y),at(u,v),at(x,v))
 }

 // Carbon tub, skid plate and a raised central spine.
 hull([[-1.74,.41,.225,.36],[-1.28,.48,.175,.47],[-.54,.61,.15,.58],
  [.52,.62,.15,.56],[1.16,.48,.19,.49],[1.63,.51,.27,.47]],ink,carbon,alloy,ink);
 hull([[-1.73,.35,.32,.46],[-1.44,.49,.36,.58],[-.82,.54,.36,.71],
  [-.42,.65,.34,.8],[.42,.65,.36,.83],[.9,.52,.41,.78],[1.5,.5,.39,.68]],
  plum,violet,iris,iris);
 // Solid ivory nose, two diagonal rally stripes and a low gold splitter.
 hull([[-1.765,.29,.36,.475],[-1.42,.38,.49,.62],[-.68,.36,.64,.765]],plum,ivory,ivory,ivory);
 for(const [z,y,u,v] of [[-1.765,.48,-1.42,.625],[-1.42,.625,-.68,.77]]){
  plate(iris,[-.085,y,z],[.043,y,z],[.043,v,u],[-.085,v,u]);
  plate(gold,[.065,y,z],[.112,y,z],[.112,v,u],[.065,v,u])
 }
 tube([[-.54,.29,-1.54],[-.43,.26,-1.75],[0,.25,-1.78],[.43,.26,-1.75],[.54,.29,-1.54]],.036,gold);
 // Smoked glass sensor blister with a bright edge, thick rear buttresses and
 // a reflective roof strip. The drone has no windscreen pillars or driver.
 const dome=[[-.84,.36,.67,.744],[-.54,.454,.72,.979],[-.21,.47,.76,1.124],
  [.23,.46,.76,1.13],[.53,.408,.73,1.046],[.795,.36,.712,.84]];
 hull(dome,ink,glass,0x344360,0x263552);
 hull([[-.26,.335,1.082,1.134],[-.14,.399,1.084,1.162],
  [.207,.4,1.09,1.167],[.365,.352,1.06,1.13]],plum,iris,ivory,ivory);
 for(const s of sides){
  tube(dome.map(([z,w,l,h])=>[s*w*.695,h+.006,z]),.022,ivory);
  tube([[-.01+s*.46,.8,-.53],[s*.46,.846,.08],[s*.434,.864,.44],[s*.35,.764,.85]],.021,gold);
  tube([[s*.47,.588,.79],[s*.435,.874,.51],[s*.36,1.11,.295],[s*.29,1.13,.233]],.041,iris);
  plate(0x5a6c85,[s*.46,.896,-.48],[s*.457,.875,-.44],[s*.47,.875,.075],[s*.47,.904,-.074]);
  // Undercut side pontoons. Race numbers follow the flat outer flank.
  hull([[-.705,.083,.303,.488,s*.537],[-.473,.147,.247,.685,s*.597],
   [.43,.147,.247,.685,s*.597],[.708,.087,.33,.594,s*.533]],plum,ivory,ivory,iris);
  mark((u,v)=>[s*.747,.455-v*.142,-.138-s*u*.26],violet,true);
  for(let i=0;i<3;i++){
   const z=.12+i*.09;
   plate(ink,[s*.747,.392,z],[s*.747,.392,z+.05],[s*.747,.544,z+.123],[s*.747,.544,z+.073])
  }
  tube([[s*.527,.252,-.747],[s*.703,.233,-.59],[s*.744,.219,-.37],[s*.744,.219,.375],[s*.71,.233,.564],[s*.52,.275,.78]],.04,gold);
  // Raised front wheel brows, edges above the turning envelope.
  const brow=[[-1.58,.59],[-1.39,.774],[-1.18,.845],[-.96,.826],[-.694,.679]];
  for(let i=1;i<brow.length;i++){
   const [a,b]=brow[i-1],[u,v]=brow[i];
   plate(iris,[s*.514,b-.061,a],[s*.91,b,a],[s*.91,v,u],[s*.514,v-.061,u]);
   plate(plum,[s*.91,b,a],[s*.91,b-.049,a],[s*.91,v-.049,u],[s*.91,v,u]);
   plate(gold,[s*.787,b-.014,a],[s*.841,b-.005,a],[s*.841,v-.005,u],[s*.787,v-.014,u])
  }
  strut([s*.4,.51,-1.25],[s*.57,.773,-1.15],.036,carbon);
  // Front bumper lamp housings.
  tube([[s*.156,.436,-1.745],[s*.35,.492,-1.684],[s*.497,.522,-1.522]],.066,ink,10);
  // A rear haunch with a deep louvred recess over the gearbox.
  hull([[.495,.071,.533,.842,s*.406],[.94,.116,.558,.911,s*.478],
   [1.355,.124,.527,.828,s*.474],[1.61,.073,.506,.721,s*.443]],plum,violet,iris,ivory);
  tube([[s*.374,.812,.675],[s*.36,.85,.986],[s*.322,.744,1.479]],.023,gold);
 }
 hull([[.66,.384,.674,.814],[1.003,.396,.674,.836],[1.512,.405,.541,.701]],carbon,ink,carbon,ink);
 for(let i=0;i<5;i++)block(0,.84-.026*i,.988+.106*i,.63,.035,.061,alloy,.25);
 // Visible rear light bar, diffuser fins, towing loop and dual thrusters.
 hull([[1.422,.495,.355,.697],[1.63,.554,.412,.652],[1.677,.475,.448,.622]],ink,ink,carbon,violet);
 for(let i=-2;i<=2;i++)block(i*.114,.29,1.553,.03,.176,.38,ink,-.14);
 tube([[-.082,.337,1.68],[-.073,.26,1.727],[0,.236,1.739],[.073,.26,1.727],[.082,.337,1.68]],.023,gold);
 for(const s of sides){
  strut([s*.404,.331,1.372],[s*.404,.383,1.72],.134,carbon,16);
  strut([s*.404,.375,1.653],[s*.404,.386,1.737],.119,alloy,16);
  strut([s*.404,.378,1.695],[s*.404,.39,1.748],.094,ink,16);
  tube([[s*.03,.562,1.678],[s*.322,.562,1.678],[s*.492,.612,1.659],[s*.539,.667,1.494]],.066,carbon,12)
 }

 // Four exposed double-wishbones, driveshafts and gold helical dampers.
 for(const s of sides)for(const z of [-axle,axle]){
  strut([s*.374,.376,z],[s*.83,.376,z],.054,alloy);
  for(const h of [.299,.47])for(const q of sides)
   strut([s*.344,h,z+q*.252],[s*.738,h+.015,z],.026,h>.4?carbon:silver);
  const a=new V(s*.65,.33,z+.15),b=new V(s*.437,.748,z+.15);
  strut(a.toArray(),b.toArray(),.041,ink);
  const axis=b.clone().sub(a).normalize(),u=new V(0,0,1),v=axis.clone().cross(u);
  const coil=[];
  for(let i=0;i<=42;i++){
   const t=i/42,theta=5*t*tau;
   coil.push(a.clone().lerp(b,.11+.83*t).addScaledVector(u,.055*Math.cos(theta)).addScaledVector(v,.055*Math.sin(theta)).toArray())
  }
  tube(coil,.014,gold,42);
  strut(b.toArray(),b.clone().addScaledVector(axis,-.065).toArray(),.067,alloy)
 }
 // Swept foil section, two rearward leaning struts and a chamfered endplate.
 for(const s of sides){
  strut([s*.291,.554,1.28],[s*.352,.976,1.57],.037,carbon);
  strut([s*.291,.528,1.585],[s*.352,.976,1.57],.038,carbon);
  const outline=[[1.303,.994],[1.616,1.085],[1.774,1.065],[1.735,.882],[1.425,.914]];
  loft([.851,.895].map(x=>outline.map(([z,y])=>[s*x,y,z])),[ivory,ivory,honey,plum,plum,iris]);
  plate(gold,[s*.897,1.022,1.497],[s*.897,1.047,1.729],[s*.897,.982,1.668],[s*.897,.964,1.474])
 }
 const foilY=z=>1.04-.15*(z-1.34);
 loft([-.865,.865].map(x=>[[x,.984,1.313],[x,1.04,1.34],[x,foilY(1.746),1.746],
  [x,.919,1.746],[x,.936,1.445]]),[gold,ivory,ivory,carbon,carbon,ivory]);
 mark((u,v)=>[u*1.02,foilY(1.546+.281*v)+.004,1.546+.281*v],violet);
 for(const s of sides)for(let k=0;k<2;k++){
  const x=s*(.6+k*.113),z=1.353,w=s*(k?.053:.097);
  plate(k?gold:iris,[x,foilY(z)+.004,z],[x+w,foilY(z)+.004,z],[x+w+s*.085,foilY(1.742)+.004,1.742],[x+s*.085,foilY(1.742)+.004,1.742])
 }
 // Fixed pedestal for the spinning multi-aperture lidar.
 drum(1.175,.194,.055,carbon);drum(1.213,.162,.041,gold);
 attach(body,'复合车壳 · 双叉臂 · 尾翼');

 drum(1.294,.158,.13,glass);drum(1.367,.168,.035,ivory);drum(1.395,.125,.022,iris);
 for(let i=0;i<5;i++){
  const t=i*tau/5;
  shape(new T.BoxGeometry(.101,.057,.021).translate(0,1.29,.156).rotateY(t),cyan);
  shape(new T.BoxGeometry(.047,.007,.108).translate(0,1.409,.067).rotateY(t),gold)
 }
 const lidar=attach(body,'旋转激光雷达');
 for(const s of sides){
  tube([[s*.167,.451,-1.807],[s*.338,.509,-1.744],[s*.508,.535,-1.58]],.027,0xe9ffff,10);
  tube([[s*.03,.572,1.734],[s*.315,.572,1.734],[s*.5,.631,1.707],[s*.573,.68,1.523]],.034,0xff163e,12);
  tube([[s*.064,.582,1.763],[s*.318,.582,1.763],[s*.49,.635,1.738]],.012,0xffb492,8);
  for(let i=0;i<3;i++)block(s*(.205+.077*i),.493,1.69,.049,.026,.024,0xff6331);
  shape(new T.TorusGeometry(.074,.014,6,18).translate(s*.404,.39,1.748),0x39dafd)
 }
 attach(body,'双带尾灯 · 日行灯',finish(),light);

 // Barrel-shaped sidewall and offset herringbone lugs. Local X is the axle
 // and the outside face is +X. Mirror the complete wheel on the left.
 const tire=[ [.194,-.124],[.25,-.165],[.315,-.165],[.351,-.141],[.364,-.106],
  [.364,.106],[.351,.141],[.315,.165],[.25,.165],[.194,.124],[.194,-.124] ];
 shape(new T.LatheGeometry(tire.map(pt=>new T.Vector2(...pt)),32).rotateZ(-pi/2),rubber);
 for(let i=0;i<24;i++)for(const s of sides){
  const t=i*tau/24+(s===1?.042:0);
  shape(new T.BoxGeometry(.163,.029,.058).rotateY(s*.34).translate(.078*s,.364,0).rotateX(t),tread)
 }
 function wheelRing(x,r,width,rgb){
  shape(new T.TorusGeometry(r,width,6,32).rotateY(pi/2).translate(x,0,0),rgb)
 }
 wheelRing(.164,.293,.009,carbon);wheelRing(.148,.218,.024,alloy);wheelRing(.168,.222,.011,gold);
 strut([-.135,0,0],[.096,0,0],.211,ink,24);
 wheelRing(.102,.148,.026,0x595365);
 for(let i=0;i<6;i++){
  const angle=i*tau/6;
  shape(new T.BoxGeometry(.049,.181,.042).translate(.13,.137,0).rotateX(angle),silver);
  shape(new T.BoxGeometry(.02,.132,.027).translate(.155,.128,0).rotateX(angle+.126),iris);
  shape(new T.CylinderGeometry(.011,.011,.02,6).rotateZ(pi/2).translate(.183,.055,0).rotateX(angle),alloy)
 }
 strut([.06,0,0],[.176,0,0],.079,violet,12);
 strut([.176,0,0],[.19,0,0],.034,gold,6);
 const wheelGeometry=finish(),wheels=[];
 const tyreMaterial=new T.MeshPhongMaterial({vertexColors:true,shininess:23,specular:0x14141b,side:T.DoubleSide});
 for(const z of [-axle,axle])for(const s of sides){
  const pivot=new T.Group();pivot.position.set(s*track,radius,z);root.add(pivot);
  const wheel=attach(pivot,(z<0?'前':'后')+(s>0?'右':'左')+'轮',wheelGeometry,tyreMaterial);
  wheel.scale.x=s;wheels.push({s,front:z<0,pivot,wheel})
 }

 // Vertex-alpha contact patches. The campus only refreshes its sunlight
 // depth map at intervals, so the racer never leaves a stale shadow behind.
 function fadeMesh(parent,name,glow,build){
  const pos=[],rgba=[],indices=[];
  function ring(x,y,z,w,h,rgb,alpha,flat=false){
   const start=pos.length/3,color=new T.Color(rgb);
   for(let i=0;i<24;i++){
    const a=i*tau/24,u=w*Math.cos(a),v=h*Math.sin(a);
    pos.push(x+u,y+(flat?0:v),z+(flat?v:0));rgba.push(color.r,color.g,color.b,alpha)
   }
   return start
  }
  function join(a,b){
   for(let i=0;i<24;i++){
    const j=(i+1)%24;indices.push(a+i,b+i,b+j,a+i,b+j,a+j)
   }
  }
  build(ring,join);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgba,4));
  g.setIndex(indices);
  const m=new T.MeshBasicMaterial({transparent:true,vertexColors:true,depthWrite:false,side:T.DoubleSide,
   blending:glow?T.AdditiveBlending:T.NormalBlending,toneMapped:false});
  m.forceSinglePass=true;
  return attach(parent,name,g,m)
 }
 const shadow=fadeMesh(root,'贴地阴影',false,(ring,join)=>{
  function ellipse(x,z,w,d,strength){
   const disc=(scale,a)=>ring(x,.012,z,w*scale,d*scale,0x12091f,a,true);
   const mid=disc(.62,.78*strength);join(disc(0,strength),mid);join(mid,disc(1,0))
  }
  ellipse(0,0,.971,1.79,.55);
  for(const s of sides)for(const z of [-axle,axle])ellipse(s*.755,z,.224,.395,.72)
 });
 shadow.renderOrder=-1;
 const glow=fadeMesh(body,'加速流光',true,(ring,join)=>{
  for(const s of sides){
   const x=s*.404;
   join(ring(x,.39,0,0,0,0xbaffff,1),ring(x,.39,.022,.22,.22,0x3adfff,0));
   join(ring(x,.39,0,.091,.091,0x22cfff,.86),ring(x,.416,.65,.012,.01,0x9023ff,0));
   join(ring(x,.39,0,.06,.06,0xffffff,1),ring(x,.407,.42,.003,.003,0x82eaff,0))
  }
 });
 glow.position.z=1.75;glow.scale.z=.001;glow.visible=false;
 let steering=0,heave=0,pitch=0,previous=0,scan=0,charge=0;
 function update(dt,speed,steer,boost,time){
  const step=Math.max(0,Math.min(dt,.12)),motion=Math.min(1,Math.abs(speed)/12);
  const blend=1-Math.exp(-step*11);
  steering+=(Math.max(-1,Math.min(1,steer))-steering)*blend;
  // Ackermann steering and different path lengths on the inside/outside.
  const tangent=Math.tan(steering*.49);
  for(const {pivot,wheel,front,s} of wheels){
   const ratio=1-s*track*tangent/(2*axle);
   if(front)pivot.rotation.y=-Math.atan2(tangent,ratio);
   const distance=speed*step*(front?Math.hypot(tangent,ratio):ratio);
   wheel.rotation.x=(wheel.rotation.x-distance/radius)%tau
  }
  const accel=step?Math.max(-1,Math.min(1,(speed-previous)/(step*11))):0;
  previous=speed;
  pitch+=((accel*.028+(boost?.012:0))-pitch)*blend;
  heave+=(motion*.012*Math.sin(time*19)-heave)*blend;
  // The wheel centres stay planted. Acceleration lifts the nose, cornering
  // loads the outboard side and the sprung mass settles after a stop.
  body.position.y=heave;
  body.rotation.set(pitch+motion*.004*Math.sin(time*8),0,steering*motion*.053);
  scan=(scan+step*(5.4+motion*4.1))%tau;lidar.rotation.y=scan;
  charge+=((boost?1:0)-charge)*(1-Math.exp(-step*19));
  glow.visible=charge>.025;glow.material.opacity=charge;
  glow.scale.z=glow.visible?.45+charge*(.76+.14*Math.sin(time*45)):.001;
  light.color.setRGB(1+Math.max(0,-accel)*.5,1+charge*.35,1+charge*.65)
 }
 return {root,update}
}
if(typeof module!=='undefined'&&module.exports)module.exports=createRover;
