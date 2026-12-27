'use strict';
// The camera, reflections and photographs all see the same weather. The
// sky, streets and river keep their own materials, normal maps and depth.
// These four parameters are shared across shader variants and draw passes.
const WeatherFX=(()=>{
 const uniforms=`
 uniform vec4 wxSky;     // night, cloud cover, lightning, low sun
 uniform vec4 wxGround;  // wetness, snow, autumn, winter
 uniform vec3 wxHaze;
 uniform float wxTime;
 `;
 const skyCode=`
 if(wxSky.y>0.){
  float front=smoothstep(.1,.74,f*.72+wisp*.28);
  vec3 cloudTop=mix(wxHaze*.35,wxHaze*1.04,front);
  cloudTop+=vec3(.06,.072,.08)*rim*cloud;
  float order=smoothstep(.0,.48,h);
  vec3 grey=mix(wxHaze,cloudTop,order);
  grey+=vec3(.21,.16,.1)*pow(a,13.)*(1.-front);
  sky=mix(sky,grey,wxSky.y);
 }
 if(wxSky.w>0.){
  sky+=vec3(.221,.06,.02)*wxSky.w*pow(a,4.)*exp(-4.*h);
  sky=mix(sky,wxHaze,.36*wxSky.w*(1.-smoothstep(.0,.33,h)));
 }
 if(wxSky.x>0.){
  vec3 moon=normalize(vec3(.166,.308,-.91));
  float md=length(moon-R);
  vec3 dark=mix(wxHaze,vec3(.008,.018,.076),pow(smoothstep(.0,.78,h),.64));
  float cover=clamp(wxSky.y*.78+cloud*.72+.15*wisp,.0,1.);
  dark=mix(dark,vec3(.043,.067,.115),cover*sqrt(h));
  // A stereographic star chart prevents tiling seams on the horizon.
  vec2 chart=R.xz/(1.+h)*91.;
  vec2 id=floor(chart),sub=fract(chart);
  vec3 seed=fract(vec3(id.xyx)*vec3(.1731,.11369,.19787));
  seed+=dot(seed,seed.yzx+19.19);
  vec3 star=fract((seed.xxy+seed.yzz)*seed.zyx);
  float sparkle=1.-smoothstep(.007,.107,length(sub-(.19+.62*star.xy)));
  dark+=mix(vec3(.5,.74,1.),vec3(1.,.78,.54),star.x)*sparkle*step(.947,star.z)*
    (1.-cover)*smoothstep(.10,.46,h)*(.52+.20*cos(wxTime*.87+star.y*60.));
  vec3 pearl=vec3(.67,.826,1.);
  dark+=pearl*(1.-cover*.93)*(.054*exp(-md*5.)+.48*exp(-md*31.));
  vec2 detail=R.xz*4.5+R.y;
  dark+=pearl*(1.-smoothstep(.023,.025,md))*(1.08+texture2D(noiseMap,detail).r*.91)*(1.-cover);
  sky=mix(sky,dark,wxSky.x);
 }
 // A diffuse in-cloud glow, never a full-frame white flash.
 sky+=wxSky.z*vec3(.27,.37,.62)*(.19+f)*smoothstep(.0,.55,h)*
    max(.0,dot(R,normalize(vec3(-.68,.74,-.2))));
 `;
 // Ring centres are fixed in world coordinates. The close rings are shared
 // by the mirror-like paving and the moving surface of the river.
 const rings=`
 float wxRipple(vec2 p){
  vec2 id=floor(p);
  vec3 q=fract(vec3(id.xyx)*vec3(.137,.103,.117));
  q+=dot(q,q.yzx+13.76);
  q=fract((q.xxy+q.yzz)*q.zyx);
  float age=fract(wxTime*1.61+q.z);
  float r=length(fract(p)-(.24+.52*q.xy));
  float delta=r-age*.246;
  float waves=1.-smoothstep(.0,.025,abs(delta));
  waves+=.63*(1.-smoothstep(.0,.019,abs(delta+.08)));
  return waves*(1.-age)*smoothstep(.0,.11,age)*step(.42,q.x);
 }
 `;
 const streetCode=`
 if(an.y>.91){
  if(abs(kind-1.)<.05){
   diffuseColor.rgb*=mix(vec3(1.),vec3(1.31,.84,.77),wxGround.z);
   diffuseColor.rgb*=mix(vec3(1.),vec3(1.19,.72,.77),wxGround.w);
  }
  bool road=abs(kind-4.)<.05||abs(kind-2.)<.05;
  if(wxGround.x>0.&&road)diffuseColor.rgb*=1.-wxGround.x*.31;
  if(wxGround.y>0.&&(kind<2.5||road||abs(kind-15.)<.1)){
   float plane=abs(kind-1.)<.1?.94:road?.45:.62;
   float dust=smoothstep(-.27,.07,low+.21*tex.r+.16*high);
   vec3 powder=vec3(.64,.703,.77)*(1.+.23*tex.r+.36*low+.11*tex.g);
   diffuseColor.rgb=mix(diffuseColor.rgb,powder,plane*wxGround.y*dust);
  }
 }
 `;
 const sheenCode=`
 if(wxGround.x>0.&&an.y>.94&&(abs(kind-4.)<.05||abs(kind-2.)<.05)){
  float sheenMask=smoothstep(-.23,.21,low+.31*tex.r);
  float graze=.033+.35*pow(1.-abs(normalize(cameraPosition-wp).y),5.);
  float pool=graze*(.28+.72*sheenMask);
  if(wxTime>0.&&dist<13.){
   pool+=.26*wxRipple(wp.xz*1.43)*(1.-smoothstep(5.,13.,dist));
  }
  outgoingLight=mix(outgoingLight,wxHaze,pool*wxGround.x);
 }
 if(wxSky.x>0.&&an.y<.25&&(abs(kind-7.)<.06||abs(kind-14.)<.06)){
  // Illuminate groups of windows by bay and storey. Leave frames, eaves
  // and unoccupied rooms cool enough for their reflections to remain.
  float suite=floor(wp.y/3.8+.072)*.437+floor((wp.x+wp.z)/6.+.127)*.762;
  float warm=fract(suite+.71*floor(ao*11.+.237));
  vec3 tint=mix(vec3(.72,.832,1.),vec3(1.,.563,.216),smoothstep(.35,.73,warm));
  float glow=smoothstep(.48,.78,warm)*(.15+.26*warm)*(1.-fres*.83);
  outgoingLight=mix(outgoingLight,outgoingLight*.48+tint*glow,wxSky.x);
 }
 `;
 const waterCode=`
 C*=mix(vec3(1.),vec3(.29,.41,.62),wxSky.x);
 if(wxGround.x>0.&&wxTime>0.&&d<19.)
  C+=vec3(.29,.4,.53)*wxGround.x*wxRipple(p*1.41)*(1.-smoothstep(6.,19.,d));
 if(wxGround.w>0.){
  // Fractured ice follows the river's actual triangles. Keep the central
  // current open, most visibly beside the Wanquan stone bridge.
  float reach=1.-smoothstep(29.,108.,distance(p,vec2(-200.,141.)));
  float quiet=1.-smoothstep(.18,.65,water.b);
  float sheet=noiseP(p*.28)+.33*noiseP(p*1.73)+.2*quiet+.228*reach;
  float edge=smoothstep(.34,.43,sheet);
  if(edge>.0){
   vec2 uvIce=p*vec2(.43,.68)+.066*w;
   vec2 tileIce=floor(uvIce);
   float aIce=2.,bIce=2.;
   for(int n=0;n<9;n++){
    vec2 cell=vec2(float(n-3*(n/3)),float(n/3))-1.;
    vec2 spot=.2+.6*vec2(hashP(tileIce+cell),hashP(tileIce+cell+12.2));
    float r=length(cell+spot-fract(uvIce));
    bIce=min(bIce,max(r,aIce));aIce=min(aIce,r);
   }
   float seam=smoothstep(.009,.043,bIce-aIce);
   float chalk=.71+.24*(1.-smoothstep(.035,.127,bIce-aIce))+.17*noiseP(p*2.);
   vec3 frozen=mix(vec3(.283,.492,.576),vec3(.749,.855,.946),chalk+.25*w);
   frozen*=mix(vec3(1.),vec3(.22,.32,.55),wxSky.x);
   C=mix(C,frozen,wxGround.w*edge*seam*.94);
  }
 }
 `;
 // One draw call for wind-blown petals, falling leaves, snow or slanting
 // rain. Wrap a world-fixed volume around the eye, fading the boundaries.
 function shower(T,scene,values){
  const count=4680,g=new T.InstancedBufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
  g.setIndex([0,1,2,0,2,3]);
  let seed=17291;
  const attr=new Float32Array(4*count);
  for(let i=0;i<attr.length;i++)attr[i]=(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  g.setAttribute('wxSeed',new T.InstancedBufferAttribute(attr,4));
  g.instanceCount=count;
  const style={value:0};
  const m=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
   uniforms:{...values,wxStyle:style},
   vertexShader:uniforms+`
   uniform float wxStyle;
   attribute vec4 wxSeed;
   varying vec2 mark;
   varying vec4 shade;
   void main(){
    bool rain=wxStyle<2.5;
    float r=wxSeed.w;
    float a=6.283185*wxSeed.x;
    float tm=wxTime;
    float speed=(rain?12.5:wxStyle<3.5?1.37:1.06)*(.78+.49*r);
    vec3 v=vec3((rain?1.72:.7)*(wxStyle==2.?2.04:1.),-speed,rain?.67:.38);
    vec3 box=vec3(25.,15.,25.);
    vec3 p=wxSeed.xyz*box+v*tm;
    float spin=a+tm*(2.+r);
    if(!rain){
     p+=vec3(.42*sin(spin),.14*cos(spin),.28*sin(tm*1.3+a));
     if(wxStyle>3.5)p.x+=.66*cos(a+tm*.61);
    }
    vec3 delta=mod(p-cameraPosition+.5*box,box)-.5*box;
    p=cameraPosition+delta;
    float d=length(delta);
    float alpha=(1.-smoothstep(8.9,12.4,d))*(1.-smoothstep(5.83,7.46,abs(delta.y)))*
               smoothstep(.32,1.31,d)*smoothstep(-.85,.24,p.y);
    vec4 eye=viewMatrix*vec4(p,1.);
    vec2 uv=position.xy;
    vec2 axis;
    float size;
    if(rain){
     axis=normalize((mat3(viewMatrix)*v).xy+vec2(.0001));
     size=.012+d*.00087;
     eye.xy+=axis*uv.y*(.14+.105*r)+vec2(axis.y,-axis.x)*uv.x*size;
     shade=vec4(mix(vec3(.68,.833,1.),vec3(.23,.44,.76),wxSky.x),alpha*(.27+.48*r));
    }else{
     bool snow=wxStyle<3.5,leaf=wxStyle>4.5;
     size=(snow?.042:leaf?.135:.088)*(.54+.75*r);
     axis=vec2(cos(spin),sin(spin));
     eye.xy+=size*(axis*uv.x*(snow?1.:.66+.34*cos(spin*1.3))+vec2(axis.y,-axis.x)*uv.y);
     vec3 c=snow?vec3(.967,.986,1.):leaf?mix(vec3(.83,.183,.012),vec3(1.,.747,.046),r):
       mix(vec3(.992,.25,.353),vec3(1.,.855,.838),r);
     shade=vec4(c*(1.-.41*wxSky.x),alpha*(snow?.8:.95));
    }
    mark=uv;
    gl_Position=projectionMatrix*eye;
   }`,
   fragmentShader:`
   uniform float wxStyle;
   varying vec2 mark;
   varying vec4 shade;
   void main(){
    vec4 c=shade;
    if(wxStyle<2.5)c.a*=(1.-abs(mark.y))*(1.-smoothstep(.02,1.,abs(mark.x)));
    else if(wxStyle<3.5)c.a*=1.-smoothstep(.21,1.,length(mark));
    else if(wxStyle<4.5){
     vec2 p=vec2(mark.x*1.24,mark.y);
     p.y+=.23*exp(-23.*p.x*p.x)*smoothstep(.33,.56,p.y);
     c.a*=1.-smoothstep(.86,.98,length(p));
     c.rgb*=.77+.23*mark.y+.09*abs(mark.x);
    }else{
     vec2 p=vec2(mark.x,mark.y+.72);
     float arg=atan(p.x,p.y);
     float len=length(p);
     float edge=1.46+.027*cos(23.*arg)-.28*exp(-61.*arg*arg);
     float fan=(1.-smoothstep(.74,.79,abs(arg)))*(1.-smoothstep(edge-.04,edge,len));
     float stem=(1.-smoothstep(.019,.053,abs(p.x)))*step(-.24,p.y);
     c.a*=max(fan,stem);
     c.rgb*=.74+.14*cos(39.*arg)+.17*p.y;
    }
    if(c.a<.006)discard;
    gl_FragColor=c;
    #include <colorspace_fragment>
   }`
  });
  const mesh=new T.Mesh(g,m);
  mesh.name='时令 · 飘落';mesh.visible=false;mesh.renderOrder=28;
  mesh.frustumCulled=false;scene.add(mesh);
  return {mesh,update(kind,low){
   mesh.visible=!!kind;style.value=kind;
   g.instanceCount=Math.floor([0,2450,count,2860,744,590][kind]*(low?.64:1))
  }}
 }
 function create(T,scene){
  const values={wxSky:{value:new T.Vector4(0,0,0,0)},wxGround:{value:new T.Vector4(0,0,0,0)},
   wxTime:{value:0},wxHaze:{value:new T.Color()}};
  const effects=shower(T,scene,values);
  const sun=scene.children.find(o=>o.isDirectionalLight&&o.intensity>0);
  const ambient=scene.children.find(o=>o.isHemisphereLight);
  const focus=scene.getObjectByName('林荫 · 悬铃木、银杏、垂柳、毛白杨与雪松');
  const leaves=new Map(),patches=new Map();
  let base,active=false,moving=false,lastLeaf='',size=-1;
  // Extend only materials from this campus. In particular, no global Three
  // chunks are changed and the arena / indoor scenes keep their own lights.
  function extend(m,key,adjust){
   if(patches.has(m))return;
   const old=m.onBeforeCompile,prior=m.customProgramCacheKey,id=prior.call(m);
   m.customProgramCacheKey=()=>id+'-seasons-'+key;
   m.onBeforeCompile=function(s,renderer){
    old.call(this,s,renderer);
    Object.assign(s.uniforms,values);
    s.fragmentShader=uniforms+adjust(s.fragmentShader)
   };
   m.needsUpdate=true;
   patches.set(m,()=>{
    m.customProgramCacheKey=prior;m.onBeforeCompile=old;m.needsUpdate=true
   })
  }
  for(const mesh of scene.children){
   const m=mesh.material;
   if(!m||!mesh.isMesh||patches.has(m)||Array.isArray(m))continue;
   if(m.uniforms?.horizon&&m.uniforms?.high&&m.uniforms?.veil&&m.fragmentShader.includes('gl_FragColor=vec4(sky,1.);')){
    extend(m,'sky',f=>f.replace('gl_FragColor=vec4(sky,1.);',skyCode+'\ngl_FragColor=vec4(sky,1.);'))
   }else if(m.uniforms?.poolMap&&m.uniforms?.flowMap&&mesh.name==='万泉河 · 荷塘水面'){
    extend(m,'river',f=>rings+f.replace('gl_FragColor=',waterCode+'\ngl_FragColor='))
   }else if(m.isMeshPhongMaterial&&m.customProgramCacheKey()==='campus'){
    extend(m,'street',f=>rings+f
     .replace('diffuseColor.rgb=max(C,vec3(.001));','diffuseColor.rgb=max(C,vec3(.001));\n'+streetCode)
     .replace('#include <opaque_fragment>',sheenCode+'\n#include <opaque_fragment>'))
   }
  }
  function foliage(season,snow){
   if(!focus)return;
   const key=season+snow;
   if(lastLeaf===key&&size===focus.children.length)return;
   if(size!==focus.children.length){
    size=focus.children.length;
    // Avenue sprays are created lazily when switching to full quality.
    for(const obj of focus.children){
     const m=obj.material;
     if(!obj.name.includes('树冠')||!m?.color||leaves.has(m))continue;
     const index=Number(obj.name.split(' · ')[2]?.split(' / ')[0]);
     leaves.set(m,{base:m.color.clone(),pine:index===3,ginkgo:index===4||index>=10,willow:index===5})
    }
   }
   lastLeaf=key;
   for(const [m,v] of leaves){
    m.color.copy(v.base);
    let tint;
    if(v.pine)tint=snow?[1.16,1.07,1.36]:null;
    else if(season==='autumn')tint=v.ginkgo?[2.66,1.47,.48]:v.willow?[1.48,.95,.66]:[2.06,.84,.55];
    else if(season==='winter')tint=snow?[1.67,1.02,2.54]:[1.28,.79,1.05];
    else if(season==='spring')tint=[1.12,1.08,1.06];
    if(tint)m.color.multiply(new T.Color(...tint))
   }
  }
  function restore(){
   if(!base)return;
   for(const {lamp,color,intensity,ground} of base.lights){
    lamp.color.copy(color);lamp.intensity=intensity;
    if(ground)lamp.groundColor.copy(ground)
   }
   if(base.fog&&scene.fog===base.fog){
    scene.fog.color.copy(base.fogColor);scene.fog.density=base.density
   }
  }
  function relit(){
   // Called after the campus resets its daylight and fog for a new view.
   base={lights:[sun,ambient].filter(Boolean).map(lamp=>({
     lamp,color:lamp.color.clone(),intensity:lamp.intensity,ground:lamp.groundColor?.clone()})),
    fog:scene.fog,fogColor:scene.fog?.color.clone(),density:scene.fog?.density}
  }
  function hide(){
   if(!active)return;
   active=moving=false;
   restore();base=null;
   values.wxSky.value.set(0,0,0,0);values.wxGround.value.set(0,0,0,0);
   effects.mesh.visible=false;foliage('',false)
  }
  function frame({t,season,weather,period,reduced=false,low=false,dusk=false,mist=false,clearAir=false}){
   if(!base||base.fog!==scene.fog)relit();
   active=true;restore();
   const night=period===6&&!dusk,early=period===0&&!dusk;
   const late=period===5&&!dusk,storm=weather==='storm',rain=storm||weather==='rain';
   const snow=weather==='snow',fog=weather==='fog'||mist;
   const kind=storm?2:rain?1:snow?3:season==='spring'?4:season==='autumn'?5:0;
   moving=!reduced&&!!kind;
   effects.update(kind,low);
   foliage(season,snow);
   // Broad, infrequent illumination, no strobing. A reduced-motion
   // preference freezes particles and removes the lightning completely.
   const time=reduced?0:t;
   const burst=storm&&!reduced?Math.exp(-Math.pow(((time%11.4)-4.55)*4.2,2)):0;
   const sky=values.wxSky.value,ground=values.wxGround.value;
   const cloud=storm?.977:rain?.858:snow?.77:weather==='fog'?.681:0;
   sky.set(+night,cloud,burst,(early?.54:late?.87:0)*(1.-cloud));
   ground.set(storm?1:rain?.78:0,+snow,+(season==='autumn'),+(season==='winter'));
   values.wxTime.value=time;
   const haze=values.wxHaze.value;
   if(scene.fog)haze.copy(scene.fog.color);else haze.set(0xd5e5f0);
   const tint=night?0x445d83:storm?0x7b90a6:rain?0xa4b9ca:snow?0xd9e3ed:
    weather==='fog'?0xb8ced2:early?0xf4e3d3:late?0xfbcaaa:0;
   if(tint)haze.lerp(new T.Color(tint),night?1:cloud||.63);
   if(scene.fog){
    scene.fog.color.copy(haze);
    const density=fog?.00565:storm?.0048:rain?.00371:snow?.0042:night?.00245:0;
    scene.fog.density=Math.max(scene.fog.density,density*(clearAir?.68:1))
   }
   if(sun){
    if(night){sun.color.set(0xb4d6ff);sun.intensity=.89}
    else if(early||late){sun.color.set(early?0xffdfa8:0xffbc7b);sun.intensity*=early?.88:.92}
    if(cloud){
     sun.color.lerp(new T.Color(0xcddffb),cloud);
     sun.intensity*=1.-.78*cloud
    }
    sun.intensity+=burst*.64
   }
   if(ambient){
    if(night){
     ambient.color.set(0x91bafc);ambient.groundColor.set(0x8a8eb6);ambient.intensity=.92
    }else if(cloud){
     ambient.color.lerp(new T.Color(0xcee3ff),cloud);
     ambient.groundColor.lerp(new T.Color(0xa5b5c3),cloud);
     ambient.intensity*=1.+.22*cloud
    }
    ambient.intensity+=burst*.36
   }
  }
  function dispose(){
   hide();scene.remove(effects.mesh);
   effects.mesh.geometry.dispose();effects.mesh.material.dispose();
   for(const fn of patches.values())fn();
   patches.clear();leaves.clear()
  }
  return {frame,hide,relit,dispose,animating:()=>moving}
 }
 return {create}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=WeatherFX;
