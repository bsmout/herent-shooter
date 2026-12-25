import sys;sys.path.insert(0,'.')
from sheet2 import *
from PIL import Image
G='/home/smout/herent-shooter/';D1=json.load(open('pano/gevels1.json'));DONE1={f['i'] for f in D1['f']}
# gebouw, foto+kant, links, rechts, dakrand, voet (in beeldpunten van het rechtgezette aanzicht), opties
S=[(374,'176L',42,227,452,568,dict(g=[(42,452),(86,362),(132,452)])),(1553,'176L',227,420,452,568,dict(g=[(314,452),(358,360),(402,452)])),
(359,'177L',215,428,450,580,dict(g=[(215,450),(232,418),(250,392),(280,392),(296,418),(310,450)])),(368,'177L',428,573,440,579,{}),(1554,'177L',573,687,440,579,{}),
(316,'176R',331,956,222,662,{}),(322,'178R',392,587,377,578,dict(e=6.2)),(1551,'179R',452,772,377,612,{}),(320,'177R',-131,390,-5,689,{}),(380,'180L',528,712,516,585,dict(g=[(528,516),(622,386),(712,516)])),
(317,'180R',44,500,396,612,dict(g=[(134,396),(134,355),(160,310),(205,278),(252,266),(300,278),(345,310),(372,355),(372,396)])),
(376,'182L',108,314,380,592,{}),(355,'182L',314,567,373,636,{}),(361,'182L',567,787,372,636,{}),(357,'182L',787,1044,396,600,{}),(377,'184L',86,382,394,600,{}),
(379,'185L',299,546,512,579,dict(g=[(403,512),(403,485),(443,470),(483,485),(483,512)])),(321,'184R',110,410,420,595,{}),(312,'184R',410,562,407,605,dict(e=5.3)),
(356,'186L',337,606,428,606,dict(g=[(440,428),(440,400),(606,400),(606,428)])),
(354,'188L',174,329,360,632,{}),(1566,'188L',329,516,360,632,{}),(341,'188L',662,926,366,630,{}),(362,'187L',458,848,286,639,{}),(342,'189L',282,644,356,621,{}),
(1568,'192L',406,607,414,618,dict(g=[(406,414),(514,344),(607,414)])),(347,'192L',198,406,449,618,{}),(908,'191R',701,915,352,628,{}),
(1527,'190R',377,548,401,617,{}),(1526,'190R',548,754,401,617,{}),(1525,'189R',251,473,385,614,{}),(1524,'189R',473,695,385,614,{}),
(1522,'192R',208,410,300,640,{}),(245,'192R',410,668,288,640,{}),(260,'192R',672,1032,314,640,{}),(387,'194L',434,690,396,606,{}),
(1463,'195R',-3,557,86,690,{}),(386,'195L',782,1010,427,611,{}),(38,'168R',60,476,512,590,dict(dl=9,g=[(60,512),(140,424),(232,512)])),
(146,'218R',611,1115,442,636,{}),(156,'217R',530,1024,258,654,{}),(143,'218R',320,614,290,636,dict(g=[(340,290),(340,216),(614,216),(614,290)],pl=619)),(151,'219R',683,916,427,630,{}),
(157,'219R',137,683,205,636,dict(e=12.9,pl=607)),(157,'220R',505,695,420,630,dict(e=2.8)),
(333,'219L',126,498,163,661,dict(e=6.6,g=[(376,163),(376,23),(498,23),(498,163)])),(1362,'219L',498,857,163,661,dict(e=6.0,g=[(498,163),(498,23),(610,23),(610,163)])),(1362,'219L',857,1000,357,651,dict(e=2.9)),
(337,'220L',276,600,288,651,dict(g=[(276,288),(276,235),(368,60),(470,228),(600,240),(600,288)])),(335,'222L',128,699,331,655,{}),
(1347,'216L',438,648,362,624,{}),(334,'216L',648,916,362,624,{}),(147,'216R',372,938,220,661,dict(dl=2.8)),
(149,'222R',809,1100,247,637,{}),(145,'222R',239,809,253,637,{}),(141,'223R',563,971,142,654,{}),(154,'223R',137,508,198,651,{}),(148,'224R',388,1004,120,666,{}),
(332,'223L',562,980,390,618,dict(dl=3)),(338,'224L',580,904,240,654,{}),(339,'225L',468,764,274,625,{}),(340,'226L',225,876,425,636,{}),(144,'225R',184,556,37,679,{}),(158,'225R',556,1010,8,685,{}),
(152,'226R',38,720,20,705,{}),(155,'226R',720,1310,-80,691,{}),(153,'227R',138,1180,-60,678,{}),(136,'230R',108,634,-50,696,{}),(119,'231R',983,1500,-50,700,{}),
(23,'228L',368,686,327,606,{}),(1396,'229L',180,654,206,630,dict(dl=4.5,g=[(342,206),(342,194),(412,140),(480,194),(480,206)])),(1397,'229L',654,1028,278,630,{}),
(543,'231L',293,567,304,636,{}),(546,'231L',796,1185,294,636,{}),(544,'232L',508,761,318,631,{}),(545,'233L',514,664,410,594,{}),(547,'234L',435,619,456,600,{}),(551,'235L',591,916,344,620,{}),
(3,'235R',276,1144,186,614,dict(dl=7)),(134,'232R',161,443,325,619,{}),(118,'232R',806,1146,232,655,{}),(1408,'231R',190,658,205,690,{}),
(982,'38L',566,652,490,572,{}),(842,'38L',652,760,490,572,{}),(958,'40R',325,805,422,601,{}),(848,'44L',649,914,413,613,{}),(851,'46L',552,816,427,602,{}),
(954,'46R',221,898,297,601,dict(g=[(512,297),(512,250),(556,210),(602,250),(602,297)])),(955,'48R',163,609,359,642,dict(e=9.9)),(1669,'54R',-10,1293,275,627,{}),
(834,'28L',145,421,421,610,{}),(845,'28L',608,826,421,600,{}),(951,'29R',398,707,345,607,dict(dl=4)),(852,'32L',411,630,490,626,dict(g=[(411,490),(547,400),(630,490)])),
(956,'43R',398,853,452,637,dict(g=[(530,452),(553,335),(627,285),(700,335),(725,452)])),(839,'56L',490,690,349,626,{}),(843,'56L',690,893,349,626,{}),(833,'56L',895,1075,400,612,{}),(981,'58L',660,863,452,599,{}),
(1670,'57R',101,649,79,662,dict(e=10.1)),(1670,'56R',191,681,-150,697,dict(e=6.2)),(24,'112R',246,577,503,595,dict(g=[(311,503),(311,461),(445,319),(577,461),(577,503)])),
(550,'129R',389,728,439,612,dict(e=9.4,g=[(389,439),(555,318),(728,439)])),(823,'290R',28,1102,323,613,dict(e=44.1,c=(150,200,52)))]
LV=json.load(open('pano/level.json'));_im={}
def img(i):
    if i not in _im:
        if len(_im)>3:_im.clear()
        _im[i]=cv2.imread(f"pano/{L[i]['id']}.jpg")
    return _im[i]
