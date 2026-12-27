// Metres in campus coordinates. Join the measured centrelines at the
// pedestrian crossings, so wear and gutters follow the bends in Xuetang Road.
const avenueLine=[
 [116.3,-100],[136.71,216.22],[141.215,265.565],[144.315,292.17],
 [147.905,333.195],[155.59,470.245],[163.15,633.55]
];
function avenueX(z){
 let i=1;
 while(i<avenueLine.length-1&&z>avenueLine[i][1])i++;
 const [x0,z0]=avenueLine[i-1],[x1,z1]=avenueLine[i];
 return x0+(x1-x0)*(z-z0)/(z1-z0)
}

// Midpoints of opposite kerbs, west gate to the east end of Qinghua Road.
// In the western bend the cross section is oblique to the global axes.
const qinghuaLine=[
 [-914,599.4],[-856,597],[-837,611.55],[-714,605.3],[-615,598.58],
 [-365,584.81],[-342.9,583.08],[-319.72,578.68],[-302.49,572.57],
 [-288.08,566.16],[-194.35,503.34],[-176.155,493.165],[-155.36,486.575],
 [-139.6,485.91],[-12.31,476.065],[18.4,476.96],[27.67,477.55],
 [148.96,476.66],[162.96,476.32],[478.76,463.485],[609.4,459.085],[698,455.57]
];
function qinghuaZ(x){
 let i=1;
 while(i<qinghuaLine.length-1&&x>qinghuaLine[i][0])i++;
 const [x0,z0]=qinghuaLine[i-1],[x1,z1]=qinghuaLine[i];
 return z0+(z1-z0)*(x-x0)/(x1-x0)
}

// The road, kerbs and tree wells share a single mipmapped aggregate map.
// Alpha stores the broader scars of older, tar-filled cracks.
const pavingTextures=new WeakMap();
function pavingSamples(T){
 if(pavingTextures.has(T))return pavingTextures.get(T);
 let seed=13712;
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const N=1024,px=new Uint8Array(N*N*4);
 const clump=Uint8Array.from({length:256*256},()=>rnd()*255);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const j=(y*N+x)*4;
  const gravel=clump[(x>>2)+256*(y>>2)];
  const stone=rnd();
  px[j]=Math.min(255,stone*176+.31*gravel+(stone>.975?50:0));
  px[j+1]=Math.floor(rnd()*155+.39*gravel);
  px[j+2]=0;px[j+3]=0
 }
 function crack(x,y,a,length,width){
  for(let k=0;k<length;k++){
   a+=.036*(rnd()-.5)+(k%7===0?1.025*(rnd()-.5):0);
   x+=Math.cos(a);y+=Math.sin(a);
   const w=width*(.54+.52*rnd())*(1-.45*k/length);
   for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){
    const X=Math.floor(x+i),Y=Math.floor(y+j);
    const d=Math.hypot(X+.5-x,Y+.5-y)/w;
    const s=Math.max(0,1-d);
    const offset=4*((X&1023)+1024*(Y&1023))+2;
    px[offset]=Math.max(px[offset],245*s);
    if(width>2.03)px[offset+1]=Math.max(px[offset+1],Math.min(225,Math.max(0,(1.61-d)*193)))
   }
   if(width>1.45&&rnd()<.012)crack(x,y,a+(rnd()<.5?1:-1),30+60*rnd(),.87)
  }
 }
 for(let i=0;i<11;i++)crack(rnd()*N,rnd()*N,rnd()*6.28,115+285*rnd(),1.5+1.3*rnd());
 const tile=new T.DataTexture(px,N,N,T.RGBAFormat);
 tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.generateMipmaps=true;
 tile.minFilter=T.LinearMipmapLinearFilter;tile.magFilter=T.LinearFilter;
 tile.anisotropy=4;tile.needsUpdate=true;pavingTextures.set(T,tile);return tile
}

// The frame and crossbars are cast as a single insert. Abrasion is high
// along the chamfers, lower on the ribs and absent inside the slots.
function ironBars(T){
 const p=[],c=[],edge=[],index=[],rgb=new T.Color();
 function bar(x,y,z,w,h,d,tint,bevel=.0025){
  const b=Math.min(bevel,w*.23,d*.23,h*.34);
  function ring(dy,inset){
   const X=w/2-inset,Z=d/2-inset;
   return [[x-X,y+dy,z-Z],[x-X,y+dy,z+Z],[x+X,y+dy,z+Z],[x+X,y+dy,z-Z]]
  }
  const bottom=ring(-h/2,0),shoulder=ring(h/2-b,0),top=ring(h/2,b);
  function face(a,u,v,f,wear,tone){
   const k=edge.length;
   rgb.setHex(tint).multiplyScalar(tone);
   for(const point of [a,u,v,f]){
    p.push(...point);c.push(rgb.r,rgb.g,rgb.b);edge.push(wear)
   }
   index.push(k,k+1,k+2,k,k+2,k+3)
  }
  face(...top,b?.19:0,1);
  for(let i=0;i<4;i++){
   const j=(i+1)%4;
   face(bottom[i],bottom[j],shoulder[j],shoulder[i],0,.62);
   if(b)face(shoulder[i],shoulder[j],top[j],top[i],.91,1.26)
  }
 }
 function geometry(){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));
  g.setAttribute('abrasion',new T.Float32BufferAttribute(edge,1));
  g.setIndex(index);g.computeVertexNormals();return g
 }
 return {bar,geometry}
}

