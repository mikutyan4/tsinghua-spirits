'use strict';
// Points and benefits are fictional. See docs/dining.md for the menu sources.
const Canteen=(()=>{
 const halls=[
  {label:'清芬园',x:167,z:-106,tx:175,tz:-100,special:'轻食与甜点'},
  {label:'桃李园',x:24.4,z:-605.5,tx:17.94,tz:-610.65,special:'早餐与热饮'},
  {label:'紫荆园',x:215.8,z:-687,tx:215.3,tz:-696.65,special:'热菜与夜宵'},
  {label:'玉树园',x:521.67,z:-703.3,tx:521.48,tz:-710,special:'川味与拌饭'},
  {label:'芝兰园',x:671.18,z:-545,tx:670.85,tz:-555,special:'家常与烤肉'},
  {label:'丁香园',x:45.07,z:-304.3,tx:44.6,tz:-314,special:'肠粉与汤面'},
  {label:'听涛园',x:64.02,z:-176.2,tx:64.7,tz:-167,special:'香锅与面食'}
 ];
 const dishes=[
  ['鸡丝凉面',5,75,'休息多回 8% 体力',{rest:.08}],
  ['蓝莓山药',4,45,'邀请成功率 +15 个百分点',{charm:15}],
  ['水果排骨',8,100,'首次换人免伤',{swap:true}],
  ['煎饼',4,100,'全体恢复至满体力',{}],
  ['豆浆',2,40,'开场灵感 +1',{energy:1}],
  ['煎饼配豆浆',6,100,'开场灵感 +1',{energy:1}],
  ['铁板烧',8,90,'伤害提高 8%',{power:.08}],
  ['荷叶粥',3,60,'每位伙伴首次受击减伤 25%',{shell:.25}],
  ['椰子鸡',8,100,'休息额外获得 1 格灵感',{focus:1}],
  ['海南鸡饭',7,100,'每位伙伴首次受击减伤 25%',{shell:.25}],
  ['麻辣烫',6,65,'开场灵感 +2',{energy:2}],
  // Keep the original relief meal's saved ID 11 and all previous hall indices.
  ['爱心套餐',0,100,'免费为全体恢复体力',{}],
  ['宜宾燃面',5,70,'伤害提高 6%',{power:.06}],
  ['李庄白肉',6,85,'每位伙伴首次受击减伤 18%',{shell:.18}],
  ['石锅拌饭',7,95,'开场灵感 +1',{energy:1}],
  ['锅包肉',6,85,'邀请成功率 +10 个百分点',{charm:10}],
  ['蜜枣翅根',5,70,'休息多回 10% 体力',{rest:.10}],
  ['阿布拉烤羊排',9,100,'伤害提高 8%',{power:.08}],
  ['肠粉',3,55,'邀请成功率 +8 个百分点',{charm:8}],
  ['滑县羊肉汤',6,75,'休息额外获得 1 格灵感',{focus:1}],
  ['河南烩面',6,90,'每位伙伴首次受击减伤 15%',{shell:.15}],
  ['臊子面',4,65,'开场灵感 +1',{energy:1}],
  ['麻辣香锅',7,80,'开场灵感 +2',{energy:2}],
  ['牛肉拉面',6,90,'休息多回 8% 体力',{rest:.08}]
 ].map(([name,price,hp,text,buff],id)=>({name,price,hp,text,buff,id,hall:id===11?-1:id>=12?3+Math.floor((id-12)/3):Math.min(2,Math.floor(id/3))}));
 const skins=[['紫荆',0],['荷塘月色',16],['银杏知秋',32],['星轨之夜',56],['月下回信',null],['园子拾光',null],['百团纪念',null],['七星伴读',null],['满星院徽',null],['亭畔秋光',null],['满园足迹',null]];
 const init=(count=147)=>({ridePass:false,deliveries:0,skin:0,skins:[0],balance:18,health:Array(count).fill(1000),meal:-1});
 const fit=s=>s.party.some(i=>s.health[i]>0);
 const aid=s=>!fit(s)||s.balance<2;
 function menu(s,hall){
  // Any recruited 经管 partner, including a reserve, can arrange the group rate.
  const discount=s.xp.some((xp,id)=>id<147&&id%21===4&&xp>=0);
  return dishes.filter(d=>d.hall===hall||d.hall===-1&&aid(s))
   .map(d=>({...d,listPrice:d.price,price:discount&&d.price>=5?d.price-1:d.price}))
 }
 const active=s=>dishes[s.meal];
 const boxPrice=2;
 const hungry=s=>s.party.filter(i=>s.health[i]>0&&s.health[i]<1000);
 function unpack(s){
  if(!s.lunchbox)return false;
  const ids=hungry(s);
  if(!ids.length)return false;
  for(const i of ids)s.health[i]=Math.min(1000,s.health[i]+500);
  s.lunchbox=false;
  return true
 }
 function buy(s,hall,id,pack=false){
  if(!Number.isInteger(id)||!halls[hall]||s.where!==51+hall)return;
  const dish=menu(s,hall).find(d=>d.id===id);
  if(!dish||s.balance<dish.price)return;
  if(typeof pack!=='boolean'||pack&&(s.lunchbox||!dish.price||s.balance<dish.price+boxPrice))return;
  const before=s.health.slice(),prev=s.meal,cost=dish.price+(pack?boxPrice:0);
  s.balance-=cost;
  if(pack)s.lunchbox=true;
  const stop=hall===1&&s.story===2;
  if(stop)s.story=3;
  s.health=s.health.map((hp,i)=>s.xp[i]<0?hp:Math.min(1000,hp+dish.hp*10));
  if(Object.keys(dish.buff).length)s.meal=id;
  return {before,prev,dish,cost,pack,stop}
 }
 function purchase(s,i){
  if(i===-1){
   if(s.ridePass||s.balance<28)return false;
   s.ridePass=true;s.balance-=28;return true
  }
  if(!Number.isInteger(i)||!skins[i])return false;
  if(!s.skins.includes(i)){
   const cost=skins[i][1];
   if(cost===null||s.balance<cost)return false;
   s.balance-=cost;s.skins.push(i)
  }
  s.skin=i;return true
 }
 return {boxPrice,hungry,unpack,skins,purchase,halls,dishes,init,fit,aid,menu,active,buy}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Canteen;

// Tiny painted menu icons. All coordinates are in the plate's own viewBox.
function plate(id){
 const disc=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
 const stroke=(path,c,w=2,fill='none')=>'<path d="'+path+'" stroke="'+c+'" stroke-width="'+w+'" fill="'+fill+'"/>';
 const rice='#fff9de',soy='#ac512b',leaf='#559052',egg='#ffc859';
 let fill=[egg,rice,'#c75839','#e7a251',rice,egg,'#8d493b','#bfd188','#fff1c5','#fff6da','#ba4321',rice][id];
 let food='';
 if(id===1){
  for(let j=0;j<5;j++)food+=disc(21+j*5,28+4*Math.cos(4*j),6,'#69398d')+disc(20+j*5,26+4*Math.cos(4*j),1.7,'#c593dd');
  food+=stroke('M29 19Q29 8 40 12Q39 20 29 19',leaf,1,leaf)
 }else if(id===3||id===5){
  food=stroke('M12 24L35 11L52 31L28 51Z',soy,1.4,'#f2bf68')+stroke('M12 24L38 27L28 51Z','#c57e3d',1.5,'#ffe3a0')+stroke('M19 25L32 20M35 31L45 24M32 34L38 31',leaf,3);
  if(id===5)food+=disc(48,42,11,'#cba68e')+disc(48,42,9,rice)
 }else if(id===4||id===7){
  food=stroke('M18 26Q22 15 34 17','#fff',3)+disc(19,34,2,'#fff');
  if(id===7)food+=stroke('M26 31Q32 21 45 24Q39 37 26 31M20 42L34 30',leaf,1,leaf)
 }else{
  if(id===0||id===10)for(let j=0;j<7;j++)food+=stroke('M'+(15+j*3)+' 24q13 -14 9 4t7 10','#fff0a7',1.8);
  for(let j=0;j<14;j++){
   const a=j*2.4,x=32+4.4*Math.sqrt(j)*Math.cos(a),y=32+4.4*Math.sqrt(j)*Math.sin(a);
   food+=disc(x,y,j<7?5:3,[id===0||id===8||id===9?'#efbd8a':soy,leaf,'#dc5735',egg][j%4])+disc(x-1,y-1,1.5,'#ffffff88')
  }
  if(id===6||id===9)food+=stroke('M18 30l10 -10m-6 17l12 -13m-6 19l13 -14',id===9?'#ebbc84':'#843725',5);
  if(id===11)food+=disc(28,29,12,'#fff')+disc(29,28,6,egg)
 }
 return '<svg class="plate" aria-hidden="true" viewBox="0 0 64 64">'+disc(32,34,30,'#d5c9c1')+disc(32,31,30,'#fff')+disc(32,31,26,'#7da0ac')+disc(32,31,24,rice)+disc(32,31,22,fill)+food+'</svg>'
}
