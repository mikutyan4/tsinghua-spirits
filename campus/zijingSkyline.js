'use strict';
// View north from the long straight: 8 and 11, then 9/12, 10/13 and W.
// The eave endpoints below come from campus.bin; use its roofs, walls,
// balconies and glass rather than adding a second shell. Field photographs:
// https://commons.wikimedia.org/wiki/File:Dormitory_area_of_Tsinghua_University_2.JPG
// https://www.tsinghua.edu.cn/info/1181/37782.htm
// https://k.sina.cn/article_1185526372_46a9b264001001ch1.html
// https://www.thsports.tsinghua.edu.cn/en/Facilities.htm
// https://commons.wikimedia.org/wiki/File:Dormitory_area_of_Tsinghua_University_4.JPG
const zijingEaves=[
 [8,225.71,-631.43,335.66,-636.44,22.55],
 [9,249.69,-679.16,333.98,-682.48,21.49],
 [10,272.16,-725.45,332.84,-728.41,19.65],
 [11,351.93,-636.67,459.06,-641.46,22.17],
 [12,349.05,-683.29,425.92,-686.98,21.87],
 [13,345.78,-727.79,392.09,-730.35,20.39]
];
function zijingBlock(x,z){
 if(z<-754||z>-628||x<222||x>462)return 0;
 for(const [id,x0,z0,x1,z1,depth] of zijingEaves){
  if(x>=x0-3&&x<=x1+2&&z>=z1-depth-3&&z<=z0+3)return id
 }
 return 0
}
function tintZijingSkyline(ps,co){
 // Colour bytes are in linear space. The old generic dorm shader overwrote
 // the white piers with orange bands; select plaster / brick by actual face.
 const plaster=[210,211,199,0],porcelain=[222,224,214,0],reveal=[154,160,155,0],
       brick=[99,33,21,5],warm=[131,47,29,5],slate=[30,38,44,0],aluminium=[85,98,100,0],
       limestone=[163,165,155,0],base=[52,53,51,0],concrete=[125,130,123,0],
       oldBrick=[107,39,23,5],stone=[181,180,161,0];
 for(let i=0,k=0;i<ps.length;i+=3,k+=4){
  const x=ps[i],z=ps[i+2];
  if(x<79||x>462||z>-306||z< -853)continue;
  const a=co[k],b=co[k+1],kind=co[k+3];
  if(z< -768&&x<412){
   // 14–17: the white folded towers behind the six low dormitories.
   if(kind===8)co.set(a===226?porcelain:plaster,k);
   else if(kind===0&&a===214&&b===200)co.set(limestone,k);
   else if(kind===0&&a===95&&b===114)co.set(aluminium,k);
   continue
  }
  const block=zijingBlock(x,z);
  if(block){
   if(kind===8)co.set(a===226?porcelain:reveal,k);
   else if(a===55&&b===72&&(kind===6||kind===7))co.set(slate,k);
   else if(kind===5&&a===122)co.set(block===8||block===11?brick:warm,k);
   else if(kind===0){
    if(a===214&&b===200)co.set(plaster,k);
    else if(a===74&&b===99)co.set(slate,k);
    else if(a===183&&b===177)co.set(limestone,k);
    else if(a===114&&b===128)co.set(aluminium,k);
    else if(a===104&&b===79)co.set(base,k);
    else if(a===106&&b===99)co.set(concrete,k)
   }
  }else if(x>115&&x<344&&z> -407&&z< -307&&kind===0){
   // The folded blocks south of the field have a brick envelope with
   // light bands, unlike the smooth ochre apartment template.
   if(a===173&&b===130||a===147&&b===111)co.set(oldBrick,k);
   else if(a===192&&b===144)co.set(stone,k);
   else if(a===104&&b===79)co.set(base,k);
   else if(a===90&&b===47||a===131&&b===69)co.set(slate,k)
  }
 }
}

