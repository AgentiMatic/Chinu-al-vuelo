function streets(){
 const loader=new T.TextureLoader()
 let changed=true
 function asset(name){let m=reliableTexture(loader,name+'.webp',()=>changed=true);m.colorSpace=T.SRGBColorSpace;m.anisotropy=8;return m}
 const asphalt=asset('asphalt_02'),concrete=asset('concrete_pavement'),sky=asset('kloofendal_48d_partly_cloudy_puresky')
 const gravel=asset('grass_path_2'),grass=asset('aerial_grass_rock'),brick=asset('red_brick_pavers')
 for(let m of [grass,brick,gravel,asphalt,concrete])m.wrapS=m.wrapT=T.RepeatWrapping
 sky.mapping=T.EquirectangularReflectionMapping
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 canvas.width=canvas.height=3072
 let mat=new T.CanvasTexture(canvas);mat.colorSpace=T.SRGBColorSpace;mat.anisotropy=8
 let mask=document.createElement('canvas');mask.width=mask.height=768
 const maskCtx=mask.getContext('2d'),sidewalk=new T.CanvasTexture(mask)
 let plane=new T.Mesh(new T.PlaneGeometry(120,120,240,240),surfaceMaterial(mat,false,{sidewalk,asphaltColor:asphalt,stoneColor:concrete,gravel,grass,brick}))
 let roadHeight=new T.CanvasTexture(mask)
 plane.material.displacementMap=roadHeight
 plane.material.displacementScale=.087
 plane.receiveShadow=true;plane.frustumCulled=false
 if(compressed)for(let [m,name] of [[asphalt,'asphalt_02'],[concrete,'concrete_pavement']]){m.userData.asset=name;compressed(plane.material,name)}
 plane.rotation.x=-pi/2;plane.position.y=.067;S.add(plane)
 let cx=0,cz=0,radius=60,ready=false
 function paint(extent){
  if(!asphalt.image||!concrete.image){
   if(!ready&&t<4)return
   for(let [tex,c] of [[asphalt,'#726f69'],[concrete,'#c7bda9']])if(!tex.image){
    const img=document.createElement('canvas');img.width=img.height=64
    const context=img.getContext('2d');context.fillStyle=c;context.fillRect(0,0,64,64)
    tex.image=img;tex.needsUpdate=true
   }
  }
  ready=true;radius=extent
  if(R.isWebGLRenderer)plane.scale.set(radius/60,radius/60,1)
  cx=Math.round(p.x/18)*18;cz=Math.round(p.z/18)*18
  if(R.isWebGLRenderer){
  plane.position.set(cx,.087,cz)
  let P=plane.geometry.attributes.position
  for(let k=0;k<P.count;k++){
   let x=cx+P.getX(k)*radius/60,z=cz-P.getY(k)*radius/60
   P.setZ(k,riseAt(x,z)+.011*sin(x*1.1+z*.63)*cos(z*1.28))
  }
  P.needsUpdate=true;plane.geometry.computeVertexNormals()
  }
  raster(ctx,maskCtx,cx,cz,radius)
  mat.needsUpdate=true;changed=false;nearX=Infinity
 }
 function raster(ctx,maskCtx,cx,cz,radius){
  let size=ctx.canvas.width
  ctx.resetTransform();ctx.clearRect(0,0,size,size)
  ctx.scale(size/(2*radius),size/(2*radius));ctx.translate(radius-cx,radius-cz)
  function pattern(img,size){
   let m=ctx.createPattern(img,'repeat');if(!m)return '#9a938a';m.setTransform(new DOMMatrix().scale(size/img.width));return m
  }
  let stone=pattern(concrete.image,4.7),road=pattern(asphalt.image,15)
  let scale=maskCtx.canvas.width/(2*radius)
  maskCtx.setTransform(scale,0,0,scale,scale*(radius-cx),scale*(radius-cz))
  groundCover(ctx,maskCtx,cx,cz,radius,{stone,gravel:pattern(gravel.image||concrete.image,4.8),grass:pattern(grass.image||gravel.image||concrete.image,6.4),brick:pattern(brick.image||concrete.image,3.6)})
  let paths=[]
  for(let [name,w,pts,surface] of roads){
   let path=new Path2D(),show=false
   for(let i=1;i<pts.length;i++){
    let [x,z]=pts[i-1],[a,b]=pts[i]
    if(Math.max(x,a)<cx-radius-13||Math.min(x,a)>cx+radius+13||Math.max(z,b)<cz-radius-13||Math.min(z,b)>cz+radius+13)continue
    path.moveTo(x,z);path.lineTo(a,b);show=true
   }
   if(show)paths.push([path,w,surface])
  }
  maskCtx.lineCap='round'
  for(let [path,w] of paths){maskCtx.strokeStyle='#f00';maskCtx.lineWidth=w*.87+5.6;maskCtx.stroke(path)}
  maskCtx.strokeStyle='black'
  for(let [path,w] of paths)if(w>4){maskCtx.lineWidth=w*.87;maskCtx.stroke(path)}
  if(R.isWebGLRenderer)sidewalk.needsUpdate=roadHeight.needsUpdate=true
  ctx.lineCap='round'
  for(let [width,fill] of [[5.6,stone],[.66,'#857b6c'],[.48,'#d2cabc'],[.19,'#3e3b35'],[0,road]]){
   for(let [path,w,surface] of paths){
    ctx.lineWidth=w*.87+width;ctx.strokeStyle=w<=4&&width===0?stone:fill;ctx.stroke(path)
    if(width===0&&surface&&surface!=='asphalt'){
     ctx.strokeStyle=surface==='concrete'?'#d6cbbb63':/unpaved|dirt|gravel|ground/.test(surface)?'#b48e63a1':'#a4947d23';ctx.stroke(path)
    }
   }
  }
  ctx.globalCompositeOperation='source-atop'
  for(let [x,z,a,b,l] of segments){
   if(!l||Math.abs(x-cx)>l+radius+10||Math.abs(z-cz)>l+radius+10)continue
   ctx.save();ctx.translate(x,z);ctx.rotate(Math.atan2(b,a))
   let v=Math.abs(Math.floor(x*247+z*451))+1,r=()=>((v=v*16807%2147483647)/2147483647)
   for(let i=r()*4;i<l;i+=1.4+r()*5){
    let j=(r()-.5)*4
    ctx.fillStyle=r()<.5?'#c2a6781e':'#201c1a20';ctx.beginPath();ctx.ellipse(i,j,.22+r()*.9,.08+r()*.25,r()-.5,0,7);ctx.fill()
    if(r()<.35){ctx.beginPath();ctx.moveTo(i,j);for(let k=0;k<13;k++)ctx.lineTo(i+k*.104+r()*.1,j+=r()*.37-.22)
     ctx.lineWidth=.024+r()*.035;ctx.strokeStyle='#141413a6';ctx.stroke()}
   }
   ctx.restore()
  }
  for(let b of blocks)if(Math.abs(b.x-cx)<radius+30&&Math.abs(b.z-cz)<radius+30){
   ctx.beginPath();for(let [x,z] of b.pts)ctx.lineTo(x+b.h*.48,z-b.h*.27);ctx.closePath()
   ctx.fillStyle='#121e3257';ctx.fill()
   ctx.beginPath();for(let q of b.pts)ctx.lineTo(...q);ctx.closePath();ctx.strokeStyle='#1c19225a';ctx.lineWidth=.55;ctx.stroke()
  }
  for(let [x,z,h,r] of crowns)if(Math.abs(x-cx)<radius+15&&Math.abs(z-cz)<radius+15){
    ctx.globalAlpha=.48;ctx.drawImage(sprite,x-r*.8+h*.38,z-r*.85-h*.2,r*1.55,r*1.45);ctx.globalAlpha=1
  }
  ctx.globalCompositeOperation='destination-in'
  let fade=ctx.createRadialGradient(cx,cz,radius*.72,cx,cz,radius);fade.addColorStop(0,'white');fade.addColorStop(1,'transparent');ctx.fillStyle=fade;ctx.fillRect(cx-radius,cz-radius,2*radius,2*radius)
  ctx.globalCompositeOperation='source-over'
 }
 function update(){
  if(sky.image&&!S.environment&&R.isWebGLRenderer){
   const env=document.createElement('canvas');env.width=1024;env.height=512
   env.getContext('2d').drawImage(sky.image,0,0,1024,512);S.environment=new T.CanvasTexture(env)
   S.environment.colorSpace=T.SRGBColorSpace;S.environment.mapping=T.EquirectangularReflectionMapping
  }
  let extent=p.y>32?140:p.y>14?96:60
  if(Math.abs(p.y-32)<2&&radius>=96||Math.abs(p.y-14)<2&&radius<=96)extent=radius
  plane.material.opacity=Math.max(0,Math.min(1,(68-p.y)/37))
  if(plane.material.opacity>0&&(changed||extent!==radius||Math.abs(p.x-cx)>radius*.25||Math.abs(p.z-cz)>radius*.25))paint(extent)
  plane.visible=ready&&plane.material.opacity>0
  if(plane.material.opacity===0)canvas.style.opacity=0
 }
 let closeup,nearX=Infinity,nearZ=Infinity
 function soft(back,raw){
  function projectTile(el,x,z,r,layer,opacity){
   if(!el.parentNode){el.style.cssText='position:absolute;top:0;left:0;transform-origin:0 0;z-index:'+layer;back.append(el)}
   let step=2*r/el.width,O=raw(x-r,z-r),I=raw(x-r+step,z-r),J=raw(x-r,z-r+step)
   el.style.transform='matrix3d('+[...I.map((v,i)=>v-O[i]),...J.map((v,i)=>v-O[i]),0,0,1,0,...O].join(',')+')'
   el.style.opacity=opacity
  }
  if(plane.visible)projectTile(canvas,cx,cz,radius,3,plane.material.opacity)
  if(ready&&C.position.y<8){
   if(!closeup){closeup=document.createElement('canvas');closeup.width=closeup.height=2048}
   if(Math.hypot(C.position.x-nearX,C.position.z-nearZ)>3){
    nearX=Math.round(C.position.x);nearZ=Math.round(C.position.z)
    raster(closeup.getContext('2d'),maskCtx,nearX,nearZ,10)
   }
   projectTile(closeup,nearX,nearZ,10,4,Math.min(1,(8-C.position.y)/3))
  }else if(closeup)closeup.style.opacity=0
  if(sky.image){
   back.style.backgroundImage='url('+sky.image.src+')';back.style.backgroundSize='auto 250%';back.style.backgroundPosition=(-yaw*innerHeight*.796)+'px '+(walking?'56%':'80%')
  }
 }
 return {update,soft}
}
function streetPoint(){
 let best=Infinity,point
 for(let [x,z,a,b,l,n] of segments){
  if(!l)continue
  let q=Math.max(0,Math.min(1,((p.x-x)*a+(p.z-z)*b)/(l*l))),u=x+a*q,v=z+b*q,d=Math.hypot(u-p.x,v-p.z)
  if(d<best&&ground(u,v)<1){point={u,v,a,b,n};best=d}
 }
 return point
}
function streetMode(){
 walking=!walking;firstPerson=false
 if(walking){
  let r=streetPoint()
  if(r){
   p.set(r.u,ground(r.u,r.v)+.59,r.v);let f=Math.atan2(r.a,-r.b);yaw=cos(f-yaw)<0?f+pi:f
   if(Math.abs(p.z-39)<3&&Math.abs(p.x)<25)yaw=1.54
  }
  note('A pie · Cambia de cámara con ◩ o C')
 }else{p.y=Math.max(14,ground(p.x,p.z)+5);note('Vuelo libre')}
 speed=climb=pitch=0;bird.visible=shadow.visible=true
 $('look').setAttribute('aria-label',walking?'Cambiar cámara a pie':'Cambiar ángulo de vuelo')
 $('look').setAttribute('aria-pressed',String(walking||horizon))
 $('walk').textContent=walking?'Volar':'A pie'
 document.body.classList.toggle('walking',walking)
}
function maps(){
 let [e,s]=geo(p.x,p.z)
 let lat=9.10434205-s/110600,lon=-75.39894105+e/109930
 let heading=(Math.atan2(-.412*sin(yaw)+.9112*cos(yaw),-.9112*sin(yaw)-.412*cos(yaw))*180/pi+360)%360
 $('maps').href='https://www.google.com/maps/@?api=1&map_action=pano&viewpoint='+lat.toFixed(7)+'%2C'+lon.toFixed(7)+'&heading='+heading.toFixed(2)+'&pitch=0&fov=82'
}
function utilities(){
 let poles=[],lines=[]
 for(let [n,w,pts] of roads){
 if(w<6)continue
 let previous=null
 for(let i=1;i<pts.length;i++){
 let [x,z]=pts[i-1],[u,v]=pts[i],l=Math.hypot(x-u,z-v),dx=(u-x)/l,dz=(v-z)/l
 if(l<18)continue
 let num=Math.max(1,Math.round(l/31))
 for(let k=0;k<num;k++){
 let d=(k+.48)*l/num,X=x+dx*d-dz*(w*.435+.56),Z=z+dz*d+dx*(w*.435+.56)
 if(Math.max(Math.abs(X),Math.abs(Z))>1020||terrain(X,Z)>1)continue
 let pole={pole:true,x:X,z:Z,dx,dz,prev:previous}
 if(previous&&Math.hypot(previous.x-X,previous.z-Z)>48)pole.prev=null
 poles.push(pole);previous=pole
 cyl(0x998f7c,X,4.25,Z,.215,8.5,.215)
 cyl(0xddd7c4,X,.72,Z,.23,1.44,.23)
 box(0x564e45,X,8,Z,1.8,.12,.13,null,0,Math.atan2(-dx,-dz))
 box(0x59534a,X,6.3,Z,.38,.55,.29)
 for(let f of [-.73,0,.73]){
 let a=X-dz*f,b=Z+dx*f
 cyl(0x463933,a,8.14,b,.1,.24,.1)
 if(pole.prev){
 let q=pole.prev
 function at(t){return [a+(q.x-q.dz*f-a)*t,8.23-2.7*t*(1-t)+riseAt(a,b)*(1-t)+riseAt(q.x,q.z)*t,b+(q.z+q.dx*f-b)*t]}
 for(let j=0;j<8;j++)lines.push(...at(j/8),...at((j+1)/8))
 }
 }
 }
 }
 }
 let wire=new T.BufferGeometry;wire.setAttribute('position',new T.Float32BufferAttribute(lines,3))
 S.add(new T.LineSegments(wire,new T.LineBasicMaterial({color:0x292726,transparent:true,opacity:.65})))
 return poles
}
