// Row centre, ground elevation, bearing along the kerb, count, side facing, spacing, type.
// Exposed independently of the renderer so the collision raster uses the same transforms.
function campusBikeLayout(){
  const rows=[
   [139.22,334.94,.16,84.5,6,-1,.87,0],[138.14,323.97,.16,84.5,8,-1,.89,0],
   [154.98,324.31,.16,84.5,6,1,.86,1],[153.28,302.95,.16,84.5,5,1,.96,0],
   [137,312.14,.16,84.5,3,-1,.92,2],[140.65,353.9,.16,87,5,-1,.86,0],
   [219.14,-521.08,.16,86.45,12,-1,.85,0],[220.14,-503.69,.16,86.45,11,-1,.87,1],
   [220.88,-491.84,.16,86.45,5,-1,.91,0],[218.39,-533.92,.16,86.45,6,-1,.9,2],
   [236,-625.39,.15,-2.32,10,1,.84,0],[246,-625.81,.15,-2.32,9,1,.84,1],
   [258,-626.24,.15,-2.32,11,1,.84,0],[279,-627.12,.15,-2.32,12,1,.87,0],
   [295,-627.71,.15,-2.32,7,1,.9,2],[240,-614.51,.16,-3.0,8,-1,.88,1],
   [263,-615.34,.16,-3,6,-1,.9,0],[285,-616.12,.16,-3,10,-1,.84,0],
   [504,450,.08,-2,11,1,.88,0],[519.5,449.46,.08,-2,7,1,.92,1],
   [568.5,447.82,.08,-2,10,1,.9,0],[582,447.32,.08,-2,8,1,.88,0],
   [-133.7,495.43,.16,-4.2,6,-1,.88,0],[-127.2,494.96,.16,-4.2,4,-1,.91,1],
   [510,52.21,.19,-3,8,-1,.86,0],[538,50.85,.19,-3,11,-1,.86,1]
  ];
  let seed=872432;
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const out=[];
  rows.forEach(([x,z,y,d,n,side,span,kind],row)=>{
    const a=d*Math.PI/180,ux=Math.cos(a),uz=Math.sin(a);
    for(let j=0;j<n;j++){
      const u=(j-(n-1)*.5)*span+(rnd()-.5)*.095,v=(rnd()-.5)*.17;
      const dx=x+ux*u-uz*v,dz=z+uz*u+ux*v;
      let dir=a+side*(1.79+rnd()*.24)+(rnd()<.17?Math.PI:0);
      if(kind===2&&j===0)dir-=side*.32;
      const idx=kind===1&&rnd()<.78?(rnd()<.57?2:4):[0,1,3,5,1,0,3,5,4,3,0,2][Math.floor(rnd()*12)];
      out.push({x:dx,z:dz,y:y-.002,dir,lean:(rnd()*.05+.04),s:.945+.088*rnd(),idx,row})
    }
  });
  return out;
}
function createBikes(T,scene,sidewalk){
  const V=T.Vector3,pi=Math.PI,tau=pi*2,cs=Math.cos,sn=Math.sin,root=new T.Group();
  root.name="校园自行车 · 路侧停车带";scene.add(root);
  const paint=[0x3579a4,0xbe3f3f,0xffb716,0x354146,0x18b3c6,0xe0d5b9];
  const rubber=0x252527,iron=0x424547,black=0x202124,steel=0xbcc2c6,reflect=0xff9221;
  const mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:31,specular:0x282626});
  const colorCache=new Map();
  function build(type,close){
    const pos=[],col=[],ix=[],N=close?6:4,frame=paint[type],shared=type===2||type===4,classic=type===0||type===3;
    const rim=shared?frame:steel,trim=shared?0x2c3438:steel;
    function point(x,y,z,c){
      if(!colorCache.has(c))colorCache.set(c,new T.Color(c));
      const p=colorCache.get(c),i=pos.length/3;pos.push(x,y,z);col.push(p.r,p.g,p.b);return i
    }
    function quad(a,b,c,d){ix.push(a,b,c,a,c,d)}
    function bar(A,B,r,c,n=N){
      const [x,y,z]=A,[u,v,w]=B;
      const D=new V(u-x,v-y,w-z).normalize();
      const I=new V().crossVectors(D,Math.abs(D.y)<.96?new V(0,1,0):new V(1,0,0)).normalize().multiplyScalar(r);
      const J=new V().crossVectors(D,I);
      let i=pos.length/3;
      for(let j=0;j<n;j++){
        const a=j*tau/n,q=I.clone().multiplyScalar(cs(a)).addScaledVector(J,sn(a));
        point(x+q.x,y+q.y,z+q.z,c);point(u+q.x,v+q.y,w+q.z,c)
      }
      for(let j=0;j<n;j++){
        const t=i+j*2,k=i+(j+1)%n*2;
        quad(t,k,k+1,t+1);
        if(j>0&&j<n-1)ix.push(i,k,t,i+1,t+1,k+1)
      }
    }
    function stroke(pts,r,c,n=N){for(let j=1;j<pts.length;j++)bar(pts[j-1],pts[j],r,c,n)}
    function box(x,y,z,w,h,d,c){
      let i=pos.length/3;
      for(let k=0;k<8;k++)point(x+((k&1)-.5)*w,y+(((k>>1)&1)-.5)*h,z+((k>>2)-.5)*d,c);
      for(let [a,b,e,f] of [[0,2,3,1],[4,5,7,6],[0,4,6,2],[1,3,7,5],[2,6,7,3],[0,1,5,4]])quad(i+a,i+b,i+e,i+f)
    }
    function arc(x,y,z,r,thick,depth,c,start=0,end=tau,steps=close?30:15,sides=N){
      let i=pos.length/3;
      for(let j=0;j<=steps;j++){
        const a=start+(end-start)*j/steps;
        for(let k=0;k<sides;k++){
          const b=tau*k/sides,t=r+thick*cs(b);
          point(x+t*cs(a),y+t*sn(a),z+depth*sn(b),c);
          if(j){const u=i+j*sides+k,v=i+j*sides+(k+1)%sides;quad(u-sides,u,v,v-sides)}
        }
      }
    }
    const R=.335,rear=-.52,front=.52,pedal=[-.095,.295,0],head=[.392,.786,0],saddle=[-.216,.75,0];
    for(const x of [rear,front]){
      arc(x,R,0,.312,.023,.022,rubber);
      arc(x,R,0,.281,.012,.019,rim,0,tau,close?30:15,4);
      bar([x,R,-.058],[x,R,.058],shared?.047:.028,trim);
      const count=close?24:7;
      for(let i=0;i<count;i++){
        let a=tau*(i+.15)/count,dx=cs(a),dy=sn(a);
        bar([x+.022*cs(a+.4),R+.022*sn(a+.4),i%2?.029:-.029],[x+.276*dx,R+.276*dy,0],close?.0024:.0042,steel,3);
        if(close&&(i===3||i===15))box(x+.227*dx,R+.227*dy,0,.042,.016,.012,reflect)
      }
      if(close||shared)arc(x,R,0,.35,.008,.036,shared?frame:0x6e757b,x>0?.86:.4,x>0?2.78:3.09,close?18:9,4);
    }
    bar(pedal,saddle,.023,frame);
    bar([.427,.659,0],head,.025,frame);
    if(classic){
      bar(pedal,[.427,.659,0],.026,frame);bar(saddle,head,.02,frame)
    }else{
      stroke([pedal,[.105,.351,0],[.425,.694,0]],shared?.036:.028,frame);
      bar([-.15,.49,0],[.14,.39,0],.016,frame)
    }
    for(const s of [-1,1]){
      const a=[rear,R,s*.041],b=[front,R,s*.041];
      bar(a,pedal,.012,frame);bar(a,saddle,.0115,frame);bar(b,[.426,.684,s*.016],.015,frame);
      if(close){
        bar([rear,R,s*.044],[-.49,.714,s*.068],.0065,trim);
        if(!classic||type===0)bar([front,R,s*.048],[.618,.789,s*.114],.006,iron);
      }
    }
    const sy=classic?.934:.877;
    bar(saddle,[-.249,sy,0],.016,trim);
    const pad=type===5?0x623b28:black;
    bar([-.27,sy,.076],[-.27,sy,-.076],.043,pad,8);
    bar([-.273,sy,0],[-.116,sy-.004,0],.036,pad,8);
    stroke([head,[.363,.95,0],[.414,.98,0]],.016,trim);
    for(const s of [-1,1]){
      const g=[.34,1.052,s*.176],h=[.295,1.055,s*.289];
      stroke([[.413,.979,0],[.406,1.023,s*.132],g],.0125,trim);
      bar(g,h,.018,black);
      if(close){
        bar([.359,1.05,s*.159],[.375,1.019,s*.271],.0065,iron);
        stroke([g,[.419,.986,s*.149],[.476,.841,s*.092],[.414,.68,s*.03]],.0032,black,3)
      }
    }
    if(close){
      bar([.379,1.036,.149],[.379,1.071,.149],.025,steel,8);
      box(.459,.746,0,.055,.048,.056,0xfff6ce);
      // Chain and pedals with narrow amber safety strips.
      for(const s of [-1,1]){
        bar([-.52,.335+s*.04,.062],[-.097,.294+s*.10,.062],.006,iron,4);
        const x=-.095+s*.16,y=.295+s*.034;
        bar([-.095,.295,s*.082],[x,y,s*.082],.011,trim);
        box(x,y,s*.127,.066,.025,.093,rubber);box(x,y,s*.174,.051,.014,.005,reflect)
      }
      bar([-.095,.295,-.09],[-.095,.295,.09],.023,iron);
      arc(-.096,.295,.067,.092,.011,.012,iron,0,tau,20,4);
      for(let j=0;j<5;j++)bar([-.095,.295,.067],[-.095+.091*cs(j*tau/5),.295+.091*sn(j*tau/5),.067],.011,iron,4);
      // Rear rack + lock.
      for(let s of [-1,1])bar([-.707,.711,.071*s],[-.224,.711,.071*s],.008,iron);
      for(let j=0;j<5;j++)bar([-.699+j*.086,.711,-.071],[-.699+j*.086,.711,.071],.006,iron,4);
      arc(-.369,.623,0,.069,.011,.015,black,0,tau,14,4);
      box(-.35,.68,0,.083,.044,.103,iron);
      box(-.711,.712,0,.021,.044,.088,0xd12b26);
      bar([-.272,.313,.021],[-.351,.012,.19],.0095,iron);box(-.352,.013,.19,.059,.013,.044,black)
    }
    if(!classic||type===0){
      const wire=type===5?0x926a45:0x30373a;
      box(.61,.792,0,.215,.02,.289,wire);
      const levels=close?5:1;
      for(let i=0;i<levels;i++){
        const t=levels===1?1:i/(levels-1),y=.798+.206*t,w=.11+.034*t,d=.145+.042*t,r=i===levels-1?.007:.0033;
        for(let s of [-1,1]){
          bar([.61-w,y,s*d],[.61+w,y,s*d],r,wire,4);
          bar([.61+s*w,y,-d],[.61+s*w,y,d],r,wire,4)
        }
      }
      const K=close?8:1;
      for(let j=0;j<K;j++){
        const f=2*j/K-1;
        for(let s of [-1,1]){
          bar([.61+s*.11,.79,f*.145],[.61+s*.144,1.004,f*.187],.0044,wire,4);
          bar([.61+f*.11,.79,s*.145],[.61+f*.144,1.004,s*.187],.0044,wire,4)
        }
      }
      if(shared)box(.762,.915,0,.008,.103,.184,frame)
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new T.Float32BufferAttribute(col,3));
    g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();return g
  }
  const layout=campusBikeLayout(),infos=[];
  // Faint contact directly under both tires and under the parked frame.
  const pp=[],cc=[],ii=[];
  for(const [cx,rx,rz,alpha] of [[0,.81,.29,.27],[-.52,.23,.09,.52],[.52,.23,.09,.52]]){
    const a=pp.length/3;
    pp.push(cx,.006,0);cc.push(.016,.015,.013,alpha);
    for(let k=0;k<14;k++){
      const t=tau*k/14;pp.push(cx+rx*cs(t),.006,rz*sn(t));cc.push(.016,.015,.013,0);
      ii.push(a,a+1+(k+1)%14,a+1+k)
    }
  }
  const shadeGeo=new T.BufferGeometry();
  shadeGeo.setAttribute('position',new T.Float32BufferAttribute(pp,3));
  shadeGeo.setAttribute('color',new T.Float32BufferAttribute(cc,4));
  shadeGeo.setIndex(ii);shadeGeo.computeVertexNormals();
  const shade=new T.InstancedMesh(shadeGeo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide}),layout.length);
  shade.frustumCulled=false;shade.visible=false;shade.name='停车区 · 轮胎接触阴影';root.add(shade);
  const batches=[];
  for(let i=0;i<12;i++){
    const m=new T.InstancedMesh(build(i%6,i<6),mat,layout.length);
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.count=0;m.visible=false;m.castShadow=i<6;m.receiveShadow=true;
    m.frustumCulled=false;m.name='自行车 · '+(i<6?'近景':'街景')+' · '+i%6;
    root.add(m);batches.push(m)
  }
  for(const t of layout){
    // Sample both tires at their actual resting points after yaw and lean.
    // The small pitch adjustment keeps either wheel on the higher paving.
    const ux=cs(t.dir),uz=sn(t.dir),d=.52*t.s;
    const yAt=f=>Math.max(t.y,(sidewalk?.height(t.x+f*ux,t.z+f*uz)??0)-.002);
    const y0=yAt(-d),y1=yAt(d),ym=yAt(0);
    const dy=Math.abs(y0-y1)<.245?y1-y0:0;
    const y=Math.max((y0+y1)*.5,ym-Math.abs(dy)*.5);
    const m=new T.Matrix4().makeRotationY(-t.dir).multiply(new T.Matrix4().makeRotationZ(Math.atan2(dy,2*d))).multiply(new T.Matrix4().makeRotationX(t.lean));
    m.scale(new V(t.s,t.s,t.s));m.setPosition(t.x,y,t.z);const flat=new T.Matrix4().makeRotationY(-t.dir).multiply(new T.Matrix4().makeRotationZ(Math.atan2(dy,2*d)));flat.scale(new V(t.s,1,t.s));flat.setPosition(t.x,y+.002,t.z);infos.push({...t,m,flat})
  }
  let prevX=Infinity,prevZ=Infinity,bird=null,borrowed=-1;
  return {layout,borrow(id){borrowed=id;prevX=Infinity},update(x,z,aerial=false){
    if(aerial===bird&&(aerial||Math.hypot(x-prevX,z-prevZ)<1.6))return;
    prevX=x;prevZ=z;bird=aerial;
    for(const m of batches)m.count=0;shade.count=0;
    if(!aerial)for(const [i,t] of infos.entries()){
      if(i===borrowed)continue;
      const d=(t.x-x)**2+(t.z-z)**2;if(d>110**2)continue;
      if(d<45**2)shade.setMatrixAt(shade.count++,t.flat);
      const m=batches[t.idx+(d>27**2?6:0)];m.setMatrixAt(m.count++,t.m)
    }
    shade.visible=shade.count>0;if(shade.visible)shade.instanceMatrix.needsUpdate=true;
    for(const m of batches){m.visible=m.count>0;if(m.visible)m.instanceMatrix.needsUpdate=true}
  }}
}
