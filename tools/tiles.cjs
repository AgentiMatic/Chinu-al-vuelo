const {blocks,roads,terrain,T,baseHeight,riseAt}=require('./scene.cjs'),fs=require('fs')
const {Cartesian3,Transforms,Matrix4}=window.GeoKit
const east=Transforms.eastNorthUpToFixedFrame(Cartesian3.fromDegrees(-75.39894105,9.10434205,baseHeight+.59))
const rot=new Matrix4(-.412,.9112,0,0,-.9112,-.412,0,0,0,0,1,0,0,0,0,1)
const transform=Array.from(Matrix4.multiply(east,rot,new Matrix4()))
let tiles=new Map,seed=713,random=()=>((seed=seed*16807%2147483647)/2147483647),pick=a=>a[Math.floor(random()*a.length)]
let active,tx,tz,cs,sn
function anchor(x,z,dx,dz){
 let k=Math.floor(x/160)+'_'+Math.floor(z/160)
 if(!tiles.has(k))tiles.set(k,{p:[],c:[],f:[],props:[]})
 active=tiles.get(k);tx=x;tz=z;cs=dx;sn=dz
}
const black=0x25282a,light=0xe1d6bb,zinc=0x888e89
function add(x,y,z,color){
 let X=tx+cs*x-sn*z,Z=tz+sn*x+cs*z
 active.p.push(X,y+riseAt(X,Z),Z+35);active.c.push(...new T.Color(color).toArray())
}
function box(x,y,z,w,h,d,c,slant=0){
 let start=active.p.length/3,F=active.f
 for(let k=0;k<8;k++)add(x+((k&1)-.5)*w,y+((k>>1&1)-.5)*h+((k>>2)-.5)*slant,z+((k>>2)-.5)*d,c)
 for(let [a,b,e,f] of [[0,2,3,1],[4,5,7,6],[0,4,6,2],[1,3,7,5],[2,6,7,3],[0,1,5,4]])F.push(start+a,start+b,start+e,start+a,start+e,start+f)
}
function wheel(x,y,z,r,w,c){
 let start=active.p.length/3
 for(let i=0;i<16;i++){
  let a=i*Math.PI/8
  for(let s of [-1,1])add(x+r*Math.cos(a),y+r*Math.sin(a),z+w*s*.5,c)
  let j=start+i*2,k=start+(i+1)%16*2
  active.f.push(j,k,k+1,j,k+1,j+1)
  if(i>0&&i<15)active.f.push(start,k,j,start+1,j+1,k+1)
 }
}
const streets=[]
for(let [,w,path] of roads)for(let j=1;j<path.length;j++){
 let [x,z]=path[j-1],[u,v]=path[j],l=Math.hypot(u-x,v-z)
 if(l>1)streets.push([x,z,(u-x)/l,(v-z)/l,l,w])
}
function front(X,Z,nx,nz){
 for(let [x,z,a,b,l,w] of streets){
  let dx=x-X,dz=z-Z,k=Math.max(0,Math.min(l,-dx*a-dz*b))
  dx+=k*a;dz+=k*b
  if(dx*nx+dz*nz>.73*Math.hypot(dx,dz)&&Math.hypot(dx,dz)<w*.5+11)return true
 }
}
const frames=[.19,.18,0,.21,0,0,.18,0,.18,0,.195,0,0,.21,.18,0]
for(let b of blocks)for(let panels of b.wall)for(let [x,z,u,v,L,H,U,V] of panels){
 let len=Math.hypot(u-x,v-z),a=(u-x)/len,d=(v-z)/len,X=(x+u)/2,Z=(z+v)/2
 if(len<3.7||!front(X,Z,-d,a)||terrain(X-d*.72,Z+a*.72)>.5)continue
 anchor(X,Z,a,d)
 let id=Math.floor(U*2)+2*Math.floor(V*8),h=H-L
 let trim=pick([0xf1e7ce,0x9a6747,0x543d35,0xebeae2,0x356364]),metal=pick([black,light,0x5a605b])
 let shop=id===2||id===9||id===12
 box(0,L+.115,.24,len,.22,.55,0xa69c89)
 box(0,H-.14,.08,len,.13,.2,trim)
 box(-len*.47,L+h*.49,.056,.145,h*.98,.14,trim)
 if(L>0&&random()<.55){
  box(0,L,.52,len,.16,1.07,light)
  box(0,L+.96,1,len,.06,.07,metal)
  for(let k=-len/2;k<=len/2;k+=.23)box(k,L+.51,1,.025,.9,.03,metal)
 }else if(!L){
  let depth=shop?1.52:.43+random()*.58
  let c=shop?pick([0x275b56,0xa53920,0xca8e24,0x22577c]):b.tile?0x984424:zinc
  box(0,H-.24,depth*.5,len,.085,depth,c,-.32)
  box(0,H-.47,depth,len,.15,.085,c)
  if(shop){
   for(let s of [-1,1])box(s*len*.45,(H-.47)/2,depth,.073,H-.47,.073,metal)
   for(let i=0;i<16;i+=2)box(((i+.5)/16-.5)*len,H-.23,depth*.5,len/16,.09,depth,light,-.32)
  }else box(-len*.45,H*.49,.15,.075,H,.08,zinc)
 }
 if(frames[id]){
  for(let s of [-1,1]){
   let center=s*len*(.5-frames[id]),w=len*.195
   for(let f of [.32,.8])box(center,L+h*f,.085,w+.09,.085,.185,trim)
   for(let f of [-.5,.5])box(center+w*f,L+h*.56,.05,.065,h*.48,.09,trim)
   if(id!==1&&id!==6&&id!==10){
    for(let i=-3;i<=3;i++)box(center+w*i/8,L+h*.56,.082,.023,h*.48,.035,metal)
    box(center,L+h*.55,.08,w,.03,.04,metal)
   }
  }
  if(!L&&id!==13)for(let s of [-1,1])box(s*len*.105,h*.405,.065,.075,h*.81,.118,trim)
 }
}
const paints=[0xa33025,0x345264,0xf2eee1,0x564843,0x174a79,0xe4a127,0x464d50]
for(let [x,z,a,b,l,w] of streets){
 if(w<5||l<18)continue
 for(let k=8+random()*12;k<l-7;k+=18+random()*33){
  let s=random()>.5?1:-1,e=s*(w*.435-.92),X=x+k*a-b*e,Z=z+k*b+a*e
  if(Math.max(Math.abs(X),Math.abs(Z))>990||terrain(X,Z)>1)continue
  if(streets.some(([u,v,dx,dz,L,W])=>Math.abs(dx*a+dz*b)<.84&&Math.abs((X-u)*dz-(Z-v)*dx)<W/2+2&&(X-u)*dx+(Z-v)*dz>-2&&(X-u)*dx+(Z-v)*dz<L+2))continue
  let type=pick(['moto','moto','taxi','car']),paint=pick(paints)
  anchor(X,Z,s*a,s*b)
  active.props.push([X,Z,s*a,s*b,type,paint].map(q=>typeof q==='number'?+q.toFixed(4):q))
  if(type==='car'){
   box(0,.64,0,4.18,.54,1.76,paint)
   box(-.18,1.03,0,2.7,.34,1.68,0x273642)
   box(-.22,1.28,0,2.27,.27,1.59,0x273642)
   box(-.23,1.445,0,2.31,.094,1.61,paint)
   for(let s of [-1,1]){
    for(let f of [-1,1]){
     wheel(s*1.33,.41,f*.84,.34,.22,black);wheel(s*1.33,.41,f*.84,.22,.23,zinc)
     box(s*2.1,.76,f*.57,.06,.155,.46,s>0?light:0xb22012)
    }
    box(-.25,1.17,s*.84,.103,.56,.07,paint)
    box(.96,1.11,s*.946,.18,.12,.27,paint)
   }
   box(2.12,.55,0,.065,.19,.88,black);box(-2.12,.57,0,.04,.14,.4,0xe9b727)
  }else{
   for(let s of [-1,1]){
    wheel(s*.7,.39,0,.31,.146,black);wheel(s*.7,.39,0,.218,.152,zinc);wheel(s*.7,.39,0,.16,.16,black)
   }
   box(0,.53,0,1.22,.13,.25,zinc);box(.025,.68,0,.54,.38,.32,0x474445)
   box(-.41,.873,0,.92,.155,.36,black);box(.22,.91,0,.55,.295,.42,paint)
   box(.7,.79,0,.09,.78,.11,zinc);box(.7,1.17,0,.08,.055,.73,black)
   box(.75,1.065,0,.15,.17,.225,light);box(-.84,.81,0,.085,.098,.27,0xbe2712)
   for(let s of [-1,1]){box(.69,1.27,s*.29,.025,.19,.025,zinc);box(.69,1.385,s*.29,.07,.08,.13,black)}
   if(type==='taxi'){
    for(let s of [-1,1])for(let x of [-.89,.41])box(x,1.31,s*.34,.029,1.12,.036,black)
    box(-.22,1.88,0,1.78,.105,1.05,pick([0xf0ae18,0x253039,0x155b85]))
    box(-.89,1.16,0,.118,.53,.69,black)
   }
  }
 }
}
function write(D,name,{p,c,f,props}){
 let b=new D.MeshBuilder,m=new D.Mesh,enc=new D.Encoder,out=new D.DracoInt8Array
 b.AddFacesToMesh(m,f.length/3,new Uint32Array(f))
 let POSITION=b.AddFloatAttributeToMesh(m,D.POSITION,p.length/3,3,new Float32Array(p))
 let COLOR_0=b.AddFloatAttributeToMesh(m,D.COLOR,p.length/3,3,new Float32Array(c))
 enc.SetAttributeQuantization(D.POSITION,16);enc.SetAttributeQuantization(D.COLOR,8);enc.SetSpeedOptions(7,5)
 let n=enc.EncodeMeshToDracoBuffer(m,out);if(n<=0)throw Error(name)
 let bin=Buffer.alloc((n+3)&~3);for(let i=0;i<n;i++)bin[i]=out.GetValue(i)
 for(let v of [out,b,m,enc])D.destroy(v)
 let min=[1e6,1e6,1e6],max=[-1e6,-1e6,-1e6]
 p.forEach((v,i)=>{let k=i%3;min[k]=Math.min(min[k],v);max[k]=Math.max(max[k],v)})
 let ext='KHR_draco_mesh_compression'
 let data={asset:{version:'2.0'},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0}],extensionsUsed:[ext],extensionsRequired:[ext],
 buffers:[{byteLength:bin.length}],bufferViews:[{buffer:0,byteLength:n}],
 accessors:[{type:'VEC3',componentType:5126,count:p.length/3,min,max},{type:'VEC3',componentType:5126,count:p.length/3},{type:'SCALAR',componentType:5125,count:f.length}],
 meshes:[{primitives:[{attributes:{POSITION:0,COLOR_0:1},indices:2,extensions:{[ext]:{bufferView:0,attributes:{POSITION,COLOR_0}}}}]}]}
 let str=JSON.stringify(data);let json=Buffer.from(str.padEnd((str.length+3)&~3))
 let head=Buffer.from(new Uint32Array([0x46546c67,2,28+json.length+bin.length,json.length,0x4E4F534A]).buffer)
 let uri=name+'.glb'
 fs.writeFileSync('dist/tiles/'+uri,Buffer.concat([head,json,Buffer.from(new Uint32Array([bin.length,0x004E4942]).buffer),bin]))
 let [x,y,z]=min.map((v,i)=>(max[i]+v)/2),[w,h,d]=min.map((v,i)=>(max[i]-v)/2+.1)
 return {boundingVolume:{box:[x,-z,y,w,0,0,0,d,0,0,0,h]},geometricError:0,content:{uri},extras:{props}}
}
require('draco3dgltf').createEncoderModule({}).then(D=>{
 fs.mkdirSync('dist/tiles',{recursive:true})
 let children=Array.from(tiles,([name,v])=>write(D,name,v))
 fs.writeFileSync('dist/tiles/tileset.json',JSON.stringify({asset:{version:'1.1'},geometricError:500,root:{transform,boundingVolume:{box:[0,0,0,1200,0,0,0,1200,0,0,0,100]},geometricError:18,refine:'ADD',children}}))
 console.log(children.length,children.flatMap(a=>a.extras.props).length)
})
