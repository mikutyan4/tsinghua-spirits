// The main building's reflecting pool, on the central axis between the
// two rows of ginkgos. The nine bubbling jets run on a short exhibit cycle.
function createPlaza(T,scene){
 const root=new T.Group(),x0=548.24,z0=564.35,a=.027,C=Math.cos(a),S=Math.sin(a);
 root.name='主楼广场 · 镜面水池';root.position.set(x0,0,z0);root.rotation.y=a;scene.add(root);
 const level=.545,w=11.65,l=19.25,stone=0x313539,grout=0x27292a;
 const matrix=new T.Matrix4(),rgb=new T.Color();
 // Mipmapped mineral flecks in pool-local metres. Continuity across
 // separate coping slabs keeps the narrow returns from stretching.
 const grain=new Uint8Array(128*128);
 let seed=109;
 for(let i=0;i<grain.length;i++)grain[i]=(seed=Math.imul(seed,1664525)+1013904223>>>0)>>>24;
 const chips=new T.DataTexture(grain,128,128,T.RedFormat);
 chips.wrapS=chips.wrapT=T.RepeatWrapping;
 chips.magFilter=T.LinearFilter;chips.minFilter=T.LinearMipmapLinearFilter;
 chips.generateMipmaps=true;chips.needsUpdate=true;
 const granite=new T.MeshPhongMaterial({shininess:46,specular:0x171a1b});
 granite.onBeforeCompile=shader=>{
  shader.uniforms.chips={value:chips};
  shader.vertexShader='varying vec3 apron;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\napron=(instanceMatrix*vec4(position,1.)).xyz;');
  shader.fragmentShader='varying vec3 apron; uniform sampler2D chips;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 st=apron.xz+apron.y*vec2(.67,.94);
    float coarse=texture2D(chips,st*.163).r-.5;
    float grit=texture2D(chips,st*1.21).r-.5;
    float salt=texture2D(chips,st*2.82).r-.5;
    diffuseColor.rgb*=1.+.14*coarse+.34*grit+.52*salt;
    diffuseColor.rgb+=vec3(.071)*smoothstep(.29,.47,salt);
   `);
 };
 const boxes=new T.InstancedMesh(new T.BoxGeometry(),granite,450);
 let n=0;
 function slab(x,y,z,b,h,d,color){
  matrix.makeScale(b,h,d).setPosition(x,y,z);
  boxes.setMatrixAt(n,matrix);boxes.setColorAt(n++,rgb.set(color))
 }
 slab(0,.129,0,29,.17,50,0xabaa9e);
 slab(0,.223,0,2*w+1.4,.056,2*l+1.4,grout);
 slab(0,.34,0,2*w+.71,.18,2*l+.71,stone);
 slab(0,.466,0,2*w,.137,2*l,0x212b30);
 for(const s of [-1,1]){
  // Shadow slot below the lip and a thin highlight on the wet edge.
  for(const [out,y,b,h,c] of [[.149,.504,.024,.046,0x1e262b],[.141,.536,.023,.017,0x64696a],
   [.411,.256,.074,.015,0x151a1d],[.612,.255,.074,.014,0x171a1c],[.726,.225,.043,.026,0xb7b3a8]]){
   slab(s*(w+out),y,0,b,h,2*l+2*out,c);
   slab(0,y,s*(l+out),2*w+2*out-b,h,b,c)
  }
  for(let j=-9;j<=9;j++){
   slab(s*(w+.48),.25,j*(2*l+1.4)/19,.18,.018,2.082,0x757471);
   slab(s*(w+.07),.477,j*(2*l+.25)/19,.14,.135,2.025,j%2?0x42474a:0x4a4e50)
  }
  for(let j=-5;j<=5;j++){
   slab(j*(2*w+.72)/11,.25,s*(l+.49),2.16,.018,.18,0x757471);
   slab(j*(2*w)/11,.477,s*(l+.07),2.10,.135,.14,j%2?0x454b4d:0x3f4446)
  }
  for(let j=-12;j<=12;j++)slab(s*(w+1.73),.217,j*2,2.03,.01,.031,0x736e65);
  for(let j=-6;j<=6;j++)slab(j*2,.217,s*(l+3),.026,.01,5.48,0x736e65);
  for(const x of [13.24,14.31])slab(s*x,.221,0,.025,.01,49.99,0x736e65);
  for(const z of [21.2,22.5,23.8])slab(0,.221,s*z,24.67,.01,.025,0x736e65);
  slab(0,.2265,s*24.685,28.99,.016,.334,0x6b6a66);
  slab(s*14.163,.2265,0,.209,.016,49.014,0x6b6a66)
 }
 // Paired low hedges frame the forecourt and keep the view to the flag open.
 const size=new T.Vector3(),lime=new T.Color(0x637730);
 // A clipped crown has broad shoulders, a gently scalloped top and
 // individual shoots just proud of the cut. The same profile places both.
 const clipped=new T.IcosahedronGeometry(1,1),vertices=clipped.attributes.position;
 const shoulder=v=>Math.sign(v)*Math.pow(Math.abs(v),.56);
 for(let i=0;i<vertices.count;i++){
  const x=vertices.getX(i),y=vertices.getY(i),z=vertices.getZ(i);
  const k=1+.027*Math.sin(x*15+y*13+z*17);
  vertices.setXYZ(i,x*(1+.39*y*y)*k,shoulder(y)*k,z*(1+.39*y*y)*k)
 }
 clipped.computeVertexNormals();
 const hedge=new T.InstancedMesh(clipped,new T.MeshLambertMaterial(),472);
 let count=0;
 for(let side of [-1,1])for(let row=0;row<2;row++)for(let j=0;j<118;j++){
  const phase=j*2.39996+side*3.7+row*163;
  const xx=side*(12.6+row*.68+.065*Math.sin(phase)),zz=-73.4+.32*j;
  const curl=.5*Math.sin(phase*1.87)+.32*Math.sin(phase*.11)+.18*Math.cos(phase);
  const h=.334+.042*curl;
  matrix.makeRotationY(phase).scale(size.set(.492+.027*Math.sin(phase*3),h,.477+.032*curl));
  matrix.setPosition(xx,.36,zz);hedge.setMatrixAt(count,matrix);
  hedge.setColorAt(count++,rgb.setHex(0x476229).lerp(lime,.35+.26*curl).multiplyScalar(.96+.12*curl))
 }
 hedge.count=count;hedge.name='主楼前 · 绿篱';boxes.count=n;boxes.name='黑花岗岩池台与回水槽';
 for(const b of [hedge,boxes]){b.castShadow=b.receiveShadow=true;root.add(b)}
 const plain=hedge.material,foliage=boxwood(T,plain);
 const shootPos=[],shootColor=[],shootIndex=[];
 let leafSeed=9774;
 function random(){return (leafSeed=Math.imul(leafSeed,1664525)+1013904223>>>0)/4294967296}
 // New leaves branch around a folded midrib. The inside of the
 // fold is shaded, the tips transmit more green and yellow light.
 for(let i=0;i<94;i++){
  const t=i*2.39996,q=random()*1.19-.19,d=Math.sqrt(1-q*q)*(1+.39*q*q);
  const x=Math.cos(t)*d,z=Math.sin(t)*d,y=shoulder(q);
  const base=.924+.086*random(),aim=t+2.37*random();
  for(let j=0;j<3;j++){
   const f=aim+2.78*j+random()*.43,k=shootPos.length/3;
   const leaf=.057+.086*random(),lift=.033+.092*random();
   const u=Math.cos(f),v=Math.sin(f),w=.215*leaf;
   const X=x*base,Y=y*base,Z=z*base;
   const a=(u+.57*x)*leaf,b=(v+.57*z)*leaf;
   const mid=[X+.52*a,Y+lift*.62,Z+.52*b];
   shootPos.push(X,Y,Z,mid[0]+v*w,mid[1]-.017,mid[2]-u*w,
    X+a,Y+lift,Z+b,mid[0]-v*w,mid[1]-.009,mid[2]+u*w,...mid);
   const fresh=random(),col=rgb.setHex(fresh>.93?0xa3b357:fresh>.51?0x71913c:0x546f28);
   for(const shade of [.38,.81,1.25,.64,1.16])shootColor.push(col.r*shade,col.g*shade,col.b*shade);
   shootIndex.push(k,k+1,k+4,k+1,k+2,k+4,k+2,k+3,k+4,k+3,k,k+4)
  }
 }
 const detail=new T.BufferGeometry();
 detail.setAttribute('position',new T.Float32BufferAttribute(shootPos,3));
 detail.setAttribute('color',new T.Float32BufferAttribute(shootColor,3));
 detail.setIndex(shootIndex);detail.computeVertexNormals();
 const leaves=new T.InstancedMesh(detail,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),count);
 leaves.frustumCulled=false;
 leaves.name='主楼前 · 黄杨新梢';leaves.receiveShadow=true;root.add(leaves);
 let leafX=Infinity,leafZ=Infinity;
 function updateTips(x,z){
  if(Math.hypot(x-leafX,z-leafZ)<.61)return;
  leafX=x;leafZ=z;
  const u=(x-x0)*C-(z-z0)*S,v=(x-x0)*S+(z-z0)*C;
  let total=0;
  for(let i=0;i<count;i++){
   hedge.getMatrixAt(i,matrix);
   const m=matrix.elements,r=Math.hypot(u-m[12],v-m[14]);
   if(r>13.)continue;
   const fade=1-T.MathUtils.smoothstep(r,8.,13.)*.34;
   matrix.scale(size.setScalar(fade));leaves.setMatrixAt(total++,matrix)
  }
  leaves.count=total;
  if(total){
   leaves.instanceMatrix.clearUpdateRanges();
   leaves.instanceMatrix.addUpdateRange(0,total*16);leaves.instanceMatrix.needsUpdate=true
  }
 }
 const uniforms={tm:{value:0},late:{value:0},poolVP:{value:new T.Matrix4()},poolMap:{value:null},
  poolDepth:{value:null},poolSize:{value:new T.Vector2()},mirrorInverse:{value:new T.Matrix4()},mirrorMist:{value:0},
  weight:{value:0},power:{value:0},sunVec:{value:new T.Vector3()}};
 const water=new T.Mesh(new T.PlaneGeometry(w*2,l*2).rotateX(-Math.PI/2),new T.ShaderMaterial({
  uniforms,
  vertexShader:`
   uniform mat4 poolVP;varying vec4 reflection;varying vec3 world;varying vec2 p;
   void main(){
    vec4 wp=modelMatrix*vec4(position,1.);
    p=position.xz;world=wp.xyz;reflection=poolVP*wp;
    gl_Position=projectionMatrix*viewMatrix*wp;
   }`,
  fragmentShader:`
   uniform sampler2D poolMap,poolDepth;uniform float weight,tm,late,power,mirrorMist;uniform vec3 sunVec;
   uniform mat4 mirrorInverse;uniform vec2 poolSize;
   varying vec4 reflection;varying vec3 world;varying vec2 p;
   ${outdoorAir}
   vec3 foggedTap(vec2 uv,vec4 air,float rise,float eyeDistance){
    vec3 color=texture2D(poolMap,uv).rgb;
    float depth=texture2D(poolDepth,uv).r;
    if(depth>=1.)return color;
    // Oblique clipping changes the projection's depth equation. Undo
    // that exact projection, then subtract the camera-to-pool segment
    // already integrated by the outdoor pass.
    vec4 hit=mirrorInverse*vec4(2.*uv-1.,2.*depth-1.,1.);
    if(hit.w<=0.)return color;
    float range=clamp(length(hit.xyz)/hit.w-eyeDistance,0.,445.);
    float column=airColumn(range,rise,world.y);
    float fog=silverAttenuation(range,column,air.w);
    fog*=1.-smoothstep(516.,607.,-hit.z/hit.w);
    return mix(color,air.rgb,fog);
   }
   vec3 mirrorColor(vec2 uv,vec3 eye){
    if(mirrorMist<.5)return texture2D(poolMap,uv).rgb;
    vec3 ray=vec3(-eye.x,eye.y,-eye.z);
    vec4 air=silverAir(ray.y,max(0.,dot(sunVec,ray)));
    float eyeDistance=length(cameraPosition-world);
    // Apply attenuation before bilinear reconstruction. Filtering raw
    // depth across sky and canopy would leave a rim when the eye moves.
    vec2 ij=uv*poolSize-.5,f=fract(ij);
    vec2 c=(floor(ij)+.5)/poolSize,d=1./poolSize;
    vec3 a=foggedTap(c,air,ray.y,eyeDistance);
    vec3 b=foggedTap(c+vec2(d.x,0.),air,ray.y,eyeDistance);
    vec3 s=foggedTap(c+vec2(0.,d.y),air,ray.y,eyeDistance);
    vec3 t=foggedTap(c+d,air,ray.y,eyeDistance);
    return mix(mix(a,b,f.x),mix(s,t,f.x),f.y);
   }
   void main(){
    vec3 eye=normalize(cameraPosition-world);
    vec2 delta=p-clamp(floor(p/3.+.5),vec2(-1.),vec2(1.))*3.;
    float r=length(delta);
    float phase=r*18.-tm*5.;
    float wave=sin(phase)*exp(-r*1.65)*power;
    vec2 uv=reflection.xy/max(.0001,reflection.w)*.5+.5;
    vec2 rip=vec2(sin(p.y*7.+tm)*cos(p.x*3.-tm),sin(p.x*5.+p.y*9.+tm*.7));
    vec2 shortWave=vec2(sin(p.x*12.1+p.y*17.-tm*2.1),cos(p.y*14.+p.x*8.+tm*1.64));
    // Fade each frequency as its projected period approaches two pixels.
    float footprint=length(fwidth(p));
    shortWave*=1.-smoothstep(.087,.21,footprint);
    rip*=1.-smoothstep(.201,.437,footprint);
    wave*=1.-smoothstep(1.81,4.1,fwidth(phase));
    uv+=rip*.00055+shortWave*.0002+delta*wave*.031;
    vec3 sky=mix(vec3(.33,.53,.71),vec3(.82,.45,.24),late);
    if(mirrorMist>.5)sky=mix(vec3(.484,.706,.705),vec3(.244,.416,.487),smoothstep(.0,.87,eye.y));
    float margin=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
    vec3 reflected=mix(sky,mirrorColor(clamp(uv,.001,.999),eye),weight*smoothstep(.0,.05,margin));
    float fresnel=.13+.80*pow(1.-max(0.,eye.y),3.);
    // Grout visible at steep viewing angles. The reflecting surface
    // remains continuous down the long axis when approaching on foot.
    vec2 tile=abs(fract(p/1.25+rip*.002+.5)-.5);
    float seam=1.-smoothstep(.001,.009,min(tile.x,tile.y));
    float side=min(11.65-abs(p.x),19.25-abs(p.y));
    vec3 bed=vec3(.018,.026,.029)*(1.-.32*seam*eye.y);
    vec3 color=mix(bed,reflected,fresnel);
    vec2 slope=rip*.0036+shortWave*.0042+delta*wave*.128;
    vec3 normal=normalize(vec3(slope.x,1.,slope.y));
    float alignment=max(.0,dot(reflect(-eye,normal),sunVec));
    vec3 sun=mix(vec3(1.,.916,.76),vec3(1.,.599,.264),late);
    color+=sun*(.16*pow(alignment,145.)+1.6*pow(alignment,1792.))*smoothstep(.015,.268,reflected.r);
    color*=.62+.38*smoothstep(.0,.24,side);
    float bubbles=.5+.25*sin(phase*2.+rip.x*5.)+.25*cos(phase*3.+rip.y*6.);
    float foam=.86*exp(-r*r*8.)+bubbles*exp(-r*r*1.9)*.64+abs(wave)*.25;
    color=mix(color,mix(vec3(.69,.796,.855),vec3(.687,.582,.464),late),power*min(1.,foam));
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
   }`
 }));
 water.name='九泉 · 镜面';water.position.y=level;root.add(water);
 const drops=[],seeds=[];
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
  for(let k=0;k<352;k++){
   const angle=k*2.39996+i-j,t=(k*71%352)/352;
   const r=.038+.613*t*t*t;
   const height=(1.415-1.42*r)*(.91+.16*Math.sin(k*87+i*3+j));
   drops.push(3*i,level,3*j);
   seeds.push(Math.cos(angle)*r,Math.sin(angle)*r,(k*97%352)/352,height)
  }
 }
 const points=new T.BufferGeometry();
 points.setAttribute('position',new T.Float32BufferAttribute(drops,3));
 points.setAttribute('spray',new T.Float32BufferAttribute(seeds,4));
 const jets=new T.Points(points,new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,
  vertexShader:`
   attribute vec4 spray;uniform float tm,power;varying vec3 drop;
   void main(){
    float t=fract(spray.z+tm*1.107/sqrt(spray.w));
    vec3 q=position;
    q.xz+=spray.xy*(.12+t*1.18)*power;
    q.y+=power*spray.w*4.*t*(1.-t);
    vec4 mv=modelViewMatrix*vec4(q,1.);
    gl_Position=projectionMatrix*mv;
    float speed=abs(1.-2.*t);
    gl_PointSize=clamp((28.+spray.z*37.+spray.w*17.)/-mv.z,1.,8.);
    float sparkle=sin(spray.x*37.+spray.z*157.+t*19.);
    drop=vec3((.24+.42*spray.z+.046*spray.w)*power,speed,.5+.5*sparkle);
   }`,
  fragmentShader:`
   varying vec3 drop;uniform float late;
   void main(){
    vec2 d=gl_PointCoord-.5;
    d.x*=1.+.56*drop.y;
    vec3 shade=mix(vec3(.228,.345,.405),vec3(.266,.236,.259),late);
    vec3 sunlit=mix(vec3(.91,.97,1.),vec3(1.,.768,.466),late);
    vec3 c=mix(shade,sunlit,drop.z)+sunlit*.82*smoothstep(.935,1.,drop.z);
    gl_FragColor=vec4(c,drop.x*(1.-smoothstep(.02,.25,dot(d,d))));
    #include <colorspace_fragment>
   }`
 }));
 jets.name='九股涌泉';root.add(jets);
 const bounds=new T.Box3(new T.Vector3(x0-w-1,.22,z0-l-1),new T.Vector3(x0+w+1,2,z0+l+1));
 const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
 let entryTime=null;
 function update(x,z,walking,tm,dusk){
  const d=(x-x0)**2+(z-z0)**2;
  root.visible=!walking||d<480*480;
  leaves.visible=walking&&hedge.material===foliage&&Math.abs(z-z0+55)<48&&Math.abs(x-x0)<50;
  if(leaves.visible)updateTips(x,z);
  if(!walking||d>105**2)entryTime=null;
  else if(entryTime===null)entryTime=tm;
  const phase=(tm-(entryTime??tm))%23;
  uniforms.tm.value=motion?tm:0;uniforms.late.value=+dusk;uniforms.weight.value=0;
  uniforms.power.value=motion?1-T.MathUtils.smoothstep(phase,10,12)+T.MathUtils.smoothstep(phase,21,23):0;
  jets.visible=walking&&d<95**2&&uniforms.power.value>.01
 }
 function blocked(x,z){
  const u=(x-x0)*C-(z-z0)*S,v=(x-x0)*S+(z-z0)*C;
  return Math.abs(u)<w+.53&&Math.abs(v)<l+.53
 }
 return {level,water,jets,bounds,uniforms,blocked,update,motion,setQuality(q){hedge.material=q==='high'?foliage:plain}}
}
