'use strict';
// Reconstruction of Gongzi Hall, in metres. South gate and main halls:
// https://www.tsinghua.edu.cn/info/2116/81135.htm
// https://commons.wikimedia.org/wiki/File:工字廳正門.jpg
// North portico and its couplet facing the lotus pond:
// https://www.tsinghua.edu.cn/info/1360/1396.htm
// https://commons.wikimedia.org/wiki/File:ShuiMu_Tsinghua.jpg
// The plans follow the campus mesh and OpenStreetMap ways 659826161 and
// 1059165153–1059165167 (© OpenStreetMap contributors). Details of the
// side courts, eave painting and door inscriptions are approximations.
const gongAxis={x:-263.27,z:327.8,a:.067,c:Math.cos(.067),s:Math.sin(.067)};
function isGongHall(x,z){
 // Exclude Guyue Hall directly west of the gate and its two northern wings.
 return x< -216&&z<330&&((x> -326&&z>229)||(x> -338&&z>229&&z<269))
}
function gongCoords(x,z){
 const {x:X,z:Z,c,s}=gongAxis;
 return [(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
}
function gongHallDeck(x,z){
 if(x< -306||x> -247||z<230||z>333)return null;
 const [u,v]=gongCoords(x,z);
 // The front steps and lower garden terrace join two different walkways.
 if(Math.abs(u-1.27)<3.14&&v>=-.4&&v<=2.67)
  return v<=1.11?.82:.19+.63*(2.67-v)/1.56;
 if(Math.abs(u-.1)<13.96&&v< -90&&v> -95.21){
  if(v< -93.38&&Math.abs(u-.1)>2.54)return null;
  return v> -93.38?.76:.19+.57*(v+95.21)/1.83
 }
 if(v< -9.12&&v> -61.6&&Math.abs(u-.3)<1.62)return .14;
 return null
}
function gongHallBlocked(x,z){
 if(x< -340||x> -216||z<228||z>334)return false;
 const [u,v]=gongCoords(x,z);
 if(v>-.4&&v<3.28){
  const d=Math.abs(u-1.27);
  return (d<6.77&&v<.74)||(d<3.35&&d>2.24&&v<2.76)||Math.hypot(d-4.47,v-1.98)<.93
 }
 if(v< -90&&v> -94.9){
  const d=Math.abs(u-.1);
  if(d<14.22&&d>2.17&&v< -92.3&&v> -93.64)return true;
  if(v< -92.3&&v> -93.22&&d>1.3&&d<2.19)return true
 }
 // Wall around the eastern gardens and the gravel path along the west side.
 if(v> -62&&v< -1.3&&Math.abs(u-16.26)<.45)return true;
 if(v> -65&&v< -9&&Math.abs(u+16.5)<.47&&Math.abs(v+36)>1.35)return true;
 if(Math.abs(v+1.47)<.42&&u> -36&&u< -15.28&&Math.abs(u+25.7)>1.27)return true;
 if(v> -12.8&&v< -1.47&&Math.abs(u+36)<.4)return true;
 return false
}
function createGongHall(T,scene){
 // Three mesh chunks contain the original one-storey office proxies.
 // Remove entire triangles from the local parcel only. One chunk also
 // contains Guyue Hall and its annex, which retain their original faces.
 for(const o of scene.children){
  const g=o.geometry,p=g?.attributes.position;
  if(!p||!g.index||!g.attributes.mask||![1920,146,656].includes(p.count))continue;
  if(!isGongHall(p.getX(p.count-1),p.getZ(p.count-1)))continue;
  const indices=g.index.array;let n=0;
  for(let i=0;i<indices.length;i+=3){
   const j=indices[i];
   if(isGongHall(p.getX(j),p.getZ(j)))continue;
   indices[n++]=j;indices[n++]=indices[i+1];indices[n++]=indices[i+2]
  }
  if(!n)o.visible=false;
  g.setIndex(new T.BufferAttribute(indices.subarray(0,n),1))
 }
 const root=new T.Group(),near=new T.Group(),fine=new T.Group();
 root.name='工字厅 · 四进院落';near.name='青砖朱栏与水木清华廊';fine.name='清华园门额 · 旋子彩绘和筒瓦';
 root.position.set(gongAxis.x,0,gongAxis.z);root.rotation.y=gongAxis.a;
 root.add(near,fine);scene.add(root);
 const {PI,sin,cos}=Math,sides=[-1,1],V=T.Vector3;
 const ash=0x5d5f62,slate=0x47494c,ridge=0x616269,stone=0xb7ad99,limestone=0xe0d7c7;
 const red=0x9e251e,door=0xac2019,ox=0x6d1d17,black=0x221f1a,iron=0x48464a;
 const aqua=0x286f68,leaf=0x386156,blue=0x1d3e67,gold=0xdca249;
 const cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(.5,.5,1,14);
 const ball=new T.SphereGeometry(.5,9,6),leafBud=new T.IcosahedronGeometry(.5,0);
 const tileEnd=new T.CircleGeometry(.5,9);
 tileEnd.rotateX(-PI/2);
 const pots=new T.CylinderGeometry(.5,.32,1,24);
 const inst=new Map(),skins=new Map(),paint=new T.MeshLambertMaterial();
 const Y=new V(0,1,0);
 let tx,tz,c,s,yaw;
 function frame(x,z,a=0){tx=x;tz=z;yaw=a;c=cos(a);s=sin(a)}
 function xyz(x,y,z){return new V(tx+c*x+s*z,y,tz-s*x+c*z)}
 function part(parent,form,m,col){
  if(!inst.has(parent))inst.set(parent,new Map());
  const cache=inst.get(parent);
  if(!cache.has(form))cache.set(form,[]);
  cache.get(form).push([m,col])
 }
 function shape(x,y,z,w,h,d,col,parent=root,form=cube,axis=0){
  const m=new T.Matrix4().makeRotationY(yaw);
  if(axis)m.multiply(new T.Matrix4().makeRotationX(axis));
  m.scale(new V(w,h,d)).setPosition(xyz(x,y,z));
  part(parent,form,m,col)
 }
 function rod(a,b,size,tint,parent=fine,form=tube){
  const u=xyz(...a),v=xyz(...b),gap=v.clone().sub(u);
  const m=new T.Matrix4().compose(u.lerp(v,.5),new T.Quaternion().setFromUnitVectors(Y,gap.clone().normalize()),new V(size,gap.length()+.007,size));
  part(parent,form,m,tint)
 }
 // One procedural texture per repeated surface, all generated offline.
 function surface(w,h,draw,light=0){
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;
  draw(cv.getContext('2d'),w,h);
  const map=new T.CanvasTexture(cv);map.wrapS=map.wrapT=T.RepeatWrapping;
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
  return new T.MeshLambertMaterial({map,side:T.DoubleSide,emissiveMap:map,emissive:0xffffff,emissiveIntensity:light})
 }
 function sheet(mat,parent,pts,uv){
  if(!skins.has(mat))skins.set(mat,new Map());
  const cache=skins.get(mat);
  if(!cache.has(parent))cache.set(parent,{p:[],t:[],i:[]});
  const {p,t,i}=cache.get(parent),o=p.length/3;
  for(let j=0;j<pts.length;j++){p.push(...xyz(...pts[j]).toArray());t.push(...uv[j])}
  i.push(o,o+1,o+2);if(pts.length===4)i.push(o,o+2,o+3)
 }
 function face(mat,parent,x,y,z,w,h,rx=1,ry=1){
  sheet(mat,parent,[[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]],[[0,0],[rx,0],[rx,ry],[0,ry]])
 }
 function line(ctx,col,width,...points){
  ctx.strokeStyle=col;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(...points[0]);
  for(const p of points.slice(1))ctx.lineTo(...p);ctx.stroke()
 }
 function rect(ctx,col,...r){ctx.fillStyle=col;ctx.fillRect(...r)}
 function disc(ctx,col,x,y,r){
  ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,2*PI);ctx.fill()
 }
 let seed=212;
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const brick=surface(512,512,(g,w,h)=>{
  rect(g,'#989590',0,0,w,h);
  for(let r=0;r<16;r++)for(let j=-1;j<5;j++){
   const u=128*j+(r%2)*64,v=32*r,t=90+Math.floor(rnd()*17);
   rect(g,'rgb('+t+','+(t+2)+','+(t+6)+')',u+1,v+1,126.5,30.4);
   rect(g,'#16141a35',u+1,v+1,126,2);rect(g,'#dbd6c236',u+2,v+29,124,1)
  }
  for(let j=0;j<18500;j++)rect(g,j%2?'#ffffff0b':'#3015090d',rnd()*w,rnd()*h,rnd()*6,1.2)
 });
 const tiles=surface(512,512,(g,w,h)=>{
  rect(g,'#38383c',0,0,w,h);
  for(let i=0;i<8;i++)for(let j=0;j<6;j++){
   const x=i*64,y=j*512/6;
   const gradient=g.createLinearGradient(x,0,x+64,0);
   for(const [r,a] of [[0,'#333338'],[.22,'#666971'],[.36,'#595d63'],[.54,'#35373b'],[.66,'#27282c'],[.77,'#414247'],[1,'#45474a']])gradient.addColorStop(r,a);
   rect(g,gradient,x,y,64,512/6+.5);
   rect(g,'#15141760',x,y,64,3);rect(g,'#eee9df34',x,y+3,64,2);
   rect(g,rnd()<.48?'#e3dabb0d':'#2315040e',x,y,64,512/6)
  }
 });
 const lattice=surface(384,512,(g,w,h)=>{
  rect(g,'#501915',0,0,w,h);
  for(let j=0;j<4;j++){
   const x=96*j;
   rect(g,'#933529',x+5,1,87,508);
   rect(g,'#42605f',x+11,12,75,348);
   for(let u=0;u<4;u++)for(let i=0;i<12;i++)rect(g,(i+j)%3?'#374a49':'#384c4e',x+12+19*u,13+29*i,17,27);
   for(let i=0;i<13;i++)rect(g,'#78241b',x+10,12+i*29,76,4);
   for(let i=1;i<4;i++)rect(g,'#842820',x+10+i*19,12,4,349);
   rect(g,'#b3563f',x+6,363,83,4);
   rect(g,'#682119',x+11,376,75,118);
   rect(g,'#942f22',x+15,381,67,110)
  }
 });
 const beamArt=surface(1024,128,(g,w,h)=>{
  rect(g,'#0f3342',0,0,w,h);rect(g,'#337e62',6,5,w-12,h-10);
  rect(g,'#215181',13,10,w-26,h-20);
  for(const y of [12,116])rect(g,'#c5b983',12,y,w-24,2);
  for(let i=0;i<=16;i++){
   const x=i*64;
   for(let k=0;k<12;k++)disc(g,k%2?'#70aea0':'#36846c',x+cos(k*PI/6)*21,64+sin(k*PI/6)*21,10);
   disc(g,'#0a3552',x,64,13);disc(g,'#e0bd6c',x,64,7)
  }
  for(const s of sides){
   g.save();g.translate(512,64);g.scale(s,1);
   for(let j=0;j<3;j++)line(g,['#e7daa0','#2e7258','#c2c299'][j],5,[490,j*8-35],[362,j*8-35],[338,0],[362,35-j*8],[490,35-j*8]);
   g.restore()
  }
  rect(g,'#173a53',407,14,210,100);
  for(let j=0;j<3;j++){
   const x=442+j*70;
   for(let k=0;k<10;k++)disc(g,'#ba9562',x+cos(k*PI/5)*16,64+sin(k*PI/5)*16,9);
   disc(g,'#f6dd94',x,64,7)
  }
 },.18);
 function plaque(words,w,h,vertical=false,fore='#f7ce78',base='#163454',edge=true){
  const px=vertical?88:Math.round(430*w/h);
  return surface(Math.min(1536,px),vertical?1536:430,(g,W,H)=>{
   rect(g,base,0,0,W,H);
   if(edge){
    g.strokeStyle='#99804c';g.lineWidth=14;g.strokeRect(9,9,W-18,H-18);
    g.strokeStyle='#c38f55';g.lineWidth=3;g.strokeRect(23,23,W-46,H-46);
    for(const x of [42,W-42])for(const y of [42,H-42]){
     g.strokeStyle='#dfb068';g.strokeRect(x-10,y-10,20,20);disc(g,'#d6a14b',x,y,4)
    }
   }
   const n=words.length,size=vertical?W*.89:Math.min((W-48)/n,H*.74);
   g.textAlign='center';g.textBaseline='middle';
   g.font='bold '+size+'px STKaiti,KaiTi,"Noto Serif CJK TC","Noto Serif CJK SC",serif';
   [...words].forEach((letter,i)=>{
    const y=vertical?H*(i+.5)/n:H*.51,x=vertical?W/2:W/2+((n-1)/2-i)*size*.99;
    g.fillStyle='#361006';g.fillText(letter,x+size*.016,y+size*.02);
    g.fillStyle=fore;g.fillText(letter,x,y)
   })
  },.45)
 }
 function tablet(words,x,y,z,w,h,fore,base,vertical=false){
  shape(x,y,z,w+.092,h+.095,.105,vertical?black:ox,near);
  if(!vertical){
   shape(x,y,z+.06,w+.036,h+.036,.025,0xa46c38,near);
   for(const sign of sides)shape(x+sign*(w*.5+.048),y,z+.061,.026,h+.12,.028,gold,fine)
  }
  face(plaque(words,w,h,vertical,fore,base,!vertical),near,x,y,z+.076,w,h)
 }
 function roof(width,depth,eave,rise,ornate=false){
  // Curved hard-gable roof sections carry continuous runs of grey pan tile.
  const W=width/2,D=depth/2,N=ornate?9:5;
  const H=t=>eave+rise*(.52*t+.48*t*t);
  for(const sign of sides){
   for(let j=0;j<N;j++){
    const u=j/N,v=(j+1)/N,a=sign*D*(1-u),b=sign*D*(1-v);
    const U=width/1.728,V=Math.hypot(D,rise)/1.804;
    sheet(tiles,root,[[-W,H(u),a],[W,H(u),a],[W,H(v),b],[-W,H(v),b]],[[0,u*V],[U,u*V],[U,v*V],[0,v*V]]);
    for(const side of sides){
     const x=side*(W-.06);
     sheet(brick,root,[[x,eave-.25,a],[x,eave-.25,b],[x,H(v),b],[x,H(u),a]],[[a/1.54,0],[b/1.54,0],[b/1.54,(H(v)-eave+.25)/1.54],[a/1.54,(H(u)-eave+.25)/1.54]]);
     if(ornate)rod([x,H(u)+.056,a],[x,H(v)+.056,b],.186,ridge,near,cube)
    }
   }
   shape(0,eave-.121,D*sign,width,.237,.16,slate);
   shape(0,eave-.254,(D-.146)*sign,width-.1,.058,.32,ornate?leaf:ash,near);
   if(ornate){
    const count=Math.floor(width/.216);
    for(let k=0;k<count;k++){
     const x=(k+.5-count/2)*width/count;
     shape(x,eave-.039,sign*(D+.126),.163,.119,.163,k%3?0x636369:0x54565c,fine,tileEnd,sign*PI/2);
     shape(x,eave-.332,sign*(D-.149),.123,.114,.4,k%3?0x3c655a:0x365344,fine);
    }
    for(const side of sides){
     rod([side*(W-.075),eave+.025,sign*(D-.97)],[side*(W-.075),eave+.116,sign*(D+.2)],.196,ridge,near,cube);
     const x=side*(W-.073);
     for(let k=0;k<4;k++)shape(x,eave+.23+k*.048,sign*(D-.055-k*.246),.14,.19,.155,ash,fine,ball)
    }
   }
  }
  shape(0,eave+rise+.081,0,width+.14,.245,.353,ridge);
  if(ornate){
   shape(0,eave+rise+.232,0,width+.33,.073,.421,slate,near);
   for(const sign of sides){
    const x=sign*(W-.125);
    shape(x,eave+rise+.35,0,.42,.46,.395,slate,near);
    shape(x-sign*.1,eave+rise+.526,0,.381,.29,.328,ridge,near,ball);
    shape(x-sign*.263,eave+rise+.67,0,.227,.178,.248,ash,near,ball)
   }
  }
 }
 function col(x,y,z,h,w,level=near){
  shape(x,y+h/2,z,w,h,w,red,level,tube);
  shape(x,y+.113,z,w*1.41,.227,w*1.41,stone,level,tube);
  shape(x,y+h-.12,z,w+.132,.24,w+.08,leaf,level);
  shape(x,y+h-.025,z,w+.4,.092,w+.26,blue,level)
 }
 function screen(x,y,z,w,h){
  face(lattice,root,x,y,z,w,h);
  for(const side of sides)shape(x+side*w/2,y,z+.024,.088,h+.15,.167,ox,near);
  shape(x,y-h/2-.023,z+.051,w+.186,.102,.14,red,near);
  shape(x,y+h/2+.023,z+.051,w+.186,.102,.14,red,near)
 }
 function room(x,z,width,depth,a=0,eave=3.89,rise=1.55,ornate=false){
  frame(x,z,a);
  const d=depth/2,W=width/2;
  shape(0,.418,0,width+.133,.89,depth+.13,ash);
  shape(0,eave*.5,0,width,eave-.186,depth,ash);
  for(const side of sides){
   frame(x,z,side===1?a:a+PI);
   face(brick,root,0,eave*.5,d+.007,width,eave,width/1.54,eave/1.54);
   shape(0,.477,d+.079,width+.118,.177,.097,stone);
   shape(0,eave-.558,d+.124,width,.268,.24,ornate?aqua:ox);
   const count=Math.floor(width/3.6)|1,span=width/count;
   for(let j=0;j<count;j++){
    const u=span*(j+.5-count/2);
    if(j===(count-1)/2){
     screen(u,(eave-.34)/2,d+.083,span*.843,eave-1.21);
     shape(0,.21,d+.333,span+.21,.386,.673,stone,near);
     if(!ornate)shape(0,.083,d+.811,span+.4,.212,.351,limestone,near)
    }else screen(u,(eave+.14)/2,d+.084,span*.79,eave-1.7);
    if(ornate){
     col(u-span*.5,.343,d+.468,eave-.81,.241);
     face(beamArt,near,u,eave-.483,d+.622,span-.081,.387)
    }
   }
   if(ornate)col(W,.343,d+.468,eave-.81,.241);
   frame(x,z,a+side*PI/2);
   face(brick,root,0,(eave+.18)*.5,W+.019,depth,eave-.16,depth/1.54,eave/1.54)
  }
  frame(x,z,a);
  roof(width+.29,depth+(ornate?2.04:1.12),eave,rise,ornate)
 }
 function gardenWall(x,z,l,a){
  frame(x,z,a);shape(0,1.18,0,l,2.48,.42,ash);
  for(const sign of sides){
   frame(x,z,a+(sign<0?PI:0));face(brick,root,0,1.28,.214,l,2.13,l/1.54,2.13/1.54);
   shape(0,2.44,.14,l,.14,.33,0x4a4c4d,near,cube,.33)
  }
  shape(0,2.576,0,l,.116,.184,slate)
 }
 // Lateral courtyards measured in the frame of the north/south axis.
 // Each wing has its own ridge. The crosspiece joins only the two main halls.
 const wings=[
  [-26.13,-94.42,13.47,6.61],[-50.84,-96.77,31.24,6.28],[-63.75,-83.27,20.44,5.46,PI/2],[-52.88,-69.79,26.26,7.19],
  [33.15,-86.42,29.33,6.91],[43.36,-78.31,9.18,8.64,PI/2],
  [32.19,-67.05,23.53,7.23],[40.3,-55.78,15.6,6.88,PI/2],[31.27,-44.37,25.34,7.64],
  [-26.23,-67.91,17.63,6.75],[-40.44,-56.25,14.12,9.26,PI/2],
  [31.34,-5.04,25.97,6.65],[40.53,-23.14,29.44,7.54,PI/2],[28.83,-22.19,16.12,6.78],
  [-26.78,-41.87,19.51,7.39],[-27.89,-21.56,19.17,7.37],
  [-49.1,-16.32,17.82,8.43],[-48.53,-38.75,18.18,7.92],
  [14.47,-20.62,18.62,6.36,PI/2],[-12.27,-21.24,17.87,7.13,PI/2]
 ];
 for(const w of wings)room(...w);
 room(-.63,-37.72,23.55,7.97,0,4.76,2.08,true);
 room(.24,-66.58,26.25,10.42,0,5.02,2.32,true);
 room(.1,-85.15,27.39,10.58,0,5.02,2.32,true);
 room(.98,-75.92,9.28,7.83,PI/2,4.61,1.67);
 frame(.24,-66.58);tablet('為人民服務',0,4.372,5.98,3.07,.827,'#fbd781','#7d2117');
 // Screen walls are broken at the side entrances.
 gardenWall(16.26,-31.65,60.7,PI/2);
 gardenWall(-16.5,-51.16,27.67,PI/2);gardenWall(-16.5,-21.82,25.68,PI/2);
 gardenWall(-31.49,-1.47,9.02,0);gardenWall(-19.84,-1.47,9.23,0);
 gardenWall(-36,-7.12,11.3,PI/2);
 // Courtyard axis and stone paths are deliberately low, leaving tree trunks exposed.
 frame(0,0);
 for(const [x,z,w,d] of [[.3,-21.44,3.24,24.8],[.3,-51.55,3.24,19.9],[.38,-29.8,22,2.63],[.37,-15.87,20,2.46],[.63,-59.3,27.44,3.46]]){
  shape(x,.051,z,w,.173,d,0xada898);
  for(const q of sides)shape(x+q*(w-.16)/2,.122,z,.19,.044,d,0xc3bcae,near)
 }
 // The riverside porch is open, with white window paper behind red grilles.
 // The original three-dimensional north wall stands well behind the railings.
 frame(.1,-90.5,PI);
 shape(0,.34,1.24,27.91,.837,3.27,stone);
 for(let k=0;k<4;k++)shape(0,.436-k*.071,3.11+.457*k,5.11,.58-k*.143,.468,limestone,near);
 const whiteLattice=surface(448,512,(g,w,h)=>{
  rect(g,'#a6aaa0',0,0,w,h);
  for(let j=0;j<=10;j++)rect(g,'#811e16',j*w/10-3,0,6,h);
  for(let j=0;j<=12;j++)rect(g,'#91251a',0,j*h/12-3,w,6);
  for(const x of [4,224,444])rect(g,'#ae3626',x-6,0,12,h)
 });
 const pitch=3.894;
 for(let j=-3;j<=3;j++){
  const u=j*pitch;
  face(whiteLattice,near,u,2.649,.34,pitch-.293,2.79);
  shape(u,1.121,.326,pitch,.781,.117,red,near);
  face(beamArt,near,u,4.212,2.536,pitch,.434);
  if(j){
   const teal=0x28675b;
   shape(u,3.883,2.456,pitch-.23,.234,.16,teal,near);
   for(const q of sides){
    // Concave scroll under each beam.
    const x=u+q*(pitch*.5-.133);
    let last;
    for(let i=0;i<=9;i++){
     const a=i*PI/18,p=[x-q*.83*(1-cos(a)),3.001+.853*sin(a),2.448];
     if(last)rod(last,p,.186,teal,near,cube);
     if(i%3===0&&i<9)rod(p,[p[0],3.871,p[2]],.072,aqua,fine,cube);
     last=p
    }
   }
   // Timber balustrade, square rails and recurring nested fret.
   for(const y of [1.02,1.63,1.84])shape(u,y,2.578,pitch,.094,.107,red,near);
   shape(u,1.805,2.58,pitch,.083,.13,ox,near);
   for(let k=0;k<7;k++){
    const v=u+(k-3)*.506;
    shape(v,1.334,2.578,.073,.624,.073,red,fine);
    if(k<6)for(const q of sides)shape(v+.253,1.329+q*.145,2.578,.383,.059,.073,red,fine)
   }
  }
 }
 for(let j=-4;j<4;j++){
  const u=(j+.5)*pitch;
  col(u,.761,2.48,3.511,.268,root);
  shape(u,4.365,2.478,.69,.172,.439,aqua,near);
  shape(u,4.13,2.606,.238,.22,.097,blue,near)
 }
 shape(0,4.647,1.55,27.92,.18,3.38,0x284c42);
 shape(0,4.228,2.332,27.48,.462,.355,blue);
 shape(0,4.462,2.529,27.72,.071,.142,red,near);
 shape(0,4.071,2.547,27.53,.059,.097,red,near);
 for(const sign of sides)shape(sign*13.8,4.927,1.641,.237,.136,3.421,ash,near,cube,.222);
 sheet(tiles,root,[[-13.96,4.728,3.26],[13.96,4.728,3.26],[13.96,5.61,-.36],[-13.96,5.61,-.36]],[[0,0],[16,0],[16,2.03],[0,2.03]]);
 shape(0,4.645,3.212,27.92,.158,.129,slate);
 for(let i=-64;i<=64;i++)shape(i*.216,4.659,3.349,.178,.124,.178,i%3?ash:ridge,fine,tileEnd,PI/2);
 for(let i=-44;i<=44;i++)shape(i*.308,4.511,3.003,.139,.133,.646,leaf,fine);
 tablet('水木清華',0,3.79,2.683,2.49,1.071,'#f3e1a9','#0e2143');
 tablet('檻外山光歷春夏秋冬萬千變幻都非凡境',pitch/2,2.531,2.628,.232,2.768,'#e8cf86','#0a161a',true);
 tablet('窗中雲影任東西南北去來澹蕩洵是仙居',-pitch/2,2.531,2.628,.232,2.768,'#e8cf86','#0a161a',true);
 // South gate. A high central three-bay building stands between two
 // lower wings. The red door is recessed behind the porch columns.
 const entry=1.27;
 for(const [x,w] of [[-10.347,9.88],[11.795,7.46]]){
  frame(x,-4.96);
  shape(0,1.855,0,w,3.787,8.24,ash);
  for(const sign of sides){
   frame(x,-4.96,sign===1?0:PI);
   face(brick,root,0,1.991,4.14,w,3.736,w/1.54,2.43);
   shape(0,.479,4.171,w,.57,.11,0x505255);
   shape(0,.812,4.197,w,.108,.19,0x7e7f7b,near);
   shape(0,3.622,4.224,w,.125,.136,0x515252,near);
   for(let i=-1;i<=1;i++)screen(i*w*.314,2.046,4.193,w*.225,1.86)
  }
  frame(x,-4.96);roof(w+.234,9.348,3.93,1.77)
  for(const sign of sides){
   frame(x,-4.96,sign*PI/2);face(brick,root,0,1.919,w/2+.015,8.24,3.829,5.35,2.49)
  }
 }
 frame(entry,-4.42);
 roof(13.66,11.45,4.927,2.367,true);
 shape(0,2.395,-.477,13.453,4.741,7.996,ash);
 frame(entry,-8.927,PI);
 face(brick,root,0,2.441,0,13.41,4.827,8.71,3.13);
 for(let i=-1;i<=1;i++){screen(i*4.29,2.347,.072,3.729,2.76);col(i*4.29-2.145,.181,.537,4.072,.267)}
 col(6.435,.181,.537,4.072,.267);
 for(const side of sides){
  frame(entry,-4.42,side*PI/2);face(brick,root,0,2.414,6.73,9.47,4.826,6.15,3.13)
 }
 frame(entry,0);
 // Long grey cheek walls, sills and stepped brick cornices.
 for(const side of sides){
  const x=4.46*side;
  shape(side*6.471,.248,.486,.49,.498,.494,stone,near,tube);
  shape(x,2.45,-.511,4.488,4.845,1.594,ash);
  face(brick,root,x,2.443,.292,4.472,4.747,2.906,3.082);
  shape(x,.528,.328,4.49,.564,.104,0x57585b);
  shape(x,.837,.375,4.54,.102,.167,0x858482,near);
  shape(x,3.647,.375,4.516,.112,.173,0x515356,near);
  face(brick,near,x,4.134,.363,4.42,.797,2.87,.517);
  // Each bay has a stone foundation and a low doorway cheek.
  shape(side*2.673,.378,.911,.785,.864,2.039,stone);
  shape(side*2.713,.86,.975,.824,.193,2.228,limestone);
  shape(side*2.756,.649,2.299,.752,.226,1.258,stone,near,cube,.6);
  for(let i=0;i<7;i++){
   const rise=.735-.058*i;
   shape(side*2.758,rise/2,2.004+.115*i,.704,rise,.123,stone,near)
  }
  col(side*2.21,.822,.532,3.586,.316,root);
  col(side*6.471,.482,.51,3.92,.291,root);
  shape(side*2.07,2.044,-.112,.499,2.776,1.772,ox);
  shape(side*2.075,2.118,.799,.413,2.603,.072,red);
  shape(side*1.791,2.116,.022,.192,2.642,.627,red);
  shape(side*1.68,2.082,.29,.041,2.544,.071,ox,near);
  shape(side*.839,2.103,-.109,1.657,2.645,.154,door);
  // Round brass escutcheons and drop rings on the paired doors.
  const x0=side*.237;
  shape(x0,2.237,-.017,.281,.079,.281,0xa96d2c,near,tube,PI/2);
  shape(x0,2.237,.028,.227,.066,.227,gold,near,tube,PI/2);
  shape(x0,2.239,.086,.117,.111,.128,0xc78629,near,ball);
  for(let i=0;i<14;i++){
   const pt=k=>[x0+.091*cos(k*PI/7),2.146+.104*sin(k*PI/7),.129];
   rod(pt(i),pt(i+1),.026,0xb77724)
  }
  for(const f of [-1,1]){
   shape(x+f*1.946,2.15,.314,.047,2.88,.064,0x5d5d5f,near);
   shape(x,2.15+f*1.45,.331,3.96,.045,.044,0x7b7c7b,near)
  }
 }
 // Platform, risers, stone drum supports, eave ties.
 shape(0,.47,-.048,5.28,.664,2.366,stone);
 shape(0,.746,.251,5.32,.146,1.839,limestone);
 for(let j=0;j<4;j++){
  const y=.82-(j+1)*.143,z=1.286+j*.387;
  shape(0,y/2,z,4.74,y,.421,stone);
  shape(0,y-.018,z+.008,4.748,.052,.444,0xc9bcaa,near);
  for(let i=-1;i<=1;i++)shape(1.176*i,y+.009,z,.009,.004,.386,0x897d6c,fine)
 }
 for(const side of sides){
  const x=1.934*side;
  shape(x,1.043,.423,.429,.447,.637,limestone,near);
  shape(x,1.321,.508,.386,.235,.387,stone,near,ball);
  shape(x,1.431,.504,.284,.102,.31,limestone,fine)
 }
 for(const [y,z,w,h,d,co] of [[.941,.069,3.48,.233,.195,0x852018],[3.293,.417,4.32,.293,.744,door],
   [3.498,.58,4.187,.18,.455,ox],[3.947,.245,4.481,.986,.589,0x911e18],
   [4.123,.483,13.214,.354,.47,leaf],[4.452,.664,13.432,.236,.337,blue],
   [4.674,.93,13.558,.215,.645,0x286352],[4.725,1.136,13.53,.065,.21,0x508367]]){
  shape(0,y,z,w,h,d,co)
 }
 for(const x of [-1.37,-.872,.872,1.37]){
  shape(x,3.387,.84,.167,.169,.185,ox,near);
  shape(x,3.387,.943,.135,.139,.033,0xba552b,near)
 }
 for(let j=-1;j<=1;j++){
  face(beamArt,near,j*4.34,4.168,.738,4.294,.377);
  face(beamArt,fine,j*4.34,4.482,.84,4.32,.179)
 }
 for(const x of [-6.478,-2.21,2.21,6.478]){
  for(let i=0;i<3;i++)shape(x,3.818+.145*i,.692,.372+i*.297,.15,.269,[blue,leaf,aqua][i],near);
  shape(x,4.188,.883,.359,.254,.174,leaf,near);
  shape(x,4.181,.987,.113,.066,.115,gold,fine,tube,PI/2)
 }
 tablet('清華園',0,4.003,.994,1.831,1.205,'#ecb85d','#531e19');
 for(const sign of sides){
  shape(sign*.731,4.651,.897,.173,.411,.188,0x55261e,near);
  shape(sign*.741,4.766,1.008,.096,.117,.069,gold,fine,ball);
  const x=3.822*sign;
  shape(x,3.521,.522,.674,.81,.196,0x272329,near);
  shape(x,3.529,.636,.557,.654,.063,0x85735f,near);
  shape(x,3.494,.697,.451,.511,.174,0xffdb9c,near,ball);
  for(const h of [3.189,3.779])shape(x,h,.704,.636,.058,.239,black,fine)
 }
 // Two marble planters with individual leaves and small flower clusters.
 function planter(x,z){
  for(const [h,r,b,col,form] of [[.24,.77,.426,stone,tube],[.501,.636,.132,limestone,tube],[.651,.481,.238,stone,tube],[.969,1.137,.508,limestone,pots],[1.206,1.164,.097,stone,tube],[1.251,1.044,.065,0x493623,tube]]){
   shape(x,h,z,r,b,r,col,near,form)
  }
  for(let i=0;i<75;i++){
   const a=2.4*i,r=.588*Math.sqrt(rnd()),u=x+cos(a)*r,v=z+sin(a)*r,h=1.333+.46*(1-r)+rnd()*.103;
   shape(u,h-.201,v,.236,.395,.213,[0x536b23,0x6b811c,0x254415,0x405b13][i%4],fine,leafBud,a);
   if(i%5!==0)shape(u,h,v,.135,.094,.123,[0xdac23d,0xe7791d,0xcd3833,0xd83526][i%4],fine,leafBud)
  }
 }
 for(const side of sides)planter(4.47*side,1.98);
 for(const [surfaceMat,bucket] of skins){
  for(const [level,{p,t,i}] of bucket){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(t,2));g.setIndex(i);g.computeVertexNormals();
   const m=new T.Mesh(g,surfaceMat);m.castShadow=surfaceMat===tiles||surfaceMat===brick;m.receiveShadow=true;level.add(m)
  }
 }
 for(const [parent,cache] of inst)for(const [form,batch] of cache){
  const m=new T.InstancedMesh(form,paint,batch.length),colour=new T.Color();
  batch.forEach(([matrix,col],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,colour.setHex(col))});
  m.castShadow=parent!==fine;m.receiveShadow=true;m.computeBoundingSphere();parent.add(m)
 }
 return {update(x,z,bird,quality='high'){
  const d=(x+266)**2+(z-282)**2,high=quality==='high';
  root.visible=bird||d<(high?1080:460)**2;
  near.visible=(!bird&&d<(high?276:163)**2)||(bird&&d<230**2);
  fine.visible=!bird&&d<(high?144:107)**2
 }}
}
if(typeof module!=='undefined'&&module.exports)module.exports={createGongHall,isGongHall,gongHallBlocked,gongHallDeck,gongCoords};
