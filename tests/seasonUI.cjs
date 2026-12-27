'use strict';
// Exercise the actual menu and tracking controllers, with a lightweight scene.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const L=require('../src/league.js'),Y=L.year;
const s=L.start(0);
let sheet,notice,mode={},landings=0,match;
const node={style:{},querySelector:()=>({style:{}})};
const model=()=>({scale:{setScalar(){}},userData:{animate(){}}});
const env={
 Doubles:require('../src/doubles.js'),Guardians:{...require('../src/guardians.js'),model,shrine:model},
 matchMedia:()=>({matches:false}),document:{querySelector:()=>node},
 createFamiliar:model,nearestClear:(x,z)=>[x,z],height:()=>1.65,stillAir:{matches:false},
 $:()=>node,textToast:t=>{notice=t},scene:{add(){}},yaw:0,px:0,pz:0
};
const context=vm.createContext(env);
for(const f of ['almanac','doublesUI'])vm.runInContext(fs.readFileSync(require.resolve('../src/'+f+'.js'),'utf8'),context);
const ui={L,state:()=>s,btn:(c,t)=>'['+c+']'+t,strong:(c,t,disabled)=>disabled?'[disabled]':'[play]',
 img:id=>'#'+id,rows:(a,f)=>a.map(f).join(''),sheet:(_,t,sub,html)=>{sheet=html},explore(){}};
const pairs=env.createDoublesUI(ui);
pairs.command('pairs:0');
assert(sheet.includes('[disabled]'));
s.xp[1]=0;s.party.push(1);
pairs.command('pairs:0');
assert(sheet.includes('[play]'));
pairs.command('pairSlot:0');pairs.command('pairPick:1');
assert.match(sheet,/pairSlot:0\]<em>1<\/em>#1.*pairSlot:1\]<em>2<\/em>#0/);
assert.deepEqual(s.party,[0,1]);
const a=env.createAlmanac({...ui,context:()=>mode,
 T:{Group:class {
  children=[];position={set(){}};rotation={};
  add(m){this.children.push(m)}
  removeFromParent(){} clear(){this.children=[]}
 }},
 advance:n=>Y.shift(s,n),go:(x,z)=>{env.px=x;env.pz=z},land:()=>{landings++},
 fly:q=>{mode={sky:{y:q.y}};env.px=q.x;env.pz=q.z},
 pairs:()=>({boss:m=>{match=m}})
});
s.seed=9;
a.command('seek',5,0);a.frame(1);
assert.equal(a.route().id,57);
assert(!a.nearby());
env.px=a.route().x;
a.frame(2);assert(a.nearby());
env.px=0;env.pz=0;
Y.shift(s,1);a.frame(3);
assert.equal(a.route(),null);
assert(notice.includes('已离开'));
s.health[0]=0;
a.command('seek',1);a.frame(4);
assert(a.nearby()&&a.interact());
assert(notice.includes('体力'));
assert.equal(landings,0);
assert(!match&&a.nearby());
s.health[0]=1000;
assert(a.interact());
assert.equal(landings,1);
assert.equal(match.legend,1);
assert.equal(match.weather,'storm');
assert(match.onWin(s).includes('学分 +3'));
const credits=s.credits;
match.onWin(s);
assert.equal(s.credits,credits);
assert(L.valid(s));
console.log('季节交互通过。双打人手不足、两人换位、来客换课、空中试炼的落地条件及重复领奖。');
