// Main facades follow the surveyed wall endpoints. Positive local Z is outwards.
// The original building footprint and interior courtyards stay in campus.bin.
const heritageSites=[
 {name:'图书馆老馆',x:-86.01,z:56.885,a:-Math.atan2(14.81,15.74),width:21.612,landing:2.68,depth:8.89,steps:18,stairHalf:4.78,rise:3.17},
 {name:'西体育馆',x:-381.61,z:25.03,a:Math.PI/2+Math.atan2(2.36,30.16),width:30.252,landing:3.67,depth:5.74,steps:6,stairHalf:9.52,rise:1.12},
 {name:'中央主楼',x:544.445,z:407.225,a:.035,width:49.98},
 {name:'理科楼',x:-561.8695,z:30.4515,a:.04147129,width:21.158},
 {name:'老馆西翼',x:-103.795,z:50.085,a:.06094,width:19.866,reading:true},
 {name:'老馆东翼',x:-77.775,z:72.855,a:-1.5282,width:17.145,reading:true}
].map(e=>({...e,c:Math.cos(e.a),s:Math.sin(e.a)}));
// Widths taper between each entrance apron and its measured curb line.
const forecourts=[
 ['物理楼',-395.185,-280.99,.0601,16.2,17.1,14.4],
 ['机械工程馆',-66.907,467.62952,.05911876,4.98,5.34,4.76],
 ['机械工程馆北门',-68.015,450.825,-3.082474,6.91,3.58,2.71],
 ['机械工程馆北院步道',-69.72,445.21,-1.511678,38.34,2.34,2.34],
 ['主楼西翼',458.835,451.38,.035,4.49,11.34,7.26],
 ['主楼东翼',628.39,444.20,.035,5.71,11.34,7.26],
 ['主楼旗台',544.881,419.664,.035,15.77,8.82,8.82],
 ['主楼旗台南侧',545.433,435.424,.035,18.06,5.04,5.04],
 ['美术学院',707.506,619.84204,-1.5324105,8.44,18.15,12.88],
 ['建华楼北门',241.745,575.575,-3.0947,12.52,17.7,10.7],
 ['建华楼南门',255.011,622.507,.046966,8.75,16.7,11.82],
 ['伟伦楼',435.12152,673.0885,.02557265,15.13,16.89,10.53]
].map(([name,x,z,a,d,w,r])=>({name,x,z,a,d,w,r,c:Math.cos(a),s:Math.sin(a)}));
function onForecourt(x,z){
 if(z< -282||z>690||z> -263&&z<419)return false;
 for(const b of forecourts){
  const dx=x-b.x,dz=z-b.z;
  if(Math.abs(dx)>Math.max(17,b.d+2)||Math.abs(dz)>Math.max(17,b.d+2))continue;
  const u=dx*b.c-dz*b.s,v=dx*b.s+dz*b.c;
  if(v>-.23&&v<b.d+.55&&Math.abs(u)<.54+.5*(b.w+(b.r-b.w)*v/b.d))return true
 }
 return false
}
function historicEntrance(x,z){
 if(z<6||z>74||x< -390||x> -77)return null;
 const b=heritageSites[x< -300?1:0],dx=x-b.x,dz=z-b.z;
 if(Math.abs(dx)>14||Math.abs(dz)>14)return null;
 const u=dx*b.c-dz*b.s,v=dx*b.s+dz*b.c;
 if(v<0||v>b.depth+.18||Math.abs(u)>b.stairHalf+.23)return null;
 return {b,u,v}
}
// The source navigation raster filled in the main portico as a solid wall.
// Reopen the span between its stone end walls, stopping at the glass doors.
function mainPortico(x,z){
 if(z<407||z>422.7||x<517||x>572)return null;
 const b=heritageSites[2],dx=x-b.x,dz=z-b.z;
 const u=dx*b.c-dz*b.s,v=dx*b.s+dz*b.c;
 if(Math.abs(u)>25.24||v<1.39||v>14.1)return null;
 if(Math.abs(v-3.995)<.86){
  const gap=Math.abs(u)-5.5;
  if(gap>-.83&&Math.abs(gap-4.21*Math.round(gap/4.21))<.83)return null
 }
 return .173+2.057*Math.min(1,Math.max(0,(12.44-v)/6.82))
}
function onHistoricSteps(x,z){
 const main=mainPortico(x,z);
 if(main!==null)return main;
 const p=historicEntrance(x,z);
 if(!p)return;
 const {b,v}=p;
 return .17+(b.rise-.17)*Math.min(1,Math.max(0,(b.depth-v)/(b.depth-b.landing)))
}
function historicObstacle(x,z){
 const p=historicEntrance(x,z);
 if(!p)return false;
 const {b,v,u}=p;
 if(v<1.38||Math.abs(u)>b.stairHalf-.48)return true;
 if(b===heritageSites[1]){
  if(v<2.03&&Math.abs(u)>7.91)return true;
  for(const i of [1,3,5,7])if(Math.hypot(Math.abs(u)-i*1.174,v-2.94)<.604)return true
 }
 return false
}
function createHeritage(T,scene){
 const shell=scene.children.find(o=>o.material?.customProgramCacheKey?.()==='campus').material;
 const cube=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(.5,.5,1,24),globe=new T.SphereGeometry(.5,16,12);
 const matte=new T.MeshLambertMaterial(),color=new T.Color(),matrix=new T.Matrix4(),groups=[];
 shell.userData.studioTrim?.(matte);
 const stone=0xc7baa4,pale=0xe2d7c2,ash=0xa69d90,frame=0x433a35,bronze=0x38342d,glass=0x1f323a;
 for(const b of [...heritageSites,...forecourts]){
  const root=new T.Group(),fine=new T.Group(),pos=[],colors=[],uv=[],masks=[],idx=[];
  root.name=b.name;root.position.set(b.x,0,b.z);root.rotation.y=b.a;
  root.add(fine);scene.add(root);groups.push({root,fine,b});
  const blocks=[],trim=[],posts=[],lights=[];
  const box=(...args)=>blocks.push(args),bead=(...args)=>trim.push(args);
  function batch(geo,parts,near=false){
   if(!parts.length)return;
   const m=new T.InstancedMesh(geo,matte,parts.length);
   parts.forEach(([x,y,z,w,h,d,tint,angle=0,turn=0],i)=>{
    const c=Math.cos(angle),s=Math.sin(angle),C=Math.cos(turn),S=Math.sin(turn);
    matrix.set(w*c*C,-h*s*C,d*S,x,w*s,h*c,0,y,-w*c*S,h*s*S,d*C,z,0,0,0,1);
    m.setMatrixAt(i,matrix);m.setColorAt(i,color.setHex(tint))
   });
   m.computeBoundingSphere();m.castShadow=!near;m.receiveShadow=true;
   (near?fine:root).add(m)
  }
  function quad(a,d,e,f,tint,k=0){
   const n=masks.length;color.setHex(tint);
   for(const v of [a,d,e,f]){
    pos.push(...v);colors.push(color.r,color.g,color.b);masks.push(k);
    uv.push(v[0],v[1])
   }
   idx.push(n,n+1,n+2);if(e!==f)idx.push(n,n+2,n+3)
  }
  function face(x,y,z,w,h,tint,k=0){
   const l=x-w/2,r=l+w;
   quad([l,y,z],[r,y,z],[r,y+h,z],[l,y+h,z],tint,k)
  }
  function masonry(x,y,z,w,h,d,tint){
   face(x,y,z,w,h,tint,5);
   if(d>3)face(x,y,z-d,w,h,tint,5);
   for(const X of [x-w/2,x+w/2]){
    quad([X,y,z-d],[X,y,z],[X,y+h,z],[X,y+h,z-d],tint,5)
   }
   box(x,y+h,z-d/2,w+.05,.15,d+.05,ash)
  }
  function sash(x,y,z,w,h,n=4,m=5){
   const lamp=(b.name==='图书馆老馆'&&(Math.abs(x+5.53)<.02&&y>8||x>5&&y>3&&y<4));
   face(x,y,z,w,h,glass,lamp?14.25:14);
   for(let i=0;i<=n;i++)bead(x-w/2+i*w/n,y+h/2,z+.046,i===0||i===n?.094:i===n/2?.067:.032,h+.05,.067,frame);
   for(let i=0;i<=m;i++)bead(x,y+i*h/m,z+.05,w+.07,i===0||i===m?.095:.036,.071,frame);
   box(x,y-.102,z+.075,w+.43,.151,.385,stone)
  }
  function arch(x,y,z,r,h,brick,n){
   const spring=y+h,point=(t,d,dz)=>[x+Math.cos(t)*d,spring+Math.sin(t)*d,z+dz];
   sash(x,y,z,r*2,h,n,Math.max(4,Math.round(n*.75)));
   const N=32,centre=[x,spring,z];
   for(let i=0;i<N;i++){
    let t=i*Math.PI/N,u=(i+1)*Math.PI/N;
    quad(point(t,r,0),point(u,r,0),centre,centre,glass,b.name==='图书馆老馆'&&Math.abs(x+5.53)<.02&&y>8?14.25:14);
    for(const [R,w,d,c] of [[r-.06,.137,.061,frame],[r+.071,.285,.12,i%2?brick:0x844331],[r+.344,.051,.152,stone]]){
     quad(point(t,R,d),point(t,R+w,d),point(u,R+w,d),point(u,R,d),c);
     quad(point(t,R,0),point(t,R,d),point(u,R,d),point(u,R,0),c)
    }
    if(i%2===0)quad(point(t,r+.07,.127),point(t,r+.346,.127),point(t+.012,r+.346,.127),point(t+.012,r+.07,.127),0xbd967a)
   }
   // Fanlight and voussoirs sit at different depths from the sash.
   for(let i=1;i<8;i++){
    const t=i*Math.PI/8;
    bead(x+Math.cos(t)*r/2,spring+Math.sin(t)*r/2,z+.048,r,.049,.052,frame,t)
   }
   for(let s of [-1,1]){
    box(x+s*(r+.193),y+h/2,z-.022,.277,h,.241,brick);
    box(x+s*(r+.196),spring-.035,z+.084,.513,.157,.316,pale)
   }
   box(x,spring+r+.187,z+.119,.321,.525,.189,pale)
  }
  function stair(){
   const {stairHalf:r,landing,steps,depth,rise}=b;
   const h=(rise-.17)/steps,d=(depth-landing)/steps;
   box(0,rise/2,landing/2,r*2,rise,landing+.12,ash);
   box(0,rise-.05,landing/2,r*2,.10,landing,stone);
   for(let i=0;i<steps;i++){
    const top=rise-h*i,z=landing+(i+.5)*d;
    box(0,top/2,z,2*r,top,d+.009,i%2?0xa79c8b:0xada292);
    bead(0,top-.031,z+.015,r*2,.061,d+.052,0xc9bfae);
    for(const s of [-1,1])box(s*(r-.18),(top+.378)/2,z,.36,top+.378,d+.012,stone)
   }
   for(const s of [-1,1]){
    box(s*(r-.19),(rise+.395)/2,landing/2,.38,rise+.395,landing,ash);
    box(s*(r-.19),rise+.41,landing/2,.49,.124,landing+.06,pale)
   }
  }
  function fixtures(x,y,z){
   posts.push([x,y+.3,z,.295,.62,.295,bronze],[x,y+1.42,z,.096,2,.096,bronze]);
   for(const [h,r] of [[.082,.46],[.553,.342],[.639,.21],[2.296,.219],[2.39,.33]])posts.push([x,y+h,z,r,.086,r,bronze]);
   lights.push([x,y+2.742,z,.604,.666,.604,0xffedcb]);
   for(const s of [-1,1]){
    bead(x+s*.278,y+2,z,.68,.052,.063,bronze,s*.39);
    posts.push([x+s*.596,y+2.164,z,.165,.14,.165,bronze]);lights.push([x+s*.596,y+2.445,z,.387,.443,.387,pale])
   }
  }
  function woodDoor(x,y,z,w,h){
   box(x,y+h/2,z,w+.23,h+.18,.25,0x251916);
   for(const s of [-1,1]){
    const u=x+s*w/4;
    box(u,y+h*.5,z+.131,w*.491,h,.091,0x522f22);
    for(let i=0;i<3;i++){
     const v=y+h*(.16+i*.325);
     bead(u,v,z+.184,w*.405,h*.273,.041,0x311d18);
     face(u,v-h*.119,z+.228,w*.367,h*.238,0x663f2b,16);
     for(const k of [-1,1])bead(u+k*w*.18,v,z+.231,.023,h*.239,.021,0x865b39)
    }
    bead(x+s*.113,y+1.19,z+.279,.054,.584,.088,0xb08653);
    for(const k of [-1,1])bead(x+s*.113,y+1.19+k*.262,z+.232,.087,.062,.148,0x866137)
   }
  }
  // Four hipped planes, a high ridge, and a return along each eave.
  function roof(cx,base,cz,w,d,h,clay){
   const k=Math.min(w,d)*.43;
   const corners=(y,u,v)=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([a,b])=>[cx+u*a,y,cz+v*b]);
   const e=corners(base,w/2,d/2),r=corners(base+h,w/2-k,d/2-k);
   for(let i=0;i<4;i++){let j=(i+1)%4;quad(e[i],e[j],r[j],r[i],clay,15)}
   quad(...r,clay,15);
   box(cx,base-.114,cz,w,.26,d,0x635d56);
   box(cx,base+h+.036,cz,w-2*k+.163,.19,d-2*k+.086,0x6b655d)
  }
  // Traverse a wall left to right as seen from outdoors. Bake its frame
  // into the building's existing batches, even for the curved north hall.
  function wall(x,z,X,Z,draw){
   const a=-Math.atan2(Z-z,X-x)-b.a,c=Math.cos(a),s=Math.sin(a);
   const dx=(x+X)/2-b.x,dz=(z+Z)/2-b.z;
   const u=dx*b.c-dz*b.s,v=dx*b.s+dz*b.c;
   const arrays=[blocks,trim,posts,lights,pos,foliage],start=arrays.map(arr=>arr.length);
   draw(Math.hypot(X-x,Z-z));
   function shift(arr,i){
    const x=arr[i],z=arr[i+2];
    arr[i]=u+c*x+s*z;arr[i+2]=v-s*x+c*z
   }
   arrays.forEach((arr,j)=>{
    if(j<4){
     for(let i=start[j];i<arr.length;i++){shift(arr[i],0);arr[i][8]=a}
    }else for(let i=start[j];i<arr.length;i+=3)shift(arr,i)
   })
  }
  // Clusters of five-point vine leaves follow a slightly meandering stem.
  // Use one near-field mesh per facade, with the lamina angled off the wall.
  const foliage=[],leafTint=[];
  let seed=79;
  const rand=()=>(seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
  function ivy(x,y,z,length,reach,down=1){
   const phase=rand()*6.28;
   const tone=[0x3f531f,0x607128,0x526928,0x4e672b,0x8a882c,0x996029];
   for(let j=0;j<length*39;j++){
    const t=rand(),a=phase+t*6.6,spread=(.23+.77*Math.sin(t*3.08))*reach;
    const u=x+Math.sin(a)*.23+(rand()+rand()-1)*spread;
    const v=y+down*t*length,w=z+.026+rand()*.159,r=.059+rand()*.104;
    const f=(rand()-.5)*1.67,c=Math.cos(f)*r,s=Math.sin(f)*r;
    const point=(dx,dy,h)=>[u+c*dx+s*dy,v+c*dy-s*dx,w+h*r];
    const p=point(0,.48,0),tip=point(0,-1,.63),l=point(-.87,.17,.22),rgt=point(.87,.17,.23);
    color.setHex(tone[Math.floor(5*rand()+(down<0?.16:.64))]).multiplyScalar(.72+.58*rand());
    for(const q of [p,l,tip,p,tip,rgt,l,point(-.5,-.54,.17),tip,rgt,tip,point(.55,-.51,.25)]){
     foliage.push(...q);leafTint.push(color.r,color.g,color.b)
    }
   }
  }
  function sideDoor(x){
   woodDoor(x,.155,.492,2.306,2.73);
   for(const s of [-1,1])box(x+1.334*s,1.62,.499,.284,3.11,.343,stone);
   for(const [y,w,h,d,c] of [[.17,3.25,.17,1.17,ash],[3.12,4.487,.27,1.87,ash],[3.39,4.62,.122,1.94,stone]]){
    box(x,y,d*.5,w,h,d,c)
   }
  }
  if(b===heritageSites[0]){
   const brick=0x933f2d,W=b.width;
   // The southwest entrance is on the diagonal between two reading wings.
   masonry(0,.03,.47,W,17.12,10.37,brick);
   box(0,1.36,.49,W+.07,2.73,.26,0x948778);
   for(const [y,h,z,t] of [[.296,.44,.624,ash],[2.71,.24,.72,stone],[3.08,.153,.8,pale],[8.14,.17,.653,stone],[15.98,.23,.67,stone],[16.54,.355,.86,pale],[16.96,.151,1.04,ash]]){
    box(0,y,(z-9.9)/2,W+z-.31,h,z+9.9,t)
   }
   for(let j=-25;j<=25;j++)bead(j*.413,16.274,.731,.219,.274,.284,stone);
   for(let j=-1;j<=1;j++)arch(j*5.53,8.66,.507,1.944,4.35,0x7f3827,8);
   for(const s of [-1,1]){
    for(const x of [2.76,8.41]){
     masonry(s*x,8.22,.77,.635,7.61,.302,0x893623);
     box(s*x,8.443,.693,.853,.432,.484,pale);box(s*x,15.786,.721,.875,.318,.54,pale)
    }
    for(const x of [5.86,8.634]){
     sash(s*x,3.579,.52,1.59,3.15,4,6);box(s*x,6.863,.666,2.058,.241,.369,stone);
     sash(s*x,.707,.644,1.456,1.488,4,3)
    }
    box(s*3.047,5.416,.829,.971,4.645,.851,pale);
    for(let i=0;i<11;i++)bead(s*3.047,3.271+i*.405,1.276,.938,.022,.041,ash);
    for(const h of [3.352,6.818])box(s*3.047,h,1.027,1.155,.236,.843,stone);
    fixtures(s*4.536,3.609,2.351)
   }
   box(0,5.039,.66,5.25,3.787,.364,0x36251f);
   woodDoor(0,3.18,.878,2.625,2.823);
   sash(0,6.109,.924,4.978,.557,10,1);
   for(const s of [-1,1])sash(1.978*s,3.294,.907,.955,2.669,2,5);
   box(0,7.36,1.051,7.324,1.056,.739,0xd3c6ae);
   box(0,7.994,1.16,7.77,.218,1.141,pale);
   box(0,8.153,1.263,7.89,.11,1.23,ash);
   const sign=campusInscription(T,'圖書館',3.44,.851,'#302622',{script:true});sign.position.set(0,7.36,1.455);fine.add(sign);
   for(const k of [-1,1]){
    ivy(k*9.98,3.29,.78,k===1?7.85:4.19,1.01);
    ivy(k*9.08,3.32,.754,k===1?2.78:1.69,1.18);
    ivy(k*7.04,3.24,.827,k===1?2.11:1.45,.84);
    ivy(k*9.86,3.14,.836,2.84,1.08,-1)
   }
   // Link the foot of the steps to the diagonal pavement.
   box(0,.046,12.464,9.888,.242,7.212,0xb8ab99);
   face(0,.028,16.078,9.879,.141,0x938771);
   for(const s of [-1,1])box(s*4.832,.046,12.464,.192,.255,7.222,ash);
   for(let j=-4;j<=4;j++)bead(j*1.044,.17,12.464,.016,.01,7.212,ash);
   for(let j=0;j<12;j++)bead(0,.17,9.227+.601*j,9.411,.01,.014,ash);
   stair();roof(0,17.318,-4.671,22.628,11.885,1.84,0x635f57);
   // Raised middle bay over the diagonal vestibule, including the high
   // windows on its return, visible above the two reading-room roofs.
   for(let i=-2;i<=2;i++){
    const u=i*3.76;
    box(u,14.939,-10.06,2.16,2.239,.175,frame);
    box(u,14.945,-10.176,1.925,2.056,.066,glass);
    for(const k of [-1,0,1])bead(u+k*.49,14.92,-10.224,.061,2.091,.08,frame);
    box(u,13.839,-10.189,2.525,.22,.443,stone)
   }
   // Keep the small service openings that align with the canopies in the
   // mesh. Only the diagonal hall and reading bays receive large fanlights.
   function stacks(width,n,door=false,hall=false){
    const step=width/n;
    masonry(0,.09,.364,width+.17,13.32,.63,0x90412e);
    for(const [y,h,d,t] of [[.69,1.31,.51,0x95887a],[1.31,.18,.64,stone],
      [3.45,.212,.762,pale],[12.54,.201,.65,stone],[13.128,.324,.914,pale]]){
     box(0,y,d*.5,width+.28,h,d,t)
    }
    for(let j=0;j<n;j++){
     const x=step*(j-(n-1)/2),w=Math.min(2.13,step*.49);
     if(door&&j===(n-1)/2)sideDoor(x);
     else sash(x,1.46,.416,w,1.565,4,3);
     if(hall)arch(x,4.168,.412,Math.min(step*.265,1.63),5.88,0x873b29,6);
     else for(const y of [4.189,8.621]){
      sash(x,y,.416,w,3.08,4,6);
      box(x,y+3.246,.454,w+.34,.266,.245,0xb99b80)
     }
     if(j){
      const u=x-step/2;
      masonry(u,3.553,.553,.417,8.651,.19,0x8c3f2e);
      box(u,12.328,.568,.601,.215,.246,stone);
      if(j%2===1)ivy(u,.184,.706,3.122+rand()*5.35,1.162)
     }
    }
   }
   wall(-82.89,32.11,-115.19,34.8,w=>{
    stacks(w,7,true);roof(0,13.636,-5.667,w+1.132,12.901,1.552,0x69645d)
   });
   wall(-65.68,47.65,-82.89,32.11,w=>{
    stacks(w,5,true,true);roof(0,13.625,-5.583,w+1.209,12.722,1.723,0x67625b)
   });
   wall(-39.05,46.91,-65.68,47.65,w=>{
    stacks(w,5,true);roof(0,13.594,-6.474,w+.911,14.651,1.719,0x65615b)
   });
   wall(-35.94,96.56,-39.05,46.91,w=>{
    stacks(w,11,true);
    roof(0,13.607,-8.08,w+1.342,17.872,2.381,0x69655e)
   });
   wall(-60.61,97.44,-35.94,96.56,w=>stacks(w,5,true));
   wall(-59.55,119.67,-60.61,97.44,w=>stacks(w,5,true));
   wall(-74.77,120.38,-59.55,119.67,w=>{
    stacks(w,3,false,true);
    roof(0,13.65,-19.162,w+1.52,40.13,2.166,0x66635e)
   });
   wall(-76.47,98.67,-74.77,120.38,w=>stacks(w,5,true));
  }else if(b===heritageSites[1]){
   const W=b.width,brick=0xa45134;
   masonry(0,0,.387,W,14.216,22.576,brick);
   box(0,.596,.438,W+.1,1.193,.241,ash);
   for(let i=-1;i<=1;i++){
    arch(i*6.33,6.384,.44,2.425,3.91,0x8c3d27,10);
    woodDoor(i*5.93,b.rise,.574,2.621,3.034);
    sash(i*5.93,4.264,.74,2.707,.762,6,2)
   }
   for(const s of [-1,1]){
    for(const x of [11.077,13.484]){
     sash(x*s,1.61,.461,1.327,2.896,3,5);
     sash(x*s,6.418,.46,1.316,4.382,3,6);
     box(x*s,10.974,.505,1.861,.32,.411,stone)
    }
    masonry(9.617*s,1.221,.723,.69,11.917,.35,0x9f482e);
    for(let i=0;i<4;i++){
     const x=s*(1+i*2)*1.174;
     posts.push([x,3.262,2.94,.713,3.994,.713,0xbcb5a6]);
     for(const [y,r,h] of [[1.189,.917,.132],[1.365,.816,.164],[4.98,.763,.082],[5.107,.836,.167]]){
       posts.push([x,y,2.94,r,h,r,stone])
     }
     box(x,5.243,2.94,.947,.144,.947,pale)
    }
   }
   for(const [y,w,h,z,t] of [[5.39,18.657,.218,3.56,ash],[5.696,18.74,.45,3.617,stone],[5.99,19.131,.19,3.894,pale],[6.146,W+.181,.126,.84,ash],[13.426,W+.47,.201,.12,stone],[13.854,W+.95,.29,.07,pale]]){
    box(0,y,z/2,w,h,z+.925,t)
   }
   for(let i=-21;i<=21;i++)bead(i*.68,13.628,.547,.408,.217,.362,pale);
   for(const s of [-1,1]){
    ivy(s*9.82,.18,.747,s===1?7.07:5.36,1.96);
    ivy(s*12.17,.18,.688,s===1?3.66:6.72,1.66);
    ivy(s*14.46,.18,.637,4.088,1.21)
   }
   stair();roof(0,14.363,-10.779,W+1.218,23.835,2.53,0x686563)
   // Return the stone cornice around the higher volume of the front hall.
   for(const [y,h,d,t] of [[13.426,.201,.234,stone],[13.854,.29,.476,pale]]){
    box(0,y,-22.235,W+2*d,h,d*1.66,t);
    for(const s of [-1,1])box(s*(W*.5+d*.27),y,-11.024,d*1.46,h,22.378,t)
   }
   function gymWing(w,n,door=true){
    const step=w/n;
    masonry(0,.08,.326,w+.224,10.866,.649,0xa14c33);
    for(const [y,h,d,c] of [[.61,1.19,.49,ash],[1.231,.15,.595,stone],
       [5.254,.183,.684,stone],[10.28,.21,.689,stone],[10.729,.338,.864,pale]]){
     box(0,y,d/2,w+.263,h,d,c)
    }
    for(let j=0;j<n;j++){
     const x=step*(j-(n-1)/2);
     if(door&&j===(n-1)/2)sideDoor(x);
     else{
      sash(x,1.705,.388,1.92,2.85,4,5);
      box(x,4.711,.447,2.279,.266,.256,0xc7ac90)
     }
     sash(x,5.947,.384,2.156,3.588,4,6);
     box(x,9.692,.443,2.583,.247,.271,stone);
     if(j){
      const u=x-step/2;
      masonry(u,1.297,.589,.476,8.666,.28,0x94432e);
      box(u,10.094,.598,.713,.248,.293,pale);
      if(j%3===1)ivy(u,.199,.72,4+rand()*4.22,1.246)
     }
    }
   }
   wall(-464.58,12.91,-461.82,48.2,w=>{
    gymWing(w,7);
    roof(0,11.184,-16.683,w+1.12,35.19,3.429,0x656461)
   });
   wall(-429.95,10.22,-464.58,12.91,w=>gymWing(w,7));
   wall(-405.12,3.86,-430.29,5.82,w=>{
    gymWing(w,5);
    roof(0,11.143,-22.041,w+1.152,46.051,2.812,0x666461)
   });
   wall(-455.68,52.95,-401.77,48.77,w=>{
    gymWing(w,11);
    // Narrow return on the south side of the gym, set back one bay
    // from the west gable. Slope into the main roof without overhang.
    const l=-w/2-.566,r=l+27.721;
    box((l+r)/2,11.072,-2.372,r-l,.206,6.349,0x635d56);
    quad([l,11.188,.799],[r,11.188,.799],[r,12.469,-6.17],[l,12.469,-6.17],0x656461,15);
    for(const x of [l,r])quad([x,11.16,.799],[x,11.16,-6.17],[x,12.469,-6.17],[x,11.188,.799],brick,5)
   });
   wall(-461.82,48.2,-456.09,47.76,w=>gymWing(w,1,false));
   wall(-456.09,47.76,-455.68,52.95,w=>gymWing(w,1,false));
   wall(-388.27,-8.59,-405.98,-7.22,w=>{
    gymWing(w,4,false);
    roof(0,11.121,-9.053,w+1.35,19.918,2.496,0x67655f)
   });
   wall(-400.64,63.2,-383.23,61.85,w=>{
    gymWing(w,4,false);
    roof(0,11.127,-10.604,w+1.44,23.102,2.556,0x67655f)
   });
   wall(-386.8,10.26,-388.27,-8.59,w=>gymWing(w,5));
   wall(-383.23,61.85,-384.91,40.45,w=>gymWing(w,5))
  }else if(b.reading){
   const w=b.width,red=0x954934;
   masonry(0,.12,.396,w,13.279,.605,red);
   box(0,1.367,.322,w,2.652,.48,0x9a8c7d);
   for(const [y,h,d] of [[.26,.24,.59],[2.685,.22,.721],[3.11,.153,.83],[12.696,.22,.713],[13.175,.364,.91]]){
    box(0,y,d*.5,w+.019,h,d,stone)
   }
   for(let j=-1;j<=1;j++){
    const u=w/3*j;
    for(const s of [-1,1])sash(u+s*1.071,.671,.596,1.393,1.51,3,3);
    arch(u,3.579,.443,1.745,6.46,0x833828,6);
    for(const s of [-1,1]){
     ivy(u+s*2.402,3.226,.674,2.99+rand()*4.64,1.03);
     ivy(u+s*2.365,3.171,.71,2.72,1.47,-1)
    }
   }
   roof(0,13.588,-6.173,w+.546,14.016,1.5,0x65615b)
  }else if(b===heritageSites[3]){
   // Physics: retain the arched bays, add the deep mullions and glazed door.
   for(const s of [-1,1]){
    for(const x of [2.677,3.247]){
     box(s*x,10.865,1.036,.078,12.592,.175,stone)
    }
    for(let j=0;j<4;j++){
     const y=4.788+3.21*j;
     if(s<0)bead(0,y,.989,5.335,.089,.122,0x6c695c);
     bead(s*1.303,y+1.609,1.005,.043,3.103,.096,0x665f54)
    }
    ivy(4.472*s,.127,.454,s===1?7.462:8.27,1.508);
    ivy(5.81*s,.127,.487,3.542,2.317);
    ivy(7.776*s,.127,.564,3.713,2.071);
    ivy(9.233*s,.127,.513,5.758,2.695);
    box(s*1.644,1.845,.331,.183,3.61,.467,ash)
   }
   sash(0,.237,.342,3.097,3.117,4,1);
   box(0,3.509,.375,3.721,.163,.785,stone);
   for(const s of [-1,1])bead(s*.111,1.479,.517,.047,.848,.096,0xc6b792);
   for(let j=-2;j<=2;j++)box(j*.887,.121,.633,.882,.234,1.251,0xbab0a2)
  }else if(b.d){
   const strip=(l,r,k,c)=>{
    const a=[l*b.w,.173,.01],d=[r*b.w,.173,.01],e=[r*b.r,.173,b.d],f=[l*b.r,.173,b.d];
    quad(a,d,e,f,c,k);
    quad(f,e,[e[0],0,b.d],[f[0],0,b.d],ash)
   };
   strip(-.5,-.473,0,ash);strip(-.473,.473,2,0xb9b6ae);strip(.473,.5,0,ash);
   for(const s of [-.5,.5])quad([s*b.w,.173,.01],[s*b.w,0,.01],[s*b.r,0,b.d],[s*b.r,.173,b.d],ash);
  }else{
   // Central hall, recessed glass lobby with paired bronze doors, soffit
   // lights, granite returns and vertical upper-storey limestone reveals.
   const metal=0x514c44,rail=0xb6ad9a;
   // The landing, six piers on either side and fourteen risers are already
   // in the survey mesh. Wrap their exposed edges without moving the stairs.
   // The original stair and piers cast the shadow. Keep the finish in a
   // receiver-only batch to avoid casting a second shadow on the same face.
   const skinPos=[],skinUV=[],skinColor=[],skinKind=[],skinIndex=[];
   function panelStone(a,d,e,f,c,k,left,right,bottom,top){
    const n=skinKind.length;
    color.setHex(c);
    for(const point of [a,d,e,f]){
     skinPos.push(...point);skinColor.push(color.r,color.g,color.b);skinKind.push(k)
    }
    skinIndex.push(n,n+1,n+2,n,n+2,n+3);
    skinUV.push(left,bottom,right,bottom,right,top,left,top)
   }
   // The floor uses local metres; treads and risers use matching courses.
   const landing=2.246,lip=5.634;
   panelStone([-28.49,landing,lip],[28.49,landing,lip],[28.49,landing,.053],[-28.49,landing,.053],
    0xc1b7a8,2.1,-28.49,28.49,lip,.053);
   for(let i=0;i<14;i++){
    const y=(i+1)*2.23/14+.016,z=12.44-i*6.82/14+.014,back=z-6.82/14;
    const left=-11+.5*(i%2),right=left+22;
    // A 16 mm quarter round turns down into a short stone lip with a
    // chamfer below. Use the same joint coordinates around each turn.
    let Y=y,Z=back,t=0;
    function profile(nextY,nextZ,nextT,c,k){
     panelStone([-27.5,nextY,nextZ],[27.5,nextY,nextZ],[27.5,Y,Z],[-27.5,Y,Z],c,k,left,right,nextT,t);
     Y=nextY;Z=nextZ;t=nextT
    }
    profile(y,z+.008,.97,0xb4a594,2.2);
    for(let j=1;j<=4;j++){
     const angle=j*Math.PI/8;
     profile(y-.016*(1-Math.cos(angle)),z+.008+.016*Math.sin(angle),.97+.0075*j,0xc2b4a1,2.2)
    }
    profile(y-.029,z+.024,.91,0xc2b29c,2.3);
    profile(y-.033,z+.020,.89,0xae9e8b,2.3);
    profile(y-.033,z,.85,0x958574,2.3);
    profile(y-2.23/14,z,0,0x99897a,2.3)
   }
   // Narrow arrises catch the sun as the viewer walks along the gallery.
   function pierSkin(x,y,top,w,d,c){
    const b=w>.5?.014:.011,front=3.995+d,rear=3.995-d;
    const corners=[[x-w+b,front],[x+w-b,front],[x+w,front-b],[x+w,rear+b],
     [x+w-b,rear],[x-w+b,rear],[x-w,rear+b],[x-w,front-b]];
    for(let i=0;i<corners.length;i++){
     const [u,v]=corners[i],[U,V]=corners[(i+1)%corners.length];
     panelStone([u,y,v],[U,y,V],[U,top,V],[u,top,v],c,2.4,0,1,y-landing,top-landing)
    }
   }
   for(const s of [-1,1])for(let i=0;i<6;i++){
    const x=s*(5.5+4.21*i);
    pierSkin(x,landing,2.389,.604,.636,0xb5a89a);
    pierSkin(x,2.389,2.49,.561,.576,0xc4b6a4);
    pierSkin(x,2.58,7.16,.391,.431,0xd3c4ae);
    for(const [y,w,h,c] of [[2.31,1.19,.158,ash],[2.54,1.155,.117,stone],
     [2.65,.938,.081,pale],[7.122,.957,.103,pale],[7.32,1.088,.174,stone],[7.46,1.214,.13,pale]]){
     box(x,y,3.995,w,h,w+.061,c)
    }
    for(let k=1;k<8;k++)bead(x,2.6+.566*k,3.995,.796,.013,.876,0x988975)
   }
   const skin=new T.BufferGeometry();
   for(const [name,values,size] of [['position',skinPos,3],['color',skinColor,3],['mask',skinKind,1],['uv',skinUV,2]])
    skin.setAttribute(name,new T.Float32BufferAttribute(values,size));
   skin.setAttribute('occ',new T.BufferAttribute(new Uint8Array(skinKind.length).fill(255),1,true));
   skin.setIndex(skinIndex);skin.computeVertexNormals();skin.computeBoundingSphere();
   const finish=new T.Mesh(skin,shell);
   finish.receiveShadow=true;finish.name='主楼 · 花岗岩台阶与柱脚';root.add(finish);
   // Stone skirting below the recessed glazing and a dark threshold at
   // the bronze door. Keep the walking surface continuous through the bays.
   for(const s of [-1,1]){
    box(14.532*s,2.332,.347,18.074,.183,.194,0x948878);
    bead(14.532*s,2.428,.35,18.088,.034,.218,0xb9ae9d);
    for(let i=1;i<12;i++)bead((5.495+i*1.506)*s,2.332,.447,.012,.169,.012,0x675e54)
   }
   bead(0,2.247,.958,9.742,.018,.264,0x736f67);
   for(const z of [.927,.988,1.052])bead(0,2.258,z,9.734,.009,.022,0xa8a294);
   for(const [y,z,h,d,t] of [[7.478,5.551,.108,.137,ash],[7.715,5.586,.071,.233,metal],
    [7.795,5.72,.129,.212,stone],[8.068,5.582,.088,.423,pale]])box(0,y,z,56.608,h,d,t);
   // Recessed louvres directly under the top cornice.
   function vent(x){
    face(x,37.249,.294,3.185,1.307,0x453f39);
    for(let j=0;j<8;j++)bead(x,37.322+j*.156,.346,3.193,.063,.139,0x837769);
    for(const s of [-1,1])bead(x+s*.536,37.903,.376,.051,1.329,.131,metal);
    box(x,37.219,.284,3.252,.121,.321,0xa9947c)
   }
   for(let i=-2;i<=2;i++){
    const x=i*1.944;
    face(x,2.21,.722,1.916,3.26,0x20363e,14);
    for(let s of [-1,1]){
     box(x+s*.927,3.82,.781,.09,3.242,.119,metal);
     bead(x+s*.127,3.546,.995,.046,1.125,.05,rail);
     for(const y of [3.027,4.058])bead(x+s*.127,y,.882,.049,.051,.146,rail)
    }
    for(const [y,h] of [[2.33,.203],[3.563,.072],[5.392,.186]])box(x,y,.784,1.918,h,.147,metal);
    box(x,3.81,.794,.067,3.196,.12,rail);
    sash(x,5.52,.764,1.925,1.835,2,2)
   }
   for(let s of [-1,1]){
    box(5.173*s,4.868,.563,.564,5.251,.474,0xb5a283);
    for(let j=0;j<12;j++)bead(5.173*s,2.445+j*.419,.81,.541,.021,.029,0x887b69);
    for(let i=0;i<5;i++){
     const x=s*(6.525+i*4.222);
     bead(x,7.321,2.421,.795,.103,.545,0x69635a);
     bead(x,7.257,2.421,.635,.037,.389,0xffefca)
    }
   }
   for(let i=-6;i<=6;i++){
    const x=3.766*i;
    for(const s of [-1,1])box(x+s*1.316,20.231,.28,.182,23.751,.328,0xe4d6bc);
    for(let j=0;j<8;j++)bead(x,8.574+j*3.06,.232,1.983,.139,.459,0xc8b99f);
    for(const s of [-1,1])bead(x+.54*s,35.642,.173,.052,5.794,.119,metal);
    box(x,32.535,.289,3.76,.257,.645,pale);
    vent(x)
   }
   for(const e of [[518.41,378.12,519.46,408.1],[569.43,406.35,568.38,376.37]]){
    wall(...e,w=>{
     for(const [y,h,d,t] of [[32.535,.257,.62,pale],[38.906,.174,.39,ash],[39.302,.288,.471,stone],[39.557,.227,.722,pale]])
      box(0,y,d/2,w+.24,h,d+.079,t)
    })
   }
   for(const [y,h,d,t] of [[7.846,.105,4.922,ash],[8.069,.19,4.966,pale],[39.302,.288,.471,stone],[39.557,.227,.722,pale]]){
    box(0,y,d/2,50.324,h,d+.085,t)
   }
   // Continue the limestone surrounds over the north elevation. The two
   // projecting stair towers have different floor heights from the centre.
   wall(568.38,376.37,518.41,378.12,w=>{
    box(0,32.482,.36,w+.52,.315,.99,pale);
    box(0,38.929,.218,w+.64,.314,.795,stone);
    box(0,39.493,.245,w+1.12,.331,1.08,pale);
    for(let i=-6;i<=6;i++){
     const x=i*3.769;
     sash(x,32.724,.149,3.229,5.776,3,2);
     vent(x);
     for(const s of [-1,1])box(x+1.316*s,23.704,.246,.181,17.099,.363,0xe3d5bc);
     for(let j=2;j<8;j++){
      if(Math.abs(i)<=5&&j===2)continue;
      sash(x,8.683+3.06*j,.171,1.792,1.919,2,2)
     }
    }
   });
   function tower(w,n){
    const pitch=n===9?3.96:4.45;
    box(0,1.99,.128,w+.13,3.94,.422,0xb9aa96);
    for(const [y,h,d,c] of [[.329,.382,.67,ash],[4.14,.241,.771,pale],[30.414,.174,.633,stone],
     [33.374,.276,.881,pale]])box(0,y,.175,w+.373,h,d,c);
    for(let i=0;i<n;i++){
     const u=(i-(n-1)*.5)*pitch;
     for(let j=0;j<9;j++){
      const v=5.7+j*3.3;
      face(u,v-1.033,.153,n===9?1.949:2.137,2.078,glass,(i*43+j*19+n)%17<2?14.25:14);
      bead(u,v,.197,.074,2.116,.072,metal);
      bead(u,v+.517,.203,2.093,.067,.093,metal);
      box(u,v-1.134,.24,2.439,.147,.499,stone)
     }
     for(const s of [-1,1])box(u+s*1.196,18.772,.157,.148,28.657,.273,0xdecfb4)
    }
   }
   wall(507.58,371.67,488.79,372.32,w=>tower(w,4));
   wall(597.52,368.52,578.73,369.18,w=>tower(w,4));
   wall(488.79,372.32,490.07,408.95,w=>tower(w,9));
   wall(598.8,405.15,597.52,368.52,w=>tower(w,9));
   // The office wings have shorter storeys than the stair towers. The
   // gallery windows start 6.12 m higher, with a wider sill over the road.
   function wing(w,n,pitch,width,storeys){
    const bridge=storeys===2,entry=storeys===5,base=bridge?6.12:0,top=base+3.89*storeys+.35;
    for(const [y,h,d,t] of [[base+.267,.399,.52,ash],[base+.64,.165,.683,stone],
     [top-.492,.119,.461,0x897968],[top-.26,.216,.679,stone],[top-.031,.201,.946,pale],
     [top+.154,.132,.642,ash]])box(0,y,.105,w+.241,h,d,t);
    if(bridge){
     box(0,6.091,-.239,w,.251,.927,stone);
     for(const side of [-1,1])bead(w*side*.219,6.062,-1.72,.973,.148,.389,0x79796d)
    }
    for(let i=0;i<n;i++){
     const x=(i-(n-1)*.5)*pitch;
     for(let j=0;j<storeys;j++){
      const y=base+2.35+j*3.89;
      if(entry&&j===0&&i>0&&i<n-1)continue;
      face(x,y-1.269,.149,width,2.526,glass,(Math.floor(x*5+y*3)+127)%13===1?14.25:14);
      box(x,y-1.324,.193,width+.31,.128,.427,stone);
      for(const s of [-1,1]){
       bead(x+s*width*.5,y,.173,.115,2.583,.207,pale);
       bead(x+s*width*.164,y,.207,.054,2.53,.079,rail)
      }
      bead(x,y+.552,.214,width,.071,.093,rail);
      bead(x,y+1.232,.196,width+.18,.087,.172,0x887e71)
     }
    }
    if(!entry)return;
    for(let i=-2;i<=2;i++){
     const x=pitch*i;
     for(const s of [-1,1])box(x+s*1.252,11.841,.266,.328,14.764,.404,pale);
     for(let j=1;j<4;j++)face(x,3.701+j*3.89,.14,2.166,1.029,0xb19882)
    }
    // Deep three-bay vestibule and glazed transoms between the end bays.
    box(0,3.992,.507,11.43,.296,1.665,stone);
    box(0,4.178,.538,11.619,.127,1.784,pale);
    box(0,1.991,.275,10.94,3.582,.129,0x62554c);
    for(const i of [-1,0,1]){
     const x=i*pitch;
     face(x,.271,.372,3.181,3.424,0x23383e,14);
     for(const s of [-1,1]){
      box(x+s*1.654,2.012,.43,.254,3.688,.355,ash);
      bead(x+s*.085,1.511,.579,.039,.817,.045,rail)
     }
     for(const j of [-1,0,1])bead(x+j*1.026,1.979,.408,.057,3.392,.09,metal);
     for(const y of [.315,2.751,3.664])box(x,y,.414,3.215,.125,.11,rail)
    }
   }
   for(const [x,z,X,Z,n,pitch,width,levels] of [
    [449.11,451.72,468.56,451.04,5,3.697,1.81,5],[618.66,444.54,638.12,443.86,5,3.697,1.81,5],
    [411.18,452.15,449.66,450.81,10,3.749,2.175,4],[637.5,442.99,675.98,441.64,10,3.749,2.175,4],
    [446.36,330.79,407.28,332.16,10,3.81,2.21,4],[671.48,321.67,632.4,323.04,10,3.81,2.21,4],
    [467.68,435.27,464.62,347.92,23,3.756,2.179,4],[615.38,341.4,618.44,428.75,23,3.756,2.179,4],
    [465.52,395.6,490.24,394.74,6,3.956,2.294,2],[489.94,386.29,465.23,387.16,6,3.956,2.294,2],
    [597.62,390.98,617.58,390.28,5,3.797,2.202,2],[617.29,381.83,597.32,382.53,5,3.797,2.202,2],
    [424.02,479.45,422.97,449.54,8,3.617,2.097,2],[412.53,449.9,413.58,479.81,8,3.617,2.097,2],
    [663.7,441.11,664.75,471.02,8,3.617,2.097,2],[677.34,470.58,676.29,440.67,8,3.617,2.097,2]
   ])wall(x,z,X,Z,w=>wing(w,n,pitch,width,levels));
   // Granite plinths and stepped capitals follow the original pier centres.
   for(const [x,z] of [[413.35,455.34],[414.07,475.82],[422.54,455.02],[423.26,475.5],
    [665.59,446.5],[666.3,466.99],[674.78,446.19],[675.51,466.66]]){
    const u=(x-b.x)*b.c-(z-b.z)*b.s,v=(x-b.x)*b.s+(z-b.z)*b.c;
    for(const [y,h,w,t] of [[.257,.406,1.166,ash],[.841,.806,1.028,0x93887f],[1.293,.149,1.104,stone],
     [3.522,4.32,.945,0xc4b39f],[5.654,.144,1.062,stone],[5.896,.349,1.227,pale]])
     box(u,y,v,w,h,w+.293,t);
    for(let j=0;j<7;j++)bead(u,1.854+.536*j,v,.962,.019,1.252,0x988977)
   }
   // The lecture hall is on a 28-sided drum, with the reception hall
   // above. Follow its original window axes rather than fitting a new arc.
   const ring=i=>{
    const a=.035+(i-.5)*Math.PI/14;
    return [542.409+21.193*Math.cos(a),349.171-21.193*Math.sin(a)]
   };
   for(let i=0;i<15;i++){
    wall(...ring(i),...ring(i+1),w=>{
     for(const [y,h,d,c] of [[.49,.91,.425,ash],[1.144,.223,.528,stone],
      [5.021,.184,.476,stone],[5.498,.419,.897,pale],[9.983,.253,.56,stone],
      [12.62,.274,.785,stone],[13.156,.294,1.194,pale]]){
      box(0,y,.182,w+d*.139,h,d,c)
     }
     for(const s of [-1,1]){
      const u=1.103*s;
      for(const y of [1.4,6.4])sash(u,y,.161,1.735,3.099,2,3);
      box(u*1.937,7.852,.33,.244,4.112,.666,0xe3d7c0);
      box(u*1.937,3.064,.18,.247,3.551,.386,0xc6b79d)
     }
     box(0,11.297,.087,w-.652,1.829,.168,0xbfad91);
     box(0,12.893,.242,w+.09,.126,.851,0x84796a);
     box(0,13.387,.157,w+.101,.197,.528,0xcabb9e);
     for(const y of [10.404,12.209])bead(0,y,.199,w-.83,.094,.201,pale);
     for(const k of [-1,1])box(k*1.917,11.305,.191,.125,2.117,.175,pale)
    })
   }
   for(const endpoints of [[523.01,352.38,523.93,378.68],[562.91,377.32,561.99,351.02]]){
    wall(...endpoints,w=>{
     for(let i=-3;i<=3;i++)for(let j=0;j<3;j++)sash(3.568*i,1.534+4.16*j,.148,2.091,2.841,3,3);
     for(const y of [5.362,9.515,14.586])box(0,y,.195,w,.287,.775,stone)
    })
   }
  }
  if(foliage.length){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(foliage,3));
   g.setAttribute('color',new T.Float32BufferAttribute(leafTint,3));g.computeVertexNormals();
   const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
   m.receiveShadow=true;fine.add(m)
  }
  if(pos.length){
   const g=new T.BufferGeometry();
   for(const [name,v,n] of [['position',pos,3],['color',colors,3],['uv',uv,2],['mask',masks,1]])g.setAttribute(name,new T.Float32BufferAttribute(v,n));
   g.setAttribute('occ',new T.BufferAttribute(new Uint8Array(masks.length).fill(255),1,true));
   g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
   // The thin paving overlay has no volume beneath the campus ground.
   // Receiving only prevents grazing self-shadows across the entrance.
   const obj=new T.Mesh(g,shell);obj.castShadow=!b.d;obj.receiveShadow=true;root.add(obj)
  }
  batch(cube,blocks);batch(cube,trim,true);batch(cylinder,posts);batch(globe,lights,true)
 }
 return {update(x,z,bird,quality){
  for(const {b,root,fine} of groups){
   const d=(b.x-x)**2+(b.z-z)**2;
   root.visible=bird||d<(quality==='high'?1030:390)**2;
   fine.visible=!bird&&d<(quality==='high'?192:106)**2
  }
 }}
}
