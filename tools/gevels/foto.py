# zet de Wikimedia-foto's recht: hoekpunten (lb, rb, ro, lo) in pixels, breedte in meter; hoogte volgt uit de camerahoek
import cv2,json,numpy as np,sys
F={ # naam: foto, hoeken, breedte (m), extra boven (m)
'meulemans':('meulemans',[(292,643),(1665,333),(1657,1345),(250,1230)],18.96,0),
'plein87':('plein87',[(0,143),(805,152),(810,522),(0,498)],18.6,0),
'straat93':('straat93',[(93,303),(655,262),(680,502),(80,512)],20.3,2.6),
'school36':('school36',[(57,232),(402,235),(404,452),(50,452)],11.7,0),
'travoo':('travoo',[(500,590),(1255,590),(1255,1188),(500,1205)],7.9,0),
'vis':('wildeman',[(1150,722),(1870,530),(1897,1405),(1188,1350)],7.8,0),
'grijs':('wildeman',[(200,850),(805,550),(772,1398),(160,1313)],12.6,2.2),
'glas':('wildeman',[(805,555),(1150,715),(1184,1350),(772,1398)],4.5,0),
'toren':('kerk',[(262,287),(652,385),(628,1000),(170,985)],7.2,0),
'schip':('kerk',[(655,705),(868,735),(868,868),(652,838)],4.3,0),
'zijbeuk':('kerk',[(1395,1050),(1540,1062),(1545,1285),(1395,1285)],3.6,0),
'dwars':('kerk',[(1680,780),(1916,822),(1918,1290),(1705,1290)],9.2,6.6),
'dwarszij':('kerk',[(1415,832),(1675,780),(1700,1290),(1425,1290)],7,0)}
def rect(n,ppm=42):
    f,q,w,up=F[n];m=cv2.imread(f'foto/{f}.jpg');H_,W_=m.shape[:2];fo=.77*max(W_,H_);K=np.array([[fo,0,W_/2],[0,fo,H_/2],[0,0,1]])
    H=cv2.getPerspectiveTransform(np.float32([(0,0),(1,0),(1,1),(0,1)]),np.float32(q));A=np.linalg.inv(K)@H;a=np.linalg.norm(A[:,1])/np.linalg.norm(A[:,0]);h=w*a
    S=np.array([[1/(w*ppm),0,0],[0,1/(h*ppm),-up/h],[0,0,1]]);W,HH=round(w*ppm),round((h+up)*ppm)
    return cv2.warpPerspective(m,H@S,(W,HH),flags=cv2.INTER_AREA|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE),h
if __name__=='__main__':
    c=[]
    for n in F:
        a,h=rect(n);print(n,'hoogte',round(h,2),a.shape);s=min(560/a.shape[1],400/a.shape[0]);b=cv2.resize(a,None,fx=s,fy=s);H,W=b.shape[:2]
        for i in range(1,10):
            t=2 if i==5 else 1;cv2.line(b,(W*i//10,0),(W*i//10,H),(0,255,255),t);cv2.line(b,(0,H*i//10),(W,H*i//10),(0,255,255),t)
        cv2.putText(b,n,(4,22),0,.8,(0,0,255),2);k=np.zeros((405,565,3),np.uint8);k[:H,:W]=b;c.append(k)
    while len(c)%3:c.append(np.zeros((405,565,3),np.uint8))
    cv2.imwrite('foto/recht.jpg',np.concatenate([np.concatenate(c[i:i+3],1) for i in range(0,len(c),3)]))
