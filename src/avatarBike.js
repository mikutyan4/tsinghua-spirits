'use strict';
// Metres. +Z is forward, with the origin on the road under the saddle.
// Seat carries the player's model, independently of the steering column.
const AvatarBike=(()=>{
 function create(T){
  const pi=Math.PI,tau=2*pi,V=T.Vector3;
  const gold=0xffbb16,teal=0x10505a,wire=0x26414a,rubber=0x152931,
   steel=0xbac8cc,pale=0xffefbb,orange=0xff7817;
  const radius=.335,rear=-.30,front=.74,axle=.13;
  const resources=new Set();
  const paint=new T.MeshPhongMaterial({vertexColors:true,specular:0x222629,shininess:39});
  resources.add(paint);
  function group(parent,name,x,y,z){
   const o=new T.Group();o.name=name;o.position.set(x,y,z);parent?.add(o);return o
  }
  const root=group(null,'校园共享单车',0,0,0);
  const frame=group(root,'转弯倾角',0,0,0);
  const seat=group(frame,'坐垫',0,.92,0);
  const fork=group(frame,'转向柱',0,radius,front);
  // One indexed draw per moving part. Both wheels and both footboards
  // share buffers. Only geometry created here is released on dismount.
  function batch(parent,name,build,material=paint){
   const p=[],n=[],col=[],ix=[];
   function part(g,color){
    const base=p.length/3,c=new T.Color(color),v=g.attributes.position;
    p.push(...v.array);n.push(...g.attributes.normal.array);
    for(let i=0;i<v.count;i++)col.push(c.r,c.g,c.b);
    for(const i of g.index.array)ix.push(base+i)
   }
   function box(x,y,z,w,h,d,c,pitch=0,roll=0){
    part(new T.BoxGeometry(w,h,d).rotateX(pitch).rotateZ(roll).translate(x,y,z),c)
   }
   function oval(x,y,z,w,h,d,c){
    part(new T.SphereGeometry(1,16,10).scale(w,h,d).translate(x,y,z),c)
   }
   function rod(a,b,r,c,sides=8){
    const start=new V(...a),end=new V(...b),dir=end.clone().sub(start),mid=start.lerp(end,.5);
    const g=new T.CylinderGeometry(r,r,dir.length(),sides);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),dir.normalize()));
    part(g.translate(mid.x,mid.y,mid.z),c)
   }
   function tube(pts,r,c,steps=14,closed=false){
    const path=new T.CatmullRomCurve3(pts.map(v=>new V(...v)),closed);
    part(new T.TubeGeometry(path,steps,r,7,closed),c)
   }
   // In the wheel plane, measure angles from the top towards the front.
   function arc(x,y,z,r,t,c,min=0,max=tau,width=t){
    const g=new T.TorusGeometry(r,t,8,Math.ceil((max-min)*8),max-min);
    part(g.rotateY(-pi/2).rotateX(max-pi/2).scale(width/t,1,1).translate(x,y,z),c)
   }
   build({box,oval,rod,tube,arc});
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
   geo.setAttribute('normal',new T.Float32BufferAttribute(n,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
   geo.setIndex(ix);resources.add(geo);
   const mesh=new T.Mesh(geo,material);mesh.name=name;mesh.receiveShadow=true;
   parent.add(mesh);return mesh
  }
  const backWheel=batch(frame,'后轮',({arc,box,rod})=>{
   arc(0,0,0,.311,.024,rubber);
   arc(0,0,0,.281,.013,gold,0,tau,.019);
   rod([-.055,0,0],[.055,0,0],.042,teal,20);
   for(const s of [-1,1]){
    arc(.020*s,0,0,.301,.0029,pale);
    rod([s*.026,0,0],[s*.033,0,0],.047,gold,20);
    box(.002,.207*s,0,.016,.067,.025,orange);
    rod([0,0,s*.251],[0,0,s*.28],.005,wire)
   }
   for(let i=0;i<24;i++){
    const a=i*tau/24,b=a+(i%4<2?.62:-.62);
    rod([i%2?.029:-.029,.035*Math.cos(b),.035*Math.sin(b)],
        [0,.273*Math.cos(a),.273*Math.sin(a)],.0027,steel,5)
   }
  });
  const frontWheel=backWheel.clone();frontWheel.name='前轮';fork.add(frontWheel);
  backWheel.position.set(0,radius,rear);
  batch(frame,'车架与后座',({arc,box,oval,rod,tube})=>{
   const hub=[0,.296,axle],post=[0,.744,.032];
   tube([hub,[0,.352,.33],[0,.54,.511],[0,.69,.64]],.039,gold);
   rod([0,.484,.087],[0,.394,.388],.018,teal);
   rod(hub,post,.026,gold);
   rod(post,[0,.867,0],.018,steel);
   rod([0,.727,.035],[0,.768,.027],.031,teal);
   oval(0,.878,-.02,.135,.042,.123,rubber);
   oval(0,.871,.066,.072,.035,.134,rubber);
   oval(0,.856,-.019,.13,.018,.118,teal);
   rod([0,.636,.659],[0,.801,.615],.038,teal);
   rod([0,.665,.652],[0,.789,.619],.0395,gold);
   arc(0,radius,rear,.351,.009,gold,-1.65,1.13,.038);
   arc(0,radius,rear,.36,.004,teal,-1.63,1.1,.012);
   for(const s of [-1,1]){
    const end=[s*.049,radius,rear];
    rod(end,[s*.015,.297,axle],.014,gold);
    rod(end,[s*.025,.72,.036],.013,gold);
    rod([s*.075,.716,-.488],[s*.075,.716,.027],.009,wire);
    rod(end,[s*.075,.716,-.43],.007,wire);
    rod(end,[s*.036,.411,-.643],.005,steel);
    rod(end,[s*.062,.612,-.11],.01,teal);
    box(s*.05,.58,-.094,.042,.115,.09,wire,-.57)
   }
   for(let i=0;i<6;i++)rod([-.075,.716,-.48+i*.092],[.075,.716,-.48+i*.092],.006,wire);
   box(0,.623,-.123,.14,.076,.088,teal,-.57);
   box(0,.698,-.506,.137,.071,.026,rubber);
   box(0,.699,-.523,.11,.049,.012,0xe83c2a);
   box(0,.706,-.532,.088,.009,.008,0xff957a);
   box(0,.316,-.65,.074,.104,.018,wire,-.18);
   // Chain runs along the right side of the bike (local -X).
   for(const s of [-1,1])rod([-.068,radius+.041*s,rear],[-.068,.296+.093*s,axle],.007,wire);
   rod([-.077,radius,rear],[-.056,radius,rear],.045,steel,16);
   rod([-.078,.412,axle],[-.078,.389,rear],.017,gold)
  });
  batch(fork,'车把与车篮',({arc,box,oval,rod,tube})=>{
   // All locations here are relative to the front axle.
   arc(0,0,0,.35,.009,gold,-1.23,.73,.036);
   for(const s of [-1,1]){
    tube([[s*.047,0,0],[s*.057,.08,-.037],[s*.05,.217,-.071],[s*.021,.327,-.088]],.016,gold);
    rod([s*.05,0,0],[s*.108,.46,.101],.006,wire);
    const grip=x=>[s*x,.72+.04*(x-.17),-.161-.25*(x-.17)];
    tube([[0,.673,-.118],[s*.076,.673,-.118],[s*.106,.689,-.12],grip(.176)],.014,gold);
    rod(grip(.155),grip(.311),.021,rubber,14);
    for(const x of [.165,.298])rod(grip(x),grip(x+.01),.022,gold,14);
    tube([grip(.16),[s*.175,.725,-.103],[s*.212,.729,-.092],[s*.275,.718,-.113]],.006,steel);
    tube([grip(.166),[s*.152,.708,-.09],[s*.093,.577,-.079],[s*.03,.34,-.101]],.004,rubber)
   }
   rod([0,.455,-.123],[0,.624,-.164],.019,steel);
   rod([0,.624,-.164],[0,.673,-.118],.021,teal);
   rod([-.043,.673,-.118],[.043,.673,-.118],.024,teal);
   oval(.137,.742,-.135,.029,.023,.029,gold);
   box(0,.394,-.066,.077,.069,.058,teal);
   box(0,.395,-.035,.064,.051,.009,pale);
   // Flared wire basket with rolled edges, matching the first-person view.
   const rim=(t,x,z)=>[x*(.147+.043*t),.461+.208*t,.092+z*(.107+.038*t)];
   for(let j=0;j<=4;j++){
    const pts=[[-1,-.77],[-.88,-1],[.88,-1],[1,-.77],[1,.77],[.88,1],[-.88,1],[-1,.77]];
    tube(pts.map(([x,z])=>rim(j/4,x,z)),j===4?.007:.0035,wire,32,true)
   }
   for(const s of [-1,1])for(let i=-4;i<=4;i++){
    rod(rim(0,.2*i,s),rim(1,.2*i,s),.003,wire,5);
    if(i%2===0)rod(rim(0,s,.2*i),rim(1,s,.2*i),.003,wire,5)
   }
   box(0,.459,.092,.29,.016,.214,wire);
   box(0,.57,.23,.18,.099,.015,gold,.16);
   box(0,.57,.243,.061,.061,.013,teal,.16,pi*.25);
   box(0,.57,.252,.028,.028,.009,pale,.16,pi*.25)
  });
  const crank=batch(frame,'曲柄',({arc,rod})=>{
   rod([-.091,0,0],[.091,0,0],.022,teal);
   arc(-.068,0,0,.093,.009,wire);
   for(let i=0;i<5;i++)rod([-.068,0,0],[-.068,.093*Math.sin(i*tau/5),.093*Math.cos(i*tau/5)],.009,wire);
   for(const s of [-1,1]){
    rod([s*.085,0,0],[s*.085,0,s*.162],.014,steel);
    rod([s*.085,0,s*.162],[s*.124,0,s*.162],.011,wire)
   }
  });
  crank.position.set(0,.296,axle);
  const left=batch(crank,'左踏板',({box})=>{
   box(0,0,0,.097,.027,.071,rubber);
   for(const s of [-1,1])box(0,0,s*.036,.077,.012,.004,orange)
  });
  const right=left.clone();right.name='右踏板';crank.add(right);
  left.position.set(.136,0,.162);right.position.set(-.136,0,-.162);
  // Static sun depth is cached while walking. A feathered footprint avoids
  // leaving a frozen bike shadow on the road between updates.
  const positions=[],colors=[],indices=[];
  for(const [z,w,d,opacity] of [[.16,.27,.92,.24],[front,.094,.21,.51],[rear,.094,.21,.51]]){
   const i=positions.length/3;
   positions.push(0,.008,z);colors.push(.019,.012,.023,opacity);
   for(let j=0;j<18;j++){
    positions.push(w*Math.sin(j*tau/18),.008,z+d*Math.cos(j*tau/18));
    colors.push(.019,.012,.023,0);indices.push(i,i+1+j,i+1+(j+1)%18)
   }
  }
  const footprint=new T.BufferGeometry();
  footprint.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  footprint.setAttribute('color',new T.Float32BufferAttribute(colors,4));
  footprint.setIndex(indices);
  const shade=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false});
  resources.add(footprint);resources.add(shade);
  root.add(new T.Mesh(footprint,shade));
  const axis=new V(0,1,-.265).normalize();
  let bend=0;
  function update({dt,distance=0,turn=0}){
   // Roll without slipping, and keep both pedal platforms horizontal.
   const wheel=(backWheel.rotation.x+distance/radius)%tau;
   frontWheel.rotation.x=backWheel.rotation.x=wheel;
   crank.rotation.x=(crank.rotation.x+distance/(radius*2.45))%tau;
   left.rotation.x=right.rotation.x=-crank.rotation.x;
   const speed=Math.abs(distance)/Math.max(dt,.001);
   bend+=(Math.min(1,speed/4)*Math.max(-1,Math.min(1,turn))-bend)*(1-Math.exp(-dt*10));
   frame.rotation.z=.145*bend;
   fork.quaternion.setFromAxisAngle(axis,-.26*bend);
   return frame.rotation.z
  }
  function dispose(){
   root.removeFromParent();
   for(const resource of resources)resource.dispose();
   resources.clear()
  }
  return {root,seat,update,dispose}
 }
 return {create}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=AvatarBike;
