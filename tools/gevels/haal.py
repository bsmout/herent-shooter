import urllib.request,json,time,re,os,urllib.parse
B='https://upload.wikimedia.org/wikipedia/commons/thumb/'
L=json.load(open('zoek/lijst.json'));N={'wildeman':'Achterkant oud','travoo':'Travoo','meulemans':'Meulemans','kapel':'Kapel Sint','plein87':'Olv-plein 87','plein56':'Olv-plein 56','straat93':'Olv-straat 93','kerk':'vrouwekerk Herent.jpg','school36':'Schoolstraat 36','dalen4':'Dalenstraat 4','monument':'File:Oorlogsmonument Herent','station':'Station Herent Gebouw','naam':'Station Herent Naam','perron':'Station Herent Perron','sporen':'Station Herent Sporen','kerk2':'OLV-kerk Herent'}
stop=0
for k,t in N.items():
    if os.path.exists(f'foto/{k}.jpg'):continue
    x=next((x for x in L if t.lower() in x[1].lower() and 'flickr' not in str(x[6:7])),None)
    if not x:print('geen',k);continue
    m=re.search(r'/commons/(?:thumb/)?(\w/\w\w)/([^/?]+)',x[-1]);w=x[2] or 0;u=B+f'{m[1]}/{m[2]}/1920px-{m[2]}' if w>1920 else f'https://upload.wikimedia.org/wikipedia/commons/{m[1]}/{m[2]}'
    try:
        b=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'osm-game-builder/1.0'}),timeout=30).read();open(f'foto/{k}.jpg','wb').write(b);print(k,len(b),flush=True);time.sleep(4)
    except Exception as e:
        print(k,repr(e)[:80],flush=True);stop+=1;time.sleep(25)
        if stop>5:break
