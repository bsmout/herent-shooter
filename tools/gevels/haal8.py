import json,os,time,urllib.request,urllib.error
L=json.load(open('pano/all.json'))
for i in json.load(open('pano/use.json')):
    fn=f"pano/{L[i]['id']}.jpg"
    if os.path.exists(fn):continue
    for k in range(6):
        try:
            d=urllib.request.urlopen(urllib.request.Request(L[i]['url'],headers={'User-Agent':'osm-game-builder/1.0'}),timeout=60).read();open(fn,'wb').write(d);print(i,len(d)//1000,flush=True);break
        except urllib.error.HTTPError as e:
            print(i,e.code,flush=True)
            if e.code!=429:break
            time.sleep(15*(k+1))
        except Exception as e:print(i,repr(e)[:80],flush=True);time.sleep(4)
    time.sleep(1.1)
print('klaar')
