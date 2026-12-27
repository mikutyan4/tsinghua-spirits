'use strict';
// The walking scene and the photography game own separate copies of this rig.
// Local +X points towards the bill, Y is vertical, Z runs across the wings.
function buildPondBirds(T,root,seed){
 const V=T.Vector3,pi=Math.PI,sin=Math.sin,cos=Math.cos,water=-.92;
 const dark=0x182032,ink=0x0b1021,ivory=0xfff9e5,gold=0xffb62f;
 const plumage=new T.MeshLambertMaterial({vertexColors:true,emissive:0x070609});
 function group(parent,name,x=0,y=0,z=0){
  const o=new T.Group();o.name=name;o.position.set(x,y,z);parent.add(o);return o
 }

 // Loft elliptical cross-sections along a centreline. A painted joint is
 // batched into one indexed mesh, including the tiny markings on the feathers.
 function part(parent,x,y,z,paint){
  const pos=[],color=[],idx=[],tint=new T.Color();
  function loft(c,sections,n=10){
   for(let k=0;k<sections.length;k++){
    const [a,b,d,h,w=h]=sections[k],start=pos.length/3;
    const lo=sections[Math.max(0,k-1)],hi=sections[Math.min(sections.length-1,k+1)];
    const axis=new V(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2]).normalize();
    const up=Math.abs(axis.z)>.999?new V(0,1,0):new V(-axis.y,axis.x,0).normalize();
    const across=new V().crossVectors(axis,up);
    tint.setHex(Array.isArray(c)?c[k]:c);
    for(let i=0;i<n;i++){
     const u=2*pi*i/n,v=h*cos(u),l=w*sin(u);
     pos.push(a+v*up.x+l*across.x,b+v*up.y+l*across.y,d+v*up.z+l*across.z);
     const shine=.89+.11*cos(u);
     color.push(tint.r*shine,tint.g*shine,tint.b*shine);
     if(k){
      const p=start+i,q=start+(i+1)%n;
      idx.push(p-n,q-n,p,q-n,q,p)
     }
    }
   }
  }
  function oval(c,x,y,z,a,b=a,d=a,n=12){
   const rings=[];
   for(let i=0;i<=n;i++){
    const u=pi*(i/n-.5),r=Math.max(.001,cos(u));
    rings.push([x+a*sin(u),y,z,r*b,r*d])
   }
   loft(c,rings,n)
  }
  function feather(c,a,b,h,w=h){
   const point=(f,r)=>[...a.map((v,i)=>v+(b[i]-v)*f),h*r,w*r];
   loft(c,[point(0,.01),point(.23,.85),point(.51,1),point(.86,.43),point(1,.01)],8)
  }
  function eyes(x,y,z,r,rim){
   for(const s of [-1,1]){
    oval(rim,x,y,s*z,r*1.32,r*1.32,r*.55,8);
    oval(ink,x,y,s*(z+.32*r),r,r,r*.56,8);
    oval(0xffffff,x+.32*r,y+.34*r,s*(z+.79*r),.26*r,.26*r,.16*r,6)
   }
  }
  paint({loft,oval,feather,eyes});
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(color,3));
  g.setIndex(idx);g.computeVertexNormals();
  const mesh=new T.Mesh(g,plumage);
  mesh.position.set(x,y,z);parent.add(mesh);return mesh
 }
 function ripple(){
  const ring=new T.Mesh(new T.RingGeometry(.977,1,48),new T.MeshBasicMaterial({
   color:0xc6faef,transparent:true,depthWrite:false
  }));
  ring.rotation.x=-pi/2;ring.renderOrder=6;root.add(ring);
  return (x,z,f,size)=>{
   ring.visible=f>=0&&f<1;
   if(!ring.visible)return;
   ring.position.set(x,water+.011,z);ring.scale.setScalar(.07+size*f);
   ring.material.opacity=.42*(1-f)
  }
 }

 // Mallard. The head pivots from the breast when feeding. The wake trails
 // from previously occupied points on the swimming path, not from the camera.
 const duck=group(root,'绿头鸭');
 const breast=part(duck,0,0,0,({oval,loft,feather})=>{
  loft([dark,0x34303a,0xc6bbb0,0xe8dfce,0x96513a,0x733923],[
   [-.37,.116,0,.002],[-.25,.06,0,.082,.084],[-.155,.048,0,.119,.132],
   [.085,.054,0,.148,.147],[.21,.065,0,.119,.11],[.268,.063,0,.004]],16);
  oval(0x8c452b,.168,.115,0,.105,.111,.105);
  for(const s of [-1,1]){
   feather(0xa78b6c,[.146,.126,s*.075],[-.306,.157,s*.064],.082,.066);
   feather(0x463e48,[.09,.112,s*.113],[-.282,.12,s*.112],.049,.028);
   feather(ivory,[.06,.113,s*.134],[-.225,.111,s*.128],.033,.021);
   feather(0x244caf,[.046,.113,s*.14],[-.202,.113,s*.133],.024,.019);
   feather(0xeee3d1,[-.18,.112,s*.07],[-.354,.156,s*.03],.025,.034);
   for(let j=0;j<4;j++)feather(j%2?0x756459:0xd3c3a6,[.06,.161,s*(.078-.011*j)],[-.22,.186+j*.003,s*(.098-.02*j)],.015,.021)
  }
  loft(ink,[[-.211,.15,0,.019],[-.27,.205,0,.018],[-.304,.191,0,.014],[-.292,.164,0,.004]])
 });
 const drake=part(breast,.174,.159,0,({oval,loft,eyes})=>{
  const green=0x026952;
  loft([0x804127,0x713421,ivory,ivory,green,green],[[0,0,0,.079],[.002,.053,0,.073],[.002,.055,0,.075],
   [.003,.073,0,.073],[.004,.075,0,.072],[.006,.139,0,.073]],14);
  oval(green,.028,.161,0,.113,.107,.094,16);
  oval(0x0a514b,.064,.147,0,.08,.066,.081);
  loft([0xe59012,gold,0xffd249,0x633919],[[.098,.142,0,.032,.054],[.144,.13,0,.023,.045],
   [.217,.123,0,.012,.041],[.23,.124,0,.002,.022]],12);
  eyes(.073,.181,.083,.015,0x987038);
  for(const s of [-1,1])oval(0x6f3d23,.16,.147,.021*s,.011,.004,.004,6)
 });
 const wakes=[ripple(),ripple(),ripple()];
 const swimX=a=>-583.33+.93*sin(a)-.18*cos(a),swimZ=a=>312.86-.58*sin(a)-.32*cos(a);
 function swim(t){
  const a=t*.43+seed%6*.31;
  duck.position.set(swimX(a),water,swimZ(a));
  duck.rotation.y=Math.atan2(.58*cos(a)-.32*sin(a),.93*cos(a)+.18*sin(a));
  breast.position.y=.008*sin(t*3.9);
  breast.rotation.x=.051*sin(t*3.05);
  drake.rotation.set(0,.26*sin(t*1.6),.07*sin(3.2*t)-1.22*Math.max(0,cos(t*.89))**12,'YXZ');
  wakes.forEach((wake,i)=>{
   const f=(t*.54+i/3)%1;
   wake(swimX(a-f*.8),swimZ(a-f*.8),f,.65)
  })
 }

 // Egret. The toes rest on a low outcrop. The neck changes from its resting
 // S-curve to an extended fishing pose, ending in a short peck at the surface.
 const egret=group(root,'白鹭',-587.35,water,317.15);
 egret.rotation.y=1.09;
 const chalk=0xfcfcf1;
 part(egret,0,0,0,({loft,feather,oval})=>{
  loft([0x535a5b,0x676e64,0x939180,0xada287],[
   [0,-.27,0,.47,.31],[0,.012,0,.39,.27],[0,.102,0,.223,.172],[0,.112,0,.02,.017]],9);
  oval(0x757866,-.29,.006,.207,.186,.083,.12,7);
  for(const s of [-1,1]){
   const z=s*.043;
   loft(0x322e27,[[.024,.47,z,.025],[-.051,.28,z,.012],[-.041,.255,z,.011],[.012,.112,z,.009]],8);
   for(let j=-1;j<=1;j++)feather(0xc39434,[.009,.115,z],[j?.082:.112,.105,z+.033*j],.008)
  }
  oval(chalk,.012,.467,0,.267,.144,.125,16);
  for(const s of [-1,1]){
   feather(0xe7effa,[.173,.503,.048*s],[-.348,.446,.059*s],.113,.096);
   for(let i=0;i<7;i++){
    const k=i/6;
    feather(i%2?0xfffef3:0xd0e0ec,[.087,.443+.086*k,s*.104],
     [-.285-k*.098,.382+.147*k,s*(.104-.04*k)],.022,.021)
   }
   feather(chalk,[.184,.507,0],[.159,.308,.08*s],.048,.061)
  }
 });
 const face=part(egret,0,0,0,({oval,loft,eyes,feather})=>{
  oval(chalk,.012,0,0,.102,.075,.07,16);
  loft([0xe0af3d,0x242832,0x111225],[[.052,-.011,0,.029,.038],[.12,-.014,0,.021,.024],[.32,-.02,0,.001]],10);
  eyes(.047,.009,.061,.013,0xf4c842);
  for(const s of [-1,1])feather(chalk,[-.02,.044,0],[-.195,.025,.035*s],.009,.011)
 });
 const neckCurve=new T.CatmullRomCurve3([new V(.172,.473,0),new V(),new V(),new V(),new V()]);
 const neckGeometry=new T.TubeGeometry(neckCurve,16,.05,10,false);
 const neck=new T.Mesh(neckGeometry,plumage);
 const color=new T.Color(chalk),tints=[];
 for(let i=0;i<neckGeometry.attributes.position.count;i++)tints.push(color.r,color.g,color.b);
 neckGeometry.setAttribute('color',new T.Float32BufferAttribute(tints,3));
 neck.frustumCulled=false;egret.add(neck);
 const strike=ripple(),tip=new V(),normal=new V(),origin=new V(),tangent=new V();
 function fish(t){
  const a=t*.92,reach=Math.max(0,cos(a))**12;
  face.position.set(.288+.398*reach,.948-.719*reach+.019*sin(2*t),.025*sin(t*1.8));
  face.rotation.set(0,.26*sin(1.41*t),-.118-.663*reach,'YXZ');
  const p=neckCurve.points;
  p[1].set(.286+.031*reach,.588-.097*reach,0);
  p[2].set(.152+.305*reach,.695-.254*reach,0);
  p[3].set(.148+.448*reach,.858-.531*reach,0);
  p[4].copy(face.position);p[4].x-=.026;
  const {position,normal:normals}=neckGeometry.attributes;
  for(let k=0;k<=16;k++){
   neckCurve.getPoint(k/16,origin);neckCurve.getTangent(k/16,tangent);
   const radius=.05+.051*(1-k/16)**4;
   for(let j=0;j<=10;j++){
    const u=-2*pi*j/10,i=k*11+j;
    normal.set(-tangent.y*cos(u),tangent.x*cos(u),sin(u)).normalize();
    normals.setXYZ(i,normal.x,normal.y,normal.z);
    position.setXYZ(i,origin.x+normal.x*radius,origin.y+normal.y*radius,origin.z+normal.z*radius)
   }
  }
  position.needsUpdate=normals.needsUpdate=true;
  tip.set(.905,0,0).applyQuaternion(egret.quaternion).add(egret.position);
  strike(tip.x,tip.z,(a%(2*pi))/.98,.36)
 }

 // Tenth post on the western rail. Match the span transform and cap height
 // in campus/bridges.js so that the claws have contact even at full zoom.
 const beam=10.7*(20/13-1),angle=Math.atan2(.2205,.9754);
 const post=group(root,'喜鹊',-577.92-1.437*cos(angle)+beam*sin(angle),
  .246+1.59*(1+cos(beam*pi/10.7))+1.257,
  308.05+1.437*sin(angle)+beam*cos(angle));
 post.rotation.y=pi-.58;
 const magpie=group(post,'立姿');
 part(magpie,0,0,0,({loft,feather})=>{
  for(const side of [-1,1]){
   const z=.032*side;
   loft(dark,[[-.016,.132,z,.014],[-.039,.071,z,.008],[-.015,.006,z,.006]],7);
   for(let i=-1;i<=1;i++)feather(ink,[-.025,.007,z],[i?.035:.05,.003,z+.017*i],.005);
   feather(dark,[-.017,.005,z],[-.061,.003,z],.005)
  }
 });
 const back=part(magpie,0,.163,0,({oval,feather})=>{
  oval(ivory,-.017,0,0,.138,.094,.077,16);
  oval(dark,.048,.056,0,.104,.104,.085,14);
  feather(0x112442,[.08,.08,0],[-.215,.01,0],.064,.079)
 });
 const tail=part(back,-.122,.012,0,({feather})=>{
  for(let j=-2;j<=2;j++){
   const tip=-.291+Math.abs(j)*.023;
   feather(j%2?0x14314e:0x116169,[.056,0,0],[tip,-.022,.023*j],.021,.022);
   feather(0x20243b,[-.128,.002,.013*j],[tip-.005,-.026,.023*j],.012,.015)
  }
 });
 const crown=part(back,.076,.102,0,({oval,eyes,loft})=>{
  oval(dark,.022,.021,0,.081,.078,.075,16);
  loft(ink,[[.068,.009,0,.03],[.115,.008,0,.019],[.175,-.002,0,.001]],10);
  eyes(.055,.032,.066,.013,0x59778a)
 });
 const wings=[-1,1].map(s=>part(back,.044,.063,s*.055,({feather,oval})=>{
  feather(0x17386d,[.002,.01,.002*s],[-.266,-.064,s*.014],.047,.025);
  oval(ivory,-.035,.003,.02*s,.071,.041,.025);
  for(let j=0;j<5;j++){
   feather([0x25233e,0x223e76,0x1c527a,0x0c7f87,0x25958e][j],[-.035-j*.013,-.011+j*.005,.027*s],
    [-.253+j*.006,-.077+j*.014,.015*s],.012,.011)
  }
 }));
 function perch(t){
  const hop=(t%6.8)/.27;
  magpie.position.y=hop<1?.087*4*hop*(1-hop):0;
  const settle=Math.max(0,cos(t*1.4))**9;
  back.rotation.z=.046*sin(t*2.3)-.22*settle;
  crown.rotation.set(0,.44*sin(2.3*t)+.12*sin(5.9*t),.12*sin(4.7*t)-.24*settle,'YXZ');
  tail.rotation.z=.25+.13*sin(t*2.5)+.19*settle;
  wings.forEach((wing,i)=>{wing.rotation.y=(i?1:-1)*(.13*settle+5*magpie.position.y)})
 }
 return {duck,egret,post,animate(t){swim(t);fish(t);perch(t)}}
}

