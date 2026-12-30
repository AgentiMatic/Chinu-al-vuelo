// World pickups and flight state. Coordinates and velocities use metres and seconds.
function sabana(){
 let energy,food,heat,grace,clock,fall,vy,age,night=0,rain=0,phase=0,mode=0,quality=1,wind=0,landing=false
 let trail=[],clip=[],replay=0,lastImpact=0,nextAlert=0
 const titles=['Comida','Salud','Energía'],colors=['#f6b635','#fb5c67','#2cd9dc']
 const icons=titles.map((title,i)=>{
  const canvas=document.createElement('canvas');canvas.width=canvas.height=192
  const g=canvas.getContext('2d')
  function circle(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill()}
  circle(96,96,86,'#092033');circle(96,96,80,'white');circle(96,96,74,colors[i])
  circle(96,96,66,'#122e3b');g.fillStyle=colors[i]
  if(!i){
   g.save();g.translate(94,100);g.rotate(.5)
   for(let x=-1;x<=1;x++)for(let y=-3;y<=2;y++)circle(x*16,y*15,7.3,colors[i])
   g.fillStyle='#7adf81';g.beginPath();g.moveTo(0,50);g.quadraticCurveTo(-38,34,-39,-22);g.quadraticCurveTo(-7,4,0,36);g.quadraticCurveTo(10,0,40,-22);g.quadraticCurveTo(30,38,0,50);g.fill();g.restore()
  }else if(i===1){
   g.beginPath();g.moveTo(96,141);g.bezierCurveTo(5,74,72,31,96,72);g.bezierCurveTo(120,31,187,74,96,141);g.fill()
   g.fillStyle='white';g.fillRect(91,78,10,36);g.fillRect(78,91,36,10)
  }else{
   g.beginPath();for(let q of [[104,41],[59,105],[91,105],[82,151],[135,82],[103,82],[117,41]])g.lineTo(...q);g.fill()
  }
  return canvas
 })
 const items=[],near=[],pool=[]
 function add(x,z,y,k){
  if(ground(x,z)<y-1)items.push({x,z,y,k,cool:0})
 }
 add(0,7,10,0);add(-14,-4,10,1);add(14,-4,10,2)
 for(let [x,z,dx,dz,l] of segments){
  for(let s=22;s<l-8;s+=70){
   let X=x+s*dx/l,Z=z+s*dz/l
   if(Math.max(Math.abs(X),Math.abs(Z))>990||Math.hypot(X,Z)<30||items.some(q=>Math.hypot(q.x-X,q.z-Z)<35))continue
   add(X,Z,[6,10,16,23][items.length%4],items.length%3)
  }
 }
 const mats=R.isWebGLRenderer?icons.map(c=>{let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return new T.SpriteMaterial({map,transparent:true,depthWrite:false})}):[]
 function pickups(dt){
  near.length=0
  for(let a of items){
   if(a.cool>clock||Math.abs(a.x-p.x)>110||Math.abs(a.z-p.z)>110)continue
   a.h=a.y+.32*sin(t*2.8+a.x)
   if(!walking&&!fall&&Math.hypot(a.x-p.x,a.z-p.z,a.h-p.y)<2.35){
    if(a.k===1&&health.hp===100){near.push(a);continue}
    const prev=[food,health.hp,energy][a.k]
    if(a.k===0)food=Math.min(100,food+35)
    if(a.k===1)health.heal(35)
    if(a.k===2)energy=Math.min(100,energy+50)
    a.cool=clock+28
    const gain=Math.ceil([food,health.hp,energy][a.k]-prev)
    note(titles[a.k]+(gain?' +'+gain:' al máximo'))
   }else near.push(a)
  }
  if(!R.isWebGLRenderer)return
  for(let i=0;i<near.length;i++){
   let a=near[i],m=pool[i]
   if(!m){m=new T.Sprite(mats[a.k]);S.add(m);pool.push(m)}
   m.visible=true;m.material=mats[a.k];m.position.set(a.x,a.h+riseAt(a.x,a.z),a.z)
   m.scale.setScalar(2.45+.15*sin(t*3+a.z))
  }
  for(let i=near.length;i<pool.length;i++)pool[i].visible=false
 }
 function map(g){
  for(let a of near){g.fillStyle=colors[a.k];g.strokeStyle='#152e36';g.lineWidth=1.5;g.beginPath();g.arc(a.x,a.z,4.8,0,2*pi);g.fill();g.stroke()}
  for(let s of shops){const [x,z,X,Z]=s.edge;g.fillStyle=s.color;g.fillRect((x+X)/2-5,(z+Z)/2-4,10,8)}
 }
 function hud(){
  const stars=Math.ceil(heat/4)
  $('resources').innerHTML='<span title="Comida">🌽 '+Math.ceil(food)+'</span><span title="Energía">ϟ '+Math.ceil(energy)+'</span>'
  $('wanted').textContent=stars?'★'.repeat(stars)+'☆'.repeat(5-stars):''
  $('wanted').hidden=!stars
 }
 function reset(){
  food=energy=100;heat=grace=clock=vy=age=replay=lastImpact=nextAlert=0;fall=null;landing=false
  trail=[];clip=[];near.length=0;for(let a of items)a.cool=0
  for(let m of pool)m.visible=false
  for(let a of actors){a.x=a.homeX;a.z=a.homeZ;a.y=a.kind==='Dron'||a.kind==='Gavilán'?22:0;a.active=false;a.root.visible=false}
  fauna.reset()
  for(let m of motos.fleet)m.chasing=false
  $('cinematic').hidden=true;hud()
 }
 function hit(kind,damage){
  if(fall||walking||!damage)return
  fall={kind,damage,heading:yaw,start:p.y,sign:speed<0?-1:1}
  age=0;vy=2.6;speed=0;landing=false;lastImpact=t
  $('cinematic').hidden=false;$('cinematic').textContent=kind+'  ·  −'+damage+' ♥'
 }
 function strike(kind,force){
  if(fall||walking||!play.vulnerable)return
  const loss=health.impact(force)
  if(loss)hit(kind,loss)
 }
 function tumble(dt){
  const f=fall
  if(!f)return
  age+=dt
  const slow=age<.32?.46:1
  vy-=dt*slow*23
  let kick=Math.max(0,1-age*1.8)*dt*4*f.sign
  let x=p.x-kick*sin(f.heading),z=p.z+kick*cos(f.heading)
  if(ground(x,z)+.58<p.y){p.x=x;p.z=z}
  const floor=ground(p.x,p.z)+.59
  p.y=Math.max(floor,p.y+vy*dt*slow)
  if(p.y<=floor+.01&&vy<0&&!landing){landing=true;vy=2;f.groundAt=age}
  if(landing&&age-f.groundAt>.43||health.hp>0&&age>1.6){
   fall=null;vy=0;$('cinematic').hidden=true
   if(!health.hp)play.crash()
  }
 }
 function view(){
  const threat=play.threat
  if(threat&&!walking&&!fall&&threat.time-play.elapsed<1.12&&Math.hypot(p.x-threat.x,p.z-threat.z,p.y-threat.y)<3.4){
   bird.visible=true;$('reticle').hidden=true
   const side=yaw+1.12
   const X=p.x+7*sin(side),Z=p.z+7*cos(side)
   C.position.set(X,Math.max(p.y+.9,ground(X,Z)+1.1),Z)
   C.lookAt(p.x,p.y-Math.min(2,(threat.time-play.elapsed)*3),p.z)
   C.updateMatrixWorld()
  }
  if(fall){
   bird.visible=true;$('reticle').hidden=true
   let f=fall,angle=yaw+1.06*f.sign+age*.68,spin=landing?1.1*Math.max(0,1-(age-f.groundAt)/.45):Math.min(6.28,age*6.7)
   bird.rotation.set(.47*sin(5*age),-yaw+age*2,spin*f.sign,'YXZ')
   pose(age*26,landing,false,.65)
   let dist=5.6
   for(let d=.6;d<dist;d+=.4)if(ground(p.x+sin(angle)*d,p.z+cos(angle)*d)>p.y+d*.3){dist=d;break}
   C.position.set(p.x+sin(angle)*dist,p.y+1.2+dist*.25,p.z+cos(angle)*dist);C.lookAt(p)
   C.rotateZ(.083*sin(age*32)*Math.exp(-age*4))
   C.updateMatrixWorld()
  }
  fauna.warning()
  if(!walking&&!replay&&play.playing){
   trail.push([t,p.clone(),bird.rotation.clone(),C.position.clone(),C.quaternion.clone(),bird.visible,drops.map(m=>m.position.clone()),$('flip').hidden?null:[$('flip').style.left,$('flip').style.top,$('flip').style.transform]])
   while(trail.length>2&&trail[0][0]<t-3.6)trail.shift()
   if(lastImpact&&t-lastImpact<2.1)clip=trail.slice()
  }
 }
 function startReplay(){
  if(clip.length<2||fall)return
  $('hawkArc').hidden=$('hawkLabel').hidden=true
  replay=.001;voices.pause();$('cinematic').hidden=false;$('cinematic').textContent='Repetición · ½×'
 }
 const ghosts=[]
 function replayFrame(dt){
  replay+=dt*.5
  const time=clip[0][0]+replay,frame=clip.find(q=>q[0]>=time)
  if(!frame){$('flip').hidden=true;replay=0;$('cinematic').hidden=true;voices.unlock();return}
  const pos=p.clone(),rot=bird.rotation.clone(),visible=bird.visible,cam=C.position.clone(),quat=C.quaternion.clone()
  p.copy(frame[1]);bird.rotation.copy(frame[2]);bird.visible=frame[5];pose(time*15,false,false,.3)
  C.position.copy(frame[3]);C.quaternion.copy(frame[4]);C.updateMatrixWorld()
  const live=drops
  for(let m of live)m.visible=false
  drops=frame[6].map((v,i)=>{
   const m=ghosts[i]??(ghosts[i]=ball(0xfffbea,0,0,0,.48,.75,.48,S))
   m.position.copy(v);m.visible=true;return m
  })
  const shoeEl=$('flip')
  shoeEl.hidden=!frame[7]
  if(frame[7])[shoeEl.style.left,shoeEl.style.top,shoeEl.style.transform]=frame[7]
  film()
  for(let m of drops)m.visible=false
  drops=live;for(let m of live)m.visible=true
  p.copy(pos);bird.rotation.copy(rot);bird.visible=visible;C.position.copy(cam);C.quaternion.copy(quat)
 }
 function trouble(){heat=Math.min(20,heat+2);grace=10;lastImpact=t}
 function tick(dt,up){
  if(!play.playing)return
  clock+=dt;phase=(phase+dt/240)%1
  grace=Math.max(0,grace-dt)
  const resting=p.y<=ground(p.x,p.z)+.64&&Math.abs(speed)<1
  heat=Math.max(0,heat-dt*(resting?.98:grace?0:.31))
  if(!walking&&!fall){
   const fast=Math.abs(speed)>24
   energy=Math.min(100,Math.max(0,energy+dt*(resting?17:fast?-8:up>0?-5:food>0?3:1)))
   food=Math.max(0,food-dt*(fast?.8:.28))
  }
  pickups(dt);climate(dt);pursuit(dt)
 }
 const fauna=wildlife(),actors=[],hemi=S.children.find(m=>m.isHemisphereLight)
 const presets=['Automático','Día','Atardecer','Noche','Aguacero']
 let lighting=0
 const glow=[]
 if(R.isWebGLRenderer){
  for(let i=0;i<3;i++){
   const light=new T.PointLight(0xffc344,0,20,1.65)
   S.add(light);glow.push(light)
  }
 }
 let lampTime=-1
 function climate(dt){
  let state=play.plus.mode==='night'?3:mode|| (phase<.38?1:phase<.54?2:phase<.79?3:phase<.92?4:1)
  if(weather.dusk!==(state===2||state===3))weather.shift()
  night+=(+(state===3)-night)*dt*.65;rain+=(+(state===4)-rain)*dt
  wind=(.16+rain*2.6)*sin(clock*.57)
  sun.intensity=(weather.dusk?1.19:1.55)*(1-night*.89-rain*.68)
  hemi.intensity=(weather.dusk?1.12:1.57)*(1-night*.21-rain*.3)
  lighting+=((state===3?1:state===2?.57:0)-lighting)*(1-Math.exp(-2.1*dt))
  if(glow.length){
   if(lighting>.005&&(lampTime<t||lampTime>t+.2)){
    lampTime=t+.18
    const near=[]
    for(const q of lamps){
     const d=(q.lx-C.position.x)**2+(q.lz-C.position.z)**2
     if(d<42*42){q.cost=d;near.push(q)}
    }
    near.sort((a,b)=>a.cost-b.cost)
    const wanted=near.slice(0,glow.length)
    // Keep existing assignments as their distance order changes.
    const spare=wanted.filter(q=>!glow.some(l=>l.targetLamp===q))
    for(const l of glow)if(!wanted.includes(l.targetLamp))l.targetLamp=spare.pop()
   }
   for(const l of glow){
    const q=l.targetLamp
    if(l.currentLamp!==q){
     l.intensity*=Math.exp(-21*dt)
     if(l.intensity>.65)continue
     l.currentLamp=q
     if(q)l.position.set(q.lx,q.ly-.29,q.lz)
    }
    const fade=q?Math.max(0,Math.min(1,(38-Math.sqrt(q.cost))/15)):0
    const power=q?lighting*fade*(q.park?31:73):0
    l.intensity+=(power-l.intensity)*(1-Math.exp(-9*dt))
    if(lighting<.005)l.intensity=0
   }
  }
  const shade=$('skyShade')
  shade.style.opacity=.31*night+.23*rain
  $('rain').hidden=rain<.12
  const label=['','☀ Día','◒ Tarde','☾ Noche','☂ Lluvia'][state]
  if($('day').textContent!==label)$('day').textContent=label
 }
 function change(){
  mode=(mode+1)%5;note('Clima · '+presets[mode]);persist()
 }
 function persist(){try{localStorage.setItem('chinu.visual',JSON.stringify([quality,mode]))}catch{}}
 function settings(){
  return '<div class="pair">'+['Detalle · '+['Bajo','Medio','Alto'][quality],'Clima · '+presets[mode]].map((label,i)=>'<button data-act="'+(i?'climate':'quality')+'">'+label+'</button>').join('')+'</div>'
 }
 function detail(){
  quality=(quality+1)%3;persist();resolution()
 }
 try{let [q,m]=JSON.parse(localStorage.getItem('chinu.visual'));if([0,1,2].includes(q))quality=q;if(presets[m])mode=m}catch{}
 function actor(kind,x,z,y){
  let a={kind,x,z,y,homeX:x,homeZ:z,angle:0,id:actors.length,parts:[],active:false}
  const root=a.root=group()
  function form(c,x,y,z,w,h,d,tilt=0){
   let part=ball(c,x,y,z,w,h,d,root,tilt)
   a.parts.push({c,x,y,z,w,h,d,part});return part
  }
  let black=0x252529
  if(kind==='Dron'){
   form(0xe6e7e0,0,0,0,.74,.26,.44);form(black,0,-.13,.19,.19,.19,.2)
   for(let f of [-1,1])for(let s of [-1,1]){
    form(black,.29*f,.05,.3*s,.11,.09,.72)
    form(black,.32*f,.15,.56*s,.57,.03,.1)
    form(f<0?0xf03525:0x22efb7,.32*f,.07,.56*s,.1,.09,.1)
   }
  }else if(kind==='Policía'){
   form(0x35412a,0,1.1,0,.52,.76,.34);form(0xd7fb52,0,1.27,0,.55,.36,.38)
   form(0x925433,0,1.62,.01,.32,.36,.33);form(0x243428,0,1.79,.03,.4,.14,.46)
   for(let s of [-1,1]){form(0x283429,.13*s,.47,0,.2,.86,.24);form(0x35442c,.28*s,1.18,.09,.17,.54,.19)}
  }else fauna.rig(a)
  root.visible=false;actors.push(a)
 }
 for(let i=0;i<9;i++)actor(i%2?'Gato':'Perro',i%2?-16:17,24-i*7,0)
 actor('Policía',-22,16,0);actor('Policía',16,-16,0);actor('Gavilán',20,10,21);actor('Dron',-10,3,24)
 function pursuit(dt){
  for(let a of actors){
   let drone=a.kind==='Dron',hawk=a.kind==='Gavilán',cop=a.kind==='Policía',air=drone||hawk
   a.active=drone?heat>16:cop?heat>12:hawk?fauna.approach(play.elapsed):true
   a.root.visible=a.active&&Math.hypot(a.x-p.x,a.z-p.z)<125
   if(!a.active)continue
   if(!air&&!cop){
    const bite=fauna.patrol(a,dt,clock)
    a.active=a.root.visible=!!a.route
    if(!a.active)continue
    a.root.position.set(a.x,a.y+riseAt(a.x,a.z),a.z);a.root.rotation.y=a.angle
    if(bite&&clock>nextAlert&&!fall&&!walking){strike(a.kind,12);nextAlert=clock+7}
    continue
   }
   let x=p.x,z=p.z
   let d=Math.hypot(x-a.x,z-a.z)
   if(hawk&&(a.leaving||d>85)){
    a.leaving=true;a.x+=sin(a.angle)*dt*17;a.z+=cos(a.angle)*dt*17;a.y+=dt*6
    a.root.position.set(a.x,a.y+riseAt(a.x,a.z),a.z);a.pose(clock)
    continue
   }
   if(d>85){
    const candidate=crowd.near.find(q=>Math.hypot(x-q.u,z-q.v)>22&&Math.hypot(x-q.u,z-q.v)<40&&ground(q.u,q.v)<.5)
    if(candidate){a.x=candidate.u;a.z=candidate.v;d=28}
    else if(air){a.x=x-21;a.z=z+11;d=24}
   }
   a.angle=Math.atan2(x-a.x,z-a.z)
   let step=Math.min(d,(drone?24:hawk?16:5)*dt)
   let X=a.x+sin(a.angle)*step,Z=a.z+cos(a.angle)*step,H=ground(X,Z)
   if(air||H<.55){a.x=X;a.z=Z}
   else if(ground(X,a.z)<.55)a.x=X
   else if(ground(a.x,Z)<.55)a.z=Z
   a.y=air?Math.max(H+1.5,a.y+Math.max(-dt*8,Math.min(dt*8,p.y+.23-a.y))):.1
   a.root.position.set(a.x,a.y+riseAt(a.x,a.z),a.z);a.root.rotation.y=a.angle
   if(hawk)a.pose(clock)
   else for(let [i,q] of a.parts.entries()){
    if(drone&&q.w===.57)q.part.rotation.y=t*56
    if(!air&&q.y<.5)q.part.rotation.x=sin(t*12+i*pi)*.5
   }
   if(hawk&&d<1.5&&Math.abs(p.y-a.y)<1)a.leaving=true
   if(d<1.5&&p.y-a.y<(air?1:cop?2.3:1.1)&&a.y-p.y<1&&clock>nextAlert&&!fall&&!walking){
    strike(a.kind,drone?20:12);nextAlert=clock+7
   }
  }
  fauna.sync()
  for(let m of motos.near){
   let dist=Math.hypot(m.x-p.x,m.z-p.z)
   if(heat>8&&dist<35&&dist>2&&!m.hold&&(p.x-m.x)*m.a+(p.z-m.z)*m.b>0)m.chasing=true
   else m.chasing=false
  }
 }
 function soft(visible,project){
  for(let a of actors)if(a.active){
   const d=project(a.x,a.z,a.y+.5)[2]
   if(d>.5&&d<80)visible.push([d,{animal:a}])
  }
  for(let a of near){
   const [x,y,d]=project(a.x,a.z,a.h)
   if(d>1)visible.push([d,{icon:icons[a.k],x,y}])
  }
 }
 function paint(g,a,project,h){
  if(a.fauna){
   a.root.updateMatrixWorld(true)
   const parts=[]
   for(const q of a.parts){
    const e=q.part.matrixWorld.elements
    const center=project(e[12],e[14],e[13]-riseAt(a.x,a.z))
    const [x,y,d]=center
    if(d<.3)continue
    let A=0,B=0,D=0
    for(let i of [0,4,8]){
     const [u,v]=project(e[12]+e[i]*.5,e[14]+e[i+2]*.5,e[13]-riseAt(a.x,a.z)+e[i+1]*.5)
     A+=(u-x)**2;B+=(u-x)*(v-y);D+=(v-y)**2
    }
    const delta=Math.hypot(A-D,2*B)
    parts.push({x,y,d,w:Math.sqrt((A+D+delta)/2),r:Math.sqrt(Math.max(.04,(A+D-delta)/2)),angle:.5*Math.atan2(2*B,A-D),q})
   }
   for(const {x,y,w,r,angle,q} of parts.sort((a,b)=>b.d-a.d)){
    g.save();g.translate(x,y);g.rotate(angle)
    const gradient=g.createLinearGradient(0,-r,0,r)
    gradient.addColorStop(0,q.color.getStyle());gradient.addColorStop(1,q.color.clone().multiplyScalar(.39).getStyle())
    g.fillStyle=gradient;g.beginPath();g.ellipse(0,0,w,r,0,0,2*pi);g.fill()
    if(q.tex!==3&&w>3){
     g.clip();g.strokeStyle='#28190b66';g.lineWidth=Math.max(.6,w*.044)
     for(let j=-3;j<=3;j++){g.beginPath();g.moveTo(j*w/4,-r);g.lineTo(j*w/4+w*.13,r*.42);g.stroke()}
    }
    g.restore()
   }
   return
  }
  for(let q of a.parts){
   let [x,y,d]=project(a.x+q.x*cos(a.angle)+q.z*sin(a.angle),a.z+q.z*cos(a.angle)-q.x*sin(a.angle),a.y+q.y)
   if(d<.3)continue
   let scale=h*.5/d*a.root.scale.x
   g.fillStyle='#'+q.c.toString(16).padStart(6,'0');g.beginPath()
   g.ellipse(x,y,scale*Math.max(q.w,q.d*.68),scale*q.h,q.part.rotation.z,0,2*pi);g.fill()
  }
 }
 function aim(height=1.82){
  const seconds=Math.sqrt(Math.max(0,2*(p.y-.42-height)/31))
  return {x:p.x+(speed*.72*sin(yaw)+wind)*seconds,z:p.z-speed*.72*cos(yaw)*seconds,seconds}
 }
 return {animalSound:fauna.sound,eat(){food=Math.min(100,food+20)},get rain(){return rain},aim,tick,hud,map,soft,paint,reset,hit,strike,tumble,view,trouble,startReplay,replayFrame,settings,change,detail,
 get replay(){return replay},get hasClip(){return clip.length>1&&!fall},get fall(){return fall},get stars(){return Math.ceil(heat/4)},get lighting(){return lighting},get night(){return night},get wind(){return wind},
 get power(){return (.55+.45*Math.min(1,energy/24))*(.78+.22*Math.min(1,food/15))},get quality(){return quality},get items(){return items}}
}
