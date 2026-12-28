function paloma(){
 const bird=group(),wings=[],wrists=[],head=group(bird),tail=group(bird)
 const ink=0x222432,ash=0x8791a0
 function surface(parent,U,V,fn){
 let xyz=[],rgb=[],idx=[]
 for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){
 let [x,y,z,c,gain=1]=fn(i/U,j/V),k=xyz.length/3
 xyz.push(x,y,z);rgb.push(...new T.Color(c).multiplyScalar(gain).toArray())
 if(i*j)idx.push(k-U-2,k-1,k,k,k-U-1,k-U-2)
 }
 let geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geom.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geom.setIndex(idx);geom.computeVertexNormals()
 parent.add(new T.Mesh(geom,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.77})))
 }
 function feather(parent,x,y,z,X,Y,Z,r,c,bar=false){
 let L=Math.hypot(X-x,Z-z),a=(Z-z)/L,b=(x-X)/L
 surface(parent,6,12,(u,v)=>{
 let d=(2*u-1),w=r*d*Math.pow(sin(pi*(.09+.91*v)),.37),taper=1-v
 let tint=(1-.21*Math.abs(d))*(u===.5?1.21:1)*(.88+rand()*.22)
 return [x+(X-x)*v+a*w,y+(Y-y)*v+.03*(1-d*d)+.04*sin(pi*v),z+(Z-z)*v+b*w,bar&&v>.69?ink:c,tint]})
 }
 let rings=[[-1.02,.17,.035,.05,0x35414a],[-.91,.15,.21,.2,0x333e4b],[-.76,.11,.265,.29,0x234942],[-.62,.06,.31,.33,0x48415a],[-.43,.02,.37,.365,0x54606d],[-.2,0,.398,.39,0x687685],[.06,0,.38,.36,0x798695],[.35,-.018,.32,.30,0x65717e],[.62,-.04,.265,.19,0x57616f],[.87,-.05,.18,.1,0x3a4151],[1,-.06,.015,.015,ink]]
 surface(bird,44,60,(u,v)=>{
 let f=v*10,i=Math.min(9,Math.floor(f)),a=rings[i],b=rings[i+1],mix=k=>a[k]+(b[k]-a[k])*(f-i),theta=u*2*pi
 return [mix(2)*sin(theta),mix(1)+mix(3)*cos(theta),mix(0),new T.Color(a[4]).lerp(new T.Color(b[4]),f-i),.91+.16*rand()+.035*cos(theta*18)]})
 head.position.set(0,.29,-.88)
 function smooth(parent,c,x,y,z,w,h,d){let m=ball(c,x,y,z,w,h,d,parent);m.material.flatShading=false;return m}
 smooth(head,0x394451,0,.018,-.11,.46,.456,.55)
 smooth(head,0x344d50,0,-.078,.046,.47,.49,.51)
 let beak=obj(new T.ConeGeometry(.5,1,16),0x272328,0,-.027,-.471,.16,.34,.126,head,0,0,-pi/2)
 smooth(head,0xd8d4ca,0,.022,-.36,.142,.083,.17)
 for(let i=-5;i<=5;i++)feather(tail,.034*i,-.10-.001*i*i,.43,.081*i,-.175-.003*i*i,1.65-.012*i*i,.087,0x525d6b,true)
 for(let s of [-1,1]){
 smooth(head,0xd47d35,s*.213,.038,-.181,.044,.103,.108)
 smooth(head,0x110f12,s*.231,.038,-.185,.022,.068,.069)
 smooth(head,0xffffff,s*.241,.052,-.196,.008,.019,.019)
 let arm=group(bird),tip=group(arm);wings.push(arm);wrists.push(tip)
 arm.position.set(s*.24,.10,-.17);tip.position.set(s*1.03,.037,-.215)
 for(let i=0;i<10;i++){
 let f=i/9
 feather(tip,s*(.1-.18*f),-.012*i,.02+.25*f,s*(1.55-1.26*f),-.18+.12*f,.24+1.04*Math.pow(f,.72),.132,i<4?0x343944:0x515963)
 }
 for(let i=0;i<11;i++){let f=i/10
 feather(arm,s*f,.01*f,.05-.2*f,s*(.16+1.1*f),-.12,.97-.025*f,.117,0x697381)}
 for(let row=0;row<4;row++)for(let i=0;i<17;i++){
 let f=i/16,k=row*.164
 feather(arm,s*f*.94,.048+row*.032,-.12-.2*f,s*(.135+f*(1.43-.13*row)),.016+row*.031,.787-k-.29*f,.094,row===0||row===2?0x98a1ae:0x87939f,row===0||row===2)}
 for(let i=0;i<10;i++){let f=i/9
 feather(tip,s*.02,.055,-.076,s*(1.13-.88*f),-.01,.22+.53*f,.093,0x566372)}
 smooth(arm,0x8994a4,s*.53,.128,-.123,1.3,.16,.43).rotation.y=s*.18
 for(let i=0;i<3;i++)smooth(bird,0xae6158,s*(.13+i*.031),-.29,.465,.037,.055,.31)
 }
 function pose(phase,land,glide,turn){
 let lift=land?-.98:glide?.14+.068*sin(phase):.18+.59*sin(phase)
 wings.forEach((arm,i)=>{let s=i?1:-1;arm.rotation.order='YXZ';arm.rotation.z=s*lift;arm.rotation.y=-s*(land?1.2:.04);wrists[i].rotation.z=s*(land?.48:glide?-.15:-.28*cos(phase));wrists[i].rotation.y=-s*(land?1.65:glide?.04:.14+.1*sin(phase))})
 head.rotation.y=-turn*.46+.11*sin(t*1.85);head.rotation.x=land?.39:.09;tail.rotation.x=land?.15:-.07+.06*sin(phase)
 }
 return {bird,pose}
}
