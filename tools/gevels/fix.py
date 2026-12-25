# Werkt auto's, struiken en palen op een gevel weg: eerst met een buurfoto waar de muur vrij is, dan met muur van hetzelfde huis
import json,os,numpy as np,cv2
from masks import M
from tegels import T
try: from views import V
except ImportError: V={}
def rects(Q,w,h):
    m=np.zeros((h,w),bool)
    for q in Q:m[max(0,round(q[1]*h)):round(q[3]*h)+(q[3]>=1),max(0,round(q[0]*w)):round(q[2]*w)+(q[2]>=1)]=1
    return m
def blend(a,b,m):
    """b in a zetten binnen m, met kleur gelijkgetrokken op de rand"""
    k=np.ones((15,15),np.uint8);ring=(cv2.dilate(m.astype(np.uint8),k)>0)&~m
    if ring.sum()>50:
        g=np.median(a[ring],0)/np.maximum(np.median(b[ring],0),1);b=np.clip(b*np.clip(g,.5,1.5),0,255)
    s=cv2.GaussianBlur(m.astype(np.float32),(0,0),2.2);s=np.where(m,np.maximum(s,.5)*2-1,0)[...,None];s=np.where(cv2.erode(m.astype(np.uint8),np.ones((9,9),np.uint8),borderValue=1)[...,None]>0,1,s)
    return a*(1-s)+b*s
def fill(a,m):
    """elk los obstakel apart, met alleen de muur eromheen: veel sneller dan de hele gevel"""
    n,l,st,_=cv2.connectedComponentsWithStats(m.astype(np.uint8));H,W=m.shape;a=a.copy()
    for i in range(1,n):
        x,y,w,h=st[i][:4];p=max(60,int(.75*max(w,h)));s=slice(max(0,y-p),min(H,y+h+p)),slice(max(0,x-p),min(W,x+w+p));a[s]=np.where((l[s]==i)[...,None],fill1(a[s],m[s]),a[s])
    return a
def fill1(a,m):
    """opvullen met verschoven stukken van dezelfde gevel"""
    h,w=m.shape;pad=8;A=cv2.copyMakeBorder(np.clip(a,0,255).astype(np.uint8),pad,pad,pad,pad,cv2.BORDER_REFLECT);mm=cv2.copyMakeBorder((~m).astype(np.uint8)*255,pad,pad,pad,pad,cv2.BORDER_REPLICATE)
    lab=cv2.cvtColor(A,cv2.COLOR_RGB2LAB);out=np.zeros_like(lab);cv2.setRNGSeed(7);cv2.xphoto.inpaint(lab,mm,out,cv2.xphoto.INPAINT_SHIFTMAP);g=(out.sum(-1)==0).astype(np.uint8);o=cv2.cvtColor(out,cv2.COLOR_LAB2RGB);o=cv2.inpaint(o,cv2.dilate(g,np.ones((3,3),np.uint8)),5,cv2.INPAINT_TELEA) if g.any() else o;o=o[pad:-pad,pad:-pad].astype(float)
    return np.where(m[...,None],o,a)
def clone(a,q):
    """q = doelrechthoek + (sx,sy): stuk van dezelfde gevel kopieren; of + ((r,g,b),): effen kleur"""
    h,w=a.shape[:2];x0,y0,x1,y1=[round(v*k) for v,k in zip(q[:4],(w,h,w,h))];m=np.zeros((h,w),bool);m[y0:y1,x0:x1]=1;b=a.copy()
    if len(q)==5:b[y0:y1,x0:x1]=np.array(q[4])*(.92+.16*np.random.default_rng(3).random((y1-y0,x1-x0,1)))
    else:
        X=np.arange(x1-x0)+round(q[4]*w);Y=np.arange(y1-y0)+round(q[5]*h);X=np.abs((X+w-1)%(2*w-2)-(w-1));Y=np.minimum(Y,h-1);b[y0:y1,x0:x1]=a[Y][:,X]
    s=cv2.GaussianBlur(cv2.copyMakeBorder(m.astype(np.float32),9,9,9,9,cv2.BORDER_REPLICATE),(0,0),1.3)[9:-9,9:-9,None];return a*(1-s)+b*s
def tile(a,q):
    h,w=a.shape[:2];x0,y0,x1,y1=[round(v*k) for v,k in zip(q[:4],(w,h,w,h))];u0,v0,u1,v1=[round(v*k) for v,k in zip(q[4],(w,h,w,h))];p=a[v0:v1,u0:u1]
    if len(q)>5:r=a[max(0,y0-round(.05*h)):y0-2,x0:x1].reshape(-1,3);p=p*np.clip(np.median(r,0)/np.maximum(np.median(p.reshape(-1,3),0),1),.7,1.4)
    p=np.concatenate([p,p[:,::-1]],1);p=np.concatenate([p,p[::-1]],0);n=[(y1-y0)//p.shape[0]+1,(x1-x0)//p.shape[1]+1];b=a.copy();b[y0:y1,x0:x1]=np.tile(p,(n[0],n[1],1))[:y1-y0,:x1-x0];m=np.zeros((h,w),np.float32);m[y0:y1,x0:x1]=1
    s=cv2.GaussianBlur(cv2.copyMakeBorder(m,9,9,9,9,cv2.BORDER_REPLICATE),(0,0),1.3)[9:-9,9:-9,None];return a*(1-s)+b*s
def repair(id,a):
    if id not in M:return a
    h,w=a.shape[:2];m=rects(M[id],w,h)
    for q in T.get(id,[]):
        a=clone(a,q[:4]+tuple(q[4])) if len(q[4])==2 else clone(a,q[:4]+(q[4],)) if len(q[4])==3 else tile(a,q);m&=~rects([q[:4]],w,h)
    for v in V.get(id,[]):   # (foto, [vrije rechthoeken] of None = alles)
        j,free=v;f=f'pano/alt/{id}_{j}.png'
        b=cv2.imread(f)[...,::-1].astype(float);b=cv2.resize(b,(w,h)) if b.shape[:2]!=(h,w) else b
        u=m&(b.sum(-1)>0)
        if free is not None:u&=rects(free,w,h)
        if u.any():a=blend(a,b,u);m&=~u
    return fill(a,m) if m.any() else a
