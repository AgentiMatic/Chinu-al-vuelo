// Split footprint geometry by locality, retaining the facade atlas and independent collision grid.
function partition(geo,mat){
 let cache=new Map(),P=geo.attributes.position
 for(let i=0;i<P.count;i+=3){
  const id=Math.floor(P.getX(i)/155)*1000+Math.floor(P.getZ(i)/155)
  if(!cache.has(id))cache.set(id,[])
  cache.get(id).push(i)
 }
 for(let list of cache.values()){
  const g=new T.BufferGeometry()
  for(let [key,attr] of Object.entries(geo.attributes)){
   const n=attr.itemSize,arr=new Float32Array(list.length*3*n)
   list.forEach((i,j)=>arr.set(attr.array.subarray(i*n,(i+3)*n),j*3*n))
   g.setAttribute(key,new T.BufferAttribute(arr,n))
  }
  g.computeBoundingSphere()
  let m=new T.Mesh(g,mat);m.castShadow=m.receiveShadow=true;S.add(m)
 }
 geo.dispose()
}
function cinema(){
 if(!R.isWebGLRenderer)return ()=>R.render(S,C)
 palms()
 const mobile=matchMedia('(pointer:coarse)').matches
 R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.94
 R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap
 sun.castShadow=true;S.add(sun.target)
 sun.shadow.mapSize.setScalar(mobile?1024:2048)
 Object.assign(sun.shadow.camera,{left:-53,right:53,top:53,bottom:-53,near:.5,far:290})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.042;sun.shadow.bias=-.00018
 bird.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true})
 const enabled=R.extensions.has('EXT_color_buffer_float')
 const opt={type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter}
 const rt=new T.WebGLRenderTarget(1,1,{...opt,depthTexture:new T.DepthTexture(1,1)})
 let prev=new T.WebGLRenderTarget(1,1,{...opt,depthBuffer:false}),next=prev.clone()
 const view=new T.OrthographicCamera(-1,1,1,-1,0,1),screen=new T.Scene()
 const vertexShader='varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}'
 const uniforms={img:{value:rt.texture},dep:{value:rt.depthTexture},oldFrame:{value:null},pixel:{value:new T.Vector2()},proj:{value:C.projectionMatrix},inverseProj:{value:C.projectionMatrixInverse},blend:{value:0},cut:{value:0},quality:{value:mobile?0:1}}
 const effects=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader:`
 varying vec2 st;
 uniform sampler2D img,dep,oldFrame;
 uniform vec2 pixel;
 uniform mat4 proj,inverseProj;
 uniform float blend,cut,quality;
 vec3 pointAt(vec2 at){
   vec4 q=inverseProj*vec4(at*2.-1.,texture2D(dep,at).r*2.-1.,1.);
   return q.xyz/q.w;
 }
 void main(){
  vec3 pos=pointAt(st),n=normalize(cross(dFdx(pos),dFdy(pos))+vec3(0.,0.,1e-9));
  float d=-pos.z;
  vec3 col=texture2D(img,st).rgb;
  if(d<102.){
   float ao=0.;vec3 bounce=vec3(0.);
   for(int i=0;i<8;i++){
    if(i>=4&&quality<.5)break;
    float k=(float(i)+.5)*(quality<.5?2.:1.);
    vec2 delta=vec2(cos(k*2.4),sin(k*2.4))*pixel*k*clamp(16./d,1.,5.);
    vec3 v=pointAt(st+delta)-pos;
    float w=max(0.,dot(n,v)/max(.001,length(v))-.09)*(1.-smoothstep(.04,1.5,length(v)));
    ao+=w;bounce+=texture2D(img,st+delta).rgb*w;
   }
   if(quality<.5){ao*=2.;bounce*=2.;}
   col*=1.-.094*ao;
   col+=min(bounce,vec3(3.))*.024;
   if(quality>.5 && d<24. && dot(n,normalize(-pos))<.5){
    vec3 dir=reflect(normalize(pos),n);
    for(int j=1;j<=10;j++){
     vec3 q=pos+dir*float(j*j)*.09;
     vec4 clip=proj*vec4(q,1.);
     vec2 uv=clip.xy/clip.w*.5+.5;
     if(clip.w<=0.||any(lessThan(uv,vec2(.01)))||any(greaterThan(uv,vec2(.99))))break;
     float gap=pointAt(uv).z-q.z;
     if(gap>.025&&gap<.18){col=mix(col,texture2D(img,uv).rgb,.048);break;}
    }
   }
  }
  if(cut>.5&&d>5.){
   vec3 sum=vec3(0.);
   for(int j=0;j<9;j++){float a=float(j)*2.4;sum+=texture2D(img,st+pixel*vec2(cos(a),sin(a))*sqrt(float(j))*1.65).rgb;}
   col=mix(col,sum/9.,smoothstep(5.,14.,d));
  }
  vec3 hist=texture2D(oldFrame,st).rgb;
  gl_FragColor=vec4(mix(col,clamp(hist,col-.058,col+.058),blend),1.);
 }`})
 const finish=new T.ShaderMaterial({uniforms:{frame:{value:null}},vertexShader,fragmentShader:`
 varying vec2 st;uniform sampler2D frame;
 void main(){
  gl_FragColor=texture2D(frame,st);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`})
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),effects);screen.add(quad)
 let shadowTime=-Infinity,shadowX=0,shadowZ=0
 let last=new T.Matrix4(),frame=0,dim=new T.Vector2()
 const jitter=[[.125,-.375],[-.125,.375],[.375,.125],[-.375,-.125]]
 return ()=>{
  let moved=[landmark.sign,landmark.plinth,bird,shadow,...drops,...spots]
  let groundY=riseAt(C.position.x,C.position.z)
  C.position.y+=groundY;C.updateMatrixWorld()
  for(let m of moved)m.position.y+=riseAt(m.position.x,m.position.z)
  let az=weather.dusk?-.32:.62,h=weather.dusk?.108:.395
  sun.target.position.set(Math.round(p.x),Math.round(riseAt(p.x,p.z)),Math.round(p.z))
  sun.position.set(sin(az)*Math.sqrt(1-h*h),h,-cos(az)*Math.sqrt(1-h*h)).multiplyScalar(138).add(sun.target.position)
  city.update();localScan.update()
  const light=world.quality===1&&(mobile||Math.abs(speed)>8||qualityScale<1)
  uniforms.quality.value=light?0:1
  R.shadowMap.autoUpdate=!light
  if(light&&(t<shadowTime||t-shadowTime>=1/32||Math.abs(p.x-shadowX)+Math.abs(p.z-shadowZ)>2)){
   R.shadowMap.needsUpdate=true;shadowTime=t;shadowX=p.x;shadowZ=p.z
  }
  if(!enabled||world.quality===0)R.render(S,C)
  else{
   R.getDrawingBufferSize(dim)
   if(rt.width!==dim.x||rt.height!==dim.y){
    for(let buf of [rt,prev,next])buf.setSize(dim.x,dim.y)
    uniforms.pixel.value.set(1/dim.x,1/dim.y);frame=0
   }
   let still=C.matrixWorld.equals(last)
   last.copy(C.matrixWorld)
   if(still){let [u,v]=jitter[frame%4];C.setViewOffset(dim.x,dim.y,u,v,dim.x,dim.y)}
   R.setRenderTarget(rt);R.render(S,C)
   uniforms.oldFrame.value=prev.texture;uniforms.blend.value=still&&frame>0?.65:0;uniforms.cut.value=+crowd.cut
   quad.material=effects;R.setRenderTarget(next);R.render(screen,view)
   finish.uniforms.frame.value=next.texture;quad.material=finish;R.setRenderTarget(null);R.render(screen,view)
   ;[prev,next]=[next,prev];frame++
   if(still)C.clearViewOffset()
  }
  for(let m of moved)m.position.y-=riseAt(m.position.x,m.position.z)
  C.position.y-=groundY
 }
}
function palms(){
 const pos=[],colors=[]
 const tri=(u,v,w,c)=>{pos.push(...u,...v,...w);for(let i=0;i<3;i++)colors.push(...new T.Color(c).toArray())}
 for(let [x,z] of [[-25,15],[23,16],[-25,-19],[22,-17],[-25,-36],[22,-37]]){
  let y=riseAt(x,z),H=9.5+1.42*sin(8*x+z)
  const trunk=f=>[x+f*f*.68,y+H*f,z+Math.sin(f*3)*.22]
  for(let k=0;k<48;k++){
   let point=(i,j)=>{let [a,b,c]=trunk(i/48),r=.145+.125*(1-i/48)**3+.017*(i%2);return [a+r*sin(j*pi/6),b,c+r*cos(j*pi/6)]}
   for(let j=0;j<12;j++){
    let A=point(k,j),B=point(k,j+1),D=point(k+1,j),E=point(k+1,j+1),c=k%2?0x79644e:0x9b876f
    tri(A,B,D,c);tri(B,D,E,c)
   }
  }
  for(let i=0;i<23;i++){
   let a=i*2.4+x,r=3.6-.067*i,up=1.7+i*.15
   function pt(f,w=0,drop=0){
    let [X,Y,Z]=trunk(1)
    return [X+r*f*cos(a)-w*sin(a),Y+up*f-3.4*f*f-drop,Z+r*f*sin(a)+w*cos(a)]
   }
   for(let k=0;k<25;k++){
    let f=k/25,l=.52*Math.pow(sin(pi*f),.65)
    for(let s of [-1,1]){
     let p=pt(f+.09,s*l,.6*l),q=pt(f+.12,s*l*.92,.71*l),A=pt(f),B=pt(f+.045)
     let c=[0x476527,0x658438,0x354f22,0x819748][(i+k)%4]
     tri(A,B,p,c);tri(p,B,q,c);tri(A,B,pt(f+.03,s*.04),0x688535)
    }
   }
  }
 }
 let g=new T.BufferGeometry()
 for(let [n,v] of [['position',pos],['color',colors]])g.setAttribute(n,new T.Float32BufferAttribute(v,3))
 g.computeVertexNormals()
 let m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.94}))
 m.receiveShadow=m.castShadow=true;S.add(m)
}
