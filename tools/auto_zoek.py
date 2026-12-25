import urllib.request,json,gzip,re,os
from concurrent.futures import ThreadPoolExecutor as TP
UA={'User-Agent':'osm-game-builder/1.0'};B='https://huggingface.co/datasets/allenai/objaverse/resolve/main/metadata/'
R=re.compile(r'\b(volkswagen|vw|golf|polo|passat|peugeot|renault|clio|megane|citro[eë]n|berlingo|opel|astra|corsa|bmw|audi|mercedes|skoda|octavia|volvo|toyota|yaris|ford|focus|fiesta|fiat|seat|kia|hyundai|dacia|tesla|mini|nissan|car|sedan|hatchback|suv|van|ambulance|police|fire ?truck|fire ?engine|brandweer|feuerwehr|politie|polizei|krankenwagen|scania|taxi)\b',re.I)
lv={u for v in json.load(open('kand.json')).values() for u in v}
def f(i):
    for t in range(3):
        try:d=json.loads(gzip.decompress(urllib.request.urlopen(urllib.request.Request(B+f'000-{i:03d}.json.gz',headers=UA),timeout=60).read()));break
        except Exception as e:d={}
    o=[]
    for u,m in d.items():
        c=[x['name'] for x in m.get('categories') or []];n=m.get('name') or ''
        if not(u in lv or R.search(n) and any('car' in x or 'vehicle' in x for x in c)):continue
        if m.get('license') not in('by','by-sa','cc0'):continue
        if not 1500<=(m.get('faceCount') or 0)<=160000 or m.get('animationCount',0)>3:continue
        th=sorted(m['thumbnails']['images'],key=lambda x:abs(x['width']-256))
        o.append(dict(u=u,n=n,f=m['faceCount'],l=m['license'],a=m['user']['displayName'],w=m.get('viewerUrl'),t=th[0]['url'],k=m.get('likeCount',0),v=m.get('viewCount',0),c=c,g=[x['name'] for x in m.get('tags') or []][:12]))
    return o
A=[x for o in TP(8).map(f,range(160)) for x in o];json.dump(A,open('meta.json','w'));print(len(A))
