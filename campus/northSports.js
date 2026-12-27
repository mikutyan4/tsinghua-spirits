'use strict';
// 北体 (OSM 1128216279) & 陈明游泳馆 (79699801) already have shells in
// campus.bin. The rink's position/size is estimated relative to the gym in
// the aerials. Keep the adjacent walkway and old basketball enclosure clear.
// https://www.tsinghua.edu.cn/info/1183/103258.htm
// https://www.thsports.tsinghua.edu.cn/__local/A/15/2B/63113F4E5F8199F5AD1E4E91385_197131B3_1587DF.png
// https://imagepphcloud.thepaper.cn/pph/image/251/635/578.jpg
// https://thubook.help/thubook/assets/cc_37.png
const northRink={x:611.6,z:-196.44,angle:.035,halfLength:25,halfWidth:11.75,radius:4.75};
function skipNorthSportsTree(x,z){
 if(x<583||x>641||z< -212||z> -180)return false;
 const r=northRink,c=Math.cos(r.angle),s=Math.sin(r.angle);
 const u=c*(x-r.x)-s*(z-r.z),v=s*(x-r.x)+c*(z-r.z);
 return Math.abs(u)<r.halfLength+1.45&&Math.abs(v)<r.halfWidth+1.45
}

function tintNorthSports(ps,co){
 const brick=[107,42,29,5],brickLight=[134,65,43,5],concrete=[139,139,129,0],
       plaster=[201,207,201,0],brickTile=[156,82,54,5],shade=[66,77,79,0],
       metal=[118,128,127,0],aluminium=[159,166,165,0],glass=[23,46,55,7];
 for(let i=0,k=0;i<ps.length;i+=3,k+=4){
  const x=ps[i],z=ps[i+2];
  if(x<382||x>647||z< -299||z> -215)continue;
  const a=co[k],t=co[k+3];
  if(a===23&&t===7)co.set(glass,k);
  if(t!==0)continue;
  if(x>489){
   // Stair flights share one of their source colours with the brick plinth.
   if(a===177)co.set(x>535&&x<596&&z> -232?concrete:brick,k);
   else if(a===138)co.set(brickLight,k);
   else if(a===190||a===125)co.set(shade,k);
   else if(a===152)co.set(concrete,k);
   else if(a===166||a===141)co.set(metal,k);
   else if(a===220)co.set(aluminium,k)
  }else{
   if(a===177||a===175)co.set(brickTile,k);
   else if(a===220||a===156)co.set(plaster,k);
   else if(a===138||a===152)co.set(concrete,k);
   else if(a===115||a===122)co.set(aluminium,k)
  }
 }
}

