// 机关奇兽。刻度、铰链和传动轨迹与本体的机械动作同步。
;(()=>{
  const {PI,sin,cos}=Math,tau=PI*2;
  const red=0xff3943,yellow=0xffe663,orange=0xff8821,brass=0xeaa448,white=0xfffbef,
    cyan=0x67faff,blue=0x2d8cff,violet=0xa776ff,pink=0xff54af,lime=0xb3ff56,mint=0x36ffc2,iron=0x2d3378;
  const steps=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i));
  const offset=([x,y],a,d)=>[x+cos(a)*d,y+sin(a)*d];
  const clamp=t=>Math.min(1,Math.max(0,t));
  function ticks(q,o,n,a,r,d,c,t){
    for(let j=0;j<n;j++){
      const f=a+j*tau/n;
      q.shard(offset(o,f,r),offset(o,f,r+d),.037,c,t);
    }
  }
  function gear(q,o,r,a,c,t){
    q.ring(o,r,r,0,c,.088,t);
    ticks(q,o,10,a,r-.04,.147,c,t);
    for(let i=0;i<4;i++)q.line([o,offset(o,a+i*PI*.5,r)],white,.031,t);
    q.star(o,.127,a,yellow,t);
  }
  function frame(q,o,w,d,c,a){
    for(const x of [-1,1])for(const y of [-1,1]){
      const pt=(j,k)=>[o[0]+x*j*w,o[1]+y*k*d];
      q.line([pt(.49,1),pt(1,1),pt(1,.37)],c,.06,a);
    }
  }
  (globalThis.SpiritCasts??={})[6]=[
    {name:'极限回正',color:red,contact:910,end:1510,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,u,p,r,line,ring,shard}=q;
      actor(-.32*l+2.92*f*u,.21*sin(PI*u)*f,.41*l-.57*f*sin(PI*u),.28*f);
      const road=t=>[.05+3.95*t,-.57+.47*t+.34*sin(t*2*PI)*sin(t*PI)];
      const o=road(u);
      for(const s of [-1,1]){
        line(steps(23,w=>{const [x,y]=road(w*u);return [x,y+.13*s]}),s>0?red:orange,.078,f);
        shard([4,0],[4+s*(.51+.55*r),.65*s],.093,yellow,h+v);
      }
      ring(o,.46,.46,0,red,.108,l+f);
      ticks(q,o,9,-p*11,.18,.32,white,l+f);
      q.star(o,.47,.76,yellow,h);
    }},
    {name:'音障贯穿',color:blue,contact:810,end:1480,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,p,u,r,line,ring,shard}=q;
      actor(-.41*l+3.21*f*u,.52*l+.28*f*(1-u),.34*l-.13*f,-.31*l+.18*f,1.31*f);
      const x=.5+3.5*u,y=.53*(1-u);
      for(const s of [-1,1]){
        line([[x-1.05,y+s*.49],[x,y],[x-.66,y+s*.49]],cyan,.068,l+f);
        line([[-.31,.38+s*.16],[x,y+s*.11]],blue,.062,f*.86);
        shard([x-1.04,y+s*.44],[x+.42,y],.089,white,f);
      }
      for(let j=0;j<4;j++){
        const t=clamp(3*u-.6*j);
        ring([.67+j*.93,.42-j*.12],.09+.26*t,.18+.74*t,.1,cyan,.043,t*f);
      }
      ring([4,0],.22+.52*r,.69+.46*r,p*.13,white,.092,h+v*.67);
    }},
    {name:'逆时归谬',color:brass,contact:1200,end:2070,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,p,u,r,ring,line,star}=q;
      actor(-.19*l+.22*f,.16*l+.32*f,-.15*l+.21*f,-.14*f);
      const o=[.11+3.89*u,.29*sin(PI*u)],a=2*tau*p*p;
      ring(o,.67,.67,a,brass,.072,l+f);
      ticks(q,o,12,a*.5,.47,.16,white,l+f);
      line([offset(o,a,.55),o,offset(o,a*.25+PI/2,.32)],yellow,.056,l+f);
      star(o,.139,-a,white,l+f);
      for(let i=0;i<3;i++){
        const center=offset([4,0],i*tau/3+r,.41+.59*r);
        gear(q,center,.219,-a-5*r,i?brass:cyan,h+v*.72);
      }
    }},
    {name:'八线程突袭',color:violet,contact:1000,end:1740,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,u,r,p,line,shard}=q;
      actor(-.19*l+1.46*f*u,-.05*l+.14*f*Math.abs(sin(p*24)),.14*l-.27*f,.28*f,-.47*f);
      const vertices=[];
      for(let i=0;i<8;i++){
        const a=tau*i/8,d=.49+.44*r,b=(i-3.5)*.209;
        const tip=offset([4,0],a+p*1.57,d);
        vertices.push(tip);
        const x=.09+u*(tip[0]-.09);
        const y=b*(1-u)+tip[1]*u;
        const wire=[[.06,b*.22],[.49,b],[x*.7,b],[x*.87,y],[x,y]];
        line(wire,i%2?mint:violet,.037,l+f);
        shard([x-.21,y],[x+.12,y],.07,lime,l+f);
        line([tip,[4,0]],mint,.039,h+v*.68);
      }
      line([...vertices,vertices[0]],violet,.074,h+v);
    }},
    {name:'满盘进位',color:orange,contact:1140,end:1940,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,u,p,r,line,shard,ring}=q;
      actor(-.14*l+.43*f,-.06*l+.34*f*sin(PI*u),.2*l-.24*f);
      const x=.24+3.76*u;
      for(const s of [-1,1])line([[x-.67,s*.66],[x+.67,s*.66]],brass,.087,l+f);
      for(let j=-2;j<=2;j++){
        const b=x+j*.267,y=.32*sin(13*p-j*.86)*(1-u)+.31*(j%2?-u:u);
        line([[b,-.64],[b,.64]],yellow,.029,l+f);
        for(let i=-1;i<=1;i++)shard([b-.133,y+i*.15],[b+.133,y+i*.15],.097,i?orange:mint,l+f);
        const coin=[4+j*(.22+.26*r),.12+.83*sin(PI*r)-.22*j*j];
        ring(coin,.146,.146,0,yellow,.064,h+v);
        q.star(coin,.08,r*3,white,h+v);
      }
    }},
    {name:'七色回旋舞',color:pink,contact:1150,end:1940,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,u,p,r,line,shard}=q;
      actor(-.12*l+.89*f,.19*l+.42*f*sin(PI*u),.19*l-.28*f,-.14*f,1.56*f);
      const colors=[red,orange,yellow,mint,cyan,blue,violet];
      colors.forEach((c,j)=>{
        const a=j*tau/7+p*5;
        const silk=t=>offset([.26+3.74*t,.16*sin(PI*t)],a+4*t,.47+.21*sin(PI*t));
        const tip=silk(u);
        line(steps(24,w=>silk(w*u)),c,.06,f*.86);
        shard(offset(tip,a+5.5,.38),tip,.115,c,l+f);
        const dir=a+2*r;
        shard(offset([4,0],dir,.21),offset([4,0],dir,.77+.44*r),.147,c,h+v*.81);
      });
      q.glow([4,0],.8,white,h);
    }},
    {name:'星链共振',color:cyan,contact:1250,end:2010,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,u,p,r,line,ring,star}=q;
      actor(-.16*l+.24*f,.28*l+.44*f,.29*l-.27*f,-.28*l+.21*f);
      ring([0,.46],.61,.24,p,mint,.053,l);
      let prev=[.07,.51];
      for(let i=0;i<6;i++){
        const t=clamp(7*u-i),o=[.68+.59*i,.87+.31*sin(i*2.18+.29)];
        const end=[prev[0]+(o[0]-prev[0])*t,prev[1]+(o[1]-prev[1])*t];
        line([prev,end],blue,.069,f);
        star(o,.16+.04*cos(p*20+i),p+i,cyan,t*f);
        if(i%2)line([o,[4,.91*(1-u)]],white,.077,clamp(4*u-3)*f);
        prev=o;
      }
      for(let i=0;i<3;i++)ring([4,0],.68+r,.21+.12*r,r+i*PI/3,cyan,.047,h+v*.7);
    }},
    {name:'交叉将军',color:violet,contact:940,end:1680,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,u,r,line,shard,ring}=q;
      actor(-.21*l+1.84*f*u,.23*f*sin(PI*u),.23*l-.31*f,.29*f,-.78*l+.63*f);
      for(const s of [-1,1]){
        const x=.26+3.74*u,y=.78*s*(1-u*u),c=s===1?white:iron;
        const hilt=[x-.47,y-.37*s];
        shard(hilt,[x+.67,y+.66*s],.174,c,l+f);
        line([hilt,[x+.67,y+.66*s]],s===1?pink:cyan,.038,l+f);
        line([[x-.67,y-.15*s],[x-.23,y-.59*s]],yellow,.063,l+f);
        shard([3.24-r*.14,-s*.88],[4.88+r*.21,s*.91],.124,s>0?pink:cyan,h+v*.68);
      }
      ring([4,0],.69+.43*r,.69+.43*r,0,brass,.046,h+v*.4);
    }},
    {name:'重载螺旋钻',color:orange,contact:1070,end:1810,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,u,p,r,line,shard}=q;
      actor(-.26*l+2.53*f*u,-.04*l+.064*f*sin(36*p),.09*l-.08*f,.13*f);
      const x=.72+3.28*u;
      for(const s of [-1,1]){
        line([[x-1.14,s*.44],[x+.13,0]],orange,.077,l+f);
        line(steps(38,t=>[x-1.08*t,s*t*.42*sin(t*17+p*24)]),s>0?yellow:white,.082,l+f);
        for(let i=0;i<4;i++){
          const a=(i*.61+.24)*s;
          shard(offset([4,0],a,.29+r*.46),offset([4,0],a,.62+r*.63),.122,i%2?orange:brass,h+v*.61);
        }
      }
      q.glow([x,0],.41,orange,f);
    }},
    {name:'千钧合龙',color:brass,contact:1220,end:2030,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,u,r,line,shard,poly}=q;
      actor(-.12*l+.66*f,.16*l-.061*f,-.14*l-.23*f,.43*f);
      for(const s of [-1,1]){
        const y=s*(.23+.52*(1-u)+.31*r),x=.34+3.66*u;
        for(const b of [-1,1])line([[.13,y+.12*b],[x,y+.12*b]],orange,.064,l+f);
        line(steps(11,(t,i)=>[.13+(x-.13)*t,y+(i%2?.13:-.13)]),yellow,.038,f);
        poly([[x-.22,y-.21],[x+.22,y-.21],[x+.22,y+.21],[x-.22,y+.21]],brass,l+f);
        for(let j=-1;j<=1;j++)shard([x+j*.13-.058,y-.158],[x+j*.13+.058,y+.158],.045,iron,l+f);
        line([[4,0],[4+.58*s,.16],[4+s*(.94+.21*r),-.13]],white,.082,h+.47*v);
      }
      q.star([4,0],.53,.76,yellow,h);
    }},
    {name:'双轮卷潮',color:blue,contact:1140,end:1920,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,u,p,r,line,ring}=q;
      actor(-.21*l+1.22*f*u,.15*l+.17*f*sin(PI*u),.13*l-.21*f,.17*f);
      for(const s of [-1,1]){
        const wheel=t=>[.3+3.7*t,s*(.38+.22*sin(t*PI))-.14*(1-t)];
        line(steps(26,t=>wheel(t*u)),blue,.169,f*.73);
        const o=wheel(u),a=s*p*11;
        ring(o,.38,.38,0,cyan,.069,l+f);
        ticks(q,o,8,a,.14,.32,white,l+f);
        line(steps(26,t=>offset([4,s*.21],a+s*6*t,.07+t*(.59+.51*r))),mint,.085,h+v*.65);
      }
    }},
    {name:'飞檐压阵',color:red,contact:1210,end:2050,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,u,r,poly,line,star}=q;
      actor(-.19*l+.35*f,-.06*l+.36*f*sin(PI*u),.08*l-.12*f,.29*f);
      for(let i=0;i<3;i++){
        const x=.23+3.77*u,y=.27+.31*i+.43*sin(PI*u)-.78*u**5,w=.92-.172*i;
        poly([[x-w*.81,y],[x,y+.44],[x+w*.81,y]],i%2?blue:mint,.68*(l+f));
        line([[x-w,y+.17],[x-w*.67,y],[x+w*.67,y],[x+w,y+.17]],brass,.094,l+f);
        for(let j=-2;j<=2;j++)line([[x+j*.264*w,y],[x+j*.264*w,y-.214]],red,.081,l+f);
        for(const s of [-1,1])star([x+s*w,y+.09],.138,u*4,yellow,l+f);
      }
      for(const s of [-1,1])line([[4,-.78],[4+.72*s,-.43],[4+s*(.84+.26*r),.17]],red,.117,h+v*.6);
    }},
    {name:'逆风净场',color:mint,contact:1060,end:1770,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,u,p,r,shard,line,ring}=q;
      actor(-.14*l-.16*f,.13*l+.35*f,-.14*l+.21*f,-.13*f);
      const o=[.21+3.79*u,.21*(1-u)];
      for(let i=0;i<3;i++){
        const a=i*tau/3-13*p;
        shard(o,offset(o,a,.63),.148,mint,l+f);
        line(steps(25,t=>offset(o,a-3*t,.46+t*(.46+.6*r))),i%2?lime:cyan,.064,l+f+v*.56);
        const dust=[4+.79*r,.57-i*.52];
        ring(dust,.34+.21*r,.19,-.45+i*.45,white,.041,h+v*.56);
      }
      ring(o,.71,.71,0,cyan,.055,f);
    }},
    {name:'沸彩连锁',color:pink,contact:1130,end:1900,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,u,r,p,ring,line,glow}=q;
      actor(-.14*l+.19*f,.13*l+.21*f,.23*l-.21*f,.28*f,.29*sin(p*9)*f);
      const atoms=[];
      for(let i=0;i<6;i++){
        const c=[pink,mint,orange][i%3];
        const o=[.34+3.66*u*i/5,(i%2?1:-1)*(.29+.18*sin(9*p+i))*(1-u*.27)];
        if(i)line([atoms[i-1],o],white,.059,f);
        atoms.push(o);
        ring(o,.129,.129,0,c,.092,l+f);
        glow(o,.39,c,l+f);
        const a=i*tau/6+2*r;
        q.shard(offset([4,0],a,.14),offset([4,0],a,.79+.43*r),.17,c,h+v*.59);
      }
      q.star([4,0],.51,.52,white,h);
    }},
    {name:'螺旋新生',color:mint,contact:1080,end:1910,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,p,u,r,line,shard}=q;
      actor(-.28*l+1.09*f*u,.12*l+.39*sin(PI*u)*f,.21*l-.27*f,.21*f);
      const helix=(t,s)=>[.12+3.88*t,.33*(1-t)+s*.38*sin(13*t-8*p)];
      for(const s of [-1,1]){
        line(steps(45,t=>helix(t*u,s)),s===1?lime:mint,.08,f);
        const end=helix(u,s);
        shard([0,.26],end,.064,brass,l);
        for(let j=0;j<4;j++){
          const b=[4+s*(.12+j*.13),-.52+.26*j];
          shard(b,[b[0]+s*(.19+.33*r),b[1]+.31+.18*r],.114,j%2?lime:mint,h+v);
        }
      }
      for(let i=1;i<15;i++)line([helix(i*u/15,1),helix(i*u/15,-1)],white,.027,f);
    }},
    {name:'无限剖分',color:violet,contact:1140,end:1940,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,p,u,r,line,poly,shard}=q;
      actor(-.11*l+.32*f,.19*l+.27*f,.38*l-.26*f,.15*f,1.58*f);
      const center=[.39+3.61*u,0];
      for(let j=0;j<6;j++){
        const a=tau*j/6+p*4+r,b=offset(center,a,.53*r);
        const tri=[b,offset(b,a-.49,.69),offset(b,a+.49,.69)];
        poly(tri,[blue,pink,violet][j%3],.54*(l+f+v));
        line([...tri,b],cyan,.035,l+f+v*.6);
        shard(offset(b,a,.37),offset(b,a,.71+.37*r),.084,white,h+v*.63);
      }
      line([[.16,.04],center],white,.091,f);
    }},
    {name:'星轨坍缩',color:0x715aff,contact:1290,end:2130,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,p,u,r,ring,glow,star}=q;
      actor(-.26*l+.11*f,.26*l+.29*f,-.16*l+.16*f,.24*f,-.62*f);
      const center=[.13+3.87*(1-(1-u)**2),.09];
      for(let i=0;i<3;i++){
        const a=i*PI/3+p,b=p*10+i,d=.84-.67*u**4+.72*r,c=[cyan,pink,yellow][i];
        ring(center,d,d*.41,a,c,.055,l+f+v*.48);
        const satellite=offset(offset(center,a,d*cos(b)),a+PI/2,d*.41*sin(b));
        star(satellite,.146,a,c,l+f+v*.53);
      }
      glow(center,.39+.71*h,violet,f);
      ring(center,.11+.82*r,.11+.82*r,0,white,.081,h+v*.49);
      ticks(q,center,11,p*4+r,.27+.57*r,.32,cyan,v);
    }},
    {name:'超载奔雷',color:yellow,contact:880,end:1540,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,p,u,r,line,shard}=q;
      actor(-.34*l+2.68*f*u,.06*l+.25*f*sin(PI*u),.24*l-.21*f,.28*f);
      for(const s of [-1,1]){
        const coil=[.04,.43*s];
        for(let j=0;j<4;j++)q.ring([coil[0]+j*.098,coil[1]],.08,.21,-.13,orange,.041,l);
        const bolt=steps(19,(t,i)=>[.22+3.78*t*u,.39*s*(1-t)+sin(PI*t)*(.24*sin(i*11+43*p)+s*.41)]);
        line(bolt,yellow,.147,f);
        line(bolt,white,.055,f);
        for(let i=0;i<4;i++){
          const a=s*(.19+i*.69);
          line([[4,0],offset([4,0],a+.29,.53),offset([4,0],a-.17,.39),offset([4,0],a,1.02+.21*r)],i%2?cyan:yellow,.059,h+v*.53);
        }
        shard([.06+u*3.78,s*.31],[.57+u*3.78,0],.126,cyan,f);
      }
    }},
    {name:'金衡定裁',color:brass,contact:1210,end:1970,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,p,u,r,line,shard,ring}=q;
      actor(-.14*l+.61*f,.13*l+.23*f,.19*l-.23*f,.33*f);
      const center=[.24+3.76*u,.62-.31*u],a=.34*cos(p*9)*(1-u);
      for(const s of [-1,1]){
        const tip=offset(center,a,.66*s),[x,y]=tip;
        line([center,tip],brass,.09,l+f);
        line([[x-.21,y-.49],tip,[x+.21,y-.49],[x-.21,y-.49]],yellow,.046,l+f);
      }
      const x=center[0],y=center[1]+.76-1.1*u**5;
      shard([x,y+.62],[x,y-.74],.153,white,l+f);
      line([[x-.33,y+.21],[x+.33,y+.21]],yellow,.093,l+f);
      ring([4,-.41],.38+.59*r,.21+.14*r,0,red,.081,h+v);
      ticks(q,[4,0],8,.38,.51+r*.36,.33,yellow,h+v*.6);
    }},
    {name:'连拍追光',color:0xffc778,contact:1040,end:1730,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,p,u,r,star,line}=q;
      actor(-.17*l-.11*f,.13*l+.04*sin(p*29)*f,.09*l-.07*f,-.16*l+.11*f);
      frame(q,[.11,.16],.54,.42,white,l);
      for(let i=0;i<4;i++){
        const t=clamp(4*u-.69*i),o=[.29+3.71*t,.29*sin(PI*t)*(i%2?1:-1)];
        frame(q,o,.33+.33*t,.21+.36*t,i%2?yellow:cyan,t*f);
        star(o,.13+.22*Math.abs(sin(29*p+i)),.73,white,t*f);
      }
      for(const s of [-1,1])line([[.14,.16],[.19+3.81*u,s*.48]],brass,.044,f);
      frame(q,[4,0],.61+.28*r,.61+.28*r,red,h+v*.71);
      star([4,0],1.01,.34,white,h);
    }},
    {name:'万简成章',color:0x23d6ae,contact:1190,end:2020,draw(q){
      const {actor,load:l,fire:f,hit:h,follow:v,p,u,r,line,shard,poly}=q;
      actor(-.17*l+.39*f,.09*l+.16*f,.18*l-.23*f,.31*f,-.51*l+.36*f);
      const edge=(j,s)=>[.14+.16*j+3.86*u+.53*r*j*.25,s*(.46+.14*r)+.17*sin(7*p+j*.72)*(1-u)];
      for(let j=-4;j<=4;j++){
        const [x,y]=edge(j,-1),top=edge(j,1)[1];
        poly([[x-.067,y],[x+.067,y],[x+.067,top],[x-.067,top]],j%2?brass:mint,.76*(l+f+v));
        for(let i=1;i<4;i++)shard([x-.05,y+.19*i],[x+.05,y+.19*i+.05*(j%2)],.035,iron,l+f+v*.76);
      }
      for(const s of [-1,1])line(steps(8,(_,j)=>edge(j-4,s)),yellow,.038,l+f);
      frame(q,[4,0],.39,.39,red,h+v*.6);
      line([[3.76,.18],[4.28,.18],[3.92,-.11],[4.26,-.17]],red,.083,h+v*.66);
    }}
  ];
})();
