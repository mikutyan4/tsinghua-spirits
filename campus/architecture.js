// The two wings in campus.bin have flat caps. Connect them to the old
// centre and gable using the measured eaves around the entire courtyard.
function xuetangRoof(T,scene){
 const group=new T.Group();
 group.name='清华学堂 · 红瓦坡顶与老虎窗';group.position.set(-46,0,329.5);
 group.rotation.y=.086;scene.add(group);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
 const ctx=canvas.getContext('2d');
 const tones=['#a4492e','#b45132','#a5452c','#b75535','#b15131','#b04e30'];
 for(let row=0;row<16;row++)for(let col=0;col<16;col++){
  const u=col*32,v=row*32;
  ctx.fillStyle=tones[(Math.imul(7919*row+col,0x9e3779b1)>>>16)%tones.length];
  ctx.fillRect(u,v,32,32);
  ctx.fillStyle='rgba(61,24,12,.24)';ctx.fillRect(u,v,4,32);ctx.fillRect(u,v+29,32,3);
  ctx.fillStyle='rgba(247,166,95,.25)';ctx.fillRect(u+4,v,5,30);ctx.fillRect(u,v+27,32,2)
 }
 const tile=new T.CanvasTexture(canvas);tile.wrapS=tile.wrapT=T.RepeatWrapping;
 tile.colorSpace=T.SRGBColorSpace;tile.anisotropy=8;
 const pos=[],uv=[],boxes=[],axis=new T.Vector3(1,0,0);
 const clay=0x9f432c,ash=0x80796c,cream=0xe6dbc8,sash=0x563f35;
 function slab(a,b,c,d){
  const edge=new T.Vector3().subVectors(b,a).normalize();
  const slope=new T.Vector3().subVectors(c,a);
  slope.addScaledVector(edge,-slope.dot(edge)).normalize();
  for(const p of c===d?[a,b,c]:[a,b,c,a,c,d]){
   pos.push(p.x,p.y,p.z);uv.push(p.dot(edge)/3.52,p.dot(slope)/4.48)
  }
 }
 function beam(a,b,h,w,tint){
  const delta=new T.Vector3().subVectors(b,a);
  const size=new T.Vector3(delta.length()+.015,h,w);
  const q=new T.Quaternion().setFromUnitVectors(axis,delta.normalize());
  boxes.push([new T.Matrix4().compose(a.clone().lerp(b,.5),q,size),tint])
 }
 function v(x,y,z){return new T.Vector3(x,y,z)}
 const eaves=[[-41,-16.8],[-41,-38.63],[-54.26,-38.63],[-54.26,-2.94],
  [-43.2,7.79],[47.07,7.79],[56.02,-2.81],[56.02,-37.16],[41.93,-37.16],
  [41.93,-16.61],[32.41,-7.09],[-29.26,-7.09]].map(([x,z])=>v(x,10.16,z));
 const west=v(-47.62,13.75,-10),east=v(48.95,13.75,-10);
 const left=v(-47.62,13.75,-32),right=v(48.95,13.75,-30.55);
 const a=v(-39.7,13.75,0),b=v(41.1,13.75,0);
 const ridge=[west,left,left,west,a,b,east,right,right,east,b,a];
 for(let i=0;i<eaves.length;i++){
  const j=(i+1)%eaves.length;
  slab(eaves[i],eaves[j],ridge[j],ridge[i]);
  beam(eaves[i],eaves[j],.236,.228,cream);
  beam(eaves[i],ridge[i],.136,.157,clay);
  // Both sides share the same ridge. Build the five sections just once.
  if(i===0||i>=3&&i<=6)beam(ridge[i],ridge[j],.192,.231,clay)
 }
 // The projecting south gable runs perpendicular to the main roof.
 const apex=v(0,17.55,9.04),back=v(0,17.55,-2.08);
 for(const s of [-1,1]){
  const front=v(s*8.35,13,9.04),end=v(s*8.35,13,-2.08);
  slab(front,end,back,apex);
  beam(front,apex,.203,.195,cream);beam(end,back,.183,.193,ash);
  beam(front,end,.196,.175,cream)
 }
 beam(apex,back,.215,.236,clay);
 // Close the exposed rear triangle of the transverse gable above the valley.
 for(let j=0;j<31;j++){
  const y=12.92+j*.149,w=(17.56-y)*1.81;
  beam(v(-w, y,-1.991),v(w,y,-1.991),.152,.146,ash)
 }
 function dormer(x,y,z,angle){
  const co=Math.cos(angle),si=Math.sin(angle);
  function p(u,h,d){return v(x+u*co+d*si,y+h,z-u*si+d*co)}
  function box(u,h,d,w,t,b,c){beam(p(u-w/2,h,d),p(u+w/2,h,d),t,b,c)}
  box(0,.427,-.816,1.35,1.277,1.674,ash);
  box(0,.545,.042,1.133,.919,.065,0x2f3739);
  for(const s of [-1,1]){
   box(.602*s,.536,.097,.092,1.044,.104,sash);
   box(0,.535+s*.47,.094,1.22,.078,.104,sash);
   const low=p(s*.842,1.032,.213),peak=p(0,1.467,.213);
   slab(low,p(.842*s,1.032,-1.872),p(0,1.467,-2.78),peak);
   beam(low,peak,.093,.085,cream)
  }
  for(let k=0;k<6;k++)box(0,1.053+.064*k,-.976,1.41-k*.226,.069,2.108,ash);
  box(0,.546,.105,.048,.923,.067,cream);box(0,.526,.105,1.101,.043,.069,cream);
  box(0,.027,.117,1.394,.099,.264,cream)
 }
 for(const x of [-34.8,-23.7,-13.3,14.1,25.3,36.5])dormer(x,11.08,5.55,0);
 for(const x of [-23.6,-11,10.8,23.5])dormer(x,11.15,-4.78,Math.PI);
 for(const z of [-27.8,-16.2]){
  dormer(-52.19,11.19,z,-Math.PI/2);dormer(53.81,11.19,z,Math.PI/2)
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
 const roof=new T.Mesh(g,new T.MeshLambertMaterial({map:tile,side:T.DoubleSide}));
 const trim=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),boxes.length),color=new T.Color();
 boxes.forEach(([m,c],i)=>{trim.setMatrixAt(i,m);trim.setColorAt(i,color.setHex(c))});
 trim.computeBoundingSphere();
 for(const m of [roof,trim]){m.castShadow=true;m.receiveShadow=true;group.add(m)}
 return group
}

