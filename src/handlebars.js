// A camera-mounted cockpit. Only the rider sees it, even during glass and pond passes.
function createHandlebars(T,eye){
 const mount=new T.Group(),fork=new T.Group(),layer=7;
 if(!eye.parent)scene.add(eye);
 eye.layers.enable(layer);eye.add(mount);mount.add(fork);
 mount.name='共享单车 · 骑行视角';mount.visible=false;
 const V=T.Vector3,yellow=0xffbb16,teal=0x10505a,rubber=0x152931,steel=0xbac8cc,wire=0x26414a;
 // Batch all the painted and rubber parts, including the basket lattice, in one draw.
 const positions=[],normals=[],colors=[],indices=[];
 function part(geo,color){
  const first=positions.length/3,c=new T.Color(color);
  positions.push(...geo.attributes.position.array);normals.push(...geo.attributes.normal.array);
  for(let i=0;i<geo.attributes.position.count;i++)colors.push(c.r,c.g,c.b);
  for(const i of geo.index.array)indices.push(first+i)
 }
 function rod(a,b,r,color,n=12){
  const axis=new V(...b).sub(new V(...a)),g=new T.CylinderGeometry(r,r,axis.length(),n);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),axis.normalize()));
  part(g.translate(...a.map((v,i)=>(v+b[i])/2)),color)
 }
 function tube(points,r,color,steps=16,sides=10,closed=false){
  const path=new T.CatmullRomCurve3(points.map(p=>new V(...p)),closed);
  part(new T.TubeGeometry(path,steps,r,sides,closed),color)
 }
 function box(x,y,z,w,h,d,color,tilt=0){
  part(new T.BoxGeometry(w,h,d).rotateX(tilt).translate(x,y,z),color)
 }
 function mesh(geometry,material){
  const m=new T.Mesh(geometry,material);m.layers.set(layer);fork.add(m);return m
 }
 function enamel(canvas){
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;return map
 }

 // The wire basket flares outwards, with rounded corners and a rolled top edge.
 function rim(level,x,z){return [x*(.14+.04*level),-.234+.19*level,-.175+z*(.097+.036*level)]}
 for(let k=0;k<=5;k++){
  const ring=[[1,0],[1,.83],[.87,1],[0,1],[-.87,1],[-1,.83],
   [-1,0],[-1,-.83],[-.87,-1],[0,-1],[.87,-1],[1,-.83]].map(([x,z])=>rim(k/5,x,z));
  tube(ring,k===5?.005:.0019,wire,44,6,true)
 }
 box(0,-.235,-.175,.28,.01,.194,wire);
 for(const side of [-1,1]){
  for(let i=-4;i<=4;i++){
   rod(rim(0,i*.21,side),rim(1,i*.21,side),.002,wire,5);
   if(i%2===0)rod(rim(0,side,i*.2),rim(1,side,i*.2),.002,wire,5)
  }
  rod([side*.054,-.05,-.044],[side*.025,-.181,0],.006,teal);
  // Swept risers and soft grips with ribs, locking rings and end plugs.
  const grip=x=>[side*x,.043+.042*(x-.17),.032+.25*(x-.17)];
  tube([[0,0,0],[side*.067,0,0],[side*.108,.012,.003],grip(.157),grip(.206)],.013,yellow,24,16);
  rod(grip(.165),grip(.306),.0195,rubber,24);
  for(let i=0;i<13;i++)rod(grip(.195+i*.008),grip(.198+i*.008),.0202,0x25404a,20);
  for(const [x,end,r,color] of [[.153,.17,.019,teal],[.17,.176,.0195,steel],[.176,.185,.022,yellow],[.185,.19,.023,rubber],[.297,.304,.021,yellow],[.304,.311,.02,teal]]){
   rod(grip(x),grip(end),r,color,20)
  }
  // Brake levers, hinge pins and cable housings.
  const x=side*.161;
  rod([x,.043,.031],[x,.039,-.013],.013,teal);
  rod([x,.048,-.009],[x,.054,-.009],.006,steel);
  tube([[x,.04,-.012],[side*.19,.052,-.042],[side*.241,.05,-.03],[side*.276,.05,-.02]],.006,steel);
  part(new T.SphereGeometry(.008,12,8).translate(side*.276,.05,-.02),teal);
  tube([[x,.037,-.014],[side*.131,.039,-.04],[side*.074,.033,-.068],[side*.038,-.007,-.072],[side*.019,-.124,-.011]],.0031,rubber,26,8);
  rod([x,.037,-.014],[side*.143,.038,-.03],.005,steel)
 }
 rod([0,-.29,0],[0,0,0],.024,yellow,24);
 rod([-.042,0,0],[.042,0,0],.02,teal,24);
 for(const s of [-1,1])rod([s*.043,0,0],[s*.048,0,0],.017,steel,20);

 // A polished brass bell with a reflected strip of sky and a thumb striker.
 const bellX=.133;
 rod([bellX,.021,.017],[bellX,.053,.017],.011,teal);
 rod([bellX,.046,.017],[bellX,.053,.017],.026,rubber,28);
 rod([bellX,.052,.017],[bellX,.056,.017],.027,yellow,28);
 rod([bellX,.076,.017],[bellX,.082,.017],.005,rubber,16);
 tube([[bellX,.049,.031],[.119,.05,.047],[.108,.048,.052]],.004,steel,8);
 box(.109,.048,.054,.019,.009,.014,rubber);
 const shine=document.createElement('canvas');shine.width=shine.height=128;
 const c=shine.getContext('2d'),sky=c.createLinearGradient(0,0,14,128);
 for(const [v,col] of [[0,'#bd7216'],[.14,'#ffdc74'],[.32,'#fff3bc'],[.44,'#ffd041'],[.54,'#a64808'],[.57,'#723713'],[.72,'#d4790b'],[.95,'#ffc638'],[1,'#fff8ce']])sky.addColorStop(v,col);
 c.fillStyle=sky;c.fillRect(0,0,128,128);
 c.fillStyle='#fffef1';c.beginPath();c.ellipse(34,39,9,19,.65,0,Math.PI*2);c.fill();
 const dome=new T.SphereGeometry(.026,32,16,0,Math.PI*2,0,Math.PI/2);
 mesh(dome.translate(bellX,.055,.017),new T.MeshMatcapMaterial({matcap:enamel(shine)}));

 // A decorative scan label tucked into a rubber bezel on the stem.
 const tilt=-.61;
 box(0,.018,.021,.069,.065,.016,teal,tilt);
 const sticker=document.createElement('canvas');sticker.width=sticker.height=162;
 const ink=sticker.getContext('2d');ink.fillStyle='#fffcec';ink.fillRect(0,0,162,162);
 ink.fillStyle='#0c3540';
 for(let x=0;x<21;x++)for(let y=0;y<21;y++){
  const finder=(x<8&&(y<8||y>=13))||(x>=13&&y<8);
  const d=Math.max(Math.abs((x>=13?17:3)-x),Math.abs((y>=13?17:3)-y));
  if(finder?d===3||d<=1:(x*13+y*7+x*y*3)%17<8)ink.fillRect(18+x*6,18+y*6,6,6)
 }
 const label=new T.PlaneGeometry(.053,.053).translate(0,0,.0085).rotateX(tilt).translate(0,.018,.021);
 mesh(label,new T.MeshBasicMaterial({map:enamel(sticker)}));
 const frame=new T.BufferGeometry();
 for(const [name,data] of [['position',positions],['normal',normals],['color',colors]])frame.setAttribute(name,new T.Float32BufferAttribute(data,3));
 frame.setIndex(indices);
 mesh(frame,new T.MeshPhongMaterial({vertexColors:true,specular:0x1c2426,shininess:42}));

 let turn=0,phase=0,last=0;
 return function update(riding,speed,steer,t){
  mount.visible=!!riding;
  if(!riding){turn=phase=last=0;return}
  const dt=Math.max(0,Math.min(t-last,.08)),motion=Math.min(1,Math.abs(speed)/6);
  last=t;turn+=(steer-turn)*(1-Math.exp(-dt*11));
  const sway=bob?motion:0;
  phase+=dt*(3+motion*4);
  // Keep the bar width within the viewport even when zooming or rotating a phone.
  const depth=.34,half=depth*Math.tan(eye.fov*Math.PI/360)/eye.zoom;
  const scale=half*Math.min(3.36,eye.aspect*2.55);
  mount.scale.set(scale,scale,depth*1.54);
  const base=Math.min(eye.aspect<.8?.63:.743,Math.max(.58,1-167/innerHeight));
  mount.position.set(half*.009*sway*Math.sin(phase),half*(-base+.005*sway*Math.sin(2*phase)),-depth);
  fork.rotation.set(0,-turn*.115+.006*sway*Math.sin(phase),-turn*.059+.008*sway*Math.sin(phase),'YXZ')
 }
}
