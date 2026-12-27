'use strict';

function createDoublesUI({L,T,state,weather,model,traits,btn,strong,img,rows,fx,save,modal,sheet,explore}){
 const D=Doubles,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const alive=(b,i)=>b.units[i].hp>0;
 const fieldNames=['春','夏','秋','冬','四时'];
 const readWeather=()=>weather?.()??'sunny';
 const box=(title,sub,body,kind='large')=>sheet('pairs',title,sub,body,kind+' pairSheet');
 const name=id=>L.name(id,15),school=id=>L.book[id].dept;
 const support=id=>D.powers[L.department(id)][1];
 const agent=u=>u.shiny?'✧ '+u.name:u.name;
 const number=n=>String(n).padStart(2,'0');
 const get=selector=>document.querySelector('.pairStage '+selector);
 const card=id=>img(id)+'<span><b>'+name(id)+'</b><small>'+school(id)+' · '+L.book[id].talent[0]+'</small></span>';
 let scene,battle,match,mode,lineup,options,editSlot,active,target,orders,committed,playing=false;
 function hub(){
  mode='hub';match=null;
  const records=state().pairRecords??[];
  box('院系双打','两人并肩　/　已胜 '+records.filter(Boolean).length+' / 21',
   '<p>从队伍或候补选两位搭档，已结契的神兽也能上场。全员按 Lv.15 参赛。每位主任首胜得 2 学分和 4 餐点。不消耗体力和餐食，不影响院徽。</p>'+
   '<div class="pairList">'+rows(L.departments,b=>{
    const id=b.id,d=D.challenge(L,id),record=records[id];
    return btn('pairs:'+id,'<em>'+number(id+1)+'</em>'+img(id)+'<span><b>'+b.dept+'系主任</b><small>搭档 · '+school(d.ids[1])+'</small></span><strong>'+(record?record+' 回合':'挑战 ›')+'</strong>',record?'pairBeat':'')
   })+'</div>')
 }
 function choose(m,keep=false){
  const s=state();
  match={...m,ids:D.foes(m)};
  delete match.ally;
  options=s.xp.map((x,i)=>i).filter(i=>D.eligible(s,i));
  const score=i=>Math.max(...match.ids.map(j=>L.factor(i,j)))-.34*Math.max(...match.ids.map(j=>L.factor(j,i)));
  options.sort((a,b)=>score(b)-score(a)||a-b);
  if(!keep){
   lineup=[...new Set([...s.party.filter(i=>options.includes(i)),...options])].slice(0,2);
   editSlot=0
  }
  draft()
 }
 function draft(){
  mode='draft';
  const boss=match.legend!=null;
  const w=match.weather??readWeather();
  const enemies=rows(match.ids,(id,i)=>'<div class="pairFace">'+img(id)+'<span><b>'+(match.names?.[i]??name(id))+'</b><small>'+school(id)+' · '+support(id)+'</small></span></div>');
  const mates=rows([0,1],i=>{
   const id=lineup[i];
   const label=id==null?'空位':card(id);
   return btn('pairSlot:'+i,'<em>'+(i+1)+'</em>'+label,editSlot===i?'pairChosen':'')
  });
  const two=lineup.length===2;
  const hint=two?D.link(L,...lineup.map(id=>({id})))+'　·　'+lineup.map(support).join(' / '):'至少需要两位有体力的搭档。请先招募或到食堂补给。';
  const bench=ids=>'<div class="pairBench">'+rows(ids,id=>{
   const slot=lineup.indexOf(id),t=traits?.(id),entry=L.book[id];
   const trait=entry.legend!=null?entry.ult:t?.nature;
   return btn('pairPick:'+id,img(id)+'<span><b>'+(t?.shiny?'✧ ':'')+name(id)+'</b><small>'+school(id)+'　'+support(id)+'</small>'+
    '<small>'+(trait?trait+' · ':'')+entry.talent[0]+'</small></span><em>'+(slot<0?match.ids.map(i=>'×'+L.factor(id,i)).join(' / '):slot+1+' 号')+'</em>',slot<0?'':'pairChosen')
  })+'</div>';
  const guardians=options.filter(id=>L.book[id].legend!=null),others=options.filter(id=>L.book[id].legend==null);
  box(match.title,(boss?(match.legend===4?'地宫决战':fieldNames[match.legend]+'之试炼'):'双打配队')+'　 /　全员 Lv.15　·　'+D.fields[w][0],
   '<div class="pairDraft"><div><h3>对方阵容</h3><div class="pairRoster">'+enemies+'</div></div>'+
   '<div><h3>我方阵容</h3><div class="pairRoster">'+mates+'</div></div></div>'+
   '<div class="pairLaunch"><div><b>'+hint+'</b><small>点下方搭档替换 '+(editSlot+1)+' 号，点另一位搭档交换站位。倍率按对方顺序排列。</small></div>'+
   strong('pairStart','迎战　›',!two)+'</div>'+
   (guardians.length?'<h3>已结契的神兽</h3>'+bench(guardians)+(others.length?'<h3>校园同窗</h3>':''):'')+bench(others)+
   btn('pairBack',boss?'‹　返回传说':'‹　全部双打','link'))
 }
 function pick(id){
  if(!options.includes(id))return;
  const p=lineup.indexOf(id);
  if(p>=0){
   if(p!==editSlot&&lineup.length===2)lineup.reverse();
   else editSlot=p
  }
  else{
   lineup[editSlot]=id;editSlot^=1
  }
  const scroll=document.querySelector('.pairSheet .body').scrollTop;
  draft();document.querySelector('.pairSheet .body').scrollTop=scroll
 }
 function start(){
  battle=D.start(L,state(),lineup,match,readWeather(),traits);
  if(!battle)return;
  const b=battle;
  mode='battle';playing=false;
  modal('pairs','<section tabindex="-1" class="window pairStage">'+
   '<header class="pairRound"><h2>'+match.title+'</h2><b></b><span></span>'+btn('pairRules','战术')+btn('pairExit','撤退')+'</header>'+
   '<div class="pairPlan"></div><div class="pairViewport"><div class="pairFloat"></div></div>'+
   '<div class="pairMeters"></div><div class="pairConsole"></div>'+
   '<div class="pairMask" hidden></div></section>','pairOverlay');
  scene??=createPairStage(T,model,reduce);
  scene.mount(get('.pairViewport'),b,i=>command((i<2?'pairActive:':'pairTarget:')+i));
  reset()
 }
 function stageHeader(v){
  get('.pairRound b').textContent='第 '+v.round+' 回合';
  get('.pairRound span').textContent=D.fields[v.weather][0]+(v.duration?' · '+v.duration:'')+(battle.round>=8?' · 决胜':'')
 }
 function reset(){
  orders=[null,null];
  get('.pairConsole').style.minHeight='';
  select(alive(battle,0)?0:1)
 }
 function select(i){
  if(i<0||i>1||!alive(battle,i))return;
  active=i;
  const b=battle;
  const valid=[2,3].filter(j=>alive(b,j));
  const preferred=orders[i]?.to;
  target=valid.includes(preferred)?preferred:valid.sort((j,k)=>L.factor(b.units[i].id,b.units[k].id)-L.factor(b.units[i].id,b.units[j].id))[0];
  render()
 }
 function submit(kind){
  if(!D.available(battle,active,kind))return;
  orders[active]=['support','guard'].includes(kind)?{kind}:{kind,to:target};
  const other=active^1;
  if(alive(battle,other)&&!orders[other])select(other);
  else render()
 }
 function ready(){return orders.every((c,i)=>D.legal(battle,i,c))}
 function orderLabel(b,i,call){
  if(!call)return '待命';
  const target=call.to;
  return (call.kind==='support'?D.describe(b,i).label:D.names[call.kind])+(target==null?'':' → '+(target%2+1)+'号')
 }
 function renderMeters(v){
  stageHeader(v);
  get('.pairMeters').innerHTML=rows(v.units,(u,i)=>{
   const mine=i<2,op=mine?'pairActive':'pairTarget';
   const cmd=mine?orders[i]:(playing?committed:battle.plan)[i-2];
   const selected=!playing&&i===(mine?active:target);
   const desc=!u.hp?'已退场':orderLabel(battle,i,cmd);
   const status=u.hp?[u.chilled&&'寒霜',u.warded&&'门盾'].filter(Boolean).join(' · '):'';
   return btn(op+':'+i,'<span><em>'+(i%2+1)+'</em><b>'+agent(u)+'</b></span>'+
    '<i><i style="width:'+Math.ceil(100*u.hp/u.max)+'%"></i></i>'+
    '<small>'+u.hp+'/'+u.max+'　◆'+u.energy+'</small><strong>'+desc+'</strong>'+(status?'<span><small>'+status+'</small></span>':''),
    (mine?'pairHome':'pairAway')+(selected?' lit':''),!u.hp||playing)
  })
 }
 function render(){
  const b=battle,u=b.units[active],d=b.units[target],help=D.describe(b,active);
  renderMeters(b);
  scene.select(active,target);
  get('.pairPlan').innerHTML='<span>'+D.fields[b.weather][1]+'</span><b>'+b.links[0]+' · '+(b.round%2?'我方':'对方')+'先攻</b>';
  const gain=u.legend===1&&u.energy===0?3:u.family===6&&L.factor(u.id,d.id)?2:1;
  const moves=rows(D.moves,(kind,j)=>{
   const support=kind==='support',defend=kind==='guard';
   const title=support?help.label:kind==='ultimate'?u.ult??L.book[u.id].ult:D.names[kind];
   const allowed=D.available(b,active,kind);
   const hint=support?(u.cd?'冷却 '+u.cd:allowed?'协作 +1':'无队友'):defend?(u.cool?'冷却 1':'减伤 +2'):
    ['+'+gain,'−1','−3'][j]+'  ·  约'+D.preview(L,b,active,target,kind)+' 伤害';
   return btn('pairMove:'+kind,'<b>'+title+'</b><small>'+hint+'</small>',orders[active]?.kind===kind?'pairChosen':'',!allowed)
  });
  get('.pairConsole').innerHTML=
   '<div class="pairInstruction"><b>'+u.name+' → '+d.name+' ×'+L.factor(u.id,d.id)+'</b><span>'+help.label+' · '+help.text+'</span></div>'+
   '<div class="pairMoves">'+moves+'</div><div class="pairFoot">'+
   '<span>'+(ready()?'点我方修改指令，确认后按顺序结算。':'点对方选目标，再给 '+(active+1)+' 号选招。')+'</span>'+
   btn('pairHint','推荐指令')+strong('pairCommit','执行回合　›',!ready())+'</div>'
 }
 function playEvent(ev){
  const b=battle,u=b.units[ev.i];
  renderMeters(ev.after);
  const voice=(ev.combo?ev.combo+' · ':'')+ev.title+(ev.proc&&ev.proc!==ev.title?' · '+ev.proc:'')+(ev.splash?'　雷雨传导 −'+ev.splash:'');
  get('.pairPlan').innerHTML='<span>'+(ev.i<2?'我方':'对方')+'　'+agent(u)+'</span><b>'+voice+'</b>';
  const spot=get('.pairFloat');
  Object.assign(spot.style,scene.label(ev.to));
  spot.textContent=ev.hit!=null?(ev.hit?'−'+ev.hit:'无效'):ev.heal?'+'+ev.heal:'✦';
  spot.className='pairFloat '+(ev.hit?'loss':'gain');
  fx(ev.kind==='support'?'guard':ev.kind);
  return scene.play(ev)
 }
 async function commit(){
  if(playing||!ready())return;
  committed=battle.plan;
  const b=battle,events=D.turn(L,b,orders);
  if(!events.length)return;
  playing=true;
  get('.pairConsole').style.minHeight=get('.pairConsole').offsetHeight+'px';
  get('.pairConsole').innerHTML='<div class="pairPlayback" role="status">合击中　·　'+events.length+' 道指令</div>';
  for(const ev of events){
   await playEvent(ev);
  }
  playing=false;get('.pairFloat').textContent='';
  if(b.outcome)return finish();
  reset()
 }
 function finish(){
  mode='result';
  scene.unmount();
  const b=battle,s=state(),award=D.settle(s,b);
  let message='';
  if(award.win){
   if(match.legend!=null)message=match.onWin?.(s,b.round)||'守护兽认可了你们的默契。';
   else message=(award.first?'首次获胜　·　学分 +2　餐点 +4':award.best?'刷新最佳纪录':'已完成切磋')+'<br>最佳 '+award.rounds+' 回合　·　已胜 '+s.pairRecords.filter(Boolean).length+' / 21';
   save();fx('win')
  }else message='试着让被集火的同窗先防守，再由队友反击。<br>编队和体力已保留。';
  box(award.win?'双打胜利':'再来一局',match.title+'　 /　'+b.round+' 回合',
   '<div class="prize"><div class="pairVictors">'+rows(lineup,i=>img(i,'hero'))+'</div><h3>'+b.links[0]+'</h3><p>'+message+'</p>'+
   strong('pairBack',match.legend!=null?'返回四季传说':'全部院系双打')+btn('pairRetry','调整阵容再战','secondary')+btn('close','回到校园','link')+'</div>','narrow')
 }
 function back(){
  if(mode==='battle')scene.unmount();
  if(match?.legend!=null){
   const leave=match.back??explore;
   mode='';battle=null;match=null;leave()
  }else hub()
 }
 function dismiss(){
  if(mode==='battle'){
   if(playing)return;
   const mask=get('.pairMask');
   if(!mask.hidden){mask.hidden=true;return}
   return message(false)
  }
  mode='';battle=null;match=null;explore()
 }
 function message(tactics){
  const mask=get('.pairMask');
  const field=D.fields[battle.weather];
  mask.innerHTML='<div><h3>'+(tactics?'双打战术':'撤出本场双打？')+'</h3>'+
   (tactics?'<p><b>'+field[0]+'</b>　'+field[1]+'。降雨、雷暴时，自动化、电子和电机命中会向另一个对手传导。</p>'+
    '<p>防守和协作优先执行。双方轮流出手，每回合交换先手。集火同一人有加成。防守减伤 72%，恢复 13% 体力和 2 灵感。协作冷却两回合。</p>'+
    '<p>从第 8 回合起伤害提高 45%。第 12 回合结束时，体力百分比之和更高的一方获胜。平局由守方获胜。</p>'+
    '<p>按 A / D 选同窗，左右方向键选目标，1–5 选招，H 推荐，空格执行。面板估算伤害未计本回合新生效的协作、集火和防守。</p>'+
    rows(battle.units,(u,i)=>{
     const t=i<2&&u.legend==null?traits?.(u.id):null,entry=L.book[u.id];
     return '<p><b>'+(i<2?'我方':'对方')+(i%2+1)+' · '+u.name+' · '+school(u.id)+'</b><br>'+
      entry.talent.join('　')+(entry.special?'<br>'+entry.ult+'　'+entry.special:'')+(t?.talent?'<br>'+t.nature+' · '+t.talent+'　'+(t.effect||''):'')+'</p>'
    }):
    '<p>不会消耗体力和餐食。</p>'+btn('pairQuit','撤出并重新配队','secondary'))+strong('pairResume','继续对战')+'</div>';
  mask.hidden=false
 }
 function command(a){
  const [op,t]=a.split(':'),n=Number(t);
  if(playing)return;
  if(mode==='battle'){
   if(op==='pairResume')get('.pairMask').hidden=true;
   else if(op==='pairQuit'){scene.unmount();draft()}
   else if(!get('.pairMask').hidden)return;
   else if(op==='pairExit')message(false);
   else if(op==='pairRules')message(true);
   else if(op==='pairActive')select(n);
   else if(op==='pairTarget'&&[2,3].includes(n)&&alive(battle,n)){target=n;if(orders[active]?.to!=null)orders[active].to=n;render()}
   else if(op==='pairMove')submit(t);
   else if(op==='pairHint'){orders=D.plan(L,battle);select(alive(battle,0)?0:1)}
   else if(op==='pairCommit')commit();
   return
  }
  if(op==='pairs'){
   const m=D.challenge(L,n);
   if(m)choose(m);else hub()
  }else if(op==='pairBack')back();
  else if(op==='pairRetry'&&mode==='result')choose(match,true);
  else if(mode==='draft'){
   if(op==='pairSlot'&&[0,1].includes(n)){editSlot=n;draft()}
   else if(op==='pairPick')pick(n);
   else if(op==='pairStart')start()
  }
 }
 function input(e){
  if(!e.repeat&&!playing){
   if(e.code==='Escape')dismiss();
   else if(mode==='battle'&&get('.pairMask').hidden){
    const c={KeyA:'pairActive:0',KeyD:'pairActive:1',ArrowLeft:'pairTarget:2',ArrowRight:'pairTarget:3',Space:'pairCommit',KeyH:'pairHint'}[e.code];
    if(c){e.preventDefault();command(c)}
    else if(/^Digit[1-5]$/.test(e.code)){e.preventDefault();submit(D.moves[+e.code.at(-1)-1])}
   }
  }
  return true
 }
 return {input,command,close:dismiss,boss:m=>choose(m)}
}

