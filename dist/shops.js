// Addresses locate a block, not a surveyed parcel. These are illustrated elevations.
const shops=[
 {name:'OLÍMPICA',building:1111,edge:[3.58,45.06,31.67,44.41],address:'Cra. 8 · 15-53',color:'#104495'},
 {name:'ara',building:2588,edge:[-170.82,-55.88,-155.22,-55],address:'Cra. 7 · 17-54',color:'#ec5120'}
]
function fronts(g){
 for(let i=0;i<2;i++){
  let s=shops[i]
  g.save();g.translate(0,2508+i*320)
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  rect(0,0,1254,320,'#dad6ce')
  for(let x=0;x<1254;x+=14)rect(x,0,1,320,'#a4a398')
  rect(0,10,1254,105,s.color);rect(0,103,1254,11,i?'#ffcb25':'#e9343e')
  rect(0,115,1254,12,'#554e47');rect(0,127,1254,8,'#aaa59e')
  for(let x=45;x<1200;x+=105){
   rect(x,135,100,176,'#324446');rect(x+4,139,92,95,'#53666b')
   rect(x+9,144,82,4,'#f8edd9');rect(x+4,152,92,5,'#879396')
   for(let j=0;j<4;j++){
    rect(x+7,218+j*22,85,3,'#c8beb3')
    for(let k=0;k<9;k++)rect(x+7+k*9,206+j*22,7,11,['#c68756','#c9bc7f','#918a65','#915852'][(k+j)%4])
   }
   rect(x+1,136,98,174,'#49687762');rect(x,200,100,8,s.color)
  }
  for(let x of [140,350,878,1088]){rect(x,132,20,187,'#eee9d9');rect(x,278,20,41,s.color)}
  rect(514,140,212,178,'#162423');rect(520,148,94,166,'#58767e88');rect(626,148,94,166,'#58767e88')
  rect(520,210,200,12,s.color);rect(0,312,1254,8,'#655d53')
  g.fillStyle='white';g.textAlign='center';g.font=i?'italic 1000 105px system-ui':'italic 900 80px system-ui'
  g.fillText(s.name,627,88)
  g.font='bold 23px system-ui';g.fillText(i?'TIENDAS':'SUPERTIENDAS',221,68);g.fillText('ENTRADA',620,179)
  g.restore()
 }
}
function shopFor(x,z,X,Z){
 return shops.findIndex(({edge:[a,b,c,d]})=>Math.min(Math.hypot(x-a,z-b,X-c,Z-d),Math.hypot(X-a,Z-b,x-c,z-d))<.05)
}
function shopDetails(){
 for(let {edge:[x,z,X,Z],color} of shops){
  const len=Math.hypot(X-x,Z-z),a=(X-x)/len,b=(Z-z)/len,s=z>0?-1:1
  const put=(u,h,d,w,H,D,c)=>box(c,x+a*u-b*d*s,h,z+b*u+a*d*s,w,H,D,null,0,-Math.atan2(b,a))
  put(len/2,3.49,.65,len,.12,1.52,color)
  put(len/2,.12,.81,len,.19,1.75,0xc7bfb2)
  for(let u of [.25,len-.25])put(u,1.78,1.26,.18,3.4,.18,0xe2dac8)
  for(let u=1;u<len;u+=2.5)if(Math.abs(u-len/2)>2)put(u,.58,1.48,.13,.84,.13,0xf8b630)
 }
}
function reliableTexture(loader,path,ready){
 let attempts=0
 const failed=()=>{
  const ms=Math.min(45000,1400*2**attempts++)
  setTimeout(()=>loader.load(path,other=>{tex.image=other.image;tex.needsUpdate=true;ready?.(tex)},undefined,failed),ms)
 }
 const tex=loader.load(path,ready,undefined,failed)
 return tex
}