// Use the same grains on adjacent kerb blocks. World-space projection
// avoids stretching the flecks along long gutter and paint strips.
function pavingFinish(T,vertexColors,finish='stone'){
 const iron=finish==='iron',soil=finish==='soil';
 const options={side:T.DoubleSide,vertexColors};
 const low=new T.MeshLambertMaterial(options);
 const material=iron?new T.MeshStandardMaterial({...options,metalness:.32,roughness:.69}):
  soil?new T.MeshLambertMaterial(options):new T.MeshPhongMaterial({...options,specular:0x191916,shininess:15});
 material.customProgramCacheKey=()=>'paving-'+finish;
 material.onBeforeCompile=s=>{
  s.uniforms.aggregate={value:pavingSamples(T)};
  s.vertexShader='varying vec3 kerbPoint;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   kerbPoint=(instanceMatrix*vec4(position,1.)).xyz;
  `);
  s.fragmentShader='varying vec3 kerbPoint; uniform sampler2D aggregate;\n'+
   s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 delta=kerbPoint.xz-cameraPosition.xz;
    float fine=1.-smoothstep(16.,360.,dot(delta,delta));
    vec2 chips=vec2(0.);
    float damp=0.;
    if(fine>.001){
     vec2 st=kerbPoint.xz+kerbPoint.y*vec2(.69,.87);
     vec3 grain=texture2D(aggregate,st*.668).rgb;
     float speck=texture2D(aggregate,st*.145).g-.5;
     float mark=.5*(grain.r-.5)+.32*speck-.23*grain.b;
     damp=1.-smoothstep(.214,.303,kerbPoint.y+speck*.063);
     chips=fine*(grain.rg-.5);
     // The yellow line is painted on rough aggregate. Lose small islands
     // of pigment in place, without putting any geometry above the paint.
     if(diffuseColor.r>.53&&diffuseColor.b<.12&&kerbPoint.y<.24){
      float loss=.34*smoothstep(.68,.96,grain.g+speck*.5)+grain.b*.57;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.191,.18,.155),fine*loss);
     }
     diffuseColor.rgb*=1.+fine*(mark-.148*damp);
     diffuseColor.rgb+=vec3(.042)*fine*smoothstep(.885,.995,grain.r);
    }
   `).replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    vec3 gritNormal=mat3(viewMatrix)*vec3(chips.x,.47*(chips.x+chips.y),chips.y);
    normal=normalize(normal+gritNormal*.136);
   `);
  if(!iron)return;
  s.vertexShader='attribute float abrasion; varying float worn;\n'+
   s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nworn=abrasion;');
  s.fragmentShader='varying float worn;\n'+s.fragmentShader.replace('#include <metalnessmap_fragment>',`
    #include <metalnessmap_fragment>
    float exposed=worn*fine*clamp(.97+.49*chips.g,.63,1.);
    float rust=smoothstep(.04,.37,chips.x+.087*damp)*(1.-exposed);
    diffuseColor.rgb*=mix(vec3(1.),vec3(1.08,.78,.55),rust*.56);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.39,.381,.353),exposed*.57);
    roughnessFactor=clamp(.722-.397*exposed+.105*rust+.16*chips.g,.28,.91);
    metalnessFactor=.25+.61*exposed-.18*rust;
   `).replace('#include <opaque_fragment>',`
    #if NUM_HEMI_LIGHTS > 0
     // A blurred sky reflection follows the existing sun and sky lighting.
     vec3 eyeDir=normalize(vViewPosition);
     vec3 ray=reflect(-eyeDir,normal);
     vec3 skyLight=getHemisphereLightIrradiance(hemisphereLights[0],ray);
     float fresnel=pow(1.-clamp(dot(eyeDir,normal),0.,1.),5.);
     vec3 grazing=mix(material.specularColor,vec3(.66),fresnel);
     outgoingLight+=skyLight*grazing*(.077+.17*exposed)*fine;
    #endif
    #include <opaque_fragment>
   `)
 };
 return {material,low}
}

const streetShader=`
 uniform sampler2D aggregate;
 // Non-integer paving masks are reserved for the main portico. Local
 // coordinates follow the stone edges, even on the vertical risers.
 vec3 porticoStone(vec3 C,vec2 coord,vec3 tex,float low,float hd){
  vec2 uv=panel;
  float wash=0.,shine=0.;
  if(kind<2.15){
   float post=abs(panel.x)-5.5;
   float dx=post<0.?-post:abs(mod(post+2.105,4.21)-2.105);
   vec2 edge=max(vec2(dx,abs(panel.y-3.995))-vec2(.575,.619),vec2(0.));
   wash=.28*(1.-smoothstep(.0,.32,length(edge)+.065*tex.g))+
        .19*(1.-smoothstep(.12,1.,panel.y+.13*tex.r));
   shine=.077*(1.-smoothstep(1.72,4.72,abs(panel.x)));
   uv=vec2(panel.x/1.205+.5,panel.y/.804);
  }else if(kind<2.25){
   wash=.19*(1.-smoothstep(.0,.32,panel.y+.10*tex.r));
   shine=.10*smoothstep(.37,.98,panel.y)*(1.-smoothstep(2.7,6.8,abs(panel.x*2.5)));
   uv.y=.18+.64*panel.y;
  }else if(kind<2.35){
   wash=.27*smoothstep(.52,.85,panel.y+.064*tex.r)*(1.-smoothstep(.86,.91,panel.y))+
        .14*(1.-smoothstep(.0,.25,panel.y));
   uv.y=.18+.64*panel.y;
  }else{
   wash=.28*(1.-smoothstep(.0,.83,panel.y+.14*tex.g));
  }
  C*=1.-wash+shine;
  if(hd>.0){
   // Follow the tread grain around its roundover without switching from
   // the horizontal to the wall projection in mid-curve.
   vec2 grainUV=kind>2.15&&kind<2.25?vec2(panel.x*2.5,panel.y*.5+wp.y*.86):coord;
   vec2 chips=texture2D(aggregate,grainUV*.592).rg-.5;
   float mottled=.225*tex.g+.16*low+.41*chips.r+.184*chips.g;
   if(kind<2.35){
    float tint=texture2D(noiseMap,(floor(uv)+.5)/512.).r-.5;
    mottled+=.16*tint-.39*tiles(uv,kind<2.15?.0045:.0027);
   }
   C*=1.+hd*mottled;
  }
  return C;
 }
 vec3 pavedSurface(vec3 C,vec2 coord,vec3 tex,float low,float high,float hd){
  if(kind>2.05)return porticoStone(C,coord,tex,low,hd);
  vec2 uv=coord/vec2(.84,.54);uv.x+=.5*mod(floor(uv.y),2.);
  float rng=texture2D(noiseMap,(floor(uv)+.5)/512.).g-.5;
  C=mix(C,vec3(.468,.434,.373),.68)*(.94+rng*.125+tex.r*.11+low*.17+tex.g*.19+high*.11);
  C*=1.-.32*tiles(uv,.009);
  if(hd>.0){
   vec3 grit=texture2D(aggregate,coord*.747).rgb;
   vec2 side=(.5-abs(fract(uv)-.5))*vec2(.84,.54);
   float d=min(side.x,side.y)+.012*(grit.r-.5);
   float detail=hd*(1.-smoothstep(.018,.127,fwidth(coord.x)+fwidth(coord.y)));
   float stain=(1.-smoothstep(.003,.064,d))*(.1+.18*tex.g+.15*low);
   float bevel=.103*(1.-smoothstep(.0,.009,abs(d-.011)));
   float scale=smoothstep(.227,.402,abs(rng))*.074;
   C*=1.+detail*(bevel-stain+.15*tex.b+.24*(grit.r-.5)+.11*rng-.25*grit.b);
   C=mix(C,vec3(.341,.316,.261),scale*detail);
  }
  return C;
 }
 float avenueOffset(vec2 p){
  float axis=${avenueLine.slice(1).map(([x,z],j)=>{
   const [x0,z0]=avenueLine[j];
   return (j===avenueLine.length-2?'':'p.y<'+z.toFixed(3)+'?')+
    x0.toFixed(4)+'+(p.y-('+z0.toFixed(3)+'))*'+((x-x0)/(z-z0)).toFixed(7)
  }).join(':')};
  return p.x-axis;
 }
 vec3 asphalt(vec2 p,vec3 noise,float low,float hd){
  float offset=avenueOffset(p),u=abs(offset);
  float avenue=(p.y> -95.&&p.y<623.)?1.-smoothstep(6.95,7.26,u):0.;
  float edge=avenue*smoothstep(5.78,6.98,u);
  float along=p.y,bikeLane=5.39;
  float lane=2.64;
  if(p.x> -615. && p.x<698. && p.y>446. && p.y<608. && avenue<.5){
   vec2 segment=${qinghuaLine.slice(5).map(([x,z],i)=>{
    const [a,b]=qinghuaLine[4+i],slope=(z-b)/(x-a);
    return (i===qinghuaLine.length-6?'':'p.x<'+x.toFixed(3)+'?')+
     'vec2('+ (b-slope*a).toFixed(5)+'+p.x*('+slope.toFixed(7)+'),'+(1/Math.hypot(1,slope)).toFixed(6)+')'
   }).join(':')};
   offset=(segment.x-p.y)*segment.y;
   u=abs(offset);
   avenue=1.-smoothstep(5.94,6.29,u);
   edge=smoothstep(5.17,6.23,u)*(1.-smoothstep(6.26,6.55,u));
   along=p.x;lane=2.42;bikeLane=4.89;
  }
  float track=abs(abs(u-lane+noise.r*.124+low*.23)-.88);
  float wheel=(1.-smoothstep(.065,.51,track))*avenue;
  float patchedArea=texture2D(noiseMap,p*.0152+noise.gr*.004).r-.5;
  float run=texture2D(noiseMap,vec2(u*.46,along*.024)).r-.5;
  float wear=wheel*(.077+.13*run)+edge*(.25+.6*noise.r);
  vec3 base=mix(vec3(.211,.204,.197),vec3(.165,.148,.117),edge);
  float value=1.+.39*patchedArea+.46*low+.26*noise.r+.143*noise.b+.13*run*avenue-wear;
  if(hd>.0){
   vec3 chip=texture2D(aggregate,p*.141).rgb;
   vec4 alt=texture2D(aggregate,mat2(.052,-.041,.041,.052)*p);
   float fissure=alt.b*smoothstep(.32,.58,patchedArea+.43+noise.r);
   // Faint polished bicycle tracks and sediment by the gutter. Leave
   // crossing stripes and lane paint on the existing separate surfaces.
   float tyre=u-bikeLane+.26*low+.086*noise.g;
   float polish=avenue*(1.-smoothstep(.04,.58,abs(tyre)))*(.062+.09*run);
   float silt=edge*smoothstep(.12,.67,noise.g+low+.36);
   float repair=alt.a*smoothstep(.081,.29,patchedArea+.47*noise.r);
   value+=hd*((chip.r-.49)*.72+(alt.g-.49)*.52+noise.g*.265-.61*fissure-.236*repair-polish);
   base=mix(base,vec3(.284,.241,.172),silt*.44*hd);
   // Occasional sealed utility cuts follow each side of the street.
   // Filter the dark binder around the cut before it drops below a pixel.
   float footprint=length(fwidth(p));
   if(avenue>.0&&footprint<.12){
    float side=sign(offset),section=(along+side*7.4)/26.;
    vec2 seed=texture2D(aggregate,vec2(floor(section)+96.5,572.5+side*137.)/1024.).rg;
    vec2 centre=vec2(1.35+3.94*seed.r,.17+.66*seed.g);
    vec2 d=abs(vec2(u-centre.x,(fract(section)-centre.y)*26.))-
     vec2(.263+.34*seed.g,.43+.62*seed.r);
    float rim=max(d.x,d.y)+.044*noise.r+.023*(chip.g-.5);
    float aa=clamp(.61*footprint,.004,.072);
    float seal=1.-smoothstep(.012-aa,.012+aa,abs(rim));
    float inside=1.-smoothstep(-aa,aa,rim);
    float strength=hd*avenue*smoothstep(.38,.62,seed.g)*(1.-smoothstep(.04,.116,footprint));
    value-=strength*(.137*seal+.098*inside);
   }
  }
  return base*max(.34,value);
 }
