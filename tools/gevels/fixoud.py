# auto's en struiken op de eerste reeks gevels (gevels.jpg)
import json,cv2,numpy as np
from fix import fill,rects,clone
G='/home/smout/herent-shooter/';D=json.load(open('pano/gevels1.json'));A=cv2.imread('pano/gevels-origineel.jpg')[...,::-1].astype(float);H,W=A.shape[:2];out=[]
P={1160:[(.58,.84,.86,1)],235:[(.64,.86,.97,1)],329:[(0,.63,1,1),(.61,.38,.7,.66)]}
for f in D['f']:
    if f['i'] not in P:continue
    u0,v0,u1,v1=f['uv'];x0,x1,y0,y1=round(u0*W),round(u1*W),round((1-v1)*H),round((1-v0)*H);a=A[y0:y1,x0:x1];o=a.copy();h,w=a.shape[:2]
    if f['i']==1160: # donkere carport: de linkerkant spiegelen
        s=slice(round(.84*h),h);d=slice(round(.58*w),round(.86*w));n=d.stop-d.start;b=a[s,round(.2*w):round(.2*w)+n];a=clone(a,(.58,.835,.835,1,(9,8,8)));a=clone(a,(.58,.97,.835,1,.2,.97))
    elif f['i']==329: # haag: baksteen van erboven herhalen
        k=round(.5*h);n=h-round(.63*h);src=a[round(.52*h):round(.62*h)];a=a.copy();a=fill(a,rects([P[329][1]],w,h));src=a[round(.52*h):round(.62*h)];y=round(.63*h);i=0
        while y<h:
            q=src if i%2==0 else src[::-1];m=min(len(q),h-y);c=q[:m,round(.12*w):round(.95*w)];a[y:y+m]=np.concatenate([c,c[:,::-1]],1)[:,37*i:37*i+w];y+=m;i+=1
        a[int(.95*h):]*=.6
    elif f['i']==235:
        for q in[(.24,.77,.52,.965,(4,4,5)),(.86,.27,.975,.66,.862,.05),(.86,.49,.975,.67,.862,.7),(.61,.84,.97,1,.61,.68)]:a=clone(a,q)
    else:a=fill(a,rects(P[f['i']],w,h))
    A[y0:y1,x0:x1]=a;out.append(cv2.resize(np.concatenate([o,a],1),(1100,round(1100*h/w/2))))
cv2.imwrite(G+'gevels.jpg',np.clip(A,0,255).astype(np.uint8)[...,::-1],[1,88]);cv2.imwrite('pano/oud.jpg',np.concatenate(out)[...,::-1])
