# maakt gevels3.jpg en voegt de gebouwen van Wikimedia Commons toe aan gevels.json
import json,cv2,math,numpy as np
from foto import rect,F
from fix import tile,clone,fill,rects
Wd=(.58,.05,.66,.3)
O={'meulemans':[('f',(.57,.38,.607,.52)),(.36,.13,.83,.42,(.17,.13,.24,.4)),(.39,.14,.5,.46,(.245,.14)),(.49,.14,.6,.46,(.245,.14)),(.62,.14,.73,.46,(.245,.14)),(.72,.13,.83,.42,(.17,.13,.24,.4)),(.565,.52,.613,.9,(.7,.6,.752,.85)),(.565,.9,.613,1,(.64,.9,.75,.97)),(.785,.62,.845,1,(.87,.62,.96,.95)),(0,.945,.33,1,(.33,.89,.47,.94))],
'plein87':[(0,.03,.45,.57,Wd),(.285,.1,.385,.42,(.47,.1)),(.09,.1,.19,.42,(.47,.1)),(.575,.25,.665,.57,Wd),(.76,.3,.855,.57,Wd),(.4,.55,.435,.9,(.442,.65,.455,.8)),(.575,.88,1,1,(.45,.9,.55,.99)),(.1,.55,.255,.9,Wd),(.14,.57,.235,1,(34,38,46)),(.255,.55,.4,1,(.435,.55)),(0,.55,.1,1,(.49,.55)),(.6,.55,.64,.88,Wd),(.64,.55,.785,1,(.435,.55)),(.785,.55,.83,.88,Wd),(.83,.55,.975,1,(.435,.55))],
'straat93':[(.17,.76,.26,.97,(.17,.425)),(.26,.87,.44,.965,(.26,.535)),(.44,.89,.525,1,(.455,.82,.51,.88)),(.525,.87,.62,.965,(.525,.535)),(.62,.70,.765,.965,(.62,.37)),(.8,.62,.85,.965,(.8,.285)),(0,.965,.44,1,(.02,.635,.16,.67)),(.525,.965,1,1,(.02,.635,.16,.67))],
'school36':[(0,.08,.165,.93,(.31,.1,.45,.5)),(.53,.02,.765,.93,(.31,.1,.45,.5)),(.765,.4,.845,.93,(.31,.1,.45,.5)),(.165,.42,.3,.93,(.31,.1,.45,.5)),(.46,.42,.55,.93,(.31,.1,.45,.5)),(.845,.6,.92,1,(.875,.65,.91,.8)),(.465,.1,.6,.4,(.165,.1)),(.165,.56,.3,.86,(.165,.1)),(.465,.56,.6,.86,(.165,.1)),(0,.93,.84,1,(.32,.94,.45,.99))],
'travoo':[(.405,.535,.608,.71,(.42,.73,.58,.84)),(.87,.26,.97,.44,(.715,.2,.765,.36)),(.77,0,1,.19,(.7,.02,.76,.15)),(0,0,.23,.17,(.15,.17,.22,.35)),(.96,.19,1,.44,(.715,.2,.765,.36)),('f',(.885,.44,.925,1))],
'vis':[('f',(.225,.85,.262,1)),('f',(.645,.89,.705,1))],
'grijs':[(.89,.62,.975,.95,(.62,.52,.7,.6)),('spiegel',),(0,0,.12,.3,(.3,.52,.4,.6)),(.88,0,1,.3,(.3,.52,.4,.6)),(.12,0,.3,.15,(.3,.52,.4,.6)),(.7,0,.88,.15,(.3,.52,.4,.6)),(.3,0,.42,.06,(.3,.52,.4,.6)),(.58,0,.7,.06,(.3,.52,.4,.6))],
'glas':[(.03,.7,.17,.88,(.03,.4,.16,.68))],
'toren':[('snij',(0,0,1,.765))],'schip':[('spiegel2',)],
'zijbeuk':[(0,.7,.93,1,(.02,.4,.24,.66)),('snij',(0,0,.93,1))],'dwars':[(.12,.87,.28,.98,(.6,.85,.95,.98)),(0,.97,1,1,(.6,.85,.95,.95))],'dwarszij':[('snij',(.7,.06,.95,.28))]}
im={};hh={}
for n in F:
    a,h=rect(n,30 if n in('school36','plein87','straat93') else 42);a=a[...,::-1].astype(float)
    for o in O[n]:
        if o[0]=='f':a=fill(a,rects([o[1]],a.shape[1],a.shape[0]))
        elif o[0]=='spiegel':w=a.shape[1]//2;a[:,:w]=a[:,::-1][:,:w]
        elif o[0]=='spiegel2':w=a.shape[1]//2;a[:,-w:]=a[:,:w][:,::-1]
        elif o[0]=='snij':x0,y0,x1,y1=o[1];H,W=a.shape[:2];a=a[int(y0*H):int(y1*H),int(x0*W):int(x1*W)]
        else:a=tile(a,o) if len(o[4])==4 else clone(a,o[:4]+(tuple(o[4]) if len(o[4])==2 else (o[4],)))
    if n=='meulemans':a=np.clip((a-a.mean()*.12)*1.25,0,255)
    if n in('toren','schip','zijbeuk','dwars','dwarszij'):a=a*[.84,.82,.77]
    im[n]=np.clip(a,0,255).astype(np.uint8);hh[n]=h
