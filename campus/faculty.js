// The texture uses the physical aspect ratio of the wall. Size the type
// before drawing: squeezing a long subtitle horizontally distorts its strokes.
function campusInscription(T,label,width,height,ink,{lines=[],reverse=false,script=false,bronze=false}={}){
 const canvas=document.createElement('canvas');
 canvas.width=label.length>6?1536:label.length>1?1024:256;
 canvas.height=Math.round(canvas.width*height/width);
 const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 const chars=Array.from(label);
 if(reverse)chars.reverse();
 const pad=w*.018,step=(w-2*pad)/chars.length;
 const body=h*[1,.727,.629][lines.length],fontSize=Math.floor(Math.min(step*.94,body*.93));
 const kai='STKaiti,KaiTi,"Kaiti SC","Noto Serif CJK SC","Songti SC",serif';
 const font=script?kai:reverse?'"FZXiaoZhuan-S13S","HanWangZonYi",'+kai:'"Noto Sans CJK SC","Microsoft YaHei",Arial,sans-serif';
 const autograph=label.startsWith('清华大学')&&typeof paintTsinghua==='function';
 ctx.textAlign='center';ctx.textBaseline='middle';
 function layer(dx,dy,fill){
  ctx.save();ctx.translate(dx,dy);ctx.fillStyle=fill;
  if(autograph){
   paintTsinghua(ctx,pad+.184*step,body*.018,3.626*step,body*.953,fill)
  }
  ctx.font=(script?'bold ':'500 ')+fontSize+'px '+font;
  for(let j=autograph?4:0;j<chars.length;j++)ctx.fillText(chars[j],pad+(j+.5)*step,body*.485);
  if(lines.length){
   const stride=(h-body)/lines.length;
   let size=Math.floor(stride*.93);
   ctx.font='bold '+size+'px Arial,sans-serif';
   const longest=Math.max(...lines.map(line=>ctx.measureText(line).width));
   if(longest>w-2*pad)size=Math.floor(size*(w-2*pad)/longest);
   ctx.font='bold '+size+'px Arial,sans-serif';
   lines.forEach((line,j)=>ctx.fillText(line,w*.5,body+stride*(j+.45)))
  }
  ctx.restore()
 }
 const relief=Math.max(1,Math.round(fontSize*.024));
 layer(relief,relief*1.38,bronze?'#6b361c':'#211d1c');
 layer(0,-1,bronze?'#fff2bc':'#98836a');
 layer(0,0,ink);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
 const mesh=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshPhongMaterial({
  map,emissiveMap:bronze?map:null,emissive:0xffffff,emissiveIntensity:bronze?.39:0,
  alphaTest:.18,alphaToCoverage:true,shininess:bronze?34:14,specular:bronze?0x826031:0x242120
 }));
 mesh.name=label;mesh.receiveShadow=true;return mesh
}

