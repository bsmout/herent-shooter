"""Voegt een strook van 200 m toe aan de noordrand van world.json, ground.jpg, map.jpg, ao.jpg en straat.json.
Alles wat er al stond blijft staan, met dezelfde volgorde en hetzelfde nulpunt. gebruik: breid_noord.py <datamap van noord_haal.py> <spelmap>"""
import sys,json,math,re,os,numpy as np,rasterio
from PIL import Image,ImageDraw,ImageFilter
from shapely.geometry import Polygon,LineString,Point,box
from shapely.ops import unary_union
from shapely.strtree import STRtree
from shapely.prepared import prep
from shapely import contains_xy
D,S=sys.argv[1:3];oud=json.load(open(f'{S}/world.json'));N=50;stap=oud['bh']/(oud['nz']-1)
assert oud['z0']>-501,'kaart is al uitgebreid'
# rekenhulp en dakmodel komen uit breid_uit.py
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'breid_uit.py')).read()
def stuk(a,b): i=src.index(a);return src[i:src.index(b,i)]
from pyproj import Transformer
from scipy import ndimage as nd
exec(stuk('S,W,N,E=','OW,OH=').replace('S,W,N,E','_s,_w,_n,_e').replace('S+N','_s+_n').replace('W+E','_w+_e'))
exec(stuk('xy=lambda','dsm,dtm='))
X0,X1,ZO=oud['x0'],oud['x0']+oud['bw'],oud['z0'];Z0=ZO-N*stap;Z1=ZO
dsm,dtm=Ras('dsm'),Ras('dtm');dtm.a=nd.gaussian_filter(dtm.a,1.5)
nx=oud['nx'];gx=np.linspace(X0,X1,nx);ot=np.array(oud['ter'],float).reshape(oud['nz'],nx)/100
v=dtm(*np.meshgrid(gx,ZO+stap*np.arange(15)))-ot[:15];base=float(np.median(v));print('verschil aan de naad',np.abs(v[0]-base).max())
ter=dtm(*np.meshgrid(gx,Z0+stap*np.arange(N)))-base
for i in range(6): ter[N-1-i]+=(ot[0]-(dtm(gx,np.full(nx,ZO))-base))*(1-i/6)
els=json.load(open(f'{D}/osm.json'))['elements'];exec(stuk('def geoms(e)','B=[];polys'))
B=[];polys=[Polygon(list(zip(b['p'][::2],b['p'][1::2]))).buffer(0) for b in oud['b']];ot_=STRtree(polys);nw=[]
lus=stuk("for e in els:\n    t=e.get('tags',{})\n    if 'building'","polys=polys+nw").replace('Z1-4','Z1+8').replace("        if abs(c.x)<OW-6 and abs(c.y)<OH-6: print('nieuw in oud gebied',e['id'],round(c.x),round(c.y),t);continue\n",'')
exec(lus);polys=polys+nw;print('nieuwe gebouwen',len(B))
tg={e['id']:e.get('tags',{}) for e in els};exec(stuk("for b,q in zip(B,nw):\n    if b['h']!=2.6",'def richt'))
# wegen: verleng de bestaande waar ze op de oude rand stopten
exec(stuk('WD=dict','clip=box'));clip=box(X0,Z0,X1,Z1);R=oud['roads'];nieuw=[]
for e in els:
    t=e.get('tags',{});hw=t.get('highway')
    if e['type']!='way' or t.get('area')=='yes' or hw not in WD or t.get('tunnel') in('yes','building_passage'): continue
    l=LineString([xy(p) for p in e['geometry']]).intersection(clip)
    for s in getattr(l,'geoms',[l]):
        if s.geom_type=='LineString' and s.length>1: nieuw.append(dict(n=t.get('name',''),t=hw,w=WD[hw],br=int(t.get('bridge','no')!='no'),p=[round(c,2) for q_ in s.coords for c in q_]))
vast=0
def eind(p,k): return (p[0],p[1]) if k==0 else (p[-2],p[-1])
om=lambda p:[c for i in range(len(p)-2,-1,-2) for c in p[i:i+2]]
rest=[]
for r in nieuw:
    los=True
    for k in(0,1):
        e=eind(r['p'],k)
        if abs(e[1]-ZO)>.02 or not los: continue
        for o in R:
            if o['t']!=r['t'] or o['n']!=r['n']: continue
            for m in(0,1):
                f=eind(o['p'],m)
                if los and abs(f[1]-ZO)<.02 and abs(f[0]-e[0])<.3:
                    a=r['p'] if k==1 else om(r['p'])            # eindigt nu op de rand
                    o['p']=a+o['p'][2:] if m==0 else o['p'][:-2]+om(a);los=False;vast+=1
    if los: rest.append(r)
