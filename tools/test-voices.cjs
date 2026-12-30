const fs=require('fs'),assert=require('node:assert/strict'),{execFileSync}=require('child_process')
const read=f=>fs.readFileSync('dist/'+f,'utf8')
const bubble={},listeners={},plays=[]
const document={addEventListener:(k,fn)=>listeners[k]=fn}
const window={AudioContext:class{
 state='running'
 resume(){return Promise.resolve()}
 decodeAudioData(b){return b}
 createBufferSource(){return {connect(){},disconnect(){},start(...args){plays.push([this.buffer,...args])},stop(){}}}
 createGain(){return {connect(){},gain:{setTargetAtTime(x){assert(Number.isFinite(x))}}}}
}}
const {voices,voiceLines,voiceClips}=new Function('window','document','fetch','$','p','yaw','t',read('lines.js')+read('voices.js')+';return {voices,voiceLines,voiceClips}')(window,document,async f=>({arrayBuffer:()=>f}),()=>bubble,{x:0,y:10,z:0},0,0)
const audio=Array.from({length:17},(_,i)=>execFileSync('ffmpeg',['-v','error','-i','dist/voz'+i+'.mp3','-ar','8000','-ac','1','-f','s16le','-']))
voices.unlock()
setImmediate(async()=>{
 assert.equal(voiceLines.length,127)
 for(let i=0;i<127;i++){
  const [track,start,len]=voiceClips[i]
  voices.say(i,{u:1,v:0})
  await Promise.resolve()
  assert.equal(bubble.textContent,voiceLines[i])
  assert.equal(bubble.hidden,false)
  if(track===null){assert.equal(i,126);assert.equal(plays.length,0);continue}
  assert.deepEqual(plays.pop(),['voz'+track+'.mp3'+(track===10?'?v=2':''),0,start,len])
  const b=audio[track],lo=Math.round(start*8000),hi=Math.round((start+len)*8000)
  assert(hi*2<=b.length)
  let peak=0
  for(let k=lo;k<hi;k++)peak=Math.max(peak,Math.abs(b.readInt16LE(k*2)))
  assert(peak>5000)
 }
 voices.stop();assert.equal(voices.update(),false)
 console.log('126 recorded lines and one silent reply OK')
})
