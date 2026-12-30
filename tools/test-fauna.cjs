const fs=require('fs'),assert=require('node:assert'),T=require('three')
const S=new T.Scene(),C=new T.PerspectiveCamera(),p=new T.Vector3(0,10,0)
const arc={style:{setProperty(){}}},label={}
const g=new Proxy({},{get:()=>()=>{}})
const env={T,S,C,p,round:new T.SphereGeometry(.5),group(parent=S){const o=new T.Group();parent.add(o);return o},
 document:{createElement:()=>({getContext:()=>g})},R:{isWebGLRenderer:true},play:{playing:true},world:{},
 $:id=>id==='hawkArc'?arc:label,ground:()=>0,yaw:0,walking:false,pi:Math.PI,sin:Math.sin,cos:Math.cos,
 crowd:{near:[{x:-15,z:-18,X:15,Z:-18,dx:1,dz:0,len:30,pause:0}]}}
const f=new Function(...Object.keys(env),fs.readFileSync('dist/fauna.js','utf8')+';return wildlife()')(...Object.values(env))
const animals=['Perro','Gato','Gavilán'].map((kind,id)=>{
 const a={kind,id,parts:[],root:env.group()};f.rig(a);return a
})
const hawk=animals[2]
f.reset()
for(const a of animals.slice(0,2)){
 f.patrol(a,.05,0);const start=a.x
 for(let i=1;i<31;i++)f.patrol(a,.05,i*.05)
 assert(Math.abs(a.x-start)>.75 && a.z===-18)
 a.active=true
}
assert(!f.approach(29.99));assert(f.approach(30));hawk.active=true
assert(Math.abs(Math.hypot(hawk.x,hawk.z)-46)<.01)
const initial=hawk.x
hawk.pose(30);f.sync()
for(const mesh of S.children.filter(m=>m.isInstancedMesh)){
 assert(mesh.count>0 && mesh.count<=512)
 assert(mesh.instanceMatrix.array.every(Number.isFinite))
}
hawk.x=12;hawk.z=0;f.warning();assert(!arc.hidden)
const direction=()=>parseFloat(arc.style.transform.split('rotate(')[1])
assert(Math.abs(direction()-Math.PI/2)<.001)
C.lookAt(10,0,0);f.warning();assert(Math.abs(direction())<.001)
assert(!f.approach(40));assert(!f.approach(59.99));assert(f.approach(60));assert.notEqual(hawk.x,initial)
f.reset();assert(arc.hidden&&label.hidden&&!f.approach(29.99))
console.log('Walking, joints, camera-relative alert, 30/60 s and reset OK')
const cat=animals[1]
function launch(y){
 f.reset()
 p.set(0,y,0)
 Object.assign(cat,{route:env.crowd.near[0],x:-2,z:0,angle:Math.PI/2})
 f.patrol(cat,.02,0)
}
launch(2.51);assert(!cat.jump)
for(const dodge of ['none','rise','turn']){
 launch(2.5);assert(cat.jump)
 if(dodge==='rise')p.y=2.51
 if(dodge==='turn')p.z=3
 let hits=0,peak=0
 for(let i=1;i<=80;i++){
  if(f.patrol(cat,.02,i*.02))hits++
  peak=Math.max(peak,cat.y+.49)
 }
 assert(peak<=2.5&&peak>2.49)
 assert.strictEqual(hits,dodge==='none'?1:0)
 assert(!cat.jump&&cat.y===.13&&cat.ready>4)
}
launch(1.4);assert(cat.jump);f.reset();assert(!cat.jump)
console.log('Cat leap, ceiling, cooldown, dodge and reset OK')
async function audioTest(){
 const played=[],stopped=[]
 const link={connect(){},disconnect(){}}
 const ctx={currentTime:1,state:'running',sampleRate:44100,
  createBuffer:(_,n)=>({getChannelData:()=>new Float32Array(n)}),
  decodeAudioData:b=>b,createGain:()=>({...link,gain:{}}),
  createStereoPanner:()=>({...link,pan:{}}),
  createBufferSource:()=>({...link,start(){played.push(this.buffer)},stop(){stopped.push(this)}})}
 const state={...env,voices:{context:ctx},fetch:async name=>({arrayBuffer:()=>fs.readFileSync('dist/'+name)})}
 const audio=new Function(...Object.keys(state),fs.readFileSync('dist/fauna.js','utf8')+';return wildlife()')(...Object.values(state))
 const pets=animals.map(({id,kind})=>{
  const a={id,kind,parts:[],root:env.group(),route:env.crowd.near[0],angle:0,x:1,z:0}
  audio.rig(a);return a
 })
 audio.sound(true)
 const flush=()=>new Promise(done=>setImmediate(done))
 await flush()
 p.set(0,2,0)
 for(const a of pets.slice(0,2))audio.patrol(a,.02,1)
 audio.approach(30)
 await flush()
 assert.equal(played.length,3)
 assert(played[0].length&&played[1].length&&played[2].getChannelData)
 audio.sound(false)
 assert.equal(stopped.length,3)
 ctx.currentTime=7;audio.approach(60);await flush()
 assert.equal(played.length,3)
 console.log('Dog, cat and hawk cues, stop and mute OK')
}
audioTest().catch(e=>{console.error(e);process.exitCode=1})
