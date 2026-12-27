// Both the outdoor camera and the reflected view across the plaza integrate
// the same height profile. In the mirror the ray starts at the water surface.
const outdoorAir=`
 float airColumn(float range,float slopeY,float height){
  float slope=clamp(range*slopeY*.055,-1.5,16.);
  float fraction=abs(slope)<.01?1.-.5*slope:(1.-exp(-slope))/slope;
  return max(range-5.,0.)*fraction*exp(-.055*max(0.,height));
 }
 vec4 silverAir(float elevation,float sunward){
  float phase=pow(sunward,9.);
  float up=smoothstep(-.04,.72,elevation);
  vec3 vapor=mix(vec3(.321,.505,.541),vec3(.593,.849,.853),up);
  vapor+=vec3(.434,.505,.482)*(.46*phase+.63*pow(sunward,3.));
  return vec4(vapor,.00528*(.77+up*.73+.671*phase));
 }
 float silverAttenuation(float range,float column,float density){
  return 1.-exp(-density*max(.44*range+.56*column-4.,0.));
 }
`;

function createOptics(T,renderer){
 const gl=renderer.getContext(),size=new T.Vector2();
 const direct=(scene,camera)=>renderer.render(scene,camera);
 if(!renderer.capabilities.isWebGL2||!renderer.extensions.has('EXT_color_buffer_float'))return direct;
 // Require MSAA for both attachments so fine foliage and lettering keep
 // the coverage of the original antialiased canvas.
 const supported=fmt=>Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER,fmt,gl.SAMPLES)||[]);
 const depthSamples=supported(gl.DEPTH_COMPONENT24);
 const samples=Math.max(0,...supported(gl.RGBA16F).filter(n=>n<=4&&depthSamples.includes(n)));
 if(samples<2)return direct;
 const target=new T.WebGLRenderTarget(1,1,{
  type:T.HalfFloatType,samples,
  depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),
  minFilter:T.LinearFilter,magFilter:T.LinearFilter
 });
 // Extract light before applying the display curve. Average 4x4 source
 // pixels and feather the bright pass rather than blurring the final image.
 const cfg=campusFinish;
 const glow=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false});
 const uniforms={
  radiance:{value:target.texture},depthMap:{value:target.depthTexture},
  bright:{value:glow.texture},spread:{value:new T.Vector2()},
  silver:{value:0},eyeBasis:{value:new T.Matrix3()},fieldOfView:{value:new T.Vector3()},solar:{value:new T.Vector3()},
  grade:{value:new T.Vector3(cfg.contact,cfg.halation,cfg.contrast)},
  proj:{value:new T.Vector4()},texel:{value:new T.Vector2()},evening:{value:0}
 };
 const vertexShader=`varying vec2 vUv;
  void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
 const extract=new T.ShaderMaterial({
  uniforms:{radiance:uniforms.radiance,texel:uniforms.texel},depthTest:false,depthWrite:false,
  vertexShader,fragmentShader:`
  varying vec2 vUv;
  uniform sampler2D radiance;
  uniform vec2 texel;
  vec3 excess(vec2 offset){
   vec3 c=texture2D(radiance,vUv+offset).rgb;
   float peak=dot(c,vec3(.31,.58,.11));
   return min(c,vec3(5.))*(max(0.,peak-.54)/max(.55,peak))*smoothstep(.54,1.,peak);
  }
  void main(){
   vec2 d=vec2(texel.x,-texel.y);
   gl_FragColor=vec4(.25*(excess(d)+excess(-d)+excess(texel)+excess(-texel)),1.);
  }`
 });
 const material=new T.ShaderMaterial({
  uniforms,depthTest:false,depthWrite:false,
  vertexShader,
  fragmentShader:`varying vec2 vUv;
   uniform sampler2D radiance,depthMap,bright;
   uniform vec4 proj;
   uniform vec3 grade;
   uniform vec2 texel,spread;
   uniform float evening,silver;
   uniform mat3 eyeBasis;
   uniform vec3 fieldOfView,solar;
   ${outdoorAir}
   // Integrate an exponential height profile along the eye ray. The near
   // foreground stays clear even when a distant face is looking into sun.
   vec3 aerialLight(vec3 c,float z){
    vec3 ray=eyeBasis*vec3((2.*vUv-1.)*fieldOfView.xy,-1.);
    float range=min(445.,z*length(ray));
    ray=normalize(ray);
    float column=airColumn(range,ray.y,fieldOfView.z);
    float sunward=max(0.,dot(solar,ray));
    float phase=pow(sunward,9.);
    vec3 air=mix(vec3(.419,.604,.709),vec3(.305,.428,.511),evening);
    air+=mix(vec3(.451,.409,.319),vec3(.786,.36,.112),evening)*phase;
    float atten=1.-exp(-.00091*column*(1.+phase*.794));
    atten*=1.-smoothstep(436.,610.,z);
    if(silver>.5){
     // Preserve small pools of warm light against cool diffuse illumination.
     float glow=smoothstep(.23,.63,c.r)*smoothstep(.152,.434,c.r-c.b);
     float grey=dot(c,vec3(.236,.668,.096));
     vec3 muted=mix(c,vec3(grey),.613)*vec3(.796,1.034,1.133);
     c=mix(muted,c,glow);
     vec4 fog=silverAir(ray.y,sunward);
     atten=silverAttenuation(range,column,fog.a);
     // Sky has no depth. Its own clouds and aureole already scatter light.
     atten*=1.-smoothstep(516.,607.,z);
     air=fog.rgb;
    }
    return mix(c,air,atten);
   }
   float rangeAt(vec2 uv){
    float z=texture2D(depthMap,uv).r*2.-1.;
    return proj.w>.5 ? proj.y/(z+proj.x) : (proj.y-z)/proj.x;
   }
   // Limit isolated HDR spikes at subpixel glancing edges. Continuous
   // rails and mullions have support along at least one of the four axes.
   float radianceAt(vec2 offset){
    return dot(texture2D(radiance,vUv+offset).rgb,vec3(.2126,.7152,.0722));
   }
   vec3 settleGlints(vec3 c,float z){
    float l=dot(c,vec3(.2126,.7152,.0722));
    if(l<.16||z<2.||z>235.)return c;
    vec2 dx=vec2(texel.x,0.),dy=vec2(0.,texel.y);
    float h=radianceAt(dx)+radianceAt(-dx);
    float v=radianceAt(dy)+radianceAt(-dy);
    float support=.5*max(h,v);
    if(l-support<.073)return c;
    float d0=radianceAt(dx+dy)+radianceAt(-dx-dy);
    float d1=radianceAt(dx-dy)+radianceAt(-dx+dy);
    support=max(support,.5*max(d0,d1));
    float excess=max(l-support,0.);
    float amount=smoothstep(.073,.279,excess)*smoothstep(.235,.63,excess/l);
    amount*=smoothstep(.16,.27,l)*smoothstep(2.,4.,z)*(1.-smoothstep(154.,235.,z));
    return c*(1.-amount*min(.27,.34*excess/l));
   }
   // Compare opposite horizons at the same physical radius. A flat slope
   // cancels itself. Reject pairs separated by a large depth discontinuity.
   float horizon(vec2 delta,float z,float r){
    vec2 h=z-vec2(rangeAt(vUv+delta),rangeAt(vUv-delta));
    float separation=max(abs(h.x),abs(h.y));
    vec2 rise=h*inversesqrt(vec2(r*r)+h*h);
    return max(0.,rise.x+rise.y-.077)*(1.-smoothstep(.35+r,1.05+2.*r,separation));
   }
   vec3 scatterLight(){
    vec3 energy=texture2D(bright,vUv).rgb*.16;
    vec2 offset=vec2(.956,.295);
    for(int i=0;i<6;i++){
     energy+=texture2D(bright,vUv+offset*spread).rgb*.098;
     energy+=texture2D(bright,vUv+mat2(2.,1.15,-1.15,2.)*offset*spread).rgb*.042;
     offset=mat2(.5,.866025,-.866025,.5)*offset;
    }
    return energy;
   }
   void main(){
    vec3 c=texture2D(radiance,vUv).rgb;
    float z=rangeAt(vUv);
    if(proj.w>.5)c=settleGlints(c,z);
    float metres=proj.z*mix(1.,z,proj.w);
    float amount=0.;
    if(metres<.62&&grade.x>0.){
     float radius=clamp(.78/metres,3.,32.);
     vec2 dir=vec2(.980785,.19509);
     for(int i=0;i<4;i++){
      float stepPx=max(1.55,radius*.235);
      amount+=horizon(dir*texel*stepPx,z,metres*stepPx);
      vec2 outer=mat2(.92388,.38268,-.38268,.92388)*dir;
      amount+=horizon(outer*texel*radius,z,metres*radius)*.69;
      dir=mat2(.707107,.707107,-.707107,.707107)*dir;
     }
     amount=min(.52,amount*.127*grade.x)*(1.-smoothstep(.19,.62,metres));
    }
    c*=1.-amount;
    if(proj.w>.5){
     c=aerialLight(c,z);
     if(grade.y>0.)c+=scatterLight()*grade.y*mix(.191,.266,evening);
     // Vary contrast by luminance, not independently in RGB. Keep cool
     // sky fill in the shade and let the brightest sunlit edges lose chroma.
     float lum=dot(c,vec3(.2126,.7152,.0722));
     float mid=smoothstep(.036,.498,lum);
     float shade=1.-smoothstep(.026,.253,lum);
     c*=mix(vec3(1.),vec3(.875,1.031,1.076),grade.z*shade);
     c*=1.+grade.z*(.161*mid-.091);
     if(silver>.5){
      vec2 centered=2.*vUv-1.;
      c*=1.-.104*dot(centered,centered);
      c+=vec3(.0029,.0054,.0067)*shade;
     }
     c+=grade.z*vec3(.0015,.0031,.0050)*(1.-smoothstep(.011,.134,lum));
    }
    float peak=max(c.r,max(c.g,c.b));
    float excess=max(0.,peak-.61);
    c*=mix(1.048,1.076,evening)*(.61+excess/(1.+2.96*excess))/max(.61,peak);
    float grey=dot(c,vec3(.2126,.7152,.0722));
    c=mix(c,vec3(grey),.68*smoothstep(1.06,3.4,peak));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`
 });
 const screen=new T.Scene(),plane=new T.Mesh(new T.PlaneGeometry(2,2),material);
 plane.frustumCulled=false;screen.add(plane);
 const eye=new T.OrthographicCamera(-1,1,1,-1,0,1);
 let enabled=true;
 return (scene,camera,quality,dusk,direction,mist)=>{
  if(!enabled||quality==='low'){
   if(target.width>1){target.setSize(1,1);glow.setSize(1,1)}
   return direct(scene,camera)
  }
  renderer.getDrawingBufferSize(size);
  const m=camera.projectionMatrix.elements;
  uniforms.texel.value.set(1/size.x,1/size.y);
  uniforms.proj.value.set(m[10],m[14],2/(size.y*m[5]),camera.isPerspectiveCamera?1:0);
  uniforms.evening.value=+dusk;uniforms.silver.value=+mist;
  const resized=target.width!==size.x||target.height!==size.y;
  target.setSize(size.x,size.y);
  renderer.setRenderTarget(target);
  if(resized&&gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){
   enabled=false;renderer.setRenderTarget(null);target.dispose();glow.dispose();
   return direct(scene,camera)
  }
  renderer.render(scene,camera);
  uniforms.eyeBasis.value.setFromMatrix4(camera.matrixWorld);
  uniforms.fieldOfView.value.set(1/m[0],1/m[5],camera.position.y);
  uniforms.solar.value.copy(direction);
  if(camera.isPerspectiveCamera&&cfg.halation>0){
   glow.setSize(Math.ceil(size.x/4),Math.ceil(size.y/4));
   uniforms.spread.value.copy(uniforms.texel.value).multiplyScalar(Math.max(4.8,size.y*.0069));
   plane.material=extract;renderer.setRenderTarget(glow);renderer.render(screen,eye);
   plane.material=material
  }
  renderer.setRenderTarget(null);renderer.render(screen,eye)
 }
}
