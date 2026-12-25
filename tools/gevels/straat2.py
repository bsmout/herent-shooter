"""Verdeelt gave, echte Herentse gevels over huizen zonder eigen foto (v:1 in gevels.json).
gebruik: straat2.py <map van het spel>. Kan opnieuw gedraaid worden: oude v:1-gevels vallen eerst weg."""
import json,math,random,sys,collections
from shapely.geometry import Polygon,Point,LineString
from shapely.strtree import STRtree
G=sys.argv[1].rstrip('/')+'/';random.seed(3020)
W=json.load(open(G+'world.json'));D=json.load(open(G+'gevels.json'))
# "bron" in gevels.json: gekozen gevels, rechthoekig en zonder reclame, auto of zichtbare herstelling
KIES=json.load(open(sys.argv[2])) if len(sys.argv)>2 else None
oudv={str(f['i']) for f in D['f'] if f.get('v')}
F=[f for f in D['f'] if not f.get('v')];B={k:v for k,v in D['b'].items() if not v.get('v')}
if KIES:D['bron']=[[D['f'][k]['i'],D['f'][k].get('t',0),D['f'][k]['uv']] for k in KIES]
S=[]
for i,t,uv in D['bron']:
    f=next(f for f in F if f['i']==i and f['uv']==uv);x,z,X,Z=f['e'];S.append(dict(t=t,uv=uv,w=math.hypot(X-x,Z-z),h=f['h'],m=B.get(str(i),{}).get('m')))
PL=[Polygon(list(zip(b['p'][::2],b['p'][1::2]))).buffer(0) for b in W['b']];T=STRtree(PL)
R=[LineString(list(zip(r['p'][::2],r['p'][1::2]))) for r in W['roads'] if r['t'] in('residential','primary','secondary','tertiary','unclassified','living_street')];RT=STRtree(R)
eigen={int(f['i']) for f in F}|{int(k) for k in B}|{int(g['i']) for g in D['g']};n=collections.Counter();uit=[]
def dak(b):
    if not b.get('r'):return lambda x,z:b['h']
    a=math.radians(b['r'][0]);return lambda x,z:b['r'][2]-b['r'][3]*abs(-math.sin(a)*x+math.cos(a)*z-b['r'][1])
gezet=[]
for i,b in enumerate(W['b']):
    if b['k'] not in(0,2) or i in eigen or b.get('plek'):continue
    P=[b['p'][k:k+2] for k in range(0,len(b['p']),2)];hf=dak(b);kand=[]
    for k in range(len(P)):
        a,c=P[k],P[(k+1)%len(P)];L=math.dist(a,c)
        if not 4.2<L<15.5:continue
        m=((a[0]+c[0])/2,(a[1]+c[1])/2);nn=(-(c[1]-a[1])/L,(c[0]-a[0])/L)
        if PL[i].contains(Point(m[0]+nn[0]*.3,m[1]+nn[1]*.3)):a,c=c,a;nn=(-nn[0],-nn[1])
        rd=R[RT.nearest(Point(m))];d=rd.distance(Point(m))
        if d>26:continue
        q=rd.interpolate(rd.project(Point(m)))
        if ((q.x-m[0])*nn[0]+(q.y-m[1])*nn[1])/max(d,.1)<.86:continue
        s=LineString([(m[0]+nn[0]*.4,m[1]+nn[1]*.4),(q.x,q.y)])
        if any(PL[j].intersects(s) for j in T.query(s)):continue
        # vrij zicht op de hele gevel: geen aanbouw ertegen
        v=LineString([(a[0]+nn[0]*.5+(c[0]-a[0])*.06,a[1]+nn[1]*.5+(c[1]-a[1])*.06),(c[0]+nn[0]*.5-(c[0]-a[0])*.06,c[1]+nn[1]*.5-(c[1]-a[1])*.06)])
        if any(PL[j].intersects(v) for j in T.query(v)):continue
        h=[hf(*a),hf(*c),hf(*m)]
        if max(h)-min(h)>.35:n['schuin']+=1;continue
        kand.append((d,a,c,min(h),L,m))
    if not kand:n['geen straatgevel']+=1;continue
    d,a,c,h,L,m=min(kand,key=lambda k:k[0]-.3*k[4]);O=[]
    for j,s in enumerate(S):
        x,y=L/s['w'],h/s['h']
        if not(.76<x<1.3 and .74<y<1.26 and .8<x/y<1.25):continue
        dicht=min([math.dist(m,q) for q,J in gezet if J==j]+[999])
        if dicht<45:continue
        O.append((abs(math.log(x/y))*2+abs(math.log(y))+n['s%d'%j]*.03+random.random()*.25,j))
    if not O:n['past niet']+=1;continue
    j=min(O)[1];s=S[j];n['s%d'%j]+=1;gezet.append((m,j));u=s['uv'][:]
    if random.random()<.5:u=[u[2],u[1],u[0],u[3]]
    F.append(dict(i=i,t=s['t'],v=1,e=[*a,*c],g=b['g'],h=round(h,2),uv=u));q={'v':1}
    if s['m']:q['m']=s['m']
    B[str(i)]=q
D['f']=F;D['b']=B;json.dump(D,open(G+'gevels.json','w'),separators=(',',':'))
print('bronnen',len(S),'zonder muurkleur',[j for j,s in enumerate(S) if not s['m']],'gevels gezet',len(gezet),'eerst',len(oudv));print(n.most_common(60))
