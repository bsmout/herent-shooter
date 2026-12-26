import json,math,collections
from shapely.geometry import LineString,Polygon
from shapely.strtree import STRtree
W=json.load(open('/home/smout/herent-shooter/world.json'));G=json.load(open('/home/smout/herent-shooter/gevels.json'));done={f['i'] for f in G['f'] if not f.get('v')}|{f['i'] for f in G['g']}
L=[p for p in json.load(open('all.json')) if p['fov']==360];L.sort(key=lambda p:(p['seq'] or '',p['t']))
for i,p in enumerate(L):p['i']=i
S=collections.defaultdict(list)
for p in L:S[p['seq']].append(p)
for s,q in S.items():print(s[:8],q[0]['i'],'-',q[-1]['i'],q[0]['t'][:16],q[0]['prod'][-1],'x',round(q[0]['x']),round(q[-1]['x']),'z',round(q[0]['z']),round(q[-1]['z']))
poly=lambda b:[tuple(b['p'][i:i+2]) for i in range(0,len(b['p']),2)]
orient=lambda P:P[::-1] if sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(P,P[1:]+P[:1]))>0 else P
Q=[Polygon(poly(b)).buffer(-.3) for b in W['b']];tr=STRtree(Q);C=[]
for n,b in enumerate(W['b']):
    if n in done or b['k']==1:continue
    P=orient(poly(b));best=[]
    for a,c in zip(P,P[1:]+P[:1]):
        l=math.dist(a,c)
        if l<3.4:continue
        nx,nz=-(c[1]-a[1])/l,(c[0]-a[0])/l;m=((a[0]+c[0])/2,(a[1]+c[1])/2)
        for p in L:
            dx,dz=p['x']-m[0],p['z']-m[1];d=math.hypot(dx,dz)
            if not 3.5<d<32:continue
            k=(dx*nx+dz*nz)/d
            if k<.66:continue
            r=LineString([(p['x'],p['z']),(m[0]+nx*.3,m[1]+nz*.3)])
            if any(Q[j].intersects(r) for j in tr.query(r)):continue
            best.append((round(d/k+(0 if d>5.5 else 4),1),p['i'],round(d,1),round(k,2),round(l,1)))
    if best:C.append(dict(n=n,h=b['h'],k=b['k'],c=(round(b['p'][0]),round(b['p'][1])),o=sorted(best)[:4]))
json.dump(L,open('pano/all.json','w'));json.dump(C,open('pano/cand.json','w'));U=sorted({c['o'][0][1] for c in C});json.dump(U,open('pano/use.json','w'))
print(len(L),'fotos',len(C),'gebouwen',len(U),'nodig, nieuw',sum(L[i]['nieuw'] for i in U))
for c in C:print(c['n'],c['c'],'h',c['h'],c['o'][0][1:],'N' if L[c['o'][0][1]]['nieuw'] else '')
