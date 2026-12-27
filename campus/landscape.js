function makeLandscape(T,scene,d,brick,renderer,assets){
 const V=T.Vector3, geo=T.BufferGeometry, att=T.BufferAttribute, color=T.Color;
 const ground=[], builds=[], details=[], low=[],high=[], landmarks=[],sunDir=new V(-.55,.8,1).normalize();
 const veil={value:0},lighting={value:0},dir={value:sunDir},fine={value:1};
 const skyHorizon={value:new color(0xd5e5ee)},skyHigh={value:new color(0x4484c0)};
 function texture(px,w,h,format=T.RGBAFormat,repeat=true){
  let m=new T.DataTexture(px,w,h,format);m.magFilter=T.LinearFilter;m.minFilter=T.LinearMipmapLinearFilter;
  if(repeat)m.wrapS=m.wrapT=T.RepeatWrapping;
  m.generateMipmaps=true;m.needsUpdate=true;return m;
 }
 function noiseTile(){
  const N=512,arr=new Uint8Array(4*N*N);let seed=991;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  let nm=Array.from({length:7},(_,i)=>Float32Array.from({length:(8<<i)**2},()=>rnd()));
  function val(a,k,x,y){
   let u=x*k/N,v=y*k/N,ix=u|0,iy=v|0,s=u-ix,t=v-iy,i1=(ix+1)%k,j1=(iy+1)%k;s=s*s*(3-2*s);t=t*t*(3-2*t);
   return (a[iy*k+ix]*(1-s)+a[iy*k+i1]*s)*(1-t)+(a[j1*k+ix]*(1-s)+a[j1*k+i1]*s)*t
  }
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   let a=4*(y*N+x),f=0;
   for(let j=0;j<7;j++)f+=val(nm[j],8<<j,x,y)*Math.pow(.54,j);
   arr[a]=Math.round(f*118);arr[a+1]=rnd()*255;arr[a+2]=210*val(nm[4],128,x,y)+45*rnd();arr[a+3]=255;
  }
  return texture(arr,N,N)
 }
 const grains=noiseTile(),shadowtex=texture(new Uint8Array(d.contact),1900,2350,T.RedFormat,false);
 const aggregate={value:pavingSamples(T)},surroundings={value:null};
 // A tile of individual strokes survives the gap between modelled blades and
 // the large patches of colour seen across the lawn. Mipmaps tame grazing views.
 function swardTile(){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
  const c=canvas.getContext('2d');let seed=81927;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  c.fillStyle='#787878';c.fillRect(0,0,512,512);
  for(let n=0;n<12000;n++){
   const x=random()*512,y=random()*512,a=Math.sin(x*.0368)*.8+random()*5;
   c.strokeStyle=['#353535','#606060','#a5a5a5','#ddd','#8d8d8d'][n%5];c.lineWidth=.7+random()*1.7;
   c.beginPath();
   for(let k=0;k<4;k++){
    const r=a+k*.56,l=3+random()*9,dx=l*Math.cos(r),dy=l*Math.sin(r);
    const sx=x<13?512:x>499?-512:0,sy=y<13?512:y>499?-512:0;
    for(let i=0;i<=(sx?1:0);i++)for(let j=0;j<=(sy?1:0);j++){
     c.moveTo(x+i*sx,y+j*sy);c.lineTo(x+i*sx+dx,y+j*sy+dy)
    }
   }
   c.stroke()
  }
  const t=new T.CanvasTexture(canvas);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t
 }
 const turfMap=swardTile(),wind={value:new T.Vector2()};
 const masonry=new T.Texture(brick);masonry.wrapS=masonry.wrapT=T.RepeatWrapping;masonry.flipY=false;masonry.colorSpace=T.SRGBColorSpace;masonry.anisotropy=4;masonry.needsUpdate=true;
 const sky=new T.Mesh(new T.SphereGeometry(570,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:true,
 uniforms:{veil,noiseMap:{value:grains},horizon:skyHorizon,high:skyHigh,lightDir:dir,dusk:lighting},
 vertexShader:`varying vec3 ray; void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}`,
 fragmentShader:`uniform vec3 horizon,high,lightDir;uniform sampler2D noiseMap;uniform float veil,dusk;varying vec3 ray;
 float cloudField(vec2 p){
  mat2 turn=mat2(1.81,1.20,-1.20,1.81);
  return .614*texture2D(noiseMap,p).r+.233*texture2D(noiseMap,turn*p+.45).r+
   .109*texture2D(noiseMap,turn*turn*p-.23).r+.044*texture2D(noiseMap,p*11.03).r;
 }
 void main(){
 vec3 R=normalize(ray);float h=max(0.,R.y),a=max(0.,dot(R,lightDir));
 float t=pow(smoothstep(-.03,.75,h),.45);
 vec3 sky=mix(horizon,high,t);
 // Two sky layers fixed to the world ray, shared by the pool camera.
 vec2 p=R.xz/(h+.101)*vec2(.087,.151)+vec2(.1,.23);
 float f=cloudField(p);
 float sunward=cloudField(p+lightDir.xz*.024);
 float cloud=smoothstep(.491,.633,f)*smoothstep(.011,.174,h);
 float rim=clamp(.45+(f-sunward)*4.14,.0,1.);
 vec3 bank=mix(mix(vec3(.52,.61,.71),vec3(1.11,1.09,1.03),rim),
               mix(vec3(.269,.222,.328),vec3(1.15,.578,.356),rim+.19*a),dusk);
 float wisp=cloudField(R.xz*vec2(.32,1.23)/(.16+h)+p*.6);
 sky=mix(sky,mix(vec3(.845,.924,.976),vec3(1.,.587,.443),dusk),
         .31*smoothstep(.48,.701,wisp)*smoothstep(.02,.26,h));
 sky=mix(sky,bank,cloud*.88);
 sky+=dusk*vec3(.29,.093,.017)*pow(a,6.)*exp(-2.5*h);
 sky+=vec3(1.,.714,.46)*(.062*pow(a,4.)+.208*pow(a,27.)+.731*pow(a,355.));
 float disk=1.-smoothstep(.0062,.0097,distance(R,lightDir));
 sky+=vec3(1.,.866,.657)*(1.23*pow(a,2920.)+5.6*disk)*(1.-cloud*.74);
 if(veil>.5){
   vec3 pale=mix(vec3(.484,.706,.705),vec3(.244,.416,.487),smoothstep(.0,.87,h));
   pale+=vec3(.243,.266,.286)*(f-.43)+vec3(.123)*(wisp-.45);
   vec3 pearl=mix(vec3(.756,1.,.968),vec3(1.,.853,.692),dusk);
   sky=pale+pearl*(.297*pow(a,3.5)+.416*pow(a,22.)+.857*pow(a,171.)+.7*disk);
 }
 gl_FragColor=vec4(sky,1.);
 #include <colorspace_fragment>
 }`}));
 sky.frustumCulled=false;sky.renderOrder=50;scene.add(sky);
 const common=`
 varying vec3 wp;
 varying vec2 panel;
 varying float kind;
 varying float ao;
 uniform sampler2D noiseMap;
 uniform sampler2D turfMap;
 uniform sampler2D stone;
 uniform sampler2D contact;
 uniform float dusk;
 uniform float detailOn,veil;
 uniform vec3 lightDir;
 float tiles(vec2 p,float width){
  vec2 s=abs(fract(p)-.5);
  vec2 ff=max(fwidth(p),vec2(.002));
  vec2 a=smoothstep(vec2(.5-width)-ff*.6,vec2(.5-width)+ff*.6,s);
  return max(a.x,a.y)*(1.-smoothstep(.075,.56,max(ff.x,ff.y)));
 }
 `;
 const begin=`
 vec3 pos=wp;
 float dist=length(cameraPosition-wp);
 float hd=detailOn*(1.-smoothstep(52.,152.,dist));
 // Differentiate camera-relative coordinates. Subtracting two positions
 // hundreds of metres from the origin made reflected edges sparkle badly
 // at short range. The inverse camera rotation restores world alignment.
 vec3 normW=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))*mat3(viewMatrix));
 vec3 an=abs(normW);
 vec2 coord=an.y>.65?wp.xz:vec2(an.z>an.x?wp.x:wp.z,wp.y);
 vec3 tex=texture2D(noiseMap,coord*.17).rgb-.5;
 float low=texture2D(noiseMap,coord*.028).r-.5;
 float high=texture2D(noiseMap,coord*1.17).g-.5;
 vec3 C=diffuseColor.rgb;
 float fres=pow(1.-clamp(dot(normalize(cameraPosition-wp),normW),0.,1.),4.);
 `;
 const city=`
 if(kind>16.5){
   C*=.975+.103*tex.r+.09*low;
 }else if(kind>15.5){
   vec2 grainUV=vec2((wp.x+wp.z)*2.,wp.y*.23);
   float fibre=texture2D(noiseMap,grainUV*.21).r-.5;
   C*=.935+fibre*.42+tex.g*.16+high*.065;
 }else if(kind>14.5){
   vec2 roofUV=vec2(dot(wp.xz,vec2(.731,.682)),wp.y*3.25);
   C*=.93+.37*low+tex.g*.19+.14*tex.r;
   C*=1.-.35*tiles(roofUV*vec2(6.,1.),.05)*hd;
 }else if(kind>13.5){
   vec3 sight=normalize(wp-cameraPosition),R=reflect(sight,normW);
   float alt=max(0.,R.y);
   vec2 cloudUV=R.xz/(alt+.24);
   float cloudy=texture2D(noiseMap,cloudUV*.126).r*.74+texture2D(noiseMap,cloudUV*.32).r*.26;
   vec3 haze=mix(vec3(.50,.642,.725),vec3(.89,.51,.24),dusk);
   vec3 sky=mix(haze,mix(vec3(.057,.161,.315),vec3(.15,.19,.32),dusk),sqrt(alt));
   sky=mix(sky,mix(vec3(.893,.904,.92),vec3(.96,.615,.44),dusk),smoothstep(.47,.675,cloudy)*.64);
   float mill=smoothstep(.02,.235,alt+.56*(texture2D(noiseMap,vec2(R.x-R.z,alt)*vec2(1.08,.16)).r-.54));
   vec3 reflection=mix(vec3(.034,.061,.066),sky,mill);
   float sunspot=pow(max(0.,dot(R,lightDir)),147.);
   float glare=pow(max(0.,dot(R,lightDir)),14.);
   C=C*.42+reflection*(.54+.62*fres)*vec3(.71,.882,1.)+vec3(1.,.88,.62)*(sunspot*.76+glare*.13);
   // Per-pane tint and a low band of reflected foliage. The horizon follows
   // the view vector so it does not slide with a moving camera.
   float hill=texture2D(noiseMap,R.xz*.41).r-.49;
   float crown=texture2D(noiseMap,R.xy*2.33).r-.44;
   float below=1.-smoothstep(.062,.118,R.y+.34*hill+.086*crown);
   C=mix(C,C*.59+vec3(.024,.047,.019)*(.68+hill+crown),below*.63);
   // Recessed roller shades behind the lab's folded metal window frames.
   // Project the view 21 cm behind each pane in its local tangent frame.
   if(ao>.001&&ao<.91&&hd>.0&&an.y<.18){
    vec3 right=normalize(cross(vec3(0.,1.,0.),normW));
    vec2 behind=panel+vec2(dot(sight,right),sight.y)*.076/max(.23,-dot(sight,normW));
    vec2 gap=min(behind,1.-behind);
    float inner=smoothstep(-.01,.042,min(gap.x,gap.y));
    float bottom=.346+.62*fract(ao*43.71);
    float down=step(.48,ao)*smoothstep(bottom-.004,bottom+.009,behind.y);
    float seam=1.-smoothstep(.001,.015,abs(behind.y-bottom));
    vec3 fabric=mix(vec3(.14,.163,.156),vec3(.283,.262,.213),fract(137.*ao));
    fabric*=1.-.034*cos(behind.y*151.)*(1.-smoothstep(.008,.035,fwidth(behind.y)));
    C=mix(C,fabric,hd*.72*inner*down);
    C*=1.-hd*(.24*(1.-inner)+.34*seam*step(.48,ao)*inner);
   }
   C*=1.-.19*tiles(panel,.009);
 }else if(kind>10.5){
  if(kind>12.5){
   C=vec3(.065,.118,.070)*(.78+low*.56+tex.r*.57+high*.41);
  }else{
   vec2 a=coord/vec2(.714,.255);a.x+=floor(a.y)*.5;
   float brickSeed=texture2D(noiseMap,(floor(a)+.5)/512.).g-.5;
   float wet=1.-smoothstep(-.97,-.67,wp.y+.11*tex.g+.05*high);
   C=mix(vec3(.267,.241,.195),vec3(.433,.397,.325),step(11.5,kind));
   C*=.95+low*.26+high*.22+tex.g*.34+tex.r*.47+brickSeed*.4;
   C*=1.-tiles(a,.019)*.46;
   C=mix(C,vec3(.056,.109,.034),smoothstep(.24,.72,tex.r+low+.37*wet)*.83);
   C*=1.-wet*.61;
  }
 }else if(kind<.5){
  C*=.975+low*.13+hd*(tex.r*.125+tex.g*.1+high*.069);
  if(an.y<.18&&hd>.0&&C.r>.385&&wp.y>.215){
   float streak=texture2D(noiseMap,coord*vec2(.456,.049)).r-.49;
   float micro=texture2D(aggregate,coord*.386).g-.5;
   float patina=.12*streak+.13*low+.092*micro;
   C*=1.+hd*(patina-(1.-smoothstep(.225,1.25,wp.y+.58*streak))*.22);
  }
  // The original paint is a thin mesh above the asphalt. Chip the paint
  // using the same aggregate as the road so worn edges meet the surface.
  if(hd>.0&&wp.y>.229&&wp.y<.269&&C.r>.68&&C.g>.43&&an.y>.98){
   vec3 chip=texture2D(aggregate,wp.xz*.141).rgb;
   float flecks=smoothstep(.615,.88,chip.g+.36*tex.r+.13*low);
   float fade=clamp(.093+.37*tex.r+.31*low+.56*flecks+.37*chip.b,.014,.96);
   C=mix(C,vec3(.209,.201,.189),hd*fade);
  }
  if(an.y<.2&&wp.y>.6&&C.r>.42)C*=1.-tiles(coord/vec2(1.2,.62),.005)*hd*.10;
 }else if(kind<1.5){
  float mott=texture2D(noiseMap,coord*.052).r;
  float grassTone=texture2D(noiseMap,coord*.31+tex.rb*.026).r-.5;
  float dry=smoothstep(.48,.80,mott+grassTone*.46+tex.r*.24);
  C=mix(vec3(.078,.150,.033),vec3(.216,.302,.066),mott);
  C=mix(C,vec3(.32,.308,.086),dry*.56);
  C*=.98+tex.g*.28+tex.b*.43+tex.r*.49+low*.32+grassTone*.49;
  // Soft contact below the two long clipped hedges flanking the pool.
  if(wp.z>489.&&wp.z<531.&&abs(wp.x-547.)<18.){
   vec2 rel=mat2(.999635,.026997,-.026997,.999635)*(wp.xz-vec2(548.24,564.35));
   vec2 edge=max(vec2(abs(abs(rel.x)-12.94),abs(rel.y+54.68))-vec2(.503,18.78),vec2(0.));
   C*=.51+.49*smoothstep(.00,.655,length(edge));
  }
  if(hd>.0){
   vec2 lawnUV=coord*vec2(.295,.33)+tex.rb*.023;
   float blade=texture2D(turfMap,lawnUV).r-.515;
   float clump=texture2D(turfMap,mat2(.53,.36,-.36,.53)*lawnUV).g-.515;
   C*=1.+hd*(blade*.65+clump*.41+high*.16);
  }
 }else if(kind<2.5){
  C=pavedSurface(C,coord,tex,low,high,hd);
 }else if(kind<3.5){
  vec2 p=wp.xz*vec2(.07,1.2);float f=texture2D(noiseMap,p).r-.5;
  C=mix(vec3(.034,.136,.139),mix(vec3(.26,.54,.73),vec3(.97,.57,.22),dusk),.27+f*.36+fres*.52+tex.b*.18);
 }else if(kind<4.5){
  C=asphalt(wp.xz,tex,low,hd);
 }else if(kind<5.5){
  vec2 b=coord/vec2(.269,.086);b.x+=mod(floor(b.y),2.)*.5;
  float m=texture2D(noiseMap,(floor(b)+.5)/512.).g-.5;
  C*=.96+(m*.29+tex.g*.195+tex.r*.22)*hd+low*.30;
  C=mix(C,vec3(.45,.36,.29),tiles(b,.033)*.55*hd*(1.-scatter*(1.-smoothstep(29.,91.,dist))));
 }else if(kind>7.5 && kind<8.5){
   // Warm clay tile base and chalk render above the second residential floor.
   float grout=tiles(vec2(coord.x*8.2,wp.y*4.1),.018);
   vec3 terra=mix(vec3(.62,.345,.156),vec3(.468,.164,.111),step(.5,fract(floor(wp.x/95.)*.5+floor(wp.z/51.)*.5)));
   if(wp.z< -625.&&wp.z> -662.&&wp.x>221.&&wp.x<340.)terra=vec3(.54,.189,.115);
   float line=mod(wp.y-.3,3.032);
   C=mix(terra,vec3(.827,.795,.706),smoothstep(9.39,9.44,wp.y));
   if(wp.y<.52||line<.43||wp.y>21.5)C=vec3(.43,.389,.329);
   C*=(.96+tex.r*.14+tex.g*.1+low*.16)*(1.-grout*hd*.19);
   C*=.85+.15*smoothstep(.12,.53,line);
 }else if(kind>8.5 && kind<9.5){
   vec2 q=coord/vec2(.296,.105);q.x+=mod(floor(q.y),2.)*.5;
   C=vec3(.167,.151,.133)*(.96+tex.r*.26+tex.g*.25+low*.34+(texture2D(noiseMap,(floor(q)+.5)/512.).g-.5)*.51);
   C=mix(C,vec3(.388,.34,.275),tiles(q,.025)*hd*.68*(1.-scatter*(1.-smoothstep(29.,91.,dist))));
 }else{
  vec3 look=reflect(normalize(wp-cameraPosition),normW);
  vec2 q=vec2(look.x+look.z,look.y);
  float a=texture2D(noiseMap,q*.39).r;
  C=mix(C*.48, mix(vec3(.027,.053,.032),mix(vec3(.24,.42,.61),vec3(.93,.45,.20),dusk),smoothstep(.034,.26,q.y+.31*(a-.5))),.44+fres*.55);
  C+=vec3(.02,.032,.041)*tex.r;
  if(kind>9.5){
   vec3 clear=mix(vec3(.025,.076,.068),mix(vec3(.143,.29,.436),vec3(.637,.344,.204),dusk),smoothstep(.042,.31,q.y+.4*(a-.5)));
   C=C*.46+clear*(.33+.21*fres)+vec3(.046,.058,.07)*tex.b;
   C*=.937+.073*sin(wp.y*1.51);
  }else if(kind>6.5){
    vec2 f=abs(panel-.5);
    float frame=step(.471,max(f.x,f.y)) + (1.-step(.010,f.x))+ (1.-step(.013,abs(panel.y-.73)));
    float seed=texture2D(noiseMap,(floor(wp.xz*.24+wp.y*.22)+.5)/512.).g;
    float shade=step(.765,seed)*smoothstep(.47,.53,panel.y)*(.4+.6*seed);
    // Roller blinds are fixed to each window, including when seen from
    // above. The lower edge has a shadow and a narrow metal weight.
    if(ao>.91&&ao<.997&&hd>.0){
     float drop=fract(ao*255.*.382);
     float lip=1.-drop*.8;
     float blind=smoothstep(lip-.012,lip+.006,panel.y);
     float folds=sin(103.*panel.y)*.018*(1.-smoothstep(.007,.029,fwidth(panel.y)));
     vec3 cloth=mix(vec3(.176,.205,.204),vec3(.364,.316,.245),fract(ao*527.));
     C=mix(C,cloth+folds,blind*.77*hd);
     C*=1.-hd*.36*(1.-smoothstep(.003,.026,abs(panel.y-lip)));
    }
    C=mix(C,vec3(.36,.35,.293)*(.78+.22*fract(wp.y*16.)),shade*.37*hd);
    C*=.51+smoothstep(.0,.116,.5-max(f.x,f.y))*.49;
    C=mix(C,vec3(.112,.119,.117),min(1.,frame));
  }
 }
 if(wp.y<.4&&an.y>.65&&abs(kind-3.)>.4){
   float s=texture2D(contact,(wp.xz+vec2(940.,910.))/vec2(1900.,2350.)).r;
   C*=mix(1.,s,.88);
 }
 if(an.y<.5&&kind<10.5)C*=mix(.67,1.,smoothstep(.05,1.95,wp.y));
 `;
 const historic=`
 if(kind<.5){
   C*=.96+tex.r*.25+tex.g*.146+high*.068+low*.134;
   C*=1.-.105*(1.-smoothstep(.2,1.58,wp.y+.4*low))*(1.-an.y);
   if(wp.y<1.7)C*=.86+.14*smoothstep(.1,1.7,wp.y);
 }else if(kind<1.5){
   C=texture2D(stone,panel).rgb*(1.13+tex.r*.17+tex.g*.115+low*.33);
 }else if(kind<2.5){
   C*=1.36+fres*1.1+low*.63;
 }else if(kind<3.5){
   C*=.94+tex.r*.32+tex.g*.14+low*.31;
 }
 C*=.51+.49*ao;
 `;
 // Use the sun's actual shadow map to integrate a small amount of
 // forward scattering between the eye and the first opaque surface.
 const rays=`
 #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
 if(!isOrthographic&&scatter>.5&&dist>1.){
   float fwd=max(0.,dot(lightDir,normalize(wp-cameraPosition)));
   float depth=min(47.,dist);
   vec3 endRay=vDirectionalShadowCoord[0].xyz;
   vec3 nearRay=(sunMatrix*vec4(cameraPosition,1.)).xyz;
   vec3 delta=(endRay-nearRay)*(depth/dist/9.);
   float dith=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
   vec3 samplePt=nearRay+delta*dith;
   float energy=0.;
   for(int j=0;j<9;j++){
     energy+=texture2DCompare(directionalShadowMap[0],samplePt.xy,samplePt.z);
     samplePt+=delta;
   }
   float amount=energy*(.000028+.000059*fwd+.00020*pow(fwd,6.)+.00059*pow(fwd,38.))*depth;
   vec3 shaft=mix(vec3(1.,.856,.602),vec3(1.,.564,.206),dusk);
   outgoingLight+=mix(shaft,vec3(.682,.954,.961),veil)*amount*mix(1.+.7*dusk,1.96,veil);
 }
 #endif
 `;
 const scatter={value:1},sunMatrix={value:new T.Matrix4()};
 // Fade the last few metres of the directional shadow map into the
 // underlying contact map. The sun follows the walker in discrete steps.
 const shadows=T.ShaderChunk.shadowmap_pars_fragment.replace('return shadow;',`
   vec2 margin=abs(shadowCoord.xy-.5);
   #if NUM_DIR_LIGHT_SHADOWS == 2
   return shadow;
   #else
   return mix(shadow,1.,smoothstep(.403,.495,max(margin.x,margin.y)));
   #endif

 `);
 // Intersect a room in the pane's local metre coordinates. A separate
 // near plane carries the roller blind. Real transparent fronts (including
 // the dining rooms), curtain-wall portals and narrow edges opt out.
 const roomShader=`
 float roomRect(vec2 p,vec2 center,vec2 halfSize,float aa){
  vec2 q=abs(p-center)-halfSize;
  return 1.-smoothstep(-aa,aa,max(q.x,q.y));
 }
 vec4 insidePane(vec3 point,vec3 normal,vec2 uv,float code,bool sash){
  // Recover both metric tangent axes from the mesh UVs. This covers
  // opposite walls, rotated buildings, oblique returns and folded bays.
  vec2 tx=dFdx(uv),ty=dFdy(uv);
  vec3 px=dFdx(point),py=dFdy(point);
  float det=tx.x*ty.y-tx.y*ty.x;
  if(abs(det)<1.e-10)return vec4(0.);
  vec3 U=(px*ty.y-py*tx.y)/det,V=(py*tx.x-px*ty.x)/det;
  vec2 size=vec2(length(U),length(V));
  if(min(size.x,size.y)<.636||max(size.x,size.y)>4.95||abs(V.y)<.8*size.y)return vec4(0.);
  vec3 eye=normalize(point-cameraPosition);
  vec2 ray=vec2(dot(eye,U)/size.x,eye.y)/max(.145,-dot(eye,normal));
  float aa=clamp(.59*(length(px)+length(py)),.008,.084);
  vec2 pos=(uv-.5)*size;
  if(V.y<0.)pos.y=-pos.y;
  pos.y+=size.y*.5;
  bool dining=!sash&&code>.91;
  float sill=dining?.822:sash?.84:.163;
  pos.y+=sill;
  float top=size.y+sill+.204,halfW=size.x*.5+.281;
  // Seed each space from its fixed code, never from the fragment position.
  float variation=code;
  if(sash&&code>.997){
   vec3 origin=floor(point-U*uv.x-V*uv.y+.5);
   variation=fract(dot(origin,vec3(.719,.374,.237)));
  }
  float A=fract(variation*53.17),B=fract(variation*19.91),C=fract(variation*113.11);
  float lampsOn=dusk*(dining?.49+.47*A:sash?step(.052,code)*step(code,.909):step(code,.185));
  float deep=3.29+1.88*C;
  vec2 toEdge=vec2(halfW-sign(ray.x)*pos.x,ray.y>0.?top-pos.y:pos.y);
  vec2 limits=toEdge/max(abs(ray),vec2(.0001));
  float depth=min(deep,min(limits.x,limits.y));
  vec2 p=pos+ray*depth;
  vec3 wall=mix(vec3(.106,.135,.145),vec3(.174,.152,.122),B);
  vec3 wood=mix(vec3(.178,.109,.056),vec3(.263,.194,.118),C);
  vec3 dark=vec3(.023,.031,.036);
  vec3 inside;
  float light=0.;
  if(depth>=deep-.001){
   // Back wall, cupboard doors and a shaded recess over the worktop.
   float rack=roomRect(p,vec2((A-.5)*halfW,.984),vec2(halfW*.52,.936),aa);
   float shelves=step(.1,fract((p.y+.129)*2.26))*step(.045,fract((p.x+.21)*1.57));
   inside=mix(wall,wood*(.34+.39*shelves),rack);
   inside*=.81+.19*smoothstep(.06,.493,min(halfW-abs(p.x),top-p.y));
  }else if(limits.x<limits.y){
   inside=wall*(.57+.25*(1.-depth/deep));
   inside*=.65+.35*smoothstep(.06,.213,min(p.y,top-p.y));
  }else if(ray.y>0.){
   inside=wall*1.09;
   vec2 lamp=vec2(abs(p.x)-halfW*.439,depth-deep*.554);
   light=roomRect(lamp,vec2(0.),vec2(.078,.653),aa);
   inside*=.87+.13*smoothstep(.015,.074,abs(fract(depth*.932)-.5));
  }else{
   inside=wood*(.28+.17*(1.-depth/deep));
  }
  // Furniture at two distances supplies parallax distinct from the wall.
  float deskZ=.739+A*1.076,x=(B-.5)*size.x*.452;
  float width=min(.743+.489*B,halfW*.825);
  if(depth>deskZ+.55&&(dining||B>.181)){
   vec2 q=pos+ray*(deskZ+.55);
   q.x=dining?abs(q.x-x)-width*.477:q.x-x+.183;
   float chair=roomRect(q,vec2(0.,.778+C*.184),vec2(.232,.298),aa);
   float leg=roomRect(q,vec2(0.,.336),vec2(.047,.295),aa);
   vec3 vinyl=dining?mix(vec3(.076,.233,.109),vec3(.39,.177,.049),B):mix(dark,wall*.535,C);
   inside=mix(inside,vinyl,max(chair,leg));
  }
  if(depth>deskZ){
   vec2 q=pos+ray*deskZ;
   float desk=roomRect(q,vec2(x,.788),vec2(width,.057),aa);
   float feet=roomRect(vec2(abs(q.x-x),q.y),vec2(width-.118,.382),vec2(.042,.368),aa);
   float worktop=0.;
   if(ray.y<-.001){
    float t=(.845-pos.y)/ray.y;
    worktop=roomRect(vec2(pos.x+ray.x*t,t),vec2(x,deskZ+.328),vec2(width,.328),aa);
   }
   inside=mix(inside,dark,feet);
   inside=mix(inside,wood*(dining?1.58:1.)*(1.+.28*worktop),max(desk,worktop));
   if(!dining&&C>.556){
    vec2 screen=vec2(x+(.5-A)*.723,1.096+.172*B);
    float monitor=roomRect(q,screen,vec2(.261+.112*B,.182),aa);
    float stem=roomRect(q,vec2(screen.x,.947),vec2(.046,.123),aa);
    inside=mix(inside,dark,max(stem,monitor));
   }
  }
  // The fabric is just behind the frame. Its shadow and weighted hem
  // shift over the sill independently of the room and street reflection.
  vec2 blind=pos+.174*ray;
  float drop=dining?step(.645,C)*(.13+.433*A):sash?step(.91,code)*step(code,.997)*(.21+.651*A):step(.492,code)*(.155+.721*A);
  float lip=sill+size.y*(1.-drop);
  float shade=smoothstep(lip-aa,lip+aa,blind.y)*step(.01,drop);
  float fold=.046*cos(blind.y*122.)*(1.-smoothstep(.012,.043,aa));
  float seam=1.-smoothstep(.014,.019+aa,abs(blind.y-lip));
  vec3 cloth=mix(vec3(.196,.227,.216),vec3(.327,.296,.238),B)*(1.+fold-.493*seam);
  inside=mix(inside,cloth,.918*shade);
  vec2 gap=min(vec2(size.x*.5-abs(blind.x),blind.y-sill),vec2(1.,sill+size.y-blind.y));
  inside*=.518+.482*smoothstep(-.047,.137,min(gap.x,gap.y));
  vec3 lampHue=mix(vec3(1.,.68,.375),vec3(.884,.913,.956),A);
  inside*=mix(vec3(.672+.601*A),vec3(.194,.181,.181),dusk)+lampsOn*lampHue*1.49;
  inside+=lampHue*(light*(.21+.803*lampsOn)*(1.-.948*shade)+lampsOn*(.118+.081*B));
  float pane=1.;
  if(sash){
   vec2 f=abs(uv-.5);
   pane=(1.-smoothstep(.437,.472,max(f.x,f.y)))*smoothstep(.01,.022,f.x)*smoothstep(.013,.027,abs(uv.y-.73));
  }
  return vec4(inside,pane*.842);
 }
 `;
 const windows=`
 // The broad historical panes have metric UVs. Mask 14.25 marks
 // complete bays including the fan, so the light stops at the frame.
 if(kind>14.2&&kind<14.3&&an.y<.18){
  float lightOn=max(veil*.76,dusk);
  float fabric=.87+.09*sin(13.*panel.x)+.038*cos(panel.y*6.4);
  float level=smoothstep(1.8,8.5,wp.y);
  outgoingLight+=vec3(1.,.457,.131)*lightOn*fabric*(.571+.32*level)*(.93-.57*fres);
 }
 float depthFade=scatter*(1.-smoothstep(29.,84.,dist));
 bool roomSash=abs(kind-7.)<.05;
 bool roomBay=abs(kind-14.)<.05&&ao>.001&&ao<.997;
 if(depthFade>.001&&an.y<.18&&(roomBay||roomSash)){
   vec4 room=insidePane(wp,normW,panel,ao,roomSash);
   outgoingLight=mix(outgoingLight,room.rgb,room.a*depthFade);
 }

 if(dusk>.5&&abs(kind-14.)<.05&&ao>.001&&ao<.185){
   vec2 edge=min(panel,1.-panel);
   float glow=smoothstep(.008,.077,min(edge.x,edge.y));
   outgoingLight+=mix(vec3(.98,.64,.34),vec3(.86,.87,.78),fract(ao*75.))*glow*
    (.085+.28*ao)*(.71+.68*panel.y)*(1.-depthFade);
 }
 if(dusk>.5 && abs(kind-7.)<.1 && ao<.91 && ao>.05){
   vec2 d=abs(panel-.5);
   float visible=1.-smoothstep(.429,.48,max(d.x,d.y));
   visible*=smoothstep(.005,.022,d.x)*smoothstep(.009,.028,abs(panel.y-.73));
   vec3 lamp=mix(vec3(1.,.502,.186),vec3(1.,.827,.568),ao);
   outgoingLight+=lamp*visible*(.107+.302*ao)*(.66+panel.y*.53)*(1.-depthFade);
 }
 `;
 const studio=createStudio(T,scene,renderer,lighting,scatter);
 const glass=createGlassViews(T,renderer,sky,scatter,fine);
 function shader(isDetail){
  const mat=new T.MeshPhongMaterial({vertexColors:true,flatShading:!isDetail,side:T.DoubleSide,specular:0x101010,shininess:21});
  mat.extensions={derivatives:true};
  mat.customProgramCacheKey=()=>isDetail?'heritage':'campus';
  mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{veil,wind,scatter,sunMatrix,turfMap:{value:turfMap},noiseMap:{value:grains},contact:{value:shadowtex},stone:{value:masonry},dusk:lighting,detailOn:fine,lightDir:dir});
    s.vertexShader='attribute float mask; attribute float occ; varying vec3 wp; varying vec2 panel; varying float kind; varying float ao;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    wp=(modelMatrix*vec4(position,1.)).xyz; panel=uv; kind=mask;ao=occ;`);
    if(!isDetail)Object.assign(s.uniforms,{aggregate,surroundings},glass.uniforms);
    const outdoor=isDetail?'':(glass.supported?'#define CAMPUS_WINDOW_VIEW\n':'')+streetShader+reflectedStreet+roomShader;
    s.fragmentShader=(isDetail?'':'#define CAMPUS_BREEZE\nuniform vec2 wind;\n')+'uniform mat4 sunMatrix;uniform float scatter;\n'+common+outdoor+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    ${begin}
    ${isDetail?historic:city}
    diffuseColor.rgb=max(C,vec3(.001));`).replace('#include <shadowmap_pars_fragment>',shadows)
      .replace('#include <opaque_fragment>',(isDetail?'':windows+reflectedLight)+rays+'\n#include <opaque_fragment>');
    applyCampusFinish(T,s,isDetail,studio);
  };
  return mat
 }
 const cityMat=shader(false),stoneMat=shader(true);
 function geoColors(g,n,c){
  let buf=new T.InterleavedBuffer(c,4);
  g.setAttribute('color',new T.InterleavedBufferAttribute(buf,3,0,true));g.setAttribute('mask',new T.InterleavedBufferAttribute(buf,1,3,false))
 }
 function add(g,mat,cast=true){
   g.computeBoundingSphere();
   const mesh=new T.Mesh(g,mat);mesh.receiveShadow=true;mesh.castShadow=cast;scene.add(mesh);return mesh
 }
 {
  let a=d.campus,view=new DataView(a),cursor=0;
  const next=()=>{let x=view.getUint32(cursor,true);cursor+=4;return x}
  let n=next();
  for(let i=0;i<n;i++){
   const nv=next(),ni=next(),id=next(),g=new geo();
   let ps=new Float32Array(a,cursor,3*nv);cursor+=12*nv;
   let co=new Uint8Array(a,cursor,4*nv);cursor+=4*nv;
   const uv=new Uint8Array(a,cursor,2*nv);cursor=(cursor+2*nv+3)&~3;
   const indices=nv<65536?new Uint16Array(a,cursor,ni):new Uint32Array(a,cursor,ni);cursor=(cursor+indices.byteLength+3)&~3;
   g.setAttribute('position',new att(ps,3));g.setIndex(new att(indices,1));geoColors(g,nv,co);
   g.setAttribute('uv',new att(uv,2,true));
   const norms=new Int8Array(3*nv);for(let j=1;j<norms.length;j+=3)norms[j]=127;
   g.setAttribute('normal',new att(norms,3,true));
   const occ=new Uint8Array(nv).fill(255);
   // The plain campus mesh has a spare occlusion channel. Assign complete
   // window quads one stable room tint, excluding curtain walls and doors.
   if(id>=6)for(let j=0;j+3<nv;j++){
    const k=3*j;
    if(co[j*4+3]!==7||co[j*4+15]!==7||ps[k+1]<1.1||
       ps[k+1]!==ps[k+4]||ps[k+7]!==ps[k+10]||ps[k+7]<=ps[k+1])continue;
    const width=Math.hypot(ps[k+3]-ps[k],ps[k+5]-ps[k+2]);
    if(width>.77&&width<3.4&&ps[k+7]-ps[k+1]<3.6){
     const phase=Math.sin(3.75*ps[k]+13.6*ps[k+1]+1.67*ps[k+2])*392.71;
     const choice=phase-Math.floor(phase);
     if(choice<.217)occ.fill(27+893*choice,j,j+4);
     else if(choice<.596)occ.fill(233+Math.floor((choice-.217)*54),j,j+4)
    }
    j+=3
   }
   g.setAttribute('occ',new att(occ,1,true));
   if(id===3)trimZijingCrossing(id,g);
   if(id===12)removeOldBlocks(T,g);
   // Conceal the old flat-roof equipment where the gym and library now
   // have sloping roofs. Leave surrounding structures and wall caps intact.
   if(id===12){
    const p=g.attributes.position;
    for(let j=0;j<nv;j++){
     const x=p.getX(j),y=p.getY(j),z=p.getZ(j);
     if(y>11.05&&z>24&&z<34&&((x>-444&&x< -434)||(x> -410&&x< -401)))p.setY(j,11);
     if(y>13.55&&x> -76&&x< -66&&z>50&&z<60)p.setY(j,13.45)
    }
   }
   tintStudentCenter(id,ps,co);tintManagement(id,ps,co);
   // Limit adjustments to the original limestone and inset panels of
   // the central building, retaining the encoded window and trim masks.
   if(id===6)for(let j=0;j<nv;j++){
    const x=ps[3*j],z=ps[3*j+2],k=j*4;
    if(x<489||x>600||z<347||z>413||co[k+3]!==0)continue;
    if(co[k]===212&&co[k+1]===173)co.set([181,163,135],k);
    if(co[k]===239&&co[k+1]===222)co.set([226,213,187],k)
   }
   const m=add(g,cityMat,id>=4);
   if(id<6)ground.push(m);else builds.push(m)
  }
 }
 for(let [m,x,y,z,r] of [['SecondGate',-148,.20,476,.03],['Auditorium',-148,.20,173,.055]]){
   const a=d[m],header=new Uint32Array(a,0,2);let [n,k]=header;
   const g=new geo();g.setAttribute('position',new att(new Float32Array(a,8,n*3),3));g.setAttribute('normal',new att(new Float32Array(a,8+12*n,n*3),3));
   g.setIndex(new att(new Uint32Array(a,8+24*n,k),1));let p=8+24*n+k*4;
   g.setAttribute('uv',new att(new Float32Array(a,p,2*n),2));geoColors(g,n,new Uint8Array(a,p+8*n,4*n));g.setAttribute('occ',new att(new Uint8Array(a,p+12*n,n),1,true));
   const mesh=add(g,stoneMat);mesh.position.set(x,y,z);mesh.rotation.y=r;details.push(mesh)
 }
 studio.mount(cityMat);studio.init(assets);
 const plaza=new T.Group();plaza.position.set(-148,.225,476);plaza.rotation.y=.03;scene.add(plaza);
 const marking=new T.MeshLambertMaterial({color:0xc19145,side:T.DoubleSide});
 function mark(x,z,w,l,r=0){
  let p=new T.Mesh(new T.PlaneGeometry(w,l),marking);
  p.rotation.order='YXZ';p.rotation.x=-Math.PI/2;p.rotation.y=r;p.position.set(x,.007,z);p.receiveShadow=true;plaza.add(p)
 }
 for(let i=-4;i<=4;i++){mark(i*2.18,6.02,.064,9.35,.785);mark(i*2.18,6.02,.064,9.35,-.785)}
 mark(0,2.7,24,.105);mark(0,9.33,24,.105);
 // Thin slabs form a level approach to the front elevation.
 function paving(root,w,D,x,y,z,kind,rot=0){
   const g=new T.PlaneGeometry(w,D);g.rotateX(-Math.PI/2);
   g.setAttribute('color',new att(new Uint8Array([194,182,155,194,182,155,194,182,155,194,182,155]),3,true));
   g.setAttribute('mask',new att(new Uint8Array(4).fill(kind),1));g.setAttribute('occ',new att(new Uint8Array(4).fill(255),1,true));
   const m=new T.Mesh(g,cityMat);m.receiveShadow=true;m.rotation.y=rot;m.position.set(x,y,z);root.add(m)
 }
 paving(plaza,11.5,5.2,0,.0001,.02,2);
 paving(plaza,26.2,6.82,0,-.002,6.04,4);
 paving(scene,19,5.8,-146.47,.228,201.3,2,.055);
 // Extend the terrain behind the perimeter without covering the recessed river.
 const outside=new T.MeshLambertMaterial({color:0x89916d});
 const water=new Uint8Array(2048*2560),flow=new Uint8Array(d.flow);
 for(let n=0;n<water.length;n++)water[n]=flow[n*4+3];
 const waterMask=texture(water,2048,2560,T.RedFormat,false);
 outside.onBeforeCompile=s=>{
   s.uniforms.waterMask={value:waterMask};
   s.vertexShader='varying vec2 landUV;\n'+s.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\nlandUV=(vec2(position.x,-position.y)+vec2(940.,910.))/vec2(1900.,2350.);');
   s.fragmentShader='uniform sampler2D waterMask;varying vec2 landUV;\n'+s.fragmentShader.replace('#include <color_fragment>',
    '#include <color_fragment>\nif(texture2D(waterMask,landUV).r>.02)discard;');
 };
 const base=new T.Mesh(new T.PlaneGeometry(8000,8000),outside);
 base.rotation.x=-Math.PI*.5;base.position.y=-.16;base.receiveShadow=true;scene.add(base);
 function update(x,z,bird,size,cam,quality){
   studio.update(x,z,bird);
   // The pond renders before updateGlass. Never reuse a previous camera's
   // projected window image inside the pond's own reflection.
   if(glass.supported)glass.uniforms.glassGain.value=0;
   for(let m of builds){
    const b=m.geometry.boundingSphere,rr=(quality==='low'?279:1060)+b.radius;
    m.visible=bird||((b.center.x-x)**2+(b.center.z-z)**2<rr*rr)
   }
   for(let m of details)m.visible=bird||((m.position.x-x)**2+(m.position.z-z)**2<(quality==='low'?252:980)**2);
   plaza.visible=!bird&&Math.abs(x+148)<100&&Math.abs(z-476)<100;
   scatter.value=!bird&&quality==="high"?1:0;sky.visible=!bird;sky.position.copy(cam.position);
   fine.value=bird&&size>600?0:1
 }
 // Sealed dining windows occupy the high range of the same normalized
 // attribute. Keep the separate transparent fronts and modelled seats.
 let markedDining=false;
 function diningWindows(){
  scene.traverse(m=>{
   if(!m.isMesh||m.material!==cityMat||!m.parent.name.endsWith(' · 食堂')||!m.name.endsWith(' · 楼体'))return;
   const {position:p,mask,occ,uv}=m.geometry.attributes;
   for(let i=0;i+3<mask.count;i++){
    if(mask.getX(i)!==14||uv.getX(i)||uv.getY(i)||p.getY(i+2)-p.getY(i)<2.29)continue;
    if(mask.getX(i+3)!==14||p.getY(i)!==p.getY(i+1)||p.getY(i+2)!==p.getY(i+3))continue;
    const n=Math.floor(p.getX(i)*97+p.getZ(i)*141+p.getY(i)*269);
    occ.array.fill(233+Math.abs(n)%21,i,i+4);
    i+=3
   }
   occ.needsUpdate=true
  });
  markedDining=true
 }
 return {update,updateGlass:glass.update,setWind(time,strength){wind.value.set(time,strength)},setSurroundings(forest,highQuality){
   studio.setQuality(highQuality);
   if(!highQuality)glass.release();
   if(highQuality&&!markedDining)diningWindows();
   if(highQuality&&!surroundings.value)surroundings.value=reflectionAtlas(T,builds,forest);
   if(!highQuality&&surroundings.value){surroundings.value.dispose();surroundings.value=null}
  },
  setLight(v,vec,shadow,mist){veil.value=+mist;if(shadow)sunMatrix.value=shadow.matrix;
   skyHorizon.value.set(v?0xffcf9e:0xe3edef);skyHigh.value.set(v?0x526493:0x306fa9);
   lighting.value=+v;sunDir.copy(vec).normalize();
 }}
}