# scherpere en nieuwe panden uit de Inventaris Onroerend Erfgoed
from foto3b import maak
for n,(a,h) in maak().items():im[n]=a;hh[n]=h
im['school36']=im['school36'][:,:int(.955*im['school36'].shape[1])]
# inpakken
S=2048;x=y=r=0;pos={}
for n in sorted(im,key=lambda n:-im[n].shape[0]):
    H,W=im[n].shape[:2]
    if x+W+8>S:x=0;y+=r+8;r=0
    pos[n]=(x+4,y+4);x+=W+8;r=max(r,H)
T=2**math.ceil(math.log2(y+r+8));A=np.zeros((T,S,3),np.uint8);print('atlas',S,T)
for n,(x,y) in pos.items():
    H,W=im[n].shape[:2];b=cv2.copyMakeBorder(im[n],4,4,4,4,cv2.BORDER_REPLICATE);A[y-4:y+H+4,x-4:x+W+4]=b
cv2.imwrite('/home/smout/herent-shooter/gevels3.jpg',A[...,::-1],[1,88])
U=lambda n,q=(0,0,1,1):[round(v,5) for v in((pos[n][0]+q[0]*im[n].shape[1])/S,1-(pos[n][1]+q[3]*im[n].shape[0])/T,(pos[n][0]+q[2]*im[n].shape[1])/S,1-(pos[n][1]+q[1]*im[n].shape[0])/T)]
G='/home/smout/herent-shooter/gevels.json';D=json.load(open(G));B=json.load(open('/home/smout/herent-shooter/world.json'))['b']
D['f']=[f for f in D['f'] if f.get('t')!=2];D['g']=[g for g in D['g'] if g.get('t')!=2]
def eave(i,e):
    b=B[i];r=b['r'];a=math.radians(r[0]);x,z=(e[0]+e[2])/2,(e[1]+e[3])/2;return r[2]-r[3]*abs(-math.sin(a)*x+math.cos(a)*z-r[1])
def put(n,i,e,h=None,top=0,m=None,**kw):
    h=h or eave(i,e);g=B[i]['g'];D['f'].append(dict(i=i,t=2,e=e,g=g,h=round(h,2),uv=U(n,(0,top,1,1))));print(n,'hoogte',round(h,2),'foto',round(hh[n],2))
    if m or kw:D['b'][str(i)]={**kw,**({'m':m} if m else {})}
    return h