// The Physics Building south of the affiliated high school is separate
// from the older Science Building by the west gymnasium.
function isPhysicsFacade(x,z){return x> -441&&x< -306&&z> -334&&z< -278}
function physicsHall(T,scene){
 const material=scene.children.find(o=>o.material?.customProgramCacheKey?.()==='campus').material;
 const shell=new T.Group();shell.name='物理楼 · 南门与双层砖格栅';scene.add(shell);
 const red=0x994c39,rust=0x894332,clay=0xa3543b,dark=0x303332,
       metal=0x484d4f,silver=0x999d9a,plinth=0x77726c;
 const alloy=17;
 const colors=[0x4e6572,0x445765,0x415666,0x526275,0x384e5c];
 const pos=[],rgb=[],mask=[],uv=[],idx=[],occupancy=[],col=new T.Color();
 const cube=new T.BoxGeometry(),m=new T.Matrix4(),v=new T.Vector3();
 let X,Z,tx,tz,L;
 // Follow the twelve measured exterior and courtyard edges. The production
 // facade uses a 3.3 m module and a 700 mm operable sash on the south side.
 function face([x,z],[u,w]){
  X=(x+u)/2;Z=(z+w)/2;L=Math.hypot(u-x,w-z);tx=(u-x)/L;tz=(w-z)/L
 }
 function box(u,y,d,w,h,b,tint,kind=0,angle=0,room=255){
  const c=Math.cos(angle),s=Math.sin(angle),a=tx*c+tz*s,f=tz*c-tx*s;
  m.set(a*w,0,-f*b,X+tx*u-tz*d,0,h,0,y,f*w,0,a*b,Z+tz*u+tx*d,0,0,0,1);
  col.setHex(tint);
  const start=mask.length;
  for(let i=0;i<cube.attributes.position.count;i++){
   v.fromBufferAttribute(cube.attributes.position,i).applyMatrix4(m);
   // The inner returns of the projecting brick piers receive less sky
   // light. Fade toward the window plane, keeping the front face clear.
   const n=cube.attributes.normal;
   const light=kind===5&&h>2&&Math.abs(n.getX(i))>.9?
     (cube.attributes.position.getZ(i)<0?.34:.96):1;
   pos.push(v.x,v.y,v.z);rgb.push(col.r*light,col.g*light,col.b*light);mask.push(kind);
   // Room depth belongs to the broad outward pane. Never project the
   // interior onto the 87 mm edge of the folded windows or the doors.
   occupancy.push(cube.attributes.normal.getZ(i)>.99?room:255);
   uv.push(cube.attributes.uv.getX(i),cube.attributes.uv.getY(i))
  }
  for(const j of cube.index.array)idx.push(start+j)
 }
 // Horizontal sections through the sill, head or canopy. The ends die
 // into the brick reveals. The west sills follow the folded glass.
 function section(u,w,profile,slope=0){
  for(let j=1;j<profile.length;j++){
   const a=profile[j-1],b=profile[j],start=mask.length;
   col.setHex(b[2]);
   for(const [side,p] of [[-1,a],[1,a],[1,b],[-1,b]]){
    const offset=side*w*.5,x=u+offset,d=p[1]-slope*offset;
    pos.push(X+tx*x-tz*d,p[0],Z+tz*x+tx*d);
    rgb.push(col.r,col.g,col.b);mask.push(b[3]||0);occupancy.push(255)
   }
   uv.push(0,0,1,0,1,1,0,1);
   idx.push(start,start+1,start+2,start,start+2,start+3)
  }
 }
 function flush(name,fine){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setAttribute('mask',new T.Uint8BufferAttribute(mask,1));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setAttribute('occ',new T.BufferAttribute(new Uint8Array(occupancy),1,true));
  g.setIndex(idx.slice());g.computeVertexNormals();g.computeBoundingSphere();
  const mesh=new T.Mesh(g,material);mesh.name=name;mesh.receiveShadow=true;
  mesh.castShadow=!fine;mesh.userData.fine=fine;shell.add(mesh);
  pos.length=rgb.length=mask.length=uv.length=idx.length=occupancy.length=0
 }
 const outer=[[-437.4,-278.45],[-352.97,-283.53],[-353.43,-291.18],[-322.55,-293.03],
  [-322.19,-285.93],[-306.76,-286.57],[-309.61,-333.59],[-440.27,-325.74]];
 const court=[[-354.86,-310.48],[-323.36,-312.67],[-322.55,-301.26],[-354.06,-299.07]];
 function elevation(side,fine){
  const south=side===0,east=side===5,north=side===6,west=side===7,arcade=side===2;
  const bays=south?25:Math.max(2,Math.round(L/(north?2.13:3.3))),pitch=L/bays;
  if(fine==='close'){
   if(!(south||west||north||arcade))return;
   for(let j=0;j<bays;j++){
    const u=-L/2+(j+.5)*pitch,w=pitch-(north?.436:.281);
    const entrance=(south&&Math.abs(u)<pitch*2.5)||(arcade&&Math.abs(u)<pitch*1.6);
    for(let k=0;k<(north?2:4);k++){
     if(entrance&&k<2)continue;
     const y=.377+3.933*k,z=west?.269:.0915,slope=west?Math.tan(.114):0;
     // Black gasket, sloping zinc cover and a downturned drip edge.
     section(u,w,[[y+.103,z+.006],[y+.066,z+.01,0x242623],
       [y+.058,z+.061,0x585a58,alloy],[y+.038,z+.171,0x939b99,alloy],
       [y+.021,z+.188,0x747c7d,alloy],[y-.024,z+.188,0x4b504f,alloy],
       [y-.025,z-.017,0x2b2b28]],slope);
     section(u,w,[[y+3.302,z+.006],[y+3.34,z+.01,0x232522],
       [y+3.345,z+.127,0x323430],[y+3.404,z+.127,0x565d5c,alloy]],slope);
     if(south||west){
      const x=u+(pitch-.228)*.5-.7,d=(west?.183:.117)+.047;
      // Extruded cap in front of the wider EPDM-backed sash.
      box(x,1.702+y,d,.041,3.24,.019,0x535955,alloy);
      box(x+.262,y+1.064,d+(west?-.013:.014),.451,.026,.039,0x777f7e,alloy,west?.114:0)
     }
    }
    if(j===0||!(south||west))continue;
    const x=u-pitch*.5;
    if(south&&Math.abs(x)<pitch*2.45)continue;
    box(x,.124,.214,.352,.157,.496,0x504c45);
    box(x,.204,.222,.371,.039,.504,0x353733)
   }
   if(south||arcade){
    const w=south?6.287:8.769;
    section(0,w+.927,[[3.728,2.887],[3.78,3.043,0x898d87,alloy],
     [3.762,3.066,0xadb2af,alloy],[3.709,3.066,0x787f7d,alloy],
     [3.704,3.019,0x232523]]);
    box(0,3.473,2.996,w+.88,.038,.121,0x242523);
    box(0,3.313,.202,w,.115,.147,0x4b504f,alloy);
    for(const s of [-1,1]){
     box(s*(w*.5-.055),3.877,.226,.066,7.121,.238,0x242928);
     if(south){
      box(s*5.66,.242,.266,4.955,.389,.576,plinth);
      box(s*5.66,.433,.272,4.927,.047,.612,0x43413c)
     }
    }
    for(let i=-3;i<3;i++){
     const x=(i+.5)*w/6;
     box(x,.453,.139,w/6-.085,.139,.053,0x656b6b,alloy);
     box(x,2.965,.152,w/6-.089,.068,.063,metal,alloy);
     box(x+((i+3)%2?-.18:.18),2.875,.162,.341,.084,.096,0x444844,alloy)
    }
   }
   return
  }
  if(!fine){
   box(0,8.22,-.132,L,16.44,.258,dark);
   box(0,.211,.036,L,.418,.134,plinth);
   box(0,16.055,-.377,L+.062,.117,1.075,0x666a68);
   box(0,16.312,-.087,L+.074,.377,.644,metal);
   box(0,16.551,-.062,L+.111,.123,.724,silver);
   for(const s of [-1,1]){
    // Wrap the brick screen around the return and close the exposed
    // ends of the spandrels with a recessed dark metal flashing.
    box(s*(L/2-.179),8.258,.181,.353,15.827,.46,red,5);
    box(s*(L/2-.043),8.258,.324,.128,15.834,.452,rust,5);
    box(s*(L/2-.378),8.258,.231,.077,15.81,.236,metal)
   }
   for(let k=0;k<4;k++){
    if(k<2&&(south||arcade))continue;
    box(0,4.003+k*3.933,.233,L,.217,.117,0x373b3c);
    box(0,4.226+k*3.933,.278,L,.061,.199,0x808484)
   }
  }
  for(let j=0;j<bays;j++){
   const u=-L/2+(j+.5)*pitch;
   const lobby=south&&Math.abs(u)<pitch*2.5,opening=arcade&&Math.abs(u)<pitch*1.6;
   for(let k=0;k<4;k++){
    if((lobby||opening)&&k<2)continue;
    const base=.377+3.933*k,w=pitch-(north?.395:.228);
    const shade=colors[(j*11+k*3+side)%colors.length];
    if(!fine){
     // Narrow folded bay windows on the west elevation.
     const angle=west?.114:0;
     const phase=1031.45*Math.sin(side*12.76+j*73.69+k*41.37+8.254);
     const room=1+Math.floor((phase-Math.floor(phase))*230);
     box(u,base+1.699,west?.224:.048,w,3.321,.087,shade,14,angle,room);
     box(u,base+3.675,.117,pitch-.017,.541,.226,metal);
     if(west){
      box(u-w*.491,base+1.698,.192,.099,3.336,.426,dark);
      box(u,base+.009,.174,w+.11,.071,.351,metal,0,angle);
      box(u,base+3.371,.21,w+.11,.062,.442,metal,0,angle)
     }
    }else{
     const d=west?.277:.117;
     box(u,base+1.03,d,w,.06,.069,dark,0,west?.114:0);
     box(u+w*.5-.7,base+1.695,d-(west?.094:0),.075,3.302,.085,dark);
     box(u,base+3.47,.233,pitch-.026,.065,.103,0x717170,alloy)
     if(south||west){
      const x=u+w*.5-.382;
      box(x,base+2.711,d-(west?.121:0),.619,.054,.081,silver,alloy,west?.114:0);
      box(x,base+1.079,d-(west?.115:0),.647,.06,.127,metal,alloy,west?.114:0)
     }
    }
   }
   if(fine||j===0)continue;
   const x=u-pitch/2;
   const open=(south&&Math.abs(x)<pitch*2.45)||(arcade&&Math.abs(x)<1.53*pitch);
   if(!east){
    const h=open?8.03:15.862;
    box(x,16.072-h*.5,.231,north?.535:.398,h,.55,j%3?red:rust,5);
    if(south&&!open)box(x,3.981,.502,.426,7.195,.073,clay,5)
   }
  }
  if(east){
   // Gradually rotating brick fins screen the eastern curtain wall.
   for(let j=1;j<46;j++){
    const phi=.88*Math.sin((j/46-.5)*Math.PI);
    const x=(j/46-.5)*L;
    if(!fine){
     box(x,8.264,.336,.34,15.665,.54,j%4?red:rust,5,phi);
     box(x,16.121,.336,.387,.096,.587,metal,0,phi)
    }else{
     for(let k=1;k<=3;k++)box(x,.426+3.933*k,.336,.353,.038,.549,0x653a30,5,phi);
     box(x,.388,.336,.376,.177,.565,plinth,0,phi)
    }
   }
  }
  if(!fine&&south){
   box(0,7.811,.22,5*pitch,.628,.713,rust,5);
   box(0,8.158,.229,L,.141,.632,red,5);
   for(const s of [-1,1]){
    const x=s*5.66;
    box(x,4.063,.211,4.932,7.21,.311,red,5);
    for(let i=-3;i<=3;i++)box(x+i*.68,4.067,.462,.254,7.227,.326,i%2?red:clay,5)
   }
  }
  if(south||arcade){
   const w=south?6.287:8.769;
   if(!fine){
    box(0,3.904,.056,w,7.31,.102,0x324655,14);
    box(0,3.569,1.46,w+.78,.155,2.974,metal);
    box(0,3.683,1.474,w+.902,.074,3.016,silver);
    box(0,3.629,2.981,w+.943,.279,.109,0x383734);
    for(const s of [-1,1])box(s*(w/2+.087),3.896,.226,.193,7.172,.455,metal);
    for(let i=-3;i<=3;i++)box(i*w/6,3.877,.142,.075,7.151,.088,dark);
    for(const y of [.345,3.074,5.313,7.413])box(0,y,.162,w,.082,.111,metal)
   }else{
    for(let j=-3;j<=3;j++){
     box(j*w/7,3.438,1.517,.079,.134,2.93,dark);
     for(const z of [.691,2.45])box(j*w/7,3.363,z,.142,.032,.145,0xffedc7)
    }
    box(0,3.431,2.894,w+.762,.097,.087,silver,alloy);
    box(0,.288,.266,w+.19,.136,.319,plinth);
    for(const s of [-1,1])box(s*w/2,3.914,.473,.067,7.17,.076,silver,alloy);
    for(let j=-1;j<=1;j++)for(const s of [-1,1]){
     const x=j*w/3+s*.124;
     box(x,1.53,.344,.047,.947,.049,silver,alloy);
     for(const y of [1.12,1.94])box(x,y,.247,.044,.037,.182,silver,alloy)
    }
   }
  }
 }
 for(const fine of [false,true,'close']){
  for(const ring of [outer,court])for(let j=0;j<ring.length;j++){
   face(ring[j],ring[(j+1)%ring.length]);elevation(ring===outer?j:j+8,fine)
  }
  flush(fine==='close'?'物理楼 · 坡形外窗台与压条':fine?'物理楼 · 窗扇与五金':'物理楼 · 砖柱与玻璃幕墙',fine)
 }
 return shell
}

