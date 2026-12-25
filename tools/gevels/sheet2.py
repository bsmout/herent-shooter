import sys;sys.path.insert(0,'.')
from level import *
from shapely.geometry import Polygon,LineString
from shapely.strtree import STRtree
W_=json.load(open('/home/smout/herent-shooter/world.json'));DONE={f['i'] for f in json.load(open('pano/gevels1.json'))['f']}
def poly(b): return [tuple(b['p'][i:i+2]) for i in range(0,len(b['p']),2)]
def orient(P): return P[::-1] if sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(P,P[1:]+P[:1]))>0 else P
PO=[orient(poly(b)) for b in W_['b']];PG=[Polygon(p).buffer(-.3) for p in PO];TR=STRtree(PG)
LAG={'8d2527bc':-8.}
def campos(i):
    p=L[i];a=[q for q in(L[i-1] if i else None,L[i+1] if i+1<len(L) else None) if q and q['seq']==p['seq']];a=(a if len(a)==2 else [a[0],p] if a[0]['t']<p['t'] else [p,a[0]])
    dx,dz=a[1]['x']-a[0]['x'],a[1]['z']-a[0]['z'];l=math.hypot(dx,dz) or 1;g=LAG.get(p['seq'][:8],0);return p['x']+dx/l*g,p['z']+dz/l*g,dx/l,dz/l
def walls(i,side):
    x,z,hx,hz=campos(i);sx,sz=(-hz*side,hx*side);out=[]   # kijkrichting: rechts(+1)=(-hz,hx)
    for n in range(len(PO)):
        if math.dist(PO[n][0],(x,z))>60: continue
        P=PO[n]
        for a,c in zip(P,P[1:]+P[:1]):
            l=math.dist(a,c)
            if l<2.6: continue
            nx,nz=-(c[1]-a[1])/l,(c[0]-a[0])/l
            if -(nx*sx+nz*sz)<.85: continue
            m=((a[0]+c[0])/2,(a[1]+c[1])/2);dep=-((x-m[0])*-nx+(z-m[1])*-nz)
            if not 2<dep<24: continue
            r=LineString([(x,z),(m[0]+nx*.3,m[1]+nz*.3)])
            if any(PG[j].intersects(r) for j in TR.query(r)): continue
            ux,uz=(c[0]-a[0])/l,(c[1]-a[1])/l;t=[((q[0]-x)*ux+(q[1]-z)*uz)/dep for q in(a,c)]
            if t[0]<1.75 and t[1]>-1.75: out.append((n,t,round(l,1),round(dep,1),[*a,*c]))
    return out
CW,CH,FF,HY=1160,760,330,560
def cell(i,side,extra=0):
    S=json.load(open('pano/level.json'));s=S[str(i)];t=strip(i,s,side,CW,CH-60,FF,HY,extra);t=cv2.copyMakeBorder(t,0,60,0,0,cv2.BORDER_CONSTANT)
    for g in range(0,CW,100): cv2.line(t,(g,0),(g,CH-60),(0,255,255) if g%500==0 else (110,110,110),1);cv2.putText(t,str(g),(g+2,12),0,.4,(0,255,255),1)
    for g in range(100,CH-60,100): cv2.line(t,(0,g),(CW,g),(0,255,255) if g==500 else (110,110,110),1);cv2.putText(t,str(g),(2,g-3),0,.4,(0,255,255),1)
    for k,(n,q,l,dep,e) in enumerate(sorted(walls(i,side),key=lambda w:w[1][0])):
        a,b=[int(np.clip(CW/2+FF*v,0,CW-1)) for v in q];y=CH-50+(k%3)*18;c=(100,220,100) if n in DONE else (80,170,255);cv2.line(t,(a,y),(b,y),c,2);cv2.putText(t,f'{n} {l}',(max(a,(a+b)//2-30),y+14),0,.5,c,1)
    cv2.putText(t,f'{i} {"R" if side>0 else "L"}',(10,50),0,1.3,(0,0,255),3);return t
if __name__=='__main__':
    c=[cell(int(a[:-1]),1 if a[-1]=='R' else -1) for a in sys.argv[2:]]
    if len(c)%2:c.append(np.zeros_like(c[0]))
    cv2.imwrite(sys.argv[1],np.concatenate([np.concatenate(c[k:k+2],1) for k in range(0,len(c),2)]),[1,82])
