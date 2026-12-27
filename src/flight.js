'use strict';
// Units are metres in the existing campus. The rails steer around the bend
// north of the lawn. The player owns the other two axes, even in that turn.
function createFlight({T,root,eye,seed=1}){
 const V=T.Vector3,up=new V(0,1,0),tau=2*Math.PI;
 const clamp=T.MathUtils.clamp;
 const waypoints=[
  [-148,49,630],[-148,40,476],[-142,46,342],[-125,55,182],
  [127,60,183],[319,67,274],[542,77,415],[747,79,461]
 ];
 const path=new T.CatmullRomCurve3(waypoints.map(p=>new V(...p)));
 const point=u=>path.getPoint(u/(waypoints.length-1));
 function heading(u){
  const v=path.getTangent(u/(waypoints.length-1));
  v.y=0;return v.normalize()
 }
 const right=u=>heading(u).cross(up);
 const at=(u,x,y)=>point(u).addScaledVector(right(u),x).addScaledVector(up,y);
 const mirror=seed%2?1:-1,phase=seed*2.39996323;
 const wind=t=>1.95*Math.sin(.94*t+phase)+.55*Math.sin(2.4*t+phase);
 const finishAt=27.8;
 const course=[
  ['二校门',4,0,0],['日晷',8,9.5,5.4],['大礼堂',12,-9,-5.8],
  ['学堂路',17,7.5,-6.1],['六教',22,-10,6.5],['主楼',27,10,1]
 ];
 const total=course.length;
 // Game markers stay legible in the campus's reduced view-distance mode.
 const basic=(color,options={})=>new T.MeshBasicMaterial({color,toneMapped:false,fog:false,...options});
 function mesh(parent,geo,material){
  const o=new T.Mesh(geo,material);parent.add(o);return o
 }
 const rim=new T.TorusGeometry(1,.061,8,96);
 const edge=new T.TorusGeometry(1.065,.019,6,96);
 const arc=new T.TorusGeometry(1.15,.022,6,24,tau*.18);
 const gem=new T.OctahedronGeometry(1);
 const pearl=basic(0xfff6ce),gold=basic(0xffc654);
 const glimmer=basic(0xffffff,{transparent:true,opacity:.35,depthWrite:false,side:T.DoubleSide});
 const band=new T.RingGeometry(.86,1.04,96);
 const gates=course.map(([label,time,x,y],i)=>{
  // Always give a clean launch. Later attempts change the crosswinds,
  // mirror the turns and jitter both altitude and lateral position.
  if(i){
   x=mirror*(x+1.1*Math.sin(phase+3*i));
   y+=1.3*Math.cos(phase+4*i)
  }
  const radius=i===0?8.8:i<3?8:7.5;
  const group=new T.Group(),spin=new T.Group();
  group.name='穿环 · '+label;
  root.add(group);group.add(spin);
  group.position.copy(at(i+1,x,y));
  group.quaternion.setFromUnitVectors(new V(0,0,1),heading(i+1).negate());
  group.scale.setScalar(radius);
  const paint=basic(0xffac2e);
  mesh(group,rim,paint);
  mesh(group,edge,pearl);
  mesh(group,band,glimmer);
  for(let j=0;j<4;j++){
   const a=j*tau/4;
   mesh(spin,arc,paint).rotation.z=a+.19;
   const star=mesh(spin,gem,pearl);
   star.position.set(Math.cos(a)*1.14,Math.sin(a)*1.14,0);
   star.rotation.z=a;star.scale.set(.14,.07,.08)
  }
  return {label,time,x,y,radius,group,spin,paint}
 });

 // Keep the pooled model out of the activity's geometry disposal traversal.
 // Detaching the model itself releases the reference tracked by models.js.
 const pilot=new T.Group(),bird=createFamiliar(T,1,0,false);
 bird.userData.keep=true;
 bird.traverse(o=>{o.castShadow=false});
 pilot.name='航院 · 纸翼燕';root.add(pilot);pilot.add(bird);
 bird.position.y=-.84;pilot.scale.setScalar(2.7);

 // Attach the two wakes to actual articulated wing tips. Capture their
 // locations once in mesh-local coordinates, then sample after each pose.
 pilot.updateMatrixWorld(true);
 const tips=[{},{}],vertex=new V();
 bird.traverse(o=>{
  if(!o.isMesh)return;
  const p=o.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
   vertex.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);
   const tip=tips[vertex.x>0?1:0];
   if((tip.span||0)>=Math.abs(vertex.x))continue;
   tip.span=Math.abs(vertex.x);tip.mesh=o;
   tip.local=new V().fromBufferAttribute(p,i)
  }
 });
 const wakeMaterial=basic(0xffffff,{vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false});
 const samples=19,trailStep=1/70;
 function wake(tip){
  const history=Array.from({length:samples},()=>new V());
  const geo=new T.BufferGeometry(),vertices=new T.BufferAttribute(new Float32Array(samples*6),3);
  vertices.setUsage(T.DynamicDrawUsage);
  const colors=[],triangles=[];
  for(let j=0;j<samples;j++){
   const t=j/(samples-1),k=2*j;
   for(let side=0;side<2;side++)colors.push(1-t,.98,.99,(1-t)**1.4*(side?.93:.33));
   if(j)triangles.push(k-2,k-1,k,k,k-1,k+1)
  }
  geo.setAttribute('position',vertices);
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,4));
  geo.setIndex(triangles);
  mesh(root,geo,wakeMaterial).frustumCulled=false;
  const current=new V(),last=new V();
  let lastTime=-1,next=0;
  return (t,side)=>{
   current.copy(tip.local).applyMatrix4(tip.mesh.matrixWorld);
   if(lastTime<0){
    for(const p of history)p.copy(current);
    next=t+trailStep
   }else if(t>lastTime){
    while(next<=t){
     const p=history.pop();
     p.lerpVectors(last,current,(next-lastTime)/(t-lastTime));
     history.unshift(p);next+=trailStep
    }
   }
   last.copy(current);lastTime=t;
   for(let i=0;i<samples;i++){
    const p=i?history[i-1]:current,w=.108*(1-i/samples);
    vertices.setXYZ(i*2,p.x-w*side.x,p.y-w*.4,p.z-w*side.z);
    vertices.setXYZ(i*2+1,p.x+w*side.x,p.y+w*.4,p.z+w*side.z)
   }
   vertices.needsUpdate=true
  }
 }
 const wakes=tips.map(wake);

 // One pooled spray of gold paper flecks per successful crossing.
 const sparks=new T.InstancedMesh(gem,gold,35),particle=new T.Object3D();
 root.add(sparks);sparks.frustumCulled=false;
 root.addEventListener('removed',()=>{
  bird.removeFromParent();
  sparks.dispose() // Per-instance GPU buffers are separate from the shared gem geometry.
 });
 let burst=-1;
 function confetti(t){
  const age=t-burst;
  sparks.visible=age>=0&&age<.73;
  if(!sparks.visible)return;
  for(let i=0;i<sparks.count;i++){
   const a=i*2.39996,r=(2+i%7*.64)*(1+age*2);
   particle.position.set(r*Math.cos(a),r*Math.sin(a)-4*age*age,-age*(30+i%11));
   particle.rotation.set(a+age*4,i+age*13,age*7);
   particle.scale.set(.115,.265,.073).multiplyScalar(1-age/.73);
   particle.updateMatrix();sparks.setMatrixAt(i,particle.matrix)
  }
  sparks.instanceMatrix.needsUpdate=true
 }

 let t=0,index=0,hits=0,score=0,flash='',x=0,y=0,vx=0,vy=0;
 const missDistance=g=>Math.hypot(g.x-x,g.y-y);
 function cross(g){
  const error=missDistance(g);
  if(error<=g.radius){
   const gain=100+Math.round(50*(1-error/g.radius));
   hits++;score+=gain;
   flash=(error<g.radius*.25?'正中圆心':'穿环成功')+' +'+gain;
   burst=t;
   sparks.position.copy(g.group.position);
   sparks.quaternion.copy(g.group.quaternion)
  }else flash=g.label+' · 错过一环';
  index++
 }
 function move(dt,input){
  // Split updates at the exact instant of crossing. The length of a render
  // frame must not change which side of the hoop a fast turn landed on.
  x=clamp(x+(input.dx||0)*.08,-18,18);
  y=clamp(y-(input.dy||0)*.08,-13,13);
  const tx=clamp(input.x||0,-1,1)*12,ty=clamp(input.y||0,-1,1)*10;
  const next=gates[index]?.time??finishAt;
  const end=Math.abs(t+dt-next)<1e-8?next:Math.min(t+dt,finishAt);
  while(t<end){
   const gate=gates[index],stop=Math.min(end,gate?.time??finishAt),h=stop-t;
   const blend=1-Math.exp(-h/.14);
   x=clamp(x+h*(tx+wind(t+h/2))+(vx-tx)*blend*.14,-18,18);
   y=clamp(y+h*ty+(vy-ty)*blend*.14,-13,13);
   vx+=(tx-vx)*blend;vy+=(ty-vy)*blend;
   t=stop;
   if(t===gate?.time)cross(gate)
  }
 }
 function progress(){
  const prev=index?gates[index-1].time:0;
  return index+(t-prev)/((gates[index]?.time??(prev+5))-prev)
 }
 const cameraDir=heading(0);
 function render(dt,ready){
  const u=progress(),side=right(u),dir=heading(u),pos=at(u,x,y);
  const bank=.40*vx/12+.035*wind(t)+.45*heading(u+.16).dot(side);
  pilot.position.copy(pos);
  pilot.rotation.set(.20-.023*vy,Math.atan2(dir.x,dir.z)-.28*bank,bank,'YXZ');
  bird.userData.animate(t*1.52,{fire:.43+.24*Math.sin(t*7.1)});
  pilot.updateMatrixWorld(true);
  for(const w of wakes)w(t,side);

  // Look half a segment ahead. This rounds the bend above the auditorium
  // continuously instead of snapping the camera as the target changes.
  const aim=at(u+.50,x,y).sub(pos);
  aim.y=0;aim.normalize();
  if(!t)cameraDir.copy(aim);
  else if(dt)cameraDir.lerp(aim,1-Math.exp(-dt*4.3)).normalize();
  const aspect=eye.aspect;
  const fov=clamp(62+(1.4-aspect)*19,57,82);
  if(eye.fov!==fov){eye.fov=fov;eye.updateProjectionMatrix()}
  const half=Math.tan(fov*Math.PI/360);
  const setback=Math.max(12.5,5.9/(half*aspect));
  const pitch=.30,drop=pitch+Math.atan(.32*half);
  eye.position.copy(pos).addScaledVector(cameraDir,-setback);
  eye.position.y+=setback*Math.tan(drop);
  eye.rotation.set(-pitch,Math.atan2(-cameraDir.x,-cameraDir.z),0,'YXZ');
  gates.forEach((g,i)=>{
   const passed=i<index;
   g.group.visible=i<=index+1&&(!passed||t-g.time<.35);
   if(!g.group.visible)return;
   g.spin.rotation.z=(i%2?1:-1)*t*.42;
   g.paint.color.setHex(passed?0xffffff:i!==index?0x94cdff:ready?0x17fcb7:0xffa129);
   g.group.scale.setScalar(g.radius*(passed?1+1.9*(t-g.time):1))
  });
  confetti(t)
 }
 function update(dt,input={}){
  flash='';
  const before=t;
  if(dt>0&&t<finishAt)move(Math.min(dt,.1),input);
  const target=gates[index],ready=!!target&&missDistance(target)<=target.radius;
  render(t-before,ready);
  const breeze=wind(t),finished=t>=finishAt;
  return {
   count:hits,total,score,ready,flash,
   metric:target?Math.ceil(target.group.position.distanceTo(pilot.position))+' m':score+' 分',
   hint:target?target.label+' · 侧风 '+(breeze<0?'←':'→')+Math.abs(breeze).toFixed(1)+' m/s':'抵达主楼',
   arrow:target&&missDistance(target)>.8?Math.atan2(target.x-x,target.y-y):undefined,
   finish:finished?(hits>=5?'win':'fail'):'',
   summary:finished?'穿过 '+hits+' / '+total+' 环 · '+score+' 分':''
  }
 }
 return {update}
}
if(typeof module!=='undefined'&&module.exports)module.exports=createFlight;
