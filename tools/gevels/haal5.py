import json,urllib.request,urllib.parse,time,os,math
UA={'User-Agent':'osm-game-builder/1.0'};D=json.load(open('zoek/breed.json'));A={x['t'][5:]:x for v in D.values() if isinstance(v,list) for x in v if isinstance(x,dict) and 't' in x}
os.makedirs('w5',exist_ok=True)
for n,t in dict(m166='Herent Mechelsesteenweg 166-168.jpg',m172='Herent Mechelsesteenweg 172-178.jpg',q8='Herent Mechelsesteenweg seen from Q8 Easy to the northwest.jpg',marant='Huize Marant Herent.jpg',bloemen='Bloemenvilla Herent.jpg').items():
    u=A[t]['url']
    for k in range(4):
        if os.path.exists(f'w5/{n}.jpg'):break
        try:open(f'w5/{n}.jpg','wb').write(urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=60).read());print(n,'ok',flush=True)
        except Exception as e:print(n,repr(e)[:80],flush=True);time.sleep(20*(k+1))
    time.sleep(6)
MX=111320*math.cos(math.radians(50.908))
for a in['Mechelsesteenweg 166','Mechelsesteenweg 168','Mechelsesteenweg 172','Mechelsesteenweg 174','Mechelsesteenweg 176','Mechelsesteenweg 178','Mechelsesteenweg 180']:
    l=json.load(urllib.request.urlopen(urllib.request.Request('https://geo.api.vlaanderen.be/geolocation/v4/Location?q='+urllib.parse.quote(a+', 3020 Herent'),headers=UA),timeout=20))['LocationResult'][0]['Location'];print(a,round((l['Lon_WGS84']-4.6715)*MX,1),round((50.908-l['Lat_WGS84'])*111250,1),flush=True)
