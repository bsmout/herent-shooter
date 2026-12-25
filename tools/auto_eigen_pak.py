# zet de zelfgemaakte auto's in autos.json en auto_*.webp: python auto_eigen_pak.py <map met ev/>
import json,base64,sys,os,numpy as np
from PIL import Image
D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';b=lambda a:base64.b64encode(a.tobytes()).decode()
uit=[o for o in json.load(open(D+'autos.json')) if o['n'] not in('ev6','b03x')]
for n in('ev6','b03x'):
    r=json.load(open(f'{sys.argv[1]}/ev/{n}_uit.json'));o={k:r[k] for k in('n','L','B','H','r','pl')};o.update(tex=1,tl=1,u=[]);o['as']=r['as_'];Image.open(f'{sys.argv[1]}/ev/{n}.png').save(D+f'auto_{n}.webp',quality=90,alpha_quality=95,exact=True,method=6)
    for u in r['uit']:
        v=np.array(u['v'],float);assert len(v)<65536;s=float(np.abs(v[:,:3]).max());c=np.concatenate([np.sqrt(np.clip(v[:,8:11],0,1)),v[:,11:12]],1);m=np.concatenate([v[:,12:14],v[:,14:15]/255,v[:,14:15]*0],1)
        o['u'].append(dict(s=s,P=b((v[:,:3]/s*32767).round().astype('<i2')),N=b(np.concatenate([(v[:,3:6]*32767).round(),v[:,3:4]*0],1).clip(-32767,32767).astype('<i2')),U=b((np.stack([v[:,6],1-v[:,7]],1)*65535).round().clip(0,65535).astype('<u2')),C=b((c*255).round().astype(np.uint8)),M=b((m*255).round().astype(np.uint8)),I=b(np.array(u['i'],'<u2'))))
    uit.append(o);print(n,os.path.getsize(D+f'auto_{n}.webp')//1024,'kB beeld')
json.dump(uit,open(D+'autos.json','w'),separators=(',',':'));print(os.path.getsize(D+'autos.json')//1024,'kB')
