// Student exhibitions between the two crossings on Xuetang Road. The printed
// events are original illustrations, not current notices. All sizes in metres.
// A single atlas is shared by all 20 prints, generated on first approach.
const campusPrints=[
 // 3 × 2 m sheets
 ['秋声','弦乐四重奏','学生室内乐团','蒙民伟音乐厅','10.18','#111c44','#ffb853','#d94e48','strings'],
 ['游园拾光','校园摄影展','摄影协会','美术学院 A 区','10.21','#efe4cb','#992e27','#315b4b','arch'],
 ['逐风','环校接力赛','长跑协会','东大操场','10.26','#d8442a','#ffebae','#402a60','race'],
 ['仰望星空','秋季观测夜','天文协会','东大操场','10.30','#142d54','#ffcb70','#557bbb','moon'],
 ['纸上山河','水墨写生展','书画协会','美术学院','11.02','#f5eacd','#223d38','#9e4433','peaks'],
 ['此刻开场','校园戏剧节','学生话剧社','大礼堂','11.06','#712131','#ffe7ba','#db4932','stage'],
 ['湖畔来信','诗歌朗读会','文学社','近春园','11.09','#14545b','#fff5d6','#e89961','pond'],
 ['弦外之音','秋日吉他专场','吉他协会','新清华学堂','11.13','#29213d','#ffecbe','#e85a3a','strings'],
 ['一路向北','秋日骑行集结','自行车协会','大礼堂前','10.20','#164237','#eee3a7','#ff7f51','race'],
 ['山的那边','山野影像分享会','山野协会','第三教学楼','11.03','#204a59','#ffd778','#82a38a','peaks'],
 ['月落之前','院系学生节','学生节剧组','大礼堂','11.16','#30203e','#fee8ac','#b95474','moon'],
 ['红砖记忆','校园建筑讲座','建筑社','建筑馆','11.18','#983628','#ffe2b0','#4d2530','arch'],
 // Two 0.9 × 1.2 m sheets share each of the last four atlas cells.
 ['观鸟','林间漫步','自然观察社','近春园','10.23','#f3edcb','#226354','#c85722','bird'],
 ['山野','徒步分享','山野协会','第三教学楼','10.25','#213847','#f3c371','#83b6a0','peaks'],
 ['戏聚','演员招募','学生话剧社','大礼堂','10.28','#f3b647','#722b34','#d85a36','stage'],
 ['月相','科普沙龙','天文协会','第四教学楼','10.30','#1b386c','#ffe1a4','#8c7bc8','moon'],
 ['银杏','自然笔记','自然观察社','清华路','11.01','#236257','#ffdc6d','#abcc65','leaf'],
 ['回声','合唱招新','合唱团','蒙民伟音乐厅','11.04','#5f2040','#ffe0a2','#cf6d59','strings'],
 ['拾秋','标本展','自然观察社','清华学堂','11.08','#f1e0b8','#97422d','#d29536','leaf'],
 ['飞羽','观鸟讲座','自然观察社','第三教学楼','11.15','#285578','#f8eec3','#eb8f46','bird']
];
function printCell(i){
 const small=i>=12,j=small?12+Math.floor((i-12)/2):i;
 return [768*(j%4)+(small?384*(i%2):0),512*Math.floor(j/4),small?384:768,512]
}
function campusAtlas(T){
 const canvas=document.createElement('canvas');canvas.width=3072;canvas.height=2048;
 const c=canvas.getContext('2d'),turn=Math.PI*2;
 let seed=5119;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function disc(x,y,r,ink){
  c.beginPath();c.arc(x,y,r,0,turn);c.fillStyle=ink;c.fill()
 }
 function path(ink,w,...pts){
  c.beginPath();for(const p of pts)p.length===2?c.lineTo(...p):c.bezierCurveTo(...p);
  if(w){c.strokeStyle=ink;c.lineWidth=w;c.stroke()}else{c.fillStyle=ink;c.fill()}
 }
 function word(s,x,y,size,ink,w,serif=false){
  c.font=(serif?'bold '+size+'px "Songti SC","Noto Serif CJK SC",serif':'bold '+size+'px "PingFang SC","Noto Sans CJK SC",sans-serif');
  c.fillStyle=ink;c.fillText(s,x,y,w)
 }
 campusPrints.forEach(([title,type,club,site,date,bg,ink,accent,motif],i)=>{
  const [x,y,w,h]=printCell(i),slim=w<500;
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();
  c.fillStyle=bg;c.fillRect(0,0,w,h);
  c.save();c.translate(slim?246:565,slim?244:230);
  const scale=slim?.49:1;c.scale(scale,scale);
  switch(motif){
   case 'strings':
    disc(28,5,149,accent);disc(20,0,58,bg);
    for(let n=0;n<17;n++)path(ink,n%4===0?3:1.6,[-377,147+n*4],[-90,136+n*4,22,210-n*31,153+n*7,-265]);
    for(let n=0;n<9;n++)disc(-171+n*23,109-11*n,3+n%4,ink);
    break;
   case 'arch':
    for(let n=0;n<4;n++){
     const u=-40+n*23,v=22+n*14;
     path(n%2?bg:accent,20,[u-143,v+184],[u-143,v],[u-143,v-193,u+143,v-193,u+143,v],[u+143,v+184]);
    }
    disc(116,-149,54,ink);
    for(let n=0;n<7;n++)path(ink,5,[-135-8*n,111+n*11],[93+n*7,111+n*11]);
    break;
   case 'race':
    for(let n=0;n<8;n++)path(n%3?ink:accent,8,[-334,183+n*15],[-70,172+n*14,11,51+n*9,184+n*15,-244]);
    disc(45,-110,27,ink);
    path(ink,23,[-99,-68],[-24,-97],[26,-63],[61,-11],[138,-50]);
    path(ink,41,[18,-70],[-51,7]);path(ink,24,[-207,67],[-98,76],[-51,7],[50,30],[1,135]);break;
   case 'moon':
    for(let k=0;k<180;k++)disc(rand()*485-237,rand()*407-202,.8+rand()*1.8,ink);
    disc(4,-5,144,ink);disc(-56,-56,143,accent);
    for(let n=0;n<4;n++){
     c.beginPath();c.ellipse(12,6,224+n*9,36+4*n,-.48,0,turn);c.strokeStyle=n===0?ink:accent;c.lineWidth=n===0?4:1;c.stroke()
    }
    disc(168,-97,12,ink);break;
   case 'peaks':
    disc(47,-78,77,accent);
    for(let n=0;n<5;n++){
     c.globalAlpha=.29+.125*n;
     const ridge=[[-208,183]];
     for(let j=-208;j<=257;j+=6)ridge.push([j,82+24*n-210*Math.exp(-Math.abs(j+89-n*47)/103)+18*Math.sin(j*.031+n)+rand()*15]);
     path(ink,0,...ridge,[257,184]);c.globalAlpha=1
    }break;
   case 'stage':
    for(const side of [-1,1])for(let n=0;n<8;n++){
     let a=side*(28+18*n);
     path(n%2?accent:ink,6,[a,-176],[a,-59,side*167,53,a*1.26,170])
    }
    disc(0,0,52,ink);path(bg,4,[-34,11],[-17,48,25,31,31,9]);break;
   case 'pond':
    disc(41,-76,95,accent);
    for(let n=0;n<27;n++){
     let a=-238+rand()*119;path(ink,1+rand()*3,[a,28+n*6],[a+62,-6+n*6,7,77+n*6,215,23+n*6])
    }
    path(ink,0,[-205,-18],[-101,11],[55,-15],[-30,43],[-136,37]);break;
   case 'bird':
    disc(59,-51,123,accent);
    path(ink,0,[-243,-69],[-114,-21,-75,-51,-17,22],[18,2,43,-163,202,-188],[138,-83,117,16,13,63],[-45,130],[-28,57]);break;
   case 'leaf':
    for(let n=0;n<42;n++){
     const a=n*.057-1.17,r=272+rand()*16;
     path(n%6?ink:accent,8,[-91,174],[r*Math.sin(a)-53,127-r*Math.cos(a)])
    }break;
  }
  c.restore();
  const left=slim?23:36;
  word(club,left,52,slim?24:25,ink,w*.64);
  path(ink,2,[left,71],[w-left,71]);
  const size=slim?72:title.length<3?135:95;
  const serif=['arch','strings','peaks','pond','leaf','bird'].includes(motif);
  word(title,left,slim?166:227,size,ink,slim?230:404,serif);
  word(type,left+3,slim?352:291,slim?31:38,ink,slim?294:364);
  if(!slim){
   path(accent,6,[left+3,321],[left+80,321]);
   word('清华园   /   秋季活动',left+3,362,19,ink,301)
  }
  c.fillStyle=ink;c.fillRect(0,418,w,94);
  word(date,left,484,slim?41:53,bg,slim?124:195);
  word(site,slim?175:273,479,slim?23:32,bg,slim?189:438);
  // Fine print grain and subtle vertical tension folds, fixed in sheet space.
  c.globalAlpha=.07;for(let k=0;k<8000;k++){
   c.fillStyle=rand()>.5?'#fff':'#17171f';c.fillRect(rand()*w,rand()*h,1+rand(),1)
  }
  for(let k=0;k<11;k++){
   c.globalAlpha=.015+.021*rand();const u=rand()*w;
   path(k%2?'#fff':'#12121e',rand()*7+1,[u,0],[u+17,190,u-19,321,u+9,h])
  }
  c.restore()
 });
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
 return map
}

