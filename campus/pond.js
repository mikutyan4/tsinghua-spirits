// The recessed river and raised plaza pool are far enough apart to share one
// reflection target. Only the surface in the current view can request a pass.
function createPond(T,scene,d,plaza){
 const level=-.92,positions=[],cells=[];
 for(const m of scene.children){
  const g=m.geometry,a=g?.attributes,mask=a?.mask,p=a?.position,idx=g?.index;
  if(!m.isMesh||m.castShadow||!mask||!idx||!p||!mask.isInterleavedBufferAttribute)continue;
  for(let i=0;i<idx.count;i+=3){
   const j=idx.getX(i);
   if(mask.getX(j)!==13)continue;
   const box=new T.Box3();
   for(let l=0;l<3;l++){
    const n=idx.getX(i+l),x=p.getX(n),z=p.getZ(n);positions.push(x,level,z);box.expandByPoint(new T.Vector3(x,level,z))
   }
   cells.push(box.expandByScalar(.05))
  }
 }
 if(!positions.length)throw Error('水面边界缺失');
 const flow=new T.DataTexture(new Uint8Array(d.flow),2048,2560,T.RGBAFormat);
 flow.magFilter=flow.minFilter=T.LinearFilter;flow.needsUpdate=true;
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.computeBoundingSphere();
 const view=new T.PerspectiveCamera(), vp=new T.Matrix4(),frustum=new T.Frustum();
 const clip=new T.Plane(),clip4=new T.Vector4(),q=new T.Vector4();
 const V=T.Vector3, F=new V(), U=new V(), Y=new V(0,1,0);
 const mat=new T.ShaderMaterial({
   side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,
   uniforms:{tm:{value:0},sunVec:{value:new V()},flowMap:{value:flow},poolMap:{value:null},poolVP:{value:new T.Matrix4()},late:{value:0},weight:{value:1}},
   vertexShader:`
    uniform mat4 poolVP;
    varying vec3 place;
    varying vec4 imagePt;
    void main(){
      place=position;
      imagePt=poolVP*vec4(position,1.);
      gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
    }`,
   fragmentShader:`
    varying vec3 place;
    varying vec4 imagePt;
    uniform sampler2D poolMap;
    uniform float late,weight,tm;uniform vec3 sunVec;uniform sampler2D flowMap;
    float hashP(vec2 p){
      vec3 a=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
      a+=dot(a,a.yzx+19.19);
      return fract((a.x+a.y)*a.z);
    }
    float noiseP(vec2 p){
      vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(hashP(i),hashP(i+vec2(1.,0.)),f.x),
                 mix(hashP(i+vec2(0.,1.)),hashP(i+vec2(1.)),f.x),f.y)-.5;
    }

    vec3 waves(vec2 p, vec2 current, float age) {
      vec2 t=p-current*(age-0.5)*2.1;
      float a=noiseP(t*vec2(1.13,3.7)+vec2(.071,-.167)*tm);
      float b=noiseP(t*vec2(3.97,9.1)+vec2(-.22,-.47)*tm+.65*a);
      float c=noiseP(t*vec2(8.2,3.2)+vec2(.361,-.26)*tm-.9*b);
      return vec3(a,b,c);
    }
    void main(){
      vec3 V=cameraPosition-place;
      float d=length(V);V=normalize(V);
      vec2 p=place.xz;
      vec4 water=texture2D(flowMap,(p+vec2(940.,910.))/vec2(1900.,2350.));
      vec2 current=2.*water.rg-1.;
      float speed=length(current);
      float depth=smoothstep(0.,.78,water.b);
      float bank=1.-smoothstep(0.,.205,water.b);
      // The sheltered ring pond at Jinchunyuan is calmer than the channels.
      // Fall off outside the island so the current in the river stays visible.
      vec2 basin=(p-vec2(-541.,366.))/vec2(113.,88.);
      float still=1.-smoothstep(.82,1.22,dot(basin,basin));
      float age=fract(tm/5.);
      vec3 wr=mix(waves(p,current,age),waves(p,current,fract(age+.5)),abs(2.*age-1.));
      float w=noiseP(p*.63+vec2(.042,.07)*tm);
      vec2 tilt=vec2(wr.z*.63+wr.x*.46+.34*w,wr.x+wr.y*.66+.26*w);
      tilt*=(.094+.084*speed)*(1.-.57*still);
      vec3 N=normalize(vec3(tilt.x,1.,tilt.y));
      float graze=1.-clamp(dot(N,V),.0,1.);
      float fres=.123+.82*pow(graze,3.25-.91*still*weight);
      vec2 uv=imagePt.xy/max(.01,imagePt.w)*.5+.5;
      uv+=vec2(tilt.x*.116,tilt.y*.196)*(1.-smoothstep(30.,123.,d));
      float valid=smoothstep(0.,.035,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)))*step(.01,imagePt.w);
      vec3 refl=texture2D(poolMap,clamp(uv,.001,.999)).rgb;
      vec3 body=mix(vec3(.079,.165,.116),vec3(.018,.094,.081),depth);
      body=mix(body,mix(vec3(.095,.156,.077),vec3(.027,.079,.043),depth),still);
      body*=1.+w*.31+wr.x*.22+wr.z*.09;
      body=mix(body,body*vec3(1.27,.73,.62),late);
      vec3 sky=mix(vec3(.26,.45,.576),vec3(.49,.29,.18),late);
      vec3 environment=mix(sky*(.75+w*.39+tilt.x),refl*vec3(.87,.958,.926),valid*weight*(1.-smoothstep(74.,189.,d)));
      vec3 C=mix(body,environment,fres);
      float shine=max(0.,dot(N,normalize(V+sunVec)));
      C+=mix(vec3(1.,.92,.72),vec3(1.,.64,.24),late)*(1.3*pow(shine,740.)+.17*pow(shine,86.));
      float thread=smoothstep(.27,.42,wr.y*.48+wr.x*.66);
      C+=vec3(.087,.094,.079)*thread*(.12+speed+bank*.27);
      C*=1.-bank*.41;
      C=mix(C,mix(vec3(.63,.74,.78),vec3(.85,.60,.4),late),smoothstep(68.,355.,d)*.71*(1.-step(95.,cameraPosition.y)));
      gl_FragColor=vec4(max(C,vec3(.001)),mix(.65,.955,depth)+.04*graze);
      #include <colorspace_fragment>
    }`
 });
 const surface=new T.Mesh(g,mat);surface.name='万泉河 · 荷塘水面';surface.renderOrder=3;scene.add(surface);
 let target=null,broken=false,last=-1e6,lastLight=null,eyePos=new V(),lastF=new V(),lastZoom=0;
 let lastMist=false,lastMain=false;
 function update(renderer,cam,x,z,walking,quality,dusk,sunDir,mist=false){
  surface.visible=true;
  const now=performance.now();
  plaza.update(x,z,walking,now*.001,dusk);
  plaza.uniforms.sunVec.value.copy(sunDir);
  const main=walking&&plaza.bounds.distanceToPoint(cam.position)<87;
  const level=main?plaza.level:-.92,low=quality==='low',animate=!main||plaza.motion;
  const un=main?plaza.uniforms:mat.uniforms;
  plaza.uniforms.mirrorMist.value=0;
  mat.uniforms.weight.value=0;
  mat.uniforms.tm.value=now*.001;mat.uniforms.sunVec.value.copy(sunDir);mat.uniforms.late.value=+dusk;
  if(!walking||!cam?.isPerspectiveCamera||cam.position.y<level+.04)return false;
  vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
  frustum.setFromProjectionMatrix(vp);
  let distance=88;
  for(const b of main?[plaza.bounds]:cells){
    if(b.min.x>x+distance||b.max.x<x-distance||b.min.z>z+distance||b.max.z<z-distance)continue;
    const near=b.distanceToPoint(cam.position);if(near<distance&&frustum.intersectsBox(b))distance=near
  }
  if(distance>=87)return false;
  if(broken||(low&&(!main||distance>45))||!renderer?.getRenderTarget||!renderer.setRenderTarget)return animate;
  cam.getWorldDirection(F);
  un.weight.value=1-T.MathUtils.smoothstep(distance,low?24:55,low?45:86);
  const shifted=eyePos.distanceToSquared(cam.position),alignment=lastF.dot(F);
  const width=low?384:768,height=Math.round(width/T.MathUtils.clamp(cam.aspect,.8,2));
  // Reflected fog uses actual depth only on the high quality plaza path.
  // Always refresh a stationary mirror when the atmosphere changes.
  const depth=!!(main&&mist&&!low&&renderer.capabilities?.isWebGL2);
  const refresh=!target||lastLight!==dusk||lastMist!==mist||lastMain!==main||
   target.width!==width||target.height!==height||lastZoom!==cam.fov||
   shifted>(low?3:.48)||alignment<(low?.994:.9985)||((shifted>.00004||alignment<.9999999)&&now-last>(low?165:56));
  if(refresh){
   const before=renderer.getRenderTarget(),spraying=plaza.jets.visible;
   try{
    if(target&&Boolean(target.depthTexture)!==depth){
      target.dispose();target=null;
      mat.uniforms.poolMap.value=plaza.uniforms.poolMap.value=plaza.uniforms.poolDepth.value=null
    }
    if(!target){
      target=new T.WebGLRenderTarget(width,height,{depthBuffer:true,stencilBuffer:false,generateMipmaps:false,
        depthTexture:depth?new T.DepthTexture(width,height,T.UnsignedIntType):null});
      target.texture.name='校园水面 · 共用反照';
      target.texture.generateMipmaps=false;
    }else if(target.width!==width||target.height!==height)target.setSize(width,height);
    // Reflect the view, keeping the horizontal axis. Use an oblique near
    // plane on the water, so terrain below the pond cannot block the view.
    view.position.copy(cam.position);view.position.y=2*level-cam.position.y;
    U.set(0,1,0).applyQuaternion(cam.quaternion);
    view.up.set(-U.x,U.y,-U.z);
    view.lookAt(view.position.x+F.x,view.position.y-F.y,view.position.z+F.z);
    view.updateMatrixWorld(true);
    view.near=cam.near;view.far=cam.far;
    view.projectionMatrix.copy(cam.projectionMatrix);
    clip.set(Y,-level-.005).applyMatrix4(view.matrixWorldInverse);
    clip4.set(clip.normal.x,clip.normal.y,clip.normal.z,clip.constant);
    const p=view.projectionMatrix.elements;
    q.set((Math.sign(clip4.x)+p[8])/p[0],(Math.sign(clip4.y)+p[9])/p[5],-1,(1+p[10])/p[14]);
    const delta=clip4.dot(q);
    if(!(delta>.0001)){un.weight.value=0;lastLight=null;return animate}
    clip4.multiplyScalar(2/delta);
    p[2]=clip4.x;p[6]=clip4.y;p[10]=clip4.z+1;p[14]=clip4.w;
    view.projectionMatrixInverse.copy(view.projectionMatrix).invert();
    un.poolVP.value.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse);
    // surface is hidden for this entire pass to prevent sampling its own target.
    surface.visible=plaza.water.visible=plaza.jets.visible=false;
    renderer.setRenderTarget(target);renderer.render(scene,view);
    un.poolMap.value=target.texture;un.late.value=dusk?1:0;
    if(depth){
     un.poolDepth.value=target.depthTexture;
     un.poolSize.value.set(width,height);
     un.mirrorInverse.value.copy(view.projectionMatrixInverse)
    }
    last=now;lastLight=dusk;lastMist=mist;lastMain=main;
    lastZoom=cam.fov;eyePos.copy(cam.position);lastF.copy(F);
   }catch(err){
    broken=true;un.poolMap.value=null;
    console.warn('已切换为普通水面',err);
   }finally{renderer.setRenderTarget(before);surface.visible=plaza.water.visible=true;plaza.jets.visible=spraying}
  }
  if(broken)un.weight.value=0;
  else if(depth)un.mirrorMist.value=1;
  return animate;
 }
 return {update};
}
