import json,math,collections
from PIL import Image,ImageDraw
from shapely.geometry import LineString,Polygon
from shapely.strtree import STRtree
fs=json.load(open('data/pano.json'));fs=fs if isinstance(fs,list) else fs['features'];W=json.load(open('/home/smout/herent-shooter/world.json'));GD=json.load(open('/home/smout/herent-shooter/gevels.json'));done={f['i'] for f in GD['f']}
MY=111250;MX=111320*math.cos(math.radians(50.908));L=[]
for f in fs:
    p=f['properties'];lo,la=f['geometry']['coordinates'][:2];L.append(dict(id=f['id'],x=(lo-4.6715)*MX,z=-(la-50.908)*MY,az=p.get('view:azimuth'),t=p['datetime'],seq=f.get('collection')or'',url=f['assets']['hd']['href'],prod=[q.get('name') for q in f.get('providers',[])],fov=(p.get('pers:interior_orientation')or{}).get('field_of_view'),lic=p.get('license'),cam=(p.get('pers:interior_orientation')or{}).get('camera_model')))
L.sort(key=lambda p:(p['seq'],p['t']))
for i,p in enumerate(L):p['i']=i
S=collections.defaultdict(list)
for p in L:S[p['seq']].append(p)
for s,q in S.items():print(s[:8],q[0]['i'],'-',q[-1]['i'],len(q),q[0]['t'][:10],q[0]['prod'],q[0]['fov'],q[0]['cam'],q[0]['lic'],'x',round(min(p['x'] for p in q)),round(max(p['x'] for p in q)),'z',round(min(p['z'] for p in q)),round(max(p['z'] for p in q)))
def poly(b): return [tuple(b['p'][i:i+2]) for i in range(0,len(b['p']),2)]
def orient(P): return P[::-1] if sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(P,P[1:]+P[:1]))>0 else P
polys=[Polygon(poly(b)).buffer(-.3) for b in W['b']];tr=STRtree(polys);C=[]
for n,b in enumerate(W['b']):
    if n in done or b['k']==1 and b['h']<2: continue
    P=orient(poly(b))
    for a,c in zip(P,P[1:]+P[:1]):
        l=math.dist(a,c)
        if l<3.4: continue
        nx,nz=-(c[1]-a[1])/l,(c[0]-a[0])/l;m=((a[0]+c[0])/2,(a[1]+c[1])/2);o=[]
        for p in L:
            dx,dz=p['x']-m[0],p['z']-m[1];d=math.hypot(dx,dz)
            if d>22 or d<3: continue
            k=(dx*nx+dz*nz)/d
            if k<.6: continue
            r=LineString([(p['x'],p['z']),(m[0]+nx*.3,m[1]+nz*.3)])
            if any(polys[j].intersects(r) for j in tr.query(r)): continue
            o.append((round(d/k+(0 if d>5 else 4),1),p['i'],round(d,1),round(k,2)))
        if o: C.append(dict(n=n,e=[*a,*c],l=l,h=b['h'],o=sorted(o)[:5]))
print(len(C),'gevels',len({c['n'] for c in C}),'gebouwen')
json.dump(L,open('pano/all.json','w'));json.dump(C,open('pano/cand.json','w'))
im=Image.new('RGB',(2106,2002),'white');d=ImageDraw.Draw(im);f=lambda x,z:((x+526)*2,(z+500)*2)
for n,b in enumerate(W['b']): d.polygon([f(*q) for q in poly(b)],fill=(120,190,120) if n in done else (240,170,90) if any(c['n']==n for c in C) else (225,225,225),outline=(150,150,150))
for r in W['roads']:
    if r['n']: d.text(f(*r['p'][len(r['p'])//4*2:][:2]),r['n'],fill='black',font_size=15)
for s,q in S.items():
    for p in q:
        x,y=f(p['x'],p['z']);d.ellipse([x-3,y-3,x+3,y+3],fill='blue' if p['fov']==360 else 'red')
        if p['i']%8==0:d.text((x+4,y-6),str(p['i']),fill='blue',font_size=14)
im.save('pano/allmap.png')
