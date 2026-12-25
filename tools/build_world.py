"""Zet OSM + LiDAR (DHMV II) + luchtfoto om naar world.json en jpg's.
gebruik: build_world.py <datamap> <uitvoermap>"""
import sys,json,math,numpy as np,rasterio
from PIL import Image,ImageDraw,ImageFilter
from pyproj import Transformer
from scipy import ndimage as nd
from shapely.geometry import Polygon,LineString,Point,box
from shapely.ops import unary_union
from shapely.strtree import STRtree
D,O=sys.argv[1:3]
S,W,N,E=50.9035,4.6640,50.9125,4.6790
cy,cx=(S+N)/2,(W+E)/2; MY=111250.; MX=111320*math.cos(math.radians(cy))
HW,HH=(E-W)/2*MX,(N-S)/2*MY           # halve breedte / hoogte in meter
xy=lambda p:((p['lon']-cx)*MX,-(p['lat']-cy)*MY)   # x=oost, z=zuid
T=Transformer.from_crs(4326,31370,always_xy=True)
class Ras:
    def __init__(s,n):
        r=rasterio.open(f'{D}/{n}.tif');a=r.read(1).astype(float);bad=(a<-50)|(a>500)
        if bad.any(): a=a[tuple(nd.distance_transform_edt(bad,return_distances=False,return_indices=True))]
        s.a=a;s.i=~r.transform
    def __call__(s,x,z,a=None):
        x,z=np.asarray(x,float),np.asarray(z,float)
        X,Y=T.transform(cx+x/MX,cy-z/MY);c,r=s.i*(X,Y)
        return nd.map_coordinates(s.a if a is None else a,[np.asarray(r)-.5,np.asarray(c)-.5],order=1,mode='nearest')
dsm,dtm,far=Ras('dsm'),Ras('dtm'),Ras('dtm5')
dtm.a=nd.gaussian_filter(dtm.a,1.5)
G=4.; nx,nz=int(2*HW/G)+2,int(2*HH/G)+2
gx=-HW+np.arange(nx)*2*HW/(nx-1); gz=-HH+np.arange(nz)*2*HH/(nz-1)
ter=dtm(*np.meshgrid(gx,gz)); base=float(ter.min()); print('reliëf',base,ter.max(),nx,nz)
els=json.load(open(f'{D}/osm.json'))['elements']
def geoms(e):
    if e['type']=='way' and 'geometry' in e: return [[xy(p) for p in e['geometry']]]
    if e['type']=='relation': return [[xy(p) for p in m['geometry']] for m in e.get('members',[]) if m.get('role')=='outer' and m.get('geometry')]
    return []
