# Kia EV6 en Leapmotor B03X, zelf gevormd: zijprofiel + breedte -> vol lichaam, daarop getekende details; velgen uit foto's.
# gebruik: python auto_eigen.py <werkmap met ev/*.jpg> -> ev/<naam>_ruw.json + ev/<naam>.png (daarna auto_eigen.mjs)
import sys,json,numpy as np,cv2
from scipy.interpolate import splprep,splev,RegularGridInterpolator as RG
from scipy.spatial import cKDTree
from scipy.ndimage import map_coordinates
W0=sys.argv[1]+'/ev/'
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def smax(a,b,k):h=np.maximum(k-np.abs(a-b),0)/k;return np.maximum(a,b)+h*h*k/4
D=dict(
ev6=dict(L=4.695,b=.94,r=.362,as_=[1.50,-1.40],belt=1.0,tum=.46,pl=[.52,.68],
 top=[(2.345,.60),(2.325,.72),(2.22,.82),(1.95,.925),(1.55,1.01),(1.12,1.07),(.72,1.28),(.30,1.475),(-.05,1.54),(-.5,1.55),(-1.0,1.505),(-1.45,1.405),(-1.66,1.335),(-1.95,1.20),(-2.2,1.115),(-2.315,1.10)],
 rug=[(-2.30,1.03),(-2.27,.90),(-2.32,.76),(-2.345,.62),(-2.28,.42),(-2.1,.25),(-1.8,.2),(0,.19),(1.8,.2),(2.18,.22),(2.32,.27),(2.335,.42)],
 spiegel=(.80,1.07)),
b03x=dict(L=4.27,b=.905,r=.345,as_=[1.315,-1.29],belt=1.07,tum=.36,pl=[.60,.60],
 top=[(2.135,.62),(2.12,.78),(2.05,.88),(1.9,.945),(1.5,1.03),(1.08,1.09),(.72,1.33),(.35,1.535),(0,1.61),(-.5,1.635),(-1.1,1.62),(-1.6,1.58),(-1.87,1.545)],
 rug=[(-1.85,1.50),(-1.90,1.35),(-1.99,1.14),(-2.07,1.05),(-2.12,.85),(-2.135,.62),(-2.09,.40),(-1.98,.26),(-1.8,.21),(0,.2),(1.8,.21),(2.0,.24),(2.1,.34),(2.13,.48)],
 spiegel=(.74,1.13)))
def glad(P,n=260):
    P=np.array(P);t,_=splprep(P.T,s=0,k=3,u=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T)**.5)]);return np.stack(splev(np.linspace(0,t[1][-1] if 0 else 1,n)*_[-1],t),1)
def bouw(n):
    d=D[n];L=d['L'];h=L/2;sil=np.concatenate([glad(d['top']),glad(d['rug'])]);dense=[];nor=[];q=np.r_[sil,sil[:1]]
    for a,b in zip(q[:-1],q[1:]):
        m=max(2,int(np.hypot(*(b-a))/.004));dense.append(a+(b-a)*((np.arange(m)+.5)/m)[:,None]);nor.append(np.tile([b[1]-a[1],a[0]-b[0]],(m,1))/(np.hypot(*(b-a))+1e-9))
    nor=np.concatenate(nor);opp=np.sum(sil[:,0]*np.roll(sil[:,1],-1)-np.roll(sil[:,0],-1)*sil[:,1]);nor*=np.sign(opp)
    dense=np.concatenate(dense);kd=cKDTree(dense)
    gx,gy=np.arange(-h-.4,h+.7,.005),np.arange(0,2.1,.005);GP=np.stack([q.ravel() for q in np.meshgrid(gx,gy,indexing='ij')],1);gd,gi=kd.query(GP,workers=3);gd=np.where(((GP-dense[gi])*nor[gi]).sum(1)<0,-gd,gd).reshape(len(gx),len(gy)).astype(np.float32)
    rw=d['r']+.045
    def breed(x,y):
        lo=d['b']-.22*np.maximum(.62-y,0)**2*1.6-.10*np.maximum(y-.72,0)-.5*np.maximum(.33-y,0)-.030*np.exp(-((y-.56)/.13)**2)*ss(1.0,.6,x)*ss(-.95,-.5,x)
        for X in d['as_']:rr=np.hypot(x-X,y-d['r']);lo=lo+.020*(1-ss(rw+.05,rw+.075,rr))+(.022*np.exp(-((rr-rw-.1)/.16)**2))
        gr=d['b']-.045-d['tum']*(y-d['belt'])
        return -smax(-lo,-gr,.05)
    def f(x,y,z):
        w=breed(x,y);t=np.clip(np.abs(z)/d['b'],0,1.15)
        bf=(.13+.36*ss(1.0,2.0,x))*ss(.1,.5,x);br=(.10+.17*ss(-1.6,-2.1,x))*ss(-1.0,-1.6,x)
        X=x+bf*t**2.6-br*t**2.8;Y=y+(.055+.05*ss(1.0,1.5,x)*ss(.8,.95,y))*t**2.2*ss(.75,1.0,y)
        ds=map_coordinates(gd,[(X-gx[0])/.005,(Y-gy[0])/.005],order=1,mode='nearest')
        k=.10+.05*ss(1.1,1.5,x);v=smax(np.abs(z)-w,ds,k)
        for A in d['as_']:v=np.maximum(v,-np.maximum(np.hypot(x-A,y-d['r'])-rw,.50-np.abs(z)))
        return v
    return d,breed,f,sil
