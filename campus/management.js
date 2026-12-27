// Source colour channels are linear bytes. Match the existing material
// masks as well as the two footprints, leaving the neighbouring halls alone.
function tintManagement(id,ps,co){
 if(id!==12)return;
 const brick={0x67140c:[76,24,16],0x64130b:[72,22,15],0x5b1009:[66,20,13],
   0x7e1c0e:[89,30,20],0x430f09:[49,19,14],0x6c2717:[73,27,20],0x51110b:[65,19,14]};
 const stone={0xada799:[171,176,175],0x958e7e:[125,130,134],0xc6c0af:[180,183,180],
   0xc5c1b1:[185,187,186],0xb8b19f:[192,194,191],0xbbb5a5:[182,186,185],
   0xaba596:[155,162,164],0xbeb7a9:[191,194,191],0x59544d:[70,75,76],0x3f3a33:[37,44,49]};
 for(let i=0,j=0;i<ps.length;i+=3,j+=4){
  const x=ps[i],z=ps[i+2],kind=co[j+3];
  const palette=kind===5&&x>201&&x<343&&z>573&&z<694?brick:
    kind===0&&x>357&&x<511&&z>601&&z<680?stone:null;
  if(!palette)continue;
  const rgb=palette[co[j]*65536+co[j+1]*256+co[j+2]];
  if(rgb)co.set(rgb,j)
 }
}

