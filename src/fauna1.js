'use strict';
globalThis.SpiritFamilies ??= {};
globalThis.SpiritFamilies[1] = {
  name:'林间走兽',
  entries:[
    ['巡线狼','追迹狼','苍环御狼','闭环围猎','#157da4','你在学堂路画条线，我能沿着它跑到天亮。'],
    ['追风羚','破云羚','逐日长羚','激波冲刺','#3279cd','风洞的门一开，我就知道今天该往哪边跑了。'],
    ['疑点熊猫','反例熊猫','求索小熊猫','反证回旋','#c84e2d','你说所有尾巴都是直的？请看我身后！'],
    ['暗格豹','潜行豹','夜幕影豹','并行伏击','#7150c8','嘘，我在紫荆楼下捉一只会隐身的虫子。'],
    ['铜钱豚','攒金豕','鎏金豪彘','金库震荡','#ba7316','食堂找的零钱攒久了，竟长成了两颗金牙！'],
    ['蘸彩狐','飞白狐','五色丹狐','泼彩长卷','#d34c88','今早大草坪的那片霞，是我洗笔时洒的。'],
    ['听砂狐','寻频狐','星阵耳廓狐','相控回声','#138bae','一只耳朵听上课铃，另一只听得到星星。'],
    ['棋子猞','对弈猞猁','纵横猞猁','交叉封盘','#147f76','茶园这局棋，你再想三步，我再让一爪。'],
    ['锥头犀','铆甲犀','破岩重犀','螺旋攻坚','#b44832','实习车间的钻头，还是照着我的角磨的呢。'],
    ['夯土象','拱卫象','千钧猛犸','拱券镇地','#9a592d','桥上自行车再多，也比我踮脚过桥轻巧。'],
    ['涧角牛','踏浪牛','镇澜水牛','分洪断浪','#167d9d','等我把角放低，万泉河就多出两道弯啦。'],
    ['驮砖驼','叠檐驼','重楼宝驼','飞檐合围','#ae6036','评图快迟到了，把你的模型放在我背上！'],
    ['苔鼻兽','扫叶兽','青岚食蚁兽','绿荫净界','#358356','落叶留给泥土，藏在下面的糖纸我来捡。'],
    ['火绒刺','焰尖刺','焰谱豪猪','焰色齐射','#d94c36','今天的焰色实验，借我背上第三排刺就好。'],
    ['双芽兔','螺旋兔','双链月兔','碧光复生','#26956b','两只耳朵一碰，昨天的豆苗就长高了一截。'],
    ['卷角咩','弧光羊','黄金螺羊','等角涡旋','#178984','我量过了，我的角每转一圈都比上一圈大。'],
    ['摆尾袋鼠','跃迁袋鼠','引力星袋鼠','弹性碰撞','#7150b0','在操场上跳得够高，就能多看一秒日落。'],
    ['伏电虎','掣电虎','霆纹白虎','雷磁裂爪','#be7316','主楼的灯刚亮，我的胡须就全竖起来啦。'],
    ['小印狮','持衡狮','明鉴金狮','金衡裁断','#ac3b51','两边的证词都听完，我才肯抬起这只爪。'],
    ['探头獴','前线獴','追光狐獴','连线速报','#c6503c','那边银杏落了第一片叶子，快把话筒给我！'],
    ['墨团貘','枕书貘','南柯梦貘','长夜入卷','#68539e','昨晚你在老馆睡着，梦里那首诗我记下了。'],
  ],
  draw(q,dept){
    const {stage,adult,mid,tau,joint,both,ball,box,tuft,rod,ring,star,tail,head,
      ink,night,white,ivory,gold,lemon,brass,aqua,blush,teal,leaf,red}=q;
    const pearl=[0xb4c7db,0xfaf8f2,white], steel=[0x344566,0x89a2c1,0xe1eefa],
      brasswork=[0xb15519,gold,lemon], sky=0x43caff, jade=0x36e5a1, navy=0x172346;
    const size=[.77,.9,1][stage];
    // Keep the sculpt in its original frame while rotating it around a bone.
    function hinge(x,y,z,paint,pose){
      joint(x,y,z,()=>joint(-x,-y,-z,paint),pose);
    }
    // Paths are given for the right side and reflected about the sagittal plane.
    function arc(c,a,...path){tuft(c,path.map(([x,...p])=>[a*x,...p]),9,3)}
    function lock(c,a,p,m,e,r,d=r*.69){arc(c,a,[...p,r*.7,d],[...m,r,d],[...e,0])}
    function gem(c,x,y,z,w,h=w){
      tuft(c,[[x,y-h,z,.001],[x,y,z,w,w*.62],[x,y+h,z,0]],5,1);
    }
    function scarf(c,y,z){
      ring(c,0,y,z,.248,.235,.057,true);
      both(a=>lock(c,a,[.06,y,z-.16],[.34,y+.02,z-.42],[.68,y+.21,z-.86],.092,.034));
    }
    // Jointed hocks, weight-bearing forelegs and a staggered stance.
    function stride(coat,sock,h,w,l,r,hoof=false,bib=ivory,gear){
      h*=size;l*=size;
      const chest=l*.66;
      ball(coat,0,h,0,w,w*.88,l+w*.59,0,-.08);
      ball(coat,0,h+.065,chest,w*1.03,w*1.08,w*.99);
      ball(bib,0,h+.078,chest+w*.48,w*.81,w*.95,w*.64);
      both(a=>both(b=>{
        const x=(b>0?.65:.73)*a*w,z=b*(l*.81+a*.056),f=z+(b<0?-.071:.017);
        hinge(x,h,z,()=>{
          ball(coat,x,h-.021,z,r*1.32,r*(b>0?1.69:1.93),r*(b>0?1.34:1.6),0,b*.32);
          tuft([sock,sock,coat,coat],[[x*1.21,.081,f,r*.76],
            [x*1.17,h*.44,f-.075,r*.65],[x*1.08,h*.69,z-b*.064,r*.91],[x,h,z,r*1.14]],10,3);
          if(b>0&&gear)gear(a,x*1.21,f,r);
          if(hoof){
            both(s=>tuft(sock,[[x*1.21+s*r*.5,.003,f+.018,r*.48,r*1.11],
              [x*1.21+s*r*.45,.058,f+.02,r*.5,r*1.12],[x*1.21+s*r*.29,.145,f,r*.398,r*.72]],8,2));
          }else{
            ball(sock,x*1.21,.083,f+.053,r*1.16,.084,r*1.46);
            for(let i=-1;i<=1;i++)ball(sock,x*1.21+i*r*.58,.058,f+r*1.21+.042,r*.47,.057,r*.61);
          }
        },(g,t,{load=0,fire=0,hit=0,follow=0}={})=>{
          // Foreleg reach differs for a charge, a swat and a stamp.
          const reach=dept===17?1.12:dept===18?1.04:dept===7?.83:dept===3?.97:hoof?.43:.58;
          const stomp=dept===9||dept===4||dept===18;
          const leading=dept===17||dept===7||dept===18?a>0?1:.28:1;
          const drive=stomp?-.79*load+.14*hit:.24*load-.32*hit;
          g.rotation.x=b>0?leading*(drive-reach*fire)+.09*follow:.19*load+.38*fire-.11*hit;
          g.rotation.z=a*(b>0?(.21*load+(dept===7?-.37:.19)*fire):.09*fire);
        });
      }));
      return h;
    }
    function neck(c,y,z,Y,Z,r){
      tuft(c,[[0,y,z,r*1.24],[0,(y+Y)*.5,(z+Z)*.5,r],[0,Y,Z,r*.8]],13);
    }
    // A tapered skull, projecting bridge and slanted blinking eyes.
    function mask(c,iris,w,h,d,muzzle=ivory,snout=.105,brow=ink,nose=ink){
      tuft(c,[[0,-h,.036,w*.32,d*.39],[0,-h*.68,.026,w*.82,d*.8],
        [0,-h*.06,0,w,d],[0,h*.55,-.016,w*.86,d*.9],[0,h*.93,-.024,w*.49,d*.57],[0,h,-.022,.012]],16,3);
      if(muzzle){
        tuft(muzzle,[[0,-h*.36,d*.48,w*.55,h*.45],[0,-h*.42,d*.96,w*.46,h*.37],
          [0,-h*.33,d+snout,w*.29,h*.243]],12,3);
        ball(nose,0,-h*.228,d+snout,w*.226,h*.13,w*.103);
        both(a=>rod(ink,.008,[0,-h*.36,d+snout+.004],[.1*a*w,-h*.425,d+snout+.005],[.197*a*w,-h*.37,d+snout+.003]));
      }
      const r=w*(adult?.217:mid?.235:.253),b=r*(adult?.64:mid?.77:.91);
      joint(0,h*.073,d*.831,()=>both(a=>{
        const x=a*w*.52;
        function eye(col,u,v,z,rx,ry,rz){
          ball(col,x+u*a,v,z,rx,ry,rz,.255*a,0,.56*a);
        }
        eye(ink,0,0,0,r*1.14,b*1.23,.031);
        eye(white,-.001,-.002,.01,r,b,.034);
        eye([iris,ink],-.006,0,.03,b*.92,b*.98,.022);
        eye(ink,-.009,.002,.042,b*.48,b*.82,.015);
        ball(white,x-.015,b*.39,.054,b*.26);
      }),(g,t,c)=>{
        const blink=Math.max(0,Math.cos((t-1.17)*1.91+.85+dept*.221))**168;
        const focus=Math.min(1,(c?.load??0)+(c?.fire??0)+(c?.hit??0));
        g.scale.y=1-.955*blink*(1-focus)-.42*(c?.load??0)+.11*(c?.fire??0)-.28*(c?.hit??0);
      });
      both(a=>lock(brow,a,[.226*w,.1*h,d*.97],[w*.525,h*.334,d*.826],[w*.967,h*.48,d*.41],.134*h,.032));
    }
    function points(c,w,h,inner=blush,spread=.172){
      both(a=>{
        const x=.696*w,y=h*.51,u=x+spread,v=h+.224;
        lock(c,a,[x,.102,0],[x+.31*spread,y+.116,-.025],[u,v,-.114],w*.324,.092);
        lock(inner,a,[x,.167,.074],[x+.29*spread,y+.126,.056],[u-.03,v-.06,-.062],w*.17,.036);
      });
    }
    function rounds(c,w,y,inside=blush,r=.109){
      both(a=>{
        ball(c,w*a,y,-.047,r,r*.93,.064,-a*.34);
        ball(inside,w*a,y,.001,r*.674,r*.62,.028,-a*.34);
      });
    }
    function ruff(c,w,n=2){
      both(a=>{for(let i=0;i<n;i++)
        lock(c,a,[.58*w,.041-i*.069,.07],[w*.956,-i*.071,.01],[w*(1.57-i*.11),.087-i*.152,-.142],w*.265);
      });
    }
    function plume(c,y,z,r=.16){
      tail(()=>tuft(c,[[0,0,0,.065],[.129,.036,-.263,r],[.29,.284,-.435,r*1.11],[.245,.59,-.37,r*.56],[.093,.735,-.278,0]],12),0,y,z);
    }
    function pennant(c,y,z){
      tail(()=>tuft(c,[[0,0,0,.064],[.067,-.186,-.192,.051],[.092,-.38,-.215,.095],[.116,-.56,-.19,0]]),0,y,z);
    }
    function whiskers(c,w,y,z){
      both(a=>{
        for(let i=0;i<3;i++)lock(c,a,[w*.37,y-.021*i,z],[w*.93,y-.024*i,z+.038],[w*1.64,y+.062-i*.083,z-.128],.009,.006);
      });
    }
    function bracers(c,trim){
      if(!adult)return;
      return (a,x,f,r)=>{
        const z=f-.034;
        tuft(c,[[x,.135,z+.033,r*.811],[x,.238,z,r*.88],[x,.315,z-.023,r*1.01]],10);
        ring(trim,x,.295,z-.017,r,r,.016,true);
        gem(trim,x,.224,z+r*.9,r*.247,.055);
        both(s=>lock(trim,1,[x+s*r*.76,.28,z],[x+s*r*.64,.222,z+r*.53],[x,.153,z+r*.89],.015));
      };
    }
    function wolf(){
      const coat=[navy,0x245092,0x34c4cf],h=stride(coat,navy,.734,.294,.417,.122,false,pearl,bracers(navy,aqua));
      neck(coat,h,.22,h+.421,.374,.218);
      plume([navy,0x2c7dab,aqua,white],h,-.48,.196);
      if(mid)scarf([navy,teal,aqua],h+.235,.353);
      both(a=>joint(a*.463,h+.288,-.055,()=>{
        const r=adult?.222:mid?.142:.099;
        ring([navy,sky,aqua],0,0,0,r,r,.019);
        for(let i=0;i<3+stage*2;i++){
          const t=tau*i/(3+stage*2);
          gem(i?white:lemon,r*Math.cos(t),r*Math.sin(t),0,i?.024:.041);
        }
        if(adult)both(s=>lock(white,s,[.143,-.103,0],[.24,-.015,0],[.241,.111,0],.024));
      },(g,t,c)=>{
        g.rotation.z=a*(t*.63+(c?tau*(c.p+c.r):0));
        g.rotation.y=a*(.37+.11*Math.sin(t*2)+(c?.load??0)*.78);
        g.position.z=-.055+(c?.fire??0)*.44;
        g.scale.setScalar(1+(c?.fire??0)*.53);
      }));
      head(h+.48,.44,()=>{
        mask(coat,aqua,.31,.26,.28,pearl,.188,navy);
        points([navy,teal,aqua],.31,.36,sky);ruff([white,0x8dbace,navy],.32,2+stage);
        for(let i=0;i<=stage;i++)lock([navy,sky,aqua],1,[0,.14,.081-i*.105],[0,.257,.01-i*.12],[0,.327+.064*i,-.197-i*.126],.069);
        gem(aqua,0,.145,.236,.04,.073);
        if(adult)both(a=>lock(aqua,a,[.213,-.052,.206],[.292,-.019,.158],[.416,.067,.05],.018));
      });
    }
    function antelope(){
      const cuff=bracers(0x1d5bb7,gold);
      const h=stride(pearl,navy,.869,.239,.388,.096,true,sky,(a,x,f,r)=>{
        cuff?.(a,x,f,r);
        if(adult)for(let j=0;j<2;j++){
          lock([gold,lemon,white],a,[.18,.494,f-.065],[.242,.605+j*.058,f-.175],[.317,.696+j*.13,f-.423],.047);
        }
      });
      neck(pearl,h,.272,h+.49,.477,.175);
      pennant([white,sky,navy],h,-.44);
      if(mid)scarf([0x154ca9,sky,white],h+.317,.398);
      both(a=>{
        lock([navy,sky],a,[.2,h,.277],[.274,h+.094,.042],[.222,h+.138,-.367],.064,.035);
      });
      head(h+.515,.484,()=>{
        mask(pearl,sky,.241,.217,.242,pearl,.172,0x1d5bb7);
        if(mid)lock([sky,white],1,[0,.148,-.031],[0,.226,-.138],[0,.303,-.427],.086);
        both(a=>{
          hinge(a*.1,.142,0,()=>{
            lock([sky,white],a,[.135,.086,0],[.278,.145,-.081],[.44,.217,-.252],.073);
            const r=.47+.27*stage;
            arc([navy,0x13429e,gold,white],a,[.098,.138,0,.068],[.158,.166+.26*r,-.099*r,.058],
              [.226,.19+.473*r,-.37*r,.031],[.325,.184+.64*r,-.706*r,0]);
            if(adult)lock([navy,sky],a,[.178,.486,-.153],[.255,.563,-.216],[.399,.66,-.36],.038);
            for(let j=0;j<=stage;j++)lock([gold,lemon],a,[.136+j*.029,.137+r*(.18+j*.099),-.05*r-j*.057],[.19+j*.034,.163+r*(.24+j*.105),-.088*r-j*.077],[.28+j*.053,.182+r*(.27+j*.129),-.204*r-j*.123],.026);
          },(g,t,{load=0,fire=0,follow=0}={})=>{
            g.rotation.x=.045*Math.cos(t*3)-.4*load+.58*fire-.09*follow;
            g.rotation.z=a*(.13*load-.22*fire);
          });
        });
        gem(gold,0,.11,.196,.036,.08);
      });
    }
    function redPanda(){
      const rust=[0x721f24,0xd44323,0xff9138],h=.52*size;
      ball(rust,0,h,0,.337,h,.29);ball(ink,0,h-.058,.103,.298,h*.88,.236);
      both(a=>{
        ball(ink,a*.213,.106,.066,.162,.109,.202);
        hinge(.25*a,h+.184,.02,()=>{
          const lift=a>0?.19:0;
          arc([rust,ink,ink],a,[.25,h+.184,.02,.109],[.36,h,.127,.113],[.287,h-.017+lift,.317,.097]);
          ball(ink,.287*a,h-.017+lift,.317,.108);
          for(let i=-1;i<=1;i++)ball(brass,.287*a+.044*i,h+.01+lift,.408,.018,.032,.015);
        },(g,t,{load=0,fire=0,follow=0}={})=>{
          g.rotation.x=.04*Math.cos(3*t+a)-.52*load+.61*fire-.24*follow;
          g.rotation.z=a*(.06*Math.sin(t*2)-.23*load+.41*fire);
        });
      });
      tail(()=>{
        const path=[[0,0,0,.081],[.366,.037,-.295,.173],[.666,.363,-.374,.152],[.62,.689,-.328,.14],[.402,.835,-.265,.129],[.229,.704,-.22,.088],[.228,.591,-.16,0]];
        tuft([ink,rust,ivory,rust,ivory,rust,ivory,rust,ink],path,12);
        if(adult)gem(lemon,.215,.467,-.162,.069,.084);
      },0,.209,-.14,.13);
      if(mid){
        hinge(0,h-.103,.357,()=>{
          box(0x1c796b,0,h-.103,.357,.434,.281,.068,-.15);
          box(ivory,0,h-.103,.36,.407,.253,.089,-.15);
          box(teal,0,h-.103,.4,.43,.266,.024,-.15);
          if(adult){
            rod(brasswork,.021,[-.192,h-.198,.427],[-.153,h+.038,.427]);
            star(gold,0,h-.103,.425,.107);
            for(let j=0;j<3;j++)box(gold,.131,h-.07-.038*j,.423,.043,.012,.004,-.15);
          }
        },(g,t,{load=0,fire=0,follow=0}={})=>{
          g.rotation.z=.044*Math.sin(2.7*t)-.38*load+1.27*fire-.18*follow;
          g.position.y=h-.103+.093*load+.28*fire;
          g.position.z=.357+.32*fire;
        });
      }
      head(h+.448,.105,()=>{
        mask(rust,gold,.358,.298,.293,white,.099,white);
        points([ink,rust,white],.37,.261,ink,.146);ruff([ivory,white],.342);
        both(a=>lock(white,a,[.241,.103,.139],[.292,-.012,.179],[.158,-.196,.236],.059,.024));
      });
    }
    function strike(c,trim){
      const cuff=bracers(c,trim);
      return (a,x,f,r)=>{
        cuff?.(a,x,f,r);
        joint(x,.067,f+r*1.4,()=>{
          for(let j=-1;j<=1;j++){
            const u=j*r*.58;
            tuft([c,trim,white],[[u,0,0,.026],[u,.016,.094,.028],[u,-.034,.175+.027*stage,0]],7,2);
          }
        },(g,t,c)=>{g.scale.z=.59+(c?.load??0)*.52+(c?.fire??0)*1.4});
      };
    }
    function panther(){
      const coat=[0x130f2e,0x302261,0x574196],violet=0xcf75ff,h=stride(coat,ink,.542,.31,.493,.148,false,night,strike(ink,violet));
      tail(()=>{
        tuft([coat,ink,violet],[[0,0,0,.077],[.226,.163,-.236,.053],[.557,.626,-.372,.044],[.379,.942,-.183,.037],[.19,1,-.04,0]]);
        for(let i=0;i<=stage;i++)box(i%2?aqua:violet,.14-.105*i,1+.066*i,-.03,.081,.081,.081,.37);
      },0,h,-.517);
      both(a=>{
        hinge(a*.337,h+.084,.31,()=>{
          for(let i=0;i<=stage;i++)box(i%2?aqua:violet,a*(.337-i*.014),h+.084,.381-i*.128,.047,.176,.056,0,-.64);
          for(let i=0;i<stage+2;i++)box(i%2?violet:aqua,.34*a,h-.049,.325-.119*i,.036,.042,.046,.53);
        },(g,t,{load=0,fire=0}={})=>{
          g.position.x=a*(.337+.014*Math.cos(t*4)+.26*fire);
          g.rotation.y=a*(-.24*load+1.34*fire);
          g.scale.y=1+.61*fire;
        });
      });
      head(h+.245,.562,()=>{
        mask(coat,violet,.315,.26,.286,night,.12,violet,0xbd8dff);
        rounds(coat,.241,.18,night);
        if(mid)both(a=>{
          gem(aqua,.227*a,-.094,.21,.019,.052);
          lock(white,a,[.112,-.1,.333],[.119,-.158,.358],[.112,-.239,.386],.032);
          if(adult)for(let i=0;i<3;i++)lock([violet,0x423387],a,[.205,.045-i*.069,.128],[.35,.125-i*.09,.011],[.469,.277-i*.126,-.266],.049);
        });
      });
    }
    function boar(){
      const coat=[0x542334,0x994827,0xdc7733],h=stride(coat,ink,.633,.41,.42,.145,true,brass);
      tail(()=>rod(brass,.034,[0,0,0],[0,.172,-.117],[.067,.267,-.056],[.116,.187,.004],[.042,.156,-.043]),0,h,-.612);
      hinge(0,h+.26,0,()=>{
        for(let i=0;i<4+stage;i++)lock([ink,brass,gold],1,[0,h+.24,.327-i*.128],[0,h+.412,.24-i*.128],[0,h+.59+.075*stage-i*.031,.083-i*.128],.116);
      },(g,t,{load=0,fire=0,hit=0}={})=>{
        g.rotation.x=.07*Math.cos(t*3)-.36*load+.52*fire;
        g.scale.y=1+.38*load-.24*hit;
      });
      head(h+.122,.497,()=>{
        mask(coat,gold,.425,.385,.368,false,0,ink);
        points(coat,.409,.245,blush,.18);
        ball([brass,blush],0,-.119,.418,.208,.141,.109);
        both(a=>{
          ball(ink,.082*a,-.11,.513,.044,.052,.021);
          arc([brasswork,ivory,lemon],a,[.132,-.215,.257,.091],[.311,-.188,.402,.084],
            [.413+stage*.05,-.013,.445,.061],[.397+.054*stage,.124+stage*.15,.374,0]);
          joint(.325*a,-.134,.444,()=>{
            ring(gold,0,0,0,.07,.077,.014);
            box(brass,0,-.118,0,.105,.105,.035,.785);
            box(lemon,0,-.118,.022,.069,.069,.017,.785);
            box(brass,0,-.118,.034,.032,.032,.015);
          },(g,t,c)=>{g.rotation.x=.17*Math.cos(t*3+a)+1.3*(c?.fire??0);g.rotation.z=a*(.27+.64*(c?.hit??0))});
          if(mid)ring(gold,a*.404,.266,.038,.071,.083,.017);
        });
        if(adult){
          ball(brasswork,0,.233,.297,.117,.116,.041);
          ring(lemon,0,.233,.324,.093,.093,.012);box(brass,0,.233,.341,.062,.062,.008);
        }
      });
    }
    function fox(){
      const pink=0xea4385,h=stride(pearl,ink,.649,.236,.34,.098,false,ivory,bracers([ink,pink],gold));
      neck(pearl,h,.211,h+.376,.347,.184);
      for(let i=-stage;i<=stage;i++){
        const col=[sky,0xf75350,pink,gold,0x844eff][i+2],a=Math.sin(i*.604),b=Math.cos(i*.604);
        tail(()=>{
          joint(0,0,0,()=>{
            tuft([pink,pearl,white,white,col,col],[[0,0,0,.078],[a*.31,.141,-.243,.135],
              [a*.678,.306+.334*b,-.404,.178],[a*.954,.332+.681*b,-.291,.124],
              [a*1.104,.254+.95*b,-.16,0]],11);
            ball(col,a*1.109,.282+.965*b,-.157,.037,.059,.033,-i*.42);
            if(mid)lock([white,col],1,[a*.71,.332+.39*b,-.269],[a*.891,.335+.574*b,-.158],[a*.97+.08,.306+.775*b,-.124],.027);
          },(g,t,{load=0,fire=0,follow=0}={})=>{
            g.rotation.z=.051*Math.cos(t*2.5+i)-i*.16*load+(.41+i*.12)*fire-.23*follow;
            g.rotation.x=-.24*load+(.36+.13*i)*fire;
          });
        },0,h-.032,-.281,.165+i*.027);
      }
      if(mid)scarf([0xa42161,pink,gold],h+.247,.321);
      head(h+.426,.371,()=>{
        mask(pearl,pink,.317,.268,.266,white,.177,0x97163d);
        points([pearl,ink],.339,.341,pink);ruff([white,pink],.3);
        gem(pink,0,.128,.219,.044,.081);
        if(adult)both(a=>lock(pink,a,[.087,-.04,.264],[.206,-.061,.215],[.315,.028,.099],.024));
      });
    }
    function fennec(){
      const sand=[0xbe633a,0xffb557,ivory],h=stride(sand,navy,.515,.251,.317,.108);
      plume([brass,ivory,gold,navy],h,-.328,.148);
      head(h+.369,.376,()=>{
        mask(sand,sky,.301,.245,.249,white,.119,navy);ruff(ivory,.269);
        if(mid)whiskers(brass,.201,-.084,.287);
        both(a=>{
          hinge(a*.174,.093,-.032,()=>{
            arc([sand,gold,navy],a,[.174,.093,-.032,.103],[.36,.396,-.084,.204,.103],
              [.539,.695,-.094,.173,.083],[.651+stage*.073,.864+stage*.101,-.084,0]);
            arc([teal,navy,sky],a,[.21,.186,.032,.058],[.372,.421,.009,.148,.044],
              [.546,.684,-.021,.116,.043],[.636+stage*.06,.807+stage*.093,-.053,0]);
            for(let j=0;j<=stage;j++)rod(aqua,.014,[a*(.351+j*.061),.301+j*.096,.064],[a*(.391+j*.062),.414+j*.091,.061],[a*(.301+j*.062),.426+j*.095,.042]);
            ball(aqua,a*.345,.289,.074,.029);
            rod(gold,.011,[a*.317,.305,.044],[a*.284,.5,.017],[a*.451,.706,-.021]);
          },(g,t,{load=0,fire=0,hit=0}={})=>{
            g.rotation.y=a*(.21*Math.cos(t*2+a)-.64*fire+.3*load);
            g.rotation.z=a*(.075*Math.sin(3*t+a)+.34*load-.43*fire+.19*hit);
          });
          if(mid){
            ball(navy,a*.304,.042,.008,.071,.127,.128);
            ball([sky,aqua],a*.364,.042,.009,.021,.074,.082);
          }
        });
        if(adult){rod(navy,.023,[0,.16,0],[0,.393,-.031],[.058,.525,0]);ball(aqua,.058,.533,0,.063)}
      });
    }
    function lynx(){
      const mint=[navy,0x126872,0x55dfc7],h=stride(mint,pearl,.777,.319,.395,.151,false,white,(a,x,f,r)=>{
        joint(x,.145,f+r,()=>{
          const stone=a>0?ink:white;
          ball(stone,0,0,0,.087,.074,.041);
          ring(gold,0,0,0,.089,.078,.011);
          for(let j=-1;j<=1;j++)ball(stone,.063*j,-.039,.052,.025,.021,.036);
        },(g,t,c)=>{g.position.z=f+r+.02*Math.sin(t*3)+.24*(c?.fire??0)});
      });
      neck(white,h,.264,h+.442,.387,.246);
      pennant([jade,navy],h,-.497);
      if(mid)both(a=>{
        lock(a>0?ink:white,a,[.27,h+.214,.312],[.141,h+.124,.554],[-.302,h-.179,.632],.084);
        if(adult)for(let i=0;i<3;i++)
          ball(i===1?white:navy,.357*a,h+.071-.085*i,.306+i*.054,.061,.045,.048);
      });
      head(h+.459,.409,()=>{
        mask(pearl,jade,.35,.289,.29,white,.092,navy);
        whiskers(ink,.255,-.095,.354);
        ruff(mint,.348,3);points([white,teal,navy],.346,.339,teal,.131);
        both(a=>{
          hinge(.321*a,.421,-.06,()=>{
            lock(navy,a,[.321,.421,-.06],[.382,.523,-.116],[.484+.044*stage,.688+.102*stage,-.242],.042);
          },(g,t,{load=0,fire=0}={})=>{
            g.rotation.z=a*(.14*Math.sin(4*t+a)-.53*load+.46*fire);
            g.rotation.x=.52*fire;
          });
          lock(mint,a,[.045,.236,.097],[.127,.186,.182],[.07,.053,.282],.042);
          if(adult)lock(white,a,[.111,-.129,.297],[.12,-.218,.318],[.153,-.372,.289],.038);
        });
      });
    }
    function rhino(){
      const iron=[0x372239,0x8c3436,0xf26642],h=stride(iron,navy,.692,.433,.487,.169,true,steel);
      pennant([ink,red],h,-.53);
      for(let j=0;j<=stage;j++)ball([navy,0x6b7191,0xc4d8df],0,h+.108,.288-.307*j,.476-j*.025,.427-j*.032,.221,0,.286);
      both(a=>{
        for(let i=0;i<3;i++)ball(brasswork,.449*a,h+.163,.324-i*.082,.048);
        if(adult)lock([iron,gold],a,[.299,h+.272,.181],[.493,h+.443,.092],[.613,h+.671,-.173],.101);
      });
      head(h+.168,.572,()=>{
        mask(iron,lemon,.362,.329,.341,false,0,navy);
        points(iron,.337,.193,navy,.161);
        ball(iron,0,-.113,.352,.232,.183,.283);
        both(a=>ball(ink,a*.132,-.116,.573,.046,.031,.027));
        const k=.273+.153*stage;
        if(mid)lock(brasswork,1,[0,.108,.23],[0,.253,.304],[0,.467,.335],.083);
        joint(0,-.027,.489,()=>{
          const len=k+.101;
          tuft([navy,steel,ivory],[[0,0,0,.147],[0,len*.23,0,.12],[0,len,0,0]],10);
          ring(brasswork,0,.053,0,.142,.142,.021,true);
          const path=[];
          for(let i=0;i<=32;i++){
            const t=i/32,a=t*tau*(2+stage),r=.153*(1-t);
            path.push([r*Math.cos(a),t*len,r*Math.sin(a),.021*(1-.81*t)]);
          }
          tuft([navy,gold,lemon],path,6,1);
        },(g,t,c)=>{
          // Rebuild all axes after cloning, since an axial turn can also
          // be represented by a half-turn on each of the other two axes.
          const pitch=.47+.77*(c?.fire??0)+.14*(c?.hit??0);
          g.rotation.set(pitch,.57*t+(c?tau*(c.p*3+c.r):0),0);
        });
      });
    }
    function mammoth(){
      const fur=[0x452238,0x773e2d,0xc17245],h=stride(fur,ink,.806,.449,.408,.179,true,fur);
      pennant([brass,ink],h,-.602);
      head(h+.28,.481,()=>{
        both(a=>{
          hinge(.271*a,.047,-.067,()=>{
            ball([ink,0x8d4630],a*.429,.011,-.078,.319,.369,.128,a*.37);
            ball([brass,blush],a*.465,.025,.004,.217,.27,.079,a*.37);
            if(mid)for(let j=0;j<3;j++)
              lock([steel,gold],a,[.281,.185,-.019],[.439+.073*j,.304-.057*j,.029],[.604+.102*j,.416-.118*j,-.063],.059);
          },(g,t,{load=0,fire=0,hit=0}={})=>{
            g.rotation.y=a*(.13*Math.cos(t*3)+.7*load-.41*fire);
            g.rotation.z=a*(.25*load-.17*hit);
          });
          arc([brasswork,ivory,white],a,[.19,-.185,.238,.095],[.292,-.347,.478,.089],[.438,-.308,.64,.063],
            [.561+stage*.054,-.087+.075*stage,.656,.033],[.574+stage*.064,.074+.134*stage,.558,0]);
        });
        mask(fur,lemon,.391,.38,.358,false,0,ink);
        joint(0,-.071,.319,()=>{
          tuft(fur,[[0,0,0,.14],[0,-.263,.134,.118],[-.04,-.568,.153,.094],[-.138,-.704,.274,.073],[-.192,-.601,.37,.079]],13);
          if(mid)ring(brasswork,-.018,-.436,.14,.102,.109,.027,true);
          for(let i=0;i<4;i++)ring(ink,-i*.008,-.124-.109*i,.085+i*.02,.132-i*.009,.116-i*.005,.008,true);
          both(a=>ball(ink,-.193+.03*a,-.552,.39,.019,.016,.028));
        },(g,t,c)=>{
          g.rotation.z=.142*Math.sin(t*2.2)+.49*(c?.load??0)-.19*(c?.fire??0);
          g.rotation.x=-.98*(c?.load??0)-.29*(c?.fire??0)+.21*(c?.hit??0);
        });
        for(let i=-2;i<=2;i++)lock(fur,1,[.088*i,.253,.009],[.117*i,.33,.158],[.138*i,.109+Math.abs(i)*.059,.364-.078*Math.abs(i)],.093);
        if(adult){ring(brasswork,0,.212,.067,.352,.291,.041,true);gem(sky,0,.22,.376,.068,.109)}
      });
    }
    function buffalo(){
      const coat=[navy,0x175a91,sky],h=stride(coat,navy,.758,.423,.443,.14,true,white);
      pennant([navy,sky,aqua],h,-.561);
      both(a=>{
        for(let i=0;i<2+stage;i++)lock([white,sky,aqua],a,[.306,h+.226,.31-i*.2],[.436,h+.166,.216-i*.2],[.476,h+.292+stage*.05,.067-i*.2],.097);
      });
      head(h+.209,.537,()=>{
        mask(coat,aqua,.361,.346,.319,false,0,white);
        ball(pearl,0,-.178,.322,.225,.13,.146);
        both(a=>{
          ball(navy,a*.086,-.148,.455,.04,.025,.019);
          lock(coat,a,[.288,.103,.033],[.412,.035,.046],[.532,-.09,.051],.094);
          hinge(.171*a,.217,-.079,()=>{
            const r=.711+.175*stage;
            arc([navy,0x256984,0x78edff,white],a,[.171,.217,-.079,.136],[.512*r,.131,-.112,.113],
              [.805*r,.251,-.168,.082],[.927*r,.453,-.206,.047],[.776*r,.516+stage*.178,-.236,0]);
            if(adult)for(let j=0;j<2;j++)gem(aqua,(.65+j*.116)*a,.019+j*.054,-.128,.041,.064);
            for(let j=0;j<=stage;j++)lock([aqua,white],a,[.46*r+j*.08,.149+j*.044,-.023],[.58*r+j*.082,.232+j*.065,-.048],[.614*r+j*.089,.315+j*.09,-.12],.027);
          },(g,t,{load=0,fire=0,hit=0}={})=>{
            g.rotation.y=a*(.36*load-.58*fire+.19*hit);
            g.rotation.x=.042*Math.sin(3*t)+.53*fire;
          });
        });
        if(mid)ring(gold,0,-.253,.463,.089,.091,.017);
        lock([white,aqua],1,[0,.193,-.128],[0,.369,.032],[0,.431+stage*.118,.161],.108);
      });
    }
    function camel(){
      const sand=[0xa95728,0xef9f51,0xfde4a3],h=stride(sand,brass,.963,.292,.512,.107,true,ivory);
      pennant([brass,ink],h,-.612);
      tuft(sand,[[0,h-.143,.234,.213],[0,h+.032,.491,.195],[0,h+.37,.592,.126],[0,h+.641,.59,.147]],13);
      joint(0,h+.391,.68,()=>{
        ring(brass,0,0,0,.051,.063,.013);
        ball(brasswork,0,-.103,0,.069,.081,.068);
        ball(red,0,-.174,0,.032);
      },(g,t,c)=>g.rotation.z=.21*Math.sin(t*3)+.62*(c?.fire??0));
      for(const z of [-.316,.079])ball(sand,0,h+.191,z,.247,.352,.217);
      if(mid){
        box(red,0,h+.496,-.131,.506,.078,.763);
        both(a=>both(b=>box(brasswork,a*.172,h+.615,b*.204-.133,.048,.243,.048)));
        for(let i=0;i<stage;i++){
          const r=.464-i*.109,y=h+.714+i*.19;
          hinge(0,y,-.132,()=>{
            box([red,gold],0,y+.04,-.132,r*.96,.172,r);
            both(a=>{
              box([navy,teal],a*r*.426,y+.047,-.132,r,.075,r*1.504,-a*.352);
              for(let j=-1;j<=1;j++)
                lock([navy,teal,gold],a,[r*.467,y+.026,-.132+j*r*.636],[r*.873,y-.017,-.132+j*r*.657],[r*1.197,y+.082,-.132+j*r*.786],.049);
            });
            both(a=>both(b=>{
              const x=a*r*.974,z=-.132+b*r*.691;
              rod(gold,.009,[x,y+.023,z],[x,y-.117,z]);
              ball([0x881532,red,gold],x,y-.077,z,.037,.054,.037);
            }));
          },(g,t,{load=0,fire=0,follow=0}={})=>{
            g.rotation.y=(i?1:-1)*(.05*Math.sin(t*2)-.28*load+1.57*fire-.18*follow);
            g.position.y=y+.146*(i+1)*fire;
            g.scale.x=1+.31*fire;
          });
        }
      }
      head(h+.625,.643,()=>{
        mask(sand,teal,.245,.237,.245,ivory,.208,brass);rounds(sand,.207,.167,blush,.078);
        lock(brass,1,[0,.18,-.046],[0,.239,.095],[.108,.193,.192],.078);
        if(adult)both(a=>{ring(gold,.244*a,.156,.036,.041,.069,.011);gem(red,.245*a,.056,.036,.03,.068)});
      });
    }
    function anteater(){
      const fur=[ink,0x2d6647,0x98c868],h=stride(fur,ivory,.532,.288,.396,.105,false,ink,(a,x,f)=>{
        if(mid)for(let j=-1;j<=1;j++)lock(ink,1,[x+j*.063,.075,f+.091],[x+j*.063,.051,f+.19],[x+j*.063,.015,f+.228],.029);
      });
      tail(()=>{
        joint(0,0,0,()=>{
          for(let j=-1-stage;j<=1+stage;j++){
            const v=1-Math.abs(j)*.159;
            tuft([ink,j%2?teal:leaf,0xd1ff7d],[[0,0,0,.109],[.121*j,.22,-.229,.165],
              [.192*j,.673*v,-.267,.177,.115],[.275*j,1.209*v,-.198,0]],10);
            if(adult)rod(jade,.011,[.109*j,.246,-.118],[.182*j,.616*v,-.14],[.262*j,1.085*v,-.15]);
          }
        },(g,t,{load=0,fire=0,follow=0}={})=>{
          g.rotation.z=.087*Math.sin(2*t)-.49*load+.98*fire-.24*follow;
          g.scale.x=1-.31*load+.31*fire;
        });
      },0,h,-.482,.138);
      both(a=>{
        lock([white,ivory],a,[.243,h-.109,.32],[.31,h+.069,.192],[.173,h+.222,-.362],.073,.046);
      });
      head(h+.223,.432,()=>{
        mask(fur,jade,.25,.234,.223,false,0,ivory);rounds(fur,.192,.164,teal,.078);
        tuft([ivory,0xbccf79,ink],[[0,-.064,.085,.149],[0,-.114,.264,.11],[0,-.239,.503,.06],[0,-.266,.652,.053]]);
        ball(ink,0,-.258,.651,.058,.045,.041);
        joint(0,-.288,.649,()=>{
          rod(blush,.017,[0,0,0],[0,-.034,.081],[.039,-.077,.218],[.028,-.02,.261]);
          both(a=>lock([teal,jade,lemon],a,[.03,-.032,.252],[.073,.005,.247],[.113,.094,.261],.043,.023));
        },(g,t,c)=>g.scale.setScalar(.16+.12*Math.cos(t*3)+1.14*(c?.fire??0)));
        if(mid)both(a=>lock([teal,leaf],a,[0,.182,-.05],[.087,.272,-.096],[.196,.337,-.211],.057));
      });
    }
    function porcupine(){
      const coat=[0x401731,0xa13135,red],h=stride(coat,ink,.411,.354,.34,.116,false,ivory);
      for(let row=0;row<3+stage;row++){
        hinge(0,h+.095,.216-row*.15,()=>{
          for(let j=-3;j<=3;j++){
            const t=j*.44+(row%2?.13:0),x=Math.sin(t),y=Math.cos(t),r=.541+.094*stage+.069*Math.cos(j*4+row);
            const flame=[0x321537,0x8e224c,j%2?red:0xff8133,lemon];
            tuft(flame,[[x*.249,h+y*.18,.216-row*.15,.089],[x*r*.714,h+y*r*.751,.122-row*.182,.099],
              [x*r,h+y*r+.151,-.137-row*.222,.041],[x*r*1.12,h+y*r+.259,-.294-row*.222,0]],7,3);
            if(j%2&&row===1)gem(lemon,x*r*1.12,h+y*r+.3,-.51,.031,.052);
          }
        },(g,t,{load=0,fire=0,hit=0}={})=>{
          g.rotation.x=.045*Math.cos(t*3-row*.81)-.37*load+(.93-.13*row)*fire-.16*hit;
          g.scale.y=1+.19*load-.21*fire;
        });
      }
      head(h+.126,.457,()=>{
        mask([brass,0xffa75a],red,.304,.249,.274,ivory,.214,ink);rounds(ink,.228,.141,red,.078);
        for(let j=-stage;j<=stage;j++)lock([ink,red,gold],1,[0,.18,.121],[j*.112,.281,.072],[j*.163,.49,-.104],.068);
      });
    }
    function rabbit(){
      const h=.591*size;
      ball(pearl,0,h,-.026,.269,h*.82,.304);
      ball(white,0,.288,-.388,.155);
      both(a=>{
        ball(pearl,a*.222,.29,-.114,.184,.281,.256,0,.421);
        ball(pearl,a*.245,.081,.105,.124,.081,.302,0,0,a*.155);
        joint(a*.176,h+.081,.204,()=>{
          ball(white,0,-.128,.038,.088,.206,.087,-.124*a,-.311);
          ball(blush,0,-.259,.082,.047,.064,.035);
        },(g,t,c)=>{
          g.rotation.x=-.83*(c?.load??0)-1.46*(c?.fire??0);
          g.rotation.z=a*(-.31*(c?.load??0)+.49*(c?.fire??0));
        });
      });
      if(mid)scarf([teal,jade],h+.163,.037);
      head(h+.362,.108,()=>{
        mask(pearl,teal,.306,.268,.27,white,.086,teal,blush);
        both(a=>{
          hinge(.11*a,.15,0,()=>{
            const t=.591+.12*stage;
            arc([teal,pearl,teal],a,[.11,.15,0,.054],[.157,.31,-.071,.081,.062],
              [.284,t*.89,-.153,.119,.069],[.347,t+.143,-.194,0]);
            lock([jade,teal],a,[.155,.274,-.012],[.251,t*.86,-.078],[.314,t+.059,-.122],.061,.021);
            lock([teal,jade],a,[.161,.343,-.027],[.292,.432,-.075],[.428,.479,-.089],.052);
          },(g,t,{load=0,fire=0}={})=>{
            g.rotation.z=a*(.088*Math.cos(3*t+a)+.31*load-.38*fire);
            g.rotation.x=.16*Math.sin(3*t+a)+.43*fire;
          });
          if(adult){
            const path=[];
            for(let i=0;i<22;i++){
              const v=i/21,angle=v*tau;
              path.push([a*.269*Math.cos(angle),.393+.642*v,-.143+a*.23*Math.sin(angle),.016]);
              if(i%4===1)rod(jade,.012,path[i].slice(0,3),[a*.269*Math.cos(angle),.393+.642*v,-.143-a*.23*Math.sin(angle)]);
            }
            tuft(a>0?jade:gold,path,7,1);
          }
        });
      });
    }
    function ram(){
      const wool=[0x0b3e55,0x107a7f,0x71dfad],h=stride(wool,ink,.729,.354,.411,.121,true,ivory);
      pennant(wool,h,-.471);
      for(let i=0;i<11;i++){
        const t=i*tau/11;
        ball(wool,.306*Math.sin(t),h+.244,.39*Math.cos(t),.163,.169,.195);
      }
      head(h+.437,.397,()=>{
        mask(pearl,teal,.28,.287,.26,ivory,.16,navy);
        both(a=>{
          lock([wool,brass],a,[.152,.091,-.093],[.358,.071,-.097],[.558,.064,-.096],.138);
          hinge(.513*a,.068,-.096,()=>{
            const path=[],stripe=[],n=16+stage*9;
            for(let i=0;i<=n;i++){
              const t=i*.231,r=.386*Math.exp(-t*.163),x=.513-r*Math.cos(t),y=.068+r*Math.sin(t);
              const s=.117*(1-i/n)+.014;
              path.push([x*a,y,-.096+i*.01,s]);stripe.push([x*a,y,-.095+i*.01+s,s*.161]);
              if(adult&&i%3===1)ball(lemon,x*a,y,-.093+i*.01+s,.026);
            }
            tuft([brass,0xe79a29,lemon,white],path,10,1);tuft(teal,stripe,6,1);
            gem(lemon,.513*a,.068,.137,.049,.078);
          },(g,t,{load=0,fire=0,hit=0}={})=>{
            g.rotation.z=a*(.045*Math.sin(t*2)+.57*load-1.92*fire+.24*hit);
            g.scale.setScalar(1+.14*fire);
          });
          lock(wool,a,[.06,.162,.127],[.154,.235,.099],[.249,.271,-.016],.067);
        });
        if(mid)lock([white,teal],1,[0,-.172,.234],[0,-.29,.276],[0,-.406-stage*.064,.254],.058);
      });
    }
    function kangaroo(){
      const coat=[0x51337b,0x976bd6,0xe0acfc],h=.903*size;
      tuft(coat,[[0,.191,-.118,.125],[0,.472,-.082,.321],[0,h,.058,.225],[0,h+.322,.148,.145]],15);
      ball(ivory,0,h-.256,.116,.24,.317,.154,0,.172);
      both(a=>{
        ball(coat,a*.211,.412,-.036,.207,.315,.252,0,-.419);
        ball(night,a*.252,.077,.169,.105,.078,.373,0,0,a*.175);
        hinge(.159*a,h+.047,.036,()=>{
          arc([coat,night],a,[.159,h+.047,.036,.092],[.271,h-.126,.082,.071],[.248,h-.072,.265,.069]);
          ball(ink,a*.248,h-.09,.269,.069,.082,.076);
          ring(gold,.248*a,h-.083,.201,.071,.075,.013);
          star(aqua,a*.248,h-.079,.34,.051);
        },(g,t,{load=0,fire=0}={})=>{
          g.rotation.x=.092*Math.cos(3*t+a)+.71*load-(a>0?.77:.28)*fire;
          g.rotation.y=-a*.48*fire;
          g.scale.z=1+(a>0?.73:.35)*fire;
        });
      });
      tail(()=>tuft([coat,night,sky],[[0,0,0,.174],[.03,-.131,-.342,.123],[.283,-.263,-.682,.087],[.626,-.298,-.807,0]]),0,.386,-.247,.098);
      if(mid){
        ball([navy,sky],0,h-.25,.265,.089);
        for(let k=0;k<stage;k++)joint(0,h-.25,.269,()=>{
          ring(k?gold:aqua,0,0,0,.223,.173,.012,true);ball(lemon,.223,0,0,.033);
        },(g,t,c)=>{
          g.rotation.set(0,t*2+k*tau*.45+(c?tau*(c.p+c.r):0),k?-.68:.68);
          g.scale.setScalar(1+.62*(c?.fire??0));
        });
      }
      head(h+.408,.241,()=>{
        mask(coat,sky,.241,.233,.24,ivory,.193,navy);
        both(a=>{lock(coat,a,[.123,.121,-.058],[.179,.304,-.147],[.285,.502,-.321],.073);
          lock(blush,a,[.131,.161,-.009],[.192,.311,-.102],[.257,.463,-.259],.038)});
        if(adult)star(gold,0,.143,.182,.081);
      });
    }
    function tiger(){
      const coat=adult?pearl:[0xea712a,0xffb833,lemon],h=stride(coat,ink,.712,.357,.474,.16,false,white,strike([ink,night],gold));
      tail(()=>{
        tuft([ink,white,ink,white,ink,white,ink],[[0,0,0,.079],[.311,.068,-.316,.064],[.544,.421,-.266,.054],[.451,.659,-.094,.04]]);
        if(mid)arc(brasswork,1,[.451,.632,-.095,.043],[.571,.769,-.079,.051],[.459,.779,-.023,.044],[.678,1.067,.02,0]);
      },0,h,-.489);
      both(a=>{
        for(let i=0;i<5;i++){
          const z=.367-i*.176,u=i>0&&i<4?.365:.406;
          arc(ink,a,[.026,h+(i<2?.424:.311),z,.049],[u*.734,h+(i<2?.32:.203),z+.064,.065],
            [u,h+.072,z,.048],[u*.88,h-.119,z+.076,0]);
        }
        if(adult)for(let j=0;j<3;j++)arc(brasswork,a,[.282,h+.167,.261-j*.095,.084],[.498,h+.326,.161-j*.131,.062],[.443,h+.421,.031-j*.124,.049],[.674,h+.748,.082-j*.21,0]);
      });
      head(h+.378,.504,()=>{
        mask(coat,gold,.36,.307,.318,white,.11,ink);rounds(ink,.258,.198,ivory,.126);
        hinge(0,-.113,.381,()=>{
          whiskers(ink,.301,-.113,.381);
          both(a=>arc([gold,lemon,white],a,[.213,-.107,.321,.015],[.402,-.047,.316,.021],[.383,-.009,.313,.016],[.571,.096,.249,0]));
        },(g,t,{load=0,fire=0}={})=>{
          g.scale.x=1+.063*Math.sin(t*4)+.37*load+.28*fire;
          g.rotation.x=-.41*load+.61*fire;
        });
        ruff([ink,white],.343,3);
        lock(ink,1,[0,.293,.039],[0,.221,.225],[0,.056,.321],.052);
        if(adult)gem(gold,0,.179,.28,.039,.078);
        both(a=>{
          lock(ink,a,[.006,.177,.235],[.117,.191,.191],[.216,.24,.082],.036);
          for(let i=0;i<2;i++)lock(ink,a,[.306,-.041-i*.048,.136],[.277,-.069-i*.049,.211],[.169,-.09-i*.062,.299],.024);
          if(mid)lock(white,a,[.142,-.137,.343],[.14,-.224,.36],[.152,-.337,.359],.037);
        });
      });
    }
    function lion(){
      const coat=[brass,0xf09531,0xffd570],mane=[0x451430,0xa6243f,0xf87435],h=stride(coat,brass,.772,.352,.436,.154,false,mane,bracers(mane,gold));
      tail(()=>{
        rod(brass,.046,[0,0,0],[-.226,-.321,-.261],[-.488,-.127,-.379],[-.523,.306,-.292]);
        lock(mane,1,[-.523,.276,-.292],[-.583,.407,-.263],[-.497,.618,-.142],.106);
      },0,h,-.494);
      head(h+.445,.446,()=>{
        const n=10+stage*4;
        ball(mane,0,0,-.12,.483,.479,.299);
        joint(0,0,0,()=>{
          for(let i=0;i<n;i++){
            const t=tau*i/n,x=Math.sin(t),y=Math.cos(t),r=.526+.106*stage+(i%2?.036:-.027);
            lock(i%3?mane:[0x751c3a,0xee5323,gold],1,[.199*x,.199*y,.028],[.39*x,.395*y,.064],[r*x+.086*y,r*y-.139*x,-.128],.142);
          }
          for(let i=0;i<n;i+=2){
            const a=tau*i/n;
            gem(gold,.454*Math.sin(a),.454*Math.cos(a),.167,.033,.054);
          }
        },(g,t,{load=0,fire=0,hit=0,follow=0}={})=>{
          g.rotation.z=.042*Math.sin(t*2.7)-.34*load+.82*fire-.15*follow;
          g.scale.setScalar(1-.14*load+.21*fire+.07*hit);
        });
        mask(coat,red,.342,.323,.338,ivory,.127,ink);
        rounds(coat,.283,.243,ink,.093);
        if(mid)both(a=>{
          rod(gold,.013,[a*.407,.163,.163],[a*.521,.136,.152],[a*.521,-.051,.169]);
          ring(brasswork,a*.521,-.094,.169,.071,.078,.016);
          if(adult)gem(lemon,a*.521,-.215,.169,.044,.08);
        });
        if(adult){
          both(a=>lock(brasswork,a,[0,.171,.293],[.139,.27,.229],[.292,.426,.131],.052));
          gem(brasswork,0,.291,.243,.104,.195);gem(red,0,.274,.311,.057,.087);
        }
      });
    }
    function meerkat(){
      const fur=[0x985236,0xe8a363,ivory],h=1.054*size;
      tuft(fur,[[0,.106,-.049,.188],[0,.324,-.068,.229],[0,h*.654,-.003,.146],[0,h,.046,.137]],13);
      ball(ivory,0,h*.487,.031,.154,h*.359,.121,0,.119);
      tail(()=>tuft([brass,ink],[[0,0,0,.085],[-.14,-.131,-.31,.059],[-.339,-.173,-.632,.043],[-.417,-.116,-.749,0]]),0,.221,-.175);
      both(a=>{
        ball(brass,a*.144,.079,.051,.099,.079,.151);
        ball(ink,.128*a,h*.288,-.055,.11,.191,.145,0,.351);
        hinge(.117*a,h*.828,.021,()=>{
          const v=a<0?-.179:.011;
          arc([fur,ink],a,[.117,h*.828,.021,.07],[.215,h*.661,.088,.055],[.242,h*.762+v,.221,.051]);
          ball(ink,.242*a,h*.762+v,.221,.059);
          if(a>0){
            rod(navy,.041,[.239,h*.702,.238],[.393,h*.974,.261]);
            ball([navy,0x72849a],.405,h*.997,.263,.086,.107,.086,-.415);
            ring(sky,.405,h*.997,.263,.089,.089,.009,true);
            if(mid){
              box(red,.335,h*.849,.271,.135,.097,.114,-.417);
              star(white,.331,h*.852,.335,.056);
            }
          }
        },(g,t,c)=>{
          g.rotation.x=.085*Math.sin(3*t+a)-.51*(c?.load??0)-(a>0?.3:1.14)*(c?.fire??0);
          g.rotation.y=-a*(.57*(c?.load??0)-.43*(c?.fire??0));
          g.rotation.z=a*.58*(c?.fire??0);
        });
      });
      if(adult){
        rod(ink,.026,[-.139,h*.85,.021],[0,h*.627,.176],[.158,h*.85,.021]);
        box(navy,0,h*.579,.246,.334,.214,.136);ball(steel,0,h*.577,.318,.093,.09,.072);
        ball(navy,0,h*.579,.362,.069,.071,.044);ball(sky,-.016,h*.599,.406,.018);
      }
      head(h,.064,()=>{
        both(a=>ball(ink,.137*a,.006,.163,.103,.109,.077,.51*a));
        mask(fur,gold,.245,.228,.245,ivory,.149,ink);rounds(ink,.223,.103,brass,.069);
        if(adult){ball(red,0,.183,-.016,.237,.096,.228);ball(red,.052,.174,.177,.258,.028,.18,-.051)}
      });
    }
    function tapir(){
      const fog=[0x34234a,0x665390,0xcbaae6],h=stride(pearl,night,.614,.397,.457,.131,true,night);
      ball(fog,0,h+.084,.216,.407,.432,.362);
      pennant([night,ink],h,-.527);
      if(mid){
        box(teal,0,h+.363,-.263,.746,.071,.437);
        both(a=>{
          box(0x196268,a*.39,h+.126,-.263,.044,.512,.441,.071*a);
          box(brasswork,a*.39,h-.081,-.263,.063,.036,.454);
          rod(brass,.024,[a*.388,h-.101,-.254],[a*.405,h-.228,-.254]);
          gem(gold,a*.402,h-.255,-.254,.038,.071);
        });
        for(let k=0;k<stage;k++){
          const z=-.417+.232*k;
          hinge(0,h+.529,z,()=>{
            rod(brass,.053,[-.587,h+.529,z],[.587,h+.529,z]);
            rod(ivory,.112,[-.467,h+.529,z],[.467,h+.529,z]);
            rod(red,.119,[-.051,h+.529,z],[.051,h+.529,z]);
            both(a=>rod(gold,.117,[.413*a,h+.529,z],[.437*a,h+.529,z]));
          },(g,t,{load=0,fire=0}={})=>{
            g.rotation.x=.12*Math.cos(2*t)-.44*load+1.55*fire;
            g.position.y=h+.529+.079*load+(.26+k*.23)*fire;
            g.rotation.z=(k?1:-1)*.51*fire;
          });
        }
      }
      head(h+.276,.462,()=>{
        mask(fog,0xce8cff,.323,.281,.266,false,0,pearl);
        rounds([ink,white],.246,.22,blush,.113);
        hinge(0,-.049,.107,()=>{
          tuft([fog,night,ink],[[0,-.049,.107,.18],[0,-.081,.306,.144],[0,-.169,.452,.11],[.034,-.306,.458,.088],[.098,-.352,.525,.074]]);
          both(a=>ball(ink,.098+.033*a,-.346,.587,.019,.022,.018));
        },(g,t,{load=0,fire=0}={})=>{
          g.rotation.x=.053*Math.cos(t*3)+.41*load-.72*fire;
          g.rotation.y=.12*Math.sin(t*2)+.47*fire;
        });
        for(let j=0;j<=stage;j++)lock([pearl,night,ink],1,[0,.159,-.006],[0,.273+j*.044,-.073*j],[.126,.369+j*.089,-.135-j*.175],.091);
        if(adult){
          ring(lemon,0,.129,.224,.061,.061,.011);
          both(a=>lock([fog,sky,white],a,[.205,-.074,.179],[.39,-.084,.126],[.534,.088,-.062],.06));
        }
      });
    }
    const species=[wolf,antelope,redPanda,panther,boar,fox,fennec,lynx,rhino,mammoth,
      buffalo,camel,anteater,porcupine,rabbit,ram,kangaroo,tiger,lion,meerkat,tapir];
    species[dept]();
  }
};
