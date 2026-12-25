import json,gzip,os,urllib.request
from concurrent.futures import ThreadPoolExecutor as TP
a=json.load(open('sel.json'));d=json.load(open('sel2.json'));P=json.loads(gzip.open('paden.gz').read())
K=dict(punto=a[0],logan=a[40],sprinter=a[174],ducato=a[98],ambulance=a[212],brandscan=a[239],tucson=d[3],duster=d[18],a4=d[33],tesla=d[77],micra=d[34],etron=d[63],c4=d[66],p3008=d[166],sandero=d[52],sprinter2=d[8])
json.dump({k:{q:v[q] for q in('u','n','l','a','w','f')} for k,v in K.items()},open('keuze.json','w'),indent=1)
def f(kv):
    k,x=kv;p=f'glb/{k}.glb'
    if os.path.exists(p):return k,'al'
    try:
        r=urllib.request.urlopen(urllib.request.Request('https://huggingface.co/datasets/allenai/objaverse/resolve/main/'+P[x['u']],headers={'User-Agent':'osm-game-builder/1.0'}),timeout=40);n=int(r.headers.get('Content-Length') or 0)
        if n>70e6:return k,'te groot',n
        b=r.read();open(p,'wb').write(b);return k,len(b)//1000,x['n'],x['l'],x['a']
    except Exception as e:return k,repr(e)[:80]
for r in TP(5).map(f,K.items()):print(*r,flush=True)
