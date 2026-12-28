// Local, metric, Y-up scenes. A capture never leaves the browser.
function scans(){
 const form=$('scan'),status=$('scanStatus')
 let object=null,cloud=null,grid=new Map(),dispose=()=>{},loading=false
 if(!R.isWebGLRenderer){form.parentElement.hidden=true;return {height:()=>0,update(){}}}
 function height(x,z){
  let best=0
  for(let face of grid.get(Math.floor(x/3)*10000+Math.floor(z/3))||[]){
   let [X,Y,Z,a,b,c,d,e,f,det]=face
   let u=((x-X)*f-(z-Z)*d)/det,v=(a*(z-Z)-c*(x-X))/det
   if(Math.min(u,v,1-u-v)>=-1e-5)best=Math.max(best,Y+b*u+e*v-riseAt(x,z))
  }
  return best
 }
 function collider(root){
  let out=new Map(),triangles=0
  root.updateMatrixWorld(true)
  root.traverse(o=>{
   if(!o.isMesh)return
   const geo=o.geometry,pos=geo.attributes.position,id=geo.index,n=id?id.count:pos.count
   let point=k=>new T.Vector3().fromBufferAttribute(pos,id?id.getX(k):k).applyMatrix4(o.matrixWorld)
   for(let i=0;i<n;i+=3){
    const A=point(i),B=point(i+1),C=point(i+2),u=B.clone().sub(A),v=C.clone().sub(A),det=u.x*v.z-u.z*v.x
    if(Math.abs(det)<1e-6)continue
    if(!Number.isFinite(det)||u.length()>300||v.length()>300||++triangles>260000)throw Error('Simplifica la malla de colisión y comprueba la escala en metros.')
    const face=[...A.toArray(),...u.toArray(),...v.toArray(),det]
    for(let x=Math.floor(Math.min(A.x,B.x,C.x)/3);x<=Math.floor(Math.max(A.x,B.x,C.x)/3);x++)
     for(let z=Math.floor(Math.min(A.z,B.z,C.z)/3);z<=Math.floor(Math.max(A.z,B.z,C.z)/3);z++){
      let key=x*10000+z
      if(!out.has(key))out.set(key,[])
      out.get(key).push(face)
     }
   }
  })
  if(!out.size)throw Error('La malla no tiene superficies transitables.')
  return out
 }
 function gaussian(buf){
  const n=buf.byteLength/32
  if(!Number.isInteger(n)||!n||n>1200000)throw Error('Usa .splat de 32 bytes por punto, hasta 1,2 millones.')
  const F=new Float32Array(buf),bytes=new Uint8Array(buf)
  const g=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(2,2))
  g.instanceCount=n
  const means=new Float32Array(n*3),axes=new Float32Array(n*3),rgba=new Uint8Array(n*4),quats=new Float32Array(n*4)
  for(let i=0;i<n;i++){
   for(let j=0;j<3;j++){
    let x=F[i*8+j],s=F[i*8+3+j]
    if(!(Math.abs(x)<5000&&s>=0&&s<300))throw Error('Revisa el formato y la escala del archivo .splat.')
    means[i*3+j]=x;axes[i*3+j]=s
   }
   for(let j=0;j<4;j++){
    rgba[i*4+j]=bytes[32*i+24+j]
    quats[i*4+j]=(bytes[32*i+28+(j+1)%4]-128)/128
   }
  }
  let sets=[['center',means,3],['radii',axes,3],['tint',rgba,4],['orientation',quats,4]]
  for(let [name,src,k] of sets)g.setAttribute(name,new T.InstancedBufferAttribute(src.slice(),k,name==='tint'))
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{resolution:{value:new T.Vector2()}},
   vertexShader:`
   attribute vec3 center,radii;attribute vec4 tint,orientation;
   uniform vec2 resolution;varying vec4 shade;varying vec2 delta;
   vec3 rotateAxis(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
   void main(){
    vec3 p=(modelViewMatrix*vec4(center,1.)).xyz;
    if(p.z>-.125){gl_Position=vec4(2.,2.,2.,1.);return;}
    vec4 q=normalize(orientation);
    mat3 basis=mat3(modelViewMatrix)*mat3(rotateAxis(q,vec3(radii.x,0.,0.)),rotateAxis(q,vec3(0.,radii.y,0.)),rotateAxis(q,vec3(0.,0.,radii.z)));
    vec2 f=vec2(projectionMatrix[0][0],projectionMatrix[1][1])*.5*resolution/(-p.z);
    vec3 dx=vec3(1.,0.,-p.x/p.z)*basis*f.x,dy=vec3(0.,1.,-p.y/p.z)*basis*f.y;
    float a=dot(dx,dx)+.3,b=dot(dx,dy),c=dot(dy,dy)+.3;
    float l=sqrt(a);
    mat2 chol=mat2(l,b/l,0.,sqrt(max(.01,c-b*b/a)));
    delta=position.xy*3.;shade=tint;
    gl_Position=projectionMatrix*vec4(p,1.);
    gl_Position.xy+=(chol*delta)*2.*gl_Position.w/resolution;
   }`,
   fragmentShader:`
    varying vec2 delta;varying vec4 shade;
    void main(){
     float alpha=shade.a*exp(-.5*dot(delta,delta));if(alpha<.0039)discard;
     gl_FragColor=vec4(pow(shade.rgb,vec3(2.2)),alpha);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`})
  const mesh=new T.Mesh(g,m),view=new T.Matrix4(),order=new Uint32Array(n),depth=new Float32Array(n),bucket=new Uint32Array(65536)
  mesh.frustumCulled=false;mesh.renderOrder=4
  let last=-2,dir=new T.Vector3()
  mesh.userData.sort=()=>{
   R.getDrawingBufferSize(m.uniforms.resolution.value)
   if(t-last<.14&&t>=last)return
   let forward=C.getWorldDirection(new T.Vector3())
   if(forward.dot(dir)>.99995)return
   dir.copy(forward);last=t;mesh.updateWorldMatrix(true,false)
   let v=view.multiplyMatrices(C.matrixWorldInverse,mesh.matrixWorld).elements,min=Infinity,max=-Infinity
   for(let i=0;i<n;i++){
    let z=depth[i]=Math.fround(v[2]*means[i*3]+v[6]*means[i*3+1]+v[10]*means[i*3+2])
    min=Math.min(min,z);max=Math.max(max,z)
   }
   bucket.fill(0)
   const scale=65534/Math.max(.001,max-min)
   for(let i=0;i<n;i++)bucket[((depth[i]-min)*scale)|0]++
   for(let i=1;i<65536;i++)bucket[i]+=bucket[i-1]
   for(let i=0;i<n;i++)order[--bucket[((depth[i]-min)*scale)|0]]=i
   for(let [name,src,k] of sets){
    const attr=g.attributes[name]
    for(let i=0;i<n;i++)for(let j=0;j<k;j++)attr.array[i*k+j]=src[order[i]*k+j]
    attr.needsUpdate=true
   }
  }
  return mesh
 }
 function unload(){
  if(object)S.remove(object)
  dispose();dispose=()=>{};object=cloud=null;grid.clear();status.textContent=''
 }
 $('unload').onclick=()=>{if(!loading){unload();form.value=''}}
 form.onchange=async()=>{
  if(loading||!form.files.length)return
  loading=true
  try{
   let files=Array.from(form.files),find=ext=>files.find(f=>f.name.toLowerCase().endsWith(ext))
   let glb=find('.glb'),splat=find('.splat'),meta=find('.json')
   if(!glb||glb.size>64000000||(splat?.size||0)>38400000)throw Error('Se requiere un GLB de hasta 64 MB. El .splat es opcional.')
   let x=p.x,z=p.z,angle=yaw,offset=0
   if(meta){
    const {lat,lon,heading=0,height=0}=JSON.parse(await meta.text())
    let e=(lon+75.39894105)*109930,d=(9.10434205-lat)*110600
    x=-.412*e+.9112*d;z=-.9112*e-.412*d-35
    angle=(heading-114.332)*pi/180;offset=height
    if(!(Math.abs(x)<1000&&Math.abs(z)<1000&&Number.isFinite(angle)&&Number.isFinite(offset)))throw Error('Coordenadas fuera del área de vuelo.')
   }
   let manager=new T.LoadingManager()
   manager.setURLModifier(url=>{if(!/^(blob:|data:)/.test(url))throw Error('Usa un GLB con texturas integradas.');return url})
   const mesh=(await new GeoKit.GLTFLoader(manager).parseAsync(await glb.arrayBuffer(),'' )).scene
   let root=new T.Group();root.position.set(x,riseAt(x,z)+offset,z);root.rotation.y=-angle
   root.add(mesh);let index=collider(root),points=splat?gaussian(await splat.arrayBuffer()):null
   if(points){mesh.visible=false;root.add(points)}
   mesh.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})
   unload();object=root;grid=index;cloud=points;S.add(root)
   dispose=()=>root.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(let m of [].concat(o.material)){for(let v of Object.values(m))if(v?.isTexture)v.dispose();m.dispose()}}})
   status.textContent=(points?'3DGS con colisión':'Malla 3D')+' · '+coords(x,z).reverse().map(v=>v.toFixed(5)).join(', ')
  }catch(e){status.textContent='Carga fallida. '+e.message}
  finally{loading=false}
 }
 return {height,update(){cloud?.userData.sort()}}
}
