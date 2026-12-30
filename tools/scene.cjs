global.matchMedia=()=>({matches:false})
const fs=require('fs'),T=require('three')
global.Image=class{}
global.window={THREE:T,location:{href:'https://localhost/'}};global.THREE=T;global.document={location:window.location,createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
T.TextureLoader.prototype.load=()=>new T.Texture()
require(process.cwd()+'/dist/kit.js')
const code=['map','updated','homes','inferred','shops','relief','geo','sectors','materials','town','game'].map(n=>fs.readFileSync('dist/'+n+'.js','utf8').split('const churchShell=parish()')[0]).join('\n')
module.exports=new Function(code.replace('R=renderer()','R={}').replace('document.body.append(R.domElement)','').replace('onresize=resize;resize()','')+';return {T,blocks,roads,segments,terrain,altitude,riseAt,coords,baseHeight,S}')()
