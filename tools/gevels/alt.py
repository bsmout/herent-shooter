# zoekt elke gevel met een obstakel op buurfoto's: zelfde horizon, dus alleen schaal k en zijwaartse plaats zijn onbekend
from pack2 import *
from masks import M
from fix import rects
import os,sys
from multiprocessing import Pool
cv2.setNumThreads(1);R={r['id']:r for r in json.load(open('pano/rects.json'))};os.makedirs('pano/alt',exist_ok=True);_B={}
def feat(a):
    g=cv2.GaussianBlur(cv2.cvtColor(np.clip(a,0,255).astype(np.uint8),cv2.COLOR_RGB2GRAY),(0,0),1).astype(np.float32);x,y=cv2.Sobel(g,5,1,0),cv2.Sobel(g,5,0,1);m=np.sqrt(np.hypot(x,y));return m/(cv2.GaussianBlur(m,(0,0),25)+2)
def wide(j,sd,sc):
    X,Y=np.meshgrid(-420+(np.arange(int(2000*sc))+.5)/sc,-120+(np.arange(int(860*sc))+.5)/sc);d=np.stack([np.full_like(X,FF),X-CW/2,HY-Y],-1).astype(np.float32)@frame(LV[str(j)],1 if sd=='R' else -1).astype(np.float32);d/=np.linalg.norm(d,axis=-1,keepdims=True)
    m=img(j);h,w=m.shape[:2];return cv2.remap(m,((.5+np.arctan2(d[...,1],d[...,0])/2/math.pi)*w-.5).astype(np.float32),((.5-np.arcsin(d[...,2])/math.pi)*h-.5).astype(np.float32),cv2.INTER_AREA,borderMode=cv2.BORDER_WRAP)[...,::-1]
def job(id):
    r=R[id];i0,sd=int(r['ph'][:-1]),r['ph'][-1];x0,x1,y0,y1=r['box'];w,h=r['b'][2]-r['b'][0],r['b'][3]-r['b'][1];out=[]
    sc=.8;tw,th=int((x1-x0)*sc),int((y1-y0)*sc);A=crop(r['ph'],x0,x1,y0,y1,tw,th).astype(np.uint8);mk=(~rects(M[id],tw,th)).astype(np.uint8)
    for j in [i0+d for d in(-1,1,-2,2)]:
        if str(j) not in LV or L[j]['seq']!=L[i0]['seq']:continue
        B=wide(j,sd,sc);fB=feat(B);best=(-1,)
        def score(k,rng=9):
            w_,h_=int(tw*k),int(th*k)
            if w_<45 or w_>1500 or h_<35:return -1,0,0
            ty=int(((HY+(y0-HY)*k)+120)*sc);c0=max(0,rng-ty) if ty-rng<0 else 0;top=max(0,ty-rng);cut=max(0,rng-ty);t=feat(cv2.resize(A,(w_,h_),interpolation=cv2.INTER_AREA));m=cv2.resize(mk,(w_,h_),interpolation=cv2.INTER_NEAREST)
            c=max(0,-ty+rng);t=t[c:];m=m[c:];band=fB[top:min(fB.shape[0],ty+h_+rng)]
            hh=min(t.shape[0],band.shape[0]-4)
            if hh<30 or m[:hh].mean()<.12:return -1,0,0
            s=cv2.matchTemplate(band,t[:hh],cv2.TM_CCOEFF_NORMED,mask=m[:hh].astype(np.float32));s[~np.isfinite(s)]=-1;_,v,_,p=cv2.minMaxLoc(s);return v,p[0],top+p[1]-c
        for k in np.geomspace(.42,2.4,54):
            v,X,Y=score(k)
            if v>best[0]:best=(v,k,X,Y)
        if best[0]<0:continue
        for k in best[1]*np.linspace(.975,1.025,11):
            v,X,Y=score(k,5)
            if v>best[0]:best=(v,k,X,Y)
        v,k,X,Y=best;gx,gy=X/sc-420,Y/sc-120
        if v<.27:continue
        a=crop(f'{j}{sd}',gx,gx+(x1-x0)*k,gy,gy+(y1-y0)*k,w,h);cv2.imwrite(f'pano/alt/{id}_{j}.png',np.clip(a,0,255).astype(np.uint8)[...,::-1]);out.append((j,round(float(v),2),round(float(k),2)))
    return id,out
if __name__=='__main__':
    P=sys.argv[1:] or list(M)
    with Pool(2) as p:
        for id,o in p.imap_unordered(job,P):print(id,o,flush=True)