`;

// One texel per metre, allocated only in high quality. R stores the
// roof height (whole metres) and the masonry flag. G packs five bits
// for the wall direction and three for the signed distance to its plane.
// BA record the bottom and top of the tree canopy in half metres.
function reflectionAtlas(T,builds,forest){
 const W=1900,H=2350,pixels=new Uint8Array(W*H*4);
 const walls=new Set(builds),scene=builds[0]?.parent;
 const isGlazed=m=>m.name.endsWith(' · 反光玻璃');
 // The original campus mesh has openings where the replacement halls
 // stand. Include their static exterior shells in world coordinates too.
 scene?.traverse(m=>{
  if(!m.isMesh||m.isInstancedMesh||!m.geometry.index||!m.geometry.attributes.mask)return;
  if((m.castShadow&&m.material===builds[0].material&&(m.parent!==scene||m.name))||isGlazed(m))walls.add(m)
 });
 for(const m of walls){
  const g=m.geometry,p=g.attributes.position.array,idx=g.index.array,kind=g.attributes.mask;
  m.updateWorldMatrix(true,false);
  const e=m.matrixWorld.elements,glazed=isGlazed(m);
  for(let j=0;j<idx.length;j+=3){
   const a=idx[j]*3,b=idx[j+1]*3,c=idx[j+2]*3;
   const h=Math.max(p[a+1],p[b+1],p[c+1])*e[5]+e[13];
   const bottom=Math.min(p[a+1],p[b+1],p[c+1])*e[5]+e[13];
   if(h<3||(!glazed&&bottom>1.8&&(h-bottom<2.41||bottom>10)))continue;
   const k=kind.getX(idx[j]);if(k===7||k===10||(k===14&&!glazed))continue;
   const first=p[a]===p[b]&&p[a+2]===p[b+2]?c:b;
   const x=e[0]*p[a]+e[8]*p[a+2]+e[12]+940,z=e[2]*p[a]+e[10]*p[a+2]+e[14]+910;
   const du=p[first]-p[a],dv=p[first+2]-p[a+2];
   const dx=e[0]*du+e[8]*dv,dz=e[2]*du+e[10]*dv,len=Math.hypot(dx,dz);
   if(len<1||len>348)continue;
   const dir=Math.round(Math.atan2(dz,dx)*32/Math.PI)&31;
   const sign=dx*Math.cos(dir*Math.PI/32)+dz*Math.sin(dir*Math.PI/32)<0?-1:1;
   const nx=-sign*dz/len,nz=sign*dx/len;
   const height=Math.min(127,Math.round(h))*2+Number(k===5||k===8);
   const samples=Math.ceil(len*1.7);
   for(let i=0;i<=samples;i++){
    const X=Math.floor(x+dx*i/samples),Z=Math.floor(z+dz*i/samples);
    if(X<1||X>=W-1||Z<1||Z>=H-1)continue;
    for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){
     const off=((Z+v)*W+X+u)*4;
     if(pixels[off]>height)continue;
     const delta=(x-X-u-.5)*nx+(z-Z-v-.5)*nz;
     const bin=Math.min(7,Math.max(0,Math.floor(delta*2+4)));
     if(pixels[off]===height&&Math.abs((pixels[off+1]&7)-3.5)<=Math.abs(bin-3.5))continue;
     pixels[off]=height;pixels[off+1]=dir*8+bin
    }
   }
  }
 }
 forest.eachCrown((x,z,r,top,base)=>{
  const cx=x+940,cz=z+910,R=Math.min(13,.93*r);
  if(R<.5)return;
  for(let j=Math.max(0,Math.floor(cz-R));j<Math.min(H,cz+R);j++){
   for(let i=Math.max(0,Math.floor(cx-R));i<Math.min(W,cx+R);i++){
    const f=1-((i+.5-cx)**2+(j+.5-cz)**2)/(R*R);
    if(f<=0)continue;
    const off=4*(j*W+i),half=(top-base)*Math.sqrt(f);
    const hi=Math.round(top+base+half),lo=Math.max(1,Math.round(top+base-half));
    pixels[off+2]=pixels[off+2]?Math.min(pixels[off+2],lo):lo;
    pixels[off+3]=Math.max(pixels[off+3],hi)
   }
  }
 });
 const field=new T.DataTexture(pixels,W,H,T.RGBAFormat);
 // Smooth canopy envelopes only. Wall codes are read at texel centres.
 field.minFilter=field.magFilter=T.LinearFilter;field.needsUpdate=true;
 return field
}

// Walking only. Trace a short reflected ray through the local height field.
// Keep the fine grain fixed to each reflected position while the view turns.
const reflectedStreet=`
 uniform sampler2D surroundings;
 #ifdef CAMPUS_WINDOW_VIEW
 uniform sampler2D glassView,glassDepth;
 uniform mat4 glassClip;
 uniform vec4 glassPlane;
 uniform float glassGain,glassRange,glassMotion;
 vec4 campusInGlass(vec3 sight,vec3 n,vec3 world,float fresnel){
  float gap=abs(dot(glassPlane,vec4(world,1.)));
  float alignment=dot(n,glassPlane.xyz);
  if(glassGain<=.0||gap>glassRange||alignment<.991)return vec4(0.);
  vec3 ray=reflect(sight,n);
  // The initial ray estimate lands near the trees across the road.
  vec4 start=glassClip*vec4(world,1.),slope=glassClip*vec4(ray,0.);
  vec4 clip=start+slope*21.;
  vec2 st=.5+.5*clip.xy/max(.001,clip.w);
  if(glassMotion>.0001||gap>.022||alignment<.999){
   // Solve z(t) / w(t) for the stored depth. This gives the nearby bikes
   // and distant roofs different parallax between captures and corrects
   // the setback of the vestibule windows. Limit shifts at silhouettes.
   float z=texture2D(glassDepth,st).r*2.-1.;
   float t=(z*start.w-start.z)/max(.00001,slope.z-z*slope.w);
   vec4 hit=start+slope*clamp(t,.1,320.);
   vec2 shift=.5+.5*hit.xy/max(.001,hit.w)-st;
   st+=shift*min(1.,.021/max(.0001,length(shift)));
  }
  vec2 border=min(st,1.-st);
  float weight=glassGain*smoothstep(.003,.059,min(border.x,border.y))
                        *smoothstep(.107,.302,dot(ray,glassPlane.xyz));
  if(weight<=.0)return vec4(0.);
  vec2 local=vec2(dot(world.xz,vec2(n.z,-n.x)),world.y);
  vec2 wave=texture2D(noiseMap,local*.023).rb-.5;
  vec3 image=texture2D(glassView,st+wave*.0041).rgb;
  // The target already contains the actual sun, fog and sky. Only the
  // weak blue-green absorption of the glass remains to be applied.
  vec3 tint=mix(vec3(.794,.938,.992),vec3(.884,.965,.988),dusk);
  return vec4(image*tint*(.86+.14*fresnel),weight);
 }
 #endif
 vec3 streetInGlass(vec3 eyeRay,vec3 normal,vec3 world,float fresnel){
  vec3 r=reflect(eyeRay,normal);
  // The surface has a slight low-frequency waviness, fixed in glass space.
  // Avoid per-pixel roughness that makes a reflected window jump by a bay.
  vec2 uv=vec2(normal.z*world.x-normal.x*world.z,world.y);
  vec2 warp=texture2D(noiseMap,uv*.023).rb-.5;
  r.xz+=warp*.004;
  vec3 horizon=mix(vec3(.48,.624,.78),vec3(.934,.556,.318),dusk);
  vec3 air=mix(horizon,mix(vec3(.114,.257,.507),vec3(.277,.238,.336),dusk),sqrt(clamp(r.y,0.,1.)));
  vec3 view=mix(vec3(.084,.093,.079),air,smoothstep(-.041,.082,r.y));
  vec3 foliage=vec3(0.);
  float haze=0.,transmit=1.;
  for(int i=0;i<26;i++){
   float t=1.74+float(i)*2.716+max(0.,float(i)-5.)*.263;
   vec3 p=world+t*r;
   if(p.y<.11||p.y>68.)break;
   vec2 xy=p.xz+vec2(940.,910.);
   vec4 field=texture2D(surroundings,xy/vec2(1900.,2350.));
   float y=p.y+warp.r*.24;
   if(field.a>.01&&field.a*127.5>y&&field.b*127.5<y){
    vec2 local=vec2(p.x+p.z*.74,p.y);
    float leaves=texture2D(noiseMap,local*.237).r;
    float detail=texture2D(noiseMap,local*.713).b;
    float fraction=clamp((y-field.b*127.5)/max(.02,(field.a-field.b)*127.5),0.,1.);
    float density=smoothstep(.245,.62,leaves+.33*(detail-.5));
    vec3 canopy=mix(vec3(.021,.037,.026),vec3(.187,.258,.083),fraction*leaves*1.38);
    float margin=min(y-field.b*127.5,field.a*127.5-y);
    // Let the back of each crown show through its sparse leading edge.
    // Stopping at that edge projects a sky-coloured ring around the tree.
    float coverage=smoothstep(0.,.73,margin+.53*(detail-.517))*(.31+.671*density);
    foliage+=transmit*coverage*mix(canopy,horizon,t*.0028);
    transmit*=1.-coverage;
    if(transmit<.043)break;
   }
   // Intersect the thin wall plane within its wider atlas footprint.
   // This keeps the reflected bays on the opposite facade instead of
   // snapping them to a sample step, and rejects the current wall.
   if(field.r<.001)continue;
   vec2 wallCode=texture2D(surroundings,(floor(xy)+.5)/vec2(1900.,2350.)).rg;
   float packedHeight=floor(wallCode.r*255.+.5);
   float height=floor(packedHeight*.5);
   if(height>.5&&height>y-1.8){
    float code=floor(wallCode.g*255.+.5),angle=floor(code*.125)*.09817477;
    vec2 tangent=vec2(cos(angle),sin(angle));
    vec2 n=vec2(-tangent.y,tangent.x);
    float den=dot(n,r.xz);
    if(abs(den)<.044)continue;
    float offset=(mod(code,8.)-3.5)*.5;
    float delta=(offset-dot(fract(xy)-.5,n))/den;
    float travel=t+delta;
    if(travel<1.52||abs(delta)>3.3||travel*dot(normal,r)<.49)continue;
    vec3 hit=world+travel*r;
    if(hit.y>height+.31||hit.y<.11)continue;
    float warm=mod(packedHeight,2.);
    vec2 position=vec2(dot(hit.xz,tangent)*.3125,hit.y*.286);
    vec2 pane=abs(fract(position)-.5);
    float win=(1.-smoothstep(.208,.334,pane.x))*(1.-smoothstep(.203,.329,pane.y));
    float sunFacing=max(0.,-sign(den)*dot(n,lightDir.xz));
    vec3 facade=mix(vec3(.378,.345,.29),vec3(.256,.123,.082),warm)*(.57+.53*sunFacing);
    vec3 windows=mix(vec3(.058,.093,.116),vec3(.125,.177,.211),smoothstep(.01,.07,pane.x));
    if(dusk>.5&&fract(dot(floor(position),vec2(.3761,.5108)))<.215)windows=vec3(.51,.312,.141);
    vec3 masonry=mix(facade,windows,win)*(.88+.095*warp.g);
    view=mix(masonry,view,smoothstep(height-.31,height+.31,hit.y));
    haze=travel*.0028;break;
   }
  }
  view=(foliage+transmit*mix(view,horizon,haze))*mix(vec3(.76,.913,1.),vec3(.83,.722,.644),dusk);
  float glint=pow(max(0.,dot(r,lightDir)),185.);
  return view*(.71+.235*fresnel)+vec3(1.,.712,.412)*(glint*transmit);
 }
