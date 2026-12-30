const fs=require('fs'),assert=require('node:assert/strict')
const read=n=>fs.readFileSync('dist/'+n+'.js','utf8')
const ui={hidden:true,setAttribute(){},blur(){}}
const code=read('lines')+read('voices')+read('people')
 .replace(/ \/\/ People waiting[\s\S]*? function locate/, ' spawn(0,0,10,0,0,1e6);spawn(2,0,12,0,0,1e6);function locate')
 .replace(/ const axis=[^\n]+/,'')
const run=new Function('window','document','$','R','T','performance',`
let t=0,walking=false,p={x:0,y:10,z:0},speed=0,yaw=0,timer,wall=0
const ground=(x,z)=>x>.8&&x<1.2?wall:0
${code}
const c=pedestrians()
return {c,voices,step(dt){t+=dt;c.update(dt);voices.update()},wall(x){wall=x}}`)
const {c,voices,step,wall}=run({},{addEventListener(){}},()=>ui,{}, {},performance)
const [a,b]=c.all
a.older=true;a.long=b.long=false;b.older=false
c.clear()
c.nearMiss({x:-2,z:0});assert(!voices.speaking)
c.nearMiss({x:-1,z:0});assert.equal(voices.actor,a);assert.equal(c.hits,0);assert(!a.smear)
step(4);assert(!voices.speaking)
c.clear()
assert.equal(c.impact({x:0,y:1.5,z:0},2.5),a)
assert.equal(c.hits,1);assert.equal(voices.actor,a)
step(4);assert.equal(voices.actor,b);assert.match(ui.textContent,/plata|platica/i)
c.nearMiss({x:-1,z:0});assert.equal(voices.actor,b)
const salt='¡Sí, cómpralos en sal y te lo mamas!'
const money=/eso es plata/i.test(ui.textContent)
step(4);assert.equal(voices.actor,a)
if(money)assert.equal(ui.textContent,salt)
else assert.match(ui.textContent,/recógela|finca|todita/)
step(4);assert(!voices.speaking&&!a.partner&&!b.partner)
wall(4);c.clear();c.impact({x:0,y:1.5,z:0},2.5);step(4);assert(!voices.speaking)
wall(0);c.clear();c.impact({x:0,y:1.5,z:0},2.5);step(4);c.clear()
assert(!a.partner&&!b.partner&&!voices.speaking)
console.log('Near miss, turn-taking, obstacles and interruption OK')

for(let track=0;track<4;track++){
 a.long=Boolean(track&1);a.older=track<2
 b.long=!a.long;b.older=!a.older
 let heard=false,other=false
 for(let n=0;n<8;n++){
  c.clear()
  c.impact({x:0,y:1.5,z:0},2.5)
  step(6);assert.equal(voices.actor,b)
  const trigger=/eso es plata/i.test(ui.textContent)
  step(6);assert.equal(voices.actor,a)
  assert.equal(ui.textContent===salt,trigger)
  if(trigger)heard=true
  else other=true
  step(6);assert(!voices.speaking)
 }
 assert(heard&&other)
}
console.log('All four pedestrian groups answer the exact money cue and retain other responses')
