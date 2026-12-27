'use strict';
// Three different experiments in spatial reasoning. All dimensions are local
// to the building's teaching space, never screen coordinates.
const FormGames=(()=>{
 const tau=2*Math.PI,brass=0xd3a066,gold=0xffc153,iron=0x30334a,cream=0xefd5ae,blue=0x365375;
 function group(T,root,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);root.add(g);return g
 }
 function construct({T,root,kit,seed}){
  const {box,rod,cyl,ring,label,pick}=kit;
  kit.view({target:[0,2.45,0],width:17.4,distance:15.4,elevation:23});
  kit.barrier(-5.8,5.8,-3.63,3.67);
  const desk=.81,metal=0xa1acb8;
  const light=color=>new T.MeshBasicMaterial({color});
  const green=light(0x5bf2ca),warm=light(0xffbf4f);
  const grid=group(T,root,0,desk);
  box(grid,0,-.44,0,9.9,.64,5.67,iron);
  box(grid,0,-.12,0,11.1,.23,6.61,0x2c5268);
  for(let x=-5;x<=5;x++)box(grid,x,.005,0,.017,.012,6.1,0x97baca);
  for(let z=-3;z<=3;z++)box(grid,0,.005,z,10.44,.012,.017,0x97baca);
  for(let x=-4;x<=4;x++)for(let z=-2;z<=2;z++){
   const t=box(grid,x,.019,z,.93,.01,.93,new T.MeshBasicMaterial({visible:false}));
   pick(t,'tile:'+x+','+z)
  }
  // Gantry and hoist. Move the trolley and the hanging block together.
  for(const x of [-5.28,5.28]){
   box(grid,x,5.54,0,.18,.21,6.5,iron);
   for(const z of [-2.92,2.92]){
    box(grid,x,2.76,z,.15,5.5,.15,brass);
    box(grid,x,.45,z,.34,.88,.34,iron);
    rod(grid,[x,4.7,z],[x,5.42,z-Math.sign(z)*.83],.071,brass)
   }
  }
  const gantry=group(T,grid,0,5.69);
  for(const z of [-.24,.24])box(gantry,0,0,z,10.89,.13,.14,brass);
  const hook=group(T,gantry);
  box(hook,0,0,0,1.04,.46,.85,iron);
  for(let i=-2;i<3;i++)box(hook,i*.205,0,.435,.105,.43,.04,gold).rotation.z=-.39;
  const lines=[-.33,.33].map(x=>box(hook,x,-.4,0,.033,.8,.033,0x181c2c));
  const plans=[
   ['长廊基座',0,0,0,8.75,.47,2.4],
   ['西翼',-3,0,.47,2.22,1.42,1.88],
   ['东翼',3,0,.47,2.22,1.42,1.88],
   ['中央塔楼',0,0,.47,3.43,2.41,2.21],
   ['塔冠',0,0,2.88,2.04,.7,1.56]
  ];
  if(seed%2)[plans[1],plans[2]]=[plans[2],plans[1]];
  const ghost=new T.MeshBasicMaterial({color:0x59f9ce,opacity:.21,transparent:true,depthWrite:false});
  const pieces=plans.map(([name,x,z,base,w,h,d])=>{
   const tower=group(T,grid);tower.name=name;
   const wall=name==='塔冠'?cream:0xb08569;
   box(tower,0,h/2,0,w,h,d,wall);
   for(const j of [.035,h-.047])box(tower,0,j,0,w+.1,.085,d+.13,cream);
   const levels=Math.max(1,Math.floor(h/.39));
   const columns=Math.min(13,Math.round(w/.36));
   for(let n=0;n<levels;n++){
    const y=(n+.52)*h/levels;
    for(let i=0;i<columns;i++){
     const at=(i-(columns-1)*.5)*w/columns;
     if(name==='中央塔楼'&&Math.abs(at)<.65&&n<2)continue;
     box(tower,at,y,0,w/columns*.57,.21,d+.025,(n+i)%4?0x34516a:0x526e86)
    }
    for(let k=-1;k<=1;k++)box(tower,0,y,k*.39,w+.029,.21,.186,blue)
   }
   if(name==='中央塔楼'){
    box(tower,0,.36,d/2,1.55,.72,.074,iron);
    for(let i=-2;i<=2;i++)cyl(tower,i*.31,.37,d/2+.11,.06,.068,.76,cream);
    box(tower,0,.79,d/2+.11,1.61,.14,.36,cream)
   }
   if(name==='塔冠'){
    box(tower,0,h+.13,0,1.39,.28,1.13,cream);
    cyl(tower,0,h+.45,0,.022,.032,.43,brass);
    box(tower,.18,h+.54,0,.35,.19,.03,0xe83a47)
   }
   // A small brass arrow marks the facade. The same mark appears on the site.
   const arrow=cyl(tower,0,h+.1,d*.42,0,.143,.32,warm,3);arrow.rotation.x=Math.PI/2;
   const guide=group(T,grid,x,base+.04,z);
   box(guide,0,h/2,0,w,h,d,ghost);
   for(const n of [-1,1]){
    box(guide,n*w/2,h,0,.033,.045,d,green);
    box(guide,0,h,n*d/2,w,.045,.033,green);
    for(const m of [-1,1])box(guide,n*w/2,h/2,m*d/2,.035,h,.035,green)
   }
   const target=cyl(guide,0,h+.1,d*.42,0,.162,.32,green,3);
   target.rotation.x=Math.PI/2;
   const point=group(T,grid,x,.1,z);
   point.position.y=base+.1;
   const dot=ring(point,0,0,0,.25,.043,green);dot.rotation.x=Math.PI/2;
   pick(guide,'tile:'+x+','+z);
   return {tower,guide,point,x,z,base,h,name}
  });
  // Seeded staging positions. All sites are reachable by integral steps.
  let stage=0,x=0,z=0,r=0,lower=0,errors=0,turns=0,cool=0,old='',elapsed=0;
  function load(){
   seed=seed*16807%2147483647;
   x=stage===0?0:(seed%5)-2;
   z=(seed%2?-1:1)*2;r=stage===0?0:1+seed%3;
   pieces.forEach(({tower,guide,point},i)=>{
    tower.visible=i<=stage;guide.visible=point.visible=i===stage
   })
  }
  load();
  const arrow=['▼ 正面','▶ 右侧','▲ 背面','◀ 左侧'];
  function update(dt,key={}){
   let flash='';
   const n=pieces.length;
   elapsed+=dt;
   if(dt&&stage<n){
    const part=pieces[stage];
    if(lower>0){
     lower=Math.max(0,lower-dt);
     if(!lower){
      part.tower.position.set(part.x,part.base+.036,part.z);
      stage++;load();flash=part.name+'就位'
     }
    }else{
     const k=[key.x,key.y].join('/');
     cool=Math.max(0,cool-dt);
     if(key.alt){if(!stage)flash='长廊基座只需前后移动';else{r=(r+1)%4;turns++}}
     if(key.hit?.startsWith('tile:')){
      [x,z]=key.hit.slice(5).split(',').map(Number);turns++;
      if(!stage)x=0
     }else if(key.tapX||key.tapY||(key.x||key.y)&&(k!==old||!cool)){
      x=stage?T.MathUtils.clamp(x+(key.tapX||key.x||0),-4,4):0;
      z=T.MathUtils.clamp(z-(key.tapY||key.y||0),-2,2);
      turns++;cool=old===k?.16:.37
     }
     old=k;
     if(key.action){
      if(x===part.x&&z===part.z&&r===0)lower=.73;
      else{errors++;flash=r?'用 F 将正面转向前方':'没有对齐 · 请移动吊车'}
     }
    }
   }
   const piece=pieces[stage],done=!piece;
   let ready=false,hint='模型交付完成',detail='';
   if(!done){
    const y0=4.67-piece.h-(piece.name==='塔冠'?.67:0);
    const t=lower?1-lower/.73:0;
    const y=y0+(piece.base+.036-y0)*t*t;
    piece.tower.position.set(x,y,z);piece.tower.rotation.y=r*tau/4;
    gantry.position.z=z;hook.position.x=x;
    const depth=5.69-y-piece.h-.13;
    lines.forEach(o=>{o.scale.y=depth;o.position.y=-depth*.5});
    const dx=piece.x-x,dz=piece.z-z;
    ready=!dx&&!dz&&!r;
    hint=piece.name+' · '+(lower?'落位中':ready?'已对齐，按空格落位':arrow[r]);
    detail='对位　'+(!dx&&!dz?'中心已对准':(dx?(dx<0?'←':'→')+Math.abs(dx)+' 格　':'')+(dz?(dz<0?'↑':'↓')+Math.abs(dz)+' 格':''))+(r?'　再旋转 '+(4-r)+' 次':'');
    ghost.opacity=.22+.07*Math.cos(elapsed*4)
   }
   return {hint,detail,metric:turns+' 步',count:stage,total:n,flash,ready,finish:done?'win':'',
    score:Math.max(300,1300-8*turns-errors*38),summary:'主楼五段合模 · 操作 '+turns+' 步 · 错位 '+errors+' 次'}
  }
  return {update}
 }
 // An asymmetric coloured polycube and its two orthogonal projections.
 // The two windows compare occupied cells, not a hidden rotation sequence.
 const shapes=[
  [[0,0,0],[0,1,0],[0,-1,0],[-1,-1,0],[0,0,1]],
  [[0,0,0],[1,0,0],[1,1,0],[0,-1,0],[0,-1,-1],[-1,-1,-1]],
  [[0,0,0],[-1,0,0],[-1,0,-1],[0,1,0],[0,1,1],[1,1,1],[1,-1,0],[1,0,0]]
 ];
 function rotate(cells,d){
  return cells.map(([x,y,z])=>({
   '左':[-z,y,x],'右':[z,y,-x],'上':[x,z,-y],'下':[x,-z,y],'滚':[y,-x,z]
  })[d])
 }
 function silhouette(cells,k){
  return cells.reduce((mask,[x,y,z])=>mask|1<<(3*(1-y)+(k?-z:x)+1),0)
 }
 const shadowKey=c=>silhouette(c,0)+512*silhouette(c,1);
 const ops=['上','下','左','右','滚'];
 function solve(cells,key){
  const q=[[cells,[]]],seen=new Set();
  for(const [shape,path] of q){
   if(shadowKey(shape)===key)return path;
   const id=JSON.stringify(shape);
   if(seen.has(id))continue;
   seen.add(id);
   for(const dir of ops)q.push([rotate(shape,dir),[...path,dir]])
  }
  throw Error('不可达投影')
 }
 function windowPuzzle({T,kit,root,seed}){
  kit.view({target:[0,2.64,0],width:15.7,distance:13.15,elevation:15});
  kit.barrier(-2.45,2.45,-2.32,2.32);
  for(const s of [-1,1])kit.barrier(4.06*s-2,4.06*s+2,-1.87,.1);
  const {box,cyl,ring,label,pick}=kit;
  const lit=c=>new T.MeshBasicMaterial({color:c});
  const good=lit(0x70fadb),over=lit(0xff7768),required=lit(0xffce69);
  const panels=[-1,1].map((s,k)=>{
   const g=group(T,root,4.06*s,3.08,-.84);g.rotation.y=-s*.235;
   box(g,0,.04,0,3.33,3.85,.33,iron);
   for(const n of [-1,1]){
    box(g,1.56*n,0,.21,.063,3.72,.13,brass);
    box(g,0,1.85*n,.205,3.08,.05,.095,brass);
    cyl(g,n*1.31,-2.49,0,.104,.15,1.3,brass);
    box(g,n*1.31,-3,0,.57,.14,.84,iron)
   }
   label(g,k?'右 视 图':'正 视 图',0,1.53,.19,2.4,.48,'transparent');
   const cells=Array.from({length:9},(_,i)=>{
    const x=(i%3-1)*.94,y=(1-Math.floor(i/3))*.94-.16;
    box(g,x,y,.17,.87,.87,.056,0x425372);
    const border=box(g,x,y,.206,.824,.824,.043,required);
    box(g,x,y,.23,.71,.71,.037,0x182543);
    const inner=box(g,x,y,.27,.553,.553,.065,good);
    inner.rotation.z=Math.PI/4;
    return {border,inner}
   });
   return cells
  });
  const base=group(T,root);
  for(let i=0;i<4;i++)cyl(base,0,.15+.22*i,0,2.1-i*.17,2.16-i*.17,.22,[iron,brass,blue,iron][i],48);
  ring(base,0,.93,0,1.53,.033,required).rotation.x=tau/4;
  const cage=group(T,root,0,2.78);
  for(let d=0;d<3;d++)for(const a of [-1,1])for(const b of [-1,1]){
   const p=[a*1.47,b*1.47],q=p.slice();
   p.splice(d,0,-1.47);q.splice(d,0,1.47);kit.rod(cage,p,q,.017,brass)
  }
  const colors=[0x56cfca,0xfc995b,0x8d74de,0x96bceb,0xf1c650,0xe17781,0x60aeeb,0x5294ba];
  const blocks=colors.map(c=>box(cage,0,0,0,.825,.825,.825,c));
  const tags=[['左',-1.81,2.8],['右',1.81,2.8],['上',0,4.74],['下',0,1.34],['滚',0,.82]];
  for(const [token,x,y] of tags){
   const o=label(root,token==='滚'?'顺时针':token,x,y,1.65,token==='滚'?1.8:.59,.45,'#462b64','#fff3cb');
   pick(o,token)
  }
  const signs=['金框  目标','红色  多余','青色  吻合'];
  signs.forEach((txt,i)=>label(root,txt,(i-1)*2.26,.28,2.06,2.01,.413,'#241d37',['#ffce69','#ff8378','#70fadb'][i]));
  let round=0,turns=0,hints=0,current,goal,progress=0,delay=0,done=false,prompt='',anim=0;
  const previous=new T.Quaternion();
  function project(){
   let matches=0;
   panels.forEach((cells,k)=>{
    const target=silhouette(goal,k),actual=silhouette(current,k);
    cells.forEach(({border,inner},i)=>{
     const needed=!!(target&(1<<i)),filled=!!(actual&(1<<i));
     border.visible=needed;inner.visible=filled;inner.material=needed?good:over;
     matches+=Number(needed===filled)
    })
   });
   progress=matches;
   blocks.forEach((o,i)=>{
    o.visible=!!current[i];
    if(o.visible)o.position.set(...current[i]).multiplyScalar(.956)
   });
   if(progress===18)delay=1.16
  }
  function setup(){
   current=shapes[round];goal=current;prompt='';
   const start=seed%5;
   for(let i=0;i<100;i++){
    seed=seed*16807%2147483647;
    goal=rotate(goal,ops[(start+seed)%5]);
    if(solve(current,shadowKey(goal)).length>=round+1)break
   }
   if(shadowKey(goal)===shadowKey(current))goal=rotate(current,'右');
   project()
  }
  setup();
  function update(dt,key={}){
   let flash='';
   if(dt&&!done){
    if(delay){
     delay=Math.max(0,delay-dt);
     if(!delay){
      if(round===2)done=true;
      else{round++;setup()}
     }
    }else if(key.alt){
     hints++;
     const d=solve(current,shadowKey(goal))[0];
     prompt='提示 · '+(d==='滚'?'顺时针滚转一次':'向'+d+'旋转一次')
    }else{
     const d=key.hit||(key.tapX?(key.tapX<0?'左':'右'):key.tapY?(key.tapY<0?'下':'上'):key.action?'滚':null);
     if(ops.includes(d)){
      const [axis,sign]=({'上':['x',1],'下':['x',-1],'左':['y',1],'右':['y',-1],'滚':['z',1]})[d];
      const v=new T.Vector3();v[axis]=1;
      previous.copy(cage.quaternion).multiply(new T.Quaternion().setFromAxisAngle(v,sign*tau/4));anim=.23;
      current=rotate(current,d);turns++;prompt='';project();
      if(delay)flash='两幅剪影吻合'
     }
    }
   }
   anim=Math.max(0,anim-dt);
   cage.quaternion.identity().slerp(previous,(anim/.23)**2);
   return {count:round+Number(done||delay>0),total:3,metric:turns+' 转',hint:'窗格吻合 '+progress+' / 18',
    detail:prompt||'两窗金框要填满，不能留下红色菱形',flash,ready:progress===18,
    score:Math.max(240,1300-11*turns-35*hints),finish:done?'win':'',summary:'两面投影 · 共旋转 '+turns+' 次 · 提示 '+hints+' 次'}
  }
  return {update}
 }
 return {
  11:{title:'主楼合模',site:'建筑馆',objective:'按顺序吊装主楼的 5 段构件',
   help:'将构件中心移到绿色轮廓上方，金色三角朝前再落位。按住方向可连续移动，也可以直接点地面格子。',
   primary:'落位',alternate:'旋转',unit:'段',start:'开吊',keys:'WASD 移吊车　F 旋转　空格 落位',create:construct},
  15:{title:'礼堂窗花',site:'理科楼',objective:'旋转立体窗花，同时拼对两面投影',
   help:'左窗看正面，右窗看右侧。旋转中央的积木，让青色填满两窗金框。红色表示多余的投影。可以点积木旁的按钮。',
   primary:'滚转',alternate:'提示',unit:'组',start:'试拼',keys:'WASD 翻转　空格 滚转　F 下一步提示',create:windowPuzzle},
  16:{title:'光路接力',site:'物理楼',objective:'接通 2、4、6 面反射镜的三条光路',
   help:'点镜面旋转 22.5°，让光束经过每一面镜，最终照进右侧的绿环。金箭头标记当前镜，按提示可看到它的目标角度。',
   primary:'转镜',alternate:'提示',unit:'关',start:'开始调镜',keys:'A D 选镜　W S 正反转　空格 转镜　F 参考线',create:(typeof module!=='undefined'&&module.exports?require('./opticsLab.js'):OpticsLab).create}
 }
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FormGames;
