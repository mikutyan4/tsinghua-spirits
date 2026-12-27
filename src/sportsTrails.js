'use strict';
// Extra sports share the walking player and the actual Three.js campus.
// Each frame below is the court's survey axes in campus/courts.js, in metres.
// Local -Z faces down the course. The south pitch uses its eastern goal.
const SportsTrails=(()=>{
 const axes={
  zijing:[285,-518,.056969,.998376],west:[-323,24,.07094,.997481],
  basket:[403.944,-91.143002,.034156,.999417],soccer:[-247,1025,-.996457,.084104]
 };
 function frame(id){
  const [cx,cz,u,v]=axes[id],a=Math.atan2(u,v),s=Math.sin(a),c=Math.cos(a);
  const world=(X,Z)=>[cx+c*X+s*Z,cz+c*Z-s*X];
  const local=(x,z)=>[c*(x-cx)-s*(z-cz),s*(x-cx)+c*(z-cz)];
  return {cx,cz,a,world,local}
 }
 function site(id,name,title,intro,X,Z,U,V){
  const {cx,cz,world}=frame(id),[x,z]=world(X,Z),[tx,tz]=world(U,V);
  return {id,name,title,intro,x,z,tx,tz,cx,cz,unit:'分'}
 }
 const sites=[
  site('zijing','紫荆操场','紫荆跨栏','沿跑道直行，踏上金色箭头时跳跃。越过 6 道栏中的 5 道即可，漏掉的可以回头补跳。',41,43,41,-43),
  site('west','西大操场','彩旗折返','按箭头跑进光圈取旗，再带回中央营地。依次送回 3 面旗，跑得越快分越高。',-9,28,-16,16),
  {...site('basket','东区篮球场','三点投篮','移动到亮起的投篮点，指针进入青色区时按 E 出手。投中 3 个点即可，跳投有加分。',0,-3,0,-12.432),pitch:.085},
  site('soccer','南区足球场','金靶射门','在金色线内左右移动，瞄准球门内的金环，避开移动门将按 E 射门。射进 3 个目标即可。',0,-26,0,-42)
 ];
 const gold=0xffc338,bright=0xfff5c6,white=0xfff9ef,mint=0x3ffbd3,red=0xff4d55,navy=0x28204c,grape=0x743eae;
 const {abs,hypot,sin,cos,PI}=Math;
 const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
 function create({T,scene,height,site}){
  const {id,x,z}=site,{cx,cz,a,local,world}=frame(id);
  const root=new T.Group();root.name=site.name+' · '+site.title;
  // The path raster is 0.28 m. Painted lines, nets and the 3D pitch sit
  // a few cm above it, so put the decals just above the highest lines.
  const y=height(x,z)-1.65+({zijing:.028,west:.07,basket:.06,soccer:.07})[id];
  root.position.set(cx,y,cz);root.rotation.y=a;scene.add(root);
  const resources=new Set(),material=new Map();
  const keep=o=>{resources.add(o);return o};
  const boxGeo=keep(new T.BoxGeometry()),ballGeo=keep(new T.SphereGeometry(1,18,12));
  const postGeo=keep(new T.CylinderGeometry(1,1,1,12)),gemGeo=keep(new T.OctahedronGeometry());
  function group(parent,X=0,Y=0,Z=0){
   const o=new T.Group();o.position.set(X,Y,Z);parent.add(o);return o
  }
  function mat(color,lit=false){
   const key=color+(lit?1<<24:0);
   if(!material.has(key))material.set(key,keep(lit?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color})));
   return material.get(key)
  }
  function item(g,geo,color,x,y,z,w=1,h=w,d=w,lit=false){
   const o=new T.Mesh(geo,mat(color,lit));
   o.scale.set(w,h,d);o.position.set(x,y,z);g.add(o);return o
  }
  const box=(g,...args)=>item(g,boxGeo,...args);
  const orb=(g,...args)=>item(g,ballGeo,...args);
  const post=(g,color,x,y,z,r,h)=>item(g,postGeo,color,x,y,z,r,h,r);
  function ring(g,color,x,y,z,r,t=.05,flat=true){
   const o=item(g,keep(new T.TorusGeometry(r,t,6,48)),color,x,y,z,1,1,1,true);
   if(flat)o.rotation.x=-PI/2;
   return o
  }
  // The stationary lane paint and striped bars have many little pieces.
  // Instance identical primitives, leaving moving parts individually addressable.
  function batch(g){
   const bins=new Map();
   for(const part of g.children){
    if(!part.isMesh)continue;
    const key=part.geometry.uuid+part.material.uuid;
    if(!bins.has(key))bins.set(key,[]);
    bins.get(key).push(part)
   }
   for(const b of bins.values()){
    if(b.length<3)continue;
    const inst=keep(new T.InstancedMesh(b[0].geometry,b[0].material,b.length));
    b.forEach((p,i)=>{p.updateMatrix();inst.setMatrixAt(i,p.matrix);g.remove(p)});
    g.add(inst)
   }
  }
  function beacon(g,X,Z,r,color){
   const base=group(g,X,.044,Z);
   ring(base,color,0,0,0,r,.049);
   ring(base,white,0,0,0,r*.88,.017);
   for(let j=0;j<12;j++){
    const a=PI*j/6;
    box(base,color,r*sin(a),.092,r*cos(a),.14,.108,.1,true).rotation.y=a
   }
   batch(base);
   return base
  }
  function chevron(g,x,z,len,color,angle=0){
   for(const s of [-1,1]){
    box(g,color,x+s*cos(angle)*len*.22,.032,z-s*sin(angle)*len*.22,
     len*.59,.013,len*.145,true).rotation.y=angle-s*.56
   }
  }
  let elapsed=0,started=false,score=0,done=false,flash='',last;
  const burst=group(root);burst.visible=false;
  const bits=Array.from({length:16},(_,i)=>item(burst,gemGeo,[gold,mint,bright,red][i%4],0,0,0,.07,.16,.07,true));
  let age=1;
  function sparkle(x,y,z){age=0;burst.position.set(x,y,z)}
  function report(hint,detail,X,Z){
   const [tx,tz]=world(X,Z);
   return {hint,detail,tx,tz,score,done,flash}
  }
  function hurdles(){
   const fixed=group(root,41),line=41;
   for(const side of [-1,1]){
    box(fixed,bright,side*2.5,.004,0,.085,.006,96,true);
    for(let z=-46;z<=46;z+=4)box(fixed,grape,side*2.415,.009,z,.095,.012,2)
   }
   for(let j=0;j<12;j++)for(let i=0;i<2;i++){
    box(fixed,(j+i)%2?navy:white,(j-5.5)*.4,.014,43.6+i*.4,.4,.012,.4)
   }
   const gated=[32,18,4,-10,-24,-38].map(Z=>{
    for(const s of [-1,1]){
     const X=s*2.25;
     box(fixed,navy,X,.057,Z,.21,.114,1.06);
     box(fixed,white,X,.35,Z,.117,.66,.132);
     box(fixed,grape,X,.474,Z,.145,.3,.161);
     post(fixed,gold,X,.76,Z,.105,.12)
    }
    const bar=group(root,line,.61,Z);
    for(let i=-6;i<=6;i++)box(bar,i%2?grape:white,i*.35,0,0,.35,.162,.127);
    batch(bar);
    for(const i of [1.85,2.55])chevron(fixed,0,Z+i,1.62,gold);
    return {Z,bar,clear:false}
   });
   const marker=group(root,line,0);marker.name='起跳提示';
   for(const s of [-1,1]){
    post(marker,gold,s*2.25,1.11,0,.048,.75);
    item(marker,gemGeo,gold,s*2.25,1.57,0,.21,.34,.21,true)
   }
   batch(fixed);
   let prevZ=43,prevX=41,prevAir=0,next=0,passed=0,misses=0,extra=0;
   return ({X,Z,air,dt})=>{
    const pace=dt?abs(Z-prevZ)/dt:0;
    if(dt){
     for(const h of gated){
      if(h.clear||prevZ===Z)continue;
      const f=(h.Z-prevZ)/(Z-prevZ);
      if(f<=0||f>1||abs(prevX+f*(X-prevX)-line)>2.26)continue;
      // Check the height at the instant the player crossed, even at 10 fps.
      const lift=prevAir+(air-prevAir)*f;
      if(lift>=.55){
       h.clear=true;passed++;
       const bonus=lift>=1?50:0;extra+=bonus;
       flash=bonus?'腾空越栏 · +50':'越栏成功';
       sparkle(line,1,h.Z);
       h.bar.children.forEach(o=>o.material=mat(mint,true));
       h.bar.position.y=.11;
       score=passed*200+extra;
       if(passed===5){
        done=true;score+=Math.max(0,Math.round(600-18*elapsed-32*misses));break
       }
      }else{
       misses++;flash='碰栏了 · 下道提前跳'
      }
     }
     prevX=X;prevZ=Z;prevAir=air
    }
    if(!done){
     const ahead=gated.findIndex(o=>!o.clear&&o.Z<Z-.001);
     next=ahead<0?gated.findLastIndex(o=>!o.clear):ahead;
    }
    const h=gated[next],dz=Z-h.Z,d=abs(dz),off=abs(X-line)>2.26;
    marker.position.z=h.Z;
    marker.position.y=.07*sin(elapsed*4);
    const jump=!off&&d>.52&&d<clamp(pace*.48,1.15,5.15);
    const hint=done?'跨栏完成':off?'回到白线之间':jump?'跳跃！':dz<0?'转身补跳未过的栏':'沿跑道奔向金标';
    return report(hint,passed+'/5 栏 · 距栏 '+Math.ceil(d)+' 米',line,h.Z)
   }
  }
  function flags(){
   const camp=[-9,28],base=beacon(root,...camp,2.1,mint);
   const trim=group(root);
   for(const s of [-1,1]){
    const X=camp[0]+s*2.17,Z=camp[1];
    post(trim,navy,X,1.7,Z,.065,3.4);
    post(trim,gold,X,3.48,Z,.12,.16);
    box(trim,grape,X,.54,Z,.34,1.08,.34)
   }
   box(trim,grape,camp[0],3.13,camp[1],4.49,.56,.13);
   for(let i=-3;i<=3;i++)item(trim,gemGeo,i?gold:bright,camp[0]+i*.48,3.13,camp[1]+.1,.125,.195,.089,true);
   batch(trim);
   const list=[[-16,16,gold],[8,14,red],[-9,2,0x69abff]].map(([X,Z,color])=>{
    const spot=beacon(root,X,Z,1.91,color),pole=group(root,X,0,Z);
    post(pole,navy,0,1.33,0,.052,2.65);orb(pole,gold,0,2.72,0,.108);
    const cloth=group(pole,0,2.53,0);
    for(let i=0;i<7;i++){
     const t=i/7;
     box(cloth,color,.13+i*.25,-.51,0,.256,1.07-t*.77,.079);
     if(i===2)box(cloth,bright,.13+i*.25,-.51,0,.38,.36,.1,true).rotation.z=PI/4
    }
    batch(cloth);
    return {X,Z,spot,pole,cloth}
   });
   const pointer=item(root,gemGeo,gold,0,3.4,0,.35,.59,.35,true);
   let count=0,taken=false;
   return ({X,Z,air,dt})=>{
    const flag=list[Math.min(2,count)],dx=taken?camp[0]:flag.X,dz=taken?camp[1]:flag.Z;
    if(dt&&hypot(X-dx,Z-dz)<(taken?2.1:1.91)){
     sparkle(dx,1.7,dz);
     if(!taken){
      taken=true;flag.spot.visible=false;flag.pole.scale.setScalar(.47);flash='拿到彩旗 · 跑回青色营地'
     }else{
      taken=false;flag.pole.position.set(-10+count,3.4,28);
      count++;score=count*300;done=count===3;
      if(done)score+=Math.max(0,Math.round(780-elapsed*25));
      flash='送回第 '+count+' 面旗'
     }
    }
    const target=list[Math.min(2,count)];
    if(taken)target.pole.position.set(X+.68,air+.72,Z+.04);
    list.forEach(({cloth,spot},i)=>{
     cloth.rotation.y=.38*sin(elapsed*5+i);
     spot.visible=i===count&&!taken
    });
    base.scale.setScalar(taken?1+.06*sin(elapsed*6):1);
    const [tx,tz]=taken?camp:[target.X,target.Z];
    pointer.position.set(tx,(taken?4.35:3.46)+.16*sin(4*elapsed),tz);
    pointer.rotation.y=2*elapsed;
    return report(done?'送旗完成':taken?'带旗跑回青圈':'奔向金标取旗',count+'/3 面 · '+Math.ceil(hypot(tx-X,tz-Z))+' 米',tx,tz)
   }
  }
  // The ball is released in the avatar's local lane, not from the camera.
  // Only advance to a new target after the shot has passed through the old one.
  function shots(isBasket){
   const hoop=-12.432,goal=-42;
   const points=[[0,-3],[-3.9,-5.1],[3.9,-5.1]];
   const ball=group(root);ball.name=isBasket?'篮球':'足球';
   const radius=isBasket?.124:.145;
   orb(ball,isBasket?0xff721e:white,0,0,0,radius);
   if(isBasket){
    for(let i=0;i<3;i++){
     const seam=ring(ball,navy,0,0,0,radius,.005,false);
     seam.rotation.set(i===1?PI/2:0,i===2?PI/2:0,0)
    }
   }else{
    for(const s of [-1,1])for(let i=0;i<3;i++){
     const p=post(ball,navy,0,0,0,.069,.021);
     p.position.setComponent(i,s*.138);
     p.rotation.z=i===0?PI/2:0;p.rotation.x=i===2?PI/2:0
    }
   }
   const shadow=post(root,0x35304a,0,.018,0,.16,.015);
   const trail=Array.from({length:9},(_,i)=>orb(root,i?gold:bright,0,0,0,.021+.004*i,.021+.004*i,.021+.004*i,true));
   const hoopY=3.335-y;
   let pads,needle,meter,target,keeper,cue;
   if(isBasket){
    pads=points.map(([X,Z])=>beacon(root,X,Z,1.23,gold));
    meter=group(root,0,hoopY-.92,hoop+.52);meter.name='投篮力度';
    box(meter,navy,0,0,0,3.53,.29,.115);
    box(meter,mint,0,0,.06,1.02,.213,.07,true);
    for(const s of [-1,1])for(let j=0;j<5;j++)box(meter,gold,s*(.65+.24*j),0,.06,.19,.15,.054,true);
    needle=item(meter,gemGeo,white,0,0,.18,.12,.305,.085,true);
    cue=ring(root,gold,0,hoopY,hoop,.32,.034)
   }else{
    target=group(root);target.name='金靶';
    ring(target,gold,0,0,0,.632,.079,false);ring(target,bright,0,0,0,.486,.027,false);
    keeper=group(root);keeper.name='移动门将';
    box(keeper,navy,0,1.01,0,.99,1.70,.31);
    box(keeper,grape,0,1.15,.17,.86,1.28,.06);
    item(keeper,gemGeo,bright,0,1.19,.246,.245,.361,.051,true);
    post(keeper,navy,0,.19,0,.47,.26);
    for(const s of [-1,1]){
     box(keeper,navy,.588*s,1.37,0,.24,.7,.24).rotation.z=-s*.41;
     orb(keeper,red,.73*s,1.72,0,.21,.26,.21)
    }
    cue=ring(root,mint,0,0,0,.174,.041,false);
    const lines=group(root);
    for(const s of [-1,1]){
     box(lines,gold,s*3.8,.012,-26,.12,.015,4.5,true);
     box(lines,gold,0,.012,-26+s*2.25,7.6,.015,.12,true);
     for(let i=0;i<6;i++)box(lines,white,s*(.5+i*.5),.025,-24,.05,.012,.34,true)
    }
    batch(lines)
   }
   let count=0,flight=null,misses=0,bonus=0,clock=0;
   const path=(p,t)=>{
    const {start,end,time}=p;
    return [start[0]+t*(end[0]-start[0]),start[1]+t*(end[1]-start[1])+4.905*time*time*t*(1-t),start[2]+t*(end[2]-start[2])]
   };
   const keeperX=t=>2.85*sin(t*1.92);
   return ({X,Z,dt,air,action})=>{
    clock+=dt;
    const i=Math.min(2,count),gx=[-2.1,2.1,0][i],gy=[1.3,1.72,1.46][i];
    const [sx,sz]=isBasket?points[i]:[gx/1.08,-26];
    const ready=isBasket?hypot(X-sx,Z-sz)<=1.23:abs(X)<=3.8&&abs(Z+26)<=2.25;
    const swing=sin(clock*(1.67+i*.17)),dur=isBasket?1.04:.73;
    const aim=clamp(1.08*X,-4.2,4.2),start=[X+.53,1+air,Z];
    const aligned=abs(gx-aim)<.46;
    let end,hit,pointsEarned=300,stopped=false;
    if(isBasket){
     pads.forEach((o,j)=>o.visible=j===i);
     needle.position.x=1.59*swing;
     // Net and iron are part of the campus, with the surveyed rim at 3.335 m.
     const drift=Math.sign(swing)*Math.max(0,abs(swing)-.26);
     end=[drift*1.57,hoopY,hoop+abs(drift)*1.85];
     hit=hypot(end[0],end[2]-hoop)<=.14;
     if(air>.66)pointsEarned+=100;
     cue.material=mat(hit?mint:gold,true)
    }else{
     target.position.set(gx,gy,goal-.05);
     keeper.position.set(keeperX(clock),0,goal+.68);
     cue.position.set(aim,gy,goal+.24);
     start[0]=X;start[1]=.174;start[2]=Z-.63;
     const f=(goal+.68-start[2])/(goal-start[2]);
     // Predict the keeper at interception time, not at the moment of release.
     stopped=abs(keeperX(clock+f*dur)-(X+f*(aim-X)))<1;
     hit=aligned&&!stopped;
     end=[aim,gy,goal];
     cue.material=mat(hit?mint:red,true);
     if(hit&&abs(gx-aim)<.18)pointsEarned+=60
    }
    if(!flight&&action&&dt){
     if(!ready)flash=isBasket?'先站进金圈':'先回到射门区';
     else flight={start,end,time:dur,t:0,hit,pointsEarned,stopped,
      block:stopped?(goal+.68-start[2])/(goal-start[2]):1,settled:false}
    }
    let finishShot=false;
    if(flight){
     const f=flight;f.t+=dt;
     const t=f.t/f.time,p=path(f,Math.min(t,f.block));
     if(t>f.block){
      const age=(t-f.block)*f.time;
      p[1]=Math.max(radius,p[1]-age*(isBasket?3.5:1.7)-4.905*age*age);
      if(f.stopped)p[2]+=age*4;
      else if(!isBasket)p[2]-=Math.min(1.22,age*5.6)
     }
     ball.position.set(...p);
     if(!f.settled&&t>=f.block&&dt){
      f.settled=true;
      if(f.hit){
       count++;bonus+=f.pointsEarned-300;
       score=Math.max(100,count*300+bonus-25*misses);
       flash=isBasket?(f.pointsEarned>300?'跳投命中 · +100':'空心入网'):'金靶命中';
       sparkle(...p)
      }else{
       misses++;flash=f.stopped?'被扑出 · 等门将移开':isBasket?'偏出 · 等指针进入青区':'偏出 · 左右移动瞄准'
      }
     }
     if(f.t>=f.block*f.time+.43){flight=null;finishShot=true;done=count>=3}
    }else ball.position.set(...start);
    shadow.position.set(ball.position.x,.021,ball.position.z);
    ball.rotation.x-=dt*(flight?12:1);
    for(const [j,m] of trail.entries()){
     m.visible=!!flight||(ready&&!isBasket);
     if(!m.visible)continue;
     const t=flight?Math.min(flight.block,flight.t/dur)-(9-j)*.025:(j+1)/10;
     if(t<=0){m.visible=false;continue}
     m.position.set(...path(flight||{start,end,time:dur},t))
    }
    let hint,detail;
    if(isBasket){
     hint=!ready?'站进金色投篮圈':hit?'青区 · 现在投篮！':'等指针进入青区';
     detail=count+'/3 中 · E 投篮，跳投加分'
    }else{
     hint=!ready?'回到金色射门区':!aligned?(gx<aim?'向左移，瞄准金环':'向右移，瞄准金环'):stopped?'等门将移开':'青色准星 · 现在射门！';
     detail=count+'/3 中 · 左右移动，E 射门'
    }
    if(flight||finishShot)hint=done?'挑战成功':flight?.settled?'下一球准备':'出手！';
    return report(hint,detail,ready?(isBasket?0:gx):sx,ready?(isBasket?hoop:goal):sz)
   }
  }
  const play=id==='zijing'?hurdles():id==='west'?flags():shots(id==='basket');
  function step({dt,x:playerX,z:playerZ,air=0,action=false}){
   if(done||(!dt&&last))return {...last,flash:''};
   const [X,Z]=local(playerX,playerZ);
   if(!started&&dt&&(action||hypot(playerX-x,playerZ-z)>.12))started=true;
   if(started)elapsed+=dt;
   flash='';
   const state=play({X,Z,dt,air,action});
   age+=dt;burst.visible=age<.58;
   if(burst.visible)bits.forEach((p,i)=>{
    const r=(2.4+i%3)*age;
    p.position.set(r*sin(i*2.4),age*(3.83+i%4-10*age),r*cos(i*2.4));p.rotation.z=5*age+i
   });
   return last=state
  }
  function dispose(){
   root.removeFromParent();
   for(const item of resources)item.dispose();
   resources.clear()
  }
  return {step,dispose}
 }
 return {sites,create}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=SportsTrails;
