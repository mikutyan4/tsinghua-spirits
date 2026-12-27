'use strict';
globalThis.SpiritFamilies ??= {};
globalThis.SpiritFamilies[6]={
  name:'机关奇兽',
  entries:[
    ['单轮仔','平衡骑','赤轨飞骑','极限回正','#c93647','学堂路上那条白线，我闭着一只眼也能走直。'],
    ['试飞梭','掠翼梭','凌霄穿云梭','音障贯穿','#2564ca','风洞里练了三百次，今天要把云劈成两半！'],
    ['滴答摆','问时枭','永昼钟枭','逆时归谬','#b26925','钟摆每晃一下，就有个新问题从齿缝里冒出来。'],
    ['键帽蛛','并行蛛','夜巡机房蛛','八线程突袭','#7052cb','你去睡吧，八条腿轮班守着这次编译。'],
    ['铜板蟾','拨珠蟾','聚宝算盘蟾','满盘进位','#ae6b1c','别动我左边第三颗珠子，那是明天的饭钱。'],
    ['色片偶','展扇姬','流彩霓裳姬','七色回旋舞','#cc4282','把我裙摆展开，正好够你挑一整个春天的颜色。'],
    ['脉冲星','追波星','天穹巡星使','星链共振','#197db4','操场上空那声短短的嘀，是我在和你打招呼。'],
    ['双子兵','弈阵士','黑白双锋侯','交叉将军','#7356b6','白刃算下一步，黑刃已经在算下学期了。'],
    ['钻头车','凿岩车','破阵穿山甲','重载螺旋钻','#ce5823','车间的师傅说，能拧开瓶盖才算手上有准头。'],
    ['小桁架','起重臂','擎桥巨神','千钧合龙','#bb6914','你把桥的另一头扶稳，我来放最后一块梁。'],
    ['桨轮舟','踏涛艨艟','镇河龙舟','双轮卷潮','#107c9e','万泉河的弯我都记熟了，闭眼也能把水送到荷塘。'],
    ['斗拱仔','行走楼','负殿镇门兽','飞檐压阵','#b94536','昨晚评图改到三点，我背上又多了一层。'],
    ['叶风轮','净风雀','长空御风机','逆风净场','#1d9268','白杨絮堵住了左边风口，快帮我打个喷嚏！'],
    ['咕嘟瓶','蒸馏师','虹焰炼金师','沸彩连锁','#a93f99','看到第三个泡泡变紫就喊我，别光顾着拍照！'],
    ['弹簧角','双链鹿','碧脉机关鹿','螺旋新生','#108d85','借一滴清晨的露水，我就能把断角重新长好。'],
    ['折角锥','棱镜使','千面晶王','无限剖分','#7b48cd','草坪上少了一块三角形？看看我披风的背面。'],
    ['陀螺芯','环轨仪','引力浑天仪','星轨坍缩','#504ecd','我一打瞌睡，三颗小卫星就排队撞上了。'],
    ['火花爪','线圈龙','雷霆脉冲龙','超载奔雷','#c2640e','今晚主楼亮灯的时候，记得看我尾巴尖！'],
    ['秤砣卫','执衡卫','玄铁司衡官','金衡定裁','#a8324a','两边的故事都得听完，秤盘才会停下来。'],
    ['快门仔','跑片机','头条放映官','连拍追光','#ab4c28','先别走！刚才那一球，我用慢镜头再放一遍。'],
    ['竹简童','执笔俑','青铜掌卷使','万简成章','#208077','老馆闭门以后，竹简上的字会自己排练新诗。']
  ],
  draw(q,dept){
    const {stage,adult,mid,tau,joint,both,ball,box,tuft,rod,ring,star,head,tail,
      ink,white,ivory,gold,lemon,brass,aqua,red}=q;
    const iron=0x17243d,steel=[0x283456,0x617599,0xb7cff0],
      enamel=[0x819abb,0xdfefff,white],bronze=[0x8e3c19,0xec8e1a,0xffea7d],
      scarlet=[0x821639,0xf0303d,0xff8752],blue=[0x233894,0x2578fc,0x7dcaff],
      jade=[0x075966,0x0db999,0x84ffb4],violet=[0x3f207b,0x8952dc,0xec9fff],
      orange=[0xba3710,0xff7d11,0xffce44],pink=[0x971c75,0xf24080,0xffabaf],
      cyan=0x43fbff,lime=0xb1ff46,hot=0xff4464,scale=.7+stage*.15;
    // Chamfered housings, pressed blades and independently driven bearings.
    function hull(c,x,y,z,w,h,d,n=8){
      tuft(c,[[x,y-h,z,w*.64,d*.65],[x,y-h*.59,z,w,d],
        [x,y+h*.55,z,w,d],[x,y+h,z,w*.69,d*.72]],n,1);
    }
    function fin(c,p,b,e,w,d=.05){
      tuft(c,[[...p,.46*w,d*.64],[...b,w,d],[...e,.002,.002]],4,1);
    }
    const rest={load:0,fire:0,hit:0,follow:0,p:0,r:0};
    function hinge(x,y,z,paint,k=.11,phase=0,gesture){
      joint(x,y,z,paint,(g,t,c=rest)=>{
        g.rotation.set(0,0,k*Math.sin(t*2.52+phase));
        if(gesture)gesture(g,c);
      });
    }
    // Whole additional revolutions make free-running parts line up again after impact.
    function spin(x,y,z,paint,speed=1,turns=Math.sign(speed)){
      joint(x,y,z,paint,(g,t,c=rest)=>g.rotation.z=t*speed+turns*tau*c.p*c.p);
    }
    function radial(n,fn,p=0){
      for(let i=0;i<n;i++){const f=tau*i/n+p;fn(Math.cos(f),Math.sin(f),f,i)}
    }
    function disk(c,x,y,z,r,d=.035,n=16){
      tuft(c,[[x,y,z-d,r*.88],[x,y,z,r],[x,y,z+d,r*.91]],n,1);
    }
    function cog(c,r,n=10){
      ring(c,0,0,0,r*.85,r*.85,r*.14);
      radial(n,(x,y,f)=>box(c,x*r,y*r,0,.29*r,2.7*r/n,.21*r,f));
      radial(4,(x,y,f)=>box(c,.42*x*r,.42*y*r,0,.84*r,.135*r,.12*r,f));
      disk(steel,0,0,.01,r*.26);disk(gold,0,0,.053,r*.13,.015,6);
    }
    function lens(x,y,z,r,c){
      disk(iron,x,y,z,r*1.21);ring(steel,x,y,z+.03,r,r,.104*r);
      ball(c,x,y,z+.04,.79*r,.79*r,.37*r);
      ball(white,x-r*.22,y+r*.23,z+.36*r+.04,.211*r);
    }
    function visor(y,z,w,c=cyan,angle=.31){
      if([0,7,13,20].includes(dept))hull(iron,0,y,z-.031,w*1.17,w*.495,.082,6);
      else ball(iron,0,y,z-.033,w*1.22,w*.53,.086);
      joint(0,y,z+.039,()=>both(a=>{
        const x=w*.48*a;
        if([1,3,7,12,14,17].includes(dept)){
          fin([c,white,c],[x*.25,-.103*w,.013],[x,.012,.028],[x*1.91,w*.231,0],w*.154,.014);
        }else{
          box(c,x,0,0,w*.74,w*.22,.038,a*angle);
          box(white,x,.012,.02,w*.42,w*.066,.009,a*angle);
        }
      }),(g,t,c)=>g.scale.y=c?1-.42*c.load+.19*c.fire:1-.93*Math.pow(Math.max(0,Math.cos(t*2+dept)),143));
    }
    function strut(c,p,b,e,r){
      rod(iron,r*.72,p,b);ball(steel,...b,r);
      tuft(c,[[...b,r*.76],[...b.map((v,i)=>v*.65+e[i]*.35),r*1.1],[...e,.62*r]],8,1);
    }
    function boots(c,w,h,r,z=.04){
      both(a=>{
        const x=a*w;
        strut(c,[x*.65,h,0],[x,h*.53,z+.05],[x*1.19,.12,z],r);
        hull(c,x*1.19,.098,z+.059,r*1.1,.096,r*1.82);
        box(iron,x*1.19,.031,z+.059,1.92*r,.058,3.08*r);
      });
    }
    function nozzle(x,y,z,r,c=cyan){
      tuft(steel,[[x,y+.07,z,r*.64],[x,y-.08,z,r],[x,y-.12,z,r]],10,1);
      ring(iron,x,y-.094,z,r,r,.013,true);
      joint(x,y-.12,z,()=>{
        tuft([white,c,blue[1]],[[0,0,0,r*.81],[0,-.11,0,r*.6],[0,-.2-stage*.045,0,0]],7,2);
      },(g,t,c=rest)=>g.scale.y=1+.09*Math.sin(t*17+x)+.75*c.fire-.34*c.load);
    }
    function rider(){
      // A broad tire with a tilting fork and two trailing steering fins.
      joint(0,.313,0,()=>{
        rod(iron,.302,[-.116,0,0],[.116,0,0]);
        radial(14,(y,z,f,i)=>box(i%2?steel:ink,0,y*.295,z*.295,.237,.037,.064,0,f));
        both(a=>{
          rod(scarlet,.212,[a*.11,0,0],[a*.153,0,0]);
          radial(5,(y,z,f)=>box(enamel,a*.161,y*.142,z*.142,.027,.127,.027,0,f));
        });
      },(g,t,c=rest)=>g.rotation.x=.56*Math.sin(t*2.31)-1.11*c.load+2*tau*c.p*c.p);
      both(a=>{
        rod(steel,.065,[a*.18,.306,0],[a*.148,.83,-.03]);
        ball(gold,a*.18,.306,0,.045,.094,.094);
      });
      hinge(0,.62,0,()=>{
        hull(scarlet,0,.23,0,.289,.247,.224);
        box(enamel,0,.255,.22,.146,.21,.045,.29);
        head(.605,.058,()=>{
          hull(scarlet,0,0,0,.351,.26,.33);
          visor(.003,.296,.267);
          fin(enamel,[0,.16,.31],[0,.28,0],[0,.33,-.34*scale],.081,.09);
          both(a=>{
            ball(steel,a*.329,.01,0,.047,.115,.119);
            if(mid)fin(bronze,[a*.28,.03,.022],[a*.42,.149,-.15],[a*.47,.31,-.41],.074);
          });
        });
        both(a=>hinge(a*.261,.31,0,()=>{
          strut(steel,[0,0,0],[a*.104,-.19,-.135],[a*.169,-.237,.169],.086);
          hull(scarlet,a*.169,-.237,.169,.114,.13,.146);
          if(adult)fin([scarlet[0],red,gold],[a*.131,-.21,.08],[a*.39,-.1,-.206],[a*.65,.205,-.56],.127);
        },a*.16,0,(g,c)=>{
          g.rotation.z+=a*1.12*c.load-.67*c.fire;
          g.rotation.x=-1.13*c.fire;
        }));
        if(mid)tail(()=>both(a=>fin(scarlet,[0,0,0],[a*.29,0,-.34],[a*.57,.13,-.78],.077,.038)),0,.439,-.09);
      },.11,0,(g,c)=>{
        g.rotation.z+=.52*c.load-.38*c.fire;
        g.rotation.x=-.22*c.load+.41*c.fire;
      });
    }
    function shuttle(){
      joint(0,.91,0,()=>{
        tuft(enamel,[[0,.021,-.69,.128],[0,.095,-.28,.315,.239],
          [0,.027,.367,.294,.219],[0,-.067,.903,.018]],8,1);
        hull(blue,0,.247,.101,.262,.208,.398);
        visor(.273,.489,.211,lemon);
        fin(scarlet,[0,.118,.562],[0,.081,.736],[0,-.044,.965],.054,.092);
        if(adult)both(a=>fin(bronze,[a*.091,.298,.348],[a*.227,.362,.114],[a*.412,.591,-.288],.055,.083));
        fin(blue,[0,.248,-.12],[0,.446,-.394],[0,.65*scale,-.619],.098,.136);
        both(a=>{
          nozzle(a*.219,-.137,-.247,.147);
          hinge(a*.216,.033,-.085,()=>{
            const x=a*scale;
            fin(blue,[0,0,.184],[x*.39,.076,-.035],[x*1.02,.31,-.49],.242,.288);
            fin(enamel,[0,.08,.254],[x*.39,.165,.072],[x*.94,.365,-.414],.099,.123);
            for(let i=0;i<3;i++)box(i===0?scarlet:cyan,x*(.47+.083*i),.197+i*.042,.02-.087*i,.041,.047,.224,a*.46,0,a*.19);
            ball(a>0?hot:lime,x*.962,.313,-.431,.042);
            if(mid){
              fin(scarlet,[x*.55,.155,-.214],[x*.766,.353,-.331],[x*.929,.641,-.492],.074,.099);
              rod(steel,.072,[x*.49,-.046,-.32],[x*.49,-.038,.302]);
            }
            if(adult)fin(blue,[0,-.07,0],[a*.32,-.229,-.109],[a*.58,-.436,-.46],.134,.15);
          },a*.132,0,(g,c)=>{
            g.rotation.z+=a*(.58*c.load-.27*c.fire);
            g.rotation.y+=a*(.63*c.fire-.39*c.load);
          });
        });
      },(g,t,c=rest)=>{
        g.position.y=.876+.08*Math.cos(3*t);
        g.rotation.z=.15*Math.sin(2*t)+tau*c.p*c.p;
        g.rotation.x=-.105+.08*Math.sin(3*t)-.24*c.load+.26*c.hit;
      });
    }
    function clock(){
      const plum=[0x2a173d,0x61285c,0xad4950];
      hinge(0,1,0,()=>{
        rod(bronze,.025,[0,0,0],[0,-.842,0]);
        disk(bronze,0,-.842,0,.142,.058);star(gold,0,-.842,.06,.117);
      },.267,0,(g,c)=>g.rotation.z+=.69*c.load-.86*c.fire+.24*c.hit);
      disk(plum,0,1,.02,.446,.197);disk(ivory,0,1,.23,.342);
      ring(bronze,0,1,.261,.377,.377,.047);
      radial(12,(x,y,f,i)=>box(ink,x*.291,1+y*.291,.27,i%3?.042:.074,.022,.015,f));
      spin(0,1,.283,()=>{
        fin(ink,[0,0,0],[0,.091,0],[0,.25,0],.034,.017);
        rod(hot,.009,[0,-.089,.021],[0,.276,.021]);
      },-.62,3);
      spin(0,1,.309,()=>{
        box(brass,.074,0,.008,.19,.043,.023);
        box(ink,.17,0,.009,.059,.059,.02,.785);
        disk(gold,0,0,.031,.043,.016);
      },-.052,1);
      head(1.442,.05,()=>{
        hull(plum,0,0,0,.306,.178,.203);
        both(a=>{
          lens(a*.154,.01,.177,.126,lemon);
          fin(bronze,[a*.024,.023,.25],[a*.189,.141,.223],[a*.39,.222,.12],.059);
        });
        fin(bronze,[0,0,.206],[0,-.04,.307],[0,-.146,.297],.062);
      });
      both(a=>hinge(a*.348,1.259,0,()=>{
        for(let i=0;i<=stage;i++)fin(i%2?bronze:plum,[0,0,0],[a*(.138+.119*i),-.191+i*.08,0],
          [a*(.135+.228*i),-.759+i*.246,-.096],.13,.093);
        if(mid)cog(bronze,.139,8);
      },a*.192,0,(g,c)=>g.rotation.z+=a*(1.09*c.fire-.24*c.load)));
      if(adult)spin(0,1,-.204,()=>cog(bronze,.605),.219);
    }
    function server(){
      const green=0x66ff94;
      hull(violet,0,.602,-.219,.418,.278,.48,6);
      for(let i=0;i<=stage;i++){
        const z=-.546+.213*i,y=.82+.096*i;
        hull(iron,0,y,z,.285,.139,.109);
        both(a=>box(green,a*.283,y,z,.018,.146,.071));
        box(violet,0,y+.137,z,.418,.037,.152);
        for(let j=-2;j<=2;j++)box(j===stage?green:steel,j*.086,y+.053,z+.109,.061,.031,.031);
      }
      both(a=>{
        for(let i=0;i<4;i++)hinge(a*.29,.557,.328-.237*i,()=>{
          const x=a*(.51+.091*Math.sin(i*1.12))*scale,z=.38-.251*i;
          strut(i%2?steel:violet,[0,0,0],[x*.88,.16+i*.038,z*.64],[x,-.367,z],.083);
          fin([iron,violet[1],green],[x,-.31,z],[x,-.4,z],[x*1.09,-.544,z],.066);
          disk(iron,x*.88,.16+i*.038,z*.64+.062,.077,.025,6);
          disk(green,x*.88,.16+i*.038,z*.64+.086,mid?.046:.033,.01,6);
        },a*.035,i*2.9+a,(g,c)=>{
          const step=Math.sin(c.p*24-i*1.51+a*1.57);
          g.rotation.z+=a*((.19+.18*step)*c.fire+.14*c.load+.21*c.hit);
          g.rotation.y=-a*((.49-i*.13)*c.fire+.19*c.fire*step);
          g.rotation.x=-.33*c.load+.26*c.fire*step;
        });
      });
      head(.611,.249,()=>{
        hull(iron,0,0,0,.366,.221,.254,6);
        visor(.018,.237,.256,green);
        both(a=>lens(a*.217,.092,.211,.049,green));
        both(a=>{
          fin(violet,[a*.14,-.074,.168],[a*.189,-.171,.273],[a*.111,-.306,.319],.068,.087);
          if(adult)fin(violet,[a*.211,.083,0],[a*.33,.172,.131],[a*.431,.341,.406],.091);
        });
      });
    }
    function abacus(){
      const verm=[0x631630,0xc33522,0xfb7741];
      hull(verm,0,.453,-.091,.501,.371,.474);
      hull(bronze,0,.392,.12,.387,.33,.374);
      both(a=>{
        hull(verm,a*.462,.279,-.202,.232,.268,.328);
        strut(bronze,[a*.389,.483,.157],[a*.498,.236,.284],[a*.426,.088,.502],.102);
        for(let i=-1;i<=1;i++)ball(gold,a*(.431+i*.105),.065,.592,.066,.059,.142);
      });
      head(.845,.224,()=>{
        hull(verm,0,0,0,.479,.227,.342);
        both(a=>{
          lens(a*.266,.191,.273,.139,aqua);
          box(bronze,a*.265,.318,.344,.37,.068,.154,a*.255);
        });
        box(iron,0,-.043,.334,.686,.051,.087);
        spin(0,-.108,.408,()=>{
          disk(bronze,0,0,0,.179);
          ring(gold,0,0,.033,.143,.143,.015);
          box(ink,0,0,.046,.103,.103,.023);
          radial(4,(x,y,f)=>box(brass,x*.104,y*.104,.041,.032,.058,.02,f));
        },.34,2);
      });
      hinge(0,1.071,-.337,()=>{
        const w=.341+stage*.131;
        both(a=>{
          box(verm,a*w,0,0,.062,.62,.126);
          box(bronze,0,a*.282,0,2*w,.054,.118);
        });
        for(let i=-1-stage;i<=1+stage;i++){
          rod(bronze,.017,[i*.164,-.273,0],[i*.164,.273,0]);
          joint(i*.164,0,0,()=>{
            for(let k=-1;k<=1;k++)ball((i+k)%2?gold:jade,0,.091*k,0,.081,.049,.075);
          },(g,t,c=rest)=>{
            const end=i%2?1:-1;
            g.position.y=end*(.131+.012*Math.sin(3*t+i)-.24*c.load*Math.pow(Math.cos(c.p*7+i*.36),2)
              -.274*c.fire*Math.pow(Math.sin(c.p*8+i*.36),2));
          });
        }
      },.079,0,(g,c)=>{
        g.rotation.z+=.37*c.load-.28*c.fire;
        g.rotation.x=.49*c.fire;
      });
      if(adult)both(a=>spin(a*.611,.649,-.181,()=>{disk(bronze,0,0,0,.234,.061);box(iron,0,0,.062,.135,.135,.031)},a*.53));
    }
    function dancer(){
      boots(violet,.113,.532,.063);
      tuft(pink,[[0,.31,0,.397],[0,.636,0,.126],[0,.866,0,.237],[0,.961,0,.106]],9,1);
      ring(bronze,0,.665,0,.156,.156,.037,true);
      head(1.113,.024,()=>{
        hull(enamel,0,0,0,.213,.213,.188);
        visor(-.03,.162,.145,hot);
        both(a=>{
          fin(ink,[0,.142,0],[a*.19,.064,.007],[a*.238,-.304,-.128],.115,.189);
          ball(bronze,a*.213,.035,.156,.057);
        });
        if(mid)star(gold,0,.172,.167,.118);
      });
      const fan=[violet,blue,jade,bronze,orange,scarlet,pink];
      joint(0,.641,0,()=>{
        radial(7,(x,z,f,i)=>{
          fin(fan[i],[x*.143,0,z*.143],[x*.31,-.206,z*.31],[x*.509,-.381,z*.509],.109,.064);
          ball(lemon,x*.465,-.352,z*.465,.029);
        });
      },(g,t,c=rest)=>{
        g.rotation.y=t*.64+tau*c.p;
        const radius=1+.28*c.fire-.14*c.load;
        g.scale.set(radius,1-.36*c.fire,radius);
      });
      both(a=>{
        hinge(a*.189,.862,0,()=>{
          strut(enamel,[0,0,0],[a*.14,a*.127,.1],[a*.318,a*.216,.215],.063);
          ball(gold,a*.318,a*.216,.215,.071);
        },a*.22,0,(g,c)=>{
          g.rotation.z+=a*.73*c.load+.89*c.fire;
          g.rotation.x=-a*.78*c.fire;
        });
        hinge(a*.065,.664,-.218,()=>{
          for(let i=0;i<3+stage*2;i++){
            const f=-.587+i*2/(2+2*stage),x=Math.cos(f)*a*scale,y=Math.sin(f)*scale,z=-i*.022;
            fin(fan[i],[0,0,0],[x*.784,y*.784,z],[x*1.046,y*1.046,z],.181,.037);
            rod(bronze,.012,[0,0,.03],[x*.77,y*.77,z+.048]);
            if(adult)ball(white,x*.83,y*.83,z+.039,.034);
          }
        },a*.107,0,(g,c)=>{
          g.rotation.z+=a*(.47*c.load-.14*c.fire);
          g.rotation.y=a*(.92*c.load-.24*c.fire);
        });
      });
    }
    function satellite(){
      joint(0,.894,0,()=>{
        hull(enamel,0,0,0,.379,.321,.341);
        lens(0,.01,.303,.251,cyan);
        spin(0,.01,.363,()=>radial(8,(x,y,f,i)=>{
          box(i%2?gold:cyan,.274*x,.274*y,0,.037,.081,.035,f);
        }),-.42,-2);
        nozzle(0,-.25,0,.145);
        both(a=>hinge(a*.269,0,0,()=>{
          rod(bronze,.048,[0,0,0],[a*.236,0,0]);
          for(let i=0;i<=stage;i++){
            const x=a*(.286+.241*i);
            box(steel,x,0,0,.227,.631,.118);
            for(let j=-1;j<=1;j++){
              box(blue,x,j*.191,.066,.207,.174,.04);
              box(cyan,x,j*.191,.092,.017,.164,.008);
            }
          }
          if(mid)nozzle(a*.294,-.291,0,.081);
        },a*.174,0,(g,c)=>{
          g.rotation.y=a*(1.28*c.load-.38*c.fire);
          g.rotation.z+=a*.42*c.fire;
        }));
        hinge(0,.301,0,()=>{
          rod(steel,.034,[0,0,0],[0,.41,0]);
          tuft(enamel,[[0,.071,0,.088],[0,.12,0,.209],[0,.243,0,.368]],16,2);
          ring(bronze,0,.243,0,.364,.364,.025,true);
          ball(hot,0,.424,0,.069);
          if(adult)both(a=>rod(gold,.019,[a*.322,.239,0],[0,.418,0]));
        },.312,0,(g,c)=>g.rotation.x=1.29*c.fire-.39*c.load+.42*c.hit);
      },(g,t)=>{g.position.y=.77+.1*Math.cos(2*t);g.rotation.y=.22*Math.sin(t*2)});
    }
    function chess(){
      tuft(steel,[[0,.018,0,.393],[0,.121,0,.353],[0,.227,0,.191],[0,.621,0,.138],[0,.841,0,.324]],8,1);
      ring(bronze,0,.155,0,.316,.316,.042,true);
      both(a=>{
        const c=a>0?enamel:iron,d=a>0?hot:cyan;
        fin(c,[a*.089,.852,0],[a*.191,.618,.087],[a*.387,.211,.05],.174,.234);
        hinge(a*.239,.793,0,()=>{
          hull(c,a*.087,.068,0,.17,.137,.181);
          strut(steel,[0,0,0],[a*.135,-.183,.116],[a*.252,-.286,.293],.082);
          const x=a*.252;
          disk(bronze,x,-.286,.313,.101,.057,6);
          disk(d,x,-.286,.377,.049,.021,4);
          rod(bronze,.039,[x-a*.082,-.491,.313],[x+a*.09,-.066,.286]);
          box(bronze,x+a*.061,-.124,.293,.384,.054,.088,-a*.4);
          fin(c,[x+a*.053,-.151,.294],[x+a*.175,.109,.294],[x+a*.487*scale,scale*.842,.294],.131);
          fin(d,[x+a*.093,-.079,.352],[x+a*.175,.109,.35],[x+a*.386*scale,scale*.62,.322],.034,.012);
        },a*.106,0,(g,c)=>{
          g.rotation.set((1.04+a*.13)*c.fire+.62*c.hit-.33*c.load,-a*.63*c.fire,
            g.rotation.z+a*(1.29*c.fire-.51*c.load+.83*c.hit),'YXZ');
        });
      });
      head(1.14,0,()=>{
        hull(violet,0,0,0,.263,.237,.254,6);
        visor(-.006,.225,.201,lemon);
        both(a=>{
          fin(a>0?enamel:iron,[0,.1,.18],[a*.159,.186,.109],[a*.28,.49*scale,0],.115,.151);
          if(mid)fin(bronze,[a*.161,.083,.084],[a*.293,.126,.048],[a*.476,.268,-.12],.074);
        });
      });
      if(adult)spin(0,.937,-.265,()=>{
        ring(violet,0,0,0,.646,.646,.018);
        radial(8,(x,y,f,i)=>box(i%2?iron:enamel,x*.646,y*.646,0,.121,.121,.083,f));
      },.39);
    }
    function drill(){
      both(a=>{
        hull(iron,a*.458,.251,0,.203,.244,.626);
        for(let i=-3;i<=3;i++)box(steel,a*.458,.243,.181*i,.449,.217,.113);
        box(orange,a*.458,.474,0,.413,.088,1.09);
        if(mid){
          rod(steel,.095,[a*.404,.51,-.438],[a*.443,1.161,-.517]);
          rod(iron,.064,[a*.443,1.16,-.517],[a*.444,1.197,-.522]);
        }
        if(adult)spin(a*.497,.572,.525,()=>cog(orange,.241,9),-a*.81);
      });
      hull(orange,0,.556,0,.437,.318,.473);
      head(.944,-.076,()=>{
        hull(steel,0,0,0,.32,.184,.292);
        visor(-.008,.277,.233,lemon);
        hull(orange,0,.154,.025,.373,.066,.365);
        if(mid)ball(red,0,.245,0,.079,.098,.079);
      });
      joint(0,.475,.393,()=>{
        disk(iron,0,0,.09,.336,.073);
        const n=3+stage;
        for(let i=0;i<n;i++){
          const r=.305*(1-i/n),z=.14+i*.127;
          tuft(steel,[[0,0,z,r],[0,0,z+.148,Math.max(.001,r-.092)]],7,1);
          box(lemon,0,r*.752,z+.048,r*.332,.034,.083);
        }
        both(a=>{
          const thread=[];
          for(let i=0;i<=28;i++){
            const t=i/28,r=.316*(1-t)+.021;
            thread.push([a*r*Math.cos(9*t),a*r*Math.sin(9*t),.139+t*n*.126,.038-.027*t]);
          }
          tuft([brass,orange,lemon],thread,6,1);
        });
      },(g,t,c=rest)=>{
        g.rotation.z=t*3.7+3*tau*c.p*c.p-.93*c.load;
        g.position.z=.393-.108*c.load+.189*c.fire+.083*c.hit;
      });
    }
    function bridge(){
      boots(steel,.235,.592,.151);
      hull(orange,0,.756,0,.439,.332,.264);
      for(let i=-2;i<=2;i++)box(iron,i*.109,.748,.262,.043,.159,.05,-.38);
      head(1.138,0,()=>{
        hull(iron,0,0,0,.211,.147,.208);
        visor(.019,.19,.167,lime);
        hull(orange,0,.146,0,.261,.081,.263);
      });
      both(a=>hinge(a*.371,1,0,()=>{
        const x=a*(.203+.133*stage);
        both(b=>rod(orange,.044,[0,b*.142,0],[x,b*.142,0]));
        for(let i=0;i<=stage;i++){
          const k=i%2?1:-1;
          rod(bronze,.036,[i*x/(stage+1),k*.142,0],[(i+1)*x/(stage+1),-k*.142,0]);
        }
        hinge(x,0,0,()=>{
          rod(steel,.106,[0,.143,0],[0,-.49,0]);
          for(let i=0;i<3;i++)ring(iron,0,-.13-i*.074,0,.118,.118,.024,true);
          hull(orange,0,-.519,.074,.232,.254,.262);
          for(let i=-1;i<=1;i++)box(iron,i*.122,-.564,.302,.093,.242,.111);
          both(b=>box(lemon,b*.188,-.421,.292,.042,.136,.035,b*.21));
        },a*.064,0,(g,c)=>{
          g.rotation.x=.51*c.load-1.38*c.fire-.92*c.hit;
          g.rotation.z=-a*.57*c.fire;
        });
        disk(steel,x,0,.114,.137);disk(gold,x,0,.178,.083,.038,6);
        if(adult)fin(orange,[x,0,0],[x,.254,0],[x-a*.149,.636,-.067],.159,.109);
      },a*.116,0,(g,c)=>{
        g.rotation.z+=a*(.83*c.load-.09*c.hit);
        g.rotation.y=-a*(.63*c.fire+.59*c.hit);
      }));
      if(mid)box(steel,0,.944,-.22,1.287,.206,.181);
    }
    function boat(){
      tuft(jade,[[0,.164,-.661,.125],[0,.29,-.391,.439,.269],[0,.267,.321,.405,.225],[0,.492,.771,.039]],9,2);
      ring(bronze,0,.435,0,.454,.666,.041,true);
      both(a=>joint(a*.478,.41,0,()=>{
        rod(iron,.331,[-.102,0,0],[.102,0,0]);
        for(let i=0;i<10;i++){
          const f=tau*i/10;
          box(i%2?bronze:blue,0,Math.cos(f)*.329,Math.sin(f)*.329,.302,.132,.16,0,f);
        }
        rod(bronze,.206,[a*.082,0,0],[a*.139,0,0]);
        rod(blue,.124,[a*.135,0,0],[a*.161,0,0]);
        radial(6,(y,z,f)=>box(enamel,a*.16,.171*y,.171*z,.032,.173,.024,0,f));
        rod(bronze,.081,[a*.159,0,0],[a*.207,0,0]);
      },(g,t,c=rest)=>{
        g.rotation.x=t*1.2-.83*c.load+tau*2*c.p*c.p;
        g.position.x=a*(.478+.079*c.fire);
      }));
      rod(jade,.154,[0,.44,.472],[0,.814,.58]);
      head(.838,.586,()=>{
        hull(jade,0,0,0,.307,.218,.236);
        visor(.014,.205,.237,lemon);
        hull(bronze,0,-.149,.267,.217,.096,.19);
        both(a=>{
          fin(bronze,[a*.134,.077,0],[a*.216,.216,-.138],[a*.304,.339,-.369],.065);
          if(mid)rod(gold,.018,[a*.174,-.134,.407],[a*.406,-.022,.352],[a*.531,-.058,.125]);
        });
      });
      if(mid)hinge(0,.348,-.421,()=>{
        rod(bronze,.031,[0,0,0],[0,1.212,0]);
        for(let i=0;i<(adult?4:2);i++){
          const w=.466-i*.048;
          hull(i%2?enamel:blue,0,.393+i*.218,0,w,.115,.098);
          box(bronze,0,.288+i*.218,.074,w*2,.029,.025);
        }
        ball(gold,0,1.236,0,.081);
      },.11,0,(g,c)=>{
        g.rotation.y=.92*c.load-.29*c.fire;
        g.rotation.x=-.36*c.fire;
      });
    }
    function gate(){
      const tile=[0x0b374b,0x047a82,0x5cc8ae],wood=[0x68202d,0xb73228,0xf4632d];
      both(a=>both(b=>{
        const x=a*.289,z=b*.306;
        strut(wood,[x,.61,z],[x*1.24,.338,z],[x*1.24,.143,z],.117);
        hull(steel,x*1.24,.103,z+.032,.179,.098,.219);
        ring(bronze,x*1.24,.196,z,.121,.121,.026,true);
      }));
      hull(wood,0,.501,0,.445,.241,.519);
      head(.561,.493,()=>{
        hull(tile,0,0,0,.345,.264,.247);
        visor(.026,.229,.231,lemon);
        both(a=>{
          disk(bronze,a*.284,-.025,.188,.099);
          fin(bronze,[0,.166,.146],[a*.225,.156,.226],[a*.43,.287,.125],.067);
          fin(enamel,[a*.132,-.105,.171],[a*.134,-.184,.268],[a*.107,-.309,.27],.051);
        });
        hull(wood,0,-.131,.259,.133,.068,.067);
      });
      for(let i=0;i<=stage;i++){
        const y=.807+i*.315,w=.538-i*.083,d=.427-i*.064;
        joint(0,y,-.046,()=>{
          hull(bronze,0,-.083,-.008,w*.744,.136,d*.648);
          for(let j=-2;j<=2;j++){
            box(wood,j*w*.303,-.072,d*.493+.046,w*.142,.216,.058);
            disk(bronze,j*w*.276,.069,d,.047,.027,8);
          }
          hull(tile,0,.074,0,w,.091,d);
          both(a=>both(b=>{
            fin(tile,[0,.157,0],[a*w*.683,.074,d*b*.521],[a*w*1.349,.22,b*d*1.17],.116,.205);
            if(b>0)hinge(a*w,.066,d*.791,()=>{
              rod(bronze,.011,[0,0,0],[0,-.123,0]);ball(gold,0,-.129,0,.044,.064,.044);
              fin(wood,[0,-.17,0],[0,-.218,0],[0,-.263,0],.035,.019);
            },.317,a+i,(g,c)=>g.rotation.z+=a*(.61*c.load-.95*c.hit));
          }));
          if(i===stage)ball(gold,0,.215,0,.079,.115,.079);
        },(g,t,c=rest)=>{
          g.rotation.y=(i%2?-1:1)*(.55*c.load-.17*c.fire);
          g.position.y=y+(.077+i*.06)*c.fire-.061*c.hit;
        });
      }
    }
    function turbine(){
      boots(jade,.125,.601,.088);
      hull(enamel,0,.702,0,.364,.314,.217);
      disk(iron,0,.696,.209,.271);
      ring(jade,0,.696,.251,.247,.247,.028);
      function rotor(r,c){
        radial(3,(x,y,f)=>{
          fin(c,[0,0,0],[(x*.492-y*.193)*r,(y*.492+x*.193)*r,0],[x*r,y*r,0],.208*r,r*.097);
          fin(lime,[x*.46*r,y*.46*r,.041],[(x*.599-y*.198)*r,(y*.599+x*.198)*r,.037],
            [x*.947*r,y*.947*r,.012],.086*r,.015);
        });
        disk(bronze,0,0,.012,r*.209,.041);ball(lime,0,0,.056,r*.132);
      }
      spin(0,.696,.27,()=>rotor(.223,jade),3.8,-3);
      head(1.111,0,()=>{
        hull(jade,0,0,0,.236,.163,.209);
        visor(.009,.191,.161,lime);
        fin(bronze,[0,-.057,.184],[0,-.064,.255],[0,-.089,.406],.061,.062);
        both(a=>fin(enamel,[0,.098,0],[a*.129,.173,-.051],[a*.288,.327,-.21],.081,.113));
      });
      both(a=>hinge(a*.232,.827,-.056,()=>{
        fin(jade,[0,0,0],[a*.199,.098,-.039],[a*.441,.536,-.079],.12,.095);
        fin(enamel,[0,0,0],[a*.295,-.212,0],[a*.635,-.218,-.086],.114,.082);
        if(mid)spin(a*.421,.492,-.037,()=>rotor(adult?.45:.289,enamel),a*2.42,-a*2);
        if(adult){
          ring(jade,a*.421,.492,-.046,.483,.483,.034);
          fin(jade,[0,0,0],[a*.14,-.301,-.022],[a*.394,-.449,-.084],.099,.064);
        }
      },a*.133,0,(g,c)=>{
        g.rotation.z+=a*(.42*c.load-.82*c.fire);
        g.rotation.y=-a*.47*c.fire;
      }));
    }
    function alembic(){
      const grape=[0x371456,0x661781,0xb752cf],elixir=[0x095c72,0x11de96,lime];
      tuft(grape,[[0,.017,0,.414],[0,.169,0,.353],[0,.569,0,.236],[0,.702,0,.383]],8,1);
      both(a=>fin(pink,[a*.239,.78,-.126],[a*.323,.395,-.196],[a*.606,.046,-.467],.168,.115));
      // The flask's narrow neck is also the collar of the articulated mask.
      tuft(elixir,[[0,.188,.131,.219],[0,.267,.129,.299],[0,.476,.128,.284],[0,.748,.056,.086]],12,2);
      ring(enamel,0,.432,.128,.287,.287,.027,true);
      for(let i=0;i<3;i++)box(white,-.09,.29+i*.059,.412,.054+i*.021,.014,.017);
      head(.954,0,()=>{
        hull(iron,0,0,0,.274,.212,.249);
        visor(-.014,.231,.202,lime);
        ring(bronze,0,.142,0,.424,.349,.045,true);
        hull(grape,0,.136,0,.426,.066,.358);
        tuft(grape,[[0,.182,0,.289],[0,.33,0,.209],[.101,.519,0,.113],[.273,.487,0,.03]],8,2);
        star(gold,.253,.482,.041,.137);
      });
      both(a=>hinge(a*.273,.669,0,()=>{
        strut(grape,[0,0,0],[a*.167,-.161,.043],[a*.282,-.002,.155],.089);
        const x=a*.323,c=a>0?orange:elixir;
        hull(steel,x,.006,.167,.116,.081,.113);
        tuft(c,[[x,.034,.166,.074],[x,.112,.166,.117],[x,.351,.166,.118]],10,1);
        ring(bronze,x,.377,.165,.117,.117,.021,true);
        for(let j=0;j<3;j++)box(white,x,.156+.061*j,.284,.033+.015*j,.012,.009);
        joint(x,.35,.165,()=>{
          fin([white,c],[0,0,0],[0,.08,0],[a*.06,.261,0],.087,.074);
          fin([white,lemon],[0,0,.059],[-a*.041,.101,.048],[-a*.068,.161,.052],.033,.034);
        },(g,t,c=rest)=>{
          g.scale.y=.57+.11*Math.sin(t*8+a)+.62*c.load+1.54*c.fire;
          g.rotation.z=.17*Math.sin(t*7+a);
        });
        if(mid)rod(bronze,.021,[x,.109,.052],[a*.564,.089,-.235],[a*.502,.544,-.197],[a*.211,.218,-.211]);
        if(adult)joint(x,.577,.161,()=>{
          ball(c,0,0,0,.086);ball(c,a*.089,.164,0,.041);ball(white,-.021,.034,.069,.024);
        },(g,t)=>g.position.y=.555+.064*Math.sin(t*3+a));
      },a*.101,0,(g,c)=>{
        g.rotation.z+=a*(.67*c.load-.21*c.fire);
        g.rotation.x=.83*c.fire;
      }));
    }
    function deer(){
      const moss=[0x165052,0x43856d,0xb1da61];
      hull(moss,0,.609,-.086,.302,.229,.492);
      both(a=>both(b=>{
        const z=b*.321,x=a*.205;
        strut(enamel,[x,.692,z],[x*1.27,.356,z+.077*b],[x*1.319,.083,z],.088);
        hull(bronze,x*1.319,.071,z+.034,.086,.069,.122);
        ball(jade,x,.596,z,.124,.171,.134);
      }));
      tuft(enamel,[[0,.565,.171,.201],[0,.875,.27,.164],[0,1.006,.342,.132]],9,2);
      tail(()=>fin(jade,[0,0,0],[0,.171,-.137],[0,.22,-.426],.106,.09),0,.692,-.474);
      head(1.123,.395,()=>{
        hull(moss,0,0,0,.249,.192,.213);
        visor(.004,.188,.197,lime);
        hull(enamel,0,-.127,.199,.139,.091,.154);
        ball(iron,0,-.106,.346,.087,.043,.034);
        both(a=>{
          fin(jade,[a*.141,.055,0],[a*.288,.138,-.038],[a*.442,.103,-.14],.086,.044);
          joint(a*.146,.15,-.062,()=>{
            const h=.234+stage*.179;
            const path=(u,b)=>[a*.277*u+.068*b*Math.cos(tau*u),h*u,.081*b*Math.sin(tau*u)];
            both(b=>rod(b>0?bronze:jade,.027,...Array.from({length:10},(_,i)=>path(i/9,b))));
            for(let i=0;i<=4+stage;i++){
              const u=i/(4+stage);
              rod(enamel,.015,path(u,1),path(u,-1));
            }
            ball(bronze,a*.277,h,0,.076,.057,.061);
            ball(lime,a*.277,h,.046,.036);
            if(mid)fin(bronze,[a*.141,.024+h*.52,.011],[a*.35,.073+h*.56,-.005],[a*.488,.108+h*.866,-.07],.053);
            if(adult)fin(jade,[a*.283,-.023+h,.001],[a*.341,.068+h,-.023],[a*.521,.173+h,-.034],.094);
          },(g,t,c=rest)=>{
            g.scale.y=1+.038*Math.sin(t*4+a)-.35*c.load+.29*c.fire;
            g.rotation.set(.73*c.fire,-a*.47*c.fire,a*(.18*c.load-.25*c.fire));
          });
        });
      });
    }
    function prism(){
      function crystal(c,x,y,z,r){
        tuft(c,[[x,y-r*1.261,z,.001],[x,y,z,r],[x,y+r*1.216,z,.001]],4,1);
      }
      joint(0,.932,0,()=>{
        crystal(violet,0,0,0,.493);
        both(a=>{
          fin(blue,[a*.097,.094,.304],[a*.347,-.046,.087],[a*.503,-.545,-.162],.136,.168);
          if(mid)fin(pink,[a*.079,.174,.203],[a*.244,.299,.102],[a*.426,.602,.03],.1,.066);
        });
        visor(.002,.424,.233,cyan);
        crystal(bronze,0,.263,.261,.086);
        spin(0,0,-.194,()=>radial(3,(x,y,f)=>{
          box(steel,x*.392,y*.392,0,.073,1.431,.062,f);
          crystal(blue,-x*.785,-y*.785,0,.107);
          both(a=>crystal(a>0?cyan:pink,-x*.685+a*y*.094,-y*.685-a*x*.094,.046,.066));
        },tau/4),.36);
        both(a=>hinge(0,0,0,()=>{
          const x=a*.719;
          crystal(jade,x,-.084,.247,.155);
          if(adult){
            both(b=>crystal(b>0?violet:pink,x+b*.132,.125,.17,.072));
            box(bronze,x,-.084,.246,.39,.39,.056,.785);
            crystal(enamel,x,-.084,.297,.086);
          }
        },a*.349,0,(g,c)=>{
          g.rotation.z+=a*(.81*c.load-.41*c.fire);
          g.rotation.y=-a*.91*c.fire;
          g.position.z=.34*c.fire;
        }));
      },(g,t)=>{g.position.y=.996+.058*Math.cos(t*2.37);g.rotation.y=.224*Math.sin(t*2)});
    }
    function astrolabe(){
      const space=[0x111738,0x3f3b97,0x8c7bea];
      hull(space,0,.096,0,.368,.094,.353);
      ring(bronze,0,.173,0,.297,.297,.033,true);
      tuft(steel,[[0,.185,0,.237],[0,.339,0,.088],[0,.63,0,.033]],8,1);
      head(.921,0,()=>{
        ball(space,0,0,0,.339);
        lens(0,.025,.279,.18,hot);
        both(a=>fin(bronze,[0,.127,.346],[a*.149,.169,.239],[a*.302,.274,.081],.053));
      });
      // Inclined gimbal planes intersect only at the common axis.
      for(let i=0;i<=stage;i++){
        const r=.472+.124*i,c=[cyan,hot,lemon][i];
        joint(0,.921,0,()=>{
          ring(i%2?steel:bronze,0,0,0,r,r,.027);
          radial(12,(x,y,f,j)=>box(j%3?gold:c,x*r,y*r,0,j%3?.064:.127,.023,.045,f));
          spin(0,0,0,()=>{
            both(a=>{
              ball(a>0?c:steel,a*r,0,0,.086);
              ring(a>0?white:c,a*r,0,0,.119,.119,.014,true);
            });
          },i%2?-1.327:1.69+i*.314);
        },(g,t,c=rest)=>{
          g.rotation.set(.19+.18*Math.sin(t*1.7+i)+.82*c.load,.216+.858*i*(1-c.fire),i*1.472+tau*c.p,'ZXY');
          g.scale.setScalar(1+.19*c.load-.31*c.fire+.23*c.hit);
        });
      }
    }
    function dynamo(){
      const volt=[0xd56401,0xffc11b,0xfff55a];
      both(a=>{
        strut(volt,[a*.24,.679,-.056],[a*.393,.386,.225],[a*.416,.156,-.038],.146);
        ball(iron,a*.249,.594,-.024,.172,.207,.208);
        ball(cyan,a*.416,.574,-.021,.036,.096,.096);
        hull(steel,a*.419,.091,.086,.152,.087,.217);
        both(b=>fin(enamel,[a*.415+b*.062,.103,.186],[a*.416+b*.072,.096,.284],
          [a*.418+b*.087,.02,.431],.051,.071));
      });
      tuft(volt,[[0,.561,-.53,.158],[0,.631,-.114,.327],[0,.774,.25,.299],[0,1.058,.345,.146]],8,2);
      tail(()=>{
        fin(volt,[0,0,0],[0,.017,-.399],[0,.447,-.882],.149,.181);
        fin(cyan,[0,.198,-.572],[0,.388,-.814],[0,.54,-.993],.092,.063);
      },0,.598,-.323,.356);
      head(1.131,.461,()=>{
        hull(iron,0,0,0,.263,.191,.276);
        hull(volt,0,-.127,.227,.22,.077,.213);
        visor(.014,.239,.209,cyan);
        both(a=>{
          fin(volt,[0,.114,.191],[a*.187,.161,.082],[a*.328,.31,-.248],.118,.127);
          fin(enamel,[a*.151,-.13,.317],[a*.16,-.22,.314],[a*.153,-.309,.281],.044);
          if(adult)fin(cyan,[a*.147,.072,.172],[a*.321,.11,.02],[a*.47,.161,-.212],.049);
        });
      });
      both(a=>hinge(a*.226,.81,.073,()=>{
        strut(steel,[0,0,0],[a*.137,-.172,.194],[a*.202,-.144,.417],.082);
        hull(volt,a*.202,-.144,.401,.136,.091,.123);
        for(let i=-1;i<=1;i++){
          const x=a*.201+i*.075;
          fin([steel,cyan],[x,-.146,.46],[x,-.119,.596],[x,-.202,.718-i*i*.053],.038,.039);
        }
        if(mid){
          const x=a*.212;
          rod(iron,.063,[0,0,-.131],[x,.636,-.429]);
          for(let i=0;i<3+stage;i++){
            const u=.346+i*.132;
            ring(i%2?bronze:orange,x*u,u*.636,-.131-.298*u,.127,.131,.033,true);
          }
          ball(steel,x,.613,-.41,.135);
          if(adult)fin(cyan,[x,.64,-.411],[x+a*.108,.748,-.412],[x+a*.068,.947,-.371],.067);
        }
      },a*.129,0,(g,c)=>{
        g.rotation.z+=a*(.76*c.load-.33*c.fire);
        g.rotation.x=-.69*c.load+.34*c.fire;
        g.rotation.y=-a*.31*c.fire+.08*c.fire*Math.sin(53*c.p);
      }));
    }
    function judge(){
      const wine=[0x571432,0x962142,0xd74e4a];
      boots(iron,.171,.569,.127);
      tuft(iron,[[0,.188,0,.38],[0,.576,0,.19],[0,.923,0,.343],[0,1.025,0,.179]],8,1);
      both(a=>{
        fin(wine,[a*.21,.974,0],[a*.216,.584,.101],[a*.518,.082,-.431],.182,.15);
        fin(bronze,[a*.203,.936,.126],[a*.157,.736,.201],[0,.37,.316],.043,.027);
        strut(steel,[a*.24,.906,0],[a*.428,.641,.057],[a*.427,.721,.297],.089);
        hull(wine,a*.298,.921,.021,.167,.117,.191);
        hull(bronze,a*.427,.721,.297,.097,.093,.112);
      });
      head(1.19,0,()=>{
        hull(enamel,0,0,0,.241,.211,.207);
        box(wine,0,.024,.194,.489,.114,.081);
        both(a=>box(lemon,a*.122,.018,.236,.139,.026,.011,a*.2));
        hull(iron,0,.222,0,.286,.086,.265);
        box(bronze,0,.214,.263,.423,.032,.033);
        if(mid)both(a=>fin(bronze,[a*.104,.14,.06],[a*.246,.287,.114],[a*.342,.549,.016],.074));
      });
      hinge(.427,.721,.313,()=>{
        rod(bronze,.036,[0,-.63,0],[0,.602,0]);
        for(let i=0;i<3;i++)ring(wine,0,.361+i*.065,0,.066,.066,.019,true);
        disk(wine,0,.567,.03,.079,.024,4);
        disk(gold,0,.567,.059,.042,.015,4);
        fin(enamel,[0,.53,0],[0,.67,0],[0,.976,0],.093,.065);
        if(adult)both(a=>fin(bronze,[0,.496,0],[a*.118,.644,0],[a*.133,.768,0],.042));
      },.08,0,(g,c)=>{
        g.rotation.z+=.43*c.load-.38*c.fire;
        g.rotation.x=-.56*c.load+1.34*c.fire+.36*c.hit;
      });
      rod(bronze,.023,[-.422,.715,.322],[-.602,.99,.468]);
      hinge(-.602,.99,.468,()=>{
        const w=.206+stage*.036;
        box(bronze,0,0,0,w*2,.053,.051);
        star(gold,0,0,.038,.109);
        both(a=>hinge(a*w,0,0,()=>{
          both(b=>rod(gold,.011,[0,0,0],[b*.136,-.282,0]));
          tuft(bronze,[[0,-.358,0,.051],[0,-.288,0,.166]],10,1);
          if(mid)ball(wine,0,-.27,0,.072);
        },-.153,0,(g,c)=>g.rotation.z+=-.49*c.load+.32*c.fire+a*.38*c.hit));
      },.153,0,(g,c)=>g.rotation.z+=.49*c.load-.32*c.fire);
    }
    function camera(){
      const leather=[0x532435,0x96412a,0xd87636];
      radial(3,(x,z)=>{
        const tip=[x*.534,.069,z*.531];
        strut(steel,[0,.753,0],[x*.248,.384,z*.258],tip,.067);
        hull(iron,...tip,.121,.065,.123);
      },-tau/4);
      ring(bronze,0,.637,0,.188,.188,.04,true);
      head(.964,0,()=>{
        hull(leather,0,0,0,.397,.273,.244);
        box(steel,0,.006,.226,.665,.411,.106);
        disk(iron,0,0,.337,.204,.116);
        joint(0,0,.451,()=>{
          disk(steel,0,0,-.097,.188,.097);
          ring(bronze,0,0,-.04,.211,.211,.021);
          radial(12,(x,y,f)=>box(iron,x*.199,y*.199,-.081,.028,.053,.095,f));
          lens(0,0,0,.165,cyan);
        },(g,t,c=rest)=>{
          g.position.z=.451+.019*Math.cos(2.4*t)+.083*c.load+(.086+.063*Math.sin(47*c.p))*c.fire;
          g.rotation.z=.89*c.load-.22*c.fire;
        });
        both(a=>{
          const r=.178+.034*stage;
          spin(a*.264,r+.196,0,()=>{
            disk(iron,0,0,0,r,.081);
            disk(steel,0,0,.083,.931*r,.022);
            radial(5,(x,y)=>disk(iron,x*.581*r,y*.581*r,.11,.211*r,.014));
            disk(gold,0,0,.108,.181*r);
          },a*1.39);
        });
        if(mid){
          box(iron,.453,.203,0,.227,.265,.191);
          box(white,.493,.243,.098,.181,.126,.034);
          ball(hot,.494,.131,.111,.042);
          rod(bronze,.033,[-.297,.103,.122],[-.573,.174,.107]);
          tuft(orange,[[-.542,.169,.013,.092],[-.596,.185,.212,.073],[-.701,.223,.409,.206]],9,2);
          disk(iron,-.701,.223,.411,.156,.026);disk(gold,-.701,.223,.454,.047,.028);
        }
        if(adult)tail(()=>{
          const path=i=>[.109*i,-.048*i+.077*Math.sin(i),-.091-.057*i];
          for(let i=0;i<6;i++){
            const [x,y,z]=path(i);
            box(iron,x,y,z,.184,.147,.037,.512*Math.cos(i)-.42,0,.478);
            box(ivory,x,y,z+.027,.089,.088,.011,.512*Math.cos(i)-.42,0,.478);
          }
        },.255,.037,-.094,.23);
      });
    }
    function scribe(){
      const patina=[0x124149,0x188572,0x88cba4];
      boots(ink,.135,.554,.092);
      tuft(patina,[[0,.143,0,.341],[0,.606,0,.204],[0,.807,0,.29],[0,.929,0,.188]],8,1);
      for(let i=-2;i<=2;i++)box(i%2?bronze:jade,i*.089,.372,.248-Math.abs(i)*.026,.066,.317,.066,i*.099,-.223);
      ring(bronze,0,.574,0,.23,.228,.036,true);
      head(1.126,0,()=>{
        hull(bronze,0,0,0,.232,.213,.208);
        visor(-.014,.194,.161,cyan);
        hull(patina,0,.211,-.026,.292,.103,.272);
        box(iron,0,.33,0,.762,.071,.525,0,.039);
        star(gold,0,.219,.243,.087);
        both(a=>{
          rod(bronze,.014,[a*.324,.328,.198],[a*.324,.049,.198]);
          ball(red,a*.324,.021,.199,.032,.061,.032);
          fin(iron,[a*.156,-.065,.169],[a*.113,-.172,.144],[0,-.31,.213],.084,.066);
        });
      });
      both(a=>{
        hinge(a*.204,.822,0,()=>{
          strut(patina,[0,0,0],[a*.173,-.186,.08],[a*.249,-.074,.337],.129);
          ball(bronze,a*.262,-.057,.34,.094);
          if(a>0){
            rod(bronze,.036,[.154,-.476,.339],[.427,.497,.339]);
            fin([ivory,ink],[.415,.483,.339],[.468,.654,.339],[.62,.858,.339],.094,.076);
            ring(red,.417,.481,.339,.061,.061,.021,true);
            for(let i=0;i<3;i++)rod(ink,.041,[.385-.011*i,.351-.041*i,.339],[.39-.011*i,.37-.041*i,.339]);
            ball(jade,.156,-.471,.339,.06);
          }else{
            box(ivory,-.16,.014,.374,.498,.296,.039,.22);
            for(let i=0;i<4;i++)box(ink,-.313+.087*i,-.021+.02*i,.401,.024,.13,.014,.22);
            box(red,-.031,-.044,.403,.053,.056,.021,.22);
          }
        },a*.094,0,(g,c)=>{
          g.rotation.z+=a<0?-.49*c.load:.72*c.load-.63*c.fire+.22*c.fire*Math.sin(c.p*21);
          g.rotation.x=a>0?1.15*c.fire:.33*c.load;
          g.rotation.y=-a*.49*c.fire;
        });
        hinge(a*.204,.693,-.196,()=>{
          for(let i=0;i<3+stage*2;i++){
            const x=a*(.111+.109*i),y=.235+.126*i-.011*i*i,z=-i*.035;
            const f=-a*(.053+i*.067);
            box(i%2?bronze:ivory,x,y,z,.105,.793,.061,f);
            for(let j=-1;j<=1;j++)box(ink,x,y+j*.069,z+.034,.049,.026,.009,f);
            both(b=>ball(red,x-b*.256*Math.sin(f),y+b*.256*Math.cos(f),z+.038,.025));
          }
        },a*.094,0,(g,c)=>{
          g.rotation.y=a*.97*c.load;
          g.rotation.z+=a*(.21*c.load-.49*c.fire);
        });
      });
    }
    [rider,shuttle,clock,server,abacus,dancer,satellite,chess,drill,bridge,boat,
      gate,turbine,alembic,deer,prism,astrolabe,dynamo,judge,camera,scribe][dept]();
  }
};
