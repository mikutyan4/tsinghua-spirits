'use strict';
;(()=>{
  const {sin,cos,PI,max,min,sqrt}=Math,tau=PI*2;
  const gold=0xffbc32,ivory=0xfff4be,ice=0xb6ffff,sky=0x36b9ff,lime=0xc3ff48,jade=0x32ef98;
  const pink=0xff68bb,red=0xff4b2b,violet=0xa16bff,ink=0x38234a,white=0xffffff;
  const both=fn=>{fn(-1);fn(1)};
  const polar=(x,y,r,t)=>[x+r*cos(t),y+r*sin(t)];
  const path=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
  const clamp=t=>max(0,min(1,t));
  const box=(x,y,w,h)=>[[x-w,y-h],[x+w,y-h],[x+w,y+h],[x-w,y+h]];
  function leaf(q,x,y,a,d,c,alpha){
    const tip=polar(x,y,d,a);
    q.poly([[x,y],polar(x,y,d*.61,a+.51),tip,polar(x,y,d*.55,a-.41)],c,alpha);
    q.line([[x,y],tip],ivory,.017,alpha);
  }
  function hex(q,pt,d,a,c,alpha){
    const vertices=path(6,t=>polar(...pt,d,a+tau*t));
    q.line(vertices,c,.041,alpha);
    q.poly(vertices.slice(0,6),c,.29*alpha);
  }
  (globalThis.SpiritCasts??={})[4]=[
    {name:'闭环双斩',color:0x4cfaad,contact:890,end:1520,draw(q){
      const {actor,line,shard,ring,star,load,fire,hit,follow,u,p,r}=q;
      const x=3.01*fire*u;
      actor(x-.28*load,.39*sin(PI*u)*fire,.26*load-.33*fire,.16*fire,.42*sin(tau*u)*fire);
      both(s=>{
        ring([.14,.19*s],.63,.55,s*.58,jade,.067,load,s*1.84,2.59);
        const v=clamp(1.39*u-(s>0?.36:0));
        const arc=path(26,t=>[x+.14+1.46*t*v,.88*s*cos(t*v*PI)]);
        line(arc,jade,.13,fire);line(arc,white,.029,fire);
        shard(arc[19],arc[26],.127,lime,fire);
        shard([4,0],[4+s*.89,.91],.105,ivory,hit);
        shard([4,0],[4-s*.89,-.91],.105,ivory,hit);
        ring([4,0],.69+.68*r,.65+.65*r,s*.85,lime,.052,hit+.62*follow,s*PI/2,2.77);
      });
      star([4,0],.44,p*PI,white,hit);
    }},
    {name:'四翼急停',color:0x30d8ff,contact:810,end:1440,draw(q){
      const {actor,poly,shard,ring,line,star,load,fire,hit,follow,p,u,r}=q;
      const x=3.13*fire*(1-(1-u)**3),y=.55*fire*sin(PI*sqrt(u));
      actor(x-.31*load,y+.22*load,-.26*fire+.34*hit,.22*load,.46*hit);
      for(let j=0;j<4;j++){
        const t=(j+.49)*PI*.5+.16*sin(p*16),b=polar(x,y,.86,t);
        shard([x,y],b,.109,ice,load+.48*fire);
        poly([b,[b[0]-1.1*fire,b[1]],[x,y]],sky,.29*fire);
        line([b,[b[0]-.97*fire,b[1]-.16*sin(t)]],ice,.032,fire);
        ring([x+.38-.31*j,y],.16,.43+j*.071,.14,sky,.043,fire);
      }
      for(let i=-2;i<=2;i++)shard([3.21,i*.18],[4.81+.28*r,i*.34],.071,ice,hit+.4*follow);
      star([4,0],.66,.48,white,hit);
    }},
    {name:'寸步穷追',color:0xd681ff,contact:1250,end:1910,draw(q){
      const {actor,line,ring,star,glow,load,fire,hit,follow,p,u,r}=q;
      const steps=4*u,hop=sin(PI*steps)**2;
      const x=3.11*fire*(u-.029*sin(tau*steps));
      actor(x-.19*load,.44*hop*fire,-.21*load+.17*sin(tau*steps)*fire,.19*hop*fire);
      ring([0,.19],.62,.69,0,violet,.071,load,0,PI);
      for(let i=0;i<4;i++){
        const part=clamp(steps-i),c=i%2?violet:gold;
        const arch=path(15,v=>[i+.99*part*v,-.53+.64*sin(PI*v*part)]);
        line(arch,c,.077,part*fire);
        line([[i,-.51],[i,-.68],[i+.99,-.68]],ivory,.033,part*fire);
        for(let j=0;j<4;j++)line([[i+j*.25,-.68],[i+j*.25,-.52+.058*(j%2)]],gold,.023,part*fire);
        star(arch[15],.11,PI*p,c,part*fire);
      }
      ring([4,-.45],.11+.81*r,.28+.63*r,0,violet,.094,hit+.41*follow,0,PI);
      glow([4,0],.79,violet,hit);star([4,0],.51,PI*r,gold,hit);
    }},
    {name:'全网搜捕',color:0x89daff,contact:1180,end:2050,draw(q){
      const {actor,ring,line,star,glow,load,fire,hit,follow,p,u,r}=q;
      actor(-.19*load+.42*fire,.24*load,-.18*load+.17*fire,.26*fire);
      const x=.26+3.74*u,h=.26+.57*u-.32*hit+.34*r,a=-.74*p;
      for(let j=0;j<8;j++){
        const t=a+j*PI/4,tip=polar(x,0,h,t);
        line([[.31,.09],tip],ice,.027,fire);
        star(polar(0,0,.71,t),.088,t,pink,load);
        for(let k=1;k<=4;k++){
          const d=h*k/4;
          line([polar(x,0,d,t),polar(x,0,d*.759,t+PI/8),polar(x,0,d,t+PI/4)],k%2?ice:sky,.026,fire+.63*follow);
        }
        star(tip,.12,p,white,hit+.31*follow);
      }
      ring([4,0],.29,.29,0,pink,.068,hit);
      glow([4,0],.54,sky,hit);
    }},
    {name:'蜜罐分红',color:0xffca3c,contact:1170,end:1940,draw(q){
      const {actor,line,star,glow,load,fire,hit,follow,p,u,r}=q;
      actor(-.13*load+.31*fire,.28*load+.19*fire,.19*load-.34*fire,-.21*fire);
      hex(q,[.39,-.26],.39,p,gold,load);
      for(let j=0;j<7;j++){
        const t=j*PI/3,a=j===6?0:.47,v=clamp(u*1.34-j*.05);
        const center=f=>[.41+3.59*f+a*cos(t)*f,-.24*(1-f)+(.83+.22*sin(t))*sin(PI*f)+a*sin(t)*f];
        const pt=center(v);
        line(path(9,w=>center(max(0,v-.126*w))),j%2?gold:ivory,.062,fire);
        hex(q,pt,.134+.116*v,PI/6+(1-v)*4,j%2?gold:ivory,fire);
        star(pt,.128,t,white,hit);
        const bonus=polar(4-3.77*r,.72*sin(PI*r),.29,t+r);
        star(bonus,.096,p+r,gold,follow);
      }
      glow([0,0],.87,gold,follow);glow([4,0],.95,gold,hit);
    }},
    {name:'蝶翼拓彩',color:0xff72cf,contact:1150,end:1970,draw(q){
      const {actor,line,poly,star,glow,load,fire,hit,follow,p,u,r}=q;
      actor(.76*fire,.31*load+.23*fire,.31*load-.17*fire,0,-.59*load);
      const x=4*u,y=.36*sin(PI*u),w=.49+.39*cos(tau*2*u)**2+.35*r;
      both(s=>{
        const fore=[[x,y],[x+.44*w*s,y+.53],[x+1.08*w*s,y+.79],[x+.75*w*s,y+.14]];
        const hind=[[x,y],[x+.76*w*s,y-.03],[x+.79*w*s,y-.49],[x+.31*w*s,y-.69]];
        for(const [wing,c] of [[fore,pink],[hind,sky]]){
          poly(wing,c,.71*(load+fire)+.31*follow);line([...wing,wing[0]],ivory,.034,load+fire+.47*follow);
        }
        for(let j=0;j<6;j++){
          const a=j*.31-.71;
          star([x+s*w*(.58+.17*cos(j)),y+.103*j-.16],.071,a,white,fire);
          star(polar(4,0,.39+r,a+(s<0?PI:0)),.144,p+r,j%2?pink:ice,hit+.59*follow);
        }
        line(path(28,t=>[x*t,.46*s*sin(PI*t)*sin(11*t+u*7)]),s>0?pink:sky,.054,fire);
      });
      glow([4,0],.68,violet,hit);
    }},
    {name:'叠波长吟',color:0x6ffff2,contact:1020,end:1730,draw(q){
      const {actor,ring,line,glow,load,fire,hit,follow,p,u,r}=q;
      actor(.21*fire-.21*load,.07*fire,.11*load-.09*fire,0,.136*fire*sin(tau*3*p));
      both(s=>{
        ring([.19,s*.32],.21+.14*load,.29,.17*s,gold,.051,load);
        line(path(72,t=>[.31+3.69*u*t,s*(.28*sin(32*t+19*p)+.093*sin(54*t-21*p))]),ice,.054,fire);
        for(let j=0;j<5;j++){
          const v=clamp(1.4*u-.1*j);
          ring([.28+3.72*v,s*.12],.18+.13*v,.32+.35*v,s*.31,j%2?gold:jade,.043,fire,-1.62,3.24);
        }
      });
      for(let i=-5;i<=5;i++){
        const h=.27+.31*(1+sin(1.8*i+14*r));
        line([[4+.14*i,-h],[4+.14*i,h]],i%2?ice:jade,.051,hit+.56*follow);
      }
      glow([4,0],.77,jade,hit);
    }},
    {name:'双钳将军',color:0xb282ff,contact:1090,end:1820,draw(q){
      const {actor,line,poly,ring,star,load,fire,hit,follow,u,p,r}=q;
      actor(.69*fire,.27*load,-.36*load+.22*fire,.22*fire,-.31*load);
      both(s=>{
        const a=s*PI/2+PI*u,c=s>0?white:ink;
        const pt=t=>[4*t,.78*s*sin(PI*t)+.32*s*(1-t)];
        line(path(24,t=>pt(u*t)),s>0?ice:violet,.084,fire);
        const [x,y]=pt(u);
        poly(path(13,t=>polar(x,y,.19,t*tau)),c,load+fire);
        ring([x,y],.19,.19,0,gold,.037,load+fire);
        ring([4,0],.34+.79*(1-u)+.53*r,.67,a,s>0?ice:violet,.115,fire+.51*follow,-1.34,2.68);
        star(polar(4,0,.49+r,a),.19,p,ivory,hit+.61*follow);
      });
      line([[3.37,0],[4.63,0]],gold,.088,hit);
      line([[4,-.61],[4,.61]],gold,.088,hit);
    }},
    {name:'咬合破甲',color:0xff7739,contact:940,end:1570,draw(q){
      const {actor,line,shard,ring,glow,load,fire,hit,follow,p,u,r}=q;
      const x=2.85*fire*u,y=.22*fire*sin(PI*u);
      actor(x-.33*load,y,-.28*load+.19*fire,.17*load);
      both(s=>{
        const gape=.68-.61*u**4+.18*r;
        const jaw=path(16,t=>[x+.13+1.46*t,y+s*(.16+.43*sin(PI*t)+gape*t)]);
        line(jaw,red,.159,load+fire);line(jaw,gold,.042,load+fire);
        for(let j=6;j<16;j+=3){
          const [a,b]=jaw[j];
          shard([a,b],[a+.14,b-.23*s],.077,ivory,load+fire);
        }
      });
      ring([4,0],.51,.63,0,ice,.054,fire*(1-hit));
      for(let i=0;i<9;i++){
        const a=i*tau/9;
        shard(polar(4,0,.21+.56*r,a),polar(4,0,.69+.51*r,a+.16),.093,i%2?ice:red,hit+.55*follow);
      }
      glow([4,0],.89,gold,hit);
    }},
    {name:'起梁镇岳',color:0xee9632,contact:1230,end:2090,draw(q){
      const {actor,poly,line,shard,ring,load,fire,hit,follow,u,p,r}=q;
      actor(.47*fire-.19*load,.31*fire,.17*load-.32*fire,.19*fire);
      const x=4*clamp(u*1.26),y=.69+.36*sin(PI*u)-1.04*u**7;
      const pt=(v,h)=>[x+v,y+h+.25*v*sin(tau*u)];
      const beam=[pt(-.94,-.17),pt(.94,-.17),pt(.94,.17),pt(-.94,.17)];
      poly(beam,0xc45921,load+fire);line([...beam,beam[0]],gold,.059,load+fire);
      line(path(8,t=>pt(1.86*t-.93,cos(8*PI*t)*.16)),ivory,.045,load+fire);
      for(let i=0;i<6;i++){
        const x=3.23+.31*i;
        shard([x,-.58],[x+.191*sin(i*4),-.43+(.67+.19*cos(i*2))*sin(PI*r)],.15,i%2?gold:0xc66a48,hit+.65*follow);
      }
      ring([4,-.47],.66+r,.13+.14*r,0,ivory,.075,hit+.46*follow);
    }},
    {name:'六点回澜',color:0x56deff,contact:1100,end:1840,draw(q){
      const {actor,ring,line,star,load,fire,hit,follow,u,p,r}=q;
      const x=2.49*fire*u;
      actor(x-.28*load,.19*fire*sin(PI*u*3),.18*sin(tau*u)*fire,0,.24*load);
      for(let j=0;j<6;j++){
        const t=j*tau/6,a=clamp(1.39*u-.077*j);
        const pt=v=>[.74*cos(t)*(1-v)+4*v+.39*v*cos(t),-.59+.19*sin(t)+(.73+.31*cos(t))*sin(PI*v)];
        const [cx,cy]=pt(a),w=.19+.16*a+.46*r;
        ring([cx,cy],w,.41*w,0,j%2?ice:sky,.046,load+fire+.49*follow);
        line(path(16,k=>pt(a*k)),j%2?sky:ice,.032,fire);
        line([[cx,cy],[cx+.139*cos(t),cy+hit*(.76+.38*sin(t))]],ice,.085,hit);
        star(polar(4,0,.58+r,t+r),.11,p,white,hit+.51*follow);
      }
    }},
    {name:'叠石成城',color:0xe5ae65,contact:1290,end:2180,draw(q){
      const {actor,line,poly,ring,shard,load,fire,hit,follow,u,r}=q;
      actor(.16*fire,.13*load,.18*load-.17*fire,0,.4*load);
      ring([0,.27],.62,.24,0,ivory,.048,load);
      for(let i=0;i<15;i++){
        const j=i%5,k=Math.floor(i/5),t=clamp(1.76*u-.051*i);
        const x=(j*.38+3.23+.13*(k%2))*t,y=.56*(1-t)+.69*sin(PI*t)+(.31*k-.53)*t;
        const block=box(x,y,.181,.144);
        poly(block,i%2?0xbd7956:0xe9b774,.77*fire);
        line([...block,block[0]],ivory,.028,fire);
      }
      for(let i=0;i<3;i++){
        const x=3.29+.73*i;
        poly([[x-.31,.29],[x,.79+r*.14],[x+.31,.29]],jade,hit+.63*follow);
        shard([x,.78],[x,1.13+r*.28],.081,gold,hit+.62*follow);
      }
      ring([4,-.69],.71+r,.16+.18*r,0,gold,.061,hit+.46*follow);
    }},
    {name:'万叶隐踪',color:0x9cef46,contact:1050,end:1820,draw(q){
      const {actor,line,ring,glow,load,fire,hit,follow,u,p,r}=q;
      actor(1.12*fire,.18*fire,.22*load-.19*fire,-.19*load,-.87*fire);
      for(let i=0;i<16;i++){
        const t=i*tau/16+tau*p,v=clamp(u*1.34-(i%6)*.06);
        const d=.62-.38*v+.67*r,x=4*v+d*cos(t),y=.34*sin(PI*v)+d*sin(t);
        leaf(q,x,y,t+PI/2+.35*sin(p*16+i),.29+.06*(i%3),i%2?lime:jade,load+fire+.54*follow);
      }
      both(s=>line(path(28,t=>[4*t*u,.54*s*sin(PI*t)*sin(11*t+u*4)]),lime,.037,fire));
      ring([4,0],.72+.34*r,.31+r*.29,-.71,jade,.079,hit+.46*follow);
      glow([4,0],.79,lime,hit);
    }},
    {name:'变色尾焰',color:0xd54dfa,contact:990,end:1750,draw(q){
      const {actor,line,shard,ring,glow,star,load,fire,hit,follow,u,p,r}=q;
      actor(.92*fire-.27*load,.26*fire,.38*load-.41*fire,.21*fire);
      const tail=t=>[.14+t*3.86,.58*(1-t)+.72*sin(PI*t)];
      ring(tail(0),.29,.29,p*PI,violet,.049,load);
      const colors=[violet,pink,red,gold,ivory];
      for(let i=0;i<5;i++){
        const trail=path(13,v=>tail(u*(i+v)/5));
        line(trail,colors[i],.067+.03*i,fire);
        const a=i*tau/5+r;
        shard([4,0],polar(4,0,.67+.47*r,a),.15,colors[i],hit+.56*follow);
        star(polar(4,0,.71+.52*r,a),.136,a,ivory,hit+.43*follow);
      }
      glow(tail(u),.54,colors[Math.floor(u*4)],load+fire);
      shard(tail(max(0,u-.21)),tail(u),.143,ivory,fire);
      ring([4,0],.39+.86*r,.51+.56*r,0,gold,.073,hit);
    }},
    {name:'破茧流光',color:0x8affcb,contact:1200,end:2070,draw(q){
      const {actor,line,ring,star,shard,glow,load,fire,hit,follow,p,u,r}=q;
      actor(.34*fire,.36*fire+.17*load,.16*load-.22*fire,0,-.47*load);
      for(let i=-3;i<=3;i++)ring([0,.03],.46,.71,i*.29,ivory,.031,load);
      both(s=>{
        for(let j=0;j<3;j++){
          const silk=path(27,t=>[4*t*u,s*(.57+.13*j)*sin(PI*t*u)*cos(t*u*5+j*.34)]);
          line(silk,j===1?jade:ivory,j===1?.109:.036,fire);
          star(silk[27],.165,p*6,white,fire);
          const a=s*(j*.69+.27);
          shard([4,0],polar(4,0,.82+r*.37,a),.146,j%2?ivory:jade,hit+.59*follow);
        }
        ring([4+.19*s,0],.38+.19*r,.73+.22*r,s*.44,ivory,.066,hit+.61*follow);
      });
      glow([4,0],1.03,jade,hit);
    }},
    {name:'七点连星',color:0xff5249,contact:1190,end:2050,draw(q){
      const {actor,line,ring,glow,star,load,fire,hit,follow,u,p,r}=q;
      actor(.43*fire,.26*fire,.21*load-.33*fire,0,-.33*fire);
      const chain=[];
      for(let i=0;i<7;i++){
        const a=i*3*tau/7+p*PI,t=clamp(1.46*u-i*.074);
        const x=4*t+(.54+.17*t+.41*r)*cos(a),y=.67*sin(a)+.32*sin(PI*t);
        const pt=[x,y];
        chain.push(pt);star(pt,.171,p*4+i,i%2?gold:ivory,load+fire+.51*follow);
        ring(pt,.14,.14,a,red,.032,load+fire);
        glow(pt,.32,red,fire);
        line([pt,[4,0]],gold,.042,hit);
      }
      line([...chain,chain[0]],ivory,.034,fire+.61*follow);
      star([4,0],.59,r*PI,white,hit);
    }},
    {name:'抛物线飞跃',color:0xccf747,contact:1030,end:1660,draw(q){
      const {actor,line,shard,ring,star,load,fire,hit,follow,u,r}=q;
      const flight=t=>[3.19*t,.93*4*t*(1-t)];
      const [x,y]=flight(u);
      actor(x*fire-.29*load,y*fire-.071*load,-.29*load+(.49-1.1*u)*fire,-.21*fire);
      both(s=>line([[-.63,-.64],[.11,-.64],[.43,s*.37]],gold,.054,load));
      for(let i=0;i<13;i++){
        const d=i/13;
        line([flight(d),flight(d+.043)],ivory,.026,.74*load+.51*fire);
      }
      line(path(23,v=>flight(v*u)),lime,.081,fire);
      for(let i=-3;i<=3;i++){
        const a=PI/2+.44*i;
        shard([4,-.51],polar(4,-.51,.88+.34*r,a),.084,i%2?lime:gold,hit+.54*follow);
      }
      ring([4,-.62],.61+.86*r,.183+.13*r,0,ivory,.073,hit+.47*follow);
      star([4,0],.49,.64,white,hit);
    }},
    {name:'百足奔雷',color:0xffbf24,contact:890,end:1470,draw(q){
      const {actor,line,shard,star,ring,load,fire,hit,follow,u,p,r}=q;
      actor(2.32*u*fire-.24*load,.12*fire,.27*load-.32*fire,0,.27*sin(19*p)*fire);
      const spine=t=>[.19+3.81*t,.34*sin(t*13-9*p)*sin(PI*t)];
      for(let j=0;j<12;j++){
        const t=clamp(u-j*.052),[x,y]=spine(t);
        both(s=>{
          const k=.16*sin(p*23+j),end=[x-.19+k,y+s*.46];
          line([[x,y],[x-.17,y+s*.27],[x+.071,y+s*.21],end],j%2?gold:sky,.041,fire);
          shard(end,[end[0]-.16,end[1]+s*.115],.038,ivory,fire);
        });
        star([.14*cos(j),.61-j*.101],.087,j,gold,load);
      }
      line(path(28,v=>spine(u*v)),ivory,.058,fire);
      for(let i=0;i<6;i++){
        const a=tau*i/6;
        line([[4,0],polar(4,0,.51,a),polar(4,0,.38,a+.43),polar(4,0,.83+r*.47,a+.27)],i%2?gold:sky,.085,hit+.43*follow);
      }
      ring([4,0],.44+r,.44+r,0,ice,.043,hit);
    }},
    {name:'立盾封印',color:0xe94583,contact:1140,end:1920,draw(q){
      const {actor,poly,line,shard,ring,star,load,fire,hit,follow,u,p,r}=q;
      actor(.41*fire-.17*load,.09*fire,.17*load-.09*fire,.19*fire);
      const x=.41+3.59*u;
      const shield=[[x,-.82],[x-.57,-.18],[x-.71,.47],[x,.74],[x+.71,.47],[x+.57,-.18]];
      poly(shield,ink,.51*(load+fire));line([...shield,shield[0]],gold,.072,load+fire);
      shard([x,-.46],[x,.46],.31,0xea3380,load+fire);
      both(s=>{
        line([[x,.21*s],[x+.31*s,-.13*s],[x+.56*s,.17*s]],ivory,.058,fire);
        line([[4+s*.69,-.63],[4+s*.69,.63],[4,.63]],gold,.064,hit+.46*follow);
      });
      for(let i=0;i<4;i++)ring([4,0],.81-.39*r,.81-.39*r,p+i*PI/2,gold,.069,hit+.68*follow,0,1.36);
      star([4,0],.42,.74,ivory,hit);
    }},
    {name:'焦点追击',color:0x37ceff,contact:1070,end:1770,draw(q){
      const {actor,ring,line,poly,glow,star,load,fire,hit,follow,u,p,r}=q;
      actor(-.21*load+.24*fire,.09*load,.16*load-.13*fire,0,.24*sin(PI*p));
      const x=.53+3.47*u,b=.81-.65*u+.63*r;
      for(let i=0;i<6;i++){
        const a=i*PI/3+p*PI;
        const blade=[polar(x,0,b,a),polar(x,0,b,a+PI/3),polar(x,0,b*.49,a+1.67)];
        poly(blade,i%2?sky:ink,.79*(load+fire));line(blade,ice,.033,load+fire);
      }
      ring([x,0],b,b,0,gold,.044,load+fire);
      both(s=>line([[.53,s*.11],[x,s*b*.48],[4,0]],ice,.036,fire));
      for(let i=0;i<8;i++){
        const a=tau*i/8+.19;
        line([polar(4,0,.24+.49*r,a),polar(4,0,.74+.56*r,a)],ice,.064,hit+.37*follow);
      }
      glow([4,0],1.09,white,hit);star([4,0],.73,.17,ivory,hit);
    }},
    {name:'银毫疾书',color:0xa3b9ff,contact:1110,end:1980,draw(q){
      const {actor,line,shard,star,ring,load,fire,hit,follow,u,p,r}=q;
      actor(.76*fire,.16*load+.29*fire,.43*load-.36*fire,.29*fire,-.39*load-.32*fire);
      for(let j=-1;j<=1;j++){
        shard([0,-.13],[.34*j,.68-.17*Math.abs(j)],.078,ice,load);
        const stroke=path(45,t=>{
          const v=t*u;
          return [.54+3.46*v+.17*sin(21*v)*sin(PI*v),.59*sin(9*v+j*.81)*sin(PI*v)+.11*j,v<.17?-1.5:1.65];
        });
        line(stroke,ink,.108,fire);line(stroke,j?ice:white,.039,fire);
        star(stroke[45],.16,p*PI,ivory,fire);
        const a=j*.47-.75;
        shard(polar(4,0,.74+.73*r,a+PI),polar(4,0,.89+r*.34,a),.111,ice,hit+.57*follow);
      }
      for(let j=0;j<7;j++){
        const a=j*tau/7;
        ring(polar(4,0,.42+.67*r,a),.043,.066,a,ink,.042,hit+.48*follow);
      }
    }}
  ];
})();
