// Planting below the tree canopy. Stable world-space seeds keep all stems anchored
// while near-field leaf detail is cycled through a handful of instance buffers.
function createUnderstory(T,scene,d){
 const soil=new Uint8Array(d.understory),nav=new Uint8Array(d.paths);
 const root=new T.Group();root.name='林下 · 草甸与花灌木';scene.add(root);
 const c=new T.Color(),M=new T.Matrix4(),tau=Math.PI*2,{sin,cos,sqrt}=Math;
 const lit=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,emissive:0x040501});
 let seed=854014;
 function rand(){return (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296}
 function hash(i,j){
  let n=Math.imul(i,0x36986525)^Math.imul(j,0x62d18441);
  n=Math.imul(n^n>>>16,0x7feb352d);n=Math.imul(n^n>>>15,0x846ca68b);return ((n^n>>>16)>>>0)/4294967296
 }
 const near=[],far=[];
 let ps=[],rgb=[],ix=[];
 function v(x,y,z,col,k=1){
  ps.push(x,y,z);c.setHex(col);rgb.push(c.r*k,c.g*k,c.b*k);return ps.length/3-1
 }
 function quad(a,b,c,d){ix.push(a,b,c,a,c,d)}
 function batch(set,name,count,shadow=false,mat=lit,geom=null){
  const g=geom||new T.BufferGeometry();
  if(!geom){
   g.setAttribute('position',new T.Float32BufferAttribute(ps,3));
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(ix);
   g.computeVertexNormals();g.computeBoundingSphere();ps=[];rgb=[];ix=[];
  }
  const obj=new T.InstancedMesh(g,mat,count);
  obj.name=name;obj.count=0;obj.visible=false;obj.frustumCulled=false;
  obj.castShadow=shadow;obj.receiveShadow=mat===lit;
  obj.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(obj);set.push(obj);return obj
 }
 function put(obj,x,y,z,a,w,h,k,blue=1){
  const j=obj.count;if(j>=obj.instanceMatrix.count)return;
  const A=cos(a)*w,B=sin(a)*w;
  M.set(A,0,-B,x,0,h,0,y,B,0,A,z,0,0,0,1);
  obj.setMatrixAt(j,M);obj.setColorAt(j,c.setRGB(k*(1.7-.7*blue),k,k*blue));obj.count++;
 }
 // Ground contact uses a translucent, softly feathered footprint.
 const data=new Uint8Array(64*64*4);
 for(let i=0;i<4096;i++){
  const dx=(i%64-31.5)/31.5,dz=(Math.floor(i/64)-31.5)/31.5;
  data[i*4]=data[i*4+1]=data[i*4+2]=255;
  data[i*4+3]=Math.round(Math.pow(Math.max(0,1-dx*dx-dz*dz),2)*171)
 }
 const tex=new T.DataTexture(data,64,64);tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
 const shade=batch(far,'柔和投影',550,false,new T.MeshBasicMaterial({color:0x1c210e,transparent:true,map:tex,depthWrite:false}),new T.PlaneGeometry(2,2).rotateX(-Math.PI/2));
 // Curved, individually tapered blades. Dark crowns at the soil, translucent yellow-green tips.
 function blade(x,z,y,h,l,w,a,col,k,long){
  const X=cos(a),Z=sin(a),dx=X*l,dz=Z*l,f=a+.8*(rand()-.5),wx=sin(f)*w,wz=-cos(f)*w;
  let prev=-1;
  for(let t of long?[0,.4,.77]:[0,.57]){
   const q=t*t*.75+t*.25,r=1-.63*t*t;
   const vx=x+dx*q,vy=y+h*t,vz=z+dz*q;
   const j=v(vx-wx*r,vy,vz-wz*r,col,k*(.29+.89*t));
   v(vx+wx*r,vy,vz+wz*r,col,k*(.36+1.04*t));
   if(prev>=0)quad(prev,prev+1,j+1,j);prev=j
  }
  ix.push(prev,prev+1,v(x+dx,y+h,z+dz,col,1.39*k))
 }
 // A small overlapping strip of short grass, with finer blades on the sunlit side.
 for(let i=0;i<25;i++){
  const q=rand(),a=tau*rand();
  blade((rand()-.5)*.52,(rand()-.5)*.52,-.008,.065+.067*q,.017+.043*rand(),.005+.006*rand(),a,q>.85?0xb4bd5d:rand()<.6?0x92af43:0x7d972d,.78+rand()*.43,false)
 }
 const turf=batch(near,'草皮 · 草叶',1900);
 for(let i=0;i<46;i++){
  const a=i*2.39996,t=sqrt(rand());
  blade(.138*t*cos(a),.138*t*sin(a),-.014,.15+(.14+.17*rand())*(1-.59*t),.06+.23*t,.008+.013*rand(),a+.39*(rand()-.5),i%8===0?0xc4ac5f:i%3===0?0x99b53d:0x688638,.74+rand()*.38,true);
 }
 const tussock=batch(near,'沿阶草 · 披垂叶丛',190,true);
 // A handful of tiny open flowers and seed spikes above the longer grasses.
 for(let j=0;j<8;j++){
  const x=rand()*.36-.18,z=rand()*.36-.18,y=.24+rand()*.26,dx=.12*(rand()-.5);
  let a=v(x-.004,0,z,0x506223);v(x+.004,0,z,0x506223);v(x+dx+.004,y,z,0xa5ac56);v(x+dx-.004,y,z,0x9ba252);quad(a,a+1,a+2,a+3);
  for(let i=0;i<7;i++){
   const t=i*tau/7+j,r=.031+.009*rand(),C=j%3===1?0xffc443:0xfff5cf;
   const u=v(x+dx,y,z,0xe79d25);
   v(x+dx+r*cos(t-.34),y+.012,z+r*sin(t-.34),C);
   v(x+dx+1.1*r*cos(t),y+.018,z+1.1*r*sin(t),C);
   v(x+dx+r*cos(t+.34),y+.014,z+r*sin(t+.34),C);quad(u,u+1,u+2,u+3)
  }
 }
 const flowers=batch(near,'草间小花',76);
 // A series of uneven leaf-filled lobes, each shaded from root to tip. The
 // canopy's surface detail is a second batch of individual folded broad leaves.
 const leaves=[];
 for(let b=0;b<12;b++){
  const a=b*2.39996,t=sqrt((b+.15)/12);
  const x=cos(a)*t*.37,z=sin(a)*t*.38,y=.16+.26*(1-t)+.065*rand();
  const r=.18+.09*rand(),h=.16+.11*rand(),col=b%3===1?0x527628:0x4b702d;
  const start=ps.length/3;
  for(let j=0;j<4;j++)for(let i=0;i<6;i++){
   let u=i*tau/6+.26*(j%2)+a,T=-1.21+j*.88;
   let dx=cos(u)*cos(T)*r,dz=sin(u)*cos(T)*r;
   v(x+dx,y+h*sin(T),z+dz,col,(.42+.28*j)*(.63+.28*rand()));
   if(j>0){
    const q=start+(j-1)*6+i,w=start+(j-1)*6+(i+1)%6;quad(q,w,w+6,q+6)
   }
  }
  ix.push(start+18,start+19,start+20,start+18,start+20,start+21,start+18,start+21,start+22,start+18,start+22,start+23);
  for(let j=0;j<49;j++){
   const angle=a+tau*rand(),h0=rand()*1.52-.11,l=(.82+.24*rand())*r*cos(h0);
   leaves.push([x+l*cos(angle),y+h*sin(h0),z+l*sin(angle),angle,rand(),h0]);
  }
 }
 const shrubs=batch(far,'黄杨 · 冠层',278,true);
 for(const [x,y,z,a,f,b] of leaves){
  const u=a+rand()-.5,l=.046+.045*f,w=.016+.012*rand(),rise=.011+.054*rand();
  const dx=l*cos(u),dz=l*sin(u),wx=w*sin(u),wz=-w*cos(u);
  const tint=f>.87?0xa8ba58:f>.34?0x749a3f:0x528433,lum=Math.max(.44,.44+y*.94+.24*rand());
  const i=v(x,y,z,tint,lum*.54);
  v(x+dx*.46+wx,y+rise*.57,z+dz*.46+wz,tint,lum*.8);
  v(x+dx,y+rise,z+dz,tint,lum*1.23);
  v(x+dx*.49-wx,y+rise*.57+.007,z+dz*.49-wz,tint,lum*.91);
  v(x+dx*.47,y+rise*.62+.009,z+dz*.47,tint,lum*1.17);
  ix.push(i,i+1,i+4,i+1,i+2,i+4,i+2,i+3,i+4,i+3,i,i+4)
 }
 const tips=batch(near,'黄杨 · 叶簇',65);
 const shrubLeaves=boxwood(T,lit);
 // Low, interlocking tufts bridge the detailed foreground and the lawn material.
 // An upward component on the normals keeps edge-on blades from turning black.
 for(let j=0;j<23;j++){
  const a=rand()*tau,x=(rand()-.5)*.51,z=(rand()-.5)*.51;
  const h=.055+rand()*.061,w=.008+rand()*.009;
  const dx=cos(a)*w,dz=sin(a)*w,col=j%7?0x859f43:0xb1aa5e;
  const base=v(x+dx,-.009,z+dz,col,.45);
  v(x-dx,-.009,z-dz,col,.6);v(x-dz*3.4,h,z+dx*3.4,col,1.36);
  ix.push(base,base+1,base+2)
 }
 const carpet=batch(near,'草坪 · 成片短草',8000);
 for(const grass of [carpet,turf]){
  const attr=grass.geometry.attributes.normal;
  for(let i=0;i<attr.count;i++)attr.setXYZ(i,attr.getX(i)*.38,.92,attr.getZ(i)*.38);
  grass.material=lit.clone();
  grass.material.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',
    T.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;',''))
  }
 }
 // Low strap-leaf plants grow in small runs along paths, with a mixture of
 // fresh green and dry folded tips. The middle of a mown lawn stays open.
 for(let i=0;i<27;i++){
  const a=i*2.4,r=.11*sqrt(rand());
  blade(cos(a)*r,sin(a)*r,-.015,.14+rand()*.17,.071+rand()*.108,.008+rand()*.011,
   a+.5*rand(),i%10===0?0xb59b57:i%3?0x567731:0x8caa46,.78+rand()*.36,true)
 }
 const verge=batch(near,'道路边缘 · 麦冬',470);
 // The wind field is shared with the white poplars. Only the tips move.
 const wind={value:new T.Vector2()};
 for(const grass of [turf,carpet,verge,tussock,flowers]){
  if(grass.material===lit)grass.material=lit.clone();
  const material=grass.material,compile=material.onBeforeCompile;
  material.customProgramCacheKey=()=>grass===carpet||grass===turf?'mown':'verge';
  material.onBeforeCompile=s=>{
   compile(s);s.uniforms.breeze=wind;
   s.vertexShader='uniform vec2 breeze;\n'+s.vertexShader.replace('#include <project_vertex>',`
    if(breeze.y>.0){
     vec2 base=instanceMatrix[3].xz;
     float t=dot(base,vec2(.206,.105))-breeze.x*1.38;
     float push=.8*sin(t)+.26*sin(dot(base,vec2(1.4,.88))-breeze.x*2.43);
     vec2 lean=vec2(.093,.042)*push*max(position.y,0.)*smoothstep(.0,.166,position.y)*breeze.y;
     vec2 A=instanceMatrix[0].xz,B=instanceMatrix[2].xz;
     transformed.xz+=vec2(dot(A,lean),dot(B,lean))/max(.16,dot(A,A));
    }
    #include <project_vertex>`)
  }
 }
 const Y=[0,0,.054,.10];
 function field(i,j){
  if(i<0||j<0||i>=3800||j>=4700)return 0;
  if(i>2839&&i<3064&&j>2094&&j<2129)return 0;
  if(i>2945&&i<3008&&j>2896&&j<3001)return 0; // Main plaza stone paving.
  const x=i*.5-939.75,z=j*.5-909.75;
  if(onDialPaving(x,z,.52))return 0;
  if(x>66.5&&x<73&&z>=246&&z<=255.6)return 0;
  if(Math.abs(x-517.1)<2.4&&Math.abs(z-704.6)<1.95||
     Math.abs(x+72.4)<2.2&&Math.abs(z-234)<1.12)return 0;
  if(Math.abs(x+255.5)<2.45&&z>496&&z<499.94)return 0; // South Garden marker apron.
  if((x+77.6)**2+(z-395.1)**2<5.23**2||(x-84.2)**2+(z-6.9)**2<3.13**2)return 0;
  if(onDiningPavement(x,z)||onArtsPlaza(x,z)||onLabPaving(x,z)||historicEntrance(x,z)||onForecourt(x,z))return 0;
  const n=3800*j+i;if(nav.length&&nav[n]!==1)return 0;
  return (soil[n>>1]>>((n&1)*4))&15
 }
 // Index planted stems in 8 m squares. Each occupied tile stores a falloff at
 // the same half-metre spacing as the grass. No tree search in the blade loops.
 const planting=typeof plantingSites!=='undefined'&&plantingSites.get(d);
 const plots=new Map(),tile=(i,j)=>(i>>4)+256*(j>>4);
 function plot(i,j){
  const key=tile(i,j);
  let p=plots.get(key);
  if(!p)plots.set(key,p={cover:new Uint8Array(256),stems:[]});
  return p
 }
 for(const tree of planting?.trees||[]){
  const {x,z,m}=tree,M=m.elements;
  const scale=Math.hypot(M[0],M[2]),well=M[13]>.25;
  const radius=well?.337:Math.min(1.241,.414+scale*.459);
  const X=(x+940)*2,Z=(z+910)*2,I=Math.floor(X),J=Math.floor(Z);
  plot(I,J).stems.push({x,z,radius,well,amber:tree.variant===4});
  const reach=radius+.651;
  for(let i=I-4;i<=I+4;i++)for(let j=J-4;j<=J+4;j++){
   const distance=sqrt((X-i-.5)**2+(Z-j-.5)**2)*.5;
   if(distance>=reach)continue;
   const v=Math.min(255,(reach-distance)*253),n=(i&15)+16*(j&15);
   const {cover}=plot(i,j);if(v>cover[n])cover[n]=v
  }
 }
 function pressure(i,j){
  const p=plots.get(tile(i,j));return p?p.cover[(i&15)+16*(j&15)]/255:0
 }

 // A folded leaf and a tapering stalk. The leaf is part of the soil patch,
 // avoiding a separate instance per piece of litter or any alpha sorting.
 function leaf(x,y,z,a,r,fan,color){
  const co=cos(a)*r,si=sin(a)*r;
  const point=(u,t,h,k)=>v(x+co*u+si*t,y+h*r,z+si*u-co*t,color,k);
  const i=point(-.56,0,0,.51);
  point(-.2,.023,.014,.64);point(-.226,-.015,.01,.73);
  ix.push(i,i+1,i+2);
  const n=point(-.24,0,.012,.69);
  point(.173,0,.067,.82);point(fan?.311:.584,0,.049,1.07);
  for(const s of [-1,1]){
   const q=point(fan?.044:.078,s*(fan?.321:.282),.112,.78);
   point(fan?.41:.316,s*(fan?.269:.158),.16,1.15);
   if(s>0)ix.push(n,n+1,q,n+1,q+1,q,n+1,n+2,q+1);
   else ix.push(n,q,n+1,n+1,q,q+1,n+1,q+1,n+2)
  }
 }
 const segments=21;
 v(0,.023,0,0x422e1d);
 for(let j=0;j<segments;j++){
  const a=tau*j/segments,u=cos(a),t=sin(a),h=hash(j,992);
  const edge=.771+.162*h+.053*sin(4*a);
  v(u*.438,.023+h*.013,t*.438,0x694f39,.61+.46*h);
  v(u*edge,.009+h*.009,t*edge,0x806343,.77+.247*h);
  v(u*(edge+.136),-.014,t*(edge+.136),0x777335,.81+.36*h);
  const k=1+3*j,n=1+3*((j+1)%segments);
  ix.push(0,n,k);quad(k,n,n+1,k+1);quad(k+1,n+1,n+2,k+2)
 }
 for(let j=0;j<35;j++){
  const a=j*2.39996,h=hash(j,965),r=.452+.338*hash(j+1,268);
  const x=r*cos(a),z=r*sin(a),y=.051-.043*r;
  if(j<17)leaf(x,y+.003,z,6.28*h,.071+.067*hash(j,469),false,
   [0x79552e,0xad8041,0x94783b,0x9f6434,0x655233,0xc49446][j%6]);
  else{
   const t=.012+.025*h,k=v(x,y+.014,z,0x97795a);
   for(let i=0;i<4;i++)v(x+cos(i*1.571+a)*t,y-.013,z+sin(i*1.571+a)*t,0x613e29);
   ix.push(k,k+2,k+1,k,k+3,k+2,k,k+4,k+3,k,k+1,k+4)
  }
 }
 const beds=batch(near,'林下 · 根际裸土与枯叶',164,false,pavingFinish(T,true,'soil').material);
 beds.receiveShadow=true;
 // The grilles have a rectangular opening 50 by 53 cm. Keep their drainage
 // slots and the tactile strip visible; a few ginkgo leaves collect inside.
 for(let j=0;j<8;j++){
  const x=(j%2?1:-1)*(.147+.056*hash(j,143)),z=(j%4<2?1:-1)*(.154+.046*hash(j,27));
  leaf(x,.003+.007*hash(j,16),z,hash(j,39)*tau,.054+.026*hash(j,1),true,
   [0xb77f28,0xd4972e,0x896034,0xd1a53a][j%4])
 }
 const trapped=batch(near,'清华路 · 树箅内银杏叶',7);
 function fit(stem){
  const {x,z,radius}=stem;
  if(planting.height?.(x,z)!=null)return null;
  // A lawn can be level, on an upper terrace, or next to a raised walk.
  // Reject roads and forecourts. At a narrow grass verge, seat the soil
  // on the lower surface so it tucks under the higher one.
  let level=-1,hits=0;
  for(let k=0;k<10;k++){
   const a=k*tau/10,u=x+1.04*radius*cos(a),v=z+1.04*radius*sin(a);
   const i=Math.floor((u+940)*2),j=Math.floor((v+910)*2);
   if(planting.height?.(u,v)!=null)return null;
   const f=field(i,j)&3;
   if(!f&&nav[i+j*3800]===0)continue;
   if(!f||f===3)return null;
   hits++;level=level<0?Y[f]:Math.min(level,Y[f])
  }
  return hits>=7?level:null
 }
 function litter(x,z,I,J){
  for(let i=I-50;i<=I+62;i+=16)for(let j=J-50;j<=J+62;j+=16){
   const p=plots.get(tile(i,j));if(!p)continue;
   for(const tree of p.stems){
    const {x:u,z:v,well,radius,amber}=tree,d2=(u-x)**2+(v-z)**2;
    if(d2>529)continue;
    const f=hash(Math.floor(u*11),Math.floor(v*17));
    if(well){
     if(d2<141)put(trapped,u,.312,v,Math.floor(4*f)*Math.PI/2,1,1,.72+.42*f);
     continue
    }
    if(tree.level===undefined)tree.level=fit(tree);
    if(tree.level===null)continue;
    const fade=Math.min(1,(23-sqrt(d2))*.191);
    put(beds,u,tree.level-.063*(1-fade),v,tau*f,radius,.89+.183*f,.81+.26*f,amber?.71:.96)
   }
  }
 }
 function start(batch){for(const o of batch)o.count=0}
 function end(batch){
  for(const o of batch){
   o.visible=o.count>0;
   if(o.count)for(const attr of [o.instanceMatrix,o.instanceColor]){
    attr.clearUpdateRanges();attr.addUpdateRange(0,o.count*attr.itemSize);attr.needsUpdate=true
   }
  }
 }
 const band=(x,z)=>sin(x*.33+z*.17)*.43+cos(z*.57-x*.16)*.33+sin(z*.23+x*.83)*.24;
 // Groups of woody shrubs prefer tree wells and margins. The broad ceremonial
 // lawns and views through gateway, bridge and portico are kept clear.
 function plant(x,z,I,J,outer,low){
  const radius=outer?(low?29:44):(low?9:16);
  const n=Math.ceil(radius/2);
  for(let u=-n;u<=n;u++)for(let w=-n;w<=n;w++){
   const i=4*(u+(I>>2)),j=4*(w+(J>>2)),p=hash(i+7,j),q=hash(i,j-17);
   const a=i+Math.floor(p*4),b=j+Math.floor(q*4),cell=field(a,b);
   if((cell&12)!==12)continue;
   const X=a*.5-939.75,Z=b*.5-909.75,r=(X-x)**2+(Z-z)**2;
   if(r>radius*radius||cell===15||pressure(a,b)>.24)continue;
   if(Z> -84&&Z<58&&Math.abs(Math.abs(X-avenueX(Z))-11.12)<1.1)continue;
   if(Math.abs(X+148)<10.9&&Z>178&&Z<489||Math.abs(X-546)<23&&Z>426&&Z<535||
     Math.abs(X+578)<11&&Math.abs(Z-308)<14||Math.abs(X+93)<10&&Math.abs(Z-335)<6)continue;
   const g=band(X,Z),f=hash(i+3,j+9);
   if(g+f*1.11<.96)continue;
   if(Math.abs(X+251.7)<4.53&&Math.abs(Z-348)<4.53||Math.hypot(X+77.6,Z-395.1)<6.38)continue;
   const Y0=Y[cell&3],m=hash(i-5,j+33),ang=tau*q;
   const size=.74+.62*m,h=.59+.59*f,tint=.84+.33*p,blue=.77+.41*m;
   if(outer){
    const fade=Math.min(1,(radius-sqrt(r))*.2+.04);
    put(shrubs,X,Y0-.012,Z,ang,size,h*fade,tint,blue);
    put(shade,X,Y0+.009,Z,ang,size*.976,1,fade)
   }else if(r<(low?37:133))put(tips,X,Y0-.012,Z,ang,size,h,tint,blue)
  }
 }
 let lx=1e8,lz=1e8,bx=1e8,bz=1e8,lastQuality;
 function update(x,z,bird,quality){
  root.visible=!bird;if(bird)return;
  const low=quality==='low',I=Math.floor((x+940)*2),J=Math.floor((z+910)*2);
  if(quality!==lastQuality){shrubs.material=low?lit:shrubLeaves;lastQuality=quality;bx=lx=1e8}
  if((x-bx)**2+(z-bz)**2>3.5){
   bx=x;bz=z;start(far);plant(x,z,I,J,true,low);end(far)
  }
  if((x-lx)**2+(z-lz)**2<.39)return;
  lx=x;lz=z;start(near);
  if(!low)litter(x,z,I,J);
  const R=low?17:50;
  for(let i=I-R;i<=I+R;i++)for(let j=J-R;j<=J+R;j++){
   const cell=field(i,j);if(!cell)continue;
   const X=i*.5-939.75,Z=j*.5-909.75,r=(X-x)**2+(Z-z)**2;
   if(r>(low?67:600))continue;
   const p=hash(i,j),bare=pressure(i,j);
   if(bare>.751||bare>0&&hash(i-18,j-176)<bare*.985)continue;
   const y=Y[cell&3],b=hash(i+909,j),a=p*tau,g=band(X,Z),growth=1-bare*.776;
   if(!low){
    const lawn=(cell&3)===3;
    const fade=Math.max(0,Math.min(1,(24.5-sqrt(r))*.19));
    const h=(lawn?.81:1.11)*(.94+g*.25+.37*(b-.5))*fade;
    put(carpet,X+.105*(b-.5),y,Z+.105*(p-.5),a,1.24*growth,h*growth,.90+p*.26,.9+b*.2);
    if(bare<.145&&!lawn&&r<392&&g+.6*p>-.18){
     const dx=+!field(i+1,j)- +!field(i-1,j),dz=+!field(i,j+1)- +!field(i,j-1);
     if((dx||dz)&&field(i-dx,j-dz)){
      const span=.76+.26*p;
      put(verge,X-.093*dx,y,Z-.093*dz,a,span,(.68+b*.5)*Math.min(1,(20-sqrt(r))*.25),.86+.28*p,.73+b*.54)
     }
    }
   }
   if(r<(low?29:140)){
    const h=(.78+b*.41+.20*g)*(cell%4===3?.70:1);
    const fade=1-Math.max(0,(r-(low?16:78))/(low?13:62))*.94;
    put(turf,X,y,Z,a,growth,h*fade*growth,.88+p*.21,.78+b*.41)
   }
   if(bare>.13||!(cell&4)||r>(low?67:218)||(cell&3)===3||p>(.19+g*.17)*(r>115?.58:1))continue;
   // Verify clear space for a curved spray when growing right at a path.
   if(!field(i-1,j)||!field(i+1,j)||!field(i,j-1)||!field(i,j+1))continue;
   const f=hash(i,j+777),h=(.61+f*.59)*Math.min(1,(low?8.2:14.8)-sqrt(r));
   const w=.68+.34*b;
   put(tussock,X,y,Z,a,w,h,.84+.34*b,.74+.47*f);
   if(f>.74&&g>.12)put(flowers,X,y,Z,a,w,h,1);
  }
  plant(x,z,I,J,false,low);end(near)
 }
 return {update,setWind(t,amount){wind.value.set(t,amount)}};
}

