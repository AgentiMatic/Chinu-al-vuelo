// Optional online play. No player state leaves the browser until the user joins.
function redVuelo(){
 let profile=null,peers=[],due=0,busy=false,last=0,generation=0,status=''
 const api=location.hostname==='agentimatic.github.io'?'https://chinu-al-vuelo.agentimatic.chatgpt.site/api/vuelo':'./api/vuelo'
 async function connect(score,height,leave=false){
  if(!profile||busy&&!leave)return
  const epoch=generation
  busy=true
  try{
   const res=await fetch(api,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...profile,room:leave?'':profile.room,score,height,x:p.x,y:p.y,z:p.z,yaw}),signal:AbortSignal.timeout(4200)})
   if(!res.ok)throw Error()
   const list=await res.json()
   if(epoch!==generation||leave)return
   peers=list.map(q=>{
    const old=peers.find(b=>b.uid===q.uid)
    return {...q,X:old?.X??q.x,Y:old?.Y??q.y,Z:old?.Z??q.z}
   })
   last=performance.now();status=''
  }catch{if(epoch===generation)status='Reconectando…'}
  finally{if(epoch===generation)busy=false}
 }
 function join(){
  let alias=$('alias3').value.trim(),town=$('town3').value.trim(),room=$('room3').value.trim().toUpperCase()
  if(![alias,town].every(x=>/^[\p{L}\d _-]{1,24}$/u.test(x))||!/^[A-Z0-9]{4,12}$/.test(room)){
   $('online3').textContent='Escribe alias, municipio y un código de 4 a 12 letras o números.';return false
  }
  let token=crypto.randomUUID()
  try{token=localStorage.getItem('chinu.pilot')||token;localStorage.setItem('chinu.pilot',token)}catch{}
  profile={token,alias,town,room};due=0;generation++;return true
 }
 function update(dt,score,height){
  if(!profile)return
  if(performance.now()>due&&!busy){due=performance.now()+(status?2500:420);connect(score,height)}
  if(performance.now()-last>5500)peers=[]
  for(let q of peers)for(let k of ['X','Y','Z'])q[k]+=(q[k.toLowerCase()]-q[k])*(1-Math.exp(-dt*7))
 }
 async function board(town=''){
  const box=$('online3');box.textContent='Consultando…'
  try{
   const res=await fetch(api+'?town='+encodeURIComponent(town))
   if(!res.ok)throw Error()
   const rows=await res.json()
   box.textContent=rows.map((q,i)=>(i+1)+'. '+q.alias+' · '+q.town+'   '+q.best+' pts · '+q.height+' m').join('\n')||'Sin marcas todavía. Juega una sala para aparecer aquí.'
  }catch{box.textContent='Ranking sin conexión. Puedes seguir en vuelo libre.'}
 }
 function leave(score,height){if(profile)connect(score,height,true);generation++;busy=false;profile=null;peers=[];status=''}
 return {join,board,leave,update,get peers(){return peers},get label(){return profile?status||profile.room+' · '+(peers.length+1)+' en vuelo · Rival '+Math.max(0,...peers.map(q=>q.score))+' pts':''}}
}
function highlights(){
 let rec,canvas,ctx,clip,rank=0,info,started,frames=0
 function capture(value,height,combo){
  if(!window.MediaRecorder||value<rank||rec?.state==='recording'||!R.domElement.width)return
  try{
   canvas=document.createElement('canvas');canvas.width=540;canvas.height=960
   ctx=canvas.getContext('2d')
   const stream=canvas.captureStream(24),audio=voices.stream?.()
   for(const track of audio?.getAudioTracks()||[])stream.addTrack(track.clone())
   const mimeType=['video/mp4','video/webm;codecs=vp8,opus','video/webm'].find(v=>MediaRecorder.isTypeSupported(v))
   const recorder=rec=new MediaRecorder(stream,mimeType?{mimeType,videoBitsPerSecond:2400000}:{})
   const data=[]
   recorder.ondataavailable=e=>{if(e.data.size)data.push(e.data)}
   recorder.onstop=()=>{
    stream.getTracks().forEach(a=>a.stop())
    if(data.length&&frames>0){const ext=recorder.mimeType.includes('mp4')?'mp4':'webm'
     clip=new File(data,'Chinu-al-vuelo.'+ext,{type:recorder.mimeType.split(';')[0]});rank=value}
   }
   info=Math.round(height)+' m   ·   Combo ×'+combo+'   ·   +'+value+' pts'
   started=performance.now();frames=0;recorder.start()
   setTimeout(()=>{if(recorder.state==='recording')recorder.stop()},4300)
  }catch{rec=null}
 }
 function draw(){
  if(rec?.state!=='recording')return
  if(performance.now()-started<frames*41)return
  frames++
  const src=R.domElement,w=src.width,h=src.height,sw=Math.min(w,h*9/16),sh=sw*16/9
  ctx.fillStyle='#516473';ctx.fillRect(0,0,540,960)
  ctx.drawImage(src,(w-sw)/2,(h-sh)/2,sw,sh,0,0,540,960)
  let shade=ctx.createLinearGradient(0,0,0,960)
  for(let [a,b] of [[0,'#041725db'],[.29,'#04172500'],[.63,'#04172500'],[1,'#041725fa']])shade.addColorStop(a,b)
  ctx.fillStyle=shade;ctx.fillRect(0,0,540,960);ctx.textAlign='center'
  ctx.font='italic 900 45px system-ui';ctx.fillStyle='#ffcf67';ctx.fillText('Chinú al vuelo',270,93)
  ctx.fillStyle='white';ctx.font='bold 24px system-ui';ctx.fillText(info,270,135,492)
  if(!$('speech').hidden){
   let line='',y=730
   for(let word of $('speech').textContent.split(' ')){
    if(ctx.measureText(line+word).width>460){ctx.fillText(line,270,y);line='';y+=34}
    line+=word+' '
   }
   ctx.fillText(line,270,y,475)
  }
 }
 async function share(download){
  if(!clip)return note('Preparando el video…')
  if(!download&&navigator.canShare?.({files:[clip]})){
   try{await navigator.share({files:[clip],title:'Chinú al vuelo'});return}catch(e){if(e.name==='AbortError')return}
  }
  const a=document.createElement('a');a.href=URL.createObjectURL(clip);a.download=clip.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 return {capture,draw,share,get ready(){return !!clip},get busy(){return rec?.state==='recording'}}
}
function temporada(save,write){
 const net=redVuelo(),clips=highlights()
 const day=()=>new Date(Date.now()-18000000).toISOString().slice(0,10)
 Object.assign(save,{nest:save.nest||0,crew:save.crew||0,best:save.best||0,secret:!!save.secret,ribbon:save.ribbon||0})
 let mode='',score=0,combo=0,height=0,chain=0,nightHits=0,boss=0,won=false,nextAttack=0,slow=0,action=0,idle=0,foodName='',freeze=0
 let fps=0,samples=0,assisted=0,slowFrames=0,stableWindows=0,cooldown=0,pad={},buttons=[],installEvent,glide=false,auto=true
 const weatherAudio=[],styles=['Sin cinta','Turquesa','Coral','Dorada']
 const loop=(name,vol)=>{if(typeof Audio==='undefined')return;let m=new Audio(name+'.mp3');m.loop=true;m.volume=vol;weatherAudio.push(m)}
 loop('plaza',.19);loop('sabana',.1)
 const parade=desfile(save,weatherAudio)
 function sound(on){parade.sound(on);world.animalSound?.(on&&save.music!==false);for(let a of weatherAudio)if(on&&save.music!==false)a.play().catch(()=>{});else a.pause()}
 const props=barrio(save,net)
 const panel=$('status3')
 function reset(kind=''){
  if(mode==='room'&&kind!=='room')net.leave(score,height)
  parade.reset(kind==="fiesta");mode=kind;score=combo=height=chain=nightHits=boss=slow=action=idle=freeze=0;nextAttack=5;won=glide=false
  $('glide3').setAttribute('aria-pressed','false');props.reset();panel.hidden=true;panel.textContent=''
  if(save.date!==day()){save.date=day();save.daily=0}
 }
 function points(n){
  score+=n;save.best=Math.max(save.best,score)
  if(mode==='room')net.update(0,score,height)
 }
 function hit(m,a,taxi,shoe){
  props.splash(m.position,m.size||1)
  if(!a&&!taxi&&!shoe){combo=0;return}
  combo=chain>t?Math.min(10,combo+1):1;chain=t+6
  const value=combo*(100+Math.floor(m.alt)*3)
  points(value);height=Math.max(height,m.alt)
  if(combo>1)save.coins+=combo
  if(combo>=5)save.secret=true
  if(a){
   if(m.alt>=25)slow=t+.94
   if(mode==='night')nightHits++
   if(mode==='boss'&&a===props.lady)boss++
   if(save.date!==day()){save.date=day();save.daily=0}
   if(++save.daily===goal()){save.coins+=25;note('¡Reto diario! +25 monedas')}
   if(!a.fiesta)props.react(a)
  }
  if(a||taxi)clips.capture(value,m.alt,combo)
  write()
 }
 function goal(){return 3+Number(day().slice(-2))%5}
 function gamepad(){
  if(typeof navigator==='undefined'||!navigator.getGamepads)return
  const controller=Array.from(navigator.getGamepads()).find(x=>x?.mapping==='standard')
  if(!controller){pad={};buttons=[];return}
  const axis=n=>Math.abs(n)>.16?n:0,b=controller.buttons.map(q=>q.pressed)
  pad={x:axis(controller.axes[0]),y:-axis(controller.axes[1]),up:+!!b[7]- +!!b[6],drop:b[0],glide:b[2]}
  if(play.menu){if(b[9]&&!buttons[9]&&mode)play.escape();buttons=b;pad={};return}
  if(b[1]&&!buttons[1])crowd.toggle()
  if(b[3]&&!buttons[3])streetMode()
  if(b[9]&&!buttons[9])play.escape()
  buttons=b
 }
 function step(dt,ms){
  if(!play.playing||play.menu)return
  parade.step(play.elapsed)
  net.update(dt,score,height)
  const elapsed=play.elapsed
  if(mode==='survive'&&elapsed>=nextAttack&&!world.fall){
   nextAttack=elapsed+Math.max(2.8,7-elapsed/19)
   world.trouble();world.trouble()
   props.throwAt(p,1.65)
  }
  if(mode==='boss'&&elapsed>=nextAttack&&!world.fall){
   nextAttack=elapsed+4.6;props.throwAt(p,1.35,true)
  }
  if(!won&&((mode==='night'&&nightHits>=5)||(mode==='boss'&&boss>=3)||(mode==='survive'&&elapsed>=90&&health.hp>0))){
   won=true;save.coins+=50;points(1500);write();note('¡Reto superado! +50 monedas')
  }
  let title=mode==='night'?'Noche · '+nightHits+'/5':mode==='boss'?'La patrona · '+boss+'/3 · '+Math.round(Math.hypot(props.lady.u-p.x,props.lady.v-p.z))+' m':mode==='survive'?'Resiste · '+Math.min(90,Math.floor(elapsed))+'/90 s':net.label
  if(won)title='★ Reto superado'
  if(combo&&chain<t)combo=0
  const msg=[parade.label(),title,score?score+' pts':'',combo>1?'×'+combo:'',props.hint].filter(Boolean).join(' · ')
  panel.hidden=!msg;if(panel.textContent!==msg)panel.textContent=msg
  if(won){if(props.lady.boss){props.lady.boss=false;props.lady.wait=0}mode='free';won=false}
  props.update(dt,mode)
  if(!walking&&!world.fall&&isGliding()&&p.y-ground(p.x,p.z)>1){
   p.y=Math.min(109,p.y+dt*(sin(p.x*.071+t*.33)*1.45-.55))
  }
  idle=Math.abs(speed)<.15?idle+dt:0
  // Ignore isolated stalls. Recover resolution only after sustained headroom.
  if(typeof innerWidth==='number'&&R.isWebGLRenderer&&auto&&ms>0&&ms<250){
   fps+=Math.min(ms,66);samples++;cooldown=Math.max(0,cooldown-ms)
   if(ms>24)slowFrames++
   if(fps>=1300&&samples>=20){
    const avg=fps/samples,cap=Math.min(devicePixelRatio,scaleLimits[world.quality])
    stableWindows=avg<17.4&&slowFrames<=1?stableWindows+1:0
    let scale=Math.min(qualityScale,cap)
    if(!cooldown&&avg>21&&slowFrames>samples*.23)scale=Math.max(Math.min(.75,cap),scale-(avg>31?.21:.11))
    else if(!cooldown&&stableWindows>=5)scale=Math.min(cap,scale+.08)
    if(Math.abs(scale-Math.min(qualityScale,devicePixelRatio))>.015){
     qualityScale=scale;resize();cooldown=2600;stableWindows=0
    }
    fps=samples=slowFrames=0
   }
  }
 }
 function isGliding(){return !props.perched&&!walking&&!world.fall&&(glide||keys.g||pad.glide)}
 function peck(name){action=t+.72;foodName=name;note(name+' · +20 de comida')}
 function motion(head,body,tail,land){
  if(!land)return
  if(action>t){let a=sin((action-t)*pi/.72)**2;body.rotation.x-=.44*a;head.rotation.x+=.69*a;head.position.y-=.26*a}
  else if(idle>3&&idle%13<1.8){head.rotation.y+=1.9*sin(pi*(idle%13)/1.8);head.rotation.x+=.44;tail.rotation.y+=.12*sin(t*13)}
  else if(idle>3&&idle%13>7&&idle%13<8.2){head.rotation.z=.38*sin(t*19);head.rotation.y=-.68}
 }
 function leave(){parade.reset();net.leave(score,height);sound(false);mode='';props.reset()}
 function customize(i){save.ribbon=i;write();props.style()}
 function progress(){return 'Récord · '+save.best+' pts · '+Math.floor(save.height)+' m<br>Reto diario · '+Math.min(goal(),save.daily||0)+'/'+goal()+' peatones · 25 monedas'}
 function unlock(){sound(true)}
 function buy(k){const cost=k==='nest'?25:15;if(save.coins>=cost&&save[k]<3&&(k!=='crew'||save.crew<save.nest)){save.coins-=cost;save[k]++;write()}}
 window.addEventListener?.('beforeinstallprompt',e=>{e.preventDefault();installEvent=e})
 return {parade,net,clips,reset,hit,step,gamepad,peck,motion,progress,leave,unlock,sound,buy,customize,styles,props,
  install(){if(installEvent)installEvent.prompt();else $('pwaInfo').textContent='En el menú del navegador, elige Instalar aplicación o Añadir a pantalla de inicio.'},
  flip(){glide=!glide;$('glide3').setAttribute('aria-pressed',String(glide))},
  toggle(){save.music=save.music===false;write();sound(true)},
  get mode(){return mode},get pad(){return pad},get slow(){return slow>t},get gliding(){return isGliding()},get score(){return score},get auto(){return auto},set auto(v){auto=v}}
}