// Rectangles were measured from the source mesh, then indexed by their world-space cell.
// The full campus keeps its silhouettes. Only near architecture receives relief pieces.
function makeArchitecture(T,scene,d){
 const parts=new Float32Array(d.panels),cells=new Map(),groups=[];
 const key=(x,z)=>Math.floor(x/48)+64*Math.floor(z/48);
 for(let i=0;i<parts.length;i+=7){
   if(parts[i]>274&&parts[i]<369&&parts[i+2]>225&&parts[i+2]<318)continue;
   if(parts[i]>806&&parts[i]<878&&parts[i+2]>-60&&parts[i+2]<16)continue;
   if(typeof shouldReplaceFacade==='function'&&shouldReplaceFacade(parts[i],parts[i+2]))continue;
   if(isArtsFacade(parts[i],parts[i+2]))continue;
   const n=key(parts[i],parts[i+2]);let a=cells.get(n);
   if(!a)cells.set(n,a=[]);
   a.push(i)
 }
 const color=new T.Color(),m=new T.Matrix4(),material=new T.MeshLambertMaterial();
 function batch(geometry,max,shadows=true){
  const mesh=new T.InstancedMesh(geometry,material,max);mesh.count=0;mesh.receiveShadow=true;
  mesh.castShadow=shadows;mesh.name='建筑 · 门窗和檐口';mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  scene.add(mesh);groups.push(mesh);return mesh
 }
 const cube=new T.BoxGeometry(),boxes=batch(cube,21500,false),features=batch(cube,6200,true),tubes=batch(new T.CylinderGeometry(.5,.5,1,18),350);
 let co=1,si=0,X=0,Y=0,Z=0;
 function orient(x,y,z,a){X=x;Y=y;Z=z;co=Math.cos(a);si=Math.sin(a)}
 function part(x,y,z,w,h,b,c,t=boxes,angle=0){
  if(t.count>=t.instanceMatrix.count)return;
  const cx=Math.cos(angle),sx=Math.sin(angle);
  m.set(co*cx*w,-co*sx*h,si*b,X+co*x+si*z,sx*w,cx*h,0,Y+y,-si*cx*w,si*sx*h,co*b,Z+co*z-si*x,0,0,0,1);
  let i=t.count++;t.setMatrixAt(i,m);t.setColorAt(i,color.setHex(c))
 }
 const light=0xe6d7be,stone=0xc2b7a8,metal=0x454949,dark=0x2c3031;
 // Folded fabric hangs inside the existing Zijing balconies. Keep the top
 // edge on the rod and let the hem flare slightly into the recess.
 const fabric=new T.PlaneGeometry(1,1,12,4),verts=fabric.attributes.position;
 for(let j=0;j<verts.count;j++){
   const x=verts.getX(j),fall=.5-verts.getY(j),fold=Math.sin(18*x)+.42*Math.sin(34*x+.5);
   verts.setXYZ(j,x*(1+.09*fall),.5-fall+.016*fall*fold,.025*fold*fall+.033*fall*fall)
 }
 fabric.computeVertexNormals();
 const linen=batch(fabric,512,false);
 linen.material=new T.MeshLambertMaterial({side:T.DoubleSide});
 linen.name='紫荆公寓 · 阳台晾晒';
 const fabrics=[0xe5e1d2,0xb3c8ce,0x838eac,0xc2b4a1,0x5b697d,0xbd8786,0x8fafa7,0xe7d2bf];
 function balcony(i,w,top){
   const shade=0x7d8583,pale=0xd3cdbe;
   part(0,top+.013,.048,w+.03,.09,.132,pale,features);
   part(0,-top-.083,.005,w,.032,.092,0x746c63);
   part(0,top+1.025,-.67,.083,1.97,1.31,0xafa89a,features);
   const rod=top+1.614;
   for(const side of [-1,1]){
     const center=side*w*.241,span=w*.414;
     part(center,rod,-.397,span,.029,.031,shade);
     for(const s of [-1,1])part(center+s*span*.43,rod+.174,-.397,.023,.366,.028,shade);
     // A stable seed per bay keeps the same pattern after a walk or teleport.
     const seed=Math.imul(i+side,0x9e3779b1)>>>0;
     if(seed%12>2)continue;
     const count=1+((seed>>>6)%3);
     for(let j=0;j<count;j++){
       const bits=seed>>>(j*7),length=.64+.069*(bits&7);
       const u=center-.29*side+(j-(count-1)*.5)*.59;
       part(u,rod-length*.5,-.397,.41+.036*((bits>>>3)&3),length,1,fabrics[(bits>>>5)&7],linen)
     }
   }
 }
 function windowAt(i,dist,hd){
   let x=parts[i],y=parts[i+1],z=parts[i+2],a=parts[i+3],w=parts[i+4],h=parts[i+5],k=parts[i+6];
   const mech=k===5&&x> -107&&x< -12&&z>411&&z<471&&Math.abs(h-2.595)<.01;
   if(dist>(k===1||k===9?157:k===7?138:k===6?(hd?122:92):mech?123:k===5?(hd?77:52):k===2?(hd?89:75):95)**2)return;
   orient(x,y,z,a);
   const side=w*.5,top=h*.5;
   if(mech){
     // Front sashes are part of the modelled entrance in faculty.js.
     if(z>465&&Math.abs(a-.059)<.01)return;
     part(0,-top-.048,.092,w+.21,.085,.24,0xc7b9a7,features);
     for(const s of [-1,1]){
      part(s*side,0,.063,.088,h+.086,.115,0x70372b);
      part(0,s*top,.063,w-.086,.087,.113,0x70372b)
     }
     for(let q=-1;q<=1;q++){
      part(q*w/4,0,.076,q?.03:.061,h-.061,.049,0xe2dfcd);
      part(0,q*h/4,.081,w-.086,q===1?.057:.032,.041,0xe2dfcd)
     }
     return
   }
   if(k===9){
     // Pinkish spandrel panels sit behind the pale limestone window piers.
     for(let j=0;j<7;j++){
      part(0,-9.09+3.06*j,.018,w,1.015,.032,0x967e70);
      part(0,-9.52+3.06*j,.042,w,.074,.052,0x8c6959)
     }
     for(let s of [-1,1]){
      part(s*(side+.14),0,.11,.245,h,.31,0xd5c4b1,features);
      part(s*(side+.26),0,.076,.055,h,.18,0xeadfcd)
     }
     return
   }
   if(k===8){
     for(let l of [0,1,2]){
      const yy=-top+3.65*l+.12;if(yy>top)continue;
      part(0,yy,.084,w+.02,.115,.21,0xcfccc0,features);
      part(0,yy-.116,.031,w,.085,.064,0x7c837f)
     }
     return
   }
   if(k===7){
     for(let [yy,r,dep,tint] of [[1.23,.22,.22,stone],[5.37,.12,.11,stone],[9.22,.27,.27,light],[9.54,.10,.47,0x907967],[9.93,.19,.68,light]])part(0,yy-Y,dep*.5,w,r,dep+.03,tint,features);
     // The ashlar string courses are interrupted by dark metal rain pipes.
     if(x> -104&&x<10&&z>287&&z<341&&h<10){
      for(const s of [-1,1]){
       const u=s*(side-.721);
       part(u,4.98-Y,.194,.108,9.249,.108,0x685c51,tubes);
       for(let j=0;j<4;j++)part(u,1.346+j*2.45-Y,.164,.136,.072,.192,0x887967);
       part(u,.615-Y,.199,.159,.48,.161,0x534c44,tubes)
      }
      for(let j=0;j<Math.floor(w/.465);j++)part(-side+.209+j*.465,9.733-Y,.312,.19,.228,.273,0xd9c7ae)
     }
     return
   }
   if(k===6){
     if(zijingBlock(x,z))return; // Track-facing buildings have their own paired balconies.
     // Recessed balconies. Metal handrail, uprights, condenser with vent grille.
     part(0,top+.16,.054,w,.048,.058,metal);
     for(let j=-3;j<=3;j++)part(j*w/6,top+.078,.05,.039,.177,.04,metal);
     part(0,-top,.054,w,.14,.144,0xb9b2a6);
     if(hd&&dist<71**2)balcony(i,w,top);
     if(dist<(hd?68:53)**2){
      const u=side-.6;
      part(u,top+1.225,-.26,.79,.53,.57,0xd2cfc2,features);
      part(u-.09,top+1.225,.035,.473,.44,.035,0x575b59);
      for(let l=-3;l<=3;l++)part(u-.09,top+1.225+l*.057,.061,.461,.022,.021,0xa7aba1);
      part(u+.259,top+1.289,.055,.1,.046,.025,0x37546a);
      for(let j of [-1,1])part(u+j*.275,top+.922,-.22,.053,.096,.58,metal)
     }
     return
   }
   let tint=k===1?0x715f52:k===3?0x432f2a:k===4?0x566266:metal;
   if(k!==4)part(0,-top-.038,.093,w+.18,.093,.23,k===1?0xcab198:k===2?0x968b7e:k===3?0xc7b097:0xb6aea3,features);
   for(let s of [-1,1])part(s*(side-.03),0,.044,.063,h+.066,.088,tint);
   part(0,top,.038,w+.082,.084,.091,tint);
   if(dist<54**2||k===3||k===4||k===1){
    part(0,-top+.009,.046,w,.06,.089,tint);
    part(0,top*.47,.05,w,.047,.077,tint);
    if(k===3||w>2.8){
      for(let s of [-1,1])part(s*w*.164,0,.053,.052,h,.076,tint)
    }else part(0,0,.054,.051,h,.073,tint);
    if(k===3){
      part(0,-top-.126,.142,w+.33,.108,.285,stone,features);
      part(0,top+.127,.066,w+.27,.191,.14,0xaa937b);
      part(0,-top*.31,.057,w,.037,.06,tint)
    }
   }
 }
 const roof=xuetangRoof(T,scene);
 const hall=new T.Group();scene.add(hall);hall.name='清华学堂 · 西南入口';hall.position.set(-93.24,0,335.44);hall.rotation.y=-.611;
 // The historic inscription reads right to left directly on the stone.
 const plaque=campusInscription(T,'清華學堂',4.84,.94,'#262322',{reverse:true,script:true});
 plaque.position.set(0,10.34,1.382);hall.add(plaque);
 function school(){
   orient(hall.position.x,0,hall.position.z,hall.rotation.y);
   const pale=0xeee2ce,grey=0x7d756c,tr=0x6b3723,red=0x9e3f25,glass=0x20313b;
   part(0,5.28,.42,9.78,10.56,.83,grey,features);
   part(0,5.49,.88,6.29,10.27,.63,0xd5c8ae,features);
   for(let s of [-1,1]){
    const x=s*3.96;
    for(let j=0;j<22;j++)part(x,.307+j*.45,1.03,1.68,.434,.51,j%2?0x898076:0x817971,features);
    part(x,.364,1.11,2,.7,.676,stone,features);
    part(x,9.93,1.114,1.99,.31,.75,pale,features);
    part(s*2.12,6.92,1.401,.414,4.07,.414,pale,tubes);
    for(let yy of [4.99,8.79]){
     part(s*2.12,yy,1.401,.57,.151,.565,pale,tubes);
     part(s*2.12,yy,1.401,.688,.09,.627,pale,features);
    }
    part(s*1.07,6.86,1.213,1.59,2.73,.128,glass);
    for(let di of [-.8,0,.8])part(s*1.07+di,6.856,1.294,.089,2.79,.096,0x40251d);
    part(s*1.07,7.89,1.3,1.64,.082,.09,0x40251d);
    for(let a=0;a<10;a++){
     let b=Math.PI*(a+.5)/10;
     part(s*1.07+.84*Math.cos(b),8.13+.43*Math.sin(b),1.298,.124,.29,.119,tr,boxes,b)
    }
    part(s*.817,1.93,1.21,1.636,3.625,.15,0x482319);
    part(s*.81,2.29,1.296,1.37,2.52,.04,0x2b2526);
    for(let f of [-1,0,1])part(s*.815+f*.723,2.28,1.337,.079,2.625,.085,tr);
    for(let yy of [1,2.04,3.58])part(s*.811,yy,1.338,1.51,.11,.082,tr);
    part(s*.124,1.772,1.419,.054,.351,.066,0xe0be74);
    part(s*1.89,1.993,1.385,.418,4.01,.359,pale,features);
    part(s*2.499,3.285,1.5,.182,.83,.184,dark,tubes);
    part(s*2.499,3.408,1.59,.312,.393,.309,0xe5d2a9,tubes);
    part(s*2.499,3.632,1.59,.38,.094,.38,dark,tubes)
   }
   for(let j=0;j<4;j++)part(0,.066+j*.047,2.94-j*.428,5.1,.128,.45,0xb4ac9d,features);
   for(let j=-9;j<=9;j++)part(j*.266,4.98,1.738,.129,.644,.138,pale,tubes);
   for(let [yy,w,h,z]of [[.124,5.8,.23,1.5],[3.94,4.36,.34,1.43],[4.35,5.09,.278,1.55],[4.61,5.31,.158,1.67],[5.31,5.15,.165,1.74],[8.956,5.695,.197,1.49],[9.29,5.94,.436,1.37],[9.769,6.31,.18,1.407],[10.895,6.24,.18,1.49],[11.29,9.98,.44,1.5],[11.57,10.522,.17,1.61],[11.93,10.25,.37,1.27]])part(0,yy,z-.14,w,h,.44,pale,features);
   part(0,10.36,.88,9.49,1.58,.904,pale,features);
   for(let j=-15;j<=15;j++)part(j*.305,11,1.523,.169,.204,.302,stone);
   for(let j=0;j<15;j++){
    let w=7.71-j*.185,y=12.2+.125*j;
    part(0,y,.046,w,.158,2.229-j*.083,j%2?red:0xab4c29,features)
   }
   part(0,14.057,0,5.42,.209,1.27,red,features);
   for(let s of [-1,1])part(s*2.81,14.104,0,.591,.218,1.29,red,features,s*.285)
 }
 // Campus nameplates run parallel to each road. The two purple ends
 // swap compass labels on the back, so both faces read the right way.
 const plates=new Map(),compass={N:'北',S:'南',W:'西',E:'东'};
 function plate(name,sub,ends){
  const key=name+ends;
  if(plates.has(key))return plates.get(key);
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=276;
  const c=canvas.getContext('2d'),font='"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
  c.textAlign='center';c.textBaseline='middle';
  c.fillStyle='#e4e4df';c.fillRect(0,0,1024,276);
  c.fillStyle=ends?'#602770':'#57395e';c.fillRect(6,6,1012,264);
  c.fillStyle='#fffefa';
  if(ends){
   for(let i=0;i<2;i++){
    const x=i?948:76;
    c.font='bold 88px '+font;c.fillText(compass[ends[i]],x,91);
    c.font='bold 78px Arial,sans-serif';c.fillText(ends[i],x,202)
   }
   c.fillStyle='#f6f5ed';c.fillRect(144,12,736,252);
   c.fillStyle='#1d2025';c.font='bold 148px '+font;
   Array.from(name).forEach((s,j)=>c.fillText(s,292+220*j,91));
   c.font='bold 65px Arial,sans-serif';c.fillText(sub,512,218)
  }else{
   c.font='bold 130px '+font;c.fillText(name,512,94);
   c.font='bold 52px Arial,sans-serif';c.fillText(sub,512,215)
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
  const mat=new T.MeshLambertMaterial({map});
  plates.set(key,mat);return mat
 }
 function signboard(name,sub,x,z,y,a,width,ends=''){
  const mesh=new T.Group(),h=width*276/1024,plane=new T.PlaneGeometry(width,h);
  mesh.name=name+' · '+sub;mesh.position.set(x,y,z);mesh.rotation.y=a;
  for(const s of [1,-1]){
   const face=new T.Mesh(plane,plate(name,sub,s===1?ends:ends.split('').reverse().join('')));
   face.rotation.y=s===1?0:Math.PI;face.position.z=s*.057;face.receiveShadow=true;
   mesh.add(face)
  }
  scene.add(mesh);return {x,z,y,a,width,h,ends,mesh}
 }
 const signage=[
  signboard('学堂路','XUETANG LU',157.25,327.33,2.75,-1.486,2.44,'NS'),
  signboard('学堂路','XUETANG LU',165.55,465.4,2.75,-1.513,2.44,'NS'),
  signboard('清华路','TSINGHUA LU',145.5,467.35,2.75,.048,2.44,'WE'),
  signboard('清华路','TSINGHUA LU',-129.7,481.84,2.75,.046,2.44,'WE'),
  signboard('紫荆公寓  8 号楼','ZIJING APARTMENT   8',230.5,-628.5,1.52,-.55,2.48)
 ];
 const globe=batch(new T.SphereGeometry(.5,14,10),48,false);
 function furniture(x,z,bird){
  for(let info of signage){
   info.mesh.visible=!bird&&Math.hypot(info.x-x,info.z-z)<145;
   if(!info.mesh.visible)continue;
   orient(info.x,0,info.z,info.a);
   const {y:cy,width,h,ends}=info,post=ends?0x99a2a6:0x566160;
   part(0,cy,0,width+.02,h+.02,.096,0x777e80,features);
   part(0,(cy-h*.5)*.5,0,.134,cy-h*.5,.134,post,tubes);
   part(0,.338,0,.227,.52,.227,0x606b70,tubes);
   part(0,.598,0,.242,.052,.242,post,tubes);
   if(ends){
    for(let s of [-1,1])part(0,cy+s*(h*.5+.026),0,width+.068,.046,.135,0xa8b0b1,features);
    part(0,cy-h*.5-.084,0,.228,.086,.228,post,tubes);
    part(0,cy+h*.5+.07,0,.132,.072,.132,post,tubes);
    part(0,cy+h*.5+.156,0,.186,.186,.186,0xbcc3c4,globe);
   }
  }
  if(bird||Math.hypot(x-545,z-464)>160)return;
  for(let [a,b] of [[524, 444], [567, 442.4], [525.8, 474], [567, 473], [526.6, 491], [567.4, 490]]){
   orient(a,0,b,.035);const black=0x2c3436;
   part(0,.376,0,.352,.756,.352,black,tubes);
   part(0,2.82,0,.16,4.6,.16,black,tubes);
   for(let sy of [.78,4.63,5.06])part(0,sy,0,.32,.12,.32,0x414247,tubes);
   part(0,5.476,0,.56,.56,.56,0xf4e8ce,globe);
   for(let s of [-1,1]){
    part(s*.364,4.78,0,.84,.077,.08,black,boxes,s*.34);
    part(s*.76,4.98,0,.19,.217,.19,black,tubes);
    part(s*.76,5.25,0,.395,.395,.395,0xe6d9bb,globe);
   }
  }
 }
 let oldX=1e7,oldZ=1e7,prev=null,lastQuality;
 return {update(x,z,bird,quality){
   if(prev===bird&&quality===lastQuality&&Math.hypot(x-oldX,z-oldZ)<3)return;
   oldX=x;oldZ=z;prev=bird;lastQuality=quality;
   for(let t of groups)t.count=0;
   roof.visible=bird||(x+46)**2+(z-329.5)**2<(quality==='high'?1020:520)**2;
   hall.visible=!bird&&Math.hypot(x+93.24,z-335.44)<170;
   if(hall.visible)school();
   furniture(x,z,bird);
   if(!bird){
    for(let u=-4;u<=4;u++)for(let v=-4;v<=4;v++){
     const a=cells.get(key(x,z)+u+64*v);
     if(a)for(let i of a)windowAt(i,(x-parts[i])**2+(z-parts[i+2])**2,quality==='high')
    }
   }
   for(let t of groups){
    t.visible=t.count>0;
    if(t.visible){t.instanceMatrix.needsUpdate=true;t.instanceColor.needsUpdate=true}
   }
 }}
}
