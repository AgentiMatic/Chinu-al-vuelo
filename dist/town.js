function town(){
const layers=[],blocks=[],grid=new Map(),loader=new T.TextureLoader()
const geo=localGeo
function photo(n,file){
 const m=reliableTexture(loader,file,()=>{$('loading').hidden=true;mesh.visible=true})
 m.colorSpace=T.SRGBColorSpace;m.anisotropy=4
 let res=R.isWebGLRenderer?Math.ceil(n/6):1,G=new T.PlaneGeometry(n,n,res,res),P=G.attributes.position
 let mesh=new T.Mesh(G,new T.MeshLambertMaterial({map:m,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:n===750?2:6}))
 mesh.receiveShadow=true
 mesh.rotation.order='YXZ';mesh.rotation.x=-pi/2;mesh.rotation.y=Math.atan2(.9112,-.412);mesh.position.set(0,n===750?.03:0,-35);mesh.visible=false
 // Plane Y points north, while the raster rows run south. Sample the
 // actual transformed vertex so all terrain layers share the town's DEM.
 mesh.updateMatrix()
 const point=new T.Vector3()
 for(let i=0;i<P.count;i++){
  point.fromBufferAttribute(P,i).applyMatrix4(mesh.matrix)
  P.setZ(i,riseAt(point.x,point.z))
 }
 G.computeVertexNormals()
 S.add(mesh);layers.push({m,n,mesh})
}
photo(750,'centro.webp');photo(2800,'zona.webp')
if(R.isWebGLRenderer){
 const fallback=new T.Mesh(new T.PlaneGeometry(2900,2900),new T.MeshLambertMaterial({color:0xa49b7d}))
 fallback.rotation.x=-pi/2;fallback.position.y=-28;S.add(fallback)
}
function contains(points,x,z){
 let inside=false
 for(let i=0,j=points.length-1;i<points.length;j=i++){
 let [a,b]=points[i],[c,d]=points[j];if((b>z)!=(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside}
 return inside}
function cell(x,z){return Math.floor(x/32)*10000+Math.floor(z/32)}
function terrain(x,z){let top=.09;for(let b of grid.get(cell(x,z))||[])if(contains(b.pts,x,z))top=Math.max(top,b.height([x,z]));return top}
const walls=[],uv=[],shade=[],tops=[[],[]],tex=[[],[]]

let el=document.createElement('canvas');el.width=1254;el.height=3148;let g=el.getContext('2d')
g.fillStyle='#c6b39d';g.fillRect(0,0,1254,2508)
fronts(g)
let facade=new T.CanvasTexture(el);facade.colorSpace=T.SRGBColorSpace;facade.anisotropy=8
const stores=new Image();stores.onerror=()=>setTimeout(()=>stores.src='comercios.png',8000);stores.onload=()=>{el.getContext('2d').drawImage(stores,0,2508,1254,640);facade.needsUpdate=true};stores.src="comercios.png"
for(let j=0;j<2;j++){
 let img=new Image;img.onload=()=>{el.getContext('2d').drawImage(img,0,j*1254,1254,1254);facade.needsUpdate=true}
 img.onerror=()=>setTimeout(()=>{img.src=j?'frentes2.webp':'frentes.webp'},6000)
 img.src=j?'frentes2.webp':'frentes.webp'
}
let edge=[],roofUV=[[],[]],roofType=[[],[]]
let roofs=['corrugated_iron_02','clay_roof_tiles_02'].map(n=>{let m=reliableTexture(loader,n+'.webp');m.colorSpace=T.SRGBColorSpace;m.anisotropy=8;m.wrapS=m.wrapT=T.RepeatWrapping;return m})
let originalSeed
for(let pts of homes){
 if(blocks.length===surveyedCount)originalSeed=seed
 let X=pts.map(q=>q[0]),Z=pts.map(q=>q[1]),x=(Math.min(...X)+Math.max(...X))/2,z=(Math.min(...Z)+Math.max(...Z))/2
 let church=Math.abs(x)<9&&Math.abs(z+63)<10
 let h=church?10:3+rand()*1.4+(rand()<.15?3:0),b={x,z,h,pts,parish:church}
 if(shops.some(s=>s.building===blocks.length))b.h=h=5.15
 b.tile=church?1:+(rand()<.32);b.wall=[];blocks.push(b)
 let angle=0,longest=0
 for(let j=0;j<pts.length;j++){let [a,c]=pts[j],[d,e]=pts[(j+1)%pts.length],len=Math.hypot(a-d,c-e);if(len>longest){angle=Math.atan2(e-c,d-a);longest=len}}
 for(let i=Math.floor(Math.min(...X)/32);i<=Math.floor(Math.max(...X)/32);i++)for(let j=Math.floor(Math.min(...Z)/32);j<=Math.floor(Math.max(...Z)/32);j++){
 let k=i*10000+j;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(b)}
 let ix=pts.every(q=>geo(...q).every(v=>Math.abs(v)<374))?0:1,n=layers[ix].n
 buildRoof(b,angle,T.ShapeUtils.triangulateShape(pts.map(q=>new T.Vector2(...q)),[]))
 for(let quad of b.gables)for(let k of [0,1,2,0,2,3]){
  let [X,Z,H]=quad[k];edge.push(X,H,Z)
 }
 for(let tri of b.faces)for(let [u,v,H] of tri){
 let [a,d]=geo(u,v);tops[ix].push(u,H,v);tex[ix].push(.5+a/n,.5-d/n)
 roofUV[ix].push((u*cos(angle)+v*sin(angle))/4,(v*cos(angle)-u*sin(angle))/4)
 roofType[ix].push(b.tile)}
 let color=new T.Color(pick([0xd2cac1,0xbdb5a3,0xf3e8da,0xddd1c5,0xa6aca4,0xe2c4a8]))
 for(let i=0;i<pts.length;i++){
 let [a,c]=pts[i],[d,e]=pts[(i+1)%pts.length],w=Math.max(1,Math.round(Math.hypot(a-d,c-e)/10)),f=h>5?2:1

 let len=Math.hypot(a-d,c-e),n=Math.max(1,Math.round(len/7)),rows=Math.max(1,Math.round(h/3.6)),panels=[]
 const store=shopFor(a,c,d,e);if(store>=0){rows=1;n=1;shops[store].matched=true}
 b.wall.push(panels)
 for(let j=0;j<n;j++)for(let level=0;level<rows;level++){
 let id=level?pick([0,1,3,4,8,10,11,13,14]):Math.floor(rand()*16)
 if(church)continue
 // Avoid identical neighbouring fronts while keeping street-level proportions.
 if(j>0&&panels.length&&level===0){
  const prev=panels[panels.length-rows]
  if(prev&&Math.floor(prev[6]*2)+Math.floor(prev[7]*3148/313.5)*2===id)id=(id+5)%16
 }
 let u=(id%2)*.5+.009,v=Math.floor(id/2)*.125+.0034
 let l=j/n,r=(j+1)/n,lo=level*h/rows,hi=(level+1)*h/rows
 let A=a+(d-a)*l,B=c+(e-c)*l,D=a+(d-a)*r,E=c+(e-c)*r
 let du=.482*Math.min(1,len/n/5),dv=.1182
 v*=2508/3148;dv*=2508/3148
 if(store>=0){u=.001;v=(2510+320*store)/3148;du=.998;dv=316/3148}
 panels.push([A,B,D,E,lo,hi,u,v,du,dv])
 walls.push(A,lo,B,D,lo,E,A,hi,B,A,hi,B,D,lo,E,D,hi,E)
 uv.push(u,1-v-dv,u+du,1-v-dv,u,1-v,u,1-v,u+du,1-v-dv,u+du,1-v)
 for(let k=0;k<6;k++)shade.push(...color.clone().lerp(new T.Color(0xffffff),.66).toArray())
 }
 if(len>1){let ox=(c-e)/len*.32,oz=(d-a)/len*.32
 edge.push(a,h,c,d,h,e,a+ox,h-.09,c+oz,d,h,e,a+ox,h-.09,c+oz,d+ox,h-.09,e+oz)
 }
 }
}
if(originalSeed!==undefined)seed=originalSeed
function draw(v,u,mat,colors){
 let geo=new T.BufferGeometry
 for(let [k,a,b] of [['position',v,3],['uv',u,2],['color',colors,3]])if(a)geo.setAttribute(k,new T.Float32BufferAttribute(a,b))
 geo.computeVertexNormals();let P=geo.attributes.position
 for(let i=0;i<P.count;i++)P.setY(i,P.getY(i)+riseAt(P.getX(i),P.getZ(i))-(P.getY(i)===0?.23:0))
 geo.computeVertexNormals()
 if(R.isWebGLRenderer)queueMicrotask(()=>partition(geo,mat))
 return geo}
draw(walls,uv,new T.MeshStandardMaterial({roughness:.91,side:T.DoubleSide,map:facade,vertexColors:true}),shade)
draw(edge,null,new T.MeshBasicMaterial({color:0x716358,side:T.DoubleSide}))
for(let i=0;i<2;i++){
 let m=surfaceMaterial(layers[i].m,true,{iron:roofs[0],clay:roofs[1]})
 if(compressed)for(let [j,name] of ['corrugated_iron_02','clay_roof_tiles_02'].entries()){roofs[j].userData.asset=name;compressed(m,name)}
 let geom=draw(tops[i],tex[i],m)
 geom.setAttribute('detailUV',new T.Float32BufferAttribute(roofUV[i],2));geom.setAttribute('kind',new T.Float32BufferAttribute(roofType[i],1))
}
// Crown positions derived from local canopy colours
// Index road clearances once. Keep the sight line from the sign to the church open.
const verges=new Map(),planted=new Map(),crowns=[]
for(const [,w,pts] of roads)for(let i=1;i<pts.length;i++){
 const [x,z]=pts[i-1],[X,Z]=pts[i],a=X-x,b=Z-z,r=w*.435+1.55
 for(let u=Math.floor((Math.min(x,X)-r)/32);u<=Math.floor((Math.max(x,X)+r)/32);u++)
 for(let v=Math.floor((Math.min(z,Z)-r)/32);v<=Math.floor((Math.max(z,Z)+r)/32);v++){
  const key=u*10000+v
  if(!verges.has(key))verges.set(key,[])
  verges.get(key).push([x,z,a,b,r])
 }
}
function plant(x,z,h,w,kind){
 if(terrain(x,z)>1)return
 for(const [X,Z,a,b,r] of verges.get(cell(x,z))||[]){
  const f=Math.max(0,Math.min(1,((x-X)*a+(z-Z)*b)/(a*a+b*b||1)))
  if((X+f*a-x)**2+(Z+f*b-z)**2<r*r)return
 }
 const key=cell(x,z)
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
 for(const c of planted.get(key+i*10000+j)||[])if((x-c[0])**2+(z-c[1])**2<((w+c[3])*.74)**2)return
 const c=[x,z,h,w,kind]
 if(!planted.has(key))planted.set(key,[])
 planted.get(key).push(c);crowns.push(c)
}
// Shaded edges of the gardens, clear of the paths and the two palms.
for(const c of [[-27,-23,5,4,2],[21,-12,6,4,0],[-29,23,5,4,4],[21,23,5,4,3]])plant(...c)
for(let [x,z] of grove){
 if(Math.hypot(x,z)>370&&rand()>.24||terrain(x,z)>1)continue
 let h=5+rand()*5,sz=4+rand()*3
 if(x>-40&&x<35&&z>-40&&z<38)continue
 if(Math.abs(x)<16&&z>=-92&&z<=-40)continue
 plant(x,z,h,sz)
}
const mango=reliableTexture(loader,'mango.webp');mango.colorSpace=T.SRGBColorSpace
const sprite=document.createElement('canvas');sprite.width=sprite.height=256;g=sprite.getContext('2d')
for(let j=0;j<310;j++){
 let a=rand()*pi*2,r=rand()**.52,X=128+cos(a)*102*r,Y=124+sin(a)*91*r
 for(let i=0;i<25;i++){
 let u=X+rand()*35-17,v=Y+rand()*36-18
 g.fillStyle='hsl('+(72+rand()*34)+',24%,'+(13+rand()*17+(256-v)*.047+(1-r)*5)+'%)'
 g.beginPath();g.ellipse(u,v,2+rand()*5,1+rand()*2,rand()*3,0,7);g.fill()}}
let mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(sprite),alphaTest:.48,side:T.DoubleSide});mat.map.colorSpace=T.SRGBColorSpace
// The canopy coordinates come from the map. Species and sizes are artistic assignments.
// Cut out each silhouette once and share it across the two renderers.
const trees=[
 {name:'Mango',map:mango,h:1,w:1.46,top:.74,tint:0xe0efd5},
 {name:'Almendro',h:1.06,w:1.32,top:.84,tint:0xffdf96},
 {name:'Suán',h:1.33,w:1.82,top:.77,tint:0x9ecba4},
 {name:'Campano',h:1.15,w:2.12,top:.81,tint:0xe4ff9c},
 {name:'Bonga de caucho',h:.97,w:1.23,top:.72,tint:0x95bf93},
 {name:'Ceiba',h:1.72,w:1.67,top:.82,tint:0xfaefbd}
]
function treeAtlas(file,entries){
 for(const [i] of entries){
  const map=trees[i].map=new T.Texture();map.colorSpace=T.SRGBColorSpace
 }
 reliableTexture(loader,file,texture=>{
  const img=texture.image,scale=img.width/480
  for(const [i,x,y,w,h,outline] of entries){
   const canvas=document.createElement('canvas')
   canvas.width=Math.ceil(w*scale);canvas.height=Math.ceil(h*scale)
   const ctx=canvas.getContext('2d')
   ctx.setTransform(scale,0,0,scale,-x*scale,-y*scale)
   if(outline){
    ctx.beginPath();for(const q of outline)ctx.lineTo(...q)
    ctx.closePath();ctx.clip()
   }
   ctx.drawImage(img,0,0,480,320)
   const map=trees[i].map;map.image=canvas;map.needsUpdate=true
   if(trees[i].material)trees[i].material.map=map
  }
 })
}
treeAtlas('arboles.webp',[[1,0,12,223,302],[2,223,2,257,312]])
treeAtlas('copas.webp',[
 [3,0,140,205,146,[[0,140],[181,140],[183,165],[202,195],[205,250],[205,286],[0,286]]],
 [4,181,85,152,202,[[181,85],[303,85],[328,140],[333,178],[324,221],[325,287],[207,287],[202,195],[181,162]]],
 [5,304,14,176,273,[[304,14],[480,14],[480,287],[330,287],[333,170],[338,130],[315,107],[304,107]]]
])
const tmp=new T.Object3D(),topsMesh=new T.InstancedMesh(new T.PlaneGeometry(),mat,crowns.length)
const cells=new Map()
crowns.forEach((c,i)=>{
 const [x,z]=c
 let kind=c[4]??Math.floor(Math.abs(sin(x*12.1+z*79.3)*12839))%6
 if(kind===5&&cells.get(5)?.some(q=>Math.hypot(x-q[0],z-q[1])<24))kind=1
 const sp=trees[kind]
 c[2]*=sp.h;c[3]*=sp.w/1.46;c[4]=kind
 const key=kind
 if(!cells.has(key))cells.set(key,[])
 cells.get(key).push(c)
 const w=c[3]*1.37
 tmp.position.set(x,c[2]*sp.top+riseAt(x,z),z);tmp.scale.set(w,w*(kind===3?.82:1),1)
 tmp.rotation.set(-pi/2,0,i);tmp.updateMatrix()
 topsMesh.setMatrixAt(i,tmp.matrix);topsMesh.setColorAt(i,new T.Color(sp.tint))
})
S.add(topsMesh)
for(const list of cells.values()){
 const sp=trees[list[0][4]]
 sp.material=new T.MeshBasicMaterial({map:sp.map.image?sp.map:mango,alphaTest:.5,side:T.DoubleSide})
 const forest=new T.InstancedMesh(new T.PlaneGeometry(),sp.material,list.length*2)
 list.forEach(([x,z,h,w],i)=>{
  tmp.position.set(x,h*.5+riseAt(x,z),z);tmp.scale.set(w*1.46,h,1)
  for(let j=0;j<2;j++){
   tmp.rotation.set(0,i+j*pi/2,0);tmp.updateMatrix();forest.setMatrixAt(i*2+j,tmp.matrix)
  }
 })
 forest.castShadow=true;S.add(forest)
}
return {terrain,blocks,layers,geo,crowns,sprite,el,roofs,mango,trees}
}
