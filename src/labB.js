'use strict';
// Seven independent turn-based activities. See docs/labB.md for campus sources.
const LabB=(()=>{
 const range=n=>Array.from({length:n},(_,i)=>i);
 const sum=values=>values.reduce((total,value)=>total+value,0);
 const join=(values,render)=>values.map(render).join('');
 function shuffle(values,seed){
  const a=values.slice();
  for(let i=a.length-1;i>0;i--){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const j=seed%(i+1);
   [a[i],a[j]]=[a[j],a[i]]
  }
  return a
 }
 const button=(token,label,attrs='')=>`<button type="button" data-do="lab:${token}" ${attrs}>${label}</button>`;
 const svg=(box,content)=>`<svg viewBox="${box}" aria-hidden="true">${content}</svg>`;
 const style=`<style>
 .lbLab{display:grid;gap:10px;text-align:center;font-size:14px;line-height:1.5}
 .lbLab .lbScore{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:4px;background:#f1ebf9;color:#4c2f73;font-weight:700;padding:8px 11px;border-radius:12px;font-variant-numeric:tabular-nums}
 .lbLab .lbRow{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:6px;align-items:stretch}
 .lbLab button{font-size:14px;white-space:normal;min-height:38px;line-height:1.4;min-width:0;letter-spacing:0}
 .lbLab .lbUndo{justify-self:center;font-size:13px;padding:6px 14px}
 .lbLab svg{display:block;width:100%;height:auto;stroke:none;fill:none;pointer-events:none}
 .lbLab .lbDiagram{position:relative;width:min(100%,390px);margin:auto;border-radius:14px;overflow:hidden;background:#f2eddf}
 .lbLab .lbDiagram button{position:absolute;padding:0;translate:-50% -50%;width:clamp(34px,13%,44px);height:auto;aspect-ratio:1;min-height:0;border-radius:50%;font-weight:700;line-height:1}
 .lbLab .lbDiagram button:disabled{opacity:1;background:#eee7dc;color:#796e7f;border-color:#c7bdc8}
 .lbLab .lbDiagram .lbExit{box-shadow:0 0 0 3px #148270}
 .lbLab .lbDiagram .lbHere:disabled{background:#583682;color:white;border-color:white}
 .lbLab .lbBlock{border:1px solid #ded4eb;border-radius:11px;background:white;padding:8px 10px}
 .lbLab .lbQueue{display:flex;gap:4px;justify-content:center;align-items:center}
 .lbLab .lbQueue b{flex:1;max-width:50px;border-radius:8px;line-height:38px;background:#ece6f8}
 .lbLab .lbQueue .lbNow{background:#ffe3a2;color:#65340d}
 .lbLab .lbQueue .lbDone{color:#675f76;background:#f0edef;text-decoration:line-through}
 .lbLab .lbTrack{display:flex;gap:0;background:#ede9ef;border-radius:8px;overflow:hidden;height:29px;margin-top:4px}
 .lbLab .lbTrack b{display:grid;place-items:center;background:#7354a6;color:white;border-right:2px solid white}
 .lbLab .lbTrack.lbOther b{background:#147970}
 .lbLab .lbBill{display:grid;grid-template-columns:auto repeat(3,minmax(0,1fr));gap:5px;align-items:center}
 .lbLab .lbBill button,.lbLab .lbBill span{padding:7px 0;display:block;line-height:1.6;font-size:13px;border-radius:10px}
 .lbLab .lbBill span{background:#f2eee7;color:#50485b}
 .lbLab .lbBill .lbSold{background:#dbf2e7;color:#11604d}
 .lbLab .lbBill b{display:block;font-size:14px}
 .lbLab .lbBill .lbToday{color:#7033aa}
 .lbLab .lbShop{border-top:6px solid #845b49;background:repeating-linear-gradient(90deg,#c45e45 0 10%,#fce9bc 10% 20%);border-radius:8px 8px 5px 5px;height:23px;box-shadow:0 3px 0 #8441321a}
 .lbLab .lbTea{display:flex;gap:4px;justify-content:center;align-items:center;min-height:72px}
 .lbLab .lbTea b{display:grid;place-items:center;width:min(15%,50px);height:62px;border-radius:80% 4px;background:#e1eddc;color:#365f44;font:700 19px Georgia,serif}
 .lbLab .lbTea b:is(:first-child,:last-child){color:white;background:#197463}
 .lbLab .lbVials{display:flex;justify-content:space-evenly}
 .lbLab .lbVials b{width:min(27%,96px)}
 .lbLab .lbPane{display:grid;grid-template-columns:1fr 1fr;width:min(100%,255px);margin:auto;border:5px solid #433662;background:#433662;gap:4px;border-radius:10px;overflow:hidden}
 .lbLab .lbPane button,.lbLab .lbPane>div{display:block;padding:0;border:0;border-radius:0;background:#faf2d8;aspect-ratio:1}
 .lbLab .lbPane>div{background:#ffdfa4}
 .lbLab .lbOptics button{border:2px solid #8cdfd7;background:#234b64;border-radius:28%;width:min(14%,48px)}
 .lbLab .lbOptics button svg{width:90%}
 </style>`;
 function game(score,body,action){
  let outcome;
  return {
   html(){
    const [left,right]=score();
    return `<section class="lbLab">${style}<div class="lbScore" aria-live="polite"><span>${left}</span><span>${right}</span></div>${body()}</section>`
   },
   act(token){
    if(!outcome&&typeof token==='string')return outcome=action(token)
   }
  }
 }
 const undo=enabled=>button('undo','↶ 撤回一步','class="lbUndo"'+(enabled?'':' disabled'));

 // Start with the outside ring. Adding a short open path leaves exactly
 // two odd-degree nodes, so a complete walk exists in either direction.
 function corridor(seed){
  const extra=[[[0,4],[4,1]],[[3,1],[1,5]],[[0,4],[4,2]],[[3,1],[1,4],[4,2]]][seed%4];
  const edges=[[0,1],[1,2],[2,5],[5,4],[4,3],[3,0],...extra];
  const names=['A1','B1','C1','A2','B2','C2'];
  const ends=range(6).filter(v=>edges.filter(pair=>pair.includes(v)).length%2);
  if(seed%8<4)ends.reverse();
  const [start,finish]=ends,route=[start],used=[];
  const x=i=>42+(i%3)*108,y=i=>36+Math.floor(i/3)*96;
  const active=()=>route.at(-1);
  const road=to=>edges.findIndex(([a,b],i)=>!used.includes(i)&&((a===active()&&b===to)||(b===active()&&a===to)));
  return game(()=>['已走 '+used.length+' / '+edges.length+' 段','终点 '+names[finish]],()=>{
   const links=join(edges,([a,b],i)=>`<line x1="${x(a)}" y1="${y(a)}" x2="${x(b)}" y2="${y(b)}" stroke="${used.includes(i)?'#b7afbf':'#78569a'}" stroke-width="4" ${used.includes(i)?'stroke-dasharray="3 7"':''}/>`);
   const stops=join(names,(label,i)=>button('go'+i,label,
    `style="left:${x(i)/3}%;top:${100*y(i)/168}%" class="${active()===i?'lbHere ':''}${i===finish?'lbExit':''}" ${road(i)<0?'disabled':''}`));
   return `<div class="lbDiagram">${svg('0 0 300 168',links)}${stops}</div><small>当前在 ${names[active()]}，绿圈是终点，虚线已走过</small>${undo(used.length)}`
  },token=>{
   if(token==='undo'){if(used.length){route.pop();used.pop()}return}
   if(!/^go[0-5]$/.test(token))return;
   const dest=Number(token[2]),edge=road(dest);
   if(edge<0)return;
   used.push(edge);route.push(dest);
   if(used.length===edges.length)return 'win';
   if(!range(6).some(i=>road(i)>=0))return 'fail'
  })
 }

 // The two hidden triples have the same duration. Shuffle the arrival
 // order so the player can plan ahead instead of matching adjacent pairs.
 function compute(seed){
  const cap=12+seed%3;
  const a=2+seed%4,b=3+Math.floor(seed/2)%3;
  const jobs=shuffle([a,b,cap-a-b,2,4,cap-6],seed);
  const sent=[],queues=[[],[]];
  return game(()=>['已调度 '+sent.length+' / 6','每机限时 '+cap+' 秒'],()=>{
   const pending=join(jobs,(n,i)=>`<b class="${i===sent.length?'lbNow':i<sent.length?'lbDone':''}">${n}</b>`);
   const tracks=join(queues,(list,i)=>`<div class="lbBlock">${i?'乙':'甲'}机 · ${sum(list)} / ${cap} 秒<div class="lbTrack ${i?'lbOther':''}">${join(list,v=>`<b style="width:${100*v/cap}%">${v}</b>`)}</div></div>`);
   return `<small>任务耗时（秒） · 黄色为下一个任务</small><div class="lbQueue">${pending}</div>${tracks}<div class="lbRow">${button('cpu0','交给甲机')}${button('cpu1','交给乙机')}</div>${undo(sent.length)}`
  },token=>{
   if(token==='undo'){if(sent.length)queues[sent.pop()].pop();return}
   if(!/^cpu[01]$/.test(token))return;
   const index=Number(token[3]);
   queues[index].push(jobs[sent.length]);sent.push(index);
   if(sum(queues[index])>cap)return 'fail';
   if(sent.length===jobs.length)return 'win'
  })
 }

 // Three days of offers are public from the beginning. Compute a reachable
 // target from the actual order book, with a small margin for alternative routes.
 function shop(seed){
  const stock=10+seed%3;
  const offers=range(3).map(day=>[2,4,6].map((cups,i)=>[cups,8+5*i+(seed*(2*day+1)+3*i+day*day)%7]));
  function best(day,left){
   if(day===3)return 0;
   return Math.max(...offers[day].map(([cups,pay])=>cups<=left?pay+best(day+1,left-cups):-Infinity))
  }
  const goal=best(0,stock)-1,picked=[];
  let left=stock,total=0;
  return game(()=>['余茶 '+left+' 杯','收入 '+total+' / '+goal+' 点'],()=>{
   const rows=join(offers,(row,day)=>{
    const today=day===picked.length;
    return `<b class="${today?'lbToday':''}">第${day+1}天</b>`+join(row,([cups,pay],i)=>{
     const label=`${cups} 杯<b>${pay} 点</b>`;
     if(!today)return `<span class="${picked[day]===i?'lbSold':''}">${label}</span>`;
     return button('order'+i,label,cups>left?'disabled':'')
    })
   });
   const message=['给后两天留些茶！','记得给明天留茶。','接完这单就打烊。','茶摊打烊了。'][picked.length];
   return `<div class="lbShop"></div><div class="lbBill">${rows}</div><small>每单标的是总收入。${message}</small>`
  },token=>{
   if(!/^order[0-2]$/.test(token))return;
   const i=Number(token[5]),[cups,pay]=offers[picked.length][i];
   if(cups>left)return;
   left-=cups;total+=pay;picked.push(i);
   if(picked.length===3)return total>=goal?'win':'fail';
   if(left<2)return 'fail'
  })
 }

 // The opponent picks an end by comparing the final point margins, not
 // just the visible leaf values. All layouts have a winning first move.
 function tea(seed){
  const patterns=[[5,7,4,6,8,3],[5,8,2,1,7,3],[5,7,6,3,2,1],[3,4,1,7,8,2],[2,7,8,3,4,1],[2,7,3,1,6,5]];
  const line=patterns[seed%patterns.length].slice();
  if(seed%12>=6)line.reverse();
  const end=(row,left)=>left?row[0]:row.at(-1);
  const rest=(row,left)=>left?row.slice(1):row.slice(0,-1);
  const margin=(row,left)=>{
   const next=rest(row,left);
   return end(row,left)-(next.length?Math.max(margin(next,true),margin(next,false)):0)
  };
  let you=0,bear=0,note='深绿两端可选 · 你先手';
  return game(()=>['你 '+you+' 分','茶芽熊 '+bear+' 分'],()=>{
   const leaves=join(line,v=>`<b>${v}</b>`);
   const options=line.length?button('left','取左端 '+line[0])+button('right','取右端 '+line.at(-1)):'';
   return `<div class="lbTea">${leaves}</div><div class="lbBlock">${note}</div><div class="lbRow">${options}</div><small>茶芽熊会预判你下一步的选择。</small>`
  },token=>{
   if(token!=='left'&&token!=='right')return;
   const take=token==='left'?line.shift():line.pop();
   const left=margin(line,true)>=margin(line,false);
   const reply=left?line.shift():line.pop();
   you+=take;bear+=reply;
   note=`你取了 ${take} 分，茶芽熊从${left?'左':'右'}端拿走 ${reply} 分`;
   if(!line.length)return you>bear?'win':'fail'
  })
 }

 // Fictional color states. Build a scramble by reversing a known set of
 // pair actions, so a solution always fits inside the turn budget.
 function vials(seed){
  const pairs=[[0,1],[1,2],[0,2]],names=['金','蓝','紫'],colors=['#e7a133','#4589c6','#9453b1'];
  const start=shuffle([[1,1,1],[2,0,1],[1,2,1],[2,2,0],[1,2,2]][seed%5],seed);
  const state=[2,2,2];
  const change=(i,n)=>pairs[i].forEach(v=>state[v]=(state[v]+n)%3);
  start.forEach((count,i)=>change(i,3-count));
  let turns=sum(start)+1;
  return game(()=>['紫色 '+state.filter(x=>x===2).length+' / 3','还可操作 '+turns+' 次'],()=>{
   const bottles=join(state,(n,i)=>{
    const symbol=svg('0 0 90 110',`<path d="M34 11V40L10 86Q4 100 19 100H71Q86 100 80 86L56 40V11Z" fill="#f5f4fc" stroke="#615079" stroke-width="3"/><path d="M28 60Q39 52 49 58T63 58L77 86Q81 96 70 96H20Q10 96 14 86Z" fill="${colors[n]}"/><path d="M31 10H59" stroke="#615079" stroke-width="6"/><g fill="#fff" opacity=".75"><circle cx="32" cy="77" r="5"/><circle cx="44" cy="68" r="3"/><circle cx="53" cy="83" r="4"/></g>`);
    return `<b>${symbol}${'甲乙丙'[i]} · ${names[n]}</b>`
   });
   const controls=join(['光照','加热','振动'],(label,i)=>button('pair'+i,`<span>${label}<br><small>${['甲乙','乙丙','甲丙'][i]}</small></span>`));
   return `<div class="lbVials">${bottles}</div><div class="lbBlock">显色顺序　金 → 蓝 → 紫 → 金</div><div class="lbRow">${controls}</div>`
  },token=>{
   if(!/^pair[0-2]$/.test(token))return;
   change(Number(token[4]),1);turns--;
   if(state.every(n=>n===2))return 'win';
   if(!turns)return 'fail'
  })
 }

 function windowArt(seed){
  // Clockwise quadrant order in the DOM grid is 0, 1, 3, 2.
  const goal=[0,1,3,2].map(n=>(n+seed)%4);
  const moves=shuffle([[1,1,2],[1,2,2],[1,2,3],[2,1,3]][seed%4],seed);
  const angle=goal.map((n,i)=>(n+4-(moves[i-1]||0))%4);
  let turns=sum(moves)+2;
  const matched=()=>angle.filter((n,i)=>n===goal[i]).length;
  return game(()=>['对齐 '+matched()+' / 4 格','还可转 '+turns+' 次'],()=>{
   const pane=join(angle,(n,i)=>{
    const art=svg('0 0 96 96',`<g transform="rotate(${90*n} 48 48)"><path d="M0 22H74V96M22 0V74H96" stroke="#775677" stroke-width="4"/><path d="M9 9Q70 8 48 48Q10 70 9 9Z" fill="#8c528e"/><path d="M47 47Q60 15 88 10Q85 48 47 47M47 47Q15 60 10 88Q48 85 47 47" fill="#3c8b80"/><path d="M47 47L92 92" stroke="#79587d" stroke-width="5"/><circle cx="47" cy="47" r="10" fill="#eaac39" stroke="#faf2d8" stroke-width="3"/></g>`);
    return i?button('tile'+i,art,`aria-label="顺时针转动${['','右上','左下','右下'][i]}窗格，当前紫瓣朝${['左上','右上','右下','左下'][n]}"`):`<div aria-label="固定窗格，紫瓣朝${['左上','右上','右下','左下'][n]}">${art}</div>`
   });
   return `<div class="lbPane">${pane}</div><small>金底窗格固定 · 留意紫色花瓣的朝向</small>`
  },token=>{
   if(!/^tile[1-3]$/.test(token))return;
   const i=Number(token[4]);angle[i]=(angle[i]+1)%4;turns--;
   if(matched()===4)return 'win';
   if(!turns)return 'fail'
  })
 }

 function optics(seed){
  const [a,b,c]=shuffle([0,1,2,3],seed);
  const points=[[1,a],[1,b],[4,b],[4,c]];
  const mask=[3,5,6,7,9,10,11,12,13,14,15][seed%11];
  const orientation=points.map((_,i)=>Math.sign(i<2?b-a:c-b)*((mask>>i)&1?-1:1));
  let turns=6;
  const center=n=>25+50*n;
  function trace(){
   let dx=1,dy=0,x=0,y=a,hits=0;
   const path=[[x,y]];
   // A light ray entering a reversible mirror system from outside cannot
   // enter a closed orbit. Stop at the first edge and show the exit point.
   while(x>=0&&x<6&&y>=0&&y<4){
    x+=dx;y+=dy;
    const i=points.findIndex(([mx,my])=>x===mx&&y===my);
    if(i>=0){
     const s=orientation[i];
     [dx,dy]=[dy*s,dx*s];path.push([x,y]);hits++
    }
    if(x===5&&y===c)break
   }
   path.push([x,y]);
   return {path,hits,lit:x===5&&y===c}
  }
  return game(()=>['光束经过 '+trace().hits+' 面镜','还可转 '+turns+' 次'],()=>{
   const ray=trace();
   const dots=join(range(24),i=>`<circle cx="${center(i%6)}" cy="${center(Math.floor(i/6))}" r="2" fill="#7a719b"/>`);
   const beam=ray.path.map(([x,y])=>center(x)+','+center(y)).join(' ');
   const board=svg('0 0 300 200',`<rect width="300" height="200" fill="#292043"/>${dots}<polyline points="${beam}" stroke="#ffbf51" stroke-width="7" opacity=".34"/><polyline points="${beam}" stroke="#ffdf81" stroke-width="3"/><path d="M10 ${center(a)-12}l24 12-24 12Z" fill="#ffd986"/><circle cx="275" cy="${center(c)}" r="14" stroke="#6feac2" stroke-width="4" fill="${ray.lit?'#6feac2':'none'}"/><circle cx="275" cy="${center(c)}" r="5" fill="#6feac2"/>`);
   const mirrors=join(points,([x,y],i)=>{
    const down=orientation[i]>0;
    const icon=svg('0 0 40 40',`<path d="M6 ${down?6:34}L34 ${down?34:6}" stroke="white" stroke-width="5"/>`);
    return button('mirror'+i,icon,`aria-label="转动第${y+1}行第${x+1}列反光镜，当前${down?'左上至右下':'左下至右上'}" style="left:${center(x)/3}%;top:${center(y)/2}%"`)
   });
   return `<div class="lbDiagram lbOptics">${board}${mirrors}</div><small>金色三角发光 · 绿色圆环接收</small>`
  },token=>{
   if(!/^mirror[0-3]$/.test(token))return;
   orientation[Number(token[6])]*=-1;turns--;
   if(trace().lit)return 'win';
   if(!turns)return 'fail'
  })
 }
 return {
  2:{title:'六教连廊',hint:'点相邻教室移动。每条实线走一次，最后到绿圈。',flavor:'求真的数学史讲座快开场了，引理貂还在六教找路。',create:corridor},
  3:{title:'超算排班',hint:'按队列顺序分配任务，两台机器都不能超时。',flavor:'贵系超算赛还剩十几秒，松鼠连栗子都分两排啃。',create:compute},
  4:{title:'校庆茶铺',hint:'三天共用一批茶，每天选一单，收摊时赚够目标点数。',flavor:'校庆年会刚散场，算盘鹊已在二校门支起茶摊。',create:shop},
  7:{title:'茶园博弈',hint:'轮流从两端取一片茶叶，全部取完后分高者胜。',flavor:'茶芽熊说只是来蹭姚班的课，转眼就算好了后三步。',create:tea},
  13:{title:'紫荆显色',hint:'每点一次，指定的两瓶各进一色。让三瓶同时变紫。',flavor:'科普日的变色材料也来校庆了，先换一身清华紫。',create:vials},
  15:{title:'礼堂窗花',hint:'点窗格顺时针转 90°，拼出整窗转 90° 后仍重合的图案。',flavor:'莫比乌蛇给大礼堂剪了窗花，铺开才发现有几格贴反了。',create:windowArt},
  16:{title:'光路接力',hint:'点反光镜切换倾斜方向，把左边的光送到右侧绿环。',flavor:'近代光学实验室下课了，小晷鸮还想把一束光送回宿舍。',create:optics}
 }
})();
if(typeof module!=='undefined'&&module.exports)module.exports=LabB;
