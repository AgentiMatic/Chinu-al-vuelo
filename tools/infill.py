"""Estimate missing roadside roofs from IGAC colour samples, in game metres."""
import json, math, random, subprocess
from pathlib import Path
from osgeo import ogr
from PIL import Image
source='\n'.join(Path('dist/'+f+'.js').read_text() for f in ('map','updated','homes'))
roads,parks,homes=json.loads(subprocess.check_output(['node'],input=source+'\nconsole.log(JSON.stringify([roads,parks,homes]))',text=True))
image=Image.open('dist/zona.webp').convert('RGB')
pixels=image.load()
def roof(x,z):
    u,v=round(image.width*(.5+(.412*x-.9112*(z+35))/2800)),round(image.height*(.5+(-.9112*x-.412*(z+35))/2800))
    if not (0<=u<image.width and 0<=v<image.height):return False
    r,g,b=pixels[u,v]
    return (min(r,g,b)>88 and max(r,g,b)-min(r,g,b)<34 and g<=r+4) or (r>105 and r>1.28*g and g>b*.96)
def polygon(points):
    ring=ogr.Geometry(ogr.wkbLinearRing)
    for x,z in points:ring.AddPoint_2D(x,z)
    ring.CloseRings()
    p=ogr.Geometry(ogr.wkbPolygon);p.AddGeometry(ring)
    return p
grid={}
def cells(p):
    x,X,z,Z=p.GetEnvelope()
    for i in range(math.floor(x/32),math.floor(X/32)+1):
        for j in range(math.floor(z/32),math.floor(Z/32)+1):yield i,j
def reserve(p):
    for k in cells(p):grid.setdefault(k,[]).append(p)
for pts in homes:reserve(polygon(pts))
for _,pts in parks:reserve(polygon(pts))
reserve(polygon([[-43,-95],[46,-95],[46,42],[-43,42]]))
for _,w,pts,*_ in roads:
    for a,b in zip(pts,pts[1:]):
        line=ogr.Geometry(ogr.wkbLineString)
        for p in (a,b):line.AddPoint_2D(*p)
        reserve(line.Buffer(.435*w+2.8,4))
rng=random.Random(1729)
candidates=[]
for name,w,pts,*_ in roads:
    if w<5:continue
    for (x,z),(X,Z) in zip(pts,pts[1:]):
        length=math.hypot(X-x,Z-z)
        if length<8:continue
        a,b=(X-x)/length,(Z-z)/length
        for sign in (1,-1):
            for start in range(0,int(length)-6,4):
                width=rng.uniform(6.2,9.8)
                depth=rng.uniform(8,14)
                offset=w*.435+rng.uniform(3.4,5.7)
                def point(i,j):
                    s=start+i*width;t=sign*(offset+j*depth)
                    return [round(x+s*a-t*b,2),round(z+s*b+t*a,2)]
                pts2=[point(0,0),point(1,0),point(1,1),point(0,1)]
                if any(max(abs(u),abs(v))>1000 for u,v in pts2):continue
                score=sum(roof(*point((i+.5)/7,(j+.5)/9)) for i in range(7) for j in range(9))
                if score>=36:candidates.append((score,pts2))
result=[]
for score,pts in sorted(candidates,reverse=True):
    p=polygon(pts).Buffer(.48,2)
    if any(p.Intersects(other) for k in cells(p) for other in grid.get(k,[])):continue
    result.append(pts);reserve(p)
print(len(result),'inferred roofs')
Path('dist/inferred.js').write_text('const inferred='+json.dumps(result,separators=(',',':'))+';\n')
