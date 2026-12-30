function barrio(save,net){
 const street=[],crumbs=[],flock=[],pools=[],pipes=[],water=[],stores=[],signals=[]
 let hint='',attack=null,call=4,peck=0,perch=null,landing=0
 const lady=crowd.all[3],vendors=[crowd.all[5],crowd.all[15]],players=crowd.all.slice(25,29)
 const market=crowd.all.filter(a=>a.product)
 const ribbon=cyl(0x21d2cc,0,.155,-.784,.515,.087,.54,bird.children[0])
 const nest=group();nest.position.set(0,riseAt(0,0)+5.96,-.83)
 for(let j=0;j<3;j++){
  const ring=new T.Mesh(new T.TorusGeometry(.45+j*.062,.082,6,21),new T.MeshStandardMaterial({color:[0x92612d,0xb48249,0xd7a762][j]}))
  ring.rotation.x=pi/2;ring.position.y=j*.093;nest.add(ring)
 }
 function style(){
  ribbon.visible=!!save.ribbon;ribbon.material.color.set([0,0x28cebf,0xe14238,0xffc336][save.ribbon])
  nest.children.forEach((o,i)=>o.visible=save.nest>i)
 }
 for(let i=0;i<10;i++){
  const o=group(),w=[]
  ball(i<3?0x798692:0x6cd5da,0,0,0,.42,.42,1.07,o)
  ball(0x385953,0,.18,-.43,.34,.37,.39,o)
  ball(0xffb35e,0,.15,-.64,.105,.11,.22,o)
  for(let s of [-1,1]){const arm=group(o);ball(0x637184,s*.54,0,0,1.18,.091,.51,arm);w.push(arm)}
  o.visible=false;flock.push({o,w})
 }
 const food=['Maíz','Arroz','Empanada','Migas']
 for(let i=0;i<32;i++){
  const r=crowd.all[i+2],x=r.x+r.dx*r.initial,z=r.z+r.dz*r.initial
  if(ground(x,z)>.3)continue
  let o=group();o.position.set(x,.19+riseAt(x,z),z)
  let k=i%4
  for(let j=0;j<(k===2?1:6);j++)ball([0xffcb47,0xece4d0,0xc67926,0xd3aa6e][k],j?.15*cos(5*j):0,0,j?.17*sin(5*j):0,k===2?.45:.083,k===2?.172:.056,k===2?.26:.087,o)
  crumbs.push({x,z,o,k,cool:0})
 }
 const table=group();table.position.set(-17,riseAt(-17,17),17)
 cyl(0x494032,0,.5,0,.21,.9,.21,table);box(0x27785a,0,1,0,1.38,.09,1.38,table)
 for(let i=0;i<9;i++)box(0xfaf2cf,(i%3-1)*.18,1.06,(Math.floor(i/3)-1)*.16,.087,.035,.13,table,0,i)
 for(let i=0;i<2;i++){
  const o=group()
  box(0xd9a333,0,.73,0,1.28,.78,.68,o);box(0xf2e9d0,0,1.16,0,1.36,.076,.72,o)
  for(let s of [-1,1]){cyl(0x524844,s*.55,1.61,0,.042,1.2,.042,o);ball(0x352f2a,s*.49,.29,0,.42,.42,.127,o)}
  for(let j=-2;j<=2;j++)box(j%2?0xef4038:0xffe8b2,j*.32,2.22,0,.32,.1,1.19,o)
  street.push(o)
 }
 for(let s of shops){
  let [x,z,X,Z]=s.edge,o=group()
  o.position.set((x+X)/2,1.81+riseAt(x,z),(z+Z)/2+(z>0?-.26:.26));o.rotation.y=-Math.atan2(Z-z,X-x)
  box(0x46505c,0,0,0,5.7,3.23,.13,o)
  for(let j=-7;j<=7;j++)box(0x83868b,0,j*.208,0,5.71,.033,.17,o)
  stores.push(o)
 }
 for(let q of poles)pipes.push({x:q.x,z:q.z,X:q.x,Z:q.z,y:8.45})
 let ledges=0
 for(let q of poles.filter(q=>q.prev)){
  const r=q.prev
  pipes.push({x:q.x,z:q.z,X:r.x,Z:r.z})
 }
 for(let [x,z,h,w,k] of crowns)pipes.push({x:x-1,z,X:x+1,Z:z,y:Math.max(4,h*trees[k].top),tree:trees[k].name})
 for(const b of blocks.filter(b=>b.h>5)){
  const [[x,z],[X,Z]]=b.pts
  const L=Math.hypot(X-x,Z-z)
  if(L>5&&ledges<22&&Math.hypot(x,z)<160){
   for(let side of [-1,1]){
    const a=(X-x)/L,b=(Z-z)/L,u=(X+x)/2-side*b*.58,v=(Z+z)/2+side*a*.58
    if(ground(u,v)>.4||ground(u+side*b,v-side*a)<3)continue
    const o=group();o.position.set(u,3.1+riseAt(u,v),v);o.rotation.y=-Math.atan2(b,a)
    box(0xd4c6ab,0,0,0,3.6,.18,1.28,o)
    box(0x342f29,0,.96,.6*side,3.6,.06,.06,o)
    for(let i=-3;i<=3;i++)box(0x342f29,i*.58,.48,.6*side,.045,.96,.045,o)
    pipes.push({x:u-a*1.7,z:v-b*1.7,X:u+a*1.7,Z:v+b*1.7,y:3.2});ledges++;break
   }
  }
  if(L>4)pipes.push({x,z,X,Z,y:b.h,roof:true})
 }
 for(let j=0;j<20;j++){const o=ball(0xfffcde,0,0,0,.09,.1,.09,S);o.visible=false;pools.push(o)}
 for(let j=0;j<15;j++){
  let o=cyl(0xa4c6d0,0,0,0,1.9+j%3,.013,.7+j%4*.28,S)
  o.material.transparent=true;o.material.opacity=.48;o.material.roughness=.045;o.material.metalness=.71;o.visible=false;water.push(o)
 }
 // Junctions identified by multiple street segments meeting at a surveyed node.
 const nodes=new Map()
 for(const [x,z,a,b,l] of segments)for(const [u,v] of [[x,z],[x+a,z+b]]){
  const key=Math.round(u)+','+Math.round(v)
  const n=nodes.get(key)||{x:u,z:v,count:0};n.count++;nodes.set(key,n)
 }
 for(const n of [...nodes.values()].filter(n=>n.count>=3).sort((a,b)=>Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z))){
  if(signals.length>=16||signals.some(q=>Math.hypot(q.x-n.x,q.z-n.z)<45))continue
  const o=group();o.position.set(n.x+3.9,riseAt(n.x,n.z),n.z+3.9)
  cyl(0x464b48,0,2,0,.13,4,.13,o);box(0x1b262b,0,4,0,.5,1.3,.5,o)
  n.lights=[.39,0,-.39].map(y=>ball(0x202020,0,4+y,0,.58,.288,.58,o))
  n.o=o;signals.push(n)
 }
 function reset(){
  attack=perch=null;hint='';call=4;peck=0;style()
  $('throw3').hidden=true
  for(let v of crumbs){v.cool=0;v.o.visible=false}
  for(let o of street)o.visible=false
  for(let a of crowd.all){a.returning=false;a.film=a.cover=a.sweep=0;a.boss=a.vendor=a.domino=false;a.comment=a.riding=0}
  for(let a of [...vendors,...market])a.vendor=true
  players.forEach((a,i)=>{a.domino=true;a.wait=1e6;a.u=-17+cos(i*pi/2)*1.06;a.v=17+sin(i*pi/2)*1.06})
  lady.long=true
  for(let m of motos.fleet){m.passenger=null;m.stop=0;m.nextPickup=8+m.id%17}
  for(let o of pools)o.visible=false
 }
 function throwAt(q,delay,legend=false){
  if(attack||walking)return
  attack={x:q.x,z:q.z,y:q.y,time:t+delay,delay,legend}
  if(legend){lady.throwAt=t+delay*.55;if(!voices.speaking)voices.say(85,lady,'La patrona')}
 }
 function react(a){
  if(a.product)return
  let witness=crowd.near.find(b=>b!==a&&!b.vendor&&!b.fiesta&&!b.partner&&!b.domino&&Math.hypot(a.u-b.u,a.v-b.v)<7)
  if(witness){witness.film=t+4;witness.comment=t+2.3;witness.turn=Math.atan2(p.x-witness.u,p.z-witness.v)}
  if(a.long&&!a.domino&&a.id%2===0)a.sweep=t+7
  else if(!a.domino){
   let nearest=Infinity
   for(const b of blocks){
    if(Math.abs(b.x-a.u)>28||Math.abs(b.z-a.v)>28)continue
    for(const [x,z] of b.pts){
     const d=Math.hypot(x-a.u,z-a.v)
     if(d<nearest&&d>.7){a.shelter=[x,z];nearest=d}
    }
   }
   if(nearest<18){a.cover=t+8;a.comment=t+3}
  }
 }
 function splash(q,k){
  for(let i=0;i<10;i++){
   const o=pools.find(m=>!m.visible)||pools[i]
   o.visible=true;o.userData={x:q.x,y:Math.max(q.y,ground(q.x,q.z)+.22),z:q.z,at:t,a:i*2.4,k}
  }
 }
 function sit(){
  if(walking||world.fall)return
  if(perch){perch=null;climb=4;return}
  let best=4.6
  for(const r of pipes){
   if(Math.abs(r.x-p.x)>60||Math.abs(r.z-p.z)>60)continue
   let a=r.X-r.x,b=r.Z-r.z,u=Math.max(0,Math.min(1,((p.x-r.x)*a+(p.z-r.z)*b)/(a*a+b*b||1)))
   let x=r.x+a*u,z=r.z+b*u,y=r.y??(8.23-2.7*u*(1-u))
   y=Math.max(y,ground(x,z))+.59
   let d=Math.hypot(p.x-x,p.z-z,p.y-y)
   if(d<best){perch={x,z,y,tree:r.tree};best=d}
  }
  if(perch){p.copy(perch);speed=climb=0;landing=t;note((perch.tree||'Posada')+' · Avanza para salir')}
  else note('Acércate a un cable, árbol o tejado')
 }
 function update(dt,mode){
  hint=''
  if(perch&&(walking||world.fall||jy||keys.w||keys.s||keys.arrowup||keys.arrowdown||keys.e||keys.q||play.plus.pad.y||play.plus.pad.up))perch=null
  if(perch){p.copy(perch);speed=climb=0}
  if(mode==='boss'){
   lady.boss=true;lady.wait=1e5
   lady.u=8+5*sin(t*.62);lady.v=9;lady.moving=true;lady.phase=t*5
   const v=new T.Vector3(lady.u,2.6,lady.v).project(C)
   $('boss3').hidden=v.z>1||v.z< -1
   $('boss3').style.left=(v.x+1)*50+'%';$('boss3').style.top=(1-v.y)*50+'%'
  }else $('boss3').hidden=true
  if(attack){
   const left=attack.time-t,u=1-left/attack.delay,e=$('throw3')
   e.hidden=false;e.style.transform='translate(-50%,-50%) rotate('+u*990+'deg)';e.style.top=(92-u*42)+'%';e.style.left=(15+u*35)+'%'
   hint='¡Esquiva la chancleta!'
   if(left<=0){
    if(Math.hypot(p.x-attack.x,p.z-attack.z,p.y-attack.y)<3.4)world.strike('Chancletazo',attack.legend?28:19)
    e.hidden=true;attack=null
   }
  }
  for(let a of crowd.near)if(a.comment&&a.comment<t&&!voices.speaking){a.comment=0;if(a.film>t)voices.say(82,a,'Vecina');else if(a.cover>t)voices.say(84,a,'Vecina')}
  vendors.forEach((a,i)=>{street[i].visible=true;street[i].position.set(a.u+.89,riseAt(a.u,a.v),a.v)})
  if(t>call&&!voices.speaking&&!world.fall&&!play.plus.parade.preview){
   const seller=market.filter(a=>t-a.lastCall>28&&t-a.lastCry>7&&!a.partner&&Math.hypot(a.u-p.x,a.v-p.z,p.y-1)<18)
    .sort((a,b)=>Math.hypot(a.u-p.x,a.v-p.z)-Math.hypot(b.u-p.x,b.v-p.z))[0]
   if(seller){
    voices.say(114+seller.stock,seller,seller.product)
    seller.lastCall=t;seller.wait=2.7;call=t+10
   }
   const a=!seller&&[...vendors,...players].find(a=>Math.hypot(a.u-p.x,a.v-p.z,p.y-1)<12)
   if(a){voices.say(a.domino?77:a===vendors[0]?76:79,a,a.domino?'Dominó':'En la plaza');call=t+17}
  }
  for(let a of crumbs){
   let d=Math.hypot(p.x-a.x,p.z-a.z)
   a.o.visible=d<55&&a.cool<t
   if(a.o.visible&&d<1.14&&p.y<1.18&&peck<t){peck=t+.9;a.cool=t+32;world.eat();play.plus.peck(food[a.k]);a.o.visible=false}
  }
  for(let m of pools)if(m.visible){
   const {x,y,z,at,a,k}=m.userData,h=t-at
   m.position.set(x+cos(a)*h*3*k,y+h*2-8*h*h+riseAt(x,z),z+sin(a)*h*3*k)
   if(h>.66||m.position.y<riseAt(x,z)+.09)m.visible=false
  }
  for(let [i,{o,w}] of flock.entries()){
   const peer=net.peers[i-3],s=i%2?1:-1
   o.visible=i<3?i<save.crew:!!peer
   if(!o.visible)continue
   let x=peer?peer.X:p.x-sin(yaw)*(i+2)+cos(yaw)*s*2.1,z=peer?peer.Z:p.z+cos(yaw)*(i+2)+sin(yaw)*s*2.1
   o.position.set(x,riseAt(x,z)+(peer?peer.Y:Math.max(ground(x,z)+.65,p.y+.44+.32*sin(3*t+i))),z);o.rotation.y=peer?-peer.yaw:-yaw
   w.forEach((arm,j)=>arm.rotation.z=(j?1:-1)*.67*sin(t*13+i))
  }
  for(let o of stores)o.visible=world.night>.44
  for(let [j,m] of water.entries()){
   let a=segments[(j*7+33)%segments.length]
   if(world.rain>.15){
    const q=crowd.near[j*3]
    if(q)a=[q.x,q.z]
    m.position.set(a[0],.21+riseAt(...a),a[1]);m.material.opacity=world.rain*.52
   }
   m.visible=world.rain>.15
  }
  for(let [i,n] of signals.entries()){
   n.o.visible=Math.hypot(n.x-p.x,n.z-p.z)<110
   const phase=(t+i)%14
   n.phase=phase<6?2:phase<7?1:0
   if(n.o.visible)n.lights.forEach((l,j)=>l.material.color.set(j===n.phase?[0xff3423,0xffcc22,0x18e885][j]:0x302f2c))
  }
  for(const m of motos.fleet){
   if(m.passenger&&t>=m.until){if(m.passenger.riding===m.until){m.passenger.riding=0;m.passenger.u=m.x;m.passenger.v=m.z;m.passenger.returning=true}m.passenger=null;m.nextPickup=t+16}
   if(!motos.near.includes(m))continue
   if(t>=m.nextPickup&&!m.passenger&&!m.hold){
    const a=crowd.near.find(a=>!a.fiesta&&!a.domino&&!a.vendor&&!a.boss&&!a.riding&&!a.partner&&Math.hypot(a.u-m.x,a.v-m.z)<4.5)
    if(a){a.riding=t+9;m.passenger=a;m.until=t+9;m.stop=1.4
     if(!voices.speaking&&Math.hypot(m.x-p.x,m.z-p.z,p.y)<11)voices.say(80,m,'Mototaxi')}
    m.nextPickup=t+6
   }
   for(let n of signals)if(n.o.visible&&n.phase!==(Math.abs(m.a)>.7?2:0)){
    const u=n.x-m.x,v=n.z-m.z,d=u*m.a+v*m.b
    if(d>3&&d<5&&Math.abs(u*m.b-v*m.a)<2.1)m.stop=Math.max(.18,m.stop)
   }
  }
 }
 function paint(g,project,h){
  if(play.menu)return
  function dot(x,z,y,r,color,text){
   let [u,v,d]=project(x,z,y);if(d<1||d>65)return
   g.fillStyle=color;g.beginPath();g.arc(u,v,h*r/d,0,2*pi);g.fill()
   if(text){g.fillStyle='white';g.font='bold 13px system-ui';g.fillText(text,u+5,v-4)}
  }
  for(let o of water)if(o.visible){
   const [x,y,d]=project(o.position.x,o.position.z,.02)
   if(d>1&&d<45){g.fillStyle='rgba(147,183,205,.45)';g.beginPath();g.ellipse(x,y,1.2*h/d,.19*h/d,0,0,7);g.fill()}
  }
  for(let o of [...street,table,...stores,nest])if(o.visible&&(o!==nest||save.nest)){
   const v=o.position,[x,y,d]=project(v.x,v.z,v.y-riseAt(v.x,v.z))
   if(d<1||d>50)continue
   g.save();g.translate(x,y);g.scale(h/d,h/d)
   if(stores.includes(o)){g.fillStyle='#56616b';g.fillRect(-2.6,-1.5,5.2,3);g.fillStyle='#778591';for(let j=-7;j<=7;j++)g.fillRect(-2.6,j*.2,5.2,.03)}
   else if(o===table){g.fillStyle='#305a42';g.fillRect(-.68,-1,.136e1,.2);g.fillRect(-.1,-1,.2,1)}
   else if(o===nest){g.strokeStyle='#92612d';g.lineWidth=.1;g.beginPath();g.ellipse(0,0,.51,.14,0,0,7);g.stroke()}
   else{g.fillStyle='#d9a333';g.fillRect(-.61,-1.15,1.22,.9);g.fillStyle='#41342e';g.fillRect(-.55,-2.2,.05,1.2);for(let i=-2;i<=2;i++){g.fillStyle=i%2?'#ef4038':'#ffe8b2';g.fillRect(i*.32-.16,-2.22,.32,.25)}}
   g.restore()
  }
  for(let a of crumbs)if(a.o.visible)dot(a.x,a.z,.21,.125,'#e7a329')
  for(let m of pools)if(m.visible)dot(m.position.x,m.position.z,m.position.y-riseAt(m.position.x,m.position.z),.065,'white')
  for(let a of signals)if(a.o.visible)dot(a.x+3.9,a.z+3.9,4,.22,['red','orange','lime'][a.phase])
  for(let [i,b] of flock.entries())if(b.o.visible){
   let v=b.o.position,[x,y,d]=project(v.x,v.z,v.y-riseAt(v.x,v.z))
   if(d<1||d>110)continue
   g.save();g.translate(x,y);g.scale(h/d,h/d);g.fillStyle=i<3?'#708198':'#54bfc6'
   g.beginPath();g.ellipse(0,0,.24,.32,0,0,7);g.fill()
   for(let s of [-1,1]){g.beginPath();g.moveTo(0,0);g.lineTo(1.32*s,-.6*sin(t*13+i));g.lineTo(.21*s,.21);g.fill()}
   g.restore()
  }
 }
 return {signals,throwAt,update,paint,reset,sit,react,style,splash,lady,get perched(){return !!perch},get hint(){return hint}}
}
