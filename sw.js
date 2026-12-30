const prefix='chinu-v3-',name=prefix+'f62b70a'
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll(['./','app.webmanifest','animal0.mp3','animal1.mp3','rotulo.svg','vuelo.svg','icon192.png','icon512.png','play.css?v=c382f651e093',"three.js?v=0c2f4ba35100","kit.js?v=a8949c5559cc","relief.js?v=d4d3edccfe53","geo.js?v=32939e141b9f","sectors.js?v=463dbc85f8c8","scans.js?v=54b53b04c515","effects.js?v=a7111396cac8","map.js?v=73de12595eaa","updated.js?v=dbc983f4dfcd","homes.js?v=6185c1d61abe","inferred.js?v=581c077f338f","ave.js?v=1abf1b214268","materials.js?v=59d1560387ca","weather.js?v=eb1b75d9fc95","town.js?v=890535720c5d","software.js?v=4faf044e12dc","ground-cover.js?v=635adc3842ae","streets.js?v=32745d252508","lines.js?v=988f524e238c","voices.js?v=de5f51627ee1","people.js?v=f3bebfb7536c","parish.js?v=58401f72410e","challenges.js?v=d5919ab82e3d","barrio.js?v=b47abf9089a8","desfile.js?v=b7ef5ac4e359","vuelo3.js?v=27c78725c673","campaign.js?v=393e793b63a8","impacts.js?v=f4bb7781e40e","mototaxis.js?v=ad16c38748e4","shops.js?v=237696433958","fauna.js?v=73c568989935","sabana.js?v=70f636791397","monument.js?v=72057a601b9c","game.js?v=5ef8a0def0c4"])).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(v=>v.startsWith(prefix)&&v!==name).map(v=>caches.delete(v)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 const q=e.request,u=new URL(q.url)
 if(q.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/api/')||q.headers.has('range'))return
 e.respondWith(fetch(q).then(r=>{
  if(r.ok&&r.status===200){let copy=r.clone();caches.open(name).then(c=>c.put(q,copy)).catch(()=>{})}
  return r
 }).catch(async()=>await caches.match(q)||(q.mode==='navigate'?await caches.match('./'):null)||Response.error()))
})
