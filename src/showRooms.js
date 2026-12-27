'use strict';
// Two theatre games in the walkable campus interiors. All cues are visual.
const ShowRooms=(()=>{
 const {sin,cos,PI,abs}=Math;
 const plum=0x2c172d,wood=0x693023,gilt=0xc18d49,ink=0x171932,red=0x951d38;
 const gold=0xffce63,cyan=0x45eaf6,rose=0xff70b1,ivory=0xfff2c8;
 const group=(T,parent,x=0,y=0,z=0)=>{
  const o=new T.Group();parent.add(o);o.position.set(x,y,z);return o
 };
 function theatre({T,root,kit,site},concert){
  const {label,box,barrier}=kit;
  const decor=group(T,root),seatX=[-4.75,-1.87,1.87,4.75];
  decor.name=concert?'管风琴与红绒坐席':'金框镜台与追光桥';
  const lit=color=>new T.MeshBasicMaterial({color});
  // Batch the inlaid stage, stepped seating, balcony and all theatre lamps.
  const trans=new T.Object3D(),bins=[[],[],[],[]];
  function part(x,y,z,w,h,d,color,kind=0,rz=0,rx=0){
   trans.position.set(x,y,z);trans.scale.set(w,h,d);
   trans.rotation.set(rx,0,rz);trans.updateMatrix();
   bins[kind].push([trans.matrix.clone(),new T.Color(color)])
  }
  function flush(){
   for(const [i,items] of bins.entries()){
    if(!items.length)continue;
    const m=i%2?lit(0xffffff):new T.MeshPhongMaterial({specular:i===2?0x896f4a:0x1a1016,shininess:34});
    const geo=i===2?new T.CylinderGeometry(.5,.5,1,16):i===3?new T.SphereGeometry(.5,8,6):new T.BoxGeometry();
    const b=new T.InstancedMesh(geo,m,items.length);
    items.forEach(([mat,col],j)=>{b.setMatrixAt(j,mat);b.setColorAt(j,col)});
    b.receiveShadow=!i;decor.add(b)
   }
  }
  barrier(-7.9,7.9,-6.5,.69);
  // Proscenium and velvet runners hide the standard teaching-room backdrop.
  part(0,4.65,-5.97,17.6,9.3,.55,ink);
  part(0,.39,-2.72,16.1,.78,6.17,wood);
  part(0,.813,-2.72,16.14,.072,6.19,0x49242b);
  for(let i=-23;i<=23;i++)part(i*.34,.857,-2.72,.333,.041,6.18,concert?[0xa25f3e,0x995a3c,0xa96541][(i+24)%3]:[0x402039,0x48223b,0x462037][(i+24)%3]);
  for(let i=0;i<6;i++)part(0,.31+i*.09,.389,16.1,.026,.041,i%2?plum:gilt);
  for(let j=-14;j<=14;j++){
   const x=j*.532;
   part(x,.894,.168,.23,.118,.217,plum);
   part(x,.967,.159,.121,.119,.128,j%3?ivory:gold,3)
  }
  for(const side of [-1,1]){
   part(side*7.45,4.43,-1.76,1.49,8.79,1.38,plum);
   for(let i=0;i<8;i++)part(side*(6.88+.155*i),4.05,-1.01,.122,7.87,.16,i%2?gilt:wood,2);
   for(const y of [1.22,1.59,6.44,6.55,7.03]){
    part(side*7.45,y,-1.55,1.71,.105,1.57,gilt);
    part(side*7.45,y+.099,-1.55,1.65,.059,1.56,ivory,1)
   }
   for(let i=0;i<8;i++)part(side*7.45,1.91+i*.568,-.796,.141,.141,.124,gold,3);
   // Side galleries, box fronts and a glowing aisle at either wall.
   part(side*8.365,4.7,1.28,.19,9.4,14,wood);
   for(const y of [3.55,6.92]){
    part(side*8.01,y,3.46,1.02,.32,9.01,plum);
    part(side*7.54,y+.486,3.43,.079,.721,8.89,red);
    part(side*7.5,y+.894,3.43,.118,.109,8.97,gilt);
    for(let i=0;i<10;i++)part(side*7.47,y+.414,9-i, .078,.722,.062,gilt)
   }
   for(let i=0;i<9;i++)part(side*6.68,.042,i*.8+.7,.13,.04,.224,gold,1);
   // A drawn-back curtain with a curved, cinched waist and fluted fabric.
   const curtain=new T.PlaneGeometry(1,1,60,30),p=curtain.attributes.position;
   for(let i=0;i<p.count;i++){
    const t=p.getY(i)+.5,u=p.getX(i)+.5,waist=Math.exp(-((t-.41)**2)*19);
    const edge=4.4+.52*sin(t*PI)+.68*waist;
    p.setXYZ(i,side*(edge+u*(7.12-edge)),.879+7*t,-1.92+.183*sin(42*u+.8*t)*(.94-.42*waist))
   }
   curtain.computeVertexNormals();
   const drape=new T.Mesh(curtain,new T.MeshPhongMaterial({color:0x921932,side:T.DoubleSide,shininess:12,specular:0x833545}));
   decor.add(drape);
   part(side*6.38,3.78,-1.665,1.75,.18,.29,gilt,0,side*.13);
   part(side*5.63,3.465,-1.523,.157,.56,.158,gold,2);
   part(side*5.63,3.743,-1.52,.202,.206,.202,gold,3)
  }
  part(0,7.7,-1.77,16.1,1.8,1.2,plum);
  for(const y of [6.94,7.12,7.93])part(0,y,-1.1,16.22,.081,.15,gilt);
  for(let i=-50;i<=50;i++){
   const h=.84+.372*cos(i*.19635);
   part(i*.137,7.11-h/2,-1.73,.194,h,.24,[red,0xbc2646,0x771129][(i+51)%3],2);
   part(i*.137,7.1-h,-1.73,.155,.054,.195,gold,2)
  }
  const plaque=label(decor,site||(concert?'音乐厅':'大礼堂'),0,5.53,-4.76,5.85,.906,'#29152b','#ffe3a3');
  plaque.name='演出场地';
  for(const y of [5.03,6.04])part(0,y,-4.795,6.13,.039,.07,gold,1);
  if(concert){
   // Graduated organ pipes and warm wooden acoustic panels.
   for(let j=-21;j<=21;j++){
    const x=j*.227,h=1.7+.156*abs(j)+.68*cos(j*.394);
    part(x,.93+h*.5,-5.06,.2,h,.2,0xdaa65d,2);
    part(x,h+.89,-5.06,.224,.051,.224,0x825332,2);
    part(x,1.55+.13*cos(j*.58),-4.957,.118,.161,.063,plum)
   }
   for(let j=-6;j<=6;j++)part(j*.657,1.291,-4.871,.65,.71,.143,wood)
  }else{
   for(let i=0;i<79;i++){
    const x=5*sin(i*5.53),y=1.3+3.46*((i*31%79)/79);
    const r=i%7?.041:.114;
    part(x,y,-5.54,r,r*1.35,r,i%4?ivory:gold,3)
   }
   for(let i=-3;i<=3;i++){
    const h=1.4+.6*cos(.89*i);
    part(i*1.38,1+h*.5,-5.58,1.31,h,.088,0x3a2856);
    part(i*1.38,1+h,-5.49,1.34,.04,.13,gilt)
   }
  }
  const rows=concert?4:5;
  seatX.forEach(x=>{
   barrier(x-1.33,x+1.33,1.65,2.32+rows*.819);
   for(let j=0;j<rows;j++){
    const z=2.13+j*.823,h=.114+j*.119;
    part(x,h*.5,z,2.53,h,.832,0x3d2033);
    for(let k=-1;k<=1;k++){
     const cx=x+k*.795;
     part(cx,h+.23,z,.52,.36,.421,wood);
     part(cx,h+.426,z-.09,.674,.172,.575,red);
     part(cx,h+.67,z+.208,.677,.798,.152,j%2?0x891d39:0x72182f,0,0,.107);
     part(cx,h+.898,z+.35,.191,.075,.025,gilt);
     for(const s of [-1,1])part(cx+.355*s,h+.543,z-.034,.073,.109,.59,wood)
    }
   }
  });
  flush();
  function performer(id,level){
   // Shared animated creatures retain their buffers until createOuting removes them.
   const actor=createFamiliar(T,id,level,false);
   actor.userData.keep=true;actor.name='巡演精灵';root.add(actor);
   return actor
  }
  // Truncated cones and pools are attached to the same physical aim point.
  const axis=new T.Vector3(0,1,0);
  function lamp(x,y,z,col){
   const lamp=group(T,root,x,y,z);
   const shaft=new T.MeshBasicMaterial({color:col,transparent:true,opacity:.138,
    depthWrite:false,blending:T.AdditiveBlending,side:T.FrontSide});
   const beam=new T.Mesh(new T.CylinderGeometry(.186,1.203,1,32,1,true),shaft);root.add(beam);
   const lens=lit(col);
   kit.cyl(lamp,0,0,0,.25,.25,.49,ink);
   kit.cyl(lamp,0,-.25,0,.26,.26,.062,gilt);
   kit.cyl(lamp,0,-.29,0,.207,.207,.044,lens);
   const pool=new T.Mesh(new T.CircleGeometry(1.22,48),new T.MeshBasicMaterial({color:col,
    transparent:true,opacity:.48,depthWrite:false,blending:T.AdditiveBlending}));
   pool.rotation.x=-PI/2;root.add(pool);
   const v=new T.Vector3();
   return (X,Z,color=col,level=.13)=>{
    pool.position.set(X,.889,Z);pool.material.color.setHex(color);pool.material.opacity=level*2.3;
    lens.color.setHex(color);shaft.color.setHex(color);shaft.opacity=level;
    beam.position.copy(lamp.position).lerp(pool.position,.5);v.copy(lamp.position).sub(pool.position);
    beam.scale.y=v.length();beam.quaternion.setFromUnitVectors(axis,v.normalize());
    lamp.quaternion.copy(beam.quaternion)
   }
  }
  return {seatX,lit,performer,lamp}
 }
 function stage(ctx){
  const {T,root,kit,seed=1}=ctx;
  const {lit,performer,lamp}=theatre(ctx,false);
  const {label,ring,pick,box}=kit;
  kit.view({target:[0,2.64,-1.6],width:16.4,distance:17.8,elevation:14});
  const names=['星金','湖蓝','桃红'],colors=[gold,cyan,rose];
  const spot=lamp(0,6.51,-.57,gold),lights=colors.map(lit);
  const actor=performer(7,2);
  const line=ring(root,0,.919,-2.21,.772,.035,lights[0]);line.rotation.x=-PI/2;
  const mark=ring(root,0,.907,-2.21,1.24,.044,lights[0]);mark.rotation.x=-PI/2;
  for(const s of [-1,1])lamp(s*5.11,5.85,-2.23,s>0?rose:cyan)(s*3.78,-4.06,undefined,.071);
  const keys=colors.map((col,i)=>{
   const p=group(T,root,(i-1)*2.37,.844,.812);
   box(p,0,0,0,2.16,.95,.239,ink);
   box(p,0,.26,.122,2,.181,.081,lights[i]);
   label(p,names[i],0,-.076,.149,1.79,.499,'#231a36','#fff0c6');
   pick(p,'color'+i);return p
  });
  const pointer=kit.cyl(root,0,1.61,.78,.16,0,.312,lights[0],5);
  const arrow=group(T,root,0,1.044,-2.21);
  for(const s of [-1,1])box(arrow,.325*s,0,0,.754,.094,.095,lights[0]).rotation.z=s*.53;
  const glow=new T.SpotLight(gold,33,13,.241,.54,1.3);
  glow.position.set(0,6.27,-.57);glow.target=group(T,root);root.add(glow);
  // Select the current performer in 3D to bring the lamp directly above it.
  pick(actor,'track');
  let round=0,elapsed=0,mistakes=0,delay=0,score=0,done=false;
  let x=0,shade=0,theta=seed%15*.39,phase=3.51*sin(theta),locked=false,goal=seed%2+1;
  function update(dt,input={}){
   let flash='';
   if(dt&&!done){
    elapsed+=dt;
    if(delay){
     delay=Math.max(0,delay-dt);
     if(!delay){
      done=round===5;
      goal=(goal+1+(seed+round)%2)%3
     }
    }else{
     theta+=dt*(.59+.09*round);
     phase=3.51*sin(theta);
     if(input.hit==='track')x=phase;
     else if(input.x||input.tapX)x=T.MathUtils.clamp(x+(input.x?input.x*dt*5.32:input.tapX*.388),-3.98,3.98);
     if(/^color[0-2]$/.test(input.hit))shade=Number(input.hit[5]);
     else shade=(shade+(input.tapY||Number(!!input.alt))+3)%3;
     locked=abs(x-phase)<.96&&goal===shade;
     if(input.action){
      if(locked){
       round++;delay=.831;
       score+=200+Math.round((1-abs(x-phase)/.96)*100);
       flash='追光成功 · '+round+' / 5'
      }else{
       mistakes++;flash=goal===shade?'让光圈跟上演员':'切换到目标灯色'
      }
     }
    }
   }
   actor.position.set(phase,.9+abs(sin(elapsed*4))*.12+(delay?.63*sin(delay/.831*PI):0),-2.21);
   actor.rotation.y=.47*cos(theta);
   actor.userData.animate(elapsed*1.7,{fire:delay?.29:0});
   line.material=lights[goal];line.position.x=phase;
   arrow.position.set(phase,3.34+.077*sin(elapsed*4),-2.21);
   arrow.children.forEach(m=>m.material=lights[goal]);
   mark.position.x=x;mark.material=lights[shade];
   glow.color.setHex(colors[shade]);glow.target.position.set(x,.87,-2.21);
   spot(x,-2.21,colors[shade],delay?.321:.137);
   pointer.position.x=keys[shade].position.x;pointer.material=lights[shade];
   const aligned=abs(x-phase)<.96;
   const guide=shade!==goal?'切换灯色':aligned?'按空格锁定':phase<x?'灯向左移':'灯向右移';
   return {count:round,total:5,ready:aligned&&shade===goal&&!delay,flash,
    metric:'失误 '+mistakes,score:Math.max(round*100,score-mistakes*35),
    hint:delay?'亮相成功':'目标 '+names[goal]+' · 当前 '+names[shade],
    detail:delay?'舞台谢幕 · '+round+' / 5':guide+' · 点精灵可对准',
    finish:done?'win':'',summary:'完成五次追光 · 失误 '+mistakes+' 次'}
  }
  return {update}
 }
 function concert(ctx){
  const {T,root,kit,seed=1}=ctx;
  const {seatX,lit,performer,lamp}=theatre(ctx,true);
  const {box,cyl,label,ball,pick}=kit;
  kit.view({target:[0,2.23,-.05],width:17.6,distance:18.1,elevation:22});
  const singer=performer(2,2);
  singer.position.set(0,1.232,-2.4);
  cyl(root,0,1.022,-2.4,1.15,1.27,.278,plum,40);
  cyl(root,0,1.173,-2.4,1.156,1.156,.052,gilt,40);
  // An open folio and the conductor stand in front of the organ.
  const stand=group(T,root,0,.885,-1.366);
  cyl(stand,0,.417,0,.042,.042,.84,0x211622);
  cyl(stand,0,.019,0,.265,.305,.04,0x221522);
  box(stand,0,.915,0,.827,.461,.06,plum).rotation.x=.45;
  for(const s of [-1,1])box(stand,s*.187,.94,-.048,.363,.419,.029,ivory).rotation.set(.45,.13*s,0);
  const spots=seatX.map((x,i)=>lamp(x,5.825,-1.98,[gold,cyan,rose,0x82e446][i]));
  const names=['一','二','三','四'],palette=[gold,cyan,rose,0x82e446];
  const radiance=palette.map(lit);
  const blocks=seatX.map((x,i)=>{
   const g=group(T,root,x,0,0);
   const bulbs=new T.InstancedMesh(new T.SphereGeometry(.066,10,6),new T.MeshBasicMaterial({color:palette[i]}),12);
   g.add(bulbs);
   for(let j=0;j<4;j++)for(let k=0;k<3;k++){
    const X=(k-1)*.796,Y=1.563+j*.116,Z=2.146+j*.824;
    bulbs.setMatrixAt(j*3+k,new T.Matrix4().makeTranslation(X,Y,Z));
    cyl(g,X,Y-.183,Z,.021,.024,.352,0x302234,6)
   }
   const panel=group(T,g,0,1.427,1.37);
   panel.name='应援区 '+(i+1);
   box(panel,0,0,0,2.286,1.028,.211,ink);
   box(panel,0,.425,.122,2.12,.105,.077,radiance[i]);
   const sign=label(panel,names[i]+' 区',0,-.031,.131,1.987,.631,'#23152f','#fff2d1');
   const lamp=ball(panel,0,.967,0,.265,radiance[i]);
   const halo=kit.ring(panel,0,.967,0,.488,.054,radiance[i]);
   for(const s of [-1,1])cyl(panel,s*.8,-.87,0,.045,.049,1.016,gilt,8);
   // A transparent hit volume allows touching either the sign or any seat.
   box(g,0,.882,3.481,2.45,1.736,3.508,new T.MeshBasicMaterial({visible:false}));
   pick(g,'section'+i);
   return {bulbs,halo,lamp,sign}
  });
  const cursor=cyl(root,0,3.01,1.403,.181,0,.36,lit(ivory),5);
  const positions=Array.from({length:5},(_,i)=>ball(root,.458*(i-2),1.367,.227,.095,lit(ivory)));
  const idle=lit(0x65395c),good=lit(0x67ffca);
  let random=seed%2147483647||1;
  function pattern(n){
   const result=[];
   for(let i=0;i<n;i++){
    random=(random*16807)%2147483647;
    const prev=result[i-1],next=random%4;
    result.push(prev===next?(next+1+random%3)%4:next)
   }
   return result
  }
  let round=0,seq=pattern(3),step=0,now=0,show=true,index=0,age=0,repeat=0,errors=0,delay=0;
  let playing=-1,sustain=0,done=false;
  function replay(){
   show=true;age=0;step=0;sustain=0;playing=-1
  }
  function update(dt,input={}){
   let flash='';
   if(dt&&!done){
    now+=dt;
    sustain=Math.max(0,sustain-dt);
    if(delay){
     delay=Math.max(0,delay-dt);
     if(!delay){
      if(round===3)done=true;
      else{seq=pattern(3+round);replay()}
     }
    }else if(input.alt){
     repeat++;replay();flash='重新示范'
    }else if(show){
     age+=dt;
     if(age>=seq.length*.8+.41){show=false;index=0;flash='轮到你指挥'}
    }else{
     const button=/^section[0-3]$/.test(input.hit)?Number(input.hit[7]):-1;
     if(input.tapX)index=(index+input.tapX+4)%4;
     if(input.action||button!==-1){
      if(button!==-1)index=button;
      if(index!==seq[step]){
       errors++;replay();flash='这拍有误 · 再看一次'
      }else{
       playing=index;sustain=.375;
       if(++step===seq.length){round++;delay=.934;flash='齐奏成功 · '+round+' / 3'}
      }
     }
    }
   }
   const beat=Math.max(-1,Math.floor((age-.235)/.8));
   const active=show&&beat>=0&&beat<seq.length&&age-.235-beat*.8<.575?seq[beat]:sustain>0?playing:-1;
   const clap=active>=0||delay>0;
   singer.rotation.y=active>=0?seatX[active]*.122:.09*sin(now*2);
   singer.position.y=1.211+(clap?.092:0)+.038*sin(now*4.23);
   singer.userData.animate(now*1.41,{fire:clap?.57:0});
   blocks.forEach(({bulbs,halo,lamp},i)=>{
    const on=!!delay||active===i;
    lamp.scale.setScalar(on?.303:.141);
    halo.visible=on;halo.scale.setScalar(1+.064*sin(now*12.56));
    bulbs.material.color.setHex(palette[i]).multiplyScalar(on?1:.157);
    spots[i](seatX[i]*.64,-1.8,palette[i],on?.223:.036)
   });
   cursor.visible=!show&&!delay&&!done;
   cursor.position.set(seatX[index],3.24+.068*sin(now*5),1.38);
   positions.forEach((o,i)=>{
    o.visible=i<seq.length;
    o.position.x=(i-(seq.length-1)*.5)*.458;
    o.material=show&&i===beat?radiance[seq[i]]:i<step?good:idle
   });
   const hint=delay?'应援成功':show?(active<0?'观察示范':'第 '+(beat+1)+' 拍 · '+names[active]+' 区'):'请指挥第 '+(step+1)+' 拍 · 共 '+seq.length+' 拍';
   return {hint,detail:show?'记住亮灯的座区顺序':delay?'四区一起亮灯':'选中 '+names[index]+' 区 · 可点任一座区',
    count:round,total:3,ready:!show&&!delay&&!done,flash,
    metric:'重看 '+(errors+repeat),score:Math.max(round*125,round*400-errors*65-repeat*30),
    finish:done?'win':'',summary:'完成三轮指挥 · 错拍 '+errors+' 次 · 重看 '+repeat+' 次'}
  }
  return {update}
 }
 return {
  stage:{title:'彩幕追光',objective:'给移动的演员完成 5 次指定颜色的追光',
   site:'大礼堂',help:'按目标色切换追光灯，让大光圈套住巡演精灵，再锁定。光圈越准分越高。可直接点色牌换灯，点精灵对准。',
   keys:'A D 移灯　W S 或 F 换色　空格 锁定',primary:'锁定',alternate:'换色',unit:'次',start:'开幕',create:stage},
  concert:{title:'席间回响',objective:'复现三轮应援灯亮起的顺序',
   site:'音乐厅',help:'示范时记住座区的亮灯顺序，再逐个点座区或选中后按确认。三轮分别有 3、4、5 拍，错拍时会重新示范。',
   keys:'A D 选区　空格 确认　F 重看',primary:'确认',alternate:'重看',unit:'轮',start:'开始指挥',create:concert}
 }
})();
if(typeof module!=='undefined'&&module.exports)module.exports=ShowRooms;