// Local x follows the facade. Positive z faces the street, in metres.
function createFaculty(T,scene,d){
 const signs=[],reliefs=[],sides=[];
 const physics=physicsHall(T,scene);
 const cube=new T.BoxGeometry(),mat=new T.MeshLambertMaterial();
 function wall(x,z,a,detail,sideName){
  const group=new T.Group();group.position.set(x,0,z);group.rotation.y=a;scene.add(group);signs.push(group);
  // One static batch per entrance. Keep the existing campus mesh and collision raster.
  if(detail){
   const parts=[];
   detail((...args)=>parts.push(args));
   const mesh=new T.InstancedMesh(cube,mat,parts.length),m=new T.Matrix4(),c=new T.Color();
   parts.forEach(([x,y,z,w,h,b,tint],i)=>{
    mesh.setMatrixAt(i,m.makeScale(w,h,b).setPosition(x,y,z));
    mesh.setColorAt(i,c.setHex(tint))
   });
   mesh.name=sideName||(detail===mechanical?'机械工程馆 · 门廊与格窗':'美术学院 · 门廊、挑檐与转角幕墙');
   mesh.receiveShadow=true;mesh.castShadow=detail!==mechanical&&!sideName?.startsWith('机械');group.add(mesh);
   (sideName?sides:reliefs).push(mesh)
  }
  return function(label,u,y,depth,width,height,fill,style){
   const mesh=campusInscription(T,label,width,height,fill,style);
   mesh.position.set(u,y,depth);group.add(mesh)
  }
 }
 const red=0x74392b,sash=0xe2dfcd,stone=0xd1c7b3,bronze=0x42352c;
  // The projecting centre has two paired 3 x 5 lights on each storey.
  // The wings have a different spacing and shallower, four-light sashes.
 function sashWindow(box,x,y,z,w,h,n,rows){
   for(const side of [-1,1]){
    box(x+side*w/2,y,z,.093,h+.096,.089,red);
    box(x,y+side*h/2,z,w-.09,.093,.087,red);
    box(x+side*(w/2+.039),y,z-.069,.054,h+.087,.137,0x523127);
    box(x+side*(w/2-.054),y,z+.022,.028,h-.094,.039,0x996048)
   }
   // The source wing sills are flat faces, 190 mm high. The projecting
   // stone nose returns beneath the timber frame with a recessed drip.
   if(n===4){
    box(x,y-1.342,z+.017,w+.376,.094,.253,stone);
    box(x,y-1.395,z+.005,w+.341,.034,.181,0x8c7e6c);
    box(x,y-1.288,z+.078,w+.236,.031,.117,0xe1dbc9)
   }
   for(let i=1;i<n;i++)box(x+w*(i/n-.5),y,z+.03,i*2===n?.052:.029,h-.086,.038,sash);
   for(let j=1;j<rows;j++)box(x,y+h*(j/rows-.5),z+.032,w-.084,j===rows-1?.05:.028,.03,sash)
 }
 function mechanical(box){
  for(const s of [-1,1]){
   for(const y of [8.39,11.72]){
    sashWindow(box,s*1.075,y,.594,1.44,2.68,3,5);
    box(s*1.075,y+1.425,.55,1.68,.092,.128,stone)
   }
   for(let i=2;i<=10;i++)for(const y of [2.977,7.23,11.483]){
    sashWindow(box,s*i*3.63,y,.145,1.639,2.53,4,4)
   }
   // Square abaci, layered plinths and the lintel around the stone name panel.
   const x=s*1.99;
   for(const [y,w,h,b,tint] of [
    [1.887,.934,.076,.432,stone],[1.958,.79,.066,.384,sash],
    [4.692,.754,.081,.378,stone],[4.853,.84,.066,.46,sash],
    [5.031,.979,.06,.51,stone]
   ])box(x,y,1.224,w,h,b,tint);
   box(s*1.456,5.45,1.446,.048,.594,.062,stone);
   box(0,5.45+s*.293,1.449,2.96,.045,.061,stone);
   box(s*1.237,15,.689,.054,.51,.101,bronze);
   box(0,15+s*.232,.699,2.42,.046,.094,bronze);
   // Door leaves and handles stay behind the existing raised stone threshold.
   for(const u of [.797,1.598])box(s*u,2.003,.645,.068,2.292,.066,bronze);
   for(const y of [1.05,2.988])box(s*.81,y,.652,1.53,.116,.068,bronze);
   box(s*.108,1.98,.752,.037,.581,.048,0xc4a578);
   box(s*.108,1.98,.677,.113,.645,.032,0x5e4c3b);
   box(s*.808,1.199,.642,1.447,.184,.044,0x6e5942);
   for(const y of [1.718,2.242])box(s*.108,y,.694,.042,.045,.086,bronze)
  }
  // Deep fanlight above the bronze entrance doors.
  for(let i=-3;i<=3;i++)box(i*.474,4.088,.704,.042,1.29,.044,bronze);
  for(const y of [3.468,4.095,4.706])box(0,y,.706,3.11,.046,.046,bronze);
  for(let i=-5;i<=5;i++)box(i*.278,5.977,1.518,.122,.098,.102,stone);
  box(0,1.993,.653,.079,2.3,.067,bronze);
  box(0,5.847,1.469,4.94,.064,.139,sash);
  box(0,6.151,1.676,5.756,.072,.091,stone);
  for(let i=-8;i<=8;i++)box(i*.24,6.607,1.416,.11,.172,.115,stone)
 }
 // The glazing at each end of the teaching wings is already in campus.bin.
 // Keep its 2.097 m transom pitch where the projecting metal shades return.
 function academyWing(box,corner,entrance=true){
  const steel=0x4a4b48,alloy=0xb8bbba,edge=0xcab89b;
  for(const s of [-1,1]){
   const u=s*corner;
   for(let i=1;i<9;i++){
    const y=.69+2.097*i;
    box(u,y,.818,6.072,.088,.654,alloy);
    box(u,y-.057,1.135,6.094,.045,.051,steel);
    for(let k=-2;k<=2;k++)box(u+k*1.433,y-.103,.714,.049,.105,.46,steel)
   }
   for(const t of [-1,1])box(u+t*3.011,10.143,.526,.162,19.24,.417,edge);
   // The stone bays between the curtain walls have projecting paired hoods.
   const start=corner-3.105;
   for(let j=0;j<5;j++){
    const y=3.953+j*3.822,end=entrance&&j<3?12.53:.009,w=start-end;
    const x=s*(end+w*.5);
    box(x,y,.424,w,.104,.837,alloy);
    box(x,y-.066,.812,w-.014,.064,.102,steel);
    for(let k=.104;k<w;k+=entrance?1.57:3.14)box(s*(end+k),y-.108,.391,.058,.131,.76,steel)
   }
   const n=Math.max(2,Math.round((start-12.5)/(entrance?1.33:2.66)));
   for(let i=1;i<=n;i++){
    const x=s*(12.5+(start-12.5)*i/n);
    for(let j=0;j<5;j++)box(x,1.159+j*3.822,.058,.021,.626,.029,0x806c55)
   }
  }
 }
 function academy(box){
  academyWing(box,20.788);
  const joint=0x846346,edge=0xb9aa93,steel=0x393a3b,trim=0x827e72;
  // Cut the panel grid around the lettering and the 19.7 m glazed opening.
  for(const s of [-1,1]){
   const x=s*11.213;
   for(let i=1;i<12;i++)box(x,i,.389,2.566,.018,.023,joint);
   box(x,6,.391,.021,11.992,.026,joint);
   box(s*9.956,5.514,.438,.09,10.574,.125,edge);
   for(let i=0;i<5;i++)box(s*(6.036+i*1.278),11.38,.39,.018,1.22,.025,joint);
   // Dark stone returns carry the letter A beside the glass doors.
   box(s*4.105,2.012,.49,1.83,3.638,.134,steel);
   box(s*5.013,2.02,.546,.058,3.647,.072,trim);
   for(let j=1;j<4;j++)box(s*4.103,.19+j*.912,.558,1.774,.015,.009,0x222222);
   for(const u of [.141,2.954]){
    box(s*u,1.444,.719,.034,.88,.05,edge);
    for(const y of [1.049,1.84])box(s*u,y,.646,.04,.04,.131,steel)
   }
   box(s*1.553,.292,.619,3.062,.133,.057,trim)
  }
  box(0,10.79,.438,19.844,.074,.15,edge);
  for(let i=-6;i<=6;i++)box(i*19.7/12,8.41,.495,.042,4.51,.045,trim);
  for(const y of [6.53,8.635])box(0,y,.506,19.7,.029,.033,trim);
  // Follow each existing slat of the curved canopy, including the steel soffit.
  const ends=[5.7,5.688,5.65,5.587,5.496,5.377,5.226,5.039,4.811,4.531,4.184];
  for(let i=-10;i<=10;i++){
   const z=ends[Math.abs(i)],x=i*.97;
   box(x,6.109,z,.964,.057,.071,trim);
   box(x,5.805,z-.021,.965,.064,.091,steel);
   box(x,5.673,(.52+z)/2,.058,.084,z-.592,steel)
  }
  box(0,5.608,.832,15.724,.173,.194,steel);
  box(0,3.364,1.684,4.44,.104,.086,steel)
 }
 // Surveyed edges run clockwise in the X/Z plane. Local +Z faces
 // outward, including on the angled return at the north of the academy.
 function side(x,z,u,v,name,build){
  wall((x+u)/2,(z+v)/2,Math.atan2(z-v,u-x),box=>build(box,Math.hypot(u-x,v-z)),name)
 }
 for(const [x,z,u,v,n,pitch,w] of [
   [-106.45,453.10,-105.45,469.91,4,3.96,1.792],
   [-29.58,448.55,-106.45,453.10,21,3.619,1.638],
   [-28.36,465.35,-29.03,454.19,3,3.389,1.531]
 ]){
  side(x,z,u,v,'机械工程馆 · 侧翼与后檐',(box,L)=>{
   const rear=n===21;
   for(const [y,h,d,b,tint] of [
    [13.312,.174,.159,.496,stone],[13.45,.111,.212,.566,sash],
    [13.189,.079,.124,.315,0x937e66],[1.353,.102,.125,.347,stone]
   ]){
    if(rear&&y<2)continue;
    box(0,y,d,L+.237,h,b,tint)
   }
   for(const s of [-1,1]){
    const span=L*.5-(rear?1.695:0),a=s*(L-span)*.5;
    box(a,.686,.029,span,1.272,.133,0x998977);
    if(rear)box(a,1.353,.125,span,.102,.347,stone);
    const pipe=s*(L*.5-.541);
    box(pipe,7.187,.202,.118,11.796,.139,0x454341);
    for(const y of [1.426,5.586,9.812,13.024])box(pipe,y,.202,.173,.127,.181,0x77716a)
   }
   for(let j=0;j<n;j++){
    const a=(j-(n-1)/2)*pitch;
    for(const y of [2.977,7.23,11.483]){
     if(rear&&j===10&&y<3)continue;
     // architecture.js already installs the four-light sashes here.
     // Project the drip and lintel clear of its existing stone sill.
     box(a,y-1.414,.218,w+.291,.071,.328,stone);
     box(a,y+1.383,.107,w+.194,.116,.215,0x8e7660)
    }
   }
   if(rear){
    box(0,3.571,.526,3.995,.161,1.312,stone);
    box(0,3.447,.38,3.819,.085,.801,bronze);
    for(const s of [-1,1]){
     box(s*1.636,1.774,.169,.198,3.447,.354,stone);
     box(s*.102,1.524,.319,.046,.658,.052,0xb39b6e)
    }
    box(0,1.736,.16,.091,3.231,.159,bronze);
    box(0,2.677,.162,3.071,.081,.161,bronze)
   }
  })
 }
 // End curtain walls occur only along the long south and east faces.
 for(const [x,z,u,v,door] of [
   [791.12,683.71,909.82,679.16,0],[909.82,679.16,905.71,572.71,2.20],
   [905.71,572.71,875.43,570.14,0],[875.43,570.14,836.69,571.62,0],
   [836.69,571.62,793.99,577.07,2.10],[793.99,577.07,768.27,583.90,2.14],
   [768.27,583.90,741.30,593.85,2.32],[741.30,593.85,706.57,595.39,2.12],
   [789.72,641.19,791.12,683.71,0]
 ]){
  side(x,z,u,v,'美术学院 · 侧翼金属挑檐与石材分格',(box,L)=>{
   const steel=0x525759,alloy=0xb8bbba;
   if(L>100)academyWing(box,L/2-3.691,false);
   else{
    for(let k=0;k<5;k++){
     const y=3.953+k*3.822;
     box(0,y,.381,L+.13,.119,.761,alloy);
     box(0,y-.075,.758,L+.14,.057,.071,steel);
     const n=Math.round((L-1)/3.12);
     for(let j=0;j<n;j++){
      const a=(j+.5-n/2)*L/n;
      box(a,y-.119,.394,.047,.129,.689,steel);
      box(a,1.152+k*3.822,.044,.031,.613,.082,0x8d785f)
     }
    }
   }
   box(0,19.658,.143,L+.162,.111,.527,alloy);
   box(0,19.545,.188,L+.113,.085,.304,steel);
   for(const s of [-1,1]){
    box(s*(L/2-.328),9.815,.166,.227,19.511,.387,0xc7b398);
    box(door+s*1.621,1.799,.157,.149,3.392,.352,steel);
    box(door+s*.124,1.462,.254,.042,.858,.071,alloy)
   }
   box(door,3.472,.81,3.662,.154,1.718,steel);
   box(door,3.535,1.65,3.684,.088,.122,alloy);
   box(door,2.755,.201,3.12,.057,.115,alloy)
  })
 }
 const mech=wall(-66.907,467.62952,.05911876,mechanical);
 mech('機械工程館',0,5.45,1.464,2.53,.451,'#4f4233',{reverse:true});
 mech('機械工程館',0,15,.748,2.18,.385,'#ba7755',{reverse:true});
 const art=wall(707.506,619.84204,-1.5324105,academy);
 wall(749.079,642.696,.0381,box=>academyWing(box,36.994));
 art('清华大学美术学院',0,11.4,.439,10.44,1.041,'#292825',{script:true});
 art('A',4.16,3.29,.592,.92,.996,'#d5cbb9');
 wall(-561.8695,30.4515,.04147129)('物理',0,18.56,1.319,2.083,1.096,'#32302e');
 const sem='清华大学经济管理学院',school='SCHOOL OF ECONOMICS AND MANAGEMENT';
 wall(435.12152,673.0885,.02557265)(sem,0,17.94,6.012,12.76,1.25,'#454441',{
  script:true,lines:[school+'   TSINGHUA UNIVERSITY']
 });
 wall(241.745,575.575,-3.0947)(sem,0,26.36,.561,14.26,2.068,'#e6c08a',{
  script:true,bronze:true,lines:[school,'TSINGHUA UNIVERSITY']
 });
 return {update(x,z,bird,quality){
  const dist=(x+375)**2+(z+305)**2;
  physics.visible=bird||dist<(quality==='high'?910:435)**2;
  for(const mesh of physics.children)if(mesh.userData.fine)mesh.visible=!bird&&
   (mesh.userData.fine==='close'?quality==='high'&&dist<132**2:dist<(quality==='low'?95:165)**2);
  for(const obj of signs)obj.visible=!bird&&Math.hypot(x-obj.position.x,z-obj.position.z)<210;
  for(const o of reliefs){
   const p=o.parent.position;
   o.visible=!bird&&(x-p.x)**2+(z-p.z)**2<125**2
  }
  for(const o of sides){
   const p=o.parent.position;
   o.visible=!bird&&(x-p.x)**2+(z-p.z)**2<(quality==='low'?78:145)**2
  }
 }}
}
