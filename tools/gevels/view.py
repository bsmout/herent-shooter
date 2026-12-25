from align import *
P=json.load(open('pano/pose.json'))
def sample(a,u,v):
    h,w=a.shape[:2];x=(u*w-.5)%w;y=np.clip(v*h-.5,0,h-1.001);x0=np.floor(x).astype(int);y0=y.astype(int);fx=(x-x0)[...,None];fy=(y-y0)[...,None];x1=(x0+1)%w;x0%=w
    return (a[y0,x0]*(1-fx)+a[y0,x1]*fx)*(1-fy)+(a[y0+1,x0]*(1-fx)+a[y0+1,x1]*fx)*fy
def rays(i,yaw,X,Y,fov=100,W_=1000,H_=800,up=8):
    """pixel in zijaanzicht -> pano u,v"""
    q=P[i];h=q['h']+math.radians(yaw);B=Rm(h,math.radians(up),0);f=W_/2/math.tan(math.radians(fov/2));d=np.stack([np.full(np.shape(X),f),np.asarray(X)-W_/2,H_/2-np.asarray(Y)],-1)@B
    c=d@Rm(q['h'],q['pt'],q['rl']).T;c=c/np.linalg.norm(c,axis=-1,keepdims=True);return .5+np.arctan2(c[...,1],c[...,0])/2/math.pi,.5-np.arcsin(c[...,2])/math.pi
_c={}
def pano(i):
    if i not in _c:_c[i]=np.asarray(Image.open(f"pano/{P[i]['id']}.jpg").convert('RGB'),np.float32)
    return _c[i]
def view(i,yaw,**k):
    X,Y=np.meshgrid(np.arange(1000)+.5,np.arange(800)+.5);return Image.fromarray(sample(pano(i),*rays(i,yaw,X,Y,**k)).astype(np.uint8))
if __name__=='__main__':
    V=[(4,90),(7,-90),(7,80),(8,75),(10,-60),(10,75),(11,65),(12,60),(13,85),(15,75),(17,-60),(18,-85),(18,-40),(19,40),(20,-55),(20,60),(21,-70),(21,70),(22,-100),(22,60),(23,75),(23,-90)]
    for s in range(0,len(V),6):
        im=Image.new('RGB',(2000,2400));d=ImageDraw.Draw(im)
        for k,(i,y) in enumerate(V[s:s+6]):
            t=view(i,y);e=ImageDraw.Draw(t)
            for g in range(100,1000,100): e.line([g,0,g,800],fill=(255,255,0) if g==500 else (90,90,90));e.line([0,g,1000,g],fill=(255,255,0) if g==400 else (90,90,90))
            e.text((8,8),f'{i} yaw{y}',fill='red',font_size=30);im.paste(t,(k%2*1000,k//2*800))
        im.save(f'pano/v{s//6}.jpg',quality=85)
    m=Image.new('RGB',(2400,900),'white');d=ImageDraw.Draw(m);S=7;f=lambda x,z:((x+150)*S if 1 else 0,(z-125)*S)
    for part in(0,):
        for n,b in enumerate(W['b']):
            p=list(zip(b['p'][::2],b['p'][1::2]));c=np.mean(p,0)
            if not(-150<c[0]<195 and 125<c[1]<253):continue
            d.polygon([f(*a) for a in p],outline='black',fill=(225,225,225))
        for n,b in enumerate(W['b']):
            p=list(zip(b['p'][::2],b['p'][1::2]));c=np.mean(p,0)
            if -150<c[0]<195 and 125<c[1]<253:d.text(f(*c),f"{n}",fill='red',font_size=17,anchor='mm')
        for q in P: x,y=f(q['x'],q['z']);d.ellipse([x-4,y-4,x+4,y+4],fill='blue');d.text((x+6,y-8),str(q['i']),fill='blue',font_size=20)
        for q in L: x,y=f(q['x']-7,q['z']);d.ellipse([x-3,y-3,x+3,y+3],fill='green')
    m.save('pano/map.png')