function createExhibits(T,scene,sidewalk){
 // Heights come from the lawn surface, outside the paved path. Leave the
 // short side paths, tree trunks, lamp standards and junctions unobstructed.
 const row=[
  [1,53.1,5],[1,43.2,0],[1,33.8,1],[1,24.1,2],[1,13.8,3],[1,4.3,4],
  [-1,54.4,8],[-1,44.6,7],[-1,15.6,6],[-1,6.1,10],
  [-1,-52.1,11],[-1,-81.1,9],
  [-1,36.1,12],[-1,34.4,13],[-1,32.7,14],[-1,31.0,15],
  [-1,-31.1,16],[-1,-32.8,17],[-1,-34.5,18],[-1,-36.2,19]
 ];
 const root=new T.Group();root.name='学堂路 · 学生活动展板';scene.add(root);
 const frames=[],bounds=[],points=[],uv=[],idx=[];
 const m=new T.Matrix4(),v=new T.Vector3(),q=new T.Quaternion(),size=new T.Vector3();
 const steel=0x66716f,edge=0xc0c3b9,dark=0x3f4541;
 const postHeight=(x,z)=>sidewalk.height(x,z)??.054;
 for(const [side,z,id] of row){
  const x=avenueX(z)+side*10.89,a=Math.atan2(-side,.064*side+.083*Math.sin(17*id+2));
  const u=Math.cos(a),s=Math.sin(a);
  const large=id<12,w=large?3:.9,h=large?2:1.2;
  const bottom=postHeight(x,z)+(large?.36:.64),cy=bottom+h*.5;
  const world=(p,y,t)=>[x+u*p+s*t,y,z-s*p+u*t];
  const angle=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),a);
  function box(p,y,t,b,l,d,color,r=0){
   q.setFromAxisAngle(v.set(1,0,0),r).premultiply(angle);
   m.compose(v.set(...world(p,y,t)),q,size.set(b,l,d));
   frames.push([m.clone(),color])
  }
  // Galvanized feet and diagonal braces, with a cross member on the back.
  box(0,cy,-.022,w,h,.042,0xada994);
  box(0,cy,-.085,w,.051,.037,steel);
  for(const k of [-1,1]){
   const foot=k*w*.375,floor=postHeight(x+u*foot,z-s*foot);
   const len=bottom+h-floor,depth=large?.68:.43;
   box(foot,floor+len*.5,-.083,.047,len,.05,steel);
   box(foot,floor+.023,-depth*.37,.081,.052,depth+.26,dark);
   box(foot,floor+len*.31,-depth*.5-.074,.037,Math.hypot(depth,len*.62),.041,steel,Math.atan2(depth,len*.62));
   box(foot,floor+.059,-depth*.64,.25,.105,.214,0x908e81);
   box(k*w*.5,cy,-.013,.027,h+.031,.08,edge);
   box(0,cy+k*h*.5,-.013,w,.031,.078,edge);
   for(const t of [-1,1])box(k*(w*.5-.052),cy+t*(h*.5-.057),.027,.034,.036,.014,dark)
  }
  const [tx,ty,tw,th]=printCell(id);
  // Low-amplitude bowing breaks up the long specular edge at grazing angles.
  const base=points.length/3,steps=large?12:5;
  for(let j=0;j<=steps;j++)for(const top of [0,1]){
   const f=j/steps;
   points.push(...world(w*(f-.5),bottom+h*top,.016+.006*Math.sin(f*10+id)));
   uv.push((tx+3+(tw-6)*f)/3072,1-(ty+3+(th-6)*(1-top))/2048);
   if(j<steps&&top){
    const k=base+2*j;idx.push(k,k+2,k+3,k,k+3,k+1)
   }
  }
  bounds.push([x,z,u,s,w*.5+.2,large?1:.78])
 }
 const structure=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),frames.length);
 frames.forEach(([M,tint],j)=>{structure.setMatrixAt(j,M);structure.setColorAt(j,new T.Color(tint))});
 structure.castShadow=true;structure.receiveShadow=true;root.add(structure);
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(idx);geometry.computeVertexNormals();
 const print=new T.Mesh(geometry,new T.MeshPhongMaterial({specular:0x111313,shininess:18,emissive:0x090907}));
 print.receiveShadow=true;root.add(print);
 return {
  sites:bounds,
  update(x,z,bird,quality){
   const r=quality==='low'?112:236;
   root.visible=!bird&&Math.abs(z+12)<r+72&&Math.abs(x-123)<r;
   if(root.visible&&!print.material.map){print.material.map=campusAtlas(T);print.material.needsUpdate=true}
  },
  blocked(x,z){
   if(z< -84||z>58||x<103||x>141)return false;
   for(const [cx,cz,u,s,w,d] of bounds){
    const dx=x-cx,dz=z-cz,t=dx*s+dz*u;
    if(t<.24&&t> -d&&Math.abs(dx*u-dz*s)<w)return true
   }
   return false
  }
 }
}