B=[];polys=[]
for e in els:
    t=e.get('tags',{})
    if 'building' not in t or t['building'] in('roof','carport'): continue
    for g in geoms(e):
        if len(g)<4 or g[0]!=g[-1]: continue
        p=Polygon(g).buffer(0)
        if p.geom_type!='Polygon' or p.area<6: continue
        p=Polygon(p.exterior).simplify(.25)
        c=p.representative_point()
        if abs(c.x)>HW-4 or abs(c.y)>HH-4: continue
        q=p.buffer(-.7)
        if q.is_empty: q=p
        a,b,c2,d=q.bounds;st=.8
        X,Z=np.meshgrid(np.arange(a,c2+.1,st),np.arange(b,d+.1,st));X,Z=X.ravel(),Z.ravel()
        from shapely import contains_xy
        m=contains_xy(q,X,Z);X,Z=X[m],Z[m]
        if len(X)<3: X,Z=np.array([c.x]),np.array([c.y])
        ground=float(np.min(dtm(*np.array(p.exterior.coords).T)))
        h=dsm(X,Z)-ground; h=np.clip(h,0,None)
        med=float(np.median(h))
        if med<1.8: med=2.6;h=np.full_like(h,2.6)   # gebouw jonger dan de LiDAR-vlucht
        # dakmodel: plat, of zadel h=a-b|v-v0| in één van beide hoofdrichtingen
        best=None
        if p.area>25 and (p.area<700 or t["building"]=="church") and len(h)>12:
            mr=list(p.minimum_rotated_rectangle.exterior.coords)
            an0=math.atan2(mr[1][1]-mr[0][1],mr[1][0]-mr[0][0])
            flat=np.abs(h-med).mean()
            for an in(an0,an0+math.pi/2):
                pv=np.array(p.exterior.coords)@[-math.sin(an),math.cos(an)]
                v=-math.sin(an)*X+math.cos(an)*Z;lo,hi=pv.min(),pv.max()
                for f in(.35,.42,.5,.58,.65):
                    v0=lo+f*(hi-lo);A=np.c_[np.ones_like(v),-np.abs(v-v0)]
                    for _ in range(3):
                        w=1/np.sqrt(1+(0 if best is None and _==0 else 0)+(h-A@(np.linalg.lstsq(A,h,rcond=None)[0]))**2)
                    s_=np.linalg.lstsq(A*w[:,None],h*w,rcond=None)[0]
                    err=np.abs(h-A@s_).mean();half=max(v0-lo,hi-v0);ev=s_[0]-s_[1]*half
                    if .25<s_[1]<1.8 and ev>1.9 and err<flat*.8 and(best is None or err<best[0]): best=(err,an,v0,s_[0],s_[1])
        r=lambda x:round(float(x),2)
        pts=list(p.exterior.coords)[:-1]
        if p.exterior.is_ccw: pts=pts[::-1]
        kind=t['building']
        k=3 if kind=='church' else 2 if kind in('retail','commercial','industrial','supermarket','school','service') or p.area>700 else 1 if kind in('shed','garage','garages','greenhouse') or(p.area<40 and med<4) else 0
        flat_h=float(np.percentile(h,60))
        o=dict(k=k,g=r(ground-base),h=r(flat_h),p=[r(c) for q_ in pts for c in q_])
        if best: o.update(r=[r(math.degrees(best[1])%180),0,r(best[3]),r(best[4])]);an=math.radians(o['r'][0]);o['r'][1]=r(best[2]*(1 if abs(an-best[1])%(2*math.pi)<.1 else -1))
        if k==3:
            mr=list(p.minimum_rotated_rectangle.exterior.coords);es=[(math.dist(mr[i],mr[i+1]),mr[i],mr[i+1]) for i in(0,1)];_,A_,B_=max(es);an=math.atan2(B_[1]-A_[1],B_[0]-A_[0])%math.pi
            pv=np.array(p.exterior.coords)@[-math.sin(an),math.cos(an)];i=int(h.argmax());v0=-math.sin(an)*X[i]+math.cos(an)*Z[i];rd=float(np.percentile(h,88));half=float(np.abs(pv-v0).max())
            o['h']=r(rd);o['r']=[r(math.degrees(an)),r(v0),r(rd),r(rd*.5/half)];o['top']=r(h.max());o['tw']=[r(X[i]),r(Z[i])]
        B.append(o);polys.append(p)
print('gebouwen',len(B),'zadel',sum('r' in b for b in B),'hoogtes',np.percentile([b['h'] for b in B],[5,50,95,100]))
WD=dict(primary=9,secondary=8,tertiary=7,unclassified=5.5,residential=5.5,living_street=5,service=3.5,cycleway=2.4,footway=1.8,path=1.4,track=2.6)
clip=box(-HW,-HH,HW,HH);R=[];rail=[]
for e in els:
    t=e.get('tags',{})
    if e['type']!='way' or t.get('area')=='yes': continue
    hw=t.get('highway');rw=t.get('railway')
    if hw not in WD and rw!='rail': continue
    if t.get('tunnel') in('yes','building_passage'): continue
    l=LineString([xy(p) for p in e['geometry']]).intersection(clip)
    for s in getattr(l,'geoms',[l]):
        if s.geom_type!='LineString' or s.length<2: continue
        pp=[round(c,2) for q_ in s.coords for c in q_]
        if rw=='rail': rail.append(pp)
        else: R.append(dict(n=t.get('name',''),t=hw,w=WD[hw],br=int(t.get('bridge','no')!='no'),p=pp))
