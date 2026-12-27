// Fictional interiors for the league. The campus renderer draws this backdrop
// once on entry (and on resize); the live fighters are in a separate canvas.
function createHalls(T) {
  const pi=Math.PI, tau=2*pi;
  let current;

  function paint(w,h,fn) {
    const c=document.createElement('canvas');
    c.width=w; c.height=h;
    fn(c.getContext('2d'),w,h);
    const t=new T.CanvasTexture(c);
    t.colorSpace=T.SRGBColorSpace;
    t.anisotropy=4;
    return t;
  }
  function circle(p,x,y,r) {
    p.beginPath(); p.arc(x,y,r,0,tau); p.stroke();
  }
  function line(p,...points) {
    p.beginPath(); p.moveTo(points[0],points[1]);
    for(let j=2;j<points.length;j+=2) p.lineTo(points[j],points[j+1]);
    p.stroke();
  }
  function inscription(text,vertical=false) {
    return paint(vertical?172:900,vertical?940:250,(p,w,h)=>{
      const g=p.createLinearGradient(0,0,w,h);
      g.addColorStop(0,'#ffdb80'); g.addColorStop(.43,'#fffad6'); g.addColorStop(1,'#de9940');
      p.strokeStyle=g; p.fillStyle=g;
      p.lineWidth=5;p.strokeRect(6,6,w-12,h-12);
      p.lineWidth=2;p.strokeRect(19,19,w-38,h-38);
      for(const x of [19,w-19]) for(const y of [19,h-19]) p.fillRect(x-7,y-7,14,14);
      const gap=(vertical?h:w)/(text.length+1);
      p.font='bold '+(vertical?111:159)+'px KaiTi, STKaiti, "Noto Serif CJK SC", serif';
      p.textAlign='center'; p.textBaseline='middle';
      p.shadowColor='#000';p.shadowOffsetY=6;p.shadowBlur=6;
      [...text].forEach((ch,i)=>p.fillText(ch,vertical?w/2:gap*(i+1),vertical?gap*(i+1):h*.52));
    });
  }

  // Each crest uses one of the 21 visual motifs, in the almanac's order.
  function medallion(id) {
    return paint(768,768,p=>{
      p.translate(384,384); p.lineJoin=p.lineCap='round';
      const metal=p.createLinearGradient(-250,-300,160,310);
      ['#e49e45','#ffe696','#fff9d9','#e1a048','#ffeda1'].forEach((c,i)=>metal.addColorStop(i/4,c));
      p.fillStyle=p.strokeStyle=metal;
      p.lineWidth=8; circle(p,0,0,349); circle(p,0,0,273);
      p.lineWidth=2; circle(p,0,0,336);circle(p,0,0,259);
      for(let j=0;j<72;j++) {
        p.rotate(tau/72);
        if(j%9===0) {
          line(p,282,0,309,15,335,0,309,-15,282,0);
          circle(p,309,0,5);
        } else line(p,326,0,j%3?315:296,0);
      }
      p.shadowColor='#f6bf7690';p.shadowBlur=19;
      p.lineWidth=16;
      const l=(...pts)=>line(p,...pts), ring=(...pts)=>circle(p,...pts);
      const repeat=(n,fn)=>{p.save();for(let i=0;i<n;i++){fn(i);p.rotate(tau/n)}p.restore()};
      const oval=(x,y,w,h,angle=0)=>{
        p.beginPath();p.ellipse(x,y,w,h,angle,0,tau);p.stroke();
      };
      switch(id) {
        case 0: l(57,-178,-100,21,-15,21,-59,178,110,-21,23,-21,57,-178);break;
        case 1: l(-170,-124,179,-46,-129,113,-24,-23,-170,-124);l(179,-46,-24,-23);break;
        case 2: ring(0,-107,33); ring(-101,78,33); ring(101,78,33);break;
        case 3: l(-77,-72,-149,0,-77,72); l(77,-72,149,0,77,72);l(36,-127,-36,127);break;
        case 4: l(-150,119,155,119);l(-150,18,-48,-51,26,-14,117,-118,66,-118);l(117,-118,117,-65);
          for(let i=0;i<4;i++)p.fillRect(-125+71*i,61-i*30,35,45+i*30);break;
        case 5: oval(0,0,155,124,-.64); ring(72,4,19);
          for(let i=0;i<3;i++)ring(-92+40*i,-8-i*33,10);break;
        case 6: ring(0,0,22);l(0,30,-38,141,38,141,0,30);
          repeat(2,()=>{for(const r of [80,136,184]){p.beginPath();p.arc(0,0,r,-.72,.72);p.stroke()}});break;
        case 7: l(-125,-26,-94,88,72,88,104,-26,-125,-26);l(105,-12,146,-12,125,49,88,49);
          l(-115,130,110,130);l(-58,-73,-76,-110,-58,-150);l(12,-73,-6,-110,12,-150);break;
        case 8: ring(0,0,68);repeat(8,()=>l(111,-46,123,-27,161,-27,161,27,123,27,111,46));break;
        case 9: l(-179,55,179,55);l(-167,48,-98,-89,0,48,98,-89,167,48);l(-99,116,-99,-89,98,-89,98,116);break;
        case 10: p.beginPath();p.moveTo(0,-167);p.bezierCurveTo(298,236,-298,236,0,-167);p.stroke();l(-48,42,-35,69,-6,87);break;
        case 11: ring(0,-119,27);l(-114,145,0,-94,114,145);l(-120,48,121,48);break;
        case 12: oval(0,-32,46,121);for(const s of [-1,1])oval(s*74,10,41,107,s*.78);l(-124,123,124,123);break;
        case 13: repeat(3,()=>{ring(0,-118,41);l(0,-73,0,-26)});ring(0,0,31);break;
        case 14:
          for(const s of [-1,1]) {
            p.beginPath();p.moveTo(64*s,-148);
            p.bezierCurveTo(-150*s,-74,150*s,74,-64*s,148);p.stroke();
          }
          p.lineWidth=9;
          for(const y of [-90,-64,-38,38,64,90])l(-20,y,20,y);
          break;
        case 15: p.beginPath();for(let i=0;i<=144;i++){const a=tau*i/144;p.lineTo(165*Math.sin(a),79*Math.sin(2*a))}p.stroke();break;
        case 16: repeat(3,()=>oval(0,0,177,63));ring(0,0,12);break;
        case 17: repeat(3,()=>{l(0,-35,0,-106,80,-135);ring(83,-135,16)});ring(0,0,35);break;
        case 18: l(-86,132,86,132);l(0,-132,0,132);l(-114,-72,114,-72);
          for(const x of [-106,106])l(x,-72,x-43,49,x+43,49,x,-72);break;
        case 19: l(-140,-104,143,-104,143,93,-139,93,-140,-104);p.strokeRect(-93,-52,75,77);
          l(-91,57,89,57);for(const y of [-54,-15,21])l(29,y,88,y);break;
        case 20: l(0,-55,-72,-97,-156,-97,-156,66,-72,66,0,111,72,66,156,66,156,-97,72,-97,0,-55,0,111);break;
      }
    });
  }

  function build(id) {
    const final=id===21;
    const scene=new T.Scene(), room=new T.Group(), camera=new T.PerspectiveCamera(50,1,.1,75);
    const book=League.book[id], accent=final?'#973c25':book.color;
    const dark=final?0x4c1810:0x201d34, wood=final?0x9c3520:0x5c3830;
    const brass=0xd19340, gold=0xffd181, shadow=0x180f20;
    scene.background=new T.Color(dark);
    scene.fog=new T.FogExp2(final?0x572323:0x453258,.015);
    scene.add(room);
    let seed=901;
    function rand() {seed=(seed*16807)%2147483647;return seed/2147483647}
    const geometry={
      block:new T.BoxGeometry(), round:new T.CylinderGeometry(.5,.5,1,24), gold:new T.BoxGeometry()
    };
    const satin=new T.MeshPhongMaterial({shininess:19,specular:0x24161a});
    const batches={block:[],round:[],gold:[]};
    const pose=new T.Object3D();
    function add(type,x,y,z,w,h,d,color,ry=0,rz=0) {
      pose.position.set(x,y,z); pose.scale.set(w,h,d); pose.rotation.set(0,ry,rz);pose.updateMatrix();
      batches[type].push([pose.matrix.clone(),new T.Color(color)]);
    }
    const box=(...a)=>add('block',...a), trim=(...a)=>add('gold',...a);
    const cylinder=(...a)=>add('round',...a);
    const plane=new T.PlaneGeometry();
    function picture(map,x,y,z,w,h,ry=0,props={}) {
      const mesh=new T.Mesh(plane,new T.MeshBasicMaterial({map,alphaTest:.04,...props}));
      mesh.scale.set(w,h,1);mesh.position.set(x,y,z);mesh.rotation.y=ry;room.add(mesh);
      return mesh;
    }
    const sky=paint(1536,1024,(p,w,h)=>{
      const g=p.createLinearGradient(0,0,0,h);
      const colors=final?['#fa993f','#ffcf72','#ffeed0','#f9b350','#ae4730']:['#619acc','#a2cbe5','#fff4c8','#f8cd86','#9b6982'];
      colors.forEach((c,i)=>g.addColorStop(i/4,c));p.fillStyle=g;p.fillRect(0,0,w,h);
      for(let i=0;i<3;i++){
        p.fillStyle=['#a45b5455','#62374c76','#2b203cba'][i];p.beginPath();p.moveTo(0,h);
        for(let x=0;x<=w;x+=4) p.lineTo(x,670+106*i+Math.sin(x*.014+i)*41+Math.sin(x*.042)*11+rand()*34);
        p.lineTo(w,h);p.fill();
      }
    });
    const flare=paint(128,128,p=>{
      const g=p.createRadialGradient(64,64,0,64,64,64);
      g.addColorStop(0,'#fff2bb');g.addColorStop(.28,'#ffbd6c6e');g.addColorStop(1,'#ff944600');
      p.fillStyle=g;p.fillRect(0,0,128,128);
    });
    const soft={transparent:true,depthWrite:false,blending:T.AdditiveBlending,alphaTest:0};
    function glow(x,y,z,r,alpha) {
      const g=picture(flare,x,y,z,r,r,0,{...soft,opacity:alpha});
      g.renderOrder=3;
    }
    const shaft=paint(256,512,(p,w,h)=>{
      for(let i=0;i<160;i++){
        const x=w*rand(),d=rand()*22;
        const g=p.createLinearGradient(0,0,0,h);
        g.addColorStop(0,'#fff0c500');g.addColorStop(.22,'#fff0c517');g.addColorStop(1,'#fff0c500');
        p.fillStyle=g;p.fillRect(x,0,d,h);
      }
    });
    function beam(x,y,z,r,alpha) {
      const ray=picture(shaft,x,y,z,2.45,14,0,{...soft,opacity:alpha});
      ray.rotation.z=r;ray.renderOrder=2;
    }
    // Panelling, gallery bays and the coffered ceiling.
    box(0,6.2,-8.28,20,12.5,.5,dark);
    box(0,12,4,20,.32,25,shadow);
    for(let j=0;j<=8;j++) {
      const z=-7.7+j*3;
      box(0,11.4,z,19.6,.45,.33,wood);
      trim(0,11.15,z,19.5,.055,.21,brass);
      box(-9+j*2.25,11.54,4,.22,.4,24,dark);
    }
    function column(x,z,r) {
      cylinder(x,5.48,z,r,10.38,r,wood);
      for(const [y,w,h,c] of [[.2,1.93,.4,dark],[.48,1.74,.17,brass],[.81,1.38,.52,dark],
        [1.14,1.31,.1,gold],[1.32,1.06,.07,brass],[8.85,1.11,.07,brass],
        [9.15,1.29,.21,gold],[9.49,1.42,.44,dark],[9.78,1.58,.14,brass]]) {
        cylinder(x,y,z,w*r,h,w*r,c);
      }
      for(let i=0;i<3;i++) {
        box(x,9.96+i*.35,z,r*2+i*.68,.32,r*1.83+i*.27,i===1?brass:wood);
      }
      if(!final) for(let i=0;i<12;i++) {
        const a=tau*i/12;
        trim(x+r*.5*Math.cos(a),5.14,z+r*.5*Math.sin(a),.026,7.85,.026,brass);
      }
    }
    function bay(x,z,sign) {
      const yaw=sign*pi/2, dx=Math.cos(yaw),dz=-Math.sin(yaw);
      const panel=(off,y,front,w,h,d,c)=>box(x+dx*off+sign*front,y,z+dz*off+dx*front,w,h,d,c,yaw);
      const opening=picture(sky,x,5.78,z,3.32,6.87,yaw);
      opening.geometry=plane.clone();
      const uv=opening.geometry.attributes.uv, u0=.495+.023*(x-sign*(z+7.37));
      for(let j=0;j<uv.count;j++)uv.setX(j,.5+(u0-.5)*.55+(uv.getX(j)-.5)*.235);
      for(const j of [-1,1])panel(j*1.65,5.71,.04,.21,7.4,.25,wood);
      for(let i=-2;i<=2;i++) panel(i*.544,5.78,.05,.063,6.85,.12,dark);
      for(const y of [2.38,2.62,3.2,5.05,7.75,8.37,8.84,9.18])panel(0,y,.09,3.4,.102,.19,wood);
      if(final) {
        for(let i=-5;i<=5;i++) for(const y of [2.9,8.08,8.6]) panel(i*.279,y,.07,.046,.64,.13,wood);
      } else {
        for(let i=-4;i<=4;i++)panel(.343*i,8.6,.09,.037,.94,.15,brass);
      }
      panel(0,2.21,.13,3.71,.24,.56,wood);panel(0,2.34,.19,3.68,.043,.54,brass);
      panel(0,1.02,.03,3.68,2.04,.3,shadow);
      const bookColors=[0x924032,0x475373,0x69504d,0x714332,0x936040,accent];
      for(let i=0;i<4;i++) {
        panel(0,.13+.50*i,.26,3.61,.083,.49,wood);
        if(final) {
          for(let j=0;j<9;j++)panel((j-4)*.381,.37+i*.50,.17,.038,.45,.12,wood);
        }
        if(!final)for(let j=0;j<22;j++) {
          const h=.27+.148*rand();
          panel((j-10.5)*.136,.17+i*.50+h*.5,.284,.115,h,.32,bookColors[Math.floor(rand()*6)]);
        }
      }
    }
    function lantern(x,y,z,r) {
      cylinder(x,(11+y)*.5,z,.04,11-y,.04,brass);
      const body=new T.Mesh(new T.SphereGeometry(r,12,8),new T.MeshBasicMaterial({color:final?0xff9938:0xffe6ab}));
      body.position.set(x,y,z);body.scale.y=1.22;room.add(body);
      for(const k of [-1,1])cylinder(x,y+k*r*1.07,z,1.21*r,.16,1.21*r,brass);
      for(let i=0;i<10;i++) {
        const a=tau*i/10;
        cylinder(x+r*.915*Math.cos(a),y,z+r*.915*Math.sin(a),.021,r*1.13,.021,brass);
      }
      cylinder(x,y-r*2.07,z,.07,r*1.7,.07,final?0xef5225:gold);
      glow(x,y,z+r,6*r,.59);
    }
    for(const s of [-1,1]) {
      box(9.65*s,6,4,.38,12,25,dark);
      for(const x of [4.9,8.04])bay(s*x,-7.92,0);
      for(const x of [3.18,6.42,9.19])column(x*s,-7.37,x===3.18?.72:.49);
      for(let j=0;j<5;j++) {
        const z=-7.36+j*4.1;
        bay(s*9.39,z+2.07,-s);
        column(s*8.91,z,.65);
        box(s*8.84,10.5,z+2.04,1.1,1.36,4.12,wood);
        trim(s*8.24,10.05,z+2.04,.1,.1,4.08,gold);
        lantern(s*7.48,7.38,z+1.83,.38);
      }
      lantern(s*3.93,7.06,-6.58,.48);
      beam(s*5.47,5.62,-3.64,-s*.49,.18);
      beam(s*7.84,5.61,.15,-s*.49,.25);
    }
    box(0,10.46,-7.21,19.1,1.22,.74,wood);
    for(const y of [9.89,10.05,10.89])trim(0,y,-6.82,18.92,.079,.091,brass);
    for(let i=-12;i<=12;i++) {
      trim(i*.685,10.46,-6.8,.292,.292,.056,brass,0,pi/4);
      box(i*.685,10.46,-6.76,.17,.17,.055,dark,0,pi/4);
    }
    // Backlit motes just inside the windows.
    const specks=[];
    for(let i=0;i<420;i++)specks.push((i%2?1:-1)*(2.9+rand()*6),1.2+rand()*8,rand()*9-6);
    const cloud=new T.BufferGeometry();
    cloud.setAttribute('position',new T.Float32BufferAttribute(specks,3));
    scene.add(new T.Points(cloud,new T.PointsMaterial({...soft,map:flare,color:0xffdf94,size:.09,opacity:.63})));
    // The inner dais and its department crest, or a moon window and couplets.
    box(0,5.04,-7.81,6.19,9.9,.25,accent);
    for(const s of [-1,1])for(let i=0;i<9;i++) {
      box(s*(1.94+i*.117),4.92,-7.58,.062,9.52,.16,i%3?dark:brass);
    }
    for(let i=0;i<5;i++) {
      box(0,.114+i*.206,-5.25-i*.336,11.5-i*.43,.216,4.8-i*.43,i%2?dark:wood);
      trim(0,.211+i*.206,-2.84-i*.551,11.5-i*.43,.034,.065,brass);
    }
    const sealY=4.24;
    const disc=new T.Mesh(new T.CircleGeometry(2.17,72),final?
      new T.MeshBasicMaterial({map:sky}):new T.MeshPhongMaterial({color:new T.Color(accent).multiplyScalar(.39)}));
    disc.position.set(0,sealY,-7.33);room.add(disc);
    for(const r of [2.17,2.28]) {
      const hoop=new T.Mesh(new T.TorusGeometry(r,.045,8,80),new T.MeshBasicMaterial({color:gold}));
      hoop.position.set(0,sealY,-7.23);room.add(hoop);
    }
    if(final) {
      const sun=new T.Mesh(new T.CircleGeometry(.89,64),new T.MeshBasicMaterial({color:0xffffdb}));
      sun.position.set(0,sealY,-7.25);room.add(sun);
      glow(0,sealY,-6.7,5,.53);
      for(const s of [-1,1]) {
        for(let j=0;j<4;j++) {
          const n=1.18+j*.254,d=2*Math.sqrt(2.17*2.17-n*n);
          box(s*n,sealY,-7.18,.074,d,.11,wood);
          box(0,sealY+s*n,-7.18,d,.074,.11,wood);
        }
        box(2.56*s,sealY,-7.01,.62,5.13,.21,dark);
        picture(inscription(s>0?'自强不息':'厚德载物',true),s*2.56,sealY,-6.88,.61,5.01);
      }
    } else picture(medallion(id),0,sealY,-7.27,4.34,4.34,0,{transparent:true,alphaTest:.005});
    box(0,7.92,-7.28,5.16,1.62,.4,brass);
    box(0,7.92,-7.03,4.96,1.45,.16,shadow);
    picture(inscription(final?'工字厅':book.dept),0,7.92,-6.92,4.81,1.32);

    const floor=paint(1024,1024,(p,w,h)=>{
      const g=p.createRadialGradient(512,353,0,512,440,679);
      g.addColorStop(0,final?'#89543b':'#675868');g.addColorStop(.5,'#30212c');g.addColorStop(1,'#171222');
      p.fillStyle=g;p.fillRect(0,0,w,h);
      p.strokeStyle='#141022';p.lineWidth=3;
      for(let i=0;i<20;i++) {line(p,i*52,0,i*52,h);line(p,0,i*52,w,i*52)}
      p.strokeStyle='#d7a663'; p.lineWidth=2;
      for(const x of [384,392,632,640])line(p,x,0,x,h);
      for(const r of [155,166,175,225])circle(p,512,498,r);
      p.translate(512,498);
      for(let j=0;j<48;j++){p.rotate(tau/48);line(p,180,0,j%2?190:216,0)}
    });
    const tile=picture(floor,0,-.01,4,22,26,0,{transparent:true,opacity:.79,depthWrite:false});
    tile.rotation.x=-pi/2;tile.renderOrder=1;
    // Mirror the opaque architecture across the floor before laying the tiles.
    const materials={block:satin,round:satin,gold:new T.MeshPhongMaterial({shininess:48,specular:0x915827})};
    const reflection=new T.Group();reflection.scale.y=-1;
    for(const type of Object.keys(batches)) {
      const batch=batches[type];
      if(!batch.length) continue;
      const m=new T.InstancedMesh(geometry[type],materials[type],batch.length);
      batch.forEach(([mat,col],i)=>{m.setMatrixAt(i,mat);m.setColorAt(i,col)});
      room.add(m);
    }
    for(const m of room.children) if(m!==tile && m.material.blending!==T.AdditiveBlending) reflection.add(m.clone());
    scene.add(reflection);
    const hemi=new T.HemisphereLight(0xffedcd,0x97637a,1.44);
    const key=new T.DirectionalLight(0xffddb1,1.4);key.position.set(4,7,5);
    scene.add(hemi,key);
    for(const x of [-5.5,5.5,0]) {
      const point=new T.PointLight(x?0xffad51:0xffdfb0,x?54:31,13);
      point.position.set(x,x?6:4,x?-4:-3);
      scene.add(point);
    }
    return {id,scene,camera};
  }
  function dispose() {
    const resources=new Set();
    current.scene.traverse(m=>{
      if(m.isInstancedMesh)resources.add(m);
      if(m.geometry)resources.add(m.geometry);
      if(m.material) {
        resources.add(m.material);
        if(m.material.map) resources.add(m.material.map);
      }
    });
    resources.forEach(r=>r.dispose());
  }
  function render(renderer,id,w,h) {
    if(current?.id!==id) {
      if(current)dispose();
      current=build(id);
    }
    const {camera,scene}=current;
    camera.aspect=w/h;
    camera.position.set(0,3.9,13+Math.max(0,1-camera.aspect)*6);
    camera.updateProjectionMatrix();
    const target=renderer.getRenderTarget(), clear=renderer.autoClear, shadows=renderer.shadowMap.enabled;
    const face=renderer.getActiveCubeFace(), mip=renderer.getActiveMipmapLevel();
    try {
      if(target)renderer.setRenderTarget(null);
      renderer.autoClear=true;renderer.shadowMap.enabled=false;
      renderer.render(scene,camera);
    } finally {
      renderer.autoClear=clear;renderer.shadowMap.enabled=shadows;
      if(target)renderer.setRenderTarget(target,face,mip);
    }
  }
  return {render};
}
