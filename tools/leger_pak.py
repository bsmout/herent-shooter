# zet de soldaten bij in mensen.json en maakt mens_Military_*.webp; draai vanuit de map met mens/
import json,glob,base64,numpy as np,os
from PIL import Image
D='/home/smout/herent-shooter/';AW,AH=1536,1024
b64=lambda a:base64.b64encode(a.tobytes()).decode()
uit=json.load(open(D+'mensen.json'));uit['a']=[o for o in uit['a'] if not o['n'].startswith('Military')]
for n in 'Military_Male_01 Military_Male_04 Military_Female_01'.split():
    r=json.load(open(f'mens/uit/{n}.json'));F={os.path.basename(f).split('__')[1].split('_',1)[1].split('_color')[0]:f for f in glob.glob(f'mens/ruw/{n}__*_color*.tga')}
    at=Image.new('RGB',(AW,AH));vak={};k=0
    for i,m in enumerate(r['mats']):
        if not r['uvR'][i]:continue
        s=m.split('_',1)[1].replace('equpiment','equipment').split('_color')[0].replace('_acu','');f=F.get(s)
        if s=='body':v=(0,0,1024)
        elif s=='head':v=(1024,0,512)
        else:v=(1024+256*(k%2),512+256*(k//2),256);k+=1
        vak[i]=v
        if not f:print(n,'geen textuur',m,list(F));continue
        im=Image.open(f).convert('RGB').resize((v[2],v[2]),Image.LANCZOS)
        if s not in('head',): # grijze camouflage iets groener
            a=np.asarray(im,np.float32);g=a.mean(2,keepdims=True);sat=np.abs(a-g).max(2,keepdims=True);w=np.clip(1-(sat-18)/25,0,1);a=a*(1-w)+a*w*np.array([.60,.60,.44]);im=Image.fromarray(a.clip(0,255).astype(np.uint8))
        at.paste(im,v[:2])
    at.save(D+f'mens_{n}.webp',quality=84,method=6)
    P=np.array(r['P'],np.float32).reshape(-1,3);U=np.array(r['U'],np.float32).reshape(-1,2);m=np.array(r['m'])
    X=np.array([vak[i] for i in m],np.float32);u=np.clip(U,0,1);uv=np.stack([(X[:,0]+u[:,0]*X[:,2])/AW,1-(X[:,1]+(1-u[:,1])*X[:,2])/AH],1)
    s=float(np.abs(P).max());uit['a'].append(dict(n=n,nb=r['nb'],rows=r['rows'],info=r['info'],s=s,P=b64((P/s*32767).round().astype('<i2')),N=b64((np.array(r['No'])*127).round().clip(-127,127).astype(np.int8)),U=b64((uv*65535).round().astype('<u2')),I=b64(np.array(r['si'],np.uint8)),W=b64(np.array(r['sw'],np.uint8)),X=b64(np.array(r['idx'],'<u2')),H=b64(np.array(r['half'],'<u2'))))
    h=r['info']['hand'];print(n,os.path.getsize(D+f'mens_{n}.webp')//1024,'kB',len(r['idx'])//3,'driehoeken; mik',h[r['info']['mik'][0]],'loop',h[0])
json.dump(uit,open(D+'mensen.json','w'),separators=(',',':'));print(os.path.getsize(D+'mensen.json')//1024,'kB',len(uit['a']))
