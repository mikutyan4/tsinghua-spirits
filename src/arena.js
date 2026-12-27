// A transparent, orthographic stage above the paused campus. Models and their
// materials belong to createFamiliar. Only the pose containers are animated here.
function createArena(T, canvas) {
  const renderer = new T.WebGLRenderer({canvas, alpha:true, antialias:true});
  renderer.setClearColor(0, 0);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  const scene = new T.Scene(), camera = new T.OrthographicCamera(-4,4,3,-3,.1,30);
  camera.position.z = 12;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pi = Math.PI, tau = 2*pi, sin = Math.sin, cos = Math.cos;
  const clamp = t => Math.max(0,Math.min(1,t));
  const smooth = v => { const t = clamp(v); return t*t*(3-2*t); };
  const group = parent => { const g = new T.Group(); parent.add(g); return g; };
  const light = (color,power,x,y,z) => {
    const sun = new T.DirectionalLight(color,power);
    sun.position.set(x,y,z);
    scene.add(sun);
    return sun;
  };
  scene.add(new T.HemisphereLight(0xfffaff,0xffdae2,2));
  const key = light(0xffeed8,2.12,-4.5,9,7.5);
  key.castShadow=true;
  key.shadow.mapSize.set(1024,1024);
  key.shadow.bias=-.00029;
  key.shadow.normalBias=.022;
  light(0xbbddff,2.4,3,3,-4);
  const flare = new T.PointLight(0xffffff,0,5);
  scene.add(flare);

  // Resolution-independent painted textures. The dial and outer vernier rotate
  // separately, so the engraving stays sharp without uploading a canvas per frame.
  function texture(res, paint) {
    const c = document.createElement('canvas');
    c.width = c.height = res;
    const p = c.getContext('2d');
    p.translate(res/2,res/2);
    p.scale(res/2,res/2);
    function disc(stops) {
      const g = p.createRadialGradient(0,0,0,0,0,1);
      stops.forEach(([at,color]) => g.addColorStop(at,color));
      p.fillStyle=g;
      p.fillRect(-1,-1,2,2);
    }
    function arc(r,width,color,start=0,end=tau) {
      p.beginPath(); p.arc(0,0,r,start,end);
      p.lineWidth=width; p.strokeStyle=color; p.stroke();
    }
    function gem(x,y,w,h,color) {
      p.fillStyle=color;
      p.beginPath(); p.moveTo(x+w,y);
      p.quadraticCurveTo(x,y,x,y+h); p.quadraticCurveTo(x,y,x-w,y);
      p.quadraticCurveTo(x,y,x,y-h); p.quadraticCurveTo(x,y,x+w,y);
      p.fill();
    }
    paint(p,disc,arc,gem);
    const map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    if(res>=512) map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    return map;
  }
  const glow = texture(128,(_,disc) => disc([
    [0,'#fff'],[.18,'#ffffffbe'],[.48,'#ffffff4a'],[.75,'#ffffff12'],[1,'#ffffff00']
  ]));
  const spark = texture(96,(_,disc,arc,gem) => {
    disc([[0,'#fff'],[.26,'#ffffff88'],[1,'#ffffff00']]);
    gem(0,0,.94,.97,'#fff');
  });
  const wave = texture(256,(_,disc) => disc([
    [0,'#ffffff00'],[.58,'#ffffff00'],[.85,'#ffffff44'],[.9,'#fff'],[.93,'#ffffff66'],[1,'#ffffff00']
  ]));
  const dial = (a,b) => texture(768,(p,disc,arc,gem) => {
    disc([[0,a+'ea'],[.32,a+'d9'],[.59,b+'c9'],[.68,b+'f0'],[.75,a+'dd'],[.89,a+'35'],[1,a+'00']]);
    // A fluted, bevelled lip. Only the camera-facing half is visible.
    const metal=p.createLinearGradient(-.75,0,.75,0);
    ['#784730','#ffecad','#fff9e4','#b15e45','#ffc468','#ffffcf','#ffba6a','#883f36']
      .forEach((c,i) => metal.addColorStop(i/7,c));
    function lip(r1,y1,r2,y2,color) {
      p.beginPath(); p.arc(0,y1,r1,0,pi);
      p.arc(0,y2,r2,pi,0,true); p.closePath();
      p.fillStyle=color; p.fill();
    }
    lip(.752,0,.683,.194,metal);
    lip(.729,.083,.684,.184,'#2b1649');
    lip(.708,.113,.702,.138,a);
    for(const [r,w,color] of [
      [.23,.005,'#ffffff80'],[.42,.005,a],[.57,.01,'#fff'],[.592,.013,'#ffe4a1'],
      [.72,.012,'#fff3d9'],[.749,.008,'#fff'],[.83,.005,a]
    ]) arc(r,w,color);
    p.strokeStyle = '#ffefceba';
    p.lineWidth = .005;
    for(let i=0;i<12;i++) {
      p.rotate(tau/12);
      p.beginPath(); p.moveTo(.19,0); p.lineTo(.445,-.119);
      p.lineTo(.57,0); p.lineTo(.445,.119); p.closePath(); p.stroke();
      gem(.557,0,.06,.031,'#ffffec');
    }
    for(let i=0;i<96;i++) {
      p.rotate(tau/96);
      p.fillStyle = i%4 ? '#fff6d4c0' : '#fff';
      p.fillRect(.68,-.004,i%4 ? .024 : .04,.008);
    }
  });
  const orbit = texture(768,(p,disc,arc,gem) => {
    for(let i=0;i<8;i++) {
      p.rotate(tau/8);
      arc(.65,.006,'#ffe09a',.04,.74);
      arc(.797,.014,'#fff7cf',.2,.58);
      arc(.883,.006,'#fff6d7',.08,.702);
      gem(.65,0,.06,.039,'#fff');
      gem(.882,0,.087,.05,'#ffdb82');
      gem(.882,0,.055,.025,'#fff');
      gem(.883,.093,.018,.018,'#fff');
      gem(.883,-.093,.018,.018,'#fff');
    }
  });
  const ward = texture(512,(p,disc,arc,gem) => {
    disc([[0,'#ffffff08'],[.63,'#ffffff10'],[.76,'#ffffff77'],[.84,'#ffffff33'],[1,'#ffffff00']]);
    arc(.78,.012,'#fff'); arc(.82,.003,'#fff');
    for(let i=0;i<6;i++) {
      p.rotate(tau/6);
      arc(.695,.009,'#fff',.08,.96);
      gem(.78,0,.11,.045,'#fff');
      p.beginPath(); p.moveTo(.78,0); p.lineTo(-.39,.6755);
      p.lineWidth=.004; p.strokeStyle='#ffffffbb'; p.stroke();
    }
    gem(0,0,.19,.47,'#ffffffdd');
  });
  const slash = texture(384,p => {
    for(let i=0;i<3;i++) {
      p.rotate(.17);
      p.beginPath();
      p.moveTo(-.85,.5);
      p.quadraticCurveTo(.22,.31,.65,-.74);
      p.quadraticCurveTo(.34,.5,-.85,.5);
      p.fillStyle=i===1?'#fff':'#ffffff8c';
      p.fill();
      p.scale(.89,.89);
    }
  });
  const square = new T.PlaneGeometry();
  function stamp(parent,map,color,order,count=0) {
    const mat = new T.MeshBasicMaterial({map,color,transparent:true,depthWrite:false});
    const m = count ? new T.InstancedMesh(square,mat,count) : new T.Mesh(square,mat);
    if(count) {
      m.frustumCulled = false;
      m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    }
    m.renderOrder = order;
    parent.add(m);
    return m;
  }
  function place(m,x,y,z,w,h,alpha,angle=0) {
    m.visible = alpha>.002 && w>0 && h>0;
    if(!m.visible) return;
    m.position.set(x,y,z);
    m.scale.set(w,h,1);
    m.rotation.z = angle;
    m.material.opacity = clamp(alpha);
  }
  const pose = new T.Object3D();
  function mote(m,i,x,y,z,w,h,angle) {
    pose.position.set(x,y,z); pose.scale.set(w,h,1);
    pose.rotation.z=angle; pose.updateMatrix();
    m.setMatrixAt(i,pose.matrix);
  }
  const sides = [0,1].map(i => {
    const anchor = group(scene), base = group(anchor), body = group(anchor);
    const soft = i ? '#ff9b74' : '#89d8ff', deep = i ? '#842757' : '#513096';
    const foot = stamp(base,dial(soft,deep),0xffffff,2);
    const compass = stamp(base,orbit,0xffffff,3);
    const shadow = stamp(base,glow,0x15092f,4);
    const halo = stamp(anchor,glow,soft,1);
    const embers = stamp(anchor,spark,0xfff3b0,5,16);
    return {anchor,base,body,foot,compass,shadow,halo,embers,sign:i?-1:1};
  });

  let width=0, height=0, span=0, raf=0, active=false, action=null;
  function layout() {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    // A party swap changes the actor bounds but must not clear the drawing buffer.
    if(width!==w || height!==h) {
      width=w; height=h;
      renderer.setPixelRatio(Math.min(devicePixelRatio||1,2,Math.sqrt(2400000/(width*height))));
      renderer.setSize(width,height,false);
    }
    span = 6*width/height;
    camera.left=-span*.5; camera.right=span*.5;
    camera.updateProjectionMatrix();
    const d=span*.246+1.51;
    Object.assign(key.shadow.camera,{left:-d,right:d,top:d,bottom:-d,near:.25,far:28});
    key.shadow.camera.updateProjectionMatrix();
    for(const a of sides) {
      // Keep wings, antlers and tails in frame even on tall phones.
      const size = Math.min((1.86+.09*a.stage)/a.extent.y,.411*span/a.extent.x,1.18/a.center.y);
      // Limit spell radius separately: a narrow character can still fill the
      // phone vertically, but its shield must not hide the opponent.
      a.unit = Math.min(1,size,a.extent.y*size/1.55,span*.19);
      a.space = Math.max(0,.24*span-size*(.5*a.extent.x-.26*a.sign*a.center.x));
      a.actor.position.set(-.74*a.center.x*size,0,0);
      a.actor.scale.setScalar(size);
      a.x = -a.sign*span*.246;
      a.y = .11-a.sign*(.12+.23*clamp(1-span/7));
      a.floor = Math.max(-1.145, a.y - a.center.y*size);
      a.anchor.position.set(a.x,a.floor,0);
      a.diameter = Math.min(3.65,span*.54);
      a.base.scale.set(a.diameter,.212*a.diameter,1);
      place(a.foot,0,0,-1.7,1,1,.97);
      place(a.compass,0,0,-1.6,1,1,.99);
    }
  }
  function enter(a,info) {
    if(a.defeated || !active) a.entered=performance.now();
    a.defeated=false;
    if(a.actor && a.id===info.id && a.stage===info.stage && a.roll===info.look?.roll) return;
    a.id=info.id; a.stage=info.stage; a.roll=info.look?.roll;
    a.model?.removeFromParent();
    a.body.clear();
    a.actor=group(a.body);
    a.model=createFamiliar(T,a.id,a.stage,true,info.look);
    a.actor.add(a.model);
    a.actor.rotation.set(.179,a.sign*.755,0);
    a.body.position.set(0,0,0); a.body.rotation.set(0,0,0); a.body.scale.setScalar(1);
    a.anchor.position.set(0,0,0); a.anchor.updateMatrixWorld(true);
    // Fit a few different phases once on entry. A resting frame alone misses
    // the highest part of a wingbeat and the outer swing of a moving tail.
    const box = new T.Box3().setFromObject(a.actor,true);
    for(const t of [.42,1.14,2.08,3.28,4.32]) {
      a.model.userData.animate(t);
      box.expandByObject(a.actor,true);
    }
    a.center=box.getCenter(new T.Vector3());
    a.extent=box.getSize(new T.Vector3());
    a.entered=performance.now();
  }
  function idle(a,t,now) {
    const k = reduced ? 1 : clamp((now-a.entered)/370);
    const bounce = sin(k*pi)*(1-k);
    a.body.visible=a.embers.visible=!a.defeated;
    if(a.defeated) {
      a.halo.visible=a.shadow.visible=false;
      return;
    }
    a.model.userData.animate(t);
    a.body.position.set(0,a.unit*bounce*.39,0);
    a.body.rotation.set(0,0,0);
    a.body.scale.setScalar(1-.5*(1-k)**3+.08*bounce);
    a.compass.rotation.z=t*.15*a.sign;
    const beat = .5+.5*sin(2*t);
    place(a.halo,0,a.y-a.floor,-2,3.5*a.unit,3.5*a.unit,.48+.09*beat+.31*bounce);
    place(a.shadow,a.actor.position.x/a.diameter,-.005,-1.4,.62,.76,.93-bounce);
    for(let j=0;j<a.embers.count;j++) {
      const s = (.087*t+(j*.618)%1)%1;
      const angle=j*2.4+t*.24;
      const d = (.018+.055*(.5+.5*sin(j*11+4*t)))*sin(pi*s)*a.unit;
      mote(a.embers,j,.37*a.diameter*cos(angle),a.unit*s*1.41+.066*a.diameter*sin(angle),
           1.33*sin(angle),d,d*1.65,angle*.12);
    }
    a.embers.instanceMatrix.needsUpdate=true;
  }

  // Streams of light are mesh strips with a changing centreline, width and hue.
  // All per-attack geometry lives for the duration of the arena, including swaps.
  const fx = group(scene), segments=48;
  const strips = Array.from({length:6},() => {
    const geo = new T.BufferGeometry(), index=[];
    const pos = new T.BufferAttribute(new Float32Array((segments+1)*6),3);
    pos.setUsage(T.DynamicDrawUsage);
    geo.setAttribute('position',pos);
    for(let i=0;i<2*segments;i+=2) index.push(i,i+1,i+2,i+2,i+1,i+3);
    geo.setIndex(index);
    const mesh = new T.Mesh(geo,new T.MeshBasicMaterial({
      transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true
    }));
    mesh.frustumCulled=false; mesh.renderOrder=8;
    fx.add(mesh);
    return mesh;
  });
  const seal = stamp(fx,ward,0xffffff,6);
  const crown = stamp(fx,orbit,0xffeeaa,7);
  const nimbus = stamp(fx,glow,0xffffff,9);
  const core = stamp(fx,spark,0xfffee8,10);
  const strike = stamp(fx,slash,0xfffee8,10);
  const pulse = stamp(fx,wave,0xffffff,11);
  const shock = stamp(fx,wave,0xffffff,12);
  const burst = stamp(fx,spark,0xffffff,13,56);
  const dust = stamp(fx,spark,0xfff3cf,14,32);
  const barrier = stamp(fx,ward,0x9bf9fc,15);
  const farewell = stamp(fx,spark,0xffffcd,16);
  const spectacle=createSpectacle(T,fx);
  // Indexed like the almanac. Lightning, gusts, ink, flame and petals have
  // different paths and impact shapes independently of the player's colour.
  const schools = [
    'arc','wind','ink','fire','wind','petal','arc','petal','arc','ink','wind',
    'ink','petal','fire','petal','ink','wind','arc','fire','wind','petal'
  ];
  const timing = {attack:[340,620],skill:[405,735],ultimate:[480,880],guard:[260,610]};
  function trace(motion,x0,y0,x1,y1,p,fade,power,time) {
    const arc = motion==='arc', ink = motion==='ink', petal = motion==='petal';
    for(let n=0;n<strips.length;n++) {
      const m=strips[n], pos=m.geometry.attributes.position;
      const beam = n<2;
      m.visible = p>0 && fade>.01 && (beam || n<4 || power>1.1);
      if(!m.visible) continue;
      m.material.opacity=fade*(n===0 ? .6 : n===1 ? .98 : .85);
      for(let j=0;j<=segments;j++) {
        const q=j/segments;
        const w=sin(pi*q), r=q*p;
        const spin = r*tau*(petal?2.1:1.15)+time*13+(n-2)*pi*.5;
        const zigzag = arc ? .08*sin(Math.floor(j/3)*13.4+Math.floor(time*24)) : 0;
        const ribbon = ink ? Math.asin(sin(spin))*.66 : sin(spin);
        const swirl = beam ? 0 : ribbon*(petal ? .31 : .185);
        const thickness = (n===0 ? .11 : n===1 ? .033 : petal ? .039 : .012)*power*w*fade;
        const x = x0+(x1-x0)*r;
        const y = y0+(y1-y0)*r+power*w*(zigzag+swirl+(motion==='fire' ? .12*w : 0));
        const z = 1.8+n*.02;
        pos.setXYZ(2*j,x,y-thickness,z); pos.setXYZ(2*j+1,x,y+thickness,z);
      }
      pos.needsUpdate=true;
    }
  }
  function animateAction(a,now) {
    const from = sides[a.side], shield=a.kind==='guard', physical=a.kind==='attack';
    const to = shield ? from : sides[1-a.side];
    const ultimate=a.kind==='ultimate', sign=from.sign;
    const elapsed=a.sample?a.sample(now)*a.duration:Math.max(0,now-a.start), p=clamp(elapsed/a.contact);
    const r=clamp((elapsed-a.contact)/(a.duration-a.contact));
    const fly = smooth((p-.38)/.62);
    const follow = 1-smooth(r), charge = sin(pi*clamp(p/.77));
    const hit = (1-r)**2*smooth((p-.93)/.07);
    const unit = Math.min(from.unit,to.unit), rebound=a.immune ? 0 : a.blocked ? .23 : 1;
    const power=unit*(ultimate ? 1.13 : physical ? .83 : 1)*(a.strong ? 1.14 : 1);

    const motion=reduced ? .19 : 1;
    const prep = Math.sin(pi*clamp(p/.44));
    const distance = Math.min((physical ? .32 : .105)*span, physical ? 3 : .84);
    from.body.position.x=sign*motion*(shield ? 0 : distance*fly*follow-prep*Math.min(.17*unit,from.space));
    from.body.position.y=motion*unit*(shield ? .08*sin(pi*p) : .31*sin(pi*fly)+.09*fly*follow);
    from.body.scale.set(1+.055*prep,1-.12*prep+.08*charge,1);
    from.body.rotation.z=motion*sign*(.12*prep-.165*fly*follow);
    if(a.spell){
      spectacle.draw(a.spell,from,to,p,r,reduced,now*.001+sign*.68);
      from.body.scale.setScalar(1);
    }
    from.shadow.position.x+=from.body.position.x/from.diameter;
    from.shadow.material.opacity=.79-.31*charge;
    from.compass.rotation.z+=sign*.46*charge;
    if(!shield) {
      const push = sin(pi*Math.sqrt(r))*(1-r)*rebound;
      to.body.position.x=sign*motion*Math.min(to.space,power*(push*.38+.06*hit*rebound*sin(r*43)));
      to.body.position.y=.24*motion*push*power;
      to.body.rotation.z=-sign*motion*.29*push;
      to.shadow.position.x+=to.body.position.x/to.diameter;
      camera.position.x=.043*power*sin(r*53)*hit*motion*rebound;
      camera.position.y=.034*power*sin(r*64)*hit*motion*rebound;
      camera.zoom=1+motion*((ultimate ? .046 : .02)*charge+.014*hit);
      camera.updateProjectionMatrix();
    }
    const x0=from.x+sign*.41*unit, y0=from.y;
    const x1=to.x-sign*(a.blocked ? .74 : .17)*unit, y1=to.y;
    const x=shield ? from.x : x0+(x1-x0)*fly;
    const y=shield ? from.y : y0+(y1-y0)*fly;
    const radius = (shield?2.92:ultimate?2.3:1.86)*unit;
    const glyph = physical||ultimate?0:shield?smooth(p)*follow:charge;
    place(seal,from.x,from.y,shield?1.65:-1.1,radius,radius,glyph*.91,sign*p*.54);
    place(crown,from.x,from.y,shield?1.68:-1.07,radius*1.14,radius*1.14,glyph,-sign*p);
    const defense = 2.5*to.unit;
    place(barrier,x1,y1,2.53,defense*.5,defense,a.blocked ? smooth((p-.49)*3)*follow : 0,sign*.21);
    const flash=shield ? .46*hit : hit;
    const light=ultimate?.18:1;
    const lightSize=power*(.84*charge+1.35*fly+1.39*flash);
    place(nimbus,x,y,2.1,lightSize,lightSize,light*(flash+.77*charge));
    const star = power*(.44*charge+flash*1.9);
    place(core,x,y,2.24,star*1.5,star,light*(.9*flash+.97*charge),sign*(p+r)*.4);
    const ring=power*(.4+Math.sqrt(r)*2.12);
    place(pulse,x,y,2.3,ring,ring,follow*fly*.92*light);
    place(shock,x,y,2.34,ring*1.64,ring*.6,hit*light,-sign*.51);
    place(strike,x,y,2.4,2.86*power,2.86*power,physical?fly*follow:0,sign*(p+r-.79)+(sign<0?pi:0));
    flare.position.set(x,y,1.81);
    flare.intensity=(charge*4.5+flash*12)*power;
    if(!shield && !physical && !ultimate) {
      trace(a.school,x0+from.body.position.x,y0,x1,y1,fly,(1-smooth(r*2.6))*fly,power,elapsed*.001);
    } else {
      for(const strip of strips) strip.visible=false;
    }

    // A tightening spiral in the windup breaks into directional tracers.
    dust.visible=!ultimate||p<.47;
    for(let i=0;i<dust.count;i++) {
      const angle=i*2.4+3*p;
      const d = power*(.87-.63*p+.21*sin(13*i));
      const s = power*(.071+.03*sin(i))*sin(pi*(ultimate?clamp(p/.47):p));
      const trail = (i%11)*.04*fly*(1-fly)*4;
      const x2=x+cos(angle)*d+(shield?0:(x0-x)*trail);
      mote(dust,i,x2,y+sin(angle)*d,2.4,s,s*1.83,angle);
    }
    dust.instanceMatrix.needsUpdate=true;
    burst.count = ultimate ? 18 : shield ? 22 : 34;
    for(let i=0;i<burst.count;i++) {
      const angle = i*2.39996;
      const d = power*(.16+(1-(1-r)**3)*(.68+.47*sin(17*i)));
      const s = power*(.075+.046*cos(23*i))*follow*smooth((p-.915)/.085);
      const leaf = a.school==='petal', bolt = a.school==='arc';
      const stretch = leaf ? 1.88 : bolt ? 6 : i%4 ? 3.2 : 1;
      const fall = shield ? -.48*r : .43*r*r;
      mote(burst,i,x+d*cos(angle),y+d*sin(angle)-fall*unit,2.5,
           stretch*s,leaf?1.35*s:s,angle+(leaf?4*r:0));
    }
    burst.instanceMatrix.needsUpdate=true;
    // Withdraw defeated familiars as starlight. The next show() supplies the
    // replacement; in the meantime the empty pedestal stays in the scene.
    const vanish = a.knockout ? smooth((r-.25)/.75) : 0;
    place(farewell,to.x,to.y,2.66,1.3*unit,1.83*unit,sin(pi*vanish),vanish*pi*.5);
    if(vanish>0) {
      to.body.scale.setScalar(Math.max(.001,1-vanish));
      to.body.position.y+=vanish*(to.y-to.floor);
      to.shadow.material.opacity*=1-vanish;
      to.halo.material.opacity+=.42*vanish;
      if(vanish===1) {
        to.defeated=true;
        to.body.visible=false;
      }
    }
    if(!a.sample && elapsed>=a.contact && !a.emitted) {
      a.emitted=true;
      canvas.dispatchEvent(new CustomEvent('impact',{detail:{side:a.side,kind:a.kind}}));
    }
    if(!a.sample && elapsed>=a.duration && action===a) finish();
  }
  function finish() {
    const done=action;
    action=null;
    spectacle.hide();
    canvas.parentElement.classList.remove('releasing');
    fx.visible=false;
    flare.intensity=0;
    camera.position.set(0,0,12);
    camera.zoom=1; camera.updateProjectionMatrix();
    if(done) done.resolve();
  }
  function frame(now) {
    if(!active) return;
    raf=requestAnimationFrame(frame);
    if(width!==(canvas.clientWidth||innerWidth) || height!==(canvas.clientHeight||innerHeight)) layout();
    for(const a of sides) idle(a,(reduced ? .18 : 1)*now*.001+a.sign*.68,now);
    if(action) animateAction(action,now);
    if(active) renderer.render(scene,camera);
  }
  function show(left,right) {
    finish();
    enter(sides[0],left); enter(sides[1],right);
    layout();
    if(!active) {
      active=true;
      frame(performance.now());
    }
  }
  // Optional event is the immutable strike from League.turn. Its actual
  // outcome drives the reaction; no damage logic is duplicated in the view.
  function play(side,kind,color,event,sample) {
    if(!active || !timing[kind]) return Promise.resolve();
    finish();
    const id=sides[side].id,family=Math.floor(id/21);
    const spell=kind==='ultimate'?SpiritCasts[family][id%21]:null;
    const [contact,duration]=spell?[spell.contact,spell.end]:timing[kind];
    const tint = new T.Color(spell?.color??color);
    if(spell){
      const el=canvas.parentElement;
      el.style.setProperty('--cast','#'+tint.getHexString());
      el.classList.add('releasing');
    }
    flare.color.copy(tint);
    for(const mesh of [nimbus,pulse,seal,burst,...strips]) {
      mesh.material.color.copy(tint).lerp(new T.Color(0xffffff),.14);
    }
    strips[1].material.color.set(0xffffff);
    strips[2].material.color.set(0xffedaf);
    const immune=kind!=='guard' && event?.hit===0;
    const blocked=immune || !!event?.blocked;
    const knockout=event?.after?.[side?'a':'d']?.hp===0;
    const strong=kind!=='guard' && !blocked && event?.factor===2;
    barrier.material.color.set(immune ? 0xd2abff : 0x9bf9fc);
    shock.material.color.set(strong ? 0xffbf47 : 0xffffff);

    fx.visible=true;
    return new Promise(resolve => {
      action={side,kind,spell,sample,contact,duration,resolve,start:performance.now(),
              immune,blocked,knockout,strong,emitted:false,school:schools[id>=147?Guardians.list[id-147].dept:id%21]};
    });
  }
  function hide() {
    active=false;
    cancelAnimationFrame(raf);
    finish();
    renderer.clear();
  }
  return {show,play,hide};
}
