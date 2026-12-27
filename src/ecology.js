'use strict';
// Each save has an 18-day repeating school calendar with seven periods per
// day. Query order, wall-clock time and reloading never influence a draw.
const Ecology=(()=>{
 const periods=['早课','课间','午休','午后','社团','黄昏','晚课'];
 const names=['学堂路口','清华路银杏','图书馆老馆','紫荆 C 楼','新清华学堂','音乐厅外','学堂路白杨','清芬园','第六教学楼','篮球场','万泉河西桥','二校门内','水木清华南岸','东大操场','大草坪西侧','大礼堂台阶','林荫道北段','主楼广场东','清华路河湾','学堂路展板','近春园荷塘'];
 const families=['院系招牌','林间走兽','云端飞羽','水岸游灵','花圃虫族','草木花灵','机关奇兽'];
 // Keep the original six habitat groups and species rarities.
 const habitats=[
  [1,14,16], [9,13,17], [10,12,20], [0,6,15], [11,18,19], [2,4,8]
 ];
 // The two rooftop and two open-water encounters keep their original IDs,
 // rarity and recruitment odds. They never receive a timetable slot.
 const sites=typeof module!=='undefined'&&module.exports?require('./secretSites.js'):SecretSites;
 const specialIds=Object.freeze(sites.map(p=>p.id));
 const exclusive=id=>specialIds.includes(id);
 const guests=[3,5,7],visitors=[],repeatVisitors=[],ranks=[];
 const routes=names.map((label,index)=>({label,index,group:0}));
 const decks=habitats.map((sites,i)=>{
  const tiers=[[],[],[]];
  sites.forEach((index,row)=>{
   routes[index].group=i+1;
   for(let j=0;j<7;j++){
    const id=(i+1)*21+(row*7+j*5+i*4)%21;
    const tier=j<4?0:j<6?1:2;
    ranks[id]=tier;
    tiers[tier].push(id);
   }
  });
  const roaming=tiers[2].filter(id=>!exclusive(id));
  visitors.push(...roaming);
  // In the two affected families the remaining rare visits three different
  // home sites, each in a different period. Keep all three draw positions
  // so existing saves retain the day, site and time of every ordinary draw.
  if(roaming.length===1)tiers[2].fill(roaming[0]);
  else repeatVisitors.push(...roaming);
  return tiers
 });
 // Match seven visitors to seven periods. Move an earlier assignment when
 // necessary to avoid a simultaneous home visit or a second guest site.
 function fillSite(rows,site,ids,order){
  const booked=[];
  function place(id,checked){
   for(const t of order){
    if(checked.has(t)||rows[t].includes(id))continue;
    checked.add(t);
    if(booked[t]===undefined||place(booked[t],checked)){
     booked[t]=id;return true
    }
   }
   return false
  }
  for(const id of ids)if(!place(id,new Set()))throw Error('流动来客排课冲突');
  rows.forEach((row,t)=>row[site]=booked[t])
 }
 function draw(seed,day){
  let state=1+(seed-1+day*104729)%2147483646;
  const pick=n=>Math.floor((state=state*16807%2147483647)*n/2147483647);
  function shuffle(items){
   const a=items.slice();
   for(let i=a.length-1;i>0;i--){
    const j=pick(i+1);
    [a[i],a[j]]=[a[j],a[i]]
   }
   return a
  }
  const rows=periods.map(()=>[]);
  const slots=shuffle([0,1,2,3,4,5,6]),gap=2+pick(4);
  let slot=0;
  habitats.forEach((sites,i)=>{
   const [common,uncommon,rare]=decks[i].map(shuffle);
   for(const index of sites){
    // Each home site keeps seven different species and its 4/2/1 split.
    const normal=shuffle([...common.splice(0,4),...uncommon.splice(0,2)]);
    const p=slots[slot++%7],id=rare.pop();
    for(let t=0;t<7;t++)rows[t][index]=t===p?id:normal.pop();
   }
  });
  // Two sites cover all 14 roaming rares. The third hosts seven different
  // ones with only one home visit, so no rare has more than four appearances.
  const sites=shuffle(guests),all=shuffle(visitors),order=slots.map(t=>(t+gap)%7);
  fillSite(rows,sites[0],all.slice(0,7),order);
  fillSite(rows,sites[1],all.slice(7),order);
  fillSite(rows,sites[2],shuffle(repeatVisitors).slice(0,7),order);
  return rows
 }
 let currentSeed,calendar=[];
 function roster(clock,seed){
  if(currentSeed!==seed){currentSeed=seed;calendar=[]}
  const slot=clock%126,day=Math.floor(slot/7);
  return (calendar[day]??=draw(seed,day))[slot%7]
 }
 const spawn=(index,clock,seed=1)=>roster(clock,seed)[index];
 const rarity=id=>ranks[id]??0;
 const rank=id=>['常见','少见','珍稀'][rarity(id)];
 function locate(id,clock,seed=1){
  if(ranks[id]===undefined||exclusive(id))return;
  // If today's home visit is over, tomorrow's last period is at most 12
  // slots away. A roaming visit may be earlier than either home visit.
  for(let wait=0;wait<=12;wait++){
   const index=roster(clock+wait,seed).indexOf(id);
   if(index<0)continue;
   const period=(clock+wait)%7;
   return {index,period,rarity:rarity(id),wait,label:names[index],time:periods[period]}
  }
 }
 return {routes,periods,families,specialIds,exclusive,rarity,rank,locate,spawn,duration:150}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Ecology;