`;
const reflectedLight=`
 if(!isOrthographic&&scatter>.5&&hd>.001){
  bool sash=abs(kind-7.)<.05;
  if((sash||abs(kind-6.)<.05||abs(kind-10.)<.05||abs(kind-14.)<.05)&&an.y<.3){
   float pane=1.;
   if(sash){
    vec2 d=abs(panel-.5);
    pane=(1.-smoothstep(.436,.477,max(d.x,d.y)))*smoothstep(.008,.018,d.x)*smoothstep(.008,.018,abs(panel.y-.73));
   }
   if(pane>.015){
    vec3 sight=normalize(wp-cameraPosition);
    float grazing=1.-max(0.,dot(-sight,normW));
    float amount=(sash?.296:.35)+.41*grazing*grazing;
    vec3 street;
    #ifdef CAMPUS_WINDOW_VIEW
    vec4 actual=campusInGlass(sight,normW,wp,fres);
    street=actual.rgb;
    if(actual.a<.999)street=mix(streetInGlass(sight,normW,wp,fres),actual.rgb,actual.a);
    // Transparent doors have a second layer of attenuation. Retain the
    // tables and lighting visible through them, especially at sunset.
    float direct=(opacity<.95?.56:.412)-.057*dusk;
    amount=mix(amount,direct+(.86-direct)*grazing*grazing,actual.a);
    #else
    street=streetInGlass(sight,normW,wp,fres);
    #endif
    outgoingLight=mix(outgoingLight,street,amount*hd*pane);
   }
  }
  // Broad, faint sky sheen on the crown of the road, even under trees.
  if(abs(kind-4.)<.05 && an.y>.96){
   float grazing=1.-abs(normalize(wp-cameraPosition).y);
   float lobe=.013+.043*grazing*grazing;
   outgoingLight+=mix(vec3(.73,.83,1.),vec3(.932,.603,.351),dusk)*lobe*hd*(.91+.61*low+.24*tex.g);
  }
 }
