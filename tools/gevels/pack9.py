# Acht gebouwen op nieuwe Panoramax-foto's -> gevels5.jpg + aanvulling van gevels.json. Gebruik: pack9.py <oude gevels.json> [test]
import sys;sys.path.insert(0,'.')
from sheet2 import *
from PIL import Image
OUT='/home/smout/herent-shooter/';LV=json.load(open('pano/level.json'));_i={}
def img(i):
    if i not in _i:_i.clear();_i[i]=cv2.imread(f"pano/{L[i]['id']}.jpg")
    return _i[i]
def crop(i,side,x0,x1,y0,y1,w,h):
    s=2;X,Y=np.meshgrid(x0+(np.arange(w*s)+.5)/(w*s)*(x1-x0),y0+(np.arange(h*s)+.5)/(h*s)*(y1-y0));d=np.stack([np.full_like(X,330),X-580,560-Y],-1)@frame(LV[str(i)],side);d/=np.linalg.norm(d,axis=-1,keepdims=True);m=img(i);H,W=m.shape[:2]
    a=cv2.remap(m,((.5+np.arctan2(d[...,1],d[...,0])/2/math.pi)*W-.5).astype(np.float32),((.5-np.arcsin(d[...,2])/math.pi)*H-.5).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP);return cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA)[...,::-1].astype(float)
def vul(a,R):
    h,w=a.shape[:2];m=np.zeros((h,w),bool)
    for q in R:m[int(q[1]*h):int(np.ceil(q[3]*h)),int(q[0]*w):int(np.ceil(q[2]*w))]=1
    lab=cv2.cvtColor(np.clip(a,0,255).astype(np.uint8),cv2.COLOR_RGB2LAB);o=np.zeros_like(lab);cv2.setRNGSeed(7);cv2.xphoto.inpaint(lab,(~m).astype(np.uint8)*255,o,cv2.xphoto.INPAINT_SHIFTMAP);gat=(o.sum(-1)==0).astype(np.uint8);o=cv2.cvtColor(o,cv2.COLOR_LAB2RGB)
    if gat.any():o=cv2.inpaint(o,cv2.dilate(gat,np.ones((3,3),np.uint8)),5,cv2.INPAINT_TELEA)
    return np.where(m[...,None],o,a).astype(float)
def toon(a,doel=.16):
    l=(np.clip(a,0,255)/255)**2.2;h=len(l);c=np.median(l[int(h*.05):int(h*.93)].reshape(-1,3),0);m=c@[.21,.72,.07]
    if c[2]>c[0]*.95:wb=(m/c)**.8;wb/=(c*wb)@[.21,.72,.07]/m;l=l*wb;c=c*wb
    g=float(np.clip(doel/m,.8,4.5));l*=g;l=l/(1+np.maximum(l-.6,0)*.8);return(np.clip(l,0,1)**(1/2.2)*255).astype(np.uint8),c*g
def kop(a,D):   # stukken muur kopiëren: doel x0,y0,x1,y1, bron x0,y0 (fracties)
    h,w=a.shape[:2]
    for x0,y0,x1,y1,sx,sy in D:
        X0,Y0,X1,Y1=int(x0*w),int(y0*h),int(x1*w),int(y1*h);S0,T0=int(sx*w),int(sy*h);a[Y0:Y1,X0:X1]=a[T0:T0+Y1-Y0,S0:S0+X1-X0].copy()
    return a
def kol(a,f,n):
    h,w=a.shape[:2];y=int(f*h);r=np.random.default_rng(n);a[y:]=cv2.GaussianBlur(np.median(a[y-4:y],0)[None],(0,0),1.6)*np.linspace(1,.75,h-y)[:,None,None]*(.94+.12*cv2.GaussianBlur(r.random((h-y,w)),(0,0),1.2)[...,None]);return a
