'use strict';
// A short fictional relay on the in-game eastern sports ground.
// Use simulation time, as the walk controller caps dt on slow graphics cards.
const Relay=(()=>{
 const start=[530,30],gates=[[530,12],[538,-6],[527,-24],[538,-42],[528,-60],[523,-78],[530,-96],[534,-117]];
 const format=ms=>(ms/1000).toFixed(2)+' 秒';
 const medal=ms=>ms<=19500?'金牌':ms<=30000?'银牌':'铜牌';
 function create(team){
  return {index:0,team,elapsed:0,runner:team[0]}
 }
 function advance(run,dt,x,z){
  const spot=gates[run.index];
  if(!spot||!Number.isFinite(dt)||dt<0)return;
  if(!run.elapsed&&Math.hypot(x-start[0],z-start[1])<.15)return;
  run.elapsed+=dt*1000;
  if(Math.hypot(x-spot[0],z-spot[1])>3.55)return;
  run.index++;
  if(run.index===gates.length)return 'done';
  run.runner=run.team[Math.floor(run.index/2)%run.team.length];
  return run.index%2?'gate':'pass'
 }
 function build(T,scene,height){
  const root=new T.Group();
  const hoop=new T.TorusGeometry(3.55,.10,7,48),chevron=new T.OctahedronGeometry(.42);
  const colors=[0xffd460,0x61e4dc,0xffa7d0];
  const materials=colors.map(color=>new T.MeshBasicMaterial({color}));
  const points=gates.map(([x,z],i)=>{
   const o=new T.Group();o.position.set(x,height(x,z)-1.65,z);
   const arch=new T.Mesh(hoop,materials[0]);arch.position.y=.34;
   const ring=arch.clone();ring.rotation.x=-Math.PI/2;ring.position.y=.075;
   const tip=new T.Mesh(chevron,materials[0]);tip.position.y=2.1;
   tip.scale.y=1.5;
   o.add(arch,ring,tip);root.add(o);return {o,tip,ring,arch}
  });
  root.name='马杯 · 接力门';root.visible=false;scene.add(root);
  return (run,t)=>{
   root.visible=!!run;
   if(!run)return;
   points.forEach(({o,tip,ring,arch},i)=>{
    const d=i-run.index;o.visible=d>=0&&d<4;
    if(!o.visible)return;
    const pass=i%2||i===7;
    tip.visible=!d;tip.rotation.y=2*t;tip.position.y=2.05+Math.sin(t*3)*.28;
    arch.material=ring.material=tip.material=materials[d?1:pass?2:0]
   })
  }
 }
 return {start,gates,format,medal,create,advance,build}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Relay;
