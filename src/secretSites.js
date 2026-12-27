'use strict';
// Campus coordinates in metres. A departure is a clear takeoff spot or
// open water. roofY is the measured roof surface, y is the hero's altitude.
const SecretSites=[
 {id:48,dept:1,x:421,y:34,z:931,roofY:29.795,radius:12,from:[421,855],
  label:'FIT 楼 · 弧形屋顶',hint:'从楼北向南飞，沿西侧外墙找玻璃门厅。银色弧顶上，断续的电波里夹着一声鸟鸣。'},
 {id:55,dept:1,x:527,y:47,z:389,roofY:42.55,radius:12,from:[546,469],
  label:'中央主楼 · 屋顶西侧',hint:'从广场向北飞，略偏西越过主楼正门。屋顶最高处有一簇像羽毛的火焰。'},
 {id:73,dept:10,x:-468,y:-.92,z:320,radius:6,from:[-532,294],
  label:'近春园 · 荷塘中央',hint:'从石拱桥东边沿荷塘向东南游。水面变宽的地方，有一圈比荷叶大得多的涟漪。'},
 {id:80,dept:10,x:37,y:-.92,z:-842,radius:6,from:[0,-773.6],
  label:'紫荆木拱桥 · 北河湾',hint:'从桥洞下向东北游，跟着水流的弧线，在两岸之间找一道跃动的电光。'}
];
// The regular flight map pads an entire block to one uniform altitude.
// Narrow only the known box, never an adjacent tower or a new obstacle.
// A gradual transition lets the flight controller look ahead on the way out.
Object.defineProperty(SecretSites,'approach',{value(p,roof){
 const block=p?.id===48?47:p?.id===55?58:null;
 if(!block)return roof;
 return (x,z)=>{
  const h=roof(x,z);
  if(h!==block)return h;
  const d=Math.hypot(x-p.x,z-p.z);
  if(d>=48||p.id===48&&x<398)return h;
  return Math.min(h,Math.ceil(p.roofY)+.54*Math.max(0,d-16))
 }
}});
if(typeof module!=='undefined'&&module.exports)module.exports=SecretSites;
