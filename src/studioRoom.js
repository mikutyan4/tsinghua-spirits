'use strict';
// A walkable teaching space at the location of the selected building. The
// existing campus shells have solid walls. Load the interior only on entry.
function createStudioRoom({T,scene,root,kit,id,site,title,spot}){
 const {label}=kit;
 const entry=spot||SPOTS[id];
 const [x,z]=id===2?[322,271]:[entry.tx,entry.tz];
 root.position.set(x,.28,z);
 root.rotation.y=id===2?0:Math.atan2(entry.x-x,entry.z-z);
 const hall=new T.Group();hall.name=site+' · '+title;root.add(hall);
 const isArt=spot&&!['service','labcourse'].includes(spot.kind)||[4,5,7,15,18,20].includes(id),optical=id===16;
 const theme={
  2:[0x253451,0x89dbff],3:[0x20213c,0x89adff],4:[0x5b3328,0xffcc62],
  5:[0x642738,0xfaa789],6:[0x13324b,0x74e8ff],7:[0x193733,0x90f2b1],
  8:[0x22324c,0xffc059],9:[0x24463f,0xffd574],11:[0x404351,0xffd699],
  13:[0x1e354f,0x97f0cf],15:[0x44293b,0xffbd62],16:[0x111e37,0x53e5e2],
  17:[0x292646,0x79baff],18:[0x43261e,0xffcd7a],20:[0x18243a,0xf8b9a1]
  }[id]||({stage:[0x541d34,0xffcb75],concert:[0x33224e,0xffe299],dorm:[0x224947,0xf9cf64],
  library:[0x21403e,0xf9d98c],classroom:[0x25443c,0xffde95],museum:[0x512a25,0xffdb98],
  service:[0x5d3155,0xf1bc79],labcourse:[0x1e4146,0x80dfca]})[spot?.kind]||[0x252c42,0xffd382];
 const [dark,accent]=theme,night=['stage','concert'].includes(spot?.kind)||optical||id===20||id===3;
 const walnut=isArt?0x6d3c30:0x2d3545,wall=night?0x263653:isArt?0xb88059:0x8295ac;
 const brass=isArt?0xdfad59:0x8f9db7;
 scene.background=new T.Color(night?0x141d34:0xada7ab);
 scene.fog=new T.FogExp2(night?0x182133:0x605d79,.012);
 const batches=[[],[]],m=new T.Object3D();
 function part(x,y,z,w,h,d,col,lit=false){
  m.position.set(x,y,z);m.scale.set(w,h,d);m.updateMatrix();
  batches[+lit].push([m.matrix.clone(),new T.Color(col)])
 }
 function batch(parent){
  for(const [index,items] of batches.entries()){
   if(!items.length)continue;
   const material=index?new T.MeshBasicMaterial():new T.MeshPhongMaterial({shininess:18,specular:0x201d1c});
   const block=new T.InstancedMesh(new T.BoxGeometry(),material,items.length);
   items.forEach(([mat,color],i)=>{block.setMatrixAt(i,mat);block.setColorAt(i,color)});
   block.receiveShadow=!index;parent.add(block);items.length=0
  }
 }
 // Grid floor, inlaid brass, lab markings, diffused light from the side windows.
 const wood=isArt||id===11;
 const plane=new T.PlaneGeometry(1,1);
 const paint=(w,h,fn)=>{
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');c.width=w;c.height=h;
  fn(c.getContext('2d'),w,h);
  const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  return texture
 };
 let seed=(spot?.id??Math.max(0,id))*55+5;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const floorMap=paint(1536,1536,(c,w,h)=>{
  c.fillStyle=wood?'#49332e':'#263450';c.fillRect(0,0,w,h);
  for(let i=0;i<16;i++)for(let j=-1;j<(wood?64:16);j++){
   const a=wood?24:96;
   c.fillStyle=wood?'hsl(24,30%,'+(32+rand()*7)+'%)':night?'hsl(216,31%,'+(24+rand()*3)+'%)':'hsl(218,14%,'+(51+rand()*3)+'%)';
   c.fillRect(i*96+1,j*a+1+(wood?i%2*12:0),95,a-1)
  }
  for(let i=0;i<9600;i++){
   c.fillStyle=rand()>.46?'#fff1':'#0001';
   c.fillRect(rand()*w,rand()*h,wood?rand()*39:2,.7)
  }
  for(let i=0;i<6;i++){
   c.save();c.translate(300,280+i*182);c.transform(1,-.175,0,1,0,0);
   const g=c.createLinearGradient(0,0,830,0);
   g.addColorStop(0,night?'#74caff16':'#fff1bf38');g.addColorStop(1,'#fff0');
   c.fillStyle=g;c.fillRect(0,0,820,104);c.restore()
  }
  const g=c.createRadialGradient(768,552,270,768,552,810);
  g.addColorStop(0,'#100a2600');g.addColorStop(1,'#0a071f90');c.fillStyle=g;c.fillRect(0,0,w,h)
 });
 const floor=new T.Mesh(plane,new T.MeshPhongMaterial({map:floorMap,shininess:28,specular:0x111018}));
 floor.scale.set(20,27,1);floor.position.set(0,-.015,5.95);floor.rotation.x=-Math.PI*.5;
 floor.receiveShadow=true;hall.add(floor);
 for(const s of [-1,1]){
  part(7.45*s,.001,0,.035,.01,13,accent);
  part(0,.001,6.5*s,14.93,.01,.035,accent)
 }
 part(0,5,-7.6,20,10,.2,wall);
 for(let i=-9;i<=9;i++){
  part(i,3.1,-7.38,.95,5.8,.15,walnut);
  part(i,1.7,-7.27,.88,2.6,.10,dark);
  part(i,.82,-7.193,.76,.015,.06,brass);
  part(i,4.5,-7.19,.055,2.16,.09,brass)
 }
 for(const y of [.27,3.1,5.95,8.86]){
  part(0,y,-7.17,20,.19,.35,dark);part(0,y+.1,-6.98,20,.035,.04,brass)
 }
 part(0,4.45,-7.07,7.44,1.79,.21,dark);
 for(const y of [3.65,5.25])part(0,y,-6.94,7.1,.026,.04,accent,true);
 label(hall,site+'  /  '+title,0,4.53,-6.941,6.8,.76,'transparent',0xffefc7);
 label(hall,'T S I N G H U A    •    '+(spot?'CAMPUS':String(id+1).padStart(2,'0')),0,3.98,-6.938,3.25,.29,'transparent',accent);
 for(const s of [-1,1]){
  for(let i=0;i<3;i++){
   const x=s*(4.59+1.86*i);
   part(x,2.38,-6.89,1.7,4.48,.53,dark);
   for(let j=0;j<5;j++){
    const y=.46+j*.78;
    part(x,y,-6.52,1.74,.09,.85,walnut);
    if(isArt||id===11){
     for(let k=0;k<8;k++){
      const h=.25+rand()*.42;
      part(x-.68+k*.19,y+.05+h/2,-6.47,.164,h,.38,[dark,0xa35544,0x4c696a,0xc4a580,0x694248][Math.floor(rand()*5)]);
      part(x-.68+k*.19,y+.16,-6.27,.134,.045,.02,brass)
     }
    }else{
     part(x,y+.36,-6.49,1.44,.48,.45,wall);
     part(x-.22,y+.36,-6.25,.79,.28,.04,dark);
     for(let k=0;k<4;k++)part(x+.27+.092*k,y+.4,-6.23,.05,.06,.03,rand()>.5?accent:0xffb449,true);
     for(let k=0;k<3;k++)part(x+.42,y+.18+.047*k,-6.22,.39,.018,.03,dark)
    }
   }
  }
  part(s*3.93,4.1,-6.84,.055,3.17,.08,accent,true)
 }
 for(let i=-3;i<=3;i++){
  part(i*2.62,7.38,-7.3,2.4,2.1,.11,night?0x244369:0xe0e7e6,true);
  for(let k=0;k<3;k++)part(i*2.62-.6+k*.6,7.4,-7.17,.046,2.1,.08,dark);
  part(i*2.62,7.63,-7.13,2.45,.056,.08,dark)
 }
 batch(hall);
 const sides=[];
 for(const s of [-1,1]){
  const group=new T.Group();hall.add(group);sides.push([s,group]);
  part(s*9.18,4.9,3.1,.2,9.8,21.2,dark);
  for(let j=0;j<6;j++){
   const z=-5.7+j*3.48;
   part(s*8.99,4.56,z,.14,5.65,3.15,night?0x2e5c84:0xd8ebf0,true);
   for(let k=0;k<4;k++)part(s*8.83,4.56,z+k*.73-1.09,.17,5.7,.056,walnut);
   for(let k=0;k<4;k++)part(s*8.78,2.47+k*1.35,z,.16,.045,3.16,brass);
   part(s*8.87,.86,z,.45,1.65,3.36,wall);
   part(s*8.59,1.68,z,.96,.14,3.49,brass);
   part(s*8.72,4.9,z-1.63,.46,9.8,.28,walnut);
   part(s*8.43,4.9,z-1.63,.015,9.8,.04,accent,true);
   for(let k=0;k<7;k++)part(s*8.51,6.6+k*.13,z,.58,.08,3.29,walnut)
  }
  batch(group)
 }
 const ceiling=new T.Group();hall.add(ceiling);
 part(0,9.99,2,18.4,.15,21,dark);
 for(let i=0;i<5;i++){
  const z=-6.5+i*3.96;
  part(0,9.48,z,18.5,.46,.25,walnut);
  for(let s of [-1,1]){
   part(4.3*s,9.16,z,6.5,.12,.44,brass);part(4.3*s,9.07,z,6.41,.08,.4,0xfff2d9,true)
  }
 }
 batch(ceiling);
 const front=new T.Group();hall.add(front);
 part(0,5,10,18.4,10,.32,wall);part(0,1.7,9.8,3.6,3.4,.14,walnut);
 for(const s of [-1,1])part(.88*s,2.2,9.65,1.35,1.55,.14,0x8fbed2,true);
 part(0,1.8,9.57,.08,3.6,.14,brass);
 label(front,'清华园  /  出口',0,3.86,9.72,3.4,.5).rotation.y=Math.PI;
 batch(front);
 const sky=new T.HemisphereLight(0xfff4ea,0xb7c9fa,1.72);hall.add(sky);
 const key=new T.DirectionalLight(0xffecd4,2.05);
 key.position.set(-7,10,5);key.castShadow=true;key.shadow.mapSize.set(1024,1024);
 const c=key.shadow.camera;Object.assign(c,{left:-10,right:10,top:10,bottom:-10,near:.1,far:38});c.updateProjectionMatrix();
 key.shadow.bias=-.00025;key.shadow.normalBias=.016;
 hall.add(key,key.target);
 const rim=new T.DirectionalLight(0xb9dfff,1.25);rim.position.set(4,7,-7);hall.add(rim,rim.target);
 const local=new T.Vector3();
 function ready(){
  for(const child of root.children)if(child!==hall)child.traverse(o=>{
   if(o.isMesh&&!o.material?.transparent&&!o.material?.isMeshBasicMaterial&&!o.isInstancedMesh){
    o.castShadow=true;o.receiveShadow=true
   }
  })
 }
 function render(renderer,eye){
  root.worldToLocal(local.copy(eye.position));
  front.visible=kit.walking();
  for(const [sign,side] of sides)side.visible=local.x*sign<8.05;
  ceiling.visible=local.y<8.68;
  const shadow=renderer.shadowMap,was=shadow.needsUpdate,clear=renderer.autoClear;
  try{
   renderer.autoClear=true;shadow.needsUpdate=true;
   renderer.render(scene,eye)
  }finally{shadow.needsUpdate=was;renderer.autoClear=clear}
 }
 return {ready,render,dispose:()=>key.shadow.dispose()}
}
