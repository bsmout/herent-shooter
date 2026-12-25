"""Maakt mat.jpg, nor.jpg, sky.jpg, tree.webp, ao.jpg en mat.json. gebruik: build_textures.py <texturemap> <uitvoermap>"""
import sys,json,math,random,numpy as np
from PIL import Image,ImageDraw,ImageFilter
Image.MAX_IMAGE_PIXELS=None
T,O=sys.argv[1:3];random.seed(3020)
# naam, afmeting in meter van één tegel in het spel
L=[('red_brick_03',1.),('brick_wall_006',2.4),('brick_wall_09',2.),('brick_wall_11',3.2),('brick_wall_10',1.9),('painted_worn_brick',1.8),('large_sandstone_blocks_01',2.6),('brick_wall_003',1.9),('roof_09',3.),('roof_tiles_14',3.6),('roof_slates_03',4.),('asphalt_04',4.),('concrete_pavement',1.8),('brick_pavement_02',1.6),('leafy_grass',2.),('gravel_floor',2.2)]
M=Image.new('RGB',(4096,4096));N=Image.new('RGB',(2048,2048));mean=[]
for i,(n,s) in enumerate(L):
    a=np.asarray(Image.open(f'{T}/{n}_d.jpg').convert('RGB').resize((1024,1024)),np.float32)/255
    if n=='painted_worn_brick': l=a.mean(2,keepdims=True);a=np.clip(l/l.mean()*np.array([.80,.785,.75]),0,1)
    if n=='concrete_pavement': l=a.mean(2,keepdims=True);a=np.clip((a*.4+l*.6)*1.18,0,1)
    if n=='leafy_grass': l=a.mean(2,keepdims=True);a=np.clip((a*.55+l*.45)*np.array([.86,1.02,.62]),0,1)
    M.paste(Image.fromarray((a*255).astype(np.uint8)),(i%4*1024,i//4*1024))
    N.paste(Image.open(f'{T}/{n}_n.jpg').convert('RGB').resize((512,512),1),(i%4*512,i//4*512))
    mean.append([round(float(v),4) for v in (a**2.2).reshape(-1,3).mean(0)])
M.save(f'{O}/mat.jpg',quality=74);N.save(f'{O}/nor.jpg',quality=80)
s=Image.open(f'{T}/kloppenheim_06_puresky.jpg').convert('RGB').resize((4096,2048),1);a=np.asarray(s,np.float32)
g=np.asarray(s.resize((512,256),1).filter(ImageFilter.GaussianBlur(5)),np.float32).mean(2)[:128];sy,sx=np.unravel_index(g.argmax(),g.shape)
hz=(a[985:1015].mean((0,1))/255);s.crop((0,0,4096,1024)).save(f'{O}/sky.jpg',quality=84)
json.dump(dict(size=[x for _,x in L],mean=mean,sunU=round(float(sx)/512,4),horizon=[round(float(v),3) for v in hz]),open(f'{O}/mat.json','w'))
print('zon',sx/512,sy/256*180,'horizon',hz)
# --- bladertrossen en kale bomen
def leaves(n,cells):
    c=Image.open(f'{T}/{n}_Color.jpg').convert('RGB');o=Image.open(f'{T}/{n}_Opacity.jpg').convert('L');c.putalpha(o);cx,cy=cells;w,h=1024//cx,1024//cy;r=[]
    for j in range(cy):
        for i in range(cx):
            q=c.crop((i*w,j*h,(i+1)*w,(j+1)*h));b=q.getchannel('A').point(lambda v:255*(v>90)).getbbox()
            if b and (b[2]-b[0])*(b[3]-b[1])>4000: r.append(q.crop(b))
    return r
def cluster(ls,num,size,tint):
    im=Image.new('RGBA',(1024,1024));d=ImageDraw.Draw(im);pts=[]
    for k in range(17):
        a=k/17*6.283+random.random()*.4;x=y=512.;r=random.uniform(280,430);
        for st in range(12):
            X=x+math.cos(a)*r/12;Y=y+math.sin(a)*r/12;d.line([x,y,X,Y],fill=(70,55,42,255),width=max(2,7-st//2));x,y=X,Y;a+=random.uniform(-.25,.25)
            if st>1: pts.append((x,y,a))
    for k in range(num):
        x,y,a=random.choice(pts);x+=random.gauss(0,34);y+=random.gauss(0,34);l=random.choice(ls);z=size*random.uniform(.7,1.2)/max(l.size);q=l.resize((max(2,int(l.width*z)),max(2,int(l.height*z))),1).rotate(random.uniform(0,360),expand=True,resample=3)
        f=(.5+.6*k/num)*random.uniform(.85,1.12);r,g,b,A=q.split();q=Image.merge('RGBA',[c.point(lambda v,t=t:min(255,int(v*f*t))) for c,t in zip((r,g,b),tint)]+[A]);im.alpha_composite(q,(int(min(1023-q.width,max(0,x-q.width/2))),int(min(1023-q.height,max(0,y-q.height/2)))))
    return im
def bare(seed):
    random.seed(seed);im=Image.new('RGBA',(2048,2048));d=ImageDraw.Draw(im)
    def br(x,y,a,l,w,dep):
        n=6
        for s_ in range(n):
            X=x+math.cos(a)*l/n;Y=y+math.sin(a)*l/n;c=int(random.uniform(62,92));d.line([x,y,X,Y],fill=(c+12,c+3,c-8,255),width=max(2,int(w)));x,y=X,Y;a+=random.uniform(-.13,.13);w*=.965
            if dep<6 and s_>1 and random.random()<.5: br(x,y,a+random.choice((-1,1))*random.uniform(.45,.95),l*random.uniform(.45,.68),w*.5,dep+1)
        if dep<7 and l>22:
            for s_ in(-1,1): br(x,y,a+s_*random.uniform(.15,.5),l*random.uniform(.66,.84),w*.72,dep+1)
    br(1024,2046,-math.pi/2,470,58,0);b=im.getbbox();im=im.crop((b[0],b[1],b[2],2048));m=max(im.size);q=Image.new('RGBA',(m,m));q.paste(im,((m-im.width)//2,m-im.height));return q.resize((1024,1024),1)
S=Image.new('RGBA',(2048,2048))
A=leaves('LeafSet027',(3,3))+leaves('LeafSet012',(2,4))*2
S.paste(cluster(A,520,105,(.86,.80,.72)),(0,0));S.paste(cluster(leaves('LeafSet002',(3,2))+leaves('LeafSet024',(3,3)),620,120,(.62,.66,.52)),(1024,0));S.paste(bare(4),(0,1024));S.paste(bare(11),(1024,1024))
# kleur uitsmeren onder de transparante rand, tegen lichte randjes op afstand
p=S;
for r in(3,9,30):
    pm=np.asarray(p,np.float32);al=pm[...,3:]/255;bl=np.asarray(Image.fromarray(np.concatenate([pm[...,:3]*al,al*255],2).astype(np.uint8),'RGBA').filter(ImageFilter.BoxBlur(r)),np.float32);w=np.maximum(bl[...,3:]/255,1e-3)
    col=np.where(al>.02,pm[...,:3],np.clip(bl[...,:3]/w,0,255));p=Image.fromarray(np.concatenate([col,np.where(al>.02,al,np.where(bl[...,3:]>0,.021,0))*255],2).astype(np.uint8),'RGBA')
q=np.asarray(p).copy();q[...,3]=np.asarray(S)[...,3];Image.fromarray(q,'RGBA').save(f'{O}/tree.webp',quality=82,exact=True,method=4)
# --- contactschaduw rond gebouwen
W=json.load(open(f'{O}/world.json'));n=2048;hw,hh=W['hw'],W['hh'];m=Image.new('L',(n,n),0);d=ImageDraw.Draw(m)
for b in W['b']: d.polygon([((b['p'][i]+hw)/(2*hw)*n,(b['p'][i+1]+hh)/(2*hh)*n) for i in range(0,len(b['p']),2)],fill=255)
a=np.asarray(m.filter(ImageFilter.GaussianBlur(1.6)),np.float32)/255*.55+np.asarray(m.filter(ImageFilter.GaussianBlur(7)),np.float32)/255*.45
Image.fromarray((255*(1-np.clip(a*1.05,0,.72))).astype(np.uint8)).save(f'{O}/ao.jpg',quality=80)
Image.open(f'{T}/bark_brown_02_d.jpg').convert('RGB').resize((512,512),1).save(f'{O}/bark.jpg',quality=80)
