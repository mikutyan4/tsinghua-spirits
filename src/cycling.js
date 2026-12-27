'use strict';
// The indices are the rows of the same physical bicycles drawn by createBikes.
// Rides are short-lived. Only settled fares, permanent unlocks and completed
// deliveries are saved, so teleporting or reloading cannot deliver a letter.
const Cycling=(()=>{
 const routes=[
  ['学堂路',0,6,20],['紫荆公寓',6,10,53],['紫荆园南',10,18,52],
  ['主楼广场',18,22,11],['二校门东',22,24,23],['东操场',24,26,0]
 ];
 const zone=t=>routes.findIndex(([,lo,hi])=>t.row>=lo&&t.row<hi);
 const dist=(x,z,p)=>Math.hypot(x-p.x,z-p.z);
 const destination=(s,zone)=>s.story===1&&zone===0?50:routes[zone][3];
 const fare=s=>s.ridePass||s.balance===0?0:1;
 const sites=layout=>routes.map(([,lo])=>layout.findIndex(t=>t.row===lo));
 function nearest(layout,x,z){
  let best=-1,d=5;
  layout.forEach((b,i)=>{const k=dist(x,z,b);if(k<d){best=i;d=k}});
  return best
 }
 function start(s,layout,locs,id,x,z){
  const bike=layout[id];
  if(!bike||dist(x,z,bike)>5||zone(bike)<0)return;
  const target=locs[destination(s,zone(bike))],length=dist(x,z,target);
  const fee=fare(s);s.balance-=fee;
  return {id,fee,target,length,travel:0,delivered:false,reward:Math.min(8,Math.max(4,Math.round(length/50)+1))}
 }
 function step(s,ride,x,z,meters){
  if(!ride||ride.delivered)return false;
  ride.travel+=Math.max(0,meters);
  if(dist(x,z,ride.target)>12||ride.travel<ride.length-13)return false;
  ride.delivered=true;s.deliveries++;s.balance=Math.min(1e8,s.balance+ride.reward);
  return true
 }
 return {destination,routes,zone,sites,start,nearest,dist,step,fare}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Cycling;
