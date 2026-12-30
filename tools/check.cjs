const fs=require('fs'),assert=require('node:assert'),{T,terrain,altitude,blocks}=require('./scene.cjs')
assert(terrain(0,24)<1);assert(blocks.length===3381+require("vm").runInNewContext(fs.readFileSync("dist/inferred.js","utf8")+";inferred.length"));assert(altitude(0,24)>120)
let index=JSON.parse(fs.readFileSync('dist/tiles/tileset.json')).root
const draco=require('draco3dgltf')
draco.createDecoderModule({}).then(D=>{
 let count=0,faces=0
 for(let {content} of index.children){
  let f=fs.readFileSync('dist/tiles/'+content.uri),l=f.readUInt32LE(12)
  let data=JSON.parse(f.toString('utf8',20,20+l)),bytes=new Int8Array(f.subarray(l+28))
  let decoder=new D.Decoder(),mesh=new D.Mesh(),buf=new D.DecoderBuffer()
  buf.Init(bytes,data.bufferViews[0].byteLength)
  assert(decoder.DecodeBufferToMesh(buf,mesh).ok())
  assert.equal(data.accessors[2].count,mesh.num_faces()*3)
  assert.equal(data.accessors[0].count,mesh.num_points())
  assert.equal(mesh.num_attributes(),2)
  count++;faces+=mesh.num_faces()
  ;[decoder,mesh,buf].forEach(v=>D.destroy(v))
 }
 console.log({count,faces})
})
