// Both buildings have an existing shell in campus.bin. Its vertex colours
// are linear bytes, and the fourth byte selects the surface shader.
function tintStudentCenter(id,ps,co){
 if(id===10)return tintNorthSports(ps,co);
 if(id!==9&&id!==12)return;
 if(id===12)tintZijingSkyline(ps,co);
 for(let i=0,j=0;i<ps.length;i+=3,j+=4){
  const x=ps[i],z=ps[i+2],kind=co[j+3];
  if(id===9){
   if(x<150||x>212||z< -551||z> -474)continue;
   const red=co[j];
   if(kind===0&&red===190)co.set([196,202,199],j);
   if(kind===0&&red===236&&ps[i+1]>1.2)co.set([227,230,226],j);
   if(kind===10&&red===13)co.set([22,47,53],j);
   if(kind===10&&red===24)co.set([43,75,77],j);
  }else if(kind===5&&x>276&&x<369&&z>225&&z<318){
   if(co[j]===129)co.set([99,30,17],j);
   else if(co[j]===114)co.set([94,27,16],j);
   else if(co[j]===105)co.set([84,23,14],j)
  }
 }
}

function createStudentCenter(T,scene,d){
 const skyline=createZijingSkyline(T,scene,d);
 const north=createNorthSports(T,scene,d);
 const group=new T.Group(),cube=new T.BoxGeometry(),mat=new T.MeshLambertMaterial();
 group.name='紫荆 C 楼 · 学生服务中心';scene.add(group);
 const rows=[[],[]],metal=0x65767d,pale=0xe5e8e2,alloy=0xc7d0cd,dark=0x384548;
 let X,Z,tx,tz,L;
 // Follow each measured chord rather than assuming a circular courtyard.
 function face(x,z,u,v){
  X=(x+u)/2;Z=(z+v)/2;L=Math.hypot(u-x,v-z);tx=(u-x)/L;tz=(v-z)/L
 }
 function part(u,y,v,w,h,d,tint,fine=false){
  const m=new T.Matrix4().set(tx*w,0,-tz*d,X+tx*u-tz*v,0,h,0,y,tz*w,0,tx*d,Z+tz*u+tx*v,0,0,0,1);
  rows[+fine].push([m,tint])
 }
 // Top-floor aluminium screens on the two glazed ends facing the street.
 for(const line of [[210.593,-483.058,201.191,-496.826],[198.56,-527.63,207.95,-541.32]]){
  face(...line);
  for(let j=-6;j<=6;j++){
   const u=j*L/14;
   part(u,14.036,.302,.079,2.977,.099,metal);
   part(u,6.15,.205,.048,11.55,.109,0x64727a,true)
  }
  for(let j=0;j<8;j++){
   const y=12.787+j*.357;
   part(0,y,.437,L-1.18,.122,.325,alloy);
   part(0,y-.068,.558,L-1.18,.033,.073,metal,true)
  }
  for(const y of [4.235,7.93,11.8]){
   part(0,y,.425,L-1.43,.176,.207,0x4d5a62);
   part(0,y+.184,.347,L-1.49,.163,.288,alloy);
   part(0,y+.278,.477,L-1.42,.074,.251,pale)
  }
  for(const s of [-1,1]){
   const u=s*(L*.5-.65);
   part(u,.483,.512,.97,.449,.137,0x9a998d);
   for(let j=1;j<16;j++)part(u,j,.519,.952,.016,.114,0xbbb7a9,true)
  }
  // Modest fanlights and paired door pulls sit on the original glass.
  part(0,3.166,.316,L-1.91,.082,.142,metal);
  for(let j=-1;j<=1;j++){
   const u=j*2.32;
   for(const s of [-1,1]){
    part(u+s*.576,1.743,.27,.046,2.81,.096,dark);
    part(u+s*.105,1.673,.404,.032,.602,.038,alloy,true);
    for(const y of [1.399,1.947])part(u+s*.105,y,.334,.035,.032,.137,metal,true)
   }
  }
 }
 // White curved bands separate the windows from the recessed ground floor.
 const front=[[201.19,-496.83],[198.02,-494.86],[194.86,-492.87],[191.58,-491.35],
  [187.98,-490.76],[184.22,-491.08],[180.66,-492.01],[177.1,-493.32],[173.86,-495.11],
  [171.25,-497.52],[169.25,-500.7],[167.8,-504.19],[166.87,-507.74],[166.46,-511.47],
  [166.65,-515.12],[167.59,-518.72],[169.24,-522.09],[171.52,-524.91],[174.35,-527.37],
  [177.46,-529.39],[180.86,-530.76],[184.55,-531.37],[188.21,-531.32],[191.87,-530.64],
  [195.3,-529.38],[198.56,-527.63]];
 for(let i=1;i<front.length;i++){
  face(...front[i-1],...front[i]);
  const lobby=i===12||i===13;
  for(const y of [4.47,8.14,11.82]){
   if(lobby&&y<5)continue;
   part(0,y,.086,L+.029,.237,.221,pale);
   part(0,y-.151,.147,L+.026,.055,.193,metal,true)
  }
  if(!lobby){
   part(-L*.5,2.149,.196,.161,3.787,.323,alloy);
   for(let j=-1;j<=1;j++)part(j*L*.246,1.921,.136,.041,3.083,.1,dark,true);
   part(0,2.907,.185,L,.059,.061,alloy,true)
  }
  // Horizontal fins over the curved wings continue the screen at the ends.
  if(i<=9||i>=17)for(let j=0;j<7;j++)part(0,12.837+j*.386,.233,L+.11,.101,.222,alloy)
 }
 face(168.524,-506.365,167.779,-513.174);
 part(0,4.887,.054,L+.11,.081,.188,pale);
 part(0,4.504,.026,L,.7,.052,0x445358);
 const letters=campusInscription(T,'学生服务中心',4.87,.553,'#f3ecdf');
 letters.rotation.y=-Math.atan2(tz,tx);
 letters.position.set(X-.103*tz,4.507,Z+.103*tx);group.add(letters);
 for(const s of [-1,1]){
  const u=s*3.036;
  part(u,2.189,.065,.726,3.411,.108,0x849290);
  for(let i=1;i<=4;i++)part(u,.545+i*.71,.125,.714,.022,.028,dark,true)
 }
 const color=new T.Color();
 for(let j=0;j<rows.length;j++){
  const mesh=new T.InstancedMesh(cube,mat,rows[j].length);
  mesh.name=j?'C 楼 · 门扇、分缝和五金':'C 楼 · 弧形腰线与金属百叶';
  rows[j].forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,color.setHex(c))});
  mesh.receiveShadow=true;mesh.castShadow=!j;mesh.userData.fine=!!j;
  mesh.computeBoundingSphere();group.add(mesh)
 }
 return {update(x,z,bird,quality){
  skyline.update(x,z,bird,quality);
  north.update(x,z,bird,quality);
  const dist=(x-186.6)**2+(z+511.55)**2;
  group.visible=bird||dist<(quality==='high'?880:350)**2;
  for(const o of group.children)if(o.userData.fine)o.visible=!bird&&dist<(quality==='high'?123:73)**2
 }}
}
