'use strict';
// Both activities are placed on the campus raster. The player stays in
// control of the active familiar and can walk around every prop.
const DormTrails=(()=>{
 const makeKit=typeof module!=='undefined'&&module.exports?require('./studioKit.js'):createStudioKit;
 const sites=[
  {id:'clobby',name:'紫荆 C 楼',title:'失物招领',x:178.05,z:-510.2,tx:172.4,tz:-510.2,cx:174,cz:-510.2,unit:'分',
   intro:'记住失物，按 E 合盖。看清哪两柜交换，到柜前按 E 依次认领三件。忘了可回金圈重看。'},
  {id:'dorm',name:'紫荆公寓',title:'收衣大作战',x:230.95,z:-620.05,tx:238,tz:-620.4,cx:249,cz:-620.9,unit:'分',
   intro:'风吹走了马杯球衣！沿车棚追上金圈，跳起接住五件。没赶上可以在圈里再跳。'}
 ];
 const gold=0xffc339,cream=0xfff2c9,plum=0x482855,teal=0x116479,mint=0x43f9c7;
 const pi=Math.PI,sin=Math.sin,cos=Math.cos,dist=(x,z,p)=>Math.hypot(x-p.x,z-p.z);
 function create({T,scene,height,freeGround,site}){
  const root=new T.Group();root.name=site.name+' · '+site.title;
  const kit=makeKit({T,root}),lit=color=>new T.MeshBasicMaterial({color});
  function group(parent,x,y,z,angle=0){
   const o=new T.Group();parent.add(o);o.position.set(x,y,z);o.rotation.y=angle;return o
  }
  const floor=(x,z)=>height(x,z)-1.65;
  function circle(x,z,r,color){
   const g=kit.ring(root,x,floor(x,z)+.045,z,r,.035,lit(color));
   g.rotation.x=-pi/2;return g
  }
  function shadow(o,w,d){
   const disc=new T.Mesh(new T.CircleGeometry(1,32),
    new T.MeshBasicMaterial({color:0x241a38,opacity:.23,transparent:true,depthWrite:false}));
   disc.rotation.x=-pi/2;disc.position.y=.018;disc.scale.set(w,d,1);o.add(disc)
  }
  const props={...kit,T,root,lit,floor,group,circle,shadow,freeGround,site};
  const step=site.id==='clobby'?lost(props):laundry(props);
  scene.add(root);
  function dispose(){
   if(!root.parent)return;
   root.removeFromParent();
   const resources=new Set();
   root.traverse(o=>{
    if(o.geometry)resources.add(o.geometry);
    if(o.material){resources.add(o.material);if(o.material.map)resources.add(o.material.map)}
   });
   resources.forEach(v=>v.dispose())
  }
  return {step,dispose}
 }
 function shuffle(){
  const a=[0,1,2];
  for(let i=2;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]
  }
  return a
 }
 // At the arc of the student service centre. The counters stay in place
 // while their closed display cases trade positions on different arcs.
 function lost({root,box,cyl,ring,rod,label,group,shadow,floor,circle,site}){
  const names=['蓝书包','红伞','金奖杯'];
  const items=shuffle(),order=shuffle(),[a,b]=shuffle();
  const spacing=2.9,start=circle(site.x,site.z,1.35,gold);
  const colors=[0x4c3b83,0x116479,0x8f3b63];
  const counter=group(root,site.tx,floor(site.tx,site.tz),site.tz,pi/2);
  const cases=items.map((item,i)=>{
   const u=(i-1)*spacing,stand=group(counter,u,0,0),rack=group(counter,u,.78,0);
   const pad={x:site.tx+1.46,z:site.tz-u};
   const marker=circle(pad.x,pad.z,1.02,cream);
   shadow(stand,1.12,.7);
   box(stand,0,.39,0,1.52,.75,.87,colors[i]);
   for(const y of [.12,.734])box(stand,0,y,0,1.62,.07,.97,gold);
   label(stand,'0'+(i+1),0,.43,.44,1.02,.48,'transparent');
   box(rack,0,.68,-.41,1.45,1.38,.085,plum);
   for(const s of [-1,1])box(rack,s*.698,.68,0,.072,1.36,.85,teal);
   box(rack,0,1.36,0,1.57,.088,.96,gold);
   box(rack,0,.042,0,1.48,.075,.926,teal);
   const lid=group(rack,0,1.32,.447);
   box(lid,0,-.62,0,1.45,1.24,.046,plum);
   box(lid,0,-1.22,0,1.46,.045,.065,gold);
   label(lid,'?',0,-.58,.036,.78,.85,'transparent');
   const prop=group(rack,0,.17,0);
   prop.name=names[item];
   if(!item){
    const handle=ring(prop,0,.859,0,.123,.032,0x1c3d84);handle.scale.y=.78;
    box(prop,0,.48,0,.704,.776,.414,0x337fdf);
    box(prop,0,.313,.238,.576,.301,.112,0x194696);
    box(prop,0,.412,.304,.584,.041,.016,gold);
    box(prop,0,.682,.213,.246,.12,.021,cream);
    for(const s of [-1,1])box(prop,s*.37,.373,0,.084,.311,.314,0x194696)
   }else if(item===1){
    cyl(prop,0,.55,0,.025,.025,.942,cream,10);
    cyl(prop,0,.72,0,.047,.621,.45,0xf54945,12);
    for(let j=0;j<6;j++){
     const t=j*pi/3;
     rod(prop,[0,.956,0],[.626*cos(t),.49,.626*sin(t)],.012,cream)
    }
    const hook=ring(prop,-.088,.146,0,.088,.023,gold);hook.rotation.y=.18
   }else{
    box(prop,0,.107,0,.574,.186,.397,0x743932);
    box(prop,0,.115,.204,.326,.079,.024,gold);
    cyl(prop,0,.259,0,.139,.271,.141,gold);
    cyl(prop,0,.449,0,.063,.081,.342,gold);
    for(const s of [-1,1])ring(prop,s*.289,.754,0,.18,.036,gold).scale.y=1.16;
    cyl(prop,0,.795,0,.361,.126,.456,gold);
    ring(prop,0,1.029,0,.351,.028,cream).rotation.x=pi/2
   }
   label(prop,names[item],0,.044,.401,1.09,.277,'#37234e');
   return {rack,lid,prop,marker,pad,item,slot:i,claimed:false,peek:0}
  });
  let time=0,elapsed=0,phase='study',swap=0,count=0,penalty=0;
  const swapped=i=>i===a?b:i===b?a:i;
  return function step({dt,x,z,action}){
   let flash='';
   const onStart=dist(x,z,site)<1.55;
   if(dt>0&&count<3){
    time+=dt;
    if(phase!=='study')elapsed+=dt;
    if(phase==='swap'){
     swap=Math.min(1,swap+dt/1.65);
     if(swap===1){
      phase='seek';flash='换位结束 · 找'+names[order[count]];
      cases.forEach((c,i)=>{c.slot=swapped(i)})
     }
    }else if(action){
     if(phase==='study'||phase==='review'){
      if(onStart){phase=phase==='study'?'swap':'seek';flash=phase==='swap'?'盯紧换位的两柜':'合盖 · 继续认领'}
      else flash='回到金圈按 E 合盖'
     }else if(onStart){
      phase='review';penalty+=75;flash='再看一次 · 记住位置'
     }else{
      const slot=cases.findIndex(c=>dist(x,z,c.pad)<1.43);
      const target=cases.find(c=>c.slot===slot);
      if(!target)flash='先靠近柜前的圈';
      else if(target.claimed)flash='这个柜已经领过了';
      else if(target.item===order[count]){
       target.claimed=true;count++;
       flash=names[target.item]+' · 物归原主'
      }else if(target.peek<=0){
       target.peek=1.32;penalty+=45;flash='是'+names[target.item]+' · 换一个柜'
      }
     }
    }
   }
   const study=phase==='study'||phase==='review',seeking=phase==='seek';
   const t=Math.max(0,(swap-.19)/.81),blend=.5-.5*cos(pi*t);
   for(const [i,c] of cases.entries()){
    c.peek=Math.max(0,c.peek-dt);
    const offset=swapped(i)-i;
    c.rack.position.x=(i-1+offset*blend)*spacing;
    c.rack.position.y=.78+Math.max(0,Math.sign(offset))*1.58*sin(t*pi);
    const open=study||c.claimed||c.peek>0;
    const f=open?.01:1;
    c.lid.scale.y+=Math.sign(f-c.lid.scale.y)*Math.min(Math.abs(f-c.lid.scale.y),dt*5);
    if(phase==='study')c.lid.scale.y=f;
    c.prop.visible=open;
    c.prop.position.y=.162+.047*sin(time*2.3+i);
    c.prop.rotation.y=.173*sin(time*1.7+i);
    cases[c.slot].marker.material.color.setHex(c.claimed?mint:seeking?gold:cream)
   }
   start.material.color.setHex(study?gold:cream);
   const done=count===3;
   let hint,detail,tx=site.x,tz=site.z;
   if(done){hint='三件全部找回';detail='3 / 3 · 招领完成'}
   else if(study){
    hint=onStart?'记住位置 · E 合盖':'回到金圈按 E 合盖';
    detail=count+' / 3 · 先找'+names[order[count]]+(phase==='study'?'，留意换位':'，位置不变')
   }else if(phase==='swap'){
    hint='看清哪两柜在换位';detail='0 / 3 · 先找'+names[order[0]];tx=site.tx
   }else{
    // Point into the search area, not at the solution.
    tx=cases[1].pad.x;
    const slot=cases.findIndex(c=>dist(x,z,c.pad)<1.43);
    if(slot>=0)tz=cases[slot].pad.z;
    hint='找'+names[order[count]]+(slot>=0?' · E 认领':' · 到柜前');
    detail=count+' / 3 · '+(slot<0?'回金圈按 E 可重看':'正在 '+(slot+1)+' 号柜')
   }
   const score=Math.max(1,count*300-penalty+(done?Math.max(0,Math.round(280-elapsed*5)):0));
   return {hint,detail,score,flash,done,tx,tz}
  }
 }
 // The road slopes gently north along the dorms. Each shirt follows a
 // repeatable crosswind, always returning over the walkway every few seconds.
 function laundry({T,root,group,box,ring,cyl,label,circle,floor,freeGround,shadow,site}){
  const colors=[0x7050b3,0x16839d,0xd24559,0x16825e,0xe07431];
  const shirts=colors.map((color,i)=>{
   const x=site.x+7.4+i*7.82,z=site.z-.042*(x-site.x);
   const g=group(root,x,floor(x,z),z,-pi/2);
   const cloth=group(g,0,1.98,0);cloth.name='马杯球衣 '+(i+1);
   const fabric=group(cloth,0,0,0);
   box(fabric,0,0,0,.803,.952,.212,color);
   for(const s of [-1,1]){
    const sleeve=group(fabric,s*.477,.263,0);
    sleeve.rotation.z=-s*.64;
    box(sleeve,0,0,0,.395,.354,.243,color);
    box(sleeve,.169*s,0,0,.055,.366,.253,cream);
    box(fabric,s*.326,0,0,.064,.961,.218,cream)
   }
   box(fabric,0,-.422,0,.809,.05,.22,cream);
   const collar=ring(fabric,0,.434,0,.168,.041,cream);
   collar.rotation.x=-pi/2;collar.scale.y=.68;
   for(const s of [-1,1]){
    const face=group(fabric,0,0,s*.116,s>0?0:pi);
    label(face,'0'+(i+1),0,-.093,0,.608,.5,'transparent');
    label(face,'马 杯',0,.232,0,.592,.19,'transparent')
   }
   const mark=circle(x,z,1.42,i?cream:gold);
   shadow(g,.82,.28);
   const winds=Array.from({length:3},(_,k)=>{
    const streak=box(g,0,1.72+k*.21,0,.69-.12*k,.027,.027,0xfef6df);
    streak.rotation.z=.12;return streak
   });
   return {g,cloth,mark,winds,x,z}
  });
  let time=0,elapsed=0,begun=false,count=0,bonus=0;
  return function step({dt,x,z,air=0}){
   let flash='';
   if(dt>0&&count<5){
    time+=dt;begun=begun||dist(x,z,site)>.42||air>.1;
    if(begun)elapsed+=dt
   }
   for(const [i,p] of shirts.entries()){
    const {g,cloth,mark,winds}=p;
    if(i<count){g.visible=mark.visible=false;continue}
    const a=1.22*time+1.78*i,side=1.49*sin(a);
    const next=p.z+side;
    if(freeGround(p.x,next))g.position.z=next;
    g.position.y=floor(p.x,g.position.z);
    cloth.position.y=2.06+.172*sin(a*2+.4);
    cloth.rotation.set(.093*cos(4*a),.25*sin(a*1.7),.231*cos(a));
    cloth.scale.y=1+.045*cos(3*a);
    mark.position.set(p.x,g.position.y+.05,g.position.z);
    mark.material.color.setHex(i!==count?cream:dist(x,z,g.position)<1.43?mint:gold);
    for(const [k,w] of winds.entries()){
     w.visible=Math.abs(cos(a))>.23;
     w.position.x=-Math.sign(cos(a))*(.92+((time+k*.34)%1)*.49);
     w.position.y=cloth.position.y+.23*(k-1)
    }
   }
   let target=shirts[Math.min(4,count)].g.position;
   const d=dist(x,z,target);
   if(dt>0&&count<5&&air>=.24&&d<1.43){
    const center=d<.67;
    if(center)bonus+=32;
    shirts[count].g.visible=shirts[count].mark.visible=false;
    flash=(center?'正中圆心 · ':'接住了 · ')+'0'+(++count)+' 号球衣';
    target=shirts[Math.min(4,count)].g.position
   }
   const done=count===5,near=dist(x,z,target)<1.43;
   const hint=done?'球衣都收回来了':near?'就在头顶 · 跳！':'追上 0'+(count+1)+' 号球衣';
   const detail=count+' / 5 · '+(done?'马杯球衣归队':near?'跳起接住球衣':'跟住金圈，变绿就跳');
   const score=Math.max(1,200*count+bonus+(done?Math.max(0,Math.round(320-elapsed*7)):0));
   return {hint,detail,score,flash,done,tx:target.x,tz:target.z}
  }
 }
 return {sites,create}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=DormTrails;
