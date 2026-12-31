const T=THREE,$=id=>document.getElementById(id),S=new T.Scene,C=new T.PerspectiveCamera(56,1,.12,700),R=renderer()
document.body.append(R.domElement)
const touchScreen=matchMedia('(pointer:coarse)').matches
const scaleLimits=touchScreen?[.85,1.18,1.7]:[.85,1.45,2]
let qualityScale=scaleLimits[1]
function resize(){C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix();R.setPixelRatio(Math.min(devicePixelRatio,qualityScale));R.setSize(innerWidth,innerHeight)}
onresize=resize;resize()
const pi=Math.PI,{sin,cos}=Math
let seed=15,rand=()=>((seed=seed*16807%2147483647)/2147483647),pick=a=>a[Math.floor(rand()*a.length)]
S.background=new T.Color(0xd9e5eb);S.fog=new T.FogExp2(0xd9e5eb,.0036)
S.add(new T.HemisphereLight(0xfffaff,0xffddcd,1.58))
let sun=new T.DirectionalLight(0xffefd1,1.43);sun.position.set(-60,90,40);S.add(sun)
const cube=new T.BoxGeometry(),round=new T.SphereGeometry(.5,12,8),leaf=new T.DodecahedronGeometry(.5),tube=new T.CylinderGeometry(.5,.5,1,12),batch=new Map,solids=[]
function group(parent=S){let g=new T.Group;parent.add(g);return g}
function obj(geo,c,x,y,z,w,h,d,parent,rz=0,ry=0,rx=0){
let m=parent?new T.Mesh(geo,new T.MeshStandardMaterial({color:c,flatShading:false})):new T.Object3D
m.position.set(x,parent?y:y+riseAt(x,z),z);m.scale.set(w,h,d);m.rotation.set(rx,ry,rz,'YXZ')
if(parent){parent.add(m);m.castShadow=true;m.receiveShadow=true}else{m.updateMatrix();if(!batch.has(geo))batch.set(geo,[]);batch.get(geo).push([m.matrix,new T.Color(c)])}return m}
const box=(...a)=>obj(cube,...a),ball=(...a)=>obj(round,...a),cyl=(...a)=>obj(tube,...a),solid=(x,z,w,d,h)=>solids.push({x,z,w:w/2,d:d/2,h})
const wood=0x79452e
const surveyedCount=homes.length
homes.push(...inferred)
for(let a of homes)if(a.reduce((s,[x,z],i)=>s+x*a[(i+1)%a.length][1]-z*a[(i+1)%a.length][0],0)<0)a.reverse()
for(let list of [homes,roads.map(r=>r[2]),parks.map(r=>r[1]),[grove]])for(let pts of list)for(let q of pts)q[0]*=-1
const compressed=assets()