function createManagement(T,scene,d){
 const cube=new T.BoxGeometry(),mat=new T.MeshLambertMaterial();
 const campus=scene.children.find(m=>m.material?.customProgramCacheKey?.()==='campus').material;
 const pale=0xd8d9d6,limestone=0xc0c3c3,brass=0xab9369;
 const bronze=0x4c443e,iron=0x30383e,edge=0x737977,steel=0x959c9b;
 const entries=[];
 let entry;
 function face(name,x,z,angle){
  const root=new T.Group();
  root.name=name;root.position.set(x,0,z);root.rotation.y=angle;scene.add(root);
  entry={root,parts:[[],[]]};entries.push(entry)
 }
 function box(x,y,z,w,h,b,color,detail=false,tilt=0){
  const m=new T.Matrix4().makeRotationX(tilt);
  m.scale(new T.Vector3(w,h,b)).setPosition(x,y,z);
  entry.parts[+detail].push([m,color])
 }
 function finish(){
  entry.parts.forEach((parts,index)=>{
   const mesh=new T.InstancedMesh(cube,mat,parts.length),tint=new T.Color();
   parts.forEach(([m,col],i)=>{
    mesh.setMatrixAt(i,m);mesh.setColorAt(i,tint.setHex(col))
   });
   if(index)entry.detail=mesh;
   mesh.name=index?'格栅、拉手与嵌灯':'门廊、檐口与窗台';
   mesh.receiveShadow=true;mesh.castShadow=!index;
   mesh.computeBoundingSphere();entry.root.add(mesh)
  });
  delete entry.parts
 }
 // Paired glazed doors, kick plates and pulls. Local positive Z is the street.
 function doors(w,z,h,pairs,trim){
  const bay=w/pairs;
  box(0,.19,z,w+.19,.128,.32,steel);
  box(0,.244+h*.5,z,w,h,.094,0x26383e);
  // One face behind the entire set of pulls and rails keeps the street
  // reflection continuous across the paired leaves. The backing remains
  // visible on a distant approach and in the lightweight view.
  const glass=new T.PlaneGeometry(w-.044,h-.081),tint=new T.Color(0x354e54);
  const count=glass.attributes.position.count;
  glass.setAttribute('color',new T.Float32BufferAttribute(Array(count).fill(tint.toArray()).flat(),3));
  glass.setAttribute('mask',new T.Uint8BufferAttribute(new Uint8Array(count).fill(14),1));
  glass.setAttribute('occ',new T.BufferAttribute(new Uint8Array(count).fill(255),1,true));
  const leaf=new T.Mesh(glass,campus);
  leaf.name='门扇玻璃';leaf.position.set(0,.244+h*.5,z+.069);leaf.receiveShadow=true;
  entry.root.add(leaf);entry.glazing=leaf;
  for(let i=0;i<=2*pairs;i++){
   const x=(i-pairs)*bay*.5;
   box(x,.24+h*.5,z+.097,i%2?.059:.126,h,.14,trim);
   if(i%2)for(const side of [-1,1]){
    const u=x+side*.153;
    box(u,1.517,z+.232,.038,.944,.044,brass,true);
    box(x+side*bay*.25,.544,z+.082,bay*.5-.095,.187,.035,edge,true);
    for(const y of [1.118,1.923])box(u,y,z+.177,.043,.038,.103,steel,true)
   }
  }
  for(const y of [.379,.206+h,1.245])box(0,y,z+.101,w,y===1.245?.042:.128,.086,y===1.245?steel:trim)
 }
 function soffit(span,z0,z1,y,count,trim){
  const b=z1-z0;
  box(0,y+.003,z1-.021,span+.012,.086,.092,iron,true);
  box(0,y-.037,z1+.026,span,.026,.057,trim,true);
  for(let i=0;i<=count;i++){
   const u=span*(i/count-.5);
   box(u,y,(z0+z1)/2,.058,.087,b,trim,true);
   if(i<count){
    const x=u+.5*span/count;
    box(x,y-.029,z1-.56,.267,.04,.198,iron,true);
    box(x,y-.056,z1-.56,.186,.023,.107,0xf5e2bb,true)
   }
  }
 }
 // Reflective north atrium. Ray-project the arch onto the lobby wall behind
 // the glass so its parallax changes independently from the exterior grid.
 // The real arch is 17 m high and sits inside the building.
 function atrium(){
  const glass=new T.MeshPhongMaterial({specular:0x38424a,shininess:42});
  glass.onBeforeCompile=s=>{
   const vars='varying vec2 panelXY; varying vec3 sight;\n';
   s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    panelXY=position.xy+vec2(0.,12.64);
    vec3 viewRay=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;
    sight=viewRay*mat3(modelMatrix);`);
   s.fragmentShader=vars+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 ray=normalize(sight);
    vec2 p=panelXY+ray.xy*(2.8/max(-ray.z,.12));
    float d=length(vec2(p.x,max(p.y-11.,0.)));
    float arch=smoothstep(5.78,5.86,d)*(1.-smoothstep(6.85,6.92,d));
    float room=fract((p.y-.3)/4.16);
    float rail=smoothstep(.94,.96,room)+1.-smoothstep(.08,.098,room);
    float floorLine=rail*smoothstep(6.8,7.,d);
    float divider=step(.963,fract(p.x/2.4))*smoothstep(7.1,8.,d);
    vec3 interior=mix(vec3(.024,.031,.034),vec3(.072,.078,.077),smoothstep(6.,8.,d));
    interior+=vec3(.125,.082,.057)*floorLine;
    interior*=1.-.37*divider;
    interior=mix(interior,vec3(.29,.225,.175),arch);
    float ripple=.022*sin(51.*ray.x)+.031*sin(17.*ray.x-1.)+.018*cos(92.*ray.x);
    vec3 sky=mix(vec3(.35,.469,.55),vec3(.09,.202,.305),smoothstep(.14,.81,ray.y));
    sky+=vec3(.058)*sin(23.*ray.y-3.*ray.x)*sin(4.*ray.x);
    vec3 mirror=mix(vec3(.036,.078,.059),sky,smoothstep(.09,.22,ray.y+ripple));
    float glint=.34+.53*pow(1.-abs(ray.z),3.);
    diffuseColor.rgb=mix(interior,mirror,glint);
    diffuseColor.rgb*=.96+.035*fract(sin(dot(floor(panelXY*vec2(.535,.45)),vec2(8.3,43.7)))*867.21);`)
  };
  const pane=new T.Mesh(new T.PlaneGeometry(26.24,25),glass);
  pane.name='北门玻璃幕墙 · 内厅拱门';pane.receiveShadow=true;
  pane.position.set(0,12.64,.601);entry.root.add(pane)
 }
 // On this side the source shell only has ten identical arched window bays.
 // The four central bays form one glazed entrance on the real building.
 face('建华楼 · 北门',241.745,575.575,-3.0947);
 atrium();
 for(const s of [-1,1]){
  const x=14.27*s;
  box(x,12.673,.53,2.41,25.28,.202,0x8a4c39);
  box(s*13.13,12.68,.644,.127,25.238,.219,bronze);
  box(s*15.42,12.72,.559,.19,25.31,.24,0xa05c45);
  for(let i=0;i<84;i++)box(x,.295+i*.297,.642,2.337,.022,.033,0x804335,true);
  for(let j=0;j<3;j++){
   const u=s*(19.91+7.964*j);
   for(const y of [1.31,11.84,12.97]){
    box(u,y,.59,6.35,.139,.37,bronze);
    box(u,y+.059,.77,6.36,.029,.046,edge,true)
   }
   for(const r of [-1,1])box(u+r*3.12,12.343,.543,.118,21.844,.245,bronze);
   for(const y of [5.545,9.695,15.575,20.635]){
    box(u,y,.622,6.056,.109,.252,iron);
    box(u,y+.076,.713,6.036,.037,.142,edge,true)
   }
  }
 }
 for(let j=-7;j<=7;j++){
  box(j*1.872,12.68,.672,.083,24.982,.168,iron);
  box(j*1.872,12.68,.773,.034,24.822,.043,edge,true)
 }
 for(let j=0;j<=11;j++){
  const y=.18+j*2.27;
  box(0,y,.657,26.2,.096,.122,iron);
  box(0,y+.045,.719,26.2,.024,.042,edge,true)
 }
 box(0,25.219,.514,30.84,.154,.411,bronze);
 // The north-facing brickwork shades the bronze lettering. Keep a gap
 // from the raised sign and the projecting drip edge under the parapet.
 box(0,26.37,.389,30.83,2.198,.056,0x7f4233);
 for(let j=0;j<12;j++)box(0,25.378+j*.178,.419,30.81,.014,.009,0x733c2c,true);
 box(0,27.53,.389,79.77,.115,.31,0x684135);
 box(0,27.608,.479,79.79,.051,.124,edge);
 // Shallow bronze canopy with a projected front lip and narrow tie rods.
 box(0,4.614,2.085,16.33,.246,3.232,bronze);
 box(0,4.497,3.679,16.42,.147,.18,iron);
 box(0,4.758,3.714,16.43,.064,.177,steel);
 soffit(15.99,.685,3.62,4.479,12,edge);
 for(const s of [-1,1])for(const u of [3.744,7.488]){
  box(s*u,5.805,2.044,.056,.06,3.515,steel,false,.646);
  box(s*u,6.867,.834,.142,.225,.24,iron,true)
 }
 doors(11.232,.843,2.923,6,bronze);
 finish();

 // Retain the original tall rectangular curtain wall in the south court.
 face('建华楼 · 南面',255.01102,622.5065,.04696588);
 for(const s of [-1,1]){
  box(11.121*s,12.705,.51,.174,25.02,.287,bronze);
  for(let j=0;j<5;j++){
   const x=s*(16.425+7.651*j);
   for(const y of [1.312,11.83,12.974]){
    box(x,y,.603,6.006,.124,.289,bronze);
    box(x,y+.044,.756,5.99,.037,.05,edge,true)
   }
  }
 }
 box(0,27.53,.388,101.76,.114,.31,0x684135);
 box(0,4.552,3.19,25.43,.071,.109,steel);
 box(0,4.206,3.186,25.44,.089,.106,iron);
 soffit(24.6,.69,3.149,4.204,16,edge);
 doors(11.46,.743,2.815,4,bronze);
 finish();

 // Weilun: a pale stone portico in front of the central curtain wall.
 // The concrete columns, fifteen transverse beams and projecting name
 // panel already belong to the campus shell. Keep the sign face clear.
 face('伟伦楼 · 南面',435.12152,673.0885,.02557265);
 for(const s of [-1,1]){
  const x=s*12.34;
  box(x,8.615,.892,2.01,16.883,.109,limestone);
  for(let j=1;j<22;j++)box(x,.181+j*.762,.953,1.999,.019,.015,steel,true);
  for(const r of [-1,1])box(x+r*.95,8.61,.966,.076,16.9,.096,pale);
  box(x,.536,.908,2.12,.771,.168,0x93989b);
  box(s*6.13,9.005,.486,.187,17.662,.338,iron);
  for(let i=3;i<13;i++){
   const u=s*(i+.5)*4.402;
   for(let j=0;j<6;j++){
    const y=1.579+j*3.827;
    box(u,y-.125,.111,2.765,.121,.291,0xb1b4b4);
    box(u,y-.186,.205,2.746,.042,.101,0x81878a,true);
    box(u,y+2.389,.129,2.715,.065,.161,limestone,true)
   }
  }
  for(const y of [4.33,8.155,11.985,15.815,19.64]){
   box(s*35.442,y,.184,43.964,.089,.194,steel);
   box(s*35.442,y+.082,.177,43.964,.121,.096,limestone,true)
  }
 }
 for(let j=-7;j<=7;j++){
  const x=j*1.8;
  box(x,17.186,2.498,.127,.066,5.164,steel,true);
  box(x,17.205,5.028,.095,.085,.104,steel,true)
 }
 box(0,17.267,5.532,27.238,.093,.93,limestone);
 box(0,18.665,5.53,27.245,.106,.957,pale);
 box(0,18.727,5.43,27.14,.053,.801,steel,true);
 for(const y of [22.51,23.42])box(0,y,.319,113.19,.136,.28,limestone);
 box(0,4.842,3.724,16.91,.105,.146,edge);
 box(0,4.513,3.749,16.91,.104,.163,iron);
 soffit(16.2,.56,3.63,4.49,10,edge);
 doors(9,.609,2.966,4,iron);
 finish();

 // Each side has its own bay count. Follow the arched openings in the
 // brick shell, rather than the smaller buried panel proxies in panels.bin.
 function side(name,x,z,u,v){
  face(name,(x+u)*.5,(z+v)*.5,Math.atan2(z-v,u-x));
  return Math.hypot(u-x,v-z)
 }
 for(const [x,z,u,v,n] of [
   [201.97,577.44,204.21,624.89,6],[336.71,579.79,281.93,582.37,6],
   [341.97,690.83,336.71,579.79,14],[305.81,620.12,309.23,692.37,8],
   [309.23,692.37,341.97,690.83,4]
 ]){
  const L=side('经管新楼 · 侧翼拱窗',x,z,u,v),pitch=L/n,w=pitch*.77;
  box(0,27.54,.292,L+.48,.145,.532,0x684135);
  box(0,27.62,.364,L+.53,.058,.499,steel);
  box(0,.433,.259,L+.13,.579,.47,0x66504b);
  for(let j=0;j<n;j++){
   const a=(j+.5-n/2)*pitch;
   for(const y of [1.31,11.84,12.97]){
    box(a,y,.594,w+.24,.14,.37,bronze);
    box(a,y+.055,.783,w+.26,.042,.061,edge,true)
   }
   for(const s of [-1,1]){
    box(a+s*(w*.5+.06),12.343,.541,.112,21.844,.244,bronze);
    box(a+s*(w*.5+.14),12.39,.552,.057,21.97,.316,0x9a523e,true)
   }
   for(const y of [5.545,9.695,15.575,20.635]){
    box(a,y,.622,w-.06,.109,.252,iron);
    box(a,y+.076,.713,w-.08,.037,.142,edge,true)
   }
   // The top lights run clear of the straight mullions below.
   for(const s of [-1,0,1])for(const y of [6.58,18.11]){
    box(a+s*w/4,y,.527,.064,10.07,.097,iron,true)
   }
  }
  finish()
 }
 // Stone wings around the two open notches of Weilun's north facade.
 // Keep a break in the ground-floor sill at each existing side door.
 for(const [x,z,u,v,n] of [
  [357.96,603.42,359.8,675.02,16],[429.84,601.59,357.96,603.42,16],
  [508.68,602.83,449.94,604.33,13],[510.44,671.16,508.68,602.83,15]
 ]){
  const L=side('伟伦楼 · 石材外墙与侧门',x,z,u,v),pitch=(L-1)/n;
  for(const y of [22.51,23.42])box(0,y,.319,L+.33,.136,.282,limestone);
  for(const s of [-1,1])box(s*(L*.5-.147),11.37,.088,.294,22.68,.281,pale);
  for(let k=0;k<6;k++){
   const y=1.454+k*3.827;
   if(k<5){
    box(0,y+2.874,.184,L+.14,.089,.194,steel);
    box(0,y+2.956,.177,L+.17,.121,.096,limestone,true)
   }
   for(let i=0;i<n;i++){
    const a=(i+.5-n*.5)*pitch;
    if(k===0&&i===Math.floor(n/2)){
     for(const s of [-1,1])box(a+s*1.632,1.755,.149,.189,3.387,.352,pale);
     box(a,3.52,.809,3.781,.146,1.716,limestone);
     box(a,3.584,1.666,3.788,.064,.065,steel,true);
     continue
    }
    box(a,y,.119,pitch*.627,.127,.295,0xb1b4b4);
    box(a,y-.08,.211,pitch*.62,.036,.104,0x81878a,true)
   }
  }
  finish()
 }

 return {update(x,z,bird,quality){
  for(const e of entries){
   const p=e.root.position,dist=(p.x-x)**2+(p.z-z)**2;
   e.root.visible=e===entries[0]||bird||dist<270**2;
   e.detail.visible=!bird&&dist<(quality==='low'?62:125)**2;
   if(e.glazing){
    const a=e.root.rotation.y;
    e.glazing.visible=!bird&&quality==='high'&&dist<124**2&&
     (x-p.x)*Math.sin(a)+(z-p.z)*Math.cos(a)>0
   }
  }
 }}
}
