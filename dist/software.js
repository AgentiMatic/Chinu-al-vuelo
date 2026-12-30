function software(el){
const g=el.getContext('2d'),back=document.createElement('div')
back.style.cssText='position:fixed;inset:0;z-index:-2;overflow:hidden;background:linear-gradient(#91b4cd,#e0e7e9 23%)'
document.body.append(back)
let cache=new Map(),patterns=new Map()
function pigeon(){
 let k=(Math.round(t*(keys.arrowup?17:11)*16/2/Math.PI)%16)+(speed>12?20:0)+(p.y-ground(p.x,p.z)<.62?40:0)
 if(bird.userData.stride>=0)k=40+bird.userData.stride+(walking?22:0)
 k+=100*(bird.userData.variant||0)
 if(cache.has(k))return cache.get(k)
 let pic=document.createElement('canvas'),w=510,h=270;pic.width=w;pic.height=h
 let ctx=pic.getContext('2d'),im=ctx.createImageData(w,h),arr=im.data,depth=new Float32Array(w*h).fill(-999)
 bird.updateMatrixWorld(true)
 let inv=bird.matrixWorld.clone().invert()
 bird.traverseVisible(m=>{
 if(!m.isMesh)return
 let mat=inv.clone().multiply(m.matrixWorld),a=m.geometry.attributes,color=a.color,index=m.geometry.index.array,V=[],v=new T.Vector3()
 for(let j=0;j<a.position.count;j++){
 v.fromBufferAttribute(a.position,j).applyMatrix4(mat)
 const sn=walking?.125:.56,cs=walking?.992:.83
 V.push([255+v.x*84,135+(sn*v.z-cs*v.y)*84,v.z*cs+v.y*sn])
 }
 for(let j=0;j<index.length;j+=3){
 let i=index[j],[x,y,z]=V[i],[X,Y,Z]=V[index[j+1]],[u,v,q]=V[index[j+2]],A=X-x,B=Y-y,D=u-x,E=v-y,det=A*E-B*D
 if(Math.abs(det)<.01)continue
 let c=color?new T.Color().fromBufferAttribute(color,i):m.material.color.clone()
 let light=.72+.33*Math.abs(det)/Math.hypot(det,(Z-z)*D-(q-z)*A,(Z-z)*E-(q-z)*B)
 c.multiplyScalar(light).convertLinearToSRGB()
 let x0=Math.max(0,Math.ceil(Math.min(x,X,u))),x1=Math.min(w-1,Math.max(x,X,u)),y1=Math.min(h-1,Math.max(y,Y,v))
 for(let l=Math.max(0,Math.ceil(Math.min(y,Y,v)));l<=y1;l++)for(let r=x0;r<=x1;r++){
 let a=((r-x)*E-(l-y)*D)/det,b=((l-y)*A-(r-x)*B)/det
 if(a<0||b<0||a+b>1)continue
 let n=r+l*w,d=z+a*(Z-z)+b*(q-z)
 if(d<depth[n])continue
 depth[n]=d;arr[4*n]=255*c.r;arr[4*n+1]=255*c.g;arr[4*n+2]=255*c.b;arr[4*n+3]=255
 }
 }
 })
 ctx.putImageData(im,0,0);cache.set(k,pic);return pic
}
function render(){
 let w=el.width,h=el.height
 g.clearRect(0,0,w,h)
 C.updateMatrixWorld()
 let M=new T.Matrix4().multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse).elements
 function project(x,z,y=0){let d=M[3]*x+M[7]*y+M[11]*z+M[15];return [(1+(M[0]*x+M[4]*y+M[8]*z+M[12])/d)*w*.5,(1-(M[1]*x+M[5]*y+M[9]*z+M[13])/d)*h*.5,d]}
 function raw(x,z){let [u,v,d]=project(x,z);return [u*d,v*d,0,d]}
 for(let {m,n} of layers){
 let img=m.image;if(!img)continue
 if(!img.parentNode){img.style.cssText='position:absolute;top:0;left:0;transform-origin:0 0;z-index:'+(n===750?2:1);back.append(img)}
 let a=n/img.width,x=-n*.2496,z=n*.6616-35,O=raw(x,z),I=raw(x-.412*a,z-.9112*a),J=raw(x+.9112*a,z-.412*a)
 img.style.transform='matrix3d('+[...I.map((v,i)=>v-O[i]),...J.map((v,i)=>v-O[i]),0,0,1,0,...O].join(',')+')'
 }
 street.soft(back,raw);weather.paint(g,w,h)
 function path(poly){g.beginPath();for(let v of poly)g.lineTo(v[0],v[1]);g.closePath()}
 let visible=[];world.soft(visible,project);landmark.soft(visible,project,w,h)
 if(!walking&&!crowd.cut)visible.push([148,{haze:true}])
 if(Math.hypot(C.position.x,C.position.z+44)<250){
  for(let [q,c] of churchShell){
   let verts=q.map(([x,y,z])=>project(x,z,y))
   if(verts.some(([x,y,d])=>d<.15)||verts.every(([x])=>x<0)||verts.every(([x])=>x>w))continue
   let depth=verts.reduce((sum,v,i)=>sum+v[2]-M[7]*(q[i][1]-10),0)/verts.length
   let roofView=Math.abs(M[7])>.54
   if(!roofView&&C.position.z>-37&&Math.abs(C.position.x)<.46*(C.position.z+42)){
    depth=project(-.62,-42.2,10)[2]-q.reduce((sum,[x,y,z])=>sum+.099*(x+.62)+.995*(z+42.2),0)/q.length
   }
   if(roofView)depth=verts.reduce((sum,v)=>sum+v[2],0)/verts.length
   visible.push([depth,{verts,c}])
  }
 }
 for(let b of blocks){let [u,v,d]=project(b.x,b.z,b.h);if(d<290&&((d>2&&u>-150&&u<w+150&&v<h+160)||Math.hypot(b.x-p.x,b.z-p.z)<40)){
 if(!walking&&!crowd.cut)visible.push([d,b])
 else for(let panels of b.wall)for(let face of panels){
 let [a,c,e,f]=face,dep=project((a+e)/2,(c+f)/2)[2]
 visible.push([dep,{pts:[[a,c],[e,f]],wall:[[face],[]],h:b.h}])
 }
 }}
 for(let m of motos.near){let [u,y,d]=project(m.x,m.z,1);if(d>.45&&d<110&&u>-h*2/d&&u<w+h*2/d&&y>-h/d&&y<h+h/d)visible.push([d,{driver:m}])}
 for(const c of cars.near){
  const [u,y,d]=project(c.x,c.z,1)
  if(d>.45&&d<120&&u>-h*3/d&&u<w+h*3/d)visible.push([d,{vehicle:[c.x,c.z,c.a,c.b,'car',c.paint,c.stain]}])
 }
 for(let v of city.traffic){let [u,y,d]=project(v.x,v.z,1);if(d>.45&&d<86&&u>-h*2/d&&u<w+h*2/d&&y>-h/d&&y<h+h/d)visible.push([d,v])}
 for(let pole of lamps){let [u,v,d]=project(pole.x,pole.z,4);if(d>.3&&d<112&&u>-500&&u<w+500)visible.push([d,pole])}
 for(let a of crowns){let [u,v,d]=project(a[0],a[1],a[2]);if(d>1&&d<215&&u>-h*7/d&&u<w+h*7/d&&v<h+h*9/d)visible.push([d,a])}
 for(let a of crowd.near){
 if(crowd.occluded(a))continue
 let [u,v,d]=project(a.u,a.v,.98)
 if(d>.35&&u>-h/d&&u<w+h/d&&v>-h/d&&v<h+h/d)visible.push([d,a])
 }
 visible.sort((a,b)=>b[0]-a[0])
 for(let [d,b] of visible){
 if(b.haze){
 let horizonLine=h*(.5+Math.tan(Math.asin(C.getWorldDirection(new T.Vector3()).y))*.94)
 if(!walking&&!crowd.cut){
 let range=Math.min(.39,.065+C.position.y*.0046)*h
 let fog=g.createLinearGradient(0,horizonLine,0,horizonLine+range)
 let tint=world.night>.45?'#51658c':weather.dusk?'#f6baa1':'#d1e5f2'
 for(let [point,opacity] of [[0,'ff'],[.21,'ff'],[.43,'e6'],[.64,'78'],[.83,'27'],[1,'00']])fog.addColorStop(point,tint+opacity)
 g.fillStyle=fog;g.fillRect(0,horizonLine-.5,w,range+2)
 }
continue}
 if(b.verts){path(b.verts);g.fillStyle=b.c;g.fill();g.strokeStyle=b.c;g.lineWidth=.55;g.stroke();continue}
 if(b.icon){let size=Math.min(136,h*2.4/d);g.drawImage(b.icon,b.x-size/2,b.y-size/2,size,size);continue}
 if(b.animal){world.paint(g,b.animal,project,h);continue}
 if(b.driver){paintMoto(g,project,b.driver);continue}
 if(b.vehicle){canvasVehicle(g,project,b.vehicle);continue}
 if(b.ped){if(!crowd.cut||d>5)crowd.paint(b,g,project,h);continue}
 if(b.pole){
 let {x,z,dx,dz,prev}=b
 function stroke(pts,color,width){
 if(pts.some(q=>q[2]<.16))return
 g.beginPath();for(let [u,v] of pts)g.lineTo(u,v);g.strokeStyle=color;g.lineWidth=width;g.stroke()
 }
 let r=h/d
 const {lx,lz,height:H,park}=b
 stroke([project(x,z),project(x,z,park?H+.16:8.5)],park?'#344143':'#70685e',(park?.12:.2)*r)
 stroke([project(x,z),project(x,z,park?.78:1.4)],park?'#293435':'#b9b1a5',.24*r)
 if(!park)stroke([project(x-dz*.9,z+dx*.9,8),project(x+dz*.9,z-dx*.9,8)],'#473e36',.12*r)
 stroke([project(x,z,H+.16),project(lx,lz,H+.16)],'#4c5151',Math.max(1,.09*r))
 const tip=(k,h)=>project(lx+k*dz,lz-k*dx,h)
 stroke([tip(-.42,H+.12),tip(.42,H+.12)],'#393b3a',Math.max(1,.19*r))
 const [u,v,depth]=tip(0,H),power=world.lighting
 if(depth>.35&&power>.005){
  g.save()
  const radius=Math.min(145,Math.max(4,h*2.35/depth))
  const halo=g.createRadialGradient(u,v,0,u,v,radius)
  halo.addColorStop(0,'#ffef96');halo.addColorStop(.18,'#ffc22e99');halo.addColorStop(.56,'#ffbe2230');halo.addColorStop(1,'#ffb90000')
  g.globalAlpha=power;g.fillStyle=halo;g.fillRect(u-radius,v-radius,2*radius,2*radius)
  stroke([tip(-.33,H),tip(.33,H)],'#fff8b7',Math.max(2,.135*r))
  g.restore()
 }
 if(prev)for(let t of [-.73,0,.73]){
 let q=prev
 stroke(Array.from({length:10},(_,i)=>{let k=i/9;return project((x-dz*t)*(1-k)+(q.x-q.dz*t)*k,(z+dx*t)*(1-k)+(q.z+q.dx*t)*k,8.23-2.7*k*(1-k))}),'#292928b3',Math.max(.65,.023*r))
 }
 continue
 }
 if(!b.pts){let [x,z,H,s]=b,[u,v]=project(x,z,H),base=project(x,z)[1],sz=h*s*1.46/d
 const foliage=trees[b[4]].map.image||mango.image
 if(foliage&&base-v>sz*.44)g.drawImage(foliage,u-sz/2,v,sz,base-v)
 else g.drawImage(sprite,u-sz/2,v-sz/2,sz,sz)
 continue}
 let roof=b.pts.map(([x,z])=>project(x,z,b.h)),floor=b.pts.map(([x,z])=>project(x,z))
 for(let i=0;i<roof.length;i++){
 for(let [a,c,e,f,lo,hi,u,v,du,dv] of b.wall[i]){
 let A=project(a,c,hi),B=project(e,f,hi),F=project(a,c,lo),G=project(e,f,lo)
 if(Math.max(A[2],B[2])<.18)continue
 if(A[2]<.18||B[2]<.18){
 let q=(.18-A[2])/(B[2]-A[2]),x=a+(e-a)*q,z=c+(f-c)*q
 if(A[2]<.18){A=project(x,z,hi);F=project(x,z,lo);u+=du*q;du*=1-q}
 else{B=project(x,z,hi);G=project(x,z,lo);du*=q}
 }
 if(B[0]<=A[0]||A[0]>w||B[0]<0)continue
 let N=Math.min(360,1+Math.floor(Math.abs(A[1]-B[1])/3+Math.abs(F[1]-G[1])/3))
 for(let k=0;k<N;k++){
 let x=k/N,y=(k+1)/N
 let left=A[0]+(B[0]-A[0])*x,right=A[0]+(B[0]-A[0])*y
 if(right<0||left>w)continue
 let t=A[1]+(B[1]-A[1])*x,z=F[1]+(G[1]-F[1])*x
 let ix=x*A[2]/(B[2]*(1-x)+x*A[2]),iy=y*A[2]/(B[2]*(1-y)+y*A[2])
 g.drawImage(facades,(u+du*ix)*1254,v*3148,du*(iy-ix)*1254,dv*3148,left,t,right-left+1,z-t+1)
 }
 if(A[2]<85){g.strokeStyle='#342a23cc';g.lineWidth=Math.min(8,h*.09/A[2]);g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.stroke()}
 }
 }
 if(crowd.cut||walking||C.position.y<b.h)continue
 for(let quad of b.gables){if(quad.some(q=>project(...q)[2]<.2))continue;path(quad.map(q=>project(...q)));g.fillStyle='#886f58';g.fill()}
 let [e,s]=geo(b.x,b.z),L=layers.find(l=>l.m.image&&Math.max(Math.abs(e),Math.abs(s))<l.n/2-10)
 for(let face of b.faces){
 let poly=face.map(q=>project(...q))
 // Clip the individual roof triangle at the near plane. Keep world-space
 // coordinates for the texture basis even if the clipped polygon has four corners.
 if(poly.some(q=>q[2]<.2)){
  const clipped=[]
  for(let j=0;j<3;j++){
   const k=(j+1)%3,a=poly[j][2],b=poly[k][2]
   if(a>=.2)clipped.push(face[j])
   if((a<.2)!==(b<.2))clipped.push(face[j].map((v,i)=>v+(face[k][i]-v)*(.2-a)/(b-a)))
  }
  if(clipped.length<3)continue
  clipped.side=face.side;face=clipped;poly=face.map(q=>project(...q))
 }
 g.fillStyle=b.tile?'#a6674e':'#99958b';path(poly);g.fill()
 g.save();g.clip()
 let tile=roofs[b.tile].image,close=d<53&&tile
 if(close||L){
 let map=close?tile:L.m.image
 let uv=face.map(([x,z])=>{
 if(close)return [(x*cos(b.angle)+z*sin(b.angle))*map.width/4,(z*cos(b.angle)-x*sin(b.angle))*map.height/4]
 let [u,v]=geo(x,z);return [map.width*(.5+u/L.n),map.height*(.5+v/L.n)]})
 let [[u,v],[a,c],[i,j]]=uv,[[X,Y],[A,B],[I,J]]=poly
 a-=u;c-=v;i-=u;j-=v;A-=X;B-=Y;I-=X;J-=Y
 let det=a*j-c*i
 if(Math.abs(det)>.0001){
 let m=(A*j-I*c)/det,n=(B*j-J*c)/det,q=(I*a-A*i)/det,r=(J*a-B*i)/det
 let pat=patterns.get(map);if(!pat){pat=g.createPattern(map,'repeat');patterns.set(map,pat)}pat.setTransform(new DOMMatrix([m,n,q,r,X-m*u-q*v,Y-n*u-r*v]))
 g.fillStyle=pat;g.fill()
 }}
 let shade=face.side*(sin(b.angle)*sun.position.x-cos(b.angle)*sun.position.z)
 g.fillStyle=shade>0?'#1f202a39':'#ffc89016';g.fill();g.restore()
 }
 }
 let horizonLine=h*(.5+Math.tan(Math.asin(C.getWorldDirection(new T.Vector3()).y))*.94)
 if(weather.dusk&&world.night<.5){let warmth=g.createLinearGradient(0,horizonLine-h*.48,0,horizonLine+h*.1)
 warmth.addColorStop(0,'#56243800');warmth.addColorStop(1,'#56243855')
 g.fillStyle=warmth;g.fillRect(0,0,w,h)}

 if(crowd.cut)for(let [depth,person] of visible)if(person.ped&&depth<=5)crowd.paint(person,g,project,h)
 for(let m of [...spots,...drops]){
 let q=m.position,[u,v,d]=project(q.x,q.z,q.y);if(d<.5)continue;g.fillStyle='white';g.beginPath();g.arc(u,v,h*.28*(m.size||1)/d,0,7);g.fill()}
 play.plus.props.paint(g,project,h)
 if(!bird.visible&&!walking)return
 if(walking&&firstPerson){
 let y=h*(.5+Math.tan(pitch)*.94)
 let mist=g.createLinearGradient(0,y-h*.08,0,y+h*.08)
 mist.addColorStop(0,'#ebf1fa00');mist.addColorStop(.5,'#ebf1fa30');mist.addColorStop(1,'#ebf1fa00')
 g.fillStyle=mist;g.fillRect(0,y-h*.08,w,h*.16)
 return
 }
 let [x,y]=project(p.x,p.z,p.y),size=Math.min(w*.49,h*.42)*(world.fall?1.2:1)
 if(walking){
  const [u,v,d]=project(p.x,p.z,p.y-.59)
  size=Math.min(h*4.25/Math.max(3.6,d),w*2.1)
  y=v-size*.097
  g.fillStyle='#1a1a2455';g.beginPath();g.ellipse(u,v,size*.087,size*.024,0,0,2*pi);g.fill()
 }
 if(launchView){
  const [u,v,d]=project(home.x-.12,home.z+.45,home.y-.59)
  size+=(h*3.34/d-size)*launchView
  y+=(v-size*.135-y)*launchView
 }
 g.save();g.translate(x,y);g.rotate(-bird.rotation.z);g.drawImage(pigeon(),-size/2,-size*.265,size,size*.53);g.restore()
}
return {domElement:el,setPixelRatio(){},setSize(w,h){el.width=w;el.height=h},render}
}