// Keep the outdoor flock dormant between visits. No camera or controls here.
function createBirdHabitat({T,scene,layer=0}){
 let root,birds;
 return function habitat(show,t){
  if(!show){
   if(root)root.visible=false;
   return false
  }
  if(!root){
   root=new T.Group();root.name='近春园 · 水岸鸟群';
   birds=buildPondBirds(T,root,0);
   root.traverse(o=>o.layers.set(layer));
   scene.add(root)
  }
  root.visible=true;
  birds.animate(t);
  return true
 }
}

function createBirding({T,root,eye,seed,height}){
 const V=T.Vector3,pi=Math.PI,sin=Math.sin,cos=Math.cos;
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 const {duck,egret,post,animate}=buildPondBirds(T,root,seed);
 // The water's secondary camera keeps its last frame while stationary.
 // Draw moving wildlife only in the primary view, as with the moon carp.
 eye.layers.enable(4);
 root.traverse(o=>o.layers.set(4));
 const station=new V(-579.8,height(-579.8,319.4),319.4);
 const duckShot={obj:duck,h:.15,where:'水面 · 黄嘴绿头'};
 const rockShot={obj:egret,h:.463,offset:.205,where:'岩石 · 白羽长颈'};
 const railShot={obj:post,h:.19,where:'桥栏 · 黑白长尾'};
 const route=seed%2?[duckShot,rockShot,railShot]:[duckShot,railShot,rockShot];
 let yaw=-.49,pitch=-.273,zoom=1,time=seed%79*.21,count=0,score=0,freeze=0;
 function aim({obj,h,offset=0}){
  const p=obj.position,dx=p.x-station.x+offset*cos(obj.rotation.y),dz=station.z-p.z+offset*sin(obj.rotation.y);
  const x=(Math.atan2(dx,dz)-yaw)*cos(pitch),y=Math.atan2(p.y+h-station.y,Math.hypot(dx,dz))-pitch;
  return {dist:Math.hypot(x,y),angle:Math.atan2(x,y)}
 }
 function update(dt,{x=0,y=0,dx=0,dy=0,alt=false,action=false}={}){
  const field=Math.min(1.05,.35/Math.min(1,eye.aspect));
  const short=field*Math.min(1,eye.aspect);
  if(freeze>0&&count<3){
   freeze=Math.max(0,freeze-dt);
   if(!freeze)zoom=1
  }
  const locked=freeze>0||count===3;
  if(!locked){
   time+=dt;
   if(alt)zoom=zoom%3+1;
   yaw=clamp(yaw+(x*dt*.98+dx*.00265)/zoom,-1.71,.75);
   pitch=clamp(pitch+(y*dt*.98-dy*.00265)/zoom,-.7,.64)
  }
  eye.position.copy(station);
  eye.rotation.set(pitch,-yaw,0,'YXZ');
  eye.fov=2*Math.atan(field/zoom)*180/pi;eye.updateProjectionMatrix();
  animate(time);
  const target=route[locked?count-1:count],name=target.obj.name;
  const report={count,total:3,score,metric:zoom+'×',flash:'',hint:name+' · 已定格',ready:false,finish:'',summary:''};
  if(!locked){
   const {dist,angle}=aim(target),error=dist*zoom/short;
   const centred=error<.205;
   report.ready=centred&&zoom>1;
   if(!centred)report.arrow=angle;
   report.hint=name+' · '+(centred?(zoom>1?'按下快门':'变焦至 2×'):target.where);
   if(action&&report.ready){
    const points=100+Math.round(50*(1-error/.205));
    score+=points;count++;freeze=.83;
    report.photo=true;report.species=name;report.points=points;
    report.count=count;report.score=score;
    report.ready=false;report.hint=name+' · 已定格';
    report.flash=name+'  +'+points
   }else if(action){
    const other=route.find(b=>b!==target&&aim(b).dist*zoom<.09);
    report.flash=other?'镜中是'+other.obj.name+'，请找'+name:centred?'先变焦再拍照':'跟随箭头，让'+name+'靠近准星'
   }
  }
  if(count===3){
   report.finish='win';
   report.summary=route.map(b=>b.obj.name).join('、')+' · 观察完成'
  }
  return report
 }
 return {update}
}
if(typeof module!=='undefined'&&module.exports){
 module.exports=createBirding;
 module.exports.createBirdHabitat=createBirdHabitat
}
