// Optional high-detail layer. Base buildings and collision always stay in the
// world. Load on the first high-quality walk, even when starting on a phone.
async function loadStudio(){
 const maps=['red_brick','asphalt_02','granite_tile','painted_plaster_wall'];
 const names=maps.flatMap(n=>['diff','nor_gl','rough'].map(t=>'materials/'+n+'_'+t+'_1k'));
 return Promise.all([getData('landmarks'),...names.map(imageOf)])
}
function studioMaps(T,images,n,renderer){
 // Two array samplers for all twelve images. Preserve encoded albedo for
 // calibration against the existing linear paints. G is OpenGL +Y.
 const canvas=document.createElement('canvas');canvas.width=canvas.height=n;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});
 ctx.translate(0,n);ctx.scale(1,-1);
 const read=img=>{ctx.drawImage(img,0,0,n,n);return ctx.getImageData(0,0,n,n).data};
 const bytes=n*n*4;
 const color=new Uint8Array(bytes*4),normal=new Uint8Array(bytes*4);
 for(let l=0;l<4;l++){
  color.set(read(images[3*l]),l*bytes);
  const nr=read(images[3*l+1]),rough=read(images[3*l+2]);
  for(let j=0;j<bytes;j+=4)nr[j+2]=rough[j];
  normal.set(nr,l*bytes)
 }
 canvas.width=canvas.height=1;
 return [color,normal].map(data=>{
  const tex=new T.DataArrayTexture(data,n,n,4);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;
  tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  tex.generateMipmaps=true;tex.needsUpdate=true;
  return tex
 })
}
function createStudio(T,scene,renderer,lighting,scatter){
 const enabled=renderer.capabilities.isWebGL2&&renderer.capabilities.maxTextures>=12;
 const frames=Array.from({length:4},()=>new T.Matrix4()),items=[];
 const uniforms={siteFromWorld:{value:frames},fieldDims:{value:new T.Vector3()},
    studioLive:{value:0},indirectField:{value:null},grainColor:{value:null},grainNR:{value:null}};
 let active=false,loading=false,resources=null,material;
 function unpack([buf,...photos]){
  const len=new DataView(buf).getUint32(0,true);
  const header=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,len)));
  const {size:[X,Y,Z],entries}=header;
  if(header.version!==1||entries.length!==4)throw Error('Landmark format mismatch');
  uniforms.fieldDims.value.set(X,Y,Z);
  const srgb=Float32Array.from({length:256},(_,i)=>new T.Color().setRGB(i/255,0,0,T.SRGBColorSpace).r);
  let p=4+len;
  entries.forEach(({tag,origin:[x,y,z,yaw],box:[a,b,c,u,v,w],nv,nt},i)=>{
   const g=new T.BufferGeometry(),A=T.BufferAttribute;
   g.setAttribute('position',new A(new Float32Array(buf,p,nv*3),3));p+=12*nv;
   const paint=new Uint8Array(buf,p,nv*4);p+=4*nv;
   const tint=new Float32Array(3*nv),mask=new Uint8Array(nv);
   for(let j=0;j<nv;j++){
    for(let k=0;k<3;k++)tint[j*3+k]=srgb[paint[j*4+k]];
    mask[j]=paint[j*4+3]
   }
   g.setAttribute('color',new A(tint,3));
   g.setAttribute('mask',new A(mask,1));
   g.setAttribute('occ',new A(new Uint8Array(nv).fill(255),1,true));
   g.setAttribute('uv',new A(new Float32Array(nv*2).fill(.5),2));
   g.setIndex(new A(new Uint32Array(buf,p,nt*3),1));p+=nt*12;
   g.computeVertexNormals();g.computeBoundingSphere();
   const mesh=new T.Mesh(g,material);
   mesh.position.set(x,y,z);mesh.rotation.y=yaw;mesh.updateMatrix();
   mesh.name='Blender · '+tag;mesh.visible=false;mesh.castShadow=mesh.receiveShadow=true;
   frames[i].copy(mesh.matrix).invert().premultiply(new T.Matrix4().makeTranslation(-a,-b,-c))
    .premultiply(new T.Matrix4().makeScale(1/(u-a),1/(v-b),1/(w-c)));
   items.push([mesh,[156,225,328,226][i]])
  });
  if(buf.byteLength-p!==8*X*Y*Z*entries.length)throw Error('Landmark lighting length mismatch');
  const field=new T.Data3DTexture(new Uint8Array(buf,p),2*X,Z,Y*entries.length);
  field.magFilter=field.minFilter=T.LinearFilter;field.needsUpdate=true;
  const textures=studioMaps(T,photos,isTouch?512:1024,renderer);
  resources=[field,...textures];
  for(const [mesh] of items)scene.add(mesh)
 }
 function bind(){
  if(!resources)return;
  uniforms.studioLive.value=+active;
  ['indirectField','grainColor','grainNR'].forEach((name,i)=>{
   const u=uniforms[name];
   if(active){
    if(!u.value){u.value=resources[i];u.value.needsUpdate=true}
   }else if(u.value){u.value.dispose();u.value=null}
  })
 }
 function setQuality(high){
  if(!enabled)return;
  active=high;
  if(resources){bind();return}
  if(high&&!loading){
   loading=true;
   loadStudio().then(data=>{unpack(data);bind();drawSoon(true)})
    .catch(e=>console.warn('地标精细层未载入，保留基础模型',e))
  }
 }
 return {enabled,uniforms,setQuality,
  mount(mat){material=mat;mat.userData.studioTrim=trim},
  init(assets){if(enabled&&assets)unpack(assets)},
  update(x,z,bird){
   for(const [mesh,r] of items){
    const was=mesh.visible;
    const d2=(mesh.position.x-x)**2+(mesh.position.z-z)**2;
    mesh.visible=!!resources&&active&&!bird&&d2<(r+(was?12:0))**2;
    if(mesh.visible!==was)renderer.shadowMap.needsUpdate=true
   }
  }};
 // The architectural trim is instanced. Use the same local irradiance as
 // the city shell, including the world transform of each window or column.
 function trim(mat){
  if(!enabled)return;
  mat.customProgramCacheKey=()=> 'landmarkTrim';
  mat.onBeforeCompile=s=>{
   Object.assign(s.uniforms,uniforms,{studioDusk:lighting,studioWalk:scatter});
   s.vertexShader='varying vec3 studioPosition;\n'+s.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    studioPosition=(modelMatrix * instanceMatrix * vec4(transformed,1.)).xyz;
   `);
   s.fragmentShader=studioField+`varying vec3 studioPosition;
    uniform float studioDusk,studioWalk;
   `+s.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
    float weight=studioLive*studioWalk*(1.-smoothstep(29.,91.,length(cameraPosition-studioPosition)));
    if(weight>.0){
     vec3 faceN=normalize(normal*mat3(viewMatrix));
     vec4 flux=siteLight(studioPosition,faceN,studioDusk,weight);
     reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse,
       reflectedLight.indirectDiffuse*flux.a+diffuseColor.rgb*flux.rgb,weight);
    }`)
  }
 }
}
// Each Y slice occupies an X/Z plane with the two times packed side by
// side. Invert the quadratic height distribution used by bounce.cpp.
const studioField=`
uniform highp sampler3D indirectField;
uniform mat4 siteFromWorld[4];
uniform vec3 fieldDims;
uniform float studioLive;
vec4 siteLight(vec3 pos,vec3 normalW,float sunset,inout float weight){
 for(int i=0;i<4;i++){
  float bias=i==0?.158:i==1?.335:i==2?.715:.588;
  vec3 q=(siteFromWorld[i]*vec4(pos+normalW*bias,1.)).xyz;
  vec3 edge=min(q,1.-q);
  float margin=min(min(edge.x,edge.z),min(1.-q.y,q.y+.085));
  if(margin<=0.)continue;
  weight*=smoothstep(.0,.064,margin);
  float h=(sqrt(.16+2.4*max(0.,q.y))-.4)/1.2;
  vec3 addr=vec3(q.x,q.z,h)*(fieldDims.xzy-1.)+.5;
  addr.x+=sunset*fieldDims.x;
  addr.z+=float(i)*fieldDims.y;
  vec4 light=texture(indirectField,addr/(fieldDims.xzy*vec3(2.,1.,4.)));
  vec3 tint=mix(vec3(1.28,1.11,.89),vec3(1.34,.657,.354),sunset);
  float ground=.91-.71*normalW.y;
  float sky=.33+.67*pow(light.a,.79);
  return vec4(light.rgb*(255./650.)*tint*ground,sky);
 }
 weight=0.;
 return vec4(0.,0.,0.,1.);
}
`;

