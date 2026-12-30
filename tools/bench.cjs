// Same virtual 60 Hz flight on the scene harness, excluding GPU work.
const src=require('fs').readFileSync('tools/test-scene.cjs','utf8').split('setImmediate(')[0].replace('return {bird,pose,shots:', 'return {street,bird,pose,shots:')
new Function('require',src+`
setImmediate(()=>{
 lobby.onclick({target:{closest:()=>({dataset:{act:'free'}})}})
 const times=[],ms=performance.now()
 test.launch()
 for(let i=0;i<1020;i++){
  test.p.y=32
  const begin=performance.now()
  test.frame(ms+i*1000/60)
  if(i>=120)times.push(performance.now()-begin)
 }
 times.sort((a,b)=>a-b)
 assert(Math.abs(test.p.z+588.19)<1)
 if(test.street.tileCount!==undefined)assert.equal(test.street.tileCount,25)
 let total=0;test.S.traverse(()=>total++)
 console.log({total,end:test.p.z,p50:times[450],p95:times[855],p99:times[891],max:times[899],over16:times.filter(x=>x>16.67).length})
})
`)(require)