// Clipped boxwood. Layered pairs of leaves project in world metres, so
// neighbouring bushes share a canopy without repeating a fixed UV seam.
let hedgeLeafMap;
function boxwood(T,base){
 const m=base.clone();
 m.customProgramCacheKey=()=>'boxwood';
 m.onBeforeCompile=s=>{
  if(!hedgeLeafMap){
   let seed=3673;
   const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
   const c=canvas.getContext('2d');
   c.fillStyle='#313a31';c.fillRect(0,0,512,512);
   for(let j=0;j<1600;j++){
    const x=random()*512,y=random()*512,angle=random()*6.283;
    const tone=55+random()*74+62*j/1600;
    for(let n=0;n<5;n++){
     const a=angle+2.4*n+random()*.38,dx=Math.cos(a),dy=Math.sin(a);
     const l=4.5+random()*6.5,w=l*(.29+.26*random());
     const bright=tone*(.75+.53*random()),v=Math.min(246,bright)|0;
     const cx=x+l*dx,cy=y+l*dy;
     const sx=cx<12?512:cx>500?-512:0,sy=cy<12?512:cy>500?-512:0;
     for(let i=0;i<=(sx?1:0);i++)for(let k=0;k<=(sy?1:0);k++){
      const u=cx+i*sx,t=cy+k*sy;
      c.fillStyle='rgba(20,23,15,.48)';
      c.beginPath();c.ellipse(u+.7,t+1.55,l+.54,w+.55,a,0,Math.PI*2);c.fill();
      c.fillStyle='rgb('+v+','+v+','+v+')';
      c.beginPath();c.ellipse(u,t,l,w,a,0,Math.PI*2);c.fill();
      c.fillStyle='rgba(238,243,197,.22)';
      c.beginPath();c.ellipse(u,t,l,w,a,0,Math.PI);c.fill()
     }
    }
   }
   hedgeLeafMap=new T.CanvasTexture(canvas);hedgeLeafMap.anisotropy=4;
   hedgeLeafMap.wrapS=hedgeLeafMap.wrapT=T.RepeatWrapping
  }
  s.uniforms.hedgeLeafMap={value:hedgeLeafMap};
  s.vertexShader='varying vec3 vShrub,vBushNormal;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vBushNormal=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);
   vShrub=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
  `);
  s.fragmentShader='varying vec3 vShrub,vBushNormal;uniform sampler2D hedgeLeafMap;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 weights=vBushNormal*vBushNormal;weights*=weights;
   weights/=max(.001,dot(weights,vec3(1.)));
   vec3 p=vShrub*.614;
   float tone=dot(weights,vec3(texture2D(hedgeLeafMap,p.zy).g,
    texture2D(hedgeLeafMap,p.xz).g,texture2D(hedgeLeafMap,p.xy).g));
   float depth=texture2D(hedgeLeafMap,vShrub.xz*.197+vShrub.y*.097).g;
   float fill=.91+1.81*(tone-.468)+.61*(depth-.463);
   float tip=smoothstep(.16,.757,vShrub.y);
   diffuseColor.rgb*=clamp(fill,.21,2.12)*(.42+.79*tip);
   diffuseColor.rb*=vec2(.79+.25*tone+.12*tip,1.17-.19*tone);
  `)
 };
 return m
}
