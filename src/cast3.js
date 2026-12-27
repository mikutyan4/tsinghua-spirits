'use strict';
;(()=>{
  const {PI,sin,cos,sqrt,max,min}=Math,tau=2*PI, clamp=t=>max(0,min(1,t));
  const ice=0xb8fcff,blue=0x239fff,foam=0xeaffff,gold=0xffc04d,rose=0xff4878,ink=0x312258;
  const both=fn=>{fn(-1);fn(1)};
  const path=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
  const polar=(x,y,r,t)=>[x+r*cos(t),y+r*sin(t)];
  function spray({shard,glow,hit,follow,r},color,n=13){
    for(let i=0;i<n;i++){
      const a=tau*i/n+.21,d=.17+.82*r+.12*(i%3);
      shard(polar(4,0,d,a),polar(4,0,d+.26-.11*r,a),.051,i%2?color:foam,hit+.43*follow);
    }
    glow([4,0],.86,color,hit);
  }
  (globalThis.SpiritCasts??={})[3]=[
    {name:'锁航截击',color:0x3defff,contact:910,end:1530,draw(q){
      const {load,fire,hit,p,u,r,actor,ring,line,glow,star}=q;
      const x=3.14*u*u*fire,y=.51*sin(tau*u)*fire,c=ice;
      actor(x-.38*load,y+.18*load,.31*load-.18*fire,.15*load,.44*load);
      const radius=.85-.45*p+.55*r;
      for(let j=0;j<4;j++){
        const a=j*PI/2+p*PI;
        ring([4,0],radius,radius,a,c,.041,load+fire,.19,1.17);
        line([polar(4,0,radius-.134,a),polar(4,0,radius+.12,a)],gold,.05,load+fire);
      }
      both(s=>{
        line(path(14,v=>[x*v-.22,y*v+s*(.29-.18*v)+.18*sin(tau*u*v)]),blue,.08,fire);
        line([[x+.04,y+.31*s],[x+.84,y],[x+.04,y-.07*s]],c,.052,fire);
      });
      glow([x+.65,y],.46,c,fire);star([4,0],.68,p*PI,gold,hit);
      spray(q,blue);
    }},
    {name:'贴浪破音',color:0x617fff,contact:840,end:1440,draw(q){
      const {actor,line,ring,poly,shard,load,fire,hit,follow,r,u}=q;
      const x=3.36*u*fire,y=.32*load-.34*sin(PI*u)*fire;
      actor(x-.21*load,y,.24*load-.17*fire,0,-.41*fire);
      ring([0,-.43],.85*load,.17,0,ice,.04,load);
      both(s=>{
        const trail=path(18,v=>[x+.41-v*2.13,y+s*(.021+.57*v)+.091*sin(v*11-u*9)]);
        line(trail,blue,.102,fire);line(trail,foam,.032,fire);
        poly([[x+.7,y],[x-.81,y+s*.32],[x-.26,y+s*.04]],0x5eeaff,.51*fire);
      });
      for(let i=0;i<4;i++)ring([x+.62-.31*i,y],.14+.06*i,.27+.17*i,.16,ice,.029,fire*(1-i*.19));
      both(s=>shard([4,0],[4+s*(.73+.45*r),s*.81],.11,foam,hit+follow*.4));
      ring([4,0],.23+r,.44+r,0,blue,.086,hit+.37*follow);
    }},
    {name:'反例探照',color:0xe889ff,contact:1110,end:1780,draw(q){
      const {actor,line,poly,ring,glow,star,load,fire,p,u,r,hit,follow}=q;
      const lamp=[.32-.17*load,.64+.16*load],y=(1-u)*cos(PI*u*2)*.73;
      actor(-.17*load,.16*load+.064*fire,-.21*load+.08*fire,.16*fire);
      glow(lamp,.56,gold,load+fire);star(lamp,.23,p*PI,foam,load+fire);
      const x=.51+3.49*sqrt(u),a=.17+.41*(1-u)+r;
      poly([lamp,[x,y+a],[x,y-a]],0xffdb67,.46*fire);
      both(s=>line([lamp,[x,y+a*s]],gold,.037,fire));
      ring([x,y],a*.52,a,0,0xea9cff,.076,fire);
      for(let j=0;j<6;j++)star(polar(4,0,.58+r,j*PI/3+r),.11,.4,gold,hit+.61*follow);
      line([[3.68,-.36],[4.32,.36]],rose,.108,hit);
      line([[3.68,.36],[4.32,-.36]],rose,.108,hit);
      glow([4,0],.97,0xd95afa,hit);
    }},
    {name:'并行围捕',color:0xff4bad,contact:1170,end:1980,draw(q){
      const {actor,line,glow,star,ring,load,fire,hit,follow,u,p,r}=q;
      actor(.36*fire-.12*load,.32*fire,.13*sin(tau*p)*fire,0,.33*load);
      for(let i=0;i<8;i++){
        const a=i*PI/4+u*1.55,b=.59-.43*u+.74*r;
        const tip=polar(4,0,b,a),root=polar(.24,-.06,.66,a);
        star(root,.142,p*5,ice,load);
        const cord=path(17,v=>{
          const f=clamp((u*1.26-i*.036)*v);
          return [root[0]*(1-f)+tip[0]*f,root[1]*(1-f)+tip[1]*f+sin(f*PI)*(.59*sin(a)+.18*cos(f*9+i)),f<.12?-1.5:1.65];
        });
        line(cord,i%2?0x923cb1:rose,.079,fire);line(cord,i%2?ice:0xffc79b,.018,fire);
        ring(cord[17],.076,.076,a,foam,.033,fire);
        line([tip,polar(4,0,b,a+PI/4)],ice,.044,hit+follow*.55);
      }
      glow([4,0],.72,rose,hit);
    }},
    {name:'珠玉满仓',color:0xffb034,contact:1160,end:1920,draw(q){
      const {actor,glow,star,ring,shard,line,load,fire,hit,follow,p,u,r}=q;
      actor(-.16*load,.42*sin(u*PI)*fire,.16*load-.21*fire,-.27*load);
      for(let j=-3;j<=3;j++){
        const t=clamp(1.28*u-.087*Math.abs(j)),a=j*.37;
        const pt=v=>[.7*sin(a)*(1-v)+4*v,.67*cos(a)*(1-v)+(.81+.089*j)*sin(PI*v)];
        const c=j%2?gold:foam,center=pt(t);
        line(path(9,v=>pt(max(0,t-.21*v))),c,.029,fire);
        glow(center,.26,c,load+fire);ring(center,.112,.112,0,c,.069,load+fire);
        star(center,.132,p*PI,foam,load+fire);
        const end=polar(4,0,.65+.65*r,j*.91+r);
        shard([4,0],end,.092,c,hit+.52*follow);
        star(end,.119,r*PI,gold,hit+.66*follow);
      }
    }},
    {name:'七色飞白',color:0xff5c96,contact:1040,end:1810,draw(q){
      const {actor,line,star,shard,load,fire,hit,follow,p,u,r}=q;
      actor(.43*fire,.24*load+.13*fire,.28*load-.48*fire,0,.29*fire);
      [rose,0xff843d,0xffeb6c,0x54ff91,0x26edff,0x6974ff,0xeb68ff].forEach((c,i)=>{
        const s=i-3,y=.197*s;
        shard([0,0],[.71-.029*s*s,y],.081,c,load);
        const t=clamp(1.33*u-.049*i);
        const ribbon=path(22,v=>{
          const f=t*v;
          return [.34+3.66*f,y*(1-f)+.57*sin(f*PI*2+s*.58)*sin(PI*f),f<.15?-1.5:1.65];
        });
        line(ribbon,c,.095,fire);line(ribbon.slice(8,18),foam,.016,fire);
        star(ribbon[22],.14,p*5+i,c,fire);
        const a=i*tau/7+.24;
        shard(polar(4,0,.12+.61*r,a),polar(4,0,.79+.54*r,a+.14),.132,c,hit+.54*follow);
      });
    }},
    {name:'回波合鸣',color:0x45e7ff,contact:1060,end:1810,draw(q){
      const {actor,ring,line,glow,load,fire,hit,follow,p,u,r}=q;
      actor(.43*fire-.18*load,.49*sin(u*PI)*fire,.38*load-.27*fire,-.24*fire);
      both(s=>{
        line(path(48,v=>[.34+3.66*u*v,.14*s+.31*sin(v*tau*5-p*19)*sin(PI*v)*s]),ice,.032,fire);
        ring([.38,.1],.24+.21*load,.29+.31*load,0,blue,.04,load,s*.44-.49,.98);
      });
      for(let i=0;i<5;i++){
        const v=clamp(u*1.29-i*.07),h=.18+.47*v;
        ring([.53+3.47*v,.12*(1-v)],h*.39,h,.13,i%2?gold:ice,.049,fire);
      }
      for(let j=0;j<3;j++)ring([4-3.43*r+.19*j,0],.19,.59-.12*j,0,ice,.046,follow);
      glow([4,0],.83,blue,hit);ring([4,0],.23+r,.23+r,0,gold,.054,hit);
    }},
    {name:'弃壳逆局',color:0x41e9b3,contact:1210,end:2000,draw(q){
      const {actor,line,poly,ring,star,load,fire,hit,follow,p,u,r}=q;
      actor(.25*fire-.13*load,.19*fire,.23*load-.16*fire,0,-.51*load);
      for(let i=-2;i<=2;i++){
        line([[3.16,i*.36],[4.84,i*.36]],gold,.021,.69*(load+fire));
        line([[4+i*.36,-.85],[4+i*.36,.85]],gold,.021,.69*(load+fire));
      }
      for(let i=-2;i<=2;i++){
        const v=clamp(1.37*u-.09*Math.abs(i)),x=4*v+.36*i,y=(1-v)*.48+.88*sin(v*PI);
        const center=[x,y],dark=(i%2===0)!==(u>.9);
        poly(path(11,w=>polar(x,y,.166,w*tau)),dark?ink:foam,fire);
        ring(center,.169,.169,p*PI,gold,.031,load+fire);
        star([4+i*.36,.56*r],.22,PI*r,0x31ffd1,hit+.57*follow);
      }
      both(s=>line([[3.28,s*.72],[4,0],[4.72,-s*.72]],ice,.083,hit));
    }},
    {name:'蓄势寸拳',color:0xff6842,contact:810,end:1390,draw(q){
      const {actor,shard,glow,ring,line,load,fire,hit,follow,u,r}=q;
      const x=3.18*u**3*fire;
      actor(x-.41*load,.18*fire,.32*load-.23*fire,.18*load,-.54*fire);
      for(let i=0;i<5;i++){
        const d=.15+.101*i;
        ring([d*(1-.49*load),.04],.168,.38-.037*i,-.17,i%2?rose:gold,.044,load);
        shard([x-1.31,.17*(i-2)],[x+.55,.054*(i-2)],.065,i%2?gold:rose,fire);
      }
      glow([x+.67,.05],.65,gold,fire);spray(q,0xff5b21,18);
      both(s=>line([[4,0],[4.29,s*.18],[4.23,s*.32],[4.81,s*.72]],foam,.056,hit));
      ring([4,0],.17+.39*r,.42+.88*r,-.27,gold,.072,hit+.51*follow);
    }},
    {name:'连跨封江',color:0xc0e752,contact:1190,end:1980,draw(q){
      const {actor,line,poly,ring,shard,load,fire,hit,follow,u,r}=q;
      actor(.19*fire,.21*load+.15*fire,.2*load-.18*fire,.23*fire);
      ring([0,.34],.72,.36,0,gold,.043,load,0,PI);
      for(let i=0;i<6;i++){
        const x=.57+i*.649,k=clamp(8*u-i),y=-.72+1.22*k+.212*sin(i*.65);
        const a=fire*k;
        poly([[x,y],[x+.7,y],[x+.7,y+.14],[x,y+.14]],gold,a);
        line([[x,y],[x,-.76],[x+.13,-.76],[x+.13,y]],0x78c689,.068,a);
        ring([x+.42,y-.37],.29,.36,0,ice,.042,a,0,PI);
        shard([x,-.65],[x-.18,-.49+.6*sin(k*PI)],.062,ice,a);
      }
      both(s=>line([[4+.47*s,.83],[4+.47*s,-.67],[4,-.67]],foam,.077,hit));
      ring([4,-.66],.51+.83*r,.09+.19*r,0,blue,.065,hit+.51*follow);
    }},
    {name:'九瀑齐开',color:0x309dff,contact:1270,end:2100,draw(q){
      const {actor,line,glow,ring,load,fire,hit,follow,u,r}=q;
      actor(-.23*load,.19*load+.36*fire,.24*fire,-.28*load);
      for(let i=-4;i<=4;i++){
        const k=clamp(1.34*u-.075*Math.abs(i)),h=.94-.029*i*i;
        const arc=path(20,v=>{
          const t=k*v;
          return [(.11*i+.15)*(1-t)+(4+.154*i)*t,.58*(1-t)+h*sin(PI*t)-.29*t*t];
        });
        line([[.11*i,.58],[.18*i,.56+load*h]],ice,.04,load);
        line(arc,i%2?blue:0x5ee1ff,.113,fire);line(arc.slice(7),foam,.031,fire);
        glow(arc[20],.19,ice,fire);
      }
      for(let i=0;i<3;i++)ring([4,-.49+.08*i],.31+.51*r+.22*i,.11+.03*i,0,ice,.067,hit+.51*follow);
      spray(q,ice);
    }},
    {name:'千室回廊',color:0xffba59,contact:1170,end:1980,draw(q){
      const {actor,ring,line,star,load,fire,hit,follow,p,u,r}=q;
      actor(.51*fire,.32*fire,-.38*load+.44*fire,-.23*load);
      const x=4*u,a=p*tau*1.5+r*PI;
      const spiral=t=>polar(x,0,.034+.731*t,a+t*2.6*tau);
      line(path(68,spiral),gold,.068,load+fire);
      for(let j=5;j<=23;j++){
        const t=j/23;
        line([spiral(t-.34),spiral(t)],j%3?foam:blue,.023,load+fire);
      }
      line(path(32,v=>[x*v,.26*sin(v*19)*v]),ice,.034,fire);
      for(let i=0;i<4;i++)ring([4,0],.34+r,.49+r,a+i*PI/2,gold,.091,hit+.56*follow,0,1.29);
      star([4,0],.41,a,foam,hit);
    }},
    {name:'清流漫卷',color:0x55ffbc,contact:1080,end:1830,draw(q){
      const {actor,line,poly,ring,star,load,fire,hit,follow,u,p,r}=q;
      actor(.71*fire,.31*sin(PI*u)*fire,-.14*load+.18*fire,0,.38*load);
      both(s=>{
        line(path(15,v=>[.31+.37*sin(v*PI),s*(.09+v*.69)]),0x6ff3ad,.048,load);
        const vine=path(32,v=>[.84+3.16*u*v,.59*s*sin(v*PI*2.5-u*4)*sin(v*PI)]);
        line(vine,0x22d886,.089,fire);line(vine,foam,.022,fire);
        for(let j=1;j<8;j++){
          const [x,y]=vine[j*4],a=p*7+s*j;
          poly([[x,y],polar(x,y,.161,a+.54),polar(x,y,.38,a),polar(x,y,.153,a-.49)],j%2?0xcfff84:0x37e9ad,fire);
        }
        ring([4,0],.73+.34*r,.31+.27*r,s*.72,ice,.075,hit+.61*follow);
      });
      star([4,0],.46,p*PI,foam,hit);
    }},
    {name:'临界沸腾',color:0xe343ff,contact:1110,end:1830,draw(q){
      const {actor,ring,glow,shard,load,fire,hit,follow,p,u,r}=q;
      const x=4*u,y=.63*sin(PI*u);
      actor(-.21*load+.23*fire,.26*load,-.17*fire,.36*load);
      for(let j=0;j<11;j++){
        const a=j*tau/11+p*4,v=.66-.37*load+.1*cos(j+p*14);
        const pt=polar(x,y,v*(1-u)+.15,a);
        ring(pt,.071+.021*(j%3),.091+.021*(j%3),a,j%2?ice:rose,.027,load+fire);
        shard(polar(4,0,.14+.67*r,a),polar(4,0,.83+.55*r,a),.117,j%2?rose:gold,hit+.47*follow);
      }
      glow([x,y],.71,0xfb58ff,fire);ring([x,y],.36+.22*u,.36+.22*u,0,foam,.049,fire);
      ring([4,0],.59+r,.59+r,0,gold,.083,hit);
    }},
    {name:'绽鳃重生',color:0xff79a0,contact:1120,end:1970,draw(q){
      const {actor,shard,line,star,glow,ring,load,fire,hit,follow,u,p,r}=q;
      actor(.15*fire,.38*fire+.14*load,.17*sin(p*PI),-.29*fire);
      both(s=>{
        for(let j=0;j<3;j++){
          const a=s*(.48+.43*j);
          shard([0,.21],polar(0,.21,.72,a),.092,rose,load);
          const pt=v=>[.41+3.59*v,.18*(1-v)+s*(.27+.29*j)*sin(v*PI)];
          line(path(15,t=>pt(u*t)),j%2?rose:0xffb7bb,.051,fire);
          star(pt(u),.16,a,foam,fire);
          const b=a+r*.54,tip=polar(4,0,.73+.27*r,b);
          shard([4,0],tip,.143,j%2?rose:0xffbac4,hit+.7*follow);
          star(tip,.14,b,foam,hit+.67*follow);
        }
      });
      ring([0,0],.51+.54*r,.51+.54*r,0,rose,.054,follow);
      glow([0,0],.92,0x4affb8,follow);glow([4,0],.73,rose,hit);
    }},
    {name:'无尽分枝',color:0xae6aff,contact:1210,end:2010,draw(q){
      const {actor,line,star,shard,load,fire,hit,follow,p,u,r}=q;
      actor(.18*fire,.17*load+.21*fire,.43*fire-.36*load,0,-.49*fire);
      const x=4*u,y=.33*sin(PI*u),a=tau*(p+r);
      function branch(start,t,d,n,alpha){
        const end=polar(...start,d,t);
        line([start,end],n?0xdf8fff:gold,n*.028+.029,alpha);
        if(n)both(s=>branch(end,t+s*(.93-.44*u),d*.58,n-1,alpha));
        else star(end,.071,a,foam,alpha);
      }
      for(let i=0;i<5;i++){
        const t=a+i*tau/5;
        branch([x,y],t,.43+.25*r,2,load+fire+follow*.51);
        shard([4,0],polar(4,0,.72+.43*r,t),.118,0x8f68ff,hit);
      }
      star([x,y],.29,a,foam,fire);
    }},
    {name:'透镜星潮',color:0x826aff,contact:1240,end:2100,draw(q){
      const {actor,line,ring,glow,star,load,fire,hit,follow,p,u,r}=q;
      actor(-.19*load,.44*load+.26*fire,-.15*fire,0,.58*load);
      const x=1+.79*u;
      ring([x,0],.19,.82,.09,gold,.061,load+fire);
      ring([x,0],.35,.91,-.24,ice,.033,load+fire);
      for(let i=-3;i<=3;i++){
        const ray=path(26,t=>{
          const v=t*u*4;
          return [v,.177*i*(v<x?v/x:(4-v)/(4-x))+.091*sin(tau*v-6*p)*sin(PI*t)];
        });
        line(ray,i%2?0xbe67ff:ice,.034,fire);
        star(ray[26],.09,p*5,gold,fire);
        star(polar(4,0,.63+.68*r,i*tau/7+r),.16,p,foam,hit+.51*follow);
      }
      glow([4,0],1.07,0xc592ff,hit);
      ring([4,0],.72+r,.23+.17*r,.61,gold,.061,hit+.55*follow);
    }},
    {name:'脉冲放电',color:0xffd132,contact:850,end:1470,draw(q){
      const {actor,glow,ring,line,shard,load,fire,hit,follow,p,u,r}=q;
      actor(.67*fire-.23*load,.18*fire,.26*load-.12*fire,-.16*fire);
      for(let i=0;i<3;i++){
        ring([0,.07],.49+i*.11,.57,p*4+i,gold,.052,load,0,4.44);
        const bolt=path(17,v=>[.31+3.69*u*v,(i-1)*.169+.38*sin(37*v+31*p+i*6.8)*sin(PI*v)]);
        line(bolt,blue,.119,fire);line(bolt,i===1?gold:foam,.043,fire);
        for(let j=3;j<16;j+=4)shard(bolt[j],polar(...bolt[j],.32,1.31+i*PI),.048,gold,fire);
      }
      for(let j=0;j<8;j++){
        const a=j*PI/4;
        line([[4,0],polar(4,0,.51,a),polar(4,0,.39,a+.31),polar(4,0,.88+r*.46,a+.1)],gold,.071,hit+.43*follow);
      }
      glow([4,0],.94,gold,hit);
    }},
    {name:'一剑定分',color:0x64caff,contact:960,end:1570,draw(q){
      const {actor,line,shard,ring,star,load,fire,hit,follow,u,r}=q;
      const x=3.02*u*u*fire,y=.47*load+.22*sin(u*PI)*fire;
      actor(x-.38*load,y,.58*load-.23*fire,.17*fire);
      line([[-.66,.89],[.62,.89]],gold,.051,load);
      both(s=>{
        line([[s*.54,.89],[s*.54,.47]],gold,.028,load);
        ring([s*.54,.47],.188,.103,0,gold,.047,load,PI,PI);
        line([[x-.79,y+s*.29],[x+1.13,y]],ice,.041,fire);
        shard([4,0],[4+s*(.79+r),s*.86],.083,foam,hit+.48*follow);
      });
      shard([x-.12,y],[x+1.17,y-.061],.12,gold,fire);
      star([4,0],.56,.76,foam,hit);
    }},
    {name:'全景连拍',color:0xff6b64,contact:1080,end:1880,draw(q){
      const {actor,line,ring,poly,glow,star,load,fire,hit,follow,p,u,r}=q;
      actor(.46*fire,.13*fire,.13*load-.16*fire,0,.44*sin(PI*3*p)*fire);
      ring([.41,-.22],.37,.37,p*PI,gold,.049,load);
      const x=4*u,y=.34*sin(tau*u),b=.67-.24*u+.43*r;
      for(const s of [-1,1])for(const t of [-1,1]){
        line([[x+s*b*.54,y+t*b],[x+s*b,y+t*b],[x+s*b,y+t*b*.54]],foam,.056,fire);
      }
      const pulse=fire*(.5+.5*cos(6*PI*u))**4;
      poly([[.41,-.22],[x,y+b],[x,y-b]],0xc4f8ff,.52*pulse);
      star([x,y],.53,.17,foam,pulse);glow([4,0],1.09,foam,hit);
      for(let i=-1;i<=1;i++){
        const v=4+i*.62,dy=.73*r-.22*Math.abs(i);
        line([[v-.21,dy-.32],[v-.21,dy+.21],[v+.21,dy+.21],[v+.21,dy-.32],[v-.21,dy-.32]],i?gold:foam,.055,hit+.62*follow);
      }
    }},
    {name:'长卷千涛',color:0x9461df,contact:1190,end:2090,draw(q){
      const {actor,line,poly,ring,star,shard,load,fire,hit,follow,p,u,r}=q;
      actor(.54*fire,.21*load+.24*fire,.24*load-.34*fire,-.13*fire,.29*load-.33*fire);
      const x=.29+3.71*u;
      shard([.39,-.46],[.39,.75],.093,gold,load);
      poly([[.29,-.63,-1.5],[x,-.63,-1.5],[x,.71,-1.5],[.29,.71,-1.5]],0xffe6bf,.53*fire);
      line([[x,-.69],[x,.77]],gold,.097,fire);
      for(let i=0;i<3;i++){
        const stroke=path(42,t=>[.29+(x-.29)*t,.22*sin(3*tau*t*u-i*.68)+.236*(i-1)+.103*sin(11*t-p*7)]);
        line(stroke,i===1?ink:blue,.104-.018*i,fire);
        line(stroke.slice(i*8,15+i*8),foam,.023,fire);
      }
      for(let j=0;j<7;j++){
        const t=j*tau/7;
        shard([4,0],polar(4,0,.64+.81*r,t),.122,j%2?ink:0x875cde,hit+.54*follow);
      }
      ring([4,0],.53+r,.37+r,-.51,ice,.054,hit);
      star([4,0],.41,.13,gold,hit);
    }}
  ];
})();