function createZijingSkyline(T,scene,d){
 const panels=new Float32Array(d.panels),groups=[],cube=new T.BoxGeometry(),
       material=new T.MeshLambertMaterial(),colour=new T.Color();
 const chalk=0xe8e8de,silver=0xbec6c3,iron=0x48545b,slate=0x384046,cream=0xd5d3c6,
       red=0xa9563e,lightRed=0xb5614a,dark=0x364145;
 const rows=[[],[],[]];
 let X,Z,s,c;
 function set(x,z,angle){X=x;Z=z;s=Math.sin(angle);c=Math.cos(angle)}
 function box(lod,x,y,z,w,h,depth,tint,r=0){
  const a=Math.cos(r),b=Math.sin(r);
  const m=new T.Matrix4().set(
   c*a*w,-c*b*h,s*depth,X+c*x+s*z,
   b*w,a*h,0,y,
   -s*a*w,s*b*h,c*depth,Z-s*x+c*z,
   0,0,0,1);
  rows[lod].push([m,tint])
 }
 function finish(name,x,z,radius,detailRange){
  const group=new T.Group();group.name=name;scene.add(group);
  for(let n=0;n<rows.length;n++){
   const list=rows[n];if(!list.length)continue;
   const batch=new T.InstancedMesh(cube,material,list.length);
   batch.name=['檐口与分层','栏板与外机','百叶与五金'][n];
   list.forEach(([m,t],i)=>{batch.setMatrixAt(i,m);batch.setColorAt(i,colour.setHex(t))});
   batch.userData.lod=n;batch.receiveShadow=true;batch.castShadow=n===0;
   batch.computeBoundingSphere();group.add(batch);list.length=0
  }
  groups.push({group,x,z,radius,detailRange})
 }
 const linen=[0xbfcfd8,0x617984,0xdacec1,0xf3f1df,0x78748d,0x947871,0x596976];
 function northBay(panel){
  const x=panels[panel],y=panels[panel+1],z=panels[panel+2],angle=panels[panel+3],w=panels[panel+4];
  set(x,z,angle);
  const floor=Math.round((y-.95)/3.032),seed=Math.imul(1231+Math.round(x*3)+floor*17,0x9e3779b1)>>>0;
  if(!floor){
   // Bicycle parking under the first occupied floor. A dark inset, low
   // plinth and posts preserve the existing entrance and collision line.
   box(0,0,1.81,-1.49,w-.18,2.92,.18,0x343b3a);
   box(1,0,.96,.043,w-.18,.795,.07,0x535b59);
   for(const side of [-1,1])box(1,side*(w/2-.38),1.89,.031,.39,2.92,.37,cream);
  }else{
   // Each bay serves two rooms. Keep the vertical room divider and a
   // recessed laundry rail visible from the track, even at medium LOD.
   box(0,0,y+1.23,-.62,.155,2.02,1.43,cream);
   box(1,0,y+1.91,-.31,w-.44,.045,.045,silver);
   for(const side of [-1,1]){
    const value=seed>>>(side<0?0:14);
    if(value%5<2){
     const l=.63+((value>>>4)%7)*.058;
     box(1,side*(.72+(value%3)*.39),y+1.88-l*.5,-.288,.44+(value%3)*.12,l,.075,linen[(value>>>8)%linen.length],(value%8-4)*.012)
    }
   }
   // The condenser and shelf have separate edges and fronts. Their grilles
   // and brackets are culled independently on the far side of the field.
   const sign=seed%7===0?-1:1,unitX=(w/2-.58)*sign;
   box(1,unitX,y+1.56,-.113,.88,.575,.52,0xdddcd2);
   box(1,unitX-sign*.075,y+1.574,.152,.49,.451,.025,0x6b7778);
   box(1,unitX,y+1.208,-.13,.97,.101,.62,silver);
   for(let j=-3;j<=3;j++)box(2,unitX-sign*.075,y+1.575+j*.058,.174,.48,.02,.022,0xb8bfbc);
   for(const side of [-1,1])box(2,unitX+.336*side,y+1.169,-.236,.041,.113,.46,iron)
  }
  const tint=floor<3?red:chalk;
  box(0,0,y-.493,.028,w+.23,.223,.237,tint);
  box(0,0,y+.418,.042,w+.07,.113,.153,cream);
  box(1,0,y+.63,.085,w+.07,.057,.071,iron);
  for(let j=-4;j<=4;j++)box(2,j*w/8,y+.514,.08,.034,.21,.032,iron);
  if(floor===6){
   // The dormer on campus.bin has only three polygons at the front.
   // Trace the two sloping cheeks and crown, with a projecting drip edge.
   const half=w*.55;
   box(0,0,23.72,.33,half*1.03,.174,.342,slate);
   box(0,0,21.61,.306,w*1.23,.172,.385,slate);
   for(const t of [-1,1]){
    box(0,half*.75*t,22.67,.347,Math.hypot(half*.5,2.12),.174,.346,slate,-t*Math.atan2(2.12,half*.5));
    box(1,.83*t,22.56,.331,.096,1.656,.114,cream);
    box(0,t*(w*.5+.177),10.86,-.014,.109,21.16,.156,silver)
   }
   box(1,0,23.06,.383,w*.525,.079,.076,cream)
  }
 }
 for(const [id,x,z,u,v,depth] of zijingEaves){
  const a=Math.atan2(z-v,u-x),L=Math.hypot(x-u,z-v);
  set(x,z,a);
  for(const back of [false,true]){
   const t=back?-1:1,V=back?-depth:0;
   box(0,L/2,21.87,V,.35+L,.205,.45,slate);
   box(0,L/2,21.596,V-t*.03,L+.095,.337,.264,chalk);
   box(0,L/2,10.05,V-t*.225,L,.144,.255,silver);
   if(back){
    for(let j=1;j<7;j++)box(0,L/2,.395+j*3.032,V+.135,L-.61,.165,.235,chalk);
    const n=Math.round(L/9);
    for(let j=0;j<n;j++)box(1,(j+.5)*L/n,10.837,V+.161,.108,20.851,.19,silver)
   }
  }
  for(const side of [0,L]){
   const t=side===0?1:-1;
   for(let j=0;j<7;j++)box(0,side+t*.158,.32+j*3.03,-depth*.5,.311,.213,depth-.48,j<3?lightRed:chalk);
   box(0,side+t*.151,10.793,-depth*.5,.166,20.91,.165,iron)
  }
  for(let i=0;i<panels.length;i+=7)if(panels[i+6]===6&&zijingBlock(panels[i],panels[i+2])===id)northBay(i);
  finish('紫荆公寓 '+id+' 号楼 · 南阳台与灰瓦檐',(x+u)*.5,(z+v-depth)*.5,L*.5+1,150)
 }

 // The older south residences have a zigzag plan. Read the real panel axes
 // rather than imposing a rectangular grid over their oblique walls.
 for(const [lo,hi,minZ,maxZ,name] of [
  [115,230,-407,-345,'31、32'],[238,343,-391,-353,'33、34'],
  [178,343,-345,-307,'35、36、37']
 ]){
  for(let i=0;i<panels.length;i+=7){
   const x=panels[i],y=panels[i+1],z=panels[i+2],angle=panels[i+3],w=panels[i+4],h=panels[i+5];
   if(panels[i+6]!==5||x<lo||x>hi||z<minZ||z>maxZ||Math.abs(y-2.683)<.01)continue;
   set(x,z,angle);
   if(h>3){
    box(0,0,y+h*.5+.12,.58,w+.73,.19,1.484,cream);
    box(1,0,y+h*.5+.026,1.172,w+.714,.113,.098,dark);
    for(const side of [-1,1])box(1,side*(w/2+.04),1.79,.084,.163,3.3,.15,silver);
    continue
   }
   const yy=-h*.5+y;
   box(0,0,yy-.105,.094,w+.396,.19,.347,chalk);
   for(const side of [-1,1]){
    box(1,w*.225*side,y,.103,.058,h,.079,cream);
    box(1,(w*.5+.064)*side,y,.076,.115,h+.084,.137,stoneTint(y))
   }
   box(1,0,y+.461,.117,w,.072,.105,cream);
   if(y>3&&Math.round(x*3)%3===0){
    box(1,.64,yy-.525,.17,.859,.568,.437,silver);
    box(2,.581,yy-.53,.402,.49,.433,.025,iron)
   }
  }
  if(lo===238){
   // Narrow insulated joints and stair windows on the formerly blank
   // gables looking north. Coordinates lie on the base mesh itself.
   for(const [x,z,u,v] of [[333.43,-381.60,324.78,-376.48],[300.87,-386.50,285.12,-385.02],
      [341.73,-369.37,333.43,-381.60],[239.72,-368.94,239.49,-383.76]]){
    set(x,z,Math.atan2(z-v,u-x));
    const L=Math.hypot(x-u,z-v);
    for(let j=1;j<=5;j++)box(0,L*.5,.69+j*3.117,.05,L+.022,.18,.216,cream);
    for(const t of [-1,1])box(0,L*.5+t*(L/2-.493),9.79,.08,.153,18.236,.158,silver);
    for(let j=0;j<6;j++){
     const y=2.296+j*3.116;
     box(0,L*.5,y,.086,1.76,1.654,.183,0x46545b);
     box(0,L*.5,y-.849,.15,1.964,.179,.293,cream);
     box(1,L*.5,y,.198,.076,1.657,.052,cream);
     box(1,L*.5,y+.339,.192,1.765,.074,.046,cream)
    }
   }
  }
  finish('南区学生公寓 '+name+' 号楼 · 红砖折墙',(lo+hi)*.5,(minZ+maxZ)*.5,(hi-lo)*.51,86)
 }
 function stoneTint(y){return y<4?0xa39b89:0xbbb9ad}
 return {update(x,z,bird,quality){
  for(const {group,x:u,z:v,radius,detailRange} of groups){
   const d=Math.hypot(x-u,z-v)-radius,high=quality==='high';
   group.visible=bird||d<(high?372:178);
   if(!group.visible)continue;
   for(const mesh of group.children){
    const l=mesh.userData.lod;
    mesh.visible=l===0||!bird&&d<(l===1?detailRange:52)*(high?1:.59)
   }
  }
 }}
}
if(typeof module!=='undefined'&&module.exports)module.exports={createZijingSkyline,tintZijingSkyline,zijingBlock,zijingEaves};
