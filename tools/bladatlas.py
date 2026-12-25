# Maakt groen.webp (4x4 cellen van 512): twijgen, kale takken, haagmuren en haagtoppen uit gescande bladeren (ambientCG, CC0)
import sys,os,cv2,glob,numpy as np,math,random
from PIL import Image
random.seed(7);C=512;cv2.setNumThreads(1)
STEEL=dict(LeafSet012='r',LeafSet019='r',LeafSet030='r',LeafSet028='l')
def laad(k,keep=None):
    a=cv2.imread(glob.glob(f'boom/{k}_Color.*')[0]).astype('f4');m=cv2.imread(glob.glob(f'boom/{k}_Opacity.*')[0],0)
    _,_,s,_=cv2.connectedComponentsWithStats((m>128).astype('u1'));o=[]
    for x,y,w,h,n in s[1:]:
        if n<a.shape[0]**2*.004:continue
        q=np.dstack([a[y:y+h,x:x+w],m[y:y+h,x:x+w].astype('f4')])
        d=STEEL.get(k)
        if d=='r':q=np.rot90(q,-1)
        if d=='l':q=np.rot90(q,1)
        q=np.ascontiguousarray(q);f=min(1,170/q.shape[0]);o.append(cv2.resize(q,None,fx=f,fy=f,interpolation=cv2.INTER_AREA))
    return [o[i] for i in keep] if keep else o
