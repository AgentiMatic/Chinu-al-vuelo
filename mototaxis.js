// Follow the surveyed street centre lines, with two lanes and rounded returns.
function mototaxis(){
 const fleet=[],near=[],radius=.78
 function sample(r,s){
  const {points,length,loop}=r
  s=(s+loop)%loop
  let back=s>=loop/2
  if(back)s-=loop/2
  let d=back?Math.max(0,length-s):Math.min(s,length),i=1
  while(i<points.length-1&&points[i].d<d)i++
  const l=points[i-1],h=points[i],k=(d-l.d)/(h.d-l.d)
  let x=l.x+(h.x-l.x)*k,z=l.z+(h.z-l.z)*k
  let angle=Math.atan2(h.z-l.z,h.x-l.x)+(back?pi:0)+Math.max(0,s-length)/radius
  const a=cos(angle),b=sin(angle)
  return {x:x+b*radius,z:z-a*radius,a,b}
 }
 for(const [,w,line] of roads){
  if(w<6)continue
  const points=[]
  let length=0
  for(let [x,z] of line){
   const last=points.at(-1)
   if(last){
    const d=Math.hypot(x-last.x,z-last.z)
    if(d<.25)continue
    length+=d
   }
   points.push({x,z,d:length})
  }
  if(length<35)continue
  const route={points,length,loop:2*(length+pi*radius)}
  let n=Math.ceil(length/150)
  for(let i=0;i<n;i++){
   let id=fleet.length,s=route.loop*(i+.18+(id*37%61)/100)/n
   let m={id,route,start:s,pace:4.4+id%5*.55,w:1.06,d:.54,h:1.91,paint:[0x99291b,0x163c66,0x25272b,0xf8b832][id%4]}
   fleet.push(m)
  }
 }
 function place(m,s){
  m.s=s%m.route.loop
  Object.assign(m,sample(m.route,m.s))
  m.u=m.x;m.v=m.z
 }
 // Discard routes where buildings or static vehicles obstruct either lane.
 function validate(){
  const blocked=new Set()
  for(const route of new Set(fleet.map(m=>m.route))){
   for(let d=0;d<route.loop;d+=.5){
    const q=sample(route,d)
    if(ground(q.x,q.z)>.6){blocked.add(route);break}
   }
  }
  for(let i=fleet.length-1;i>=0;i--)if(blocked.has(fleet[i].route))fleet.splice(i,1)
 }
 function reset(){
  for(let m of fleet){
   place(m,m.start);m.prevX=m.x;m.prevZ=m.z;m.hold=0;m.stain=0;m.cries=0;m.last=-100
  }
  near.length=0
 }
 function update(dt){
  near.length=0
  for(const m of fleet){
   m.prevX=m.x;m.prevZ=m.z
   const moving=Math.max(0,dt-m.hold)
   m.hold=Math.max(0,m.hold-dt)
   if(moving)place(m,m.s+moving*m.pace*(m.chasing?1.55:1))
   if(Math.abs(m.x-p.x)<145&&Math.abs(m.z-p.z)<145)near.push(m)
  }
 }
 function contains(m,x,z){
  return Math.abs(x*m.a+z*m.b)<m.w&&Math.abs(z*m.a-x*m.b)<m.d
 }
 function at(q){
  return near.find(m=>Math.abs(m.x-q.x)<1.3&&Math.abs(m.z-q.z)<1.3&&contains(m,q.x-m.x,q.z-m.z))
 }
 function intercept(q,oldY){
  const top=2.16
  if(oldY<top||q.y>top)return
  const f=(oldY-top)/Math.max(.00001,oldY-q.y)
  return near.find(m=>contains(m,q.x-m.prevX-(m.x-m.prevX)*f,q.z-m.prevZ-(m.z-m.prevZ)*f))
 }
 function react(m){
  const lines=t-m.last<10?[32,74,10]:[39,7,9,10,23,30]
  const id=lines[m.cries++%lines.length]
  m.last=t;m.hold=3.4;m.stain=t+8
  voices.say(id,m,'Mototaxista')
 }
 function lead(m){
  const eta=Math.sqrt(Math.max(0,p.y-2.58)*2/31)
  return sample(m.route,m.s+Math.max(0,eta-m.hold)*m.pace*(m.chasing?1.55:1))
 }
 reset()
 return {near,fleet,validate,reset,update,react,intercept,lead,at,contains}
}
// Local axes: forward, up, lateral. Share the rider's pose across both renderers.
function motoParts(m,part){
 const ink=0x25282c,chrome=0xadb2b6,skin=0x995936,gold=0xffbb21,blue=0x243d5a
 const arm=m.hold?Math.min(1,m.hold*3,(3.4-m.hold)*4):0
 function oval(c,x,y,z,w,h,d,r=0){part(1,c,x,y,z,w,h,d,r)}
 function rod(c,x,y,z,X,Y,width){
  oval(c,(x+X)/2,(y+Y)/2,z,Math.hypot(X-x,Y-y)+.07,width,width,Math.atan2(Y-y,X-x))
 }
 for(let f of [-1,1]){
  let x=f*.7
  part(2,ink,x,.43,0,.68,.68,.17,0)
  part(2,chrome,x,.43,0,.44,.44,.18,0)
  part(2,ink,x,.43,0,.22,.22,.19,0)
  rod(chrome,x,.43,0,f*.51,1.04,.07)
 }
 oval(ink,-.15,.68,0,1.33,.39,.34)
 oval(chrome,.04,.56,0,.44,.36,.41)
 oval(m.paint,.24,.94,0,.69,.38,.45)
 oval(ink,-.42,.92,0,.95,.2,.39)
 oval(0xfff6c8,.71,1.08,0,.19,.23,.25)
 oval(0xc32219,-.93,.86,0,.12,.12,.22)
 part(0,ink,.58,1.17,0,.07,.07,.86,0)
 for(let f of [-1,1]){
  let z=.21*f
  rod(blue,-.21,.96,z,.23,.75,.18)
  rod(blue,.23,.75,z,.05,.43,.145)
  oval(ink,.12,.41,z,.28,.13,.15)
  let r=f>0?arm:0,X=.55-.28*r,Y=1.17+r*(.49+.07*sin(t*15))
  rod(gold,-.03,1.38,z,.24,1.12+.3*r,.13)
  rod(skin,.24,1.12+.3*r,z,X,Y,.1)
  oval(skin,X,Y,z,.13,.14,.13)
 }
 oval(gold,-.12,1.2,0,.35,.64,.43,-.23)
 oval(skin,.02,1.56,0,.26,.32,.26)
 oval(ink,-.01,1.66,0,.34,.32,.33)
 oval(0x425769,.135,1.63,0,.13,.19,.29)
 if(m.stain>t)oval(0xfffbee,0,1.82,0,.21,.055,.17)
}
function motoRenderer(){
 if(!R.isWebGLRenderer)return ()=>{}
 const tmp=new T.Object3D(),color=new T.Color(),root=new T.Object3D()
 const wheel=new T.CylinderGeometry(.5,.5,1,20).rotateX(pi/2)
 const batches=[cube,new T.SphereGeometry(.5,12,8),wheel].map(geo=>{
  let mesh=new T.InstancedMesh(geo,new T.MeshStandardMaterial({roughness:.57,metalness:.16}),4096)
  mesh.count=0;mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);S.add(mesh);return mesh
 })
 function emit(i,c,x,y,z,w,h,d,r){
  let mesh=batches[i],k=mesh.count++
  tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.z=r;tmp.updateMatrix()
  mesh.setMatrixAt(k,tmp.matrix.premultiply(root.matrix));mesh.setColorAt(k,color.set(c))
 }
 return ()=>{
  for(let mesh of batches)mesh.count=0
  for(let m of motos.near){
   root.position.set(m.x,riseAt(m.x,m.z),m.z);root.rotation.y=-Math.atan2(m.b,m.a)
   root.updateMatrix();motoParts(m,emit)
  }
  for(let mesh of batches){mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true}
 }
}
function paintMoto(g,project,m){
 let pieces=[]
 function point(x,y,z){return project(m.x+m.a*x-m.b*z,m.z+m.b*x+m.a*z,y)}
 motoParts(m,(kind,c,x,y,z,w,h,d,r)=>{
  const [X,Y,D]=point(x,y,z)
  if(D<.18)return
  let scale=g.canvas.height/(D*1.08),[u,v]=point(x+w*cos(r)*.5,y+w*sin(r)*.5,z)
  const minor=Math.max(.6,Math.max(h,d)*scale*.5)
  pieces.push([D,()=>{g.fillStyle='#'+c.toString(16).padStart(6,'0');g.beginPath()
   g.ellipse(X,Y,Math.max(Math.hypot(u-X,v-Y),d*scale*.5),minor,Math.atan2(v-Y,u-X),0,2*pi);g.fill()}])
 })
 pieces.sort((a,b)=>b[0]-a[0]);for(let [,draw] of pieces)draw()
}
