'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const L=require('../src/league.js'),E=require('../src/expeditions.js');
const s=L.start(0),state={s,active:-1},noop=()=>{};
const widget={firstElementChild:{style:{}},lastElementChild:{},querySelector:()=>({})};
let visible,frameCount=0,secret,latest,scoreRefresh=0;
const rt={Expeditions:E,FieldSkills:require('../src/fieldSkills.js'),px:0,pz:0,yaw:0,air:0,
 temporaryBridge:null,$:()=>widget,nearestClear:(x,z)=>[x,z],height:()=>1.65,
 T:{},scene:{},stillAir:{matches:false},textToast:noop,
 SecretBeacon:{create:()=>({frame({point}){frameCount++;visible=point},hide(){visible=null}})}};
const factory=vm.runInNewContext(fs.readFileSync(require.resolve('../src/secretHunt.js'),'utf8')+'\ncreateSecretHunt',rt);
const journal=factory({L,view:()=>state,explore:noop,fx:noop,save(){assert(L.valid(s))},
 refreshScore(){scoreRefresh++},start:q=>latest=q,use:noop,challenge:(q,p)=>secret={q,p}});
for(const q of E.rare){
 journal.track(q.key,true);
 assert.equal(latest,undefined);
 s.xp[q.dept]=0;
 journal.track(q.key,true);
 assert.equal(latest,q);latest=undefined;
 rt.px=q.x;rt.pz=q.z;
 journal.frame(1);journal.contact();
 assert.equal(secret,undefined);
 const actor=q.dept===1?'sky':'swim';
 state[actor]={y:q.y+10};journal.contact();assert.equal(secret,undefined);
 state[actor].y=q.y;journal.frame(2);assert.equal(visible.id,q.id);
 assert.equal(widget.lastElementChild.textContent,'相遇 E');
 const n=frameCount;journal.photograph(3);
 assert(widget.hidden);assert.equal(visible.id,q.id);assert.equal(frameCount,n+1);
 journal.frame(4);assert(!widget.hidden);
 journal.unpin();journal.frame(5);journal.contact();
 assert.equal(secret.q,q);assert(E.canMeet(s,q.id,secret.p));
 assert.equal(E.count(s),0);secret=undefined;
 delete state[actor];s.xp[q.dept]=-1;
 journal.reset();assert(!visible)
}
// The temporary bridge needs an uninterrupted approach, midpoint and exit.
s.xp[9]=0;rt.temporaryBridge={x:0,z:0,tx:30,tz:0,deck:(x,z)=>z===0&&x>=0&&x<=30?0:null};
function walk(x,z=0){rt.px=x;rt.pz=z;journal.walked(.6,.05)}
walk(0);walk(30);assert.equal(E.count(s),0);
walk(0);walk(15);walk(21,3);walk(30);assert.equal(E.count(s),0);
walk(0);walk(15);walk(30);assert.equal(E.count(s),1);assert.equal(scoreRefresh,1);
journal.reset();journal.track(0,true);
state.active=0;walk(-148,351);assert.equal(s.traces[0],1);assert.equal(scoreRefresh,1);
walk(-148,319);assert.equal(s.traces[0],2);assert.equal(scoreRefresh,2);assert.equal(s.tracking,undefined);
console.log('手记交互通过。四处地面误触、海拔、无追踪相遇、照片保留、过桥动作、进度与即时余额。');
