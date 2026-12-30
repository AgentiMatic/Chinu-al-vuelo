// Shared articulated rigs. WebGL batches the segments by surface, Canvas projects
// the same joints, so the stride and the wing motion agree on both renderers.
function wildlife(){
 const animals=[],batches=[],arc=$('hawkArc'),label=$('hawkLabel')
 let next=30,until=0,serial=0,hunter,heading=0
 const cues=[],live=new Set(),lastCall=new Map()
 let audible=false
 function silence(){
  for(const node of live)node.stop()
  live.clear()
 }
 function sound(on){
  audible=on
  if(!on){silence();return}
  const ctx=voices.context
  if(!ctx)return
  for(let i=0;i<2;i++){
   if(cues[i])continue
   cues[i]=fetch('animal'+i+'.mp3').then(r=>r.arrayBuffer()).then(bytes=>ctx.decodeAudioData(bytes)).catch(()=>cues[i]=null)
  }
  // Three broadband wing strokes with a short trailing rush of air.
  if(!cues[2]){
   const rate=ctx.sampleRate,b=ctx.createBuffer(1,Math.floor(rate*1.05),rate),samples=b.getChannelData(0)
   let low=0,high=0
   for(let i=0;i<samples.length;i++){
    const time=i/rate,phase=(time%.35)/.35,noise=Math.random()*2-1
    low+=(noise-low)*.13;high+=(low-high)*.035
    samples[i]=(low-high)*1.8*sin(pi*phase)**3*(.5+time*.45)
   }
   cues[2]=Promise.resolve(b)
  }
 }
 async function call(a,index){
  if(!audible||!cues[index]||walking||world.replay||play.menu||!play.playing)return
  const ctx=voices.context,now=ctx.currentTime
  if(ctx.state!=='running'||now-(lastCall.get(index)??-10)<(index===2?1.8:2.6))return
  lastCall.set(index,now)
  const buffer=await cues[index]
  if(!buffer||!audible||ctx.state!=='running'||ctx.currentTime-now>.35||lastCall.get(index)!==now)return
  const dx=a.x-p.x,dz=a.z-p.z,d=Math.hypot(dx,dz),dir=C.getWorldDirection(new T.Vector3())
  const node=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createStereoPanner?.()
  node.buffer=buffer
  gain.gain.value=(index===2?.86:.52)/(1+d/(index===2?40:12))
  node.connect(gain)
  if(pan){pan.pan.value=.85*sin(Math.atan2(dx,-dz)-Math.atan2(dir.x,-dir.z));gain.connect(pan)}
  ;(pan||gain).connect(ctx.destination)
  node.onended=()=>{live.delete(node);node.disconnect();gain.disconnect();pan?.disconnect()}
  live.add(node);node.start()
 }
 function surface(type){
  const canvas=document.createElement('canvas'),g=canvas.getContext('2d')
  canvas.width=canvas.height=512
  g.fillStyle='#f4eee4';g.fillRect(0,0,512,512)
  let seed=153,r=()=>((seed=seed*16807%2147483647)/2147483647)
  if(type===2){
   for(let y=0;y<512;y+=64)for(let x=-32;x<530;x+=64){
    g.fillStyle='#4a3029a1';g.beginPath();g.moveTo(x,y);g.lineTo(x+32,y+25);g.lineTo(x+64,y);g.lineTo(x+32,y+42);g.fill()
   }
  }else for(let i=0;i<12;i++){
   g.fillStyle=type?'#432c2088':'#3e281f69'
   g.beginPath();g.ellipse(42*i,245+110*r(),type?9:22+30*r(),60+145*r(),.3*sin(i),0,2*pi);g.fill()
  }
  for(let i=0;i<16500;i++){
   let x=r()*512,y=r()*512
   g.strokeStyle=r()<.5?'#ffffff65':'#39241640'
   g.beginPath();g.moveTo(x,y);g.lineTo(x+sin(y*.03)*4+r()*3,y+3+r()*13);g.stroke()
  }
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
  return tex
 }
 for(let i=0;i<4;i++){
  const mat=new T.MeshStandardMaterial({map:i===3?null:surface(i),roughness:.88})
  const mesh=new T.InstancedMesh(round,mat,512)
  mesh.count=0;mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);batches.push(mesh);S.add(mesh)
 }
 function rig(a){
  const cat=a.kind==='Gato',hawk=a.kind==='Gavilán',skin=hawk?2:cat?1:0
  const coat=(cat?[0xc98344,0x96918b,0xe1c69e]:[0xac6b39,0x69564a,0xc49461,0x483b37])[a.id%(cat?3:4)]
  const dark=0x261e1c,cream=0xf0ddbb
  const root=a.root,body=group(root),head=group(body),limbs=[],tail=[]
  function piece(parent,c,x,y,z,w,h,d,rx=0,rz=0,tex=3){
   const part=new T.Object3D()
   part.position.set(x,y,z);part.rotation.set(rx,0,rz);part.scale.set(w,h,d);parent.add(part)
   a.parts.push({part,c,w,h,d,tex,color:new T.Color(c)})
   return part
  }
  a.fauna=true;animals.push(a);a.phase=a.id
  if(hawk){
   hunter=a
   piece(body,0x71442e,0,0,0,.4,.42,1.03,0,0,2)
   piece(body,cream,0,-.085,.2,.35,.32,.63,0,0,2)
   head.position.set(0,.09,.44)
   piece(head,0x936341,0,0,0,.36,.34,.39,0,0,2)
   piece(head,0xe9a72e,0,-.01,.21,.155,.12,.22,.34)
   piece(head,dark,0,-.064,.293,.08,.113,.074)
   for(let i=-3;i<=3;i++)piece(body,0x634534,i*.054,0,-.64,.12,.056,.68,.12,0,2).rotation.y=-i*.081
   for(const s of [-1,1]){
    piece(head,0xffcb4e,s*.155,.035,.078,.064,.076,.075)
    piece(head,dark,s*.176,.036,.091,.039,.051,.04)
    const wing=group(body),tip=group(wing);wing.position.set(.105*s,.06,.12);tip.position.x=.66*s
    piece(wing,0x825335,.33*s,0,-.09,.95,.157,.58,0,0,2)
    for(let i=0;i<7;i++){
     piece(wing,0xa37c55,(i+.4)*.098*s,-.027,-.25,.172,.072,.46,0,0,2)
     piece(tip,i%2?0x402f28:0x533a2a,(.29-i*.029)*s,0,.108-i*.095,.93-i*.069,.065,.151,0,0,2).rotation.y=s*(i*.123-.13)
    }
    limbs.push({s,wing,tip})
   }
   a.pose=now=>{
    let beat=sin(now*10)*(.14+.86*Math.max(0,cos(now*1.75)))
    for(let {s,wing,tip} of limbs){wing.rotation.z=s*(.14+.72*beat);tip.rotation.z=s*(-.18+.4*beat)}
    body.position.y=.06*beat
    body.rotation.x=Math.max(-.42,Math.min(.6,(a.y-p.y)*.045));head.rotation.x=-body.rotation.x*.65
   }
   return
  }
  root.scale.setScalar(cat?.63:1)
  piece(body,coat,0,.535,0,.405,.428,.96,0,0,skin)
  piece(body,cream,0,.476,.29,.33,.36,.345)
  piece(body,coat,0,.69,.342,.32,.39,.32,.49,0,skin)
  head.position.set(0,.798,.455)
  piece(head,coat,0,0,0,.386,.348,.355,0,0,skin)
  piece(head,cream,0,-.058,cat?.137:.19,.242,.154,cat?.134:.28)
  piece(head,cat?0x9d5f57:dark,0,-.023,cat?.202:.312,cat?.066:.108,.061,.069)
  for(const s of [-1,1]){
   piece(head,cat?0xacc561:0x4b3226,.102*s,.027,.144,.067,.071,.046)
   piece(head,0x121214,.102*s,.026,.162,cat?.022:.038,.052,.026)
   piece(head,0xffffff,.108*s,.04,.175,.014,.013,.012)
   if(cat){
    for(let j=0;j<5;j++)piece(head,j===2?0xb87b6e:coat,s*(.116+j*.008),.122+.028*j,0,.14-.025*j,.08,.095-.014*j)
    for(let j=-1;j<=1;j++)piece(head,cream,s*.17,-.059+j*.024,.184,.22,.007,.007,0,s*j*.16)
   }else piece(head,0x583824,.181*s,.012,-.018,.105,.283,.214,-.28,s*.18,skin)
   for(const j of [-1,1]){
    const hip=group(body),knee=group(hip),paw=group(knee)
    hip.position.set(s*.118,.501,j*.279);knee.position.y=-.225;paw.position.y=-.216
    piece(hip,coat,0,-.066,0,.161,.35,.188,0,0,skin)
    piece(knee,coat,0,-.09,0,.1,.267,.11)
    piece(paw,cream,0,0,.027,.126,.115,.186)
    limbs.push({hip,knee,paw,s,j})
   }
  }
  for(let i=0;i<6;i++){
   const joint=group(i?tail[i-1]:body)
   joint.position.set(0,i?0:.59,i?-.113:-.395)
   piece(joint,i===5?cream:coat,0,0,-.058,.084-i*.006,.088-i*.006,.19,0,0,skin)
   tail.push(joint)
  }
  a.pose=(now,travel,dt)=>{
   const run=travel>dt*2,amount=Math.min(1,travel/Math.max(dt*.8,.001))
   a.phase+=travel*(run?4.9:cat?10:7.3)
   const phase=a.phase
   const u=a.jump?a.jump.time/a.jump.apex:0,stretch=sin(pi*u/2)
   body.rotation.x=stretch*(u-1)*1.4
   body.position.y=.014*amount*sin(phase*2)+.005*cos(now*3+a.id)
   head.rotation.x=.08*amount*sin(phase*2)+(a.wait>0?.32:0)
   head.rotation.y=.16*sin(now*2+a.id)
   for(let {hip,knee,paw,s,j} of limbs){
    const f=phase+(s<0?pi:0)+(j<0?(run?pi:pi*.71):0)
    const lift=Math.max(0,cos(f))*amount
    hip.rotation.x=-sin(f)*amount*(run?.81:.48)-j*lift*.33
    knee.rotation.x=j*lift*.72
    if(a.jump){hip.rotation.x=-j*stretch*1.32;knee.rotation.x=j*stretch*.32}
    paw.rotation.x=-hip.rotation.x-knee.rotation.x
   }
   tail.forEach((joint,i)=>{
    joint.rotation.x=(1-stretch)*(i?(cat?.09:-.09):cat?.97:.44)
    joint.rotation.y=(cat?.094:.19)*sin(now*(cat?3:7)-i*.4+a.id)
   })
  }
 }
 function reset(){
  silence();lastCall.clear()
  next=30;until=serial=0;arc.hidden=label.hidden=true
  for(const a of animals){a.jump=null;a.ready=0;a.chasing=false;a.route=null;a.retry=0;a.wait=0;a.phase=a.id;a.active=a.root.visible=false}
  for(const b of batches)b.count=0
 }
 function assign(a){
  const paths=crowd.near.length?crowd.near:crowd.all
  for(let i=0;i<paths.length;i++){
   const r=paths[(a.id*37+i)%paths.length]
   if(r.pause>10||r.len<8)continue
   const u=r.len*(.15+((a.id*17+i)%70)/100),x=r.x+r.dx*u,z=r.z+r.dz*u
   const d=Math.hypot(x-p.x,z-p.z)
   if(d<7||d>53||ground(x,z)>.4||animals.some(b=>b!==a&&b.route&&Math.hypot(b.x-x,b.z-z)<5))continue
   a.route=r;a.x=x;a.z=z;a.sign=a.id%3?1:-1;a.angle=Math.atan2(r.dx*a.sign,r.dz*a.sign)
   return true
  }
  return false
 }
 function patrol(a,dt,now){
  let d=Math.hypot(a.x-p.x,a.z-p.z)
  if(!a.route||d>78){
   a.jump=null;a.chasing=false;a.route=null
   if(now<(a.retry||0)||!assign(a)){if(now>=(a.retry||0))a.retry=now+1;return false}
   d=Math.hypot(a.x-p.x,a.z-p.z)
  }
  const r=a.route,cat=a.kind==='Gato',chase=!walking&&p.y<3.6&&d<(cat?6:12)
  if(chase&&!a.chasing)call(a,cat?1:0)
  a.chasing=chase
  // Lock the landing line at launch. Climbing or turning can dodge the paws.
  if(cat&&!a.jump&&chase&&now>=a.ready&&p.y>.82&&p.y<=2.5&&d<2.8&&ground(p.x,p.z)<.48){
   const height=Math.max(.32,p.y-.62),apex=Math.sqrt(2*height/9.81)
   const velocity=typeof speed==='number'?speed:0
   const dx=p.x-a.x+sin(yaw)*velocity*apex,dz=p.z-a.z-cos(yaw)*velocity*apex
   const scale=Math.min(1,6*apex/Math.max(.001,Math.hypot(dx,dz)))
   a.jump={time:0,apex,height,vx:dx*scale/apex,vz:dz*scale/apex}
   a.angle=Math.atan2(dx,dz);a.wait=0
   call(a,1)
  }
  if(a.jump){
   const j=a.jump
   j.time=Math.min(j.time+dt,2*j.apex)
   const u=j.time/j.apex,X=a.x+j.vx*dt,Z=a.z+j.vz*dt
   if(ground(X,Z)>.48)j.vx=j.vz=0
   else {a.x=X;a.z=Z}
   a.y=.13+j.height*u*(2-u)
   a.pose(now,0,dt)
   const caught=!walking&&!j.hit&&p.y<=2.5&&Math.abs(p.y-a.y-.49)<.48&&Math.hypot(p.x-a.x,p.z-a.z)<.93
   if(caught)j.hit=true
   if(u>=2){a.jump=null;a.ready=now+3}
   return caught
  }
  if(chase)a.wait=0
  else a.wait=Math.max(0,a.wait-dt)
  let x=chase?p.x:a.sign>0?r.X:r.x,z=chase?p.z:a.sign>0?r.Z:r.z
  let angle=Math.atan2(x-a.x,z-a.z),delta=angle-a.angle
  a.angle+=Math.max(-dt*6,Math.min(dt*6,Math.atan2(sin(delta),cos(delta))))
  let step=a.wait?0:Math.min(Math.hypot(x-a.x,z-a.z),dt*(chase?4:cat?.83:1.26)*(.89+a.id*.03))
  let X=a.x+step*sin(a.angle),Z=a.z+step*cos(a.angle)
  if(!a.wait&&(!chase&&Math.hypot(x-a.x,z-a.z)<.6||ground(X,Z)>.48)){
   a.sign*=-1;a.wait=.7+.31*(a.id%4);step=0
  }else{a.x=X;a.z=Z}
  a.y=.13;a.pose(now,step,dt)
  return chase&&d<1.4&&p.y<1.23
 }
 function approach(now){
  if(now+1e-7>=next){
   next=(Math.floor((now+1e-7)/30)+1)*30;until=next-20
   const theta=yaw+2.4+serial++*2.39996
   hunter.swoop=false;hunter.leaving=false;hunter.x=p.x+sin(theta)*46;hunter.z=p.z-cos(theta)*46
   hunter.y=Math.max(ground(hunter.x,hunter.z)+3,p.y+9)
   call(hunter,2)
  }
  return now<until
 }
 function warning(){
  if(!hunter.active||hunter.leaving||walking||!play.playing||play.menu||world.replay){arc.hidden=label.hidden=true;return}
  const dx=hunter.x-p.x,dz=hunter.z-p.z,d=Math.hypot(dx,dz)
  if(d<12&&!hunter.swoop){hunter.swoop=true;call(hunter,2)}
  if(d>.3){
   const dir=C.getWorldDirection(new T.Vector3())
   heading=Math.atan2(dx,-dz)-Math.atan2(dir.x,-dir.z)
  }
  arc.hidden=label.hidden=false
  arc.style.transform='translate(-50%,-50%) rotate('+heading+'rad)'
  arc.style.setProperty?.('--beat',d<14?'.35s':'.86s')
  label.textContent='¡Gavilán! · '+Math.ceil(d)+' m'
 }
 function sync(){
  if(!R.isWebGLRenderer)return
  for(const b of batches)b.count=0
  for(const a of animals)if(a.active){
   a.root.updateMatrixWorld(true)
   for(const q of a.parts){
    const b=batches[q.tex],i=b.count++
    b.setMatrixAt(i,q.part.matrixWorld);b.setColorAt(i,q.color)
   }
  }
  for(const b of batches){b.instanceMatrix.needsUpdate=true;if(b.instanceColor)b.instanceColor.needsUpdate=true}
 }
 return {sound,rig,reset,patrol,approach,warning,sync}
}
