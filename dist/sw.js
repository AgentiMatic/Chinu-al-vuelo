const prefix='chinu-v3-',name=prefix+'10'
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll(['./','app.webmanifest','animal0.mp3','animal1.mp3','rotulo.svg','vuelo.svg','icon192.png','icon512.png','play.css',"three.js","kit.js","relief.js","geo.js","sectors.js","scans.js","effects.js","map.js","updated.js","homes.js","inferred.js","ave.js","materials.js","weather.js","town.js","software.js","ground-cover.js","streets.js","lines.js","voices.js","people.js","parish.js","challenges.js","barrio.js","desfile.js","vuelo3.js","campaign.js","impacts.js","mototaxis.js","shops.js","fauna.js","sabana.js","monument.js","game.js"])).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(v=>v.startsWith(prefix)&&v!==name).map(v=>caches.delete(v)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 const q=e.request,u=new URL(q.url)
 if(q.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/api/')||q.headers.has('range'))return
 e.respondWith(fetch(q).then(r=>{
  if(r.ok&&r.status===200){let copy=r.clone();caches.open(name).then(c=>c.put(q,copy)).catch(()=>{})}
  return r
 }).catch(async()=>await caches.match(q)||(q.mode==='navigate'?await caches.match('./'):null)||Response.error()))
})
