/** Close-range ornamental planting and stonework. All coordinates in metres. */
function createGarden(T,scene) {
  let seed=298411;
  function rnd() { seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296 }
  const range=(a,b)=>a+rnd()*(b-a), choose=a=>a[(rnd()*a.length)|0];
  const tau=2*Math.PI,cs=Math.cos,sn=Math.sin,sq=Math.sqrt;
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const lush=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x080a03});
  const rgba=new Uint8Array(64*64*4);
  for(let i=0;i<4096;i++){
    const r=Math.hypot((i%64-31.5)/31,(Math.floor(i/64)-31.5)/31);
    rgba[4*i]=rgba[4*i+1]=rgba[4*i+2]=255;
    rgba[4*i+3]=Math.round(175*Math.pow(Math.max(0,1-r*r),2));
  }
  const fade=new T.DataTexture(rgba,64,64);
  fade.magFilter=T.LinearFilter;fade.minFilter=T.LinearFilter;fade.needsUpdate=true;
  const occlusion=new T.MeshBasicMaterial({map:fade,color:0x282214,transparent:true,depthWrite:false,side:T.DoubleSide});
  const root=new T.Group();root.name='庭园 · 花钵与草木';scene.add(root);
  const gate=new T.Group(),hall=new T.Group();
  gate.position.set(-148,0,476); gate.rotation.y=.03;root.add(gate);
  hall.position.set(-148,0,173);hall.rotation.y=.055;root.add(hall);
  const pools=[],colors=new Map();
  const groundLeaves=[0xcea32e,0xc48d17,0xcc7422,0xa55823,0xd3a238,0xc8832e,0xa98a2e,0xb9a424,0xdda827];
  function linear(c){if(!colors.has(c))colors.set(c,new T.Color(c));return colors.get(c)}
  function pool(parent,title,material,rad,cast,receive=true){
    let positions=[],indices=[],cols=[],uv=[];
    function v(x,y,z,tint,f=1){
      const c=linear(tint),n=positions.length/3;
      positions.push(x,y,z);cols.push(c.r*f,c.g*f,c.b*f);
      return n
    }
    function tri(a,b,c){indices.push(a,b,c)}
    function quad(a,b,c,d){indices.push(a,b,c,a,c,d)}
    function finish(){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
      g.setAttribute('color',new T.Float32BufferAttribute(cols,3));
      if(uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();
      const obj=new T.Mesh(g,material);obj.name=title;
      obj.receiveShadow=receive;obj.castShadow=cast;parent.add(obj);
      const wc=g.boundingSphere.center.clone().applyAxisAngle(new T.Vector3(0,1,0),parent.rotation.y).add(parent.position);
      pools.push([obj,wc.x,wc.z,rad+g.boundingSphere.radius]);obj.visible=false;
      positions=indices=cols=uv=null;return obj
    }
    return{v,tri,quad,finish,uv}
  }
  function shade(buf,x,y,z,w,d){
    const a=buf.v(x-w,y,z-d,0xffffff);
    buf.v(x-w,y,z+d,0xffffff);buf.v(x+w,y,z+d,0xffffff);buf.v(x+w,y,z-d,0xffffff);
    buf.uv.push(0,0,0,1,1,1,1,0);buf.quad(a,a+1,a+2,a+3);
  }
  function box(buf,x,y,z,l,h,d,c){
    const X=[x-l/2,x+l/2],Y=[y-h/2,y+h/2],Z=[z-d/2,z+d/2];
    for(let list of [[0,2,3,1],[4,5,7,6],[0,4,6,2],[1,3,7,5],[2,6,7,3],[0,1,5,4]]){
      let a;
      for(let i of list)a=buf.v(X[i&1],Y[(i>>1)&1],Z[(i>>2)&1],c, (i&2)?1:.85);
      buf.quad(a-3,a-2,a-1,a)
    }
  }
  function lathe(b,x,y,z,n,profile,col){
    const off=range(0,tau);
    let previous;
    for(const [h,r,flute=0,shade=1] of profile){
      let ri;
      for(let j=0;j<n;j++){
        const t=tau*j/n+off,q=.5+.5*sn(t*16);
        const R=r+flute*q;
        ri=b.v(x+R*cs(t),y+h,z+R*sn(t),col,shade*range(.969,1.013)*(1-Math.min(.19,flute*9)*(1-q)));
      }
      const cur=ri+1-n;
      if(previous!==undefined)for(let j=0;j<n;j++){let k=(j+1)%n;b.quad(previous+j,cur+j,cur+k,previous+k)}
      previous=cur
    }
  }
  // Broad leaves are individually inclined, with darker tips at the base of the plant.
  function leaf(b,x,y,z,a,r,w,up,col,gain){
    const ax=cs(a),az=sn(a),u=x+r*ax,v=z+r*az;
    const curl=range(-.24,.24)*w;
    const t=b.v(x-r*.7*ax,y-up*.58,z-r*.7*az,col,gain*.44);
    b.v(x-w*az,y+curl,z+w*ax,col,gain*.85);
    b.v(u,y+up,v,col,gain*1.19);
    b.v(x+w*az,y-curl,z-w*ax,col,gain);
    b.quad(t,t+1,t+2,t+3)
  }
  function daisy(b,x,y,z,r,col){
    const dr=range(-.65,.65),dt=range(-.62,.62),a=rnd()*tau;
    for(let j=0;j<5;j++){
      const t=a+j*tau/5,dx=cs(t)*r,dz=sn(t)*r;
      const U=x+dx*.72,V=z+dz*.72,Y=y+dr*dx+dt*dz;
      const i=b.v(x,y,z,col,.59);
      b.v(U-dz*.54,Y+r*.18,V+dx*.54,col,.9);
      b.v(x+dx*1.1,Y+r*.4,z+dz*1.1,col,1.25);
      b.v(U+dz*.54,Y+r*.25,V-dx*.54,col,1.13);
      b.quad(i,i+1,i+2,i+3)
    }
    const u=b.v(x-r*.3,y+.16*r,z-r*.3,0xffac20);
    b.v(x,y+.32*r,z+r*.37,0xffae13);
    b.v(x+r*.3,y+.22*r,z-r*.3,0xffdc48);
    b.tri(u,u+1,u+2)
  }
  const urnShape=[[0,.296,0,.68],[.023,.299,0,.84],[.035,.298],[.046,.285],[.051,.259],[.06,.249,0,.81],[.072,.247],[.084,.225],[.104,.189,.019],[.177,.15,.014],[.215,.144,.004],[.234,.167],[.241,.183],[.25,.197],[.264,.197],[.278,.184,0,.65],[.299,.169,0,.74],[.326,.228,.011,.7],[.36,.296,.026,.74],[.42,.361,.025,.94],[.488,.397,.026,.99],[.524,.414,.01],[.536,.417,0,.8],[.555,.418],[.56,.437],[.578,.449],[.595,.448],[.612,.438],[.618,.411],[.601,.388,0,.64],[.562,.378,0,.4],[.55,.003,0,.1]];
  const crimson=[0xdf2441,0xb61939,0xfa5049,0xff6678,0xf3335a,0xb32a47,0xe8234c,0xfc4649,0xf4665f];
  const foliage=[0x456616,0x44671e,0x67862b,0x678e1f,0x517120,0x7d9b28,0x2f5715];
  const edgeFoliage=[0x416f27,0x476b28,0x405c21,0x6d8a29,0x839d43,0x719636];
  function planter(stone,green,petal,shadow,x,z){
    const base=.207;
    shade(shadow,x,base+.006,z,.68,.58);
    lathe(stone,x,base,z,64,urnShape,0xd8d1bf);
    lathe(stone,x,base,z,32,[[.573,.36],[.65,.465],[.72,.39],[.77,.24],[.791,.003]],0x335113);
    for(let i=0;i<610;i++){
      const a=rnd()*tau,t=sq(rnd()),r=.49*t,Y=.63+.155*(1-t*t)+range(-.025,.033);
      leaf(green,x+r*cs(a),base+Y,z+r*sn(a),a+range(-1.8,1.8),range(.038,.079),range(.015,.035),range(-.045,.06)-.035*t*t,choose(foliage),range(.68,1.1));
    }
    for(let i=0;i<144;i++){
      const a=rnd()*tau,t=sq(rnd()),r=.46*t;
      daisy(petal,x+r*cs(a),base+.711+.134*(1-t*t)+range(-.027,.026),z+r*sn(a),range(.019,.04),choose(crimson))
    }
  }
  // Layered boxwood beds. The inner volume has a dark, uneven surface, ringed with individual outer leaves.
  function bush(body,fine,shadow,x,y,z,r,d,h,list){
    shade(shadow,x,y+.007,z,r*1.48,d*1.48);
    const skin=choose(list),phase=rnd()*tau;
    let last;
    for(const [u,fy] of [[.51,.052],[.88,.37],[.89,.58],[.64,.815],[.35,.92],[.007,.968]]){
      let n;
      for(let k=0;k<11;k++){
        const a=phase+tau*k/11,rx=u*range(.9,1.062);
        n=body.v(x+r*cs(a)*rx,y+h*(fy+range(-.023,.027)),z+d*sn(a)*rx,skin,(.1+fy*.41)*range(.83,1.16))
      }
      n-=10;
      if(last!==undefined)for(let j=0;j<11;j++)body.quad(last+j,n+j,n+(j+1)%11,last+(j+1)%11);
      last=n
    }
    for(let j=0;j<148;j++){
      const a=tau*rnd(),b=rnd()*1.41-.35,t=cs(b)*range(.88,1.08),ly=.49+.53*sn(b),sx=x+r*cs(a)*t,sz=z+d*sn(a)*t;
      const Y=y+h*ly;
      leaf(fine,sx,Y,sz,a+range(-1.3,1.3),range(.042,.113),range(.022,.055),range(.00,.112),choose(list),range(.36,.99)*(.45+ly*.77));
    }
  }
  function tuft(b,x,y,z,h,s,style){
    const seed=rnd()*tau;
    for(let i=0;i<s;i++){
      const a=seed+i*2.397,dx=cs(a),dz=sn(a),r=rnd()*.053,w=range(.003,.012),l=range(.26,.88)*h,k=range(.55,1.24)*h;
      const col=choose(style);
      const n=b.v(x+dx*r-dz*w,y,z+dz*r+dx*w,col,.27);
      b.v(x+dx*(r+l),y+k,z+dz*(r+l),col,range(.88,1.33));
      b.v(x+dx*r+dz*w,y,z+dz*r-dx*w,col,.37);
      b.tri(n,n+1,n+2)
    }
  }
  function meadow(b,x,y,z,w,d,n,h,col,flowers){
    for(let i=0;i<n;i++){
      const u=x+range(-w,w)*.5,v=z+range(-d,d)*.5,s=h*range(.47,1.18);
      tuft(b,u,y-.009,v,s,4,col);
      if(flowers&&rnd()<.037)daisy(b,u,y+s*.965,v,range(.014,.026),rnd()<.56?0xffd75c:0xffefdf)
    }
  }
  function litter(b,x,y,z,n,w,d){
    for(let k=0;k<n;k++){
      const a=tau*rnd(),r=range(.036,.086),s=cs(a)*r,t=sn(a)*r;
      const u=x+range(-w,w)*.5,v=z+range(-d,d)*.5;
      const c=choose(groundLeaves),Y=y+range(.005,.011);
      const i=b.v(u-.38*s,Y,v-.38*t,c,.74);
      b.v(u+.38*s-.62*t,Y+.005,v+.38*t+.62*s,c,.88);
      b.v(u+.83*s-.39*t,Y+range(.002,.018),v+.83*t+.39*s,c,1.13);
      b.v(u+.73*s,Y+range(.007,.016),v+.73*t,c,1.012);
      b.v(u+.91*s+.4*t,Y+range(.006,.025),v+.91*t-.4*s,c,.89);
      b.v(u+.45*s+.64*t,Y+.004,v+.45*t-.64*s,c,.91);
      for(let m=1;m<=4;m++)b.tri(i,i+m,i+m+1)
    }
  }
  const grasses=[0x637e29,0x8aa444,0x77933a,0x758e37,0x748e37,0x638335,0x96ac35,0x9aac49];
  const boxleaf=[0x385622,0x465e1e,0x647c25,0x587426,0x6c842a,0x557126];
  const stone=pool(gate,'花钵 · 石灰岩',mat,78,true);
  const green=pool(gate,'花钵 · 叶',lush,47,false);
  const petal=pool(gate,'花钵 · 海棠',lush,62,false);
  const shadeG=pool(gate,'花钵与灌木 · 接触阴影',occlusion,86,false,false);
  const hedgeG=pool(gate,'二校门 · 绿篱',mat,112,true);
  const detailG=pool(gate,'二校门 · 新梢',lush,56,false);
  const grassG=pool(gate,'门前草丛',lush,36,false);
  const litterG=pool(gate,'门前落叶',mat,36,false);
  for(const s of [-1,1]){
    for(const u of [2.48,4.96])planter(stone,green,petal,shadeG,s*u,1.72);
    for(let k=0;k<14;k++){
      if(s<0 && k<8)continue;
      const z=-1.45-k*1.44;
      const xx=(s<0?9.06-Math.max(0,k-8)*.763:Math.min(11.67,5.55+Math.max(0,z+21)*.51))+range(-.14,.17);
      bush(hedgeG,detailG,shadeG,s*xx,0,z,range(.74,1.18),range(.85,1.3),range(.57,1.19),boxleaf);
      meadow(grassG,s*(xx-.7),0,z,1.16,1.45,79,.16,grasses,true);
    }
    for(let k=0;k<8;k++){
      const x=s*range(4.81,6.71)-(s<0?2.5:0),z=-24-1.7*k;
      bush(hedgeG,detailG,shadeG,x,.054,z,range(.64,1.14),range(.85,1.12),range(.53,1.44),edgeFoliage);
      meadow(grassG,s*4.2,.054,z,.97,1.64,65,.17,grasses,true)
    }
    litter(litterG,4.7*s,.22,7.68,86,6.5,3.52);
    litter(litterG,5.15*s,.207,-1.4,46,4,5);
    litter(litterG,2.56*s,.19,-28.5,58,.57,12);
    litter(litterG,7.5*s,.22,10.5,62,4.1,6);
  }
  // Two small stone tree pits along the west edge of the forecourt.
  for(const [x,z] of [[-5.38,-4.17],[-3.6,-10.1]]){
    const y=.207;
    for(const s of [-1,1]){
      box(stone,x+s*.99,y+.069,z,.146,.145,2.13,0xb1aea4);
      box(stone,x,y+.069,z+s*.992,1.84,.145,.146,0xb9b8ae)
    }
    box(stone,x,y+.032,z,1.85,.068,1.85,0x514330);
    for(let j=0;j<8;j++){
      const a=j*tau/8,sx=x+.647*cs(a),sz=z+.647*sn(a);
      bush(hedgeG,detailG,shadeG,sx,y+.067,sz,.318,.318,range(.264,.473),edgeFoliage)
    }
    meadow(grassG,x,y+.066,z,1.81,1.81,176,.17,grasses,true)
  }
  litter(litterG,0,.22,8.9,74,8,6.4);
  litter(litterG,0,.207,-3.1,49,6.85,12.4);
  for(let i of [stone,green,petal,shadeG,hedgeG,detailG,grassG,litterG])i.finish();
  const benches=pool(hall,'大礼堂 · 长椅',mat,92,true);
  const shadeH=pool(hall,'大礼堂 · 接触阴影',occlusion,88,false,false);
  const hedgeH=pool(hall,'大礼堂 · 绿篱',mat,140,true);
  const tipsH=pool(hall,'大礼堂 · 灌木细节',lush,67,false);
  const grassH=pool(hall,'大礼堂 · 草叶',lush,50,false);
  const litterH=pool(hall,'大礼堂 · 落叶',mat,40,false);
  function bench(x,z){
    const base=.0,iron=0x364137;
    shade(shadeH,x,base+.008,z,1.42,.7);
    for(let s of [-1,1]){
      const u=x+s*.691;
      for(let t of [-1,1]){
        box(benches,u,base+.20,z+.17*t,.052,.41,.056,iron);
        box(benches,u,base+.024,z+.17*t,.103,.05,.134,iron)
      }
      box(benches,u,base+.413,z,.055,.067,.521,iron);
      box(benches,u,base+.628,z-.24,.044,.56,.044,iron);
      box(benches,u,base+.563,z+.16,.034,.23,.034,iron);
      box(benches,u,base+.68,z-.027,.058,.047,.446,iron)
    }
    for(let i=0;i<5;i++)box(benches,x,base+.465,z-.184+i*.096,1.85,.043,.084,choose([0xa3734b,0x855433,0x8a5c38,0x93623b]));
    for(let i=0;i<3;i++)box(benches,x,base+.634+i*.11,z-.207,1.85,.097,.039,choose([0xa3734b,0x855433,0x8a5c38,0x93623b]))
  }
  for(const s of [-1,1]){
    bench(s*19.7,26.65);
    for(let k=0;k<10;k++){
      const x=s*(10.49+k*1.28),z=24.35+range(-.18,.18);
      bush(hedgeH,tipsH,shadeH,x,0,z,.9,range(.79,1.17),range(.55,.73),boxleaf);
      meadow(grassH,x,0,z+1.04,1.23,.57,78,.121,grasses,true)
    }
    for(let k=0;k<10;k++){
      const x=s*range(15.7,17.15),z=21.5-1.88*k;
      bush(hedgeH,tipsH,shadeH,x,0,z,range(1.09,1.8),range(1.33,1.7),range(.74,1.67),edgeFoliage);
      meadow(grassH,x,0,z+1.1,2.1,1.67,84,.155,grasses,false)
    }
    litter(litterH,s*16,.16,30.2,128,10.4,1.12);
    litter(litterH,s*16,.08,41.75,175,17.1,5);
    litter(litterH,s*15,.175,47.1,157,18.4,1.42);
    for(let k=0;k<6;k++){
      const edge=pool(hall,'大草坪 · 边缘草叶',lush,29,false);
      const z=68+k*16,x=s*26.31+(z-61)*.025;
      meadow(edge,x,.1,z,1.53,15.5,605,.091,grasses,k%3===0);
      edge.finish();
    }
  }
  for(let i of [benches,shadeH,hedgeH,tipsH,grassH,litterH])i.finish();
  // Fine, irregular sward beneath the main viewing axis. Only patches close to the walker are submitted.
  const patch=pool(hall,'大草坪 · 近景草纹',lush,0,false);
  meadow(patch,0,.10,0,5.4,5.4,238,.093,grasses,false);
  const sourcePatch=patch.finish();
  hall.remove(sourcePatch);pools.pop();
  const patches=new T.InstancedMesh(sourcePatch.geometry,lush,180);
  patches.name='大草坪 · 近景草纹';patches.receiveShadow=true;patches.frustumCulled=false;hall.add(patches);
  const patchTiles=[];
  for(let row=0;row<18;row++)for(let col=0;col<10;col++){
    const px=-25+col*5.4+row*.14,pz=62.72+row*5.4;
    const wx=hall.position.x+px*cs(.055)+pz*sn(.055),wz=hall.position.z+pz*cs(.055)-px*sn(.055);
    const m=new T.Matrix4().makeRotationY(Math.floor(rnd()*4)*tau*.25);
    const k=range(.79,1.14);m.scale(new T.Vector3(1,k,1)).setPosition(px,.10*(1-k),pz);
    patchTiles.push([wx,wz,m])
  }
  patches.visible=false;
  let enabled=true,lastX=1e6,lastZ=1e6,aerialMode=false;
  function update(x,z,aerial){
    if(!enabled)return;
    if(aerial===aerialMode&&Math.abs(lastX-x)+Math.abs(lastZ-z)<1.2)return;
    aerialMode=aerial;lastX=x;lastZ=z;
    patches.count=0;
    if(!aerial)for(const [X,Z,m] of patchTiles)if((x-X)**2+(z-Z)**2<17*17)patches.setMatrixAt(patches.count++,m);
    patches.visible=patches.count>0;
    if(patches.visible)patches.instanceMatrix.needsUpdate=true;
    for(const [mesh,X,Z,r] of pools)mesh.visible=!aerial&&(x-X)*(x-X)+(z-Z)*(z-Z)<r*r;
  }
  function setVisible(b){enabled=!!b;root.visible=enabled;lastX=1e6}
  return {update,setVisible};
}
