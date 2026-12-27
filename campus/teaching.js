// The geology garden on the south bank of the small hydroelectric station.
// https://www.tsinghua.org.cn/info/1952/17163.htm
// © OpenStreetMap contributors, ODbL. Node 7072425638 locates the garden.
// The six-sided pavilion and the rock specimens follow the alumni photograph.
const geoSamples=[
 [-3.48,2.05,1.12,.76,.89,0x817c75],[-2.54,4.48,1.25,.74,1.08,0x716c66],
 [-1.99,5.63,.53,.38,.45,0x88756c],[2.59,3.68,.96,.62,.72,0x746e6b],
 [3.88,2.3,.93,.514,.88,0x9a6955],[3.62,-1.87,.826,.692,.72,0x968777],
 [-3.77,-2.55,.777,.541,.619,0x997e70],[1.9,5.86,.963,.311,.562,0xa4957d],
 [3.92,5.246,.792,.381,.584,0x685e54],[-3.92,-4,.728,.677,.63,0x968d89],
 [4.1,-4.21,.76,.56,.605,0x9e8977],[1.46,-4.347,.686,.624,.56,0x765b4c]
];
function teachingDeck(x,z){
 const u=Math.abs(x-69.8),v=z-248.7;
 if(u<2.64&&Math.max(Math.abs(v),u*Math.sqrt(.75)+Math.abs(v)*.5)<2.28)return .389;
 if(u<1.052&&v>2.19&&v<2.864)return v<2.68?.351:.203;
 if(x>163.6&&x<165.8&&z>238.22&&z<254.5)return .291;
 return null
}
function teachingBlocked(x,z){
 if(x>275&&x<291&&z>246&&z<294&&(x-304)**2+(z-269.3)**2<28.46**2)return true;
 if(x>193.5&&x<199&&z>254&&z<272){
  for(const i of [194.26,197.71])for(const j of [254.67,262.8,271.24])if((i-x)**2+(j-z)**2<.49**2)return true
 }
 if(x>163.94&&x<165.95&&z>241-1.67&&z<242.8)return true;
 const u=x-69.8,v=z-248.7;
 if(Math.abs(u)>5.8||Math.abs(v)>7)return false;
 if(Math.hypot(u,v)<2.57&&Math.hypot(u,v)>1.62&&!(Math.abs(u)<.726&&v>0))return true;
 for(const [a,b,w,,d] of geoSamples)if(((u-a)/(w+.223))**2+((v-b)/(d+.223))**2<1)return true;
 return false
}
// The two map polygons of No. 3 and the L-shaped No. 4 occupy three
// independent runs of the generic mesh. Retain No. 6's original shell.
function onTeachingParcel(x,z){
 return x>76&&x<136&&z>295&&z<326||x>164&&x<250&&z>233&&z<256||
        x>190&&x<255&&z>268&&z<319
}
// Sixth Teaching Building. Local +X follows a measured facade, +Z points out.
// Ground-floor passageways are open below the two levels of glazed bridges.
function createTeaching(T,scene,d){
 const group=new T.Group();group.name='第三、第四、第六教学楼';scene.add(group);
 const terracotta=0xb5644d,clay=0xa6523f,lightClay=0xc7745c,shadow=0x7d4133,bronze=0x4b413c,metal=0x414342,
       silver=0xbfc3c1,cement=0xd4d1c6,concrete=0xbdb6a8,deep=0x322e2b,stone=0xa59887;
 const mat=new T.MeshLambertMaterial(),cube=new T.BoxGeometry(),M=new T.Matrix4(),C=new T.Color();
 const parts=[],glass=[],directions=[],uvs=[],rooms=[];
 let X,Z,tx,tz,L,seed=333119;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function face(a,b){X=a[0];Z=a[1];tx=b[0]-X;tz=b[1]-Z;L=Math.hypot(tx,tz);tx/=L;tz/=L}
 function part(x,y,z,w,h,b,t,angle=0,fine=false){
   const cs=Math.cos(angle),sn=Math.sin(angle);
   const m=[tx*w*cs,-tx*h*sn,-tz*b,X+tx*x-tz*z,w*sn,h*cs,0,y,tz*w*cs,-tz*h*sn,tx*b,Z+tz*x+tx*z,0,0,0,1];
   parts.push([m,t,fine])
 }
 function seam(x,y,z,w,h,b,t=shadow){part(x,y,z,w,h,b,t,0,true)}
 function panel(x,y,z,w,h,shade=1){
   const corners=[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]];
   // The opposite face of each bridge looks down the negative local Z axis.
   for(let j of z<0?[0,2,1,0,3,2]:[0,1,2,0,2,3]){
     const [u,v]=corners[j];
     glass.push(X+tx*u-tz*z,v,Z+tz*u+tx*z);
     directions.push(.065*shade,.114*shade,.143*shade);
     uvs.push(j===1||j===2?1:0,j>1?1:0);rooms.push(Math.round(shade*141))
   }
 }
 function window(x,y,z,w,h,n=2,transom=.24,frame=bronze){
   panel(x,y,z,w,h,.68+rand()*.83);
   const v=z+Math.sign(z)*.04;
   for(let k=0;k<=n;k++)part(x-w*.5+w*k/n,y,v,.061,h+.09,.085,frame);
   for(let s of [-1,1])part(x,y+h*.5*s,v,w+.09,.073,.091,frame);
   if(transom>0)seam(x,y+h*(.5-transom),v,w,.046,.085,frame)
 }
 function sill(x,y,z,w){
   part(x,y,z+.089,w+.24,.09,.365,silver);
   for(let i of [-1,1])seam(x+i*(w*.43),y-.132,z+.11,.05,.25,.296,metal)
 }
 function label(x,y,letter){
   // Raised aluminium letters and 区 glyph, with a separate shadow backing.
   const strokes={
    A:[[0,0,.22,.576],[.22,.576,.45,0],[.076,.206,.368,.206]],
    B:[[0,0,0,.576],[0,.576,.306,.576],[.306,.576,.408,.493],[.408,.493,.408,.375],[.408,.375,.285,.292],[.285,.292,0,.292],[.285,.292,.417,.20],[.417,.20,.417,.091],[.417,.091,.318,0],[.318,0,0,0]],
    C:[[.443,.458,.342,.565],[.342,.565,.107,.565],[.107,.565,.016,.442],[.016,.442,.016,.117],[.016,.117,.122,.013],[.122,.013,.335,.013],[.335,.013,.442,.098]]
   };
   for(const [a,b,c,f] of [...strokes[letter],[.59,.56,1.127,.56],[.605,0,.605,.56],[.605,.013,1.147,.013],[.68,.434,1.04,.107],[.704,.086,1.017,.462]]){
    const w=Math.hypot(c-a,f-b)+.027,ang=Math.atan2(f-b,c-a);
    part(x+(a+c)/2+.012,y+(b+f)/2-.013,.108,w,.073,.082,deep,ang);
    part(x+(a+c)/2,y+(b+f)/2,.159,w,.056,.027,0xe6dfc8,ang)
   }
 }
 function entry(x,w=4.18){
   part(x,1.598,.111,w+.23,3.181,.178,bronze);
   window(x,1.62,.215,w,2.78,4,.156,metal);
   part(x,3.36,.687,w+.76,.146,1.6,0x8b7763);
   part(x,3.437,.677,w+.81,.046,1.64,silver);
   seam(x,3.324,1.492,w+.76,.045,.037,deep);
   for(let j=-2;j<=2;j++)seam(x+j*w*.22,3.235,.84,.045,.095,1.26,metal);
   for(const s of [-1,1]){
    part(x+s*(w*.5+.085),1.714,.18,.131,3.157,.252,concrete);
    seam(x+s*(w*.5+.085),.432,.186,.167,.347,.307,stone);
    seam(x+s*.117,1.33,.39,.032,.693,.063,silver);
    for(const hh of [1.06,1.6])seam(x+s*.117,hh,.338,.023,.035,.11,metal)
   }
   part(x,.15,.511,w+.43,.28,1.271,stone)
 }
 const A=[[303.238,295.386],[284.34,317.016],[351.622,315.173],[367.762,297.074],[365.482,226.012],[349.112,243.389],[341.768,252.338],[309.847,287.57]];
 const B=[[315.142,265.351],[348.625,227.666],[277.798,231.641],[302.546,254.148]];
 const D=[[277.209,275.878],[282.982,287.148],[290.027,293.488],[301.607,280.574],[311.897,269.482],[298.831,258.056],[287.286,247.131],[279.959,255.802],[276.287,265.84]];
 function base(levels){
   const top=levels===5?19.85:16;
   // Large, fine horizontal joints give the red facing its ceramic-panel scale.
   for(let j=1;j<=levels*4;j++)seam(L/2,.16+j*.957,.032,L,.019,.018,0x7c402f);
   part(L/2,.132,.024,L,.245,.085,stone);
   part(L/2,top/2,-.04,L,top,.122,terracotta);
   part(L/2,top-.01,.026,L+.07,.196,.113,clay);
   seam(L/2,top+.11,.046,L+.072,.054,.184,0x8a6e5e);
 }
 function main(long){
   // End blade, eight projecting terracotta shades, silver oriels and open top gallery.
   const gap=long?10.4:9.8,left=long?4.9:5.3;
   const bay=(L-gap-3.88)/5;
   part((L+left-1)/2,10.75,.074,L-left-1,15.55,.059,0x743c30);
   for(let j=0;j<9;j++){
     const y=2.99+j*1.82;
     part((gap+left)/2,y,.565,gap-left+.77,1.23,1.083,j%3?terracotta:clay);
     seam((gap+left)/2,y+.59,.98,gap-left+.77,.041,.327,lightClay);
     seam((gap+left)/2,y-.572,1.115,gap-left+.77,.051,.038,shadow);
     for(let s of [-1,1])seam((gap+left)/2+s*1.08,y,1.123,.019,1.194,.033,shadow)
   }
   for(let j=0;j<5;j++){
     const x=gap+(j+.5)*bay;
     const w=bay*.654;
     part(x,9.703,.203,bay-.035,11.81,.266,terracotta);
     part(x,10.02,.372,w+.44,11.55,.475,0x969997);
     for(let k=0;k<3;k++){
       const y=5.93+3.826*k;
       window(x,y,.674,w,2.29,5,.27,0x4a4441);
       part(x,y+1.81,.683,w+.066,1.24,.096,0xb5b8b7);
       for(let l=-2;l<3;l++)seam(x+l*w/5,y+1.8,.742,.022,1.218,.024,0x909492);
       sill(x,y+1.161,.81,w);
       for(let s of [-1,1])part(x+s*w*.503,y+.014,.818,.145,2.53,.527,silver)
     }
     window(x,17.655,.234,bay-.746,2.32,3,.08,metal);
     part(x,17.606,.603,bay-.897,.105,.974,shadow);
     part(x,17.169,1.09,bay-.9,.07,.105,metal);
     // Recessed upper gallery, with dark metal railings between the piers.
     for(let j=-7;j<=7;j++)seam(x+j*(bay-.94)/15,16.757,1.085,.024,.78,.034,metal);
     seam(x,16.407,1.087,bay-.9,.046,.063,metal);
     for(let p of [-.49,.49])part(x+bay*p,17.59,.649,.386,2.724,1.1,terracotta);
     window(x,1.997,.13,bay-.711,3.27,5,.25,metal);
     for(let t of [-.47,.47]){
       part(x+bay*t,2.181,.48,.422,4.16,.88,clay);
       // Sloping fair-faced concrete light well cheeks below the ground-floor windows.
       const start=x+t*bay;
       for(let a=0;a<8;a++)part(start,.181+(7-a)*.044,.95+a*.32,.196,.346+(7-a)*.088,.331,cement)
     }
     part(x,4.367,.568,bay,1.104,1.115,clay)
   }
   for(let [y,h] of [[15.835,1.06],[19.423,1.094]])part((L+gap-2.2)/2,y,.586,L-gap-2.2,h,1.08,terracotta);
   part(L-2.58,10.7,.456,2.79,17.95,.878,clay);
   label(1.245,4.052,'A')
 }
 function standard(levels,style,door=false){
   const n=Math.max(1,Math.round((L-1.4)/(style==='C'?3.37:4.17))),span=(L-1.4)/n;
   const narrow=style==='C';
   for(let j=0;j<n;j++){
     const x=.7+span*(j+.5);
     for(let f=0;f<levels;f++){
       if(door&&f===0&&Math.abs(x-L/2)<2.73)continue;
       let w=Math.max(.72,span*(narrow?.43:.777));
       let h=narrow?1.74:2.32,y=2.34+f*3.826;
       window(x,y,.078,w,h,narrow?2:3,narrow?.205:.256);
       if(narrow){
        seam(x,y-h*.5-.045,.165,w+.233,.085,.341,0x8d8c82);
        for(const s of [-1,1])seam(x+s*(w*.5+.063),y,.052,.077,h+.16,.125,shadow)
       }
       if(!narrow&&f>0){
         sill(x,y+h*.5,.128,w);
         for(let k of [-1,1])seam(x+k*w*.486,y,.236,.049,h+.16,.376,metal)
       }
     }
   }
   if(door)entry(L*.5,Math.min(4.13,span-.215))
 }
 for(let i=0;i<A.length;i++){
   face(A[i],A[(i+1)%A.length]);base(5);
   if(i===1||i===3){main(i===1);continue}
   if(i===0){
     for(let j=0;j<4;j++){
       const x=2.56+4.33*j;
       for(let f=0;f<5;f++){
         if(f===0&&j===2)continue;
         window(x,2.53+3.82*f,.093,3.325,2.279,3);
         sill(x,3.71+3.82*f,.148,3.325)
       }
     }
     entry(11.21,3.555);
     for(let k=0;k<3;k++)for(let j=0;j<2;j++)window(L-5-j*1.88,2.751+k*7.64,.059,.556,.709,1,0);
     label(L-2.64,4.057,'A');continue
   }
   standard(5,'A',i===6||i===7)
 }
 for(let i=0;i<B.length;i++){
   face(B[i],B[(i+1)%B.length]);base(5);
   standard(5,'B',i!==3);if(i===2)label(1.6,4.16,'B')
 }
 // Fit a 28 m radius through the six surveyed arc points. Retain the
 // existing shell behind the skin so that the ends meet both bridges.
 // https://www.tsinghua.edu.cn/info/1360/1410.htm
 // https://vr.tsinghua.edu.cn/jsdl1/1166.jhtml
 function roundTheatre(){
   const a0=Math.atan2(269.3-D[6][1],304-D[6][0]);
   const a1=Math.atan2(269.3-D[2][1],304-D[2][0]);
   const bays=20;
   function arc(i){
    const a=a0+(a1-a0)*i/bays;
    return [304-28.11*Math.cos(a),269.3-28.11*Math.sin(a)]
   }
   for(let i=0;i<2*bays;i++){
    face(arc(i*.5),arc(i*.5+.5));
    part(L*.5,8.015,-.437,L+.021,15.94,.91,terracotta);
    part(L*.5,.251,-.044,L+.028,.427,.342,stone);
    part(L*.5,16.106,-.454,L+.072,.186,1.282,cement);
    for(let k=1;k<=4;k++)seam(L*.5,k*3.825,.023,L+.03,.04,.067,shadow);
    seam(L*.5,8.09,.03,.022,15.584,.061,0x8b4337)
   }
   for(let i=0;i<bays;i++){
    face(arc(i),arc(i+1));
    for(let k=0;k<4;k++){
     const y=2.26+3.826*k;
     if(k===0&&(i===5||i===6))continue;
     window(L*.5,y,.142,1.354,1.827,2,.27,0x5d4d40);
     part(L*.5,y-.988,.197,1.553,.14,.356,concrete);
     seam(L*.5,y+.953,.149,1.468,.078,.149,shadow)
    }
   }
   face(arc(5),arc(7));entry(L*.5,4.037);
   face(arc(7),arc(8));label(.693,2.129,'C')
 }
 roundTheatre();
 for(let i=2;i<6;i++){
   face(D[i],D[(i+1)%D.length]);base(4);
   standard(4,i===2||i===3?'A':'C',i===2);
   if(i===2)label(.666,2.053,'C')
 }
 // Each bridge is made of paired bands with a continuous dark-glazed middle.
 // The front and rear faces are individually framed, leaving an actual passage.
 function link(a,b,width){
   face(a,b);
   for(const [baseY,h] of [[4.871,4.72],[12.52,4.71]]){
     for(let s of [-1,1]){
       part(L/2,baseY+(s===1?h-.38:.38),0,L+.8,.76,width,terracotta);
       part(L/2,baseY+(s===1?h-.783:.78),0,L+.76,.08,width+.06,bronze)
     }
     part(L/2,baseY+.047,0,L+.78,.104,width+.012,0xb0a496);
     for(const s of [-1,1]){
       const v=width/2;
       window(L/2,baseY+h*.5,s*(v-.186),L,3.08,Math.max(4,Math.round(L/1.16)),.216,bronze);
       for(const y of [baseY+.739,baseY+h-.739]){
        seam(L*.5,y,s*(v+.046),L,.041,.073,silver);
        for(let j=1;j<9;j++)seam(j*L/9,y+(y<baseY+1?-.338:.338),s*(v+.017),.018,.628,.036,shadow)
       }
       for(let j=1;j<9;j++)seam(j*L/9,baseY+1.239,s*(v-.098),.032,1.06,.08,metal);
       part(L/2,baseY+1.78,s*(v-.11),L,.097,.14,bronze);
       for(const x of [0,L]){
         part(x,baseY+h*.5,s*(v-.235),.961,h,.564,clay);
         part(x,baseY+h*.5,s*(v+.057),.398,3.148,.045,0x375267)
       }
     }
     for(let j of [-1,1]){
      const x=L*.5+L*.26*j;
      part(x,baseY-.038,0,.55,.045,.55,0x787372);
      seam(x,baseY-.069,0,.454,.026,.454,0xe9e3c5)
     }
   }
 }
 link([296.73,285.81],[304.73,293.63],4.95);
 link([300.87,256.08],[313.55,267.44],5.24);
 link([339.53,237.77],[347.44,245.64],4.91);
 // Third & fourth buildings face each other across Xuetang Road. Do not
 // mirror the inscriptions: the local +X of a west-facing wall runs south.
 // https://vr.tsinghua.edu.cn/jsdl1/1162.jhtml
 // https://vr.tsinghua.edu.cn/jsdl1/1165.jhtml
 // https://vr.tsinghua.edu.cn/jsdl1/1163.jhtml
 // https://vr.tsinghua.edu.cn/jsdl1/1118.jhtml
 const wine=0xa35147,red=0xb76351,darkRed=0x80322a,white=0xe7e1d5,ash=0xb1aba1;
 function lettering(str,x,y,z,w,h,colour='#38312b',board=null){
   if(typeof document==='undefined')return;
   const canvas=document.createElement('canvas'),rows=str.split('\n');
   canvas.width=Math.min(1536,Math.round(w/h*360));canvas.height=360;
   const ctx=canvas.getContext('2d'),height=360/rows.length;
   if(board){ctx.fillStyle=board;ctx.fillRect(0,0,canvas.width,360)}
   ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.font='bold '+Math.round(height*.91)+'px STKaiti,KaiTi,"Noto Serif CJK SC",serif';
   rows.forEach((line,k)=>{
    const a=canvas.width/line.length;
    [...line].forEach((ch,i)=>{
     const u=a*(i+.5),v=height*(k+.5);
     ctx.fillStyle='#4a24188e';ctx.fillText(ch,u+3,v+4,a*.984);
     ctx.fillStyle=colour;ctx.fillText(ch,u,v,a*.97)
    })
   });
   const tex=new T.CanvasTexture(canvas);tex.anisotropy=8;tex.colorSpace=T.SRGBColorSpace;
   const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({map:tex,alphaTest:.28,transparent:!board}));
   m.name=rows.join('');m.position.set(X+tx*x-tz*z,y,Z+tz*x+tx*z);m.rotation.y=-Math.atan2(tz,tx);
   m.receiveShadow=true;group.add(m)
 }
 // The 1986 bronze half-length relief is 1.30 m high. The stone slabs,
 // bronze planes, collar and round frames are a simplified interpretation.
 // https://xsg.tsinghua.edu.cn/info/1006/4008.htm
 // https://www.tsinghua.edu.cn/info/3286/126220.htm
 function shihuang(u){
  part(u,2.086,.258,2.721,3.767,.431,0xc6bfb1);
  for(let j=0;j<8;j++){
   const w=2.63-(j%3)*.15;
   part(u, .579+j*.429,.542,w,.421,.195,0xe6e0d2);
   for(const k of [-1,1])part(u+k*1.279,.578+j*.429,.544,.224,.419,.212,0xeeeae2)
  }
  const profile=new T.Group();profile.name='施滉纪念壁碑 · 半身浮雕';
  profile.position.set(X+tx*u-tz*.677,2.68,Z+tz*u+tx*.677);
  profile.rotation.y=-Math.atan2(tz,tx);profile.userData.sixFine=true;group.add(profile);
  const bronze=new T.MeshPhongMaterial({color:0x524238,shininess:32,specular:0x8f775b}),
        shadow=new T.MeshPhongMaterial({color:0x2c241f,shininess:25}),
        lens=new T.MeshLambertMaterial({color:0x8d7860});
  const head=new T.SphereGeometry(1,20,12),ring=new T.TorusGeometry(.075,.009,6,20);
  function form(geo,mat,x,y,z,w=1,h=1,d=1,a=0){
   const obj=new T.Mesh(geo,mat);obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.z=a;
   obj.castShadow=obj.receiveShadow=true;profile.add(obj)
  }
  function contour(pts,depth,mat){
   const geo=new T.ExtrudeGeometry(new T.Shape(pts.map(a=>new T.Vector2(...a))),{depth,bevelThickness:.019,bevelSize:.016,bevelSegments:2});
   form(geo,mat,0,0,-.053)
  }
  contour([[-.574,-.574],[-.501,-.199],[-.259,-.072],[-.161,.031],[.144,.041],[.327,-.094],[.53,-.21],[.614,-.603]],.173,bronze);
  contour([[-.15,.045],[.16,.061],[.219,-.096],[-.169,-.14]],.214,shadow);
  form(head,bronze,-.024,.315,.076,.24,.332,.188);
  form(head,shadow,-.033,.557,.038,.25,.133,.169,.083);
  form(head,shadow,.164,.432,.061,.063,.185,.083,.161);
  for(const k of [-1,1]){
   form(head,bronze,-.024+k*.236,.271,.077,.046,.083,.061);
   form(head,shadow,-.069+k*.093,.346,.251,.054,.012,.016);
   form(ring,lens,-.063+k*.097,.348,.263);
   form(cube,shadow,k*.264,-.304,.127,.025,.51,.035,k*.394)
  }
  form(head,bronze,-.089,.266,.255,.041,.081,.047,-.141);
  form(head,shadow,-.067,.141,.235,.069,.011,.017);
  form(cube,lens,-.059,.344,.269,.048,.013,.014);
  lettering('施滉',u,1.679,.675,.807,.342,'#565259');
  lettering('1900 — 1934',u,1.367,.675,1.192,.17,'#454041')
 }
 function block(x,z,a,w,b,h){
  face([x,z],[x+Math.cos(a),z-Math.sin(a)]);
  part(w*.5,h*.5,-b*.5,w,h,b,white);
  part(w*.5,h+.072,-b*.5,w+.211,.162,b+.212,ash);
  part(w*.5,h+.168,-b*.5,w-.27,.064,b-.27,0x858681);
  for(const v of [0,-b])part(w*.5,h+.37,v,w+.18,.483,.156,white);
  for(const u of [0,w])part(u,h+.37,-b*.5,.154,.483,b+.18,white)
 }
 function horizontalWindows(levels,style,odd=false){
  const fourth=style===4,pitch=fourth?3.78:3.94,bays=Math.max(1,Math.round((L-.62)/(fourth?4.91:5.25))),dx=(L-.62)/bays;
  const clr=fourth?wine:red;
  part(L/2,.356,.106,L,.589,.247,stone);
  for(let j=0;j<levels;j++){
   const y=2.32+j*pitch;
   part(L/2,y-.073,.082,L,3.18,.164,clr);
   part(L/2,y+1.417,.172,L+.11,.524,.369,white);
   part(L/2,y+1.078,.192,L+.13,.148,.426,0xc7c6bd);
   seam(L/2,y+1.015,.395,L,.057,.047,shadeTrim);
   for(let i=0;i<bays;i++){
    const x=.31+dx*(i+.5),w=dx*(fourth?.808:.747);
    const offset=odd&&j===0&&i===0;
    if(offset){entry(x,Math.min(3.56,w));continue}
    window(x,y-.14,.246,w,2.255,3,.22,0x484d4d);
    part(x,y-1.321,.302,w+.16,.122,.473,white);
    for(const side of [-1,1])seam(x+side*(w*.5+.067),y-.13,.298,.067,2.34,.23,0xdcdbd2)
   }
  }
  for(let i=0;i<=bays;i++)part(.31+i*dx,levels*pitch*.5,.28,.247,levels*pitch,.42,white);
  part(L/2,levels*pitch+.024,.319,L+.079,.246,.874,white)
 }
 const shadeTrim=0x7d766f;
 // Three segments, respectively 3, 2 and 5 floors. The old generic model
 // had copied the five-storey block onto both southern sections.
 block(165.86,254.746,.03598,82.8,16.72,19.7);
 face([165.86,254.746],[248.6,251.76]);horizontalWindows(5,3,true);
 face([248.0,235.04],[165.25,238.014]);horizontalWindows(5,3);
 face([248.6,251.76],[248.0,235.04]);horizontalWindows(5,3);
 face([165.25,238.014],[165.86,254.746]);
 part(L/2,9.88,.025,L,19.69,.225,wine);
 for(const k of [1.1,2.6,13.97,15.47]){
  for(let j=1;j<5;j++)window(k,2.18+j*3.94,.178,1.041,2.327,1,.29,white)
 }
 for(let j=0;j<5;j++){
   for(let k=0;k<4;k++)seam(L/2,.735+j*3.94+k*.824,.159,L,.013,.022,0x873c32);
   part(L/2,3.951+j*3.94,.189,L+.105,.266,.417,white)
 }
 // Red carved panel facing Xuetang Road, with pale stone inset characters.
 // https://www.thepaper.cn/newsDetail_forward_12581760
 part(10.823,3.051,.231,10.794,5.646,.305,darkRed);
 for(let i=0;i<5;i++)part(6.51+i*2.153,3.05,.428,2.136,5.586,.098,0xa64536);
 lettering('严谨 勤奋\n求实 创新',10.84,3.147,.497,9.73,4.53,'#e6be92');
 shihuang(2.984);
 part(8.2,.186,1.182,16.34,.21,2.337,0xbab3a6);
 // Flat terrace and connecting gallery, carried on a row of piers.
 face([165.86,254.746],[248.6,251.76]);
 lettering('三教三段',2.99,3.831,.706,3.023,.68,'#383534','#ddd4bc');
 face([193.92,253.53],[194.69,272.31]);
 part(L/2,4.59,-2.069,L+.61,.404,4.321,white);
 part(L/2,7.65,-2.069,L+.61,.318,4.386,white);
 for(const v of [-4.073,-.041]){
  for(let i=0;i<6;i++){
   const x=L*(i+.5)/6;
   window(x,6.079,v,L/6-.057,2.68,2,.17,metal);
   part(x,4.834,v,L/6,.52,.205,wine)
  }
 }
 for(const x of [1.16,L/2,L-1.09])for(const v of [-3.811,-.3])part(x,2.297,v,.359,4.517,.392,cement);
 block(192.375,286.99,.04081,58.91,14.653,8.14);
 block(193.63,317.69,.04081,59.29,18.51,12.18);
 block(192.89,299.522,.04081,10.3,12.6,8.062);
 for(const [a,b,n] of [[[250.66,270],[191.79,272.39],2],[[202.65,286.56],[251.25,284.59],2],
    [[252.08,297.13],[203.16,299.11],3],[[193.61,317.68],[252.85,315.27],3],
    [[251.25,284.59],[250.66,270],2],[[252.85,315.27],[252.08,297.13],3],
    [[203.16,299.11],[202.65,286.56],2]]){face(a,b);horizontalWindows(n,3)}
 face([191.79,272.39],[193.61,317.68]);
 // Two glazed entries separated by a claret-faced stair drum.
 for(const [a,b,h] of [[0,14.7,8.19],[14.7,27.15,8.12],[27.15,45.3,12.22]]){
  part((a+b)/2,h*.5,.091,b-a,h,.209,wine);
  for(let i=0;i<=8;i++)seam((a+b)/2,.517+i*.919,.215,b-a,.027,.018,darkRed);
  part((a+b)/2,h-.024,.404,b-a,.302,.854,white);
  if(a>14&&a<18){
   for(let j=0;j<2;j++)window((a+b)/2,2.68+3.517*j,.272,b-a-1.482,2.818,7,.22,bronze);
   continue
  }
  const x=(a+b)*.5;
  part(x,h/2,.266,7.95,h-.135,.242,0xe0dfd8);
  for(let j=0;j<Math.round(h/4);j++)window(x,2.27+j*3.928,.476,7.337,3.577,5,.19,0x5e5146);
  for(const s of [-1,1])part(x+4.257*s,h*.5,.512,.714,h,.862,white);
  X-=tz*.473;Z+=tx*.473;entry(x,6.721);X+=tz*.473;Z-=tx*.473;
  part(x,3.785,1.049,9.663,.249,2.249,white);
  lettering(a===0?'三教二段':'三教一段',x,4.479,1.174,4.672,.897,'#312e2b','#f1ebe0')
 }

 // Si Jiao: red/white classroom block and a lower lecture hall facing
 // the road. The upper-level band windows continue round the north side.
 block(78.65,317.18,.0577,48.909,17.249,15.12);
 block(116.33,324.42,.0577,17.709,15.93,8.14);
 face([78.65,317.18],[115.8,315.041]);horizontalWindows(4,4);
 face([126.5,297.13],[77.65,299.95]);horizontalWindows(4,4);
 face([77.65,299.95],[78.65,317.18]);horizontalWindows(4,4);
 face([116.33,324.42],[134.04,323.41]);horizontalWindows(2,4);
 face([115.8,315.041],[116.33,324.42]);horizontalWindows(2,4);
 face([133.1,307.5],[127.1,307.84]);horizontalWindows(2,4);
 face([134.04,323.41],[133.1,307.5]);
 part(L/2,4.045,.088,L,8.094,.23,0xab5548);
 for(const x of [1.67,4.76,7.85,10.94,14.03]){
  window(x,5.929,.276,2.734,2.42,2,.2,0x373533);
  part(x,1.983,.337,.684,3.021,.437,0x854539)
 }
 for(const y of [1.286,3.981,7.47])part(L/2,y,.387,L+.228,.553,.763,white);
 for(let i=0;i<6;i++)part(.125+i*3.102,5.72,.325,.241,3.396,.411,white);
 face([127.48,314.31],[126.5,297.13]);
 part(L/2,11.66,.128,L,7.913,.296,white);
 for(let j=0;j<2;j++)window(L*.5,9.527+j*3.786,.337,L-1.86,2.471,9,.213,deep);
 part(L/2,15.189,.309,L+.132,.348,.645,white);
 part(11.844,4.16,.227,10.74,8.2,.581,wine);
 window(11.6,6.295,.62,8.761,2.558,5,.126,bronze);
 X-=tz*.551;Z+=tx*.551;entry(11.6,6.624);X+=tz*.551;Z-=tx*.551;
 part(11.425,3.941,1.205,11.52,.647,2.988,white);
 part(11.425,4.042,2.717,11.624,.133,.112,0xabaca5);
 for(const x of [6.71,16.355])part(x,1.995,1.893,.356,3.487,.387,0xdbd7c8);
 part(15.88,2.341,.707,1.089,2.865,.344,0xe7ded0);
 lettering('四\n教',15.88,2.359,.91,.812,1.972,'#a73f33');

 function geology(){
  const cx=69.8,cz=248.7,sector=Math.PI/3,roof=new T.Group();
  roof.name='地质之角 · 一亭';roof.position.set(cx,0,cz);scene.add(roof);
  const wood=0x8c4429,gold=0xe9b56c,marble=0xaca497,ridge=0x554e45;
  const woodwork=[],v=new T.Vector3(0,1,0);
  function stick(p1,p2,r,k){
    const a=new T.Vector3(...p1),b=new T.Vector3(...p2),axis=b.clone().sub(a);
    const q=new T.Quaternion().setFromUnitVectors(v,axis.clone().normalize());
    woodwork.push([new T.Matrix4().compose(a.lerp(b,.5),q,new T.Vector3(r,axis.length(),r)),k])
  }
  const pt=(i,r,y)=>[r*Math.sin((i-.5)*sector),y,r*Math.cos((i-.5)*sector)];
  const pos=[],color=[],tones=new T.Color();
  function tri(a,b,c,k){
   pos.push(...a,...b,...c);tones.setHex(k);
   for(let i=0;i<3;i++)color.push(tones.r,tones.g,tones.b)
  }
  for(let i=0;i<6;i++){
   const a=pt(i,2.11,0),b=pt(i+1,2.11,0);
   face([cx+a[0],cz+a[2]],[cx+b[0],cz+b[2]]);
   stick(pt(i,2.11,.093),pt(i,2.11,.464),.213,marble);
   stick(pt(i,2.11,.421),pt(i,2.11,3.248),.115,wood);
   for(const r of [2.11,2.637])stick(pt(i,r,3.172),pt(i+1,r,3.172),.112,0x633626);
   part(L*.5,2.96,0,L,.316,.224,0x6b3324);
   for(let j=0;j<4;j++)part(L*.5,3.259+.059*j,.153+j*.132,L+.186*j,.098,.206,j%2?wood:0x633722);
   for(let j=0;j<12;j++)part(L*(j+.5)/12,3.159,.37,.065,.064,.619,0xb58358);
   if(i!==0){
    part(L*.5,.697,0,L,.093,.352,0x884729);
    part(L*.5,1.269,0,L,.101,.135,0x753a27);
    for(const s of [-1,1]){
     part(L*.5+s*.586,.503,0,.131,.366,.222,wood);
     part(L*.5+s*.721,.978,0,.081,.567,.092,wood)
    }
   }else{
    part(L*.5,2.892,.164,1.073,.447,.126,0x2e2924);
    for(const s of [-1,1])part(L*.5,2.892+.219*s,.232,1.08,.021,.028,gold);
    lettering('一亭',L*.5,2.894,.242,.759,.361,'#e8bd77');
    for(let k=0;k<2;k++)part(L*.5,.113+k*.069,.794-k*.187,2.103,.179+k*.159,.48,marble)
   }
   const lerp=(i,r,y,t)=>pt(i,r,y).map((v,k)=>v*(1-t)+pt(i+1,r,y)[k]*t);
   const sections=[[2.938,3.357],[2.843,3.451],[1.416,3.789],[.263,4.247],[0,4.36]];
   for(let j=1;j<sections.length;j++){
    const [r,h]=sections[j-1],[R,H]=sections[j];
    const a=pt(i,r,h),b=pt(i+1,r,h),c=pt(i+1,R,H),d=pt(i,R,H);
    tri(a,b,c,0x554e4a);if(R)tri(a,c,d,0x554e4a);
    stick(a,d,.087,ridge);
    if(R)for(let k=0;k<22;k++){
     const u=(k+.5)/22;
     stick(lerp(i,r,h,u),lerp(i,R,H,u),.039,[0x69615b,0x746e67,0x625a57][k%3])
    }
   }
  }
  function disc(r,y,h,k){
   const m=new T.Mesh(new T.CylinderGeometry(r,r,h,6,1,false,sector*.5),new T.MeshLambertMaterial({color:k}));
   m.position.y=y;m.castShadow=m.receiveShadow=true;roof.add(m)
  }
  disc(2.593,.183,.299,marble);disc(2.633,.352,.074,0xc9c2b6);
  disc(.307,4.31,.173,0x74675e);disc(.194,4.495,.213,ridge);disc(.141,4.664,.152,marble);
  const tubes=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,10),mat,woodwork.length);
  woodwork.forEach(([m,k],i)=>{tubes.setMatrixAt(i,m);tubes.setColorAt(i,C.setHex(k))});
  tubes.computeBoundingSphere();tubes.castShadow=tubes.receiveShadow=true;roof.add(tubes);
  const shell=new T.IcosahedronGeometry(1,2);
  const vertices=shell.attributes.position;
  for(const [u,v,w,h,d,col] of geoSamples){
   const point=i=>{
    const x=vertices.getX(i),y=vertices.getY(i),z=vertices.getZ(i);
    const r=1+.111*Math.sin(7*x+3*z+u)*Math.cos(6*y+2*z+v);
    return [u+w*x*r,.188+h*(y*r+.33),v+d*z*r]
   };
   for(let i=0;i<vertices.count;i+=3){
    const a=point(i),b=point(i+1),c=point(i+2);
    tri(a,b,c,new T.Color(col).multiplyScalar(.65+.34*a[1]+.13*Math.cos(i*76+u)).getHex())
   }
  }
  shell.dispose();
  const mesh=new T.BufferGeometry();
  mesh.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  mesh.setAttribute('color',new T.Float32BufferAttribute(color,3));mesh.computeVertexNormals();
  const rocks=new T.Mesh(mesh,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  rocks.castShadow=rocks.receiveShadow=true;roof.add(rocks);
  return roof
 }
 const yiting=geology();
 // Keep ribbon windows on the city glass shader to catch the same sky as nearby halls.
 const g=new T.BufferGeometry(),n=glass.length/3;
 g.setAttribute('position',new T.Float32BufferAttribute(glass,3));g.setAttribute('color',new T.Float32BufferAttribute(directions,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
 g.setAttribute('mask',new T.BufferAttribute(new Uint8Array(n).fill(14),1));g.setAttribute('occ',new T.BufferAttribute(new Uint8Array(rooms),1,true));
 g.computeVertexNormals();g.computeBoundingSphere();
 const city=scene.children.find(m=>m.isMesh&&m.material?.isMeshPhongMaterial&&m.material.customProgramCacheKey()==='campus');
 const curtain=new T.Mesh(g,city?.material||new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}));
 curtain.name='教学楼 · 连廊与窗玻璃';curtain.receiveShadow=true;group.add(curtain);
 for(let key of [false,true]){
   const items=parts.filter(p=>p[2]===key);
   if(!items.length)continue;
   const m=new T.InstancedMesh(cube,mat,items.length);m.name=key?'教学楼 · 陶板接缝及五金':'教学楼 · 陶板、铝窗与连廊';
   for(let i=0;i<items.length;i++){m.setMatrixAt(i,M.set(...items[i][0]));m.setColorAt(i,C.setHex(items[i][1]))}
   m.computeBoundingSphere();m.receiveShadow=true;m.castShadow=!key;group.add(m);m.userData.sixFine=key
 }
 return {update(x,z,bird,quality){
   const dist=(x-Math.max(103,Math.min(327,x)))**2+(z-272)**2;
   group.visible=bird||dist<(quality==='high'?940:396)**2;
   yiting.visible=group.visible;
   for(let m of group.children)if(m.userData.sixFine)m.visible=!bird&&dist<154**2
 }}
}
