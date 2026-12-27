'use strict';
globalThis.SpiritFamilies ??= {};
globalThis.SpiritFamilies[5]={
  name:'草木花灵',
  entries:[
    ['点头葵','追光葵','巡日金葵','逐光锁定','#ce7d19','八点的太阳转过来，我就知道你又要迟到了。'],
    ['双翅果','滑翔槭','乘风丹槭','红枫旋降','#dc513a','从主楼顶上出发，借一阵风就能落到西操。'],
    ['卷卷蕨','追问蕨','万象古蕨','螺旋追问','#189372','你把这个问号展开，里面还藏着九个问号。'],
    ['松塔籽','分层松','千栈松铠','鳞栈迸发','#5672b6','递归到最底下那层，记得捎颗松子回来。'],
    ['金桔子','聚宝桔','满仓金桔','滚金满枝','#d06b1d','种一颗桔子，明年这个时候请全班吃果冻。'],
    ['蘸墨兰','晕彩鸢尾','流霞鸢尾','落笔生霞','#ab4acb','紫荆公寓的晚霞难调，我偷偷蘸了一笔。'],
    ['叮铃芽','传声兰','听雪铃兰','千铃齐振','#148a99','听见了吗？这声清响是六教屋顶落的第一片雪。'],
    ['错节笋','交锋竹','纵横青篁','双竹破局','#188f70','你走黑子我走白子，第一手就下在天元。'],
    ['齿叶芽','咬合草','裂锋捕蝇草','百齿连夹','#b74554','实习车间的虎钳咬得紧，松口可没我快。'],
    ['垂须苗','搭桥榕','擎山古榕','百根成拱','#9b672d','先别上桥，等我再垂两条气根做扶手。'],
    ['露珠荷','引泉莲','定澜青莲','莲台分流','#278ca7','万泉河涨水了，快坐上我这片大叶子。'],
    ['小伞菇','檐下菇','叠阁朱蕈','重檐凌空','#cc4335','你通宵搭的模型，我一场春雨就长出来啦。'],
    ['蓄水刺','旱地掌','绿洲仙掌','沙海回春','#319564','给我半杯水，省下的半杯留给窗台的薄荷。'],
    ['小蜜壶','沸沫笼','炼金笼草','虹沫沸腾','#a4419d','先别盖我的盖子，下一串泡泡会变成蓝色。'],
    ['红榴籽','绽心榴','万籽榴王','榴火新生','#d43c48','宿舍楼下那棵石榴，是我第一百零七个弟弟。'],
    ['小角菜','分形花','千峰宝塔菜','无尽分形','#709d20','再拿一面放大镜来，这座山顶上还有山。'],
    ['夜星苞','月下昙','星轨夜昙','瞬息星绽','#7364c0','我开花的那一刻，天文台的镜头要对准我。'],
    ['火花穗','蓄电苞','霹雳金穗','穗尖放电','#b98019','静电太多，昨晚一打喷嚏就爆出半桶米花。'],
    ['直心松','持秤松','执衡苍松','一枝平衡','#307c76','两边的松针都数过了，这回轮到你陈述。'],
    ['晨号芽','扩音花','破晓牵牛','晨报声浪','#396bc8','早报开播！今天头条是荷塘第一朵花开了。'],
    ['书签叶','摇扇杏','金秋银杏','千页秋声','#bb7421','把我夹进书里，明年翻开还能听见这场秋雨。']
  ],
  draw(q,dept){
    const {id,stage,mid,adult,tau,joint,both,ball,box,tuft,rod,ring,star,head,
      ink,night,white,ivory,gold,lemon,brass,aqua,blush,teal,red}=q;
    const jade=[0x094954,0x15956e,0x9eed55],spring=[0x126659,0x7ad52a,0xe2f65d],
      bark=[0x422031,0x87402b,0xc77938],sun=[0xa73812,0xff9d0b,0xffef64],
      flame=[0x901334,0xe93535,0xff992f],snow=[0x7cb9dc,0xd8ffff,white],
      pink=[0x9e1161,0xff4c8d,0xffceb4],violet=[0x362775,0x7950d0,0xfcaeff],
      deep=[0x0c203c,0x184457,0x429284],sea=[0x1253a0,0x19bccf,0x98ffee],
      coal=0x181734,mint=0x88ffdf,k=[.76,.9,1][stage];
    function path(c,...pts){tuft(c,pts,9,3)}
    function blade(c,p,m,e,w,d=w*.4){
      path(c,[...p,.24*w,.44*d],[...m,w,d],[...e,0]);
    }
    function jewel(c,x,y,z,w,h=w*1.53){
      tuft(c,[[x,y-h,z,0],[x,y,z,w,w*.65],[x,y+h,z,0]],6,1);
    }
    const rest={load:0,fire:0,hit:0,follow:0,p:0,r:0};
    // Keep the botanical coordinates of petals and leaves while turning at their base.
    function pivot(x,y,z,paint,pose){
      joint(x,y,z,()=>joint(-x,-y,-z,paint),pose);
    }
    function sway(x,y,z,s,fn,r=.11,gesture){
      joint(x,y,z,fn,(g,t,c=rest)=>{
        g.rotation.set(0,r*.63*Math.cos(2.14*t+s),s*r*Math.sin(2.57*t+.64*s));
        if(gesture)gesture(g,c,s);
      });
    }
    // Buds, open flowers and folded fans are drawn in their own local plane.
    function corolla(c,x,y,z,r,n=6,off=0,hub=gold){
      for(let i=0;i<n;i++){
        const a=tau*i/n+off,dx=r*Math.sin(a),dy=r*Math.cos(a);
        ball(c,x+.53*dx,y+.53*dy,z,r*1.21/n,r*.49,r*.21,-a);
      }
      ball(hub,x,y,z+r*.13,r*.28,r*.28,r*.19);
    }
    function spray(c,x,y,z,len,n,start,span,width,curve=0,dz=-.12){
      for(let i=0;i<n;i++){
        const a=start+(i/(n-1)-.5)*span,l=len*(1-.09*(i%2));
        blade(c,[x,y,z],[x+l*.52*Math.sin(a+curve),y+l*.52*Math.cos(a+curve),z+.35*dz],
          [x+l*Math.sin(a),y+l*Math.cos(a),z+dz],width);
      }
    }
    // Spreading roots support woody species. Seedlings use split, pointed boots.
    function roots(c,y,r,n=6){
      for(let i=0;i<n;i++){
        const a=i*tau/n+.41,x=r*Math.sin(a),z=r*Math.cos(a);
        path(c,[x*.12,y,z*.12,r*.32],[x*.65,y*.52,z*.59,r*.225],
          [x*.78,.096,z*.86,.092],[x*1.16,.014,z*1.15,.012]);
      }
    }
    function stride(c,h,w=.18,boot=jade){
      both(s=>{
        const x=s*w,z=.113*s;
        path(c,[x*.59,h,.02,.104],[x,h*.54,z-.044,.069],[x*1.28,.088,z,.077]);
        path(boot,[x*1.29,.188,z-.014,.039],[x*1.31,.092,z+.038,.11,.091],[x*1.6,.054,z+.226,0]);
      });
    }
    function stalk(c,h,r=.16){
      path(c,[0,.16,-.061,r*.69],[0,h*.52,.039,r],[0,h*.78,-.012,r*.72],[0,h,0,r*.6]);
    }
    function fronds(c,y,len,w,dy,gesture){
      both(s=>sway(s*.137,y,0,s,()=>{
        blade(c,[0,0,0],[s*len*.52,dy*.32,.07],[s*len,dy,.167],w);
        if(mid)blade(c,[0,0,-.05],[s*len*.42,-.102,-.066],[s*len*.72,dy-.175,-.16],w*.74);
        if(adult)path(lemon,[0,0,.046,.013],[s*len*.52,dy*.32,.07+w*.4,.011],[s*len*.94,dy*.97,.175,0]);
      },.11,gesture));
    }
    function skirt(c,h,r,n=8,tip=.054){
      for(let i=0;i<n;i++){
        const a=tau*i/n,x=Math.sin(a)*r,z=Math.cos(a)*r;
        blade(c,[x*.18,h,z*.18],[x*.76,(h+tip)*.48,z*.76],
          [x+z*.32,tip+Math.abs(x)*.18,z-x*.32],r*.38,r*.245);
      }
    }
    // Flattened seed face with a bright iris, angular outer rim and a blinking lid.
    function gaze(y,z,w,light=lemon){
      joint(0,y,z,()=>both(s=>{
        const a=s*(adult?.36:mid?.28:.19),b=w*(adult?.17:mid?.2:.24),x=s*w*.448;
        ball(coal,x,0,-.022,w*.307,b*1.31,.038,a,0,s*.39);
        ball([light,white],x+s*.007,0,.004,w*.242,b*.886,.03,a,0,s*.39);
        ball(ink,x,0,.031,w*.076,b*.84,.017,a);
        ball(white,x-s*.017,b*.32,.05,.012);
        if(mid)blade(coal,[s*w*.14,-b*.02,.041],[s*w*.51,b*1.03,.018],[s*w*.94,b*1.7,-.071],b*.38,.016);
      }),(g,t,c)=>g.scale.y=c?1-.32*c.load+.18*c.fire:1-.95*Math.pow(Math.max(0,Math.cos(t*1.95+id)),175));
    }
    function seed(c,w,h,light=lemon){
      const d=w*.79;
      tuft(c,[[0,-h,.041,.01],[0,-h*.59,.021,w*.78,d*.77],[0,0,0,w,d],
        [0,.61*h,-.011,w*.9,d*.87],[0,h,-.047,w*.32,d*.38]],14,3);
      gaze(0,d*.94,w,light);
      if(mid)jewel(light,0,.53*h,.77*d,w*.11);
      both(s=>blade(light,[s*.49*w,-.4*h,.695*d],[s*.61*w,-.32*h,.653*d],[s*.85*w,-.21*h,.452*d],.017));
    }
    function sundial(){
      const h=.87*k;
      stride(deep,.49,.153,jade);stalk(jade,h,.135);
      fronds(jade,h*.63,.59*k,.159,mid?.14:-.17,(g,c,s)=>{
        g.rotation.y+=s*(.31*c.load-.93*c.fire);
        g.rotation.z+=s*(.65*c.load+.13*c.hit);
      });
      head(h,.05,()=>{
        joint(0,0,-.085,()=>{
          const n=8+stage*4;
          for(let i=0;i<n;i++){
            const a=i*tau/n,x=Math.sin(a),y=Math.cos(a),l=(i%2?.56:.667)*k;
            path(i%2?sun:[brass,lemon,white],[x*.157,y*.157,0,.061],[x*.337,y*.337,0,.112,.063],
              [x*l-y*.054,y*l+x*.054,-.094,0]);
          }
          if(adult)ring(gold,0,0,-.062,.483,.483,.016);
        },(g,t,c=rest)=>{
          g.rotation.z=t*.47+tau*c.p-.56*c.load;
          g.scale.setScalar(1-.19*c.load+.18*c.fire+.06*c.hit);
        });
        ball([0x2b1423,0x723324],0,0,.013,.315,.315,.184);
        ring(0xe08216,0,0,.087,.289,.289,.034);
        // Alternating seed rows and four cardinal sight marks.
        for(let i=0;i<24;i++){
          const a=tau*i/24;
          if(i%6===0)box(lemon,.29*Math.sin(a),.29*Math.cos(a),.13,.035,.079,.035,-a);
          else ball(i%2?brass:gold,.252*Math.sin(a),.252*Math.cos(a),.123,.016);
        }
        gaze(0,.177,.317);
        if(mid)for(let i=-2;i<=2;i++)jewel(gold,i*.082,.202-i*i*.014,.14,.026);
        if(adult)both(s=>blade(sun,[0,-.108,.17],[s*.14,-.148,.136],[s*.24,-.108,.099],.039));
      });
    }
    function maple(){
      stride(bark,.63,.211,flame);stalk(flame,.86,.18);
      both(s=>sway(.13*s,.617,-.091,s,()=>{
        const x=s*k;
        path([brass,red,blush],[0,0,0,.06],[.38*x,.218,-.132,.119,.068],
          [.91*x,.578,-.325,.227,.068],[1.09*x,.852,-.317,0]);
        for(let i=0;i<3;i++)rod(i?gold:ivory,.012,[.28*x,.204,-.065],
          [.74*x,.567-i*.076,-.219],[x*(1.03-i*.048),.799-i*.107,-.274]);
        ball([bark,flame],.22*x,.124,-.043,.085,.177,.091,-s*.85);
        for(let j=0;j<4;j++)blade(flame,[x*(.48+.119*j),.39+j*.081,-.163],
          [x*(.47+.119*j),.469+j*.085,-.206],[x*(.386+.119*j),.514+j*.099,-.299],.04);
        if(mid)blade(flame,[0,0,-.048],[x*.616,.09,-.224],[x*.92,.238,-.437],.126);
        if(adult)blade(sun,[0,-.029,0],[x*.52,-.146,-.224],[x*.784,-.09,-.443],.1);
      },.19,(g,c)=>{
        g.rotation.z+=s*(.47*c.load-.69*c.fire)+.35*c.hit;
        g.rotation.x=.64*s*c.fire-.32*c.load;
        g.rotation.y+=s*(.54*c.load-.29*c.fire);
      }));
      head(.92,.121,()=>{
        seed([0x68203b,0xd63229,0xea6926],.273,.265);
        spray(flame,0,.143,0,mid?.53:.39,3+2*stage,0,2.86,.083);
        if(adult)both(s=>blade(sun,[0,.099,.189],[s*.22,.195,.154],[s*.395,.318,-.055],.07));
      });
      both(s=>sway(.126*s,.667,.081,s,()=>{
        blade(flame,[0,0,0],[s*.144,-.18,.116],[s*.394,-.322,.34],.106);
      },.13,(g,c)=>g.rotation.z+=s*(.81*c.fire-.29*c.load)));
    }
    function fern(){
      roots(jade,.36,.44);stalk(deep,.8,.19);
      function curl(s,x,y,z,r){
        const p=[];
        for(let i=0;i<=25;i++){
          const a=i*.267,d=(1-i*.031)*r;
          p.push([x-s*d*Math.cos(a),y+d*Math.sin(a),z+.003*i,.033+d*.122]);
        }
        tuft([0x14684f,0x71ca37,lemon],p,9,2);
        ball(lemon,x-s*r*.21,y+r*.09,z+.092,.039);
        for(let i=9;i<21;i+=3){
          const [u,v,w,radius]=p[i];
          ball(mint,u,v,w+radius,.016);
        }
        if(adult)for(let i=1;i<=8;i++){
          const [u,v,w]=p[i],a=i*.267;
          blade(spring,[u,v,w],[u-s*.119*Math.cos(a),v+.119*Math.sin(a),w],
            [u-s*.17*Math.cos(a+.24),v+.17*Math.sin(a+.24),w-.04],.053);
        }
      }
      both(s=>sway(s*.101,.421,0,s,()=>{
        const x=s*k;
        rod(jade,.047,[0,0,0],[x*.307,.156,0],[x*.652,.451,-.118]);
        for(let i=1;i<=4+stage;i++){
          const u=.093*i*x,v=.064*i,t=.234-.017*i;
          both(a=>blade(i%2?spring:jade,[u,v,-v*.2],
            [u+x*t*(.4+a*.45),v+t*(.53-a*.53),-.052],
            [u+x*t*(.96+a*.69),v+t*(.71-a*.96),-.096],.055));
        }
        if(mid)curl(s,x*.652+s*.155,.451,-.118,.155);
      },.11,(g,c)=>{
        g.rotation.z+=s*(.53*c.load-.52*c.fire+.12*c.hit);
        g.rotation.y-=s*.77*c.fire;
      }));
      head(.829,.095,()=>{
        seed(jade,.266,.283,lemon);
        path(jade,[0,.139,-.066,.145],[-.167,.335,-.071,.104],[-.193,.561,-.053,.073]);
        pivot(-.193,.561,-.053,()=>curl(1,.074,.561,-.053,.267),(g,t,c=rest)=>{
          g.rotation.z=.11*Math.sin(t*2.5)-.56*c.load+.89*c.fire;
          g.scale.setScalar(1-.21*c.load+.19*c.hit);
        });
      });
    }
    function pinecone(){
      const scale=[0x392439,0x8c5342,0xf3b25c];
      stride(deep,.42,.203,bark);
      ball(deep,0,.612,0,.295,.398,.257);
      for(let j=0;j<2+stage;j++){
        const y=.38+j*.124,r=.32-Math.abs(1-j)*.037;
        joint(0,y,0,()=>{
          for(let i=0;i<7;i++){
            const a=(i+.5*(j%2))*tau/7,x=r*Math.sin(a),z=r*Math.cos(a);
            blade(scale,[x*.67,.173,z*.67],[x,.055,z],[x*1.22,-.033,z*1.22],.129,.079);
            jewel(aqua,x*1.21,.012,z*1.21,.023,.041);
          }
        },(g,t,c=rest)=>{
          const r=1+.021*Math.sin(t*2.3-j)+(.21+.03*j)*c.fire-.1*c.load;
          g.scale.set(r,1,r);
          g.rotation.y=(j%2?1:-1)*(.42*c.load-.89*c.fire-.21*c.hit);
        });
      }
      both(s=>sway(.248*s,.696,0,s,()=>{
        ball(bark,s*.156,-.104,.04,.16,.193,.139,s*.55);
        blade([0x112440,0x1e8eae,aqua],[s*.186,-.127,.102],[s*.313,-.091,.338],[s*.461*k,mid?.26:.066,.579],.098,.045);
        if(adult)for(let i=0;i<3;i++)box(i%2?aqua:teal,s*(.419+.086*i),.147+.119*i,-.095,.078,.078,.078,.3*i);
      },.11,(g,c)=>{
        g.rotation.x=.54*c.fire-.53*c.load;
        g.rotation.y-=s*.49*c.fire;
      }));
      head(.93+stage*.044,.074,()=>{
        seed([ink,0x334978,0x547381],.315,.269,aqua);
        spray(jade,0,.155,-.121,.56*k,5+2*stage,0,2.43,.069);
        both(s=>{
          blade(scale,[0,.071,.222],[.231*s,.197,.142],[s*.349,.335,-.008],.089);
          if(mid)blade(scale,[.18*s,0,.034],[s*.323,.033,.037],[.483*s,.203,-.134],.102);
        });
        jewel(aqua,0,.19,.242,.054);
      });
    }
    function orange(){
      const fruit=[0xdd4513,0xff9014,0xffde32];
      stride(bark,.42,.239,jade);
      head(.659,0,()=>{
        ball(fruit,0,0,0,.43,.467,.394);
        gaze(.02,.385,.387,lemon);
        rod(bark,.041,[0,.389,0],[.061,.628,-.013]);
        both(s=>blade(jade,[.031,.46,.015],[s*.254,.56,.056],[s*.54,.437,-.048],.14));
        if(mid){
          ring(gold,0,.48,-.126,.31,.31,.05);
          box(gold,0,.667,-.127,.249,.041,.034);
          if(adult){
            both(s=>rod(gold,.019,[s*.087,.717,-.126],[s*.087,.54,-.126]));
            corolla(snow,.32,.541,.122,.135,5);
          }
        }
        both(s=>blade(sun,[0,-.188,.367],[.193*s,-.193,.317],[s*.351,-.118,.203],.051));
      });
      both(s=>sway(.31*s,.562,0,s,()=>{
        const r=.118+.061*stage;
        rod(jade,.046,[0,0,0],[s*.236,-.081,.091],[s*.293,.074,.074]);
        ball(fruit,s*.293,.059,.082,r,r,r);
        both(a=>blade(jade,[s*.293,r+.059,.082],[s*.293+a*.064,r+.062,.102],[s*.293+a*.11,r+.014,.116],.034));
        ball(white,s*.293-r*.35,.059+.411*r,.082+.811*r,.022,.038,.017,-.39);
        if(mid)blade(jade,[.293*s,r+.049,.095],[s*.439,r+.09,.092],[s*.584,r-.018,.031],.079);
        if(adult){
          ring(lemon,.293*s,.059,.284,.135,.135,.014);
          for(let i=0;i<6;i++)rod(ivory,.009,[.293*s,.059,.324],
            [.293*s+.125*Math.sin(i*tau/6),.059+.125*Math.cos(i*tau/6),.283]);
        }
      },.16,(g,c)=>{
        g.rotation.z+=s*(1.12*c.load-.52*c.fire+.36*c.hit);
        g.rotation.y+=s*(.28*c.load-.98*c.fire);
      }));
    }
    function iris(){
      stride(deep,.411,.115,violet);stalk(jade,.944,.127);skirt(violet,.647,.419,7);
      both(s=>sway(s*.103,.747,.056,s,()=>{
        path(violet,[0,0,0,.073],[s*.269,-.076,.118,.131],[s*.426,.021,.246,.074]);
        blade(pink,[s*.19,-.045,0],[s*.328,-.242,.096],[s*.617,-.38,-.12],.124);
        if(s===1&&mid)pivot(.42,0,.25,()=>{
          rod(bark,.028,[.58,-.582,.253],[.42,0,.25],[.319,.409,.242]);
          for(let i=0;i<3;i++)rod(gold,.042,[.326+.011*i,.38-.044*i,.242],[.321+.011*i,.401-.044*i,.242]);
          path([gold,white,night],[.319,.409,.242,.052],[.292,.563,.244,.082],[.341,.76,.204,0]);
        },(g,t,c=rest)=>{
          g.rotation.x=.12*Math.cos(2*t)-.61*c.load+1.26*c.fire+.49*c.hit;
          g.rotation.z=.14*Math.sin(t*2)-.55*c.load+.51*c.fire;
        });
        both(a=>ball(a>0?pink:violet,s*.299+a*.05,-.115,.221,.043));
      },.11,(g,c)=>g.rotation.z+=s*.64*c.load+.71*c.fire));
      head(1.012,.088,()=>{
        seed([0x7245b3,0xdbb9ff,white],.24,.257,0xb944bc);
        for(let i=-1;i<=1;i++){
          const x=i*.341,y=(.715-.142*Math.abs(i))*k;
          path(violet,[0,.122,-.054,.05],[x*.73,y*.63,-.181,.186,.076],[x,y,-.05,.132,.051],
            [x*1.09,y+.039,.039,0]);
          blade([gold,lemon,white],[0,.19,.034],[x*.72,y*.62,-.093],[x,y,.011],.042);
        }
        both(s=>{
          blade(violet,[0,.113,.14],[s*.233,.18,.08],[s*.398,-.182,-.218],.114);
          if(adult){
            blade(pink,[s*.094,.111,-.128],[s*.43,.131,-.176],[s*.729,-.174,-.23],.157);
            blade([violet,white],[s*.049,.087,-.211],[s*.421,.296,-.246],[s*.718,.38,-.32],.105);
          }
        });
      });
    }
    function bells(){
      function bell(x,y,z,s,r){
        sway(x,y,z,s,()=>{
          tuft(snow,[[0,-r*1.58,0,r],[0,-r,0,r*.68],[0,-r*.38,0,r*.78],[0,0,0,.026]],10,3);
          for(let i=0;i<5;i++){
            const a=i*tau/5;
            ball(white,r*.74*Math.sin(a),-r*1.53,r*.74*Math.cos(a),r*.342);
          }
          ring(aqua,0,-r*1.23,0,.831*r,.831*r,.055*r,true);
          joint(0,-r*1.1,0,()=>{
            rod(brass,.063*r,[0,0,0],[0,-r*.71,0]);
            ball(gold,0,-r*.75,.019,r*.378);
          },(g,t,c=rest)=>g.rotation.z=.32*Math.sin(t*3+s)+.78*c.fire*Math.sin(24*c.p+s));
        },.35,(g,c)=>{
          g.rotation.z+=s*.82*c.load+.91*(c.fire+c.hit)*Math.sin(24*c.p+s+11*c.r);
          g.rotation.x=-.5*c.fire;
        });
      }
      roots(jade,.296,.346);stalk(jade,.88,.149);
      fronds(jade,.427,.643*k,.135,.417);
      head(.822,.076,()=>{
        seed(deep,.25,.241,aqua);
        both(s=>{
          const h=k*(.67+.119*s);
          rod(jade,.036,[s*.111,.147,-.046],[s*.237,h,-.071],[s*.507,h+.044,-.094],[s*.699,h-.159,-.05]);
          bell(s*.699,h-.159,-.05,s,.174);
          if(mid)bell(s*.394,h+.06,-.053,s,.116);
          blade(spring,[0,.081,.18],[s*.2,.145,.108],[s*.413,.292,.09],.081);
          if(adult)for(let i=1;i<=2;i++)path(aqua,[s*(.716+i*.084),h-.617,0,.004],
            [s*(.846+i*.099),h-.449,0,.022],[s*(.756+i*.074),h-.301,0,0]);
        });
      });
    }
    function bamboo(){
      function cane(s,x,y,z,w,h,r){
        const p=t=>[s*(x+w*t),y+h*t,z];
        rod(jade,r,p(0),p(1));
        for(let j=0;j<=3;j++)rod(0xabd752,r*1.13,p(j/3-.02),p(j/3+.02));
      }
      stride(deep,.531,.192);cane(1,0,.241,0,0,.769,.143);
      both(s=>{
        if(mid)cane(s,-.329,.382,-.179,.927,1.04,.068);
        sway(s*.105,.725,0,s,()=>{
          rod(deep,.08,[0,0,0],[s*.171,-.148,0],[s*.321,-.074,.279]);
          pivot(s*.321,-.074,.279,()=>{
            cane(s,.26,-.217,.29,.136,.301,.047);
            ball(s<0?coal:white,s*.275,-.207,.291,.065);
            rod(gold,.03,[s*.24,.111,.29],[s*.51,-.01,.29]);
            blade([teal,mint,white],[s*.379,.064,.29],[s*.504,.301,.29],[s*.686,.741*k,.231],.062,.026);
            if(adult)spray(jade,s*.349,-.064,.276,.318,3,s*1.73,1.15,.067);
          },(g,t,c=rest)=>{
            g.rotation.z=s*(.06*Math.cos(2*t)-.61*c.load+1.38*c.fire);
            g.rotation.x=(.76+s*.16)*c.fire+.94*c.hit;
          });
        },.13,(g,c)=>g.rotation.y-=s*.7*c.fire);
      });
      head(.987,.041,()=>{
        seed(deep,.263,.245,lemon);
        tuft(jade,[[0,.117,0,.49],[0,.194,0,.309],[0,.321,0,.084]],14,2);
        ring(gold,0,.119,0,.481,.481,.019,true);
        spray(spring,0,.304,0,.381*k,3+stage,.573,1.78,.061);
        if(adult)both(s=>blade(flame,[0,-.185,-.087],[s*.38,-.225,-.269],[s*.734,-.36,-.476],.074));
      });
    }
    function snapper(){
      stride(jade,.449,.212,deep);stalk(deep,.893,.24);
      skirt(jade,.526,.403,7,.176);
      both(s=>sway(s*.181,.598,0,s,()=>{
        const x=s*.486*k;
        path(jade,[0,0,0,.098],[x*.61,-.113,.069,.071],[x,.116,.177,.101]);
        ball(spring,x,.11,.183,.136);
        both(a=>joint(x,.1,.18,()=>{
          ball(jade,s*.117,.041*a,.119,.23,.111,.27,a*s*.21,-a*.32);
          ball([0x952544,red],s*.131,.002,.174,.211,.054,.249,a*s*.21,-a*.32);
          for(let j=-2;j<=2;j++){
            const u=.134+.094*j+a*.022,z=.403-j*j*.029;
            path(ivory,[s*u,0,z,.039],[s*u,-a*.113,z+.029,0]);
            blade(spring,[s*.11,a*.047,.082],[s*u,a*.147,.195],[s*u,a*.131,z],.029);
          }
        },(g,t,c=rest)=>{
          const bite=Math.sin(c.p*27+s*.65+11*c.r);
          g.rotation.x=-a*Math.max(.018,.31+.18*Math.sin(3.2*t+s)+.49*c.load+(.36*bite-.16)*c.fire-.4*c.hit);
        }));
      },.17,(g,c)=>{
        g.rotation.y-=s*(.75*c.fire+.51*c.hit);
        g.rotation.z+=s*(.29*c.load+.15*c.fire);
      }));
      head(.846,.073,()=>{
        seed([0x441329,0xb72845,red],.291,.298,lemon);
        spray(jade,0,.145,-.085,.551*k,3+2*stage,0,2.99,.109);
        both(s=>{
          blade(spring,[0,.035,.22],[s*.223,.089,.168],[s*.427,.308,-.029],.081);
          if(mid)blade(jade,[s*.049,-.133,.134],[s*.321,-.12,.093],[s*.44,-.027,-.066],.108);
          if(adult)for(let j=0;j<3;j++)jewel(ivory,s*(.052+.062*j),-.128,.211-j*.017,.032,.057-j*.009);
        });
      });
    }
    function banyan(){
      roots(bark,.658,.723,8);
      path(bark,[0,.121,0,.229],[0,.501,0,.342],[0,1.075,-.026,.235]);
      both(s=>sway(s*.148,.796,-.045,s,()=>{
        path(bark,[0,0,0,.155],[s*.424,-.084,.046,.127],[s*.646,.264,-.043,.059]);
        if(mid)rod(bark,.061,[s*.314,-.065,.012],[s*.456,.411,.015]);
        for(let i=0;i<2+stage;i++){
          const x=s*(.369+i*.125),y=.331-(i%2)*.126;
          ball(i%2?jade:spring,x,y,-.084,.268,.198,.264);
          pivot(x,y,0,()=>{
            path([brass,bark],[x,y,-.008,.023],[x+s*.025,.042,.11,.019],[x-s*.026,-.501+i*.048,.11,0]);
            blade(spring,[x,.112,.111],[x+s*.081,.033,.127],[x+s*.084,-.059,.131],.04);
          },(g,t,c=rest)=>{
            g.rotation.z=s*(.098*Math.sin(t*2+i)+.38*c.load-.62*c.fire);
            g.rotation.x=-.57*c.fire;
          });
        }
        ball(bark,s*.432,-.24,.171,.197,.218,.183);
        for(let i=0;i<3;i++)ball(0x753626,s*(.327+i*.107),-.318,.304,.057,.103,.073);
      },.048,(g,c)=>{
        g.rotation.z+=s*(.67*c.load-.38*c.fire-.11*c.hit);
        g.rotation.y-=s*.52*c.fire;
      }));
      head(.875,.188,()=>{
        seed([0x4b2633,0x98482b,0xd19750],.353,.337,mint);
        both(s=>{
          blade(jade,[0,.061,.266],[s*.262,.107,.192],[s*.389,.172,.039],.07);
          if(adult)for(let i=0;i<3;i++)blade(jade,[s*.136,-.125,.23],[s*(.086+i*.082),-.271,.239],[s*.103*i,-.531+i*.085,.201],.079);
        });
        for(let i=-1;i<=1;i++)ball(jade,i*.239,.493-i*i*.139,-.169,.321,.263,.355);
        if(adult)for(let i=-2;i<=2;i++)corolla(pink,.193*i,.438-.041*i*i,.128,.074,5);
      });
    }
    function lotus(){
      roots(sea,.234,.513);
      joint(0,.12,0,()=>{
        for(let i=0;i<8;i++){
          const a=tau*i/8,x=Math.sin(a),z=Math.cos(a);
          ball(jade,.317*x,0,.317*z,.26,.078,.326,0,-.126,a);
          rod(mint,.009,[.24*x,.069,.24*z],[.47*x,.084,.47*z],[.603*x,.069,.603*z]);
          ball(sea,.51*x,.103,.51*z,.036);
        }
      },(g,t,c=rest)=>{
        g.rotation.y=.19*Math.sin(t*1.7)+tau*c.p;
        const r=1-.16*c.load+.32*c.fire+.16*c.hit;
        g.scale.set(r,1,r);
      });
      stalk(sea,.881,.142);skirt(pink,.716,.368,9,.197);
      both(s=>sway(.11*s,.739,0,s,()=>{
        rod(jade,.052,[0,0,0],[s*.247,-.134,.041],[s*.373,.037,.228]);
        if(mid&&s>0){
          rod(jade,.029,[.466,-.478,.196],[.361,.067,.219],[.506,.566,.141]);
          path(spring,[.506,.555,.141,.043],[.546,.733,.153,.173]);
          for(let j=0;j<5;j++)ball(lemon,.546+.113*Math.sin(j*tau/5),.734,.153+.113*Math.cos(j*tau/5),.042);
        }else{
          path(sea,[s*.369,.113,.231,.018],[s*.369,.22,.231,.11],[s*.379,.452,.231,0]);
          ball(white,s*.337,.244,.327,.019);
        }
      },.11,(g,c)=>{
        g.rotation.z+=s*(.56*c.load-.28*c.fire);
        g.rotation.x=.79*c.fire;
      }));
      head(.938,.077,()=>{
        seed([0x135264,0x009ea9,0x95ffe0],.257,.256,mint);
        for(let i=0;i<7;i++){
          const a=tau*i/7,x=Math.sin(a),z=Math.cos(a);
          blade(pink,[0,.116,0],[x*.252,.232,z*.233],[x*.523,.427,z*.414],.148,.073);
          if(adult)blade([0xf14594,white],[0,.154,0],[x*.137,.39,z*.141],[x*.242,.671,z*.188],.106,.077);
        }
        ball(sun,0,.323,0,.192,.158,.187);
        if(mid)both(s=>jewel(aqua,.305*s,-.116,.115,.051,.127));
      });
    }
    function pagoda(){
      const stem=[0xac6234,ivory,white];
      roots(stem,.263,.358,5);
      path(stem,[0,.05,0,.18],[0,.237,0,.302],[0,.568,0,.166],[0,.83,0,.237]);
      function roof(x,y,z,w){
        tuft([brass,0xbf1731,0xf13a29,0xffb455],[[x,y-w*.14,z,w*.61],[x,y,z,w],[x,y+w*.133,z,w*.83],
          [x,y+w*.37,z,w*.54],[x,y+w*.675,z,w*.186],[x,y+w*.809,z,.006]],18,2);
        ring(ivory,x,y,z,w,w,.021,true);
        for(let i=0;i<8;i++){
          const a=tau*i/8,u=w*Math.sin(a),v=w*Math.cos(a);
          ball(ivory,x+.706*u,y+.218*w,z+.706*v,.088*w,.046*w,.091*w,0,.88,a);
          blade([brass,gold],[x+.36*u,y-.078*w,z+.36*v],[x+.83*u,y-.067*w,z+.83*v],
            [x+1.13*u,y+.106*w,z+1.13*v],w*.057);
        }
      }
      both(s=>sway(s*.163,.49,.046,s,()=>{
        rod(stem,.066,[0,0,0],[s*.211,-.128,0],[s*.394,.052,.066]);
        roof(s*.396,.064,.064,.215);
      },.14,(g,c)=>g.rotation.z+=s*(.92*c.fire-.38*c.load)));
      head(.751,.035,()=>{
        seed(stem,.283,.302,red);
        for(let i=0;i<=stage;i++){
          const y=[.214,.521,.742][i];
          joint(0,y,-.014,()=>{
            roof(0,0,0,[.74*k,.509,.312][i]);
            if(adult&&i===2)jewel(gold,0,.248,0,.072);
            if(adult&&!i)both(s=>jewel(gold,s*.61,-.197,.032,.058,.147));
          },(g,t,c=rest)=>{
            g.position.y=y+.013*Math.sin(t*3-i)+(.09+.092*i)*c.fire-.028*i*c.load;
            g.rotation.y=(i%2?1:-1)*(.32*c.load-1.65*c.fire);
          });
        }
      });
    }
    function cactus(){
      const pad=[0x0e584a,0x29aa68,0xbad944];
      function spikes(x,y,z,r,h){
        ball(pad,x,y,z,r,h,r*.71);
        for(let i=0;i<5;i++){
          const a=i*.69-1.38,u=Math.sin(a),v=Math.cos(a);
          const p=[x+r*u,y+h*v,z];
          path(lemon,[...p,.029],[x+(r+.077)*u,y+(h+.104)*v,z+.019,0]);
        }
      }
      roots(bark,.253,.412);
      ball(pad,0,.409,0,.329,.33,.221);
      both(s=>sway(s*.214,.353,0,s,()=>{
        const h=.294+s*.131;
        path(pad,[0,0,0,.125],[s*.31,-.041,.056,.117],[s*.408,.159,.019,.107]);
        spikes(s*.404,h,.019,.165,h*.56+.11);
        for(let i=-1;i<=1;i++){
          const y=h+i*.129;
          ball(mint,s*.404,y,.144,.02,.033,.016);
          both(a=>rod(ivory,.01,[s*.404,y,.133],[s*.404+a*.051,y+.048,.159]));
        }
        if(mid){
          for(let i=-1;i<=1;i++)jewel(lemon,s*(.408+.074*i),h+.039*(i%2),.136,.024);
          if(adult)corolla(s===1?pink:sun,s*.491,h*1.48+.116,.125,.154,7);
        }
      },.072,(g,c)=>{
        g.rotation.z+=s*(.57*c.load-.43*c.fire);
        g.scale.y=1-.13*c.load+.34*c.fire+.12*c.hit;
      }));
      head(.932,.029,()=>{
        spikes(0,0,0,.377,.429);
        gaze(.017,.258,.354,lemon);
        for(let i=-2;i<=2;i++)jewel(ivory,i*.106,.182-i*i*.011,.244-i*i*.012,.018,.051);
        joint(-.135,.372,.124,()=>corolla(pink,0,0,0,.18+.042*stage,7),(g,t,c=rest)=>{
          g.scale.setScalar(1+.044*Math.cos(t*3)-.37*c.load+.45*c.fire+.15*c.follow);
          g.rotation.z=t*.17+tau*c.p;
        });
        both(s=>{
          blade(flame,[0,-.197,.199],[s*.19,-.306,.164],[s*.45,-.239,.129],.087);
          if(mid)blade(sun,[0,-.251,.177],[s*.112,-.426,.168],[s*.064,-.663,.242],.109);
          if(adult)blade(flame,[s*.057,-.231,.05],[s*.326,-.331,-.108],[s*.593,-.452,-.439],.082);
        });
      });
    }
    function pitcher(){
      const glass=[0x46135f,0xba2b87,0xff877f];
      function flask(x,y,z,r){
        const pt=(a,b)=>[x,y+r*a,z,r*b,r*b*.84];
        tuft(glass,[pt(0,.08),pt(.38,.9),pt(1,1),pt(1.63,.69),pt(2.22,.562),pt(2.63,.776)],14,3);
        ring(0xff6551,x,y+r*2.63,z,r*.776,r*.651,r*.129,true);
        ball(mint,x,y+2.639*r,z,r*.76,r*.053,r*.65);
        joint(x,y+2.59*r,z-r*.614,()=>{
          blade(jade,[0,0,0],[0,.52*r,.186*r],[0,.57*r,.985*r],.72*r,.173*r);
          rod(mint,.043*r,[0,0,.04*r],[0,.4*r,.33*r],[0,.57*r,.985*r]);
        },(g,t,c=rest)=>g.rotation.x=.13*Math.cos(2.6*t+x)+.51*c.load-.83*c.fire-.24*c.hit);
        for(let j=0;j<3;j++){
          const a=(j-1)*1.01;
          ball(j%2?blush:gold,x+r*.829*Math.sin(a),y+r*(1.46-.165*j),z+.803*r*Math.cos(a),r*.087);
        }
      }
      roots(jade,.298,.451);skirt(jade,.387,.489,7);
      both(s=>sway(s*.213,.407,0,s,()=>{
        rod(jade,.039,[0,0,0],[s*.239,-.137,.059],[s*.457,.058,.038]);
        if(mid)flask(s*.457,.058,.038,.209);
        else blade(jade,[s*.457,.058,.038],[s*.51,.197,.112],[s*.607,.36,.078],.102);
        if(adult)for(let i=0;i<3;i++)ball(sea,s*(.493+.078*Math.sin(i*4)),.752+i*.142,.117,.079-.012*i);
      },.227,(g,c)=>{
        g.rotation.z+=s*(.38*c.fire-.47*c.load);
        g.rotation.x=.49*c.fire;
      }));
      head(.109,0,()=>{
        flask(0,0,0,.449);
        joint(0,1.2,0,()=>{
          for(let i=0;i<3;i++){
            const x=.151*Math.sin(i*4),y=i*.126;
            ball([violet,aqua,mint],x,y,.074,.092-.016*i);
            ball(white,x-.017,y+.027,.148-.016*i,.014);
          }
        },(g,t,c=rest)=>{
          g.position.y=1.21+.047*Math.sin(t*3.2)+.37*c.fire+.24*c.hit;
          g.rotation.y=1.9*t+tau*c.p;
          g.scale.setScalar(1+.14*c.load-.72*c.hit);
        });
        gaze(.395,.374,.408,aqua);
        both(s=>{
          blade(spring,[s*.176,.546,.264],[s*.282,.867,.075],[s*.565,1.181,-.176],.081);
          if(adult)blade(violet,[s*.148,1.183,-.22],[s*.213,1.408,-.091],[s*.214,1.614,.286],.137);
        });
      });
    }
    function garnet(){
      const ruby=[0x610d37,0xb7103f,0xff5d34];
      stride(bark,.492,.177,ruby);stalk(bark,.78,.201);
      skirt(ruby,.575,.363,6,.158);
      head(.834,.032,()=>{
        ball(ruby,0,0,0,.428,.463,.34);
        gaze(.021,.329,.397,lemon);
        joint(0,.351,0,()=>{
          for(let i=0;i<6;i++){
            const a=i*tau/6,x=Math.sin(a),z=Math.cos(a);
            path(i%2?ruby:sun,[.072*x,0,.072*z,.084],[.159*x,.14,.159*z,.095],
              [.271*x,.712*k-.351,.272*z,0]);
            jewel(lemon,.189*x,.179,.189*z,.029);
          }
        },(g,t,c=rest)=>{
          const r=1-.31*c.load+.42*c.fire;
          g.scale.set(r,1+.48*c.load+.073*Math.sin(t*2),r);
        });
        if(mid)both(s=>blade(jade,[s*.081,.348,0],[s*.304,.441,-.042],[s*.591,.367,-.218],.127));
        ball(0xffc369,0,-.211,.267,.246,.152,.041);
        for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
          const x=i*.124+j*.023;
          ball([0x99002a,red,blush],x,-.218+j*.079,.296-x*x,.061,.049,.057);
        }
        if(adult)jewel(gold,0,.239,.309,.097);
      });
      both(s=>sway(s*.231,.531,0,s,()=>{
        rod(jade,.067,[0,0,0],[s*.221,-.107,.038],[s*.335,.02,.231]);
        if(s<0||!mid){
          ball(ruby,s*.362,.043,.246,.264,.29,.147);
          ring(gold,s*.362,.043,.314,.231,.253,.024);
          jewel(pink,s*.362,.044,.384,.114,.193);
        }else{
          rod(gold,.031,[.306,-.162,.231],[.369,.133,.231]);
          blade([ruby,red,lemon],[.369,.133,.231],[.441,.287,.231],[.618,.977,.231],.116,.062);
          if(adult)both(a=>blade(sun,[.369,.127,.231],[.369+a*.138,.117,.231],[.369+a*.244,.208,.231],.053));
        }
      },.11,(g,c)=>{
        g.rotation.y-=s*(s<0?.96*c.load:.59*c.fire);
        g.rotation.x=s<0?-.27*c.load:1.14*c.fire-.55*c.load;
        g.rotation.z+=s*.38*c.hit;
      }));
    }
    function romanesco(){
      // Each floret is itself a spiral of smaller cones.
      function peak(x,y,z,r,depth){
        tuft([0x34842a,0x9fcd23,0xe0f65c],[[x,y,z,r*.61],[x,y+r*.54,z,r],
          [x+r*.079,y+r*1.27,z,r*.724],[x+r*.236,y+r*2.28,z,0]],8,2);
        if(depth)for(let i=0;i<8;i++){
          const a=2.4*i,d=r*(.99-i*.049);
          peak(x+d*Math.sin(a),y+r*(.11+i*.196),z+d*Math.cos(a),r*(.426-.026*i),depth-1);
        }
      }
      stride(jade,.463,.218,deep);stalk(jade,.788,.218);skirt(spring,.576,.403,8,.157);
      both(s=>sway(.122*s,.663,0,s,()=>{
        path(jade,[0,0,0,.114],[.255*s,-.17,.044,.091],[.523*s,-.239,.144,.067]);
        peak(.523*s,-.293,.144,.216,mid?1:0);
        if(adult)blade(spring,[.311*s,-.186,.101],[.543*s,-.094,-.071],[.844*s,.206,-.221],.113);
      },.159,(g,c)=>{
        g.rotation.z+=s*(.64*c.load+.25*c.fire);
        g.rotation.y-=s*.82*c.fire;
      }));
      head(.786,.067,()=>{
        seed(deep,.294,.274,lemon);
        joint(0,.137,-.013,()=>{
          peak(0,0,0,.348*k,adult?2:1);
          for(let i=0;i<8;i++){
            const a=i*2.4,r=(.49-.02*i)*k;
            jewel(lemon,r*Math.sin(a),k*(.087+.068*i),r*Math.cos(a),.028,.056);
          }
        },(g,t,c=rest)=>{
          g.rotation.y=t*.26+tau*c.p;
          g.scale.y=1-.25*c.load+.31*c.fire+.08*c.hit;
        });
        both(s=>{
          blade(spring,[0,.058,.225],[s*.214,.139,.17],[s*.551,.394,.07],.079);
          if(mid)peak(s*.319,.078,-.058,.174,1);
        });
      });
    }
    function nightbloom(){
      const dusk=[0x190d39,0x3f317b,0x318aba];
      roots(dusk,.196,.258);stalk(dusk,.846,.144);
      skirt(dusk,.71,.563,8,.042);
      for(let j=-1;j<=1;j++)star(gold,.249*j,.184+.09*j*j,.446-.076*j*j,.081);
      both(s=>sway(.101*s,.736,-.033,s,()=>{
        blade(dusk,[0,0,0],[.312*s,-.118,.084],[.562*s,.099,.158],.119);
        star(lemon,.562*s,.099,.159,.136);
        if(mid)blade(violet,[.13*s,-.027,0],[.441*s,-.251,0],[.754*s,-.177,-.158],.079);
      },.12,(g,c)=>{
        g.rotation.z+=s*(.75*c.load-.64*c.fire);
        g.rotation.y-=s*.51*c.load;
      }));
      head(.976,.095,()=>{
        for(let j=0;j<2;j++){
          const n=6+2*stage,r=(.84-j*.239)*k;
          joint(0,.137,-.119,()=>{
            for(let i=0;i<n;i++){
              const a=(i+.5*j)*tau/n,x=Math.sin(a),y=Math.cos(a);
              blade(j?snow:violet,[0,0,0],[x*r*.617,.002+y*r*.521,-.085+j*.122],
                [x*r,.001+r*y,.008+j*.119],j?.145:.086);
              if(!j)ball(i%2?mint:lemon,x*r*.93,r*y*.93,0,.022);
            }
          },(g,t,c=rest)=>{
            const b=1+.037*Math.cos(t*2.2+j)-(.37-.12*j)*c.load+.28*c.fire;
            g.scale.set(b,b,1+.49*c.load);
            g.rotation.z=(j?1:-1)*(.09*Math.sin(t*1.6)+tau*c.p);
          });
        }
        seed(dusk,.254,.27,aqua);
        jewel(lemon,0,.166,.177,.066);
        if(adult)joint(0,.137,-.294,()=>{
          ring(gold,0,0,0,.677,.677,.011);
          both(s=>ball(sun,.677*s,0,0,.088));
        },(g,t)=>g.rotation.z=.87*t);
      });
    }
    function maize(){
      const husk=[0x095841,0x73b428,0xebf552];
      stride(jade,.397,.196,deep);
      head(.319,.021,()=>{
        path(sun,[0,0,0,.171],[0,.501,0,.299],[0,1.029*k,0,.202],[0,1.23*k,0,.01]);
        const n=6+2*stage;
        for(let j=0;j<n;j++){
          const r=.244-.062*Math.pow((j-n*.467)/(n*.5),2);
          for(let i=0;i<10;i++){
            const a=i*tau/10;
            box([brass,j%2?gold:lemon,ivory],r*Math.sin(a),.233+.091*j,r*Math.cos(a),r*.572,.084,.121,0,0,a);
          }
        }
        ball(deep,0,.509,.219,.301,.152,.124);
        gaze(.51,.338,.31,lemon);
        joint(0,1.056*k,0,()=>{
          spray(sun,0,0,0,.377,3+2*stage,.263,1.652,.057,.19);
          both(s=>{
            const x=.32*s;
            path([gold,lemon,white],[0,0,0,.031],[.51*x,.21,0,.016],[x,.29,.02,.009]);
            jewel(lemon,x,.29,.02,.043);
          });
        },(g,t,c=rest)=>{
          g.rotation.z=.153*Math.sin(t*3)+.32*c.fire*Math.sin(c.p*54);
          g.scale.y=1-.21*c.load+.31*c.fire;
        });
        both(s=>blade(husk,[0,.093,0],[s*.23,.398,.103],[s*.458,.89,-.043],.143));
      });
      both(s=>sway(s*.186,.453,.022,s,()=>{
        path(husk,[0,0,0,.084],[s*.274,.031,.056,.134],[s*.381,.327,.124,0]);
        if(mid)tuft([brass,lemon,white],[[s*.386,.205,.119,.021],[s*.608,.504,.127,.114,.049],
          [s*.481,.489,.121,.076,.033],[s*.804,.983,.123,0]],6,1);
        if(adult)blade(husk,[0,0,.116],[s*.326,-.109,.143],[s*.577,-.343,-.131],.109);
      },.13,(g,c)=>{
        g.rotation.x=1.16*c.fire+.61*c.hit;
        g.rotation.z+=s*(.49*c.load-.34*c.fire);
      }));
    }
    function scalePine(){
      const pine=[0x0c2e47,0x1b7664,0x6dd68a];
      function bough(x,y,z,r){
        tuft(pine,[[x,y,z,r],[x,y+.067,z,r*.925],[x,y+r*.579,z,r*.288],[x,y+r*.929,z,.018]],12,2);
        for(let i=-2;i<=2;i++)blade(pine,[x,y+r*.276,z],[x+i*.258*r,y+.04,z+r*.496],
          [x+i*.557*r,y-.067,z+r*.667-i*i*.116*r],r*.162);
      }
      roots(bark,.501,.494);
      path(bark,[0,.182,0,.182],[-.085,.479,0,.249],[.08,.678,-.013,.187],[0,.914,-.054,.216]);
      function tilt(t,c){return .092*Math.sin(t*1.94)+.39*c.load-.32*c.fire}
      pivot(0,.619,.059,()=>both(s=>{
        path(bark,[0,.619,.059,.106],[s*.416,.794,.048,.101],[s*.938,.996,.061,.033]);
        bough(s*.59,.909,.03,.29);
        joint(s*.894,.973,.071,()=>{
          ring(gold,0,0,0,.067,.067,.016);
          jewel(mint,0,-.104,.022,.04,.064);
          rod(gold,.014,[0,0,0],[0,-.166,0]);
          if(mid){
            for(let i=0;i<3;i++)rod(gold,.012,[0,-.156,0],
              [.204*Math.sin(i*tau/3),-.527,.204*Math.cos(i*tau/3)]);
            path(sun,[0,-.631,0,.047],[0,-.517,0,.224]);
            ring(lemon,0,-.512,0,.223,.223,.019,true);
          }else jewel(sun,0,-.242,0,.069);
        },(g,t,c=rest)=>g.rotation.z=-tilt(t,c)+s*(.123*Math.sin(t*2.6)+.43*c.hit));
      }),(g,t,c=rest)=>g.rotation.z=tilt(t,c));
      head(.968,.103,()=>{
        seed(bark,.303,.306,mint);
        bough(0,.161,-.063,.495);
        if(adult){
          bough(.071,.409,-.089,.336);
          jewel(gold,.071,.722,-.084,.06);
        }
        both(s=>blade(snow,[.05*s,-.069,.24],[s*.217,-.151,.213],[s*.363,-.084,.123],.06));
        blade(snow,[0,-.141,.188],[0,-.324,.208],[.084,-.661,.129],.121);
      });
    }
    function morning(){
      const blue=[0x26208b,0x3748ce,0xb092ff];
      function horn(x,y,z,r,turn){
        pivot(x,y,z,()=>trumpet(x,y,z,r,turn),(g,t,c=rest)=>{
          const vibration=Math.sin(39*c.p+17*c.r);
          g.rotation.y=.08*Math.sin(2*t+turn)-turn*.59*c.fire;
          g.rotation.x=.34*c.fire-.21*c.load;
          g.scale.setScalar(1-.18*c.load+(.18+.13*vibration)*c.fire+.09*c.hit);
        });
      }
      function trumpet(x,y,z,r,turn){
        const m=Math.hypot(turn,.82),n=Math.hypot(m,.48);
        const p=(t,u=0,v=0)=>[x+r*(t*turn+u*.82/m-v*turn*.48/n/m),
          y+r*(t*.48+v*m/n),z+r*(t*.82-u*turn/m-v*.82*.48/n/m)];
        const pts=[[0,.156],[.63,.292],[1.033,.56],[1.331,1],[1.25,1.04]];
        tuft([0x0d5750,0x5553dd,0x8489ff],pts.map(([t,w])=>[...p(t),w*r]),15,3);
        for(let j=0;j<5;j++){
          const a=j*tau/5,f=(d,t)=>p(t,d*Math.sin(a),d*Math.cos(a));
          path([0x832d89,0xe478e5,0xa291ff],[...p(1.359),.066*r],
            [...f(.49,1.374),.422*r,.298*r],[...f(.882,1.364),.441*r,.219*r],[...f(1.079,1.316),0]);
          blade([ivory,white,pink],p(1.603),f(.414,1.684),f(.858,1.556),r*.079);
          rod(lemon,r*.031,p(1.606),f(.37,1.803));
          ball(gold,...f(.37,1.803),r*.061);
        }
        ball(gold,...p(1.665),r*.138);
        if(adult)for(let i=-1;i<=1;i++)ball(white,...p(1.786,.212*i,.18-.118*i*i),.036);
      }
      stride(jade,.551,.181,blue);stalk(jade,.917,.162);
      both(s=>sway(s*.13,.657,0,s,()=>{
        rod(jade,.052,[0,0,0],[s*.238,-.121,.032],[s*.358,.053,.056]);
        if(mid||s>0)horn(s*.358,.053,.056,.28*k,s*1.19);
        else blade(jade,[s*.358,.053,.056],[s*.496,.168,.129],[s*.596,.359,.084],.13);
        blade(spring,[0,-.056,0],[s*.273,-.227,-.152],[s*.538,-.418,-.179],.121);
      }));
      head(.987,.054,()=>{
        seed([0x47329e,0x8874ed,0xede4ff],.276,.282,aqua);
        spray(jade,0,.119,-.081,.533*k,3,0,2.494,.129);
        horn(.034,.238,-.031,.288,-.304);
        if(adult)both(s=>blade(blue,[0,-.156,-.07],[s*.244,-.101,-.316],[s*.668,-.27,-.649],.142));
      });
    }
    function ginkgo(){
      // Small lobes diverge from one petiole to form the split fan.
      function fan(x,y,z,r,angle,spread=1.88){
        for(let i=-4;i<=4;i++){
          const a=angle+i*spread/8,l=r*(i===0?.772:1-i*i*.0049),dx=l*Math.sin(a),dy=l*Math.cos(a);
          path(i%2?sun:[0xac4215,0xffb724,0xffed5d],[x,y,z,.012],
            [x+dx*.724,y+dy*.724,z+.015,r*.099,.049],[x+dx,y+dy,z-.024,r*.117,.033]);
          if(adult&&i%2===0)rod(lemon,.009,[x,y,z+.03],[x+dx*.713,y+dy*.713,z+.064],[x+dx,y+dy,z+.014]);
        }
      }
      stride(bark,.463,.128,deep);stalk(deep,.89,.17);skirt(deep,.665,.366,8,.039);
      both(s=>sway(s*.126,.716,0,s,()=>{
        path(deep,[0,0,0,.092],[s*.207,-.13,.1,.147],[s*.352,-.109,.213,.152]);
        if(s<0){
          rod(bark,.026,[-.271,-.239,.234],[-.523,.078,.291]);
          pivot(-.47,.017,.291,()=>fan(-.47,.017,.291,.456*k,-.966),(g,t,c=rest)=>{
            g.rotation.z=.21*Math.cos(3.21*t)-.8*c.load+1.04*c.fire;
            g.rotation.y=.88*c.fire;
          });
          rod(red,.014,[-.27,-.24,.234],[-.276,-.38,.244]);
          jewel(sun,-.276,-.391,.244,.044,.081);
        }else if(mid){
          box(ivory,.41,-.039,.357,.279,.343,.047,-.23);
          both(a=>rod(bark,.035,[.265+a*.041,-.034+a*.179,.362],[.567+a*.041,-.099+a*.179,.362]));
          for(let i=0;i<4;i++)box(ink,.329+i*.054,-.026-i*.011,.386,.012,.144-i*.011,.008,-.23);
        }else blade(sun,[s*.233,-.105,.192],[.476,-.207,.288],[.534,-.397,.129],.092);
      },.13,(g,c)=>{
        g.rotation.z+=s*(.33*c.load+.51*c.fire);
        g.rotation.y-=s*.53*c.fire;
      }));
      head(.976,.067,()=>{
        both(s=>joint(0,0,0,()=>{
          fan(s*.059,.093,-.069,.692*k,s*.775,1.47);
          if(adult)fan(s*.131,.081,-.179,.542,s*1.873,1.06);
        },(g,t,c=rest)=>g.rotation.z=s*(.06*Math.sin(t*2+s)+.41*c.load-.58*c.fire)));
        seed([0x35253d,0x7a443a,0xb46839],.266,.264,lemon);
        both(s=>{
          blade(sun,[0,.083,.201],[s*.194,.114,.139],[s*.378,.254,.036],.079);
          if(mid)blade(sun,[s*.166,-.034,.089],[s*.307,-.234,-.113],[s*.463,-.534,-.326],.123);
        });
        if(adult)jewel(snow,0,.251,.136,.068,.161);
      });
    }
    const plants=[sundial,maple,fern,pinecone,orange,iris,bells,bamboo,snapper,banyan,lotus,
      pagoda,cactus,pitcher,garnet,romanesco,nightbloom,maize,scalePine,morning,ginkgo];
    plants[dept]();
  }
};
