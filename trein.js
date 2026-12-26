// Treinen: stoptreinen die in het station van Herent halt houden en IC's die voorbijrazen, op de vier echte sporen (OpenStreetMap).
// Sporen A tot D van noord naar zuid; links rijden, dus A en C naar het oosten (Leuven), B en D naar het westen (Mechelen).
const SPOOR=(()=>{ // gedeeld met world.js: perrons en spoorbrug
  const KETEN=[[12,1,0,2],[16,19,15,13],[11,17,4,3],[5,18,7,6]];let L=null;
  const lijnen=W=>L||(L=KETEN.map(k=>{const p=[];for(const i of k){const r=W.rail[i];let q=[];for(let j=0;j<r.length;j+=2)q.push([r[j],r[j+1]]);if(q[0][0]>q[q.length-1][0])q.reverse();for(const a of q)if(!p.length||a[0]>p[p.length-1][0]+.5)p.push(a)}return p}));
  const zOp=(l,x)=>{let i=0;while(i<l.length-2&&l[i+1][0]<x)i++;const a=l[i],b=l[i+1];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])};
  const PX0=88,PX1=246,RAND=1.78,HOOG=.6,BX=460;
  return{lijnen,zOp,PX0,PX1,RAND,HOOG,BX,
    // perrons tussen spoor A en B en tussen C en D
    perron(W,x,z){if(x<PX0||x>PX1||z<455||z>510)return false;const l=lijnen(W);for(const i of[0,2])if(z>zOp(l[i],x)+RAND&&z<zOp(l[i+1],x)-RAND)return true;return false}}})();

