'use strict';
// Map and right-hand directory share one selection. Brown footprints are
// clickable even when their names are not in the curated directory.
function createCampusGuide({doors,btn,icon,rows,trip}){
 const trails=[...SportsTrails.sites,...DormTrails.sites];
 const games={...ShowRooms,...LivingRooms,...StudyRooms,cafe:CafeRoom,course:CourseRoom,packing:PackingRoom};
 const game=p=>p.trip==null?games[p.kind]:StudioEvents[p.trip];
 function room(p){
  return {place:p,game:game(p),key:'room'+p.kind}
 }
 function nearby(x,z){
  return trails.find(p=>Math.hypot(p.x-x,p.z-z)<18||
   Math.hypot(p.cx-x,p.cz-z)<({zijing:55,west:52,basket:14,soccer:45,clobby:10,dorm:10}[p.id]))
 }
 const normalize=str=>str.toLowerCase().replace(/[\s，,。·、]/g,'').replace(/东大操场/g,'东操').replace(/西大操场/g,'西操').replace(/紫荆操场/g,'紫操').replace(/西南联合大学/g,'西南联大').replace(/紫金/g,'紫荆')
  .replace(/fit(楼|大楼)?|信息科学技术大楼/g,'信息科学技术楼').replace(/李兆基楼/g,'李兆基科技大楼').replace(/北体育馆/g,'北体').replace(/木工桥/g,'木拱桥')
  .replace(/宿舍/g,'公寓').replace(/紫荆学生公寓/g,'紫荆公寓')
  .replace(/^([一二三四五六])教(?=($|[^学]))/,'第$1教学楼');
 const point=(x,z)=>'left:'+(x+940)/19+'%;top:'+(z+910)/23.5+'%';
 let tab=0,zoom=1;
 function open({sheet,tabs,go,spots,s}){
  const gold=k=>s.visits[k]?'✓　':'';
  const buildings=doors.landmarks.map(p=>({
    label:p.name,desc:(p.trip!=null?(s.fieldScores[League.season.trips.indexOf(trip(p.trip))]?'✓　':''):gold(room(p).key))+game(p).title,
    x:p.tx,z:p.tz,op:'room:'+p.id,place:p
  }));
  const ranks=['大礼堂','第一教学楼','第二教学楼','第三教学楼','第四教学楼','第五教学楼','第六教学楼','紫荆 C','学生服务','紫荆公寓','蒙民伟音乐厅','新清华学堂','图书馆','清华学堂','中央主楼'];
  function rank(v){const i=ranks.findIndex(r=>v.label.includes(r));return i<0?ranks.length:i}
  buildings.sort((a,b)=>rank(a)-rank(b));
  const lists=[buildings,[
   ...trails.map(p=>({label:p.name,desc:gold('outside'+p.id)+p.title,x:p.x,z:p.z,op:'activity:'+p.id})),
   {label:'东大操场',desc:'东操无人车',x:520,z:-60,op:'travel:0'},
   {label:'东大操场',desc:'马杯接力',x:520,z:-100,op:'sports'},
   {label:'二校门',desc:'纸翼穿环',x:-148,z:482,op:'travel:1'},
   {label:'近春园',desc:'荷塘观鸟',x:-608,z:308,op:'travel:14'}
  ],spots.map(({name,tx,tz,detail},i)=>({label:name,detail,desc:s.visits[League.photoKeys[i]]?'✓ 已留影':'拍摄留影',op:'sight:'+i,x:tx,z:tz}))];
  // One representative doorway per indoor challenge. Keep the shortcuts
  // stable even when more dorms and lecture halls join the public map.
  const itinerary=new Map();
  for(const item of buildings){
   if(item.place.trip!=null)continue;
   const key=room(item.place).key;
   if(!itinerary.has(key))itinerary.set(key,item)
  }
  trails.forEach((p,i)=>itinerary.set('outside'+p.id,lists[1][i]));
  lists[2].forEach((p,i)=>itinerary.set(League.photoKeys[i],p));
  const record=[...itinerary].map(([key,v])=>({...v,done:!!s.visits[key],desc:v.desc+
   (s.visits[key]&&!key.startsWith('photo')?' · '+s.visits[key]+' 分':'')})).sort((a,b)=>Number(a.done)-Number(b.done));
  const n=League.visitCount(s),earned=League.cardProgress(s);
  sheet('map','校园地图','自由探索　 /　'+doors.count+' 处地图轮廓　·　已标注 '+doors.landmarks.length+' 个入口',tabs+
    '<div class="campusGuide"><div class="mapSide">'+
     '<div class="mapHint">点空地前往 · 点楼体选入口'+
     '<button id="minusMap" aria-label="缩小地图">−</button><b id="mapScale"></b><button id="plusMap" aria-label="放大地图">＋</button></div>'+
     '<div id="scrollMap"><div id="campusSheet"><i class="you" style="'+point(px,pz)+'"></i><span id="pinLayer"></span><i id="mapChoice" hidden></i></div></div>'+
     '<div id="mapReadout"></div></div>'+
     '<div class="directory"><div id="guideTabs" class="tabs"></div><input id="filterSites" type="search" aria-label="查找地点" placeholder="搜索楼名、活动或景物"><div id="mapDirectory"></div></div></div>','large campusWindow');
  const m=$('campusSheet'),view=$('scrollMap'),filter=$('filterSites'),readout=$('mapReadout'),mark=$('mapChoice');
  // Merge close markers in screen space at the current zoom. At maximum
  // scale a list still lets adjacent entrances be selected individually.
  let groups=[],visible=[];
  function drawPins(){
   const minSpan=25*1900/m.offsetWidth;
   groups=[];
   for(const v of visible){
    const g=groups.find(p=>Math.hypot(p.x-v.x,p.z-v.z)<minSpan);
    if(g)g.members.push(v);
    else groups.push({x:v.x,z:v.z,members:[v]})
   }
   $('pinLayer').innerHTML=rows(groups,({x,z,members},i)=>{
    const p=members[0],num=members.length;
    const symbol=num>1?num:p.place?'◆':p.op.startsWith('sight')?'✦':'⚑';
    return '<button class="'+(num>1?'cluster':'')+'" title="'+members.map(v=>v.label).join(' · ')+
     '" data-pin="'+i+'" style="'+point(x,z)+'">'+symbol+'</button>'
   })
  }
  function scale(next,x,z){
   const u=x==null?(view.scrollLeft+view.clientWidth/2)/m.offsetWidth:(x+940)/1900;
   const v=z==null?(view.scrollTop+view.clientHeight/2)/m.offsetHeight:(z+910)/2350;
   zoom=Math.min(5,Math.max(1,next));
   m.style.width=(zoom*100)+'%';
   view.scrollLeft=m.offsetWidth*u-view.clientWidth/2;
   view.scrollTop=m.offsetHeight*v-view.clientHeight/2;
   $('mapScale').textContent=zoom+'×';
   $('minusMap').disabled=zoom===1;$('plusMap').disabled=zoom===5;drawPins()
  }
  $('minusMap').onclick=()=>scale(zoom-1);
  $('plusMap').onclick=()=>scale(zoom+1);
  // Drag with a mouse as well as native one-finger touch scrolling.
  // A pan must never teleport the player when the button is released.
  let drag=null,moved=false;
  m.onpointerdown=e=>{
   moved=false;
   if(e.pointerType!=='mouse'||e.button!==0)return;
   drag={x:e.clientX,y:e.clientY,left:view.scrollLeft,top:view.scrollTop}
  };
  m.onpointermove=e=>{
   if(!drag||!(e.buttons&1))return;
   const dx=drag.x-e.clientX,dy=drag.y-e.clientY;
   if(!moved&&Math.hypot(dx,dy)<5)return;
   m.setPointerCapture(e.pointerId);moved=true;
   view.scrollLeft=drag.left+dx;view.scrollTop=drag.top+dy
  };
  m.onpointerup=m.onpointercancel=()=>{drag=null};
  function focusOn(v,scroll=false){
   mark.hidden=false;mark.style.cssText=point(v.x,v.z);
   readout.innerHTML='<span><b>'+v.label+'</b><small>'+(v.detail||v.desc)+'</small></span>'+
    (v.place?btn('approach:'+v.place.id,'楼外'):'')+btn(v.op,v.place?'进楼 ›':'出发 ›','primary');
   if(scroll)scale(Math.max(2,zoom),v.x,v.z)
  }
  function fill(){
   const q=normalize(filter.value);
   const matches=q?lists.flat().filter(v=>normalize(v.label+v.desc+(v.detail||'')).includes(q)):tab===3?record:lists[tab];
   filter.onkeydown=e=>{
    if(e.key==='Enter'&&!e.isComposing&&matches.length)focusOn(matches[0],true)
   };
   visible=matches.filter((v,i)=>tab!==0||q||i<1||/C 楼|第六教学楼 A|紫荆公寓 8|清华学堂$|中央主楼|工字厅|物理楼|罗姆电子|图书馆老馆/.test(v.label));
   drawPins();
   $('mapDirectory').innerHTML=rows(matches,(v,i)=>'<div><button class="pinFocus" aria-label="定位'+v.label+'" data-locate="'+i+'">'+icon('map')+'</button>'+
     btn(v.op,'<span>'+v.label+'</span><small>'+v.desc+'　›</small>')+'</div>')||'<p>没有匹配的地点</p>';
   $('mapDirectory').onclick=e=>{
    const button=e.target.closest('[data-locate]');if(button)focusOn(matches[+button.dataset.locate],true)
   };
   m.onclick=e=>{
    if(moved){moved=false;return}
    const pin=e.target.closest('[data-pin]');
    if(pin){
     const {members,x,z}=groups[+pin.dataset.pin];
     if(members.length===1)focusOn(members[0]);
     else if(zoom<5)scale(zoom+2,x,z);
     else readout.innerHTML=rows(members,v=>btn(v.op,v.label,'secondary'));
     return
    }
    const b=m.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*1900-940,z=(e.clientY-b.top)/b.height*2350-910;
    const place=doors.at(x,z);
    if(place){
     focusOn({label:place.name,desc:game(place).title,op:'room:'+place.id,place,x,z})
    }else go(x,z)
   }
  }
  function switchTo(i){
   tab=i;mark.hidden=true;filter.value='';
   $('guideTabs').innerHTML=rows(['进楼','操场与活动','校园留影','足迹 '+n+'/'+record.length],(name,n)=>'<button data-group="'+n+'" class="'+(tab===n?'on':'')+'">'+name+'</button>');
   readout.innerHTML=tab===3?'<span><b>探索足迹　'+n+' / '+record.length+'</b><small>'+
    (earned<10?'再完成 '+(10-earned)+' 项解锁「亭畔秋光」':earned<30?'再完成 '+(30-earned)+' 项解锁「满园足迹」':'两张纪念卡面已解锁')+(earned>n?' · 含 '+(earned-n)+' 项旧版留影奖励进度':'')+
    '</small></span>'+btn('wallet','校园卡 ›'):tab===2?'<span><b>校园留影　'+League.photoKeys.filter(k=>s.visits[k]).length+' / '+spots.length+'</b><small>点图标查看方位 · 选择景物开始取景</small></span>':'<span><b>蓝点是你的位置</b><small>点数字放大 · 拖动平移 · 点列表图标定位</small></span>'+btn('warp:22','二校门 ›');
   fill()
  }
  $('guideTabs').onclick=e=>{if(e.target.dataset.group!=null)switchTo(+e.target.dataset.group)};
  filter.oninput=fill;switchTo(tab);scale(zoom,px,pz)
 }
 return {open,nearby,trails,room,doors,passport(){tab=3}}
}
