// Capture just the part of a flat facade visible from the pavement. The
// reflection camera always looks perpendicular to the glass. Turning the
// player's head therefore doesn't invalidate a cached view of the same panes.
function createGlassViews(T,renderer,sky,scatter,fine){
 const supported=renderer.capabilities.isWebGL2&&renderer.capabilities.maxTextures>=13;
 if(!supported)return {supported,update(){},release(){}};
 const mobile=typeof isTouch!=='undefined'&&isTouch;
 const uniforms={
  glassView:{value:null},glassDepth:{value:null},glassClip:{value:new T.Matrix4()},
  glassPlane:{value:new T.Vector4()},glassGain:{value:0},glassRange:{value:0},glassMotion:{value:0}
 };
 const surfaces=[];
 function facade([x,z],[X,Z],offset,top,tolerance=.055,fold=0){
  const length=Math.hypot(X-x,Z-z),tx=(X-x)/length,tz=(Z-z)/length;
  const n=new T.Vector3(-tz,0,tx);
  const origin=new T.Vector3((x+X)*.5,0,(z+Z)*.5).addScaledVector(n,offset);
  surfaces.push({origin,n,tx,tz,half:length*.5,top,tolerance,fold})
 }
 // Glass offsets follow the outer face of each sash, not the brick fins.
 facade([-437.4,-278.45],[-352.97,-283.53],.0915,15.55);
 facade([-353.43,-291.18],[-322.55,-293.03],.0915,15.55);
 facade([-306.76,-286.57],[-309.61,-333.59],.0915,15.55);
 facade([-309.61,-333.59],[-440.27,-325.74],.0915,15.55);
 facade([-440.27,-325.74],[-437.4,-278.45],.267,15.55,.193,.114);
 // Entrance doors sit 0.516 m forward. The transom, dining room and
 // side lights share a capture but sample it with their own reflected ray.
 for(const hall of diningHalls){
  const p=hall.plan;
  facade(p[0],p[1],.302,hall.height,.221);
  if(hall.name==='清芬园'){
   for(const i of [1,2,5,8,10])facade(p[i],p[i+1],.095,hall.height)
  }
 }
 const vp=new T.Matrix4(),frustum=new T.Frustum();
 const mirror=new T.PerspectiveCamera(),previousEye=new T.Vector3(),savedSky=new T.Vector3();
 const projected=new T.Vector3(),look=new T.Vector3();
 const {smoothstep}=T.MathUtils;
 let cached=null,target=null,lastTime=-Infinity,lastLight=-1,broken=false;
 // Clip the wall rectangle in its own (horizontal distance, height) frame.
 // Testing only the corners would miss a window that fills the whole view.
 function visible(surface,eye){
  const {n,origin,tx,tz,half,top}=surface;
  const dx=eye.x-origin.x,dz=eye.z-origin.z;
  const depth=dx*n.x+dz*n.z,u=dx*tx+dz*tz;
  if(depth<.36||depth>49||Math.abs(u)>half+49)return;
  const distance=Math.hypot(depth,Math.max(0,Math.abs(u)-half));
  if(distance>=49)return;
  let poly=[[-half,.2],[half,.2],[half,top],[-half,top]];
  for(const plane of frustum.planes){
   const a=plane.normal.x*tx+plane.normal.z*tz,b=plane.normal.y,c=plane.distanceToPoint(origin);
   const next=[];
   let prev=poly[poly.length-1],d=a*prev[0]+b*prev[1]+c;
   for(const p of poly){
    const D=a*p[0]+b*p[1]+c;
    if((d>=0)!==(D>=0)){
     const t=d/(d-D);
     next.push([prev[0]+t*(p[0]-prev[0]),prev[1]+t*(p[1]-prev[1])])
    }
    if(D>=0)next.push(p);
    prev=p;d=D
   }
   if(next.length<3)return;
   poly=next
  }
  let left=half,right=-half,low=top,high=0,area=0,bx,by,px,py;
  for(const [s,y] of poly){
   left=Math.min(left,s);right=Math.max(right,s);
   low=Math.min(low,y);high=Math.max(high,y);
   projected.set(origin.x+s*tx,y,origin.z+s*tz).applyMatrix4(vp);
   if(px===undefined){bx=projected.x;by=projected.y}
   else area+=px*projected.y-py*projected.x;
   px=projected.x;py=projected.y
  }
  const fraction=Math.abs(area+px*by-py*bx)/8;
  const gain=smoothstep(fraction,.022,.126)*(1-smoothstep(distance,29,49))*smoothstep(depth,.36,.83);
  if(gain<.015)return;
  const score=gain*Math.sqrt(fraction)*(cached?.surface===surface?1.18:1);
  let mirrorU=u,mirrorDepth=depth;
  if(surface.fold){
   // The west windows all have the same 0.114 radian turn but different
   // offsets. Reflect the eye through the middle of the visible run. Keep
   // the near plane parallel to the wall so it clears every folded pane.
   const c=Math.cos(surface.fold),s=Math.sin(surface.fold);
   const span=2*(depth*c+(u-.5*(left+right))*s);
   mirrorU=u-span*s;mirrorDepth=span*c-depth;
   if(mirrorDepth<.28)return
  }
  return {surface,mirrorU,mirrorDepth,left,right,low,high,gain,score}
 }
 function release(){
  uniforms.glassView.value=uniforms.glassDepth.value=null;uniforms.glassGain.value=0;
  target?.dispose();target=null;cached=null
 }
 function update(renderer,scene,cam,x,z,walking,quality,dusk,mist){
  uniforms.glassGain.value=0;
  if(broken||!walking||quality!=='high'||!cam.isPerspectiveCamera)return;
  vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
  frustum.setFromProjectionMatrix(vp);
  let best;
  for(const surface of surfaces){
   const candidate=visible(surface,cam.position);
   if(candidate&&(!best||candidate.score>best.score))best=candidate
  }
  if(!best)return;
  const {surface,mirrorU,mirrorDepth,left,right,low,high,gain}=best;
  const now=performance.now(),light=Number(dusk)+2*Number(mist);
  const delta=previousEye.distanceToSquared(cam.position);
  const interval=mobile?133:82;
  const moved=delta>.0016&&now-lastTime>=interval;
  const refresh=!target||cached.surface!==surface||light!==lastLight||moved||
    delta>.49||left<cached.left||right>cached.right||low<cached.low||high>cached.high;
  if(refresh){
   const {origin,n,tx,tz,tolerance}=surface;
   const padX=.23*(right-left)+.38,padY=.18*(high-low)+.29;
   // Camera right is the negative of the wall's local horizontal axis.
   // Clip just beyond every pane in this bay. Frame returns, exterior fins,
   // the canopy and the pavement in front of the glass remain in the shot.
   mirror.position.set(origin.x+tx*mirrorU,cam.position.y,origin.z+tz*mirrorU).addScaledVector(n,-mirrorDepth);
   mirror.lookAt(look.copy(mirror.position).add(n));
   mirror.updateMatrixWorld(true);
   mirror.near=mirrorDepth+tolerance+.018;mirror.far=mirrorDepth+284;
   const s=mirror.near/mirrorDepth;
   mirror.projectionMatrix.makePerspective((mirrorU-right-padX)*s,(mirrorU-left+padX)*s,
      (high+padY-cam.position.y)*s,(low-padY-cam.position.y)*s,mirror.near,mirror.far);
   mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert();
   const before=renderer.getRenderTarget(),face=renderer.getActiveCubeFace(),level=renderer.getActiveMipmapLevel();
   const ambient=scatter.value,detail=fine.value,allocating=!target;
   savedSky.copy(sky.position);
   try{
    if(!target){
     const w=mobile?416:672,h=mobile?280:416;
     target=new T.WebGLRenderTarget(w,h,{depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType),
       depthBuffer:true,stencilBuffer:false,generateMipmaps:false});
     target.texture.name='近窗 · 校园实景';target.depthTexture.name='近窗 · 景深'
    }
    // The shared city shader also draws the reflected street. Unbind the
    // sampler before drawing to it, even when its shader branch is inactive.
    uniforms.glassView.value=uniforms.glassDepth.value=null;scatter.value=0;fine.value=0;
    sky.position.copy(mirror.position);
    renderer.setRenderTarget(target);
    if(allocating){
     const gl=renderer.getContext();
     if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)
       throw Error('Incomplete window reflection buffer')
    }
    // The two directional shadows use fixed light cameras. A pending update
    // is shared with the main draw, never force a new pass for this camera.
    renderer.render(scene,mirror);
    uniforms.glassClip.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
    uniforms.glassPlane.value.set(n.x,0,n.z,-n.dot(origin));
    uniforms.glassRange.value=tolerance;
    uniforms.glassView.value=target.texture;uniforms.glassDepth.value=target.depthTexture;
    previousEye.copy(cam.position);lastLight=light;lastTime=now;
    cached={surface,left:left-padX*.76,right:right+padX*.76,low:low-padY*.76,high:high+padY*.76}
   }catch(error){
    broken=true;release();console.warn('近窗已切回街景估算',error)
   }finally{
    renderer.setRenderTarget(before,face,level);
    sky.position.copy(savedSky);sky.updateMatrixWorld(true);
    scatter.value=ambient;fine.value=detail
   }
  }
  uniforms.glassMotion.value=refresh?0:delta;
  if(!broken)uniforms.glassGain.value=gain
 }
 return {supported,uniforms,update,release}
}
