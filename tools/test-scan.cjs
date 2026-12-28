const fs=require('fs'),T=require('three'),assert=require('assert')
const glb=new T.Mesh(new T.BoxGeometry(2,2,2),new T.MeshBasicMaterial())
const state={scan:{},unload:{},scanStatus:{}}
let C=new T.PerspectiveCamera(),R={isWebGLRenderer:true,getDrawingBufferSize:v=>v.set(1024,768)},GeoKit={GLTFLoader:class {async parseAsync(){return {scene:glb}}}}
let S=new T.Scene()
const scan=new Function('T','R','C','S','$','GeoKit','let p={x:0,z:0},yaw=0,riseAt=()=>0,coords=()=>[0,0],t=1;'+fs.readFileSync('dist/scans.js','utf8')+';return scans()')(T,R,C,S,id=>state[id],GeoKit)
let a=new Float32Array([1,1,-1,.15,.15,.12,0,0,0,0,-4,.01,.02,.03,0,0])
state.scan.files=['a.glb','a.splat'].map(name=>({name,arrayBuffer:async()=>a.buffer}))
state.scan.onchange().then(()=>{console.log(state.scanStatus.textContent);assert.equal(scan.height(0,0),1);scan.update();assert.equal(S.children[0].children[1].geometry.attributes.center.array[2],-4);state.unload.onclick();assert.equal(scan.height(0,0),0);console.log('Scan OK')})
