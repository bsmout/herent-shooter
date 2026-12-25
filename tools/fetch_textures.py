"""Haalt CC0-fotomaterialen op (Poly Haven, ambientCG). gebruik: fetch_textures.py <map>"""
import sys,os,io,json,zipfile,urllib.request
from concurrent.futures import ThreadPoolExecutor as TP
O=sys.argv[1];os.makedirs(O,exist_ok=True)
def get(u): return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'texture-browser/1.0'}),timeout=90).read()
T='brick_wall_006 brick_wall_09 brick_wall_11 brick_wall_003 brick_wall_10 painted_worn_brick large_sandstone_blocks_01 red_brick_03 roof_09 roof_tiles_14 roof_slates_03 asphalt_04 concrete_pavement brick_pavement_02 leafy_grass gravel_floor bark_brown_02 sparse_grass'.split()
def tex(k):
    try:
        f=json.loads(get(f'https://api.polyhaven.com/files/{k}'));i=json.loads(get(f'https://api.polyhaven.com/info/{k}'))
        open(f'{O}/{k}_d.jpg','wb').write(get(f['Diffuse']['1k']['jpg']['url']));open(f'{O}/{k}_n.jpg','wb').write(get(f['nor_gl']['1k']['jpg']['url']))
        return k,i.get('dimensions')
    except Exception as e: return k,'FOUT '+repr(e)
def leaf(k):
    try:
        z=zipfile.ZipFile(io.BytesIO(get(f'https://ambientcg.com/get?file={k}_1K-JPG.zip')))
        for n in z.namelist():
            for s in('Color','Opacity'):
                if n.endswith(s+'.jpg'): open(f'{O}/{k}_{s}.jpg','wb').write(z.read(n))
        return k,z.namelist()
    except Exception as e: return k,'FOUT '+repr(e)
def sky(k):
    f=json.loads(get(f'https://api.polyhaven.com/files/{k}'));open(f'{O}/{k}.jpg','wb').write(get(f['tonemapped']['url']));return k,'ok'
with TP(6) as p:
    r=[*p.map(tex,T)],[*p.map(leaf,['LeafSet024','LeafSet012','LeafSet027','LeafSet002'])],[*p.map(sky,['kloofendal_38d_partly_cloudy_puresky','kloppenheim_06_puresky'])]
for q in r: print(q)
json.dump(dict(r[0]),open(f'{O}/dims.json','w'))
