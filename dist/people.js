// Shared walking simulation and articulated poses for both renderers.
function pedestrians(){
 const all=[],near=[]
 function shuffleBag(lines){
  let bag=[],last
  return ()=>{
   if(!bag.length){
    bag=lines.slice()
    for(let i=bag.length-1;i>0;i--){
     let j=Math.floor(Math.random()*(i+1))
     ;[bag[i],bag[j]]=[bag[j],bag[i]]
    }
    if(bag[bag.length-1]===last)bag.reverse()
   }
   last=bag.pop()
   return last
  }
 }
 const bags=[0,1,2,3].map(track=>{
  const ids=voiceClips.map(([v],id)=>v===track?id:-1).filter(id=>id>=0&&id!==39)
  const repeat=id=>id>=31&&id<=36||id===43
  return [shuffleBag(ids.filter(id=>!repeat(id))),shuffleBag(ids.filter(repeat))]
 })
 const voiceOf=a=>(a.older?0:2)+(a.long?1:0)
 // Cast by the recorded delivery, keeping near misses, teasing and replies separate.
 const reactions=[
  [[44,45,50,51],[46,47],[48,49,55]],
  [[62,63],[64,65],[54,66,67]],
  [[56,57],[58,59,52,53],[60,61]],
  [[62,63],[64,65],[66,67,54]]
 ].map(roles=>roles.map(shuffleBag))
 function closest(x,z,r,exclude){
  let found=null
  for(const b of all){
   if(b.riding>t||b===exclude||Math.abs(x-b.u)>r||Math.abs(z-b.v)>r)continue
   const d=Math.hypot(x-b.u,z-b.v)
   if(d>=r||b.smear>t||t-b.lastAside<6)continue
   let clear=true
   for(let j=.35;j<d;j+=.35)if(ground(x+(b.u-x)*j/d,z+(b.v-z)*j/d)>1.45){clear=false;break}
   if(clear){found=b;r=d}
  }
  return found
 }
 function nearMiss(q){
  if(voices.speaking||ground(q.x,q.z)>.4)return
  const a=closest(q.x,q.z,1.8,null)
  if(!a)return
  a.lastAside=t;a.startled=t;a.turn=Math.atan2(q.x-a.u,q.z-a.v)
  voices.say(reactions[voiceOf(a)][0](),a,'Por poquito')
 }
 function protest(a,id,track){
  const b=closest(a.u,a.v,5,a)
  if(!b||t-a.lastAside<6){voices.say(id,a);return}
  // Keep the two speakers distinct even if the pedestrians share a voice.
  const other=voiceOf(b)===track?track^2:voiceOf(b)
  const tease=reactions[other][1]()
  const reply=/eso es plata/i.test(voiceLines[tease])?saltReply:reactions[track][2]()
  const queue=[[tease,b,b.long?'Vecina':'Vecino'],[reply,a,'Respuesta']]
  voices.say(id,a,'',queue,()=>{a.partner=b.partner=null})
  a.partner=b;b.partner=a
  b.lastAside=a.lastAside=t
 }
 const palette=['#dd5938','#087f88','#f5c147','#ddded9','#426297','#4c785a','#bd5474','#7b5787']
 let seed=487,random=()=>((seed=seed*16807%2147483647)/2147483647),choose=a=>a[Math.floor(random()*a.length)]
 let hits=0,aim=false,focus=null,until=0,cut=false
 const bubble=$('speech'),button=$('aim'),reticle=$('reticle')
 const gpu=R.isWebGLRenderer
 // Keep outfit choices independent of route generation and gameplay.
 let clothSeed=721
 function roll(){return (clothSeed=clothSeed*16807%2147483647)/2147483647}
 function fabric(list){return list[Math.floor(roll()*list.length)]}
 function dress(a){
  a.older=a.id===0||roll()<.32
  a.regional=a.id===0||roll()<(a.older?.86:.15)
  if(a.older)a.hair=fabric(['#e6dfd2','#938e85','#b7b5ae','#787673'])
  if(!a.regional)return
  a.hat=false
  a.woven=a.id===0||roll()<.58
  a.shirt=fabric(['#f6f1dc','#f9f7ed','#e2e9e7','#c4dce7','#e4d6bc','#ecedda'])
  a.pants=fabric(['#3a3b3b','#2d3844','#766554','#b19a78','#55534c','#524233'])
  a.leather=fabric(['#783e20','#572e1c','#a36330','#41261a'])
  a.rolled=roll()<.56
 }
 function batch(geo,capacity){
  let m=new T.InstancedMesh(geo,new T.MeshStandardMaterial({roughness:.85}),capacity)
  m.frustumCulled=false;m.castShadow=m.receiveShadow=true;m.instanceMatrix.setUsage(T.DynamicDrawUsage);S.add(m);return m
 }
 const candles=gpu?candleRig():null
 const partsGPU=gpu?[batch(new T.SphereGeometry(.5,10,7),11520),batch(new T.CylinderGeometry(.5,.5,1,20),4096),batch(new T.CylinderGeometry(.5,.43,1,12),2048)]:[]
 if(candles)for(const m of partsGPU)candles.illuminate(m.material)
 function spawn(x,z,X,Z,progress=random(),wait=0){
  let len=Math.hypot(X-x,Z-z)
  if(len<3)return
  let a={ped:true,id:all.length,x,z,X,Z,len,dx:(X-x)/len,dz:(Z-z)/len,initial:progress*len,pause:wait,
   size:.94+.13*random(),skin:choose(['#935633','#c78255','#6e402b','#b9764c','#d89c73']),shirt:choose(palette),pants:choose(['#263756','#48403c','#414953','#52687e','#765c45']),
   hair:choose(['#271d18','#241918','#413226','#5a392c']),hat:random()<.33,long:random()<.32,pace:1+random()*.55}
  dress(a);all.push(a)
 }
 // People waiting near the park and walkers on the paths.
 spawn(-14,24,14,24,.5,1e6)
 spawn(12,25,-10,25,.47,1e6)
 for(let z of [-29,-18,-8,9,18,28])for(let k=0;k<4;k++)spawn(-26,z,26,z,(k+random())/4)
 for(let x of [-23,-13,-5,5,16,25])for(let k=0;k<3;k++)spawn(x,-30,x,30,(k+random())/3)
 for(let [name,w,path] of roads){
  if(w<4)continue
  for(let j=1;j<path.length;j++){
   let [x,z]=path[j-1],[u,v]=path[j],len=Math.hypot(u-x,v-z)
   if(len<9)continue
   let dx=(u-x)/len,dz=(v-z)/len
   for(let side of [-1,1]){
    let edge=(w*.435+.94)*side
    let point=d=>[x+d*dx-dz*edge,z+d*dz+dx*edge]
    let start=1
    function add(end){
     if(end-start<7)return
     let [a,b]=point(start),[c,d]=point(end),central=Math.hypot(a,b)<170
     let n=Math.ceil((end-start)/(central?14:47))
     for(let k=0;k<n;k++)spawn(a,b,c,d,(k+random())/n)
    }
    for(let d=1;d<len;d+=.85){
     let [a,b]=point(d)
     if(ground(a,b)>.22||ground(a+.23,b+.23)>.22||ground(a-.23,b-.23)>.22){
      add(d-.6);start=d+1
     }
    }
    add(len-1)
   }
  }
 }
 // Vendors carry their goods on foot along the garden paths.
 const products=['Yuca','Mango biche','Aguacate','Plátano','Bollo de maíz','Coco frío']
 const aprons=['#ab4132','#ef8c28','#37856e','#bb436d','#3982a8','#258e9c']
 for(const [i,z] of [-29,9,28,-18,18,-8].entries()){
  const left=i%2===0
  spawn(left?-27:9,z,left?-9:27,z,.25+.09*i)
  const a=all.at(-1)
  Object.assign(a,{product:products[i],stock:i,older:true,long:true,woven:false,hat:false,regional:false,
   pace:.76+i*.052,shirt:'#fff0d5',pants:aprons[i],hair:'#46332b'})
 }
 function locate(a){a.u=a.x+a.dx*a.dist;a.v=a.z+a.dz*a.dist}
 function clear(){
  groups=null;voices.stop();hits=0;aim=false;cut=false;focus=null;until=0;near.length=0
  bubble.hidden=reticle.hidden=true;button.setAttribute('aria-pressed','false')
  for(let a of all){a.simAt=t;a.checkAt=0;a.dist=a.initial;a.sign=a.id%2?-1:1;a.wait=a.pause;a.phase=a.id;a.partner=null;a.recognized=-100;a.lastAside=a.startled=-10;a.throwAt=-10;a.reaction=-10;a.lastCry=-10;a.smear=0;a.lastCall=-100;locate(a);a.prevX=a.u;a.prevZ=a.v}
 }
 function toggle(){
  if(walking)return
  focus=null;aim=!aim;button.setAttribute('aria-pressed',String(aim));button.blur()
 }
 button.onclick=toggle
 let groups=null,cycle=0,local=[]
 function schedule(){
  groups=Array.from({length:12},()=>[])
  local=[]
  for(const a of all){
   a.simAt=t
   if((a.u-p.x)**2+(a.v-p.z)**2<140**2)local.push(a)
   else groups[a.id%12].push(a)
  }
 }
 let procession=[]
 function update(frameDt){
  near.length=0
  if(!groups)schedule()
  const bucket=groups[cycle++%groups.length]
  // Simulate distant walkers in staggered batches, full rate near the bird.
  for(let i=bucket.length-1;i>=0;i--){
   const a=bucket[i]
   if((a.u-p.x)**2+(a.v-p.z)**2<140**2){
    local.push(a);bucket[i]=bucket[bucket.length-1];bucket.pop()
   }
  }
  for(let i=local.length-1;i>=0;i--){
   const a=local[i]
   if((a.u-p.x)**2+(a.v-p.z)**2>160**2&&!a.boss&&!a.domino&&!a.vendor&&!a.partner){
    groups[a.id%12].push(a);local[i]=local[local.length-1];local.pop()
   }
  }
  for(const list of [local,bucket])for(let a of list){
   const dt=Math.max(frameDt,Math.min(1,t-a.simAt));a.simAt=t
   a.prevX=a.u;a.prevZ=a.v
   if(a.riding>t)continue
   if(!a.product&&a.lastCry>=0&&t-a.lastCry>9&&t-a.recognized>25&&p.y<15&&!voices.speaking&&Math.hypot(p.x-a.u,p.z-a.v)<5){
    a.recognized=t;voices.say(68+Math.floor(Math.random()*3),a,'Te reconoció')
   }
   let age=t-a.reaction,protest=age<2.25,run=age>=2.25&&age<5.6
   a.wait=Math.max(0,a.wait-dt)
   a.moving=!a.partner&&t-a.startled>1.3&&!protest&&(run||!a.wait)
   if(a.domino||a.boss||a.film>t)a.moving=false
   if(!a.domino&&!a.boss&&age>=2.25&&(a.sweep>t||a.cover>t)){
    const chase=a.sweep>t,[x,z]=chase?[p.x,p.z]:a.shelter
    const d=Math.hypot(x-a.u,z-a.v)
    a.turn=Math.atan2(x-a.u,z-a.v)
    const k=Math.min(d,dt*3.1)/Math.max(.01,d),X=a.u+(x-a.u)*k,Z=a.v+(z-a.v)*k
    a.moving=d>.6&&ground(X,Z)<.35
    if(a.moving){a.u=X;a.v=Z;a.phase+=dt*13}
    if(chase&&d<1.45&&p.y<2.3&&!world.fall){world.strike('Escobazo',17);a.sweep=0}
    a.returning=true
   }else if(a.returning){
    const X=a.x+a.dx*a.dist,Z=a.z+a.dz*a.dist,d=Math.hypot(X-a.u,Z-a.v)
    const k=Math.min(1,dt*2.4/Math.max(.01,d))
    a.u+=(X-a.u)*k;a.v+=(Z-a.v)*k;a.phase+=dt*9;a.returning=d>.1
   }else if(a.moving){
    let step=dt*a.pace*(run?2.85:1)
    a.phase+=step*(run?3.75:4.55);a.dist+=a.sign*step
    if(a.dist<0||a.dist>a.len){a.dist=Math.min(a.len,Math.max(0,a.dist));a.sign*=-1;a.wait=.55+(a.id%5)*.36}
    locate(a)
   }
   if((a.u-p.x)**2+(a.v-p.z)**2<110*110)near.push(a)
  }
  if(typeof play!=='undefined'){
   procession=play.plus.parade.people
   for(const a of procession)if(play.plus.parade.preview||(a.u-p.x)**2+(a.v-p.z)**2<155*155)near.push(a)
  }
 }
 const dancerCries=shuffleBag([108,109,110,111,112,113]),partnerCries=shuffleBag([102,103,104,105])
 const drumCries=shuffleBag([96,97]),bandCries=shuffleBag([106,107])
 const solo={flauta:98,trompeta:99,'acordeón':100,guache:101}
 function impact(q,oldY){
  let victim=null,best=.64**2
  for(const list of [all,procession])for(let a of list){
   if(a.riding>t||Math.abs(a.u-q.x)>1.2||Math.abs(a.v-q.z)>1.2)continue
   let head=.09+((a.woven?1.88:1.79)-.42*(a.duck||0))*a.size
   if(oldY<head-.16||q.y>head+.15)continue
   let f=Math.min(1,Math.max(0,(oldY-head)/Math.max(.0001,oldY-q.y)))
   let d=(a.prevX+(a.u-a.prevX)*f-q.x)**2+(a.prevZ+(a.v-a.prevZ)*f-q.z)**2
   if(d<best){best=d;victim=a}
  }
  if(!victim)return false
  let a=victim
  hits++;a.reaction=t;a.smear=t+5.6;a.wait=0;a.turn=Math.atan2(p.x-a.u,p.z-a.v)
  if(Math.hypot(p.x-a.u,p.z-a.v)<.1)a.turn=-yaw
  const track=voiceOf(a)
  let id=bags[track][Number(t-a.lastCry<9)]()
  if(voiceLines[id]===a.cry)id=bags[track][0]()
  if(t-a.lastCry<9&&track===2)id=world.stars>=4?72:world.stars===3?73:Math.random()<.5?71:75
  if(a.domino)id=78
  else if(a.boss)id=87
  else if(a.film>t)id=83
  else if(a.long&&a.id%2===0)id=86
  if(a.fiesta){
   play.plus.parade.scatter(a)
   const soloId=solo[a.role]
   id=a.long?dancerCries():a.role==='pareja'?partnerCries():a.role==='tambora'?drumCries():
    a.cry===voiceLines[soloId]?bandCries():soloId
   const partner=procession.find(b=>!b.long&&b!==a&&Math.abs(b.row-a.row)<=1&&b.smear<=t)
   const reply=partner?[[id===107?105:id===105?107:Math.random()<.5?105:107,partner,'Comparsa']]:[]
   voices.say(id,a,a.row<6?'Comparsa':'Banda',reply)
  }else if(a.product){
   id=120+a.stock;voices.say(id,a,a.product)
  }else protest(a,id,track)
  a.cry=voiceLines[id]
  a.lastCry=t
  focus=a;until=t+2.15
  if(walking){until=0}
  else {clearTimeout(timer);$('msg').hidden=true}
  return a
 }
 function camera(){
  if(walking){aim=false;until=0;button.setAttribute('aria-pressed','false')}
  if(t>=until||walking||keys.w||keys.s||keys.arrowup||keys.arrowdown||jx||jy||keys.a||keys.d)focus=null
  cut=!!focus
  bird.visible=!(walking&&firstPerson)&&!aim&&!cut
  reticle.hidden=!aim||cut; bubble.hidden=!voices.update()
  if(cut){
   let a=focus,angle=a.turn
   for(let i=0;i<12;i++){
    angle=a.turn+i*.524+.3*sin(2.15-until+t)
    let valid=true
    for(let r=.45;r<4;r+=.45)if(ground(a.u+r*sin(angle),a.v+r*cos(angle))>.3)valid=false
    if(valid)break
   }
   a.turn=angle
   C.position.set(a.u+3.55*sin(angle),1.63,a.v+3.55*cos(angle))
   C.lookAt(a.u,1.18,a.v)
  }else if(aim){
   let h=Math.max(5.6,p.y),offset=h*.25
   C.position.set(p.x-offset*sin(yaw),h,p.z+offset*cos(yaw))
   const goal=world.aim();C.lookAt(goal.x,Math.min(1.82,h-1),goal.z)
   const eta=goal.seconds,loading=reloading()
   let onTarget=play.level?play.ready():near.some(a=>Math.hypot(a.u-goal.x,a.v-goal.z)<.64&&p.y>2.2)
   const carReady=!play.level&&p.y>2.2&&cars.aim()
   reticle.classList.toggle('ready',!loading&&(onTarget||carReady))
   reticle.dataset.label=p.y<2.2?'Sube un poco':loading?'Recargando':carReady?'¡Carro!':onTarget?'¡Ahora!':eta.toFixed(1)+' s'
  }
  C.updateMatrixWorld()
 }
 const axis=new T.Vector3(0,1,0),tmp=new T.Object3D(),vec=new T.Vector3(),color=new T.Color(),spin=new T.Quaternion()

 function pose(a,draw){
  let age=t-Math.max(a.reaction,a.startled),aside=a.partner&&t-a.reaction>=2.15
  let angry=aside?voices.actor===a:age<(a.startled>a.reaction?1.3:2.25),run=!aside&&t-a.reaction>=2.25&&t-a.reaction<5.6
  if(a.fiesta){angry=age<1.05;run=a.sprint}
  let angle=aside?Math.atan2(a.partner.u-a.u,a.partner.v-a.v):angry?a.turn:Math.atan2(a.dx*a.sign,a.dz*a.sign)
  if(a.domino)angle=Math.atan2(-17-a.u,17-a.v)
  else if(a.film>t||a.cover>t||a.sweep>t)angle=a.turn
  let ca=cos(angle),sa=sin(angle),scale=a.size
  let wave=a.moving?sin(a.phase):0,hop=angry?.21*Math.max(0,sin(Math.min(pi,age*9))):0
  let y=.124+(gpu?riseAt(a.u,a.v):0)+scale*(.025*Math.abs(wave)+hop)
  function pt(x,h,z){
   if(a.duck){
    z+=a.duck*(.22*Math.max(0,h-.91)+.21*Math.max(0,1-Math.abs(h-.5)/.4))
    h-=.42*a.duck*Math.min(1,h/.9)
   }
   return [a.u+scale*(x*ca+z*sa),y+h*scale,a.v+scale*(z*ca-x*sa)]}
  function part(A,B,width,c,depth=width){draw(A,B,scale*width,c,scale*depth,angle)}
  const close=angry||a.fiesta&&play.plus.parade.preview||Math.hypot(p.x-a.u,p.z-a.v)<17
  function cloth(A,B,width,c,depth=width,taper=false){draw(A,B,scale*width,c,scale*depth,angle,taper?2:1)}
  function disc(x,h,z,w,d,thick,c){cloth(pt(x,h-thick/2,z),pt(x,h+thick/2,z),w,c,d)}
  const white='#fffef2',dark='#231c19'
  let gait=wave*(run?.43:.26),tilt=angry?-.075:run?.115:.025
  if(a.regional)cloth(pt(0,.831,0),pt(0,.905,0),.362,a.pants,.256)
  else part(pt(0,.835,0),pt(0,.965,0),.345,a.pants,.26)
  if(a.regional){
   cloth(pt(0,.931,0),pt(0,1.397,tilt),.427,a.shirt,.293,true)
   part(pt(0,1.344,tilt),pt(0,1.368,tilt),.421,a.shirt,.263)
   cloth(pt(0,.903,0),pt(0,.955,0),.378,'#493225',.272)
   if(close){
    const seam='#b1a68f'
    part(pt(0,.946,.132),pt(0,1.396,tilt+.149),.014,seam)
    for(let i=0;i<5;i++){
     let q=i*.213+.1,h=.94+q*.46,z=q*tilt+.139+q*.016
     part(pt(0,h,z),pt(0,h+.004,z),.013,'#6b5944')
    }
    for(let sign of [-1,1]){
     part(pt(sign*.097,1.461,tilt+.069),pt(sign*.029,1.361,tilt+.152),.056,white)
     part(pt(sign*.092,1.45,tilt+.073),pt(sign*.029,1.354,tilt+.151),.011,seam)
    }
    part(pt(.05,1.277,tilt*.74+.146),pt(.134,1.277,tilt*.74+.121),.012,seam)
    part(pt(-.033,.925,.142),pt(.033,.925,.142),.033,'#ac8d57')
   }
  }else{
   part(pt(0,.963,0),pt(0,1.32,tilt),.373,a.shirt,.278)
   part(pt(0,1.22,tilt),pt(0,1.376,tilt),.425,a.shirt,.267)
  }
  part(pt(0,1.39,tilt),pt(0,1.56,tilt),.154,a.skin)
  part(pt(0,1.565,tilt+.018),pt(0,1.69,tilt),.194,a.skin,.223)
  part(pt(0,1.71,tilt-.015),pt(0,1.74,tilt-.018),.213,a.hair,.239)
  part(pt(0,1.615,tilt-.067),pt(0,1.70,tilt-.057),.194,a.hair,.135)
  if(a.long)part(pt(0,1.47,tilt-.125),pt(0,1.69,tilt-.125),.21,a.hair,.135)
  if(a.woven){
   const straw='#eddeaf',braid='#30261f'
   disc(0,1.726,tilt,.523,.489,.018,braid)
   disc(0,1.739,tilt,.502,.47,.012,straw)
   disc(0,1.75,tilt,.435,.405,.012,braid)
   disc(0,1.759,tilt,.377,.349,.009,straw)
   disc(0,1.768,tilt,.308,.295,.01,braid)
   disc(0,1.815,tilt,.244,.257,.104,straw)
   disc(0,1.793,tilt,.251,.263,.028,braid)
   disc(0,1.849,tilt,.248,.26,.013,braid)
   if(close)for(let k=0;k<22;k++){
    let a=k*pi/11,b=a+pi/22
    part(pt(.123*cos(a),1.809,tilt+.13*sin(a)),pt(.123*cos(b),1.841,tilt+.13*sin(b)),.012,braid)
   }
  }else if(a.hat){
   part(pt(0,1.754,tilt),pt(0,1.758,tilt),.218,a.shirt,.24)
   part(pt(-.075,1.718,tilt+.122),pt(.075,1.718,tilt+.122),.042,a.shirt,.17)
  }
  if(a.smear>t)part(pt(0,a.woven?1.886:1.822,tilt),pt(.05,a.woven?1.85:1.758,tilt+.107),.078,white)
  if(close){
   for(let s of [-1,1]){
    part(pt(.092*s,1.623,tilt),pt(.093*s,1.65,tilt),.033,a.skin)
    part(pt(.021*s,1.641,tilt+.111),pt(.047*s,1.642,tilt+.103),.012,dark)
    part(pt(.019*s,1.656,tilt+.111),pt(.053*s,1.664,tilt+.099),.009,a.hair)
    if(!a.regional)part(pt(.102*s,1.395,tilt+.052),pt(.031*s,1.354,tilt+.112),.042,a.shirt)
   }
   part(pt(0,1.645,tilt+.108),pt(0,1.61,tilt+.13),.026,a.skin)
   part(pt(-.018,1.581,tilt+.121),pt(.018,1.581,tilt+.121),angry?.024:.009,'#522d28')
   if(!a.long&&a.id%5===0)part(pt(-.033,1.556,tilt+.101),pt(.033,1.556,tilt+.101),.022,a.hair,.026)
  }
  if(a.product)merchandise(a,pt,part,cloth,disc,close)
  if(a.fiesta)comparsa(a,pt,part,cloth,disc,close)
  for(let s of [-1,1]){
   let hip=pt(s*.106,.9,0),knee=pt(s*.11,.52,.08+s*gait*.49),foot=pt(s*.117,.12+Math.max(0,-s*cos(a.phase))*(a.moving?(run?.21:.09):0),s*gait)
   if(a.regional){
    cloth(hip,knee,.186,a.pants,.192)
    cloth(knee,foot,.177,a.pants,.182,true)
    part(knee,knee,.181,a.pants)
    let lift=Math.max(0,-s*cos(a.phase))*(a.moving?(run?.21:.09):0)
    let x=s*.117,z=s*gait
    // Open leather sandals with a separate sole, bare toes and crossed straps.
    disc(x,lift+.011,z+.061,.127,.292,.025,'#302119')
    disc(x,lift+.027,z+.061,.122,.287,.013,a.leather)
    disc(x,lift+.049,z+.063,.109,.26,.037,a.skin)
    part(pt(x,lift+.061,z),pt(x,lift+.126,z),.095,a.skin)
    for(let f of [-1,1])part(pt(x+.056*f,lift+.046,z+.056),pt(x,lift+.095,z+.129),.033,a.leather)
    if(close){
     for(let f of [-1,1])part(pt(x+.055*f,lift+.043,z+.154),pt(x,lift+.095,z+.083),.026,a.leather)
     part(pt(x,lift+.086,z+.10),pt(x,lift+.056,z+.169),.018,a.leather)
    }
   }else{
    part(hip,knee,.182,a.pants);part(knee,foot,.144,a.pants)
    part(foot,[foot[0]+.15*sa,foot[1]-.04,foot[2]+.15*ca],.132,a.id%2?white:dark)
   }
   let shoulder=pt(.20*s,1.39,tilt),elbow=pt(.256*s,1.105,tilt-.51*s*gait),hand=pt(.23*s,.865+(run?.34:0),tilt+.07-s*gait)
   if(a.fiesta)[elbow,hand]=festHands(a,s,pt)
   if(angry){
    let flail=sin(age*13+s)
    elbow=pt(.45*s,1.55+.17*flail,.025)
    hand=s===1&&age>.47?pt(.065*flail,1.88,tilt+.045):pt(s*(.52+.12*flail),1.84+.18*flail,.12)
   }
   if(a.duck>.18&&(!a.fiesta||a.row<6)){
    elbow=pt(s*.36,1.49,.18);hand=pt(s*.14,1.84,.07)
   }
   if(a.role==='falda'&&s===-1)[elbow,hand]=festHands(a,s,pt)
   if(a.product&&(s<0||!angry)){
    elbow=pt(.32*s,1.04,.08);hand=pt(.29*s,1.01,.37)
   }
   if(a.domino){
    const sip=s<0?Math.max(0,sin(t*.87+a.id))**4:0
    hand=pt(.14*s,1.05+.04*sin(t*2+a.id)+sip*.43,.43-sip*.25)
    if(s>0)part(hand,pt(.14,1.07,.51),.065,'#fff2ce')
    else{part(hand,pt(-.14,1.19+sip*.43,.43-sip*.25),.086,'#faf4dd');part(pt(-.14,1.18+sip*.43,.43-sip*.25),pt(-.14,1.2+sip*.43,.43-sip*.25),.08,'#502816')}
   }
   if(a.film>t&&s===1){
    hand=pt(.18,1.62,.44);elbow=pt(.36,1.3,.28)
    part(hand,pt(.18,1.82,.44),.117,'#152330',.045)
    part(pt(.18,1.67,.47),pt(.18,1.79,.47),.09,'#78b3c8',.022)
   }
   if(a.sweep>t&&s===1){
    hand=pt(.35,1.25,.27)
    part(pt(.32,.23,.53),pt(.37,1.89,.11),.047,'#82532d')
    part(pt(.16,.15,.54),pt(.53,.15,.54),.19,'#c6a462')
   }
   if(s===-1&&a.throwAt-t<.55&&a.throwAt-t>-.29){
    let wind=(t-a.throwAt)*4
    elbow=pt(-.43,1.55,.045)
    hand=pt(-.54,1.881-.11*Math.abs(wind),.25*sin(wind))
    if(wind<0){
     part(pt(-.56,1.867-.11*Math.abs(wind),.25*sin(wind)),pt(-.56,2.109-.11*Math.abs(wind),.25*sin(wind)),.119,'#914c28',.036)
     part(pt(-.56,1.904-.11*Math.abs(wind),.25*sin(wind)+.035),pt(-.56,2.026-.11*Math.abs(wind),.25*sin(wind)+.035),.064,'#f2b548')
    }
   }
   let sleeve=shoulder.map((v,i)=>v*.48+elbow[i]*.52)
   if(a.regional){
    let cuff=elbow.map((v,i)=>a.rolled?v*.72+hand[i]*.28:v*.1+hand[i]*.9)
    part(shoulder,shoulder,.171,a.shirt)
    cloth(shoulder,elbow,.142,a.shirt,.148)
    part(elbow,elbow,.163,a.shirt)
    cloth(elbow,cuff,.124,a.shirt,.13)
    part(cuff,cuff,.135,white)
    part(cuff,hand,.085,a.skin)
   }else{
    part(shoulder,sleeve,.142,a.shirt);part(sleeve,elbow,.105,a.skin)
    part(elbow,hand,.086,a.skin)
   }
   part(hand,[hand[0],hand[1]-.049,hand[2]+.021],.084,a.skin)
  }
 }
 function occluded(a){
  let x=a.u-C.position.x,z=a.v-C.position.z,l=Math.hypot(x,z)
  if(l<10||C.position.y>20||crowd.cut)return false
  if(a.checkAt>t)return a.blocked
  a.checkAt=t+.16
  for(let i=4;i<l-1;i+=3){
   let f=i/l
   if(terrain(C.position.x+f*x,C.position.z+f*z)>2.18*f+(C.position.y+.55)*(1-f))return a.blocked=true
  }
  return a.blocked=false
 }
 const viewCone=gpu&&new T.Frustum(),clipMatrix=gpu&&new T.Matrix4(),bounds=gpu&&new T.Sphere(new T.Vector3(),2.5),tintCache=new Map()
 function render(){
  if(!gpu)return
  candles.clear()
  for(const mesh of partsGPU)mesh.count=0
  const add=(a,b,w,c,d,rot,kind=0)=>{
   let mesh=partsGPU[kind]
   if(mesh.count>=mesh.instanceMatrix.count)return
   tmp.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2)
   vec.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);let len=vec.length()
   tmp.scale.set(w,kind?len:len+w*.68,d)
   tmp.rotation.set(0,rot,0)
   if(len>.001)tmp.quaternion.setFromUnitVectors(axis,vec.normalize()).multiply(spin.setFromAxisAngle(axis,rot))
   tmp.updateMatrix();mesh.setMatrixAt(mesh.count,tmp.matrix);let tint=tintCache.get(c)
   if(!tint){tint=new T.Color(c);tintCache.set(c,tint)}
   mesh.setColorAt(mesh.count++,tint)
  }
  C.updateMatrixWorld()
  viewCone.setFromProjectionMatrix(clipMatrix.multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse))
  const base=riseAt(C.position.x,C.position.z)
  for(let a of near){
   bounds.center.set(a.u,1+riseAt(a.u,a.v)-base,a.v)
   if(viewCone.intersectsSphere(bounds)&&!occluded(a))pose(a,add)
  }
  for(let mesh of partsGPU)if(mesh.count)for(const buf of [mesh.instanceMatrix,mesh.instanceColor]){
   buf.clearUpdateRanges?.();buf.addUpdateRange?.(0,mesh.count*buf.itemSize);buf.needsUpdate=true
  }
 }
 function paint(a,g,project,H){
  let parts=[]
  pose(a,(a,b,w,c,d,angle,kind)=>{
   let A=project(a[0],a[2],a[1]),B=project(b[0],b[2],b[1]),z=(A[2]+B[2])/2
   if(A[2]<.15||B[2]<.15)return
   let wide=w*H*.94/z
   if(kind===2&&w>.3)z-=.09
   if(kind===1&&c==='#493225')z-=.12
   if(kind&&(Math.abs(b[1]-a[1])<.13*w||w<.15&&d>w*1.8)&&Math.hypot(b[0]-a[0],b[2]-a[2])<.004){
    let u=project(a[0]+w*.5*cos(angle),a[2]-w*.5*sin(angle),b[1])
    let v=project(a[0]+d*.5*sin(angle),a[2]+d*.5*cos(angle),b[1])
    let rx=Math.hypot(u[0]-B[0],v[0]-B[0]),ry=Math.hypot(u[1]-B[1],v[1]-B[1])
    parts.push({A,B,z:z-w*.28,wide,c,rx,ry})
   }else parts.push({A,B,z,wide,c,kind})
  })
  if(a.firelight>.01)candleGlow(g,project,H,a,true)
  if(a.role==='falda')canvasSkirt(a,project,parts)
  parts.sort((x,y)=>y.z-x.z)
  g.save()
  let [x,y,z]=project(a.u,a.v,.095)
  if(z>.2){g.beginPath();g.ellipse(x,y,H*.35/z,H*.085/z,0,0,7);g.fillStyle='#15232b50';g.fill()}
  for(let {A,B,z,wide,c,kind,rx,ry,poly,floral,fold} of parts){
   if(poly){
    g.beginPath();for(const q of poly)g.lineTo(q[0],q[1]);g.closePath()
    g.fillStyle=g.strokeStyle=c;g.lineWidth=.65;g.fill();g.stroke()
    g.fillStyle='rgba(47,15,22,'+fold+')';g.fill()
    if(floral&&z<24){
     const [q,r,v,w]=poly,dx=r[0]+v[0]-q[0]-w[0],dy=r[1]+v[1]-q[1]-w[1]
     const size=Math.min(Math.hypot(dx,dy)*.088,H*.024/z)
     if(size>.58){
      g.save();g.clip()
      g.translate((q[0]+r[0]+v[0]+w[0])/4,(q[1]+r[1]+v[1]+w[1])/4)
      g.scale(size,size)
      g.fillStyle='#285a42'
      for(let f of [-1,1]){g.beginPath();g.ellipse(f,1,.49,1.53,-f*.67,0,7);g.fill()}
      g.fillStyle='#df342b'
      for(let i=0;i<5;i++){g.beginPath();g.arc(.69*cos(i*1.257),.69*sin(i*1.257),.62,0,7);g.fill()}
      g.fillStyle='#f9c442';g.beginPath();g.arc(0,0,.44,0,7);g.fill();g.restore()
     }
    }
    continue
   }
   if(rx){
    g.fillStyle=c;g.beginPath();g.ellipse(B[0],(A[1]+B[1])/2,rx,Math.max(.65,ry+Math.abs(A[1]-B[1])/2),0,0,7);g.fill();continue
   }
   let dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy)
   g.save();g.translate((A[0]+B[0])/2,(A[1]+B[1])/2);g.rotate(Math.atan2(dy,dx))
   let r=wide/2
   g.beginPath()
   if(kind){let q=kind===2?r*.86:r;g.moveTo(-l/2,-r);g.lineTo(l/2,-q);g.lineTo(l/2,q);g.lineTo(-l/2,r);g.closePath()}
   else g.ellipse(0,0,l/2+r*.78,r,0,0,7)
   g.fillStyle=c;g.fill()
   if(wide>5){let grad=g.createLinearGradient(0,-r,0,r);grad.addColorStop(0,'#18142355');grad.addColorStop(.65,'#18142300');grad.addColorStop(1,'#18142330');g.fillStyle=grad;g.fill()}
   g.restore()
  }
  if(a.firelight>.01)candleGlow(g,project,H,a,false)
  g.restore()
 }
 return {candles,occluded,update,nearMiss,impact,clear,camera,toggle,paint,render,near,all,get aim(){return aim},get cut(){return cut},get hits(){return hits}}
}

