import json,urllib.request,time,math,os
from concurrent.futures import ThreadPoolExecutor as TP
UA={'User-Agent':'osm-game-builder/1.0'}
def get(u,hd={}):return urllib.request.urlopen(urllib.request.Request(u,headers={**UA,**hd}),timeout=25)
D={}
for a in range(0,340,50):
    for x in json.load(get('https://beeldbank.onroerenderfgoed.be/images?gemeente=24038',{'Accept':'application/json','Range':f'items={a}-{a+49}'})):D[x['id']]=x
    time.sleep(.4)
print(len(D));W=json.load(open('/home/smout/herent-shooter/world.json'));S={r['n'].split(' (')[0] for r in W['roads'] if r['n']}
R=[]
for x in D.values():
    l=x['locatie'];st=(l.get('straat') or {}).get('naam') or '';nr=(l.get('adres') or {}).get('huisnummer');c=(l.get('contour') or {}).get('coordinates') or [];R.append((x['id'],st,nr,x['title'],x['images'][0]['width'],x['images'][0]['height'],x['dates'].get('original','')[:10],c if len(c)==2 else None))
K=[r for r in R if r[1] in S or 'Herent' in r[3] and not r[1]]
print('in onze straten',len(K));json.dump(K,open('oe/k.json','w'))
def dl(r):
    f=f'oe/m{r[0]}.jpg'
    if not os.path.exists(f):
        try:open(f,'wb').write(get(f'https://beeldbank.onroerenderfgoed.be/images/{r[0]}/content/medium').read());time.sleep(.3)
        except Exception as e:print('x',r[0],repr(e)[:80])
with TP(2) as t:list(t.map(dl,K))
K.sort(key=lambda r:(r[1],str(r[2])))
for r in K:print(r)
