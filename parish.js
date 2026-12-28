function parish(){
 const shell=[],pos=[],rgb=[]
 const plaster=0xf7f4eb,trim=0xb68944,ochre=0x966637,glass=0x353c41,wood=0x583629
 const point=([x,y,z])=>[-.62+x*.995+z*.099,y,-42.2-x*.099+z*.995]
 function face(c,...pts){
  let q=pts.map(point),color=new T.Color(c)
  shell.push([q,'#'+color.getHexString()])
  for(let j=2;j<q.length;j++)for(let [x,y,z] of [q[0],q[j-1],q[j]]){
   pos.push(x,y+riseAt(x,z),z);rgb.push(color.r,color.g,color.b)
  }
 }
 function panel(c,x,y,w,h,z){face(c,[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z])}
 function ledge(c,x,y,z,w,h,d){
  panel(c,x,y,w,h,z)
  for(let s of [-1,1]){
   let a=x+s*w/2
   face(c,[a,y,z],[a,y+h,z],[a,y+h,z-d],[a,y,z-d])
  }
  face(c,[x-w/2,y+h,z],[x+w/2,y+h,z],[x+w/2,y+h,z-d],[x-w/2,y+h,z-d])
  panel(c,x,y,w,h,z-d)
 }
 function arch(x,y,w,h,z,c){
  let r=w*.5,k=h-r
  panel(c,x,y,w,k+.015,z)
  for(let s of [-1,1])panel(trim,x+s*(r+.06),y,.13,k,z+.028)
  for(let i=0;i<18;i++){
   let pt=(j,u,t)=>[x+u*cos(j*pi/18),y+k+u*sin(j*pi/18),t]
   face(c,[x,y+k,z],pt(i,r,z),pt(i+1,r,z))
   face(trim,pt(i,r,z+.02),pt(i,r+.14,z+.02),pt(i+1,r+.14,z+.02),pt(i+1,r,z+.02))
  }
  for(let s of [-1,0,1])panel(c===wood?0x382420:ochre,x+s*w*.24,y,.052,h-.15,z+.042)
  panel(ochre,x,y+k-.07,w,.08,z+.05)
 }
 for(let i=0;i<6;i++)ledge(i%2?0x98584a:0xb27560,0,.138*i,3.7-i*.55,19-i*.22,.144,3.9-i*.55)
 panel(plaster,0,0,17.24,9.96,.17)
 face(plaster,[-8.62,9.92,.18],[8.62,9.92,.18],[0,12.85,.18])
 for(let s of [-1,1]){
  face(trim,[0,12.71,.23],[8.62*s,9.82,.23],[8.62*s,10.08,.23],[0,12.97,.23])
  arch(5.68*s,1.65,2.51,5.66,.26,glass)
  for(let x of [3.13,8.34])ledge(trim,s*x,.78,.33,.21,9.26,.25)
  for(let k=0;k<7;k++){
   let X=8.63*s,z=-2.7-k*4.92
   let pt=(u,v,depth)=>[X+s*depth,v,z+u]
   face(plaster,pt(-2.46,0,.08),pt(2.46,0,.08),pt(2.46,10,.08),pt(-2.46,10,.08))
   face(glass,pt(-1.03,2,.14),pt(1.03,2,.14),pt(1.03,6,.14),pt(-1.03,6,.14))
   for(let j=0;j<12;j++)face(glass,pt(0,6,.14),pt(cos(j*pi/12)*1.03,6+sin(j*pi/12),.14),pt(cos((j+1)*pi/12)*1.03,6+sin((j+1)*pi/12),.14))
   for(let u of [-2.29,0])face(trim,pt(u,1,.2),pt(u+.13,1,.2),pt(u+.13,u?9.8:6.95,.2),pt(u,u?9.8:6.95,.2))
  }
 }
 arch(0,.83,4,6.86,.28,wood)
 for(let s of [-1,1])for(let h of [1.3,3.42]){panel(0x422718,s*.97,h,1.58,1.86,.355);panel(0x72452b,s*.97,h+.09,1.4,1.68,.36)}
 ledge(plaster,0,8.1,.41,5.88,14.29,6.1)
 for(let [y,w] of [[8.05,6.3],[11.7,6.25],[15.35,6.35],[19.65,6.6],[22.3,6.54]]){
  ledge(ochre,0,y,.68,w,.12,w);ledge(plaster,0,y+.12,.75,w+.16,.25,w+.16);ledge(trim,0,y+.36,.77,w+.22,.08,w+.22)
 }
 for(let x of [-1.68,0,1.68])arch(x,8.98,.81,2.02,.46,wood)
 for(let x of [-1.34,1.34])arch(x,12.63,1.33,1.86,.46,glass)
 for(let x of [-1.74,0,1.74])arch(x,20.26,1.05,1.76,.46,glass)
 for(let s of [-1,1]){
  panel(trim,s*2.76,8.09,.12,14.24,.61)
  for(let h of [9,12.7,20.4])for(let z of [-1,-2.7,-4.4])face(glass,[2.96*s,h,z-.43],[2.96*s,h,z+.43],[2.96*s,h+1.44,z+.43],[2.96*s,h+1.44,z-.43])
 }
 function disk(r,z,c){
  for(let i=0;i<36;i++){
   let p=i=>[r*cos(i*pi/18),17.7+r*sin(i*pi/18),z]
   face(c,[0,17.7,z],p(i),p(i+1))
  }
 }
 disk(1.33,.52,trim);disk(1.16,.54,0xfffced)
 for(let i=0;i<12;i++)panel(glass,.96*cos(i*pi/6),17.63+.96*sin(i*pi/6),.083,.16,.57)
 panel(glass,0,17.68,.061,.79,.59);face(glass,[0,17.75,.59],[-.62,17.41,.59],[-.62,17.32,.59],[0,17.67,.59])
 for(let i=0;i<32;i++)for(let j=0;j<9;j++){
  let cap=(i,j)=>[2.78*cos(i*pi/16)*cos(j*pi/18),22.71+2.67*sin(j*pi/18),-2.52+2.78*sin(i*pi/16)*cos(j*pi/18)]
  face(i%4===0?0xa27737:0xc49d57,cap(i,j),cap(i+1,j),cap(i+1,j+1),cap(i,j+1))
 }
 ledge(ochre,0,25.13,-2.43,.17,2.62,.17);ledge(ochre,0,26.54,-2.43,1.42,.15,.17)
 solid(-.92,-44.92,6.53,6.53,22.76);solid(-.92,-44.92,4,4,25.4)
 let geo=new T.BufferGeometry()
 for(let [k,a] of [['position',pos],['color',rgb]])geo.setAttribute(k,new T.Float32BufferAttribute(a,3))
 geo.computeVertexNormals()
 let m=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.86}))
 m.castShadow=m.receiveShadow=true;S.add(m)
 return shell
}