function initTrein(E){
  const{W,world,scene,P,fx,burst,nz,bp,bots,cam}=E,R=Math.random,H=world.H,L=SPOOR.lijnen(W),TAU=6.2832,kl=(v,a,b)=>Math.max(a,Math.min(b,v)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
  // ---- perrons en spoorbrug
  {const G=new Geo,BT=[.5,.49,.46],DK=[.33,.33,.33],WIT=[.85,.85,.82],GEEL=[.8,.62,.1],ST=[.2,.22,.24],q0=[.375,.25],Q=(a,b,c,d,k)=>G.quad(a,b,c,d,q0,q0,q0,q0,k);
    for(const i of[0,2]){const z0=x=>SPOOR.zOp(L[i],x)+SPOOR.RAND,z1=x=>SPOOR.zOp(L[i+1],x)-SPOOR.RAND,y=(x,z)=>H(x,z,-99);
      for(let x=SPOOR.PX0;x<SPOOR.PX1;x+=4){const X=Math.min(SPOOR.PX1,x+4),n=[[0,.12,WIT],[.12,.75,DK],[.75,1.05,GEEL]],a=z0(x),b=z0(X),c=z1(x),d=z1(X),v=(X_,Z,e=0)=>[X_,y(X_,Z)-e,Z];
        const strook=(p,q,k)=>{const t=(f,X_,l,r)=>v(X_,l+(r-l)*f);Q([x,y(x,p[0])+.004,p[0]],[x,y(x,p[1])+.004,p[1]],[X,y(X,q[1])+.004,q[1]],[X,y(X,q[0])+.004,q[0]],k)};
        for(const[f,g,k]of n){strook([a+f,a+g],[b+f,b+g],k);strook([c-g,c-f],[d-g,d-f],k)}const m0=(a+c)/2,m1=(b+d)/2;strook([a+1.05,m0],[b+1.05,m1],BT);strook([m0,c-1.05],[m1,d-1.05],BT);
        Q(v(x,a),v(X,b),v(X,b,1.1),v(x,a,1.1),BT);Q(v(X,d),v(x,c),v(x,c,1.1),v(X,d,1.1),BT)}
      for(const x of[SPOOR.PX0,SPOOR.PX1]){const a=z0(x),c=z1(x),y0=y(x,(a+c)/2);const p=[[x,y0,a],[x,y0,c],[x,y0-1.1,c],[x,y0-1.1,a]];Q(...(x===SPOOR.PX0?p:p.reverse()),BT)}
      // schuilhuisjes, banken, lampen en naamborden
      for(const x of[118,168,216]){const z=(z0(x)+z1(x))/2,g=y(x,z),a=-.123;const b=(dx,dz,yy,w,h,d,c)=>G.box(x+dx,g+yy,z-dx*.123+dz,w,h,d,a,c);for(const s of[-4,0,4])for(const t of[-.9,.9])b(s,t,0,.12,2.6,.12,ST);b(0,0,2.6,9.2,.16,2.8,[.3,.33,.36]);b(0,0,.42,5,.07,.5,[.36,.23,.12]);for(const s of[-2,0,2])b(s,0,0,.08,.42,.4,ST);const c=[[-4,-.2],[4,-.2],[4,.2],[-4,.2]].map(([u,w])=>[x+u,z-u*.123+w]);c.forEach((p,k)=>world.seg(...p,...c[(k+1)%4],g-.2,g+.5,0))}
      for(const x of[98,142,192,236]){const z=(z0(x)+z1(x))/2,g=y(x,z);G.box(x,g,z,.14,5,.14,0,ST);G.box(x,g+4.95,z,.2,.1,2.6,-.123,[.6,.6,.58]);world.pole(x,z,.12)}
      const t=new THREE.CanvasTexture((()=>{const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');g.fillStyle='#14306e';g.fillRect(0,0,512,128);g.strokeStyle='#fff';g.lineWidth=5;g.strokeRect(8,8,496,112);g.fillStyle='#fff';g.font='800 84px Overpass,Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('Herent',256,68);return c})());t.colorSpace=THREE.SRGBColorSpace;
      for(const x of[104,154,204,230]){const z=(z0(x)+z1(x))/2,g=y(x,z);for(const s of[-1,1])G.box(x+s*1.1,g,z-s*.135,.07,2.6,.07,0,ST);for(const s of[0,Math.PI]){const m=new THREE.Mesh(new THREE.PlaneGeometry(2.4,.6),new THREE.MeshLambertMaterial({map:t}));m.position.set(x,g+2.2,z+(s?-.05:.05));m.rotation.y=s+.123;m.updateMatrix();m.matrixAutoUpdate=false;scene.add(m)}}}
    // spoorbrug over de ringweg in het oosten
    for(const[i,j]of[[0,0],[1,2],[3,3]]){const n=16;for(let k=0;k<n;k++){const x=SPOOR.BX+(526-SPOOR.BX)*(k+.5)/n,w=(526-SPOOR.BX)/n,z=(SPOOR.zOp(L[i],x)+SPOOR.zOp(L[j],x))/2,b=(i===j?0:Math.abs(SPOOR.zOp(L[j],x)-SPOOR.zOp(L[i],x)))+4.6,y=world.spoorY(x,z);if(H(x,z,-99)>y-.25)continue;G.box(x,y-.3,z,w+.06,.3,b,-.123,BT);for(const s of[-1,1])G.box(x-s*b/2*-.123,y-1.15,z+s*(b/2-.12),w+.06,1.7,.24,-.123,[.12,.2,.17])}}
    const m=new THREE.Mesh(G.geometry(),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;scene.add(m)}
  // ---- baan: punten om de 4 m, met hoogte; aan beide kanten loopt het spoor 260 m door buiten de kaart
  const baan=L.map(l=>{const p=[],a=l[0],b=l[l.length-1],e=(u,v,d)=>{const k=d/Math.hypot(u[0]-v[0],u[1]-v[1]);return[u[0]+(u[0]-v[0])*k,u[1]+(u[1]-v[1])*k]},q=[e(a,l[1],260),...l,e(b,l[l.length-2],260)];let r=0;for(let i=0;i+1<q.length;i++){const D=Math.hypot(q[i+1][0]-q[i][0],q[i+1][1]-q[i][1]);for(;r<D;r+=4)p.push([q[i][0]+(q[i+1][0]-q[i][0])*r/D,0,q[i][1]+(q[i+1][1]-q[i][1])*r/D]);r-=D}
    const h=p.map(o=>{const x=kl(o[0],-948,525);return world.spoorY(x,SPOOR.zOp(l,x))});p.forEach((o,i)=>{let s=0,n=0;for(let k=-3;k<4;k++)if(h[i+k]!==undefined){s+=h[i+k];n++}o[1]=s/n+.13});return{p,len:(p.length-1)*4}});
  const op=(b,s)=>{const k=kl(s/4,0,b.p.length-1.001),i=k|0,u=k-i,a=b.p[i],c=b.p[i+1];return[a[0]+(c[0]-a[0])*u,a[1]+(c[1]-a[1])*u,a[2]+(c[2]-a[2])*u]};
  const sBij=(b,x)=>{let i=0;while(i<b.p.length-2&&b.p[i+1][0]<x)i++;return(i+(x-b.p[i][0])/(b.p[i+1][0]-b.p[i][0]))*4};
  // ---- verf: twee treinsoorten, elk op één plaat van 2048 × 1024
  const LEN=24.4,HL=LEN/2,HB=1.42,Y0=.95,Y1=3.3,DEUR=[-6.4,6.4];
  function verf(ic){const mk=()=>{const c=document.createElement('canvas');c.width=2048;c.height=1024;return c},c=mk(),e=mk(),g=c.getContext('2d'),l=e.getContext('2d');l.fillStyle='#000';l.fillRect(0,0,2048,1024);const X=x=>(x+HL)/LEN*2048,rh=(q,k,x,y,w,h,r=0)=>{q.fillStyle=k;q.beginPath();q.roundRect?q.roundRect(x,y,w,h,r):q.rect(x,y,w,h);q.fill()};
    for(const kop of[1,0]){const o=kop?0:256,yy=y=>o+256-(y-Y0)/(Y1-Y0)*256;rh(g,ic?'#e9e8e4':'#c9cdd0',0,o,2048,256);rh(g,ic?'#b3202a':'#1c4f9c',0,yy(1.35),2048,ic?26:44);if(ic)rh(g,'#5b6066',0,yy(1.1),2048,24);
      rh(g,'#15181c',ic?X(-HL+.5):X(-HL+.35),yy(2.95),ic?X(kop?HL-3.4:HL-.5)-X(-HL+.5):X(kop?HL-3:HL-.35)-X(-HL+.35),yy(1.75)-yy(2.95),10);
      for(let x=-HL+.9;x<HL-(kop?4:1.4);x+=1.72){if(DEUR.some(d=>Math.abs(d-x-.72)<1.55))continue;const w=X(1.44)-X(0),y=yy(2.85),h=yy(1.85)-y,s=g.createLinearGradient(0,y,0,y+h);s.addColorStop(0,'#3d4c5a');s.addColorStop(.55,'#222b33');s.addColorStop(1,'#2d3236');rh(g,s,X(x),y,w,h,8);rh(l,R()<.88?'#ffdca0':'#6a5a40',X(x),y,w,h,8);g.fillStyle='#0d1013';for(let k=0;k<2;k++)if(R()<.5){const u=X(x)+18+k*58;g.beginPath();g.arc(u+12,y+h-34,10,0,7);g.fill();g.fillRect(u,y+h-24,26,24);l.fillStyle='#000';l.beginPath();l.arc(u+12,y+h-34,10,0,7);l.fill();l.fillRect(u,y+h-24,26,24)}}
      for(const d of DEUR){const x=X(d-.68),w=X(.68)-X(-.68),y=yy(3.08),h=yy(1.0)-y;rh(g,'#f3e3bd',x,y,w,h);rh(g,'#8a7f6c',x,y+h*.86,w,h*.14);rh(g,'#c9b98f',x+w*.46,y,w*.05,h*.86);rh(l,'#e8c98e',x,y,w,h*.86);g.strokeStyle='#24282c';g.lineWidth=5;g.strokeRect(x,y,w,h)}
      if(kop){rh(g,'#1b2025',X(HL-2.55),yy(2.9),X(.8)-X(0),yy(1.9)-yy(2.9),10);g.fillStyle='#0006';g.fillRect(X(HL-3.1),o,3,256)}
      g.fillStyle='#0002';for(let i=0;i<300;i++)g.fillRect(R()*2048,o+150+R()*106,2+R()*30,1+R()*2);const s=g.createLinearGradient(0,o+170,0,o+256);s.addColorStop(0,'#3a2a1a00');s.addColorStop(1,'#3a2a1a66');g.fillStyle=s;g.fillRect(0,o+170,2048,86)}
    // neus: 512 × 512
    rh(g,ic?'#e9e8e4':'#e2b714',0,512,512,512);rh(g,'#101418',40,548,432,190,30);rh(g,ic?'#b3202a':'#1c4f9c',0,860,512,70);rh(g,'#23272b',0,950,512,74);for(const x of[60,372]){rh(g,'#1a1d20',x,770,80,56,14);rh(g,'#fff8e0',x+8,778,34,40,8);rh(l,'#fff6d8',x+8,778,34,40,8);rh(g,'#c01818',x+48,782,24,32,6);rh(l,'#801008',x+48,782,24,32,6)}rh(g,'#141414',150,556,212,40,6);g.fillStyle=l.fillStyle='#ffb52e';for(const q of[g,l]){q.font='700 32px Overpass,Arial';q.textAlign='center';q.textBaseline='middle';q.fillText(ic?'IC LEUVEN':'LEUVEN',256,578)}
    // stalen: dak, voorruit, onderstel, wiel, wit
    [ic?'#6d7276':'#7f858a','#11171c','#24262a','#4b4542','#d8d8d4'].forEach((k,i)=>rh(g,k,600+i*200,560,180,180));
    const T=(q,s)=>{const t=new THREE.CanvasTexture(q);if(s)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};return new THREE.MeshStandardMaterial({map:T(c,1),emissiveMap:T(e,1),emissive:0xffffff,emissiveIntensity:.25,roughness:.42,metalness:.25,side:THREE.DoubleSide})}
  const staal=i=>[(690+i*200)/2048,1-650/1024];
  function bak(kop){const p=[],n=[],u=[],q=(a,b,c,d,ua,ub,uc,ud)=>{const x=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],y=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];let N=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]];const l=Math.hypot(...N)||1;N=N.map(v=>v/l);for(const[v,w]of[[a,ua],[b,ub],[c,uc],[a,ua],[c,uc],[d,ud]]){p.push(...v);n.push(...N);u.push(...w)}};
    // doorsnede van links onder over het dak naar rechts onder: [z, y]
    const D=[[-1.36,.55],[-HB,Y0],[-HB,2.3],[-1.36,Y1],[-1.1,3.68],[-.6,3.88],[0,3.93],[.6,3.88],[1.1,3.68],[1.36,Y1],[HB,2.3],[HB,Y0],[1.36,.55]];
    const S=kop?[[-HL,1,1],[HL-3,1,1],[HL-1.1,.95,.8],[HL-.12,.84,.55],[HL,.8,.5]]:[[-HL,1,1],[HL,1,1]];const pt=([x,b,h],[z,y])=>[x,y>2.3?2.3+(y-2.3)*h:y,z*b];
    const o=kop?0:256,uvZ=(x,y)=>[(x+HL)/LEN,1-(o+256-kl((y-Y0)/(Y1-Y0),0,1)*256)/1024];
    for(let i=0;i+1<S.length;i++)for(let k=0;k+1<D.length;k++){const a=pt(S[i],D[k]),b=pt(S[i+1],D[k]),c=pt(S[i+1],D[k+1]),d=pt(S[i],D[k+1]),zij=k>0&&k<3||k>8&&k<11,ruit=kop&&i>0&&k>3&&k<8;if(zij){const f=(e,j)=>uvZ(e[0],D[j][1]);q(a,d,c,b,f(a,k),f(d,k+1),f(c,k+1),f(b,k))}else{const s=staal(ruit&&i<3?1:k===0||k===11?2:0);q(a,d,c,b,s,s,s,s)}}
    // achterkant en neus
    const kap=(s,neus)=>{const m=[s[0],2,0],w=v=>neus?[(v[2]/(1.42*s[1])*.5+.5)*.25,.5-(1-kl((v[1]-.55)/(3.1-.55),0,1))*.5]:staal(2);for(let k=0;k<D.length;k++){const a=pt(s,D[k]),b=pt(s,D[(k+1)%D.length]);neus?q(m,b,a,a,w(m),w(b),w(a),w(a)):q(m,a,b,b,w(m),w(a),w(b),w(b))}};kap(S[0],false);kap(S[S.length-1],kop);
    const doos=(x,y,z,w,h,d,s)=>{const c=staal(s),V=(i,j,k)=>[x+i*w/2,y+j*h,z+k*d/2],f=(a,b,e,g)=>q(a,b,e,g,c,c,c,c);f(V(-1,0,1),V(1,0,1),V(1,1,1),V(-1,1,1));f(V(1,0,-1),V(-1,0,-1),V(-1,1,-1),V(1,1,-1));f(V(1,0,1),V(1,0,-1),V(1,1,-1),V(1,1,1));f(V(-1,0,-1),V(-1,0,1),V(-1,1,1),V(-1,1,-1));f(V(-1,1,1),V(1,1,1),V(1,1,-1),V(-1,1,-1));f(V(-1,0,-1),V(1,0,-1),V(1,0,1),V(-1,0,1))};
    for(const s of[-8,8]){doos(s,.3,0,3.4,.34,2.1,2);for(const w of[-1.2,1.2])for(const z of[-.76,.76])for(let k=0;k<8;k++){const a=k/8*TAU,b=(k+1)/8*TAU,c=staal(3),m=[s+w,.44,z*1.08],A=[s+w+Math.cos(a)*.44,.44+Math.sin(a)*.44,z*1.08],B=[s+w+Math.cos(b)*.44,.44+Math.sin(b)*.44,z*1.08];q(m,A,B,B,c,c,c,c);q(A,B,[B[0],B[1],z*.9],[A[0],A[1],z*.9],c,c,c,c)}}
    for(const[x,w]of[[-3.4,2.6],[0,3],[3.2,2.2]])doos(x,.42,0,w,.5,2.3,2);for(const x of[-5,1.5])doos(x,3.86,0,3,.24,1.5,0);doos(-HL-.2,.9,0,.5,2.6,1.7,2);if(!kop)doos(HL+.2,.9,0,.5,2.6,1.7,2);
    if(!kop){for(const s of[-1,1]){doos(7,3.92,s*.6,1.6,.06,.06,2);}doos(7.4,4.0,0,.08,.7,.08,2);doos(7,4.7,0,.3,.05,1.7,2)}
    const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.computeBoundingSphere();return g}
  const kopG=bak(true),midG=bak(false),mats=[verf(false),verf(true)];
  const blad=(()=>{const c=document.createElement('canvas');c.width=64;c.height=192;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,64,192);g.fillStyle='#1b2228';g.fillRect(10,16,44,86);g.fillStyle='#0003';g.fillRect(0,0,3,192);g.fillRect(61,0,3,192);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t})(),bladG=new THREE.BoxGeometry(.68,2.06,.05);
  const licht=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.25,'#ffffff88');r.addColorStop(1,'#ffffff00');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
  // ---- de treinen: fase 0 weg, 1 rijdt, 2 staat in het station, 3 ontspoord
  const M=new THREE.Matrix4,M2=new THREE.Matrix4,EU=new THREE.Euler,V3=(x,y,z)=>new THREE.Vector3(x,y,z);
  const T=[[0,3],[0,3],[1,5]].map(([ic,n],nr)=>{const t={nr,ic,n,fase:0,lijn:0,dir:1,s:0,v:0,deur:0,klok:0,gestopt:false,cars:[]};for(let i=0;i<n;i++){const kop=i===0||i===n-1,m=new THREE.Mesh(kop?kopG:midG,mats[ic]);m.castShadow=m.receiveShadow=true;m.visible=false;m.rotation.order='YZX';scene.add(m);t.cars.push({m,flip:i===n-1&&n>1,x:0,y:0,z:0,r:0,p:0,q:0,vx:0,vy:0,vz:0,vr:0,vq:0,vuur:0})}
    t.deuren=new THREE.InstancedMesh(bladG,new THREE.MeshLambertMaterial({map:blad,color:ic?0xd9d7d0:0xe2b714}),n*8);t.deuren.frustumCulled=false;t.deuren.visible=false;scene.add(t.deuren);
    t.lamp=[-1,1].map(()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:licht,color:0xfff3d0,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));s.visible=false;scene.add(s);return s});return t});
  const STOP=x=>x,NAAR=['Leuven','Mechelen','Leuven','Mechelen'],RICHT=[1,-1,1,-1];
  const lengte=t=>t.n*(LEN+.6),VMAX=t=>t.ic?33:25,halt=t=>{const b=baan[t.lijn];return sBij(b,167)+t.dir*lengte(t)/2};
  // s = plaats van de neus langs de baan; dir = 1 naar het oosten
  function zet(t){const b=baan[t.lijn];t.cars.forEach((c,i)=>{const m=t.s-t.dir*(HL+i*(LEN+.6)),a=op(b,m+8),d=op(b,m-8),f=t.dir*(c.flip?-1:1);c.x=(a[0]+d[0])/2;c.y=(a[1]+d[1])/2;c.z=(a[2]+d[2])/2;c.r=Math.atan2(-(a[2]-d[2])*f,(a[0]-d[0])*f);c.p=Math.atan2((a[1]-d[1])*f,16);c.q=0;pas(c)})}
  const pas=c=>{c.m.position.set(c.x,c.y,c.z);c.m.rotation.set(c.q,c.r,c.p,'YZX')};
  function deuren(t){const zicht=t.fase>0&&t.cars.some(c=>Math.hypot(c.x-cam.position.x,c.z-cam.position.z)<170);t.deuren.visible=zicht;if(!zicht)return;let k=0;const pz=t.lijn%2?-1:1;/* perron: A en C zuid, B en D noord */
    for(const c of t.cars){c.m.updateMatrix();const zijde=Math.cos(c.r)>0?pz:-pz;for(const s of[-1,1])for(const d of DEUR)for(const l of[-1,1]){const o=s===zijde?t.deur:0;M2.makeTranslation(d+l*(.34+.66*o),2.03,s*(HB+.03+.03*o));M.multiplyMatrices(c.m.matrix,M2);t.deuren.setMatrixAt(k++,M)}}t.deuren.instanceMatrix.needsUpdate=true}
  function toon(t,aan){for(const c of t.cars){c.m.visible=aan;c.vuur=0;c.klap=false}t.deuren.visible=false;for(const s of t.lamp)s.visible=false}
  function start(t,lijn,s){t.lijn=lijn;t.dir=RICHT[lijn];const b=baan[lijn];t.s=s===undefined?(t.dir>0?lengte(t):b.len-lengte(t)):s;t.v=VMAX(t);t.fase=1;t.deur=0;t.gestopt=!!t.ic;t.gemeld=false;t.fluit=false;t.kr=0;toon(t,true);zet(t)}
  const far=c=>Math.hypot(c.x-P.x,c.z-P.z),dichtst=t=>t.cars.reduce((m,c)=>Math.min(m,far(c)),1e9),opSpoor=t=>t.fase===1||t.fase===2;
  let wacht=0,beurt=0,sync=0;
  function rijden(t,dt,baas){const wrak=T.find(o=>o.fase===3);let doel=VMAX(t);
    if(t.fase===2){t.v=0;t.klok+=dt;const dicht=t.klok>13;t.deur=kl(t.deur+(dicht?-1:t.klok>1?1:0)*dt/1.1,0,1);if(t.klok>12&&!t.piep){t.piep=true;const d=dichtst(t);if(d<70)for(let i=0;i<5;i++)E.tone(1250,.05*(1-d/80),.13,1250,i*.22)}if(t.klok>14.6){t.fase=1;t.gestopt=true;t.piep=false}return}
    if(!t.gestopt){const h=(halt(t)-t.s)*t.dir;doel=Math.min(doel,Math.sqrt(Math.max(0,2*1.05*(h-.05))));if(h<.35){t.s=halt(t);t.v=0;t.fase=2;t.klok=0;zet(t);nz(Math.min(.25,6/(dichtst(t)+8)),.9,5200,1800,'bandpass');return}}
    // een wrak op de sporen: noodstop ervoor
    if(wrak){for(const c of wrak.cars){const g=((c.x-op(baan[t.lijn],t.s)[0])*t.dir);if(g>0&&g<420)doel=Math.min(doel,Math.sqrt(Math.max(0,2*2.2*(g-45))))}}
    t.v+=kl(doel-t.v,-2.6*dt,.95*dt);if(t.v<.02&&doel<.02)t.v=0;t.s+=t.v*t.dir*dt;zet(t);const d=dichtst(t);
    if(!t.fluit&&d<230){t.fluit=true;if(E.geluid)for(const[f,w]of[[660,0],[528,.32]])for(const g of[1,1.5])E.tone(f*g,.09*(1-d/300),.42,f*g,w)}
    if(!t.gemeld&&!t.ic&&(halt(t)-t.s)*t.dir<190&&Math.hypot(P.x-167,P.z-480)<75){t.gemeld=true;E.msg(`Trein naar ${NAAR[t.lijn]} komt aan op spoor ${t.lijn+1}`,2.6)}
    // de wielen op de lassen
    if(d<140&&t.v>2){t.kr-=t.v*dt;if(t.kr<0){t.kr=12.5;const k=Math.min(.16,3/(d+10));nz(k,.07,900,240);setTimeout(()=>nz(k*.8,.07,800,220),2400/Math.max(6,t.v))}if(d<14&&t.v>12)fx.bump(.03)}
    if(!t.gestopt&&doel<t.v+.1&&t.v>1&&d<90&&R()<dt*9)nz(Math.min(.07,1.2/(d+6)),.25,6800,4200,'bandpass');
    const b=baan[t.lijn];if(baas&&(t.dir>0?t.s>b.len-6:t.s<6)){t.fase=0;toon(t,false)}}
  function botsen(t,dt){const v=t.v*t.dir,b=baan[t.lijn];if(t.v>1)for(const c of world.cars){if(c.dead||c.hp<=0||Math.abs(c.p.z-t.cars[0].z)>220)continue;for(const w of t.cars)if(in_(w,c.p.x,c.p.z,1.2)&&Math.abs(c.p.y-w.y)<3){fx.hurt(c,999,null);break}}
    if(t.v>1&&E.baas)for(const o of[...bots])for(const w of t.cars)if(!(o.y>w.y+4)&&in_(w,o.x,o.z,.5)){const f=Math.cos(w.r)*(w.flip?-1:1);E.harm(o,500,false,t.dir,.01,10);break}}
  const in_=(c,x,z,m)=>{const dx=x-c.x,dz=z-c.z,C=Math.cos(c.r),S=Math.sin(c.r);return Math.abs(dx*C-dz*S)<HL+m&&Math.abs(dx*S+dz*C)<HB+m};
  // de speler: weggeduwd door een stilstaande trein, aangereden door een rijdende
  function duw(){const A=E.auto,mb=A&&!A.lucht?A.B-.4:0;for(const t of T){if(!t.fase)continue;for(const c of t.cars){if(P.y>c.y+3.9||P.y<c.y-2.2)continue;const dx=P.x-c.x,dz=P.z-c.z,C=Math.cos(c.r),S=Math.sin(c.r),l=dx*C-dz*S,w=dx*S+dz*C,b=HB+.4+mb+(Math.abs(c.q)>.7?.6:0);if(Math.abs(l)>HL+.4||Math.abs(w)>b)continue;const v=t.fase===3?Math.hypot(c.vx,c.vz):t.v,ex=HL+.4-Math.abs(l),ey=b-Math.abs(w);let nl=l,nw=w;if(ex<ey)nl=Math.sign(l)*(HL+.4);else nw=(Math.sign(w)||1)*b;P.x=c.x+nl*C+nw*S;P.z=c.z-nl*S+nw*C;if(A&&!A.lucht){A.p.x=P.x;A.p.z=P.z;A.v*=.6}if(v>3&&!(t.raakT>E.time)){t.raakT=E.time+.8;P.vx+=(nw-w)*S*9;P.vz+=(nw-w)*C*9;E.ouch(Math.min(400,v*9),c.x,c.z)}}}}
  // straal tegen de wagons (kogels, raketten): afstand of null
  function straal(x,y,z,dx,dy,dz,max){let best=null;for(const t of T){if(!t.fase)continue;for(const c of t.cars){const X=x-c.x,Z=z-c.z;if(X*X+Z*Z>(max+16)*(max+16))continue;const C=Math.cos(c.r),S=Math.sin(c.r),o=[X*C-Z*S,y-c.y,X*S+Z*C],d=[dx*C-dz*S,dy,dx*S+dz*C],lig=Math.abs(c.q)>.7,A=[-HL,lig?-.2:.4,lig?-2:-HB],B=[HL,lig?2.9:3.9,lig?2:HB];let a=0,b=best===null?max:best;for(let i=0;i<3&&a<=b;i++){if(Math.abs(d[i])<1e-7){if(o[i]<A[i]||o[i]>B[i])a=1e9;continue}let p=(A[i]-o[i])/d[i],q=(B[i]-o[i])/d[i];if(p>q)[p,q]=[q,p];a=Math.max(a,p);b=Math.min(b,q)}if(a<=b&&a<max)best=a}}return best}
  // ---- ontsporen
  function knal(x,y,z,k){if(!E.baas)return;for(const t of T)if(opSpoor(t))for(let i=0;i<t.n;i++){const c=t.cars[i];if(Math.abs(y-c.y-1.5)<6.5*k&&in_(c,x,z,3.4*k)){ontspoor(t,i,x,z,k);E.deel(['tr',t.nr,Math.round(t.s*10)/10,Math.round(t.v*10)/10,i,x,z,k,t.lijn]);return}}}
  function ontspoor(t,i,x,z,k){const v=t.v;t.fase=3;t.klok=0;t.deur=0;let zaad=t.nr*77+i*13+Math.round(t.s);const rn=()=>(zaad=(zaad*16807+11)%2147483647)/2147483647,hx=Math.cos(t.cars[0].r)*(t.cars[0].flip?-1:1)*0+(op(baan[t.lijn],t.s)[0]-op(baan[t.lijn],t.s-t.dir*8)[0])/8,hz=(op(baan[t.lijn],t.s)[2]-op(baan[t.lijn],t.s-t.dir*8)[2])/8;
    t.cars.forEach((c,j)=>{const d=Math.abs(j-i),kr=Math.max(.15,1-d*.38),w=(c.x-x)*-hz+(c.z-z)*hx,kant=j===i?(w>=0?1:-1):(j%2===i%2?1:-1)*(w>=0?1:-1),zij=kant*(2.5+rn()*2.5+v*.16)*kr;c.vx=hx*v*(1-.05*j)-hz*zij;c.vz=hz*v*(1-.05*j)+hx*zij;c.vy=(j===i?3.5+k:1+rn())*kr;c.vr=(rn()-.5+kant*.4)*(.35+v*.035)*kr;const om=j===i||rn()<.35+v*.018;c.doelQ=om?kant*(1.5+rn()*.12):kant*(.08+rn()*.2);if(Math.cos(c.r)*hx<0)c.doelQ*=1;c.vq=0;c.klap=false;c.vuur=j===i?26:rn()<.4?12:0});
    const c=t.cars[i],d=far(c);burst(c.x,c.y+2,c.z,60,14,.22,['#ffd27a','#c9cdd0','#1c4f9c','#55585c'],1.8);fx.ball(c.x,c.y+2,c.z,1.6);nz(Math.min(.8,26/(d+20)),2.6,3400,260,'bandpass');nz(Math.min(.8,24/(d+18)),1.8,500,40);fx.bump(Math.min(.9,16/(d+12)));if(d<260)E.msg('De trein ontspoort!',2.4);toonLampen(t,false)}
  function wrak(t,dt){t.klok+=dt;let snel=0;for(const c of t.cars){const v=Math.hypot(c.vx,c.vz),d=far(c);snel=Math.max(snel,v);if(v>.05||t.klok<4){const x0=c.x,z0=c.z;c.x+=c.vx*dt;c.z+=c.vz*dt;c.vy-=14*dt;c.y+=c.vy*dt;const C=Math.cos(c.r),S=Math.sin(c.r),h=(a)=>H(c.x+C*a,c.z-S*a,c.y),ga=h(8),gb=h(-8),g=(ga+gb)/2+Math.abs(Math.sin(c.q))*1.38-(1-Math.abs(Math.sin(c.q)))*.1;if(c.y<g){c.y=g;if(c.vy<-3&&d<150){burst(c.x,c.y+.4,c.z,14,5,.16,['#8d8370','#6d6558'],.9);nz(Math.min(.4,8/(d+10)),.4,500,60)}c.vy=0}
        c.r+=c.vr*dt;c.q+=wrap(c.doelQ-c.q)*(1-Math.exp(-dt*2.6));c.p+=(Math.atan2(ga-gb,16)-c.p)*(1-Math.exp(-dt*5));const f=Math.max(0,1-(4.2+Math.abs(Math.sin(c.r-Math.atan2(-c.vz,c.vx)))*3.5)*dt/Math.max(v,.01));c.vx*=f;c.vz*=f;c.vr*=Math.exp(-dt*(v<2?3:.5));
        // tegen een gebouw: klap en stilstand
        const kop=[HL,-HL].some(a=>world.blocked(c.x+C*a,c.z-S*a));if(kop&&v>2.5){if(!c.klap){c.klap=true;E.boom(c.x+C*HL*Math.sign(c.vx*C-c.vz*S),c.y+1.5,c.z-S*HL*Math.sign(c.vx*C-c.vz*S),5.5,70)}c.x=x0;c.z=z0;c.vx*=.25;c.vz*=.25}
        // wagons duwen elkaar weg
        for(const o of t.cars)if(o!==c){const X=c.x-o.x,Z=c.z-o.z,l=Math.hypot(X,Z);if(l<LEN*.55&&l>.1){c.x+=X/l*dt*5;c.z+=Z/l*dt*5}}
        if(v>1.5&&d<170){const a=(R()-.5)*LEN,X=c.x+C*a,Z=c.z-S*a;if(R()<dt*40)burst(X,c.y+.3,Z,3,5+v*.2,.05,['#ffe0a0','#ff9a3a'],.5);if(R()<dt*26)fx.puff(X,c.y+.4,Z,{vx:(R()-.5)*3,vy:1+R(),vz:(R()-.5)*3,s:1,e:4,a:.4,r:.45,G:.4,b:.33,l:2.2,dr:1.5})}
        for(const o of world.cars)if(!o.dead&&v>3&&in_(c,o.p.x,o.p.z,.8))fx.hurt(o,999,null);if(E.baas&&v>3)for(const o of[...bots])if(in_(c,o.x,o.z,.4))E.harm(o,400,false,c.vx/v,c.vz/v,9);pas(c)}
      if(c.vuur>0){c.vuur-=dt;if(d<190&&R()<dt*22){const a=(R()-.5)*14,X=c.x+Math.cos(c.r)*a,Z=c.z-Math.sin(c.r)*a;fx.flame(X,c.y+1.8+R(),Z,1.1);if(R()<.35)fx.smoke(X,c.y+3,Z,1.8,.3)}}}
    if(snel>4&&dichtst(t)<200&&R()<dt*7)nz(Math.min(.3,8/(dichtst(t)+12)),.5,2600+R()*1800,700,'bandpass');
    if(E.baas&&t.klok>45&&(dichtst(t)>140||t.klok>80)){t.fase=0;toon(t,false);wacht=Math.max(wacht,6)}}
  function toonLampen(t,aan){for(const s of t.lamp)s.visible=aan}
  function lampen(t){const c=t.cars[0],C=t.dir>0?1:-1,a=op(baan[t.lijn],t.s+t.dir*.15),b=op(baan[t.lijn],t.s-t.dir*3),l=Math.hypot(a[0]-b[0],a[2]-b[2]),ux=(a[0]-b[0])/l,uz=(a[2]-b[2])/l,n=E.nacht;t.lamp.forEach((s,i)=>{const k=(i?1:-1)*.72;s.visible=true;s.position.set(a[0]-uz*k,a[1]+1.75,a[2]+ux*k);s.scale.setScalar(.8+n*1.6);s.material.opacity=.45+.5*n})}
  // ---- rijgeluid van de dichtstbijzijnde trein
  let snd=null;function geluid(){const a=E.ac;if(!a)return;let t=null,d=1e9;for(const o of T)if(o.fase===1){const q=dichtst(o);if(q<d){d=q;t=o}}if(!snd){if(!t||d>200)return;const b=a.createBuffer(1,a.sampleRate*2,a.sampleRate),q=b.getChannelData(0);for(let i=0;i<q.length;i++)q[i]=R()*2-1;const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=b;s.loop=true;f.type='lowpass';g.gain.value=0;s.connect(f).connect(g).connect(a.destination);s.start();snd={f,g}}
    const v=t?t.v:0,vol=E.mute||!E.play||!t||d>220?0:Math.min(.3,5/(d+14))*Math.min(1,v/16);snd.g.gain.setTargetAtTime(vol,a.currentTime,.12);snd.f.frequency.setTargetAtTime(220+v*26,a.currentTime,.2)}
  function dienst(dt){if((wacht-=dt)>0||T.some(t=>t.fase===3))return;const vrij_=T.filter(t=>!t.fase);if(!vrij_.length){wacht=4;return}const t=vrij_.find(t=>!!t.ic===(beurt%3===2))||vrij_[0],keuze=t.ic?[1,2]:[0,3],l=keuze.find((q,i)=>i===(beurt>>1)%2&&!T.some(o=>o.fase&&o.lijn===q))??keuze.find(q=>!T.some(o=>o.fase&&o.lijn===q));beurt++;if(l===undefined){wacht=5;return}start(t,l);wacht=14+R()*14}
  const api={T,knal,straal,duw,start,ontspoor,
    update(dt){if(E.baas)dienst(dt);for(const t of T){if(opSpoor(t)){rijden(t,dt,E.baas);if(t.fase){botsen(t,dt);deuren(t);if(opSpoor(t))lampen(t)}}else if(t.fase===3){wrak(t,dt);t.deuren.visible=false}}duw();geluid();for(const m of mats)m.emissiveIntensity=.12+E.nacht*1.1},
    stil(){if(snd)snd.g.gain.setTargetAtTime(0,E.ac.currentTime,.1)},
    reset(){for(const t of T){t.fase=0;toon(t,false)}beurt=0;wacht=9;const b=baan[0];start(T[0],0,sBij(b,-330));start(T[2],1,sBij(baan[1],470))},
    raakt:(x,y,z)=>T.some(t=>t.fase&&t.cars.some(c=>y<c.y+3.9&&y>c.y+.3&&in_(c,x,z,0))),
    punten(dot){for(const t of T)if(t.fase)for(const c of t.cars)dot(c.x,c.z,t.fase===3?'#ff7a00':'#7a3df0',3.4)},
    // samen spelen: de gastheer stuurt om de halve seconde waar de treinen zijn
    stand(){return T.map(t=>[t.fase,t.lijn,Math.round(t.s*10)/10,Math.round(t.v*10)/10,Math.round(t.klok*10)/10,+t.gestopt])},
    volg(L_){L_.forEach((q,i)=>{const t=T[i];if(!t)return;const[f,l,s,v,k,g]=q;if(f===0){if(t.fase){t.fase=0;toon(t,false)}return}if(f===3){if(opSpoor(t)||!t.fase){if(!t.fase)start(t,l,s);t.v=0;ontspoor(t,1,t.cars[1].x+1,t.cars[1].z,.8)}return}if(!opSpoor(t)||t.lijn!==l){start(t,l,s)}if(Math.abs(t.s-s)>20)t.s=s;else t.s+=(s-t.s)*.3;t.v=v;t.gestopt=!!g;if(f===2){t.klok=k;if(t.fase!==2)t.s=s}t.fase=f})},
    gebeurt(i,s,v,c,x,z,k,l){const t=T[i];if(!t||t.fase===3)return;if(!t.fase||t.lijn!==l)start(t,l,s);t.s=s;t.v=v;zet(t);ontspoor(t,Math.min(c,t.n-1),x,z,k)}};
  return api}
