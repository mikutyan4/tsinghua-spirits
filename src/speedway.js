'use strict';
// The autonomous controller follows a closed line on the east pitch.
// The driver controls pace, lateral position and bursts. Curvature matters:
// the outside line covers more metres than the inside in the same turn.
const Speedway=(()=>{
 const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
 const mix=(a,b,t)=>a+(b-a)*t;
 const dots=[[500,-26],[499,-51],[505,-75],[523,-84],[544,-77],[550,-59],[542,-39],[545,-19],[527,-11],[510,-12]];
 function layout(T,seed){
  const spline=new T.CatmullRomCurve3(dots.map(([x,z])=>new T.Vector3(x,0,z)),true,'catmullrom',.48);
  spline.arcLengthDivisions=1600;
  const length=spline.getLength();
  // Cache the centre, normal and heading every quarter metre.
  const n=Math.ceil(length*4);
  const nodes=Array.from({length:n},(_,i)=>{
   const p=spline.getPointAt(i/n),t=spline.getTangentAt(i/n);
   return {x:p.x,z:p.z,dx:t.x,dz:t.z}
  });
  function sample(m,offset=0){
   const u=((m/length%1)+1)%1*n,i=Math.floor(u),a=nodes[i%n],b=nodes[(i+1)%n];
   const dx=mix(a.dx,b.dx,u-i),dz=mix(a.dz,b.dz,u-i);
   return {x:mix(a.x,b.x,u-i)-offset*dz,z:mix(a.z,b.z,u-i)+offset*dx,dx,dz,angle:Math.atan2(dx,-dz)}
  }
  const gates=Array.from({length:8},(_,i)=>{
   const m=(i+.73)*length/8;
   const lane=[-1,1,1,-1,1,-1,-1,1][(i+seed%8)%8]*(seed%16<8?1:-1);
   return {m,lane}
  });
  return {sample,gates,length}
 }
 function create(T,seed){
  return {...layout(T,seed),distance:0,offset:0,side:0,speed:0,time:0,index:0,flags:0,crashes:0,turbo:0,cool:0,overhead:false,flash:''}
 }
 const wrap=v=>Math.atan2(Math.sin(v),Math.cos(v));
 function drive(c,dt,input){
  if(c.done||!dt)return;
  c.flash='';
  if(input.alt)c.overhead=!c.overhead;
  if(input.action&&c.cool<=0){c.turbo=1.25;c.cool=4}
  const target=clamp(input.x,-1,1)*4.1;
  const N=Math.ceil(dt*90);
  for(let k=0;k<N&&!c.done;k++){
   const h=dt/N;
   const pace=input.y<-.15?4.8:c.turbo>0?18:input.y>.15?12.5:8;
   c.speed+=clamp(pace-c.speed,-18*h,12*h);
   c.turbo=Math.max(0,c.turbo-h);c.cool=Math.max(0,c.cool-h);
   // Critically damped automatic steering. Never snap sideways between lanes.
   const accel=clamp(62*(target-c.offset)-14*c.side,-27,27);
   c.side+=h*accel;c.offset=clamp(c.offset+c.side*h,-4.45,4.45);
   const turn=wrap(c.sample(c.distance+.5).angle-c.sample(c.distance-.5).angle);
   c.distance+=c.speed*h/clamp(1-c.offset*turn,.72,1.4);
   c.time+=h;
   const g=c.gates[c.index];
   if(g&&c.distance>=g.m){
    c.index++;
    if(c.offset*g.lane>1.25){
     c.flags++;c.flash='夺旗成功　'+c.flags+' / 8'
    }else if(c.offset*g.lane< -1.45){
     c.crashes++;c.speed*=.36;c.turbo=0;c.flash='撞到路锥 · 减速'
    }else c.flash='错过旗门 · 提前变道';
    g.crossed=c.time;g.success=c.offset*g.lane>1.25
   }
   if(c.distance>=c.length){c.distance=c.length;c.done=c.flags>=6?'win':'fail'}
  }
 }
 const ink=0x341966,mint=0x21ded3,gold=0xffc438,ivory=0xfffbec,orange=0xff502e;
 const makeRover=T=>typeof module!=='undefined'&&module.exports?require('./rover.js')(T):createRover(T);
 function markings(T,c,practice=false){
  // Bake the paint, alternating kerbs, luminous guide arrows and start grid
  // into one indexed mesh. The real stadium turf is visible between markings.
  const verts=[],colors=[],indices=[];
  function patch(a,b,d,e,y,color){
   const rgb=new T.Color(color),i=verts.length/3;
   for(const p of [a,b,d,e]){verts.push(p.x,y,p.z);colors.push(rgb.r,rgb.g,rgb.b)}
   indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  const strip=(m,n,l,r,y,color)=>patch(c.sample(m,l),c.sample(n,l),c.sample(n,r),c.sample(m,r),y,color);
  const intervals=360;
  for(let i=0;i<intervals;i++){
   const m=c.length*i/intervals,n=c.length*(i+1)/intervals;
   if(!practice)for(const sign of [-1,1]){
    strip(m,n,sign*5.96,sign*6.18,.046,ivory);
    strip(m,n,sign*6.2,sign*6.85,.051,i%6<3?ink:mint);
   }
   if(i%6<3&&i>2&&i<358)strip(m,n,-.075,.075,.051,ivory);
   if(i%(practice?48:12)===6){
    for(const sign of [-1,1])patch(c.sample(m,sign*1.09),c.sample(m+.88,0),c.sample(m+.43,0),c.sample(m-.45,sign*1.09),.07,ivory);
   }
  }
  const margin=practice?4:0;
  for(let i=margin;i<18-margin;i++)for(let j=0;j<3;j++)strip((j-1.5)*.66,(j-.5)*.66,i*.66-5.94,(i+1)*.66-5.94,.063,(i+j)%2?ink:ivory);
  const buf=new T.BufferGeometry();buf.setAttribute('position',new T.Float32BufferAttribute(verts,3));buf.setAttribute('color',new T.Float32BufferAttribute(colors,3));buf.setIndex(indices);
  return new T.Mesh(buf,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 }
 function createPractice({T,scene,height}){
  // Build only on the first visit. The car and its single paint mesh are
  // kept separate from race instances, including their materials and clock.
  let root,route,rover,last;
  const materials=new Set(),speed=8.5;
  function mount(){
   root=new T.Group();root.name='东操 · 无人车练习';
   route=layout(T,0);rover=makeRover(T);
   const paint=markings(T,route,true);paint.position.y=height(...dots[0])-1.65;
   root.add(paint,rover.root);scene.add(root);
   rover.root.traverse(o=>{
    if(!o.isMesh)return;
    // Screen-door fading keeps the chassis opaque and depth sorted. The
    // existing transparent contact patch can fade directly with opacity.
    if(!o.material.transparent)o.material.alphaHash=true;
    materials.add(o.material)
   })
  }
  return function practice(show,t,x,z){
   if(!show){if(root)root.visible=false;last=undefined;return}
   if(!root)mount();
   root.visible=true;
   const dt=last===undefined?0:clamp(t-last,0,.12);last=t;
   const m=t*speed,p=route.sample(m),car=rover.root;
   const distance=Number.isFinite(x)&&Number.isFinite(z)?Math.hypot(p.x-x,p.z-z):Infinity;
   const fade=clamp((distance-2.6)/2.4,0,1);
   car.visible=fade>0;
   car.position.set(p.x,height(p.x,p.z)-1.65+.035,p.z);
   if(!car.visible)return;
   const turn=wrap(route.sample(m+1.15).angle-route.sample(m-1.15).angle);
   const steer=clamp(Math.atan(turn)*1.8,-1,1);
   car.rotation.set(0,-p.angle,-steer*.025,'YXZ');
   rover.update(dt,speed,steer,false,t);
   for(const material of materials)material.opacity=fade
  }
 }
 function createEvent({T,root,eye,seed,height}){
  const c=create(T,seed),rover=makeRover(T);
  root.add(rover.root);
  const floor=height(...dots[0])-1.65;
  const geo=new T.Group();geo.position.y=floor;root.add(geo);
  const flat=color=>new T.MeshBasicMaterial({color,side:T.DoubleSide});
  const paint=color=>new T.MeshLambertMaterial({color,side:T.DoubleSide});
  const mesh=(parent,g,m,x=0,y=0,z=0)=>{
   const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o
  };
  geo.add(markings(T,c));
  const box=new T.BoxGeometry(1,1,1),flagpole=new T.CylinderGeometry(.05,.067,4.4,9);
  const purple=paint(ink),bright=flat(mint),white=flat(ivory),yellow=flat(gold),red=flat(orange);
  function place(m,d=0){
   const p=c.sample(m,d),g=new T.Group();g.position.set(p.x,0,p.z);g.rotation.y=-p.angle;geo.add(g);return g
  }
  const slab=(g,material,x,y,z,w,h,b)=>{const o=mesh(g,box,material,x,y,z);o.scale.set(w,h,b);return o};
  function banner(g,text,x,y,w,h,color='#361568',fg='#fff9e2'){
   if(typeof document==='undefined')return;
   const canvas=document.createElement('canvas');canvas.width=Math.round(174*w);canvas.height=Math.round(174*h);
   const ctx=canvas.getContext('2d');
   ctx.fillStyle=color;ctx.fillRect(0,0,canvas.width,canvas.height);
   ctx.fillStyle=fg;ctx.font='900 '+Math.round(canvas.height*.68)+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.fillText(text,canvas.width/2,canvas.height*.54,canvas.width*.94);
   const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
   mesh(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,.18)
  }
  // Festival finish line. Leave the chase camera lane clear on lap start.
  const finish=place(-.3);
  finish.name='东操 · 起终点拱门';
  for(const d of [-1,1]){
   slab(finish,purple,d*6.86,3.7,0,.5,7.4,.44);
   slab(finish,bright,d*6.86,1.95,.25,.19,3.9,.06)
  }
  slab(finish,purple,0,7,0,14.32,1.35,.32);
  slab(finish,yellow,0,6.3,0,14.32,.12,.35);
  banner(finish,'清华园     /     东操无人车赛',0,7,11.2,1.28);
  const cone=new T.CylinderGeometry(.08,.46,1.23,12),line=new T.CylinderGeometry(.216,.29,.23,12);
  const tarp=new T.PlaneGeometry(1.52,1.04);
  const flags=c.gates.map((gate,i)=>{
   const base=place(gate.m),s=gate.lane;
   for(const d of [1.8,3.45,5.1]){
    slab(base,purple,-d*s,.08,0,.92,.16,.92);
    mesh(base,cone,red,-d*s,.74,0);mesh(base,line,white,-d*s,.81,0)
   }
   const pole=mesh(base,flagpole,purple,s*5.65,2.2);
   const pennant=mesh(base,tarp,yellow,s*4.93,3.82);
   const gateLight=slab(base,yellow,s*3.49,.09,.05,4.8,.06,1.3);
   banner(base,'0'+(i+1),s*4.93,3.82,1.44,.99,'#ffca42','#361568');
   for(const d of [1.32,5.56])slab(base,yellow,d*s,.65,0,.14,1.30,.14);
   const gem=mesh(base,new T.OctahedronGeometry(.57),yellow,s*3.45,1.75);
   const halo=mesh(base,new T.TorusGeometry(.98,.052,6,32),white,s*3.45,1.75);
   return {base,gem,halo,pennant,gateLight,pole}
  });
  const current=new T.Vector3(),look=new T.Vector3();
  function update(dt,input){
   drive(c,dt,input);
   const p=c.sample(c.distance,c.offset),front=c.sample(c.distance+1.15,c.offset),rear=c.sample(c.distance-1.15,c.offset);
   const steer=clamp(Math.atan(wrap(front.angle-rear.angle))*1.8+c.side*.045,-1,1);
   const car=rover.root;
   car.position.set(p.x,floor+.035,p.z);
   car.rotation.set(0,-p.angle-Math.atan2(c.side,Math.max(c.speed,6))*.66,-steer*.043,'YXZ');
   rover.update(dt,c.speed,steer,c.turbo>0,c.time);
   flags.forEach(({gem,halo,pennant,gateLight,pole},i)=>{
    const passed=i<c.index;
    gem.visible=halo.visible=!passed;
    if(passed)gateLight.material=pennant.material=c.gates[i].success?bright:red;
    else{
     gem.rotation.y=c.time*2.3;gem.position.y=1.78+Math.sin(c.time*4)*.15;
     halo.material=i===c.index?yellow:white;
     pole.material=i===c.index?purple:white
    }
   });
   // In overhead view the elevated crossbar passes between camera and car.
   // Keep the chequered line visible, with the arch on the approach only.
   const phone=eye.aspect<1;
   finish.visible=!(c.overhead||phone)||c.distance>24;
   const behind=c.overhead?12:phone?8.9:7.8;
   const high=c.overhead?19:phone?5.7:4.5;
   const chase=c.sample(c.distance-behind,c.offset*.55);
   const aim=c.sample(c.distance+(c.overhead?6:phone?3.2:4),c.offset*.42);
   current.set(chase.x,floor+high,chase.z);
   const lock=phone?.60:.40;
   look.set(mix(aim.x,p.x,lock),floor+.78,mix(aim.z,p.z,lock));
   eye.position.copy(current);eye.lookAt(look);
   eye.fov=(phone?79:c.overhead?56:57)+(c.turbo>0?3:0);eye.updateProjectionMatrix();
   const g=c.gates[c.index],dist=g?g.m-c.distance:c.length-c.distance;
   const next=g?(g.lane<0?'左侧':'右侧')+'旗门':'冲过终点';
   return {count:c.flags,total:8,metric:Math.round(c.speed*3.6)+' km/h',
    hint:next+' · '+Math.ceil(dist)+' m',side:g?.lane,ready:!!g&&c.offset*g.lane>1.25,
    progress:c.distance/c.length,boost:c.cool,flash:c.flash,finish:c.done,
    summary:'夺旗 '+c.flags+' / 8　·　用时 '+c.time.toFixed(2)+' 秒　·　碰锥 '+c.crashes+' 次',
    score:!c.flags?0:Math.max(0,c.flags*100+Math.round(Math.max(0,40-c.time)*10)-c.crashes*15)}
  }
  return {update,state:c}
 }
 return {create,drive,createEvent,createPractice}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Speedway;
