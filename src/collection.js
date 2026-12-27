'use strict';
function createCollection({L,T,state,btn,strong,sheet,save,fx,show,bookScreen,remount}){
 const P=L.individuals,Y=L.year;
 const pretty=n=>Math.round(n*100)+'%';
 const print=p=>(p.shiny?'✧ 异色 · ':'')+p.nature+' · '+p.talent;
 const all=s=>s.xp.reduce((n,v,i)=>n+(v>=0?P.list(s,i).length:0),0);
 const origin=(id,r)=>{
  if(r.site===-2)return '早期存档 · 相遇日期未记录';
  const seed=state().seed;
  let name;
  if(r.site===-1)name='二校门';
  else if(r.site<21)name=SPOTS[r.site].label;
  else if(r.site===59)name=Expeditions.byId(id)?.place;
  else if(r.site===60)name=Y.guest({seed,clock:r.tick}).place;
  else if(r.site>=30&&r.site<=51)name=WildPlaces.area(r.site-30,r.tick,seed)[0];
  const d=String(r.date);
  return (name??'清华园')+' · '+d.slice(0,4)+'年'+Number(d.slice(4,6))+'月'+Number(d.slice(6))+'日'
 };
 function info(id,site,action='inviteMore'){
  const s=state(),r=P.candidate(s,id,site),v=P.describe(s,id,r);
  return '<div class="geneHint'+(v.shiny?' gilded':'')+'"><b>'+print(v)+'</b>　攻 '+v.a+' / 体 '+v.d+'<br><small>'+v.effect+'　·　身高 '+v.height+' cm</small></div>'+
   (s.xp[id]<0?'':P.canAdd(s,id,r)?btn(action,v.shiny?'✧ 邀请这位异色同窗':'另邀一位 · 收入名册','secondary'):'<small>'+(P.list(s,id).length>=P.cap?'名册已满，请先整理':'已结识这位同窗，下节课再来')+'</small>')
 }
 function button(id){
  const s=state(),p=P.describe(s,id);
  return btn('album:'+id,'<b>'+print(p)+'</b><span>个体名册 '+P.list(s,id).length+'　›</span>','geneOpen'+(p.shiny?' gilded':''))
 }
 let active,slot;
 function page(id,index=0){
  const s=state(),a=P.list(s,id);
  if(!a[index])return;
  active=id;slot=index;
  const v=P.describe(s,id,a[index]),lv=L.level(s.xp[id]);
  const stat=(name,n)=>'<label>'+name+'<i><em style="width:'+Math.round(n*100/31)+'%"></em></i><b>'+n+' / 31</b></label>';
  sheet('album',L.name(id,lv)+' · 名册','共 '+all(s)+' 位同窗　 /　同种 '+a.length+' / '+P.cap,
   '<div class="albumSplit"><section><div class="geneView'+(v.shiny?' gilded':'')+'"><canvas id="geneViewer" aria-label="旋转查看个体"></canvas><b>'+(v.shiny?'✧ 异色':'№ '+(index+1))+'</b></div>'+
   '<small>'+origin(id,a[index])+'</small><h3>'+print(v)+'</h3><p>'+v.effect+'。当前攻击 '+pretty(v.power)+'，体力 '+pretty(v.hp)+'，飞行与游泳速度 '+pretty(v.speed)+'。</p>'+
   stat('攻击潜力',v.a)+stat('体力潜力',v.d)+'<p>身高 '+v.height+' cm　·　体重 '+v.weight.toFixed(1)+' kg</p></section>'+
   '<section><div class="copies">'+a.map((r,i)=>{
    const p=P.describe(s,id,r);
    return btn('copy:'+i,'<b>'+(p.shiny?'✧ ':'')+p.nature+' · '+p.talent+'</b><small>攻 '+p.a+'　体 '+p.d+(i?'':'　上场')+'</small>',i===index?'on':'')
   }).join('')+'</div>'+
   (index?strong('adopt','设为这条进化线的出战个体'):'<p>当前出战个体</p>')+
   '<p>同种伙伴共享等级与剩余体力比例。异色只改变外观。每节课都可寻找新个体，潜力满值提升 5%。</p>'+
   (index?btn('releaseCopy','送别这位同窗','link'):'')+btn('book:'+id,'‹　同窗图鉴','secondary')+'</section></div>','geneWindow');
  show($('geneViewer'),id,L.stage(lv),v)
 }
 function command(op,n,panel){
  const s=state();
  if(op==='album'&&s.xp[n]>=0)return page(n);
  if(panel==='farewell'&&op==='releaseYes'){
   if(P.release(s,active,slot)){save();return page(active)}
  }
  if(panel!=='album')return;
  if(op==='copy')page(active,n);
  if(op==='adopt'&&P.choose(s,active,slot)){remount();save();fx('win');page(active)}
  if(op==='releaseCopy'&&slot>0)sheet('farewell','确定送别？','个体名册',
   '<p>将永久移除这位'+print(P.describe(s,active,P.list(s,active)[slot]))+'伙伴。出战个体和训练进度不变。</p>'+
   strong('album:'+active,'保留')+btn('releaseYes','确认送别','link'),'narrow')
 }
 return {info,button,command,close:()=>bookScreen(active)}
}
