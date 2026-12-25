from sheet2 import *
def kijk(i,yaw,W=1160,H=760,f=520,hy=520,rol=0,pit=0):
    s=json.load(open('pano/level.json'))[str(i)];v=np.array(s['v']);f0=np.array([1.,0,0]);f0-=f0@v*v;f0/=np.linalg.norm(f0);r0=np.array([0,1.,0]);r0-=r0@v*v;r0-=r0@f0*f0;r0/=np.linalg.norm(r0);a=math.radians(yaw);F=f0*math.cos(a)+r0*math.sin(a);O=-f0*math.sin(a)+r0*math.cos(a)
    im=cv2.imread(f"pano/{L[i]['id']}.jpg");mx,my=mapxy(np.stack([F,O,v]),W,H,f,im.shape[1],im.shape[0],W/2,hy);return cv2.remap(im,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
def rast(t):
    for g in range(0,t.shape[1],100):cv2.line(t,(g,0),(g,t.shape[0]),(0,255,255) if g%500==0 else (110,110,110),1);cv2.putText(t,str(g),(g+2,12),0,.45,(0,255,255),1)
    for g in range(100,t.shape[0],100):cv2.line(t,(0,g),(t.shape[1],g),(0,255,255) if g==500 else (110,110,110),1);cv2.putText(t,str(g),(2,g-3),0,.45,(0,255,255),1)
    return t
if __name__=='__main__':
    a=rast(kijk(119,-15));S=json.load(open('pano/level.json'));b=rast(strip(94,S['94'],1,1700,900,330,560))
    b=cv2.copyMakeBorder(b,0,0,0,0,0);w=1700;a=cv2.copyMakeBorder(a,0,0,0,w-1160,cv2.BORDER_CONSTANT)
    c=np.concatenate([cell(88,1),np.zeros((760,540,3),np.uint8)],1);cv2.imwrite('../shots/s5.jpg',np.concatenate([a,b,c]))
