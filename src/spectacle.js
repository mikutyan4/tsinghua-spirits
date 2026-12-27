'use strict';
// One dynamic triangle batch per frame. All spells use a four-unit baseline
// from caster to target and the same timeline in playback and live matches.
function createSpectacle(T,parent){
 const {PI,cos,sin,hypot}=Math;
 const clamp=v=>Math.max(0,Math.min(1,v));
 const smooth=v=>{const x=clamp(v);return x*x*(3-2*x)};
 const geometry=new T.BufferGeometry();
 function attribute(name,size){
  const data=new T.BufferAttribute(new Float32Array(16384*size),size);
  geometry.setAttribute(name,data.setUsage(T.DynamicDrawUsage));return data
 }
 const position=attribute('position',3),tint=attribute('tint',4),effect=attribute('effect',3);
 const material=new T.ShaderMaterial({
  vertexShader:`attribute vec4 tint;
   attribute vec3 effect;
   varying vec4 ink;
   varying vec3 uvfx;
   void main(){
    ink=tint;uvfx=effect;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  // Colours authored in display space. Limit the hot core to the centre of
  // each filament, leaving cooler, feathered edges for overlapping loops.
  fragmentShader:`varying vec4 ink;
   varying vec3 uvfx;
   void main(){
    vec4 c=ink;
    if(uvfx.z>1.5){
     float d=length(uvfx.xy);
     c.a*=pow(max(0.,1.-d),2.)*.85;
     c.rgb=mix(c.rgb,vec3(1.),.55*(1.-smoothstep(0.,.3,d)));
    }else if(uvfx.z>.5){
     float d=abs(uvfx.x);
     c.a*=(1.-smoothstep(.02,.32,d))*.63+pow(1.-min(d,1.),2.)*.37;
     c.rgb=mix(c.rgb,vec3(1.),.74*(1.-smoothstep(.0,.13,d)));
    }
    gl_FragColor=c;
   }`,
  transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true
 });
 const mesh=new T.Mesh(geometry,material);
 parent.add(mesh);mesh.frustumCulled=false;mesh.renderOrder=11;mesh.visible=false;
 let i,x0,y0,xScale,dy,yScale,body,sign,motion,opacity,anchor;
 // A trail follows the sloping line of fire. An emblem, e.g. the lunar
 // disc above a wolf, stays level even across two rows in portrait mode.
 function local(x,draw){
  const last=anchor;
  anchor=x;draw();anchor=last
 }
 function vertex(pt,c,a,mode=0,u=0,v=0){
  const [x,y,z=1.65]=pt;
  position.setXYZ(i,x0+xScale*x,y0+yScale*y+dy*clamp((anchor??x)*.25),z);
  tint.setXYZW(i,(c>>16&255)/255,(c>>8&255)/255,(c&255)/255,opacity*clamp(a));
  effect.setXYZ(i++,u,v,mode)
 }
 function poly(pts,c,a=1){
  if(a<=0)return;
  for(let j=2;j<pts.length;j++){
   vertex(pts[0],c,a);vertex(pts[j-1],c,a);vertex(pts[j],c,a)
  }
 }
 function glow([x,y,z],r,c,a=1){
  if(a<=0||r<=0)return;
  for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])vertex([x+r*u,y+r*v,z],c,a,2,u,v)
 }
 function line(pts,c,width=.04,a=1){
  if(a<=0||width<=0)return;
  // Bisect adjacent normals so continuous arcs have no dark seams.
  const length=pts.length,closed=length>2&&hypot(pts[0][0]-pts[length-1][0],pts[0][1]-pts[length-1][1])<1e-5;
  let l,r;
  for(let j=0;j<length;j++){
   const [x,y,z]=pts[j],next=pts[j+1]||(closed?pts[1]:pts[j]),prev=pts[j-1]||(closed?pts[length-2]:pts[j]);
   const dx=next[0]-prev[0],dy=next[1]-prev[1],k=2.15*width/Math.max(.00001,hypot(dx,dy));
   const s=[x-dy*k,y+dx*k,z],t=[x+dy*k,y-dx*k,z];
   if(j){
    vertex(l,c,a,1,1);vertex(r,c,a,1,-1);vertex(s,c,a,1,1);
    vertex(s,c,a,1,1);vertex(r,c,a,1,-1);vertex(t,c,a,1,-1)
   }
   l=s;r=t
  }
 }
 function ring([x,y,z],rx,ry,angle,c,width=.04,a=1,start=0,sweep=2*PI){
  if(a<=0||width<=0||!sweep)return;
  const u=cos(angle),v=sin(angle),steps=Math.max(4,Math.ceil(16*Math.abs(sweep)/PI)),path=[];
  for(let j=0;j<=steps;j++){
   const t=start+sweep*j/steps,m=rx*cos(t),n=ry*sin(t);
   path.push([x+u*m-v*n,y+u*n+v*m,z])
  }
  line(path,c,width,a)
 }
 function shard(A,B,r,c,a=1){
  if(a<=0||r<=0)return;
  const [x,y,z]=A,h=B[0]-x,k=B[1]-y,f=r/Math.max(.001,hypot(h,k)),u=x+.4*h,v=y+.4*k;
  poly([A,[u-k*f,v+h*f,z],B],c,a);
  const face=[A,B,[u+k*f,v-h*f,z]];
  poly(face,c,a);poly(face,0xffffff,a*.47)
 }
 function star(o,r,w,c,a=1){
  if(a<=0||r<=0)return;
  const [x,y,z]=o;
  glow(o,r*.86,c,.75*a);
  const pts=Array.from({length:8},(_,j)=>{
   const t=w+PI*j/4,s=j%2?.19*r:r;
   return [x+s*cos(t),y+s*sin(t),z]
  });
  for(let j=0;j<8;j++)poly([o,pts[j],pts[(j+1)%8]],j%2?c:0xfffee5,a)
 }
 function actor(dx,dy0,roll,pitch=0,yaw=0){
  body.position.set(dx*xScale*motion,(dy0*yScale+dy*clamp(dx/4))*motion,0);
  body.rotation.set(pitch*motion,yaw*sign*motion,roll*sign*motion)
 }
 function draw(spell,from,to,p,r,reduce,t){
  i=0;
  body=from.body;sign=from.sign;
  motion=reduce?.17:1;
  opacity=(reduce?.62:1)*smooth(p*10)*smooth((1-r)*7);
  x0=from.x;y0=from.y;xScale=(to.x-x0)/4;dy=to.y-y0;
  yScale=Math.min(1.06,Math.abs(xScale)*1.52);
  const load=sin(PI*clamp(p/.47)),fire=smooth((p-.26)/.3)*(1-smooth(r/.54));
  const hit=smooth((p-.93)/.07)*(1-r)**2,follow=sin(PI*r);
  const cast={p,r,load,fire,hit,follow,dir:sign};
  from.model.userData.animate(t,reduce?undefined:cast);
  spell.draw({...cast,u:clamp((p-.35)/.65),actor,line,ring,poly,glow,star,shard,local});
  geometry.setDrawRange(0,i);
  for(const attr of [position,tint,effect]){
   attr.clearUpdateRanges();attr.addUpdateRange(0,i*attr.itemSize);attr.needsUpdate=true
  }
  mesh.visible=i>0;
  return i
 }
 return {draw,hide(){mesh.visible=false},geometry}
}
if(typeof module!=='undefined'&&module.exports)module.exports=createSpectacle;
