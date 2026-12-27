'use strict';
// Exercise the real camera, hit targets, and puzzle. Only rasterization is stubbed.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const Three=require('../campus/three.js'),Guardians=require('../src/guardians.js');
let frame,scene,cam;
const T={...Three,WebGLRenderer:class{
 constructor(){this.domElement={}}
 setSize(width,height){Object.assign(this.domElement,{width,height})}
 render(s,c){scene=s;cam=c;s.updateMatrixWorld(true);c.updateMatrixWorld(true)}
}};
const ctx={drawImage(){},fillRect(){},createRadialGradient(){return {addColorStop(){}}}};
const viewport={left:12,top:33,width:930,height:435};
const vault={getContext:()=>ctx,isConnected:true,getBoundingClientRect:()=>viewport,
 get clientWidth(){return viewport.width},get clientHeight(){return viewport.height}};
const runes=Array.from({length:4},()=>({classList:{toggle(_,v){this.on=v}}}));
const keeper={},riddle={};
const context={Guardians,devicePixelRatio:1.5,matchMedia:()=>({matches:false}),
 document:{createElement:()=>({getContext:()=>ctx}),querySelector:()=>keeper,querySelectorAll:()=>runes},
 $:id=>({vault,riddle})[id],cancelAnimationFrame:()=>{frame=null},requestAnimationFrame:fn=>{frame=fn;return 1}};
const create=vm.runInNewContext(fs.readFileSync(require.resolve('../src/vault.js'),'utf8')+'\ncreateVault',context);
const temple=create(T);
const failures=['冰雪','荷叶','雷声','枝头'];
function click(p){
 vault.onclick({clientX:viewport.left+(1+p.x)*viewport.width*.5,clientY:viewport.top+(1-p.y)*viewport.height*.5})
}
const cast=new T.Raycaster();
for(const [width,height] of [[930,435],[334,388],[300,410],[620,204],[930,310]]){
 Object.assign(viewport,{width,height});
 temple.open(()=>{});frame(1250);
 const stones=[];
 scene.traverse(obj=>{if(obj.geometry?.type==='OctahedronGeometry'&&!obj.isInstancedMesh)stones.push(obj)});
 assert.equal(stones.length,4);
 const lion=scene.getObjectByName(Guardians.list[4].name);
 assert(lion);
 // Catch any reinstated column that blocks the centre of the scene.
 const center=new T.Box3().setFromObject(lion,true).getCenter(new T.Vector3());
 cast.setFromCamera(center.clone().project(cam),cam);
 const blockers=cast.intersectObject(scene,true).filter(h=>h.object.isInstancedMesh&&h.distance<center.distanceTo(cam.position));
 assert.equal(blockers.length,0,'column in front of lion');
 const pos=stones.map(o=>o.getWorldPosition(new T.Vector3()).project(cam)).sort((a,b)=>a.x-b.x);
 for(const p of pos)assert(Math.abs(p.x)<.94&&Math.abs(p.y)<.91);
 const start=failures.findIndex(s=>riddle.textContent.includes(s));
 assert(start>=0);assert(keeper.disabled);
 click(pos[start]);assert(runes[start].classList.on);
 click(pos[(start+2)%4]);assert(runes.every(b=>!b.classList.on));
 for(let j=0;j<4;j++){
  const i=(start+j)%4;
  click(pos[i]);assert(runes[i].classList.on);assert.equal(temple.ready(),j===3)
 }
 assert(!keeper.disabled);
 temple.hide();assert.equal(frame,null);assert.equal(vault.onclick,null)
}
console.log('二校门秘境通过。五种画幅检查柱子遮挡、真实射线点选、错序恢复与四季解锁。');
