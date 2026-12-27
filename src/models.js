/*
 * 清华园 · 院系精灵
 * 单位为米，面朝 +Z。每个活动关节合并为一份索引网格。
 * 同形态的实例共用几何和材质。移出场景即可，不要单独销毁实例的资源。
 */
var createFamiliar = (() => {
  function illustration(T,rare=false){
    // Use the viewer-facing normal for a plum ink edge and a warm rim.
    // The field uses this alone. Close-ups add a narrow inverted hull.
    const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.69,metalness:.015});
    mat.customProgramCacheKey=()=>rare?'spirit-aurora':'spirit-ink';
    mat.onBeforeCompile=shader=>{
      // Gild the coloured areas, preserving the value gradients, dark eye
      // contours and pure whites. No edits to shared vertex buffers.
      if(rare)shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec3 dye=diffuseColor.rgb;
        float topTone=max(dye.r,max(dye.g,dye.b));
        float chroma=topTone-min(dye.r,min(dye.g,dye.b));
        vec3 tint=mix(vec3(1.,.53,.055),vec3(.06,.78,.92),
                     smoothstep(.23,.72,(dye.r-dye.b)/max(.01,topTone)));
        diffuseColor.rgb=mix(dye, tint*(.12+.97*topTone),smoothstep(.022,.16,chroma)*.95);
      `);
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        float facing = abs(dot(normal, geometryViewDir));
        float plane = dot(normal, normalize(vec3(-.42,.80,.38)));
        float band = smoothstep(-.08,.01,plane);
        vec3 violet = vec3(.72,.73,.88);
        vec3 wash = mix(violet,vec3(1.08,1.045,1.03),band);
        float sheen = smoothstep(.18,.60,plane) * (1.0-smoothstep(.26,.5,facing));
        outgoingLight = outgoingLight * wash + sheen * (.065+.21*diffuseColor.rgb);
        vec3 border = vec3(.016,.007,.027)+.062*diffuseColor.rgb;
        outgoingLight = mix(border,outgoingLight,smoothstep(.035,.245,facing));
        #include <opaque_fragment>
      `)
    };
    return mat
  }
  const pools = new WeakMap();
  const ink=0x261935, night=0x3b2959, white=0xfffdf3, ivory=0xffe5b1,
    gold=0xffb52b, lemon=0xffe361, brass=0xbd5e1c, aqua=0x22e7dc,
    blush=0xff938b, teal=0x00887d, leaf=0x65bc4c, red=0xf13931;
  const tau = Math.PI*2;
  function build(T,id,stage,material) {
    const adult=stage===2, mid=stage>0, V=T.Vector3;
    const root=new T.Group(), poses=[];
    const family=Math.floor(id/21);
    const flying=family===2||[1,4,6,16,19,20].includes(id), soaring=family===2||[1,6,20].includes(id);
    let parent=root, buf;
    // Local coordinates are transformed into joint space before upload.
    function joint(x,y,z,paint,pose) {
      const save=parent, old=buf;
      parent=new T.Group();save.add(parent);
      parent.position.set(x,y,z);
      if(pose) {
        parent.name='joint-'+poses.length;
        poses.push(pose);
      }
      buf={p:[],c:[],i:[]};
      paint();
      if(buf.p.length) {
        const geo=new T.BufferGeometry();
        geo.setAttribute('position',new T.Float32BufferAttribute(buf.p,3));
        geo.setAttribute('color',new T.Float32BufferAttribute(buf.c,3));
        geo.setIndex(buf.i);geo.computeVertexNormals();
        const mesh=new T.Mesh(geo,material);
        mesh.castShadow=mesh.receiveShadow=true;
        parent.add(mesh);
      }
      parent=save;buf=old;
    }
    function both(fn){fn(-1);fn(1)}
    function stitch(a,b,n) {
      for(let j=0;j<n;j++) {
        const k=(j+1)%n;
        buf.i.push(a+j,a+k,b+j,b+j,a+k,b+k);
      }
    }
    function color(c) {
      if(Array.isArray(c)) return c.flat().map(v=>new T.Color(v));
      return [new T.Color(c)];
    }
    function vertex(p,pal,t,l=1) {
      const u=Math.max(0,Math.min(1,t))*(pal.length-1);
      const a=pal[Math.floor(u)],b=pal[Math.ceil(u)], f=u%1;
      buf.p.push(p.x,p.y,p.z);
      buf.c.push(l*(a.r+(b.r-a.r)*f),l*(a.g+(b.g-a.g)*f),l*(a.b+(b.b-a.b)*f));
    }
    function ball(c,x,y,z,w,h=w,d=w,rz=0,rx=0,ry=0) {
      const pal=color(c),n=Math.max(w,h,d)>.24?18:w<.055?8:12,m=n*2/3|0;
      const r=new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),p=new V();
      for(let k=0;k<=m;k++) {
        const t=k/m,az=(t-.5)*Math.PI, a=buf.p.length/3;
        for(let j=0;j<n;j++) {
          const u=j/n*tau;
          p.set(Math.sin(u)*Math.cos(az)*w,Math.sin(az)*h,Math.cos(u)*Math.cos(az)*d);
          p.applyQuaternion(r);p.x+=x;p.y+=y;p.z+=z;
          vertex(p,pal,t,.78+.25*t);
        }
        if(k)stitch(a-n,a,n);
      }
    }
    function box(c,x,y,z,w,h,d,rz=0,rx=0,ry=0) {
      const r=new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),pal=color(c);
      const p=new V();
      for(const [a,b,e,f] of [[4,5,7,6],[1,0,2,3],[0,4,6,2],[5,1,3,7],[6,7,3,2],[0,1,5,4]]){
        const i=buf.p.length/3;
        for(const j of [a,b,e,f]){
          p.set((j&1?.5:-.5)*w,(j&2?.5:-.5)*h,(j&4?.5:-.5)*d).applyQuaternion(r);
          p.x+=x;p.y+=y;p.z+=z;vertex(p,pal,j&2?1:0);
        }
        buf.i.push(i,i+1,i+2,i,i+2,i+3);
      }
    }
    // Curved tufts, fur and plumage. A transported frame keeps flat feathers
    // aligned during turns. Each station stores x,y,z,radius[,depth].
    function tuft(c,pts,n=9,steps=4) {
      const path=new T.CatmullRomCurve3(pts.map(a=>new V(...a)));
      const pal=color(c),m=(pts.length-1)*steps;
      let prev, b=new V(0,0,1);
      for(let k=0;k<=m;k++) {
        const t=k/m,v=k/steps,i=Math.min(pts.length-2,v|0),u=v-i;
        const w=Math.max(.0005,pts[i][3]*(1-u)+pts[i+1][3]*u);
        const d=Math.max(.0005,(pts[i][4]??pts[i][3])*(1-u)+(pts[i+1][4]??pts[i+1][3])*u);
        const p=path.getPoint(t),dir=path.getTangent(t);
        if(Math.abs(dir.dot(b))>.99)b=Math.abs(dir.y)<.99?new V(0,1,0):new V(1,0,0);
        const normal=new V().crossVectors(b,dir).normalize();
        b=new V().crossVectors(dir,normal);
        const a=buf.p.length/3;
        for(let j=0;j<n;j++){
          const theta=j/n*tau,q=p.clone().addScaledVector(normal,Math.cos(theta)*w).addScaledVector(b,Math.sin(theta)*d);
          vertex(q,pal,t,.93+.1*Math.cos(theta));
        }
        if(k)stitch(prev,a,n);
        if(k===0||k===m)for(let j=1;j<n-1;j++)buf.i.push(a,k?a+j:a+j+1,k?a+j+1:a+j);
        prev=a;
      }
    }
    function rod(c,r,...pts){tuft(c,pts.map(p=>[...p,r]),r<.035?7:10,pts.length===2?1:4)}
    function ring(c,x,y,z,w,h,r,flat=false) {
      const pts=[];
      for(let i=0;i<=24;i++){
        const t=i*tau/24;
        pts.push([x+w*Math.cos(t),y+(flat?0:h*Math.sin(t)),z+(flat?h*Math.sin(t):0),r]);
      }
      tuft(c,pts,7,1);
    }
    function star(c,x,y,z,s) {
      both(a=>box(c,x,y,z,s,s,.035,a*.78));
      ball(lemon,x,y,z+.021,s*.41,s*.41,.018);
    }
    function tail(fn,x=0,y=.5,z=-.3,k=.22) {
      joint(x,y,z,fn,(g,t,c)=>{g.rotation.y=k*(Math.sin(t*2.8)+1.6*(c?.load||0)-1.3*(c?.follow||0));g.rotation.x=.06*Math.cos(t*3.2)+.38*(c?.fire||0)});
    }
    function pairWings(x,y,z,fn,flap=.33) {
      both(a=>joint(a*x,y,z,()=>fn(a),(g,t,c)=>{
        g.rotation.z=a*(flap*Math.sin(t*(soaring?5.2:3.2))+.46*(c?.load||0)-.32*(c?.fire||0));g.rotation.y=a*(.09*Math.cos(t*3)+.32*(c?.follow||0));
      }));
    }
    function head(y,z,fn) {
      joint(0,y,z,fn,(g,t,c)=>{g.rotation.y=.13*Math.sin(1.74*t)+.19*(c?.load||0);g.rotation.x=.045*Math.cos(2.9*t)+.24*(c?.load||0)-.22*(c?.fire||0)+.1*(c?.follow||0);g.rotation.z=.055*Math.sin(2.48*t)});
    }
    function eyes(x,y,z,s=.074,iris=0x62539d,angle=0) {
      joint(0,y,z,()=>both(a=>{
        ball(ink,a*x,0,0,s,s*1.28,s*.64,a*angle);
        ball(iris,a*x,-s*.38,s*.31,s*.82,s*.71,s*.38,a*angle);
        ball(ink,a*x,s*.13,s*.47,s*.65,s*.87,s*.267,a*angle);
        ball(white,a*x-s*.27,s*.52,s*.613,s*.33);
        ball(white,a*x+s*.31,-s*.38,s*.625,s*.16);
      }),(g,t)=>{g.scale.y=1-.962*Math.pow(Math.max(0,Math.cos(t*1.92+id)),180)});
    }
    function face(c,w,h,d,iris=teal,snout=ivory,mask=null) {
      ball(c,0,0,0,w,h,d);
      both(a=>{
        if(mask)ball(mask,.49*w*a,0,d*.66,.39*w,.53*h,.25*d,a*.49);
        ball(blush,.63*w*a,-.28*h,.701*d,.136*w,.083*h,.068*d);
      });
      eyes(.477*w,.008*h,d*.855,w*.174,iris);
      if(snout) {
        ball(snout,0,-.29*h,.875*d,.448*w,.343*h,.368*d);
        ball(ink,0,-.16*h,1.22*d,.157*w,.097*h,.082*d);
        both(a=>rod(ink,.009,[0,-.29*h,1.24*d],[a*.092*w,-.361*h,1.24*d],[a*.163*w,-.29*h,1.21*d]));
      }
    }
    function ears(c,w=.36,h=.31,inner=blush) {
      both(a=>{
        tuft(c,[[a*w*.61,h*.55,0,w*.34,.115],[a*w*.89,h*1.11,0,w*.31,.099],[a*w*1.19,h*1.77,-.045,0]]);
        tuft(inner,[[a*w*.76,h*.78,.098,w*.146,.034],[a*w*.91,h*1.08,.098,w*.16,.027],[a*w*1.13,h*1.59,.011,0]]);
      });
    }
    function cheeks(c,w,h) {
      both(a=>{for(let i=0;i<2;i++)
        tuft(c,[[a*w*.57,-h*i*.3,0,w*.33],[a*w*.92,-h*(.05+i*.36),0,w*.25],[a*w*(1.33-.11*i),h*(.15-.51*i),-.035,0]]);
      });
    }
    function paws(c,foot,w=.21,y=.48,z=.25,r=.106) {
      both(a=>both(b=>{
        const spread=b===1?1.09:1.22;
        tuft(c,[[a*w,y,b*z,r*1.21],[a*w*spread,.18,b*z,r*.83],[a*w*spread,.085,b*z,r*.88]]);
        ball(foot,a*w*spread,.093,b*z+.042,r*1.19,.093,r*1.37);
      }));
    }
    function quad(c,foot,bib=ivory) {
      paws(c,foot);
      ball(c,0,.53,0,.344,.346,.52);
      ball(bib,0,.57,.31,.29,.335,.22);
    }
    function feet(c,w=.163) {
      both(a=>ball(c,a*w,.089,.043,.141,.091,.179,0,0,.11*a));
    }
    function belly(c,bib=ivory) {
      ball(c,0,.491,0,.365,.449,.316);
      ball(bib,0,.469,.139,.274,.337,.212);
    }
    function cap(c,g) {
      ball(c,0,.27,-.019,.36,.18,.32);
      ball(g,0,.235,.094,.413,.045,.348);
      if(mid)star(g,0,.321,.29,.096);
    }
    // Local helpers for the first seven families. Bake mirrored detail into the
    // current joint, including the winding correction for a reflected surface.
    function aLocal(x,y,z,ry,rz,paint,mirror=1,rx=0) {
      const start=buf.p.length,tri=buf.i.length;
      paint();
      const p=new V(),q=new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ'));
      for(let i=start;i<buf.p.length;i+=3) {
        p.fromArray(buf.p,i).applyQuaternion(q);
        buf.p[i]=(x+p.x)*mirror;buf.p[i+1]=y+p.y;buf.p[i+2]=z+p.z;
      }
      if(mirror<0)for(let j=tri;j<buf.i.length;j+=3){
        const a=buf.i[j];buf.i[j]=buf.i[j+1];buf.i[j+1]=a;
      }
    }
    function aMirror(fn){both(s=>aLocal(0,0,0,0,0,fn,s))}
    // A folded polygon with distinct front and back normals.
    function aPanel(c,points,peak,thickness=.035) {
      const col=color(c),center=new V(...peak);
      const area=points.reduce((v,[x,y],i)=>{
        const q=points[(i+1)%points.length];
        return v+x*q[1]-y*q[0];
      },0);
      if(area<0)points=points.slice().reverse();
      for(let i=0;i<points.length;i++){
        const p=new V(...points[i]),q=new V(...points[(i+1)%points.length]);
        const start=buf.p.length/3;
        vertex(center,col,1);vertex(p,col,0);vertex(q,col,.29);
        vertex(new V(center.x,center.y,center.z-thickness),col,.35);
        vertex(q,col,.13);vertex(p,col,0);
        buf.i.push(start,start+1,start+2,start+3,start+4,start+5);
      }
    }
    // Interpolated, offset elliptical sections create the cheekbones, barrel,
    // narrowed waist, cuffs, ankles and flared bases of horns and hooves.
    function aShape(c,rows,n=16) {
      const pal=color(c);
      for(let i=0;i<rows.length;i++) {
        const [y,w,d,z=0,x=0]=rows[i],j=buf.p.length/3;
        for(let k=0;k<n;k++) {
          const t=tau*k/n;
          vertex(new V(x+w*Math.sin(t),y,z+d*Math.cos(t)),pal,i/(rows.length-1));
        }
        if(i)stitch(j-n,j,n);
        if(!i||i===rows.length-1)for(let k=1;k<n-1;k++){
          // +Y points out of the last ring.
          buf.i.push(j,i?j+k:j+k+1,i?j+k+1:j+k);
        }
      }
    }
    function aGaze(x,y,z,w,iris,turn=.63,slant=.26,rim=ink) {
      const d=w*(adult?.575:mid?.69:.797);
      joint(0,y,0,()=>both(a=>{
        aLocal(x,0,z,turn,slant,()=>{
          ball(rim,0,0,0,w*1.08,d*1.13,w*.265);
          ball(white,-.021*w,-.043*d,w*.071,w*.99,d*.902,w*.267);
          ball([iris,ink],-w*.141,0,w*.212,d*.942,d*.895,w*.216);
          ball(ink,-w*.219,.038*d,w*.347,d*.563,d*.742,w*.128);
          ball(white,-w*.35,d*.42,w*.465,d*.209);
          tuft(rim,[[-w*1.04,-d*.227,.001,.002],[0,d*.922,w*.196,d*.245],
            [w*.733,d*.847,w*.086,d*.184],[w*1.649,d*.951,-w*.213,0]],6,3);
        },a);
      }),(g,t)=>g.scale.y=1-.927*Math.pow(Math.max(0,Math.cos(t*1.91+id)),172));
    }
    function aLock(c,p,q,s,r,depth=.69) {
      tuft(c,[[...p,r*.73,r*depth],[...q,r,r*depth],[...s,0]],9,5);
    }
    function aBolt(x,y,z,k,a=1) {
      aLocal(x,y,z,0,0,()=>{
        const p=[[.21,.37],[0,.064],[.116,.093],[-.142,-.339],[.239,.168],[.109,.143]];
        const shape=p.map(([u,v])=>[u*k,v*k,0]);
        // Each bend is split into a pair of bevels.
        aPanel([0xe88409,lemon],shape.slice(0,3).concat([shape[5]]),[.098*k,.151*k,.026]);
        aPanel([0xe88409,lemon],shape.slice(2,6),[.126*k,.091*k,.027]);
        rod(lemon,.009,...[0,1,2,3].map(i=>[shape[i][0],shape[i][1],.012]));
      },a);
    }
    function sheep() {
      const fleece=[0x381c62,0x7442ad,0xb58bf3], milk=[0xb598d9,0xfff5f1,white];
      const h=adult?.766:mid?.656:.541;
      // Long fetlocks and split, flat-bottomed hooves.
      for(const a of [-1,1])for(const b of [-1,1]){
        const x=a*(b>0?.246:.224),z=b*(.323+a*.079);
        const u=x*1.21,v=z+b*.049;
        swivel(x,h,z,()=>{
          tuft(milk,[[x,h+.068,z,.158],[x,h-.149,z-.028,.142],[u,.309,v-.05,.078],[u,.134,v,.082]],11);
          aLocal(u,0,v,a*.126,0,()=>{
            both(f=>aShape([0x1d0d33,0x432e59],[[0,.057,.121,.038,f*.06],[.031,.059,.127,.032,f*.06],[.104,.051,.086,.009,f*.049],[.152,.037,.061,0,f*.037]],9));
            for(let i=-1;i<=1;i++) {
              const t=i*1.61;
              aLock(milk,[.045*Math.sin(t),.316,.042*Math.cos(t)],[.06*Math.sin(t),.224,.053*Math.cos(t)],[.145*Math.sin(t),.104,.116*Math.cos(t)],.075);
            }
          });
        },(g,t,load,fire,hit,follow)=>{
          g.rotation.x=b===1?-.31*load-.53*fire+.62*hit-.16*follow:.09*load+.17*fire;
          g.rotation.z=a*(.095*load+.14*hit);
        });
      }
      ball(fleece,0,h+.025,0,.336,.301,.544);
      tuft(milk,[[0,h,.256,.223],[0,h+.28,.346,.243],[0,h+.55,.377,.171]],16);
      // Individual cloud curls: the light contact layer sits over a darker core.
      for(let i=0;i<12;i++){
        const a=i*tau/12,x=.324*Math.sin(a),z=.39*Math.cos(a),y=h+.135+.068*Math.cos(a*3);
        ball(fleece,x,y,z,.201,.16+.033*Math.sin(a),.203);
        aLocal(x,y,z,a,0,()=>{
          aLock([0x6a399b,0xb597f4],[0,.034,.072],[.09,.122,.106],[.165,.241,.049],.088);
          tuft([0xb287ef,0x67439b],[[-.121,.043,.1,.034],[-.155,-.038,.089,.067],[-.062,-.121,.137,.081],[.04,-.088,.17,.058],[.018,-.026,.192,0]],8,3);
        });
      }
      aMirror(()=>{
        for(let i=0;i<3;i++)aLock(milk,[.073,h+.406-.112*i,.399],[.14,h+.33-.113*i,.496],[.215,h+.216-.1*i,.512],.093);
        if(mid){
          rod(night,.037,[.328,h+.22,.447],[.23,h+.095,.598],[.166,h+.05,.645]);
          ball(gold,.219,h+.09,.61,.041);
        }
      });
      if(mid){
        box(0xc79d7b,0,h-.023,.631,.409,.291,.065);
        box(night,0,h-.023,.651,.383,.263,.053);
        box(0x145669,0,h-.023,.676,.31,.202,.016);
        both(a=>both(b=>ball(gold,a*.177,h-.023+.116*b,.678,.012)));
        swivel(0,h-.023,.693,()=>{
          rod(aqua,.023,[-.106,h-.026,.693],[-.027,h-.085,.693],[.102,h+.043,.693]);
          ball(white,.102,h+.043,.694,.025);
        },(g,t,load,fire,hit)=>g.scale.setScalar(1-.49*load+.21*fire-.16*hit));
      }
      head(h+.547,.38,()=>{
        aShape(milk,[[-.179,.11,.136,.054],[-.13,.172,.188,.044],[-.021,.206,.208,.012],[.073,.204,.196],[.163,.145,.14],[.199,.064,.081]]);
        tuft(milk,[[0,-.054,.068,.132],[0,-.079,.222,.113],[0,-.061,.328,.067],[0,-.041,.362,.041]],14,3);
        ball(night,0,-.026,.36,.064,.032,.027);
        aGaze(.124,.041,.166,.067,0x9d4dda,.742,.32);
        aMirror(()=>{
          aLock(milk,[.134,-.017,-.014],[.245,-.061,.041],[.442,.003,.01],.077);
          aLock(blush,[.167,-.023,.062],[.246,-.053,.101],[.391,-.008,.043],.034);
          aLock(fleece,[.028,.134,.158],[.154,.131,.112],[.276,.16,.032],.064);
          aLock(milk,[.112,-.084,.057],[.181,-.122,.047],[.274,-.145,-.038],.069);
          // Polygonal spiral with a contrasting inner face and gold studs.
          const r=adult?1:mid?.82:.57;
          const turns=[[.12,.121,-.09,.073],[.266,.285,-.101,.098],[.495,.247,-.1,.104],[.621,.047,-.07,.088],[.53,-.144,-.034,.073],[.378,-.14,.006,.053],[.324,-.031,.036,.044],[.394,.048,.041,.029],[.472,.008,.06,0]];
          const points=turns.map(([x,y,z,w])=>[.105+(x-.105)*r,y*r,z,w*r]);
          tuft([brass,0xffcc26,gold,brass,lemon],points,6,1);
          rod(0xffde51,.014*r,...points.slice(0,7).map(([x,y,z,w])=>[x,y,z+w*.928]));
          for(let i=1;i<5;i++) {
            const [x,y,z,w]=points[i];
            ball(brass,x,y,z+w,.026*r);ball(lemon,x,y,z+w+.012,.017*r);
          }
        });
        for(let i=-1;i<=1;i++)aLock(fleece,[0,.146,.031],[.064*i,.194,.112],[i*.143,.235,-.083],.066);
      });
      if(adult)both(a=>joint(0,h+.19,0,()=>{
        aBolt(.521,.203,-.124,.77,a);
        aBolt(.529,-.151,.274,.621,a);
      },gesture((g,t,load,fire,hit,follow,c)=>{
        g.position.y=h+.19+.046*Math.cos(t*3+a)+.16*load-.11*hit;
        // One complete revolution around the fleece, followed by a recoil.
        const p=c?.p||0;
        g.rotation.y=.081*Math.sin(t*4)+tau*p*p*(3-2*p)-.31*follow;
        g.scale.setScalar(1-.18*load+.27*fire+.24*hit);
      })));
      tail(()=>{
        tuft(fleece,[[0,0,.01,.117],[0,.096,-.244,.15],[0,.281,-.219,.094],[0,.292,-.13,0]]);
      },0,h+.066,-.418);
    }
    // Rebase a complete assembly on a pin, preserving the original coordinates
    // of any child joints. The pose is sampled directly so a cancelled cast resets.
    function gesture(pose) {
      return (g,t,c)=>pose(g,t,c?.load||0,c?.fire||0,c?.hit||0,c?.follow||0,c);
    }
    function swivel(x,y,z,paint,pose) {
      joint(x,y,z,()=>joint(-x,-y,-z,paint),gesture(pose));
    }
    function plume(c,x,y,z,u,v,k,r,bend=.023) {
      const dx=u-x,dy=v-y,dz=k-z;
      tuft(c,[[x,y,z,r*.53,.044],[x+dx*.54,y+dy*.54+bend,z+dz*.54,r,r*.47],
        [x+dx*.82,y+dy*.82+bend,z+dz*.82,r*.54,r*.22],[u,v,k,0]],9,3);
    }
    function bird(c,wings,faceColor,iris) {
      ball(c,0,.484,0,.32,.36,.427);
      ball(faceColor,0,.501,.177,.281,.32,.302);
      both(a=>{
        ball(ink,a*.152,.165,.023,.077,.108,.089);
        for(let i=-1;i<=1;i++)rod(gold,.026,[a*.152,.145,.088],[a*.152+i*.052,.092,.193]);
      });
      pairWings(.21,.573,0,a=>{
        const n=adult?6:mid?5:4;
        for(let i=n-1;i>=0;i--) {
          const t=i/(n-1);
          if(id===1){
            const x=a*((adult?1.03:mid?.87:.68)-.321*t);
            plume(i%2?wings:[0x2958cd,white],0,0,0,x,.743-.872*t,-.31-.25*t,.143,-.077);
          }else{
            plume(wings,0,0,0,a*((adult?1.07:mid?.902:.71)-.332*t),.65-1.08*t,-.21-.15*t,.15,.104);
          }
        }
        for(let i=0;i<4;i++)plume(c,0,0,.063,a*(.587-.058*i),.38-i*.162,-.01,.132,.034);
        if(mid)plume([c,ivory],0,0,.103,a*.471,.174,.066,.075);
      },soaring?.34:.21);
      head(.954,.188,()=>{
        ball(c,0,0,0,.374,.329,.343);
        both(a=>ball(faceColor,a*.131,-.045,.193,.217,.221,.149));
        eyes(.153,.002,.324,.072,iris);
        tuft([gold,0xf27721],[[0,-.105,.291,.117],[0,-.114,.413,.09],[0,-.164,.504,0]]);
        if(id===16) {
          both(a=>{
            ring(gold,a*.153,.002,.352,.118,.124,.013);
            plume([gold,lemon],a*.05,.148,.284,a*.47,.342,.094,.068,-.043);
            plume(c,a*.142,.095,0,a*.392,.474,-.087,.128);
          });
        } else if(id===4) {
          for(let i=-1;i<=1;i++) {
            rod(c,.018,[0,.171,.016],[.159*i,.441,.021]);
            ball(gold,.159*i,.461,.021,.041);
          }
        } else if(id===19) {
          for(let i=-1;i<=1;i++)plume([0x941322,red],i*.098,.186,.101,i*.162,.522-.086*Math.abs(i),-.358,.142,.079);
        } else {
          both(a=>{
            plume([0x2157a6,0x6bbcff],a*.162,.132,0,a*.532,.294,-.339,.133);
            plume(0x0f3676,.082*a,.091,.326,a*.407,.17,.098,.038,-.013);
          });
          plume([0x134ea4,0x1788de],0,.193,.104,0,.421,-.437,.125);
        }
      });
    }
    function swallow() {
      const blue=0x1856b2,edge=0x233668, orange=0xff7132;
      const paper=[0xa6acd9,0xfaf9ff],top=[0x0c3276,0x3094ef];
      // A streamlined body with a sharp blue mantle over an ivory keel.
      tuft(paper,[[0,.627,-.623,0],[0,.731,-.231,.151],[0,.868,.112,.226],[0,.993,.369,.178],[0,1.012,.486,.131]],12);
      aMirror(()=>{
        aPanel(top,[[.011,1.073,.495],[.18,1.023,.378],[.236,.887,.126],[.143,.805,-.319],[0,.675,-.592]],[.12,.992,-.059],.134);
        aLock(blue,[.073,.746,-.177],[.124,.703,-.314],[.157,.489,-.557],.047);
        aLock(orange,[.113,.829,.287],[.186,.831,.107],[.159,.713,-.122],.044);
      });
      head(1.047,.433,()=>{
        aShape(paper,[[-.142,.052,.084],[-.113,.124,.154],[-.043,.198,.211],[.034,.213,.231],[.118,.164,.186,-.028],[.168,.077,.101,-.064]],12);
        aMirror(()=>{
          aPanel(top,[[.013,.116,.131],[.171,.13,.111],[.222,.041,.03],[.285,.006,-.24],[.167,-.071,.056],[.081,-.048,.193]],[.167,.013,.179],.084);
          aPanel([0x9190c8,white],[[.041,.098,.195],[.167,.086,.174],[.313,.172,-.148],[.18,.182,.017]],[.16,.163,.141],.085);
          aPanel([white,0x949bdb],[[.05,.136,.043],[.172,.188,-.062],[.194,.309,-.249],[.038,.197,-.111]],[.089,.188,-.094]);
          aLock(orange,[.12,-.021,.134],[.148,-.072,.093],[.31,-.084,-.067],.04);
        });
        aGaze(.122,.027,.184,.079,0x1b82d1,.592,.24,0x152e69);
        tuft([brass,gold],[[0,-.007,.19,.067],[0,-.011,.239,.051],[0,-.013,.37,0]],5,1);
        aLock(top,[0,.115,.043],[0,.158,.166],[0,.074,.265],.051);
      });
      // Each triangular fold has its own normal, dark hem and raised ridge.
      both(a=>joint(a*.131,.868,.071,()=>aLocal(0,0,0,0,0,()=>{
        const k=adult?1:mid?.878:.743;
        const pp=([x,y,z])=>[x*k,y*k,z*k];
        const sail=(colors,verts,peak)=>{
          const pts=verts.map(pp);
          aPanel(colors,pts,pp(peak),.077);
          rod(edge,.009,pts[0],pts[1]);rod(edge,.009,pts[1],pts[2]);
        };
        sail(top,[[.009,-.066,.013],[.072,.363,-.028],[.429,.502,-.233],[.305,.119,-.173]],[.204,.215,.081]);
        for(let i=0;i<(adult?4:mid?3:2);i++){
          const dy=.167*i;
          const tip=[1.094-.105*i,.756-.264*i,-.542-.079*i];
          const root=[.204,.324-dy,.029-.043*i];
          const fold=[.661-.058*i,.506-.229*i,-.295-.09*i];
          const low=[.522-.052*i,.223-.164*i,-.271-.119*i];
          sail([0x7a86c5,white],[root,tip,low,[.242,.123-dy,-.141]],fold);
          sail(i===0?top:paper,[root,fold,tip],[.571-.056*i,.48-.23*i,-.219-.083*i]);
          sail([white,0xc5c2ef],[fold,tip,low],[.711-.091*i,.451-.231*i,-.322-.093*i]);
          if(i===1&&mid)sail([orange,0xffb47a],[root,fold,[.299,.068,-.121]],[.339,.158,-.019]);
        }
        sail(top,[[0,-.071,.07],[.084,.504,-.136],[.268,.293,.033],[.364,-.117,-.128]],[.136,.216,.149]);
        if(mid)for(let i=0;i<3;i++){
          const x=.442+.056*i;
          rod(i===0?orange:edge,.009,pp([x,.343+.036*i,-.151-.039*i]),pp([x+.051,.289+.044*i,-.199-.036*i]));
        }
      },a),gesture((g,t,load,fire,hit,follow)=>{
        g.rotation.set(.19*load-.35*fire,a*(.63*fire-.24*follow),
          a*(.137*Math.sin(t*5.2)+.44*load-.59*fire+.25*hit+.49*follow));
      })));
      both(a=>joint(0,.652,-.412,()=>aLocal(0,0,0,0,0,()=>{
        const span=adult?.636:mid?.482:.348;
        tuft([edge,blue,orange,0xfe9d74],[[.023,.066,.096,.069],[.163,-.067,-.199,.089,.043],[span*.754,-.217,-.427,.058,.031],[span,-.436,-.633,.062,.026],[span*.958,-.643,-.852,0]],6,2);
        if(mid)tuft([blue,white,orange],[[.098,.064,.041,.055],[.218,-.026,-.196,.068,.033],[span,-.016,-.459,.039,.019],[span*1.21,-.195,-.609,0]],6,2);
      },a),gesture((g,t,load,fire,hit,follow)=>{
        g.rotation.y=.146*Math.sin(t*2.8)+a*(.29*fire-.22*load-.16*follow);
        g.rotation.x=.06*Math.cos(t*3.2)+.57*fire-.15*hit;
      })));
    }
    function peacock() {
      const blue=[0x131332,0x1d3577,0x3669ad], bone=[0xc89f93,0xffdfac,white],yellow=[brass,gold,lemon];
      const neck=adult?1.256:mid?1.127:1.065;
      // Long neck, raised songbird stance and curled talons.
      tuft(blue,[[0,.52,-.392,.121],[0,.493,-.118,.206],[0,.582,.123,.266],[0,.764,.251,.201],
        [0,neck-.213,.296,.104],[0,neck-.015,.345,.121]],15);
      tuft(bone,[[0,.473,-.196,.107],[0,.481,.108,.203],[0,.628,.214,.209],[0,.788,.279,.135],[0,.934,.296,0]],13);
      both(a=>{
        const z=a*.079;
        rod(ink,.028,[a*.112,.436,z],[a*.149,.242,z-.067],[a*.141,.112,z+.055]);
        for(let i=-1;i<=1;i++) {
          const x=.149*a+.093*i;
          tuft([ink,0x665573,ink],[[a*.141,.122,z+.047,.031],[x,.081,z+.168,.029],[x+.034*i,.043,z+.238,.02],[x+.048*i,.009,z+.241,0]],7,3);
        }
      });
      // Coin eyespots sit on the outside of each long, down-curved streamer.
      tail(()=>{
        const count=adult?3:mid?2:1;
        for(let i=-count;i<=count;i++){
          const a=i<0?-1:1,u=Math.abs(i)/count;
          const x=a*(.13+.954*Math.sin(u*1.31)),y=1.085-1.114*Math.pow(u,1.441),z=-.543-.213*(1-u);
          const reach=adult?1:mid?.872:.691;
          joint(0,0,0,()=>{
            const X=x*reach,Y=y*reach;
            tuft(blue,[[.009,.04,.001,.058],[X*.391,Y*.34,-.245,.091,.067],[X*.646,Y*.793,z+.092,.132,.068],
              [X*.856,Y,z,.133,.054],[X,Y+.063,z-.031,.112,.036],[X+.112*a,Y+.021,z-.09,.078,.025],[X+.206*a,Y-.121,z-.151,0]],12,4);
            aLock([0x6d91d1,white],[X*.395,Y*.341,-.188],[X*.656,Y*.741,z+.132],[X*.827,Y*.904,z+.089],.026);
            if(mid)aLocal(X*.941,Y+.051,z+.045,a*.254,-.531*a,()=>{
              ball(yellow,0,0,0,.116,.141,.036);
              ring(lemon,0,0,.019,.104,.119,.011);
              box(ink,0,0,.036,.083,.083,.022,.342);
              box(0xe49117,.017,-.042,.045,.091,.012,.01,.341);
            });
            if(adult&&i!==0)plume([0x263763,0x5f79b4,ivory],.068*a,.041,0,X*.631,Y+.038,z+.163,.049,.128);
          },gesture((g,t,load,fire,hit,follow,c)=>{
            const wave=Math.sin((c?.p||0)*tau-u*3);
            g.rotation.z=a*(.021*Math.sin(t*3+i)+u*(.47*load-.12*fire+.18*hit)+.09*wave*fire);
            g.rotation.x=.23*load-.29*fire+.23*follow;
          }));
        }
      },0,.524,-.212,.137);
      pairWings(.18,.743,.173,a=>aLocal(0,0,0,0,0,()=>{
        const length=adult?.862:mid?.695:.526;
        for(let i=0;i<6;i++){
          const u=i/5;
          const x=length-.391*u,y=-.27-.372*u,z=-.612+.554*u;
          tuft(blue,[[.017,.021,-.09,.075],[x*.564,y*.28,z*.447,.097,.049],
            [x*.946,y*.816,z*.87,.077,.034],[x,y,z,0]],9,4);
          aLock([0x38356c,0x577cc2],[.142,-.042,-.021],[x*.461,y*.343,z*.382],[x*.813,y*.801,z*.794],.027);
        }
        for(let i=0;i<5;i++){
          const u=i/4;
          aLock(bone,[.023,.04,.01],[.187+.08*u,-.124+.061*u,.115-.144*u],[.264+.421*u,-.359+.232*u,.072-.313*u],.085);
          aLock(blue,[.006,.019,-.018],[.123+.053*u,.033,.058-.053*u],[.213+.211*u,-.134+.104*u,.055-.162*u],.078);
        }
      },a),.113);
      joint(0,neck,.33,()=>{
        aShape(blue,[[-.144,.089,.084],[-.068,.147,.151],[.022,.146,.175],[.089,.104,.132],[.119,.037,.043]],12);
        aMirror(()=>{
          aLock(bone,[.077,-.026,.075],[.124,-.063,.036],[.187,-.152,-.04],.051);
          aLock(blue,[.112,-.042,-.038],[.162,-.121,-.102],[.222,-.162,-.16],.039);
        });
        aGaze(.092,.008,.149,.059,gold,.662,.253);
        tuft([0xb85229,0xf18c32,lemon],[[0,.008,.144,.057],[0,.038,.249,.044],[0,.079,.354,0]],6,2);
        tuft([0x7f2931,0xf16f45],[[0,-.051,.128,.049],[0,-.053,.242,.034],[0,-.035,.316,0]],6,2);
        ball(0x912331,0,-.018,.205,.037,.032,.078);
        for(let i=-1;i<=1;i++){
          const x=i*.136,y=.183-.113*Math.abs(i);
          tuft(blue,[[0,.073,-.009,.039],[x*.663,.115,-.126,.033],[x,y,-.263,.037],[x*.82,y+.092,-.237,.028],[x*.732,y+.068,-.168,0]]);
          if(mid)ball(gold,x,y+.062,-.251,.036);
        }
      },
      gesture((g,t,load,fire,hit,follow)=>{
        g.scale.setScalar(adult?1.21:1.11);
        g.rotation.set(-.22+.045*Math.cos(2.9*t)+.39*load-.32*fire+.16*hit,
          -.23+.12*Math.sin(1.74*t)+.18*fire-.2*follow,.05*Math.sin(2.48*t));
      }));
      if(mid){
        aMirror(()=>{
          for(let i=0;i<3;i++){
            aLock(bone,[.043,.949-i*.073,.332],[.098,.86-i*.067,.391],[.156,.751-i*.066,.382],.057);
            aLock(bone,[.119,.54-i*.036,.241],[.157,.494-i*.041,.293],[.224,.397-i*.023,.292],.044);
          }
          rod(yellow,.034,[.211,.74,.249],[.195,.789,.347],[.124,.699,.446],[.06,.681,.441],[0,.699,.452]);
          rod(gold,.013,[.122,.7,.447],[.128,.597,.478]);
          ball(lemon,.163,.742,.416,.034);
        });
        box(gold,0,.543,.447,.398,.227,.061);
        box(0x281529,0,.543,.468,.351,.184,.039);
        for(let i=-2;i<=2;i++){
          box(0xf4bc61,i*.066,.543,.493,.009,.183,.011);
          ball(lemon,i*.066,.612,.511,.028,.016,.018);
          joint(i*.066,.487,.511,()=>{
            for(let j=0;j<3;j++)ball(gold,0,j*.033,0,.029,.016,.019);
          },gesture((g,t,load,fire,hit,follow,c)=>{
            const n=.5+.5*Math.sin((c?.p||0)*tau*2-i*1.37);
            g.position.y=.487+.012*fire*n+.008*hit-.014*load;
          }));
        }
        box(gold,0,.583,.521,.37,.012,.017);
      }
    }
    function owl() {
      const plum=0x382f6b, blue=[0x181837,0x474084,0x716abe], gilt=[brass,gold,lemon];
      cBird(true,plum,gold);
      both(a=>{
        for(let i=0;i<3;i++)cLock(blue,a*.147,.913-i*.115,.17,
          a*.404,.69-i*.124,.187,.101,.024);
      });
      head(1.163,.19,()=>{
        ball(blue,0,0,-.032,.298,.281,.313);
        if(adult){
          swivel(0,.081,-.245,()=>{
            ring(gilt,0,.081,-.245,.313,.318,.023);
            for(let i=0;i<13;i++){
              const theta=(i-6)*.297, r=i%2?.473:.51;
              const pt=(u,h,w)=>[Math.sin(u)*h,.081+Math.cos(u)*h,-.245,w,.034];
              tuft(gilt,[pt(theta,.304,.046),pt(theta+.063,.378,.026),pt(theta-.04,r,0)],8,3);
            }
          },(g,t,load,fire,hit,follow,c)=>{
            g.rotation.z=.035*Math.sin(1.5*t)+.26*load-.55*fire+.16*follow;
            g.scale.setScalar(1-.13*load+.17*fire-.07*hit);
          });
        }
        both(a=>{
          ball([0xffc57d,white],a*.103,-.033,.161,.168,.203,.112,-a*.29);
          for(let i=0;i<3;i++){
            cLock(blue,.132*a,.099-i*.065,.02,a*(.432+.048*i),.386-i*.232,-.23,.101,-.046);
            cLock([ivory,white],a*.069,-.109,.192,a*(.118+i*.096),-.336+i*.068,.083,.075,-.052);
          }
          cLock([gold,0xf69312,lemon],a*.014,.029,.268,a*.416,.245,.021,.054,.016);
          cLock(blue,a*.029,.088,.22,a*.369,.317,.03,.059,-.031);
        });
        cEyes(.12,.008,.261,.094,gold,.351,.338);
        tuft(gilt,[[0,-.026,.204,.067],[0,-.061,.322,.044],[0,-.142,.343,0]],8,4);
      });
      if(!mid){star(gold,0,.605,.394,.179);return}
      // Raised dial, two engraved scales, cast gnomon and eight-point rose.
      const y=.596,r=adult?.305:.241;
      ball([0x712b22,brass],0,y,.377,r,r,.063);
      ball([0xc96a18,0xffcf4a],0,y,.403,r*.907,r*.907,.046);
      for(const [k,h,w] of [[.947,.41,.016],[.797,.439,.008],[.23,.449,.009]])ring(gilt,0,y,h,r*k,r*k,w);
      for(let i=0;i<32;i++){
        const t=i*tau/32,dx=Math.sin(t),dy=Math.cos(t);
        box(i%4?brass:ink,dx*r*.879,y+dy*r*.879,.436,.008,i%4?.021:.038,.008,-t);
        if(i%2===0){
          const k=r*(i%4?.522:.789);
          tuft(gilt,[[0,y,.45,.018],[.36*k*dx,y+.36*k*dy,.449,.038,.018],[k*dx,y+k*dy,.452,0]],6,2);
        }
      }
      if(adult)joint(0,y,.45,()=>{
        tuft([0x753924,gold],[[0,0,0,.046],[.026,.073,.11,.036],[.066,.225,.234,0]],4,2);
        rod(ink,.012,[0,0,.014],[0,.22,.018]);
        star(lemon,0,.211,.025,.041);
        ball(gilt,0,0,.042,.047,.047,.032);
      },gesture((g,t,load,fire,hit,follow,c)=>{
        const p=c?.p||0,r=c?.r||0;
        g.rotation.z=-.12*t+.75*load-tau*(2*p*p+r*(2-r))+.18*follow;
      }));
    }
    function reporter() {
      const forest=0x194734, cream=[ivory,white], crimson=[0x77132b,0xd62226,0xff6032];
      cBird(false,forest,ivory);
      head(1.166,.192,()=>{
        ball([0x18302e,0x2f7055],0,0,0,.238,.256,.287);
        both(a=>{
          ball(cream,a*.091,-.046,.133,.143,.18,.118,-.234*a);
          cLock([0xf83028,white],a*.068,.05,.234,a*.271,.138,-.179,.035,-.047);
          cLock(crimson,a*.123,-.065,.18,a*.228,-.103,.081,.029,-.022);
          for(let j=0;j<2;j++)cLock(cream,a*.043,-.069,.176,a*(.185+j*.064),-.326+j*.066,.181,.074,.02);
        });
        cEyes(.142,.028,.216,.077,0xe6a030,.684,.279);
        both(a=>{
          swivel(0,-.066,.2,()=>{
            tuft(a<0?ivory:ink,[[0,-.066+a*.027,.2,.094,.061],[0,-.024+a*.03,.374,.067,.042],[0,.061+a*.004,.62,0]],9,4);
          },(g,t,load,fire,hit,follow,c)=>{
            g.rotation.x=a<0?-.04*load+fire*(.21+.064*Math.cos(5*tau*(c?.p||0)))+.16*hit+.05*follow:0;
          });
        });
        for(let j=-2;j<=2;j++){
          const i=Math.abs(j);
          tuft(crimson,[[j*.042,.132,.17,.063],[j*.077,.258,.007,.096],
            [j*.129,.404-.108*i,-.241,.093],[j*.159,.415-.089*i,-.428,.047],
            [j*.193-.104,.362-.139*i,-.714+.091*i,0]],8,4);
        }
        both(a=>cLock(crimson,a*.073,.168,.133,a*.422,.254,-.412,.071,.124));
      });
      if(mid) {
        rod(0x773728,.038,[.217,.895,.206],[.097,.773,.369],[-.132,.625,.37],[-.239,.49,.289]);
        joint(-.194,.45,.342,()=>{
          box([0x411f25,0x854422],0,0,0,.374,.273,.151);
          box(0xbd6732,0,.055,.095,.387,.142,.058);
          both(a=>box(0x633626,a*.112,-.007,.096,.049,.239,.033));
          box(gold,0,.002,.14,.085,.082,.022);
          box(0x834535,0,.002,.157,.055,.044,.019);
          for(let i=-2;i<=2;i++)box(ivory,i*.072,.109,.126,.034,.009,.009);
        },gesture((g,t,load,fire,hit,follow)=>g.rotation.set(-.156-.27*fire,-.34+.12*follow,-.187+.049*Math.sin(t*3)+.18*load-.24*hit)));
      }
      if(adult)joint(.191,.654,.199,()=>joint(.064,.239,.409,()=>{
        // The cone is hollow. Its bore and the lip stay visible from above.
        const shell=[[0,.051],[.083,.069],[.206,.082],[.392,.198],[.439,.225],[.445,.203],[.26,.099],[.182,.066]];
        for(let i=0;i<shell.length;i++){
          const [z,r]=shell[i],start=buf.p.length/3,pal=color(i<2||i===4||i===5?crimson:i>5?0xd59784:white);
          for(let j=0;j<24;j++)vertex(new V(r*Math.cos(j*tau/24),r*Math.sin(j*tau/24),z),pal,.5);
          if(i)stitch(start-24,start,24);
        }
        ring(crimson,0,0,.443,.218,.218,.021);
        rod(crimson,.054,[0,0,.18],[0,0,.31]);
        rod(ink,.041,[0,-.043,.11],[0,-.257,.135]);
        for(let i=0;i<3;i++)rod(ivory,.03,[-.047,-.1-.046*i,.099],[-.039,-.1-.046*i,.178],[.046,-.1-.046*i,.177]);
        tuft([forest,ivory],[[0,-.16,.123,.057],[.072,-.304,.057,.083],[0,-.334,-.233,.091],[-.064,-.239,-.409,.09]]);
        ring(white,0,0,.302,.129,.129,.012);
        ring(crimson,0,0,.199,.081,.081,.014);
      }),gesture((g,t,load,fire,hit,follow,c)=>{
        g.rotation.set(-.373+.07*Math.sin(2*t)-.32*load+.21*fire-.19*hit+.12*follow,
          .87+.18*load-.62*fire+.19*follow,.047+.28*fire+.05*fire*Math.cos(5*tau*(c?.p||0)));
      }));
    }
    function bat() {
      const blue=[0x0a143c,0x203f8a,0x4f72c4], pale=[0x687dd3,0xc9e0ff,white],signal=0x33f9f2;
      aShape(blue,[[.211,.039,.049,-.039],[.391,.123,.113],[.651,.193,.149,.025],[.796,.131,.139,.041],[.876,.091,.102,.075]],11);
      aMirror(()=>{
        for(let i=0;i<4;i++){
          aLock(i%2?blue:pale,[.029,.756-i*.073,.091],[.093,.696-i*.075,.138],
            [.19-i*.041,.563-i*.107,.131],.068);
        }
        aLock(blue,[.076,.397,0],[.156,.251,.04],[.232,.118,.101],.067);
        tuft([brass,gold,lemon],[[.192,.195,.061,.041],[.23,.114,.119,.028],[.186,.066,.173,0]],7);
      });
      aLock(blue,[0,.384,-.039],[-.049,.151,-.086],[-.081,-.113,-.049],.078);
      for(let i=0;i<3;i++)aLock([0x738fd2,0xe2f1fe],[.008,.699-i*.076,.115],[0,.641-i*.086,.17],[-.047,.521-i*.106,.164],.08);
      head(.884,.085,()=>{
        aShape(blue,[[-.137,.072,.049,.007],[-.039,.149,.137,.015],[.072,.165,.126],[.121,.088,.092]],11);
        aMirror(()=>{
          aLock(pale,[.084,.019,.075],[.144,-.03,.082],[.246,-.075,.026],.052);
          aLock(blue,[.062,.059,.08],[.136,.097,.069],[.222,.163,.05],.044);
          aLock(blue,[.044,.01,.076],[.127,.026,.121],[.228,.051,.163],.031);
        });
        // Concave parabolic ears, with rib arcs and a receiver at the focus.
        both(a=>swivel(a*.096,.091,.021,()=>aLocal(0,0,0,0,0,()=>{
          aLocal(.285,.163,-.061,-.198,-.547,()=>{
            ball(ink,0,.015,0,.187,.302,.057);
            ball(0x72b5ef,0,.014,.012,.17,.284,.054);
            ball(0x174682,0,.017,.022,.148,.251,.052);
            rod(0x92e4fc,.012,[0,-.211,.062],[0,0,.079],[0,.261,.036]);
            if(mid)for(let i=-1;i<=1;i++){
              const y=i*.095;
              rod(signal,.009,[-.133,y+.047,.049],[0,y,.081],[.133,y+.047,.049]);
            }
            rod(0x152c65,.017,[0,-.061,.069],[-.034,-.098,.147]);
            ball(gold,-.039,-.108,.153,.028);
            ring(lemon,-.039,-.108,.153,.034,.034,.006);
          });
          if(adult){
            rod(gold,.013,[.044,.096,.036],[.108,.396,.024],[.168,.557,.011]);
            for(let i=0;i<3;i++)ball(gold,.105+i*.031,.387+.085*i,.029,.021+i*.004);
            ball(lemon,.166,.568,.019,.032);
          }else if(mid){
            rod(gold,.014,[.046,.091,.049],[.071,.249,.065],[.098,.362,.079]);
            ball(signal,.098,.364,.079,.033);
          }
        },a),(g,t,load,fire,hit,follow,c)=>{
          const resonance=fire*Math.sin((c?.p||0)*tau*5);
          g.rotation.set(.12*load+.37*fire-.16*follow,a*(.34*load-.26*fire),
            a*(.04*Math.sin(t*4)+.23*load-.38*fire+.087*resonance+.24*hit));
        }));
        aGaze(.089,.035,.122,.063,signal,.521,.351);
        aPanel([0x892440,red],[[-.074,-.027,.171],[.074,-.027,.171],[0,-.159,.165]],[0,-.068,.188]);
        aMirror(()=>tuft(white,[[.051,-.016,.174,.021],[.036,-.081,.194,0]],7,1));
        ball(0x14204d,0,-.014,.179,.045,.029,.036);
      });
      pairWings(.091,.736,.024,a=>aLocal(0,0,0,0,0,()=>{
        const wrist=[.574,.29,-.139];
        // Curved membrane panels stretched between the five finger bones.
        const arcs=[
          [[.035,-.033,0],[.093,-.177,0],[.149,-.47,-.017]],
          [[.149,-.47,-.017],[.242,-.316,-.053],[.333,-.306,-.072],[.448,-.591,-.044]],
          [[.448,-.591,-.044],[.592,-.388,-.052],[.814,-.393,-.014],[.965,-.75,.01]],
          [[.965,-.75,.01],[.997,-.447,-.023],[.955,-.263,-.049],[1.014,-.334,-.068]],
          [[1.014,-.334,-.068],[.934,-.083,-.132],[.891,.098,-.162],[.737,.197,-.158]]
        ];
        for(let i=0;i<arcs.length;i++){
          const arc=arcs[i],path=new T.CatmullRomCurve3(arc.map(p=>new V(...p)));
          const points=path.getPoints(15);
          const tint=color(i===3?[0x11113d,0x2a3569]:[0x111038,0x182973,0x276ccc]);
          // Shared vertices across each side keep the membrane smooth from
          // shoulder to hem, with a continuous dark seam on each finger.
          const pole=new V(...wrist);
          both(side=>{
            for(let k=0;k<=5;k++){
              const v=k/5,start=buf.p.length/3;
              for(let j=0;j<16;j++){
                const u=j/15,ridge=Math.sin(u*Math.PI);
                const p=pole.clone().lerp(points[j],v);
                p.z+=Math.sin(v*Math.PI)*(.063*ridge+side*.011);
                vertex(p,tint,v,.64+.39*ridge);
                if(k&&j){
                  const a=start+j,b=a-16;
                  if(side===1)buf.i.push(b-1,b,a,a,a-1,b-1);
                  else buf.i.push(b-1,a,b,b-1,a-1,a);
                }
              }
            }
          });
          tuft(ink,points.map(p=>[p.x,p.y,p.z,.008]),6,1);
          tuft([ink,0x393c85,ink],[[...wrist,.031],[...arc.at(-1),.006]],7,1);
        }
        tuft(blue,[[0,0,0,.068],[.211,-.041,.026,.064],[...wrist,.067],[.79,.201,-.181,.028],[1.014,-.334,-.068,0]],9,3);
        aLock(pale,[.034,.019,.036],[.231,.017,.075],[.58,.321,-.107],.035);
        tuft([brass,lemon],[[.537,.275,-.088,.027],[.583,.346,-.102,.039],[.671,.294,-.101,0]]);
        if(mid) {
          const x=.403,y=-.171;
          ball(signal,x,y,.052,.028);
          for(let i=0;i<(adult?3:1);i++){
            const r=.108+i*.081;
            rod(signal,.014,[x+r*.645,y+r*.813,.019],[x+r,y,.026],[x+r*.68,y-r*.796,.037]);
          }
          if(adult)rod(signal,.008,[x,y,.034],[x-.049,y,.029],[x-.096,y+.043,.027]);
        }
      },a),.169);
    }
    function cape(c,collar) {
      for(let i=-3;i<=3;i++){
        const x=i*.152;
        tuft(c,[[i*.068,.826,0,.146],[x,.41,-.132,.162],[x*1.26,.226,-.387,.121],[x*1.32,.18,-.434,0]]);
      }
      rod(collar,.034,[-.281,.813,.12],[0,.703,.334],[.281,.813,.12]);
      star(collar,0,.706,.353,.099);
    }
    function ferret() {
      const fur=[0xc4afd1,0xf5e6ef,white], silk=[0x092946,0x095975,0x269dac];
      const trim=[0xe1901e,lemon];
      aShape(fur,[[.126,.188,.179],[.31,.265,.236],[.56,.193,.176,.019],[.883,.194,.162,.065],[.99,.149,.141,.087],[1.22,.128,.122,.108]]);
      for(const a of [-1,1]){
        const z=a*.114;
        tuft(fur,[[a*.149,.433,-.033,.131],[a*.179,.243,z,.106],[a*.203,.072,z,.087]]);
        aLocal(.219,0,z,.39,0,()=>{
          ball(fur,0,.069,.049,.111,.067,.174);
          for(let i=-1;i<=1;i++)ball(white,i*.059,.042,.169,.042,.039,.075);
        },a);
      }
      tail(()=>{
        const k=adult?1:mid?.828:.722;
        const path=[[-.063,.049,.11,.124],[-.27,.088,-.122,.164],[-.603,.298,-.171,.204],
          [-.661,.675,-.174,.204],[-.491,.878,-.139,.179],[-.298,.761,-.164,.097],[-.307,.6,-.129,0]];
        tuft([0xac92bd,0xe2cfe7,white,0xe7d2e0],path.map(([x,y,z,r])=>[x*k,y*k,z,r*k]),16);
        for(let i=1;i<=4;i++){
          const [x,y,z,r]=path[i],[u,v,w]=path[i+1];
          aLock(fur,[x*k,y*k,z],[x*k-.097,y*k+.054,z+.033],[(u-.166)*k,(v+.139)*k,w+.033],r*.644);
        }
      },0,.268,-.173,.109);
      // A pleated cape with an embroidered edge. The lower hem trails the turn.
      if(mid)joint(0,.956,.045,()=>{
        const drape=(u,v)=>{
          const wave=Math.sin(u*10-v*2)*.039*v;
          const r=.239+v*(.47+.058*Math.cos(3*u)+wave);
          return [Math.sin(u)*r,-v*(.674+.059*Math.sin(3*u+1))+.024*Math.cos(4*u),Math.cos(u)*r-v*.413];
        };
        for(let j=0;j<28;j++){
          const a=.72+j*(tau-1.44)/28,b=.72+(j+1)*(tau-1.44)/28;
          for(const v of [0,.5]) {
            const coords=[drape(a,v),drape(b,v),drape(b,v+.5),drape(a,v+.5)];
            const midPt=drape((a+b)/2,v+.25);
            aPanel(silk,coords,midPt,.012);
          }
          rod(gold,.014,drape(a,.934),drape(b,.934));
        }
        aMirror(()=>{
          rod(gold,.017,...[0,.33,.666,1].map(v=>drape(.72,v)));
          aLock([0x0b4053,0x2e8399],[.021,.017,.123],[.172,.053,.052],[.318,.112,-.041],.091);
          if(adult){
            const scroll=[];
            for(let j=0;j<15;j++){
              const t=j*.41,r=.113-.005*j;
              const [x,y,z]=drape(.965+r*Math.cos(t),.772+r*Math.sin(t));
              scroll.push([x+.014,y,z+.012]);
            }
            rod(lemon,.011,...scroll);
          }
        });
      },gesture((g,t,load,fire,hit,follow)=>{
        g.rotation.y=.063*Math.sin(2*t)-.21*load+.26*fire-.14*follow;
        g.rotation.x=.042*Math.cos(2.42*t)+.26*fire-.07*hit;
      }));
      aMirror(()=>{
        rod(gold,.015,[.218,.943,.093],[.103,.909,.226],[.03,.9,.255]);
        ball(gold,.054,.89,.255,.042);
        if(mid){
          rod(gold,.012,[.047,.889,.254],[.063,.757,.29],[.073,.682,.279]);
          tuft(trim,[[.073,.686,.279,.021],[.084,.604,.282,.048],[.09,.553,.29,.055]],9,2);
        }
      });
      // One bent arm cradles a bound volume, the other holds the chalk wand.
      swivel(-.141,.837,.073,()=>{
        tuft(white,[[-.141,.837,.073,.085],[-.294,.662,.094,.078],[-.223,.598,.259,.068]]);
        if(mid)aLocal(-.192,.62,.261,-.123,-.237,()=>{
          box(gold,0,0,0,.32,.436,.097);
          box(white,.011,0,.002,.323,.405,.061);
          box(0x093345,0,0,.043,.303,.416,.023);
          box(gold,-.116,0,.061,.017,.426,.013);
          box(gold,.022,.014,.059,.149,.149,.011,.785);
          box(0x195467,.022,.014,.069,.118,.118,.01,.785);
          star(lemon,.022,.014,.078,.068);
          both(a=>box(gold,.027,a*.16,.06,.177,.009,.011));
          for(let i=-1;i<=1;i++)box(ivory,.172,.012,i*.018,.008,.38,.005);
        });
        if(mid) {
          tuft(fur,[[-.294,.662,.094,.078],[-.353,.552,.21,.062],[-.331,.546,.311,.06],[-.224,.567,.342,.064]]);
          for(let i=-1;i<=1;i++)ball(white,-.186+i*.007,.569+i*.029,.34,.065,.021,.027,.22);
        }else ball(white,-.223,.598,.259,.072);
      },(g,t,load,fire,hit,follow)=>g.rotation.set(-.39*load-.13*fire,-.14*fire,.21*load-.11*follow));
      rod(fur,.088,[.166,.833,.083],[.296,.743,.14]);
      swivel(.296,.743,.14,()=>{
        tuft(fur,[[.296,.743,.14,.084],[.373,.831,.19,.075],[.467,.936,.19,.054]]);
        ball(fur,.296,.743,.14,.084);
        // The star tracks the tip through the downstroke.
        ball(white,.478,.948,.207,.067,.079,.06,-.55);
        for(let i=-1;i<=1;i++)ball(white,.486+i*.016,.942+i*.024,.25,.039,.021,.021,-.621);
        if(adult){
          rod(night,.02,[.382,.793,.193],[.681,1.362,.184]);
          rod(gold,.021,[.655,1.309,.184],[.697,1.39,.182]);
          star(lemon,.733,1.448,.184,.064);
          star(gold,.641,1.463,.181,.037);
        }
      },(g,t,load,fire,hit,follow,c)=>{
        g.rotation.set(.06*Math.sin(2*t)-.54*load+1.35*fire+.29*hit+.24*follow,
          -.48*fire,.17*load+.21*fire*Math.sin((c?.p||0)*2*tau)-.21*follow);
      });
      head(1.223,.119,()=>{
        aShape(fur,[[-.142,.104,.127,.041],[-.092,.17,.187,.048],[.026,.21,.203],[.114,.18,.155],[.177,.108,.102,.011],[.201,.043,.048]]);
        tuft(fur,[[0,-.049,.047,.133],[0,-.027,.189,.106],[0,.022,.316,.065],[0,.034,.359,.036]],12);
        ball(0xad4851,0,.05,.362,.043,.022,.022);
        aMirror(()=>{
          ball(fur,.173,.105,-.039,.103,.101,.061,-.343);
          ball(blush,.188,.113,-.024,.067,.073,.059,-.343);
          for(let i=0;i<3;i++){
            aLock(fur,[.136,-.029,.063],[.207,-.039-i*.032,.031],[.325-.022*i,-.025-.069*i,-.069],.057);
            rod(0xb29aa5,.004,[.056,-.002,.302],[.159,.012-i*.026,.334],[.234,-.031*i,.327]);
          }
          if(mid){
            ring(gold,.131,.05,.196,.095,.083,.012);
            rod(brass,.009,[.211,.072,.179],[.21,.09,.056],[.193,.078,-.018]);
          }
        });
        if(mid)rod(gold,.01,[-.041,.069,.207],[0,.089,.231],[.041,.069,.207]);
        aGaze(.128,.042,.156,.063,0x93603a,.589,.072);
      });
    }
    function squirrel() {
      const fur=[0x7b1420,0xd52c20,0xf75725],cream=[0xe58a5b,0xffd9a4,0xfff3ca],wires=[0xff8520,lemon];
      // Foxlike stance. The forefeet reach forward, the hind feet brace behind.
      tuft(fur,[[0,.468,-.369,.211],[0,.459,-.144,.246],[0,.566,.155,.253],[0,.793,.24,.208],[0,.872,.27,.143]],14);
      both(a=>{
        for(const b of [-1,1]){
          const x=b>0?.153:.196,z=b>0?.283:-.274;
          const X=a*(x+.101),Z=z+b*.157+a*.061;
          tuft(fur,[[a*x,.51,z,.127],[a*(x+.056),.329,z-b*.066,.127],[X,.185,Z-.035,.068],[X,.066,Z,.081]],12);
          aLocal(Math.abs(X),0,Z,.166,0,()=>{
            ball(fur,0,.061,.044,.096,.064,.116);
            for(let i=-1;i<=1;i++){
              ball(0xb12a1c,i*.052,.044,.127,.039,.044,.079);
              aLock(ivory,[i*.052,.036,.168],[i*.052,.035,.19],[i*.052,.014,.213],.013);
            }
          },a);
        }
        if(mid){
          rod(gold,.012,[a*.213,.62,.32],[a*.274,.432,.251],[a*.295,.315,.24],[a*.27,.201,.382]);
          ball(lemon,a*.274,.208,.378,.024);
        }
      });
      for(let i=-2;i<=2;i++){
        const x=i*.077,h=.298+Math.abs(i)*.063;
        aLock(cream,[x,.745,.33],[x*1.094,.589,.421],[x*1.396,h,.399],.084);
      }
      tail(()=>{
        const n=adult?2:mid?1:0;
        for(let i=-n;i<=n;i++){
          const a=Math.sign(i)||1,k=Math.abs(i),x=.374*i;
          const y=adult?1.144-.189*k*k:mid?.939-.242*k:.772,z=-.341+.05*k;
          const end=x+.201*a;
          swivel(0,0,0,()=>{
            tuft([0x771625,0xc91b19,0xea3a25,0xfd4931,0xffac6e,ivory],
              [[0,.006,0,.119],[x*.623,.24-.046*k,-.189,.168],[x,y*.65,z-.014,.189],
               [x+.061*a,y*.901,z,.204],[end,y,z,.159],[end+.178*a,y-.021,z+.017,.108],
               [end+.269*a,y-.163,z+.044,0]],14);
            aLock(cream,[end-.074*a,y-.069,z+.147],[end+.083*a,y+.01,z+.134],[end+.269*a,y-.163,z+.044],.086);
            aLock(cream,[end+.053*a,y+.021,z+.113],[end+.154*a,y-.023,z+.129],[end+.241*a,y-.167,z+.091],.059);
            aLock(fur,[x*.901,y*.642,z],[x-.123*a,y*.836,z+.018],[x-.167*a,y*.954,z],.075);
            if(mid){
              // Copper traces fork around each tail rather than crossing the fur.
              const path=[[x*.601,.19-.031*k,.005],[x*.848,y*.548,z+.195],[x+.027*a,y*.747,z+.198],
                [x+.098*a,y*.813,z+.199],[x+.162*a,y*.931,z+.172]];
              for(let j=1;j<path.length;j++)rod(wires,.011,path[j-1],path[j]);
              ball(lemon,...path[4],.026);
              rod(gold,.01,path[2],[x+.105*a,y*.675,z+.181],[x+.163*a,y*.801,z+.163]);
              ball(lemon,x+.163*a,y*.801,z+.163,.024);
            }
          },(g,t,load,fire,hit,follow,c)=>{
            const wave=Math.sin((c?.p||0)*tau*2-i*1.14);
            g.rotation.z=.038*Math.sin(2.3*t+i)+.12*i*load-.047*i*fire+.085*wave*fire;
            g.rotation.x=-.21*load+.16*wave*fire-.3*hit+.15*follow;
          });
        }
      },0,.406,-.314,.172);
      head(.91,.273,()=>{
        aShape(fur,[[-.176,.069,.093,.075],[-.114,.176,.171,.051],[-.014,.244,.206,.014],[.091,.216,.191],[.184,.144,.138,-.009],[.217,.046,.067]]);
        tuft(cream,[[0,-.087,.066,.131],[0,-.109,.213,.095],[0,-.087,.311,.057]],12,3);
        ball(0x51142a,0,-.063,.315,.052,.03,.031);
        aMirror(()=>{
          aLock(cream,[.033,-.096,.122],[.159,-.092,.121],[.317,-.161,.012],.101);
          aLock(fur,[.119,.027,.061],[.216,-.012,.031],[.349,.044,-.095],.074);
          aLock(fur,[.179,-.039,.038],[.256,-.083,-.016],[.329,-.191,-.059],.048);
          aLock(fur,[.109,.094,.019],[.187,.249,-.018],[.331,.485,-.134],.101);
          aLock(cream,[.138,.109,.081],[.188,.241,.049],[.285,.401,-.069],.061);
          aLock([0x8d1218,red],[.05,.058,.181],[.157,.118,.118],[.291,.168,-.043],.038);
          aLock(cream,[.083,-.081,.141],[.135,-.173,.122],[.278,-.204,-.028],.059);
        });
        aGaze(.147,.026,.173,.087,0xe47615,.7,.274,0x51111c);
        if(mid){
          box(gold,0,.141,.176,.143,.127,.035,0,-.441);
          box(0x117447,0,.149,.186,.114,.1,.036,0,-.441);
          swivel(0,.15,.206,()=>{
            box(0x52e779,0,.15,.206,.055,.057,.008,0,-.441);
            box(lemon,0,.153,.212,.027,.027,.011,.785,-.441);
          },(g,t,load,fire,hit)=>g.scale.setScalar(.95+.1*Math.sin(4*t)+.62*load+.32*fire+.36*hit));
          for(let i=-1;i<=1;i++)both(a=>box(lemon,a*.08,.139+i*.037,.188-.015*i,.048,.012,.013));
        }
        aLock(fur,[0,.164,.053],[-.037,.217,.011],[.066,.336,-.206],.071);
      });
    }
    // Small, sloping eyes. The pupil, iris and liner blink together.
    function bEyes(x,y,z,s,iris,yaw=.45,slant=.23) {
      joint(0,y,z,()=>both(a=>{
        const w=s*(mid?1:1.1),h=s*(mid?.655:.91);
        const point=(u,v,d)=>[a*(x+w*u*Math.cos(yaw)+d*Math.sin(yaw)),v*h+w*u*slant,d*Math.cos(yaw)-w*u*Math.sin(yaw)];
        ball(ink,...point(0,0,0),w*1.1,h*1.1,s*.23,a*slant,0,a*yaw);
        ball(white,...point(0,-.032,.13*s),w,h*.91,s*.21,a*slant,0,a*yaw);
        ball(iris,...point(-.1,0,.293*s),h*.82,h*.91,s*.154,a*slant,0,a*yaw);
        ball(ink,...point(-.175,.076,.42*s),h*.486,h*.756,.107*s,0,0,a*yaw);
        ball(white,...point(-.34,.4,.512*s),s*.131);
        tuft(ink,[[...point(-1.19,.29,.073*s),.013*s],[...point(-.28,.845,.343*s),.137*s],
          [...point(.5,.843,.236*s),.146*s],[...point(1.4,.861,-.02*s),.007*s]],6,3);
      }),(g,t)=>{g.scale.y=1-.94*Math.pow(Math.max(0,Math.cos(t*1.92+id)),190)});
    }
    // Two-sided fabric with a folded hem or curved petal. The duplicate
    // vertices keep the normals of the two faces from cancelling.
    function bCloth(c,point,steps=14,rows=7) {
      const pal=color(c);
      for(const sign of [1,-1])for(let j=0;j<=rows;j++) {
        const v=j/rows;
        for(let k=0;k<=steps;k++) {
          const u=sign>0?k/steps:1-k/steps, i=buf.p.length/3;
          vertex(new V(...point(u,v)),pal,v,sign>0?1:.76);
          if(j&&k)buf.i.push(i-steps-2,i-steps-1,i,i-steps-2,i,i-1);
        }
      }
    }
    function bSeam(c,r,point,n=12) {
      tuft(c,Array.from({length:n+1},(_,j)=>[...point(j/n),r]),6,1);
    }
    // Extrude a hand-cut metal plate. Separate bevels and flat face normals
    // give forged edges their characteristic glints.
    function bPlate(c,shape,z,d,bevel=.074) {
      const contour=shape.map(p=>new T.Vector2(...p));
      if(T.ShapeUtils.isClockWise(contour))contour.reverse();
      const ctr=contour.reduce((p,q)=>p.add(q),new T.Vector2()).divideScalar(shape.length);
      const pal=color(c);
      const pos=(p,k,v)=>new V(p.x+(ctr.x-p.x)*k,p.y+(ctr.y-p.y)*k,z+v*d);
      const triangles=T.ShapeUtils.triangulateShape(contour,[]);
      for(const k of [-.5,.5]) {
        const off=buf.p.length/3;
        contour.forEach(p=>vertex(pos(p,bevel,k),pal,.8));
        for(const [a,b,c] of triangles)buf.i.push(off+a,off+(k>0?b:c),off+(k>0?c:b));
      }
      contour.forEach((p,j)=>{
        const q=contour[(j+1)%contour.length];
        for(const [k1,k2,t0,t1,l] of [[bevel,0,-.5,-.34,.35],[0,0,-.34,.34,.15],[0,bevel,.34,.5,1]]) {
          const i=buf.p.length/3;
          for(const r of [pos(p,k1,t0),pos(q,k1,t0),pos(q,k2,t1),pos(p,k2,t1)])vertex(r,pal,l);
          buf.i.push(i,i+1,i+2,i,i+2,i+3);
        }
      });
    }
    function bKnot(x,y,z,r) {
      both(a=>ring([brass,lemon],x+a*.88*r,y,z,r,.734*r,.249*r));
      ball(gold,x,y,z+.37*r,r*.51);ball(lemon,x,y+.14*r,z+.745*r,r*.26);
    }
    function panda() {
      const fur=[0x8e2f19,0xc84617,0xf08232], brown=0x4b2624,silk=[0x15462b,0x307537,0x69a53b];
      tail(()=>{
        const bands=[brown,0xa52d11,0xa52d11,0xffab63,0xffab63,0x842510,0x842510,0xffad61,0xffad61,0x91250f,0x91250f,0xff9243,0xff9243,0x7c241c,0x7c241c];
        tuft(bands,[[0,0,0,.105],[-.4,-.134,-.144,.139],[-.78,-.026,-.19,.172],[-.892,.218,-.223,.203],
          [-.803,.477,-.257,.189],[-.62,.532,-.251,.146],[-.51,.392,-.2,0]],14,7);
      },0,.488,-.196,.123);
      // Wide-legged stance and striped paws.
      both(a=>{
        const x=a*(a<0?.465:.368),z=a<0?.148:.022;
        tuft([0xc44c1c,0xc9421a,brown,brown],[[.16*a,.509,-.04,.147],[a*.281,.32,.027,.14],[x,.117,z,.096]]);
        ball(brown,x,.083,z,.124,.08,.15,0,0,a*.53);
        for(let j=-1;j<2;j++)ball([brown,0x653628],x+.053*j+a*.055,.053,z+.093-.015*j*a,.046,.05,.073);
      });
      ball(fur,0,.615,0,.261,.321,.213);
      ball(ivory,0,.605,.134,.184,.283,.112);
      if(mid) {
        const cloak=(u,v)=>{
          const t=(u-.5)*4.3,flute=Math.cos(t*7);
          const r=.257+v*(.566+.049*flute);
          return [Math.sin(t)*r,.97-.69*v-.067*v*Math.sin(4*t)+.04*v*flute,
            -Math.cos(t)*r*.72-.188*v*v];
        };
        bCloth([0x285e27,0x113e2f,0x106349,0x268554],cloak,52,9);
        for(const v of [.84,.982])bSeam(v===.84?gold:lemon,.013,u=>cloak(u,v),54);
        for(const s of [0,1])bSeam(lemon,.017,v=>cloak(s,v));
        for(let i=0;i<10;i++){
          const u=(i+.48)/10;
          const [x,y,z]=cloak(u,.763);
          ball(lemon,x*1.024,y,z*1.024,.022,.036,.021);
        }
        both(a=>{
          tuft([0x456a21,0x275832,0x437746],[[a*.115,.92,.144,.13],[a*.202,.631,.174,.115],[a*.227,.359,.176,.133],[a*.32,.265,.12,.033]]);
          rod(gold,.015,[a*.089,.875,.233],[a*.128,.601,.239],[a*.133,.411,.243],[a*.258,.299,.224]);
        });
      }
      ring(silk,0,.885,0,.291,.242,.093,true);
      ring(gold,0,.827,0,.292,.254,.016,true);
      bKnot(0,.84,.325,.054);
      if(adult) {
        ring(0x7d4b24,0,.521,0,.291,.254,.044,true);
        bKnot(0,.532,.301,.069);
        both(a=>tuft([gold,lemon,brass],[[.017*a,.512,.323,.013],[.059*a,.421,.338,.026],[.096*a,.315,.327,.045]]));
      }
      head(1.177,.068,()=>{
        ball(fur,0,0,0,.343,.276,.274);
        both(a=>{
          tuft([0xffcea0,white],[[.181*a,.129,-.055,.119,.067],[.288*a,.218,-.062,.102,.057],[.413*a,.265,-.108,0]]);
          tuft(brown,[[.215*a,.164,.011,.054,.029],[.302*a,.212,-.001,.057,.021],[.363*a,.247,-.055,0]]);
          for(let j=0;j<3;j++) {
            const y=.067-.076*j;
            tuft([ivory,white,0xf5ca98],[[.207*a,y,.028,.102],[.348*a,y-.027,.047,.078],[a*(.49-.03*j),y-.085-.043*j,-.035,0]]);
            tuft(fur,[[.211*a,y+.026,.114,.088],[a*.306,y-.039,.13,.086],[a*(.384-.031*j),y-.118-.025*j,.056,0]]);
          }
          ball(0x982511,a*.168,-.01,.199,.118,.113,.043,a*.61,0,a*.59);
          tuft(white,[[a*.111,.024,.23,.029],[a*.192,-.065,.205,.052],[a*.233,-.167,.139,.004]]);
          tuft(ivory,[[a*.072,.105,.253,.008],[a*.132,.117,.227,.029],[a*.23,.136,.16,.004]]);
        });
        bEyes(.133,.052,.248,.069,0x98ad28,.372,.226);
        ball(white,0,-.067,.231,.15,.125,.089);
        ball(ink,0,-.075,.315,.085,.056,.019);
        ball(0xfa7261,0,-.097,.328,.054,.029,.013);
        ball(ink,0,-.01,.328,.047,.027,.023);
        if(mid) {
          ball(silk,0,.237,-.009,.301,.141,.238);
          ring(0x3b6e33,0,.211,0,.313,.245,.044,true);
          ring(lemon,0,.203,0,.321,.251,.012,true);
          star(gold,-.206,.237,.214,.078);
          tuft([leaf,0x559f1a],[[.184,.236,.078,.056],[.332,.247,.113,.045],[.404,.338,.083,.009]]);
          if(adult)ball(gold,0,.39,0,.041,.03,.036);
        }
        swivel(-.065,mid?.329:.212,0,()=>{
          rod(0x516523,.014,[-.065,mid?.329:.212,0],[-.083,.476,-.015],[-.174,.573,-.006]);
          for(const [x,y,dx,dy] of [[-.089,.459,.261,.159],[-.106,.488,-.188,-.004],[-.121,.51,-.076,.147]]) {
            tuft([0x436419,0x8fb82f,0xe1e679],[[x,y,0,.009],[x+dx*.49,y+dy*.61+.031,0,.051,.024],[x+dx,y+dy,0,0]]);
          }
        },(g,t,load,fire,hit,follow)=>g.rotation.z=.13*Math.sin(t*3.4)+.47*load-.66*fire+.32*follow);
      });
      swivel(0,.82,.036,()=>{
        both(a=>{
          tuft(mid?silk:fur,[[a*.22,.82,.036,.12],[a*.348,.697,.144,.119],[a*.296,.671,.304,.102]]);
          ball(gold,a*.291,.671,.293,.108,.106,.042);
          ball(brown,a*.266,.688,.371,.091,.096,.091);
          if(adult)for(let j=-1;j<=1;j++)ball(brown,a*.214,.701+j*.041,.453,.062,.026,.031,a*.17);
        });
        if(mid) {
          bPlate([ink,0x666172,0x95929d],[[-.224,.759],[-.275,.617],[-.202,.582],[-.136,.635],[.136,.635],[.202,.582],[.275,.617],[.224,.759]],.417,.116);
          box(ink,0,.701,.478,.216,.061,.011);
          for(let i=-1;i<=1;i++)ball(i===0?red:aqua,.043*i,.702,.486,.011);
          if(adult)both(a=>{
            ball(ink,a*.123,.744,.434,.043,.025,.036);
            swivel(a*.123,.744,.434,()=>{
              rod(0xb4a692,.013,[a*.123,.731,.434],[a*.134,.84,.424]);
              ball([brass,gold,lemon],a*.135,.859,.424,.04);
              ring(lemon,a*.135,.859,.424,.04,.04,.006,true);
            },(g,t,load,fire,hit,follow,c)=>{
              const phase=(c?.p||0)*tau*2;
              g.rotation.set(.56*fire*Math.cos(phase),0,
                a*(.14*Math.sin(t*3)-.58*load+.73*fire*Math.sin(phase)+.39*hit));
            });
          });
        }
      },(g,t,load,fire,hit,follow,c)=>{
        g.rotation.set(.031*Math.sin(t*3)+.22*load-.48*fire+.21*hit,-.09*load+.14*follow,
          .35*fire*Math.sin((c?.p||0)*tau*1.5));
      });
    }
    function beaver() {
      const fur=[0x733428,0x9c4d27,0xc96d34],paw=0x552923,mane=[0xd38951,0xffd6a0,0xffebc1];
      joint(.045,.39,-.421,()=>{
        // A broad, cross-hatched paddle curves up into the truss deck.
        const paddle=(u,v)=>{
          const arch=Math.sin(Math.PI*v),r=.077+.164*Math.pow(Math.max(0,arch),.57);
          return [.998*v+(u-.5)*r*.7,.06+v*.74+.055*Math.sin(4*v)-(u-.5)*r*2,
            -.14*v+.067*Math.sin(Math.PI*u)*arch];
        };
        bCloth([0x5b332d,0x89503f,0x653c36],paddle,14,19);
        for(const k of [0,1])bSeam(paw,.022,t=>paddle(k,t),16);
        for(let i=0;i<7;i++)bSeam(0x49242a,.009,t=>paddle(t,.075+i*.122+.052*Math.sin(t*Math.PI)));
        for(let i=1;i<6;i++)bSeam(0x562627,.009,t=>paddle(i/6+.04*Math.sin(t*Math.PI),t));
        if(mid) {
          const steel=[0x671d22,0xd33c21,0xf85a35],deck=[0x5a4346,0x9d6258];
          box(deck,.709,.689,-.074,.826,.087,.302,-.072);
          swivel(0,.67,-.071,()=>{
            for(const z of [-.217,.074]) {
              const v=i=>[.316+i*.195,.713-.014*i,z];
              const w=i=>[.316+i*.195,.771+.191*Math.sin(i*.785)-.014*i,z];
              for(let i=0;i<4;i++) {
                rod(steel,.025,v(i),v(i+1));
                rod(steel,.031,w(i),w(i+1));
                rod(steel,.022,v(i),w(i));
                rod(steel,.019,v(i+(i%2)),w(i+1-(i%2)));
                if(adult) {
                  for(const pt of [v(i),w(i)]) {
                    box(0x543934,...pt,.058,.069,.063);
                    ball(0xe6e4d1,...pt,.035);
                  }
                }
              }
              rod(steel,.03,v(4),w(4));
              if(adult){
                for(let i=0;i<=4;i++)rod(steel,.014,w(i),[w(i)[0],w(i)[1],-.071]);
                for(const pt of [v(4),w(4)]){
                  box(0x543934,...pt,.058,.069,.063);
                  ball(0xe6e4d1,...pt,.035);
                }
              }
            }
          },(g,t,load,fire,hit,follow)=>{
            g.scale.y=1-.48*load+.35*fire-.22*hit+.11*follow;
          });
        }
      },gesture((g,t,load,fire,hit,follow)=>{
        g.rotation.set(.06*Math.cos(t*3.2)-.22*load+.41*fire,
          .083*Math.sin(t*2.8)+.29*load-.55*fire,.21*load-.16*fire-.12*hit+.09*follow);
      }));
      ball(fur,0,.516,-.096,.371,.37,.574);
      ball(mane,0,.56,.228,.317,.329,.231);
      both(a=>both(b=>{
        const fore=b===1,x=a*(fore?.332:.412),z=fore?.482:-.399;
        ball(fur,a*.256,.417,b*.245,.182,.261,.201,a*.28);
        tuft([0xb76232,0x924722,paw],[[.26*a,.58,.26*b,.147],[x,.255,z-.085,.121],[x,.103,z,.111]]);
        ball(paw,x,.084,z,.133,.081,.141);
        for(let i=-1;i<=1;i++)ball([0x3e201e,0x754038],x+.077*i,.067,z+.095-.025*i*a,.052,.065,.086,0,0,.23*a);
        if(mid)for(let i=0;i<3;i++){
          const y=.713-.103*i;
          tuft(fur,[[.205*a,y,.244*b,.085],[.342*a,y-.066,.227*b,.102],[a*.452,y-.235,.117*b,0]]);
        }
      }));
      for(let i=-3;i<=3;i++) {
        const r=Math.abs(i)/3;
        tuft(mane,[[.038*i,.922,.367,.082],[.088*i,.686,.442-r*.12,.102],[.098*i,.335+r*.193,.482-r*.135,0]]);
      }
      head(.98,.346,()=>{
        ball(fur,0,.032,0,.348,.313,.312);
        both(a=>{
          ball(paw,.33*a,.119,-.033,.089,.119,.083,a*-.35);
          ball(0xd5896e,.352*a,.122,.01,.05,.079,.046);
          for(let i=0;i<3;i++)tuft(fur,[[.171*a,.118-i*.066,.104,.128],
            [.307*a,.036-i*.082,.088,.101],[a*(.401-.026*i),-.014-i*.116,-.073,.001]]);
          tuft(paw,[[a*.061,.151,.291,.025],[a*.171,.182,.252,.037],[a*.27,.19,.17,0]]);
        });
        bEyes(.162,.118,.282,.083,0xba6326,.49,.221);
        ball(mane,0,-.087,.26,.254,.211,.135);
        ball(0x491625,0,-.093,.386,.139,.139,.048);
        ball(0xee7f74,0,-.166,.417,.097,.056,.021);
        both(a=>{
          box(white,a*.048,-.062,.438,.089,.142,.042,a*.054);
          ball(mane,.118*a,.016,.301,.139,.104,.133);
          if(mid)for(let i=0;i<3;i++) {
            rod(paw,.005,[a*.153,.025-i*.023,.422],[.315*a,.022-i*.041,.367],[a*.462,.041-i*.062,.265]);
          }
        });
        ball(paw,0,.094,.408,.077,.044,.047);
        if(mid) {
          const hard=[0xb65e08,0xffaf0c,0xffdd42];
          ball(hard,0,.256,-.012,.372,.22,.345);
          ball(0x3c2823,0,.234,.063,.405,.025,.361);
          ball(hard,0,.26,.068,.422,.042,.38);
          if(adult) {
            for(let j=-1;j<=1;j++){
              const x=j*.17;
              rod(hard,.024,[x,.248,.297],[x,.413-.04*j*j,.165],[x,.461-.028*j*j,-.024],[x,.39-.033*j*j,-.205],[x,.252,-.314]);
            }
            for(let j=0;j<10;j++){
              const a=tau*j/10;
              ball(0x6c5045,.36*Math.sin(a),.293,.32*Math.cos(a)-.011,.033);
              ball(0xffeddb,.369*Math.sin(a),.301,.331*Math.cos(a)-.01,.021);
            }
          }
        }
      });
    }
    function otter() {
      const blue=[0x182b55,0x354978,0x536fb1],navy=0x202749, sea=[0x067acb,0x00c5ed,0x99f6ff], ice=[0xa1d0f4,0xdaf2fd,white];
      const oak=[0x73371c,0xb57535,0xf9c16a];
      tail(()=>{
        const curve=[[0,0,0,.139],[-.261,-.073,-.242,.152],[-.616,-.143,-.31,.13],[-.966,.034,-.301,.175],
          [-1.011,.316,-.21,.207],[-.813,.522,-.183,.194],[-.604,.51,-.143,.119],[-.55,.361,-.068,.009]];
        tuft([...blue,...sea,white],curve,14,5);
        if(mid) {
          for(let j=0;j<3;j++) {
            const a=j*.055;
            tuft(j===0?ice:[navy,0x0777be,0x09caee],[[0,.03,-.01,0],[-.33,-.134+a,-.142,.041],
              [-.705,-.188+a,-.195,.055],[-.966,.004+a,-.142,.058],[-1.045+a,.182+a,-.04,.047],
              [-.862+a,.439,-.024,.056],[-.677,.384,-.015,.043],[-.656,.312,.011,0]]);
            tuft([0x1884d2,aqua,white],[[-.983,.308+j*.041,-.17,.066],[-1.128,.31+j*.111,-.149,.058],
              [-1.23,.206+j*.124,-.155,0]]);
          }
          for(let i=0;i<8;i++){
            const t=(i-3.5)*.381;
            ball(ice,-.836+.29*Math.sin(t),.372+.223*Math.cos(t),-.112,.091,.064+i*.003,.101,t);
          }
          for(let j=0;j<5;j++){
            const x=-.622-.151*j,y=.622+.12*Math.sin(.3+j*.844);
            tuft(sea,[[x,y,-.113,.006],[x-.03,y+.041,-.117,.029],[x-.074,y+.031,-.115,0]],7,3);
          }
        }
      },-.025,.466,-.426,.109);
      tuft(blue,[[0,.364,-.562,.11],[0,.424,-.287,.289],[0,.482,.14,.279],[0,.718,.381,.256],[0,.967,.467,.211]],14,5);
      both(a=>{
        for(const b of [-1,1]) {
          const x=a*(b===1?.262:.304),z=b===1?.478:-.364;
          const elbowZ=z-(b===1?.088:-.086);
          tuft([0x415b96,0x283d6a,navy],[[.187*a,b===1?.566:.441,z-.133*b,.137],[x,.311,elbowZ,.119],
            [x,.148,z,.073],[x,.081,z+.037,.078]]);
          ball(navy,x,.067,z+.039,.11,.065,.142);
          for(let j=-1;j<=1;j++)ball(0x273455,x+.068*j,.046,z+.132-.021*j*a,.048,.044,.093,0,0,.15*a);
          if(mid)tuft(sea,[[.284*a,.411,elbowZ,.022],[.348*a,.298,elbowZ,.013],[.343*a,.223,elbowZ-.116,0]]);
        }
        for(let i=0;i<3;i++){
          const y=.661-.067*i;
          tuft(blue,[[a*.185,y,.201,.071],[a*.218,y+.03,-.147,.107],[.227*a,y-.041,-.488,0]]);
        }
      });
      ball(white,0,.651,.446,.212,.352,.167);
      for(let i=-2;i<=2;i++){
        const v=Math.abs(i);
        tuft(ice,[[.073*i,.961,.611,.071],[.078*i,.721,.572-.033*v,.096],[.119*i,.47+v*.041,.546-.02*v,0]]);
      }
      if(mid) {
        both(a=>{
          rod(0x874927,.041,[.162*a,.774,-.087],[.312*a,.581,-.072],[.215*a,.237,-.099]);
          rod(gold,.011,[.174*a,.781,-.073],[.352*a,.582,-.071],[.243*a,.239,-.078]);
          rod(oak,.044,[a*.117,.801,.181],[a*.239,.707,.396],[a*.163,.592,.549],[0,.577,.618]);
        });
        ring(gold,0,.569,.63,.06,.063,.018);
        ball(0x1cd7f6,0,.565,.637,.043);
        const radius=adult?.395:.32;
        both(a=>rod(oak,.037,[.214+a*.135,.644,-.19],[.327,1.035,-.375]));
        rod(0x87532e,.066,[.327,1.035,-.421],[.327,1.035,-.29]);
        joint(.327,1.035,-.256,()=>{
          for(const z of [-.083,.073]) {
            ring(oak,0,0,z,radius*.91,radius*.91,.037);
            ring(gold,0,0,z+.025,radius*.865,radius*.865,.009);
          }
          for(let i=0;i<10;i++) {
            const a=i*tau/10,x=Math.sin(a)*radius,y=Math.cos(a)*radius;
            rod(oak,.03,[0,0,.026],[x,y,.026]);
            box(oak,x,y,0,.126,.053,.248,-a);
            ball(gold,x*.952,y*.952,.119,.017);
          }
          rod(oak,.091,[0,0,-.13],[0,0,.139]);
          ring(gold,0,0,.14,.081,.081,.011);ball(gold,0,0,.154,.048);
        },gesture((g,t,load,fire,hit,follow,c)=>{
          const r=c?.r||0;
          g.rotation.z=t*.534-.53*load+tau*((c?.p||0)**2+r*(2-r));
        }));
        if(adult) {
          swivel(.099,1.327,-.33,()=>{
            for(let j=0;j<2;j++)tuft(sea,[[.099,1.327,-.33,.011],[.275,1.51+j*.041,-.26,.026],[.501+j*.1,1.531,-.21,.018],[.712,1.398-j*.164,-.197,0]]);
            for(let j=0;j<5;j++)ball(0x1dcbef,.672+j*.043,1.428-j*.089,-.148,.029,.049,.025,.451);
          },(g,t,load,fire,hit,follow)=>{
            g.rotation.z=.049*Math.sin(t*4)+.27*load-.35*fire+.21*follow;
            g.scale.set(1-.23*load+.31*fire,1+.36*fire-.3*hit,1);
          });
        }
      }
      head(1.004,.474,()=>{
        ball(blue,0,.017,-.026,.257,.23,.286);
        both(a=>{
          ball(navy,.249*a,.073,-.057,.081,.071,.056);
          ball(0x5396c2,.247*a,.081,-.007,.056,.048,.023);
          for(let j=0;j<3;j++)
            tuft(blue,[[.117*a,.223-.064*j,.014,.039],[.191*a,.205-.058*j,-.124,.077],[.198*a,.153-.11*j,-.354,0]]);
          tuft(ice,[[.102*a,.064,.19,.05],[.182*a,.013,.137,.087],[.311*a,-.063,-.091,.009]]);
        });
        bEyes(.137,.098,.206,.068,0x168fb4,.44,.25);
        ball(ice,0,-.057,.173,.206,.163,.192);
        both(a=>{
          ball(white,.068*a,.023,.259,.114,.079,.129);
          for(let j=-1;j<=1;j++)rod(navy,.005,[a*.107,.01,.361],[a*.267,.021+.038*j,.363],[a*.392,-.044+.067*j,.273]);
          rod(navy,.008,[0,.036,.382],[a*.061,-.006,.389],[a*.106,.014,.374]);
        });
        ball(navy,0,.081,.375,.051,.036,.038);
      });
    }
    function smile(y,z,w) {
      rod(ink,.011,[-w,y,z-.032],[0,y-.044,z],[w,y,z-.032]);
    }
    function chameleon() {
      const mint=[0x006766,0x08c3b7,0x79e6cc], cream=[0xd79b62,0xffe9bd,white];
      const paint=[0xfe8e15,0xe73c73,0xfe33a4,0x8841d9,0x3289e5,0x0bbbbc];
      // Sixty-degree shoulder rise and splayed toes distinguish it from the mammals.
      tuft(mint,[[0,.245,-.535,.113],[0,.301,-.362,.164],[0,.43,-.107,.232],[0,.61,.141,.194],
        [0,.747,.258,.149],[0,.939,.364,.161]],16);
      tuft(cream,[[0,.228,-.357,.091],[0,.359,-.073,.166],[0,.506,.185,.148],[0,.774,.384,.107],[0,.919,.429,.118]],14);
      aMirror(()=>{
        for(let i=0;i<6;i++) {
          const t=i/5,y=.286+.409*t,z=-.377+.602*t,x=.147+.068*Math.sin(t*3.84);
          ball(paint[(i+3)%6],x,y,z,.041,.069,.054,.174,.537);
          ball(paint[i],x-.021,y+.098,z-.036,.029,.047,.046,0,.724);
        }
      });
      both(a=>both(b=>{
        const z=.291*b+a*.032;
        const knee=z-b*.162;
        tuft(mint,[[a*.129,b>0?.517:.315,z-.076,.078],[a*.268,b>0?.369:.281,knee,.105],
          [a*.336,.253,knee+.023,.067],[a*.359,.094,z+.081,.077]],12,4);
        for(let i=-1;i<=1;i++){
          const x=a*.362+.086*i;
          tuft([0x007365,0x49c4a2],[ [a*.361,.097,z+.072,.046],[x,.076,z+.16-.022*i*i,.041],
            [x+.029*i,.039,z+.21,.024],[x+.04*i,.008,z+.212,0]],8,3);
        }
        if(mid)ball(paint[b>0?2:3],a*.297,b>0?.356:.275,knee+.058,.031,.064,.044,-.336*a);
      }));
      // The tail tip is a brush, curling around the animal rather than
      // intersecting the foreleg. Pigment travels along its upper surface.
      joint(0,.283,-.441,()=>{
        const path=[[-.011,0,.038,.111],[-.408,-.116,-.074,.133],[-.751,-.144,.241,.121],[-.792,-.102,.68,.081],
          [-.786,.132,.952,.069],[-.793,.422,1.018,.047],[-.779,.556,.954,.043]];
        tuft([mint[0],0x06cfcc,gold,0xed4856,0x9549bf,0x462161],path,13,6);
        for(let i=0;i<8;i++){
          const t=i/7;
          ball(paint[i%6],-.811-.061*Math.sin(Math.PI*t),-.102+.254*t*t,.444+.531*t,.041,.044,.044);
        }
        if(mid){
          swivel(-.788,.479,1.004,()=>{
            rod(gold,.062,[-.788,.479,1.004],[-.786,.558,.974]);
            tuft([0x632036,ivory,0xff5198,0xf02198],[[-.789,.558,.972,.061],[-.816,.67,.93,.099],
              [-.916,.714,.872,.112],[-1.031,.641,.848,.082],[-1.05,.496,.846,0]],13);
            if(adult){
              ball(0xff2194,-1.05,.442,.846,.031,.048,.031);
              both(a=>rod(a>0?gold:0x982262,.009,[-.79,.565,.977+a*.04],[-.91,.714,.873+a*.105],[-1.033,.617,.848+a*.061]));
            }
          },(g,t,load,fire,hit,follow,c)=>{
            g.rotation.z=.081*Math.sin(t*2.3)+.53*load+1.13*fire*Math.sin((c?.p||0)*tau*1.5)-.35*follow;
          });
        }
      },gesture((g,t,load,fire,hit,follow,c)=>{
        g.rotation.set(-.17*load-.24*fire+.1*hit,
          .068*Math.sin(t*2.8)-.24*load+.16*fire,-.37*fire+.09*fire*Math.sin((c?.p||0)*tau*2)-.13*follow);
      }));
      // Crest layered like broad strokes of gouache on both sides.
      for(let i=0;i<8;i++){
        const t=i/7;
        aLock(paint[(i+1)%6],[0,.401+.371*t,-.465+.584*t],[0,.52+.411*t,-.461+.544*t],
          [0,.551+.438*t,-.534+.508*t],.055);
      }
      head(.923,.341,()=>{
        aShape(mint,[[-.181,.095,.111,.034],[-.127,.213,.214,.053],[-.071,.254,.252,.064],[.025,.252,.245,.063],[.112,.219,.178,.023],[.169,.111,.117,-.023]],15);
        aShape(cream,[[-.197,.084,.084,.044],[-.171,.151,.181,.078],[-.094,.236,.246,.091],[-.064,.232,.244,.093]]);
        aMirror(()=>{
          ball(gold,.179,.033,.157,.122,.104,.117);
          aLock([0xbb1659,0xf63770],[.123,.096,.193],[.192,.111,.233],[.293,.133,.09],.047);
          aLock(lemon,[.063,.056,.164],[.14,.023,.254],[.293,.047,.188],.026);
          rod(0x483243,.009,[0,-.065,.341],[.159,-.071,.284],[.221,-.069,.188],[.245,-.037,.119]);
          ball(0x436949,.062,.003,.304,.012,.008,.008);
        });
        aGaze(.204,.04,.258,.084,0xea3734,.783,.14,0x511342);
        if(mid){
          swivel(0,.077,-.073,()=>{
            for(let i=-4;i<=4;i++){
              const angle=i*.381,dx=Math.sin(angle),dy=Math.cos(angle),r=adult?.554:.41;
              const X=dx*r,Y=dy*r;
              const k=(Math.abs(i)+2)%6;
              aLock([paint[k],paint[2],gold],[.075*dx,.077*dy,-.073],[X*.719,Y*.729,-.322],
                [X,Y-.027,-.604],.132);
              aLock([paint[4],paint[k],paint[3]],[.139*dx,.102*dy,-.049],[X*.641,Y*.621,-.205],
                [X*.904,Y*.889-.024,-.414],.072);
              ball(paint[(k+1)%6],X*.663,Y*.708,-.177,.028);
            }
          },(g,t,load,fire,hit,follow)=>{
            g.scale.set(1-.35*load+.26*fire,1-.24*load+.22*fire,1+.16*load-.23*fire);
            g.rotation.z=.065*Math.cos(t*3)+.25*load-.33*fire+.14*follow;
          });
        }
        if(adult)aLocal(.042,.162,.063,.146,-.238,()=>{
          ball(0x37162d,0,0,0,.23,.072,.178);
          ball(0x6b294b,-.021,.037,-.029,.227,.084,.193);
          for(let i=0;i<3;i++)ball(paint[i*2],-.146+i*.099,.07,.108+.03*Math.sin(i*1.61),.033,.023,.04);
          tuft([0x17e69d,0xf52881,gold],[[0,.092,0,.03],[-.035,.201,-.047,.062],[-.152,.262,-.032,0]]);
        });
      });
    }
    function tortoise() {
      const moss=[0x5d702a,0x98aa47,0xc4d379],stone=[0x75645f,0xcbbbab,0xffedd2],column=[0xac9180,0xffefdc,white];
      const spots=0x687834;
      both(a=>both(b=>{
        const x=.462*a,z=b*.474;
        tuft(moss,[[a*.29,.457,.266*b,.143],[a*.367,.238,z*.757,.141],[x,.102,z,.116]]);
        ball(moss,x,.093,z,.153,.089,.173);
        for(let i=-1;i<=1;i++) {
          ball(ivory,x+.089*i,.045,z+.126-.035*i*a,.052,.044,.068,0,0,a*.29);
          ball(spots,x+.062*i,.203+.012*(i+1),z-.011,.03,.041,.024);
          ball(spots,a*.483,.256+i*.05,z*.781-.05*i,.028,.031,.034);
        }
      }));
      ball([0xb7814d,0xffebaa],0,.337,0,.487,.223,.625);
      for(let j=-2;j<=2;j++) {
        const x=j*.161,z=.59*Math.sqrt(1-1.29*x*x);
        rod(0x704735,.007,[x,.386,z],[x,.216,z*.801],[x,.157,z*.446]);
      }
      ball([0x3d2631,0x895544,0xad7943],0,.489,-.039,.586,.299,.698);
      for(let i=0;i<16;i++) {
        const t=tau*i/16;
        box(stone,.541*Math.sin(t),.447,-.046+.671*Math.cos(t),.248,.109,.142,0,0,t);
      }
      ring(0x553431,0,.393,-.045,.584,.687,.022,true);
      if(mid) {
        box(stone,0,.672,-.162,1.382,.091,.599);
        box(column,0,.715,-.162,1.398,.031,.625);
        // A real opening through each arch. Extrusion also gives the
        // returning walls depth when the gate is seen from the side.
        function arch(x,r,y,h) {
          const outline=[[x-r,.71],[x-r-.075,.71],[x-r-.075,h],[x+r+.075,h],[x+r+.075,.71],[x+r,.71]];
          for(let j=0;j<=16;j++) {
            const t=j*Math.PI/16;
            outline.push([x+r*Math.cos(t),y+r*Math.sin(t)]);
          }
          bPlate(stone,outline,-.182,.279,.016);
          for(const z of [-.332,-.027]) {
            bSeam(column,.02,t=>[x+r*Math.cos(t*Math.PI),y+r*Math.sin(t*Math.PI),z],20);
            box(white,x,h,z,r*2+.165,.027,.046);
            box(column,x,y+r+.021,z,.057,.062,.047);
            for(const a of [-1,1]) {
              const k=x+a*(r+.035);
              rod(column,.029,[k,.781,z],[k,h-.04,z]);
              for(const [l,w,ht] of [[.778,.101,.091],[h-.033,.089,.045],[y,.071,.028]])
                box(column,k,l,z,w,ht,.079);
            }
          }
        }
        for(const a of [-1,1]) {
          swivel(a*.258,.714,-.178,()=>{
            arch(a*.463,.122,.953,1.144);
            bPlate(stone,[[a*.268,1.135],[a*.648,1.135],[a*.582,1.223],[a*.312,1.332],[a*.268,1.321]],-.178,.299);
            for(const z of [-.339,-.022])rod(column,.022,[a*.654,1.152,z],[a*.539,1.243,z],[a*.278,1.312,z]);
          },(g,t,load,fire,hit,follow)=>{
            g.rotation.y=a*(.92*load-.58*fire+.21*follow);
            g.scale.y=1-.21*load+.18*fire-.12*hit;
          });
        }
        swivel(0,.71,-.178,()=>{
          arch(0,.183,1.111,1.37);
          for(const a of [-1,1]) {
            for(const z of [-.424,.078]) {
              rod(column,.047,[a*.226,.777,z],[a*.226,1.341,z]);
              for(const y of [.786,1.321,1.359])box(column,a*.226,y,z,.128,.045,.122);
            }
          }
          box(stone,0,1.396,-.173,.659,.069,.574);
          box(column,0,1.44,-.173,.695,.034,.604);
          if(adult) {
            const crest=[[-.312,1.445],[-.29,1.496],[-.17,1.527],[-.114,1.618],[.114,1.618],[.17,1.527],[.29,1.496],[.312,1.445]];
            bPlate(stone,crest,-.174,.374);
            for(const z of [.012,-.363]) {
              bSeam(column,.016,t=>[.579*(t-.5),1.495+.129*Math.exp(-Math.pow((t-.5)*4,4)),z],25);
              both(a=>ring(white,a*.234,1.478,z,.038,.031,.011));
              box(0x5c4436,0,1.516,z,.211,.081,.042);
              for(let i=-1;i<=1;i++)box(ivory,i*.063,1.518,z+(z>0?.026:-.026),.031,.032,.011,.785);
              box(column,0,1.608,z,.219,.021,.04);
            }
          }
        },(g,t,load,fire,hit,follow)=>{
          g.scale.y=1-.26*load+.29*fire-.21*hit+.065*follow;
        });
      } else {
        for(let j=0;j<=6;j++) {
          const t=tau*j/6;
          ball([0x684538,0xb58041],j?.369*Math.sin(t):0,j?.66:.735,j?.419*Math.cos(t):-.03,.2,.084,.201);
        }
      }
      tuft(moss,[[0,.4,.361,.171],[.133,.514,.561,.145],[.272,.728,.674,.116],[.322,.948,.712,.144]]);
      tuft([0xadba57,0xf6e9a8],[[.026,.304,.463,.098],[.161,.49,.662,.106],[.277,.729,.771,.076],[.345,.915,.82,.107]]);
      joint(.327,.987,.735,()=>{
        ball(moss,0,.038,0,.191,.176,.231);
        ball(moss,0,.028,.138,.169,.128,.202);
        ball([0x879346,0xdee48d],0,-.042,.128,.162,.099,.197);
        bEyes(.153,.101,.108,.056,0xeaa22d,.862,.173);
        both(a=>{
          ball(spots,a*.041,.088,.307,.012);
          for(let i=0;i<4;i++)ball(spots,a*(.186-.012*(i%2)),.033-i*.019,.041-i*.035,.022,.022,.017);
          rod(0x574329,.007,[a*.165,.006,.062],[a*.141,-.024,.246],[a*.089,.01,.316],[0,-.002,.337]);
        });
      },gesture((g,t,load,fire,hit,follow)=>{
        g.rotation.set(-.213+.044*Math.cos(t*2.41)+.41*load-.22*fire+.24*hit,
          .137+.16*Math.sin(t*1.792)+.23*load-.28*fire,.113*follow);
      }));
      tail(()=>tuft(moss,[[0,-.054,-.09,.097],[0,-.106,-.383,.056],[-.103,-.116,-.471,0]]),0,.399,-.36,.15);
    }
    function lotus(x,y,z,r) {
      for(let i=0;i<8;i++){
        const t=i*tau/8;
        const dx=Math.sin(t),dz=Math.cos(t);
        tuft([0xf43c87,0xf879a3,0xffb9c6],[
          [x+r*.181*dx,y-.135*r,z+r*.181*dz,.285*r,.111*r],
          [x+r*.645*dx,y+.151*r,z+r*.645*dz,.391*r,.236*r],
          [x+r*.992*dx,y+.525*r,z+r*.992*dz,0]],8,3);
      }
      ball(lemon,x,y+.152*r,z,.465*r,.373*r,.465*r);
    }
    function frog() {
      const green=[0x25754b,0x6aa32e,0xc3e54b],lime=0xcce866;
      ball(green,0,.452,-.077,.354,.347,.364);
      ball([0xb39860,0xffe1bb],0,.381,.086,.305,.293,.319);
      both(a=>{
        // Folded legs, long forearms, splayed webbed toes and pale markings.
        tuft(green,[[a*.263,.408,-.121,.16],[a*.45,.315,.083,.151],[a*.48,.189,-.195,.121],[a*.535,.082,-.058,.079]]);
        tuft(green,[[a*.226,.624,.114,.122],[a*.231,.435,.29,.094],[a*.304,.305,.335,.132],[a*.358,.099,.45,.069]]);
        if(mid) {
          rod(lime,.014,[a*.224,.42,.389],[a*.28,.359,.447],[a*.323,.27,.469],[a*.308,.253,.466],[a*.275,.281,.459]);
          rod(lime,.011,[a*.375,.334,.395],[a*.399,.218,.389],[a*.385,.154,.43]);
        }
        for(let i=-1;i<=1;i++) {
          const dx=a*(.409+i*.105),z=.648-i*.013;
          tuft(green,[[.358*a,.09,.448,.047],[dx,.031,z-.05,.031],[dx,.025,z,.028]],7);
          ball(lime,dx,.031,z,.041,.028,.056);
          const bx=a*(.653-i*.1),bz=.156+i*.055;
          tuft(green,[[.516*a,.093,-.073,.071],[bx,.046,bz-.067,.042],[bx,.031,bz,.034]],7);
          ball(lime,bx,.032,bz,.053,.029,.058);
        }
      });
      // Overlapping lily pads with curled tips, veins, gilding and dewdrops.
      function pads(n,y,size,drop,angle) {
        for(let i=0;i<n;i++) {
          const t=(i+angle)*tau/n,r=size*(1-.12*Math.cos(t));
          const f=(u,v)=>{
            const a=t+(u-.5)*tau/n*(.79+.412*Math.sin(v*Math.PI)),l=.153+r*v;
            const y1=y+.076*Math.sin(v*3.35)-drop*v*v+.041*Math.sin(u*Math.PI)-.047*(u-.5)**2;
            return [l*Math.sin(a),y1,l*Math.cos(a)-.077];
          };
          bCloth([0x16753b,0x217658,0x298879,0x4fb096],f,7,7);
          bSeam(lime,.009,u=>f(u,1),7);
          if(adult) {
            bSeam(0x6ebe8a,.007,v=>f(.5,v),7);
            for(const a of [-1,1])bSeam(0x72bd83,.005,v=>f(.5+a*.318*v,.5+v*.479),5);
            if(i%2===0){
              const [x,k,z]=f(.12,1),h=.063+.038*Math.abs(Math.cos(i*23));
              tuft([0x027d87,0x78def8,white],[[x,k,z,.004],[x,k-h*.7,z,.022],[x,k-h,z,.004]],7);
              ball(white,x,k-h*.68,z+.018,.009);
            }
          }
        }
      }
      if(mid)swivel(0,.658,-.077,()=>pads(10,.658,.58,.182,.5),(g,t,load,fire,hit,follow)=>{
        g.rotation.y=.039*Math.cos(t*3)-.21*load+.54*fire-.17*follow;
        g.scale.set(1-.18*load+.13*fire,1-.43*fire+.22*hit,1-.18*load+.13*fire);
      });
      swivel(0,.8,-.077,()=>pads(7,.8,mid?.428:.319,.132,0),(g,t,load,fire,hit,follow)=>{
        g.rotation.y=.061*Math.sin(t*3)+.28*load-.51*fire+.12*follow;
      });
      if(mid) {
        lotus(0,.666,.491,.139);
        for(const a of [-1,1])tuft([0xcf6b69,0xffcdb7],[[0,.664,.518,.018],[a*.082,.566,.526,.048,.021],[a*.097,.438,.483,0]]);
        ball(gold,0,.634,.541,.036);
      }
      head(.968,.074,()=>{
        ball(green,0,.019,0,.331,.222,.303);
        ball(green,0,.014,.147,.321,.157,.223);
        swivel(0,-.04,.116,()=>{
          ball([0xd6a587,0xffe6be,white],0,-.117,.116,.288,.153,.244);
        },(g,t,load,fire,hit,follow)=>{
          const breath=.035*Math.sin(t*3)+.37*load-.11*fire+.094*follow;
          g.scale.set(1+.41*breath,1+breath,1+.49*breath);
        });
        both(a=>{
          ball(green,a*.191,.111,.09,.147,.144,.141);
          ball(0x563629,a*.204,.126,.182,.116,.121,.089);
          ball([0xe38118,lemon],a*.212,.12,.197,.109,.109,.085);
          for(let j=0;j<3;j++)ball(0x487e2c,a*(.297-.016*j),-.013-.015*j,.141+j*.031,.022,.021,.024);
          rod(0x763a28,.009,[0,-.022,.368],[a*.138,-.021,.348],[a*.236,-.052,.27],[a*.288,-.027,.192]);
          ball(0x4f632c,.067*a,.047,.363,.014,.008,.008);
        });
        bEyes(.218,.139,.277,.095,0xe89410,.467,.147);
        if(adult) {
          for(let i=0;i<7;i++) {
            const t=tau*i/7;
            tuft([0x5c9622,lime],[[0,.163,-.061,.079],[.224*Math.sin(t),.234,.221*Math.cos(t)-.061,.062],
              [.394*Math.sin(t),.189,.382*Math.cos(t)-.061,0]]);
          }
          // Two tiers of pointed petals outlining a sunlit centre.
          for(let k=0;k<2;k++)swivel(0,.253,-.04,()=>{
            for(let i=0;i<8;i++) {
              const t=(i+k*.5)*tau/8;
              const petal=(u,v)=>{
                const r=.073+(.385-k*.158)*v;
                const w=.097*Math.sin(Math.PI*v)*2*(u-.5);
                return [r*Math.sin(t)+w*Math.cos(t),.253+v*(.17+k*.144)+.08*v*v+.04*Math.sin(u*Math.PI)*Math.sin(v*Math.PI),
                  -.04+r*Math.cos(t)-w*Math.sin(t)];
              };
              bCloth([0xffa049,0xffdeb1,0xff9bac,0xe5346e],petal,5,9);
            }
          },(g,t,load,fire,hit,follow)=>{
            const width=1+.033*Math.sin(t*2.6+k)-.49*load+(.32-.12*k)*fire+.07*follow;
            g.scale.set(width,1+.24*load-.35*fire+.14*hit,width);
            g.rotation.y=(k?1:-1)*(.18*load-.53*fire+.19*follow);
          });
          ball(gold,0,.361,-.041,.146,.101,.144);
          for(let j=0;j<13;j++){
            const t=j*tau/13;
            ball(lemon,.112*Math.sin(t),.422,.112*Math.cos(t)-.041,.018,.047,.023);
          }
        } else if(mid)lotus(0,.26,-.04,.186);
      });
    }
    function flame(x,y,z,k,colors=[red,0xff801e,lemon]) {
      tuft(colors,[[x,y,z,.103*k],[x+.077*k,y+.18*k,z,.127*k],[x-.022*k,y+.331*k,z,.062*k],[x+.07*k,y+.509*k,z,0]]);
    }
    function salamander() {
      const fire=[0x971b19,0xde3017,0xff6926],hot=[0xde2b1b,0xff6e15,0xffca26,0xfff55d],tan=[0xdd8544,0xffe9ac];
      const leather=[0x40222b,0x9e5a29],copper=[0x854328,0xe79a4c,0xffdb7c];
      tail(()=>{
        const curve=[[0,0,0,.132],[.301,-.092,-.159,.168],[.716,-.193,-.17,.111],[.915,-.04,-.105,.067],[.91,.156,-.102,.037]];
        tuft(fire,curve,14,6);
        tuft(tan,[[0,-.091,0,.084],[.299,-.192,-.112,.111],[.688,-.252,-.107,.071],[.898,-.126,-.06,.013]],9);
        for(let i=0;i<6;i++)ball(gold,.286+.094*i,-.043-i*.019,.001-i*.008,.044-i*.003,.031,.018,-.441);
        swivel(.913,.061,-.112,()=>{
          for(let i=0;i<5;i++) {
            const x=(i-2)*.069;
            tuft(hot,[[.913,.061,-.112,.036],[.9+.52*x,.248,-.102,.069],
              [.952+.79*x,.372,-.108,.047],[.878+x,.512-.807*Math.abs(x),-.076,0]],8);
          }
          flame(.887,.144,-.043,.748,[gold,0xff7a21,red]);
        },(g,t,load,fire,hit,follow,c)=>{
          g.scale.set(1+.21*load+.36*fire,1+.081*Math.sin(8*t)-.29*load+.76*fire-.36*hit+.19*follow,1);
          g.rotation.z=.1*Math.sin(6*t)+.39*load+.15*fire+.14*fire*Math.sin((c?.p||0)*tau*4);
        });
      },.041,.365,-.39,.126);
      // A low sweeping body with splayed, hooked digits.
      tuft(fire,[[0,.27,-.514,.116],[0,.35,-.261,.237],[0,.397,.164,.231],[0,.637,.356,.222],[0,.885,.464,.174]],14,6);
      tuft(tan,[[0,.202,-.476,.052],[0,.214,-.168,.14],[0,.291,.162,.182],[0,.567,.453,.182],[0,.836,.599,.135]],12,6);
      both(a=>{
        for(const b of [-1,1]) {
          const x=a*(b>0?.358:.419),z=b>0?.461:-.21;
          tuft(fire,[[a*.153,b>0?.556:.354,z-.079,.107],[x,.337,z-.139,.106],[x*1.034,.215,z,.083],[x*1.135,.087,z+.086,.049]]);
          ball(fire,x*1.135,.067,z+.098,.095,.051,.079);
          for(let j=-1;j<=1;j++){
            const k=x*1.17+.101*j;
            tuft([red,0xb22817,0x732029],[[x*1.135,.067,z+.116,.039],[k,.046,z+.191,.032],[k+.037*j,.006,z+.236,.002]],7);
          }
          ball(gold,x*1.19,.32,z-.127,.039,.061,.027,a*-.426);
          ball(gold,x*1.227,.247,z-.067,.026);
        }
        for(let i=0;i<6;i++)ball(0xffbd22,a*(.208+.021*Math.sin(i*.69)),.446-.009*i,-.337+i*.097,.032,.024+i%2*.018,.03);
      });
      if(mid) {
        both(a=>{
          rod(leather,.042,[a*.177,.681,.08],[a*.248,.611,.456],[a*.164,.476,.536],[0,.49,.607]);
          rod(copper,.01,[a*.219,.656,.105],[a*.283,.629,.457],[a*.193,.5,.539],[0,.519,.621]);
          box(leather,a*.214,.536,-.071,.128,.194,.401,.029);
          box(gold,a*.279,.566,.021,.016,.073,.054);
        });
        box(leather,0,.478,.61,.172,.109,.038);
        box(gold,0,.478,.635,.113,.078,.028);
        box(0x54312b,0,.478,.651,.074,.049,.017);
      }
      if(adult) {
        // The flask cradle and its condenser are one continuous piece.
        const glass=[0x66aaae,0xc7ebed,0xffecd7],amber=[0xc67611,0xffbb0e,0xffec75];
        const x=.24,y=.822,z=-.251;
        ball(glass,x,y,z,.277);
        ball(amber,x,y-.018,z,.283,.27,.283);
        ring(white,x,y+.086,z,.269,.266,.011,true);
        // Keep the bubbles against the spherical glass as their latitude changes.
        for(let i=0;i<4;i++){
          const v=.093*Math.sin(i*4.1);
          joint(x,y+v,z,()=>{
            for(let j=0;j<3;j++){
              const angle=i*1.63+j*tau/3,r=.023+.006*(j%2);
              const u=.274*Math.sin(angle),w=.274*Math.cos(angle);
              ball(0xffed99,u,0,w,r);
              ball(white,u,r*.37,w+r*.78,r*.32);
            }
          },gesture((g,time,load,fire,hit,follow,c)=>{
            const boil=Math.sin(time*4+i+(c?.p||0)*tau*3);
            const h=v+boil*(.018+.069*fire)+.033*load-.047*hit;
            const radius=Math.sqrt(1-(h/.274)**2);
            g.position.y=y+h;
            g.scale.set(radius,1+.11*boil+.29*load+.38*fire-.28*hit,radius);
            g.rotation.y=.09*Math.sin(time*2+i)+.47*fire-.23*follow;
          }));
        }
        rod(glass,.081,[x,y+.19,z],[x,y+.403,z]);
        for(const h of [.351,.406])ring(copper,x,y+h,z,.096,.095,.021,true);
        rod(amber,.034,[x,y+.41,z],[x,y+.496,z],[x+.072,y+.559,z],[x+.214,y+.557,z+.042],[x+.321,y+.531,z+.106]);
        const coil=Array.from({length:63},(_,j)=>{
          const t=j*tau/20;
          return [x+.321+.141*Math.sin(t),y+.531-.007*j,z+.106*Math.cos(t)];
        });
        tuft([white,0xd5b486,0xffdb7b,white],coil.map(pt=>[...pt,.021]),9,1);
        rod(copper,.033,[x+.408,y+.091,z+.083],[x+.384,y-.127,z+.084],[x+.277,y-.154,z+.063]);
        rod(leather,.054,[-.193,.679,-.322],[.357,.634,-.21],[.496,.69,-.244]);
        for(const x1 of [.038,.349])box(gold,x1,.686,-.077,.058,.051,.034);
      }
      head(.913,.422,()=>{
        ball(fire,0,.011,-.053,.295,.214,.282);
        ball(fire,0,.009,.109,.289,.13,.243);
        swivel(0,-.062,.063,()=>{
          ball(tan,0,-.145,.108,.238,.123,.238);
          ball(0x5a1924,0,-.084,.293,.176,.083,.071);
          ball(0xf58167,0,-.122,.337,.119,.041,.031);
        },(g,t,load,fire,hit,follow)=>g.rotation.x=-.088*load+.36*fire-.14*hit+.068*follow);
        both(a=>tuft(white,[[a*.102,-.059,.35,.018],[a*.096,-.112,.352,0]],6,1));
        swivel(0,.09,-.103,()=>{
          for(let i=-3;i<=3;i++) {
            const x=i*.091,y=.179-.021*i*i;
            tuft([0xfd951d,0xff5818,0xdf281b],[[x*.37,.09,-.103,.056],[x*.83,y+.097,-.19,.093],
              [x*1.194,y+.14,-.314,.071],[x*1.67,y+.115,-.493,0]]);
            tuft(hot,[[x*.58,.08,-.043,.026],[x*.985,y+.102,-.113,.049],
              [x*1.363,y+.155,-.218,.031],[x*1.503,y+.152,-.384,0]]);
          }
        },(g,t,load,fire,hit,follow)=>{
          g.scale.set(1-.14*load+.29*fire,1+.21*load+.27*fire,1+.35*fire-.13*hit);
          g.rotation.x=.04*Math.sin(7*t)+.14*load-.25*fire+.14*follow;
        });
        bEyes(.164,.078,.229,.082,gold,.458,.218);
        both(a=>{
          tuft(red,[[.115*a,.105,.233,.032],[.25*a,.158,.12,.052],[.361*a,.186,-.107,0]]);
          ball(0x6f2f1a,a*.049,.056,.333,.014,.009,.009);
          if(mid) {
            const rim=(u,d)=>[a*(.161+.132*Math.cos(tau*u)),.081+.097*Math.sin(tau*u)+.027*Math.cos(tau*u),.244-.063*Math.cos(tau*u)+d];
            bSeam(0x183a52,.03,t=>rim(t,0),23);
            bSeam(0x83e3e9,.011,t=>rim(t,.029),23);
            rod(ink,.039,[a*.307,.108,.167],[a*.334,.109,-.018],[a*.248,.106,-.235]);
            box(copper,a*.349,.105,.022,.036,.114,.099);
            rod(white,.009,rim(.214,.033),rim(.306,.034),rim(.377,.032));
          }
        });
        if(mid)rod(0x79cacf,.024,[-.042,.099,.33],[0,.116,.341],[.042,.099,.33]);
      });
    }
    function crab() {
      const shell=[0x772226,0xde361e,0xff7040],steel=[0x393447,0x887f8c,0xe1dce4], black=0x252034;
      const hinge=(x,y,z,r)=>{
        rod(black,r,[x,y,z-r*.38],[x,y,z+r*.38]);
        rod(steel,.78*r,[x,y,z+r*.33],[x,y,z+r*.51]);
        rod(0x8e8081,r*.42,[x,y,z+r*.47],[x,y,z+r*.57]);
        box(ink,x,y,z+r*.596,r*.492,r*.122,r*.061,.71);
      };
      ball(shell,0,.506,-.051,.558,.307,.417);
      ball(steel,0,.386,-.021,.514,.16,.417);
      bPlate(shell,[[-.537,.489],[-.443,.655],[-.216,.751],[.216,.751],[.443,.655],[.537,.489],[.381,.335],[-.381,.335]],.145,.424,.157);
      bPlate(steel,[[-.442,.521],[.442,.521],[.333,.293],[.157,.304],[.088,.208],[-.088,.208],[-.157,.304],[-.333,.293]],.327,.19);
      box(black,0,.361,.43,.348,.072,.037);
      box(0x695f67,0,.351,.446,.299,.041,.021);
      if(mid) {
        bPlate([black,0x473141,black],[[-.346,.472],[-.253,.684],[.346,.684],[.252,.472]],.384,.091);
        for(let i=-2;i<=2;i++)box(0xffc516,.113*i,.573,.437,.063,.177,.017,-.443);
      }
      both(a=>{
        hinge(.365*a,.479,.417,.066);
        // Three independently faceted sections on each walking leg.
        for(let j=0;j<3;j++) {
          const x=.985-.053*j,jz=.416*(j-1);
          const p=[.363*a,.419,.209*(j-1)],k=[x*a*.799,.401,jz*.719], ankle=[a*x,.232,jz];
          rod(black,.068,p,k);hinge(...k,.078);
          tuft(shell,[[...p,.077],[a*.581,.408,jz*.631,.115],[...k,.071]],7,3);
          tuft(shell,[[...k,.083],[a*x*.911,.382,.914*jz,.103],[...ankle,.067]],6,3);
          tuft([0x63212c,black],[[...ankle,.064],[a*x*1.027,.137,jz,.044],[a*x*1.074,.003,jz+.031,.003]],7,4);
          if(adult)rod(0xff964d,.009,[a*x*.799,.457,jz*.733],[a*x*.91,.442,jz*.928],[a*x,.264,jz+.047]);
        }
        rod(black,.046,[a*.131,.691,.103],[a*.158,.918,.137]);
        rod(shell,.032,[a*.131,.703,.131],[a*.166,.925,.157]);
        ball(steel,.138*a,.743,.11,.069,.04,.069);
        ball(shell,.185*a,.919,.126,.115,.097,.093,.69*a);
      });
      bEyes(.183,.92,.197,.096,0xf7ad17,.192,.525);
      both(a=>joint(a*.363,.546,.032,()=>{
        rod(steel,.092,[0,0,0],[a*.358,.09,.112],[a*.479,.333,.113]);
        rod(0xe25830,.051,[0,0,.019],[a*.353,.086,.115]);
        hinge(0,0,.05,.147);
        hinge(a*.336,.079,.165,.116);
        if(stage===1&&a===-1){
          // A short fixed wrench grows into the adjustable jaw at stage three.
          rod(black,.086,[-.355,.092,.118],[-.466,.474,.121]);
          rod(steel,.058,[-.355,.092,.176],[-.466,.474,.179]);
          bPlate(steel,[[-.567,.366],[-.733,.573],[-.703,.745],[-.602,.77],
            [-.562,.568],[-.398,.532],[-.342,.746],[-.212,.664],[-.219,.504],[-.368,.341]],.134,.168);
          hinge(-.475,.422,.227,.071);
          box(gold,-.397,.242,.232,.106,.053,.032,.28);
        }else if(!adult||a===1) {
          bPlate(shell,[[a*.27,.179],[a*.273,.407],[a*.396,.535],[a*.552,.529],[a*.702,.368],[a*.683,.203],[a*.453,.123]],.081,.285,.256);
          hinge(a*.49,.289,.212,.071);
          both(k=>swivel(a*.453+k*.11,.296,.069,()=>{
            tuft(shell,[[a*.453+k*.11,.296,.069,.113],[a*.456+k*.156,.489,.054,.079],[a*.454+k*.108,.603,.06,0]],7);
            if(adult)for(let i=0;i<3;i++)box(steel,a*.456+k*.096,.443+i*.044,.076,.048,.021,.071);
            else tuft([red,0xf68136],[[a*.453+k*.122,.439,.073,.078],[a*.448+k*.149,.644,.097,.088],[a*.455+k*.048,.739,.105,0]],7);
          },(g,t,load,fire,hit,follow,c)=>{
            g.rotation.z=k*(-.24*load+.15*fire*(1+Math.sin((c?.p||0)*tau*5))+.11*hit);
          }));
          if(adult) {
            rod(black,.036,[.45,.493,.091],[.433,.337,.24],[.703,.202,.356],[.786,.344,.358],[.58,.576,.246],[.626,.754,.19]);
            box(black,.652,.822,.178,.216,.186,.163,-.312);
            box(steel,.677,.904,.178,.193,.032,.17,-.312);
            for(let j=0;j<3;j++)box(0x65586b,.637-.012*j,.798-.026*j,.267,.112,.009,.007,-.312);
            both(k=>rod([steel[1],white],.018,[.67+k*.051,.88-k*.011,.186],[.725+k*.051,1.037-k*.011,.186]));
          }
        } else {
          // Adjustable spanner, open jaw with serrated insert and worm drive.
          bPlate(steel,[[-.456,.063],[-.682,.105],[-.733,.191],[-.597,.473],[-.793,.548],[-.779,.678],
            [-.664,.867],[-.409,.976],[-.144,.942],[-.043,.867],[-.409,.707],[-.312,.539],
            [-.254,.36],[-.459,.341]],.132,.168);
          swivel(-.312,.539,.132,()=>{
            bPlate(steel,[[-.431,.448],[-.312,.539],[-.027,.73],[-.081,.486],[-.254,.36],[-.4,.363]],.132,.168);
            for(let i=0;i<5;i++)box(0x645768,-.288+.046*i,.566+i*.032,.15,.024,.033,.143,.661);
          },(g,t,load,fire,hit,follow,c)=>{
            const travel=-.064*load+.056*fire*(1+Math.sin((c?.p||0)*tau*5))+.017*hit;
            g.position.set(-.312-.47*travel,.539+.85*travel,.132);
          });
          bPlate([0x641c22,0xe84528,0xff7644],[[-.423,.072],[-.649,.112],[-.538,.392],[-.403,.352]],.218,.059);
          box(black,-.453,.526,.231,.218,.144,.022,-.682);
          for(let i=-2;i<=2;i++)box(steel,-.457+i*.029,.522-i*.024,.25,.026,.112,.046,-.558);
          for(let i=0;i<5;i++) {
            box(0x4e414b,-.359+.058*i,.711+i*.025,.151,.027,.037,.147,.398);
          }
          hinge(-.621,.183,.233,.074);
          rod(black,.019,[-.693,.561,.224],[-.538,.641,.224]);
          rod(gold,.027,[-.71,.659,.224],[-.624,.774,.224]);
          rod(white,.012,[-.645,.848,.211],[-.421,.948,.211],[-.128,.905,.209]);
        }
      },gesture((g,t,load,fire,hit,follow,c)=>{
        const strike=Math.sin(tau*4*Math.max(0,((c?.p||0)-.35)/.65));
        g.rotation.set(-.38*load+fire*(.75+.39*a*strike)+.52*hit-.22*follow,-a*.12*fire,
          a*(.093*Math.sin(t*3.2)+.37*load-.25*fire+.15*hit+.22*follow));
      })));
    }
    // Facial marks follow the turned cheek instead of floating on a front plane.
    function cEyes(x,y,z,r,iris,yaw=.62,angle=.23) {
      const cs=Math.cos(yaw),sn=Math.sin(yaw);
      joint(0,y,0,()=>both(a=>{
        const point=(u,h,d)=>[a*(x+cs*u+sn*d),h,z+cs*d-sn*u];
        const lens=(c,u,h,d,w,b,t)=>ball(c,...point(u*r,h*r,d*r),w*r,b*r,t*r,a*angle,0,a*yaw);
        lens(ink,0,.03,0,1.15,.69,.27);
        lens(white,-.03,-.066,.07,.96,.52,.237);
        lens([iris,0x6d3029],-.1,-.061,.252,.46,.54,.128);
        lens(0x160f27,-.13,-.02,.341,.242,.422,.093);
        lens(white,-.24,.183,.437,.13,.13,.063);
        lens(white,.13,-.283,.385,.067,.067,.047);
        tuft(ink,[[...point(-1.26*r,-.125*r,.07*r),0],[...point(-.24*r,.42*r,.296*r),.135*r],
          [...point(.68*r,.6*r,.188*r),.16*r],[...point(1.61*r,.95*r,-.074*r),0]],6,2);
      }),(g,t)=>g.scale.y=1-.94*Math.pow(Math.max(0,Math.cos(t*1.9+id)),170));
    }
    function cLock(c,x,y,z,u,h,d,w,bend=.045,thickness=.6) {
      const p=(t,off,k)=>[x+t*(u-x),y+t*(h-y)+off,z+t*(d-z),w*k,w*k*thickness];
      tuft(c,[p(0,0,.45),p(.43,bend,1),p(.76,bend*.46,.67),p(1,0,0)],8,3);
    }
    function cHooves(coat,boot,kirin=false) {
      // The stifle faces forward, the hock bends back. Each leg has a separate
      // weight-bearing hoof. A raised foreleg gives the qilin its prancing pose.
      both(a=>both(b=>{
        const fore=b===1, raised=kirin&&fore&&a<0;
        const x=.166*a,X=x*1.34,z=b*.392+a*(fore?.088:.07);
        const toe=z+(fore?.072:-.108),lift=raised?.26:0,base=raised?toe+.147:toe;
        ball(coat,x,.745,z,.135,fore?.229:.256,fore?.154:.194);
        swivel(x,.745,z,()=>{
          tuft(coat,[[x,.751,z,.127],[x*1.11,.565,z+(fore?.014:.108),.094],
            [X,raised?.53:.357,raised?toe+.28:toe-(fore?.04:.083),.058],
            [X,.188+lift,base-.043,.04],[X,.158+lift,base-.033,.053]],10,3);
          tuft([ivory,white],[[X,.227+lift,base-.04,.044],[X,.136+lift,base-.042,.066],
            [X,.078+lift,base+.01,.058]],9,3);
          both(t=>tuft([0x25172b,boot],[[X+.038*t,lift+.016,base+.044,.041,.09],
            [X+.032*t,.062+lift,base+.039,.042,.084],[X+.027*t,.114+lift,base,.028,.049]],8,2));
          cLock(ivory,X,.197+lift,base-.068,X+.055*a,.116+lift,base-.166,.044,-.04);
          if(kirin&&mid)for(let i=0;i<(adult?2:1);i++){
            const h=lift+.216+i*.071;
            joint(X,h,base-.048,()=>{
              ring([brass,gold,ivory,gold,brass],0,0,0,.086,.082,.022,true);
              for(let j=0;j<3;j++){
                const angle=j*tau/3;
                ball([red,lemon,aqua][j],.086*Math.sin(angle),0,.082*Math.cos(angle),.025);
              }
            },gesture((g,t,load,fire,hit,follow,c)=>{
              g.rotation.y=a*(i?1:-1)*(.11*Math.sin(t*2)+tau*((c?.p||0)**2+(c?.r||0)));
              g.position.y=h+(i?1:-1)*(.021*load+.051*fire-.016*hit);
            }));
          }
        },(g,t,load,fire,hit,follow)=>{
          const swing=raised?.12*Math.sin(t*2.4)-.59*load-.86*fire+.94*hit+.24*follow
            :fore&&a>0?-.27*load-.49*fire+.48*hit-.12*follow:.065*load;
          g.rotation.x=swing;
          g.rotation.z=a*(.084*fire+.043*follow);
        });
      }));
      ball(coat,0,.78,-.069,.28,.265,.672);
      ball([ivory,0xffcf84],0,.692,-.026,.246,.213,.546);
      tuft(coat,[[0,.671,.33,.189],[0,.842,.347,.263],[0,1.074,.404,.197],
        [0,1.326,.451,.145],[0,1.43,.473,.144]],14,4);
    }
    function cMuzzle(coat,chin,nose,iris) {
      ball(coat,0,0,0,.224,.207,.256,0,.1);
      tuft(coat,[[0,-.005,.084,.177],[0,-.026,.219,.139],[0,.02,.381,.083]],14,4);
      ball(chin,0,-.076,.203,.154,.105,.217,0,-.342);
      ball(nose,0,.038,.393,.078,.043,.046);
      both(a=>{
        rod(ink,.007,[a*.057,.001,.398],[a*.1,-.029,.323],[a*.129,-.045,.251]);
        cLock(coat,a*.137,.069,-.059,a*.455,.108,-.203,.093,-.035);
        cLock(chin,a*.18,.073,.002,a*.414,.086,-.133,.056,-.014);
        cLock(chin,a*.115,-.063,.164,a*.264,-.052,-.112,.052,-.041);
      });
      cEyes(.155,.036,.175,.069,iris,.835,.227);
    }
    function cRuff(hues,y,z,k=1) {
      both(a=>{
        for(let j=0;j<3;j++){
          const offset=.126*j;
          cLock(hues[j%hues.length],a*.085,y+.115-offset,z+.019*j,
            a*(.364-.037*j)*k,y-.053-offset,z+.05+.064*j,.098,.018);
          cLock(hues[(j+1)%hues.length],a*.157,y+.084-offset,z-.094,
            a*.35*k,y-.122-offset,z-.225,.09,-.047);
        }
        cLock(hues[0],a*.072,y+.034,z+.137,a*.156*k,y-.346,z+.21,.11,.081);
      });
      cLock(hues.at(-1),0,y+.148,z+.144,0,y-.411,z+.242,.133,.056);
    }
    // Layered primaries, coverts and talons for the owl and woodpecker.
    function cBird(owl,coat,trim) {
      const vanilla=[0xffd190,ivory,white],feetColor=owl?gold:0x644440;
      ball(coat,0,.678,0,.315,.471,.318,0,.215);
      ball(vanilla,0,.706,.082,.277,.442,.313,0,.224);
      both(a=>{
        const x=.145*a,y=.104,z=.016+a*.075;
        ball(coat,x,.332,z-.065,.122,.191,.136,-a*.15);
        tuft(feetColor,[[x,.29,z,.062],[x*1.2,.166,z-.03,.044],[x*1.43,.094,z+.05,.048]],9,3);
        for(let i=-1;i<=1;i++){
          const u=x*1.44+i*.09,d=z+.186-.034*Math.abs(i);
          tuft(feetColor,[[x*1.36,y,z+.031,.039],[u,y-.006,d,.025],[u+.011*i,.085,d+.031,.021]],8,2);
          tuft(ink,[[u,y-.01,d,.025],[u+.019*i,.062,d+.051,.015],[u+.018*i,.024,d+.061,0]],7,2);
        }
        if(owl||mid)for(let i=0;i<4;i++){
          cLock([coat,trim],a*(.044+i*.038),.524,.19,a*(.051+i*.095),.203+i*.068,.077,.106,-.049);
        }
      });
      tail(()=>{
        for(let i=-3;i<=3;i++){
          const r=Math.abs(i)/3;
          cLock([coat,coat,trim],0,0,0,i*.196,-.267+.117*r,-.876+.299*r,.132,.013,.38);
        }
      },0,.412,-.165,.099);
      pairWings(.212,.762,0,a=>{
        const bend=owl?.65:a===1?.27:.485;
        const n=adult?8:mid?6:5;
        for(let i=n-1;i>=0;i--){
          const s=i/(n-1),u=(adult?1.01:mid?.917:.757)*(1+.123*Math.sin(s*4.1)-.372*s);
          const h=bend-s*(bend+.489),z=-.236-.132*s;
          const dark=owl?0x221c52:0x173540,shine=owl?0x665fac:0x397451;
          const pal=owl?[dark,coat,coat,shine,gold,gold,lemon]:[dark,coat,shine,dark];
          tuft(pal,[[a*.025,0,.012,.119,.048],[a*u*.465,h*.396+.048,-.08,.144,.053],
            [a*u*.822,h*.747+.017,z*.84,.097,.052],[a*u*.973,h*.972,z,.042,.024],
            [a*u,h+.083*(1-s),z-.042,0]],9,3);
          if(adult)rod(dark,.004,[a*u*.54,h*.47+.016,-.048],[a*u*.814,h*.736,z*.84+.055],[a*u*.949,h*.931,z+.039]);
        }
        for(let j=0;j<2;j++)for(let i=0;i<6;i++){
          const s=i/5,h=.583-j*.24;
          const c=j===0&&!owl?[coat,0x77a13a,ivory]:[owl?0x231d4c:0x16482f,owl?0x6555ad:0x69ac3c];
          cLock(c,0,0,.062+j*.051,a*(h+.165-.27*s),bend*(h+.108)-s*(h+.093),.025+j*.048,.108,-.042,.48);
        }
      },owl?.176:.244);
    }
    function deer() {
      const coat=[0x914021,0xcd6223,0xf6974d], dark=[0x72321a,0xa85428], fur=[0xe36819,gold,ivory];
      cHooves(coat,0x633621);
      both(a=>{
        for(let i=0;i<12;i++){
          const z=-.497+i*.074;
          for(let j=0;j<2;j++){
            const y=.776+.124*j+.057*Math.cos(i*.61+j*.8);
            const x=.28*Math.sqrt(Math.max(.01,1-((z+.069)/.672)**2-((y-.78)/.265)**2));
            const hip=.135*Math.sqrt(Math.max(0,1-((z+.392-.07*a)/.194)**2-((y-.745)/.256)**2))+.166;
            const size=.019+.006*Math.sin(i*2.5+j);
            if(x>.085&&(!j||mid))ball(white,a*Math.max(x,hip),y,z,size*.62,size*.98,size*1.24);
          }
        }
      });
      tail(()=>{
        cLock(coat,0,.022,-.026,.043,-.102,-.441,.119,.035);
        cLock(white,0,-.021,-.061,.031,-.194,-.387,.114,.018);
      },0,.904,-.539);
      if(mid)cRuff([fur,[0xb53f14,0xe48528,lemon],[0xf49324,0xffd569,white]],1.115,.481,adult?1:.78);
      else ball(ivory,0,.997,.497,.162,.25,.14);
      head(1.448,.474,()=>{
        cMuzzle(coat,white,ink,0xae4f17);
        // Split, pleated ginkgo fans with embossed veins.
        function fan(x,y,z,angle,r) {
          const p=(theta,t,d)=>[x+r*Math.sin(angle+theta)*t,y+r*Math.cos(angle+theta)*t,z+d];
          rod(dark,.012,p(0,-.2,0),p(0,.3,0));
          ball(0xe89a16,x,y,z,.017);
          swivel(x,y,z,()=>{
            for(let j=-2;j<=2;j++){
              const t=j*.35,l=j===0?.78:1-.039*Math.abs(j);
              tuft([0xe57313,0xffb416,0xffde26,0xffed64],[[...p(t,0,0),.008],
                [...p(t,l*.73,.009),.17*r,.016],[...p(t,l*.949,.014),.194*r,.013],
                [...p(t,l,.011),.159*r,.008]],7,2);
              if(adult)rod(0xfff18b,.0035,p(t,.22,.016),p(t,l*.86,.031));
            }
          },(g,t,load,fire,hit,follow,c)=>{
            const wind=Math.sin((c?.p||0)*tau*1.4-3*Math.abs(x));
            g.scale.setScalar(1-.42*load+.31*fire+.23*hit+.11*wind*fire);
            g.rotation.set(.14*Math.sin(t*3+angle)-.48*load+.38*fire,
              .67*load-.37*fire,Math.sign(x)*(.17*wind*fire-.26*follow));
          });
        }
        both(a=>{
          const twig=(...pts)=>tuft(dark,pts.map(([x,y,z,r])=>[a*x,y,z,r]),9,4);
          if(!mid){
            twig([.117,.115,-.013,.042],[.225,.258,-.081,.026],[.25,.336,-.114,0]);
            return;
          }
          twig([.117,.115,-.013,.048],[.279,.226,-.1,.047],[.524,.284,-.112,.037],
            [.671,.372,-.081,.031],[.838,.381,.018,0]);
          twig([.204,.189,-.088,.031],[.167,.307,-.081,.025],[.219,.422,-.079,.006]);
          twig([.342,.249,-.121,.037],[.411,.402,-.139,.036],[.37,.505,-.088,.024],[.417,.59,-.025,0]);
          twig([.41,.429,-.112,.023],[.494,.486,-.066,.017],[.516,.554,.017,0]);
          twig([.566,.298,-.083,.034],[.674,.226,.041,.028],[.813,.237,.082,.015],[.86,.184,.13,0]);
          twig([.666,.369,-.08,.033],[.607,.473,-.111,.022],[.64,.59,-.075,0]);
          fan(.635*a,.562,-.077,a*.22,.156);
          fan(.825*a,.371,.019,a*.88,.164);
          if(adult){
            fan(.39*a,.551,-.05,-.4*a,.152);
            fan(.208*a,.399,-.081,-.558*a,.128);
            fan(.85*a,.202,.129,a*2.09,.167);
            fan(.754*a,.236,.085,a*2.84,.114);
          }
        });
        if(mid)cLock(white,0,.173,.128,0,.059,.234,.035);
      });
    }
    function snake() {
      // A continuous figure-eight with the two crossings separated in depth.
      // A rotating oval section turns the gilded edge over at each bend.
      const jade=[0x064c36,0x078456,0x48ac45], rim=[0xb9771e,lemon,0xfffcab];
      const p=t=>new V(1.004*Math.sin(t),.436+.282*Math.sin(2*t),.246*Math.cos(t));
      const n=20,m=132,back=color(jade),front=color([ivory,0xfff8cc]),edge=color(rim);
      swivel(0,.43,-.23,()=>{
        let prev;
        for(let i=0;i<=m;i++){
          const t=tau*i/m,center=p(t),dir=p(t+.01).sub(p(t-.01)).normalize();
          const u=new V().crossVectors(new V(0,0,1),dir).normalize();
          const v=new V().crossVectors(dir,u);
          if(adult&&i%6===0&&i<m){
            const a=.97*Math.cos(t-.5);
            const spot=center.clone().addScaledVector(u,.148*Math.cos(a)).addScaledVector(v,.098*Math.sin(a));
            ball(i%12?0x65dd8b:lemon,spot.x,spot.y,spot.z,i%12?.012:.018);
          }
          const start=buf.p.length/3;
          for(let j=0;j<n;j++) {
            const theta=tau*j/n+.97*Math.cos(t-.5);
            const vert=center.clone().addScaledVector(u,.148*Math.cos(theta)).addScaledVector(v,.098*Math.sin(theta));
            const j2=j<n/2?j:n-j, border=j2>=3&&j2<=5;
            const pal=mid&&border?edge:j2<6?back:front;
            vertex(vert,pal,mid&&border?.72:.28+.5*Math.cos(theta)+.23*Math.sin(t*4),1-(j2>=6&&i%4===0?.24:0));
          }
          if(i)stitch(prev,start,n);
          prev=start;
        }
      },(g,t,load,fire,hit,follow,c)=>{
        const phase=(c?.p||0)*tau;
        g.scale.set(1-.22*load+.069*fire,1+.18*load-.17*hit+.072*follow,1);
        g.rotation.set(.052*Math.sin(t*2.44)-.23*load+.21*fire,
          .37*fire*Math.sin(phase),.11*fire*Math.sin(phase*2));
      });
      joint(0,.43,-.23,()=>{
        tuft(jade,[[0,0,0,.134],[.327,.313,.019,.123],[.355,.542,.084,.122],
          [.218,.739,.151,.129],[-.031,.872,.256,.11],[-.182,.858,.364,.12]],13,6);
        tuft([ivory,white],[[.261,.261,.066,.06],[.306,.461,.157,.071],
          [.198,.658,.206,.074],[-.022,.782,.302,.085],[-.156,.771,.373,.08]],9,4);
        if(mid)rod(gold,.013,[.271,.328,.117],[.25,.485,.145],[.112,.667,.186],[-.17,.757,.287]);
        joint(-.196,.89,.385,()=>{
          ball(jade,0,0,0,.213,.158,.262);
          tuft(jade,[[0,-.017,.069,.154],[0,-.028,.201,.118],[0,-.069,.357,.071]],14,3);
          ball(ivory,0,-.102,.161,.175,.081,.232,0,.1);
          both(a=>{
            cLock(0x83c849,.064*a,.063,.143,.247*a,.136,-.253,.072,.025);
            rod(ink,.007,[a*.044,-.112,.375],[a*.134,-.079,.253],[a*.169,-.052,.183]);
            if(mid)tuft([brass,gold,lemon],[[a*.072,.057,.136,.029],[a*.117,.193,.012,.035],
              [a*.193,.24,-.145,.025],[a*.245,.308,-.27,0]]);
            if(adult){
              tuft([jade,teal,gold],[[a*.1,.114,-.11,.041,.023],[a*.338,.21,-.319,.079,.026],
                [a*.603,.151,-.431,.051,.036],[a*.813,.228,-.495,.059,.017],[a*.908,.223,-.623,.029],[a*.873,.117,-.684,0]],9,5);
              cLock(gold,a*.019,.12,.093,a*.16,.32,-.277,.025);
            }
          });
          cEyes(.148,.007,.178,.061,gold,.792,.37);
          swivel(0,-.121,.355,()=>{
            rod(0xa34929,.009,[0,-.121,.355],[-.031,-.166,.469],[.04,-.209,.612]);
            both(a=>tuft(0xbc6528,[[.04,-.209,.611,.009],[a*.059+.024,-.225,.722,0]]));
          },(g,t,load,fire,hit,follow,c)=>{
            g.scale.z=.72+.28*Math.cos(t*6)-.19*load+.42*fire;
            g.rotation.y=.083*Math.sin(t*11)+.22*fire*Math.sin((c?.p||0)*tau*4);
          });
        },gesture((g,t,load,fire,hit,follow)=>{
          g.rotation.set(.09*Math.sin(t*2.34)-.34*load+.15*fire-.28*hit,
            -.19+.142*Math.sin(t*1.91)+.24*fire,.18*follow);
        }));
      },gesture((g,t,load,fire,hit,follow,c)=>{
        const phase=tau*(c?.p||0);
        g.rotation.set(-.25*load+.49*fire-.33*hit,-.3*load+.33*fire*Math.cos(phase),
          .097*Math.cos(t*2.44)+.31*fire*Math.sin(phase)-.18*follow);
      }));
    }
    function unicorn() {
      const blue=[0x0d2152,0x174ebc,0x259dff,0x7fedff], fire=[0xa31c1c,red,0xff821a,gold],yellow=[brass,gold,lemon];
      const coat=[0xb5561a,0xfbab27,0xffda62], horn=[0x271828,0x835039,0xd7a259];
      cHooves(coat,night,true);
      cRuff([yellow,blue,[ivory,white]],1.081,.483);
      both(a=>{
        // Shingled gilt scales follow the taper of the flanks.
        if(mid)for(let j=0;j<4;j++)for(let i=0;i<6;i++){
          const z=-.325+.099*i+(j%2)*.043,y=.716+.072*j;
          const x=.281*Math.sqrt(1-((y-.78)/.265)**2-((z+.069)/.672)**2);
          const w=.075-.006*j;
          ball([0x97430b,0xf9a627,0xffec84],x*a,y,z,.023,w*.84,w,0,-.387);
        }
        for(let i=0;i<(adult?5:3);i++) {
          const y=1.527-i*.125,z=.291-.016*i;
          tuft(blue,[[a*.083,y,z,.122],[a*.248,y+.063,z-.179,.142],[a*.269,y-.053,z-.313,.109],
            [a*.345,y+.016,z-.484,.066],[a*.386,y-.047,z-.662,0]],9,3);
          cLock([blue,white],a*.11,y-.01,z+.076,a*.372,y-.136,z-.301,.061,.073);
        }
      });
      tail(()=>{
        // Interlaced red, gold and blue streamers, with separate return curls.
        const hues=[blue,[0x142665,0x184ce8,aqua],yellow,fire];
        for(let i=0;i<(adult?4:mid?3:2);i++){
          const h=(i-1)*.168,dx=i*.153-.217;
          swivel(0,0,0,()=>{
            tuft(hues[i],[[0,0,0,.093],[-.1,h*.5+.084,-.146,.128],[-.199,h+.186,-.328,.121],
              [dx-.318,h+.119,-.539,.089],[dx-.49,h+.207,-.683,.068],[dx-.612,h+.209,-.784,0]],9,4);
            if(mid)tuft(hues[i],[[-.053,h*.5+.073,-.121,.061],[-.228,h+.121,-.312,.077],
              [dx-.174,h+.005,-.497,.051],[dx-.539,h+.028,-.675,0]],7,3);
          },(g,t,load,fire,hit,follow,c)=>{
            const phase=tau*(c?.p||0)+i*tau/3;
            g.rotation.set(.057*Math.sin(3*t+i)+.19*load+.35*fire*Math.cos(phase)-.18*hit,
              .35*fire*Math.sin(phase)-.21*follow,.13*(i-1)*load);
          });
        }
      },0,.867,-.611,.137);
      head(1.453,.473,()=>{
        cMuzzle(coat,ivory,0x603328,0x0078d7);
        for(let i=-1;i<=1;i++)cLock(blue,i*.06,.11,.16,i*.182,.387-.105*Math.abs(i),-.442,.092,.086);
        both(a=>{
          cLock([gold,lemon],a*.065,.069,.205,a*.312,.166,-.086,.044,.054);
          if(!mid)return;
          // Branching horns and a pair of long curling dragon barbels.
          tuft(horn,[[a*.097,.13,.041,.064],[a*.205,.296,-.13,.048],[a*.322,.318,-.27,.038],
            [a*.354,.473,-.345,.032],[a*.461,.52,-.44,0]],10,4);
          tuft(horn,[[a*.225,.314,-.144,.028],[a*.216,.428,-.148,.022],[a*.291,.573,-.235,0]],8,4);
          if(adult){
            tuft(horn,[[a*.336,.344,-.3,.034],[a*.482,.376,-.365,.021],[a*.544,.461,-.398,0]],7,4);
            tuft(yellow,[[a*.102,-.018,.355,.019],[a*.274,.014,.398,.013],[a*.381,-.006,.364,.011],
              [a*.486,.076,.246,.011],[a*.604,.043,.189,0]],7,4);
          }
        });
        if(mid)tuft([0x6d140c,red,gold],[[0,.055,.257,.012],[0,.122,.215,.036],[0,.175,.17,0]],6,4);
      });
    }
    function judge() {
      const fur=[0x231d30,0x473745,0x675364],moon=[0xb78172,ivory,white],wine=[0x450d24,0x8b1b2d,0xbf3530],metal=[brass,gold,lemon];
      ball(fur,0,.651,0,.346,.354,.615);
      ball(moon,0,.714,.333,.254,.34,.223);
      both(a=>both(b=>{
        const x=a*.235,z=.36*b+.046*a;
        tuft(fur,[[a*.151,.71,z,.187],[x,.533,z+.053,.148],[x*1.24,.277,z-.048,.094],
          [x*1.32,.124,z,.085]],12,4);
        ball(fur,x*1.32,.095,z+.079,.123,.086,.172);
        for(let i=-1;i<=1;i++){
          const u=x*1.32+i*.078;
          ball(moon,u,.066,z+.164,.057,.062,.097);
          cLock(ink,u,.066,z+.213,u,.026,z+.288,.017,.016);
        }
        cLock(moon,x*1.23,.243,z-.007,x*1.82,.534,z-.165,.077,-.034);
      }));
      tail(()=>{
        tuft(fur,[[0,0,0,.069],[-.231,.168,-.216,.093],[-.412,.333,-.266,.084],[-.577,.406,-.128,.097]]);
        for(let i=-1;i<=1;i++){
          const k=i*.128;
          tuft(moon,[[-.38,.329,-.193,.083],[-.586,.277+k,-.146,.133],[-.742,.381+k,-.11,.11],
            [-.684,.543+k,-.145,.082],[-.535,.51+k,-.191,0]]);
        }
      },0,.641,-.444,.167);
      if(mid){
        // Overlapping velvet panels and gold piping run off the shoulders.
        for(let i=-4;i<=4;i++){
          const q=i*.25,h=Math.abs(q);
          tuft(wine,[[q*.279,.987,.225,.1],[q*.439,.787,-.067,.128,.095],
            [q*.54,.583,-.397,.145,.091],[q*.692,.428-h*.145,-.857,.169,.061],
            [q*.66,.267-h*.152,-1,.146,.04]],8,3);
        }
        both(a=>{
          rod(metal,.021,[a*.133,.912,.469],[a*.37,.782,.123],[a*.498,.654,-.291],
            [a*.617,.416,-.659],[a*.741,.201,-.942]);
          rod(gold,.011,[a*.491,.659,-.287],[a*.516,.547,-.452],[a*.419,.604,-.406]);
          rod(metal,.037,[a*.387,.894,.15],[a*.279,.857,.46],[0,.782,.614]);
        });
        ring(gold,0,.798,.593,.09,.096,.022);
        ball(wine,0,.798,.607,.076,.078,.035);
        star(lemon,0,.798,.646,.065);
        for(let i=-1;i<=1;i++)cLock(metal,i*.012,.72,.606,i*.076,.472,.593,.037);
      }
      head(1.191,.301,()=>{
        for(let i=0;i<13;i++){
          const t=i*tau/13,dx=Math.cos(t),dy=Math.sin(t);
          for(let j=0;j<2;j++){
            const h=j===0?.62:.531;
            tuft(j===0&&i%3===0?moon:fur,[[.18*dx,.183*dy,.089-.168*j,.142],
              [.324*dx,.327*dy,-.018-.123*j,.148],[.426*dx-.12*dy,.418*dy+.121*dx,-.194-.124*j,.102],
              [h*dx-.026*dy,h*.736*dy+.021*dx,-.374-.151*j,0]],8,3);
          }
        }
        ball(fur,0,0,.065,.318,.289,.288);
        ball(moon,0,-.116,.329,.156,.104,.161);
        ball(ink,0,-.062,.467,.074,.05,.057);
        both(a=>{
          rod(ink,.009,[0,-.146,.486],[a*.071,-.133,.467],[a*.138,-.128,.388]);
          cLock(moon,a*.028,.041,.363,a*.392,.206,.092,.062,.023);
          for(let j=0;j<3;j++){
            tuft(moon,[[a*.121,-.074-j*.044,.266,.058],[a*.278,-.063-j*.091,.295,.069],
              [a*.386,-.01-j*.107,.264,.033],[a*.388,.055-j*.119,.244,0]],8,3);
          }
        });
        cEyes(.184,.018,.302,.091,gold,.556,.356);
        cLock(moon,0,-.112,.388,0,-.411,.239,.149,.031);
        // Single curved horn of the xiezhi.
        tuft(metal,[[0,.172,.211,.078],[0,.318,.246,.098],[0,.488,.184,.072],
          [0,.589,.019,.042],[0,.598,-.216,0]],11,5);
        if(adult){
          const tilt=(t,load,fire,hit,follow,c)=>.032*Math.cos(t*3)-.35*load+
            .28*fire*Math.sin((c?.p||0)*tau*1.5)+.41*hit-.12*follow;
          ball(wine,0,-.216,.355,.087,.087,.049);
          ring(gold,0,-.216,.39,.077,.077,.013);
          star(lemon,0,-.216,.412,.059);
          swivel(0,-.216,.348,()=>{
            rod(metal,.032,[-.849,-.214,.319],[0,-.216,.348],[.849,-.214,.319]);
            both(a=>{
              const x=a*.785;
              ring(gold,x,-.202,.322,.047,.048,.013);
              ball(metal,x+.064*a,-.212,.324,.041);
              joint(x,-.257,.324,()=>{
                for(let i=0;i<3;i++){
                  const t=tau*(i+.25)/3;
                  rod(metal,.008,[0,0,0],[.158*Math.sin(t),-.319,.158*Math.cos(t)]);
                }
                ball(metal,0,-.341,0,.174,.052,.174);
                ring(lemon,0,-.325,0,.174,.174,.013,true);
                ring(gold,0,-.376,0,.107,.107,.008,true);
                ball(metal,0,-.406,0,.028,.041,.028);
              },gesture((g,t,load,fire,hit,follow,c)=>{
                g.rotation.z=-.055*Math.sin(t*2.48)+.066*a*Math.cos(t*3)-
                  tilt(t,load,fire,hit,follow,c)+.11*hit-.16*follow;
                g.rotation.x=.07*a*Math.sin(t*3.71)-.21*load+.28*fire-.14*hit;
              }));
            });
          },(g,...args)=>g.rotation.z=tilt(...args));
        }
      });
    }
    function koi() {
      const pearl=[0xc8b5ce,0xffefda,white], onyx=[0x221e33,0x463650,0x302539], rim=[0xd0954b,0xffde89,ivory];
      const stations=[[-.457,.431,-.403,.115],[-.293,.489,-.285,.147],[-.119,.604,-.108,.211],
        [.019,.807,.089,.247],[.121,.965,.263,.247],[.199,1.064,.415,.177]];
      tuft(pearl,stations,18,6);
      // Paint some scales in contrasting ink along the rising S-curve.
      both(a=>{
        for(let i=0;i<9;i++){
          const v=1+.37*i,j=v|0,k=v-j;
          const [x,y,z,r]=stations[j].map((u,n)=>u+(stations[j+1][n]-u)*k);
          for(let m=-1;m<=1;m++){
            const dark=(i+2*m)%5===1 || i===3 || m===1&&i>5;
            const offset=m*.081;
            if(dark)ball(onyx,x+a*(r-.035*offset*offset*130-.026),y-.038*a+offset,
              z-offset-.014*a,.038,.083,.068,0,-.655);
          }
        }
      });
      // Fins divide into long independently curled locks of ink and silk.
      tail(()=>{
        const n=adult?7:mid?5:3;
        for(let i=0;i<n;i++){
          const v=i/(n-1),h=.53*v,w=.584+.58*v;
          const shade=i%3===1?[onyx,pearl]:i%2?[pearl,onyx]:onyx;
          swivel(0,0,0,()=>{
            tuft(shade,[[0,0,0,.081],[.142,-.184+.037*v,-.248+.175*v,.109,.072],
              [.467,-.261+.145*v,-.469+.207*v,.128,.069],[w,-.317+h,-.427+.31*v,.107,.069],
              [w+.224,-.261+h,-.196+.342*v,.079,.057],[w+.267,-.312+h,.189+.47*v,.055,.028],
              [w+.101,-.351+h+.079*Math.sin(v*8),.305+.532*v,0]],9,4);
          },(g,t,load,fire,hit,follow,c)=>{
            const wave=Math.sin((c?.p||0)*tau-3*v);
            g.rotation.set(.064*Math.sin(t*2.8-i*.39)-.29*fire+.21*follow,
              .18*load+.26*wave*fire,.037*Math.sin(t*2.3+i*.44)+.16*(1-v)*load+(.16*v+.083*wave)*fire+.13*hit);
          });
        }
      },-.458,.434,-.41,.146);
      both(a=>{
        joint(.049+.174*a,.858,.161,()=>{
          for(let i=0;i<(adult?5:3);i++){
            const v=i*.102;
            tuft(i%2?pearl:[onyx,onyx,pearl],[[0,0,0,.092],
              [a*(.188+.04*i),-.045+v*.102,-.148,.102,.064],
              [a*(.317+.047*i),-.15+v*.226,-.391,.097,.061],
              [a*(.319+.065*i),-.221-v*.28,-.541,.054,.039],
              [a*(.258+.045*i),-.264-v*.431,-.633,0]],8,3);
          }
        },gesture((g,t,load,fire,hit,follow)=>{
          g.rotation.set(.175*Math.sin(t*2.72)-.25*load+.61*fire-.28*hit,
            a*(.32*load-.29*fire),a*(.111*Math.sin(t*2.72)+.33*fire-.18*follow));
        }));
      });
      for(let i=0;i<5;i++){
        const v=i*.105;
        cLock(i%2?pearl:onyx,-.173+v*.42,.672+v*.795,-.131+.48*v,
          -.881+.373*v,.515+v*1.43,-.443-.411*v,.155,.166,.493);
      }
      joint(.172,1.049,.383,()=>{
        ball(pearl,0,.011,.031,.236,.187,.281,0,-.357);
        ball(white,0,.008,.161,.202,.131,.215,0,-.457);
        ball(0xd57c7e,0,.106,.358,.064,.026,.027,0,-.354);
        both(a=>{
          cLock(onyx,a*.096,.088,.153,a*.207,.033,-.184,.112,.059);
          cLock(0xffb39f,a*.128,.024,.216,a*.221,-.023,.128,.021,.007);
          rod(0x774754,.006,[a*.021,.096,.368],[a*.069,.086,.342],[a*.124,.074,.289]);
          tuft(rim,[[a*.063,.096,.349,.012],[a*.176,.016,.473,.011],[a*.285,-.134,.464,.009],
            [a*.332,-.281,.297,.007],[a*.296,-.349,.131,0]],7,5);
        });
        cEyes(.177,.072,.195,.064,0x774ca8,.708,.173);
        if(mid){
          for(let j=0;j<3;j++){
            const count=10-j*2;
            for(let i=0;i<count;i++){
              const theta=(i+j*.35)*tau/count,cos=Math.cos(theta),sin=Math.sin(theta);
              const r=.254-j*.052,h=.213+.049*j;
              tuft(j?[0xffd6b1,0xff87a6,0xdf285b]:rim,[[cos*.018,.133,-.025+sin*.018,.028],
                [cos*r*.5,h-.012,-.046+sin*r*.5,.069,.038],
                [cos*r,h+.063,-.084+sin*r,0]],8,4);
            }
          }
          ball(gold,0,.286,-.096,.059,.049,.059);
        }
      },gesture((g,t,load,fire,hit,follow)=>{
        g.rotation.set(.27*load-.33*fire+.19*hit,.247+.079*Math.sin(t*2.53)-.34*fire,
          .09*Math.sin(t*2.38)+.32*load-.21*follow);
      }));
      if(adult){
        swivel(-.074,1.218,-.196,()=>{
          ball([0xf3a931,0xffe594,0xfffdcd],-.074,1.218,-.196,.383,.383,.029);
          ring(rim,-.074,1.218,-.196,.386,.386,.015);
          ring(0xfff2b3,-.074,1.218,-.179,.356,.356,.006);
          for(let i=0;i<8;i++){
            const angle=tau*i/8;
            star(0xfff3bc,-.074+.363*Math.sin(angle),1.218+.363*Math.cos(angle),-.179,i%2?.017:.033);
          }
        },(g,t,load,fire,hit,follow,c)=>{
          g.position.y=1.218+.01*Math.sin(t*2.3)-.088*load+.17*fire+.13*follow;
          g.rotation.z=.047*t+tau*((c?.p||0)+(c?.r||0))*.5;
          g.scale.setScalar(1-.21*load+.27*fire+.22*hit);
        });
      }
    }
    const species=[sheep,swallow,ferret,squirrel,peacock,chameleon,bat,panda,crab,beaver,otter,tortoise,frog,salamander,deer,snake,owl,unicorn,judge,reporter,koi];
    const paint=family?()=>globalThis.SpiritFamilies[family].draw({
      T,id,stage,adult,mid,V,tau,joint,both,ball,box,tuft,rod,ring,star,tail,pairWings,head,
      eyes,face,ears,cheeks,paws,quad,feet,belly,cap,ink,night,white,ivory,gold,lemon,brass,
      aqua,blush,teal,leaf,red
    },id%21):species[id];
    joint(0,0,0,paint,(g,t,c)=>{
      g.scale.y=1+.018*Math.sin(t*3.31)-.09*(c?.load||0)+.044*(c?.fire||0);
      g.rotation.x=.12*(c?.load||0)-.09*(c?.fire||0)+.046*(c?.follow||0);
      if(flying) {
        g.position.y=(id===6?.282:.18)+.072*Math.sin(t*3.31);
        g.rotation.z=.042*Math.cos(t*2.45);
      }
    });
    // Keep the model's feet at the scene origin. Wings and crests count
    // towards the footprint, so even wide species fit the battle camera.
    const box3=new T.Box3().setFromObject(root,true),dims=box3.getSize(new V());
    if(family){
      // Sample the articulated silhouette before scaling since wings fold and open.
      const joints=poses.map((_,i)=>root.getObjectByName('joint-'+i));
      for(const t of [0,.29,.59,1,1.49,2.2,3.2]){
        poses.forEach((fn,i)=>fn(joints[i],t));
        box3.expandByObject(root,true);
      }
      box3.getSize(dims);
      root.position.y=-Math.min(0,box3.min.y);
    }
    const size=Math.min((flying&&!family?1.58:1.82)/(box3.max.y+root.position.y),2.37/dims.x,2.1/dims.z);
    const s=size*[.78,.91,1][stage];
    // Reserve the swept volume of the longest feathers and the wrench.
    const width=id===1?.88:[6,8,16,19].includes(id)?.917:1;
    root.scale.set(width*s,s,s);
    root.position.y*=s;
    const group=new T.Group();group.add(root);return {root:group,poses,refs:0};
  }
  // A portrait angle keeps the silhouette-specific prop in view. These
  // values do not affect facing in the world or a battle.
  const angles=[.53,.94,.57,-.78,-.54,.87,-.21,.64,-.41,-.58,-.32,.52,.47,-.55,
    .53,-.39,-.19,-.69,-.46,.73,.61];
  return function createFamiliar(T,id,stage=2,outlined=true,look=null) {
    if(!Number.isInteger(id)||id<0||id>151)throw new RangeError('Unknown familiar');
    stage=Math.max(0,Math.min(2,Math.round(stage)));
    if(id>=147){
      const model=Guardians.model(T,id-147,outlined,stage);
      if(look?.size)model.children[0].scale.multiplyScalar(look.size);
      if(look?.shiny){
        if(!pools.has(T))pools.set(T,{material:illustration(T),models:new Map()});
        const pool=pools.get(T);
        pool.aurora??=illustration(T,true);
        model.traverse(o=>{if(o.material?.isMeshStandardMaterial)o.material=pool.aurora})
      }
      return model
    }
    if(id>=21&&!globalThis.SpiritFamilies?.[Math.floor(id/21)])throw new RangeError('Unknown familiar');
    if(!pools.has(T))pools.set(T,{material:illustration(T),models:new Map()});
    const pool=pools.get(T),key=id*3+stage;
    const entry=pool.models.get(key)??build(T,id,stage,pool.material);
    pool.models.delete(key);
    pool.models.set(key,entry);
    // The atlas, the paused campus and the arena share GPU buffers.
    // Never evict meshes still mounted in one of those scenes.
    for(const [oldest,item] of pool.models){
      if(pool.models.size<=36)break;
      if(item.refs||item===entry)continue;
      item.root.traverse(o=>o.geometry?.dispose());
      pool.models.delete(oldest)
    }
    const {root,poses}=entry;
    const model=root.clone(),joints=poses.map((p,i)=>model.getObjectByName('joint-'+i));
    model.addEventListener('added',()=>entry.refs++);
    model.addEventListener('removed',()=>entry.refs--);
    if(look?.size)model.children[0].scale.multiplyScalar(look.size);
    if(look?.shiny){
      pool.aurora??=illustration(T,true);
      model.traverse(o=>{if(o.material===pool.material)o.material=pool.aurora})
    }
    if(outlined){
      if(!pool.outline){
        pool.outline=new T.MeshBasicMaterial({color:0x33223d,side:T.BackSide});
        pool.outline.onBeforeCompile=shader=>{
          shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',
            'vec3 transformed=position+normal*0.0057;')
        }
      }
      const parts=[];
      model.traverse(mesh=>{if(mesh.isMesh)parts.push(mesh)});
      for(const mesh of parts)mesh.add(new T.Mesh(mesh.geometry,pool.outline));
    }
    model.userData.portraitYaw=angles[id]??(Math.floor(id/21)===5?-.38:-.67);
    model.userData.animate=(t,cast)=>{for(let i=0;i<poses.length;i++)poses[i](joints[i],t,cast)};
    model.userData.animate(0);
    return model;
  };
})();
