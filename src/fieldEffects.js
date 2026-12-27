'use strict';
// Campus abilities share a single transparent draw. Positions are in world
// space so the wake stays on the water when the swimmer or camera turns.
const FieldEffects=(()=>{
 const {sin,cos,hypot,PI}=Math,turn=PI*2;
 const unit=x=>Math.max(0,Math.min(1,x)),fract=x=>x-Math.floor(x);
 const noise=k=>fract(sin(k*153.79+3.13)*7294.76);
 const modes=new Set([0,5,6,13,14,16,17]);
 const spectrum=[0xef4276,0xff9035,0xffdc53,0x5befb2,0x57d9ff,0x9a75ff];
 function create(T,scene){
  const g=new T.BufferGeometry(),palette=new Map();
  function attribute(name,size){
   const buf=new T.BufferAttribute(new Float32Array(8192*size),size);
   g.setAttribute(name,buf.setUsage(T.DynamicDrawUsage));return buf
  }
  const pos=attribute('position',3),ink=attribute('ink',4),effect=attribute('effect',3);
  const mat=new T.ShaderMaterial({
   side:T.DoubleSide,forceSinglePass:true,transparent:true,depthWrite:false,
   vertexShader:`
    attribute vec4 ink;
    attribute vec3 effect;
    varying vec4 tint;
    varying vec3 shape;
    void main(){
     vec4 view=modelViewMatrix*vec4(position,1.);
     view.xy+=effect.xy*max(0.,effect.z);
     gl_Position=projectionMatrix*view;
     tint=ink;shape=effect;
    }`,
   fragmentShader:`
    varying vec4 tint;
    varying vec3 shape;
    void main(){
     vec4 c=tint;
     if(shape.z>0.){
      float d=length(shape.xy);
      c.a*=1.-smoothstep(.03,1.,d);
      c.rgb+=vec3(.56)*(1.-smoothstep(.03,.35,d));
     }else if(shape.z<0.){
      float d=abs(shape.x);
      c.a*=1.-smoothstep(.12,1.,d);
      c.rgb+=vec3(.44)*(1.-smoothstep(.02,.4,d));
     }
     gl_FragColor=c;
     #include <colorspace_fragment>
    }`
  });
  const mesh=new T.Mesh(g,mat);
  mesh.name='校园能力 · 轨迹与光效';
  // The transparent river has renderOrder 3 and does not write depth.
  mesh.renderOrder=6;mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh);
  let n=0,time=0,mode=-1,lastT=-1,x,y,z,yaw,calm,speed,air,origin,jump,previousAir=0;
  let dx=0,dz=-1;
  const trace=[];
  function hide(){
   mesh.visible=false;g.setDrawRange(0,0);n=0;time=0;lastT=-1;mode=-1;
   trace.length=0;jump=origin=null;previousAir=0
  }
  function vertex(x,y,z,tint,alpha,u=0,v=0,r=0){
   let col=palette.get(tint);
   if(!col){col=new T.Color(tint);palette.set(tint,col)}
   pos.setXYZ(n,x,y,z);ink.setXYZW(n,col.r,col.g,col.b,unit(alpha));
   effect.setXYZ(n++,u,v,r)
  }
  function triangle(p,q,r,c,a){
   vertex(...p,c,a);vertex(...q,c,a);vertex(...r,c,a)
  }
  function glow(x,y,z,r,c,a){
   if(a<=0||r<=0)return;
   vertex(x,y,z,c,a,-1,-1,r);vertex(x,y,z,c,a,1,-1,r);vertex(x,y,z,c,a,-1,1,r);
   vertex(x,y,z,c,a,1,-1,r);vertex(x,y,z,c,a,1,1,r);vertex(x,y,z,c,a,-1,1,r)
  }
  // A continuous strip uses two edge points per sample. Vary the width
  // along the stroke and feather both edges without a texture.
  let l,r,oldAlpha;
  function strip(start,x,y,z,u,v,w,c,a){
   const left=[x-u,y-v,z-w],right=[x+u,y+v,z+w];
   if(!start){
    vertex(...l,c,oldAlpha,-1,0,-1);vertex(...r,c,oldAlpha,1,0,-1);vertex(...left,c,a,-1,0,-1);
    vertex(...r,c,oldAlpha,1,0,-1);vertex(...right,c,a,1,0,-1);vertex(...left,c,a,-1,0,-1)
   }
   l=left;r=right;oldAlpha=a
  }
  function ring(cx,h,cz,radius,width,c,a,phase=0,sweep=turn,wobble=0){
   if(a<=.001)return;
   const steps=Math.max(5,Math.ceil(42*sweep/turn));
   for(let i=0;i<=steps;i++){
    const k=i/steps,theta=phase+k*sweep,u=cos(theta),v=sin(theta);
    const r=radius+wobble*sin(7*theta+time*3.5)*cos(3*theta);
    const f=sweep===turn?1:sin(k*PI);
    strip(!i,cx+u*r,h,cz+v*r,u*width,0,v*width,c,a*f)
   }
  }
  function bolt(ax,ay,az,bx,by,bz,w,c,a){
   // Perpendicular in the camera's horizontal / vertical basis.
   const u=cos(yaw),v=sin(yaw),h=(bx-ax)*u+(bz-az)*v,k=by-ay;
   const s=w/(hypot(h,k)||1);
   strip(true,ax,ay,az,k*s*u,-h*s,k*s*v,c,a);
   strip(false,bx,by,bz,k*s*u,-h*s,k*s*v,c,a)
  }
  function wake(){
   const h=y+.03,drive=unit(speed/5);
   // Paired bow waves, then foam left at the previous locations of
   // the two shoulders. The history fades even after coming to rest.
   for(let j=0;j<2;j++){
    const age=fract(time*.74+j*.5);
    ring(x,h,z,.41+age*.94,.035,0xb6fcff,(1-age)*(.74-.43*drive),0,turn,.036)
   }
   if(calm)return;
   for(const sign of [-1,1]){
    let first=true;
    for(let j=trace.length-1;j>=0;j--){
     const p=trace[j],age=time-p.t;
     const r=sign*(.31+age*1.44+.041*sin(p.t*21)),a=unit(1-age/.82)*p.f;
     const w=.093*(1-age*.74)*(.76+.22*sin(p.t*42));
     strip(first,p.x+p.dz*r,h,p.z-p.dx*r,p.dz*w,0,-p.dx*w,0xb1efff,a*.73);
     first=false;
     const foam=r+.16*sin(p.t*34+sign);
     glow(p.x+p.dz*foam,h+.012,p.z-p.dx*foam,.032+.034*cos(p.t*63)**2,0xe0ffff,a*.67)
    }
    if(drive<=.03)continue;
    const theta=Math.atan2(dz,dx)+sign*1.04;
    ring(x,h,z,.5,.056,0xd8fcff,.92*drive,theta-.81,1.62,.034);
    for(let i=0;i<10;i++){
     const seed=i*27+sign*4,t=fract(time*(1.72+noise(i))+.618*i);
     const r=sign*(.3+t*(.23+.41*noise(seed))),u=.18-t*(.92+noise(i)*.7);
     const lift=(.58+.71*noise(seed+1))*t*(1-t)*drive;
     glow(x+dx*u+dz*r,h+lift,z+dz*u-dx*r,.029+.039*noise(i+1),0xcdffff,(1-t*t)*drive)
    }
   }
  }
  function compass(d){
   const length=hypot(d.x-x,d.z-z);
   if(length<.01)return;
   const color=mode===6?0x30e3ff:0xffce46;
   // Keep the guide pointing forward between route updates. Join the
   // nearest segment, skipping the part already walked or cycled.
   const path=mode!==6&&d.path?.length?d.path:[d];
   let first=0,near=Infinity;
   for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],u=b.x-a.x,v=b.z-a.z;
    const f=unit(((x-a.x)*u+(z-a.z)*v)/(u*u+v*v||1));
    const sq=(x-a.x-f*u)**2+(z-a.z-f*v)**2;
    if(sq<near){near=sq;first=f===0?i-1:f===1?i+1:i}
   }
   while(first<path.length&&hypot(path[first].x-x,path[first].z-z)<.1)first++;
   const tip=path[first]??d,vx=tip.x-x,vz=tip.z-z,step=hypot(vx,vz);
   const cx=x+vx/step,cz=z+vz/step;
   const a=Math.atan2(vz,vx),h=y+.105;
   ring(x,h,z,.96,.048,color,.91,a-.94,1.88);
   glow(cx,h+.04,cz,.117,color,.96);
   if(mode===6){
    // Sweep and two expanding pulses underfoot, plus a return at the source.
    for(let i=0;i<2;i++){
     const age=fract(time*.68+i*.5);
     ring(x,h,z,.68+age*2.4,.055,color,.75*(1-age))
    }
    ring(x,h,z,1.36,.024,color,.66);
    const b=time*2.48;
    for(let i=0;i<9;i++){
     const t=b-i*.12;
     bolt(x,h,z,x+1.36*cos(t),h,z+1.36*sin(t),.028,color,i===0?.84:.35-i*.037)
    }
   }else{
    // Follow a supplied route if available. The source is the current
    // position and only the first few metres need to be drawn.
    let u=x,v=z,w=y,travel=0,next=1.32;
    for(let i=first;i<path.length;i++){
     const point=path[i];
     const len=hypot(point.x-u,point.z-v);
     if(len<.03)continue;
     const nx=(point.x-u)/len,nz=(point.z-v)/len;
     const endY=point.y??y;
     while(next<=travel+len&&next<14){
      const along=next-travel,ax=u+along*nx,az=v+along*nz;
      const ay=w+(endY-w)*along/len+.103;
      const alpha=.83+.16*cos(next*1.9-time*5);
      for(const sign of [-1,1]){
       const px=ax+sign*nz*.416-nx*.45,pz=az-sign*nx*.416-nz*.45;
       triangle([px,ay,pz],[ax,ay+.14,az],[ax-nx*.32,ay+.08,az-nz*.32],color,alpha);
       bolt(px,ay,pz,ax,ay+.14,az,.07,0xffefa0,alpha)
      }
      next+=1.42
     }
     if(next>=14)break;
     travel+=len;u=point.x;v=point.z;w=endY
    }
   }
   if(length>380)return;
   const base=d.y??y,height=1.7+Math.min(48,length*.167),scale=1+length*.016;
   const radius=.64*scale;
   ring(d.x,base+.081,d.z,1.21,.049,color,.86);
   strip(true,d.x,base,d.z,cos(yaw)*radius,0,sin(yaw)*radius,color,.69);
   strip(false,d.x,base+height,d.z,cos(yaw)*radius,0,sin(yaw)*radius,color,.09);
   const high=base+height+.25*sin(time*3),r=.39*scale;
   for(const side of [-1,1]){
    const a=[d.x,high-r,d.z],b=[d.x+side*cos(yaw)*r*.65,high,d.z+side*sin(yaw)*r*.65],c=[d.x,high+r,d.z];
    triangle(a,b,c,side>0?0xfffee6:color,.97)
   }
   glow(d.x,high,d.z,r*1.61,color,.47)
  }
  function rainbow(){
   for(let k=0;k<6;k++){
    const c=spectrum[k],p0=k*turn/6;
    for(let i=trace.length-1;i>=0;i--){
     const p=trace[i],age=time-p.t,angle=p0+p.t*3.52;
     const r=.52+.1*age,scale=.066*(1-age);
     strip(i===trace.length-1,p.x+p.dz*r*cos(angle),p.y+p.air+.89+r*sin(angle),p.z-p.dx*r*cos(angle),
      -p.dz*scale*sin(angle),scale*cos(angle),p.dx*scale*sin(angle),c,(1-age)*p.f*.94)
    }
    const theta=p0+time*.98,age=fract(k*.53+time*.7);
    glow(x+.86*cos(theta),y+air+.28+age*1.44,z+.86*sin(theta),.098,c,.76*sin(PI*age))
   }
  }
  function fireworks(){
   // Fire from a fixed place in the scene. The sparks fall under gravity,
   // and each tail spans the previous few instants of its own trajectory.
   const {x:ox,y:oy,z:oz,yaw:angle}=origin;
   const fx=sin(angle),fz=-cos(angle);
   const delay=1.26;
   for(let i=Math.max(0,Math.floor(time/delay)-2);i<=Math.floor(time/delay);i++){
    const t=time-delay*i,r=8+noise(i+1)*3,off=sin(i*4.1)*3.1;
    const u=ox+r*fx-off*fz,v=oz+r*fz+off*fx;
    const h=oy+3.18+noise(7*i)*.86,c=spectrum[(i*5+3)%6];
    if(t<.66){
     const f=t/.66;
     glow(u,oy+(h-oy)*f,v,.24,c,.94);
     bolt(u,oy+Math.max(0,(h-oy)*f-1.42),v,u,oy+(h-oy)*f,v,.084,c,.84);
     continue
    }
    const age=t-.66;if(age>=1.68)continue;
    const a=unit(1.68-age),travel=s=>3.61*(1-Math.exp(-1.5*s));
    if(age<.32)glow(u,h,v,.66+age*3,c,(1-age/.32)*.64);
    for(let k=0;k<58;k++){
     const theta=k*2.39996+i,vh=1-2*(k+.5)/58,arm=Math.sqrt(1-vh*vh);
     const sx=arm*cos(theta),sz=arm*sin(theta),scale=.56+.38*noise(k+i);
     const d=travel(age)*scale,t0=Math.max(0,age-.19),d0=travel(t0)*scale;
     const xx=u+sx*d,yy=h+vh*d-1.43*age*age,zz=v+sz*d;
     const tint=k%6===0?0xfff3a6:c;
     bolt(u+sx*d0,h+vh*d0-1.43*t0*t0,v+sz*d0,xx,yy,zz,.061,tint,a*.96);
     glow(xx,yy,zz,.163,tint,a*.86)
    }
   }
  }
  function leaves(){
   const radius=.87+.18*sin(time*3);
   ring(x,y+.103,z,radius,.08,0x61ffad,.86);
   ring(x,y+.107,z,radius+.13,.025,0xffe99e,.68);
   for(let i=0;i<16;i++){
    const age=fract(i*.618+time*.53),a=age*4.2+i*turn/7;
    const r=.77+.22*sin(i),cx=x+r*cos(a),cz=z+r*sin(a),cy=y+air+.1+1.86*age;
    const alpha=sin(age*PI),tilt=a+time*3;
    const top=[cx+.11*cos(a),cy+.136,cz+.11*sin(a)],bottom=[2*cx-top[0],cy-.136,2*cz-top[2]];
    const center=[cx,cy+.02,cz];
    for(const s of [-1,1]){
     const corner=[cx+.075*s*cos(tilt),cy+.026*s,cz+.075*s*sin(tilt)],c=s===1?0x7bea5f:0xd3ff82;
     triangle(bottom,corner,center,c,alpha);triangle(top,corner,center,c,alpha)
    }
    glow(cx,cy,cz,.24,0x9df24b,.21*alpha)
   }
  }
  function lift(){
   const color=0xbba4ff;
   if(air>.01&&previousAir<=.01)jump={x,y,z,t:time};
   if(jump&&time-jump.t<.9){
    const k=(time-jump.t)/.9;
    ring(jump.x,jump.y+.08,jump.z,.43+1.1*k,.087,color,.84*(1-k))
   }
   const h=y+air+.125,r=.68+.045*cos(time*3);
   ring(x,h,z,r,.044,color,.83);
   for(let j=0;j<3;j++){
    const a=time*2.4+j*turn/3;
    ring(x,h+.06,z,r+.15,.053,0x8ceaff,.85,a-1.4,1.31);
    glow(x+(r+.15)*cos(a),h+.06,z+(r+.15)*sin(a),.083,0xffffff,.88)
   }
   if(air>.02&&!calm)for(let j=0;j<9;j++){
    const a=j*turn/9,k=fract(j*.723+time*1.46);
    glow(x+.53*cos(a),h-k*Math.min(1.55,air),z+.53*sin(a),.057,color,sin(PI*k))
   }
  }
  function charge(){
   const h=y+air+.11;
   if(calm||speed<.3){
    ring(x,h,z,.68,.044,0xffd84e,.84);return
   }
   for(const s of [-1,1]){
    let first=true;
    for(let i=trace.length-1;i>=0;i--){
     const p=trace[i],age=time-p.t;if(age>.37)break;
     const phase=Math.floor(p.t*39)+s;
     const t=s*(.5+noise(phase*7)*.19),alpha=unit(1-age/.37)*p.f;
     const y=p.y+p.air+.36+noise(phase)*.35;
     strip(first,p.x+p.dz*t,y,p.z-p.dx*t,0,.088,0,s===1?0xffc82a:0x70f4ff,alpha);
     first=false
    }
    for(let j=0;j<6;j++){
     const k=fract(time*2+j*.618),r=(.55+.29*k)*s;
     glow(x+dz*r-1.2*dx*k,h+.13+.8*k,z-dx*r-1.2*dz*k,.076,0xffe576,.77*(1-k))
    }
   }
  }
  function frame(data){
   const active=data.swim?10:data.mode;
   if(!data.swim&&!modes.has(active)){
    if(mode!==-1)hide();return
   }
   x=data.x;y=data.y;z=data.z;yaw=data.yaw??0;air=data.air??0;
   speed=data.moving?(data.speed??4):0;
   const dt=Math.min(.1,Math.max(0,data.dt??(data.t==null?0:data.t-lastT)));
   let p=trace[trace.length-1];
   if(mode!==active||calm!==!!data.reduced||p&&hypot(p.x-x,p.z-z)>7){
    hide();mode=active;calm=!!data.reduced;origin={x,y,z,yaw};dx=sin(yaw);dz=-cos(yaw);p=null
   }
   if(calm)time=mode===13?1.34:.46;
   else if(lastT>=0)time+=dt;
   lastT=data.t??time;
   if(!calm&&(mode===10||mode===5||mode===17)){
    if(p){
     const d=hypot(x-p.x,z-p.z);
     if(d>.001){dx=(x-p.x)/d;dz=(z-p.z)/d}
    }
    // Cap both the sample rate and the time span on high-refresh displays.
    if(!p||time-p.t>=.012){
     const old=trace.length>=80||p&&time-trace[0].t>.92?trace.shift():{};
     Object.assign(old,{x,y,z,dx,dz,t:time,f:unit(speed/3),air});trace.push(old)
    }
    while(trace.length&&time-trace[0].t>.92)trace.shift()
   }
   n=0;
   if(mode===10)wake();
   else if(mode===5)rainbow();
   else if(mode===13)fireworks();
   else if(mode===14)leaves();
   else if(mode===16)lift();
   else if(mode===17)charge();
   else if(data.target)compass(data.target);
   previousAir=air;
   g.setDrawRange(0,n);mesh.visible=n>0;
   if(n)for(const a of [pos,ink,effect]){
    a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true
   }
  }
  return {frame,hide}
 }
 return {create}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FieldEffects;
