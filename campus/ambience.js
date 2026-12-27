// Position-driven, non-musical Web Audio. No samples are downloaded or played on load.
function campusSound(){
 let ac,master,noise,on=false,volume=.38,interval,wind,leaves,flow,nextBell=0,nextCourt=0,nextBird=0,nextWater=0,foot=0,side=1;
 const random=(a,b)=>a+Math.random()*(b-a);
 function layer(hz,q){
  const src=ac.createBufferSource(),bp=ac.createBiquadFilter(),gain=ac.createGain();
  src.buffer=noise;src.loop=true;bp.type='bandpass';bp.frequency.value=hz;bp.Q.value=q;
  gain.gain.value=0;src.connect(bp).connect(gain).connect(master);src.start(0,random(0,3));
  return gain.gain
 }
 function init(){
  ac=new (window.AudioContext||window.webkitAudioContext)();
  noise=ac.createBuffer(1,ac.sampleRate*5,ac.sampleRate);
  const data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  master=ac.createGain();master.gain.value=0;master.connect(ac.destination);
  wind=layer(350,.76);leaves=layer(2600,.95);flow=layer(960,.66);
 }
 // A decaying resonator or a short filtered burst. Nodes disconnect when the event ends.
 function event(t,hz,end,amp,len,pan,burst=0,attack=.007){
  if(amp<.0001)return;
  const g=ac.createGain(),src=burst?ac.createBufferSource():ac.createOscillator();
  let driver=src;
  if(burst){
   src.buffer=noise;driver=ac.createBiquadFilter();driver.type='bandpass';driver.Q.value=burst;src.connect(driver)
  }
  driver.frequency.setValueAtTime(hz,t);driver.frequency.exponentialRampToValueAtTime(end,t+len*.62);
  driver.connect(g);let out=g;
  if(ac.createStereoPanner){out=ac.createStereoPanner();out.pan.value=pan;g.connect(out)}
  out.connect(master);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp,t+attack);g.gain.exponentialRampToValueAtTime(.00001,t+len);
  src.onended=()=>{src.disconnect();driver.disconnect();g.disconnect();out.disconnect()};
  if(burst)src.start(t,random(0,3));else src.start(t);src.stop(t+len+.01)
 }
 function update(){
  if(!on||document.hidden||ac.state!=='running')return;
  const t=ac.currentTime,outside=!lobby&&walking&&!paused;
  master.gain.setTargetAtTime(paused||!walking?0:volume,t,.13);
  const dist=(x,z,r)=>Math.max(0,1-Math.hypot(px-x,pz-z)/r);
  const water=Math.max(dist(-573,325,99),dist(-462,410,62),dist(-145,505,26),
   Math.max(0,1-Math.hypot(px-clamp(px,-300,24),pz-(132-(px+35)*.052))/30));
  const bells=Math.max(dist(140,326,80),dist(221,-516,73),dist(255,-622,89),dist(-128,492,44),dist(517,50,69));
  const courts=Math.max(dist(417,-80,92),dist(518,-27,124)*.57,dist(270,-565,104)*.64);
  const breeze=(1+.26*Math.sin(.71*t)+.16*Math.sin(.22*t+.4)+.09*Math.sin(1.1*t))*(1+.48*dist(-150,323,150));
  wind.setTargetAtTime(outside?.084*breeze:.011,t,.52);
  leaves.setTargetAtTime(outside?.018*breeze:0,t,.3);
  flow.setTargetAtTime(outside?water*(.16+.024*Math.cos(t*2.1)):0,t,.29);
  if(!outside)return;
  const pan=random(-.78,.78);
  if(water>.15&&t>nextWater){
   nextWater=t+random(.12,.53);const f=random(340,950);
   event(t,f,f*1.63,.009*water,.13,pan,0,.017);
   event(t,random(1800,3800),1650,.039*water,.28,pan,2,.03)
  }
  if(bells>.21&&t>nextBell){
   nextBell=t+random(14,27);
   const f=random(1310,1640);
   for(const k of [0,1]){
    let at=t+.12*k;
    for(const [ratio,level,len] of [[1,.061,1.31],[1.012,.027,1.23],[2.53,.023,.51],[3.7,.008,.27]]){
     event(at,f*ratio,f*ratio*.999,level*bells*(1-.36*k),len,pan+.08*k)
    }
    event(at,3500,1700,.068*bells,.052,pan,1)
   }
  }
  if(courts>.13&&t>nextCourt){
   nextCourt=t+random(4.5,10.5);
   const dir=clamp(((px>350?417:275)-px)*Math.cos(yaw)/65+(px>350?-80-pz:-565-pz)*Math.sin(yaw)/65,-.8,.8);
   for(let k=0;k<4;k++){
    const a=t+[0,.47,.91,1.27][k],v=courts*random(.7,1.1);
    event(a,159,82,.155*v,.34,dir);event(a,560,219,.185*v,.16,dir,.73);event(a,390,315,.022*v,.12,dir);
    event(a+.104,135,73,.019*v,.27,-dir)
   }
  }
  if(t>nextBird){
   nextBird=t+random(9,24);const f=random(2200,3400);
   event(t,f*.69,f,.019,.2,pan,0,.062);event(t+.21,f*.92,f*.67,.014,.17,pan,0,.045)
  }
 }
 function steps(meters){
  if(!on||ac.state!=='running'||air>0)return;
  foot+=meters;
  if(foot<1.71)return;
  foot%=1.71;side*=-1;
  const t=ac.currentTime,soft=!lobby&&at(px,pz)===1&&height(px,pz)<1.76;
  event(t,soft?680:309,121,.127,.16,.18*side,.75);
  event(t+.024,soft?3100:1440,660,.045,.17,.18*side,1,.014);
  if(lobby)event(t+.073,431,192,.054,.27,-.21*side,1.1)
 }
 async function toggle(){
  try{
   if(!ac)init();
   on=!on;
   if(on){await ac.resume();nextBell=ac.currentTime+1.1;nextBird=ac.currentTime+4;nextCourt=ac.currentTime+.65;
    clearInterval(interval);interval=setInterval(update,260);update()
   }else{
    clearInterval(interval);master.gain.setTargetAtTime(0,ac.currentTime,.036);
    setTimeout(()=>{if(!on)ac.suspend()},230)
   }
   textToast(on?'已开启环境声':'环境声已关闭',1300)
  }catch{on=false;textToast('当前浏览器无法播放环境声')}
  $('sound').setAttribute('aria-pressed',String(on));$('sound').querySelector('use').setAttribute('href',on?'#audible':'#silent');
  $('sound').title=on?'关闭环境声 (O)':'开启环境声 (O)';
  $('sound').setAttribute('aria-label',$('sound').title);
  $('audioMode').textContent=on?'开启':'关闭'
 }
 document.addEventListener('visibilitychange',()=>{if(on)document.hidden?ac.suspend():ac.resume().then(update)});
 $('sound').onclick=$('audioMode').onclick=toggle;
 $('volume').oninput=e=>{volume=+e.target.value/100;update()};
 return {toggle,steps,update}
}
