// Wall corners sampled from campus.bin. Each loop starts with the main
// entrance, running from left to right as seen from the forecourt.
const diningHalls=[
 {name:'清芬园',x:175,z:-59,height:12.36,floors:3,bounds:[150,199.73,-115,-15.55],span:16.6,curb:23.35,slope:.207,
  plan:[[184.95,-113.41],[165.48,-87.22],[152.22,-85.61],[155.58,-20.53],
   [167.1,-21.2],[167.31,-17.35],[184.56,-18.14],[184.13,-24.84],[198.29,-25.79],
   [196.77,-55.91],[192.29,-55.81],[191.28,-85.12],[186.54,-84.86]]},
 // The west, diagonal frontage is Taoli (OSM 79696971). Zijing
 // (79696970) is 222 m east, facing south. Floor counts exclude B1.
 {name:'桃李园',x:-10,z:-631,height:12.42,floors:3,bounds:[-46.2,25,-672.5,-601.45],span:15.5,curb:9.43,slope:.0325,verge:[15.14,25.72,-1.3603],
  plan:[[12.78,-604.26],[23.1,-617.04],[18.6,-620.39],[22.16,-630.53],
   [21.02,-640.53],[15.56,-651.7],[7.39,-657.53],[10.79,-661.84],[.2,-670],
   [-44.04,-616.11],[-33.76,-607.79],[-30.52,-611.37],[-23.66,-607.24],
   [-14.01,-603.82],[-1.9,-603.36],[6.41,-608.33]]},
 {name:'紫荆园',x:212,z:-726,height:15.88,floors:4,bounds:[174,248.65,-750.5,-694.9],span:16.9,curb:11.54,slope:.0025,verge:[17.24,33.75,1.1073],
  plan:[[206.07,-696.19],[224.52,-697.11],[224.43,-703.99],[237.49,-713.33],
   [242.04,-724.18],[242.75,-735.92],[247.77,-736.05],[247.37,-748.41],
   [176.32,-745.46],[176.65,-732.93],[182.52,-733.17],[183.1,-721.95],
   [191.45,-708.75],[205.18,-702.85]]}
];

// The measured curb line is oblique to the doorway. Include a little
// clearance for hedge segments so leaves do not hang into the path.
const diningEntries=diningHalls.map(({plan,span,curb,slope,verge})=>{
 const [[x,z],[X,Z]]=plan,len=Math.hypot(X-x,Z-z);
 return {x:(x+X)/2,z:(z+Z)/2,tx:(X-x)/len,tz:(Z-z)/len,half:span*.5+.32,curb,slope,verge}
});
function onDiningPavement(x,z){
 if(typeof districtPaving==='function'&&districtPaving(x,z,.71)!=null)return true;
 if(z> -89||z< -700||z< -128&&z> -587)return false;
 for(const e of diningEntries){
  const dx=x-e.x,dz=z-e.z,u=dx*e.tx+dz*e.tz,f=dz*e.tx-dx*e.tz;
  if(e.verge&&Math.abs(u)<2.554&&f>=e.verge[0]+e.slope*u-.5&&f<=e.verge[1]+e.verge[2]*u+.79)return true;
  if(f<-.12||f>e.curb+e.slope*u+.54)continue;
  const t=Math.max(0,Math.min(1,(f-5.8)/(e.curb-5.8)));
  if(Math.abs(u)<e.half+(5.6-e.half)*t+.67)return true
 }
 return false
}

// Only used for campus building group 12 and its separate window trim.
function isDiningFacade(x,z){
 if(z>-15||z< -751)return false;
 return diningHalls.some(({bounds:b})=>x>b[0]&&x<b[1]&&z>b[2]&&z<b[3])
}

// Ease the rounded wings through their surveyed corner positions. Keep
// the straight porch returns and loading sides on the source wall lines.
function diningOutline(plan,arcs){
 const edges=[];
 for(let i=0;i<plan.length;i++){
  const [x,z]=plan[i],[X,Z]=plan[(i+1)%plan.length],dx=X-x,dz=Z-z;
  const arc=arcs.find(([a,b])=>a<=i&&i<=b);
  if(!arc){edges.push({point:plan[i],i});continue}
  const n=Math.max(2,Math.round(Math.hypot(dx,dz)/3.4));
  const prev=i===arc[0]?[x-dx,z-dz]:plan[i-1],next=i===arc[1]?[X+dx,Z+dz]:plan[i+2];
  for(let k=0;k<n;k++){
   const t=k/n,s=t*(1-t)*.5;
   const q=(a,b,c,d)=>a+(b-a)*t+s*((1-t)*(2*a-b-c)-t*(d-2*b+a));
   edges.push({point:[q(x,X,prev[0],next[0]),q(z,Z,prev[1],next[1])],i,curve:true,k})
  }
 }
 return edges
}

// Hand-drawn centre lines, grouped by brush weight. The raised edges and
// spacing are different on each facade, even where a character is shared.
function diningLettering(c,name,ink,edge,relief){
 const strokes={
  清:['M13 10 Q22 14 24 20 M8 35 Q16 36 19 42 M34 19 Q55 19 82 12 M39 32 Q54 31 79 26 M30 45 Q67 39 92 38 M55 6 Q58 12 56 39 M43 65 L68 61 M43 77 L66 73',
      'M11 71 L15 82 Q19 65 28 48 M40 53 Q42 68 37 91 M41 54 Q59 49 76 50 Q77 67 73 87 Q72 96 61 85'],
  芬:['M13 27 Q43 23 86 18 M33 8 L37 33 M67 6 Q65 17 56 31 M40 36 Q28 53 6 65 M56 33 Q74 46 93 53 L83 53',
      'M27 61 Q46 58 70 55 Q68 78 60 88 L48 80 M46 61 Q39 79 16 91'],
  园:['M35 34 Q44 34 63 29 M27 49 Q48 46 70 42 M44 49 Q41 62 27 73 M55 47 Q49 70 60 69 Q69 69 71 64 L69 58',
      'M13 19 Q17 49 14 90 M17 20 Q55 14 85 12 Q87 34 81 87 L74 80 M16 85 Q42 81 78 81'],
  紫:['M18 19 L19 38 M30 8 Q32 22 31 34 M32 23 L45 18 M8 42 Q23 38 46 32 M80 12 Q71 20 56 23 M47 39 Q39 48 28 53 L51 49 M65 56 Q73 59 79 66 M31 74 Q21 84 13 84 M68 73 Q80 76 87 84',
      'M57 9 Q54 21 56 31 Q59 38 81 33 Q90 32 88 24 M64 41 Q50 54 25 67 Q43 65 70 61 M51 66 Q53 76 49 91 L39 84'],
  荆:['M8 24 Q33 22 61 17 M20 10 L24 31 M49 7 Q48 18 41 29 M13 43 Q37 40 57 36 M7 62 L60 54 M67 30 Q68 43 65 63',
      'M28 43 Q28 74 9 88 M46 39 Q48 65 43 85 M84 9 Q88 36 82 84 Q81 95 68 80'],
  桃:['M8 38 Q22 36 38 30 M23 40 Q18 53 5 68 M28 45 L37 54 M41 24 L48 35 M37 59 Q44 54 51 48 M87 23 L71 42 M73 49 Q83 53 88 61',
      'M24 10 Q28 23 22 88 M53 13 Q59 71 34 89 M70 9 Q67 45 68 74 Q69 85 89 80 L90 69'],
  李:['M18 26 Q56 23 80 16 M47 24 Q31 42 7 51 M52 23 Q67 35 93 40 L83 40 M30 54 Q45 51 66 49 L49 64',
      'M48 6 Q52 15 47 45 M47 61 Q54 71 49 88 Q47 95 36 83 M13 74 Q49 67 85 65']
 };
 const wide=name==='清芬园',frame=name==='紫荆园';
 if(frame){
  strokes.园=[
   'M35 32 Q52 29 63 26 M27 47 Q44 45 70 40 M43 47 Q42 58 24 71 M55 44 Q51 70 61 67 Q73 67 72 57',
   'M12 16 Q16 46 11 90 M15 17 Q58 9 86 10 Q86 55 82 84 Q81 93 73 79 M13 85 Q44 77 79 80'
  ];
 }
 // The same centre lines drive both the painted face and the metal returns.
 if(relief)Array.from(name).forEach((ch,i)=>strokes[ch].forEach((path,j)=>relief(i,path,j?9.7:7.5)));
 const glyphs=Array.from(name,ch=>strokes[ch].map(path=>new Path2D(path)));
 c.lineJoin=c.lineCap='round';
 function draw(tint,extra,dx,dy){
  c.strokeStyle=tint;
  glyphs.forEach((glyph,i)=>{
   c.save();
   c.translate(68+100*i+dx,6+dy+(i===1?-1:1));
   c.transform(wide?.89:frame?.96:1,-.036,frame?-.045:-.083,1,0,0);
   c.translate(-50,0);
   for(let j=0;j<2;j++){
    c.lineWidth=(j?7.35:5.1)+extra;
    c.stroke(glyph[j])
   }
   c.restore()
  })
 }
 c.scale(c.canvas.width/331,c.canvas.height/111);
 draw(frame?'#774535':'#42251c',3.7,2.1,3);
 draw(edge,frame?3.25:2.3,0,.65);
 draw(ink,wide?1.1:frame?.95:.9,0,0)
}