// Use the old pigment as the reference white, so a brick in a north
// courtyard keeps its local colour. The photos supply relief and variation.
const studioSamples=`
uniform highp sampler2DArray grainColor;
uniform highp sampler2DArray grainNR;
void sampleGrain(vec2 uv,float layer,out vec3 pigment,out vec3 data){
 pigment=texture(grainColor,vec3(uv,layer)).rgb;
 data=texture(grainNR,vec3(uv,layer)).rgb;
 data.xy=data.xy*2.-1.;
}`;
function studioSurfaces(historic){
 return `
 if(studioLive>.5){
  vec3 albedo,grain;
  bool brickFace=${historic?'abs(kind-1.)<.5':'abs(kind-5.)<.5||abs(kind-9.)<.5'};
  if(brickFace){
   vec2 uv=coord/(kind<6.?vec2(1.614,1.72):vec2(1.776,2.1));
   sampleGrain(uv,0.,albedo,grain);
   vec3 scale=clamp(albedo/vec3(.557,.403,.316),.34,2.);
   float value=dot(scale,vec3(.38,.47,.15));
   vec3 pigment=mix(vec3(value),scale,kind>6.?.034:.385);
   ${historic?`
   // This shell uses white vertices and has its own low-frequency AO.
   diffuseColor.rgb=vec3(.342,.133,.076)*(.51+.49*ao)*(1.04+low*.325)*pow(pigment,vec3(1.64));`
   :`
   diffuseColor.rgb=baseTint*pow(pigment,vec3(1.49));`}
   slope=grain.xy*.754+tex.bg*.047;
   rough=grain.z*.894;f0=vec3(.024);
  }else if(kind<.5){
   sampleGrain(coord/2.62,3.,albedo,grain);
   float v=dot(albedo,vec3(.34,.5,.16))-.647;
   diffuseColor.rgb*=clamp(1.+2.43*v,.64,1.29);
   slope=.43*slope+grain.xy*.785;
   rough=clamp(grain.z-.075+v,.67,.945);
   ${historic?`
   if(abs(wp.x+148.)<10.&&abs(wp.z-476.)<3.&&baseTint.r>.065&&baseTint.r<.26)
      diffuseColor.rgb*=vec3(1.139,1.151,1.156);`:''}
  }${historic?'':`else if(kind>3.5&&kind<4.5){
   // Blend a second orientation and scale so long tar seams never march
   // across a whole avenue. Rotate the tangent-space normal back as well.
   vec2 p=coord*.228;
   vec3 a2,g2;
   mat2 rot=mat2(.808,.589,-.589,.808);
   sampleGrain(p,1.,albedo,grain);
   sampleGrain(rot*p*.831,1.,a2,g2);
   float w=.31+.41*smoothstep(-.27,.29,low+.44*tex.b);
   float v=mix(albedo.g,a2.g,w)-.353;
   diffuseColor.rgb*=clamp(1.+1.56*v,.565,1.62);
   slope=slope*.59+mix(grain.xy,g2.xy*rot,w)*.74;
   rough=mix(rough,mix(grain.z,g2.z,w),.64);
  }else if(kind>1.5&&kind<2.5){
   vec2 tile=coord/vec2(.84,.54);
   if(kind<2.05)tile.x+=.5*mod(floor(tile.y),2.);
   else if(kind<2.15)tile=vec2(panel.x/1.205+.5,panel.y/.804);
   else if(kind<2.35)tile=vec2(panel.x,.18+.64*panel.y+floor(wp.y*5.));
   // Keep the photographed joints inside the cuts already in the model.
   sampleGrain((floor(tile)+.042+.916*fract(tile))*.2,2.,albedo,grain);
   diffuseColor.rgb*=clamp(1.+(albedo.g-.307)*3.91,.68,1.38);
   slope+=grain.xy*1.07;
   rough+=.87*(grain.z-.544);
  }`}
 }
 `
}
