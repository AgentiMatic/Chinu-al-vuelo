const src=require('fs').readFileSync('tools/test-scene.cjs','utf8').split('setImmediate(')[0]
new Function('require',src+`
setImmediate(()=>{
 const click=act=>lobby.onclick({target:{closest:()=>({dataset:{act}})}})
 const {world,crowd,play}=test
 let now=performance.now()
 const frames=n=>{while(n--)test.frame(now+=65)}
 click('modes');click('fiesta');frames(6)
 const rig=crowd.candles
 const lit=()=>rig.sources.filter(s=>s.w>0)
 assert(play.plus.parade.preview)
 assert.equal(lit().length,0)
 world.change();world.change();world.change();frames(63)
 assert(lit().length>0)
 const before=lit()[0].clone()
 frames(3)
 assert(lit().some(s=>s.w!==before.w&&s.x!==before.x))
 for(const a of play.plus.parade.people.filter(a=>a.long)){
  const v=rig.sources[a.row]
  if(v.w)assert.deepEqual(v.toArray(),[...a.flame,a.firelight])
 }
 for(const name of ['standard','lambert']){
  const mat={},shader={...T.ShaderLib[name],uniforms:{}}
  rig.illuminate(mat);mat.onBeforeCompile(shader)
  assert(shader.vertexShader.includes('candleLux+='))
  assert(shader.fragmentShader.includes('totalEmissiveRadiance+='))
 }
 play.plus.parade.reset()
 assert.equal(lit().length,0)
 console.log('Day, moving candle light, fabric and skin materials and cleanup OK')
})
`)(require)
