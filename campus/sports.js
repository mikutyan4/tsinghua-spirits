// Exterior of the 2000 multipurpose arena. Local origin and orientation
// match the original arena component of the GLB, z-positive faces south.
function createSports(T,scene,d){
 const root=new T.Group();scene.add(root);root.name='综合体育馆';root.position.set(535.934,0,100.199);root.rotation.y=.033;
 const C=new T.Color(),V=T.Vector3,pi=Math.PI,{sin,cos,sqrt}=Math;
 const metal=0xe6e4de,porc=0xe3ded2,silver=0xb3b5b3,rose=0xb58372,rail=0x595957;
 const solid=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 let stack=[],lo=[],hi=[];
 const vertex=(p,col,f=1)=>{
  C.setHex(col);stack.push(...p,C.r*f,C.g*f,C.b*f)
 };
 const quad=(a,b,c,d,col,f=1)=>{for(const p of [a,b,c,a,c,d])vertex(p,col,f)};
 function cuboid(A,B,c,f=1){
  quad(A[3],A[2],A[1],A[0],c,f*.90);quad(...B,c,f);
  for(let i=0;i<4;i++){const j=(i+1)%4;quad(A[i],A[j],B[j],B[i],c,f*[.46,.85,1.06,.88][i])}
 }
 function box(x,y,z,w,h,b,c,f=1){
  const side=t=>[[x-w*.5,y-h*.5,t],[x+w*.5,y-h*.5,t],[x+w*.5,y+h*.5,t],[x-w*.5,y+h*.5,t]];
  cuboid(side(z-b*.5),side(z+b*.5),c,f)
 }
 function beam(a,b,w,c,h=w){
  const D=new V(...b).sub(new V(...a)).normalize(),U=new V().crossVectors(D,Math.abs(D.y)>.98?new V(0,0,1):new V(0,1,0)).normalize(),N=new V().crossVectors(U,D).normalize();
  const S=t=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>new V(...t).addScaledVector(U,u*w/2).addScaledVector(N,v*h/2).toArray());
  cuboid(S(a),S(b),c)
 }
 function commit(dst){
  const p=[],col=[];for(let i=0;i<stack.length;i+=6){p.push(stack[i],stack[i+1],stack[i+2]);col.push(stack[i+3],stack[i+4],stack[i+5])}
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));
  g.computeVertexNormals();g.computeBoundingSphere();
  const o=new T.Mesh(g,solid);o.castShadow=o.receiveShadow=true;root.add(o);dst.push(o);stack=[];
 }
 const polar=(u,r,y)=>[r*39*sin(u),y,r*32.8*cos(u)];
 function band(a,b,r,s,y,h,c,f=1){
  quad(polar(a,r,y),polar(b,r,y),polar(b,s,h),polar(a,s,h),c,f)
 }
 function arch(x){return .18+30.84*Math.pow(Math.max(0,1-(x/54.25)**2),.93)}
 function dome(t,a,dh=0){
  return polar(a,cos(t),15.50+10.48*sin(t)+dh)
 }
 function roofPanel(a,b,j,dh,tint,f=1){
  const u=j*pi/28,v=(j+1)*pi/28;
  const A=dome(u,a,dh),B=dome(u,b,dh);
  if(j===13){
   // All meridians converge on one point at the crown.
   for(const p of [A,B,[0,25.98+dh,0]])vertex(p,tint,f)
  }else quad(A,B,dome(v,b,dh),dome(v,a,dh),tint,f)
 }
 const N=96;
 for(let i=0;i<N;i++){
  const a=i*2*pi/N,b=(i+1)*2*pi/N;
  band(a,b,1,1,5.5,11.1,0xb8937b,.93+.025*sin(15*i));
  // The ribbon of clerestory glazing has a pale metal spandrel at its
  // base, dark frames below and a continuous lighter upper light.
  band(a,b,1.034,1.034,11,12.23,0x566c6c,.86+.09*cos(i*4));
  band(a,b,1.034,1.034,12.23,14.58,0x495b60,.89+.12*sin(i*4));
  band(a,b,1.034,1.034,14.58,15.28,0x78929c,.96+.12*cos(i*9));
  band(a,b,1,1.06,10.84,10.84,0x5b5551);
  band(a,b,1.06,1.06,10.84,11.19,metal);
  band(a,b,1.033,1.06,11.19,11.19,porc);
  band(a,b,1.052,1.052,15.11,15.48,metal);
  band(a,b,.97,1.052,15.43,15.43,silver);
  beam(polar(a,1.027,13.21),polar(a,1.061,13.21),.253,metal,4.36);
  if(i%4===2)beam(polar(a,.99,8.22),polar(a,1.009,8.22),.38,0xb7ab9d,5.32);
  for(let j=0;j<14;j++)roofPanel(a,b,j,0,0xa7a6a0,.959+.04*sin(i*11)+.052*sin(j*pi/28))
 }
 // The two pale steel ribs over the roof and the clerestory between them.
 for(let j=0;j<64;j++){
  const x=108.50*(j/64-.5),X=x+108.50/64,y=arch(x),Y=arch(X);
  for(let s of [-1,1]){
   const z=s*9.7;
   const section=(u,v)=>[[u,v-1.50,z-.54],[u,v-1.50,z+.54],[u,v,z+.54],[u,v,z-.54]];
   cuboid(section(x,y),section(X,Y),metal);
   if(Math.abs(x)<48){
    beam([x,y-3.15,z],[X,Y-3.15,z],.33,0x8b8a84,.28);
    beam([x,y-(j%2?1.4:3.14),z],[X,Y-(j%2?3.14:1.4),z],.135,metal,.142)
   }
  }
  if(Math.max(Math.abs(x),Math.abs(X))<41){
   quad([x,y-.69,-9.29],[X,Y-.69,-9.29],[X,Y-.69,9.29],[x,y-.69,9.29],0x425965,.81+.14*sin(j*3.77));
   beam([x,y-.64,-9.16],[x,y-.64,9.16],.091,silver)
  }
 }
 box(0,2.644,0,101,5.29,75,0xb88472);
 box(0,5.435,0,101.55,.32,75.23,porc);
 for(const s of [-1,1]){
  // Reflecting curtain wall on the upper landing; deep ground-floor vestibule.
  box(0,7.892,s*32.15,31.32,4.78,3.20,0x354649);
  for(let i=-14;i<=14;i++)for(let j=0;j<3;j++){
   const c=[0x3d545a,0x587275,0x82989b][j];
   box(i*1.034,6.317+j*1.395,s*33.759,.998,1.331,.014,c,.84+.11*cos(i*5.37)+.056*sin(i+j))
  }
  box(0,10.09,s*34.48,32.6,.201,3.34,silver);
  box(0,10.258,s*36.13,32.74,.15,.13,porc);
  for(const j of [-15,-5.6,5.6,15])box(j,7.83,s*34.05,.38,4.66,.63,0xcac6b8);
  for(const side of [-1,1]){
   box(side*2.2,2.39,s*37.57,4.4,4.78,.11,0x263737);
   // Side terraces narrow incrementally toward the arena.
   for(let r=0;r<7;r++){
    const height=5.55-r*.76,ext=1.33;
    box(side*31.86,height*.5,s*(38.06+r*ext),37.21,height,ext+.03,0xad806f,.952+.04*sin(r));
    box(side*31.86,height-.08,s*(38.06+r*ext),37.28,.15,ext+.098,0xc59d8e);
   }
   box(side*31.9,6.136,s*37.27,36.98,1.115,.44,0xb8b4ae);
   box(side*31.9,6.717,s*37.27,37.09,.114,.524,metal);
   box(side*4.535,1.96,s*42.06,.44,3.95,9.32,0xb7b8b3);
   // White sloped cheek walls around the lower entrance.
   for(const n of [4.435,13.143]){
    const p=side*n;
    const cap=(u,v)=>[[p-.174,-.02,s*u],[p+.174,-.02,s*u],[p+.174,v,s*u],[p-.174,v,s*u]];
    cuboid(cap(37.43,6.68),cap(46.66,1.10),0xc3c3bd);
    beam([p,6.68,s*37.43],[p,1.10,s*46.66],.404,metal,.123)
   }
   for(let i=0;i<31;i++){
    const y=.17+(31-i)*.175,z=37.52+i*.268+(i>=10?.47:0)+(i>=21?.47:0);
    const depth=i===9||i===20?.738:.268;
    box(side*8.812,y*.5,s*(z+depth*.5),8.284,y,depth+.002,rose,.88+.071*sin(i*29));
    box(side*8.812,y-.024,s*(z+depth-.028),8.313,.046,.106,0xcbb7a5);
   }
  }
  box(0,4.225,s*41.506,8.75,.748,8.052,0xc1c3c0);
  box(0,4.642,s*45.48,8.807,.164,.21,metal);
  box(0,5.995,s*37.46,8.713,1.09,.38,porc);
  beam([0,5.55,s*37.53],[0,4.56,s*45.56],8.76,0xcbcac3,.13);
  for(let j=-4;j<=4;j++)box(j*1.072,1.994,s*37.742,.079,3.656,.101,silver,.8)
 }
 // Stone forecourt at the foot of the main stairs.
 box(0,.125,50.35,100.85,.065,26.10,0xc8b6a1);
 for(let j=-11;j<=11;j++){
   box(j*2.1,.161,54.71,.032,.005,17.25,0x8f8477);
   for(let k=0;k<8;k++){
    if(j%4===0&&k%2===0)box(j*2.1,.164,47.5+k*2.07,.78,.008,.78,0x958678)
   }
 }
 for(let j=0;j<10;j++)box(0,.162,45.97+j*1.92,46.3,.005,.031,0x8b8276);
 commit(lo);
 // Dark window seals and the fine banding of the standing-seam roof.
 for(let j=0;j<246;j++){
  const a=j*2*pi/246;
  for(let k=0;k<14;k++)roofPanel(a,a+.0018,k,.039,0x747771)
 }
 for(let j=0;j<N;j++){
  const a=j*2*pi/N,b=(j+1)*2*pi/N;
  for(const h of [11.39,11.65,11.91,12.17,13.36,14.57])band(a,b,1.045,1.045,h,h+.067,metal);
  for(const t of [1/3,2/3]){
   const m=a+t*(b-a);
   band(m,m+.00142,1.035,1.035,11.2,15.09,0x233034)
  }
  for(const u of [2,5,8]){
   const v=u*pi/28;
   quad(dome(v,a,.016),dome(v,b,.016),dome(v+.0025,b,.016),dome(v+.0025,a,.016),0x757977)
  }
  if(j%4===0){const p=polar(a,1.024,15.64);box(...p,.57,.351,.24,0x454948)}
 }
 for(let s of [-1,1]){
  for(let i=-14;i<=14;i++){
   box((i+.5)*1.034,7.85,s*33.784,.052,4.45,.085,0x223138);
   if(i%2===0)beam([i,10.735,s*32.94],[i,10.255,s*36.07],.042,silver)
  }
  for(let i=0;i<3;i++)box(0,7.013+i*1.395,s*33.794,30.752,.055,.084,0x233236);
  box(0,7.07,s*33.86,7.95,2.88,.095,0x203740);
  for(let i=-3;i<=3;i++){
   box(i*1.244,7.061,s*33.967,.104,2.86,.123,metal);
   box(i*1.244+.17,6.684,s*34.061,.031,.61,.047,metal)
  }
  box(0,8.479,s*33.955,7.84,.19,.11,metal);
  // Recessed lower doorway under the glass canopy, looking across the court.
  for(let j=-4;j<4;j++){
   const x=(j+.5)*1.072;
   box(x,1.587,s*37.681,1.029,2.692,.052,0x4a6367,.88+.126*cos(j*3));
   box(x,3.397,s*37.681,1.029,.728,.052,0x798886,.85+.12*cos(j*1.2));
   box(x,.319,s*37.748,1.034,.163,.064,0x88928e);
   box(x+(j%2?.391:-.391),1.48,s*37.853,.037,.611,.046,metal)
  }
  for(const y of [1.424,2.997,3.762])box(0,y,s*37.791,8.614,.071,.063,y<2?0x914538:silver);
  for(const side of [-1,1]){
   box(side*4.316,1.969,s*41.427,.045,3.739,7.042,0xc4c0b4);
   box(side*3.811,3.831,s*41.39,.146,.156,7.888,0x6e736f)
  }
  for(let j=-3;j<=3;j++)box(j*1.036,3.823,s*44.975,.149,.072,.167,0xffedcc);
  for(let i=-6;i<=6;i++){
   const X=i*.669;beam([X,5.619,s*37.53],[X,4.63,s*45.56],.024,0x85827c,.016)
  }
  for(let j=0;j<=7;j++)box(0,5.625-j*.124,s*(37.56+j*1.136),8.56,.029,.028,0x8c8a81);
  for(let i=-4;i<=4;i++){
   box(i,4.777,s*45.579,.047,.274,.034,metal);
   box(i,6,s*37.666,.018,.98,.026,0xaba69d)
  }
  for(let side of [-1,1]){
   for(let j=0;j<32;j++){
    const u=side*(13.61+j*1.146);box(u,6.125,s*37.499,.027,1.096,.045,0x8c8b82);
    for(let i=0;i<7;i++)box(u,5.47-i*.76-.346,s*(38.75+i*1.33),.012,.696,.028,0x74645b,.63)
   }
   for(const xx of [5.01,12.64]){
    const x=side*xx;
    for(let i=0;i<7;i++){
     const t=i/6,y=6.457-5.402*t,z=s*(37.52+t*9.226);box(x,y-.45,z,.057,.932,.057,rail)
    }
    beam([x,6.457,s*37.52],[x,1.055,s*46.746],.082,0x7f807a)
   }
   if(side===1)for(let k=-12;k<=12;k++){
    const z=k*2.83;box(50.538*s,2.57,z,.107,2.01,1.472,0x32484d);
    box(50.61*s,2.57,z,.06,2.01,.061,silver);
    box(50.61*s,1.484,z,.23,.097,1.60,porc)
   }
   if(s===1)for(let i=0;i<48;i++){
    const u=side*(5+i*.95);box(u,5.604,0,.029,.015,74.69,0x8f877a)
   }
  }
 }
 commit(hi);
 // Native Chinese lettering, generated at runtime for the standalone viewer.
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=162;
 const context=canvas.getContext('2d');context.textBaseline='middle';context.textAlign='center';
 context.font='bold 134px STKaiti,KaiTi,"Noto Serif CJK SC","Songti SC",serif';
 const label='综合体育馆';
 for(let j=0;j<label.length;j++){
  const x=512+(j-2)*179;
  context.fillStyle='#8c7c6d';context.fillText(label[j],x+4,85);
  context.fillStyle='#2e2722';context.fillText(label[j],x,80)
 }
 const letters=new T.CanvasTexture(canvas);letters.anisotropy=4;letters.colorSpace=T.SRGBColorSpace;
 const signMat=new T.MeshLambertMaterial({map:letters,alphaTest:.29,side:T.DoubleSide});
 for(let sign of [-1,1]){
  const o=new T.Mesh(new T.PlaneGeometry(4.764,.754),signMat);o.rotation.y=sign<0?pi:0;
  o.name=label;o.position.set(0,6.015,sign*37.726);root.add(o);hi.push(o)
 }
 return {update(x,z,bird,quality){
  const r=(x-535.934)**2+(z-100.199)**2;
  root.visible=bird||r<(quality==='high'?980:510)**2;for(const o of hi)o.visible=!bird&&r<215*215
 }};
}
