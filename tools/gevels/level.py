# Zet elke 360°-foto waterpas en haaks op de gevels, met rechte lijnen in het beeld (Manhattan-uitlijning)
import json,math,sys,os,numpy as np,cv2
from multiprocessing import Pool
cv2.setNumThreads(1)
L=json.load(open('pano/all.json'))
def rot(f,up):
    f=f/np.linalg.norm(f);r=np.cross(f,up);r/=np.linalg.norm(r);return np.stack([f,r,np.cross(r,f)])   # rijen: vooruit, rechts, omhoog
def mapxy(B,W,H,f,pw,ph,cx=None,cy=None):
    X,Y=np.meshgrid(np.arange(W)+.5,np.arange(H)+.5);cx=W/2 if cx is None else cx;cy=H/2 if cy is None else cy
    d=np.stack([np.full_like(X,f),X-cx,cy-Y],-1)@B;d/=np.linalg.norm(d,axis=-1,keepdims=True)
    return ((.5+np.arctan2(d[...,1],d[...,0])/2/math.pi)*pw-.5).astype(np.float32),((.5-np.arcsin(d[...,2])/math.pi)*ph-.5).astype(np.float32)
# camera-assen: x vooruit, y rechts, z omhoog. cross(vooruit,omhoog) in deze (linkshandige) reeks -> teken controleren
def basis(yaw,pitch=0): 
    c,s=math.cos(yaw),math.sin(yaw);f=np.array([c*math.cos(pitch),s*math.cos(pitch),math.sin(pitch)]);r=np.array([-s,c,0.]);u=np.array([-c*math.sin(pitch),-s*math.sin(pitch),math.cos(pitch)]);return np.stack([f,r,u])
def segs(im):
    ph,pw=im.shape[:2];N=[];D=[];Wt=[]
    ls=cv2.createLineSegmentDetector(cv2.LSD_REFINE_STD)
    for y in range(0,360,45):
        B=basis(math.radians(y),.12);f=450;mx,my=mapxy(B,760,760,f,pw,ph);v=cv2.cvtColor(cv2.remap(im,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP),cv2.COLOR_BGR2GRAY)
        r=ls.detect(v)[0]
        if r is None: continue
        r=r.reshape(-1,4);l=np.hypot(r[:,2]-r[:,0],r[:,3]-r[:,1]);r=r[l>28];l=l[l>28]
        ray=lambda x,yy:np.stack([np.full_like(x,f),x+.5-380,380-yy-.5],-1)@B
        a,b=ray(r[:,0],r[:,1]),ray(r[:,2],r[:,3]);n=np.cross(a,b);n/=np.linalg.norm(n,axis=1,keepdims=True);m=(a+b);m/=np.linalg.norm(m,axis=1,keepdims=True)
        N.append(n);D.append(m);Wt.append(l)
    return np.concatenate(N),np.concatenate(D),np.concatenate(Wt)
def solve(i):
    p=L[i];im=cv2.imread(f"pano/{p['id']}.jpg");
    if im is None: return None
    im=cv2.resize(im,(2880,1440),interpolation=cv2.INTER_AREA);N,D,W=segs(im);W=np.minimum(W,150)
    ok=D[:,2]>-.35;N,D,W=N[ok],D[ok],W[ok]
    def sc(v,s): return (np.exp(-(np.degrees(np.arcsin(np.clip(np.abs(N@v),0,1)))/s)**2)*W[:,None] if v.ndim>1 else np.exp(-(np.degrees(np.arcsin(np.clip(np.abs(N@v),0,1)))/s)**2)*W).sum(0)
    g=np.radians(np.arange(-32,32.1,1.));P,R=np.meshgrid(g,g);V=np.stack([np.sin(P),np.sin(R),np.cos(np.hypot(P,R))]).reshape(3,-1);V/=np.linalg.norm(V,axis=0);s=sc(V,1.6)*np.exp(-(np.hypot(P,R).ravel()/.5)**2);v=V[:,s.argmax()]
    for st in(.4,.12,.04):
        for _ in range(12):
            e1=np.cross(v,[0,1,0]);e1/=np.linalg.norm(e1);e2=np.cross(v,e1);q=[v]+[v+math.radians(st)*(a*e1+b*e2) for a in(-1,0,1) for b in(-1,0,1) if a or b];q=[x/np.linalg.norm(x) for x in q];z=[sc(x,1.) for x in q];k=int(np.argmax(z))
            if k==0: break
            v=q[k]
    conf=float(sc(v,.8)/W.sum())
    f0=np.array([1.,0,0]);f0-=f0@v*v;f0/=np.linalg.norm(f0);r0=np.array([0,1.,0]);r0-=r0@v*v;r0-=r0@f0*f0;r0/=np.linalg.norm(r0);out=[]
    for side in(1,-1):
        w=np.clip((D@(r0*side)),0,1)**2*W*(np.degrees(np.arcsin(np.clip(np.abs(N@v),0,1)))>4)
        best=[]
        for a in np.radians(np.arange(-35,35.1,.25)):
            u=f0*math.cos(a)+r0*math.sin(a);best.append((np.exp(-(np.degrees(np.arcsin(np.clip(np.abs(N@u),0,1)))/.7)**2)*w).sum())
        best=np.array(best)*np.exp(-(np.arange(-35,35.1,.25)/40)**2);k=int(best.argmax());a=math.radians(-35+.25*k);u=f0*math.cos(a)+r0*math.sin(a);out.append(dict(side=side,a=math.degrees(a),q=float(best[k]/max(w.sum(),1e-6))))
    return dict(i=i,v=v.tolist(),conf=conf,sides=out,tilt=round(math.degrees(math.acos(v[2])),1))
def frame(s,side,extra=0):
    """rijen vooruit(naar gevel), rechts, omhoog in camera-assen"""
    v=np.array(s['v']);f0=np.array([1.,0,0]);f0-=f0@v*v;f0/=np.linalg.norm(f0);r0=np.array([0,1.,0]);r0-=r0@v*v;r0-=r0@f0*f0;r0/=np.linalg.norm(r0)
    a=math.radians(next(q['a'] for q in s['sides'] if q['side']==side)+extra);F=f0*math.cos(a)+r0*math.sin(a);O=-f0*math.sin(a)+r0*math.cos(a)
    return np.stack([O*side,-F*side,v])   # kijkend naar rechts: rechts in beeld = achteruit
def strip(i,s,side,W=1500,H=620,f=330,hy=430,extra=0):
    im=cv2.imread(f"pano/{L[i]['id']}.jpg");ph,pw=im.shape[:2];mx,my=mapxy(frame(s,side,extra),W,H,f,pw,ph,W/2,hy);return cv2.remap(im,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
if __name__=='__main__':
    U=[int(a) for a in sys.argv[2:]] or [i for i in json.load(open('pano/use.json')) if os.path.exists(f"pano/{L[i]['id']}.jpg")]
    fn='pano/level.json';S=json.load(open(fn)) if os.path.exists(fn) else {};todo=[i for i in U if str(i) not in S or sys.argv[1:2]==['f']]
    with Pool(3) as p:
        for r in p.imap_unordered(solve,todo):
            if r:S[str(r['i'])]=r;print(r['i'],'conf',round(r['conf'],2),'helling',r['tilt'],[(q['side'],round(q['a'],1),round(q['q'],2)) for q in r['sides']])
    json.dump(S,open(fn,'w'))
