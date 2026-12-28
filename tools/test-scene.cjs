const fs=require('fs'),T=require('three'),assert=require('node:assert')
const ui=new Proxy({getContext:()=>new Proxy({},{get:()=>()=>{}}),style:{},classList:{toggle(){},add(){},remove(){}}},{get:(obj,k)=>obj[k]||(()=>{})})
const lobby={}
global.THREE=T;global.window=global;global.location={href:'https://localhost/'}
global.document={addEventListener(){},location,body:ui,getElementById:id=>id==='lobby'?lobby:ui,createElement:()=>ui,querySelectorAll:()=>[]}
global.Image=class{};global.Worker=class{postMessage(){}}
global.matchMedia=()=>({matches:false})
global.fetch=async()=>({json:()=>JSON.parse(fs.readFileSync('dist/tiles/tileset.json'))})
global.requestAnimationFrame=fn=>global.frame1=fn
T.TextureLoader.prototype.load=()=>new T.Texture()
require(process.cwd()+'/dist/kit.js')
for(let N of ['RGBELoader','KTX2Loader','GLTFLoader'])GeoKit[N].prototype.load=()=>{}
let code=fs.readFileSync('dist/index.html','utf8').split('<script src="').slice(1).map(q=>q.split('"')[0]).filter(f=>!['kit.js','three.js'].includes(f)).map(n=>fs.readFileSync('dist/'+n,'utf8')).join('\n')
const R={isWebGLRenderer:true,extensions:{has:()=>true},capabilities:{isWebGL2:true},shadowMap:{},domElement:{},getDrawingBufferSize:v=>v.set(800,450),setRenderTarget(){},render(s,c){s.updateMatrixWorld()}}
const test=new Function('mock',code.replace('R=renderer()','R=mock').replace('onresize=resize;resize()','')+';return {play,S,C,p,city,crowd,fire,ground,streetMode,keys,frame,reset}')(R)
setImmediate(()=>{
 console.log(test.city.traffic.length,test.S.children.length,test.crowd.all.length)
 assert.equal(test.city.traffic.length,1609)
 lobby.onclick({target:{closest:()=>({dataset:{act:'free'}})}})
 test.fire()
 let start=performance.now()
 for(let i=0;i<60;i++)test.frame(start+33*i)
 console.log('hits',test.crowd.hits)
 assert.equal(test.crowd.hits,1)
 test.streetMode();test.frame(start+2200);test.streetMode();test.frame(start+2300)
 for(let obj of test.S.children)if(obj.geometry)assert(obj.geometry.attributes.position.array.every(Number.isFinite))
 console.log('Scene OK')
})