fx=lambda x0,x1:lambda x:(x-x0)/(x1-x0)
# n, stukken [(foto, zijde, x0, x1)], y0, y1, hoogte (m), punten op de muren, opties
S=[(1402,[(380,1,296,905)],10,600,13.6,[(463.5,231)],dict(kop=[(0,0,.36,.155,.4,0),(0,.155,.075,.82,.085,.155)],m=[(0,.8,.09,.9),(.62,.59,.695,.655)],kol=.88)),
 (3,[(379,1,275,1139)],186,600,10.2,[(449.8,231.5),(444.8,228.8),(438.6,229.9)],dict(kop=[(.604,0,.72,.045,.4,.02)],kol=.925)),
 (1162,[(439,1,513,1045)],227,640,7.6,[(390,-207)],dict(vk=[(.35,.83,.6)])),
 (823,[(436,1,185,670),(435,1,357,1075),(433,1,422,664)],268,640,10.0,[(405,-181)],dict(kol=.815,ppm=44)),
 (142,[(364,1,345,497)],436,576,10.2,[(239,234.4)],dict(kop=[(0,.55,.12,.87,.40,.55),(0,.87,.525,1,.0,.44),(.64,.9,1,1,.5,.44)],ppm=44)),
 (239,[(346,1,208,375)],325,574,9.0,[(5,172)],dict(ppm=60)),
 (319,[(326,1,215,640)],412,604,7.2,[(-283,211),(-289.6,212.1),(-291.5,212)],dict(kop=[(0,0,.145,.17,.2,.455),(0,.17,.145,.34,.3,.455),(0,.34,.145,.47,.25,.47),(.145,0,.3,.05,.4,.5),(.813,0,1,.17,.2,.455),(.9,.17,1,.34,.3,.455),(.9,.34,1,.47,.25,.47),(0,0,.72,.03,0,.5)],ppm=52)),
 (330,[(346,-1,340,697),(346,-1,560,697)],343,606,10.6,[(-2,147.5)],dict(verd=1,ppm=44)),
 (850,[(60,-1,528,870)],511,597,6.4,[(410.5,-306)],dict(kop=[(.25,.68,.32,1,.15,.68),(.49,.7,.75,1,0,.7),(.75,.7,1,1,0,.7),(.83,0,1,.13,.02,0)],kol=.86,ppm=36))]
KL={319:(3,(.62,.61,.58)),823:(5,(.27,.235,.19)),1162:(5,(.075,.07,.065))}
R=[];mean=np.array(json.load(open(OUT+'mat.json'))['mean'])
for n,st,y0,y1,H,pt,o in S:
    P=PO[n];E=[(a,c,math.dist(a,c)) for a,c in zip(P,P[1:]+P[:1])];Q=[min(E,key=lambda e:math.dist(((e[0][0]+e[1][0])/2,(e[0][1]+e[1][1])/2),p)) for p in pt]
    a,c=Q[0][0],Q[-1][1];k=max(Q,key=lambda e:e[2]);u=((k[1][0]-k[0][0])/k[2],(k[1][1]-k[0][1])/k[2]);T=lambda p,a=a,u=u:(p[0]-a[0])*u[0]+(p[1]-a[1])*u[1];wd=T(c);ppm=o.get('ppm',50);h=round(H*ppm);tot=sum(s[3]-s[2] for s in st);D=[]
    for i,sd,x0,x1 in st:D.append(crop(i,sd,x0,x1,y0,y1,round(wd*ppm*(x1-x0)/tot),h))
    if n==823:   # drie foto's: belichting en kleur gelijk maken op de grijze luifelband
        L_=[(np.clip(d,1,255)/255)**2.2 for d in D];r=np.median(L_[0][int(.17*h):int(.21*h),:].reshape(-1,3),0) if 0 else None
    im=np.concatenate(D,1);w=im.shape[1]
    if 'verd' in o:
        f=lambda y:int((y-y0)/(y1-y0)*h);v=im[f(376):f(440)].copy();im[f(440):f(440)+len(v)]=v;b=im[f(376):f(438)];b=cv2.resize(b,(w,f(596)-f(512)));im[f(504):]=np.median(im[f(428):f(434)],0)[None];im[f(512):f(512)+len(b)]=b
    if 'kop' in o:im=kop(im,o['kop'])
    if 'm' in o:im=vul(im,o['m'])
    for x0,y,x1 in o.get('vk',[]):X0,X1,Y_=int(x0*w),int(x1*w),int(y*h);im[Y_:,X0:X1]=im[Y_-3:Y_,X0:X1].mean(0)*np.linspace(1,.72,h-Y_)[:,None,None]
    if 'kol' in o:im=kol(im,o['kol'],n)
    im,cl=toon(im,.2 if n in(823,319) else .16);R.append(dict(n=n,im=im,w=w,h=h,H=H,Q=Q,T=T,wd=wd,c=cl,u=u,a=a));print(n,'breed %.1f px/m foto %.1f hoog %.1f lidar %.1f'%(wd,tot/wd,H,W_['b'][n]['h']),[(tuple(map(int,q[0])),round(q[2],1)) for q in Q])
