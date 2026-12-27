// Controls for reusing the daylight renderer. All gains are dimensionless.
// Setting a gain to zero removes that contribution without a model rebuild.
const campusFinish=Object.freeze({
 relief:1, highlights:1, shelter:1, bounce:1,
 softShadows:true, contact:1, halation:1, contrast:1
});

// The historical models use their own mask table. The general campus uses
// mask 2.x for cut stone, 5/9 for brick, 8 for tile and 17 for metalwork.
function applyCampusFinish(T,s,historic,studio){
 const rich=studio.enabled;
 if(rich){
  Object.assign(s.uniforms,studio.uniforms);
  s.fragmentShader=studioField+studioSamples+"\n"+s.fragmentShader
 }
 const cfg=campusFinish;
 s.uniforms.finishGain={value:new T.Vector4(cfg.relief,cfg.highlights,cfg.shelter,cfg.bounce)};
 // Keep the existing forward path, shadow cascades and vertex colours. Only
 // the specular lobe is replaced. Use GGX with joint Smith visibility for
 // roughness in [0,1]. Values above 1 are legacy Phong exponents.
 const lighting=`
 uniform vec4 finishGain;
 vec3 surfaceBRDF(vec3 L,vec3 V,vec3 N,vec3 f0,float rough){
  if(rough>1.)return BRDF_BlinnPhong(L,V,N,f0,rough);
  vec3 H=normalize(V+L);
  float nl=max(dot(N,L),.001),nv=max(dot(N,V),.05);
  float nh=saturate(dot(N,H)),vh=saturate(dot(V,H));
  float a=rough*rough,a2=a*a;
  float d=1.-nh*nh*(1.-a2);
  float visibility=.5/(nl*sqrt(a2+nv*nv*(1.-a2))+nv*sqrt(a2+nl*nl*(1.-a2)));
  vec3 F=mix(f0,vec3(.84),pow(1.-vh,5.));
  return F*(a2*.31831*visibility/(d*d));
 }
 // Signed distances to a joint, measured in metres. A linearly filtered
 // strip narrower than a pixel retains its coverage at grazing angles.
 float jointCover(float distToLine,float halfWidth,float pixel){
  float r=max(.0005,.56*pixel);
  return clamp((halfWidth+r-distToLine)/(2.*r),0.,min(1.,halfWidth/r));
 }
 vec2 jointSlope(vec2 cell,vec2 size,vec2 pixel,float width){
  vec2 d=(fract(cell+.5)-.5)*size;
  vec2 r=vec2(width)+.6*pixel;
  vec2 slope=d/r;
  return slope*exp(-slope*slope)*min(vec2(1.),vec2(width)/r);
 }
 `+T.ShaderChunk.lights_phong_pars_fragment.replace('BRDF_BlinnPhong(', 'surfaceBRDF(');

 const historicSurface=`
  if(kind<.5){
   slope=tex.bg*.11;
  }else if(kind<1.5){
   vec3 brick=texture2D(stone,panel).rgb;
   float v=dot(brick,vec3(.31,.55,.14));
   slope=tex.bg*.138;
   rough=clamp(.84-v*.25,.62,.88);
  }else if(kind<2.5){
   f0=vec3(.098,.080,.046);rough=.415;
   slope=tex.gb*.044;
  }else slope=tex.bg*.087;
 `;
 const commonSurface=`
  if(kind>16.5){
   float brush=texture2D(noiseMap,coord*vec2(.044,.91)).b-.5;
   float grain=.22*brush+.065*tex.g;
   diffuseColor.rgb*=1.+grain;
   f0=vec3(.056)+diffuseColor.rgb*.217;
   rough=.366+grain*.49;
   slope=vec2(tex.g*.015,brush*.084);
   sheen=.37;
  }else if((kind>4.5&&kind<5.5)||(kind>8.5&&kind<9.5)){
   // Stagger after measuring the derivatives so horizontal mortar does
   // not vanish where the row changes. Mortar sits behind both arrises.
   vec2 size=kind<5.5?vec2(.269,.086):vec2(.296,.105);
   vec2 grid=coord/size;
   grid.x+=mod(floor(grid.y),2.)*.5;
   vec2 d=abs(fract(grid+.5)-.5)*size;
   float joint=max(jointCover(d.y,.0041,pixel.y),jointCover(d.x,.0045,pixel.x));
   float variation=texture2D(noiseMap,(floor(grid)+.5)/512.).g-.5;
   vec3 grout=kind<5.5?vec3(.32,.249,.194):vec3(.292,.269,.234);
   diffuseColor.rgb=mix(diffuseColor.rgb,grout*(.84+.22*tex.g),joint*.86);
   diffuseColor.rgb*=1.-.16*joint;
   slope=tex.gb*.155-.62*jointSlope(grid,size,pixel,.0072);
   rough=clamp(.771+.16*variation+.1*joint,.64,.93);
   f0=vec3(.021);sheen=.063;
  }else if(kind>7.5&&kind<8.5){
   vec2 size=vec2(1./8.2,1./4.1);
   slope=tex.gb*.064-.44*jointSlope(coord/size,size,pixel,.004);
   rough=wp.y<9.4?.49:.76;
  }else if(kind>1.5&&kind<2.5){
   bool tread=kind>2.15&&kind<2.25;
   float edge=tread?smoothstep(.73,.984,panel.y):0.;
   vec2 grit=texture2D(aggregate,coord*(kind>2.05?.592:.747)).rg-.5;
   float polish=.21*edge+.072*tex.r-.093*grit.y;
   f0=vec3(.035,.034,.032);
   rough=(kind<2.05?.79:kind<2.25?.575:.714)-polish;
   sheen=(kind<2.05?.142:.206)+edge*.13;
   slope=grit*(.231-.145*edge)+tex.gb*.065;
   if(kind<2.05){
    vec2 size=vec2(.84,.54),uv=coord/size;
    uv.x+=.5*mod(floor(uv.y),2.);
    slope-=.40*jointSlope(uv,size,pixel,.009);
   }
   if(tread&&panel.y>.97){
    // Smooth the normals of the 16 mm rounded nose, never the riser.
    float theta=clamp((panel.y-.97)/.03,0.,1.)*1.5707963;
    vec3 rounded=vec3(.0347*sin(theta),cos(theta),.9994*sin(theta));
    if(normW.y>=0.&&normW.z>0.)normal=mix(normal,mat3(viewMatrix)*rounded,closeUp);
   }
  }else if(kind>3.5&&kind<4.5){
   vec4 chip=texture2D(aggregate,coord*.141);
   vec4 tar=texture2D(aggregate,mat2(.052,-.041,.041,.052)*coord);
   float seal=tar.a*smoothstep(.22,.55,low+.5);
   float mineral=smoothstep(.63,.979,chip.r);
   rough=.807-.17*seal-.16*mineral+.051*tex.r;
   f0=vec3(.022+.016*mineral);
   slope=(chip.rg-.5)*.322+(tar.gr-.5)*.188;
   sheen=.135+.16*seal;
  }else if((kind>5.5&&kind<7.5)||abs(kind-10.)<.5||abs(kind-14.)<.5){
   // Reflected streets and virtual rooms are composited separately.
   rough=.316;f0=vec3(.037);sheen=0.;
  }else if(kind<.5){
   slope=tex.bg*.098+vec2(high,tex.r)*.062;
  }else if(abs(kind-16.)<.5){
   slope=vec2(.092,.024)*tex.gb;rough=.615;
  }else {
   f0=vec3(.013);rough=.92;sheen=0.;
  }
 `;
 const normals=`
 float closeUp=scatter*(1.-smoothstep(29.,91.,dist));
 vec2 pixel=fwidth(coord);
 vec3 f0=vec3(.028);
 float rough=.785,sheen=.097;
 if(closeUp>0.){
  vec3 baseTint=diffuseColor.rgb;
  vec2 slope=vec2(0.);
  ${historic?historicSurface:commonSurface}
  ${rich?studioSurfaces(historic):''}
  diffuseColor.rgb=mix(baseTint,diffuseColor.rgb,closeUp);
  vec3 perturb=an.y>.65?vec3(slope.x,0.,slope.y):an.z>an.x?vec3(slope,0.):vec3(0.,slope.y,slope.x);
  normal=normalize(normal+mat3(viewMatrix)*perturb*closeUp*finishGain.x);
  rough=clamp(rough,.303,.96);
 }
 `;
 const ambient=`
 if(closeUp>0.){
  // Soft, metre-scale sky visibility from the existing campus atlas.
  // Sample out from a facade so a wall does not occlude its own front.
  float shelter=0.;
  ${historic?'':`
  vec2 loc=(wp.xz+normW.xz*2.44+vec2(940.,910.))/vec2(1900.,2350.);
  vec2 dx=vec2(.00148,.00058),dz=vec2(-.00072,.00120);
  vec4 ring=(texture2D(surroundings,loc+dx)+texture2D(surroundings,loc-dx)+
             texture2D(surroundings,loc+dz)+texture2D(surroundings,loc-dz))*.25;
  float roof=smoothstep(1.,14.,ring.r*127.5-wp.y);
  float cover=smoothstep(.5,9.,ring.a*127.5-wp.y);
  shelter=(.31*roof+.195*cover)*(1.-.61*an.y*step(.5,wp.y));
  `}
  float base=1.-smoothstep(.20,1.38,wp.y);
  float vertical=1.-an.y;
  float skyVis=1.-min(.67,finishGain.z*(shelter+.19*base*vertical));
  vec3 unoccluded=reflectedLight.indirectDiffuse;
  reflectedLight.indirectDiffuse*=mix(1.,skyVis,closeUp);
  // Warm stone bounce under lintels. Daylight and dusk have distinct
  // colour temperatures, and the bounce dies off above the first floor.
  float lowWall=(.41*vertical+.82*max(0.,-normW.y))*(1.-smoothstep(1.4,8.7,wp.y));
  vec3 tint=mix(vec3(.141,.101,.059),vec3(.149,.065,.029),dusk);
  reflectedLight.indirectDiffuse+=diffuseColor.rgb*lowWall*tint*skyVis*closeUp*finishGain.w;
  ${rich?`
  float blendSite=closeUp*studioLive;
  if(blendSite>.0){
   vec4 incoming=siteLight(wp,normW,dusk,blendSite);
   // Replace the analytic wall bounce inside each volume. Contact with
   // the pavement and indirect light respond independently of sun CSM.
   float openness=mix(1.,incoming.a,finishGain.z)*(1.-.105*base*vertical);
   vec3 localLight=unoccluded*openness+diffuseColor.rgb*incoming.rgb*finishGain.w;
   reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse,localLight,blendSite);
   skyVis=mix(skyVis,openness,blendSite);
  }`:''}
  vec3 r=reflect(normalize(wp-cameraPosition),normW);
  vec3 sky=mix(vec3(.394,.566,.783),vec3(.738,.427,.29),dusk);
  float facing=max(0.,dot(r,lightDir));
  vec3 env=mix(vec3(.108,.093,.067),sky,smoothstep(-.16,.37,r.y+.21*rough));
  env+=vec3(.44,.296,.163)*pow(facing,9.)*(1.-rough);
  reflectedLight.indirectSpecular+=env*(f0+vec3(.64*fres*(1.-rough)))*sheen*closeUp*skyVis*finishGain.y;
 }
 `;
 s.fragmentShader=s.fragmentShader
  .replace('#include <lights_phong_pars_fragment>',lighting)
  .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+normals)
  .replace('#include <lights_phong_fragment>',`#include <lights_phong_fragment>
   if(closeUp>0.){
    material.specularColor=mix(material.specularColor,f0,closeUp);
    material.specularShininess=mix(.64,rough,closeUp);
    material.specularStrength*=finishGain.y;
   }`)
  .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+ambient)
}
