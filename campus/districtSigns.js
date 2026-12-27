'use strict';
// Photo references for the purple directory and the blue quiet-zone board:
// https://k.sina.cn/article_1185526372_46a9b264001001ch1.html (images 6, 7)
// Dining-hall photographs from Tsinghua:
// https://www.thepaper.cn/newsDetail_forward_32983758
// Positions within each block are estimates. Register against the existing
// facade planes, which differ slightly from the source OSM footprints.
const districtEntries=[
 ['紫荆公寓导向柱',213.1,-603.5,.38],
 ['静音区',265.2,-628.51,.05], // between the two bicycle shelters south of Z8
 // Name, x, z, rotation, porch width, depth, total distance to path.
 ['玉树园',521.57,-706.1,.031,11.7,2.84,2.84], // 226936600, between Z18 and Z19
 ['芝兰园',670.99,-549.27,.038,11.7,4.6,8.18], // 226936599, between Z21 and Z22
 ['丁香园',44.88,-308.8,.046,10.17,3.78,3.78], // 80342091
 ['听涛园',64.34,-171.63,-3.066,13.6,4.7,8.46] // 80342046
];
const districtForecourts=districtEntries.slice(2).map(([,x,z,a,width,depth,reach])=>
 ({x,z,c:Math.cos(a),s:Math.sin(a),width,depth,reach}));