AW=2048;rij=[];Y=0
for q in sorted(R,key=lambda q:-q['h']):
    if q['w']+8>AW:q['im']=cv2.resize(q['im'],(AW-8,q['h']),interpolation=cv2.INTER_AREA);q['w']=AW-8
    r=next((r for r in rij if r[1]+q['w']+8<=AW and r[2]>=q['h']),None)
    if not r:r=[Y,0,q['h']];rij.append(r);Y+=q['h']+8
    q['pos']=(r[1]+4,r[0]+4);r[1]+=q['w']+8
AH=(Y+3)//4*4;A=np.full((AH,AW,3),85,np.uint8)
for q in R:X,Y=q['pos'];w,h=q['w'],q['h'];A[Y-4:Y+h+4,X-4:X+w+4]=cv2.resize(q['im'],(w+8,h+8));A[Y:Y+h,X:X+w]=q['im'];q['U']=lambda v,q=q:round((q['pos'][0]+.5+(q['w']-1)*v)/AW,5);q['V']=lambda v,q=q:round(1-(q['pos'][1]+.5+(q['h']-1)*v)/AH,5)
Image.fromarray(A).save('atlas5.jpg',quality=88);print('atlas',AW,AH)
if sys.argv[2:]==['test']:sys.exit()
G=json.load(open(sys.argv[1]));N={q['n'] for q in R};G['f']=[f for f in G['f'] if f['i'] not in N];G['add']=[a for a in G['add'] if a.get('q')!=9];f=[]
for q in R:
    n=q['n'];b=W_['b'][n]
    for a,c,l in q['Q']:
        t=[min(1,max(0,q['T'](p)/q['wd'])) for p in(a,c)]
        if n==823:   # Belfius steekt boven de rest uit
            k=485/1445;m=[a[0]+(c[0]-a[0])*k,a[1]+(c[1]-a[1])*k];lo=(640-322)/(640-268);f.append(dict(i=n,t=4,e=[round(v,2) for v in(*a,*m)],g=b['g'],h=10.0,uv=[q['U'](0),q['V'](1),q['U'](k),q['V'](0)]));f.append(dict(i=n,t=4,e=[round(v,2) for v in(*m,*c)],g=b['g'],h=round(10*lo,2),uv=[q['U'](k),q['V'](1),q['U'](1),q['V'](1-lo)]))
            nn=(-(c[1]-a[1])/l,(c[0]-a[0])/l);D=7;p=[a,m,[m[0]-nn[0]*D,m[1]-nn[1]*D],[a[0]-nn[0]*D,a[1]-nn[1]*D]];G['add'].append(dict(q=9,k=0,g=b['g'],h=10.0,p=[round(v,2) for z in p for v in z],m=[7,[1.5,1.45,1.3]]))
        else:f.append(dict(i=n,t=4,e=[round(v,2) for v in(*a,*c)],g=b['g'],h=q['H'],uv=[q['U'](t[0]),q['V'](1),q['U'](t[1]),q['V'](0)]))
    c=q['c'];lu=c@[.21,.72,.07];c=c/lu;L_=[0,1,2,3,4,5,7];j=L_[int(np.argmin([np.abs(np.log(c)-np.log(mean[j]/(mean[j]@[.21,.72,.07]))).sum()+(.25 if j==5 else 0) for j in L_]))];tn=c/(mean[j]/(mean[j]@[.21,.72,.07]))*float(np.clip(max(.16,lu)/(mean[j]@[.21,.72,.07]),.55,1.5))
    if n in KL:j=KL[n][0];tn=np.array(KL[n][1])/mean[j]
    G['b'][str(n)]=d=dict(h=8.55 if n==823 else q['H'],m=[j,[round(float(v),2) for v in np.clip(tn,.3,6)]]);print(n,d)
    if n in(142,330) and b.get('r'):d['r']=[*b['r'][:2],round(q['H']+2.6,2),.5];d.pop('h')
G['f']+=f;json.dump(G,open(OUT+'gevels.json','w'),separators=(',',':'));Image.fromarray(A).save(OUT+'gevels5.jpg',quality=84);print(len(f),'vlakken')
