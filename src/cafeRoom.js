'use strict';
// A practice counter. Its tickets use the actual campus menu but never debit
// the player's card or change party health.
const CafeRoom=(()=>{
 const gold=0xfbbe4d,steel=0x909caa,dark=0x253241,oak=0xd79756,walnut=0x83462d;
 const plate=0xfffaf0,rice=0xffedba,berry=0x743677,leaf=0x5c9952,chili=0xe4562e;
 const range=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
 const smooth=t=>t*t*(3-2*t);
 function create({T,root,kit,site,seed=1}){
  const menu=typeof module==='object'&&module.exports?require('./canteen.js'):Canteen;
  const hall=Math.max(0,menu.halls.findIndex(h=>h.label===site));
  const counter=menu.halls[hall],dishes=menu.dishes.filter(d=>d.hall===hall);
  const [paint,trim]=[[0x1e706b,0x4cb59b],[0x98463b,0xdd7554],[0x55356c,0xa26eac],
   [0x365e43,0x9eb963],[0x314965,0x6ca2be],[0x6b436b,0xcd86a5],[0x205774,0x4db8c3]][hall];
  let state=seed;
  const rand=n=>Math.floor(n*(state=state*16807%2147483647)/2147483647);
  rand(1);
  while(dishes.length>3)dishes.splice(rand(dishes.length),1);
  const x=i=>(i-1)*3.207,rail=i=>x(i)*.85;
  const {cyl,ball,label,barrier}=kit;
  kit.view({target:[0,1.765,-.26],distance:16.71,width:15.85,elevation:27});
  const lit=color=>new T.MeshBasicMaterial({color});
  const yellow=lit(0xffcf57),mint=lit(0x66ffd3),off=lit(0x415051);
  const hidden=new T.MeshBasicMaterial({visible:false});
  function group(parent,name,u,v,w){
   const g=new T.Group();g.name=name;g.position.set(u,v,w);parent.add(g);return g
  }
  // Batch the serving counter and each movable meal by primitive.
  const shapes=[new T.BoxGeometry(),new T.SphereGeometry(1,16,10),new T.CylinderGeometry(1,.84,1,24)];
  if(hall>=3)shapes.push(new T.TorusGeometry(1,.118,6,24).rotateX(Math.PI/2));
  const material=new T.MeshPhongMaterial({shininess:26}),basis=new T.Object3D(),tint=new T.Color();
  function batch(parent,build){
   const parts=shapes.map(()=>[]);
   function primitive(type){
    return (u,v,w,a,b,c,color,angle=0,tilt=0)=>{
     basis.position.set(u,v,w);basis.scale.set(a,b,c);basis.rotation.set(0,angle,tilt,'YXZ');basis.updateMatrix();
     parts[type].push([basis.matrix.clone(),color])
    }
   }
   build(...parts.map((_,i)=>primitive(i)));
   parts.forEach((data,i)=>{
    if(!data.length)return;
    const mesh=new T.InstancedMesh(shapes[i],material,data.length);
    data.forEach(([matrix,color],j)=>{mesh.setMatrixAt(j,matrix);mesh.setColorAt(j,tint.setHex(color))});
    parent.add(mesh)
   })
  }
  // These garnishes use fixed positions. Building a sample and each of its
  // two portions must neither advance the order RNG nor change the serving.
  function speciality(id,box,oval,bowl,loop){
   const bone=0xffe4ae,soy=0x863619,beef=0x974424,pork=0xedaa88,herb=0x409137;
   const scatter=(n,r,fn)=>{
    for(let j=0;j<n;j++){
     const a=j*2.4,d=r*Math.sqrt((j+.5)/n);
     fn(d*Math.cos(a),d*Math.sin(a),a,j)
    }
   };
   function pot(fill,body=plate,rim=trim){
    bowl(0,.376,0,.706,.412,.706,body);
    bowl(0,.524,0,.715,.062,.715,rim);
    bowl(0,.579,0,.726,.051,.726,body);
    bowl(0,.605,0,.674,.026,.674,fill)
   }
   function noodles(n,color,wide=false){
    for(let j=0;j<n;j++){
     const a=j*2.4,r=.283+.038*(j%4);
     loop(.186*Math.cos(a),.63+j*.003,.181*Math.sin(a),r,wide?.133:.214,
      wide?.296:.17,j%3?color:rice,-a+.48)
    }
   }
   function scallion(y,r=.53){
    scatter(12,r,(u,w,a,j)=>box(u,y,w,.08,.041,.052,j%3?herb:0xa7cd53,a))
   }
   if(id===12){ // 宜宾燃面 · 拌红油的面条，碎花生与芽菜分列两边
    pot(0xc15420,plate,0xad3723);noodles(12,0xf59c32);
    scatter(14,.227,(u,w,a,j)=>{
     oval(u-.272,.685,w,.062,.043,.044,j%2?bone:0xd7914b,a);
     box(u+.257,.69,w,.084,.071,.067,j%2?0x60311e:0x896125,a)
    });
    scallion(.726,.315)
   }else if(id===13){ // 李庄白肉 · 薄片、肥边和蒜泥蘸碟
    for(let j=0;j<12;j++){
     const a=j*Math.PI/6,u=Math.cos(a),w=Math.sin(a);
     box(.461*u,.25,.461*w,.429,.092,.18,pork,-a);
     box(.566*u,.304,.566*w,.174,.037,.18,0xffedce,-a);
     box(.654*u,.304,.654*w,.025,.042,.18,0xd78e67,-a)
    }
    bowl(0,.264,0,.248,.18,.248,plate);bowl(0,.355,0,.217,.02,.217,soy);
    scatter(9,.134,(u,w,a,j)=>oval(u,.379,w,.046,.024,.033,j%3?bone:chili,a))
   }else if(id===14){ // 石锅拌饭 · 六色蔬菜围着溏心蛋
    pot(rice,0x302e33,0x575157);
    const veg=[herb,0xd5461c,0x5e341e,0xf0d797,0xf4812b,0x7bae30];
    veg.forEach((color,i)=>{
     const a=i*Math.PI/3;
     for(let j=-2;j<=2;j++){
      const u=.432*Math.cos(a)-j*.076*Math.sin(a),w=.432*Math.sin(a)+j*.076*Math.cos(a);
      oval(u,.666,w,.196,.056,.053,color,-a+j*.066)
     }
    });
    oval(0,.727,0,.322,.07,.292,plate);oval(.018,.802,0,.151,.109,.151,0xffa41a)
   }else if(id===15){ // 锅包肉 · 炸衣、琥珀糖汁与细丝
    scatter(9,.456,(u,w,a,j)=>{
     const y=.413-.026*j;
     oval(u,y,w,.242,.097,.173,0xc9651e,a,.161);
     oval(u,y+.048,w,.222,.074,.152,j%2?0xed8d26:0xf4ae35,a,.161)
    });
    for(let j=0;j<8;j++)box(.143*Math.cos(j),.51+.006*j,.14*Math.sin(j),.427,.031,.039,[herb,chili,bone][j%3],j*.73)
   }else if(id===16){ // 蜜枣翅根 · 带骨翅根和枣
    for(let j=0;j<5;j++){
     const a=j*Math.PI*.4,u=Math.cos(a),w=Math.sin(a);
     oval(.486*u,.347,.486*w,.209,.06,.062,bone,-a,.14);
     oval(.281*u,.321,.281*w,.236,.157,.17,0xb94616,-a,-.149);
     oval(.224*u,.445,.224*w,.124,.038,.094,0xe88631,-a);
     oval(.492*Math.cos(a+.628),.274,.492*Math.sin(a+.628),.125,.102,.078,0x8d2023,a)
    }
    oval(0,.422,0,.137,.109,.091,0x731d21,.9)
   }else if(id===17){ // 阿布拉烤羊排 · 肋排、焦痕和洋葱圈
    for(let j=-1;j<=1;j++){
     const w=j*.301;
     oval(-.357,.302,w,.277,.064,.061,bone,-.18,-.2);
     oval(.147,.341,w,.398,.159,.16,j?beef:0xb35925,-.18);
     for(let k=-2;k<=2;k++)box(.148+k*.116,.493-.011*k*k,w+.02*k,.032,.023,.188,0x6f2e16,.27)
    }
    for(let j=0;j<3;j++)loop(-.32+j*.13,.383+.027*j,.24-j*.215,.186,.19,.137,0xd28db1,j*.8)
   }else if(id===18){ // 肠粉 · 酱油底，三排卷粉和虾仁
    oval(0,.183,0,.674,.034,.628,soy);
    for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
     const u=k*.36,w=j*.312;
     box(u,.282,w,.335,.164,.233,0xf9e6c2);
     oval(u,.339,w,.181,.105,.146,plate);
     oval(u-.054,.443,w,.088,.028,.049,j===k?0xe88356:leaf,-.33)
    }
   }else if(id===19){ // 滑县羊肉汤 · 乳白汤、羊肉卷和香菜
    pot(0xffe7c1,plate,0x315881);
    scatter(9,.477,(u,w,a,j)=>{
     oval(u,.634,w,.159,.045,.092,0xb97c5b,a);
     loop(u,.661,w,.12,.166,.064,j%2?0xd8a681:bone,a)
    });
    for(let i=0;i<6;i++)oval(.079*Math.cos(i),.698,.112*Math.sin(i),.169,.03,.072,herb,i)
   }else if(id===20){ // 河南烩面 · 宽带面，海带、羊肉与鹌鹑蛋
    pot(0xe3bd85,0xe3eeea,0x5d967a);noodles(7,plate,true);
    for(let j=-1;j<=1;j++){
     box(-.276,.695,.18*j,.217,.124,.137,beef,j*.45);
     box(.218,.676,.223*j,.429,.034,.069,0x2a6039,j*.462)
    }
    oval(.267,.723,.174,.158,.121,.125,plate,.63)
   }else if(id===21){ // 臊子面 · 红汤上铺肉臊、豆腐丁、木耳与蒜苗
    pot(0xad2c10,plate,0x2f7582);noodles(7,0xf0b76b);
    scatter(26,.527,(u,w,a,j)=>box(u,.678,w,.108,.095,.1,[beef,0x502828,0xff8123,bone,herb][j%5],a));
    scallion(.737,.212)
   }else if(id===22){ // 麻辣香锅 · 双耳锅、藕片与朝天椒
    pot(0x9d2b16,0x393439,0x77403a);
    for(const s of [-1,1])loop(s*.7,.518,0,.112,.43,.18,dark);
    scatter(21,.501,(u,w,a,j)=>oval(u,.681,w,.169,.088,.088,[beef,herb,0xf4ac3f,0xb51e13][j%4],a));
    for(const s of [-1,1]){
     bowl(s*.345,.761,.152,.189,.046,.189,bone);
     for(let j=0;j<6;j++)oval(s*.345+.113*Math.cos(j*1.047),.786,.152+.113*Math.sin(j*1.047),.027,.009,.033,soy)
    }
    for(let j=-1;j<=1;j++)oval(j*.111,.799,-.119,.074,.063,.203,0xe52b15,j*.55)
   }else if(id===23){ // 牛肉拉面 · 清汤细面、萝卜片、牛肉与辣油
    pot(0xd28836,plate,0x266cab);noodles(12,0xffdb91);
    for(let j=-1;j<=1;j++){
     oval(-.282,.669+j*.012,.208*j,.196,.045,.139,beef,.34);
     bowl(.34,.665+j*.012,.202*j,.141,.043,.141,plate)
    }
    oval(0,.682,-.249,.165,.03,.209,0xc7360f);scallion(.713,.297)
   }
  }
  function meal(parent,id){
   batch(parent,(box,oval,bowl,loop)=>{
    bowl(0,.055,0,.82,.11,.82,plate);
    bowl(0,.124,0,.791,.037,.791,id>=12?trim:0x268783);
    bowl(0,.151,0,.766,.038,.766,plate);
    if(id>=12)return speciality(id,box,oval,bowl,loop);
    if(id===3||id===5){
     // Folded scallion pancake with a crispy edge and a row of sesame seeds.
     const u=id===3?0:-.153;
     for(let j=0;j<4;j++){
      const z=.096+j*.041;
      box(u,.229+j*.059,z,1.09,.068,.653-j*.047,j===1?leaf:j%2?0xf7b844:0xcb692f,.32)
     }
     for(let j=0;j<13;j++)oval(u+.36*Math.cos(j*2.4),.447,.22+.14*Math.sin(j*1.94),.037,.017,.021,j%3?rice:leaf)
    }
    if(id===4||id===5){
     const u=id===4?0:.368,w=id===4?0:-.32,r=id===4?.414:.275;
     bowl(u,.506,w,r,.677,r,plate);bowl(u,.614,w,r+.007,.249,r,trim);
     bowl(u,.841,w,.94*r,.018,.94*r,rice);
     for(let j=0;j<7;j++)oval(u+r*.73*Math.cos(j*.47),.854,w+r*.71*Math.sin(j*.47),.035,.009,.035,plate)
    }else if(id===1){
     for(let j=0;j<6;j++){
      const a=j*2.36,u=.427*Math.cos(a),w=.427*Math.sin(a);
      bowl(u,.308,w,.211,.284,.211,plate);oval(u,.449,w,.219,.044,.219,berry);
      oval(u,.505,w,.089,.087,.089,0x45376a)
     }
     oval(0,.494,0,.234,.078,.136,leaf,.58)
    }else if(id===9){
     // A rice dome, slices of chicken, cucumber and scallion oil.
     oval(-.27,.243,0,.394,.313,.404,plate);
     for(let j=0;j<5;j++){
      const w=(j-2)*.214;
      box(.267,.256,w,.548,.137,.178,0xebbb79,.041);
      box(.267,.341,w,.548,.049,.178,0xffd452,.041);
      box(.184,.374,w,.089,.022,.079,leaf,.34)
     }
     for(let j=0;j<4;j++)bowl(-.293+j*.165,.203,.48,.136,.08,.136,leaf)
    }else if(id===10){
     bowl(0,.364,0,.714,.427,.714,dark);
     oval(0,.561,0,.678,.05,.678,0xc43d16);
     for(let j=0;j<19;j++){
      const a=j*2.406,r=.127*Math.sqrt(j),u=r*Math.cos(a),w=r*Math.sin(a);
      if(j%4===0)oval(u,.636,w,.109,.102,.109,plate);
      else if(j%4===1)box(u,.607,w,.175,.144,.147,gold,a);
      else oval(u,.65,w,.207,.033,.059,j%4===2?leaf:chili,a)
     }
    }else if(id!==3){
     bowl(0,.284,0,.739,.264,.739,hall===2?0x243a48:0xecdebc);
     oval(0,.397,0,.689,.093,.689,[rice,null,0xc55a2c,null,null,null,0x823824,0xc4ce8c,0xffebc5][id]);
     if(id===0){
      for(let j=0;j<27;j++){
       const a=j*2.41,r=.29+.141*Math.cos(j*.73);
       oval(r*Math.cos(a),.476+.012*(j%5),r*Math.sin(a),.308,.027,.043,j%2?rice:0xecbb61,a)
      }
     }
     for(let j=0;j<15;j++){
      const a=j*2.416,r=Math.sqrt(j)*.144,u=r*Math.sin(a),w=r*Math.cos(a);
      if(id===7)oval(u,.469,w,.107,.024,.065,j%4?leaf:plate,a);
      else if(j%3)box(u,.521-.024*r,w,id===0?.368:.232,id===0?.079:.139,.138,
       id===6?0x9c4a31:id===2?j%2?0x973d25:gold:id===8?0xfad595:0xf7ce86,a);
      else oval(u,.533,w,.126,.067,.09,j%2||id===8?leaf:chili,a)
     }
    }
   })
  }
  // The canopy, back kitchen, hot wells, tiled façade and roller rail.
  batch(root,(box,oval,bowl)=>{
   box(0,1.347,-4.81,11.985,2.69,.251,paint);
   for(let i=0;i<21;i++)for(let j=0;j<5;j++)box((i-10)*.554,.272+j*.533,-4.652,.537,.514,.127,j%2?0xddd8c6:0xd2d5ca);
   box(0,1.167,-4.135,11.62,.132,1.075,steel);
   box(0,2.443,-4.262,11.62,.082,.863,oak);
   for(let i=0;i<11;i++){
    const u=(i-5)*.963;
    bowl(u,1.567,-4.057,.351,.652,.351,i%2?plate:trim);
    bowl(u,1.921,-4.057,.362,.072,.362,walnut);
    bowl(u,2.013,-4.057,.092,.12,.092,gold)
   }
   for(const side of [-1,1]){
    box(5.615*side,2.148,-3.607,.279,4.296,.289,walnut);
    box(5.615*side,2.147,-3.405,.05,4.247,.142,oak)
   }
   box(0,3.539,-3.626,11.699,1.43,.388,paint);
   box(0,4.306,-3.55,12.068,.12,1.41,walnut);
   for(let i=-12;i<=12;i++){
    box(i*.479,4.388,-3.57,.481,.081,1.607,i%2?trim:plate);
    box(i*.479,4.234,-2.796,.481,.324,.119,i%2?trim:plate)
   }
   box(0,.743,-1.789,11.968,1.484,2.138,paint);
   box(0,1.516,-1.789,12.057,.119,2.275,plate);
   box(0,.161,-.672,11.936,.108,.11,steel);
   for(let i=0;i<3;i++){
    const a=x(i);
    box(a,.913,-.685,3.085,1.029,.177,walnut);
    box(a,1.648,-1.689,2.93,.165,1.878,steel);
    box(a,1.739,-1.689,2.744,.039,1.752,dark);
    for(const side of [-1,1])box(a+side*1.302,1.845,-1.689,.078,.183,.809,gold)
   }
   box(0,.632,2.248,11.948,1.264,1.591,paint);
   box(0,1.299,2.248,12.136,.089,1.734,steel);
   for(let i=-22;i<=22;i++)box(i*.262,1.387,2.248,.222,.087,1.501,dark);
   for(const s of [-1,1]){
    box(0,1.38,2.248+s*.815,12.168,.106,.131,oak);
    const a=s*5.387;
    // Utensil caddy and a stack of spare bowls.
    if(s<0){
     for(let j=0;j<6;j++)bowl(a,1.709+j*.129,-1.784,.486,.282,.486,plate)
    }else{
     bowl(a,1.901,-1.784,.402,.645,.402,walnut);
     for(let j=0;j<12;j++)box(a+.228*Math.cos(j*2.4),2.21,-1.784+.227*Math.sin(j*2.4),.05,1.08+.06*(j%4),.05,oak)
    }
   }
  });
  barrier(-6.28,6.28,-5.039,-.309);barrier(-6.31,6.31,1.181,3.389);
  label(root,counter.label,-4.576,3.502,-3.386,2.217,.684,'transparent','#fff1b8');
  label(root,'取 餐',4.543,3.502,-3.386,1.832,.651,'transparent','#fff1b8');
  const lights=[],plates=[];
  dishes.forEach(({name,id},i)=>{
   const a=x(i),g=group(root,name+'样品',a,1.763,-1.72);
   meal(g,id);
   label(root,name,a,.947,-.571,2.986,.947,'#3b2521','#fff2ce');
   lights.push(kit.box(root,a,1.507,-.577,2.873,.085,.092,off));
   const hit=kit.box(root,a,1.409,-1.44,3.065,2.093,1.885,hidden);
   kit.pick(hit,'dish'+i);
   plates.push(range(2,()=>{
    const p=group(root,'装盘 '+name,0,0,0);p.scale.setScalar(.536);meal(p,id);return p
   }))
  });
  const tray=group(root,'取餐盘',0,1.438,2.248);
  batch(tray,(box,oval,bowl)=>{
   box(0,.077,0,3.277,.152,1.42,walnut);
   box(0,.156,0,3.142,.046,1.353,oak);
   for(const s of [-1,1])box(1.558*s,.214,0,.129,.102,1.406,walnut);
   for(let j=-1;j<=1;j++)bowl(j*.971,.19,0,.469,.026,.469,walnut)
  });
  const bell=group(root,'出餐铃',4.94,1.398,3.514);
  kit.box(root,4.94,1.329,3.515,1.447,.137,1.133,walnut);
  kit.box(root,4.94,.644,3.326,.445,1.288,.61,paint);
  barrier(4.048,5.848,3.255,4.338);
  cyl(bell,0,.117,0,.403,.491,.213,dark);
  const dome=ball(bell,0,.216,0,.402,gold);dome.scale.y=.308;
  cyl(bell,0,.544,0,.043,.043,.291,steel);
  const button=cyl(bell,0,.694,0,.148,.148,.093,yellow);
  label(bell,'出餐',0,.047,.724,1.244,.587,'#253241','#ffed9a').rotation.x=-.48;
  kit.pick(kit.box(root,4.94,1.769,3.581,1.609,1.407,1.636,hidden),'bell');
  // First order uses two wells, then a double portion, then every well.
  const a=rand(3),b=(a+1+rand(2))%3,c=rand(3);
  const orders=[[a,b],[c,c,(c+1+rand(2))%3],[0,1,2]];
  const optimum=orders.reduce((sum,q)=>sum+Math.max(...q),0);
  const slips=orders.map((order,i)=>{
   const items=dishes.map(({name},j)=>{
    const n=order.filter(k=>k===j).length;
    return n?name+(n===2?'×2':''):''
   }).filter(Boolean);
   return label(root,'0'+(i+1)+'  '+items.join('  '),0,3.49,-3.392,6.959,.961,'#213332','#ffe69c')
  });
  let count=0,index=0,items=[],missing=[],t=0,delivery=0,errors=0,steps=0;
  function next(){missing=orders[count]?.slice()||[]}
  next();
  tray.position.x=rail(index);
  function update(dt,input={}){
   let flash='';
   if(dt&&count<orders.length){
    t+=dt;
    if(delivery){
     delivery=Math.max(0,delivery-dt);
     if(!delivery){
      count++;index=0;items=[];next();tray.position.x=rail(0)
     }
    }else{
     const tap=input.hit?.startsWith('dish')?+input.hit.slice(4):-1;
     const shift=input.tapX||0;
     const choice=dishes[tap]?tap:Math.max(0,Math.min(2,index+shift));
     if(choice!==index){
      steps+=Math.abs(choice-index);
      index=choice
     }
     if(input.alt||input.hit==='bell'){
      if(!missing.length){
       delivery=.86;flash='第 '+(count+1)+' 单出餐'
      }else flash='还差 '+dishes[missing[0]].name
     }else if((input.action||dishes[tap])&&missing.length){
      const j=missing.indexOf(index);
      if(j===-1){errors++;flash='这份用不上，看看还缺什么'}
      else{
       missing.splice(j,1);
       const nth=items.filter(q=>q.i===index).length;
       items.push({i:index,plate:plates[index][nth],time:t});
       flash=missing.length?dishes[index].name+' 已装盘':'配齐了，按铃出餐'
      }
     }
    }
    if(!delivery)tray.position.x+=(rail(index)-tray.position.x)*(1-Math.exp(-13*dt));
   }
   const done=count===orders.length,ready=!done&&!delivery&&!missing.length;
   const f=delivery?1-delivery/.86:0;
   // The finished tray exits along the rail. Slide a clean one in from
   // the opposite end, without reparenting or allocating any new dishes.
   if(delivery)tray.position.x=f<.68?rail(index)+(8.3-rail(index))*smooth(f/.68):-8.3+(8.3+rail(0))*smooth((f-.68)/.32);
   button.position.y=.699-(delivery?.116*Math.sin(Math.min(1,f*4)*Math.PI):0);
   button.material=ready?mint:yellow;
   slips.forEach((s,i)=>s.visible=i===count);
   lights.forEach((l,i)=>l.material=i===index?yellow:missing.includes(i)?mint:off);
   for(const pair of plates)for(const p of pair)p.visible=false;
   if(f<.68)items.forEach(({i,plate,time},j)=>{
    const s=Math.min(1,(t-time)/.357),u=smooth(s);
    plate.visible=true;
    plate.position.set(x(i)*(1-u)+(tray.position.x+.971*(j-1))*u,
     1.775-.133*u+.976*Math.sin(Math.PI*s),-1.721+3.969*u);
    plate.rotation.z=.161*Math.sin(Math.PI*s)
   });
   const needed=missing.map(i=>dishes[i].name).join('、');
   return {count,total:3,metric:steps+' 格',ready,flash,finish:done?'win':'',
    hint:done?'三单送达':delivery?'正在出餐':ready?'已配齐 · 按右侧的铃出餐':'还差 '+needed,
    detail:done?'档口收工':delivery?'托盘已送出':dishes[index].name+' · '+(ready?'按 F 或点出餐铃':'点菜装盘，同一份可以点两次'),
    score:Math.max(160,1200-46*errors-17*Math.max(0,steps-optimum)),
    summary:counter.label+' · 三单送达 · 错配 '+errors+' 次 · 托盘走过 '+steps+' 格'}
  }
  return {update}
 }
 return {title:'档口配餐',site:'食堂',objective:'看取餐单，装好三盘饭菜并出餐',
  help:'点档口装盘，也可以左右选菜、按空格装盘。注意有的菜要两份。配齐后点右边的出餐铃。托盘少走回头路，得分更高。',
  primary:'装盘',alternate:'出餐',unit:'单',start:'开餐',keys:'A D 选菜　空格 装盘　F 出餐',create}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=CafeRoom;
