from rect import *
import copy
G='/home/smout/herent-shooter/'
F={str(f[0]):f for f in F}
def fix(n,**k):
    c=list(F[n][7])
    for i,v in k.items(): c[int(i[1])]=v
    F[n]=F[n][:7]+(c,)
fix('325b',c2=(760,1908));fix('1020',c0=(934,884));fix('160',c3=(938,1160));fix('226',c1=(600,264),c2=(580,484));fix('225',c0=(311,749),c1=(672,772))
EDGE={'331':(100.5,183.8,107.2,186.6),'326':(111.5,188.3,115.3,189.3),'328':(114.8,191,118.9,192.4),'327':(118.9,192.4,123,194.2),'329':(85.3,177.8,98.4,183),'325':(137.7,201.1,156.8,205.5),
'1160':(137.2,212.7,127.9,210.5),'160':(147.6,215.3,137.2,212.7),'167':(159.5,218.1,147.6,215.3),'236':(68.7,186.2,60.3,182.7),'226':(60.3,182.7,53.4,180.2),'232':(-3.6,169.3,-16.7,168),'225':(-30.9,163.4,-39.5,162.8),
'1020':(-23.5,163.9,-30.9,163.4),'235':(-53.1,161.5,-63,162.8),'238':(-84.5,164.7,-94.7,166.8),'4':(-57.1,147.5,-23.6,149.8)}
EAVE={'331':5.8,'1160':9.8,'167':11.4,'238':7.3,'1020':7.7,'232':2.95};HH={'235':6.8,'329':7.6}
B={};add=[]
def dv(b,x,z): a=math.radians(b['r'][0]);return -math.sin(a)*x+math.cos(a)*z-b['r'][1]
out=[]
def snap(b,e):
    P=orient(poly(b));best=min(zip(P,P[1:]+P[:1]),key=lambda s:math.dist(s[0],e[:2])+math.dist(s[1],e[2:]));assert math.dist(best[0],e[:2])+math.dist(best[1],e[2:])<.5,e;return [*best[0],*best[1]]
for n,f in F.items():
    i=int(n[:3]) if n[-1] in'ab' else int(n);b=W['b'][i];e=snap(b,EDGE[str(i)]);h=b['h']
    if str(i) in EAVE:
        t=EAVE[str(i)];D=max(abs(dv(b,*e[:2])),abs(dv(b,*e[2:])));r=list(b['r']);r[2]=max(r[2],t+.8);r[3]=round((r[2]-t)/D,3);B[i]={'r':r};h=t
    elif b.get('r'): h=min(b['r'][2]-b['r'][3]*abs(dv(b,*e[j:j+2])) for j in(0,2))
    if str(i) in HH: h=HH[str(i)];B[i]={'h':h}
    if i==325:
        s=.44;m=[e[0]+(e[2]-e[0])*s,e[1]+(e[3]-e[1])*s]
        if n=='325a':
            from shapely.geometry import Polygon,LineString
            from shapely.ops import split
            nx,nz=e[3]-e[1],-(e[2]-e[0]);l=math.hypot(nx,nz);nx/=l;nz/=l
            q=sorted(split(Polygon(poly(b)),LineString([(m[0]-30*nx,m[1]-30*nz),(m[0]+30*nx,m[1]+30*nz)])).geoms,key=lambda g:g.centroid.x);assert len(q)==2,len(q)
            fl=lambda g:[round(v,2) for c in list(g.exterior.coords)[:-1] for v in c]
            c=copy.deepcopy(b);c.pop('r',None);c.update(p=fl(q[0]),h=3.6);add.append(c);B[325]={'p':fl(q[1]),'h':11.2};e=[*e[:2],*m];h=3.6
        else: e=[*m,*e[2:]];h=11.2
    L=math.dist(e[:2],e[2:]);out.append(dict(n=n,i=i,e=[round(v,2) for v in e],g=b['g'],h=round(h,2),L=L))