const segments=[]
for(let [name,w,pts] of roads)for(let i=1;i<pts.length;i++){
 let [x,z]=pts[i-1],[u,v]=pts[i],l=Math.hypot(u-x,v-z),a=Math.atan2(u-x,v-z)
 segments.push([x,z,u-x,v-z,l,name])
}
const {terrain,blocks,layers,geo,crowns,sprite,el:facades,roofs,mango,trees}=town()
shopDetails()
const churchShell=parish()
const poles=utilities(),lamps=streetLamps(poles)
for(let [geo,all] of batch){
 let chunks={}
 for(let pair of all){let e=pair[0].elements,k=Math.floor(e[12]/100)+','+Math.floor(e[14]/100);(chunks[k]??=[]).push(pair)}
 for(let list of Object.values(chunks)){let mesh=new T.InstancedMesh(geo,new T.MeshLambertMaterial(),list.length);list.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)});mesh.castShadow=mesh.receiveShadow=true;S.add(mesh)}
}batch.clear()
const landmark=monument(),{shoe,home,pedestal}=landmark
let launchView=1
const chaseCam={heading:0,back:0,pace:0,vertical:0}
const lookTarget=new T.Vector3(),launchEye=new T.Vector3(),launchCenter=new T.Vector3(-.15,2.32,5.5)
function followBird(dt){
 const cam=chaseCam
 const turn=yaw-cam.heading
 cam.heading+=Math.atan2(sin(turn),cos(turn))*(1-Math.exp(-12*dt))
 cam.pace+=(Math.min(1,Math.abs(speed)/38)-cam.pace)*(1-Math.exp(-4*dt))
 cam.vertical+=(Math.max(-1,Math.min(1,climb/11))-cam.vertical)*(1-Math.exp(-6*dt))
 view+=(+horizon-view)*(1-Math.exp(-6*dt))
 const sx=sin(cam.heading),sz=-cos(cam.heading)
 const portrait=Math.max(0,Math.min(1,(1-C.aspect)*2))
 const desired=7.1+portrait*2.6+cam.pace*2.1+(1-view)*2
 const slope=.73-.43*view-.09*cam.vertical*view
 // Pull in immediately at walls, ease back out only after the path clears.
 let clear=desired
 for(let i=.55;i<desired+.35;i+=.4){
  if(ground(p.x-sx*i,p.z-sz*i)+.28>p.y+slope*i){clear=Math.max(.45,i-.42);break}
 }
 cam.back=cam.back?Math.min(clear,cam.back+(desired-cam.back)*(1-Math.exp(-5*dt))):clear
 C.position.set(p.x-sx*cam.back,p.y+slope*cam.back,p.z-sz*cam.back)
 const lead=4+cam.pace*2
 lookTarget.set(p.x+sx*lead,p.y+view*(.65+.47*cam.vertical)-(1-view)*.8,p.z+sz*lead)
}
const {bird,pose}=paloma()
const shadow=cyl(0x2f3737,0,0,0,1.7,.025,1.2,S);shadow.material.transparent=true;shadow.material.opacity=.36
let keys={},jx=0,jy=0,yaw=0,speed=0,t=0,hit=0,count=0,last=-1,p=bird.position,drops=[],spots=[],timer
function note(s){$('msg').textContent=s;$('msg').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('msg').hidden=true,2300)}
let walking=false,firstPerson=false,pitch=0,drag=null
const street=streets(lamps),weather=atmosphere()
let horizon=true,view=1
$('look').setAttribute('aria-pressed','true')
$('look').onclick=()=>{
 if(walking){
  firstPerson=!firstPerson;shadow.visible=!firstPerson
  $('look').setAttribute('aria-pressed',String(!firstPerson));$('look').blur()
  note(firstPerson?'Primera persona':'Tercera persona');return
 }
 horizon=!horizon;$('look').setAttribute('aria-pressed',String(horizon));$('look').blur();note(horizon?'Vista del horizonte':'Vista aérea')}
$('walk').onclick=()=>{streetMode();$('walk').blur()}
R.domElement.addEventListener?.('webglcontextlost',e=>{e.preventDefault();note('Recuperando el mapa…')})
R.domElement.addEventListener?.('webglcontextrestored',()=>{resize();note('Mapa recuperado')})
R.domElement.onpointerdown=e=>{if(walking){R.domElement.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]}}
R.domElement.onpointermove=e=>{if(!drag||!walking)return;yaw-=(e.clientX-drag[0])*.004;pitch=Math.max(-.59,Math.min(.56,pitch+(e.clientY-drag[1])*.003));drag=[e.clientX,e.clientY]}
R.domElement.onlostpointercapture=()=>drag=null
const parked=new Map(),motos=mototaxis(),cars=roadCars(),renderMotos=motoRenderer()
const localScan=scans(),crowd=pedestrians(),city=district(),film=cinema()
const health=flightHealth(),world=sabana()
let climb=0,bank=0,flap=0
function resolution(){
 qualityScale=scaleLimits[world.quality]
 if(typeof innerWidth==='number')resize()
 if(R.shadowMap)R.shadowMap.enabled=world.quality>0
}
resolution();$('day').onclick=world.change
setTimeout(()=>{$('loading').hidden=true},8000)?.unref?.()

