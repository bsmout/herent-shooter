"""Haalt luchtfoto, hoogtes en OSM op voor de strook ten noorden van de kaart. gebruik: noord_haal.py <datamap>"""
import sys,io,json,math,urllib.request,urllib.parse
from concurrent.futures import ThreadPoolExecutor as TP
from PIL import Image
from pyproj import Transformer
D=sys.argv[1];cy,cx=50.908,4.6715;MY=111250.;MX=111320*math.cos(math.radians(cy))
X0,X1,ZO=-950.,526.46,-500.63;Z0=ZO-50*1240.63/311
def get(u,d=None): return urllib.request.urlopen(urllib.request.Request(u,d,{'User-Agent':'osm-game-builder/1.0'}),timeout=90).read()
def ortho():
    n=2048;h=round((ZO-Z0)/(X1-X0)*n*2);im=Image.new('RGB',(n*2,h))
    for i in range(2):
        w=cx+(X0+i*(X1-X0)/2)/MX;e=cx+(X0+(i+1)*(X1-X0)/2)/MX
        im.paste(Image.open(io.BytesIO(get(f"https://geo.api.vlaanderen.be/OMWRGBMRVL/wms?service=WMS&version=1.3.0&request=GetMap&layers=Ortho&styles=&crs=EPSG:4326&bbox={cy-ZO/MY},{w},{cy-Z0/MY},{e}&width={n}&height={h}&format=image/jpeg"))).convert('RGB'),(i*n,0))
    im.save(f'{D}/ortho.png');return im.size
t=Transformer.from_crs(4326,31370,always_xy=True)
def wcs(cov,name):
    p=[t.transform(cx+x/MX,cy-z/MY) for x in(X0,X1) for z in(Z0,ZO+90)];a=[int(min(q[k] for q in p)-20) for k in(0,1)];b=[int(max(q[k] for q in p)+20) for k in(0,1)]
    r=get(f"https://geo.api.vlaanderen.be/DHMV/wcs?service=WCS&version=2.0.1&request=GetCoverage&coverageId={cov}&subset=x,EPSG:31370({a[0]},{b[0]})&subset=y,EPSG:31370({a[1]},{b[1]})&format=image/tiff")
    i=min(k for k in(r.find(b'II*\0'),r.find(b'MM\0*')) if k>=0);open(f'{D}/{name}.tif','wb').write(r[i:]);return name,len(r)
def osm():
    b=f'{cy-(ZO+30)/MY},{cx+X0/MX},{cy-(Z0-20)/MY},{cx+X1/MX}'
    q=f'[out:json][timeout:60];(way["building"]({b});relation["building"]({b});way["highway"]({b});way["railway"]({b});way["sport"]({b});node["highway"]({b});node["barrier"]({b});node["amenity"]({b}););out geom;'
    r=get('https://overpass-api.de/api/interpreter',urllib.parse.urlencode({'data':q}).encode());open(f'{D}/osm.json','wb').write(r);return'osm',len(json.loads(r)['elements'])
with TP(4) as p:
    for f in[p.submit(ortho),p.submit(wcs,'DHMVII_DSM_1m','dsm'),p.submit(wcs,'DHMVII_DTM_1m','dtm'),p.submit(osm)]: print(f.result())