// Only update half-metre cells inside the new court and the two exercise
// pads. The walking surface also suppresses grass. Ends of the two gates
// coincide with the gaps between the physical boards.
const exercisePads=[[373.8,-444.55],[400.4,-447.32]];
function northSportsPaths(bytes){
 const cells=new Uint8Array(bytes);
 if(!cells.length)return;
 function stamp(x,z,w,d,angle,level){
  const s=Math.sin(angle),c=Math.cos(angle);
  for(let j=Math.floor((z+910-d)*2);j<Math.ceil((z+910+d)*2);j++){
   for(let i=Math.floor((x+940-w)*2);i<Math.ceil((x+940+w)*2);i++){
    const dx=i*.5-939.75-x,dz=j*.5-909.75-z;
    const k=j*3800+i,h=level(c*dx-s*dz,s*dx+c*dz);
    if(h!==null)cells[k]=h
   }
  }
 }
 const {x,z,angle,halfLength:L,halfWidth:W,radius:R}=northRink;
 stamp(x,z,L+3,W+3,angle,(u,v)=>{
  const a=Math.abs(u),b=Math.abs(v);
  if(a>L+1.8||b>W+1.8)return null;
  const q=Math.hypot(Math.max(0,a-L+R),Math.max(0,b-W+R));
  if(Math.abs(q-R)<.44&&!(b>W-.55&&a<1.62))return 0;
  return a<L+1.1&&b<W+1.1?12:1
 });
 for(const [x,z] of exercisePads)stamp(x,z,5.6,3,.046,(u,v)=>{
  if(Math.abs(u)>5.05||Math.abs(v)>2.6)return null;
  return Math.abs(v)<.39&&Math.abs(u)<3.75?0:8
 })
}
function createNorthSports(T,scene,d){
 northSportsPaths(d.paths);
 const stone=0xd6d6cc,steel=0x4d5c62,white=0xedefe6,alloy=0xbac0be,granite=0xa1a6a3,
       zinc=0x727f82,umber=0x7f4032,teal=0x4e6669,burnt=0xb76748;
 const cube=new T.BoxGeometry(),mat=new T.MeshLambertMaterial(),colour=new T.Color();
 const batch=[[],[]],groups=[];
 function box(x,y,z,w,h,t,c,angle=0,fine=false){
  const a=Math.cos(angle),b=Math.sin(angle);
  const m=new T.Matrix4().set(a*w,0,b*t,x,0,h,0,y,-b*w,0,a*t,z,0,0,0,1);
  batch[+fine].push([m,c])
 }
 function site(name,x,z,angle,radius){
  const g=new T.Group();scene.add(g);g.name=name;
  g.position.set(x,0,z);g.rotation.y=angle;
  for(let n=0;n<batch.length;n++){
   const items=batch[n];if(!items.length)continue;
   const mesh=new T.InstancedMesh(cube,mat,items.length);
   items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,colour.setHex(c))});
   mesh.castShadow=!n;mesh.receiveShadow=true;mesh.computeBoundingSphere();
   mesh.userData.detail=n;mesh.name=n?'分缝与五金':'构架与板材';g.add(mesh);items.length=0
  }
  groups.push([g,x,z,radius]);return g
 }
 // The red masonry base belongs to the lower level. The two end volumes
 // are darker behind a screen of pale metal blades. Keep the centre glazed.
 for(const s of [-1,1]){
  for(const t of [-1,1]){
   for(let j=0;j<55;j++){
    const x=t*(39.9+.625*j);
    box(x,10.365,s*26.316,.117,11.05,.836,j%3?alloy:stone,-.27*s*t)
   }
   box(t*56.95,4.978,s*26.527,34.9,.236,.725,steel);
   box(t*56.95,13.98,s*26.12,34.86,3.84,.55,steel);
   for(let j=0;j<6;j++)box(t*56.95,5.42+j*1.94,s*26.168,34.87,.075,.09,zinc,0,true)
  }
  for(let j=0;j<79;j++){
   const v=-25.63+j*.657;
   box(s*74.96,10.34,v,.654,11.19,.095,j%3?alloy:stone,.24*s)
  }
  box(s*74.247,14.79,0,.46,2.326,51.866,steel);
  box(s*75.581,4.993,0,.637,.203,52.9,granite);
  for(let j=0;j<8;j++)box(s*75.543,1.25+j*.454,0,.104,.027,51.05,umber,0,true);
  box(0,15.916,s*28.994,153.12,.387,.143,alloy);
  // High glazing with secondary mullions, front and rear.
  for(let j=-26;j<=26;j++)box(j*1.459,9.477,s*26.287,.083,8.65,.153,zinc);
  for(const y of [7.58,10.74,13.487])box(0,y,s*26.332,78.99,.119,.144,steel);
  for(let j=-16;j<=16;j+=4)box(j*1.89,6.11,s*26.334,.116,2.505,.159,alloy)
 }
 // Fourteen coarse treads in the base mesh. Split each 35 cm riser into
 // two and run the handrails along the pitch of the entire flight.
 for(let j=0;j<14;j++){
  const z=40.01-j*.6286;
  box(-4.5,j*.35+.085,z+.153,58,.18,.327,granite);
  box(-4.5,j*.35+.334,z-.016,58,.043,.066,alloy,0,true)
 }
 for(const x of [-31.75,-19.09,-4.5,10.09,22.75]){
  for(let j=0;j<=7;j++)box(x,.551+.7*j,40.01-1.2572*j,.075,1.105,.075,steel);
  for(const y of [.672,1.108]){
   const rail=new T.Matrix4().makeRotationX(Math.atan2(.35,.6286));
   rail.scale(new T.Vector3(.074,.078,10.35)).setPosition(x,y+2.45,35.61);
   batch[0].push([rail,steel])
  }
 }
 for(const x of [-21,0,21]){
  box(x,6.375,27.119,6.32,2.95,1.47,teal);
  box(x,7.927,27.164,6.943,.266,2.27,alloy);
  for(let j=-2;j<=2;j++)box(x+j*1.55,6.35,27.885,.128,2.96,.102,alloy);
  for(const t of [-1,1])box(x+t*.214,6.25,27.962,.066,.843,.112,white,0,true)
 }
 for(let j=-13;j<=13;j++)box(j*2.958,13.639,29.16,.073,.116,5.945,alloy,0,true);
 site('北体育馆 · 金属竖肋、玻璃中厅与红砖基座',568.96,-261.24,.035,83);

 // South entrance of Chen Ming Swimming Hall. Follow its own rotation.
 for(let j=-3;j<=3;j++){
  const x=j*5.217;
  box(x,5.212,.064,.092,6.136,.085,alloy);
  for(const s of [-1,1]){
   box(x+s*1.25,5.212,.062,.078,6.136,.087,alloy);
   box(x+s*1.26,3.441,.046,2.32,2.448,.072,teal);
   box(x+s*.19,3.42,.179,.057,.917,.108,white,0,true)
  }
 }
 for(const y of [2.37,4.71,6.2,7.71])box(0,y,.063,41.83,.084,.128,alloy);
 for(let j=0;j<28;j++){
  const x=(j-13.5)*1.405;
  box(x,8.496,.398,.045,.26,1.127,zinc);
  box(x,7.05,-11.972,.09,7.4,.14,zinc,0,true)
 }
 box(0,8.653,.499,39.71,.152,1.47,stone);
 site('陈明游泳馆 · 南门窗格与檐板',421.35,-218.42,.043,27);

 // The paved exercise area is way 84652147. Equipment details and spacing
 // are an approximation. Fit the bars between existing shade trees.
 for(const [index,[x,z]] of exercisePads.entries()){
  box(0,.013,0,10.1,.126,5.15,0x969790);
  box(0,.079,0,8.98,.01,3.545,index?0x50817c:0x995e51);
  for(let j=-3;j<=3;j++)box(j*1.15,.088,0,.011,.007,3.535,steel,0,true);
  const h=[1.47,1.95,2.35,2.42];
  for(let j=0;j<5;j++){
   const u=(j-2)*1.68,y=h[Math.min(j,3)];
   box(u,.119,0,.224,.17,.221,steel);
   box(u,.16+y*.5,0,.106,y,.107,0x245e59);
   box(u,.18+y,0,.151,.089,.151,0xd9bf6a);
   if(j>3)continue;
   box(u+.84,y,0,1.68,.055,.055,alloy);
   for(const k of [0,1])box(u+k*1.68,y,0,.146,.112,.145,0xe0b556,0,true)
  }
  site('紫操东南侧 · 林下健身区 '+(index+1),x,z,.046,8)
 }
 const {x,z,angle,halfLength:L,halfWidth:W,radius:R}=northRink;
 const red=0xb93743,gold=0xe5a63b,surface=.122;
 box(0,.04,0,L*2+2.2,.14,W*2+2.2,granite);
 // Rounded corners and see-through upper boards follow the rink photograph.
 const screen=[],border=[];
 function panel(x1,z1,x2,z2){
  const a=Math.atan2(z1-z2,x2-x1),length=Math.hypot(x2-x1,z2-z1),u=(x1+x2)/2,v=(z1+z2)/2;
  box(u,.76,v,length+.024,1.18,.148,white,a);
  box(u,.241,v,length+.037,.216,.189,gold,a);
  box(u,1.327,v,length+.04,.092,.202,red,a);
  box(x1,2.35,z1,.068,2.16,.068,steel);
  box(u,3.414,v,length+.013,.049,.052,zinc,a,true);
  box(x1,.768,z1,.021,1.029,.156,granite,a,true);
  const A=[x1,1.34,z1],B=[x2,1.34,z2],C=[x2,3.415,z2],D=[x1,3.415,z1];
  screen.push(...A,...B,...C,...A,...C,...D)
 }
 function line(a,b,n,gate){
  const p=j=>[a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n];
  for(let j=0;j<n;j++){
   const A=p(j),B=p(j+1);border.push(A);
   if(gate&&j===Math.floor(n*.5)){
    box(A[0],1.73,A[1],.107,3.37,.107,zinc);
    box(B[0],1.73,B[1],.107,3.37,.107,zinc);
    continue
   }
   panel(...A,...B)
  }
 }
 for(let i=0;i<4;i++){
  const u=(i===0||i===3?1:-1)*(L-R),v=(i<2?1:-1)*(W-R);
  const p=j=>[u+R*Math.cos((i+j/8)*Math.PI/2),v+R*Math.sin((i+j/8)*Math.PI/2)];
  for(let j=0;j<8;j++){border.push(p(j));panel(...p(j),...p(j+1))}
  const A=p(8);
  line(A,i%2?[A[0],-A[1]]:[-A[0],A[1]],i%2?6:13,i%2===0)
 }
 // The boards are red-capped above a yellow kick strip. The centre line
 // and goal lines sit slightly above the coloured skating tiles.
 box(0,surface+.006,0,.224,.009,W*2,red);
 for(const t of [-1,1]){
  box(t*(L-2.866),surface+.005,0,.071,.008,2*W-1.24,red);
  for(const s of [-1,1])box(t*(L-6.746),surface+.01,s*5.58,.314,.006,.314,red)
 }
 const g=site('北体东南 · 室外轮滑球场',x,z,angle,29);
 function mesh(name,geo,material,detail=0){
  const m=new T.Mesh(geo,material);m.name=name;m.userData.detail=detail;
  m.receiveShadow=true;g.add(m);return m
 }
 const shape=new T.Shape(border.map(([x,y])=>new T.Vector2(x,-y)));
 const floor=new T.ShapeGeometry(shape).rotateX(-Math.PI*.5);
 const pixels=new Uint8Array(32*32*4);
 for(let i=0;i<1024;i++){
  const light=i<32||i%32===0?219:248+(Math.imul(i,379)>>>3&7);
  pixels.set([light,light,light,255],i*4)
 }
 const tiles=new T.DataTexture(pixels,32,32);
 tiles.wrapS=tiles.wrapT=T.RepeatWrapping;tiles.generateMipmaps=true;
 tiles.minFilter=T.LinearMipmapLinearFilter;tiles.magFilter=T.LinearFilter;
 tiles.repeat.set(3,3);tiles.needsUpdate=true;
 mesh('蓝色拼装面层',floor,new T.MeshLambertMaterial({color:0x81bada,map:tiles})).position.y=surface;
 const clear=new T.BufferGeometry();
 clear.setAttribute('position',new T.Float32BufferAttribute(screen,3));
 mesh('透明挡板',clear,new T.MeshBasicMaterial({color:0x82afbe,transparent:true,opacity:.165,depthWrite:false,side:T.DoubleSide}),1);
 const crimson=new T.MeshLambertMaterial({color:red});
 for(const [u,v,r] of [[0,0,3.21],[-18.254,5.58,3],[-18.254,-5.58,3],[18.254,5.58,3],[18.254,-5.58,3]]){
  const ring=new T.RingGeometry(r-.088,r,48).rotateX(-Math.PI/2);
  mesh('争球圈',ring,crimson).position.set(u,surface+.012,v)
 }
 return {update(x,z,bird,quality){
  for(const [group,u,v,r] of groups){
   const dist=Math.hypot(u-x,v-z)-r,high=quality==='high';
   group.visible=bird||dist<(high?335:157);
   if(group.visible)for(const child of group.children){
    child.visible=!child.userData.detail||!bird&&dist<(high?88:51)
   }
  }
 }}
}
if(typeof module!=='undefined'&&module.exports)module.exports={northRink,skipNorthSportsTree,tintNorthSports,createNorthSports};
