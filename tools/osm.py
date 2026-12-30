from osgeo import ogr
import json,sys,math
# Refresh from Overpass using the query in overpass.ql. Run on the original footprints.
s=open("dist/homes.js").read()
homes=json.JSONDecoder().raw_decode(s.split('const homes=')[1])[0]
def point(q):
 e=(q['lon']+75.39894105)*109930
 d=(9.10434205-q['lat'])*110600
 return [round(.412*e-.9112*d,2),round(-.9112*e-.412*d-35,2)]
def poly(a):
 return ogr.CreateGeometryFromJson(json.dumps(dict(type='Polygon',coordinates=[a+[a[0]]]))).Buffer(0)
j=json.load(open(sys.argv[1]))
b=[];roads=[];parks=[]
for way in j['elements']:
 t=way['tags'];a=list(map(point,way['geometry']))
 if 'building' in t and a[0]==a[-1] and t['building']!='roof':
  a=a[:-1]
  if max(max(map(abs,q)) for q in a)<1070 and poly(a).Area()>9:b.append(a)
 if 'highway' in t:roads.append([t.get('name',''),a,t.get('surface',''),t['highway']])
 if t.get('leisure')=='park':parks.append([t.get('name',''),a])
layer=ogr.GetDriverByName('Memory').CreateDataSource('mem')
idx=layer.CreateLayer('outlines')
for a in b:
 f=ogr.Feature(idx.GetLayerDefn());f.SetGeometry(poly(a));idx.CreateFeature(f)
keep=[]
for a in homes:
 h=poly(a);idx.SetSpatialFilter(h)
 if not any(h.Intersection(f.GetGeometryRef()).Area()>.19*min(h.Area(),f.GetGeometryRef().Area()) for f in idx):keep.append(a)
print('OSM',len(b),len(roads),len(parks),'other',len(keep))
open('dist/updated.js','w').write('const survey='+json.dumps(dict(osm=len(b),date=j['osm3s']['timestamp_osm_base'][:10],roads=roads,parks=parks),separators=(',',':'))+''';
for(const [name,points,surface,kind] of survey.roads){
 const [x,z]=points[0],end=points.at(-1)
 let r=roads.find(r=>Math.hypot(r[2][0][0]-x,r[2][0][1]-z)<.75&&Math.hypot(r[2].at(-1)[0]-end[0],r[2].at(-1)[1]-end[1])<.75)
 if(!r){
  if(['path','footway','steps','cycleway'].includes(kind))continue
  // Keep each continuous in-bounds portion, including crossings with both ends outside.
  if(points.some(q=>Math.max(...q.map(Math.abs))>1040)){
   let run
   for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],dx=points[i][0]-x,dz=points[i][1]-z
    let lo=0,hi=1
    for(const [v,d] of [[x,dx],[z,dz]]){
     if(!d){if(Math.abs(v)>1040)hi=-1;continue}
     const a=(-1040-v)/d,b=(1040-v)/d
     lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b))
    }
    if(hi<=lo){run=null;continue}
    if(!run||lo>0){
     run=[[x+lo*dx,z+lo*dz]]
     roads.push([name,kind==='service'?4:kind==='trunk'?9:6,run,surface])
    }
    run.push([x+hi*dx,z+hi*dz])
    if(hi<1)run=null
   }
   continue
  }
  r=[name,kind==='service'?4:6,points];roads.push(r)
 }
 r[2]=points;r[3]=surface
}
for(let [name,points] of survey.parks){
 let r=parks.find(r=>name&&r[0]===name)
 if(r)r[1]=points
}
''')
open('dist/homes.js','w').write('const homes='+json.dumps(b+keep,separators=(',',':'))+';\nconst grove='+s.split('const grove=')[1])
