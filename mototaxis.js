// Follow the surveyed street centre lines, with two lanes and rounded returns.
function mototaxis(){
 const fleet=[],near=[],radius=.78
 function sample(r,s,radius=.78){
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
   const moving=Math.max(0,dt-Math.max(m.hold,m.stop||0))
   m.stop=Math.max(0,(m.stop||0)-dt)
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
  const id=m.passenger?81:lines[m.cries++%lines.length]
  m.last=t;m.hold=3.4;m.stain=t+8
  voices.say(id,m,'Mototaxista')
 }
 function lead(m){
  const eta=Math.sqrt(Math.max(0,p.y-2.58)*2/31)
  return sample(m.route,m.s+Math.max(0,eta-m.hold)*m.pace*(m.chasing?1.55:1))
 }
 reset()
 return {sample,near,fleet,validate,reset,update,react,intercept,lead,at,contains}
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
 if(m.passenger&&m.until>t){
  oval(0x4d8d85,-.61,1.25,0,.39,.63,.41)
  oval(skin,-.58,1.66,0,.28,.34,.29)
  oval(0x642a25,-.58,1.76,0,.348,.26,.34)
  for(let f of [-1,1]){rod(blue,-.61,1,.23*f,-.35,.68,.17);rod(skin,-.66,1.38,.22*f,-.21,1.15,.106)}
 }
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
  let mesh=batches[i];if(mesh.count>=mesh.instanceMatrix.count)return
  let k=mesh.count++
  tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.z=r;tmp.updateMatrix()
  mesh.setMatrixAt(k,tmp.matrix.premultiply(root.matrix));mesh.setColorAt(k,color.set(c))
 }
 return ()=>{
  for(let mesh of batches)mesh.count=0
  for(let m of motos.near){
   root.position.set(m.x,riseAt(m.x,m.z),m.z);root.rotation.y=-Math.atan2(m.b,m.a);root.rotation.x=m.hold>2.3?.32*sin((3.4-m.hold)*8):0
   root.updateMatrix();motoParts(m,emit)
  }
  for(const group of [cars.near,cars.parkedCars])for(const c of group){
   root.position.set(c.x,riseAt(c.x,c.z),c.z);root.rotation.set(0,-Math.atan2(c.b,c.a),0)
   root.updateMatrix();carParts(c,emit,c.car)
  }
  for(let mesh of batches)if(mesh.count)for(const buf of [mesh.instanceMatrix,mesh.instanceColor]){
   buf.clearUpdateRanges?.();buf.addUpdateRange?.(0,mesh.count*buf.itemSize);buf.needsUpdate=true
  }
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

// Cars travel on paired lanes, separate from the campaign's mototaxi targets.
function roadCars(){
 const near=[],fleet=[],parkedCars=[],paints=[0xe2e4e3,0x285679,0xbfc4c7,0x971f24,0x303538,0xddd3be,0x396961]
 const lane=1.48
 function place(c,s){
  c.s=s%c.route.loop
  Object.assign(c,motos.sample(c.route,c.s,lane))
  c.u=c.x;c.v=c.z
 }
 function reset(){
  for(const c of fleet){
   place(c,c.start);c.prevX=c.x;c.prevZ=c.z;c.hold=c.stain=c.cries=0;c.velocity=c.pace
  }
  for(const c of parkedCars)c.cries=c.stain=0
  near.length=parkedCars.length=0
 }
 function build(){
  fleet.length=0
  for(const [,width,line] of roads){
   if(width<6)continue
   let pts=[],length=0
   function finish(){
    if(length<54)return
    const route={points:pts,length,loop:2*(length+pi*lane)}
    const n=Math.ceil(length/195)
    for(let j=0;j<n;j++){
     const id=fleet.length,start=route.loop*(j+.13+((id*31)%71)*.01)/n
     fleet.push({id,route,start,paint:paints[id%paints.length],pace:6.1+id%4*.78})
    }
   }
   for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[X,Z]=line[i],l=Math.hypot(X-x,Z-z)
    if(l<.1)continue
    const a=(X-x)/l,b=(Z-z)/l
    let ok=true
    for(let d=0;d<=l&&ok;d+=2.4)for(const side of [-lane,lane]){
     if(ground(x+d*a+b*side,z+d*b-a*side)>.55){ok=false;break}
    }
    if(!ok){finish();pts=[];length=0;continue}
    if(!pts.length)pts.push({x,z,d:0})
    length+=l;pts.push({x:X,z:Z,d:length})
   }
   finish()
  }
  reset()
 }
 function update(dt,lights){
  near.length=0
  for(const c of fleet){
   c.prevX=c.x;c.prevZ=c.z
   const close=Math.abs(c.x-p.x)<145&&Math.abs(c.z-p.z)<145
   let stop=c.hold>0
   if(close){
    near.push(c)
    if(play.plus.parade.blocked(c))stop=true
    const ahead=(q,l,w)=>{
     const x=q.x-c.x,z=q.z-c.z,d=x*c.a+z*c.b
     return d>0&&d<l&&Math.abs(z*c.a-x*c.b)<w
    }
    if(lights.some(n=>n.phase!==(Math.abs(c.a)>.7?2:0)&&ahead(n,8,2.3)))stop=true
    if(motos.near.some(m=>ahead(m,5.8,1.25)&&m.a*c.a+m.b*c.b>.4))stop=true
    if(near.some(b=>b!==c&&ahead(b,6,1.65)))stop=true
   }
   c.hold=Math.max(0,c.hold-dt)
   const desired=stop?0:c.pace
   c.velocity+=Math.max(-dt*11,Math.min(dt*3.7,desired-c.velocity))
   if(c.velocity>.01)place(c,c.s+dt*c.velocity)
  }
  for(let i=parkedCars.length-1;i>=0;i--)if(parkedCars[i].last+40<t)parkedCars.splice(i,1)
 }
 function contains(c,x,z){return Math.abs(x*c.a+z*c.b)<=2.1&&Math.abs(z*c.a-x*c.b)<=.94}
 function at(x,z){return near.find(c=>contains(c,x-c.x,z-c.z))}
 function aim(){
  const q=world.aim(1.75)
  return near.some(c=>{
   const pos=motos.sample(c.route,c.s+c.velocity*Math.max(0,q.seconds-c.hold),lane)
   return contains(pos,q.x-pos.x,q.z-pos.z)
  })
 }
 function intercept(q,lastY,start){
  if(lastY<1.75||q.y>1.75)return
  const k=(lastY-1.75)/Math.max(.00001,lastY-q.y)
  const x=start.x+(q.x-start.x)*k,z=start.z+(q.z-start.z)*k
  let c=near.find(m=>contains(m,x-m.prevX-(m.x-m.prevX)*k,z-m.prevZ-(m.z-m.prevZ)*k))
  if(!c){
   c=parked.get(vehicleKey(x,z))?.find(m=>m.car&&contains(m,x-m.x,z-m.z))
   if(c){c.u=c.x;c.v=c.z;if(!parkedCars.includes(c))parkedCars.push(c)}
  }
  if(c)q.set(x,1.5,z)
  return c
 }
 function react(c){
  const repeated=c.cries>0&&t-c.last<40
  const offset=c.id%2?92:88
  const variant=repeated?(c.cries%2?1:(c.cries%4===2?3:0)):((c.id>>1)+(c.cries||0))%2*2
  c.cries=(c.cries||0)+1;c.last=t;c.hold=2.7;c.stain=t+9
  if(!c.car)c.velocity=0
  voices.say(offset+variant,c,c.id%2?'Conductora':'Conductor')
 }
 return {near,fleet,aim,parkedCars,build,update,reset,intercept,at,react}
}
function carParts(c,emit,onlyStain=false){
 const box=(paint,x,y,z,w,h,d,r=0)=>emit(0,paint,x,y,z,w,h,d,r)
 if(!onlyStain){
  const paint=c.paint,glass=0x253b49
  box(paint,0,.63,0,4.18,.56,1.76)
  emit(1,paint,.02,.74,0,4.43,.5,1.81,0)
  box(glass,-.27,1.15,0,2.14,.56,1.61)
  box(glass,1.03,1.165,0,.83,.12,1.61,-.74)
  box(paint,-.29,1.46,0,2.14,.092,1.65)
  box(0x191d1f,2.1,.58,0,.04,.22,.85)
  for(const side of [-1,1]){
   box(paint,-.29,1.18,.812*side,.105,.55,.035)
   box(paint,1.03,1.17,.798*side,.86,.066,.055,-.74)
   box(paint,.77,1.01,.946*side,.22,.13,.2)
   box(0xfff2c2,2.1,.76,.61*side,.052,.15,.41)
   box(c.hold||c.velocity<2?0xff3521:0x92190e,-2.1,.76,.62*side,.055,.18,.41)
   for(const f of [-1,1]){
    emit(2,0x1a1c1e,f*1.33,.365,side*.822,.71,.71,.233,0)
    emit(2,0xb7bfc2,f*1.33,.365,side*.945,.415,.415,.035,0)
   }
  }
 }
 if(c.stain>t){
  const u=onlyStain?1.085:1.09,y=onlyStain?1.24:1.23
  for(let i=0;i<7;i++){
   const d=i?.13*sin(i*4):0,r=i?.079:.29
   emit(1,0xfff9e4,u+d,y-d,.12+(i?.21*cos(i*4):0),r,.044,r*.81,-.74)
  }
 }
}
