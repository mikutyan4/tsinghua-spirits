'use strict';
// The atlas line. Time is local to each combatant. Motifs are constructed
// in the arena, so the same animation works from either end of the field.
;(()=>{
 const {PI,sin,cos,min,max,sqrt}=Math,tau=2*PI;
 const ice=0x95f7ff,gold=0xffbd32,violet=0x9853ff,rose=0xff4296,pale=0xfff4ba,leaf=0x32e57f,red=0xff4f21,sea=0x118dff;
 const both=fn=>{fn(-1);fn(1)};
 const points=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i));
 const ray=(x,y,r,t,z)=>[x+r*cos(t),y+r*sin(t),z];
 const clamp=x=>max(0,min(1,x));
 const ease=x=>.5-.5*cos(PI*clamp(x));
 function spray(q,n,c,w=1){
  for(let j=0;j<n;j++){
   const a=tau*j/n+.22*j*j,d=w*(.12+sqrt(q.r)*(.62+.59*(j%5)/4)),k=q.hit+.39*q.follow;
   q.shard(ray(4,0,d,a),ray(4,0,d+.28*k,a),.065*k,j%3?c:pale,k)
  }
 }
 function arc(q,from,to,t,col,amp,a){
  q.line(points(14,(s,j)=>[from[0]+s*(to[0]-from[0])+amp*sin(32*j+t)*sin(PI*s),from[1]+s*(to[1]-from[1])+amp*cos(9.33*j+t)*sin(PI*s)]),col,.06,a)
 }
 function flower(q,x,y,r,w,c,a){
  for(let j=0;j<8;j++){
   const t=w+PI*j/4;
   q.shard([x,y],ray(x,y,r,t),.175*r,j%2?c:pale,a)
  }
  q.star([x,y],r*.36,w,0xffdd66,a)
 }
 function box(q,x,y,r,w,c,a){
  const path=points(4,(s,j)=>ray(x,y,1.414*r,PI/4+w+tau*s));
  q.poly(path.slice(0,4),c,.2*a);q.line(path,c,.055,a)
 }
 (globalThis.SpiritCasts??={})[0]=[
 {name:'闭环风暴',color:0xb68aff,contact:1190,end:2060,draw(q){
  const {p,r,u,load,fire,follow,actor,ring,line,star,glow,hit}=q;
  actor(-.19*load+.39*fire,.27*fire,.18*load-.12*fire,.24*load,-.27*load);
  const x=.64+3.36*ease(u),y=.22*(1-u)+.32*sin(PI*u);
  both(s=>{
   const c=s===1?gold:violet;
   ring([0,.13,-1.3],.91+.23*load,.8,-s*.24,c,.055,load,p*8*s,4.5);
   line(points(26,t=>[.45+(x-.45)*t,.25*(1-t)+y*t+s*sin(t*PI)*(.36+.11*cos(19*t-12*u))]),c,.045,fire);
   arc(q,[.24,.5*s],[x,y],17*u,c,.22,fire);
   ring([x,y],.22+.39*fire,.68+.56*r,s*(.36+3*u),c,.052,fire+.62*follow);
   star([x,y+s*.46],.18,p*4,c,fire);
   arc(q,[4+s*.68,1.78],[4,-.61],r*18,gold,.39,hit+.55*follow)
  });
  glow([x,y],.88,violet,fire);
  star([x,y],.56+.45*hit,p*PI,gold,fire);spray(q,18,gold)
 }},
 {name:'超音速俯冲',color:0x4ebcff,contact:850,end:1490,draw(q){
  const {p,r,u,actor,fire,follow,load,shard,line,ring}=q;
  const x=3.62*u**2*(1-ease(r)),y=1.09*sin(PI*p)-.04*fire;
  actor(x-.35*load,y,.51*load-.65*fire,0,-.23*load);
  for(let j=0;j<5;j++){
   const a=j*.14;
   ring([.5+3*a,1-a*1.35],.21,.51+.19*a,-.29,ice,.04,fire*ease((u-a)*6)*(1-r))
  }
  both(s=>{
   line(points(17,t=>[x*t-.17,1.1+(y-1.1)*t+s*(.37-.3*t)]),s===1?ice:red,.08,fire);
   shard([x-1.3,y+.5+s*.58],[x+.51,y-.21],.086,ice,fire);
   shard([4,-.13],[4+1.21*s,.74*s],.13,0xff875a,follow)
  });spray(q,11,ice)
 }},
 {name:'证毕方印',color:0x40e0d0,contact:1210,end:2030,draw(q){
  const {actor,fire,p,u,r,load,follow,star,line,hit}=q;
  actor(-.18*load,.44*load+.12*fire,.17*load-.24*fire,-.21*fire,.38*load);
  const h=ease((u-.59)/.41),x=.4+3.6*ease(u/.64),y=.35+sin(PI*min(1,u/.62))*.51+.61*ease(u/.62)-h*.97;
  for(let j=0;j<3;j++)box(q,0,.1,.78+.17*j,p*1.6+j*.19,gold,.6*load);
  const a=fire+.7*follow,z=.53+.17*h+.31*r;
  box(q,x,y,z,0,gold,a);box(q,x,y,z*.85,0,ice,a);
  const pt=(m,n)=>[x+m*z,y+n*z];
  line([pt(-.59,.61),pt(.59,.61),pt(.59,-.61),pt(-.59,-.61),pt(-.59,.61)],ice,.03,a);
  line([pt(-.29,.32),pt(.42,.32),pt(.42,-.35),pt(-.32,-.35),pt(-.32,.03),pt(.1,.03)],gold,.08,a);
  star([x+z,y+z],.41,u,ice,a);
  both(s=>q.ring([4,-.69],.34+1.3*r,.12+.19*r,.05*s,gold,.085,hit+follow));spray(q,9,gold)
 }},
 {name:'超算洪流',color:0xff682b,contact:950,end:1670,draw(q){
  const {actor,load,fire,r,p,u,star,line,hit}=q;
  actor(-.14*load+.25*fire,.17*load,-.12*fire,.35*load,-.48*load);
  for(let j=-3;j<=3;j++){
   const t=ease((u-.057*Math.abs(j))/.83),x=.28+t*3.72,c=j%2?gold:red;
   const path=[[.1,j*.18],[x*.35,j*.29],[x*.52,j*.29],[x*.7,j*.11],[x,j*.11*(1-t)]];
   line(path,c,.056,fire);box(q,...path[1],.064,0,leaf,fire);
   star(path.at(-1),.1+.11*t,p,c,fire);
   q.shard([4-j*.25,.1],[4-j*.25,.4+cos(j*4)*.82],.07,c,hit)
  }
  box(q,4,0,.21+sqrt(r),PI/4,leaf,hit+q.follow);spray(q,12,red)
 }},
 {name:'复利浪潮',color:0xffb02e,contact:1110,end:1900,draw(q){
  const {actor,fire,load,u,r,ring,hit}=q;
  actor(-.28*load+.3*fire,.51*fire,.15*load-.2*fire,-.24*load,.62*load);
  for(let j=0;j<7;j++){
   const t=clamp(u*1.54-j*.09),x=.28+3.72*t,y=(.31+.17*j)*sin(PI*t)-r*r;
   const a=fire+q.follow*.37,k=.09+.14*t;
   ring([x,y],k,k*.82,t*4,gold,.061,a);
   box(q,x,y,k*.38,PI*t,pale,a);
   q.star([x,y+k],.11,t,gold,a);
   q.line([[.39+j*.52,-.65],[.39+j*.52,-.65+(.1+j*.19)*t]],gold,.08,fire*.61)
  }
  ring([4,0],.4+r,.51+r,0,gold,.11,hit);spray(q,17,gold)
 }},
 {name:'万彩定稿',color:0xff68ba,contact:1090,end:1920,draw(q){
  const {actor,load,fire,p,u,r,line,star,follow}=q;
  actor(-.17*load,.29*fire,.27*load-.3*fire,0,-.64*fire);
  [rose,red,gold,leaf,ice,sea,violet].forEach((c,j)=>{
   const a=.16*(j-3),t=clamp(u*1.4-.065*j);
   const stroke=v=>[.22+3.78*v,.6*sin(tau*v+p*3)+a*(1-v)];
   line(points(25,s=>stroke(t*s)),c,.113,fire);
   star(stroke(t),.2,p*4,c,fire);
   const k=j*tau/7;
   q.shard([4,0],ray(4,0,.44+1.11*r,k+r),.19,c,follow+q.hit);
   q.glow(ray(4,0,1.12*r,k+r),.55,c,follow)
  })
 }},
 {name:'全频共振',color:0x54fffd,contact:1060,end:1870,draw(q){
  const {actor,load,fire,p,u,r,line,ring,follow}=q;
  actor(-.38*fire,.6*load+.13*fire,-.18*load+.18*fire,.35*fire);
  for(let j=0;j<9;j++){
   const t=clamp(1.7*u-.087*j),x=.4+3.6*t;
   ring([x,.17*sin(x)],.12+.21*t,.26+.64*t,0,j%2?ice:sea,.056,fire*t,-1.32,2.64)
  }
  both(s=>line(points(66,t=>[.3+3.7*t*u,s*.53*sin(9*PI*t-26*p)*sin(PI*t)]),ice,.052,fire));
  ring([4,0],1.6*r,1.6*r,0,ice,.09,follow);
  q.glow([4,0],1.22,sea,q.hit)
 }},
 {name:'量子纠缠',color:0x38fbd6,contact:1150,end:1970,draw(q){
  const {actor,fire,load,r,u,line,star,follow,ring,p}=q;
  actor(-.12*fire,.2*fire+.25*load,.2*load,.12*fire,-.39*fire);
  both(s=>{
   const c=s>0?leaf:gold;
   ring([0,0,-1.6],.91,.41,PI*p*s,c,.074,load);
   const at=t=>[.25+t*3.75,.53*s*cos(t*3*PI)*sqrt(max(0,1-t))];
   line(points(40,t=>at(t*u)),c,.084,fire);
   for(let j=1;j<12*u;j++)line([at(j/12),[.25+j/12*3.75,0]],ice,.023,fire);
   star(at(u),.4,p*s,c,fire);
   ring([4,0],.81,.27,s*(.62+4*r),c,.077,q.hit+follow);
   q.glow(at(u),.56,c,fire)
  });flower(q,4,0,.36+.5*r,r,leaf,follow)
 }},
 {name:'过载连钳',color:0xff6234,contact:960,end:1680,draw(q){
  const {actor,load,u,fire,r,p,poly,line,hit,follow}=q;
  actor(-.33*load+1.52*fire,.13*fire,.14*load+.12*sin(8*PI*u)*fire,.16*load);
  both(s=>{
   const x=.47+3.56*ease(u/.85),z=1.02-.94*ease((u-.68)/.32)+.37*r;
   const jaw=[[x-1,s*(z+.17)],[x-.21,s*(z+.33)],[x+.39,s*(z+.12)],[x+.49,s*(z-.02)],[x-.54,s*z]];
   poly(jaw,red,.8*fire);line(jaw.concat([jaw[0]]),gold,.054,fire);
   for(let j=0;j<6;j++)q.shard([x-j*.14,s*z],[x-j*.14+.07,s*(z-.16)],.06,pale,fire);
   line([[.5,0],[x-.79,s*(z+.19)]],red,.14,fire);
   line([[3,1.24*s],[5,-1.24*s]],pale,.1,hit+.45*follow)
  });spray(q,13,red)
 }},
 {name:'钢桁堡垒',color:0xffa144,contact:1050,end:1800,draw(q){
  const {actor,load,fire,u,r,follow,line}=q;
  actor(-.21*load+.44*fire,.4*load,-.24*fire,-.19*load);
  const rail=(x,h)=>[x,.3-.24*(x-2)**2+h];
  for(let j=0;j<8;j++){
   const x=j*.5,a=fire*ease(u*10-j);
   const path=[rail(x,0),rail(x+.5,0),rail(x+.5,.41),rail(x,.41),rail(x,0),rail(x+.5,.41)];
   line(path,j%2?red:gold,.063,a);
   line([rail(x,0),[x,-.74]],gold,.062,a);
   q.star(rail(x,.41),.13,0,pale,a)
  }
  box(q,4,-.08,.7+follow*.23,r*.8,gold,follow+q.hit);spray(q,8,gold)
 }},
 {name:'万泉奔涌',color:0x27c8ff,contact:1130,end:2020,draw(q){
  const {actor,load,u,fire,p,r,follow,line,ring,star}=q;
  actor(-.23*load,.35*load+.35*sin(PI*u),.22*load-.18*fire,-.2*load,.33*fire);
  ring([0,.05,-1.5],1,1,0,ice,.09,load);
  for(let j=0;j<6;j++){
   const v=PI*j/3+4*p;
   line([[0,0,-1.5],ray(0,0,1,v,-1.5)],gold,.055,load);
   line(points(38,s=>[4*u*s,(-.54+.23*sin(12*s-13*u))+.11*j+s**4*.71]),j%2?ice:sea,.143,fire);
   q.shard([4,.03],ray(4,0,.27+1.31*r,PI*j/6),.136,ice,follow)
  }
  const x=3.5*u;
  line(points(30,t=>ray(x,.26,(1-t)*.93+ .14,t*6-1.4)),ice,.14,fire);
  star([x+.22,.78],.27,4*u,pale,fire);spray(q,12,sea)
 }},
 {name:'空间重构',color:0xa1f467,contact:1230,end:2070,draw(q){
  const {load,actor,fire,u,r,line,ring,follow}=q;
  actor(-.18*load,.18*load+.29*fire,.13*fire,.2*load,-.53*load);
  for(let j=0;j<4;j++){
   const x=.3+(3.66-.84*j)*ease(u*1.56-j*.14),y=-.77+.12*j,s=.81-.11*j;
   line([[x-s,y],[x-s,y+.87]],gold,.091,fire);
   line([[x+s,y],[x+s,y+.87]],gold,.091,fire);
   ring([x,y+.85],s,s,0,j%2?leaf:pale,.084,fire,0,PI);
   line([[x-s-.1,y+.86],[x+s+.1,y+.86]],gold,.05,fire);
   box(q,x,y+1.2,.18,PI/4,ice,fire)
  }
  for(const side of [-1,1])box(q,4+.35*r*side,.24*r,.59+ .51*r,r*side,gold,follow+q.hit)
 }},
 {name:'净水莲华',color:0x2cf1bd,contact:1250,end:2100,draw(q){
  const {load,actor,fire,r,u,ring,p,follow}=q;
  actor(-.14*load,.37*fire,.14*load-.2*fire,-.16*fire,.3*load);
  flower(q,0,.09,1.21,p*.76,rose,load*.8);
  for(let j=0;j<4;j++){
   const t=clamp(u*1.57-j*.18);
   ring([1+j,-.63],.88,.21,0,ice,.066,t*fire);
   flower(q,1+j,-.51+t*.56,.17+t**2*(.18+.08*j),p*2+j,j%2?leaf:rose,fire*t)
  }
  for(let j=-3;j<=3;j++){
   const a=PI/2+j*.42;
   q.shard([4,-.59],ray(4,-.59,1.02+.56*follow,a),.22,rose,q.hit+follow);
   q.star(ray(4,-.59,1.23+r,a),.15,p,ice,follow)
  }
 }},
 {name:'焰色反应',color:0xff592b,contact:940,end:1680,draw(q){
  const {actor,fire,load,u,p,r,follow}=q;
  actor(-.3*load,.14*fire,-.27*fire,.38*load,-.65*load);
  for(let j=0;j<9;j++){
   const t=clamp(u*1.5-.058*j),x=.27+t*3.73,y=sin(PI*t)*(.4+.61*sin(j*4));
   const c=[red,leaf,violet,gold][j%4];
   q.shard([x-1,y+.54*sin(j+4*p)],[x+.07,y],.107,c,fire);
   q.glow([x,y],.41,c,fire);
   q.shard([3.31+.16*j,-.56],[3.61+.16*j,.91+.41*sin(9*j-12*r)],.16,c,q.hit+follow)
  }
  q.star([4,.1],1.2,1.52,pale,q.hit);spray(q,18,red)
 }},
 {name:'生生不息',color:0xffce40,contact:1220,end:2090,draw(q){
  const {actor,u,fire,follow,load,p,r,line}=q;
  actor(-.23*load,.53*sin(PI*u),.16*load-.26*fire,.23*fire,-.27*load);
  for(let j=0;j<8;j++){
   const x=.4+j*.51,h=ease(u*2-.14*j),y=.71+.33*cos(x*3);
   const tree=t=>[x+.23*sin(PI*t),-.69+1.42*h*t*y];
   line(points(9,tree),leaf,.061,fire);
   both(s=>q.shard(tree(.52),[x+s*.31*h,y*h-.43],.107,s>0?leaf:gold,fire*h));
   const [a,b]=tree(1);
   q.ring([a,b],.28*h,.31*h,.6,gold,.116,fire,-.14,2.1)
  }
  flower(q,4,0,.33+.91*follow,.48*r,gold,q.hit+follow);spray(q,12,leaf)
 }},
 {name:'无穷回路',color:0x51ffc3,contact:1190,end:2000,draw(q){
  const {actor,fire,u,p,r,load,line,ring,follow}=q;
  actor(.25*fire-.29*load,.26*load,.3*load-.25*fire,-.21*load,1.28*load);
  both(s=>{
   const loop=t=>[2.08-1.92*cos(t*tau),.77*sin(2*t*tau)+s*.093*cos(t*tau)];
   const w=u*1.5;
   line(points(77,t=>loop(w*t)),s===1?gold:leaf,.072,fire);
   q.star(loop(w),.28,p,gold,fire);
   ring([4,0],.72+r,.34+.5*r,r*4+s*.54,leaf,.073,q.hit+.52*follow)
  });
  q.glow([2.08,0],.83,ice,fire)
 }},
 {name:'时空坍缩',color:0x995cff,contact:1280,end:2180,draw(q){
  const {actor,load,u,p,fire,follow,r,ring,line}=q;
  actor(-.38*load,.62*fire,.22*load,-.34*fire,.48*load);
  const x=.68+3.32*ease(u/.8),d=1-.92*ease((u-.67)/.33)+1.32*sqrt(r);
  for(let j=0;j<12;j++){
   const t=j*tau/12+4*u;
   line([ray(x,0,d*.83,t),ray(x,0,d,t)],gold,.066,fire);
   q.star(ray(x,0,d*(1+sin(PI*u)*.34),t),.087,p,ice,fire)
  }
  for(let j=0;j<5;j++)ring([x,0],d*(1-j*.13),d*(1-j*.16),.34*j+2*p,violet,.102,fire+.41*follow);
  q.poly(points(32,t=>ray(x,0,.38*d,tau*t)),0x160934,.96*fire);
  line([ray(x,0,d*.77,p*17),[x,0],ray(x,0,d*.47,p*5)],gold,.077,fire);
  q.star([4,0],1.71,0,pale,q.hit);spray(q,19,violet)
 }},
 {name:'旋转磁场',color:0x38a7ff,contact:980,end:1800,draw(q){
  const {actor,fire,load,p,u,follow,r,ring}=q;
  actor(-.31*load+2.51*fire*u,.52*sin(PI*u),-.34*fire,.34*load,-.25*fire);
  [red,sea,gold].forEach((c,j)=>{
   const t=j*tau/3+p*7;
   ring([4*u,.17],.99,.47,t,c,.083,fire);
   const pt=ray(4*u,.17,.96,t);
   arc(q,pt,[4*u,0],25*u,c,.16,fire);
   q.star(pt,.29,t,c,fire);
   arc(q,[4,0],ray(4,0,1.29,t+r*3),r*28,c,.29,follow+q.hit)
  });spray(q,9,gold)
 }},
 {name:'终审判决',color:0xffba40,contact:1270,end:2150,draw(q){
  const {actor,load,u,r,fire,p,line,ring,follow}=q;
  actor(-.19*load,.45*load+.27*fire,.13*load-.24*fire,.18*fire,.43*load);
  const x=.31+3.69*ease(u/.8),tilt=.36*sin(PI*p*5)*(1-u);
  line([[x,-.74],[x,1.24]],gold,.084,fire);
  line([[x-1.09,.89+tilt],[x+1.09,.89-tilt]],pale,.072,fire);
  both(s=>{
   const y=-s*tilt;
   line([[x+s-.35,y],[x+s,y+.86],[x+s+.35,y]],gold,.048,fire);
   ring([x+s,y],.38,.22,0,gold,.08,fire,PI,PI)
  });
  q.star([x,1.16],.38,p,gold,fire);
  q.shard([4,1.78],[4,-.84],.25,red,q.hit+follow);
  ring([4,-.72],.34+r*1.37,.31,0,red,.072,q.hit+follow)
 }},
 {name:'头条轰鸣',color:0xff8350,contact:890,end:1560,draw(q){
  const {actor,load,fire,p,r,u,follow,line}=q;
  actor(-.33*fire,.43*load,.25*fire,-.21*load,.24*fire);
  for(let j=0;j<4;j++){
   const x=.42+3.54*clamp(u*1.6-.19*j),h=.41+.13*j;
   line([[x-.2,h],[x+.16,0],[x-.2,-h]],j%2?gold:red,.104,fire);
   both(s=>q.shard([x-.59,s*h],[x-.21,s*h*.78],.06,pale,fire))
  }
  for(let j=0;j<10;j++){
   const t=tau*j/10+.1,d=.24+1.15*r;
   const path=[ray(4,0,d,t),ray(4,0,d+.29,t+.09),ray(4,0,d+.24,t+.4),ray(4,0,d,t+.35)];
   q.poly(path,pale,follow);
   line([path[0],path[2]],red,.041,follow)
  }
  q.star([4,0],1.56,.22,gold,q.hit)
 }},
 {name:'月满荷塘',color:0xde8bff,contact:1300,end:2200,draw(q){
  const {actor,load,p,fire,u,r,follow,ring,line}=q;
  actor(-.27*load,.54*sin(PI*p),.24*load-.16*fire,0,-1.44*load);
  const x=.21+3.79*u,y=1.19*sin(PI*u);
  q.glow([x,y],1.17,gold,fire);
  q.poly(points(32,t=>ray(x,y,.41,tau*t)),0xffefbf,fire);
  ring([x,y],.45,.45,0,pale,.067,fire);
  for(let j=0;j<7;j++){
   const y=-.49-.067*j;
   line(points(28,t=>[.5+4*t,y+.054*sin(t*13+u*11+j)]),j%3?ice:violet,.032,fire+.48*follow)
  }
  both(s=>flower(q,4+s*.75,-.42,.45+.23*follow,.5*r,rose,q.hit+follow));
  ring([4,0],.49+r,.49+r,0,pale,.08,q.hit+follow);spray(q,11,rose)
 }}
 ]
})();
