# Inventaris Onroerend Erfgoed (CC BY 4.0): hoeken in rasterpixels (900x640), omgerekend naar de volle foto
import cv2,numpy as np
N={'meulemans':(35250,[(108,163),(757,276),(757,546),(108,564)],18.96),
'plein64':(35251,[(247,146),(673,298),(673,540),(247,604)],16.0),
'plein74':(35252,[(152,212),(805,208),(805,418),(152,438)],22.5),
'straat99':(35256,[(152,208),(752,98),(754,588),(152,560)],13.6),
'school36':(35257,[(263,166),(780,250),(772,555),(268,602)],10.2),
'portaal':(410353,[(196,395),(327,395),(338,616),(186,616)],5.6)}
def rect3(n,ppm):
    i,q,w=N[n];m=cv2.imread(f'oe/g{i}.jpg');H_,W_=m.shape[:2];s=min(900/W_,640/H_);q=np.float32(q)/s;fo=.8*max(W_,H_);K=np.array([[fo,0,W_/2],[0,fo,H_/2],[0,0,1]])
    H=cv2.getPerspectiveTransform(np.float32([(0,0),(1,0),(1,1),(0,1)]),q);A=np.linalg.inv(K)@H;h=w*np.linalg.norm(A[:,1])/np.linalg.norm(A[:,0])
    W,HH=round(w*ppm),round(h*ppm);k=2;S=np.diag([1/(W*k),1/(HH*k),1.]);b=cv2.warpPerspective(m,H@S,(W*k,HH*k),flags=cv2.INTER_AREA|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
    return cv2.resize(b,(W,HH),interpolation=cv2.INTER_AREA),h
def vel(I,uit,k=2,B=880,Hm=430):
    c=[]
    for n,a in I:
        s=min(B/a.shape[1],Hm/a.shape[0]);b=cv2.resize(a,None,fx=s,fy=s);H,W=b.shape[:2]
        for i in range(1,20):
            t=(0,255,255) if i%2==0 else (0,140,150);cv2.line(b,(W*i//20,0),(W*i//20,H),t,1);cv2.line(b,(0,H*i//20),(W,H*i//20),t,1)
        cv2.putText(b,n,(4,22),0,.8,(0,0,255),2);z=np.zeros((Hm+4,B+4,3),np.uint8);z[:H,:W]=b;c.append(z)
    while len(c)%k:c.append(np.zeros_like(c[0]))
    cv2.imwrite(uit,np.concatenate([np.concatenate(c[i:i+k],1) for i in range(0,len(c),k)]),[1,88])
if __name__=='__main__':
    I=[]
    for n in N:a,h=rect3(n,42);print(n,'hoogte',round(h,2));I.append((n,a))
    vel(I,'foto/recht3.jpg')
