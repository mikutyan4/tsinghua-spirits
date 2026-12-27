'use strict';
const assert=require('node:assert/strict'),T=require('../campus/three.js');
const {create}=require('../src/avatarBike.js');
const scene=new T.Scene(),{root,seat,update,dispose}=create(T);
scene.add(root);
const part=name=>root.getObjectByName(name),v=new T.Vector3(),radius=.335;
const rear=part('后轮'),front=part('前轮'),left=part('左踏板'),right=part('右踏板');
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,a+' ≈ '+b);
assert.equal(front.geometry,rear.geometry);
assert.equal(left.geometry,right.geometry);
const resources=new Set();
let n=0;
root.traverse(o=>{
 if(!o.isMesh)return;
 n++;resources.add(o.geometry);resources.add(o.material);
 assert.equal(o.castShadow,false);
 assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
});
assert.ok(n<=8);
const bounds=new T.Box3().setFromObject(root,true);
assert.ok(bounds.min.y>=-.001&&bounds.min.y<.002);
assert.ok(bounds.max.y<1.2&&bounds.max.z>1&&bounds.min.z<-.6);
close(seat.getWorldPosition(v).y,.92);
close(seat.getWorldPosition(v).z,0);
const rider=new T.Mesh(new T.BoxGeometry(.4,.55,.4),new T.MeshBasicMaterial());
seat.add(rider);rider.position.y=.275;
let released=0;
for(const r of resources)r.addEventListener('dispose',()=>released++);
rider.geometry.addEventListener('dispose',()=>assert.fail('released the rider geometry'));
update({dt:.1,distance:.5*Math.PI*radius,turn:0});
close(rear.rotation.x,.5*Math.PI);close(front.rotation.x,rear.rotation.x);
close(part('曲柄').rotation.x+left.rotation.x,0);
close(part('曲柄').rotation.x+right.rotation.x,0);
for(const turn of [1,-1]){
 for(let j=0;j<40;j++)update({dt:1/60,distance:19/60,turn});
 assert.ok(seat.getWorldPosition(v).x*turn<-.11);
 assert.ok(part('转向柱').rotation.y*turn<-.22);
 assert.ok(rider.getWorldPosition(v).x*turn<-.15);
 close(left.getWorldPosition(v).z+right.getWorldPosition(v).z,.26)
}
const stop=front.rotation.x;
for(let j=0;j<120;j++)update({dt:1/60,distance:0,turn:1});
close(front.rotation.x,stop);close(seat.getWorldPosition(v).x,0);
dispose();dispose();
assert.equal(root.parent,null);assert.equal(released,resources.size);
console.log('共享单车转向、车轮滚动、重心水平、坐垫联动与资源回收通过。');
