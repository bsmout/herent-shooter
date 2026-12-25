import re,json,os,time,urllib.request,urllib.error
from masks import M
L=json.load(open('pano/all.json'));s=open('pack2.py').read();P=[(m[1],int(m[2])) for m in re.finditer(r"\((\d+),'(\d+)[LR]'",s)]
A={i for _,i in P};c={}
for n,i in P:
    c[n]=c.get(n,0)+1;k=n+('bcd'[c[n]-2] if c[n]>1 else '')
    if k in M:A|={i+d for d in(-2,-1,1,2) if 0<=i+d<len(L) and L[i+d]['seq']==L[i]['seq']}
U=sorted(A,key=lambda i:(i not in {p[1] for p in P},i));json.dump(sorted(A),open('pano/use.json','w'));print(len(U),'foto\'s',flush=True);tot=0
for n,i in enumerate(U):
    fn=f"pano/{L[i]['id']}.jpg"
    if os.path.exists(fn):continue
    for k in range(6):
        try:
            d=urllib.request.urlopen(urllib.request.Request(L[i]['url'],headers={'User-Agent':'osm-game-builder/1.0'}),timeout=60).read();open(fn+'.t','wb').write(d);os.rename(fn+'.t',fn);tot+=len(d);break
        except urllib.error.HTTPError as e:
            w=e.headers.get('Retry-After');print(i,e.code,w,flush=True)
            if e.code!=429:break
            time.sleep(min(120,int(w)) if w and w.isdigit() else 15*(k+1))
        except Exception as e:print(i,e,flush=True);time.sleep(5)
    if n%20==0:print(n,tot//1000000,'MB',flush=True)
    time.sleep(1.1)
print('klaar',sum(os.path.exists(f"pano/{L[i]['id']}.jpg") for i in U))
