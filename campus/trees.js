// Vegetation for the campus. Geometry is authored at a 4 m radius and 11 m height.
// Each geometry is shared across a species/LOD, with per-tree scale, angle and colour.
// Sidewalk and understory use the same tree bases, including transplanted trees.
const plantingSites=new WeakMap();
function createForest(T, scene, points, quality, data={}) {
  const TAU=Math.PI*2, V=T.Vector3, group=new T.Group();
  group.name="林荫 · 悬铃木、银杏、垂柳、毛白杨与雪松";
  scene.add(group);
  let seed=293847;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const rand=(a,b)=>a+(b-a)*rnd(), sin=Math.sin,cos=Math.cos,
        vec=(x,y,z)=>new V(x,y,z), radial=(a,r,h)=>vec(cos(a)*r,h,sin(a)*r);

  // Ornamental rows around the two landmarks, leaving the paths and archways open.
  // The first 5911 positions come from the original model.
  const acc=[
    [-153.5,472,2.3,11,2],[-151.9,466,3.4,10,1],[-158,461,5,13,0],[-155,456,4.3,12,0],
    [-154,449,3.1,11,2],[-157,441,4.2,14,1],[-154.7,434,4.3,13,0],[-157,424,4,14,2],
    [-138,472,4.5,13,0],[-139,466,4.4,13.6,1],[-141,460,4,12,0],[-143,454,3.4,12.5,0],
    [-144,447,2.7,11.7,2],[-142,440,4.1,14.7,0],[-145,434,3.7,13.1,1],[-139,431,4.5,13.9,0],
    [-166,188,4.2,14,0],[-160.8,196,5.6,16.1,2],[-168,198,4.2,14,0],[-169,209,4.9,13.2,0],
    [-175,216,5.4,19,1],[-174,225,4.6,15,0],[-172,237,5.2,15,1],[-171,250,5.3,18,1],[-171,262,4.8,13.5,0],
    [-130,188,4.6,15.7,0],[-134.7,195,5.5,16.7,2],[-128,195,4.9,14,0],[-126,211,5,14.5,0],
    [-120,208,5.4,18,1],[-118,224,4.7,14.2,0],[-118,236,5.2,13.5,0],[-117,248,4.9,17,1],[-116,260,5.1,15,1],
    [-156.9, 475.7, 4.5, 11.6, 0],
    [-155.7, 476.9, 3.65, 9, 2],
    [-140.8, 477.1, 5, 12.7, 0],
    [-143.2, 463.2, 5.1, 13.5, 0],
    [-154.9, 464.3, 4.2, 14.5, 0],
    [-153, 450.2, 4.3, 12.8, 0],
    [-143.3, 449.1, 4.1, 12, 0],
    [-143.9, 426.3, 4, 12, 0],
    [-154.74, 415, 4.7, 13, 0],
    [-144.53, 415.8, 4.6, 12.5, 0],
    [-155.23, 406, 4.7, 14, 1],
    [-145.02, 406.8, 4.6, 13.5, 0],
    [-155.67, 398, 4.7, 15, 0],
    [-145.46, 398.8, 4.6, 12.5, 0],
    [-156.11, 390, 4.7, 13, 0],
    [-145.9, 390.8, 4.6, 13.5, 0],
    [-156.55, 382, 4.7, 14, 0],
    [-146.34, 382.8, 4.6, 12.5, 1],
    [-157.05, 373, 4.7, 15, 0],
    [-146.84, 373.8, 4.6, 13.5, 0]
  ];
  acc.push(...[[-583, 297, 4.5, 13.7, 0], [-576, 294.8, 5.2, 11.8, 0], [-586, 299, 3.7, 10, 2], [-570, 294.8, 4.5, 13.4, 1], [-570, 319.2, 4.7, 12.8, 0], [-579, 322, 4.0, 11.8, 0], [513.91, 421.08, 3.9, 17.89, 2], [509.92, 427.23, 4.8, 13.0, 0], [505.93, 433.38, 4.8, 14.629999999999999, 2], [501.31, 421.53, 3.9, 16.259999999999998, 0], [497.32, 427.67, 4.8, 17.89, 2], [493.33, 433.82, 4.8, 13.0, 0], [488.71, 421.97, 3.9, 14.629999999999999, 2], [484.72, 428.11, 4.8, 16.259999999999998, 0], [508.8, 456, 4.9, 14.0, 2], [506.9, 467, 4.9, 15.82, 0], [505.0, 478, 4.9, 17.64, 0], [503.1, 489, 4.9, 14.0, 2], [501.2, 500, 4.9, 15.82, 0], [499.3, 511, 4.9, 17.64, 0], [575.91, 418.92, 3.9, 17.89, 2], [580.32, 424.77, 4.8, 13.0, 0], [584.73, 430.62, 4.8, 14.629999999999999, 2], [588.51, 418.47, 3.9, 16.259999999999998, 0], [592.91, 424.33, 4.8, 17.89, 2], [597.33, 430.18, 4.8, 13.0, 0], [601.11, 418.03, 3.9, 14.629999999999999, 2], [605.51, 423.89, 4.8, 16.259999999999998, 0], [582.8, 456, 4.9, 14.0, 2], [584.7, 467, 4.9, 15.82, 0], [586.6, 478, 4.9, 17.64, 0], [588.5, 489, 4.9, 14.0, 2], [590.4, 500, 4.9, 15.82, 0], [592.3, 511, 4.9, 17.64, 0]]);
  acc.push(...[[-109, 340, 4.5, 14.7, 0], [-110.7, 324.8, 4.2, 12.4, 1], [-86.5, 348, 4.6, 13.5, 0], [-79, 349.1, 4.9, 12, 1], [-110.9, 349.2, 4.12, 11.3, 0], [-100.4, 335.4, 3.3, 10.1, 0], [-118, 356, 5.5, 14, 0], [-81.2, 340.1, 3.4, 11.6, 0]]);
  // Tsinghua Road. Small upright ginkgos in the grates immediately by the
  // admission offices, then a longer, more mature avenue mixed with planes.
  const pits=[[-133.01,481.84],[-125.63,481.72],[-113.72,481.52],[-108.01,481.29],
              [-161.91,484.69],[-168.33,485.45],[-176.19,487.72]];
  const pitStart=points.length+acc.length;
  pits.forEach(([x,z],i)=>acc.push([x,z,[2.56,2.39,2.33,2.71,2.83,2.76,2.55][i],[10.41,9.7,11.18,10.86,12.31,11.06,10.48][i],1]));
  [[-101,472.8],[-93,472.2],[-85,471.6],[-77,471],[-71.6,470.68],[-61,469.8],
   [-53,469.2],[-45,468.7],[-37,468.1],[-29,467.5],[-21,466.9]].forEach(([x,z],i)=>
     acc.push([x,z,4.11+.38*sin(i*2.7),13.6+1.73*cos(i*1.17),i%4===2?0:1]));
  acc.push([-597.8,305.78,4.17,10.75,0],[-571.42,315.56,3.86,11.61,0],[-566,314.5,4.38,10.92,0]);
  acc.push(...[[841.45, -34.51, 2.85, 7.1, 0], [834.1, -44.23, 3.4, 10.2, 1], [824.28, -49.83, 3.27, 9.33, 0], [816.51, -57.63, 3.6, 10.65, 0], [832.12, -52.37, 2.83, 8.1, 0], [827.94, -20.03, 2.85, 7.1, 0], [817.73, -26.68, 3.4, 10.2, 0], [811.46, -36.08, 3.27, 9.33, 1], [803.14, -43.29, 3.6, 10.65, 0], [809.48, -28.09, 2.83, 8.1, 0]]);
  // A few old tree wells predate the curved drives, the east portico and
  // the newer lab footprint. Move their half-metre collision cells with them.
  if(data.paths){
    const nav=new Uint8Array(data.paths);
    function transplant(list,x,z,u,v,ground,radius=.62){
      const tree=list.find(t=>Math.hypot(t[0]-x,t[1]-z)<.04);
      if(!tree)return;
      for(const [a,b,c] of [[x,z,ground],[u,v,0]]){
        const ix=Math.floor((a+940)*2),iz=Math.floor((b+910)*2);
        for(let i=ix-1;i<=ix+1;i++)for(let j=iz-1;j<=iz+1;j++){
          if(Math.hypot(i*.5-939.75-a,j*.5-909.75-b)>radius)continue;
          const cell=i+j*3800;
          if(c===0?nav[cell]===1:nav[cell]===0)nav[cell]=c
        }
      }
      tree[0]=u;tree[1]=v
    }
    for(const [x,z,u,v] of [[513.91,421.08,513,432],[497.32,427.67,485,438],
      [493.33,433.82,500,438],[508.8,456,516,445],[506.9,467,501,445],
      [575.91,418.92,575,424],[592.91,424.33,600,427],[605.51,423.89,601,434],
      [582.8,456,585,443],[584.7,467,575,439]])transplant(acc,x,z,u,v,2);
    transplant(points,629.45,447.27,670.36,445.68,1,.70);
    transplant(points,804.09,170.60,816.09,170.6,1);
    transplant(points,789.30,131.34,793.30,172.34,1)
  }
  const all=points.concat(acc.map(([x,z,r,h,s])=>[x,z,r,h,...[[32,65,17],[229,141,16],[16,46,26]][s],s===2?1:0]));
  const flow=data?.flow?new Uint8Array(data.flow):null;
  function bank(x,z){
    if(!flow)return false;
    for(const r of [1.7,4,6.6])for(let j=0;j<10;j++){
      const a=j*TAU/10;
      const u=Math.floor((x+r*cos(a)+940)*2048/1900),v=Math.floor((z+r*sin(a)+910)*2560/2350);
      if(u>=0&&v>=0&&u<2048&&v<2560&&flow[(v*2048+u)*4+3]>128)return true
    }
    return false
  }
  // Follow the two existing rows of planting pits, not a strip of constant
  // longitude. Xue Tang Road bends north-west towards the dormitories.
  function avenueAxis(z){
    return z< -100?116.3+(z+100)*.0548:
               z<206?123+z*.063:
               z<338?136+(z-206)*.094:148.28+(z-338)*.058;
  }
  const trees=all.map(([x,z,r,h,R,G,B,con],i)=>{
    const m=new T.Matrix4().makeRotationY(rnd()*TAU);
    const axis=avenueAxis(z);
    const avenue=i<points.length&&z>=-520&&z<=627&&Math.abs(Math.abs(x-axis)-11.76)<1.16;
    // Keep the base forest's random stream fixed. Apply the curved western
    // section after generating the original species and scales below.
    const line=x<0?485.45-(x+148)*.061:477-Math.max(0,x-145)*.043;
    const eastWest=!avenue&&x> -455&&x<695&&Math.abs(z-line)<15.8;
    const pit=i>=pitStart&&i<pitStart+pits.length;
    const garden=x< -445&&x> -658&&z>257&&z<468;
    const atSpan=x> -612&&x< -552&&z>288&&z<330||x> -26&&x<30&&z< -749&&z> -816;
    const loft=x>430&&x<655&&z>-105&&z<75;
    const willow=(i>=all.length-13&&i<all.length-10)||!avenue&&!eastWest&&!con&&(atSpan||bank(x,z)&&rnd()<(garden?.88:.54));
    // Ginkgo rows flank the Second Gate. Farther along Tsinghua Road, use
    // groups of planes and ginkgos rather than alternating individual trees.
    const golden=eastWest&&(x> -213&&x<138||sin(.048*x+.85*Math.sign(z-line))>.23);
    const ging=!avenue&&!willow&&(i>=points.length?R>200:eastWest?golden:!con&&(R>96&&G>98||rnd()<.068));
    const cedar=!avenue&&!ging&&!willow&&!eastWest&&con;
    const poplar=avenue||!willow&&!ging&&!cedar&&!eastWest&&i<points.length&&rnd()<(loft?.78:.064);
    const variant=ging?4:willow?5:poplar?6:cedar?3:Math.floor(rnd()*3);
    const col=new T.Color();
    if(cedar)col.setRGB(rand(.056,.095),rand(.175,.26),rand(.084,.135));
    else if(ging)col.setRGB(rand(1.10,1.37),rand(.68,.97),rand(.033,.067));
    else if(willow)col.setRGB(rand(.16,.258),rand(.325,.50),rand(.032,.077));
    else if(avenue)col.setRGB(rand(.179,.31),rand(.328,.479),rand(.065,.114));
    else if(poplar)col.setRGB(rand(.127,.195),rand(.26,.395),rand(.04,.087));
    else if(eastWest)col.setRGB(rand(.234,.355),rand(.32,.48),rand(.033,.061));
    else if(R>G*1.19)col.setRGB(.72,rand(.21,.412),.046);
    else col.setRGB((R/255)*1.03+.012,(G/255)*1.07+.028,B/255*.64);
    col.multiplyScalar(rand(.90,1.10));
    // The mature roadside trees past the low admission offices rise above the
    // cornice. Keep the first four in the much narrower tree pits compact.
    const mature=eastWest&&!pit&&i<all.length-3&&(x> -107&&x<324&&Math.abs(z-line)<14);
    const grow=avenue?1.5:willow?1.1:mature?Math.min(1.55,Math.max(1.18,4.92/r)):1;
    const tall=avenue?Math.min(2.1,1+8.6/h):poplar?1.33:mature?Math.max(1.12,(16.85+1.27*cos(.35*x))/h):1;
    m.scale(vec(r*grow/4,h*tall/11,r*grow*rand(.93,1.05)/4));
    m.setPosition(x,pit?.296:-.015,z);
    // Grow into the light above the carriageway. A small individual lean
    // shifts only the upper crown; each trunk still starts at its tree pit.
    const road=qinghuaZ(x),street=!avenue&&x> -904&&x<695&&Math.abs(z-road)<15.8;
    const westGold=street&&!eastWest&&x< -179&&sin(.048*x+.85*Math.sign(z-road))>.23;
    const avenueGold=westGold||ging&&(street||z>536&&z<590&&Math.abs(Math.abs(x-550)-25)<2);
    const form=avenue?1+(Math.imul(i,0x9e3779b1)>>>18)%3:
      avenueGold?4+(Math.imul(i,0x92d68ca3)>>>11)%3:0;
    if(avenueGold){
      // Older trees arch over the kerb. Young trees use tighter forms to
      // leave the windows of the low red-brick buildings clear.
      const autumn=.5+.5*sin(12.87*i+.078*x);
      if(westGold)col.setRGB(1.21,.73+.16*autumn,.053);
      col.multiply(new T.Color(.95-.24*autumn,.78+.19*autumn,.90+.23*autumn));
      if(street){
        // Neighbouring crowns occupy different amounts of the same planting bay.
        const spread=pit?.954+.058*sin(i*1.563):.996+.083*cos(i*2.412);
        m.scale(vec(spread,1,.999+.086*sin(i*1.978)));
        m.elements[4]=.023*sin(3.54*i)*m.elements[5];
        m.elements[6]=Math.sign(road-z)*m.elements[5]*((pit?.038:.105)+.031*cos(i*1.87))
      }
    }
    if(avenue){
      m.scale(vec(1+.091*sin(1.748*i),1+.042*cos(i*.718),1+.087*cos(1.119*i)));
      m.elements[4]=Math.sign(axis-x)*(.068+.059*sin(i*31.74)+.029*cos(i*1.53))*m.elements[5];
      m.elements[6]=.037*cos(i*4.381)*m.elements[5];
    }
    const wood=avenue?new T.Color(2.41,3.13,3.92):poplar?new T.Color(1.68,1.87,1.84):
          avenueGold?new T.Color(.91,1.06,1.25):
          eastWest&&!ging?new T.Color(1.46,1.54,1.38):
          willow?new T.Color(.83,.82,.71):new T.Color(1,1,1);
    wood.multiplyScalar(rand(.81,1.22));
    // Public paths under the bankside willows are pruned higher to clear the
    // footbridge approaches. Other trees retain their longer waterside sprays.
    const prune=willow&&atSpan?(Math.hypot(x+597.8,z-305.78)<1?1:
      Math.hypot(x+574.64,z-322.4)<8.2?2:0):0;
    // Preserve the high, narrow poplar crown and the low sweep of willows
    // even when these trees share a distant broadleaf silhouette.
    let crown=m;
    if(poplar||willow||ging){
      const w=avenue?.984:poplar?.88:willow?1.09:.87;
      crown=m.clone().scale(vec(w,poplar?.88:willow?1.11:1,w));
      crown.elements[13]+=(poplar?1.76:willow?-1.62:0)*h*tall/11;
    }
    if(westGold)return {x,z,variant:4,form,prune:0,q:2,far:0,m,crown:m.clone().scale(vec(.94,1,.94)),col,wood:wood.setRGB(.91,1.06,1.25)};
    return {x,z,variant,form,prune,q:variant<3?0:variant-2,far:cedar?1:0,m,crown,col,wood};
  });
  if(data.forest)plantingSites.set(data,{...plantingSites.get(data),trees});
  // Texture channels carry linear albedo; transparent texels are discarded in
  // the shadow/depth pass as well as for visible foliage.
  function surface(size,draw,repeat=false){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
    const ctx=canvas.getContext('2d');
    ctx.scale(size/512,size/512); draw(ctx);
    const t=new T.CanvasTexture(canvas);
    t.wrapS=t.wrapT=repeat?T.RepeatWrapping:T.ClampToEdgeWrapping;
    t.anisotropy=repeat?4:2;
    return t;
  }
  const barkTexture=surface(512,c=>{
    c.fillStyle='#968d7f';c.fillRect(0,0,512,512);
    for(let i=0;i<5000;i++){
      let x=rand(-5,517),y=rand(-135,512),v=rand(.08,.34),l=rand(5,132);
      c.strokeStyle=rnd()<.52?'rgba(46,39,35,'+v+')':'rgba(235,213,172,'+v+')';
      c.lineWidth=rand(.65,3.3);
      c.beginPath();c.moveTo(x,y);
      for(let k=1;k<6;k++)c.lineTo(x+=rand(-2.2,2.2),y+l*k/5);
      c.stroke();
    }
    for(let i=0;i<460;i++){
      const x=rand(0,512),y=rand(0,512);c.fillStyle=rnd()<.52?'rgba(51,41,31,.25)':'rgba(216,212,179,.22)';
      c.beginPath();c.ellipse(x,y,rand(1,9),rand(1,22),rand(-.32,.32),0,TAU);c.fill();
    }
  },true);
  // The CPU includes both levels in each transition band. In perspective,
  // complementary screen-door masks give every pixel to just one level.
  // Avoid blending and sorting the many overlapping transparent cutouts.
  const nearBand=[41,50],midBand=[114,149],endBand=[810,1000],step=3;
  const treeFocus={value:new V()},treeWind={value:new T.Vector2()};
  // A breeze moves world-east across the planting rows. Transform the
  // horizontal displacement back into the rotated, scaled instance axes.
  // UV.y is zero at each twig attachment, including the hanging willows.
  // Only the colour pass sways. The cached shadow silhouette stays at rest.
  const flutter=`
    if(treeWind.y>0.&&!isOrthographic){
      vec2 baseXZ=instanceMatrix[3].xz;
      float distFade=1.-smoothstep(44.,118.,distance(baseXZ,cameraPosition.xz));
      float phase=dot(baseXZ,vec2(.206,.105))-treeWind.x*1.38;
      float ripple=sin(dot(position,vec3(.97,1.33,.47))+phase*1.97-treeWind.x*.85);
      float gust=sin(phase+.29*position.y)*.73+sin(phase*.433+.76)*.38;
      float amount=treeWind.y*distFade*(.048+.952*leafTip)*(.48+.052*max(position.y,0.));
      vec2 drag=vec2(.047*gust+.017*ripple,.021*gust-.009*ripple)*amount;
      vec2 axisX=instanceMatrix[0].xz,axisZ=instanceMatrix[2].xz;
      transformed.x+=dot(axisX,drag)/max(.10,dot(axisX,axisX));
      transformed.z+=dot(axisZ,drag)/max(.10,dot(axisZ,axisZ));
      transformed.y+=amount*.012*ripple;
      vColor.rgb*=1.+amount*(.037*ripple+.022*gust);
    }`;
  const lodVertex=sharedStem=>`
    vTreeWeight=1.;
    if(treeFocus.z<.5){
      vec2 eye=isOrthographic?treeFocus.xy:cameraPosition.xz;
      float d=distance(instanceMatrix[3].xz,eye);
      float a=${sharedStem?'step('+((nearBand[0]+nearBand[1])*.5).toFixed(1)+',d)':'smoothstep('+nearBand[0]+'.,'+nearBand[1]+'.,d)'};
      float b=smoothstep(${midBand[0]}.,${midBand[1]}.,d);
      if(treeLevel<.5) vTreeWeight=1.-a;
      else if(treeLevel<1.5) vTreeWeight=a<1.?-a:1.-b;
      else vTreeWeight=b<1.?-b:1.-smoothstep(${endBand[0]}.,${endBand[1]}.,d);
    }`;
  const lodFragment=`
    if(abs(vTreeWeight)<1.){
      vec3 h=fract(gl_FragCoord.xyx*.1031);
      h+=dot(h,h.yzx+33.33);
      float t=fract((h.x+h.y)*h.z);
      if(vTreeWeight<0.?t<1.+vTreeWeight:t>=vTreeWeight) discard;
    }`;
  // The same atlas row must be applied to the aerial shadow and visible
  // crown. Its horizontal coordinate selects one of four viewing angles.
  function crownUV(s){
    s.vertexShader='attribute float crownRow;\n'+s.vertexShader.replace(
      '#include <uv_vertex>','#include <uv_vertex>\nvMapUv.y+=crownRow;')
  }
  function treeMaterial(m,transmission=0,sharedStem=false,atlas=false,sprays=false){
    m.customProgramCacheKey=()=>'forest-'+quality+'-'+transmission+'-'+sharedStem+'-'+atlas+'-'+sprays;
    m.onBeforeCompile=s=>{
      // Radial normals should not flip when seen beneath the leaf cards.
      if(transmission)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',
        T.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', ''));
      if(quality==='low')return;
      s.uniforms.treeFocus=treeFocus;
      // Avenue branches share their major forks. Change tessellation in
      // one frame rather than dithering small gaps in the pale trunks.
      s.vertexShader='uniform vec3 treeFocus; attribute float treeLevel; varying float vTreeWeight;\n'+
        s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+lodVertex(sharedStem));
      if(atlas){
        crownUV(s);
        // The plan-view card closes the top of the crown when looking
        // down. Keep it inside the silhouette at a pedestrian's eye level.
        s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`
          if(!isOrthographic&&position.y>1.&&position.y<12.)transformed.xz*=.35;
          #include <project_vertex>`)
      }else if(transmission){
        s.uniforms.treeWind=treeWind;
        s.vertexShader='uniform vec2 treeWind;\n'+s.vertexShader.replace(
          '#include <project_vertex>','float leafTip='+(sprays?'fract(uv.y*2.)':'uv.y')+';\n'+flutter+'\n#include <project_vertex>')
      }else if(sharedStem){
        // Keep the dark foot of the trunk fixed but vary the scars and
        // lenticels from tree to tree, even within the same growth habit.
        s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`
          #include <uv_vertex>
          float turn=fract(dot(instanceMatrix[3].xz,vec2(.431,.173)));
          vMapUv.x+=turn+.041*position.y*(turn-.5);
          vMapUv.y+=.64*(turn-.5)*fract(uv.y)*(1.-fract(uv.y));`)
      }
      s.fragmentShader='varying float vTreeWeight;\n'+
        s.fragmentShader.replace('#include <alphatest_fragment>','#include <alphatest_fragment>\n'+lodFragment);
      // Apply forward scattering to the already shadowed sun, so backlit
      // edges glow without lighting up whole trees inside a building shadow.
      if(transmission)s.fragmentShader=s.fragmentShader.replace('#include <lights_lambert_pars_fragment>',
        T.ShaderChunk.lights_lambert_pars_fragment.replace('vec3 irradiance = dotNL * directLight.color;',`
          float back=saturate(-dot(geometryNormal,directLight.direction));
          float alignSun=saturate(-dot(geometryViewDir,directLight.direction));
          float through=${transmission.toFixed(2)}*(.28+.72*back)*(.12+.88*pow4(alignSun));
          vec3 irradiance=directLight.color*(dotNL+vec3(1.06,1.,.72)*through);`));
    };
    return m
  }
  const bark=treeMaterial(new T.MeshLambertMaterial({map:barkTexture,color:0x846f5e,vertexColors:true,side:T.DoubleSide}));
  function ink(v,w=1){return 'rgb('+Math.min(255,Math.round(v*w))+','+Math.min(255,Math.round(v))+','+Math.min(255,Math.round(v*.91))+')'}
  function stem(c,x,y,X,Y,w,v){
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;
    c.strokeStyle=ink(v,1.22);c.stroke();
  }
  // Branch cutouts for broadleaf and evergreen species. Pairs of elliptical
  // leaves are arranged along short petioles with smaller tips at each end.
  function sprig(c,con,kind=0,habit=-1){
    const open=habit>=0;
    function blade(x,y,a,l,v){
      if(kind===2){
        // Ginkgo leaf fan with two distinct lobes and a fine central cleft.
        const u=cos(a)*l*1.25,t=sin(a)*l*1.25;
        const px=(b,r)=>x+b*u-r*t,py=(b,r)=>y+b*t+r*u;
        stem(c,x,y,px(.35,0),py(.35,0),.82,v*.66);
        c.beginPath();c.moveTo(px(.25,0),py(.25,0));
        c.bezierCurveTo(px(.47,.049),py(.47,.049),px(.57,.45),py(.57,.45),px(.80,.541),py(.80,.541));
        c.bezierCurveTo(px(1,.418),py(1,.418),px(1.13,.117),py(1.13,.117),px(1,.044),py(1,.044));
        c.lineTo(px(.829,0),py(.829,0));c.lineTo(px(1.025,-.036),py(1.025,-.036));
        c.bezierCurveTo(px(1.037,-.223),py(1.037,-.223),px(.98,-.444),py(.98,-.444),px(.79,-.528),py(.79,-.528));
        c.bezierCurveTo(px(.60,-.395),py(.60,-.395),px(.46,-.08),py(.46,-.08),px(.25,0),py(.25,0));
        c.fillStyle=ink(v,rand(.91,1.11));c.fill();
        if(l>20)for(let k of [-1,1])stem(c,px(.32,0),py(.32,0),px(.885,.297*k),py(.885,.297*k),.77,v*1.24);
        return
      }
      if(kind===4){
        const u=cos(a)*l,t=sin(a)*l;
        c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x-.238*t,y+.238*u,x+.38*u-.53*t,y+.38*t+.53*u,x+u,y+t);
        c.bezierCurveTo(x+.5*u+.51*t,y+.5*t-.51*u,x+.184*t,y-.184*u,x,y);
        c.fillStyle=ink(v,rand(.94,1.12));c.fill();return
      }
      const u=cos(a)*l,t=sin(a)*l,k=rand(.18,.34);
      c.beginPath();c.moveTo(x,y);
      c.bezierCurveTo(x+.31*u-k*t,y+.31*t+k*u,x+.77*u-.88*k*t,y+.77*t+.88*k*u,x+u,y+t);
      c.bezierCurveTo(x+.66*u+k*t,y+.66*t-k*u,x+.32*u+k*t,y+.32*t-k*u,x,y);
      c.fillStyle=ink(v,rand(.86,1.07));c.fill();
      if(l>15)stem(c,x,y,x+u*.81,y+t*.81,.66,v*1.26);
    }
    c.lineCap='round';
    const tiers=open?12+habit:15;
    for(let j=0;j<tiers;j++){
      const p=j/tiers,sign=j%2?1:-1;
      const x=255-15*p,y=468-295*p;
      const spread=open?rand(.64,1.13):1;
      const ex=x+sign*(30+Math.sin((p*.91+.08)*Math.PI)*rand(130,166))*spread,ey=y-rand(57,94);
      stem(c,254,476,x,y,3.8-2.7*p,54);
      stem(c,x,y,ex,ey,2.6-1.25*p,68);
      const count=open?6:8;
      for(let u=0;u<count;u++){
        const v=(u+1)/count;
        let x1=x+(ex-x)*v,y1=y+(ey-y)*v;
        const f=u%2?1:-1,s=sign*rand(.3,1.1);
        let x2=x1+s*rand(15,40),y2=y1-f*rand(24,62);
        if(j>11)y2-=35;
        const A=Math.atan2(y2-y1,x2-x1);
        stem(c,x1,y1,x2,y2,1.22,74);
        let k=rand(135,215);
        const leaves=con?29:open?Math.floor(rand(4,10)):10;
        for(let l=0;l<leaves;l++){
          const z=rnd(),a=A+(l%2?1:-1)*rand(.37,1.58),h=x1+z*(x2-x1),d=y1+z*(y2-y1);
          if(con){
            const len=rand(7,28);
            stem(c,h,d,h+cos(a)*len,d+sin(a)*len,rand(1,3.3),k*rand(.59,1.47));
          }else{
            // Thin whole runs of the generic broadleaf spray, leaving
            // larger gaps by the forks than at the tips.
            const coarser=kind===0||kind===4;
            const scale=coarser?((j*7+u*13)%17<3?.57:.971):1;
            blade(h,d,a,rand(10,open?23:26)*scale,k*rand(.6,1.43))
          }
        }
      }
    }
  }
  // At intermediate distances use denser leaf groups to maintain alpha coverage
  // after mipmapping. The backlit tonal variation is painted at cluster scale.
  function pendant(c){
    // In the hanging geometry positive V points down. Each twig starts at
    // the bottom of the image and tapers to a single narrow lanceolate leaf.
    for(let j=0;j<13;j++){
      const x0=rand(114,398),start=rand(458,502),span=rand(312,461),bend=rand(-72,72);
      const dx=rand(-27,27),a0=rnd()*TAU;
      let X=x0,Y=start;
      for(let i=1;i<=35;i++){
        const t=i/35,x=x0+t*bend+dx*sin(t*5.14+a0),y=start-span*t;
        stem(c,X,Y,x,y,2.1-.94*t,84+67*t);
        for(let sign of [-1,1]){
          const r=sign*rand(14,51)*(1-.49*t),h=rand(8,23);
          const u=x+r,w=y-h,l=rand(.14,.34);
          c.beginPath();c.moveTo(x,y);
          c.bezierCurveTo(x+r*.31,y-h*.16+l*h,x+r*.41,y-h*.11,u,w);
          c.bezierCurveTo(x+r*.51,y-h*.75,x+r*.39,y-h*.61,x,y);
          c.fillStyle=ink(rand(97,251)*(.8+.4*t),rand(.86,1.07));c.fill()
        }
        X=x;Y=y
      }
    }
  }
  function cluster(c,con,far,kind){
    if(!far){if(kind===3)pendant(c);else sprig(c,con,kind);return}
    let lobes=[];
    const n=con?66:49;
    for(let i=0;i<n;i++){
      const f=(i+.5)/n, a=2.399*i, y=423-358*f;
      let r=con?(1-f*.94)*173:Math.sqrt(1-Math.pow(2*f-1,2))*145;
      const x=256+cos(a)*r*rand(.64,1.08);
      const w=con?24+(1-f)*35:rand(44,73);
      lobes.push([x,y,w,con?rand(17,30):w*rand(.69,.91),.78+.17*sin(a)+f*.22]);
      stem(c,256,y+39,x,y,2.5,64);
    }
    lobes.sort((a,b)=>a[4]-b[4]);
    for(const [x,y,w,h,intensity] of lobes){
      for(let j=0;j<210;j++){
        const a=rnd()*TAU,r=Math.sqrt(rnd()),X=x+cos(a)*r*w,Y=y+sin(a)*r*h;
        if(X<10||X>502||Y<8||Y>504)continue;
        c.fillStyle=ink(rand(105,243)*intensity*(1-(Y-y)/h*.21),rand(.89,1.08));
        c.beginPath();c.ellipse(X,Y,rand(2.9,7),rand(1.6,5),rnd()*TAU,0,TAU);c.fill()
      }
    }
  }
  function leaves(con,far,kind=0){
    const m=new T.MeshLambertMaterial({
      map:surface(far||kind===2||kind===3?512:384,c=>cluster(c,con,far,kind)),color:0xffffff,
      vertexColors:true,side:T.DoubleSide,alphaTest:far?.27:kind===3?.205:kind===2?.30:.33,shadowSide:T.DoubleSide
    });
    return treeMaterial(m,con?.13:kind===2?.29:.42);
  }
  const foliage=[leaves(false,false),leaves(true,false)],distant=[leaves(false,true),leaves(true,true)];

  foliage.push(leaves(false,false,2),leaves(false,false,3),leaves(false,false,4));
  function builder(forks,bend=false,sprays=false,habit=0){
    const a=[],n=[],c=[],uv=[],idx=[];
    function add(p,q,s,t,v){
      a.push(p.x,p.y,p.z);n.push(q.x,q.y,q.z);uv.push(s,t);c.push(v,v,v);return a.length/3-1
    }
    function tube(path,radii,N,poplar=false){
      if(forks&&radii[0]>.067)forks.push([path,radii[0]]);
      let U,len=0,offset=rnd(),i=0;
      for(const p of path){
        let t=path[Math.min(i+1,path.length-1)].clone().sub(path[Math.max(i-1,0)]).normalize();
        if(i)len+=p.distanceTo(path[i-1]);
        if(!U)U=Math.abs(t.x)<.88?vec(1,0,0):vec(0,0,1);
        U.addScaledVector(t,-U.dot(t)).normalize();
        const B=new V().crossVectors(t,U).normalize();
        const lo=Math.max(i-1,0),hi=Math.min(i+1,path.length-1);
        const slope=Math.min(.57,(radii[lo]-radii[hi])/Math.max(.03,path[lo].distanceTo(path[hi])));
        const base=Math.max(0,1-p.y/.77);
        const foot=radii[i]>.165?base*base:0;
        for(let j=0;j<=N;j++){
          const theta=j*TAU/N,q=U.clone().multiplyScalar(cos(theta)).addScaledVector(B,sin(theta));
          const rib=poplar?.063*cos(theta*5+p.y*.53)*Math.exp(-p.y*.87):0;
          const radius=radii[i]*(1+.055*sin(theta*3.0+i*.81)+rib+
            foot*(.094*cos(theta*5+offset*5.37)+.061*sin(theta*3-.72)));
          const point=p.clone().addScaledVector(q,radius);
          q.addScaledVector(t,slope).normalize();
          const contact=.53+.47*Math.min(1,Math.max(0,point.y)*2.36);
          const w=add(point,q,
              offset+j/N,poplar?Math.max(.003,Math.min(.995,p.y*.094)):len*.54,
              contact*(poplar?Math.min(1,.40+.222*p.y)*(.56+.44*Math.min(1,radii[i]*5.75)):Math.min(1,.65+.32*p.y)));
          if(j&&i)idx.push(w-N-2,w-N-1,w,w-N-2,w,w-1);
        }
        i++;
      }
    }
    function patch(center,u,v,shade,normal,curve=.31){
      const base=a.length/3;
      // Bend the existing two triangles about their shared edge. Opposite
      // offsets at the lower corners leave the attachment point in place.
      const hash=Math.imul(base/4+117,0x92d68ca3)>>>0;
      // Slight hue shifts follow whole sprays and their light-facing tips.
      // Bake these into the regular vertex colours for both visible LODs.
      const hue=habit?((hash>>>9)&255)/255-.5:0;
      const curl=bend?new V().crossVectors(u,v).normalize()
        .multiplyScalar(v.length()*(.053+.047*(hash%31)/30)*(hash&32768?1:-1)):null;
      for(const [h,k]of [[-1,-1],[1,-1],[1,1],[-1,1]]){
        const p=center.clone().addScaledVector(u,h*.5).addScaledVector(v,k*.5);
        if(curl)p.addScaledVector(curl,h*k);
        const q=normal.clone().addScaledVector(p.clone().sub(center),curve).normalize();
        const s=sprays?.25*((hash>>>31)*2+1+h*.997):(1+h)/2;
        const t=sprays?.25*(((hash>>>28)&1)*2+1+k*.997):(1+k)/2;
        add(p,q,s,t,shade*(1+k*(bend?.137:.084)));
        if(habit){
          const warm=hue+.085*k;
          c[c.length-3]*=1+warm*(habit===1?.25:.135);
          c[c.length-2]*=1-warm*(habit===1?.021:.26);
          c[c.length-1]*=1-warm*.345
        }
      }
      idx.push(base,base+1,base+2,base,base+2,base+3);
    }
    function finalize(){
      const g=new T.BufferGeometry();
      for(const [key,p,k] of [['position',a,3],['normal',n,3],['uv',uv,2],['color',c,3]])
        g.setAttribute(key,new T.Float32BufferAttribute(p,k));
      g.setIndex(idx);g.computeBoundingSphere();return g;
    }
    return {tube,patch,finalize}
  }
  // White poplars have dark fissured bases, lighter upper bark and old
  // branch scars. This map spans the entire bole rather than repeating at
  // short vertical intervals. U is offset on every branch.
  function poplarTexture(c){
    c.fillStyle='#b8afa1';c.fillRect(0,0,512,512);
    for(let j=0;j<1820;j++){
      const x=rnd()*512,y=rnd()*512;
      c.fillStyle=rnd()<.49?'rgba(72,61,47,.18)':'rgba(241,233,210,.24)';
      c.beginPath();c.ellipse(x,y,rand(.8,7.4),rand(.36,3.31),rand(-.24,.24),0,TAU);c.fill()
    }
    // Fissures break up and thin towards the smooth upper bark.
    for(let j=0;j<740;j++){
      let x=rnd()*512,y=rand(252,541),old=Math.max(.14,(y-249)/260);
      const n=Math.floor(rand(3,9)),w=rand(.68,4.8)*old;
      for(let k=0;k<n;k++){
        const X=x+rand(-4.3,4.3),Y=y-rand(1,6.8);
        c.strokeStyle='rgba(252,237,212,.34)';c.lineWidth=w*.73;
        c.beginPath();c.moveTo(x+w*.81,y);c.lineTo(X+w*.81,Y);c.stroke();
        c.strokeStyle='rgba(41,33,27,'+(.19+.52*old)+')';c.lineWidth=w*(1-.69*k/n);
        c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
        x=X;y=Y
      }
    }
    // Vertical texture coordinates span the full tree. Short, broad
    // strokes here give lenticels and old pruning wounds their true aspect.
    for(let j=0;j<324;j++){
      const x=rand(-4,516),y=rand(331,516),h=rand(2.1,13.5);
      const r=rand(2.3,8.1),a=x+rand(-8.6,8.6),b=a+rand(-9.1,9.1);
      c.fillStyle='rgba(33,29,23,'+rand(.41,.85)+')';
      c.beginPath();c.moveTo(x,y);c.lineTo(a-r,y-h*.46);
      c.lineTo(b,y-h);c.lineTo(a+r,y-h*.42);c.fill();
      c.strokeStyle='rgba(234,207,184,.66)';c.lineWidth=1.32;
      c.beginPath();c.moveTo(x+r*.6,y);c.lineTo(a+r*1.28,y-h*.39);c.stroke()
    }
    for(let j=0;j<266;j++){
      const x=rnd()*512,y=rand(35,442),w=j<14?rand(8,15):rand(1.2,6.2);
      c.beginPath();c.ellipse(x,y+.31,w*1.71,.121*w,0,0,TAU);
      c.fillStyle='rgba(246,225,198,.6)';c.fill();
      c.beginPath();c.moveTo(x-w*1.82,y);
      c.quadraticCurveTo(x,y-w*.236,x+w*1.82,y);
      c.quadraticCurveTo(x,y+w*.154,x-w*1.82,y);
      c.fillStyle=j<14?'#594d40':'#776658';c.fill();
      if(j<14)stem(c,x-w*.55,y-.3,x+w*.58,y-.3,w*.081,47)
    }
    for(let j=0;j<22;j++){
      const x=rand(6,506),y=rand(169,468),w=rand(14,36);
      for(const [k,v] of [[1,'#d2bfa4'],[.94,'#372e28'],[.59,'#69584b'],[.36,'#433830']]){
        c.fillStyle=v;c.beginPath();c.moveTo(x-k*w,y);
        c.quadraticCurveTo(x,y-.28*k*w,x+k*w,y);
        c.quadraticCurveTo(x-w*.097,y+.197*k*w,x-k*w,y);c.fill()
      }
    }
  }
  // Mixed lengths, gaps between twig forks and occasional silvery leaf
  // undersides keep the screen of foliage porous in direct and shadow views.
  function poplarSpray(c,habit=-1){
    c.lineCap='round';
    const open=habit>=0,tiers=open?10+(habit%3):12;
    for(let k=0;k<tiers;k++){
      const f=k/tiers,sign=k%2?1:-1;
      let x=251+f*14,y=476-f*301;
      const endX=x+sign*(39+134*sin(Math.PI*(f*.92+.075)))*rand(.66,1.16);
      const endY=y-rand(82,151),tone=rand(.78,1.14);
      stem(c,253,497,x,y,3.74-2.17*f,53);
      for(let j=1;j<=6;j++){
        const t=j/6,X=251+f*14+(endX-251-f*14)*t,Y=476-f*301+(endY-476+f*301)*t*t;
        stem(c,x,y,X,Y,2.18-1.23*t,66);
        const ex=X+sign*rand(18,42),ey=Y+(j%2?1:-1)*rand(20,52);
        stem(c,X,Y,ex,ey,1.27,68);
        const dir=Math.atan2(ey-Y,ex-X);
        const count=open?Math.floor(rand(5,10)):10;
        for(let l=0;l<count;l++){
          const p=rand(.06,1),a=dir+(l%2?1:-1)*rand(.16,1.95);
          const len=rand(12,open?27:30),u=len*cos(a),v=len*sin(a);
          const ax=X+(ex-X)*p,ay=Y+(ey-Y)*p,value=tone*rand(129,232);
          c.beginPath();c.moveTo(ax,ay);
          c.bezierCurveTo(ax-.414*v,ay+.414*u,ax+.42*u-.53*v,ay+.42*v+.53*u,ax+u,ay+v);
          c.bezierCurveTo(ax+.32*u+.522*v,ay+.32*v-.522*u,ax+.398*v,ay-.398*u,ax,ay);
          c.fillStyle=ink(value,rand(.84,1.12));c.fill();
          if(l%3===0)stem(c,ax,ay,ax+u*.77,ay+v*.77,.85,value*1.23)
        }
        x=X;y=Y
      }
    }
  }
  // Follow the actual segments of the trunk. The analytic curve can lie
  // outside its narrow upper sections when the mesh uses fewer rings.
  function onLeader(rings,y){
    let j=1;
    while(j<rings.length-1&&rings[j].y<y)j++;
    const p=rings[j-1],q=rings[j];
    return p.clone().lerp(q,Math.min(1,Math.max(0,(y-p.y)/(q.y-p.y))))
  }
  // Each scaffold bends out of the leader, then turns upwards and splits.
  // Use the same scaffold parameters at both distances, so the trunk and
  // main forks hold still while individual twigs give way to leaf clusters.
  function avenueTree(form,near,wood,leaves){
    const seed0=seed;
    seed=1733+form*2147;
    const span=[0,1.04,.89,1.12][form],lift=[0,0,.29,-.23][form];
    const axis=y=>{
      const high=Math.max(0,y-3.4);
      return vec(.059*(sin(y*1.229+form)-sin(form))+.0067*high*high*sin(form*2.193),y,
        .066*(cos(y*.838+form*2)-cos(form*2))+.027*high*sin(y*.76+form))
    };
    const heights=near?[-.07,.11,.45,1.35,2.4,3.48,4.54,5.75,7.08,8.35,9.46,10.31]:
      [-.07,.45,2.4,4.54,7.08,9.46,10.31];
    const radii=near?[.427,.347,.269,.249,.223,.197,.173,.147,.116,.08,.048,.013]:
      [.385,.266,.222,.172,.116,.05,.013];
    const trunk=heights.map(axis);
    wood.tube(trunk,radii,near?13:6,true);
    if(near){
      for(let j=0;j<6;j++){
        const a=j*TAU/6+rand(-.29,.29),rise=.064*sin(a*2.8+form);
        const curl=.284*sin(a*3.32),reach=rand(.541,.802),width=rand(.81,1.14);
        const shoulder=radial(a+curl,.418,.032+rise*.42);
        wood.tube([onLeader(trunk,.498+rise*2),radial(a,.254,.138+rise),
          shoulder,radial(a+curl*1.41,reach,-.081)],
          [.154*width,.135*width,.076*width,.021],6,true);
        if(j%2)wood.tube([shoulder,radial(a+curl+.241,.524,.001),
          radial(a+curl+.353,reach+.084,-.059)],[.051,.03,.012],4,true)
      }
      // Old pruning cuts leave a swollen collar and a small end face.
      for(let j=0;j<3;j++){
        const a=j*2.396+form,y=1.12+j*.678+rand(-.13,.13);
        const p=onLeader(trunk,y),w=rand(.063,.084),r=.31-.03*y;
        wood.tube([p,p.clone().add(radial(a,r-.033,.061)),p.clone().add(radial(a,r+.019,.085)),
          p.clone().add(radial(a,r+.022,.086))],[w,w*1.119,w*.74,.002],7,true)
      }
    }
    function fan(at,direction,size,tone,num){
      const d=direction.clone().normalize(),U=vec(d.z,0,-d.x).normalize(),V0=new V().crossVectors(U,d);
      const phase=rand(-1.1,1.1);
      for(let j=0;j<num;j++){
        const a=phase+j*2.13,side=U.clone().multiplyScalar(cos(a)).addScaledVector(V0,sin(a));
        const along=d.clone().addScaledVector(U,rand(-.38,.38)).addScaledVector(V0,rand(-.48,.48))
          .normalize().multiplyScalar(size*rand(.84,1.21)*(near?.926:1));
        const center=at.clone().addScaledVector(along,near?.449:.286)
          .addScaledVector(side,rand(-.21,.21)*(near?.053:1));
        const normal=vec(center.x,.68+(center.y-6.8)*.657,center.z).addScaledVector(side,.41).normalize();
        const edge=Math.min(1,Math.hypot(center.x,center.z)*.355);
        leaves.patch(center,side.multiplyScalar(size*rand(.911,1.193)),along,
          tone*(.745+edge*.272)*rand(.91,1.184),normal)
      }
    }
    const count=20+form;
    for(let i=0;i<count;i++){
      seed=55483+form*30537+i*945941;
      const f=i/count,a=i*2.399963+form+rand(-.63,.63);
      const y=2.31+lift+f*6.94+rand(-.211,.211)+.14*sin(f*16+form),p=onLeader(trunk,y);
      // A long secondary leader occasionally overtops the lower branches.
      // On the more shaded flank the neighbouring shoots are shorter.
      const leader=i===form+1||i===10+form;
      const l=(1.27+1.801*sin(Math.PI*(f*.965+.031)))*rand(.791,1.143)*span*
        (leader?.765:1+.112*cos(a-form*2.72));
      const h=rand(2.08,3.86)*(1-.71*f)*(leader?1.488:1),bend=rand(-.407,.407);
      const part=(t,v,k)=>p.clone().add(radial(a+k,l*t,h*v));
      const elbow=.346+.098*sin(i*3.183+form);
      const b=part(.256,elbow*.47,bend),c=part(.546,elbow,bend*.67),
        e=part(.882,.687+.064*cos(i*3.467),-bend*.17),q=part(1,1,0);
      const w=(.106-.073*f)*rand(.79,1.14)*(leader?1.351:1);
      wood.tube(near?[p,b,c,e,q]:[p,c,q],near?[w,w*.896,w*.60,w*.32,.011]:[w,w*.606,.014],near?6:3,true);
      const tint=.772+f*.411;
      if(!near){
        const dir=q.clone().sub(c);
        for(let j=0;j<3;j++){
          const turn=(j-1)*(-1)**i;
          const out=dir.clone().add(radial(a+turn*1.448,turn?.771:.19,.133));
          fan(c.clone().lerp(q,.323+j*.246),out,rand(2.63,3.34),tint,1)
        }
        continue
      }
      for(let j=0;j<4;j++){
        const sign=j%2?1:-1,base=j<2?c.clone().lerp(e,j*.51):e.clone().lerp(q,(j-2)*.58);
        const dir=a+sign*rand(.557,1.648);
        const reach=rand(.459,1.178),rise=rand(j===0?-.34:.132,1.014)*(1-.31*f);
        const fork=base.clone().add(radial(dir-.16*sign,reach*.54,rise*.36));
        const tip=base.clone().add(radial(dir,reach,rise));
        wood.tube([base,fork,tip],[w*.39,w*.243,.006],3,true);
        fan(tip,tip.clone().sub(fork),rand(1.308,1.863),tint,2);
        if(j===1||j===2){
          const twig=radial(dir-sign*1.13,rand(.371,.826),rand(-.264,.667));
          wood.tube([fork,fork.clone().add(twig)],[w*.182,.004],3,true);
          fan(fork.clone().addScaledVector(twig,.834),twig,rand(1.16,1.567),tint*.944,1)
        }
      }
      fan(q,q.clone().sub(e),rand(1.39,1.738),tint,2)
    }
    for(let i=0;i<6;i++)fan(onLeader(trunk,9.685),radial(i*TAU/6,.66,1),near?1.68:2.21,1.145,near?3:1);
    seed=seed0
  }
  // Three ginkgo habits using short, fan-shaped sprays. Keep major forks
  // coincident across detail levels and distribute growth in uneven tiers.
  function ginkgoTree(form,near,wood,leaves){
    const original=seed;
    seed=4219*form;
    const axis=y=>vec(.068*(sin(1.23*y+form)-sin(form))+y*y*.0027*cos(form*3),y,
      .069*(sin(.76*y+form)-sin(form))+y*y*.0029*sin(form));
    const ys=near?[-.08,.15,.44,1.35,2.47,3.55,4.62,5.86,7.32,8.83,10.24]:
      [-.08,.44,2.47,4.62,7.32,8.83,10.24];
    const trunk=ys.map(axis);
    wood.tube(trunk,near?[.366,.295,.25,.225,.206,.18,.152,.137,.101,.061,.016]:
      [.355,.255,.206,.15,.102,.06,.016],near?12:6);
    if(near)for(let j=0;j<5;j++){
      const a=j*TAU/5+rand(-.18,.18);
      const weight=.93+.157*sin(j*2.94+form);
      wood.tube([onLeader(trunk,.436+.126*cos(a*2)),radial(a,.228,.113),
        radial(a+.15,.293,.039),radial(a+.29,.452+.052*sin(a*4),-.072)],
        [.107*weight,.116*weight,.063*weight,.019],5)
    }
    function tuft(at,angle,rise,span,tone,count){
      const d=radial(angle,1,rise).normalize(),side=radial(angle+Math.PI/2,1,0);
      const up=new V().crossVectors(side,d).normalize(),phase=rand(-.7,.7);
      for(let j=0;j<count;j++){
        const b=j*Math.PI/count+phase;
        const e=side.clone().multiplyScalar(cos(b)).addScaledVector(up,sin(b));
        const f=d.clone().addScaledVector(side,rand(-.42,.42)).addScaledVector(up,rand(-.41,.41));
        if(near)f.normalize().multiplyScalar(.959);
        const where=at.clone().addScaledVector(f,span*(near?.418:.27))
          .addScaledVector(e,rand(-.17,.17)*(near?.062:1));
        const n=vec(where.x,.52+(where.y-6.7)*.53,where.z).addScaledVector(e,near?.49:.85).normalize();
        leaves.patch(where,e.multiplyScalar(span*rand(.86,1.21)*(near?.946:1)),f.multiplyScalar(span),
          tone*rand(.89,1.18),n)
      }
    }
    const count=21+form;
    for(let j=0;j<count;j++){
      seed=93412+1895641*j+11143*form;
      const t=j/count,y=2.558+t*6.69+rand(-.197,.197)+.105*sin(19*t),a=j*2.3999+form+rand(-.591,.591);
      const p=onLeader(trunk,y),bend=rand(-.35,.35);
      const spread=form===1?1-t**1.76:form===2?.84+.22*sin(5.1*t)-.61*t**2:1.13-.87*t;
      const width=(.32+3.04*spread)*rand(.76,1.139)*(1+.117*sin(a+form*1.87));
      const rise=(.55+rand(1.27,2.82)*(1-t))*(j===form+2?1.34:1);
      const part=(u,v,b)=>p.clone().add(radial(a+b,width*u,rise*v));
      const elbow=.439+.112*cos(2.71*j+form);
      const b=part(.27,elbow*.57,bend*.71),c=part(.586,elbow,bend),
        e=part(.844,.714+.061*sin(1.73*j),bend*.48),tip=part(1,1,0);
      const R=(.114-.073*t)*rand(.71,1.18),value=rand(.73,1.11)*(.79+.294*t);
      wood.tube(near?[p,b,c,e,tip]:[p,c,tip],near?[R,.86*R,.616*R,.318*R,.012]:[R,R*.616,.014],near?6:3);
      if(!near){
        tuft(c.clone().lerp(tip,.265),a+.621,.873,rand(2.52,3.22),value*.93,2);
        tuft(c.clone().lerp(tip,.71),a-.472,1.33,rand(2.48,3.22),value*1.043,2);
        continue
      }
      for(let k=0;k<5;k++){
        const side=k%2?1:-1,dir=a+side*rand(.63,1.77);
        // A straight chord from c to tip misses the elbow by up to a
        // branch diameter. Start each subsidiary on its actual segment.
        const base=k===0?b.clone().lerp(c,.43):k<=2?c.clone().lerp(e,(k-1)*.51):
          e.clone().lerp(tip,(k-3)*.57);
        const reach=rand(.44,1.027),lift=rand(.31,1.03)*(1-.36*t);
        const joint=base.clone().add(radial(dir+.2*side,reach*.57,.34*lift));
        const end=base.clone().add(radial(dir,reach,lift));
        wood.tube([base,joint,end],[R*.384,R*.245,.005],3);
        tuft(end,dir,rand(.37,1.62),rand(1.17,1.85),value,2);
        if(k===1||k===3)tuft(joint,dir-side*1.32,rand(-.48,.31),1.36,value*.87,1)
      }
      tuft(tip,a,1.13,1.73,value*1.15,2)
    }
    for(let j=0;j<6;j++)tuft(onLeader(trunk,9.54),j*TAU/6,1.65,near?1.66:2.02,1.154,near?2:1);
    seed=original
  }
  const batches=[];
  const crownWidth=12,crownHeight=12.75,crownBase=.084;
  function batch(variant,lod,clearance=.76,atlas=null){
    const con=variant===3,ging=variant===4,willow=variant===5,pop=variant===6, near=lod===0, far=lod===2;
    const forks=lod===1||near&&(variant===1||variant===2)?[]:null;
    const wood=builder(forks),leaves=builder(null,near&&!con&&!willow,near&&variant>=7,variant>=10?2:variant>=7?1:0);
    const vertical=vec(0,1,0),skew=rand(-.43,.43),curve=rand(.18,.46);
    const spine=y=>vec(willow?skew*y*.25+.34*sin(y*.49):ging||pop?.07*sin(y*.51):con?.08*sin(y*.32):skew*y*.12+.13*sin(y*1.03),y,
                        con?-.08*sin(y*.43):ging||pop?.048*cos(y*.62):.09*sin(y*1.3)-curve*y*.08);
    if(atlas){
      // At the start of the distant blend the bole is only a few pixels
      // wide. Use a tapered triangular section to offset the extra overlap.
      wood.tube([vec(0,-.04,0),vec(0,4.45,0)],[.272,.151],3);
      for(let j=0;j<3;j++){
        const a=j*Math.PI/3;
        leaves.patch(vec(0,crownBase+crownHeight*.5,0),radial(a,crownWidth,0),
          vertical.clone().multiplyScalar(crownHeight),1.035,vertical,.141)
      }
      leaves.patch(vec(0,7.58,0),vec(crownWidth*.812,-.49,0),vec(0,.28,crownWidth*.812),1.025,vertical,.16)
    }else if(variant>=10){
      ginkgoTree(variant-9,near,wood,leaves)
    }else if(variant>=7){
      avenueTree(variant-6,near,wood,leaves)
    }else if(far){
      wood.tube([vec(0,0,0),vec(0,6.1,0)],[.246,.09],4);
      // Crossed irregular leaf-cluster impostors, plus a sloping top for overhead views.
      for(let f=0;f<3;f++){
        const angle=f*Math.PI/3;
        leaves.patch(vec(0,con?6.12:6.94,0),radial(angle,con?10.3:9.56,0),
          radial(angle+1.57,(f-1)*.94,con?11.4:9.28),1.13,vec(0,1,0));
      }
      if(!con)leaves.patch(vec(.12,8.5,.19),vec(8.9,-.63,0),vec(0,.33,8.65),1.03,vec(0,1,0));
    } else {
      const heights=near?[-.09,.24,1.1,2.22,3.36,4.82,6.14,7.27,8.61,9.72]:[-.1,2.65,5.75,9.2];
      const radii=near?[.406,.289,.245,.231,.188,.156,.128,.092,.062,.029]:[.296,.196,.113,.024];
      const trunk=heights.map(spine),anchor=y=>onLeader(trunk,y);
      wood.tube(trunk,radii.map(v=>v*(ging?.91:willow?1.31:pop?.92:1)),near?10:5);
      if(near)for(let i=0;i<5;i++){
        const a=i*TAU/5+rand(-.3,.3);
        wood.tube([spine(.36),radial(a,.27,.137),radial(a,rand(.46,.76),-.015)],[.149,.127,.038],5)
      }
      function spray(base,direction,size,num,shade){
        const d=direction.clone().normalize();
        let side=new V().crossVectors(d,Math.abs(d.y)>.94?vec(1,0,0):vertical).normalize();
        const up=new V().crossVectors(side,d).normalize();
        const off=rand(-.64,.64);
        for(let i=0;i<num;i++){
          const angle=off+i*Math.PI/num;
          const ext=d.clone().addScaledVector(up,rand(-.36,.36)).addScaledVector(side,rand(-.31,.31)).normalize();
          const along=ext.clone().multiplyScalar(size*rand(.86,1.13));
          const across=side.clone().multiplyScalar(cos(angle)).addScaledVector(up,sin(angle)).normalize()
              .multiplyScalar(size*rand(.91,1.24)*(con?.88:1.05));
          const center=base.clone().addScaledVector(along,near&&!con?.399:.295);
          const n=vec(center.x*.23,.50+(center.y-6.22)*.15,center.z*.23).normalize();
          leaves.patch(center,across,along,shade*rand(.89,1.21),n)
        }
      }
      if(willow){
        const count=near?19:13;
        for(let i=0;i<count;i++){
          const f=i/count,a=i*2.39996+rand(-.25,.25),y=1.96+f*5.79;
          const h=y+rand(2.3,3.17)-.48*f,len=(1.09+3.01*(1-f**1.78))*rand(.81,1.11);
          const p=anchor(y),elbow=p.clone().add(radial(a+rand(-.31,.31),len*.42,(h-y)*.77));
          const q=p.clone().add(radial(a,len,h-y));
          const w=.142-.09*f;
          wood.tube([p,elbow,q],[w,w*.73,.027],near?6:3);
          const n=near?5:3;
          for(let j=0;j<n;j++){
            const b=a+(j%2===1?-1:1)*rand(.45,1.46),t=(j+.8)/n;
            const base=elbow.clone().lerp(q,t),tip=base.clone().add(radial(b,rand(.44,1.04),rand(-.21,.53)));
            if(near)wood.tube([base,tip],[.029,.008],3);
            const width=near?rand(1.1,1.96):rand(2.14,2.61);
            const length=Math.min(Math.max(.65,tip.y-clearance),rand(2.45,5.4)*(1-.47*f));
            const normal=vec(tip.x,.93+f,tip.z).normalize();
            for(let k=0;k<2;k++){
              const down=radial(a+k*.37,rand(.17,.76),-length*(k===0?1:.78));
              const u=radial(a+1.57+k*1.14,width,rand(-.17,.21));
              leaves.patch(tip.clone().addScaledVector(down,.415),u,down,rand(.85,1.27)+.12*f,normal)
            }
            const top=radial(b,.98,.65);
            leaves.patch(tip.clone().addScaledVector(top,-.32),radial(b+1.57,width,.12),top,.94+.23*f,normal);
          }
        }
      }else if(ging||pop){
        // Strong central leader, narrower rising scaffolds and terminal fans.
        const count=near?(ging?23:27):15;
        for(let i=0;i<count;i++){
          const f=i/count,a=i*2.39996+rand(-.18,.18),y=(pop?2.82:2.33)+f*(pop?6.33:7.11);
          const p=anchor(y);
          const span=(pop?.84+1.58*sin((.15+f*.83)*Math.PI):.23+2.66*(1-f**1.82))*rand(.83,1.05);
          const climb=(pop?rand(2,3.46):rand(1.45,2.86))*(1-.58*f);
          const q=p.clone().add(radial(a,span,climb));
          const mid=p.clone().add(radial(a+rand(-.19,.19),span*.59,climb*.34));
          const w=(.112-.073*f)*(pop?.79:1);
          wood.tube([p,mid,q],[w,w*.61,.014],near?5:3);
          const tint=.76+.35*f;
          if(!near){spray(mid.clone().lerp(q,.39),q.clone().sub(mid),pop?2.92:2.93,4,tint);continue}
          for(let j=0;j<4;j++){
            const base=mid.clone().lerp(q,.02+j*.302),b=a+(j%2?1:-1)*rand(.78,1.52);
            const side=radial(b,rand(.31,.76)*(pop?.97:1),rand(.42,1.24)*(1-.45*f));
            const tip=base.clone().add(side);
            wood.tube([base,tip],[w*.36,.008],4);
            spray(tip,side,rand(1.34,1.79),2,tint);
            if(j===3)spray(q,q.clone().sub(mid),1.62,2,tint)
          }
        }
        for(let j=0;j<6;j++)spray(anchor(9.37),radial(j*TAU/6,.413,1),1.77,2,1.18);
      }else{
      const count=con?(near?44:26):(near?15:12);
      for(let i=0;i<count;i++){
        // The twelve primary broadleaf forks keep their heights at both
        // levels. Only the near tree carries three additional side forks.
        const f=con?i/count:i<12?i/12:(i-11.57)/3;
        const a=i*2.39996+rand(-.19,.19)*(con?1:.57);
        const y=con?1.97+7.79*f:2.31+f*5.96, stem=anchor(y);
        const rise=con?rand(-.42,.31)+f*.61:rand(1.48,2.19)+(variant===0?.28:0);
        const l=con?(.27+3.24*(1-f)**.82)*rand(.81,1.16):
          (.58+2.18*Math.sin(Math.PI*(.26+f*.71))**.8)*rand(.86,1.1);
        let mid=stem.clone().add(radial(a+rand(-.33,.28),l*.48,rise*.48+(con?.36:.01)));
        let end=stem.clone().add(radial(a,l,rise));
        const wide=(1-f*.72)*(con?.053:.103);
        wood.tube([stem,mid,end],[wide,wide*.67,.014],near?5:3);
        const shade=.66+.50*f;
        if(!near){
          const base=mid.clone().lerp(end,con?.29:.51);
          spray(base,end.clone().sub(mid),con?3.08:3.55,con?3:4,shade);
          continue
        }
        if(con){
          for(let j=0;j<4;j++){
            const branch=mid.clone().lerp(end,-.61+j*.51),s=a+(.55-j*.35)*1.84;
            spray(branch,radial(s,1,rand(-.41,.19)),rand(1.57,2.05)*(1-.38*f),2,shade);
            if(j===3){
              const tip=end.clone().add(radial(a,.36,-.33*(1-.56*f)));
              wood.tube([end,tip],[.014,.006],3);
              spray(tip,radial(a,.79,-.34),1.51*(1-.42*f),2,shade)
            }
          }
        }else{
          for(let j=0;j<4;j++){
            const base=mid.clone().lerp(end,.21+j*.22),s=a+(j%2?1:-1)*rand(.53,1.78);
            const tip=base.clone().add(radial(s,rand(.34,1.01),rand(-.31,.84)));
            const primary=tip.clone().sub(base).normalize();
            wood.tube([base,tip],[wide*.39+.004,.009],4);
            spray(tip,primary,rand(1.52,2.18),2,shade);
            if(j%2===0){
              const side=radial(s+(j===0?-1:1)*1.13,.53,rand(.04,.91));
              let src=base.clone().lerp(tip,.58);
              wood.tube([src,src.clone().add(side)],[.015,.005],3);
              spray(src.clone().addScaledVector(side,.67),side,1.78,1,shade)
            }
          }
        }
      }
      // Terminal sprays complete the upper silhouette.
      for(let j=0;j<5;j++)spray(anchor(9.05),radial(j*TAU/5,con?.28:.71,1),con?1.73:2.08,2,1.12);
      }
    }
    const max=variant>=7?80:clearance>1?12:far?trees.length:near?260:1220;
    function instances(g,mat,kind){
      g.setAttribute('treeLevel',new T.Uint8BufferAttribute(new Uint8Array(g.attributes.position.count).fill(lod),1));
      const m=new T.InstancedMesh(g,mat,max);
      m.name='树木 · '+kind+' · '+variant+' / '+lod;
      m.castShadow=!far;m.receiveShadow=!far;
      m.frustumCulled=false;
      m.instanceMatrix.setUsage(T.DynamicDrawUsage);
      m.count=0;group.add(m);
      return m
    }
    const b={
      trunks:instances(wood.finalize(),variant>=10?ginkgoBark:variant>=7?whiteBark:bark,'枝干'),
      cards:instances(leaves.finalize(),atlas||(variant>=10?(near?goldSprays:ginkgoFan):
        variant>=7?(near?whiteSprays:poplarLeaf):far?distant[+con]:foliage[variant<3?0:variant-2]),'树冠'),
      max,lod,num:0,forks
    };
    batches.push(b);return b
  }
  const high=[0,1,2,3,4,5,6].map(v=>batch(v,0));
  const med=[0,3,4,5,6].map(v=>batch(v,1)),low=[batch(0,2),batch(3,2)];
  const pruned=[null,batch(5,0,2.93),batch(5,0,3.18)];
  // Keep the lightweight shared poplar in performance mode. Only build
  // and upload the avenue materials if the detailed setting is requested.
  const avenueNear=[],avenueMid=[];
  let whiteBark,poplarLeaf,ginkgoBark,ginkgoFan,horizon,goldSprays,whiteSprays;
  function closeSprays(ginkgo){
    // Four different sparse silhouettes on the existing leaf geometry.
    // Keep the dense medium-distance sprays to avoid losing thin branches
    // in the mip chain. Texture generation must not reseed other trees.
    const previous=seed;
    const map=surface(768,c=>{
      c.scale(.5,.5);
      for(let i=0;i<4;i++){
        seed=29387+i*4567+(ginkgo?331:0);
        c.save();c.translate((i%2)*512,(i>>1)*512);
        c.beginPath();c.rect(4,4,504,504);c.clip();
        if(ginkgo)sprig(c,false,2,i);else poplarSpray(c,i);
        c.restore()
      }
    });
    seed=previous;
    return treeMaterial(new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide,
      shadowSide:T.DoubleSide,alphaTest:ginkgo?.299:.278}),ginkgo?.517:.557,false,false,true)
  }
  // Bake one row per growth habit from the actual branch paths and leaf
  // sprays. Three vertical projections and a plan view share a single
  // texture and one draw call for the whole distant canopy. This is done
  // only once, and never in the default light-weight mode.
  function makeHorizon(){
    const models=[...med,...avenueMid.slice(1),high[1],high[2]];
    const tile=144,rows=models.length;
    const sheet=document.createElement('canvas');sheet.width=tile*4;sheet.height=rows*tile;
    const c=sheet.getContext('2d');
    const samples=new Map();
    models.forEach(({cards,forks},row)=>{
      const g=cards.geometry,p=g.attributes.position.array,tone=g.attributes.color.array;
      const map=cards.material.map;
      if(!samples.has(map)){
        // Limit the size of the resampling kernel when shrinking entire
        // leaf sprays to a few pixels on the distant crown.
        samples.set(map,[0,.18,.36].map(dark=>{
          const sample=document.createElement('canvas');sample.width=sample.height=96;
          const brush=sample.getContext('2d');
          brush.drawImage(map.image,0,0,96,96);
          if(dark){
            brush.globalCompositeOperation='source-atop';
            brush.fillStyle='rgba(0,0,0,'+dark+')';brush.fillRect(0,0,96,96)
          }
          return sample
        }))
      }
      const brush=samples.get(map);
      for(let j=0;j<4;j++){
        const overhead=j===3,a=j*Math.PI/3,C=cos(a),S=sin(a);
        const cedar=row===1;
        const px=(x,z,y)=>tile*(.5+(overhead?x:(x*C+z*S)*
          (cedar?Math.min(1.05,1.29-.0068*y*y):1))/crownWidth);
        const py=(y,z)=>tile*(overhead?.5-z/crownWidth:1-(y-crownBase)/crownHeight);
        c.save();c.translate(tile*j,tile*row);
        c.beginPath();c.rect(4,4,tile-8,tile-8);c.clip();
        if(cedar&&overhead){
          c.translate(tile*.5,tile*.5);c.scale(.745,.745);c.translate(-tile*.5,-tile*.5)
        }
        // Retain the fine forks connecting isolated foliage. Projecting
        // the lower trunk onto the cards would double the mesh beneath.
        if(!overhead)for(const [path,radius] of forks){
          if(path[0].y<1.21)continue;
          c.beginPath();c.strokeStyle='rgba(55,54,50,.81)';
          c.lineWidth=Math.min(1.85,radius*12);
          c.moveTo(tile*.5,py(path[0].y,0));
          for(const {x,y,z} of path)c.lineTo(px(x,z,y),py(y,z));
          c.stroke()
        }
        // Project each parallelogram with its original UV orientation.
        // Full opacity on every plane would triple the foliage density.
        for(let k=0;k<p.length;k+=12){
          const x=px(p[k+9],p[k+11],p[k+10]),y=py(p[k+10],p[k+11]);
          const dx=px(p[k+6],p[k+8],p[k+7])-x,dy=py(p[k+7],p[k+8])-y;
          const ux=px(p[k],p[k+2],p[k+1])-x,uy=py(p[k+1],p[k+2])-y;
          if(Math.abs(dx*uy-dy*ux)<3)continue;
          const offset=Math.abs((p[k]+p[k+6])*S-(p[k+2]+p[k+8])*C)*.5;
          const density=overhead?.65:Math.max(.28,1-offset*.159);
          // Recover the lower-canopy shading in the vertex colours of
          // the source sprays. Leave brighter gaps at their outer tips.
          const light=tone[k]*.77+.046*(p[k+1]+p[k+7])*.5+(overhead?.12:0);
          c.save();c.globalAlpha=Math.min(1,density*(.62+.4*tone[k]));
          c.transform(dx,dy,ux,uy,x,y);
          c.drawImage(brush[light>1.13?0:light>.943?1:2],0,0,1,1);c.restore()
        }
        c.restore()
      }
    });
    const map=new T.CanvasTexture(sheet);map.anisotropy=2;
    const alphaTest=.283;
    const mat=treeMaterial(new T.MeshLambertMaterial({map,vertexColors:true,
      side:T.DoubleSide,shadowSide:T.DoubleSide,alphaTest}),.31,false,true);
    const b=batch(0,2,.76,mat),g=b.cards.geometry,uv=g.attributes.uv;
    b.cards.name='树木 · 远景树冠 · 多角度投影';
    for(let i=0;i<uv.count;i++)uv.setXY(i,(Math.floor(i/4)+uv.getX(i))/4,uv.getY(i)/rows);
    b.rows=new T.InstancedBufferAttribute(new Float32Array(b.max),1).setUsage(T.DynamicDrawUsage);
    g.setAttribute('crownRow',b.rows);
    const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map,alphaTest,side:T.DoubleSide});
    depth.onBeforeCompile=crownUV;b.cards.customDepthMaterial=depth;
    for(const t of trees){
      const row=t.form?4+t.form:t.variant===1?11:t.variant===2?12:t.q;
      t.row=(rows-1-row)/rows
    }
    for(const model of models)model.forks=null;
    return b
  }
  function ensureAvenue(){
    if(whiteBark)return;
    whiteBark=treeMaterial(new T.MeshLambertMaterial({map:surface(768,poplarTexture,true),
      color:0x887b70,vertexColors:true,side:T.DoubleSide}),0,true);
    poplarLeaf=treeMaterial(new T.MeshLambertMaterial({map:surface(512,poplarSpray),
      vertexColors:true,side:T.DoubleSide,shadowSide:T.DoubleSide,alphaTest:.319}),.537);
    // The ginkgos retain long corky ridges instead of the white poplar's
    // smooth silver upper bole. Wrap each furrow across the texture seam.
    const previous=seed;
    const ridges=surface(512,c=>{
      c.drawImage(barkTexture.image,0,0);c.lineCap='round';
      for(let j=0;j<219;j++){
        let x=rand(0,512),y=rand(0,512);
        const count=5+j%9,span=rand(7.1,16),scale=rand(.64,1.46);
        for(let i=0;i<count;i++){
          const a=x+rand(-3.3,3.3),b=y+span;
          const width=scale*(.46+2.37*sin(Math.PI*(i+.5)/count));
          for(const z of y>492||b>511?[0,-512]:[0]){
            c.strokeStyle='rgba(225,203,164,.36)';c.lineWidth=width*.79;
            c.beginPath();c.moveTo(x-width,y+z);c.lineTo(a-width,b+z);c.stroke();
            c.strokeStyle='rgba(47,35,29,.59)';c.lineWidth=width;
            c.beginPath();c.moveTo(x,y+z);c.lineTo(a,b+z);c.stroke()
          }
          x=a;y=b
        }
      }
    },true);
    seed=previous;
    ginkgoBark=treeMaterial(new T.MeshLambertMaterial({map:ridges,
      color:0x837467,vertexColors:true,side:T.DoubleSide}),0,true);
    ginkgoFan=treeMaterial(new T.MeshLambertMaterial({map:foliage[2].map,
      vertexColors:true,side:T.DoubleSide,shadowSide:T.DoubleSide,alphaTest:.305}),.51);
    goldSprays=closeSprays(true);whiteSprays=closeSprays(false);
    for(let i=1;i<=6;i++){
      avenueNear[i]=batch(i+6,0);avenueMid[i]=batch(i+6,1)
    }
    horizon=makeHorizon()
  }
  if(quality!=='low')ensureAvenue();
  let x0=Infinity,z0=Infinity,bird=false,dirty=true;
  function place(t,b){
    if(b.num>=b.max)return;
    const i=b.num++;
    b.trunks.setMatrixAt(i,t.m);b.trunks.setColorAt(i,t.wood);
    if(b.rows)b.rows.setX(i,t.row);
    b.cards.setMatrixAt(i,b.lod===2&&!b.rows?t.crown:t.m);b.cards.setColorAt(i,t.col);
  }
  function update(x,z,aerial=false,force=false){
    // A close orthographic view uses a local set of trees too. Its camera
    // sits kilometres away, so evaluate the blend around its ground target.
    treeFocus.value.set(x,z,+aerial);
    if(!dirty&&!force&&bird===aerial&&(aerial||Math.hypot(x-x0,z-z0)<step))return false;
    x0=x;z0=z;bird=aerial;dirty=false;
    for(const b of batches)b.num=0;
    // Expand both ends by the distance between CPU updates, so even running
    // at the edge of a band never exposes a missing model.
    const hi=quality!=='low',cut=hi?(endBand[1]+step)**2:298**2;
    const nearEnd=hi?(nearBand[1]+step)**2:28**2,midStart=hi?(nearBand[0]-step)**2:nearEnd;
    const midEnd=hi?(midBand[1]+step)**2:79**2,farStart=hi?(midBand[0]-step)**2:midEnd;
    for(const t of trees){
      if(aerial){place(t,hi?horizon:low[t.far]);continue}
      const d=(x-t.x)**2+(z-t.z)**2;
      if(d>cut)continue;
      if(d<nearEnd)place(t,hi&&t.form?avenueNear[t.form]:pruned[t.prune]||high[t.variant]);
      if(d>=midStart&&d<midEnd)place(t,hi&&t.form?avenueMid[t.form]:med[t.q]);
      if(d>=farStart)place(t,hi?horizon:low[t.far]);
    }
    if(hi&&horizon.num){
      horizon.rows.clearUpdateRanges();horizon.rows.addUpdateRange(0,horizon.num);
      horizon.rows.needsUpdate=true
    }
    for(const b of batches)for(const m of [b.trunks,b.cards]){
      m.visible=b.num>0;m.count=b.num;
      m.castShadow=aerial||b.lod===0||b.lod===1&&hi;
      m.receiveShadow=!aerial&&b.lod<2&&hi;
      if(b.num){
        for(const attr of [m.instanceMatrix,m.instanceColor]){
          attr.clearUpdateRanges();
          attr.addUpdateRange(0,b.num*attr.itemSize);
          attr.needsUpdate=true;
        }
      }
    }
    return true
  }
  return {
    update,
    setWind(seconds,strength=1){
      treeWind.value.set(seconds,Math.max(0,Math.min(1,strength)))
    },
    // Static world-space envelopes for the facade reflections. Read each
    // detailed model once, including the shorter sprays above the bridges.
    eachCrown(visit){
      for(const t of trees){
        const g=(avenueNear[t.form]||pruned[t.prune]||high[t.variant]).cards.geometry;
        if(!g.boundingBox)g.computeBoundingBox();
        const {min,max}=g.boundingBox,m=t.m.elements;
        const radius=(max.x-min.x+max.z-min.z)*.25*Math.sqrt(Math.hypot(m[0],m[2])*Math.hypot(m[8],m[10]));
        visit(t.x,t.z,radius,max.y*m[5]+m[13],min.y*m[5]+m[13])
      }
    },
    setVisible(v){group.visible=!!v},
    setQuality(q){
      if(quality!==q)for(const m of [bark,...foliage,...distant])m.needsUpdate=true;
      quality=q;if(q!=='low')ensureAvenue();
      dirty=true;if(Number.isFinite(x0))update(x0,z0,bird,true)
    }
  }
}
