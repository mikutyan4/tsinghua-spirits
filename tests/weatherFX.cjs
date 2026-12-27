'use strict';
const assert=require('node:assert/strict');
const T=require('../campus/three.js'),WeatherFX=require('../src/weatherFX.js');
const scene=new T.Scene();
const sun=new T.DirectionalLight(0xffdfbe,3.95);
const ambient=new T.HemisphereLight(0xc9e2fa,0xc7997a,1.34);
const other=new T.DirectionalLight(0xffdfbe,0);
scene.add(other,sun,ambient);
scene.fog=new T.FogExp2(0xd5e5f0,.0015);
const add=(m,name,parent=scene)=>{
 const x=new T.Mesh(new T.BufferGeometry(),m);
 x.name=name;parent.add(x);return m
};
const focus=new T.Group();
focus.name='林荫 · 悬铃木、银杏、垂柳、毛白杨与雪松';
scene.add(focus);
const tree=(i,name='树冠')=>add(new T.MeshLambertMaterial(),'树木 · '+name+' · '+i+' / 1',focus);
const gingko=tree(4),pine=tree(3),bark=tree(3,'枝干');
tree(4,'树冠');
const sky=add(new T.ShaderMaterial({uniforms:{horizon:{},high:{},veil:{}},
 fragmentShader:'void main(){gl_FragColor=vec4(sky,1.);}'}),'');
const river=add(new T.ShaderMaterial({uniforms:{poolMap:{},flowMap:{}},
 fragmentShader:'void main(){gl_FragColor=vec4(0.);}'}),'万泉河 · 荷塘水面');
const ground=add(new T.MeshPhongMaterial(),'');
ground.customProgramCacheKey=()=>'campus';
ground.onBeforeCompile=s=>{s.fragmentShader='diffuseColor.rgb=max(C,vec3(.001));\n#include <opaque_fragment>'};
const previous=ground.onBeforeCompile,children=scene.children.length;
const flags={season:'spring',weather:'sunny',period:1,t:17};
const snapshot=()=>[
 sun.color.toArray(),sun.intensity,ambient.color.toArray(),ambient.groundColor.toArray(),
 ambient.intensity,scene.fog.color.toArray(),scene.fog.density,
 gingko.color.toArray(),pine.color.toArray(),bark.color.toArray()
];
const baseline=snapshot();
const fx=WeatherFX.create(T,scene);
const flakes=scene.getObjectByName('时令 · 飘落');
assert.equal(scene.children.length,children+1);
const compile=m=>{
 const s={fragmentShader:m.fragmentShader,uniforms:{}};
 m.onBeforeCompile(s);return s
};
const skyShader=compile(sky),pondShader=compile(river),streetShader=compile(ground);
assert.match(skyShader.fragmentShader,/vec3 moon/);
assert.match(pondShader.fragmentShader,/float seam/);
assert.match(streetShader.fragmentShader,/wxRipple\(wp.xz/);
assert.equal(streetShader.uniforms.wxSky,skyShader.uniforms.wxSky);
assert.equal(pondShader.uniforms.wxGround,skyShader.uniforms.wxGround);
const {wxSky,wxGround,wxTime}=skyShader.uniforms;
const frame=opts=>fx.frame({...flags,...opts});
frame();
assert.equal(flakes.material.uniforms.wxStyle.value,4);
assert.equal(fx.animating(),true);
frame({season:'summer'});
assert(!flakes.visible&&!fx.animating());
frame({season:'summer',weather:'storm',t:4.55});
const rain=snapshot(),density=flakes.geometry.instanceCount;
assert(wxSky.value.z>0&&wxGround.value.x===1);
for(let i=0;i<200;i++)frame({season:'summer',weather:'storm',t:4.55});
assert.deepEqual(snapshot(),rain,'No compounded dimming or fog drift');
frame({season:'summer',weather:'rain',low:true});
assert(flakes.geometry.instanceCount<density);
assert.equal(flakes.material.uniforms.wxStyle.value,1);
frame({weather:'storm',t:4.55,reduced:true});
assert(!fx.animating());assert.equal(wxTime.value,0);assert.equal(wxSky.value.z,0);
frame({period:6});
assert.equal(wxSky.value.x,1);assert(sun.intensity>0&&sun.intensity<1.5);
assert(other.intensity===0);
frame({period:6,dusk:true});
assert.equal(wxSky.value.x,0,'Explicit postcard light wins');
frame({season:'autumn'});
assert(gingko.color.r>gingko.color.g);assert.deepEqual(pine.color.toArray(),[1,1,1]);
assert.deepEqual(bark.color.toArray(),[1,1,1]);
const late=tree(11);
frame({season:'autumn'});
assert(late.color.equals(gingko.color),'Full-quality avenue trees loaded later');
frame({season:'winter',weather:'snow'});
assert.equal(flakes.material.uniforms.wxStyle.value,3);
assert.equal(wxGround.value.w,1);assert.equal(wxGround.value.y,1);
frame({weather:'fog'});
assert(scene.fog.density>.005);assert.equal(wxGround.value.w,0);
fx.hide();fx.hide();
assert.deepEqual(snapshot(),baseline);assert(!flakes.visible&&!fx.animating());
assert.deepEqual(wxSky.value.toArray(),[0,0,0,0]);
assert.deepEqual(wxGround.value.toArray(),[0,0,0,0]);
sun.intensity=3.14;scene.fog=new T.FogExp2(0xeabf76,.0017);
const sunset=snapshot();
fx.relit();frame({weather:'snow'});fx.dispose();
assert.deepEqual(snapshot(),sunset);assert.equal(ground.onBeforeCompile,previous);
assert.equal(ground.customProgramCacheKey(),'campus');assert.equal(scene.children.length,children);
console.log('四季光影通过。昼夜与拍照调候、阴雨雪雾、粒子与低动态、局部结冰、树冠换色、地下空间和室内还原。');
