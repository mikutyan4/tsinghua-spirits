// 罗姆电子工程馆. Local +Z is south, +X is east.
// Ten-storey wings on either side of the higher circular atrium.
const rohmSite={x:858.1,z:-5.45,yaw:.035};
function rohmBlocked(x,z){
 const dx=x-rohmSite.x,dz=z-rohmSite.z;
 if(Math.abs(dx)>62||Math.abs(dz)>62)return false;
 const c=Math.cos(rohmSite.yaw),s=Math.sin(rohmSite.yaw);
 const X=c*dx-s*dz,Z=s*dx+c*dz;
 if(X>=-51.31&&X<=.36&&Z>=-1.93&&Z<=17.95||
    Z>=-51.31&&Z<=.36&&X>=-1.93&&X<=17.95||X*X+Z*Z<15.73**2)return true;
 // Both stairways have clear centre aisles. Avoid the parapets, posts
 // and the benches beside the north-west approach, including their ends.
 const u=Math.abs(X-Z)*Math.SQRT1_2,d=-(X+Z)*Math.SQRT1_2,f=Math.abs(d);
 if(f>=15.64&&f<=21.42&&u>=5.41&&u<=6.54||
    (u-4.934)**2+(f-16.159)**2<.765**2||
    u<4.52&&f<=16.215)return true;
 if(Math.abs(u-5.23)<.566&&(Math.abs(d-36)<1.43||Math.abs(d-58.53)<1.43))return true;
 const light=Math.round((d-30.9)/7.23);
 return light>=0&&light<6&&(d-30.9-7.23*light)**2+(u-3.98)**2<.345**2
}