R=R+rest;print('wegen verlengd',vast,'nieuw',len(rest))
road=unary_union([LineString(list(zip(r['p'][::2],r['p'][1::2]))).buffer(r['w']/2+.6) for r in R])
tree=STRtree(polys);ch=nd.gaussian_filter(dsm.a-dtm.a,1.0);X,Z=np.meshgrid(np.arange(X0+3,X1-3,1.),np.arange(Z0+3,Z1+2,1.));c=dsm(X,Z,ch)
mx=(c==nd.maximum_filter(c,size=7))&(c>3.5)&(c<32);tr=[];pr=prep(road)
for j,i in zip(*np.where(mx)):
    pt=Point(X[j,i],Z[j,i]);q=pt.buffer(2.2)
    if any(polys[k].intersects(q) for k in tree.query(q)) or pr.intersects(pt): continue
    tr+=[round(float(pt.x),1),round(float(pt.y),1),round(float(c[j,i]),1)]
print('bomen',len(tr)//3)
# grond: nieuwe strook boven de bestaande foto
raw=Image.open(f'{D}/ortho.png').convert('RGB');n,nh=raw.size;px=lambda x,z:((x-X0)/(X1-X0)*n,(z-Z0)/(Z1-Z0)*nh);exec(stuk("mk=Image.new",'im=relight'))
im=relight(raw,bm).filter(ImageFilter.UnsharpMask(2,60,2));g=Image.open(f'{S}/ground.jpg');G_=Image.new('RGB',(n,nh+g.height));G_.paste(im,(0,0));G_.paste(g,(0,nh))
Z1=ZO+oud['bh']
aw,ah=2048,int(2048*(Z1-Z0)/(X1-X0));m=Image.new('L',(aw,ah),0);d=ImageDraw.Draw(m);q=lambda x,z:((x-X0)/(X1-X0)*aw,(z-Z0)/(Z1-Z0)*ah)
for p in polys: d.polygon([q(*c) for c in p.exterior.coords],fill=255)
a=np.asarray(m.filter(ImageFilter.GaussianBlur(1.15)),np.float32)/255*.55+np.asarray(m.filter(ImageFilter.GaussianBlur(5)),np.float32)/255*.45
S_=json.load(open(f'{S}/straat.json'));exec(stuk("SO=[('licht'","for e in els").replace('SO=','SO=',1))
for e in els:
    if e['type']!='node': continue
    x,z=xy(e);t=e.get('tags',{})
    if not(X0+6<x<X1-6 and Z0+6<z<ZO): continue
    for n_,k_,v_ in SO:
        if t.get(k_)==v_: S_[n_].append([round(x,1),round(z,1)]+([t.get('name','Herent'),0] if n_=='halte' else []))
J=lambda v:json.dumps(v,separators=(',',':'),ensure_ascii=False);rows=lambda v:'[\n'+',\n'.join(J(q_) for q_ in v)+'\n]'
alles=np.vstack([ter,ot])
with open(f'{S}/world.json','w') as f:
    f.write('{"x0":%.2f,"z0":%.2f,"bw":%.2f,"bh":%.2f,"hw":%.2f,"hh":%.2f,"nx":%d,"nz":%d,"poi":%s,\n"ter":%s,\n"far":%s,"farn":%d,\n"trees":%s,\n"rail":%s,\n"roads":%s,\n"b":%s}'%(X0,Z0,X1-X0,Z1-Z0,oud['hw'],oud['hh'],nx,oud['nz']+N,J(oud['poi']),J([int(v) for v in np.round(alles*100).ravel()]),J(oud['far']),oud['farn'],J(oud['trees']+tr),rows(oud['rail']),rows(R),rows(oud['b']+B)))
G_.save(f'{S}/ground.jpg',quality=82,optimize=True);G_.resize((1024,1024),3).save(f'{S}/map.jpg',quality=75)
Image.fromarray((255*(1-np.clip(a*1.05,0,.72))).astype(np.uint8)).save(f'{S}/ao.jpg',quality=82)
json.dump(S_,open(f'{S}/straat.json','w'),separators=(',',':'),ensure_ascii=False);print('klaar',G_.size,len(oud['b']),len(B),{k:len(v) for k,v in S_.items()})
