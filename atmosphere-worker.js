// Periodic density field in a 2048 x 320 x 2048 m cloud deck.
// Integrate sunlight through the field first, then integrate the view rays.
const N=128,L=24,K=N*N,vol=new Float32Array(K*L),light=new Float32Array(K*L)
let seed=23182
function random(){return (seed=seed*16807%2147483647)/2147483647}
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>x*x*(3-2*x)
for(let octave=0;octave<5;octave++){
 const n=8<<octave,r=n*n,step=n/128,weight=[.56,.25,.118,.052,.02][octave]
 let grid=Float32Array.from({length:r*(Math.ceil(L*step)+2)},random)
 for(let y=0;y<L;y++)for(let z=0;z<N;z++)for(let x=0;x<N;x++){
  let X=x*step,Y=y*step,Z=z*step,i=X|0,j=Y|0,k=Z|0
  let u=smooth(X-i),v=smooth(Y-j),w=smooth(Z-k),a=k*n+j*r,b=((k+1)%n)*n+j*r,h=(i+1)%n
  let p=(grid[a+i]*(1-u)+grid[a+h]*u)*(1-w)+(grid[b+i]*(1-u)+grid[b+h]*u)*w
  a+=r;b+=r
  let q=(grid[a+i]*(1-u)+grid[a+h]*u)*(1-w)+(grid[b+i]*(1-u)+grid[b+h]*u)*w
  vol[y*K+z*N+x]+=weight*(p*(1-v)+q*v)
 }
}
for(let y=0;y<L;y++)for(let i=0;i<K;i++){
 let f=y/(L-1),k=y*K+i
 vol[k]=clamp((vol[k]-.518-.21*Math.pow(Math.abs(2*f-.76),3))*7)*smooth(clamp(f*9))*smooth(clamp((1-f)*5))
}
let old=-1
function render({x,y,z,time,dusk,width:W}){
 let H=W/4,data=new Uint8ClampedArray(W*H*4)
 const sy=dusk?.108:.395,az=dusk?-.32:.62,sx=Math.sin(az)*Math.sqrt(1-sy*sy),sz=-Math.cos(az)*Math.sqrt(1-sy*sy)
 if(old!==dusk){
 for(let j=0;j<L;j++)for(let k=0;k<N;k++)for(let i=0;i<N;i++){
  let n=j*K+k*N+i;if(vol[n]===0)continue
  let tau=0
  for(let m=1;m<=11&&j+m*sy<L;m++){
   let q=((j+m*sy)|0)*K+((k+Math.round(sz*m))&127)*N+((i+Math.round(sx*m))&127)
   tau+=vol[q]
  }
  light[n]=Math.exp(-tau*.72)
 }
 old=dusk
 }
 let dx=new Float32Array(W),dz=new Float32Array(W)
 for(let i=0;i<W;i++){let angle=(i/W-.5)*2*Math.PI;dx[i]=Math.sin(angle);dz[i]=-Math.cos(angle)}
 for(let row=0;row<H;row++){
 let elevation=(1-row/H)*1.5707963,up=Math.sin(elevation),horizontal=Math.cos(elevation)
 let column=1/Math.max(.066,up+.034),fog=Math.exp(-up*10)
 let r=1-Math.exp(-.093*column),g=1-Math.exp(-.239*column),b=1-Math.exp(-.51*column)
 for(let i=0;i<W;i++){
 let u=dx[i]*horizontal,v=dz[i]*horizontal,mu=u*sx+up*sy+v*sz
 // Rayleigh phase and Henyey-Greenstein forward lobe
 let ray=.81+.19*mu*mu,mie=.014*(1-.76*.76)/Math.pow(Math.max(.01,1+.76*.76-1.52*mu),1.5)
 let red=r*ray+mie+.15*fog,green=g*ray+mie+.05*fog,blue=b*ray+mie
 if(dusk){
 let warm=Math.exp(-up*4.5)*(.67+.33*mu)
 red=.05+.17*r+warm*1.1+mie*2;green=.05+.25*g+.26*warm+mie;blue=.11+.34*b+.055*warm+mie*.45
 }
 let disc=clamp((mu-.99978)*12000)
 red+=disc*3;green+=disc*2;blue+=disc*1.1
 let trans=1,cr=0,cg=0,cb=0
 if(up>.024){
 let samples=up<.36?2:1,dist=(324-y)/up,step=13.33/up/samples,px=(x+time*3+dist*u)/16,pz=(z+dist*v+time*.88)/16
 for(let jj=0;jj<L*samples&&trans>.016;jj++,px+=u*step/16,pz+=v*step/16){
 let j=(jj/samples)|0
 let ix=Math.floor(px),iz=Math.floor(pz),fx=px-ix,fz=pz-iz
 let a=j*K+(iz&127)*N,c=j*K+((iz+1)&127)*N,A=a+(ix&127),B=a+((ix+1)&127),D=c+(ix&127),E=c+((ix+1)&127)
 let p0=(1-fx)*(1-fz),p1=fx*(1-fz),p2=(1-fx)*fz,p3=fx*fz
 let density=vol[A]*p0+vol[B]*p1+vol[D]*p2+vol[E]*p3
 if(density<.004)continue
 let direct=light[A]*p0+light[B]*p1+light[D]*p2+light[E]*p3
 let alpha=1-Math.exp(-density*step*.048),weight=trans*alpha
 let ambient=.30+j*.016,lum=direct*(.87+mie*1.5)
 cr+=weight*(dusk?.48*ambient+1.18*lum:ambient+lum)
 cg+=weight*(dusk?.42*ambient+.55*lum:ambient+.04+.98*lum)
 cb+=weight*(dusk?.66*ambient+.30*lum:ambient+.115+.91*lum)
 trans*=1-alpha
 }
 }
 let haze=smooth(clamp((up-.024)*6)),f=1-haze*(1-trans),idx=4*(row*W+i)
 data[idx]=255*Math.sqrt(red*f+cr*haze)
 data[idx+1]=255*Math.sqrt(green*f+cg*haze)
 data[idx+2]=255*Math.sqrt(blue*f+cb*haze)
 data[idx+3]=255
 }
 }
 return data
}
// Offload integration of optical depth through the 3D density grid when available.
async function initCompute(){
 if(!navigator.gpu)return
 const adapter=await navigator.gpu.requestAdapter()
 if(!adapter)return
 const dev=await adapter.requestDevice(),size=vol.byteLength
 const make=(usage,n=size)=>dev.createBuffer({size:n,usage})
 const input=make(GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST)
 const output=make(GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC)
 const params=make(GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST,16)
 const read=make(GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST)
 dev.queue.writeBuffer(input,0,vol)
 const module=dev.createShaderModule({code:`
 @group(0) @binding(0) var<storage,read> density:array<f32>;
 @group(0) @binding(1) var<storage,read_write> result:array<f32>;
 @group(0) @binding(2) var<uniform> sun:vec4f;
 @compute @workgroup_size(64)
 fn main(@builtin(global_invocation_id) id:vec3u){
  let n=id.x;
  let p=vec3f(f32(n%128u),f32(n/16384u),f32((n/128u)%128u));
  var tau=0.;
  for(var j=1;j<=11;j++){
   let q=p+sun.xyz*f32(j);if(q.y>=24.){break;}
   let k=u32(q.y)*16384u+u32(i32(round(q.z))&127)*128u+u32(i32(round(q.x))&127);
   tau+=density[k];
  }
  result[n]=exp(-tau*.72);
 }`})
 const pipe=await dev.createComputePipelineAsync({layout:'auto',compute:{module,entryPoint:'main'}})
 const group=dev.createBindGroup({layout:pipe.getBindGroupLayout(0),entries:[input,output,params].map((buffer,binding)=>({binding,resource:{buffer}}))})
 return async dusk=>{
  const h=dusk?.108:.395,a=dusk?-.32:.62,r=Math.sqrt(1-h*h)
  dev.queue.writeBuffer(params,0,new Float32Array([Math.sin(a)*r,h,-Math.cos(a)*r,0]))
  const cmd=dev.createCommandEncoder(),pass=cmd.beginComputePass()
  pass.setPipeline(pipe);pass.setBindGroup(0,group);pass.dispatchWorkgroups(vol.length/64);pass.end()
  cmd.copyBufferToBuffer(output,0,read,0,size);dev.queue.submit([cmd.finish()])
  await read.mapAsync(GPUMapMode.READ);light.set(new Float32Array(read.getMappedRange()));read.unmap()
  old=dusk
 }
}
let compute
initCompute().then(fn=>{compute=fn;if(fn)old=-1}).catch(()=>{})
onmessage=async e=>{
 if(compute&&old!==e.data.dusk)try{await compute(e.data.dusk)}catch{compute=null;old=-1}
 const data=render(e.data);postMessage({data,dusk:e.data.dusk},[data.buffer])
}
