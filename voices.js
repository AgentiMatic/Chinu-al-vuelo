// Spoken reactions share the same line ID as the caption.
const voices=(()=>{
 let bus,ctx,volume=.85,current=null
 const tracks=[],files=[]
 const fetchTrack=i=>fetch('voz'+i+'.mp3'+(i===10?'?v=2':'')).then(r=>r.arrayBuffer()).catch(()=>null)
 if(window.AudioContext||window.webkitAudioContext)for(let i=0;i<17;i++)files[i]=fetchTrack(i)
 try{let saved=localStorage.getItem('chinu.voz');if(saved!==null&&+saved>=0&&+saved<=1)volume=+saved}catch{}
 function unlock(){
  try{
   if(!window.AudioContext&&!window.webkitAudioContext)return
   ctx??=new (window.AudioContext||window.webkitAudioContext)()
   ctx.resume().catch(()=>{})
   for(let i=0;i<17;i++)if(!tracks[i]){
    tracks[i]=(files[i]||fetchTrack(i)).then(b=>b||fetchTrack(i)).then(b=>ctx.decodeAudioData(b)).catch(()=>tracks[i]=null)
    files[i]=null
   }
  }catch{}
 }
 function stop(){
  current?.release?.()
  if(current?.node){current.node.onended=null;current.node.stop();current.node.disconnect()}
  current=null
 }
 function update(){
  if(!current)return false
  let {actor,gain,pan,until}=current
  if(t>=until&&!current.node){
   if(!current.queue.length){stop();return false}
   const {queue,release}=current
   current=null
   const [id,next,label]=queue.shift()
   say(id,next,label,queue,release)
   return true
  }
  if(gain){
   const dx=actor.u-p.x,dz=actor.v-p.z,d=Math.hypot(dx,dz,p.y-1.6)
   gain.gain.setTargetAtTime(volume/Math.max(1,d/15),ctx.currentTime,.04)
   if(pan)pan.pan.setTargetAtTime(.85*(dx*Math.cos(yaw)+dz*Math.sin(yaw))/Math.max(3,Math.hypot(dx,dz)),ctx.currentTime,.04)
  }
  return true
 }
 function say(id,actor,label="",queue=[],release=null){
  stop()
  const [track,offset,length]=voiceClips[id]
  const event=current={actor,queue,release,until:t+Math.max(2.15,length+.15)}
  $('speech').setAttribute?.('data-speaker',label)
  $('speech').textContent=voiceLines[id];$('speech').hidden=false
  if(track===null||!ctx||!tracks[track])return
  const now=performance.now()
  tracks[track].then(buffer=>{
   if(!buffer||current!==event||performance.now()-now>600||ctx.state!=='running')return
   const node=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createStereoPanner?.()
   node.buffer=buffer;node.connect(gain);gain.gain.value=0
   if(pan){gain.connect(pan);pan.connect(ctx.destination)}else gain.connect(ctx.destination)
   if(bus)(pan||gain).connect(bus)
   Object.assign(event,{gain,pan,node});update()
   node.onended=()=>{node.disconnect();event.node=null}
   node.start(0,offset,length)
  }).catch(()=>event.node=null)
 }
 function controls(){return '<label class="voiceControl">Voces<input type="range" min="0" max="100" aria-label="Volumen de voces" value="'+Math.round(100*volume)+'"><output>'+Math.round(100*volume)+'%</output></label>'}
 document.addEventListener('input',e=>{
  if(!e.target.matches('.voiceControl input'))return
  volume=e.target.value/100;e.target.nextElementSibling.textContent=e.target.value+'%'
  try{localStorage.setItem('chinu.voz',volume)}catch{}
 })
 return {get context(){return ctx},stream(){if(ctx?.createMediaStreamDestination){bus??=ctx.createMediaStreamDestination();return bus.stream}},unlock,stop,update,say,controls,pause(){ctx?.suspend().catch(()=>{})},get speaking(){return !!current},get actor(){return current?.actor}}
})()
