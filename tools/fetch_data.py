import urllib.request,io,numpy as np
from PIL import Image
from pyproj import Transformer
S,W,N,E=50.9035,4.6640,50.9125,4.6790
def get(u):
    return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'osm-game-builder/1.0'}),timeout=120).read()
def wms(s,w,n,e,px,py):
    b=get(f"https://geo.api.vlaanderen.be/OMWRGBMRVL/wms?service=WMS&version=1.3.0&request=GetMap&layers=Ortho&styles=&crs=EPSG:4326&bbox={s},{w},{n},{e}&width={px}&height={py}&format=image/jpeg")
    return Image.open(io.BytesIO(b)).convert('RGB')
im=Image.new('RGB',(4096,4096))
for j in range(2):
  for i in range(2):
    im.paste(wms(N-(j+1)*(N-S)/2,W+i*(E-W)/2,N-j*(N-S)/2,W+(i+1)*(E-W)/2,2048,2048),(i*2048,j*2048))
im.save('data/ortho.png')
cy,cx=(S+N)/2,(W+E)/2; K=4
wms(cy-K*(N-S)/2,cx-K*(E-W)/2,cy+K*(N-S)/2,cx+K*(E-W)/2,1536,1536).save('data/outer.jpg',quality=80)
t=Transformer.from_crs(4326,31370,always_xy=True)
def ext(k,pad):
    p=[t.transform(cx+a*k*(E-W)/2,cy+b*k*(N-S)/2) for a in(-1,1) for b in(-1,1)]
    return int(min(q[0] for q in p)-pad),int(min(q[1] for q in p)-pad),int(max(q[0] for q in p)+pad),int(max(q[1] for q in p)+pad)
for cov,k,name in(('DHMVII_DSM_1m',1,'dsm'),('DHMVII_DTM_1m',1,'dtm'),('DHMVI_DTM_5m',4,'dtm5')):
    x0,y0,x1,y1=ext(k,20)
    b=get(f"https://geo.api.vlaanderen.be/DHMV/wcs?service=WCS&version=2.0.1&request=GetCoverage&coverageId={cov}&subset=x,EPSG:31370({x0},{x1})&subset=y,EPSG:31370({y0},{y1})&format=image/tiff")
    open(f'data/{name}.tif','wb').write(b); print(name,len(b),b[:60])
import rasterio
for n in('dsm','dtm','dtm5'):
    try:
        r=rasterio.open(f'data/{n}.tif');a=r.read(1);print(n,a.shape,r.bounds,r.nodata,np.percentile(a,[0,1,50,99,100]))
    except Exception as x: print(n,x)
