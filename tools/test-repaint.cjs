// Simulate Canvas compositing when flying through and revisiting sectors.
const assert=require('node:assert/strict'),fs=require('node:fs')
for(const mobile of [false,true]){
 const tiles=[],eye={x:0,y:12,z:0}
 const context=canvas=>{
  const stack=[]
  return new Proxy({canvas,globalCompositeOperation:'source-over',
   createPattern:()=>({setTransform(){}}),save(){stack.push(this.globalCompositeOperation)},
   restore(){this.globalCompositeOperation=stack.pop()},
   clearRect(){canvas.opaque=false},
   fill(){if(this.globalCompositeOperation==='source-over')canvas.opaque=true}
  },{get:(o,k)=>o[k]??(()=>{})})
 }
 const env={document:{createElement(){const el={style:{},getContext:()=>context(el)};tiles.push(el);return el}},
  S:{},R:{},C:{position:eye},roads:[['Calle',6,[[-900,0],[900,0]]]],parks:[],blocks:[],segments:[],crowns:[],
  T:{TextureLoader:class{}},reliableTexture:()=>({image:{width:256}}),speed:42,yaw:0,
  matchMedia:()=>({matches:mobile}),Path2D:class{moveTo(){}lineTo(){}rect(){}},DOMMatrix:class{scale(){}},sin:Math.sin,cos:Math.cos}
 const street=new Function(...Object.keys(env),['streets','ground-cover'].map(n=>fs.readFileSync('dist/'+n+'.js','utf8')).join('\n')+';return streets()')(...Object.values(env))
 for(const x of [220,610,-570,220]){
  eye.x=x
  for(let i=0;i<26;i++)street.update()
  const ground=tiles.filter(el=>el.width===(mobile?512:640))
  assert.equal(ground.length,25);assert(ground.every(q=>q.opaque))
 }
}
console.log('Recycled canvases retain ground coverage at both resolutions')
