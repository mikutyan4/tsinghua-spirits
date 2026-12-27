'use strict';
// Exercise connected footprints, edge noise, wings and map-to-room dispatch
// with synthetic pixels. The real basemap is smoke-tested in the browser.
const assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs');
const CampusDoors=require('../src/doors.js');
const width=950,height=1175,rgba=new Uint8Array(width*height*4).fill(255);
function rectangle(x,z,w,h){
 for(let i=x;i<x+w;i++)for(let j=z;j<z+h;j++){
  const p=i+j*width;rgba.set([134,126,119,255],p*4)
 }
}
rectangle(10,4,23,10);
rectangle(55,28,10,10);
rectangle(8,1,2,1);
rectangle(0,40,6,4);
rectangle(width-5,39,5,5);
rectangle(400,625,4,4); // sundial
const named=[
 {name:'西区教室',tx:-914,tz:-896,x:-934,z:-894},
 {name:'东区教室',tx:-884,tz:-896}
];
const map=CampusDoors.index(width,height,rgba,named);
assert.equal(map.count,4);
assert.equal(map.places.length,5);
assert.equal(map.at(-913,-895).name,'西区教室');
assert.equal(map.at(-883,-895).name,'东区教室');
assert.equal(map.at(-934,-894),undefined);
assert.equal(map.near(-934,-894).name,'西区教室');
assert.ok(map.at(-826,-850).name.includes('探索楼'));
assert.equal(map.at(-922,-908),undefined);
assert.equal(map.at(-137,342),undefined);
assert.equal(map.at(-941,-910),undefined);
assert.equal(map.at(960,1440),undefined);

const modules={};
for(const key of ['NamedBuildings','Canteen','StudioEvents','LivingRooms','StudyRooms','ShowRooms','CourseRoom','PackingRoom','CafeRoom','SportsTrails','DormTrails']){
 modules[key]=require('../src/'+key[0].toLowerCase()+key.slice(1)+'.js')
}
const sandbox={...modules,...require('../src/spots.js'),
 document:{createElement(){return {getContext:()=>({drawImage(){},getImageData(){return {data:rgba}}})}}}};
const source=['doors','campusGuide'].map(n=>fs.readFileSync(require.resolve('../src/'+n+'.js'),'utf8')).join('\n');
const guide=vm.runInNewContext(source+'\ncreateCampusGuide({doors:CampusDoors.create({width:950,height:1175})})',sandbox);
const games=new Map();
for(const p of guide.doors.landmarks){
 const d=guide.room(p);
 assert.equal(typeof d.game.create,'function',p.name);
 assert.ok(!d.game.outdoor,p.name);
 if(p.trip==null)games.set(p.name,d.game.title)
}
assert.equal(new Set(games.values()).size,11);
assert.equal(games.get('大礼堂'),'彩幕追光');
assert.equal(games.get('紫荆公寓 1 号楼'),'寝室熄灯');
assert.equal(games.get('紫荆公寓 8 号楼'),'行李拼箱');
assert.equal(games.get('紫荆 C 楼'),'驿站分拣');
for(const h of modules.Canteen.halls)assert.equal(games.get(h.label),'档口配餐');
for(const {x,z,id} of guide.trails)assert.equal(guide.nearby(x,z).id,id);
console.log(guide.doors.landmarks.length+' 个具名入口、分区识别、11 类室内游戏和 6 处场地入口通过。')

// Visits survive export and re-entry. Changing floors or repeating a photo
// cannot mint points. Both commemorative cards can be equipped afterwards.
const L=require('../src/league.js');
const state=L.start(0);
const all=new Set([...guide.doors.landmarks.filter(p=>p.trip==null).map(p=>guide.room(p).key),
 ...guide.trails.map(p=>'outside'+p.id),...L.photoKeys]);
assert.deepEqual(new Set(L.activities),all);
for(const [i,key] of [...all].entries()){
 const first=L.visit(state,key,key.startsWith('photo')?1:800);
 assert.equal(!!first,i===9||i===29);
 assert.equal(L.visitCount(state),i+1);
 assert.equal(L.visit(state,key,1),undefined);
 assert.equal(L.visitCount(state),i+1);
 assert.ok(L.valid(state));
 assert.ok(L.upgrade(JSON.parse(JSON.stringify(state))))
}
assert.equal(state.balance,18+3*17);
assert.equal(state.credits,17);
for(const i of [9,10])assert.ok(modules.Canteen.purchase(state,i)&&L.valid(state));
assert.equal(L.visit(state,'invented',9000),undefined);
assert.equal(L.photoKeys.length,51);
assert.equal(L.visitCount(state),68);
const old=L.start(0);
old.visits={...state.visits};
for(const key of L.photoKeys)delete old.visits[key];
for(let i=0;i<13;i++)old.visits['photo'+i]=1;
old.skins.push(9,10);old.skin=10;
assert.ok(L.upgrade(old));
assert.equal(L.visitCount(old),27);
assert.equal(L.cardProgress(old),30);
assert.ok(!old.visits.photo13);
assert.equal(L.visit(old,'photo13'),undefined);
assert.equal(L.visitCount(old),28);
assert.ok(L.valid(old));
console.log('68 项足迹、旧版打卡继承、一次性奖励、10 / 30 项解锁卡面和读档通过。')
