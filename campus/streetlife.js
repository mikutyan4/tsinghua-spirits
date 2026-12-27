// Street furniture follows the tangents of the surveyed bike rows and riverbank.
// One immutable instance buffer per neighborhood. Labels are loaded only nearby.
function createStreetLife(T,scene,d,sidewalk,at){
 const districts=[],obstacles=[],box=new T.BoxGeometry(),mat=new T.MeshLambertMaterial();
 const M=new T.Matrix4(),A=new T.Matrix4(),v=new T.Vector3(),c=new T.Color(),r=Math.PI/180;
 const iron=0x394744,black=0x273234,brass=0xb18d58,cap=0x748787,stone=0xb2aea2;
 let group,items,tx,tz,X,Z,Y;
 function area(name,x,z,range){
  group=new T.Group();group.name=name;group.visible=false;scene.add(group);items=[];
  districts.push({group,x,z,range,labels:[]});
 }
 function finish(){
  const mesh=new T.InstancedMesh(box,mat,items.length);
  for(let i=0;i<items.length;i++){
   mesh.setMatrixAt(i,items[i][0]);mesh.setColorAt(i,c.setHex(items[i][1]))
  }
  mesh.castShadow=mesh.receiveShadow=true;mesh.name=group.name;mesh.computeBoundingSphere();group.add(mesh)
 }
 function origin(x,y,z,bearing){
  X=x;Z=z;Y=y;tx=Math.cos(bearing*r);tz=Math.sin(bearing*r);
 }
 function position(u,h,w){return [X+tx*u-tz*w,Y+h,Z+tz*u+tx*w]}
 function obstacle(u,w,s,d){
  const [x,,z]=position(u,0,w);
  obstacles.push([x,z,tx,tz,s*.5+.17,d*.5+.17])
 }
 function part(u,h,w,a,b,l,col,roll=0,tilt=0){
  M.makeRotationY(-Math.atan2(tz,tx));
  if(roll)M.multiply(A.makeRotationX(roll));
  if(tilt)M.multiply(A.makeRotationZ(tilt));
  M.scale(v.set(a,b,l));M.setPosition(...position(u,h,w));
  items.push([M.clone(),col])
 }
 function panel(u,h,w,width,height,factory){
  const label=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshLambertMaterial());
  label.position.set(...position(u,h,w));label.rotation.y=-Math.atan2(tz,tx);
  label.receiveShadow=true;label.visible=false;group.add(label);
  districts[districts.length-1].labels.push({label,factory})
 }
 function texture(W,H,paint){
  const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
  const g=canvas.getContext('2d');
  function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
  function text(label,x,y,size,color,font='sans-serif'){
   g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';
   g.font='bold '+size+'px '+font;g.fillText(label,x,y)
  }
  function circle(x,y,R,color){
   g.fillStyle=color;g.beginPath();g.arc(x,y,R,0,Math.PI*2);g.fill()
  }
  paint(g,rect,text,circle);
  const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
 }
 let parkMap;
 function parking(){
  return parkMap||(parkMap=texture(512,112,(g,rect,text,circle)=>{
   rect(0,0,512,112,'#f1f4e6');rect(5,5,502,102,'#275562');
   text('P',49,61,81,'#fff');rect(94,21,3,70,'#dbe6d8');
   text('自行车停放处',299,58,54,'#fff')
  }))
 }
 function canopy(x,z,y,a,length,n){
  // Front is local +Z. The rolled metal ribs run over the cantilever arms.
  origin(x,y,z,a);
  const L=length/2,D=1.17,slope=w=>2.52+.055*w-.151*w*w;
  const beam=(u,w,q,width,height,col,shift=0)=>{
   const dh=slope(q)-slope(w);
   part(u,(slope(w)+slope(q))/2+shift,(w+q)*.5,width,height,Math.hypot(dh,q-w)+.006,col,-Math.atan2(dh,q-w))
  };
  for(let i=0;i<10;i++){
   const w=-D+i*D/5,q=w+D/5;
   beam(0,w,q,length,.035,i%2===0?0x6d9694:0x739997)
  }
  for(const sign of [-1,1]){
   const w=D*sign;part(0,slope(w)-.041,w,length+.14,.135,.071,iron);
   part(0,slope(w)+.024,w,length+.17,.021,.093,cap)
  }
  for(let i=0;i<=n*3;i++){
   const u=-L+i*length/(n*3),main=i%3===0;
   for(let j=0;j<5;j++){
    const w=-D+j*D*.4;
    beam(u,w,w+D*.4,main?.062:.029,main?.098:.035,main?iron:cap,main?-.016:.019)
   }
   if(!main)continue;
   const post=u*(1-.15/L),w=-.83;
   part(post,.056,w,.24,.32,.245,stone);
   part(post,.224,w,.182,.04,.185,black);
   part(post,1.30,w,.096,2.21,.105,iron);
   part(post,2.293,-.014,.082,.098,2.13,iron,-.039);
   part(post,2.022,-.335,.068,.068,1.11,iron,-.478);
   part(post,1.724,w,.124,.13,.137,black);
   part(post,.795,w,.113,.061,.122,brass);
  }
  part(0,.366,-.88,length-.18,.051,.052,cap);
  part(0,.704,-.88,length-.18,.041,.042,cap);
  part(0,.05,-.875,length-.12,.171,.14,stone);
  part(0,2.211,D+.048,1.405,.317,.063,black);
  for(let side of [-1,1])part(.565*side,2.35,D+.038,.039,.132,.029,black);
  panel(0,2.212,D+.081,1.37,.298,parking);
  obstacle(0,-.29,length-.18,1.35)
 }
 function poster(title,topics){
  return texture(1024,448,(g,rect,text,circle)=>{
   const paper='#f5edda',plum='#533251',green='#245854',red='#9f4238';
   rect(0,0,1024,448,'#b8ac89');rect(0,0,1024,94,plum);
   text(title,512,50,52,paper,'"Songti SC","Noto Serif CJK SC",serif');
   const inks=[green,red,'#2d4658',plum];
   for(let i=0;i<4;i++){
    const ink=inks[i];g.save();g.translate(137+i*250,271);g.rotate([.026,-.04,.025,-.015][i]);
    rect(-109,-145,227,306,'#84785e');rect(-113,-149,227,306,paper);
    rect(-103,-139,207,176,ink);g.save();g.beginPath();g.rect(-103,-139,207,176);g.clip();
    if(i===0){
     circle(46,-84,31,'#e9b971');
     for(let j=0;j<4;j++){
      g.fillStyle=['#a2bab4','#7d9d96','#437379','#2e4950'][j];
      g.beginPath();g.moveTo(-115,50);
      for(let x=-115;x<=115;x+=4)g.lineTo(x,-65+26*j+21*Math.cos(j*2.5+x*.028)+7*Math.sin(j*4+x*.041));
      g.lineTo(115,50);g.fill()
     }
    }else if(i===1){
     for(let j=0;j<7;j++){
      g.beginPath();g.arc(-89,-126,63+23*j,0,Math.PI*.5);
      g.lineWidth=j===5?11:3;g.strokeStyle=j===5?'#efb869':paper;g.stroke()
     }
    }else if(i===2){
     circle(0,-55,69,'#dfb872');
     for(let j=-3;j<=3;j++){
      g.save();g.translate(j*23,14);g.rotate(j*.16);
      rect(-10,-112+Math.abs(j)*9,18,142,'#ebdec1');rect(-8,-81+Math.abs(j)*8,14,5,ink);g.restore()
     }
    }else{
     for(let j=0;j<10;j++){
      g.save();g.translate(0,-47);g.rotate(j*Math.PI/5);
      g.fillStyle=j%2?'#f5d397':'#c48082';g.beginPath();g.ellipse(0,43,13,37,0,0,Math.PI*2);g.fill();g.restore()
     }
     circle(0,-47,13,paper)
    }
    g.restore();
    text(topics[i][0],0,79,39,ink);
    text(topics[i][1],0,126,22,ink);
    circle(0,-140,5,'#39302b');g.restore()
   }
  })
 }
 function board(x,z,y,a,title,topics){
  origin(x,y,z,a);
  for(const s of [-1,1]){
   const u=1.336*s;part(u,1,0,.107,2.25,.116,iron);
   part(u,.105,0,.24,.315,.29,stone);part(u,.269,0,.188,.05,.206,black);
   part(u,.566,0,.114,.042,.122,brass);
   part(u,2.15,0,.076,.055,.535,iron);
   part(u,2.06,.102,.037,.038,.24,cap,-.75)
  }
  part(0,1.415,0,2.64,1.202,.099,black);
  for(const side of [-1,1]){
   part(0,1.415+.58*side,.043,2.65,.064,.088,cap);
   part(1.278*side,1.415,.053,.049,1.125,.073,cap)
  }
  part(0,2.201,0,3.044,.074,.658,iron);
  part(0,2.251,0,3.103,.035,.692,cap);
  part(0,2.16,.298,3.04,.027,.029,brass);
  panel(0,1.415,.051,2.516,1.102,()=>poster(title,topics));
  obstacle(0,0,2.85,.25)
 }
 function bench(x,z,a,books=false){
  origin(x,.16,z,a);
  part(0,-.118,0,2.254,.235,.972,0x8d897c);
  for(let j=-2;j<=2;j++)part(j*.45,-.008,0,.442,.04,.979,j%2?0xb6af9d:0xbcb6a5);
  for(const side of [-1,1]){
   const u=side*.765;
   for(const f of [-1,1]){
    part(u,.051,.165*f,.14,.084,.129,black);
    part(u,.224,.157*f,.064,.364,.062,iron,-.09*f)
   }
   part(u,.395,0,.069,.066,.53,black);
   part(u,.677,-.26,.048,.547,.053,iron,-.16);
   part(u,.558,.16,.038,.19,.039,iron);
   part(u,.666,-.01,.063,.054,.473,iron);
   part(u,.703,-.01,.071,.022,.454,0x9b5c34)
  }
  for(let i=0;i<5;i++)part(0,.453,(i-2)*.099,1.867,.056,.088,[0x905730,0xa1653c,0x89512b,0x9c6137,0xa66c40][i]);
  for(let j=0;j<3;j++){
   part(0,.638+j*.119,-.191-j*.019,1.87,.106,.055,j===1?0x90552f:0x9a623a,-.16);
   for(const s of [-1,1])part(s*.765,.64+j*.119,-.163-j*.019,.019,.019,.011,brass)
  }
  if(books){
   for(let j=0;j<3;j++){
    const dy=.486+.046*j,col=[0x36576b,0x863a2d,0x3e6154][j],u=.435+j*.019;
    part(u,dy+.019,.014,.186,.036,.264,0xe4d8ae);
    part(u-.094,dy+.019,.014,.009,.044,.272,col);
    for(const f of [-1,1])part(u,dy+.019+f*.02,.014,.199,.004,.272,col)
   }
  }
  obstacle(0,0,1.99,.655)
 }
 function rail(x,z,a,l,n){
  origin(x,.066,z,a);
  const q=l/n;
  for(let j=0;j<=n;j++){
   const u=j*q-l*.5;
   part(u,.487,0,.073,.998,.073,iron);
   part(u,.097,0,.159,.279,.162,black);
   part(u,.205,0,.165,.048,.162,cap);
   part(u,.918,0,.092,.051,.092,brass);
   if(j===n)break;
   part(u+q*.5,-.543,0,q-.008,1.324,.308,j%2?0xa69e8f:0xb7af9f);
   for(const y of [.247,.77,.957])part(u+q*.5,y,0,q,.042,.044,iron);
   for(let k=1;k<9;k++)part(u+q*k/9,.509,0,.024,.54,.026,iron)
  }
  part(0,1.006,0,l+.121,.071,.116,0x845236);
  obstacle(0,0,l+.12,.18)
 }
 // Keep the surveyed poles. Each lamp in the road mesh has a pentagonal
 // post, an arm and a lens, in that order. Use the lens to find its bearing.
 function avenueLights(from,to){
  const road=scene.children.find(o=>o.geometry?.attributes.mask&&o.geometry.attributes.position.count===10738);
  if(!road)return;
  const {position:p,color}=road.geometry.attributes;
  const base=[0,1,4,6,8],lens=[18,23];
  const mean=(i,offsets,axis)=>offsets.reduce((sum,j)=>sum+p.getComponent(i+j,axis),0)/offsets.length;
  for(let i=0;i+25<p.count;i++){
   if(Math.abs(p.getY(i)-.14)>.01||Math.abs(p.getY(i+2)-6.495)>.01||
      Math.abs(p.getY(i+10)-6.45)>.01||Math.abs(p.getY(i+18)-6.36)>.01)continue;
   const x=mean(i,base,0),z=mean(i,base,2);
   const poplars=z>=-100&&z<=475&&Math.abs(x-avenueX(z))<=13;
   const cross=from!=null;
   if(cross?(poplars||x<from||x>=to||Math.abs(z-qinghuaZ(x))>10):!poplars)continue;
   const a=Math.atan2(mean(i,lens,2)-z,mean(i,lens,0)-x);
   origin(x,0,z,a/r);
   for(let j=i;j<i+26;j++){
    const k=j-i,y=p.getY(j),dx=p.getX(j)-x,dz=p.getZ(j)-z;
    if(k<10){
     const taper=y>1?.57:.86;
     p.setXYZ(j,x+dx*taper,y,z+dz*taper);
     if(cross)color.setXYZ(j,.116,.168,.161);
     else color.setXYZ(j,.294,.333,.356)
    }else{
     const u=dx*tx+dz*tz,w=dz*tx-dx*tz,arm=k<18;
     const s=arm?(u>0?1.91:-.042):2.11+(u-1.17)*.82;
     const h=arm?6.46+.224*s+(y-6.55)*.4:6.876+(y-6.51)*.32;
     const t=w*(arm?.38:.61);
     p.setXYZ(j,x+tx*s-tz*t,h,z+tz*s+tx*t);
     if(arm)color.setXYZ(j,.245,.278,.293);
     else color.setXYZ(j,.84,.799,.666)
    }
   }
   part(0,.607,0,.232,.94,.232,0x738187);
   part(0,1.097,0,.242,.066,.242,0x9ca5a7);
   part(0,6.423,0,.158,.158,.158,0x808b8d);
   part(.61,6.364,0,1.39,.05,.05,0x929b9e,0,.532);
   part(2.11,6.949,0,.756,.081,.361,0x818d94);
   part(2.04,7.008,0,.57,.046,.292,0xa5abad);
   if(cross){
    // Back plates, cable access hatches and a rim around each diffuser.
    for(const y of [.437,.934,1.142,6.246])part(0,y,0,.243,.035,.245,0x374744);
    part(-.123,.711,0,.022,.335,.129,0x34413f);
    part(-.136,.711,0,.016,.302,.108,0x5c6965);
    for(const s of [-1,1]){
     part(-.147,.711+s*.121,0,.012,.019,.019,0x283531);
     part(2.11,6.871,.17*s,.745,.105,.025,0x505e61)
    }
    for(let j=-3;j<=3;j++)part(2.041+j*.072,7.038,0,.025,.023,.22,0x5c6669);
    part(2.118,6.823,0,.616,.033,.254,0xffebc8);
    part(0,6.523,0,.144,.059,.137,0x3a4e51)
   }
   i+=25
  }
  p.needsUpdate=color.needsUpdate=true;
 }
 area('学堂路 · 路灯与白色分道线',138,182,391);
 avenueLights();
 // Leave clear gaps for pedestrian crossings and side streets.
 for(const [x,z,u,v] of [[117.15,-87,121.46,-20],[122.73,-1.5,126.77,62],[127.61,74,128.84,92],[128.84,92,136.25,209],[137.33,223,141.26,266],
  [141.26,266,144.3,292],[144.3,292,146.28,314.6],[146.88,321.5,147.45,328],
  [148.23,339,148.31,340.5],[148.7,347.5,153.04,425]]){
  const len=Math.hypot(u-x,v-z);
  origin(x,.229,z,Math.atan2(v-z,u-x)/r);
  for(const s of [-1,1])part(len*.5,0,3.68*s,len,.005,.108,0xd6d2bf)
 }
 finish();
 for(let x=-920;x<695;x+=175){
  area('清华路 · 灯臂与灯具',x+87.5,qinghuaZ(x+87.5),249);
  avenueLights(x,Math.min(x+175,695));
  if(items.length)finish()
 }
 area('紫荆 · 自行车棚与学生布告栏',257,-623,124);
 canopy(241,-625.593,.3,-2.32,18.97,6);
 canopy(258,-626.24,.3,-2.32,9.92,3);
 canopy(279,-627.12,.3,-2.32,11.06,4);
 board(250.85,-613.35,.16,177.25,'紫荆园  ·  社团布告栏',[
  ['周末远足','山野社'],['接力训练','田径队'],['旧书交换','以书会友'],['花间写生','美术社']]);
 finish();
 area('学堂路 · 停车棚与展讯',147,321,98);
 canopy(138.14,323.97,.3,-95.5,7.36,3);
 board(157.25,313.3,.075,84.55,'学堂路  ·  校园展讯',[
  ['山水小品','水彩作品展'],['奔跑的线','平面设计展'],['书页之间','装帧设计展'],['花的形态','植物插画展']]);
 bench(159.19,343.27,87,true);
 finish();
 area('二校门北 · 园中读书角',-149,423,91);
 board(-145.29,428.42,.056,87.3,'清华园  ·  秋日拾趣',[
  ['园中水色','荷塘与桥'],['红砖漫步','建筑速写'],['午后共读','草坪读书会'],['拾叶成册','自然笔记']]);
 bench(-145.3,437.38,87.3,true);
 bench(-156.08,411.73,-92.7);
 finish();
 area('万泉河 · 观水栏与木椅',-205,147,103);
 rail(-206.46,145.44,-7.22,23.13,12);
 bench(-208.35,150.92,173.51,true);
 bench(-201.42,150.16,173.51);
 finish();
 return {
  blocked(x,z){
   for(const [cx,cz,u,v,w,h] of obstacles){
    const dx=x-cx,dz=z-cz;
    if(Math.abs(dx*u+dz*v)<w&&Math.abs(dz*u-dx*v)<h)return true
   }
   return false
  },
  update(x,z,bird){
   for(const a of districts){
    a.group.visible=!bird&&(x-a.x)**2+(z-a.z)**2<a.range*a.range;
    if(!a.group.visible)continue;
    for(const {label,factory} of a.labels){
     label.visible=(x-label.position.x)**2+(z-label.position.z)**2<65**2;
     if(label.visible&&!label.material.map){label.material.map=factory();label.material.needsUpdate=true}
    }
   }
  }
 }
}
