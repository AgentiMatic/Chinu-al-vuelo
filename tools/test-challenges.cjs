const assert=require('node:assert'),fs=require('fs')
const {newRun,scoreDrop,medal,expired,reward,goals}=new Function(fs.readFileSync('dist/challenges.js','utf8')+';return {newRun,scoreDrop,medal,expired,reward,goals}')()
let s={stars:Array(10).fill(0),records:Array(10).fill(0),coins:0}
for(let n=1;n<=10;n++){
 let r=newRun(n),taxi=Array.from({length:5},()=>({}))
 function hit(id,cap=false,h=10){r.shots++;r.elapsed++;scoreDrop(r,{id,woven:cap},null,false,h)}
 function miss(){r.shots++;scoreDrop(r,null,null,false,12)}
 if(n===7){hit(0);miss();assert.equal(r.streak,0)}
 if(n===6){hit(0,false,30);assert(!r.done)}
 if(n===3||n===4){for(let i=0;i<15;i++)hit(0,true);assert(!r.done)}
 if(n===2||n===9){r.elapsed=n===2?60:120;assert(expired(r));r.elapsed=0}
 if(n===10){r.elapsed=400;assert(!expired(r))}
 if(n===5||n===10){
  for(let i of [0,0,1,2,3,4]){assert(!r.done);r.shots++;r.elapsed++;scoreDrop(r,null,taxi[i],false,9)}
 }
 if(n===8||n===10){r.shots++;r.elapsed++;scoreDrop(r,null,null,true,10)}
 for(let i=0;i<25&&!r.done;i++)hit(i,true,32)
 assert(r.done,'nivel '+n+' '+goals(r))
 let [stars,gain]=reward(s,r)
 assert(gain>=20);assert(stars>=1&&stars<=3);assert.equal(reward(s,r)[1],5)
}
assert(s.stars.every(Boolean))
let r=newRun(10)
for(let i=0;i<25;i++){r.elapsed=i*10;scoreDrop(r,{id:i},null,false,10)}
assert.equal(r.rush,13);assert.equal(r.fast,7)
assert.equal(medal({shots:10,good:5}),1);assert.equal(medal({shots:10,good:6}),2);assert.equal(medal({shots:10,good:10}),3)
console.log('10 challenges OK')
