import json,math,collections,urllib.request
from concurrent.futures import ThreadPoolExecutor as TP
from shapely.geometry import LineString,Polygon
from shapely.strtree import STRtree
UA={'User-Agent':'osm-game-builder/1.0'};MY=111250;MX=111320*math.cos(math.radians(50.908))
def g(a):
    x0,z0,x1,z1=a;return json.load(urllib.request.urlopen(urllib.request.Request(f'https://api.panoramax.xyz/api/search?limit=1000&bbox={4.6715+x0/MX},{50.908-z1/MY},{4.6715+x1/MX},{50.908-z0/MY}',headers=UA),timeout=25))['features']
F={}
with TP(3) as P:
    for r in P.map(g,[(-950,-501,-526,0),(-950,0,-526,460),(-950,460,526,740)]):
        for f in r:F[f['id']]=f
W=json.load(open('/home/smout/herent-shooter/world.json'));G=json.load(open('/home/smout/herent-shooter/gevels.json'));done={f['i'] for f in G['f'] if not f.get('v')};L=[]
for f in F.values():
    p=f['properties'];lo,la=f['geometry']['coordinates'][:2];fov=(p.get('pers:interior_orientation')or{}).get('field_of_view')
    if fov!=360:continue
    L.append(dict(id=f['id'],x=(lo-4.6715)*MX,z=-(la-50.908)*MY,az=p.get('view:azimuth'),t=p['datetime'],seq=f.get('collection')or'',url=f['assets']['hd']['href'],prod=[q.get('name') for q in f.get('providers',[])],fov=fov,lic=p.get('license')))
L.sort(key=lambda p:(p['seq'],p['t']))
for i,p in enumerate(L):p['i']=i
S=collections.defaultdict(list)
for p in L:S[p['seq']].append(p)
for s,q in S.items():print(s[:8],q[0]['i'],'-',q[-1]['i'],q[0]['t'][:16],q[0]['prod'],'x',round(q[0]['x']),round(q[-1]['x']),'z',round(q[0]['z']),round(q[-1]['z']))
poly=lambda b:[tuple(b['p'][i:i+2]) for i in range(0,len(b['p']),2)]
orient=lambda P:P[::-1] if sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(P,P[1:]+P[:1]))>0 else P
Q=[Polygon(poly(b)).buffer(-.3) for b in W['b']];tr=STRtree(Q);C=[]
for n,b in enumerate(W['b']):
    if n in done or b['k']==1 or b.get('plek') and b['plek']!='kfc':continue
    P=orient(poly(b));best=[]
    for a,c in zip(P,P[1:]+P[:1]):
        l=math.dist(a,c)
        if l<3.4:continue
        nx,nz=-(c[1]-a[1])/l,(c[0]-a[0])/l;m=((a[0]+c[0])/2,(a[1]+c[1])/2)
        for p in L:
            dx,dz=p['x']-m[0],p['z']-m[1];d=math.hypot(dx,dz)
            if not 3.5<d<21:continue
            k=(dx*nx+dz*nz)/d
            if k<.72:continue
            r=LineString([(p['x'],p['z']),(m[0]+nx*.3,m[1]+nz*.3)])
            if any(Q[j].intersects(r) for j in tr.query(r)):continue
            best.append((round(d/k+(0 if d>5.5 else 4),1),p['i'],round(d,1),round(k,2),round(l,1)))
    if best:C.append(dict(n=n,h=b['h'],o=sorted(best)[:4]))
json.dump(L,open('pano/all.json','w'));json.dump(C,open('pano/cand.json','w'));U=sorted({c['o'][0][1] for c in C});json.dump(U,open('pano/use.json','w'));print(len(L),'fotos',len(C),'gebouwen',len(U),'nodig');print([(c['n'],c['o'][0][1:]) for c in C])
