'use strict';
// Five physical exhibits. The indoor rigs are in metres relative to the
// gallery floor. The sampling launch uses the campus pond's world coordinates.
const EngineeringGames=(()=>{
 const pi=Math.PI,tau=pi*2,{sin,cos}=Math,sides=[-1,1];
 const navy=0x16253e,black=0x0b1627,steel=0x74889d,chrome=0xcedee1,white=0xfffae9;
 const purple=0x6742b4,indigo=0x382164,gold=0xffb52b,amber=0xcc691f,red=0xf15547;
 const teal=0x007675,aqua=0x44f7df,blue=0x2481cf;
 const clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
 const list=(n,f)=>Array.from({length:n},(_,i)=>f(i));
 const sum=a=>a.reduce((s,x)=>s+x,0);
 const cycle=(i,n)=>(i%n+n)%n;
 function rng(seed){
  let state=seed>>>0;
  return n=>{
   state=(Math.imul(1664525,state)+1013904223)>>>0;
   const value=Math.imul(state^(state>>>16),0x21f0aaad);
   return Math.floor(((value^(value>>>15))>>>0)*n/4294967296)
  }
 }
 function tools({T,kit}){
  const {box,cyl,rod,ball,ring,label}=kit;
  function group(parent,x=0,y=0,z=0,name=''){
   const g=new T.Group();parent.add(g);g.position.set(x,y,z);g.name=name;return g
  }
  function mesh(parent,g,m,x=0,y=0,z=0){
   const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o
  }
  const glow=color=>new T.MeshBasicMaterial({color,toneMapped:false});
  const enamel=(color,shine=54)=>new T.MeshPhongMaterial({color,shininess:shine,specular:0x565467});
  function hub(g,x,y,z,r,h,col,n=32){
   const m=cyl(g,x,y,z,r,r,h,col,n);m.rotation.x=pi/2;return m
  }
  function tube(g,pts,r,col,steps=20){
   return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),steps,r,7),col?.isMaterial?col:enamel(col))
  }
  // One draw per machined assembly. Only direct, fixed paint meshes are
  // collected. Lamps, labels, articulated joints and hit targets stay live.
  function bake(g){
   const pos=[],norm=[],colors=[],indices=[],v=new T.Vector3(),matrix=new T.Matrix3();
   for(const o of g.children.slice()){
    if(!o.isMesh||!o.material.isMeshPhongMaterial)continue;
    o.updateMatrix();matrix.getNormalMatrix(o.matrix);
    const {position,normal}=o.geometry.attributes,first=pos.length/3,tint=o.material.color;
    for(let i=0;i<position.count;i++){
     v.fromBufferAttribute(position,i).applyMatrix4(o.matrix);pos.push(v.x,v.y,v.z);
     v.fromBufferAttribute(normal,i).applyNormalMatrix(matrix);norm.push(v.x,v.y,v.z);
     colors.push(tint.r,tint.g,tint.b)
    }
    const index=o.geometry.index;
    if(index)for(const i of index.array)indices.push(first+i);
    else for(let i=0;i<position.count;i++)indices.push(first+i);
    g.remove(o)
   }
   if(!pos.length)return;
   const buf=new T.BufferGeometry();
   for(const [k,a] of [['position',pos],['normal',norm],['color',colors]])buf.setAttribute(k,new T.Float32BufferAttribute(a,3));
   buf.setIndex(indices);
   return mesh(g,buf,new T.MeshPhongMaterial({vertexColors:true,shininess:36,specular:0x353543}))
  }
  function stand(parent,width,depth,h,z,col=navy){
   const x=width/2+.32,d=depth/2+.37;
   kit.barrier?.(-x,x,z-d,z+d);
   const g=group(parent,0,0,z);
   for(const s of sides){
    box(g,s*(width/2-.38),h*.48,0,.42,h*.94,depth-.4,col);
    box(g,s*(width/2-.38),.08,0,.66,.16,depth,black);
    box(g,s*(width/2-.38),h*.42,depth*.5-.2,.17,h*.5,.022,gold)
   }
   box(g,0,h-.21,0,width-.12,.16,depth-.12,steel);
   box(g,0,h-.095,0,width,.19,depth,col);
   box(g,0,h-.086,depth/2,.81*width,.037,.016,gold);bake(g)
  }
  return {group,mesh,glow,enamel,hub,tube,bake,stand,box,cyl,rod,ball,ring,label}
 }
 const report=(count,total,metric,hint,detail,ready,flash,finish,score,summary)=>({
  count,total,metric,hint,detail,ready,flash,finish,score:Math.max(0,Math.round(score)),summary
 });

 function radio(ctx){
  const {T,kit,root,seed}=ctx,{group,stand,hub,box,mesh,ball,glow,label,bake,tube}=tools(ctx);
  const roll=rng(seed);kit.view({target:[0,2.29,0],elevation:13,distance:12,width:11.55});
  const shell=group(root,0,0,0,'双踪示波器');
  stand(root,8.66,3.86,1.08,.16);
  box(shell,0,2.90,-.39,7.98,3.52,1.54,teal);
  box(shell,0,2.94,.38,7.67,3.21,.135,chrome);
  box(shell,0,2.94,.46,7.47,3.04,.10,navy);
  box(shell,0,2.92,.53,7.04,2.65,.1,black);
  for(let i=-10;i<=10;i++)box(shell,.336*i,2.92,.592,.012,2.43,.012,0x214555);
  for(let j=-4;j<=4;j++)box(shell,0,2.92+.29*j,.592,6.85,.014,.012,j?0x214555:0x688796);
  for(const s of sides){
   tube(shell,[[s*3.87,3.92,.23],[s*4.21,3.84,.38],[s*4.21,2.05,.38],[s*3.87,1.94,.23]],.068,chrome);
   for(let i=0;i<7;i++)box(shell,s*2.99,4.681,-.86+.135*i,1.18,.042,.065,black);
   for(const r of sides)hub(shell,s*3.72,2.95+1.5*r,.47,.058,.057,steel,8);
   tube(shell,[[s*3.62,1.24,.39],[s*3.9,1.44,1.27],[s*3.27,1.25,1.97],[s*2.94,1.32,1.35]],.047,s<0?red:blue)
  }
  box(shell,0,1.22,1.32,7.36,.28,1.3,navy);
  label(shell,'罗 姆　·　双 踪 示 波 器',0,4.51,.53,3.05,.24,navy,white);
  const cyan=glow(aqua),yellow=glow(0xffcf45),dark=glow(0x193442);
  const locks=list(3,i=>hub(shell,2.7+i*.24,4.51,.53,.062,.06,dark));
  box(shell,0,1.467,1.322,7.04,1.016,.335,teal).rotation.x=-.88;
  bake(shell);
  // Swept tubes retain their buffers while the oscillator changes.
  function trace(mat,z,r){
   const segments=168,slices=6,g=new T.BufferGeometry(),indices=[];
   const attr=new T.BufferAttribute(new Float32Array((segments+1)*slices*3),3);
   g.setAttribute('position',attr);
   for(let i=0;i<segments;i++)for(let j=0;j<slices;j++){
    const a=i*slices+j,b=i*slices+(j+1)%slices;
    indices.push(a,b,a+slices,b,b+slices,a+slices)
   }
   g.setIndex(indices);mesh(root,g,mat).frustumCulled=false;
   return ([f,a,p])=>{
    for(let i=0;i<=segments;i++){
     const t=i/segments,s=t*tau*f+p*pi/2,tilt=Math.atan(.248*a*tau*f*cos(s)/6.7);
     for(let j=0;j<slices;j++){
      const q=tau*j/slices;
      attr.setXYZ(i*slices+j,6.7*(t-.5)-r*cos(q)*sin(tilt),2.92+.248*a*sin(s)+r*cos(q)*cos(tilt),z+r*sin(q))
     }
    }
    attr.needsUpdate=true
   }
  }
  const targetLine=trace(yellow,.65,.049),actualLine=trace(cyan,.74,.032);
  const dials=['频率','峰高','相位'].map((s,i)=>{
   const base=group(root,(i-1)*2.32,1.639,1.478,s);base.rotation.x=-.88;base.scale.setScalar(.91);
   kit.pick(base,'dial'+i);
   hub(base,0,0,0,.55,.148,chrome);hub(base,0,0,.092,.497,.106,black);
   for(let k=0;k<12;k++)box(base,.431*sin(k*pi/6),.431*cos(k*pi/6),.158,.027,.074,.021,white).rotation.z=-k*pi/6;
   const knob=group(base,0,0,.19);hub(knob,0,0,0,.355,.29,steel);hub(knob,0,0,.16,.306,.085,teal);
   box(knob,0,.182,.214,.072,.225,.03,white);bake(knob);bake(base);
   const lamp=ball(base,.665,.058,.105,.092,dark);
   label(base,s,-.809,.04,.187,.54,.28,navy,white);
   return {knob,lamp}
  });
  const probe=ball(root,0,0,.78,.067,glow(0xffffff));
  let values=[2,2,0],goal,stage=0,moves=0,errors=0,t=0,end='';
  function next(){
   goal=values.map((v,i)=>i>stage?v:i===2?cycle(v+roll(3)+1,4):cycle(v+roll(3),4)+1);
   targetLine(goal);actualLine(values)
  }
  next();
  return {update(dt=0,input={}){
   let flash='';
   if(dt>0&&!end){
    t+=dt;
    const delta=[input.tapX||0,input.tapY||0,Number(!!input.action)];
    for(let i=0;i<3;i++){
     if(input.hit==='dial'+i)delta[i]=1;
     if(!delta[i])continue;
     const low=i===2?0:1;
     values[i]=cycle(values[i]+delta[i]-low,4)+low;moves++;actualLine(values)
    }
    if(input.alt){
     if(values.every((v,i)=>v===goal[i])){
      stage++;flash='波形锁定 · '+stage+' / 3';
      if(stage===3)end='win';else next()
     }else{errors++;flash='波形还未重合，检查黄色指示灯'}
    }
   }
   const k=values.findIndex((v,i)=>v!==goal[i]),matched=k===-1;
   dials.forEach(({knob,lamp},i)=>{
    knob.rotation.z=-values[i]*pi/2;
    lamp.material=values[i]===goal[i]?cyan:yellow;
    locks[i].material=i<stage?cyan:dark
   });
   const f=(t*.38)%1;
   probe.position.set((f-.5)*6.7,2.92+.248*values[1]*sin(tau*f*values[0]+values[2]*pi/2),.79);
   const hint=matched?'双线吻合 · 按锁定':k===2?'相位有偏差 · 点移相':k===0?'频率偏'+(values[0]<goal[0]?'低 · 向右调':'高 · 向左调'):'峰值偏'+(values[1]<goal[1]?'低 · 向上调':'高 · 向下调');
   return report(stage,3,'调节 '+moves+' 次',hint,'频率 '+values[0]+'　峰高 '+values[1]+'　相位 '+90*values[2]+'°',matched,flash,end,
    stage*380-Math.min(740,6*moves+30*errors),'锁定 '+stage+' 路 · 调节 '+moves+' 次 · 误锁 '+errors+' 次')
  }}
 }

 // A milled gear profile with a central bore and six lightening holes.
 function gears(ctx){
  const {kit,root,seed,T}=ctx,{group,stand,hub,box,mesh,ring,glow,enamel,label,bake,rod}=tools(ctx);
  kit.view({target:[0,2.38,0],elevation:13,distance:12,width:12.3});
  const roll=rng(seed),base=group(root,0,0,0,'四轴间歇传动台');
  stand(root,9.72,3.12,.92,0);
  box(base,0,2.62,-.72,9.28,3.44,.72,navy);
  box(base,0,2.62,-.338,8.95,3.08,.09,0x24465b);
  for(const side of sides){
   for(let j=0;j<8;j++)hub(base,side*4.56,1.19+j*.404,-.345,.063,.076,chrome,6);
   rod(base,[4.39*side,.92,1.2],[4.39*side,3.42,-.55],.083,steel)
  }
  for(let j=0;j<3;j++){
   const x=(j-1)*2.15;
   box(base,x,2.52,-.15,.215,2.64,.14,black);
   for(const h of [1.45,3.66])hub(base,x,h,0,.117,.31,gold,8)
  }
  const profile=new T.Shape();
  for(let i=0;i<16;i++)for(const [u,r] of [[0,.965],[.12,.965],[.25,1.135],[.52,1.135],[.65,.965]]){
   const a=(i+u)*tau/16;
   if(!i&&!u)profile.moveTo(r,0);else profile.lineTo(r*cos(a),r*sin(a))
  }
  profile.closePath();
  for(let i=-1;i<6;i++){
   const hole=new T.Path(),a=i*tau/6;
   hole.absarc(i<0?0:.662*cos(a),i<0?0:.662*sin(a),i<0?.21:.184,0,tau,true);profile.holes.push(hole)
  }
  const geom=new T.ExtrudeGeometry(profile,{depth:.245,bevelSegments:2,bevelSize:.019,bevelThickness:.018,curveSegments:12});
  const steelPaint=enamel(chrome),brass=enamel(0xf4aa30),green=glow(aqua),dim=glow(0x365875),light=glow(0xffca45);
  let focus=0,end='',turns=0;
  const saved=list(4,i=>-(i===0||i===3?1+roll(2):roll(3)));
  const angles=saved.map((v,i)=>v-(saved[i-1]||0)-(saved[i+1]||0)),history=[];
  const wheels=list(4,i=>{
   const x=(i-1.5)*2.15;
   hub(base,x,2.54,.01,.255,.8,steel);
   const rotor=group(root,x,2.54,.16,'传动轴'+(i+1));kit.pick(rotor,'gear'+i);
   mesh(rotor,geom,i%2?steelPaint:brass).rotation.z=((i%2)*.5-.385)*tau/16;
   hub(rotor,0,0,.29,.42,.15,i%2?teal:purple);
   ring(rotor,0,0,.373,.32,.033,white);
   hub(rotor,0,0,.423,.153,.125,steel,6);
   box(rotor,0,.498,.305,.146,.647,.103,red);
   const arrow=mesh(rotor,new T.ConeGeometry(.196,.31,3),enamel(red),0,.81,.32);arrow.rotation.y=pi/2;
   for(let j=0;j<6;j++)hub(rotor,.252*cos(j*pi/3),.252*sin(j*pi/3),.386,.044,.053,chrome,6);
   bake(rotor);
   const lamp=hub(root,x,3.89,.03,.112,.12,dim);
   label(base,'轴 '+(i+1),x,1.19,.162,.85,.35,navy,white);
   const selection=box(root,x,1.001,.27,1.78,.079,.111,light);
   rotor.rotation.z=-angles[i]*pi/2;
   return {rotor,lamp,selection}
  });
  label(base,'机械工程　/　离合联动',0,4.19,-.285,2.81,.225,navy,white);bake(base);
  function spin(i,d){
   for(let j=0;j<4;j++)if(Math.abs(i-j)<=1)angles[j]+=i===j?d:-d
  }
  const count=()=>angles.filter(v=>v%4===0).length;
  return {update(dt=0,input={}){
   let flash='';
   if(dt>0&&!end){
    const clicked=/^gear[0-3]$/.test(input.hit)?+input.hit[4]:-1;
    focus=clicked>=0?clicked:cycle(focus+(input.tapX||0),4);
    if(input.alt){
     if(history.length){const [i,d]=history.pop();spin(i,-d);focus=i;flash='已退回一步'}
     else flash='已在初始位置'
    }else if(clicked>=0||input.action||input.tapY){
     const d=input.tapY<0?-1:1;
     spin(focus,d);history.push([focus,d]);turns++;
     if(count()===4){end='win';flash='四轴对齐'}
    }
   }
   wheels.forEach(({rotor,lamp,selection},i)=>{
    if(dt>0)rotor.rotation.z+=(-angles[i]*pi/2-rotor.rotation.z)*(end?1:1-Math.exp(-18*dt));
    lamp.material=angles[i]%4===0?green:dim;selection.visible=i===focus
   });
   return report(count(),4,turns+' 次','选中 '+(focus+1)+' 号轴 · 相邻轴反转',
    '指针 '+angles.map(v=>'↑→↓←'[cycle(v,4)]).join(' ')+'　目标全部向上',count()===4,flash,end,
    count()*310-Math.min(600,turns*26),'四轴归位 · 共旋转 '+turns+' 次')
  }}
 }

 function bridge(ctx){
  const {kit,root,seed}=ctx,{group,stand,box,cyl,ball,rod,hub,glow,bake,label}=tools(ctx);
  kit.view({target:[0,2.36,0],distance:13,elevation:19,width:12.7});
  const roll=rng(seed),slots=[-3,-2,-1,1,2,3],spot=i=>slots[i]*1.19;
  const available=slots.slice(),weights=[2,3,4].map(v=>v+roll(2));
  const sample=weights.map(()=>available.splice(roll(available.length),1)[0]);
  let bias=-sum(weights.map((w,i)=>w*sample[i]));
  if(!bias){weights[2]++;bias=-sample[2]}
  const placed=[],moments=()=>[bias,...placed.map((i,j)=>slots[i]*weights[j])];
  const frame=group(root,0,0,0,'近春园莲桥试验槽');
  stand(root,10.13,4.72,.54,0);
  box(frame,0,.58,0,9.98,.075,4.56,blue);
  for(let i=0;i<13;i++){
   box(frame,-4.26+((i*23)%17)*.49,.626,.74+(i*7%12)*.117,.46,.015,.028,0x7ee6e1)
  }
  for(const s of sides){
   for(const z of [-1.39,1.39]){
    box(frame,s*4.70,2.73,z,.20,4.43,.20,steel);
    box(frame,s*4.70,.869,z,.54,.61,.54,navy);
    rod(frame,[s*4.70,3.76,z],[s*3.74,4.81,z],.082,amber)
   }
   box(frame,0,4.92,1.39*s,9.95,.27,.27,gold);
   rod(frame,[s*4.7,4.88,-1.46],[s*4.7,4.88,1.46],.098,navy);
   for(let i=0;i<5;i++){
    const x=s*(2.97+.235*i),z=1.51+.19*sin(i*6+s);
    cyl(frame,x,.65,z,.268,.254,.041,i%2?teal:0x448148,16);
    if(i===2)for(let j=0;j<7;j++){
     const petal=ball(frame,x+.104*cos(tau*j/7),.746,z+.104*sin(tau*j/7),.071,0xffadc3);
     petal.scale.y=.105
    }
   }
  }
  cyl(frame,0,.931,0,.559,.831,.61,chrome);
  for(const s of sides)rod(frame,[s*.426,1.17,0],[0,1.998,0],.169,navy);
  hub(frame,0,1.88,0,.24,2.14,amber);
  hub(frame,0,1.88,1.11,.173,.18,chrome,6);
  label(frame,'莲 桥　·　加载试验',0,4.92,1.543,2.49,.292,navy,white);
  bake(frame);
  const bridge=group(root,0,1.88,0,'桥面与桁架');
  const deck=group(bridge);
  box(deck,0,0,0,8.55,.22,2.02,white);
  for(const side of sides){
   const z=.942*side;
   for(const y of [-.45,.076])rod(deck,[-4.16,y,z],[4.16,y,z],.065,teal);
   for(let i=0;i<14;i++){
    const x=(i-7)*.594;
    rod(deck,[x,i%2?.076:-.45,z],[x+.594,i%2?-.45:.076,z],.041,teal);
    box(deck,x,.137,z,.31,.046,.106,i%2?black:gold)
   }
  }
  const logs=Math.sign(bias)*1.19;
  for(let i=0;i<3;i++)rod(deck,[logs-.447,.233+(i===2?.205:0),-.808+.228*(i%2)],[logs+.447,.233+(i===2?.205:0),-.808+.228*(i%2)],.124,i===2?0xb46534:0x8b4423);
  label(deck,'木料 '+Math.abs(bias),logs,.672,-.618,.953,.314,0x793c1d,white);
  bake(deck);
  const idle=glow(0x7f96af),chosen=glow(0xffc32b),loaded=glow(aqua);
  const bays=slots.map((s,i)=>{
   const bay=group(bridge,spot(i),.121,.29,'吊位'+s);kit.pick(bay,'bay'+i);
   const pad=box(bay,0,.04,0,1.048,.082,1.17,idle);
   label(bay,(s<0?'左':'右')+Math.abs(s),0,-.158,.749,.782,.35,navy,white);
   return pad
  });
  const cargo=weights.map((v,i)=>{
   const crate=group(bridge);
   box(crate,0,.352,0,.748,.684,.756,[red,blue,purple][i]);
   for(const s of sides){
    box(crate,s*.283,.354,0,.059,.731,.78,gold);
    box(crate,0,.34+s*.298,.379,.74,.068,.03,navy)
   }
   label(crate,v+' 吨',0,.347,.393,.479,.284,black,white);bake(crate);
   return crate
  });
  const trolley=group(root,0,0,.29,'桥式吊机');
  box(trolley,0,4.7,-.29,.95,.36,3.1,navy);
  const slings=group(trolley,0,4.61),hook=group(trolley,0,3.94);
  for(const s of sides){
   rod(slings,[s*.289,0,0],[s*.146,-.66,0],.029,steel);
   hub(trolley,s*.283,4.819,1.042,.147,.201,steel)
  }
  box(hook,0,0,0,.799,.142,.642,gold);
  for(let i=0;i<4;i++)box(hook,-.278+.174*i,.002,.33,.061,.129,.023,black).rotation.z=-.5;
  bake(trolley);bake(hook);bake(slings);
  let active=2,turns=0,end='',tilt=clamp(-bias*.021,-.129,.129),omega=0,drop=0,testing=0;
  let origin=trolley.position.x=spot(active);
  function select(dir){
   if(placed.length===3)return;
   do{active=cycle(active+dir,6)}while(placed.includes(active))
  }
  return {update(dt=0,input={}){
   let flash='';
   if(dt>0&&!end){
    if(testing){
     testing+=dt;
     if(testing>=.91){end='win';flash='桥面稳定 · 试载通过'}
    }else if(input.alt&&placed.length){
     active=placed.pop();flash='已吊回 '+weights[placed.length]+' 吨砝码';drop=0
    }else{
     if(input.tapX)select(input.tapX);
     const click=/^bay[0-5]$/.test(input.hit)?+input.hit[3]:-1;
     if(click>=0&&!placed.includes(click))active=click;
     if(placed.length===3){
      if(input.action||click>=0){
       if(sum(moments())===0){testing=.001;flash='两臂平衡 · 正在试载'}
       else flash='桥面仍有偏转 · 撤回再试'
      }
     }else if(input.action||click>=0&&!placed.includes(click)){
      origin=trolley.position.x;placed.push(active);turns++;drop=1;select(1)
     }
    }
    // A damped beam responds to torque. Substep to keep coarse touch
    // frames stable when a weight lands far from the fulcrum.
    drop=Math.max(0,drop-dt*1.41);
    const torque=moments();
    if(drop>.25)torque.pop();
    const target=clamp(-sum(torque)*.021,-.129,.129),steps=Math.ceil(dt*100);
    for(let k=0;k<steps;k++){
     omega+=(104*(target-tilt)-13*omega)*dt/steps;tilt+=omega*dt/steps
    }
    if(drop){
     const travel=clamp((1-drop)/.43,0,1);
     trolley.position.x=origin+(spot(placed.at(-1))-origin)*travel*travel*(3-2*travel)
    }else trolley.position.x+=(spot(active)-trolley.position.x)*(1-Math.exp(-16*dt))
   }
   const lowering=clamp((.57-drop)/.32,0,1),lift=clamp(drop/.25,0,1);
   const deckHeight=bridge.position.y+trolley.position.x*sin(tilt)+.212;
   const extension=(3.163-deckHeight)*lowering*lift;
   slings.scale.y=1+extension/.66;
   hook.position.y=3.94-extension;
   bridge.rotation.z=tilt;
   bays.forEach((pad,i)=>pad.material=placed.includes(i)?loaded:i===active?chosen:idle);
   cargo.forEach((crate,j)=>{
    const pending=j===placed.length,attached=drop>.25&&j===placed.length-1;
    crate.visible=j<placed.length||pending&&!drop;
    if(!crate.visible)return;
    if(pending||attached){
     const x=trolley.position.x,y=3.163-extension-bridge.position.y;
     crate.position.set(x*cos(tilt)+y*sin(tilt),y*cos(tilt)-x*sin(tilt),.29);
     crate.rotation.z=-tilt
    }else{
     crate.position.set(spot(placed[j]),.212,.29);
     crate.rotation.z=0
    }
   });
   const all=moments(),left=-sum(all.filter(v=>v<0)),right=sum(all.filter(v=>v>0));
   const full=placed.length===3,balanced=left===right;
   const hint='左矩 '+left+'　右矩 '+right+'　'+(balanced?'平衡':left>right?'右缺 '+(left-right):'左缺 '+(right-left));
   const detail=full?(balanced?'已放齐 · 按试载验收':'按撤回，换一个吊位'):'砝码队列 '+weights.slice(placed.length).join('、')+' 吨　选中'+(active<3?'左':'右')+Math.abs(slots[active]);
   const hud=report(end?4:placed.length,4,'吊装 '+turns+' 次',hint,detail,full&&balanced,flash,end,
    (end?1300:placed.length*190)-Math.min(675,turns*48),'左右力矩均为 '+left+' · 吊装 '+turns+' 次');
   hud.primary=full?'试载':'放下';return hud
  }}
 }

 function grid(ctx){
  const {T,kit,root,seed}=ctx,{group,stand,hub,box,cyl,mesh,glow,label,ring,bake,rod,tube}=tools(ctx);
  const roll=rng(seed);
  kit.view({target:[0,1.96,.13],distance:12.4,elevation:23,width:13.2});
  const fixed=group(root,0,0,0,'西主楼微电网沙盘');
  stand(root,9.86,5.01,.855,0,indigo);
  box(fixed,0,.885,0,9.44,.094,4.68,teal);
  const lit=glow(0xffd969),idle=glow(0x405674),mint=glow(aqua);
  const rotors=sides.map((s,i)=>{
   const x=s*3.64,h=i?3.58:3.92,z=i?-1.43:-.89;
   cyl(fixed,x,.981,z,.415,.455,.182,steel);
   cyl(fixed,x,(h+1)/2,z,.079,.17,h-1,white);
   hub(fixed,x,h,z,.177,.557,teal);
   const r=group(root,x,h,z+.32,'微型风机');
   hub(r,0,0,.057,.183,.34,white);hub(r,0,0,.246,.105,.097,gold);
   for(let j=0;j<3;j++){
    const blade=group(r);blade.rotation.z=j*tau/3;
    const profile=new T.Shape();
    profile.moveTo(-.07,.068);profile.lineTo(-.153,.326);profile.quadraticCurveTo(-.077,.966,.117,1.261);
    profile.lineTo(.191,1.256);profile.lineTo(.074,.24);profile.lineTo(.07,.068);profile.closePath();
    mesh(blade,new T.ExtrudeGeometry(profile,{bevelEnabled:false,depth:.051}),new T.MeshPhongMaterial({color:white}));
    box(blade,.121,1.143,.027,.129,.077,.065,red);
    bake(blade)
   }
   bake(r);return r
  });
  // Electricity meter and transparent calibration arc.
  hub(fixed,0,2.312,-1.05,2.024,.36,steel,72);
  hub(fixed,0,2.312,-.829,1.924,.146,black,72);
  ring(fixed,0,2.312,-.729,1.842,.045,chrome);
  const angle=v=>(v/12-.5)*2.82;
  for(let i=0;i<=24;i++){
   const a=angle(i/2);
   box(fixed,1.638*sin(a),2.312+1.638*cos(a),-.701,.022,i%2?.097:.187,.046,white).rotation.z=-a;
   if(i%4===0)label(fixed,String(i/2),1.349*sin(a),2.312+1.349*cos(a),-.656,.29,.262,black,white)
  }
  label(fixed,'并 网 功 率',0,1.987,-.659,1.547,.31,black,white);
  const needle=group(root,0,2.312,-.561,'实时出力'),target=group(root,0,2.312,-.613,'需求标线');
  box(needle,0,.752,.026,.065,1.59,.063,lit);
  hub(needle,0,0,.085,.156,.132,gold);
  mesh(target,new T.RingGeometry(1.488,1.795,16,1,pi/2-.108,.216),mint);
  for(const s of sides){
   const panel=group(root,3.441*s,1.375,1.329,'光伏板');
   panel.rotation.x=-.931;
   box(panel,0,0,0,2.106,1.416,.112,chrome);
   for(let x=0;x<5;x++)for(let y=0;y<3;y++)
    box(panel,(x-2)*.396,(y-1)*.444,.065,.378,.423,.032,(x+y)%2?0x203677:0x3458a3);
   bake(panel);
   for(const k of sides)rod(fixed,[3.441*s+.692*k,.92,1.247],[3.441*s+.692*k,1.56,1.060],.057,steel);
   tube(fixed,[[3.39*s,.991,.43],[2.503*s,1.032,.244],[1.838*s,1.081,.522],[1.308*s,1.092,1.328]],.052,gold)
  }
  const towers=list(4,i=>{
   const x=(i-1.5)*.955,h=[.661,.825,.997,.765][i];
   box(fixed,x,.949+h*.5,.601,.767,h,.737,white);
   box(fixed,x,.973+h,.601,.85,.091,.82,steel);
   const lamp=group(root,x,1.253,.985,'楼宇供电 '+i);
   for(let j=0;j<3;j++)box(lamp,(j-1)*.208,0,0,.143,.341,.047,idle);
   return lamp
  });
  bake(fixed);
  const consoleBox=group(root,0,1.064,2.03);
  box(consoleBox,0,0,0,4.26,.297,.868,navy);
  const panel=group(consoleBox,0,.154,0);panel.rotation.x=-pi/2;
  box(panel,0,0,.021,1.99,.095,.039,steel);
  const slider=box(panel,0,0,.145,.224,.311,.207,gold);
  for(let i=0;i<=6;i++){
   const stop=group(panel,(i-3)*.316,0,0,'风机档位 '+i);
   kit.pick(stop,'wind'+i);
   box(stop,0,0,.008,.302,.681,.015,navy);
   label(stop,i,0,.223,.023,.212,.214,navy,white)
  }
  const battery=group(panel,-1.555,0,.029);
  kit.pick(battery,'battery');
  hub(battery,0,0,0,.35,.124,steel);
  const lamp=hub(battery,0,0,.092,.286,.119,idle);
  label(battery,'储能',0,0,.154,.411,.249,'transparent',white);
  const dial=group(panel,1.572,0,.029);
  kit.pick(dial,'fine');hub(dial,0,0,.042,.352,.22,teal);
  label(dial,'微调',0,0,.154,.442,.251,'transparent',white);
  // A high-load stop requires storage. A low-load stop requires disconnection.
  const profiles=list(4,i=>({sun:1+roll(3),residual:(i%2?7:1)+roll(3)}));
  let wind=3.5,command=3.5,storage=false,fine=false,stable=0,elapsed=0,level=0,end='';
  const net=()=>wind+(storage?3:0);
  return {update(dt=0,input={}){
   let flash='';
   if(dt>0&&!end){
    elapsed+=dt;
    if(input.alt||input.hit==='fine'){fine=!fine;flash=fine?'微调模式':'快速模式'}
    if(input.action||input.hit==='battery'){storage=!storage;flash=storage?'储能接入 · 出力加三':'储能已断开'}
    command=/^wind[0-6]$/.test(input.hit)?+input.hit[4]:clamp(command+(input.x||0)*dt*(fine?.68:2.45)+(input.tapY||0)*.25,0,6);
    wind+=(command-wind)*(1-Math.exp(-dt*9));
    for(const rotor of rotors)rotor.rotation.z-=dt*(.147+wind*.826);
    const diff=Math.abs(net()-profiles[level].residual);
    stable=diff<.461?stable+dt:0;
    if(stable>=1.6){
     level++;stable=0;flash='供电稳定 · 第 '+level+' 座楼已点亮';if(level===4)end='win'
    }
   }
   const {sun,residual}=profiles[Math.min(level,3)],supply=net()+sun,demand=residual+sun;
   needle.rotation.z=-angle(supply);target.rotation.z=-angle(demand);
   towers.forEach((tower,i)=>tower.children.forEach(o=>o.material=i<level?lit:idle));
   slider.position.x=command*.316-.948;lamp.material=storage?mint:idle;
   const ready=Math.abs(net()-residual)<.461;
   const hint=ready?'保持稳定 '+Math.floor(stable/1.6*100)+'%':residual>6&&!storage?'先按储能，接入电池':residual<3&&storage?'先按储能，断开电池':net()<residual?'出力偏低 · 向右调':'出力偏高 · 向左调';
   const detail='光伏 '+sun+'　风机 '+wind.toFixed(1)+'　储能 '+(storage?3:0)+'　'+(fine?'微调':'快速');
   const hud=report(level,4,supply.toFixed(1)+'/'+demand,hint,detail,ready,flash,end,
    level*375-Math.min(1100,elapsed*7),'点亮 '+level+' 座楼 · 用时 '+elapsed.toFixed(1)+' 秒');
   hud.alternate=fine?'快速':'微调';return hud
  }}
 }

 // The open western arm of the Jinchunyuan pond. All samples and both
 // tracking-camera positions remain clear of the arched bridge and reed beds.
 function pond(ctx){
  const {root,eye,T,seed}=ctx,{group,box,cyl,hub,rod,mesh,glow,ring,ball,label,bake,tube,enamel}=tools(ctx);
  const water=-.92,cx=-612,cz=402,roll=rng(seed);
  const boat=group(root,cx,water,cz,'荷塘 · 双体采样艇');
  const frame=group(boat),mint=glow(0x3cffe5),sun=glow(0xffdd47),foam=glow(0xf9ffed);
  const paint=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x495362,shininess:65});
  // Faceted planing hull with a fine raised bow and a submerged keel.
  const rows=[[-1.56,.322,.014,.032],[-1.22,.18,.18,.227],[-.74,.121,.241,.279],
   [.31,.105,.275,.284],[1.081,.114,.252,.272],[1.26,.129,.211,.214],[1.264,.139,.01,.014]];
  const pos=[],col=[],idx=[],edges=16;
  for(const [z,h,w,d] of rows)for(let j=0;j<edges;j++){
   const a=tau*j/edges,k=pos.length/3,next=j===edges-1?k+1-edges:k+1;
   const tint=new T.Color(cos(a)>.35?gold:cos(a)>0?white:cos(a)>-.41?red:navy);
   pos.push(w*sin(a),h+d*cos(a),z);col.push(tint.r,tint.g,tint.b);
   if(k>=edges)idx.push(k-edges,k,next,next,next-edges,k-edges)
  }
  const hull=new T.BufferGeometry();
  hull.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  hull.setAttribute('color',new T.Float32BufferAttribute(col,3));
  hull.setIndex(idx);hull.computeVertexNormals();
  for(const s of sides){
   mesh(boat,hull,paint,s*.571,0,0);
   for(const z of [-.78,.621])rod(frame,[s*.142,.474,z],[s*.592,.328,z],.079,steel);
   tube(frame,[[s*.578,.37,-.84],[s*.578,.52,-.66],[s*.578,.50,.73],[s*.578,.36,.87]],.027,chrome);
   hub(frame,s*.573,.114,1.281,.151,.179,navy);
   hub(frame,s*.573,.114,1.382,.096,.028,mint);
   ball(frame,s*.58,.472,-.702,.069,s<0?glow(red):mint)
  }
  box(frame,0,.406,0,1.27,.157,1.731,white);
  box(frame,0,.531,.438,.983,.143,.759,purple);
  for(let i=0;i<4;i++)for(const s of sides)
   box(frame,.229*s,.614,.182+i*.172,.427,.029,.153,0x183c74);
  cyl(frame,0,.629,-.268,.284,.376,.342,gold);
  cyl(frame,0,.821,-.268,.292,.284,.105,navy);
  cyl(frame,0,.88,-.268,.278,.287,.042,white);
  rod(frame,[0,.83,-.268],[0,1.245,-.268],.032,steel);
  const sensor=group(boat,0,1.245,-.268,'测深雷达');
  box(sensor,0,0,0,.417,.089,.112,white);
  ball(sensor,.211,0,0,.063,mint);
  label(frame,'水利 10',0,.481,.886,.619,.173,navy,white);
  bake(frame);
  const heading=group(root,0,water+.106,0,'水上航向标');
  for(const s of sides)rod(heading,[s*.398,0,.358],[0,0,-.167],.066,sun);
  const trail=list(5,i=>cyl(heading,0,-.044,-1.3*(i+1),.079,.079,.016,sun,9));
  // Small banks of lotus outside the swept envelope of the launch. The
  // petals and inclined leaves are instanced from a single baked cluster.
  const lotus=group(root,0,0,0,'荷叶与花苞');
  for(let i=0;i<7;i++){
   const a=i*2.4,r=.21+.039*i;
   const leaf=cyl(lotus,r*sin(a),.027+i*.005,r*cos(a),.335,.287,.034,i%2?0x689749:0x387656,15);
   leaf.rotation.x=.062*sin(a);leaf.rotation.z=.065*cos(a)
  }
  cyl(lotus,0,.192,0,.013,.018,.373,teal,6);
  const petalShape=new T.SphereGeometry(1,7,4),blush=[enamel(0xffdfcd),enamel(0xff9bb6)];
  for(let i=0;i<12;i++){
   const a=i*tau/12;
   const petal=mesh(lotus,petalShape,blush[i%2],.078*sin(a),.342,.078*cos(a));
   petal.scale.set(.052,.122,.052);petal.rotation.set(i%2?.52:.998,a,0,'YXZ')
  }
  mesh(lotus,petalShape,enamel(gold),0,.398,0).scale.setScalar(.051);bake(lotus);
  for(let i=0;i<14;i++){
   const side=i%2?1:-1,clump=i?lotus.clone():lotus;
   if(i)root.add(clump);
   clump.position.set(cx+side*(12.13+.18*sin(i)),water,cz-10+Math.floor(i/2)*3.51+.29*cos(i));
   clump.rotation.y=i*2.4
  }
  const wake=list(9,()=>{
   const bit=ring(root,0,water+.021,0,1,.019,new T.MeshBasicMaterial({color:0xb3f4ee,transparent:true,depthWrite:false}));
   bit.rotation.x=-pi/2;bit.renderOrder=6;bit.visible=false;
   return {bit,age:1}
  });
  const waypoints=[[-7.5,-6.6],[roll(41)*.1-2,-8.41],[7.1,-2.6],[5.1,8.4],[-6.7,8.25]];
  const first=1,stride=roll(2)?2:3;
  const buoys=list(5,i=>{
   const [u,v]=waypoints[(first+i*stride)%5];
   const base=group(root,cx+u+roll(13)*.1-.6,water,cz+v+roll(13)*.1-.6,'水样浮标 '+(i+1));
   const body=group(base);
   cyl(body,0,.079,0,.341,.409,.321,red);
   cyl(body,0,.281,0,.206,.319,.188,white);
   cyl(body,0,.394,0,.18,.18,.068,navy);
   cyl(body,0,.868,0,.041,.041,1.09,chrome);
   const hoop=ring(body,0,.143,0,.409,.11,red);hoop.rotation.x=-pi/2;
   bake(body);
   const lamp=ball(base,0,1.485,0,.153,sun);
   const flag=label(base,'0'+(i+1),.333,1.048,0,.622,.461,navy,white);
   const halo=ring(base,0,.029,0,2.26,.045,sun);halo.rotation.x=-pi/2;
   const crystal=mesh(base,new T.OctahedronGeometry(.33),sun,0,2.059,0);
   return {base,lamp,flag,halo,crystal}
  });
  // Keep moving props out of the cached water-reflection pass.
  eye.layers.enable(4);root.traverse(o=>o.layers.set(4));
  let x=cx,z=cz,vx=0,vz=0,theta=0,t=0,count=0,end='',wide=false,nextWake=0,foamIndex=0;
  const target=()=>buoys[Math.min(4,count)].base.position;
  const bearing=()=>Math.atan2(target().x-x,z-target().z);
  const distance=()=>Math.hypot(target().x-x,target().z-z);
  theta=bearing();
  return {update(dt=0,input={}){
   let flash='';
   if(dt>0&&!end){
    t+=dt;
    if(input.alt)wide=!wide;
    const xx=input.x||0,zz=-(input.y||0),force=Math.hypot(xx,zz),cruise=5.85/Math.max(1,force);
    const response=1-Math.exp(-dt*(force?5.7:9.5));
    vx+=(xx*cruise-vx)*response;vz+=(zz*cruise-vz)*response;
    if(force){
     const delta=Math.atan2(xx,-zz)-theta;
     theta+=Math.atan2(sin(delta),cos(delta))*(1-Math.exp(-dt*8))
    }
    x=clamp(x+vx*dt,cx-9.15,cx+9.15);z=clamp(z+vz*dt,cz-11.73,cz+10.71);
    // The bow stops just inside the sampling circle. Cancel the inward
    // velocity only, so holding a direction can still slide along the rim.
    const range=distance();
    if(range<2.06){
     const nx=(x-target().x)/range,nz=(z-target().z)/range;
     x=target().x+nx*2.06;z=target().z+nz*2.06;
     const inward=Math.min(0,vx*nx+vz*nz);vx-=nx*inward;vz-=nz*inward
    }
    const speed=Math.hypot(vx,vz);
    if(speed>1&&t>=nextWake){
     const w=wake[foamIndex++%wake.length];w.age=0;
     w.bit.position.set(x-1.086*sin(theta),water+.024,z+1.086*cos(theta));nextWake=t+.113
    }
    for(const w of wake){
     w.age+=dt;w.bit.visible=w.age<1;
     if(w.bit.visible){
      w.bit.scale.setScalar(.237+w.age*1.327);w.bit.material.opacity=.59*(1-w.age)
     }
    }
    if(input.action){
     if(distance()<=2.26){
      count++;flash='水样封存 · '+count+' / 5';vx*=.18;vz*=.18;
      if(count===5)end='win'
     }else flash='进入金色浮标圈再采样'
    }
    if(t>=75&&!end)end='fail'
   }
   boat.position.set(x,water+.034*sin(t*3.72),z);
   boat.rotation.set(.037*sin(t*2.9),-theta,.027*sin(t*3.02),'YXZ');
   sensor.rotation.y=t*3.2;
   const angle=bearing(),d=distance(),ready=d<=2.26;
   heading.visible=!ready;heading.position.set(x+2.014*sin(angle),water+.11,z-2.014*cos(angle));
   heading.rotation.y=-angle;
   trail.forEach((bit,i)=>bit.visible=d>4.65+(i+1)*1.3);
   buoys.forEach(({base,lamp,flag,halo,crystal},i)=>{
    const clearance=Math.hypot(base.position.x-x,base.position.z-z);
    base.position.y=water+.03*sin(t*2.681+i)-(i===count?0:1.78*clamp((2.85-clearance)/1.12,0,1));
    const active=i===count;
    halo.visible=crystal.visible=active;
    lamp.material=i<count?mint:active?sun:foam;
    halo.material=ready?mint:sun;
    halo.position.y=water+.048-base.position.y;
    flag.visible=i>=count;
    crystal.rotation.y=t*1.66;crystal.position.y=2.09+.143*sin(3*t)
   });
   const portrait=eye.aspect<1;
   if(wide){
    eye.position.set(cx,portrait?43:31,cz+5.1);eye.lookAt(cx,water,cz);
    eye.fov=portrait?77:58
   }else{
    const ax=clamp((target().x-x)*.22,-1.54,1.54),az=clamp((target().z-z)*.27,-2.19,1.24);
    eye.position.set(x+ax*.36,water+(portrait?7.85:6.48),z+(portrait?6.87:5.71));
    eye.lookAt(x+ax,water+.24,z+az);eye.fov=portrait?73:57
   }
   eye.updateProjectionMatrix();
   const dir=['前','右前','右','右后','后','左后','左','左前'][cycle(Math.round(angle*4/pi),8)];
   const hint=ready?'进入采样圈 · 按采样':'金标在'+dir+'方 '+d.toFixed(1)+' 米';
   const hud=report(count,5,Math.max(0,Math.ceil(75-t))+' 秒',hint,'跟随金色箭头，进入金圈采集水样',
    ready,flash,end,count*205+Math.max(0,75-t)*Number(end==='win')*7,'采得 '+count+' 份水样 · 用时 '+t.toFixed(1)+' 秒');
   hud.arrow=angle;hud.alternate=wide?'跟随':'俯视';return hud
  }}
 }

 return {
  6:{title:'罗姆合波',site:'罗姆电子工程馆',objective:'重合两条波形，锁定三路信号',
   help:'金线是目标，青线是你的信号。左右调频率，上下调峰高，移相每次转九十度。也能点旋钮。三盏指示灯全绿后锁定。',
   primary:'移相',alternate:'锁定',unit:'路',start:'调波',keys:'A D 频率　W S 峰高　空格 移相　F 锁定',create:radio},
  8:{title:'齿轮归位',site:'机械工程馆',objective:'让四个齿轮的红指针全部朝上',
   help:'左右选轴，上下顺转或逆转九十度。紧邻的轴会反转一步。点齿轮也可顺转，走错可撤回。绿灯表示归位。',
   primary:'顺转',alternate:'撤回',unit:'轴',start:'开机',keys:'A D 选轴　W S 旋转　空格 顺转　F 撤回',create:gears},
  9:{title:'莲桥配重',site:'新土木馆',objective:'放好三块砝码，平衡后完成试载',
   help:'木料已固定。左右选吊位再放下，也能点桥面空位。每块砝码增加的力矩等于重量乘吊位数字。左右力矩相等后按试载。',
   primary:'放下',alternate:'撤回',unit:'步',start:'吊装',keys:'A D 选位　空格 放下或试载　F 撤回',create:bridge},
  10:{title:'荷塘接力',site:'近春园荷塘',outdoor:true,objective:'七十五秒内采集五份水样',
   help:'方向键驾驶双体艇，松开减速。跟着金箭头进入发亮的浮标圈，按采样封存水样。切到俯视能看清全部浮标。',
   primary:'采样',alternate:'俯视',unit:'份',start:'下水',keys:'W A S D 驾驶　空格 采样　F 切换视角',create:pond},
  17:{title:'西主楼微网',site:'西主楼',objective:'稳住四段供电，点亮四座楼',
   help:'左右调风机，上下微调，也能点滑杆刻度。储能接入增加三格，再按断开。金针在青色区内保持一点六秒。右上角显示出力和需求。',
   primary:'储能',alternate:'微调',unit:'楼',start:'并网',keys:'A D 调风　W S 微调　空格 储能　F 切换调速',create:grid}
 }
})();
if(typeof module!=='undefined'&&module.exports)module.exports=EngineeringGames;
