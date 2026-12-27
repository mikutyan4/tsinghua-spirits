'use strict';
globalThis.SpiritFamilies ??= {};
globalThis.SpiritFamilies[2] = {
  name:'云端飞羽',
  entries:[
    ['悬停隼','定标红隼','巡天锁风隼','百步追风','#c65c26','东操那阵横风有点皮，我调了三次才悬稳。'],
    ['兜风翼','破障翼龙','冲霄银翼龙','激波掠影','#1872c9','风洞的门开了，谁来替我按一下秒表？'],
    ['白点鹤','问道鹤','丹顶证道鹤','一笔定理','#ae4351','反例藏在荷叶背面，翻过去你就懂了。'],
    ['点阵鸦','缓存鸦','千栈夜渡鸦','像素风切','#6348bd','机房灯灭了，我背上的提交记录还亮着。'],
    ['橙嘴仔','果债犀鸟','金喙盈仓鸟','丰收竞拍','#b37210','只收松子做定金，秋天按整棵树分红！'],
    ['红彩翎','调色鹦鹉','虹羽大画师','飞彩泼墨','#c44367','写生缺一笔群青？借你左边第三根飞羽。'],
    ['冠波鸟','寻频戴胜','百频金冠鸟','冠羽谐振','#af5d2a','天线一竖，紫荆楼里谁在听球我都知道。'],
    ['双生茶','对弈茶鸾','双心博弈鸾','交叉换位','#188574','我俩各想一步，茶没凉就能下完这盘。'],
    ['凿木仔','旋钻啄木鸟','千钧破岩啄','螺旋叩击','#ad4227','别找冲击钻了，我一早就在工坊门口。'],
    ['靴嘴雏','架梁鲸头鹳','铁桁镇桥鹳','展翼成桥','#4c699d','桥上排队那群鸭子，麻烦别齐步走！'],
    ['抹蓝翠','穿波翠鸟','万泉破浪翠','穿潭水矢','#1471ae','万泉河拐弯那儿，水流偷偷加了个速。'],
    ['拱羽鹅','白塔天鹅','穹门白天鹅','千拱回廊','#41649f','二校门的曲线，我用翅膀量过好多遍。'],
    ['粉盐雏','荷塘红鹳','净泽火烈鸟','红莲滤潮','#cc3c63','单脚站着就能滤水，腾出一只脚看荷花。'],
    ['炭火鸦','熔金三足乌','赤曜焚天乌','日冕爆燃','#cb471c','焰色实验轮到我，记得把灯全关上！'],
    ['蜜针翎','紫喉蜂鸟','振翅传芳使','花粉接力','#198361','花房点过名了，今天还有三朵没来开花。'],
    ['弦尾雀','曲线琴鸟','无垠弦琴鸟','双曲回旋','#7349bd','尾弦再往外弯一点，就能碰到无穷远吗？'],
    ['引力雏','赤囊军舰鸟','蚀星军舰鸟','红移星旋','#6c48a4','别盯着我的喉囊看，旁边的光都拐弯了。'],
    ['静电翎','踏雷鹭鹰','霆冠疾行鹰','落步惊雷','#99651a','今天绕操场走一圈，应该够点亮看台了。'],
    ['小狮翎','守律狮鹫','明理金衡鹫','双盘裁量','#904365','两边的证词都听完，我才肯收起翅膀。'],
    ['兜报雏','快递鹈鹕','头版大嘴鹈','满袋独家','#b44941','校报刚出炉，头版那张我替你留着呢。'],
    ['墨尾雉','长卷锦鸡','水木辞章雉','流觞长歌','#377c82','近春园落了一地的字，捡起来刚好成诗。']
  ],
  draw(q,dept){
    const {stage,adult,mid,tau,joint,both,ball,box,tuft,rod,ring,star,tail,pairWings,head,
      ink,night,white,ivory,gold,lemon,brass,aqua,blush,teal,leaf,red}=q;
    const blue=0x2558b7, sky=0x53caff, frost=0xbcf3ff, fire=0xff691f, wine=0x8a223d,
      jade=0x1ac599, violet=0x7954d8, lilac=0xc697ff, slate=0x465579, silver=0xb4c9df;
    const fan=[.68,.85,1][stage];

    // Keep the sculpt in its original frame while rotating it around a bone.
    function hinge(x,y,z,paint,pose){
      joint(x,y,z,()=>joint(-x,-y,-z,paint),pose);
    }
    // Draw in a wing's own coordinate frame. Each feather has a curved shaft,
    // narrow root, broad vane and a point swept away from its neighbours.
    function pen(c,p,m,t,w,d=w*.48){
      tuft(c,[[...p,w*.5,d*.82],[...m,w,d],[...t,0]],8,4);
    }
    function wings(y,z,x,h,spread,colors,{sweep=.35,count=6,flap=.26,x0=.185,mark}={}){
      const [base,edge,tip]=colors;
      pairWings(x0,y,z,s=>{
        const n=count-2+stage, X=s*x*fan, H=h*fan;
        const root=[-.04*s,0,0], wrist=[.52*X,.68*H+.072,-sweep*.23];
        // The outer primaries fold from the wrist. The secondaries remain
        // attached to the ulna, with overlapping coverts hiding the hinge.
        function vanes(first,endIndex){
          for(let i=first;i<endIndex;i++){
            const f=i/(n-1), a=1-.62*f*f;
            const end=[X*a,H*(1-.42*f)-spread*fan*f,-sweep*(.75+f*.55)];
            const p=[wrist[0]*(1-f)*.87,wrist[1]*(1-f)*.88,wrist[2]*(1-f)];
            const m=[p[0]*.38+end[0]*.62,p[1]*.36+end[1]*.64+.03,end[2]*.54];
            pen([base,edge,i%3===0?tip:edge,tip],p,m,end,(.085+.034*f)*fan,.046);
            if(i%2===0){
              pen([base,tip],[p[0],p[1],p[2]+.033],[m[0],m[1],m[2]+.046],end,.012,.009);
            }
          }
        }
        const outer=Math.max(1,Math.floor(n*.53));
        vanes(outer,n);
        hinge(...wrist,()=>vanes(0,outer),(g,t,c)=>{
          const beat=dept===14?Math.sin(27*t+(h>.5?0:Math.PI)):Math.sin(t*5.2-.81);
          const l=c?.load??0,f=c?.fire??0;
          g.rotation.z=s*(flap*.39*beat-.36*l+.38*f-.19*(c?.follow??0));
          g.rotation.y=s*(.14*beat+.49*l-.39*f);
        });
        pen([base,base,edge],root,wrist,[X*.88,H*.97+.045,-sweep*.41],.134*fan,.091);
        for(let i=0;i<stage+2;i++){
          const k=i/(stage+2);
          pen([base,tip,base],[X*.28*(1-k),H*.3*(1-k),.02],
            [X*(.52-.34*k),H*(.61-.38*k)-k*.085,.038-sweep*.19],
            [X*(.77-.46*k),H*(.79-.5*k)-fan*(.14+.2*k),-.41*sweep],.067*fan,.042);
        }
        mark?.(s,X,H,wrist);
      },flap);
    }
    // Eyes blink independently of the brow and cheek mask. The head can also
    // be offset to the left or right for a paired neck.
    function skull(y,z,w,h,d,c,iris,trim,details,x=0){
      const paint=()=>{
        ball(c,0,0,0,w,h,d);
        both(s=>{
          ball(trim,s*w*.53,-h*.025,d*.675,w*.42,h*.51,d*.225,s*.34,0,s*.32);
          pen(c,[s*w*.08,h*.28,d*.86],[s*w*.49,h*.38,d*.82],[s*w*1.12,h*.75,d*.22],w*.158,w*.107);
        });
        const wide=dept===4;
        joint(0,(wide?.114:.03)*h,.836*d,()=>both(s=>{
          const a=s*w*(wide?.66:.52);
          ball(ink,a,0,0,w*.246,h*.271,d*.125,s*.39,0,s*.41);
          ball(iris,a,-.045*h,.077*d,w*.166,h*.199,d*.102,s*.28);
          ball(ink,a,0,.156*d,w*.075,h*.169,d*.05);
          ball(white,a-w*.058,h*.089,d*.201,w*.053);
        }),(g,t,c)=>{
          const blink=Math.pow(Math.max(0,Math.cos(1.93*t+dept%4+x)),170);
          const focus=Math.min(1,(c?.load??0)+(c?.fire??0)+(c?.hit??0));
          g.scale.y=1-.96*blink*(1-focus)-.41*(c?.load??0)+.16*(c?.fire??0)-.24*(c?.hit??0);
        });
        details();
      };
      if(x)joint(x,y,z,paint,(g,t,c)=>{
        g.rotation.y=x*(.82-2.36*(c?.load??0)+1.13*(c?.fire??0))+.17*Math.sin(2*t+x*4);
        g.rotation.z=x*(.32-1.51*(c?.fire??0));
      });
      else head(y,z,paint);
    }
    function bill(z,c,l,w,bend=.08){
      tuft([c,c,ink],[[0,-.038,z*.75,w,.86*w],[0,-.036,z+l*.43,w*.83,w*.72],
        [0,-.046-bend*.46,z+l*.91,w*.42,w*.39],[0,-.054-bend,z+l,0]],10);
      both(s=>ball(ink,s*w*.49,-.022+w*.49,z+l*.213,w*.147,w*.091,w*.21));
      joint(0,-.067,z*.73,()=>{
        const reach=l+.27*z;
        pen([brass,c],[0,0,0],[0,-.003-w*.4,reach*.39],[0,.007-bend*.69,reach*.93],w*.78,w*.37);
        pen([wine,blush],[0,.007,0],[0,.003-w*.15,reach*.37],[0,.009-bend*.51,reach*.71],w*.58,w*.132);
      },(g,t,c)=>{
        const gape=dept===5||dept===13||dept===18?.54:dept===8||dept===14?.055:.26;
        g.rotation.x=.023+.022*Math.sin(t*3.6)+gape*((c?.fire??0)+.4*(c?.load??0));
      });
    }
    function ruff(y,z,w,len,c,n=3){
      both(s=>{
        for(let i=0;i<n;i++){
          const a=i/n;
          pen(c,[s*w*.36,y+.06,z-.08],[s*w*(.57-a*.34),y-a*len*.48,z+.07],
            [s*w*(1.24-a*1.3),y-len*(.55+.6*a),z+.03+a*.12],w*.31,.049);
        }
      });
    }
    function claws(y,z,w=.14,c=gold,reach=.09){
      both(s=>{
        const x=s*w;
        hinge(x,y,z,()=>{
          pen(c,[x,y,z],[x*1.09,y-.135,z-.03],[x*1.15,y-.21,z+reach],.054);
          ball(c,x*1.15,y-.185,z+reach,.066,.052,.069);
          for(let i=-1;i<=1;i++)tuft([c,c,ink],[[x*1.15,y-.175,z+reach,.032],
            [x*1.15+i*.055,y-.208,z+reach+.085,.025],[x*1.15+i*.057,y-.29,z+reach+.075,0]],7,3);
          pen([c,ink],[x*1.13,y-.146,z+reach],[x*1.14,y-.201,z+reach-.077],[x*1.09,y-.256,z+reach-.073],.024);
        },(g,t,{load=0,fire=0,hit=0}={})=>{
          g.rotation.x=.065*Math.sin(t*3+s)-.63*load-(dept===18?1.32:.58)*fire+.14*hit;
          g.rotation.z=s*(.26*load-.19*fire);
        });
      });
    }
    function train(y,z,w,drop,len,c,n=3){
      tail(()=>{
        for(let i=-n;i<=n;i++){
          const k=i/n, a=1-Math.abs(k)*.23;
          pen(c,[k*.08,0,0],[k*w*.58,-drop*.46,-len*.56],
            [k*w,-drop*a,-len*a],.105,.052);
        }
      },0,y,z,.14);
    }

    switch(dept){
      case 0:{ // 红隼悬停，眼前的瞄环跟着头转动。
        ball([ivory,fire,brass],0,.68,0,.294,.374,.39,0,.45);
        train(.53,-.19,.43,.49,.53,[brass,fire,ink,ivory],stage+1);
        wings(.84,0,1.01,.55,.72,[brass,fire,ink],{count:7,sweep:.23,flap:.37});
        claws(.45,.14);
        ruff(.83,.218,.27,.33,[ivory,white,brass]);
        both(s=>{
          for(let i=0;i<=stage;i++)pen(ink,[s*(.07+i*.045),.69-i*.04,.369-i*.01],
            [s*(.076+i*.055),.652-i*.04,.394-i*.03],[s*(.08+i*.053),.58-i*.042,.391-i*.049],.022);
        });
        skull(1.071,.247,.285,.238,.259,[silver,slate],gold,ivory,()=>{
          bill(.25,gold,.165,.09,.119);
          both(s=>pen(ink,[s*.125,.014,.194],[s*.162,-.072,.171],[s*.196,-.215,.086],.046));
          joint(.144,.008,.287,()=>{
            const r=mid?.112:.085;
            ring(aqua,0,0,0,r,r,.013);
            both(s=>{
              rod(aqua,.011,[s*r*.69,0,0],[s*r*1.45,0,0]);
              rod(aqua,.011,[0,s*r*.69,0],[0,s*r*1.45,0]);
              if(adult)both(k=>box(lemon,s*.104,k*.104,0,.043,.018,.022,-s*k*.785));
            });
          },(g,t,c)=>{
            g.rotation.z=.23*Math.sin(t*2)+(c?tau*(c.p+c.r):0);
            g.position.z=.287+.172*(c?.fire??0);
            g.scale.setScalar(1+.33*(c?.load??0)-.23*(c?.fire??0));
          });
          if(adult)both(s=>pen([slate,ink,fire],[s*.083,.123,0],[s*.158,.21,-.083],[s*.229,.27,-.35],.074));
        });
        break;
      }
      case 1:{ // 后掠翼龙，肩关节带动整面翼膜。
        const metal=[blue,sky,frost,white];
        tuft(metal,[[0,.39,-.36,.09],[0,.57,-.16,.229],[0,.76,.204,.308],[0,.97,.38,.173]],16);
        tail(()=>{
          tuft([blue,sky,blue],[[0,0,0,.12],[.05,-.157,-.3,.076],[.22,-.087,-.56,.049],[.28,.122,-.73,0]]);
          both(s=>pen(metal,[.12,-.167,-.42],[.18+.1*s,-.11,-.544],[.22+.28*s,-.022,-.728],.07));
        },0,.433,-.252);
        pairWings(.167,.78,.08,s=>{
          const x=s*fan;
          joint(0,0,0,()=>{
            for(let i=0;i<5;i++){
              const k=i/4;
              pen([blue,sky,blue],[.035*s,0,0],[x*(.47-.27*k),.372-.29*k,-.13-.13*k],
                [x*(1.02-.59*k),fan*(.64-.82*k),-.28-.41*k],.159,.054);
              pen([silver,frost],[x*.43,.39,-.163],[x*(.69-.37*k),.48-.41*k,-.24-.12*k],
                [x*(1.02-.59*k),fan*(.64-.82*k),-.28-.41*k],.033);
            }
          },(g,t,{load=0,fire=0}={})=>{
            g.rotation.y=s*(.066*Math.sin(5.2*t)-.28*load+.73*fire);
            g.rotation.z=s*(.21*load-.26*fire);
          });
          pen([blue,white,sky],[0,-.04,0],[x*.48,.417,-.095],[x*1.02,fan*.745,-.274],.102);
          for(let k=0;k<=stage;k++){
            const a=.45+.13*k;
            pen([blue,aqua,white],[x*a,.289+.07*k,-.067],[x*(a+.075),.38+.067*k,-.01],[x*(a+.166),.401+.08*k,.021],.038);
          }
          if(mid)pen(metal,[x*.34,.29,-.08],[x*.49,.486,-.09],[x*.437,.702,.039],.068);
        },.21);
        claws(.46,-.09,.133,blue,-.02);
        skull(.977,.411,.224,.218,.264,metal,aqua,ink,()=>{
          tuft([blue,sky,white],[[0,-.038,.09,.17,.113],[0,.022,.34,.102,.088],[0,.011,.6,0]]);
          both(s=>{
            pen([blue,white],[s*.098,.105,0],[s*.19,.219,-.134],[s*.254,.215+.09*stage,-.22-.135*stage],.064);
            if(adult)pen([blue,aqua],[s*.131,-.01,.027],[s*.234,-.023,-.115],[s*.335,.041,-.453],.071);
          });
        });
        if(adult)ruff(.744,.377,.224,.284,[blue,sky,white]);
        break;
      }
      case 2:{
        const plume=[silver,white,white,ink];
        ball([silver,white],0,.686,-.088,.288,.279,.435,0,-.23);
        hinge(0,.675,.113,()=>{
          tuft([white,white,ink],[[0,.675,.113,.19],[0,.929,.224,.116],[0,1.15,.146,.084],[0,1.338,.252,.122]],13);
          skull(1.367,.273,.185,.162,.206,white,red,ink,()=>{
            bill(.187,brass,.469,.054,.003);
            ball([wine,red],0,.118,.014,.152,.073,.154);
            pen([gold,ink],[0,-.036,.58],[0,-.052,.659],[0,-.08,.762],.034);
            both(s=>rod(gold,.009,[s*.052,-.026,.289],[s*.039,-.041,.394]));
            if(mid)both(s=>pen([ink,slate],[s*.089,0,-.034],[s*.125,.003,-.198],[s*.187,-.104,-.51],.048));
          });
        },(g,t,{load=0,fire=0,hit=0,follow=0}={})=>{
          g.rotation.x=.064*Math.cos(t*2)-.41*load+.69*fire-.17*follow;
          g.rotation.z=.22*load-.39*fire+.32*hit;
        });
        wings(.78,-.06,.936,.692,.77,plume.slice(1),{sweep:.46,flap:.19});
        train(.618,-.32,.28,.266,.39,[white,ink],2);
        both(s=>{
          const bend=s===1?.11:0;
          rod(ink,.029,[s*.13,.605,-.04],[s*.128,.293+bend,-.178],[s*.14,.055+bend,-.087+bend*2]);
          for(let i=-1;i<=1;i++)rod(ink,.014,[s*.14,.055+bend,-.087+bend*2],[s*.14+i*.054,.024+bend,.1+bend*2]);
        });
        if(adult)for(const w of [.41,.56]){
          both(s=>both(r=>rod(w>.5?gold:red,.014,[s*w*.5,1.32,-.14],[0,1.32+r*w*.5,-.14])));
        }
        break;
      }
      case 3:{
        const bits=[aqua,lilac,sky];
        ball([ink,night,violet],0,.67,0,.297,.389,.343,0,.36);
        claws(.4,.035,.129,slate);
        train(.462,-.134,.31,.417,.613,[ink,violet,aqua],stage+1);
        wings(.83,-.015,.828,.67,.815,[ink,violet,sky],{sweep:.334,mark:(s,x,h)=>{
          hinge(x*.66,h*.62,-.073,()=>{
            for(let i=0;i<=stage;i++){
              box(bits[i],x*(.79-.16*i),h*(.82-.25*i),-.071,.083,.083,.065);
              if(adult)box(bits[2-i],x*(1.21-.127*i),h*(1.09-.32*i),-.24,.108,.108,.106,.13*s);
            }
            for(let j=0;j<3;j++)box(bits[j],x*(.59-j*.13),h*.19,-.015,.051,.051,.057);
          },(g,t,{load=0,fire=0}={})=>{
            g.position.x=x*(.66+.039*Math.cos(4*t)-.15*load+.31*fire);
            g.position.z=-.073+.68*fire;
            g.rotation.z=s*(.27*load-1.53*fire);
          });
        }});
        ruff(.803,.22,.294,.364,[violet,night,ink]);
        skull(1.068,.208,.283,.261,.284,[night,ink,slate],aqua,ink,()=>{
          bill(.246,slate,.358,.108,.092);
          for(let i=-stage;i<=stage;i++)pen([night,violet,aqua],[i*.052,.111,0],[i*.065,.236,-.102],
            [i*.096,.425-Math.abs(i)*.053,-.266],.067);
          if(mid)both(s=>{
            for(let i=0;i<3;i++)box(bits[i],s*(.181+.034*i),-.067-.025*i,.202-.04*i,.046,.036,.048);
          });
        });
        break;
      }
      case 4:{
        ball([ink,teal,ink],0,.625,0,.34,.423,.317);
        ball([fire,lemon,white],0,.743,.214,.261,.334,.179);
        wings(.817,-.02,.66,-.24,.404,[teal,jade,gold],{flap:.19});
        claws(.33,.047,.164,sky);
        train(.451,-.15,.244,.393,.684,[teal,ink,sky],2);
        skull(1.092,.144,.308,.286,.299,[ink,teal],sky,ivory,()=>{
          tuft([jade,lemon,gold,fire,wine,ink],[[0,-.083,.207,.118,.113],[0,-.039,.401,.153,.157],
            [0,-.026,.613,.141,.147],[0,-.067,.845,.075,.107],[0,-.211,.898,0]],14);
          both(s=>rod(wine,.011,[0,-.147,.88],[s*.115,-.106,.645],[s*.136,-.141,.366],[s*.12,-.166,.249]));
          joint(0,-.165,.213,()=>{
            pen([wine,fire,gold],[0,.037,0],[0,-.018,.312],[0,-.016,.606],.132,.063);
            ball([brass,gold,lemon],0,.033,.401,.073);
          },(g,t,c)=>g.rotation.x=.075+.054*Math.sin(3*t)+.57*(c?.fire??0));
          if(mid)ball([brass,gold,lemon],0,.101,.435,.095,.089,.173,0,.16);
        });
        if(adult){
          ring(gold,0,.611,.387,.145,.145,.018);
          for(let i=-1;i<=1;i++){
            rod(brass,.014,[i*.069,.48,.387],[i*.069,.742,.387]);
            joint(i*.069,.604,.388,()=>{
              both(a=>ball(gold,0,a*.032,0,.034,.03,.041));
            },(g,t,c)=>{
              g.position.y=.604+.064*Math.sin(t*2+i+(c?tau*c.p:0));
            });
          }
        }
        break;
      }
      case 5:{
        const paint=[red,fire,lemon,jade,sky,blue,violet];
        ball([wine,fire,red],0,.757,0,.289,.36,.315,0,.38);
        claws(.49,.061,.133,slate);
        tail(()=>{
          for(let i=-3;i<=3;i++)pen([red,paint[i+3],paint[i+3],white],[0,.08,0],[i*.097,-.273,-.391],
            [i*.15,-.525+.04*Math.abs(i),-.877+.051*Math.abs(i)],.074);
        },0,.56,-.133);
        pairWings(.181,.841,0,s=>{
          hinge(0,.071,0,()=>{
            for(let i=6;i>=0;i--){
              const k=i/6;
              pen([red,paint[i],paint[i],white],[0,.071,0],[s*fan*(.581-k*.332),.321-k*.435,-.127],
                [s*fan*(1.05-.5*k*k),.675-k*.957,-.393],.115);
            }
          },(g,t,{load=0,fire=0,follow=0}={})=>{
            g.rotation.y=s*(.17*Math.sin(t*5.2)+.71*load-.81*fire);
            g.rotation.z=.33*load-.52*fire+.31*follow;
          });
          for(let i=0;i<=stage+1;i++)ball(paint[2+i],s*(.196+.077*i),.071+.053*i,.112,.052,.067,.036,-s*.46);
          pen([wine,red,fire],[0,0,0],[s*.326,.263,-.037],[s*.654,.407,-.046],.159);
        });
        skull(1.144,.177,.31,.282,.287,[wine,red,fire],jade,white,()=>{
          bill(.258,ivory,.261,.148,.24);
          ball(ink,0,-.174,.315,.118,.103,.096);
          both(s=>{
            for(let i=0;i<3;i++)pen(wine,[s*.13,-.047-i*.029,.245],[s*.204,-.044-i*.026,.201],[s*.265,-.039-i*.025,.131],.009);
          });
          if(mid)for(let i=-stage;i<=stage;i++)pen([red,paint[i+3]],[i*.032,.156,-.009],[i*.076,.294,-.092],
            [i*.132,.495-.061*Math.abs(i),-.312],.072);
        });
        break;
      }
      case 6:{ // 戴胜的黑白飞羽和收讯羽冠
        const stripe=[ink,ink,white,white,ink,ink,white,white,ink];
        ball([ivory,fire,brass],0,.629,0,.263,.352,.364,0,.637);
        claws(.39,0,.122,slate);
        train(.502,-.19,.315,.361,.593,stripe);
        pairWings(.177,.728,.037,s=>{
          for(let i=0;i<7;i++){
            const a=i*.314-.51;
            pen(stripe,[0,0,0],[s*fan*(.205+Math.cos(a)*.36),.325*Math.sin(a),-.082],
              [s*fan*(.188+Math.cos(a)*.761),.627*Math.sin(a),-.26],.114);
          }
          ball([brass,gold],s*.205,.117,.011,.257,.174,.093,.45*s);
        },.208);
        skull(.981,.268,.24,.243,.229,[ivory,fire,gold],aqua,wine,()=>{
          bill(.202,ink,.43,.052,.157);
          hinge(0,.128,0,()=>{
            for(let i=-stage-2;i<=stage+2;i++){
              const a=i*.29;
              const x=Math.sin(a),y=Math.cos(a),l=.437+stage*.092;
              pen([brass,gold,fire,ink,ink],[x*.098,.123,0],[x*l*.711,.125+y*l*.68,-.08],
                [x*l,.111+y*l,-.16],.074);
              ball(i%2?gold:aqua,x*l,.111+y*l,-.16,adult?.038:.022);
              if(mid)pen([gold,aqua],[x*.101,.126,0],[x*l*.639,.132+y*l*.61,-.031],[x*l,.111+y*l,-.16],.017);
            }
          },(g,t,{load=0,fire=0}={})=>{
            g.rotation.x=.16*Math.cos(3*t)-.78*load+.48*fire;
            g.scale.x=1-.48*load+.26*fire;
            g.rotation.z=.19*Math.sin(29*t)*fire;
          });
        });
        if(mid){
          ball(teal,0,.574,.284,.178,.18,.103);
          for(let i=1;i<stage+2;i++)ring(aqua,0,.574,.397-i*.014,.048*i,.048*i,.011);
        }
        break;
      }
      case 7:{
        ball([night,teal,jade],0,.56,0,.351,.277,.337);
        claws(.38,.037,.158,brass);
        both(s=>{
          const c=s>0?jade:blush, b=s>0?teal:wine;
          const neck=[[s*.195,.564,.066,.178],[s*.1,.805,.106,.118],[s*.263,1.036,.081,.092],[s*.315,1.167,.157,.133]];
          hinge(s*.195,.564,.066,()=>{
            tuft([night,b,c],neck,13);
            skull(1.225,.183,.206,.182,.207,[b,c],gold,ivory,()=>{
              bill(.185,gold,.189,.066,.077);
              both(k=>pen([b,c,lemon],[k*.087,.078,0],[k*.143,.179,-.103],[k*.193,.304,-.246],.054));
              if(adult)pen([b,c,ivory],[0,.103,0],[s*.125,.261,-.046],[s*.328,.421,-.216],.083);
            },s*.337);
            ring(gold,s*.22,.976,.093,.112,.114,.014,true);
            ball(c,s*.212,.947,.204,.039);
          },(g,t,{load=0,fire=0,follow=0}={})=>{
            g.rotation.z=s*(.047*Math.sin(t*3+s)-.21*load+1.07*fire-.12*follow);
            g.rotation.x=s*(.1*Math.cos(t*3)+.42*fire);
          });
          joint(s*.25,.705,-.076,()=>{
            for(let i=0;i<stage+4;i++){
              const f=i/(3+stage);
              pen([night,b,c,gold],[0,0,0],[s*(.46-.216*f),.177-.277*f,-.153],
                [s*fan*(.89-.42*f*f),.662-.931*f,-.45],.125);
            }
            pen([b,c],[0,0,0],[s*.247,.139,-.024],[s*.595,.265,-.107],.106);
          },(g,t,c)=>{
            g.rotation.z=s*(.19*Math.sin(4.3*t)+.41*(c?.load??0)-.53*(c?.fire??0));
            g.rotation.y=s*(.62*(c?.fire??0)-.28*(c?.load??0));
          });
          tuft([b,c,gold],[[s*.128,.469,0,.079],[s*.306,.378,-.302,.079],[s*.217,.132,-.546,.062],
            [-s*.158,.088,-.688,.039],[-s*.341,.244,-.49,0]]);
        });
        if(mid){
          ring(gold,0,.636,.352,.16,.16,.016);
          both(s=>ball(s>0?blush:jade,s*.055,.636+s*.05,.331,.088,.088,.046));
        }
        break;
      }
      case 8:{
        ball([ivory,slate,ink],0,.661,0,.27,.399,.312,0,.252);
        train(.514,-.15,.254,.471,.514,[red,ink,silver],2);
        claws(.397,.077,.143,brass,.134);
        wings(.843,.025,.784,.319,.766,[slate,ink,silver],{flap:.167,mark:(s,x,h)=>{
          if(mid){
            hinge(x*.375,h*.438,.105,()=>{
              ring(brass,x*.375,h*.438,.105,.137,.137,.033);
              ball(gold,x*.375,h*.438,.101,.051);
              for(let i=0;i<8;i++){
                const a=i*tau/8;
                box(brass,x*.375+.165*Math.cos(a),h*.438+.165*Math.sin(a),.1,.072,.065,.079,a);
              }
            },(g,t,{load=0,fire=0,hit=0}={})=>{
              g.rotation.z=s*(t*.51+load+2.61*fire-.21*hit);
            });
          }
        }});
        ruff(.844,.219,.211,.317,[wine,red,ivory]);
        skull(1.088,.165,.256,.265,.295,[ivory,ink],gold,white,()=>{
          bill(.259,silver,.374,.092,.003);
          for(let i=0;i<3+stage;i++)pen([wine,red,fire],[0,.142,-.037*i],[0,.318-.021*i,-.064*i],
            [0,.482-.072*i,-.128-.129*i],.088,.076);
          joint(0,-.047,.264,()=>{
            const path=[];
            for(let i=0;i<=36;i++){
              const a=i*(.32+.155*stage),r=.106-i*.00261;
              path.push([r*Math.cos(a),r*Math.sin(a),i*.0114,.021-i*.00039]);
            }
            tuft([brass,gold,lemon],path,7,1);
            if(adult)ring(brass,0,0,.02,.116,.116,.018);
          },(g,t,c)=>{
            g.rotation.z=.47*t+(c?tau*(4*c.p+c.r):0);
            g.scale.z=1+.37*(c?.fire??0);
          });
        });
        break;
      }
      case 9:{
        ball([slate,silver],0,.719,-.077,.357,.417,.373);
        both(s=>{
          const x=s*.161;
          rod(slate,.058,[x,.55,.02],[x,.286,-.069],[x,.083,.024]);
          ball(ink,x,.055,.072,.088,.055,.15);
          if(mid)box(gold,x,.29,-.066,.143,.111,.143,.116*s);
        });
        train(.548,-.244,.31,.273,.382,[slate,ink]);
        pairWings(.237,.929,0,s=>{
          const X=s*fan;
          joint(0,0,0,()=>{
            for(let i=0;i<6;i++)pen([silver,slate,ink],[0,0,0],[X*(.213+.081*i),-.152,-.123],
              [X*(.137+.14*i),-.63+.061*i,-.25],.119);
            if(mid){
              rod(silver,.037,[0,-.1,0],[X*.864,.014,-.08]);
              rod(silver,.027,[0,-.43,0],[X*.864,-.32,-.099]);
            }
            if(adult)for(let i=0;i<5;i++){
              const x=i*.17;
              rod(gold,.021,[X*x,(i%2?-.43:-.1)+x*.14,-x*.11],[X*(x+.17),(i%2?-.1:-.43)+(x+.17)*.14,-(x+.17)*.11]);
            }
            for(let k=0;k<=stage;k++)ball(gold,X*(.161+k*.31),-.081+k*.042,.001-k*.035,.047);
          },(g,t,{load=0,fire=0,hit=0}={})=>{
            g.rotation.z=s*(.09*Math.cos(t*4)-.36*load+.57*fire);
            g.scale.x=1-.17*load+.21*fire;
            g.rotation.y=s*(.41*load-.19*hit);
          });
        },.193);
        skull(1.229,.138,.336,.292,.303,[slate,silver],lemon,slate,()=>{
          tuft([brass,ivory,gold,brass],[[0,-.076,.209,.139,.116],[0,-.113,.359,.184,.147],
            [0,-.116,.574,.175,.14],[0,-.109,.737,.112,.102],[0,-.261,.771,0]],14);
          both(s=>rod(brass,.012,[s*.14,-.137,.311],[s*.173,-.143,.554],[s*.095,-.143,.751]));
          ball([brass,gold,lemon],0,.211,-.006,.342,.177,.296);
          ball(gold,0,.171,.141,.382,.038,.283);
          if(adult)box(brass,0,.345,.036,.073,.121,.267);
        });
        break;
      }
      case 10:{
        ball([fire,ivory,sky,blue],0,.611,-.013,.276,.335,.452,0,-.19);
        claws(.389,-.037,.11,fire);
        train(.572,-.282,.193,.263,.422,[teal,aqua,sky]);
        wings(.735,-.06,.941,.697,.74,[blue,teal,aqua],{flap:.375,sweep:.623});
        skull(.844,.284,.283,.244,.325,[ivory,sky,blue],sky,fire,()=>{
          bill(.289,ink,.584,.091,.033);
          both(s=>{
            hinge(s*.055,.135,.041,()=>{
              for(let i=0;i<2+stage;i++)pen([blue,sky,aqua],[s*.055,.171-i*.044,.041],
                [s*.133,.208-i*.047,-.162],[s*.228,.256-i*.069,-.338-.057*stage],.047);
              pen([aqua,white],[s*.153,-.013,.192],[s*.23,-.058,.117],[s*.359,-.089,-.068],.043);
            },(g,t,{load=0,fire=0}={})=>{
              g.rotation.y=s*(.14*Math.sin(4*t)-.49*load+.43*fire);
              g.scale.z=1+.39*fire;
            });
          });
        });
        if(mid){
          hinge(0,.148,0,()=>{
            ring(sky,0,.148,0,.445,.285,.026,true);
            both(s=>tuft([blue,sky,white],[[s*.314,.118,.09,.071],[s*.568,.191,-.092,.101],
              [s*.644,.391,-.184,.066],[s*.523,.475,-.196,0]]));
            if(adult){
              ring(aqua,0,.085,0,.725,.492,.016,true);
              both(s=>{
                for(let i=0;i<3;i++)ball([blue,aqua],s*(.78+.089*i),.34+.129*i,-.293,.052-i*.01,.069-i*.013,.042);
              });
            }
          },(g,t,{load=0,fire=0,hit=0}={})=>{
            g.rotation.y=.43*t-.43*load+2.14*fire;
            g.scale.setScalar(1-.17*load+.21*fire-.16*hit);
            g.position.y=.148+.071*Math.cos(t*3)+.33*fire;
          });
        }
        break;
      }
      case 11:{
        ball([silver,white],0,.441,-.065,.36,.314,.461);
        train(.436,-.287,.348,-.155,.465,[silver,white]);
        tuft([silver,white,white],[[0,.475,.147,.229],[0,.81,.318,.14],[0,1.118,.094,.108],
          [0,1.391,.169,.094],[0,1.455,.289,.132]],15);
        pairWings(.226,.552,-.035,s=>{
          joint(0,0,0,()=>{
            for(let i=6;i>=0;i--){
              const k=i/6,x=fan*s;
              pen([silver,white,white,blue],[0,0,0],[x*(.267+.388*k),.083+.269*(1-k),-.173],
                [x*(.288+.671*k),1.045-.716*k,-.369],.126);
            }
            for(let i=0;i<=stage;i++){
              const x=(.278+.138*i)*s*fan;
              pen([gold,white],[0,0,0],[x*.69,.245,-.025],[x,.777-i*.138,-.227],.039);
            }
            if(mid){
              rod(gold,.025,[s*.111,0,.041],[s*.133,.286,.015],[s*.391,.459,-.031],[s*.663,.286,-.101],[s*.699,.013,-.174]);
              if(adult)for(let i=0;i<4;i++){
                const x=.216+i*.125;
                rod(blue,.023,[s*x,.054,-x*.153],[s*x,.374+(i===1||i===2?.066:0),-.004-x*.128]);
              }
            }
          },(g,t,{load=0,fire=0}={})=>{
            g.rotation.y=s*(.14*Math.sin(t*4.2)+.78*load-.33*fire);
            g.rotation.z=s*(-.38*load+.55*fire);
          });
        },.222);
        skull(1.464,.344,.192,.18,.201,white,blue,ink,()=>{
          bill(.176,fire,.237,.08,.079);
          if(adult){
            ring(gold,0,.133,0,.164,.148,.022,true);
            for(let i=-1;i<=1;i++)pen([brass,gold],[i*.109,.117,.083],[i*.128,.196,.073],[i*.165,.318-.053*Math.abs(i),0],.034);
          }
        });
        break;
      }
      case 12:{
        const rose=0xf44b78;
        rod(rose,.032,[-.105,.74,0],[-.113,.083,0],[-.113,.043,.12]);
        hinge(.103,.72,0,()=>{
          rod(rose,.032,[.103,.72,0],[.2,.376,-.182],[.205,.553,.223],[.251,.55,.315]);
          both(s=>rod([rose,ink],.022,[.251,.55,.315],[.251+s*.064,.55,.41]));
          ring(gold,.203,.393,-.116,.048,.052,.013,true);
        },(g,t,{load=0,fire=0}={})=>{
          g.rotation.x=.14*Math.sin(3*t)-.61*load+.74*fire;
          g.rotation.z=.28*load-.38*fire;
        });
        ball([rose,blush],0,.788,0,.29,.262,.39,0,.32);
        tuft([rose,blush,blush],[[0,.746,.085,.184],[0,1.043,.294,.084],[0,1.33,.098,.074],[0,1.517,.263,.095]],12);
        wings(.845,-.034,.847,.381,.675,[rose,blush,ink],{sweep:.237,flap:.214});
        skull(1.526,.313,.17,.163,.206,[rose,blush],lemon,white,()=>{
          tuft([blush,ivory,ink,ink],[[0,-.014,.161,.076],[0,-.056,.303,.093],[0,-.21,.373,.073],[0,-.29,.353,0]]);
          if(adult)both(s=>pen([blush,rose],[s*.037,.084,.056],[s*.102,.167,-.089],[s*.127,.16,-.285],.052));
        });
        if(mid)joint(0,.157,0,()=>{
          for(let i=0;i<(adult?12:6);i++){
            const a=tau*i/6,r=i<6?.355:.261;
            pen(i<6?[teal,leaf,jade]:[rose,blush,white],[0,0,0],[Math.cos(a)*r*.67,.007,Math.sin(a)*r*.67],
              [Math.cos(a)*r,.121+(i<6?0:.143),Math.sin(a)*r],.106);
          }
        },(g,t,c)=>{
          g.rotation.y=t*.41+(c?tau*c.p:0);
          g.scale.x=g.scale.z=1-.37*(c?.load??0)+.88*(c?.fire??0);
          g.scale.y=1+.67*(c?.load??0)-.43*(c?.fire??0);
        });
        break;
      }
      case 13:{
        const flame=[wine,red,fire,gold,lemon];
        ball([wine,ink,red],0,.698,0,.322,.364,.305);
        claws(.49,.093,.193,fire);
        if(mid){
          rod(gold,.047,[0,.526,.11],[0,.325,.137],[0,.181,.101]);
          for(let i=-1;i<=1;i++)pen([gold,ink],[0,.203,.101],[i*.064,.121,.167],[i*.084,.074,.135],.033);
        }
        ruff(.875,.236,.31,.41,flame);
        train(.546,-.1,.394,.468,.628,flame);
        pairWings(.224,.808,.004,s=>{
          for(let i=0;i<stage+4;i++){
            const f=i/(3+stage),x=s*fan*(1-.4*f);
            tuft(flame,[[0,0,0,.109],[x*.45,.238-.355*f,-.047,.126,.07],[x*.848,.419-.75*f,-.176,.099,.057],
              [x*.894,.61-.905*f,-.291,.042],[x*1.031,.82-1.132*f,-.419,0]],9,3);
          }
          pen([ink,wine,red],[0,-.02,0],[s*.278,.183,.04],[s*.513,.374,.086],.132);
        },.242);
        skull(1.053,.164,.251,.239,.254,[wine,ink],lemon,red,()=>{
          bill(.21,ink,.282,.105,.154);
          hinge(0,.101,.111,()=>{
            pen(flame,[0,.101,.111],[0,.28,-.053],[.093,.506,-.163],.097);
            both(s=>pen(flame,[s*.042,.107,.036],[s*.117,.231,-.051],[s*.181,.386,-.192],.058));
          },(g,t,{load=0,fire=0}={})=>{
            g.rotation.z=.17*Math.cos(t*6)-.36*load+.28*fire;
            g.rotation.x=.41*fire;
            g.scale.y=1+.56*fire;
          });
        });
        if(adult){
          hinge(0,1.087,-.309,()=>{
            ball([fire,gold,lemon],0,1.087,-.309,.47,.47,.052);
            ring(gold,0,1.087,-.31,.528,.528,.017);
            for(let i=0;i<16;i++){
              const a=tau*i/16,x=Math.cos(a),y=Math.sin(a);
              pen(flame,[x*.45,1.087+y*.45,-.309],[x*.508,1.087+y*.508,-.319],[x*.654,1.087+y*.654,-.351],.05);
            }
          },(g,t,{load=0,fire=0,hit=0}={})=>{
            g.rotation.z=.39*t+1.11*load+2.16*fire;
            g.scale.setScalar(1-.35*load+.51*fire+.19*hit);
          });
        }
        break;
      }
      case 14:{
        ball([teal,jade,leaf],0,.697,-.016,.226,.352,.238,0,.721);
        ruff(.918,.159,.21,.335,[teal,violet,lilac,white],4);
        both(s=>tuft([teal,jade,sky],[[0,.637,-.145,.069],[s*.145,.458,-.311,.067],
          [s*.311,.21,-.514,.037],[s*.388,.096,-.441,0]]));
        wings(.798,-.063,.738,.789,.542,[teal,aqua,frost],{x0:.129,sweep:.36,flap:.43,count:4});
        if(mid)wings(.749,-.1,.826,.112,.522,[teal,jade,lemon],{x0:.137,sweep:.417,flap:.37,count:4});
        skull(.982,.229,.223,.211,.226,[teal,jade,leaf],gold,ink,()=>{
          bill(.19,ink,.537,.042,.043);
          hinge(0,.12,0,()=>{
            both(s=>pen([jade,lemon],[s*.083,.12,0],[s*.156,.238,-.053],[s*.206,.343,-.274],.052));
            both(s=>ball(lemon,.206*s,.343,-.274,.031));
          },(g,t,{load=0,fire=0}={})=>{
            g.rotation.x=.11*Math.cos(6*t)+.77*load-.76*fire;
            g.scale.x=1+.54*fire;
          });
        });
        joint(0,.603,.85,()=>{
          for(let i=0;i<6;i++){
            const a=tau*i/6,x=Math.sin(a),z=Math.cos(a);
            pen([fire,blush,0xf43b71],[0,0,0],[x*.166,.032,z*.166],[x*.248,.146,z*.248],.079);
          }
          ball(gold,0,.049,0,.09,.05,.09);
          both(s=>ball(lemon,s*.073,.175,-.032,.029));
        },(g,t,c)=>{
          g.rotation.set(0,t*.58+(c?tau*(c.p+c.r):0),0);
          g.position.y=.603+.04*Math.cos(t*3)+.21*(c?.load??0)+.39*(c?.fire??0);
          g.position.z=.85+.43*(c?.fire??0);
          g.scale.setScalar(fan+.29*(c?.fire??0));
        });
        break;
      }
      case 15:{
        ball([ivory,violet,night],0,.521,0,.269,.327,.327,0,.201);
        claws(.304,0,.118,slate);
        wings(.649,0,.458,-.196,.337,[night,violet,lilac],{flap:.163,sweep:.21,count:4});
        tail(()=>both(s=>{
          joint(0,0,0,()=>{
            const x=fan*s,h=.876+stage*.234;
            for(let i=1;i<=3+stage;i++){
              const f=i/(4+stage);
              pen([night,violet,lilac],[0,0,0],[x*f*.384,h*.437,-.361],[x*f*.527,h*(1-f*.223),-.56],.064,.024);
            }
            const arc=[0x6532ac,lilac,white,gold,lilac,violet];
            tuft(arc,[[0,0,0,.087],[x*.432,h*.181,-.218,.074],[x*.601,h*.511,-.381,.066],
              [x*.96,h*.843,-.36,.097],[x*.763,h,-.37,.091],[x*.573,h*.921,-.308,.054],[x*.731,h*.859,-.32,0]]);
            if(mid){
              for(let k=0;k<=stage;k++)rod(gold,.009,[x*(.206+.084*k),h*(.089+.038*k),-.176],
                [x*(.62+.092*k),h*(.534+.078*k),-.367]);
              star(lemon,x*.732,h*.87,-.307,.105);
            }
            if(adult)for(let k=0;k<4;k++){
              const f=k/4;
              pen([violet,gold],[x*(.564+.353*f),h*(.432+.339*f),-.38],
                [x*(.724+.344*f),h*(.439+.355*f),-.381],[x*(.865+.349*f),h*(.462+.372*f),-.383],.04);
            }
            for(let i=1;i<=stage+2;i++){
              const a=i/(stage+3);
              ball(gold,x*a*.373,h*.44,-.321,.025);
              rod([violet,lilac],.009,[x*a*.316,h*.391,-.295],[x*a*.421,h*.53,-.362]);
            }
          },(g,t,{load=0,fire=0,hit=0}={})=>{
            g.rotation.z=s*(.046*Math.cos(t*3+s)+.29*load-.46*fire+.18*hit);
            g.rotation.x=.18*load-.29*fire;
          });
        }),0,.437,-.241,.126);
        skull(.864,.147,.226,.211,.221,[violet,night],gold,lilac,()=>{
          bill(.184,gold,.217,.067,.028);
          for(let i=-1;i<=1;i++)pen([violet,lemon],[i*.066,.146,0],[i*.093,.21,-.069],[i*.144,.303,-.163],.029);
        });
        break;
      }
      case 16:{
        ball([night,ink],0,.753,-.06,.244,.265,.471,0,.167);
        hinge(0,.783,.14,()=>{
          ball([wine,red,blush],0,.677,.209,.315,.344,.345,0,.093);
          for(let i=-1;i<=1;i++){
            pen([wine,red,blush],[i*.055,.41,.217],[i*.115,.568,.487],[i*.158,.812,.466],.026);
          }
        },(g,t,{load=0,fire=0,hit=0}={})=>{
          const swell=.059*Math.sin(t*3.3)+.38*load-.31*fire+.13*hit;
          g.scale.setScalar(1+swell);
        });
        both(s=>{
          pen([ink,slate],[s*.097,.617,-.154],[s*.142,.481,-.203],[s*.161,.441,-.334],.056);
          if(mid)pen([ink,sky],[s*.115,.849,-.162],[s*.202,.998,-.341],[s*.374,1.093,-.489],.065);
        });
        tail(()=>both(s=>pen([violet,ink,sky],[s*.05,0,0],[s*.143,-.124,-.242],[s*.479,-.368,-.661],.097)),0,.68,-.322);
        pairWings(.128,.846,.012,s=>{
          const x=fan*s;
          for(let i=0;i<4;i++)tuft([night,ink,violet,sky],[[0,0,0,.068],[x*.321,.164-i*.064,-.108,.109,.075],
            [x*.659,.624-i*.126,-.267,.104,.045],[x*1.146,.306-i*.113,-.53-i*.065,0]]);
          pen([ink,violet,lilac],[0,0,0],[x*.458,.383,-.051],[x*.667,.724,-.234],.097);
        },.279);
        skull(1.054,.225,.24,.195,.272,[night,ink],sky,silver,()=>{
          bill(.225,silver,.363,.072,.132);
          if(mid)both(s=>pen([night,violet],[s*.097,.125,0],[s*.18,.169,-.128],[s*.244,.237,-.495],.053));
        });
        if(adult)joint(0,.675,.18,()=>{
          ring(lilac,0,0,0,.491,.43,.017,true);
          ball(sky,.488,0,0,.051);
          ball(white,-.488,0,0,.035);
        },(g,t,c)=>{
          const tilt=.34+.59*(c?.load??0)-.58*(c?.fire??0);
          g.rotation.set(0,t*1.89+(c?tau*2*(c.p+c.r):0),tilt);
          g.scale.setScalar(1+.41*(c?.load??0));
        });
        break;
      }
      case 17:{
        ball([ink,white,silver],0,.851,-.055,.259,.309,.344);
        train(.772,-.198,.234,.514,.48,[silver,ink,gold],2);
        both(s=>{
          const x=.119*s,k=s>0?.18:0;
          hinge(x,.817,0,()=>{
            tuft([ink,slate,ink],[[x,.847,0,.119],[x*1.2,.562+k,.036,.091],[x*1.29,.392+k,.061,0]]);
            rod(gold,.037,[x*1.21,.539+k,.028],[x*1.39,.335+k,-.046+k],[x*1.47,.108+k,.033+k]);
            for(let i=-1;i<=1;i++)pen([gold,ink],[x*1.47,.116+k,.036+k],[x*1.47+i*.061,.074+k,.115+k],
              [x*1.47+i*.09,.017+k,.135+k],.032);
            if(mid)rod(aqua,.022,[s*.208,.539+k,.137],[s*.34,.289+k,.134],[s*.268,.331+k,.137],[s*.424,.103+k,.145]);
            pen([ink,gold],[x*1.39,.183+k,.014+k],[x*1.48,.116+k,-.039+k],[x*1.53,.184+k,-.103+k],.032);
            ring(ink,x*1.43,.147+k,.022+k,.054,.052,.016,true);
          },(g,t,{load=0,fire=0,hit=0,follow=0}={})=>{
            const lead=s>0?1:.32;
            g.rotation.x=.12*Math.sin(t*3+s)-lead*(1.29*load+.43*fire-.28*hit);
            g.rotation.z=s*(.21*load+.16*follow);
            g.position.y=.817-lead*.24*hit;
          });
        });
        tuft([white,silver],[[0,.825,.078,.211],[0,1.151,.127,.142],[0,1.339,.191,.136]]);
        wings(.965,-.091,.839,.048,.427,[white,slate,ink],{flap:.205});
        skull(1.344,.215,.222,.197,.212,[white,silver],gold,fire,()=>{
          bill(.202,gold,.15,.08,.128);
          for(let i=-2-stage;i<=2+stage;i++){
            const f=i/(stage+2);
            tuft([ink,ink,gold,lemon],[[.132*f,.098,-.033,.017],[.3*f,.255-.102*f*f,-.172,.018],
              [.397*f,.353-.144*f*f,-.271,.043],[.478*f,.469-.168*f*f,-.317,0]]);
          }
          if(adult)star(aqua,0,.117,.19,.088);
        });
        break;
      }
      case 18:{
        ball([brass,gold],0,.632,-.015,.315,.287,.45,0,.113);
        both(s=>{
          ball([brass,gold],s*.207,.556,-.227,.154,.211,.189);
          tuft([brass,gold],[[s*.184,.55,-.211,.109],[s*.251,.294,-.354,.073],[s*.258,.144,-.236,.079]]);
          ball(gold,s*.26,.103,-.186,.1,.085,.136);
          tuft([ivory,brass,gold],[[s*.171,.711,.204,.128],[s*.224,.563,.313,.092],[s*.251,.381,.371,.069]]);
        });
        claws(.434,.344,.223,gold,.086);
        tail(()=>{
          rod(brass,.035,[0,0,0],[.248,-.178,-.272],[.373,.133,-.419],[.231,.49,-.307]);
          pen([wine,red,gold],[.273,.439,-.319],[.192,.571,-.249],[.241,.748,-.364],.097);
        },0,.632,-.294);
        wings(.801,-.089,.896,.697,.642,[brass,gold,white],{x0:.193,flap:.237,count:7});
        ruff(.936,.341,.335,.393,[ivory,white,gold],4);
        skull(1.122,.311,.301,.294,.291,[ivory,white],gold,brass,()=>{
          bill(.262,gold,.247,.128,.215);
          both(s=>{
            pen([gold,brass],[s*.131,.112,0],[s*.237,.225,-.099],[s*.301,.337,-.137],.087);
            pen([ivory,white],[s*.124,.105,.079],[s*.266,.037,.073],[s*.411,.137,-.026],.109);
          });
          if(mid)star(wine,0,.168,.24,.122);
        });
        joint(0,.687,.532,()=>{
          const span=adult?.56:mid?.49:.395;
          rod(gold,.019,[-span,0,0],[span,0,0]);
          star(wine,0,0,.021,.113);
          both(s=>joint(s*(span-.05),0,0,()=>{
            for(const k of [-1,1])rod(brass,.01,[0,0,0],[k*.136,-.323,0]);
            ball([brass,gold],0,-.323,0,.147,.06,.136);
            ring(gold,0,-.314,0,.146,.142,.013,true);
            if(adult)ball(s>0?wine:lemon,0,-.253,0,.067);
          },(g,t,c)=>{
            g.rotation.z=-balance(t,c)+s*.19*(c?.fire??0);
          }));
        },(g,t,c)=>{
          g.rotation.z=balance(t,c);
          g.position.y=.687+.149*(c?.load??0)+.092*(c?.fire??0);
        });
        function balance(t,c){
          return .085*Math.cos(t*3)+.48*(c?.load??0)-.52*(c?.fire??0)+.16*(c?.hit??0);
        }
        break;
      }
      case 19:{
        ball([silver,white],0,.621,-.039,.371,.393,.445);
        both(s=>ball(fire,s*.175,.213,.09,.129,.056,.208,0,-.223,s*.264));
        wings(.785,-.038,.871,.41,.685,[white,silver,slate],{flap:.31});
        train(.503,-.275,.246,.16,.274,[silver,white],2);
        skull(1.065,.197,.27,.272,.299,[silver,white],sky,gold,()=>{
          hinge(0,-.085,.172,()=>{
            tuft([fire,blush,blush,gold],[[0,-.113,.122,.141,.122],[0,-.223,.323,.223,.203],
              [0,-.208,.579,.21,.178],[0,-.112,.816,.094,.062],[0,-.112,.877,0]],14);
            if(mid){
              box(white,.189,-.173,.442,.037,.26,.334,.134,0,.072);
              for(let i=0;i<3;i++)box(slate,.22,-.13-.05*i,.447,.022,.022,.261-i*.046,0,0,.072);
            }
          },(g,t,{load=0,fire=0}={})=>{
            g.rotation.x=.057+.052*Math.cos(t*3)+.34*load+.58*fire;
            g.scale.y=1+.21*load;
          });
          joint(0,-.157,.532,()=>{
            rod(ivory,.064,[-.179,0,0],[.179,0,0]);
            rod(red,.071,[-.038,0,0],[.038,0,0]);
            both(s=>rod(gold,.066,[s*.102,0,0],[s*.118,0,0]));
          },(g,t,c)=>{
            g.rotation.z=.22+.98*(c?.fire??0);
            g.position.z=.532+.29*(c?.load??0)+.59*(c?.fire??0);
            g.position.y=-.157-.17*(c?.load??0)+.13*(c?.fire??0);
          });
          tuft([fire,gold,lemon,fire],[[0,-.064,.203,.124,.055],[0,-.046,.552,.194,.046],[0,-.067,.851,.063,.038],[0,-.141,.899,0]],14);
          for(let i=-1;i<=1;i++)pen([silver,white],[i*.037,.153,0],[i*.075,.275,-.093],[i*.126,.338,-.239],.063);
          if(adult){
            ball([wine,red],0,.214,0,.286,.128,.272);
            ball(wine,0,.179,.206,.244,.028,.234);
            box(white,0,.274,.241,.161,.144,.037,0,-.347);
            box(ink,0,.274,.266,.109,.021,.022);
          }
        });
        break;
      }
      case 20:{
        const wash=[teal,jade,frost,white,ink];
        ball([ink,teal,jade],0,.677,0,.263,.351,.311,0,.312);
        claws(.42,.083,.141,brass);
        wings(.743,.02,.702,.094,.431,[teal,frost,ink],{flap:.252});
        ruff(.954,.169,.265,.376,[ink,white,ivory,teal],4);
        tail(()=>{
          joint(0,0,0,()=>{
            for(let i=0;i<2+stage;i++){
              const k=i*.127;
              tuft(i%2?[ink,teal,white,ink]:wash,[[0,0,0,.082],[.26,-.23-k*.43,-.226,.088,.042],
                [.634,-.124-k,-.367,.083,.039],[.876+k*.667,.255-k,-.277,.076,.042],
                [.862+k*.843,.742-k,-.333,.048,.029],[.54+k,.97-k*.839,-.44,0]]);
            }
            for(let j=0;j<=stage;j++)ball(j%2?teal:ink,.513+j*.111,1.023-j*.101,-.44,.025,.054,.036,.56);
          },(g,t,{load=0,fire=0,follow=0}={})=>{
            g.rotation.z=.083*Math.sin(t*3)-.42*load+.84*fire-.19*follow;
            g.rotation.y=.29*load-.79*fire;
          });
          if(adult)both(s=>tuft(wash,[[0,0,0,.067],[-.356,-.212+s*.072,-.231,.084,.037],
            [-.775,-.238+s*.12,-.359,.077,.038],[-1.028,.102+s*.166,-.523,.039],[-.837,.352+s*.16,-.65,0]]));
        },0,.537,-.126,.104);
        skull(1.138,.186,.234,.241,.247,[teal,ink],lemon,red,()=>{
          bill(.216,gold,.174,.064,.084);
          for(let i=-1;i<=1;i++)pen([fire,gold,lemon],[i*.061,.145,.047],[i*.093,.216,-.136],
            [i*.154,.039,-.454],.081);
          if(mid)both(s=>tuft([ink,teal,jade],[[s*.084,.189,0,.023],[s*.19,.421,-.16,.021],
            [s*.287,.491,-.396,.033],[s*.282,.411,-.549,0]]));
        });
        if(adult){
          hinge(-.37,.724,.289,()=>{
            rod(brass,.036,[-.246,.257,.239],[-.531,1.198,.34]);
            pen([gold,white,ink],[-.524,1.184,.343],[-.564,1.314,.354],[-.542,1.532,.339],.071);
            ring(red,-.236,.217,.247,.059,.053,.015);
            rod(gold,.049,[-.516,1.15,.34],[-.532,1.208,.346]);
          },(g,t,{load=0,fire=0,hit=0}={})=>{
            g.rotation.z=.087*Math.cos(t*2)+.69*load-1.31*fire+.31*hit;
            g.rotation.x=.57*fire;
          });
        }
        break;
      }
    }
  }
};
