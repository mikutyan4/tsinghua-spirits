'use strict';
// Approximate location on the wooded rise west of the Auditorium.
// https://www.tsinghua.edu.cn/info/1360/1392.htm
// https://www.tsinghua.edu.cn/info/1966/76622.htm
// Roof silhouette, colours, column and bell proportions from the school's album:
// https://gmba.sem.tsinghua.edu.cn/images/Tsinghua_University_Campus_Life_Photo_Album.pdf#page=15
const createWenting=(T,scene,height,freeGround)=>{
 const tx=-198,tz=166,angle=Math.atan2(13.5,4.8);
 const {sin,cos,abs,max,min,PI}=Math,c=cos(angle),s=sin(angle),hex=PI/3,k=cos(hex/2);
 const base=height(tx,tz)-1.65,top=1.278,edge=2.29,run=.4,end=edge+9*run;
 const radial=(x,z)=>max(abs(z),k*abs(x)+.5*abs(z));
 const world=(u,v)=>[tx+c*u+s*v,tz-s*u+c*v];
 const site={name:'闻亭',detail:'大礼堂西北侧，校河南岸的小山上。',x:-184.5,z:170.8,tx,tz,elevation:3.62,half:5.3,vfov:45};
 if(freeGround&&!freeGround(site.x,site.z))for(const r of [14.8,13.9,15.3,13.4]){
  const [x,z]=world(0,r);
  if(freeGround(x,z)){site.x=x;site.z=z;break}
 }
 function bank(r){
  return (top-.128)*min(1,max(0,(end-r)/(end-edge)))
 }
 function deck(x,z){
  const dx=x-tx,dz=z-tz;
  if(abs(dx)>7||abs(dz)>7)return null;
  const u=dx*c-dz*s,v=abs(dx*s+dz*c),r=radial(u,v);
  if(r>end)return null;
  if(r<=edge)return base+top;
  if(abs(u)<1.07&&v>edge)return base+top*(9-Math.floor((v-edge)/run))/9;
  return base+bank(r)
 }
 function blocked(x,z){
  const dx=x-tx,dz=z-tz;
  if(abs(dx)>7||abs(dz)>7)return false;
  const u=dx*c-dz*s,v=dx*s+dz*c,U=abs(u),V=abs(v);
  // Bell, stone tablet, and the four railings. Both stairs open onto the
  // deck and the space between the bell and the benches is navigable.
  if(u*u+v*v<.986*.986||abs(u-2.27)<.98&&abs(v-5.46)<.48)return true;
  if(abs(U-1.14)<.4&&abs(V-2.28*k)<.37)return true;
  return abs(k*U+.5*V-2.28*k)<.369&&abs(.5*U-k*V)<1.43
 }

 let root,detail;
 function build(){
  const V=T.Vector3;
  root=new T.Group();root.name='闻亭';root.position.set(tx,base,tz);root.rotation.y=angle;
  detail=new T.Group();detail.name='闻亭 · 彩枋、瓦垄与钟饰';root.add(detail);
  scene.add(root);
  const red=0xa33427,scarlet=0xc14230,brown=0x652c21,blue=0x214865,jade=0x23685e,
   green=0x338671,gold=0xd9b056,ivory=0xddcc97,stone=0xaba698,grey=0x858277,slate=0x535657;
  const batches=new Map(),cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,7,1,true),
   bead=new T.SphereGeometry(1,7,4),flower=new T.OctahedronGeometry(1),
   axis=new V(0,1,0),m=new T.Matrix4(),face=new T.Matrix4();
  function turn(a){face.makeRotationY(a)}
  function add(g,col,near=false){
   const parent=near?detail:root;
   if(!batches.has(g))batches.set(g,new Map());
   const sets=batches.get(g);
   if(!sets.has(parent))sets.set(parent,[]);
   sets.get(parent).push([m.clone().premultiply(face),col])
  }
  function box(x,y,z,w,h,d,col,roll=0,near=false){
   m.makeRotationZ(roll).scale(new V(w,h,d)).setPosition(x,y,z);
   add(cube,col,near)
  }
  function dot(x,y,z,r,col,near=false){
   m.makeScale(r,r,r).setPosition(x,y,z);add(bead,col,near)
  }
  function rod(a,b,r,col,near=false){
   const v=new V(...a),w=new V(...b),dir=w.clone().sub(v);
   m.compose(v.lerp(w,.5),new T.Quaternion().setFromUnitVectors(axis,dir.clone().normalize()),new V(r,dir.length(),r));
   add(tube,col,near)
  }
  function mesh(name,g,col,near=false,extra={}){
   const mat=new T.MeshPhongMaterial({color:col,shininess:14,...extra});
   const o=new T.Mesh(g,mat);o.name=name;o.castShadow=o.receiveShadow=true;
   (near?detail:root).add(o);return o
  }
  function lathe(name,profile,col,extra){
   return mesh(name,new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),48),col,false,extra)
  }
  // Grassy hexagonal knoll. The mesh, steps and walking surface share the
  // same section. Sparse tufts break up its outline without covering steps.
  let seed=10331;
  function random(){return (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296}
  function patch(name,pos,colors,idx,near){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   g.setIndex(idx);g.computeVertexNormals();
   return mesh(name,g,0xffffff,near,{vertexColors:true,side:T.DoubleSide})
  }
  const grass=[],pigment=[],soil=[],blades=[],tips=[],clumps=[];
  for(let f=0;f<6;f++){
   const a=f*hex;
   for(let i=0;i<=15;i++)for(let j=0;j<=32;j++){
    const r=edge-.18+(end-edge+.36)*i/15,x=(j/32-.5)*r/k;
    const n=grass.length/3;
    grass.push(x*cos(a)+r*sin(a),bank(r)-(i===15?.128:0),r*cos(a)-x*sin(a));
    const color=new T.Color(0x77803d).multiplyScalar(.45+i*.023+random()*.38);
    pigment.push(color.r,color.g,color.b);
    if(i&&j)soil.push(n-34,n-1,n,n-34,n,n-33)
   }
   for(let i=0;i<395;i++){
    const r=2.48+random()*3.32,x=(random()-.5)*r/k;
    if(f%3===0&&abs(x)<1.17)continue;
    const u=x*cos(a)+r*sin(a),v=r*cos(a)-x*sin(a),y=bank(r)-.025;
    const h=.094+random()*.169,l=blades.length/3;
    for(let j=0;j<3;j++){
     const b=j*2.094+3*random(),w=.012+random()*.026;
     blades.push(u+w*cos(b),y,v+w*sin(b),u-w*cos(b),y,v-w*sin(b),u+h*.55*sin(b),y+h,v-h*.55*cos(b));
     tips.push(.064,.085,.017,.064,.085,.017,.16+random()*.2,.235+random()*.15,.059);
     clumps.push(l+3*j,l+3*j+1,l+3*j+2)
    }
    if(i%8===0&&r<5.2){
     const amber=i%3?0xf4c347:0xfcd784;
     for(let j=0;j<4;j++){
      const b=j*1.571+random(),d=.08+random()*.113;
      const n=blades.length/3,tipY=y+d+.08;
      blades.push(u-.017,y,v,u+.017,y,v,u+.075*sin(b),tipY,v+.075*cos(b));
      tips.push(.05,.071,.01,.065,.092,.018,.179,.186,.059);
      clumps.push(n,n+1,n+2);
      m.makeScale(.029,.022,.029).setPosition(u+.075*sin(b),tipY,v+.075*cos(b));add(flower,amber,true)
     }
    }
   }
  }
  patch('友山 · 草坡',grass,pigment,soil,false);
  patch('坡地细草',blades,tips,clumps,true).castShadow=false;
  const platform=mesh('六角石台',new T.CylinderGeometry(edge/k,edge/k,.34,6,1,false,hex/2),stone);
  platform.position.y=top-.17;
  const rim=mesh('压沿石',new T.CylinderGeometry((edge+.026)/k,(edge+.026)/k,.089,6,1,false,hex/2),0xc7c1b1);
  rim.position.y=top-.045;
  for(const sign of [-1,1])for(let i=0;i<9;i++){
   const z=sign*(edge+(i+.5)*run),h=top*(9-i)/9;
   box(0,h-.134,z,2.14,.267,run-.003,[0xa49f93,0xb3aea2,0xbeb7ab][i%3]);
   box(0,h-.02,z+sign*.167,2.15,.038,.08,0xc6c0b3,0,true);
   for(const side of [-1,1])box(side*.988,h-.071,z,.158,.206,.394,grey)
  }
  // Six vermilion posts with turned bases, painted beams and green seats.
  const column=new T.CylinderGeometry(.138,.153,2.945,20);
  const shoe=new T.LatheGeometry([[.221,0],[.221,.105],[.238,.131],[.217,.176],[.177,.208],[.164,.25],[0,.25]]
   .map(([r,h])=>new T.Vector2(r,h)),20);
  const z0=2.28*k;
  for(let f=0;f<6;f++){
   turn(f*hex);
   const x0=1.14;
   m.makeTranslation(x0,top+1.614,z0);add(column,red);
   m.makeTranslation(x0,top,z0);add(shoe,grey);
   if(f%3){
    box(0,top+.412,z0,2.25,.137,.385,green);
    box(0,top+.288,z0,2.18,.111,.223,jade);
    box(0,top+.865,z0,2.175,.097,.153,green);
    for(let j=-4;j<=4;j++){
     box(j*.212,top+.643,z0,.047,.375,.065,jade,0,true);
     box(j*.212,top+.152,z0,.077,.29,.083,jade)
    }
   }
   box(0,top+2.784,z0,2.28,.28,.22,blue);
   for(const v of [-1,1]){
    box(0,top+2.784+v*.158,z0,2.3,.065,.265,jade);
    box(0,top+2.784+v*.114,z0+.119,2.03,.019,.019,ivory,0,true);
    // Stepped diagonal supports and painted corbels under each eave.
    box(v*.891,top+2.422,z0,.704,.136,.135,green,-v*.766);
    box(v*.886,top+2.422,z0+.072,.549,.034,.017,ivory,-v*.766,true);
    box(v*.887,top+2.522,z0+.074,.383,.109,.071,blue);
    for(let j=0;j<4;j++){
     box(v*(1.11+.084*j),top+2.892+.108*j,z0+.152*j,.45+.052*j,.116,.38,[jade,blue,green,red][j]);
     box(v*(1.11+.084*j),top+2.922+.108*j,z0+.152*j,.464+.052*j,.021,.396,ivory,0,true)
    }
   }
   for(let j=-3;j<=3;j++){
    box(.268*j,top+2.784,z0+.121,.142,.142,.024,gold,PI/4,true);
    box(.268*j,top+2.784,z0+.139,.094,.094,.019,jade,PI/4,true)
   }
   rod([0,top+3.032,0],[x0,top+3.032,z0],.137,scarlet);
   box(0,top+3.003,z0+.228,2.72,.169,.374,red)
  }
  // Each roof face curves both radially and across its eave. Tile ribs
  // follow the same surface as the main roof and thick painted soffit.
  const roof=[],roofCols=[],tris=[];
  function tile(t,u){
   const r=.092+4.016*t;
   return [r*u*.5,top+3.376+2.016*(1-t)**2.21+.534*t**3*u**4,r*k]
  }
  for(let f=0;f<6;f++){
   turn(f*hex);
   for(let i=0;i<=10;i++)for(let j=0;j<=24;j++){
    const u=j/12-1,t=i/10,p=tile(t,u),n=roof.length/3;
    const point=new V(...p).applyMatrix4(face),clr=new T.Color(j%2?0x5b5e5e:0x494e50);
    roof.push(point.x,point.y,point.z,point.x,point.y-.164,point.z);
    roofCols.push(clr.r,clr.g,clr.b,.25,.036,.021);
    if(i&&j)tris.push(n-52,n-2,n,n-52,n,n-50,n-51,n+1,n-1,n-51,n-49,n+1);
    if(i===10&&j)tris.push(n-2,n-1,n,n,n-1,n+1);
    if(!i)continue;
    const back=tile(t-.1,u);
    if(j===0)rod(back,p,.102,0x444848);
    if(j>0&&j<24&&i>2)rod(back,p,.044,0x596063,true);
    if(i===10){
     if(j>0){
      const left=tile(1,u-1/12);
      rod([p[0],p[1]-.114,p[2]],[left[0],left[1]-.114,left[2]],.072,jade);
      rod([p[0],p[1]-.194,p[2]],[left[0],left[1]-.194,left[2]],.032,blue,true)
     }
     dot(...p,.067,slate,true);
     dot(p[0],p[1],p[2]+.046,.032,0x83847c,true);
     if(j%2===1){
      const end=tile(.974,u);
      rod([.622*end[0],top+2.903,z0],[end[0],end[1]-.18,end[2]],.067,scarlet);
      dot(end[0],end[1]-.18,end[2],.056,ivory,true)
     }
    }
   }
   const tip=tile(1,-1);
   const [x,y,z]=tip;
   rod(tip,[x-.087,y+.173,z+.148],.103,slate);
   rod([x-.087,y+.147,z+.148],[x-.164,y+.207,z+.281],.067,slate);
   dot(x-.087,y+.184,z+.148,.115,slate);
   rod([x-.087,y+.149,z+.148],[x-.044,y+.341,z+.076],.05,slate);
   for(let j=0;j<3;j++){
    const [u,h,v]=tile(.934-j*.064,-1);
    dot(u,h+.121,v,.074,grey,true);
    dot(u-.026,h+.182,v+.045,.052,slate,true)
   }
  }
  patch('六角攒尖 · 筒瓦飞檐',roof,roofCols,tris,false);
  lathe('宝顶',[[.28,6.32],[.287,6.55],[.39,6.604],[.392,6.699],[.198,6.743],[.181,6.832],
   [.264,6.924],[.224,7.035],[.155,7.109],[.107,7.165],[.12,7.209],[0,7.389]],0x484c4d);
  turn(0);
  // Turn the bell wall back inside at the lip to leave a hollow mouth.
  const bronze=0x816447,patina=0x635b42;
  lathe('闻亭大钟',[[.009,3.606],[.41,3.49],[.492,3.345],[.535,2.359],[.634,2.14],[.69,2.069],
   [.741,2.035],[.762,2.05],[.757,2.13],[.689,2.185],[.639,2.308],[.602,2.659],
   [.565,3.36],[.523,3.502],[.438,3.596],[.203,3.663],[.175,3.728],[0,3.728]],patina,
   {shininess:26,specular:0x5f4f38});
  for(const [y,r] of [[2.131,.742],[2.28,.651],[2.347,.635],[2.694,.602],[3.204,.574],[3.332,.565],[3.493,.524]]){
   const o=mesh('铜钟弦纹',new T.TorusGeometry(r,.018,6,44),bronze,true);
   o.rotation.x=PI/2;o.position.y=y
  }
  for(let j=0;j<20;j++){
   turn(j*PI/10);
   rod([0,2.354,.637],[0,2.69,.602],.012,bronze,true);
   rod([0,2.69,.602],[0,3.333,.57],.012,bronze,true);
   dot(.084,3.267,.571,.029,bronze,true);
   for(const sign of [-1,1])rod([0,2.164,.708],[sign*.107,2.279,.639],.019,bronze,true);
   for(let n=0;n<6;n++){
    const y=2.777+n*.066,z=.598-(y-2.77)*.055;
    box(.087,y,z,.023+random()*.036,.016,.013,bronze,random()-.5,true)
   }
  }
  turn(0);
  mesh('钟钮',new T.TorusGeometry(.181,.045,9,30),bronze).position.y=3.81;
  rod([0,3.91,0],[0,4.454,0],.059,0x403429);
  box(0,4.302,0,4.33,.194,.256,brown);

  function inscription(name,x,y,z,w,h,draw){
   if(typeof document==='undefined')return;
   const canvas=document.createElement('canvas');canvas.width=768;canvas.height=Math.round(768*h/w);
   const ctx=canvas.getContext('2d');
   ctx.textAlign='center';ctx.textBaseline='middle';
   draw((txt,v,size,color)=>{
    ctx.font='bold '+Math.round(size*canvas.height/h)+'px "STKaiti","KaiTi","Noto Serif CJK SC","Songti SC",serif';
    ctx.fillStyle=color;ctx.fillText(txt,canvas.width/2,v*canvas.height/h,canvas.width*.956)
   });
   const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
   const o=mesh(name,new T.PlaneGeometry(w,h),0xffffff,true,{map,transparent:true,depthWrite:false});
   o.position.set(x,y,z);o.castShadow=false
  }
  box(0,3.868,2.173,1.27,.593,.099,brown);
  box(0,3.868,2.232,1.204,.543,.026,gold);
  box(0,3.868,2.25,1.16,.501,.026,0x14202c);
  inscription('闻亭匾额',0,3.868,2.268,1.138,.495,t=>t('亭  聞',.257,.391,'#fff0c6'));
  box(2.27,.192,5.46,1.702,.32,.736,grey);
  box(2.27,.329,5.46,1.562,.17,.526,stone);
  box(2.27,.905,5.46,1.472,1.129,.239,0xbebbac);
  box(2.27,.917,5.584,1.37,1.004,.018,0xccc8b8);
  inscription('闻亭介绍',2.27,.922,5.599,1.334,.96,t=>{
   t('闻  亭',.161,.177,'#164b42');
   t('这里原是清华园的钟亭。',.36,.096,'#244f47');
   t('大钟曾为师生报时。',.489,.096,'#244f47');
   t('为纪念闻一多先生，',.618,.096,'#244f47');
   t('重建后取名“闻亭”。',.747,.096,'#244f47')
  });
  // Keep the detailed roof and ornament inexpensive even on a phone.
  const material=new T.MeshPhongMaterial({shininess:13});
  for(const [geo,sets] of batches)for(const [parent,items] of sets){
   const batch=new T.InstancedMesh(geo,material,items.length);
   items.forEach(([mat,col],i)=>{batch.setMatrixAt(i,mat);batch.setColorAt(i,new T.Color(col))});
   batch.castShadow=batch.receiveShadow=true;batch.computeBoundingSphere();parent.add(batch)
  }
 }
 function update(x,z,bird){
  const d=(x-tx)**2+(z-tz)**2,show=!bird&&d<285**2;
  if(!root&&show)build();
  if(root){root.visible=show;detail.visible=d<85**2}
 }
 return {sites:[site],blocked,deck,update}
};
if(typeof module!=='undefined'&&module.exports)module.exports=createWenting;
