'use strict';
// The river is recessed relative to the walkable grid. Bridge cells are
// walkable too, so neither blocked paths nor blue pixels identify water.
const CampusSwim=(()=>{
 const level=-.92;
 const directions=Array.from({length:16},(_,i)=>[Math.cos(i*Math.PI/8),Math.sin(i*Math.PI/8)]);
 function map(scene,freeGround){
  // Sparse 16 m tiles, registered to the same 0.5 m grid as paths.bin.
  // 0 = shore, 255 = open water, 1..254 = clearance in 2 cm steps + 1.
  const tiles=new Map(),key=(i,j)=>(i>>5)+(j>>5)*256;
  const cell=(i,j)=>tiles.get(key(i,j))?.[(i&31)+32*(j&31)]||0;
  const inside=(x,z)=>x>=-940&&x<960&&z>=-910&&z<1440;
  const at=(x,z)=>inside(x,z)?cell(Math.floor(x*2),Math.floor(z*2)):0;
  const water=(x,z)=>!!at(x,z);
  function fill(ax,az,bx,bz,cx,cz,value){
   // Rasterize the projection of this triangle at pixel centres.
   if(az>bz){[az,bz]=[bz,az];[ax,bx]=[bx,ax]}
   if(bz>cz){[bz,cz]=[cz,bz];[bx,cx]=[cx,bx]}
   if(az>bz){[az,bz]=[bz,az];[ax,bx]=[bx,ax]}
   if(az===cz)return;
   for(let j=Math.ceil(az*2-.5);j<=cz*2-.5;j++){
    const z=(j+.5)*.5,p=ax+(cx-ax)*(z-az)/(cz-az);
    const q=z<bz?ax+(bx-ax)*(z-az)/(bz-az):bz===cz?bx:bx+(cx-bx)*(z-bz)/(cz-bz);
    const end=Math.max(p,q)*2-.5;
    for(let i=Math.ceil(Math.min(p,q)*2-.5);i<=end;i++){
     const k=key(i,j),n=(i&31)+32*(j&31);
     let tile=tiles.get(k);
     if(value===255){
      if(!tile){tile=new Uint8Array(1024);tiles.set(k,tile)}
      tile[n]=255
     }else if(tile&&tile[n]>value)tile[n]=value
    }
   }
  }
  // Use exactly the triangles rendered by campus/pond.js. Project the
  // underside of each bridge and the smaller road crossings on top of them.
  const pond=scene.children.find(m=>m.name==='万泉河 · 荷塘水面');
  const spans=new Set(['近春园 · 汉白玉拱桥','荷塘 · 木桥','万泉河 · 石栏桥','紫荆公寓北 · 木拱桥']);
  function raster(m,base){
   const g=m.geometry,mask=g?.attributes?.mask,p=g?.attributes?.position,index=g?.index;
   const bridge=spans.has(m.name);
   if(!p||!(m===pond||bridge||mask&&!m.castShadow&&index))return;
   const a=bridge?m.rotation.y:0,c=Math.cos(a),s=Math.sin(a);
   const X=k=>p.getX(k)*c+p.getZ(k)*s+(bridge?m.position.x:0);
   const Z=k=>p.getZ(k)*c-p.getX(k)*s+(bridge?m.position.z:0);
   for(let i=0;i<(index?.count??p.count);i+=3){
    const u=index?index.getX(i):i,v=index?index.getX(i+1):i+1,w=index?index.getX(i+2):i+2;
    if(base){
     if(m!==pond&&mask?.getX(u)!==13)continue
    }else if(!bridge){
     const kind=mask?.getX(u);
     if((kind!==2&&kind!==4)||p.getY(u)<.149)continue
    }
    // The timber bridge mesh also contains the limestone revetments on
    // both banks, beyond its 4.2 m wide deck. They count as shore.
    const stone=m.name==='紫荆公寓北 · 木拱桥'&&Math.abs(p.getX(u)+p.getX(v)+p.getX(w))>3*2.14;
    const code=base?255:stone?0:1+Math.max(0,Math.floor((Math.min(p.getY(u),p.getY(v),p.getY(w))-level)*50));
    if(code<255||base)fill(X(u),Z(u),X(v),Z(v),X(w),Z(w),code)
   }
  }
  if(pond)raster(pond,true);
  else for(const m of scene.children)if(!m.castShadow&&m.geometry?.attributes?.mask)raster(m,true);
  for(const m of scene.children)if(m!==pond)raster(m,false);

  // Include adjacent cells in the body radius. A bridge deck with a
  // sufficiently high central opening can be crossed on either level.
  function clearance(x,z){
   const h=(at(x,z)-1)/50,deck=river.temporary?.deck(x,z);
   return deck==null?h:Math.min(h,deck-1.02-level)
  }
  function has(x,z){
   if(clearance(x,z)<.88)return false;
   const i=Math.floor(x*2),j=Math.floor(z*2);
   for(let b=j-1;b<=j+1;b++)for(let a=i-1;a<=i+1;a++)if(cell(a,b)<32)return false;
   return true
  }
  function covered(x,z){
   if(!inside(x,z))return false;
   if(river.temporary?.deck(x,z)!=null)return true;
   const i=Math.floor(x*2),j=Math.floor(z*2);
   for(let b=j-1;b<=j+1;b++)for(let a=i-1;a<=i+1;a++){
    const v=cell(a,b);if(v&&v<255)return true
   }
   return false
  }
  function entry(x,z){
   if(!has(x,z)||covered(x,z))return false;
   for(let i=0;i<16;i+=2){
    const [u,v]=directions[i];
    if(at(x+u*1.48,z+v*1.48)!==255)return false
   }
   return true
  }
  // Do not put a player onto a bridge, inside its parapet, or between a
  // tree and the shore. Only commit the move after the ground test.
  function dry(x,z){
   if(!inside(x,z)||water(x,z)||covered(x,z))return false;
   for(let i=0;i<16;i+=2){
    const [u,v]=directions[i];
    if(water(x+u*1.65,z+v*1.65)||river.temporary?.deck(x+u,z+v)!=null||!freeGround(x+u*.54,z+v*.54))return false
   }
   return freeGround(x,z)
  }
  function search(x,z,limit,suitable){
   if(!inside(x,z)||!(limit>=0))return null;
   if(suitable(x,z))return [x,z];
   // Search successive grid rings, stopping as soon as further rings
   // cannot beat the nearest candidate by Euclidean distance.
   const i=Math.floor(x*2),j=Math.floor(z*2);
   let best=null,d2=limit*limit;
   function consider(a,b){
    const u=(a+.5)*.5,v=(b+.5)*.5,r2=(u-x)**2+(v-z)**2;
    if(r2<=d2&&suitable(u,v)){best=[u,v];d2=r2}
   }
   for(let r=1;r<=4700&&(r-.5)**2<=d2*4;r++){
    for(let f=-r;f<r;f++){
     consider(i+f,j-r);consider(i+r,j+f);consider(i-f,j+r);consider(i-r,j-f)
    }
   }
   return best
  }
  const river={temporary:null,water,covered,has,clearance,
   nearest:(x,z,limit=24)=>search(x,z,limit,entry),
   shore:(x,z,limit=145)=>search(x,z,limit,dry)};
  return river
 }
 function start({id,x,z,river}){
  if(!river.has(x,z))return null;
  // The camera fits farther into the arch than the character. Keeping
  // their radii separate leaves room to turn under narrow stone spans.
  const s={id,x,z,y:level,speed:0,clear:(x,z)=>river.clearance(x,z)>=.66};
  // Submerge taller species before their head or backpack reaches a low slab.
  // Use distance rather than a timer so even a fast backward swim clears it.
  s.dive=()=>{
   if(river.clearance(s.x,s.z)<1.56)return 1;
   for(let r=1;r<=3;r+=.5){
    for(const [dx,dz] of directions){
     const h=river.clearance(s.x+r*dx,s.z+r*dz);
     if(h>.6&&h<1.56)return Math.min(1,(3.5-r)/2)
    }
   }
   return 0
  };
  let vx=0,vz=0;
  function move(dx,dz){
   const {x,z}=s;
   if(river.has(x+dx,z+dz)){s.x+=dx;s.z+=dz;return}
   // Estimate the inward normal of a bank from a short ring of probes.
   // Project the blocked displacement onto its tangent so sustained
   // diagonal input follows a curving bank instead of catching each step.
   let nx=0,nz=0;
   for(const [u,v] of directions)if(river.has(x+u,z+v)){nx+=u;nz+=v}
   const len=nx*nx+nz*nz;
   if(len>.1){
    const q=Math.min(0,(dx*nx+dz*nz)/len),a=dx-nx*q,b=dz-nz*q;
    if(river.has(x+a,z+b)){s.x+=a;s.z+=b;return}
    // The tangent can still meet a single step of the raster. Keep its
    // free component even when the original input was axis-aligned.
    if(a&&river.has(x+a,z)){s.x+=a;return}
    if(b&&river.has(x,z+b)){s.z+=b;return}
   }
   if(river.has(x+dx,z))s.x+=dx;
   else if(river.has(x,z+dz))s.z+=dz
  }
  s.step=(dt,dx,dz,fast)=>{
   if(!(dt>0)||!Number.isFinite(dt+dx+dz))return;
   const x=s.x,z=s.z,scale=(fast?15:8)*(s.boost||1)/Math.max(1,Math.hypot(dx,dz));
   const factor=1-Math.exp(-13*dt);
   vx+=(dx*scale-vx)*factor;vz+=(dz*scale-vz)*factor;
   const dist=dt*Math.hypot(vx,vz);
   if(dist<1e-5){s.speed=0;return}
   const n=Math.ceil(dist/.15);
   for(let i=0;i<n;i++)move(dt*vx/n,dt*vz/n);
   s.speed=Math.hypot(s.x-x,s.z-z)/dt
  };
  // Run after the normal orbit camera. Lower the eye before the ray to
  // the swimmer intersects an arch. Keep the character in the lower half.
  s.camera=eye=>{
   const p=eye.position,dx=p.x-s.x,dz=p.z-s.z,d=Math.hypot(dx,dz);
   if(d<.02)return;
   const n=Math.ceil(d/.15),target=.4;
   let rise=p.y-level;
   for(let j=0;j<=n;j++){
    const f=j/n,u=s.x+f*dx,v=s.z+f*dz;
    if(!river.covered(u,v))continue;
    const h=Math.min(river.clearance(u,v),river.clearance(u+dz*.15/d,v-dx*.15/d),river.clearance(u-dz*.15/d,v+dx*.15/d));
    rise=Math.min(rise,target+(h-.19-target)/Math.max(f,.04))
   }
   if(rise>=p.y-level)return;
   p.y=level+Math.max(.55,rise);
   eye.rotation.x=Math.atan(Math.tan(eye.fov*Math.PI/360)*.22)-Math.atan2(p.y-level-target,d);
   eye.updateMatrixWorld()
  };
  return s
 }
 return {map,start}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=CampusSwim;
