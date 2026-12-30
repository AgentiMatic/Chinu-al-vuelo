function atmosphere(){
 const mobile=matchMedia('(pointer:coarse)').matches,width=mobile?1024:1536
 let dusk=false,current=-1,stamp=0,period=1.3,history=0,pending=false,deadline=0,submitted=0
 let worker;try{worker=new Worker('atmosphere-worker.js')}catch{worker={postMessage(){}}}
 const frames=[0,1].map(()=>{
  let image=document.createElement('canvas');image.width=width;image.height=width/4
  let texture=new T.CanvasTexture(image);texture.colorSpace=T.SRGBColorSpace;texture.wrapS=T.RepeatWrapping
  return {image,texture}
 })
 const uniforms={dark:{value:0},first:{value:null},second:{value:null},fade:{value:1},horizon:{value:S.fog.color}}
 let sky=new T.Mesh(new T.SphereGeometry(580,40,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms,
 vertexShader:`varying vec3 ray;
 void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform sampler2D first,second;uniform float fade,dark;uniform vec3 horizon;varying vec3 ray;
 void main(){vec3 d=normalize(ray);vec2 st=vec2(.5+atan(d.x,-d.z)/6.2831853,asin(clamp(d.y,0.,1.))*.63661977);
 vec3 rgb=mix(texture2D(first,st).rgb,texture2D(second,st).rgb,fade);
 rgb=mix(rgb,vec3(.009,.021,.067)+rgb*vec3(.025,.052,.105),dark);
 gl_FragColor=vec4(mix(horizon,rgb,smoothstep(-.015,.054,d.y)),1.);
 #include <colorspace_fragment>
 }`}))
 sky.renderOrder=-100;sky.visible=false;S.add(sky)
 worker.onmessage=({data})=>{
  pending=false
  if(data.dusk!==dusk){deadline=0;return}
  let next=(current+1)%2,frame=frames[next]
  frame.image.getContext('2d').putImageData(new ImageData(data.data,width,width/4),0,0);frame.texture.needsUpdate=true
  history=current===-1?next:current;current=next
  uniforms.first.value=frames[history].texture;uniforms.second.value=frame.texture
  stamp=performance.now()/1000;period=Math.max(.9,stamp-submitted+.3);deadline=stamp+period
  sky.visible=true
 }
 function lighting(){
  let h=dusk?.108:.395,az=dusk?-.32:.62
  sun.position.set(sin(az),h/Math.sqrt(1-h*h),-cos(az));sun.color.set(dusk?0xff9d58:0xfff4e1);sun.intensity=dusk?1.19:1.55
  let hemi=S.children.find(m=>m.isHemisphereLight)
  hemi.color.set(dusk?0xb9c0ee:0xf7faff);hemi.intensity=dusk?.86:1.57
  S.fog.color.set(dusk?0xf7b798:0xd1e5f2)
  $('day').textContent=dusk?'☀ Día':'◒ Atardecer'
  $('day').setAttribute('aria-pressed',String(dusk))
  $('day').blur()
  document.body.classList.toggle('dusk',dusk);deadline=0
 }
 $('day').onclick=()=>{dusk=!dusk;lighting()}
 lighting()
 const midnight=new T.Color(0x506487)
 function update(){
  uniforms.dark.value=world.night
  S.fog.color.set(dusk?0xf7b798:0xd1e5f2).lerp(midnight,world.night)
  let now=performance.now()/1000
  if(!pending&&now>=deadline&&!document.hidden){
   pending=true;submitted=now
   worker.postMessage({x:C.position.x,y:C.position.y,z:C.position.z,time:now%65536,dusk,width})
  }
  uniforms.fade.value=Math.min(1,(now-stamp)/period);sky.position.copy(C.position)
 }
 function paint(g,w,h){
  let tilt=Math.asin(C.getWorldDirection(new T.Vector3()).y),f=h*.5/Math.tan(C.fov*pi/360)
  let line=h/2+Math.tan(tilt)*f
  if(current<0||line<0)return
  let scale=f*2*pi,dh=scale/4,l=w/2-(.5+yaw/(pi*2))*scale
  l=(l%scale+scale)%scale-scale
  let end=Math.ceil(line+2)
  g.save();g.beginPath();g.rect(0,0,w,end);g.clip()
  g.fillStyle=dusk?'#494f7d':'#456c94';g.fillRect(0,0,w,end)
  for(let index of [history,current]){
   g.globalAlpha=index===history?1:uniforms.fade.value
   for(let x=l;x<w;x+=scale)g.drawImage(frames[index].image,x,line-dh,scale+.6,dh+3)
  }
  let fog=g.createLinearGradient(0,line-.082*h,0,line)
  fog.addColorStop(0,dusk?'#f6baa100':'#d1e5f200');fog.addColorStop(1,dusk?'#f6baa1':'#d1e5f2')
  g.fillStyle=fog;g.fillRect(0,line-.082*h,w,.082*h+3)
  if(world.night>.005){
   const dark=g.createLinearGradient(0,line-h*.65,0,line)
   dark.addColorStop(0,'#081431');dark.addColorStop(1,'#263f68')
   g.globalAlpha=world.night*.88;g.fillStyle=dark;g.fillRect(0,0,w,end)
  }
  g.restore()
 }
 return {update,paint,shift(){dusk=!dusk;lighting()},get dusk(){return dusk}}
}
