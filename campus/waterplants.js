// Shorelines sampled from the campus water mesh at 0.118 m, ordered so
// (tangent.z, -tangent.x) points into the pond. Distances are in metres.
function createWaterPlants(T,scene){
  const level=-.92,tau=2*Math.PI,sin=Math.sin,cos=Math.cos;
  let seed=84761;
  function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  const range=(a,b)=>a+(b-a)*rnd(),pick=a=>a[Math.floor(rnd()*a.length)];
  const group=new T.Group();group.name='近春园 · 荷风';scene.add(group);
  const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,emissive:0x030501});
  const palette=new Map(), sets=[];
  let pt=[],col=[],idx=[];
  function v(x,y,z,tint,f=1){
    if(!palette.has(tint))palette.set(tint,new T.Color(tint));
    const c=palette.get(tint);pt.push(x,y,z);col.push(c.r*f,c.g*f,c.b*f);return pt.length/3-1
  }
  function tri(a,b,c){idx.push(a,b,c)}
  function quad(a,b,c,d){idx.push(a,b,c,a,c,d)}
  function shape(name,limit,casts=true){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pt,3));
    g.setAttribute('color',new T.Float32BufferAttribute(col,3));
    g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
    const s={name,g,limit,casts,items:[]};sets.push(s);
    pt=[];col=[];idx=[];return s
  }
  function place(s,x,y,z,a,w,h=w,f=1){
    const m=new T.Matrix4().makeRotationY(a);
    m.scale(new T.Vector3(w,h,w));m.setPosition(x,y,z);
    s.items.push({x,z,m,c:new T.Color(f,f,f)})
  }
  function stem(x,z,b,y,r0,r1,c,n=5){
    const m=pt.length/3;
    for(let j=0;j<n;j++){
      const a=tau*j/n;
      v(x+r0*cos(a),b,z+r0*sin(a),c,.51);
      v(x+r1*cos(a),y,z+r1*sin(a),c,1);
    }
    for(let j=0;j<n;j++){
      const u=m+2*j,w=m+2*((j+1)%n);quad(u,u+1,w+1,w)
    }
  }
  // The centre of a lotus leaf is attached to the stem. Alternating raised
  // sectors, radial ribs and a curled rim replace simple flat circles.
  const leafRange=100;
  function pad(y,slant,c,phase){
    const mobile=y>.08,N=24,R=mobile?.331:.301;
    stem(0,0,-.09,y+.001,.0078,.005,c,4);
    const center=v(0,y,0,0xabb96c,.82),start=center+1;
    const curl=mobile?.076:.018;
    for(let i=0;i<N;i++){
      const a=i*tau/N,dx=cos(a),dz=sin(a);
      const r=R*(1+.048*sin(5*a+phase)+.052*cos(3*a)+.022*cos(8*a+phase));
      const ripple=sin(a*3+phase)*.32+cos(a*5)*.13+sin(a*8+phase)*.17;
      for(const [k,t]of [[.128,0],[.51,1],[.875,2],[1,3]]){
        const h=y+k*dx*slant+curl*k*(k+ripple*k)-.004*k*(i%3===0?1:0);
        const light=[.73,.91,1.03,1.12][t]*(i%3===0?.82:1)*(1+ripple*.10);
        v(dx*k*r,h,dz*k*r,c,light)
      }
    }
    for(let j=0;j<N;j++){
      const u=start+4*j,w=start+4*((j+1)%N);
      tri(center,w,u);
      for(let k=0;k<3;k++)quad(u+k,w+k,w+k+1,u+k+1)
    }
    const leaf=shape(mobile?'立叶':'浮叶',leafRange);
    leaf.profile={y,slant,c,R};
    return leaf
  }
  const flat=[pad(.009,.004,0x548d46,.4),pad(.012,.006,0x719448,1.9)];
  const lifted=[pad(.245,.113,0x618c31,1.2),pad(.47,.096,0x668e32,2.3),pad(.355,-.126,0x548640,.3)];
  function flower(h,bud,tint){
    stem(0,0,-.06,h,.006,.0047,0x51772d,5);
    const sep=bud?.037:.13,petals=bud?7:16;
    for(let i=0;i<petals;i++){
      const a=tau*i*.381966,dx=cos(a),dz=sin(a),ring=i/petals;
      const w=range(.028,.046)*(bud?.54:1);
      const r=range(.85,1.08)*sep*(1-.65*ring);
      const high=bud?.133:range(.047,.075)+ring*.086;
      let u=v(0,h,0,0xf4ce83,.9);
      for(let j=1;j<5;j++){
        const k=j/5,d=r*(bud?sin(k*2.6):Math.pow(k,.79));
        const y=h+high*k*k*.73+high*.27*k;
        const side=w*sin(k*Math.PI),x=dx*d,z=dz*d;
        const c=j===1?0xfff2e2:j===2?0xffc4da:tint;
        const p=v(x+dz*side,y+.008,z-dx*side,c,.94);
        v(x,y-.005,z,c,1.15);v(x-dz*side,y+.008,z+dx*side,c,.94);
        if(j===1){tri(u,p+1,p);tri(u,p+2,p+1)}
        else{quad(u,u+1,p+1,p);quad(u+1,u+2,p+2,p+1)}
        u=p
      }
      const tip=v(dx*r*(bud?.14:1),h+high,dz*r*(bud?.14:1),tint,1.11);
      tri(u,u+1,tip);tri(u+1,u+2,tip)
    }
    if(!bud){
      stem(0,0,h,h+.045,.013,.024,0xe9ad35,10);
      const c=v(0,h+.049,0,0xffda48);
      for(let j=0;j<10;j++){
        const a=tau*j/10,b=tau*(j+1)/10;
        tri(c,v(.024*cos(b),h+.045,.024*sin(b),0xfcd157),v(.024*cos(a),h+.045,.024*sin(a),0xfcd157));
        stem(cos(a)*.029,sin(a)*.029,h+.018,h+range(.037,.046),.003,.0025,0xffb937,3)
      }
    }
    return shape(bud?'荷苞':'荷花',79)
  }
  const blooms=[flower(.667,false,0xff69a0),flower(.593,false,0xff9bb5),flower(.726,true,0xf13f85)];
  // Individual folded blades, tapered and bent outwards toward the light.
  function rush(wall){
    const count=wall?14:25;
    for(let i=0;i<count;i++){
      const a=wall?range(-.84,.84):tau*rnd();
      const dx=cos(a),dz=sin(a),r=rnd()*.136;
      const x=wall?0:r*dx,z=wall?range(-.143,.143):r*dz;
      const b=wall?0:-.06,w=range(.014,.028),h=wall?range(.21,.47):range(.51,1.12);
      const drift=wall?range(.31,.53):range(.087,.369),fall=range(.11,.53);
      const c=pick([0x88a346,0x708f38,0x628032,0xa7a34e,0x799631,0x578239]);
      let u;
      for(let j=0;j<=4;j++){
        const k=j/4,spread=w*(1-.82*k),len=drift*k*(.45+.55*k);
        const side=.036*sin(k*4);
        const X=x+dx*len+side*dz,Z=z+dz*len-side*dx;
        const Y=b+h*k*(1-fall*k*k);
        if(j<4){
          const f=.4+.79*k;
          const l=v(X+dz*spread,Y,Z-dx*spread,c,f*.77);
          v(X-dx*.007,Y+.003,Z-dz*.007,c,f*1.14);
          v(X-dz*spread,Y,Z+dx*spread,c,f*.92);
          if(j){quad(u,u+1,l+1,l);quad(u+1,u+2,l+2,l+1)}
          u=l
        }else{
          const t=v(X,Y,Z,c,1.24);tri(u,u+1,t);tri(u+1,u+2,t)
        }
      }
    }
    if(!wall)for(let j=0;j<3;j++){
      const x=range(-.12,.12),z=range(-.12,.12),h=range(.61,.92);
      stem(x,z,-.05,h,.005,.004,0x8a8f41,4);
      stem(x,z,h-.023,h+.11,.015,.012,0x945725,5)
    }
    return shape(wall?'石缝草':'蒲草',wall?55:79,!wall)
  }
  const reeds=rush(false),grass=rush(true);
  const north=[-563.39,291.652,-601.534,309.562],west=[-601.534,309.562,-626.632,329.734];
  const south=[-585.358,322.323,-567.695,311.421],island=[-567.695,311.421,-549.224,308.151];
  const point=(edge,t,d)=>{
    const [x,z,X,Z]=edge,u=X-x,b=Z-z,l=Math.hypot(u,b);
    return [x+u*t+b*d/l,z+b*t-u*d/l,Math.atan2(u,b)]
  };
  function nearSpan(x,z){
    return Math.abs(.9754*(x+577.92)-.2205*(z-308.05))<2.16&&Math.abs(.2205*(x+577.92)+.9754*(z-308.05))<12
  }
  const occupied=[];
  function bed(edge,t0,width,depth,n,blossoms,extend=false){
    const L=Math.hypot(edge[2]-edge[0],edge[3]-edge[1]);
    let k=0;
    for(let i=0;i<n*3&&k<n;i++){
      const a=tau*rnd(),r=Math.sqrt(rnd()),t=t0+width*r*cos(a)/L;
      const d=.91+depth*(.53+.5*r*sin(a))+range(-.15,.17);
      if(t<.041||t>.959)continue;
      const [x,z]=point(edge,t,d);
      if(nearSpan(x,z))continue;
      // Preserve the open water in front of the arch and its reflection.
      if(extend&&Math.abs(.2205*(x+577.92)+.9754*(z-308.05))<3.8)continue;
      const up=rnd()<.62,scale=range(.53,1.08),radius=scale*.36;
      if(occupied.some(e=>(e[0]-x)**2+(e[1]-z)**2<((radius+e[2])*(up?.57:.75))**2))continue;
      occupied.push([x,z,radius]);k++;
      place(pick(up?lifted:flat),x,level,z,tau*rnd(),scale,up?range(.66,1.14):1,range(.72,1.34));
      if(blossoms>0&&r<.89){
        const angle=tau*rnd();
        place(pick(blooms),x+.165*cos(angle),level,z+.165*sin(angle),angle,range(.88,1.17),range(.95,1.21));
        blossoms--
      }
    }
  }
  // Leave the main sightline under the arch open, with larger shoals at
  // the near edges and smaller outlying clumps on the far shore.
  for(const row of [
    [north,.888,3.72,3.83,56,5],[north,.702,2.69,2.35,36,3],
    [north,.548,1.71,1.45,14,1],[north,.272,3.9,3.21,53,3],
    [south,.205,2.68,4.27,52,4],[south,.647,2.2,2.94,31,3],
    [south,.878,1.74,2.26,18,1],[island,.31,3.64,4.3,63,4],
    [west,.165,3.7,3.18,52,4],
    [[-599.147,341.582,-585.358,322.323],.744,3.92,4.14,37,3],
    [[-537.406,286.15,-563.39,291.652],.323,5.35,4.73,48,2],
    [[-549.224,308.151,-530.407,308.36],.753,4.67,3.23,44,2],
    [[-567.011,438.508,-555.094,444.906],.42,3.32,3.78,38,3],
    [[-555.094,444.906,-475.884,442.148],.736,6,4.52,54,3],
    [[-487.056,414.747,-531.14,415.646],.245,4.62,2.73,42,3],
    [[-457.499,396.716,-468.047,409.325],.53,3.12,2.45,26,1]
  ])bed(...row);
  function fringe(edge,centers,wall){
    const l=Math.hypot(edge[2]-edge[0],edge[3]-edge[1]);
    for(const center of centers){
      const n=wall?Math.ceil(range(3,7)):Math.ceil(range(7,15));
      const y=wall?range(-.69,-.25):level;
      for(let i=0;i<n;i++){
        const f=center+(i-(n-1)/2)*(wall?.19:.28)/l;
        if(f<.015||f>.985)continue;
        const [x,z,a]=point(edge,f,wall?.135:range(.91,1.34));
        if(nearSpan(x,z)||Math.abs(x+146.27)<3.67&&Math.abs(z-504.7)<8)continue;
        const s=range(.63,1.16);
        place(wall?grass:reeds,x,y+(wall?range(-.016,.016):0),z,wall?a:tau*rnd(),s,range(.72,1.29),range(.74,1.23))
      }
    }
  }
  fringe(north,[.12,.25,.52,.635,.83,.96],false);fringe(west,[.11,.25,.67],false);
  fringe(south,[.12,.31,.693,.88],false);fringe(island,[.155,.43,.87],false);
  for(const [edge,centers] of [
   [[-152.3,510.58,-75.848,501.596],[.016,.148,.176,.243,.52,.641,.782,.941]],
   [[-84.93,491.941,-161.459,500.815],[.084,.173,.192,.57,.726,.899,.945]],
   [[-180.227,516.244,-162.13,511.968],[.211,.58,.936]],
   [[-193.562,143.863,-180.754,143.996],[.688,.794]],
   [[-180.754,143.996,-150.61,141.452],[.107,.285,.861]],
   [[-117.342,127.684,-191.276,133.316],[.105,.244,.28,.594,.66,.818]],
   [[-533.113,182.225,-552.632,182.503],[.089,.487,.654]],
   [[-571.102,195.872,-555.224,193.26],[.19,.734,.901]],
   [north,[.182,.587,.774]],[south,[.111,.71]]
  ])fringe(edge,centers,true);
  // Keep the original set (including its random seed sequence) for low quality.
  for(const b of sets)b.lowCount=b.items.length;
  for(const row of [
    [north,.81,6.6,5.2,108,4],[north,.614,4.7,3.91,76,2],
    [north,.195,5.6,4.75,93,4],[south,.423,5.34,3.63,70,2],
    [island,.595,6.15,5.2,128,4],[west,.296,5.3,4.53,100,3],
    [[-549.224,308.151,-530.407,308.36],.42,5.2,4.85,97,4]
  ])bed(...row,true);
  // The same leaf centres and tilts form a single eight-triangle-per-leaf
  // batch for distant views and the campus overview. No stems or shadows.
  const center=v(0,0,0,0xffffff,.79);
  for(let i=0;i<8;i++){
    const a=tau*i/8;
    v(cos(a),i%2?.15:.21,sin(a),0xffffff,i%2?.94:1.08);
    tri(center,1+(i+1)%8,1+i)
  }
  const farLeaves=shape('远景荷叶',420,false);
  farLeaves.lowCount=0;
  for(const b of [...flat,...lifted]){
    const {y,slant,c,R}=b.profile;
    for(const e of b.items){
      const m=e.m.clone(),h=m.elements[5];
      m.scale(new T.Vector3(R,y>.08?R:.075,R));
      m.elements[13]+=h*y;
      m.elements[1]=h*slant;
      farLeaves.items.push({x:e.x,z:e.z,m,c:new T.Color(c).multiply(e.c)})
    }
  }
  for(const b of sets){
    const m=new T.InstancedMesh(b.g,mat,b.items.length);
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    m.name='水岸 · '+b.name;m.visible=false;m.count=0;
    m.frustumCulled=false;m.castShadow=b.casts;m.receiveShadow=true;
    group.add(m);b.mesh=m
  }
  let px=Infinity,pz=Infinity,bird=null,high=false;
  return {update(x,z,aerial=false,quality){
    const hd=quality==='high';
    if(bird===aerial&&high===hd&&(aerial||Math.hypot(x-px,z-pz)<3))return;
    px=x;pz=z;bird=aerial;high=hd;
    for(const b of sets){
      const m=b.mesh;m.count=0;
      const far=b===farLeaves,n=high?b.items.length:b.lowCount;
      if(!aerial||far)for(let i=0;i<n;i++){
        const e=b.items[i],d=(x-e.x)**2+(z-e.z)**2;
        if(!aerial&&(d>b.limit*b.limit||far&&d<=leafRange*leafRange))continue;
        m.setMatrixAt(m.count,e.m);m.setColorAt(m.count++,e.c)
      }
      m.visible=m.count>0;
      if(m.visible)for(const attr of [m.instanceMatrix,m.instanceColor]){
        attr.clearUpdateRanges();
        attr.addUpdateRange(0,m.count*attr.itemSize);
        attr.needsUpdate=true
      }
    }
  }}
}
