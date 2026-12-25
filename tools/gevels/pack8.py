# Nieuwe gevels (buiten het centrum) -> gevels4.jpg + aanvulling van gevels.json. Gebruik: pack8.py [test]
import sys;sys.path.insert(0,'.')
from sheet2 import *
from voor import kijk
from PIL import Image
OUT='/home/smout/herent-shooter/';BRON=sys.argv[1]
LV=json.load(open('pano/level.json'))
# gebouw, foto, midden van het aanzicht, lengte van de muur, stuk van de muur (m), links, rechts, dakrand, voet, opties
S=[(1881,95,850,8.6,None,285,1415,50,800,{}),(1879,94,850,7.1,None,268,1137,33,798,dict(m=[(.9,.88,1,1)])),
(1872,93,850,12.9,(0,9.02),-90,1085,14,798,dict(m=[(.82,.8,1,1)])),(1872,93,850,12.9,(9.02,12.9),1085,1590,385,800,dict(m=[(0,.55,.1,1),(.9,.5,1,.72)],los=1)),
(1737,133,580,18.4,None,203,705,440,605,dict(kol=.6)),(1747,152,580,15,None,545,922,512,590,{}),(1745,149,580,'5.1+8.9',None,530,920,517,586,{}),
(1746,147,580,4.8,None,332,481,512,597,{}),(1746,147,580,8.9,None,493,704,516,590,dict(los=1)),(1742,135,580,'4.4+2.9+6.1',None,354,674,499,578,dict(m=[(0,.58,.23,1),(.7,.74,.75,1)])),
(1740,144,580,6.0,None,159,388,500,604,dict(g=[(159,496),(255,428),(388,498)],kol=.955)),(1740,144,580,6.9,None,408,624,512,604,dict(los=1)),
(1944,142,580,19.0,(8.4,19),217,578,413,615,{}),(1920,90,580,7.0,None,239,459,438,598,dict(kol=.75,m=[(.84,.68,1,1)]))]
_i={}
def img(i):
    if i not in _i:_i.clear();_i[i]=cv2.imread(f"pano/{L[i]['id']}.jpg")
    return _i[i]
def crop(i,cx,x0,x1,y0,y1,w,h):
    s=2;X,Y=np.meshgrid(x0+(np.arange(w*s)+.5)/(w*s)*(x1-x0),y0+(np.arange(h*s)+.5)/(h*s)*(y1-y0));d=np.stack([np.full_like(X,330),X-cx,560-Y],-1)@frame(LV[str(i)],1);d/=np.linalg.norm(d,axis=-1,keepdims=True);m=img(i);H,W=m.shape[:2]
    a=cv2.remap(m,((.5+np.arctan2(d[...,1],d[...,0])/2/math.pi)*W-.5).astype(np.float32),((.5-np.arcsin(d[...,2])/math.pi)*H-.5).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP);return cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA)[...,::-1].astype(float)
def vul(a,R):
    h,w=a.shape[:2];m=np.zeros((h,w),bool)
    for q in R:m[int(q[1]*h):int(np.ceil(q[3]*h)),int(q[0]*w):int(np.ceil(q[2]*w))]=1
    A=np.clip(a,0,255).astype(np.uint8);lab=cv2.cvtColor(A,cv2.COLOR_RGB2LAB);o=np.zeros_like(lab);cv2.setRNGSeed(7);cv2.xphoto.inpaint(lab,(~m).astype(np.uint8)*255,o,cv2.xphoto.INPAINT_SHIFTMAP);gat=(o.sum(-1)==0).astype(np.uint8);o=cv2.cvtColor(o,cv2.COLOR_LAB2RGB)
    if gat.any():o=cv2.inpaint(o,cv2.dilate(gat,np.ones((3,3),np.uint8)),5,cv2.INPAINT_TELEA)
    return np.where(m[...,None],o,a).astype(float)
