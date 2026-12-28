# /usr/bin/python3 tools/elevation.py <Copernicus_DSM_COG_10_N09_00_W076_00_DEM.tif>
import sys,json,numpy as np
from osgeo import gdal
ds=gdal.Open(sys.argv[1]);ox,dx,_,oy,_,dy=ds.GetGeoTransform()
x,y=int((-75.399-ox)/dx)-75,int((9.104-oy)/dy)-75
z=ds.ReadAsArray(x,y,151,151)
for _ in range(5):
 a=np.pad(z,1,mode='edge')
 z=(a[1:-1,1:-1]*4+a[2:,1:-1]+a[:-2,1:-1]+a[1:-1,2:]+a[1:-1,:-2])/8
with open('dist/relief.js','w') as f:
 f.write('const dem='+json.dumps(dict(lon=ox+(x+.5)*dx,lat=oy+(y+.5)*dy,step=dx,z=np.rint(z*100).astype(int).tolist()),separators=(',',':'))+';\n')
