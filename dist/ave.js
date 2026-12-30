function paloma(){
 const bird=group(),body=group(bird),folded=group(body),legs=[],wings=[],wrists=[],head=group(body),tail=group(body)
 const ink=0x222432,ash=0x8791a0
 function surface(parent,U,V,fn){
 let xyz=[],rgb=[],idx=[]
 for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){
 let [x,y,z,c,gain=1]=fn(i/U,j/V),k=xyz.length/3
 xyz.push(x,y,z);rgb.push(...new T.Color(c).multiplyScalar(gain).toArray())
 if(i*j)idx.push(k-U-2,k-1,k,k,k-U-1,k-U-2)
 }
 let geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geom.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geom.setIndex(idx);geom.computeVertexNormals()
 parent.add(new T.Mesh(geom,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.77})))
 }
 function feather(parent,x,y,z,X,Y,Z,r,c,bar=false){
 let L=Math.hypot(X-x,Z-z),a=(Z-z)/L,b=(x-X)/L
 surface(parent,6,12,(u,v)=>{
 let d=(2*u-1),w=r*d*Math.pow(sin(pi*(.09+.91*v)),.37),taper=1-v
 let tint=(1-.21*Math.abs(d))*(u===.5?1.21:1)*(.88+rand()*.22)
 return [x+(X-x)*v+a*w,y+(Y-y)*v+.03*(1-d*d)+.04*sin(pi*v),z+(Z-z)*v+b*w,bar&&v>.69?ink:c,tint]})
 }
 let rings=[[-1.02,.17,.035,.05,0x35414a],[-.91,.15,.21,.2,0x333e4b],[-.76,.11,.265,.29,0x234942],[-.62,.06,.31,.33,0x48415a],[-.43,.02,.37,.365,0x54606d],[-.2,0,.398,.39,0x687685],[.06,0,.38,.36,0x798695],[.35,-.018,.32,.30,0x65717e],[.62,-.04,.265,.19,0x57616f],[.87,-.05,.18,.1,0x3a4151],[1,-.06,.015,.015,ink]]
 surface(body,44,60,(u,v)=>{
 let f=v*10,i=Math.min(9,Math.floor(f)),a=rings[i],b=rings[i+1],mix=k=>a[k]+(b[k]-a[k])*(f-i),theta=u*2*pi
 return [mix(2)*sin(theta),mix(1)+mix(3)*cos(theta),mix(0),new T.Color(a[4]).lerp(new T.Color(b[4]),f-i),.91+.16*rand()+.035*cos(theta*18)]})
 head.position.set(0,.29,-.88)
 function smooth(parent,c,x,y,z,w,h,d){let m=ball(c,x,y,z,w,h,d,parent);m.material.flatShading=false;return m}
 smooth(head,0x394451,0,.018,-.11,.46,.456,.55)
 smooth(head,0x344d50,0,-.078,.046,.47,.49,.51)
 let beak=obj(new T.ConeGeometry(.5,1,16),0x272328,0,-.027,-.471,.16,.34,.126,head,0,0,-pi/2)
 smooth(head,0xd8d4ca,0,.022,-.36,.142,.083,.17)
 for(let i=-5;i<=5;i++)feather(tail,.034*i,-.10-.001*i*i,.43,.081*i,-.175-.003*i*i,1.65-.012*i*i,.087,0x525d6b,true)
 for(let s of [-1,1]){
 smooth(head,0xd47d35,s*.213,.038,-.181,.044,.103,.108)
 smooth(head,0x110f12,s*.231,.038,-.185,.022,.068,.069)
 smooth(head,0xffffff,s*.241,.052,-.196,.008,.019,.019)
 let arm=group(body),tip=group(arm);wings.push(arm);wrists.push(tip)
 arm.position.set(s*.24,.10,-.17);tip.position.set(s*1.03,.037,-.215)
 for(let i=0;i<10;i++){
 let f=i/9
 feather(tip,s*(.1-.18*f),-.012*i,.02+.25*f,s*(1.55-1.26*f),-.18+.12*f,.24+1.04*Math.pow(f,.72),.132,i<4?0x343944:0x515963)
 }
 for(let i=0;i<11;i++){let f=i/10
 feather(arm,s*f,.01*f,.05-.2*f,s*(.16+1.1*f),-.12,.97-.025*f,.117,0x697381)}
 for(let row=0;row<4;row++)for(let i=0;i<17;i++){
 let f=i/16,k=row*.164
 feather(arm,s*f*.94,.048+row*.032,-.12-.2*f,s*(.135+f*(1.43-.13*row)),.016+row*.031,.787-k-.29*f,.094,row===0||row===2?0x98a1ae:0x87939f,row===0||row===2)}
 for(let i=0;i<10;i++){let f=i/9
 feather(tip,s*.02,.055,-.076,s*(1.13-.88*f),-.01,.22+.53*f,.093,0x566372)}
 smooth(arm,0x8994a4,s*.53,.128,-.123,1.3,.16,.43).rotation.y=s*.18
 // Fold primaries along the flank, clear of the legs.
 surface(folded,32,42,(u,v)=>{
  const theta=u*2*pi,r=Math.pow(sin(pi*v),.65)
  const shaft=.12+.25*(1-v),line=sin(15*theta+v*3)
  const bar=v>.5&&v<.77&&sin((v+.034*cos(theta))*49)>.08
  return [s*(shaft+.14*r*sin(theta)),.035+.288*r*cos(theta)-.065*v,-.56+1.76*v,
   bar?ink:v>.74?0x505868:ash,.92+.085*line+.053*sin(41*theta)]
 })
 const foot=group(bird)
 const thigh=smooth(bird,0x596472,0,0,0,.137,.2,.15)
 const shank=smooth(bird,0xb96560,0,0,0,.055,.23,.054)
 const joint=smooth(bird,0xa5504d,0,0,0,.075,.076,.075)
 for(let j=-1;j<=1;j++){
  const toe=smooth(foot,0xd77d70,j*.049,0,-.083,.036,.039,j?.19:.236)
  toe.rotation.y=-j*.52
  smooth(foot,0x553a3c,j*.095,-.002,j?-.168:-.201,.027,.026,.059).rotation.y=-j*.52
 }
 smooth(foot,0xb66660,0,0,.056,.036,.037,.146)
 legs.push({s,foot,thigh,shank,joint})
 }
 let cycle=0,weight=0,reach=0,settle=0,previous=false
 const axis=new T.Vector3(0,1,0),delta=new T.Vector3(),hip=new T.Vector3()
 function bone(m,a,b){
  delta.subVectors(b,a)
  m.position.lerpVectors(a,b,.5)
  m.scale.y=delta.length()+.04
  m.quaternion.setFromUnitVectors(axis,delta.normalize())
 }
 function pose(phase,land,glide,turn,distance=0,dt=0){
  // One phase per full stride. The weight-bearing foot moves back as the body advances.
  if(land!==previous){settle=dt?.28:0;previous=land}
  settle=Math.max(0,settle-dt)
  const pace=dt>0?Math.abs(distance)/dt:0
  const stride=.79+Math.min(.51,pace*.14)
  if(!land||!dt){cycle=weight=reach=0}
  else{
   cycle=(cycle+distance/stride+1)%1
   const ease=1-Math.exp(-dt*19)
   weight+=(Math.min(1,pace*3)-weight)*ease
   reach+=(stride*.25-reach)*ease
  }
  const a=cycle*2*pi,step=(cycle*2)%1
  const sway=sin(a)*weight,bounce=sin(step*pi)**2*weight
  const thrust=(step-Math.min(1,Math.max(0,(step-.62)/.33))+.15)*weight
  body.position.set(-.047*sway,land?.038*bounce+.006*sin(t*3.7):0,0)
  body.rotation.set(land?.175-.035*bounce:0,.049*sway,.058*sway)
  for(const {s,foot,thigh,shank,joint} of legs){
   const f=(cycle+(s>0?.5:0))%1,u=Math.max(0,2*f-1)
   const lift=weight*sin(pi*u)**2
   const swing=f<.5?4*f-1:1-2*u*u*(3-2*u)
   foot.position.set(s*(.144+.023*lift),land?-.561+.146*lift:-.274,land?.055+weight*reach*swing:.51)
   foot.rotation.x=land?-.35*lift*cos(pi*u):.18
   hip.set(s*.133,-.218,.014).applyEuler(body.rotation).add(body.position)
   const end=foot.position,knee=joint.position
   knee.lerpVectors(hip,end,.51)
   if(land){
    const bend=Math.sqrt(Math.max(.001,.263**2-hip.distanceToSquared(end)*.25))
    delta.subVectors(end,hip).normalize()
    knee.y+=delta.z*bend;knee.z-=delta.y*bend
   }
   bone(thigh,hip,knee);bone(shank,knee,end)
  }
  bird.userData.stride=land?(weight>.03?Math.floor(cycle*20):20):-1
  head.rotation.z=0
  if(settle&&land)body.position.y-=.077*sin(pi*settle/.28)
  folded.visible=land
  for(const wing of wings)wing.visible=!land
  let lift=land?-.98:glide?.14+.068*sin(phase):.18+.59*sin(phase)
  wings.forEach((arm,i)=>{let s=i?1:-1;arm.rotation.order='YXZ';arm.rotation.z=s*lift;arm.rotation.y=-s*(land?1.2:.04);wrists[i].rotation.z=s*(land?.48:glide?-.15:-.28*cos(phase));wrists[i].rotation.y=-s*(land?1.65:glide?.04:.14+.1*sin(phase))})
  head.position.set(.026*sway,.29+.03*bounce,-.88+.235*thrust)
  head.rotation.y=-turn*.46+.11*sin(t*1.85);head.rotation.x=land?-.05+.075*bounce:.09
  tail.rotation.x=land?-.395+.055*bounce:-.07+.06*sin(phase)
  tail.rotation.y=-.084*sway;tail.scale.x=1+Math.abs(turn)*.48
  if(!land&&settle)for(let [i,w] of wings.entries())w.rotation.z+=(i?1:-1)*.46*sin(pi*settle/.28)
  if(dt)play.plus.motion(head,body,tail,land)
 }
 return {bird,pose}
}
