import {readFileSync,writeFileSync,unlinkSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
const root='dist/client/', read=f=>readFileSync(root+f,'utf8'),write=(f,s)=>writeFileSync(root+f,s)
const page=read('index.html'),tags=/<script src="([^"]+\.js)"><\/script>/g
const files=[...page.matchAll(tags)].map(m=>m[1])
if(!files.includes('vuelo3.js')||files.at(-1)!=='game.js')throw Error('Missing script')
const code=files.map(read).join('\n;\n'),css=read('play.css')
new Function(code)
const version=createHash('sha256').update(code+css+page).digest('hex').slice(0,12)
const filename='chinu-'+version+'.js',style='play-'+version+'.css'
for(const f of readdirSync(root))if(/^(chinu-[a-f0-9]+\.js|play-[a-f0-9]+\.css)$/.test(f))unlinkSync(root+f)
write(filename,code)
write(style,css)
write('index.html',page.replace(tags,(_,f)=>f===files[0]?'<script src="'+filename+'"></script>':'').replace('play.css',style))
write('sw.js',read('sw.js').replace(/prefix\+'[0-9]+'/, 'prefix+'+JSON.stringify(version)).replace(/'play.css',.*?"game.js"/,JSON.stringify(style)+','+JSON.stringify(filename)))
