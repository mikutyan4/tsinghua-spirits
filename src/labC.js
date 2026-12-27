'use strict';
// Each visit owns its own turn state. Drawing a board never consumes randomness.
const LabC=(()=>{
 const rows=(a,f)=>a.map(f).join('');
 const range=n=>Array.from({length:n},(_,i)=>i);
 function shuffle(a,seed){
  const list=a.slice();
  for(let i=a.length-1;i>0;i--){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const j=Math.floor((seed>>>8)*(i+1)/16777216);
   [list[i],list[j]]=[list[j],list[i]]
  }
  return list
 }
 const button=(token,label,cls='',attr='')=>'<button class="'+cls+'" data-do="lab:'+token+'" '+attr+'>'+label+'</button>';
 const grid=(n,body,width=480)=>'<div class="cg" style="grid-template-columns:repeat('+n+',minmax(0,1fr));max-width:'+width+'px">'+body+'</div>';
 const svg=(box,art)=>'<svg viewBox="'+box+'" aria-hidden="true">'+art+'</svg>';
 const status=(a,b)=>'<div class="cs" role="status"><b>'+a+'</b><span>'+b+'</span></div>';
 const css=`
 .labC{display:grid;gap:10px;font-size:14px;text-align:center;color:#36234f;font-variant-numeric:tabular-nums}
 .labC .cg{width:100%;margin:auto;display:grid;gap:6px}
 .labC .cs{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 10px;text-align:left;color:#5f4971;font-size:13px}
 .labC .cs b{color:#482569}
 .labC .cg button{display:flex;min-width:0;min-height:41px;white-space:normal;padding:7px 3px;font-size:14px;gap:3px;line-height:1.4}
 .labC svg{width:100%;height:auto;display:block;fill:none;stroke:none}
 .labC .cg .pressed{box-shadow:inset 0 0 0 2px #ad621b;background:#ffebb1;color:#522510}
 .labC .cg .fixed,.labC .fixed{background:#d6f0e9;color:#136356;font-weight:bold;opacity:1}
 .labC .fold{border-radius:12px;background:#f4ede2;padding:9px}
 .labC .cg .piece{padding:0;border:none;aspect-ratio:1;min-height:0;overflow:hidden;border-radius:6px}
 .labC .cg .piece.pressed{outline:3px solid #de8724;outline-offset:1px}
 .labC .cg .bird{flex-direction:column;font-size:12px;padding:3px;min-height:61px}
 .labC .bird svg{width:52px}
 .labC .cg .ink{font:700 20px var(--serif,serif);min-height:46px}
 .labC .cg .record{display:block;font-size:13px}
 .labC .record small{display:block;font-size:12px}
 .labC .cg .news{font-weight:700;min-height:49px;opacity:1}
 .labC .cg .pic{background:#29435d;color:#f7cd70}
 .labC .cg .print{background:#81435e;color:#fff6e6}
 .labC .cg .print2{background:#326662;color:white}
 `;
 function station(title,hint,flavor,init){
  return {title,hint,flavor,create(seed){
   const [render,play]=init(seed);
   let closed=false;
   return {
    html:()=>'<div class="labC"><style>'+css+'</style>'+render()+'</div>',
    act(token){
     if(closed||typeof token!=='string')return;
     const result=play(token);
     if(result==='win'||result==='fail'){closed=true;return result}
    }
   }
  }}
 }

 // One original panoramic print, cropped using the same coordinates on each tile.
 const cloth=station('拼染荷塘','对照小样，依次点两块布交换位置。六次内拼好。','建华楼等着布展，月亮却被缝进了水底。',seed=>{
  const sky=['#593366','#174363','#995548'][seed%3];
  const art=`<path fill="${sky}" d="M0 0h300v200H0z"/>
  <circle cx="73" cy="53" r="33" fill="#ffdf8c"/>
  <path d="M0 105Q54 50 142 88T300 58V200H0" fill="#416f7b"/>
  <path d="M0 106Q73 97 145 110T300 97V200H0" fill="#1e5358"/>
  <path d="M82 109Q155 12 242 110L223 111Q156 48 103 111Z" fill="#fff2c8"/>
  <path d="M88 91Q156 13 234 91M160 48v15M120 61l5 13M201 61l-6 13" stroke="#ffa767" stroke-width="5"/>
  <path d="M22 129h104m-87 13h56m46-16h37m-48 24h75m48-27h40" stroke="#ffe6ac" stroke-width="3"/>
  <path fill="#7db099" d="M0 161Q57 116 105 170L55 173 94 185Q27 196 0 177M111 200Q171 132 279 174L218 185 300 196V200"/>
  <path d="M206 164Q157 161 153 125Q177 125 193 140Q187 114 205 97Q218 115 218 138Q226 119 260 119Q252 154 206 164" fill="#ff9eaa"/>
  <path d="M206 164Q180 151 205 115Q227 144 206 164" fill="#ffe6cf"/>
  <path d="M274 0Q251 28 267 75M293 0Q261 34 286 91M242 0Q229 21 242 49" stroke="#b1d395" stroke-width="6"/>`;
  const ids=range(6),tiles=shuffle(ids,seed);
  const right=()=>tiles.filter((v,i)=>i===v).length;
  if(right()>2)tiles.push(...tiles.splice(0,3));
  let selected=-1,left=6;
  const labels=['圆月','桥顶','柳枝','浮叶','水纹','荷花'];
  return [()=>status('归位 '+right()+'/6 · 余 '+left+' 次','<span style="display:block;width:98px">'+svg('0 0 300 200',art)+'</span>')+
   grid(3,rows(tiles,(v,i)=>button('p'+i,svg((v%3)*100+' '+Math.floor(v/3)*100+' 100 100',art),
    'piece'+(selected===i?' pressed':''),'aria-pressed="'+(selected===i)+'" aria-label="布片 '+(i+1)+'，'+labels[v]+'"')),278),
   token=>{
    if(!/^p[0-5]$/.test(token))return;
    const i=+token[1];
    if(selected<0){selected=i;return}
    const j=selected;selected=-1;
    if(i===j)return;
    [tiles[i],tiles[j]]=[tiles[j],tiles[i]];
    left--;
    if(right()===6)return 'win';
    if(!left)return 'fail'
   }]
 });

 const facade=station('主楼合模','每次给连续三列加一层，让五列都碰到虚线。','模型交图前一晚，主楼的两翼还摊在桌上。',seed=>{
  const line=[1+seed%2,1+(seed>>1&1),1+(seed>>2&1)];
  const goal=range(5).map(i=>line.reduce((n,h,j)=>n+(i>=j&&i<j+3?h:0),0));
  const height=range(5).fill(0),steps=[];
  const limit=goal[2];
  function render(){
   const art=rows(height,(n,i)=>{
    const x=5+64*i,y=144-goal[i]*19;
    const storeys=rows(range(n),k=>'<g transform="translate('+x+' '+(125-19*k)+')"><rect width="60" height="19" fill="#b46a51"/><path d="M0 1h60" stroke="#ffdfab" stroke-width="2"/><path d="M10 7v7m13-7v7m14-7v7m13-7v7" stroke="#502f46" stroke-width="6"/></g>');
    return storeys+'<path d="M'+x+' 144v-'+(144-y)+'h60V144" stroke="'+(n===goal[i]?'#037260':'#603483')+'" stroke-width="2" stroke-dasharray="4 4"/>'+
      '<text x="'+(x+30)+'" y="'+(y-6)+'" text-anchor="middle" fill="#3c205f" font-size="14" font-weight="700">'+n+'/'+goal[i]+'</text>'
   });
   const done=steps.length===limit;
   return status('施工 '+steps.length+'/'+limit,'已建层数 / 设计层数')+
    svg('0 0 326 150','<rect width="326" height="150" rx="12" fill="#e0f0f1"/>'+art+'<path d="M0 145h326" stroke="#523c50" stroke-width="4"/>')+
    grid(3,rows(['第 1–3 列','第 2–4 列','第 3–5 列'],(label,i)=>button('b'+i,label,'',done?'disabled':'')))+
    grid(2,button('undo','撤上一步','',steps.length?'':'disabled')+button('check','验收','primary',done?'':'disabled'))
  }
  return [render,token=>{
   if(token==='check'&&steps.length===limit)return height.every((v,i)=>v===goal[i])?'win':'fail';
   const undo=token==='undo'&&steps.length;
   if(!undo&&(!/^b[012]$/.test(token)||steps.length===limit))return;
   const i=undo?steps.pop():+token[1];
   if(!undo)steps.push(i);
   for(let j=i;j<i+3;j++)height[j]+=undo?-1:1
  }]
 });

 // Simultaneous change of both ponds. Each forecast has multiple safe schedules.
 const water=station('校河分水','每轮两池各降一格，来水全给一池。六轮结算都要保持 1–7 格。','万泉河的水到了，别让月鲤搁浅，也别淹了桥。',seed=>{
  const forecasts=['54432211','44143421','52324431','43323441','55142322','51314432','41341442','44433123','41144233','44134243','51344214','41143324'];
  const flow=Array.from(forecasts[seed%forecasts.length],Number);
  const level=flow.splice(0,2);
  if(seed&1)level.reverse();
  let turn=0;
  function pond(n){
   const y=112-n*14;
   return svg('0 0 138 122',`<rect width="138" height="122" rx="12" fill="#e5edea"/>
    <path d="M0 ${y}q17-5 34 0t34 0 34 0 36 0V122H0" fill="#359b9b"/>
    <path d="M0 ${y+6}q17-5 34 0t34 0 34 0 36 0" stroke="#a4f0d6" stroke-width="2"/>
    <path d="M66 ${y+2}q9-13 19-4l8-5v11l-8-3q-11 7-19 1" fill="#ffbe6d"/>
    ${rows(range(8),k=>'<path d="M9 '+(112-k*14)+'h13" stroke="#203b56" stroke-width="2"/>')}
    <circle cx="69" cy="48" r="20" fill="#fff9e8"/>
    <text x="69" y="56" text-anchor="middle" fill="#16475b" font-size="24" font-weight="700">${n}</text>`)
  }
  return [()=>status('来水预报','已调度 '+turn+'/6')+
   grid(6,rows(flow,(v,i)=>'<b style="padding:5px 0;border-radius:8px;background:'+(i===turn?'#523178;color:white':i<turn?'#d7f0e1':'#e9e1ed')+'">'+(i<turn?'✓':'+'+v)+'</b>'))+
   grid(2,rows(level,pond),340)+grid(2,rows(['荷塘','水木清华'],(name,i)=>button('w'+i,'引入'+name,'primary','aria-label="'+name+'现有'+level[i]+'格，引入来水"')),340),
   token=>{
    if(!/^w[01]$/.test(token))return;
    level[0]--;level[1]--;level[+token[1]]+=flow[turn++];
    if(level.some(n=>n<1||n>7))return 'fail';
    if(turn===flow.length)return 'win'
   }]
 });

 const birds=station('荷塘观鸟','先记住三只鸟的位置。合上图鉴后，按提示顺序找鸟。','荷塘边的老熟人，今天换了三根树枝。',seed=>{
  const names=['喜鹊','麻雀','乌鸫'];
  const order=shuffle(range(3),seed+743),spots=shuffle(range(9),Math.imul(seed,43891));
  const shown=new Set();
  let memory=false,found=0,miss=0;
  function drawing(v){
   const twig='<path d="M4 36Q28 30 63 36" stroke="#846545" stroke-width="3"/>';
   if(v>2)return svg('0 0 66 40',twig+'<path d="M37 32Q10 34 13 10Q38 11 37 32M37 30Q42 8 56 13Q53 27 37 30" fill="#78a884"/>');
   const body=['#203650','#a0502a','#343047'][v];
   return svg('0 0 66 40',twig+`<path d="M27 24L${v?9:0} 32L27 16" fill="${body}"/>
    <ellipse cx="33" cy="21" rx="16" ry="12" fill="${['#fffafa','#ecc290','#2c253b'][v]}"/>
    <circle cx="45" cy="13" r="10" fill="${body}"/><circle cx="48" cy="11" r="2" fill="white"/>
    <path d="M54 11l9 4-9 2" fill="${v===2?'#f7ab2e':'#432945'}"/>
    <path d="M12 22Q29 5 40 19Q29 32 12 22" fill="${['#2a6572','#7a3d2b','#54465f'][v]}"/>`);
  }
  return [()=>status(memory?'找一找 · '+(names[order[found]]||'完成'):'观察枝头',memory?'找到 '+found+'/3 · 失误 '+miss+'/2':'每种鸟各一只')+
   grid(3,rows(spots,(v,i)=>{
    const open=!memory||shown.has(i);
    const label=open?names[v]||'树叶':'？';
    return button('v'+i,open?drawing(v)+label:label,'bird'+(open&&v<3?' fixed':''),open?'disabled':'aria-label="枝头 '+(i+1)+'"')
   }),315)+(memory?'<small>路线　'+order.map(i=>names[i]).join(' → ')+'</small>':button('hide','记好了 · 合上图鉴','primary')),
   token=>{
    if(!memory){if(token==='hide')memory=true;return}
    if(!/^v[0-8]$/.test(token))return;
    const i=+token[1];
    if(shown.has(i))return;
    if(spots[i]===order[found]){
     shown.add(i);
     if(++found===3)return 'win'
    }else{
     if(spots[i]>2)shown.add(i);
     if(++miss===2)return 'fail'
    }
   }]
 });

 const court=station('明理质证','点选三段录像，连续覆盖证词中的半小时。核对人名和地点后提交。','谁搬走了二校门的展板？明理楼模拟法庭开庭了。',seed=>{
  const who=['林墨','许言','陈晴','唐溪'],places=['大礼堂','图书馆','主楼','美院'];
  const name=who[seed%4],site=places[(seed+Math.floor(seed/4))%4],hour=8+seed%10;
  const time=k=>hour+':'+String(k*5).padStart(2,'0');
  const [a,b]=[[1,4],[2,3],[2,5],[3,4],[3,5],[1,3]][seed%6];
  const clips=shuffle([[0,a,name,site],[a,b,name,site],[b,6,name,site],[0,b,who[(seed+1)%4],site],
    [a,6,name,places[(places.indexOf(site)+1)%4]],[1,5,name,site]],seed*5369);
  const chosen=new Set();
  const covered=i=>[...chosen].some(j=>{
   const [l,r,n,s]=clips[j];
   return l<=i&&i<r&&name===n&&site===s
  });
  const slots=range(6);
  return [()=>'<div class="fold">'+name+'说「'+time(0)+' 至 '+time(6)+'，我一直在'+site+'。」</div>'+
    status('录像 '+chosen.size+'/3','相符时段 · 每格 5 分钟')+
    grid(6,rows(slots,i=>'<small class="'+(covered(i)?'fixed':'')+'" style="padding:5px 0;border-bottom:2px solid">:'+String(i*5).padStart(2,'0')+'</small>'))+
    grid(2,rows(clips,([l,r,n,s],i)=>button('e'+i,n+' · '+s+'<small>'+time(l)+' – '+time(r)+'</small>',
     'record'+(chosen.has(i)?' pressed':''),'aria-pressed="'+chosen.has(i)+'"')))+
    button('file','提交证据','primary',chosen.size===3?'':'disabled'),
   token=>{
    if(token==='file'&&chosen.size===3)return slots.every(covered)?'win':'fail';
    if(!/^e[0-5]$/.test(token))return;
    const i=+token[1];
    if(chosen.has(i))chosen.delete(i);else if(chosen.size<3)chosen.add(i)
   }]
 });

 const paper=station('头版截稿','从空格起向右或向下排稿，填满头版。别压住题图或越界。','大礼堂的钟响了，印刷机已经热好了。',seed=>{
  const items=shuffle(seed%2?['接力赛','校纪录','看台']:['荷花展','观鸟记','游园'],seed*3701);
  const corner=seed%3+(seed%2)*4;
  const fixed=range(12).map(i=>[0,1,4,5].includes(i-corner)?'题图':'');
  const placed=[];
  let vertical=false,miss=0,notice='';
  function layout(){
   const cells=fixed.slice();
   placed.forEach((indices,k)=>indices.forEach((idx,j)=>cells[idx]=items[k][j]));
   return cells
  }
  function render(){
   const cells=layout(),next=items[placed.length];
   return status('清华园小报　'+placed.length+'/3 稿','剩余试错 '+(3-miss)+' 次')+
    '<div class="fold">稿件顺序　'+rows(items,(v,i)=>i===placed.length?'<b>【'+v+'】</b>':v+' ')+'</div>'+
    grid(4,rows(cells,(v,i)=>{
     const k=placed.findIndex(arr=>arr.includes(i));
     const pic=fixed[i];
     return button('n'+i,pic?['题','图','','','已','定'][i-corner]:v||'＋',
      'news '+(pic?'pic':v?k===1?'print2':'print':''),v?'disabled':'aria-label="第 '+(1+Math.floor(i/4))+' 行第 '+(1+i%4)+' 格"')
    }),340)+
    '<div style="min-height:22px">'+(notice||(next?'《'+next+'》占 '+next.length+' 格　'+(vertical?'↓ 向下':'→ 向右'):'排版完成'))+'</div>'+
    grid(2,button('turn',vertical?'改向右 →':'改向下 ↓')+button('undo','撤回上篇','',placed.length?'':'disabled'))
  }
  return [render,token=>{
   if(token==='turn'){vertical=!vertical;notice='';return}
   if(token==='undo'){placed.pop();notice='';return}
   if(!/^n([0-9]|1[01])$/.test(token))return;
   const start=+token.slice(1),cells=layout();
   if(cells[start])return;
   const block=range(items[placed.length].length).map(i=>start+i*(vertical?4:1));
   if(block.some(i=>i>=12||cells[i]||!vertical&&Math.floor(start/4)!==Math.floor(i/4))){
    notice='此处放不下，试试换方向或起点';
    if(++miss===3)return 'fail';
    return
   }
   placed.push(block);notice='';
   if(placed.length===items.length)return 'win'
  }]
 });

 const poem=station('月下连诗','照着诗句，沿上下左右相邻的字走完全诗。每格只走一次。','月鲤一甩尾，刚写好的两行诗散进了荷塘。',seed=>{
  const verse=['桥边新月起池底碎星摇','荷叶托风住长廊送晚晴','银杏铺秋路车铃唤早晴','旧馆翻书响新荷带雨香','石阶藏晚照白塔入清波','小径留灯影西风染树梢'][seed%6];
  const path=[0,4,8,9,10,6,2,3,7,11].map(i=>{
   let x=i%4,y=Math.floor(i/4);
   if(seed&4)x=3-x;
   for(let n=seed%4;n>0;n--)[x,y]=[3-y,x];
   return 4*y+x
  });
  const letters=shuffle(Array.from('塘月霜青燕笺'),seed*7903);
  const chars=range(16).map(i=>path.includes(i)?verse[path.indexOf(i)]:letters.pop());
  const route=[];
  let miss=0;
  const adjacent=i=>{
   if(!route.length)return true;
   const j=route.at(-1);
   return Math.abs(i%4-j%4)+Math.abs(Math.floor(i/4)-Math.floor(j/4))===1
  };
  return [()=>status('连字 '+route.length+'/10','剩余试错 '+(3-miss)+' 次')+
   '<div class="fold" style="font:700 19px var(--serif,serif)">'+rows([...verse],(v,i)=>(i===5?'　':'')+
    '<span style="color:'+(i<route.length?'#147763':i===route.length?'#c04328':'#58386f')+'">'+v+'</span>')+'</div>'+
   grid(4,rows(chars,(v,i)=>{
    const last=route.at(-1)===i;
    return button('s'+i,v,'ink '+(last?'pressed':route.includes(i)?'fixed':''),route.includes(i)||!adjacent(i)?'disabled':'')
   }),272)+button('undo','退一格','',route.length?'':'disabled'),
   token=>{
    if(token==='undo'){route.pop();return}
    if(!/^s([0-9]|1[0-5])$/.test(token))return;
    const i=+token.slice(1);
    if(route.includes(i)||!adjacent(i))return;
    if(chars[i]!==verse[route.length]){
     if(++miss===3)return 'fail';
     return
    }
    route.push(i);
    if(route.length===verse.length)return 'win'
   }]
 });
 return {5:cloth,11:facade,12:water,14:birds,18:court,19:paper,20:poem}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=LabC;