print('wegen',len(R),'spoor',len(rail))
tree=STRtree(polys)
lines=[(LineString(list(zip(r['p'][::2],r['p'][1::2]))),r) for r in R]
road=unary_union([l.buffer(r['w']/2+.6) for l,r in lines]+[LineString(list(zip(q[::2],q[1::2]))).buffer(4) for q in rail])
# bomen: lokale maxima in DSM-DTM buiten gebouwen en wegen
ch=nd.gaussian_filter(dsm.a-dtm.a,1.0);X,Z=np.meshgrid(np.arange(-HW+3,HW-3,1.),np.arange(-HH+3,HH-3,1.));c=dsm(X,Z,ch)
mx=(c==nd.maximum_filter(c,size=7))&(c>3.5)&(c<32);ys,xs=np.where(mx);tr=[]
from shapely.prepared import prep
pr=prep(road)
for j,i in zip(ys,xs):
    pt=Point(X[j,i],Z[j,i]);q=pt.buffer(2.2)
    if any(polys[k].intersects(q) for k in tree.query(q)) or pr.intersects(pt): continue
    tr+=[round(float(pt.x),1),round(float(pt.y),1),round(float(c[j,i]),1)]
print('bomen',len(tr)//3)
# grond: luchtfoto, autovlekken op de weg weggewerkt
raw=Image.open(f'{D}/ortho.png');n=raw.width;px=lambda x,z:((x+HW)/(2*HW)*n,(z+HH)/(2*HH)*n)
# schaduwen in de foto oplichten: tuinen naar gras, daken naar neutraal grijs
mk=Image.new('L',raw.size,0);dr=ImageDraw.Draw(mk)
for p in polys: dr.polygon([px(*c) for c in p.exterior.coords],fill=255)
bm=np.asarray(mk.filter(ImageFilter.GaussianBlur(1)),np.float32)[...,None]/255
def relight(im,m):
    a=(np.asarray(im,np.float32)/255)**.8;l=a.mean(2,keepdims=True);w=np.clip((.56-l)/.36,0,1)
    g=a*(1-w*.75)+np.array([.40,.43,.25],np.float32)*(.65+l)*w*.75
    r=l+(a-l)*1.05;r=r*np.array([1.03,1.,.95],np.float32)
    return Image.fromarray((np.clip(g*(1-m)+r*m,0,1)*255).astype(np.uint8))
im=relight(raw,bm)
im.filter(ImageFilter.UnsharpMask(2,60,2)).save(f'{O}/ground.jpg',quality=80,optimize=True)
o=relight(Image.open(f'{D}/outer.jpg'),0.);o.save(f'{O}/outer.jpg',quality=78)
im.resize((1024,1024),3).save(f'{O}/map.jpg',quality=75)
M=49;fx=np.linspace(-4*HW,4*HW,M);fz=np.linspace(-4*HH,4*HH,M);ft=far(*np.meshgrid(fx,fz))-base
P=dict(kerk=('Onze-Lieve-Vrouwkerk',50.90735,4.67395),station=('Station Herent',50.908-455/111250,4.6715+160/(111320*math.cos(math.radians(50.908)))),kruispunt=('Kruispunt Massantstraat en Mechelsesteenweg',50.908-167.1/111250,4.6715-118.1/(111320*math.cos(math.radians(50.908)))),wildeman=('GC De Wildeman',50.90650,4.67658),patana=('Frituur Patana',50.90644,4.67375),fantasia=('Frituur Fantasia',50.90525,4.67182))
poi={k:[v[0],round((v[2]-cx)*MX,1),round(-(v[1]-cy)*MY,1)] for k,v in P.items()}
J=lambda v:json.dumps(v,separators=(',',':'),ensure_ascii=False)
rows=lambda v:'[\n'+',\n'.join(J(q_) for q_ in v)+'\n]'
with open(f'{O}/world.json','w') as f:
    f.write('{"hw":%.2f,"hh":%.2f,"nx":%d,"nz":%d,"poi":%s,\n"ter":%s,\n"far":%s,"farn":%d,\n"trees":%s,\n"rail":%s,\n"roads":%s,\n"b":%s}'%(HW,HH,nx,nz,J(poi),J([int(v) for v in np.round((ter-base)*100).ravel()]),J([round(float(v),1) for v in ft.ravel()]),M,J(tr),rows(rail),rows(R),rows(B)))
