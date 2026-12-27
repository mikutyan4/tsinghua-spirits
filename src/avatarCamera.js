'use strict';
// The player's feet remain the movement, encounter and map origin. The camera
// orbits this vertical axis. A wall shortens the arm, never the movement.
const AvatarCamera=(()=>{
 const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
 function create(){
  let reach=Infinity,previous=null;
  function place(eye,{x,y,z,yaw,pitch,zoom=1,air=0,ride=false,dt,free,ground}){
   const f=Math.tan(eye.fov*Math.PI/360);
   const depth=Math.max(1.46/(f*eye.aspect),clamp(2.10/f,3.56,5.2)*(ride?1.16:1)*zoom);
   const pivot=y+(ride?1.01:.78)+air*.22;
   const angle=clamp(.35-pitch,.035,1.27);
   const cos=Math.cos(yaw),sin=Math.sin(yaw),wanted=depth*Math.cos(angle);
   if(!previous||Math.hypot(x-previous.x,z-previous.z)>3)reach=Infinity;
   previous={x,z};
   // The campus grid has a cell size of .5 m. Protect the near plane as
   // well as the centre ray. Don't run expensive mesh raycasts on trees.
   let clear=wanted;
   for(let r=.16;r<=wanted+.24;r+=.16){
    const u=x-r*sin,v=z+r*cos;
    if(!free(u,v)||!free(u-.13*cos,v-.13*sin)||!free(u+.13*cos,v+.13*sin)||
       ground(u,v)>pivot+r*Math.tan(angle)-.22){
     clear=clamp(r-.25,.025,wanted);break
    }
   }
   reach=clear<reach?clear:reach+(clear-reach)*(1-Math.exp(-10*dt));
   const closed=clamp(1-reach/wanted,0,1);
   // Lift the camera in tight spaces instead of letting it travel through
   // the character. Leave enough room below the feet for a landing.
   const rise=Math.max(depth*Math.sin(angle),.23-pivot+y)+closed*closed*depth*.61;
   const bias=Math.atan(f*(eye.aspect<.86?.19:.29))*(1-.48*closed);
   eye.position.set(x-reach*sin,pivot+rise,z+reach*cos);
   eye.rotation.set(bias-Math.atan2(rise,reach),-yaw,0,'YXZ');
   eye.updateMatrixWorld()
  }
  return {place,reset(){previous=null}}
 }
 // Do not let a wild encounter half way up the arm obscure the player.
 function occludes(cam,p,npc){
  const a=cam.x-p.x,b=cam.z-p.z;
  const u=npc.x-p.x,v=npc.z-p.z,q=(u*a+v*b)/(a*a+b*b||1);
  return q>0&&q<1.12&&Math.hypot(u-q*a,v-q*b)<1.02&&npc.y+2>p.y+.55+q*(cam.y-p.y-.55)
 }
 return {create,occludes}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=AvatarCamera;