def net(f,L,st=.02):
    xs=np.arange(-L/2-.05,L/2+.06,st);ys=np.arange(.12,1.72,st);zs=np.arange(-1.02,1.021,st);G=np.meshgrid(xs,ys,zs,indexing='ij');v=f(*G);sh=v.shape
    C=[(i,j,k) for i in(0,1) for j in(0,1) for k in(0,1)];cs=[v[i:sh[0]-1+i,j:sh[1]-1+j,k:sh[2]-1+k] for i,j,k in C];neg=sum((c<0).astype(int) for c in cs);act=(neg>0)&(neg<8)
    som=np.zeros(act.shape+(3,));cnt=np.zeros(act.shape)
    for a in range(8):
        for b in range(a+1,8):
            if sum(p!=q for p,q in zip(C[a],C[b]))!=1:continue
            va,vb=cs[a],cs[b];m=(va<0)!=(vb<0);t=np.where(m,va/np.where(m,va-vb,1),0)
            for q in range(3):som[...,q]+=m*(C[a][q]+(C[b][q]-C[a][q])*t)
            cnt+=m
    ix=-np.ones(act.shape,int);ix[act]=np.arange(act.sum());I=np.argwhere(act);P=(I+som[act]/cnt[act][:,None])*st+[xs[0],ys[0],zs[0]];F=[]
    for q in range(3):
        a,b=[(1,2),(2,0),(0,1)][q];s0=[slice(1,-1)]*3;e=v[tuple(slice(0,-1) if k==q else slice(1,-1) for k in range(3))];g=v[tuple(slice(1,None) if k==q else slice(1,-1) for k in range(3))];m=(e<0)!=(g<0);J=np.argwhere(m)
        for k in range(3):
            if k!=q:J[:,k]+=1
        A=np.eye(3,dtype=int);c=lambda da,db:ix[tuple((J-da*A[a]-db*A[b]).T)];Q=np.stack([c(1,1),c(0,1),c(0,0),c(1,0)],1);om=(e<0)[m];Q[~om]=Q[~om][:,::-1];F.append(Q)
    Q=np.concatenate(F);return P,np.concatenate([Q[:,[0,1,2]],Q[:,[0,2,3]]])
