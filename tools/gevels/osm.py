import urllib.request,urllib.parse,json,collections
B="50.9035,4.6640,50.9125,4.6790"
q=f'''[out:json][timeout:50];(node["highway"~"bus_stop|crossing|traffic_signals|stop|give_way|street_lamp"]({B});node["amenity"~"bench|waste_basket|post_box|bicycle_parking|recycling|clock|atm|telephone|charging_station|parcel_locker"]({B});node["emergency"]({B});node["traffic_sign"]({B});node["barrier"~"bollard|gate"]({B});node["power"~"pole|tower"]({B});node["man_made"]({B});node["tourism"]({B});node["historic"]({B});node["leisure"]({B});node["advertising"]({B});way["barrier"~"hedge|fence|wall"]({B});way["highway"="crossing"]({B});way["amenity"~"bicycle_parking|shelter"]({B}););out geom tags;'''
for u in('https://overpass-api.de/api/interpreter','https://overpass.kumi.systems/api/interpreter'):
    try:
        d=json.loads(urllib.request.urlopen(urllib.request.Request(u,data=urllib.parse.urlencode({'data':q}).encode(),headers={'User-Agent':'osm-game-builder/1.0'}),timeout=60).read());break
    except Exception as e:print(u,e)
json.dump(d,open('data/street.json','w'));C=collections.Counter()
for e in d['elements']:
    t=e.get('tags',{})
    for k in('highway','amenity','emergency','traffic_sign','barrier','power','man_made','tourism','historic','leisure','advertising'):
        if k in t:C[(e['type'],k,t[k])]+=1
for k,v in C.most_common():print(v,*k)
print([e['tags'] for e in d['elements'] if e.get('tags',{}).get('highway')=='bus_stop'][:4])
