'use strict';
// Local axes parallel the two measured shells in campus.bin. The origin is
// the NW corner of Lee Shau Kee, in the same coordinate frame as paths.bin.
// Footprints © OpenStreetMap contributors, ODbL (relations 10327870, 15536989).
// Dimensions, western forecourt and link: https://www.sohu.com/a/200484596_654296
// https://dauh.thupdi.com/project/view?id=2572
// https://www.tsinghua.edu.cn/info/2116/81122.htm
// FIT: https://www.fit.tsinghua.edu.cn/banner.png
// https://www.sist.tsinghua.edu.cn/info/1093/3132.htm
// https://conference.iiis.tsinghua.edu.cn/TCWSC/log.jpg
// Window pitch, the inner courts and the unseen returns are approximations.
const researchSite={x:235.57,z:893.78,angle:.0342};
const researchCos=Math.cos(researchSite.angle),researchSin=Math.sin(researchSite.angle);
function researchLocal(x,z){
 x-=researchSite.x;z-=researchSite.z;
 return [researchCos*x-researchSin*z,researchSin*x+researchCos*z]
}
function onResearchParcel(x,z){
 if(x<233||x>531||z<883||z>982)return false;
 const [u,v]=researchLocal(x,z);
 return u>=-1&&u<147&&v>=-1&&v<88.6||u>173&&u<289.5&&v>1.3&&v<93
}
// The N–S cycleway passes through both wings and the central courtyard.
// The original binary grid fills the whole courtyard as a single solid.
const researchTrees=[[67.3,41.6],[88.6,25],[96.6,48.2],[101.7,34.3]];
const researchSkylights=[[56,30],[68,30],[56,49],[89,36],[102,49]];
const researchColumns=[[150,63],[150,77],[179,63],[179,77]];
function researchBlocked(x,z){
 if(x<226||x>531||z<883||z>982)return false;
 const [u,v]=researchLocal(x,z);
 if(u>46&&u<113&&v>-.2&&v<88){
  if(v<21||v>57.8)return Math.abs(u-79.4)>4.46;
  if(u<47.2||u>111.6||u<50.55&&v>57.6)return true;
  for(const [i,j] of researchTrees)if((i-u)**2+(j-v)**2<.74**2)return true;
  for(const [i,j] of researchSkylights)if(Math.abs(i-u)<3.3&&Math.abs(j-v)<2.3)return true
 }
 if(u>145&&u<183&&v>60&&v<80){
  for(const [i,j] of researchColumns)if((i-u)**2+(j-v)**2<1.28**2)return true
 }
 // Bridge balustrades, portico columns and inner face of FIT's curved bay.
 if(u>-.8&&u<16&&v>20&&v<60){
  const side=Math.abs(v-40.2);
  if(side>9.71&&side<10.62&&u<13.9||side>7.05&&side<8.32&&u>9.3&&u<10.6)return true
 }
 if(u>163&&u<183&&v>27&&v<60){
  const side=Math.abs(v-43.8);
  if(side>7.4&&side<8.6&&u>168.4&&u<169.66)return true;
  if(u>173.55)return true
 }
 return false
}
function researchDeck(x,z){
 if(x<228||x>417||z<882||z>982)return null;
 const [u,v]=researchLocal(x,z);
 if(u>46&&u<113&&v>-.2&&v<87.6)return .293;
 if(u>-.8&&u<15.6&&Math.abs(v-40.2)<10.2)return .28+Math.min(4,Math.floor((u+.8)/.43))*.127;
 if(u>165.8&&u<174.4&&Math.abs(v-43.8)<10.2)return .29+Math.min(5,Math.floor((u-165.8)/.43))*.139;
 return null
}
function createResearchHalls(T,scene,d){
 const grid=new Uint8Array(d.paths);
 for(let j=2*(886+910);j<2*(982+910);j++)for(let i=2*(279+940);i<2*(353+940);i++){
  const [u,v]=researchLocal(i*.5-939.75,j*.5-909.75);
  if((Math.abs(u-79.4)<4.62&&v>-1&&v<88.5)||(u>46.9&&u<111.9&&v>20.72&&v<58))
   grid[j*3800+i]=1
 }
 const site=new T.Group();site.name='日新路 · 两院与空中连廊';
 site.position.set(researchSite.x,0,researchSite.z);site.rotation.y=researchSite.angle;scene.add(site);
 const mat=scene.children.find(o=>o.material?.customProgramCacheKey?.()==='campus').material;
 const cream=0xe4dbc8,sand=0xcec5b4,off=0xeee9dc,stone=0xb1a998,shade=0x706e66,ink=0x29343b,
       steel=0x6d8185,al=0xa8b3b3,bronze=0x8a6636,slate=0x4a5353,mint=0x78abac,green=0x376d70;
 const {PI,sin,cos}=Math,N=PI,W=-PI/2,E=PI/2,S=0;
 let ox=0,oz=0,c=1,s=0,ang=0;
 const face=(x,z,a=0)=>{ox=x;oz=z;c=cos(a);s=sin(a);ang=a};
 const p=(u,y,v)=>[ox+c*u+s*v,y,oz-s*u+c*v];
 // Each wing has one shell and one close-up buffer. Use the campus shader's
 // reflective panes, room occupancy and blind variations on all four sides.
 const draws=[],color=new T.Color();
 const batch=()=>({pos:[],cols:[],uv:[],idx:[],kinds:[],occs:[]});
 let base=batch(),near=batch(),singles=[];
 function quad(a,b,e,f,col,k=0,room=255,B=base){
  const i=B.kinds.length;color.setHex(col);
  for(const point of [a,b,e,f]){
   B.pos.push(...point);B.cols.push(color.r,color.g,color.b);B.kinds.push(k);B.occs.push(room)
  }
  B.uv.push(0,0,1,0,1,1,0,1);B.idx.push(i,i+1,i+2,i,i+2,i+3)
 }
 function pane(u,y,v,w,h,col,k=0,room=255,B=base){
  const l=u-w*.5,r=u+w*.5;
  quad(p(l,y,v),p(r,y,v),p(r,y+h,v),p(l,y+h,v),col,k,room,B)
 }
 function trim(u,y,v,w,h,col=steel){pane(u,y,v,w,h,col,17,255,near)}
 function box(u,y,v,w,h,l,col,k=0,B=base){
  const L=u-w*.5,R=u+w*.5,b=v-l*.5,f=v+l*.5;
  const a=p(L,y,f),b1=p(R,y,f),d=p(L,y+h,f),e=p(R,y+h,f),
        A=p(L,y,b),B1=p(R,y,b),D=p(L,y+h,b),F=p(R,y+h,b);
  quad(a,b1,e,d,col,k,255,B);quad(B1,A,D,F,col,k,255,B);
  quad(A,a,d,D,col,k,255,B);quad(b1,B1,F,e,col,k,255,B);
  quad(d,e,F,D,col,k,255,B);quad(A,B1,b1,a,col,k,255,B)
 }
 function bar(u,y,v,w,h,l,col=al){box(u,y,v,w,h,l,col,17,near)}
 function flush(name){
  for(const [B,fine] of [[base,false],[near,true]]){
   if(!B.idx.length)continue;
   const geo=new T.BufferGeometry();
   for(const [attr,arr,n] of [['position',B.pos,3],['color',B.cols,3],['mask',B.kinds,1],['uv',B.uv,2]])
    geo.setAttribute(attr,new T.Float32BufferAttribute(arr,n));
   geo.setAttribute('occ',new T.Uint8BufferAttribute(B.occs,1,true));
   geo.setIndex(B.idx);geo.computeVertexNormals();geo.computeBoundingSphere();
   const m=new T.Mesh(geo,mat);m.castShadow=!fine;m.receiveShadow=true;
   m.name=name+(fine?' · 近景细部':'');site.add(m);
   const {center,radius}=geo.boundingSphere;
   draws.push({m,x:center.x,z:center.z,radius,fine})
  }
  for(const m of singles){site.add(m);draws.push({m,x:m.position.x,z:m.position.z,radius:18,fine:false})}
  base=batch();near=batch();singles=[]
 }
 function sign(str,x,y,z,w,h,fg,english=''){
  if(typeof document==='undefined')return;
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=english?176:256;
  const ctx=canvas.getContext('2d');ctx.textBaseline='middle';ctx.textAlign='center';
  function print(t,size,center,shade){
   ctx.font='bold '+size+'px "STKaiti","KaiTi","Noto Serif CJK SC",serif';
   const step=980/t.length;
   [...t].forEach((ch,i)=>{
    const a=22+step*(i+.5);
    ctx.fillStyle='#291d186e';ctx.fillText(ch,a+3,center+5,step*.95);
    ctx.fillStyle=shade;ctx.fillText(ch,a,center,step*.95)
   })
  }
  if(english){print(str,111,66,fg);print(english,24,151,fg)}
  else print(str,244,128,fg);
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({map:tex,alphaTest:.26,transparent:true}));
  m.name=str;m.position.set(...p(x,y,z));m.rotation.y=ang;singles.push(m)
 }
 // Horizontal strips of windows. Depth comes from projecting stone piers,
 // metal rails, deep reveals and individual mullions at walking distance.
 function strip(x,y,z,w,h,n,fit=false,frames=true){
  const pitch=w/n;
  for(let i=0;i<n;i++){
   const u=x-w/2+(i+.5)*pitch;
   const r=Math.abs(sin((ox+u)*.574+oz*.81+y*3.73+i*6.754)*723.8)%1;
   const col=fit?(r<.2?0x5d9991:r<.5?0x308880:r<.91?0x307575:0x83ada2):
                 (r<.24?0x7b8e94:r<.53?0x536875:r<.88?0x425565:0x89a7b1);
   pane(u,y,z,pitch,h,col,14,r<.69?Math.floor(18+r*286):255);
   if(frames)trim(u-pitch*.5,y,z+.031,.061,h,fit?green:ink)
  }
  if(frames){
   trim(x,y+h*.735,z+.04,w,.071,fit?green:ink);
   trim(x,y,z+.045,w,.082,ink)
  }
 }
 function run(x,z,a,w,style='ribbon',lo=0,hi=6){
  face(x,z,a);
  const fit=style==='fit'||style==='fitCurtain',fac=fit?0xd6d2c7:cream,
        pitch=fit?4.01:4,start=fit?5.19:6,top=start+pitch*(hi-1),lower=lo===0?.09:start+pitch*(lo-1);
  const bays=Math.max(1,Math.round(w/(style==='bay'?4.1:7.8))),step=w/bays;
  pane(0,lower,-.01,w,top-lower,fac);
  if(lo===0){
   box(0,.065,.044,w,.533,.21,shade);
   for(let i=0;i<bays;i++){
    const u=(i-(bays-1)/2)*step;
    const width=step*(fit?.84:.81);
    strip(u,.798,.073,width,start-1.38,Math.max(2,Math.round(width/1.43)),fit);
    bar(u,.682,.143,width+.11,.133,.22,stone);
    for(const b of [-1,1])bar(u+b*(width*.5+.053),.753,.141,.11,start-1.31,.215,fac)
   }
   box(0,start-.37,.17,w,.383,.49,fit?off:sand)
  }
  for(let j=Math.max(1,lo);j<hi;j++){
   const y=start+(j-1)*pitch;
   if(style==='ribbon'||style==='fitCurtain'||style==='atrium'){
    const full=style==='fitCurtain'||style==='atrium',h=full?pitch-.39:2.68;
    strip(0,y+(full?.09:.83),.056,w-.32,h,Math.max(2,Math.round(w/1.59)),fit);
    box(0,y+.055,.196,w,.229,.53,fit?al:off);
    if(!full){
     bar(0,y+.754,.17,w-.06,.085,.43,stone);
     for(let k=0;k<3;k++)bar(0,y+.38+.146*k,.427,w,.065,.154,off)
    }
   }else{
    for(let i=0;i<bays;i++){
     const u=(i-(bays-1)/2)*step,width=step*(fit?.83:j>=6?.66:.713),sy=y+(fit?.65:.76);
     strip(u,sy,.066,width,fit?2.81:2.54,Math.max(2,Math.round(width/1.39)),fit);
     bar(u,sy-.109,.184,width+.127,.122,.353,stone);
     trim(u,sy+(fit?2.81:2.54),.078,width,.108,slate)
    }
    trim(0,y+.18,.082,w,.026,stone);
    if(fit)box(0,y-.094,.114,w,.26,.412,off)
   }
  }
  if(style!=='ribbon'&&style!=='fitCurtain'&&style!=='atrium'){
   for(let i=1;i<bays;i++){
    const u=i*step-w/2,pier=step*(fit?.084:.129),y0=Math.max(lower,start);
    box(u,y0,.138,pier,top-y0,.34,fac);
    if(!fit)for(let j=-2;j<=2;j++)trim(u+j*pier*.15,y0,.316,.026,top-y0,0xb3a998)
   }
  }else{
   for(const side of [-1,1])box((w-.352)*.5*side,lower,.146,.355,top-lower,.42,fac)
  }
  const rim=fit?1.34:hi>6?2.45:1.8;
  box(0,top,.012,w,rim,.3,fac);
  box(0,top+rim-.186,.04,w+.09,.184,.614,fit?al:off);
  trim(0,top+rim-.337,.196,w-.05,.046,shade)
 }
 function roof(l,r,n,b,h){
  face(0,0);box((l+r)/2,h-.265,(n+b)/2,r-l,.258,b-n,0x797b78,17);
  // Low rooftop mechanical screens set back from the façade.
  if(r-l<16||b-n<13)return;
  const w=Math.min(10.2,(r-l)*.49);
  for(let i=0;i<Math.floor((r-l)/51)+1;i++){
   const u=l+(i+.5)*(r-l)/(Math.floor((r-l)/51)+1),v=(n+b)/2;
   box(u,h-.01,v,w,1.53,5.74,stone);
   box(u,h+1.52,v,w+.17,.198,5.91,slate);
   for(const s of [-1,1])for(let j=0;j<5;j++)bar(u,h+.17+.253*j,v+2.92*s,w-.61,.094,.145,al)
  }
 }
 function doors(w,floor,h,fit=false){
  const n=Math.max(4,2*Math.round(w/2.7));
  strip(0,floor,.12,w,h,n,fit,false);
  for(let i=0;i<=n;i++)bar((i/n-.5)*w,floor,.205,.094,h,.14,ink);
  for(const y of [0,2.56,h-.075])bar(0,floor+y,.21,w,.088,.14,ink);
  for(let i=-2;i<=2;i+=2){
   const u=i*w/n;
   if(Math.abs(i)>=n*.5)continue;
   for(const side of [-1,1]){
    const x=u+side*.174;
    bar(x,floor+.64,.397,.042,1.302,.045,bronze);
    for(const y of [.74,1.827])bar(x,floor+y,.293,.041,.044,.221,al)
   }
  }
  trim(0,floor+1.522,.293,w,.053,0xc0d0ca)
 }
 function porch(fit){
  const foot=fit?.985:.788,h=fit?5.04:5.738,depth=fit?5.55:7.08,w=fit?18.5:20.46,post=fit?8:7.67;
  doors(fit?12.4:13.28,foot,h-foot,fit);
  const radius=fit?.307:.436;
  for(const k of [-1,1]){
   const x=post*k;
   box(x,foot,depth-.95,radius*2,h-foot,radius*2,fit?al:off);
   box(x,foot,depth-.95,radius*2+.195,.389,radius*2+.195,stone);
   box(x,h-.384,depth-.95,radius*2+.216,.344,radius*2+.216,al)
  }
  // Glazed canopy with narrow trusses, a slotted soffit and front fascia.
  box(0,h,depth*.5,w,.146,depth,fit?mint:0x8eaaa9,14);
  for(let i=-8;i<=8;i++)bar(i*(w-.24)/16,h-.179,depth*.5,.112,.372,depth,fit?steel:off);
  for(let i=0;i<5;i++)bar(0,h-.146,depth*(i+.5)/5,w,.269,.102,al);
  for(const k of [-1,1])box(k*w*.5,h-.18,depth*.5,.262,.676,depth+.2,fit?green:al);
  box(0,h-.228,depth,w+.27,.635,.234,fit?green:steel);
  bar(0,h+.084,depth+.104,w+.33,.089,.119,al);
  for(let i=-3;i<=3;i++)bar(i*2.237,h-.214,depth-.53,.352,.056,.127,0xffebc6);
  const count=fit?5:4,d0=fit?8.2:16.4;
  for(let i=0;i<=count;i++){
   const d=d0-i*.43,top=(fit?.29:.28)+i*(fit?.139:.127);
   box(0,0,d*.5,20.4,top,d,i===count?0xc3bbae:0xb5aca0);
   bar(0,top-.046,d,20.39,.039,.037,off)
  }
  if(!fit)for(const k of [-1,1]){
   const x=k*10.12;
   box(x,.25,8.75,.37,1.14,15.32,sand);
   box(x,1.39,8.75,.523,.108,15.46,stone);
   for(let j=0;j<10;j++)bar(x,1.49,1.52+j*1.613,.061,.364,.068,ink);
   bar(x,1.847,8.74,.068,.065,15.32,steel);
   for(let j=0;j<3;j++){
    const y=.292+j*.35;
    box(k*(11.93+j*2.69),.04,8,2.74,y,14.5,stone);
    box(k*(11.93+j*2.69),y,8,2.59,.32,14.46,j%2?0x729042:0x4c6b3d)
   }
  }
 }
 // Lee Shau Kee: the U-shaped forecourt opens onto Xuetang Road.
 run(0,10.15,W,20.3,'bay');run(-.5,69.84,W,19.52,'bay');
 run(7.79,20.3,S,15.62,'bay');run(7.56,60.1,N,16.12,'bay');
 run(8.5,83.52,W,7.97,'bay');run(4,79.6,S,9,'bay');
 face(15.6,40.2,W);
 pane(0,.05,-.02,39.8,27.75,sand);
 for(const k of [-1,1]){
  const u=13.6*k;
  strip(u,.676,.062,11.48,4.875,7);
  for(let j=0;j<3;j++)bar(u,1.59+j*.819,.103,11.49,.072,.115,shade);
  for(const a of [7.42,18.95]){
   box(k*a,.164,.22,.839,27.56,.673,cream);
   for(let i=-1;i<=1;i++)trim(k*a+i*.227,1.12,.561,.038,25.61,stone)
  }
 }
 for(let j=0;j<5;j++){
  const y=6+j*4;
  for(const k of [-1,1])strip(13.22*k,y+.714,.056,10.64,2.937,7);
  strip(0,y+(j?1.02:1.721),.07,13.8,j?2.69:1.961,9);
  box(0,y-.09,.347,38.4,.56,.793,off);
  for(const k of [-1,1])for(let m=0;m<3;m++)bar(13.22*k,y+.61+.161*m,.6,10.52,.078,.202,off)
 }
 box(0,26.16,.467,39.78,.48,1.337,off);
 for(let j=0;j<4;j++)bar(0,26.79+j*.226,.357,38.81,.112,.263,off);
 box(0,27.57,.23,39.8,.23,.906,off);
 porch(false);
 // The bronze lettering sits on the canopy's projecting brow. Mounting
 // it on the wall hides the lower strokes from the foot of the stairs.
 box(0,5.439,7.08,14.284,1.498,.366,0xb0b0a4,17);
 sign('李兆基科技大楼',0,6.19,7.279,10.34,1.461,'#422d1e','LEE SHAU KEE SCIENCE AND TECHNOLOGY BUILDING');
 flush('李兆基科技大楼 · 西门廊桥');

 // Separate low northern mass from stepped southern tower. Leave the
 // through route open below the two elevated glazed corridors.
 const pass=79.4,half=5;
 function portal(z1,z2,hi){
  const depth=z2-z1;
  for(const [z,a] of [[z1,N],[z2,S]]){
   run(pass,z,a,half*2,'atrium',2,hi);
   face(pass,z,a);
   for(let j=-2;j<=2;j++)box(j*2.31,9.43,.31,.17,4.81,.567,steel);
   box(0,9.35,.149,10,.54,.786,stone);
   for(const k of [-1,1])box(k*5.214,.02,.157,.468,9.41,.68,stone)
  }
  face(pass,(z1+z2)/2);
  box(0,9.34,0,10.13,.668,depth,stone);
  for(const k of [-1,1]){
   box(k*5.06,.104,0,.194,9.32,depth,sand);
   for(let j=0;j<8;j++)bar(k*4.943,.2,depth*(j-3.5)/8,.036,9.05,.067,shade);
   for(let j=0;j<6;j++)bar(k*2.8,9.28,depth*(j-2.5)/6,.288,.064,1.17,0xffefc7)
  }
 }
 portal(0,20.4,6);portal(58.4,87.5,6);
 for(const [l,r] of [[0,74.4],[84.4,146]]){
  const centre=(l+r)/2,w=r-l;
  run(centre,0,N,w,'ribbon');
  face(centre,0,N);
  for(let i=0;i<Math.round(w/8);i++){
   const u=w*((i+.5)/Math.round(w/8)-.5);
   for(let k=0;k<4;k++)bar(u,26.37+k*.386,.482,w/Math.round(w/8)-.131,.14,.32,off);
   bar(u,6,.272,.191,19.96,.391,cream)
  }
  for(const k of [-1,1]){
   box(k*(w*.5-1.08),.1,.334,2.12,27.7,.639,cream);
   for(let i=0;i<5;i++)trim(k*(w*.5-1.75+.35*i),.22,.661,.043,26.97,stone)
  }
 }
 for(const [l,r] of [[46.5,74.4],[84.4,112.3]]){
  run((l+r)/2,20.4,S,r-l,'ribbon');
  run((l+r)/2,58.4,N,r-l,'bay');
  run((l+r)/2,65,N,r-l,'bay',6,10)
 }
 run(46.5,39.4,E,38,'bay');run(112.3,39.4,W,38,'ribbon');
 run(146,29.2,E,58.4,'bay');run(146,72.95,E,29.1,'ribbon');
 run(41.45,87.5,S,65.9,'bay');run(115.2,87.5,S,61.6,'bay');
 // A set-back upper bar leaves the roof terrace visible on the south wing.
 run(46.5,76.25,W,22.5,'bay',6,10);run(112.3,76.25,E,22.5,'bay',6,10);
 run(79.4,65,N,10,'atrium',6,10);
 run(79.4,87.5,S,65.8,'bay',6,10);
 roof(0,146,0,20.4,26);
 roof(15.6,46.5,20.4,60.1,26);roof(112.3,146,20.4,58.4,26);
 roof(0,8.5,60.1,79.6,26);roof(8.5,46.5,60.1,87.5,26);
 roof(46.5,112.3,58.4,65,26);roof(112.3,146,58.4,87.5,26);
 roof(46.5,112.3,65,87.5,42);
 face(0,0);
 box(79.4,.051,43.75,9.98,.242,87.55,0x93897d,2);
 box(79.4,.041,39.4,65.8,.25,38,0xcabfae,2);
 for(const k of [-1,1])box(79.4+k*3.86,.293,43.75,.162,.016,87.59,off);
 for(const [u,v] of researchSkylights){
  box(u,.219,v,6.35,.682,4.06,sand);
  box(u,.9,v,6.47,.103,4.17,slate);
  box(u,1.01,v,6.3,.093,4,0x598d90,14);
  for(let i=-3;i<=3;i++)bar(u+i,1.107,v,.071,.054,4,al);
  for(let i=-1;i<=1;i++)bar(u,1.106,v+i*1.56,6.3,.073,.067,al);
  for(let i=-3;i<=3;i++)bar(u+i*.776,.623,v+2.12,.749,.105,.419,0x966441)
 }
 for(const [x,z] of researchTrees){
  box(x,.292,z,2.03,.092,2.03,0x80935e);
  for(const k of [-1,1]){
   box(x+k,.292,z,.11,.152,2.08,stone);box(x,.292,z+k,2.08,.152,.11,stone)
  }
 }
 flush('李兆基科技大楼 · 南北过街楼与采光庭院');
 // Two-storey multipurpose hall above the shared east forecourt.
 face(0,0);
 box(164.36,6,70,36.78,.562,16.82,stone);
 box(164.36,13.15,70,36.8,.476,16.82,off);
 for(const [u,v] of researchColumns){
  box(u,.063,v,1.356,6,1.356,sand);
  for(let i=0;i<12;i++)box(u,.342+i*.463,v,1.381,.456,1.384,[0xb6a286,0x8f8074,0xe4d2ac,0xb5aba0][i%4])
 }
 for(const k of [-1,1]){
  face(164.36,70+8.35*k,k>0?S:N);
  for(let j=0;j<2;j++)strip(0,6.32+j*3.415,.02,36.75,3.439,22);
  for(let j=-5;j<=5;j++)box(j*3.295,5.99,.256,.17,7.619,.63,al,17);
  for(let j=0;j<=2;j++)bar(0,6.306+j*3.379,.365,36.8,.174,.276,steel)
 }
 flush('李兆基科技大楼 · 架空多功能厅');

 // FIT's western entrance: a bowed glass volume standing forward from
 // narrow connector wings, a broad glass canopy and seven recessed doors.
 for(const [z,w] of [[15.35,25.7],[70,21.2]])run(182.7,z,W,w,'fit');
 for(const [z,a] of [[28.2,N],[59.4,S]])run(178.35,z,a,8.74,'fitCurtain');
 const arc=x=>174.04+1.98*(x/15.6)**2;
 for(let i=0;i<20;i++){
  const x=-15.6+1.56*i,X=x+1.56;
  const length=Math.hypot(X-x,arc(X)-arc(x));
  const a=Math.atan2(arc(x)-arc(X),X-x);
  face((arc(x)+arc(X))/2,43.8+(x+X)/2,W-a);
  const end=i<2||i>=18;
  pane(0,.164,-.043,length+.043,25.01,end?0xd6d3c5:green);
  for(let j=0;j<6;j++){
   const y=j?5.19+(j-1)*4.01:.316,h=j?4.01:4.874;
   if(end)continue;
   const shade=j<2?0x4e9a97:i%3===1?0x397978:0x408783;
   pane(0,y,.013,length+.008,h-.138,shade,14);
   box(-length*.5,y,.12,.102,h,.291,al,17);
   for(const t of [.325,.684])trim(0,y+h*t,.054,length,.073,green);
   box(0,y+h-.147,.112,length+.027,.154,.275,steel)
  }
  box(0,25.22,.12,length+.047,1.218,.498,0xc8cfca);
  box(0,26.43,.508,length+.148,.306,2.19,off);
  bar(0,26.424,1.661,length+.154,.102,.085,steel)
 }
 face(174.04,43.8,W);
 for(const k of [-1,1]){
  box(k*12.762,.261,-.643,1.033,25.92,2.66,off);
  for(let j=0;j<6;j++)bar(k*12.762,.469+4.226*j,.719,1.051,.081,.108,stone);
  box(k*14.646,.205,-5.45,1.956,25.957,7.346,0xd5d2ca)
 }
 porch(true);
 box(0,6.537,.152,14.404,1.733,.616,0xe3e1cf);
 sign('信息科学技术大楼',0,7.399,.517,10.34,1.589,'#573123','INFORMATION SCIENCE AND TECHNOLOGY BUILDING');
 // Behind the bowed bay the silver roof forms a second shallow arc.
 face(0,0);
 box(189.75,24.953,43.8,23.791,.258,31.198,0x7e8886);
 for(let i=0;i<30;i++){
  const z=28.2+(i+.5)*1.04;
  box(177.1,25.02,z,5.93,.167,1.041,slate);
  const y=26.5+3.03*(1-((z-43.8)/15.6)**2);
  box(184.2,25.195,z,1.6,y-25.195,1.041,steel,17);
  box(184.2,y,z,4.46,.268,1.045,off)
 }
 flush('信息科学技术大楼 · FIT 西门弧形玻璃门厅');

 run(235.4,2.55,N,105.4,'fit');
 run(288.1,34.61,E,64.12,'fit');
 run(227.2,92.1,S,73.6,'fit');
 run(190.4,86.3,W,11.6,'fit');run(186.55,80.6,S,7.7,'fit');
 run(238.05,24.72,S,72.7,'fitCurtain');
 run(238.05,59,N,72.7,'fit');
 run(201.7,41.86,E,34.28,'fitCurtain');
 run(274.4,41.86,W,34.28,'fit');
 // Staggered southeast returns, visible from the Southeast Gate.
 for(const [x,z,a,w] of [[284.45,66.7,S,7.5],[280.8,70.4,E,7.4],
  [276.3,74.1,S,9],[271.8,78.05,E,7.9],[267.9,82,S,7.8],[264,87.05,E,10.1]]){
  run(x,z,a,w,'fitCurtain')
 }
 face(288.1,55.58,E);
 box(0,.064,.158,6.7,26.379,.709,0xe2dbcd);
 sign('FIT',0,23.56,.546,5.97,2.213,'#ad3829');
 face(288.12,30,E);
 doors(12.41,.371,4.12,true);
 box(0,4.51,1.818,13.1,.395,3.95,off);
 for(let i=-4;i<=4;i++)bar(i*1.58,4.3,1.897,.119,.231,3.88,steel);
 face(235.44,2.5,N);
 doors(8.73,.317,4.33,true);
 box(0,4.309,1.31,10.54,.56,2.86,off);
 roof(182.7,288.1,2.55,24.72,25.24);roof(274.4,288.1,24.72,66.7,25.24);
 roof(182.7,201.7,24.72,28.2,25.24);
 roof(182.7,201.7,59.4,80.6,25.24);
 roof(201.7,274.4,59,74.1,25.24);roof(190.4,264,80.6,92.1,25.24);
 roof(201.7,264,74.1,80.6,25.24);roof(264,271.8,74.1,82,25.24);
 roof(274.4,280.8,66.7,74.1,25.24);
 face(0,0);
 box(238.05,.057,41.86,72.69,.226,34.28,stone,2);
 for(const i of [-1,1]){
  box(238+i*17,.245,41.86,24,.347,18,0x75884d,1);
  box(238+i*17,.562,41.86,18,.237,11,green,14);
  for(let j=-4;j<=4;j++)bar(238+i*17+j*1.917,.793,41.86,.097,.079,11.15,al)
 }
 flush('信息科学技术大楼 · FIT 庭院与东南阶形转角');
 return {update(x,z,bird,quality){
  const [u,v]=researchLocal(x,z);
  for(const {m,x:i,z:j,radius,fine} of draws){
   const limit=radius+(fine?(quality==='low'?48:101):(quality==='low'?277:750));
   m.visible=bird?!fine:(u-i)**2+(v-j)**2<limit**2
  }
 }}
}
if(typeof module!=='undefined'&&module.exports)
 module.exports={createResearchHalls,researchSite,researchLocal,onResearchParcel,researchBlocked,researchDeck};
