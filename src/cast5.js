// 草木花灵。以花、叶、果和根为招式的主体，命中后用余势展开。
;(()=>{
  const {sin,cos,PI}=Math,tau=2*PI;
  const amber=0xffae29,sun=0xffed68,cream=0xfffbd9,fire=0xff5631,rose=0xff5397,
    purple=0xac6bff,ice=0xb4fbff,blue=0x278eff,mint=0x44ffcb,green=0x99f343,wood=0xb05b28;
  const steps=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i));
  const at=([x,y],a,r)=>[x+cos(a)*r,y+sin(a)*r];
  function crown(q,o,n,r,a,c,t,w=.13){
    for(let i=0;i<n;i++){
      const f=tau*i/n+a;
      q.shard(at(o,f,r*.09),at(o,f,r),w,i%2?c:cream,t);
    }
  }
  function leaf(q,o,f,r,c,a){
    const tip=at(o,f,r);
    q.shard(o,tip,.21*r,c,a);
    q.line([o,tip],cream,.016,a);
    for(const side of [-1,1])q.shard(at(o,f,.16*r),at(o,f+.56*side,.75*r),.13*r,c,a);
  }
  (globalThis.SpiritCasts??={})[5]=[
    {name:'逐光锁定',color:amber,contact:950,end:1600,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,p,r,u,ring,glow,line,star}=q;
      actor(-.23*l-.09*f,.19*l+.09*f,.2*l-.21*f,.15*f);
      crown(q,[0,.23],12,.72,p*3,amber,l);
      const radius=.91-.63*u+.51*r;
      for(let j=0;j<4;j++){
        const a=PI/2*j-2*u;
        ring([4,0],radius,radius,a,amber,.053,l*.6+f,0,1.19);
        line([at([4,0],a,radius+.17),at([4,0],a,radius-.14)],sun,.04,f);
      }
      const aim=[.42+3.58*u,.26*(1-u)];
      line([[.42,.26],aim],amber,.143,f);
      line([[.42,.26],aim],cream,.049,f);
      glow(aim,.44,amber,f);
      star(aim,.39+.62*h,u*PI,sun,f);
      crown(q,[4,0],16,.44+.7*r,r,amber,h+v*.55,.078);
    }},
    {name:'红枫旋降',color:fire,contact:1120,end:1920,draw(q){
      const {actor,load:l,fire:f,follow:v,hit:h,p,u,r,line,glow}=q;
      actor(-.13*l+.79*f,.21*l+.57*f*sin(PI*u),.38*l-.49*f,.21*f,1.42*f);
      for(let j=0;j<7;j++){
        const a=j*tau/7;
        leaf(q,at([0,.1],a+p*3,.48),a+p*3,.34,fire,l);
        const path=t=>[.19+3.81*t+(.38+.26*r)*sin(a+t*7+r*4),.17+sin(PI*t)*.81+.45*cos(a+t*7+r*4)-.73*r];
        line(steps(9,w=>path(Math.max(0,u-.23*w))),j%2?amber:fire,.033,f*.8);
        leaf(q,path(u),a+11*u+6*r,.41,j%2?fire:amber,f+.5*v);
      }
      glow([4,0],.96,fire,h);
    }},
    {name:'螺旋追问',color:green,contact:1040,end:1760,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,u,p,r,line,star,glow}=q;
      actor(-.22*l+.39*f,.15*l+.16*f,.42*l-.23*f,.25*f);
      const o=[.24+3.76*u,.37-.3*u];
      const curl=t=>at(o,13*t+p*5+r*4,(.58+.39*r)*(1-t)+.05);
      line(steps(50,curl),green,.082,l+f+v*.5);
      for(let j=0;j<7;j++)leaf(q,curl(.06*j),j*.78+p*5+r*4,.22,mint,l+f);
      line(steps(23,w=>[4*u*w,.31*(1-w)+.16*sin(w*17+p*9)]),mint,.04,f);
      glow(o,.64,mint,h);
      star(o,.18+.54*h,p*3,cream,l+f);
      for(const s of [-1,1])line(steps(24,t=>at([4+.69*s*r,.44*r],s*8*t,.34*(1-t))),sun,.044,v);
    }},
    {name:'鳞栈迸发',color:0x4ecaff,contact:1010,end:1660,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,p,u,r,shard,line}=q;
      actor(-.11*l+.53*f,-.07*l+.23*f,.06*l-.27*f,-.17*l+.22*f);
      for(let i=-3;i<=3;i++){
        const x=.48+3.52*u+.17*cos(i+p*8)*sin(PI*u),y=i*(.186+.089*sin(PI*u))*(1-u*.83);
        const scale=[[x-.19,y+.111],[x+.19,y],[x-.19,y-.111]];
        q.poly(scale,i%2?blue:0xad7b5e,l+f);
        line(scale,ice,.041,l+f);
        shard([x-.33,y],[x+.07,y],.073,mint,f);
        shard([4+.2*r,i*.071],[4+.34+.62*r,i*(.12+.17*r)],.072,i%2?amber:ice,h+v);
      }
    }},
    {name:'滚金满枝',color:0xff8f27,contact:1120,end:1870,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,u,p,r,ring,line}=q;
      actor(-.22*l+.71*f,.15*l+.28*f*sin(PI*u),-.41*l+.36*f,0,-.5*f);
      const o=[.42+3.58*u,-.37+1.09*Math.abs(sin(u*2*PI))*(1-u*.62)];
      ring(o,.37,.37,0,amber,.124,l+f);
      for(let i=0;i<8;i++)line([o,at(o,i*tau/8-p*10,.34)],sun,.052,l+f);
      leaf(q,o,1.67-p*10,.64,green,l+f);
      for(const s of [-1,1]){
        const b=[4+s*(.36+.46*r),.29+.59*r];
        line([[4,-.77],[4+s*.19,-.18],b],wood,.091,h+v);
        leaf(q,b,.82*s+1.57,.37,green,v);
        ring([b[0],b[1]-.21],.126,.126,0,amber,.118,h+v);
      }
    }},
    {name:'落笔生霞',color:0xe258ce,contact:1070,end:1930,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,p,u,r,line,shard,glow}=q;
      actor(-.24*l+.55*f,.09*l+.17*f,.37*l-.39*f,.27*f,-.43*l+.36*f);
      const brush=t=>[.32+3.68*t,.47*(1-t)+.48*sin(t*PI*2.35)*sin(t*PI)];
      const tip=brush(u);
      shard(tip,[tip[0]-.38,tip[1]+.56],.124,purple,l+f);
      glow(tip,.43,rose,l+f);
      for(let i=-2;i<=2;i++){
        const points=steps(32,t=>{const [x,y]=brush(t*u);return [x,y+i*(.046+.068*sin(t*PI))]});
        line(points,[purple,rose,cream,rose,amber][i+2],.087,f*.86);
      }
      for(let j=0;j<13;j++){
        const a=j*2.4+p;
        shard(at([4,0],a,r*.51),at([4,0],a,(.52+.53*r)*(1-.15*(j%3))),.087,j%2?rose:purple,h+v);
      }
    }},
    {name:'千铃齐振',color:mint,contact:1130,end:1960,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,p,u,r,line,ring,star}=q;
      actor(.11*l+.24*f,.29*l+.13*f,.21*l+.19*f*sin(p*19));
      for(let j=0;j<5;j++){
        const x=.33+j*.89,y=.59+.18*cos(j*1.2),a=Math.max(0,Math.min(1,8*u-j*1.56))*f;
        const t=j? a:l+f,dx=.17*sin(19*p+j);
        line([[x-.23+dx,y-.38],[x-.125,y-.12],[x,y],[x+.125,y-.12],[x+.23+dx,y-.38],[x-.23+dx,y-.38]],ice,.056,t);
        star([x+dx,y-.44],.124,0,sun,t);
        ring([x+dx,y-.47],.33+.06*sin(28*p+j),.39,0,mint,.036,t,-2.8,2.46);
      }
      for(let j=0;j<3;j++)ring([4,0],.36+r+j*.18,.36+r+j*.18,0,j%2?mint:ice,.042,h+.51*v);
    }},
    {name:'双竹破局',color:0x37de97,contact:960,end:1600,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,u,r,line,shard,star}=q;
      actor(-.34*l+1.79*f,.24*f*sin(PI*u),.17*l-.31*f,.17*f,.72*l-.84*f);
      for(const s of [-1,1]){
        const pt=t=>[.18+3.82*t,.13+s*(.69+sin(t*PI)*.29-.82*t)];
        line(steps(12,t=>pt(t*u)),0x10955a,.13,l+f);
        for(let i=1;i<=5;i++){
          const b=pt(i*u/5);
          shard([b[0],b[1]-.124],[b[0],b[1]+.124],.04,sun,f);
          if(i%2)leaf(q,b,s*.83,.37,mint,f);
        }
        const [x,y]=pt(u);
        shard([x-.28,y+.25*s],[x+.38,y-.41*s],.13,ice,l+f);
        line([[3.36-r*.43,s*.83],[4.76+r*.37,-s*.86]],s>0?cream:green,.094,h+.51*v);
      }
      star([4,0],.68,.78,sun,h);
    }},
    {name:'百齿连夹',color:0xfb476a,contact:990,end:1600,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,u,r,p,shard,line,glow}=q;
      actor(-.13*l+1.02*f,.14*l+.138*f*sin(26*p),.21*l-.25*f,.32*f);
      const x=.45+3.55*u,d=.23+.51*(1-u)+.23*sin(PI*u)*cos(27*p)+.47*r;
      for(const s of [-1,1]){
        const jaw=t=>[x+.76*t,s*(d-.22*t*t)];
        line(steps(16,w=>jaw(2*w-1)),green,.149,l+f);
        line(steps(16,w=>jaw(2*w-1)),fire,.091,l+f);
        for(let j=-3;j<=3;j++){
          const [a,b]=jaw(j*.25+.061*s);
          shard([a,b],[a+.036,b-s*.293],.084,cream,l+f);
        }
        for(let i=-2;i<=2;i++)shard([4+i*.22,0],[4+i*(.24+.23*r),s*(.32+.48*r)],.069,rose,h+v);
      }
      glow([4,0],.67,fire,h);
    }},
    {name:'百根成拱',color:0x90d645,contact:1210,end:2030,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,u,r,p,line,shard}=q;
      actor(-.11*l+.23*f,.25*l-.07*f,.15*l-.13*f,.42*f);
      for(let j=0;j<3;j++){
        const root=t=>[.17+t*3.83,-.73+.68*t+(1.08+.15*j)*sin(PI*t)+.09*sin(17*t+j*2)];
        line(steps(38,w=>root(w*u)),[wood,amber,green][j],.112-j*.016,f);
        leaf(q,root(u),2.16+j+.53*sin(p*9),.49,green,l+f);
        if(j===1)for(let i=1;i<8;i++){
          const [x,y]=root(i*u/8);
          line([[x,y],[x+.073,y-.28],[x-.08,-.75]],wood,.032,f*.84);
        }
      }
      for(let i=-2;i<=2;i++)shard([4+i*.24,-.82],[4+i*(.12+.21*r),.54+.42*r-.14*i*i],.12,i%2?green:amber,h+v);
    }},
    {name:'莲台分流',color:0x38d8ef,contact:1080,end:1900,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,u,r,p,line,ring,glow}=q;
      actor(-.07*l+.41*f,.14*l+.34*f,.09*l-.13*f,-.19*l+.21*f);
      crown(q,[0,-.53],9,.59,p,rose,l,.164);
      for(const s of [-1,1]){
        const jet=t=>[.32+3.68*t,s*sin(PI*t)*(.72+.14*cos(11*t+p*6))-.48*(1-t)];
        line(steps(38,w=>jet(w*u)),blue,.135,f);
        line(steps(38,w=>jet(w*u)),ice,.053,f);
        glow(jet(u),.33,mint,f);
        for(let i=0;i<5;i++){
          const a=.29+i*.61;
          q.shard([4,-.41],at([4,-.41],a,.91+.26*r),.154,s<0?rose:cream,s<0?h+v*.75:h);
        }
      }
      ring([4,-.56],.57+.81*r,.185,0,mint,.061,v);
    }},
    {name:'重檐凌空',color:0xff6340,contact:1260,end:2000,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,u,r,line,poly,ring}=q;
      actor(-.16*l+.37*f,-.06*l+.52*f*sin(PI*u),.11*l-.19*f,.25*f);
      for(let i=0;i<3;i++){
        const x=.26+3.74*u,y=i*.295+.59*sin(PI*u)-.54*u+.22*(1-u),w=.89-.16*i;
        const roof=[[x-w,y+.09],[x,y+.39],[x+w,y+.09],[x,y-.06]];
        poly(roof,i===1?amber:fire,(l+f)*.89);
        line(roof.slice(0,3),sun,.058,l+f);
        for(let j=-2;j<=2;j++)q.star([x+j*w*.29,y+.104],.043,.77,cream,l+f);
        ring([4,-.76+.08*i],.47+.29*i+r,.13+.03*i,0,i%2?amber:fire,.057,h+.68*v);
      }
    }},
    {name:'沙海回春',color:green,contact:1170,end:2030,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,u,r,p,shard,line,glow}=q;
      actor(-.12*l+.21*f,.24*l+.09*f,-.19*l+.16*f,-.15*f);
      crown(q,[0,.44],7,.51,p,rose,l);
      const wave=t=>[.2+3.8*t,-.63+.18*sin(14*t+p*9)];
      line(steps(28,t=>wave(t*u)),amber,.12,f);
      for(let i=0;i<10;i++){
        const [x,y]=wave(i*u/10),a=.18+.66*sin(i*2+p*6)**2;
        shard([x,y],[x+.08,y+a],.071,green,f);
        leaf(q,[x,y+a*.52],i%2?.53:2.61,.27,mint,f);
      }
      glow([4,.16],.71,rose,h);
      crown(q,[4,.11],10,.37+.56*r,1.74*r,rose,h+v,.19);
    }},
    {name:'虹沫沸腾',color:rose,contact:1090,end:1900,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,p,u,r,ring,star,glow}=q;
      actor(-.15*l+.25*f,.14*l+.08*f*cos(17*p),-.18*l+.28*f,.28*f);
      for(let i=0;i<7;i++){
        const a=i*2.4+p*5+r*2.3,c=[rose,blue,mint,purple][i%4];
        const o=at([.22+u*3.78,.53*(1-u)+.33*sin(PI*u)+.74*r],a,.32+.31*sin(PI*u)+.52*r);
        const b=.119+(i%3)*.074+.19*h;
        ring(o,b,b,0,c,.043,l+f);
        glow(o,b*1.58,c,(l+f)*.79);
        star(at(o,2.24,b*.65),b*.45,.32,cream,l+f);
        crown(q,o,5,.11+.22*r,a,c,v,.032);
      }
    }},
    {name:'榴火新生',color:fire,contact:1020,end:1800,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,p,u,r,shard,glow,ring}=q;
      actor(-.24*l+.59*f,.11*l+.18*f,.25*l-.19*f,.32*f,.58*l-.21*f);
      const o=[.3+3.7*u,.56*sin(PI*u)];
      for(const s of [-1,1])ring([o[0]+s*.43*r,o[1]],.35,.41,0,fire,.139,l+f,-PI/2*s,PI);
      for(let i=0;i<12;i++){
        const a=i*2.4+p*3,b=.09+.051*(i%4)+.97*r;
        shard(at(o,a,b-.12),at(o,a,b+.12),.069,i%2?sun:rose,l+f+v*.68);
      }
      glow(o,.42+.54*h,fire,f);
      for(let i=-2;i<=2;i++)leaf(q,[4,-.62],PI*.5+.47*i,.88+.45*r,i%2?amber:fire,h+v);
    }},
    {name:'无尽分形',color:0xa7ed39,contact:1160,end:1970,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,p,u,r,line,poly}=q;
      actor(.12*l-.11*f,.18*l+.27*f,-.11*l+.19*f,.11*f,1.49*f);
      function triangle(o,w,a,n,alpha){
        const b=steps(3,t=>at(o,a+tau*t,w));
        if(n){
          line(b,n===2?green:mint,.034,alpha);
          for(let i=0;i<3;i++)triangle(at(o,a+tau*i/3,w*.52),w*.48,a,n-1,alpha);
        }else poly(b.slice(0,3),sun,alpha*.63);
      }
      triangle([.22+3.78*u,.17*sin(PI*u)],.61+.21*u+.39*r,PI/2+tau*p,2,l+f+v*.4);
      for(let j=0;j<3;j++)triangle(at([4,0],j*tau/3+1.57,.32+.68*r),.25,p+3*r,1,h+v*.63);
      q.glow([4,0],.83,green,h);
    }},
    {name:'瞬息星绽',color:purple,contact:1110,end:1980,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,p,r,u,ring,line,star,glow}=q;
      actor(-.14*l+.09*f,.24*l+.46*f,-.12*l+.14*f,-.21*f);
      for(let i=0;i<2;i++){
        const a=(i?1:-1)*p*3.2;
        ring([0,.09],.84,.34,a,ice,.035,l);
        const arc=t=>[.14+3.86*t,(i?1:-1)*.73*sin(t*PI)+.22*(1-t)];
        line(steps(20,t=>arc(t*u)),i?purple:ice,.055,f);
        star(arc(u),.27,a,sun,f);
        crown(q,[4,0],10,(i?.68:1.05)*(.45+.55*h+.51*v),a+r,i?ice:purple,h+v*.83,i?.127:.086);
      }
      glow([4,0],.86,purple,h);
      star([4,0],.52,.76,cream,h);
    }},
    {name:'穗尖放电',color:sun,contact:860,end:1480,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,p,u,r,line,shard,star}=q;
      actor(-.09*l-.24*f,-.06*l+.15*f,.09*l+.17*f,.23*f);
      const tip=[.18,.76];
      star(tip,.41,l,sun,l+f);
      for(const s of [-1,1]){
        const bolt=steps(16,(t,i)=>[.18+3.82*t*u+.08*sin(i*5)*sin(t*PI),
          .76*(1-t*u)+s*(.39+.13*sin(i*32+p*31)+(i%2?.11:-.11))*sin(PI*t)]);
        line(bolt,amber,.112,f);
        line(bolt,cream,.039,f);
        for(let j=1;j<7;j+=2)shard(bolt[j*2],at(bolt[j*2],s*.82,.31),.059,sun,f);
      }
      crown(q,[4,0],13,.76+.34*r,r+.3,sun,h+.63*v,.067);
    }},
    {name:'一枝平衡',color:0x52cd96,contact:1170,end:1910,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,u,r,line,ring,shard}=q;
      actor(.14*l+.17*f,.08*f,-.31*l+.23*f-.12*v);
      const center=[.09+3.91*u,.54-.24*u],a=.68*l-.36*sin(u*PI*2);
      for(const s of [-1,1]){
        const end=at(center,a,s*.88),[x,y]=end;
        line([center,end],green,.084,l+f);
        line([[x-.29,y-.49],end,[x+.29,y-.49]],sun,.035,l+f);
        ring([x,y-.49],.31,.18,0,amber,.082,l+f,PI,PI);
        leaf(q,end,a+s*1.1,.38,mint,l+f);
        shard([4,-.47],[4+s*(.51+.81*r),-.47],.117,sun,h+v);
      }
      q.star(center,.29,0,cream,l+f);
      q.line([[4,-.74],[4,.96]],cream,.088,h);
    }},
    {name:'晨报声浪',color:0x877bff,contact:970,end:1630,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,u,p,r,ring,line}=q;
      actor(-.16*l-.17*f,.19*l+.12*f,.21*l-.16*f,.12*f);
      crown(q,[.36,.23],5,.53,p,purple,l,.16);
      const wave=t=>[.38+3.62*t,.18*(1-t)+sin(t*37-p*26)*(.13+.17*t)*sin(PI*t)];
      line(steps(56,t=>wave(t*u)),ice,.054,f);
      for(let i=0;i<6;i++){
        const d=Math.max(0,u-.143*i);
        ring([.21+3.62*d,.16*(1-d)],.21+.13*d,.31+.55*d,0,i%2?blue:rose,.061,d>0?f:0,-1.41,2.82);
      }
      for(let j=0;j<3;j++)ring([4,0],.23+.32*r+j*.13,.46+.52*r+j*.16,0,ice,.051,h+.58*v);
    }},
    {name:'千页秋声',color:amber,contact:1140,end:1990,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,u,p,r,poly,line}=q;
      actor(-.14*l+.31*f,.19*l+.17*f,.23*l-.28*f,.13*f,-.34*l+.84*f);
      for(let j=0;j<9;j++){
        const angle=j*2.4+u*4.5+r*3.8,o=at([.22+u*3.78,.39*sin(u*PI)-r*.46],angle,.36+.23*sin(PI*u)+r*.67);
        const dir=angle+p*3.4;
        line([at(o,dir,-.139),o],amber,.026,l+f+v*.6);
        for(let i=-2;i<=2;i++){
          const a=dir+i*.37,b=i?.375:.299;
          poly([o,at(o,a-.18,b),at(o,a+.18,b)],(i+j)%2?amber:sun,l+f+v*.63);
        }
      }
      q.star([4,0],.71,.36,cream,h);
    }}
  ];
})();
