'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {gunzipSync}=require('node:zlib');
const rooms=require('../src/namedBuildings.js');
const paths=gunzipSync(fs.readFileSync(require.resolve('../campus/paths.bin')));
const onLabPaving=vm.runInNewContext(fs.readFileSync(require.resolve('../campus/landmarks.js'),'utf8')+'\nonLabPaving');
const clear=(x,z)=>paths[Math.floor((z+910)*2)*3800+Math.floor((x+940)*2)]||onLabPaving(x,z);
const kinds=new Set(['stage','concert','library','museum','classroom','dorm','service','labcourse']);
const byName=new Map(),anchors=new Set();
for(const p of rooms){
 const {x,z,kind,name}=p;
 assert.ok(name&&!byName.has(name),name);
 assert.ok(!anchors.has(x+','+z),name);
 byName.set(name,p);
 anchors.add(x+','+z);
 assert.ok(kinds.has(kind),name);
 assert.ok(x>-940&&x<960&&z>-910&&z<1440,name);
 assert.ok(!clear(x,z),'楼体锚点落在道路或广场上 '+name);
 // Map travel searches a 55 m radius for safe ground.
 let landing=false;
 for(let i=-55;i<=55&&!landing;i++)
  for(let j=-55;j<=55;j++)if(i*i+j*j<=55*55&&clear(x+i,z+j)){landing=true;break}
 assert.ok(landing,'附近没有可步行的落点 '+name)
}
const at=name=>{
 assert.ok(byName.has(name),name);
 return byName.get(name)
};
const dorm=(prefix,n)=>at(prefix+' '+n+' 号楼');
for(const [prefix,count] of [['紫荆公寓',23],['南区学生公寓',37]]){
 for(let i=1;i<=count;i++)assert.equal(dorm(prefix,i).kind,'dorm')
}
const zj=i=>dorm('紫荆公寓',i);
for(let i=14;i<17;i++)assert.ok(zj(i).x<zj(i+1).x);
for(let i=18;i<23;i++)assert.ok(zj(i).z<zj(i+1).z);
assert.ok(zj(8).x<zj(11).x&&zj(8).z>zj(9).z);
for(const n of '一二三四五六')assert.ok(rooms.some(p=>p.kind==='classroom'&&p.name.startsWith('第'+n+'教学楼')));
assert.ok(at('第一教学楼').z>at('第二教学楼').z);
assert.ok(at('第四教学楼').x>at('第五教学楼').x);
assert.ok(at('第三教学楼一段').z>at('第三教学楼二段').z&&at('第三教学楼二段').z>at('第三教学楼三段').z);
assert.ok(at('第六教学楼 A 区').x>at('第六教学楼 C 区').x&&at('第六教学楼 B 区').z<at('第六教学楼 C 区').z);
assert.ok(at('校史馆').z<at('新清华学堂').z&&at('蒙民伟音乐厅').x<at('新清华学堂').x);
assert.equal(at('大礼堂').kind,'stage');
assert.equal(at('蒙民伟音乐厅').kind,'concert');
console.log(rooms.length+' 个具名建筑及分区均有可步行落点，楼号与主要方位通过。');
