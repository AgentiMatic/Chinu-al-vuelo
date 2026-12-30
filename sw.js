const prefix='chinu-v3-',name=prefix+'4fa5bf04'
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll(['./','app.webmanifest','vuelo.svg','icon192.png','icon512.png','play.css?v=950d24e0879b',"three.js?v=0c2f4ba35100","kit.js?v=a8949c5559cc","relief.js?v=d4d3edccfe53","geo.js?v=32939e141b9f","sectors.js?v=463dbc85f8c8","scans.js?v=54b53b04c515","effects.js?v=230de14a7077","map.js?v=73de12595eaa","updated.js?v=f5a610f0bb75","homes.js?v=6185c1d61abe","ave.js?v=1abf1b214268","materials.js?v=59d1560387ca","weather.js?v=83b9ca9bd693","town.js?v=4ebac64307d4","software.js?v=97c825eb86bd","ground-cover.js?v=985c50425e4f","streets.js?v=e167b253732a","lines.js?v=cb930696c4cb","voices.js?v=6cacfe8c1cce","people.js?v=853bebd18f3b","parish.js?v=58401f72410e","challenges.js?v=d5919ab82e3d","barrio.js?v=a41e40e282b7","vuelo3.js?v=5284fcb21f63","campaign.js?v=dce3a61a338c","impacts.js?v=f4bb7781e40e","mototaxis.js?v=933b03c0e170","shops.js?v=237696433958","fauna.js?v=9ca3cafb8244","sabana.js?v=4deba2d50426","monument.js?v=72057a601b9c","game.js?v=dd0f225d4ebd"])).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(v=>v.startsWith(prefix)&&v!==name).map(v=>caches.delete(v)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 const q=e.request,u=new URL(q.url)
 if(q.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/api/')||q.headers.has('range'))return
 e.respondWith(fetch(q).then(r=>{
  if(r.ok&&r.status===200){let copy=r.clone();caches.open(name).then(c=>c.put(q,copy)).catch(()=>{})}
  return r
 }).catch(async()=>await caches.match(q)||(q.mode==='navigate'?await caches.match('./'):null)||Response.error()))
})
