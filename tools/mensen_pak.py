import json,glob,base64,numpy as np,os
from PIL import Image
D='/home/smout/herent-shooter/';AW,AH=1536,1024;uit={'a':[]};tot=0
N='Female_Adult_01 Female_Adult_05 Female_Adult_08 Female_Adult_09 Male_Adult_03 Male_Adult_04 Male_Adult_08 Male_Adult_10 Male_Adult_12 Police_Male_03 Police_Female_01 Fire_Male_05 Medical_Male_02'.split()
b64=lambda a:base64.b64encode(a.tobytes()).decode()
for n in N:
    r=json.load(open(f'mens/uit/{n}.json'));F={os.path.basename(f).split('__')[1].split('_',1)[1][:-10]:f for f in glob.glob(f'mens/ruw/{n}__*_color.tga')}
    at=Image.new('RGBA',(AW,AH),(0,0,0,0));vak={};k=0
    for i,m in enumerate(r['mats']):
        if not r['uvR'][i]:continue
        s=m.split('_',1)[1].replace('equpiment','equipment');f=F.get(s)
        if s=='body':v=(0,0,1024)
        elif s=='head':v=(1024,0,512)
        else:v=(1024+256*(k%2),512+256*(k//2),256);k+=1
        vak[i]=v
        if not f:print(n,'geen textuur',m,list(F));continue
        im=Image.open(f);im=im.convert('RGBA' if s=='opacity' else 'RGB').convert('RGBA').resize((v[2],v[2]),Image.LANCZOS);at.paste(im,v[:2])
    at.save(D+f'mens_{n}.webp',quality=84,alpha_quality=80,method=6)
    P=np.array(r['P'],np.float32).reshape(-1,3);U=np.array(r['U'],np.float32).reshape(-1,2);m=np.array(r['m'])
    X=np.array([vak[i] for i in m],np.float32);u=np.clip(U,0,1);uv=np.stack([(X[:,0]+u[:,0]*X[:,2])/AW,1-(X[:,1]+(1-u[:,1])*X[:,2])/AH],1)
    s=float(np.abs(P).max());o=dict(n=n,nb=r['nb'],rows=r['rows'],info=r['info'],s=s,P=b64((P/s*32767).round().astype('<i2')),N=b64((np.array(r['No'])*127).round().clip(-127,127).astype(np.int8)),U=b64((uv*65535).round().astype('<u2')),I=b64(np.array(r['si'],np.uint8)),W=b64(np.array(r['sw'],np.uint8)),X=b64(np.array(r['idx'],'<u2')),H=b64(np.array(r['half'],'<u2')))
    uit['a'].append(o);tot+=os.path.getsize(D+f'mens_{n}.webp')
json.dump(uit,open(D+'mensen.json','w'),separators=(',',':'));print('texturen',tot//1024,'kB, data',os.path.getsize(D+'mensen.json')//1024,'kB')
im=Image.open(D+'mens_Male_Adult_04.webp').convert('RGB').resize((768,512));im2=Image.open(D+'mens_Police_Female_01.webp').convert('RGB').resize((768,512));v=Image.new('RGB',(1536,512));v.paste(im);v.paste(im2,(768,0));v.save('shots/su.jpg')
