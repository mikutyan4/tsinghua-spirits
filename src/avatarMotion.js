'use strict';
// Local locomotion for the controlled spirit. World translation belongs to the
// campus controller. Camera orientation is consulted only once, on arrival.
const AvatarMotion=(()=>{
 const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
 const ramp=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
 const hooves=new Set([0,14,17]);
 const boots=new Set([2,3,7,23,40,105,109,110,112,113,119,120,122,124,125,131,135,144,146]);
 const paws=new Set([5,9,10,11,13,18]);
 // In some sculpts, e.g. the tea bear, legs share a single mesh with the
 // torso. Bend only the low vertices. Never edit a cached atlas/battle mesh.
 function feet(T,body,id,family){
  const insects=family===4,quad=paws.has(id);
  if(!boots.has(id)&&!quad&&!insects)return;
  const mesh=body.children.find(o=>o.isMesh);
  if(!mesh)return;
  const base=mesh.geometry,source=base.attributes.position.array;
  const hip=id===7?.49:id===2?.41:insects?.31:.36;
  const legs=[[],[]];
  for(let i=0;i<source.length;i+=3){
   const x=source[i],y=source[i+1],z=source[i+2];
   if(y>=hip)continue;
   const outside=insects?ramp((Math.abs(x)-.22)*4):ramp((Math.abs(x)-.04)*10);
   const weight=outside*ramp((hip-y)/(hip-.085));
   if(weight===0)continue;
   const phase=Math.sign(x)*(quad?Math.sign(z):insects&&Math.abs(z)<.28?-1:1);
   if(phase)legs[phase>0?0:1].push(i,weight)
  }
  if(!legs[0].length||!legs[1].length)return;
  const copy=base.clone(),position=copy.attributes.position;
  position.setUsage(T.DynamicDrawUsage);
  mesh.geometry=copy;
  const reach=insects?.066:quad?.112:id===7?.19:.14;
  let posed=false;
  return {
   pose(swing,lift,tuck){
    const active=!!(swing||lift||tuck);
    if(!active&&!posed)return;
    posed=active;
    for(let k=0;k<2;k++){
     const side=k?-1:1,indices=legs[k];
     const rise=reach*(Math.max(0,lift*side)*.72+tuck*.46);
     const extent=reach*(swing*side-tuck*.34);
     for(let j=0;j<indices.length;j+=2){
      const i=indices[j],weight=indices[j+1];
      position.array[i+1]=source[i+1]+weight*rise;
      position.array[i+2]=source[i+2]+weight*extent
     }
    }
    position.needsUpdate=true
   },
   dispose(){mesh.geometry=base;copy.dispose()}
  }
 }
 function create(T,model,{id,family,flies,swims,yaw}){
  const body=model.getObjectByName('joint-0');
  const scale=model.scale.clone(),order=model.rotation.order;
  const hover=flies||swims;
  const four=hooves.has(id)||(family===1&&![23,35,37,40].includes(id));
  const hips=four?body.children.slice(0,4):[];
  const feetRig=!hover&&feet(T,body,id,family);
  const panda=id===7,leap=[12,35,37,101].includes(id);
  const hard=family===6;
  const tail=panda&&model.getObjectByName('joint-1');
  const arms=panda&&model.getObjectByName('joint-5');
  let heading=Math.PI-yaw,time=0,phase=0,pace=0,lean=0,aloft=false,land=1;
  function step({dt,dx=0,dz=0,air=0,vy=0,reduced=false}){
   const distance=Math.hypot(dx,dz),speed=dt>0?distance/dt:0;
   const running=speed>.02,blend=1-Math.exp(-16*dt);
   // Shortest signed turn, including at the -pi/pi seam. Standing still never
   // reorients a character when the player looks around it.
   let turn=0;
   if(running){
    const delta=Math.atan2(dx,dz)-heading;
    turn=Math.atan2(Math.sin(delta),Math.cos(delta));
    heading+=turn*(1-Math.exp(-24*dt))
   }
   lean+=(clamp(turn,-.46,.46)-lean)*blend;
   pace+=(Math.min(1,speed/3.6)-pace)*blend;
   if(pace<.001)pace=0;
   const strength=reduced?.34:1;
   time+=dt*(1+pace*(hover?.98:.43))*strength;
   phase+=Math.min(19*dt,distance*(leap?1.95:family===4?4.1:2.87));
   if(aloft&&air===0)land=0;
   else land+=dt;
   aloft=air>0;
   const tuck=ramp(air/.53),stride=pace*(1-tuck)*strength;
   const swing=Math.sin(phase)*stride,raise=Math.cos(phase)*stride;
   const settle=land<.22?Math.sin(Math.PI*land/.22)*Math.exp(-6*land):0;
   const spring=hard?.35:1,stretch=spring*strength*(.059*clamp(vy/6.6,0,1)-.16*settle);
   const bounce=leap?.14*stride*(1-Math.cos(phase))*.5:(hard?.019:.055)*Math.abs(swing);
   const lift=air+(hover?(flies?.32:.18)+strength*(.082*Math.sin(time*2.7)+.064*pace):bounce);
   model.position.y=lift;
   model.scale.set(scale.x*(1-stretch*.5),scale.y*(1+stretch),scale.z*(1-stretch*.5));
   const pitch=strength*(.066*pace-.12*tuck*clamp(vy/5,-1,1));
   const roll=strength*lean*(hover?.72:.27)+(four?.018:.05)*raise;
   model.rotation.set(pitch,heading,-roll,'YXZ');
   // Apply the native animation first, so all overlaid joint offsets are
   // relative to this frame's pose and never compound.
   model.userData.animate(time);
   for(const joint of hips){
    const side=Math.sign(joint.position.x),front=Math.sign(joint.position.z);
    joint.rotation.x-=front*(.41*swing*side+.34*tuck*strength)
   }
   if(feetRig)feetRig.pose(swing,raise,tuck*strength);
   if(panda){
    tail.rotation.x-=.16*strength*tuck+.093*raise;
    tail.rotation.y+=.21*swing;
    arms.rotation.x-=.34*strength*tuck+.094*Math.abs(swing);
    arms.rotation.y+=.17*swing;
    arms.rotation.z+=.077*raise
   }
   return {lift,heading}
  }
  step.dispose=()=>{
   model.removeEventListener('removed',step.dispose);
   if(feetRig)feetRig.dispose();
   model.scale.copy(scale);model.rotation.set(0,0,0,order);model.position.y=0;
   model.userData.animate(0)
  };
  model.addEventListener('removed',step.dispose);
  return step
 }
 return {create}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=AvatarMotion;
