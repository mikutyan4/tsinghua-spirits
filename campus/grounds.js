// East and West Fields have two distinct sets of ten panels. The track-side
// lightboxes on East Field's north bend are built separately in publicArt.js.
// https://www.tsinghua.edu.cn/info/1660/98841.htm
// https://www.thsports.tsinghua.edu.cn/en/Facilities.htm
const westFieldRail={x:-370.62,z:27.23,angle:Math.PI/2+.067,gap:1.54,end:24};
function groundsFenceBlocked(x,z){
 const {x:cx,z:cz,angle,gap,end}=westFieldRail,dx=x-cx,dz=z-cz;
 if(Math.abs(dx)>3||Math.abs(dz)>end+1)return false;
 const s=Math.sin(angle),c=Math.cos(angle),u=Math.abs(dx*c-dz*s);
 return u>gap-.32&&u<end+.32&&Math.abs(dx*s+dz*c+.13)<.42
}

function createGrounds(T,scene){
 const cube=new T.BoxGeometry(),paint=new T.MeshLambertMaterial();
 const clr=new T.Color(),trans=new T.Matrix4(),dims=new T.Vector3(),groups=[];
 function group(name,x,z,angle,radius){
  const root=new T.Group();
  root.name=name;root.position.set(x,0,z);root.rotation.y=angle;
  scene.add(root);groups.push({root,radius});return root
 }
 // Bundle each bank of seats, its railing and its stairs in a single draw.
 function boxes(parent,name,max,cast,build){
  const batch=new T.InstancedMesh(cube,paint,max);
  batch.name=name;batch.receiveShadow=true;batch.castShadow=cast;
  let count=0;
  build((u,y,v,w,h,d,col,slope=0)=>{
   if(slope)trans.makeRotationX(slope).scale(dims.set(w,h,d));
   else trans.makeScale(w,h,d);
   trans.setPosition(u,y,v);
   batch.setMatrixAt(count,trans);batch.setColorAt(count++,clr.setHex(col))
  });
  batch.count=count;batch.computeBoundingSphere();parent.add(batch)
 }
 // One texture and one draw per inscription, including gaps between glyphs.
 function panels(root,y,step,w,h,bg,frame,base){
  const words='为祖国健康工作五十年',img=document.createElement('canvas'),size=320;
  img.width=size*5;img.height=size*2;
  const ctx=img.getContext('2d');
  ctx.fillStyle=bg;ctx.fillRect(0,0,img.width,img.height);
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='bold 248px STKaiti,KaiTi,"Songti SC","Noto Serif CJK SC",serif';
  const pos=[],uv=[],indices=[];
  boxes(root,words+' · 金属支架',72,true,box=>{
   for(let i=0;i<words.length;i++){
    const x=(i-4.5)*step,tx=(i%5+.5)*size,ty=((i/5|0)+.5)*size;
    ctx.fillStyle='#30131f66';ctx.fillText(words[i],tx+3,ty+12);
    ctx.fillStyle='#fff9ed';ctx.fillText(words[i],tx,ty+8);
    const a=x-w/2,b=x+w/2,lo=y-h/2,hi=y+h/2;
    const u=tx/img.width,v=1-ty/img.height;
    pos.push(a,lo,.092,b,lo,.092,b,hi,.092,a,hi,.092);
    uv.push(u-.098,v-.246,u+.098,v-.246,u+.098,v+.246,u-.098,v+.246);
    const j=i*4;indices.push(j,j+1,j+2,j,j+2,j+3);
    box(x,y,0,w+.056,h+.056,.17,frame);
    for(const sign of [-1,1]){
     const sx=x+sign*w*.317;
     box(sx,(base+y)/2,-.114,.089,y-base,.111,0x56605f);
     if(base>5)box(sx,base+.068,-.114,.31,.171,.34,0x8c8381)
    }
   }
  });
  const mesh=new T.BufferGeometry();
  mesh.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  mesh.setIndex(indices);mesh.computeVertexNormals();
  const map=new T.CanvasTexture(img);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
  const mat=new T.MeshLambertMaterial({map,emissive:0x645556,emissiveMap:map,emissiveIntensity:.76});
  const faces=new T.Mesh(mesh,mat);faces.name=words;root.add(faces)
 }

 const angle=.035;
 // The west stand also carries gold lettering on the street side,
 // visible behind 行健. These letters are flush with the facade.
 // https://www.tsinghua.edu.cn/info/3045/112767.htm
 const frontage=group('东区体育活动中心 · 西立面',438.57,-46.1,-Math.PI/2+angle,173);
 boxes(frontage,'西立面檐口',5,true,box=>{
  box(0,8.523,-.39,56.4,3.73,.88,0xe2dfd8);
  box(0,10.51,-.38,56.79,.267,1.12,0xc4c5bc);
  box(0,6.57,-.34,56.51,.138,1.19,0xbbbab4);
  box(0,5.82,1.72,14.7,.34,4.57,0xd2d1c6);
  box(0,5.57,3.929,14.66,.15,.147,0xa39c97)
 });
 const surface=document.createElement('canvas');surface.width=2048;surface.height=156;
 const letterPen=surface.getContext('2d');
 letterPen.textAlign='center';letterPen.textBaseline='middle';
 letterPen.font='bold 127px STKaiti,KaiTi,"Noto Serif CJK SC",serif';
 [...'为祖国健康工作五十年'].forEach((ch,i)=>{
  const x=(i+.5)*204.8;
  letterPen.fillStyle='#715034';letterPen.fillText(ch,x+3,86);
  letterPen.fillStyle='#d4a047';letterPen.fillText(ch,x,80)
 });
 const gold=new T.CanvasTexture(surface);gold.colorSpace=T.SRGBColorSpace;gold.anisotropy=8;
 const lettering=new T.Mesh(new T.PlaneGeometry(46.2,3.52),new T.MeshLambertMaterial({map:gold,transparent:true,alphaTest:.24,emissive:0x403027,emissiveMap:gold}));
 lettering.position.set(0,8.64,.079);frontage.add(lettering);
 const east=group('东大操场 · 东看台红牌',604.2,-55.3,-Math.PI/2+angle,238);
 const west=group('东大操场 · 西看台主席台',450,-46,Math.PI/2+angle,218);
 panels(east,13.46,7.67,3.77,3.84,'#c02c29',0x84252a,10.46);
 // Surveyed directly from campus.bin, mesh 10. Six poured sections per
 // stand, with different tread depths. Top of the last bench is at 10.95 m.
 function seats(parent,offset,pitch,back,depth,front,central){
  const root=group(parent.name+' · 阶梯席',parent.position.x,parent.position.z,parent.rotation.y,142);
  boxes(root,'看台座椅与栏杆',8700,false,box=>{
   for(let section=0;section<6;section++){
    const mid=offset+(section-2.5)*pitch;
    const vip=central&&(section===2||section===3);
    const colors=vip?[0xa73831,0xa6322b,0x8d2723]:
     central?[0x91786e,0xa69284,0x947d73]:[0xb9a085,0xbaa38b,0xc7b7a5];
    for(let row=0;row<14;row++){
     const y=10.95-row*.43,v=back+row*depth;
     for(let j=0;j<48;j++){
      const u=mid+(j-23.5)*(pitch-2.39)/48;
      const color=colors[(j+2*row)%3];
      box(u,y+.057,v,.51,.125,.438,color);
      box(u,y+.194,v-.203,.506,.285,.071,color)
     }
     if(section!==5){
      const rail=mid+pitch*.5;
      box(rail,y-.313,v,1.95,.112,depth-.019,0xd5c8b7);
      box(rail,y+.526,v,.056,.059,depth+.03,0x888880);
      box(rail,y+.104,v,.061,.901,.063,0x77786f)
     }
    }
    box(mid,5.11,front,pitch,.22,.27,0xd2cbbf);
    box(mid,6.04,front,pitch,.074,.088,0x6a706c);
    box(mid,4.76,front,pitch,.48,.19,0x87453e);
    for(let j=0;j<20;j++)box(mid+(j-9.5)*pitch/20,5.54,front,.046,1.07,.05,0x6f746f);
    box(mid,2.53,front,pitch-.83,2.11,.18,0x65594f);
    box(mid,2.47,front+.131,pitch-1.01,1.81,.15,0x384756);
    for(let j=0;j<24;j++)box(mid+(j-11.5)*(pitch-1.14)/24,2.49,front+.21,.105,1.96,.18,0xb1a598);
    box(mid,3.57,front+.19,pitch-.81,.16,.77,0xe1d3ba);
    box(mid,1.44,front+.19,pitch-.81,.12,.53,0xb9a78f)
   }
  })
 }
 seats(east,-.465,30.395,-2.035,1.491,18.19,false);
 seats(west,-.01,29.623,-8.04,1.362,10.45,true);
 // The reviewing stand is opposite the red panels. Open sides and a
 // shallow cantilever retain the view over the track from the front rows.
 boxes(west,'西看台 · 主席台雨棚',125,true,box=>{
  const silver=0xd4d5cc,steel=0x777e7c;
  box(0,14.64,-.71,36.5,.29,19.8,0xb9bdbb);
  box(0,14.31,9.11,36.53,.79,.36,silver);
  box(0,14.08,9.31,36.46,.081,.087,0x8e9593);
  box(0,14.28,-10.46,36.49,.63,.25,steel);
  for(let i=-3;i<=3;i++){
   const u=i*5.88;
   box(u,12.11,-9.6,.32,4.74,.32,steel);
   box(u,11.31,-2.1,.267,6.17,.267,silver);
   box(u,14.27,-.68,.25,.49,19.71,silver);
   box(u,13.24,1.01,.185,.222,6.79,steel,-.292)
  }
  for(let i=-21;i<=21;i++)box(i*.843,14.806,-.7,.054,.063,19.6,silver);
  for(const sign of [-1,1])box(sign*18.14,14.38,-.7,.26,.691,19.8,silver)
 });

 // West Field has violet plaques on a short fence opposite the historic
 // gym. Leave a walk-through opening down the centre and both ends clear.
 const {x,z,angle:yaw,gap,end}=westFieldRail;
 const rail=group('西大操场 · 体育馆前围网',x,z,yaw,164);
 panels(rail,2.84,4.8,1.47,1.49,'#942573',0x622451,2.07);
 const span=end-gap;
 boxes(rail,'围栏 · 网柱与横梁',64,true,box=>{
  for(const side of [-1,1]){
   for(let i=0;i<=6;i++){
    const u=side*(gap+span*i/6);
    box(u,1.91,-.178,.086,3.35,.085,0x36645a);
    box(u,.325,-.178,.232,.175,.261,0x92897c)
   }
   for(const y of [.44,2.085,3.45])box(side*(gap+span/2),y,-.154,span,.066,.081,0x2b584b)
  }
 });
 const tile=document.createElement('canvas');tile.width=tile.height=64;
 const pen=tile.getContext('2d');
 pen.strokeStyle='#2d5546';pen.lineWidth=3.8;pen.beginPath();
 pen.moveTo(0,0);pen.lineTo(64,64);pen.moveTo(0,64);pen.lineTo(64,0);pen.stroke();
 const wire=new T.CanvasTexture(tile);wire.colorSpace=T.SRGBColorSpace;
 wire.wrapS=wire.wrapT=T.RepeatWrapping;wire.repeat.set(Math.round(span/.207),13);wire.anisotropy=4;
 const net=new T.MeshBasicMaterial({map:wire,side:T.DoubleSide,depthWrite:false,transparent:true});
 const cloth=new T.PlaneGeometry(span,3);
 for(const side of [-1,1]){
  const fence=new T.Mesh(cloth,net);fence.position.set(side*(gap+span/2),1.945,-.164);rail.add(fence)
 }
 return {update(x,z,bird){
  for(const {root,radius} of groups)root.visible=!bird&&Math.hypot(x-root.position.x,z-root.position.z)<radius
 }}
}
