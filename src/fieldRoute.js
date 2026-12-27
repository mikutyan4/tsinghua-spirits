'use strict';
// The automation guide draws a short walking trail. The compass remains
// useful beyond the local map, across a lake, or when a door is inaccessible.
const FieldRoute=(()=>{
 const radius=100,stride=2*radius+1,origin=radius*stride+radius;
 const moves=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 function push(q,node){
  let i=q.length;
  while(i>0){
   const p=(i-1)>>1;if(q[p].f<=node.f)break;
   q[i]=q[p];i=p
  }
  q[i]=node
 }
 function pop(q){
  const head=q[0],last=q.pop();
  if(q.length){
   let i=0;
   while(i*2+1<q.length){
    let j=i*2+1;
    if(j+1<q.length&&q[j+1].f<q[j].f)j++;
    if(q[j].f>=last.f)break;
    q[i]=q[j];i=j
   }
   q[i]=last
  }
  return head
 }
 function path({x,z,target,free,ground,grid}){
  const start={x,z},dist=distance(start,target);
  if(!Number.isFinite(dist)||dist<.1||!free(x,z))return null;
  const raster=(i,j)=>i>=0&&i<3800&&j>=0&&j<4700&&grid[j*3800+i];
  const corner=(u,v)=>(grid&&raster(Math.floor(u*2)+1880,Math.floor(v*2)+1820))||free(u,v);
  // Validate the actual 15 m trail against outdoor colliders, including
  // removable spans and street furniture absent from paths.bin.
  let hit;
  function trail(points){
   let left=15;
   const out=[{x,z,y:ground(x,z)}];
   for(let i=1;i<points.length&&left>.001;i++){
    const a=points[i-1],b=points[i],d=distance(a,b);
    if(d<.001)continue;
    const len=Math.min(left,d),n=Math.ceil(len)*5;
    let prev=a.x,last=a.z;
    for(let j=1;j<=n;j++){
     const t=len*j/(d*n),u=a.x+(b.x-a.x)*t,v=a.z+(b.z-a.z)*t;
     if(!free(u,v)){hit={x:u,z:v};return null}
     // A diagonal step can graze a blocked grid cell between two legal samples.
     if(Math.floor(prev*2)!==Math.floor(u*2)&&Math.floor(last*2)!==Math.floor(v*2)){
      if(!corner(u,last)){hit={x:u,z:last};return null}
      if(!corner(prev,v)){hit={x:prev,z:v};return null}
     }
     prev=u;last=v;
     if(j%5===0)out.push({x:u,z:v,y:ground(u,v)})
    }
    left-=len
   }
   return out.length>1?out:null
  }
  const direct=trail([start,target]);
  if(direct)return direct;

  // Local cell coordinates follow the half-metre campus raster. Only
  // allocate search state when the direct walking line is obstructed.
  const ox=Math.floor(x*2),oz=Math.floor(z*2);
  const col=u=>Math.floor(u*2)-ox,row=v=>Math.floor(v*2)-oz;
  const point=(i,j)=>({x:(ox+i+.5)/2,z:(oz+j+.5)/2});
  const flags=new Int8Array(stride*stride),cost=new Float32Array(flags.length);
  function clear(i,j){
   if(i*i+j*j>radius*radius)return false;
   const k=origin+i+j*stride;
   if(!flags[k]){
    const ok=grid?raster(ox+i+1880,oz+j+1820):
     free((ox+i+.5)/2,(oz+j+.5)/2);
    flags[k]=ok?1:-1
   }
   return flags[k]===1
  }
  // When an extra collider blocks a proposed line, learn its local extent
  // without running every detailed campus collision test for every A* node.
  function exclude(p){
   const i=col(p.x),j=row(p.z);
   if(!clear(i,j))return;
   function edge(di,dj){
    let n=1;
    while(n<20&&!free(p.x+di*n*.5,p.z+dj*n*.5))n++;
    return n
   }
   const left=i-edge(-1,0),right=i+edge(1,0),top=j-edge(0,-1),bottom=j+edge(0,1);
   for(let a=left;a<=right;a++)for(let b=top;b<=bottom;b++){
    if(a||b)flags[origin+a+b*stride]=-1
   }
  }
  const scale=Math.min(1,46/dist);
  const gx=col(x+(target.x-x)*scale),gz=row(z+(target.z-z)*scale);
  const h=(i,j)=>Math.hypot(i-gx,j-gz);
  let budget=1800;
  function route(){
   const root={i:0,j:0,g:0,f:0},q=[root];
   let best=root,near=h(0,0);
   cost.fill(Infinity);
   flags[origin]=1;
   while(q.length&&budget>0){
    const p=pop(q),{i,j,g}=p,k=origin+i+j*stride;
    if(cost[k]<0)continue;
    cost[k]=-1;budget--;
    const d=h(i,j);
    if(d<near){near=d;best=p}
    if(!near)break;
    for(const [di,dj] of moves){
     const a=i+di,b=j+dj,next=k+di+dj*stride,ng=g+(di&&dj?Math.SQRT2:1);
     if(ng>=cost[next]-.0001||!clear(a,b))continue;
     if(di&&dj&&(!clear(i,b)||!clear(a,j)))continue;
     cost[next]=ng;push(q,{i:a,j:b,g:ng,f:ng+1.45*h(a,b),parent:p})
    }
   }
   if(best===root)return null;
   const points=[];
   for(let p=best;p.parent;p=p.parent)points.push(point(p.i,p.j));
   if(!near&&scale===1&&free(target.x,target.z))points[0]=target;
   points.push(start);
   return points.reverse()
  }
  // Remove grid stair-steps without cutting through diagonally touching cells.
  function visible(a,b,left){
   let i=col(a.x),j=row(a.z);
   const d=distance(a,b),len=Math.min(left,d),n=Math.ceil(len)*5;
   for(let k=1;k<=n;k++){
    const t=len*k/(d*n),u=col(a.x+(b.x-a.x)*t),v=row(a.z+(b.z-a.z)*t);
    if(!clear(u,v)||u!==i&&v!==j&&(!clear(i,v)||!clear(u,j)))return false;
    i=u;j=v
   }
   return true
  }
  for(let attempt=0;attempt<5&&budget>0;attempt++){
   exclude(hit);
   const points=route();
   if(!points)return null;
   const turns=[start];
   for(let i=0,left=15;i+1<points.length&&left>0;){
    let j=Math.min(i+32,points.length-1);
    while(j>i+1&&!visible(points[i],points[j],left))j--;
    left-=distance(points[i],points[j]);turns.push(points[j]);i=j
   }
   const result=trail(turns);
   if(result)return result
  }
  return null
 }
 return {path}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FieldRoute;
