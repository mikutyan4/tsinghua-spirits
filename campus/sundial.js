// 1920 graduating class sundial, on the south edge of the auditorium lawn.
// Object coordinates are metres, +Z south. Beijing equatorial dial at 40° N.
// The two mapped points at the south edge are about 1.7 m apart. Use the
// middle, with a single apron joining the path instead of a strip of lawn.
const dialApron={x:-134.4,z:358.3,half:3.24,back:2.4,front:3.84,level:.166,base:.237};
function onDialPaving(x,z,margin=0){
 const a=dialApron,v=z-a.z;
 return Math.abs(x-a.x)<=a.half+margin&&v>=-a.back-margin&&v<=a.front+margin
}
function sundialDeck(x,z){
 if(!onDialPaving(x,z))return null;
 const a=dialApron,r=Math.max(Math.abs(x-a.x),Math.abs(z-a.z));
 if(r<=1.36)return a.base+.035;
 if(r<=1.68)return a.base-.009;
 return a.level
}
function sundialBlocked(x,z){
 const u=Math.max(0,Math.abs(x-dialApron.x)-.96),v=Math.max(0,Math.abs(z-dialApron.z)-.96);
 return u*u+v*v<.34*.34
}
function createSundial(T,scene,d){
 const root=new T.Group();root.position.set(dialApron.x,dialApron.base,dialApron.z);root.name='庚申级纪念日晷 · 行胜于言';scene.add(root);
 const p=[],n=[],c=[],uv=[],idx=[],V=T.Vector3,pi=Math.PI,tau=pi*2;
 const marble=0xe0d6c4,sun=0xf4ead8,stone=0xc9bea9,age=0xb7a999,groove=0x948677,gilt=0xc8994c;
 let face=0;

 function add(g,col,x=0,y=0,z=0,a=0,b=0,q=0,w=1,h=1,l=1){
  const offset=p.length/3,clr=new T.Color(col),pos=g.attributes.position,norm=g.attributes.normal;
  const m=new T.Matrix4().compose(new V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(a,b,q)),new V(w,h,l));
  m.premultiply(new T.Matrix4().makeRotationY(face));const mn=new T.Matrix3().getNormalMatrix(m);
  const pt=new V(),no=new V();
  for(let j=0;j<pos.count;j++){
   pt.fromBufferAttribute(pos,j).applyMatrix4(m);no.fromBufferAttribute(norm,j).applyNormalMatrix(mn);
   p.push(pt.x,pt.y,pt.z);n.push(no.x,no.y,no.z);uv.push(1.12*(pt.x+pt.z*.83),1.12*(pt.y+pt.z*.41));
   c.push(clr.r,clr.g,clr.b);
  }
  if(g.index){for(let j of g.index.array)idx.push(j+offset)}else for(let j=0;j<pos.count;j++)idx.push(j+offset)
 }
 // Chamfered square sections joined with setbacks and cyma mouldings.
 function base(rows){
  function ring([y,r,k]){
    const pts=[];
    for(let f=0;f<4;f++)for(const x of [k-r,r-k])pts.push(new V(x,y,r).applyAxisAngle(new V(0,1,0),pi/2*f));return pts
  }
  for(let j=1;j<rows.length;j++){
   const lo=ring(rows[j-1]),hi=ring(rows[j]),g=new T.BufferGeometry(),a=[];
   for(let k=0;k<8;k++){const t=(k+1)%8;for(const v of [lo[k],lo[t],hi[t],lo[k],hi[t],hi[k]])a.push(v.x,v.y,v.z)}
   g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.computeVertexNormals();add(g,rows[j][3]||marble)
  }
 }
 // One batched surface for the low plinth, square flags joining the campus path.
 // Slightly recessed joints, perimeter edging and a shallow bevel catch light.
 const a=dialApron;
 function pavingQuad(A,B,C,D,tint){
  const start=p.length/3,col=new T.Color(tint);
  const normal=new V().subVectors(B,A).cross(new V().subVectors(C,A)).normalize();
  for(const point of [A,B,C,D]){
   p.push(point.x,point.y,point.z);
   uv.push(point.x*.84,point.z*.84);n.push(normal.x,normal.y,normal.z);
   const k=.78+.22*Math.min(1,Math.max(0,Math.max(Math.abs(point.x),Math.abs(point.z))-1.6)*2);
   c.push(col.r*k,col.g*k,col.b*k)
  }
  idx.push(start,start+1,start+2,start,start+2,start+3)
 }
 const slabs=[0xc7c6c0,0xc2c2bd,0xbebfbd,0xc4c4bf,0xc9c8c3,0xc6c7c6];
 function flag(x0,x1,z0,z1,border,tile){
  function corners(inset,drop){
   const y=a.level-a.base-drop;
   return [new V(x0+inset,y,z0+inset),new V(x0+inset,y,z1-inset),
    new V(x1-inset,y,z1-inset),new V(x1-inset,y,z0+inset)]
  }
  const lower=corners(0,.19),joint=corners(0,.009),top=corners(.008,0);
  pavingQuad(...top,border?0xaaa9a4:slabs[tile%slabs.length]);
  for(let j=0;j<4;j++){
   const k=(j+1)%4;
   pavingQuad(joint[j],joint[k],top[k],top[j],j%2?0x999995:0xb2afa6);
   if(border)pavingQuad(lower[j],lower[k],joint[k],joint[j],0x948f83)
  }
 }
 // Border courses around the square.
 const cuts=[-3.24,-3.06,-2.41,-1.76,-1.11,-.93,-.31,.31,.93,1.11,1.76,2.41,3.06,3.24];
 const rows=[-a.back,-a.back+.18,...Array.from({length:9},(_,i)=>-2.22+(i+1)*.588),a.front-.18,a.front];
 for(let j=0;j<rows.length-1;j++)for(let i=0;i<cuts.length-1;i++){
  const border=i===0||i===cuts.length-2||!j||j===rows.length-2;
  flag(cuts[i],cuts[i+1],rows[j],rows[j+1],border,(i*7+j*13+i*j*3)%19)
 }
 base([[-.157,1.68,.04],[-.047,1.68,.04,age],[-.034,1.69,.04,stone],
  [-.019,1.69,.04,marble],[-.009,1.677,.04,sun],[-.009,1.35,.023,stone]]);
 base([[-.045,1.36,.022],[.02,1.36,.022,age],[.035,1.347,.022,stone],[.035,.94,.024,stone],
 [.075,.94,.024,age],[.093,.96,.024,stone],[.116,.96,.024],[.133,.944,.024,sun],[.23,.944,.024,stone],
 [.246,.92,.023,groove],[.338,.92,.023,stone],[.37,.87,.024],[.383,.85,.024,groove],
 [.503,.85,.024,stone],[.534,.89,.024,age],[.613,.925,.024,stone],[.624,.935,.024,age],[.73,.935,.024],
 [.744,.921,.024,sun],[.744,.772,.15,stone],[.754,.772,.15,age],[.993,.772,.15,stone],[1.033,.736,.14],
 [1.132,.708,.14],[1.147,.70,.14,groove],[1.147,.747,.146,stone],[1.18,.785,.15],[1.241,.79,.15],[1.33,.776,.15],
 [1.49,.704,.145],[1.65,.621,.127],[1.81,.554,.114],[1.97,.506,.1],[2.13,.479,.086],[2.29,.465,.082],[2.37,.449,.082],
 [2.413,.415,.063],[2.417,.387,.038,groove],[2.445,.386,.038,age],[2.449,.437,.009,groove],[2.46,.45,.009],
 [2.615,.45,.009],[2.63,.435,.009,sun],[2.63,.004,.001]]);
 const ball=new T.SphereGeometry(1,9,6);
 function petal(x,y,z,w,h,b,clr,a=0){add(ball,clr,x,y,z,0,0,a,w,h,b)}
 const curve=[[1.15,.75],[1.18,.785],[1.241,.79],[1.33,.776],[1.49,.704],[1.65,.621],[1.81,.554],[1.97,.506],[2.13,.479],[2.29,.465],[2.37,.449],[2.413,.415]];
 function f(y){for(let i=1;i<curve.length;i++){const [b,r]=curve[i],[a,l]=curve[i-1];if(y<b)return l+(r-l)*(y-a)/(b-a)}return .415}
 function relief(pts,r,col,z=.017){
   const path=new T.CatmullRomCurve3(pts.map(([x,y])=>new V(x,y,f(y)+z)));
   add(new T.TubeGeometry(path,Math.ceil(1.6*pts.length),r,6,false),col)
 }
 function label(g,draw){
    const can=document.createElement('canvas');can.width=1024;can.height=1024;
    draw(can.getContext('2d'));
    const tex=new T.CanvasTexture(can);tex.anisotropy=4;tex.colorSpace=T.SRGBColorSpace;
    const m=new T.Mesh(g,new T.MeshLambertMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));
    m.receiveShadow=true;root.add(m);return m;
 }
 function engraving(j){
  const g=new T.PlaneGeometry(.54,.536,1,30),pts=g.attributes.position;
  for(let i=0;i<pts.count;i++){
   const y=pts.getY(i)+1.683;
   pts.setXYZ(i,pts.getX(i),y,f(y)+.029)
  }
  g.computeVertexNormals();
  const mesh=label(g,ctx=>{
    ctx.textAlign='center';ctx.textBaseline='middle';
    const chinese=j===0||j===1;
    for(const [offset,t] of [[-6,'#fff5dc'],[6,'#54412b'],[0,'#b78436']]){
     ctx.fillStyle=t;
     if(chinese){
       ctx.font='bold 375px "STKaiti","KaiTi","Kaiti SC","Noto Serif CJK SC",serif';
       const characters=j===0?'於行言勝':'級庚立申';
       for(let k=0;k<4;k++)ctx.fillText(characters[k],320+384*(k%2),338+368*Math.floor(k/2)+offset);
     }else{
       ctx.font='bold 189px Georgia,serif';
       const lines=j===2?['FACTA','NON','VERBA']:['CLASS','1920'];
       lines.forEach((s,k)=>ctx.fillText(s,512,512+205*(k-(lines.length-1)*.5)+offset,820));
     }
    }
  });mesh.rotation.y=face;
 }
 for(let j=0;j<4;j++){
   face=j*pi/2;
   for(let k=-6;k<=6;k++){
    let x=.137*k;
    for(let h of [0,1]){
      const y=h?.567:.292;
      petal(x,y,h?.908:.92,.066,.054,.032,marble);
      petal(x,y,h?.933:.947,.047,.042,.013,stone);
      petal(x,y+(h?.009:-.009),h?.938:.952,.034,.034,.012,sun);
    }
   }
   const oval=[];
   for(let k=0;k<=48;k++){let a=k/48*tau;oval.push([.307*Math.cos(a)*(1-.11*Math.sin(a)),1.682+.335*Math.sin(a)])}
   relief(oval,.027,age,.008);relief(oval,.014,sun,.032);
   engraving(j);
   for(const sign of [-1,1]){
     function vine(pts,r,clr,z){relief(pts.map(([x,y])=>[x*sign,y]),r,clr,z)}
     const scroll=[[.105,2.344],[.088,2.326],[.067,2.35],[.11,2.38],[.165,2.357],[.224,2.32],[.293,2.334],[.36,2.295],[.374,2.18],[.39,2.015],[.438,1.83],[.506,1.635],[.607,1.424],[.61,1.278],[.556,1.204],[.462,1.202],[.415,1.272],[.45,1.341],[.509,1.342],[.536,1.297],[.497,1.262],[.469,1.283]];
     vine(scroll,.062,age,.006);vine(scroll,.044,marble,.047);vine(scroll,.019,sun,.075);
     vine([[.12,1.27],[.195,1.235],[.25,1.242],[.325,1.352],[.402,1.422],[.49,1.438],[.575,1.387]],.029,stone,.03);
     vine([[.29,1.71],[.325,1.607],[.287,1.454],[.2,1.338],[.232,1.304],[.323,1.424],[.429,1.481]],.016,sun,.047);
     vine([[.115,2.256],[.188,2.243],[.244,2.283],[.31,2.272],[.328,2.202],[.293,2.078],[.302,1.967],[.35,1.901]],.026,stone,.04);
     vine([[.16,2.233],[.17,2.142],[.119,2.083],[0,2.065]],.022,sun,.05);
     petal(.103*sign,2.345,.52,.044,.045,.027,gilt);
     petal(.49*sign,1.291,.866,.043,.045,.022,0xd2af79);
     petal(.093*sign,1.268,.822,.043,.047,.05,0xd2af79)
   }
   for(let k=-2;k<=2;k++)petal(k*.043,2.182,f(2.18)+.075-.007*k*k,.043,.096-.005*k*k,.043,k%2===0?marble:stone,.14*k);
   for(let k=-3;k<=3;k++)petal(k*.035,1.183,.811,.015,.039,.026,marble,.12*k);
   petal(0,1.273,.831,.048,.052,.044,0xd2af79);
 }
 face=0;
 petal(0,2.69,0,.30,.116,.276,stone);
 for(let k=-3;k<=3;k++)petal(k*.069,2.691,.209,.058,.093,.055,marble,-k*.16);
 for(let s of [-1,1]){
   const curl=[];for(let j=0;j<=28;j++){let a=j*.325,r=.012+.0016*j;curl.push(new V(s*(.254+r*Math.cos(a)),2.794+r*Math.sin(a),.048))}
   curl.push(new V(s*.23,2.711,.103),new V(s*.3,2.64,.141));
   add(new T.TubeGeometry(new T.CatmullRomCurve3(curl),42,.017,8),marble);
 }
 const tilt=-50*pi/180,cy=2.944;
 function axis(rt,rb,h,offset,col,N=72){
    add(new T.CylinderGeometry(rt,rb,h,N),col,0,cy+Math.cos(tilt)*offset,Math.sin(tilt)*offset,tilt)
 }
 axis(.345,.345,.084,0,stone);axis(.335,.345,.012,.048,marble);axis(.345,.335,.012,-.048,0xc3b6a1);
 for(let s of [-1,1]){
  axis(.053,.053,.025,.06*s,0x7f5735,20);
  axis(.029,.029,.05,.07*s,0xb18851,20);
  axis(s<0?.009:.017,s<0?.017:.009,.295,.22*s,0x987040,16);
  axis(s<0?.009:.0005,s<0?.0005:.009,.06,.397*s,0xae8a55,16);
 }
 const dial=label(new T.CircleGeometry(.333,80),ctx=>{
   if(!ctx.arc)return;
   ctx.strokeStyle='#6d6153';ctx.fillStyle='#584b3d';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='58px serif';
   for(let r of [312,353,423,446]){ctx.beginPath();ctx.arc(512,512,r,0,tau);ctx.lineWidth=3;ctx.stroke()}
   for(let k=0;k<96;k++){
    let a=k*tau/96,u=Math.sin(a),v=-Math.cos(a),r=k%4?424:k%8?353:312;
    ctx.beginPath();ctx.moveTo(512+u*r,512+v*r);ctx.lineTo(512+u*446,512+v*446);ctx.lineWidth=k%4?1.5:3;ctx.stroke();
    if(k%8===0)ctx.fillText('子丑寅卯辰巳午未申酉戌亥'[k/8],512+u*388,512+v*388)
   }
 });
 dial.rotation.x=tilt-pi/2;dial.position.set(0,cy+.055*Math.cos(tilt),.055*Math.sin(tilt));
 const g=new T.BufferGeometry();for(let [key,val,size] of [['position',p,3],['normal',n,3],['color',c,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(val,size));
 g.setIndex(idx);
 const grain=new Uint8Array(256*256*4);let seed=1920;
 for(let i=0;i<grain.length;i+=4){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const a=seed>>>24;
   grain[i]=grain[i+1]=grain[i+2]=a<6?125+a*9:222+(a>>3);grain[i+3]=255}
 const tex=new T.DataTexture(grain,256,256);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
 const model=new T.Mesh(g,new T.MeshLambertMaterial({map:tex,vertexColors:true,side:T.DoubleSide}));model.castShadow=model.receiveShadow=true;root.add(model);
 return {update(x,z,bird){root.visible=bird||(x-dialApron.x)**2+(z-dialApron.z)**2<210*210}}
}
