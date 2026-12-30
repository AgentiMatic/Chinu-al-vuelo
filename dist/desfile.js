// Gran desfile folclórico. All routes stay on mapped streets within the centre.
function desfile(save,ambience){
 const people=[],routes=[],interval=()=>90+Math.random()*30
 const colors=[['#f7e4bb','#e43821','#ffbc17','#f37818'],['#fff6db','#d11245','#ffcb21','#087763'],['#e9f7e7','#1658a8','#ffd129','#df2c29']]
 const roles=['tambora','acordeón','flauta','trompeta','guache','tambora']
 let active=null,next=0,previous='',beat=0,clock=0,showcase=false,variant=0
 let enabled=false,buffer,loading,source,gain,pan,ducker=0
 const skirts=R.isWebGLRenderer?polleras():null
 function findRoutes(){
  if(routes.length)return
  for(const [x,z,X,Z,len,name] of segments){
   if(!name||len<54||Math.hypot(x+X*.5,z+Z*.5)>175)continue
   const a=X/len,b=Z/len,L=Math.min(82,len-4),u=x+a*(len-L)/2,v=z+b*(len-L)/2
   let clear=true
   for(let i=0;i<=L&&clear;i+=1.5)for(const j of [0,1.5,-1.5]){
    if(ground(u+a*i-b*j,v+b*i+a*j)>.45){clear=false;break}
   }
   if(clear)routes.push({x:u,z:v,a,b,L,name})
  }
 }
 function stop(){
  if(source){source.stop();source.disconnect();gain.disconnect();pan?.disconnect();source=null}
  ducker=0
  if(ambience[1])ambience[1].volume=.1
 }
 function sound(on){
  enabled=on&&save.music!==false
  if(!enabled){stop();return}
  const ctx=voices.context
  if(ctx&&!loading&&!buffer){
   loading=fetch('cumbia.mp3').then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()})
    .then(data=>ctx.decodeAudioData(data)).then(b=>buffer=b).catch(()=>loading=null)
  }
 }
 function mix(x,z,age){
  const ctx=voices.context
  if(!enabled||!ctx||!buffer||age>=buffer.duration)return
  if(!source){
   source=ctx.createBufferSource();source.buffer=buffer;gain=ctx.createGain();gain.gain.value=0
   source.connect(gain);pan=ctx.createStereoPanner?.()
   if(pan){gain.connect(pan);pan.connect(ctx.destination)}else gain.connect(ctx.destination)
   source.start(0,age)
  }
  const dx=showcase?0:x-p.x,dz=showcase?0:z-p.z,d=showcase?6:Math.hypot(dx,dz,p.y-1.6)
  const loud=Math.max(0,1-d/205)**2*Math.min(1,age*2,(48-age)*1.25)
  gain.gain.setTargetAtTime(loud*(voices.speaking?.22:.78),ctx.currentTime,.08)
  pan?.pan.setTargetAtTime(.8*(dx*cos(yaw)+dz*sin(yaw))/Math.max(5,d),ctx.currentTime,.09)
  const level=Math.round(loud*20)
  if(ducker!==level&&ambience[1]){ducker=level;ambience[1].volume=.1*(1-.047*level)}
 }
 function end(){
  stop();active=null;people.length=0;showcase=false
  if(skirts){skirts.hide();crowd.candles.clear()}
 }
 function reset(preview=false){end();clock=0;next=preview?0:interval();showcase=preview}
 function begin(){
  findRoutes()
  if(!routes.length){next=clock+2;return}
  const choices=routes.filter(q=>q.name!==previous)
  const options=choices.length?choices:routes
  const r={...options[Math.floor(Math.random()*options.length)]}
  if(Math.random()<.5){r.x+=r.a*r.L;r.z+=r.b*r.L;r.a*=-1;r.b*=-1}
  previous=r.name;active=r;r.start=clock;next=clock+interval()
  variant=(variant+1+Math.floor(Math.random()*2))%colors.length
  for(let j=0;j<18;j++){
   const row=Math.floor(j/2),side=j%2?1:-1,role=row>=6?roles[j-12]:side===1?'falda':'pareja'
   const skirt=role==='falda',uniform=colors[(variant+Math.floor(row/3))%3]
   people.push({id:50000+j,ped:true,fiesta:true,role,row,side,uniform,sign:1,phase:0,
    size:.92+(j*17%11)*.011,skin:['#ad6540','#884629','#c58352','#733e29','#94502c'][j%5],
    hair:'#251918',pants:skirt?uniform[0]:row>=6?'#282834':'#fff6da',shirt:skirt?uniform[0]:'#fff9e8',
    woven:!skirt,long:skirt,regional:!skirt,leather:'#593726',moving:true,
    reaction:-100,startled:-100,lastAside:-100,lastCry:-100,smear:0,throwAt:-100})
  }
  note('¡Llegó el desfile! · '+r.name)
 }
 function scatter(victim){
  for(const a of people){
   if(a===victim||Math.hypot(a.u-victim.u,a.v-victim.v)>2.85||t-a.reaction<5.6)continue
   a.flinch=t+.08+.045*Math.abs(a.row-victim.row)
  }
 }
 function dodge(a,r){
  const age=t-a.reaction,delay=t-(a.flinch??-100)
  const ramp=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
  const hit=age<5.6,duck=hit?ramp((age-.19)/.26)*ramp((1.22-age)/.41):ramp(delay/.23)*ramp((1.58-delay)/.48)
  a.duck=duck
  a.sprint=hit&&age>1.05&&age<4.8
  if(!hit&&!duck)return
  // Duck first, break ranks on the same side, then fall back into step.
  const escape=hit?ramp((age-.85)/1.18)*ramp((5.3-age)/2.25):0
  const lateral=a.side*(.65*escape+.2*duck)
  const along=escape*(a.row===0?-.65:1.05)
  const x=a.u+r.a*along+r.b*lateral,z=a.v+r.b*along-r.a*lateral
  if(ground(x,z)<.45){a.u=x;a.v=z}
  if(hit){
   const k=ramp((age-.8)/.4)*ramp((5.5-age)/.95)
   const facing=Math.atan2(r.a,r.b)+a.side*(age<2.5?.48:-.39)
   a.heading+=k*Math.atan2(sin(facing-a.heading),cos(facing-a.heading))
   a.dx=sin(a.heading);a.dz=cos(a.heading)
   a.phase+=k*age*8
   a.flare*=1-k;a.lift*=1-k
  }
  a.pulse*=1-Math.max(escape,duck)
 }
 function step(elapsed){
  clock=elapsed
  if(active&&clock-active.start>=48)end()
  if(!active&&clock>=next)begin()
  if(!active)return
  const r=active,age=clock-r.start
  beat=age*1.6
  const s=beat*pi,head=18+(r.L-19)*age/48
  r.u=r.x+r.a*(head-9);r.v=r.z+r.b*(head-9)
  r.distance=Math.hypot(r.u-p.x,r.v-p.z)
  const nearby=showcase||r.distance<155
  for(const a of people){
   const dancing=a.row<6,f=s-a.row*.31,step=f+a.side*.15
   const offset=head-a.row*2.19+.15*sin(step)+a.side*(dancing?.36*sin(f*.5):0)
   const side=a.side*(dancing?1.04+.24*cos(f*.5):.83)+.075*sin(step)
   a.prevX=a.u;a.prevZ=a.v
   a.u=r.x+r.a*offset+r.b*side;a.v=r.z+r.b*offset-r.a*side
   a.prevX??=a.u;a.prevZ??=a.v
   const turn=(beat-a.row*.32+16)%16
   const spin=Math.max(0,Math.min(1,(turn-11)/3))
   a.heading=Math.atan2(r.a,r.b)+(dancing?-a.side*(.77+.43*sin(f*.5))+.24*cos(f)+2*pi*spin*spin*(3-2*spin):.08*sin(step))
   a.dx=sin(a.heading);a.dz=cos(a.heading);a.phase=step
   a.lift=.5+.5*sin(f*.5);a.pulse=cos(2*f)
   a.flare=sin(pi*spin);dodge(a,r)
  }
  mix(people[14].u,people[14].v,age)
  if(skirts)skirts.update(people,nearby,clock)
  if(nearby)for(const m of motos.near)if(blocked(m))m.stop=.35
 }
 function blocked(m){
  if(!active||Math.abs(m.x-active.u)>20||Math.abs(m.z-active.v)>20)return false
  for(const a of people){
   const x=a.u-m.x,z=a.v-m.z,d=x*m.a+z*m.b
   if(d>0&&d<7&&Math.abs(x*m.b-z*m.a)<1.8)return true
  }
  return false
 }
 function map(g){
  if(!active)return
  const {u,v,a,b,distance}=active,k=Math.min(1,102/Math.max(1,distance)),x=p.x+(u-p.x)*k,z=p.z+(v-p.z)*k
  g.save();g.translate(x,z);g.rotate(yaw)
  g.fillStyle='#ba1949';g.strokeStyle='#fff5d3';g.lineWidth=2
  g.beginPath();g.arc(0,0,13,0,pi*2);g.fill();g.stroke()
  g.fillStyle='white';g.textAlign='center';g.font='bold 20px sans-serif';g.fillText('♫',0,7);g.restore()
 }
 function camera(){
  if(!active||!showcase)return
  if(jx||jy||walking||world.fall||crowd.aim||crowd.cut||Object.values(keys).some(Boolean)||play.plus.pad.y||play.plus.pad.x){showcase=false;return}
  const {a,b,u,v,start}=active,age=clock-start
  const along=14-18*(.5-.5*cos(age*pi/22)),side=1.45*sin(age*.41)
  C.position.set(u+a*along+b*side,2.78-.64*cos(age*.54),v+b*along-a*side)
  C.lookAt(u+a*(along-6),1.07,v+b*(along-6));C.updateMatrixWorld()
 }
 function label(){
  if(!active)return ''
  if(showcase)return '♫ Desfile · '+active.name+' · Muévete para volver'
  const q=active,ang=Math.atan2(q.u-p.x,p.z-q.v)-yaw
  return '♫ '+q.name+' '+['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(ang*4/pi)+8)%8]+' '+Math.round(q.distance)+' m'
 }
 return {scatter,reset,step,map,people,sound,blocked,camera,label,get active(){return active},get next(){return next},get routes(){return routes},get preview(){return showcase}}
}
// Fabric folds are anchored at the waist. One side rises with the dancer's hand.
function hem(a,k,h){
 const x=cos(k),z=sin(k),lift=Math.max(0,x)**3*(.61+.54*a.lift)
 const r=.175+h*(.51+.13*a.flare+.053*sin(12*k+a.phase)+.034*sin(7*k-a.phase))
 const y=.973-.843*h+lift*h*h+.03*h*sin(6*k+a.phase)
 return [x*r,y-.42*(a.duck||0)*Math.min(1,y/.9),z*r*.88]
}
function polleras(){
 const N=48,rows=[0,.12,.25,.37,.48,.54,.60,.66,.75,.82,.88,.94,1],stride=(N+1)*rows.length
 const geometry=new T.BufferGeometry(),indices=[],uv=[],colors=[],xyz=new T.BufferAttribute(new Float32Array(stride*6*3),3)
 const fabric=document.createElement('canvas');fabric.width=fabric.height=256
 const g=fabric.getContext('2d')
 g.fillStyle='#fff8e9';g.fillRect(0,0,256,256)
 for(let i=0;i<16;i++){
  const x=30+(i%4)*64+11*sin(i*17),y=30+Math.floor(i/4)*64+10*cos(i*4)
  g.fillStyle='#3c664b'
  for(let s of [-1,1]){g.beginPath();g.ellipse(x+12*s,y+13,5,13,-s*.77,0,pi*2);g.fill()}
  g.fillStyle=i%2?'#d82930':'#ef6647'
  for(let j=0;j<5;j++){g.beginPath();g.arc(x+7*cos(j*1.257),y+7*sin(j*1.257),6,0,7);g.fill()}
  g.fillStyle='#ffc324';g.beginPath();g.arc(x,y,4,0,7);g.fill()
 }
 for(let i=0;i<6;i++)for(let j=0;j<rows.length;j++)for(let k=0;k<=N;k++){
  const idx=i*stride+j*(N+1)+k
  uv.push(k/N*4,rows[j]*1.4)
  colors.push(1,1,1)
  if(j&&k)indices.push(idx-N-2,idx-N-1,idx,idx-N-2,idx,idx-1)
 }
 const tint=new T.Float32BufferAttribute(colors,3),tex=new T.CanvasTexture(fabric)
 tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping
 geometry.setAttribute('position',xyz.setUsage(T.DynamicDrawUsage));geometry.setAttribute('color',tint)
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(indices)
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide,map:tex,vertexColors:true})
 crowd.candles.illuminate(mat)
 const mesh=new T.Mesh(geometry,mat);mesh.visible=false;mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true;S.add(mesh)
 let last=-1,first
 function update(people,visible,time){
  mesh.visible=visible
  if(!visible||first===people[1]&&time-last<1/32)return
  last=time
  const recolor=first!==people[1];first=people[1]
  for(let i=0;i<6;i++){
   const a=people[i*2+1],angle=t-a.reaction<1.05?a.turn:a.heading,sa=sin(angle),ca=cos(angle),y=riseAt(a.u,a.v)+.124
   for(let j=0;j<rows.length;j++){
    const color=recolor?new T.Color(a.uniform[[0,0,0,0,2,3,1,0,0,2,2,3,1][j]]):null
    for(let k=0;k<=N;k++){
     const idx=i*stride+j*(N+1)+k,[x,h,z]=hem(a,k*2*pi/N,rows[j])
     xyz.setXYZ(idx,a.u+a.size*(ca*x+sa*z),y+h*a.size,a.v+a.size*(ca*z-sa*x))
     if(color)tint.setXYZ(idx,color.r,color.g,color.b)
    }
   }
  }
  xyz.needsUpdate=true;if(recolor)tint.needsUpdate=true
  geometry.computeVertexNormals()
 }
 return {update,hide(){mesh.visible=false;first=null}}
}
// Shared articulated costume details and instruments in WebGL and Canvas.
function comparsa(a,pt,part,cloth,disc,close){
 const [base,red,gold,orange]=a.uniform,k=a.phase,pulse=a.pulse
 const bar=(x,y,z,X,Y,Z,r,c)=>part(pt(x,y,z),pt(X,Y,Z),r,c)
 if(a.role==='falda'){
  // Scalloped fabric follows the shoulders instead of covering the neck.
  for(let i=0;i<14;i++){
   const r=2*pi*i/14,x=.236*cos(r),z=.152*sin(r),h=1.34-.067*Math.max(0,sin(r))
   bar(x,h,z,x*.95,h+.057,z*.94,.114,red)
   bar(x*.94,h+.058,z*.94,x*.88,h+.087,z*.85,.096,gold)
  }
  if(close)for(let j=0;j<3;j++){
   const x=.09*sin(j*4),y=1.08+j*.07
   bar(x,y,.147,x+.014,y+.022,.147,.051,red)
   bar(x-.04,y-.02,.145,x-.025,y+.01,.145,.025,'#24533b')
  }
  disc(0,.945,0,.4,.32,.065,orange);disc(0,.99,0,.41,.33,.044,red)
  for(let i=0;i<7;i++){
   const u=i*.47
   bar(.11*cos(u),1.74+.061*sin(u),0,.117*cos(u),1.766+.065*sin(u),.02,.077,i%2?red:gold)
  }
  // Little bundle of lit candles held forward.
  const H=1.4+.105*sin(k)
  a.flame=pt(-.36,H+.153+.012*sin(k*7),.366)
  a.firelight=world.night*(.87+.078*sin(t*13+a.id)+.05*sin(t*21.7+a.row*3))
  crowd.candles?.set(a.row,a.flame,a.firelight)
  disc(-.36,H,.365,.184,.18,.06,'#ffeed1')
  for(let i=-1;i<=1;i++){
   const x=-.36+.043*i
   bar(x,H,x*.01+.366,x,H+.122,.366,.034,'#fffbd3')
   bar(x,H+.124,.366,x+.013*sin(k*6),H+.184+.02*sin(k*7+i),.366,.045,'#ffaf1c')
  }
 }else{
  disc(0,1.451,.022,.231,.232,.062,red)
  bar(0,1.425,.17,.125,1.21,.178,.068,red)
  bar(0,1.425,.17,-.07,1.27,.18,.062,red)
 }
 if(a.role==='tambora'){
  disc(0,1,.438,.52,.52,.46,'#96522c')
  for(let s of [-1,1])disc(0,1+s*.225,.438,.55,.55,.045,'#ede0bb')
  for(let i=0;i<9;i++){let q=i*.698;bar(.26*cos(q),.8,.438+.26*sin(q),.26*cos(q+.32),1.21,.438+.26*sin(q+.32),.018,'#fac179')}
  for(let s of [-1,1])bar(s*.265,1.36+.084*s*pulse,.28,.1*s,1.24+.13*(1+s*pulse),.51,.028,'#ebcb8f')
 }else if(a.role==='acordeón'){
  const w=.235+.065*sin(k)
  for(let i=-5;i<=5;i++)bar(w*i/5,1.06,.32,w*i/5,1.4,.32,.068,i%2?'#2a2227':'#bbb09a')
  for(let s of [-1,1])cloth(pt(s*w,1.032,.32),pt(s*w,1.45,.32),.138,'#ae1c21',.197)
  for(let i=0;i<9;i++)bar(w-.04,1.085+i*.038,.422,w+.044,1.085+i*.038,.422,.027,'#fff8e4')
 }else if(a.role==='trompeta'){
  bar(0,1.594,.13,0,1.61,.63,.045,'#ffd054')
  bar(0,1.5,.29,0,1.5,.56,.036,'#c27b17')
  for(let j=0;j<4;j++)cloth(pt(0,1.61,.59+j*.036),pt(0,1.61,.63+j*.036),.07+j*.052,'#ffc94d')
  cloth(pt(0,1.61,.746),pt(0,1.61,.75),.195,'#613614')
 }else if(a.role==='flauta')bar(-.1,1.605,.145,.61,1.5,.31,.043,'#b68446')
 else if(a.role==='guache')cloth(pt(-.12,1.23+.12*pulse,.39),pt(.12,1.38+.12*pulse,.39),.118,'#9fa4a8')
}
function festHands(a,s,pt){
 const k=a.phase
 let e=[.35*s,1.19,.13],h
 switch(a.role){
  case 'falda':{
   const [x,y,z]=hem(a,0,1)
   e=s>0?[.41,1.14+.18*a.lift,.09]:[-.44,1.24,.12]
   h=s>0?[x,y,.01]:[-.36,1.4+.105*sin(k),.365];break
  }
  case 'pareja':e=[.44*s,1.26+.18*s*sin(k),.06];h=[.54*s,1.46+.22*s*sin(k),.22];break
  case 'acordeón':h=[s*(.26+.065*sin(k)),1.24,.34];break
  case 'tambora':h=[s*.265,1.36+.084*s*a.pulse,.28];break
  case 'flauta':h=[s>0?.42:.16,s>0?1.53:1.58,s>0?.26:.19];break
  case 'guache':h=[s*.12,1.305+s*.075+.12*a.pulse,.39];break
  default:h=[s*.055,1.56,.4+s*.08]
 }
 return [pt(...e),pt(...h)]
}
function canvasSkirt(a,project,parts){
 const angle=t-a.reaction<1.05?a.turn:a.heading,sa=sin(angle),ca=cos(angle)
 const levels=[0,.22,.43,.52,.56,.77,.85,.93,1],bands=[0,0,0,2,1,0,2,3,1]
 let prev
 for(let i=0;i<levels.length;i++){
  const ring=[]
  for(let j=0;j<=24;j++){
   const [x,y,z]=hem(a,j*pi/12,levels[i])
   ring.push(project(a.u+(x*ca+z*sa)*a.size,a.v+(z*ca-x*sa)*a.size,.124+y*a.size))
   if(i&&j){
    const poly=[prev[j-1],prev[j],ring[j],ring[j-1]]
    if(poly.every(v=>v[2]>.15))parts.push({poly,z:poly.reduce((v,q)=>v+q[2],0)/4,c:a.uniform[bands[i]],floral:!bands[i],fold:.04+.14*(.5+.5*sin(j*3+a.phase))})
   }
  }
  prev=ring
 }
}

