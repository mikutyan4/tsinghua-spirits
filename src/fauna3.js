'use strict';
globalThis.SpiritFamilies ??= {};
globalThis.SpiritFamilies[3] = {
  name:'水岸游灵',
  entries:[
    ['小舵鲨','定向锤鲨','巡航双髻鲨','锁航截击','#2877ac','尾巴偏了半度？等我游完这圈再调参数。'],
    ['滑翔鳐','掠水鳐','凌霄风翼鳐','贴浪破音','#485ac2','大礼堂上空风太急，借你半边翼挡风吧。'],
    ['疑灯鱼','追问鮟鱇','破夜寻真鮟','反例探照','#7241a2','灯下还有一片黑，正好藏着你的反例。'],
    ['小栈章','分线程章','八核运筹章','并行围捕','#a1346e','七只手在赶大作业，留一只抢夜宵。'],
    ['零钱贝','盈珠扇贝','金阙藏珠贝','珠玉满仓','#b25e1c','我把第一笔奖学金，藏在第三道壳纹里。'],
    ['小彩鳍','泼墨蓑鲉','万彩狮子鱼','七色飞白','#cc3d60','写生别动！我把晚霞借给尾鳍用一会儿。'],
    ['听波豚','回声豚','逐频白海豚','回波合鸣','#177ba2','六教的下课铃，绕过三座桥还听得清。'],
    ['落子蟹','换壳棋士','弈海寄居将','弃壳逆局','#34746e','先让你占了空壳，再看我这一步妙手。'],
    ['拳套虾','弹簧虾','破甲雀尾虾','蓄势寸拳','#bf472d','车间的测力计修好了吗？这次我只出一拳。'],
    ['石墩鳄','负梁鳄','铁脊架桥鳄','连跨封江','#727b37','踩稳我背上的横梁，赶早八还来得及。'],
    ['小涌鲸','引泉鲸','万泉瀚海鲸','九瀑齐开','#2679a7','万泉河涨了三寸，刚好够我翻个身！'],
    ['小卷螺','旋阶螺','回廊鹦鹉螺','千室回廊','#a86438','评图老师想进我的壳，得先走完螺旋楼梯。'],
    ['青绒兔','浮藻海兔','碧海净潮兔','清流漫卷','#188662','顺着荷塘捡了一路瓶盖，够摆一幅地图了。'],
    ['气泡鲀','滴定鲀','晶刺焰色鲀','临界沸腾','#a5489f','再多滴半滴试剂，我就得换个大烧杯啦！'],
    ['鳃芽螈','新生螈','绯冠再生螈','绽鳃重生','#cc4874','断掉的尾巴长回来了，实验记录再添一页。'],
    ['小角星','分形星','五重迭代星','无尽分枝','#674cb8','你数到第几层了？我又长了一圈小角。'],
    ['光点蜇','引力水母','星云冕水母','透镜星潮','#4657b6','把镜筒朝荷塘转一点，今晚能看见两片银河。'],
    ['小伏鳗','升压鳗','雷霆环流鳗','脉冲放电','#a76511','宿舍灯又熄了？我只能供一盏台灯哦。'],
    ['尺尖鱼','持衡旗鱼','裁浪剑旗鱼','一剑定分','#426296','在我落剑之前，浪花也有最后陈述的权利。'],
    ['快门豹','追拍海豹','头版闪光豹','全景连拍','#aa4349','别眨眼！你跳过水坑的样子能上校报封面。'],
    ['小篆驹','蘸墨海马','沧浪翰墨驹','长卷千涛','#775397','二校门的雪还没化，正好蘸一点写春联。']
  ],
  draw(q,dept){
    const {stage,adult,mid,tau,joint,both,ball,box,tuft,rod,ring,star,tail,pairWings,head,
      ink,night,white,ivory,gold,lemon,brass,aqua,blush,teal,leaf,red}=q;
    const ocean=0x14294e, sky=0x58d4ff, ice=0xb5f4ff, rose=0xe93067, jade=0x14bb98;
    const grow=adult?1:mid?.83:.65, gilt=[brass,gold,lemon], pearl=[0xafaad1,white,white];
    const {sin,cos}=Math;
    const rest={load:0,fire:0,hit:0,follow:0,p:0,r:0};
    // Retain the artist's coordinates while rotating around the anatomical pivot.
    function hinge(x,y,z,paint,pose){
      joint(x,y,z,x||y||z?()=>joint(-x,-y,-z,paint):paint,pose);
    }
    function fin(c,p,b,t,w,d=w*.4){
      tuft(c,[[...p,w*.55,d*.85],[...b,w,d],[...t,0]],9,5);
    }
    function jewel(c,x,y,z,s){
      tuft(c,[[x,y-s,z,0],[x,y,z,s*.65,s*.51],[x,y+s,z,0]],5,1);
      ball(white,x-.16*s,y+.14*s,z+.41*s,.11*s);
    }
    function gaze(x,y,z,s,c,slant=.32){
      const h=s*(adult?.61:mid?.72:.84);
      joint(0,y,z,()=>both(a=>{
        ball(ink,a*x,0,0,1.12*s,1.14*h,.53*s,a*slant);
        ball(white,a*x,-.03*h,.12*s,s,h,.5*s,a*slant);
        ball([c,ink],a*(x-.1*s),0,.37*s,.69*h,.97*h,.32*s,a*slant);
        ball(ink,a*(x-.13*s),.11*h,.52*s,.46*h,.69*h,.24*s);
        ball(white,a*(x-.13*s)-.2*s,.37*h,.74*s,.15*s);
        fin(ink,[a*(x-s),-h*.24,s*.28],[a*x,h*.88,s*.26],[a*(x+s*1.55),h*1.2,-.08*s],.17*s,.16*s);
      }),(g,t,{load,fire,hit}=rest)=>{
        const blink=Math.pow(Math.max(0,cos(t*1.89+dept*.17)),154);
        g.scale.y=(1-.94*blink)*(1-.29*load+.15*fire-.12*hit);
      });
    }
    // Fins are anchored at their roots so the body can bank independently.
    function flippers(c,w,y,z,span,up,back,r=.12){
      pairWings(w,y,z,a=>{
        fin(c,[0,0,0],[a*span*.53,up*.37,-back*.32],[a*span,up,-back],r,r*1.34);
        if(mid)fin(ice,[0,.01,.05],[a*span*.5,up*.4,r*.98-back*.3],[a*span*.9,up*.86,-back*.76],.02);
      },.16);
    }
    function fluke(c,y,z,flat=false,r=.49){
      tail(()=>{
        tuft(c,[[0,0,.12,.205],[0,.03,-.25,.125],[0,.12,-.47,.071]],13,4);
        both(a=>{
          const tip=r*grow*(flat||a>0?1:.77);
          fin(c,[0,.1,-.39],flat?[a*tip*.46,.19,-.49]:[0,.12+a*tip*.44,-.52],
            flat?[a*tip,.27,-.66]:[0,.12+a*tip,-.69],flat?.073:.063,.145);
        });
      },0,y,z,.33);
    }
    function shark(){
      const blue=[ocean,0x1568a8,0x419dca], span=.56*grow;
      ball(blue,0,.71,0,.342,.319,.677);
      ball(pearl,0,.594,.167,.31,.229,.593);
      fluke([ocean,0x287fc2,aqua],.695,-.45);
      flippers(blue,.25,.682,.04,.64*grow,-.223,.44);
      hinge(0,.923,0,()=>{
        fin([ocean,0x277bca,aqua],[0,.847,.024],[0,1.116,-.054],[0,1+grow*.55,-.22],.067,.221);
        fin([ice,aqua],[0,1.08,.14],[0,1.21,.084],[0,1+grow*.55,-.22],.024,.046);
      },(g,t,{load,fire,hit}=rest)=>{
        g.rotation.x=.06*cos(3*t)-.94*load+.34*fire-.29*hit;
        g.rotation.z=.16*sin(t*3.4)+.5*load-.44*fire;
      });
      both(a=>{
        for(let i=0;i<3;i++)rod(ocean,.013,[a*.298,.794,.223-.072*i],[a*.342,.713,.166-.072*i],[a*.315,.628,.188-.072*i]);
        rod(aqua,.012,[a*.329,.764,.024],[a*.254,.776,-.374],[a*.118,.755,-.611]);
      });
      head(.798,.488,()=>{
        ball(blue,0,0,.014,span+.17,.207,.289);
        ball(pearl,0,-.138,.062,.34,.143,.239);
        both(a=>{
          ball(blue,a*span,.011,.055,.187,.19,.242);
          if(mid)fin([aqua,white],[a*.11,.079,.261],[a*span*.55,.131,.229],[a*span,.17,.156],.033);
          if(adult){
            ring(aqua,a*span,.011,.088,.203,.202,.019);
            fin(gilt,[a*span,.137,0],[a*(span+.138),.262,-.072],[a*(span+.172),.447,-.23],.058);
          }
          for(let i=0;i<3;i++)fin(white,[a*(.06+.054*i),-.191,.302],[a*(.07+.054*i),-.224,.294],[a*(.081+.054*i),-.267,.276],.025);
        });
        ball(ink,0,-.192,.264,.209,.073,.047);
        gaze(span,.022,.277,.108,aqua);
        if(mid)jewel(gilt,0,.069,.3,.103);
      });
    }
    function ray(){
      const c=[0x1c1756,0x4049ba,0x66a9fe];
      ball(c,0,.788,0,.428,.219,.706);
      ball(ice,0,.717,.117,.343,.169,.6);
      pairWings(.261,.796,0,a=>{
        const w=.925*grow;
        hinge(0,0,0,()=>{
          tuft(c,[[0,0,0,.164,.488],[a*w*.394,.025,-.037,.124,.423],[a*w*.774,.18,-.097,.066,.188],[a*w,.43,-.234,0]],13,5);
          fin([white,aqua],[0,.032,.437],[a*w*.44,.098,.32],[a*w,.43,-.231],.039);
          if(mid)for(let i=0;i<stage+1;i++){
            const x=.12*i;
            fin([ocean,sky,white],[a*(.05+x),.13,-.03],[a*(.183+x),.14,-.251],[a*(.324+x),.204,-.728+.113*i],.059,.123);
          }
          for(let i=1;i<5;i++)ball(lemon,a*w*i*.167,.16+.007*i*i,.189-.048*i,.041-.004*i);
          for(let i=0;i<3;i++){
            const u=.44+.134*i;
            rod(ice,.011,[a*w*u,.134+.044*i,.17-.042*i],[a*w*(u+.087),.151+.053*i,.095-.063*i],[a*w*(u+.153),.141+.061*i,-.21-.029*i]);
          }
        },(g,t,{load,fire,hit,follow}=rest)=>{
          g.rotation.z=a*(.13*sin(3.9*t)-.78*load+.54*fire-.32*follow);
          g.rotation.y=a*(.55*load-.4*fire+.2*hit);
          g.rotation.x=-.38*fire;
        });
      },.24);
      tail(()=>{
        tuft([ocean,0x6154e3,aqua],[[0,0,0,.135],[.086,-.153,-.313,.054],[.268,-.172,-.639,.033],[.38,.099,-.882,0]]);
        if(adult)both(a=>fin(gilt,[.23,-.16,-.583],[.31+a*.079,-.114,-.718],[.38+a*.16,.104,-.87],.05));
      },0,.8,-.481);
      head(.802,.443,()=>{
        ball(c,0,0,.006,.373,.19,.284);
        both(a=>fin([ocean,0x373886,sky,white],[a*.263,-.069,.051],[a*.345,.018,.324],[a*.203,.261,.51],.079,.101));
        gaze(.159,.045,.241,.089,gold);
        if(mid)fin([sky,white],[0,.099,.174],[0,.218,.055],[0,.455,-.366],.042,.135);
        if(adult)both(a=>fin(gilt,[a*.089,.115,.13],[a*.206,.222,-.006],[a*.353,.36,-.315],.053));
      });
    }
    function angler(){
      const c=[0x281038,0x592887,0xb256cb];
      ball(c,0,.733,-.114,.529,.507,.573);
      flippers([night,0x952cc0,blush],.412,.619,-.044,.45,.219,.345);
      fluke(c,.71,-.454);
      head(.74,.128,()=>{
        ball(c,0,0,0,.505,.507,.438);
        ball(0x1f0e32,0,-.125,.341,.418,.28,.145);
        ring([0xc64582,rose,0xf29da2],0,-.128,.375,.404,.279,.039);
        both(a=>{
          for(let i=0;i<5;i++){
            const t=.19+.285*i,x=.394*sin(t),y=.27*cos(t);
            fin(ivory,[a*x,-.128-y,.379],[a*x*.9,-.128-y*.81,.444],[a*x*.76,-.128-y*.32,.508],.034,.025);
            fin(white,[a*x,-.128+y,.379],[a*x*.9,-.128+y*.81,.444],[a*x*.76,-.128+y*.39,.508],.034,.025);
          }
          if(mid)fin([night,0x934899,blush],[a*.308,.206,-.054],[a*.45,.421,-.085],[a*.61,.667,-.348],.104,.139);
          if(adult)for(let i=0;i<3;i++)ball(aqua,a*(.48-.023*i),.07-.098*i,.094+i*.033,.035);
        });
        gaze(.256,.193,.331,.126,lemon);
        joint(0,.373,.023,()=>{
          tuft([night,0xa42eaf,blush],[[0,0,0,.077],[-.119,.261,.099,.046],[.045,.387,.38,.039],[.162,.334,.559,.031],[.052,.185,.611,.026]]);
          hinge(.05,.144,.61,()=>{
            ball([gold,lemon,white],.05,.144,.61,mid?.108:.071);
            if(adult)ring(gold,.05,.144,.61,.167,.167,.012);
            ring(lemon,.05,.144,.61,.13,.13,.011);
            for(let i=0;i<4;i++)ball(ice,.05+.13*cos(i*tau/4),.144+.13*sin(i*tau/4),.61,.022);
            ball(white,.025,.176,.61+(mid?.099:.067),.025);
          },(g,t,{load,fire,hit,p}=rest)=>{
            g.scale.setScalar(1+.067*sin(t*5)+.69*load+.29*fire+.36*hit);
            g.rotation.z=.27*t+tau*p;
          });
        },(g,t,{load,fire,hit}=rest)=>{
          g.rotation.y=.31*sin(2*t)+.73*load-.34*fire;
          g.rotation.x=-.39*load+.34*fire-.13*hit;
        });
      });
    }
    function octopus(){
      const c=[0x56104c,0xa62465,0xf36487];
      for(let i=0;i<4;i++)both(a=>{
        const u=(i+.5)*Math.PI/4,x=sin(u)*a,z=cos(u),rise=i===2?.622*grow:i===1?.244:0;
        joint(x*.18,.454,z*.18,()=>{
          tuft([0xa82763,0x6a195f,rose,blush],[[0,0,0,.145],[x*.22,-.223,z*.22,.108],[x*.456,-.357+rise*.356,z*.456,.081],
            [x*.639,-.294+rise,z*.639,.053],[x*.555,-.179+rise,z*.555+.094,0]],10,5);
          for(let j=0;j<3;j++)ball(ivory,x*(.368+.08*j),-.383+rise*(.2+.15*j),z*(.369+.08*j)+.034,.039);
          if(adult&&i===2){
            box(ink,x*.59,rise-.12,z*.58,.242,.246,.064);
            if(a>0)box(aqua,x*.59,rise-.12,z*.58+.039,.034,.155,.02);
            else ring(aqua,x*.59,rise-.12,z*.58+.04,.055,.071,.016);
          }
          for(let j=0;j<3;j++){
            const k=.2+j*.072;
            ball(blush,x*k,-.294-j*.048+rise*k*.43,z*k+.053,.027);
          }
        },(g,t,{load,fire,hit,follow,p}=rest)=>{
          const wave=sin(3*t+i);
          // Keep the front pair under the eyes while the rear arms flank the target.
          g.rotation.z=a*((.062+.058*rise)*wave+.52*load+(.13+.073*i)*fire+.14*hit-.13*follow);
          g.rotation.y=a*(.12*wave+.46*load-(.18+i*.193)*fire+.28*hit);
          g.rotation.x=-.056*wave-(.17+.076*i+.072*cos(tau*p+i))*fire;
        });
      });
      head(.796,.044,()=>{
        ball(c,0,.096,-.031,.426,.537,.372,0,-.33);
        ball(c,0,-.169,.111,.339,.271,.336);
        gaze(.182,-.106,.382,.117,aqua);
        ring(blush,0,-.262,.44,.061,.046,.022);
        if(mid){
          ring(ocean,0,.172,-.047,.43,.361,.047,true);
          for(let i=-2;i<=2;i++)box(i%2?aqua:lemon,.107*i,.167,.366-.012*i*i,.059,.097,.04);
        }
        if(adult)for(let i=-2;i<=2;i++)fin([ink,ocean,aqua],[i*.111,.32,-.202],[i*.133,.531,-.239],[i*.212,.882-.081*Math.abs(i),-.33],.073,.08);
      });
    }
    function scallop(){
      const shell=[0x8e2740,0xfb6847,ivory];
      joint(0,.226,-.255,()=>{
        const n=4+stage;
        for(let i=-n;i<=n;i++){
          const t=i*1.15/n,x=.894*sin(t)*grow,y=.39+.858*cos(t)*grow;
          tuft(i%2?shell:gilt,[[0,0,0,.123,.088],[x*.55,y*.566,-.144,.158,.13],[x,y,-.082,.127,.108],[x*1.1,y+.129,0,0]]);
          if(mid)ball(pearl,x,y,.028,.048);
          if(adult&&!(i%2))jewel(gilt,x*1.091,y+.111,.003,.129);
        }
        for(let i=-n;i<=n;i++){
          const u=i*1.15/n;
          rod(ivory,.014,[.23*grow*sin(u),.26,-.026],[.47*grow*sin(u),.21+.49*grow*cos(u),-.004],[.894*grow*sin(u),.39+.858*grow*cos(u),.033]);
        }
      },(g,t,{load,fire,hit}=rest)=>{
        g.rotation.x=-.09+.07*cos(2*t)+.62*load-.53*fire+.26*hit;
      });
      for(let i=-4;i<=4;i++){
        const t=i*.361;
        ball(shell,.512*sin(t),.215,-.105+.431*cos(t),.16,.137,.321,0,-.326,t);
      }
      for(let i=-3;i<=3;i++){
        const u=i*.392;
        ball(pearl,.442*sin(u),.371,-.07+.461*cos(u),.047+.01*(i%2===0));
      }
      head(.664,.168,()=>{
        ball([0xac663f,0xf6c786,white],0,0,0,.379,.351,.337);
        gaze(.159,.017,.294,.096,brass);
        if(mid)jewel([brass,red,blush],0,.211,.275,.106);
      });
      if(adult)both(a=>tail(()=>{
        ring(gold,0,0,0,.125,.125,.034);box(brass,0,0,0,.161,.161,.058,.785);
        star(lemon,0,0,.044,.087);
      },a*.737,.53,.301));
    }
    function lionfish(){
      const c=[0x8b124f,rose,0xff834e],palette=[rose,0xff792d,lemon,0x3bc397,sky,0x9057dc,0xdf2b8d];
      ball(c,0,.775,-.037,.347,.449,.554);
      for(let i=-2;i<=2;i++)ball(i%2?white:rose,0,.775,i*.159,.366-.016*i*i,.475-.021*i*i,.064,0,-.25);
      for(let i=-2;i<=2;i++)fin([rose,blush,white],[0,1.04,i*.156],[0,1.274,i*.16-.055],[0,1.19+.512*grow-.043*i*i,i*.206-.19],.061,.078);
      fluke([rose,white,rose],.783,-.411);
      pairWings(.216,.717,.112,a=>{
        for(let i=0;i<3+2*stage;i++){
          const t=i*2.136/(2+2*stage)-1.047;
          const x=cos(t)*grow*.932,y=sin(t)*grow*.797;
          hinge(0,0,0,()=>{
            fin([ink,palette[i],ivory,palette[i]],[0,0,0],[a*x*.576,y*.537,-.184],[a*x,y,-.521],.122,.069);
            rod(white,.012,[0,0,0],[a*x*.5,y*.48,-.076],[a*x,y,-.52]);
            ball(palette[i],a*x*.829,y*.814,-.366,.042);
            ball(white,a*x*.829,y*.814,-.337,.022);
          },(g,u,{load,fire,hit,p}=rest)=>{
            g.rotation.z=a*(.046*sin(3*u+i)-t*.7*load+.158*t*fire+.15*hit);
            g.rotation.y=a*(.18*load-.66*fire-.23*fire*sin(2*tau*p-i));
          });
        }
      },.11);
      head(.778,.376,()=>{
        ball(c,0,0,0,.333,.35,.261);
        both(a=>{
          fin([ivory,red,ivory],[a*.12,.143,.146],[a*.26,.253,.123],[a*.414,.467,-.109],.061);
          if(mid)fin([red,white,red],[a*.101,-.146,.126],[a*.192,-.356,.186],[a*.26,-.578,.068],.057);
        });
        gaze(.169,.038,.216,.097,aqua);
        ball(ivory,0,-.103,.246,.106,.054,.063);
      });
    }
    function dolphin(){
      const c=[0x1374af,0x47ccec,ice];
      tuft(c,[[0,.986,.43,.341],[0,.869,.101,.359],[0,.619,-.254,.273],[0,.421,-.385,.161]],16);
      ball(pearl,0,.743,.158,.273,.414,.226,0,.754);
      fluke(c,.423,-.349,true,.63);
      flippers(c,.276,.797,.122,.48,-.236,.387);
      fin([ocean,sky],[0,.981,-.113],[0,1.154,-.182],[0,1.406,-.496],.059,.16);
      head(1.038,.385,()=>{
        ball(c,0,0,0,.376,.326,.371);
        ball(pearl,0,-.139,.268,.243,.131,.342);
        ball(c,0,-.069,.313,.197,.092,.337);
        gaze(.22,.024,.289,.089,teal);
        both(a=>{
          if(mid){
            ball(ocean,a*.347,.049,.011,.061,.157,.122);
            ball(gold,a*.39,.049,.011,.039,.107,.083);
            fin([teal,sky],[a*.34,.119,0],[a*.429,.242,-.054],[a*.545,.405,-.212],.046);
          }
        });
        for(let i=0;i<=stage;i++)joint(0,-.12-i*.042,.732+i*.107,()=>{
          const r=.099+i*.064;
          ring(i%2?gold:aqua,0,0,0,r,r,.015);
          both(a=>ball(white,a*r,0,0,.021));
        },(g,t,{load,fire,hit,p}=rest)=>{
          g.position.z=.732+i*.107+.024*sin(4*t-i)-.065*load+(.14+i*.09)*fire;
          g.scale.setScalar(1+.09*cos(4*t-i)-.32*load+(.76+.28*sin(p*tau*2-i))*fire+.32*hit);
        });
      });
    }
    function hermit(){
      const c=[0x052d43,teal,jade];
      hinge(0,.77,-.204,()=>{
        ball([ink,0x165957,0x0f9786],0,.771,-.204,.552,.613,.484);
        for(let i=0;i<stage+1;i++){
          const y=1.117+i*.201;
          ball(i%2?pearl:[night,ink],0,y,-.214,.516-.116*i,.237,.434-.104*i);
          ring(gold,0,y,-.214,.516-.116*i,.436-.104*i,.019,true);
        }
        if(adult)jewel(gilt,0,1.775,-.214,.167);
        for(let i=-2;i<=2;i++){
          const u=i*.472;
          ball(i%2?ivory:ink,.514*sin(u),.972,-.204+.453*cos(u),.073);
        }
      },(g,t,{load,fire,hit,follow,p}=rest)=>{
        g.position.y=.77+.023*cos(2*t)-.097*load+.35*fire+.13*hit;
        g.rotation.z=.043*sin(2*t)+.24*load-.23*follow;
        g.rotation.y=tau*p;
      });
      both(a=>{
        for(let i=-1;i<=1;i++)tuft(c,[[a*.266,.354,i*.218,.107],[a*(.641-.066*i*i),.327,i*.237,.084],[a*(.724-.066*i*i),.021,i*.283,0]],8,2);
      });
      pairWings(.391,.476,.306,a=>{
        const col=a===1?pearl:[ink,night,0x483770];
        rod(c,.085,[0,0,0],[a*.279,.043,.156]);
        ball(col,a*.318,.178,.168,.209,.248,.167);
        both(b=>fin(col,[a*.315,.261,.171],[a*.314+b*.107,.394,.171],[a*.322+b*.045,.588,.244],.084,.094));
        if(mid)ring(gold,a*.318,.161,.334,.105,.105,.019);
      },.23);
      head(.526,.313,()=>{
        ball(c,0,0,0,.372,.27,.336);
        both(a=>ball(jade,a*.183,.169,.167,.141,.183,.123));
        gaze(.189,.189,.269,.104,gold);
        jewel(gilt,0,.104,.31,.072);
      });
    }
    function mantis(){
      const c=[0x04696b,0x23bca5,lemon];
      for(let i=0;i<6;i++)ball(i%2?c:[night,0x3763a0,sky],0,.204+i*.13,.126-.64*(1-i/5)**2,.211+.021*i,.168,.263);
      both(a=>{
        for(let i=0;i<3;i++)fin([teal,sky,rose],[0,.184,-.46],[a*.16*(i+1),.163,-.65+i*.116],[a*.241*(i+1),.326,-.927+i*.148],.124,.063);
        for(let i=0;i<3;i++)rod(brass,.033,[a*.15,.566-i*.116,.096],[a*.398,.393-i*.108,.073],[a*.356,.22-i*.09,.248]);
      });
      pairWings(.234,.703,.099,a=>{
        const x=.427*grow;
        rod([teal,leaf,gold],.104,[0,0,0],[a*.249,-.232,.101],[a*x,.015,.301]);
        joint(a*x,.015,.227,()=>{
          rod(teal,.072,[0,0,0],[0,.022,.158]);
          for(let j=0;j<3;j++)ring(j===1?teal:gold,0,.007*j,.05*j,.077,.077,.015);
        },(g,t,{fire,hit}=rest)=>{g.scale.z=1+(a===1?2.88*fire+1.12*hit:hit)});
        hinge(a*x,.015,.301,()=>{
          ball([0x98164b,red,0xff9221],a*x,.151,.351,.269*grow,.319*grow,.246*grow);
          if(mid)ring(gold,a*x,.129,.353,.22*grow,.219*grow,.04,true);
          if(adult)for(let i=-1;i<=1;i++)jewel(gilt,a*x+.129*i,.169,.576-.032*i*i,.097);
          ball([red,blush],a*(x-.137*grow),.104,.43,.101*grow,.135*grow,.127*grow);
        },(g,t,{load,fire,hit,follow}=rest)=>{
          const thrust=a===1?.51*fire+.21*hit-.15*load:.21*hit-.12*fire;
          g.position.z=.301+thrust+.025*cos(3*t+a);
          g.rotation.x=.12*sin(3*t+a)-.59*load+.77*fire-.24*follow;
          g.rotation.z=a*(.21*load-.49*fire);
        });
      },.28);
      head(1.031,.138,()=>{
        ball(c,0,0,0,.369,.258,.294);
        both(a=>{
          ball(c,a*.223,.172,.101,.167,.216,.148);
          tuft([red,gold],[[a*.089,-.049,.234,.032],[a*.362,.078,.361,.021],[a*.618,.651*grow,.042,0]]);
          if(mid)fin([teal,leaf,lemon],[a*.169,.021,-.088],[a*.371,.234,-.227],[a*.49,.69,-.431],.128);
        });
        gaze(.226,.19,.233,.124,rose);
      });
    }
    function crocodile(){
      const c=[0x324135,0x67813d,0xadc542];
      ball(c,0,.477,-.068,.449,.325,.653);
      both(a=>both(b=>{
        ball(c,a*.406,.242,b*.327,.172,.239,.203);
        for(let i=-1;i<=1;i++)fin(ivory,[a*.43+.08*i,.12,b*.327],[a*.46+.08*i,.083,b*.327+.167],[a*.47+.104*i,.037,b*.327+.259],.047);
      }));
      tail(()=>tuft(c,[[0,0,0,.232],[.271,-.083,-.378,.183],[.661,.136,-.477,.123],[.893,.59,-.33,0]],12),0,.495,-.549);
      both(a=>{
        for(let i=-2;i<=1;i++)jewel([teal,leaf],a*.199,.781,-.077+i*.204,.206);
        if(mid){
          rod(brass,.049,[a*.328,.583,-.594],[a*.379,1.134,-.199],[a*.379,.713,.243]);
          if(adult)for(let i=-2;i<=1;i++)rod(gold,.024,[a*.383,.638,i*.221],[a*.379,1.067-.064*i*i,i*.221]);
        }
      });
      if(adult)for(let i=-2;i<=1;i++)joint(0,1.111-.078*(i+.6)**2,i*.227,()=>{
        box([brass,gold],0,0,0,.884,.087,.204);
        both(a=>ball(lemon,a*.381,.041,0,.032));
      },(g,t,{load,fire,p}=rest)=>{
        g.position.y=1.111-.078*(i+.6)**2-.09*load+fire*(.17+.11*cos(p*tau-i));
      });
      head(.619,.437,()=>{
        ball(c,0,.017,0,.44,.303,.313);
        hinge(0,-.112,.016,()=>{
          ball(ivory,0,-.134,.273,.354,.107,.394);
          ball(rose,0,-.092,.335,.271,.081,.289);
          both(a=>{for(let i=0;i<3;i++)jewel(ivory,a*.292,-.062,.32+i*.092,.077)});
        },(g,t,{load,fire,hit}=rest)=>{
          g.rotation.x=.072+.054*cos(t*2.45)+.51*load+.21*fire-.061*hit;
        });
        ball(c,0,-.017,.244,.358,.136,.429);
        both(a=>{
          for(let i=0;i<4;i++)jewel(white,a*(.058+.078*i),-.111,.652-.013*i*i,.071);
          ball(ocean,a*.143,.074,.533,.039,.028,.063);
          ball(c,a*.231,.179,.074,.16,.187,.181);
        });
        gaze(.228,.19,.237,.12,gold);
      });
    }
    function whale(){
      const c=[0x172650,0x215fb9,0x4fc8fd];
      ball(c,0,.69,.011,.563,.486,.776);
      ball(pearl,0,.539,.167,.508,.349,.646);
      for(let i=-2;i<=2;i++)rod(sky,.013,[i*.118,.547,.813-.019*i*i],[i*.12,.351,.723-.021*i*i],[i*.107,.191+.01*i*i,.163]);
      fluke(c,.79,-.557,true,.648);
      flippers([ocean,0x278ae9,white],.44,.672,.097,.601*grow,.238,.19,.142);
      gaze(.337,.782,.604,.101,aqua);
      rod(ink,.019,[-.323,.652,.649],[0,.616,.801],[.323,.652,.649]);
      ring(ocean,0,1.166,.056,.129,.08,.029,true);
      both(a=>{for(let i=0;i<4;i++)ball(ice,a*(.559-.014*i*i),.701+.041*i,.064-.113*i,.039-.005*i)});
      joint(0,1.111,.056,()=>{
        for(let i=-stage-2;i<=stage+2;i++){
          const x=i*.169,y=.353+.194*stage-.022*i*i;
          tuft([0x1484df,aqua,white],[[0,0,0,.049],[x*.477,y,-.071,.047],[x,y-.076,.016,.026],[x*1.1,y-.182,.052,0]]);
          ball(ice,x*1.104,y-.198,.052,.035,.064,.035);
        }
      },(g,t,{load,fire,hit,follow}=rest)=>{
        g.scale.y=.92+.11*sin(4*t)-.62*load+.71*fire+.32*hit-.13*follow;
        g.scale.x=1-.46*load+.39*fire+.25*hit;
        g.rotation.x=.064*cos(4*t)+.68*fire-.26*hit;
      });
      if(adult)both(a=>fin(gilt,[a*.138,.952,.353],[a*.289,1.116,.261],[a*.477,1.259,.083],.057));
    }
    function nautilus(){
      const shell=[0xaf522b,0xffac59,ivory], c=[0x824137,0xdd754a,ivory];
      hinge(0,.942,-.201,()=>{
        ball(shell,0,.942,-.201,.62,.657,.344);
        const spiral=[];
        for(let i=0;i<=54;i++){
          const t=i*.226,r=.026+i*.011;
          spiral.push([r*cos(t),.942+r*sin(t),-.209+.387*Math.sqrt(1-r*r/.41),.024+i*.0011]);
          if(mid&&i>24&&i%2===0){
            const u=r-.172;
            rod(i%4?ivory:brass,.034,[u*cos(t),.942+u*sin(t),-.173+.376*Math.sqrt(1-u*u/.41)],spiral[i].slice(0,3));
          }
        }
        tuft([brass,gold,white],spiral,8,2);
        if(adult)for(let i=-3;i<=3;i++){
          const t=i*.412,x=sin(t),y=cos(t);
          fin([brass,0xe99240,ivory],[x*.462,.942+y*.505,-.221],[x*.658,.942+y*.654,-.238],[x*.93,.942+y*.941,-.329],.126,.104);
          jewel([ocean,aqua],x*.658,.942+y*.654,-.122,.073);
        }
        for(let i=8;i<54;i+=4){
          const [x,y,z,w]=spiral[i];
          ball(i%8?ice:lemon,x,y,z+w,.026);
        }
      },(g,t,{load,fire,p,follow}=rest)=>{
        g.rotation.z=.093*sin(t*1.83)-.57*load+tau*p+.26*follow;
        g.rotation.y=.083*cos(t*2.1)-.35*fire;
      });
      head(.572,.298,()=>{
        ball(c,0,0,0,.371,.293,.306);
        gaze(.181,.015,.267,.1,teal);
        both(a=>{
          for(let i=0;i<4;i++)tuft(c,[[a*.13,-.123,.106,.083],[a*(.16+.098*i),-.36+.051*i,.322,.054],
            [a*(.18+.135*i),-.414+.027*i*i,.52-.051*i,.03],[a*(.116+.125*i),-.309+.029*i*i,.612-.055*i,0]]);
        });
      });
    }
    function seaSlug(){
      const c=[0x026d6a,0x42ba75,0xb9ef72];
      ball(c,0,.224,-.04,.429,.214,.747);
      ball(pearl,0,.149,-.022,.399,.121,.789);
      pairWings(.212,.267,-.032,a=>{
        for(let i=0;i<3+stage;i++){
          const x=.256+.079*i,y=.846*grow-.029*(i-1)**2,z=.298-.196*i;
          fin(i%2?[teal,leaf,lemon]:[ocean,jade,ice],[0,0,z],[a*x*.56,y*.476,z-.15],[a*x,y,z-.347],.19,.137);
          rod(ice,.011,[a*x*.416,y*.327,z+.004],[a*x*.635,y*.61,z-.089],[a*x,y,z-.347]);
          if(adult)ball(gold,a*x,y,z-.347,.041);
        }
      },.115);
      head(.551,.405,()=>{
        ball([0x66c8b1,white,ice],0,0,0,.343,.348,.302);
        both(a=>{
          const h=.841*grow;
          hinge(a*.127,.182,-.07,()=>{
            tuft(c,[[a*.127,.182,-.07,.057],[a*.241,.409,-.17,.104],[a*.231,h,-.261,.044],[a*.188,h+.154,-.254,0]]);
            for(let i=0;i<=stage;i++)fin([teal,leaf,lemon],[a*.196,.348+.139*i,-.159],[a*.341,.417+.139*i,-.16],[a*.399,.576+.139*i,-.209],.042);
            for(let i=0;i<3;i++)ball(ice,a*.217,.404+(h-.39)*.273*i,-.073-.032*i,.029);
          },(g,t,{load,fire,hit,follow}=rest)=>{
            g.rotation.x=.112*cos(t*2.1+a)-.7*load+.76*fire-.28*follow;
            g.rotation.z=a*(.13*sin(t*3)+.16*load-.41*hit);
          });
          fin(c,[a*.159,-.107,.048],[a*.318,-.089,.061],[a*.516,.081,-.057],.093);
        });
        gaze(.156,.014,.266,.089,teal,.19);
        if(mid)jewel([teal,leaf],0,.159,.283,.087);
      });
    }
    function puffer(){
      const c=[0x361854,0x9022a9,0xe658be],r=.452+.068*stage;
      fluke(c,.699,-.34);
      flippers([ink,rose,blush],r-.075,.617,-.008,.404,-.198,.083);
      head(.858,.026,()=>{
        hinge(0,0,0,()=>{
          ball(c,0,0,0,r,r,r);
          ball(pearl,0,-r*.349,r*.217,r*.833,r*.689,r*.808);
          for(let j=-1;j<=1;j++){
            const n=8+stage*3;
            for(let i=0;i<n;i++){
              const u=(i+.5*j)*tau/n,x=sin(u),y=cos(u);
              const p=s=>[s*x,s*y,s*j*.75];
              const h=(j?.788:1)*r;
              const end=p(h+.138+.044*stage);
              fin([night,j?rose:0x953ac9,j?blush:aqua],p(h*.84),p(h*1.044),end,.074,.068);
              if(adult&&!j&&i%2===0)ball(aqua,...end,.042);
            }
          }
          gaze(.41*r,.101*r,.913*r,.121,lemon);
          ring(0xf89462,0,-.183*r,1.063*r,.094,.069,.03);
          both(a=>{
            for(let j=0;j<3;j++)ball(rose,a*(.42+.106*j)*r,-r*.27,r*(.857-.053*j),.027);
          });
        },(g,t,{load,fire,hit,follow}=rest)=>{
          const swell=1+.035*cos(3.6*t)+.32*load-.15*fire+.12*hit-.061*follow;
          g.scale.set(swell,swell,1+.61*(swell-1));
        });
        if(mid){
          const bubbles=[[.213,.913,.049,.08],[.414,1.081,.03,.061],[.59,.897,.04,.052]];
          for(const [x,y,z,s] of bubbles.slice(0,1+stage))ball([0x397cb1,aqua,white],x,y,z,s);
          if(adult)rod(white,.014,...bubbles.map(p=>p.slice(0,3)),bubbles[0].slice(0,3));
        }
      });
    }
    function axolotl(){
      const c=[0xd56e99,0xffc7ca,white], gill=[0x8f1447,rose,blush];
      ball(c,0,.441,-.027,.291,.342,.58);
      both(a=>both(b=>{
        const x=a*.382,z=b*.314;
        tuft(c,[[a*.188,.463,z,.107],[a*.362,.267,z-.077,.088],[x,.088,z,.079]]);
        for(let i=-1;i<=1;i++)rod(blush,.029,[x,.094,z],[x+.062*i,.034,z+.131]);
      }));
      tail(()=>{
        tuft(c,[[0,0,0,.206],[.24,-.074,-.349,.134],[.595,.107,-.452,.081],[.781,.532,-.384,0]]);
        fin(gill,[0,.062,0],[.428,.216,-.322],[.768,.734,-.429],.177);
      },0,.41,-.412);
      head(.746,.379,()=>{
        ball(c,0,0,0,.444,.318,.339);
        pairWings(.329,.056,0,a=>{
          for(let i=-1;i<=1;i++){
            const u=.776*i+.235,x=cos(u)*.613*grow,y=sin(u)*.713*grow;
            hinge(0,0,0,()=>{
              fin(gill,[0,0,0],[a*x*.602,y*.542,-.071],[a*x,y,-.192],.069,.053);
              for(let j=0;j<2+stage;j++)both(b=>{
                const k=.193+j*.153;
                fin([rose,blush,ivory],[a*x*k,y*k,-.067],[a*(x*(k+.146)-b*.086*sin(u)),y*(k+.15)+b*.087*cos(u),-.066],
                  [a*(x*(k+.233)-b*.124*sin(u)),y*(k+.189)+b*.136*cos(u),-.092],.027);
              });
              ball(ivory,a*x,y,-.192,.039);
            },(g,t,{load,fire,hit,p}=rest)=>{
              g.rotation.z=a*(.082*sin(3.4*t+i)-.59*i*load+.24*i*fire+.17*hit);
              g.rotation.y=a*(.45*load-.38*fire);
              g.scale.setScalar(1+(.17+.063*cos(tau*p-i))*fire);
            });
          }
        },.095);
        gaze(.21,.028,.289,.106,rose,.21);
        rod(ink,.012,[-.077,-.066,.335],[0,-.082,.34],[.077,-.066,.335]);
        if(adult)for(let i=-1;i<=1;i++)jewel(gilt,.112*i,.289-.049*i*i,.111,.134-.041*i*i);
      });
    }
    function starfish(){
      const c=[0x362050,0x6437ce,0xca7bff];
      joint(0,.925,0,()=>{
        for(let i=0;i<5;i++){
          const t=i*tau/5;
          const p=(r,d,z=0)=>[r*sin(t)+d*cos(t),r*cos(t)-d*sin(t),z];
          fin(c,p(.042,0),p(.409,0,-.082),p(.932,.11,.014),.203,.164);
          fin(gilt,p(.301,0,.109),p(.498,.011,.076),p(.873,.089,.017),.039,.021);
          if(mid)both(a=>{
            fin([0x7935a2,0xee85ca,white],p(.466,0,-.071),p(.588,.173*a,-.079),p(.689,.344*a,-.078),.088,.08);
            if(adult)both(b=>fin(gilt,p(.567,.132*a,-.073),p(.616+.078*b,.213*a,-.074),p(.628+.171*b,.281*a,-.101),.049));
          });
          if(adult)jewel([0xb24188,blush],...p(.943,.106,.016),.089);
          for(let k=0;k<3;k++)ball(ivory,...p(.344+k*.103,.081,.083-k*.016),.028-.004*k);
        }
      },(g,t,{load,fire,hit,p,r}=rest)=>{
        g.rotation.z=.167*sin(t*2.1)-.73*load+tau*(p+r);
        g.rotation.y=.128*cos(t*2.3)+.57*fire;
        g.scale.setScalar(1-.26*load+.22*fire+.09*hit);
      });
      head(.919,.049,()=>{
        ball(c,0,0,0,.351,.349,.173);
        ring(gold,0,0,.119,.304,.301,.019);
        gaze(.147,.008,.164,.094,gold);
        star(gold,0,.193,.153,.086);
      });
    }
    function jelly(){
      const c=[0x341875,0x5744ac,0x649dff,ice];
      for(let i=0;i<4;i++)both(a=>{
        const x=a*(.065+.103*i);
        joint(x,.991,.081-.081*i,()=>{
          const h=.93-.062*i;
          tuft(i%2?[0x7842d8,0x689aea,aqua]:[night,0xd17adf,ice],[[0,0,0,.078],[a*.092,-h*.378,.018,.055],[a*.058,-h*.683,.158,.041],[a*.263,-h*.938,.17,.024],[a*.338,-h*.746,.221,0]]);
          for(let k=0;k<3;k++)ball(ice,a*(.089+k*.079),-h*(.758+k*.087),.17,.029-.004*k);
        },(g,t,{load,fire,hit,follow}=rest)=>{
          g.rotation.z=a*(.197*sin(t*2.61+i)-.28*load+.55*fire+.31*hit);
          g.rotation.x=.161*cos(t*2+i)-.74*fire+.29*follow;
          g.scale.y=1-.31*load-.15*hit;
        });
      });
      head(1.176,0,()=>{
        ball(c,0,.054,0,.557,.449,.492);
        ball(ocean,0,-.124,0,.609,.149,.534);
        ring(aqua,0,-.171,0,.603,.524,.019,true);
        for(let i=0;i<12;i++){
          const t=i*tau/12;
          ball(c,.522*sin(t),-.171,.438*cos(t),.149,.106,.147);
          ball(white,.476*sin(t),.167,.422*cos(t),.028);
        }
        gaze(.224,.005,.456,.108,aqua);
        if(mid){
          hinge(0,.286,0,()=>{
            ring(gold,0,.286,0,.71,.569,.015,true);
            ball(rose,.689,.286,.129,.083);
          },(g,t,{p,fire}=rest)=>{g.rotation.y=t*1.06+p*tau;g.rotation.x=.32*fire});
        }
        if(adult){
          ring([0x6da6fc,aqua],0,.036,-.177,.792,.79,.019);
          star(gold,0,.826,-.159,.122);
          both(a=>ball(aqua,a*.792,.036,-.174,.057));
        }
      });
    }
    function eel(){
      const c=[0x19314c,0x144475,0x20639f];
      const path=[[0,1.328,.226,.186],[-.351,1.098,.011,.194],[-.392,.771,-.279,.171],
        [0,.577,-.459,.148],[.542,.376,-.196,.143],[.463,.168,.277,.126],[0,.111,.591,.103],[-.581,.214,.393,.08]];
      tuft(c,path,14,7);
      hinge(0,.577,-.459,()=>{
        rod(gold,.036,...path.map(([x,y,z,w])=>[x,y+w*.521,z+w*.791]));
        for(let i=1;i<path.length-1;i++){
          const [x,y,z,w]=path[i];
          fin(gilt,[x,y,z],[x*1.188,y+w,z],[x*1.388,y+w*2.036,z-.161],.088,.065);
        }
        for(const [x,y,z,w] of path.slice(1)){
          ball(white,x,y+w*.52,z+w*.79,.046);
        }
      },(g,t,{load,fire,hit,p}=rest)=>{
        g.scale.x=1+.038*sin(t*3.8)+.117*load+(.32+.094*cos(tau*3*p))*fire+.13*hit;
      });
      tail(()=>tuft([ocean,gold,lemon],[[0,0,0,.089],[-.303,.303,-.117,.059],[-.151,.339,-.161,.044],[-.412,.833,-.317,0]],6,1),-.565,.21,.402);
      head(1.351,.248,()=>{
        ball(c,0,0,0,.36,.286,.401);
        ball(ivory,0,-.127,.171,.296,.173,.354);
        ball(c,0,-.048,.223,.31,.13,.328);
        gaze(.198,.057,.331,.109,lemon);
        both(a=>{
          const x=.314*a;
          fin([brass,lemon],[a*.181,.148,0],[x,.268,-.094],[a*.531,.419,-.238],.081,.064);
          if(mid)tuft(gilt,[[x,0,.015,.061],[a*.568,.084,-.059,.091],[a*.483,-.118,-.071,.052],[a*.832,.027,-.108,0]],6,1);
          if(adult)tuft([gold,lemon,white],[[x,.18,-.031,.039],[a*.616,.412,-.223,.033],[a*.555,.227,-.251,.038],[a*.971,.562,-.427,0]],5,1);
        });
      });
    }
    function swordfish(){
      const c=[0x212543,0x205496,sky];
      ball(c,0,.733,-.037,.268,.324,.627);
      flippers([night,0x3452ad,ice],.199,.683,.023,.625*grow,.131,.381,.086);
      fluke([ocean,0x4269aa,sky],.74,-.468);
      for(let i=0;i<3+stage;i++){
        const z=.218-.178*i,h=1.159+.707*grow-.124*i;
        fin(i%2?[ocean,0x3078c6,aqua]:[ink,0x3152a1,sky],[0,.836,z],[0,(h+.86)*.5,z-.095],[0,h,z-.287],.064,.174);
        rod(gold,.016,[0,.976,z+.051],[0,h,z-.287]);
      }
      head(.759,.369,()=>{
        ball(c,0,0,0,.281,.243,.315);
        ball(pearl,0,-.088,.134,.227,.144,.23);
        gaze(.172,.044,.241,.092,gold);
        const tip=.765+.338*stage;
        hinge(0,0,.264,()=>{
          tuft([brass,gold,ivory],[[0,0,.264,.082],[0,.044,.526,.061],[0,.22,tip,0]],5,3);
          for(let j=0;j<3+stage;j++)box(ocean,0,.101+.025*j,.538+(tip-.55)*j/(4+stage),.071-.009*j,.023,.018);
          ring(gilt,0,0,.303,.094,.094,.021);
        },(g,t,{load,fire,hit,follow}=rest)=>{
          g.rotation.x=.053*sin(t*2.57)-.91*load+.22*fire-.31*follow;
          g.rotation.y=.47*load-.26*fire+.17*hit;
          g.scale.z=1+.21*fire;
        });
        if(mid)both(a=>{
          fin(gilt,[a*.124,.148,.125],[a*.273,.231,.041],[a*.49,.285,-.13],.045);
          if(adult){
            rod(gold,.015,[a*.412,.26,-.057],[a*.478,-.113,-.053]);
            ball([brass,gold],a*.479,-.111,-.047,.136,.039,.111);
          }
        });
      });
    }
    function seal(){
      const c=[0x272d54,0x495584,0x818cb1];
      ball(c,0,.506,-.165,.398,.428,.649,0,.677);
      ball(pearl,0,.491,.073,.326,.409,.339);
      both(a=>{
        fin(c,[a*.084,.219,-.504],[a*.312,.124,-.713],[a*.58,.25,-.816],.13,.161);
        hinge(a*.261,.597,.079,()=>{
          fin(c,[a*.261,.597,.079],[a*.449,.298,.266],[a*.671,.053,.473],.114,.152);
          for(let i=0;i<3;i++)rod(ice,.01,[a*.53,.216,.4],[a*(.613-.026*i),.104+.027*i,.478]);
        },(g,t,{load,fire,hit}=rest)=>{
          g.rotation.x=-.084-.082*cos(2.3*t+a)-.91*load-.85*fire-.54*hit;
          g.rotation.y=-a*(.52*load+.67*fire+.41*hit);
        });
      });
      head(1.032,.198,()=>{
        ball(c,0,0,0,.42,.388,.371);
        both(a=>{
          ball(pearl,a*.089,-.139,.316,.143,.106,.127);
          for(let i=0;i<3;i++)rod(ivory,.009,[a*.158,-.116-i*.026,.419],[a*.427,-.059-.078*i,.497]);
        });
        ball(ink,0,-.081,.421,.083,.051,.042);
        gaze(.205,.049,.312,.095,sky,.21);
        if(adult){
          ball([0x81214a,red],0,.282,-.012,.431,.184,.363,-.224);
          ball(ink,0,.256,.249,.361,.039,.214,-.142);
          star(gold,0,.373,.332,.084);
        }
      });
      ring(rose,0,.736,.163,.32,.294,.063,true);
      if(mid){
        hinge(0,.486,.394,()=>{
          box(ink,0,.486,.494,.491,.279,.173);
          ball(ocean,0,.477,.599,.136,.136,.129);
          ring(gold,0,.477,.661,.131,.13,.018);
          ball([0x377dc4,aqua],0,.477,.694,.094,.094,.045);
          box(white,.154,.597,.583,.122,.052,.037);
          if(adult)star(lemon,.152,.602,.641,.125);
          box(rose,-.161,.635,.492,.084,.043,.064);
          ring(aqua,0,.477,.727,.072,.072,.012);
          ball(white,-.033,.503,.735,.021);
        },(g,t,{load,fire,hit,p}=rest)=>{
          g.rotation.y=.11*sin(t*2.4)+.38*load+.39*fire*sin(tau*p*2);
          g.position.y=.486+.084*load+.076*fire-.025*hit;
          g.position.z=.394+.13*fire-.038*hit;
        });
      }
    }
    function seahorse(){
      const c=[0x311e5e,0x7051b5,0x61bcdb];
      tail(()=>{
        tuft(c,[[0,0,0,.122],[.222,-.235,-.083,.109],[.538,-.223,-.011,.083],[.593,.043,.051,.067],[.427,.132,.065,.052],[.329,.018,.082,.042],[.44,-.047,.064,0]],12,6);
      },0,.365,-.199);
      tuft(c,[[0,.343,-.197,.133],[-.096,.594,.004,.223],[-.097,.864,.057,.292],[0,1.166,-.072,.184],[0,1.397,.048,.184]],15);
      ball(ivory,-.054,.76,.171,.193,.323,.187,0,.291);
      for(let i=0;i<4;i++)rod(brass,.012,[-.173,.611+.088*i,.287],[0,.581+.088*i,.321],[.1,.606+.088*i,.261]);
      pairWings(.15,.796,-.088,a=>{
        for(let i=0;i<2+stage;i++)fin(i%2?[night,0x8748bc,ice]:gilt,[0,.127,0],[a*.261,.189-.109*i,-.136],[a*(.566-.047*i),.437-.218*i,-.374],.078,.074);
        if(a===1){
          tuft(c,[[0,.035,.072,.074],[.203,-.014,.238,.043],[.416,-.089,.271,.071]]);
          hinge(.416,-.086,.278,()=>{
            rod(brass,.033,[.348,-.39,.311],[.552,.424,.194]);
            ring(gold,.416,-.086,.278,.073,.067,.015,true);
            fin([white,ivory,ink],[.542,.393,.196],[.596,.552,.171],[.593,.861,.16],.092,.084);
            ring(gold,.55,.423,.194,.062,.062,.019,true);
            for(let k=-1;k<=1;k++)fin([ivory,ink],[.585,.525,.223],[.591+k*.033,.679,.221],[.593+.053*k,.838-.072*k*k,.169],.025);
          },(g,t,{load,fire,hit,follow,p}=rest)=>{
            g.rotation.z=.123*sin(t*2.7)+.77*load-.46*fire+.41*hit;
            g.rotation.x=-.56*load+1.03*fire+.49*hit-.32*follow;
            g.rotation.y=.42*fire*sin(tau*p);
            g.scale.setScalar(grow);
          });
        }
      },.119);
      head(1.383,.088,()=>{
        ball(c,0,0,0,.33,.296,.327);
        tuft(c,[[0,-.097,.143,.177],[0,-.143,.373,.097],[0,-.166,.526,.074]]);
        ring(gold,0,-.167,.526,.079,.079,.018);
        gaze(.178,.016,.265,.093,gold);
        both(a=>{
          fin([night,0x8063ce,sky],[a*.133,.146,-.029],[a*.259,.26,-.134],[a*.334,.473,-.281],.079,.067);
          if(mid)tuft(gilt,[[a*.104,-.116,.238,.024],[a*.369,-.16,.366,.018],[a*.52,-.027,.247,.011],[a*.475,.058,.133,0]]);
        });
        if(adult)for(let i=-1;i<=1;i++)fin([ink,night,ice],[i*.097,.179,.031],[i*.088,.376,-.046],[i*.188,.669-.129*i*i,-.403],.083,.086);
      });
    }
    const species=[shark,ray,angler,octopus,scallop,lionfish,dolphin,hermit,mantis,crocodile,
      whale,nautilus,seaSlug,puffer,axolotl,starfish,jelly,eel,swordfish,seal,seahorse];
    if([3,4,7,8,9,12,14,19].includes(dept))species[dept]();
    else joint(0,0,0,species[dept],(g,t)=>{
      g.position.y=.044+.043*sin(t*2.4+dept);
      g.rotation.z=.054*cos(t*2.4);
    });
  }
};
