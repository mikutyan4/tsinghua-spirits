'use strict';
// Short, turn-based experiments. All drawings and state are local to a round.
const LabA=(()=>{
 const list=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
 const draw=(n,fn)=>list(n,fn).join('');
 const sum=a=>a.reduce((x,y)=>x+y,0);
 const sign=x=>x>0?'+'+x:String(x);
 function random(seed){
  let s=seed>>>0;
  return n=>{
   s=(s+0x6d2b79f5)>>>0;
   let t=Math.imul(s^s>>>15,1|s);
   t^=t+Math.imul(t^t>>>7,61|t);
   return Math.floor(((t^t>>>14)>>>0)*n/4294967296)
  }
 }
 const ink='#482b69',jade='#007b73',gold='#eea423',red='#b34255',pale='#ddd5eb';
 const css=`<style>
 .labA{font-size:14px;font-weight:600;line-height:1.5;color:#422859;text-align:center}
 .labA .laHead{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;margin-bottom:8px;font-size:13px}
 .labA .laHead b{color:#00766d}
 .labA .laNote{font-size:13px;color:#625174;margin:8px auto;line-height:1.6}
 .labA .laGrid{display:grid;gap:6px;align-items:stretch;margin:8px auto}
 .labA .laGrid button{font-size:14px;min-height:42px;min-width:0;white-space:normal;font-weight:700;padding:5px;line-height:1.4;border-radius:11px;gap:3px}
 .labA button.laLit{border-color:#118879;background:#dcf6ec;color:#075f58}
 .labA button.laBlock{display:grid;grid-template-columns:minmax(0,1fr);justify-items:center;align-content:center;gap:3px}
 .labA svg{display:block;width:100%;height:auto;stroke:none;fill:none;pointer-events:none}
 .labA .laPlot{border-radius:14px;background:#f0eef8;overflow:hidden}
 .labA .laBoard{display:grid;grid-template-columns:repeat(5,1fr);gap:3px;max-width:225px;margin:auto}
 .labA .laBoard span{display:grid;place-items:center;aspect-ratio:1;border-radius:7px;background:#edf1ea;font-size:19px}
 .labA .laBoard .laWall{background:repeating-linear-gradient(135deg,#57416d 0px 6px,#644c7e 6px 11px)}
 .labA .laBoard .laFlag{background:#ffedbf;color:#a85c11}
 .labA .laBoard .laTrack{background:#caf2e3;color:#217b68}
 .labA .laTiles{max-width:236px;gap:2px;background:#c9dfe8;padding:3px;border-radius:11px}
 .labA .laTiles button{padding:0;border:none;aspect-ratio:1;border-radius:7px;background:#f8fcff}
 .labA .laTiles button.laWet{background:#d9f8f4}
 .labA .laIn{max-width:230px;margin:auto;text-align:left;color:#007a72}
 .labA .laOut{max-width:230px;margin:auto;text-align:right;color:#007a72}
 .labA .laStrong{color:#00776e;font-weight:800}
 </style>`;
 const grid=(n,html,cls='')=>`<div class="laGrid ${cls}" style="grid-template-columns:repeat(${n},minmax(0,1fr))">${html}</div>`;
 const button=(token,html,cls='',label='',disabled=false)=>`<button type="button" data-do="lab:${token}" class="${cls}"${label?' aria-label="'+label+'"':''}${disabled?' disabled':''}>${html}</button>`;
 const pic=(w,h,body,label='')=>`<svg viewBox="0 0 ${w} ${h}" ${label?'role="img" aria-label="'+label+'"':'aria-hidden="true"'}>${body}</svg>`;
 const path=(d,c,w=2,extra='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" ${extra}/>`;
 const rect=(x,y,w,h,c,r=4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
 const text=(x,y,v,c=ink,size=14)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-size="${size}">${v}</text>`;
 const plot=svg=>'<div class="laPlot">'+svg+'</div>';
 const note=v=>'<div class="laNote">'+v+'</div>';
 const head=(a,b)=>'<div class="laHead"><span>'+a+'</span><b>'+b+'</b></div>';
 function lab(title,hint,flavor,make){
  return {title,hint,flavor,create(seed){
   const round=make(random(seed));
   let ended=false;
   return {
    html:()=>'<div class="labA">'+css+round.html()+'</div>',
    act(token){
     if(ended||typeof token!=='string')return;
     const result=round.act(token);
     if(result){ended=true;return result}
    }
   }
  }}
 }

 // Inertial drive. Crossing a flag counts, even when there is no stop there.
 const directions=['up','right','down','left'],arrows=['↑','→','↓','←'];
 function neighbor(i,d,n){
  if((d===1&&i%n===n-1)||(d===3&&i%n===0))return -1;
  const j=i+[-n,1,n,-1][d];return j<0||j>=n*n?-1:j
 }
 const bike=lab('东操无人车','点方向，车会滑到墙边才停。经过两面旗就能收齐，注意剩余指令。','东操的雷芽羊说，它只学了起步，还没选上刹车这门课。',roll=>{
  const walls=new Set(),flags=[];
  let pos,steps;
  function slide(i,d){
   const trail=[];
   for(let j=neighbor(i,d,5);j!==-1&&!walls.has(j);j=neighbor(j,d,5))trail.push(j);
   return trail
  }
  // Bound the generator and keep a known layout as a fallback.
  function distance(){
   const q=[[pos,0,0]],seen=new Set();
   for(const [i,mask,k] of q){
    if(mask===3)return k;
    if(k>=7||seen.has(4*i+mask))continue;
    seen.add(4*i+mask);
    for(let d=0;d<4;d++){
     const trail=slide(i,d);
     if(trail.length)q.push([trail.at(-1),mask|Number(trail.includes(flags[0]))|2*Number(trail.includes(flags[1])),k+1])
    }
   }
  }
  for(let trial=0;trial<=50;trial++){
   walls.clear();flags.length=0;
   const cells=list(25,i=>i),pick=()=>cells.splice(roll(cells.length),1)[0];
   for(let i=0;i<6;i++)walls.add(pick());
   pos=pick();flags.push(pick(),pick());
   if(trial===50){walls.clear();pos=0;flags.splice(0,2,4,20)}
   const k=distance();if(k>=3){steps=k+2;break}
  }
  let track=[];
  const car=pic(42,42,rect(0,0,42,42,ink,8)+path('M11 28L16 17H25L30 28H11L22 26L16 17L14 13H10M25 17L23 12H27','#fff',1.9)+
    '<circle cx="11" cy="28" r="7" stroke="#ffc24b" stroke-width="2.5"/><circle cx="30" cy="28" r="7" stroke="#ffc24b" stroke-width="2.5"/>');
  return {
   html:()=>head('已收旗 '+(2-flags.length)+' / 2','剩 '+steps+' 条指令')+
    '<div class="laBoard">'+draw(25,i=>{
     const [cls,icon,name]=i===pos?['',car,'车']:walls.has(i)?['laWall','','墙']:flags.includes(i)?['laFlag','⚑','旗']:track.includes(i)?['laTrack','·','路线']:['','','空'];
     return `<span class="${cls}" aria-label="${name}">${icon}</span>`
    })+'</div>'+grid(4,[3,0,2,1].map(d=>button(directions[d],arrows[d]+' '+'上右下左'[d],'','',!slide(pos,d).length)).join('')),
   act(t){
    const d=directions.indexOf(t);if(d<0)return;
    const line=slide(pos,d);if(!line.length)return;
    track=[pos,...line];pos=line.at(-1);steps--;
    for(let i=flags.length-1;i>=0;i--)if(line.includes(flags[i]))flags.splice(i,1);
    if(!flags.length)return 'win';if(!steps)return 'fail'
   }
  }
 });

 const flight=lab('风洞穿环','每轮飞一格，风和操纵叠加改变高度。穿过六环中的五个，别飞出 1–5 层。','六教的风洞实验课开播了，纸翼燕申请当一次试飞员。',roll=>{
  let h=3,hits=0;
  const rings=[];
  for(let i=0;i<6;i++){
   const wind=roll(3)-1,choices=[-1,0,1].map(d=>h+wind+d).filter(v=>v>=1&&v<=5);
   h=choices[roll(choices.length)];rings[i]={wind,h}
  }
  const trail=[3];
  return {
   html(){
    const i=trail.length-1,here=trail[i],wind=rings[i]?.wind??0;
    const y=v=>155-26*v,x=j=>30+j*45;
    const graph=draw(5,j=>path('M22 '+y(j+1)+'H321','#d6d1ea',1)+text(11,y(j+1)+5,j+1,'#80718f',12))+
     draw(6,j=>{
      const r=rings[j],c=j<i?trail[j+1]===r.h?jade:red:j===i?gold:'#9282b7';
      return `<ellipse cx="${x(j+1)}" cy="${y(r.h)}" rx="8" ry="12" stroke="${c}" stroke-width="4"/>`+text(x(j+1),165,['↓','—','↑'][r.wind+1],j===i?ink:'#776594',19)
     })+path('M'+trail.map((v,j)=>x(j)+' '+y(v)).join('L'),jade,2)+
     `<g transform="translate(${x(i)} ${y(here)})"><path d="M-14 -10L17 0L-14 10L-9 0Z" fill="${ink}"/><path d="M-9 0H13L-9 5Z" fill="#fada85"/></g>`;
    return head('穿环 '+hits+' / 5','飞行 '+i+' / 6')+plot(pic(330,176,graph,'当前高度 '+here+'，下环高度 '+(rings[i]?.h??'终点')))+
     note('底行是风向。当前 '+here+' 层，风力 '+sign(wind)+'，目标 '+(rings[i]?.h??'终点')+' 层')+
     grid(3,['dive','hold','rise'].map((id,j)=>button(id,['俯冲 −1','平飞 0','爬升 +1'][j])).join(''))
   },
   act(t){
    const d=['dive','hold','rise'].indexOf(t);if(d<0)return;
    const r=rings[trail.length-1],a=trail.at(-1)+r.wind+d-1;
    if(a<1||a>5)return 'fail';
    trail.push(a);if(a===r.h)hits++;
    if(trail.length-1-hits>1)return 'fail';
    if(trail.length===7)return 'win'
   }
  }
 });

 const radio=lab('罗姆合波','选两路波形逐点相加，让绿线盖住紫色虚线。再点可取消，有两次发送机会。','罗姆楼收到波波蝠的两路信号，合起来才是完整的下课铃。',roll=>{
  const waves=list(5,i=>list(6,j=>i===j?1:j<5?0:roll(3)-1));
  // Independent channels stay distinct after the same invertible row operations.
  for(let i=0;i<9;i++){
   const j=roll(6),k=(j+1+roll(5))%6,dir=roll(2)?1:-1;
   if(waves.every(w=>Math.abs(w[j]+dir*w[k])<=1))waves.forEach(w=>w[j]+=dir*w[k])
  }
  const mix=ids=>list(6,j=>sum(ids.map(i=>waves[i][j])));
  const a=roll(5),goal=mix([a,(a+1+roll(4))%5]),selected=[];
  let tries=2;
  function wave(values,c,ghost=false){
   const d='M'+values.map((v,i)=>(15+54*i)+' '+(60-v*23)).join('L');
   return path(d,c,ghost?6:4,ghost?'stroke-dasharray="6 7"':'')+
    draw(6,i=>`<circle cx="${15+54*i}" cy="${60-values[i]*23}" r="${ghost?6:4}" fill="${c}"/>`)
  }
  return {
   html(){
    const current=mix(selected);
    const graph=draw(5,i=>path('M10 '+(14+i*23)+'H290',i===2?'#baadd5':'#ded9ea',1))+
     wave(goal,ink,true)+wave(current,jade);
    return head('已接 '+selected.length+' / 2 路','剩 '+tries+' 次发送')+
     plot(pic(300,120,graph,'目标 '+goal.join('，')+'。当前 '+current.join('，')))+
     note('逐点吻合 '+current.filter((v,i)=>v===goal[i]).length+' / 6　·　'+(tries===1?'上次有杂音，换一组试试':'紫色虚线为目标'))+
     grid(3,draw(5,i=>{
      const on=selected.includes(i),label='ABCDE'[i];
      const d='M'+waves[i].map((v,j)=>(3+15*j)+' '+(16-v*11)).join('L');
      return button('ch'+i,label+pic(81,32,path('M3 16H78',pale,1)+path(d,on?jade:ink,2.8)),'laBlock'+(on?' laLit':''),label+' 波形 '+waves[i].join('，'),!on&&selected.length===2)
     })+button('emit','发送','primary','',selected.length!==2))
   },
   act(t){
    if(/^ch[0-4]$/.test(t)){
     const i=Number(t[2]),k=selected.indexOf(i);
     if(k>=0)selected.splice(k,1);else if(selected.length<2)selected.push(i)
    }else if(t==='emit'&&selected.length===2){
     if(mix(selected).every((v,i)=>v===goal[i]))return 'win';
     selected.length=0;if(!--tries)return 'fail'
    }
   }
  }
 });

 const gears=lab('齿轮归位','点一轮让它顺时针转 90°，左右紧邻的轮各逆转 90°。让四根指针全部朝上。','螺帽蟹把四轴实验台调成了闹钟，可每个轴都想单独报时。',roll=>{
  const angles=[0,0,0,0];
  function turn(i,dir){
   for(let j=Math.max(i-1,0);j<=Math.min(3,i+1);j++)
    angles[j]=(angles[j]+4+(j===i?dir:-dir))%4
  }
  // Scramble with inverse moves. Each wheel needs at most three clicks.
  const moves=list(4,i=>(i===0||i===3)?1+roll(2):roll(3));
  if(sum(moves)<3)moves[1]=1;
  moves.forEach((n,i)=>{for(let k=0;k<n;k++)turn(i,-1)});
  let left=sum(moves)+2;
  function wheel(i){
   const a=angles[i],c=a?ink:jade;
   return pic(80,80,draw(12,j=>`<g transform="rotate(${30*j} 40 40)">${rect(36,1,8,13,c,1.5)}</g>`)+
    `<circle cx="40" cy="40" r="31" fill="${c}"/><circle cx="40" cy="40" r="24" stroke="#fff" opacity=".38"/>`+
    `<g transform="rotate(${90*a} 40 40)">${path('M40 58V21M29 32L40 21L51 32',a?'#ffd77c':'white',6)}</g>`)
  }
  return {
   html:()=>head('已归位 '+angles.filter(a=>!a).length+' / 4','剩 '+left+' 次旋转')+
    grid(4,draw(4,i=>button('g'+i,wheel(i)+'轴 '+(i+1),'laBlock'+(!angles[i]?' laLit':''),'轴 '+(i+1)+' 朝'+'上右下左'[angles[i]])))+
    note('按下的轴 ↻　·　相邻的轴 ↺　·　绿色已归位'),
   act(t){
    if(!/^g[0-3]$/.test(t))return;
    turn(Number(t[1]),1);left--;
    if(angles.every(a=>!a))return 'win';if(!left)return 'fail'
   }
  }
 });

 const bridge=lab('莲桥配重','按队列把三块砝码放在空位。重量乘距离就是力矩，左右相等后试载。可撤回。','近春园的莲桥模型刚搭好，木桩狸就把第一车木料停在了桥边。',roll=>{
  const slots=[-3,-2,-1,1,2,3];
  const available=slots.slice(),take=()=>available.splice(roll(available.length),1)[0];
  const queue=[2,3,4].map(n=>n+roll(2));
  const sample=[take(),take(),take()];
  let load=-sum(sample.map((slot,i)=>queue[i]*slot));
  if(!load){queue[2]++;load=-sample[2]}
  const placed=[];
  const moments=()=>[load,...placed.map((slot,i)=>queue[i]*slot)];
  const balance=()=>sum(moments());
  return {
   html(){
    const m=moments(),error=balance();
    const bridgeArt=rect(0,101,330,21,'#c1e8e7',0)+draw(7,i=>path('M'+(5+47*i)+' 109q10 5 19 0t19 0','#f5ffff',2))+
     '<path d="M141 105L165 59L189 105Z" fill="#967bad"/>'+
     `<g transform="rotate(${Math.max(-7,Math.min(7,error))} 165 60)">`+rect(9,57,312,7,ink,2)+
     draw(6,i=>{
      const s=slots[i],x=165+46*s,j=placed.indexOf(s);
      return rect(x-17,28,34,29,j===-1?pale:jade)+text(x,48,j===-1?'·':queue[j],j===-1?ink:'white',17)+text(x,82,s<0?'左'+(-s):'右'+s)
     })+'</g>';
    return head('左力矩 '+(-sum(m.filter(x=>x<0))),'右力矩 '+sum(m.filter(x=>x>0)))+
     plot(pic(330,122,bridgeArt,'桥梁力矩差 '+sign(error)))+
     note('木料固定力矩 '+(load<0?'左':'右')+Math.abs(load)+'　·　队列 '+queue.map((v,i)=>i===placed.length?'<b class="laStrong">〔'+v+'〕</b>':i<placed.length?'✓':v).join(' '))+
     grid(6,draw(6,i=>button('s'+i,(i<3?'左':'右')+Math.abs(slots[i]),'','',placed.includes(slots[i])||placed.length===3)))+
     grid(2,button('undo','撤回','','',!placed.length)+button('test','试载','primary','',placed.length!==3))
   },
   act(t){
    if(t==='undo'){placed.pop();return}
    if(t==='test'&&placed.length===3)return balance()===0?'win':'fail';
    if(!/^s[0-5]$/.test(t)||placed.length===3)return;
    const slot=slots[Number(t[1])];
    if(!placed.includes(slot))placed.push(slot)
   }
  }
 });

 // Port masks are ordered N,E,S,W. A flooded pipe must accept water at
 // the incoming end before flow can proceed through its other end.
 const pipes=lab('荷塘接力','点水管顺时针转 90°，把水从左上方的入口送到右下方的出口。蓝绿段已通水。','新荷蛙说，荷塘里最着急等水的那片叶子，是它的午睡吊床。',roll=>{
  const route=[0];
  function grow(i){
   if(i===8)return route.length>=7;
   const choices=directions.map((_,d)=>neighbor(i,d,3)).filter(j=>j>=0&&!route.includes(j));
   while(choices.length){
    const j=choices.splice(roll(choices.length),1)[0];
    route.push(j);if(grow(j))return true;route.pop()
   }
   return false
  }
  grow(0);
  const turn=m=>(m<<1&15)|(m>>3),ports=[1,2,4,8];
  const direction=(i,j)=>[-3,1,3,-1].indexOf(j-i);
  let left=3;
  const tiles=list(9,i=>{
   const j=route.indexOf(i);if(j<0)return [3,5,6,9,10,12][roll(6)];
   const a=j?direction(i,route[j-1]):0,b=i===8?2:direction(i,route[j+1]);
   let mask=ports[a]|ports[b];
   const k=j%2===0?1:roll(mask===5||mask===10?2:4);
   for(let n=k;n<4;n++)mask=turn(mask);
   left+=k;return mask
  });
  function flood(){
   const wet=new Set();
   let i=0,inlet=0;
   while(i>=0&&!wet.has(i)&&(tiles[i]&ports[inlet])){
    wet.add(i);
    const d=ports.indexOf(tiles[i]^ports[inlet]);
    if(i===8&&d===2)return {wet,done:true};
    i=neighbor(i,d,3);inlet=(d+2)%4
   }
   return {wet,done:false}
  }
  function tile(i,wet){
   const mask=tiles[i],ends=['32 0','64 32','32 64','0 32'].filter((_,d)=>mask&ports[d]);
   const d='M'+ends[0]+'L32 32L'+ends[1];
   const name=ports.map((p,j)=>p&mask?'上右下左'[j]:'').join('');
   return button('p'+i,pic(64,64,path(d,wet?'#05766f':'#61567f',20,'style="stroke-linecap:butt"')+
    path(d,wet?'#48ddcf':'#c5bcd7',12,'style="stroke-linecap:butt"')+
    '<circle cx="32" cy="32" r="4" fill="white"/>'),wet?'laWet':'','水管 '+(i+1)+' '+name+(wet?' 通水':''))
  }
  return {
   html(){
    const {wet}=flood();
    return head('通水 '+wet.size+' 节','剩 '+left+' 次旋转')+'<div class="laIn">↓　进水</div>'+
     grid(3,draw(9,i=>tile(i,wet.has(i))),'laTiles')+'<div class="laOut">荷塘　↓</div>'
   },
   act(t){
    if(!/^p[0-8]$/.test(t))return;
    const i=Number(t[1]);tiles[i]=turn(tiles[i]);left--;
    if(flood().done)return 'win';if(!left)return 'fail'
   }
  }
 });

 const power=lab('西主楼微网','每段把净变化和可选补电 +3 一起结算，电量须在 0–5 格内。补电限两次，晚课结束至少留 1 格。','电火驹想用屋顶的阳光，把西主楼的晚课照到最后一分钟。',roll=>{
  const periods=['早课','课间','午休','午后','社团','晚课'];
  // Demand always requires both charges. Check every pair before publishing
  // a forecast, rejecting both impossible and overly permissive schedules.
  let net=[-1,2,-3,-2,1,-4];
  for(let trial=0;trial<80;trial++){
   const plan=list(6,()=>[-4,-3,-2,-1,1,2][roll(6)]);
   if(sum(plan)<-8||sum(plan)>-6||!plan.some(n=>n>0))continue;
   let count=0;
   for(let a=0;a<5;a++)for(let b=a+1;b<6;b++){
    let v=3;
    if(plan.every((n,j)=>{
     v+=n+(j===a||j===b?3:0);return v>=0&&v<=5
    }))count++
   }
   if(count&&count<=5){net=plan;break}
  }
  let battery=3,stock=2,i=0;
  return {
   html(){
    const chart=draw(6,j=>{
     const x=31+j*48;
     return (j===i?rect(x-22,4,44,135,'#fff2ca'): '')+
      rect(x-12,net[j]>0?64-net[j]*11:64,24,Math.abs(net[j])*11,j<i?'#beb3cf':net[j]>0?jade:'#ac5072',3)+
      text(x,net[j]>0?56-net[j]*11:81-net[j]*11,sign(net[j]),j<i?'#776a89':ink,14)+text(x,135,periods[j],j===i?ink:'#655779',13)
    })+path('M10 64H292',ink,1.5);
    return head('供电 '+i+' / 6 段','补电剩 '+stock+' 次')+plot(pic(302,146,chart,'净变化 '+net.join('，')))+
     note('电池 '+battery+' / 5　'+draw(5,j=>j<battery?'▰':'▱')+'　'+(i<6?periods[i]+' '+sign(net[i]):'收工'))+
     grid(2,button('pass','自然结算')+button('boost','补电 +3','primary','',!stock))
   },
   act(t){
    if(t!=='pass'&&(t!=='boost'||!stock))return;
    if(t==='boost'){stock--;battery+=3}
    battery+=net[i++];
    if(battery<0||battery>5)return 'fail';
    if(i===6)return battery>=1?'win':'fail'
   }
  }
 });
 return {0:bike,1:flight,6:radio,8:gears,9:bridge,10:pipes,17:power}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=LabA;
