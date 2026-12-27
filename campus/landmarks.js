// Replace only the old low-rise proxies on the Ziqiang site. The generic
// campus data has separate indexed shells and instanced window trim.
function labParcel(x,z){return x>702&&x<837&&z>46&&z<182}
function shouldReplaceFacade(x,z){
 return (typeof onTeachingParcel==="function"&&onTeachingParcel(x,z))||(typeof isGongHall==="function"&&isGongHall(x,z))||(typeof onResearchParcel==="function"&&onResearchParcel(x,z))||labParcel(x,z)||(x>538&&x<590&&z>960&&z<979)||isDiningFacade(x,z)||isPhysicsFacade(x,z)
}
function removeOldBlocks(T,geometry){
 const p=geometry.attributes.position.array,index=geometry.index.array;
 let count=0;
 for(let i=0;i<index.length;i+=3){
  const a=index[i]*3;
  // Retain the roof slab and the existing rooftop enclosures above it.
  if(isPhysicsFacade(p[a],p[a+2])&&Math.max(p[a+1],p[index[i+1]*3+1],p[index[i+2]*3+1])<16)continue;
  // The two old cantilevered door caps protrude through the new porticos.
  if(p[a+1]>3.15&&p[a+1]<3.42&&
     (historicEntrance(p[a],p[a+2])||historicEntrance(p[index[i+1]*3],p[index[i+1]*3+2])||historicEntrance(p[index[i+2]*3],p[index[i+2]*3+2]))&&
     geometry.attributes.mask.getX(index[i])===0)continue;
  if((typeof onTeachingParcel==="function"&&onTeachingParcel(p[a],p[a+2]))||(typeof onResearchParcel==="function"&&onResearchParcel(p[a],p[a+2]))||labParcel(p[a],p[a+2])||isDiningFacade(p[a],p[a+2]))continue;
  index[count++]=index[i];index[count++]=index[i+1];index[count++]=index[i+2]
 }
 if(count!==index.length)geometry.setIndex(new T.BufferAttribute(index.subarray(0,count),1))
}

