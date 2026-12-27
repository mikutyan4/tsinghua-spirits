'use strict';
// Tsinghua campus in metres, +X east, +Z south. Sources and confidence
// for each placement are listed in docs/sites.md. Coordinates are model
// positions. The plaques are simplified reliefs, not scans of original works.
// Stable save id, title, object position & outward yaw, viewing distance,
// collision radii, builder, draw radius, aim height, half width, FOV, caption.
const artLandmarks=[
 [0,'东操 · 无体育，不清华',516,-141.7,.034,18,10.8,.54,'letters',215,1.88,12,44,'东大操场北弯道外侧，灯箱朝向跑道。'],
 [8,'东操 · 为祖国健康工作五十年',604.2,-55.3,-Math.PI/2+.034,75,0,0,null,0,8.3,43,39,'东大操场场内，面向东侧高看台。'],
 [13,'东区体育馆 · 行健',402.3,-46.1,-1.535,11.6,1.68,1.68,'stride',116,2.83,3.63,43,'东大操场西侧，东区体育馆外的广场。'],
 [9,'西操 · 为祖国健康工作五十年',-370.62,27.23,Math.PI/2+.067,37,0,0,null,0,3.8,27,45,'西大操场西沿，老体育馆前的围网上。'],
 [10,'清华学堂 · 悟',-78.9,363.4,-.48,4.93,1.13,.98,'insight',93,1.2,1.85,44,'清华学堂南草坪，旧水利馆校训碑以北。'],
 [3,'旧水利馆 · 校训碑',-76.4,380.1,-1.55,5.9,2.09,.65,'tablet',95,1,2.4,42,'大草坪东南，旧水利馆前、世纪鼎北侧。'],
 [14,'清华世纪鼎',-77.6,395.1,-2.86,9.8,1.48,1.48,'ding',140,1.72,5.2,47,'旧土木馆、旧水利馆前的小广场中央。'],
 [4,'工字厅 · 校训石',-251.7,348,-.84,8.1,3.43,1.56,'rock',100,1.13,4.05,46,'工字厅前的草地，小径东侧。'],
 [15,'清芬挺秀 · 华夏增辉',-224.2,389.3,-.35,6.2,1.93,1.23,'qingfen',96,1.26,2.4,47,'从工字厅过小石桥，到桥南的林间。'],
 [5,'王国维纪念碑',-183.4,386.4,Math.PI/2,5.6,1.32,.85,'wang',95,1.67,1.8,50,'一教北侧，碑名朝东，铭文节选在背面。'],
 [6,'南苑 · 西南联合大学纪念碑',-255.5,497.3,0,6.65,2.46,1.24,'union',113,1.1,2.91,46,'甲所与丙所之间，丙所西南。南面是十六字碑文。'],
 [16,'校河畔 · 西南联大复制碑',84.2,6.9,-Math.PI/4,8.2,2.18,.97,'replica',110,1.96,3.75,47,'新航空馆以北，校河东岸，碑面向西南。'],
 [17,'近春园遗址碑',-537.1,332.1,.14,4.9,1.54,1.02,'ruins',90,1.1,1.96,48,'近春园荷塘环抱的岛上，荷塘月色亭西侧。']
];
function createPublicArt(T,scene,height,freeGround){
 const pi=Math.PI,{sin,cos}=Math;
 const gallery=new T.Group();gallery.name='园中碑刻与体育景观';scene.add(gallery);
 const builders={letters,stride,insight,tablet,ding,rock,qingfen,wang,union,replica,ruins};
 const objects=artLandmarks.map(([id,name,tx,tz,a,d,w,h,kind,r,elevation,half,vfov,detail])=>
  ({id,name,tx,tz,a,d,w,h,build:builders[kind],elevation,half,vfov,detail,r2:r*r,s:sin(a),c:cos(a)}));
 const sites=objects.map(({id,name,tx,tz,d,c,s,elevation,half,vfov,detail})=>{
  for(const more of [0,.5,1,-.5,2,3,-1]){
   const x=tx+s*(d+more),z=tz+c*(d+more);
   let clear=true;
   if(freeGround)for(let lens=0;lens<=4.5;lens+=.25){
    if(!freeGround(x+s*lens,z+c*lens)){clear=false;break}
   }
   if(clear)return {id,name,x,z,tx,tz,elevation,half,vfov,detail}
  }
  return {id,name,x:tx+d*s,z:tz+d*c,tx,tz,elevation,half,vfov,detail}
 });
 const stone=0x99968d,pale=0xcdc5b5,ink=0x3a4145,bronze=0xaa8250;
 const material=new T.MeshLambertMaterial(),cube=new T.BoxGeometry(),tiles=[];
 const mats=new Map();
 let g;
 function mesh(geo,color,x,y,z){
  if(!color?.isMaterial&&!mats.has(color))mats.set(color,new T.MeshPhongMaterial({color,shininess:24}));
  const item=new T.Mesh(geo,color?.isMaterial?color:mats.get(color));
  item.position.set(x,y,z);item.receiveShadow=true;item.castShadow=!item.material.transparent;g.add(item);return item
 }
 function box(x,y,z,w,h,d,color,roll=0,tilt=0){
  const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(tilt,0,roll));
  m.scale(new T.Vector3(w,h,d)).setPosition(x,y,z);
  tiles.push([m,color])
 }
 function flush(){
  if(!tiles.length)return;
  const batch=new T.InstancedMesh(cube,material,tiles.length);
  tiles.forEach(([m,v],i)=>{batch.setMatrixAt(i,m);batch.setColorAt(i,new T.Color(v))});
  batch.castShadow=true;batch.receiveShadow=true;batch.computeBoundingSphere();g.add(batch);tiles.length=0
 }
 // Relief type is shaded on a transparent decal over the solid mineral face.
 // Defer canvas allocation until the visitor first reaches a landmark.
 function face(x,y,z,w,h,paint,back=false,tilt=0){
  if(typeof document==='undefined')return;
  const c=document.createElement('canvas');c.width=Math.min(2048,Math.max(384,Math.round(w*358)));
  c.height=Math.min(1410,Math.max(240,Math.round(h*358)));
  const ctx=c.getContext('2d');
  // Draw in metres so a second, smaller plaque gets the same line weight.
  ctx.scale(c.width/w,c.height/h);
  const text=(str,u,v,size,color,maxWidth=w*.94,carved=false)=>{
   ctx.font='bold '+(size*100)+'px STKaiti,KaiTi,"Noto Serif CJK SC",serif';
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.save();ctx.scale(.01,.01);
   if(carved){ctx.fillStyle='#fff3daab';ctx.fillText(str,u*100+.42,v*100+.82,maxWidth*100)}
   ctx.fillStyle=color;ctx.fillText(str,u*100,v*100,maxWidth*100);ctx.restore()
  };
  paint(ctx,text,w,h);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const mat=new T.MeshLambertMaterial({map,transparent:true,alphaTest:.17,depthWrite:false});
  const sign=mesh(new T.PlaneGeometry(w,h),mat,x,y,z);
  sign.rotation.y=back?pi:0;sign.rotation.x=tilt;return sign
 }
 function slab(profile,depth,color,bevel=.036){
  const outline=new T.Shape(profile.map(([x,y])=>new T.Vector2(x,y)));
  const geo=new T.ExtrudeGeometry(outline,{depth,bevelSegments:2,bevelSize:bevel,bevelThickness:bevel});
  // Granular limestone and chipped edges. The grain extends round the sides.
  const p=geo.attributes.position;
  let seed=119;const rnd=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296);
  const colors=[];
  for(let k=0;k<p.count;k++){
   const tint=new T.Color(color).multiplyScalar(.83+.09*rnd()+.087*Math.min(2,p.getY(k)));
   colors.push(tint.r,tint.g,tint.b)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  return mesh(geo,new T.MeshPhongMaterial({vertexColors:true,shininess:17}),0,0,-depth/2)
 }
 function plinth(w,d){
  box(0,.018,0,w,.182,d,stone);
  box(0,.16,0,w-.153,.11,d-.147,pale);
  box(0,.234,0,w-.239,.054,d-.257,ink);
  box(0,.312,0,w-.188,.11,d-.203,stone)
 }
 // Six cream-trimmed purple light boxes and a separate star-shaped divider.
 function letters(){
  const chars='无体育不清华',cream=0xeee3ce,size=2.96,y=1.84;
  const at=i=>(i-2.5)*3.32+(i<3?-.78:.78);
  for(let i=0;i<6;i++){
   const x=at(i);
   for(const s of [-1,1]){
    box(x+s*.99,1.2,-.14,.097,2.43,.112,ink);
    box(x+s*.99,.031,0,.47,.157,.64,stone)
   }
   box(x,y,0,size+.1,size+.1,.22,cream);
   box(x,y,.117,size,size,.04,0x863686);
   box(x,y+size/2+.06,0,size+.15,.031,.31,0xc7bfae)
  }
  for(const h of [.68,2.92])box(0,h,-.237,20.99,.08,.081,ink);
  const panel=face(0,y,.142,21.35,size,(c,t,w)=>{
   for(let i=0;i<6;i++){
    const x=w/2+at(i);
    c.fillStyle='#bb80bf50';
    for(let r=-17;r<=17;r++)for(let j=0;j<35;j++)c.fillRect(x+r*.082,.06+j*.082,.022,.022);
    t(chars[i],x,1.5,2.29,'#fff9ef',2.57)
   }
  });
  if(panel){
   panel.material.emissive.setHex(0x8a6787);panel.material.emissiveMap=panel.material.map;
   panel.material.emissiveIntensity=.75
  }
  box(0,.98,-.06,.063,1.98,.08,stone);
  for(let i=0;i<4;i++)box(0,y,.08,.177,1.41,.1,0x872c90,i*pi/4);
  // Low rail and wire mesh behind the track. Keep the two ends accessible.
  for(let i=-5;i<=5;i++)box(i*2.18,1.69,-.43,.08,3.47,.08,0x306253);
  for(let i=0;i<3;i++)box(0,.2+1.59*i,-.44,21.89,.069,.078,0x306253);
  const fence=face(0,1.8,-.427,21.8,3.18,(c,t,w,h)=>{
   c.strokeStyle='#306253';c.lineWidth=.014;
   c.beginPath();
   for(let i=-4;i<w+4;i+=.148){
    c.moveTo(i,0);c.lineTo(i+h*.67,h);
    c.moveTo(i,0);c.lineTo(i-h*.67,h)
   }
   c.stroke()
  });
  if(fence)fence.material.side=T.DoubleSide
 }
 // A simplified bronze runner, viewed from the west. Its arched silhouette
 // frames the facade lettering behind it. All parts share one static mesh.
 function stride(){
  const granite=0x8e6860;
  for(const [r,y,h,c] of [[1.89,.044,.17,stone],[1.58,.183,.16,0xb5a8a0],[1.28,.294,.138,granite],[1.21,.716,.76,0x976e61],[1.267,1.124,.084,granite],[1.174,1.187,.076,0xc3b7a9]]){
   mesh(new T.CylinderGeometry(r,r,h,48),c,0,y,0)
  }
  const sign=face(0,.747,1.216,1.151,.504,(c,t)=>t('行 健',.575,.252,.319,'#36221f',.96,true));
  if(sign){
   const wrap=new T.PlaneGeometry(1.151,.504,24,1),p=wrap.attributes.position;
   for(let j=0;j<p.count;j++){
    const a=p.getX(j)/1.216;
    p.setXYZ(j,1.216*sin(a),p.getY(j),1.216*(cos(a)-1))
   }
   wrap.computeVertexNormals();sign.geometry.dispose();sign.geometry=wrap
  }
  const points=[],indices=[],V=T.Vector3;
  // Elliptical sections along a curved centreline, with a smooth taper.
  function sweep(path){
   const first=points.length/3,N=12;
   const rail=new T.CatmullRomCurve3(path.map(([x,y,z])=>new V(x,y,z)),false,'catmullrom',.41);
   const n=(path.length-1)*4,frame=rail.computeFrenetFrames(n,false);
   for(let i=0;i<=n;i++){
    const j=Math.min(Math.floor(i/4),path.length-2),t=i/4-j;
    const r=path[j][3]*(1-t)+path[j+1][3]*t;
    const p=rail.getPointAt(i/n);
    for(let k=0;k<N;k++){
     const angle=2*pi*k/N;
     points.push(...p.clone().addScaledVector(frame.normals[i],r*cos(angle)).addScaledVector(frame.binormals[i],r*.84*sin(angle)).toArray());
     if(i){
      const a=first+i*N+k,b=first+i*N+(k+1)%N;
      indices.push(a-N,b-N,b,a-N,b,a)
     }
    }
   }
  }
  // A single planted toe, trailing shin, long forward stride, leaning trunk
  // and opposed arm swing read as a sprint even edge-on.
  sweep([[.37,1.208,0,.098],[.106,1.361,0,.17],[-.283,2.4,0,.278],[-.213,3.217,.06,.388],
   [.19,3.712,.14,.346],[.968,3.811,.279,.218],[1.474,3.791,.304,.139],
   [1.665,3.558,.329,.101],[1.701,3.318,.322,.02]]);
  sweep([[-.18,3.16,-.01,.287],[-.734,3.058,-.085,.251],[-1.471,3.15,-.19,.154],
   [-2.05,3.653,-.164,.119],[-2.32,3.811,-.195,.052],[-2.667,3.641,-.181,.018]]);
  sweep([[-.31,3.14,.01,.234],[-.159,3.583,0,.313],[.177,4.229,.009,.373],[.621,4.64,.001,.345],
   [1.073,4.677,.022,.225],[1.334,4.478,.036,.225],[1.394,4.269,.041,.008]]);
  sweep([[.56,4.54,.209,.191],[.991,4.434,.363,.138],[1.643,4.3,.471,.091],
   [2.166,4.91,.422,.072],[2.315,5.042,.436,.018]]);
  sweep([[.48,4.484,-.113,.191],[-.19,4.713,-.334,.136],[-1.033,4.487,-.43,.093],
   [-1.667,4.186,-.51,.056],[-1.941,4.134,-.521,.015]]);
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  mesh(geo,new T.MeshPhongMaterial({color:0x7b6953,specular:0xc09c6a,side:T.DoubleSide,shininess:32}),0,0,0)
 }
 // Original relief study inspired by the book, face and script motifs of 悟.
 // https://www.tsinghua.edu.cn/info/2030/78804.htm
 function insight(){
  plinth(1.94,1.67);
  const tilt=-.38,c=cos(tilt),s=sin(tilt),y=1.27;
  const frame=(v,h)=>[y+v*c-h*s,v*s+h*c];
  const binding=0x305a51;
  function layer(x,v,h,w,l,d,c){
   const [yy,z]=frame(v,h);
   box(x,yy,z,w,l,d,c,0,tilt)
  }
  layer(0,0,-.22,1.36,2,.072,binding);
  for(let j=0;j<8;j++)layer(0,0,-.173+j*.027,1.31,1.94,.026,j%3?0x997a4e:0xb08d5b);
  layer(0,0,.06,1.37,2,.068,0x414945);
  layer(-.637,0,-.072,.126,1.999,.344,binding);
  for(const v of [-.86,-.72,.72,.86])layer(-.64,v,-.072,.135,.035,.35,bronze);
  const [yy,z]=frame(0,.097);
  face(.027,yy,z,1.234,1.92,(ctx,t,w,h)=>{
   const script='博學之審問之慎思之明辨之篤行之';
   for(let i=0;i<22;i++)for(let j=0;j<14;j++){
    const a=script[(i*14+j)%script.length];
    const str=(i+j)%5<2?String((i+3*j)%2):a;
    t(str,w*(j+.5)/14,h*(i+.5)/22,.069,(i+j)%3?'#af975e':'#99a17c',.08)
   }
  },false,tilt);
  // Closed lids under brows, cheek planes, bridge, lips and chin. The edge
  // returns to the book plane, embedding the lettering into the silhouette.
  const geo=new T.PlaneGeometry(1.12,1.65,54,68),a=geo.attributes.position;
  const peak=(u,v,w,d)=>Math.exp(-((u/w)**2+(v/d)**2));
  for(let i=0;i<a.count;i++){
   const u=a.getX(i),v=a.getY(i),ax=Math.abs(u);
   const edge=1-(u/(.495+.081*v))**2-(v/.741)**2;
   let h=-.011;
   if(edge>0){
    h=.236*Math.sqrt(edge)+.058*peak(ax-.225,v+.057,.15,.141)
     -.073*peak(ax-.207,v-.117,.145,.096)+.048*peak(ax-.212,v-.226+.28*(ax-.2),.16,.05)
     +.038*peak(ax-.195,v-.093,.119,.047)-.026*peak(ax-.194,v-.077-.82*(ax-.188)**2,.123,.013)
     +.108*peak(u,v-.051,.073,.21)+.144*peak(u,v+.114,.079,.078)
     +.058*peak(ax-.085,v+.16,.054,.034)-.033*peak(ax-.072,v+.183,.031,.017)
     +.046*peak(ax-.054,v+.295+.45*(ax-.058)**2,.099,.032)
     +.044*peak(u,v+.366,.129,.041)-.022*peak(u,v+.329,.153,.015)
     +.061*peak(u,v+.526,.157,.126);
    h*=Math.min(1,edge*6)
   }
   a.setZ(i,h)
  }
  geo.computeVertexNormals();
  const m=mesh(geo,new T.MeshPhongMaterial({color:0x789183,specular:0x967853,shininess:22}),.03,yy,z);
  m.rotation.x=tilt;
  face(0,.16,.769,.76,.102,(ctx,t,w)=>t('悟',w/2,.051,.087,'#675135',.24,true))
 }
 function tablet(){
  box(0,.063,0,3.71,.196,1.054,stone);
  box(0,.257,0,3.49,.234,.81,0x56595c);
  slab([[-1.41,.369],[-1.54,.809],[-1.648,1.635],[-1.59,1.856],[-1.45,1.95],[1.49,1.95],[1.62,1.832],[1.68,.632],[1.552,.369]],.468,0xd5d4cb,.058);
  face(0,1.173,.298,3.06,1.47,(c,t)=>{
   t('自强不息',1.286,.441,.498,'#252c2e',2.21,true);
   t('厚德载物',1.775,.999,.498,'#252c2e',2.21,true);
   t('汪国瑜',.267,1.142,.086,'#3c3c37',.32);
   c.fillStyle='#933627';c.fillRect(.432,1.174,.074,.074)
  })
 }
 function rock(){
  // Three seal stones together on the grass in front of Gongzi Hall.
  for(const [x,h,z,w,str] of [[-2.13,1.47,.22,1.82,'自强不息'],[0,2.14,-.19,2.39,'清华大学'],[2.18,1.77,.18,1.94,'厚德载物']]){
   const m=slab([[-.49*w,-.13],[-.52*w,h*.41],[-.402*w,h*.89],[-.24*w,h*.99],[w*.28,h],[.48*w,h*.78],[.5*w,.34],[.39*w,-.12]],1.24,0x605d55,.092);
   m.position.x=x;m.position.z+=z;
   const s=h*.56;
   face(x,h*.527,z+.719,s,s,(c,t)=>{
    c.strokeStyle='#a93121';c.lineWidth=s*.052;c.strokeRect(.041,.041,s-.082,s-.082);
    [...str].forEach((v,k)=>t(v,s*(k<2?.705:.295),s*(k%2?.704:.301),s*.398,'#ac3123',s*.408,true))
   })
  }
 }
 function qingfen(){
  slab([[-1.642,-.067],[-1.761,.814],[-1.385,1.577],[-.64,2.273],[.24,2.642],[.825,2.61],[1.409,2.028],[1.557,1.217],[1.583,-.08]],1.56,0x91806e,.151);
  face(.078,1.235,.937,2.011,2.033,(c,t)=>{
   ['清芬挺秀','華夏增輝'].forEach((str,j)=>[...str].forEach((ch,i)=>t(ch,1.318-j*.687,.25+i*.466+j*.077,.418,'#8e2318',.58,true)))
  });
  for(const s of [-1,1])for(let i=0;i<4;i++){
   mesh(new T.DodecahedronGeometry(.18+.069*i,0),i%2?0x9a9486:0x827d72,s*(1.848-.235*i),.042,.38+i*.157).rotation.x=i*.571
  }
 }
 function wang(){
  plinth(2.13,1.32);
  box(0,.481,0,1.82,.236,.912,0xb6b1a8);
  box(0,.626,0,1.749,.085,.813,pale);
  slab([[-.732,.655],[-.732,2.94],[.732,2.94],[.732,.655]],.415,0xc2bfb7,.022);
  face(0,1.802,.235,1.41,2.222,(c,t,w)=>{
   [...'海寧王靜安先生紀念碑'].forEach((letter,i)=>t(letter,w/2,.245+i*.193,.165,'#3d3934',.19,true))
  });
  face(0,1.802,-.235,1.41,2.222,(c,t,w)=>{
   ['獨立之精神','自由之思想'].forEach((line,j)=>{
    [...line].forEach((letter,i)=>t(letter,.919-j*.418,.339+i*.328,.239,'#423e38',.334,true))
   });
   t('碑 銘 節 選',w*.5,1.969,.079,'#43392c',.677,true)
  },true)
 }
 function union(){
  box(0,.04,0,4.64,.193,2.01,stone);
  slab([[-2.04,.12],[-2.11,1.173],[-1.866,1.693],[-1.096,1.925],[.589,1.972],[1.65,1.79],[2.09,1.308],[2.033,.129]],1.345,0xb8aa94,.122);
  box(0,1.025,.794,3.122,1.405,.135,0x704637);
  face(0,1.025,.865,3.082,1.363,(c,t,w,h)=>{
   c.strokeStyle='#ba986f';c.lineWidth=.013;c.strokeRect(.05,.05,w-.1,h-.1);
   ['西山蒼蒼','南國蕩蕩','聯合雋彥','大學泱泱'].forEach((line,j)=>{
    [...line].forEach((letter,i)=>t(letter,2.58-j*.69,.238+i*.298,.242,'#f7e6b6',.319))
   })
  });
  face(0,1.042,-.82,2.79,1.23,(c,t,w)=>{
   t('西南聯合大學紀念碑',w*.5,.397,.191,'#45352d',2.428,true);
   t('一九八八年四月',w*.5,.832,.105,'#47382b',1.32,true)
  },true);
  for(let k=-3;k<=3;k++)box(k*.63,.005,1.655,.619,.062,1.29,k%2?stone:pale);
  mesh(new T.CylinderGeometry(.365,.365,.032,40),ink,0,.057,1.679);
  mesh(new T.TorusGeometry(.326,.019,6,36),bronze,0,.078,1.679).rotation.x=pi/2;
  face(0,.08,1.679,.586,.556,(c,t)=>t('聯大',.293,.267,.142,'#f7e4bf'),false,-pi/2)
 }
 // A 15 cm step in the original terrain runs through this plaza. Span
 // both levels with a single walking surface just above the higher one.
 const plaza=objects.find(q=>q.build===ding),plazaTop=.245,plazaRadius=5.08,plazaLip=.0655;
 function deck(x,z){
  return (x-plaza.tx)**2+(z-plaza.tz)**2<=plazaRadius**2?plazaTop:null
 }
 function ding(){
  // The 2021 plaza has a marble pedestal, eleven low posts and a bronze
  // four-legged vessel with raised bosses. The north side faces the lawn.
  const white=0xe5e1d8,alloy=0x4c4939,patina=0x65624d;
  mesh(new T.CylinderGeometry(plazaRadius,plazaRadius,.27,60),0xb7b1a4,0,plazaLip-.135,0);
  for(const r of [1.75,4.46,4.87]){
   const geo=new T.RingGeometry(r,r+.082,64);
   mesh(geo,stone,0,.07,0).rotation.x=-pi/2
  }
  for(let i=0;i<11;i++){
   const a=2*pi*(i+.5)/11,x=4.14*sin(a),z=4.14*cos(a);
   box(x,.326,z,.398,.564,.398,white);
   box(x,.624,z,.414,.04,.414,0xcec9be)
  }
  for(const [w,y,h,d,c] of [[2.69,.148,.17,2.37,white],[2.47,.285,.119,2.19,stone],[2.39,.67,.68,2.08,white],[2.57,1.035,.12,2.26,pale]]){
   box(0,y,0,w,h,d,c)
  }
  face(0,.709,1.043,2.2,.51,(c,t,w)=>t('一九六四級校友敬贈',w/2,.244,.123,'#675a47',1.823,true));
  for(const i of [-1,1]){
   for(const j of [-1,1]){
    mesh(new T.CylinderGeometry(.097,.085,.525,10),alloy,i*.712,1.354,j*.518);
    box(i*.712,1.132,j*.518,.2,.084,.182,patina);
    box(i*.712,1.533,j*.518,.23,.175,.241,alloy)
   }
   box(0,2.124,i*.635,1.697,1.067,.097,alloy);
   box(i*.821,2.124,0,.114,1.067,1.268,alloy);
   for(const y of [1.649,1.716,2.556,2.663]){
    box(0,y,i*.693,1.853,.048,.097,patina);
    box(i*.877,y,0,.084,.048,1.468,patina)
   }
   for(let j=-6;j<=6;j++)for(const y of [1.845,2.413])box(.12*j,y,.698*i,.059,.059,.054,bronze);
   for(const j of [-1,1])box(i*.751,2.87,j*.377,.154,.439,.138,alloy);
   box(i*.751,3.075,0,.154,.14,.892,patina)
  }
  box(0,1.611,0,1.72,.104,1.338,alloy);
  face(0,2.126,.691,1.523,.438,(c,t,w)=>t('清華世紀鼎',w/2,.216,.249,'#c8ac79',1.371));
  face(0,2.126,-.691,1.523,.438,(c,t,w)=>t('自強不息　厚德載物',w/2,.216,.139,'#c8ac79',1.42),true)
 }
 function ruins(){
  box(0,.046,0,2.826,.166,1.381,0xafa79a);
  box(0,.216,0,2.537,.176,1.098,0xbeb6a7);
  slab([[-1.15,.287],[-1.15,1.924],[1.15,1.924],[1.15,.287]],.742,0xc3bdb0,.071);
  face(0,1.12,.447,2.22,1.632,(c,t,w)=>{
   c.strokeStyle='#837a68';c.lineWidth=.024;
   for(let j=0;j<4;j++){
    const x=.03+.028*j;
    c.strokeRect(x,x,w-2*x,1.632-2*x)
   }
   c.lineWidth=.014;
   for(let i=0;i<13;i++){
    const x=.234+i*.146;
    c.beginPath();c.moveTo(x-.076,.375);c.lineTo(x,.252);c.lineTo(x+.076,.375);
    c.lineTo(x-.034,.375);c.lineTo(x,.318);c.lineTo(x+.016,.344);c.stroke()
   }
   t('近春園遺址',w/2,.859,.347,'#344943',1.767,true)
  })
 }
 function replica(){
  for(let i=0;i<3;i++)box(0,.027+i*.052,0,5.9-.83*i,.104,3.1-.61*i,i===1?0xc5b7a4:pale);
  box(0,.355,0,4.164,.37,1.624,0x615750);
  box(0,2.023,0,3.79,3.076,1.216,0xc9c0ac);
  for(const k of [-1,1]){
   box(0,2.046,k*.602,3.251,2.606,.079,0x353735);
   box(k*1.776,2.006,0,.255,3.122,1.343,pale)
  }
  box(0,3.523,0,3.821,.28,1.352,pale);
  // Only the headings and selected inscriptions are reproduced. Fine grooves
  // suggest the dense vertical engraving without inventing a roster of names.
  face(0,2.046,.648,3.203,2.54,(c,t,w)=>{
   t('碑念紀學大合聯南西立國',w/2,.286,.194,'#dbc985',2.974);
   c.fillStyle='#c2bca0ac';
   for(let i=0;i<19;i++)for(let j=0;j<32;j++){
    if((i*5+j*3)%47)c.fillRect(.19+i*.154,.563+j*.055,.057,.041)
   }
   t('碑 文 略',w/2,2.403,.063,'#dac397',.452)
  });
  face(0,2.046,-.648,3.213,2.54,(c,t,w)=>{
   t('國立西南聯合大學抗戰以來從軍學生題名',w/2,.287,.144,'#dbc985',3.046);
   for(let i=0;i<25;i++){
    c.fillStyle='#aba2898f';c.fillRect(.182+i*.117,.563,.028,1.79-i%5*.066)
   }
  },true)
 }
 function blocked(x,z){
  if(typeof groundsFenceBlocked==='function'&&groundsFenceBlocked(x,z))return true;
  for(const q of objects){
   if(!q.build)continue;
   const u=x-q.tx,v=z-q.tz;
   if(Math.abs(u)>12||Math.abs(v)>12)continue;
   if(q.build===ding&&Math.abs(u*u+v*v-17.14)<3.7){
    const a=Math.atan2(q.c*u-q.s*v,q.s*u+q.c*v);
    if(Math.abs(Math.cos(5.5*a))<.54)return true
   }
   if(Math.abs(q.c*u-q.s*v)<q.w&&Math.abs(q.s*u+q.c*v)<q.h)return true
  }
  return false
 }
 function update(x,z,bird){
  for(const q of objects){
   if(!q.build)continue;
   const show=!bird&&(x-q.tx)**2+(z-q.tz)**2<q.r2;
   if(show&&!q.root){
    g=q.root=new T.Group();g.name=q.name;
    g.position.set(q.tx,q===plaza?plazaTop-plazaLip:height(q.tx,q.tz)-1.65,q.tz);g.rotation.y=q.a;
    q.build();flush();gallery.add(g)
   }
   if(q.root)q.root.visible=show
  }
 }
 return {sites,blocked,deck,update}
}
createPublicArt.catalog=artLandmarks;
if(typeof module!=='undefined'&&module.exports)module.exports=createPublicArt;