let wallContact=null
function showHealth(){
 const hp=health.hp
 $('lifeBar').style.width=hp+'%'
 $('health').style.color=health.delay?'#ff947b':hp<=30?'#ff827a':hp<=60?'#ffd06d':'#7ff1bd'
 $('lifeText').textContent=(health.healing&&hp<100?'+ ':'')+hp
 $('health').setAttribute('aria-label','Vida '+hp+' de 100')
}
function reset(){world.reset();pose(0,true,false,0);climb=bank=flap=0;motos.reset();cars.reset();wallContact=null;health.reset();showHealth();$('bruise').hidden=true;crowd.clear();if(walking)streetMode();p.set(home.x,home.y,home.z);yaw=home.yaw;chaseCam.heading=yaw;chaseCam.back=chaseCam.pace=chaseCam.vertical=0;launchView=view=1;horizon=true;$('look').setAttribute('aria-pressed','true');speed=jx=jy=pitch=0;drag=null;keys={};hit=0;shoe.rotation.z=0;shoe.position.y=pedestal;count=0;for(let m of [...drops,...spots]){S.remove(m);m.material.dispose()};drops=[];spots=[]}
reset();$('reset').onclick=()=>{reset();$('reset').blur()}
function reloading(){return t-last+1e-9<play.breed.reload}
let shownCharge=-1
function showCharge(){
 const fill=reloading()?Math.floor(100*(t-last)/play.breed.reload):100
 if(fill===shownCharge)return
 shownCharge=fill
 $('dropButton').style.setProperty('--charge',fill+'%')
 $('dropMeter').value=fill
}
function fire(){
 if(walking||world.fall||world.replay||health.delay||play.blocked()||reloading())return
 last=t;showCharge()
 // A perched bird releases behind its tail, clear of the supporting ledge.
 const perched=p.y-ground(p.x,p.z)<.82
 let x=p.x,z=p.z
 if(perched)for(let offset=.98;offset>.1;offset-=.1){
  const u=p.x-sin(yaw)*offset,v=p.z+cos(yaw)*offset
  if(ground(u,v)<p.y-.3){x=u;z=v;break}
 }
 const m=ball(0xfffbea,x,p.y-(perched?.08:.42),z,.48,.75,.48,S)
 m.gravity=play.breed.gravity
 m.v=perched?-1.4:0
 m.vx=sin(yaw)*(speed*.72-(perched?1.35:0))
 m.vz=-cos(yaw)*(speed*.72-(perched?1.35:0))
 m.size=.8+(count%4)*.14;m.scale.multiplyScalar(m.size);m.alt=p.y;drops.push(m);count++;play.shot();next=0
 $('dropButton').animate?.([{transform:'scale(.9)',boxShadow:'0 0 0 4px #ffd65a'},{transform:'scale(1)',boxShadow:'0 0 0 10px transparent'}],230)
}
function key(k,v){if(v&&!keys[k]&&k===' ')fire();keys[k]=v}
onkeydown=e=>{
if(world.replay)return
if(e.key==='Escape'){if(!e.repeat)play.escape();return}
if(play.menu||world.fall||world.replay)return
if(e.key===' '&&e.repeat){e.preventDefault();return}
if(e.key.toLowerCase()==='p'&&!e.repeat)play.plus.props.sit()
if(e.key.toLowerCase()==='f' &&!e.repeat)crowd.toggle()
if(e.key.toLowerCase()==="c"&&!e.repeat)$('look').click();if(e.key.toLowerCase()==="v"&&!e.repeat)streetMode();if(e.key===' '||e.key.startsWith('Arrow'))e.preventDefault();key(e.key.toLowerCase(),true)}
onkeyup=e=>key(e.key.toLowerCase(),false)
onblur=()=>{keys={};jx=jy=0}
for(let b of document.querySelectorAll('[data-k]')){
 const k=b.dataset.k==='drop'?' ':b.dataset.k
 let pointer=null
 b.onpointerdown=e=>{
  if(pointer!==null)return
  pointer=e.pointerId
  key(k,true)
  try{b.setPointerCapture(e.pointerId)}catch{pointer=null;key(k,false)}
 }
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{
  if(pointer===e.pointerId){pointer=null;key(k,false)}
 }
 if(k===' ')b.onclick=e=>{if(e.detail===0)fire();b.blur()}
}
let pad=$('pad')
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);pad.onpointermove(e)}
pad.onpointermove=e=>{if(!pad.hasPointerCapture(e.pointerId))return
 let r=pad.getBoundingClientRect(),x=e.clientX-r.x-58,y=e.clientY-r.y-58,d=Math.max(40,Math.hypot(x,y));jx=x/d;jy=-y/d;$('stick').style.transform='translate('+40*jx+'px,'+40*-jy+'px)'}
