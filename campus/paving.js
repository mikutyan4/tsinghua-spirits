// Rebuild the two pedestrian corridors in the same surface index used by feet,
// tree pits and bicycle tires. Distances are in metres, in the XZ ground plane.
(function(){
 const west=[[-152.14,454.08],[-153.95,414],[-156.12,369.42],[-159.29,368.47]];
 const lawn=[[-156.94,361],[-164.62,358.57],[-168.15,305.3],[-170.82,266],[-170.17,262],[-171.57,259.57],[-173.53,231.7],[-174.13,226.2]];
 // Coordinates of the *actual* kerb edges, not the centres of the lanes.
 const crossings=[
  [-159,367.43,-157.32,361.99,2.76,.19],
  [-119.79,482.28,-119.81,490.22,2.48,.22],
  [230.75,-623.88,231.06,-615.88,2.23,.22],
  [156.29,329.99,156.54,335.68,1.97,.19],
  [139.61,318.69,153.57,317.62,3.30,.22],
  [141.53,344.61,155.49,343.54,3.30,.22]
 ];
 const makeRamps=()=>{
  const result=[];
  for(let [x,z,u,v,w] of crossings){
   const len=Math.hypot(u-x,v-z),a=(u-x)/len,b=(v-z)/len;
   result.push([x,z,a,b,w/2],[u,v,-a,-b,w/2])
  }
  return result
 };
 // Split a triangular facet on each crease of the new ramps. Without this,
 // interpolating a single sidewalk triangle could spread the slope over a block.
 function cut(poly,a,b,level,x,z){
  const left=[],right=[];
  let prev=poly[poly.length-1],k=(prev[0]-x)*a+(prev[1]-z)*b-level;
  for(const p of poly){
   const v=(p[0]-x)*a+(p[1]-z)*b-level;
   if((v>1e-5&&k< -1e-5)||(k>1e-5&&v< -1e-5)){
    const t=k/(k-v),point=[prev[0]+(p[0]-prev[0])*t,prev[1]+(p[1]-prev[1])*t];
    left.push(point);right.push(point)
   }
   if(v<1e-5)left.push(p);if(v> -1e-5)right.push(p);
   prev=p;k=v
  }
  return left.length<3||right.length<3?[poly]:[left,right]
 }
 window.preparePaving=function(d){
  const [nt,ne]=new Uint32Array(d.sidewalk,0,2),raw=new Float32Array(d.sidewalk,12);
  const tris=Array.from(raw.subarray(0,nt*6)),edges=Array.from(raw.subarray(nt*6,nt*6+4*ne)),ramps=makeRamps();
  const original=raw.subarray(nt*6+4*ne);
  for(let i=0;i<original.length;i+=5){
   if(original[i+1]>300&&original[i+1]<350||original[i]<0)continue;
   ramps.push(Array.from(original.subarray(i,i+5)))
  }
  // In each station pair the first point lies against the granite kerb.
  function path(rows){
   for(let i=1;i<rows.length;i++){
    const [x,z,X,Z]=rows[i-1],[u,v,U,V]=rows[i];
    tris.push(x,z,X,Z,u,v,u,v,X,Z,U,V);edges.push(x,z,u,v,X,Z,U,V)
   }
   edges.push(...rows[0],...rows[rows.length-1])
  }
  path([[-151.63,454.74,-153.83,454.84],[-155.67,368.45,-157.82,370.15],[-161.22,366.74,-161.84,368.78]]);
  path([[-154.88,362.73,-154.23,360.68],[-165.24,359.55,-163.21,357.97],[-168.7,305.37,-166.63,305.21],[-174.11,231.59,-172.07,231.43],[-174.86,226.06,-172.79,225.77]]);
  ramps.push([-152.73,454.78,.046, .999,1.19],[-173.82,225.91,-.135,-.991,1.19]);
  // Preserve the existing ramps on other roads without tessellating the whole map.
  const edits=[...ramps.slice(0,12),...ramps.slice(-2)],out=[];
  for(let i=0;i<tris.length;i+=6){
   let p=[[tris[i],tris[i+1]],[tris[i+2],tris[i+3]],[tris[i+4],tris[i+5]]],pieces=[p];
   const x0=Math.min(p[0][0],p[1][0],p[2][0]),x1=Math.max(p[0][0],p[1][0],p[2][0]),z0=Math.min(p[0][1],p[1][1],p[2][1]),z1=Math.max(p[0][1],p[1][1],p[2][1]);
   for(let [x,z,a,b,w] of edits){
    if(x<x0-2.6||x>x1+2.6||z<z0-2.6||z>z1+2.6)continue;
    for(let [u,v,k] of [[b,-a,-w-.55],[b,-a,-w],[b,-a,w],[b,-a,w+.55],[a,b,-1.15],[a,b,-.08]]){
     pieces=pieces.flatMap(poly=>cut(poly,u,v,k,x,z))
    }
   }
   for(const poly of pieces)for(let j=2;j<poly.length;j++)out.push(...poly[0],...poly[j-1],...poly[j])
  }
  const buf=new ArrayBuffer(12+4*(out.length+edges.length+5*ramps.length)),section=new Float32Array(buf,12);
  new Uint32Array(buf,0,3).set([out.length/6,edges.length/4,ramps.length]);
  section.set(out);section.set(edges,out.length);section.set(ramps.flat(),out.length+edges.length);d.sidewalk=buf;

  // Scissor the curb runs exactly at the approaches, keeping gutter sections
  // intact. Remove only the hedge growing on the new sidewalk's footprint.
  const rows=new Float32Array(d.curbs),clean=[];
  for(let i=0;i<rows.length;i+=6){
   let [x,z,dx,dz,h,k]=rows.subarray(i,i+6);
   if(k===4){
    if(z>300&&z<350&&x>134&&x<159){x-=x<150?1.19:1.46;z+=.11}
    clean.push(x,z,dx,dz,h,k);continue
   }
   const X=x+.5*dx,Z=z+.5*dz;
   if(k>1&&((Z>224&&Z<361&&Math.abs(X+165.24+(359.55-Z)*.069)<2.2)||
      (Z>359&&Z<364&&X>-166&&X< -153)||(Z>365&&Z<369&&X>-168&&X< -155)||
      (Z>368&&Z<455&&Math.abs(X+155.67-(Z-368.45)*.047)<1.2)))k=1;
   const len=Math.hypot(dx,dz);let runs=[[0,1]];
   for(let [u,v,a,b,w] of edits){
    if(Math.abs(u-X)>len*.5+2.8||Math.abs(v-Z)>len*.5+2.8)continue;
    const t=((u-x)*dx+(v-z)*dz)/(len*len),q=(w+.34)/len;
    if(t+q<=0||t-q>=1||Math.abs((u-x)*dz-(v-z)*dx)/len>.23||Math.abs(dx*a+dz*b)>len*.39)continue;
    runs=runs.flatMap(([s,e])=>[[s,Math.min(e,t-q)],[Math.max(s,t+q),e]].filter(([s,e])=>(e-s)*len>.05))
   }
   for(let [s,e] of runs)clean.push(x+dx*s,z+dz*s,dx*(e-s),dz*(e-s),h,k)
  }
  // One approaching lane sees the face of each sign.
  clean.push(-121.71,481.82,0,1,0,4, -118.02,490.61,0,-1,0,4,
    229.05,-626.25,.039,1,0,4,232.4,-614.48,-.039,-1,0,4,
    -159.13,359.36,-.294,.956,0,4,-157.3,369.96,.294,-.956,0,4);
  d.curbs=new Float32Array(clean).buffer
 };
 window.createPaving=function(T,scene,d,sidewalk,at){
  // The two original crossings were displaced 1.46 m relative to their street.
  // Correct their existing paint in place, including a broken centre line.
  for(const mesh of scene.children){
   const geo=mesh.geometry,attr=geo?.attributes?.position;
   if(!attr||attr.count!==10738||!geo.attributes.mask)continue;
   for(let i=0;i<attr.count;i++){
    const x=attr.getX(i),z=attr.getZ(i),y=attr.getY(i);
    if(x>140&&x<157&&((z>315&&z<321)||(z>341&&z<347))&&Math.abs(y-.266)<.001)attr.setXYZ(i,x-1.46,.235,z+.11);
    if(Math.abs(y-.24)<.001&&(
     (x>145&&x<150&&((z>316&&z<322)||(z>342&&z<347)))||
     (x> -123&&x< -119&&z>483&&z<485)))attr.setY(i,.21)
   }
   attr.needsUpdate=true
  }
  // Keep the understory generator off the new stone path and its edges.
  const nav=new Uint8Array(d.paths);
  for(let iz=2*(910+225);iz<2*(910+456);iz++)for(let ix=2*(940-176);ix<2*(940-150);ix++){
   const index=iz*3800+ix;if(nav[index]!==1)continue;
   const x=ix*.5-939.75,z=iz*.5-909.75;
   if(sidewalk.height(x,z)!=null||sidewalk.height(x+.34,z)!=null||sidewalk.height(x-.34,z)!=null)nav[index]=2
  }
  const areas=[],col=new T.Color(),mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  let pos=[],rgb=[],index=[];
  function submit(x,z,range,label){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
   g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere();
   const mesh=new T.Mesh(g,mat);mesh.receiveShadow=true;mesh.name=label;scene.add(mesh);areas.push({mesh,x,z,range});
   pos=[];rgb=[];index=[]
  }
  function panel(x,z,a,b,len,width,y,c,slope=0,cant=0){
   const i=pos.length/3; col.setHex(c);
   for(const [u,v] of [[-1,-1],[-1,1],[1,1],[1,-1]]){
    const p=u*len/2,q=v*width/2;
    pos.push(x+a*p-b*q,y+slope*p+cant*q,z+b*p+a*q);rgb.push(col.r,col.g,col.b)
   }
   index.push(i,i+1,i+2,i,i+2,i+3)
  }
  // Each paver conforms to both the longitudinal and cross slope. Thin ribs
  // and small square rows of truncated domes distinguish walking and stop tiles.
  function tile(x,z,a,b,len,stop){
   const h=sidewalk.height(x,z);if(h==null||!at(x,z))return;
   const rel=(u,v)=>sidewalk.height(x+a*u-b*v,z+b*u+a*v)??h;
   const k=(rel(.12,0)-rel(-.12,0))/.24,t=(rel(0,.12)-rel(0,-.12))/.24;
   const shade=Math.sin(x*58.17+z*76.4)>.25;
   panel(x,z,a,b,len-.007,.326,h+.005,stop?0xc99c58:shade?0xcaa467:0xc39e61,k,t);
   const n=stop?4:1;
   for(let j=0;j<n;j++)for(let i=-1.5;i<=1.5;i++){
    const u=(j-(n-1)*.5)*len/n,v=i*.074,xx=x+a*u-b*v,zz=z+b*u+a*v,yy=h+u*k+v*t;
    const w=stop?.036:len-.05;
    panel(xx,zz,a,b,w+.008,.036,yy+.009,0x96723f,k,t);
    panel(xx,zz,a,b,w,.029,yy+.012,stop?0xffda88:0xefd099,k,t)
   }
  }
  function trail(points){
   for(let j=1;j<points.length;j++){
    const [x,z]=points[j-1],[u,v]=points[j],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L,n=Math.max(1,Math.round(L/.33));
    for(let k=0;k<n;k++){
     const f=(k+.5)/n;
     tile(x+f*(u-x),z+f*(v-z),a,b,L/n,(j===1&&k===0)||(j===points.length-1&&k===n-1))
    }
   }
  }
  function cross(num){
   const [x,z,u,v,w,h]=crossings[num],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L;
   if(num<4){
    const n=Math.round((L-.58)/.89),stride=(L-.58)/n;
    for(let j=0;j<n;j++){
     const r=.29+(j+.5)*stride;
     panel(x+r*a,z+r*b,a,b,stride*.53,w,h+.013,j%3?0xeee7ce:0xe6dec7)
    }
   }
   for(const s of [-1,1]){
    let X=s<0?x:u,Z=s<0?z:v;
    if(h<.21)panel(X-s*a*.135,Z-s*b*.135,a,b,.31,w+.21,.211,0xaca495,-s*.11);
    const n=Math.round(w/.33);
    for(let j=0;j<n;j++){
     const off=((j+.5)/n-.5)*w;
     tile(X+a*s*.395-b*off,Z+b*s*.395+a*off,-b,a,w/n,true)
    }
   }
  }
  cross(0);trail(west);trail(lawn);
  submit(-162,340,214,'礼堂草坪西侧 · 步行道与缓坡');
  cross(1);
  trail([[-142.9,493.05],[-132.1,492.2],[-119.81,491.1]]);
  trail([[-128.7,480.97],[-121.04,480.85]]);trail([[-118.54,480.78],[-108.75,480.54]]);
  submit(-121,486,112,'清华路 · 门前过街与警示砖');
  cross(2);
  trail([[224,-624.95],[230.73,-624.93]]);
  trail([[231.06,-615.4],[258,-616.46],[285,-617.52],[310.1,-618.5]]);
  submit(266,-620,144,'紫荆公寓 · 车棚与宿舍通道');
  cross(3);cross(4);cross(5);
  trail([[134.07,280.1],[135.94,292.8],[136.7,307.4],[136.78,309.62],[138.25,310.83],[138.51,313.8],[138.82,318.77]]);
  trail([[139.05,318.7],[140.48,334.35],[140.59,337.74],[139.14,339.39],[139.22,341.72],[140.5,344.69]]);
  trail([[154.95,310],[155.65,317.43],[156.26,322],[156.3,325.6],[156.2,327],[156.29,329.45]]);
  trail([[156.82,336.25],[157.15,338.39],[157.1,343.44],[157.8,354],[160.5,393]]);
  submit(149,335,150,'学堂路 · 过街口与导向铺装');
  return {height(x,z){
   for(const [a,b,u,v,w,h] of crossings){
    if(h>.21||Math.abs(x-a)>6||Math.abs(z-b)>7)continue;
    const L=Math.hypot(u-a,v-b),p=(x-a)*(u-a)/L+(z-b)*(v-b)/L;
    if(p>=0&&p<=L&&Math.abs((x-a)*(v-b)-(z-b)*(u-a))/L<w*.5)return Math.max(h,.227-.11*Math.min(p,L-p))
   }
   return null
  }, update(x,z,bird){
   for(const r of areas)r.mesh.visible=!bird&&(x-r.x)**2+(z-r.z)**2<r.range*r.range
  }}
 };
})();
