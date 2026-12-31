const challenges=[
 ['Mi primera cagada','Aciértale a un peatón.',1],
 ['Puntería costeña','Acierta 5 veces a peatones en 60 s.',5,60],
 ['El terror del parque','Aciértales a 10 personas distintas.',10],
 ['Sombrero premiado','Aciértales a 3 sombreros vueltiaos distintos.',3],
 ['Mototaxi express','Aciértales a 5 mototaxis distintos.',5],
 ['Bombardeo aéreo','Aciértale a alguien desde más de 30 m.',1],
 ['Sin desperdiciar','Encadena 5 aciertos a peatones sin fallar.',5],
 ['Se fue la abarca','Derriba la abarca del parque.',1],
 ['La plaga de Chinú','Acierta 25 veces a peatones en 120 s.',25,120],
 ['La paloma más hijueputa','Cumple los 9 retos en una sola partida.',9]
]
// Stable order: saved games store the index. Reload in seconds, gravity in m/s².
const breeds=[
 {name:'Criolla',skill:'Clásica · Equilibrada',cost:0,col:'#9aafc5',reload:.28,gravity:39,flight:1,lift:1},
 {name:'Canela',skill:'Ascenso y descenso +35 %',cost:35,col:'#cb8856',reload:.34,gravity:37,flight:1,lift:1.35,tone:[1.65,.73,.32]},
 {name:'Mensajera',skill:'Velocidad de vuelo +25 %',cost:65,col:'#496d89',reload:.32,gravity:36,flight:1.25,lift:1,tone:[.36,.66,.96]},
 {name:'Perla',skill:'Cadencia alta · Vuelo normal',cost:95,col:'#f7f2e4',reload:.20,gravity:35,flight:1,lift:1,tone:[1.06,1.06,1.02]},
 {name:'Ráfaga',skill:'Máxima cadencia · Vuelo −20 %',cost:45,col:'#498c78',reload:.16,gravity:32,flight:.8,lift:1,tone:[.34,1.22,.91]},
 {name:'Trueno',skill:'Caída más rápida · Recarga lenta',cost:55,col:'#976d99',reload:.62,gravity:68,flight:1,lift:1,tone:[1.02,.51,1.25]}
]
function dropTime(height,gravity){
 return Math.sqrt(2*Math.max(0,height)/gravity)
}
function newRun(level){
 return {level,elapsed:0,shots:0,good:0,people:0,distinct:new Set(),hats:new Set(),taxis:new Set(),streak:0,best:0,high:false,shoe:false,times:[],fast:0,rush:0,done:false}
}
function goals(r){
 const g=[r.people,r.fast,r.distinct.size,r.hats.size,r.taxis.size,+r.high,r.streak,+r.shoe,r.rush]
 g.push(g.filter((n,i)=>(i===6?r.best:n)>=challenges[i][2]).length)
 return g
}
function scoreDrop(r,person,taxi,shoe,altitude){
 if(r.done)return
 if(person){
  r.people++;r.distinct.add(person.id);if(person.woven)r.hats.add(person.id)
  if(altitude>30)r.high=true
  r.best=Math.max(r.best,++r.streak)
  r.times.push(r.elapsed);r.times=r.times.filter(n=>n>=r.elapsed-120)
  r.fast=Math.max(r.fast,r.times.filter(n=>n>=r.elapsed-60).length)
  r.rush=Math.max(r.rush,r.times.length)
 }else r.streak=0
 if(taxi)r.taxis.add(taxi)
 if(shoe)r.shoe=true
 const valid=r.level===5?taxi:r.level===8?shoe:r.level===4?person?.woven:r.level===6?person&&altitude>30:r.level===10?person||taxi||shoe:person
 if(valid)r.good++
 if(r.level&&goals(r)[r.level-1]>=challenges[r.level-1][2])r.done=true
}
function medal(r){return r.good===r.shots?3:r.good>=r.shots*.6?2:1}
function expired(r){let limit=challenges[r.level-1]?.[3];return !r.done&&!!limit&&r.elapsed>=limit}
function reward(save,r){
 let i=r.level-1,stars=medal(r),before=save.stars[i],gain=5+(before?0:10)+5*Math.max(0,stars-before)
 save.stars[i]=Math.max(stars,before);save.coins+=gain
 save.records[i]=Math.min(save.records[i]||Infinity,Math.max(.01,r.elapsed))
 return [stars,gain]
}
