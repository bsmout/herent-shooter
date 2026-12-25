import json,math,urllib.request,os
from concurrent.futures import ThreadPoolExecutor as TP
from PIL import Image,ImageDraw
fs=json.load(open('data/pano.json'));W=json.load(open('/home/smout/herent-shooter/world.json'));MY=111250;MX=111320*math.cos(math.radians(50.908))
R=[r['p'] for r in W['roads'] if r['n']=='Gebroeders Massantstraat']
def d(x,z,a,b,c,e):
    X,Z=c-a,e-b;t=max(0,min(1,((x-a)*X+(z-b)*Z)/(X*X+Z*Z or 1)));return math.hypot(x-a-X*t,z-b-Z*t)
L=[]
for f in fs:
    lo,la=f['geometry']['coordinates'][:2];x,z=(lo-4.6715)*MX,-(la-50.908)*MY
    q=min(d(x,z,*p[i:i+4]) for p in R for i in range(0,len(p)-2,2))
    if q<9 and (f['properties'].get('pers:interior_orientation')or{}).get('field_of_view')==360: L.append(dict(id=f['id'],x=x,z=z,az=f['properties'].get('view:azimuth'),t=f['properties']['datetime'],seq=f.get('collection'),url=f['assets']['hd']['href'],prod=[p.get('name') for p in f.get('providers',[])],pp={k:v for k,v in f['properties'].items() if 'pitch' in k or 'roll' in k or 'accuracy' in k}))
L.sort(key=lambda p:p['t'])
def g(p):
    fn=f"pano/{p['id']}.jpg"
    if not os.path.exists(fn): open(fn,'wb').write(urllib.request.urlopen(urllib.request.Request(p['url'],headers={'User-Agent':'osm-game-builder/1.0'}),timeout=90).read())
    return Image.open(fn).convert('RGB').resize((720,360))
T=list(TP(6).map(g,L));json.dump(L,open('pano/list.json','w'))
im=Image.new('RGB',(1440,(len(T)+1)//2*380));dr=ImageDraw.Draw(im)
for i,(p,t) in enumerate(zip(L,T)):
    im.paste(t,(i%2*720,i//2*380));dr.text((i%2*720+4,i//2*380+362),f"{i} {p['x']:.0f},{p['z']:.0f} az{p['az']} {p['t'][:16]}",fill='white');print(i,round(p['x'],1),round(p['z'],1),p['az'],p['t'],p['prod'],p['pp'],(p['seq']or'')[:8])
im.crop((0,0,1440,min(im.height,5320))).save('pano/sheet.jpg',quality=80);print([[(round(p[i]),round(p[i+1])) for i in range(0,len(p),2)] for p in R])
