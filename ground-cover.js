// The same world-space paths generate both the software surface and the GPU material mask.
// R: raised pavement, G: natural surface, B: brick when paved, grass when unpaved.
function groundCover(g,mask,cx,cz,radius,{gravel,grass,stone,brick}){
 function fill(path,material,code){
  g.fillStyle=material;g.fill(path);mask.fillStyle=code;mask.fill(path)
 }
 function line(path,w,material,code){
  for(let pen of [g,mask]){
   pen.lineWidth=w;pen.lineCap='round';pen.lineJoin='round'
   pen.strokeStyle=pen===g?material:code;pen.stroke(path)
  }
 }
 const turf='#0ff',dust='#0f0',paved='#f00',clay='#f0f'
 const base=new Path2D();base.rect(cx-radius,cz-radius,2*radius,2*radius)
 fill(base,gravel,dust)
 function bed(x,z,w,h,a=0){
  let shape=new Path2D()
  for(let j=0;j<36;j++){
   const t=j*pi/18,r=1+.068*sin(3*t+x)+.051*cos(7*t+z)+.03*sin(11*t)
   let X=w*cos(t)*r,Z=h*sin(t)*r
   shape.lineTo(x+X*cos(a)-Z*sin(a),z+X*sin(a)+Z*cos(a))
  }
  shape.closePath();fill(shape,grass,turf)
 }
 for(let [name,points] of parks){
  let q=new Path2D()
  for(let [x,z] of points)q.lineTo(x,z)
  q.closePath();fill(q,grass,turf)
 }
 for(let [x,z,h,r] of crowns){
  if(Math.abs(x-cx)>radius+9||Math.abs(z-cz)>radius+9)continue
  bed(x,z,r*.73,r*.58,h)
 }
 if(Math.abs(cx)>radius+42||cz>radius+43||cz< -radius-112)return
 // Approximate plaza limits and garden islands from the IGAC orthophoto.
 let apron=new Path2D()
 apron.moveTo(-35,-39);apron.lineTo(33,-39);apron.lineTo(32,33);apron.lineTo(-35,35);apron.closePath()
 fill(apron,stone,paved)
 for(let x of [-1,1])for(let z of [-1,1]){
  let plot=new Path2D(),u=x>0?28:-31,v=z>0?29:-29
  plot.roundRect(Math.min(3*x,u),Math.min(3*z,v),Math.abs(u-3*x),Math.abs(v-3*z),3.3)
  fill(plot,grass,turf)
  line(plot,.25,'#cbbda8',paved)
 }
 function path(points,width,material=brick,kind=clay){
  let q=new Path2D()
  for(let p of points)q.lineTo(...p)
  line(q,width+.38,'#635747',paved);line(q,width+.28,'#d5c6af',paved);line(q,width,material,kind)
 }
 path([[0,-39],[0,34]],4.5)
 path([[-35,0],[32,0]],4)
 for(let z of [-29,-18,-8,9,18,28])path([[-31,z],[29,z]],z===28?3.9:2.35,stone,paved)
 for(let x of [-23,-13,-5,5,16,25])path([[x,-30],[x,30]],2.25,stone,paved)
 for(let [x,z,r] of [[0,0,8],[-14,17,6.6],[20,-27,4.4]]){
  let ring=new Path2D();ring.arc(x,z,r,0,pi*2)
  fill(ring,brick,clay);line(ring,.4,'#e1d3bb',paved)
  let inner=new Path2D();inner.arc(x,z,r-1.6,0,pi*2)
  line(inner,.15,'#dfccb0',paved)
 }
 // Low circular lawn in front of the sign, with an exposed aggregate border.
 const lawn=new Path2D();lawn.ellipse(.35,5.55,6.15,3.1,0,0,pi*2)
 fill(lawn,grass,turf);line(lawn,.72,stone,paved);line(lawn,.13,'#ede6d8',paved)
 path([[-4,-39],[-7,-87]],24)
 path([[17,-41],[17,-83]],5)
 path([[10,-60],[31,-60]],4)
 path([[-24,-41],[-26,-82]],3.1)
 let court=new Path2D();court.arc(17,-60,6.5,0,pi*2);fill(court,stone,paved);line(court,1.8,brick,clay)
}
