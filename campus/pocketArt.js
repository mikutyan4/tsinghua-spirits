'use strict';
// Coordinates projected from OSM nodes, listed in docs/fieldwork.md.
// Local +Z is the inscription side. The less documented garden pieces use
// interpretations of the exhibition catalogue, not survey meshes.
const GardenWorks=[
 ['毕业生',612.2,-477,.12,1.4,.68],['旅程',582.5,-483.9,.04,2.42,1.35],
 ['开放的内在空间 Ⅱ',565.1,-503.5,-.24,1.92,.58],['无限',511.8,-513.4,-.45,1.12,1.12],
 ['精神不倒',531.7,-483.6,.31,.78,.69],['接力者',499.9,-486.6,.25,1.24,.55],
 ['幸福之环',509.3,-502.4,.24,1.42,.55],['线条',474.8,-494.4,-.38,1,.6],
 ['天空',470.7,-472.2,.18,1.24,1.06],['世界',435.2,-468.5,.45,1.14,1.14],
 ['同步',422.9,-435.1,.28,1.24,.64],['三轮车',445.5,-442.9,.22,1.21,.81],
 ['Flying Mind',476.4,-445.9,.56,1.55,.57],['伫',512.5,-455.7,-.25,.56,.65],
 ['抓鱼',602.6,-468.5,-.28,.87,.47],['曲溜拐弯',603.1,-458.7,-.35,1.16,.56],
 ['弧线',613.8,-456.4,.22,1.13,.57],['弯裂的石墙',569.7,-451.8,.28,1.91,.52],
 ['空中楼阁',591,-458.9,.71,1.16,.84],
 ['智者乐水，仁者乐山',-72.4,234,-.12,1.82,.68],['孺子牛',517.1,704.6,.22,1.71,.76],
 ['擎天柱',538.8,203.7,0,2.1,1.48]
];
function createPocketArt(T,scene,height){
 const V=(...a)=>new T.Vector3(...a),tau=Math.PI*2,{sin,cos}=Math;
 const metal=0xb2bdc1,stone=0xc2b5a5,marble=0xe7e1d4,bronze=0x665342,verdigris=0x46655a;
 const solid=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const sheen=new T.MeshPhongMaterial({vertexColors:true,specular:0x88877e,shininess:40,side:T.DoubleSide});
 const boxGeo=new T.BoxGeometry(1,1,1),rockGeo=new T.DodecahedronGeometry(1,1),ballGeo=new T.SphereGeometry(1,14,9);
 function create([name,x,z,yaw,w,d],id){
  const root=new T.Group();
  root.name='校园雕塑 · '+name;root.position.set(x,height(x,z)-1.65,z);root.rotation.y=yaw;
  const batches=[[],[]],colors=[[],[]],normals=[[],[]],axis=V(0,1,0);
  // Batch per work, with separate specular response for polished steel.
  function add(geo,tint,pos,scale,rot,gloss=false,rough=false){
   const q=new T.Quaternion();
   if(rot?.isQuaternion)q.copy(rot);else if(rot)q.setFromEuler(new T.Euler(...rot));
   const m=new T.Matrix4().compose(V(...pos),q,V(...scale)),nm=new T.Matrix3().getNormalMatrix(m);
   const n=+gloss,col=new T.Color(tint),p=geo.attributes.position,v=V(),a=V();
   for(let i=0;i<(geo.index?.count??p.count);i++){
    const k=geo.index?geo.index.getX(i):i;
    v.fromBufferAttribute(p,k);a.fromBufferAttribute(geo.attributes.normal,k).applyNormalMatrix(nm);
    const wave=sin(17*v.x+11*v.y)*cos(19*v.z-7*v.x);
    if(rough)v.multiplyScalar(1+.09*wave);
    v.applyMatrix4(m);batches[n].push(v.x,v.y,v.z);normals[n].push(a.x,a.y,a.z);
    const light=(rough?1+.22*wave:1)*(gloss?.87+.26*a.y+.1*sin(8*a.y):1);
    colors[n].push(col.r*light,col.g*light,col.b*light)
   }
  }
  const block=(t,x,y,z,w,h,d,r)=>add(boxGeo,t,[x,y,z],[w,h,d],r,t===metal);
  const lump=(t,x,y,z,w,h,d,r)=>add(rockGeo,t,[x,y,z],[w,h,d],r,false,true);
  const oval=(t,x,y,z,w,h,d,r)=>add(ballGeo,t,[x,y,z],[w,h,d],r,t===metal);
  function rod(t,a,b,r,r2=r){
   const u=V(...a),v=V(...b),m=u.clone().lerp(v,.5),dir=v.clone().sub(u);
   const g=new T.CylinderGeometry(r2,r,dir.length(),10);
   add(g,t,m.toArray(),[1,1,1],new T.Quaternion().setFromUnitVectors(axis,dir.normalize()),t===metal)
  }
  function pipe(t,r,points,closed=false){
   const path=new T.CatmullRomCurve3(points.map(p=>V(...p)),closed);
   add(new T.TubeGeometry(path,Math.max(22,points.length*4),r,9,closed),t,[0,0,0],[1,1,1],null,t===metal)
  }
  function ring(t,x,y,z,r,b,rx=0,ry=0){
   add(new T.TorusGeometry(r,b,9,46),t,[x,y,z],[1,1,1],[rx,ry,0],t===metal)
  }
  function slab(t,points,depth,z){
   const g=new T.ExtrudeGeometry(new T.Shape(points.map(p=>new T.Vector2(...p))),
     {depth,bevelThickness:.02,bevelSize:.02,bevelSegments:1});
   add(g,t,[0,0,z-depth/2],[1,1,1],null,t===metal)
  }
  function lettering(x,y,z,w,h,angle,ink,caption){
   if(typeof document==='undefined')return;
   const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);
   const ctx=c.getContext('2d');ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.font='bold '+Math.round(c.height*.7)+'px "Kaiti SC","KaiTi",serif';
   ctx.fillText(caption,256,c.height*.53,495);
   const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
   const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));
   o.position.set(x,y,z);o.rotation.x=angle;root.add(o)
  }
  if(id<19){
   block(0x968e83,0,.043,0,2*w,.16,2*d);
   block(0xbbb5aa,w*.63,.17,d+.27,.63,.4,.43);
   block(0x474843,w*.63,.395,d+.29,.62,.216,.038,[-.94,0,0]);
   lettering(w*.63,.414,d+.308,.56,.153,-.94,'#fff5db',name)
  }
  switch(name){
   case '旅程':{
    // Van Alstine, Passage. The half-pipe changes both radius and roll
    // along its length. The lip and cut edges have their own thickness.
    slab(0x737573,[[-2.1,.13],[-2.12,1.32],[-1.17,1.95],[.16,1.48],[1.98,.16]],1.6,-.17);
    slab(0x989891,[[-1.85,.15],[-.67,1.84],[1.95,.15]],.75,.64);
    const g=new T.BufferGeometry(),pos=[],idx=[],n=24;
    for(let i=0;i<=16;i++)for(let layer=0;layer<2;layer++)for(let j=0;j<=n;j++){
     const t=i/16,a=(j/n-.5)*3.32+.18-.43*t,r=.36+.52*t-.062*layer;
     pos.push(-2.51+5.02*t-.34*r*cos(a),2.83-1.36*t-r*cos(a),-.1+.54*t+r*sin(a));
     const k=pos.length/3-1,b=k-2*(n+1),a0=k-n-1;
     if(i&&j)idx.push(k,b,b-1,k,b-1,k-1);
     if(layer&&i&&(j===0||j===n))idx.push(k,a0,b,b,a0,a0-2*(n+1));
     if(layer&&j&&(i===0||i===16))idx.push(k,k-1,a0,a0,a0-1,k-1)
    }
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
    add(g,0xb85826,[0,0,0],[1,1,1]);break
   }
   case '三轮车':
    for(const [u,y,v,r] of [[-.68,.58,-.48,.33],[-.68,.58,.48,.33],[.66,.74,0,.49]]){
     ring(stone,u,y,v,r,.13);
     for(let i=0;i<4;i++)rod(marble,[u,y,v],[u+r*cos(i*tau/4),y+r*sin(i*tau/4),v],.058)
    }
    rod(stone,[-.68,.58,-.52],[-.68,.58,.52],.125);
    rod(stone,[-.68,.58,0],[.41,1.21,0],.152);rod(stone,[.66,.71,0],[.32,1.82,0],.095);
    rod(stone,[.32,1.82,-.56],[.32,1.82,.56],.095);
    rod(stone,[-.21,.71,0],[-.36,1.22,0],.105);oval(marble,-.38,1.19,0,.36,.1,.25);break;
   case '开放的内在空间 Ⅱ':
    for(const h of [.38,1.7])block(marble,0,h,0,3.8,.28,1.04);
    for(let i=-7;i<=7;i++){
     block(marble,i*.241,1,0,.11,1.32,.76+.31*cos(i),[0,.32*sin(i*3),0]);
     if(i%2)block(stone,i*.23,1.1,.36,.09,1.77,.19)
    }break;
   case '无限':
    for(let i=0;i<9;i++)ring(i%3?metal:0x8e6650,0,1.24,0,1.02,.093,.47*sin(i),i*.35);
    break;
   case '幸福之环':
    ring(metal,0,1.46,0,1.18,.173);
    for(const s of [-1,1]){
     oval(metal,s*.88,1.51+s*.76,0,.23,.64,.27,[0,0,.69]);
     rod(metal,[s*1.09,1.51+s*.41,0],[s*1.4,1.51+s*.07,0],.18,.045);
     oval(metal,1.36*s,1.51+s*.11,0,.105,.11,.36)
    }break;
   case '世界':
    for(let i=-2;i<=2;i++)ring(verdigris,0,1.24+i*.39,0,Math.sqrt(1.08-i*i*.152),.075,Math.PI/2);
    for(let i=0;i<4;i++)ring(bronze,0,1.24,0,1.045,.079,0,i*.785);
    break;
   case '天空':
    rod(marble,[0,.12,0],[0,.95,0],.91,.66);
    ring(stone,0,1.62,0,.97,.233,0,.27);break;
   case '曲溜拐弯':
    pipe(0xa35331,.19,[[-.89,.14,0],[-.93,2.4,.22],[.71,2.51,-.23],[.28,1.61,0],[-.25,1.13,0],[.83,.86,.11],[1,.14,0]]);break;
   case '线条':
   case '弧线':
    for(let s=-2;s<=2;s++){
     const r=.17*s;
     pipe(name==='弧线'?metal:0x965638,.08,[[r,.13,r],[r+.62,.94,r*.6],[r-.39,2.35,-r],[r+.42,3.22+s*.12,r]])
    }break;
   case '空中楼阁':
    for(let i=0;i<5;i++){
     const d=1.49-i*.13;
     block(stone,0,.23+i*.55,0,d,.13,d,[0,i*.19,0]);
     for(const a of [-1,1])for(const b of [-1,1])block(bronze,a*d*.31,.55+i*.55,b*d*.31,.13,.63,.13)
    }
    block(stone,0,3,0,1.33,.21,1.33);break;
   case '弯裂的石墙':
    for(let i=-6;i<=6;i++)if(i){
     const k=Math.abs(i);
     block(stone,.29*i,.96+.08*cos(i),.014*i*i-.24,.289,1.91+.16*cos(i),.48,[0,-i*.087,-.06*Math.sign(i)])
    }break;
   case 'Flying Mind':
    lump(stone,0,.94,0,.57,1.02,.54);
    for(const s of [-1,1])for(let j=0;j<4;j++)
     oval(marble,s*(.69+.11*j),1.32+j*.24,0,.77,.19,.16,[0,0,s*(.31+.09*j)]);
    break;
   case '抓鱼':
    for(const s of [-1,1]){
     oval(bronze,.31*s,1.1,0,.275,.82,.28,[0,0,-s*.39]);
     oval(verdigris,.56*s,1.87,0,.37,.15,.13,[0,0,-s*.45]);
     rod(bronze,[.2*s,.18,0],[s*.13,.52,0],.13)
    }break;
   default:makeFigure(name)
  }
  function makeFigure(title){
   if(title==='孺子牛'){
    // A low, broad, split-faced granite block. Keep a flatter face for the inscription.
    rod(0xb3aba1,[0,-.07,0],[0,.1,0],1.92,1.87);
    const t=0xc9bcb2;
    slab(t,[[-1.36,.11],[-1.48,1],[-1.19,1.65],[-.85,1.78],[1.17,1.56],[1.45,1.23],[1.54,.38],[1.19,.12]],1.15,0);
    for(let i=0;i<11;i++)lump(t,i*.22-1.03,1.39-.012*i,-.12,.39,.42-.01*i,.56);
    oval(t,-1.42,1.37,0,.59,.385,.52,[0,0,-.4]);
    lump(t,-1.86,1.49,0,.275,.245,.361);
    for(const s of [-1,1]){
     rod(t,[-1.34,1.57,s*.38],[-1.43,1.87,s*.53],.142,.085);
     rod(t,[-1.43,1.87,s*.53],[-1.52,2.19,s*.53],.085,.005);
     oval(0x8e7d72,-1.64,1.53,s*.456,.056,.041,.025)
    }
    lettering(0,.82,.604,1.69,.61,0,'#872633','孺 子 牛');return
   }
   if(title==='智者乐水，仁者乐山'){
    const t=0xbb8971;
    slab(t,[[-1.7,.02],[-1.03,1.27],[-.47,1.14],[-.72,.02]],.81,0);
    slab(0xd7a189,[[-1.12,1.26],[.09,2.49],[-.28,1.13],[-.73,.78]],.9,0);
    slab(t,[[-.84,1.54],[-.81,2.48],[.16,3.72],[.09,2.5]],.75,-.05);
    for(let i=-1;i<=1;i++){
     const k=i*.185;
     pipe(metal,.094,[[0,2.84+k,0],[.48,2.63+k,0],[.83+k,2.12,0],[.86+k,1.7,0],[1.26+k,1.19,0],[1.48+k,.05,0]])
    }
    block(0x98968e,.26,.157,.84,.96,.34,.32);
    block(marble,.26,.356,.886,1,.38,.057,[-.76,0,0]);
    lettering(.26,.38,.911,.93,.154,-.76,'#393938','智者乐水  仁者乐山');
    return
   }
   if(title==='擎天柱'){
    for(let i=0;i<16;i++){
     const a=i*tau/16;
     lump(0x93816c,2.21*cos(a),.16,1.5*sin(a),.54,.43,.58)
    }
    for(let j=-1;j<=1;j++){
     const b=j===-1?27:j===1?23:16;
     for(let i=0;i<b;i++){
      const k=i/b,r=.48+.33*sin(k*3.4)+.13*cos(i*4.4);
      lump(0x9d8063,.61*j+.16*cos(i*.38+j),.23+i*.236,j===0?.49:0,r,.52,r*.91,[.11*i,0,.5*sin(i*2.2)]);
      lump(0xb89977,.71*j+.24*sin(i*3),.25+i*.234,j===0?.88:.47,.46,.17,.26,[0,.15*i,.66*j])
     }
    }return
   }
   const run=title==='接力者',graduates=title==='毕业生',sync=title==='同步',still=title==='伫';
   const t=graduates?metal:sync?0x91734b:still?verdigris:bronze;
   const count=graduates?3:sync?2:1;
   for(let n=0;n<count;n++){
    const x=(n-(count-1)/2)*(sync?1.13:.81),y=graduates?1.85+.29*sin(n*4):run?1.69:still?2.21:2.39;
    const lean=run?.39:sync?(n?-.21:.21):0;
    for(const s of [-1,1]){
     const knee=x+s*(run?.45:.18),hip=[x+s*.11,y*.46,0];
     rod(t,hip,[knee,y*.29,0],.14,.1);
     rod(t,[knee,y*.29,0],[knee-(run?.49:0),s>0||!run?.13:.37,0],.1,.084);
     const shoulder=[x+lean+.19*s,y*.79,0],elbow=[x+lean+.41*s,y*(s>0&&run?.84:.61),.07];
     rod(t,shoulder,elbow,.105,.08);
     rod(t,elbow,[x+lean+(run?.79:graduates?.48:.32)*s,y*(run?.84:graduates?.93:sync?.65:.48),.18],.08,.054)
    }
    rod(t,[x,y*.42,0],[x+lean,y*.84,0],graduates?.36:.18,.277);
    lump(t,x+lean,y*.945,0,.174,.228,.184);
    if(graduates)block(t,x+lean,y*1.05,0,.45,.045,.45,[0,.8,0]);
    if(run)rod(t,[x+1.17,1.37,.18],[x+1.31,1.79,.18],.034);
    if(title==='精神不倒')lump(t,x,y*.8,0,.48,.44,.34)
   }
  }
  for(let i=0;i<2;i++){
   if(!batches[i].length)continue;
   const g=new T.BufferGeometry();
   for(const [k,v] of [['position',batches[i]],['color',colors[i]],['normal',normals[i]]])
    g.setAttribute(k,new T.Float32BufferAttribute(v,3));
   g.computeBoundingSphere();
   const mesh=new T.Mesh(g,i?sheen:solid);mesh.castShadow=mesh.receiveShadow=true;root.add(mesh)
  }
  scene.add(root);return root
 }
 const pieces=GardenWorks.map((row,i)=>({row,i,c:cos(row[3]),s:sin(row[3]),root:null}));
 return {
  blocked(x,z){
   for(const {row,c,s} of pieces){
    const u=x-row[1],v=z-row[2];
    if(Math.abs(u)>4||Math.abs(v)>4)continue;
    const a=u*c-v*s,b=u*s+v*c;
    if(Math.abs(a)<row[4]+.19&&Math.abs(b)<row[5]+.16)return true;
    if(row[0]===-72.4&&Math.abs(a-.26)<.69&&Math.abs(b-.84)<.4)return true;
    if(row[2]<0&&Math.abs(a-.63*row[4])<.45&&Math.abs(b-row[5]-.27)<.37)return true
   }
   return false
  },
  update(x,z,bird,quality){
   const max=quality==='high'?242:132;
   for(const p of pieces){
    const range=Math.hypot(x-p.row[1],z-p.row[2]),show=range<max||bird;
    if(show&&!p.root)p.root=create(p.row,p.i);
    if(p.root)p.root.visible=show
   }
  }
 }
}
if(typeof module!=='undefined'&&module.exports)module.exports={GardenWorks,createPocketArt};
