const send=(data,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"no-store"}})
export default {async fetch(req,env){
 const url=new URL(req.url)
 if(!url.pathname.endsWith('/api/vuelo'))return env.ASSETS?.fetch(req)??new Response('No disponible',{status:404})
 const origin=req.headers.get('Origin')
 const pages='https://agentimatic.github.io'
 if(origin&&origin!==url.origin&&origin!==pages)return send({},403)
 const cors={'Access-Control-Allow-Origin':pages,'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'3600','Vary':'Origin'}
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors})
 const response=await flight(req,env,url,origin)
 if(origin===pages)for(const [key,value] of Object.entries(cors))response.headers.set(key,value)
 return response
}}
async function flight(req,env,url,origin){
 try{
  const db=env.DB,now=Date.now()
  if(req.method==='GET'){
   const town=url.searchParams.get('town')
   let q='SELECT alias,town,best,height FROM pilots WHERE best>0'+(town?' AND town=? COLLATE NOCASE':'')+' ORDER BY best DESC,height DESC LIMIT 25'
   let st=db.prepare(q)
   return send((await (town?st.bind(town):st).all()).results)
  }
  if(req.method!=='POST'||!origin||!req.headers.get('content-type')?.startsWith('application/json'))return send({},403)
  const raw=await req.text()
  if(raw.length>850)return send({},413)
  const {token,alias,town,room,x,z,y,yaw,score,height}=JSON.parse(raw)
  if(!/^[a-f0-9-]{36}$/.test(token)||![alias,town].every(v=>typeof v==='string'&&/^[\p{L}\d _-]{1,24}$/u.test(v))||!/^([A-Z0-9]{4,12})?$/.test(room)||![x,z,y,yaw,score,height].every(Number.isFinite)||Math.max(Math.abs(x),Math.abs(z))>1001||y<0||y>115||score<0||score>999999||height<0||height>110)return send({},400)
  const id=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))),n=>n.toString(16).padStart(2,'0')).join('')
  await db.prepare('INSERT INTO pilots VALUES(?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET alias=excluded.alias,town=excluded.town,best=max(best,excluded.best),height=max(height,excluded.height),room=excluded.room,x=excluded.x,z=excluded.z,y=excluded.y,yaw=excluded.yaw,score=excluded.score,seen=excluded.seen WHERE seen<? OR room!=excluded.room').bind(id,alias,town,Math.floor(score),Math.floor(height),room,x,z,y,yaw,Math.floor(score),now,now-200).run()
  if(!room)return send([])
  return send((await db.prepare('SELECT substr(id,1,12) AS uid,alias,x,z,y,yaw,score FROM pilots WHERE room=? AND id!=? AND seen>? ORDER BY seen DESC LIMIT 7').bind(room,id,now-4000).all()).results)
 }catch{return send({error:'Servicio de vuelos no disponible'},503)}
}
