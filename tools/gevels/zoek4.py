import urllib.request,urllib.parse,json,re,time
UA={'User-Agent':'osm-game-builder/1.0','Accept':'application/json'}
def raw(u,data=None,t=30):
    for k in range(2):
        try:return urllib.request.urlopen(urllib.request.Request(u,headers=UA,data=data),timeout=t).read()
        except Exception as e:
            err=repr(e)[:140]
            if '404' in err or '403' in err or '401' in err:break
            time.sleep(6*(k+1))
    print('  FOUT',u[:110],err,flush=True);return b'null'
js=lambda u,d=None:json.loads(raw(u,d) or b'null')
O={}
# KartaView
kv=[]
for la in(50.9045,50.9080,50.9115):
    for lo in(4.6660,4.6715,4.6770):
        d=js(f'https://api.kartaview.org/2.0/photo/?lat={la}&lng={lo}&radius=450&itemsPerPage=200&join=sequence')
        r=((d or {}).get('result') or {}).get('data') or [];kv+=r;time.sleep(1)
kv={p['id']:p for p in kv};O['kartaview']=list(kv.values());print('KartaView',len(kv),{k:str(v)[:60] for k,v in (list(kv.values())[0] if kv else {}).items()},flush=True)
json.dump(O,open('zoek/breed.json','w'))
# Commons: categorieën, diep
C='https://commons.wikimedia.org/w/api.php?format=json&action=query&'
seen=set();todo=['Category:Herent'];files=set()
while todo and len(seen)<60:
    c=todo.pop(0)
    if c in seen:continue
    seen.add(c);d=js(C+'list=categorymembers&cmlimit=500&cmtitle='+urllib.parse.quote(c));time.sleep(1.5)
    for m in ((d or {}).get('query') or {}).get('categorymembers',[]):
        (todo.append if m['ns']==14 else files.add)(m['title']) if m['ns'] in(6,14) else None
print('Commons categorieën',len(seen),'bestanden',len(files),flush=True)
for q in['generator=geosearch&ggsnamespace=6&ggslimit=500&ggsradius=1600&ggscoord=50.908|4.6715','generator=search&gsrnamespace=6&gsrlimit=200&gsrsearch=Herent+3020','generator=search&gsrnamespace=6&gsrlimit=200&gsrsearch=%22Herent%22+Vlaams-Brabant']:
    d=js(C+q);files|={p['title'] for p in((d or {}).get('query') or {}).get('pages',{}).values()};time.sleep(2)
F=[]
fl=[f for f in sorted(files) if re.search(r'\.(jpe?g|png|tiff?)$',f,re.I)]
for i in range(0,len(fl),40):
    d=js(C+'prop=imageinfo|coordinates&colimit=500&iiprop=url|size|extmetadata&iiurlwidth=500&titles='+urllib.parse.quote('|'.join(fl[i:i+40])));time.sleep(2)
    for p in((d or {}).get('query') or {}).get('pages',{}).values():
        ii=(p.get('imageinfo') or [{}])[0];m=ii.get('extmetadata',{});g=lambda k:re.sub('<[^>]+>','',str(m.get(k,{}).get('value','')))[:90].strip()
        co=(p.get('coordinates') or [{}])[0];F.append(dict(t=p['title'],w=ii.get('width'),h=ii.get('height'),lic=g('LicenseShortName'),wie=g('Artist'),wanneer=g('DateTimeOriginal')[:20],url=ii.get('url'),th=ii.get('thumburl'),lat=co.get('lat'),lon=co.get('lon')))
O['commons']=F;print('Commons foto\'s',len(F),flush=True)
for f in F:print('  ',f['t'][5:85],f['w'],f['lic'],f['wie'][:25],f['lat'],f['lon'])
json.dump(O,open('zoek/breed.json','w'))
# Openverse (Flickr e.a.), geen ND
ov={}
for q in['Herent','Herent Belgium','Herent kerk','Herent station','Herent Leuven street','Herent trein']:
    for lic in['by,by-sa,by-nc,by-nc-sa,cc0,pdm']:
        d=js('https://api.openverse.org/v1/images/?page_size=20&license='+lic+'&q='+urllib.parse.quote(q));time.sleep(2)
        for r in (d or {}).get('results',[]):ov[r['id']]=dict(t=r['title'],w=r.get('width'),h=r.get('height'),lic=r['license'],wie=r.get('creator'),url=r['url'],bron=r.get('source'),tags=[x['name'] for x in r.get('tags') or []][:8])
O['openverse']=list(ov.values());print('Openverse',len(ov),flush=True)
for f in ov.values():print('  ',(f['t'] or '')[:60],f['w'],f['lic'],f['wie'],f['bron'],f['tags'][:5])
json.dump(O,open('zoek/breed.json','w'))
# Onroerend Erfgoed
for u in['https://inventaris.onroerenderfgoed.be/erfgoedobjecten?tekst=Herent&gemeente=24038&per_pagina=100','https://beeldbank.onroerenderfgoed.be/images?tekst=Herent&per_pagina=60','https://inventaris.onroerenderfgoed.be/afbeeldingen?tekst=Herent']:
    r=raw(u);print('OE',u,len(r),r[:500],flush=True);time.sleep(2)
