import json,base64,io,os,numpy as np
from PIL import Image
D='/home/smout/herent-shooter/';uit=[];tot=0
b=lambda a:base64.b64encode(a.tobytes()).decode()
for n in 'tesla tucson duster p3008 c4 a4 logan punto sprinter ducato ambulance scaniaR'.split():
    r=json.load(open(f'auto/uit/{n}.json'));o={k:r[k] for k in('n','L','B','H','as','r','pl')};o['tex']=0;o['u']=[]
    if r['tex']:
        im=Image.open(io.BytesIO(base64.b64decode(r['tex'].split(',')[1]))).convert('RGBA');a=np.array(im);a[a[...,3]==0]=[0,0,0,255];Image.fromarray(a).save(D+f'auto_{n}.webp',quality=86,alpha_quality=90,method=6);o['tex']=1;tot+=os.path.getsize(D+f'auto_{n}.webp')
    for u in r['uit']:
        v=np.array(u['v'],np.float64);s=float(np.abs(v[:,:3]).max())
        c=np.concatenate([np.sqrt(np.clip(v[:,8:11],0,1)),v[:,11:12]],1);m=np.concatenate([v[:,12:14],v[:,14:15]/255,v[:,14:15]*0],1)
        o['u'].append(dict(s=s,P=b((v[:,:3]/s*32767).round().astype('<i2')),N=b(np.concatenate([(v[:,3:6]*127).round(),v[:,3:4]*0],1).clip(-127,127).astype(np.int8)),U=b((np.stack([v[:,6],1-v[:,7]],1)*65535).round().clip(0,65535).astype('<u2')),C=b((c*255).round().astype(np.uint8)),M=b((m*255).round().astype(np.uint8)),I=b(np.array(u['i'],'<u2'))))
    uit.append(o)
json.dump(uit,open(D+'autos.json','w'),separators=(',',':'));print('texturen',tot//1024,'kB data',os.path.getsize(D+'autos.json')//1024,'kB')
