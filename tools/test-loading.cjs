const assert=require('node:assert/strict'),fs=require('fs')
const timers=[]
const load=new Function('setTimeout',fs.readFileSync('dist/shops.js','utf8')+';return reliableTexture')((f,delay)=>timers.push([f,delay]))
let attempts=0,loaded=0
const loader={load(name,ready,_,error){
 const tex={}
 if(++attempts<3)queueMicrotask(error)
 else queueMicrotask(()=>ready({image:'restored'}))
 return tex
}}
const first=load(loader,'centro.webp',()=>loaded++)
;(async()=>{
 await Promise.resolve()
 for(let ms of [1400,2800]){const [fn,delay]=timers.shift();assert.equal(delay,ms);fn();await Promise.resolve()}
 assert.equal(first.image,'restored');assert(first.needsUpdate);assert.equal(loaded,1)
 const manifest=JSON.parse(fs.readFileSync('dist/tiles/tileset.json')).root.children
 for(let q of manifest)assert(fs.statSync('dist/tiles/'+q.content.uri).size>0)
 console.log('Texture recovery OK, sectors:',manifest.length)
})()
