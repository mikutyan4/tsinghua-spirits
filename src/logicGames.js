'use strict';

const LogicGames=(()=>{
 const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
 const tau=Math.PI*2, {sin,cos}=Math;
 const sum=a=>a.reduce((v,n)=>v+n,0);
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const blend=(a,b,t)=>a+(b-a)*t;
 const gold=0xffbf47,ivory=0xfff3cf,ink=0x252440,mint=0x56f5cc,iris=0x765dc6;
 const group=(T,g,x,y,z,name='')=>{
  const p=new T.Group();p.name=name;p.position.set(x,y,z);g.add(p);return p
 };
 const light=(T,color)=>new T.MeshBasicMaterial({color,toneMapped:false});
 function shuffle(seed,items){
  for(let i=items.length-1;i>0;i--){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const j=(seed>>>9)%(i+1);
   [items[i],items[j]]=[items[j],items[i]]
  }
  return items
 }
 // Labels face players looking down at the apparatus, including from a phone.
 function sign(k,g,text,x,y,z,w,h,bg,fg){
  const s=k.label(g,text,x,y,z,w,h,bg,fg);
  s.rotation.x=-.45;
  return s
 }
 function hoop(k,g,x,y,z,r,tube,c){
  const s=k.ring(g,x,y,z,r,tube,c);
  s.rotation.x=Math.PI*.5;return s
 }
 function table(k,g,w,d,h,finish){
  for(const i of [-1,1])for(const j of [-1,1]){
   k.box(g,i*(w*.5-.55),h*.46,j*(d*.5-.45),.42,h*.92,.42,ink)
  }
  k.box(g,0,h-.2,0,w-.24,.24,d-.24,gold);
  k.box(g,0,h-.105,0,w,.21,d,finish)
 }
 function round(total){
  let t=0,lock=0,finish='';
  const game={
   update(dt=0,input={}){
    const play=dt>0&&!finish,accept=play&&!lock;
    if(play){t+=dt;lock=Math.max(0,lock-dt)}
    const result=game.frame(t,accept?input:{},play?dt:0,lock);
    if(play&&result.finish)finish=result.finish;
    return {ready:false,summary:'',flash:'',...result,total,finish}
   },
   wait(seconds){lock=seconds}
  };
  return game
 }
 function pickIndex(token,base,n){
  if(!token?.startsWith(base))return -1;
  const i=Number(token.slice(base.length));
  return i>=0&&i<n&&Number.isInteger(i)?i:-1
 }

 // Each plan adds a single open path to a cycle. The two resulting odd
 // vertices are exactly the ends of a complete walk, even after mirroring.
 function bridges({T,root,kit:k,seed}){
  k.view({target:[0,1.55,.31],distance:13,elevation:36,width:13.4});
  k.barrier?.(-5.55,5.55,-3.7,3.76);
  const extra=[[[0,4],[4,2]],[[3,1],[1,5]],[[0,4],[4,1],[1,5]],[[3,1],[1,4],[4,2]]][seed%4];
  const links=[[0,1],[1,2],[2,5],[5,4],[4,3],[3,0],...extra];
  const names=['甲一','乙一','丙一','甲二','乙二','丙二'];
  const loc=seq(6,i=>[(i%3-1)*3.8,i<3?2.34:1,i<3?-2.03:2.03]);
  const [start,end]=seed%8<4?[extra[0][0],extra.at(-1)[1]]:[extra.at(-1)[1],extra[0][0]];
  const route=[start],used=[],game=round(links.length);
  const current=()=>route.at(-1);
  const destinations=()=>links.flatMap(([a,b],i)=>used.includes(i)||a!==current()&&b!==current()?[]:[a===current()?b:a]).sort((a,b)=>a-b);
  let select=0,undo=0,source=start;
  const pillars=loc.map(([x,y,z],i)=>{
   const p=group(T,root,x,0,z,'六教 · '+names[i]);
   k.pick(p,'stop'+i);
   k.cyl(p,0,.15,0,.94,1.01,.3,ink,8);
   k.cyl(p,0,y/2,0,.74,.75,y-.12,0x983e39,8);
   for(let j=0;j<4;j++){
    const a=j*tau/4;
    const wall=group(T,p,sin(a)*.69,y/2,cos(a)*.69);wall.rotation.y=a;
    k.box(wall,0,0,0,.93,y-.39,.07,ivory);
    k.box(wall,0,0,.05,.81,y-.47,.053,0x367099);
    k.box(wall,0,0,.083,.065,y-.43,.03,ivory)
   }
   k.cyl(p,0,y-.125,0,.94,1,.25,ivory,8);
   k.cyl(p,0,y,0,.79,.82,.04,i===end?0x159882:0x46366a,8);
   const rim=light(T,mint);
   hoop(k,p,0,y+.06,0,.82,.065,rim);
   const h=i<3?.88:.29,d=i<3?-1.06:1.24;
   k.rod(p,[0,y-.17,Math.sign(d)*.67],[0,y+h-.12,d-.04],.045,ink);
   sign(k,p,names[i]+(i===end?' 终':''),0,y+h,d,1.48,.62,i===end?'#106c66':'#332253');
   return rim
  });
  const bridges=links.map(([i,j],id)=>{
   const a=new T.Vector3(...loc[i]),b=new T.Vector3(...loc[j]),dir=b.clone().sub(a),mid=a.clone().lerp(b,.5);
   const g=group(T,root,mid.x,mid.y,mid.z,'连廊 '+id),length=dir.length()-1.42;
   dir.normalize();
   // Rebuild the local basis to keep the deck level across its width.
   const side=new T.Vector3(dir.z,0,-dir.x).normalize();
   g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(side,dir.clone().cross(side),dir));
   k.pick(g,'span'+id);
   k.box(g,0,-.145,0,.71,.24,length,ink);
   const led=light(T,ivory);
   k.box(g,0,0,0,.6,.07,length,led);
   for(const s of [-1,1]){
    k.box(g,.308*s,.242,0,.05,.054,length,0x985c39);
    for(const point of [-.44,0,.44])k.box(g,.31*s,.1,point*length,.05,.28,.05,ivory)
   }
   return led
  });
  const robot=group(T,root,0,0,0,'巡廊员');
  k.cyl(robot,0,.18,0,.25,.34,.32,iris);
  k.ball(robot,0,.55,0,.39,ivory);
  k.ball(robot,0,.55,.23,.26,ink).scale.set(.315,.2,.146);
  for(const side of [-1,1])k.ball(robot,.12*side,.56,.354,.055,light(T,mint));
  k.cyl(robot,0,.98,0,.025,.025,.23,gold);k.ball(robot,0,1.13,0,.1,gold);
  game.frame=(t,input,dt,lock)=>{
   let options=destinations(),flash='',moved=false;
   const step=input.tapX||-input.tapY;
   if(step&&options.length)select=(select+step+options.length)%options.length;
   let dest=input.action?options[select]:pickIndex(input.hit,'stop',6);
   const span=pickIndex(input.hit,'span',links.length);
   if(span>=0)dest=links[span].includes(current())?links[span].find(j=>j!==current()):-1;
   if(input.alt&&used.length){
    undo++;source=route.pop();used.pop();moved=true;flash='退回'+names[current()]
   }else if(options.includes(dest)){
    source=current();
    used.push(links.findIndex(e=>e.includes(source)&&e.includes(dest)));
    route.push(dest);moved=true;flash=names[source]+' → '+names[dest]
   }else if(input.action||input.hit)flash=options.length?'请点相邻亮廊或目标楼':'撤回一步换条路';
   if(moved){
    select=0;lock=.42;game.wait(lock);options=destinations()
   }
   const next=options[select],pos=loc[current()],f=1-lock/.42;
   robot.position.set(...pos.map((v,i)=>blend(loc[source][i],v,f)));
   robot.position.y+=.09+.22*sin(Math.PI*f)+.045*sin(5*t);
   pillars.forEach((m,i)=>m.color.set(i===next?gold:i===current()?0xffffff:options.includes(i)?mint:0x8e7ba0));
   bridges.forEach((m,i)=>m.color.set(used.includes(i)?0x574762:links[i].includes(current())?links[i].includes(next)?gold:mint:0xa3bad5));
   const count=used.length,win=count===links.length&&!lock;
   return {count,metric:'终点 '+names[end],flash,ready:next!==undefined,
    hint:count===links.length?'所有连廊已巡完':options.length?names[current()]+'出发 · 去'+names[next]:'此路不通 · 按撤回',
    detail:options.length?'可去 '+options.map(i=>names[i]).join('、')+'　金色为当前选择':'',
    score:Math.max(count*40,count*100-undo*20),finish:win?'win':'',summary:'从'+names[start]+'走到'+names[end]+' · 撤回 '+undo+' 次'}
  };
  return game
 }

 // Every queue is a shuffled partition into two pairs and a triple.
 function compute({T,root,kit:k,seed}){
  k.view({target:[0,2.05,0],distance:13,elevation:24,width:13});
  k.barrier?.(-5.31,5.31,-2.7,3.8);
  const cap=10+seed%3,a=3+seed%4,b=2+(seed>>>2)%5,c=2+seed%2,d=2+(seed>>>3)%3;
  const jobs=shuffle(seed,[a,cap-a,b,cap-b,c,d,cap-c-d]);
  const columns=['甲','乙','丙'],colors=[0x57def0,0xc496ff,0xffb84a];
  const moves=[],loads=[0,0,0],game=round(jobs.length);
  let index=0,undos=0;
  const racks=columns.map((name,i)=>{
   const p=group(T,root,(i-1)*3.25,0,-1.35,'超算机柜 · '+name);
   k.pick(p,'rack'+i);
   k.box(p,0,2.35,0,2.6,4.62,1.86,0x1a2442);
   k.box(p,0,.19,0,2.75,.31,2,0x425176);
   for(const s of [-1,1])k.box(p,1.24*s,2.32,.97,.095,4.48,.14,colors[i]);
   const led=light(T,gold);
   k.box(p,0,4.63,0,2.56,.14,1.86,led);
   sign(k,p,name+'机',0,4.24,1.12,1.65,.58);
   const ticks=seq(cap,j=>{
    const y=.54+3.22*(j+.5)/cap;
    k.box(p,-.4,y,.95,1.28,2.75/cap,.14,0x44486b);
    return k.box(p,-.4,y,1.038,1.19,1.72/cap,.053,colors[i])
   });
   const fans=seq(3,j=>{
    const g=group(T,p,.7,1.12+j,1);
    k.ring(g,0,0,0,.38,.045,colors[i]);
    for(let n=0;n<3;n++)k.box(g,0,0,0,.67,.078,.068,0x93a6c7).rotation.z=n*Math.PI/3;
    k.ball(g,0,0,.03,.11,ivory);return g
   });
   return {ticks,led,fans}
  });
  k.box(root,0,.57,2.02,9.82,.34,1.42,0x424164);
  for(const i of [-1,1]){
   k.box(root,0,.74,2.02+i*.69,9.84,.08,.07,ivory);
   for(const x of [-4.4,0,4.4])k.box(root,x,.23,2.02+i*.5,.22,.46,.17,ink)
  }
  const chips=jobs.map((n,i)=>{
   const p=group(T,root,0,0,0,'任务 '+n);
   k.box(p,0,0,0,1.16,.79,1,0x325766);
   for(const s of [-1,1])for(let j=-1;j<=1;j++)k.box(p,s*.57,0,.32*j,.11,.55,.15,gold);
   const badge=sign(k,p,String(n),0,.29,.623,.86,.78,'#174052','#ffffff');
   badge.rotation.x=-.72;return p
  });
  game.frame=(t,input,dt,lock)=>{
   const tap=pickIndex(input.hit,'rack',3);
   const step=input.tapX||-input.tapY;
   if(step)index=(index+step+3)%3;
   if(tap>=0)index=tap;
   let flash='';
   if(input.alt&&moves.length){
    const i=moves.pop();loads[i]-=jobs[moves.length];undos++;index=i;flash='任务已退回'
   }else if((input.action||tap>=0)&&moves.length<jobs.length){
    const n=jobs[moves.length];
    if(loads[index]+n>cap)flash=columns[index]+'机容量不足';
    else{
     loads[index]+=n;moves.push(index);lock=.39;game.wait(lock);
     flash=columns[index]+'机接收 '+n+' 格'
    }
   }
   const count=moves.length,job=jobs[count],fits=i=>loads[i]+job<=cap;
   racks.forEach(({ticks,led,fans},i)=>{
    ticks.forEach((v,j)=>v.visible=j<loads[i]||i===index&&fits(i)&&j<loads[i]+job&&sin(t*7)>.17);
    fans.forEach(v=>v.rotation.z=t*(1.5+.45*loads[i]));
    led.color.set(i===index?gold:loads[i]===cap?mint:0x46496c)
   });
   chips.forEach((v,i)=>{
    const flying=i===count-1&&lock;
    v.visible=i>=count||!!flying;
    if(!v.visible)return;
    const f=flying?1-lock/.39:0;
    const x=(i-3)*1.35;
    v.position.set(blend(x,(index-1)*3.25,f),1.17+f*1.3+sin(f*Math.PI)*1.6,blend(2.02,-.3,f));
    v.rotation.x=f*Math.PI*.5;v.scale.setScalar((1-f*.8)*(i===count?1.08:.94));
    if(i===count)v.position.y+=.38+.065*sin(t*5)
   });
   const done=count===jobs.length;
   return {count,ready:!!fits(index),metric:'每机 '+cap+' 格',flash,
    hint:done?'三台机柜已满载':loads.some((_,i)=>fits(i))?'任务 '+job+' 格 → '+columns[index]+'机 · 余 '+(cap-loads[index])+' 格':'三机都放不下 · 请撤回',
    detail:'余'+loads.map((v,i)=>columns[i]+(cap-v)).join('')+'　待排 '+jobs.slice(count).join(' '),
    score:Math.max(count*40,count*120-undos*18),finish:done&&!lock?'win':'',summary:'三机各排 '+cap+' 格 · 撤回 '+undos+' 次'}
  };
  return game
 }

 // The bear solves the remaining two-ended game after each human move.
 // Guarantee a winning first move by avoiding equal odd/even position sums.
 function tea({T,root,seed,kit:k}){
  k.view({target:[0,1.76,.28],distance:14,elevation:27,width:12.7});
  k.barrier?.(-5.84,5.84,-2.99,3.02);
  const game=round(4),values=shuffle(seed,[1,2,3,4,5,6,7,8]);
  if(sum(values.filter((v,i)=>i%2))===18)[values[0],values[1]]=[values[1],values[0]];
  const line=seq(8,i=>i);
  function margin(a){
   return a.length?Math.max(values[a[0]]-margin(a.slice(1)),values[a.at(-1)]-margin(a.slice(0,-1))):0
  }
  table(k,root,10.9,5.28,.96,0x8c4932);
  k.box(root,0,.995,.24,10.6,.07,2.5,0x275d50);
  for(const z of [-.92,1.44])k.box(root,0,1.046,z,10.63,.045,.045,gold);
  // Two clay kettles and the tea garden's scorekeeper.
  function kettle(x,z,color){
   const p=group(T,root,x,.96,z,'茶壶');
   k.cyl(p,0,.34,0,.5,.53,.62,color);
   hoop(k,p,0,.675,0,.5,.047,gold);
   k.cyl(p,0,.73,0,.25,.52,.13,ivory);k.ball(p,0,.84,0,.107,gold);
   k.ring(p,.49,.39,0,.28,.062,color);
   k.rod(p,[-.4,.22,0],[-.87,.65,0],.126,color);
   hoop(k,p,-.87,.66,0,.115,.026,gold);return p
  }
  kettle(-3.48,-1.92,iris);kettle(3.46,-1.92,0x4fc7b0).rotation.y=Math.PI;
  const bear=group(T,root,0,1,-1.69,'茶芽熊');
  k.ball(bear,0,.81,0,1,0xb2683c).scale.set(.92,1,.74);
  k.ball(bear,0,1.8,0,1.02,0xc97e48);
  k.ball(bear,0,1.65,.82,.5,ivory).scale.set(.52,.41,.3);
  k.ball(bear,0,1.8,1.1,.122,ink);
  for(const s of [-1,1]){
   k.ball(bear,s*.75,2.56,0,.38,0x954933);k.ball(bear,s*.75,2.56,.22,.21,0xf3a56a);
   k.ball(bear,s*.42,2.04,.892,.08,ink);
   k.ball(bear,s*.41,2.073,.96,.026,ivory);
   k.ball(bear,s*.88,.73,.38,.33,0xb2683c);
   const leaf=k.ball(bear,s*.25,2.97,0,.2,0x63c255);
   leaf.scale.set(.16,.41,.1);leaf.rotation.z=-s*.89
  }
  sign(k,root,'茶芽熊',0,2.17,-.46,1.53,.56,'#275d50');
  const tray=k.cyl(root,0,1.06,2.01,1.35,1.24,.18,0x224354);tray.scale.z=.44;
  sign(k,root,'你的茶盘',0,1.47,2.21,1.83,.58);
  const cups=values.map((n,i)=>{
   const x=(i-3.5)*1.27;
   const cup=group(T,root,x,1.06,.12+.043*x*x,'茶盏 '+i);
   k.pick(cup,'tea'+i);
   const led=light(T,mint);
   k.cyl(cup,0,.04,0,.608,.565,.08,led);
   k.cyl(cup,0,.39,0,.54,.31,.56,ivory);
   hoop(k,cup,0,.67,0,.52,.046,gold);
   k.cyl(cup,0,.683,0,.49,.49,.017,0xa56422);
   for(const s of [-1,1]){
    const leaf=k.ball(cup,.103*s,.71,0,.14,0x56a047);
    leaf.scale.set(.094,.029,.244);leaf.rotation.y=s*.4
   }
   sign(k,cup,String(n),0,.45,.71,.73,.74,'#24493e','#ffffff');
   return {cup,led}
  });
  const flecks=seq(14,i=>k.ball(root,0,0,0,.064,light(T,i%2?mint:gold)));
  let you=0,cpu=0,turn=0,taken=[];
  game.frame=(t,input,dt,lock)=>{
   const tap=pickIndex(input.hit,'tea',8);
   const left=input.alt||input.tapX<0||tap===line[0];
   const right=input.action||input.tapX>0||tap===line.at(-1);
   let flash='';
   if(line.length&&(left||right)){
    const me=left?line.shift():line.pop();
    const first=values[line[0]]-margin(line.slice(1))>=values[line.at(-1)]-margin(line.slice(0,-1));
    const reply=first?line.shift():line.pop();
    turn++;you+=values[me];cpu+=values[reply];
    taken=[me,reply];lock=.96;game.wait(lock);
    flash='你 +'+values[me]+'　茶芽熊 +'+values[reply]
   }else if(tap>=0)flash='只能取最左或最右的茶盏';
   bear.rotation.y=.12*sin(1.6*t)+.42*(lock?Math.sign(taken[1]-3.5)*sin(lock*Math.PI):0);
   bear.position.y=1.32+.06*sin(3*t);
   cups.forEach(({cup,led},i)=>{
    const on=i===line[0]||i===line.at(-1);
    cup.visible=line.includes(i);cup.position.y=1.06+(on?.25+.066*sin(4*t):0);
    led.color.set(on?gold:0x477f6d)
   });
   flecks.forEach((p,i)=>{
    p.visible=!!lock;
    if(!lock)return;
    const toBear=lock<.48,f=1-(toBear?lock:lock-.48)/.48;
    const from=cups[taken[+toBear]].cup.position;
    p.position.set(from.x*(1-f)+.18*sin(i*5+f*9),1.63+1.5*sin(Math.PI*f)+.15*cos(i*4+f*6),blend(from.z,toBear?-1.33:2.1,f))
   });
   const over=!line.length&&!lock;
   return {count:turn,metric:you+' 比 '+cpu,flash,
    hint:line.length?'左 '+values[line[0]]+' 分　右 '+values[line.at(-1)]+' 分':'茶席已空',
    detail:'你'+you+'　茶芽熊'+cpu+'　余 '+line.map(i=>values[i]).join(' '),
    alternate:line.length?'左 '+values[line[0]]:'取左',primary:line.length?'右 '+values[line.at(-1)]:'取右',
    ready:false,score:you*30,finish:over?(you>cpu?'win':'fail'):'',
    summary:'你 '+you+' 分 · 茶芽熊 '+cpu+' 分'+(you<=cpu?'　试试守住奇数位或偶数位':'')}
  };
  return game
 }

 // A floating fountain at the west bridge. Both the forecast dots and the
 // launched pearl sample the same curve, including its cross-current drift.
 function river({T,root,kit:k,seed,eye}){
  const game=round(5);
  const dock=group(T,root,-181,-.92,137.8,'万泉河西桥 · 彩泉');
  dock.rotation.y=Math.PI/2+.061;
  const names=['星金','云蓝','荆紫'],colors=[0xffc453,0x26c8fa,0xb996ff];
  const order=seq(8,i=>(seed+1+i+(i>3?1:0))%3);
  if(seed%2)order.reverse();
  const basins=colors.map((color,i)=>{
   const g=group(T,dock,(i-1)*2.77,0,-1.95,'浮筒 · '+names[i]);
   k.pick(g,'pool'+i);
   const led=light(T,mint);
   k.cyl(g,0,.38,0,.97,.72,.85,0x314673);
   k.cyl(g,0,.48,0,1,.96,.3,color);
   hoop(k,g,0,.21,0,.94,.096,ivory);
   hoop(k,g,0,.87,0,.94,.093,led);
   k.cyl(g,0,.807,0,.92,.92,.026,0x4c9daa);
   sign(k,g,names[i],0,.47,1.16,1.48,.65,'#222143');
   const corona=hoop(k,g,0,1.23,0,1.09,.042,light(T,mint));
   return {g,led,corona}
  });
  const base=group(T,dock,0,0,2.24,'分水台');
  k.cyl(base,0,.12,0,1.09,1.26,.41,ink,12);
  hoop(k,base,0,.34,0,.97,.078,gold);
  k.cyl(base,0,.45,0,.73,.86,.35,0x793ea9);
  const barrel=group(T,base,0,.75,0,'出水口');
  k.pick(barrel,'shoot');
  k.ball(barrel,0,0,0,.43,ivory);
  k.rod(barrel,[0,0,0],[0,.4,-.61],.263,0x3c6082);
  const ball=light(T,gold);
  k.rod(barrel,[0,.38,-.58],[0,.48,-.73],.32,ball);
  const guide=light(T,mint);
  const dots=seq(12,i=>k.ball(dock,0,0,0,i===11?.135:.054,guide));
  const pearl=k.ball(dock,0,0,0,.23,ball);
  const spray=seq(16,i=>k.ball(dock,0,0,0,.043+i%3*.015,i%2?ball:guide));
  const ring=hoop(k,dock,0,0,-1.95,.31,.043,guide);
  // Campus water caches a reflection while the view is still. Keep the
  // moving guide and spray out of that cache, leaving the floats pickable.
  eye.layers.enable(4);
  for(const mesh of [...dots,...spray,pearl,ring,...basins.map(v=>v.corona)])mesh.layers.set(4);
  let shots=0,count=0,score=0,aim=0,slow=false,drift=1.27*sin(seed%7),land=drift,hit=false,flying=false;
  function arc(obj,f){
   obj.position.set(aim*f+drift*f*f,blend(.75,.91,f)+7*f*(1-f),2.24-4.19*f)
  }
  game.frame=(t,input,dt,lock)=>{
   const phone=eye.aspect<1;
   const distance=phone?12.2:10;
   eye.position.set(-181+distance,phone?5.8:4.6,137.8-distance*.061);
   eye.lookAt(-181,.13,137.8);
   eye.fov=2*Math.atan(5.64/(Math.min(1.68,eye.aspect)*Math.hypot(distance,eye.position.y)))*180/Math.PI;
   eye.updateProjectionMatrix();
   const over=shots===order.length||count===5;
   const target=order[Math.min(order.length-1,shots-(lock?1:0))];
   const centre=(target-1)*2.77;
   const tap=pickIndex(input.hit,'pool',3);
   let flash='';
   if(dt&&!lock&&!over){
    if(input.alt)slow=!slow;
    // Launch along the last displayed guide, even on a slow device.
    if(input.action||input.hit==='shoot'){
     hit=Math.abs(land-centre)<=.89;
     shots++;flying=true;lock=1;game.wait(lock)
    }else{
     if(tap>=0)aim=(tap-1)*2.77;
     else aim=clamp(aim+(input.x||input.tapX||0)*(slow?1.65:3.6)*dt,-4.18,4.18);
     const phase=seed%7+shots*1.82;
     drift=1.27*sin(t*1.52+phase);
     land=aim+drift
    }
   }
   if(dt&&flying&&lock<=.36){
    flying=false;
    if(hit){
     count++;score+=120+Math.round(55*(1-Math.abs(land-centre)/.89));
     flash='接住了 · '+names[target]+'泉'
    }else flash='偏了 · 等落点变绿'
   }
   const ready=Math.abs(land-centre)<=.89;
   barrel.rotation.set(Math.atan2(7.16,Math.hypot(aim,4.19))-Math.atan2(.4,.61),-Math.atan2(aim,4.19),0,'YXZ');
   ball.color.set(colors[target]);
   guide.color.set(ready?mint:0xffe3ac);
   basins.forEach(({g,led,corona},i)=>{
    g.position.y=.047*sin(t*2.3+i);
    led.color.set(i===target?mint:colors[i]);
    corona.visible=i===target;corona.position.y=1.21+.1*cos(5*t)
   });
   dots.forEach((p,i)=>{p.visible=!lock;arc(p,.13+.87*i/11)});
   pearl.visible=lock>.36;arc(pearl,(1-lock)/.64);
   ring.visible=!lock;ring.position.set(land,.98,-1.95);
   spray.forEach((p,i)=>{
    const f=1-lock/.36,a=tau*i/spray.length;
    p.visible=lock>0&&lock<=.36;
    if(p.visible)p.position.set(land+.96*f*sin(a),(hit?.92:.04)+f*(1-f)*(1.9+i%5*.6),-1.95+.96*f*cos(a))
   });
   const done=over&&!lock;
   return {count,score,flash,metric:'余 '+(8-shots)+' 珠',ready:ready&&!lock,
    hint:lock?'水珠飞行中':names[target]+'泉 · '+['左','中','右'][target]+'筒 · '+(ready?'放水！':land<centre?'向右调整':'向左调整'),
    detail:'漂移 '+(drift<0?'←':'→')+'　'+(slow?'微调':'常速')+'　绿圈落在目标筒内再放水',
    alternate:slow?'常速':'微调',finish:done?(count>=5?'win':'fail'):'',summary:'西桥彩泉 · '+shots+' 颗中接住 '+count+' 颗'}
  };
  return game
 }

 // Three invented lights form a cycle. A pulse advances a PAIR together.
 // Generate by reversing 3–6 legal pulses, leaving one spare move.
 function lanterns({T,root,kit:k,seed}){
  k.view({target:[0,2.16,.08],distance:12.6,elevation:25,width:13});
  k.barrier?.(-5.31,5.31,-2.7,3.8);
  const game=round(3),pairs=[[0,1],[1,2],[0,2]],plates=['甲乙','乙丙','甲丙'];
  const lamps=['金','蓝','紫'],colors=[0xffac1e,0x2384ff,0xae3cff];
  const plan=shuffle(seed,[[1,1,1],[2,0,1],[2,2,0],[1,2,1],[2,1,2],[2,2,2]][seed%6].slice());
  const state=[2,2,2],history=[];
  const pulse=(i,n)=>pairs[i].forEach(j=>state[j]=(state[j]+n)%3);
  plan.forEach((n,i)=>pulse(i,3-n));
  const budget=sum(plan)+1;
  let choice=0,undo=0;
  table(k,root,10.05,5,1,0x405272);
  const glass=new T.MeshPhongMaterial({color:0xbee9ff,transparent:true,opacity:.24,depthWrite:false,shininess:98});
  const sparkle=light(T,0xfff8e6);
  const bottles=seq(3,i=>{
   const p=group(T,root,(i-1)*3.16,1,-.68,'显色瓶 · '+'甲乙丙'[i]);
   k.cyl(p,0,.18,0,1.11,1.23,.35,ink);
   const glow=light(T,ivory);
   hoop(k,p,0,.33,0,1.065,.064,glow);
   // A continuous flask profile, from the wide foot to the lip.
   const profile=[[0,.44],[.74,.44],[.93,.49],[1,.62],[1,1.25],[.94,1.5],[.4,2.43],[.36,2.57],[.36,3.18],[.43,3.22],[.43,3.31],[.32,3.31]];
   const bottle=new T.Mesh(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),40),glass);
   p.add(bottle);
   k.cyl(p,0,3.36,0,.32,.304,.31,0x8e4f37);
   hoop(k,p,0,3.18,0,.38,.043,ivory);
   const pigment=new T.MeshPhongMaterial({color:ivory,emissive:ink,shininess:68});
   k.cyl(p,0,1,0,.943,.91,1.02,pigment,36);
   const surface=hoop(k,p,0,1.51,0,.894,.041,glow);
   const bubbles=seq(10,j=>k.ball(p,0,0,0,.036+.013*(j%4),j%2?sparkle:glow));
   sign(k,p,'甲乙丙'[i],0,1.03,1.13,.73,.68);
   const mark=seq(3,j=>sign(k,p,'星云荆'[j]+lamps[j],0,2.57,.54,1.32,.58,'#272342',['#ffde7f','#99eaff','#edb8ff'][j]));
   return {pigment,glow,surface,bubbles,mark}
  });
  const panels=plates.map((name,i)=>{
   const p=group(T,root,(i-1)*3.16,1,1.64,'联动 · '+name);
   k.pick(p,'pair'+i);
   k.box(p,0,.16,0,2.48,.32,1.29,ink);
   const border=light(T,ivory);
   k.box(p,0,.324,0,2.32,.116,1.17,border);
   k.box(p,0,.435,0,2.1,.13,1,0x776397);
   const button=sign(k,p,name,0,.765,.17,1.9,.89,'#46247e');
   button.rotation.x=-1.02;
   return {p,border}
  });
  const rays=seq(2,i=>{
   const rod=k.rod(root,[0,0,0],[0,1,0],.046,light(T,i?mint:gold));
   return {rod,orb:k.ball(root,0,0,0,.12,rod.material)}
  });
  const from=new T.Vector3(),to=new T.Vector3(),up=new T.Vector3(0,1,0),axis=new T.Vector3();
  game.frame=(t,input,dt,lock)=>{
   const tap=pickIndex(input.hit,'pair',3);
   const step=input.tapX||-input.tapY;
   if(step)choice=(choice+step+3)%3;
   if(tap>=0)choice=tap;
   let flash='';
   if(input.alt&&history.length){
    choice=history.pop();undo++;pulse(choice,2);flash='撤回 '+plates[choice]
   }else if(input.action||tap>=0){
    history.push(choice);pulse(choice,1);flash=plates[choice]+' 显色'
   }
   if(flash){lock=.41;game.wait(lock)}
   panels.forEach(({p,border},i)=>{
    p.position.y=i===choice?1.14-lock*.41:1;
    border.color.set(i===choice?gold:0x8facc4)
   });
   rays.forEach(({rod,orb},i)=>{
    from.set((choice-1)*3.16,1.31,1.08);
    to.set((pairs[choice][i]-1)*3.16,1.31,.06);
    axis.subVectors(to,from);
    rod.position.copy(from).lerp(to,.5);
    rod.scale.y=axis.length();
    rod.quaternion.setFromUnitVectors(up,axis.normalize());
    orb.position.copy(from).lerp(to,lock?1-lock/.41:.5+.43*sin(t*4));
    orb.scale.setScalar(lock?.19:.103)
   });
   bottles.forEach(({pigment,glow,surface,bubbles,mark},i)=>{
    const col=colors[state[i]],burst=pairs[choice].includes(i)?lock:0;
    glow.color.set(col);pigment.color.set(col);pigment.emissive.set(col).multiplyScalar(.19+burst);
    mark.forEach((o,j)=>o.visible=state[i]===j);
    surface.position.y=1.52+.026*sin(4*t+i)+burst*.22;
    bubbles.forEach((p,j)=>{
     const f=(j*.617+t*.58+i*.08)%1;
     const a=j*10+t*2,r=(.63-.44*f)*(.55+.425*sin(j*7));
     p.position.set(r*cos(a),1.5+f*(1+burst),r*sin(a))
    })
   });
   const count=state.filter(n=>n===2).length,left=budget-history.length;
   return {count,metric:'余 '+left+' 次',flash,ready:count===3,
    hint:'联动 '+plates[choice]+' · 金 → 蓝 → 紫 → 金',
    detail:state.map((n,i)=>'甲乙丙'[i]+' '+lamps[n]).join('　')+'　目标 全紫',
    finish:lock?'':count===3?'win':left?'':'fail',score:Math.max(count*100,count*300-undo*25),
    summary:history.length+' 次联动 · '+count+' 瓶荆紫 · 撤回 '+undo+' 次'}
  };
  return game
 }

 return {
  2:{title:'六教连廊',site:'六教',objective:'每段连廊只走一次，抵达终点',
   help:'点击亮着的相邻连廊或楼顶，带巡廊员走遍所有路段。走过的桥变暗。遇到死路可以撤回。金色是当前选中的路。',
   primary:'前进',alternate:'撤回',unit:'段',start:'出发',keys:'A D 选路　空格 前进　F 撤回',create:bridges},
  3:{title:'超算排班',site:'自强科技楼',objective:'把七个任务刚好装满三台机柜',
   help:'按从左到右的顺序安排任务。芯片上的数字代表所占格数。点击机柜就能分配，顶灯金色表示选中。放不下可撤回重排。',
   primary:'分配',alternate:'撤回',unit:'件',start:'排班',keys:'A D 选机柜　空格 分配　F 撤回',create:compute},
  7:{title:'茶园博弈',site:'信息科学技术楼',objective:'四回合后得分超过茶芽熊',
   help:'点击左端或右端的茶盏取得分数，茶芽熊接着从剩余两端选一盏。它会提前算好后几轮，小心别把高分送到它面前。',
   primary:'取右',alternate:'取左',unit:'轮',start:'开席',keys:'A 或 F 取左　D 或空格 取右',create:tea},
  12:{title:'校河分水',site:'万泉河西桥',outdoor:true,objective:'八颗彩泉水珠中接住五颗',
   help:'让水珠落在亮着双环的浮筒里。点浮筒或按左右键瞄准，水流会带偏落点。等落点变绿再放水，越靠近中心得分越高。',
   primary:'放水',alternate:'微调',unit:'颗',start:'开闸',keys:'A D 瞄准　空格 放水　F 切换微调',create:river},
  13:{title:'紫荆显色',site:'化学馆',objective:'在次数用完前点亮三瓶荆紫',
   help:'虚构的星金、云蓝、荆紫三种光色依次循环。点击台前一块联动板，让标出的两瓶一起变到下一色。用完最后一次前可以撤回。',
   primary:'显色',alternate:'撤回',unit:'瓶',start:'点亮',keys:'A D 选联动板　空格 显色　F 撤回',create:lanterns}
 }
})();
if(typeof module!=='undefined'&&module.exports)module.exports=LogicGames;
