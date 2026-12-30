import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import worker from '../worker/index.mjs'
const db=new DatabaseSync(':memory:')
db.exec(readFileSync('drizzle/0000_vuelos.sql','utf8'))
const DB={prepare(sql){const stmt=db.prepare(sql);return {args:[],bind(...a){this.args=a;return this},run(){stmt.run(...this.args)},all(){return {results:stmt.all(...this.args)}}}}}
const origin='https://test.local',url=origin+'/api/vuelo'
const send=async data=>worker.fetch(new Request(url,{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify(data)}),{DB})
const read=async search=>(await worker.fetch(new Request(url+search),{DB})).json()
const a={alias:'Luna',town:'Chinú',token:crypto.randomUUID(),x:3,z:8,y:11,yaw:.3,score:103,height:11,room:'SALA'}
const b={...a,alias:'Sol',town:'Montería',token:crypto.randomUUID(),score:204}
assert.deepEqual(await(await send(a)).json(),[])
let users=await(await send(b)).json()
assert.equal(users[0].alias,'Luna');assert(!users[0].token)
assert.equal((await read(''))[0].alias,'Sol')
assert.equal((await read('?town=Chin%C3%BA')).length,1)
assert.deepEqual(await(await send({...b,room:'OTRA'})).json(),[])
assert.equal((await send({...b,alias:'<script>'})).status,400)
console.log('Rooms, ranking, validation OK')
const pages='https://agentimatic.github.io'
const request=(method,origin)=>worker.fetch(new Request(url,{method,headers:{origin,'Content-Type':'application/json'},body:method==='POST'?JSON.stringify(a):undefined}),{DB})
for(const method of ['OPTIONS','GET','POST']){
 const response=await request(method,pages)
 assert.equal(response.status,method==='OPTIONS'?204:200)
 assert.equal(response.headers.get('Access-Control-Allow-Origin'),pages)
 assert.equal((await request(method,'https://another.example')).status,403)
}
console.log('Pages CORS and origin validation OK')