pad.onlostpointercapture=()=>{jx=jy=0;$('stick').style.transform=''}

const play=campaign()
$('glide3').onclick=()=>play.plus.flip()
$('sit3').onclick=()=>play.plus.props.sit()
if(typeof navigator!=='undefined'&&navigator.serviceWorker&&location.protocol==='https:')navigator.serviceWorker.register('./sw.js').catch(()=>{})
for(const [i,id] of ['olimpica','ara'].entries())$(id).onclick=()=>{
 if(world.fall||world.replay||play.level)return
 if(walking)streetMode()
 if(crowd.aim)crowd.toggle()
 const s=shops[i],[x,z,X,Z]=s.edge
 speed=climb=bank=0;yaw=i?0:pi;keys={}
 p.set((x+X)/2,4,(z+Z)/2+(i?12:-10))
 horizon=true;$('look').setAttribute('aria-pressed','true')
 $('close').click();note(s.name+' · '+s.address+' · Recreación')
}
function vehicleKey(x,z){return Math.floor(x/12)*10000+Math.floor(z/12)}
function ground(x,z){let y=Math.max(terrain(x,z),localScan.height(x,z));for(let a of solids)if(Math.abs(x-a.x)<a.w&&Math.abs(z-a.z)<a.d)y=Math.max(y,a.h)
 for(let a of parked.get(vehicleKey(x,z))||[]){let u=x-a.x,v=z-a.z
 if(a.a!==undefined){if(Math.abs(u)>3||Math.abs(v)>3)continue;[u,v]=[u*a.a+v*a.b,v*a.a-u*a.b]}
 if(Math.abs(u)<a.w&&Math.abs(v)<a.d)y=Math.max(y,a.h)}return y}