# tekenvellen: 400 beeldpunten per meter, RGBA + 'lak'
S=400
class Vel:
    def __init__(s,x0,x1,y0,y1):s.x0,s.y1=x0,y1;w,h=int((x1-x0)*S),int((y1-y0)*S);s.a=np.zeros((h,w,5),np.float32)
    def pt(s,P):P=np.array(P,float);return np.stack([(P[:,0]-s.x0)*S,(s.y1-P[:,1])*S],1)
    def zet(s,m,kl,lak):m=m[...,None]/255.;c=np.array([*kl,lak,1.],np.float32);s.a=s.a*(1-m)+c*m
    def vlak(s,P,kl,lak=0,zacht=0,sp=0):
        for q in([P,[(-x,y) for x,y in P]] if sp else [P]):
            m=np.zeros(s.a.shape[:2],np.uint8);g=s.pt(glad(list(q)+[q[0]],160) if zacht else q);cv2.fillPoly(m,[(g*16).round().astype(np.int32)],255,cv2.LINE_AA,4);s.zet(m,kl,lak)
    def lijn(s,P,d,kl,lak=0,sp=0,glad_=1):
        for q in([P,[(-x,y) for x,y in P]] if sp else [P]):
            m=np.zeros(s.a.shape[:2],np.uint8);g=s.pt(glad(q,120) if glad_ and len(q)>3 else q);cv2.polylines(m,[(g*16).round().astype(np.int32)],False,255,max(1,round(d*S)),cv2.LINE_AA,4);s.zet(m,kl,lak)
    def ring(s,x,y,a,b,kl,lak=0):m=np.zeros(s.a.shape[:2],np.uint8);c=s.pt([(x,y)])[0];cv2.circle(m,tuple((c*16).round().astype(int)),int(b*S*16),255,-1,cv2.LINE_AA,4);cv2.circle(m,tuple((c*16).round().astype(int)),int(a*S*16),0,-1,cv2.LINE_AA,4);s.zet(m,kl,lak)
    def tekst(s,t,x,y,h,kl):
        (w,_),_b=cv2.getTextSize(t,cv2.FONT_HERSHEY_DUPLEX,1,2);k=h*S/22;c=s.pt([(x,y)])[0];m=np.zeros(s.a.shape[:2],np.uint8);cv2.putText(m,t,(int(c[0]-w*k/2),int(c[1])),cv2.FONT_HERSHEY_DUPLEX,k,255,max(1,round(k*2.4)),cv2.LINE_AA);s.zet(m,kl,0)
