'use strict';
// In the open suitcase, each piece owns a footprint on the left and a small
// model on the right-hand packing list. +Z is down when viewed from above.
const PackingRoom=(()=>{
 const pi=Math.PI,ivory=0xfff1cc,brass=0xeeaf44,navy=0x27374b,walnut=0x7b4836,
  spruce=0x215550,leather=0x994e2b,green=0x4ccfa2,paper=0xffedcc;
 const pieces=[
  ['马杯球衣',0x5375b8,[[0,0],[1,0],[2,0],[1,1]]],
  ['高数课本',0xda8b39,[[0,0],[1,0],[0,1],[1,1]]],
  ['吹风机',0xc45662,[[0,0],[1,0],[1,1]]],
  ['保温杯',0x389989,[[0,0],[1,0],[2,0]]],
  ['午睡毯',0x8a69ae,[[0,0],[1,0]]]
 ];
 // Enumerate only distinct quarter turns. Remember the translation required
 // to rotate a model about its origin and align it with the occupied squares.
 function rotations(shape){
  const options=[];
  for(let r=0;r<4;r++){
   const xs=shape.map(p=>p[0]),ys=shape.map(p=>p[1]);
   const dx=-Math.min(...xs),dy=-Math.min(...ys);
   const cells=shape.map(([x,y])=>x+dx+4*(y+dy)).sort((a,b)=>a-b);
   const mask=cells.reduce((bits,i)=>bits|1<<i,0);
   if(!options.some(o=>o.mask===mask)){
    options.push({r,dx,dy,cells,mask,w:Math.max(...xs)+dx+1,h:Math.max(...ys)+dy+1})
   }
   shape=shape.map(([x,y])=>[-y,x])
  }
  return options
 }
 const turns=pieces.map(p=>rotations(p[2]));
 const fits=turns.map(options=>options.flatMap((pose,turn)=>{
  const a=[];
  for(let row=0;row<=4-pose.h;row++)for(let col=0;col<=4-pose.w;col++){
   a.push({turn,row,col,mask:pose.mask<<(row*4+col)})
  }
  return a
 }));
 // There are 24 complete tilings. Test the remaining space only when placing
 // an item or requesting a hint, so even a bad first move can't strand a run.
 function canFinish(mask,left){
  if(!left.length)return mask===65535;
  const [id,...rest]=left;
  return fits[id].some(p=>!(p.mask&mask)&&canFinish(mask|p.mask,rest))
 }
 function create({T,kit,root,seed=1,site='紫荆公寓'}){
  const {box,cyl,ring,ball,rod,pick,label}=kit;
  const unit=.386,cx=-.883,X=i=>cx+(i-1.5)*unit,Z=j=>(j-1.5)*unit,top=1.061;
  const slate=0x374963,tan=0xc68b60,blue=0x547792;
  kit.view({target:[0,1.08,0],width:4.78,distance:5.23,elevation:61});
  kit.barrier(-2.49,2.49,-1.31,1.31);
  const group=(parent,name,x=0,y=0,z=0)=>{
   const o=new T.Group();o.name=name;o.position.set(x,y,z);parent.add(o);return o
  };
  const tag=(g,txt,x,y,z,w,h,bg,fg=ivory)=>{
   const o=label(g,txt,x,y,z,w,h,bg,fg);o.rotation.x=-pi/2;return o
  };
  const lit=color=>new T.MeshBasicMaterial({color,toneMapped:false});
  // One batch for the fixed joinery. Objects handled by the player stay separate.
  const furniture=[],pivot=new T.Object3D();
  function part(x,y,z,w,h,d,color,yaw=0,rx=0){
   pivot.position.set(x,y,z);pivot.rotation.set(rx,yaw,0);pivot.scale.set(w,h,d);pivot.updateMatrix();
   furniture.push([pivot.matrix.clone(),color])
  }
  // Two dorm bunks, sliding cabinets, linen, ladders, cubbies, and slippers
  // are visible beyond the main table when switching to walk-around mode.
  for(const s of [-1,1]){
   const x=5.88*s,quilt=s<0?blue:0x478d82;
   kit.barrier(x-1.16,x+1.16,-4.68,1.43);
   for(const side of [-1,1])for(const z of [-4.45,1.21]){
    part(x+side*.951,1.574,z,.089,3.167,.084,slate)
   }
   for(const y of [.47,2.1]){
    part(x,y,-1.62,1.959,.17,5.712,tan);
    part(x,y+.189,-1.62,1.846,.201,5.593,ivory);
    part(x,y+.351,-1.02,1.818,.191,4.318,quilt);
    for(let j=0;j<3;j++)part(x,y+.454,.611+.15*j,1.833,.024,.068,ivory);
    ball(root,x,y+.389,-3.78,.24,paper).scale.set(.713,.187,.434);
    part(x-.948*s,y+.67,-2.48,.052,.062,3.992,slate);
    for(let j=0;j<5;j++)part(x-.948*s,y+.384,-4.407+.954*j,.049,.586,.058,slate)
   }
   for(let j=0;j<6;j++)part(x-.97*s,.25+j*.404,.734,.101,.061,.861,slate);
   part(x-.963*s,1.071,.31,.086,2.172,.083,slate);
   for(let j=0;j<2;j++){
    const u=x-.312+j*.584;
    part(u,.111,1.767,.431,.152,.782,quilt,.104);
    part(u,.249,1.609,.457,.159,.306,ivory,.104)
   }
   const a=4.27*s;
   kit.barrier(a-1.047,a+1.047,-6.2,-4.743);
   part(a,1.63,-5.47,1.99,3.263,1.367,walnut);
   for(const t of [-1,1]){
    part(a+t*.475,1.626,-4.761,.904,3.141,.076,tan);
    part(a+t*.167,1.516,-4.669,.057,.562,.089,brass);
    for(let j=0;j<4;j++)part(a+t*.475,2.962-j*.082,-4.719,.573,.034,.027,walnut)
   }
  }
  // Desk and school supplies. Keep all props outside the interactive lid.
  part(0,.886,0,4.787,.125,2.424,walnut);
  for(let j=0;j<10;j++)part(0,.947,(j-4.5)*.239,4.759,.031,.236,[0xc99365,0xc38e63,0xc68e62][j%3]);
  for(const s of [-1,1])for(const k of [-1,1])part(2.227*s,.421,k*1.021,.135,.841,.125,walnut);
  for(const x of [-1.28,1.28]){
   kit.barrier(x-.569,x+.569,-2.497,-1.321);
   part(x,.486,-1.88,1.033,.138,1.061,spruce);
   part(x,1.096,-2.359,.967,.61,.087,tan);
   for(const s of [-1,1])for(const t of [-1,1])part(x+.432*s,.471-t*.183,-1.88+.45*t,.066,t<0?1.309:.61,.066,slate)
  }
  // Tea, a hand-thrown mug, a coaster and a teaspoon.
  cyl(root,-2.086,.974,.539,.242,.242,.021,walnut);
  cyl(root,-2.086,1.134,.539,.166,.127,.302,0xe2b583);
  cyl(root,-2.086,1.286,.539,.148,.147,.01,0x723e25);
  ring(root,-2.265,1.137,.539,.083,.022,0xe2b583);
  rod(root,[-2.038,1.285,.573],[-1.935,1.494,.699],.011,slate);
  // A succulent, handwritten notes, a pen, and a braided charging lead.
  cyl(root,2.081,1.107,-.779,.217,.148,.282,0xb7654d);
  cyl(root,2.081,1.252,-.779,.206,.221,.044,walnut);
  for(let j=0;j<14;j++){
   const angle=j*2.4,r=j<8?.153:.07;
   const leaf=ball(root,2.081+r*Math.sin(angle),1.334+(j<8?0:.068),-.779+r*Math.cos(angle),.08,j%2?0x499679:0x78ae71);
   leaf.scale.set(.061,.142,.049);leaf.rotation.set(j<8?1.038:.444,angle,0,'YXZ')
  }
  for(const s of [-1,1])part(-2.053,.984,-.35+s*.116,.488,.031,.398,s<0?0xffdfa5:0xfbd080,.154*s);
  const note=tag(root,'别忘了卡！',-2.043,1.005,-.208,.419,.098,'transparent',walnut);note.rotation.z=.154;
  rod(root,[-2.228,1.018,-.583],[-1.909,1.018,-.335],.021,blue);
  part(2.09,1.004,.552,.313,.078,.583,navy,.116);
  part(2.09,1.048,.552,.263,.015,.48,0x3b827f,.116);
  const wire=new T.CatmullRomCurve3([[2.053,1.013,.841],[2.064,1.008,1.05],[2.368,.997,1.074],[2.444,.816,.91],[2.39,.59,.363]].map(p=>new T.Vector3(...p)));
  root.add(new T.Mesh(new T.TubeGeometry(wire,28,.012,6),new T.MeshPhongMaterial({color:ivory})));
  tag(root,'返乡行李  /  '+String(site).slice(0,15),.89,.977,-1.024,1.551,.155,'#ffedc4','#593e30');
  // Folding case: stitched binding, hinges, wheels, combination lock, handle.
  for(const s of [-1,1]){
   const x=-s*cx;
   part(x,1.009,0,1.696,.091,1.698,spruce);
   for(const k of [-1,1]){
    part(x+k*.812,1.06,0,.073,.175,1.679,spruce);
    part(x+k*.812,1.151,0,.025,.016,1.651,brass);
    part(x,1.06,k*.813,1.574,.175,.069,spruce);
    part(x,1.151,k*.813,1.623,.016,.024,brass);
    for(let j=-9;j<=9;j++)part(x+j*.083,1.149,k*.837,.038,.009,.009,ivory)
   }
   part(x,1.056,0,1.541,.01,1.54,0x1c3037);
   part(0,1.066,s*.464,.147,.071,.241,brass);
   part(0,1.065,s*.462,.037,.086,.318,walnut);
   part(cx+.272*s,1.061,.891,.085,.071,.168,leather);
   cyl(root,-1.764,1.038,.601*s,.068,.068,.102,navy)
  }
  part(cx,1.061,.972,.617,.083,.087,leather);
  part(cx,1.095,-.891,.331,.141,.086,slate);
  for(let k=-1;k<=1;k++)part(cx+k*.071,1.132,-.897,.049,.091,.097,brass);
  const batch=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshPhongMaterial({shininess:16}),furniture.length);
  furniture.forEach(([m,c],i)=>{batch.setMatrixAt(i,m);batch.setColorAt(i,new T.Color(c))});
  batch.castShadow=batch.receiveShadow=true;root.add(batch);
  const yes=0x92e7bf,no=0xff9173,gold=lit(brass);
  const squares=Array.from({length:16},(_,i)=>{
   const m=box(root,X(i%4),top+.014,Z(i>>2),unit-.013,.027,unit-.013,lit(0x4e6264));
   m.name='箱格'+i;pick(m,'case'+i);return m
  });
  const marker=ring(root,0,top+.036,0,.111,.017,gold);marker.rotation.x=-pi/2;
  marker.name='定位圈';
  const edge=box(root,0,top+.039,0,.155,.009,.027,navy);
  // Model each item in grid units; use the same geometry on the list and
  // in the packed case to keep orientation, colour and silhouette consistent.
  function model(i){
   const [name,col,shape]=pieces[i],g=group(root,name);
   const b=(...args)=>box(g,...args);
   const tube=(x,y,z,w,r,color)=>{cyl(g,x,y,z,r,r,w,color,20).rotation.z=pi/2};
   for(const [x,z] of shape){
    b(x,.059,z,.928,.118,.928,col);
    if(shape.some(([u,v])=>u===x+1&&v===z))b(x+.5,.059,z,.08,.115,.925,col);
    if(shape.some(([u,v])=>u===x&&v===z+1))b(x,.059,z+.5,.926,.115,.08,col)
   }
   if(i===0){
    b(1,.173,.469,.86,.131,1.79,0x4356a2);
    b(1,.174,-.007,2.691,.133,.736,0x4356a2);
    for(const s of [-1,1]){
     b(1+1.272*s,.176,0,.126,.149,.748,ivory);
     b(1+.403*s,.229,.931,.061,.045,.844,ivory)
    }
    ring(g,1,.244,-.231,.156,.034,ivory).rotation.x=-pi/2;
    tag(g,'马杯',1,.253,.374,.663,.335,'transparent');
    tag(g,'08',1,.253,.818,.533,.417,'transparent')
   }else if(i===1){
    for(let k=0;k<2;k++){
     const y=.131+k*.144;
     b(.5,y,.5,1.438,.04,1.731,k?0x894828:navy);
     b(.5,y+.066,.5,1.385,.094,1.675,paper);
     b(.5,y+.125,.5,1.438,.038,1.731,k?0x894828:navy);
     b(-.188,y+.067,.5,.069,.148,1.738,k?0x894828:navy)
    }
    b(.976,.43,.512,.083,.036,1.765,brass);
    tag(g,'高等数学',.406,.427,.066,.918,.33,'transparent',paper);
    tag(g,'∫',.402,.427,.664,.685,.581,'transparent',brass)
   }else if(i===2){
    tube(.686,.364,0,1.175,.266,0xb92c50);
    tube(.99,.365,0,.638,.311,paper);
    tube(.088,.357,0,.603,.152,navy);
    tube(1.344,.366,0,.087,.296,slate);
    b(1,.247,.818,.385,.286,.989,ivory);
    b(1,.393,.842,.144,.084,.226,0xc24a62);
    for(let j=0;j<3;j++)b(.871+j*.109,.679,.005,.034,.031,.24,slate)
   }else if(i===3){
    tube(.766,.397,0,2.167,.29,0x206661);
    tube(2.059,.38,0,.539,.246,ivory);
    for(const x of [-.247,1.784])tube(x,.397,0,.108,.31,brass);
    tube(1.147,.392,0,.485,.306,0xd1e2c7);
    b(2.046,.39,.321,.454,.082,.073,ivory);
    for(const x of [1.873,2.225])b(x,.39,.26,.082,.081,.173,ivory)
   }else{
    tube(.499,.406,0,1.726,.302,0xe2b4d3);
    for(const x of [.03,.971]){
     tube(x,.407,0,.174,.327,0x693d74);
     b(x,.726,0,.229,.065,.174,brass)
    }
    for(const x of [.384,.529,.674])tube(x,.406,0,.047,.309,ivory);
    for(const s of [-1,1]){
     const r=ring(g,.499+s*.867,.406,0,.188,.03,0x8b5882);
     r.rotation.y=pi/2
    }
   }
   return g
  }
  let random=seed>>>0;
  function roll(n){random=Math.imul(1664525,random)+1013904223>>>0;return Math.floor((random/4294967296)*n)}
  const order=pieces.map((_,i)=>i);
  for(let i=order.length-1;i>0;i--){
   const j=roll(i+1);[order[i],order[j]]=[order[j],order[i]]
  }
  const list=pieces.map(([name,col],i)=>{
   const g=model(i),mini=g.clone(),z=-.642+order.indexOf(i)*.253;
   g.visible=false;
   const row=group(root,'清单'+name,.884,1.068,z);
   pick(row,'item'+i);
   box(row,0,.007,0,1.461,.014,.229,navy);
   box(row,-.699,.016,0,.055,.02,.219,col);
   row.add(mini);
   tag(row,name,.131,.021,0,.86,.209,'transparent');
   const dot=cyl(row,.644,.025,0,.051,.054,.027,lit(0xa89a7c));
   const check=tag(row,'✓',.646,.048,0,.111,.119,'transparent',navy);
   return {g,mini,dot,check,z,turn:roll(turns[i].length),placed:false,age:0}
  });
  const cursor=box(root,.883,1.07,0,1.515,.008,.251,gold);
  for(const [name,x,color,token] of [['旋转',.487,spruce,'spin'],['室友提示',1.245,leather,'advice']]){
   const m=tag(root,name,x,1.084,.641,.681,.223,color);
   pick(m,token)
  }
  const straps=[-1,1].map(s=>{
   const g=group(root,'行李绑带',cx+.604*s,1.147,0);
   for(const k of [-1,1]){
    box(g,0,.124,k*.729,.053,.016,.284,leather).rotation.x=k*1.075;
    box(g,0,.012,k*.802,.083,.031,.042,brass)
   }
   box(g,0,.249,0,.053,.016,1.328,leather);
   box(g,0,.263,.048*s,.084,.021,.117,brass);
   box(g,0,.273,.048*s,.054,.011,.067,walnut);
   return g
  });
  let mask=0,current=order[0],row=0,col=0,misses=0,streak=0,tips=0,packed=0,celebrate=0,helping=false;
  const possible=()=>fits[current].find(p=>p.turn===list[current].turn&&p.row===row&&p.col===col);
  const pose=()=>turns[current][list[current].turn];
  const remaining=()=>order.filter(i=>i!==current&&!list[i].placed);
  function move(x,y){
   const a=pose();
   row=Math.max(0,Math.min(4-a.h,y));col=Math.max(0,Math.min(4-a.w,x-a.cells[0]))
  }
  function assist(){
   const left=remaining();
   const p=fits[current].find(p=>!(p.mask&mask)&&canFinish(p.mask|mask,left));
   list[current].turn=p.turn;col=p.col;row=p.row;
   if(!helping)tips++;
   helping=true;streak=0;return '室友留好了空位'
  }
  function place(){
   const p=possible();
   if((mask&p.mask)||!canFinish(mask|p.mask,remaining())){
    misses++;
    if(++streak>=2)return assist();
    return p.mask&mask?'叠在一起了':'会留死角，换个位置'
   }
   const item=list[current],a=pose(),name=pieces[current][0];
   item.g.visible=item.placed=true;item.g.scale.setScalar(unit);
   item.g.rotation.y=-a.r*pi/2;item.g.position.set(X(col+a.dx),top+.034,Z(row+a.dy));
   mask|=p.mask;packed++;streak=0;helping=false;
   if(packed===pieces.length)return '全部装好 · 一路顺风';
   current=remaining()[0];row=col=0;
   return name+' 已收好'
  }
  return {update(dt=0,input={}){
   let flash='';
   if(dt>0&&packed<pieces.length){
    const hit=input.hit;
    if(hit==='advice')flash=assist();
    else if(/^item[0-4]$/.test(hit)){
     const i=Number(hit.slice(4));
     if(!list[i].placed){current=i;row=col=0;helping=false}
     else flash='这件已经收好了'
    }else if(input.alt||hit==='spin'){
     const t=list[current],x=col+pose().cells[0];
     t.turn=(t.turn+1)%turns[current].length;
     if(turns[current].length===1)flash='方形课本无需旋转';
     else helping=false;
     move(x,row)
    }else if(/^case(?:[0-9]|1[0-5])$/.test(hit)){
     const i=Number(hit.slice(4));
     move(i%4,i>>2);flash=place()
    }else if(input.action)flash=place();
    else if(input.tapX||input.tapY){
     move(col+pose().cells[0]+(input.tapX||0),row-(input.tapY||0));
     helping=false
    }
   }
   const complete=packed===pieces.length;
   if(complete)celebrate=Math.min(1,celebrate+dt*1.5);
   const candidate=possible(),ready=!complete&&!(candidate.mask&mask);
   const anchor=col+pose().cells[0];
   marker.visible=edge.visible=cursor.visible=!complete;
   marker.position.set(X(anchor),top+.036,Z(row));
   edge.position.set(X(anchor),top+.039,Z(row));cursor.position.z=list[current].z;
   for(const [i,m] of squares.entries())m.material.color.setHex(!complete&&(candidate.mask&(1<<i))?(ready?yes:no):0x4e6264);
   for(const [i,item] of list.entries()){
    const active=i===current&&!complete;
    const a=active?pose():turns[i][0],k=.206/Math.max(2,a.h);
    item.mini.rotation.y=-a.r*pi/2;item.mini.scale.setScalar(k);
    item.mini.position.set(-.448+(a.dx-(a.w-1)*.5)*k,.018,(a.dy-(a.h-1)*.5)*k);
    item.dot.material.color.setHex(item.placed?green:active?brass:0xa89a7c);item.check.visible=item.placed;
    if(item.placed){
     item.age=Math.min(1,item.age+dt*3.7);
     item.g.position.y=top+.034+.235*(1-item.age)**2
    }
   }
   for(const strap of straps){
    strap.visible=celebrate>.47;
    strap.scale.z=Math.max(.001,(celebrate-.47)/.53)
   }
   return {hint:complete?'收纳完成 · 一路顺风':'收纳 '+pieces[current][0]+' · '+(anchor+1)+' 列 '+(row+1)+' 行',
    detail:complete?'五件行李都装好了':helping?'室友指好了位置，直接装箱':ready?'点箱格放置 · 金圈是定位格':'红色表示重叠，移动或旋转',
    metric:misses+' 次调整',count:packed,total:pieces.length,ready,flash,finish:celebrate===1?'win':'',
    score:Math.max(350,1470-28*misses-65*tips),summary:'收好五件行李 · 调整 '+misses+' 次 · 求助 '+tips+' 次'}
  }}
 }
 return {title:'行李拼箱',site:'紫荆公寓',objective:'将五件行李拼进 4 × 4 的箱格',
  help:'照清单装箱，也可点右侧物品换顺序。移动绿色轮廓，旋转避开红色重叠。点箱格可按金圈定位并放入。遇到死角会退回，连续两次不合适，室友会帮你摆好位置。',
  primary:'装箱',alternate:'旋转',unit:'件',start:'整理行李',keys:'WASD 移动　F 旋转　空格 装箱',create}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=PackingRoom;
