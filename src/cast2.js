'use strict';
;(()=>{
  const {sin,cos,PI,abs}=Math,tau=2*PI;
  const cream=0xfff9c4,gold=0xffc13c,fire=0xff6a2c,coral=0xff4763,rose=0xff79bc,
    violet=0xa871ff,blue=0x3a97ff,aqua=0x3cf8ee,frost=0xd7ffff,jade=0x34e9a8;
  const clamp=t=>Math.min(1,Math.max(0,t));
  const at=(x,y,r,a)=>[x+r*cos(a),y+r*sin(a)];
  const curve=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i));
  function tile(q,x,y,w,h,a,c,opacity){
    const corners=[[-w,-h],[w,-h],[w,h],[-w,h]];
    q.poly(corners.map(([u,v])=>[x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a)]),c,opacity);
  }
  function quill(q,x,y,d,a,c,o){
    const tip=at(x,y,d,a),side=at(x,y,d*.71,a+.29);
    q.poly([[x,y],side,tip,at(x,y,d*.54,a-.21)],c,o);
    q.line([[x,y],tip],cream,.016,o);
  }
  function bloom(q,x,y,d,n,c,a,o){
    for(let j=0;j<n;j++){
      const k=tau*j/n+a;
      q.shard([x,y],at(x,y,d,k),.19*d,c,o);
      q.star(at(x,y,.74*d,k),.076*d,k,cream,o);
    }
    q.glow([x,y],.53*d,gold,o);
  }
  (globalThis.SpiritCasts??={})[2]=[
    {name:'百步追风',color:gold,contact:919,end:1560,draw(q){
      const {load:l,fire:f,hit:h,p,u,r}=q;
      q.actor(-.21*l+2.49*u*f,.55*l+.82*f*(1-u),.21*l-.47*f,.21*f);
      const scope=(x,y,d,o)=>{
        q.ring([x,y],d,d,0,aqua,.042,o);
        for(let i=0;i<4;i++){
          const a=i*PI/2+p*PI;
          q.line([at(x,y,d*.59,a),at(x,y,d*1.3,a)],cream,.055,o);
        }
      };
      scope(.35,.54,.31,l);
      scope(4,0,.74-.52*u,f);
      const route=t=>[4*t,.79*(1-t)+.29*sin(t*PI)];
      q.line(curve(19,t=>route(t*u)),gold,.056,f);
      quill(q,...route(.82*u),.96,-.43,fire,f);
      q.star([4,0],1.02,-.32,cream,h);
      q.ring([4,0],.35+r,.35+r,0,gold,.075,h);
    }},
    {name:'激波掠影',color:blue,contact:823,end:1430,draw(q){
      const {load:l,fire:f,hit:h,u,r}=q,x=.69+3.31*u,y=.51*cos(PI*u*.5);
      q.actor(-.42*l+3.13*f*u,.42*l+y*f,.18*l-.18*f,-.22*l,.79*f);
      for(const s of [-1,1]){
        quill(q,-.08,.29,1.11,s*.61+PI,blue,l);
        q.poly([[x+.26,y],[x-1.39,y+.89*s],[x-.82,y+.11*s]],blue,.61*f);
        q.line([[x-2.16,y+.41*s],[x-.94,y+.53*s],[x+.22,y]],frost,.054,f);
        for(let k=0;k<3;k++)q.shard([x-1.81-.39*k,y+s*(.11+.19*k)],[x-.26,y+.07*s],.052,aqua,f);
        q.ring([4,0],.84+r,.21+.32*r,s*.67,blue,.079,h);
      }
    }},
    {name:'一笔定理',color:coral,contact:1230,end:2010,draw(q){
      const {load:l,fire:f,hit:h,p,u,r}=q;
      q.actor(-.16*l+.43*f,.27*l+.23*f,.21*l-.34*f,.49*f,-.22*f);
      q.shard([.32,.74],[.73,.29],.061,coral,l);
      q.ring([.73,.29],.27,.27,0,gold,.048,l,0,tau*clamp(p*3));
      const nodes=[[.65,.26],[1.84,-.46],[1.84,1.13],[.65,.26],[1.84,.26],[4,0]];
      let tip=nodes[0];
      for(let i=0;i<5;i++){
        const t=clamp(u*5-i),a=nodes[i],b=nodes[i+1];
        if(t>0){
          tip=[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
          q.line([a,tip],i===4?coral:cream,.051,f);
        }
      }
      q.star(tip,.147,p,coral,f);
      q.ring([4,0],.61+r,.61+r,0,gold,.068,h);
      q.line([[3.53,.03],[3.91,-.37],[4.67,.61]],coral,.118,h);
    }},
    {name:'像素风切',color:violet,contact:895,end:1490,draw(q){
      const {load:l,fire:f,hit:h,p,u,r}=q;
      q.actor(-.18*l+.56*f,.33*l+.26*f,.34*l-.36*f,0,-.61*f);
      const pixels=[aqua,violet,blue];
      for(let i=0;i<24;i++){
        const c=pixels[i%3],v=clamp((u-i*.011)/(1-i*.011)),s=.039+.018*(i%4);
        const x=.31+3.69*v,y=.132*Math.round((i%7-3)*cos(PI*v));
        tile(q,.22*(i%6-3),.19*Math.floor(i/6),s,s,0,c,l);
        tile(q,x,y,s*1.7,s,0,c,f);
        tile(q,...at(4,0,.16+.089*(i%5)+r*1.31,i*2.4),s,s,p+i+r,c,h);
      }
      q.shard([4*u-.51,-.32],[4*u+.46,.55],.074,frost,f);
    }},
    {name:'丰收竞拍',color:gold,contact:1120,end:1900,draw(q){
      const {load:l,fire:f,hit:h,p,u,r}=q;
      q.actor(-.27*l+.39*f,.29*l+.14*f,-.21*l+.31*f,-.31*f);
      q.ring([.49,.33],.32,.32,0,gold,.065,l);
      q.star([.49,.33],.21,p,gold,l);
      for(let i=0;i<6;i++){
        const t=clamp((u-i*.066)/(1-i*.066)),x=.4+3.6*t,y=.19*(1-t)+(.39+.133*i)*sin(PI*t);
        q.ring([x,y],.11+.05*cos(t*17),.164,t*7,gold,.066,f);
        q.star([x,y],.086,p,cream,f);
      }
      for(const s of [-1,1])for(let i=0;i<5;i++){
        const y=-.62+i*.27;
        q.shard([4+s*.39,y],[4+s*(.47+.42*r),y+.33],.083,gold,h);
      }
      q.ring([4,-.66],.84+r,.21,0,cream,.059,h);
    }},
    {name:'飞彩泼墨',color:rose,contact:1030,end:1780,draw(q){
      const {load:l,fire:f,hit:h,p,u,r}=q;
      q.actor(-.14*l+.48*f,.42*l+.36*f,.45*l-.61*f,0,.94*f);
      [coral,fire,gold,jade,aqua,blue,violet].forEach((c,i)=>{
        const j=i-3;
        quill(q,0,.04,.95,1.61+j*.42,c,l);
        const arc=t=>[4*t,(.63+.191*j)*sin(PI*t)+j*.086*(1-t)];
        q.line(curve(22,t=>arc(t*u)),c,.077,f);
        quill(q,...arc(u),.44,-.52+.093*j,c,f);
        quill(q,4,0,.91+r*.48,tau*i/7+.61*r,c,h);
        q.star(at(4,0,1+r*.54,tau*i/7+.61*r),.128,p,c,h);
      });
    }},
    {name:'冠羽谐振',color:0xffbd33,contact:1070,end:1820,draw(q){
      const {load:l,fire:f,hit:h,p,u,r}=q;
      q.actor(-.18*l+.26*f,.18*l+.26*f,.07*l-.14*f,.24*l);
      for(let i=-3;i<=3;i++)q.shard([0,.42],at(0,.42,.64+.11*cos(33*p+i),1.57+i*.37),.066,gold,l);
      for(let i=0;i<22;i++){
        const x=.39+i*.168,d=.15+.62*abs(sin(p*21-i*.54)),o=f*clamp((4*u-x)*3.9);
        q.shard([x,-d*.68],[x,d],.056,i%3?gold:aqua,o);
      }
      for(let i=0;i<4;i++){
        const d=.26+r+i*.19;
        q.ring([4,.07],d*.76,d,0,i%2?gold:aqua,.052,h);
      }
    }},
    {name:'交叉换位',color:jade,contact:1140,end:1880,draw(q){
      const {load:l,fire:f,hit:h,p,u,r}=q;
      q.actor(-.11*l+.23*f,.23*l+.33*f,.24*f*sin(u*tau),0,.57*l-.69*f);
      for(const s of [-1,1]){
        const c=s>0?jade:rose,route=t=>[.18+3.82*t,.59*s*cos(t*PI*2.5)];
        q.ring([s*.31,.48],.26,.26,0,c,.059,l);
        q.line(curve(32,t=>route(t*u)),c,.091,f);
        const [x,y]=route(u);
        q.star([x,y],.292,s*5*p,cream,f);
        q.ring([4,0],.74+r,.74+r,0,c,.104,h,2*r+s*PI*.5,PI);
        q.star(at(4,0,.74+r,2*r+s*PI*.5),.226,p,c,h);
      }
    }},
    {name:'螺旋叩击',color:fire,contact:968,end:1530,draw(q){
      const {load:l,fire:f,hit:h,u,p,r}=q,x=.51+3.49*u;
      q.actor(-.32*l+(2.61*u-.17*sin(6*PI*u))*f,.36*l+.16*f,.27*l-.31*f,.45*f);
      for(let j=0;j<9;j++)q.shard(at(.38,.39,.22,j*tau/9+p),at(.38,.39,.36,j*tau/9+p),.061,gold,l);
      for(let i=0;i<5;i++){
        const d=.15+i*.074;
        q.ring([x-.19*i,.09],d*.36,d,.23,fire,.056,f,18*p-i,4.9);
      }
      q.shard([x-1.12,.27],[x+.21,-.04],.118,cream,f);
      for(let i=0;i<9;i++){
        const a=i*tau/9;
        q.line([[4,0],at(4,0,.41,a),at(4,0,.67,a+.29),at(4,0,.94+r,a)],i%2?cream:fire,.054,h);
      }
    }},
    {name:'展翼成桥',color:0x78b9ff,contact:1210,end:2020,draw(q){
      const {load:l,fire:f,hit:h,p,u,r}=q;
      q.actor(-.11*l+.32*f,.46*l+.29*f,.13*l-.13*f);
      for(const s of [-1,1])q.line([[s*.83,.46],[0,-.24],[s*.83,-.19],[s*.83,.46]],gold,.063,l);
      for(let i=0;i<7;i++){
        const x=.29+i*.54,y=.06+.34*sin(PI*i/6),o=clamp(8*u-i)*f;
        q.line([[x,y-.42],[x+.27,y+.29],[x+.54,y-.42],[x,y-.42]],i%2?gold:frost,.066,o);
        q.line([[x+.27,y+.29],[x+.81,y+.29]],blue,.055,o);
        q.star([x+.27,y+.29],.134,p,gold,o);
      }
      for(const s of [-1,1]){
        tile(q,4+s*(.37+r),-.26,.116,.64,s*r,blue,h);
        q.shard([4,-.61],[4+s*1.09,.27+r],.121,gold,h);
      }
    }},
    {name:'穿潭水矢',color:aqua,contact:878,end:1510,draw(q){
      const {load:l,fire:f,hit:h,p,u,r}=q;
      const dive=t=>[4*t,.71*(1-t)-1.08*sin(PI*t)];
      q.actor(-.11*l+2.96*u*f,.73*l+Math.max(-.06,dive(u)[1])*f,-.51*l-.39*cos(PI*u)*f,.26*f);
      for(let j=0;j<3;j++)q.ring([0,-.64],.27+j*.28,.085+j*.061,0,aqua,.038,l);
      q.line(curve(28,t=>dive(u*t)),blue,.153,f);
      q.line(curve(28,t=>dive(u*t)),frost,.041,f);
      const [x,y]=dive(u);
      q.shard(dive(u*.78),[x+.21,y+.12],.109,aqua,f);
      for(let i=0;i<11;i++){
        const a=.14+.28*i;
        q.shard(at(4,-.21,.16+r,a),at(4,-.21,.94+.44*r+.21*sin(i*7),a),.086,i%2?aqua:blue,h);
      }
    }},
    {name:'千拱回廊',color:0x87cbff,contact:1230,end:2050,draw(q){
      const {load:l,fire:f,hit:h,u,r}=q;
      q.actor(-.16*l+.36*f,.52*l+.38*f,.12*l-.17*f,-.16*f);
      for(const s of [-1,1])quill(q,0,-.27,1.14,PI*.5+s*.68,frost,l);
      for(let i=0;i<6;i++){
        const x=.46+.69*i,y=-.22,d=.36+.067*i,o=f*clamp(7.2*u-i);
        q.ring([x,y],d,d*1.63,0,i%2?frost:blue,.065,o,0,PI);
        for(const s of [-1,1])q.line([[x+d*s,y],[x+d*s,-.81]],gold,.061,o);
        q.star([x,y+d*1.63],.149,0,cream,o);
      }
      q.shard([.24,-.53],[4*u+.36,-.53],.073,frost,f);
      for(const s of [-1,1])for(let i=0;i<5;i++)quill(q,4,-.47,.95+r*.62,1.57+s*(.29+i*.22),i%2?blue:frost,h);
    }},
    {name:'红莲滤潮',color:rose,contact:1250,end:2120,draw(q){
      const {load:l,fire:f,hit:h,p,u,r}=q;
      q.actor(.11*l+.47*f,.27*l+.4*f,.17*l-.22*f,0,.62*f);
      bloom(q,.18,-.33,.64,8,rose,p,l);
      for(let i=0;i<4;i++){
        const x=.51+i*1.11,o=f*clamp(5*u-i),y=-.57+.14*sin(p*9+i);
        q.ring([x,y],.71,.16,0,aqua,.059,o);
        for(let j=-2;j<=2;j++)q.shard([x,y],at(x,y,.64,1.57+j*.57),.116,i%2?rose:coral,o);
      }
      bloom(q,4,.02,.94+.66*r,12,coral,r,h);
      bloom(q,4,.02,.62+.34*r,7,rose,-r,h);
    }},
    {name:'日冕爆燃',color:fire,contact:1170,end:1930,draw(q){
      const {load:l,fire:f,hit:h,p,u,r}=q,x=4*u,y=.67*(1-u)+.56*sin(PI*u);
      q.actor(-.24*l+.31*f,.39*l+.63*f,.17*l-.34*f,.36*f);
      q.glow([0,.39],1.28,fire,l);
      q.ring([0,.39],.84,.84,0,gold,.092,l);
      q.glow([x,y],1.06,fire,f);
      q.ring([x,y],.43,.43,0,cream,.12,f);
      for(let i=0;i<17;i++){
        const a=i*tau/17+p*4;
        q.shard(at(x,y,.41,a),at(x,y,.73+.13*sin(i*7+17*p),a+.22),.069,gold,f);
        q.shard(at(4,0,.27+r,a),at(4,0,1.29+.65*r,a+.24),.102,i%2?fire:coral,h);
      }
      q.star([4,0],1.26,PI*.25,cream,h);
    }},
    {name:'花粉接力',color:jade,contact:1120,end:1850,draw(q){
      const {load:l,fire:f,hit:h,p,u,r}=q;
      q.actor(-.21*l+(1.11*u+.073*sin(34*p))*f,.21*l+(.36+.21*sin(PI*3*u))*f,.12*l-.14*f);
      bloom(q,.54,.22,.36,6,rose,p,l);
      const route=t=>[.48+3.52*t,.24+.41*sin(3*PI*t)-.24*t];
      for(let i=0;i<4;i++){
        const [x,y]=route(i/4);
        bloom(q,x,y,.29,5,i%2?rose:jade,p+i,f*clamp(7*u-i*1.58));
      }
      for(let i=0;i<11;i++)q.star(route(clamp(u-.017*i)),.161-.011*i,p+i,gold,f);
      bloom(q,4,.09,.83+r,7,jade,r,h);
      for(let j=0;j<15;j++)q.star(at(4,.09,.51+(j%4)*.13+r,j*2.4+r),.108,j,cream,h);
    }},
    {name:'双曲回旋',color:violet,contact:1170,end:1940,draw(q){
      const {load:l,fire:f,hit:h,p,u,r}=q;
      q.actor(-.22*l+.42*f,.32*l+.27*f,.23*l-.27*f,0,-.79*f);
      for(let i=-3;i<=3;i++)q.line([[.096*i,-.39],[.133*i+.11*sin(32*p+i),.27],[.22*i,.82]],i%2?gold:violet,.033,l);
      for(const s of [-1,1]){
        const hyperbola=t=>[4*t,.89*s*(Math.sqrt(.059+(2*t-1)**2)-1.03)];
        q.line(curve(36,t=>hyperbola(t*u)),s>0?gold:violet,.066,f);
        q.star(hyperbola(u),.277,p,s>0?gold:violet,f);
      }
      q.line(curve(60,t=>[4+(.97+r)*sin(t*tau),.51*sin(t*tau*2)]),violet,.086,h);
      for(const s of [-1,1])q.star([4+s*(.97+r),0],.31,p,gold,h);
    }},
    {name:'红移星旋',color:coral,contact:1260,end:2080,draw(q){
      const {load:l,fire:f,hit:h,p,u,r}=q,x=.42+3.58*u,y=.49*sin(PI*u);
      q.actor(-.29*l+.22*f,.16*l+.44*f,.17*l-.16*f,-.19*f);
      q.glow([.27,-.08],.67,coral,l);
      for(let i=0;i<3;i++){
        const c=[violet,rose,coral][i];
        q.ring([.27,-.08],.68,.224,i*1.06+p,c,.041,l);
        q.ring([x,y],.41+i*.23,.16+.073*i,.19+.21*i,c,.077,f,p*11+i*2,4.87);
        q.line(curve(28,t=>at(4,0,(.33+1.01*t)*(1-.68*r),i*2.094+7*t+6*r)),c,.063,h);
      }
      q.poly(curve(16,t=>at(x,y,.297,t*tau)).slice(0,16),0x201039,f);
      q.star([4,0],.87,p,coral,h);
    }},
    {name:'落步惊雷',color:gold,contact:972,end:1650,draw(q){
      const {load:l,fire:f,hit:h,p,u,r}=q,x=3.87*u;
      q.actor(-.23*l+2.99*u*f,.49*l+.94*f*sin(PI*u),.25*l-.24*f,.31*f);
      for(let i=-3;i<=3;i++)q.shard([0,.23],at(0,.23,1.07,PI*.5+.31*i),.048,gold,l);
      for(let i=0;i<5;i++){
        const y=-.44+.16*(i%2),v=.54+i*.74;
        for(let j=-1;j<=1;j++)q.shard([v-.23,y],[v+.17,y+j*.21],.036,aqua,f*clamp((x-v)*3));
      }
      for(const s of [-1,1]){
        const y=.97+.21*sin(31*p);
        q.line([[x+.26*s,1.54],[x+.041*s,y],[x+.36*s,.72],[x,-.56]],gold,.069,f);
        q.line([[4,-.59],[4+.37*s,-.36],[4+.49*s,-.59],[4+s*(1.1+r),-.41]],aqua,.074,h);
      }
      q.star([4,-.34],.86,0,cream,h);
    }},
    {name:'双盘裁量',color:gold,contact:1210,end:2040,draw(q){
      const {load:l,fire:f,hit:h,u,r}=q,x=4*u;
      q.actor(-.16*l+.48*f,.41*l+.27*f,.21*l-.12*f);
      q.line([[-.81,.72],[.81,.27]],gold,.076,l);
      for(const s of [-1,1]){
        q.ring([s*.67,.16-.18*s],.23,.074,0,gold,.059,l);
        const v=x+s*(.41+.39*sin(PI*u)),y=.17+s*.38*sin(tau*u)-.34*h;
        q.line([[x,.98],[v,.98],[v-.28,y],[v+.28,y],[v,.98]],gold,.039,f);
        q.ring([v,y],.32,.111,0,cream,.071,f);
        q.star([v,y+.12],.186,0,s>0?coral:frost,f);
        q.shard([4+s*(1.21+r),.03],[4,0],.22,gold,h);
      }
      q.line([[4,.98],[4,-.61]],gold,.08,h);
      q.star([4,.14],.66,.77,cream,h);
    }},
    {name:'满袋独家',color:coral,contact:1070,end:1870,draw(q){
      const {load:l,fire:f,hit:h,u,p,r}=q;
      q.actor(-.29*l+.41*f,.19*l+.27*f,-.29*l+.36*f,-.31*f);
      q.shard([.16,.17],[.89,.31],.128,frost,l);
      q.star([.57,.23],.19,p,coral,l);
      const paper=(x,y,a,o)=>{
        tile(q,x,y,.29,.22,a,frost,o);
        for(let i=-1;i<=1;i++){
          const d=i*.097;
          tile(q,x-d*sin(a),y+d*cos(a),.229,i===1?.038:.017,a,i===1?coral:0x32619e,o);
        }
      };
      for(let i=0;i<4;i++){
        const t=clamp((u-i*.091)/(1-i*.091));
        paper(.53+3.47*t,.19*(1-t)+(.37+i*.24)*sin(PI*t),tau*t+i*.67,f);
      }
      for(let j=0;j<7;j++)paper(...at(4,0,.62+.86*r,j*tau/7),j+r*3,h);
      q.star([4,.17],.74,0,gold,h);
    }},
    {name:'流觞长歌',color:jade,contact:1280,end:2110,draw(q){
      const {load:l,fire:f,hit:h,u,p,r}=q;
      q.actor(-.13*l+.49*f,.33*l+.39*f,.32*l-.43*f,0,.69*f);
      q.shard([-.53,.93],[.51,.16],.084,cream,l);
      q.ring([.48,.17],.28,.17,0,jade,.049,l);
      const stream=t=>[4*t,.37*sin(PI*4*t)+.06];
      for(let i=-1;i<=1;i++)q.line(curve(52,t=>{
        const [x,y]=stream(t*u);
        return [x,y+i*(.093+.13*sin(t*7+p*4))];
      }),i===0?jade:frost,i===0?.129:.039,f);
      const [x,y]=stream(u);
      q.poly([[x-.28,y+.12],[x+.28,y+.12],[x+.118,y-.08],[x-.118,y-.08]],gold,f);
      q.ring([x,y+.12],.28,.073,0,cream,.036,f);
      for(let j=0;j<9;j++)quill(q,4,0,.66+.43*r+.24*sin(j*5),j*tau/9+r,j%2?jade:gold,h);
      tile(q,4,.03,.24,.24,.14,coral,h);
      q.star([4,.03],.218,.14,cream,h);
    }}
  ];
})();
