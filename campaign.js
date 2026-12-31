function campaign(){
 const lobby=$('lobby'),panel=$('mission'),guide=$('guide'),alert=$('alerta')
 const icons={
  tune:'M3 6h4m4 0h10M3 18h4m4 0h10M3 12h10m4 0h4M7 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0m6 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0m-6 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  target:'M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5 9-9m-4 0v4h4',
  loft:'M2 11 12 3l10 8M5 10v11h14V10m-10 11v-6a3 3 0 0 1 6 0v6',
  people:'M11 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M1 20a6 6 0 0 1 12 0M15 4a4 4 0 0 1 0 8m1 2q6 0 6 6',
  wing:'M3 19 17 5M9 16l-5 1 1-5 8-8a5 5 0 0 1 7 7l-4 4h-5l2 2-4 1',
  flag:'M5 21V4c5-4 9 4 15 0v10c-6 4-10-4-15 0',
  trophy:'M7 3h10v6a5 5 0 0 1-10 0ZM7 5H3v2a5 5 0 0 0 5 5m9-7h4v2a5 5 0 0 1-5 5m-4 2v6m-5 1h10',
  bird:'M3 17l4-6c1-2 3-2 5-2 1-5 6-6 8-2l2 1-3 1c-1 6-5 9-11 8l-5 2 2-2M8 14l5-2m-1 5-1 4m4-5-1 4',
  lock:'M6 10h12v10H6zM8 10V7a4 4 0 1 1 8 0v3m-4 4v2',
  arrow:'M4 12h15m-6-6 6 6-6 6'
 }
 const icon=n=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[n]+'"/></svg>'
 const key='chinu.vuelo.progreso.v1'
 let save={stars:Array(10).fill(0),records:Array(10).fill(0),coins:0,owned:[0],bird:0,hits:0,streak:0,hats:0,taxis:0,height:0,shoe:0,dodged:0},storage=true
 try{let data=JSON.parse(localStorage.getItem(key));if(data?.stars?.length===10&&data?.records?.length===10&&Array.isArray(data.owned))Object.assign(save,data)}catch{storage=false}
 function write(){try{localStorage.setItem(key,JSON.stringify(save));storage=true}catch{storage=false}}
 let run=newRun(0),page='',active=false,paused=false,levelPick=1,finishAt=0,ending=false,threat=null,nextThrow=0,stun=0,dirty=0,now=0
 if(!breeds[save.bird]||!save.owned.includes(save.bird))save.bird=0
 let selected=save.bird,targets=[],target=null,ready=false
 const achievements=()=>[
  ['Debut en el parque','Primer acierto a un peatón',save.hits>=1],
  ['Ojo de águila','Cinco aciertos consecutivos',save.streak>=5],
  ['Vueltiao','Tres impactos en sombreros',save.hats>=3],
  ['Pasajero sorpresa','Cinco impactos en mototaxis',save.taxis>=5],
  ['Desde las nubes','Un acierto por encima de 30 m',save.height>30],
  ['Patrimonio en peligro','Derriba la abarca',save.shoe>0],
  ['Reflejos costeños','Esquiva una chancleta',save.dodged>0],
  ['Leyenda de Chinú','Completa los diez niveles',save.stars.every(Boolean)]
 ]
 const hints=['Despega con ↑. Apunta con F o ◎ y usa Espacio o Cagar cuando veas ¡Ahora!','Puedes acertar varias veces al mismo peatón. Apunta con F o ◎ para volar despacio.','Las marcas doradas indican a quién te falta acertarle.','Busca los sombreros de ala ancha con franjas oscuras.','Busca los chalecos amarillos o las motos estacionadas con techo. La flecha anticipa el movimiento. Dispara cuando veas ¡Ahora!','Sube con ↑. Cuenta la altura desde la que sueltas la carga.','Si fallas, la racha vuelve a cero. Prueba mantener pulsado Espacio o Cagar.','Apunta al monumento del centro del parque.','Cada impacto cuenta. Mantén pulsado Espacio o Cagar para lanzar varias veces.','Puedes completar los retos en cualquier orden. Para los cronometrados cuenta tu mejor intervalo de 60 o 120 segundos.']
 function stars(n){return '★'.repeat(n)+'☆'.repeat(3-n)}
 function nextLevel(){const n=save.stars.indexOf(0);return n<0?10:n+1}
 function btn(action,html,cl='',disabled=false){return '<button type="button" class="'+cl+'" data-act="'+action+'" '+(disabled?'disabled':'')+'>'+html+'</button>'}
 const wallet=()=>'<span class="coin">◉ '+save.coins+' monedas</span>'
 const local=()=>'<small class="local">'+(storage?'Progreso guardado en este navegador':'Sin almacenamiento · Progreso solo en esta sesión')+'</small>'
 function stop(){keys={};jx=jy=0;drag=null;$('stick').style.transform=''}
 function show(name,html){
  page=name;stop();lobby.hidden=false;lobby.className=name;document.body.classList.add('inMenu')
  lobby.innerHTML=html;lobby.scrollTop=0
 }
 function sheet(name,title,body,back='home',intro=false){
  show(name,'<div class="sheet'+(intro?' intro':'')+'"><div class="bar">'+btn(back,'← '+(back==='levels'?'Niveles':back==='pause'?'Pausa':'Menú'))+wallet()+'</div><h2>'+title+'</h2>'+body+local()+'</div>')
 }
 const plus=temporada(save,write)
 const exports3=()=>plus.clips.ready||plus.clips.busy?'<div class="pair">'+btn('share','Compartir clip')+btn('download','Guardar video')+'</div>':''
 function modes(){
  const cards=[['survive','Que no te tumben','Aguanta 90 s entre gavilanes, perros y chancletas.'],['night','Sereno de medianoche','Acierta a cinco peatones en la oscuridad.'],['boss','La patrona del parque','Acierta tres veces a la señora marcada y esquiva su chancleta.']]
  sheet('modes','Retos de la sabana','<p>'+plus.progress()+'</p><div class="actions">'+cards.map(([a,h,d])=>btn(a,'<span>'+h+'<small>'+d+'</small></span>'+icon('arrow'))).join('')+'</div><p>Gana 50 monedas por reto. Encadena aciertos en seis segundos para multiplicar puntos.</p>'+btn('fiesta','♫ Ver desfile ahora')+'<p>En vuelo, busca la nota musical en el mapa cada 90 a 120 segundos.</p>'+exports3())
 }
 function loft(){
  sheet('loft','El palomar','<p>Tu nido está sobre la estatua de las abarcas. Cada nivel admite una compañera más.</p><div class="actions">'+btn('nest','Nido '+save.nest+'/3 · Mejorar por 25 ◉','',save.nest>=3||save.coins<25)+btn('crew','Banda '+save.crew+'/'+save.nest+' · Reclutar por 15 ◉','',save.crew>=save.nest||save.coins<15)+'<p>Cinta del cuello</p><div class="pair">'+plus.styles.map((s,i)=>btn('tone'+i,s,i===save.ribbon?'gold':'')).join('')+'</div></div>')
 }
 function online(){
  sheet('online','Vuelo en compañía','<p>Usen el mismo código y compitan por puntos en el parque. Hasta siete rivales visibles. Cada jugador tiene sus propios peatones.</p><div class="inputs3"><input id="alias3" placeholder="Alias" aria-label="Alias" maxlength="24"><input id="town3" value="Chinú" aria-label="Municipio" maxlength="24"><input id="room3" placeholder="Código de sala" aria-label="Código de sala" maxlength="12"></div><p>Al entrar compartirás tu alias, municipio y récord en el ranking público, y tu posición del juego en la sala. Usa un apodo. Puntuaciones sin verificar.</p><div class="actions">'+btn('join','Entrar en la sala','gold')+'<div class="pair">'+btn('global','Mundial')+btn('local','Municipal')+'</div></div><p id="online3"></p>')
  plus.net.board()
 }
 function options(){
  sheet('options','Controles y sonido','<p>G permite planear. Desciende en marcha para entrar en picada. Pulsa P cerca de un cable, árbol o techo para posarte. Busca comida a pie en el parque.</p><p>Con mando estándar, usa la palanca izquierda y los gatillos para volar. A dispara, B apunta, X planea, Y cambia a pie y Start pausa.</p><div class="actions">'+btn('sound','Música y ambiente · '+(save.music===false?'No':'Sí'))+btn('auto','Resolución automática · '+(plus.auto?'Sí':'No'))+btn('install','Instalar el juego')+'</div><p id="pwaInfo"></p>'+voices.controls()+local())
 }
 function home(){
  plus.leave();plus.reset()
  paused=active=false;ending=false;finishAt=0;threat=null;stun=0;run=newRun(0);target=null
  reset();$('report').hidden=true;$('data').setAttribute('aria-expanded','false')
  show('home','<div class="plazaMenu"><div class="plazaTop"><span>Chinú · Córdoba</span>'+btn('options',icon('tune')+'Ajustes')+'</div>'+
   '<h1><img src="rotulo.svg" alt="Chinú al vuelo" width="500" height="215"></h1>'+
   '<div class="plazaPlay"><div class="takeoff">'+btn('levels',icon('flag')+'Campaña <span>'+save.stars.filter(Boolean).length+'/10</span>','gold')+
   btn('free',icon('wing')+'Vuelo libre')+'</div><div class="hangar">'+
   btn('birds',icon('bird')+'Palomas')+btn('modes',icon('target')+'Retos')+btn('online',icon('people')+'Salas')+
   btn('loft',icon('loft')+'Palomar')+btn('awards',icon('trophy')+'Logros')+'</div>'+exports3()+'</div></div>')
 }
 function levels(){
  sheet('levels','Campaña','<div class="cards">'+challenges.map(([name,,goal],i)=>{
   let locked=i>0&&!save.stars[i-1]
   return btn('pick'+(i+1),'<span class="num">'+String(i+1).padStart(2,'0')+'</span><span>'+name+'<small>'+(locked?'Supera el nivel '+i:save.stars[i]?'Mejor tiempo · '+save.records[i].toFixed(1)+' s':challenges[i][1])+'</small></span><span class="push rating">'+(locked?icon('lock'):stars(save.stars[i]))+'</span>','card'+(i+1===nextLevel()?' current':''),locked)
  }).join('')+'</div>')
 }
 function brief(n){
  levelPick=n
  sheet('brief',challenges[n-1][0],'<div class="eyebrow">Nivel '+n+' de 10</div><p>'+challenges[n-1][1]+'</p><p class="sub">'+hints[n-1]+'</p><p class="sub">Una estrella por completar el reto, dos con al menos 60 % de precisión y tres con 100 %. Cada victoria da monedas.</p><div class="actions">'+btn('start','Empezar nivel '+n+icon('arrow'),'gold')+'</div>','levels',true)
 }
 function birds(){
  sheet('birds','Tus palomas','<div class="cards">'+breeds.map(({name,skill,cost,col,reload,gravity},i)=>{
   let owned=save.owned.includes(i)
   const seconds=n=>n.toFixed(2).replace('.',',')+' s'
   const stats='Recarga '+seconds(reload)+' · Caída de 10 m en '+seconds(dropTime(10,gravity))
   return btn('bird'+i,'<span class="swatch" style="--sw:'+col+'">'+icon('bird')+'</span><span>'+name+'<small>'+skill+'</small><small>'+stats+'</small><small class="coin">'+(save.bird===i?'Equipada':owned?'Equipar':'Desbloquear · ◉ '+cost)+'</small></span>','card'+(i===save.bird?' current':''),!owned&&cost>save.coins)
  }).join('')+'</div><p>Mantén pulsado Cagar para repetir al terminar cada recarga. Gana monedas en campaña.</p>')
 }
 function awards(){
  const list=achievements().concat([[save.secret?'Lluvia sabanera':'¿¿¿',save.secret?'Combo de cinco':'Logro secreto',save.secret],['Nido lleno','Recluta tres palomas',save.crew>=3]])
  sheet('awards','Logros · '+list.filter(a=>a[2]).length+'/'+list.length,'<div class="cards">'+list.map(([title,desc,done])=>'<div class="award '+(done?'':'dim')+'"><span class="coin">'+icon(done?'trophy':'lock')+'</span><div>'+title+'<small>'+desc+'</small></div></div>').join('')+'</div><p>'+save.hits+' aciertos · Mejor racha de '+save.streak+' · Mayor altura de acierto de '+Math.floor(save.height)+' m</p>')
 }
 function equip(){
  selected=save.bird
  bird.userData.variant=selected
  bird.traverse(m=>{
   const c=m.geometry?.attributes.color;if(!c)return
   const orig=m.userData.baseColors??=c.array.slice()
   for(let k=0;k<c.count;k++){
    let i=k*3,y=orig[i]*.3+orig[i+1]*.5+orig[i+2]*.2
    const tone=breeds[selected].tone
    for(let j=0;j<3;j++)c.array[i+j]=selected?Math.min(1,(selected===3?Math.pow(y,.48)*1.38:y)*tone[j]):orig[i+j]
   }
   c.needsUpdate=true
  })
 }
 function resume(){voices.unlock();plus.unlock();stop();page='';paused=false;now=performance.now();lobby.hidden=true;document.body.classList.remove('inMenu');document.activeElement?.blur?.()}
 function start(n,kind=n?"campaign":"free"){
  reset();plus.reset(kind);equip();run=newRun(n);active=true;finishAt=0;ending=false;threat=null;stun=nextThrow=0;target=null
  alert.hidden=true;panel.hidden=guide.hidden=true;last=-Infinity;ready=false;$('msg').hidden=true;next=0
  $('report').hidden=true;$('data').setAttribute('aria-expanded','false')
  $('reset').setAttribute('aria-label',n?'Reiniciar nivel':'Volver al parque')
  resume();display()
 }
 function pause(){
  if(!active||ending||world.replay)return
  paused=true;voices.pause();plus.sound(false)
  let details=run.level===10?'<div class="cards">'+goals(run).slice(0,9).map((v,i)=>'<div class="award">'+challenges[i][0]+' · '+Math.min(i===6?run.best:v,challenges[i][2])+'/'+challenges[i][2]+'</div>').join('')+'</div>':''
  const reto=({survive:['Que no te tumben','Resiste 90 segundos en vuelo. Esquiva las chancletas y los gavilanes.'],night:['Sereno de medianoche','Acierta a cinco peatones de noche.'],boss:['La patrona del parque','Acierta tres veces a la señora marcada y esquiva su chancleta.'],room:['Vuelo en compañía','Compite por puntos con las otras palomas de tu sala.']})[plus.mode]
  show('pause','<div class="sheet '+(details?'':'intro')+'"><div class="eyebrow">En pausa</div><h2>'+(run.level?challenges[run.level-1][0]:reto?.[0]||'Vuelo libre')+'</h2>'+details+'<p>'+(run.level?hints[run.level-1]:reto?.[1]||'Explora el mapa sin límite de tiempo.')+'</p><p>Vida · '+health.hp+'/100 · '+health.hits+' golpes</p><p>Vuela a través del maíz para comer, del corazón para curarte y del rayo para recuperar energía. Descansa en un techo para bajar la búsqueda.</p><br><div class="actions">'+exports3()+world.settings()+voices.controls()+(world.hasClip?btn('replay','↺ Ver repetición lenta'):'')+btn('resume','Continuar'+icon('arrow'),'gold')+btn('again',run.level?'Reiniciar nivel':'Volver al parque')+btn('home','Salir al menú')+'</div></div>')
 }
 function crash(){
  plus.sound(false);voices.stop();ending=true;finishAt=0;active=false;threat=null
  alert.hidden=$('flip').hidden=true
  sheet('result','¡Tremendo porrazo!', '<p>Te quedaste sin vida después de '+health.hits+' golpes. '+(run.level?'Vuelve a intentar el nivel '+run.level+'.':'Puedes volver a salir desde el parque.')+'</p><p>Frena antes de girar y suelta el descenso antes de aterrizar. Descansa dos segundos para empezar a recuperar vida.</p><div class="actions">'+btn('again',run.level?'Reintentar nivel':'Volver a volar','gold')+exports3()+btn('home','Menú principal')+'</div>',run.level?'levels':'home',true)
 }
 function result(won){
  plus.sound(false)
  plus.sound(false);voices.stop();ending=true;finishAt=0;active=false
  let n=run.level,msg=''
  if(won){
   let [number,gain]=reward(save,run);write()
   msg='<div class="scoreStars">'+stars(number)+'</div><p>+'+gain+' monedas · '+run.elapsed.toFixed(1)+' s · '+Math.floor(100*run.good/run.shots)+' % de precisión</p>'
  }else msg='<p>Lograste '+Math.min(goals(run)[n-1],challenges[n-1][2])+' de '+challenges[n-1][2]+' aciertos a tiempo.</p>'
  sheet('result',won?(n===10?'¡Campaña completada!':'¡Nivel superado!'):'Se acabó el tiempo',msg+'<div class="actions">'+(won&&n<10?btn('pick'+(n+1),'Siguiente nivel'+icon('arrow'),'gold'):'')+btn('again',won?'Repetir nivel':'Reintentar',won?'':'gold')+exports3()+btn('home','Menú principal')+'</div>','levels',true)
 }
 lobby.onclick=e=>{
  let a=e.target.closest('button')?.dataset.act;if(!a)return
  if(a==='modes')return modes()
  if(a==='online')return online()
  if(a==='global'||a==='local')return plus.net.board(a==='local'?$('town3').value.trim():'')
  if(a==='join'){if(plus.net.join())start(0,'room');return}
  if(a==='options')return options()
  if(a==='install')return plus.install()
  if(a==='auto'){plus.auto=!plus.auto;resolution();return options()}
  if(a==='sound'){plus.toggle();return options()}
  if(a==='share'||a==='download')return plus.clips.share(a==='download')
  if(a==='loft')return loft()
  if(a==='nest'||a==='crew'){plus.buy(a);return loft()}
  if(/^tone[0-3]$/.test(a)){plus.customize(+a[4]);return loft()}
  if(['survive','night','boss','fiesta'].includes(a))return start(0,a)
  if(a==='climate'||a==='quality'){if(a==='quality')world.detail();else world.change();pause();return}
  if(a==='replay'){resume();world.startReplay();return}
  if(a.startsWith('pick'))brief(+a.slice(4))
  else if(/^bird\d$/.test(a)){
   let n=+a.slice(4);if(!breeds[n])return
   if(!save.owned.includes(n)){if(save.coins<breeds[n].cost)return;save.coins-=breeds[n].cost;save.owned.push(n)}
   save.bird=n;write();equip();birds()
  }else ({free:()=>start(0),start:()=>start(levelPick),again:()=>start(run.level,plus.mode),resume,pause,awards,levels,home,birds})[a]?.()
 }
 $('pause').onclick=pause
 $('reset').onclick=()=>{if(!ending)start(run.level,plus.mode)}
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&active&&!page)pause()})
 function escape(){if(!page)pause();else if(page==='pause')resume();else if(page==='brief')levels();else if(page!=='home')home()}
 function taxiAt(q){
  for(const car of parked.get(vehicleKey(q.x,q.z))||[]){
   if(car.h!==1.93)continue
   let x=q.x-car.x,z=q.z-car.z
   if(Math.abs(x*car.a+z*car.b)<=car.w&&Math.abs(z*car.a-x*car.b)<=car.d)return car
  }
 }
 function land(m,person,shoe=false,driver=null,car=null){
  if(!active||ending)return
  let taxi=driver||(!car&&!person&&!shoe?taxiAt(m.position):null)
  const old=achievements().map(x=>x[2])
  scoreDrop(run,person,taxi,shoe,m.alt)
  plus.hit(m,person,taxi||car,shoe)
  if(car)cars.react(car)
  if(person){
   save.hits++;save.streak=Math.max(save.streak,run.streak);save.height=Math.max(save.height,m.alt)
   if(person.woven)save.hats++
   if(run.people%(world.stars>=2?3:5)===0&&!run.done&&run.elapsed>nextThrow&&m.alt<20&&!threat){
    threat={time:run.elapsed+2.8,x:m.position.x,z:m.position.z,y:m.alt,person}
    person.throwAt=t+1.7
    nextThrow=run.elapsed+6
   }
  }
  if(!car&&!taxi&&!person&&!shoe)crowd.nearMiss(m.position)
  if(taxi){save.taxis++;if(driver)motos.react(driver);else voices.say(39,{u:m.position.x,v:m.position.z})}
  if(shoe)save.shoe++
  const badge=achievements().find((a,i)=>a[2]&&!old[i])
  if(badge)note('★ '+badge[0])
  if(person||taxi||shoe||car){world.trouble();write()}
  if(run.done){ending=true;finishAt=t+(person?2.23:1.45);threat=null;alert.hidden=true;$('flip').hidden=true}
  display()
 }
 function seek(i){
  let best=Infinity,winner=null
  function consider(x,z,driver=null){
   let d=Math.hypot(x-p.x,z-p.z)
   if(d<best){winner={x,z,d,driver};best=d}
  }
  if(i===7)consider(0,0)
  else if(i===4){
   for(let m of motos.near)if(!run.taxis.has(m)){
    let q=motos.lead(m)
    consider(q.x,q.z,m)
   }
   if(!targets.length)targets=city.traffic.filter(a=>a.vehicle[4]==='taxi')
   for(let a of targets)if(!run.taxis.has(taxiAt(a)))consider(a.x,a.z)
  }else{
   for(let a of crowd.all){
    if(i===2&&run.distinct.has(a.id)||i===3&&(!a.woven||run.hats.has(a.id)))continue
    consider(a.u,a.v)
   }
  }
  return winner
 }
 function display(){
  const n=run.level
  if(!n||!active)return
  const values=goals(run),goal=challenges[n-1],idx=n===10?values.findIndex((v,i)=>i<9&&(i===6?run.best:v)<challenges[i][2]):n-1
  const label=idx<0?'¡Todos los retos!':challenges[idx][1]+(n===10?' ('+Math.min(values[idx],challenges[idx][2])+'/'+challenges[idx][2]+')':'')
  const total=goal[2],amount=Math.min(total,values[n-1])
  const time=goal[3]?' · '+Math.max(0,Math.ceil(goal[3]-run.elapsed))+' s':''
  panel.hidden=false
  panel.innerHTML='<div><span>'+n+' · '+label+'</span><b>'+amount+'/'+total+time+'</b></div><progress max="'+total+'" value="'+amount+'"></progress>'
  guide.hidden=run.done||walking||crowd.cut
  if(guide.hidden)return
  target=seek(idx)
  if(!target){guide.textContent='Buscando objetivos…';return}
  const aim=world.aim(idx===4?2.16:idx===7?4:1.82)
  let dir=Math.atan2(target.x-aim.x,aim.z-target.z)-yaw
  const range=Math.hypot(target.x-aim.x,target.z-aim.z)
  let hint=idx===5&&p.y<=30?'Sube a 31 m':idx===4?'Mototaxi':idx===7?'Abarca':idx===3?'Sombrero':'Peatón'
  let actionable=idx===7?range<3.5:idx===4?(target.driver?motos.contains(target.driver,aim.x-target.x,aim.z-target.z):!!taxiAt(aim)&&!run.taxis.has(taxiAt(aim))):range<.64
  ready=actionable&&p.y>2.2&&!(idx===5&&p.y<=30)
  guide.innerHTML='<span style="transform:rotate('+dir+'rad)">↑</span>'+hint+' · '+(ready?(reloading()?'Recargando':'¡Ahora!'):range.toFixed(1)+' m')
 }
 function tick(ms){
  if(page)return
  if(ending){if(!world.fall&&finishAt&&t>=finishAt&&(!voices.speaking||t>finishAt+9))result(true);return}
  run.elapsed+=Math.max(0,(ms-now)/1000);now=ms
  if(!world.fall&&expired(run)){result(false);return}
  if(threat){
   let left=threat.time-run.elapsed
   alert.hidden=false;alert.innerHTML='<i style="transform:rotate('+(left*410)+'deg)">🩴</i> ¡Muévete! · '+Math.max(0,left).toFixed(1)+' s'
   if(left<=0){
    if(Math.hypot(p.x-threat.x,p.z-threat.z,p.y-threat.y)<2.5){world.strike('Chancletazo',18);stun=run.elapsed+1.4;note('¡Chancletazo! Recargando…')}
    else {save.dodged++;write();note('¡Esquivaste la chancleta!')}
    alert.hidden=true;threat=null
   }
  }
  else if(run.elapsed<stun){alert.hidden=false;alert.textContent='Recargando · '+(stun-run.elapsed).toFixed(1)+' s'}else alert.hidden=true
  if(ms>dirty){dirty=ms+100;display()}
 }
 function project(){
  const el=$('flip')
  el.hidden=true
  if(!threat||page)return
  const f=Math.min(1,Math.max(0,(run.elapsed-threat.time+1.1)/1.1))
  if(f===0)return
  const side=.56*(1-f),a=threat.person.turn
  const q=new T.Vector3(threat.x-side*cos(a),1.86+(threat.y-1.86)*f+2.5*Math.sin(Math.PI*f),threat.z+side*sin(a)).project(C)
  if(Math.abs(q.z)>1)return
  el.hidden=false;el.style.left=(50+q.x*50)+'%';el.style.top=(50-q.y*50)+'%'
  el.style.transform='translate(-50%,-50%) rotate('+(f*960)+'deg) scale('+(f+.6)+')'
 }
 function drawMap(g){
  plus.parade.map(g)
  if(!run.level||!target||run.done)return
  g.beginPath();g.arc(target.x,target.z,7,0,2*pi);g.fillStyle='#ffce3c';g.fill();g.lineWidth=2;g.strokeStyle='#243039';g.stroke()
 }
 home()
 return {plus,sync(ms){now=ms},crash,get vulnerable(){return active&&!ending&&!page},escape,tick,land,drawMap,project,ready:()=>ready,blocked:()=>!!page||ending||run.elapsed<stun,shot:()=>run.shots++,get frozen(){return !!page&&page!=='home'},get menu(){return !!page},get playing(){return active},get variant(){return selected},get breed(){return breeds[selected]},get level(){return run.level},get threat(){return threat},get elapsed(){return run.elapsed}}
}
