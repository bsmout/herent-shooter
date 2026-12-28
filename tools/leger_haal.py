# haalt drie Rocketbox-soldaten op (MIT): python -I leger_haal.py <map mens/>
import urllib.request,json,os,sys
from concurrent.futures import ThreadPoolExecutor as TP
os.chdir(sys.argv[1]);UA={'User-Agent':'osm-game-builder/1.0'};T=json.load(open('tree.json'))['tree'];B='https://raw.githubusercontent.com/microsoft/Microsoft-Rocketbox/master/'
P={}
for x in T:
    p=x['path'];d=p.split('/')
    if len(d)>4 and d[0]=='Assets' and d[3] in('Military_Male_01','Military_Male_04','Military_Female_01') and(d[-1]==d[3]+'.fbx' or '_color' in d[-1] and d[-1].endswith('.tga')):P[f'ruw/{d[3]}__{d[-1]}']=p
def f(o):
    if os.path.exists(o):return 0
    for k in range(3):
        try:
            d=urllib.request.urlopen(urllib.request.Request(B+urllib.request.quote(P[o]),headers=UA),timeout=90).read();open(o+'.t','wb').write(d);os.rename(o+'.t',o);return len(d)
        except Exception as e:r=repr(e)[:80]
    print(o,r,flush=True);return 0
print(len(P),'bestanden',sum(TP(6).map(f,P))/1e6,'MB klaar')