def crop(ph,x0,x1,y0,y1,w,h):
    i,sd=int(ph[:-1]),1 if ph[-1]=='R' else -1;ss=2;X,Y=np.meshgrid(x0+(np.arange(w*ss)+.5)/(w*ss)*(x1-x0),y0+(np.arange(h*ss)+.5)/(h*ss)*(y1-y0))
    d=np.stack([np.full_like(X,FF),X-CW/2,HY-Y],-1)@frame(LV[str(i)],sd);d/=np.linalg.norm(d,axis=-1,keepdims=True);m=img(i);H_,W__=m.shape[:2]
    a=cv2.remap(m,((.5+np.arctan2(d[...,1],d[...,0])/2/math.pi)*W__-.5).astype(np.float32),((.5-np.arcsin(d[...,2])/math.pi)*H_-.5).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
    return cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA)[...,::-1].astype(float)
def edges(n,ph,o):
    i,sd=int(ph[:-1]),1 if ph[-1]=='R' else -1;x,z,hx,hz=campos(i);sx,sz=-hz*sd,hx*sd;E=[]
    for a,c in zip(PO[n],PO[n][1:]+PO[n][:1]):
        l=math.dist(a,c)
        if l<.25: continue
        u=((c[0]-a[0])/l,(c[1]-a[1])/l);nn=(-u[1],u[0]);E.append(dict(a=a,c=c,l=l,u=u,n=nn,f=-(nn[0]*sx+nn[1]*sz)))
    if 'e' in o: k=min((e for e in E if e['f']>.5),key=lambda e:abs(e['l']-o['e']));return k,[k],0,k['l'],k['a']
    F=[e for e in E if e['f']>.62 and e['l']>1.2];assert F,(n,'geen gevel')
    dep=lambda e,k:(e['a'][0]+e['c'][0])/2*k['n'][0]+(e['a'][1]+e['c'][1])/2*k['n'][1]
    k=max(F,key=lambda e:e['l']*(e['f']**2)+.35*((e['a'][0]+e['c'][0])/2*-sx+(e['a'][1]+e['c'][1])/2*-sz-min((q['a'][0]*-sx+q['a'][1]*-sz) for q in E)))
    mx=max(dep(e,k) for e in F if e['n'][0]*k['n'][0]+e['n'][1]*k['n'][1]>.7);Q=[e for e in E if e['n'][0]*k['n'][0]+e['n'][1]*k['n'][1]>.35 and dep(e,k)>mx-o.get('dl',2.2)]
    t=[(p[0]-k['a'][0])*k['u'][0]+(p[1]-k['a'][1])*k['u'][1] for e in Q for p in(e['a'],e['c'])];return k,Q,min(t),max(t),k['a']