`;

// Keep leaf litter inside the gutter on the long avenue. A few windblown
// leaves escape onto the shoulder. Stems and blades have separate folds.
function avenueDetails(T,scene,sidewalk){
 let seed=798709;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const sections=[],tone=new T.Color();
 const tints=[0x80632c,0xb38738,0x997b40,0xb99354,0x977b25,0x87642f,0x624323,0xa45424,0x797133];
 const avoid=[-95,69,216,318,333,344,398,477];
 for(let z0=-90;z0<590;z0+=60){
  const positions=[],colors=[],indices=[];
  for(let j=0;j<45;j++){
   const side=rnd()<.5?-1:1,Z=z0+60*rnd();
   if(avoid.some(z=>Math.abs(Z-z)<(z===477?14:5)))continue;
   const n=2+Math.floor(14*rnd());
   for(let k=0;k<n;k++){
    const z=Z+(rnd()+rnd()-1)*2.85,x=avenueX(z)+side*(6.76-1.87*Math.pow(rnd(),4));
    const r=.058+.091*rnd(),y=.231+.005*rnd(),a=rnd()*6.283,c=Math.cos(a)*r,s=Math.sin(a)*r;
    const start=positions.length/3;
    tone.setHex(tints[Math.floor(rnd()*tints.length)]);
    function point(u,v,h,shade){
     positions.push(x+c*u+s*v,y+h*r,z+c*v-s*u);
     colors.push(tone.r*shade,tone.g*shade,tone.b*shade)
    }
    point(-.68,0,0,.49);point(-.33,0,.012,.71);point(-.243,-.04,0,.65);
    point(0,0,.034,.83);point(.55,0,.076*rnd(),1.11);
    indices.push(start,start+1,start+2);
    for(const k of [-1,1]){
     const fold=.04+.087*rnd(),i=positions.length/3;
     point(-.293,k*.181,fold,.76);point(-.084,k*.264,fold*.82,1.04);point(.224,k*.144,fold*.55,.89);
     indices.push(start+1,i,start+3,i,i+1,start+3,i+1,i+2,start+3,i+2,start+4,start+3)
    }
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingSphere();
  const m=new T.Mesh(geo,material);m.receiveShadow=true;m.name='学堂路 · 路缘落叶';scene.add(m);
  sections.push([m,z0+30])
 }
 // Cast iron, with a worn rim, twin lifting slots and a diamond tread.
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
 const g=canvas.getContext('2d');
 function disc(r,ink){
  g.fillStyle=ink;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill()
 }
 g.translate(256,256);
 for(const [r,c] of [[254,'#393834'],[247,'#5c5b55'],[238,'#413c38'],[230,'#949088'],[227,'#292620'],[221,'#615e57'],[209,'#4a4945']])disc(r,c);
 g.save();g.clip();g.rotate(.49);
 for(let y=-210;y<219;y+=26)for(let x=-222;x<219;x+=26){
  g.save();g.translate(x,y);g.rotate(x%52===-14?.785:-.785);
  g.fillStyle='#343331';g.fillRect(-11,-2,23,10);
  g.fillStyle='#77736b';g.fillRect(-11,-5,21,9);g.restore()
 }
 g.restore();
 disc(172,"#363430");disc(166,"#736d63");disc(162,"#575550");
 for(let y=-153;y<167;y+=24)for(let x=-153;x<167;x+=24)if(x*x+y*y<22100){
  g.save();g.translate(x,y);g.rotate(.79);g.fillStyle='#34312e';g.fillRect(-8,-6,16,16);
  g.fillStyle='#79766d';g.fillRect(-8,-9,16,15);g.restore()
 }
 disc(53,'#474540');disc(47,'#716d63');disc(42,'#4a4842');
 for(let i=0;i<6;i++){
  g.save();g.rotate(i*Math.PI/3);g.translate(0,190);
  if(i%3===0){
   g.fillStyle='#777268';g.fillRect(-33,-17,66,34);
   g.fillStyle='#191918';g.fillRect(-22,-11,44,21)
  }else{disc(14,'#33312e');disc(8,'#868176')}
  g.restore()
 }
 const lid=new T.CanvasTexture(canvas);lid.colorSpace=T.SRGBColorSpace;lid.anisotropy=4;
 const covers=[[-38,-2.35],[109,2.18],[194,-3.41],[268,2.52],[303,-1.24],[336,-2.43],[387,2.47],[449,1.39],[523,-2.41]];
 const geo=new T.PlaneGeometry(1,1);geo.rotateX(-Math.PI/2);
 const crossStreet=[[-561,2.3],[-404,-1.8],[-269,2.95],[-185,-1.3],[-111,2.4],
  [-68,-1.91],[-28,3.07],[49,1.72],[118,-1.97],[206,2.61],[284,-1.74],[379,2.2],[506,-1.71],[604,2.57]];
 const coversMesh=new T.InstancedMesh(geo,new T.MeshPhongMaterial({map:lid,alphaTest:.32,emissive:0x202125,shininess:12,specular:0x282522}),covers.length+crossStreet.length);
 const mat=new T.Matrix4();
 covers.forEach(([z,off],i)=>{
  mat.makeRotationY(rnd()*Math.PI);mat.scale(new T.Vector3(.874,1,.874));mat.setPosition(avenueX(z)+off,.226,z);
  coversMesh.setMatrixAt(i,mat)
 });
 crossStreet.forEach(([x,off],i)=>{
  mat.makeRotationY(rnd()*Math.PI);mat.scale(new T.Vector3(.81,1,.81));mat.setPosition(x,.226,qinghuaZ(x)+off);
  coversMesh.setMatrixAt(covers.length+i,mat)
 });
 coversMesh.name='学堂路与清华路 · 铸铁路面井盖';coversMesh.receiveShadow=true;scene.add(coversMesh);
 const autumn=qinghuaLeaves(T,scene,sidewalk,rnd);
 return {update(x,z,bird,quality){
  const near=!bird&&Math.abs(x-avenueX(z))<92;
  for(const [m,Z] of sections)m.visible=near&&Math.abs(z-Z)<(quality==='high'?83:51);
  coversMesh.visible=near&&z> -139&&z<627||!bird&&Math.abs(z-qinghuaZ(x))<134;
  for(const [mesh,X,Z] of autumn){
   mesh.visible=!bird&&Math.abs(x-X)<77&&Math.abs(z-Z)<84;
   if(mesh.visible)mesh.count=quality==='high'?mesh.instanceMatrix.count:Math.ceil(mesh.instanceMatrix.count*.32)
  }
 }}
}

// Folded fans and thin petioles, concentrated along the actual kerbs. Follow
// the raised paving separately where the pavement projects into the street.
function qinghuaLeaves(T,scene,sidewalk,rnd){
 const meshGeo=new T.BufferGeometry(),pos=[],rgb=[],idx=[];
 function point(x,y,z,v){
  pos.push(x,y,z);rgb.push(v,v,v*.91);return pos.length/3-1
 }
 point(-.41,0,0,.64);point(.068,.016,-.018,.68);point(.064,.016,.018,.74);
 idx.push(0,1,2);
 const centre=point(.32,.089,0,.93);
 let prev;
 for(let j=-5;j<=5;j++){
  const a=j*.215,r=j===0?.46:.587+.041*Math.sin(2.27*j);
  const k=point(.057+Math.cos(a)*r,.022+.06*Math.sin(j*1.59)**2+
    .064*Math.max(0,a),Math.sin(a)*r,.98+.24*Math.sin(1.75*j));
  if(j>-5)idx.push(centre,prev,k);
  prev=k
 }
 idx.push(1,4,centre,centre,14,2,2,1,centre);
 meshGeo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 meshGeo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 meshGeo.setIndex(idx);meshGeo.computeVertexNormals();
 const material=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
 const bunches=[],mat=new T.Matrix4(),scale=new T.Vector3(),tone=new T.Color();
 const tones=[0xcc8b29,0xd2992a,0xf1b324,0xc2a336,0xe6b127,0xeab631,0x966126,0xac7531,0xba8833];
 const north=[[-198.1,497.94],[-191.35,496.1],[-177.67,488.95],[-167.5,485.84],[-159.83,485.25],
   [-158.78,483.4],[-136.63,480.6],[-135.1,482.31],[-134.4,482.52],[-109.05,482.11],
   [-106.56,481.62],[-93.76,476.04],[-85.43,475.34],[-15.1,470]];
 function kerb(x,s){
  if(s<0&&x>north[0][0]&&x< -15.1){
   let i=1;while(x>north[i][0])i++;
   const [a,b]=north[i-1],[u,v]=north[i];
   return b+(v-b)*(x-a)/(u-a)
  }
  return qinghuaZ(x)+s*6.25*Math.hypot(1,qinghuaZ(x+.5)-qinghuaZ(x-.5))
 }
 for(let start=-614;start<640;start+=52){
  const pieces=[],mid=start+26;
  for(let i=0;i<84;i++){
   const a=start+52*rnd(),s=rnd()>.5?1:-1;
   const heavy=a> -215&&a<139;
   if(!heavy&&Math.sin(.048*a+s*.85)<.23&&rnd()>.23)continue;
   if(a> -97&&a< -13&&s>0&&rnd()>.28)continue;
   const n=1+Math.floor((heavy?20:9)*rnd()),walk=rnd()<.41;
   for(let k=0;k<n;k++){
    const x=a+(rnd()+rnd()-1)*3.7;
    if(x> -159&&x< -136||Math.abs(x+119.8)<1.62||Math.abs(x-155)<10||
      Math.abs(x-23)<5.8||Math.abs(x-545)<19||Math.abs(x-390)<6||x< -611)continue;
    const reach=rnd()**2.4;
    const z=kerb(x,s)+s*(walk?.13+reach*1.65:-.13-reach*(rnd()<.12?4.7:1.34));
    const y=sidewalk.height(x,z);
    if(walk?y==null||y<.299:y!=null)continue;
    const size=.073+.082*rnd();
    mat.makeRotationY(rnd()*Math.PI*2);
    mat.scale(scale.set(size,size*(.47+1.04*rnd()),size*(.73+.36*rnd())));
    mat.setPosition(x,(y??.22)+.003+rnd()*.003,z);
    pieces.push([mat.clone(),tones[Math.floor(rnd()*tones.length)]])
   }
  }
  if(!pieces.length)continue;
  const m=new T.InstancedMesh(meshGeo,material,pieces.length);
  pieces.forEach(([matrix,c],j)=>{m.setMatrixAt(j,matrix);m.setColorAt(j,tone.setHex(c))});
  m.computeBoundingSphere();m.name='清华路 · 银杏落叶';m.receiveShadow=true;
  scene.add(m);bunches.push([m,mid,qinghuaZ(mid)])
 }
 return bunches
}
