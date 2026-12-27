'use strict';
// Three courses, three days, three periods. A session can trade slots with
// any other unlocked session. Every valid timetable is a winning solution.
const CourseRoom=(()=>{
 const list=(n,f)=>Array.from({length:n},(_,i)=>f(i));
 const row=i=>Math.floor(i/3),col=i=>i%3;
 const schedules=[];
 for(let k=0;k<3;k++)for(const a of [1,2])for(const b of [1,2])
  schedules.push(list(9,i=>(k+a*row(i)+b*col(i))%3));
 const swap=(slots,a,b)=>{[slots[a],slots[b]]=[slots[b],slots[a]]};
 // Resolve two-way trades before three-way cycles. With three subjects this
 // minimizes the swap count. Recompute after a trade so a hint can change
 // its target schedule if the player is closer to another legal solution.
 function route(slots,goal){
  const work=slots.slice(),steps=[];
  for(let i=0;i<9;i++){
   if(work[i]===goal[i])continue;
   let j=work.findIndex((v,k)=>v===goal[i]&&goal[k]===work[i]);
   if(j<0)j=work.findIndex((v,k)=>v===goal[i]&&goal[k]!==v);
   steps.push([i,j]);swap(work,i,j)
  }
  return steps
 }
 function puzzle(seed,advanced){
  let state=Math.abs(seed||1)%2147483647||1;
  const rand=n=>Math.floor(n*((state=state*16807%2147483647)/2147483647));
  const shuffle=a=>{
   for(let i=a.length-1;i>0;i--)swap(a,i,rand(i+1));
   return a
  };
  const courseNames=shuffle(['微积分','线性代数','建筑史','电路原理','大学物理','写作','运动训练','国画','程序设计']).slice(0,3);
  const base=schedules[rand(12)],positions=shuffle(list(9,i=>i));
  const first=positions.shift(),pins=[first];
  if(advanced){
   // Off-axis pins with different courses force one unique Latin square.
   const second=positions.findIndex(i=>row(i)!==row(first)&&col(i)!==col(first)&&base[i]!==base[first]);
   pins.push(positions.splice(second,1)[0])
  }
  const goals=schedules.filter(s=>pins.every(i=>s[i]===base[i]));
  const best=slots=>goals.map(g=>route(slots,g)).reduce((a,b)=>a.length<=b.length?a:b);
  let slots=base.slice(),optimal=1;
  swap(slots,positions[0],positions.find(i=>base[i]!==base[positions[0]]));
  for(let k=0;k<32&&optimal<(advanced?4:3);k++){
   const mix=shuffle(positions.map(i=>base[i])),s=base.slice();
   positions.forEach((p,j)=>s[p]=mix[j]);
   const d=best(s).length;
   if(d>optimal){slots=s;optimal=d}
  }
  return {courseNames,slots,pins,best,optimal}
 }
 function create({T,root,kit,seed,site='教学楼'}){
  const {box,cyl,ball,rod,label,pick,barrier}=kit;
  const {courseNames,slots,pins,best,optimal}=puzzle(seed,/六教/.test(site));
  const brass=0xd4a05a,oak=0xc49360,walnut=0x824d36,ink=0x23303f,cream=0xf2e5c4;
  const lit=color=>new T.MeshBasicMaterial({color});
  const active=lit(0xffd269),held=lit(0xfff6d1),tip=lit(0x7cdcff),green=lit(0x6ce0ad),off=lit(0x47746a);
  const group=(parent,name,x,y,z)=>{
   const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g
  };
  kit.view({target:[0,3.12,-1.6],distance:14.8,width:14.5,elevation:14});
  const board=group(root,'选课黑板',0,3.12,-1.6);
  board.rotation.x=-14*Math.PI/180;
  const X=i=>(col(i)-1)*2.66,Y=i=>1.03-row(i)*1.28;

  // Static joinery and the desks are batched separately from moving magnets.
  function furniture(parent,build){
   const data=[],matrix=new T.Matrix4(),tint=new T.Color();
   build((...args)=>data.push(args));
   const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshPhongMaterial({shininess:21}),data.length);
   data.forEach(([x,y,z,w,h,d,c],i)=>{
    mesh.setMatrixAt(i,matrix.makeScale(w,h,d).setPosition(x,y,z));mesh.setColorAt(i,tint.setHex(c))
   });
   parent.add(mesh)
  }
  furniture(board,part=>{
   part(0,0,0,11.76,5.28,.25,walnut);
   part(0,0,.145,11.42,4.99,.064,0x143e3c);
   for(const s of [-1,1]){
    part(0,s*2.53,.155,11.57,.04,.06,brass);
    part(5.75*s,0,.155,.04,4.99,.06,brass);
    part(4.05*s,-.07,.186,.02,4.53,.015,0x90ada2)
   }
   for(let i=0;i<4;i++)part(0,1.67-1.28*i,.186,10.89,.023,.016,0x90ada2);
   part(0,-2.51,.41,11.65,.095,.65,oak);
   for(let i=0;i<6;i++)part(2.84+i*.35,-2.416,.51,.221,.082,.073,[cream,0xe8c982,0xf39a99][i%3]);
   part(-3.72,-2.404,.47,.88,.127,.29,ink);
   part(-3.72,-2.315,.47,.91,.063,.29,brass)
  });
  furniture(root,part=>{
   for(const s of [-1,1]){
    part(s*4.85,2.64,-2.34,.19,5.22,.18,ink);
    part(s*4.85,.155,-1.78,.29,.137,2.62,ink);
    for(const t of [-1,1])part(s*4.85,.067,-1.78+t*1.2,.36,.134,.28,brass);
    for(let i=0;i<3;i++){
     const x=s*5.75,z=2.1+i*1.95;
     part(x,.91,z,3.44,.125,1.03,oak);
     part(x,.755,z-.354,3.21,.24,.084,walnut);
     for(const t of [-1,1]){
      part(x+1.44*t,.422,z,.091,.843,.64,ink);
      part(x+.79*t,.47,z+.84,1.11,.101,.66,walnut);
      part(x+.79*t,.21,z+.84,.118,.426,.151,ink);
      part(x+.79*t,.72,z+1.17,1.09,.38,.091,walnut)
     }
     part(x+.59,.996,z,.83,.044,.607,cream);
     part(x+.59,1.031,z,.85,.029,.61,[0xaf5346,0x2d506b,0x587a66][i]);
     barrier(x-1.81,x+1.81,z-.67,z+1.32)
    }
   }
  });
  barrier(-6.03,6.03,-3.19,-.39);
  for(const s of [-1,1])rod(root,[4.85*s,.17,-.58],[4.85*s,2.85,-2.34],.067,brass);
  label(board,'课  表',-4.85,2.08,.21,1.23,.54,'transparent','#ffe3a2');
  label(board,'验  收',4.85,2.08,.21,1.23,.54,'transparent','#ffe3a2');
  const days=['周一','周二','周三'],periods=['上午','午后','傍晚'];
  const lines=list(6,i=>i<3?[3*i,3*i+1,3*i+2]:[i-3,i,i+3]);
  const indicators=lines.map((line,i)=>{
   const a=line[0],x=i<3?4.84:X(a)+.93,y=i<3?Y(a):2.06;
   label(board,i<3?periods[i]:days[i-3],i<3?-4.85:X(a),y,.21,1.4,.61,'transparent','#f3efda');
   const lamp=ball(board,x,y,.24,.152,off);
   const tick=label(board,'✓',x,y,.523,.49,.46,'transparent','#173830');
   return {lamp,tick}
  });
  const colors=[0x984562,0x3b619b,0x97532b],faces=['#9e3d57','#294e88','#915026'];
  const border=list(9,i=>{
   const x=X(i),y=Y(i);
   const frame=box(board,x,y,.207,2.583,1.197,.04,off);
   label(board,i+1,x-1.019,y,.372,.344,.453,'transparent','#fff9c8');
   box(board,x-.997,y,.289,.411,.982,.136,ink);
   const hit=box(board,x,y,.48,2.56,1.204,.19,new T.MeshBasicMaterial({visible:false}));
   hit.name='slot'+i;pick(hit,hit.name);
   if(pins.includes(i)){
    cyl(board,x-1.002,y+.316,.422,.099,.099,.12,brass).rotation.x=Math.PI/2;
    ball(board,x-1.002,y+.316,.506,.108,active);
   }
   return frame
  });
  const cards=slots.map((n,i)=>{
   const g=group(board,courseNames[n],X(i),Y(i),.245);
   box(g,.204,0,.066,2.003,1.032,.126,colors[n]);
   label(g,courseNames[n],.144,0,.136,1.675,.724,faces[n],'#fffcf5');
   box(g,.136,-.409,.137,1.53,.026,.011,cream);
   return g
  });
  const litLines=()=>lines.map(([a,b,c])=>slots[a]!==slots[b]&&slots[b]!==slots[c]&&slots[c]!==slots[a]);
  let flags=litLines(),cursor=4,selected=-1,suggestion=null,hints=0,moves=0,t=0,flight=null;
  const tag=i=>(i+1)+' 号';
  function update(dt,key={}){
   let flash='';
   if(dt&&flight){
    flight.time+=dt;
    if(flight.time>=.39){
     swap(slots,flight.a,flight.b);swap(cards,flight.a,flight.b);
     flags=litLines();flight=null;
     if(flags.every(Boolean))flash='课表已通过！'
    }
   }else if(dt&&!flags.every(Boolean)){
    t+=dt;
    const hit=/^slot[0-8]$/.test(key.hit)?Number(key.hit.slice(4)):-1;
    if(hit>=0)cursor=hit;
    else if(key.tapX||key.tapY)cursor=(col(cursor)+(key.tapX||0)+3)%3+3*((row(cursor)-(key.tapY||0)+3)%3);
    if(key.alt){
     if(!suggestion){suggestion=best(slots)[0];hints++}
     if(!suggestion.includes(selected))selected=-1
    }else if(key.action||hit>=0){
     if(pins.includes(cursor))flash='金钉固定，换一张吧';
     else if(cursor===selected)selected=-1;
     else if(selected<0)selected=cursor;
     else if(slots[cursor]===slots[selected])flash='同一门课无须交换';
     else{
      moves++;flight={a:selected,b:cursor,time:0};selected=-1;suggestion=null
     }
    }
   }
   const count=flags.filter(Boolean).length,done=count===6;
   indicators.forEach(({lamp,tick},i)=>{
    lamp.material=flags[i]?green:off;lamp.scale.setScalar(flags[i]?.267:.152);tick.visible=flags[i]
   });
   cards.forEach((g,i)=>{
    const from=flight&&(i===flight.a||i===flight.b);
    const to=from?flight.a+flight.b-i:i;
    const k=from?T.MathUtils.smoothstep(flight.time/.39,0,1):0;
    const rise=Math.sin(Math.PI*k);
    const lifted=from&&i===flight.a,heldDepth=i===selected ? .186+.024*Math.sin(5*t) : 0;
    g.position.set(X(i)+(X(to)-X(i))*k,Y(i)+(Y(to)-Y(i))*k,.245+heldDepth+rise*(lifted?1.25:.48));
    g.rotation.y=rise*(lifted ? .287 : -.287);
    border[i].material=done?green:i===selected?held:i===cursor?active:suggestion?.includes(i)?tip:off
   });
   const ready=!flight&&!done&&selected>=0&&!pins.includes(cursor)&&slots[cursor]!==slots[selected];
   const help=suggestion&&'建议交换 '+tag(suggestion[0])+' 和 '+tag(suggestion[1]);
   return {count,total:6,ready,metric:moves+' 步',flash,finish:done?'win':'',
    hint:done?'三天课程排妥':flight?'调课中':tag(cursor)+' · '+courseNames[slots[cursor]]+(pins.includes(cursor)?'（固定）':''),
    detail:done?'每天、每时段均不重复':help||(selected>=0?'已选 '+tag(selected)+'，再选另一门课交换':'两两换课，让每行每列都不重样'),
    primary:selected<0?'选课':cursor===selected?'取消':'交换',
    summary:'最少 '+optimal+' 步 · 实际 '+moves+' 步 · 提示 '+hints+' 次',
    score:Math.max(120,1200-60*Math.max(0,moves-optimal)-80*hints)}
  }
  return {update}
 }
 return {title:'自主排课',site:'教学楼',objective:'交换课程牌，让课表的每行每列都不重样',
  help:'三门课每天各上一次，三天轮换时段。点两块牌子互换，再点原牌取消。金钉固定的牌不能动。排对的行和列会亮绿灯，试试用最少步数点亮六盏灯！',
  primary:'选课',alternate:'提示',unit:'灯',start:'开始选课',keys:'WASD 选格　空格 选课 / 交换　F 提示',create}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=CourseRoom;
