'use strict';
;(()=>{
  const {sin,cos,PI,abs}=Math, tau=PI*2;
  const cyan=0x4bffef,ice=0xc1ffff,blue=0x38a3ff,gold=0xffc140,cream=0xfff1ac,
    red=0xff5037,rose=0xff529f,purple=0xbd77ff,green=0x61ed8b,jade=0x11be9e;
  const clamp=t=>Math.min(1,Math.max(0,t));
  const polar=(x,y,a,r)=>[x+cos(a)*r,y+sin(a)*r];
  const path=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i));
  function disc(q,x,y,s,c,a){
    q.poly(path(11,t=>polar(x,y,t*tau,s)).slice(0,-1),c,a);
  }
  function burst(q,x,y,n,c,s=1){
    for(let i=0;i<n;i++){
      const a=tau*i/n+.24*q.r,d=s*(.2+q.r*1.05)*(i%2?.74:1.21);
      q.shard(polar(x,y,a,d),polar(x,y,a,d+s*(i%3?.27:.51)),.059*s,i%3?c:cream,q.hit);
    }
  }
  function leaf(q,x,y,a,d,c,o){
    const base=[x,y],tip=polar(x,y,a,d);
    q.shard(base,tip,d*.232,c,o);
    q.line([base,tip],cream,.013,o);
  }
  (globalThis.SpiritCasts??={})[1]=[
    {name:'闭环围猎',color:cyan,contact:1070,end:1810,draw(q){
      const {load:l,fire:f,hit:h,u,r,p}=q,x=4*u,y=.31*sin(u*tau);
      q.actor(-.33*l+.9*u*f,.36*f,.12*l-.17*f,0,.45*f);
      for(let k=0;k<3;k++){
        const a=tau*(p+k/3),radius=.69+.23*l;
        q.ring([0,.13],radius,.54,.3*k,cyan,.047,l,a,1.52);
        const b=a+2*u,d=.53+.45*u-.78*h;
        q.ring([x,y],d,.88*d,0,k?cyan:ice,.066,f,b,1.93);
        const tip=polar(x,y,b,d);
        q.star(tip,.146,a,ice,f);
      }
      q.glow([4,0],.95,cyan,h);
      burst(q,4,0,12,cyan);
    }},
    {name:'激波冲刺',color:blue,contact:815,end:1390,draw(q){
      const {load:l,fire:f,hit:h,u,r}=q,x=.43+3.57*u*u;
      q.actor(-.37*l+3.15*u*u*f,.19*f,-.27*l+.1*f,.27*f);
      for(const s of [-1,1]){
        q.shard([.2,.28*s],[-.94,.42*s],.111,ice,l);
        q.poly([[x,0],[x-1.58,.91*s],[x-.46,.035*s]],blue,.74*f);
        q.line([[x-1.44,.81*s],[x,0],[x-.51,.051*s]],ice,.059,f);
        for(let i=1;i<4;i++)q.line([[x-.33-i*.28,s*.112*i],[x-1.61-i*.22,s*.117*i]],blue,.028,f);
      }
      q.ring([x-.21,0],.15,.68,-.09,ice,.035,f);
      q.ring([4+.32*r,0],.24+.46*r,.81+.55*r,0,blue,.096,h);
      burst(q,4,0,7,ice);
    }},
    {name:'反证回旋',color:0xff6738,contact:1090,end:1820,draw(q){
      const {load:l,fire:f,hit:h,p,r,u}=q;
      q.actor(-.16*l+.31*f,.24*l+.35*f,.39*l-.43*f,-.24*f,.57*f);
      q.ring([.43,.36],.29,.31,0,gold,.065,l,-.3,PI*1.53);
      q.star([.41,-.15],.112,p,gold,l);
      const route=t=>[4*t,.88*sin(t*PI)*cos(t*tau)];
      q.line(path(26,t=>route(t*u)),gold,.039,.63*f);
      const [x,y]=route(u),a=3*tau*u;
      const corners=path(4,t=>polar(x,y,a+t*tau,.382));
      q.poly(corners.slice(0,4),jade,f);
      q.line(corners,cream,.054,f);
      q.star([x,y],.223,a,gold,f);
      for(const s of [-1,1])q.shard([3.44-r,-.61*s],[4.56+r,.61*s],.122,red,h);
    }},
    {name:'并行伏击',color:purple,contact:935,end:1610,draw(q){
      const {load:l,fire:f,hit:h,u,r}=q;
      q.actor(-.19*l+2.81*f*u,-.065*l+.55*f*sin(PI*u),-.18*l-.16*f,.3*f,-.41*f);
      for(const s of [-1,1]){
        const c=s>0?purple:cyan;
        q.line([[-.31,.61*s],[.06,.31*s],[.41,.38*s]],c,.065,l);
        for(let i=0;i<4;i++){
          const v=clamp(u-.057*i),x=4*v,y=s*(.24+i*.107)*sin(v*PI);
          q.shard([x-.83,y+.05*s],[x+.26,y],.102-i*.017,c,f);
          q.shard([4-.78+i*.14,-s*(.53+r)],[4+.46+i*.14,s*(.68+r)],.042,c,h);
        }
      }
    }},
    {name:'金库震荡',color:gold,contact:1160,end:1970,draw(q){
      const {load:l,fire:f,hit:h,p,u,r}=q;
      q.actor(-.15*l+.49*f,.42*l-.08*f,.24*l-.13*f);
      q.ring([0,.1],.71,.71,0,gold,.061,l);
      for(let i=0;i<6;i++)q.shard(polar(0,.1,p*tau+i*PI/3,.36),polar(0,.1,p*tau+i*PI/3,.73),.053,cream,l);
      for(let i=0;i<7;i++){
        const x=.46+i*.59,y=-.82+1.29*clamp(1-abs(6*u-i)/1.55);
        q.poly([[x-.22,-.9],[x-.19,y],[x+.19,y],[x+.22,-.9]],gold,.55*f);
        q.ring([x,y],.23,.11,0,cream,.057,f);
      }
      for(let i=0;i<8;i++){
        const [x,y]=polar(4,0,tau*i/8,.46+.91*r);
        q.ring([x,y],.062+.067*abs(cos(13*r+i)),.134,.46*i,gold,.063,h);
      }
    }},
    {name:'泼彩长卷',color:rose,contact:1180,end:2000,draw(q){
      const {load:l,fire:f,hit:h,u,r,p}=q;
      q.actor(-.27*l+.53*f,.18*l+.44*f,.26*l-.31*f,-.12*f,1.19*f);
      [blue,red,rose,gold,purple].forEach((c,i)=>{
        const j=i-2;
        q.shard([-.3,.18],polar(-.3,.18,2.46+j*.54,.93),.121,c,l);
        const stroke=t=>[.18+3.82*t,.28*sin(t*tau*1.42)+j*(.121+.153*cos(t*PI))+.08*sin(p*7+i)];
        q.line(path(25,t=>stroke(t*u)),c,.103,f);
        q.glow(stroke(u),.224,c,f);
        for(let k=0;k<4;k++){
          const a=j*1.23+.24*k;
          disc(q,...polar(4,0,a,.31+.144*k+r*1.05),.139-.021*k,c,h);
        }
      });
    }},
    {name:'相控回声',color:cyan,contact:1040,end:1770,draw(q){
      const {load:l,fire:f,hit:h,p,u,r}=q;
      q.actor(-.14*l+.22*f,.11*l+.18*f,.13*l-.12*f,-.23*l);
      for(const s of [-1,1]){
        const c=s>0?cyan:blue;
        q.ring([.13*s,.57],.23+.19*p,.37,0,c,.045,l);
        q.line(path(48,t=>[4*u*t,.57*(1-t)+s*.27*sin(t*tau*4)*sin(t*PI)]),c,.044,f);
      }
      for(let i=0;i<4;i++)q.ring([3.58*u-.43*i,.57*(1-u)],.43,.61+.13*i,0,ice,.048,f,-1.14,2.28);
      for(let i=0;i<3;i++)q.ring([4,0],.31+r+i*.23,.31+r+i*.23,0,cyan,.059,h);
    }},
    {name:'交叉封盘',color:jade,contact:1200,end:1940,draw(q){
      const {load:l,fire:f,hit:h,p,u,r}=q;
      q.actor(-.18*l+.58*f,.31*f,.19*l-.26*f,.16*f,.39*l);
      for(let i=-2;i<=2;i++){
        const v=i*.296;
        q.line([[3.32,v],[4.68,v]],gold,.024,.61*f);
        q.line([[4+v,-.69],[4+v,.69]],gold,.024,.61*f);
      }
      for(const s of [-1,1]){
        const c=s>0?ice:0x40426f;
        disc(q,.17,.32*s,.168,c,l);
        const route=t=>[.16+3.84*t,.61*s*cos(PI*1.5*t)];
        q.line(path(18,t=>route(t*u)),s>0?ice:jade,.061,f);
        disc(q,...route(u),.182,c,f);
        for(const k of [-1,1])disc(q,4+s*(.51-.31*h),k*(.51-.31*h),.179,s===k?ice:0x40426f,h);
      }
      q.ring([4,0],.62+r,.62+r,0,jade,.056,h);
    }},
    {name:'螺旋攻坚',color:0xff7848,contact:1050,end:1630,draw(q){
      const {load:l,fire:f,hit:h,p,u,r}=q,x=.58+3.42*u;
      q.actor(-.22*l+2.52*u*f,-.06*l+.06*f,-.26*l+.09*f,.22*f);
      q.ring([.52,.28],.18,.44,.37,gold,.053,l,tau*p,5.5);
      q.poly([[x-1,.46],[x+.24,0],[x-1,-.46]],red,.61*f);
      for(const s of [-1,1])q.line(path(43,t=>[x+.23-1.39*t,.55*s*t*sin(21*t-32*p)]),s>0?cream:gold,.063,f);
      burst(q,4,0,15,red);
      for(let i=0;i<3;i++)q.ring([4+r*.71-i*.13,0],.23,.36+.21*i+.52*r,0,gold,.045,h);
    }},
    {name:'拱券镇地',color:0xf79e54,contact:1250,end:2080,draw(q){
      const {load:l,fire:f,hit:h,p,u,r}=q;
      q.actor(-.24*l+.47*f,.26*l-.077*f,.23*l-.1*f);
      q.ring([.11,.09],.72,.71,0,cream,.078,l,0,PI);
      for(let k=0;k<4;k++){
        const x=.88+k*.94,a=f*clamp(6*u-k*1.2),y=-.65+.15*k;
        q.ring([x,y],.46,.73+.12*k,0,gold,.13,a,0,PI);
        q.line([[x-.49,y],[x-.49,-.89],[x+.49,-.89],[x+.49,y]],cream,.046,a);
        q.shard([x,y+.591+.12*k],[x,y+.957+.12*k],.13,cream,a);
      }
      q.poly([[3.35,1.61-1.79*u],[4.65,1.61-1.79*u],[4.33,2.24-1.79*u],[3.67,2.24-1.79*u]],gold,u*f);
      q.ring([4,-.79],.47+1.75*r,.16+.23*r,0,cream,.092,h);
      burst(q,4,-.51,9,gold);
    }},
    {name:'分洪断浪',color:blue,contact:1010,end:1820,draw(q){
      const {load:l,fire:f,hit:h,u,p,r}=q;
      q.actor(-.28*l+1.34*u*f,-.06*l+.14*f,-.22*l+.12*f);
      for(const s of [-1,1]){
        q.ring([.29*s,.41],.24,.384,.28*s,ice,.055,l,PI,PI);
        const route=t=>[4*t,s*(.61*sin(t*PI)+.083*sin(t*16+p*7))-.19*(1-t)];
        q.line(path(28,t=>route(t*u)),blue,.193,f);
        q.line(path(32,t=>route(t*u)),cyan,.068,f);
        const [x,y]=route(u);
        q.ring([x-.17,y],.39,.32,s*.41,ice,.059,f,-1.31,2.89);
        for(let i=0;i<7;i++)leaf(q,4+s*.21,.03,i*.29+.61+s*.39,.4+.12*i+.68*r,i%2?cyan:blue,h);
      }
    }},
    {name:'飞檐合围',color:0xe47645,contact:1220,end:2020,draw(q){
      const {load:l,fire:f,hit:h,u,r}=q;
      q.actor(-.14*l+.36*f,.22*l+.18*f,.12*l-.12*f,0,.44*f);
      const eave=(x,y,w,a)=>{
        q.poly([[x-w,y],[x,y+.38*w],[x+w,y]],red,a);
        q.line([[x-1.2*w,y+.18],[x-.74*w,y],[x,y+.34*w],[x+.74*w,y],[x+1.2*w,y+.18]],gold,.057,a);
        for(const s of [-1,1])q.shard([x+s*w,y],[x+s*w,y-.26],.074,red,a);
      };
      eave(0,.82,.64,l);
      for(let i=0;i<3;i++){
        const t=clamp((u-i*.11)/(1-i*.11));
        eave(4*t,.74+.49*sin(t*PI)-.24*i,.47+.19*i,f);
      }
      for(const s of [-1,1]){
        const x=4+s*(.44+.37*r);
        q.line([[x,.77],[x,-.63],[4,-.63]],gold,.083,h);
      }
      q.star([4,0],.57,PI/4,cream,h);
    }},
    {name:'绿荫净界',color:green,contact:1160,end:2020,draw(q){
      const {load:l,fire:f,hit:h,u,p,r}=q;
      q.actor(.14*l+.39*f,-.04*l+.24*f,.21*l-.13*f,0,-.47*f);
      for(let i=0;i<9;i++)leaf(q,-.19,.11,i*.42+1.03,.73,green,l);
      const vine=t=>[4*t,-.64+.34*sin(t*9)+.5*t];
      q.line(path(31,t=>vine(u*t)),jade,.065,f);
      for(let i=1;i<=12;i++)leaf(q,...vine(i/12),i%2?2.11:.72,.52,i%3?green:jade,f*clamp(12*u-i+1));
      q.ring([4,-.57],.91,.32,0,green,.048,h);
      for(let i=0;i<12;i++)leaf(q,...polar(4,.1,i*PI/6+r,.4+.62*r),i*PI/6+r+.82,.37,i%2?jade:green,h);
    }},
    {name:'焰色齐射',color:red,contact:990,end:1710,draw(q){
      const {load:l,fire:f,hit:h,u,r}=q;
      q.actor(-.18*l-.27*f,-.067*l+.11*f,-.24*l+.21*f);
      [rose,red,gold,cream,green,cyan,purple].forEach((c,i)=>{
        const j=i-3,v=clamp((u-.037*i)/(1-.037*i));
        const route=t=>[-.23+.12*i+(4.23-.12*i)*t,.61*(1-t)+(.38+.23*j)*sin(PI*t)];
        q.shard([0,.12],route(0),.084,c,l);
        q.line(path(14,t=>route(t*v)),c,.034,.71*f);
        q.shard(route(Math.max(0,v-.172)),route(v),.088,c,f);
        q.shard([4,-.24],[4+j*(.235+.25*r),1.04+.38*r-.16*abs(j)],.124,c,h);
      });
      q.glow([4,.08],.74,gold,h);
    }},
    {name:'碧光复生',color:green,contact:1130,end:1970,draw(q){
      const {load:l,fire:f,hit:h,p,u,r}=q;
      q.actor(-.11*l+.27*f,.44*l+.69*f,.11*l-.19*f,-.27*l);
      for(const s of [-1,1]){
        leaf(q,0,.46,PI*.5+s*.45,.79,green,l);
        q.line(path(52,t=>[4*t*u,.34+.37*s*sin(16*t*u-6*p)-.31*t]),s>0?green:cyan,.055,f);
      }
      for(let i=0;i<=12;i++){
        const v=i/12,x=4*v,y=.34-.31*v,b=.37*sin(16*v-6*p);
        q.line([[x,y-b],[x,y+b]],cream,.027,f*clamp((u-v)*13));
      }
      for(let i=0;i<10;i++)leaf(q,4,0,tau*i/10+r,.78+.57*r,i%2?green:ice,h);
      q.star([4,0],.51,r,cream,h);
    }},
    {name:'等角涡旋',color:gold,contact:1110,end:1770,draw(q){
      const {load:l,fire:f,hit:h,p,u,r}=q;
      q.actor(-.28*l+.86*f,.12*l+.26*f,.32*l-.29*f,.25*f);
      for(const s of [-1,1]){
        const spiral=(x,y,d,a,c)=>q.line(path(61,t=>polar(x,y,s*(t*13+11*p+5*r),d*Math.exp((t-1)*2.56))),c,.051,a);
        spiral(.34*s,.48,.39,l,gold);
        spiral(4*u,.55*sin(u*PI),.61+.23*u,f,s>0?gold:cyan);
        spiral(4,0,.97+.64*r,h,cream);
      }
    }},
    {name:'弹性碰撞',color:purple,contact:1060,end:1810,draw(q){
      const {load:l,fire:f,hit:h,p,u,r}=q;
      q.actor(-.3*l+2.85*u*f,-.068*l+.91*f*sin(u*PI),-.18*l+.38*f*sin(PI*u),.28*f);
      for(const s of [-1,1])q.ring([0,-.34],.49,.16,s*p*2.7,purple,.044,l);
      const bounce=t=>[4*t,.19+.71*abs(sin(t*PI*2))-.55*sin(PI*t)];
      q.line(path(42,t=>bounce(t*u)),purple,.039,.71*f);
      const [x,y]=bounce(u);
      q.glow([x,y],.44,cyan,f);
      q.ring([x,y],.26,.26,0,ice,.071,f);
      for(let i=0;i<5;i++){
        const a=-1.35+i*.69;
        q.ring(polar(4,0,a,.42+1.59*r),.19,.19,0,i%2?purple:cyan,.054,h);
      }
    }},
    {name:'雷磁裂爪',color:0xffcc28,contact:861,end:1510,draw(q){
      const {load:l,fire:f,hit:h,p,u,r}=q;
      q.actor(-.31*l+3.06*u*f,-.07*l+.59*f*sin(PI*u),.14*l-.42*f,.16*f,.51*f);
      for(const s of [-1,1])q.line([[0,.28],[.29*s,.83],[.37*s,.62],[.74*s,1.22]],gold,.064,l);
      for(let i=0;i<3;i++){
        const x=4*u+.23*(i-1),y=.39*sin(PI*u);
        q.line(path(13,(t,j)=>[.19+(x-.19)*t,y+t*.16*i+.091*sin(53*p+i+j*2.7)]),i===1?ice:gold,.044,f);
        q.shard([x-.37,y+.64],[x+.36,y-.56],.095,cream,f);
        q.line([[x-.53,1.52],[x-.11,.32],[x-.36,.41],[x+.38,-.79]],gold,.086,h);
      }
      burst(q,4,0,11,gold);
    }},
    {name:'金衡裁断',color:0xffad40,contact:1190,end:1930,draw(q){
      const {load:l,fire:f,hit:h,p,u,r}=q;
      q.actor(-.19*l+.67*f,.34*l+.18*f,.26*l-.21*f,-.14*l);
      for(let i=0;i<14;i++)q.shard(polar(0,.23,i*tau/14+p,.51),polar(0,.23,i*tau/14+p,.93),.081,gold,l);
      const x=4*clamp(u*1.45),y=1.05-1.11*clamp((u-.69)/.31),w=.46;
      q.poly([[x-w,y-w],[x+w,y-w],[x+w,y+w],[x-w,y+w]],red,.75*f);
      q.line(path(4,t=>polar(x,y,t*tau+PI/4,.65)),cream,.063,f);
      q.line([[x-.28,y+.23],[x,y-.26],[x+.28,y+.23]],gold,.097,f);
      q.line([[x-.27,y+.016],[x+.27,y+.016]],gold,.057,f);
      q.shard([4,1.54],[4,-.91],.17,cream,h);
      burst(q,4,0,8,red);
    }},
    {name:'连线速报',color:0xff6356,contact:968,end:1650,draw(q){
      const {load:l,fire:f,hit:h,u,p,r}=q;
      q.actor(.16*l+.29*f,.12*l+.27*f,.16*l-.26*f,-.23*f);
      for(let i=0;i<3;i++)q.ring([.29,.31],.26+i*.16,.23+i*.16,0,red,.057,l,-.57,1.59);
      q.line(path(42,(t,i)=>[4*t*u,.24*(1-t)+.36*sin(i*1.45)*cos(t*21+p*16)]),red,.061,f);
      q.star([4*u,.24*(1-u)],.32,p,cream,f);
      for(const s of [-1,1])for(const j of [-1,1]){
        const k=.56+.33*r;
        q.line([[4+s*(k-.23),j*k],[4+s*k,j*k],[4+s*k,j*(k-.23)]],red,.071,h);
      }
      q.star([4,0],.86,r,ice,h);
    }},
    {name:'长夜入卷',color:purple,contact:1290,end:2140,draw(q){
      const {load:l,fire:f,hit:h,u,p,r}=q;
      q.actor(-.14*l+.21*f,.34*l+.39*f,.16*l-.16*f,0,-.26*l);
      q.ring([.11,.51],.42,.42,.64,cream,.12,l,.74,4.81);
      const x=.18+3.82*u;
      for(const s of [-1,1]){
        q.line(path(21,t=>[x*t,.49*s+.21*sin(6*t+7*p)]),purple,.068,f);
        q.shard([x+.57*s*(1-h),-.67],[x+.57*s*(1-h),.67],.116,gold,f);
      }
      for(let i=0;i<15;i++)q.star([x*i/15,.36*sin(i*13+p*6)],i%3?.059:.107,i+p,cream,f);
      disc(q,4,.02,.68-.46*r,0x35226e,.89*h);
      q.ring([4,.02],.67-.46*r,.67-.46*r,r*4,cream,.068,h,.43,4.78);
      q.star([4,.06],.47,r,ice,h);
    }}
  ];
})();
