'use strict';
// 四时守灵. +Z is forward. Articulated parts use shared, indexed geometry.
// Instances own their transforms, not their geometry or materials.
const Guardians=(()=>{
 const list=[
  {name:'莲心玉螭',dept:12,role:1,ult:'莲华回春',color:'#119f85'},
  {name:'九霄霆隼',dept:0,role:0,ult:'霆击长空',color:'#7953cd'},
  {name:'鎏金杏鹿',dept:14,role:2,ult:'金叶回旋',color:'#b66a14'},
  {name:'凌霜雪狼',dept:10,role:0,ult:'冰河长啸',color:'#297aba'},
  {name:'四时镇门狮',dept:11,role:1,ult:'四时归一',color:'#67369d'}
 ];
 const {PI,sin,cos,max,min}=Math,tau=2*PI,both=f=>{f(-1);f(1)};
 const ink=0x231535,cream=0xffecc3,ivory=0xfffaf0,gold=0xffb52e,sun=0xffeb78,
  brass=0xba5713,bronze=0x82301d,azure=0x3485ff,jade=0x00a992,ice=0xa9ffff,
  ruby=0xe03048,rose=0xff70a7,navy=0x273563,violet=0x7041cb;
 const gilded=[brass,gold,sun,cream];
 const shine=[0x74ffe0,0xd1aaff,0xffdc54,0x78e6ff,0xffb1ec];
 const pools=new WeakMap();
 function materials(T){
  const body=new T.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.02});
  body.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    float facing=abs(dot(normal,geometryViewDir));
    float sunSide=smoothstep(-.11,.1,dot(normal,normalize(vec3(-.4,.78,.45))));
    outgoingLight*=mix(vec3(.72,.71,.91),vec3(1.08,1.04,1.02),sunSide);
    outgoingLight+= (.05+.27*diffuseColor.rgb)*(1.-smoothstep(.19,.54,facing));
    outgoingLight=mix(vec3(.018,.008,.036)+.071*diffuseColor.rgb,outgoingLight,smoothstep(.03,.20,facing));
    #include <opaque_fragment>
   `)
  };
  const edge=new T.MeshBasicMaterial({color:0x2a173b,side:T.BackSide});
  edge.onBeforeCompile=shader=>{
   shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normal*.0045;')
  };
  return {body,edge,light:new T.MeshBasicMaterial({vertexColors:true}),entries:new Map()}
 }
 function build(T,index,shrine,mats,token,rank){
  const young=rank===0,adult=rank===2;
  const V=T.Vector3,root=new T.Group(),poses=[];
  let part,buf;
  // A mesh per moving part, including small ornaments and facial markings.
  function joint(x,y,z,draw,motion,glow=false){
   const parent=part,save=buf;
   part=new T.Group();part.position.set(x,y,z);(parent||root).add(part);
   if(motion){part.name='joint-'+poses.length;poses.push(motion)}
   buf={p:[],c:[],i:[]};
   draw();
   if(buf.i.length){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(buf.p,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(buf.c,3));
    geo.setIndex(buf.i);geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,glow?mats.light:mats.body);
    mesh.castShadow=mesh.receiveShadow=!glow;part.add(mesh)
   }
   part=parent;buf=save
  }
  const palette=colors=>(Array.isArray(colors)?colors:[colors]).map(c=>new T.Color(c));
  function vertex(p,pal,t,f=1){
   const u=min(1,max(0,t))*(pal.length-1),l=pal[Math.floor(u)],r=pal[Math.ceil(u)],a=u%1;
   buf.p.push(p.x,p.y,p.z);buf.c.push(f*(l.r+(r.r-l.r)*a),f*(l.g+(r.g-l.g)*a),f*(l.b+(r.b-l.b)*a))
  }
  function join(a,n,k,last){
   for(let j=0;j<n;j++){
    const l=(j+1)%n;
    if(k)buf.i.push(a-n+j,a-n+l,a+j,a+j,a-n+l,a+l);
    if(j>0&&j<n-1&&(!k||k===last))buf.i.push(a,a+j+(!k?1:0),a+j+(k?1:0))
   }
  }
  function orb(c,x,y,z,w,h=w,d=w,rz=0,rx=0,ry=0){
   const r=new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),pal=palette(c);
   const n=w>.14?16:w>.055?12:8,m=n/2,p=new V();
   for(let k=0;k<=m;k++){
    const a=buf.p.length/3,u=k/m,theta=PI*(u-.5);
    for(let j=0;j<n;j++){
     const f=tau*j/n;
     p.set(w*cos(theta)*sin(f),h*sin(theta),d*cos(theta)*cos(f)).applyQuaternion(r);
     p.x+=x;p.y+=y;p.z+=z;vertex(p,pal,u,.86+.15*u)
    }
    join(a,n,k,m)
   }
  }
  // Transport the local cross section along a spine. Each point has XYZ,
  // width and optional thickness. Flat fins and cloth have a preferred normal.
  function sweep(c,pts,n=8,steps=2,axis=[0,0,1]){
   const pal=palette(c),path=new T.CatmullRomCurve3(pts.map(p=>new V(...p)));
   let b=new V(...axis);const m=(pts.length-1)*steps,p=new V(),a=new V();
   for(let k=0;k<=m;k++){
    const t=k/m,u=k/steps,i=min(pts.length-2,Math.floor(u)),f=u-i,l=pts[i],r=pts[i+1];
    const w=max(.00025,l[3]*(1-f)+r[3]*f),d=max(.00025,(l[4]??l[3])*(1-f)+(r[4]??r[3])*f);
    const pos=path.getPoint(t),tangent=path.getTangent(t);
    if(Math.abs(tangent.dot(b))>.999)b.set(0,1,0);
    if(Math.abs(tangent.dot(b))>.999)b.set(1,0,0);
    a.crossVectors(b,tangent).normalize();b.crossVectors(tangent,a).normalize();
    const offset=buf.p.length/3;
    for(let j=0;j<n;j++){
     const theta=j*tau/n;
     p.copy(pos).addScaledVector(a,w*cos(theta)).addScaledVector(b,d*sin(theta));
     vertex(p,pal,t,.91+.1*sin(theta))
    }
    join(offset,n,k,m)
   }
  }
  function line(c,r,...points){sweep(c,points.map(p=>[...p,r]),6,points.length===2?1:3)}
  function ring(c,x,y,z,w,h,r,flat=false,n=30){
   const path=Array.from({length:n+1},(_,i)=>{
    const t=tau*i/n;
    return [x+w*cos(t),y+(flat?0:h*sin(t)),z+(flat?h*sin(t):0),r]
   });
   sweep(c,path,6,1,flat?[0,1,0]:[0,0,1])
  }
  function crystal(c,x,y,z,w,h,d=w,lean=0,back=0,n=5){
   sweep(c,[[x-lean*.55,y-h,z-back*.55,0],[x,y,z,w,d],[x+lean,y+h,z+back,0]],n,1)
  }
  function twinkle(c,x,y,z,r){
   crystal(c,x,y,z,r*.22,r,.1*r);
   sweep(c,[[x-.72*r,y,z,0],[x,y,z,.16*r,.12*r],[x+.72*r,y,z,0]],4,1)
  }
  function gem(c,x,y,z,r){
   crystal(gilded,x,y,z,r*.88,r*1.27,r*.42);
   crystal(c,x,y,z+r*.25,r*.67,r,r*.44);
   orb(ivory,x-r*.16,y+r*.18,z+r*.61,r*.13)
  }
  function tassel(x,y,z,c,length){
   line(gold,.008,[x,y,z],[x,y-.28*length,z]);
   orb(gilded,x,y-.28*length,z,.022);
   sweep(c,[[x,y-.29*length,z,.014],[x,y-.7*length,z,.027],[x+.018,y-length,z,.03]],8)
  }
  function eyes(x,y,z,r,iris,angle=.12){
   joint(0,y,z,()=>both(a=>{
    const s=x*a;
    orb(ink,s,0,0,r*1.14,r*1.12,.57*r,a*angle);
    orb([iris,ink],s,-.12*r,.21*r,.94*r,.93*r,.56*r,a*angle);
    orb(iris,s,-.42*r,.45*r,.75*r,.55*r,.32*r,a*angle);
    orb(ink,s,.11*r,.6*r,.54*r,.67*r,.24*r);
    orb(ivory,s-.33*r,.36*r,.79*r,.23*r);
    orb(ivory,s+.25*r,-.29*r,.8*r,.1*r)
   }),(g,t)=>{g.scale.y=1-.964*Math.pow(max(0,cos(1.73*t+index+.5)),210)})
  }
  function head(y,z,paint,tilt=.06){
   joint(0,y,z,paint,(g,t,c)=>{
    // The wolf raises its muzzle to howl. The hind throws its antlers
    // forward, while the lion lowers its head to strike the ground.
    const lift=index===3?.68:index===2?-.22:index===4?-.1:.21;
    g.scale.setScalar(young?1.19:adult?1:1.075);
    g.rotation.set(.038*cos(t*2.8)+.2*c.load-lift*c.fire+.08*c.follow,
     .095*sin(1.72*t)+.16*c.load+(index===2?.38*c.fire-.47*c.follow:0),tilt*sin(2.3*t))
   })
  }
  function tail(x,y,z,paint,sway=.28,phase=0){
   joint(x,y,z,paint,(g,t,c)=>{
    g.rotation.set(.065*cos(2.7*t+phase)+.23*c.fire,sway*sin(2.34*t+phase)+.28*c.load-.25*c.follow,.036*sin(t+phase))
   })
  }
  function suspend(x,y,z,draw,phase=0){
   joint(x,y,z,draw,(g,t,c)=>{
    g.rotation.x=.16*sin(2.6*t+phase)+.44*c.fire;
    g.rotation.z=.13*cos(3*t+phase)+.26*c.load
   })
  }
  function wing(x,y,z,draw,amp){
   both(a=>joint(a*x,y,z,()=>draw(a),(g,t,c)=>{
    g.scale.setScalar(young?.64:adult?1:.83);
    g.rotation.set(.06*cos(3*t),a*(.10*cos(4*t)+.4*c.follow),a*(amp*sin(t*3.65)+.34*c.load-.31*c.fire))
   }))
  }
  function lily(x,y,z,r){
   const petal=[0xe55685,0xffbcca,ivory,0xff73aa];
   orb(gilded,x,y+r*.24,z,r*.3,r*.32,r*.3);
   for(let j=0;j<2;j++){
    for(let i=0;i<7;i++){
     const a=tau*(i+j*.5)/7,dx=cos(a)*r,dz=sin(a)*r;
     const tip=j?.62:1,top=j?.98:.49;
     sweep(petal,[[x,y,z,.12*r],[x+dx*tip*.73,y+top*r*.3,z+dz*tip*.73,r*(j?.28:.34),r*.15],
      [x+dx*tip,y+top*r,z+dz*tip,0]],8,3,[0,1,0])
    }
   }
  }
  // Fan leaves have a V-shaped cleft, ribbed surface and fluted edge.
  function leaf(x,y,z,r,angle,tilt=0){
   const pal=palette([0xc85811,0xffbe13,0xffef70]),C=cos(angle),S=sin(angle);
   const point=(a,v,w=0)=>new V(x+v*r*sin(a+angle),y+v*r*cos(a+angle),
    z+r*(w+v*v*(.14*cos(3*a)+.03*cos(20*a)+tilt)));
   for(const sign of [-1,1]){
    for(const face of [-1,1])for(let k=0;k<=2;k++){
     for(let j=0;j<=8;j++){
      const a=sign*(.025+1.02*j/8),v=(.84+.16*sin(j*.52)+.035*(j%2)-.13*Number(!j))*k/2+.0001;
      const n=buf.p.length/3;
      vertex(point(a,v,.011*face),pal,k*.5,.92+.08*(j%2));
      if(j&&k){
       if(face*sign>0)buf.i.push(n-10,n,n-1,n-10,n-9,n);
       else buf.i.push(n-10,n-1,n,n-10,n,n-9)
      }
     }
    }
   }
   line(gold,.009,[x-S*r*.23,y-C*r*.23,z],[x,y,z],[x+S*r*.29,y+C*r*.29,z+r*.025])
  }
  function sparkRing(x,y,z,r,count,c){
   if(!adult)return;
   joint(x,y,z,()=>{
    for(let i=0;i<count;i++){
     const u=tau*i/count;
     twinkle(i%3?c:sun,r*cos(u),.17*sin(3*u),r*sin(u),.031+.012*(i%3))
    }
   },(g,t,k)=>{g.rotation.y=.47*t+.41*k.fire;g.position.y=y+.058*sin(2*t);g.scale.setScalar(1+.21*k.fire)},true)
  }
  function lotusDragon(){
   const river=[0x0b586b,jade,0x62e3c3,0x9dffdb],pale=[0x74dbb6,ivory,ivory];
   // The tail curls back over a lotus. A continuous white belly follows the S-bend.
   const body=[[.66,.49,-.27,.09],[.38,.28,-.31,.14],[-.14,.23,-.29,.186],
    [-.52,.37,-.23,.21],[-.57,.63,-.18,.206],[-.32,.84,-.15,.22],
    [.10,.83,-.065,.265],[.29,.90,.04,.27],[.30,1.13,.17,.278],[.17,1.34,.25,.235]];
   sweep(river,body,16,4);
   const spine=new T.CatmullRomCurve3(body.map(p=>new V(...p)));
   for(let i=1;i<23;i++){
    const t=i/24,j=t*(body.length-1),k=Math.floor(j),w=body[k][3]*(1-j+k)+body[k+1][3]*(j-k);
    const p=spine.getPoint(t),dir=spine.getTangent(t),a=new V().crossVectors(new V(0,0,1),dir).normalize(),
     b=new V().crossVectors(dir,a);
    // Fine bands of overlapping golden scales on either flank.
    for(const side of [-1,1]){
     const arc=[];
     for(let n=-2;n<=2;n++){
      const v=side*(.76+n*.135),vert=p.clone().addScaledVector(a,w*cos(v)).addScaledVector(b,w*sin(v))
        .addScaledVector(dir,(n*n*.049-.18)*w);
      arc.push([...vert.toArray(),w*.043])
     }
     sweep(i%3?[0x239d9d,0x9ce8ac,0x99ffec]:gilded,arc,5,1)
    }
   }
   sweep(pale,[[.51,.427,-.205,.032],[.32,.28,-.19,.066],[-.145,.21,-.122,.082],
    [-.525,.34,-.05,.088],[-.57,.62,-.002,.112],[-.32,.82,.035,.13],
    [.085,.806,.162,.152],[.26,.89,.27,.147],[.296,1.125,.409,.159],[.15,1.37,.429,.093]],12,3);
   for(let i=0;i<7;i++){
    const a=-.88+i*.43;
    crystal([0xc26e1c,gold,sun],-.43-.36*cos(a),.52+.35*sin(a),-.174,.062,.109,.041,-.075*cos(a),-.041)
   }
   both(a=>{
    for(let i=0;i<3;i++){
     const l=.36+.06*i;
     sweep([0x028882,0x2ecbb3,0xaff3d8,gold],
      [[-.52,.48,-.24,.041],[-.63-l*.39,.52+.095*i,-.22+.084*a,.081,.022],
       [-.63-l,.53+.21*i,-.33+.15*a,0]],8,3)
    }
   });
   tail(.57,.395,-.27,()=>{
    orb(gilded,.021,.026,.023,.126,.041,.116,-.59,.32);
    sweep(river,[[0,0,0,.122],[.13,.15,.095,.086],[.205,.45,.165,.03]],10,3);
    for(let i=0;i<4;i++){
     const d=i*.4;
     sweep([0x086a61,0x4fc979,0xdeed62],[[.074,.091,.035,.039],[.23+.054*i,.115+.057*i,.11,.076,.037],[.29+.14*cos(d),.18+.31*sin(d),.14,0]])
    }
    if(adult)lily(.20,.39,.17,.257);
    else orb([jade,rose,ivory],.20,.425,.17,.088,.14,.091)
   },.19);
   // A pair of swimming forelegs cradle a luminous pearl.
   both(a=>{
    sweep(river,[[.26+a*.13,.998,.16,.105],[.26+a*.254,.912,.367,.085],
     [.201+a*.194,.846,.582,.071],[.135+a*.103,.883,.713,.046]],10,3);
    for(let i=-1;i<=1;i++)sweep([0x99ebca,ivory,gold],[[.145+a*.133,.866,.687,.032],
     [.135+a*.114+i*.028,.913,.749,.018],[.135+a*.099+i*.035,.948,.773,0]])
   });
   joint(.132,.981,.701,()=>orb([0xde7b22,sun,ivory],0,0,0,.123),(g,t,c)=>{
    g.position.y=.981+.11*c.load+.18*c.fire;
    g.position.z=.701+.18*c.fire;
    g.scale.setScalar(1+.52*c.load-.28*c.fire)
   });
   sparkRing(.13,.975,.70,.20,5,ice);
   head(1.38,.31,()=>{
    orb(river,0,0,0,.353,.313,.309);
    orb([0x77deb4,ivory],0,-.108,.089,.322,.21,.255);
    both(a=>{
     for(let j=0;j<3;j++){
      const b=.167-j*.104;
      sweep([0x026e6b,jade,0x72f6cc,cream],[[.223*a,b,.019,.088],[.389*a,b+.026,-.056,.084,.06],[a*(.667-j*.027),b+.173-.074*j,-.255,0]],8,4)
     }
     if(!young)sweep(gilded,[[a*.139,.199,-.071,.092],[a*.258,.35,-.161,.063],[a*.28,.48,-.227,.038],[a*.366,.592,-.305,0]],9,3);
     if(adult)sweep(gilded,[[a*.245,.35,-.156,.045],[a*.362,.369,-.180,.038],[a*.434,.457,-.217,0]]);
     sweep([0x185b64,jade,ivory],[[.064*a,.054,.307,.015],[.148*a,.14,.271,.05],[.318*a,.19,.174,.047],[.427*a,.166,.095,0]]);
     if(adult)suspend(a*.34,-.04,.034,()=>tassel(0,0,0,[0xe03c83,0xffbfba],.28),a);
     if(!young)sweep([gold,sun,ivory,gold],[[.143*a,-.123,.432,.017],[.308*a,-.112,.451,.018],
      [.508*a,-.184,.485,.014],[.667*a,-.095,.415,.012],[.651*a,.032,.316,.009],[.595*a,.037,.314,0]],7,5)
    });
    eyes(.168,.018,.267,.076,0xb58022,.14);
    orb(pale,0,-.133,.3,.19,.112,.164);
    both(a=>{
     orb(0x257565,.081*a,-.085,.437,.019,.012,.012,.25*a);
     line(0x226567,.007,[0,-.16,.462],[.083*a,-.175,.443],[.143*a,-.149,.409])
    });
    gem([jade,0x58fbe6,ivory],0,.143,.289,.059);
    lily(0,.227,.029,.19)
   });
   sparkRing(-.15,.48,-.08,.84,9,ice)
  }
  function falcon(){
   const sky=[0x1b1c47,0x343b93,violet,0xbcb1ff],light=[0x514591,0x85a7ff,0xcffff8,ivory];
   // Swept outer primaries, a second layer of coverts, and a hooked arc of thunder.
   wing(.15,1.03,0,a=>{
    sweep(sky,[[0,0,0,.119],[a*.43,.169,-.072,.163,.099],[a*.764,.373,-.134,.158,.10],[a*1.104,.434,-.389,0]],10,3);
    for(let i=0;i<5+rank;i++){
     const x=.60-.029*i,y=.336-.057*i,z=-.139-.043*i;
     const tx=1.32-.096*i-.008*i*i,ty=1.062-.222*i,tz=-.478-.042*i;
     const center=[a*(x*.43+tx*.57),y*.43+ty*.57-.12,z*.52+tz*.48];
     sweep([0x211e53,i%2?0x413680:0x574cc9,0x585fda,0xb599fe,i%2?0xb8e5ff:sun],[[a*x,y,z,.124,.052],[...center,.132,.048],[a*(tx*.8+x*.2),ty*.76+y*.24-.068,tz+.065,.085,.037],[a*tx,ty,tz,0]],9,3);
     sweep([gold,cream,sun],[[center[0],center[1]-.013,center[2]+.052,.012],[a*(tx*.8+x*.2),ty*.76+y*.24-.063,tz+.098,.032,.015],[a*tx,ty,tz,0]],6,2)
    }
    for(let i=0;i<6;i++){
     const y=.272-.072*i,tx=1.04-.075*i-.008*i*i,ty=.55-.156*i;
     sweep(i%2?[navy,violet,0x9ac3ff]:[0x261961,0x8055d9,ivory],[[a*.277,y*.36,-.016,.089,.07],
      [a*(.51-.04*i),y,-.035-.016*i,.11,.056],[a*tx,ty,-.203,0]],8,3)
    }
    sweep([brass,sun,gold,sun],[[0,.09,.07,.044],[.247*a,.186,.062,.056],[.46*a,.396,.011,.066],[.77*a,.417,-.061,.065],[1.041*a,.614,-.199,0]],8,3);
    // The lightning silhouette is angular even at a distance.
    if(!young)sweep([gold,cream,gold,sun],[[a*.27,.012,.085,.019],[a*.731,.266,.04,.046],[a*.60,.043,.04,.044],[a*1.26,.37,-.03,0]],5,1);
    for(let j=0;j<3;j++){
     const x=.49+.17*j,y=.189+.051*j,z=.042-.039*j;
     crystal([0x7161ce,0xbeecff,ivory],x*a,y,z,.028,.074,.026,.048*a,-.018)
    }
    orb(gilded,a*.313,.116,.068,.097,.113,.039);
    gem([0x233582,0x75e6ff],a*.313,.116,.11,.067)
   },.265);
   tail(0,.694,-.214,()=>{
    for(let j=-2;j<=2;j++){
     const x=j*.293;
     sweep(j%2?light:[navy,violet,0x6069e1,0x2d2354,gold],
      [[x*.05,.04,.042,.079],[x*.47,-.138,-.31,.129,.061],[x*.88,-.389,-.68,.104,.061],[x,-.66+.139*Math.abs(j),-1.07+.106*Math.abs(j),0]],9,3);
     sweep([gold,sun,0xcfffff],[[x*.28,-.169,-.18,.016],[x*.57,-.235,-.43,.021],[x,-.66+.139*Math.abs(j),-1.067+.106*Math.abs(j),0]],6)
    }
   });
   orb(sky,0,.918,.088,.295,.428,.29,0,.35);
   both(a=>{
    // Golden feet tuck when the electric wings lift.
    joint(a*.117,.733,.112,()=>{
     sweep(gilded,[[0,0,0,.065],[.069*a,-.21,-.033,.052],[.042*a,-.274,.095,.049]]);
     sweep(sky,[[0,.12,.02,.125],[.032*a,-.039,.019,.109],[.057*a,-.212,-.052,0]]);
     for(let j=-1;j<=1;j++){
      const dx=j*.05;
      sweep([gold,brass,ink,ink],[[.04*a,-.256,.081,.032],[.04*a+dx,-.25,.176,.031],[.04*a+dx*1.3,-.303,.234,.025],[.04*a+dx*1.39,-.355,.218,0]],7,3)
     }
    },(g,t,c)=>g.rotation.x=.13*sin(t*3.65)+.21*c.load-.59*c.fire)
   });
   for(let j=-2;j<=2;j++){
    const f=Math.abs(j);
    sweep([navy,0x649cef,0xaad2ff,ivory],[[j*.065,1.24,.143,.114],[j*.099,.986,.284-.025*f,.117,.081],
     [j*.141,.595+.106*f,.38-.03*f,0]],9,3)
   }
   gem([0x1d2878,0x3eb3ff,ivory],0,.882,.368,.117);
   both(a=>{
    sweep(gilded,[[a*.031,.91,.389,.033],[a*.166,1.016,.369,.044],[a*.29,1.04,.255,.03],[a*.404,1.198,.053,0]])
   });
   head(1.332,.225,()=>{
    orb([ivory,ivory,0x58459a,navy],0,0,0,.314,.306,.299);
    both(a=>{
     for(let i=0;i<3;i++){
      sweep([navy,violet,0x9fbeff],[[a*.199,.027-i*.07,.042,.108],[a*.322,.123-i*.158,-.071,.11,.08],
       [a*(.569-.063*i),.325-i*.261,-.358,0]],8,3)
     }
     sweep([0x11153b,navy,0x5639ac],[[a*.06,.062,.282,.036],[a*.189,.057,.238,.118,.068],[a*.295,.148,.13,.068],[a*.456,.193,.036,0]],8,3);
     sweep(gilded,[[a*.038,.053,.318,.018],[a*.188,.134,.303,.042],[a*.332,.174,.163,.029],[a*.513,.368,-.12,0]],7,3);
     sweep([0x20184a,violet,0x8dc7ff,ice],[[a*.083,.206,.106,.093],[a*.214,.327,-.054,.069],[a*.365,.52,-.396,0]])
    });
    eyes(.146,.034,.273,.066,sun,.38);
    sweep([brass,gold,sun,gold,bronze],[[0,-.079,.256,.097],[0,-.054,.341,.094],[0,-.105,.399,.058],[0,-.222,.384,0]],10,3);
    sweep([navy,0x835ce3,violet,gold],[[0,.095,.267,.02],[0,.276,.135,.112],[0,.439,-.085,.076],[0,.653,-.471,0]],9,3);
    gem([0x4587ef,ice],0,.158,.302,.046)
   },.042);
   if(adult)joint(0,1.27,-.5,()=>{
    ring(0xffc449,0,0,0,.505,.505,.012);
    for(let i=0;i<12;i++){
     const a=tau*i/12;
     twinkle(i%3?0xacbfff:sun,.505*cos(a),.505*sin(a),0,i%3?.046:.09)
    }
   },(g,t,c)=>{g.rotation.z=t*.24;g.scale.setScalar(1+.31*c.fire)},true)
  }
  function hooves(){
   both(a=>both(b=>{
    const reach=b===1?.317:.345;
    joint(.149*a,.794,b*reach,()=>{
     const k=a*b*.58+.46,dx=.047*a,p=b>0?.099*k:-.072*k;
     sweep([0x81321d,0xd47f36,ivory,0xffd396,0x57202b],[
      [0,.01,0,.111],[dx*.57,-.21,b===1?.041:.121,.081],
      [dx,-.429,b===1?-.036:-.095,.044],[dx*1.23,-.649,p,.034],
      [dx*1.28,-.711,p+.022,.052]],10,3);
     orb(gilded,dx*1.19,-.61,p*.94,.056,.03,.058);
     sweep([ink,bronze,gold],[[dx*1.29,-.793,p+.061,.062,.077],
      [dx*1.28,-.75,p+.032,.064,.075],[dx*1.28,-.684,p+.018,.047,.049]],8,1,[1,0,0])
    },(g,t,c)=>{g.rotation.x=.012*sin(t*2.9+a*b)+(b>0?-.62*c.load-.33*c.fire:.24*c.fire)})
   }))
  }
  function deer(){
   const sienna=[0xffe39f,0xffb540,0xcb5611,0x923220],pearls=[0xffcd72,cream,ivory];
   hooves();
   sweep(sienna,[[0,.796,-.604,.018],[0,.839,-.403,.256,.281],[0,.872,-.168,.231,.246],
    [0,.805,.15,.236,.263],[0,.815,.361,.23,.286],[0,.833,.516,.045,.079]],14,4,[0,1,0]);
   orb(pearls,0,.727,-.06,.222,.184,.474,0,.043);
   sweep(sienna,[[0,.794,.289,.227],[0,1.01,.334,.193],[0,1.207,.388,.14],[0,1.353,.493,.135]],13,3);
   sweep(pearls,[[0,.619,.504,.045],[0,.779,.512,.133],[0,1.143,.502,.103],[0,1.317,.583,.089]],11,3);
   both(a=>{
    // Spotted coat and flaring neckline.
    for(let j=0;j<8;j++){
     const z=-.454+j*.099,y=.863+.113*(.55+.4*cos(j*3.3));
     const x=.239-.017*sin(j*PI/7);
     orb(cream,a*x,y,z,.018,.026,.033);
     if(j<5)orb(cream,a*(x+.006),y-.105,z+.059,.022,.014,.018)
    }
    for(let j=0;j<5;j++){
     const f=j/4;
     sweep([0xa63611,0xe68410,gold,cream],[[a*.089,1.265-.336*f,.349,.074],[a*(.12+.064*f),1.219-.359*f,.214,.066,.055],
      [a*(.198+.086*f),1.154-.401*f,.012-.143*f,0]],9,3)
    }
    for(let j=0;j<3;j++){
     const z=-.14-.126*j;
     sweep([bronze,gold,cream],[[a*.18,.763,z+.036,.009],[a*.256,.847,z,.016],[a*.205,1.007,z-.092,.007]],6,4)
    }
    line(gilded,.027,[0,1,.173],[a*.178,.99,.34],[a*.125,.934,.509],[0,.89,.659]);
    for(const j of [0,1])leaf(.119*a,.949,.554-.03*j,.096,a*(2.41-.85*j),.12)
   });
   gem([0x05555d,jade,ice],0,.876,.672,.078);
   if(adult)suspend(0,.785,.678,()=>tassel(0,0,0,[jade,0x117260],.193));
   tail(0,.922,-.438,()=>{
    for(let j=-1;j<=1;j++){
     sweep([0xb94112,gold,ivory],[[j*.034,-.075,0,.073],[.068*j,.066,-.119,.098],[.119*j,.116+.058*Number(!j),-.298,0]])
    }
   });
   head(1.393,.521,()=>{
    orb(sienna,0,0,0,.229,.248,.239);
    orb(pearls,0,-.122,.015,.182,.134,.182);
    sweep(pearls,[[0,0,.052,.164],[0,-.087,.193,.128],[0,-.133,.324,.101,.08],[0,-.14,.369,.068,.062]],10,3,[0,1,0]);
    orb(ink,0,-.111,.363,.076,.047,.045);
    orb(bronze,.006,-.094,.4,.049,.022,.008);
    both(a=>{
     line(bronze,.007,[0,-.162,.366],[a*.055,-.167,.363],[a*.088,-.16,.331]);
     sweep([bronze,gold,ivory],[[a*.101,.064,0,.1],[a*.273,.13,-.033,.102,.057],[a*.463,.185,-.121,0]]);
     sweep([0x6f2628,0xf18158,ivory],[[a*.169,.094,.072,.051,.022],[a*.288,.12,.019,.058,.016],[a*.401,.165,-.073,0]]);
     sweep(cream,[[a*.041,.044,.217,.01],[a*.12,.098,.182,.026],[a*.194,.074,.118,.014],[a*.232,.049,.022,0]]);
     sweep(bronze,[[a*.128,.014,.196,.01],[a*.199,.052,.147,.019],[a*.239,.087,.112,0]]);
     // Forked wood antlers. Each twig carries a gilt ginkgo fan or a chime.
     if(young){
      sweep(gilded,[[a*.121,.128,-.027,.056],[a*.222,.266,-.062,.033],[a*.248,.347,-.114,0]]);
      leaf(.238*a,.298,-.077,.147,.21*a);
      return
     }
     sweep([0x5c2728,0x923315,gold],[[a*.121,.128,-.027,.062],[a*.222,.266,-.062,.043],[a*.248,.423,-.114,.034],
      [a*.388,.546,-.166,.021],[a*.474,.646,-.161,0]],8,3);
     if(!adult){
      leaf(.427*a,.565,-.125,.154,.53*a);leaf(.295*a,.447,-.101,.126,-.29*a);
      return
     }
     sweep([bronze,0xb35611,gold],[[a*.223,.268,-.057,.044],[a*.392,.352,.023,.027],[a*.604,.34,.046,.017],[a*.693,.421,.039,0]],8,3);
     sweep(gilded,[[a*.247,.373,-.078,.027],[a*.128,.514,-.019,.018],[a*.134,.618,.031,0]]);
     sweep([bronze,gold],[[a*.39,.353,.028,.024],[a*.497,.49,.088,.017],[a*.574,.524,.061,0]]);
     for(const [x,y,z,r,v] of [[.131,.595,.033,.125,-.26],[.44,.61,-.136,.135,.53],[.388,.536,-.156,.118,-.29],
        [.534,.493,.103,.17,.316],[.623,.365,.068,.144,1.611],[.715,.426,.052,.124,.694],[.286,.407,-.073,.121,.9],[.208,.531,.032,.117,.44]]){
      leaf(a*x,y,z,r,a*v,.04)
     }
     suspend(.475*a,.352,.021,()=>{
      line(gold,.007,[0,0,0],[0,-.167,0]);
      crystal(gilded,0,-.141,0,.037,.064);
      orb(jade,0,-.223,0,.019)
     },a)
    });
    eyes(.131,.007,.184,.054,0x74bba4,.08);
    gem([jade,ice],0,.116,.203,.056);
    leaf(-.009,.177,.174,.11,-.25,.22)
   },.039);
   sparkRing(0,.197,-.103,.625,8,0xffcc39)
  }
  function paws(c,f,heavy){
   const size=heavy?1.18:1;
   both(a=>both(b=>{
    const reach=b===1?.368:.356;
    joint((heavy?.254:.198)*a,.627,b*reach,()=>{
     const dx=.059*a,p=b>0?.095*a:-.072*a;
     sweep(c,[[0,.029,0,.135*size],[dx*.26,-.118,b===1?.006:.085,.157*size],
      [dx,-.285,b===1?-.034:-.138,.087*size],[dx*1.16,-.428,p-.026,.067*size],
      [dx*1.21,-.553,p+.02,.081*size]],11,3);
     const x=dx*1.2;
     orb(f,x,-.534,p+.06,.117*size,.092,.15*size);
     for(let j=-1;j<=1;j++){
      orb(f,x+j*.077*size,-.56,p+.124*size-.013*j*j,.05*size,.063,.084*size);
      sweep([cream,ivory],[[x+j*.077*size,-.579,p+.166*size-.013*j*j,.031],[x+j*.077*size,-.61,p+.223*size-.013*j*j,0]],5,1)
     }
     if(heavy){
      for(let j=0;j<2;j++)orb(gilded,x,-.37-j*.076,p-.052+j*.024,.111,.043,.107);
      gem([ruby,rose],x,-.42,p+.044,.052)
     }else if(!young){
      sweep([navy,0x2c5cbc,ice,0xfaffff],[[x,-.473,p,.093],[x,-.39,p-.071,.106],[x,-.288,p-.138,.021]]);
      crystal([0x043b9d,0x89f7ff,ivory],x,-.411,p+.038,.038,.102,.031,.01*a,-.047)
     }
    },(g,t,k)=>{g.rotation.x=.008*sin(2.31*t+a*b)+(b>0?-.32:.11)*k.fire})
   }))
  }
  function wolf(){
   const snow=[0x2057b2,0x86cbed,0xddfbff,ivory],white=[0x8bc5ff,0xe2faff,ivory],cold=[0x081645,0x214ba8,0x3dbbf2,ice],
    spine=[0x153787,0x3f91f8,ice,ivory],deep=[0x17205a,0x2b69c4,0x4ecfe6];
   paws(snow,white,false);
   sweep(snow,[[0,.64,-.588,.038],[0,.638,-.349,.29,.29],[0,.65,-.038,.247,.251],
    [0,.636,.336,.324,.349],[0,.628,.515,.217,.241],[0,.617,.599,.041,.081]],15,4,[0,1,0]);
   sweep(cold,[[0,.82,-.536,.026],[0,.888,-.32,.16,.084],[0,.894,.064,.154,.075],[0,.964,.316,.224,.131]],12,3,[0,1,0]);
   // Serrated crystals fit over the shoulder blades like a shifting glacier.
   for(let i=0;i<1+2*rank;i++){
    crystal(spine,0,.925+.046*i,-.38+.15*i,.084,.141+.038*i,.081,0,-.157)
   }
   both(a=>{
    for(let j=0;j<2+rank;j++){
     const z=.363-.108*j;
     sweep(j%2?spine:cold,[[a*.218,.68,z,.09],[a*.316,.773,z-.094,.084,.068],
      [a*(.422-.023*j),.99-.047*j,z-.384,0]],6,2);
     sweep(white,[[a*.202,.68,z,.065],[a*.274,.646,z-.071,.084,.042],[a*.367,.528-.026*j,z-.326,0]],8,3)
    }
    for(let j=0;j<2;j++)sweep(spine,[[a*.209,.655-j*.094,-.241,.073],[a*.297,.728-j*.11,-.392,.062],[a*.319,.775-j*.139,-.621,0]],7)
   });
   // A comet-like centre tail and two smaller lateral streamers.
   for(let i=adult?-1:0;i<=(adult?1:0);i++){
    const side=i!==0,h=side?.54:.879;
    tail(.059*i,.711,-.42,()=>{
     const a=i||.39;
     sweep(side?spine:snow,[[0,0,0,.093],[.115*a,.108,-.213,side?.116:.147],
      [.343*a,h*.56,-.455,side?.133:.196],[.456*a,h*.84,-.466,.095],[.405*a,h,-.346,0]],11,3);
     sweep([navy,azure,ice],[[.136*a,.069,-.226,.032],[.33*a,h*.351,-.408,.07],[.511*a,h*.536,-.445,.043],[.658*a,h*.777,-.37,0]]);
     if(!young)crystal(spine,.413*a,h*.677,-.547,.071,.137,.062,.124*a,-.122);
     if(!young)sweep([0x64daf8,ice,0xcfffff,ivory],[[.292*a,h*.53,-.591,.011],[.395*a,h*.654,-.613,.053,.019],
      [.479*a,h*.724,-.546,.022],[.424*a,h*.805,-.582,0]],5,2)
    },side?.182:.266,i*.73)
   }
   orb(deep,0,.852,.363,.363,.391,.348);
   for(let j=young?-2:-3;j<=(young?2:3);j++){
    const a=j/3;
    sweep(Math.abs(j)%2?spine:white,[[.24*a,.977,.53-.14*a*a,.129],[.309*a,.757+.052*a*a,.612-.163*a*a,.114,.086],
     [.371*a,(young?.54:.357)+.253*a*a,.682-.32*a*a,0]],8,3)
   }
   if(!young)crystal([navy,azure,0x72f1ff],0,.724,.708,.082,.167,.037,0,-.03);
   if(!young)twinkle(ivory,0,.73,.747,.078);
   head(1.126,.464,()=>{
    orb(snow,0,0,0,.304,.288,.322);
    both(a=>{
     sweep([navy,0x4acffc,ice],[[a*.124,.104,-.068,.122,.118],[a*.239,.282,-.091,.124,.092],
      [a*.309,.528,-.171,0]],9,3);
     sweep([0x1f3575,0x616ad7,ice],[[a*.159,.162,.018,.061,.032],[a*.238,.27,.016,.076,.024],[a*.299,.466,-.114,0]],8,3);
     for(let j=0;j<3;j++){
      const y=.091-.105*j;
      sweep(j===0?deep:white,[[a*.182,y,.076,.097],[a*.313,y-.018,.07,.107,.068],[a*(.523-.015*j),y+.117-.099*j,-.132,0]],9,3)
     }
     sweep([navy,0x3574bb,ink],[[a*.036,-.048,.306,.013],[a*.168,.013,.265,.103,.051],
      [a*.284,.116,.183,.044,.038],[a*.412,.193,.043,0]]);
     if(!young)sweep([ice,ivory,azure],[[a*.034,.041,.339,.015],[a*.143,.116,.307,.041],[a*.31,.191,.137,.038],[a*.423,.358,-.113,0]])
    });
    eyes(.148,.01,.278,young?.082:.074,0x20e6ff,young?.13:.35);
    sweep(white,[[0,-.092,.101,.174],[0,-.103,.278,.144],[0,-.117,.441,.096]],11,3,[0,1,0]);
    orb([ink,navy],0,-.087,.452,.081,.058,.056);
    both(a=>line(ink,.008,[0,-.154,.449],[.068*a,-.163,.432],[.127*a,-.129,.36]));
    if(!young)sweep(spine,[[0,.059,.307,.017],[0,.147,.254,.065],[0,.254,.132,.101],[0,.397,-.121,0]],6,2);
    gem([0x253296,azure,ice],0,.144,.304,.068)
   },.031);
   sparkRing(0,.284,-.047,.673,10,ice)
  }
  function curl(x,y,z,r,a){
   const curve=[];
   for(let n=0;n<=11;n++){
    const t=n/11,q=t*2.05*PI-.47,w=r*(1-.84*t);
    curve.push([x+a*w*cos(q),y+w*sin(q),z+.3*r*t,r*(.23-.14*t)])
   }
   sweep([brass,gold,sun,ivory],curve,6,2)
  }
  function lion(){
   const plum=[0x321248,0x5d2caa,0x9656e9,0xd8b3ff],mane=[0x35104f,0x8132a2,0xbe55c4,0xffba7b],
    silk=[0xe5833a,0xffce82,cream,ivory],robes=[0x1d1537,0x3b257e,0x5b2fb5,0x8969ff];
   paws(plum,silk,true);
   orb(plum,0,.676,-.087,.394,.366,.636);
   both(a=>{
    line(gold,.019,[a*.044,.744,-.716],[a*.196,.802,-.598],[a*.352,.794,-.293]);
    for(let j=0;j<4;j++)orb(gilded,a*(.072+j*.062),.714-j*.019,-.701+j*j*.018,.034)
   });
   orb(robes,0,.867,.291,.472,.495,.469);
   // The saddlecloth carries one miniature of the gate on each side.
   if(!young)both(a=>{
    sweep(robes,[[a*.091,.941,-.12,.187],[a*.288,.86,-.16,.218,.102],
     [a*.401,.663,-.172,.219,.054],[a*.47,.418,-.166,.028,.016]],10,3,[1,0,0]);
    for(let j=-1;j<=1;j++){
     const mid=-.158+.09*j,h=.69-.036*Math.abs(j);
     line(sun,.011,[a*.451,.598,mid-.037],[a*.437,h,mid-.037],[a*.433,h+.019,mid],
      [a*.436,h,mid+.037],[a*.451,.598,mid+.037])
    }
    line(gold,.016,[a*.422,.692,-.376],[a*.477,.461,-.201],[a*.476,.448,-.138],[a*.421,.692,.033]);
    suspend(a*.469,.45,-.166,()=>tassel(0,0,0,[ruby,rose],.182),a);
    for(let i=0;i<4;i++){
     const x=.291+.069*i,y=.752+.064*i;
     sweep(i%2?robes:mane,[[a*.18,y,.268,.134],[a*x,y+.113,.079,.133,.096],[a*(x+.122),y+.211,-.067,.093],[a*(x+.164),y+.331,-.306,0]],9,3);
     sweep(gilded,[[a*x,y+.125,.172,.03],[a*(x+.122),y+.211,.028,.045],[a*(x+.171),y+.31,-.226,0]],7,3)
    }
   });
   tail(0,.788,-.476,()=>{
    sweep(robes,[[0,0,0,.082],[-.186,.002,-.22,.067],[-.399,.188,-.316,.059],
     [-.446,.472,-.29,.052],[-.35,.65,-.234,.104]],10,4);
    for(let j=-1;j<=1;j++){
     const x=-.399+.11*j;
     sweep(j?mane:gilded,[[x,.487,-.297,.071],[x+.022,.654,-.242,.111],
      [x+.136,.74,-.185,.074],[x+.124,.92-.083*Math.abs(j),-.112,0]],8,3)
    }
    orb(gilded,-.442,.441,-.296,.091,.051,.086)
   },.267);
   both(a=>{
    line(gilded,.043,[a*.374,.86,.286],[a*.291,.696,.567],[0,.647,.697]);
    for(let j=0;j<4;j++){
     const u=j*.31;
     orb(gilded,a*.341*sin(u),.641+.091*u,.692-.111*u*u,.044)
    }
    suspend(a*.209,.701,.675,()=>tassel(0,0,0,[0xac103d,ruby,rose],.294),a);
   });
   suspend(0,.668,.723,()=>{
    orb(gilded,0,-.108,0,.143);
    ring(brass,0,-.154,0,.14,.14,.017,true);
    line(ink,.009,[0,-.237,.067],[0,-.167,.133]);
    orb(ink,0,-.165,.133,.022);
    orb(gold,0,-.248,0,.034)
   });
   head(1.112,.464,()=>{
    // Flared curling mane. The outer silhouette grows larger toward the cheek.
    for(let i=0;i<14;i++){
     const u=tau*(i+.5)/14,x=cos(u),y=sin(u),s=y>0?1:.91;
     if(!young)sweep(i%2?mane:plum,[[.223*x,.275*y,-.114,.136],[.39*x,.39*y,-.117,.151],
      [.516*x-.058*y,.494*y*s+.038*x,-.16,.08],[.637*x-.09*y,.56*y*s+.12*x,-.25,0]],8,3);
     orb(robes,.393*x,.389*y*s,.039,.128,.134,.118);
     if(!young)curl(.395*x,.388*y*s,.155,.075,x>0?1:-1)
    }
    orb(silk,0,0,.047,.326,.313,.311);
    orb([ink,0x591735],0,-.158,.309,.179,.124,.106);
    orb([0xc72848,0xff8e8f],0,-.204,.389,.089,.048,.057);
    both(a=>{
     orb(plum,a*.144,.03,.302,.147,.113,.046,a*.31);
     orb(silk,a*.087,-.107,.387,.125,.082,.085,-a*.29);
     orb(robes,a*.304,.215,.053,.123,.129,.059);
     orb(rose,a*.304,.215,.101,.088,.077,.044);
     sweep([cream,ivory],[[a*.143,-.116,.429,.035],[a*.143,-.188,.425,.021],[a*.126,-.222,.417,0]],8,3);
     sweep([0xffbb6d,ivory,cream,ivory],[[a*.037,.048,.377,.011],[a*.161,.142,.36,.047],[a*.271,.169,.271,.037],[a*.354,.212,.187,0]],8,3);
     sweep(silk,[[a*.182,-.104,.32,.046],[a*.281,-.125,.245,.063],[a*.437,-.103,.181,0]],9,3);
     if(!young)sweep(gilded,[[a*.046,.207,.298,.037],[a*.189,.263,.215,.049],[a*.263,.393,.054,.042],[a*.254,.561,-.107,0]],8,3);
     for(let j=0;j<3;j++)orb(0x82301d,a*(.085+.031*j),-.099-.016*(j%2),.474-.009*j,.007)
    });
    eyes(.158,.018,.336,.086,0xffab25,.316);
    orb([ink,0x6b275c],0,-.057,.468,.083,.052,.033);
    orb(0xe794bc,-.021,-.034,.494,.023,.008,.006);
    sweep(gilded,[[0,.189,.317,.062],[0,.328,.228,.15,.077],[0,.466,.136,.075,.041],[0,.611,.072,0]],7,2);
    gem([0x661a98,0xf697eb,ivory],0,.312,.305,.098)
   },.033);
   // The colours of the four guardians occupy the quadrants of an astrolabe.
   if(adult)joint(0,1.04,.031,()=>{
    ring(gold,0,0,0,.785,.785,.017);
    ring(sun,0,0,0,.741,.741,.006);
    for(let i=0;i<32;i++){
     const u=tau*i/32+PI/4,x=cos(u),y=sin(u);
     if(i%8===0){
      const c=shine[i/8];
      ring(gold,x*.785,y*.785,.021,.098,.098,.013);
      gem([c,c,ivory],x*.785,y*.785,.041,.086)
     }else line(i%4?gold:cream,.011,[x*.736,y*.736,0],[x*(i%4?.78:.84),y*(i%4?.78:.84),0])
    }
   },(g,t,k)=>{g.rotation.z=.18*t+1.18*k.fire;g.scale.setScalar(1+.049*sin(1.93*t)+.124*k.fire)});
   sparkRing(0,.526,.01,.862,14,shine[4])
  }
  // Four jade seals have the same base scale but different reliefs.
  function sign(k,x,y,z,r){
   joint(x,y,z,()=>{
    ring(gold,0,0,0,r*1.22,r*1.22,.018);
    if(k===0)lily(0,-.45*r,0,r);
    if(k===1)sweep([sun,ivory,gold],[[r*.5,r,0,0],[-r*.43,0,0,.044],[r*.28,.015,0,.036],[-r*.43,-r,0,0]],5,1);
    if(k===2)leaf(0,-.51*r,0,1.29*r,-.19);
    if(k===3)for(let i=0;i<6;i++){
     const a=tau*i/6;
     line(ice,.017,[0,0,0],[r*cos(a),r*sin(a),0]);
     both(b=>line(0x65d6ff,.011,[r*.51*cos(a),r*.51*sin(a),0],[r*.86*cos(a+.28*b),r*.86*sin(a+.28*b),0]))
    }
   },null,true)
  }
  function gate(){
   // A stepped three-arch miniature. The bright middle arch is a shader on a
   // single plane, cut to the underside of the arch with no texture requests.
   const stone=[0xa19ebc,ivory,0xf1e7cc],trim=[0x311449,violet,0x7c56d0],gleam=shine[4];
   both(a=>{for(const i of [0,1]){
    const x=(i?2.477:1.14)*a,y=i?1.292:1.93,w=i?.171:.207;
    sweep(stone,[[x,.093,0,w],[x,y,0,w]],12,1);
    for(const [h,r,d,c] of [[.175,1.37,.115,stone],[.31,1.28,.033,trim],[.39,1.18,.046,gilded],
      [y-.149,1.15,.042,gilded],[y-.06,1.25,.042,trim],[y+.033,1.36,.061,stone]]){
     sweep(c,[[x,h-d,0,r*w],[x,h+d,0,r*w]],12,1)
    }
    line(gold,.018,[x,.439,w],[x,y-.176,w]);
    gem([violet,shine[i+(a>0?2:0)]],x,.46*y+.234,w,.112);
    crystal(gilded,x,y+.265,0,.15,.228);
   }});
   function arch(x,y,r,thick){
    const pts=Array.from({length:32},(_,i)=>[x+r*cos(i*PI/31),y+r*sin(i*PI/31)]);
    for(const [z,w,c] of [[0,thick,stone],[thick*.89,.041,gilded],[thick,.024,trim]]){
     sweep(c,pts.map(([u,v])=>[u,v,z,w,w*1.06]),10,1)
    }
    for(let i=0;i<13;i++){
     const a=(i+.5)*PI/13;
     crystal(gold,x+r*cos(a),y+r*sin(a),thick+.016,.043,.073,.036)
    }
    sweep(gilded,[[x-r-.26,.087,0,.074,.335],[x+r+.26,.087,0,.074,.335]],8,1)
   }
   both(a=>{
    arch(a*1.811,1.292,.663,.114);
    const x=a*1.804;
    sweep(trim,[[x-a*.63,1.891,-.143,.049],[x,2.12,-.115,.091],[x+a*.758,1.968,-.097,.052],[x+a*.964,2.117,-.072,0]]);
    sign(a<0?0:3,x,1.08,0,.26);
    sign(a<0?1:2,a*.8,2.919,.224,.164);
    suspend(2.616*a,1.996,-.036,()=>tassel(0,0,0,[ruby,brass,gold],.452),a);
   });
   arch(0,1.93,1.14,.192);
   // A small raised pediment, with gilt finials and a floating crest.
   both(a=>{
    sweep(trim,[[a*1.383,2.776,-.132,.051],[a*.85,3.064,-.127,.101],[a*.486,3.346,-.108,.108],[0,3.436,-.091,.124]],8,3);
    line(sun,.033,[a*1.411,2.872,-.116],[a*.882,3.196,-.093],[a*.493,3.449,-.062],[0,3.544,-.049])
   });
   gem([0x4626ac,gleam,ivory],0,3.271,.105,.236);
   const portal=new T.Mesh(new T.PlaneGeometry(1.956,2.91),new T.ShaderMaterial({
    uniforms:{time:{value:0}},transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`varying vec2 uv0;
      void main(){uv0=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 uv0;
      uniform float time;
      void main(){
       vec2 p=(uv0-vec2(.5,.39))*vec2(2.,2.91);
       float edge=length(vec2(p.x,max(0.,p.y-.77)));
       if(edge>1.)discard;
       float r=length(p),a=atan(p.y,p.x+.00001),t=time*.83;
       float v=sin(a*3.+8.*r+t);
       float e=pow(edge,9.);
       float s=pow(.5+.5*cos(r*18.+t*3.+v),9.);
       vec3 col=mix(vec3(.039,.012,.17),vec3(.46,.21,.88),.72*edge+.17+.14*v);
       col+=vec3(.23,.45,.89)*s*(.51+.49*sin(a*4.-t));
       col+=vec3(1.,.75,.36)*(e+.91*exp(-17.*r*r));
       gl_FragColor=vec4(col,.88);
       #include <colorspace_fragment>
      }`
   }));
   portal.position.set(0,1.496,-.042);portal.name='four-seasons-door';part.add(portal);
   joint(0,1.198,.071,()=>{
    for(let i=0;i<4;i++){
     const t=tau*i/4;
     twinkle(shine[i],.66*cos(t),.66*sin(t),0,.106)
    }
    ring(cream,0,0,0,.664,.664,.008);
    ring(gold,0,0,0,.702,.702,.011);
    twinkle(ivory,0,0,0,.256)
   },(g,t)=>{g.rotation.z=.42*t;g.scale.setScalar(.925+.075*sin(2*t))},true)
  }
  function site(){
   const tone=shine[index];
   if(index===4)gate();
   if(token){
    joint(0,1.24,0,()=>{
     leaf(0,-.196,0,.658,-.106,.09);
     sweep(gilded,[[0,-.149,-.005,.019],[.041,-.332,-.04,.016],[.184,-.49,-.006,0]]);
     ring(sun,0,0,-.099,.627,.627,.017);
     for(let i=0;i<7;i++)twinkle(cream,.63*cos(tau*i/7),.63*sin(tau*i/7),-.087,i%2?.075:.049)
    },(g,t)=>{g.rotation.y=.56*sin(t*1.94);g.rotation.z=.14*sin(t*2);g.position.y=1.24+.1*sin(t*2.81)},true)
   }
   joint(0,.074,0,()=>{
    ring(cream,0,0,0,1.213,1.213,.016,true,54);
    ring(tone,0,0,0,1.52,1.52,.019,true,54);
    ring(gold,0,0,0,1.445,1.445,.012,true,54);
    for(let i=0;i<32;i++){
     const a=tau*i/32;
     const r=i%4?1.37:1.233;
     line(i%3?tone:sun,.013,[r*cos(a),0,r*sin(a)],[1.44*cos(a),0,1.44*sin(a)]);
     if(!(i%4))crystal(gold,1.505*cos(a),.047,1.505*sin(a),.046,.119)
    }
   },(g,t)=>{g.rotation.y=-.139*t},true);
   if(index<4){
    for(let j=0;j<4;j++){
     const a=tau*(j+.5)/4;
     if(index===0)lily(1.05*cos(a),.03,1.05*sin(a),.208);
     if(index===1)sweep([gold,ivory,tone],[[1.054*cos(a),.068,1.054*sin(a),0],
      [1.117*cos(a+.102),.331,1.117*sin(a),.049],[1.173*cos(a-.102),.34,1.173*sin(a),.044],[1.311*cos(a),.774,1.311*sin(a),0]],5,1);
     if(index===2)leaf(1.019*cos(a),.069,1.079*sin(a),.314,a<PI?-.311:.311,.17);
     if(index===3)for(let i=-1;i<=1;i++)crystal([azure,ice,ivory],1.063*cos(a)+i*.077,i?.186:.36,1.094*sin(a),.084,i?.176:.35,.097,.098*i,.031)
    }
    if(!token){
     joint(0,2.866,0,()=>sign(index,0,0,0,.284),
      (g,t)=>{g.position.y=2.866+.106*sin(2.1*t);g.rotation.z=.113*sin(2*t)})
    }
   }
   for(let j=0;j<2;j++){
    joint(0,0,0,()=>{
     for(let i=0;i<11;i++){
      const a=tau*i/11+.63*j;
      twinkle(i%3?tone:sun,1.269*cos(a),.33+.47*(1+cos(a*7)),1.269*sin(a),.046+.016*(i%3))
     }
    },(g,t)=>{g.rotation.y=t*(j?-.36:.29);g.position.y=.19*sin(t*2+j*PI)},true)
   }
  }
  if(shrine){
   joint(0,0,0,site)
  }else{
   const air=index<2;
   joint(0,0,0,[lotusDragon,falcon,deer,wolf,lion][index],(g,t,c)=>{
    const breath=.014*sin(2.75*t);
    g.position.y=air?.074*sin(t*2.02)+.13*c.fire-.06*c.load:0;
    g.scale.y=1+breath-(index===4?.2:.06)*c.load+.072*c.fire;
    g.rotation.z=air?.038*sin(2.35*t):0
   });
   // A common world-space envelope keeps arena and journal framing stable.
   const bounds=new T.Box3(),base=root.children[0],joints=poses.map((_,i)=>root.getObjectByName('joint-'+i));
   for(const t of [0,.39,.83,1.27,1.77,2.24,3.12]){
    poses.forEach((fn,i)=>fn(joints[i],t,idle));
    bounds.expandByObject(root,true)
   }
   const extent=bounds.getSize(new V()),rise=max(0,(air?.11:.004)-bounds.min.y);
   const scale=min(2.35/extent.x,1.8/(rise+bounds.max.y),2.14/extent.z)*[.75,.9,1][rank];
   const stage=new T.Group();stage.scale.setScalar(scale);stage.position.y=rise*scale;
   stage.add(base);root.add(stage)
  }
  return {root,poses}
 }
 const idle={load:0,fire:0,follow:0};
 function get(T,index,site,outlined,token=false,rank=2){
  if(!Number.isInteger(index)||!list[index])throw new RangeError('Unknown guardian');
  if(!pools.has(T))pools.set(T,materials(T));
  const mats=pools.get(T),key=index+(token?20:site?15:rank*5);
  if(!mats.entries.has(key))mats.entries.set(key,build(T,index,site,mats,token,rank));
  const {root,poses}=mats.entries.get(key),instance=root.clone();
  if(outlined){
   const parts=[];
   instance.traverse(o=>{if(o.material===mats.body)parts.push(o)});
   parts.forEach(o=>o.add(new T.Mesh(o.geometry,mats.edge)))
  }
  const joints=poses.map((_,i)=>instance.getObjectByName('joint-'+i));
  const door=instance.getObjectByName('four-seasons-door');
  let clock=0;
  if(door)door.onBeforeRender=()=>{
   door.material.uniforms.time.value=clock;
   door.material.uniformsNeedUpdate=true
  };
  instance.name=(site?'结界 · ':'')+list[index].name;
  instance.userData.portraitYaw=[-.43,-.24,-.72,-.63,-.46][index];
  instance.userData.animate=(t,cast)=>{
   clock=t;
   const c=cast?{load:cast.load||0,fire:cast.fire||0,follow:cast.follow||0}:idle;
   for(let i=0;i<poses.length;i++)poses[i](joints[i],t,c)
  };
  instance.userData.animate(0);
  return instance
 }
 return {list,model:(T,i,outlined=true,rank=2)=>get(T,i,false,outlined,false,rank),shrine:(T,i,leaf=false)=>get(T,i,true,false,i===2&&leaf)}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Guardians;
