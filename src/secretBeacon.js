'use strict';
// A single active point in the outdoor scene. Hard enamel shapes are batched
// by moving part, while the light motes share one camera-facing draw.
const SecretBeacon=(()=>{
 const {sin,cos,PI,hypot}=Math,tau=2*PI;
 const gold=0xffba46,lit=0xffedaa,ink=0x33234e,ivory=0xfffaf0,coral=0xf6574c;
 const tints=[0x996dff,0x459eff,0x6fc5ff,0x50e3dd,0xf99548,0xf9689a,0x3ac8ff,
  0x3eddac,0xff7e48,0xff9c65,0x1ee6ee,0xc8a3ff,0x54caff,0xff6771,0x7adb58,
  0x39cd9c,0x93a9ff,0xffc533,0xe46895,0x72cb8c,0xe688dd];

 // No transient source primitive is uploaded. All triangles use one normal,
 // calculated after scaling, for crisp facets on the metal and the jewels.
 function batch(T,draw){
  const pos=[],rgb=[],v=new T.Vector3(),m=new T.Matrix4(),c=new T.Color();
  const box=new T.BoxGeometry(),gem=new T.OctahedronGeometry(),bead=new T.SphereGeometry(1,10,7);
  function put(shape,tint,x,y,z,w=1,h=1,d=1,az=0){
   const p=shape.attributes.position,idx=shape.index;
   m.makeRotationZ(az);
   m.scale(v.set(w,h,d)).setPosition(x,y,z);
   c.set(tint);
   for(let i=0;i<(idx?idx.count:p.count);i++){
    v.fromBufferAttribute(p,idx?idx.getX(i):i).applyMatrix4(m);
    pos.push(v.x,v.y,v.z);rgb.push(c.r,c.g,c.b)
   }
  }
  function bar(color,x,y,z,w,h,d,a=0){put(box,color,x,y,z,w,h,d,a)}
  function jewel(color,x,y,z,w,h=w,d=w,a=0){put(gem,color,x,y,z,w,h,d,a)}
  function ball(color,x,y,z,w,h=w,d=w,a=0){put(bead,color,x,y,z,w,h,d,a)}
  function arc(color,x,y,z,r,s,start=0,sweep=tau){
   put(new T.TorusGeometry(r,s,6,Math.max(5,Math.ceil(36*sweep/tau)),sweep),color,x,y,z,1,1,1,start)
  }
  function line(color,x,y,u,v,z,w){
   bar(color,(x+u)/2,(y+v)/2,z,hypot(x-u,y-v)+w*.32,w,w,Math.atan2(v-y,u-x))
  }
  draw({bar,jewel,ball,arc,line});
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals();
  return g
 }
 // The same small crest identifies a landmark and the top of a running gate.
 function crest(T,n,tint){
  return batch(T,({bar,jewel,ball,arc,line})=>{
   switch(n){
    case 0: // compass
     arc(gold,0,0,0,.45,.057);
     for(let i=0;i<8;i++)bar(lit,.36*sin(i*PI/4),.36*cos(i*PI/4),0,.034,.087,.062,-i*PI/4);
     jewel(tint,.09,.13,.07,.155,.46,.094,-.55);
     jewel(ivory,-.09,-.13,.07,.155,.46,.094,-.55);ball(gold,0,0,.14,.09);
     break;
    case 1: // silver wings
     for(const s of [-1,1])for(let j=0;j<3;j++)
      jewel(j===1?tint:ivory,s*(.31-.05*j),.09-.125*j,0,.087,.38-.06*j,.085,-s*1.05);
     jewel(gold,0,0,.05,.155,.48,.12);break;
    case 2: // proof at the blackboard
     bar(ink,0,0,0,1,.7,.13);
     for(const s of [-1,1]){
      bar(gold,0,.35*s,.04,1.04,.055,.14);bar(gold,.50*s,0,.04,.055,.70,.14)
     }
     arc(ivory,0,.116,.115,.123,.039,-1.23,4.37);
     line(ivory,.063,.012,0,-.031,.115,.065);
     bar(ivory,0,-.064,.115,.062,.083,.068);ball(tint,0,-.21,.115,.046);
     bar(ivory,-.24,-.28,.16,.16,.044,.044);break;
    case 3: // chip
     bar(ink,0,0,0,.72,.72,.2);bar(tint,0,0,.1,.54,.54,.08);
     for(const s of [-1,1])for(let j=-2;j<=2;j++){
      bar(gold,.41*s,.128*j,0,.18,.06,.08);
      bar(gold,.128*j,.41*s,0,.06,.18,.08)
     }
     jewel(lit,0,0,.16,.17,.21,.085);break;
    case 4: // student card and a lucky coin
     bar(tint,-.04,.05,0,1,.66,.12);bar(ink,-.04,.21,.07,1,.13,.03);
     bar(ivory,-.24,-.11,.07,.4,.044,.02);
     ball(gold,.25,-.15,.15,.26,.26,.07);arc(lit,.25,-.15,.19,.22,.022);
     jewel(ink,.25,-.15,.22,.11,.13,.04);break;
    case 5: // palette and paintbrush
     ball(lit,-.07,.026,0,.45,.38,.11,-.36);
     for(const [i,color] of [tint,0x4f8dfe,0x16b477,0xffc329,0xe54332].entries()){
      const a=i*.86+1;
      ball(color,-.06+.34*cos(a),.03+.274*sin(a),.085,.082,.079,.059)
     }
     ball(ink,.145,.019,.101,.065,.068,.016);
     line(ink,-.13,-.48,.373,.21,.146,.063);jewel(tint,.43,.31,.14,.092,.2,.071,-.58);
     break;
    case 6: // radio mast
     for(const s of [-1,1]){
      line(ivory,.16*s,-.42,0,.08,0,.062);
      for(const r of [.27,.48])arc(tint,0,.11,0,r,.039,s>0?-.8:PI-.8,1.6)
     }
     ball(gold,0,.11,.04,.13);break;
    case 7: // clock
     ball(ink,0,0,0,.43,.43,.085);arc(gold,0,0,0,.449,.058);
     for(let i=0;i<12;i++)bar(lit,.35*sin(i*PI/6),.35*cos(i*PI/6),.085,.034,.074,.035,-i*PI/6);
     line(ivory,-.18,.1,0,0,.107,.052);line(tint,0,0,.12,.29,.11,.054);ball(gold,0,0,.15,.064);
     break;
    case 8: // flywheel
     arc(tint,0,0,0,.336,.088);arc(lit,0,0,0,.135,.045);
     for(let j=0;j<10;j++){
      const a=j*tau/10;
      bar(gold,.438*sin(a),.438*cos(a),0,.156,.15,.16,-a);
      if(!(j%2))bar(lit,.206*sin(a),.206*cos(a),0,.051,.15,.086,-a)
     }
     break;
    case 9: // truss
     bar(ink,0,-.16,0,1.22,.094,.23);bar(tint,0,.19,0,.681,.06,.14);
     for(let j=0;j<6;j++)line(gold,j*.19-.57,j%2?.19:-.17,j*.19-.38,j%2?-.17:.19,.071,.058);
     for(const s of [-1,1])bar(ivory,.49*s,-.27,0,.132,.24,.22);
     break;
    case 10:
     ball(tint,0,-.105,0,.337,.34,.196);jewel(tint,0,.068,0,.33,.484,.19);
     arc(ivory,0,-.075,.128,.231,.032,3.33,1.1);break;
    case 11: // triple arch
     arc(ivory,0,.046,0,.25,.067,0,PI);
     bar(gold,0,.353,0,.685,.089,.232);
     for(const s of [-1,1]){
      arc(ivory,.432*s,-.036,0,.15,.054,0,PI);
      for(const x of [.256,.578])bar(ivory,x*s,-.179,0,.115,x<.3?.48:.34,.154);
      bar(tint,.44*s,.172,0,.416,.076,.18)
     }
     break;
    case 12:
     ball(gold,.155,.119,0,.247,.247,.107);
     for(let i=0;i<8;i++)jewel(lit,.155+.344*sin(i*PI/4),.12+.344*cos(i*PI/4),0,.049,.101,.056,-i*PI/4);
     ball(tint,-.304,-.162,.063,.202,.178,.166);ball(ivory,-.111,-.085,.16,.246,.268,.2);
     ball(ivory,.148,-.156,.111,.248,.17,.169);break;
    case 13:
     for(const s of [-1,1]){
      line(ivory,.133*s,.334,.133*s,.067,0,.07);
      line(ivory,.133*s,.067,.429*s,-.325,0,.07)
     }
     bar(ivory,0,-.336,0,.876,.066,.097);bar(gold,0,.36,0,.379,.083,.123);
     ball(tint,0,-.211,.061,.352,.139,.135);ball(tint,.066,.004,.102,.085);
     ball(gold,.303,.166,0,.058);ball(tint,.216,.512,0,.081);break;
    case 14: // golden ginkgo sprout
     line(0x24744a,0,-.38,0,.12,0,.064);
     for(const s of [-1,1]){
      line(0x24744a,0,-.231,.228*s,-.1,0,.052);
      for(let i=0;i<7;i++){
       const a=.51+.219*i;
       line(tint,.119*s,-.177,(.119+.33*sin(a))*s,-.177+.33*cos(a),.014,.076)
      }
     }
     for(let i=-6;i<=6;i++){
      const a=.173*i,d=.416-.049*Number(!i);
      line(i%3?gold:lit,0,.066,d*sin(a),.066+d*cos(a),.025,.075)
     }
     break;
    case 15: // infinity
     for(let i=0;i<48;i++){
      const a=i*tau/48,b=(i+1)*tau/48;
      line(cos(a)>0?tint:gold,.5*sin(a),.26*sin(2*a),.5*sin(b),.26*sin(2*b),.1*cos(a),.088)
     }
     break;
    case 16: // prism, chalk and a star
     jewel(lit,0,.217,.144,.087,.356,.091);
     jewel(ivory,0,.217,.144,.287,.074,.073);
     bar(ivory,-.291,-.359,.126,.356,.073,.072,-.511);
     for(const s of [-1,1])line(ivory,0,.39,.36*s,-.26,0,.06);
     bar(ivory,0,-.26,0,.76,.06,.065);bar(lit,-.339,0,0,.566,.061,.061);
     for(const [j,hue] of [coral,gold,0x7bec6f,0x34ccff,tint].entries())
      line(hue,0,.015,.609,.153-j*.116,.04,.046);
     break;
    case 17:
     for(const s of [-1,1]){
      jewel(gold,.045*s,.227*s,.011,.172,.405,.089,-.599);
      arc(ivory,0,0,0,.464,.031,s>0?-.791:PI-.791,1.58)
     }
     bar(lit,0,0,.056,.423,.078,.089);break;
    case 18: // scales
     bar(gold,0,-.037,0,.074,.841,.083);bar(gold,0,.248,0,1,.063,.084);
     bar(ink,0,-.441,0,.552,.087,.147);jewel(tint,0,.406,0,.098,.128,.095);
     for(const s of [-1,1]){
      for(const h of [-1,1])line(lit,.39*s,.24,.39*s+.177*h,-.153,0,.028);
      arc(tint,.39*s,-.093,0,.189,.044,PI+.292,PI-.584)
     }
     break;
    case 19:
     bar(ink,0,-.03,0,1,.619,.217);bar(tint,-.135,.289,0,.421,.14,.186);
     bar(gold,.319,.272,0,.15,.123,.15);bar(ivory,0,.137,.12,1,.065,.052);
     arc(gold,.09,-.034,.147,.257,.035);ball(tint,.09,-.034,.145,.213,.213,.117);
     ball(ink,.09,-.034,.249,.109,.107,.03);ball(ivory,.025,.04,.279,.054);
     break;
    case 20:
     bar(ivory,-.052,0,0,.642,.793,.071);
     for(const s of [-1,1])bar(gold,-.05,.385*s,0,.798,.099,.137);
     for(let j=-1;j<=1;j++)bar(ink,j*.131-.071,.041*j,.058,.047,.394+.062*j,.042);
     line(tint,.14,-.39,.47,.426,.113,.064);jewel(ink,.13,-.413,.11,.051,.123,.058,-.377)
   }
  })
 }
 // A star is a view-space quad with a soft aureole. Depth testing keeps
 // the shimmer behind walls, and renderOrder puts it above pond reflections.
 function lights(T,tint,r,h){
  const g=new T.BufferGeometry(),p=[],uv=[],seed=[];
  for(let i=0;i<26;i++){
   const a=i*2.39996;
   for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){
    p.push(r*cos(a),0,r*sin(a));uv.push(x,y);seed.push(i*.618034%1)
   }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setAttribute('seed',new T.Float32BufferAttribute(seed,1));
  g.boundingSphere=new T.Sphere(new T.Vector3(0,h/2,0),r+h);
  const mat=new T.ShaderMaterial({
   uniforms:{clock:{value:0},tint:{value:new T.Color(tint)},rise:{value:h}},
   transparent:true,depthWrite:false,
   vertexShader:`
    attribute float seed;
    uniform float clock,rise;
    varying vec2 coord;
    varying float pulse,shade;
    void main(){
     float u=fract(seed+clock*(.23+.12*fract(seed*51.)));
     vec3 pt=position*(.89+.14*sin(6.28*(u+seed)));
     pt.y=.11+u*rise;
     vec4 mv=modelViewMatrix*vec4(pt,1.);
     pulse=sin(3.14159*u)*(.82+.18*cos(6.*clock+100.*seed));
     shade=step(.52,seed);
     coord=uv;
     mv.xy+=uv*vec2(.11,.18)*pulse*clamp(-mv.z*.052,1.,3.);
     gl_Position=projectionMatrix*mv;
    }`,
   fragmentShader:`
    uniform vec3 tint;
    varying vec2 coord;
    varying float pulse,shade;
    void main(){
     vec2 q=abs(coord);
     float a=1.-smoothstep(.79,1.,sqrt(q.x)+sqrt(q.y));
     float glow=1.-smoothstep(.0,1.,length(q));
     vec3 c=mix(tint,vec3(1.,.72,.24),shade);
     gl_FragColor=vec4(mix(c,vec3(1.),a*.84),(a+(1.-a)*glow*.52)*pulse);
     #include <colorspace_fragment>
    }`
  });
  const m=new T.Mesh(g,mat);m.renderOrder=7;
  return m
 }
 // The aerial encounter volume sits above the roof. Trace its footprint
 // down to the surveyed surface, keeping the bird and approach path clear.
 function skyWell(T,tint){
  return new T.ShaderMaterial({
   uniforms:{clock:{value:0},tint:{value:new T.Color(tint)}},
   transparent:true,side:T.DoubleSide,forceSinglePass:true,depthWrite:false,
   vertexShader:`
    varying vec2 st;
    void main(){
     st=uv;
     vec3 p=position;
     p.xz*=1.-.19*sin(st.y*3.14159);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
   fragmentShader:`
    varying vec2 st;
    uniform vec3 tint;
    uniform float clock;
    void main(){
     float phase=st.x*6.2831853;
     float helix=.5+.5*cos(phase*3.-st.y*4.+clock*1.4);
     float strand=pow(helix,96.);
     float end=max(0.,1.-st.y);
     float edge=pow(end,8.)+.53*pow(st.y,12.);
     float pulse=1.-smoothstep(.0,.038,abs(st.y-fract(clock*.41)));
     vec3 c=mix(tint,vec3(1.,.86,.48),strand*.62);
     float alpha=.03+.12*helix*end+.32*strand+.45*edge+.11*pulse;
     gl_FragColor=vec4(c,alpha);
     #include <colorspace_fragment>
    }`
  })
 }
 function create(T,scene){
  let site;
  function hide(){
   if(!site)return;
   site.spirit?.removeFromParent(); // release the shared model pool's reference only
   scene.remove(site.root);
   for(const item of site.resources)item.dispose();
   site=null
  }
  function build(p,px,pz,key){
   const rare=p.id!=null,gate=!rare&&p.kind==='gate',water=rare&&p.id>=63;
   const n=p.dept??p.id%21,tint=rare?({48:0x67deff,55:0xff8b55,73:0x5bfbe2,80:0xffc14e}[p.id]??gold):tints[n];
   const root=new T.Group(),resources=new Set(),r=gate?1.85:rare?1.46:.95;
   root.name='秘境 · '+(rare?'珍稀同窗':gate?'穿越门环':'校园藏印');
   const enamel=new T.MeshLambertMaterial({vertexColors:true,emissive:0x27162b});
   const gleam=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.95,depthWrite:false});
   function attach(g,mat){
    const m=new T.Mesh(g,mat);m.renderOrder=mat===gleam?6:0;
    resources.add(g);resources.add(mat);root.add(m);return m
   }
   const ring=attach(batch(T,({arc,jewel,bar})=>{
    arc(tint,0,0,0,r,.029);
    for(let j=0;j<4;j++){
     const a=j*PI/2;
     arc(lit,0,0,0,r*.89,.013,a+.1,1.34);
     arc(tint,0,0,0,r*1.064,.016,a+.4,.78);
     jewel(lit,r*cos(a),r*sin(a),0,.169,.075,.049,a);
     for(let k=1;k<=5;k++){
      const b=a+PI*k/12;
      bar(gold,r*.957*cos(b),r*.957*sin(b),0,.09,.025,.025,b)
     }
    }
   }),gleam);
   ring.rotation.x=-PI/2;ring.position.y=.069;
   const sparks=lights(T,tint,.88*r,gate?3.4:rare?2.95:1.99);
   resources.add(sparks.geometry);resources.add(sparks.material);root.add(sparks);
   let spirit,icon,halo,shaft;
   if(rare){
    if(p.y-p.roofY>.2){
     shaft=attach(new T.CylinderGeometry(1.435,1.61,1,48,12,true),skyWell(T,tint));
     shaft.renderOrder=5
    }
    spirit=createFamiliar(T,p.id,p.stage??2,false,p.look);
    spirit.scale.setScalar(water?1.32:1.42);
    root.add(spirit);
    icon=attach(batch(T,({jewel})=>{
     jewel(gold,0,0,0,.12,.345,.125);
     jewel(lit,0,0,0,.25,.073,.095);
     jewel(ivory,.203,.214,0,.052,.095,.044);
     jewel(ivory,-.203,-.217,0,.049,.084,.044)
    }),gleam)
   }else{
    icon=attach(crest(T,n,tint),enamel);
    const radius=gate?r:.72;
    halo=attach(batch(T,({arc,jewel})=>{
     arc(lit,0,0,0,radius,gate?.035:.017);
     for(let j=0;j<4;j++){
      const a=j*PI/2;
      arc(tint,0,0,0,radius*1.09,gate?.047:.024,a+.153,PI/2-.306);
      jewel(gold,radius*1.09*cos(a),radius*1.09*sin(a),0,gate?.162:.068,gate?.103:.047,.046,a)
     }
    }),gleam);
    if(gate)halo.position.y=1.6
   }
   scene.add(root);
   return {root,ring,halo,icon,spirit,shaft,sparks,resources,key,gate,water,
    yaw:p.yaw??Math.atan2(px-p.x,pz-p.z)}
  }
  function frame({point:p,px,pz,t=0,reduced=false}){
   if(!p||!Number.isFinite(p.x+p.z+(p.y??0)+px+pz))return hide();
   const dx=px-p.x,dz=pz-p.z,dist=hypot(dx,dz);
   if(dist>100)return hide();
   const key=[p.kind,p.id,p.dept,p.stage,p.look?.roll,p.y-p.roofY>.2].join('/');
   if(site?.key!==key){hide();site=build(p,px,pz,key)}
   const {root,ring,halo,icon,spirit,shaft,sparks,gate,water}=site;
   if(gate&&hypot(root.position.x-p.x,root.position.z-p.z)>1)site.yaw=Math.atan2(dx,dz);
   root.position.set(p.x,p.y??0,p.z);
   if(reduced)t=0;
   const bob=sin(t*2.15)*.082;
   const heading=dist>.05?Math.atan2(dx,dz):site.yaw;
   sparks.material.uniforms.clock.value=t;sparks.rotation.y=.27*t;
   ring.rotation.z=-.24*t;
   icon.rotation.y=heading+sin(t*1.5)*.19;
   const distant=1+Math.max(0,dist-14)*.017;
   if(shaft){
    shaft.scale.y=p.y-p.roofY;
    shaft.position.y=.069-.5*shaft.scale.y;
    shaft.material.uniforms.clock.value=t
   }
   if(spirit){
    spirit.rotation.y=heading+.28+sin(1.17*t)*.13;
    spirit.position.y=(water?-.075:.46)+bob;
    spirit.userData.animate(t);
    icon.position.y=(water?2.81:3.49)+bob;
    icon.scale.setScalar(distant)
   }else{
    halo.rotation.y=heading;
    if(gate){
     // Keep the rim aligned with the course instead of rotating it as
     // the player crosses the plane of the gate.
     halo.rotation.y=p.yaw??site.yaw;
     icon.position.y=3.72+bob;icon.scale.setScalar(distant*.79)
    }else{
     icon.position.y=halo.position.y=p.dept===16?4+bob:1.31+bob+.41*(distant-1);
     icon.scale.setScalar(distant);halo.scale.setScalar(distant);
     halo.rotation.z=t*.36
    }
   }
  }
  return {frame,hide}
 }
 return {create}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=SecretBeacon;