LAK=(1,1,1);NAAD=(.10,.10,.10);ZW=(.055,.057,.062);GL=(.075,.09,.105);MAT=(.17,.175,.18);CH=(.80,.82,.84);RO=(.80,.035,.04);WL=(.93,.95,.97)
def teken(n,d):
    h=d['L']/2;r=d['r'];Z=Vel(-h-.1,h+.1,.1,1.75);T=Vel(-h-.1,h+.1,-1.,1.);V=Vel(-1.9,1.9,.1,1.3);A=Vel(-1.9,1.9,.1,1.75);a0,a1=d['as_'];rw=r+.045
    if n=='ev6':
        raam=[(.98,1.045),(.2,1.075),(-.55,1.095),(-1.02,1.125),(-1.42,1.265),(-1.30,1.345),(-1.0,1.42),(-.5,1.465),(0,1.455),(.32,1.395),(.70,1.215)]
        Z.vlak([(1.14,1.05),(.2,1.055),(-1.04,1.105),(-1.46,1.265),(-1.32,1.365),(-1.0,1.44),(-.5,1.487),(0,1.482),(.34,1.43),(.6,1.32)],ZW);Z.vlak(raam,GL);Z.lijn([(1.1,1.05),(.2,1.055),(-.55,1.075),(-1.04,1.107)],.012,CH)
        for P in([(-.10,1.05),(-.17,1.47)],[(-.95,1.08),(-1.03,1.43)]):Z.lijn(P,.075 if P[0][0]>-.5 else .05,ZW,glad_=0)
        Z.lijn([(1.06,1.03),(1.05,.8),(1.0,.5),(.98,.30)],.007,NAAD,1);Z.lijn([(-.10,1.05),(-.11,.8),(-.08,.5),(-.05,.30)],.007,NAAD,1);Z.lijn([(-1.0,1.09),(-1.0,.95),(-.90,.72),(-.84,.45)],.007,NAAD,1)
        for x,y in((.12,.93),(-.80,.955)):Z.vlak([(x-.09,y-.012),(x+.09,y-.018),(x+.09,y+.012),(x-.09,y+.018)],(.55,.55,.55),1);Z.lijn([(x-.09,y-.02),(x+.09,y-.026)],.006,NAAD,1)
        Z.vlak([(1.2,.1),(1.2,.295),(-.75,.345),(-.98,.52),(-1.2,.6),(-1.2,.1)],ZW);Z.lijn([(1.1,.285),(.2,.305),(-.72,.335),(-.90,.45)],.014,CH)
        for x in(a0,a1):Z.ring(x,r,0,rw+.062,ZW)
        T.vlak([(1.13,0),(1.10,.35),(1.02,.68),(.80,.70),(.52,.635),(.24,.56),(.22,0)],GL,sp=0);T.vlak([(1.13,0),(1.10,-.35),(1.02,-.68),(.80,-.70),(.52,-.635),(.24,-.56),(.22,0)],GL)
        for s in(1,-1):
            T.vlak([(1.17,s*.70),(1.02,s*.68),(.80,s*.70),(.52,s*.635),(.24,s*.56),(.20,s*.70),(.5,s*.9),(1.0,s*.95)],ZW);T.vlak([(-1.62,0),(-1.60,s*.52),(-1.95,s*.60),(-2.12,s*.56),(-2.16,0)],GL);T.vlak([(-1.46,0),(-1.44,s*.55),(-1.60,s*.57),(-1.63,0)],ZW)
            T.lijn([(1.25,s*.78),(1.6,s*.76),(1.9,s*.66),(2.08,s*.55)],.007,NAAD,1);T.lijn([(1.2,s*.35),(1.6,s*.30),(2.0,s*.26),(2.15,s*.25)],.02,(.90,.90,.90),1)
        V.vlak([(0,.755),(.52,.735),(.52,.700),(0,.712)],ZW,sp=1)
        V.vlak([(.47,.71),(.60,.665),(.90,.665),(1.14,.72),(1.30,.835),(1.10,.835),(.75,.785),(.52,.745)],(.10,.11,.13),sp=1)
        for x in(.62,.76,.90):V.vlak([(x-.045,.685),(x+.05,.690),(x+.06,.745),(x-.035,.735)],(.55,.60,.66),sp=1);V.vlak([(x-.02,.70),(x+.03,.703),(x+.035,.73),(x-.012,.725)],WL,sp=1)
        V.lijn([(.52,.752),(.76,.795),(1.08,.838),(1.28,.838)],.016,WL,sp=1);V.lijn([(1.05,.70),(1.16,.755),(1.24,.80),(1.29,.832)],.012,WL,sp=1)
        V.vlak([(0,.1),(0,.44),(.42,.44),(.56,.40),(.86,.27),(1.5,.25),(1.5,.1)],ZW,sp=1)
        for x in np.arange(.03,.50,.045):V.lijn([(x,.30),(x+.012,.40)],.012,(.22,.23,.24),sp=1)
        V.lijn([(0,.255),(.5,.258),(.85,.262),(1.35,.285)],.016,CH,sp=1);V.lijn([(0,.785),(.3,.782),(.5,.775),(.62,.80)],.006,NAAD,1,sp=1);V.tekst('KIA',0,.785,.035,CH)
        A.vlak([(0,.1),(0,.62),(.34,.62),(.46,.49),(1.0,.47),(1.6,.50),(1.6,.1)],ZW,sp=1)
        for x in np.arange(.02,.30,.028):A.lijn([(x,.50),(x,.60)],.008,(.2,.2,.21),sp=1)
        A.vlak([(.55,.415),(.95,.42),(.95,.445),(.55,.435)],(.55,.03,.03),sp=1)
        A.vlak([(0,1.075),(.45,1.072),(.80,1.03),(1.08,.945),(1.40,.80),(1.44,.755),(1.20,.80),(.95,.90),(.72,.985),(.42,1.032),(0,1.036)],(.12,.02,.02),sp=1);A.lijn([(0,1.056),(.45,1.052),(.76,1.008),(1.05,.905),(1.40,.785)],.024,(1.,.10,.06),sp=1)
        for x in np.arange(.55,1.2,.05):y=np.interp(x,[.45,.76,1.05,1.4],[1.052,1.008,.905,.785]);A.lijn([(x,y-.045),(x+.03,y+.04)],.009,(.12,.02,.02),sp=1)
        A.lijn([(0,.80),(.45,.80),(.80,.805),(1.05,.85),(1.16,.80)],.014,CH,sp=1);A.lijn([(.62,.99),(.60,.80),(.55,.70),(0,.69)],.007,NAAD,1,sp=1);A.tekst('KIA',0,.90,.055,WL);A.tekst('EV6',-.48,.83,.028,WL)
    else:
        Z.vlak([(.98,1.105),(-.9,1.125),(-1.55,1.14),(-1.93,1.17),(-1.80,1.50),(-1.2,1.545),(-.4,1.56),(.05,1.535),(.40,1.41)],ZW);Z.vlak([(.86,1.125),(-.08,1.14),(-.08,1.50),(.10,1.475),(.38,1.375),(.62,1.24)],GL);Z.vlak([(-.17,1.14),(-.88,1.155),(-.90,1.505),(-.17,1.51)],GL)
        Z.vlak([(-1.0,1.17),(-1.42,1.18),(-1.52,1.30),(-1.45,1.49),(-1.0,1.51)],GL)
        for y in(1.27,1.33,1.39):Z.lijn([(-1.52,y),(-1.72,y)],.012,(.02,.02,.02))
        Z.lijn([(.95,1.10),(.94,.8),(.90,.5),(.88,.36)],.007,NAAD,1);Z.lijn([(-.12,1.12),(-.12,.8),(-.09,.5),(-.07,.36)],.007,NAAD,1);Z.lijn([(-.94,1.13),(-.95,.92),(-.83,.72),(-.78,.5)],.007,NAAD,1)
        for x in(.08,-.74):Z.vlak([(x-.10,.965),(x+.10,.965),(x+.11,.99),(x+.10,1.015),(x-.10,1.015),(x-.11,.99)],(.35,.35,.35),1);Z.vlak([(x-.095,.985),(x+.095,.985),(x+.095,1.01),(x-.095,1.01)],(.9,.9,.9),1)
        Z.vlak([(1.2,.1),(1.2,.385),(.9,.375),(-.9,.385),(-1.2,.385),(-1.2,.1)],MAT);Z.vlak([(-1.2,.1),(-1.2,.40),(-2.3,.40),(-2.3,.1)],MAT);Z.vlak([(1.2,.1),(1.2,.27),(2.3,.27),(2.3,.1)],MAT)
        for x in np.arange(-.05,.75,.04):Z.lijn([(x,.30),(x+.03,.35)],.008,(.10,.10,.10))
        for x in(a0,a1):Z.ring(x,r,0,rw+.075,MAT)
        for s in(1,-1):
            T.vlak([(1.06,0),(1.03,s*.35),(.96,s*.67),(.74,s*.71),(.40,s*.655),(.22,s*.62),(.22,0)],GL);T.vlak([(.24,0),(.24,s*.60),(-1.45,s*.60),(-1.50,0)],(.035,.037,.042));T.lijn([(1.12,s*.78),(1.5,s*.78),(1.8,s*.70),(1.92,s*.55)],.007,NAAD,1)
        V.vlak([(.44,.80),(.50,.755),(.72,.735),(.95,.775),(1.12,.855),(1.13,.885),(.95,.895),(.70,.875),(.52,.845)],(.08,.09,.11),zacht=1,sp=1);V.vlak([(.56,.785),(.72,.77),(.76,.815),(.62,.825)],(.62,.67,.72),sp=1);V.vlak([(.78,.785),(.90,.80),(.93,.845),(.81,.83)],(.62,.67,.72),sp=1);V.lijn([(.53,.842),(.72,.866),(.95,.885),(1.08,.882)],.013,WL,sp=1)
        V.vlak([(0,.1),(0,.47),(.42,.47),(.52,.445),(.80,.30),(1.6,.27),(1.6,.1)],MAT,sp=1);V.vlak([(0,.31),(0,.44),(.42,.44),(.62,.33),(.60,.31)],(.045,.045,.05),sp=1)
        for y in(.345,.38,.415):V.lijn([(0,y),(.50,y-.004)],.009,(.20,.20,.21),sp=1)
        V.lijn([(.72,.62),(.80,.64),(1.02,.66),(1.06,.60),(1.02,.44),(.94,.41),(.80,.50),(.72,.59)],.008,NAAD,1,sp=1);V.vlak([(1.02,.45),(1.045,.45),(1.075,.60),(1.045,.645)],ZW,sp=1);V.lijn([(.78,.575),(.98,.585)],.014,(.75,.75,.75),1,sp=1)
        V.lijn([(0,.835),(.3,.84),(.5,.86),(.8,.905),(1.1,.92)],.007,NAAD,1,sp=1);V.lijn([(-.012,.75),(-.03,.77),(-.03,.80)],.010,CH);V.lijn([(.012,.80),(.03,.78),(.03,.75)],.010,CH);V.lijn([(0,.735),(0,.815)],.010,CH)
        A.vlak([(0,.1),(0,.44),(.7,.42),(1.7,.40),(1.7,.1)],MAT,sp=1);A.vlak([(0,1.17),(.60,1.17),(.68,1.20),(.62,1.47),(0,1.49)],GL,sp=1);A.vlak([(.60,1.14),(1.3,1.14),(1.3,1.50),(.62,1.50),(.68,1.20)],ZW,sp=1);A.vlak([(0,1.505),(.62,1.50),(.62,1.53),(0,1.535)],ZW,sp=1)
        A.vlak([(.56,.86),(.62,.845),(.95,.85),(1.12,.93),(1.14,1.03),(1.05,1.05),(.62,1.045),(.56,1.02)],(.07,.02,.025),sp=1)
        for P in([(.60,1.015),(.86,1.02)],[(.60,.95),(.86,.95)],[(.60,.885),(.86,.885)]):A.lijn(P,.034,(1.,.10,.07),sp=1)
        A.lijn([(.88,.90),(.88,1.01)],.02,(1.,.10,.07),sp=1);A.lijn([(.74,1.13),(.72,.80),(.62,.66),(0,.64)],.007,NAAD,1,sp=1);A.vlak([(.78,.40),(1.1,.40),(1.1,.42),(.78,.42)],(.55,.03,.03),sp=1);A.tekst('LEAPMOTOR',0,1.085,.028,CH);A.tekst('B03X',-.50,.74,.028,CH);A.vlak([(0,.66),(.36,.66),(.40,.62),(.38,.47),(0,.47)],(.72,.72,.72),1,sp=1)
    return Z,T,V,A
