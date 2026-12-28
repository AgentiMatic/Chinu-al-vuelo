function localGeo(x,z){return [-.412*x-.9112*(z+35),.9112*x-.412*(z+35)]}
function coords(x,z){
 let [e,s]=localGeo(x,z)
 return [-75.39894105+e/109930,9.10434205-s/110600]
}
function altitude(x,z){
 let [lon,lat]=coords(x,z),i=Math.max(0,Math.min(149.999,(lon-dem.lon)/dem.step)),j=Math.max(0,Math.min(149.999,(dem.lat-lat)/dem.step))
 let u=i|0,v=j|0,A=dem.z[v],B=dem.z[v+1]
 return ((A[u]*(1-i+u)+A[u+1]*(i-u))*(1-j+v)+(B[u]*(1-i+u)+B[u+1]*(i-u))*(j-v))*.01
}
const baseHeight=altitude(0,0)
function riseAt(x,z){return altitude(x,z)-baseHeight}
