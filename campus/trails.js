// Paths are in the same local metre grid as the landscape and the collision raster.
// Markers reference vertices so distance, map positions and camera turns stay in sync.
function trailData(){
 const trails=[
  {name:'从二校门到大礼堂',tab:'礼堂草坪',accent:'#883f2c',desc:'穿过白色拱门，沿草坪西侧向北走。转上中轴后可以看见穹顶，登上台阶就能进门厅。',
   points:[[-148.038,487.7],[-148,473.7],[-149,463],[-152.1,454],[-156.1,369.45],[-159.25,368.4],[-156.95,361.03],[-164.69,358.6],[-168.25,305.25],[-171.2,266],[-170.05,262.1],[-170.1,260.9],[-171.9,257],[-173.75,232],[-173.98,226.5],[-172,224.9],[-172,222],[-145.6,220],[-146.4,200.3],[-146.91,192.6]],
   stages:[[0,'二校门'],[5,'林荫道'],[12,'草坪西侧'],[17,'礼堂前'],[19,'大礼堂']],startPitch:.185,end:[-147.2,187,.09]},
  {name:'学堂路的树影',tab:'学堂路',accent:'#286445',desc:'从路西出发，沿斑马线到东侧的展讯栏，再过街向北。回头看，车棚和树影在路口交织。',
   points:[[140.1,344.7],[157.1,343.44],[156.96,335.6],[156.2,329],[156.2,327],[156.3,325.6],[156.27,322],[155.6,317.37],[137.95,318.7],[139.45,311.7],[139.32,307.2],[136.05,302],[135.4,293.2],[133.4,278],[133.3,275],[132.25,256],[132.96,245],[132.55,242],[130,235],[127.35,212],[125.45,180],[124.32,157.5]],
   stages:[[0,'学堂路口'],[3,'路牌'],[7,'展讯栏'],[12,'车棚北侧'],[21,'林荫步道']],startPitch:.022,end:[125,127,.064]},
  {name:'紫荆学生区',tab:'紫荆学生区',accent:'#704260',desc:'从 C 楼旁往北，转到宿舍前的步道。过街后，车棚在左，社团布告栏在右。',
   points:[[221.5,-505],[219.5,-549],[215.3,-606],[215.7,-614],[220,-620],[224.2,-624.8],[230.75,-624.9],[231.1,-615.4],[249,-616.1],[269,-616.89],[290,-617.72],[309,-618.46]],
   stages:[[0,'C 楼'],[5,'紫荆公寓'],[8,'社团布告栏'],[11,'车棚东端']],startPitch:.063,end:[279,-632,.14]},
  {name:'万泉河双桥漫步',tab:'万泉河畔',accent:'#265f78',desc:'沿木椅旁的小径上桥，顺北岸走到下一座桥，再从南岸折回。站在桥心，侧过身就能看到水面。',
   points:[[-214,149.5],[-192,148],[-189.21,145.8],[-189.66,138.56],[-190.2,130.5],[-165,129],[-120.2,126.2],[-118.92,127.6],[-118.44,133.77],[-118,142.5],[-132,144.5],[-171,147.5],[-188.7,148.5]],
   stages:[[0,'观水栏'],[3,'西桥'],[5,'北岸'],[8,'东桥'],[12,'南岸']],startPitch:-.028,end:[-190,136,-.05]},
  {name:'白杨树下的海报',tab:'学堂路展板',accent:'#952f45',desc:'从斑马线往北，先看东侧学生节和摄影展的大海报，再望向对面的社团小展板。海报内容为原创场景设计。',
   points:[[129.4,63],[130.35,51],[129.4,39],[128.25,23],[127.2,8],[126.5,-1]],
   stages:[[0,'过街口'],[1,'演出季'],[2,'摄影展'],[4,'观测夜'],[5,'路北展板']],startPitch:.041,end:[134,4.3,-.03]},
  {name:'清华路的银杏',tab:'清华路',accent:'#99602a',desc:'从校河弯道沿河岸向东走，抬头看银杏树冠，再回望二校门。沿路可见路灯、树池和飘落在路缘的扇形叶片。',
   points:[[-186,499.2],[-176,493.5],[-155,487.4],[-144,487],[-132,486.2],[-122,485.5]],
   stages:[[0,'河岸'],[1,'银杏树下'],[3,'二校门旁'],[5,'林荫道']],startPitch:.043,end:[-63,476,.102]},
  {name:'物理楼的窗与影',tab:'物理楼',accent:'#924d32',desc:'从西侧步道转过楼角。沿南窗向东，留意窗前反射的树影、帘幕后面透出的桌椅和灯光。',
   points:[[-445,-294],[-445,-279],[-441,-272],[-435,-269],[-422,-269],[-412,-269],[-401,-269],[-398,-269]],
   stages:[[0,'西侧步道'],[2,'红砖转角'],[4,'南窗'],[7,'门前']],startPitch:.087,end:[-396,-281,.22]},
  {name:'主楼的长廊',tab:'主楼柱廊',accent:'#705042',desc:'从旗台西侧走向正门，登上石阶，穿过柱廊，在东侧回望广场。傍晚可以看到阳光落在窗框和石材上。',
   points:[[533.8,442],[533.35,429],[533.08,420],[532.86,413],[532.74,410.23],[534,409.96],[544.45,409.65],[558,409.17],[563,409]],
   stages:[[0,'旗台旁'],[2,'石阶'],[5,'柱廊西侧'],[8,'柱廊东侧']],startPitch:.115,end:[567,418,.028]}
 ];
 // Centre of a short glance, half-width along the route, subject and pitch.
 // Ease back to the path before any turn. A manual look takes priority.
 const glances=[
  [[55,10,-145.29,428.42,-.032],[178,18,-146,189,.106],[287,10,-148,173,.20]],
  [[39,6,157.25,313.3,-.04],[52,5,138.14,323.97,.055]],
  [[8,7,195,-521,.20],[148,7,242,-625.6,.039],[160,6,250.85,-613.35,-.04],[184,10,279,-627.1,.14]],
  [[9,8,-190,138,-.071],[31,6,-161,136,-.105],[69,12,-139,135,-.075],[116,6,-150,136,-.10],[167,15,-187,138,-.063]],
  [[15,10,136.4,43.2,-.038],[30,7,114.4,31.1,-.032],[46,9,134.5,13.8,-.024]],
  [[15,10,-166,483,.234],[36,10,-148,476,.13],[56,8,-125,481,-.047]],
  [[10,8,-438,-279,.26],[34,9,-425,-280,.147],[54,9,-409,-280,.125]],
  [[10,10,541,407,.289],[23,7,534,416,-.186],[43,8,554,409,.017],[55,7,558,406,.05]]
 ];
 for(const r of trails){
  r.glances=glances[trails.indexOf(r)];
  r.dist=[0];
  for(let i=1;i<r.points.length;i++){
   const [x,z]=r.points[i-1],[u,v]=r.points[i];
   r.dist.push(r.dist[i-1]+Math.hypot(u-x,v-z))
  }
  r.length=r.dist.at(-1)
 }
 return trails
}
const itineraries=trailData();
// Colour-coded totems have an oriented front and a north-up route survey on the back.
const trailSigns=[
 [-144.94,461.5,-.45,0,'二校门','大礼堂','北'],[-147.2,359.8,.18,0,'礼堂草坪','清华学堂','东'],
 [-110.6,347,-.53,0,'清华学堂','日晷','西'],[-150.6,217.45,.22,0,'大礼堂','二校门','南'],
 [158.77,337.74,-1.28,1,'学堂路','林荫步道','北'],[127.36,231.5,1.28,1,'学堂路','展讯栏','南'],
 [-193.65,152.05,-2.35,3,'万泉河畔','北岸','北'],[-185.17,125.95,-.35,3,'万泉河畔','东桥','东']
];
function createWayfinding(T,scene){
 const signs=[],unit=new T.BoxGeometry(),metal=new T.MeshLambertMaterial();
 const brown=0x403e34,green=0x25443e,gold=0xb49159,ivory=0xede2c9;
 for(const [x,z,a,i,name,next,dir] of trailSigns){
  const g=new T.Group();g.name=name+' · 导览牌';g.position.set(x,height(x,z)-1.65,z);g.rotation.y=a;
  const parts=new T.InstancedMesh(unit,metal,10);
  let n=0;
  function beam(X,y,Z,w,h,d,c){
   const m=new T.Matrix4().makeScale(w,h,d);m.setPosition(X,y,Z);
   parts.setMatrixAt(n,m);parts.setColorAt(n++,new T.Color(c))
  }
  beam(0,.012,0,1.27,.225,.38,0x948b7b);
  for(const s of [-1,1]){
   beam(.456*s,.461,0,.085,.981,.101,brown);
   beam(.456*s,.22,0,.12,.212,.126,green);
   beam(.456*s,.31,0,.123,.035,.13,gold)
  }
  beam(0,1.24,0,1.142,1.312,.115,green);beam(0,1.913,0,1.175,.046,.17,gold);beam(0,.58,0,1.158,.042,.135,brown);
  parts.count=n;parts.castShadow=parts.receiveShadow=true;
  g.add(parts);scene.add(g);
  function face(back){
   const canvas=document.createElement('canvas');canvas.width=448;canvas.height=520;
   const c=canvas.getContext('2d');c.fillStyle='#193e35';c.fillRect(0,0,448,520);
   c.textAlign='center';c.fillStyle='#f1ce93';c.font='bold 23px sans-serif';c.fillText('清 华 园    /    漫 游 导 览',224,49);
   c.font='bold 61px "Noto Serif CJK SC",serif';c.fillStyle='#fff9e8';c.fillText(name,224,134,408);
   if(back){
    drawTrailMap(canvas,itineraries[i],[24,166,400,272],false);
    c.fillStyle='#f6ebce';c.font='bold 29px sans-serif';c.fillText('北  ↑     '+itineraries[i].tab,224,488)
   }else{
    c.fillStyle='#ede7d0';c.fillRect(19,170,410,249);
    c.fillStyle='#264b44';c.font='bold 48px sans-serif';c.fillText(next,224,245);
    c.font='bold 33px sans-serif';c.fillText('向'+dir,224,382);
    const bearing={北:0,东:Math.PI/2,南:Math.PI,西:-Math.PI/2,西南:-Math.PI*.75}[dir]+a;
    c.save();c.translate(224,306);c.rotate(bearing);c.lineWidth=9;c.lineCap='round';c.strokeStyle='#264b44';c.beginPath();c.moveTo(-27,-5);c.lineTo(0,-31);c.lineTo(27,-5);c.moveTo(0,-26);c.lineTo(0,28);c.stroke();c.restore();
    c.font='bold 23px Arial';c.fillStyle='#e6cf9b';c.fillText('T S I N G H U A    •    '+['LAWN','AVENUE','ZIJING','RIVER'][i],224,481)
   }
   const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
   const p=new T.Mesh(new T.PlaneGeometry(1.113,1.284),new T.MeshLambertMaterial({map:t}));
   p.rotation.y=back?Math.PI:0;p.position.set(0,1.245,back?-.06:.06);p.receiveShadow=true;g.add(p)
  }
  signs.push({g,x,z,a,face})
 }
 return {
  update(x,z,bird){
   for(const s of signs){
    const d=Math.hypot(x-s.x,z-s.z);
    s.g.visible=!bird&&d<86;
    if(s.g.visible&&d<49&&s.g.children.length===1){s.face(false);s.face(true)}
   }
  },
  blocked(x,z){
   return signs.some(s=>{
    const u=x-s.x,v=z-s.z;if(u*u+v*v>1.2)return false;
    return Math.abs(u*Math.cos(s.a)-v*Math.sin(s.a))<.74&&Math.abs(u*Math.sin(s.a)+v*Math.cos(s.a))<.33
   })
  }
 }
}
function trailStroke(c,r,x0,z0,scale,width){
 c.save();c.lineCap=c.lineJoin='round';
 c.beginPath();r.points.forEach(([x,z],j)=>c[j?'lineTo':'moveTo'](x0+x*scale,z0+z*scale));
 for(const [color,w] of [['#fffdf5',1.73],[r.accent,1]]){
  c.strokeStyle=color;c.lineWidth=width*w;c.stroke()
 }
 for(const [j] of r.stages){
  const [x,z]=r.points[j];c.fillStyle=j===0?'#20664d':j===r.points.length-1?'#b0472d':r.accent;
  c.strokeStyle='#fffbef';c.lineWidth=width*.42;c.beginPath();c.arc(x0+x*scale,z0+z*scale,width*(j===0||j===r.points.length-1?1.17:.74),0,Math.PI*2);c.fill();c.stroke()
 }
 c.restore()
}
// The overview has about two metres per pixel. Draw short routes in campus
// coordinates so the poster stands, tree rows and portico remain legible.
function shortRoutePlan(c,r,X,Z,scale){
 const id=itineraries.indexOf(r);if(id<4)return;
 c.save();c.translate(X,Z);c.scale(scale,scale);c.lineJoin='round';
 const cream='#f4eddc',stone='#c7baa4',wall='#80796b';
 function stroke(points,width,ink){
  c.beginPath();for(const [x,z] of points)c.lineTo(x,z);
  c.strokeStyle=ink;c.lineWidth=width;c.stroke()
 }
 function text(s,x,z,color='#355743'){
  c.font='bold '+(23/scale)+'px sans-serif';c.textAlign='center';c.textBaseline='middle';
  c.lineWidth=4/scale;c.strokeStyle='#f7f2dd';c.strokeText(s,x,z);c.fillStyle=color;c.fillText(s,x,z)
 }
 function road(points,width){
  stroke(points,width+5.6,cream);
  stroke(points,width+.42,'#a8a497');
  stroke(points,width,'#d0cebf');
  c.setLineDash([2.8,3.4]);stroke(points,.29,cream);c.setLineDash([])
 }
 if(id===4){
  road([[avenueX(-40),-40],[avenueX(112),112]],14);
  for(let i=-6;i<=6;i++)stroke([[avenueX(61)+i,61],[avenueX(63)+i,63]],.53,cream);
  for(const [x,z,u,s,w]of exhibits.sites){
   stroke([[x-w*u,z+w*s],[x+w*u,z-w*s]],1.34,cream);
   stroke([[x-w*u,z+w*s],[x+w*u,z-w*s]],.83,'#a23a36')
  }
  text('社团小展板',96,33);text('演出与展览',156,39);
  text('清芬园',169,9,wall)
 }else if(id===5){
  road(qinghuaLine,12);
  c.save();c.translate(-148,476);c.rotate(-.03);c.fillStyle=cream;c.fillRect(-10,-3.4,20,6.8);
  c.fillStyle=wall;for(const x of [-8,-3,3,8])c.fillRect(x-1,-2,2,4);c.restore();
  text('校河',-169,509,'#3c6872');text('二校门',-148,472,wall)
 }else if(id===6){
  c.save();c.translate(-437.4,-278.45);c.rotate(-.0601);
  c.fillStyle=wall;c.fillRect(0,-49,83,49);
  c.fillStyle=stone;c.fillRect(.65,-48,82,47.3);c.fillStyle=cream;
  for(let j=0;j<25;j++)c.fillRect(3.37*j+.42,-1,2.46,.66);
  for(let j=0;j<16;j++)c.fillRect(.44,-3.1*j-2.72,.49,2.21);
  c.fillRect(34.2,0,16.1,12);c.restore();
  text('物理楼',-408,-286);text('南窗',-426,-275)
 }else if(id===7){
  c.save();c.translate(544.445,407.225);c.rotate(-.035);
  c.fillStyle=wall;c.fillRect(-25,-24,50,25.4);
  c.fillStyle=cream;c.fillRect(-25,1.4,50,11.2);
  for(let j=0;j<14;j++)stroke([[-25,5.6+.49*j],[25,5.6+.49*j]],.101,stone);
  c.fillStyle=wall;
  for(const side of [-1,1])for(let j=0;j<6;j++)c.fillRect(side*(5.5+4.21*j)-.66,3.3,1.32,1.32);
  c.fillStyle=stone;c.fillRect(-2,21,4,5);c.restore();
  text('中央主楼',532,404.5,wall);text('旗台',545.2,434);text('石阶',544,417)
 }
 if(id===4||id===5){
  const poplar=id===4;
  forest.eachCrown((x,z)=>{
   if(poplar?(Math.abs(z-30)>50||Math.abs(Math.abs(x-avenueX(z))-11.7)>1.2):
      (Math.abs(x+154)>50||Math.abs(z-qinghuaZ(x))>12||Math.abs(z-qinghuaZ(x))<5))return;
   c.fillStyle=poplar?'#729458':'#c79b37';c.beginPath();c.arc(x,z,poplar?1.67:1.84,0,pi*2);c.fill();
   c.fillStyle=poplar?'#a6bd78':'#f3cd58';c.beginPath();c.arc(x-.33,z-.29,1.09,0,pi*2);c.fill()
  })
 }
 c.restore()
}
function drawTrailMap(canvas,r,rect,labels=true){
 const c=canvas.getContext('2d'),[left,top,w,h]=rect||[0,0,canvas.width,canvas.height];
 const xs=r.points.map(p=>p[0]),zs=r.points.map(p=>p[1]),x1=Math.min(...xs),x2=Math.max(...xs),z1=Math.min(...zs),z2=Math.max(...zs);
 const scale=Math.min(w*.71/(x2-x1),h*.73/(z2-z1)),X=w/2-scale*(x1+x2)/2,Z=h/2-scale*(z1+z2)/2;
 c.save();c.translate(left,top);c.beginPath();c.rect(0,0,w,h);c.clip();
 c.drawImage(mapImage,X-940*scale,Z-910*scale,1900*scale,2350*scale);
 c.fillStyle=scale>4?'#f6f5d969':'#ffffe724';c.fillRect(0,0,w,h);
 if(scale>4)shortRoutePlan(c,r,X,Z,scale);
 trailStroke(c,r,X,Z,scale,labels?10:6);
 if(labels){
  for(const j of [0,r.points.length-1]){
   const [x,z]=r.points[j],a=X+x*scale,b=Z+z*scale;
   c.fillStyle=j?'#963f27':'#215440';c.font='bold 24px sans-serif';c.textAlign='center';
   const label=(j?'终 · ':'起 · ')+r.stages[j?r.stages.length-1:0][1],width=c.measureText(label).width+35;
   const xx=clamp(a>w*.5?a-width-23:a+23,8,w-width-8);
   const dy=r===itineraries[3]&&!j?54:r===itineraries[5]||r===itineraries[6]?(j?49:-49):r===itineraries[7]&&j?-39:0;
   const yy=clamp(b+dy,28,h-28);
   c.beginPath();c.roundRect(xx,yy-25,width,48,11);c.fill();c.fillStyle='#fffdf3';c.fillText(label,xx+width/2,yy+7)
  }
  c.fillStyle='#1c322de8';c.beginPath();c.arc(w-48,48,27,0,2*Math.PI);c.fill();c.fillStyle='#ffffff';c.font='bold 26px Arial';c.textAlign='center';c.fillText('N',w-48,57);
 }
 c.restore()
}
