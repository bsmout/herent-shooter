# toont elke gevel met een raster van 0..1, om obstakels aan te duiden
import json,sys
from PIL import Image,ImageDraw,ImageFont
G='/home/smout/herent-shooter/';D=json.load(open(G+'gevels.json'));A=[Image.open(G+'gevels.jpg'),Image.open(G+'gevels2.jpg')]
# groepeer per gevel: oude per vlak; nieuwe per pack2-rechthoek
import re
B=[]
for i,f in enumerate(D['f']):
    if f.get('t'):continue
    u0,v0,u1,v1=f['uv'];W,H=A[0].size;B.append((f"{f['i']}o",0,(u0*W,(1-v1)*H,u1*W,(1-v0)*H)))
B+=[(r['id'],1,tuple(r['b'])) for r in json.load(open('pano/rects.json'))]
F=ImageFont.load_default(15);C=[];
for id,t,b in B:
    im=A[t].crop(tuple(map(round,b)));s=min(620/im.width,400/im.height);im=im.resize((round(im.width*s),round(im.height*s)));d=ImageDraw.Draw(im)
    for k in range(1,10):
        c='yellow' if k==5 else '#999900'
        d.line((im.width*k/10,0,im.width*k/10,im.height),fill=c);d.line((0,im.height*k/10,im.width,im.height*k/10),fill=c)
    d.text((3,3),id,fill='red',font=ImageFont.load_default(26),stroke_width=2,stroke_fill='white');C.append(im)
P=int(sys.argv[1]) if len(sys.argv)>1 else 4
import math
n=math.ceil(len(C)/P)
for k in range(P):
    S=[];x=y=h=0;pos=[]
    for im in C[k*n:k*n+n]:
        if x+im.width>1900:x=0;y+=h+8;h=0
        pos.append((x,y));x+=im.width+8;h=max(h,im.height)
    S=Image.new('RGB',(1900,y+h),'black')
    for im,p in zip(C[k*n:k*n+n],pos):S.paste(im,p)
    S.save(f'pano/insp{k}.jpg',quality=88);print(k,S.size)
