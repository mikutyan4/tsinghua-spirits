'use strict';
// The timetable selects a species. A separate reproducible draw selects its
// district and finds both a clear home and a safe approach for the player.
const WildPlaces=(()=>{
 const choices=[
  [['学堂路口',149,342],['学堂路南段',143,290],['学堂路北段',138,-3]],
  [['清华路银杏',-126,485],['清华路东段',55,479],['二校门东林地',-91,455]],
  [['图书馆老馆',-104,77],['理科楼南侧',-560,50],['图书馆东路',-36,67]],
  [['紫荆 C 楼',215,-538],['紫荆公寓',229,-620],['紫荆操场',282,-478]],
  [['新清华学堂',208,410],['建华楼前',242,545],['伟伦楼南',426,707]],
  [['音乐厅外',167,380],['大礼堂西侧',-182,201],['学堂门外',-107,355]],
  [['学堂路白杨',132,180],['学堂路树荫',136,130],['学堂路南段',149,253]],
  [['清芬园',155,-116],['紫荆园',216,-670],['桃李园',39,-595]],
  [['第六教学楼',262,335],['罗姆楼西侧',804,-60],['自强科技楼前',690,102]],
  [['篮球场',428,-79],['南区足球场',-248,1010],['西大操场',-323,22]],
  [['万泉河西桥',-190,139],['桥畔草地',-206,146],['万泉河岸',-240,148]],
  [['二校门内',-150,446],['清华路西段',-282,504],['清华学堂西侧',-121,367]],
  [['水木清华南岸',-334,229],['水木清华东岸',-303,236],['工字厅西侧',-288,332]],
  [['东大操场',520,49],['东操北弯',521,-114],['综合体育馆前',538,181]],
  [['大草坪西侧',-169,288],['礼堂草坪',-145,254],['大草坪东侧',-130,305]],
  [['大礼堂台阶',-146,204],['礼堂东侧',-117,217],['西体育馆前',-381,27]],
  [['林荫道北段',-165,323],['西侧林荫道',-194,303],['草坪南路',-181,361]],
  [['主楼广场东',563,443],['主楼镜池',549,589],['主楼前草坪',545,512]],
  [['清华路河湾',-175,492],['河湾南岸',-185,511],['清华路桥头',-213,495]],
  [['学堂路展板',128,23],['学堂路海报栏',130,52],['人文社科图书馆路口',131,88]],
  [['近春园荷塘',-575,322],['荷塘桥畔',-604,308],['荷塘西岸',-610,371]],
  [['大草坪南侧',-155,313],['紫荆操场',289,-532],['清华路东段',-21,483],['东大操场',514,-15],['学堂路口',145,335],['主楼草坪',536,494]]
 ];
 function random(seed,clock,index){
  let n=(seed+Math.imul(clock%126+1,2654435761)+Math.imul(index+1,2246822519))>>>0;
  return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)
 }
 function area(i,clock,seed){
  const zones=choices[i];
  const pick=random(seed,Math.floor(clock%126/3),i);
  const k=(Math.floor(pick()*zones.length)+clock%3)%zones.length;
  return zones[k]
 }
 function place(i,clock,seed,occupied,free,height,backup){
  const rand=random(seed,clock,i);
  const [label,hx,hz]=area(i,clock,seed);
  const phase=rand()*Math.PI*2;
  const ok=(x,z,r)=>Math.hypot(x+148,z-482)>31&&occupied.every(p=>Math.hypot(x-p.x,z-p.z)>r);
  function approach(x,z,name){
   if(!free(x,z)||!ok(x,z,14))return;
   const y=height(x,z);
   for(let k=0;k<14;k++){
    const a=phase+k*2.4,c=Math.cos(a),s=Math.sin(a);
    let length=0;
    for(let m=1;m<=25;m++){
     const d=.22*m,u=x+c*d,v=z+s*d;
     if(!free(u,v)||Math.abs(height(u,v)-y)>.5)break;
     length=d
    }
    if(length<3.9)continue;
    const px=x+c*length,pz=z+s*length;
    if(ok(px,pz,9))return {x,z,px,pz,label:name}
   }
  }
  // Try different radii before falling back to a known walkable anchor.
  for(let j=0;j<96;j++){
   const a=phase+j*2.4,r=(j<52?15:35)*Math.sqrt(rand());
   const p=approach(hx+r*Math.cos(a),hz+r*Math.sin(a),label);
   if(p)return p
  }
  for(const [name,x,z] of choices[i]){
   const p=approach(x,z,name);
   if(p)return p
  }
  return backup
 }
 return {place,area}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=WildPlaces;