def toon(a):
    l=(np.clip(a,0,255)/255)**2.2;h=len(l);c=np.median(l[int(h*.05):int(h*.93)].reshape(-1,3),0);m=c@[.21,.72,.07]
    if c[2]>c[0]*.95:wb=(m/c)**.8;wb/=(c*wb)@[.21,.72,.07]/m;l=l*wb;c=c*wb
    gn=float(np.clip(.16/m,.8,4.5));l*=gn;l=l/(1+np.maximum(l-.6,0)*.8);return(np.clip(l,0,1)**(1/2.2)*255).astype(np.uint8),c*gn
R=[];mean=np.array(json.load(open(OUT+'mat.json'))['mean'])
def muur(n,l):
    P=PO[n];E=[(a,c,math.dist(a,c)) for a,c in zip(P,P[1:]+P[:1])]
    if isinstance(l,str):
        ls=[float(v) for v in l.split('+')];Q=[min(E,key=lambda e:abs(e[2]-v)) for v in ls];return Q
    return[min(E,key=lambda e:abs(e[2]-l)+(0 if (e[0][1]+e[1][1])/2<=min(p[1] for p in P)+9 else 3))]
for n,i,cx,l,deel,x0,x1,yt,yb,o in S:
    Q=muur(n,l);a,c=Q[0][0],Q[-1][1];k=max(Q,key=lambda e:e[2]);u=((k[1][0]-k[0][0])/k[2],(k[1][1]-k[0][1])/k[2]);T=lambda p,a=a,u=u:(p[0]-a[0])*u[0]+(p[1]-a[1])*u[1]
    s0,s1=deel or(0,T(c));wd=s1-s0;sc=(x1-x0)/wd;H=(yb-yt)/sc;top=min([yt]+[p[1] for p in o.get('g',[])]);ppm=62 if cx==850 else 40
    w,h=round(wd*ppm),round((yb-top)/sc*ppm);im=crop(i,cx,x0,x1,top,yb,w,h)
    if 'kol' in o:
        y=int(o['kol']*h);r=np.random.default_rng(n);im[y:]=np.median(im[y-4:y],0)[None]*(.94+.12*cv2.GaussianBlur(r.random((h-y,w)),(0,0),1.2)[...,None])
    if 'm' in o:im=vul(im,o['m'])
    # lucht boven de dakrand wegwerken
    if 'g' not in o:
        q=im.min(-1)>195
        for X in range(w):
            Y=0
            while Y<h*.06 and q[Y:Y+3,X].any():Y+=1
            if Y:im[:Y+2,X]=im[min(h-1,Y+4),X]
    im,c_=toon(im);R.append(dict(n=n,im=im,w=w,h=h,H=H,Q=Q,T=T,s=(s0,s1),u=u,a=a,o=o,x=(x0,x1),top=top,yt=yt,yb=yb,sc=sc,c=c_));print(n,i,'breed %.1f hoog %.1f lidar %.1f px/m %.0f'%(wd,H,W_['b'][n]['h'],sc),[tuple(map(int,q[0])) for q in Q])
