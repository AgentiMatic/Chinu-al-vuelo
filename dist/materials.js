// Intersect each triangle with the ridge plane. Works for concave outlines.
function buildRoof(b,angle,triangles){
 const cs=Math.cos(angle),sn=Math.sin(angle),across=([x,z])=>z*cs-x*sn
 const offsets=b.pts.map(across),lo=Math.min(...offsets),hi=Math.max(...offsets)
 const half=Math.max(.001,(hi-lo)/2),mid=lo+half
 const seed=Math.abs(Math.sin(b.x*12.45+b.z*5.26))
 const rise=Math.min(half*(b.tile?.33:.16)*(.83+.34*seed),b.tile?3:1.6)
 const height=q=>b.h+rise*Math.max(0,1-Math.abs(across(q)-mid)/half)
 b.height=height;b.pitch=rise/half;b.angle=angle;b.faces=[];b.gables=[]
 for(const tri of triangles)for(let side of [-1,1]){
  let clip=[]
  for(let i=0;i<3;i++){
   let a=b.pts[tri[i]],c=b.pts[tri[(i+1)%3]],u=side*(across(a)-mid),v=side*(across(c)-mid)
   if(u>=0)clip.push(a)
   if(u*v<0){let k=u/(u-v);clip.push([a[0]+(c[0]-a[0])*k,a[1]+(c[1]-a[1])*k])}
  }
  for(let i=2;i<clip.length;i++){
   let face=[clip[0],clip[i-1],clip[i]].map(q=>[...q,height(q)])
   face.side=side;b.faces.push(face)
  }
 }
 for(let i=0;i<b.pts.length;i++){
  let a=b.pts[i],c=b.pts[(i+1)%b.pts.length],u=across(a)-mid,v=across(c)-mid
  let list=[a,c]
  if(u*v<0)list.splice(1,0,[a[0]+(c[0]-a[0])*u/(u-v),a[1]+(c[1]-a[1])*u/(u-v)])
  for(let j=1;j<list.length;j++){
   let A=list[j-1],B=list[j]
   if(height(A)+height(B)>2*b.h+.01)b.gables.push([[...A,b.h],[...B,b.h],[...B,height(B)],[...A,height(A)]])
  }
 }
}
const surfaceMaps=new Map()
function surfaceMaterial(map,isRoof,extras){
 let data=(isRoof?['corrugated_iron_02','clay_roof_tiles_02']:['asphalt_02','concrete_pavement']).map(name=>{
 if(surfaceMaps.has(name))return surfaceMaps.get(name)
 let m=new T.TextureLoader().load(name+'_pbr.webp');surfaceMaps.set(name,m);m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=4;return m})
 let mat=new T.MeshStandardMaterial({map,roughness:.82,metalness:0,side:isRoof?T.DoubleSide:T.FrontSide,transparent:!isRoof,depthWrite:isRoof})
 mat.userData.inputs=extras
 mat.customProgramCacheKey=()=>isRoof?'tiledRoof':'roadPaving'
 mat.onBeforeCompile=sh=>{
  let uniforms={microA:data[0],microB:data[1],...extras};mat.userData.current=sh.uniforms
  for(let [key,value] of Object.entries(uniforms))sh.uniforms[key]={value}
  let defs=isRoof?'varying vec3 vRoof;':'varying vec2 vRoad;'
  sh.vertexShader=defs+(isRoof?'attribute vec2 detailUV;attribute float kind;':'')+'\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+(isRoof?'vRoof=vec3(detailUV,kind);':'vRoad=(modelMatrix*vec4(position,1.)).xz;'))
  sh.fragmentShader=defs+Object.keys(uniforms).map(k=>'uniform sampler2D '+k+';').join('')+'\n'+sh.fragmentShader
  let body=isRoof?`
   float surfaceKind=vRoof.z;
   vec2 surfaceUV=vRoof.xy;
   float strength=1.-smoothstep(29.,112.,length(vViewPosition));
   vec3 base=mix(texture2D(iron,surfaceUV).rgb,texture2D(clay,surfaceUV).rgb,surfaceKind);
   diffuseColor.rgb=mix(diffuseColor.rgb,base,strength);
   vec3 detailData=mix(texture2D(microA,surfaceUV).rgb,texture2D(microB,surfaceUV).rgb,surfaceKind);
  `:`
   diffuseColor.a*=1.-smoothstep(58.,91.,distance(cameraPosition.xz,vRoad));
   vec3 land=texture2D(sidewalk,vMapUv).rgb;
   float surfaceKind=land.r;
   vec2 surfaceUV=vec2(vRoad.x,-vRoad.y);
   vec2 asphaltUV=surfaceUV/15.,stoneUV=surfaceUV/4.7;
   float strength=1.-smoothstep(15.,60.,length(vViewPosition));
   vec3 detailData=mix(texture2D(microA,asphaltUV).rgb,texture2D(microB,stoneUV).rgb,surfaceKind);
   vec3 grain=mix(texture2D(asphaltColor,asphaltUV).rgb,texture2D(stoneColor,stoneUV).rgb,surfaceKind);
   vec3 loam=mix(texture2D(gravel,surfaceUV/4.8).rgb,texture2D(grass,surfaceUV/6.4).rgb,land.b);
   grain=mix(grain,texture2D(brick,surfaceUV/3.6).rgb,land.b*surfaceKind);
   grain=mix(grain,loam,land.g);
   detailData=mix(detailData,texture2D(microA,surfaceUV/4.8).rgb,land.g);
   diffuseColor.rgb=mix(diffuseColor.rgb,grain,.49*strength);
  `
  sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+body)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.88,clamp(detailData.b,.24,.98),strength)*min(1.,roughness/.82);')
  .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n'+(isRoof?'metalnessFactor=.38*(1.-surfaceKind)*strength;':''))
  .replace('#include <normal_fragment_maps>',`
    vec3 dp1=dFdx(-vViewPosition),dp2=dFdy(-vViewPosition);
    vec2 du1=dFdx(surfaceUV),du2=dFdy(surfaceUV);
    vec3 a1=cross(dp2,normal),a2=cross(normal,dp1);
    vec3 ts=a1*du1.x+a2*du2.x,bs=a1*du1.y+a2*du2.y;
    float sc=inversesqrt(max(1e-18,max(dot(ts,ts),dot(bs,bs))));
    vec2 slope=(detailData.rg*2.-1.)*.78*strength;
    normal=normalize(normal*sqrt(max(.1,1.-dot(slope,slope)))+(ts*slope.x+bs*slope.y)*sc);
  `)
 }
 return mat
}
