// Two stabilized orthographic projections of one sun. Three r160 supplies
// both depth textures; every lit outdoor material uses the same split, even
// in the mirror camera. The second light contributes no additional energy.
function createSunlight(T,scene,sun,renderer){
 const far=new T.DirectionalLight(0xffffff,0),cache=far.shadow;
 far.castShadow=true;far.visible=false;cache.autoUpdate=false;
 scene.add(far,far.target);
 let lastX=Infinity,lastZ=Infinity,evening;
 const right=new T.Vector3(),up=new T.Vector3();
 const source=T.ShaderChunk.lights_fragment_begin;
 const begin=source.indexOf('#if ( NUM_DIR_LIGHTS > 0 )'),end=source.indexOf('#if ( NUM_RECT_AREA_LIGHTS',begin);
 const enabled=begin>=0&&end>begin&&renderer.capabilities.maxTextureSize>=3072&&renderer.capabilities.maxTextures>=12;
 // Five blocker probes distinguish a shadow just below a ledge from a
 // shadow cast by a high branch. The local camera spans 112 m in XY and
 // 629 m in depth. Use a stable disk in light space, never screen noise.
 const penumbra=campusFinish.softShadows?`
   #ifdef CAMPUS_BREEZE
   if(dist<44.&&dot(normW,lightDir)>.13){
    vec2 pixelSun=1./tight.shadowMapSize;
    vec3 centerSun=localCoord.xyz;
    centerSun.z+=tight.shadowBias;
    vec2 block=vec2(0.);
    vec2 search=vec2(1.72,.72);
    for(int t=0;t<5;t++){
     vec2 offset=t==4?vec2(0.):search;
     float m=(centerSun.z-unpackRGBAToDepth(texture2D(directionalShadowMap[0],centerSun.xy+pixelSun*offset)))*629.;
     block+=vec2(clamp(m,0.,29.),1.)*smoothstep(.74,2.5,m);
     search=vec2(-search.y,search.x);
    }
    if(block.x>4.*max(.01,block.y)){
     float gap=block.x/max(.01,block.y);
     // Project each tap back onto the receiver plane. This prevents the
     // low, evening sun from creating false shadows on the pavement.
     vec3 right=normalize(vec3(lightDir.z,0.,-lightDir.x));
     vec2 plane=vec2(dot(normW,right),dot(normW,cross(lightDir,right)));
     plane*=112./(629.*dot(normW,lightDir));
     float radius=clamp(.0054*gap, .032,.153);
     float lit=0.;
     vec2 spin=vec2(.935,.354);
     for(int t=0;t<13;t++){
      vec2 offset=spin*sqrt((float(t)+.5)/13.)*(radius/112.);
      lit+=texture2DCompare(directionalShadowMap[0],centerSun.xy+offset,centerSun.z+dot(offset,plane));
      spin=mat2(-.73737,.67549,-.67549,-.73737)*spin;
     }
     float blend=smoothstep(4.,14.,gap)*(1.-smoothstep(27.,44.,dist));
     localSun=mix(localSun,lit/13.,.77*blend*min(1.,block.y));
    }
   }
   #endif
 `:'';
 if(enabled)T.ShaderChunk.lights_fragment_begin=source.slice(0,begin)+`
 #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS == 2 && NUM_DIR_LIGHTS == 2 && defined( RE_Direct )
  getDirectionalLightInfo(directionalLights[0],directLight);
  if(directLight.visible && receiveShadow){
    vec4 localCoord=vDirectionalShadowCoord[0], wideCoord=vDirectionalShadowCoord[1];
    vec2 edge=abs(localCoord.xy-.5);
    float split=smoothstep(.363,.485,max(edge.x,edge.y));
    float localSun=1.,wideSun=1.;
    if(split<1.){
      DirectionalLightShadow tight=directionalLightShadows[0];
      #ifdef CAMPUS_BREEZE
       // Resolve moving dapple from a static map only under elevated leaf
       // clusters. The occluder's projected position selects the crown.
       if(wind.y>.0 && wp.y<.42 && dist<46. && an.y>.9){
         float dz=localCoord.z-unpackRGBAToDepth(texture2D(directionalShadowMap[0],localCoord.xy));
         float metres=dz*629.;
         if(metres>4. && metres<83.){
           vec2 occ=wp.xz+metres*lightDir.xz;
           vec2 tc=(occ+vec2(940.,910.))/vec2(1900.,2350.);
           vec2 crown=texture2D(surroundings,tc).ba*127.5;
           float ht=metres*lightDir.y;
           float cover=smoothstep(max(1.,crown.x-2.),max(4.,crown.x),ht)*(1.-smoothstep(.88,1.14,ht/max(crown.y,1.)));
           float phase=dot(occ,vec2(.206,.105))-wind.x*1.38;
           float gust=.73*sin(phase+.2*ht)+.38*sin(phase*.433+.76);
           float flicker=sin(phase*1.97-wind.x*.85+occ.y*1.2);
           vec2 bend=vec2(.036*gust+.015*flicker,.018*gust-.009*flicker);
           vec2 delta=(sunMatrix*vec4(bend.x,0.,bend.y,0.)).xy;
           localCoord.xy-=delta*wind.y*cover*(1.-smoothstep(25.,46.,dist));
         }
       }
      #endif
      localSun=getShadow(directionalShadowMap[0],tight.shadowMapSize,tight.shadowBias,tight.shadowRadius,localCoord);
      ${penumbra}
    }
    if(split>0.){
      DirectionalLightShadow broad=directionalLightShadows[1];
      vec2 boundary=abs(wideCoord.xy-.5);
      float fade=smoothstep(.39,.49,max(boundary.x,boundary.y));
      if(fade<1.)wideSun=mix(getShadow(directionalShadowMap[1],broad.shadowMapSize,broad.shadowBias,broad.shadowRadius,wideCoord),1.,fade);
    }
    directLight.color*=mix(localSun,wideSun,split);
  }
  RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
 #else
 `+source.slice(begin,end)+'\n#endif\n'+source.slice(end);
 function resize(sh,n){
  if(sh.mapSize.x===n)return;
  sh.mapSize.set(n,n);
  if(sh.map){sh.map.dispose();sh.map=null}
 }
 function align(target,dir,size,res){
  const step=2*size/res;
  right.set(dir.z,0,-dir.x).normalize();up.crossVectors(dir,right);
  for(const axis of [right,up]){
   const u=target.dot(axis);
   target.addScaledVector(axis,Math.round(u/step)*step-u)
  }
 }
 function place(x,z,dir,walking,high,dusk){
  const dual=enabled&&walking&&high;
  const n=Math.min(renderer.capabilities.maxTextureSize,dual?3072:high?4096:1536);
  resize(sun.shadow,n);
  if(!dual){
   far.visible=false;lastX=Infinity;
   if(cache.map){cache.map.dispose();cache.map=null}
   return high?88:36
  }
  far.visible=true;
  const near=56,span=196;
  align(sun.target.position,dir,near,n);
  // Keep a 38 m guard band. The outer map survives several near updates.
  if(dusk!==evening||Math.hypot(x-lastX,z-lastZ)>22){
   lastX=x;lastZ=z;evening=dusk;
   resize(cache,2560);
   far.target.position.set(x,0,z);
   align(far.target.position,dir,span,cache.mapSize.x);
   far.position.copy(far.target.position).addScaledVector(dir,420);
   const c=cache.camera;c.left=c.bottom=-span;c.right=c.top=span;c.near=1;c.far=850;c.updateProjectionMatrix();
   cache.bias=-.038/850;cache.normalBias=.068;cache.radius=1.6;cache.needsUpdate=true
  }
  return near
 }
 return {place}
}
