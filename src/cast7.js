'use strict';
// Four guardians and the keeper. Geometry is reconstructed from the current
// playhead, so a duel, a slow-motion preview and a backwards scrub agree.
;(()=>{
 const {PI,sin,cos,max,min,sqrt}=Math,tau=PI*2;
 const aqua=0x22edce,blue=0x2684ec,ice=0x82f7ff,lime=0x91f663,rose=0xff6cac,
  orange=0xff8422,gold=0xffce41,sun=0xffed91,white=0xfffce8,iris=0x9462ff;
 const arc=(x,y,r,a,z)=>[x+r*cos(a),y+r*sin(a),z];
 const points=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i));
 const both=f=>{f(-1);f(1)};
 const unit=x=>min(1,max(0,x)),ease=t=>.5-.5*cos(PI*unit(t));
 // Two luminous facets share the bent midrib of a petal.
 function petal(q,x,y,angle,size,color,a,z){
  const dx=size*cos(angle),dy=size*sin(angle);
  const root=[x,y,z],point=[x+dx,y+dy,z],joint=[x+.48*dx,y+.48*dy,z];
  both(s=>{
   const edge=[[x+.29*dx-.20*dy*s,y+.29*dy+.20*dx*s,z],
    [x+.65*dx-.18*dy*s,y+.65*dy+.18*dx*s,z]];
   q.poly([root,...edge,point],s>0?color:white,a*(s>0?.75:.55));
   q.line([root,...edge,point],color,size*.032,a)
  });
  q.line([root,joint,point],sun,.023,a)
 }
 function bloom(q,x,y,size,angle,a,z){
  if(a<=.01)return;
  q.local(x,()=>{
   for(let i=0;i<9;i++){
    const t=angle+tau*i/9;
    petal(q,x,y,t,size*(1+.09*sin(3*t)),i%2?rose:0xffabcc,a,z);
    q.shard([x,y,z],arc(x,y,.6*size,t+.35,z),.09*size,rose,a*.88)
   }
   q.glow([x,y,z],size*.68,sun,a);
   q.star([x,y,z],size*.39,angle,sun,a)
  })
 }
 function spring(q){
  const {actor,load,fire,follow,u,p,r,hit,glow,line,ring,star}=q;
  actor(-.10*load+.27*fire,.29*load+.18*fire,.16*load-.12*fire,-.19*fire,.25*load);
  const f=ease(u),x=.42+3.58*f,y=.17*(1-f)+.55*sin(PI*f);
  const alive=hit+follow*.83;
  bloom(q,0,.06,.79+.51*load,p*.91,load,-1.32);
  for(let j=0;j<3;j++){
   const a=j*tau/3,spin=15*u-a;
   const wave=t=>{
    const h=t*f;
    return [.42+3.58*h,.17*(1-h)+.55*sin(PI*h)+sin(t*PI)*sin(10*h-spin)*.39,
     1.56+.29*cos(10*h-spin)]
   };
   const trail=points(30,wave),c=[aqua,rose,sun][j];
   line(trail,c,j?.046:.104,fire*.91);
   for(let i=1;i<=5;i++){
    const [m,n,z]=wave((i+.35*sin(9*u+i))/6);
    star([m,n,z],.051+.04*sin(i*2+4*u),a+u*2,c,fire)
   }
   const d=.39+.33*j+.25*r;
   ring([4,-.72+.22*follow],d,d*.24,0,aqua,.05,alive*(1-j*.17));
   ring([0,-.63+.27*load],d,d*.21,0,aqua,.038,load+.55*follow)
  }
  glow([x,y],.62,aqua,fire);
  bloom(q,x,y,.32+.1*f+.57*sqrt(r),.42+2.8*u+.81*r,fire+.78*follow);
  // The last drops travel back to the caster as the blossom opens.
  for(let i=0;i<14;i++){
   const t=ease((r-.027*(i%6))/.77),j=i*.47;
   const d=.09+.07*cos(j+r*4),px=4-4*t+.7*cos(i*4)*(1-t);
   const py=.16*sin(i*1.37)+(i%2?1:-1)*(1.07+.4*sin(j))*sin(t*PI);
   petal(q,px,py,2*tau*t+j,.12+d,i%3?rose:aqua,follow,1.79);
   glow([px,py],.32,i%3?rose:aqua,.71*follow)
  }
 }
 function bolt(q,A,B,seed,amp,width,a){
  const [x,y]=A,dx=B[0]-x,dy=B[1]-y;
  const line=points(13,(t,i)=>{
   const s=amp*(.32*sin(i*2.64+seed*.9)+.68*cos(i*3.81-seed))*sin(PI*t);
   return [x+t*dx-s*dy,y+t*dy+s*dx]
  });
  q.line(line,iris,width*3.3,a*.61);
  q.line(line,ice,width,a);
  q.line(line,white,width*.33,a)
 }
 function summer(q){
  const {actor,load,fire,hit,follow,u,p,r,line,star,ring,glow,shard}=q;
  // Ascend, fold wings, dive into the central shaft of lightning, then bank.
  const h=ease((u-.26)/.74),f=ease(u),returning=ease(r/.93);
  const cx=3.34*f*(1-returning)-.17*load,cy=sin(PI*p)*(.51+.54*fire)+.25*follow;
  actor(cx,cy,.36*load-.46*fire+.48*follow,.22*fire,-.31*load+.55*follow);
  const x=.18+3.82*f,y=.29+.96*sin(PI*u)-.29*h;
  const shock=hit+.69*follow;
  both(s=>{
   for(let k=0;k<3;k++){
    const P=[-.84+k*.18,1.07-k*.27+s*.08];
    bolt(q,P,[.03+.25*s,.36],k+11*p*s,.22,.04,.84*load);
    const z=1.06+.36*k;
    const m=ease((u-k*.105)/.69);
    const dst=[x-.36*k*(1-h),y+.04*k];
    const trail=points(19,t=>[dst[0]-z*t*m,dst[1]+(.24+.18*k)*s*t+.29*t*t*h]);
    line(trail,k===1?gold:iris,.08-.012*k,fire);
    shard(trail[18],dst,.064,ice,fire*.72)
   }
   ring([.16,.31,-1.2],1.04,.73,.36*s,iris,.095,load,p*3+PI*s/2,4.76);
   const attack=ease((u-.46)*2.1);
   bolt(q,[4+.46*s,1.88],[4,1.88*(1-attack)],15*u+s*3,.185,.065,attack*fire);
   bolt(q,[4,0],[4+s*(.84+.53*r),.98-.74*r],s*7+12*r,.21,.048,shock);
   bolt(q,[4,0],[4+s*(.79+.37*r),-.86],s*4+16*r,.23,.054,shock);
   ring([4,-.56],.32+1.19*sqrt(r),.17+.36*r,.18*s,ice,.065,shock);
   for(let j=0;j<5;j++){
    const a=s*(.45+j*.51);
    shard(arc(4,0,.17+1.12*r,a),arc(4,0,.67+.85*sqrt(r),a),.067,j%2?gold:iris,shock)
   }
  });
  glow([x,y],.84,iris,fire);
  star([x,y],.34+.44*hit,.69,gold,fire);
  ring([x,y],.29,.63,.66,ice,.05,fire,5*p,4.9);
  bolt(q,[.49,.8],[x,y],u*10,.066,.046,fire);
  star([4,0],1.07,.49,ice,hit)
 }
 // A real cleft fan outline, a stem and branching ginkgo veins. The two
 // lobes thin independently as a leaf tumbles through the air.
 function leaf(q,x,y,t,len,w,a,z){
  if(a<=.01)return;
  const pos=(v,m)=>[x+len*(cos(t)*v-sin(t)*w*m),y+len*(sin(t)*v+cos(t)*w*m),z];
  both(s=>{
   const root=pos(0,0),rim=points(8,(u,j)=>{
    const r=j===0?.64:.96+.07*sin(4*j);
    return pos(r*cos(u),s*r*sin(u))
   });
   for(let j=1;j<=8;j++)q.poly([root,rim[j-1],rim[j]],j%3?s>0?orange:gold:sun,a*.86);
   q.line([root,...rim,root],gold,.027,a);
   for(const j of [2,5])q.line([root,rim[j]],white,.013,a*.69)
  });
  q.line([pos(-.35,.05),pos(.17,0)],sun,.021,a)
 }
 function autumn(q){
  const {actor,load,fire,follow,u,r,hit,line,ring,star}=q;
  actor(-.26*load+.57*fire,.14*load+.34*fire+.19*follow,.28*load-.2*fire,.22*fire,.48*load-.42*fire);
  for(let i=0;i<10;i++){
   const t=i*tau/10+q.p*2;
   const x=.92*cos(t),y=.12+.83*sin(t);
   leaf(q,x,y,t,.39,.98,load,-1.2)
  }
  // Two opposing currents form an elongated loop. Gold leaves fold into
  // a rosette on contact and spiral back out of the target.
  const end=ease(u),sweep=ease(r);
  both(s=>{
   const path=v=>[.36+3.64*v,.17*(1-v)+s*.84*sin(PI*v),1.73+.31*sin(tau*v)];
   const motion=k=>path(k*end);
   line(points(40,motion),gold,.043,fire);
   line(points(40,k=>{const [x,y]=motion(k);return [x,y+s*.14*sin(PI*k)]}),lime,.026,fire*.85);
   for(let i=0;i<6;i++){
    const t=unit(end*(1-i*.14)+r*i*.12),[x,y,z]=path(t),a=4.91*u+5*r+i*1.13;
    leaf(q,x,y,a*s,.41-.032*i,.75+.23*sin(a),fire,z);
    star([x+.05,y+.15],.068,a,gold,fire)
   }
   ring([4,0],.59+.68*sweep,.53+.37*sweep,.61*s,gold,.061,hit+.68*follow,2.83*r*s,4.34)
  });
  for(let i=0;i<9;i++){
   const a=tau*i/9+.5+2.35*r,d=.23+.78*sqrt(r);
   const [x,y]=arc(4,0,d,a);
   leaf(q,x,y,a+.58+.55*r,.45+.11*cos(i*2),1,hit+follow,1.81)
  }
  const x=.36+3.64*end;
  ring([x,0],.16+.27*hit,.24+.53*sin(u*PI),-.34,gold,.066,fire,u*6,4.7);
  star([x,0],.29+.37*hit,3.7*u,sun,fire)
 }
 function frost(q,x,y,r,angle,a,z){
  if(a<=.005)return;
  q.local(x,()=>{
   for(let i=0;i<6;i++){
    const t=i*tau/6+angle;
    const arm=v=>arc(x,y,r*v,t,z);
    q.line([arm(.08),arm(1)],ice,.048,a);
    for(const d of [.46,.7])both(s=>q.line([arm(d),arc(x,y,r*(d+.21),t+s*.22,z)],white,.023,a));
    q.star(arm(1),.054*r,angle,sun,a)
   }
   q.ring([x,y,z],.33*r,.33*r,0,ice,.04,a)
  })
 }
 function winter(q){
  const {actor,load,fire,p,u,r,hit,follow,line,ring,star,glow,shard}=q;
  actor(.13*load-.12*fire,-.13*load+.045*fire,-.14*load+.1*fire,-.09*fire,.22*load);
  // A moon behind the muzzle, then nested sound fronts freeze the ground.
  const moon=load+.85*fire;
  q.local(0,()=>{
   glow([.07,.41,-1.37],1.51,blue,moon);
   ring([.07,.41,-1.34],.92,.92,0,white,.081,moon,p*2,5.94);
   frost(q,.07,.41,.85,p*.68,.9*moon,-1.32)
  });
  const x=.24+3.76*ease(u);
  for(let j=0;j<4;j++){
   const phase=unit(u-.13*j),h=.23+.57*phase;
   ring([.24+3.76*ease(phase),.11],h*.39,h,0,j%2?ice:blue,.066,
    ease(phase/.17)*fire,-1.41,2.82);
   both(s=>line(points(23,t=>[.3+(x-.3)*t,.11+t*s*(.15+j*.11)+.078*sin(t*14-u*10+j)]),
    j%2?white:blue,.027,fire*.61))
  }
  for(let i=0;i<13;i++){
   const k=.54+i*.28,h=ease((u-i*.06)/.25)*(1-ease((r+.04*(12-i))/.86));
   const y=-.79,n=i*.65,s=i%2?1:-1,peak=.52+.32*sin(n)+.039*i;
   const tip=[k+s*.17*h,y+peak*h];
   shard([k-.061,y],tip,.174*h,i%3?blue:ice,.88*h);
   line([[k-.15,y+.025],tip,[k+.166,y]],ice,.039,h);
   star(tip,.11*h,n,white,h)
  }
  const v=hit+.78*follow;
  frost(q,4,0,.63+.58*sqrt(r),.19-.31*r,v,1.82);
  ring([4,0],.55+1.05*sqrt(r),.55+1.05*sqrt(r),0,ice,.048,v);
  for(let j=0;j<19;j++){
   const a=j*tau/19+.64*r,d=.32+sqrt(r)*(1.1+.35*cos(j*1.5));
   const [x,y]=arc(4,-.5*r*r,d,a);
   shard([x,y],[x+.19*cos(a),y+.29*sin(a)],.043,ice,v)
  }
 }
 const tones=[aqua,iris,gold,ice];
 function crest(q,x,y,i,r,a,z){
  if(a<=.01)return;
  q.local(x,()=>{
   q.glow([x,y,z],r*1.8,tones[i],a);
   q.ring([x,y,z],r,r,0,tones[i],.032,a);
   if(i===0)for(let j=-1;j<=1;j++)petal(q,x,y-r*.49,PI*.5+j*.65,r*1.1,rose,a,z);
   if(i===1)q.line([[x+.35*r,y+.72*r,z],[x-.36*r,y,z],[x+.26*r,y,z],[x-.37*r,y-.74*r,z]],sun,.071,a);
   if(i===2)leaf(q,x,y-r*.41,1.31,r*1.03,.79,a,z);
   if(i===3)frost(q,x,y,.81*r,.37,a,z)
  })
 }
 function gate(q,x,size,a,z){
  if(a<=.01)return;
  q.local(x,()=>{
   const p=(u,v)=>[x+u*size,v*size,z];
   for(const s of [-1,0,1]){
    const h=s?.21:.64,w=s?.29:.49,c=.78*s;
    const arch=points(16,t=>p(c-w*cos(PI*t),h+w*sin(PI*t)));
    q.line([p(c-w,-.89),...arch,p(c+w,-.89)],sun,.071,a);
    q.line(points(16,t=>p(c-(w-.059)*cos(PI*t),h+(w-.059)*sin(PI*t))),iris,.029,a);
    both(k=>{
     const l=c+k*w;
     for(const y of [-.74,-.87,h-.04])q.line([p(l-.071,y),p(l+.071,y)],gold,.05,a)
    })
   }
   q.line([p(-1.18,.58),p(-.76,.58),p(-.47,1.12),p(0,1.38),p(.47,1.12),p(.76,.58),p(1.18,.58)],gold,.074,a);
   q.star(p(0,1.29),size*.23,0,white,a);
   q.line([p(-1.26,-.91),p(1.26,-.91)],iris,.079,a)
  })
 }
 function keeper(q){
  const {actor,load,fire,hit,follow,p,u,r,glow,line,ring,star}=q;
  const stomp=ease((u-.25)*2.3);
  actor(-.21*load+.28*fire,-.12*load+.49*sin(stomp*PI),.16*load-.19*stomp*fire,.16*fire,.27*load);
  gate(q,0,1.08,load+.62*fire,-1.53);
  const f=ease(u),x=.28+3.72*f,y=.16+.29*sin(PI*f)-.16*f;
  const radius=.94-.52*f+.86*sqrt(r),alpha=.75*load+fire+.84*follow;
  const angle=.78+1.57*p+2.03*r;
  for(let i=0;i<4;i++){
   const a=angle+tau*i/4,c=tones[i];
   const center=arc(x,y,radius,a);
   const trail=points(23,t=>{
    const v=ease(u*t);
    return arc(.28+3.72*v,.16+.29*sin(PI*v)-.16*v,.94-.52*v+.86*sqrt(r)*t,
     a-3.45*u*(1-t),1.51)
   });
   line(trail,c,.087,fire);
   q.local(x,()=>{
    ring([x,y],radius,radius,0,c,.054,alpha,a+.22,PI/2-.44);
    for(let j=1;j<6;j++){
     const v=a+j*PI/12;
     line([arc(x,y,radius-.077,v),arc(x,y,radius+.021,v)],sun,.022,.7*alpha)
    }
   });
   crest(q,...center.slice(0,2),i,.175+.078*load+.11*follow,alpha,1.88)
  }
  glow([x,y],.88,iris,fire);
  star([x,y],.22+.48*hit,angle,sun,fire);
  const a=hit+.84*follow;
  gate(q,4,.69+.41*sqrt(r),a,1.75);
  ring([4,-.74],.36+sqrt(r)*1.19,.13+.22*r,0,gold,.087,a)
 }
 (globalThis.SpiritCasts??={})[7]=[
  {name:'莲华回春',color:aqua,contact:1170,end:2040,draw:spring},
  {name:'霆击长空',color:iris,contact:910,end:1540,draw:summer},
  {name:'金叶回旋',color:gold,contact:1060,end:1880,draw:autumn},
  {name:'冰河长啸',color:ice,contact:1160,end:1960,draw:winter},
  {name:'四时归一',color:0xffb85a,contact:1290,end:2170,draw:keeper}
 ]
})();
