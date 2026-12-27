'use strict';
// Furniture in room-local coordinates. Only moving pieces, signs and picking
// volumes need individual nodes; desks and book spines share one draw call.
const StudyRooms=(()=>{
 const ink=0x19283b,wood=0x8f4f32,edge=0x693721,oak=0xcd8751,gold=0xffc766,
  cream=0xfff1cc,teal=0x155750,paper=0xf9f4e6;
 const colors=[0x97393d,0x315382,0x2e6666,0x995935,0x7c5589,0x3d5966];
 const list=(n,f)=>Array.from({length:n},(_,i)=>f(i));
 const row=i=>Math.floor(i/4),col=i=>i%4;
 function room(T,root,kit,seed){
  let state=seed;
  const rand=n=>Math.floor(n*(state=state*16807%2147483647)/2147483647);
  function shuffle(a){
   for(let i=a.length-1;i>0;i--){
    const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]
   }
   return a
  }
  const group=(x,y,z,name)=>{
   const g=new T.Group();g.name=name;root.add(g);g.position.set(x,y,z);return g
  };
  const pieces=[],m=new T.Matrix4(),tint=new T.Color();
  function box(x,y,z,w,h,d,c){pieces.push([x,y,z,w,h,d,c])}
  function build(){
   const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshPhongMaterial({shininess:18}),pieces.length);
   mesh.name='室内木作';
   pieces.forEach(([x,y,z,w,h,d,c],i)=>{
    mesh.setMatrixAt(i,m.makeScale(w,h,d).setPosition(x,y,z));
    mesh.setColorAt(i,tint.setHex(c))
   });
   root.add(mesh)
  }
  const invisible=new T.MeshBasicMaterial({visible:false});
  function target(name,x,y,z,w,h,d){
   const node=kit.box(root,x,y,z,w,h,d,invisible);
   node.name=name;return kit.pick(node,name)
  }
  const lit=color=>new T.MeshBasicMaterial({color});
  return {rand,shuffle,box,build,group,target,lit}
 }
 function classroom({T,root,kit,seed}){
  const {rand,shuffle,box,build,group,target,lit}=room(T,root,kit,seed);
  const {label,cyl,barrier}=kit;
  kit.view({target:[0,1.32,-.04],distance:16.9,width:15.2,elevation:31});
  // Two backpacks on one row leave a path around both ends of the aisle.
  const seats=shuffle(list(12,i=>i+1)),blocked=[4+rand(2),6+rand(2)];
  const neighbours=i=>[i-4,i+4,i-1,i+1].filter(n=>n>=0&&n<12&&!blocked.includes(n)&&
   Math.abs(col(n)-col(i))+Math.abs(row(n)-row(i))===1);
  function path(start,end){
   const queue=[[start]],seen=new Set([start]);
   for(const p of queue){
    const i=p.at(-1);
    if(i===end)return p;
    for(const n of neighbours(i))if(!seen.has(n)){queue.push([...p,n]);seen.add(n)}
   }
  }
  const start=8+rand(4),goals=[],equations=[];
  let before=start,optimal=0;
  for(let j=0;j<3;j++){
   const options=shuffle(list(4,i=>i+(j===1?8:0))).filter(i=>!goals.includes(i)&&col(i)!==col(before));
   const next=options[0],n=seats[next],k=2+rand(5);
   goals.push(next);optimal+=path(before,next).length-1;before=next;
   equations.push([n>k?k+' + '+(n-k):(n+k)+' − '+k,n*k+' ÷ '+k,(n+k)+' − '+k][j]+' = ?')
  }
  // Blackboard, sliding panels, chalk rail and lectern.
  box(0,.09,-4.78,12.4,.18,3.2,wood);
  box(0,.19,-4.78,12.48,.046,3.22,oak);
  box(0,2.37,-5.94,11.21,3.5,.24,edge);
  for(let i=-1;i<=1;i++){
   box(i*3.76,2.37,-5.773,i?3.34:4.04,3.21,.12,i?0x255850:0x174a44);
   box(i*3.76,3.89,-5.696,i?3.31:4,.029,.022,0x58726a)
  }
  box(0,.72,-5.62,11.32,.08,.43,0xc8b394);
  for(let k=0;k<9;k++)box(-1.7+k*.36,.795,-5.58,.19,.07,.067,k%3?0xe7dfc9:0xe2ad75);
  box(2.14,.84,-5.55,.38,.13,.17,ink);
  label(root,'课堂传签',-3.77,2.58,-5.66,2.72,.85,'transparent','#fff3c2');
  label(root,'先算座号',3.77,2.58,-5.66,2.66,.85,'transparent','#fedf9b');
  const clues=equations.map(q=>label(root,q,0,2.27,-5.645,3.82,1.07,'transparent','#fff5bb'));
  box(-4.11,.86,-3.89,1.88,1.32,.91,wood);
  box(-4.11,1.56,-3.89,2.11,.12,1.12,oak);
  box(-4.11,.92,-3.42,1.54,.85,.07,edge);
  box(-4.11,.92,-3.36,1.41,.72,.06,0xa66441);
  label(root,'清 华 园',-4.11,.97,-3.316,1.24,.41,'transparent','#ffe39c');
  kit.rod(root,[-4.7,1.63,-3.67],[-4.54,2.03,-3.73],.029,ink);
  kit.ball(root,-4.54,2.03,-3.73,.072,ink);
  for(let i=0;i<4;i++)box(-3.91,1.66+i*.087,-3.89,.77,.08,.48,i%2?edge:cream);
  barrier(-5.36,-2.85,-4.65,-3.11);
  barrier(-5.86,5.86,-6.33,-5.29);
  const x=i=>(col(i)-1.5)*2.79,z=i=>(row(i)-1)*2.26+.35;
  const lights=[lit(0x586677),lit(0x42e1c0),lit(0xffc450),lit(0xfa685f)];
  const lamps=list(12,i=>{
   const u=x(i),v=z(i),bag=blocked.includes(i);
   const chair=i%3?0x356876:0x31635e;
   box(u,.957,v,2.15,.136,1.086,oak);
   box(u,.83,v,2.04,.112,.92,wood);
   box(u,.646,v-.37,1.94,.43,.091,edge);
   for(const s of [-1,1]){
    box(u+.876*s,.436,v,.081,.88,.17,ink);
    box(u+.876*s,.064,v,.136,.11,.86,ink);
    box(u+.415*s,.469,v+.94,.059,.923,.065,ink);
    box(u+.415*s,.059,v+.68,.073,.094,.81,ink)
   }
   box(u,.475,v+.78,1,.095,.68,chair);
   box(u,.83,v+1.08,1.03,.359,.082,chair);
   box(u,.95,v+1.135,.99,.033,.032,oak);
   barrier(u-1.18,u+1.18,v-.64,v+1.22);
   target('desk'+i,u,.99,v,2.19,.65,1.37);
   const light=kit.box(root,u,1.033,v+.493,2.08,.046,.075,lights[0]);
   if(bag){
    kit.ring(root,u,1.755,v,.165,.038,ink);
    box(u,1.375,v,.835,.685,.45,0xa33642);
    box(u,1.255,v+.24,.739,.304,.15,0x6e273a);
    label(root,'×',u,1.439,v+.351,.61,.6,'#762a39','#ffebcf').rotation.x=-.403
   }else{
    const plate=label(root,String(seats[i]).padStart(2,'0'),u-.49,1.33,v-.082,1.02,.711,'#153d47','#fff3cd');
    plate.rotation.x=-.52;
    box(u-.49,1.065,v-.147,.85,.078,.39,edge);
    box(u+.86,1.049,v-.06,.052,.052,.569,colors[rand(6)]);
    box(u+.86,1.05,v+.215,.055,.055,.075,gold)
   }
   return light
  });
  build();
  const slip=group(0,0,0,'课堂签到卡');
  kit.box(slip,0,0,0,.752,.054,.83,paper);
  kit.box(slip,0,.029,-.32,.752,.02,.09,teal);
  for(let i=0;i<4;i++)kit.box(slip,0,.031,-.167+i*.118,.56,.012,.026,0x8d8076);
  const seal=cyl(slip,.189,.047,.18,.106,.106,.025,0xc63031);
  const marker=cyl(root,0,0,0,.17,0,.32,lights[2],5);
  let pos=start,from=start,count=0,moves=0,t=0,travel=0,stamp=0,errors=0,hints=0,advice='';
  function update(dt,key={}){
   let flash='';
   if(dt&&count<3){
    t+=dt;travel=Math.max(0,travel-dt);
    if(stamp){
     stamp=Math.max(0,stamp-dt);
     if(!stamp){count++;advice=''}
    }else{
     const hit=key.hit?.startsWith('desk')?Number(key.hit.slice(4)):-1;
     const next=hit>=0?hit:key.tapX?pos+key.tapX:key.tapY?pos-4*key.tapY:-1;
     if(key.action||hit===pos){
      if(pos===goals[count]){stamp=.43;travel=0;flash='签到成功 · '+seats[pos]+' 号'}
      else{errors++;flash='座号不对，再看黑板'}
     }else if(key.alt){
      const j=path(pos,goals[count])[1];
      advice=j===undefined?'已到达，签下名字':('下一桌 '+seats[j]+' 号');
      hints++
     }else if(neighbours(pos).includes(next)){
      from=pos;pos=next;moves++;travel=.22;advice=''
     }else if(hit>=0||key.tapX||key.tapY)flash='只能传给相邻的空桌'
    }
   }
   const done=count===3,ready=!done&&pos===goals[count],near=neighbours(pos);
   const f=1-travel/.22,h=Math.sin(Math.PI*f);
   slip.position.set(.397+x(from)+(x(pos)-x(from))*f,1.087+.87*h,z(from)+(z(pos)-z(from))*f);
   slip.rotation.set(.26*h,.133*h,.31*h);seal.visible=!!stamp;
   marker.position.set(x(pos)+.397,1.871+.068*Math.sin(4*t),z(pos));
   lamps.forEach((lamp,i)=>lamp.material=lights[i===pos?2:blocked.includes(i)?3:near.includes(i)?1:0]);
   clues.forEach((q,i)=>q.visible=i===count);
   return {count,total:3,ready,metric:moves+' 步',flash,finish:done?'win':'',
    hint:done?'全班签收':equations[count]+'　当前 '+seats[pos]+' 号',
    detail:stamp?'签到中':ready?'点本桌或按空格签到':advice||'向相邻亮桌传卡，绕开红书包',
    summary:'三次签到 · 最短 '+optimal+' 步 · 实走 '+moves+' 步 · 提示 '+hints+' 次',
    score:Math.max(160,1100-24*Math.max(0,moves-optimal)-36*errors-35*hints)}
  }
  return {update}
 }
 function library({T,root,kit,seed}){
  const {rand,shuffle,box,build,group,target,lit}=room(T,root,kit,seed);
  const {label,cyl,barrier}=kit;
  kit.view({target:[0,2.41,-.88],distance:15.3,width:14.3,elevation:17});
  const groups=shuffle([['I','文学',0x8d334a],['O','数理',0x195c66],['T','工程',0x364b8a]]);
  const x=i=>(col(i)-1.5)*2.48,y=i=>4.208-row(i)*1.448;
  const ranges=[];
  // Three rows of classification ranges, each in ascending shelf order.
  box(0,2.64,-3.43,11.28,5.28,.21,edge);
  box(0,.276,-2.93,11.46,.551,1.52,wood);
  box(0,5.347,-2.958,11.67,.226,1.48,wood);
  box(0,5.227,-2.282,11.87,.088,.33,gold);
  box(0,5.524,-2.937,11.52,.153,1.27,edge);
  for(const s of [-1,1]){
   box(s*5.325,2.814,-2.873,.675,4.997,1.177,wood);
   for(let j=-1;j<=1;j++)box(s*5.328+j*.14,2.82,-2.234,.061,4.72,.051,oak);
   for(let j=0;j<3;j++)box(s*5.325,.437+j*2.36,-2.913,.78,.161,1.34,oak)
  }
  for(let j=-2;j<=2;j++)box(j*2.48,2.87,-2.91,.147,4.825,1.155,wood);
  for(let j=0;j<4;j++){
   const v=4.208-(j-1)*1.448-.268;
   box(0,v,-2.88,10.01,.115,1.282,oak);
   box(0,v-.179,-2.242,9.83,.302,.055,edge)
  }
  barrier(-5.95,5.95,-3.72,-1.74);
  for(let r=0;r<3;r++){
   const [prefix,title]=groups[r];
   label(root,prefix+' · '+title,-5.325,y(r*4)+.08,-2.178,.82,.487,'#46261a','#ffe2a1');
   let lo=10+rand(6);
   for(let j=0;j<4;j++){
    const hi=lo+13+rand(9);
    ranges.push({lo,hi,prefix});lo=hi+1
   }
  }
  const slotMats=[lit(0x805d3f),lit(0xffc251),lit(0x46c6ae)];
  const frames=ranges.map(({lo,hi,prefix},i)=>{
   const u=x(i),v=y(i);
   for(const s of [-1,1]){
    for(let j=0;j<4;j++){
     const X=u+s*(.466+j*.187),h=.664+.041*rand(8),Z=-2.881+.01*rand(10);
     const color=colors[rand(colors.length)];
     box(X,v-.21+h/2,Z,.177,h,.75,color);
     box(X,v-.21+h/2,Z+.384,.116,h*.37,.021,j%3?cream:gold);
     for(const f of [.098,h-.062])box(X,v-.21+f,Z+.383,.174,.027,.026,gold)
    }
   }
   const light=kit.box(root,u,v-.173,-2.42,.662,.072,.35,slotMats[0]);
   const tag=label(root,prefix+' '+lo+'–'+hi,u,v-.451,-2.09,2.18,.554,'#4a2922','#ffeca5');
   target('shelf'+i,u,v+.036,-2.232,2.316,1.352,.415);
   return {light,tag}
  });
  // Reading table with two green glass lamps and a pile of returned books.
  box(0,1.007,2.231,8.813,.226,1.62,wood);
  box(0,1.139,2.231,8.849,.064,1.68,oak);
  box(0,1.174,2.23,5.59,.025,1.411,teal);
  for(const s of [-1,1]){
   const u=s*3.514;
   box(u,.479,2.23,.287,.937,1.363,edge);
   box(u,.142,2.23,.509,.261,1.504,wood);
   cyl(root,u,1.226,2.19,.259,.34,.115,gold);
   cyl(root,u,1.631,2.19,.033,.052,.78,gold);
   kit.ball(root,u,2.03,2.19,.32,0x086f57).scale.set(.557,.229,.252);
   kit.ball(root,u,1.969,2.19,.21,lit(0xffe59a)).scale.set(.51,.14,.22);
   for(let j=0;j<3;j++){
    box(s*2.448,1.267+j*.169,2.364,.917,.147,.688,colors[j]);
    box(s*2.448,1.267+j*.169,2.424,.867,.078,.611,paper)
   }
  }
  barrier(-4.59,4.59,1.257,3.225);
  build();
  const orders=shuffle(list(12,i=>i)).slice(0,4);
  const tickets=orders.map(id=>{
   const {prefix,lo,hi}=ranges[id],code=prefix+(lo+rand(hi-lo+1));
   const book=group(0,0,0,'待归架 '+code);
   kit.box(book,0,0,0,.393,.898,.72,groups[row(id)][2]);
   kit.box(book,0,.451,0,.321,.033,.654,cream);
   for(const s of [-1,1])kit.box(book,0,.361*s,.365,.385,.045,.025,gold);
   label(book,code,0,0,.384,.36,.25,'#fff3d7','#38222a');
   const tag=label(root,'归还  '+code,0,1.72,2.951,2.849,.835,'#192d38','#ffe7a0');
   return {book,tag,code}
  });
  const cursor=group(0,0,0,'查架框');
  for(const s of [-1,1]){
   kit.box(cursor,1.142*s,0,0,.058,1.396,.066,slotMats[1]);
   kit.box(cursor,0,.67*s,0,2.29,.058,.066,slotMats[1])
  }
  let count=0,choice=5,mistakes=0,hints=0,delay=0,t=0,guide='';
  function update(dt,input={}){
   let flash='';
   if(dt&&count<4){
    t+=dt;
    if(delay){
     delay=Math.max(0,delay-dt);
     if(!delay){count++;guide=''}
    }else{
     const hit=input.hit?.startsWith('shelf')?Number(input.hit.slice(5)):-1;
     if(hit>=0&&hit<12)choice=hit;
     else choice=(col(choice)+(input.tapX||0)+4)%4+4*((row(choice)-(input.tapY||0)+3)%3);
     const goal=orders[count];
     if(input.alt){
      hints++;guide='看第 '+(row(goal)+1)+' 排 · 从左数第 '+(col(goal)+1)+' 格'
     }else if(input.action||hit>=0){
      if(choice===goal){
       delay=.62;flash=tickets[count].code+' 归架'
      }else{
       mistakes++;
       flash=row(choice)!==row(goal)?'先找相同的字母':choice<goal?'编号较大，向右找':'编号较小，向左找'
      }
     }
    }
   }
   const done=count===4,ready=!done&&choice===orders[count];
   cursor.position.set(x(choice),y(choice)+.011,-2.016);
   frames.forEach(({light},i)=>light.material=slotMats[choice===i?1:orders.includes(i)&&orders.indexOf(i)<count?2:0]);
   tickets.forEach(({book,tag},i)=>{
    book.visible=i<=count;tag.visible=i===count;
    if(!book.visible)return;
    const j=orders[i],f=i<count?1:delay?1-delay/.62:0,u=f*f*(3-2*f);
    book.position.set(x(j)*u,(1-u)*(1.69+.036*Math.sin(3*t))+u*(y(j)+.327)+1.03*Math.sin(f*Math.PI),
     1.981-4.76*u);
    book.rotation.set(-.12*Math.sin(f*Math.PI),.203*(1-u),.164*Math.sin(f*Math.PI))
   });
   const r=ranges[choice];
   return {count,total:4,metric:'错放 '+mistakes+' 次',flash,finish:done?'win':'',ready,
    hint:done?'全部归架':'索书号 '+tickets[count].code+' · '+groups[row(orders[count])][1],
    detail:guide||'选中 '+r.prefix+' '+r.lo+'–'+r.hi+'　字母和编号都要匹配',
    score:Math.max(160,1200-41*mistakes-64*hints),
    summary:'归架四册 · 错放 '+mistakes+' 次 · 提示 '+hints+' 次'}
  }
  return {update}
 }
 // A fixed-speed projectile. Resolve the descending intersection with the
 // rim plane. The dotted preview and the live throw sample the same parabola.
 function labcourse({T,root,kit,seed}){
  const {rand,shuffle,box,build,group,target,lit}=room(T,root,kit,seed);
  const {ring,cyl,ball,label,barrier}=kit;
  kit.view({target:[0,1.355,-.12],distance:15.26,width:15.15,elevation:32});
  const rad=Math.PI/180,gravity=9.81,speed=8.48,rim=1.08,launch=1.7;
  const yellow=lit(0xffbf42),green=lit(0x71ffe0),chalk=lit(0xfff3c2);
  box(0,2.116,-6.07,10.71,3.78,.278,wood);
  box(0,2.116,-5.878,10.42,3.47,.14,0x184842);
  box(0,.522,-5.641,10.66,.107,.46,oak);
  label(root,'抛 体 运 动',-3.392,2.51,-5.761,2.89,.98,'transparent','#ffe898');
  label(root,'y = v₀t − ½gt²',3.21,2.5,-5.761,3.42,.96,'transparent','#fff2ce');
  for(let j=0;j<19;j++)ball(root,(j-9)*.18,2.228+.78*Math.sin(Math.PI*j/18),-5.763,.047,chalk);
  barrier(-5.71,5.71,-6.38,-5.14);
  // Demonstration benches and storage cabinets leave an aisle on each side.
  for(const side of [-1,1]){
   const x=6.09*side;
   barrier(x-.81,x+.81,-4.3,4.15);
   box(x,.562,-.18,1.28,1.124,7.7,teal);
   box(x,1.154,-.18,1.42,.096,7.83,oak);
   for(let j=0;j<4;j++){
    const z=-2.972+1.849*j;
    box(x-.636*side,.562,z,.091,.933,1.74,wood);
    box(x-.687*side,.749,z,.113,.067,.396,gold);
    for(let k=0;k<=j;k++)box(x,1.25+.087*k,z,.862,.081,.643,colors[j+k%2])
   }
  }
  // Markings are on the floor, rather than painted into the HUD.
  for(let j=1;j<=7;j++)for(let k=-5;k<=5;k++)box(k*.841,.012,3.48-j,.653,.021,.027,0xb38b58);
  function trajectory(az,angle){
   const up=speed*Math.sin(angle*rad),flat=speed*Math.cos(angle*rad);
   const t=(up+Math.sqrt(up*up+2*gravity*(launch-rim)))/gravity;
   return f=>{
    const sec=f*t,reach=flat*sec;
    return [reach*Math.sin(az*rad),launch+up*sec-.5*gravity*sec*sec,3.48-reach*Math.cos(az*rad)]
   }
  }
  const order=shuffle([0,1,2]);
  const baskets=['紫','青','朱'].map((name,i)=>{
   const az=5*((i-1)*6+rand(3)-1),angle=10+4*(rand(3)+i*2);
   const [x,,z]=trajectory(az,angle)(1);
   const color=[0x704a96,0x218575,0xc44e43][i];
   const body=group(x,0,z,name+'盒');target('bin'+i,x,.711,z,1.36,1.12,1.34);
   barrier(x-.74,x+.74,z-.74,z+.74);
   cyl(body,0,.251,0,.537,.579,.49,wood,32);
   cyl(body,0,.493,0,.584,.584,.061,gold,32);
   for(let j=0;j<20;j++){
    const a=j*Math.PI/10;
    kit.box(body,.526*Math.sin(a),.78,.526*Math.cos(a),.172,.529,.056,color).rotation.y=a
   }
   const lip=ring(body,0,rim,0,.544,.054,cream);lip.rotation.x=-Math.PI/2;
   const beacon=ring(body,0,rim+.077,0,.695,.048,yellow);beacon.rotation.x=-Math.PI/2;
   label(body,name+'盒',0,.668,.616,1.222,.537,'#293047','#ffe39a').rotation.x=-.44;
   return {az,angle,x,z,name,lip,beacon}
  });
  box(0,.53,3.476,1.69,1.06,1.08,wood);
  box(0,1.1,3.476,1.97,.11,1.26,oak);
  cyl(root,0,1.184,3.48,.46,.5,.074,ink);
  barrier(-1.12,1.12,2.736,4.21);
  for(const side of [-1,1]){
   const mark=label(root,side>0?'仰角 ＋':'仰角 −',side*1.849,1.21,3.476,1.345,.631,'#284655','#ffe69a');
   mark.rotation.x=-.58;kit.pick(mark,side>0?'raise':'lower');
   box(side*1.849,.461,3.48,.121,.92,.121,edge)
  }
  build();
  const dots=list(19,()=>ball(root,0,0,0,.055,chalk));
  const spot=ring(root,0,0,0,.205,.032,yellow);spot.rotation.x=-Math.PI/2;
  const stylus=cyl(root,0,launch,3.48,.089,.083,.391,chalk);
  kit.pick(stylus,'throw');
  const dust=list(14,()=>ball(root,0,0,0,.046,chalk));
  let count=0,az=0,angle=18,flight=0,hints=0,throws=0,guide='',t=0;
  const miss=(aim,b)=>Math.hypot(aim[0]-b.x,aim[2]-b.z);
  function update(dt,key={}){
   let flash='';
   const target=baskets[order[Math.min(2,count)]];
   if(dt&&count<3){
    t+=dt;
    if(!flight){
     const pick=key.hit?.startsWith('bin')?baskets[+key.hit.slice(3)]:null;
     const step=key.hit==='raise'?1:key.hit==='lower'?-1:key.tapY||0;
     if(pick||step||key.tapX)guide='';
     az=pick?pick.az:T.MathUtils.clamp(az+5*(key.tapX||0),-40,40);
     angle=T.MathUtils.clamp(angle+4*step,6,38);
     if(key.alt){hints++;guide='参考 · 方向 '+target.az+'°　仰角 '+target.angle+'°'}
     if(key.action||key.hit==='throw'){throws++;flight=.001}
    }else{
     const previous=flight;
     flight+=dt*(gravity/(speed*Math.sin(angle*rad)+Math.sqrt((speed*Math.sin(angle*rad))**2+2*gravity*(launch-rim))));
     const hit=miss(trajectory(az,angle)(1),target)<.421;
     if(previous<1&&flight>=1)flash=hit?target.name+'盒命中':'落点偏了，调整后再投';
     if(flight>=1.27){flight=0;if(hit){count++;guide=''}}
    }
   }
   const done=count===3,b=baskets[order[Math.min(count,2)]];
   const path=trajectory(az,angle),end=path(1),ready=!flight&&miss(end,b)<.421;
   baskets.forEach(({lip,beacon},i)=>{
    beacon.visible=i===order[count];beacon.position.y=rim+.089+.036*Math.sin(t*4);
    lip.material=order.indexOf(i)<count?green:beacon.visible?yellow:chalk
   });
   dots.forEach((p,j)=>{p.position.set(...path((j+1)/20));p.visible=!flight;p.material=ready?green:chalk});
   spot.position.set(...end);spot.position.y+=.061;spot.visible=!flight;spot.material=ready?green:yellow;
   stylus.position.set(...path(Math.min(1.124,flight)));stylus.rotation.z=flight*9+.34;
   stylus.visible=flight<1.126;
   dust.forEach((o,j)=>{
    const s=(flight-1)*3.7,a=2.4*j;
    o.visible=s>0;o.material=miss(end,b)<.421?green:chalk;
    if(o.visible)o.position.set(end[0]+s*.71*Math.cos(a),rim+(.7+j%4*.14)*Math.sin(Math.PI*s),end[2]+s*.71*Math.sin(a))
   });
   return {count,total:3,metric:throws+' 投',ready,flash,finish:done?'win':'',
    hint:done?'全数命中':b.name+'盒 · 方向 '+az+'°　仰角 '+angle+'°',
    detail:flight?'粉笔飞行中':ready?'落点已对准，投出粉笔':guide||'点目标盒对准方向，再调仰角让落点变绿',
    score:Math.max(160,1200-54*Math.max(0,throws-count)-51*hints),
    summary:'三色粉笔盒 · 投出 '+throws+' 次 · 提示 '+hints+' 次'}
  }
  return {update}
 }
 // A cutaway model: compare three mortise depths, then turn a tenon end
 // for end before fitting it. No two choices are mirrors of one another.
 function museum({T,root,kit,seed}){
  const {rand,shuffle,box,build,group,target,lit}=room(T,root,kit,seed);
  const {label,cyl,barrier}=kit;
  kit.view({target:[0,2.42,-.44],distance:16.74,width:15.87,elevation:18});
  const patterns=shuffle(['123','112','113','122','132','133','213','223','233']).slice(0,3);
  const reverse=s=>[...s].reverse().join('');
  const slots=shuffle(patterns.slice()),red=0x9f3126,stone=0xc5bfb3,jade=0x23786f;
  const x=i=>(i-1)*3.26,z=-1.84,rim=3.022,home=1.743;
  const idle=lit(0x61463b),bright=lit(0xffce54),fitted=lit(0x58e7b5);
  // Stone platform, painted posts and brackets, stepped grey tile roof.
  box(0,.22,z,11.65,.44,3.7,stone);
  box(0,.46,z,11.89,.093,3.82,0xe2d7bf);
  for(let j=0;j<3;j++)box(0,.069*(3-j),z+2.083+j*.35,3.18,.138*(3-j),.352,stone);
  barrier(-6.08,6.08,z-2.15,z+2.12);barrier(-1.81,1.81,z+1.9,z+3.13);
  for(let i=0;i<4;i++){
   const a=x(i-.5);
   for(const d of [-1,1]){
    const b=z+d*.519;
    cyl(root,a,2.267,b,.192,.22,3.55,red);
    cyl(root,a,.737,b,.274,.343,.455,stone);
    for(const h of [.967,3.42,3.59])cyl(root,a,h,b,.233,.233,.066,gold);
    for(let k=0;k<3;k++)box(a,3.705+k*.162,b,.51+k*.442,.16,.51+k*.18,k===1?jade:teal)
   }
   for(const side of [-1,1])box(a+side*.42,3.907,z+1.026,.17,.084,.056,gold)
  }
  box(0,4.224,z,11.316,.277,2.775,teal);
  box(0,4.226,z+1.394,11.34,.067,.08,gold);
  const tile=0x31444e;
  for(const d of [-1,1]){
   for(let k=0;k<7;k++){
    const h=4.34+(6-k)**1.41*.079;
    box(0,h,z+d*(k+.5)*.267,11.46+k*.086,.206,.314,tile);
    for(let j=-17;j<=17;j++)box(j*.337,h+.091,z+d*(k+.5)*.267,.114,.123,.326,0x526571)
   }
   for(const k of [-1,1]){
    const a=5.896*k;
    for(let j=0;j<3;j++)box(a+.139*j*k,4.436+j*.112,z+1.57*d,.408,.17,.681,tile)
   }
   const a=5.632*d;
   cyl(root,a,3.877,z+1.22,.031,.031,.692,gold);
   kit.ball(root,a,3.394,z+1.22,.354,0xd53721).scale.y=.44;
   for(const h of [3.017,3.78])cyl(root,a,h,z+1.22,.17,.17,.086,gold);
   cyl(root,a,2.784,z+1.22,.047,.084,.404,red)
  }
  box(0,5.497,z,11.754,.268,.437,tile);
  label(root,'木 构 营 造',0,4.212,z+1.503,2.142,.651,'#123546','#ffe096');
  const mounts=slots.map((code,i)=>{
   const a=x(i);
   box(a,1.064,z,2.713,1.114,1.423,wood);
   box(a,1.482,z,2.819,.277,1.526,oak);
   box(a,2.355,z-.35,2.36,1.527,.156,ink);
   for(let j=0;j<4;j++)box(a+(j-1.5)*.67,2.29,z,.153,1.464,.537,oak);
   for(let j=0;j<3;j++){
    const h=rim-.25*code[j]-1.558;
    box(a+(j-1)*.67,1.558+h/2,z,.519,h,.534,oak)
   }
   label(root,'卯 '+code,a,1.894,z+.279,2.017,.574,'#5d3424','#ffefbb');
   return kit.box(root,a,1.496,z+.778,2.613,.085,.067,idle)
  });
  box(0,.831,2.426,10.228,.183,1.479,wood);
  box(0,.933,2.426,10.321,.069,1.562,oak);
  for(const side of [-1,1]){
   box(4.467*side,.374,2.426,.274,.747,1.058,edge);
   box(4.467*side,.097,2.426,.412,.165,1.319,wood)
  }
  barrier(-5.411,5.411,1.437,3.437);
  const flipped=rand(3);
  const beams=patterns.map((code,i)=>{
   const a=x(i),g=group(a,home,2.366,'榫头 '+code);
   box(a,.99,2.381,2.89,.046,1.143,teal);
   kit.box(g,0,.168,0,2.373,.338,.512,wood);
   kit.box(g,0,.335,0,2.461,.052,.54,oak);
   for(let j=0;j<3;j++)kit.box(g,(j-1)*.67,-.125*code[j],0,.497,.25*code[j],.501,oak);
   const signs=[code,reverse(code)].map(n=>label(root,'榫 '+n,a,1.188,3.201,1.921,.649,'#293445','#fff4d2'));
   const light=kit.box(root,a,.842,3.214,2.794,.066,.079,idle);
   const hit=target('beam'+i,a,1.487,2.735,2.777,1.452,1.098);
   return {g,signs,hit,light,code,flip:i===flipped||!!rand(2),slot:-1}
  });
  build();
  const pointer=cyl(root,0,0,0,.186,0,.31,bright,5);
  let count=0,index=0,delay=0,hints=0,mistakes=0,guide='',t=0;
  const value=b=>b.flip?reverse(b.code):b.code;
  function update(dt,key={}){
   let flash='';
   if(dt&&count<3){
    t+=dt;
    if(delay){
     delay=Math.max(0,delay-dt);
     if(!delay){
      count++;
      if(count<3)index=beams.findIndex(b=>b.slot<0)
     }
    }else{
     const hit=key.hit?.startsWith('beam')?+key.hit.slice(4):-1;
     if(hit>=0||key.tapX||key.tapY)guide='';
     if(key.tapY||hit===index)beams[index].flip=!beams[index].flip;
     else if(beams[hit]?.slot===-1)index=hit;
     else if(key.tapX)do{index=(index+key.tapX+3)%3}while(beams[index].slot!==-1);
     if(key.alt){
      const goal=beams.findIndex(b=>b.code===slots[count]);
      guide='左起第 '+(goal+1)+' 根 · '+(beams[goal].flip?'翻转后安装':'直接安装');hints++
     }else if(key.action){
      const beam=beams[index];
      if(value(beam)===slots[count]){
       delay=.84;beam.slot=count;guide='';flash='榫卯吻合'
      }else{
       mistakes++;
       flash=beam.code===slots[count]?'方向反了，翻转一下':'齿长不符，换一根试试'
      }
     }
    }
   }
   const done=count===3,ready=!done&&!delay&&value(beams[index])===slots[count];
   pointer.visible=!done&&!delay;pointer.position.set(x(count),3.359+.077*Math.sin(4*t),z+.395);
   mounts.forEach((o,i)=>o.material=i<count?fitted:i===count?bright:idle);
   beams.forEach(({g,signs,light,hit,slot,flip},i)=>{
    const picked=index===i&&slot<0;
    const f=slot<0?0:slot<count?1:1-delay/.84;
    const u=T.MathUtils.smoothstep(f,.19,.74);
    const y=home+(3.635-home)*T.MathUtils.smoothstep(f,0,.39)+(rim-3.635)*T.MathUtils.smoothstep(f,.74,1);
    g.position.set(x(i)+(x(slot)-x(i))*u,y+(picked?.132:0),2.366+(z-2.366)*u);
    g.rotation.y=flip?Math.PI:0;
    signs.forEach((o,j)=>o.visible=slot<0&&j===+flip);
    hit.visible=slot<0;light.material=picked?bright:idle
   });
   return {count,total:3,metric:'错装 '+mistakes+' 次',ready,flash,finish:done?'win':'',
    hint:done?'三间落成':'卯 '+slots[count]+'　选中榫 '+value(beams[index]),
    detail:delay?'合榫中':ready?'齿长吻合，按安装':guide||'从左到右对照三个齿长，再点已选木梁可翻转',
    score:Math.max(160,1200-51*mistakes-62*hints),
    summary:'复原三开间 · 错装 '+mistakes+' 次 · 提示 '+hints+' 次'}
  }
  return {update}
 }
 return {
  labcourse:{title:'粉笔投篮',site:'教学楼',objective:'把粉笔头投入三个指定粉笔盒',
   help:'瞄准亮圈标记的粉笔盒。点击盒子或左右调方向，再点加减牌或上下调仰角。虚线变绿时投出，试试三投全中！',
   primary:'投出',alternate:'提示',unit:'盒',start:'试投',keys:'A D 方向　W S 仰角　空格 投出　F 提示',create:labcourse},
  museum:{title:'木构修复',site:'展陈厅',objective:'对准榫卯，复原三开间古建模型',
   help:'观察亮起的卯口，数字表示从左到右的凹槽深度。点下方木梁比对榫齿，再点一次翻转。三个数字顺序相同就能安装。',
   primary:'安装',alternate:'提示',unit:'间',start:'修复',keys:'A D 选梁　W S 翻转　空格 安装　F 提示',create:museum},
  classroom:{title:'阶梯传签',site:'教学楼',objective:'把签到卡传到三道题对应的座位',
   help:'黑板的答案是座号。用方向键传给邻桌，绕开红书包。到达目标桌按签到。也可点相邻桌子传卡，再点本桌签到。',
   primary:'签到',alternate:'指路',unit:'题',start:'上课',keys:'WASD 传卡　空格 签到　F 指路',create:classroom},
  library:{title:'索书归架',site:'图书馆',objective:'按索书号将四本书送回书架',
   help:'看桌上的索书号。先找相同字母，再找包含该数字的范围。点对应空格即可归架，也可用方向键选格，按空格确认。',
   primary:'归架',alternate:'提示',unit:'册',start:'整理书架',keys:'WASD 选格　空格 归架　F 提示',create:library}
 }
})();
if(typeof module!=='undefined'&&module.exports)module.exports=StudyRooms;