put('meulemans',404,[153.1,139.54,148.16,121.24],m=[0,[1,.8,.75]])
put('plein87',436,[221,79.5,215.4,97.2],m=[5,[1.15,1.15,1.12]])
e=[239.5,38.2,234.5,57.9];h=put('straat93',463,e,top=.255,m=[0,[1.05,.8,.72]])
L=math.hypot(e[2]-e[0],e[3]-e[1]);n=[round(-(e[3]-e[1])/L,3),round((e[2]-e[0])/L,3)];g=B[463]['g'];u=U('straat93');p=[]
for fx,fy in((.285,.255),(.7,.255),(.7,.115),(.5,.02),(.285,.115)):p.append([round(e[0]+(e[2]-e[0])*fx,2),round(g+h+(.255-fy)*10.18,2),round(e[1]+(e[3]-e[1])*fx,2),round(u[0]+(u[2]-u[0])*fx,5),round(u[3]-(u[3]-u[1])*fy,5)])
D['g'].append(dict(i=463,t=2,n=n,p=p,k=[0,1,2,0,2,3,0,3,4]))
put('school36',1378,[337.38,63.76,340.13,53.92],m=[0,[.9,.7,.62]])
put('plein64',869,[134.56,85.01,135.27,69.0],h=8.18)
D['b']['869']={'p':[135.27,69.0,127.4,68.92,126.98,84.83,134.56,85.01],'h':10,'r':[92.5,-134.28,11.9,.9],'m':[0,[1.12,.92,.84]]}
put('plein74',509,[172.73,56.66,194.5,62.18],h=7.3,m=[0,[1.25,1.02,.88]],r=[14.22,7.34,12.3,.97])
h=7.0
print('straat99 dakrand',h)
for i,e,q in((515,[252.88,-4.78,249.31,2.41],(0,0,.589,1)),(1002,[249.31,2.41,247.07,7.56],(.589,0,1,1))):D['f'].append(dict(i=i,t=2,e=e,g=B[515]['g'],h=round(h,2),uv=U('straat99',q)));D['b'][str(i)]={'m':[5,[1.05,1.07,1.12]]}
D['b']['1002']['h']=6.95;D['b']['515']['r']=[108.28,-242.74,11.2,.9]
put('travoo',16,[158.8,444.2,165.7,440.4],h=6.8,top=.02,m=[5,[1.05,1.05,1.05]])
put('grijs',29,[337.8,160.2,337.1,172.8],h=7.95,m=[1,[.95,.93,.88]],h_=0);D['b']['29']={'h':7.95,'m':[1,[.95,.93,.88]]}
put('glas',29,[337.1,172.8,341.6,173.0],h=5.6);put('vis',29,[341.6,173.0,341.3,180.8],h=7.9)
D['b']['29']={'h':7.95,'m':[1,[.95,.93,.88]]}
# rijhuizen zonder eigen foto krijgen een echte gevel van elders in Herent
from straat import kies
D['b']={k:v for k,v in D['b'].items() if not v.get('v')};last=[];T4={'rijA':[1.25,1.05,.95],'rijB':[1.22,1.05,.95],'rijC':[1.2,1.05,.95],'rijD':[1.22,1.08,.98]};nr=0
for d,i,a,c,h,g,L in sorted(kies(),key=lambda q:(round(q[2][0]/40),q[2][1])):
    n=[x for x in T4 if x not in last][(i*7)%max(1,len(T4)-len(last))];last=(last+[n])[-2:];u=U(n)
    if i%2:u=[u[2],u[1],u[0],u[3]]
    f=1+((i*37)%23-11)*.012;D['f'].append(dict(i=i,t=2,v=1,e=[*a,*c],g=g,h=h,uv=u));D['b'][str(i)]={'v':1,'m':[0,[round(q*f,2) for q in T4[n]]]};nr+=1
print('rijhuizen',nr)
D['k']={n:U(n) for n in('portaal','monument','vlag','toren','schip','zijbeuk','dwars','dwarszij')}
D['add']=[a for a in D['add'] if a.get('q')!=3]+[{'q':3,'k':0,'g':7.13,'h':5.6,'p':[127.18,75.22,122.5,75.19,121.2,78.8,116.0,80.62,115.67,83.67,126.98,84.83],'m':[0,[1.12,.92,.84]]}]
json.dump(D,open(G,'w'),separators=(',',':'));cv2.imwrite('foto/atlas.jpg',A[...,::-1])
