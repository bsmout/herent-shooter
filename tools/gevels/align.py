import json,math,numpy as np,rasterio,sys
from PIL import Image,ImageDraw
from multiprocessing import Pool
from pyproj import Transformer
from scipy import ndimage as nd
from scipy.optimize import least_squares
cy,cx=50.908,4.6715;MY=111250.;MX=111320*math.cos(math.radians(cy));T=Transformer.from_crs(4326,31370,always_xy=True)
W=json.load(open('/home/smout/herent-shooter/world.json'));L=json.load(open('pano/list.json'))
def ras(n):
    r=rasterio.open(f'data/{n}.tif');return r.read(1).astype(float),~r.transform
dsm,I=ras('dsm');dtm,_=ras('dtm');BASE=21.96237
def samp(a,x,z,o=1):
    s_=np.ndim(x)==0;X,Y=T.transform(cx+np.atleast_1d(x)/MX,cy-np.atleast_1d(z)/MY);c,r=I*(X,Y);v=nd.map_coordinates(a,[r-.5,c-.5],order=o,mode='nearest');return float(v[0]) if s_ else v
# rotatie: camera (vooruit, rechts, omhoog) -> wereld, met koers/helling/rol
def Rm(h,p,r):
    f=np.array([math.sin(h)*math.cos(p),-math.cos(h)*math.cos(p),math.sin(p)]);ri=np.array([math.cos(h),math.sin(h),0.]);u=np.cross(ri,f)  # x=oost, z=zuid, omhoog
    if np.dot(u,[0,0,1])<0:u=-u
    c,s=math.cos(r),math.sin(r);return np.stack([f,ri*c+u*s,-ri*s+u*c])
def cdir(u,v):
    a=(u-.5)*2*math.pi;e=(.5-v)*math.pi;return np.stack([np.cos(e)*np.cos(a),np.cos(e)*np.sin(a),np.sin(e)],-1)
def skyline_obs(im):
    a=np.asarray(im.resize((1440,720),1),np.float32)/255;r,g,b=a[...,0],a[...,1],a[...,2];l=a.mean(2);sky=(l>.66)|((b-r>.05)&(l>.3))
    sky=nd.uniform_filter1d(sky[:400].astype(float),5,axis=0)>.5;out=399-np.argmax(sky[::-1],0).astype(float);out[~sky.any(0)]=0
    return nd.median_filter(out,31,mode='wrap')
AZ=np.radians(np.arange(0,360,1.));DD=np.r_[np.arange(3,40,.5),np.arange(40,150,1.5)]
def model(x,z,h):
    X=x+np.outer(np.sin(AZ),DD);Z=z-np.outer(np.cos(AZ),DD);y=samp(dsm,X,Z);e=np.arctan2(y-(samp(dtm,x,z)+h),DD);return np.maximum(e.max(1),-.02)
def fit(i):
    p=L[i];im=Image.open(f"pano/{p['id']}.jpg").convert('RGB');s=skyline_obs(im);U=np.arange(0,1440,8);C=cdir((U+.5)/1440,s[U]/720.);ok=s[U]>25;C=C[ok];best=None;h0=math.radians(p['az'])
    tx,tz=L[min(i+1,len(L)-1)]['x']-L[max(i-1,0)]['x'],L[min(i+1,len(L)-1)]['z']-L[max(i-1,0)]['z'];l=math.hypot(tx,tz);tx/=l;tz/=l
    def pos(a,c): return p['x']+tx*a-tz*c,p['z']+tz*a+tx*c
    def run(a,c,q0,n):
        m=model(*pos(a,c),2.0);m2=np.r_[m,m[0]]
        def f(q):
            w=C@Rm(q[0],q[1],q[2]);z=np.degrees(np.arctan2(w[:,0],-w[:,1]))%360;e=np.arcsin(np.clip(w[:,2],-1,1));return np.r_[np.degrees(e-np.interp(z,np.arange(361),m2)),0]
        def g(q): # robuust verschil plus zachte grenzen op de hoeken
            v=f(q);v=np.sign(v)*np.sqrt(np.log1p((v/1.5)**2));return np.r_[v,(q[0]-h0)*57.3/6,q[1]*57.3/8,q[2]*57.3/8]
        r=least_squares(g,q0,max_nfev=n);return r.cost+((a+7.2)/2.2)**2*.6+(c/1.4)**2*.6,r.x
    if ok.sum()<20: return dict(p,i=i,cost=999)
    st=[]
    for a in(-10,-7.2,-4.4):
        for c in(-1.5,1.5):
            for pt in(-.15,0,.15):
                for rl in(-.15,0,.15): k,q=run(a,c,[h0,pt,rl],10);st.append((k,a,c,q))
    st.sort(key=lambda t:t[0])
    for cur in st[:2]:
        step=1.2
        while step>.25:
            imp=False
            for u,v in((1,0),(-1,0),(0,1),(0,-1)):
                k,q=run(cur[1]+u*step,cur[2]+v*step,cur[3],12)
                if k<cur[0]-1e-3: cur=(k,cur[1]+u*step,cur[2]+v*step,q);imp=True;break
            if not imp: step/=2
        if best is None or cur[0]<best[0]: best=cur
    k,a,c,q=best;x,z=pos(a,c);return dict(p,i=i,x=x,z=z,h=float(q[0]),pt=float(q[1]),rl=float(q[2]),cost=float(k),dx=round(a,1),dz=round(c,1),h0=h0)
def proj(P,q,H=2.0):
    """wereldpunten (x,z,y t.o.v. BASE) -> pixel 0..1"""
    g=float(samp(dtm,q['x'],q['z']))-BASE+H;d=np.asarray(P,float)-[q['x'],q['z'],g];c=d@Rm(q['h'],q['pt'],q['rl']).T;n=np.linalg.norm(c,axis=-1);return np.stack([.5+np.arctan2(c[...,1],c[...,0])/2/math.pi,.5-np.arcsin(c[...,2]/n)/math.pi],-1)
if __name__=='__main__':
    with Pool(6) as p: r=p.map(fit,range(len(L)),chunksize=1)
    json.dump(r,open('pano/pose.json','w'))
    for q in r:
      if 'h' in q: print(q['i'],'kost',round(q['cost']),'dx',q['dx'],'dz',q['dz'],'dh',round(math.degrees(q['h'])-q['az'],1),'pitch',round(math.degrees(q['pt']),1),'rol',round(math.degrees(q['rl']),1))
