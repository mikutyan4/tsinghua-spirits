// Local z runs along the path, x across it. Geometry is built in metres.
// x, z, tangent x, tangent z, half length, half width, crown rise, kind
// The previous straight asphalt strip is a five-triangle fan. Retain the
// path between its western end and the timber sill but open the water below.
function trimZijingCrossing(id,g){
 if(id!==3)return;
 const p=g.attributes.position,idx=g.index.array;
 let n=0;
 for(let i=0;i<idx.length;i+=3){
  const k=idx[i];
  if(Math.abs(p.getX(k)+10.21)<.04&&Math.abs(p.getZ(k)+785.14)<.04&&g.attributes.mask.getX(k)===2&&
     (p.getX(idx[i+1])>-6||p.getX(idx[i+2])>-6))continue;
  idx[n++]=k;idx[n++]=idx[i+1];idx[n++]=idx[i+2]
 }
 if(n<idx.length)g.setIndex(new g.index.constructor(idx.subarray(0,n),1))
}
function createBridges(T,scene){
 const spans=[
 [-577.92,308.05,.2205,.9754,10.7,1.57,3.18,0],
 [-461.66,411.95,.531,.847,8.68,1.47,.61,1],
 [-441.8,421.37,1,.012,6.95,1.48,.32,1],
 [-146.27,504.7,.048,1,7.0,3.12,.48,2],
 [-189.66,138.56,.068,1,6.05,3.0,.34,2],
 [-118.44,133.77,.068,1,6.62,1.54,.33,2],
 [-30.81,131.38,.061,1,6.31,3.12,.38,2],
 [26.05,139.5,.994,-.105,6.11,3.14,.34,2],
 [-550.25,187.75,.051,1,5.68,2.13,.41,2],
 [-627.25,445.16,.985,.176,7.78,2.04,.37,1],
 [-460,525.9,.895,-.446,4.98,1.55,.33,1],
 [-743.36,612.94,1,-.06,10.99,2.27,.45,2],
 [-742.53,398.35,.99,-.141,7.04,1.84,.32,2],
 [-247.23,1149.9,.145,.99,10.05,1.56,.42,2],
 // The timber arch north of Zijing 7. Track the actual paved strip at both ends.
 // https://m.thepaper.cn/newsDetail_forward_14041233
 [3.2,-778.4,.826,.563,10.75,1.962,1.83,3]
 ];
 const stone=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),pal=new Map();
 let seed=1729;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const pi=Math.PI,cos=Math.cos,sin=Math.sin,sq=Math.sqrt;
 const list=[];
 const cream=0xe4dfd2,shadow=0x918d82,light=0xeee9d9,base=0xb6b1a3,wood=0x784529;
 for(const [x,z,dx,dz,L,W,H,k] of spans){
  let verts=[],cols=[];
  const theta=Math.atan2(dx,dz),s=sin(theta),c=cos(theta);
  const height=u=>k===3?.205+H*(1-Math.min(1,(u/L)**2)):.246+H*(.5+.5*cos(Math.min(1,Math.abs(u)/L)*pi));
  const pos=(a,b,d,col,f)=>{
   let v=pal.get(col);if(!v){v=new T.Color(col);pal.set(col,v)}
   verts.push(a,b,d);cols.push(v.r*f,v.g*f,v.b*f)
  };
  function tri(a,b,c,col,f=1){for(let p of [a,b,c])pos(...p,col,f)}
  function quad(a,b,c,d,col,f=1){tri(a,b,c,col,f);tri(a,c,d,col,f)}
  // Prism with sloping faces or tapered profile. End arrays hold [x,y] pairs.
  function sweep(A,B,u,v,col,f=1){
   const a=A.map(q=>[...q,u]),b=B.map(q=>[...q,v]);
   quad(a[3],a[2],a[1],a[0],col,f*.93);quad(...b,col,f*.97);
   for(let i=0;i<4;i++){const j=(i+1)%4;quad(a[i],a[j],b[j],b[i],col,f*[.64,.92,1,.88][i])}
  }
  function rect(x,w,l,h){return [[x-w/2,l],[x+w/2,l],[x+w/2,h],[x-w/2,h]]}
  function block(x,w,u,v,y,Y,h,col,f=1){sweep(rect(x,w,y,y+h),rect(x,w,Y,Y+h),u,v,col,f)}
  function post(x,u,w,y,h,col){block(x,w,u-w*.5,u+w*.5,y,y,h,col)}
  function finish(name,mat=stone){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('color',new T.Float32BufferAttribute(cols,3));
   g.computeVertexNormals();g.computeBoundingSphere();
   const mesh=new T.Mesh(g,mat);mesh.name=name;mesh.position.set(x,0,z);mesh.rotation.y=theta;
   mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);verts=[];cols=[];return mesh
  }
  const water=-.92,bed=-1.75;
  // Hand-set limestone in the splash zone, dark joints, a silt-stained foot.
  function bearing(u,v,w,high,tint){
   block(0,w-.028,u,v,bed,bed,high-bed,0x594f43,.74);
   const levels=[bed,water-.047,water+.115,water+.31,high];
   const tones=[0x413d2e,0x545744,0x807e6d,tint];
   for(let h=0;h<4;h++){
    if(levels[h+1]<=levels[h])continue;
    const start=levels[h],depth=levels[h+1]-start;
    const count=Math.max(1,Math.ceil((v-u)/1.29));
    for(let i=0;i<count;i++){
     const lo=u+(v-u)*i/count,hi=u+(v-u)*(i+1)/count;
     block(0,w+(h<2?.054:0),lo+.005,hi-.005,start,start,depth-.009,tones[h],.75+.15*cos((i+1)*1.216+h+u))
    }
   }
  }
  if(k===0){
   // Grey dressed stone below the pale balustrade. Darken the wet course
   // up to the springing, leaving the arch and the walkable profile intact.
   const R=3.275,Ro=3.625,N=31,S=-.803;
   const ray=(side,r,a)=>[side,r*sin(a)+S,-r*cos(a)];
   for(const sign of [-1,1]){
    const a=sign<0?-L:R,b=sign<0?-R:L;
    block(0,2*W,a,b,bed,bed,S-bed+.014,0x46493d,.67);
    block(0,2*W+.136,a,b,water-.055,water-.055,.151,0x454b3b,.9);
    block(0,2*W+.088,a,b,water+.088,water+.088,.036,0x6b6d5d,.86)
   }
   // Inner barrel shaded across its width. Mortar is recessed between wedges.
   for(let j=0;j<N;j++){
    const u=pi*j/N,v=pi*(j+1)/N;
    const bands=[-W-.06,-W+.12,-W*.5,0,W*.5,W-.12,W+.06];
    for(let f=0;f<bands.length-1;f++){
     const a=bands[f],b=bands[f+1];
     const shade=.42+.46*Math.pow(Math.abs((a+b)*.5/W),2);
     quad(ray(a,R,u),ray(b,R,u),ray(b,R,v),ray(a,R,v),0x666156,.49);
     quad(ray(a+.006,R-.012,u+.0021),ray(b-.006,R-.012,u+.0021),
          ray(b-.006,R-.012,v-.0021),ray(a+.006,R-.012,v-.0021),0x868174,shade)
    }
    for(let side of [-1,1]){
     const d=side*(W-.028),e=side*(W+(j===15?.11:.066)),a=u+.0017,b=v-.0017;
     const tint=(j<2||j+2>=N)?0x77786c:0xb6b6ad;
     quad(ray(e,R-.012,a),ray(e,Ro,a),ray(e,Ro,b),ray(e,R-.012,b),tint,.84+rand()*.13);
     for(let r of [R-.012,Ro])quad(ray(d,r,u),ray(e,r,u),ray(e,r,v),ray(d,r,v),base,.63);
    }
   }
   const lower=u=>S+sq(Math.max(0,R*R-u*u));
   const top=u=>height(u)-.086;
   const cuts=[-L,L,-R,R];
   for(let j=1;j<116;j++)cuts.push(L*(2*j/116-1));
   for(let j=1;j<N;j++)cuts.push(-R*cos(pi*j/N));
   cuts.sort((a,b)=>a-b);
   for(let j=0;j<cuts.length-1;j++){
    const u=cuts[j],v=cuts[j+1],y=height(u),Y=height(v),D=W-.012;
    sweep(rect(0,2*D,lower(u)+.006,y-.08),rect(0,2*D,lower(v)+.006,Y-.08),u,v,shadow,.39);
    for(let side of [-1,1]){
     for(let i=0;i<3;i++){
      let a=[-.23,-.135,-.074][i],h=[.10,.069,.098][i];
      block(side*(W-.037),[.18,.129,.24][i],u,v,y+a,Y+a,h,i===0?base:i===1?shadow:cream,.97)
     }
    }
   }
   // Mortared ashlar clipped to the arch surround. Rows at the waterline
   // carry the same dark patina as the base blocks.
   for(let row=0;row<12;row++){
    const bottom=S+row*.345;
    for(let u=-L-(row%2)*.54;u<L;u+=1.09){
     const tone=.81+rand()*.21;
     const ashlar=row===0?0x76786a:row===1?0x909083:0xaaa89f;
     for(let j=0;j<10;j++){
      const a=Math.max(-L,u+j*.108),b=Math.min(L,u+(j+1)*.108);if(a>=b)continue;
      const bounds=val=>{
       const lo=Math.max(bottom,S+sq(Math.max(0,Ro*Ro-val*val)));
       const hi=Math.min(top(val),bottom+.333);
       return [lo,Math.max(lo,hi)];
      };
      const [l,h]=bounds(a),[m,n]=bounds(b);if(l===h&&m===n)continue;
      for(const side of [-1,1]){
       const d=W*side;
       quad([d,l,a],[d,h,a],[d,n,b],[d,m,b],ashlar,tone)
      }
     }
    }
   }
   // Low stone treads with a chamfered front lip. Highest point is a level landing.
   for(let i=-32;i<=32;i++){
    let u=L*(2*i-1)/65,v=L*(2*i+1)/65;
    const t=height((u+v)/2);
    block(0,2*W-.34,u+.004,v-.004,t-.189,t-.189,.189,i%2?0xd6cebf:0xd1cabc,.87+.10*rand());
    const edge=i>0?v:u;
    block(0,2*W-.31,edge-.011,edge+.011,t-.028,t-.028,.027,light,.86)
   }
   // Two genuine openwork motifs per slab, cut all the way through.
   const shape=new T.Shape();
   shape.moveTo(0,.117);shape.lineTo(1,.117);shape.lineTo(1,.921);shape.lineTo(0,.921);shape.closePath();
   for(const m of [.267,.733]){
    const hole=new T.Path();
    for(let i=0;i<32;i++){
     const a=i*pi/16,r=1+.24*cos(4*a);
     hole[i?'lineTo':'moveTo'](m+.16*r*cos(a),.604+.142*r*sin(a));
    }
    hole.closePath();shape.holes.push(hole)
   }
   const shp=new T.ExtrudeGeometry(shape,{depth:.122,bevelEnabled:false});
   const A=shp.attributes.position;
   for(let j=0;j<13;j++){
    const a=L*(2*j/13-1),b=L*(2*(j+1)/13-1),y=height(a),Y=height(b);
    for(const sign of [-1,1]){
     const xx=(W-.133)*sign;
     for(let i=0;i<A.count;i++){
      const f=A.getX(i),t=A.getY(i);
      pos(xx+A.getZ(i)-.061,t+y+(Y-y)*f,a+(b-a)*f,cream,.87+.117*t);
     }
     block(xx,.204,a,b,y+.904,Y+.904,.07,light);
     block(xx,.17,a,b,y+.819,Y+.819,.028,base);
     block(xx,.177,a,b,y+.21,Y+.21,.036,light);
     block(xx,.305,a,b,y+.034,Y+.034,.135,base);
     block(xx,.261,a,b,y+.136,Y+.136,.058,cream);
    }
   }
   shp.dispose();
   for(let j=0;j<=13;j++){
    let a=L*(2*j/13-1),y=height(a);
    for(const sign of [-1,1]){
     const xx=(W-.133)*sign;
     post(xx,a,.235,y-.029,1.17,cream);
     post(xx,a,.257,y+1.077,.05,base);
     post(xx,a,.26,y+1.12,.055,light);
     post(xx,a,.205,y+1.17,.066,cream);
     post(xx,a,.143,y+1.229,.028,light);
     post(xx,a,.297,y-.03,.301,cream)
    }
   }
  }else{
   const timber=k===1||k===3,n=Math.ceil(2*L/(timber?.201:1.15));
   const col=timber?wood:0xc6c2b7;
   for(let i=0;i<n;i++){
    let a=L*(2*i/n-1),b=L*(2*(i+1)/n-1);
    const y=height(a),Y=height(b);
    block(0,2*W,a,b,y-.289,Y-.289,.252,timber?0x513427:0x948b7a);
    block(0,2*W+.023,a+.004,b-.004,y-.044,Y-.044,.044,timber?0xa77950:0xbdb6a8,.84+rand()*.16)
   }
   // Both abutments sit on the river bed. Leave the central passage open.
   const end=L-.62;
   for(const sign of [-1,1]){
    const lo=sign>0?end:-L,hi=sign>0?L:-end;
    bearing(lo,hi,2*W-.024,-.10,timber?0x857c68:0xaca699);
    block(0,2*W+.12,lo,hi,-.135,-.135,.148,timber?0x796752:0xada396,.78)
   }
   if(k===3){
    // The laminated arch springs from the bank seats. Each cross beam
    // carries the plank ends, with diagonal braces between the outer ribs.
    for(const dir of [-1,1]){
     const a=dir*L,b=dir*(L-1.05);
     block(0,2*W+.25,a,b,-.68,-.68,.584,0x897768);
     block(0,2*W+.16,a,b,-.145,-.145,.188,0xb4a692)
    }
    block(0,2*W,-15.04,-L,.122,.14,.063,0xbaae96);
    for(let i=0;i<46;i++){
     const a=L*(2*i/46-1),b=L*(2*(i+1)/46-1);
     for(const x of [-1.76,-.63,.63,1.76]){
      block(x,.24,a,b,height(a)-.751,height(b)-.751,.487,0x805032,.82+.05*(i%3));
      block(x,.267,a,b,height(a)-.783,height(b)-.783,.064,0x462913)
     }
     if(i%2===1)block(0,3.96,a-.072,a+.072,height(a)-.47,height(a)-.47,.208,0x5d3721);
     for(const x of [-1.98,1.98])block(x,.108,a+.014,b-.014,height(a)-.54,height(b)-.54,.466,0x97562b,.9+.1*cos(i*8))
    }
   }else if(timber){
    // Timber pile bents. Paired raking knees brace each bearer.
    const bays=2*Math.ceil(end/4.9)+1;
    for(let j=1;j<bays;j++){
     const u=end*(2*j/bays-1),top=height(u)-.269;
     block(0,W*2+.04,u-.135,u+.135,top-.17,top-.17,.19,0x493328,.83);
     for(const xx of [W-.27,.27-W]){
      post(xx,u,.278,bed,top-bed-.138,0x594332);
      post(xx,u,.295,water-.15,.344,0x39382a);
      post(xx,u,.33,top-.286,.114,0x402b1e);
      post(xx,u,.30,top-.39,.04,0x31322d);
      for(const dir of [-1,1]){
       const a=u+dir*.05,b=u+dir*.71;
       block(xx,.138,a,b,top-.66,height(b)-.409,.137,0x78553b,.79)
      }
     }
    }
    for(const xx of [W-.37,0,.37-W]){
     for(let j=0;j<12;j++){
      const a=end*(2*j/12-1),b=end*(2*(j+1)/12-1);
      block(xx,.147,a,b,height(a)-.401,height(b)-.401,.127,0x3c2d23,.74)
     }
    }
   }else{
    // Low segmental masonry arches: clear water is visible between piers.
    const bays=L>9?5:3,span=2*end/bays;
    const spring=-.42,halfPier=.196;
    for(let i=1;i<bays;i++){
     const mid=-end+i*span;
     bearing(mid-halfPier,mid+halfPier,2*W+.018,spring+.029,0x9d9785);
     block(0,W*2+.105,mid-.253,mid+.253,spring-.053,spring-.053,.102,0xb7ae9c,.88);
     block(0,W*2-.04,mid-halfPier,mid+halfPier,spring,spring,height(mid)-.231-spring,0x978c78,.72)
    }
    for(let i=0;i<bays;i++){
     const start=-end+i*span+(i?halfPier:0),stop=-end+(i+1)*span-(i===bays-1?0:halfPier);
     const crown=height((start+stop)/2)-.461;
     const soffit=t=>spring+(crown-spring)*4*t*(1-t);
     for(let j=0;j<15;j++){
      const a=j/15,b=(j+1)/15,u=start+(stop-start)*a,v=start+(stop-start)*b;
      const h=soffit(a),H2=soffit(b);
      const p=height(u)-.25,q=height(v)-.25;
      sweep(rect(0,2*W-.044,h,p),rect(0,2*W-.044,H2,q),u,v,0x857d70,.65);
      quad([W,h-.008,u],[-W,h-.008,u],[-W,H2-.008,v],[W,H2-.008,v],0x635b4f,.59);
      for(const side of [-1,1]){
       block(side*(W-.038),.142,u+.004,v-.004,h-.009,H2-.009,.158,0xc4bbaa,.76+.08*cos(j*5))
      }
     }
    }
   }
   const count=k===3?10:Math.ceil(2*L/1.75);
   for(const sign of [-1,1]){
    const xx=sign*(W-.113);
    for(let i=0;i<=count;i++){
     const a=L*(2*i/count-1),b=L*(2*(i+1)/count-1),y=height(a),Y=height(b);
     if(k===3){
      post(xx,a,.173,y-.45,1.58,0x975930);
      post(xx,a,.189,y+1.106,.055,0x5a3e29);
      for(const offset of [-.21,.09,.72])post(xx+sign*.091,a,.04,y+offset,.04,0x3d3630);
      if(i<count){
       for(const h of [.1,.71,1.005])block(xx,.132,a,b,y+h,Y+h,.091,h>1?0xb67945:0x89502d);
       block(xx,.085,a,b,y+.15,Y+.679,.068,0xa16737);
       block(xx,.085,a,b,y+.679,Y+.15,.068,0x8c542c)
      }
      continue
     }
     post(xx,a,timber?.136:.212,y-.168,1.28,col);
     post(xx,a,timber?.176:.266,y+1.08,.06,timber?0x332b24:cream);
     post(xx,a,timber?.177:.264,y+.014,.231,timber?0x4f362d:base);
     if(i===count)continue;
     block(xx,.2,a,b,y-.016,Y-.016,.144,col);
     block(xx,.146,a,b,y+.942,Y+.942,.1,timber?0x905f3d:cream);
     block(xx,.084,a,b,y+.45,Y+.45,.063,col);
     if(!timber){
      block(xx,.078,a,b,y+.741,Y+.741,.052,col);
      for(let r=1;r<5;r++){
       let t=a+(b-a)*r/5;
       post(xx,t,.065,height(t)+.11,.82,0xa7a090)
      }
     }else{
      block(xx,.052,a,b,y+.207,Y+.85,.061,col);
      block(xx,.052,a,b,y+.85,Y+.207,.061,col)
     }
    }
   }
  }
  // Banks traced from the canal mesh. The bridge abutments sit between
  // two uneven courses of limestone, the lower one partly submerged.
  if(k===3){
   const banks=[[[8,-806.99],[-2.79,-786.62],[-11.58,-772],[-24.48,-752.16]],
                [[-2.7,-752.01],[22.27,-788.6],[26.09,-799.67]]];
   const rock=new T.DodecahedronGeometry(1,0),p=rock.attributes.position;
   for(const bank of banks)for(let j=1;j<bank.length;j++){
    const [ax,az]=bank[j-1],[bx,bz]=bank[j],dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz);
    for(let row=0;row<2;row++)for(let d=.25;d<l;){
     const a=.38+rand()*.72,b=.32+rand()*.42,h=.35+rand()*.32;
     const off=row?.12+rand()*.24:.67+rand()*.24;
     const X=ax-x+(d*dx+dz*off)/l,Z=az-z+(d*dz-dx*off)/l;d+=a*1.58;
     if(Math.abs(X*c-Z*s)<2.23)continue;
     const Y=row?-.31+rand()*.095:-.83,angle=rand()*1.6;
     const shade=(row?.78:.49)+rand()*.34,color=rand()<.38?0xa6987e:0x938e81;
     for(let i=0;i<p.count;i++){
      const A=a*(p.getX(i)*cos(angle)-p.getZ(i)*sin(angle)),B=b*(p.getZ(i)*cos(angle)+p.getX(i)*sin(angle));
      const u=X+(A*dx+B*dz)/l,v=Z+(A*dz-B*dx)/l;
      pos(u*c-v*s,Y+p.getY(i)*h+.08*A,u*s+v*c,color,shade*(.8+.25*p.getY(i)))
     }
    }
   }
   rock.dispose()
  }
  let mesh=finish(['近春园 · 汉白玉拱桥','荷塘 · 木桥','万泉河 · 石栏桥','紫荆公寓北 · 木拱桥'][k]);
  const obj={mesh,x,z,c,s,L,W,height};
  list.push(obj)
 }
 return {
  update(x,z,bird,quality){
   const range=quality==='high'?950:330;
   for(const b of list){const r=(x-b.x)**2+(z-b.z)**2;b.mesh.visible=bird||r<range*range}
  },
  blocked(x,z){
   const b=list[list.length-1],u=x-b.x,v=z-b.z;
   return Math.abs(u*b.s+v*b.c)<b.L+.12&&Math.abs(Math.abs(u*b.c-v*b.s)-b.W+.11)<.31
  },
  height(x,z){
   for(const b of list){
    let dx=x-b.x,dz=z-b.z;
    if(Math.abs(dx)>14||Math.abs(dz)>14)continue;
    let t=dx*b.s+dz*b.c;
    if(Math.abs(t)<=b.L&&Math.abs(dx*b.c-dz*b.s)<b.W)return b.height(t)
   }
   return null
  }
 };
}