function districtPaving(x,z,margin=0){
 if(z> -170||z< -708||x<37||x>680)return null;
 for(const p of districtForecourts){
  const dx=x-p.x,dz=z-p.z;
  if(Math.abs(dx)>9||Math.abs(dz)>10)continue;
  const d=dx*p.s+dz*p.c,along=Math.abs(dx*p.c-dz*p.s);
  if(d>=-margin&&d<=p.reach+margin&&along<=(d<=p.depth+margin?p.width/2:2.86)+margin)return .211
 }
 return null
}
function createDistrictSigns(T,scene,height){
 const signs=[],barriers=[];
 const cube=new T.BoxGeometry(),column=new T.CylinderGeometry(.5,.5,1,20);
 const metal=new T.MeshPhongMaterial({specular:0x43494d,shininess:29});
 const plane=new T.PlaneGeometry();
 function surface(w,h,paint){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d');
  const text=(s,x,y,size,ink,script=false)=>{
   g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';
   g.font='bold '+size+'px '+(script?'"KaiTi","STKaiti","Noto Serif CJK SC",serif':'"Noto Sans CJK SC","Microsoft YaHei",sans-serif');
   g.fillText(s,x,y)
  };
  const rect=(x,y,a,b,ink)=>{g.fillStyle=ink;g.fillRect(x,y,a,b)};
  paint(g,text,rect);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return new T.MeshPhongMaterial({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.185,alphaTest:.29,specular:0x222222})
 }
 function directory(g,text,rect){
  const purple='#853278',grey='#535455';
  rect(0,0,384,1024,'#ecece8');rect(0,0,24,1024,purple);
  // North-up block plan, colours and arrows adjusted for this location.
  rect(40,31,328,304,'#d9dfce');
  rect(46,144,310,72,'#b6d6d6');rect(42,174,320,10,'#fff');
  for(let i=0;i<4;i++)rect(49+i*79,59,65,37,grey);
  for(let i=0;i<3;i++){
   rect(214+i*12,286-32*i,66-i*12,19,grey);
   rect(290,286-32*i,66-i*13,19,grey);
   rect(50+i*20,225+i*19,54,13,grey)
  }
  rect(170,194,9,119,'white');rect(54,306,305,9,'white');
  rect(153,225,47,28,purple);
  g.fillStyle='#cf3734';g.beginPath();g.arc(175,311,11,0,Math.PI*2);g.fill();
  text('N',344,122,20,grey);
  for(const [i,number,angle] of [[0,'Z4-Z7',-1.57],[1,'Z8-Z13',.78],[2,'Z14-Z17',0]]){
   const y=380+i*197;
   rect(37,y-21,315,2,'#c8c7c8');rect(267,y,84,84,purple);
   g.save();g.translate(309,y+42);g.rotate(angle);
   g.beginPath();g.moveTo(0,25);g.lineTo(0,-24);g.moveTo(-19,-4);g.lineTo(0,-24);g.lineTo(19,-4);
   g.strokeStyle='#fff';g.lineWidth=7;g.stroke();g.restore();
   text(number,202,y+131,64,grey)
  }
  rect(32,949,344,75,'#929495')
 }
 function quiet(g,text,rect){
  rect(0,0,896,480,'#205ca0');g.lineWidth=5;g.strokeStyle='white';
  g.strokeRect(9,9,878,462);
  g.beginPath();g.arc(181,211,124,0,Math.PI*2);g.fillStyle='white';g.fill();
  g.fillStyle='#252729';g.beginPath();
  g.moveTo(100,186);g.lineTo(130,186);g.lineTo(175,148);g.lineTo(175,274);
  g.lineTo(130,236);g.lineTo(100,236);g.fill();
  g.strokeStyle='#252729';g.lineWidth=11;
  for(const r of [48,76,104]){g.beginPath();g.arc(159,211,r,-.73,.73);g.stroke()}
  g.strokeStyle='#da282e';g.lineWidth=20;g.beginPath();g.arc(181,211,127,0,Math.PI*2);
  g.moveTo(91,121);g.lineTo(271,301);g.stroke();
  text('静音区',579,89,89,'white');text('请保持安静',579,181,61,'white');
  text('禁止使用高音喇叭',579,251,48,'white');
  text('Please keep quiet',579,317,42,'white');
  rect(49,365,800,3,'#d6e5eb');text('请勿在宿舍区高声喧哗',448,412,39,'#fff')
 }
 // Keep collision available before the camera has entered the block.
 for(const [name,x,z,a,width,depthToPath,reach] of districtEntries){
  const root=new T.Group();root.position.set(x,0,z);root.rotation.y=a;root.name=name;
  root.visible=false;scene.add(root);
  const tower=name==='紫荆公寓导向柱',blue=name==='静音区';
  const small=tower||blue,cedar=name==='玉树园',lilac=name==='丁香园',wave=name==='听涛园';
  const posts=small?[]:wave?[-5.4,-3.7,3.7,5.4]:[-4.31,4.31];
  const front=wave?3.12:lilac?2.08:2.61;
  const postRadius=wave?.27:.18;
  const u=Math.cos(a),v=Math.sin(a);
  if(small)barriers.push({x,z,u,v,w:tower?.45:.65,d:.085});
  for(const dx of posts)barriers.push({x:x+u*dx+v*front,z:z-v*dx+u*front,u,v,w:postRadius,d:postRadius});
  signs.push({x,z,root,small,build});
  function build(){
   const blocks=[],round=[];
   const box=(X,Y,Z,w,h,d,tint,angle=0)=>blocks.push([X,Y,Z,w,h,d,tint,angle]);
   const post=(X,Y,Z,r,h,tint)=>round.push([X,Y,Z,r*2,h,r*2,tint,0]);
   function face(mat,X,Y,Z,w,h,a=0){
    const m=new T.Mesh(plane,mat);m.position.set(X,Y,Z);m.rotation.y=a;m.scale.set(w,h,1);
    m.receiveShadow=true;root.add(m)
   }
   if(small){
    const y=height(x,z)-1.65;
    if(tower){
     box(0,y+.044,0,1.04,.173,.32,0x827e77);
     box(0,y+1.263,0,.89,2.31,.16,0xbfc2be);
     box(-.411,y+1.266,0,.094,2.334,.187,0x762769);
     face(surface(384,1024,directory),0,y+1.267,.082,.85,2.275);
    }else{
     for(const X of [-.41,.41]){
      post(X,y+.886,-.029,.034,1.83,0xb2b4b8);
      post(X,y+.04,-.029,.095,.18,0x868178)
     }
     box(0,y+1.494,0,1.29,.702,.055,0xb7bcc1);
     face(surface(896,480,quiet),0,y+1.494,.031,1.268,.68)
    }
   }else{
    const light=0xc9ced1,mid=0x939ea3,dark=0x505659,trim=0xdee3e2;
    // The last row meets the existing road or pedestrian strip, allowing
    // grass to grow alongside the narrower spur but never through the tiles.
    function paving(from,to,w){
     const d=to-from,n=Math.round(w/.92),m=Math.round(d/.61),tw=(w-.32)/n,td=d/m;
     box(0,.096,(from+to)/2,w,.202,d,0x7d7a71);
     for(const sign of [-1,1])box(sign*(w/2-.08),.204,(from+to)/2,.155,.014,d-.009,mid);
     for(let r=0;r<m;r++)for(let i=0;i<n;i++){
      const shade=[0xbcb6a9,0xb2ac9e,0xb6b0a3,0xb9b3a7,0xb3aea4][(17*r+i*7+r*i*3)%5];
      box((i+.5-n/2)*tw,.204,from+(r+.5)*td,tw-.013,.014,td-.013,shade)
     }
    }
    paving(0,depthToPath,width);
    if(reach>depthToPath)paving(depthToPath,reach,5.72);
    const W=wave?12.68:lilac?10.26:11.96;
    // Recessed glazed doors and metal mullions behind the canopy.
    const bays=wave?4:lilac?2:3,step=wave?1.37:lilac?1.32:1.38;
    box(0,1.86,.141,2*step*bays+.32,3.62,.267,dark);
    for(let i=-bays;i<bays;i++){
     const X=(i+.5)*step;
     box(X,1.76,.283,step-.052,3.186,.05,[0x273c45,0x35484a,0x2c3839][(i+bays)%3]);
     box(X,2.69,.326,step,.113,.141,mid);
     box(X,.23,.322,step,.18,.075,mid);
     box(X,1.377,.325,step-.08,.073,.058,lilac?0x507ea1:0x983735);
     box(X-step/2,1.805,.326,.082,3.39,.14,light);
     const dx=X+((i+bays)%2?-1:1)*(step/2-.13);
     box(dx,1.25,.445,.038,.752,.083,trim);
     for(const y of [.952,1.548])box(dx,y,.371,.053,.041,.143,mid)
    }
    box(step*bays,1.805,.326,.082,3.39,.14,light);
    for(const dx of posts){
     post(dx,1.9,front,postRadius,3.87,light);
     post(dx,.23,front,postRadius+.053,.46,mid);
     for(const y of [.46,1.88,3.5])post(dx,y,front,postRadius+.012,.033,dark)
    }
    // Cantilevered silver fascias have different curvatures. The soffits
    // terminate inside the arc, with a small standing seam at each joint.
    const arch=wave?.05:lilac?.19:cedar?.67:.91;
    const H=wave?.68:lilac?.408:cedar?.544:1.31;
    const top=3.6+H,depth=front+.67+arch*.5;
    const point=t=>depth-arch*t*t;
    for(let i=-10;i<10;i++){
     const t=(i+.5)/10,X=t*W*.5,D=point(t),b=Math.atan(4*arch*t/W);
     box(X,3.6+H/2,D/2-.094,W/20+.001,H,D,light);
     const w=W/20/Math.cos(b)+.004;
     box(X,3.6+H/2,D,w,H,.235,light,b);
     for(const [y,col] of [[3.592,dark],[top-.04,mid],[top,trim]])
      box(X,y,D,w+.003,.046,.252,col,b);
     if(!wave&&i%2===0)box(i*W/20,3.6+H/2,point(i*.1)+.118,.014,H,.014,mid,b);
     if(i%3===0)post(X,3.561,D-.61,.116,.043,0xfff8dd)
    }
    if(cedar){
     // The curved silver band carries through to the upstairs glazing.
     // Unlike the deeper Zhilanyuan canopy, the letters stand on pins.
     for(let i=-7;i<=7;i++){
      const X=i*.907,D=1.04-.015*X*X,b=Math.atan(.03*X),w=.911/Math.cos(b);
      box(X,5.588,D/2-.1,.907,3.404,D,0x455965);
      box(X,5.585,D,w,2.875,.26,i%3?0x52778b:0x4d6d80,b);
      box(X,5.602,D+.163,.058,2.906,.076,mid,b);
      for(const y of [4.224,5.878,6.477,7.08])box(X,y,D+.168,w,.076,.081,light,b);
      for(const y of [7.251,7.496])box(X,y,D+.121,w,.232,.603,light,b)
     }
    }
    if(wave){
     // Long red-brick lintel, with a band of narrow upper windows.
     box(0,5.56,.167,15.35,3.68,.43,0xa45f49);
     box(0,7.44,.28,15.49,.16,.51,light);
     for(let i=-7;i<=7;i++){
      box(i*.94,6.5,.414,.89,1.21,.047,0x2d4049);
      box(i*.94-.46,6.5,.452,.051,1.28,.061,trim)
     }
     for(const y of [5.84,6.71,7.14])box(0,y,.446,14.16,.072,.106,light);
     box(0,4.41,depth-.085,6.34,.245,.198,trim);
     for(const X of [-1.85,0,1.85])box(X,4.666,depth-.113,.047,.413,.061,mid)
    }
    if(lilac){
     for(const sign of [-1,1]){
      box(sign*2.156,4.24,depth-.22,.21,1.24,.19,mid);
      for(let j=0;j<3;j++)box(sign*(2.215+j*.101),4.93-.14*j,depth-.121,.226,.143,.143,light)
     }
     box(0,4.4,depth-.13,4.46,1.28,.235,0x717b7e);
     box(0,5.089,depth-.124,4.43,.116,.29,light)
    }
    const Y=lilac?4.457:wave?5.018:cedar?4.677:4.249;
    const Z=depth+(lilac?.084:.165);
    if(cedar)for(const X of [-1.57,0,1.57])box(X,4.398,Z-.191,.056,.88,.061,mid);
    face(surface(1024,256,(g,text,rect)=>{
     if(lilac){
      rect(0,0,1024,256,'#8f7c49');rect(9,9,1006,238,'#223c68');
      g.strokeStyle='#c49b56';g.lineWidth=4;g.strokeRect(22,22,980,212)
     }
     [...name].forEach((s,i)=>{
      const X=153+359*i;
      text(s,X+5,131,204,lilac?'#110d21':wave?'#994b21':'#862320',true);
      text(s,X,124,204,lilac?'#ffd690':wave?'#f2af52':'#de3730',true)
     })
    }),0,Y,Z,lilac?4.17:wave?5.23:4.32,lilac?1.04:1.08)
   }
   for(const [geo,items] of [[cube,blocks],[column,round]]){
    if(!items.length)continue;
    const mesh=new T.InstancedMesh(geo,metal,items.length),t=new T.Object3D();
    items.forEach(([X,Y,Z,w,h,d,color,r],i)=>{
     t.position.set(X,Y,Z);t.scale.set(w,h,d);t.rotation.y=r;t.updateMatrix();
     mesh.setMatrixAt(i,t.matrix);mesh.setColorAt(i,new T.Color(color))
    });
    mesh.castShadow=mesh.receiveShadow=true;root.add(mesh)
   }
  }
 }
 return {
  update(x,z,bird,quality){
   for(const s of signs){
    const max=s.small?82:168;
    s.root.visible=!bird&&Math.hypot(s.x-x,s.z-z)<max*(quality==='high'?1:.74);
    if(s.root.visible&&!s.root.children.length)s.build()
   }
  },
  blocked(x,z){
   for(const p of barriers){
    const dx=x-p.x,dz=z-p.z;
    if(Math.abs(dx*p.u-dz*p.v)<p.w+.24&&Math.abs(dx*p.v+dz*p.u)<p.d+.24)return true
   }
   return false
  }
 }
}
if(typeof module!=='undefined'&&module.exports)module.exports={createDistrictSigns,districtEntries,districtPaving};
