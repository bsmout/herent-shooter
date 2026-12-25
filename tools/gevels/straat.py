# rijhuizen zonder foto die met hun gevel aan een straat staan
import json,math
from shapely.geometry import Polygon,Point,LineString
from shapely.strtree import STRtree
def kies():
    W=json.load(open('/home/smout/herent-shooter/world.json'));G=json.load(open('/home/smout/herent-shooter/gevels.json'));done={f['i'] for f in G['f'] if not f.get('v')}|{int(k) for k in G['b'] if not G['b'][k].get('v')}
    PL=[Polygon(list(zip(b['p'][::2],b['p'][1::2]))).buffer(0) for b in W['b']];T=STRtree(PL);R=[LineString(list(zip(r['p'][::2],r['p'][1::2]))) for r in W['roads'] if r['n'] and r['t'] in('residential','primary','secondary','tertiary','unclassified','living_street')];RT=STRtree(R);uit=[]
    for i,b in enumerate(W['b']):
        if b['k']!=0 or i in done or not b.get('r'):continue
        P=[b['p'][k:k+2] for k in range(0,len(b['p']),2)];best=None
        for k in range(len(P)):
            for a,c in((P[k],P[(k+1)%len(P)]),):
                L=math.dist(a,c)
                if not 4.8<L<8.6:continue
                mx,mz=(a[0]+c[0])/2,(a[1]+c[1])/2
                n=(-(c[1]-a[1])/L,(c[0]-a[0])/L)
                if PL[i].contains(Point(mx+n[0]*.3,mz+n[1]*.3)):a,c=c,a;n=(-n[0],-n[1])
                rd=R[RT.nearest(Point(mx,mz))];d=rd.distance(Point(mx,mz))
                if d>13:continue
                q=rd.interpolate(rd.project(Point(mx,mz)));
                if ((q.x-mx)*n[0]+(q.y-mz)*n[1])/max(d,.1)<.93:continue
                s=LineString([(mx+n[0]*.4,mz+n[1]*.4),(q.x,q.y)])
                if any(PL[j].intersects(s) for j in T.query(s)):continue
                r=b['r'];an=math.radians(r[0]);h=r[2]-r[3]*abs(-math.sin(an)*mx+math.cos(an)*mz-r[1]);e1=r[2]-r[3]*abs(-math.sin(an)*a[0]+math.cos(an)*a[1]-r[1])
                if not 5<h<8 or abs(h-e1)>.3:continue
                if best is None or d<best[0]:best=(d,i,a,c,round(min(h,e1),2),b['g'],L)
        if best:uit.append(best)
    return uit
if __name__=='__main__':
    U=kies();print(len(U),U[:3])
