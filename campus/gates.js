// Local +Z faces out of each gate. Locations follow the ends of the campus
// streets. The outer blocks are a scenic backdrop, not a surveyed street map.
function createGates(T,scene,d){
 const half=Math.PI/2,nav=new Uint8Array(d.paths),sites=[],districts=[];
 const cube=new T.BoxGeometry(),round=new T.SphereGeometry(.5,10,7),petal=new T.IcosahedronGeometry(.5);
 const matrix=new T.Matrix4(),color=new T.Color();
 let seed=39073;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const choose=a=>a[Math.floor(rand()*a.length)];
 const iron=0x434949,steel=0xa8ada9,glass=0x324e5f,stone=0xbbafa0,cap=0xe3dace;
 const mineral=new T.MeshLambertMaterial(),uplight={value:0};
 mineral.extensions={derivatives:true};
 const grit=new Uint8Array(256*256);
 for(let i=0;i<grit.length;i++)grit[i]=Math.floor(rand()*256);
 const grain=new T.DataTexture(grit,256,256,T.RedFormat);
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.generateMipmaps=true;
 grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter;grain.needsUpdate=true;
 mineral.onBeforeCompile=s=>{
   s.uniforms.grain={value:grain};s.uniforms.uplight=uplight;s.uniforms.nearStone=nearStone;
   s.vertexShader='varying vec3 outerPos;\n'+s.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\nouterPos=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;');
   s.fragmentShader='uniform float uplight,nearStone; uniform sampler2D grain; varying vec3 outerPos;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 st=vec2(outerPos.x+outerPos.z,outerPos.y+.57*outerPos.z);
      float fleck=texture2D(grain,st*.37).r-.5;
      float wash=texture2D(grain,st*.018).r-.5;
      float mottling=texture2D(grain,st*.0048).r-.5;
      diffuseColor.rgb*=(1.+.41*fleck+.14*wash+.07*mottling)*mix(.65,1.,smoothstep(.1,.65,outerPos.y));
      if(nearStone>.5){
       vec2 gate=mat2(.998896,.046983,-.046983,.998896)*(outerPos.xz-vec2(564.,973.));
       if(abs(gate.y)<1.15&&outerPos.y>1.05){
        float mineral=texture2D(grain,st*.769).r-.5;
        diffuseColor.rgb*=1.+.37*mineral-.26*smoothstep(.26,.46,-mineral-.18*fleck);
       }
       // Only the top of the asphalt slab is at .250 m. The separate
       // painted lines and crossings sit at .269 m or higher.
       if(abs(gate.x)<24.751&&gate.y> -10.601&&gate.y<34.001&&abs(outerPos.y-.25)<.001){
        float aggregate=texture2D(grain,gate*.181).r-.5;
        float grit=texture2D(grain,gate*.683).r-.5;
        float weathering=texture2D(grain,gate*.0033).r-.5;
        float streak=texture2D(grain,gate*vec2(.029,.002)).r-.5;
        float wear=smoothstep(-.22,.16,weathering+.13*streak);
        float track=abs(abs(abs(gate.x)-12.67)-1.98);
        float tyre=1.-smoothstep(.14,.88,track+.19*weathering);
        diffuseColor.rgb*=.936+aggregate*.51+grit*.68+streak*.13+weathering*.248+wear*.092-tyre*.083;
        diffuseColor.rgb+=vec3(.017,.018,.022)*smoothstep(.197,.39,grit+.237*aggregate);
       }
       if(abs(gate.y-12.)<4.35&&abs(gate.x)<7.08&&abs(outerPos.y-.3575)<.002){
        vec2 turf=gate-vec2(0.,12.);
        float tufts=texture2D(grain,turf*vec2(.489,.291)).r-.5;
        float pile=texture2D(grain,turf*vec2(.213,.028)).r-.5;
        float panel=floor((turf.x+7.065)/1.57);
        float tint=texture2D(grain,(vec2(panel,71.)+.5)/256.).r-.5;
        float row=sin(6.283185*(turf.x*38.+.44*pile))*(1.-smoothstep(.22,.62,fwidth(turf.x)*38.));
        float base=smoothstep(.92,1.49,abs(turf.y));
        diffuseColor.rgb*=vec3(1.+.15*tint,1.+.07*tint,1.-.14*tint);
        diffuseColor.rgb*=(.958+.105*mod(panel,2.)+.61*tufts+.33*pile+.103*row)
                         *(.64+.36*max(base,smoothstep(5.5,5.9,abs(turf.x))));
       }
      }
   `).replace('#include <opaque_fragment>',`
     // Both strips run parallel to the broad faces of the granite. End the
     // light at the slab edges, including when seen from the roadway.
     vec2 rel=outerPos.xz-vec2(564.,973.);
     vec2 local=mat2(.998896,.046983,-.046983,.998896)*rel;
     if(abs(local.x)<5.36 && abs(local.y-12.)<.90 && outerPos.y>.21){
       float h=max(.0,outerPos.y-.23);
       float lens=1.-smoothstep(.01,.08,abs(abs(local.y-12.)-.757));
       float fade=exp(-.88*h)*(.89+.11*cos(6.478*local.x)*exp(-h));
       outgoingLight+=uplight*vec3(1.,.677,.345)*(lens*1.27+diffuseColor.rgb*.84*fade);
     }
     #include <opaque_fragment>
   `);
 };
 // The source stores exactly two solid, L-shaped roof placeholders together.
 // Only remove this pair when its dimensions and vertex count both match.
 const roofs=scene.children.find(m=>{
   const g=m.geometry;if(!g||g.attributes.position?.count!==212||!g.attributes.mask)return false;
   g.computeBoundingBox();
   const {min,max}=g.boundingBox;
   return min.x>538&&max.x<590&&min.z>960&&max.z<979&&min.y===0&&max.y<4.5;
 });
 if(roofs)scene.remove(roofs);
 function batch(parent,name,geo,mat,parts,shadow=true){
   if(!parts.length)return;
   const mesh=new T.InstancedMesh(geo,mat,parts.length);mesh.name=name;
   let i=0;
   for(const [x,y,z,w,h,b,c,a=0] of parts){
     const C=Math.cos(a),S=Math.sin(a);
     matrix.set(C*w,0,S*b,x,0,h,0,y,-S*w,0,C*b,z,0,0,0,1);
     mesh.setMatrixAt(i,matrix);mesh.setColorAt(i++,color.setHex(c));
   }
   mesh.computeBoundingSphere();mesh.castShadow=shadow;mesh.receiveShadow=shadow;
   parent.add(mesh);return mesh
 }
 let site;
 function box(...p){site.boxes.push(p)}
 function ball(...p){site.balls.push(p)}
 function solid(x,z,w,b){site.blocks.push([x,z,w/2+.18,b/2+.18])}
 function start(name,x,z,angle,width,front,back){
   const root=new T.Group(),C=Math.cos(angle),S=Math.sin(angle);
   // The highest original curbstone is at .373 m. Bridge its raised lip
   // inside the entrance apron to keep it out of the pedestrian crossings.
   const level=name==='东南门'||name==='西校门'?.25:.38;
   root.name=name;root.position.set(x,level,z);root.rotation.y=angle;scene.add(root);
   site={root,x,z,C,S,boxes:[],balls:[],flowers:[],blocks:[]};sites.push(site);
   // Limit newly walkable cells to the small paved forecourt, including the
   // open lanes beneath the old southeast gate roof. Keep the street beyond
   // the pavement, other buildings and water outside the walking area.
   const r=Math.ceil(Math.hypot(width/2,front));
   for(let i=Math.max(0,Math.floor((940+x-r)*2));i<Math.min(3800,(940+x+r)*2);i++){
     for(let j=Math.max(0,Math.floor((910+z-r)*2));j<Math.min(4700,(910+z+r)*2);j++){
       const X=(i+.5)/2-940-x,Z=(j+.5)/2-910-z;
       const u=X*C-Z*S,v=X*S+Z*C;
       if(Math.abs(u)<width/2-.25&&v> -back+.25&&v<front-.25)nav[j*3800+i]=Math.round(level*100);
     }
   }
   const mid=(front-back)/2,len=front+back;
   box(0,-.29,mid,width,.58,len,0x777774);
   for(const s of [-1,1]){
     box(s*(width/2-1.35),-.196,mid,2.7,.45,len,0xc3b9aa);
     box(s*(width/2-2.78),.008,mid,.15,.06,len,0xd5cbbd);
     box(s*(width/2-3.02),.007,mid,.105,.012,len-.5,0xe5cb86);
   }
 }
 function finish(){
   batch(site.root,site.root.name+' · 砌体与铺装',cube,mineral,site.boxes);
   batch(site.root,site.root.name+' · 石雕与灯具',round,mineral,site.balls);
   site.petals=batch(site.root,site.root.name+' · 花坛',petal,mineral,site.flowers);
   delete site.boxes;delete site.balls;delete site.flowers;
 }
 function legend(words,x,y,z,w,h,ink){
   let m;
   if(words==='清华大学'){
     m=gateInscription(T,w,h,ink)
   }else{
     const cn=document.createElement('canvas');cn.width=2048;cn.height=Math.round(2048*h/w);
     const g=cn.getContext('2d');
     g.fillStyle=ink;g.font='bold '+Math.round(cn.height*.8)+'px STKaiti,KaiTi,"Noto Serif CJK SC",serif';
     g.textAlign='center';g.textBaseline='middle';g.fillText(words,1024,cn.height*.51,2010);
     const map=new T.CanvasTexture(cn);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
     const mat=new T.MeshPhongMaterial({map,alphaTest:.32,specular:0x111111,shininess:32,
       emissiveMap:map,emissiveIntensity:.12,emissive:0xfff9ef});
     m=new T.Mesh(new T.PlaneGeometry(w,h),mat)
   }
   m.name=words;m.position.set(x,y,z);m.receiveShadow=true;site.root.add(m)
 }
 const nearStone={value:0};
 function nameStone(){
   // Project the motto on the reverse side of the same stone, so the
   // letters cannot float away from the surface as the viewer walks past.
   const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=327;
   const ctx=canvas.getContext('2d');
   ctx.fillStyle='#000';ctx.fillRect(0,0,2048,327);ctx.fillStyle='#fff';
   ctx.font='bold 262px STKaiti,KaiTi,"Noto Serif CJK SC",serif';
   ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.fillText('自强不息　厚德载物',1024,167,2010);
   const motto=new T.CanvasTexture(canvas);motto.anisotropy=8;
   const material=new T.MeshPhongMaterial({vertexColors:true,specular:0x282424,shininess:21});
   material.extensions={derivatives:true};
   material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{grain:{value:grain},motto:{value:motto},uplight,nearStone});
    shader.vertexShader='varying vec3 slab;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nslab=position;');
    shader.fragmentShader=`uniform float uplight,nearStone;
     uniform sampler2D grain,motto;
     varying vec3 slab;
    `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 p=slab.xy+slab.z*vec2(.736,.785);
      vec2 uvBack=vec2(.5)-vec2(slab.x/9.28,-(slab.y+.035)/1.48);
      float script=texture2D(motto,uvBack).r*step(slab.z,-.459);
      float body=step(.19,diffuseColor.r)*(1.-script);
      float spots=texture2D(grain,p*.362).r-.5;
      float quartz=texture2D(grain,p*.039).r-.5;
      float mottled=texture2D(grain,p*.0098).r-.5;
      float relief=-script*.008;
      float flakes=0.;
      if(nearStone>.5){
       float chips=texture2D(grain,mat2(.81,-.47,.47,.81)*p*.962).r-.5;
       flakes=smoothstep(.189,.44,chips+.32*spots);
       float mica=smoothstep(.183,.41,-chips-.43*spots);
       diffuseColor.rgb*=1.+body*(.48*flakes-.61*mica+.39*chips);
       relief+=body*(chips*.00063+spots*.00057);
      }
      diffuseColor.rgb*=1.+body*(.55*spots+.175*quartz+.086*mottled);
      diffuseColor.rgb+=vec3(.027,.009,-.015)*body*quartz;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.0152,.0137,.0116),script);
      diffuseColor.rgb*=mix(.75,1.,smoothstep(-1.45,-1.19,slab.y));
    `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      // Make a small perturbation in view space, with the mottled stone
      // polished along some crystal faces. The front cut is real geometry.
      if(nearStone>.5){
       vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
       vec3 a=cross(dy,normal),b=cross(normal,dx);
       float det=dot(dx,a);
       normal=normalize(normal-sign(det)*(a*dFdx(relief)+b*dFdy(relief))/max(abs(det),1.e-8));
      }
      specularStrength*=.09+body*(.33+flakes*1.65);
    `).replace('#include <opaque_fragment>',`
      float h=slab.y+1.718;
      float fade=exp(-.84*h)*(.91+.09*cos(6.478*slab.x)*exp(-h));
      outgoingLight+=uplight*vec3(1.,.677,.345)*diffuseColor.rgb*fade*body;
      #include <opaque_fragment>`);
   };
   const mesh=new T.Mesh(engravedStone(T,10.69,2.89,.92,'#181614'),material);
   mesh.name='清华大学 · 双面校名石';mesh.position.set(0,1.705,12);
   mesh.castShadow=mesh.receiveShadow=true;site.root.add(mesh)
 }
 function railing(x,z,w,h=1.5){
   box(x,.18,z,w,.36,.32,stone);
   for(const y of [.39,h-.14,h])box(x,y,z,w,.06,.075,iron);
   const n=Math.ceil(w/.215);
   for(let j=0;j<=n;j++)box(x+w*(j/n-.5),h/2+.17,z,.036,h-.23,.036,iron);
   solid(x,z,w,.3)
 }
 const gateTrim=[],windows=[];
 function fine(...p){gateTrim.push(p)}
 function cabin(x,z,w,b,trim){
   solid(x,z,w,b);box(x,1.44,z,w,2.88,b,glass);
   box(x,.48,z,w+.12,.96,b+.1,trim);box(x,2.74,z,w+.16,.32,b+.16,trim);
   box(x,2.99,z,w+.6,.18,b+.58,iron);box(x,3.11,z,w+.56,.095,b+.54,steel);
   for(const k of [-1,1]){
     for(let u=-1;u<=1;u++)box(x+u*w*.49,1.765,z+k*b/2,.077,1.64,.091,steel);
     for(let v=-1;v<=1;v++)box(x+k*w/2,1.765,z+v*b*.49,.091,1.64,.077,steel);
     box(x,2.31,z+k*(b/2+.018),w,.075,.072,steel);
     box(x+k*(w/2+.018),2.31,z,.072,.075,b,steel);
   }
   if(site.root.name==='东南门'){
    const frame=0xb8bbb7,lip=0x4d5354;
    windows.push([x,z,w,b]);
    box(x,2.896,z,w+.43,.055,b+.431,0x717878);
    box(x,3.161,z,w+.629,.053,b+.612,frame);
    for(const s of [-1,1]){
     const u=x+s*(w/2+.034),v=z+s*(b/2+.034);
     for(const y of [.959,2.572,2.805]){
      fine(x,y,v,w+.12,.041,.11,lip);
      fine(u,y,z,.111,.041,b+.121,lip)
     }
     for(const y of [.144,.857,1.016,2.221]){
      fine(x,y,v,w+.169,.044,.136,frame);
      fine(u,y,z,.139,.044,b+.162,frame)
     }
     const n=Math.ceil(b/1.25);
     for(let i=1;i<n;i++)fine(u,1.418,z+b*(i/n-.5),.071,2.512,.051,frame);
     for(const k of [-1,1]){
      const corner=x+k*w*.493;
      box(corner,1.454,v,.117,2.883,.122,frame);
      fine(x+k*w*.475,1.788,v,.027,1.532,.033,lip)
     }
     for(let j=0;j<6;j++)fine(x,.338+j*.069,v+s*.044,w*.567,.025,.045,0x5d6365)
    }
   }
 }
 // Share the campus glass shader with the gatehouses. Use a single static
 // mesh so reflections follow the camera around the return walls, too.
 function boothGlass(){
  const mat=scene.children.find(m=>m.material?.customProgramCacheKey?.()==='campus')?.material;
  if(!mat)return;
  const pos=[],uv=[],rgb=[];
  for(const [x,z,w,b] of windows)for(let j=0;j<4;j++){
   const a=j*half,c=Math.cos(a),s=Math.sin(a);
   const wide=(j%2?b:w)*.5-.038,d=(j%2?w:b)*.5+.009;
   for(const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
    const dx=(2*u-1)*wide;
    pos.push(x+dx*c+d*s,.962+v*1.616,z-dx*s+d*c);
    uv.push(u,v);rgb.push(.043,.089,.103)
   }
  }
  const g=new T.BufferGeometry(),n=pos.length/3;
  for(const [key,values,size] of [['position',pos,3],['uv',uv,2],['color',rgb,3]])
   g.setAttribute(key,new T.Float32BufferAttribute(values,size));
  g.setAttribute('mask',new T.Uint8BufferAttribute(new Uint8Array(n).fill(14),1));
  g.setAttribute('occ',new T.Uint8BufferAttribute(new Uint8Array(n).fill(255),1,true));
  g.computeVertexNormals();g.computeBoundingSphere();
  const m=new T.Mesh(g,mat);m.name='东南门 · 岗亭玻璃';m.receiveShadow=true;
  site.root.add(m)
 }
 function flowerbed(x,z,w,b,timber=false){
   solid(x,z,w,b);box(x,.18,z,w,.36,b,timber?0x492c22:0x837b72);box(x,.34,z,w+.09,.09,b+.09,timber?0x875240:cap);
   if(timber){
     const count=Math.ceil(w/.126);
     for(let i=0;i<count;i++)box(x+w*((i+.5)/count-.5),.17,z,w/count-.013,.28,b+.032,i%3?0x703c2a:0x7b4432)
     if(site.root.name==='东南门')for(const s of [-1,1]){
      for(let j=0;j<14;j++)fine(x+s*w*.501,.176,z+b*((j+.5)/14-.5),.055,.299,b/14-.009,j%3?0x743729:0x8b4533);
      fine(x+s*w*.503,.368,z,.082,.044,b+.103,0x9b5440);
      fine(x,.364,z+s*b*.512,w+.071,.047,.06,0xa26047);
      for(const k of [-1,1]){
       fine(x+s*w*.473,.189,z+k*b*.486,.094,.338,.104,0x542e23);
       for(const y of [.13,.29])fine(x+s*w*.472,y,z+k*(b/2+.032),.022,.022,.012,0xd09d74)
      }
     }
   }
   box(x,.41,z,w-.08,.15,b-.1,0x424d23);
   for(let i=0;i<w*b*17;i++){
     const X=x+(rand()-.5)*(w-.15),Z=z+(rand()-.5)*(b-.13),r=.19+rand()*.22;
     site.flowers.push([X,.49,Z,r,r,r,choose([0x495822,0x516b2f,0x69772e])]);
     site.flowers.push([X,.47+r*.5,Z,r*.49,r*.39,r*.5,choose([0xcf2621,0xcd2e26,0xed5040,0xffc44d])]);
   }
 }
 // A close view exposes the faceted proxy plants. Replace them at the
 // same stems with folded leaf blades and cupped, five-lobed flowers.
 function planterDetail(){
  const plants=new T.Group();plants.name='东南门 · 花箱近景';site.root.add(plants);
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const leaves=[],flowers=[];
  site.flowers.forEach(([x,y,z,w,h,b,t],i)=>{
   const a=i*2.39996;
   if(i%2===0)leaves.push([x,y,z,w,h,b,t,a]);
   else{
    // The low-detail proxy places every bloom straight above a clump.
    // Offset the higher and lower heads slightly inside the planter lip.
    flowers.push([x,y+.029*Math.sin(a),z,w*.973,h,b*.973,t,a]);
    flowers.push([x+.092*Math.cos(a),y-.043,z+.093*Math.sin(a),w*.61,h*.75,b*.61,t,a+.46])
   }
  });
  for(const bloom of [false,true]){
   const pos=[],tint=[];
   function p(a,r,y){return [r*Math.cos(a),y,r*Math.sin(a)]}
   function tri(a,b,c,root,tip){
    pos.push(...a,...b,...c);
    for(const t of [root,tip,tip])tint.push(t,t,t)
   }
   if(bloom){
    for(let j=0;j<5;j++){
     const a=j*Math.PI*.4;
     const root=[0,-.168,0],left=p(a-.663,.287,.149),right=p(a+.663,.287,.149);
     const l=p(a-.324,.478,.197),r=p(a+.324,.478,.197),tip=p(a,.525,.239);
     tri(root,left,l,.42,.93);tri(root,l,tip,.44,1.09);
     tri(root,tip,r,.44,1.01);tri(root,r,right,.42,.89)
    }
   }else{
    for(let j=0;j<12;j++){
     const a=j*2.39996,r=.503-.118*(j%3),h=.163+.151*(j%3);
     const base=p(a,.024,-.092),tip=p(a,r,h);
     const l=p(a-.516,.34,h*.735),mid=p(a,.327,h*.983),b=p(a+.516,.34,h*.735);
     tri(base,l,mid,.492,.816);tri(base,mid,b,.62,1.074);
     tri(tip,mid,l,1.188,.895);tri(tip,b,mid,1.207,1.141)
    }
   }
   const mesh=new T.BufferGeometry();
   mesh.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   mesh.setAttribute('color',new T.Float32BufferAttribute(tint,3));mesh.computeVertexNormals();
   const o=batch(plants,bloom?'花冠':'叶片',mesh,mat,bloom?flowers:leaves,false);
   o.receiveShadow=true
  }
  return plants
 }
 function lane(x,z){
   box(x,.42,z,.32,.84,.49,0x454d52);box(x,.94,z,.28,.22,.46,0xe1b02d);
   box(x,1.77,z,.07,1.51,.08,steel);box(x,2.46,z,.27,.14,.24,iron);
   solid(x,z,.32,.49);
 }
 // Eight stepped granite piers, two low glazed gatehouses, and the freestanding
 // stone with the name on the south face and the motto on the north face.
 start('东南门',564,973,.047,49.5,34,10.6);
 for(const s of [-1,1]){
   const granite=0x9d9596;
   for(const [u,w,h] of [[5.42,1.77,8.15],[7.89,1.77,8.15],[17.6,1.7,7.74],[20.06,1.7,7.74]]){
     const x=u*s;
     box(x,h/2,0,w-.036,h,1.99,0x636367);
     const course=(h-.57)/9;
     for(let j=0;j<9;j++)box(x,(j+.5)*course,0,w,course-.016,2.01,j%3?granite:0x9c999a);
     box(x,.36,0,w+.12,.72,2.14,0x79787c);
     box(x,.749,0,w+.06,.055,2.08,0xaaa6a7);
     // Broad plain cap above a pair of recessed shadow lines.
     box(x,h-.325,0,w,.56,2.01,granite);
     for(const y of [h-.57,h-.38])box(x,y,0,w+.078,.114,2.096,0xa8a5a3);
     box(x,h-.06,0,w+.067,.42,2.084,0xa09da0);
     box(x,h+.183,0,w+.098,.064,2.108,0xbbb8b5);
     // The two narrow shadow courses continue round the pier returns.
     for(const y of [h-.493,h-.301]){
      box(x,y,0,w+.026,.038,2.036,0x645e60);
      fine(x,y+.034,0,w+.052,.026,2.059,0xb4adae)
     }
     for(const k of [-1,1]){
      fine(x+k*(w*.5-.012),h*.5,0,.03,h-1.563,2.016,0xa8a3a3);
      fine(x,.685,k*1.079,w+.129,.039,.035,0x666467);
      fine(x,.074,k*1.075,w+.142,.133,.058,0x656369)
     }
     solid(x,0,w+.12,2.14);
   }
   box(s*12.55,4.36,-1.38,10.9,.28,6.45,0x797e7f);
   box(s*12.55,4.54,-1.38,10.9,.12,6.45,0xa6a9a9);
   for(let k=0;k<10;k++){
    const x=s*(7.8+k*1.06);
    box(x,4.14,-1.4,.091,.17,6.18,steel);
    fine(x,4.061,-1.399,.17,.036,6.326,0x858985);
    fine(x,4.202,-1.399,.165,.038,6.346,0xc5c6bf)
   }
   for(const y of [-3.17,-1.44,.29])fine(s*12.55,4.192,y,10.718,.067,.083,0x7c7d79);
   for(const u of [9.924,15.207]){
    fine(s*u,4.038,-1.37,.373,.077,1.362,0x585a59);
    fine(s*u,3.992,-1.37,.316,.026,1.275,0xf1eada)
   }
   for(const z of [-4.58,1.83]){
     box(s*12.55,4.39,z,10.95,.36,.11,0xabaeb0);
     box(s*12.55,4.33,z,10.96,.028,.129,0x54555b);
     fine(s*12.55,4.55,z,11.01,.074,.169,0xd0cfc6);
     fine(s*12.55,4.229,z,11.02,.047,.155,0x585956);
     for(let i=-4;i<=4;i++)fine(s*12.55+1.186*i,4.435,z,.015,.142,.134,0x7d7d7d)
   }
   box(s*8.22,2.08,-4.14,.24,4.16,.24,steel);solid(s*8.22,-4.14,.24,.24);
   cabin(21.51*s,-3.37,4.26,6.82,stone);
   cabin(12.36*s,-1.29,1.65,3.47,steel);
   railing(s*32,-1.32,17,1.64);
   for(const i of [8.6,13.54]){
    const x=s*i;
    lane(x,1.56);
    // Upright red-and-white barrier arms leave the original lanes open.
    box(x,1.962,1.424,.117,1.903,.078,0xe7e4d9);
    for(let j=0;j<5;j++)box(x,1.198+.366*j,1.424,.125,.145,.091,0xa82e2e);
    for(const k of [-1,1]){
     fine(x,2.462,1.56+k*.135,.168,.086,.045,0x161c20);
     fine(x,.738,1.56+k*.254,.203,.138,.023,0x1c262b);
     fine(x,.772,1.56+k*.266,.104,.023,.009,0x449d80)
    }
   }
   for(const i of [10.51,14.91])box(s*i,.012,11,.103,.018,16,0xe9e8d9);
   for(let j=0;j<3;j++)flowerbed(s*(6.15+j*.23),14.02-j*2.03,1.09,1.86,true);
   for(const f of [-1,1]){
     box(s*6.655,.56,f*1.008,.7,1.12,.096,iron);
     box(s*18.83,.56,f*1.008,.76,1.12,.096,iron)
   }
 }
 // The 2019 replacement is a single slab. Both inscriptions face strips
 // of recessed ground lighting, with turf between the rows of flower boxes.
 box(0,.04,12,14.42,.08,8.96,0x939492);
 box(0,.087,12,14.13,.041,8.68,0x55752e);
 box(0,.14,12,11.1,.124,1.89,0x818080);
 box(0,.198,12,10.83,.125,1.22,0x666565);
 nameStone();
 solid(0,12,11.1,1.89);
 for(const s of [-1,1]){
   box(0,.21,12+s*.757,10.8,.022,.216,0x353738);
   for(let i=-5;i<=5;i++)box(i*.97,.225,12+s*.757,.933,.008,.13,0xe3d5b7);
   for(const edge of [-1,1])fine(0,.224,12+s*.757+edge*.092,10.79,.016,.022,0x727371);
   for(let i=-6;i<=6;i++){
    box(i*1.1,.047,12+s*4.42,1.085,.092,.135,0xbdbcb4);
    fine(i*1.1,.099,12+s*4.417,1.089,.018,.124,0xc7c3bc)
   }
   for(let i=-3;i<=3;i++)box(s*7.127,.069,12+i*1.24,.134,.116,1.223,0xbcb7b1)
 }
 boothGlass();
 site.trim=batch(site.root,'东南门 · 石缝、木作与门廊五金',cube,mineral,gateTrim);
 site.foliage=planterDetail();
 for(let i=-6;i<=6;i++)box(i*1.42,.012,26,.58,.014,4.15,0xe5e1d6);
 finish();
 // The west facade is square-headed, with stepped rather than semicircular
 // openings. The two inset passages stay open beside the taller centre bay.
 start('西校门',-914,597.4,-half-.046,28,25,7);
 const ash=0x99999c,shadow=0x65666a,lip=0xb3b3b6;
 // Recessed joints between rectangular slabs. Vary adjacent blocks only
 // slightly so the courses stay quiet behind the gilt characters.
 function masonry(x,y,w,h,b,cols,rows){
   box(x,y,0,w-.014,h-.012,b-.052,shadow);
   const cw=w/cols,ch=h/rows;
   for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
     const shade=[ash,0x9f9ea0,0x979799,0x9d9c9e,0x9a999a][(i*3+j*2+i*j)%5];
     box(x+(i+.5)*cw-w/2,y+(j+.5)*ch-h/2,0,cw-.014,ch-.013,b,shade)
   }
 }
 function lion(x){
   const z=2.24,grey=0xb7b7b6;
   solid(x,z,1.26,1.57);
   for(const [y,w,h,b] of [[.125,1.32,.25,1.62],[.55,1.07,.64,1.33],[.95,1.22,.21,1.47]])box(x,y,z,w,h,b,grey);
   for(const y of [.29,.81])box(x,y,z,1.15,.068,1.4,0xa29f9f);
   box(x,.55,z+.673,.84,.355,.042,0x999996);
   box(x,.55,z+.697,.76,.291,.025,grey);
   ball(x,1.54,z-.16,.91,1.17,.96,grey);ball(x,2.04,z+.27,.88,.88,.95,grey);
   ball(x,1.9,z+.69,.56,.35,.32,grey);ball(x,2.02,z+.85,.23,.13,.059,shadow);
   ball(x,1.896,z+.84,.42,.06,.06,0x706a62);ball(x,1.78,z+.71,.42,.14,.26,grey);
   ball(x,1.49,z+.53,.63,.108,.51,0x959388);
   ball(x,1.37,z+.749,.16,.21,.141,0xa9a8a6);
   for(let s of [-1,1]){
     ball(x+s*.19,2.12,z+.69,.14,.083,.105,shadow);ball(x+s*.33,2.37,z+.19,.28,.32,.23,grey);
     ball(x+s*.21,2.19,z+.69,.34,.104,.18,grey);
     ball(x+s*.36,1.46,z-.19,.38,.71,.74,grey);
     ball(x+s*.28,1.36,z+.32,.25,.61,.32,grey);ball(x+s*.28,1.12,z+.43,.31,.17,.47,grey);
     for(let j=-1;j<=1;j++)ball(x+s*.28+j*.085,1.107,z+.636,.087,.106,.111,grey)
   }
   for(let j=0;j<23;j++){
     const a=j*Math.PI*2/23;
     for(let i=0;i<3;i++)ball(x+(.44-i*.042)*Math.cos(a+i*.09),2.05+(.44-i*.052)*Math.sin(a+i*.09),z+.16+.17*i,.17,.17,.21,grey)
   }
 }
 for(const s of [-1,1]){
   for(const [u,w,h] of [[3.36,2.38,8.01],[7.77,2.36,7.62]]){
     const x=s*u;
     masonry(x,h*.5,w,h,2.43,3,12);
     solid(x,0,w+.14,2.5);
     // Full-height returns fold over the recessed central panels.
     for(const f of [-1,1]){
       box(x+f*(w/2-.144),h*.479,0,.277,h*.958,2.61,ash);
       box(x+f*(w/2-.304),h*.46,0,.065,h*.92,2.56,0x808084);
       box(x+f*(w/2-.354),h*.45,0,.039,h*.9,2.51,lip)
     }
     box(x,.32,0,w+.07,.64,2.68,0x858589);
     box(x,h-.078,0,w-.09,.156,2.55,lip);
     box(x,h+.225,0,w-.47,.452,2.21,ash);
     box(x,h+.46,0,w-.498,.058,2.23,lip)
   }
   masonry(s*5.57,5.15,2.054,3.68,1.91,2,6);
   box(s*5.57,7.04,0,2.06,.132,2.06,lip);
   box(s*5.57,6.87,0,2.06,.124,1.99,0x828286);
   for(let j=0;j<3;j++){
     const w=(j+1)*.2;
     box(s*(2.17-w*.5),5.335+.218*j,0,w,.227,2.34,ash);
     for(const k of [-1,1])box(s*5.57+k*(1.03-w*.32),2.94+.154*j,0,w*.65,.172,1.96,ash);
   }
   lion(s*3.36);railing(s*16.45,0,7.1,1.93);
   cabin(s*11.23,-1.68,3.99,4.87,ash);
   flowerbed(s*10.98,1.89,3.58,.89,true);
   // Tall gates fold into the inner reveals. Keep each passage unobstructed.
   for(const [u,h] of [[2.11,3.94],[6.53,2.27]]){
     for(let i=0;i<10;i++)box(u*s,h*.5,-1.18+i*.22,.057,h,.038,iron);
     for(const y of [.21,h*.6,h-.14])box(u*s,y,-.18,.084,.056,2.06,iron)
   }
 }
 // Deep masonry panel, stepped head and reveals. The letters on the
 // post-1983 gate are two metres tall, with gold metal faces.
 masonry(0,8.22,9.38,4.03,2.97,10,7);
 box(0,10.29,0,9.42,.13,3.026,lip);
 box(0,10.424,0,9.01,.147,2.68,ash);
 box(0,10.585,0,8.54,.19,2.46,ash);
 for(let j=0;j<3;j++)box(0,6.145-j*.121,0,8.91-j*1.1,.134,2.87-j*.25,j===1?0x828184:ash);
 legend('清华大学',0,8.231,1.504,7.96,2.05,'#ffcf51');
 for(let s of [-1,1])for(let j=0;j<5;j++)box(s*(1.15+j*1.47),.011,12.4,.63,.015,3.38,0xe2e0d6);
 finish();
 // The new east vehicle gate has open steel girders on a thin, pale
 // canopy. The older road gates have freestanding posts and side cabins.
 function canopy(x,z,w,b,h,paint,deep){
   box(x,h-.063,z,w,.126,b,paint);
   box(x,h-.136,z,w-.12,.034,b-.13,deep?0xc4b9a5:0x939897);
   for(const k of [-1,1]){
     box(x,h-.094,z+k*b*.5,w+.08,.192,.11,paint);
     box(x,h-.048,z+k*b*.5,w+.09,.027,.132,0x737979);
     box(x+k*w*.5,h-.075,z,.094,.167,b,paint)
   }
   const count=deep?5:3;
   for(let j=0;j<count;j++){
     const u=x+(w-1.5)*(j/(count-1)-.5);
     box(u,h+.137,z,.095,.287,b+.43,paint);
     box(u,h+.282,z,.203,.048,b+.44,paint);
     box(u,h+.025,z,.205,.05,b+.44,paint)
   }
   const spans=Math.ceil(w/1.16);
   for(let j=0;j<spans;j++)box(x+w*((j+.5)/spans-.5),h-.174,z,.047,.066,b-.11,paint);
   for(const k of [-1,1])box(x+k*w*.25,h-.204,z,w*.21,.095,.214,0xebe7d7)
 }
 function post(x,z,h,paint){
   box(x,h*.5,z,.21,h,.274,paint);box(x,.22,z,.29,.44,.338,steel);
   solid(x,z,.29,.34)
 }
 function barrier(x,z,w){
   box(x,.1,z,w,.16,.54,steel);
   box(x,.71,z,w,.84,.071,0x4b5355);
   for(const y of [.19,.94,1.19])box(x,y,z,w,.087,.31,steel);
   for(let i=0;i<8;i++)box(x+w*(i/7-.5),.618,z,.046,1.224,.202,0xc3c7c5);
   solid(x,z,w,.54)
 }
 function bollard(x,z){
   box(x,.43,z,.146,.86,.146,iron);box(x,.047,z,.233,.094,.233,iron);
   for(const y of [.51,.72])box(x,y,z,.153,.092,.153,0xead85d);
   solid(x,z,.17,.17)
 }
 function entry(name,x,z,a,width,kind){
   const museum=kind==='foot',east=kind==='east',south=kind==='south';
   const north=name==='北门',junior=name==='紫荆门',residential=name==='西南门',walk=north||museum;
   const trim=east?0xd8d8d0:museum?0x997962:residential?0xa1a19b:junior?0x879299:0x969699;
   const edge=width*.5-1.65;
   start(name,x,z,a,width,museum?13:23,museum?3.8:5);
   for(const s of [-1,1]){
     const H=east?2.11:north?3.42:residential?3.14:2.84;
     box(s*edge,H*.5,0,.71,H,1.11,0x646565);solid(s*edge,0,.79,1.2);
     for(let i=0;i<6;i++)box(s*edge,(i+.5)*H/6,0,.756,H/6-.019,1.17,trim);
     box(s*edge,H+.052,0,.89,.104,1.285,cap);
     railing(s*(edge+3.225),0,5.7,1.89);
     if(!walk){
       const laneX=east?3.58:south?2.33:2.87;
       lane(s*laneX,1.89);
       box(s*laneX,1.87,1.89,.087,1.59,.095,0xe5e3d8);
       for(let j=0;j<4;j++)box(s*laneX,1.22+.36*j,1.89,.09,.14,.11,0xbb4432);
       box(s*laneX,.013,8.17,.095,.016,11.18,0xe2c882);
       bollard(s*laneX,3.59)
     }else{
       for(const u of [1.12,2.46]){
         box(s*u,.477,.25,.275,.954,1.06,steel);
         box(s*u,.97,.25,.276,.053,1.07,0x314754);
         box(s*u,1.17,.57,.11,.37,.13,iron);
         box(s*u,1.33,.57,.206,.275,.086,0x1d3036);
         solid(s*u,.25,.29,1.06)
       }
     }
   }
   const side=residential||south?-1:1;
   const u=side*(edge-(east?2.12:1.57)),v=east?2.44:1.77;
   if(!museum)cabin(u,-.38,east?3.37:2.19,east?4.69:3.52,trim);
   if(east){
     canopy(0,-.49,21.82,6.98,4.68,trim,true);
     for(const s of [-1,1])for(const z of [-2.77,1.27]){
       post(s*3.58,z,4.58,trim);
       box(s*3.58,4.22,z,.281,.62,.382,trim);
       box(s*3.58,4.39,z,1.73,.223,.416,trim)
     }
     for(let i=0;i<3;i++)box(0,4.82,-3.2+2.7*i,21.94,.229,.083,trim);
     barrier(-6.67,-.82,1.86)
   }else if(museum){
     canopy(0,0,9.02,4.41,3.63,0x956f58,false);
     for(const s of [-1,1])for(const z of [-1.51,1.51])post(s*3.27,z,3.49,0x704c3e)
   }else if(north||south||junior){
     const span=north?5.63:south?5.17:3.86;
     const mid=north?-1.42:south?-4.96:-4.12;
     canopy(mid,-.53,span,4.12,3.17,junior?0x49555d:0x888e92,false);
     for(const s of [-1,1])for(const z of [-1.97,.93]){
       const px=mid+s*(span*.5-.22);
       if(!south||px>-5.38)post(px,z,3.03,iron)
     }
   }
   // Compact wayfinding at the side booth keeps the wide glass and
   // exposed steel roof visible from the opposite pavement.
   const label=museum?'艺术博物馆':name,dx=museum?0:u;
   const w=museum?3.9:east?2.77:2.42,y=museum?3.55:2.856;
   const ink=museum?0x694732:0x48515a;
   if(!museum)for(const s of [-1,1])box(dx+s*w*.31,y,v-.28,.103,.208,.51,iron);
   box(dx,y,v+(museum?.53:0),w,.515,.144,ink);
   legend(label,dx,y,v+(museum?.63:.098),w-.25,.524,'#fffbec');
   if(!museum){
     flowerbed(-u,1.62,east?2.53:1.77,.88,true);
     if(!east&&!north)barrier(-u,-.58,1.81);
     if(!north)for(let i=-4;i<=4;i++)box(i*1.21,.012,14,.55,.018,2.43,0xdad6cc)
   }
   finish()
 }
 entry('新东门',888,-170.3,half+.05,21,'east');
 entry('紫荆门',779,-444.1,half+.061,17.4,'north');
 entry('南门',228,1194,.075,20,'south');
 entry('西北门',-573,-253,-half+.117,15.6,'north');
 entry('北门',-603,-604,-half+.163,15.5,'north');
 entry('西南门',-418,1312,-.414,14.7,'north');
 entry('艺术博物馆人行门',906,181,half+.047,10.6,'foot');

 // The roads and buildings beyond the map are only scenery. Keep their
 // surfaces slightly below the source paving, particularly at intersections.
 seed=3178233638; // Street scenery is independent of the number of flowers.
 const roads=[
   [26,[[-924,-1680],[-985,-380],[-958,380],[-953,605],[-869,1030],[-747,1760]]],
   [21,[[-1940,658],[-951,600],[-932,598]]],
   [22,[[-1560,-985],[-249,-931],[536,-950],[1380,-1008]]],
   [18,[[-696,-1040],[-641,-577],[-617,-199],[-626,-91]]],
   [29,[[486,-994],[829,-484],[922,-215],[955,263],[977,658],[1018,1431]]],
   [22,[[-814,1420],[-454,1357],[-223,1454],[171,1256],[297,1232],[571,1034],[952,910],[1740,891]]],
   [28,[[565,1002],[571,1229],[601,1822]]],
   [17,[[213,1236],[248,1524],[292,1982]]],
   [15,[[902,-171],[1205,-191],[1863,-230]]],
   [14,[[795,-445],[1618,-496]]],
   [12,[[-636,-600],[-608,-604]]],[11,[[-625,-247],[-584,-252]]],
   [9,[[-427,1332],[-448,1361]]],[9,[[914,181],[953,179]]]
 ];
 const pavement=[],marks=[],stems=[],crowns=[],segments=[];
 const nearBranches=[],nearLeaves=[],streetLights=[],lamps=[];
 const outer=new T.Group();outer.name='校外街景';scene.add(outer);
 function plant(x,z,r,h,leaf,close){
   const a=rand()*6.28;
   if(close){
     nearBranches.push([x,-.18,z,r,h,r,0xd2c1a7,a]);
     nearLeaves.push([x,-.18,z,r,h,r,leaf,a])
   }else{
     stems.push([x,3*h-.16,z,.32,h*6.16,.32,0x635748]);
     crowns.push([x,-.13,z,r,h,r,leaf,a])
   }
 }
 function lamp(x,z,a){
   streetLights.push([x,3.6,z,.117,7.53,.117,0x6e7170],
     [x,.59,z,.236,1.43,.236,0x464949],[x+Math.cos(a)*.86,7.26,z-Math.sin(a)*.86,1.72,.085,.094,steel,a]);
   lamps.push([x+Math.cos(a)*1.71,7.22,z-Math.sin(a)*1.71,1.13,.23,.55,0xcecfbd,a]);
 }
 function onRoad(px,pz,except,r){
   for(const seg of segments){
     if(seg===except)continue;
     const {x,z,C,S,L,width}=seg;
     const u=(px-x)*C+(pz-z)*S,v=(pz-z)*C-(px-x)*S;
     if(u> -r&&u<L+r&&Math.abs(v)<width*.5+r)return true;
   }
   return false
 }
 for(const [width,line] of roads){
   for(let k=1;k<line.length;k++){
     const [x,z]=line[k-1],[X,Z]=line[k];
     const L=Math.hypot(X-x,Z-z),C=(X-x)/L,S=(Z-z)/L,a=-Math.atan2(S,C);
     const at=(u,v)=>[x+C*u-S*v,z+S*u+C*v];
     const y=-.096+segments.length*.0012;
     function span(parts,u,v,l,b,color,h){
       const [p,q]=at(u,v);parts.push([p,h,q,l,1,b,color,a])
     }
     span(pavement,L/2,0,L+4,width+6,0xaaa79e,y-.018);
     span(pavement,L/2,0,L+1,width,0x767777,y);
     segments.push({x,z,C,S,L,width,at,span,y,a});
   }
 }
 // Resolve intersections before planting. A verge of one street can be the
 // carriageway of another. Keep intersections clear of longitudinal paint.
 for(const seg of segments){
   const {L,width,at,span,y,a}=seg;
   for(let u=5;u<L-5;u+=10){
     if(onRoad(...at(u,0),seg,5))continue;
     span(marks,u,0,9.99,.2,0xe7c960,y+.01);
     for(const sign of [-1,1]){
       span(marks,u,sign*(width/2-.28),9.99,.15,0xdfdfcd,y+.013);
       if(width>=17)span(marks,u,sign*width*.26,4.7,.13,0xe9e8d8,y+.009)
     }
   }
   for(const sign of [-1,1])for(let u=8;u<L-6;u+=12.7){
     const [p,q]=at(u,sign*(width/2+1.24));
     if(onRoad(p,q,seg,4.1))continue;
     let nearest=Infinity;
     for(const g of sites)nearest=Math.min(nearest,Math.hypot(g.x-p,g.z-q));
     if(nearest<28||Math.hypot(p-565,q-985)<30)continue;
     const close=nearest<162;
     plant(p,q,.8+rand()*.42,.81+rand()*.44,choose([0x809743,0x90994b,0x60823a,0x748942,0xa2913c]),close);
     if(close&&Math.round((u-8)/12.7)%3===1)lamp(...at(u+3.6,sign*(width/2+.5)),a+sign*half);
   }
 }
 // Frame the open gate behind the stone, retaining the view to the main building.
 for(const side of [-1,1]){
   for(let j=0;j<6;j++)plant(563+side*11.14-j*.39,953-j*11.1,1.32+rand()*.31,1.25+rand()*.45,
     choose([0x72913a,0x70843a,0x6e9937,0x658537]),true);
   for(let j=0;j<4;j++)plant(564+side*(28+rand()*3),966+j*9.85,1.28,1.31,0x68872b,true);
 }
 const flat=new T.MeshLambertMaterial(),lawn=new T.PlaneGeometry(1,1).rotateX(-half);
 batch(outer,'校外路网',lawn,flat,pavement,false);
 const stripes=batch(outer,'道路分隔线',lawn,flat,marks,false);
 batch(outer,'街灯 · 灯杆',cube,flat,streetLights,false);
 batch(outer,'街灯 · 灯头',round,flat,lamps,false);
 // Keep high-coverage, opaque silhouettes for the distant streets. Near
 // the gates, reuse the campus tree geometry to show individual branches.
 const wood=scene.getObjectByName('树木 · 枝干 · 0 / 1');
 const green=scene.getObjectByName('树木 · 树冠 · 0 / 1');
 const skyline=scene.getObjectByName('树木 · 树冠 · 0 / 2');
 function addStreetTrees(){
   if(!wood||!green)return;
   const bucket=new Map();
   for(let i=0;i<nearLeaves.length;i++){
     const [x,,z]=nearLeaves[i],key=Math.floor(x/300)+32*Math.floor(z/300);
     if(!bucket.has(key))bucket.set(key,[[],[]]);
     const [trunks,leaves]=bucket.get(key);
     trunks.push(nearBranches[i]);leaves.push(nearLeaves[i])
   }
   const branch=wood.material.clone(),leaf=green.material.clone();
   for(const [trunks,leaves] of bucket.values()){
     districts.push(batch(outer,'近街 · 枝干',wood.geometry,branch,trunks,false));
     districts.push(batch(outer,'近街 · 树冠',green.geometry,leaf,leaves,false))
   }
 }
 batch(outer,'行道树 · 树干',new T.CylinderGeometry(.34,.5,1,3,1,true),flat,stems,false);
 if(skyline)batch(outer,'行道树 · 树冠',skyline.geometry,skyline.material.clone(),crowns,false);
 // Preserve the open park to the west. Frame the eastern and southern roads
 // with clusters of mid-rise housing and taller office silhouettes.
 const border=[[-957,-100],[-650,-161],[-646,-872],[487,-946],[924,-291],
   [958,851],[662,945],[598,1019],[268,1267],[-186,1279],[-234,1454],[-445,1454],
   [-562,861],[-883,834],[-960,618]];
 function offCampus(x,z){
   let inside=false;
   for(let i=0,j=border.length-1;i<border.length;j=i++){
     const [u,v]=border[i],[a,b]=border[j];
     if((v>z)!==(b>z)&&x<u+(a-u)*(z-v)/(b-v))inside=!inside
   }
   return !inside
 }
 const facades=new T.MeshLambertMaterial();
 facades.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 cityPos;\n'+s.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\ncityPos=(instanceMatrix*vec4(position,1.)).xyz;');
   s.fragmentShader='varying vec3 cityPos;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec2 tile=vec2((cityPos.x+cityPos.z)/3.2,cityPos.y/3.38);
     vec2 fw=max(fwidth(tile),vec2(.001));
     vec2 pane=1.-smoothstep(vec2(.316,.261)-fw*.5,vec2(.316,.261)+fw*.5,abs(fract(tile)-.5));
     float windowTone=fract(sin(dot(floor(tile),vec2(47.6,45.25)))*731.6);
     float detail=1.-smoothstep(.18,.86,max(fw.x,fw.y));
     float windowMask=mix(.27,pane.x*pane.y,detail)*smoothstep(1.,3.,cityPos.y);
     if(abs(dFdx(cityPos.y))+abs(dFdy(cityPos.y))>.00001){
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.07,.106,.14)+.082*windowTone*detail,windowMask);
       diffuseColor.rgb*=mix(.63,1.,smoothstep(0.,9.,cityPos.y));
     }else diffuseColor.rgb*=.71;
     if(isOrthographic)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.236,.255,.208),.48);
   `).replace('#include <opaque_fragment>',`
     if(isOrthographic)outgoingLight=mix(outgoingLight,vec3(.186,.192,.151),.37);
     #include <opaque_fragment>
   `);
 };
 const towers=new Map();
 function block(x,z,w,h,b,c,a){
   const key=Math.floor(x/440)+32*Math.floor(z/440);
   if(!towers.has(key))towers.set(key,[]);
   const group=towers.get(key);
   group.push([x,h/2-.2,z,w,h,b,c,a]);
   if(h>24)group.push([x,h+.86,z,w*.55,2.15,b*.49,0x9c9b91,a]);
 }
 // Group similar apartment wings around courtyards. Broader, stepped office
 // towers cluster south and east. Gardens stay outside the western park line.
 const plots=[],groves=new Map();
 function copse(x,z,count,span){
   for(let i=0;i<count;i++){
     const a=rand()*6.28,r=span*Math.sqrt(rand()),p=x+Math.cos(a)*r,q=z+Math.sin(a)*r;
     if(!offCampus(p,q)||onRoad(p,q,null,4.8))continue;
     const w=5+rand()*6,h=w*(.91+rand()*.62);
     const tint=choose([0x617540,0x6c824a,0x677c46,0x617a55,0x9d944b]);
     if(sites.some(g=>Math.hypot(g.x-p,g.z-q)<143)){
       // Use real crowns and branch geometry within sight of an entrance.
       if(span>8||Math.abs(p-x)<3){
         nearBranches.push([p,-.18,q,w/10,h/12,w/10,0xcaad8b,a]);
         nearLeaves.push([p,-.18,q,w/10,h/12,w/10,tint,a])
       }
       continue
     }
     const key=Math.floor(p/800)+32*Math.floor(q/800);
     if(!groves.has(key))groves.set(key,[]);
     // A low mound intersects the ground even for the shortest clump.
     groves.get(key).push([p,h*.36-.16,q,w,h,w,tint,a])
   }
 }
 for(let x=-1640;x< -666;x+=78)for(let z=-861;z<540;z+=72){
   if(rand()<.73)copse(x,z,18,37)
 }
 for(let i=-14;i<=14;i++)for(let j=-13;j<=15;j++){
   const x=i*148,z=j*142-i*3;
   if(x< -648&&x> -1660&&z<543&&z> -900||!offCampus(x,z))continue;
   const office=x>395&&z>870||x>994&&z> -403&&z<600;
   const h=(office?9+Math.floor(13*rand()):3+Math.floor(6*rand()))*3.38;
   const tint=office?choose([0x88999f,0xacb7bd,0x82939a,0xc7c2b0,0xb8b3aa]):
     choose([0xc0b19e,0xcec4b1,0xaa9584,0xb6b4a8,0xa59e97]);
   if(!onRoad(x,z,null,85)&&offCampus(x-75,z-72)&&offCampus(x+75,z+72)&&offCampus(x+75,z-72)&&offCampus(x-75,z+72)){
     plots.push([x,-.151,z,147,1,141,0x85847d],[x,-.135,z,139,1,131,choose([0x849069,0x919471,0x8a926d])],
       [x,-.125,z,7,1,134,0xacaba2],[x,-.121,z,137,1,5,0xb8b3a6]);
   }
   if(rand()<.115){copse(x,z,37,56);continue}
   const mirror=rand()<.5?-1:1;
   for(let s of [-1,1])for(let k of [-1,1]){
     const u=x+s*35,v=z+k*36;
     if(!offCampus(u,v)||onRoad(u,v,null,34))continue;
     const height=h+(rand()>.5?3.38:0);
     if(office){
       block(u,v,45,11,43,tint,.04);
       block(u+5*s,v-6*k,30,height,28,tint,.04);
       if(s===mirror)block(u-13*s,v-5*k,10,height*.72,26,0x9babae,.04);
     }else{
       const w=48+rand()*8,b=14+rand()*5;
       block(u,v+10*k,w,height,b,tint,.023);
       if(s===mirror)block(u+16*s,v-11*k,15,height-3,29,tint,.023);
       else block(u,v-19*k,w*.81,height*.83,b,0xbaa995,.023);
     }
     plots.push([u,-.112,v,61,1,60,0x999981]);
     copse(u-s*24,v,4,8)
   }
 }
 addStreetTrees();
 batch(outer,'街坊 · 道路与庭院',lawn,flat,plots,false);
 const mound=new T.OctahedronGeometry(.5);
 for(const group of groves.values())districts.push(batch(outer,'外围绿地',mound,flat,group,false));
 for(const parts of towers.values()){
   const m=batch(outer,'校外街区 · 远景',cube,facades,parts,false);
   districts.push(m)
 }
 function update(x,z,bird,quality){
   const far=quality==='low'?490:1170;
   nearStone.value=!bird&&quality!=='low'&&(x-564.56)**2+(z-984.99)**2<49**2?1:0;
   let nearest=Infinity;
   for(const g of sites){
     const r=Math.hypot(g.x-x,g.z-z);
     nearest=Math.min(nearest,r);
     g.root.visible=bird||r<far;
     if(g.petals)g.petals.visible=!bird&&r<138;
     if(g.trim){
      g.trim.visible=g.foliage.visible=nearStone.value===1;
      g.petals.visible=!g.foliage.visible&&!bird&&r<138
     }
   }
   for(const m of districts){
     const {center,radius}=m.boundingSphere;
     const r=Math.hypot(center.x-x,center.z-z)-radius;
     m.visible=bird||r<far;
     if(m.geometry===wood?.geometry||m.geometry===green?.geometry){
       m.receiveShadow=m.castShadow=!bird&&quality!=='low'&&r<135
     }
   }
   stripes.visible=!bird&&nearest<470
 }
 function blocked(x,z){
   for(const g of sites){
     const a=x-g.x,b=z-g.z;
     if(Math.abs(a)>45||Math.abs(b)>45)continue;
     const u=g.C*a-g.S*b,v=g.S*a+g.C*b;
     for(const [p,q,w,l] of g.blocks)if(Math.abs(u-p)<w&&Math.abs(v-q)<l)return true
   }
   return false
 }
 return {update,blocked,setLight(late){uplight.value=late?1:0}}
}
