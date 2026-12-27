'use strict';
// Temporary footbridges belong to the outdoor scene only. Keep the shared
// campus navigation raster intact, so every removal restores both banks.
const FieldWorks=(()=>{
 const half=1.29,ramp=5.5,reach=22,maxSpan=36;
 const {sin,cos,hypot,PI}=Math;
 function plan({river,free,ground,x,z,yaw=0,trees}){
  const wet=river.water||river.has,covered=river.covered||(()=>false);
  const onBridge=wet(x,z);
  if(onBridge&&!covered(x,z))return null;
  // Probe the bank around the player. Prefer a short, square crossing
  // ahead of them; a nearby bend can also offer a safer landing.
  const tried=new Set(),candidates=[];
  const crowns=trees?.filter(([u,v])=>Math.abs(u-x)<76&&Math.abs(v-z)<76)??[];
  function crossing(u,v,angle){
   const dx=sin(angle),dz=-cos(angle);
   const at=(test,t,w=0)=>test(u+dx*t-dz*w,v+dz*t+dx*w);
   let a=0,b=0;
   while(a>=-2&&at(wet,a))a-=.25;
   if(a< -2)return;
   while(b<=maxSpan&&at(wet,b))b+=.25;
   const span=b-a;
   if(span<5||span>maxSpan)return;
   for(const w of [-half,0,half]){
    if(at(wet,a-1,w)||at(wet,b+1,w))return;
    for(let t=a+1;t<b-1;t+=.5)if(!at(wet,t,w))return;
    for(let t=a;t<=b;t+=.5)if(at(covered,t,w))return
   }
   const ax=u+(a-ramp)*dx,az=v+(a-ramp)*dz;
   let score=hypot(x-ax,z-az)+span*.31+(1-cos(angle-yaw))*4;
   // Prefer clear sightlines through both ramps and keep trunks off the deck.
   for(const [tx,tz,r] of crowns){
    const t=Math.max(-1,Math.min(span+2*ramp+1,(tx-ax)*dx+(tz-az)*dz));
    const d=hypot(tx-ax-t*dx,tz-az-t*dz);
    if(d<half+.16)return;
    score+=6*Math.max(0,r+.65-d)
   }
   candidates.push({x:ax,z:az,dx,dz,span,score})
  }
  for(let i=0;i<72;i++){
   const ang=yaw+i*PI/36;
   for(let d=.25;d<=reach;d+=.5){
    // From a permanent crossing, look for the last water cell before
    // reaching land, to avoid placing the new span on top of the old one.
    if(wet(x+sin(ang)*d,z-cos(ang)*d)===onBridge)continue;
    const r=onBridge?d-.5:d;
    const u=x+sin(ang)*r,v=z-cos(ang)*r;
    if(covered(u,v))break;
    const key=Math.floor(u)*4096+Math.floor(v);
    if(tried.has(key))break;
    tried.add(key);
    // The inward normal is the mean of the wet directions on a 2.5 m circle.
    let nx=0,nz=0;
    for(let j=0;j<24;j++){
     const s=sin(j*PI/12),c=-cos(j*PI/12);
     if(wet(u+s*2.5,v+c*2.5)){nx+=s;nz+=c}
    }
    if(hypot(nx,nz)>3)for(const turn of [0,-.18,.18,-.34,.34])crossing(u,v,Math.atan2(nx,-nz)+turn);
    break
   }
  }
  // The real free-ground predicate includes sculptures, trees, vehicular
  // bridges and building geometry. Check these only after ranking the spans.
  candidates.sort((a,b)=>a.score-b.score);
  for(const c of candidates){
   const {x,z,dx,dz,span}=c,len=span+ramp*2,tx=x+dx*len,tz=z+dz*len;
   function bank(u,v,sign){
    for(let t=-1.5;t<=ramp-1;t+=.5){
     const a=u+dx*t*sign,b=v+dz*t*sign;
     for(const w of [0,-1.08,1.08]){
      const X=a-dz*w,Z=b+dx*w;
      if(wet(X,Z)||!free(X,Z)||ground(X,Z)>.44)return false
     }
    }
    return true
   }
   if(bank(x,z,1)&&bank(tx,tz,-1))return {...c,len,tx,tz,start:ground(x,z),end:ground(tx,tz)}
  }
  return null
 }

 function build(options){
  const site=plan(options);
  if(!site)return null;
  const {T,scene}=options,{x,z,tx,tz,dx,dz,span,len,start,end}=site;
  // The ramps rise over the marble balustrades. All longitudinal timbers,
  // deck planks and the player's foot plane share this continuous profile.
  const level=t=>t<ramp?start+.025+(1.98-start-.025)*t/ramp:
   t>len-ramp?end+.025+(1.98-end-.025)*(len-t)/ramp:
   1.98+.32*sin(PI*(t-ramp)/span);
  const parts=[],obj=new T.Object3D(),axis=new T.Vector3(0,0,1),line=new T.Vector3();
  // Local +Z follows the span. Batch the boards, trusses, shoes and pin heads.
  function beam(w,y,t,W,Y,U,width,depth,col){
   line.set(W-w,Y-y,U-t);
   obj.position.set((w+W)*.5,(y+Y)*.5,(t+U)*.5);
   obj.scale.set(width,depth,line.length());
   obj.quaternion.setFromUnitVectors(axis,line.normalize());obj.updateMatrix();
   parts.push([obj.matrix.clone(),col])
  }
  const box=(w,y,t,a,b,c,col)=>beam(w,y,t-c/2,w,y,t+c/2,a,b,col);
  const steel=0x304b54,copper=0xdb8849,wood=0x875433,honey=0xd9a065,bolt=0xf2cf8a;
  const boards=[0xb97948,0xad6b3d,0xbe7f4d,0xb77144,0xba7a47,0xb27343,0xc28a54];
  function cross(t){
   box(0,level(t)-.19,t,2.78,.17,.17,steel);
   for(const s of [-1,1]){
    const w=1.223*s,y=level(t);
    box(w,y+.484,t,.123,1.44,.123,wood);
    box(w,y+.062,t,.16,.27,.158,steel);
    box(w,y+1.156,t,.177,.08,.177,copper);
    box(w,y+1.211,t,.117,.032,.123,bolt);
    for(const h of [-.19,.12,1.066])box(w+s*.074,y+h,t,.033,.046,.046,bolt)
   }
  }
  function segment(a,b,n){
   for(let i=0;i<n;i++){
    const t=a+(b-a)*i/n,u=a+(b-a)*(i+1)/n;
    cross(t);
    const planks=Math.ceil((u-t)/.225);
    for(let j=0;j<planks;j++){
     const q=t+(u-t)*j/planks,r=t+(u-t)*(j+1)/planks;
     beam(0,level(q)-.057,q,0,level(r)-.057,r,2*half,.11,boards[(j+5*i)%boards.length]);
     box(0,level(q)+.001,q,2.46,.004,.009,wood)
    }
    for(const s of [-1,1]){
     const w=s*1.223;
     function rail(offset,depth,width,col,at=w){
      beam(at,level(t)+offset,t,at,level(u)+offset,u,width,depth,col)
     }
     rail(1.067,.094,.126,honey);
     rail(.73,.043,.048,steel);
     rail(.34,.048,.048,steel);
     rail(.045,.084,.074,copper);
     rail(-.289,.246,.143,wood);
     rail(-.192,.187,.116,wood,w*.43);
     beam(w,level(t)+.322,t,w,level(u)+.722,u,.053,.058,wood);
     beam(w+.055*s,level(t)+.728,t,w+.055*s,level(u)+.323,u,.036,.047,wood);
     if(a===ramp){
      // Open Warren truss below the deck. No centre pier in the swim lane.
      const m=(t+u)*.5,y=level(m)-.927;
      rail(-.927,.117,.148,steel);
      beam(w,level(t)-.31,t,w,y,m,.099,.102,copper);
      beam(w,y,m,w,level(u)-.31,u,.099,.102,copper);
      box(w,y,m,.17,.17,.194,steel);
      box(w+s*.096,y,m,.034,.052,.052,bolt)
     }
    }
   }
  }
  segment(0,ramp,4);segment(ramp,len-ramp,Math.ceil(span/1.75));segment(len-ramp,len,4);
  cross(len);
  for(const [a,s] of [[0,1],[len,-1]]){
   for(const side of [-1,1]){
    const w=1.213*side;
    // Bearing pads continue down into solid ground behind each bank wall.
    box(w,level(a)+.13,a,.35,.54,.34,steel);
    box(w,level(a)+.395,a,.367,.039,.36,copper);
    for(const t of [a+2.75*s,a+4.21*s]){
     const h=level(t)-.243;
     box(w,h/2-.17,t,.223,h+.34,.224,wood);
     box(w,.147,t,.396,.506,.453,steel);
     box(w,h-.11,t,.329,.14,.33,copper);
     beam(w,.24,t,w,level(t+s)-.21,t+s,.13,.14,wood)
    }
    box(w,level(a)+1.159,a,.247,.126,.245,steel);
    box(w,level(a)+1.258,a,.166,.098,.166,0x86e8df)
   }
  }
  const geometry=new T.BoxGeometry(),material=new T.MeshLambertMaterial();
  const mesh=new T.InstancedMesh(geometry,material,parts.length),color=new T.Color();
  for(let i=0;i<parts.length;i++){
   mesh.setMatrixAt(i,parts[i][0]);mesh.setColorAt(i,color.setHex(parts[i][1]))
  }
  mesh.name='土木 · 临时栈桥';mesh.castShadow=mesh.receiveShadow=true;
  mesh.position.set(x,0,z);mesh.rotation.y=Math.atan2(dx,dz);
  scene.add(mesh);mesh.updateMatrixWorld();
  const along=(a,b)=>(a-x)*dx+(b-z)*dz,across=(a,b)=>Math.abs((a-x)*dz-(b-z)*dx);
  let removed=false;
  const bridge={x,z,tx,tz,
   deck(a,b){
    const t=along(a,b);
    return !removed&&t>=-1e-6&&t<=len+.000001&&across(a,b)<=half?level(t):null
   },
   blocked(a,b){
    const t=along(a,b),u=across(a,b);
    return !removed&&t>=-.24&&t<=len+.24&&u>=1.015&&u<=1.42
   },
   dispose(){
    if(removed)return;removed=true;
    if(options.river.temporary===bridge)options.river.temporary=null;
    scene.remove(mesh);mesh.dispose();geometry.dispose();material.dispose()
   }
  }
  options.river.temporary=bridge;
  return bridge
 }
 return {build}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FieldWorks;
