'use strict';
// The four seasons share a single dial below the Second Gate.
// Both the hovering crystals and the accessible buttons operate it.
function createVault(T){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(44,1,.1,88),clock=new T.Group();
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false});
 renderer.outputColorSpace=T.SRGBColorSpace;
 scene.background=new T.Color(0x17123d);
 scene.fog=new T.FogExp2(0x24154d,.026);
 const pi=Math.PI,colors=[0x3efbc0,0xc390ff,0xffac2a,0x55d7ff],gold=0xffd986;
 scene.add(clock,new T.HemisphereLight(0xe4eaff,0xe8b6d6,1.84));
 const lamp=new T.DirectionalLight(0xffecc3,2.18);
 lamp.position.set(-3,5,4);scene.add(lamp);
 const rim=new T.DirectionalLight(0x8cf9fc,2.42);rim.position.set(4,4,-5);scene.add(rim);
 const portalLight=new T.PointLight(0xcaa3ff,125,8);portalLight.position.set(0,3,-3.87);scene.add(portalLight);
 const mats=new Map();
 function material(c,lit=false){
  const key=c+':'+lit;
  if(!mats.has(key))mats.set(key,lit?new T.MeshBasicMaterial({color:c}):
   new T.MeshStandardMaterial({color:c,roughness:.49,metalness:.21}));
  return mats.get(key)
 }
 function mesh(g,c,x,y,z,lit=false,parent=scene){
  const o=new T.Mesh(g,material(c,lit));
  o.position.set(x,y,z);parent.add(o);return o
 }
 const cyl=(r,h,c,y)=>mesh(new T.CylinderGeometry(r,r+.03,h,72),c,0,y,0);
 const hoop=(r,y,c,w=.018,parent=clock)=>{
  const o=mesh(new T.TorusGeometry(r,w,6,80),c,0,y,0,true,parent);
  o.rotation.x=pi/2;return o
 };
 // One draw call per repeated architectural element, including dial ticks.
 function repeat(g,c,positions,lit=false,parent=scene){
  const o=new T.InstancedMesh(g,material(c,lit),positions.length),item=new T.Object3D();
  positions.forEach(([x,y,z,a=0],i)=>{
   item.position.set(x,y,z);item.rotation.y=a;item.updateMatrix();o.setMatrixAt(i,item.matrix)
  });
  parent.add(o)
 }
 const halo=document.createElement('canvas');halo.width=halo.height=96;
 const pen=halo.getContext('2d'),grad=pen.createRadialGradient(48,48,0,48,48,48);
 grad.addColorStop(0,'white');grad.addColorStop(.28,'#ffffff94');
 grad.addColorStop(.62,'#ffffff32');grad.addColorStop(1,'#ffffff00');
 pen.fillStyle=grad;pen.fillRect(0,0,96,96);
 const texture=new T.CanvasTexture(halo);
 function glow(x,y,z,c,size,opacity){
  const mat=new T.SpriteMaterial({map:texture,color:c,blending:T.AdditiveBlending,opacity,depthWrite:false});
  const obj=new T.Sprite(mat);obj.position.set(x,y,z);obj.scale.setScalar(size);scene.add(obj);return obj
 }
 cyl(13,.4,0x231b4c,-.21);
 for(let j=0;j<4;j++){
  cyl(3.04-j*.35,.21,j%2?0x403571:0x685388,.1+j*.2);
  hoop(3.04-j*.35,.198+j*.2,gold,.014)
 }
 const shadow=new T.Mesh(new T.PlaneGeometry(3.47,2.77),
  new T.MeshBasicMaterial({map:texture,transparent:true,opacity:.74,color:0x160a2d,depthWrite:false}));
 shadow.position.y=.815;shadow.rotation.x=-pi/2;scene.add(shadow);
 for(const r of [4.59,4.74,5.9,6.7])hoop(r,.025,0xb6906b);
 const arch=Guardians.shrine(T,4);arch.position.set(0,.07,-5);arch.scale.setScalar(1.69);scene.add(arch);
 glow(0,3.46,-5.6,0x7944ff,13,.57);
 const guardian=Guardians.model(T,4);guardian.position.y=.824;guardian.scale.setScalar(1.91);scene.add(guardian);
 const goldTicks=[],ticks=[],pillars=[],bases=[],lanterns=[],hangers=[];
 for(let j=0;j<64;j++){
  const a=j*pi/32,x=Math.sin(a),z=Math.cos(a);
  (j%4?ticks:goldTicks).push([x*5.34,.025,z*5.34,a]);
  // Leave the whole entrance arc open. A column on +Z would hide the lion,
  // and the adjacent columns would hide the outer altars on narrow screens.
  if(j%4||z>.5)continue;
  pillars.push([x*9,4,z*9]);bases.push([x*9,.39,z*9]);bases.push([x*9,.97,z*9]);
  const h=j%8?3.67:3.13;
  hangers.push([x*8.41,h+2.55,z*8.41]);lanterns.push([x*8.41,h,z*8.41,a]);
  glow(x*8.41,h,z*8.41,0xffb050,2,.48)
 }
 repeat(new T.BoxGeometry(.043,.027,.46),0xab8865,ticks,true,clock);
 repeat(new T.BoxGeometry(.095,.038,.95),gold,goldTicks,true,clock);
 repeat(new T.CylinderGeometry(.29,.42,9,12),0x463976,pillars);
 repeat(new T.CylinderGeometry(.458,.48,.083,12),0xf3c780,bases);
 repeat(new T.CylinderGeometry(.013,.013,5.1,5),0xdd8942,hangers,true);
 repeat(new T.OctahedronGeometry(.18).scale(.75,2,.75),gold,lanterns,true);
 const dust=[];
 for(let i=0;i<480;i++)dust.push(Math.sin(i*37)*11,.1+(i*17%76)/10,Math.cos(i*44)*8-4);
 const stars=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(dust,3)),
  new T.PointsMaterial({color:0xffedd1,size:.067,map:texture,transparent:true,depthWrite:false}));
 scene.add(stars);
 const baseShape=new T.CylinderGeometry(.5,.561,.38,16),stoneShape=new T.OctahedronGeometry(.41).scale(.99,1.34,.99);
 const edgeShape=new T.EdgesGeometry(stoneShape),edges=new T.LineBasicMaterial({color:0xfff5da,transparent:true,opacity:.58});
 const altars=[[-4.35,-.18],[-2.34,3.25],[2.34,3.25],[4.35,-.18]].map(([x,z],i)=>{
  const root=new T.Group(),outer=i===0||i===3;
  scene.add(root);root.position.set(x,0,z);
  const y=outer?.94:.53;
  if(outer)mesh(baseShape,0x534666,0,.212,0,false,root);
  const base=mesh(baseShape,0x61537e,0,y-.212,0,false,root);
  hoop(.557,y-.39,gold,.015,root);
  const ring=hoop(.489,y,colors[i],.039,root);
  const stone=new T.Mesh(stoneShape,new T.MeshStandardMaterial({
   color:colors[i],emissive:colors[i],emissiveIntensity:.24,roughness:.24,metalness:.18
  }));
  stone.add(new T.LineSegments(edgeShape,edges));root.add(stone);
  const active=new T.PointLight(colors[i],0,5);root.add(active);
  const flare=glow(x,y+.84,z-.12,colors[i],2.23,.33);
  return {root,outer,x,y,z,stone,base,ring,active,flare}
 });
 const riddles=['冰雪化开，第一朵莲花苏醒。','荷叶盛满的雨水映出雷光。','雷声远去，路边落下最后一片杏叶。','枝头空了，桥面结出透明的花。'];
 const cast=new T.Raycaster(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let canvas,frame,step,start,sound;
 function hide(){
  cancelAnimationFrame(frame);
  if(canvas)canvas.onclick=null;
  canvas=null
 }
 function resize(w,h){
  const scale=Math.min(2,devicePixelRatio,1300/w),width=Math.round(w*scale),height=Math.round(h*scale);
  if(canvas.width===width&&canvas.height===height&&renderer.domElement.width===width&&renderer.domElement.height===height)return;
  canvas.width=width;canvas.height=height;renderer.setSize(width,height,false);
  cam.aspect=w/h;
  const fit=Math.min(1,Math.max(.74,cam.aspect*.78));
  cam.position.set(0,4.96,Math.max(10.72,13.22*fit/cam.aspect));cam.lookAt(0,2.12,0);cam.updateProjectionMatrix();
  for(const a of altars){
   const x=a.x*(a.outer?fit:fit*fit);
   a.root.position.x=a.flare.position.x=x
  }
 }
 function paint(t){
  if(!canvas?.isConnected)return;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(w&&h){
   resize(w,h);
   t=reduced?0:t*.001;
   clock.rotation.y=.062*t;stars.position.y=.24*Math.sin(t*.62);
   arch.userData.animate(t);guardian.userData.animate(t);
   for(const [i,a] of altars.entries()){
    const {stone,y,active,flare}=a;
    stone.rotation.y=t+i;stone.position.y=y+.79+.082*Math.sin(t*2+i);
    active.position.y=stone.position.y+.14;
    flare.position.y=stone.position.y;flare.scale.setScalar((a.lit?3.48:2.39)+.14*Math.sin(t*3+i));
   }
   renderer.render(scene,cam);canvas.getContext('2d').drawImage(renderer.domElement,0,0)
  }
  frame=requestAnimationFrame(paint)
 }
 function update(wrong){
  $('riddle').textContent=(wrong?'时序颠倒，再来一次。':'')+(step===4?'四时归位，镇门狮睁开了眼睛。':(step+1)+' / 4　'+riddles[(start+step)%4]);
  document.querySelector('[data-do="keeper"]').disabled=step<4;
  document.querySelectorAll('.runes button').forEach((b,i)=>{
   const on=(i-start+4)%4<step,a=altars[i];
   b.classList.toggle('lit',on);a.lit=on;a.active.intensity=on?8:0;
   a.flare.material.opacity=on?.78:.33;a.stone.material.emissiveIntensity=on?.72:.24;
   a.stone.scale.setScalar(on?1.19:1)
  })
 }
 function turn(n){
  if(step===4||!canvas)return;
  const ok=(start+step)%4===n;
  step=ok?step+1:0;update(!ok);sound(step===4?'win':ok?'pay':'guard')
 }
 const hitList=altars.flatMap(p=>[p.stone,p.base,p.ring]),center=new T.Vector3();
 function pick(e){
  const r=canvas.getBoundingClientRect();
  const x=e.clientX-r.left,y=e.clientY-r.top;
  cast.setFromCamera({x:x*2/r.width-1,y:1-y*2/r.height},cam);
  const hit=cast.intersectObjects(hitList,false)[0];
  if(hit)return turn(altars.findIndex(a=>hit.object.parent===a.root));
  // Keep a finger-sized target around the moving crystal on small canvases.
  let nearest=-1,distance=24;
  for(const [i,{stone}] of altars.entries()){
   stone.getWorldPosition(center).project(cam);
   const d=Math.hypot(x-r.width*(1+center.x)*.5,y-r.height*(1-center.y)*.5);
   if(d<distance){distance=d;nearest=i}
  }
  if(nearest>=0)turn(nearest)
 }
 function open(fx){
  hide();sound=fx;start=Math.floor(Math.random()*4);step=0;canvas=$('vault');
  canvas.onclick=pick;update(false);frame=requestAnimationFrame(paint)
 }
 return {open,turn,hide,ready:()=>step===4}
}