function createDining(T,scene,d){
 const material=scene.children.find(o=>o.material?.customProgramCacheKey?.()==='campus').material;
 const sites=[],columns=[],color=new T.Color(),V=T.Vector3;
 const stone=0xd4c6ae,cream=0xf0e8d5,brass=0xb69a72,steel=0x464746,
       shade=0x393530,brick=0xad5239,light=0xd1d1ca;
 for(const hall of diningHalls){
  const {plan,name,height:H,floors}=hall,q=name==='清芬园',zj=name==='紫荆园';
  const panesTint=q?[0x42575b,0x516668,0x3a4648,0x657575]:
    zj?[0x65938d,0x7ca5a3,0x658f91,0x9aafac]:[0x497578,0x5d8584,0x5f878c,0x5a797b];
  const root=new T.Group(),fine=new T.Group();
  root.name=name+' · 食堂';fine.name=name+' · 窗格与门廊';root.add(fine);scene.add(root);
  const walls=diningOutline(plan,q?[]:zj?[[2,4],[10,12]]:[[2,5],[11,14]]);
  const obstructions=[],site={hall,root,fine,obstructions};
  sites.push(site);
  const batch=()=>({pos:[],uv:[],colors:[],kinds:[],indices:[]});
  const mass=batch(),trim=batch(),glass=batch(),lamps=batch(),notices=batch(),close=batch();
  const alloy=17;
  const accent=q?[0x749751,0xd4a641,0xb28e61]:zj?[0x965387,0xe9b039,0x66a569,0xe77f3c]:[0xa95040,0xc29763,0x83966c];
  let ox,oz,tx,tz,L,porchScale=1;
  function frame(j){
   const [x,z]=walls[j].point,[X,Z]=walls[(j+1)%walls.length].point;
   L=Math.hypot(X-x,Z-z);tx=(X-x)/L;tz=(Z-z)/L;ox=(x+X)*.5;oz=(z+Z)*.5
  }
  function pt(u,y,f){u*=porchScale;return new V(ox+u*tx-f*tz,y,oz+u*tz+f*tx)}
  function face(b,a,p,r,s,tint,kind=0){
   const i=b.kinds.length;color.setHex(tint);
   for(const v of [a,p,r,s]){
    b.pos.push(v.x,v.y,v.z);b.colors.push(color.r,color.g,color.b);b.kinds.push(kind)
   }
   b.uv.push(0,0,1,0,1,1,0,1);b.indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  // y is the lower edge, f is the street-facing surface, in metres.
  function panel(b,u,y,f,w,h,tint,k=0){
   const l=u-w/2,r=u+w/2;
   face(b,pt(l,y,f),pt(r,y,f),pt(r,y+h,f),pt(l,y+h,f),tint,k)
  }
  function box(b,u,y,f,w,h,depth,tint,k=0){
   const l=u-w/2,r=u+w/2,z=f-depth,t=y+h;
   panel(b,u,y,f,w,h,tint,k);
   face(b,pt(l,y,z),pt(l,y,f),pt(l,t,f),pt(l,t,z),tint,k);
   face(b,pt(r,y,f),pt(r,y,z),pt(r,t,z),pt(r,t,f),tint,k);
   face(b,pt(l,t,f),pt(r,t,f),pt(r,t,z),pt(l,t,z),tint,k);
   face(b,pt(l,y,z),pt(r,y,z),pt(r,y,f),pt(l,y,f),b===lamps?tint:shade);
   if(z>.01||f<0||y>=H)face(b,pt(r,y,z),pt(l,y,z),pt(l,t,z),pt(r,t,z),tint,k)
  }
  function beam(u,y,z,Y,Z,w,tint,kind=0){
   const l=Math.hypot(Y-y,Z-z),dy=(Z-z)*.5*w/l,dz=-(Y-y)*.5*w/l;
   const end=(a,b)=>[pt(u-w*.5,a-dy,b-dz),pt(u+w*.5,a-dy,b-dz),
    pt(u+w*.5,a+dy,b+dz),pt(u-w*.5,a+dy,b+dz)];
   const a=end(y,z),b=end(Y,Z);
   for(let i=0;i<4;i++){const j=(i+1)%4;face(trim,a[i],a[j],b[j],b[i],tint,kind)}
  }
  // A continuous folded edge needs only its visible faces. Sections
  // follow the wall's tangent, with distance measured out from the wall.
  function edge(u,w,points){
   const a=u-w*.5,b=u+w*.5;
   for(let k=1;k<points.length;k++){
    const [y,z]=points[k-1],[Y,Z,tint,kind]=points[k];
    face(close,pt(a,y,z),pt(b,y,z),pt(b,Y,Z),pt(a,Y,Z),tint,kind)
   }
  }
  function stoneOpening(u,y,w,h){
   // The outer sandstone shoulder wraps toward a dark aluminium jamb.
   // Recess the glazing in the opening, leaving the vent sash clear.
   for(const s of [-1,1]){
    const x=u+s*w*.5;
    const jamb=(a,f,b,g,c,k=0)=>{
     const X=x+s*a,U=x+s*b;
     face(close,pt(X,y,f),pt(U,y,g),pt(U,y+h,g),pt(X,y+h,f),c,k)
    };
    jamb(.117,.003,.095,.168,0xb39d81);
    jamb(.095,.168,.052,.191,0xd2b997);
    jamb(.052,.191,.026,.093,s<0?0x846c53:0x9b815f);
    jamb(.026,.093,-.028,.138,0x5f6460,alloy);
    jamb(-.028,.138,-.032,.084,0x30322e)
   }
   const top=y+h;
   edge(u,w+.231,[[top+.122,.006],[top+.088,.181,0xdabf98],
    [top+.029,.181,0xb69d7b],[top+.009,.129,0x695642],[top+.005,.052,0x473a2f]]);
   edge(u,w+.046,[[top+.019,.126],[top-.042,.122,0x474c4a,alloy],
    [top-.042,.084,0x30312c]]);
   edge(u,w+.211,[[y+.046,.092],[y+.044,.157,0x5e615a,alloy],
    [y+.022,.261,0xb0aaa1,alloy],[y+.007,.274,0x8f918a,alloy],
    [y-.041,.274,0x96968f,alloy],[y-.044,.19,0x41433e]]);
   edge(u,w+.201,[[y-.084,.192],[y-.122,.046,0x796951],[y-.122,.006,0x594939]]);
   // The snap-on rail sits proud of the black rubber seal.
   box(close,u,y+.036,.156,.033,h-.086,.021,0x62655f,alloy);
   box(close,u,y+h*.68+.018,.151,w-.061,.021,.022,0x686a64,alloy)
  }
  function panes(u,y,f,w,h,n,m,tint,layer=mass){
   for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const c=panesTint[(i+3*j+Math.floor(i/3))%4];
    panel(layer,u+w*((i+.5)/n-.5),y+j*h/m,f,w/n-.034,h/m-.037,c,14)
   }
   for(let i=0;i<=n;i++)box(trim,u+w*(i/n-.5),y,f+.072,.061,h,.092,tint);
   for(let j=0;j<=m;j++)box(trim,u,y+j*h/m-.032,f+.058,w,.064,.081,tint)
  }
  // Window counters and paired stools, with the colour of each floor.
  function windowSeats(iBay,j,y,h){
   const width=L+.036,oak=0xcfa476;
   panel(trim,0,y-.124,-1.713,width,h+.252,0x554a3b);
   for(const s of [-1,1]){
    const x=s*L*.5;
    face(trim,pt(x,y-.105,.016),pt(x,y-.105,-1.76),pt(x,y+h+.107,-1.76),pt(x,y+h+.107,.016),0x958879)
   }
   box(trim,0,y+h-.098,-.052,width,.171,1.687,0xbdb8a6);
   box(trim,0,y+h-.33,-1.684,width,.231,.055,accent[j]);
   box(lamps,0,y+h-.191,-.814,L*.68,.042,.224,0xffedc2);
   box(trim,0,y-.089,-.031,width,.158,1.714,oak,16);
   for(const s of [-1,1]){
    const x=s*L*.262;
    // Curved backs rise above the counter, the seat and legs are hidden
    // below the sill. Each has a narrow coloured inset facing outwards.
    box(trim,x,y+.024,-.829,.496,.365,.114,oak,16);
    panel(trim,x,y+.152,-.82,.448,.188,accent[j]);
    box(trim,x,y+.371,-.815,.497,.048,.143,0xe1bb85)
   }
   if((iBay+3*j)%4===1){
    const drop=h*(.26+.08*((j+1)%3));
    panel(trim,0,y+h-drop,-.12,width-.076,drop,0xd9d5bd);
    box(trim,0,y+h-drop,-.086,width-.056,.057,.068,0x8f897e)
   }
  }
  function title(y,f,w,h,ink,border){
   const canvas=document.createElement('canvas');canvas.width=1324;canvas.height=444;
   // Narrow metal edges follow each brush stroke. They meet the back
   // support rails, so the inscription has depth in an oblique view.
   function relief(i,path,width){
    const depth=q?.093:zj?.111:.041;
    const point=(x,v,d)=>pt(w*((68+100*i+(q?.89:zj?.96:1)*(x-50)-(zj?.045:.083)*v)/331-.5),
      y+h*(.5-(6+(i===1?-1:1)-.036*(x-50)+v)/111),d);
    let x,v;
    function line(X,Y){
     const r=width*.5/Math.hypot(X-x,Y-v),dx=(Y-v)*r,dy=(x-X)*r;
     for(const s of [-1,1]){
      const a=x+s*dx,b=v+s*dy,c=X+s*dx,d=Y+s*dy;
      face(trim,point(a,b,f-.005),point(c,d,f-.005),point(c,d,f-depth),point(a,b,f-depth),
       q?s>0?0xba7f2d:0x885819:s>0?0xb7a896:0x8b7766)
     }
     x=X;v=Y
    }
    for(const [,op,raw] of path.matchAll(/([MLQ])([\d .]+)/g)){
     const [a,b,c,d]=raw.trim().split(/\s+/).map(Number);
     if(op==='M'){x=a;v=b}
     else if(op==='L')line(a,b);
     else{
      const X=x,Y=v;
      for(let k=1;k<=4;k++){
       const t=k/4,s=1-t;
       line(s*s*X+2*s*t*a+t*t*c,s*s*Y+2*s*t*b+t*t*d)
      }
     }
    }
   }
   diningLettering(canvas.getContext('2d'),name,ink,border,relief);
   const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
   const text=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshPhongMaterial({
    map:tex,emissiveMap:tex,emissive:0xffffff,emissiveIntensity:zj?.36:q?.52:.26,
    specular:q?0x987549:0x313131,shininess:39,alphaTest:.21
   }));
   text.name=name;text.position.copy(pt(0,y,f));text.rotation.y=Math.atan2(-tz,tx);fine.add(text)
  }
  // Secondary doors are modelled as closed openings. Their exact widths
  // and the positions of the service equipment are estimates.
  function serviceDoor(u,w){
   const metal=q?0x716253:0x788381;
   box(mass,u,.003,2.294,w+1.16,.132,2.33,0xaaa69c);
   box(mass,u,.122,.579,w+.25,.074,.59,light);
   box(mass,u,.178,.174,w,2.89,.196,steel);
   for(const s of [-1,1]){
    const x=u+s*w*.24;
    panel(mass,x,.231,.198,w*.46,2.217,metal);
    panel(mass,x,.948,.209,w*.395,1.361,panesTint[q?0:1],14);
    box(trim,u+s*.114,1.034,.313,.041,.661,.053,light,alloy);
    for(const y of [1.051,1.667])box(trim,u+s*.114,y,.311,.044,.045,.114,light,alloy);
    box(trim,u+s*(w*.5+.049),.177,.233,.107,2.934,.244,light,alloy);
    beam(u+s*w*.439,3.702,.042,3.242,1.58,.061,metal,alloy);
    if(q){
     box(close,x,.248,.217,w*.455,.186,.031,0x847968,alloy);
     box(close,x,.913,.222,w*.408,.054,.036,0x584a3c,alloy);
     box(close,x,2.31,.231,w*.408,.057,.036,metal,alloy);
     box(close,x+s*.277,2.372,.272,.372,.078,.097,0x6a6256,alloy);
     for(const y of [.547,2.159])box(close,u+s*w*.461,y,.242,.047,.137,.061,steel,alloy);
     for(const [y,f] of [[3.643,.238],[3.282,1.452]])
      box(close,u+s*w*.439,y,f,.118,.098,.238,0x6e736f,alloy);
     box(close,u+s*w*.439,3.557,.066,.139,.218,.078,steel,alloy)
    }
   }
   panel(mass,u,2.51,.193,w-.162,.467,panesTint[2],14);
   for(let j=-1;j<=1;j++)box(trim,u+w*.236*j,2.51,.233,.059,.469,.066,metal);
   box(mass,u,3.098,1.918,w+.925,.159,1.958,metal);
   box(trim,u,3.158,1.933,w+.94,.077,.069,light,alloy);
   if(q){
    edge(u,w+.938,[[3.267,1.797],[3.261,1.952,0xb0a99c,alloy],
     [3.235,1.952,0x77756e,alloy],[3.231,1.916,0x393932]]);
    box(close,u,3.064,1.893,w+.917,.047,.131,0x393b36);
    box(close,u,2.994,.342,w+.226,.102,.294,metal,alloy);
    box(close,u,.187,.301,w,.029,.144,0x7c7467,alloy)
   }
   for(let j=-2;j<=2;j++)box(trim,u+w*.196*j,3.034,1.821,.078,.078,1.768,light);
   box(lamps,u,3.012,1.251,w*.76,.033,.107,0xffe7c3);
   box(trim,u,.131,1.894,w+.31,.019,.42,0x645f55);
   for(let j=-6;j<=6;j++)box(trim,u+w*j/13,.15,1.889,.036,.013,.402,0x998f7d);
   for(const s of [-1,1]){
    const x=u+s*(w*.5+.266);
    box(trim,x,1.735,.188,.209,.541,.199,metal);
    panel(lamps,x,1.824,.194,.157,.358,0xffde9f);
    box(trim,x,2.229,.214,.241,.077,.257,steel)
   }
  }
  // Visible through the side and front glazing. Keep the tables behind
  // the sill, with the window shades at separate depths from the lights.
  function diningRoom(u,y,w,h,bays,j){
   const spacing=w/bays,wood=q?0xb8845a:0xd5a274;
   box(mass,u,y-.08,-.071,w+.06,.196,3.24,0xafa393);
   box(mass,u,y+h-.106,.015,w+.06,.151,3.339,0xd9d6c4);
   box(mass,u,y,-3.135,w+.032,h,.112,0x625d52);
   for(const s of [-1,1])box(mass,u+s*w/2,y,.035,.094,h,3.3,0x817868);
   box(trim,u,y+.376,-3.116,w,.823,.108,accent[j]);
   for(let n=0;n<bays;n++){
    const x=u+(n+.5-bays/2)*spacing,drop=[.51,.294,1.18,.27,.88,.353,.26][(n+3*j)%7];
    if(n%3!==1){
     panel(trim,x,y+h-drop,-.178,spacing-.029,drop,0xd6cdb4);
     box(trim,x,y+h-drop,-.154,spacing-.027,.042,.056,0x807b6d)
    }
    box(trim,x,y+.891,-.816,spacing*.661,.107,.865,wood,16);
    box(trim,x,y+.107,-1.166,.124,.79,.135,steel);
    for(const s of [-1,1]){
     const c=x+s*spacing*.329;
     box(trim,c,y+.53,-1.042,.48,.087,.403,wood,16);
     box(trim,c,y+.548,-1.382,.482,.606,.089,accent[j]);
     box(trim,c,y+.11,-1.208,.102,.478,.145,steel)
    }
    box(trim,x,y+h-.427,-1.685,.033,.366,.044,steel);
    box(trim,x,y+h-.498,-1.537,.472,.125,.368,wood);
    box(lamps,x,y+h-.543,-1.561,.431,.066,.333,0xffe4af)
   }
  }
  for(let a=0;a<walls.length;a++){
   frame(a);
   const {i,curve,k:bay}=walls[a],back=i===(q?5:zj?7:8);
   // The dormitory dining halls have pale wings, with terracotta
   // confined to the piers and a handful of returns at the main stairs.
   const pier=!q&&(zj?[1,5,9,13]:[1,6,10,15]).includes(i);
   const body=pier?brick:q?0xddc49f:zj?0xe0d6c5:0xdecdb6;
   const arcSeat=curve&&(i===2||i===(zj?12:14)||!zj&&(i===3||i===13));
   const serviceWing=back||q&&(i===7||i===8||i===10||i===12);
   if(zj&&!i){
    // Leave a real entrance recess and a second opening for the atrium.
    // These openings are sealed at the back, floor, ceiling and returns.
    const side=(L-11.37)*.5;
    panel(mass,0,3.612,0,L,.654,body);
    panel(mass,0,15.441,0,L,H-15.441,body);
    for(const s of [-1,1]){
     panel(mass,s*(5.685+side*.5),4.216,0,side,11.256,body);
     panel(mass,s*(L/2-.46),0,0,.92,3.65,body)
    }
   }else if(!i){
    const side=(L-(q?15.66:15.025))*.5;
    for(const s of [-1,1])panel(mass,s*(L-side)*.5,0,0,side,3.622,body);
    if(q){
     panel(mass,0,3.602,0,L,2.171,body);
     panel(mass,0,11.448,0,L,H-11.448,body);
     for(const [l,r] of [[-L/2,-2.493],[11.207,L/2]])panel(mass,(l+r)/2,5.746,0,r-l,5.718,body)
    }else{
     panel(mass,0,3.602,0,L,.823,body);
     panel(mass,0,11.922,0,L,H-11.922,body);
     for(const s of [-1,1])panel(mass,s*(L/2+6.79)/2,4.408,0,L/2-6.79,7.545,body)
    }
   }else if(q&&i===2){
    panel(mass,0,0,0,L,8.448,body);
    panel(mass,0,H-.421,0,L,.452,body);
    const w=L/8;
    for(let n=0;n<8;n++){
     const x=(n-3.5)*w;
     diningRoom(x,8.405,w,3.607,3,2);
     panes(x,8.437,.106,w-.28,3.546,5,2,0x5e5347,glass);
     for(const s of [-1,1])box(mass,x+s*(w/2-.096),8.294,.384,.193,3.811,.45,0xb48455,5);
     for(let p=-3;p<=3;p++){
      const count=(n+p)%3===0?3:1;
      for(let r=0;r<count;r++)box(trim,x+p*1.006+r*.147,8.311,.524,.054,3.793,.301,0x795a3f,alloy)
     }
     box(mass,x,8.272,.64,w+.017,.156,.723,0x856a4f);
     box(mass,x,11.956,.697,w+.013,.147,.72,0x674e40)
    }
    // Set the continuous lower flashing back behind the fins. Shade the
    // underside at the wall and fold the exposed leading edge downward.
    edge(0,L,[[8.396,.627],[8.382,.707,0xb48b5a,alloy],
     [8.302,.707,0x8b6b4b,alloy],[8.267,.66,0x534537],
     [8.262,.461,0x77624c],[8.259,.227,0x5f4e3a],[8.251,.003,0x413629]]);
    edge(0,L,[[12.096,.682],[12.108,.729,0xbe9c76,alloy],
     [12.058,.729,0x927650,alloy],[12.036,.686,0x4e4131]])
   }else if(arcSeat){
    for(let j=0;j<floors;j++){
     panel(mass,0,j*H/floors,0,L,.894,body);
     panel(mass,0,(j+1)*H/floors-.719,0,L,.722,body)
    }
   }else panel(mass,0,0,0,L,H,body,pier?5:0);
   if(i)box(mass,0,.018,.085,L,.483,.098,0x70675b);
   box(mass,0,H-.31,.218,L+.081,.35,.311,cream);
   box(mass,0,H-.024,.072,L+.071,.324,.32,q?stone:light);
   box(mass,0,H+.284,.122,L+.1,.066,.42,0x928d82);
   if(!i)continue;
   const n=curve?1:Math.max(1,Math.round(L/(q?3.83:3.36))),pitch=L/n,storey=H/floors;
   if(q){
    // Return the stone cap at each service door, without covering the
    // threshold or the lower hinges. The darker foot is set in 2 cm.
    const gap=Math.min(2.91,pitch-.43)*.5+.117,x=(Math.floor(n/2)+.5)*pitch-L/2;
    const ranges=back||i===2?[[-L/2,x-gap],[x+gap,L/2]]:[[-L/2,L/2]];
    for(const [a,b] of ranges){
     edge((a+b)*.5,b-a,[[.557,.003],[.528,.137,0x99866b],[.512,.145,0xb49c7d],
      [.481,.145,0x72614f],[.474,.081,0x413731]]);
     edge((a+b)*.5,b-a,[[.164,.087],[.124,.117,0x63594a],[.034,.117,0x4b4339]])
    }
   }
   if(curve){
    obstructions.push({ox,oz,tx,tz,half:L*.5+.21});
    // A continuous band around each arc, with narrower metal grooves
    // between the wider pale verticals, as seen from the pavement.
    box(mass,-L*.5,.109,.226,bay%2?.152:.284,H-.355,.262,cream);
    for(let j=1;j<floors;j++){
     box(mass,0,storey*j-.572,.086,L+.043,1.204,.113,cream);
     box(trim,0,storey*j-.128,.208,L+.046,.053,.181,0x786e62)
    }
   }
   if(back){
    box(mass,0,3.568,.373,L,.137,.397,q?brass:0x9b9387);
    box(trim,0,3.516,.308,L,.054,.332,0x655f56);
    for(let k=1;k<n;k+=3)box(trim,k*pitch-L*.5,.394,.214,.169,3.204,.229,q?stone:cream);
    for(const sign of [-1,1]){
     const x=sign*pitch*(Math.floor(n/2)-.45);
     box(mass,x,.303,.349,.521,H-.267,.361,q?stone:brick,q?0:5);
     box(trim,x,.382,.438,.093,H-.502,.136,steel);
     for(let j=0;j<floors;j++)box(trim,x,j*storey+.62,.454,.136,.082,.164,light)
    }
   }
   if(serviceWing&&n>4){
    // A vertical rainwater drop runs in the masonry between window bays.
    const drains=n>12?[-5.5,5.5]:[-1,1];
    for(const r of drains){
     const x=pitch*(n%2?r:r+.5);
     box(mass,x,.131,.272,.094,H-.204,.211,0x867f70);
     box(trim,x,.073,.347,.13,.497,.307,0x605b52);
     for(let k=0;k<floors;k++)box(trim,x,.775+k*storey,.302,.136,.067,.326,0xa8a69a)
    }
   }
   for(let j=0;j<floors;j++){
    if(q&&i===2&&j===2)continue;
    const base=storey*j;
    if(j){
     box(mass,0,base-.21,.158,L+.046,.232,.169,q?brass:light);
     if(q)edge(0,L,[[base+.046,.004],[base+.029,.187,0xbb9d77,alloy],
      [base+.003,.187,0x957654,alloy],[base-.005,.146,0x67533f]]);
     if(!q&&!curve)panel(trim,0,base+.104,.029,L,.047,0x887a69)
    }
    if(!q&&!pier&&!back&&!arcSeat)panel(mass,0,base+.66,.027,L-.132,storey*.69,0x575c58);
    for(let k=0;k<n;k++){
     const u=(k+.5)*pitch-L/2,w=pitch*(back?.655:q?.72:pier?.54:.898);
     const centre=Math.floor(n/2);
     if(j===0&&(back&&k===centre||q&&i===2&&k===centre)){
      serviceDoor(u,Math.min(2.91,pitch-.43));continue
     }
     const vent=back&&n>8&&(k===centre-3||k===centre+3);
     const h=storey*(vent?.375:back?.503:.623),y=base+(vent?1.448:back?1.086:.822);
     if(arcSeat){
      windowSeats(a,j,y,h);
      for(const s of [-1,1])box(mass,u+s*(w*.5+.036),y-.051,.117,.13,h+.124,.197,steel)
     }else panel(mass,u,y-.046,.042,w+.123,h+.102,steel);
     if(vent){
      for(let l=0;l<9;l++)box(trim,u,y+h*(l+.5)/9,.157,w,.064,.163,light);
      continue
     }
     if(serviceWing){
      const pattern=(i*11+k*13+j*7)%11;
      if(pattern<6){
       const d=h*(.138+.102*pattern);
       panel(trim,u,y+h-d,.057,w-.048,d,pattern===4?0xafa892:0xd5cfc2);
       box(trim,u,y+h-d,.068,w-.034,.043,.021,0x857c69)
      }
      box(mass,u,y+h,.254,w+.215,.083,.292,q?0xa38c6b:0xa3a69d);
      if(pattern===7||pattern===9){
       const l=u+.046,r=u+w*.5-.044,top=y+h-.051,bot=y+h*.68+.023;
       face(trim,pt(l,bot,.346),pt(r,bot,.346),pt(r,top,.145),pt(l,top,.145),0x648484,14);
       box(trim,(l+r)/2,bot,.373,r-l,.054,.063,0x848983);
       for(const x of [l,r])beam(x,bot,.346,top,.145,.047,0x898c85)
      }
     }
     panel(arcSeat||serviceWing?glass:mass,u,y,.087,w,h,panesTint[(i+j*3+k)%4],14);
     if(q&&!serviceWing)stoneOpening(u,y,w,h);
     box(trim,u,y-.087,.212,w+.217,.098,.224,light);
     box(trim,u,y+h*.68,.139,w,.05,.085,steel);
     box(trim,u,y,.144,.057,h,.079,steel);
     if(curve){
      for(const s of [-1,1])box(trim,u+s*w*.247,y,.126,.042,h,.066,0x717b78)
     }else if(!q&&!pier&&!back&&k%3===0)box(mass,u-w/2-.102,base+.027,.24,.31,storey-.249,.248,cream);
     if(q&&i===2&&j>0&&k%4===1){
      for(let f=-2;f<=2;f++)box(trim,u+f*w*.217,y-.062,.409,.078,h+.124,.364,0x81634e,alloy)
     }
    }
   }
  }
  const outline=walls.map(({point:[x,z]})=>new T.Vector2(x,z)),base=mass.kinds.length;
  color.setHex(0x776f64);
  for(const {point:[x,z]} of walls){
   mass.pos.push(x,H,z);mass.kinds.push(0);mass.uv.push(0,0);
   mass.colors.push(color.r,color.g,color.b)
  }
  for(const [a,b,c] of T.ShapeUtils.triangulateShape(outline,[]))mass.indices.push(base+a,base+c,base+b);
  if(q){
   // Qingfen's west gallery is lower than the central dining room.
   // Profile based on the published faculty dining room section. The
   // lengths and elevations are fitted to the existing campus footprint.
   frame(2);
   const westRoof=[[.46,.018],[.46,.42],[-8.03,2.271],[-8.03,3.408],
    [-8.39,3.597],[-16.81,3.597],[-17.218,3.408],[-17.218,.04]];
   const start=-L/2+1.27,end=L/2-13.927;
   const roofPoint=(u,i)=>pt(u,H+westRoof[i][1],westRoof[i][0]);
   for(let i=0;i<westRoof.length-1;i++){
    const c=i===2?0x728080:i===0?0x80654d:0x83837c;
    face(mass,roofPoint(start,i),roofPoint(end,i),roofPoint(end,i+1),roofPoint(start,i+1),c,i===2?14:0)
   }
   const section=westRoof.map(([z,y])=>new T.Vector2(z,y));
   const ends=T.ShapeUtils.triangulateShape(section,[]);
   for(const u of [start,end])for(const [a,b,c] of ends){
    const n=mass.kinds.length;color.setHex(0xcdb692);
    for(const idx of [a,b,c]){
     const v=roofPoint(u,idx);mass.pos.push(v.x,v.y,v.z);mass.colors.push(color.r,color.g,color.b);
     mass.uv.push(0,0);mass.kinds.push(0)
    }
    mass.indices.push(n,n+1,n+2)
   }
   const w=end-start,x=(start+end)/2;
   for(const u of [start,end]){
    box(mass,u,H+.852,-9.65,.217,1.839,6.112,0x86837a);
    for(let k=0;k<8;k++)box(trim,u,H+.989+k*.212,-9.706,.261,.075,6.006,0xbab7ab)
   }
   for(let k=0;k<=22;k++)box(mass,start+w*k/22,H+.016,-17.142,.072,3.339,.167,0x948c7f);
   box(mass,x,H+3.316,-17.072,w+.169,.11,.297,0xb7b5ae);
   for(const y of [2.273,3.347])box(mass,x,H+y,-7.892,w+.113,.094,.272,cream);
   for(let i=0;i<=48;i++){
    const u=start+i*w/48;
    box(trim,u,H+2.292,-7.94,.069,1.058,.122,cream);
    beam(u,H+.425,.421,H+2.281,-8.027,.036,0x5f615e);
    box(trim,u,H+3.595,-8.418,.034,.028,8.346,0x656660)
   }
   for(let i=0;i<3;i++)box(trim,x,H+2.541+i*.273,-7.934,w,.045,.132,light)
  }
  // Low roof equipment is kept within the service wing. Back faces
  // remain closed even from above or from the rear of the building.
  frame(walls.findIndex(({i})=>i===(q?5:zj?7:8)));
  for(const u of (q?[0]:[-17,17])){
   box(mass,u,H-.033,-3.7,8.38,.263,5.86,0x5d5a52);
   box(mass,u,H+.205,-3.938,7.942,1.472,5.414,q?stone:0xbebcb3);
   box(mass,u,H+1.642,-3.829,8.182,.131,5.617,0x787975);
   for(const sign of [-1,1]){
    const x=u+sign*1.733;
    panel(mass,x,H+.415,-3.92,2.644,1.028,steel);
    for(let j=0;j<6;j++)box(trim,x,H+.461+.163*j,-3.826,2.65,.06,.124,0xacaeab);
    box(mass,x,H-.021,-9.313,1.165,.833,2.588,0x9a9c96);
    box(mass,x,H-.01,-11.146,1.29,1.193,1.328,0x757874);
    box(mass,x,H+1.153,-11.018,1.532,.128,1.57,light)
   }
  }
  frame(0);
  const {span,curb,slope,verge}=hall,canopy=q?4.42:zj?3.83:4.04;
  // Stone threshold, four glazed door pairs and a sheltered approach.
  const half=span*.5+.32;
  box(mass,0,.007,5.8,span+.64,.126,5.826,0xb9b4a7);
  box(mass,0,.126,1.23,span,.066,1.25,0xc9bfad);
  // Tile the forecourt to the existing sidewalk without covering the road.
  function approach(v,edge){
   const u=v*(edge?5.6:half);
   return pt(u,.133,edge?curb+slope*u+.055:5.8)
  }
  for(const [l,r,tint,k] of [[-1,-.95,0x8c8375,0],[-.95,.95,0xc4bcac,2],[.95,1,0x8c8375,0]]){
   face(mass,approach(l,0),approach(l,1),approach(r,1),approach(r,0),tint,k)
  }
  for(const s of [-1,1]){
   const a=approach(s,0),b=approach(s,1);
   face(mass,a,b,pt(s*5.6,.001,curb+s*slope*5.6+.055),pt(s*half,.001,5.8),0xa09a8d)
  }
  // The two dormitory approaches cross a planted strip on the other
  // side of the lane. Follow the measured oblique curbs at both ends.
  if(verge){
   const [start,end,tilt]=verge;
   const p=(u,far,y=.131)=>pt(u,y,far?end+tilt*u+.041:start+slope*u-.041);
   for(const [l,r,kerb] of [[-1.825,-1.657,true],[-1.657,1.657,false],[1.657,1.825,true]]){
    face(mass,p(l,0),p(l,1),p(r,1),p(r,0),kerb?0x8a8274:0xbab3a7,kerb?0:2)
   }
   for(const s of [-1.825,1.825])face(mass,p(s,0),p(s,1),p(s,1,.002),p(s,0,.002),0x8a8274)
  }
  // Fit the steel door sets to the measured opening of each porch.
  function vestibule(){
   porchScale=q?.956:zj?1:.915;
   const silver=q?0x897969:0xc1c6c2,dark=0x52625f,wood=q?0x965f35:0xbd8552,plum=q?0xb59872:zj?0x8e3879:0x913935;
   // A shallow, closed vestibule with glass on both sides, rather than
   // an opaque rectangle painted onto the front wall. No walkable area
   // or destination moves when the exterior model changes.
   box(mass,0,.019,.347,16.93,.175,4.739,0xa69c84);
   box(mass,0,.109,-4.123,16.82,3.628,.239,0x605c53);
   box(mass,0,3.597,.08,16.9,.201,4.438,0xe5ddca);
   for(const s of [-1,1]){
    box(mass,s*8.323,.132,.462,.214,3.531,4.792,0x969d90);
    // Warm timber screens are set behind the side lights, not on the doors.
    for(let j=0;j<13;j++)box(trim,s*(5.136+j*.229),.19,-1.211,.094,3.441,.144,wood,16);
    box(trim,s*6.47,.193,-1.169,3.082,.199,.323,wood,16);
    box(trim,s*6.47,3.425,-1.135,3.082,.166,.392,wood,16);
    panes(s*6.483,.202,.281,3.492,3.409,3,2,silver,glass);
    box(mass,s*4.777,.162,.519,.189,3.46,.588,silver);
    // The fixed leaves have stainless kick plates. The clear door
    // pairs sit farther forward, with separate bars on the inside.
    for(const x of [4.62,8.152])box(trim,s*x,.173,.389,.073,3.433,.162,dark);
    for(let j=0;j<3;j++){
     const u=s*(5.32+j*1.161);
     box(trim,u,.194,.32,1.12,.198,.102,0x8c9492);
     box(trim,u,1.144,.305,1.121,.082,.037,plum)
    }
   }
   for(let j=-4;j<=4;j++){
    const x=1.161*j;
    box(trim,x,.175,-2.703,.099,2.899,.13,0xb6aaa0);
    box(trim,x,.178,.583,.083,2.725,.145,silver);
    for(const y of [.397,2.52])box(trim,x,y,.626,.099,.136,.094,0x858d8e);
    if(j===4)continue;
    const u=x+.5805;
    panel(trim,u,.241,-2.78,1.089,2.462,0x374946,14);
    panel(trim,u,1.214,-2.688,1.048,.094,plum);
    panel(glass,u,.267,.516,1.125,2.431,0x649591,14);
    box(trim,u,.182,.562,1.103,.193,.098,0x9a9c93);
    box(trim,u,2.657,.566,1.12,.112,.128,silver);
    box(trim,u,1.208,.541,1.085,.091,.035,plum);
    for(const s of [-1,1])box(trim,u+s*.288,1.246,.545,.292,.014,.019,0xf4dfd5);
    // Some leaves have pale strip curtains behind the glass, with a
    // slight fold and a clear central pair so the second doors are visible.
    if(zj?(j===-4||j===-2||j===2||j===3):q?(j===-4||j===3):(j===-3||j===2)){
     for(let k=0;k<9;k++){
      const a=u-.526+k*.117,f=.128+.031*(k%2);
      const side=pt(a,.333,f),end=pt(a+.116,.333,f+.031*(k%2?-1:1));
      face(trim,side,end,pt(a+.116,2.674,f),pt(a,2.674,f),k%2?0xaab9b1:0xc4c8bb)
     }
    }
   }
   for(const n of [-3,-1,1,3])for(const s of [-1,1]){
    const x=n*1.161+s*.143;
    for(const f of [.682,.439]){
     box(trim,x,.846,f,.052,1.023,.051,silver,alloy);
     box(trim,x-.012,.865,f+.004,.009,.981,.006,0xf3e8cf)
    }
    for(const y of [.932,1.741])box(trim,x,y,.688,.055,.057,.285,0x9fa5a0,alloy);
    box(trim,x,2.506,.616,.089,.134,.186,steel);
    box(trim,x+s*.165,2.601,.598,.374,.052,.112,light)
   }
   box(trim,0,2.766,-2.664,9.655,.302,.219,accent[0]);
   box(trim,0,3.024,-2.645,9.706,.071,.255,light);
   box(mass,0,2.751,.593,9.53,.172,.292,silver);
   panes(0,2.933,.447,9.348,.668,8,1,light,glass);
   for(let j=-4;j<=4;j++){
    box(lamps,j*1.762,3.496,-.15,.104,.061,3.657,0xffebbf);
    box(trim,j*1.762,3.544,-.124,.15,.077,3.711,0x8d8e86)
   }
   // Side notice stands and a slim steel mat are outside the central aisle.
   for(const s of [-1,1]){
    const x=s*(zj?5.322:q?5.86:6.174);
    box(trim,x,.195,1.177,.718,.056,.441,0x777774);
    box(trim,x,.243,1.008,.079,.911,.082,silver);
    box(trim,x,.963,1.071,.766,1.065,.114,steel);
    panel(notices,x,1.006,1.084,.693,.982,0xffffff);
    const left=s===1?.501:.001,right=left+.498;
    notices.uv.splice(-8,8,left,.001,right,.001,right,.999,left,.999);
    columns.push(pt(x,0,.977))
   }
   box(trim,0,.131,2.623,8.49,.018,1.39,0x494943);
   for(let j=0;j<16;j++)box(trim,0,.149,1.277+j*.086,8.473,.009,.022,0x6b6c67);
   porchScale=1
  }
  vestibule();
  function roundPost(u,f,y,h,r,R,tint,n=12){
   const p=(t,v,z)=>pt(u+z*Math.cos(t),v,f+z*Math.sin(t));
   for(let j=0;j<n;j++){
    const a=j*2*Math.PI/n,b=(j+1)*2*Math.PI/n;
    face(trim,p(a,y,r),p(a,y+h,R),p(b,y+h,R),p(b,y,r),tint);
    face(trim,p(b,y+h,R),p((a+b)/2,y+h,R),p(a,y+h,R),pt(u,y+h,f),tint)
   }
  }
  function planter(u,f){
   roundPost(u,f,.131,.095,.271,.287,0x322f2b,20);
   roundPost(u,f,.219,.486,.266,.402,0x50423a,20);
   roundPost(u,f,.689,.079,.431,.423,0x36332e,20);
   roundPost(u,f,.761,.016,.367,.37,0x422f23,20);
   for(let k=0;k<54;k++){
    const a=k*2.39996,dx=Math.cos(a),dz=Math.sin(a),t=k/54;
    const radius=.441*Math.sqrt(t),v=1.556-.426*t+.166*Math.sin(a*2.6);
    const p=(height,r,w)=>pt(u+dx*r-dz*w,height,f+dz*r+dx*w);
    const c=[0x41662a,0x718a42,0x536f33,0x355b2d,0x819756][k%5];
    face(trim,p(.749,radius*.51,0),p(v-.187,radius,-.093),
      p(v,radius+.076,0),p(v-.161,radius,.079),c)
   }
   columns.push(pt(u,0,f))
  }
  for(const s of [-1,1]){
   const x=s*(span/2-.59),f=3.09;
   box(mass,x,.101,f+.193,.402,canopy,.396,q?0x665548:0xb7b9b3);
   box(trim,x,.103,f+.251,.514,.523,.52,0x756c5e);
   columns.push(pt(x,0,f));
   for(const side of [-1,1])box(trim,x+side*.162,.626,f+.218,.023,canopy-.63,.05,light)
  }
  box(mass,0,canopy-.195,3.86,span+.46,.237,3.88,steel);
  for(let j=-5;j<=5;j++){
   box(trim,j*1.35,canopy-.249,3.764,.075,.086,3.43,q?brass:light);
   if(!q)box(lamps,j*1.35,canopy-.263,3.562,.044,.029,2.845,0xfff4df);
   else box(lamps,j*1.35,canopy-.264,2.83,.156,.025,.295,0xffe4ac)
  }
  if(q){
   // Qingfen: a stepped sandstone fascia, a recessed ribbon window on
   // the left and deep vertical sun screens across the right-hand bay.
   const side=L/2;
   for(const s of [-1,1]){
    // Two bronze jambs with recessed light slots and an illuminated
    // underside frame the sandstone canopy.
    box(mass,s*7.829,.129,3.167,.486,4.119,2.991,0x755844);
    box(trim,s*7.829,.137,3.304,.435,.41,.148,0x594938);
    box(lamps,s*7.811,.637,3.297,.033,3.387,.094,0xffdf9f);
    box(trim,s*7.829,4.037,3.349,.531,.189,3.243,0x705d48);
    const p=pt(s*7.829,0,1.715);
    obstructions.push({ox:p.x,oz:p.z,tx:-tz,tz:tx,half:1.697,width:.482});
    for(let k=0;k<3;k++)box(trim,s*(4.935+.109*k),.133,5.799,.045,.007,4.581,0x7b6956)
   }
   box(mass,0,canopy-.04,3.956,span+2.19,1.256,3.99,0xe9d2af);
   box(trim,0,canopy+1.193,4.018,span+2.341,.1,4.05,brass,alloy);
   edge(0,span+2.198,[[canopy-.049,3.952],[canopy-.057,4.01,0x937751,alloy],
    [canopy-.112,4.01,0x745d45,alloy],[canopy-.153,3.943,0x4c4032],
    [canopy-.153,3.755,0x68543e]]);
   box(trim,0,canopy-.149,3.969,span+2.211,.106,.163,0x62513f);
   for(let j=-8;j<=8;j++)if(Math.abs(j)>2)panel(trim,j*1.11,canopy,3.972,.014,1.181,0x9e8b6c);
   title(canopy+.568,4.042,4.51,1.24,'#f2b736','#89491e');
   for(let i=-6;i<=6;i++)box(lamps,i*1.18,4.176,3.574,.586,.031,.096,0xffedc9);
   for(const s of [-1,1]){
    const w=side-8.46,x=s*(8.37+w/2);
    panes(x,.74,.121,w-.36,3.1,4,2,steel);
    box(mass,s*8.029,.155,1.246,.733,4.126,1.272,0x746353)
   }
   for(const [l,r] of [[-side,-2.506],[11.215,side]]){
    for(let i=1;i<10;i++)panel(trim,(l+r)/2,3.924+i*.809,.032,r-l,.022,0x9a8c78);
    for(let i=-9;i<=9;i++)if(i*1.706>l&&i*1.706<r)panel(trim,i*1.706,4.094,.037,.019,7.915,0x9a8c78)
   }
   box(mass,-9.522,8.019,.17,13.51,1.327,.194,0x40392c);
   panes(-9.522,8.146,.192,13.31,1.024,8,1,0x756656);
   box(mass,-9.522,9.321,.653,13.566,.134,.671,stone);
   diningRoom(4.358,5.723,13.756,2.627,5,1);
   diningRoom(4.358,8.345,13.756,3.145,5,2);
   panes(4.358,5.765,.247,13.718,5.718,12,4,0x63574b,glass);
   box(mass,4.358,5.726,.313,13.916,.103,.449,0x725b46);
   box(trim,4.358,8.279,.398,13.811,.136,.751,0x775d49);
   box(mass,4.358,11.466,.891,14.146,.184,.904,cream);
   for(let j=-6;j<=6;j++)box(trim,4.358+j*1.143,5.73,.792,.119,5.75,.573,0x735644);
   for(let j=0;j<5;j++)box(trim,-9.755+j*.476,5.664,.476,.085,2.281,.477,brass)
  }else if(zj){
   // Zijing: terracotta piers frame wide jade-grey glazing. The vermilion
   // metal lettering is carried by rails on the canopy, clear of the glass.
   box(mass,0,canopy,3.956,span+.65,.409,3.981,0xe6e5db);
   box(trim,0,canopy+.398,4.008,span+.722,.074,4.022,0xa4abaa);
   for(let j=-7;j<=7;j++)panel(trim,j*1.084,canopy+.008,3.968,.015,.358,0x817f78);
   // Atrium glazing, three recessed floor edges, timber and blinds.
   // A reflected sky moves over the interior as the viewer changes angle.
   panes(0,4.259,.089,11.368,11.215,8,9,0x8c9895,glass);
   box(mass,0,4.171,-3.37,11.619,11.468,.186,0x636b5f);
   box(mass,0,15.439,.093,11.58,.234,3.636,0xd3d1c6);
   for(const s of [-1,1])box(mass,s*5.756,4.172,.053,.173,11.463,3.61,0x777971);
   for(let j=0;j<3;j++){
    const y=4.242+j*3.74;
    box(mass,0,y,-.256,11.527,.252,3.283,0xb7b8ac);
    box(trim,0,y+.297,-3.292,11.45,.562,.114,accent[j+1]);
    for(let k=-3;k<=3;k++){
     const x=k*1.469;
     box(lamps,x,y+3.539,-.372,.065,.055,2.832,0xffebc8);
     box(trim,x,y+3.582,-.344,.107,.167,2.918,steel)
    }
    for(let i=-4;i<4;i++){
     const x=(i+.5)*1.421,drop=[.31,1.144,1.61,.529,.176,2.116,1.038,.421][(i+4+j*3)%8];
     panel(trim,x,y+3.731-drop,-.186,1.389,drop,0xd0cbb4);
     box(trim,x,y+3.693-drop,-.145,1.39,.05,.082,0x8a8c83);
     if(i< -2||i>1)for(let k=0;k<4;k++)box(trim,x-.49+k*.333,y+.249,-2.496,.061,3.461,.162,0xa37c54,16);
     else{
      box(trim,x,y+.804,-2.096,1.421,.079,.818,0xc79666,16);
      for(const s of [-1,1]){
       box(trim,x+s*.36,y+.246,-2.656,.141,.543,.106,steel);
       box(trim,x+s*.36,y+.322,-1.776,.394,.681,.102,accent[j+1]);
       box(trim,x+s*.36,y+.945,-1.759,.401,.082,.119,0xd5a679,16)
      }
     }
    }
   }
   for(const s of [-1,1]){
    box(mass,s*6.513,4.223,.64,1.561,12.432,.678,brick,5);
    box(mass,s*6.513,16.64,.715,1.679,.212,.82,cream);
    panes(s*8.231,4.38,.129,1.793,10.971,2,9,steel);
    box(trim,s*5.693,4.314,.36,.129,11.413,.319,light);
    for(const y of [7.768,11.699,15.357])box(trim,s*8.237,y,.274,1.834,.191,.312,stone);
    // Paired projecting steel fins and their shallow brackets.
    for(const u of [3.447,3.798]){
     box(mass,s*u,4.235,.813,.179,11.56,.562,0xc1c4c1);
     for(let j=1;j<9;j++)box(trim,s*u,4.214+j*1.246,.733,.107,.079,.668,steel)
    }
    for(let j=1;j<=3;j++)box(trim,s*6.528,4.32+j*2.794,.685,1.652,.109,.137,0x633d2c);
    box(trim,s*4.988,4.253,1.518,.123,11.378,.124,light);
    for(let j=0;j<5;j++)beam(s*4.988,4.504+j*2.471,1.473,4.935+j*2.471,.149,.092,light);
    for(const u of [5.456,7.125]){
     beam(s*u,4.311,3.596,8.513,.661,.054,0xa9afae);
     box(trim,s*u,4.211,3.682,.214,.178,.22,0x7b817d);
     box(trim,s*u,8.379,.738,.192,.265,.655,0x989f98);
     beam(s*u,4.424,3.525,4.865,3.209,.09,0x7b817d)
    }
    box(trim,s*3.626,5.357,1.121,.884,.137,1.076,light);
    box(trim,s*3.626,5.246,1.318,.337,.223,.449,0x525959);
    panel(trim,s*3.626,5.278,1.326,.27,.157,0xe5d9b9)
   }
   for(const y of [4.869,5.859])box(trim,0,y,3.164,6.348,.068,.079,0xc2c3bc);
   for(let j=-2;j<=2;j++){
    box(trim,j*1.458,4.269,3.142,.073,1.667,.078,0xb7bbb5);
    beam(j*1.458,4.3,2.451,5.76,3.104,.054,light)
   }
   title(5.503,3.245,7.524,2.136,'#df301b','#fff6da');
   for(const y of [15.47,16.12])box(mass,0,y,2.218,16.933,.176,.236,0x616666);
   for(let i=-10;i<=10;i++){
    box(mass,i*.814,16.122,2.232,.112,.18,2.581,0x676b6b);
    beam(i*.814,15.484,2.124,16.159,.192,.107,light)
   }
  }else{
   // Taoli: a shallow violet oval on fine vertical glazing bars.
   box(mass,0,canopy,3.922,span+1.094,.313,3.984,cream);
   diningRoom(0,4.361,13.627,3.816,5,1);
   diningRoom(0,8.164,13.627,3.817,5,2);
   panes(0,4.412,.163,13.61,7.521,12,6,0x8e9895,glass);
   for(const s of [-1,1]){
    planter(s*6.614,2.177);
    // Low queue rails are at the edges, leaving all four pairs of doors clear.
    for(const x of [5.338,6.887]){
     roundPost(s*x,4.244,.131,.079,.192,.189,0x757778);
     roundPost(s*x,4.244,.206,.923,.052,.049,light);
     roundPost(s*x,4.244,1.127,.076,.078,.075,0x969f9c);
     columns.push(pt(s*x,0,4.244))
    }
    for(const y of [.445,.982])box(trim,s*6.113,y,4.267,1.543,.037,.055,0xb1b6b0);
    const p=pt(s*6.113,0,4.245);
    obstructions.push({ox:p.x,oz:p.z,tx,tz,half:.943,width:.25});
    // Channel anchors for the cantilevered canopy and the upper grid.
    beam(s*6.184,4.358,3.573,7.063,.285,.063,light);
    box(trim,s*6.184,4.307,3.693,.19,.147,.241,0x8d9595);
    box(trim,s*6.184,6.928,.362,.173,.241,.33,steel);
    for(let j=0;j<4;j++)box(trim,s*6.716,4.42+j*1.934,1.02,.142,.073,.755,light);
    box(trim,s*6.716,4.334,1.087,.113,7.622,.12,0x8f9592);
    box(mass,s*7.263,4.302,.734,.925,8.763,.755,brick,5);
    box(mass,s*7.99,.128,.945,.493,12.872,.974,cream);
    box(mass,s*6.745,4.302,.554,.161,8.653,.573,light);
    for(let i=1;i<=5;i++)box(trim,s*i*1.134,4.396,.331,.082,7.551,.172,0x90a2a0);
    for(let i=0;i<=8;i++)box(trim,s*7.263,4.63+i*.927,.768,.93,.048,.067,0x7c4f3a)
   }
   for(const y of [5.88,6.443])box(mass,0,y,.408,5.396,.071,.279,steel);
   for(const [r,z,c] of [[1,.417,0xe8c581],[.965,.456,0xa33f90]]){
    const point=a=>pt(3.095*r*Math.cos(a),6.156+1.005*r*Math.sin(a),z);
    for(let j=0;j<24;j++){
     const a=j*Math.PI/12,b=(j+1)*Math.PI/12;
     // A pair of adjacent arc segments shares one centre vertex.
     face(mass,point(a),point((a+b)/2),point(b),pt(0,6.156,z),c);
     face(mass,point(a),point(b),pt(3.095*r*Math.cos(b),6.156+1.005*r*Math.sin(b),z-.087),
       pt(3.095*r*Math.cos(a),6.156+1.005*r*Math.sin(a),z-.087),0x967557)
    }
   }
   title(6.172,.494,4.09,1.31,'#fffdfa','#ebddef');
   for(let i=-13;i<=13;i++)beam(i*.774,12.04,-.602,13.515,2.87,.142,light);
   for(const s of [-1,1])beam(s*7.994,12.311,.871,13.445,2.741,.128,light);
   for(let i=0;i<=4;i++)box(mass,0,12.04+i*.368,-.5+i*.868,20.397,.141,.166,light)
  }
  for(const b of [mass,trim,glass,lamps,notices,close]){
   if(!b.pos.length)continue;
   const g=new T.BufferGeometry();
   for(const [key,arr,size] of [['position',b.pos,3],['color',b.colors,3],['uv',b.uv,2],['mask',b.kinds,1]])
    g.setAttribute(key,new T.Float32BufferAttribute(arr,size));
   g.setAttribute('occ',new T.BufferAttribute(new Uint8Array(b.kinds.length).fill(255),1,true));
   g.setIndex(b.indices);g.computeVertexNormals();g.computeBoundingSphere();
   const m=new T.Mesh(g,material);m.castShadow=b===mass;m.receiveShadow=true;
   if(b===glass){
    // Keep the campus shader's moving reflections and sunset uniform.
    // In bird view use opaque glass, allowing the interior to be culled.
    const clear=material.clone();
    clear.onBeforeCompile=material.onBeforeCompile;
    clear.customProgramCacheKey=()=>'dining-glass';
    clear.transparent=true;clear.opacity=.51;clear.depthWrite=false;clear.side=T.FrontSide;
    m.material=clear;m.name=name+' · 反光玻璃';
    root.add(m);site.glass=m;site.clear=clear
   }else if(b===close){
    m.name=name+' · 窗洞与檐口收边';fine.add(m);site.close=m
   }else if(b===lamps){
    m.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
    m.name=name+' · 门厅灯带';fine.add(m)
   }else if(b===notices){
    // Original poster and wayfinding artwork. The directory follows
    // the dining centre's public floor list, without dated serving hours.
    const c=document.createElement('canvas');c.width=1024;c.height=728;
    const ctx=c.getContext('2d');
    const type=(label,x,y,size,ink)=>{
     ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle';
     ctx.font='bold '+size+'px "Noto Sans CJK SC","Microsoft YaHei",sans-serif';
     ctx.fillText(label,x,y)
    };
    ctx.fillStyle='#eea035';ctx.fillRect(0,0,512,728);
    ctx.fillStyle='#bd4823';ctx.fillRect(0,0,512,121);
    type('光 盘 行 动',256,68,59,'#fff4d3');
    for(const [r,tint] of [[163,'#c46e35'],[158,'#fff8da'],[126,'#f8dea1'],[115,'#fff4d8']]){
     ctx.fillStyle=tint;ctx.beginPath();ctx.arc(256,351,r,0,Math.PI*2);ctx.fill()
    }
    type('光',256,351,135,'#be5023');
    type('珍惜粮食',256,597,69,'#813229');
    type('按 需 取 餐',256,677,34,'#813229');
    ctx.fillStyle='#fffcf1';ctx.fillRect(512,0,512,728);
    ctx.fillStyle='#78385d';ctx.fillRect(512,0,512,121);
    type(name+'楼层指引',768,65,51,'#fff9f2');
    const rows=q?[['3F','教师餐厅','#83604b'],['2F','学生餐厅','#ad7e27'],['1F','风味小吃','#4a7f43'],['B1','清青快餐','#ba5325']]:
     !zj?[['3F','云贵风味','#517a53'],['2F','自选餐厅','#b1763b'],['1F','风味小吃','#90436c'],['B1','清青休闲','#785043']]:
     [['4F','川湘风味','#bc5933'],['3F','学生餐厅','#46785a'],['2F','学生餐厅','#a47325'],
     ['1F','风味小吃','#884368'],['B1','清青披萨','#6c5343']];
    rows.forEach(([floor,food,tint],i)=>{
     const y=zj?188+i*119:201+i*145;
     ctx.fillStyle=tint;ctx.fillRect(543,y-41,104,82);
     type(floor,595,y,49,'#fffef8');type(food,827,y,51,'#392e31');
     ctx.fillStyle='#c6bda9';ctx.fillRect(536,y+55,460,2)
    });
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
    m.material=new T.MeshPhongMaterial({map:tex,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:.35});
    m.name=name+' · 海报与楼层指引';fine.add(m)
   }else{
    m.name=name+(b===mass?' · 楼体':' · 细部');(b===mass?root:fine).add(m)
   }
  }
  if(zj||q){
   // Reuse the campus's existing bicycle meshes. The parking pockets
   // lie on the stone apron and leave the middle nine metres clear.
   const parking=new T.Group();fine.add(parking);site.parking=parking;
   const layout=q?[[0,[[-6.75,4.774,-1.26],[6.52,4.388,1.331],[5.8,6.674,1.398]]],
    [2,[[-5.702,4.526,1.326],[-6.182,6.817,1.437],[5.509,4.461,1.239]]]]:
    [[3,[[-6.82,4.641,1.124],[-5.738,4.704,1.261],[6.48,4.536,1.423]]],
    [4,[[5.532,4.403,1.21],[7.503,4.639,-1.968]]]];
   for(const [model,spots] of layout){
    const source=scene.getObjectByName('自行车 · 街景 · '+model);
    if(!source)continue;
    const bikes=new T.InstancedMesh(source.geometry,source.material,spots.length);
    bikes.castShadow=bikes.receiveShadow=true;bikes.name=name+' · 门旁停车';
    spots.forEach(([u,f,rot],i)=>{
     const p=pt(u,.132,f),yaw=rot-Math.atan2(tz,tx);
     const m=new T.Matrix4().makeRotationY(yaw).multiply(new T.Matrix4().makeRotationX(.058));
     bikes.setMatrixAt(i,m.setPosition(p));
     obstructions.push({ox:p.x,oz:p.z,tx:Math.cos(yaw),tz:-Math.sin(yaw),half:1.058,width:.456})
    });
    parking.add(bikes)
   }
  }
 }
 return {
  update(x,z,bird,quality){
   const hi=quality==='high';
   for(const {hall,root,fine,glass,clear,parking,close} of sites){
    const dist=(x-hall.x)**2+(z-hall.z)**2;
    root.visible=bird||dist<(hi?990:418)**2;
    fine.visible=!bird&&dist<(hi?224:146)**2;
    if(glass)glass.material=fine.visible?clear:material;
    if(close)close.visible=hi&&dist<129**2;
    if(parking)parking.visible=dist<(hi?111:85)**2
   }
  },
  blocked(x,z){
   if(columns.some(p=>(p.x-x)**2+(p.z-z)**2<.455**2))return true;
   for(const {hall,obstructions} of sites){
    if(Math.abs(x-hall.x)>44||Math.abs(z-hall.z)>(hall.name==='清芬园'?59:46))continue;
    for(const w of obstructions){
     const dx=x-w.ox,dz=z-w.oz;
     if(Math.abs(dx*w.tx+dz*w.tz)<w.half&&Math.abs(dz*w.tx-dx*w.tz)<(w.width??.65))return true
    }
   }
   return false
  }
 }
}
