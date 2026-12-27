'use strict';
// https://m.thepaper.cn/newsDetail_forward_14041233
// Tsinghua's canal photograph series, in particular views 5, 7–17 and
// 23–25. The different parapets and creeper coverage are approximated.
// Mask 11 is the vertical edge of the recessed water, in six-vertex strips.
// The normal (dz,-dx) points across the river. Use the same survey as the
// water and the navigation grid, keeping the mouths of the bridges open.
function riverPanels(scene,data){
 const grid=new Uint8Array(data.paths);
 const open=(x,z)=>grid[Math.floor((z+910)*2)*3800+Math.floor((x+940)*2)]>0;
 const panels=[];
 // Axes of the local arched spans that extend beyond the raster paths.
 const gaps=[
  [-146.27,504.7,.048,1,7,3.12],[-189.66,138.56,.068,1,6.05,3],
  [-118.44,133.77,.068,1,6.62,1.54],[-30.81,131.38,.061,1,6.31,3.12],
  [26.05,139.5,.994,-.105,6.11,3.14],[-550.25,187.75,.051,1,5.68,2.13],
  [-743.36,612.94,1,-.06,10.99,2.27],[-742.53,398.35,.99,-.141,7.04,1.84]
 ];
 function reach(x,z,dx,dz){
  // Deliberately stop before the lotus ponds, their islands, and the
  // rock-lined bend around the northern timber arch.
  if(z< -721)return 0;
  if(z<110&&x> -169&&x<67)return z< -586?3:1;
  if(z>366&&z<627&&x> -713&&x<65&&(z>569||x> -288&&z>478||x>6))return 2;
  if(x< -704&&x> -761&&z>239&&z<589&&Math.abs(dz)>.59)return 1;
  if(x< -550&&x> -713&&z>173&&z<240)return 1;
  if(z>109&&z<201&&x> -557&&x<21&&Math.abs(dx)>.71&&
     Math.abs(z-(x< -220?138+(-220-x)*.15:130-x*.047))<16)return 1;
  if(x>17&&x<71&&z>109&&z<222&&Math.abs(dz)>.54)return 1;
  return 0
 }
 function cut(x,z,dx,dz){
  // The existing observation rail near the library has its own collision.
  if(x> -218.35&&x< -194.53&&Math.abs(z-145.44+(x+206.46)*.12)<1.17)return true;
  for(const [cx,cz,s,c,L,W] of gaps){
   const a=x-cx,b=z-cz;
   if(Math.abs(a*s+b*c)<L+1.33&&Math.abs(a*c-b*s)<W+.55)return true
  }
  if(Math.hypot(x-3.2,z+778.4)<44)return true;
  return open(x+dz*1.52,z-dx*1.52)&&open(x+dz*2.81,z-dx*2.81)
 }
 for(const m of scene.children){
  const a=m.geometry?.attributes,p=a?.position,mask=a?.mask;
  if(!m.isMesh||m.castShadow||!mask||!p||mask.getX(0)!==11)continue;
  for(let i=0;i+5<p.count&&mask.getX(i)===11;i+=6){
   const x=p.getX(i),z=p.getZ(i),u=p.getX(i+1)-x,v=p.getZ(i+1)-z;
   const len=Math.hypot(u,v);
   if(len<.96)continue;
   const dx=u/len,dz=v/len;
   const kind=reach(x+u/2,z+v/2,dx,dz);
   if(!kind)continue;
   // Split the run at every real opening, including bike paths and streets.
   const n=Math.ceil(len/.48),inc=len/n;
   let begin=0;
   for(let j=0;j<=n;j++){
    const along=(j+.5)*inc;
    if(j<n&&!cut(x+dx*along,z+dz*along,dx,dz))continue;
    const span=j*inc-begin;
    if(span>1.01){
     const count=Math.max(1,Math.round(span/(kind===2?2.61:2.11))),length=span/count;
     for(let k=0;k<count;k++){
      const t=begin+(k+.5)*length;
      panels.push({x:x+t*dx,z:z+t*dz,dx,dz,length,kind,first:k===0,last:k===count-1})
     }
    }
    begin=(j+1)*inc
   }
  }
 }
 return panels
}
function createRiverbanks(T,scene,data){
 const runs=riverPanels(scene,data);
 const root=new T.Group();root.name='万泉河 · 两岸石栏与地锦';scene.add(root);
 const all=[],M=new T.Matrix4(),col=new T.Color();
 const pc=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 let p=[],c=[],idx=[],uv=[],seed=9035;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function v(x,y,z,color,light=1,u=0,t=0){
  p.push(x,y,z);col.setHex(color);c.push(col.r*light,col.g*light,col.b*light);uv.push(u,t);return p.length/3-1
 }
 function quad(a,b,c,d){idx.push(a,b,c,a,c,d)}
 function box(x,y,z,w,h,d,tint){
  const offset=p.length/3;
  for(const j of [-1,1])for(const l of [-1,1])for(const k of [-1,1])
   v(x+k*w/2,y+l*h/2,z+j*d/2,tint,l<0?.79:1);
  for(const f of [[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]])quad(...f.map(i=>offset+i))
 }
 function layer(name,cap,mat=pc,cast=true){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));
  if(mat!==pc)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(idx);p=[];c=[];idx=[];uv=[];
  const geom=g.toNonIndexed();geom.computeVertexNormals();
  const m=new T.InstancedMesh(geom,mat,cap);m.name=name;m.count=0;
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;
  m.castShadow=cast;m.receiveShadow=true;root.add(m);all.push(m);return m
 }
 function instance(m,x,z,dx,dz,scale,tint,height=1,offset=0){
  if(m.count>=m.instanceMatrix.count)return;
  // X follows the bank, local negative Z is riverward.
  M.set(dx*scale,0,-dz,x,0,height,0,offset,dz*scale,0,dx,z,0,0,0,1);
  m.setMatrixAt(m.count,M);m.setColorAt(m.count++,col.setScalar(tint))
 }
 // Rough ashlar: irregular beds, struck mortar joints and a dark tidal line.
 function texture(width,height,draw){
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
  draw(canvas.getContext('2d'),width,height);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
  map.wrapS=map.wrapT=T.RepeatWrapping;return map
 }
 const stones=texture(768,384,(g,W,H)=>{
  g.fillStyle='#504f42';g.fillRect(0,0,W,H);
  for(let j=0;j<5;j++){
   let x=-68;
   while(x<W){
    const y=j*H/5+1,w=96+rnd()*127,h=H/5-3;
    const t=Math.round(118+rnd()*40);
    g.fillStyle='rgb('+t+','+(t-5)+','+(t-16)+')';
    g.beginPath();g.moveTo(x+7,y+1);
    for(const [a,b] of [[w-9,0],[w-4,6],[w-3,h-10],[w-12,h],[7,h-2],[1,h-8],[1,14]])g.lineTo(x+a,y+b);
    g.fill();
    g.fillStyle='#e8dfc967';g.fillRect(x+9,y+3,w-25,2.5);
    x+=w
   }
  }
  for(let i=0;i<24800;i++){
   g.fillStyle=i%3?'#2d251d1c':'#eee8c72a';g.fillRect(rnd()*W,rnd()*H,rnd()*5,rnd()*3)
  }
  for(let i=0;i<148;i++){
   const x=rnd()*W;g.fillStyle='#33422030';
   g.fillRect(x,H-rnd()*94,rnd()*28,96)
  }
 });
 const cladding=new T.MeshLambertMaterial({vertexColors:true,map:stones,side:T.DoubleSide});
 for(const y of [-1.07,-.735,-.56,.048]){
  const b=p.length/3;
  for(const side of [-1,1])v(side*.501,y,-.037,0xffffff,y<-.7?.34:y<0?.74:1,(side+1)/2,(y+1.07)/1.118);
  if(b)quad(b-2,b-1,b+1,b)
 }
 const wall=layer('驳岸 · 湿痕与毛石',1640,cladding,false);
 // White marble panels, raised handrail and square carved posts.
 box(0,.188,0,1.01,.13,.301,0xada99b);
 box(0,.546,0,.977,.61,.127,0xd4cfc2);
 box(0,.833,0,1,.118,.19,0xe3ded5);
 const marble=layer('校河 · 浅色栏板',1250);
 for(const side of [-1,1]){
  box(0,.541,side*.073,.786,.358,.031,0xc5c1b4);
  for(const top of [-1,1])box(0,.553+top*.192,side*.084,.836,.04,.052,0xd9d3c4)
 }
 const relief=layer('栏板 · 浅雕边框',370,pc,false);
 box(0,.557,0,.244,.891,.247,0xe1dac9);
 box(0,.942,0,.26,.068,.268,0xd4cdbf);
 const pier=layer('望柱 · 柱身',1310);
 // Lathed lotus finial, set on a narrow beaded collar.
 for(const [y,r,tint] of [[.958,.137,0xb9b3a5],[1.008,.103,0xf0eadd],[1.045,.119,0xaaa791],
    [1.113,.126,0xdcd7ca],[1.167,.107,0xece7da],[1.239,.031,0xede9e6],[1.257,.004,0xf1eee1]]){
  const b=p.length/3;
  for(let k=0;k<8;k++)v(Math.cos(k*Math.PI/4)*r,y,Math.sin(k*Math.PI/4)*r,tint);
  if(b)for(let k=0;k<8;k++){const a=b+k,d=b+(k+1)%8;quad(a-8,a,d,d-8)}
 }
 const finial=layer('望柱 · 莲苞',355,pc,false);
 // Lower, open stone rails along Qinghua Road.
 box(0,.266,0,1.007,.296,.33,0xaaa696);
 for(let i=-3;i<=3;i++)box(i*.127,.635,0,.045,.505,.131,0x938e80);
 box(0,.925,0,1.006,.139,.269,0xc1baab);
 const lowRail=layer('清华路 · 透空灰石栏',733);
 // Leaves are drawn on a draping mesh that turns over the parapet lip.
 // Three patterns let the colour change gradually along a continuous run.
 function creeper(name,palette){
  const map=texture(512,512,(g,W,H)=>{
   for(let row=0;row<2;row++)for(let j=0;j<32;j++){
    const x=(j+rnd())*W/32;
    const end=H*(.21+.39*rnd()+.34*(1+Math.sin(x/43))/2);
    let X=x,Y=3;
    g.lineWidth=2;g.strokeStyle='#503022';
    const phase=rnd()*6.28;
    for(let y=6;y<end;y+=8+rnd()*8){
     const u=x+Math.sin(y*.046+phase)*9;
     g.beginPath();g.moveTo(X,Y);g.lineTo(u,y);g.stroke();X=u;Y=y;
     const a=(rnd()-.5)*1.53,l=11+rnd()*12,co=Math.cos(a)*l,si=Math.sin(a)*l;
     g.fillStyle=palette[Math.floor(rnd()*(palette.length-2))+row];
     g.beginPath();g.moveTo(X,Y);
     for(const [t,h] of [[.64,.04],[.49,.52],[.69,.62],[.24,.69],[0,1.15],[-.54,.73],[-.75,.41],[-.46,.32],[-.65,.08]]){
      g.lineTo(X+t*co+h*si,Y+h*co-t*si)
     }
     g.fill()
    }
   }
  });
  // Fold over the coping. The lower strands stay clear of the water.
  for(const [y,z,t] of [[.879,-.01,1],[.734,-.15,.904],[.35,-.147,.683],[.157,-.217,.571],[-.799,-.161,0]]){
   const b=p.length/3;
   for(let j=0;j<=6;j++){
    const x=j/6;
    v((x-.5)*1.08,y+.066*Math.sin(j*2.4)*(1-t),z-rnd()*.07,0xffffff,.8+t*.32,x,t)
   }
   if(b)for(let j=0;j<6;j++)quad(b+j-7,b+j-6,b+j+1,b+j)
  }
  return layer(name,536,new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:.39}),false)
 }
 const drapes=[
  creeper('地锦 · 深绿',['#274119','#405025','#3b5216','#486b23','#57732b','#798c28','#779828']),
  creeper('地锦 · 褐绿',['#4e2415','#615021','#873718','#536c23','#967720','#ab5219','#8d6e23']),
  creeper('地锦 · 绛红',['#501a17','#85201b','#8c2c1d','#ad3921','#c34c21','#ae231e','#d85d38'])
 ];
 // The same coverage is used for the reflection pass and the walking view.
 let ox=1e5,oz=1e5,last;
 return {update(x,z,bird,quality){
  root.visible=!bird;if(bird)return;
  if(quality===last&&(x-ox)**2+(z-oz)**2<5)return;
  ox=x;oz=z;last=quality;
  const high=quality==='high';
  for(const m of all)m.count=0;
  for(const r of runs){
   const X=r.x,Z=r.z,d=(X-x)**2+(Z-z)**2;
   if(d>(high?215:114)**2)continue;
   const {dx,dz,length:w,kind}=r;
   const tint=.95+.08*Math.sin(X*4.234+Z*2.33);
   if(d<(high?127:74)**2)instance(wall,X,Z,dx,dz,w,tint);
   if(kind===3)continue;
   const rail=kind===1?marble:lowRail;
   instance(rail,X,Z,dx,dz,w,tint);
   if(kind===1&&d<43**2)instance(relief,X,Z,dx,dz,w,tint);
   for(let j=0;j<=(r.last?1:0);j++){
    const u=X+dx*w*(j-.5),v=Z+dz*w*(j-.5);
    instance(pier,u,v,dx,dz,1,tint);
    if(kind===1&&d<(high?71:43)**2)instance(finial,u,v,dx,dz,1,tint)
   }
   if(kind===1&&d<(high?113:70)**2){
    const growth=.49+.283*Math.sin(X*.116+Z*.129)+.271*Math.cos(X*.45-Z*.218)+.087*Math.sin(X*23.47);
    const hue=Math.sin(X*.033-Z*.047)+.24*Math.cos(X*.165+Z*.114);
    const mat=drapes[hue<.02?0:hue<.48?1:2];
    if(growth>.058){
     const h=.46+.485*growth;
     instance(mat,X,Z,dx,dz,w,.83+.165*tint,h,.856*(1-h)-.044)
    }
   }
  }
  for(const m of all){
   m.visible=m.count>0;
   if(m.visible){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
  }
 }}
}
if(typeof module!=='undefined'&&module.exports)module.exports={createRiverbanks,riverPanels};
