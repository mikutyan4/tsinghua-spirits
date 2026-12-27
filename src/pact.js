'use strict';
// The ring uses turns, with 0 at twelve o'clock. Manual and timed play use
// the same hit test. A miss widens this arc but never costs a relic.
const PactRing=(()=>{
 const wrap=t=>t-Math.floor(t);
 const gap=(a,b)=>Math.abs(wrap(a-b+.5)-.5);
 function create(i){
  const offset=[.25,.375,.5,.625,.75][i];
  let marks=0,angle=0,miss=0;
  function view(){
   const target=wrap(offset+[0,.375,.75][marks%3]),span=.112-.012*marks+Math.min(miss,3)*.03;
   return {target,span,angle,marks,aligned:gap(angle,target)<=span,done:marks===3}
  }
  function turn(x){
   if(marks<3)angle=wrap(angle+x);
   return view()
  }
  function seal(){
   if(marks<3){
    if(view().aligned){marks++;miss=0}
    else miss++
   }
   return view()
  }
  return {turn,view,seal}
 }
 return {create}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=PactRing;

function createPact({L,state,sheet,btn,strong,save,show,remount,fx}){
 const Y=L.year;
 let ring,index,dial,manual,stamp,frame,last;
 const member=()=>L.ordinary+index;
 function stop(){
  cancelAnimationFrame(frame);
  dial=ring=null
 }
 function draw(){
  const v=ring.view(),needle=$('pactNeedle'),arc=$('pactArc');
  needle.style.transform='rotate('+v.angle+'turn)';
  if(arc.dataset.span!==String(v.span)||arc.dataset.center!==String(v.target)){
   arc.dataset.span=v.span;arc.dataset.center=v.target;
   arc.setAttribute('stroke-dasharray',(v.span*200)+' 100');
   arc.setAttribute('transform','rotate('+((v.target-v.span)*360-90)+' 100 100)')
  }
  dial.classList.toggle('aligned',v.aligned);
  const badge=$('pactState');
  if(badge.dataset.ready!==String(v.aligned)){
   badge.dataset.ready=String(v.aligned);
   badge.textContent=v.aligned?'现在 · 落印':manual?'左右微调':'等待金弧'
  }
 }
 function tick(t){
  if(!ring||!dial?.isConnected||manual)return;
  ring.turn(Math.min(90,Math.max(0,t-last))/(3200-ring.view().marks*250));
  last=t;draw();frame=requestAnimationFrame(tick)
 }
 function mode(on){
  manual=on;cancelAnimationFrame(frame);
  $('pactSteps').hidden=!manual;
  $('pactToggle').textContent=manual?'切换自动旋转':'切换手动旋转';
  $('pactTip').textContent=manual?'点左右箭头，让星点进入金弧后落印。':'星点转入金弧时落印，点按钮或按空格。';
  draw();
  if(!manual){last=performance.now();frame=requestAnimationFrame(tick)}
 }
 function open(i){
  const s=state(),q=Y.visits[i];
  if(!q||!Y.owns(s,i)||s.xp[L.ordinary+i]!==-1)return;
  stop();index=i;ring=PactRing.create(i);stamp=-Infinity;
  const id=member(),b=L.book[id],lv=L.pactLevel(s);
  sheet('pact',b.names[2]+' · 结契',q.place+'　 /　信物 · '+q.token,
   '<div class="binding s'+i+'"><div class="constellation" id="pactDial">'+
    '<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="88" fill="none" stroke="#fff7db36" stroke-width="1"/>'+
    '<circle cx="100" cy="100" r="92" fill="none" stroke="#eee1b388" pathLength="100" stroke-dasharray=".2 2.3" stroke-width="2"/>'+
    '<circle id="pactArc" cx="100" cy="100" r="88" fill="none" stroke="#ffe495" pathLength="100" stroke-width="4"/></svg>'+
    '<div id="pactNeedle"><i></i></div><canvas id="pactModel" aria-label="旋转查看守护兽"></canvas>'+
    '<b id="pactState"></b></div><div class="pactActions">'+
    '<div id="pactMarks"><i>壹</i><i>贰</i><i>叁</i></div>'+
    '<p id="pactTip"></p><small id="pactHint" role="status">集齐三道印记即可招募，失手保留进度。</small>'+
    '<div id="pactSteps">'+btn('pactStep:-1','← 左转')+btn('pactStep:1','右转 →')+'</div>'+
    strong('pactStamp','落印 · '+q.token)+'<button id="pactToggle" data-do="pactMode"></button></div></div>'+
    '<div class="pactBio"><b>'+b.dept+' · '+L.roles[b.role]+'　Lv.'+lv+'</b>　'+b.talent.join(' · ')+
    '<br><b>专属技 · '+b.ult+'</b>　'+b.special+'</div>','pactWindow');
  dial=$('pactDial');
  show($('pactModel'),id,L.stage(lv));
  mode(matchMedia('(prefers-reduced-motion: reduce)').matches)
 }
 function success(){
  const id=member(),s=state(),b=L.book[id],q=Y.visits[index];
  stop();
  if(!L.bindGuardian(s,index))return;
  const stored=save();remount();fx('win');
  const lv=L.level(s.xp[id]);
  const seats=['首发','二号','三号'].map((name,i)=>btn('pactSlot:'+i,'<small>'+name+'</small><b>'+(s.party[i]===undefined?'空位':L.name(s.party[i],L.level(s.xp[s.party[i]])))+'</b>','',i>s.party.length)).join('');
  sheet('signed',b.names[2]+' 加入了！',q.token+(stored?'　/　契约已存档':'　/　请在手册导出进度'),
   '<div class="signedBody s'+index+'"><div class="godView"><canvas id="pactModel"></canvas><b>Lv.'+lv+' · '+b.dept+'</b></div>'+
   '<p>“'+b.greeting+'”</p><p>已收入候补。'+(lv<12?'升至 Lv.12 解锁':'已掌握')+'「'+b.ult+'」。</p>'+
   '<div class="pactSeats">'+seats+'</div><small>点选出战位置，原伙伴会回到候补。</small>'+
   strong('book:'+id,'打开图鉴 · 演练专属技')+btn('close','留在候补，继续探索','link')+'</div>','narrow');
  show($('pactModel'),id,L.stage(lv))
 }
 function command(op,n,panel){
  if(op==='pact')return open(n);
  if(op==='pactSlot'&&panel==='signed'){
   const s=state(),id=member();
   if(s.xp[id]<0||!Number.isInteger(n)||n<0||n>2||n>s.party.length)return;
   L.lineUp(s,id,n);save();remount();fx('win');
   return id
  }
  if(!ring||panel!=='pact')return;
  if(op==='pactMode')return mode(!manual);
  if(op==='pactStep'){
   if(!manual)mode(true);
   ring.turn(n/8);draw();return
  }
  if(op!=='pactStamp'||performance.now()-stamp<150)return;
  stamp=performance.now();
  const hit=ring.view().aligned,v=ring.seal();
  if(v.done)return success();
  if(hit)$('pactMarks').children[v.marks-1].classList.add('set');
  fx(hit?'pay':'guard');
  $('pactHint').textContent=hit?'第 '+v.marks+' 道印记点亮了，继续对准金弧。':'还差一点，再试一次。已点亮 '+v.marks+' / 3';
  draw()
 }
 return {command,stop}
}