# clubhuis KFC Herent: schuin gefotografeerd, dus eerst rechtzetten
K=kijk(119,-15);y=lambda x,p,q:p[1]+(q[1]-p[1])*(x-p[0])/(q[0]-p[0]);vt=lambda x:y(x,(700,648),(880,668));lt=lambda x:y(x,(515,487),(880,478));D=2.6;B=6.1
Hm=cv2.getPerspectiveTransform(np.float32([[0,0],[B,0],[B,D],[0,D]]),np.float32([[480,vt(480)],[948,vt(948)],[948,lt(948)],[480,lt(480)]]));iv=np.linalg.inv(Hm);pt=lambda x,y:(lambda q:q[:2]/q[2])(iv@[x,y,1]);hl,hr=pt(482,124)[1],pt(945,118)[1];top=max(hl,hr);ppm=62;w,h=round(B*ppm),round(top*ppm);X,Y=np.meshgrid((np.arange(w)+.5)/ppm,top-(np.arange(h)+.5)/ppm);q=np.stack([X,Y,np.ones_like(X)],-1)@Hm.T
im=cv2.remap(K,(q[...,0]/q[...,2]).astype(np.float32),(q[...,1]/q[...,2]).astype(np.float32),cv2.INTER_AREA)[...,::-1].astype(float);f=lambda y:1-y/top;yy=int(f(1.8)*h);rn=np.random.default_rng(4);im[yy:]=np.median(im[yy-5:yy],0)[None]*(.94+.12*cv2.GaussianBlur(rn.random((h-yy,w)),(0,0),1.2)[...,None]);KF=dict(im=toon(im)[0],w=w,h=h,hl=hl,hr=hr,top=top)
q=np.float32([[321,413],[471,399],[471,447],[321,457]]);v=np.array([[0,0],[186,0],[186,60],[0,60]],np.float32);bn=cv2.warpPerspective(K,cv2.getPerspectiveTransform(q,v),(186,60),flags=cv2.INTER_AREA)[...,::-1].astype(float);BN=dict(im=np.clip(bn*1.5,0,255).astype(np.uint8),w=186,h=60);print('clubhuis',round(hl,1),round(hr,1))
AW=2048;A=R+[KF,BN];rij=[];Y=0
for q in sorted(A,key=lambda q:-q['h']):
    r=next((r for r in rij if r[1]+q['w']+8<=AW and r[2]>=q['h']),None)
    if not r:r=[Y,0,q['h']];rij.append(r);Y+=q['h']+8
    q['pos']=(r[1]+4,r[0]+4);r[1]+=q['w']+8
AH=(Y+3)//4*4;T=np.full((AH,AW,3),85,np.uint8)
for q in A:X,Y=q['pos'];w,h=q['w'],q['h'];T[Y-4:Y+h+4,X-4:X+w+4]=cv2.resize(q['im'],(w+8,h+8));T[Y:Y+h,X:X+w]=q['im'];q['U']=lambda v,q=q:round((q['pos'][0]+.5+(q['w']-1)*v)/AW,5);q['V']=lambda v,q=q:round(1-(q['pos'][1]+.5+(q['h']-1)*v)/AH,5)
Image.fromarray(T).save('pano/atlas4.jpg',quality=88);print('atlas',AW,AH)
if sys.argv[2:]==['test']:sys.exit()
G=json.load(open(BRON));f=[];gg=[];Bn={}
for q in R:
    n=q['n'];b=W_['b'][n];s0,s1=q['s'];u=q['u'];nn=(-u[1],u[0]);o=q['o'];vt_=(q['yt']-q['top'])/(q['yb']-q['top'])
    for a,c,l in q['Q']:
        t=[min(1,max(0,(q['T'](p)-s0)/(s1-s0))) for p in(a,c)];P=lambda v:[a[0]+(c[0]-a[0])*v,a[1]+(c[1]-a[1])*v];ta,tc=q['T'](a),q['T'](c);e=[(min(max(v,s0),s1)-ta)/(tc-ta) for v in(ta,tc)];p0,p1=P(e[0]),P(e[1])
        f.append(dict(i=n,t=3,e=[round(v,2) for v in(*p0,*p1)],g=b['g'],h=round(q['H'],2),uv=[q['U'](t[0]),q['V'](1),q['U'](t[1]),q['V'](vt_)]))
    if 'g' in o:
        x0,x1=q['x'];p=[]
        for px,py in o['g']:s=(px-x0)/q['sc'];p.append([round(q['a'][0]+u[0]*s,2),round(b['g']+(q['yb']-py)/q['sc'],2),round(q['a'][1]+u[1]*s,2),q['U']((px-x0)/(x1-x0)),q['V']((py-q['top'])/(q['yb']-q['top']))])
        gg.append(dict(i=n,t=3,n=[round(v,3) for v in nn],p=p[::-1],k=[0,1,2]))
    if 'los' in o:continue
    d={};H=q['H'];a0=q['Q'][0][0];deg=math.degrees(math.atan2(u[1],u[0]));dv=lambda p,r:abs(-math.sin(math.radians(r[0]))*p[0]+math.cos(math.radians(r[0]))*p[1]-r[1])
    nieuw={1881:(5.5,.5),1879:(5.2,.5),1872:(5.3,.5),1740:(5.4,.42),1920:(4.5,.3)}.get(n)
    if nieuw:
        D_,sl=nieuw;m=(a0[0]-nn[0]*D_,a0[1]-nn[1]*D_);an=math.radians(deg);d['r']=[round(deg,2),round(-math.sin(an)*m[0]+math.cos(an)*m[1],2),round(H+D_*sl,2),sl]
    elif b.get('r'):
        r=list(b['r']);D_=max(dv(p,r) for e in q['Q'] for p in e[:2]);al=abs(math.cos(math.radians(r[0]-deg)))>.8
        if al and D_>1.5:r[2]=round(min(max(r[2],H+.8),H+D_*1.3),2);r[3]=round((r[2]-H)/D_,3)
        d['r']=r
    else:d['h']=round(H,2)
    c=q['c'];lu=c@[.21,.72,.07];c=c/lu;L_=[0,1,2,3,4,5,7];j=L_[int(np.argmin([np.abs(np.log(c)-np.log(mean[j]/(mean[j]@[.21,.72,.07]))).sum()+(.25 if j==5 else 0) for j in L_]))]
    if n in(1879,1737):j=5
    tn=c/(mean[j]/(mean[j]@[.21,.72,.07]))*float(np.clip(max(.16,lu)/(mean[j]@[.21,.72,.07]),.55,1.5));d['m']=[j,[round(float(v),2) for v in np.clip(tn,.4,1.8)]];Bn[str(n)]=d;print(n,d)
