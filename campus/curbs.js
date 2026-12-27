// Road furniture. The source road boundaries are stored with the greenery on
// their left in the XZ plane. Only nearby blocks enter the instanced batches.
function createCurbs(T,scene,d){
  const rows=new Float32Array(d.curbs),group=new T.Group();
  group.name='路缘石 · 雨水篦子 · 斑马线标志';scene.add(group);
  const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
  const granite=pavingFinish(T,true),iron=pavingFinish(T,true,'iron');
  const col=new T.Color(),M=new T.Matrix4(),batches=[];
  let pos=[],rgb=[],idx=[],seed=47863;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function v(x,y,z,c,s){
    pos.push(x,y,z);col.setHex(c);rgb.push(col.r*s,col.g*s,col.b*s);return pos.length/3-1
  }
  function quad(a,b,c,d){idx.push(a,b,d,b,c,d)}
  function box(x,y,z,w,h,l,c,s=1){
    const a=pos.length/3;
    for(const u of [-1,1])for(const t of [-1,1])for(const k of [-1,1])v(x+w*.5*k,y+h*.5*t,z+l*.5*u,c,s);
    for(const ar of [[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]])quad(...ar.map(k=>k+a))
  }
  function batch(name,max,cast=true,finish=granite.material){
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(idx);
    const geometry=finish===mat?g:g.toNonIndexed();
    geometry.computeVertexNormals();pos=[];rgb=[];idx=[];
    return instances(name,geometry,finish,max,cast)
  }
  function instances(name,geometry,finish,max,cast){
    const m=new T.InstancedMesh(geometry,finish,max);m.name=name;m.castShadow=cast;m.receiveShadow=true;m.frustumCulled=false;
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.visible=false;m.count=0;group.add(m);batches.push(m);return m
  }
  function put(m,x,y,z,tx,tz,sx,sy,sz,tint=1){
    if(m.count>=m.instanceMatrix.count)return;
    M.set(tx*sx,0,-tz*sz,x,0,sy,0,y,tz*sx,0,tx*sz,z,0,0,0,1);
    const i=m.count++;m.setMatrixAt(i,M);m.setColorAt(i,col.setScalar(tint));
  }
  // Real bevels on the granite. The inner course is shaded at the stone foot.
  const prof=[[-.245,-.044,.32],[.014,-.044,.62],[.109,-.044,.98],[.127,-.026,1.22],[.127,.137,1.11],[.111,.153,.99],[-.245,.153,.49]];
  for(let j=0;j<prof.length;j++){
    const [y,z,s]=prof[j],w=j>1&&j<5?.492:.497;
    v(-w,y,z,0xc8c4b8,s);v(w,y,z,0xc8c4b8,s);
    if(j){let a=j*2;quad(a-2,a,a+1,a-1)}
  }
  for(let j=1;j<6;j++){idx.push(0,2*j,2*j+2,1,2*j+3,2*j+1)}
  const blocks=batch('花岗岩 · 分节路缘',5100);
  function strip(y,z,w,c,s=1){
    const a=v(-.5,y,z,c,s);v(.5,y,z,c,s);v(.5,y,z+w,c,s);v(-.5,y,z+w,c,s);quad(a,a+3,a+2,a+1);
  }
  // A shallow dished course with silt at the foot of the granite. Share
  // vertices at the changes of slope rather than overlapping flat strips.
  for(const [z,y,c] of [[-.177,.003,0x716d64],[-.157,.006,0x837e74],[-.146,.005,0x787269],
   [-.081,.003,0x61594d],[-.056,.004,0x423e39],[-.039,.016,0x4b483f]]){
   const i=v(-.5,y,z,c,1);v(.5,y,z,c,1);
   if(i)quad(i-2,i,i+1,i-1)
  }
  const gutter=batch('排水边沟',930,false);
  strip(.008,-.288,.09,0xe4ac4b,.89);
  const stripe=batch('主路 · 黄色边线',660,false);
  // Cast-iron frame with two rows of open slots on a recessed dark bed.
  // The edge next to the solid yellow paint stays 20 mm clear.
  const grate=ironBars(T);
  grate.bar(0,-.003,0,.674,.010,.314,0x211e1a,0);
  for(const s of [-1,1]){
   grate.bar(0,.008,s*.141,.674,.014,.032,0x625e52,.003);
   grate.bar(s*.318,.008,0,.038,.014,.25,0x655f53,.003);
   for(const t of [-1,1]){
    grate.bar(s*.318,.016,t*.095,.022,.004,.022,0x292622,0);
    grate.bar(s*.318,.018,t*.095,.014,.005,.014,0x8d8374,.0012)
   }
  }
  grate.bar(0,.008,0,.598,.014,.027,0x645e52);
  for(let j=-5;j<=5;j++)for(const f of [-1,1])
   grate.bar(j*.054,.008,f*.069,.026,.014,.111,j%3?0x6d685d:0x675f50);
  const drains=instances('铸铁雨水篦',grate.geometry(),iron.material,110,false);
  // A low clipped hedge with irregular individual leaves along the top and sides.
  for(let k=0;k<10;k++){
    const a=2*Math.PI*k/10,b=2*Math.PI*(k+1)/10;
    function shrub(x,t){
      const s=Math.cos(t),c=Math.sin(t);return v(x,.329+.32*Math.sign(s)*Math.pow(Math.abs(s),.56),.351*Math.sign(c)*Math.pow(Math.abs(c),.56),0x527433,.79+s*.47)
    }
    const left=shrub(-.497,a);shrub(.497,a);shrub(.497,b);shrub(-.497,b);
    quad(left,left+1,left+2,left+3)
  }
  for(const side of [-1,1]){
    const a=v(.497*side,.327,0,0x415e2d,1);
    for(let k=0;k<11;k++){
      const t=k*2*Math.PI/10,s=Math.sin(t),c=Math.cos(t);
      v(.497*side,.329+.32*Math.sign(s)*Math.pow(Math.abs(s),.56),.351*Math.sign(c)*Math.pow(Math.abs(c),.56),0x527433,.76+s*.47);
      if(k)idx.push(a,a+k,a+k+1)
    }
  }
  for(let j=0;j<126;j++){
    const x=rnd()-.5,t=rnd()*4.84-.87,s=Math.sin(t),c=Math.cos(t),u=rnd()*Math.PI;
    const y=.329+.325*Math.sign(s)*Math.pow(Math.abs(s),.56),z=.357*Math.sign(c)*Math.pow(Math.abs(c),.56);
    const shade=.51+rnd()*.65+s*.32;
    const a=v(x-.018*Math.cos(u),y-.017,z-.013*Math.sin(u),0x638237,shade);
    v(x+.018*Math.cos(u),y-.017,z+.013*Math.sin(u),0x638237,shade);
    v(x+.047*Math.sin(u),y+.047,z+.048*c,0x74943b,shade);
    idx.push(a,a+1,a+2)
  }
  const verge=batch('修剪绿篱',610,true,mat);
  const hedgeMaterial=boxwood(T,mat);
  // Blue pedestrian crossing signs. The walking figure and stripes are geometry.
  box(0,1.52,0,.066,3.04,.066,0x989a97);box(0,.34,0,.122,.58,.122,0x575957);
  box(0,2.72,.049,.79,.79,.048,0xf8f7ed);box(0,2.72,.078,.743,.743,.011,0x1254a2);
  const A=v(-.345,2.454,.087,0xffffff,1);v(.345,2.454,.087,0xffffff,1);v(0,3.047,.087,0xffffff,1);idx.push(A,A+1,A+2);
  const black=0x1e272b;
  for(let j=-3;j<=3;j++)box(j*.069,2.505,.09,.044,.042,.004,black);
  function limb(x,y,X,Y,w){
    const l=.5*w/Math.hypot(X-x,Y-y),u=(y-Y)*l,b=(X-x)*l,a=pos.length/3;
    for(const [xx,yy] of [[x+u,y+b],[x-u,y-b],[X-u,Y-b],[X+u,Y+b]])v(xx,2.72+yy,.098,black,1);
    quad(a,a+1,a+2,a+3)
  }
  limb(.03,.089,-.011,-.044,.057);limb(.012,.036,.066,-.018,.024);limb(.066,-.018,.119,-.035,.023);
  limb(.014,.065,-.057,.038,.026);limb(-.057,.038,-.089,-.026,.025);
  limb(-.006,-.026,-.064,-.107,.036);limb(-.064,-.097,-.116,-.169,.034);
  limb(-.008,-.023,.047,-.087,.036);limb(.042,-.076,.067,-.17,.031);
  for(let j=0;j<=12;j++){
    const t=j*Math.PI/6,a=v(.039+.034*Math.cos(t),2.862+.034*Math.sin(t),.099,black,1);
    if(j>1)idx.push(a-j,a-1,a)
  }
  const sign=batch('斑马线 · 行人过街标志',28,true,mat);
  // Some crossing posts in the source sit in the bicycle lane. At their
  // existing cross-sections find the road-facing edge of the raised walk.
  const [triangles,edges]=new Uint32Array(d.sidewalk,0,2);
  const boundary=new Float32Array(d.sidewalk,12+triangles*24,edges*4);
  const signX=new Map();
  const drainSite=new Set();
  for(let i=0;i<rows.length;i+=6){
    if(rows[i+5]!==4){
      // Anchor drainage to nominal 24 m stations along the dominant
      // street axis. Splitting a kerb at a ramp cannot shift every grate
      // farther down the road. Keep clear of junctions and short returns.
      const dx=rows[i+2],dz=rows[i+3];
      if(rows[i+4]<180||dx*dx+dz*dz<6.4*6.4)continue;
      const eastWest=Math.abs(dx)>Math.abs(dz);
      const start=rows[i+(eastWest?0:1)],end=start+(eastWest?dx:dz);
      if(Math.round(start/24)!==Math.round(end/24))drainSite.add(i);
      continue
    }
    const x=rows[i],z=rows[i+1],outward=Math.sign(rows[i+2]);
    let nearest=Infinity;
    for(let j=0;j<boundary.length;j+=4){
      const a=boundary[j+1],b=boundary[j+3];
      if(a===b||z<Math.min(a,b)||z>Math.max(a,b))continue;
      const edge=boundary[j]+(boundary[j+2]-boundary[j])*(z-a)/(b-a);
      const offset=(edge-x)*outward;
      if(offset> -3)nearest=Math.min(nearest,offset)
    }
    if(nearest>-.1&&nearest<1.75)signX.set(i,x+outward*(nearest+.48))
  }
  let lastX=1e4,lastZ=1e4,lastQuality;
  function update(x,z,bird,quality='high'){
    const detailed=+(quality==='high');
    if(lastQuality!==quality){
      verge.material=detailed?hedgeMaterial:mat;
      blocks.material=stripe.material=gutter.material=detailed?granite.material:granite.low;
      drains.material=detailed?iron.material:iron.low;
      lastQuality=quality;lastX=1e4
    }
    group.visible=!bird;if(bird)return;
    if(Math.abs(lastX-x)+Math.abs(lastZ-z)<3.1)return;
    lastX=x;lastZ=z;for(const m of batches)m.count=0;
    for(let i=0;i<rows.length;i+=6){
      let X=rows[i],Z=rows[i+1],dx=rows[i+2],dz=rows[i+3],Y=rows[i+4]*.001,style=rows[i+5];
      // The original opening was narrower and offset from the flagstaff.
      // Stop the two kerb runs at the new stone apron below the steps.
      if(Z>419.9&&Z<420.9&&X>530&&X<547&&dx>0&&Y===.19){
        const end=X+dx;
        if(X>=540.5&&end<=549.32)continue;
        if(X<540.5&&end>540.5){
          dz*=(540.5-X)/dx;dx=540.5-X
        }else if(X<549.32&&end>549.32){
          const t=(549.32-X)/dx;
          X+=t*dx;Z+=t*dz;dx*=1-t;dz*=1-t
        }
      }
      const centerX=X+dx*.5,centerZ=Z+dz*.5,dist=(centerX-x)**2+(centerZ-z)**2;
      if(dist>126*126)continue;
      // The old straight curb and its gutter cross the circular Century Ding plaza.
      if((centerX+77.6)**2+(centerZ-395.1)**2<5.2**2)continue;
      const len=Math.hypot(dx,dz),tx=dx/len,tz=dz/len;
      if(style===4){put(sign,signX.get(i)??X,0,Z,tx,tz,1,1,1);continue}
      const major=Y>.21,narrow=Y<.18;
      // The raised sidewalk takes a wider line past the admissions offices.
      if(major&&centerX>-198.4&&centerX< -85.4&&centerZ<(centerX<-157?481+(Math.abs(centerX)-157)*.49:484)&&centerZ>470)continue;
      if(dist>(major?102:narrow?48:76)**2)continue;
      const n=dist>(detailed?43:26)**2?1:Math.max(1,Math.round(len/(major?.93:1.05))),unit=len/n;
      for(let j=0;j<n;j++){
        const q=(j+.5)/n;
        put(blocks,X+dx*q,Y,Z+dz*q,tx,tz,unit,narrow?.43:major?1:.86,narrow?.64:1,.915+.13*Math.abs(Math.sin(i*78.137+j*48.48)))
      }
      if(!narrow&&dist<64**2)put(gutter,centerX,Y,centerZ,tx,tz,len,1,1,.976+.072*Math.sin(i*23.617));
      if(major)put(stripe,centerX,Y,centerZ,tx,tz,len,1,1);
      if(drainSite.has(i)&&len>6.4&&dist<(detailed?36:21)**2)
       put(drains,centerX+tz*.465,Y,centerZ-tx*.465,tx,tz,1,1,1,.91+.13*Math.sin(i*2.841));
      if(style>=2&&dist<46**2){
        const N=Math.ceil(len/1.2),offset=style===3?3.36:.81;
        for(let j=0;j<N;j++){
          const f=(j+.5)/N,ax=X+dx*f-tz*offset,az=Z+dz*f+tx*offset;
          // Leave a clear approach from the footpath to the sundial, the
          // motto tablet and the circular marble plaza around the ding.
          if(Math.hypot(ax+256.8,az-329.5)<2.4||onDialPaving(ax,az,1.67)||Math.hypot(ax+77.6,az-395.1)<6.15||
             Math.abs(ax+79)<4.9&&Math.abs(az-380.1)<3)continue;
          if(onDiningPavement(ax,az)||onArtsPlaza(ax,az)||onLabPaving(ax,az)||historicEntrance(ax,az)||onForecourt(ax,az)||Math.hypot(ax+418,az-1312)<13)continue;
          if(Math.hypot(ax+93.24,az-335.44)<9.3||Math.abs(ax-546)<16&&Math.abs(az-458)<15||Math.abs(ax+148)<6&&Math.abs(az-477)<6)continue;
          put(verge,X+dx*f-tz*offset,0,Z+dz*f+tx*offset,tx,tz,len/N,1+.053*Math.sin(9*i+j),1,.85+.18*Math.sin(i*.672+j*.34))
        }
      }
    }
    for(const m of batches){
     m.visible=m.count>0;
     if(m.count)for(const attr of [m.instanceMatrix,m.instanceColor]){
      attr.clearUpdateRanges();attr.addUpdateRange(0,m.count*attr.itemSize);attr.needsUpdate=true
     }
    }
  }
  return {update}
}