// Four independent pose roots share the same skinned-joint meshes and spell
// timelines as single battles. The two inner lanes move up on portrait screens.
function createPairStage(T,model,reduce){
 const canvas=document.createElement('canvas');
 const gl=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
 gl.setClearColor(0,0);
 gl.outputColorSpace=T.SRGBColorSpace;
 const world=new T.Scene(),camera=new T.OrthographicCamera(-6,6,2,-2,.1,40);
 camera.position.z=15;
 const {sin,cos,PI,min,max}=Math,tau=2*PI,clamp=t=>max(0,min(1,t));
 const group=parent=>{const g=new T.Group();parent.add(g);return g};
 const mesh=(g,geo,c,alpha=1)=>{
  const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:c,transparent:alpha<1,opacity:alpha,depthWrite:alpha===1,side:T.DoubleSide}));
  g.add(m);return m
 };
 const rim=(g,c,r,w,a=1,arc=tau)=>mesh(g,new T.RingGeometry(r-w,r,84,1,0,arc),c,a);
 const key=new T.DirectionalLight(0xfff0db,2.05);
 key.position.set(-4,8,6);world.add(key,new T.HemisphereLight(0xfffaff,0xffded7,2.05));
 const back=new T.DirectionalLight(0xb4dcff,2.35);
 back.position.set(4,5,-6);world.add(back);
 // The gate, inset brass compass and four independently turning season
 // crystals occupy different depths behind the court.
 const hall=group(world),clock=group(hall),gems=[];
 hall.position.z=-6;
 const gold=0xffcb80,cream=0xffefba;
 function brick(x,y,z,w,h,d,c){
  const o=mesh(hall,new T.BoxGeometry(w,h,d),c);o.position.set(x,y,z)
 }
 for(let n=-1;n<=1;n++){
  const radius=n?.39:.78,x=n*1.58,y=n?.15:.64;
  for(const [j,c] of [0x271939,0x825c7d,gold,0x38274e,0xcc8e68].entries()){
   const r=radius+.19-j*.046;
   rim(hall,c,r,.048,1,PI).position.set(x,y,j*.012);
   for(const d of [-1,1])brick(x+d*(r-.023),y/2-.52,j*.012,.046,y+1.04,.02,c)
  }
  for(const d of [-1,1]){
   const u=x+d*(radius+.10);
   brick(u,y,.14,.34,.068,.23,gold);
   brick(u,y-.11,.15,.26,.13,.23,0x946989)
  }
 }
 for(let j=0;j<3;j++){
  brick(0,-.68-.12*j,.24+j*.08,6+j*.82,.13,.08,0x50355f);
  brick(0,-.615-.12*j,.26+j*.08,6+j*.82,.018,.13,0xbe8e7e)
 }
 clock.position.set(0,.65,.39);
 for(const [r,c] of [[.59,gold],[.51,cream],[.32,0xd39a66]])rim(clock,c,r,.018,.8);
 const arrow=mesh(clock,new T.OctahedronGeometry(.165),cream);arrow.scale.y=1.6;
 for(const [i,c] of [0x75ffe2,0xcfa0ff,0xffbe45,0x81ccff].entries()){
  const gem=group(clock);gem.position.set(.545*sin(i*PI/2),.545*cos(i*PI/2),.1);
  rim(gem,cream,.125,.016);
  gems.push(mesh(gem,new T.OctahedronGeometry(.089),c))
 }
 const ground=group(world);ground.position.set(0,-.69,-3);
 ground.scale.y=.225;ground.rotation.x=.3;
 for(const r of [2.2,2.28,4.28])rim(ground,gold,r,.023,.29);
 const paths=[];
 for(let i=0;i<4;i++){
  const root=group(world),body=group(root),pivot=group(body),pose=group(pivot);
  const color=i<2?0x75fffb:0xffcb75,plate=group(root);
  const base=mesh(plate,new T.CircleGeometry(1,64),0x170e41,.46);
  base.position.z=-.3;
  rim(plate,color,1,.024,.82);
  const select=rim(plate,cream,1.09,.055,.96,PI*.79);
  const shadow=mesh(plate,new T.CircleGeometry(.8,48),0x1e0e25,.42);
  shadow.position.z=-.1;
  paths.push({root,body,pivot,pose,plate,select,sign:i<2?1:-1})
 }
 const aura=rim(world,cream,1,.043,.94);
 const boltShape=new T.BufferGeometry(),boltPoints=new T.Float32BufferAttribute(new Float32Array(21*3),3);
 boltShape.setAttribute('position',boltPoints);
 const bolt=new T.Line(boltShape,new T.LineBasicMaterial({color:0xacfaff,transparent:true,depthTest:false}));
 bolt.frustumCulled=false;bolt.renderOrder=14;bolt.visible=false;world.add(bolt);
 const spell=createSpectacle(T,world);
 const dots=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xffdd8c}),56);
 const mote=new T.Object3D();
 dots.frustumCulled=false;world.add(dots);
 let el,battle,width=0,height=0,span=8,frame,action,last=0,currentWeather;
 function layout(){
  if(el.clientWidth===width&&el.clientHeight===height)return;
  width=max(1,el.clientWidth);height=max(1,el.clientHeight);
  gl.setPixelRatio(min(1.7,devicePixelRatio));
  gl.setSize(width,height,false);
  span=4*width/height;
  const tall=span<5.9;
  camera.left=-span*.5;camera.right=span*.5;camera.updateProjectionMatrix();
  hall.scale.setScalar(min(1,span/4.4));
  for(const [i,a] of paths.entries()){
   const front=i===0||i===3,share=tall?.36:.217;
   const size=min((tall?1.50:2.44)/a.extent.y,share*span/a.extent.x);
   a.x=(tall?(front?-.259:-.195):(front?-.372:-.129))*a.sign*span;
   a.base=tall?(front?-1.61:.22):(front?-1.27:-.89);
   a.y=a.base+size*a.extent.y*.5;
   a.root.position.set(a.x,a.base,front?.21:0);
   a.pivot.position.set(-a.center.x*size,-a.bottom*size,0);
   a.pivot.scale.setScalar(size);
   const r=min(1.17,share*span*.49);
   a.plate.scale.set(r,r*.23,1);a.plate.position.z=-1.4
  }
 }
 function label(i){
  const a=paths[i];
  return {left:(.5+a.x/span)*100+'%',top:clamp(.5-a.y/4-.10)*100+'%'}
 }
 function mount(host,b,choose){
  el=host;host.appendChild(canvas);battle=b;
  canvas.onclick=e=>{
   const rect=canvas.getBoundingClientRect();
   const x=((e.clientX-rect.left)/rect.width-.5)*span,y=(.5-(e.clientY-rect.top)/rect.height)*4;
   const nearest=paths.map((a,i)=>({i,d:Math.hypot(a.x-x,a.y-y)})).sort((a,b)=>a.d-b.d)[0];
   if(nearest.d<1.2)choose(nearest.i)
  };
  el.classList.toggle('pairVault',b.match.legend===4);
  currentWeather=el.dataset.sky=b.weather;
  width=height=0;
  for(const [i,a] of paths.entries()){
   const unit=b.units[i];
   a.model=model(unit,i>=2);
   a.pose.add(a.model);a.pose.rotation.set(.17,a.sign*.73,0);
   a.body.position.set(0,0,0);a.body.rotation.set(0,0,0);
   a.pivot.scale.setScalar(1);a.pivot.position.set(0,0,0);
   a.root.position.set(0,0,0);a.root.updateMatrixWorld(true);
   const box=new T.Box3().setFromObject(a.pose,true);
   for(const t of [.5,1.14,2.09,3.35]){a.model.userData.animate(t);box.expandByObject(a.pose,true)}
   a.center=box.getCenter(new T.Vector3());a.extent=box.getSize(new T.Vector3());a.bottom=box.min.y;
   a.root.visible=true
  }
  aura.visible=false;last=0;frame=requestAnimationFrame(draw)
 }
 function unmount(){
  cancelAnimationFrame(frame);
  paths.forEach(a=>a.model?.removeFromParent());
  canvas.onclick=null;canvas.remove();el=battle=action=null;
  gl.renderLists.dispose()
 }
 function select(i,j){
  paths.forEach((a,n)=>a.select.visible=n===i||n===j)
 }
 function play(ev){
  const unit=battle.units[ev.i];
  const cast=ev.kind==='ultimate'?SpiritCasts[unit.family][unit.legend??unit.id%21]:null;
  currentWeather=el.dataset.sky=ev.after.weather;
  return new Promise(resolve=>{
   action={ev,start:performance.now(),time:reduce?240:cast?1190:ev.kind==='skill'?625:475,resolve,cast}
  })
 }
 function particle(i,x,y,sx,sy,a){
  mote.position.set(x,y,2.47);mote.rotation.z=a;mote.scale.set(sx,sy,sx);
  mote.updateMatrix();dots.setMatrixAt(i,mote.matrix)
 }
 function draw(now){
  if(!el)return;
  frame=requestAnimationFrame(draw);
  if(!action&&now-last<34)return;
  last=now;layout();
  const t=reduce?0:now*.001;
  clock.rotation.z=.045*t;
  gems.forEach((o,i)=>o.rotation.y=t+i);
  arrow.rotation.y=t*.85;
  for(const [i,a] of paths.entries()){
   a.model.userData.animate(t+.3*i);
   a.body.position.set(0,0,0);a.body.rotation.set(0,0,0);
   a.select.rotation.z=t*a.sign*1.21
  }
  const wet=['rain','storm'].includes(currentWeather);
  dots.material.color.set(wet?0xadefff:currentWeather==='snow'?0xffffff:0xffdb87);
  for(let i=0;i<32;i++){
   const x=span*((i*.61803)%1-.5),fall=wet?2:i%3*.044+.07;
   particle(i,x+.15*sin(t*.7+i),2-4*((i*.711+t*fall)%1),.007,wet?.071:.016,wet?-.24:t+i)
  }
  dots.count=32;
  if(action){
   const {ev,start,time,cast}=action,progress=clamp((now-start)/time);
   const launch=cast?cast.contact/cast.end:.62;
   const p=clamp(progress/launch),r=clamp((progress-launch)/(1-launch));
   const from=paths[ev.i],to=paths[ev.to],dx=to.x-from.x,dy=to.y-from.y;
   const phase=clamp((p-.32)/.68),pulse=sin(PI*progress),swing=sin(PI*phase),push=sin(PI*r);
   if(cast)spell.draw(cast,from,to,p,r,reduce,t);
   else if(!reduce){
    from.body.position.set(dx*phase*(1-r)*(ev.kind==='attack'?.51:.09),swing*.23,0);
    from.body.rotation.z=-.19*from.sign*pulse
   }
   if(!reduce&&ev.hit)to.body.position.x+=from.sign*push*.18;
   const color=ev.kind==='guard'?0x7aefff:ev.kind==='support'?0xa9ff96:ev.combo?0xffc632:0xffefad;
   if(!reduce&&!cast){
    const x=from.x+phase*dx,y=from.y+phase*dy+swing*.52;
    aura.visible=true;aura.material.color.set(color);aura.material.opacity=pulse;
    aura.position.set(x,y,2.35);aura.scale.setScalar(dx===0?.67:.14+.63*r);
    dots.material.color.set(color);
    for(let i=0;i<24;i++){
     const a=tau*i*.61803,d=(.25+1.05*r)*(.7+.28*sin(i*41));
     particle(32+i,x+cos(a)*d,y+sin(a)*d,.04*pulse,.12*pulse,a+PI/2)
    }
    dots.count=56
   }
   if(ev.splash&&!reduce&&p>.92){
    const mate=paths[ev.to^1];
    bolt.visible=true;bolt.material.opacity=1-r;
    for(let n=0;n<=20;n++){
     const u=n/20,f=sin(PI*u)*.23;
     boltPoints.setXYZ(n,to.x+(mate.x-to.x)*u+f*cos(n*3+t*26),to.y+(mate.y-to.y)*u+f*sin(n*2+t*21),2.64)
    }
    boltPoints.needsUpdate=true
   }
   if(progress===1){
    paths.forEach((a,i)=>a.root.visible=!!ev.after.units[i].hp);
    action.resolve();action=null;spell.hide();bolt.visible=aura.visible=false
   }
  }
  dots.instanceMatrix.needsUpdate=true;
  gl.render(world,camera)
 }
 return {mount,unmount,play,select,label}
}
