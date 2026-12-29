// Distances in metres. Damage is based on speed before the obstacle stops the bird.
function flightHealth(){
 let life,delay,dive,rest,hits,healing
 function reset(){life=100;delay=dive=rest=hits=0;healing=false}
 reset()
 function advance(dt,descent){
  delay=Math.max(0,delay-dt)
  dive=descent>0?dive+descent:0
 }
 function impact(speed,landing=false){
  const force=landing?(dive>=6?Math.min(28,9+dive*.85):0):Math.abs(speed)
  if(landing)dive=0
  if(delay>0||force<6||!life)return 0
  const loss=Math.min(Math.ceil(life),Math.round(Math.min(58,5+(force-6)*1.25)))
  life=Math.max(0,life-loss)
  delay=.4+loss*.025
  hits++;rest=0;healing=false
  return loss
 }
 function recover(dt,stationary){
  rest=stationary&&!delay?rest+dt:0
  healing=life>0&&life<100&&rest>=2
  if(healing)life=Math.min(100,life+dt*10)
 }
 return {heal(n){if(life>0)life=Math.min(100,life+n)},reset,advance,impact,recover,get hp(){return Math.ceil(life)},get delay(){return delay},get hits(){return hits},get healing(){return healing}}
}
