'use strict';
// The beam lives in a horizontal plane through the centres of the brass
// mounts. Intersect finite mirrors, reflect the direction, then trace again.
// Nothing in the win test compares the dials to a stored solution.
const OpticsLab=(()=>{
 const step=Math.PI/8,level=1.64;
 function model(seed,round){
  const columns=round+1,mirrors=[],sourceZ=(seed%2?1:-1)*(1.45+.15*((seed+round)%4));
  let z=sourceZ;
  for(let i=0;i<columns;i++){
   const x=(i-(columns-1)/2)*[0,4.7,3.15][columns-1];
   const direction=z>0?6:2;
   for(const side of [z,-z]){
    seed=seed*16807%2147483647;
    const offset=[-1,1,-2,2][seed%(round?4:2)];
    mirrors.push({x,z:side,a:(8+direction+offset)%8,guide:direction})
   }
   z=-z
  }
  return {source:[-4.84,sourceZ],target:[4.84,z],mirrors}
 }
 const cross=(a,b,c,d)=>a*d-b*c;
 function trace(layout){
  let [x,z]=layout.source,dx=1,dz=0;
  const points=[[x,z]],hits=new Set(),[rx,rz]=layout.target;
  let lock=false;
  for(let bounce=0;bounce<14;bounce++){
   let d=Math.min(Math.abs(dx)<1e-6?99:((dx>0?5.42:-5.42)-x)/dx,
    Math.abs(dz)<1e-6?99:((dz>0?3.16:-3.16)-z)/dz),next=-1;
   if(dx>1e-6){
    const t=(rx-x)/dx;
    if(t>0&&t<d&&Math.abs(z+t*dz-rz)<.42){next=-2;d=t}
   }
   layout.mirrors.forEach((mirror,i)=>{
    const ax=Math.cos(step*mirror.a),az=Math.sin(step*mirror.a);
    const den=cross(dx,dz,ax,az);
    if(Math.abs(den)<1e-7)return;
    const a=mirror.x-x,b=mirror.z-z,t=cross(a,b,ax,az)/den;
    if(t<.001||t>=d||Math.abs(cross(a,b,dx,dz)/den)>.74)return;
    d=t;next=i
   });
   x+=d*dx;z+=d*dz;points.push([x,z]);
   if(next<0){lock=next===-2&&hits.size===layout.mirrors.length;break}
   hits.add(next);
   const theta=step*2*layout.mirrors[next].a;
   [dx,dz]=[Math.cos(theta)*dx+Math.sin(theta)*dz,Math.sin(theta)*dx-Math.cos(theta)*dz]
  }
  return {points,hits,lock}
 }
 function create({T,kit,root,seed}){
  const {box,cyl,ring,ball,label,pick}=kit;
  const V=T.Vector3,up=new V(0,1,0),a=new V(),b=new V();
  kit.view({target:[0,1.26,.06],elevation:35,width:16.1,distance:14.3});
  kit.barrier?.(-5.91,5.91,-3.64,3.64);
  const steel=0x7285a1,dark=0x172233,brass=0xe7b661;
  const lit=(c)=>new T.MeshBasicMaterial({color:c});
  const amber=lit(0xffca58),mint=lit(0x57ffc2),cyan=lit(0x64eaff),red=lit(0xff7843);
  function group(parent,x,y,z){
   const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
  }
  for(const x of [-4.92,4.92])for(const z of [-2.48,2.48]){
   cyl(root,x,.42,z,.31,.41,.85,dark);
   for(const y of [.14,.62,.77])cyl(root,x,y,z,.39,.39,.07,steel)
  }
  box(root,0,.85,0,11.46,.39,6.82,dark);
  box(root,0,1.06,0,11.54,.09,6.92,0x334761);
  for(const s of [-1,1]){
   box(root,0,1.108,s*3.32,11.35,.02,.04,steel);
   box(root,s*5.59,1.108,0,.046,.02,6.69,steel);
   box(root,0,.94,s*3.421,11.21,.032,.02,cyan)
  }
  // A single instanced mesh for the drilled grid of the optical breadboard.
  const holes=new T.InstancedMesh(new T.CylinderGeometry(.036,.036,.012,10),lit(0x101c35),35*21);
  let index=0;
  for(let i=-17;i<=17;i++)for(let j=-10;j<=10;j++)
   holes.setMatrixAt(index++,new T.Matrix4().makeTranslation(i*.309,1.104,j*.303));
  root.add(holes);
  label(root,'OPTICS   /   17',0,.79,3.427,1.94,.25,'#142438','#7afcff');
  // Wall instrument: a ray diagram and a ruled oscilloscope grid.
  box(root,0,1.98,-6.96,6.14,1.86,.14,brass);
  box(root,0,1.98,-6.86,6.01,1.74,.1,0x102035);
  for(let j=0;j<11;j++)box(root,1.41+j*.115,1.99,-6.77,.011,1.14,.013,0x426780);
  for(let j=0;j<6;j++)box(root,1.98,1.48+j*.203,-6.77,1.23,.013,.013,0x426780);
  const curve=new T.CatmullRomCurve3(Array.from({length:30},(_,j)=>new V(1.42+j*.039,2+.41*Math.cos(j*.357),-6.72)));
  root.add(new T.Mesh(new T.TubeGeometry(curve,38,.023,6,false),mint));
  for(const v of [-1,1]){
   kit.rod(root,[-2.03+v*.57,2.47,-6.76],[-2.03,1.56,-6.76],.029,amber)
  }
  box(root,-2.03,1.56,-6.76,1.44,.052,.05,cyan);
  for(let j=0;j<7;j++)box(root,-2.03,1.67+j*.132,-6.76,.018,.071,.022,steel);
  label(root,'θ₁  =  θ₂',-.24,2.14,-6.71,2.22,.64,'transparent','#baffef');
  label(root,'反 射 定 律',-.24,1.58,-6.71,1.66,.37,'transparent','#ffffff');
  const laser=group(root,-5.15,level,0),receiver=group(root,4.84,level,0);
  box(laser,0,0,0,.74,.59,.83,dark);box(laser,0,-.393,0,.83,.25,.86,steel);
  for(let j=0;j<4;j++)box(laser,j*.13-.21,.308,0,.07,.028,.76,brass);
  for(const [x,c,r] of [[.34,steel,.29],[.42,dark,.24],[.476,amber,.154]])
   cyl(laser,x,0,0,r,r,.105,c).rotation.z=Math.PI/2;
  box(receiver,.17,-.18,0,.45,.68,.29,dark);
  for(const [x,c,r,t] of [[.24,steel,.5,.11],[.15,mint,.48,.048],[.08,mint,.32,.028]]){
   ring(receiver,x,0,0,r,t,c).rotation.y=Math.PI/2
  }
  const detector=ball(receiver,.12,0,0,.18,mint);
  for(const [g,name,bg] of [[laser,'光源','#8e4222'],[receiver,'光靶','#127353']]){
   label(g,name,0,.83,0,1.1,.47,bg,'#ffffff').rotation.x=-.45
  }
  const mounts=Array.from({length:6},(_,i)=>{
   const mount=group(root,0,level,0);mount.name='反射镜 '+(i+1);
   cyl(mount,0,-.431,0,.67,.7,.165,dark);
   const scale=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({color:0xdceafa}),32);
   const tick=new T.Object3D();
   for(let j=0;j<32;j++){
    const angle=j*Math.PI/16;
    tick.position.set(.489*Math.sin(angle),-.342,.489*Math.cos(angle));
    tick.rotation.y=angle;tick.scale.set(.022,.019,j%2?.055:.137);tick.updateMatrix();
    scale.setMatrixAt(j,tick.matrix)
   }
   mount.add(scale);
   cyl(mount,0,-.29,0,.15,.22,.24,steel);
   const trim=ring(mount,0,-.342,0,.605,.036,amber);trim.rotation.x=Math.PI/2;
   const pivot=group(mount,0,0,0);
   box(pivot,0,0,0,1.5,.62,.112,0x7edbf3);
   for(let n=-1;n<=1;n+=2){
    box(pivot,0,n*.324,0,1.62,.056,.19,brass);
    box(pivot,n*.768,0,0,.06,.7,.162,steel);
    box(pivot,0,.195,n*.061,1.46,.032,.006,cyan)
   }
   const tag=label(mount,String(i+1).padStart(2,'0'),0,-.25,.81,.63,.38,'#161e35','#ffe092');
   tag.rotation.x=-.59;
   box(pivot,0,-.317,.46,.037,.028,.24,amber);
   const pointer=cyl(mount,0,.99,0,.195,0,.36,amber,6);
   const ghost=box(mount,0,.47,0,1.65,.042,.095,mint);
   pick(mount,'mirror'+i);return {mount,pivot,pointer,trim,ghost}
  });
  const core=lit(0xfffdc0),outer=new T.MeshBasicMaterial({color:0xff6726,blending:T.AdditiveBlending,opacity:.69,transparent:true,depthWrite:false});
  const segments=Array.from({length:14},()=>{
   const g=group(root,0,0,0);
   cyl(g,0,0,0,.029,.029,1,core,8);cyl(g,0,0,0,.088,.088,1,outer,8);
   const spark=ball(root,0,0,0,.074,amber);return {g,spark}
  });
  const dot=ball(root,0,level,0,.135,red);
  let round=0,selected=0,moves=0,help=0,show=false,elapsed=0,lockTime=0,layout,result,done=false;
  function redraw(){
   result=trace(layout);
   mounts.forEach((m,i)=>{
    const state=layout.mirrors[i];
    m.mount.visible=!!state;
    if(!state)return;
    m.mount.position.set(state.x,level,state.z);
    m.pivot.rotation.y=-state.a*step;
    m.trim.material=i===selected?amber:result.hits.has(i)?mint:cyan;
    m.ghost.rotation.y=-state.guide*step;m.ghost.visible=show&&selected===i;
    m.pointer.visible=i===selected
   });
   segments.forEach(({g,spark},i)=>{
    g.visible=spark.visible=i+1<result.points.length;
    if(!g.visible)return;
    const p=result.points[i],q=result.points[i+1];
    a.set(p[0],level,p[1]);b.set(q[0],level,q[1]);
    g.position.copy(a).lerp(b,.5);g.scale.y=a.distanceTo(b);
    g.quaternion.setFromUnitVectors(up,b.sub(a).normalize())
   });
   const [x,z]=result.points.at(-1);
   dot.position.set(x,level,z);dot.material=result.lock?mint:red;
   core.color.setHex(result.lock?0xbbffdb:0xfff5ae);outer.color.setHex(result.lock?0x32ffbc:0xff4810)
  }
  function load(){
   layout=model(seed+round*41,round);
   laser.position.z=layout.source[1];receiver.position.z=layout.target[1];
   selected=0;show=false;redraw()
  }
  load();
  function update(dt,input={}){
   let flash='';
   elapsed+=dt;
   if(dt&&!done){
    if(lockTime>0){
     lockTime=Math.max(0,lockTime-dt);
     if(!lockTime){if(round===2)done=true;else{round++;load()}}
    }else{
     const n=layout.mirrors.length;
     const click=input.hit?.startsWith('mirror')?Number(input.hit.slice(6)):-1;
     const turn=input.tapY||(input.action||click>=0&&click<n?1:0);
     if(input.tapX||click>=0||turn||input.alt){
      if(input.tapX||click>=0)show=false;
      if(click>=0&&click<n)selected=click;
      else if(input.tapX)selected=(selected+input.tapX+n)%n;
      if(turn){
       const m=layout.mirrors[selected];
       m.a=(m.a+turn+8)%8;moves++
      }
      if(input.alt){show=!show;if(show)help++}
      redraw();
      if(result.lock){lockTime=1.13;flash='光路接通　'+(round+1)+' / 3'}
     }
    }
   }
   mounts[selected].pointer.position.y=.97+.068*Math.sin(elapsed*4);
   detector.scale.setScalar(result.lock?.26+.06*Math.cos(elapsed*12):.13);
   segments.forEach(({g,spark},i)=>{
    if(!g.visible)return;
    const p=result.points[i],q=result.points[i+1],t=(elapsed*1.18+i*.23)%1;
    spark.position.set(p[0]+t*(q[0]-p[0]),level,p[1]+t*(q[1]-p[1]))
   });
   const angle=layout.mirrors[selected].a*22.5;
   return {count:round+Number(result.lock),total:3,metric:moves+' 次',flash,
    hint:result.lock?'光靶已点亮':'镜 '+(selected+1)+'  ·  '+angle+'°　照亮 '+result.hits.size+'/'+layout.mirrors.length+' 镜',
    detail:result.lock?'全程光路已接通':show?'参考 '+layout.mirrors[selected].guide*22.5+'° · 让金色镜框与绿线平行':'从光源开始，将光束依次引向下一面镜',
    ready:result.lock,finish:done?'win':'',score:Math.max(300,1050-moves*5-help*18),
    summary:'接通三段光路 · 调镜 '+moves+' 次 · 提示 '+help+' 次'}
  }
  return {update}
 }
 return {create,model,trace}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=OpticsLab;
