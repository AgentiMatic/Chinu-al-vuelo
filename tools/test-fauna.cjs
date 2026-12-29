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
