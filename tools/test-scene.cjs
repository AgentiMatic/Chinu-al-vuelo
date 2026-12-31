const fs=require('fs'),T=require('three'),assert=require('node:assert')
global.DOMMatrix=class{scale(){return this}}
global.Path2D=class{constructor(){return new Proxy({},{get:()=>()=>{}})}}
const ui=new Proxy({getContext:()=>new Proxy({canvas:{width:512},createPattern:()=>({setTransform(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]||(()=>{})}),style:{setProperty(k,v){this[k]=v}},classList:{toggle(){},add(){},remove(){}}},{get:(obj,k)=>obj[k]||(()=>{})})
const lobby={},dropButton={dataset:{k:'drop'},setPointerCapture(){},blur(){}}
global.THREE=T;global.window=global;global.location={href:'https://localhost/'}
global.document={addEventListener(){},location,body:ui,getElementById:id=>id==='lobby'?lobby:ui,createElement:()=>ui,querySelectorAll:()=>[dropButton]}
global.Image=class{};global.Worker=class{postMessage(){}}
global.matchMedia=()=>({matches:false})
global.fetch=async()=>({json:()=>JSON.parse(fs.readFileSync('dist/tiles/tileset.json'))})
global.requestAnimationFrame=fn=>global.frame1=fn
T.TextureLoader.prototype.load=()=>new T.Texture()
require(process.cwd()+'/dist/kit.js')
for(let N of ['RGBELoader','KTX2Loader','GLTFLoader'])GeoKit[N].prototype.load=()=>{}
let code=fs.readFileSync('dist/index.html','utf8').split('<script src="').slice(1).map(q=>q.split('"')[0]).filter(f=>!['kit.js','three.js'].includes(f)).map(n=>fs.readFileSync('dist/'+n,'utf8')).join('\n')
const R={isWebGLRenderer:true,extensions:{has:()=>true},capabilities:{isWebGL2:true},shadowMap:{},domElement:{},getDrawingBufferSize:v=>v.set(800,450),setRenderTarget(){},render(s,c){s.updateMatrixWorld()}}
const test=new Function('mock',code.replace('coins:0,owned:[0]','coins:500,owned:[0]').replace('R=renderer()','R=mock').replace('onresize=resize;resize()','')+';return {advance(seconds){t+=seconds},voiceLines,blocks,street,surveyedCount,bird,pose,shots:()=>({drops,spots,count}),layers,riseAt,shops,world,motos,voices,health,solid,cars,crowns,launch(){p.set(0,10,24);speed=42;yaw=0;keys={w:true,shift:true}},play,S,C,p,city,crowd,fire,ground,streetMode,keys,frame,reset}')(R)
setImmediate(()=>{
 console.log(test.city.traffic.length,test.S.children.length,test.crowd.all.length)
 assert.equal(test.city.traffic.length,1609)
 assert(test.cars.fleet.length>0)
 assert.equal(new Set(test.crowns.map(c=>c[4])).size,6)
 assert.equal(new Set(test.crowns.filter(c=>Math.hypot(c[0],c[1])<60).map(c=>c[4])).size,6)
 const plaza=test.crowns.filter(([x,z])=>x>-40&&x<35&&z>-40&&z<38)
 assert.equal(plaza.length,4)
 assert(plaza.every(([x,z])=>Math.abs(x)>18&&Math.abs(z)>9))
 const added=test.blocks.slice(test.surveyedCount)
 assert(added.length>1000)
 assert(added.every(b=>Math.abs(b.x)>40||b.z>42||b.z< -95))
 assert(test.S.children.some(o=>o.renderOrder===-2&&o.geometry.parameters.width===2048))
 console.log('Open plaza and continuous streets OK, inferred homes:',added.length)
 // Check the rendered elevations, including the inner and outer ortho layers.
 const point=new T.Vector3()
 for(const {mesh,n} of test.layers){
  mesh.updateMatrixWorld(true)
  const pos=mesh.geometry.attributes.position
  let maxError=0
  for(let i=0;i<pos.count;i++){
   point.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld)
   const expected=test.riseAt(point.x,point.z)+(n===750?.03:0)
   maxError=Math.max(maxError,Math.abs(point.y-expected))
  }
  console.log(n,pos.count,maxError)
  assert(maxError<.001)
 }
 assert(test.shops.every(q=>q.matched))
 lobby.onclick({target:{closest:()=>({dataset:{act:'free'}})}})
 function checkHome(){
  assert.equal(test.p.x,-3.7);assert.equal(test.p.z,5.28)
  assert(Math.abs(test.p.y-test.ground(test.p.x,test.p.z)-.59)<1e-6)
  assert(!test.crowd.aim)
 }
 checkHome()
 for(const aspect of [390/844,16/9]){
  test.C.aspect=aspect;test.C.updateProjectionMatrix()
  test.frame(performance.now());test.C.updateMatrixWorld()
  checkHome()
  for(const point of [test.p.clone(),new T.Vector3(-.94,5.36,-.78),new T.Vector3(.94,5.88,-.78),new T.Vector3(5.55,.44,5.5),new T.Vector3(-4.5,.44,5.5)]){
   point.project(test.C)
   assert(Math.abs(point.x)<1 && Math.abs(point.y)<1 && point.z<1)
  }
 }
 test.p.set(0,10,24)
 test.fire()
 let start=performance.now()
 for(let i=0;i<60;i++)test.frame(start+33*i)
 console.log('hits',test.crowd.hits)
 assert.equal(test.crowd.hits,1)
 test.streetMode();test.frame(start+2200)
 assert(test.bird.visible)
 const feet=test.bird.children.filter(m=>m.isGroup).slice(1)
 assert.equal(feet.length,2)
 const raised=new Set()
 for(let i=0;i<90;i++){
  test.pose(0,true,false,0,1.85/60,1/60)
  const heights=feet.map(f=>f.position.y)
  assert(Math.abs(Math.min(...heights)+.561)<1e-5)
  heights.forEach((y,j)=>{if(y>-.48)raised.add(j)})
 }
 assert.equal(raised.size,2)
 for(let i=0;i<30;i++)test.pose(0,true,false,0,0,1/60)
 assert(feet.every(f=>Math.abs(f.position.y+.561)<.001))
 test.streetMode();test.frame(start+2300)
 assert.equal(test.bird.userData.stride,-1)
 assert(feet.every(f=>f.position.y>-.3))
 console.log('Walking, stance and takeoff OK')
 for(let obj of test.S.children)if(obj.geometry)assert(obj.geometry.attributes.position.array.every(Number.isFinite))
 // A thin obstacle must be detected even on the longest frame.
 test.solid(0,21.9,4,.44,15)
 test.launch();test.frame(start+2380)
 assert(test.p.z>22 && test.health.hp===50)
 assert(test.health.delay>0)
 for(let i=1;i<=28;i++)test.frame(start+2380+80*i)
 assert.equal(test.health.hits,1)
 test.launch();test.frame(start+4700)
 assert.equal(test.health.hp,0)
 assert(test.world.fall && !test.play.frozen)
 for(let i=1;i<=26;i++)test.frame(start+4700+80*i)
 start+=2080
 assert(test.play.frozen && lobby.innerHTML.includes('Volver a volar'))
 lobby.onclick({target:{closest:()=>({dataset:{act:'again'}})}})
 assert.equal(test.health.hp,100)
 assert(!test.play.frozen)
 const click=act=>lobby.onclick({target:{closest:()=>({dataset:{act}})}})
 test.play.escape();click('home');click('levels');click('pick1');click('start')
 assert.equal(test.play.level,1)
 checkHome()
 test.launch();test.frame(start+4780)
 assert.equal(test.health.hp,50)
 for(let i=1;i<=22;i++)test.frame(start+4780+80*i)
 test.launch();test.frame(start+6620)
 for(let i=1;i<=26;i++)test.frame(start+6620+80*i)
 start+=2080
 assert(test.play.frozen && lobby.innerHTML.includes('Reintentar nivel'))
 click('again')
 assert.equal(test.health.hp,100)
 assert.equal(test.play.level,1)
 checkHome()
 for(let n of [2,3,4,6,7,8,9,10]){
  test.play.escape();click('home');click('levels');click('pick'+n);click('start')
  assert.equal(test.play.level,n);checkHome()
 }
 test.play.escape();click('home');click('levels');click('pick5');click('start')
 checkHome()
 const m=test.motos.fleet.reduce((a,b)=>Math.hypot(a.x,a.z-39)<Math.hypot(b.x,b.z-39)?a:b)
 test.p.y=9
 const lead=test.motos.lead(m)
 test.p.set(lead.x,9,lead.z)
 test.fire()
 for(let i=1;i<=23;i++)test.frame(start+6620+i*33)
 assert(m.hold>0 && m.stain>0)
 assert.equal(test.voices.actor,m)
 const x=m.x,z=m.z
 test.motos.update(1)
 assert.equal(m.x,x);assert.equal(m.z,z)
 test.motos.update(3.2)
 assert(Math.hypot(m.x-x,m.z-z)>1)
 test.play.escape();click('home');click('free')
 const w=test.world
 assert.equal(w.stars,0)
 for(let i=0;i<15;i++)w.trouble()
 assert.equal(w.stars,5)
 w.strike('Chancletazo',18)
 assert.equal(test.health.hp,80)
 assert.equal(w.fall.kind,'Chancletazo')
 w.strike('Chancletazo',18)
 assert.equal(test.health.hp,80)
 for(let i=1;i<32;i++)test.frame(start+7500+80*i)
 assert(!w.fall && w.hasClip && test.p.y<10)
 test.p.set(-14,10,-4)
 test.frame(start+10200)
 assert.equal(test.health.hp,100)
 assert(w.items.find(a=>a.k===1).cool>0)
 test.play.escape();click('replay')
 assert(w.replay)
 for(let i=1;i<=105;i++)test.frame(start+10200+80*i)
 assert.equal(w.replay,0)
 test.play.escape();click('home');click('free')
 const tap={pointerId:42,detail:1}
 dropButton.onpointerdown(tap);dropButton.onpointerup(tap);dropButton.onclick(tap)
 assert.equal(test.shots().count,1)
 const ms=start+20000
 test.frame(ms)
 assert.equal(test.shots().drops.length,1)
 assert(test.shots().drops[0].position.z>6)
 for(let i=1;i<12;i++)test.frame(ms+i*70)
 assert.equal(test.shots().spots.length,1)
 assert.equal(test.shots().count,1)
 test.p.set(0,10,24)
 const space={key:' ',preventDefault(){}}
 global.onkeydown(space);global.onkeyup(space)
 assert.equal(test.shots().count,2)
 for(let i=12;i<27;i++)test.frame(ms+i*70)
 assert.equal(test.crowd.hits,1)
 let cursor=ms+2200
 for(const mode of ['night','boss','survive']){
  test.play.escape();click('home');click('modes');click(mode)
  for(let j=0;j<175;j++)test.frame(cursor+=65)
  assert(test.play.elapsed>5)
 }
 test.play.escape();click('home');click('free')
 const car=test.cars.fleet.find(c=>Math.hypot(c.x,c.z)<70)
 assert(car)
 const original=car.x
 test.cars.update(.08,[])
 assert(Math.abs(car.x-original)>.01)
 car.velocity=0;car.hold=1
 test.p.set(car.x,6,car.z)
 test.fire()
 for(let i=0;i<22;i++)test.frame(cursor+=33)
 assert.equal(test.voices.actor?.id,car.id)
 assert(car.stain>0&&car.hold>0&&car.cries===1)
 assert(test.play.plus.score>0)
 test.fire()
 for(let i=0;i<22;i++)test.frame(cursor+=33)
 assert.equal(car.cries,2)
 assert.equal(test.voices.actor,car)
 test.cars.update(3,[]);test.cars.update(.1,[])
 assert(car.velocity>0)
 test.play.escape();click('home');click('modes');click('fiesta')
 const parade=test.play.plus.parade
 for(let k=0;k<12;k++)test.frame(cursor+=38)
 console.log('Desfile',parade.routes.length,[...new Set(parade.routes.map(q=>q.name))])
 assert(parade.active&&parade.preview)
 assert.equal(parade.people.length,18)
 assert.equal(parade.people.filter(a=>a.role==='falda').length,6)
 assert(test.crowd.near.some(a=>a.fiesta))
 const dancer=parade.people[1],u=dancer.u,v=dancer.v,angle=dancer.heading
 test.frame(cursor+=221)
 assert(dancer.u!==u||dancer.v!==v)
 assert.notEqual(angle,dancer.heading)
 assert(test.C.position.toArray().every(Number.isFinite))
 for(const a of [dancer,parade.people[12]]){
  assert.strictEqual(test.crowd.impact({x:a.u,z:a.v,y:1.35},2.4),a)
  assert.strictEqual(test.voices.actor,a)
  for(let i=0;i<10;i++)test.frame(cursor+=50)
  assert(a.duck>.8&&parade.people.some(b=>b!==a&&b.duck>.5))
  for(let i=0;i<22;i++)test.frame(cursor+=50)
  assert(a.sprint&&Number.isFinite(a.u+a.v))
  for(let i=0;i<84;i++)test.frame(cursor+=50)
  assert(!a.sprint&&!a.duck)
 }
 for(const [i,expected] of [[13,100],[14,98],[15,99],[16,101],[17,null],[0,null]]){
  const a=parade.people[i]
  a.prevX=a.u;a.prevZ=a.v
  assert.strictEqual(test.crowd.impact({x:a.u,z:a.v,y:1.35},2.4),a)
  const id=test.voiceLines.indexOf(a.cry)
  if(expected)assert.equal(id,expected)
  else assert(i===17?[96,97].includes(id):id>=102&&id<=105)
 }
 console.log('Dancer and drummer hits, neighbor duck, voice, sprint and recovery OK')
 test.play.escape();click('home');click('free')
 assert(!parade.active)
 const sellers=test.crowd.all.filter(a=>a.product)
 assert.equal(new Set(sellers.map(a=>a.product)).size,6)
 for(const a of sellers){
  assert(a.vendor&&a.long)
  test.p.set(a.u,3,a.v)
  test.advance(31);test.voices.stop()
  test.play.plus.props.update(.02,'free')
  assert.strictEqual(test.voices.actor,a)
  assert.equal(ui.textContent,test.voiceLines[114+a.stock])
  assert.strictEqual(test.crowd.impact({x:a.u,z:a.v,y:1.35},2.4),a)
  assert.equal(a.cry,test.voiceLines[120+a.stock])
  assert.strictEqual(test.voices.actor,a)
 }
 console.log('Six vendor goods and matching spoken reactions OK')
 let last=0,street
 for(let i=0;i<10;i++){
  const now=parade.next
  assert(now-last>=89.999&&now-last<=120.001)
  parade.step(now-.01);assert(!parade.active)
  parade.step(now);assert(parade.active)
  assert.notEqual(street,parade.active.name);street=parade.active.name
  assert(parade.blocked({x:parade.people[0].u-3*parade.active.a,z:parade.people[0].v-3*parade.active.b,a:parade.active.a,b:parade.active.b}))
  parade.step(now+48.01);assert(!parade.active&&!parade.people.length)
  last=now
 }
 console.log('Parade schedule, positioning, dancers, band, traffic and cleanup OK')
 console.log('Vehicle movement, repeated driver hits, score, braking, restart and six tree types OK')
 console.log('Three challenge modes and timed attacks OK')
 console.log('Tap on C and space in flight OK')
 console.log('Pickup, five stars, slipper, fall and replay OK')
 test.play.escape();click('home')
 const intervals=new Set(),gravity=new Set()
 for(let i=0;i<6;i++){
  click('birds');click('bird'+i)
  assert(lobby.innerHTML.includes('Recarga'))
  click('home');click('free')
  const profile=test.play.breed
  assert.equal(test.play.variant,i)
  intervals.add(profile.reload);gravity.add(profile.gravity)
  test.p.set(0,25,24)
  const eta=test.world.aim(1.82).seconds
  test.fire()
  const shot=test.shots().drops[0]
  assert(Math.abs(shot.position.y-.5*shot.gravity*eta**2-1.82)<1e-6)
  assert.equal(ui.style['--charge'],'0%')
  test.advance(profile.reload-.001)
  for(let j=0;j<20;j++){
   dropButton.onpointerdown(tap);dropButton.onpointerup(tap)
   global.onkeydown(space);global.onkeyup(space)
  }
  assert.equal(test.shots().count,1)
  test.advance(.001);test.fire()
  assert.equal(test.shots().count,2)
  test.play.escape();click('home')
 }
 assert.equal(intervals.size,6);assert.equal(gravity.size,6)
 console.log('Six profiles, cooldown boundaries, touch/keyboard spam and predicted impact OK')
 console.log('Scene, crash recovery and moving taxi impact OK')
})
