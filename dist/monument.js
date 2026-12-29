// Plaza de Chinú. Local dimensions estimated from the player's reference photo.
function monument(){
 const sign=group(),plinth=group(),shoe=group(plinth)
 const base=.44,height=2.24,pedestal=2.64
 sign.position.z=5.5
 const home={x:-3.7,y:base+height+.59,z:sign.position.z-.22,yaw:.27}
 for(let i=0;i<16;i++)box(0xdcd9c9,-4.525+i*.65,.22,0,.65,.44,1.04,sign)
 solid(.35,sign.position.z,10.4,1.04,base)
 function arc(x,y,rx,ry,a,b,n=16){
  return Array.from({length:n+1},(_,i)=>[x+rx*cos(a+(b-a)*i/n),y+ry*sin(a+(b-a)*i/n)])
 }
 function glyph(x,color,points,top=height){
  const shape=new T.Shape(points.map(([u,v])=>new T.Vector2(u,v)))
  const geo=new T.ExtrudeGeometry(shape,{depth:.76,bevelThickness:.02,bevelSize:.02,bevelSegments:1})
  obj(geo,color,x,base,-.38,1,1,1,sign)
  const xs=points.map(v=>v[0]),a=Math.min(...xs),b=Math.max(...xs)
  solid(x+(a+b)/2,sign.position.z,b-a,.8,base+top)
 }
 glyph(home.x,0xee650f,[...arc(0,1.58,.77,.66,0,pi),...arc(0,.66,.77,.66,pi,2*pi),[.77,.77],[.35,.77],...arc(0,.66,.35,.27,2*pi,pi),...arc(0,1.58,.35,.27,pi,0),[.35,1.47],[.77,1.47]])
 glyph(-2.32,0xffb916,[[0,0],[.42,0],[.42,.96],[1.14,.96],[1.14,0],[1.56,0],[1.56,height],[1.14,height],[1.14,1.36],[.42,1.36],[.42,height],[0,height]])
 glyph(-.32,0x0c4737,[[0,0],[.44,0],[.44,height],[0,height]])
 glyph(.55,0x242056,[[0,0],[.42,0],[.42,1.43],[1.17,0],[1.59,0],[1.59,height],[1.17,height],[1.17,.81],[.42,height],[0,height]])
 glyph(3.31,0x0959bd,[[-.77,height],...arc(0,.69,.77,.69,pi,2*pi),[.77,height],[.35,height],...arc(0,.69,.35,.29,2*pi,pi),[-.35,height]])
 glyph(3.31,0x0959bd,[[-.2,2.33],[.12,2.33],[.48,2.73],[.04,2.73]],2.73)
 glyph(4.88,0xb51430,[[0,.19],...arc(.31,1.45,.39,.54,-.5,2.48),...arc(-.31,1.45,.39,.54,.66,pi+.5)],2)
 for(const [y,h,w,c] of [[.2,.4,4.8,0x817d70],[1.4,2,4.1,0xb1a892],[2.42,.2,4.38,0x918873],[2.58,.12,4.54,0xccc4ae]]){
  box(c,0,y,0,w,h,w,plinth)
 }
 for(let j=0;j<5;j++)for(let i=0;i<4;i++)box([0xbcb5a3,0xaaa393,0xc8c1ae][(i+j*2)%3],(i-1.5)*1.02,.6+j*.4,2.052,1.008,.39,.025,plinth)
 solid(0,0,4.54,4.54,pedestal)
 shoe.position.y=pedestal
 for(const s of [-1,1]){
  const foot=group(shoe),tall=s===1?3.24:2.72
  foot.position.x=s*.94;foot.rotation.y=s*.09
  solid(s*.94,0,1.7,3.72,pedestal+1)
  solid(s*.94,-.77,1.24,1.55,pedestal+tall)
  for(const [y,w,h,d,c] of [[.19,1.81,.4,3.88,0x15191c],[.32,1.79,.31,3.86,0x303639],[.56,1.62,.73,3.38,0x333b3e]])
   ball(c,0,y,0,w,h,d,foot)
  ball(0x303739,0,.86,-.36,1.43,1.2,2.32,foot,0,0,.31)
  for(let j=0;j<5;j++)ball(0x3a4245,s*(-.58+.312*j),.54,1.52-.024*j*j,.41-.036*j,.41-.03*j,.73,foot)
  for(let k of [-1,1])ball(0x171d22,.32*k,.86,.64,1.22,.26,.74,foot,-.59*k,.42*k)
  // Tapered cast legs with asymmetrical cut rims.
  const vertices=[],indices=[]
  for(const [y,r,lean] of [[.66,.66,0],[1.29,.48,0],[1.65,.44,0],[tall-.14,.58,.15],[tall,.6,.15],[tall,.001,0]]){
   for(let i=0;i<20;i++){
    let a=i*pi/10,b=vertices.length/3,n=i===19?b-19:b+1
    vertices.push(s*(y-1)*.1+r*cos(a),y+lean*cos(a),-.78+r*1.22*sin(a))
    if(b>=20)indices.push(b-20,b,n,n,n-20,b-20)
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals()
  obj(geo,0x293236,0,0,0,1,1,1,foot)
 }
 // Reuse the same geometry in the canvas renderer.
 let faces=[],angle
 function soft(list,project,w,h){
  if(Math.hypot(C.position.x,C.position.z)>155)return
  if(angle!==shoe.rotation.z){
   angle=shoe.rotation.z;faces=[]
   for(const root of [plinth,sign]){
    root.updateMatrixWorld(true)
    root.traverse(m=>{
     if(!m.isMesh)return
     const pos=m.geometry.attributes.position,ix=m.geometry.index?.array
     const v=Array.from({length:pos.count},(_,i)=>new T.Vector3().fromBufferAttribute(pos,i).applyMatrix4(m.matrixWorld))
     for(let i=0;i<(ix?.length||pos.count);i+=3){
      const tri=[0,1,2].map(j=>v[ix?ix[i+j]:i+j]),[a,b,c]=tri
      const normal=b.clone().sub(a).cross(c.clone().sub(a)).normalize()
      const color=m.material.color.clone().multiplyScalar(.54+Math.max(0,.65*normal.y+.46*normal.z-.4*normal.x)).getStyle()
      faces.push([tri,color])
     }
    })
   }
  }
  for(const [tri,c] of faces){
   const verts=tri.map(v=>project(v.x,v.z,v.y)),[a,b,d]=verts
   if((b[0]-a[0])*(d[1]-a[1])>=(d[0]-a[0])*(b[1]-a[1]))continue
   if(verts.some(v=>v[2]<.1)||verts.every(v=>v[0]<0)||verts.every(v=>v[0]>w)||verts.every(v=>v[1]<0)||verts.every(v=>v[1]>h))continue
   list.push([(a[2]+b[2]+d[2])/3,{verts,c}])
  }
 }
 return {home,shoe,sign,plinth,pedestal,soft}
}