def sky(a): r,g,b=a[...,0],a[...,1],a[...,2];return ((b>r+18)&(b>105)&(b>g+4))|(a.min(-1)>205)
def clean(n,a):
    h,w=a.shape[:2];s=sky(a)
    if n not in('236','4','329'):
        for x in range(w):                      # lucht boven de dakrand: doortrekken vanaf de gevel
            y=0
            while y<h*.2 and s[min(h-1,y+2):y+7,x].any(): y+=1
            if y and y<h*.2: a[:y+3,x]=a[min(h-1,y+7),x]
        for y in range(h if n in('225','1160','1020','331') else 0): # lucht aan de zijkant
            for sd in(1,-1):
                r=a[y,::sd];t=s[y,::sd];k=0
                while k<w*.09 and t[k+1:k+5].any(): k+=1
                if k: r[:k+3]=r[min(w-1,k+6)][None]
    def cp(x0,y0,x1,y1,sx,sy,mir=0):            # deel vervangen door ander deel van dezelfde gevel (0..1)
        X0,X1,Y0,Y1=int(x0*w),int(x1*w),int(y0*h),int(y1*h)
        if mir:
            q=int(mir*h);src=a[Y0-q:Y0,X0:X1].copy();cyc=np.concatenate([src[::-1],src])
            for y in range(Y0,Y1): a[y,X0:X1]=cyc[(y-Y0)%len(cyc)]
        else:
            p=a[int(sy*h):int(sy*h)+Y1-Y0,int(sx*w):int(sx*w)+X1-X0].copy();m=np.clip(np.minimum(np.arange(X1-X0),np.arange(X1-X0)[::-1])/8,0,1)[None,:,None];a[Y0:Y1,X0:X1]=a[Y0:Y1,X0:X1]*(1-m)+p*m
    if n=='4': cp(.185,.76,1,1,0,0,.042)
    if n=='160': cp(0,.862,.47,1,0,0,.06)
    if n=='329': cp(.505,.55,.60,1,.40,.55)
    return a
AW,AH=4096,1640;T=Image.new('RGB',(AW,AH),(90,80,75));x=y=row=0
for o in sorted(out,key=lambda o:-o['h']*(48 if o['n']=='4' else 64)):
    k=48 if o['n']=='4' else 64;w,h=round(o['L']*k),round(o['h']*k);a=clean(o['n'],rectify(F[o['n']],w,h))
    l=(np.clip(a,0,255)/255)**2.2;m=np.median(l@[.21,.72,.07]);gn=np.clip(.15/m,.85,2.6);l=l*gn;l=l/(1+np.maximum(l-.6,0)*.8)  # alle foto's naar dezelfde belichting
    im=Image.fromarray((np.clip(l,0,1)**(1/2.2)*255).astype(np.uint8))
    if x+w+8>AW: x=0;y+=row+8;row=0
    assert y+h<=AH,(y,h)
    T.paste(im.resize((w+8,h+8)),(x,y));T.paste(im,(x+4,y+4)) if y+h+8<=AH else T.paste(im,(x,y))
    o['uv']=[round((x+5)/AW,5),round(1-(y+3+h)/AH,5),round((x+3+w)/AW,5),round(1-(y+5)/AH,5)];x+=w+8;row=max(row,h);print(o['n'],'L',round(o['L'],1),'h',o['h'],'licht x',round(float(gn),2))
M={331:[1,[.8,.62,.62]],225:[0,[1.4,.9,.85]],235:[0,[1.4,.85,.75]],1160:[0,[1.2,1.05,1]],325:[2,[.85,.85,.8]],167:[6,[1.05,1.05,1.1]],160:[4,[1.2,1.3,1.4]],329:[6,[1,1.1,1.35]],236:[5,[1,1,1]],226:[5,[1,1,1]],238:[5,[1,1,1]],1020:[3,[1.2,1.2,1.2]],326:[0,[1.2,.9,.85]],327:[0,[1.2,.9,.85]],328:[0,[1.2,.9,.85]]}
for i,m in M.items(): B.setdefault(i,{})['m']=m   # steensoort en tint voor de overige muren
add[0]['m']=M[325]
T.save(G+'gevels.jpg',quality=86)
for o in out:o.pop('L')
json.dump({'b':B,'add':add,'f':out},open(G+'gevels.json','w'),separators=(',',':'));T.resize((2048,820)).save('pano/atlas.jpg')