const g=$('map').getContext('2d')
let outlines=false
const mini=document.createElement('canvas'),ink=mini.getContext('2d')
mini.width=mini.height=512
let mapX=Infinity,mapZ=Infinity,mapStyle
function mapBase(){
 if(mapStyle===outlines&&Math.max(Math.abs(p.x-mapX),Math.abs(p.z-mapZ))<80)return
 mapStyle=outlines;mapX=Math.round(p.x);mapZ=Math.round(p.z)
 ink.setTransform(1,0,0,1,256-mapX,256-mapZ)
 ink.fillStyle='#efe4c9';ink.fillRect(mapX-256,mapZ-256,512,512)
 function path(pts){ink.beginPath();for(let q of pts)ink.lineTo(q[0],q[1])}
 for(let [,pts] of parks){path(pts);ink.fillStyle='#86bb72';ink.fill()}
 ink.strokeStyle='#fff'
 for(let [,w,pts] of roads){
  if(!pts.some(q=>Math.abs(q[0]-mapX)<400&&Math.abs(q[1]-mapZ)<400))continue
  path(pts);ink.lineWidth=w+2;ink.stroke()
 }
 blocks.forEach((b,i)=>{
  if((outlines||b.parish)&&Math.abs(b.x-mapX)<300&&Math.abs(b.z-mapZ)<300){
   path(b.pts);ink.fillStyle=b.parish?'#ac744f':i>=surveyedCount?'#c47534':i<survey.osm?'#178276':'#46789c';ink.fill()
  }
 })
}
$('map').onclick=()=>{outlines=!outlines;note(outlines?'Verde · OSM     Azul · Microsoft     Naranja · Estimación':'Mapa de calles')}
function hud(){world.hud();showHealth();maps();if(!$('report').hidden)city.info();
g.fillStyle='#efe4c9';g.fillRect(0,0,240,240);g.save();g.translate(120,120);g.rotate(-yaw);g.translate(-p.x,-p.z)
function path(pts){g.beginPath();for(let a of pts)g.lineTo(...a)}
mapBase();g.drawImage(mini,mapX-256,mapZ-256)
g.fillStyle='#ed972a';g.beginPath();g.arc(0,0,7,0,7);g.fill()
g.fillStyle='#326194';for(const c of cars.near)g.fillRect(c.x-3,c.z-2,6,4)
for(let m of motos.near){g.fillStyle=m.hold?'#ae2d1a':'#db9413';g.fillRect(m.x-2.5,m.z-2.5,5,5)}
for(let a of crowd.near){g.fillStyle=a.smear>t?'#d52c22':'#953c64';g.beginPath();g.arc(a.u,a.v,3,0,7);g.fill()}
world.map(g);play.drawMap(g);g.restore();g.fillStyle='#114544';path([[120,102],[133,134],[120,128],[107,134]]);g.fill()
let best=Infinity,title='Chinú · Córdoba'
for(let [x,z,a,b,l,n] of segments){if(!n||Math.abs(x-p.x)>l+best||Math.abs(z-p.z)>l+best)continue;let u=Math.min(1,Math.max(0,((p.x-x)*a+(p.z-z)*b)/l/l)),d=Math.hypot(p.x-x-u*a,p.z-z-u*b);if(d<best){best=d;title=n}}
$('zone').textContent=Math.abs(p.x)<31&&p.z>-105&&p.z<30?(p.z< -42&&Math.abs(p.x)<17?'San Francisco de Asís':'Parque principal'):title
$('flightInfo').textContent='↑ '+Math.floor(p.y)+' m · '+Math.round(Math.hypot(speed,climb)*3.6)+' km/h　🎯 '+crowd.hits+'/'+count}
let prev=performance.now(),next=0
function frame(now){
if(world.replay){world.replayFrame(Math.min(.1,(now-prev)/1000));play.sync(now);prev=now;requestAnimationFrame(frame);return}
play.tick(now)
play.plus.gamepad()
if(play.frozen){prev=now;requestAnimationFrame(frame);return}
const elapsedMs=now-prev
let dt=Math.min(.08,elapsedMs/1000)*(play.plus.slow?.42:1);prev=now;t+=dt
const controller=play.plus.pad
play.plus.step(dt,elapsedMs)
motos.update(dt);cars.update(dt,play.plus.props.signals)
let turn=(controller.x||0)+jx+ +(keys.d||keys.arrowright||0)- +(keys.a||keys.arrowleft||0),up=(controller.up||0)+ +(keys.arrowup||keys.e||0)- +(keys.arrowdown||keys.q||0)
world.tick(dt,up)
if(world.fall){turn=up=bank=0;climb=0;world.tumble(dt);if(play.frozen){requestAnimationFrame(frame);return}}
bank+=(turn-bank)*(1-Math.exp(-10*dt))
yaw+=bank*dt*1.96/(1+Math.abs(speed)*.013)
let target=(controller.y||0)*22+jy*(jy>.85?34:22)+(keys.w?keys.shift?42:22:0)-(keys.s?12:0)
if(play.plus.gliding)target=Math.max(target,Math.min(36,Math.max(10,speed*.975)))
if(!walking&&up<0&&target>0&&p.y>4)target+=Math.min(12,-climb*.9)
if(!walking)target*=play.breed.flight
if(walking){
 const pace=keys.shift||jy>.88?5.5:1.85
 target=pace*Math.max(-.75,Math.min(1,(controller.y||0)+jy+(keys.w?1:0)-(keys.s?1:0)))
}
if(crowd.aim&&!walking)target*=.21
if(!walking&&health.delay)target*=.28
if(!walking)target*=world.power
if(world.fall)target=0
speed+=(target-speed)*(1-Math.exp(-dt*(walking?7:target*speed<0?6:target===0?3.8:2.65)))
climb+=((up*11*play.breed.lift*world.power)-climb)*(1-Math.exp(-dt*8))
let dx=sin(yaw),dz=-cos(yaw)
// Sweep the flight path so a fast bird cannot skip a narrow vehicle in one frame.
let moved=0,travel=speed*dt,steps=Math.max(1,Math.ceil(Math.abs(travel)/.35))
let height=ground(p.x,p.z),oldY=p.y
const canHit=!walking&&!world.fall&&play.vulnerable
let loss=0
if(walking)p.y=height+.59
else p.y=Math.min(109,Math.max(height+.59,p.y+climb*dt))
health.advance(dt,canHit&&up<0?oldY-p.y:0)
if(canHit&&up<0&&p.y<=height+.591)loss=health.impact(0,true)
if(wallContact&&Math.hypot(p.x-wallContact.x,p.z-wallContact.z)>1.5)wallContact=null
for(let step=0;step<steps&&travel!==0;step++){
 let x=p.x+travel*dx/steps,z=p.z+travel*dz/steps
 if(Math.max(Math.abs(x),Math.abs(z))>1000){
  speed=0;if($('msg').hidden)note('Borde del mapa · Gira para volver');break
 }
 let top=Math.max(ground(x,z),p.y<2.49&&motos.at({x,z})?1.91:p.y<2.09&&cars.at(x,z)?1.5:0)
 if(top+.58>p.y+(walking?.13:0)){
  if(canHit&&!loss&&!wallContact)loss=health.impact(speed)
  if(canHit)wallContact={x:p.x,z:p.z}
  speed=0
  if(!loss&&!health.delay&&$('msg').hidden)note(walking?'Gira o vuelve a volar':'Sube para pasar por encima')
  break
 }
 p.x=x;p.z=z;height=top;moved+=travel/steps;if(walking)p.y=height+.59
}
let h=height,land=p.y<h+.62||play.plus.props.perched
if(loss){
 showHealth()
 world.hit(land&&up<0?'Aterrizaje brusco':'Choque',loss);climb=0;speed=0
 note('¡Porrazo! −'+loss+' de vida · '+health.delay.toFixed(1)+' s sin disparar')
}
health.recover(dt,canHit&&land&&Math.abs(speed)<.6)
$('bruise').hidden=!health.delay
if(health.delay)$('bruise').style.opacity=Math.min(.86,health.delay*1.4)
shadow.position.set(p.x,h+(land?.085:.03),p.z)
bird.rotation.set(land?0:climb*.017,-yaw,land?0:-bank*(.23+Math.abs(speed)*.009),'YXZ')
flap+=dt*(11+Math.max(0,climb)*.7+Math.abs(speed)*.08)
pose(flap,land,play.plus.gliding||speed>12&&!up,bank,moved,dt)
crowd.update(dt)
if(keys[" "]||controller.drop)fire()
showCharge()
for(let m of drops.slice()){let oldY=m.position.y,oldX=m.position.x,oldZ=m.position.z
 let vx=m.vx+world.wind,vz=m.vz
 let q=m.position,f=0
 const slices=Math.max(1,Math.ceil(Math.hypot(vx,vz)*dt/.35))
 let flight=dt
 for(let j=1;j<=slices;j++){
  const u=dt*j/slices
  q.set(oldX+vx*u,oldY-m.v*u-.5*m.gravity*u*u,oldZ+vz*u)
  f=ground(q.x,q.z)
  if(q.y<=f+.25){flight=u;break}
 }
 m.v+=dt*m.gravity
 const end=q.clone()
 function cross(y){
  let k=Math.max(0,Math.min(1,(oldY-y)/Math.max(.00001,oldY-end.y)))
  q.set(oldX+vx*flight*k,end.y,oldZ+vz*flight*k)
 }
 const car=play.vulnerable&&cars.intercept(q,oldY,{x:oldX,z:oldZ})
if(car){play.land(m,null,false,null,car);drops.splice(drops.indexOf(m),1);S.remove(m);m.material.dispose();continue}
cross(2.16)
const driver=play.vulnerable&&motos.intercept(q,oldY)
if(driver&&f<1.91){play.land(m,null,false,driver);drops.splice(drops.indexOf(m),1);S.remove(m);m.material.dispose();continue}
cross(1.82)
let victim=play.vulnerable&&f<1.7&&crowd.impact(q,oldY)
if(victim){play.land(m,victim);drops.splice(drops.indexOf(m),1);S.remove(m);m.material.dispose();continue}
q.copy(end)
if(q.y<f+.25||Math.hypot(q.x,q.z)<3.5&&q.y<4){
play.land(m,null,Math.hypot(q.x,q.z)<3.5)
if(Math.hypot(q.x,q.z)<3.5){hit=3;note('¡Se fue la abarca! 🩴')}
q.y=f+.16;m.scale.set(1.85*m.size,.1,1.55*m.size);spots.push(m);drops.splice(drops.indexOf(m),1);if(spots.length>35){let old=spots.shift();S.remove(old);old.material.dispose()}}}
if(hit>0){hit=Math.max(0,hit-dt);shoe.rotation.z=Math.min(1,(3-hit)*2,hit*2)*1.48;shoe.position.y=pedestal+Math.sin(shoe.rotation.z)*2}

followBird(dt)
if(launchView){
 if(walking||crowd.aim||Math.abs(p.x-home.x)+Math.abs(p.z-home.z)>18)launchView=0
 else if(!horizon||launchView<1||turn||up||speed||world.fall)launchView=Math.max(0,launchView-dt*1.8)
 const radius=Math.max(9,12.4/C.aspect),blend=launchView*launchView*(3-2*launchView)
 C.position.lerp(launchEye.set(-.15-.52*radius,3.35+.09*(radius-8),5.5+.854*radius),blend)
 lookTarget.lerp(launchCenter,blend)
}
if(play.menu){
 // Keep the complete sign between the title and the flight controls.
 const radius=Math.max(12.1,11.6/C.aspect)
 const angle=.21+.035*sin(t*.24)
 C.position.set(.15-radius*sin(angle),3.25,5.5+radius*cos(angle))
 lookTarget.set(.15,1.92,5.5)
}
C.lookAt(lookTarget)
if(walking){
 if(firstPerson){
  C.position.set(p.x,1.74,p.z);C.lookAt(p.x+dx,1.74+Math.tan(pitch),p.z+dz)
 }else{
  let back=C.aspect<.8?5:4.15
  for(let r=.5;r<back;r+=.2)if(ground(p.x-dx*r,p.z-dz*r)>p.y+r*.24){back=Math.max(.35,r-.24);break}
  C.position.set(p.x-dx*back,p.y+1.04+Math.max(0,2.65-back)-pitch*1.5,p.z-dz*back)
  C.lookAt(p.x+dx*1.35,p.y+.28+pitch*1.65,p.z+dz*1.35)
 }
}
crowd.camera();play.plus.parade.camera();world.view();play.project();crowd.render();renderMotos();street.update();weather.update()
if(t>next){hud();next=t+.1}
film();play.plus.clips.draw();requestAnimationFrame(frame)}
requestAnimationFrame(frame)
function renderer(){
 const el=document.createElement('canvas')
 const opts={antialias:!matchMedia('(pointer:coarse)').matches,powerPreference:'high-performance'}
 if(el.getContext('webgl2',opts))return new THREE.WebGLRenderer({canvas:el,...opts})
 return software(el)
}