// Draw the same apron, sling and produce in either renderer.
function merchandise(a,pt,part,cloth,disc,close){
 const k=a.stock,cold=k===5
 const bar=(x,y,z,X,Y,Z,w,c)=>part(pt(x,y,z),pt(X,Y,Z),w,c)
 cloth(pt(0,.71,.135),pt(0,1.32,.145),.345,a.pants,.042)
 for(const s of [-1,1])bar(s*.16,1.4,.103,s*.262,1.01,.455,.038,'#6b4832')
 const rim=cold?'#e9faf9':'#efc487'
 disc(0,.929,.43,.65,.46,.184,cold?'#16759c':'#b66b35')
 for(let i=0;i<3;i++)disc(0,.86+.076*i,.43,.67,.47,.018,rim)
 if(close&&!cold)for(let i=0;i<18;i++){
  const x=.319*cos(i*.349),z=.43+.223*sin(i*.349)
  bar(x,.852,z,x,1.016,z,.017,'#754627')
 }
 for(let i=0;i<(cold?3:6);i++){
  const x=(i%3-1)*.169,z=cold?.43:.352+.15*(i>=3?1:0),y=1.058+.013*sin(i*5)
  if(k===0){
   bar(x-.06,y,z-.09,x+.04,y+.038,z+.093,.088,'#784121')
   bar(x+.04,y+.038,z+.093,x+.045,y+.04,z+.102,.077,'#fff3ce')
  }else if(k===1)bar(x,y,z,x+.04,y+.05,z+.03,.119,i%2?'#97bb38':'#e9ac2e')
  else if(k===2){
   bar(x,y,z,x,y+.025,z,.129,'#3c6228')
   bar(x,y+.04,z,x+.029,y+.094,z,.082,'#719635')
  }else if(k===3){
   bar(x-.049,y+.053,z-.08,x,y,z,.067,'#7e9d22')
   bar(x,y,z,x+.06,y+.024,z+.098,.069,'#a9b531')
  }else if(k===4){
   bar(x,y,z-.06,x,y,z+.06,.098,'#d5b461')
   bar(x-.051,y+.04,z,x+.051,y+.04,z,.012,'#76411c')
  }else{
   bar(x,y,z,x,y+.07,z,.163,'#619038')
   disc(x,y+.13,z,.108,.103,.024,'#fff1cd')
   bar(x,y+.13,z,x+.04,y+.255,z,.012,'#e44036')
  }
 }
}
