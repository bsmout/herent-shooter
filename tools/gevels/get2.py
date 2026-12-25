import json,os,time,urllib.request,urllib.error
L=json.load(open('pano/all.json'));C=json.load(open('pano/cand.json'));U=[i for i in sorted({o[1] for c in C for o in c['o']}) if L[i]['fov']==360]
json.dump(U,open('pano/use.json','w'))
U.sort(key=lambda i:L[i]['seq'][:8]!='8d2527bc')
for i in U:
    fn=f"pano/{L[i]['id']}.jpg"
    if os.path.exists(fn): continue
    for k in range(6):
        try:
            d=urllib.request.urlopen(urllib.request.Request(L[i]['url'],headers={'User-Agent':'osm-game-builder/1.0'}),timeout=60).read();open(fn+'.t','wb').write(d);os.rename(fn+'.t',fn);break
        except urllib.error.HTTPError as e:
            w=e.headers.get('Retry-After');print(i,e.code,w,flush=True)
            if e.code!=429: break
            time.sleep(min(120,int(w)) if w and w.isdigit() else 15*(k+1))
    time.sleep(1.2)
print('klaar',len(U),sum(os.path.exists(f"pano/{L[i]['id']}.jpg") for i in U))
