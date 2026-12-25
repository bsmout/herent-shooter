import json,urllib.request,urllib.parse,time,math,os
from concurrent.futures import ThreadPoolExecutor as TP
UA={'User-Agent':'osm-game-builder/1.0','Accept':'application/json'}
def get(u):return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=40).read()
I=[35250,35251,35252,35253,35254,35255,35256,35257,410353,410354,410372,410374,410376,410380,410383,302653,22543,215602]
def f(i):
    d=json.loads(get(f'https://beeldbank.onroerenderfgoed.be/images/{i}'))
    p=f'oe/g{i}.jpg'
    if not os.path.exists(p):open(p,'wb').write(urllib.request.urlopen(urllib.request.Request(f'https://beeldbank.onroerenderfgoed.be/images/{i}/content/original',headers={'User-Agent':UA['User-Agent']}),timeout=60).read())
    return i,os.path.getsize(p),[c['actor'].get('description') for c in d['creators']],[l['name'][:45] for l in d['licenses']],d['title']
with TP(3) as t:
    for r in t.map(f,I):print(r,flush=True)
MX=111320*math.cos(math.radians(50.908))
from shapely.geometry import Polygon,Point
W=json.load(open('/home/smout/herent-shooter/world.json'))
for a in['Onze-Lieve-Vrouwplein 56','Onze-Lieve-Vrouwplein 58','Onze-Lieve-Vrouwplein 64','Onze-Lieve-Vrouwplein 74','Onze-Lieve-Vrouwplein 76','Onze-Lieve-Vrouwplein 87','Onze-Lieve-Vrouwstraat 93','Onze-Lieve-Vrouwstraat 99','Onze-Lieve-Vrouwstraat 101','Schoolstraat 36','Schoolstraat 38','Wijgmaalsesteenweg 60','Mechelsesteenweg 244','Schoolstraat 20']:
    r=json.loads(get('https://geo.api.vlaanderen.be/geolocation/v4/Location?q='+urllib.parse.quote(a+', 3020 Herent')))['LocationResult']
    if not r:print(a,'-');continue
    l=r[0]['Location'];x,z=(l['Lon_WGS84']-4.6715)*MX,(50.908-l['Lat_WGS84'])*111250
    print(a,'|',r[0]['FormattedAddress'],round(x,1),round(z,1),[(i,round(Polygon(list(zip(b['p'][::2],b['p'][1::2]))).distance(Point(x,z)),1),b['g'],b['h']) for i,b in sorted(enumerate(W['b']),key=lambda q:Polygon(list(zip(q[1]['p'][::2],q[1]['p'][1::2]))).distance(Point(x,z)))[:2]])
