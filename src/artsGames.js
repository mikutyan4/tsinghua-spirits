'use strict';
// Campus festival. All props are local to a round, including the canvas prints.
const ArtsGames=(()=>{
 const pi=Math.PI,tau=pi*2,sin=Math.sin,cos=Math.cos;
 const gold=0xffc05b,cream=0xffebc2,walnut=0x66342d,ink=0x282442,jade=0x14766e,coral=0xd24951;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const all=(n,f)=>Array.from({length:n},(_,i)=>f(i));
 const wrap=(v,n)=>(v%n+n)%n;
 const slot=(hit,prefix,n)=>typeof hit==='string'&&hit.length===prefix.length+1&&hit.startsWith(prefix)&&
    /^\d$/.test(hit.at(-1))&&+hit.at(-1)<n?+hit.at(-1):-1;
 function shuffle(list,seed){
  const arr=list.slice();
  for(let k=arr.length-1;k>0;k--){
   seed=Math.imul(seed,1664525)+1013904223>>>0;
   const i=Math.floor(seed/4294967296*(k+1));
   [arr[k],arr[i]]=[arr[i],arr[k]]
  }
  return arr
 }
 function report(count,total,score,metric,hint,detail,flash,ready,summary){
  return {count,total,score,metric,hint,detail,flash,ready,finish:count===total?'win':'',summary:count===total?summary:''}
 }
 function props(T,kit){
  const {box,ball,ring,cyl,rod}=kit;
  function group(parent,name,x=0,y=0,z=0){
   const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g
  }
  function bead(parent,x,y,z,w,h,d,c){
   const o=ball(parent,x,y,z,1,c);o.scale.set(w,h,d);return o
  }
  function rim(p,x,y,z,r,t,c){
   const o=ring(p,x,y,z,r,t,c);o.rotation.x=pi/2;return o
  }
  function table(p,x,y,z,w,d,wood=walnut){
   box(p,x,y-.11,z,w,.22,d,wood);
   box(p,x,y-.257,z,w-.09,.09,d-.09,gold);
   for(const dx of [-1,1])for(const dz of [-1,1]){
    const a=x+dx*(w/2-.22),b=z+dz*(d/2-.2);
    box(p,a,(y-.28)/2,b,.25,y-.28,.25,wood);
    box(p,a,.13,b,.3,.23,.3,0x41252a)
   }
  }
  function lotus(p,x,y,z,size){
   const g=group(p,'荷花',x,y,z);g.scale.setScalar(size);
   bead(g,-.12,0,.06,.42,.038,.32,0x287969);
   for(let j=0;j<7;j++){
    const a=tau*j/7;
    const petal=bead(g,.104*sin(a),.12,.104*cos(a),.085,.087,.169,j%2?0xf57c92:0xffadc4);
    petal.rotation.set(-.61,a,0,'YXZ')
   }
   ball(g,0,.2,0,.084,gold)
  }
  function marker(p){
   const g=group(p,'选择标记');
   cyl(g,0,0,0,.24,.015,.31,gold,5);
   const b=box(g,0,.27,0,.2,.2,.2,cream);b.rotation.z=pi/4;return g
  }
  return {group,bead,rim,table,lotus,marker,box,ball,ring,cyl,rod,label:kit.label,pick:kit.pick}
 }

 // Each pour is metered independently. Completed layers stay in the cup while
 // an under-filled layer can be topped up or an overflow drained and retried.
 function tea({T,root,seed,kit}){
  const {group,bead,rim,table,box,cyl,rod,label,pick}=props(T,kit);
  kit.view({target:[0,2.52,.1],distance:12.5,elevation:12,width:12.8});
  kit.barrier?.(-5.13,5.13,-1.35,1.76);
  const names=['红茶','鲜奶','桂蜜'],shades=[0xc65c27,0xffefd1,0xf7ac18];
  const menu=shuffle([[0,1,'桃李奶茶'],[1,2,'桂花鲜乳'],[0,2,'金桂红茶']],seed*9187)
   .map((row,i)=>[...row,100+20*((seed+i)%4)]);
  const glass=new T.MeshPhongMaterial({color:0xcffaff,transparent:true,depthWrite:false,opacity:.28,shininess:92});
  const front=group(root,'建华楼 · 茶铺');
  table(front,0,.97,.18,9.9,2.66);
  box(front,0,.46,1.39,9.5,.87,.13,jade);
  for(let i=-4;i<=4;i++)box(front,i,.46,1.48,.044,.78,.04,0x37a391);
  label(front,'校 庆 茶 铺',0,.52,1.55,3.1,.59,0x543027,cream);
  for(const s of [-1,1]){
   cyl(front,s*4.61,2.72,-.61,.104,.139,5.44,walnut);
   cyl(front,s*4.61,5.38,-.61,.16,.16,.19,gold);
   rod(front,[s*4.61,4.22,-.61],[s*4.61,5.,.84],.058,walnut);
   for(let j=0;j<5;j++)cyl(front,s*4.18,1.23+.098*j,.81,.23,.18,.43,j%2?cream:0xffcdb0)
  }
  for(let i=0;i<15;i++){
   const x=(i-7)*.686,c=i%2?0xffebc0:0x339689;
   box(front,x,5.21,-.43,.687,.12,2.73,c).rotation.x=.17;
   box(front,x,4.89,.91,.687,.23,.11,c);
   bead(front,x,4.8,.91,.343,.195,.058,c)
  }
  const stop=i=>(i-1)*2.77;
  box(front,0,2.91,-.93,8.8,.24,.91,walnut);
  for(const x of [-3.77,3.77])box(front,x,1.88,-.91,.17,1.86,.45,walnut);
  const liquids=shades.map(color=>new T.MeshPhongMaterial({color,shininess:35}));
  const tanks=names.map((name,i)=>{
   const g=group(front,name,stop(i),0,0);pick(g,'tank'+i);
   cyl(g,0,3.67,-.29,.66,.66,1.26,glass);
   cyl(g,0,3.62,-.29,.606,.61,1.16,liquids[i]);
   for(const y of [3,4.32])cyl(g,0,y,-.29,.7,.7,.14,walnut);
   cyl(g,0,4.43,-.29,.204,.204,.12,gold);
   for(const y of [3.1,4.22])rim(g,0,y,-.29,.65,.029,gold);
   label(g,name,0,3.67,.413,1.35,.52,ink,cream);
   rod(g,[0,3.05,-.08],[0,3.05,.75],.106,gold);
   cyl(g,0,2.88,.75,.129,.092,.38,gold);
   const lever=box(g,0,3.12,.75,.53,.114,.13,coral);
   const active=rim(g,0,2.99,-.29,.83,.065,0xffd350);
   return {active,lever}
  });
  for(const z of [.35,1.14])box(front,0,1.022,z,7.33,.088,.071,gold);
  const tray=group(front,'量杯滑台',0,1.052,.75);pick(tray,'pour');
  cyl(tray,0,.062,0,.627,.66,.124,ink);
  cyl(tray,0,.735,0,.46,.46,1.2,glass);
  for(const y of [.148,1.33])rim(tray,0,y,0,.461,.031,cream);
  for(const x of [-.45,.45])rod(tray,[x,.16,.095],[x,1.32,.095],.014,cream);
  for(let j=1;j<=12;j++){
   const y=.172+j*20*.00469;
   rod(tray,[.25,y,.398],[j%3?.307:.362,y,j%3?.351:.298],.011,cream)
  }
  const layers=all(2,()=>cyl(tray,0,0,0,.436,.436,1,liquids[0]));
  const line=rim(tray,0,0,0,.476,.037,0x16d590);
  const stream=cyl(tray,0,0,0,.062,.078,1,liquids[0],12);
  const receipts=all(3,i=>{
   const g=group(front,'出杯',-4.2+i*.52,1.4,-.47);
   cyl(g,0,0,0,.223,.184,.79,0xffdcad);
   cyl(g,0,.404,0,.252,.229,.09,jade);
   rod(g,[0,.39,0],[.09,.79,0],.025,coral);return g
  });
  let count=0,layer=0,current=1,amount=0,running=false,score=0,penalty=0,pay=0;
  let time=0;
  function update(dt,input={}){
   let flash='';
   const recipe=()=>menu[Math.min(count,2)],goal=()=>layer?240-recipe()[3]:recipe()[3];
   if(dt>0&&count<3){
    time+=dt;
    const hit=slot(input.hit,'tank',3);
    const pour=input.action||input.hit==='pour'||hit===current;
    if(input.alt){
     amount=0;running=false;flash='已倒掉本层'
    }else if(running){
     if(!pour&&Math.abs(tray.position.x-stop(current))<.09)amount+=dt*62;
     if(amount>goal()+18){
      amount=0;running=false;penalty+=12;flash='溢杯了，重新接这一层'
     }else if(pour){
      running=false;
      if(Math.abs(amount-goal())<=18){
       score+=Math.max(25,100-Math.round(Math.abs(amount-goal()))-penalty);
       amount=0;penalty=0;
       if(!layer){layer=1;flash='茶底完成 · 加入'+names[recipe()[1]]}
       else {flash=recipe()[2]+'出杯';count++;layer=0;pay=0}
      }else flash='还没到绿线，可以继续接'
     }
    }else if(pour){
     if(current!==recipe()[layer]){flash='配方需要'+names[recipe()[layer]];penalty+=5}
     else running=true
    }else if(!amount){
     if(hit>=0)current=hit;
     else if(input.tapX)current=wrap(current+input.tapX,3)
    }else if(hit>=0||input.tapX)flash='先接完这一层，或按倒掉';
    tray.position.x+=clamp(stop(current)-tray.position.x,-15*dt,15*dt);
    pay=Math.min(1,pay+dt*4)
   }
   const row=recipe(),need=goal(),base=layer?row[3]:0;
   const units=.00469;
   tanks.forEach(({active,lever},i)=>{
    active.visible=i===current;lever.rotation.z=i===current&&running?-.63:0
   });
   layers.forEach((mesh,i)=>{
    const volume=i<layer?base:i===layer?amount:0;
    mesh.material=liquids[row[i]];mesh.visible=volume>0;
    mesh.position.y=.172+units*((i?base:0)+volume/2);mesh.scale.y=Math.max(.001,units*volume)
   });
   line.position.y=.172+(need+base)*units;
   const bottom=.172+units*(base+amount);
   stream.visible=running&&Math.abs(tray.position.x-stop(current))<.09;
   stream.position.y=(1.65+bottom)/2;stream.scale.y=1.65-bottom;
   stream.material=liquids[current];stream.scale.x=1+.08*sin(time*23);
   receipts.forEach((m,i)=>{m.visible=i<count;if(i===count-1)m.position.y=1.39+.175*sin(pi*pay)});
   const right=current===row[layer],ready=running&&Math.abs(amount-need)<=18;
   const result=report(count,3,score,Math.round(amount)+'毫升',row[2]+' · '+names[row[layer]]+' '+need+'毫升',
    running?(ready?'已到绿线 · 现在停':'接近绿线时按停，前后 18 毫升都行'):'当前 '+names[current]+' · '+(right?'按开阀开始计量':'移动量杯选择原料'),flash,ready,'三杯全部交付，茶铺打烊');
   result.primary=running?'停':'开阀';
   return result
  }
  return {update}
 }

 // Three continuous silk prints. Each face only samples its quarter of a print.
 function silk(T,season){
  const [sky,shore,lake,sun]=[
   ['#fe9971','#913e5c','#b63651','#ffefb3'],['#59cace','#185f67','#167591','#fff1a3'],
   ['#42386f','#1b1c49','#155073','#ffe9b2']
  ][season];
  const mat=new T.MeshBasicMaterial({color:sky});
  if(typeof document==='undefined')return mat;
  const paper=document.createElement('canvas');paper.width=1600;paper.height=800;
  const c=paper.getContext('2d');
  const skywash=c.createLinearGradient(0,0,0,520);
  skywash.addColorStop(0,sky);skywash.addColorStop(1,season===2?'#a88bcd':'#ffdbac');
  c.fillStyle=skywash;c.fillRect(0,0,1600,800);
  function disc(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
  if(season===2)for(let i=0;i<90;i++)disc(23+i*547%1556,18+i*433%350,i%3+1,sun);
  disc(238,248,119,sun);
  c.fillStyle=shore;c.beginPath();c.moveTo(0,400);
  for(let x=0;x<=1600;x+=12)c.lineTo(x,405-92*sin(x*.005)-24*sin(x*.019)-10*cos(x*.061));
  c.lineTo(1600,800);c.lineTo(0,800);c.fill();
  c.fillStyle=lake;c.fillRect(0,523,1600,277);
  c.strokeStyle=sun;c.lineCap='round';
  for(let i=0;i<35;i++){
   const x=60+1497*i%1350,y=558+i*77%230;
   c.lineWidth=i%5+1;c.beginPath();c.moveTo(x,y);c.lineTo(x+47+i*61%223,y);c.stroke()
  }
  // The bridge meets its own reflection in the two middle sections.
  for(const [r,w,color] of [[272,65,'#e8ce9a'],[309,9,sun],[337,10,sun],[348,5,sun]]){
   c.strokeStyle=color;c.lineWidth=w;
   c.beginPath();c.arc(800,642,r,pi*1.125,pi*1.875);c.stroke()
  }
  c.strokeStyle=sun;c.lineWidth=12;
  for(let j=-6;j<=6;j++){
   const a=.18*j;c.beginPath();c.moveTo(800+300*sin(a),642-300*cos(a));c.lineTo(800+356*sin(a),642-356*cos(a));c.stroke()
  }
  for(let i=0;i<28;i++){
   const x=1190+i*17;
   c.strokeStyle=i%2?'#adc873':'#75b288';c.lineWidth=5;
   c.beginPath();c.moveTo(x,0);c.quadraticCurveTo(x-116,96,x-39,119+233*(.5+.5*sin(i*.52)));c.stroke()
  }
  for(const [x,y,s] of [[1353,556,1],[1483,677,.6],[105,728,.77]]){
   c.save();c.translate(x,y);c.scale(s,s);
   c.fillStyle='#52b999';c.beginPath();c.ellipse(-24,42,160,42,0,0,tau);c.fill();
   for(let j=-2;j<=2;j++){
    c.fillStyle=j%2?'#f67a99':'#ffd1cc';
    c.beginPath();c.ellipse(41*j,-36+5*j*j,33,88,.53*j,0,tau);c.fill()
   }
   disc(0,-2,19,sun);c.restore()
  }
  c.globalAlpha=.07;c.fillStyle='white';
  for(let x=0;x<1600;x+=5)c.fillRect(x,0,1,800);
  mat.map=new T.CanvasTexture(paper);mat.map.colorSpace=T.SRGBColorSpace;mat.map.anisotropy=4;
  mat.color.set(0xffffff);
  return mat
 }

 function dye({T,root,kit,seed}){
  const {group,box,cyl,label,rod,marker,pick,table,rim,lotus}=props(T,kit);
  kit.view({target:[0,3.28,0],distance:13,elevation:10,width:14.35});
  kit.barrier?.(-5.54,5.54,-1.41,1.41);
  for(const x of [-5.8,5.8])kit.barrier?.(x-1,x+1,1,2.76);
  const names=['朝霞','晴空','月夜'],mats=all(3,i=>silk(T,i));
  const goal=seed%3,heads=shuffle([0,1,2,(seed+1)%3],seed*8753);
  const rotation=heads.slice(),pitch=tau/3,span=2.045,depth=span/Math.sqrt(12);
  const base=group(root,'染织工坊 · 近春园长卷');
  for(const y of [.61,5.43]){
   box(base,0,y,0,10.4,.25,.47,walnut);
   box(base,0,y+.002,.24,10.36,.056,.02,gold)
  }
  for(const side of [-1,1]){
   box(base,side*5.15,2.885,0,.262,5.77,.32,walnut);
   box(base,side*5.15,.156,0,.65,.3,2.4,walnut);
   table(base,side*5.8,.99,1.84,1.47,1.28);
   const x=side*5.8;
   cyl(base,x,1.295,1.84,.29,.23,.61,jade);
   rim(base,x,1.601,1.84,.287,.03,gold);
   for(let i=-1;i<=1;i++){
    rod(base,[x,1.31,1.84],[x+i*.273,2.38-.16*i*i,1.84],.043,walnut);
    cyl(base,x+i*.273,2.414-.16*i*i,1.84,.015,.067,.27,cream)
   }
   lotus(base,x*.85,1.04,2.18,.68)
  }
  const banner=label(base,'荷 塘  ·  '+names[goal],0,6.07,0,3.2,.69,ink,cream);
  for(const s of [-1,1])box(base,1.625*s,banner.position.y,0,.07,.78,.09,gold);
  const panels=heads.map((which,i)=>{
   const x=(i-1.5)*2.417;
   const p=pick(group(base,'画柱 '+(i+1),x,3.02,0),'panel'+i);
   for(let k=0;k<3;k++){
    const side=group(p,names[k]);side.rotation.y=k*pitch;
    const geo=new T.PlaneGeometry(span,4.19),uv=geo.attributes.uv;
    for(let j=0;j<uv.count;j++)uv.setX(j,(i+uv.getX(j))*.25);
    const sheet=new T.Mesh(geo,mats[k]);side.add(sheet);sheet.position.z=depth;
    box(side,-span/2,0,depth,.05,4.23,.048,gold);
    for(const y of [-2.08,2.08])box(side,0,y,depth,span,.037,.04,gold);
    label(side,names[k],0,-1.739,depth+.017,1.25,.513,ink,cream)
   }
   for(const s of [-1,1]){
    cyl(p,0,s*2.114,0,depth*2,depth*2,.078,walnut,3).rotation.y=pi;
    cyl(p,0,s*2.219,0,.16,.16,.234,gold)
   }
   p.rotation.y=-which*pitch;
   const seal=label(base,'✓',x,.615,.263,.41,.406,jade,cream);
   return {p,seal}
  });
  let cursor=0,moves=0,time=0;
  const arrow=marker(base),history=[];
  arrow.scale.setScalar(.72);
  const aligned=()=>heads.filter(v=>v===goal).length;
  function change(i,delta){
   for(let j=i;j<Math.min(i+2,4);j++){
    heads[j]=wrap(heads[j]+delta,3);rotation[j]+=delta
   }
   moves++
  }
  function update(dt,input={}){
   let flash='';
   if(dt>0&&aligned()<4){
    time+=dt;
    const id=slot(input.hit,'panel',4);
    if(input.alt&&history.length){
     cursor=history.pop();change(cursor,-1);flash='退回一次联动'
    }else if(id>=0||input.action){
     if(id>=0)cursor=id;
     history.push(cursor);change(cursor,1);
     if(heads[cursor]===goal)flash='第 '+(cursor+1)+' 幅已对齐'
    }else if(input.tapX)cursor=wrap(cursor+input.tapX,4)
   }
   panels.forEach(({p,seal},i)=>{
    seal.visible=heads[i]===goal;
    const wanted=-rotation[i]*pitch;
    p.rotation.y+=clamp(wanted-p.rotation.y,-dt*10,dt*10)
   });
   arrow.position.set(panels[cursor].p.position.x,5.32+.038*sin(time*4),.61);
   const count=aligned(),score=Math.max(100,600-15*Math.max(0,moves-4));
   const done=count===4&&panels.every(({p},i)=>Math.abs(p.rotation.y+rotation[i]*pitch)<.001);
   const result=report(count,4,count===4?score:count*100,moves+' 步','拼成'+names[goal]+' · 选中第 '+(cursor+1)+' 幅',
    heads.map(k=>names[k]).join('　'),flash,heads[cursor]===goal,names[goal]+'长卷完成 · 共转动 '+moves+' 次');
   if(!done){result.finish='';result.summary=''}
   return result
  }
  return {update}
 }

 // Mock hearing. A panel can only refute a statement if it intersects the
 // segment from that witness's eyes to the object the witness actually named.
 function court({T,root,kit,seed}){
  const {group,table,pick,label,box,rod,cyl,ball,rim,bead,marker}=props(T,kit);
  kit.view({target:[0,1.26,0],distance:14,elevation:34,width:14});
  kit.barrier?.(-5.34,5.34,-3.5,3.5);
  kit.barrier?.(-4.69,4.69,-6.1,-4.36);
  for(const x of [-5.93,5.93])kit.barrier?.(x-.89,x+.89,-.56,2.85);
  const people=['甲','乙','丙'],objects=['红伞','蓝旗','金钟'],colors=[coral,0x3568bc,gold];
  const desk=group(root,'明理楼 · 模拟法庭');
  table(desk,0,.93,0,10.27,6.53);
  box(desk,0,.966,0,10,.072,6.31,0x286559);
  for(let i=-4;i<=4;i++)box(desk,i,1.006,0,.015,.005,6.29,0x558b7e);
  for(let i=-2;i<=2;i++)box(desk,0,1.007,i,9.98,.005,.014,0x558b7e);
  table(desk,0,1.29,-5.33,8.8,1.4);
  box(desk,0,.59,-4.72,8.45,1.15,.16,walnut);
  box(desk,0,2.29,-5.99,1.82,2.6,.27,walnut);
  box(desk,0,2.32,-5.8,1.6,2.22,.17,0x962e46);
  label(desk,'模拟法庭',0,2.044,-5.686,1.43,.48,ink,cream);
  cyl(desk,0,1.374,-5.18,.36,.39,.16,walnut);
  rod(desk,[-.29,1.639,-5.17],[.29,1.639,-5.17],.19,walnut);
  rod(desk,[0,1.64,-5.17],[.93,1.363,-4.78],.066,walnut);
  for(const s of [-1,1]){
   for(let j=0;j<4;j++){
    box(desk,3.15*s,1.381+j*.168,-5.39,1.18,.16,.71,j%2?ink:coral);
    box(desk,3.15*s,1.381+j*.168,-5.029,1.12,.094,.01,cream)
   }
   const deskX=5.93*s;
   table(desk,deskX,1.24,1.13,1.3,2.97);
   box(desk,deskX,1.275,1.05,.92,.08,1.29,cream);
   rod(desk,[deskX,1.26,0],[deskX-.18*s,1.98,0],.032,ink);
   bead(desk,deskX-.18*s,1.98,0,.13,.07,.07,ink)
  }

  const x=i=>(i-1)*3.13;
  const peopleMarks=people.map((name,i)=>{
   const g=pick(group(desk,'证人'+name,x(i),1.01,2.12),'person'+i);
   cyl(g,0,.094,0,.46,.526,.188,ink);
   cyl(g,0,.437,0,.177,.367,.511,[0x6851ad,0xdb6339,0x4497b1][i]);
   ball(g,0,.838,0,.28,0xffc794);
   bead(g,0,.983,.023,.301,.19,.291,0x452837);
   for(const s of [-1,1])ball(g,s*.107,.852,-.25,.032,ink);
   const plaques=objects.map((v,j)=>label(g,name+' · '+v,0,.304,.604,1.68,.48,ink,cream));
   return {plaques}
  });
  const exhibits=objects.map((name,i)=>{
   const g=pick(group(desk,name,x(i),1.015,-2.145),'item'+i);
   cyl(g,0,.074,0,.53,.604,.147,ink);
   rod(g,[0,.081,0],[0,1.23,0],.037,cream);
   if(i===0){
    cyl(g,0,1.121,0,.031,.684,.39,colors[i],12);
    for(let n=0;n<6;n++)rod(g,[0,1.318,0],[.666*sin(n*pi/3),.919,.666*cos(n*pi/3)],.019,gold)
   }else if(i===1){
    box(g,.391,1.039,0,.798,.58,.059,colors[i]);box(g,.401,1.033,.04,.22,.22,.04,cream).rotation.z=pi/4
   }else{
    cyl(g,0,1.035,0,.184,.41,.586,gold);
    rim(g,0,.769,0,.39,.05,0xffe58b);ball(g,0,.736,0,.11,walnut)
   }
   ball(g,0,1.36,0,.082,gold);
   label(g,name,0,.393,.588,1.19,.45,ink,cream);
   const selected=rim(g,0,.052,0,.717,.054,0xffe26d);
   return {selected}
  });
  const chosen=marker(desk);
  const panels=all(2,i=>{
   const g=group(desk,'遮挡屏风 '+(i+1),0,1.91,0);
   const slab=box(g,0,0,0,1.05,1.81,.13,0xac593d);
   for(const k of [-1,1]){
    box(g,k*.47,0,0,.065,1.92,.22,walnut);
    box(g,k*.47,-.829,0,.1,.135,.63,walnut)
   }
   for(let j=-2;j<=2;j++)box(g,0,j*.322,.071,.9,.021,.027,gold);
   return {g,slab}
  });
  const beam=group(desk,'视线');
  const beamMat=new T.MeshBasicMaterial({color:0xfada7f});
  const shaft=cyl(beam,0,0,0,.034,.034,1,beamMat,10),dot=ball(beam,0,0,0,.107,beamMat);
  const ring=rim(beam,0,0,0,.222,.029,beamMat);
  const blocked=shuffle([0,1,2],seed*9131);
  let count=0,who=0,item=0,score=0,claims,scanned=false,occluded=false,penalty=0,time=0;
  const a=new T.Vector3(),b=new T.Vector3(),up=new T.Vector3(0,1,0);
  function setup(){
   claims=shuffle([0,1,2],(seed+count)*27173);
   const line=(i,k)=>x(i)*(1-k)+x(claims[i])*k;
   // The near screen cuts precisely one ray. The far screen sits in a gap.
   const f=.19+.017*((seed+count)%3),q=.73;
   panels[0].g.position.x=line(blocked[count],f);
   panels[0].g.position.z=2.12-4.265*f;
   const choices=shuffle([-3.89,-2.68,-1.34,0,1.34,2.68,3.89],seed*971+count);
   panels[1].g.position.x=choices.find(v=>claims.every((_,i)=>Math.abs(v-line(i,q))>.77));
   panels[1].g.position.z=2.12-4.265*q;
   who=0;item=0;scanned=false
  }
  setup();
  function trace(){
   scanned=true;
   a.set(x(who),1.862,2.12);b.set(x(item),2,-2.145);
   // Ray intersections in table coordinates are invariant under room placement.
   const ray=new T.Ray(a.clone(),b.clone().sub(a).normalize());
   let stop=null;
   for(const {g,slab} of panels){
    const box=new T.Box3().setFromCenterAndSize(g.position,slab.scale);
    const hit=ray.intersectBox(box,new T.Vector3());
    if(hit&&a.distanceTo(hit)<a.distanceTo(b)&&(!stop||hit.z>stop.z))stop=hit
   }
   occluded=!!stop;
   if(stop)b.copy(stop);
   beamMat.color.set(occluded?0xff4967:0x9afee0);
   shaft.position.copy(a).lerp(b,.5);shaft.scale.y=a.distanceTo(b);
   shaft.quaternion.setFromUnitVectors(up,ray.direction);
   ring.position.copy(b);ring.rotation.x=0;ring.position.z+=.095
  }
  return {update(dt,input={}){
   let flash='';
   if(dt>0&&count<3){
    time+=dt;
    const p=slot(input.hit,'person',3),o=slot(input.hit,'item',3);
    if(p>=0||o>=0||input.tapX||input.tapY){
     who=p>=0?p:wrap(who+(input.tapX||0),3);
     item=o>=0?o:wrap(item+(input.tapY||0),3);scanned=false
    }
    if(input.action||o>=0){
     trace();
     flash=item!==claims[who]?'这件物品没有出现在证词中':occluded?'视线被屏风挡住':'视线畅通'
    }
    if(input.alt){
     if(!scanned||item!==claims[who])flash='先复现证词中所说的物品';
     else if(!occluded){penalty+=20;flash='证词与视线相符，换一位证人'}
     else{
      score+=Math.max(50,150-penalty);penalty=0;count++;flash='异议成立 · 遮挡已复现';
      if(count<3)setup()
     }
    }
   }
   chosen.position.set(x(who),2.69+.068*sin(time*3),2.12);
   peopleMarks.forEach(({plaques},i)=>plaques.forEach((p,j)=>{p.visible=claims[i]===j}));
   exhibits.forEach(({selected},i)=>{selected.visible=i===item});
   beam.visible=scanned;
   if(scanned)dot.position.copy(a).lerp(b,(time*1.51)%1);
   const match=item===claims[who],ready=scanned&&match&&occluded;
   return report(count,3,score,score+' 分',people[who]+'称看见'+objects[claims[who]]+' · 选中'+objects[item],
    !match?'切换物品，与证词对照':!scanned?'复现这段视线':ready?'被屏风遮挡 · 可以提异议':'视线畅通 · 换一位证人',
    flash,ready,'三案复核完毕，证人视线已查清')
  }}
 }

 // Campus newspaper photo assignment. A silk swallow flies in front of three
 // different landmarks. The kite's bridle, streamers and both wings flex.
 function press({T,root,eye,seed,height}){
  // Name, photo point, centre of landmark, nominal pitch, kite distance.
  const sites=[
   ['大礼堂',-145.25,224,-148,173,.19,14.1],
   ['二校门',-148,495,-148,476,.213,10.34],
   ['主楼喷泉',549.28,588.9,544,407,.119,18.57]
  ];
  const kite=new T.Group();kite.name='校报 · 纸鸢';root.add(kite);
  const colors=[0xe94e40,0x008e92,0xffbd35];
  const materials=[...colors,0xfff0bb,0x322447].map(color=>new T.MeshBasicMaterial({color,side:T.DoubleSide}));
  function add(parent,geo,id,x=0,y=0,z=0){
   const m=new T.Mesh(geo,materials[id]);m.position.set(x,y,z);parent.add(m);return m
  }
  function patch(p,points,id,z){
   const path=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
   return add(p,new T.ShapeGeometry(path),id,0,0,z)
  }
  const bead=new T.SphereGeometry(1,18,12);
  const wings=[-1,1].map(s=>{
   const g=new T.Group();g.scale.x=s;kite.add(g);
   patch(g,[[0,.31],[.32,.48],[1.25,.7],[.94,.12],[.58,-.11],[.26,-.21],[0,-.16]],4,0);
   patch(g,[[.08,.29],[.34,.45],[1.17,.653],[.896,.15],[.555,-.081],[.18,-.16]],0,.008);
   patch(g,[[.14,.14],[.45,.33],[1.109,.55],[.85,.21],[.44,.08],[.16,-.101]],2,.018);
   patch(g,[[.49,.03],[.71,.119],[1,.28],[.74,.095],[.36,-.07]],3,.025);
   add(g,bead,4,.58,.269,.034).scale.set(.142,.129,.026);
   add(g,bead,1,.588,.269,.056).scale.set(.105,.082,.016);
   add(g,bead,3,.609,.278,.07).scale.set(.056,.041,.011);
   patch(g,[[.02,.08],[.23,-.102],[.51,-.816],[.064,-.454],[-.008,-.303]],4,.006);
   patch(g,[[.08,-.114],[.199,-.162],[.435,-.713],[.091,-.399]],1,.024);
   patch(g,[[.113,-.247],[.197,-.257],[.342,-.589],[.154,-.4]],2,.04);
   return g
  });
  add(kite,bead,4,0,.061,.076).scale.set(.197,.455,.058);
  add(kite,bead,3,0,.003,.126).scale.set(.134,.276,.041);
  add(kite,bead,0,0,.106,.166).scale.set(.087,.119,.016);
  for(const s of [-1,1])add(kite,bead,3,.071*s,.389,.118).scale.setScalar(.028);
  patch(kite,[[-.069,.464],[0,.607],[.071,.464]],2,.111);
  const ribbons=[-1,1].map((s,j)=>{
   const geo=new T.PlaneGeometry(.05,1,1,14);
   const m=add(kite,geo,j);m.frustumCulled=false;return m
  });
  const twine=new T.BufferGeometry();
  twine.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(9),3));
  const string=new T.Line(twine,new T.LineBasicMaterial({color:0xffedc6,transparent:true,opacity:.56}));
  string.frustumCulled=false;root.add(string);
  // Keep the fountain's low-frequency reflection pass free of moving ribbons.
  eye.layers.enable(4);root.traverse(o=>o.layers.set(4));
  const target=new T.Vector3(),offset=new T.Vector3();
  let count=0,score=0,elapsed=0,freeze=0,yaw=0,pitch=0,zoom=1;
  function update(dt,input={}){
   let flash='',photo=false,points=0;
   const shutter=dt>0&&input.action&&!freeze&&count<3;
   if(dt>0&&count<3){
    if(freeze>0){
     freeze=Math.max(0,freeze-dt);
     if(!freeze){yaw=0;pitch=0;elapsed=0;zoom=1}
    }else if(!shutter){
     elapsed+=dt;
     if(input.alt)zoom=zoom===1?1.5:1;
     yaw=clamp(yaw+(.685*dt*(input.x||0)+.0021*(input.dx||0))/zoom,-.44,.44);
     pitch=clamp(pitch+(.685*dt*(input.y||0)-.0021*(input.dy||0))/zoom,-.25,.36)
    }
   }
   const n=freeze||count===3?count-1:count;
   const [name,x,z,X,Z,tilt,d]=sites[n];
   const a=elapsed*(.64+.059*n)+seed%17*.623+n*1.9;
   const course=Math.atan2(X-x,z-Z);
   const u=.214*sin(a),v=.064+.089*cos(a*1.37);
   const heading=course+yaw,rise=pitch+tilt;
   const scale=Math.min(1,eye.aspect),tan=Math.min(1.13,.45/scale)/zoom;
   eye.position.set(x,height(x,z),z);
   offset.set(sin(heading),Math.tan(rise),-cos(heading));
   eye.lookAt(target.copy(eye.position).add(offset));
   eye.fov=360*Math.atan(tan)/pi;eye.updateProjectionMatrix();
   kite.position.set(x+d*sin(course+u),eye.position.y+d*Math.tan(tilt+v),z-d*cos(course+u));
   kite.rotation.set(-.158+.07*cos(a),-course-u,-.263*cos(a)+.044*sin(a*4),'YXZ');
   kite.scale.setScalar(.102*d);
   wings.forEach((g,i)=>{
    g.rotation.y=(i?1:-1)*(.15+.103*sin(5*a));
    const p=ribbons[i].geometry.attributes.position;
    for(let k=0;k<=14;k++){
     const f=k/14;
     const xx=(i?1:-1)*(.422+.198*f)+.389*f*sin(5*f-5*a+i);
     const yy=-.687-f*1.23,zz=f*.23*cos(4*f+3*a);
     for(let j=0;j<2;j++)p.setXYZ(k*2+j,xx+(j-.5)*.058,yy,zz)
    }
    p.needsUpdate=true
   });
   const wire=twine.attributes.position,k=kite.position;
   wire.setXYZ(0,k.x,k.y,k.z);
   wire.setXYZ(1,(k.x+x)*.5+1.6,(k.y+eye.position.y)*.5-1.27,(k.z+z)*.5);
   wire.setXYZ(2,x+3.4,eye.position.y-1,z);wire.needsUpdate=true;
   const dx=(u-yaw)*cos(rise),dy=v-pitch;
   const error=Math.hypot(dx,dy)/(scale*tan);
   const ready=error<.193&&!freeze&&count<3;
   if(shutter){
    if(ready){
     points=100+Math.round((zoom===1?40:50)*(1-error/.193));
     score+=points;count++;freeze=.72;photo=true;flash=name+' · 入选头版 +'+points
    }else flash='跟随箭头，让纸鸢回到准星内'
   }
   const state=report(count,3,score,zoom+'×',name+' · '+(freeze?'已拍下':ready?'快门就绪':'追拍纸鸢'),
    freeze?'留影成功':zoom===1?'对准纸鸢 · 长焦拍摄有额外加分':'长焦取景 · 越居中得分越高',flash,ready&&!photo,'纸鸢游园 · 三处地标采风完成');
   if(!freeze&&!ready)state.arrow=Math.atan2(dx,dy);
   if(photo)Object.assign(state,{photo:true,species:name,points});
   return state
  }
  return {update}
 }

 // A shallow indoor water garden. The skiff can be steered continuously or sent
 // to a lantern by touch. A trip across the pond goes through the open centre.
 function poetry({T,root,kit,seed}){
  const {group,pick,marker,rod,ring,rim,ball,cyl,box,bead,lotus,label}=props(T,kit);
  kit.view({target:[0,1.09,0],distance:14,elevation:39,width:14.6});
  kit.barrier?.(-5.68,5.68,-5.23,2.14);
  kit.barrier?.(-4.96,4.96,2.13,3.39);
  kit.barrier?.(-3.54,3.54,3.38,4.33);
  const verse=['桥边新月起','池底碎星摇','荷叶托风住','车铃唤早晴','旧馆翻书响','新荷带雨香'][seed%6];
  const plan=shuffle([...verse],seed*31801);
  const pond=group(root,'流觞池');
  cyl(pond,0,.23,0,5.34,5.59,.46,walnut,64).scale.z=.751;
  const water=new T.MeshPhongMaterial({color:0x146373,specular:0x75c9aa,shininess:73});
  cyl(pond,0,.467,0,5.24,5.24,.093,water,64).scale.z=.75;
  rim(pond,0,.515,0,5.253,.066,gold).scale.y=.75;
  const moon=new T.MeshBasicMaterial({color:0xffebaa});
  const screen=group(root,'月洞窗',0,2.55,-4.96);
  bead(screen,0,0,0,2.34,2.34,.086,ink);ring(screen,0,0,0,2.35,.132,walnut);
  ring(screen,0,0,.108,2.19,.03,gold);bead(screen,-1.04,-.51,.14,.908,.908,.042,moon);
  for(const s of [-1,1]){
   box(screen,s*1.45,-1.594,0,.18,1.89,.34,walnut);
   const x=s*4.67;
   rod(screen,[x,-2.5,0],[x,1.78,0],.075,walnut);
   for(let j=0;j<3;j++){
    const y=.04+j*.63;
    rod(screen,[x-.57,y,0],[x+.57,y,0],.066,walnut);
    bead(screen,x,y+.29,0,.43,.294,.43,j===1?gold:coral)
   }
  }
  for(let i=0;i<15;i++){
   const f=i/14;
   bead(screen,1.69-2.13*f,1.179-f*.56+.29*sin(f*5),.206,.304,.079,.062,0x87bf9e).rotation.z=-.83+i*.093
  }
  for(let j=0;j<8;j++){
   const a=tau*(j+.5)/8;
   lotus(pond,4.82*cos(a),.52,3.44*sin(a),.69+.23*sin(j))
  }

  const lamps=plan.map((letter,i)=>{
   const g=pick(group(pond,'浮灯 · '+letter),'lamp'+i);
   cyl(g,0,.078,0,.56,.434,.148,0x294454);
   rim(g,0,.153,0,.51,.036,gold);
   const glow=new T.MeshBasicMaterial({color:[0xff795c,0xffab58,0xffd47a][(seed+i)%3]});
   cyl(g,0,.724,0,.458,.417,1.05,glow,8);
   for(let j=0;j<8;j++)rod(g,[.415*sin(pi*j/4),.2,.415*cos(pi*j/4)],[.457*sin(pi*j/4),1.25,.457*cos(pi*j/4)],.022,coral);
   cyl(g,0,1.257,0,.198,.551,.175,coral,8);
   ball(g,0,1.381,0,.089,gold);
   label(g,letter,0,.71,.524,.756,.84,cream,0x792049).rotation.x=-.14;
   const halo=rim(g,0,.021,0,.688,.031,moon);
   return {g,halo,x:i<3?(i-1)*2.83:(i-3.5)*4.62,z:i<3?-1.629:1.372}
  });
  const boat=group(pond,'诗舟',0,.56,2.64);
  bead(boat,0,.087,0,.363,.186,.742,walnut);
  for(const s of [-1,1]){
   rod(boat,[s*.274,.202,-.451],[0,.383,-.724],.069,gold);
   rod(boat,[s*.274,.202,.451],[0,.383,.724],.069,gold);
   box(boat,s*.274,.215,0,.128,.168,1.01,0xbe663c)
  }
  box(boat,0,.226,0,.538,.083,.618,0xf3b563);
  const oar=group(boat,'船桨',0,.274,0);
  rod(oar,[-.71,0,0],[.71,0,0],.038,walnut);
  for(const s of [-1,1])bead(oar,.694*s,0,0,.185,.044,.099,0xd78a46);
  ball(boat,0,.435,-.516,.108,moon);
  const guide=marker(pond),sail=new T.Vector2();
  let t=0,score=0,count=0,chosen=-1,via=false,guided=false,usedGuide=false,lastReady=-1;
  const active=i=>verse.indexOf(plan[i])>=count;
  const distance=i=>Math.hypot(lamps[i].g.position.x-boat.position.x,lamps[i].g.position.z-boat.position.z);
  function update(dt,input={}){
   let flash='';
   const moving=dt>0&&count<5;
   if(moving)t+=dt;
   lamps.forEach(({g,x,z},i)=>{
    g.position.set(x+.205*sin(.74*t+i),.528+.022*sin(t*1.97+i),z+.144*cos(.61*t+2*i));
    g.rotation.z=.027*sin(t*2.3+i)
   });
   if(moving){
    if(input.alt){guided=!guided;usedGuide=usedGuide||guided}
    const h=slot(input.hit,'lamp',5);
    if(h>=0&&active(h)){chosen=h;via=distance(h)>3.15}
    sail.set(input.x||0,-(input.y||0));
    if(sail.lengthSq()>0)chosen=-1;
    if(chosen>=0){
     const dest=lamps[chosen].g.position;
     if(Math.hypot(boat.position.x,boat.position.z)<.35)via=false;
     if(distance(chosen)>1.055){
      sail.set((via?0:dest.x)-boat.position.x,(via?0:dest.z)-boat.position.z)
     }
    }
    if(sail.lengthSq()>.001){
     sail.normalize();boat.position.x+=sail.x*dt*2.67;boat.position.z+=sail.y*dt*2.67;
     boat.rotation.y=Math.atan2(-sail.x,-sail.y);
     oar.rotation.y=.54*sin(t*7);
     const r=Math.hypot(boat.position.x/4.47,boat.position.z/3.22);
     if(r>1){boat.position.x/=r;boat.position.z/=r}
    }
    lamps.forEach(({g},i)=>{
     if(!active(i)||distance(i)>=1.014)return;
     const x=boat.position.x-g.position.x,z=boat.position.z-g.position.z;
     const f=1.014/(Math.hypot(x,z)||1);
     boat.position.x=g.position.x+f*x;boat.position.z=g.position.z+f*z
    });
    boat.position.y=.56+.027*sin(t*3.2)
   }
   let near=-1;
   for(let i=0;i<5;i++)if(active(i)&&distance(i)<1.48&&(near<0||distance(i)<distance(near)))near=i;
   if(moving&&input.action){
    // Honor a press on the preceding visible frame even if the lamp drifted.
    if(lastReady>=0)near=lastReady;
    if(near<0)flash='再靠近一点';
    else if(plan[near]!==verse[count])flash='下一盏应是「'+verse[count]+'」';
    else{
     flash='拾得「'+verse[count]+'」';score+=usedGuide?80:100;count++;
     chosen=-1;near=-1;guided=false;usedGuide=false
    }
   }
   lamps.forEach(({g,halo},i)=>{
    g.visible=active(i);halo.visible=near===i||chosen===i
   });
   guide.visible=guided&&count<5;
   if(guide.visible){guide.position.copy(lamps[plan.indexOf(verse[count])].g.position);guide.position.y+=1.94}
   const ready=near>=0&&plan[near]===verse[count];
   if(moving)lastReady=ready?near:-1;
   const state=report(count,5,score,score+' 分',verse+(count<5?' · 下一盏「'+verse[count]+'」':''),
    near<0?'点灯驶近，或用方向键划船':ready?'已靠近「'+plan[near]+'」 · 提灯':'身旁是「'+plan[near]+'」，继续找下一盏',
    flash,ready,'五盏成诗 · '+verse);
   if(guided)state.alternate='收起';
   return state
  }
  return {update}
 }

 return {
  4:{title:'校庆茶铺',site:'建华楼',objective:'按配方调出三杯饮品',unit:'杯',start:'开铺',
   help:'点罐子或左右移杯，开阀后看毫升数，接近绿线再按停。每杯分两层，少了能补，多了只重做本层。越准收益越高。',
   primary:'开阀',alternate:'倒掉',keys:'A D 移杯　空格 开阀或停　F 倒掉本层',create:tea},
  5:{title:'拼染荷塘',site:'美术学院',objective:'拼出指定时辰的荷塘长卷',unit:'幅',start:'入画',
   help:'点画柱转动一面，右边相邻一根也会转。每柱按朝霞、晴空、月夜循环，试着从左往右拼。金色标记指向当前画柱。',
   primary:'转动',alternate:'撤回',keys:'A D 选画柱　空格 转动　F 撤回',create:dye},
  18:{title:'明理质证',site:'明理楼',objective:'找出三案中被遮挡的视线',unit:'案',start:'开庭',
   help:'每案有一人看不见自己所说的物品。点证人，再点证词提到的物品复现视线。若屏风遮挡视线，就提出异议。',
   primary:'复现',alternate:'异议',keys:'A D 换证人　W S 换物品　空格 复现　F 异议',create:court},
  19:{title:'头版截稿',site:'大礼堂',objective:'追拍纸鸢飞过三处地标',unit:'张',start:'出刊采风',outdoor:true,drag:true,
   help:'跟随箭头调整取景，让纸鸢靠近准星。变绿后按下快门，越居中得分越高。换成长焦可额外加分。',
   primary:'拍照',alternate:'变焦',keys:'方向键或拖动取景　空格 拍照　F 变焦',create:press},
  20:{title:'月下连诗',site:'蒙民伟人文楼',objective:'驾舟按诗句顺序拾取五盏灯',unit:'盏',start:'泛舟',
   help:'点浮灯让船驶近，或用方向键划船。靠近目标后提灯。找不到下一字时可按指路，使用提示的灯少得二十分。',
   primary:'提灯',alternate:'指路',keys:'方向键 划船　空格 提灯　F 指路',create:poetry}
 }
})();
if(typeof module!=='undefined'&&module.exports)module.exports=ArtsGames;
