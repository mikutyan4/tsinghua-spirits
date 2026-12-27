'use strict';
// The easel and the pond already exist in the campus. Coordinates are in
// metres, measured from the two nearby wild encounters.
function createMoonPond(T,scene,locs){
 const board=locs[49],shore=locs[50],tau=Math.PI*2;
 const sites=[
  new T.Vector3(board.x+6.95,1.414,board.z+1.1),
  new T.Vector3(shore.x-8.4,-.92,shore.z-8.6)
 ];
 const parts=[],point=new T.Vector3();
 function mesh(parent,geometry,material){
  const m=new T.Mesh(geometry,material);parent.add(m);return m
 }
 function texture(w,h,draw){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  draw(canvas.getContext('2d'));
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  return map
 }
 function notice(group){
  // Align with the east-side print at z=24.1, just ahead of its bowed paper.
  group.rotation.y=-1.58911;
  const map=texture(960,640,c=>{
   const gold='#ffda80',cream='#fff4d5';
   const sky=c.createLinearGradient(0,0,110,620);
   sky.addColorStop(0,'#281246');sky.addColorStop(.58,'#492b79');sky.addColorStop(1,'#126472');
   c.fillStyle=sky;c.fillRect(0,0,960,640);
   function disc(x,y,r,color){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
   }
   for(let k=1;k<94;k++)disc(47+(k*223)%867,50+(k*97)%412,k%4*.72,'#fff3ba88');
   disc(703,278,183,gold);disc(703,278,168,cream);
   for(let i=0;i<17;i++){
    c.beginPath();c.moveTo(0,444+i*14);
    c.bezierCurveTo(395,378+i*17,602,538+i*4,960,395+i*17);
    c.lineTo(960,640);c.lineTo(0,640);
    c.fillStyle=i%2?'#13405b':'#175769';c.fill();
    c.strokeStyle=i%3?'#89d3c8':'#f9d592';c.lineWidth=i%3?1.4:3;c.stroke()
   }
   c.lineWidth=3;c.strokeStyle=gold;c.strokeRect(24,24,912,592);
   c.fillStyle=gold;c.fillRect(71,80,264,70);
   c.font='bold 44px "Noto Sans CJK SC",sans-serif';c.fillStyle='#372454';c.fillText('校 园 委 托',90,132,226);
   c.font='bold 102px "Noto Serif CJK SC",serif';c.fillStyle=cream;c.fillText('荷塘月鲤',65,280,419);
   c.font='bold 43px "Noto Sans CJK SC",sans-serif';c.fillStyle=gold;c.fillText('近春园  ·  摄影征集',73,370,414)
  });
  const print=mesh(group,new T.PlaneGeometry(2.98,1.98),new T.MeshBasicMaterial({map}));
  print.position.z=.036;
  const letter=new T.Group();group.add(letter);
  const paper=mesh(letter,new T.BoxGeometry(1.03,.68,.075),new T.MeshBasicMaterial({color:0xffde97}));
  const fold=texture(512,336,c=>{
   c.fillStyle='#fff7dc';c.fillRect(0,0,512,336);c.lineWidth=9;c.strokeStyle='#b15c48';
   c.strokeRect(5,5,502,326);c.beginPath();c.moveTo(0,336);c.lineTo(256,119);c.lineTo(512,336);c.stroke();
   c.beginPath();c.moveTo(0,0);c.lineTo(256,203);c.lineTo(512,0);
   c.fillStyle='#ffe6b4';c.fill();c.stroke()
  });
  mesh(paper,new T.PlaneGeometry(1.03,.68),new T.MeshBasicMaterial({map:fold})).position.z=.04;
  const seal=mesh(letter,new T.CylinderGeometry(.112,.125,.05,24),new T.MeshBasicMaterial({color:0xc5354d}));
  seal.rotation.x=Math.PI/2;seal.position.set(0,-.06,.064);
  const jewel=mesh(letter,new T.OctahedronGeometry(.079),new T.MeshBasicMaterial({color:0xffdf8c}));
  jewel.position.set(0,-.06,.095);jewel.scale.set(.66,1,.37);
  return t=>{
   letter.position.set(.68,.11+.065*Math.sin(2.5*t),.38);
   letter.rotation.set(.09,.19*Math.sin(2*t),-.13+.055*Math.sin(1.9*t))
  }
 }

 // A 2.5 s arc in a 4 s loop. Keep the shutter and model on one clock.
 const travel=t=>((t%4)-2)/1.25;
 const frame=t=>Math.max(0,1-travel(t)**2);
 function jump(group){
  group.rotation.y=Math.atan2(3.2,5.6);
  const body=new T.Group();group.add(body);
  const koi=createFamiliar(T,20,2,false);body.add(koi);koi.position.y=-.97;
  const glow=texture(128,128,c=>{
   const grad=c.createRadialGradient(64,64,0,64,64,64);
   grad.addColorStop(0,'#fff6af');grad.addColorStop(.31,'#ffdf7955');grad.addColorStop(1,'#ffc98100');
   c.fillStyle=grad;c.fillRect(0,0,128,128)
  });
  const light=new T.Sprite(new T.SpriteMaterial({map:glow,blending:T.AdditiveBlending,depthWrite:false}));
  light.scale.setScalar(2.55);light.position.set(-.17,.38,-.46);body.add(light);
  const ripple=new T.RingGeometry(.976,1,64);
  const waves=Array.from({length:6},(_,i)=>{
   const ring=mesh(group,ripple,new T.MeshBasicMaterial({color:i%3?0x94ffea:0xffeca3,transparent:true,depthWrite:false}));
   ring.rotation.x=-Math.PI/2;ring.position.set(i<3?-1.34:1.34,.025,0);ring.renderOrder=6;
   return ring
  });
  const drops=new T.InstancedMesh(new T.OctahedronGeometry(),new T.MeshBasicMaterial(),32);
  drops.instanceMatrix.setUsage(T.DynamicDrawUsage);drops.frustumCulled=false;group.add(drops);
  const spot=new T.Object3D();
  for(let i=0;i<32;i++)drops.setColorAt(i,new T.Color(i<12?0xffe782:i%2?0x7af3fa:0xf4fffb));
  // Campus water caches the reflection while the camera stands still.
  // Draw moving objects only through the walking camera to avoid a frozen twin.
  eye.layers.enable(4);
  group.traverse(o=>{o.layers.set(4);o.castShadow=false});
  return t=>{
   const u=travel(t),h=1-u*u;
   body.visible=h>-.68;
   if(body.visible){
    body.position.set(1.34*u,1.83*h,.18*h);
    body.rotation.set(.4*u,.61+.19*u,-.48*u,'YXZ');
    koi.userData.animate(t*1.6);light.material.opacity=frame(t)
   }
   waves.forEach((ring,i)=>{
    const age=(t+4-(i<3?.75:3.25)-.17*(i%3))%4;
    ring.visible=age<1.82;
    ring.scale.setScalar(.15+age*1.16);
    ring.material.opacity=.85*Math.max(0,1-age/1.82)
   });
   for(let i=0;i<32;i++){
    const a=i*2.4+t*.55;
    if(i<12){
     const f=(t*.5+i*.38)%1,r=.84+.26*Math.cos(i);
     spot.position.set(1.76*r*Math.cos(a),.07+f*(1+frame(t)*1.9),.86*Math.sin(a));
     spot.scale.set(.034,.096,.034).multiplyScalar(Math.sin(f*Math.PI))
    }else{
     const launch=(t%4)<2,age=(t%4)-(launch?.65:3.08)-.04*(i%4);
     const f=age/(.61+.064*(i%5)),r=.16+f*.93;
     spot.position.set((launch?-1.34:1.34)+r*Math.cos(a),3.6*f*(1-f),r*Math.sin(a));
     spot.scale.set(.032,.073,.032).multiplyScalar(f>0&&f<1?1-f*.56:0)
    }
    spot.updateMatrix();drops.setMatrixAt(i,spot.matrix)
   }
   drops.instanceMatrix.needsUpdate=true
  }
 }
 function update(phase,t){
  for(const item of parts)if(item)item.group.visible=false;
  if(phase!==0&&phase!==1)return false;
  const site=sites[phase],d=eye.position.distanceTo(site);
  if(d>48)return false;
  point.copy(site);point.y+=phase;point.project(eye);
  if(d>4&&(point.z>1||Math.abs(point.x)>1.6||Math.abs(point.y)>1.6))return false;
  if(!parts[phase]){
   const group=new T.Group();group.position.copy(site);
   group.name=phase?'近春园 · 荷塘月鲤':'学堂路 · 校园委托';
   parts[phase]={group,animate:phase?jump(group):notice(group)};
   scene.add(group)
  }
  const item=parts[phase];item.group.visible=true;item.animate(t);
  return true
 }
 update.frame=frame;
 return update
}
