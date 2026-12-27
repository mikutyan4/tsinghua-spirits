'use strict';
// The shipped campus basemap and paths.bin use the same extent. Segment
// its brown footprints once, without attaching an object to every building.
const CampusDoors=(()=>{
 function index(width,height,pixels,named){
  const size=width*height,ids=new Int32Array(size),queue=new Int32Array(size);
  const dx=1900/width,dz=2350/height;
  const wx=i=>(i%width+.5)*dx-940,wz=i=>((i/width|0)+.5)*dz-910;
  const places=[],parts=[null];
  for(let i=0;i<size;i++){
   const k=i*4,b=pixels[k+2];
   if(pixels[k+1]<162&&b<147&&pixels[k]>b-2)ids[i]=-1
  }
  for(let i=0;i<size;i++){
   if(ids[i]!==-1)continue;
   let n=1,x=0,z=0;
   queue[0]=i;ids[i]=0;
   function add(j){if(ids[j]===-1){ids[j]=0;queue[n++]=j}}
   for(let k=0;k<n;k++){
    const j=queue[k];
    x+=wx(j);z+=wz(j);
    if(j%width)add(j-1);
    if(j%width<width-1)add(j+1);
    add(j-width);add(j+width)
   }
   if(n*dx*dz<40)continue;
   x/=n;z/=n;
   // The sundial is also filled brown on the base map. It has no interior.
   if(n*dx*dz<90&&Math.hypot(x+136.8,z-342)<4)continue;
   let best=Infinity,center;
   for(let k=0;k<n;k++){
    const j=queue[k];ids[j]=parts.length;
    const d=(wx(j)-x)**2+(wz(j)-z)**2;
    if(d<best){best=d;center=j}
   }
   parts.push({x:wx(center),z:wz(center),doors:[]})
  }
  const dist=(a,b,x,z)=>(a-x)**2+(b-z)**2;
  function find(x,z,r=0){
   const u=Math.floor((x+940)/dx),v=Math.floor((z+910)/dz);
   if(u<0||v<0||u>=width||v>=height)return;
   const j=u+v*width;
   if(ids[j])return parts[ids[j]];
   let nearest,best=r*r;
   const du=Math.ceil(r/dx),dv=Math.ceil(r/dz);
   for(let row=Math.max(v-dv,0);row<=Math.min(height-1,v+dv);row++)
    for(let col=Math.max(u-du,0);col<=Math.min(width-1,u+du);col++){
     const k=row*width+col;
     if(!ids[k])continue;
     const d=dist(wx(k),wz(k),x,z);
     if(d<best){best=d;nearest=parts[ids[k]]}
    }
   return nearest
  }
  function register(part,spot,listed){
   const p={...spot,listed,id:places.length};
   places.push(p);part?.doors.push(p)
  }
  for(const p of named){
   register(find(p.tx,p.tz,16),p,true)
  }
  const landmarks=places.slice();
  const codes=new Map();
  for(const part of parts.slice(1)){
   if(part.doors.length)continue;
   const {x,z}=part;
   const district=z<-378&&x>-200&&x<425?'紫荆区':x<-400?'西区':z<-135?'北区':z>642?'南区':x>410?'东区':'中区';
   const k=Math.floor(Math.abs(x+z*2.9))%4;
   const kind=district==='紫荆区'?['dorm','service','dorm','dorm'][k]:
    ['classroom','museum','labcourse','library'][k];
   const i=(codes.get(district)||0)+1;codes.set(district,i);
   register(part,{name:district+' · 探索楼 '+String(i).padStart(2,'0'),tx:x,tz:z,kind},false)
  }
  function at(x,z,r){
   const p=find(x,z,r);
   return p?.doors.reduce((a,b)=>dist(a.tx,a.tz,x,z)<dist(b.tx,b.tz,x,z)?a:b)
  }
  // Explicit entrances help at deep colonnades and large front plazas.
  function near(x,z){
   let closest,d=11**2;
   for(const p of landmarks){
    if(p.x==null)continue;
    const a=dist(p.x,p.z,x,z);
    if(a<d){d=a;closest=p}
   }
   return closest||at(x,z,12)
  }
  return {at,near,landmarks,places,count:parts.length-1}
 }
 function create(image){
  const c=document.createElement('canvas');
  c.width=image.naturalWidth||image.width;c.height=image.naturalHeight||image.height;
  const ctx=c.getContext('2d');ctx.drawImage(image,0,0);
  const named=NamedBuildings.map(({name,x,z,kind})=>({name,tx:x,tz:z,kind}));
  function put(name,opts){
   const p=named.find(o=>o.name===name);
   if(p)Object.assign(p,opts,{tx:p.tx,tz:p.tz});else named.push({name,...opts})
  }
  SPOTS.slice(0,22).forEach(({label,...pos},i)=>{
   const studio=i!==2&&StudioEvents[i]&&!StudioEvents[i].outdoor;
   put(label,{...pos,kind:i===21?'museum':i===0?'stage':i===14?'library':'labcourse',trip:studio?i:undefined})
  });
  Canteen.halls.forEach(({label,...pos},i)=>put(label,{...pos,kind:'cafe',cafe:i}));
  put('大礼堂',{tx:-148,tz:173,x:-145.25,z:224,kind:'stage'});
  put('清华学堂',{tx:-93,tz:335,x:-107,z:355,kind:'museum'});
  put('蒙民伟音乐厅',{tx:182,tz:376,x:164,z:379,kind:'concert'});
  put('新清华学堂',{tx:247,tz:408,x:209,z:411,kind:'stage'});
  if(!named.some(p=>p.name.includes('C 楼')))put('紫荆 C 楼',{tx:187,tz:-512,kind:'service'});
  const clobby=named.find(p=>p.name.includes('C 楼'));
  Object.assign(clobby,{x:178.05,z:-510.2});
  for(const p of named){
   if(p.kind==='dorm'&&parseInt(p.name.match(/[0-9]+/)?.[0],10)%2===0)p.kind='packing';
   if(p.kind==='classroom'&&/第二教学楼|第三教学楼二段|第五教学楼|第六教学楼 B/.test(p.name))p.kind='labcourse';
   if(p.kind==='classroom'&&/第四教学楼|第三教学楼三段|第六教学楼 C|主楼|阶梯教室/.test(p.name))p.kind='course';
  }
  return index(c.width,c.height,ctx.getImageData(0,0,c.width,c.height).data,named)
 }
 return {index,create}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=CampusDoors;
