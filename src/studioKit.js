'use strict';
// One round owns its geometry. Only the campus camera is shared between rounds.
function createStudioKit({T,root,eye}){
 const V=T.Vector3,clamp=T.MathUtils.clamp,rad=Math.PI/180,materials=new Map(),picks=new Map();
 const unitBox=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,24,14);
 function pigment(value){
  if(value?.isMaterial)return value;
  if(!materials.has(value))materials.set(value,new T.MeshPhongMaterial({color:value,specular:0x272431,shininess:32}));
  return materials.get(value)
 }
 function mesh(parent,g,x,y,z,color){
  const m=new T.Mesh(g,pigment(color));
  m.position.set(x,y,z);parent.add(m);return m
 }
 function box(parent,x,y,z,w,h,d,color){
  const m=mesh(parent,unitBox,x,y,z,color);m.scale.set(w,h,d);return m
 }
 function cyl(parent,x,y,z,r1,r2,h,color,n=24){
  return mesh(parent,new T.CylinderGeometry(r1,r2,h,n),x,y,z,color)
 }
 function ball(parent,x,y,z,r,color){
  const m=mesh(parent,sphere,x,y,z,color);m.scale.setScalar(r);return m
 }
 function ring(parent,x,y,z,r,tube,color){
  return mesh(parent,new T.TorusGeometry(r,tube,9,56),x,y,z,color)
 }
 function rod(parent,a,b,r,color){
  const start=new V(...a),end=new V(...b),mid=start.clone().lerp(end,.5);
  const m=cyl(parent,mid.x,mid.y,mid.z,r,r,start.distanceTo(end),color,12);
  m.quaternion.setFromUnitVectors(new V(0,1,0),end.sub(start).normalize());return m
 }
 const css=v=>typeof v==='number'?'#'+v.toString(16).padStart(6,'0'):v;
 function label(parent,text,x,y,z,w,h,bg='#312250',fg='#fff2cc'){
  const mat=new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,alphaTest:.08,toneMapped:false});
  if(typeof document!=='undefined'){
   const canvas=document.createElement('canvas');
   canvas.width=Math.min(1536,Math.max(128,Math.ceil(140*w/h)));canvas.height=140;
   const ctx=canvas.getContext('2d'),W=canvas.width;
   if(bg&&bg!=='transparent'){ctx.fillStyle=css(bg);ctx.fillRect(0,0,W,140)}
   ctx.fillStyle=css(fg);ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.font='bold 92px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
   ctx.fillText(String(text),W*.5,68,W*.94);
   mat.map=new T.CanvasTexture(canvas);mat.map.colorSpace=T.SRGBColorSpace;mat.map.anisotropy=4
  }
  const m=mesh(parent,new T.PlaneGeometry(w,h),x,y,z,mat);m.name=String(text);return m
 }
 function pick(o,token){picks.set(o,token);return o}
 const ray=new T.Raycaster();
 function hit(x,y){
  if(!picks.size)return null;
  eye.updateMatrixWorld();root.updateWorldMatrix(true,true);
  ray.setFromCamera({x,y},eye);
  for(const intersection of ray.intersectObjects([...picks.keys()],true)){
   let token=null,visible=true,attached=false;
   for(let o=intersection.object;o;o=o.parent){
    if(!o.visible)visible=false;
    if(token==null&&picks.has(o))token=picks.get(o);
    if(o===root){attached=true;break}
   }
   if(attached&&visible&&token!=null)return token
  }
  return null
 }
 const limits=[];
 function barrier(x0,x1,z0,z1){limits.push([x0,x1,z0,z1])}
 function clear(x,z){return !limits.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d)}
 const opts={target:[0,1.3,0],distance:12,elevation:28,yaw:0,width:14};
 function view(config){Object.assign(opts,config)}
 const target=new V(),pos=new V(),dir=new V();
 let walking=false,yaw=0,tilt=0,zoom=1;
 function reset(walk=false){
  walking=walk;yaw=tilt=0;zoom=1;
  if(walking){pos.set(0,1.85,7.23);tilt=-.035}
 }
 function lens(v){zoom=clamp(zoom*v,.84,2.1)}
 function camera({dt=0,x=0,y=0,dx=0,dy=0}={}){
  const scale=Math.min(1,eye.aspect);
  yaw+=dx*(walking?-.0045:-.005);tilt+=dy*(walking?-.0045:.0048);
  if(walking){
   tilt=clamp(tilt,-1.37,1.27);
   const pace=dt*4.8/Math.max(1,Math.hypot(x,y));
   const nx=clamp(pos.x+(Math.cos(yaw)*x-Math.sin(yaw)*y)*pace,-7.7,7.7);
   const nz=clamp(pos.z+(-Math.cos(yaw)*y-Math.sin(yaw)*x)*pace,-5.75,7.9);
   if(clear(nx,pos.z))pos.x=nx;
   if(clear(pos.x,nz))pos.z=nz;
   dir.set(-Math.sin(yaw)*Math.cos(tilt),Math.sin(tilt),-Math.cos(yaw)*Math.cos(tilt));
   target.copy(pos).add(dir);
   eye.fov=(64+23*(1-scale))/zoom
  }else{
   target.fromArray(opts.target);
   yaw=clamp(yaw,-1.15,1.15);
   tilt=clamp(tilt,rad*(6-opts.elevation),rad*(81-opts.elevation));
   const a=opts.yaw*rad+yaw,b=opts.elevation*rad+tilt;
   const d=opts.distance*(1+.48*(1-scale));
   pos.set(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)).multiplyScalar(d).add(target);
   // Preserve horizontal framing on phones and vertical clearance on ultrawides.
   const halfWidth=opts.width*.5/Math.min(eye.aspect,1.73);
   eye.fov=2*Math.atan(halfWidth/(d*zoom))/rad
  }
  root.updateWorldMatrix(true,false);
  eye.position.copy(pos);root.localToWorld(eye.position);
  eye.lookAt(root.localToWorld(target));eye.updateProjectionMatrix();eye.updateMatrixWorld()
 }
 return {box,cyl,ball,ring,rod,label,pick,barrier,hit,view,camera,reset,lens,walking:()=>walking}
}
if(typeof module!=='undefined'&&module.exports)module.exports=createStudioKit;
