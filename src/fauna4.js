'use strict';
globalThis.SpiritFamilies ??= {};
globalThis.SpiritFamilies[4] = {
  name:'花圃虫族',
  entries:[
    ['折臂螳','校准刀螳','碧刃捕风螳','闭环双斩','#148267','落叶还在半空，我的刀已经替它选好了落点。'],
    ['竹节蜓','侧飞蜓','长空箭尾蜓','四翼急停','#1b81b7','航模队的同学，想学倒着飞就跟紧我！'],
    ['一步蠖','曲尺蠖','九曲问天蠖','寸步穷追','#9363bc','从老馆量到新馆，怎么回程多出一寸？'],
    ['点点蛛','布线跳蛛','织网八目蛛','全网搜捕','#5164be','紫荆楼的网又断了？等我吐根丝补上。'],
    ['酿蜜仔','满仓蜜蜂','琥珀金库蜂','蜜罐分红','#b96a16','开学存一勺花蜜，期末连罐子都能吃掉。'],
    ['粉翅仔','晕彩蝶','流霞凤尾蝶','蝶翼拓彩','#c63d87','大草坪上别追我，翅膀上的水彩还没干！'],
    ['小鸣蝉','调频蝉','长夏振音蝉','叠波长吟','#167e8e','这棵白杨只收得到一个台，整天都在播夏天。'],
    ['小弈螋','双策螋','黑白弈尾螋','双钳将军','#824b9a','请猜我会出哪把钳子，猜完了我再选。'],
    ['卡尺甲','铸钳甲','赤铜锹形王','咬合破甲','#b64828','谁把游标卡尺落在工坊了？正好配我这副牙。'],
    ['搬砖蚁','举梁蚁','架岳擎天蚁','起梁镇岳','#905437','搭桥还差最后一跨，快把我身后那队叫来！'],
    ['踏波黾','分水黾','青岚踏浪黾','六点回澜','#217caa','万泉河上没画跑道，我用脚尖画六条。'],
    ['碎瓦虫','砌壳石蛾','千塔负城蛾','叠石成城','#92704d','评图怎么还没轮到我？屋顶都长青苔了。'],
    ['叶片虫','拟枝虫','翠影叶虫','万叶隐踪','#388341','这一袋都是落叶，除了左上角正在求救的我。'],
    ['紫滴蝎','显色蝎','焰晶琉璃蝎','变色尾焰','#9848aa','等尾尖从紫变成金，这堂实验课就下课啦。'],
    ['绒毛蚕','抽丝蚕','月华长尾蛾','破茧流光','#19896e','春天写在桑叶上，翻过一页我就长出翅膀。'],
    ['星点甲','对称瓢虫','七曜星瓢甲','七点连星','#c63a4b','盯着我左边数了半天，第七个点在正中间。'],
    ['蹬腿仔','蓄力蝗','弹道飞天蝗','抛物线飞跃','#71932a','先算好落点再起跳，我上次跳进了别人窗台。'],
    ['火节虫','导电蜈蚣','雷脊百足将','百足奔雷','#af6217','实验楼停电那晚，我的每双鞋都闪闪发亮。'],
    ['角盾蝽','持印盾蝽','明律玄盾卫','立盾封印','#974363','在我的盾上签个字，答应过的事就得做到。'],
    ['长鼻仔','探镜象甲','独家长焦象','焦点追击','#c44e31','别紧张，我只想拍你拿到录取信的那一秒。'],
    ['小书蠹','蘸墨衣鱼','三毫行草客','银毫疾书','#556aa0','旧书里那行小字，是我用尾巴写的批注。']
  ],
  draw(q,dept){
    const {stage,adult,mid,tau,joint,both,ball,box,tuft,rod,ring,star,tail,pairWings,head,
      ink,night,white,ivory,gold,lemon,brass,aqua,teal,leaf,red}=q;
    const {sin,cos}=Math, size=[.63,.82,1][stage];
    const blue=0x195ebf, ice=0xb5fcff, cyan=0x36caff, navy=0x132748, lime=0xcffa42,
      rose=0xf02a78, ruby=0x89133e, amber=0xff6816, jade=0x19c789, violet=0x7736bd;
    const gilt=[brass,gold,lemon], pearl=[0x83accc,ice,white], steel=[ink,0x405575,0x9aafcf];

    const rest={load:0,fire:0,hit:0,follow:0,p:0,r:0};
    // Retain the artist's coordinates while rotating around the anatomical pivot.
    function hinge(x,y,z,paint,pose){
      joint(x,y,z,x||y||z?()=>joint(-x,-y,-z,paint):paint,pose);
    }
    function blade(s,c,start,shoulder,tip,w,d=w*.45){
      const p=([x,y,z],r,h)=>[s*x,y,z,r,h];
      tuft(c,[p(start,w*.5,d*.67),p(shoulder,w,d),p(tip,0,0)],10,4);
    }
    function crystal(c,x,y,z,r,h=r){
      tuft(c,[[x,y-h,z,0],[x,y,z,r,r*.63],[x,y+h,z,0]],6,1);
    }
    function gaze(x,y,z,r,c,tilt=.39){
      const flat=[0,3,6,8,13,17,18].includes(dept);
      const h=r*(flat?.86:1)*(adult?.71:mid?.86:1);
      const pupil=[2,4,10,11,14,15,19].includes(dept)?.47:.25;
      joint(0,y,z,()=>both(s=>{
        const a=s*tilt;
        ball(ink,s*x,0,0,1.19*r,1.26*h,.69*r,a);
        ball([c,c,white],s*x,0,.21*r,r,h,.59*r,a);
        ball(ink,s*(x-.11*r),0,.68*r,pupil*r,.74*h,.16*r,a*.41);
        ball(white,s*(x-.11*r)-.23*r,h*.37,r*.78,r*.18);
        blade(s,ink,[x-r,-.22*h,.36*r],[x,1.02*h,.35*r],[x+1.49*r,1.66*h,0],.19*r);
      }),(g,t,{load,fire,hit}=rest)=>{
        const blink=Math.pow(Math.max(0,cos(t*1.78+dept)),158);
        g.scale.y=(1-.95*blink)*(1-.32*load+.11*fire-.08*hit);
      });
    }
    function feelers(x,y,z,h,spread,c,club=.045){
      both(s=>{
        const b=x+spread*size,v=h*size;
        hinge(s*x,y,z,()=>{
          rod([ink,ink,c],.021,[s*x,y,z],[s*(x+spread*.28),y+v*.55,z-.045],[s*b,y+v,z-.12]);
          if(club)ball(c,s*b,y+v,z-.12,club,club*1.56,club,-s*.69);
        },(g,t,{load,fire,hit}=rest)=>{
          g.rotation.x=.121*cos(t*3.61+s)-.49*load+.54*fire;
          g.rotation.z=s*(.092*sin(t*3.31)-.22*load+.226*hit);
        });
      });
    }
    function mask(c,iris,w=.3,h=.23,d=.23){
      ball(c,0,0,0,w,h,d);
      if(dept===5){
        // Coiled proboscis.
        rod(gilt,.015,[0,-.06,.122],[0,-.137,.213],[.031,-.201,.242],[.088,-.193,.242],[.069,-.155,.243],[.042,-.168,.245]);
      }else if([4,11,14,15].includes(dept)){
        both(s=>ball(ivory,.125*w*s,-.41*h,.777*d,.191*w,.163*h,.221*d));
        rod(ink,.009,[-.087*w,-.505*h,.955*d],[0,-.55*h,.96*d],[.087*w,-.505*h,.955*d]);
      }else if([8,9,13,17].includes(dept)){
        both(s=>blade(s,[ink,iris],[w*.38,-.42*h,d*.43],[w*.446,-.726*h,d*.858],[w*.072,-.766*h,d*1.238],w*.146,.052));
      }else if(dept===18||dept===10||dept===12){
        blade(1,[ink,iris],[0,-.126*h,.798*d],[0,-.501*h,.975*d],[0,-1.07*h,d],.295*w,.062);
      }else if(dept===2){
        rod(ink,.011,[-.036,-.105,.232],[0,-.087,.241],[.036,-.105,.232]);
      }else{
        both(s=>blade(s,[ink,white],[w*.38,-.44*h,d*.43],[w*.42,-.72*h,d*.81],[w*.17,-1.11*h,d*.95],w*.129,.042));
      }
      gaze(.594*w,.006,d*.746,w*.353,iris);
      if(mid&&![2,4,11,14,15].includes(dept))crystal(iris,0,h*.44,d*.89,.114*w,.35*h);
    }
    // The tibia narrows to a single contact point. Each pair braces at a
    // different angle, with chitin plates over the articulated upper legs.
    function leg(s,c,from,knee,to,r=.057){
      const p=([x,y,z])=>[x*s,y,z];
      const [x,y,z]=knee,[u,v,d]=to;
      rod(ink,r*.75,p(from),p(knee));
      ball(c,s*x,y,z,r*1.2);
      tuft([c,ink],[[s*x,y,z,r],[s*(x*.39+u*.61),y*.39+v*.61,z*.39+d*.61,r*.67],[s*u,v,d,.011]],8,2);
      if(adult)blade(s,c,[x,y,z],[x+.055,y+.041,z],[x+.096,y+.101,z-.05],r*.71);
    }
    function walk(c,y,w,z,n=3,r=.057){
      both(s=>{for(let i=0;i<n;i++){
        const a=i-(n-1)*.5,b=Math.abs(a);
        leg(s,c,[w*.56,y,z+a*.244],[w+.22-.035*b,y+.074,z+a*.391],[w+.43-.089*b,0,z+a*.582],r);
      }});
    }
    function fists(s,c,y,z,x=.26){
      rod(ink,.05,[.14*s,y,z-.11],[s*x,y-.123,z],[s*x,y-.22,z+.103]);
      ball(c,s*x,y-.212,z+.096,.082,.1,.085);
    }
    function membrane(s,c,x,y,z,w){
      const a=x*size,b=y*size;
      tuft(c,[[0,0,0,.041,.031],[s*a*.42,b*.4,z*.32,w*.74,.042],
        [s*a*.82,b*.81,z*.79,w,.035],[s*a,b,z,.01,.008]],11,4);
      rod([navy,cyan],.014,[0,0,.036],[s*a*.62,b*.61,z*.53+.045],[s*a,b,z]);
      if(mid)for(const t of [.52,.73])rod(navy,.011,[s*a*(t-.19),b*(t-.19),z*(t-.25)+.033],
        [s*(a*t-.52*w*b),b*t+.76*w*a,z*(t-.065)+.042]);
    }
    function hover(fn,h=.16){
      joint(0,h,0,fn,(g,t)=>{g.position.y=h+.058*sin(t*3.71);g.rotation.z=.038*cos(t*3.61)});
    }
    function mantis(){
      const c=[0x125043,0x159753,lime];
      walk(teal,.4,.245,-.16,2);
      ball(c,0,.457,-.215,.263,.219,.53,0,.21);
      tuft(c,[[0,.42,.041,.158],[0,.785,.187,.114],[0,1.116,.282,.16]]);
      both(s=>{
        blade(s,c,[.1,.601,.076],[.179,.723,-.31],[.11,.771,-.934],.115,.168);
        if(mid)blade(s,[jade,lime],[.1,.58,.214],[.17,.74,.29],[.24,.92,.198],.081);
        joint(s*.124,.871,.23,()=>{
          rod(teal,.058,[0,0,0],[s*.337,-.242,.049]);
          blade(s,c,[.314,-.214,.034],[.496,.05,.149],[.55,.492*size,.244],.121,.083);
          hinge(s*.538,.397*size,.205,()=>{
            blade(s,pearl,[.538,.397*size,.205],[.414,.198*size,.279],[.232,-.167,.376],.075);
            blade(s,[aqua,white],[.529,.372*size,.259],[.396,.18*size,.311],[.232,-.167,.376],.028);
            ball(brass,.538*s,.397*size,.205,.073);
            ball(lemon,.538*s,.397*size,.267,.034);
          },(g,t,{load,fire,hit,follow}=rest)=>{
            g.rotation.x=.067*sin(3*t+s)+.29*load-1.29*fire-.43*hit+.23*follow;
            g.rotation.z=s*(.26*load-.47*fire);
          });
          if(mid)for(let i=0;i<=stage;i++)blade(s,lime,[.41+.046*i,-.031+.101*i,.169],
            [.369+.046*i,-.061+.101*i,.181],[.324+.046*i,-.107+.101*i,.182],.03);
        },(g,t,{load,fire,hit,p}=rest)=>{
          const cut=fire*(.81+.19*s*sin(tau*p));
          g.rotation.x=.14*sin(2.8*t+s)-.7*load+.74*cut+.31*hit;
          g.rotation.y=s*(.38*load-1.16*cut-.68*hit);
          g.rotation.z=s*(.46*load-.68*cut+.12*hit);
        });
      });
      head(1.146,.312,()=>{
        tuft(c,[[0,-.253,.088,.055],[0,.035,0,.334,.224],[0,.179,-.016,.189,.14],[0,.215,-.05,.01]]);
        gaze(.212,.021,.147,.124,lime,.49);
        feelers(.1,.134,0,.359,.249,lime,.022);
        if(adult)blade(1,gilt,[0,.062,.19],[0,.238,.085],[0,.434,-.053],.085);
      });
    }
    function dragonfly(){
      const c=[navy,blue,cyan];
      hover(()=>{
        ball(c,0,.703,0,.211,.229,.365);
        both(s=>{for(let i=0;i<3;i++){
          const z=.206-i*.168,y=.67-i*.048;
          rod(navy,.029,[.12*s,y,z],[.25*s,y-.087,z],[.218*s,y-.196,z+.12]);
          blade(s,[blue,cyan],[.218,y-.19,z+.115],[.197,y-.22,z+.174],[.134,y-.23,z+.248],.037);
        }});
        tail(()=>{
          for(let i=0;i<4+stage;i++){
            const r=.111-.009*i;
            ball(i%2?c:[navy,cyan,aqua],0,-i*.086,-i*.17,r,r,.146,0,-.46);
          }
          if(mid)both(s=>blade(s,[blue,ice],[0,-.33,-.65],[.083,-.407,-.801],[.198,-.483,-1.03],.064));
        },0,.669,-.248,.24);
        pairWings(.102,.805,0,s=>{
          both(a=>joint(0,0,0,()=>{
            const x=(a>0?1.124:1.03),y=a>0?.621:-.169,z=a>0?-.166:-.505;
            membrane(s,a>0?[blue,aqua,ice]:[navy,cyan,ice],x,y,z,a>0?.137:.166);
            if(adult)ball(navy,s*(a>0?.949:.867),a>0?.521:-.141,a>0?-.099:-.371,.078,.036,.021,s*a*.48);
            for(let i=0;i<3;i++){
              const u=.34+.156*i;
              rod(white,.011,[s*x*size*(u+.04),y*size*u+.066,z*u+.066],
                [s*x*size*(u+.14),y*size*(u+.14),z*(u+.14)+.043]);
            }
          },(g,t,{load,fire,hit,follow}=rest)=>{
            g.rotation.z=s*a*(.115*sin(13*t)+.31*load-.21*fire+.16*follow);
            g.rotation.y=s*(.56*load-.64*fire+.39*hit);
            g.rotation.x=a*(.29*cos(13*t)+.87*fire);
          }));
        },.241);
        head(.825,.307,()=>{
          ball(c,0,0,0,.268,.173,.177);
          both(s=>{ball([teal,jade,aqua],s*.211,.044,-.014,.156,.171,.162);
            if(mid)blade(s,ice,[.18,.134,-.018],[.265,.211,-.113],[.35,.28,-.336],.057)});
          gaze(.211,.047,.129,.119,aqua);
          ball(ice,0,-.076,.175,.101,.058,.054);
        });
      },.283);
    }
    function inchworm(){
      const c=[0x432060,violet,0xdc98ff], arch=.563+.119*stage;
      // A continuous arched back, bounded by the front pair and rear prolegs.
      const pts=[[0,.104,-.529,.108],[0,.278,-.437,.197],[0,arch,-.165,.202],
        [0,arch+.12,.058,.196],[0,.523,.294,.195],[0,.287,.41,.19],[0,.254,.559,.182],
        [0,.592,.706,.181],[0,.921,.636,.18]];
      hinge(0,.212,.117,()=>{
        tuft(c,pts,14,5);
        for(let i=1;i<8;i++){
          const [,y,z]=pts[i];
          both(s=>ball(i%2?lemon:rose,.183*s,y,z,.04,.065,.071));
          if(mid&&i<5)crystal(i%2?gilt:pearl,0,y+.16,z,.096,.096+stage*.04);
        }
        for(let i=1;i<7;i++){
          const [,y,z]=pts[i];
          both(s=>rod(ivory,.012,[s*.172,y-.05,z-.075],[s*.196,y-.073,z],[s*.169,y-.055,z+.07]));
        }
      },(g,t,{load,fire,hit}=rest)=>{
        const arch=.036*cos(t*2.46)+.23*load-.21*fire+.16*hit;
        g.scale.y=1+arch;
        g.scale.z=1-.58*arch;
        g.position.z=.117+.087*fire;
      });
      both(s=>{for(const z of [-.473,.486,.646])ball(night,.116*s,.097,z,.118,.102,.1)});
      hinge(0,.212,.117,()=>{
        head(.947,.653,()=>{
          mask(c,lemon,.318,.279,.252);feelers(.135,.145,.01,.29,.127,gold);
          if(adult){
            rod(gilt,.037,[0,.184,0],[0,.3,.031],[.125,.413,.033],[.055,.548,.021],[-.116,.508,.025],[-.124,.44,.033]);
            ball(lemon,0,.128,.237,.058);
          }
        });
      },(g,t,{load,fire,hit}=rest)=>{
        const arch=.036*cos(t*2.46)+.23*load-.21*fire+.16*hit;
        g.position.y=.212+.735*arch;
        g.position.z=.117+.087*fire-.311*arch;
      });
    }
    function spider(){
      const c=[navy,0x344689,0x7984ff];
      both(s=>{
        for(let i=0;i<4;i++){
          const a=i-1.5,b=Math.abs(a),z=-.034+a*.244;
          hinge(.225*s,.421,z,()=>{
            leg(s,blue,[.225,.421,z],[.622-.035*b,.495,-.034+a*.391],[.832-.089*b,0,-.034+a*.582],.055);
            ball(cyan,s*(.622-.035*b),.507,-.034+a*.391+.041,.038);
            if(i===3)rod(ice,.011,[.586*s,.442,.549],[.664*s,.094,.773]);
          },(g,t,{load,fire,hit,p}=rest)=>{
            const reach=i>1?1:.2;
            g.rotation.z=s*reach*(.048*sin(3*t+i)+.63*load+.21*fire+.16*hit);
            g.rotation.y=s*(.05*cos(3*t+i)-(.64+.15*cos(p*tau-i))*fire*reach+.12*load);
            g.rotation.x=-reach*(.56*fire+.33*hit);
          });
        }
      });
      tail(()=>{
        ball(c,0,0,0,.425,.417,.477);
        for(let i=-stage-1;i<=stage+1;i++){
          const a=i*.73;
          crystal(i%2?aqua:rose,.39*sin(a),.405*cos(a),0,.068,.071);
        }
        if(adult)both(s=>{
          for(let i=-1;i<=1;i++)rod(aqua,.013,[0,.421-.048*Math.abs(i),i*.206],
            [s*.235,.353-.065*Math.abs(i),i*.216],[s*.373,.197-.07*Math.abs(i),i*.126]);
          rod(cyan,.014,[s*.129,.264,.331],[s*.235,.349,0],[s*.177,.271,-.338]);
        });
      },0,.663,-.299,.125);
      head(.562,.32,()=>{
        ball(c,0,0,0,.396,.283,.31);
        gaze(.144,.034,.268,.132,cyan,.21);
        both(s=>{
          for(let i=0;i<3;i++)ball([violet,rose,white],s*(.299+.033*i),.112-.078*i,.187-.047*i,.054-.007*i);
          blade(s,pearl,[.09,-.137,.208],[.142,-.235,.281],[.088,-.347,.359],.072);
          if(mid)blade(s,c,[.21,.164,.018],[.321,.223,.014],[.512,.328,-.085],.082);
        });
      });
    }
    function bee(){
      const honey=[0xc44e0c,gold,lemon];
      hover(()=>{
        tail(()=>{
          for(let i=0;i<5;i++){
            const r=.31-.012*(i-1)**2;
            ball(i%2?ink:honey,0,-i*.064,-i*.147,r,r,.166,0,-.41);
          }
          blade(1,ink,[0,-.243,-.627],[0,-.345,-.78],[0,-.457,-.943],.076,.098);
        },0,.592,-.023,.165);
        pairWings(.113,.801,-.089,s=>{
          membrane(s,pearl,.649,.793,-.319,.215);
          if(mid)membrane(s,[gold,ivory,white],.604,.277,-.339,.137);
        },.237);
        ball(ink,0,.668,.196,.27,.263,.244);
        both(s=>{
          fists(s,ink,.565,.122,.256);fists(s,brass,.496,-.097,.243);
          hinge(.213*s,.735,.213,()=>{
            rod(ink,.052,[.213*s,.735,.213],[.346*s,.463,.39],[.241*s,.39,.55]);
            ball(honey,s*.245,.404,.523,.086);
          },(g,t,{load,fire,hit}=rest)=>{
            g.rotation.x=.059*cos(3*t)+.34*load-.67*fire+.19*hit;
          });
        });
        hinge(0,.735,.213,()=>{
          tuft(honey,[[0,.152,.539,.143],[0,.314,.535,.234],[0,.471,.529,.169]],6);
          ring(brass,0,.462,.529,.174,.174,.034,true);
          if(mid)star(white,0,.312,.753,.127);
          ball([amber,gold,lemon],0,.464,.529,.169,.065,.161);
          for(let i=-1;i<=1;i++)ball(gold,i*.084,.404+.013*i,.687-.021*i*i,.037,.072-.022*i,.035);
          ring(gold,0,.191,.535,.166,.166,.018,true);
        },(g,t,{load,fire,hit}=rest)=>{
          g.rotation.x=.059*cos(3*t)+.34*load-.67*fire+.19*hit;
        });
        head(.922,.349,()=>{
          mask(honey,teal,.322,.264,.26);
          feelers(.158,.17,0,.314,.153,gold,.052);
          if(adult)for(let i=-1;i<=1;i++)crystal(gilt,.083*i,.264,.093,.069,.163-.044*Math.abs(i));
        });
      });
    }
    function butterfly(){
      const c=[navy,violet,rose];
      hover(()=>{
        tuft(c,[[0,.145,-.113,0],[0,.447,-.076,.105],[0,.708,.023,.085],[0,.872,.066,.142]]);
        pairWings(.064,.744,0,s=>{
          const w=size;
          hinge(0,0,0,()=>{
            tuft([navy,violet,rose,amber],[[0,0,0,.102,.053],[s*.448*w,.368*w,-.113,.335*w,.069],
              [s*.896*w,.587*w,-.182,.248*w,.041],[s*1.076*w,.937*w,-.247,0]],14);
            for(let i=0;i<3;i++)rod(navy,.018,[0,0,.027],[s*(.433+.088*i)*w,(.575-.192*i)*w,-.04],
              [s*(.737+.145*i)*w,(.701-.139*i)*w,-.124]);
            if(adult)for(let i=0;i<3;i++)ball([gold,lemon,white],s*(.606+.15*i),.633-i*.089,-.074-i*.019,.041,.061,.017,-.54*s);
            for(let i=0;i<3;i++){
              const x=.433+.138*i;
              ball(i===1?rose:ivory,s*x*w,(.261+.088*i)*w,-.016-.02*i,.049*w,.096*w,.023,-s*.64);
            }
          },(g,t,{load,fire,hit}=rest)=>{
            g.rotation.y=s*(.27*cos(4.9*t)+.93*load-.6*fire+.28*hit);
            g.rotation.z=s*(.139*sin(4.9*t)+.19*fire);
          });
          hinge(0,0,0,()=>{
            tuft([navy,blue,aqua],[[0,0,0,.124,.041],[s*.438*w,-.174*w,-.071,.268*w,.063],
              [s*.721*w,-.268*w,-.16,.186*w,.031],[s*.966*w,-.437*w,-.263,0]],12);
            if(mid){
              blade(s,[blue,rose],[.48*w,-.223*w,-.112],[.594*w,-.434*w,-.091],[.482*w,-.797*w,-.047],.094);
              ball(ink,s*.57*w,-.21*w,-.021,.137*w,.124*w,.029);
              star(gold,s*.57*w,-.21*w,.011,.123*w);
            }
            rod(ice,.012,[.189*s*w,-.105*w,.03],[.45*s*w,-.378*w,-.062],[.901*s*w,-.397*w,-.218]);
          },(g,t,{load,fire,hit,follow}=rest)=>{
            g.rotation.y=s*(.22*cos(4.9*t-.85)+.54*load-.44*fire+.33*hit);
            g.rotation.z=s*(.08*sin(4.9*t-.85)+.41*load-.26*fire-.15*follow);
          });
        },.102);
        both(s=>{for(let i=0;i<3;i++)rod(navy,.024,[s*.051,.765-i*.116,.049],[s*(.186+.036*i),.617-.115*i,.152],[s*.093,.571-.127*i,.253])});
        head(.961,.107,()=>{
          mask(c,aqua,.206,.177,.162);feelers(.083,.127,.057,.34,.226,rose,.038);
          if(adult)crystal(gilt,0,.182,.047,.054,.147);
        });
      },.21);
    }
    function cicada(){
      const c=[navy,teal,aqua];
      walk(navy,.38,.216,-.047);
      tuft(c,[[0,.518,.378,.164],[0,.455,-.049,.299],[0,.437,-.68,0]]);
      pairWings(.178,.629,.004,s=>{
        blade(s,[teal,cyan,ice],[0,0,0],[.334,.268,-.443],[.544,.755*size,-1.016*size],.254,.112);
        for(let i=0;i<=stage;i++)rod(navy,.014,[0,.006,.029],[s*(.178+.086*i),.258-.064*i,-.221],[s*.48,.649*size,-.824*size]);
      },.104);
      head(.674,.301,()=>{
        ball(c,0,0,0,.442,.252,.241);
        gaze(.272,.019,.176,.105,amber);
        both(s=>{
          hinge(.431*s,.057,-.03,()=>{
            ball(gilt,s*.431,.057,-.03,.085,.197,.192);
            if(mid)for(let i=0;i<stage;i++){
              const x=.529+.096*i,r=.201+i*.059;
              const arc=[];
              for(let j=-6;j<=6;j++)arc.push([s*(x+.072*cos(j*.36)),.04+r*sin(j*.36),r*cos(j*.36),.023-.0018*Math.abs(j)]);
              tuft([ice,aqua,ice],arc,7,1);
            }
            for(let j=-2;j<=2;j++)rod(navy,.013,[s*.47,.057+.053*j,.107],[s*.506,.057+.053*j,.047]);
          },(g,t,{load,fire,hit,p}=rest)=>{
            const buzz=fire*(.69+.31*sin(tau*6*p));
            g.scale.setScalar(1+.054*cos(t*5.1)-.23*load+.48*buzz+.25*hit);
            g.rotation.y=-s*(.36*load+.68*fire);
          });
        });
        for(let i=-1;i<=1;i++)crystal(gilt,i*.075,.088+.031*(1-Math.abs(i)),.218,.034,.075);
        blade(1,ink,[0,-.09,.18],[0,-.182,.21],[0,-.281,.207],.06);
      });
    }
    function earwig(){
      walk(night,.343,.218,.093);
      ball([ink,night,violet],0,.394,.09,.259,.214,.474);
      tail(()=>{
        for(let i=0;i<4;i++)ball(i%2?night:steel,0,.146*i,-.116*i,.204-.015*i,.176,.188);
        both(s=>{
          const c=s>0?pearl:steel;
          hinge(s*.079,.456,-.342,()=>{
            tuft(c,[[s*.079,.456,-.342,.116],[s*.332*size,.364+.35*size,-.322,.118,.08],[s*.298*size,.316+.644*size,-.16,.083,.05],
              [s*.048,.291+.871*size,-.011,0]]);
            if(mid)blade(s,s>0?navy:white,[.29*size,.344+.44*size,-.284],[.196*size,.367+.468*size,-.217],[.104,.431+.46*size,-.19],.059);
            if(adult)ball(s>0?ink:white,s*.315,.705,-.219,.054);
            for(let i=0;i<3;i++)ball(s>0?ink:ivory,s*(.294+.016*i)*size,.39+(.29+.074*i)*size,-.226+.026*i,.028);
          },(g,t,{load,fire,hit,follow}=rest)=>{
            g.rotation.z=s*(.053*sin(t*2.5)-.64*load+.095*fire+.074*hit-.23*follow);
            g.rotation.x=.083*cos(t*2.5)-.38*load+.97*fire+.34*hit;
          });
        });
        if(adult)crystal(gilt,0,.861,-.161,.076,.114);
      },0,.401,-.21,.192);
      head(.463,.449,()=>{
        mask([navy,violet,0xac82ed],lemon,.276,.196,.186);
        feelers(.156,.133,0,.184,.269,gold,.025);
        both(s=>blade(s,s>0?steel:pearl,[.115,.12,.015],[.184,.165,.08],[.304,.249,.029],.068));
      });
    }
    function stag(){
      const c=[0x68172c,0xd54517,amber];
      walk(brass,.418,.321,-.111,3,.085);
      ball(ink,0,.477,-.119,.411,.278,.62);
      both(s=>{
        ball(c,.192*s,.599,-.218,.229,.224,.473,-s*.12);
        if(mid)blade(s,gilt,[.299,.642,-.063],[.389,.675,-.326],[.271,.635,-.65],.027,.07);
      });
      head(.631,.341,()=>{
        mask(steel,amber,.389,.236,.286);
        both(s=>{
          const a=.816*size;
          hinge(.268*s,-.038,.08,()=>{
            tuft([ink,0x96342c,amber,lemon],[[.268*s,-.038,.08,.126],[s*.478,.092,.274,.149],
              [s*.467,.626*size,.481,.102],[s*.17,a,.498,.012]],11);
            for(let i=0;i<=stage;i++)blade(s,[brass,gold],[.473,(.187+i*.146)*size,.321+i*.053],
              [.36,(.221+i*.153)*size,.342+i*.066],[.269,(.292+i*.151)*size,.392+i*.069],.064);
            ball(brass,.397*s,.078,.335,.076);
            ball(lemon,.399*s,.082,.401,.038);
            for(let j=0;j<=stage+2;j++)box(ivory,.496*s,(.209+.085*j)*size,.457+.031*j,.054-.016*(j%2),.014,.024);
          },(g,t,{load,fire,hit,follow}=rest)=>{
            g.rotation.z=s*(.077*sin(2.37*t)-.53*load+.231*fire+.16*hit-.12*follow);
            g.rotation.x=-.21*load+.56*fire-.19*hit;
          });
        });
        if(adult)blade(1,gilt,[0,.076,.242],[0,.283,.254],[0,.491,.404],.116,.074);
      });
    }
    function ant(){
      const c=[0x631e27,0xa53827,amber];
      walk(brass,.39,.151,-.112,2,.063);
      ball(ink,0,.46,-.235,.117,.101,.211,0,.305);
      tail(()=>{ball(c,0,0,-.184,.288,.293,.374,0,.36);
        if(mid)ring(gold,0,0,-.222,.288,.281,.027)},0,.547,-.314);
      ball(c,0,.434,.003,.203,.216,.387);
      head(.693,.31,()=>{
        mask(c,lemon,.318,.236,.286);
        feelers(.143,.157,.108,.241,.183,brass,.036);
      });
      const y=1.192+stage*.063;
      joint(0,y,0,()=>{
        both(s=>{
          rod(ink,.054,[s*.132,.518-y,.159],[s*.47,-.4,.088],[s*.481,-.095,.117]);
          ball(c,s*.493,-.103,.109,.105,.11,.113);
        });
        const w=.603+.17*stage;
        box([0xa7432b,0xe3793f],0,0,.089,w*2,.19,.402);
        if(mid)both(s=>{
          box(brass,0,s*.106,.089,w*2+.028,.05,.448);
          for(let i=0;i<3;i++)box(gold,s*(.153+.277*i),0,.296,.058,.325,.04,s*(i%2?-.91:.91));
          if(adult)box(gilt,s*(w-.082),.006,.089,.103,.339,.48);
        });
        for(let i=-1;i<=1;i++)box(ink,.44*i,.053,.298,.049,.047,.023);
      },(g,t,{load,fire,hit,follow}=rest)=>{
        g.rotation.z=.037*sin(2*t)-.21*load+.18*fire;
        g.rotation.x=-.31*load+.72*fire+.21*hit-.13*follow;
        g.scale.y=1-.16*load+.154*fire;
        // Rotate both hands and the raised girder about the shoulder midpoint.
        const lift=(y-.518)*g.scale.y,reach=lift*cos(g.rotation.z);
        g.position.x=-lift*sin(g.rotation.z);
        g.position.y=.518+reach*cos(g.rotation.x)+.159*sin(g.rotation.x);
        g.position.z=.159+reach*sin(g.rotation.x)-.159*cos(g.rotation.x);
      });
    }
    function skater(){
      const c=[navy,0x1872ac,cyan];
      tuft(c,[[0,.708,.441,.117],[0,.758,.088,.169],[0,.784,-.507,.108],[0,.881,-.761,0]]);
      both(s=>{
        for(let i=-1;i<=1;i++){
          const x=(i===0?1.02:.626)*(.61+.39*size),z=i*.73;
          hinge(.095*s,.72,i*.224,()=>{
            leg(s,cyan,[.095,.72,i*.224],[x*.696,.576,z*.528],[x,.041,z],.04);
            ball([ice,cyan],s*x,.031,z,.137,.026,.153);
            if(mid)ring(aqua,s*x,.024,z,.185,.199,.014,true);
            if(adult&&i===0)blade(s,[blue,white],[x,.06,z],[x+.086,.171,z-.292],[x+.113,.345,z-.472],.069);
            rod(ice,.018,[x*s,.039,z],[s*(x+.036),.062,z-.151],[s*(x+.084),.132,z-.254]);
          },(g,t,{load,fire,hit,p}=rest)=>{
            const step=sin(3*t+2*i+s);
            g.rotation.y=s*(.072*step-.24*i*load+(.47+.26*cos(tau*p+i))*fire);
            g.rotation.z=s*(.033*(step+1)+.17*load+.11*fire-.065*hit);
            g.rotation.x=-.21*fire;
          });
        }
        blade(s,[navy,cyan],[.07,.798,.02],[.198,.893,-.248],[.371,1.127,-.714],.071,.097);
      });
      head(.809,.395,()=>{
        mask(c,aqua,.244,.149,.171);
        feelers(.135,.085,.068,.273,.254,ice,.028);
      });
    }
    function caddis(){
      const sandstone=[0x834331,0xd89c61,ivory];
      walk(brass,.321,.269,.023,3,.063);
      ball(night,0,.426,-.071,.374,.32,.615);
      tail(()=>{
        for(let j=0;j<=stage+1;j++){
          const r=.453-.058*j,y=.175*j;
          hinge(0,y,0,()=>{
            for(let i=0;i<8;i++){
              const a=(i+(j%2)*.5)*tau/8;
              box((i+j)%3?sandstone:[night,0x846657],sin(a)*r,y,cos(a)*r,.824*r,.188,.122,0,0,a);
            }
            for(let i=0;i<4;i++){
              const u=i*tau/4+j*.18;
              box(navy,sin(u)*(r+.073),y,cos(u)*(r+.073),.07,.112,.026,0,0,u);
              box(lemon,sin(u)*(r+.087),y,cos(u)*(r+.087),.043,.087,.018,0,0,u);
            }
          },(g,t,{load,fire,hit,p}=rest)=>{
            g.rotation.y=(j%2?-1:1)*(.047*cos(2.4*t+j)-.32*load+tau*p);
            g.position.y=y*(1-.18*load+.45*fire-.15*hit);
          });
        }
        const h=.178*(stage+1),r=.395-.058*stage;
        hinge(0,h,0,()=>{
          tuft([teal,0x24566a,jade],[[0,h+.086,0,r*1.47],[0,h+.152,0,r],[0,h+.394,0,0]],8,1);
          if(adult){
            rod(brass,.025,[0,h+.345,0],[0,h+.679,0]);
            blade(1,[ruby,red],[0,h+.603,0],[.165,h+.568,0],[.372,h+.49,0],.086,.018);
          }
          ring(gold,0,h+.085,0,r*1.403,r*1.403,.018,true);
        },(g,t,{load,fire,hit,p}=rest)=>{
          g.position.y=h*(1-.18*load+.45*fire-.15*hit);
          g.rotation.y=.093*cos(2*t)+tau*p;
        });
      },0,.466,-.201,.094);
      head(.486,.517,()=>{
        mask([ink,0x825533,0xe4a464],aqua,.314,.25,.25);
        feelers(.131,.173,.094,.167,.198,teal,.031);
      });
    }
    function leafbug(){
      const c=[0x135432,0x40ab3a,lime];
      function frond(s,x,y,z,u,v,d,w){
        const m=(x+u)/2,k=(y+v)/2,b=(z+d)/2;
        hinge(s*x,y,z,()=>{
          blade(s,c,[x,y,z],[m,k,b],[u,v,d],w,.067);
          rod(lime,.015,[s*x,y,z+.024],[s*m,k,b+.071],[s*u,v,d]);
          if(mid)for(const a of [-1,1])rod(0x22813c,.014,[s*m,k,b+.064],[s*(m+.121*(u-x)+a*w*.59),k+.145*(v-y)-a*.22*w,b+.035]);
          for(let i=0;i<2;i++)ball(i?lime:ice,s*(m+i*w*.26),k+w*.26,b+.066,.024-.007*i);
        },(g,t,{load,fire,hit,p}=rest)=>{
          const scale=w>.115?1:.33;
          g.rotation.y=s*scale*(.127*sin(t*3+y*6)+.67*load-.78*fire+.24*hit);
          g.rotation.z=s*scale*(.093*cos(t*3+x*6)+.49*load-(.44+.21*sin(p*tau+y*6))*fire);
        });
      }
      tuft(c,[[0,.249,-.286,0],[0,.591,-.155,.198],[0,.924,.027,.109],[0,1.08,.117,.129]]);
      both(s=>{
        leg(s,teal,[.06,.537,-.123],[.325,.337,-.119],[.368,0,.06]);
        frond(s,.342,.061,.033,.287,.399,-.103,.093);
        leg(s,teal,[.081,.7,0],[.447,.532,-.094],[.621,.119,-.321]);
        frond(s,.071,.84,-.099,.821*size,1.341*size,-.39,.213*size);
        if(adult)frond(s,.056,.64,-.151,.796,.604,-.468,.166);
        rod(teal,.034,[.094*s,.944,.061],[.39*s,.693,.153],[.521*s,.953,.247]);
        frond(s,.379,.689,.153,.642,1.045,.321,.122);
      });
      head(1.122,.133,()=>{
        mask(c,gold,.237,.174,.177);
        both(s=>frond(s,.06,.102,0,.224,.184+.312*size,-.097,.076));
      });
    }
    function scorpion(){
      const c=[0x341152,violet,0xe576ee];
      walk(violet,.321,.227,-.174,4,.043);
      ball(c,0,.371,-.083,.288,.219,.503);
      tail(()=>{
        hinge(0,0,0,()=>{
          const path=[[0,0],[.107,-.198],[.301,-.328],[.535,-.372],[.742,-.288],[.876,-.11],[.915,.11]];
          path.forEach(([y,z],i)=>{
            ball(i%2?c:steel,0,y*size,z,.135-.009*i,.137,.133);
            if(mid&&i>0&&i<5)crystal(rose,0,y*size+.049,z-.109,.054,.086);
          });
          const y=.935*size;
          ball([violet,rose,amber],0,y,.18,.159,.16,.164);
          tuft([ruby,amber,lemon],[[0,y,.203,.094],[0,y-.068,.371,.073],[0,y-.261,.431,0]]);
          if(adult)both(s=>blade(s,[rose,gold],[.052,y,.179],[.145,y+.131,.108],[.168,y+.246,-.004],.083));
          both(s=>{for(let i=1;i<6;i++){
            const [v,d]=path[i];
            ball(i%2?rose:amber,s*(.128-.009*i),v*size,d,.033);
          }});
        },(g,t,{load,fire,hit,follow}=rest)=>{
          g.rotation.x=.096*cos(2.7*t)-.62*load+.91*fire+.48*hit-.26*follow;
          g.rotation.z=.073*sin(2.1*t)+.19*load-.26*fire;
        });
      },0,.43,-.366,.241);
      head(.473,.298,()=>{
        mask(c,rose,.246,.185,.184);
        both(s=>ball(amber,s*.07,.118,.118,.029));
      });
      both(s=>joint(s*.216,.351,.15,()=>{
        rod(night,.062,[0,0,0],[.283*s,-.081,.125],[.394*s,.052,.312]);
        ball(c,s*.402,.098,.37,.15,.123,.204);
        const b=.414*size;
        tuft([violet,rose,0xffb661],[[s*.469,.092,.404,.118],[s*.521,b*.761,.527,.093],[s*.354,b+.046,.583,0]]);
        blade(s,c,[.371,.111,.4],[.278,.217,.499],[.269,b,.569],.089,.086);
        if(mid)crystal(gilt,s*.4,.104,.552,.038,.06);
      },(g,t,{load,fire,hit}=rest)=>{
        g.rotation.z=.134*sin(2.76*t+s)+s*(.51*load-.23*fire+.21*hit);
        g.rotation.y=.09*cos(2.5*t+s)+s*(.33*load-.45*fire);
      }));
    }
    function silkmoth(){
      if(adult)hover(silkStages,.163);
      else silkStages();
    }
    function silkStages(){
      const silk=[0x5ebea0,0xfff7cc,white],mint=[teal,jade,0xdcff97];
      if(!adult){
        for(let i=0;i<6;i++){
          const y=.266+.023*i+.124*Math.max(0,i-3),z=i*.22-.598;
          hinge(0,y,z,()=>{
            ball(silk,0,y,z,.251,.246,.226);
            both(s=>{
              const h=i<4?.093:y-.19;
              ball(teal,s*.141,h,z,.089,.092,.095);
              if(i>3)rod(teal,.035,[s*.131,h+.043,z],[s*.205,h+.08,z+.11]);
              ball(jade,s*.244,y,z,.028);
            });
            for(let j=-1;j<=1;j+=2)blade(j,[ivory,white],[.07,y+.19,z],[.102,y+.228,z-.033],[.144,y+.293,z-.109],.036);
          },(g,t,{load,fire,hit,p}=rest)=>{
            const ripple=fire*(.5+.5*sin(tau*p*2-i));
            g.position.y=y+.022*sin(3*t-i)+.15*ripple+.06*hit;
            g.scale.setScalar(1-.125*load+.104*ripple);
          });
        }
        if(mid){
          pairWings(.122,.551,.069,s=>{
            blade(s,mint,[0,0,0],[.193,.118,-.223],[.497,.34,-.366],.158,.095);
          },.167);
          for(let i=0;i<3;i++)ring(white,0,.355,-.334+i*.116,.274,.274,.026);
        }
      }else{
        tuft(silk,[[0,.091,-.109,0],[0,.489,-.054,.159],[0,.906,.041,.108],[0,1.122,.024,.193]]);
        pairWings(.116,1.062,.028,s=>{
          hinge(0,0,0,()=>{
            tuft(mint,[[0,0,0,.093,.066],[s*.402,.122,-.083,.253,.065],[s*.832,.251,-.227,.195,.043],[s*1.044,.602,-.312,0]]);
            tuft([teal,jade,0xbaff80,lemon],[[0,-.051,0,.08,.029],[s*.393,-.233,-.107,.247,.063],
              [s*.554,-.553,-.118,.092,.056],[s*.534,-.831,-.062,.062,.035],[s*.747,-1.062,.085,0]],12);
            rod(ruby,.029,[0,.083,0],[s*.4,.31,-.073],[s*.741,.426,-.169],[s*1.044,.602,-.312]);
            ball(ruby,s*.562,.149,-.067,.093,.119,.027);
            ball(ivory,s*.59,.172,-.04,.089,.096,.023);
            ring(gold,s*.405,-.23,-.036,.073,.089,.019);
            for(let j=0;j<4;j++)ball(ivory,s*(.485+.027*j),-.413-j*.112,-.059,.037-.006*j);
            rod(ice,.012,[s*.151,.063,.019],[s*.433,.121,-.019],[.821*s,.253,-.18]);
          },(g,t,{load,fire,hit,follow}=rest)=>{
            g.rotation.y=s*(.21*cos(t*4.4)-.86*load+.64*fire-.22*follow);
            g.rotation.z=s*(.088*sin(t*4.4)+.45*fire-.24*hit);
          });
        },.075);
        both(s=>{for(let i=0;i<3;i++){
          const y=.983-i*.14;
          rod(teal,.026,[.072*s,y,.028],[s*(.189+.026*i),y-.093,.119],[s*.166,y-.163,.25]);
          ball(jade,s*.166,y-.163,.25,.034);
        }});
      }
      head(adult?1.183:.695,adult?.069:.539,()=>{
        mask(silk,teal,.256,.204,.199);
        both(s=>{
          const n=adult?6:2;
          rod(teal,.024,[s*.077,.13,0],[s*.174,.29,-.063],[s*.371*size,.417*size,-.12]);
          for(let j=0;j<n;j++)blade(s,mint,[.133+.04*j,.237+.029*j,-.055],[.096+.043*j,.298+.033*j,-.073],
            [.093+.053*j,.344+.025*j,-.092],.027);
        });
      });
    }
    function ladybird(){
      const scarlet=[ruby,red,0xff8056];
      walk(navy,.369,.314,-.049);
      ball(ink,0,.481,-.162,.478,.392,.518);
      // Three pairs of mirrored marks, plus the seventh spot over the seam.
      pairWings(.059,.714,-.043,s=>{
        hinge(0,0,0,()=>{
          ball(scarlet,s*.215,.058,-.146,.298,.415,.55,-.163*s);
          for(let i=0;i<=stage;i++){
            const [x,y,z]=[[.245,.31,.256],[.486,.158,-.04],[.31,.43,-.276]][i];
            ball(navy,s*x,y,z,.097,.082,.1);
            if(adult)ball(gold,s*x,y+.041,z+.046,.059);
          }
          rod(ivory,.014,[.09*s,.286,.273],[.077*s,.397,-.062],[.08*s,.342,-.389]);
          ball(white,.378*s,.192,.211,.044,.066,.02,-s*.54);
        },(g,t,{load,fire,hit}=rest)=>{
          g.rotation.y=s*(.08*sin(t*2.2)-.31*load-1.13*fire-.37*hit);
          g.rotation.z=s*(-.24*load+.63*fire+.31*hit);
        });
        if(mid)blade(s,pearl,[.129,-.028,-.133],[.499,-.083,-.197],[.89*size,.199,-.304],.155,.047);
      },adult?.173:.072);
      ball(navy,0,1.072,-.033,.114,.101,.11);
      if(adult)star(lemon,0,1.09,.066,.134);
      head(.551,.396,()=>{
        mask([ink,navy,blue],gold,.341,.227,.226);
        feelers(.147,.137,.044,.298,.241,red,.06);
      });
    }
    function grasshopper(){
      const c=[0x244029,0x76aa29,lime];
      ball(c,0,.567,-.127,.189,.19,.539,0,-.26);
      walk(leaf,.485,.135,.169,2,.045);
      both(s=>{
        joint(.156*s,.506,-.193,()=>{
          const h=.726*size;
          tuft(c,[[0,0,0,.074],[.211*s,.261,-.063,.137,.127],[.292*s,h,-.214,.069]]);
          rod(lime,.024,[s*.094,.121,.067],[.26*s,.317,.04],[s*.292,h,-.186]);
          hinge(s*.292,h,-.214,()=>{
            leg(s,amber,[.254,.371,-.124],[.292,h,-.214],[.527,-.488,-.574],.061);
            if(mid)for(let i=0;i<2+stage;i++){
              const x=.326+.039*i,y=h-(.488+h)*(.151+i*.164),z=-.265-.062*i;
              blade(s,gilt,[x,y,z],[x+.069,y+.026,z-.054],[x+.136,y+.102,z-.085],.03);
            }
            ball(navy,s*.531,-.461,-.413,.063,.045,.216);
            ball(amber,s*.292,h,-.214,.093);
            ball(gold,s*.346,h,-.179,.064);
          },(g,t,{load,fire,hit}=rest)=>{
            g.rotation.x=.02*cos(t*2.7)-.41*load+.71*fire+.29*hit;
            g.rotation.z=s*(.18*load-.14*fire);
          });
        },(g,t,{load,fire,hit}=rest)=>{
          g.rotation.y=.043*sin(2*t+s)+s*(.19*load-.26*fire);
          g.rotation.x=.35*load-.79*fire-.29*hit;
        });
        blade(s,c,[.076,.682,.079],[.146,.728,-.353],[.091,.624,-.859],.091,.171);
      });
      head(.761,.305,()=>{
        mask(c,lemon,.23,.311,.221);
        feelers(.119,.226,.018,.551,.187,lime,.02);
        if(adult)blade(1,[amber,gold],[0,.093,.181],[0,.331,.056],[0,.472,-.192],.052,.118);
      });
    }
    function centipede(){
      const c=[ink,0x353966,0x7567d7];
      // The posterior segments lie flat. The front half rises like a cobra.
      const path=[[.188,-.894],[.166,-.668],[.162,-.457],[.175,-.242],[.229,-.053],
        [.361,.138],[.552,.236],[.742,.244],[.937,.199],[1.104,.113]];
      path.forEach(([y,z],i)=>{
        const r=.147+.008*i;
        hinge(0,y,z,()=>{
          ball(c,0,y,z,r,.149,.167);
          both(s=>{
            ball(i%2?amber:lemon,s*r*.758,y,z+.089,.058);
            if(i<5)leg(s,gold,[r*.69,y,z],[r+.137,y+.095,z-.074],[r+.325,.011,z-.144],.039);
            else{
              const k=.314+.036*(i-5);
              blade(s,[amber,gold,lemon],[r*.711,y,z],[k,y-.037,z+.091],[k+.128*size,y+.142*size,z+.153],.046);
              if(adult)blade(s,[blue,cyan],[r*.641,y,z-.051],[k*.89,y+.065,z-.063],[k+.083,y+.211,z-.114],.054);
            }
          });
          rod([gold,lemon],.012,[-r*.51,y+.072,z+.12],[0,y+.041,z+.169],[r*.51,y+.072,z+.12]);
        },(g,t,{load,fire,hit,p}=rest)=>{
          const wave=sin(4*t-i*.67),pulse=sin(2*tau*p-i*.61);
          g.position.x=.022*wave+(.046*load+.14*fire)*pulse;
          g.rotation.y=.11*wave+.44*fire*pulse;
          g.rotation.z=.059*wave+.28*fire*pulse;
          g.position.y=y+(i>4?.093*fire-.11*load:.02*hit);
        });
      });
      head(1.219,.199,()=>{
        mask(c,gold,.286,.192,.22);
        both(s=>{
          tuft([amber,gold,lemon],[[s*.119,.111,.023,.061],[s*.295,.268*size,-.082,.043],
            [s*.182,.292*size,-.061,.039],[s*.383,.514*size,-.261,0]],6,1);
          if(mid)blade(s,gilt,[.169,-.079,.114],[.235,-.177,.271],[.069,-.265,.364],.061);
        });
      });
    }
    function shieldbug(){
      const c=[0x3e1644,0x992d59,rose];
      walk(night,.427,.311,-.14,2,.077);
      tuft(c,[[0,.196,-.18,.106],[0,.651,-.157,.318],[0,.968,-.061,.213]]);
      both(s=>{
        blade(s,c,[.099,.733,-.07],[.312,.948,-.139],[.674,1.272*size,-.293],.184,.151);
        rod(ink,.062,[.201*s,.809,-.033],[.509*s,.554,.101],[.358*s,.526,.357]);
        ball(gilt,s*.416,.545,.367,.082);
        if(adult)blade(s,gilt,[.222,.922,.053],[.37,1.016,.018],[.628,1.249,-.231],.031);
      });
      joint(0,.561,.413,()=>{
        tuft(gilt,[[0,-.492,0,0],[0,-.16,0,.374,.122],[0,.213,0,.469,.128],[0,.322,0,.211,.091]],7,1);
        tuft([ink,navy,night],[[0,-.41,.073,0],[0,-.153,.068,.33,.104],[0,.181,.069,.414,.117],[0,.277,.066,.186,.072]],7,1);
        crystal(c,0,.011,.186,.146,.234);
        if(mid){
          box(gilt,0,0,.266,.209,.209,.041,.7854);
          box(ruby,0,0,.292,.135,.135,.021,.7854);
          if(adult)both(s=>{for(let i=0;i<2;i++)blade(s,gilt,[.111,-.035-i*.084,.18],[.234,.017-i*.079,.174],[.364-i*.047,.156-i*.079,.131],.031)});
        }
        both(s=>{for(let j=0;j<3;j++)ball(lemon,s*(.289+.051*j),-.143+.139*j,.151,.029)});
        box(lemon,0,0,mid?.31:.272,.032,.103,.021);
      },(g,t,{load,fire,hit,follow}=rest)=>{
        g.rotation.y=.127*sin(2*t)+.63*load-.22*follow;
        g.rotation.x=-.31*load+.27*fire-.12*hit;
        g.position.z=.413-.091*load+.27*fire+.094*hit;
        g.position.y=.561+.117*load+.039*fire-.029*hit;
        g.scale.setScalar(1+.21*fire+.13*hit);
      });
      head(1.084,.023,()=>{
        mask(steel,rose,.264,.21,.22);
        feelers(.139,.126,.024,.215,.189,gold,.021);
        if(adult)crystal(gilt,0,.23,.111,.074,.214);
      });
    }
    function weevil(){
      const c=[ruby,red,0xff8531];
      walk(ink,.401,.268,-.174);
      ball(c,0,.469,-.226,.39,.317,.483);
      both(s=>{
        ball(ink,s*.352,.549,-.219,.048,.074,.107);
        if(mid)blade(s,[ivory,white],[.216,.619,.009],[.294,.669,-.262],[.157,.579,-.672],.038,.064);
      });
      const h=.692+.206*stage;
      tuft(steel,[[0,.472,.028,.159],[0,.667,.195,.119],[0,h,.289,.131]]);
      head(h+.116,.318,()=>{
        ball(c,0,0,0,.243,.206,.212);
        gaze(.161,.047,.153,.087,cyan);
        feelers(.126,.119,.011,.208,.199,ink,.036);
        const z=.411+.106*stage;
        hinge(0,-.059,.083,()=>{
          tuft(steel,[[0,-.059,.083,.105],[0,-.084,.302,.077],[0,-.149,z,.138]],12);
          for(let i=0;i<=stage;i++)ring(i%2?ink:gold,0,-.143+i*.026,z-i*.097,.121-i*.017,.121-i*.017,.026);
          ball([blue,cyan,ice],0,-.15,z,.111,.111,.054);
          ball(white,-.034,-.124,z+.052,.024);
          for(let j=0;j<8;j++){
            const u=tau*j/8;
            ball(white,.125*cos(u),-.147+.125*sin(u),z+.019,.014);
          }
        },(g,t,{load,fire,hit,p}=rest)=>{
          g.scale.z=1+.058*cos(2.5*t)-.29*load+.53*fire-.23*hit;
          g.rotation.y=.084*sin(2.8*t)+.44*load-.31*fire;
          g.rotation.z=-.46*load+tau*p;
        });
        if(adult){
          box(navy,0,.231,.003,.193,.115,.112);
          box(white,0,.237,.063,.149,.073,.029);
          star(lemon,.12,.31,.064,.065);
        }
      });
    }
    function silverfish(){
      const c=[navy,0x667ab3,ice];
      walk(navy,.319,.222,.046);
      for(let i=0;i<5;i++){
        const r=.301-i*.029;
        ball(c,0,.404+.026*i,.232-.176*i,r,r*.714,.213);
        both(s=>blade(s,pearl,[r*.61,.413,.245-.176*i],[r,.419+i*.029,.127-.176*i],[r+.096,.436+i*.039,-.033-.176*i],.054));
      }
      tail(()=>{
        for(let i=-1;i<=1;i++){
          const h=(1.082-.311*Math.abs(i))*size;
          hinge(0,0,0,()=>{
            tuft([navy,blue,ice],[[0,0,0,.052],[.217*i,.306,-.236,.066],[.518*i,h*.74,-.291,.036]]);
            tuft([ivory,white,navy,ink],[[.517*i,h*.72,-.29,.044],[.602*i,h*.902,-.201,.109,.076],
              [.723*i,h+.059,-.102,.064,.045],[.811*i,h+.179,.068,0]]);
            if(mid)ring(gold,.519*i,h*.739,-.28,.063,.064,.023,true);
            if(adult)ball(ink,.837*i,h+.257,.135,.032,.056,.032);
            for(let j=-1;j<=1;j++)rod(j?ivory:ink,.011,[.542*i+j*.034,h*.781,-.22],[.604*i+j*.059,h*.9,-.12],[.723*i+j*.02,h+.055,-.068]);
          },(g,t,{load,fire,hit,follow,p}=rest)=>{
            g.rotation.z=.097*sin(t*3+i)+i*(.43*load-.26*fire)+.47*fire*sin(tau*p+i);
            g.rotation.x=.098*cos(2*t+i)-.43*load+1.41*fire+.48*hit-.32*follow;
            g.rotation.y=.32*fire*cos(tau*2*p+i);
          });
        }
      },0,.487,-.467,.183);
      head(.514,.381,()=>{
        mask(c,aqua,.284,.211,.201);
        both(s=>{
          rod([navy,blue,ice],.019,[.137*s,.106,.021],[s*.354,.247,.088],[s*.59,.194,.319],[s*.671,-.041,.451]);
          if(mid)blade(s,pearl,[.137,.121,.02],[.213,.209,-.007],[.378,.284,-.176],.077);
        });
      });
    }
    [mantis,dragonfly,inchworm,spider,bee,butterfly,cicada,earwig,stag,ant,skater,
      caddis,leafbug,scorpion,silkmoth,ladybird,grasshopper,centipede,shieldbug,weevil,silverfish][dept]();
  }
};
