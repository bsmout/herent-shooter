import sys;sys.path.insert(0,'.')
from sheet2 import *
S=json.load(open('pano/level.json'));C=json.load(open('pano/cand.json'));B={}
for i in {c['o'][0][1] for c in C}:
    if str(i) not in S:continue
    for side in(1,-1):
        for w in walls(i,side):B.setdefault((w[0],i),[]).append((side,w))
T=[]
for c in C:
    best=None
    for o in c['o']:
        for side,w in B.get((c['n'],o[1]),[]):
            v=abs(sum(w[1])/2)+w[3]/20-w[2]/40
            if best is None or v<best[0]:best=(v,o[1],side,w)
    if not best:print('geen aanzicht',c['n']);continue
    v,i,side,w=best;a,b=[CW/2+FF*q for q in w[1]];T.append((c['n'],i,side,a,b,w[3],w[2]))
json.dump(T,open('tegels.json','w'))
def tile(t):
    n,i,side,a,b,d,l=t;im=strip(i,S[str(i)],side,CW,CH-60,FF,HY);m=(a+b)/2;w=max(170,abs(b-a)*1.5);h=w*.75;x0=int(m-w/2);y1=int(HY+FF*2.6/d+15);y0=int(y1-h)
    p=cv2.copyMakeBorder(im,400,400,400,400,cv2.BORDER_CONSTANT)[y0+400:y1+400,x0+400:x0+400+int(w)];k=360/p.shape[1];p=cv2.resize(p,(360,270))
    for q in(a,b):cv2.line(p,(int((q-x0)*k),262),(int((q-x0)*k),270),(80,170,255),3)
    cv2.putText(p,f'{n} f{i}{"R" if side>0 else "L"} d{d}',(4,16),0,.5,(0,0,255),2);return p
if __name__=='__main__':
    P=[tile(t) for t in T];print(len(P))
    for s in range(0,len(P),30):
        q=P[s:s+30];q+=[np.zeros((270,360,3),np.uint8)]*(-len(q)%5);cv2.imwrite(f'../shots/t{s//30}.jpg',np.concatenate([np.concatenate(q[k:k+5],1) for k in range(0,len(q),5)]),[1,85])