function createRohm(T,scene,d){
 const root=new T.Group(),PI=Math.PI,half=PI*.5;
 root.position.set(rohmSite.x,0,rohmSite.z);root.rotation.y=rohmSite.yaw;scene.add(root);
 const city=scene.children.find(o=>o.material?.isMeshPhongMaterial&&o.material.customProgramCacheKey()==='campus').material;
 const tint=new T.Color(),p=[],c=[],uv=[],masks=[],ind=[],near=[];
 const wall=0xbd6743,soot=0x52342c,edge=0x9b4d32,steel=0x465259,al=0x9faeb0,limestone=0xbebbb1,alloy=17;
 const rnd=n=>.5+.5*Math.sin(n*133.256+2.77);
 function quad(a,b,r,s,k,col){
   const i=p.length/3;tint.setHex(col);
   for(let pt of [a,b,r,s]){p.push(...pt);c.push(tint.r,tint.g,tint.b);masks.push(k)}
   uv.push(0,0,1,0,1,1,0,1);ind.push(i,i+1,i+2,i,i+2,i+3)
 }
 function flush(name,close=false){
   const g=new T.BufferGeometry(),n=p.length/3;
   for(const [nm,ar,it] of [['position',p,3],['color',c,3],['mask',masks,1],['uv',uv,2]])g.setAttribute(nm,new T.Float32BufferAttribute(ar,it));
   g.setAttribute('occ',new T.BufferAttribute(new Uint8Array(n).fill(255),1,true));g.setIndex(ind.slice());g.computeVertexNormals();g.computeBoundingSphere();
   let mesh=new T.Mesh(g,city);mesh.castShadow=mesh.receiveShadow=true;mesh.name=name;root.add(mesh);if(close)near.push(mesh);
   p.length=c.length=masks.length=uv.length=ind.length=0
 }
 let x0=0,z0=0,C=1,S=0;
 function align(x,z,ang){x0=x;z0=z;C=Math.cos(ang);S=Math.sin(ang)}
 function v(x,y,z){return [x0+C*x+S*z,y,z0-S*x+C*z]}
 function rect(x,y,w,h,z,col,k=0){
  quad(v(x-w/2,y-h/2,z),v(x+w/2,y-h/2,z),v(x+w/2,y+h/2,z),v(x-w/2,y+h/2,z),k,col)
 }
 function box(x,y,z,w,h,b,col,k=0){
  let a=v(x-w/2,y-h/2,z+b/2),q=v(x+w/2,y-h/2,z+b/2),e=v(x+w/2,y+h/2,z+b/2),f=v(x-w/2,y+h/2,z+b/2),
      A=v(x-w/2,y-h/2,z-b/2),Q=v(x+w/2,y-h/2,z-b/2),E=v(x+w/2,y+h/2,z-b/2),F=v(x-w/2,y+h/2,z-b/2);
  quad(a,q,e,f,k,col);quad(Q,A,F,E,k,col);quad(q,Q,E,e,k,col);quad(A,a,f,F,k,col);quad(f,e,E,F,k,col);quad(a,A,Q,q,k,col)
 }
 const H=38.94,R=17.64,F=3.72;
 align(0,0,0);
 for(const a of [0,half]){
  align(0,0,a);
  let x=a===0?-25.45:25.45;
  box(x,H/2,8,51,H,19.1,wall,5);
  box(x,H+.016,8,51,.18,19.45,0x454545);
  box(x,H+.29,8,50.84,.39,19.3,edge,5);
  box(x,H+.51,8,51.25,.14,19.55,0x494541);
  box(x,H+.614,8,50.78,.078,19.05,0x807875);
  box(x,H+1.28,7,11,1.7,6.9,0x79695c);box(x,H+2.15,7,11.2,.2,7.1,0x67655e);
  // Keep the roof service blocks below the glazed crown.
  for(const side of [-1,1]){
   for(const face of [-1,1]){
    box(x+side*2.52,H+1.31,7+face*3.489,3.95,1.071,.127,steel);
    for(let k=0;k<6;k++)box(x+side*2.52,H+.882+k*.163,7+face*3.558,3.93,.071,.086,al)
   }
  }
  for(const edgeZ of [-1.32,17.32])box(x,H+.72,edgeZ,50.84,.195,.248,0x584b44);
  box(x+Math.sign(x)*25.24,H+.72,8,.248,.195,18.64,0x584b44)
 }
 // Glazed drum, recessed entrances, metal spandrels and continuous parapet.
 const arc=(a,r,h)=>[Math.sin(a)*r,h,Math.cos(a)*r],N=80,bottom=5.02;
 for(let i=0;i<N;i++){
   let a=i*2*PI/N,b=a+2*PI/N,mid=(a+b)*.5;
   function band(y1,y2,r,k,col){quad(arc(a,r,y1),arc(b,r,y1),arc(b,r,y2),arc(a,r,y2),k,col)}
   band(.19,bottom,R-2.22,14,0x455e64);
   quad(arc(a,R,bottom),arc(b,R,bottom),arc(b,R-2.3,bottom),arc(a,R-2.3,bottom),0,steel);
   quad(arc(a,R,42.93),arc(mid,R,42.93),arc(b,R,42.93),[0,42.93,0],0,0x757a7a);
   quad(arc(a,R+.05,43.03),arc(b,R+.05,43.03),arc(b,R-.41,43.03),arc(a,R-.41,43.03),0,al);
   band(42.915,43.03,R-.41,0,steel);
   for(let j=0;j<10;j++){
    let y=bottom+F*j;
    // Broad pale spandrels are visible between the cool blue vision panels.
    const pane=rnd(i*13+j*19);
    band(y,y+.82,R,14,j===0||j===6?0x6b879b:0xb5c4cc);
    band(y+.82,y+F,R,14,pane>.84?0xb1bdc4:pane>.51?0x638ca7:0x4e7796);
    band(y+.78,y+.87,R+.038,alloy,al);
    band(y-.043,y+.045,R+.038,0,steel);
    band(y+2.95,y+3,R+.035,0,steel)
   }
   band(42.22,42.96,R,14,0x90aab8);band(42.87,43.03,R+.05,alloy,al);
   align(0,0,a);box(0,24.01,R+.024,.078,38.04,.106,steel);
   box(0,2.62,R-2.174,.104,4.83,.097,steel);
   band(3.39,3.5,R-2.16,0,steel);
 }
 // The department's courtyard photos show staggered terracotta screens
 // in front of the recessed glazing, unlike the open south-east drum.
 for(const [level,slot] of [[0,0],[1,-1],[2,1],[3,0],[4,-1],[4,1],[5,0],[6,-1]]){
  const angle=5*PI/4+slot*.243,y=bottom+.381+level*F;
  align(0,0,angle);
  box(0,y+1.498,R+.186,3.674,3.01,.59,0x8e4635,5);
  for(const side of [-1,1])box(side*1.801,y+1.48,R+.519,.108,3.042,.715,0x944633,5);
  box(0,y+2.992,R+.531,3.716,.091,.737,0x685955);
  box(0,y-.007,R+.273,3.777,.109,.522,0x914634,5);
  for(let l=0;l<4;l++)box(0,y+.553+l*.657,R+.485,3.523,.068,.612,0x793a2c,5)
 }
 // Projected brick jambs flank the continuous metal shades on the
 // outer elevations. Courtyard and end-wall shades fit within each bay.
 const planes=[[-25.7,17.55,0,49.1,7], [17.55,-25.7,half,49.1,7],[-34.4,-1.55,PI,32,5],[-1.55,-34.4,-half,32,5],[-50.9,8,-half,16.2,3],[8,-50.9,PI,16.2,3]];
 for(const [x,z,a,width,count] of planes){
   align(x,z,a);
   const end=count===3,court=count===5;
   let pitch=width/count,wide=pitch-(end?1.51:.89);
   box(0,H-.234,.147,width+.441,.277,.393,al);
   box(0,H-.396,.104,width+.428,.076,.298,steel);
   for(let j=1;j<count;j++){
    const dx=j*pitch-width/2;
    box(dx,H/2,.148,end?.887:.371,H-.821,.36,j%2?0xab5538:0xb0593c,5);
    for(const s of [-1,1])box(dx+s*(end?.445:.185),H/2,.142,.062,H-.86,.283,edge,5)
   }
   if(!end&&!court)for(let k=1;k<=8;k++){
    const top=5.83+(k-1)*F+(k===8?6.69:2.1);
    box(0,top+.067,.782,width-.192,.081,.126,al,alloy);
    box(0,top-.018,.643,width-.196,.101,.158,steel)
   }
   for(let j=0;j<count;j++){
    const dx=(j+.5)*pitch-width/2;
    for(let k=0;k<10;k++){
     const high=k===8,base=k===0?1.17:5.83+(k-1)*F,h=high?6.69:k===0?2.61:2.1;
     if(k===9)continue;
     let y=base+h/2;
     rect(dx,y,wide+.18,h+.17,.023,soot);
     const n=end?2:4;
     for(let b=0;b<n;b++){
      const xx=dx+((b+.5)/n-.5)*wide;
      rect(xx,y,wide/n-.08,h-.08,.055,rnd(j*16+k*7+b)>.82?0x9aafba:0x4a738d,14);
      if(b)box(xx-wide/(2*n),y,.105,b===2?.118:.075,h,.106,steel)
     }
     for(let y0 of (high?[1.25,2.16,3.35,4.43,5.88]:[h-.59]))box(dx,base+y0,.099,wide,.077,.09,steel);
     box(dx,base-.094,.137,wide+.26,.172,.34,edge,5);
     box(dx,base-.003,.21,wide+.12,.043,.25,al,alloy);
     box(dx,base+h-.028,.295,wide+.35,.095,.68,steel);
     if(court||end)box(dx,base+h+.076,.253,wide+.397,.099,.539,0x93462e,5);
     for(let s of [-1,1])box(dx+s*(wide/2+.096),y,.127,.187,h+.28,.29,edge,5)
    }
   }
   if(end){
    for(const s of [-1,1]){
     box(s*(width/2+.258),H/2,.089,.485,H,.216,edge,5)
    }
   }
   box(0,.41,.034,width+1.59,.78,.2,0x665954);
   box(0,.807,.094,width+1.557,.047,.267,0x887970);
   box(0,.116,.075,width+1.523,.19,.148,0x4c4541)
 }
 flush('罗姆楼 · 弧形玻璃幕墙与红砖双翼');
 // The entrance inscription reads 清华-罗姆电子工程馆. The first two characters
 // use the corresponding half of the campus inscription, without 大学.
 const cv=document.createElement('canvas');cv.width=1536;cv.height=166;
 const ctx=cv.getContext('2d');ctx.textAlign='center';ctx.textBaseline='middle';
 const label='清华-罗姆电子工程馆';
 for(const [dx,dy,ink] of [[3,5,'#54351c'],[0,-2,'#fff1ba'],[0,0,'#eac585']]){
  ctx.save();ctx.translate(dx,dy);ctx.fillStyle=ink;
  ctx.font='bold 129px STKaiti,KaiTi,"Noto Serif CJK SC","Songti SC",serif';
  ctx.save();ctx.beginPath();ctx.rect(0,0,346,166);ctx.clip();
  paintTsinghua(ctx,30,13,645,138,ink);ctx.restore();
  ctx.fillRect(360,78,76,12);
  for(let i=3;i<label.length;i++)ctx.fillText(label[i],530+151*(i-3),84);
  ctx.restore()
 }
 const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;
 const inscription=new T.MeshPhongMaterial({map:tx,alphaTest:.21,emissive:0xffffff,
  emissiveMap:tx,emissiveIntensity:.46,specular:0x835c37,shininess:28});
 const cylinders=[];
 function cylinder(x,y,z,r,h,tilt=0){
  const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(tilt,Math.atan2(S,C),0,'YXZ'));
  cylinders.push(m.scale(new T.Vector3(r,h,r)).setPosition(...v(x,y,z)))
 }
 for(let a of [PI/4,5*PI/4]){
  align(0,0,a);
  for(let j=0;j<6;j++){
   const top=.312+j*.146,z=R+3.6-j*.415;
   box(0,top*.5,z,12.3,top,.428,limestone);
   box(0,top-.022,z+.208,11.744,.033,.053,0x928772)
  }
  box(0,.555,16.697,12.3,1.11,4.574,0xc2b9a7);
  for(let side of [-1,1]){
   box(side*6.06,.636,18.38,.34,1.272,4.85,limestone);
   // Recess the smooth stone piers behind the lettering, outside the door frames.
   for(const [r,h,y] of [[.485,3.99,3.077],[.539,.166,1.176],[.52,.113,4.959]])
    cylinder(side*4.934,y,16.159,r,h);
   box(side*4.307,2.33,15.797,.089,2.523,.182,al,alloy);
   box(side*4.316,2.33,15.042,.113,2.523,1.459,steel);
   for(let i=0;i<6;i++){
    const z=R+3.57-i*.415,y=.376+i*.146;
    box(side*5.695,y+.391,z,.043,.921,.043,steel)
   }
   cylinder(side*5.695,1.58,20.1725,.04,2.31,-Math.atan(.415/.146))
  }
  box(0,2.329,15.369,8.625,2.486,.605,0x1f2a31);
  for(let t=-3;t<=3;t++){
   box(t*1.23,2.31,15.7,1.2,2.48,.11,0x223c44,14);
   box(t*1.23+.594,2.31,15.82,.067,2.44,.134,al,alloy);
   box(t*1.23+.37,2.06,15.96,.051,.71,.047,0xd5c7ae,alloy);
   for(const y of [1.751,2.362])box(t*1.23+.37,y,15.841,.047,.046,.239,al,alloy);
   box(t*1.23,1.235,15.783,1.142,.192,.071,0x697575,alloy);
   box(t*1.23,3.461,15.774,1.147,.072,.062,steel)
  }
  box(0,1.119,15.848,8.633,.036,.364,0x939894,alloy);
  box(0,3.65,15.8,8.73,.156,.32,al,alloy);
  // Continue the shaded soffit back to the recessed door heads.
  box(0,3.636,16.214,8.709,.129,.518,0x373d3e);
  box(0,3.624,16.482,8.713,.079,.054,0x646d6c,alloy);
  box(0,4.337,15.453,8.739,1.284,2.051,0x283333);
  for(const y of [3.698,4.954])box(0,y,16.508,8.785,.043,.099,al,alloy);
  for(let j=-4;j<=4;j++)box(j*.961,4.338,16.483,.017,1.209,.013,0x1e2122);
  box(0,2.276,15.923,8.57,.049,.017,0x963c27);
  for(let j=-6;j<=6;j++)box(j*.808,4.994,16.864,.132,.032,.135,0xffedc3);
  box(0,4.988,16.662,10.411,.063,.529,steel);
  const board=new T.Mesh(new T.PlaneGeometry(8.413,.926),inscription);
  board.name=label;board.rotation.y=a;board.position.fromArray(v(0,4.33,16.531));root.add(board);near.push(board);
 }
 const posts=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,24),
  new T.MeshPhongMaterial({color:0xb2b2ab,specular:0x6b706c,shininess:24}),cylinders.length);
 cylinders.forEach((m,i)=>posts.setMatrixAt(i,m));
 posts.name='罗姆楼 · 门柱与金属扶手';posts.castShadow=posts.receiveShadow=true;
 root.add(posts);near.push(posts);
 for(const [x,z,a,width,count] of planes){
  align(x,z,a);let gap=width/count;
  for(let j=0;j<count;j++){
   const xx=(j+.5)*gap-width/2;
   for(let k=1;k<=8;k++){
    let base=5.83+(k-1)*F+(k===8?6.69:2.1);
    const w=gap-(count===3?1.143:.58),long=count===7;
    for(let i=0;i<3;i++)box(xx,base+.068,.274+.191*i,w,.097,.094,0x777e80);
    for(let i of [-1,0,1])box(xx+i*w*.435,base-.065,long?.395:.319,.053,.291,long?.79:.633,steel);
    if(long)box(xx,base+.115,.794,w+.4,.023,.101,0xbdc4bf,alloy)
   }
  }
 }
 // Central path, wing aprons and bench lights in the entrance court.
 align(0,0,5*PI/4);
 box(0,.124,48,5.74,.21,53.4,0xa99e92,2);
 box(0,.116,23,13.56,.214,6.74,0xcdbfa9,2);
 for(let side of [-1,1]){
  box(side*2.94,.131,49.97,.198,.22,47.56,0x937864);
  box(side*3.24,.132,49.97,.38,.208,47.56,0xd8cbb9);
  box(side*3.53,.127,49.97,.216,.203,47.56,0x83786d);
  for(let n=0;n<6;n++){
   let px=side*3.98,pz=30.9+n*7.23;
   box(px,.134,pz,.415,.26,.415,0xc5baac);
   box(px,.579,pz,.171,.64,.171,0x464545);
   box(px,.87,pz,.195,.16,.195,0xf8e7c0);
   box(px,.994,pz,.246,.091,.246,0x313331)
  }
  for(let r=0;r<2;r++){
   let px=side*5.23,pz=36+r*22.53;
   for(let d of [-1,1])box(px,.391,pz+d*.85,.59,.452,.138,0x5b554b);
   for(let d=0;d<6;d++)box(px+(d-2.5)*.111,.644,pz,.097,.063,2.32,0x95633c)
  }
 }
 for(let a of [PI, -half]){
  align(0,0,a);
  box(a===PI?34:-34,.11,2.83,34.6,.195,3.33,0xc9c2b3,2)
 }
 flush('罗姆楼 · 入口和遮阳格栅',true);
 return {update(x,z,bird,quality){let dist=Math.hypot(x-rohmSite.x,z-rohmSite.z);root.visible=bird||dist<(quality==='high'?990:468);for(let o of near)o.visible=!bird&&dist<158}}
}
