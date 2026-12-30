function assets(){
 if(!R.isWebGLRenderer)return null
 const {KTX2Loader,RGBELoader}=GeoKit
 const loader=new KTX2Loader().setTranscoderPath('codecs/').detectSupport(R).setWorkerLimit(2)
 new RGBELoader().load('sky.hdr',tex=>{
  tex.mapping=T.EquirectangularReflectionMapping
  if(S.environment)S.environment.dispose()
  S.environment=tex
 })
 const cached=new Map()
 return (m,name)=>{
  const use=tex=>{
   for(let [key,value] of Object.entries(m.userData.inputs))if(value.userData.asset===name){
    m.userData.inputs[key]=tex
    if(m.userData.current?.[key])m.userData.current[key].value=tex
   }
  }
  if(cached.has(name)){const list=cached.get(name);if(list.texture)use(list.texture);else list.push(use);return}
  cached.set(name,[use])
  const bind=()=>loader.load(name+'.ktx2',tex=>{
   tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
   cached.get(name).texture=tex
   for(let apply of cached.get(name).splice(0))apply(tex)
  },undefined,()=>{})
  bind()
 }
}
function district(){
 const {Cartesian3,Matrix4,Transforms,GLTFLoader,DRACOLoader}=GeoKit
 const basis=Transforms.eastNorthUpToFixedFrame(Cartesian3.fromDegrees(...coords(0,-35),baseHeight+.59))
 const inv=Matrix4.inverseTransformation(basis,new Matrix4())
 const loader=new GLTFLoader()
 let queued=0,records=[],traffic=[],tick=-1,failed=0
 if(R.isWebGLRenderer)loader.setDRACOLoader(new DRACOLoader().setDecoderPath('codecs/').setWorkerLimit(2))
 const steel=new T.MeshStandardMaterial({roughness:.61,metalness:.18,flatShading:true,vertexColors:true,side:T.DoubleSide})
 function indexTiles(){fetch('tiles/tileset.json').then(r=>{if(r.ok===false)throw Error();return r.json()}).then(({root})=>{
  const local=Matrix4.multiply(inv,Matrix4.fromArray(root.transform),new Matrix4())
  const map=new T.Matrix4().set(-.412,-.9112,0,0,0,0,1,0,-.9112,.412,0,-35,0,0,0,1)
  const matrix=map.multiply(new T.Matrix4().fromArray(local)).multiply(new T.Matrix4().makeRotationX(Math.PI/2))
  for(let tile of root.children){
   const [x,y,z,r,,, ,s,,, ,h]=tile.boundingVolume.box
   const mid=new T.Vector3(x,z,-y).applyMatrix4(matrix)
   records.push({matrix,mid,radius:Math.hypot(r,s,h),url:'tiles/'+tile.content.uri})
   for(let v of tile.extras.props){
    const [X,Z,a,b,kind]=v
    traffic.push({x:X,z:Z,vehicle:v})
    const car={car:kind==='car',id:traffic.length,x:X,z:Z,w:kind==='car'?2.09:1,d:kind==='car'?.91:kind==='taxi'?.5:.32,h:kind==='car'?1.5:kind==='taxi'?1.93:1.38,a,b}
    for(let i=Math.floor((X-3)/12);i<=Math.floor((X+3)/12);i++)for(let j=Math.floor((Z-3)/12);j<=Math.floor((Z+3)/12);j++){
     let k=i*10000+j
     if(!parked.has(k))parked.set(k,[])
     parked.get(k).push(car)
    }
   }
  }
  motos.validate();cars.build()
 }).catch(()=>{if(!records.length)setTimeout(indexTiles,3500)})}
 indexTiles()
 const frustum=new T.Frustum(),vp=new T.Matrix4()
 function update(){
  if(!R.isWebGLRenderer||tick>t)return
  tick=t+.15
  frustum.setFromProjectionMatrix(vp.multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse))
  for(let v of records){
   v.dist=v.mid.distanceTo(C.position)-v.radius
   const along=((v.mid.x-p.x)*sin(yaw)-(v.mid.z-p.z)*cos(yaw))/Math.max(1,v.dist+v.radius)
   v.cost=v.dist-Math.max(0,along)*Math.min(70,Math.max(0,speed)*1.85)+(frustum.intersectsSphere(new T.Sphere(v.mid,v.radius))?0:75)
   if(v.obj){
    v.obj.visible=v.dist<135
    if(v.dist>225){S.remove(v.obj);v.obj.traverse(o=>o.geometry?.dispose());v.obj=null}
   }
  }
  for(let v of records.sort((a,b)=>a.cost-b.cost)){
   if(queued>=3)break
   if(v.cost>140||v.obj||v.loading||v.retryAt>t)continue
   v.loading=true;queued++
   loader.load(v.url,g=>{
    if(v.failed){failed--;v.failed=false}
    v.obj=g.scene;v.obj.applyMatrix4(v.matrix)
    v.obj.traverse(m=>{if(m.isMesh){m.material.dispose();m.material=steel;m.castShadow=m.receiveShadow=true}})
    S.add(v.obj);v.loading=false;queued--
   },undefined,()=>{queued--;if(!v.failed)failed++;v.failed=true;v.retryAt=t+Math.min(30,2**(v.attempts=(v.attempts||0)+1))})
  }
 }
 function info(){
  $('destinations').hidden=!!play.level
  let [lon,lat]=coords(p.x,p.z)
  $('where').textContent=lat.toFixed(6)+'° N · '+(-lon).toFixed(6)+'° O'
  $('level').textContent=Math.round(altitude(p.x,p.z))+' m s. n. m. aprox. · '+Math.floor(p.y)+' m sobre el terreno'
  $('engine').textContent=(R.isWebGLRenderer?'WebGL 2 · '+records.filter(r=>r.obj?.visible).length+' sectores de detalle':'Vista ligera · relieve simplificado')+(failed?' · carga parcial':'')
 }
 $('data').onclick=()=>{$('report').hidden=!$('report').hidden;$('data').setAttribute('aria-expanded',String(!$('report').hidden));$('data').blur();info()}
 $('close').onclick=()=>$('data').click()
 return {update,traffic,info}
}
function canvasVehicle(g,project,v){
 let [x,z,a,b,type,paint]=v,faces=[]
 let point=(u,y,d)=>project(x+u*a-b*d,z+u*b+a*d,y)
 function face(c,pts){
  if(pts.every(q=>q[2]>.15))faces.push([pts.reduce((sum,q)=>sum+q[2],0)/pts.length,c,pts])
 }
 function body(u,y,d,W,H,D,c){
  let p=[]
  for(let i=0;i<8;i++)p.push(point(u+((i&1)-.5)*W,y+((i>>1&1)-.5)*H,d+((i>>2)-.5)*D))
  for(let [k,m] of [['0231',.65],['4576',.86],['0462',.52],['1375',.75],['2673',1.15],['0154',.38]])face(new T.Color(c).multiplyScalar(m).getStyle(),[...k].map(i=>p[i]))
 }
 let car=type==='car'
 for(let s of [-1,1])for(let f of [-1,1]){
  for(let r of [.34,.196]){
   let outline=[]
   for(let i=0;i<16;i++)outline.push(point((car?1.32:.7)*s+r*cos(i*pi/8),.41+r*sin(i*pi/8),f*(car?.949:.082)))
   face(r>.3?'#1f2023':'#797978',outline)
  }
 }
 if(car){
  body(0,.64,0,4.18,.54,1.76,paint);body(-.18,1.15,0,2.48,.56,1.61,0x253440);body(-.23,1.445,0,2.31,.09,1.61,paint)
  for(let s of [-1,1])for(let f of [-1,1])body(s*2.1,.76,f*.57,.065,.16,.46,s>0?0xffefd0:0xb62014)
 }else{
  body(0,.6,0,1.19,.26,.27,0x393734);body(-.41,.87,0,.92,.15,.36,0x272827);body(.22,.9,0,.55,.29,.42,paint)
  body(.7,.79,0,.09,.78,.11,0xbbbdba);body(.7,1.17,0,.08,.06,.73,0x222326)
  if(type==='taxi'){
   for(let s of [-1,1])for(let i of [-.89,.41])body(i,1.31,s*.34,.038,1.12,.04,0x252422)
   body(-.22,1.88,0,1.78,.105,1.05,0xd19c26)
  }
 }
 if(car&&(v[6]>t||cars.parkedCars.some(q=>q.stain>t&&q.x===x&&q.z===z)))body(1.1,1.23,0,.06,.28,.28,0xfff9e4)
 for(let [,c,pts] of faces.sort((a,b)=>b[0]-a[0])){g.fillStyle=c;g.beginPath();for(let p of pts)g.lineTo(p[0],p[1]);g.closePath();g.fill()}
}