def ear(P):
    I=list(range(len(P)));T=[];ar=lambda a,b,c:(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
    if sum(P[i][0]*P[(i+1)%len(P)][1]-P[(i+1)%len(P)][0]*P[i][1] for i in I)<0:I.reverse()
    while len(I)>2:
        for k in range(len(I)):
            a,b,c=I[k-1],I[k],I[(k+1)%len(I)];A,B_,C_=P[a],P[b],P[c]
            if ar(A,B_,C_)<=1e-9: continue
            if any(ar(A,B_,P[j])>0 and ar(B_,C_,P[j])>0 and ar(C_,A,P[j])>0 for j in I if j not in(a,b,c)): continue
            T+=[a,b,c];I.pop(k);break
        else: break
    return T
if __name__=='__main__':
    from fix import repair
    from diep import X as DP
    xx=[]
    PPM=42;R=[];B={}
    for n,ph,x0,x1,yt,yb,o in S:
        k,Q,t0,t1,org=edges(n,ph,o);wd=t1-t0;sc=(x1-x0)/wd;H=(yb-yt)/sc;b=W_['b'][n];yy=min([yt]+[p[1] for p in o.get('g',[])]);R.append(dict(n=n,ph=ph,k=k,Q=Q,t0=t0,wd=wd,H=H,sc=sc,o=o,box=(x0,x1,yy,yb),yt=yt,org=org))
        lid=b['h'];r=H/lid
        print(f"{n:5} {ph} breed {wd:5.1f} h {H:5.1f} lidar {lid:5.1f} r {bool(b.get('r'))!s:5} schaal {sc:5.1f} {'<<<' if not .7<r<1.35 else ''}")
    json.dump(None,open('/dev/null','w'))
    if sys.argv[1:]==['test']: sys.exit()
    AW=4096;rects=[]
    for q in R:
        x0,x1,y0,y1=q['box'];q['w']=max(16,min(AW-8,round(q['wd']*PPM)));q['h']=max(16,round((y1-y0)/q['sc']*PPM))
    sh=[];y=0
    for q in sorted(R,key=lambda q:-q['h']):
        r=next((r for r in sh if r[1]+q['w']+8<=AW),None)
        if not r:r=[y,0];sh.append(r);y+=q['h']+8
        q['pos']=(r[1]+4,r[0]+4);r[1]+=q['w']+8
    from collections import Counter
    cn=Counter()
    for q in R:cn[q['n']]+=1;q['id']=str(q['n'])+('bcd'[cn[q['n']]-2] if cn[q['n']]>1 else '')
    json.dump([dict(id=q['id'],b=[*q['pos'],q['pos'][0]+q['w'],q['pos'][1]+q['h']],ph=q['ph'],box=q['box']) for q in R],open('pano/rects.json','w'))
    AH=(y+3)//4*4;T=np.full((AH,AW,3),85,np.uint8);print('atlas',AW,AH);out=[];gg=[]
    mean=np.array(json.load(open(G+'mat.json'))['mean'])
    for q in R:
        n,o=q['n'],q['o'];x0,x1,y0,y1=q['box'];w,h=q['w'],q['h'];a=crop(q['ph'],x0,x1,y0,y1,w,h);yt=int((q['yt']-y0)/(y1-y0)*h)
        a=repair(q['id'],a)
        if 'g' not in o:   # lucht boven de dakrand wegwerken
            s=(a[...,2]>a[...,0]+18)&(a[...,2]>105)|(a.min(-1)>215)
            for X in range(w):
                Y=0
                while Y<h*.05 and s[Y:Y+4,X].any():Y+=1
                if Y:a[:Y+2,X]=a[min(h-1,Y+5),X]
        if 'c' in o:
            A_,B_,D_=[round(v/(x1-x0)*w) for v in(o['c'][0]-x0,o['c'][1]-x0,o['c'][2])];a[:,A_:B_]=a[:,A_+D_:B_+D_]
        if 'pl' in o:
            Y=int((o['pl']-y0)/(y1-y0)*h);r_=np.random.default_rng(n);a[Y:]=np.array([92,95,97])*(.9+.2*cv2.GaussianBlur(r_.random((h-Y,w)),(0,0),2)[...,None])
        l=(np.clip(a,0,255)/255)**2.2;c=np.median(l[yt:int(h*.93)].reshape(-1,3),0);m=c@[.21,.72,.07]
        if c[2]>c[0]*.95:wb=(m/c)**.8;wb/=(c*wb)@[.21,.72,.07]/m;l=l*wb;c=c*wb   # blauwe schaduw neutraal maken
        gn=float(np.clip(.16/m,.8,4.5));l*=gn;l=l/(1+np.maximum(l-.6,0)*.8);im=(np.clip(l,0,1)**(1/2.2)*255).astype(np.uint8);X,Y=q['pos']
        T[Y-4:Y+h+4,X-4:X+w+4]=cv2.resize(im,(w+8,h+8));T[Y:Y+h,X:X+w]=im
        U=lambda v:round((X+.5+(w-1)*v)/AW,5);V=lambda v:round(1-(Y+.5+(h-1)*v)/AH,5);b=W_['b'][n];g=b['g']
        for e in q['Q']:
            t=[((p[0]-q['org'][0])*q['k']['u'][0]+(p[1]-q['org'][1])*q['k']['u'][1]-q['t0'])/q['wd'] for p in(e['a'],e['c'])];t=[min(1,max(0,v)) for v in t]
            if t[1]-t[0]<.002: continue
            out.append(dict(i=n,t=1,e=[round(v,2) for v in(*e['a'],*e['c'])],g=g,h=round(q['H'],2),uv=[U(t[0]),V(1),U(t[1]),V((q['yt']-y0)/(y1-y0))]))
        for e in DP.get(q['id'],[]):
            k=q['k'];dm=max(max(0,max(f['a'][0]*k['n'][0]+f['a'][1]*k['n'][1] for f in q['Q'])-(k['a'][0]*k['n'][0]+k['a'][1]*k['n'][1])),0);Pt=lambda v:[round(float(q['org'][j]+k['u'][j]*(q['t0']+v*q['wd'])+k['n'][j]*dm),2) for j in(0,1)];hh=lambda v:round(float(g+(1-v)*(y1-y0)/q['sc']),2)
            xx.append(dict(i=n,a=Pt(e[0]),c=Pt(e[2]),n=[round(float(v),3) for v in k['n']],y=[hh(e[3]) if e[3]<1 else round(g-.3,2),hh(e[1])],d=e[4],uv=[U(e[0]),V(e[3]),U(e[2]),V(e[1])]))
        if 'g' in o:
            k=q['k'];dm=max(e['a'][0]*k['n'][0]+e['a'][1]*k['n'][1] for e in q['Q'])-(k['a'][0]*k['n'][0]+k['a'][1]*k['n'][1]);pt=[]
            for px,py in o['g']:
                s_=q['t0']+(px-x0)/q['sc'];pt.append([round(q['org'][0]+k['u'][0]*s_+k['n'][0]*max(0,dm),2),round(g+(y1-py)/q['sc'],2),round(q['org'][1]+k['u'][1]*s_+k['n'][1]*max(0,dm),2),U((px-x0)/(x1-x0)),V((py-y0)/(y1-y0))])
            gg.append(dict(i=n,n=[round(v,3) for v in k['n']],p=pt,k=ear([(p[0],-p[1]) for p in o['g']])))
        if n in B: continue
        d={};H=q['H']
        if 'e' not in o or n in(157,333,1362,322,312,823,1670):
            if b.get('r'):
                r=list(b['r']);an=math.radians(r[0]);dv=lambda p:abs(-math.sin(an)*p[0]+math.cos(an)*p[1]-r[1])
                D=max(max(dv(e['a']),dv(e['c'])) for e in q['Q']);along=abs(math.cos(an)*q['k']['u'][0]+math.sin(an)*q['k']['u'][1])>.8
                if along and D>1.5:                     # goot aan de straat: helling laten passen op de echte goothoogte
                    r[2]=round(min(max(r[2],H+.8),H+D*1.3),2);r[3]=round((r[2]-H)/D,3);d['r']=r
                else:                                   # puntgevel: goothoogte aan de zijkant
                    D=max(dv(p) for p in PO[n]);r[2]=round(max(r[2],H+.6),2);r[3]=round((r[2]-H)/D,3) if D>1.5 else r[3];d['r']=r
            else: d['h']=round(H,2)
        c=c*gn;c=c/(c@[.21,.72,.07]);L_=[0,1,2,3,4,5,7];ds=[np.abs(np.log(c)-np.log(mean[j]/(mean[j]@[.21,.72,.07]))).sum()+(.25 if j==5 else 0)*(gn>1.1) for j in L_];j=L_[int(np.argmin(ds))]
        if gn<1.02 and c[0]/c[2]<1.35:j=5
        lum=float(np.clip(.16*max(1,m*gn/.16)/(mean[j]@[.21,.72,.07]),.55,1.5));tn=c/(mean[j]/(mean[j]@[.21,.72,.07]))*lum;d['m']=[j,[round(float(v),2) for v in np.clip(tn,.4,1.8)]];B[n]=d
    Image.fromarray(T).save(G+'gevels2.jpg',quality=84);Image.fromarray(T).resize((2048,AH//2)).save('pano/atlas2.jpg')
    b=dict(D1['b']);b.update({str(k):v for k,v in B.items()});json.dump({'b':b,'add':D1['add'],'f':D1['f']+out,'g':gg,'x':xx},open(G+'gevels.json','w'),separators=(',',':'))
    print(len(R),'gevels',len(B),'gebouwen',len(out),'vlakken');json.dump([dict(n=q['n'],x=float((q['Q'][0]['a'][0]+q['Q'][-1]['c'][0])/2),z=float((q['Q'][0]['a'][1]+q['Q'][-1]['c'][1])/2),nx=q['k']['n'][0],nz=q['k']['n'][1]) for q in R],open('pano/look.json','w'))