def pak(v,u,w):
    x=((u-v.x0)*S-.5).astype(np.float32);y=((v.y1-w)*S-.5).astype(np.float32);return np.concatenate([cv2.remap(v.a[...,:3],x,y,cv2.INTER_AREA),cv2.remap(v.a[...,3:],x,y,cv2.INTER_LINEAR)],2)
WIEL=dict(ev6=('ev610',526/1000*960,378/1000*960,53*.96,78*.96,4),b03x=('leap5',587,551,61,66,0))
AW,AH=1024,1200
def maak(n):
    d,breed,f,sil=bouw(n);h=d['L']/2;P,F=net(f,d["L"]);e=.028;g=np.stack([f(*(P+np.eye(3)[k]*e).T)-f(*(P-np.eye(3)[k]*e).T) for k in range(3)],1);N=g/np.linalg.norm(g,axis=1,keepdims=True)
    Q=P[F];fn=np.cross(Q[:,1]-Q[:,0],Q[:,2]-Q[:,0]);fn/=np.linalg.norm(fn,axis=1,keepdims=True)+1e-9
    if (fn*N[F[:,0]]).sum(1).mean()<0:F=F[:,::-1];fn=-fn
    px=1000/(d['L']+.02);at=np.zeros((AH,AW,4),np.float32);at[...,3]=1;at[...,:3]=.02;vel=teken(n,d)
    # kaarten: z(zij), t(boven), v(voor), a(achter): (kolom, rij, breedte, hoogte)
    pf=1.95;K=dict(z=(6,4,1000,350),t=(6,360,1000,215),v=(6,580,490,300),a=(504,580,490,380));kf=490/pf
    MX,MY,MZ=np.arange(-h-.06,h+.07,.01),np.arange(.1,1.72,.01),np.arange(0,1.0,.01)
    def diep(as0,as1,vast,richting):
        # eerste oppervlak langs een as
        a,b=np.meshgrid(as0,as1,indexing='ij');uit=np.zeros(a.shape);klaar=np.zeros(a.shape,bool);vor=None
        for t in richting:
            v=f(*vast(a,b,np.full(a.shape,t)));
            if vor is not None:
                m=~klaar&(v<0);uit[m]=(t0+(t-t0)*(vor/(vor-v+1e-9)))[m];klaar|=m
            vor,t0=v,t
        uit[~klaar]=np.nan
        for _ in range(60):
            m=np.isnan(uit)
            if not m.any():break
            q=np.nan_to_num(uit);w=(~m).astype(float);bl=cv2.blur(q,(3,3));bw=cv2.blur(w,(3,3));uit=np.where(m&(bw>0),bl/np.maximum(bw,1e-9),uit)
        return RG((as0,as1),np.nan_to_num(uit),bounds_error=False,fill_value=None)
    dz=diep(MX[::2],MY[::2],lambda a,b,t:(a,b,t),np.arange(1.02,.3,-.02));dt=diep(MX[::2],MZ[::2],lambda a,b,t:(a,t,b),np.arange(1.7,.3,-.02));dv=diep(MZ[::2],MY[::2],lambda a,b,t:(t,b,a),np.arange(h+.03,0,-.02));da=diep(MZ[::2],MY[::2],lambda a,b,t:(t,b,a),np.arange(-h-.03,0,.02))
    def kaart(c):
        x0,y0,w,hh=K[c];X,Y=np.meshgrid(np.arange(w)+.5,np.arange(hh)+.5)
        if c=='z':x=X/px-h-.01;y=.12+(hh-Y)/px;z=dz((x,y));s=1
        elif c=='t':x=X/px-h-.01;z=Y/px;y=dt((x,z));s=1
        elif c=='v':z=pf/2-X/kf;y=.12+(hh-Y)/kf;x=dv((np.abs(z),y))
        else:z=X/kf-pf/2;y=.12+(hh-Y)/kf;x=da((np.abs(z),y))
        o=np.ones(X.shape+(4,));Z,T,V,A=vel
        def leg(v,u,w_,m):
            q=pak(v,u,w_);a=(q[...,4]*m)[...,None];k=q[...,:4]/np.maximum(q[...,4:5],1e-6);o[:]=o*(1-a)+k*a
        if c=='z':leg(Z,x,y,1)
        if c=='t':leg(T,x,z,1);leg(Z,x,y,ss(d['belt']+.02,d['belt']+.05,y)*(z>breed(x,y)-.05))
        zs=np.abs(z)
        if c!='a':sg=-np.sign(z) if c=='v' else 1;leg(V,sg*(zs+h-x),y,(x>.95)*(1 if c!='z' else (np.hypot(x-d['as_'][0],y-d['r'])>d['r']+.045+(.062 if n=='ev6' else .075))))
        if c!='v':sg=np.sign(z) if c=='a' else 1;leg(A,sg*(zs+h+x),y,(x<-1.35)*(1 if c!='z' else (np.hypot(x-d['as_'][1],y-d['r'])>d['r']+.045+(.062 if n=='ev6' else .075))))
        at[y0:y0+hh,x0:x0+w,:3]=o[...,:3];at[y0:y0+hh,x0:x0+w,3]=1-.5*o[...,3]
    for c in 'ztva':kaart(c)
    # velg uit foto
    b,cx,cy,ra,rb,hoek=WIEL[n];im=cv2.imread(W0+b+'.jpg')[...,::-1].astype(np.float32)/255;m=230;X,Y=np.meshgrid((np.arange(m)+.5)/m*2-1,(np.arange(m)+.5)/m*2-1);co,si=np.cos(np.radians(hoek)),np.sin(np.radians(hoek));at[964:964+m,6:6+m,:3]=np.clip(cv2.remap(im,(cx+ra*X*co-rb*Y*si).astype(np.float32),(cy+ra*X*si+rb*Y*co).astype(np.float32),cv2.INTER_CUBIC),0,1);at[-8:,-8:]=1
    cv2.imwrite(W0+n+'.png',(np.clip(at,0,1)[...,[2,1,0,3]]*255).round().astype(np.uint8))
    # hoekpunten per kaart: (x,y,z,nx,ny,nz,u,v,r,g,b,lak,ruw,metaal,wiel)
    a=np.abs(fn);kl=np.where((fn[:,2]**2>.42)|((a[:,2]>a[:,1])&(a[:,2]>a[:,0])),0,np.where(fn[:,1]>.45*a[:,0]+.0,1,np.where(fn[:,0]>0,2,3)));c=Q.mean(1);bin_=np.zeros(len(F),bool)
    for A in d['as_']:bin_|=np.hypot(c[:,0]-A,c[:,1]-d['r'])<d['r']+.037
    onder=(fn[:,1]<-.75)&(c[:,1]<.35);kl[bin_|onder]=4;groepen=[]
    for k in range(5):
        S_=F[kl==k]
        if not len(S_):continue
        u,inv=np.unique(S_,return_inverse=True);p,q=P[u],N[u]
        if k==0:uv=np.stack([6+(p[:,0]+h+.01)*px,4+350-(p[:,1]-.12)*px],1)
        elif k==1:uv=np.stack([6+(p[:,0]+h+.01)*px,360+np.abs(p[:,2])*px],1)
        elif k==2:uv=np.stack([6+(pf/2-p[:,2])*kf,580+300-(p[:,1]-.12)*kf],1)
        elif k==3:uv=np.stack([504+(p[:,2]+pf/2)*kf,580+380-(p[:,1]-.12)*kf],1)
        else:uv=np.full((len(p),2),[AW*.999,AH*.9985])
        uv=uv/[AW,AH];o=np.ones(len(p));R=np.concatenate([p,q,uv,np.stack([o]*3,1)*(.012 if k==4 else 1),np.stack([o*0 if k==4 else o,o*(.9 if k==4 else .26),o*(0 if k==4 else .25),o*0],1)],1);groepen.append(dict(v=R.round(4).tolist(),i=inv.reshape(-1).tolist(),vast=0))
    # wielen en spiegels
    LV,LI=[],[]
    def draai(prof,cx,cy,z0,sg,w,seg=30):
        b0=len(LV)
        for j,(rr,zz,nr,nz,kl_,ruw,met,tex) in enumerate(prof):
            for s in range(seg+1):
                t=s/seg*2*np.pi;c_,s_=np.cos(t),np.sin(t);uv=((6+115+c_*rr/tex*113*sg)/AW,(964+115-s_*rr/tex*113)/AH) if tex else(.999,.9985);LV.append([cx+c_*rr,cy+s_*rr,z0+sg*zz,c_*nr,s_*nr,sg*nz,*uv,*kl_,0,ruw,met,w])
        for j in range(len(prof)-1):
            if prof[j][:2]==prof[j+1][:2]:continue
            for s in range(seg):
                q=b0+j*(seg+1)+s;T_=[q,q+1,q+seg+1,q+1,q+seg+2,q+seg+1]
                LI.extend(T_ if sg<0 else T_[::-1])
    r=d['r'];rv=r*.735;RB=(.018,.018,.019);W1=(1,1,1)
    for w,A in enumerate(d['as_']):
        for sg in(1,-1):
            z0=float(breed(np.array(A+.0),np.array(r*2+.12)))-.030
            draai([(.001,-.030,0,1,W1,.3,.45,rv),(rv*.35,-.034,0,1,W1,.3,.45,rv),(rv*.93,-.012,-.2,.98,W1,.3,.45,rv),(rv,-.004,0,1,W1,.4,.3,rv),(rv,-.004,0,1,RB,.9,0,0),(r*.86,.004,.15,.98,RB,.9,0,0),(r*.965,-.008,.6,.8,RB,.92,0,0),(r,-.035,1,.1,RB,.95,0,0),(r,-.215,1,-.1,RB,.95,0,0),(r*.6,-.235,0,-1,RB,.95,0,0)],A,r,sg*z0,sg,w+1)
    mx,my=d['spiegel']
    for sg in(1,-1):
        z0=float(breed(np.array(mx),np.array(my)))+.13
        for cx,cy,cz,a_,b_,c_,k in((mx,my,z0,.075,.062,.115,1),(mx+.01,my-.045,z0-.10,.045,.018,.10,0)):
            b0=len(LV);nu,nv=12,8
            for i in range(nv+1):
                for j in range(nu+1):
                    p=np.pi*i/nv;t=2*np.pi*j/nu;v=np.array([np.sin(p)*np.cos(t),np.cos(p),np.sin(p)*np.sin(t)]);v2=np.sign(v)*np.abs(v)**.75;q=v/np.array([a_,b_,c_]);q/=np.linalg.norm(q)+1e-9;LV.append([cx+a_*v2[0],cy+b_*v2[1],sg*(cz+c_*v2[2]),q[0],q[1],sg*q[2],.999,.9985,.02,.021,.023,0,.25,0,0])
            for i in range(nv):
                for j in range(nu):
                    q=b0+i*(nu+1)+j;T_=[q,q+1,q+nu+1,q+1,q+nu+2,q+nu+1];LI.extend(T_ if sg<0 else T_[::-1])
    groepen.append(dict(v=[[round(float(x),4) for x in q] for q in LV],i=[int(x) for x in LI],vast=1))
    vp=lambda s,y:round(float((dv if s>0 else da)((0.,y))),3)
    json.dump(dict(n=n,L=d['L'],B=round(float(np.abs(P[P[:,1]<1][:,2]).max()),2),H=round(float(P[:,1].max()),2),as_=d['as_'],r=r,pl=[[vp(1,d['pl'][0]),d['pl'][0]],[vp(-1,d['pl'][1]),d['pl'][1]]],g=groepen),open(W0+n+'_ruw.json','w'));print(n,len(P),len(F),'maat',P.min(0).round(2),P.max(0).round(2))
for n in(sys.argv[2:] or D):maak(n)
