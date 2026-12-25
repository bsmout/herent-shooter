import sys;from pack2 import *
from fix import repair
import importlib
R={r['id']:r for r in json.load(open('pano/rects.json'))};rows=[];cur=[];w=0;import time
for id in sys.argv[2:]:
    r=R[id];x0,x1,y0,y1=r['box'];W,H=r['b'][2]-r['b'][0],r['b'][3]-r['b'][1];a=crop(r['ph'],x0,x1,y0,y1,W,H);T=time.time();b=repair(id,a);print(id,W,H,round(time.time()-T,1),flush=True)
    im=np.clip(np.concatenate([a,b],1),0,255).astype(np.uint8)[...,::-1].copy();s=min(260/H,560/(2*W));im=cv2.resize(im,(round(2*W*s),round(H*s)));cv2.putText(im,id,(4,24),0,.8,(255,255,255),4);cv2.putText(im,id,(4,24),0,.8,(0,0,255),2);im=cv2.copyMakeBorder(im,0,264-im.shape[0],0,6,cv2.BORDER_CONSTANT)
    if w+im.shape[1]>1700:rows.append(cur);cur=[];w=0
    cur.append(im);w+=im.shape[1]
rows.append(cur);cv2.imwrite(sys.argv[1],np.concatenate([cv2.copyMakeBorder(np.concatenate(r,1),0,0,0,1700-sum(i.shape[1] for i in r),cv2.BORDER_CONSTANT) for r in rows]),[1,88])
