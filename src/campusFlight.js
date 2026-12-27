'use strict';
// Free flight is independent of the timed paper-wing course. Build the
// clearance map lazily, from the same roof meshes drawn in the campus.
const CampusFlight=(()=>{
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const bounds=(x,z)=>x>=-938&&x<=958&&z>=-908&&z<=1438;
 function pilot(L,s){
  if(!s)return -1;
  const ok=i=>i>=0&&s.xp[i]>=0&&L.department(i)===1;
  if(ok(s.buddy))return s.buddy;
  return s.party.find(ok)??s.xp.findIndex((xp,i)=>ok(i))
 }
 function map(scene,trees){
  const w=950,h=1175,roofs=new Uint8Array(w*h);
  function box(l,r,n,s,y){
   const a=clamp(Math.floor((l+940)/2),0,w),b=clamp(Math.ceil((r+940)/2),0,w);
   const j=clamp(Math.floor((n+910)/2),0,h),k=clamp(Math.ceil((s+910)/2),0,h);
   const level=Math.ceil(y);
   for(let i=j;i<k;i++)for(let u=i*w+a;u<i*w+b;u++)if(roofs[u]<level)roofs[u]=level
  }
  for(const m of scene.children){
   const g=m.geometry;
   if(!m.castShadow||!g?.attributes.mask||!g.index)continue;
   const p=g.attributes.position.array,idx=g.index.array;
   for(let i=0;i<idx.length;i+=3){
    const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3,y=Math.max(p[a+1],p[b+1],p[c+1]);
    if(y<4)continue;
    box(Math.min(p[a],p[b],p[c])-.5,Math.max(p[a],p[b],p[c])+.5,
        Math.min(p[a+2],p[b+2],p[c+2])-.5,Math.max(p[a+2],p[b+2],p[c+2])+.5,y+3)
   }
  }
  // Hand-built roofs that replace the map's massing blocks.
  for(const entry of [[-173,-124,140,200,39],[-157,-139,473,480,12],[235,393,877,991,54],
   [396,540,877,986,47],[698,837,43,185,52],[-298,-230,235,334,15],[427,669,332,426,58],
   [122,216,-556,-467,37],[452,642,-305,-210,39],[472,596,50,146,37],
   [163,251,232,257,26],[189,202,253,273,16],[189,256,267,289,16],[189,256,289,320,20],
   [75,137,294,327,26],[275,370,218,317,32],[66,74,245,253,8],
   [222,350,-670,-627,34],[352,449,-675,-622,34],[486,636,-318,-222,37],
   [365,466,-299,-221,32]])box(...entry);
  for(const [x,z,r,y] of trees)box(x-r,x+r,z-r,z+r,y+2);
  return (x,z)=>bounds(x,z)?roofs[Math.floor((z+910)/2)*w+Math.floor((x+940)/2)]:200
 }
 function start({id,x,z,y,free,ground,roof}){
  const s={x,z,id,y,target:44,landing:null,vertical:0,speed:0,done:false};
  const open=(u,v)=>bounds(u,v)&&free(u,v)&&free(u+.65,v)&&free(u-.65,v)&&free(u,v-.65)&&free(u,v+.65);
  function destination(){
   if(open(s.x,s.z)&&roof(s.x,s.z)<6)return [s.x,s.z];

   for(let r=1;r<=110;r++){
    const n=Math.ceil(r*4);
    for(let i=0;i<n;i++){
     const a=i*2*Math.PI/n,u=s.x+Math.sin(a)*r,v=s.z+Math.cos(a)*r;
     if(roof(u,v)<6&&open(u,v))return [u,v]
    }
   }
  }
  s.toggle=()=>{
   if(s.landing){s.landing=null;s.target=Math.max(s.y,30);return true}
   s.landing=destination()||null;
   return !!s.landing
  };
  s.step=(dt,dx,dz,up,fast)=>{
   const target=s.landing,dy=s.y;
   let speed=(fast?43:24)*(s.boost||1);
   if(target){
    dx=target[0]-s.x;dz=target[1]-s.z;
    speed=Math.min(speed,Math.hypot(dx,dz)/dt)
   }else if(up)s.target=clamp(s.y+up*dt*24,9,145);
   const len=Math.hypot(dx,dz);
   if(len>1e-6){dx/=len;dz/=len}else dx=dz=0;
   const vertical=target&&len<.005;
   // Look ahead while approaching a roof. If a sharp turn leaves too
   // little time to climb, finish the climb before crossing the eaves.
   let aim=vertical?ground(...target):Math.max(target?18:s.target,roof(s.x,s.z)+3);
   if(!vertical&&len>.001)for(let d=1;d<Math.min(target?len:64,64);d+=1.5){
    const u=s.x+d*dx,v=s.z+d*dz;
    if(!bounds(u,v))break;
    aim=Math.max(aim,roof(u,v)+4-Math.max(0,d-5)*.57)
   }
   const rate=aim>s.y?31:vertical?Math.min(28,3+Math.abs(aim-s.y)*3):24;
   s.y+=clamp(aim-s.y,-rate*dt,rate*dt);
   s.vertical=(s.y-dy)/dt;
   const u=s.x,v=s.z;
   if(vertical){
    s.x=target[0];s.z=target[1];
    s.done=Math.abs(s.y-aim)<.005
   }else if(len>.001){
    const dist=speed*dt,steps=Math.ceil(dist/.6);
    for(let i=1;i<=steps;i++){
     const a=u+dx*dist*i/steps,b=v+dz*dist*i/steps;
     if(!bounds(a,b)||s.y<Math.max(8,roof(a,b)+2))break;
     s.x=a;s.z=b
    }
   }
   s.speed=Math.hypot(s.x-u,s.z-v)/dt
  };
  s.clear=(a,b)=>roof(a,b)<s.y-.25;
  return s
 }
 return {pilot,map,start,bounds}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=CampusFlight;
