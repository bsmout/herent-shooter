// Instortende gebouwen en breekbare ruiten. Werkt op de driehoeken van één gebouw binnen de grote, samengevoegde meshes.
function initSloop(E){
  const{P,world,scene,brand,fx,bots,harm,ouch,nz,tone,burst}=E,R=Math.random,{H,fm}=world,B=brand.B,{binnen,dicht,buren}=brand,V=THREE.Vector3;
  // ---- welke driehoeken horen bij gebouw o?
  const eigen=(o,x,z,nx,nz_,buur)=>{const X=x-nx*.35,Z=z-nz_*.35;if(binnen(o,X,Z))return true;return dicht(o,X,Z)[0]<(o.b.k===3?2:.75)&&!buur.some(q=>binnen(q,X,Z))};
  function delen(o){if(o.D)return o.D;const D=[],m=o.b.k===3?2.6:1.6,bu=buren(o,2),x0=o.x0-m,x1=o.x1+m,z0=o.z0-m,z1=o.z1+m;
    for(const ms of world.bmesh){const g=ms.geometry;if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox;if(!ms.matrixWorld||ms.position.lengthSq()||b.min.x>x1||b.max.x<x0||b.min.z>z1||b.max.z<z0||!g.index)continue;const p=g.attributes.position.array,n=g.attributes.normal&&g.attributes.normal.array,ix=g.userData.heel||g.index.array,L=[];if(!n)continue;
      for(let i=0;i<ix.length;i+=3){const a=ix[i]*3,x=p[a];if(x<x0-40||x>x1+40)continue;const c=ix[i+1]*3,d=ix[i+2]*3,cx=(x+p[c]+p[d])/3,cz=(p[a+2]+p[c+2]+p[d+2])/3;if(cx<x0||cx>x1||cz<z0||cz>z1)continue;if(eigen(o,cx,cz,n[a],n[a+2],bu))L.push(i)}
      if(L.length)D.push({ms,g,L})}
    return o.D=D}
  // ---- instorten
  const borden=[],vallend=[],puin=[],om=new Set,geraakt=new Set,rij=[];
  function ruine(o){const G=new Geo,b=o.b,v=b.v||{lay:0,tint:[1,1,1],seed:3},ax=[v.lay,1,1,v.seed],q=[.375,.25],g=b.g,p=o.p,top=Math.min(b.h*.75,4),don=v.tint.map(c=>c*.42),resten=[],langst=Math.max(...p.map((a,i)=>{const c=p[(i+1)%p.length];return Math.hypot(c[0]-a[0],c[1]-a[1])})),D=new THREE.Object3D,T=new V;
    // resten van de buitenmuren, met een binnenkant en een afgebrokkelde bovenrand
    p.forEach((a,i)=>{const c=p[(i+1)%p.length],l=Math.hypot(c[0]-a[0],c[1]-a[1]);if(l<.3)return;const dx=(c[0]-a[0])/l,dz=(c[1]-a[1])/l,n=Math.max(1,Math.round(l/.38)),f1=R()*9,f2=R()*9,h=k=>{const s=k*l/n,hoek=Math.max(0,1-Math.min(s,l-s)/2.4);return Math.min(b.h,.3+top*(.08+.24*Math.pow(.5+.5*Math.sin(s*.75+f1),2)+.12*Math.sin(s*2.3+f2)+.34*Math.sqrt(hoek)*(.5+.5*Math.sin(f1*7+i)))+(R()-.5)*.35+(R()<.16?-.6:0))},K=[];for(let k=0;k<=n;k++)K.push(Math.max(.3,k%2&&R()<.6?K[k-1]:h(k)));
      // in elke langere muur een bres om door te lopen
      if(l>3||l===langst){const m=l>9?l*.55:Math.min(5,l*.75),v=.6+R()*Math.max(0,l-m-1.2);for(let k=0;k<=n;k++){const s=k*l/n;if(s>v&&s<v+m)K[k]=.22+R()*.12}}
      for(let k=0;k<n;k++){if(Math.min(K[k],K[k+1])<1.15)continue;let e=k,y=0;while(e<n&&Math.min(K[e],K[e+1])>=1.15)y=Math.max(y,K[e],K[++e]);resten.push([a[0]+dx*k*l/n+dz*-.15,a[1]+dz*k*l/n+dx*.15,a[0]+dx*e*l/n+dz*-.15,a[1]+dz*e*l/n+dx*.15,g+y]);k=e}
      const u=(s,d,y)=>[a[0]+dx*s+dz*d,g+y,a[1]+dz*s-dx*d],Q=(A,B_,C,E_,col,t)=>G.quad(A,B_,C,E_,q,q,q,q,col,ax,t);
      for(let k=0;k<n;k++){const s=k*l/n,t=(k+1)*l/n;Q(u(s,.03,-1.5),u(t,.03,-1.5),u(t,.03,K[k+1]),u(s,.03,K[k]),v.tint);Q(u(t,.33,-.2),u(s,.33,-.2),u(s,.33,K[k]),u(t,.33,K[k+1]),don);Q(u(s,.03,K[k]),u(t,.03,K[k+1]),u(t,.33,K[k+1]),u(s,.33,K[k]),don.map(c=>c*1.5))}});
    // puinhoop
    const hoog=(x,z)=>{const d=dicht(o,x,z)[0];return Math.max(0,H(x,z)-g)+.25+Math.min(1.7,d*.38)*(.6+.4*Math.sin(x*.9+z*.6)*Math.sin(z*.8-x*.3))},S=1.3;
    for(let x=o.x0;x<o.x1;x+=S)for(let z=o.z0;z<o.z1;z+=S){const c=[[x,z],[x,z+S],[x+S,z+S],[x+S,z]];if(!c.some(k=>binnen(o,...k)))continue;const w=c.map(([X,Z])=>{if(!binnen(o,X,Z)){const[,e]=dicht(o,X,Z);X=e[0];Z=e[1]}return[X,g+hoog(X,Z)+Math.sin(X*7.1+Z*3.3)*.13,Z]});G.quad(...w,q,q,q,q,[.52,.47,.43],[15,1,1,1])}
    const blok=(x,y,z,w,h,d,rx,ry,rz,col,aux)=>{D.position.set(x,y,z);D.rotation.set(rx,ry,rz);D.updateMatrix();const e=(i,j,k)=>T.set(i*w/2,j*h/2,k*d/2).applyMatrix4(D.matrix).toArray(),F=(A,B_,C,E_)=>G.quad(A,B_,C,E_,q,q,q,q,col,aux);F(e(-1,-1,1),e(1,-1,1),e(1,1,1),e(-1,1,1));F(e(1,-1,-1),e(-1,-1,-1),e(-1,1,-1),e(1,1,-1));F(e(1,-1,1),e(1,-1,-1),e(1,1,-1),e(1,1,1));F(e(-1,-1,-1),e(-1,-1,1),e(-1,1,1),e(-1,1,-1));F(e(-1,1,1),e(1,1,1),e(1,1,-1),e(-1,1,-1))};
    const plek=()=>{for(let i=0;i<30;i++){const x=o.x0+R()*(o.x1-o.x0),z=o.z0+R()*(o.z1-o.z0);if(binnen(o,x,z))return[x,z]}return[(o.x0+o.x1)/2,(o.z0+o.z1)/2]};
    for(let i=0,n=Math.min(170,20+o.a*.8);i<n;i++){const[x,z]=plek(),s=.35+R()*R()*1.5,m=R();blok(x,g+hoog(x,z)+s*.12,z,s,.16+R()*.4,s*(.4+R()*.6),(R()-.5)*1.3,R()*6,(R()-.5)*1.3,m<.62?v.tint.map(c=>c*(.6+R()*.5)):m<.85?[.4,.39,.37]:[.2,.1,.07],m<.62?ax:[m<.85?15:-1,1,1,1])}
    for(let i=0,n=Math.min(26,4+o.a/14);i<n;i++){const[x,z]=plek(),l=2+R()*3;blok(x,g+hoog(x,z)+l*.2,z,l,.17,.13,0,R()*6,(R()-.5)*1.5,[.035,.028,.024],[-1,1,1,0])}
    const m=new THREE.Mesh(G.geometry(),fm);m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;scene.add(m);puin.push(m);
    const bu=buren(o,2).filter(q=>!q.in);world.puin(o,(x,z,r)=>binnen(o,x,z)||r>0&&dicht(o,x,z)[0]<r,(x,z)=>g+hoog(x,z)+.1,resten,(x,z)=>bu.some(q=>binnen(q,x,z)||dicht(q,x,z)[0]<.45));if(o.s)for(const h of o.s.L)h.y=H(h.x,h.z)-.05}
  function stort(o){if(o.in)return;o.in=true;om.add(o);const cx=(o.x0+o.x1)/2,cz=(o.z0+o.z1)/2,g=o.b.g,af=Math.hypot(cx-P.x,cz-P.z),W=Math.max(o.x1-o.x0,o.z1-o.z0);
    for(const{ms,g:G,L}of delen(o)){if(!G.userData.heel)G.userData.heel=G.index.array.slice();geraakt.add(G);const ix=G.index.array,heel=G.userData.heel;
      if(af<260&&!ms.material.transparent){const N=new THREE.BufferGeometry;for(const k in G.attributes){const a=G.attributes[k],s=a.itemSize,d=new Float32Array(L.length*3*s);let j=0;for(const i of L)for(let e=0;e<3;e++){const v=heel[i+e]*s;for(let c=0;c<s;c++)d[j++]=a.array[v+c]}if(k==='position')for(let i=0;i<d.length;i+=3){d[i]-=cx;d[i+1]-=g;d[i+2]-=cz}N.setAttribute(k,new THREE.BufferAttribute(d,s))}
        const f=new THREE.Mesh(N,ms.material);f.castShadow=f.receiveShadow=true;f.position.set(cx,g,cz);scene.add(f);vallend.push({f,t:0,h:0,o,rx:0,rz:0})}
      for(const i of L)ix[i+1]=ix[i+2]=ix[i];G.index.needsUpdate=true}
    const kx=(R()-.5)*.09,kz=(R()-.5)*.09,hh=(o.b.r?o.b.r[2]:o.b.h)+(o.b.k===3?26:1.6);for(const f of vallend)if(f.o===o){f.kx=kx;f.kz=kz;f.h=hh}
    for(const m of world.bmesh)if(m.position.lengthSq()&&m.visible&&m.position.x>o.x0-1&&m.position.x<o.x1+1&&m.position.z>o.z0-1&&m.position.z<o.z1+1&&dicht(o,m.position.x,m.position.z)[0]<1){m.visible=false;borden.push(m)}
    for(const s of world.segs)if(s.b&&!s.own&&(s.bi===o.i||s.bi===undefined&&eigen(o,(s.x1+s.x2)/2,(s.z1+s.z2)/2,0,0,[]))){s.weg=true;s.off=true}
    for(const r of ruiten)if(r.o===o&&!r.leeg)leeg(r);o.gaten=null;ruine(o);
    // stof, gerommel en schade
    const n=Math.min(110,34+W*2.6);if(af<260)for(let i=0;i<n;i++){const e=o.p[R()*o.p.length|0],f=o.p[(o.p.indexOf(e)+1)%o.p.length],t=R(),x=e[0]+(f[0]-e[0])*t,z=e[1]+(f[1]-e[1])*t,l=Math.hypot(x-cx,z-cz)||1;later.push([R()*2.1,()=>fx.puff(x,g+.6+R()*1.5,z,{vx:(x-cx)/l*(2+R()*4),vy:.8+R()*1.8,vz:(z-cz)/l*(2+R()*4),s:3,e:8+R()*4,a:.72,r:.36+R()*.08,G:.325+R()*.07,b:.285+R()*.06,l:3+R()*2.6,dr:.9})])}
    if(af<90){for(const t of[0,.5,1.1,1.8])later.push([t,()=>{burst(cx+(R()-.5)*W*.6,g+hh*.5*(1-t/2.4),cz+(R()-.5)*W*.6,14,7,.28,['#5a3a2c','#7d6a5c','#3a3836','#99908a'],1.8);fx.bump(Math.min(.75,16/(af+14)))}])}
    nz(Math.min(.85,22/(af+16)),3.2,520,45);nz(Math.min(.4,9/(af+12)),1.6,2200,200);if(E.ac&&!E.mute)tone(44,Math.min(.5,12/(af+14)),2.6,24);
    later.push([.7,()=>{for(const b of[...bots])if(!b.T.fly&&dicht(o,b.x,b.z)[0]<3)harm(b,150,false,0,0,3);if(dicht(o,P.x,P.z)[0]<2.6)ouch(28,cx,cz)}]);E.punten(100)}
  const later=[];
  // ---- ruiten
  const klein=(im,f)=>{const w=Math.round(im.width/f),h=Math.round(im.height/f),d=canvas(w,h,g=>g.drawImage(im,0,0,w,h)).getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data;return{w,h,d}};
  const {mask,fotos}=world.ruit,M=klein(mask,4),F=fotos.map(([m,im],i)=>[m,klein(im,[4,2.8,2.4,3][i])]);
  const stap=[[1,0],[-1,0],[0,1],[0,-1]];
  // groei vanuit het trefpunt tot de rand van de ruit; geeft [x0,y0,x1,y1] in beeldpunten
  function vlek(I,x,y,mx,my,test){const s=y*I.w+x;if(!test(s,s))return null;const z=new Set([s]),q=[s];let a=x,b=x,c=y,d=y;while(q.length){const k=q.pop(),X=k%I.w,Y=k/I.w|0;if(X<a)a=X;if(X>b)b=X;if(Y<c)c=Y;if(Y>d)d=Y;if(b-a>mx||d-c>my)return null;for(const[i,j]of stap){const u=X+i,v=Y+j;if(u<0||v<0||u>=I.w||v>=I.h)continue;const n=v*I.w+u;if(!z.has(n)&&test(n,k)){z.add(n);q.push(n)}}}return{r:[a,c,b+1,d+1],n:z.size}}
  function zoek(soort,I,u,v,su,sv){const x=Math.floor(u*I.w),y=Math.floor((1-v)*I.h),d=I.d;if(x<1||y<1||x>=I.w-1||y>=I.h-1)return null;
    if(soort===0){const f=vlek(I,x,y,I.w/4,I.h/2,n=>d[n*4+1]>128);return f&&f.r}
    // foto: een effen, donkerder vlak van raamgrootte
    const s=(y*I.w+x)*4,k=[0,0,0];for(const j of[-1,0,1])for(const i of[-1,0,1])for(let c=0;c<3;c++)k[c]+=d[s+(j*I.w+i)*4+c]/9;const lum=(k[0]+k[1]+k[2])/3,tol=20+lum*.10;if(lum>150)return null;if(k[0]>k[2]*1.32+8)return null; // te licht of baksteenrood
    const f=vlek(I,x,y,2.9/su*I.w,2.9/sv*I.h,(n,m)=>{let a=0,b=0;for(let c=0;c<3;c++){a=Math.max(a,Math.abs(d[n*4+c]-k[c]));b=Math.max(b,Math.abs(d[n*4+c]-d[m*4+c]))}return a<tol*1.5&&b<tol*.8});
    if(!f)return null;const[a,b,c,e]=f.r,w=(c-a)/I.w*su,h=(e-b)/I.h*sv;if(w<.28||h<.35||f.n/((c-a)*(e-b))<.5)return null;
    let r=0,q=0;for(let i=a;i<c;i++)for(const Y of[b-2,e+1])if(Y>=0&&Y<I.h){const t=(Y*I.w+i)*4;r+=(d[t]+d[t+1]+d[t+2])/3;q++}for(let j=b;j<e;j++)for(const X of[a-2,c+1])if(X>=0&&X<I.w){const t=(j*I.w+X)*4;r+=(d[t]+d[t+1]+d[t+2])/3;q++}
    return r/q>lum+12?f.r:null}
  // tweede kans: donkerder of blauwer dan de muur (spiegelende ruiten, etalages); breekt een stuk rond het trefpunt
  const muren=new Map;
  function muurkleur(no,I,u,v,su,sv){const f=world.gevelData.f.find(f=>(f.t|0)===no&&u>Math.min(f.uv[0],f.uv[2])&&u<Math.max(f.uv[0],f.uv[2])&&v>Math.min(f.uv[1],f.uv[3])&&v<Math.max(f.uv[1],f.uv[3])),q=f?f.uv:[u-2/su,v-2/sv,u+2/su,v+2/sv];if(f&&muren.has(f))return muren.get(f);const c=[[],[],[]];for(let i=1;i<24;i++)for(let j=1;j<24;j++){const x=Math.min(I.w-1,Math.max(0,(q[0]+(q[2]-q[0])*i/24)*I.w|0)),y=Math.min(I.h-1,Math.max(0,(1-q[1]-(q[3]-q[1])*j/24)*I.h|0));for(let k=0;k<3;k++)c[k].push(I.d[(y*I.w+x)*4+k])}const m=c.map(a=>a.sort((p,q)=>p-q)[a.length>>1]);if(f)muren.set(f,m);return m}
  function zoek2(no,I,u,v,su,sv,hoog){const m=muurkleur(no,I,u,v,su,sv),d=I.d,ml=(m[0]+m[1]+m[2])/3,x=Math.floor(u*I.w),y=Math.floor((1-v)*I.h),ax=Math.round(.75/su*I.w),ay=Math.round(.8/sv*I.h);
    const glas=n=>{const a=d[n*4],b=d[n*4+2],l=(a+d[n*4+1]+b)/3;return l<ml*.58||b-a>m[2]-m[0]+16&&b>a+4};
    if(hoog<2.3){let s=0,t=0,k=0;for(let j=-ay;j<=ay;j+=2)for(let i=-ax;i<=ax;i+=2){const n=(y+j)*I.w+x+i;if(n<0||n*4>=d.length||!glas(n))continue;const l=d[n*4+1];s+=l;t+=l*l;k++}if(k<6||t/k-(s/k)**2<90)return null} // effen donker vlak beneden is een deur of poort
    const heel=vlek(I,x,y,3.3/su*I.w,2.8/sv*I.h,glas);if(!heel||heel.n/((heel.r[2]-heel.r[0])*(heel.r[3]-heel.r[1]))<.42)return null; // groter dan een raam: dan is het de muur
    const f=vlek(I,x,y,1e9,1e9,n=>Math.abs(n%I.w-x)<=ax&&Math.abs((n/I.w|0)-y)<=ay&&glas(n));if(!f)return null;const[a,b,c,e]=f.r;return(c-a)/I.w*su<.3||(e-b)/I.h*sv<.35||f.n/((c-a)*(e-b))<.5?null:f.r}
  // trefpunt op het gebouw: dichtste driehoek langs de straal
  const a_=new V,b_=new V,c_=new V,n_=new V,h_=new V,ray=new THREE.Ray;
  function tref(o,x,y,z,dx,dy,dz){ray.origin.set(x-dx*3,y-dy*3,z-dz*3);ray.direction.set(dx,dy,dz);let best=5.5,r=null;for(const{ms,g,L}of delen(o)){const p=g.attributes.position.array,ix=g.userData.heel||g.index.array;for(const i of L){a_.fromArray(p,ix[i]*3);if(Math.abs(a_.x-x)+Math.abs(a_.z-z)>90)continue;b_.fromArray(p,ix[i+1]*3);c_.fromArray(p,ix[i+2]*3);if(!ray.intersectTriangle(a_,b_,c_,!ms.material.userData.glas,h_))continue;const t=h_.distanceTo(ray.origin);if(t<best){best=t;r={ms,g,i,x:h_.x,y:h_.y,z:h_.z}}}}return r}
  const vakje=(k)=>tex(canvas(256,256,g=>{const s=128,rn=()=>R();if(k<3){const q=g.createLinearGradient(0,0,0,256);q.addColorStop(0,'#050607');q.addColorStop(1,'#14120f');g.fillStyle=q;g.fillRect(0,0,256,256)}else{g.fillStyle='#dff3ef26';g.fillRect(0,0,256,256)}
    // scherven die nog in de sponning zitten
    const n=22;for(let i=0;i<n;i++){const t=(i+rn()*.8)/n*4,e=t|0,f=(t-e)*256,w=16+rn()*30,d=14+rn()*rn()*92,c=(u,v)=>e===0?[u,v]:e===1?[256-v,u]:e===2?[256-u,256-v]:[v,256-u];g.beginPath();g.moveTo(...c(f-w,0));g.lineTo(...c(f+w,0));g.lineTo(...c(f+(rn()-.5)*w*1.6,d));g.closePath();const l=90+rn()*90|0;g.fillStyle=`rgba(${l},${l+12},${l+18},.62)`;g.fill();g.strokeStyle='#eaf6f8b0';g.lineWidth=1.3;g.stroke()}
    if(k===3){g.strokeStyle='#ffffffa0';for(let i=0;i<13;i++){const a=i/13*6.28+rn()*.3;g.beginPath();g.moveTo(s,s);let x=s,y=s;for(let j=0;j<5;j++){x+=Math.cos(a+(rn()-.5)*.5)*36;y+=Math.sin(a+(rn()-.5)*.5)*36;g.lineTo(x,y)}g.stroke()}}}));
  const NR=150,gat=[0,1,2,3].map(k=>{const m=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:vakje(k),transparent:k===3,color:0xb8b8b8,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-12,side:k===3?THREE.DoubleSide:THREE.FrontSide}),NR);m.frustumCulled=false;m.count=0;m.renderOrder=k===3?3:0;scene.add(m);return{m,i:0}}),nul=new THREE.Matrix4().makeScale(0,0,0),MX=new THREE.Matrix4,ruiten=[];
  const leeg=r=>{r.leeg=true;gat[r.k].m.setMatrixAt(r.i,nul);gat[r.k].m.instanceMatrix.needsUpdate=true};
  // breekt de ruit op dit punt; true als er glas zat (ook als het al stuk is)
  function ruit(s,x,y,z,dx,dy,dz,stil){let o=s&&s.bi!==undefined?B[s.bi]:B.find(o=>x>o.x0-2&&x<o.x1+2&&z>o.z0-2&&z<o.z1+2&&(binnen(o,x,z)||dicht(o,x,z)[0]<(o.b.k===3?2:.9)));if(!o||o.in)return false;const t=tref(o,x,y,z,dx,dy,dz);if(!t)return false;const mt=t.ms.material,I=mt===fm?M:(F.find(f=>f[0]===mt)||[])[1],glas=mt.userData.glas;if(!I&&!glas)return false;
    const A=t.g.attributes,ix=t.g.userData.heel||t.g.index.array,v=[0,1,2].map(k=>ix[t.i+k]),p=v.map(k=>new V().fromArray(A.position.array,k*3));n_.subVectors(p[1],p[0]).cross(a_.subVectors(p[2],p[0])).normalize();if(Math.abs(n_.y)>.35)return false;
    const h=new V(-n_.z,0,n_.x).multiplyScalar(-1).normalize(),hit=new V(t.x,t.y,t.z);let c,w,q,i;
    for(const g of o.gaten||[])if(Math.abs((t.x-g.c.x)*g.h.x+(t.z-g.c.z)*g.h.z)<g.w/2&&Math.abs(t.y-g.c.y)<g.q/2&&Math.abs((t.x-g.c.x)*g.n.x+(t.z-g.c.z)*g.n.z)<.5)return true;
    if(glas){w=1.3;q=1.6;const u=hit.dot(h),g0=o.b.g;c=hit.clone().addScaledVector(h,(Math.floor(u/w)+.5)*w-u);c.y=g0+(Math.floor((t.y-g0)/q)+.5)*q;i=3}
    else{const uv=v.map(k=>[A.uv.array[k*2],A.uv.array[k*2+1]]),e1=a_.subVectors(p[1],p[0]).clone(),e2=b_.subVectors(p[2],p[0]).clone(),u1=uv[1][0]-uv[0][0],v1=uv[1][1]-uv[0][1],u2=uv[2][0]-uv[0][0],v2=uv[2][1]-uv[0][1],D=u1*v2-u2*v1;if(Math.abs(D)<1e-9)return false;
      // meter per u en per v, en de uv van het trefpunt
      const pu=e1.clone().multiplyScalar(v2/D).addScaledVector(e2,-v1/D),pv=e2.clone().multiplyScalar(u1/D).addScaledVector(e1,-u2/D),r=hit.clone().sub(p[0]),su=pu.length(),sv=pv.length(),U=uv[0][0]+r.dot(pu)/su/su,W=uv[0][1]+r.dot(pv)/sv/sv,f=zoek(mt===fm?0:1,I,U,W,su,sv)||(mt===fm?null:zoek2(F.findIndex(f=>f[0]===mt),I,U,W,su,sv,t.y-o.b.g));if(!f)return false;
      const uc=(f[0]+f[2])/2/I.w,vc=1-(f[1]+f[3])/2/I.h;c=hit.clone().addScaledVector(pu,uc-U).addScaledVector(pv,vc-W);w=(f[2]-f[0])/I.w*su;q=(f[3]-f[1])/I.h*sv;i=R()*3|0}
    const nv=n_.clone();if(glas&&nv.x*dx+nv.z*dz>0)nv.negate();const hv=new V(nv.z,0,-nv.x).normalize();
    const G=gat[i],k=G.i%NR;for(const r of ruiten)if(r.k===i&&r.i===k&&!r.leeg){r.leeg=true;if(r.o.gaten)r.o.gaten=r.o.gaten.filter(e=>e!==r.g)}
    MX.makeBasis(hv.clone().multiplyScalar(w),new V(0,q,0),nv).setPosition(c.x+nv.x*.03,c.y,c.z+nv.z*.03);G.m.setMatrixAt(k,MX);G.i++;G.m.count=Math.min(NR,G.i);G.m.instanceMatrix.needsUpdate=true;
    const e={c,h:hv,n:nv,w,q};(o.gaten||(o.gaten=[])).push(e);ruiten.push({o,k:i,i:k,g:e});if(ruiten.length>900)ruiten.splice(0,300);
    const af=Math.hypot(c.x-P.x,c.z-P.z);if(af<110){burst(c.x+nv.x*.1,c.y,c.z+nv.z*.1,Math.min(26,8+w*q*9),3,.055,['#cfe6ea','#eef8fa','#9fb8bd'],1.1,nv.x*.6,.2,nv.z*.6);if(!stil||R()<.3){nz(Math.min(.3,4/(af+7)),.28,7200,3000);if(E.ac&&!E.mute&&af<60)for(let j=0;j<6;j++)tone(2800+R()*4600,.016,.1+R()*.1,0,R()*.22)}}return true}
  // drukgolf: stralen in het rond, wat glas is breekt
  function knal(x,y,z,k){const g=H(x,z);y=Math.max(y,g+1.2);for(let i=0;i<30;i++){const a=i/30*6.283+R()*.2,h=-.05+R()*.75,l=Math.hypot(1,h),dx=Math.cos(a)/l,dz=Math.sin(a)/l,dy=h/l,d=world.ray(x,y,z,dx,dy,dz,9*k),s=world.hit.s;if(d<9*k-.01&&s&&s.b&&!s.own)ruit(s,x+dx*d,y+dy*d,z+dz*d,dx,dy,dz,true)}}
  let hitte=0;
  function update(dt){for(let i=later.length;i--;)if((later[i][0]-=dt)<=0)later.splice(i,1)[0][1]();
    if(rij.length)stort(rij.shift());
    for(let i=vallend.length;i--;){const v=vallend[i];v.t+=dt;const u=Math.max(0,v.t-.35),y=-u*u*5.2,s=Math.min(1,v.t*3)*.05;v.f.position.y=v.o.b.g+y+(R()-.5)*s;v.f.position.x+=(R()-.5)*s*.4;v.f.rotation.set(v.kx*u,0,v.kz*u);if(y<-v.h){scene.remove(v.f);v.f.geometry.dispose();vallend.splice(i,1)}}
    // ruiten springen door de hitte
    if((hitte-=dt)<0&&brand.live.length){hitte=.35;const o=brand.live[R()*Math.min(4,brand.live.length)|0],s=o.s;if(!o.in&&s.af<90&&s.g>.4){const h=s.L[R()*s.L.length|0];if(h&&h.nx!==undefined&&h.d<s.r){ruit({bi:o.i},h.x,h.y+R()*.9,h.z,-h.nx,0,-h.nz,true)}}}}
  const reset=()=>{for(const m of borden)m.visible=true;borden.length=0;for(const G of geraakt){G.index.array.set(G.userData.heel);G.index.needsUpdate=true}geraakt.clear();for(const m of puin){scene.remove(m);m.geometry.dispose()}puin.length=0;for(const v of vallend){scene.remove(v.f);v.f.geometry.dispose()}vallend.length=later.length=rij.length=ruiten.length=0;for(const s of world.segs)if(s.weg)s.off=s.weg=false;world.puinWeg();for(const o of B){o.in=false;o.gaten=null}om.clear();for(const g of gat){g.i=0;g.m.count=0}};
  brand.instort=o=>rij.push(o);
  return{ruit,knal,update,reset,stort,delen,get ruiten(){return ruiten},om,puin,vallend}}