// Only the crowd and polleras need the six moving sources. Keep the renderer's
// scene-wide light count fixed, even when a procession enters or leaves view.
function candleRig(){
 const sources=Array.from({length:6},()=>new T.Vector4(0,0,0,0))
 const enabled={value:false}
 function illuminate(material){
  material.onBeforeCompile=shader=>{
   shader.uniforms.candleOn=enabled
   shader.uniforms.candleSources={value:sources}
   shader.vertexShader='uniform bool candleOn; uniform vec4 candleSources[6]; varying float candleLux;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    candleLux=0.;
    if(candleOn){
     for(int i=0;i<6;i++){
      vec4 src=candleSources[i];
      vec3 delta=mvPosition.xyz-(viewMatrix*vec4(src.xyz,1.)).xyz;
      float r2=dot(delta,delta);
      candleLux+=src.w*max(0.,1.-r2*.52)/(.105+r2);
     }
    }`)
   shader.fragmentShader='varying float candleLux;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
    #include <emissivemap_fragment>
    totalEmissiveRadiance+=vec3(1.,.47,.065)*candleLux*(.072+.19*diffuseColor.rgb);`)
  }
 }
 const tex=document.createElement('canvas');tex.width=tex.height=96
 const c=tex.getContext('2d'),f=c.createRadialGradient(48,48,0,48,48,48)
 for(const [r,v] of [[0,'#fffbdc'],[.07,'#ffe580f8'],[.22,'#ffb52c8a'],[.52,'#ff8e112d'],[1,'#ff850000']])f.addColorStop(r,v)
 c.fillStyle=f;c.fillRect(0,0,96,96)
 const map=new T.CanvasTexture(tex);map.colorSpace=T.SRGBColorSpace
 const opts={map,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}
 const plane=new T.PlaneGeometry()
 const lights=sources.map(()=>{
  const halo=new T.Sprite(new T.SpriteMaterial(opts)),pool=new T.Mesh(plane,new T.MeshBasicMaterial(opts))
  halo.renderOrder=4;pool.renderOrder=3;pool.rotation.x=-pi/2;pool.scale.set(2.65,2.65,1)
  halo.visible=pool.visible=false;S.add(halo,pool)
  return {halo,pool}
 })
 function clear(){
  enabled.value=false
  for(let i=0;i<6;i++){sources[i].w=0;lights[i].halo.visible=lights[i].pool.visible=false}
 }
 function set(row,[x,y,z],power){
  if(power<.01)return
  enabled.value=true
  sources[row].set(x,y,z,power)
  const {halo,pool}=lights[row]
  halo.visible=pool.visible=true
  halo.position.set(x,y,z);halo.scale.setScalar(1.08+.27*power)
  halo.material.opacity=power
  pool.position.set(x,riseAt(x,z)+.14,z)
  pool.material.opacity=.39*power
 }
 return {illuminate,clear,set,sources}
}
function candleGlow(g,project,H,a,floor){
 const [x,y,z]=a.flame
 const [u,v,d]=project(x,z,floor?.14:y)
 if(d<.35)return
 const size=Math.min(H*.7,H*(floor?1.19:.65)/d)
 g.save();g.translate(u,v)
 if(floor)g.scale(1,Math.min(1,Math.max(.11,C.position.y/d)))
 g.globalCompositeOperation='lighter';g.globalAlpha=a.firelight*(floor?.37:.85)
 const f=g.createRadialGradient(0,0,0,0,0,size)
 f.addColorStop(0,'#fff6b9');f.addColorStop(.11,'#ffc641cd');f.addColorStop(.41,'#ff8b1a56');f.addColorStop(1,'#ff930000')
 g.fillStyle=f;g.fillRect(-size,-size,size*2,size*2);g.restore()
}
