// Sidewalks reconstructed from the distinct paving and asphalt layers.
// The top triangles are also the walking surface, including the curb ramps.
function createSidewalk(T,scene,d){
 const [nt,ne,nr]=new Uint32Array(d.sidewalk,0,3),raw=new Float32Array(d.sidewalk,12);
 const end=nt*6,rs=end+4*ne,ramps=raw.subarray(rs);
 const pos=[],col=[],mask=[],cells=new Map(),paint=new T.Color();
 const cell=(x,z)=>Math.floor(x/14)+256*Math.floor(z/14);
 const campus=scene.children.find(m=>m.isMesh&&m.material?.isMeshPhongMaterial&&m.material.customProgramCacheKey()==='campus');
 function append(x,y,z,c,k=0,s=1){
   pos.push(x,y,z);paint.setHex(c);col.push(paint.r*s,paint.g*s,paint.b*s);mask.push(k)
 }
 function quad(a,b,c,d,t,k=0){
   for(const p of [a,b,c,a,c,d])append(p[0],p[1],p[2],t,k)
 }
 function surface(x,z){
   for(let r=0;r<nr*5;r+=5){
     const dx=x-ramps[r],dz=z-ramps[r+1];if(Math.abs(dx)>4||Math.abs(dz)>4)continue;
     const q=dx*ramps[r+2]+dz*ramps[r+3];
     const offset=Math.abs(dx*ramps[r+3]-dz*ramps[r+2]);
     const k=Math.min(1,(q+1.15)/1.07,(ramps[r+4]+.55-offset)/.55);
     if(k>0&&q<.9)return .30-.073*k
   }
   return .30
 }
 const y=new Float32Array(nt*3);
 for(let i=0;i<end;i+=6){
   const x=raw[i],z=raw[i+1],u=raw[i+2],w=raw[i+3],v=raw[i+4],q=raw[i+5];
   const x0=Math.min(x,u,v),x1=Math.max(x,u,v),z0=Math.min(z,w,q),z1=Math.max(z,w,q);
   for(let a=Math.floor(x0/14);a<=Math.floor(x1/14);a++)for(let b=Math.floor(z0/14);b<=Math.floor(z1/14);b++){
      const k=a+b*256;
      if(!cells.has(k))cells.set(k,[]);cells.get(k).push(i)
   }
   for(let j=i;j<i+6;j+=2){
     const h=surface(raw[j],raw[j+1]);y[j/2]=h;
     append(raw[j],h,raw[j+1],0xd1cbbd,2)
   }
 }
 function height(x,z){
   const ids=cells.get(cell(x,z));if(!ids)return null;
   for(const i of ids){
     const dx=x-raw[i],dz=z-raw[i+1],u=raw[i+2]-raw[i],v=raw[i+3]-raw[i+1],a=raw[i+4]-raw[i],b=raw[i+5]-raw[i+1];
     const det=u*b-v*a;
     if(Math.abs(det)<1e-8)continue;
     const j=(dx*b-dz*a)/det,k=(u*dz-v*dx)/det;
     if(j>=-1e-5&&k>=-1e-5&&j+k<=1.00001)return y[i/2]*(1-j-k)+y[i/2+1]*j+y[i/2+2]*k
   }
   return null
 }
 for(let i=end;i<rs;i+=4){
   const x=raw[i],z=raw[i+1],dx=raw[i+2]-x,dz=raw[i+3]-z,L=Math.hypot(dx,dz);
   // Close the raised slabs from below. Short strips follow each ramp.
   const cuts=[1];
   for(let r=0;r<nr*5;r+=5){
     const u=ramps[r]-x,w=ramps[r+1]-z;
     const t=Math.min(1,Math.max(0,(u*dx+w*dz)/(L*L)));
     if((u-t*dx)**2+(w-t*dz)**2>19)continue;
     for(let k=-16;k<=16;k++){
       const frac=t+k*.25/L;if(frac>.00001&&frac<.99999)cuts.push(frac)
     }
   }
   cuts.sort((a,b)=>a-b);
   let A=[x,surface(x,z),z],B=[x,-.015,z];
   for(let j=0;j<cuts.length;j++){
     let u=x+dx*cuts[j],w=z+dz*cuts[j];
     const C=[u,-.015,w],D=[u,surface(u,w),w];
     quad(A,B,C,D,j%5===0?0x948b7c:0x9f9686);A=D;B=C
   }
 }
 const geo=new T.BufferGeometry(),attr=T.Float32BufferAttribute;
 geo.setAttribute('position',new attr(pos,3));geo.setAttribute('color',new attr(col,3));
 geo.setAttribute('mask',new attr(mask,1));geo.setAttribute('occ',new attr(new Float32Array(mask.length).fill(1),1));
 geo.setAttribute('uv',new attr(new Float32Array(mask.length*2),2));
 geo.computeVertexNormals();geo.computeBoundingSphere();
 const plinth=new T.Mesh(geo,campus?.material||new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
 plinth.name='步道 · 浅色铺石与无障碍缘坡';plinth.receiveShadow=true;scene.add(plinth);

 const m=new T.Matrix4(),box=new T.BoxGeometry(),stone=pavingFinish(T,false);
 const detail=new T.InstancedMesh(box,stone.material,440);detail.count=0;detail.name='清华路 · 门前铺装与树池石框';
 detail.castShadow=true;detail.receiveShadow=true;scene.add(detail);
 function slab(x,y,z,w,h,b,c,t=1,p=0){
    const i=detail.count++;
    m.set(t*w,0,-p*b,x,0,h,0,y,p*w,0,t*b,z,0,0,0,1);
    detail.setMatrixAt(i,m);detail.setColorAt(i,paint.setHex(c))
 }
 // Granite curb stones are offset around the two projecting facades.
 for(const line of [
   [[-136.63,479.18],[-136.63,480.6],[-135.1,482.31],[-134.4,482.52],[-109.05,482.11],[-106.56,481.62],[-93.76,476.04],[-85.43,475.34]],
   [[-158.78,481.1],[-158.78,483.4],[-159.83,485.25],[-167.5,485.84],[-177.67,488.95],[-191.35,496.1],[-198.1,497.94]]
 ]){
   for(let k=1;k<line.length;k++){
     const [x,z]=line[k-1],[u,w]=line[k],dx=u-x,dz=w-z,L=Math.hypot(dx,dz),n=Math.max(1,Math.round(L/.85));
     for(let j=0;j<n;j++){
       const f=(j+.5)/n,a=x+dx*f,b=z+dz*f;
       if(Math.abs(a+119.79)<1.8)continue;
       slab(a,.184,b,L/n-.011,.245,.19,j%3===0?0xc2bbae:0xbab4a7,dx/L,dz/L)
     }
   }
 }
 // Tactile warning pavers and the recessed double entrance.
 const ca=Math.cos(.0158),sa=-Math.sin(.0158);
 function entrance(u,y,v,w,h,b,c){slab(-119.831+ca*u-sa*v,y,479.83+sa*u+ca*v,w,h,b,c,ca,sa)}
 for(let j=-2;j<=2;j++){
   entrance(j*.33,.303,1.119,.319,.008,.265,0xc29f61);
   for(let a=-2;a<=2;a++)for(let b=-1;b<=1;b++)entrance(j*.33+a*.059,.311,1.119+b*.061,.031,.009,.032,0xe8c588)
 }
 entrance(0,.316,.125,3.24,.032,.35,0xb8b0a1);
 entrance(0,1.763,.13,3.018,2.88,.073,0x213238);
 for(const s of [-1,1]){
   entrance(1.523*s,1.794,.136,.11,2.984,.188,0x5f4737);
   entrance(1.64*s,1.805,.103,.157,3.012,.205,0xd0bda0);
   entrance(.854*s,1.52,.195,.072,2.39,.08,0x634734);
   entrance(.036*s,1.52,.195,.067,2.39,.08,0x604635);
   entrance(.434*s,.598,.185,.79,.497,.07,0x493327);
   entrance(.434*s,.609,.226,.598,.291,.026,0x604536);
   entrance(.149*s,1.39,.279,.029,.49,.036,0xc79c66);
   for(let h of [1.153,1.622])entrance(.149*s,h,.24,.037,.031,.08,0xb89658);
   for(let h of [.782,1.574,2.31])entrance(1.16*s,h,.197,.61,.044,.08,0x5a4135)
 }
 entrance(0,2.73,.182,3.02,.106,.095,0x604434);
 entrance(0,3.237,.16,3.21,.114,.18,0x664a37);
 for(let j=-2;j<=2;j++)entrance(j*.495,2.987,.179,.036,.41,.053,0x6c5945);
 // One chamfered insert shared by all seven flush tree wells.
 const wells=[[-133.01,481.84],[-125.63,481.72],[-113.72,481.52],[-108.01,481.29],[-161.91,484.69],[-168.33,485.45],[-176.19,487.72]];
 const insert=ironBars(T),iron=pavingFinish(T,true,'iron');
 for(const s of [-1,1]){
   insert.bar(.369*s,.314,0,.237,.008,.81,0x272823,0);
   insert.bar(0,.314,.337*s,.50,.008,.144,0x272720,0);
   for(const t of [-1,1]){
    insert.bar((.369+t*.107)*s,.326,0,.019,.017,.81,0x55554d);
    insert.bar(0,.326,(.337+t*.064)*s,.50,.017,.018,0x60584b);
    insert.bar(s*.473,.336,t*.382,.025,.007,.025,0x898579,.0015)
   }
   for(let j=-5;j<=5;j++)insert.bar(.369*s,.326,j*.066,.195,.015,.027,0x69695c);
   for(let j=-3;j<=3;j++)insert.bar(j*.067,.326,.337*s,.024,.015,.11,0x666454)
 }
 const grilles=new T.InstancedMesh(insert.geometry(),iron.material,wells.length);
 grilles.name='清华路 · 铸铁树池格栅';grilles.receiveShadow=true;scene.add(grilles);
 wells.forEach(([x,z],i)=>{
   const a=x<-157?x<-167.7?-.293:-.077:-.016;
   let u=Math.cos(a),v=Math.sin(a);
   m.makeRotationY(-a).setPosition(x,0,z);grilles.setMatrixAt(i,m);
   function pit(q,r,y,w,h,b,c){slab(x+q*u-r*v,y,z+q*v+r*u,w,h,b,c,u,v)}
   pit(0,0,.305,1.024,.012,.88,0x493427);
   for(let s of [-1,1]){
     pit(.534*s,0,.323,.062,.043,1.02,0x9d9482);pit(0,.468*s,.323,1.02,.043,.066,0xb8ae98);
   }
 });
 detail.computeBoundingSphere();
 // Exclude the actual raised surfaces when fitting bare soil to the lawn.
 if(typeof plantingSites!=='undefined')plantingSites.set(d,{...plantingSites.get(d),height});
 return {height,update(x,z,bird,quality='high'){
   detail.material=quality==='high'?stone.material:stone.low;
   grilles.material=quality==='high'?iron.material:iron.low;
   detail.visible=!bird&&Math.hypot(x+145,z-483)<158;
   grilles.visible=detail.visible&&Math.abs(x+145)<79&&Math.abs(z-483)<52;
   plinth.visible=!bird
 }}
}
