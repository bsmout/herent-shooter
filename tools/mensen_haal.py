import urllib.request,json,os,sys
from concurrent.futures import ThreadPoolExecutor as TP
UA={'User-Agent':'osm-game-builder/1.0'};T=json.load(open('tree.json'))['tree'];B='https://raw.githubusercontent.com/microsoft/Microsoft-Rocketbox/master/'
N='Female_Adult_01 Female_Adult_05 Female_Adult_08 Female_Adult_09 Male_Adult_03 Male_Adult_04 Male_Adult_08 Male_Adult_10 Male_Adult_12 Police_Male_03 Police_Female_01 Fire_Male_05 Medical_Male_02'.split()
A='m_walk_neutral f_walk_neutral m_run_fast_01 f_run_fast_01 m_idle_neutral_01 f_idle_neutral_01'.split()
P={}
for x in T:
    p=x['path'];d=p.split('/')
    if len(d)>4 and d[1]=='Avatars' and d[3] in N and (p.endswith(d[3]+'.fbx') or p.endswith('_color.tga') and 'Textures' in p):P[f'ruw/{d[3]}__{d[-1]}']=p
    if 'motextr' in p and d[-1].replace('.max.fbx','') in A:P['ruw/anim__'+d[-1]]=p
P['ruw/LICENSE.txt']=next(x['path'] for x in T if x['path'].upper().startswith('LICENSE'))
for f in('loaders/FBXLoader.js','curves/NURBSCurve.js','curves/NURBSUtils.js','libs/fflate.module.js','utils/SkeletonUtils.js'):P['js/'+f]='https://unpkg.com/three@0.160.0/examples/jsm/'+f
P['js/three.module.js']='https://unpkg.com/three@0.160.0/build/three.module.js'
def f(o):
    if os.path.exists(o):return 0
    os.makedirs(os.path.dirname(o),exist_ok=True)
    for k in range(3):
        try:
            u=P[o];u=u if u.startswith('http') else B+urllib.request.quote(u);d=urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=90).read();open(o+'.t','wb').write(d);os.rename(o+'.t',o);return len(d)
        except Exception as e:r=repr(e)[:80]
    print(o,r,flush=True);return 0
print(len(P),flush=True);print(sum(TP(4).map(f,P))/1e6,'MB klaar')