const labAngle=.035,labCos=Math.cos(labAngle),labSin=Math.sin(labAngle);
// The old standalone building in the western courtyard has become an open plaza.
function onLabPaving(x,z){
 if(!labParcel(x,z))return false;
 const u=(x-770)*labCos-(z-113)*labSin,v=(x-770)*labSin+(z-113)*labCos;
 return (u>-27&&u< -4&&Math.abs(v)<20)||(Math.abs(u+31)<9&&Math.abs(v)>24&&Math.abs(v)<38)||
   (Math.abs(u+31)<2.24&&Math.abs(v)<25)||(u> -30&&u< -26&&Math.abs(v)<2.24)||
   (Math.abs(u-32)<9.48&&v>52.8&&v<69)
}
function createLandmarks(T,scene,data){
 const root=new T.Group(),trim=new T.Group();
 root.position.set(770,0,113);root.rotation.y=labAngle;root.name='自强科技楼 · 西庭院';scene.add(root);root.add(trim);
 const wall=scene.children.find(o=>o.material?.customProgramCacheKey?.()==='campus').material;
 const stone=0xd8c9af,cap=0xe4d9c4,shadow=0x796f63,metal=0x514d49,bronze=0x9e8268;
 const color=new T.Color(),corners=[],cols=[],mask=[],uv=[],idx=[],rooms=[];
 let ox,oz,tx,tz;
 // Each facade uses a local horizontal axis and a positive outward offset.
 function frame(x,z,a){
  ox=x;oz=z;tx=Math.cos(a);tz=-Math.sin(a)
 }
 function pt(x,y,d){return [ox+x*tx-d*tz,y,oz+x*tz+d*tx]}
 function quad(a,b,c,d,tint,kind=0){
  const i=corners.length/3;color.set(tint);
  for(const p of [a,b,c,d]){
   corners.push(...p);cols.push(color.r,color.g,color.b);mask.push(kind)
  }
  uv.push(0,0,1,0,1,1,0,1);idx.push(i,i+1,i+2,i,i+2,i+3)
 }
 function sheet(x,y,d,w,h,c,k=0){
  const a=x-w/2,b=x+w/2;
  quad(pt(a,y,d),pt(b,y,d),pt(b,y+h,d),pt(a,y+h,d),c,k)
 }
 function lip(x,y,d,w,h,depth,c){
  const l=x-w/2,r=x+w/2,f=d+depth;
  sheet(x,y,f,w,h,c);
  quad(pt(l,y,d),pt(r,y,d),pt(r,y,f),pt(l,y,f),shadow);
  quad(pt(l,y+h,f),pt(r,y+h,f),pt(r,y+h,d),pt(l,y+h,d),c);
  quad(pt(l,y,d),pt(l,y,f),pt(l,y+h,f),pt(l,y+h,d),c);
  quad(pt(r,y,f),pt(r,y,d),pt(r,y+h,d),pt(r,y+h,f),c)
 }
 function flush(name,detail=false){
  if(!idx.length)return;
  const g=new T.BufferGeometry();
  for(const [key,a,n] of [['position',corners,3],['color',cols,3],['mask',mask,1],['uv',uv,2]])
   g.setAttribute(key,new T.Float32BufferAttribute(a,n));
  // The secondary attribute identifies the shade and lighting for a whole
  // room. Never derive those from the current camera direction.
  const occupancy=new Uint8Array(mask.length).fill(255);
  for(const [offset,code] of rooms)occupancy.fill(code,offset,offset+4);
  rooms.length=0;
  g.setAttribute('occ',new T.BufferAttribute(occupancy,1,true));
  g.setIndex(idx.slice());g.computeVertexNormals();g.computeBoundingSphere();
  const m=new T.Mesh(g,wall);m.name=name;m.castShadow=!detail;m.receiveShadow=true;
  (detail?trim:root).add(m);corners.length=cols.length=mask.length=uv.length=idx.length=0
 }
 // North and south wings step in towards the east. A continuous lower
 // podium joins the four towers; the western courtyard remains open.
 const towers=[
  [-30,-50,62.4,25.6,13], [29,-43,55.9,26.2,14],
  [-30,50,62.6,25.5,13], [32,40,58.4,25.9,14]
 ];
 function block(x,z,w,d,bottom,top,style,detail){
  for(let face=0;face<4;face++){
   const a=face*Math.PI/2,L=face%2?d:w,depth=face%2?w:d;
   frame(x+Math.sin(a)*depth/2,z+Math.cos(a)*depth/2,a);
   const crown=style==='crown',base=style==='lobby',pod=style==='podium',office=style==='office';
   const count=Math.round(L/(base?4.15:crown?3.84:3.65)),step=L/count;
   if(!detail){
    sheet(0,bottom,0,L,top-bottom,base?0x3d4447:stone);
    lip(0,top-.32,.005,L+.06,.32,pod?.78:.46,cap);
    if(!base&&!crown)lip(0,bottom+.03,.01,L,.22,.3,metal);
    if(base){
     sheet(0,top-.555,.033,L,.214,0x413a33);
     lip(0,top-.452,.01,L,.074,.428,bronze)
    }
    if(pod){
     lip(0,top-.44,.012,L,.095,.847,metal);
     lip(0,top-.041,.062,L,.231,.758,0xa99b83);
     lip(0,top+.19,.011,L,.065,.871,bronze)
    }
    if(crown){
     lip(0,top-.742,.008,L+.061,.127,.566,shadow);
     lip(0,top-.619,.012,L+.079,.33,.819,cap);
     lip(0,top-.201,.03,L+.141,.139,.939,stone)
    }
    if(office){
     // An upper string course and an inset metal reveal below the terrace.
     lip(0,top-.918,.011,L,.155,.388,cap);
     sheet(0,top-.761,.047,L,.104,shadow)
    }
   }
   for(let j=0;j<count;j++){
    const u=(j+.5)*step-L/2;
    const end=face%2!==0;
    const bay=office&&(end?Math.abs(u)<step*1.05:Math.abs(u)<L*.153);
    const pane=step*(base?.892:crown?.807:pod?.86:bay?.858:.706);
    if((base||crown)&&!detail){
     const p=u-step*.5+.209;
     lip(p,bottom,.01,.456,top-bottom-.32,base?.649:.409,cap);
     if(base)lip(p,.068,.015,.469,.536,.668,0x999080)
    }
    if(office&&!detail){
     // Vertical stone returns separate the tall stacks of dark glazing.
     const w=step-pane-.13;
     lip(u-step*.5+w*.5+.012,bottom+.309,.006,w,top-bottom-1.277,.191,stone);
     if(bay)sheet(u,bottom+.345,.027,pane+.146,top-bottom-1.31,metal)
    }
    if(base&&detail){
     for(let i=1;i<8;i++)sheet(u-step*.5+.209,bottom+i*.967,.679,.452,.016,0x948b7d);
     sheet(u,bottom+3.903,.115,pane,.248,metal);
     sheet(u,bottom+4.153,.123,pane,.078,bronze)
    }
    for(let v=bottom,k=0;v<top-.6;v+=base?top-bottom:4,k++){
     const fullH=Math.min(top-v,base?top-bottom:4);
     const y=v+(base?.16:crown?.22:pod?.60:.771);
     const h=fullH-(base?.64:crown?(v+4>=top?1.016:.52):pod?1.09:1.591);
     const glass=[0x496271,0x405667,0x425764,0x374956,0x59656c][(j*13+k*7+face)%5];
     if(!detail){
      sheet(u,y-.10,.045,pane+.19,h+.2,metal);
      if(!base){
       const key=Math.sin(ox*31.03+oz*8.61+j*16.67+k*53.37)*9249.7;
       rooms.push([mask.length,1+Math.floor(231*(key-Math.floor(key)))])
      }
      sheet(u,y,.069,pane,h,glass,14);
      if(crown||base)sheet(u,y+h*.7,.084,pane,.11,metal);
      if(office)sheet(u,y-.479,.067,pane+.186,.344,0x535552)
     }else{
      lip(u,y-.108,.04,pane+.24,.108,.225,bronze);
      sheet(u,y,.104,.07,h,metal);
      if(!base)sheet(u,y+.66,.112,pane,.058,metal);
      for(const s of [-1,1])sheet(u+pane*s*.474,y,.105,.06,h,bronze);
      if(office){
       for(let i=0;i<3;i++)sheet(u,y-.434+i*.105,.093,pane+.142,.04,0x87817a);
       for(const s of [-1,1]){
        sheet(u+pane*s*.232,y,.102,.044,h,metal);
        // Folded bronze jambs run back to the stone reveal on both sides.
        lip(u+s*(pane*.5+.025),y,.068,.061,h,.135,0x88755d)
       }
       lip(u,y+h-.008,.055,pane+.151,.076,.171,bronze);
       sheet(u,y+h-.096,.111,pane,.086,0x363734);
       if(!bay)sheet(u,y-.669,.022,step-.01,.016,0xab9b86)
      }else if(crown||pod){
       for(const s of [-1,1])lip(u+s*pane*.481,y,.121,.067,h,.156,metal);
       lip(u,y+h-.042,.074,pane,.056,.208,bronze)
      }
     }
    }
   }
  }
  if(!detail){
   frame(x,z,0);
   quad(pt(-w/2,top,d/2),pt(w/2,top,d/2),pt(w/2,top,-d/2),pt(-w/2,top,-d/2),0x938a7c);
   if(bottom>0&&bottom<8)quad(pt(-w/2,bottom,-d/2),pt(w/2,bottom,-d/2),pt(w/2,bottom,d/2),pt(-w/2,bottom,d/2),shadow)
  }
 }
 // Aerial views show pale parapets surrounding long, screened service roofs.
 // Model all four sides so the louvers also read from the eastern approach.
 function roofPlant(x,z,w,d,h){
  const span=w*.658,depth=d*.429;
  for(let side=0;side<4;side++){
   const a=side*Math.PI/2,r=side%2?w/2:d/2,len=side%2?d:w;
   frame(x+Math.sin(a)*(r-.138),z+Math.cos(a)*(r-.138),a);
   lip(0,h-.074,-.14,len-.28,.487,.224,stone);
   sheet(0,h,-.14,len-.28,.406,stone);
   lip(0,h+.407,-.193,len-.194,.102,.31,cap);
   const offset=side%2?span/2:depth/2,width=side%2?depth:span;
   frame(x+Math.sin(a)*offset,z+Math.cos(a)*offset,a);
   sheet(0,h,0,width,2.062,0x726f6a);
   lip(0,h+2.01,.006,width+.112,.105,.174,cap);
   const n=Math.round(width/3.57);
   for(let j=0;j<n;j++){
    const u=(j+.5)*width/n-width/2;
    const screen=width/n-.214;
    sheet(u,h+.15,.027,screen,1.653,0x3f4747);
    for(let k=0;k<7;k++)sheet(u,h+.229+k*.234,.064,screen,.103,0x9e9f97);
    lip(u-screen/2,h+.062,.007,.082,1.893,.116,stone)
   }
  }
  frame(x,z,0);
  const u=span*.5,v=depth*.5;
  quad(pt(-u,h+2.06,v),pt(u,h+2.06,v),pt(u,h+2.06,-v),pt(-u,h+2.06,-v),0xb1ada4);
  // The shallow ribbed covers stay inside the screen perimeter.
  for(const s of [-1,1]){
   const mid=s*span*.218;
   lip(mid,h+2.037,-v*.788,span*.37,.604,depth*.788,0xc2bfb5);
   sheet(mid,h+2.053,-v*.788,span*.37,.588,0x827e77);
   for(let j=-8;j<=8;j++)lip(mid+j*span*.021,h+2.639,-v*.781,.079,.064,depth*.781,0x847e77)
  }
 }
 function sign(x,z,a,y,text,w,h){
  const m=campusInscription(T,text,w,h,'#393535',{script:true});
  m.position.set(x,y,z);m.rotation.y=a;trim.add(m)
 }
 for(const fine of [false,true]){
  for(const [x,z,w,d,n] of towers){
   const h=n*4+4;
   block(x,z,w,d,0,8,'lobby',fine);
   block(x,z,w,d,8,h-8,'office',fine);
   block(x,z,w-3.3,d-3.6,h-8,h,'crown',fine);
   if(!fine){
    roofPlant(x,z,w-3.3,d-3.6,h);
    flush('自强科技楼 · 石材幕墙与退台')
   }
  }
  block(24.5,0,57.6,45.2,0,8,'lobby',fine);
  block(24.5,0,57.6,45.2,8,20,'podium',fine);
  // Elevated glazed galleries over the two passageways.
  block(30,-26.2,19,7.8,7.86,15.86,'podium',fine);
  block(30,24.9,19,5.1,7.86,15.86,'podium',fine);
  if(fine){flush('窗套与挑檐',true);continue}
  frame(-4.3,0,-Math.PI/2);
  lip(0,5.5,.02,29,.48,5.3,metal);
  lip(0,5.94,.01,29.2,.17,5.46,bronze);
  lip(0,5.58,5.17,28.64,1.41,.45,cap);
  lip(0,6.98,5.14,28.85,.095,.56,stone);
  for(let j=-8;j<=8;j++)sheet(j*1.68,5.61,5.636,.014,1.355,0xb2a895);
  for(let j=-3;j<=3;j++){
   lip(j*4,5.42,1.48,1.56,.064,.63,0xe7dbc1);
   lip(j*4,5.43,1.54,1.42,.072,.49,0xf4efdc)
  }
  // Glazed entry bays sit just behind the portico.
  for(const x of [-6,-2,2,6]){
   sheet(x,.21,.734,3.77,3.32,metal);
   for(const side of [-1,1]){
    sheet(x+side*.896,.31,.76,1.71,3.12,0x25333b,14);
    lip(x+side*.136,1.13,.771,.048,.93,.117,bronze);
    for(const y of [1.16,2.01])lip(x+side*.136,y,.76,.083,.041,.14,bronze)
   }
   lip(x,3.49,.706,3.86,.096,.25,bronze)
  }
  for(let i=-3;i<=3;i++)lip(i*4,0,4.25,.54,5.5,.54,cap);
  for(let s of [-1,1]){
   frame(-31,s*37.4,s===1?Math.PI:0);
   lip(0,4.35,.02,16,.45,3.65,bronze);
   lip(0,4.774,.04,16.21,.095,3.725,cap);
   lip(0,4.298,.02,15.91,.068,3.612,metal);
   for(let u of [-6.7,6.7]){
    lip(u,0,3,.42,4.35,.42,stone);
    lip(u,.17,2.97,.51,.411,.496,shadow);
    for(let k=1;k<5;k++)sheet(u,k*.846,3.43,.42,.018,0x9a8f7b)
   }
   // Opposing entrances, viewed across the courtyard beneath each tower.
   lip(0,.18,.669,11.67,4.103,.105,0x363537);
   for(let j=-2;j<=2;j++){
    const x=j*2.274;
    sheet(x,3.524,.789,2.19,.642,0x405467,14);
    lip(x,3.406,.781,2.252,.091,.172,bronze);
    lip(x,4.2,1.391,1.323,.09,.313,0xe9e3cb);
    for(const side of [-1,1]){
     const centre=x+side*.552;
     sheet(centre,.324,.789,1.061,3.037,0x3e5160,14);
     sheet(centre,1.486,.805,1.058,.078,0xaab7b7);
     lip(centre,.222,.798,1.098,.114,.062,bronze);
     if(Math.abs(j)<2)lip(x+side*.103,.95,.798,.047,1.142,.104,0xc7ac81)
    }
   }
   for(const u of [-5.84,5.84])lip(u,.214,.052,.382,4.092,.798,stone)
  }
  flush('自强科技楼 · 中庭与玻璃连廊');
 }
 sign(-10.01,0,-Math.PI/2,6.28,'自强科技楼',6.28,1.039);
 // The southeast entrance has dark raised lettering on a stone surround
 // with a shallow glazed canopy below. Its jambs stay inside the footprint.
 frame(32,52.95,0);
 lip(0,5.86,.025,17.08,1.76,.905,cap);
 lip(0,7.62,.01,17.26,.095,1.02,stone);
 for(let j=-4;j<=4;j++)sheet(j*1.89,5.873,.945,.016,1.736,0xb0a899);
 for(const s of [-1,1]){
  lip(s*7.84,0,.01,1.4,5.86,.695,cap);
  for(let i=1;i<=5;i++)sheet(s*7.84,i*.976,.72,1.392,.02,0xb0a899);
  lip(s*6.92,.16,.066,.31,5.66,.62,bronze)
 }
 lip(0,4.42,.708,13.63,.093,3.2,0x758b89);
 lip(0,4.387,3.889,13.79,.167,.112,metal);
 for(let i=-5;i<=5;i++)lip(i*1.324,4.295,.55,.068,.122,3.394,metal);
 for(let i=-1;i<=1;i++){
  const x=i*3.64;
  sheet(x,.17,.74,3.61,3.96,metal);
  for(const s of [-1,1]){
   sheet(x+s*.88,.28,.768,1.688,3.74,0x33454b,14);
   lip(x+s*.159,1.04,.775,.06,1.02,.102,bronze)
  }
  lip(x,4.126,.738,3.63,.074,.214,bronze)
 }
 flush('吕大龙楼 · 石材门廊与雨篷');
 sign(32,53.959,0,6.706,'吕大龙楼',4.88,1.115);
 // Connect each entrance to a pedestrian approach instead of leaving
 // a strip of lawn between its doors and the existing campus walkways.
 frame(0,0,0);
 function path(x,z,w,d){
  const y=.224;
  quad(pt(x-w/2,y,z+d/2),pt(x+w/2,y,z+d/2),pt(x+w/2,y,z-d/2),pt(x-w/2,y,z-d/2),0xd0cabd,2);
  for(const side of [-1,1]){
   const u=x+side*w/2,v=z+side*d/2;
   quad(pt(u,0,z-d/2),pt(u,y,z-d/2),pt(u,y,z+d/2),pt(u,0,z+d/2),shadow);
   quad(pt(x-w/2,0,v),pt(x-w/2,y,v),pt(x+w/2,y,v),pt(x+w/2,0,v),shadow)
  }
 }
 path(-15.4,0,22.4,39.5);
 for(const s of [-1,1])path(-31,s*31.2,17.6,12.6);
 path(-31,0,3.88,49.8);
 path(-27.83,0,2.46,3.88);
 path(32,60.91,18.24,16.06);
 // A dark perimeter band and flush kickplates continue around the corner.
 for(const x of [22.99,41.01])quad(pt(x-.083,.231,68.8),pt(x+.083,.231,68.8),
   pt(x+.083,.231,53.06),pt(x-.083,.231,53.06),0x867c71);
 for(let j=-1;j<=1;j++){
  const x=32+3.64*j;
  lip(x,.23,53.719,3.56,.13,.113,bronze);
  lip(x,4.235,54.22,1.44,.074,.297,0xefeadd);
  for(const s of [-1,1])sheet(x+s*.88,1.422,53.738,1.681,.086,0x9daead)
 }
 flush('庭院 · 石材铺地');
 const nav=new Uint8Array(data.paths);
 const footprints=[...towers,[24.5,0,57.6,45.2]];
 function blocked(x,z){
  if(!labParcel(x,z))return false;
  const u=(x-770)*labCos-(z-113)*labSin,v=(x-770)*labSin+(z-113)*labCos;
  if(footprints.some(([cx,cz,w,l])=>Math.abs(u-cx)<w*.5+.72&&Math.abs(v-cz)<l*.5+.72))return true;
  if(Math.abs(u+8.82)<.47&&Math.abs(v)<12.5&&Math.abs(v-4*Math.round(v/4))<.49)return true;
  return Math.abs(Math.abs(v)-34.19)<.45&&Math.abs(Math.abs(u+31)-6.7)<.46
 }
 for(let j=1960;j<2184;j++)for(let i=3330;i<3510;i++){
  const x=i*.5-939.75,z=j*.5-909.75;
  if(onLabPaving(x,z)&&!blocked(x,z))nav[j*3800+i]=22
 }
 return {blocked,update(x,z,bird,quality){
  const r=(x-770)**2+(z-113)**2;
  root.visible=bird||r<(quality==='high'?1100:495)**2;
  trim.visible=!bird&&r<236**2
 }}
}
