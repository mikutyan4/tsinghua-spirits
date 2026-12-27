'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const T=require('../campus/three.js');
const {catalog}=require('../campus/publicArt.js');
const dial=vm.runInNewContext(fs.readFileSync(require.resolve('../campus/sundial.js'),'utf8')+'\ndialApron');
const pavilion=require('../campus/wenting.js')(T,new T.Scene(),()=>1.7,()=>true).sites[0];
const positions=new Map(catalog.map(([id,name,x,z])=>[id,{name,x,z}]));
positions.set(11,{name:'日晷',x:dial.x,z:dial.z});
positions.set(12,{name:pavilion.name,x:pavilion.tx,z:pavilion.tz});

// Positions © OpenStreetMap contributors (ODbL). See docs/sites.md for node links.
// Check the model origin, not the camera. Both mapped sundial nodes describe
// the same plinth. This bounds drift from map data, not survey accuracy.
const nodes=[
 [13,8689841344,40.0044137,116.3247180],
 [10,7988927197,40.0007352,116.3190749],
 [3,7988927198,40.0005851,116.3191036],
 [14,8688639636,40.0004507,116.3190900],
 [15,7988927191,40.0005025,116.3173705],
 [5,2354019862,40.0005290,116.3178494],
 [6,10188911934,39.9995324,116.3170034],
 [16,7072425637,40.0039383,116.3209875],
 [17,8688623062,40.0010165,116.3137015],
 [11,941370303,40.0007804,116.3184164],
 [11,12369323670,40.0007810,116.3184359],
 [12,7988927186,40.0025090,116.3176786]
];
const sources=fs.readFileSync(require.resolve('../docs/sites.md'),'utf8');
for(const [id,node,lat,lon] of nodes){
 const {name,x,z}=positions.get(id);
 assert.ok(sources.includes('/node/'+node+')'),name+' missing map reference');
 const drift=Math.hypot(x-(lon-116.32)*85275,z-(40.004-lat)*111320);
 assert.ok(drift<1.2,name+' drifted '+drift.toFixed(2)+' m from OSM node '+node);
}
console.log('11 landmark positions verified against 12 mapped points');

// The ten-letter panels belong to the stands/fence, outside the art layer.
// Verify their actual meshes against the marker and view direction.
const ctx={document:{createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}};
vm.runInNewContext(fs.readFileSync(require.resolve('../campus/grounds.js'),'utf8'),ctx);
const scene=new T.Scene();
ctx.createGrounds(T,scene);
for(const [id,group] of [[8,'东大操场 · 东看台红牌'],[9,'西大操场 · 体育馆前围网']]){
 const root=scene.getObjectByName(group),[,,x,z,yaw]=catalog.find(row=>row[0]===id);
 assert.ok(root.getObjectByName('为祖国健康工作五十年'));
 assert.ok(Math.hypot(root.position.x-x,root.position.z-z)<.1);
 assert.ok(Math.abs(root.rotation.y-yaw)<.01);
}
const {x,z}=positions.get(9);
assert.equal(ctx.groundsFenceBlocked(x,z),false);
assert.equal(ctx.groundsFenceBlocked(x,z+3),true);
console.log('East and West Field signs match their map locations and viewing directions');
