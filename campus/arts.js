// Two adjoining performance venues between the sixth teaching building and
// Qinghua Road. Bounds include window sills but stop short of the west wing
// of the main building and the classroom block on the opposite pavement.
function isArtsFacade(x,z){
 return z>343&&z<449&&((x>218&&x<335)||(x>180&&x<=218&&z>354&&z<397))
}
function onArtsPlaza(x,z){
 if(x<162||x>252||z<364||z>427)return false;
 return (x>182&&x<251&&Math.abs(z-408)<16.5)||
   (x>162&&x<184&&Math.abs(z-378.55+(x-182.75)*.064)<10.7)
}
function createArts(T,scene,d){
 const campus=scene.children.find(m=>m.material?.customProgramCacheKey?.()==='campus').material;
 // Remove the regular office windows and their repeated beige courses only.
 // Both brick shells, the circular roof, fly tower and technical rooms stay.
 for(const o of scene.children){
  const g=o.geometry,p=g?.attributes.position;
  if(!p||o.material!==campus||!g.index||![4689,1830].includes(p.count))continue;
  const music=p.count===1830;
  g.computeBoundingBox();
  const {min,max}=g.boundingBox;
  if(music?Math.abs(max.x-223)>.3||Math.abs(min.z-355.5)>.3:
   Math.abs(min.x-218.8)>.3||Math.abs(max.z-447.1)>.3)continue;
  const index=g.index.array,mask=g.attributes.mask,co=g.attributes.color.data.array;
  let n=0;
  for(let i=0;i<index.length;i+=3){
   const j=index[i],k=j*4;
   // Two generic plant-room caps on the original roof cut through the
   // stage tower. Their walls are already fully inside it.
   if(!music&&p.getY(j)>28&&p.getX(j)>302&&co[k]===69&&co[k+1]===70&&co[k+2]===72)continue;
   if(isArtsFacade(p.getX(j),p.getZ(j))&&(mask.getX(j)===7||
      (co[k]===214&&co[k+1]===188&&co[k+2]===146&&
      p.getY(j)<(music?15.65:25.7)&&!(p.getY(j)>11.78&&p.getY(j)<12.2))))continue;
   index[n++]=j;index[n++]=index[i+1];index[n++]=index[i+2]
  }
  g.setIndex(new T.BufferAttribute(index.subarray(0,n),1));
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i),j=i*4;
   if(!isArtsFacade(x,z))continue;
   if(mask.getX(i)===5)co.set(p.getY(i)>26.1?[67,20,14]:[81,23,15],j);
   if(co[j]===214&&co[j+1]===188&&co[j+2]===146)co.set([166,149,123],j)
  }
 }
 const nav=new Uint8Array(d.paths),root=new T.Group(),near=new T.Group();
 root.name='新清华学堂与蒙民伟音乐厅';near.name='门廊及细部';root.add(near);scene.add(root);
 const cube=new T.BoxGeometry(),regular=new T.MeshLambertMaterial();
 const color=new T.Color(),coarse=[],detail=[],positions=[],rgb=[],mask=[],uv=[],indices=[];
 const stone=0xc6b59b,light=0xdeceb5,shadow=0x907f6c,slate=0x515253,iron=0x393b3d;
 const terracotta=0x914735,brick=0x9b5442,oxblood=0x71392f,bronze=0x594339,brass=0xb49a62;
 const glass=0x254150,door=0x192e38,edgeColor=0x746762;
 // A local frame follows a line of the original footprint. U runs along
 // the wall, V projects outwards. The west rotunda uses angular frames.
 let X,Z,c,s,L;
 function frame(x,z,tx,tz){X=x;Z=z;c=tx;s=tz}
 function wall(x,z,u,v){
  L=Math.hypot(u-x,v-z);frame((x+u)*.5,(z+v)*.5,(u-x)/L,(v-z)/L)
 }
 function point(u,y,v){return [X+c*u-s*v,y,Z+s*u+c*v]}
 function block(u,y,v,w,h,b,paint,fine=false){
  const [x,,z]=point(u,y,v);
  const m=new T.Matrix4().set(c*w,0,-s*b,x,0,h,0,y,s*w,0,c*b,z,0,0,0,1);
  (fine?detail:coarse).push([m,paint])
 }
 function trim(...a){block(...a,true)}
 function quad(a,b,d,e,paint,kind=0){
  const n=mask.length;
  color.setHex(paint);
  for(const q of [a,b,d,e]){
   positions.push(...q);rgb.push(color.r,color.g,color.b);mask.push(kind);
   uv.push((q[0]+q[2])*.29,q[1]*.278)
  }
  indices.push(n,n+1,n+2,n,n+2,n+3)
 }
 function panel(x,y,z,w,h,paint,kind=0){
  quad(point(x-w/2,y,z),point(x+w/2,y,z),point(x+w/2,y+h,z),point(x-w/2,y+h,z),paint,kind)
 }
 function windowBay(x,y,z,w,h,n=2,m=3,frameColor=bronze){
  panel(x,y,z,w,h,glass,14);
  for(const k of [-1,1]){
   block(x+k*w*.5,y+h*.5,z+.034,.093,h+.12,.12,frameColor);
   block(x,y+h*(k+1)*.5,z+.034,w+.055,.094,.124,frameColor)
  }
  for(let j=1;j<n;j++)trim(x+w*(j/n-.5),y+h*.5,z+.041,.039,h,.058,frameColor);
  for(let j=1;j<m;j++)trim(x,y+h*j/m,z+.042,w,.043,.069,frameColor);
  block(x,y-.099,z+.082,w+.24,.124,.302,stone)
 }
 function pair(x,y,z,w,h){
  panel(x,y,z,w,h,door,14);
  for(const i of [-1,0,1])block(x+i*w/2,y+h/2,z+.06,i===0?.064:.121,h,.129,bronze);
  for(const h0 of [.108,h*.813,h])block(x,y+h0,z+.076,w,.118,.105,bronze);
  trim(x,y+h*.809,z+.134,w-.098,.024,.019,brass);
  trim(x,y+.177,z+.122,w-.121,.063,.032,edgeColor);
  for(const k of [-1,1]){
   trim(x+k*w*.244,y+h*.91,z+.065,.058,.17*h,.082,bronze);
   trim(x+k*.126,y+1.23,z+.226,.031,.81,.039,brass);
   for(const a of [.889,1.559])trim(x+k*.126,y+a,z+.153,.042,.041,.142,brass)
  }
 }
 // Keep the existing campus grid. Raise the walkable cells over the new
 // pavement and stairs and exclude only the part behind the matching doors.
 function apron(half,run,height,stepCount,landing,depth,width){
  const y0=.19,span=half*2,dy=(height-y0)/stepCount,dz=run/stepCount;
  block(0,.048,depth*.5,width,.264,depth,0xa9a299);
  panelGround(-width/2,width/2,0,depth,.19,0xa9a299);
  for(let k=0;k<stepCount;k++){
   const h=height-dy*k,b=k?dz:landing+dz,z=k?landing+dz*(k+.5):b*.5;
   block(0,(h+.13)*.5,z,span,h-.13,b,0xa9a39b);
   block(0,h-.022,z+b*.5-.031,span+.014,.044,.105,light);
   for(let j=1;j<12;j++)trim(span*(j/12-.5),h+.002,z,.011,.006,b-.082,shadow)
  }
  for(const k of [-1,1]){
   block(k*(half+.18),height*.5,landing*.5,.36,height,landing,stone);
   for(let i=0;i<stepCount;i++){
    const h=height-i*dy;
    block(k*(half+.18),h*.5,landing+dz*(i+.5),.36,h,dz+.005,stone)
   }
   block(k*(half-.25),.192,(depth+run+landing)/2,.263,.013,depth-run-landing,0x7c7970)
  }
  for(let i=Math.floor((X-depth-width+940)*2);i<=(X+width+940)*2;i++){
   for(let j=Math.floor((Z-width+910)*2);j<=(Z+width+910)*2;j++){
    const dx=(i+.5)*.5-940-X,dz0=(j+.5)*.5-910-Z;
    const u=dx*c+dz0*s,v=-dx*s+dz0*c,index=3800*j+i;
    if(!nav[index]||Math.abs(u)>width*.5||v<0||v>depth)continue;
    if(v<.78){nav[index]=0;continue}
    const k=Math.min(stepCount,Math.max(0,Math.floor((v-landing)/dz)));
    nav[index]=Math.round(100*(Math.abs(u)>half+.36?y0:height-k*dy))
   }
  }
 }
 function panelGround(l,r,z,v,y,paint){
  quad(point(l,y,z),point(l,y,v),point(r,y,v),point(r,y,z),paint,2)
 }
 // The arc is fitted to ten surveyed chords. The original footprint sits
 // behind its brick cladding, with a vented frieze below the upper gallery.
 const radius=34.86;
 function arc(u,r=radius,y=0){
  const a=u/radius+.042;return [281-r*Math.cos(a),y,407.48+r*Math.sin(a)]
 }
 function bay(u){
  const [x,,z]=arc(u),a=u/radius+.042;
  frame(x,z,Math.sin(a),Math.cos(a))
 }
 function curved(start,end,y,h,v,paint,kind=0,depth=0){
  const count=Math.ceil((end-start)/1.22),r=radius+v;
  for(let i=0;i<count;i++){
   const a=start+(end-start)*i/count,b=start+(end-start)*(i+1)/count;
   const p=arc(a,r,y),q=arc(b,r,y),t=arc(b,r,y+h),u=arc(a,r,y+h);
   quad(p,q,t,u,paint,kind);
   if(depth){
    quad(q,p,arc(a,r-depth,y),arc(b,r-depth,y),paint);
    quad(u,t,arc(b,r-depth,y+h),arc(a,r-depth,y+h),paint)
   }
  }
 }
 const lo=-59.16,hi=60.53;
 // The replacement arc lies just outside the old polygonal wall. Close
 // only the 0–2 m sliver between that wall and the round cladding.
 for(let i=(940+245)*2;i<(940+289)*2;i++)for(let j=(910+372)*2;j<(910+444)*2;j++){
  const dx=281-(i*.5-939.75),dz=j*.5-909.75-407.48,r=Math.hypot(dx,dz);
  if(r<32||r>radius+.15)continue;
  const u=(Math.atan2(dz,dx)-.042)*radius;
  if(u>lo&&u<hi)nav[j*3800+i]=0
 }
 curved(lo,hi,.013,25.84,0,brick,5);
 for(const [y,h,d,paint] of [[.09,.86,.177,shadow],[1.074,.21,.236,stone],
     [12.908,.203,.218,shadow],[13.146,.236,.427,light],[23.137,.125,.26,stone],
     [24.915,.285,.354,shadow],[25.24,.24,.51,light],[25.508,.482,.194,stone]]){
  curved(lo,hi,y,h,d,paint,0,d+.083)
 }
 // Narrow, vertically divided lights run around the sides. Above them,
 // tall paired windows and deep limestone returns follow the same radius.
 for(let j=-10;j<=10;j++){
  bay(j*5.525);
  if(Math.abs(j)>2){
   for(const side of [-1,1]){
    const x=side*.665;
    windowBay(x,1.58,.016,.763,10.761,2,5,bronze);
    block(x+side*.495,6.94,.133,.217,11.183,.423,light);
    trim(x-side*.441,6.944,.096,.128,11.086,.261,stone)
   }
   block(0,12.417,.167,2.569,.214,.473,light)
  }
  for(const k of [-1,1])windowBay(k*.888,14.25,.078,1.503,8.48,2,4,0x51443e);
  for(const k of [-1,0,1]){
   block(k*1.758,18.471,.145,.242,8.784,.472,stone);
   trim(k*1.758,18.474,.403,.105,8.79,.06,light)
  }
  block(0,14.046,.216,4.017,.278,.52,light);
  block(0,22.903,.187,4.018,.247,.474,stone);
  trim(0,23.924,.085,4.146,.401,.092,terracotta)
 }
 // The frame jumps out below a recessed line of transom glass.
 curved(-13.836,13.836,8.035,4.857,.176,oxblood,5);
 curved(-13.932,13.932,7.839,.28,.373,shadow,0,.44);
 curved(-13.735,13.735,5.837,1.988,.097,glass,14);
 for(let j=-11;j<=11;j++){
  bay(j*1.223);block(0,6.837,.156,.075,2.128,.208,bronze)
 }
 for(let j=-24;j<=24;j++){
  bay(j*.55);trim(0,10.479,.213,.042,4.683,.121,terracotta)
 }
 const title=campusInscription(T,'新清华学堂',17.13,2.83,'#eac572',{script:true,bronze:true});
 title.geometry.dispose();
 title.geometry=new T.PlaneGeometry(17.13,2.83,44,1);
 const pos=title.geometry.attributes.position;
 for(let i=0;i<pos.count;i++)pos.setXYZ(i,...arc(pos.getX(i),radius+.351,pos.getY(i)+10.438));
 title.geometry.computeVertexNormals();title.name='新清华学堂';root.add(title);
 bay(0);
 apron(12.74,3.815,1.29,8,3.74,40.24,29.35);
 block(0,5.634,1.698,26.27,.424,5.021,bronze);
 block(0,5.799,4.22,26.563,.187,.139,light);
 block(0,5.524,4.212,26.35,.119,.144,shadow);
 for(let j=-8;j<=8;j++){
  trim(j*1.566,5.394,2.158,.079,.12,4.001,bronze);
  trim(j*1.566,5.316,3.467,.129,.055,.152,0xecd1a3)
 }
 for(let i=-2;i<=2;i++){
  const x=i*4.864;
  pair(x,1.299,.286,2.485,4.016);
  for(const side of [-1,1]){
   const p=x+side*1.746;
   panel(p,1.3,.203,.995,4.013,door,14);
   block(p,4.563,.364,.995,.114,.127,bronze);
   trim(p,2.417,.327,.998,.05,.103,brass);
   trim(p,1.404,.293,.979,.163,.178,bronze)
  }
  for(const u of (i===-2?[-1,1]:[1])){
   const p=x+2.432*u;
   block(p,3.343,.292,.374,4.11,.465,oxblood);
   block(p,1.613,.303,.409,.628,.488,shadow);
   trim(p,4.979,.545,.409,.146,.09,stone)
  }
 }
 for(const k of [-1,1]){
  block(k*12.366,3.262,-1.005,.509,4.27,3.064,terracotta);
  block(k*12.371,3.269,.498,.597,4.255,.469,stone)
 }

 // Backstage and the south return retain deep, largely solid brick
 // surfaces. Their doors and narrow light strips are separate from the
 // public lobby. The lower north wing follows its own three-storey grid.
 function cap(h){
  for(const [height,b,w,paint] of [[1.21,.204,.24,stone],[h-1.047,.129,.162,shadow],
    [h-.815,.239,.348,stone],[h+.162,.094,.52,light]]){
   block(0,height,.075,L+.068,b,w,paint)
  }
 }
 function back(count,loading){
  cap(25.78);
  const span=(L-1.3)/count;
  for(let j=0;j<count;j++){
   const x=(j+.5-count*.5)*span;
   if(loading&&Math.abs(x)<span*.55){
    block(x,3.045,.113,5.622,6.037,.223,iron);
    for(let i=0;i<19;i++)trim(x,.276+i*.303,.234,5.29,.277,.048,0x5b5c5d);
    block(x,6.274,.743,6.225,.195,1.654,slate)
   }else if(j===0||j===count-1){
    pair(x,.184,.111,2.42,3.25);
    block(x,3.545,.757,3.251,.149,1.688,bronze);
    block(x,.097,.697,3.323,.195,1.55,stone)
   }else if(j%3===1){
    windowBay(x,1.97,.077,1.204,7.538,2,4)
   }
   if(!loading||j<2||j>=count-2){
    for(const k of [-1,1])windowBay(x+k*.784,14.354,.095,.938,7.929,1,4);
    block(x,14.145,.092,3.142,.203,.434,stone)
   }else{
    block(x,20.16,.124,2.664,1.51,.179,bronze);
    for(let i=-3;i<=3;i++)trim(x,20.16+i*.194,.248,2.626,.087,.105,edgeColor)
   }
   if(j)block(x-span*.5,12.514,.077,.341,22.237,.238,terracotta)
  }
 }
 wall(288.13,446.28,322.72,444.45);back(6,false);
 wall(322.72,444.45,322.03,431.92);cap(25.78);
 for(const k of [-1,1])windowBay(k*2.68,4.52,.066,1.312,15.546,2,7);
 wall(322.03,431.92,333.02,431.45);cap(25.78);
 wall(333.02,431.45,330.08,366.28);back(11,true);
 wall(330.08,366.28,284.43,369.16);
 for(let i=-3;i<=3;i++){
  windowBay(i*6.21,15.72,.084,2.12,6.501,2,3);
  block(i*6.21,22.373,.119,2.534,.215,.465,stone)
 }
 block(0,24.83,.163,L,.247,.45,stone);
 // Close the two short returns where the curved cladding meets the fly
 // house and the north service block.
 for(const [t,a,b] of [[lo,284.43,369.16],[hi,288.13,446.28]]){
  const [x,,z]=arc(t);
  wall(x,z,a,b);panel(0,0,0,L,25.88,brick,5);cap(25.78)
 }
 function studios(count,central){
  cap(11.89);
  const span=(L-1.1)/count;
  for(let j=0;j<count;j++){
   const x=(j+.5-count*.5)*span;
   if(central&&Math.abs(x)<span*.5){
    pair(x,.188,.131,3.03,3.24);
    block(x,.096,.63,4.722,.196,1.442,stone);
    block(x,3.56,1.02,5.202,.261,2.184,bronze);
    windowBay(x,4.006,.181,3.834,6.286,4,4)
   }else{
    for(let r=0;r<3;r++)windowBay(x,1.372+r*3.49,.072,2.344,2.296,3,2);
    if(j%3===1)for(const k of [-1,1])trim(x+k*1.427,5.94,.186,.117,9.535,.171,shadow)
   }
  }
 }
 wall(328.72,344.85,219.91,351.7);studios(23,true);
 wall(330.08,366.28,328.72,344.85);studios(4,false);
 wall(222.29,373.057,277.11,369.596);studios(11,false);

 // Roof seams stop at the fly tower. The stepped perimeter cap uses the
 // source roof's actual centre (279,407), offset from the front facades.
 for(let j=0;j<64;j++){
  const a=(j+.5)*Math.PI/32,tx=Math.cos(a),tz=Math.sin(a);
  if(tx>.8)continue;
  frame(279+tx*27.551,407+tz*27.551,tz,-tx);
  block(0,28.399,0,2.718,.169,.57,slate);
  trim(0,28.528,.067,2.714,.074,.325,0x92918b);
  frame(279+tx*14.237,407+tz*14.237,tz,-tx);
  block(0,28.641,0,.066,.093,24.247,0x626663);
  block(0,28.684,12.07,2.603,.102,.162,slate)
 }
 const capMesh=new T.Mesh(new T.CylinderGeometry(2.237,2.498,.265,28),
   new T.MeshLambertMaterial({color:0x707576}));
 capMesh.name='圆形屋顶 · 中央压盖';capMesh.position.set(279,28.744,407);
 capMesh.receiveShadow=capMesh.castShadow=true;root.add(capMesh);
 for(const line of [[300.508,392.408,301.708,422.384],[301.708,422.384,321.492,421.592],
   [321.492,421.592,320.292,391.616],[320.292,391.616,300.508,392.408]]){
  wall(...line);
  block(0,34.427,0,L+.26,.125,.666,stone);
  block(0,33.869,.176,L+.119,.152,.398,shadow);
  block(0,33.638,.151,L+.097,.187,.413,light);
  for(const k of [-1,1]){
   const u=k*L*.319;
   block(u,31.982,.087,2.433,1.418,.158,iron);
   for(let j=-3;j<=3;j++)trim(u,31.982+j*.188,.212,2.365,.073,.15,edgeColor)
  }
 }
 for(const x of [229.11,239.63,264.56,284.97,309.71,320.28]){
  const z=358.989-(x-234.51)*.06273;
  frame(x,z,.99802,-.06273);
  block(0,12.269,0,5.277,.309,2.759,slate);
  block(0,12.461,0,5.055,.105,2.455,0x738687);
  for(let j=-2;j<=2;j++)block(j*1.046,12.555,0,.081,.112,2.554,0x9c9890)
 }

 // Mong Man Wai Concert Hall. The projecting west lobby has three large
 // stone-framed lights and paired timber doors, unlike the adjacent theatre.
 wall(182.16,369.36,183.34,387.71);
 apron(8.32,1.972,.852,5,2.342,20.33,18.944);
 for(let j=-1;j<=1;j++){
  const x=j*5.92;
  windowBay(x,1.068,.121,5.28,11.76,4,6,bronze);
  for(const k of [-1,1]){
   block(x+k*2.662,7.043,.268,.313,12.307,.573,light);
   trim(x+k*2.407,7.095,.224,.145,12.146,.338,shadow)
  }
  block(x,4.124,.49,5.38,.24,.747,stone);
  block(x,12.904,.395,5.522,.226,.574,light);
  if(!j){
   for(const k of [-1,1])pair(k*1.136,.875,.594,2.183,3.067)
  }else{
   pair(x,.875,.571,2.333,3.067);
   for(const k of [-1,1]){
    block(x+k*1.82,2.438,.563,1.16,3.056,.152,0x654331);
    trim(x+k*1.82,2.472,.673,.933,2.781,.086,0x4d3024)
   }
  }
 }
 block(0,14.284,.329,18.538,2.39,.698,0x854332);
 for(let i=-8;i<=8;i++)trim(0,14.284+i*.129,.685,18.363,.014,.022,0x73392c);
 for(const [y,h,d,tint] of [[13.105,.179,.813,light],[15.472,.166,.763,shadow],[15.731,.274,1.085,light],[15.968,.193,.792,stone]]){
  block(0,y,.48,19.346,h,d,tint)
 }
 const musicTitle=campusInscription(T,'蒙民伟音乐厅',14.981,1.937,'#eed284',{script:true,bronze:true});
 musicTitle.position.set(...point(0,14.215,.751));
 musicTitle.rotation.y=Math.atan2(-s,c);root.add(musicTitle);
 for(const line of [[188.71,394.9,222.51,392.77],[220.2,356.24,186.71,358.35],
     [222.51,392.77,221.23,373.14],[186.71,358.35,187.38,369.02],[188.23,387.41,188.71,394.9]]){
  wall(...line);cap(15.74);
  const n=L>30?6:L>18?3:1;
  for(let i=0;i<n;i++){
   const x=(i+.5-n*.5)*(L-1.4)/n;
   if(i===1&&n===3)pair(x,.121,.104,2.67,3.349);
   else windowBay(x,1.428,.084,1.925,3.424,2,3);
   for(const k of [-1,1])windowBay(x+k*.698,6.641,.092,1.098,6.059,2,4);
   block(x,12.899,.154,3.265,.181,.49,stone);
   block(x,6.402,.109,3.173,.208,.451,stone)
  }
 }
 frame(202.03,375.594,.998,-.063);
 for(const k of [-1,1]){
  block(0,18.526,k*2.613,7.306,.147,.187,slate);
  block(k*3.579,18.527,0,.173,.147,5.312,slate);
  block(k*8.527,16.238,0,2.963,.44,9.892,0x656668);
  for(let j=-6;j<=6;j++)block(k*8.527,16.492,j*.756,2.978,.076,.083,0x929390)
 }
 function batch(parts,parent,cast){
  const mesh=new T.InstancedMesh(cube,regular,parts.length);
  parts.forEach(([m,tint],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,color.setHex(tint))});
  mesh.name=cast?'窗台、门楣、舞台塔与屋盖':'格窗、拉手与檐口';
  mesh.castShadow=cast;mesh.receiveShadow=true;mesh.computeBoundingSphere();parent.add(mesh)
 }
 batch(coarse,root,true);batch(detail,near,false);
 const geom=new T.BufferGeometry();
 for(const [key,arr,size] of [['position',positions,3],['color',rgb,3],['mask',mask,1],['uv',uv,2]]){
  geom.setAttribute(key,new T.Float32BufferAttribute(arr,size))
 }
 geom.setAttribute('occ',new T.Float32BufferAttribute(new Array(mask.length).fill(1),1));
 geom.setIndex(indices);geom.computeVertexNormals();geom.computeBoundingSphere();
 const skin=new T.Mesh(geom,campus);
 skin.name='弧形砖墙、门厅与反射玻璃';skin.castShadow=skin.receiveShadow=true;root.add(skin);
 return {update(x,z,bird,quality){
  const dist=(x-258)**2+(z-394)**2;
  root.visible=bird||dist<(quality==='low'?508:972)**2;
  near.visible=!bird&&dist<(quality==='low'?103:168)**2
 }}
}
