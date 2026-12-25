# overzicht: origineel met masker naast de alternatieven
import sys,glob,re,json,cv2,numpy as np
from masks import M
R={r['id']:r for r in json.load(open('pano/rects.json'))};A=cv2.imread('pano/ruw.png') if False else cv2.imread('/home/smout/herent-shooter/gevels2.jpg')
rows=[];cur=[];w=0
for id in sys.argv[2:]:
    b=R[id]['b'];o=A[b[1]:b[3],b[0]:b[2]].copy();h_,w_=o.shape[:2]
    for q in M[id]:cv2.rectangle(o,(int(q[0]*w_),int(q[1]*h_)),(int(q[2]*w_)-1,int(q[3]*h_)-1),(0,0,255),2)
    for n,(l,im) in enumerate([(id,o)]+[(f.split('_')[1][:-4],cv2.imread(f)) for f in sorted(glob.glob(f'pano/alt/{id}_*.png'))]):
        s=230/im.shape[0];im=cv2.resize(im,(max(40,min(520,int(im.shape[1]*s))),230));cv2.putText(im,l,(4,26),0,.85,(255,255,255),4);cv2.putText(im,l,(4,26),0,.85,(0,0,255) if n==0 else (200,0,0),2)
        if n==0:im=cv2.copyMakeBorder(im,0,0,8,2,cv2.BORDER_CONSTANT,value=(0,200,255))
        if w+im.shape[1]>1700:rows.append(cur);cur=[];w=0
        cur.append(im);w+=im.shape[1]+3
rows.append(cur);O=np.zeros((len(rows)*236,1720,3),np.uint8)
for j,r in enumerate(rows):
    x=0
    for im in r:O[j*236:j*236+230,x:x+im.shape[1]]=im;x+=im.shape[1]+3
cv2.imwrite(sys.argv[1],O,[1,88])