b=W_['b'][1927];Q=muur(1927,6.1)[0];a,c,l=Q;nn=(-(c[1]-a[1])/l,(c[0]-a[0])/l);r=b['r'];rf=lambda p:r[2]-r[3]*abs(-math.sin(math.radians(r[0]))*p[0]+math.cos(math.radians(r[0]))*p[1]-r[1]);print('dak bij clubhuis',rf(a),rf(c),'foto',KF['hl'],KF['hr'])
P=[(0,0),(1,0),(1,KF['hr']),(0,KF['hl'])];lim=[9,9,rf(c),rf(a)];p=[]
for(s,y),m in zip(P,lim):p.append([round(a[0]+(c[0]-a[0])*s,2),round(b['g']+min(y,m),2),round(a[1]+(c[1]-a[1])*s,2),KF['U'](s),KF['V'](1-y/KF['top'])])
gg.append(dict(i=1927,t=3,n=[round(v,3) for v in nn],p=p,k=[0,1,2,0,2,3]))
a,c,l=min(((a,c,math.dist(a,c)) for a,c in zip(PO[1927],PO[1927][1:]+PO[1927][:1]) if a[1]<-318 and c[1]<-318 and -779<a[0]<-777.5 and c[0]<-780),key=lambda e:abs(e[2]-2.4));e=(l-2.1)/2/l;f.append(dict(i=1927,t=3,v=1,e=[round(a[j]+(c[j]-a[j])*s,2) for s in(e,1-e) for j in(0,1)],g=round(b['g']+3.0,2),h=.72,uv=[BN['U'](0),BN['V'](1),BN['U'](1),BN['V'](0)]))
G['b'].update(Bn);G['f']+=f;G['g']+=gg;json.dump(G,open(OUT+'gevels.json','w'),separators=(',',':'));Image.fromarray(T).save(OUT+'gevels4.jpg',quality=84);print(len(f),'vlakken',len(gg),'veelhoeken')
