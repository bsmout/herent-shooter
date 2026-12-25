from view import *
K=2000/1750;POSE=json.load(open('pano/pose.json'))
# gebouw, zijde, foto, koers, beeldhoek, kanteling, plaats in overzicht, hoeken LB RB RO LO
F=[(331,0,18,-85,100,8,(875,1400),[(920,1611),(1229,1611),(1237,1866),(915,1868)]),
(326,None,18,-85,100,8,(875,1400),[(1408,1752),(1536,1752),(1539,1866),(1412,1870)]),
(328,None,18,-40,100,8,(0,0),[(381,362),(470,359),(472,458),(381,466)]),
(327,None,18,-40,100,8,(0,0),[(471,359),(531,357),(529,441),(472,457)]),
(329,5,17,-90,115,8,(875,0),[(1110,184),(1449,170),(1452,416),(1092,418)]),
('325a',None,20,-55,100,8,(0,700),[(408,977),(647,1045),(656,1171),(405,1222)]),
('325b',None,21,-70,100,8,(0,1400),[(429,1446),(738,1577),(722,1911),(418,1943)]),
(1160,0,20,90,120,14,(0,700),[(215,799),(537,820),(568,1163),(158,1186)]),
(160,0,20,60,100,8,(875,700),[(962,864),(1196,741),(1196,1173),(970,1150)]),
(167,0,22,95,120,14,(875,700),[(1135,729),(1462,934),(1489,1229),(898,1291)]),
(236,None,15,85,120,12,(875,1400),[(1083,1480),(1490,1512),(1492,1889),(1028,1822)]),
(226,None,15,125,110,10,(0,0),[(440,120),(607,270),(588,484),(398,497)]),
(232,12,10,105,110,8,(0,1400),[(306,1655),(646,1697),(640,1796),(306,1802)]),
(225,None,8,95,115,12,(0,700),[(306,745),(680,768),(752,1152),(319,1199)]),
(1020,5,8,75,100,8,(875,700),[(918,888),(1262,786),(1287,1201),(930,1206)]),
(235,3,7,110,115,10,(875,0),[(1182,75),(1520,195),(1541,496),(1143,524)]),
(238,3,4,95,145,10,(0,0),[(160,42),(682,190),(795,490),(-320,624)]),
(4,5,7,-85,125,8,(0,700),[(122,960),(708,971),(730,1118),(110,1145)])]
def H4(s,d):
    A=[]
    for (x,y),(u,v) in zip(s,d): A+=[[x,y,1,0,0,0,-u*x,-u*y,-u],[0,0,0,x,y,1,-v*x,-v*y,-v]]
    return np.linalg.svd(np.array(A,float))[2][-1].reshape(3,3)
def rectify(f,w,h):
    n,k,i,yaw,fov,up,o,c=f;ss=2;c=[((x-o[0])*K,(y-o[1])*K) for x,y in c];M=H4([(0,0),(w,0),(w,h),(0,h)],c)
    X,Y=np.meshgrid((np.arange(w*ss)+.5)/ss,(np.arange(h*ss)+.5)/ss);q=np.stack([X,Y,np.ones_like(X)],-1)@M.T
    a=sample(pano(i),*rays(i,yaw,q[...,0]/q[...,2],q[...,1]/q[...,2],fov=fov,up=up));return a.reshape(h,ss,w,ss,3).mean((1,3))
def poly(b): return [tuple(b['p'][i:i+2]) for i in range(0,len(b['p']),2)]
def orient(P): return P[::-1] if sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(P,P[1:]+P[:1]))>0 else P
if __name__=='__main__':
    from PIL import ImageOps
    im=Image.new('RGB',(1800,1500));d=ImageDraw.Draw(im)
    for m,f in enumerate(F):
        n=f[0];b=W['b'][int(str(n)[:3]) if isinstance(n,str) else n];P=orient(poly(b));q=P;pc=POSE[f[2]]
        # langste zijde die naar de camera kijkt, als toets
        best=[]
        for j,(a,c) in enumerate(zip(P,P[1:]+P[:1])):
            L=math.dist(a,c)
            if L<3: continue
            nx,nz=(c[1]-a[1])/L*1.,-(c[0]-a[0])/L;mx,mz=(a[0]+c[0])/2,(a[1]+c[1])/2;D=math.hypot(pc['x']-mx,pc['z']-mz);cs=((pc['x']-mx)*-nx+(pc['z']-mz)*-nz)/D
            y=np.median([float(samp(dsm,mx+s*nx*-1+(c[0]-a[0])*t,mz+s*nz*-1+(c[1]-a[1])*t)) for s in(-1.2,-1.8) for t in(-.3,-.15,0,.15,.3)])-BASE-b['g'];y2=np.median([float(samp(dsm,mx+s*nx*-1+(c[0]-a[0])*t,mz+s*nz*-1+(c[1]-a[1])*t)) for s in(1.2,1.8) for t in(-.3,0,.3)])-BASE-b['g'];best.append((j,round(L,1),round(D),round(cs,2),'dsm',round(float(y),1),round(float(y2),1),tuple(round(v,1) for v in a),tuple(round(v,1) for v in c)))
        print(n,'h',b['h'],[t for t in best if abs(t[3])>.45 and t[2]<32])
        t=Image.fromarray(np.clip(rectify(f,280,200),0,255).astype(np.uint8));im.paste(t,(m%6*300,m//6*240));d.text((m%6*300,m//6*240+205),str(n),fill='white',font_size=20)
    im.crop((0,0,1800,720)).save('pano/rect.png')