def stempel(doel,q,x,y,hoek,lang,licht,tint=(1,1,1),wrap=False,plat=1.):
    # steel van het blad op (x,y), wijst volgens hoek (0 = omhoog), lengte in pixels
    h,w=q.shape[:2];s=lang/h;c,n=math.cos(hoek),math.sin(hoek)
    # bron (u,v): steel op (w/2,h)
    M=np.array([[c*s*plat,-n*s,0],[n*s*plat,c*s,0]],'f4');M[:,2]=[x-(M[0,0]*w/2+M[0,1]*h),y-(M[1,0]*w/2+M[1,1]*h)]
    if s<.5:
        k=max(1,int(.5/s)+1);q=cv2.resize(q,(max(2,w//k),max(2,h//k)),interpolation=cv2.INTER_AREA);f=w/q.shape[1];g=h/q.shape[0];M[:,0]*=f;M[:,1]*=g
    H,W=doel.shape[:2]
    for ox in((-W,0,W) if wrap else(0,)):
        for oy in((-H,0,H) if wrap else(0,)):
            if wrap and not(-lang<x+ox<W+lang and -lang<y+oy<H+lang):continue
            N=M.copy();N[0,2]+=ox;N[1,2]+=oy
            cx,cy=x+ox,y+oy;x0,x1=int(max(0,cx-lang*1.1)),int(min(W,cx+lang*1.1));y0,y1=int(max(0,cy-lang*1.1)),int(min(H,cy+lang*1.1))
            if x1<=x0 or y1<=y0:continue
            N[0,2]-=x0;N[1,2]-=y0;r=cv2.warpAffine(q,N,(x1-x0,y1-y0),flags=cv2.INTER_LINEAR);al=r[...,3:]/255.
            d=doel[y0:y1,x0:x1];sch=np.clip(cv2.GaussianBlur(al,(0,0),3)[...,None]*.35 if al.ndim==3 else 0,0,1)
            d[...,:3]=d[...,:3]*(1-sch);d[...,:3]=d[...,:3]*(1-al)+r[...,:3]*np.array(tint,'f4')*licht*al;d[...,3:]=np.maximum(d[...,3:],al*255)
def lijn(doel,pts,w0,w1,kl):
    n=len(pts)-1;H,W=doel.shape[:2];X=[p[0] for p in pts];Y=[p[1] for p in pts];r=w0+3
    x0,x1,y0,y1=int(max(0,min(X)-r)),int(min(W,max(X)+r)),int(max(0,min(Y)-r)),int(min(H,max(Y)+r))
    if x1<=x0 or y1<=y0:return
    m=np.zeros((y1-y0,x1-x0),'f4')
    for i in range(n):
        w=w0+(w1-w0)*i/n;a,b=pts[i],pts[i+1];cv2.line(m,(int((a[0]-x0)*16),int((a[1]-y0)*16)),(int((b[0]-x0)*16),int((b[1]-y0)*16)),1.,max(1,round(w)),cv2.LINE_8,4)
    d=doel[y0:y1,x0:x1];al=np.clip(m,0,1)[...,None];d[...,:3]=d[...,:3]*(1-al)+np.array(kl,'f4')*al;d[...,3:]=np.maximum(d[...,3:],al*255)
def tak(x,y,h,l,krom=.25,n=7):
    p=[(x,y)]
    for i in range(n):h+=random.uniform(-krom,krom)/2;x+=math.sin(h)*l/n;y-=math.cos(h)*l/n;p.append((x,y))
    return p
def twijg(L,lang,dicht,tint=(1,1,1),hout=(38,52,66),spreid=1.):
    A=np.zeros((C,C,4),'f4');A[...,:3]=np.mean([q[q[...,3]>200][:,:3].mean(0) for q in L],0)*.7
    hoofd=tak(C/2,C-4,0,C*.8,.22,9);zij=[]
    for i,p in enumerate(hoofd[1:]):
        for s in(-1,1):zij.append(tak(*p,s*random.uniform(.55,1.15)*spreid,C*random.uniform(.25,.45)*(1-.05*i),.3,6))
    lijn(A,hoofd,6,2,hout)
    for z in zij:lijn(A,z,3,1.2,hout)
    B=[]
    for t in zij+[hoofd]:
        for i in range(len(t)-1):
            for _ in range(dicht):
                f=random.random();p=[t[i][k]+(t[i+1][k]-t[i][k])*f for k in(0,1)];h=math.atan2(t[i+1][0]-t[i][0],-(t[i+1][1]-t[i][1]));B.append((p,h+random.choice((-1,1))*random.uniform(.2,1.3)))
    random.shuffle(B);n=len(B)
    for i,(p,h) in enumerate(B):
        l=lang*random.uniform(.7,1.15);m=l*1.02
        if not(m<p[0]+math.sin(h)*l+m/2 and 4<p[0]+math.sin(h)*l<C-4 and 4<p[1]-math.cos(h)*l<C-2):continue
        stempel(A,random.choice(L),*p,h,l,(.42+.62*i/n)*random.uniform(.88,1.1),tint,plat=random.uniform(.6,1.))
    return A
def kaal():
    S=2;A=np.zeros((C*S,C*S,4),'f4');A[...,:3]=(52,60,70)
    def g(x,y,h,l,w,d):
        t=tak(x,y,h,l,.35,7);lijn(A,t,w,w*.6,np.array((58,68,80),'f4')*random.uniform(.8,1.15))
        if d==0:return
        for i,p in enumerate(t[1:]):
            if random.random()<.88:g(*p,h+(1 if i%2 else -1)*random.uniform(.35,.85),l*random.uniform(.4,.62)*(1-.05*i),max(1.6,w*.55),d-1)
    g(C*S/2,C*S-4,0,C*S*.62,11,3);return cv2.resize(A,(C,C),interpolation=cv2.INTER_AREA)
def muur(L,lang,n,tint=(1,1,1),omhoog=1.):
    A=np.zeros((C,C,4),'f4');A[...,:3]=np.mean([q[q[...,3]>200][:,:3].mean(0) for q in L],0)*.1;A[...,3]=255
    for i in range(n):
        f=i/n;stempel(A,random.choice(L),random.random()*C,random.random()*C,random.gauss(0,.8)*omhoog,lang*random.uniform(.7,1.15),(.2+.85*f**1.3)*random.uniform(.85,1.12),tint,True,random.uniform(.6,1.))
    A[...,3]=255;return A
g24,g14,bux,m27,m28,m21,q30,q12,spar,b11,laur=[laad(k) for k in('LeafSet024','LeafSet014','LeafSet002','LeafSet027','LeafSet028','LeafSet021','LeafSet030','LeafSet012','LeafSet019','LeafSet011','LeafSet022')]
spar=[cv2.resize(q,None,fx=1,fy=1) for q in spar]
TAKEN=[lambda:twijg(g24,58,3,(.85,.9,.9)),
 lambda:twijg(m21+m27[:3],80,2,(.9,.95,1)),
 lambda:twijg(q12+q30[:6],66,3,(.85,.88,.92)),
 lambda:twijg(spar,150,1,(.62,.66,.68),spreid=.8),
 lambda:kaal(),
 lambda:twijg(g14,60,3,(.62,.72,.68)),
 lambda:twijg(m27+m28[:9],80,2,(.85,.9,.95)),
 lambda:kaal(),
 lambda:muur(bux,66,1500,(.72,.78,.7)),
 lambda:muur(b11+q12[:2],52,1500,(.75,.8,.85)),
 lambda:muur(spar,120,900,(.6,.66,.66),.5),
 lambda:muur(laur,84,800,(.7,.78,.72)),
 lambda:twijg(bux,72,2,(.72,.78,.7),spreid=.6),
 lambda:twijg(b11,54,3,(.75,.8,.85),spreid=.7),
 lambda:twijg(spar,120,1,(.6,.66,.66),spreid=.6),
 lambda:twijg(laur,92,1,(.7,.78,.72),spreid=.6)]
def doe(i):
    random.seed(100+i);np.random.seed(i);cv2.setNumThreads(1);return TAKEN[i]()
if len(sys.argv)>1:
    for i in map(int,sys.argv[1].split(',')):np.save(f'boom/c{i}.npy',np.clip(doe(i),0,255).astype('u1'))
    sys.exit()
cel=[np.load(f'boom/c{i}.npy') for i in range(16)]
A=np.concatenate([np.concatenate(cel[i:i+4],1) for i in(0,4,8,12)]);A=np.clip(A,0,255).astype('u1')
im=Image.fromarray(cv2.cvtColor(A,cv2.COLOR_BGRA2RGBA));im.save('boom/groen.webp',quality=78,alpha_quality=70,method=6,exact=True)
b=Image.new('RGBA',im.size,(150,170,190,255));b.alpha_composite(im);b.convert('RGB').resize((1400,1400)).save('shots/su.jpg')
import os;print(os.path.getsize('boom/groen.webp'))
k=cv2.imread('boom/Bark012_Color.jpg');k7=cv2.imread('boom/Bark001_Color.jpg');b=cv2.resize(k7,(512,512),interpolation=cv2.INTER_AREA);cv2.imwrite('boom/schors.jpg',b,[1,84]);cv2.imwrite('boom/schorsn.jpg',cv2.resize(cv2.imread('boom/Bark001_NormalGL.jpg'),(512,512),interpolation=cv2.INTER_AREA),[1,84])
