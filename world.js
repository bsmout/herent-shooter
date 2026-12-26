// Bouwt de 3D-wereld uit world.json en de fotomaterialen. Assen: x = oost, y = omhoog, z = zuid, in meter.
const SUN=new THREE.Vector3(-.62,.56,.58).normalize(), HORIZON=0x98989c;
const rnd=(s=>()=>((s=Math.imul(s^s>>>15,1|s))^(s+=Math.imul(s^s>>>7,61|s)),((s^s>>>14)>>>0)/4294967296))(3020);
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d',{willReadFrequently:true}),w,h);return c};
const tex=(c,srgb=true)=>{const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
// materiaallagen in mat.jpg
const L_={rood:0,oranje:1,bruin:2,beige:3,donker:4,wit:5,steen:6,zand:7,panRood:8,panBruin:9,lei:10,asfalt:11,tegel:12,klinker:13,gras:14,grind:15,effen:-1};

// Verzamelt driehoeken tot één mesh. aux = [laag, travee-breedte, travee-hoogte, toeval]
class Geo{
  constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.a=[];this.i=[]}
  tri(a,b,c,ua,ub,uc,col,aux=[-1,1,1,0],c2,c3){
    const o=this.p.length/3;this.i.push(o,o+1,o+2);const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
    let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;
    this.p.push(...a,...b,...c);this.n.push(x,y,z,x,y,z,x,y,z);this.u.push(...ua,...ub,...uc);this.c.push(...col,...(c2||col),...(c3||col));this.a.push(...aux,...aux,...aux)}
  quad(a,b,c,d,ua,ub,uc,ud,col,aux,top){const t=top||col,o=this.p.length/3;this.tri(a,b,c,ua,ub,uc,col,aux,col,t);const k=this.n.length-9,e=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],f=[d[0]-b[0],d[1]-b[1],d[2]-b[2]],x=e[1]*f[2]-e[2]*f[1],y=e[2]*f[0]-e[0]*f[2],z=e[0]*f[1]-e[1]*f[0],l=Math.hypot(x,y,z)||1;for(let q=0;q<4;q++){this.n[k+q*3]=x/l;this.n[k+q*3+1]=y/l;this.n[k+q*3+2]=z/l}this.p.push(...d);this.u.push(...ud);this.c.push(...t);this.a.push(...(aux||[-1,1,1,0]));this.i.push(o,o+2,o+3)}
  box(x,y,z,w,h,d,rot,col,aux){const C=Math.cos(rot),S=Math.sin(rot),P=(i,j,k)=>[x+i*w/2*C-k*d/2*S,y+j*h,z+i*w/2*S+k*d/2*C],q=[.375,.25];
    const f=(a,b,c,e)=>this.quad(a,b,c,e,q,q,q,q,col,aux);
    f(P(-1,0,1),P(1,0,1),P(1,1,1),P(-1,1,1));f(P(1,0,-1),P(-1,0,-1),P(-1,1,-1),P(1,1,-1));f(P(1,0,1),P(1,0,-1),P(1,1,-1),P(1,1,1));f(P(-1,0,-1),P(-1,0,1),P(-1,1,1),P(-1,1,-1));f(P(-1,1,1),P(1,1,1),P(1,1,-1),P(-1,1,-1))}
  geometry(){const g=new THREE.BufferGeometry(),A=(k,v,n)=>g.setAttribute(k,new THREE.Float32BufferAttribute(v,n));A('position',this.p,3);A('normal',this.n,3);A('uv',this.u,2);A('color',this.c,3);A('aux',this.a,4);g.setIndex(this.i);return g}
  // opsplitsen in blokken, zodat alleen het zichtbare deel getekend wordt
  split(s){const m=new Map;for(let q=0;q<this.i.length;q+=3){const v=this.i[q]*3,k=Math.floor(this.p[v]/s)+','+Math.floor(this.p[v+2]/s);if(!m.has(k))m.set(k,{g:new Geo,r:new Map});const{g,r}=m.get(k);for(let e=0;e<3;e++){const a=this.i[q+e];let b=r.get(a);if(b===undefined){b=g.p.length/3;r.set(a,b);for(let c=0;c<3;c++){g.p.push(this.p[a*3+c]);g.n.push(this.n[a*3+c]);g.c.push(this.c[a*3+c])}g.u.push(this.u[a*2],this.u[a*2+1]);for(let c=0;c<4;c++)g.a.push(this.a[a*4+c])}g.i.push(b)}}return[...m.values()].map(v=>v.g.geometry())}
}
const lin=h=>new THREE.Color(h).toArray();

// Ramen, deuren en poorten. Masker: R = muur (half = deurkleur), G = glas, B = opening met diepte
function facadeAtlas(foto){
  // echte gordijnen achter glas: [x,y,b,h] in gevels.jpg (0) en gevels2.jpg (1)
  const RUIT=[[0,3416,974,24,56],[1,3779,1231,15,46],[1,3809,1231,17,46],[1,3842,1231,17,46],[1,3872,1231,18,46],[0,3630,813,20,46]];let rn=0;
  const S=1024,mask=canvas(S*4,S*2,g=>{g.fillStyle='#f00';g.fillRect(0,0,S*4,S*2)}),m=mask.getContext('2d');
  const col=canvas(S*4,S*2,g=>{
    g.fillStyle='#fff';g.fillRect(0,0,S*4,S*2);
    const R=(c,x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};
    const stone=(x,y,w,h)=>{R(g,x,y,w,h,'#82878a');for(let i=0;i<w*h/60;i++)R(g,x+rnd()*w,y+rnd()*h,2,2,rnd()<.5?'#6f7578':'#969b9d');R(g,x,y,w,3,'#b4b9ba');R(m,x,y,w,h,'#000');R(m,x,y,w,h,'#000');const q=g.createLinearGradient(0,y+h,0,y+h+34);q.addColorStop(0,'#666');q.addColorStop(1,'#fff');R(g,x,y+h,w,34,q)};
    const glass=(x,y,w,h,cur)=>{R(m,x,y,w,h,'#0ff');const q=g.createLinearGradient(0,y,0,y+h);q.addColorStop(0,'#15181a');q.addColorStop(.55,'#2b2a27');q.addColorStop(1,'#16171a');R(g,x,y,w,h,q);
      R(g,x+w*.1,y+h*.66,w*.8,h*.34,'#1f1c19');
      if(cur){const r=RUIT[(rn+=3)%RUIT.length];g.imageSmoothingQuality='high';g.drawImage(foto[r[0]],r[1],r[2],r[3],r[4],x,y,w,h);g.globalCompositeOperation='saturation';R(g,x,y,w,h,'rgba(128,124,118,.7)');g.globalCompositeOperation='source-over';for(let i=0;i<w*h/90;i++)R(g,x+rnd()*w,y+rnd()*h,2,3,rnd()<.5?'#0000000c':'#ffffff0c')}
      const e=g.createLinearGradient(0,y,0,y+34);e.addColorStop(0,'#000b');e.addColorStop(1,'#0000');R(g,x,y,w,34,e)};
    const frame=(x,y,w,h,door)=>{R(m,x,y,w,h,door?'#80f':'#00f');R(g,x,y,w,h,'#f4f4f2');R(g,x,y,w,3,'#999');R(g,x,y,4,h,'#c4c4c2');R(g,x+w-4,y,4,h,'#aaa')};
    const lintel=(x,y,w)=>{for(let i=x-14;i<x+w+14;i+=17){const v=205+rnd()*45|0;R(g,i,y-66,14.5,62,`rgb(${v},${v},${v})`);R(g,i+14.5,y-66,2.5,62,'#8a8a8a')}};
    const win=(x,y,w,h,n,cur,mid)=>{lintel(x,y,w);frame(x,y,w,h);const e=26,p=(w-e*(n+1))/n;for(let i=0;i<n;i++){const a=x+e+i*(p+e);if(mid){glass(a,y+e,p,h*.24,0);glass(a,y+h*.24+e*2,p,h*.76-e*3,cur)}else glass(a,y+e,p,h-2*e,cur);R(g,a-5,y+e-5,p+10,4,'#8c8c8a');R(g,a-5,y+h-e+1,p+10,5,'#fff')}stone(x-26,y+h,w+52,24)};
    const C=i=>[(i%4)*S,(i>>2)*S];let x,y;
    [x,y]=C(0);win(x+300,y+260,424,470,2,1,1);
    [x,y]=C(1);win(x+180,y+260,250,470,1,2,1);win(x+594,y+260,250,470,1,2,1);
    [x,y]=C(2);lintel(x+150,y+190,300);frame(x+150,y+190,300,834,1);glass(x+176,y+214,248,96,0);R(g,x+176,y+322,248,680,'#e9e9e7');for(const[a,b]of[[352,190],[566,190],[780,190]]){R(g,x+206,y+a,188,b,'#cfcfcd');R(g,x+212,y+a+6,176,b-12,'#efefed');R(g,x+212,y+a+6,176,3,'#a5a5a3')}R(g,x+396,y+640,10,70,'#c9b26a');stone(x+130,y+1000,340,24);win(x+610,y+300,290,430,1,2,0);R(g,x+500,y+470,50,38,'#7d8488');R(m,x+500,y+470,50,38,'#000');
    [x,y]=C(3);R(g,x+30,y+90,964,150,'#3a4046');R(m,x+30,y+90,964,150,'#000');R(g,x+30,y+228,964,12,'#8b9094');frame(x+40,y+250,944,774);glass(x+64,y+274,420,690,0);glass(x+508,y+274,210,730,0);glass(x+742,y+274,218,690,0);for(let i=0;i<9;i++)R(g,x+80+i*44,y+780+rnd()*60,36,170,`hsl(${rnd()*360},${20+rnd()*25}%,${30+rnd()*25}%)`);
    [x,y]=C(4);lintel(x+110,y+240,800);frame(x+110,y+240,804,784,1);for(let i=0;i<8;i++){R(g,x+126,y+256+i*96,772,92,'#ececea');R(g,x+126,y+344+i*96,772,5,'#8f8f8d');R(g,x+126,y+256+i*96,772,3,'#fff')}
    // cel 5: enkel muur
    [x,y]=C(6);win(x+90,y+230,844,530,3,0,0);
    [x,y]=C(7);for(const[c,f]of[[g,'#d9cfba'],[m,'#000']]){c.fillStyle=f;c.beginPath();c.arc(x+512,y+350,196,Math.PI,0);c.rect(x+316,y+348,392,640);c.fill()}for(const[c,f]of[[g,'#1d1c26'],[m,'#0ff']]){c.fillStyle=f;c.beginPath();c.arc(x+512,y+350,160,Math.PI,0);c.rect(x+352,y+348,320,600);c.fill()}for(let i=0;i<9;i++)for(let j=0;j<20;j++)if(Math.hypot(Math.max(0,350-(200+j*38)),i*36-140)<145)R(g,x+354+i*36,y+200+j*38,31,33,`hsl(${[215,350,45,140][rnd()*4|0]},${30+rnd()*30}%,${10+rnd()*16}%)`);
  });
  return[tex(col),tex(mask,false)];
}

function buildWorld(W,A,scene,renderer){
  const {nx,nz,ter,bw,bh}=W,wx=-W.x0,wz=-W.z0,ohw=W.hw,ohh=W.hh,sx=bw/(nx-1),sz=bh/(nz-1),mt=A.meta;
  const binnen=(x,z,m)=>x>m-wx&&x<bw-wx-m&&z>m-wz&&z<bh-wz-m;
  const H0=(x,z)=>{let a=(x+wx)/sx,b=(z+wz)/sz;a=Math.min(Math.max(a,0),nx-1.001);b=Math.min(Math.max(b,0),nz-1.001);const i=a|0,j=b|0,u=a-i,v=b-j,k=j*nx+i;
    const p=ter[k],q=ter[k+1],r=ter[k+nx],s=ter[k+nx+1];return(u+v<1?p+(q-p)*u+(r-p)*v:s+(r-s)*(1-u)+(q-s)*(1-v))/100};
  // puin van ingestorte gebouwen ligt als extra hoogte op de grond, in een raster van 1 m
  const pw=Math.ceil(bw)+2,ph=Math.ceil(bh)+2,pv=new Float32Array(pw*ph);let pAan=false;
  const opPuin=(x,z)=>{if(!pAan)return 0;const a=x+wx,b=z+wz;if(a<0||b<0||a>=pw-1||b>=ph-1)return 0;const i=a|0,j=b|0,u=a-i,v=b-j,k=j*pw+i;return(pv[k]*(1-u)+pv[k+1]*u)*(1-v)+(pv[k+pw]*(1-u)+pv[k+pw+1]*u)*v};
  // brug van de Rijweg over de spoorweg: H geeft het wegdek, behalve voor wie er met zijn hoogte y onderdoor gaat
  const brug=(()=>{const r=W.roads.find(r=>r.br&&r.n==='Rijweg');if(!r)return null;const p=r.p,n=p.length,l=Math.hypot(p[n-2]-p[0],p[n-1]-p[1]),ux=(p[n-2]-p[0])/l,uz=(p[n-1]-p[1])/l,x=p[0]-ux*2.5,z=p[1]-uz*2.5,L=l+5;return{x,z,ux,uz,L,B:5.3,a:H0(x,z),b:H0(x+ux*L,z+uz*L)}})();
  const dek=(x,z)=>{if(!brug)return null;const dx=x-brug.x,dz=z-brug.z,l=dx*brug.ux+dz*brug.uz;return l<0||l>brug.L||Math.abs(dx*brug.uz-dz*brug.ux)>brug.B?null:brug.a+(brug.b-brug.a)*l/brug.L};
  let kamer=null; // binnen in een pand: de vloer in plaats van de grond
  const H=(x,z,y)=>{if(kamer&&kamer.in(x,z))return kamer.y;let h=H0(x,z);const d=dek(x,z);if(d!==null&&!(y<d-1.6))h=Math.max(h,d);if(z>455&&z<510&&SPOOR.perron(W,x,z))h+=SPOOR.HOOG;return pAan?h+opPuin(x,z):h};
  // hoogte van de sporen; in het oosten liggen ze op een brug over de ringweg
  const spoorY=(x,z)=>{const h=H0(x,z);if(x<SPOOR.BX)return h;const l=SPOOR.lijnen(W).reduce((b,l)=>Math.abs(SPOOR.zOp(l,x)-z)<Math.abs(SPOOR.zOp(b,x)-z)?l:b),a=H0(SPOOR.BX,SPOOR.zOp(l,SPOOR.BX)),b=H0(525.5,SPOOR.zOp(l,525.5));return Math.max(h,a+(b-a)*(x-SPOOR.BX)/(525.5-SPOOR.BX))};
  // hoogte van het zichtbare wegdek boven de grond: rijweg, boordsteen, stoep of pad
  const vloer=(x,z)=>{let h=0;for(const r of W.roads){const c=/^(primary|secondary|tertiary|unclassified|residential|living_street)/.test(r.t),p=r.p,m=r.w/2+(c?1.6:0);for(let i=0;i+3<p.length;i+=2){const vx=p[i+2]-p[i],vz=p[i+3]-p[i+1],t=Math.max(0,Math.min(1,((x-p[i])*vx+(z-p[i+1])*vz)/(vx*vx+vz*vz||1))),d=Math.hypot(p[i]+vx*t-x,p[i+1]+vz*t-z);if(d<m)h=Math.max(h,d<r.w/2?(c?.12:.08):d<r.w/2+.17?.085:.05)}}return h};
  const T2=(img,srgb)=>{const t=new THREE.Texture(img);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.needsUpdate=true;return t};
  const groundTex=T2(A.ground,true);groundTex.anisotropy=4;const aoTex=T2(A.ao,false),skyTex=T2(A.sky,true);aoTex.anisotropy=1;skyTex.wrapS=THREE.RepeatWrapping;skyTex.anisotropy=1;
  const uvG=(x,z)=>[(x+wx)/(bw),1-(z+wz)/(bh)];
  // vel van 4×4 naar een texture array
  const arr=(img,srgb)=>{const n=img.width/4,d=new Uint8Array(n*n*64),c=canvas(n,n,()=>{}),g=c.getContext('2d',{willReadFrequently:true});for(let i=0;i<16;i++){g.drawImage(img,i%4*n,(i>>2)*n,n,n,0,0,n,n);d.set(g.getImageData(0,0,n,n).data,i*n*n*4)}
    const t=new THREE.DataArrayTexture(d,n,n,16);t.format=THREE.RGBAFormat;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=srgb?4:1;t.needsUpdate=true;return t};
  const dA=arr(A.mat,true),nA=arr(A.nor,false);
  const noise=tex(canvas(256,256,(g)=>{const q=(n,a)=>{const c=canvas(n,n,(k)=>{const d=k.createImageData(n,n);for(let i=0;i<n*n;i++){const v=rnd()*255;d.data.set([v,v,v,255],i*4)}k.putImageData(d,0,0)});g.globalAlpha=a;for(const x of[0])g.drawImage(c,0,0,256,256)};q(8,1);q(16,.5);q(48,.35);q(256,.12)}),false);noise.wrapS=noise.wrapT=THREE.MirroredRepeatWrapping;noise.anisotropy=1;
  const sunA=Math.atan2(SUN.z,SUN.x)/(2*Math.PI),skyOff=mt.sunU-sunA;
  const U={nk:{value:0},dA:{value:dA},nA:{value:nA},ns:{value:noise},aoT:{value:aoTex},skT:{value:skyTex},skO:{value:skyOff},msz:{value:mt.size},mmn:{value:mt.mean.map(v=>new THREE.Vector3(...v))},half2:{value:new THREE.Vector4(wx,wz,bw,bh)}};
  const COMMON=`uniform sampler2DArray dA,nA;uniform sampler2D ns,aoT,skT;uniform float skO,nk;uniform float msz[16];uniform vec3 mmn[16];uniform vec4 half2;varying vec3 vWp;varying vec3 vWn;varying vec4 vAux;varying vec2 vQ;
   vec3 skyc(vec3 d){return texture2D(skT,vec2(atan(d.z,d.x)*.1591549+skO,1.-acos(clamp(d.y,.004,.999))/1.5707963)).rgb*mix(vec3(1.),vec3(.028,.036,.07),nk);}
   float h1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
   float ao(){return texture2D(aoT,vec2((vWp.x+half2.x)/half2.z,1.-(vWp.z+half2.y)/half2.w)).r;}\n`;
  const patch=(m,frag,useAux=true)=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,m.userData.u||{});s.vertexShader=(useAux?'attribute vec4 aux;':'')+'varying vec3 vWp;varying vec3 vWn;varying vec4 vAux;varying vec2 vQ;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
     vWp=(modelMatrix*vec4(transformed,1.)).xyz;vWn=normal;vQ=uv;vAux=${useAux?'aux':'vec4(0.)'};`);
     s.fragmentShader=COMMON+s.fragmentShader;frag(s)};m.customProgramCacheKey=()=>m.uuid;return m};
  const rep=(s,a,b)=>{if(!s.fragmentShader.includes(a))console.warn('shader mist',a);s.fragmentShader=s.fragmentShader.replace(a,b)};
  const add=(g,m,cast,recv)=>{const o=new THREE.Mesh(g,m);o.castShadow=cast;o.receiveShadow=recv;o.matrixAutoUpdate=false;scene.add(o);return o};
  const lod=[],near=(o,d)=>{if(!o)return;const b=o.isInstancedMesh?o.boundingSphere:(o.geometry.computeBoundingSphere(),o.geometry.boundingSphere);lod.push({o,x:b.center.x,z:b.center.z,d:d+b.radius});return o};
  // tekenvolgorde: huizen, bomen, wegen, grond, lucht. Wat achter een huis zit, hoeft dan niet meer berekend te worden
  const roads=(g,m,d)=>{for(const q of g.split(170))near(add(q,m,false,true),d).renderOrder=4};
  { // terrein: kleur uit de luchtfoto, van dichtbij gras of grind
    const p=new Float32Array(nx*nz*3),u=new Float32Array(nx*nz*2),ix=[];
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=j*nx+i;p.set([-wx+i*sx,ter[k]/100,-wz+j*sz],k*3);u.set([i/(nx-1),1-j/(nz-1)],k*2);if(i<nx-1&&j<nz-1)ix.push(k,k+nx,k+1,k+1,k+nx,k+nx+1)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('uv',new THREE.BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();
    const m=patch(new THREE.MeshLambertMaterial({map:groundTex}),s=>{rep(s,'#include <map_fragment>',`
      vec3 or=texture2D(map,vMapUv).rgb,lo=texture2D(map,vMapUv,3.6).rgb;{float lm=max(lo.r,max(lo.g,lo.b));lo*=min(1.,.30/lm);float om=max(or.r,max(or.g,or.b));or*=min(1.,.40/om);}float ds=distance(cameraPosition,vWp);
      float gr=smoothstep(-.012,.018,lo.g-lo.r*.55-lo.b*.55),k=smoothstep(75.,14.,ds);
      vec2 w=vWp.xz;vec2 gx=dFdx(w),gy=dFdy(w);diffuseColor.rgb=or;if(k>0.){float n1=texture2D(ns,w*.021).r;
      vec3 tg=textureGrad(dA,vec3(w/2.,14.),gx/2.,gy/2.).rgb*.6+textureGrad(dA,vec3(w.yx/3.3+.37,14.),gx.yx/3.3,gy.yx/3.3).rgb*.4,ts=textureGrad(dA,vec3(w/2.2,15.),gx/2.2,gy/2.2).rgb/mmn[15];
      // grijs op de luchtfoto is verharding: klinkers, tegels of asfalt, per perceel verschillend; bruin blijft grind en aarde
      float mx=max(lo.r,max(lo.g,lo.b)),gs=smoothstep(.34,.2,(mx-min(lo.r,min(lo.g,lo.b)))/max(mx,.02));
      if(gs>0.&&gr<1.){float kz=texture2D(ns,w*.0061+.31).r;vec2 v=mat2(.829,.559,-.559,.829)*w,vx=mat2(.829,.559,-.559,.829)*gx,vy=mat2(.829,.559,-.559,.829)*gy;
        vec3 tp=kz<.46?textureGrad(dA,vec3(v/1.6,13.),vx/1.6,vy/1.6).rgb/mmn[13]:kz<.58?textureGrad(dA,vec3(v/1.8,12.),vx/1.8,vy/1.8).rgb/mmn[12]:textureGrad(dA,vec3(v/4.,11.),vx/4.,vy/4.).rgb/mmn[11];ts=mix(ts,mix(vec3(1.),tp,.9),gs);}
      vec3 gc=mix(lo,vec3(.105,.135,.045)*(.55+n1),.55);
      vec3 near=mix(mix(lo,vec3(dot(lo,vec3(.3,.6,.1)))*vec3(1.05,1.,.93),step(gr,.999)*smoothstep(.34,.2,(max(lo.r,max(lo.g,lo.b))-min(lo.r,min(lo.g,lo.b)))/max(max(lo.r,max(lo.g,lo.b)),.02))*.7)*pow(ts,vec3(1.3)),gc*pow(tg/mmn[14],vec3(1.9)),gr);
      diffuseColor.rgb=mix(or,near,k*.92)*mix(1.,ao(),.8);}`);},false);
    // in vakken die elk hun eigen stuk van dezelfde punten tekenen: wat niet in beeld is, kost dan niets
    const vk=26,ga=g.attributes.position;for(let J=0;J<nz-1;J+=vk)for(let I=0;I<nx-1;I+=vk){const q=[];let lo=1e9,hi=-1e9;const i1=Math.min(nx-1,I+vk),j1=Math.min(nz-1,J+vk);for(let j=J;j<j1;j++)for(let i=I;i<i1;i++){const k=j*nx+i;q.push(k,k+nx,k+1,k+1,k+nx,k+nx+1)}for(let j=J;j<=j1;j++)for(let i=I;i<=i1;i++){const y=ga.getY(j*nx+i);lo=Math.min(lo,y);hi=Math.max(hi,y)}
      const t=new THREE.BufferGeometry;for(const n in g.attributes)t.setAttribute(n,g.attributes[n]);t.setIndex(q);const a=new THREE.Vector3(-wx+I*sx,lo,-wz+J*sz),b=new THREE.Vector3(-wx+i1*sx,hi,-wz+j1*sz);t.boundingBox=new THREE.Box3(a,b);t.boundingSphere=t.boundingBox.getBoundingSphere(new THREE.Sphere);add(t,m,false,true).renderOrder=6}
    const n=W.farn,op=[],ou=[],oi=[];
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=-4*ohw+i*8*ohw/(n-1),z=-4*ohh+j*8*ohh/(n-1),inn=binnen(x,z,5);op.push(x,W.far[j*n+i]-(inn?12:.3),z);ou.push(i/(n-1),1-j/(n-1));if(i<n-1&&j<n-1){const k=j*n+i;oi.push(k,k+n,k+1,k+1,k+n,k+n+1)}}
    const og=new THREE.BufferGeometry();og.setAttribute('position',new THREE.Float32BufferAttribute(op,3));og.setAttribute('uv',new THREE.Float32BufferAttribute(ou,2));og.setIndex(oi);og.computeVertexNormals();
    add(og,new THREE.MeshLambertMaterial({map:T2(A.outer,true)}),false,false).renderOrder=7;
  }
  // ---- botsingen: muren in een raster van 8 m, plus een looprooster van 1,5 m
  const CS=8,cn=Math.ceil(bw/CS)+1,cm=Math.ceil(bh/CS)+1,cells=Array.from({length:cn*cm},()=>[]),segs=[];
  const cell=(x,z)=>{const i=(x+wx)/CS|0,j=(z+wz)/CS|0;return x<-wx||z<-wz||i>=cn||j>=cm?null:cells[j*cn+i]};
  const seg=(x1,z1,x2,z2,y0,y1,b,own)=>{const s={x1,z1,x2,z2,y0,y1,b,own,id:0},L=Math.hypot(x2-x1,z2-z1),n=Math.ceil(L/2)+1,seen=new Set;segs.push(s);for(let i=0;i<=n;i++){const c=cell(x1+(x2-x1)*i/n,z1+(z2-z1)*i/n);if(c&&!seen.has(c)){seen.add(c);c.push(s)}}return s};
  const NS=1.5,gn=Math.ceil(bw/NS),gm=Math.ceil(bh/NS),block=new Uint8Array(gn*gm);
  const blocked=(x,z)=>{const i=Math.floor((x+wx)/NS),j=Math.floor((z+wz)/NS);return i<1||j<1||i>=gn-1||j>=gm-1||block[j*gn+i]};
  const inside=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if(P[i][1]>z!==P[j][1]>z&&x<(P[j][0]-P[i][0])*(z-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c;return c};
  const fill=(P,pad)=>{const X=P.map(p=>p[0]),Z=P.map(p=>p[1]);for(let j=Math.floor((Math.min(...Z)-pad+wz)/NS);j<=(Math.max(...Z)+pad+wz)/NS;j++)for(let i=Math.floor((Math.min(...X)-pad+wx)/NS);i<=(Math.max(...X)+pad+wx)/NS;i++){if(i<0||j<0||i>=gn||j>=gm)continue;const x=(i+.5)*NS-wx,z=(j+.5)*NS-wz;
    let hit=inside(P,x,z);if(!hit)for(let a=0;a<P.length&&!hit;a++){const p=P[a],q=P[(a+1)%P.length],dx=q[0]-p[0],dz=q[1]-p[1],t=Math.min(1,Math.max(0,((x-p[0])*dx+(z-p[1])*dz)/(dx*dx+dz*dz||1)));hit=Math.hypot(x-p[0]-dx*t,z-p[1]-dz*t)<pad}if(hit)block[j*gn+i]=1}};
  // ingestort gebouw o: vloer over het puin, enkel hoge muurresten [x1,z1,x2,z2,y1] houden nog tegen; staat(x,z) zegt of er een ander gebouw staat
  let blok0=null;const pSeg=[],pUit=[];
  const puin=(o,bij,hoogte,resten,staat)=>{if(!blok0)blok0=block.slice();const L=[];for(let j=Math.floor(o.z0+wz);j<=o.z1+wz+1;j++)for(let i=Math.floor(o.x0+wx);i<=o.x1+wx+1;i++){const x=i-wx,z=j-wz;if(i>=0&&j>=0&&i<pw&&j<ph&&bij(x,z,0))L.push([j*pw+i,Math.max(0,hoogte(x,z)-H0(x,z))])}for(const[k,v]of L)pv[k]=v;pAan=true;
    const cs=new Set;for(let z=o.z0-1;z<o.z1+CS;z+=CS/2)for(let x=o.x0-1;x<o.x1+CS;x+=CS/2){const c=cell(x,z);if(c)cs.add(c)}for(const c of cs)for(const s of c)if(s.pole&&!s.off&&bij(s.x,s.z,.4)){s.off=true;pUit.push(s)}
    for(let j=Math.max(1,Math.floor((o.z0-1+wz)/NS));j<=Math.min(gm-2,(o.z1+1+wz)/NS);j++)for(let i=Math.max(1,Math.floor((o.x0-1+wx)/NS));i<=Math.min(gn-2,(o.x1+1+wx)/NS);i++){const x=(i+.5)*NS-wx,z=(j+.5)*NS-wz;if(!bij(x,z,.5)||staat(x,z))continue;block[j*gn+i]=resten.some(([a,b,c,d])=>{const X=c-a,Z=d-b,t=Math.min(1,Math.max(0,((x-a)*X+(z-b)*Z)/(X*X+Z*Z||1)));return Math.hypot(x-a-X*t,z-b-Z*t)<.5})?1:0}
    for(const[a,b,c,d,y]of resten)pSeg.push(seg(a,b,c,d,o.b.g-3,y,1))};
  const puinWeg=()=>{if(!blok0)return;block.set(blok0);blok0=null;pv.fill(0);pAan=false;for(const s of pUit)s.off=false;pUit.length=0;const w=new Set(pSeg);if(w.size){for(const c of cells)if(c.some(s=>w.has(s))){const h=c.filter(s=>!w.has(s));c.length=0;c.push(...h)}const h=segs.filter(s=>!w.has(s));segs.length=0;for(const s of h)segs.push(s)}pSeg.length=0};
  // ---- gebouwen: één materiaal voor muur, raam, deur, dakpan en schouw
  const [atlas,mask]=facadeAtlas([A.gevels,A.gevels2]);
  const fm=patch(new THREE.MeshLambertMaterial({map:atlas,vertexColors:true}),s=>{Object.assign(s.uniforms,{mk:{value:mask}});s.fragmentShader='uniform sampler2D mk;\n'+s.fragmentShader;
    rep(s,'#include <map_fragment>','');
    rep(s,'#include <color_fragment>',`
     vec3 N0=normalize(vWn),TT=abs(N0.y)>.98?vec3(1.,0.,0.):normalize(cross(vec3(0.,1.,0.),N0)),BB=cross(N0,TT);
     vec3 vv=normalize(cameraPosition-vWp);float vn=max(dot(vv,N0),.22);vec2 mw=vec2(dot(vWp,TT),dot(vWp,BB));
     vec2 dx=dFdx(vMapUv),dy=dFdy(vMapUv);vec2 cl=floor(vMapUv*vec2(4.,2.));
     vec2 sh=vMapUv-vec2(dot(vv,TT),dot(vv,BB))/vn*.13*vec2(.25/vAux.y,.5/vAux.z);sh=clamp(sh,cl*vec2(.25,.5)+.0015,(cl+1.)*vec2(.25,.5)-.0015);
     vec3 m0=texture2D(mk,vMapUv).rgb,a0=texture2D(map,vMapUv).rgb;float d2=dot(cameraPosition-vWp,cameraPosition-vWp);bool dicht=d2<4200.;
     float seed=vAux.w,s1=h1(vec2(seed,1.7)),s2=h1(vec2(seed,5.1)),bay=h1(vec2(seed*3.1,floor(vWp.y*.37)+floor(dot(vWp,TT)*.31)*7.));
     int ly=int(vAux.x+.5);bool plain=vAux.x<-.5;
     vec3 br=vec3(1.),nt=vec3(0.,0.,1.);
     if(!plain){float z=msz[ly];br=texture(dA,vec3(mw/z,float(ly))).rgb;if(d2<900.)nt=texture(nA,vec3(mw/z,float(ly))).xyz*2.-1.;}
     float mac=texture2D(ns,mw*.043+seed).r,str=texture2D(ns,vec2(mw.x*.35,mw.y*.03)+seed).r;
     vec3 wall=br*vColor*(.78+.32*mac)*(.88+.2*str);
     vec3 frameC=s1<.45?vec3(.86,.86,.84):s1<.72?vec3(.075,.08,.088):s1<.88?vec3(.17,.085,.045):vec3(.62,.58,.49);
     vec3 doorC=s2<.3?vec3(.055,.06,.066):s2<.5?vec3(.2,.095,.045):s2<.68?vec3(.8):s2<.84?vec3(.035,.085,.06):vec3(.05,.08,.14);
     float gl=0.;
     if(m0.b>.5){ vec3 m1=m0,at=a0;if(dicht){m1=textureGrad(mk,sh,dx,dy).rgb;at=textureGrad(map,sh,dx,dy).rgb;}else sh=vMapUv; if(m1.b>.5){gl=m1.g;at*=1.;
         float yt=fract(sh.y*2.),dr=(cl.y>.5&&cl.x<1.5&&bay>.7)?(bay-.7)*2.6:0.;
         if(dr>0.&&yt>.744-dr*.45){gl=0.;at=vec3(.62,.61,.58)*(s1<.72&&s1>.45?.35:1.)*(.72+.28*smoothstep(.0,.35,fract(yt*vAux.z*18.)));}
         else at*=mix(m1.r>.25?doorC:frameC,vec3(1.),gl);
         diffuseColor.rgb=at*mix(.62,1.,smoothstep(0.,.13,distance(sh,vMapUv)+.09));}
       else {diffuseColor.rgb=sh.y<vMapUv.y-.0&&dicht&&textureGrad(mk,vec2(vMapUv.x,sh.y),dx,dy).b<.5?vec3(.22,.23,.235):wall*.5;} }
     else {diffuseColor.rgb=mix(a0,wall*a0,smoothstep(.3,.7,m0.r));if(m0.r<.3)nt=vec3(0.,0.,1.);}
     if(plain)diffuseColor.rgb=vColor;`);
    rep(s,'#include <normal_fragment_maps>',`if(m0.b<.5)normal=normalize((viewMatrix*vec4(TT*nt.x+BB*nt.y+N0*max(nt.z,.3),0.)).xyz);`);
    rep(s,'#include <opaque_fragment>',`if(gl>.5){vec3 j=TT*(bay-.5)*.05+BB*(s2-.5)*.03;vec3 rr=reflect(-vv,normalize(N0+j));vec3 sc=rr.y>0.?skyc(rr)*1.25:vec3(.16,.15,.14)*(1.-.93*nk);sc=mix(vec3(.17,.16,.15)*(1.-.93*nk)*(.7+.6*texture2D(ns,rr.xz*1.3+vWp.xz*.02).r),sc,smoothstep(.02,.2,rr.y+.06*texture2D(ns,vec2(rr.x*3.,rr.z*3.)).r));float fr=.16+.84*pow(1.-clamp(dot(vv,N0),0.,1.),3.);outgoingLight=outgoingLight*(1.-fr)+sc*fr;if(bay>.95)outgoingLight+=(vec3(.42,.25,.1)*diffuseColor.r*2.2+vec3(.10,.055,.02))*(1.-fr);
     if(nk>.25){float aan=h1(vec2(bay*7.3,s2+.31));if(aan>.52)outgoingLight+=mix(vec3(1.,.55,.2),vec3(.95,.8,.6),step(.86,aan))*(.10+1.5*diffuseColor.rgb)*(.55+.9*fract(aan*37.))*smoothstep(.25+.5*fract(aan*91.),.3+.5*fract(aan*91.),nk);}}
     #include <opaque_fragment>`)});
  // platte daken houden de luchtfoto (zonnepanelen, koepels), met grindkorrel
  const rm=patch(new THREE.MeshLambertMaterial({map:groundTex,vertexColors:true}),s=>rep(s,'#include <map_fragment>',`vec3 gv=texture(dA,vec3(vWp.xz/2.2,15.)).rgb;diffuseColor.rgb=texture2D(map,vMapUv).rgb*(.35+.65*dot(gv,vec3(.33))/dot(mmn[15],vec3(.33)));`));
  const small=canvas(1024,1024,g=>g.drawImage(A.map,0,0,1024,1024)).getContext('2d',{willReadFrequently:true}).getImageData(0,0,1024,1024).data;
  const photo=(x,z)=>{const i=Math.min(1023,Math.max(0,(x+wx)/(bw)*1024|0)),j=Math.min(1023,Math.max(0,(z+wz)/(bh)*1024|0)),k=(j*1024+i)*4;return[small[k],small[k+1],small[k+2]]};
  const WALL=[[0,26],[1,9],[2,16],[3,12],[4,8],[5,20],[7,9]],pickW=()=>{let r=rnd()*100;for(const[l,w]of WALL)if((r-=w)<0)return l;return 0};
  const WHITE=[.82,.8,.78],ZINC=lin('#8d9396'),PVC=lin('#e4e3de'),DARKT=lin('#3a3d40');
  const chunks=new Map,CH=130;
  const chunk=(x,z)=>{const k=Math.floor((x+wx)/CH)+','+Math.floor((z+wz)/CH);if(!chunks.has(k))chunks.set(k,[new Geo,new Geo]);return chunks.get(k)};
  W.b.forEach((b,i)=>b.nr=i);
  // In world.json staat elk huis op het laagste punt van zijn grond; op een helling verdwijnt de gelijkvloerse dan in de grond.
  // Daarom op het hoogste punt langs de muren zetten (bij een echte gevel: langs die gevel). De fundering loopt door tot in de grond.
  {const hoog=(x,z,X,Z)=>{let m=-1e9;const n=Math.max(1,Math.ceil(Math.hypot(X-x,Z-z)/1.5));for(let i=0;i<=n;i++)m=Math.max(m,H0(x+(X-x)*i/n,z+(Z-z)*i/n));return m},gd=A.gevelData,ge=new Map,op=new Map;
    for(const f of gd.f)ge.set(+f.i,Math.max(ge.has(+f.i)?ge.get(+f.i):-1e9,hoog(...f.e)));
    for(const b of W.b){if(b.k===3)continue;let m=ge.get(b.nr);if(m===undefined){m=-1e9;const p=b.p,n=p.length;for(let i=0;i<n;i+=2)m=Math.max(m,hoog(p[i],p[i+1],p[(i+2)%n],p[(i+3)%n]))}const d=m-.06-b.g;if(d>0){b.g+=d;op.set(b.nr,d)}}
    const d=f=>op.get(+f.i)||0;for(const f of gd.f)f.g+=d(f);for(const f of gd.g)for(const p of f.p)p[1]+=d(f);for(const f of gd.x||[])f.y=f.y.map(y=>y+d(f))}
  for(const b of W.b){
    let P=[];for(let i=0;i<b.p.length;i+=2)P.push([b.p[i],b.p[i+1]]);
    let ar=0;P.forEach((p,i)=>{const q=P[(i+1)%P.length];ar+=p[0]*q[1]-q[0]*p[1]});if(ar>0)P.reverse();
    fill(P,.45);
    let [F,Rf]=chunk(P[0][0],P[0][1]),big=b.k===2,g=b.g,seed=rnd()*50,lay=b.k===3?6:big?[2,3,5,4][rnd()*4|0]:pickW(),v=.88+rnd()*.24,tint=[v*(1+(rnd()-.5)*.1),v,v*(1+(rnd()-.5)*.1)],BL=[.375,.25];
    const kerk=b.k===3&&A.gevelData.k;if(kerk)[F,Rf]=[new Geo,new Geo]; // de kerk staat in bakens.js
    if(b.m){lay=b.m[0];tint=b.m[1]} // zijmuren in de steenkleur van de echte gevel
    b.v={lay,tint,seed};const ax=(w=1,h=1)=>[lay,w,h,seed],foot=tint.map(c=>c*.62);
    let hf=()=>b.h,dv=()=>0;
    if(b.r){const a=b.r[0]*Math.PI/180,s=-Math.sin(a),c=Math.cos(a);dv=(x,z)=>s*x+c*z-b.r[1];hf=(x,z)=>b.r[2]-b.r[3]*Math.abs(dv(x,z))}
    const Q=[];P.forEach((p,i)=>{const q=P[(i+1)%P.length];Q.push(p);if(b.r){const d=dv(...p),e=dv(...q);if(d*e<0&&Math.abs(d)>.05&&Math.abs(e)>.05){const t=d/(d-e);Q.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}}});
    const E=Math.max(1.8,Math.min(...Q.map(p=>hf(...p)))),fl=b.k===3?1:Math.max(1,Math.round(E/2.9)),top=b.r?b.r[2]:b.h;
    P.forEach((p,i)=>{const q=P[(i+1)%P.length],L=Math.hypot(q[0]-p[0],q[1]-p[1]);seg(p[0],p[1],q[0],q[1],g-6,g+(b.r?(E+top)/2:top),1).bi=b.nr;if(L<.02)return;
      const dx=(q[0]-p[0])/L,dz=(q[1]-p[1])/L,nb=L<1.7||b.k===1&&rnd()<.5?0:Math.max(1,Math.round(L/(b.k===3?4.6:big?4:3.3))),pt=(s,y)=>[p[0]+dx*s,g+y,p[1]+dz*s];
      F.quad(pt(0,-5),pt(L,-5),pt(L,0),pt(0,0),BL,BL,BL,BL,foot,ax());
      // arduinen plint
      const ox=dz*.03,oz=-dx*.03;if(b.k!==1&&L>1){const o=q_=>[q_[0]+ox,q_[1],q_[2]+oz];F.quad(o(pt(0,-1)),o(pt(L,-1)),o(pt(L,.32)),o(pt(0,.32)),BL,BL,BL,BL,lin('#6a6f72'),[-1,1,1,seed])}
      if(!nb){F.quad(pt(0,0),pt(L,0),pt(L,E),pt(0,E),BL,BL,BL,BL,foot,ax(),tint);return}
      const door=rnd()*nb|0,style=rnd()<.6?0:1;
      for(let f=0;f<fl;f++)for(let n=0;n<nb;n++){const a=n*L/nb,c=(n+1)*L/nb,y0=f*E/fl,y1=(f+1)*E/fl;
        let k=b.k===3?7:b.k===1?(n===door?4:5):big?(f===0&&rnd()<.3?3:rnd()<.8?6:5):f===0?(n===door?2:nb>2&&n===(door+1)%nb&&rnd()<.35?4:style):rnd()<.12?5:style;
        const e=.0012,u0=(k%4)/4+e,u1=(k%4+1)/4-e,v1=1-(k>>2)/2-e,v0=v1-.5+2*e;
        F.quad(pt(a,y0),pt(c,y0),pt(c,y1),pt(a,y1),[u0,v0],[u1,v0],[u1,v1],[u0,v1],f?tint:foot,ax(L/nb,E/fl),tint)}});
    const base=Q.length;
    Q.forEach((p,i)=>{const q=Q[(i+1)%base],L=Math.hypot(q[0]-p[0],q[1]-p[1]);if(L<.05)return;const a=Math.max(E,hf(...p)),c=Math.max(E,hf(...q)),dx=(q[0]-p[0])/L,dz=(q[1]-p[1])/L;
      if(b.r&&(a>E+.02||c>E+.02))F.quad([p[0],g+E,p[1]],[q[0],g+E,q[1]],[q[0],g+c,q[1]],[p[0],g+a,p[1]],BL,BL,BL,BL,tint,ax());
      // dakgoot of dakrand
      const w=b.r?(Math.abs(a-c)<.15?.2:.09):.07,h=b.r?.17:.3,ox=dz*w,oz=-dx*w,u=b.r?0:.12,col=b.k===3?ZINC:b.r?(Math.abs(a-c)<.15?ZINC:DARKT):seed<18?PVC:seed<34?DARKT:ZINC,an=[-1,1,1,0],y0=g+a+u,y1=g+c+u,
        A1=[p[0]+ox,y0-h,p[1]+oz],B1=[q[0]+ox,y1-h,q[1]+oz],B2=[q[0]+ox,y1+.04,q[1]+oz],A2=[p[0]+ox,y0+.04,p[1]+oz];
      F.quad(A1,B1,B2,A2,BL,BL,BL,BL,col,an);F.quad([p[0],y0-h,p[1]],[q[0],y1-h,q[1]],B1,A1,BL,BL,BL,BL,col.map(v=>v*.5),an);F.quad(A2,B2,[q[0]-ox,y1+.04,q[1]-oz],[p[0]-ox,y0+.04,p[1]-oz],BL,BL,BL,BL,col,an);
      // regenpijp
      if(b.k===0&&L>4&&rnd()<.55&&!b.foto&&(!b.r||Math.abs(a-c)<.15))F.box(p[0]+dx*.25+dz*.08,g,p[1]+dz*.25-dx*.08,.09,a,.09,Math.atan2(dz,dx),ZINC,an)});
    if(!b.r){const v=Q.map(p=>new THREE.Vector2(p[0],p[1]));for(const t of THREE.ShapeUtils.triangulateShape(v,[])){let[a,c,d]=t.map(i=>Q[i]);if((c[0]-a[0])*(d[1]-a[1])-(c[1]-a[1])*(d[0]-a[0])>0)[c,d]=[d,c];const V=p=>[p[0],g+b.h+.03,p[1]];Rf.tri(V(a),V(c),V(d),uvG(...a),uvG(...c),uvG(...d),WHITE)}}
    else{ // pannen of leien, gekleurd zoals op de luchtfoto
      let r=0,gg=0,bb=0,n=0;const C=Q.reduce((s,p)=>[s[0]+p[0]/base,s[1]+p[1]/base],[0,0]);for(const p of Q)for(const t of[.25,.5,.75]){const c=photo(C[0]+(p[0]-C[0])*t,C[1]+(p[1]-C[1])*t);r+=c[0];gg+=c[1];bb+=c[2];n++}r/=n;gg/=n;bb/=n;
      const red=r/((gg+bb)/2+1),rl=b.k===3?10:red>1.2?8:red>1.07||rnd()<.35?9:10,lum=Math.min(1.25,Math.max(.62,(r+gg+bb)/3/118)),warm=Math.min(1.12,Math.max(.94,red/1.05)),rc=[lum*warm,lum,lum/warm];
      for(const s of[1,-1]){const T=Q.filter(p=>dv(...p)*s>-.04);if(T.length<3)continue;const v=T.map(p=>new THREE.Vector2(p[0],p[1]));
        for(const t of THREE.ShapeUtils.triangulateShape(v,[])){let[a,c,d]=t.map(i=>T[i]);if((c[0]-a[0])*(d[1]-a[1])-(c[1]-a[1])*(d[0]-a[0])>0)[c,d]=[d,c];const V=p=>[p[0],g+Math.max(E,hf(...p))+.05,p[1]];F.tri(V(a),V(c),V(d),BL,BL,BL,rc,[rl,1,1,seed])}}
      const A_=Q.filter(p=>Math.abs(dv(...p))<.06);
      if(A_.length>1){const[a,c]=A_,L=Math.hypot(c[0]-a[0],c[1]-a[1]);F.box((a[0]+c[0])/2,g+top-.02,(a[1]+c[1])/2,L,.13,.24,Math.atan2(c[1]-a[1],c[0]-a[0]),rl===8?lin('#9a5a42'):lin('#4a4543'),[-1,1,1,0]);
        const at=t=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t],ra=b.r[0]*Math.PI/180;
        if(b.k===0&&rnd()<.75){const[x,z]=at(.1+rnd()*.8);F.box(x,g+top-.6,z,.75,1.55,.55,ra,tint,[lay===5?0:lay,1,1,seed]);F.box(x,g+top+.95,z,.85,.08,.65,ra,ZINC,[-1,1,1,0]);F.box(x,g+top+1.03,z,.22,.28,.22,ra,lin('#a3583c'),[-1,1,1,0])}
        // dakraam
        if(b.k===0&&rnd()<.4&&L>5){const[x,z]=at(.25+rnd()*.5),sd=rnd()<.5?1:-1,nX=-Math.sin(ra)*sd,nZ=Math.cos(ra)*sd,uX=Math.cos(ra),uZ=Math.sin(ra),d0=1.1,d1=2.1,Y=d=>g+top-b.r[3]*d+.13;const K=(u,d)=>[x+uX*u+nX*d,Y(d),z+uZ*u+nZ*d];if(top-b.r[3]*d1>E+.3){const q=[K(-.42,d1),K(.42,d1),K(.42,d0),K(-.42,d0)];if(sd<0)q.reverse();const y=(q[1][0]-q[0][0])*(q[2][2]-q[0][2])-(q[1][2]-q[0][2])*(q[2][0]-q[0][0]);if(y>0)q.reverse();F.quad(...q,[.08,.72],[.12,.72],[.12,.82],[.08,.82],[1,1,1],[10,90,90,seed])}}}}
    if(b.k===3){const[x,z]=b.tw,w=6.5,h=b.top*.62,a=(b.r?b.r[0]:0)*Math.PI/180,C=Math.cos(a),S=Math.sin(a);F.box(x,g-1,z,w,h+1,w,a,[1,1,1],[6,1,1,seed]);
      for(const[i,j]of[[0,1],[1,0],[0,-1],[-1,0]]){const o=w/2+.02,cx=x+(i*C-j*S)*o,cz=z+(i*S+j*C)*o,tx=-(i*S+j*C),tz=(i*C-j*S),K=(t,y)=>[cx-tx*t,g+y,cz-tz*t];F.quad(K(-1.2,h-5),K(1.2,h-5),K(1.2,h-1),K(-1.2,h-1),[.84,.06],[.91,.06],[.91,.4],[.84,.4],[1,1,1],[6,8.5,6,seed])}
      const K=(i,j)=>[x+(i*C-j*S)*3.6,g+h,z+(i*S+j*C)*3.6],ap=[x,g+b.top+1,z];for(const[p,q]of[[K(-1,1),K(1,1)],[K(1,1),K(1,-1)],[K(1,-1),K(-1,-1)],[K(-1,-1),K(-1,1)]])F.tri(p,q,ap,BL,BL,BL,[.8,.8,.85],[10,1,1,seed])}
  }
  const PG={P:[],N:[],T:[],I:[]},photoGeo=(p,n,uv)=>{const k=PG.P.length/3;p.forEach((v,i)=>{PG.P.push(...v);PG.N.push(...n);PG.T.push(...uv[i])});for(let i=1;i+1<p.length;i++)PG.I.push(k,k+i,k+i+1)};
  const poles=[];const pole=(x,z,r)=>{const c=cell(x,z),o={pole:1,x,z,r};c&&c.push(o);return o};
  const fotos=[],hallen=[],n0=scene.children.length;if(A.gevelData.k)landmarks({W,H,k:A.gevelData.k,photoGeo,vlagT:tex(A.gevels3),F:chunk(172,92)[0],scene,add,near,seg,fill,pole,hallen,V:(x,y,z)=>new THREE.Vector3(x,y,z)});
  if(W.b.some(b=>b.plek))plekken({W,H,chunk,scene,add,near,seg,fill,pole});
  for(const[F,R]of chunks.values()){near(add(F.geometry(),fm,true,true),620);if(R.p.length)near(add(R.geometry(),rm,true,true),620)}
  // ---- echte gevels (Panoramax), als fotovlak net voor de muur
  for(const[im,no]of[[A.gevels,0],[A.gevels2,1],[A.gevels3,2],[A.gevels4,3],[A.gevels5,4]])if(im){const{P,N,T,I}=no===2?PG:{P:[],N:[],T:[],I:[]};
    for(const f of A.gevelData.f){if((f.t|0)!==no)continue;const[x,z,X,Z]=f.e,L=Math.hypot(X-x,Z-z),nx=-(Z-z)/L,nz=(X-x)/L,o=.05,k=P.length/3,[u0,v0,u1,v1]=f.uv;
      P.push(x+nx*o,f.g,z+nz*o,X+nx*o,f.g,Z+nz*o,X+nx*o,f.g+f.h,Z+nz*o,x+nx*o,f.g+f.h,z+nz*o);for(let i=0;i<4;i++)N.push(nx,0,nz);T.push(u0,v0,u1,v0,u1,v1,u0,v1);I.push(k,k+1,k+2,k,k+2,k+3)}
    if(no)for(const f of A.gevelData.g){if((f.t||1)!==no)continue;const k=P.length/3,o=.06;for(const p of f.p){P.push(p[0]+f.n[0]*o,p[1],p[2]+f.n[1]*o);N.push(f.n[0],0,f.n[1]);T.push(p[3],p[4])}for(const i of f.k)I.push(k+i)} // puntgevels en dakkapellen
    // balkons, erkers en luifels steken uit de gevel
    if(no===1)for(const f of A.gevelData.x||[]){const[u0,v0,u1,v1]=f.uv,D=f.d+.06,n=f.n,q=(p,k,y)=>[p[0]+n[0]*k,y,p[1]+n[1]*k],[a,c]=[f.a,f.c],[y0,y1]=f.y,L=Math.hypot(c[0]-a[0],c[1]-a[1]),t=[(c[0]-a[0])/L,(c[1]-a[1])/L],du=(u1-u0)*Math.min(.12,.3*D/L),dv=(v1-v0)*.06;
      const face=(p,N_,uv)=>{const k=P.length/3;p.forEach((v,i)=>{P.push(...v);N.push(...N_);T.push(...uv[i])});I.push(k,k+1,k+2,k,k+2,k+3)};
      face([q(a,D,y0),q(c,D,y0),q(c,D,y1),q(a,D,y1)],[n[0],0,n[1]],[[u0,v0],[u1,v0],[u1,v1],[u0,v1]]);
      face([q(a,0,y0),q(a,D,y0),q(a,D,y1),q(a,0,y1)],[-t[0],0,-t[1]],[[u0+du,v0],[u0,v0],[u0,v1],[u0+du,v1]]);
      face([q(c,D,y0),q(c,0,y0),q(c,0,y1),q(c,D,y1)],[t[0],0,t[1]],[[u1,v0],[u1-du,v0],[u1-du,v1],[u1,v1]]);
      face([q(a,D,y1),q(c,D,y1),q(c,0,y1),q(a,0,y1)],[0,1,0],[[u0,v1],[u1,v1],[u1,v1-dv],[u0,v1-dv]]);
      face([q(a,0,y0),q(c,0,y0),q(c,D,y0),q(a,D,y0)],[0,-1,0],[[u0,v0+dv],[u1,v0+dv],[u1,v0],[u0,v0]])}
    const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setIndex(I);
    const t=new THREE.Texture(im);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.needsUpdate=true;
    const o=add(g,new THREE.MeshLambertMaterial({map:t,emissiveMap:t,emissive:0x4c4f55,side:THREE.DoubleSide}),false,true);near(o,620);fotos.push([o.material,im])}
  const bmesh=scene.children.slice(n0).filter(o=>o.isMesh&&!o.isInstancedMesh&&!Array.isArray(o.material)),bmats=new Set(bmesh.map(o=>o.material)); // voor brand.js
  // ---- wegen, voetpaden en spoor als linten over het terrein
  let laag;const ribbon=(o,pts,w,lift,off,col,len,layer=11)=>{
    const D=[],aux=[layer,w,1,rnd()*20];for(let i=0;i+3<pts.length;i+=2){const x=pts[i],z=pts[i+1],X=pts[i+2],Z=pts[i+3],L=Math.hypot(X-x,Z-z),n=Math.max(1,Math.ceil(L/2.5));for(let k=0;k<n;k++)D.push([x+(X-x)*k/n,z+(Z-z)*k/n])}D.push(pts.slice(-2));
    let s=0,prev=null;const c=Math.max(1,Math.ceil(w/2.4));
    D.forEach((p,i)=>{const a=D[Math.max(0,i-1)],b=D[Math.min(D.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l;if(i)s+=Math.hypot(p[0]-a[0],p[1]-a[1]);
      const row=[];for(let k=0;k<=c;k++){const t=off-w/2+w*k/c,x=p[0]+nx*t,z=p[1]+nz*t;row.push([[x,(o===rail?spoorY(x,z):H(x,z,laag))+lift,z],len?[k/c,s/len]:[w*k/c,s]])}
      if(prev)for(let k=0;k<c;k++)o.quad(prev[k][0],prev[k+1][0],row[k+1][0],row[k][0],prev[k][1],prev[k+1][1],row[k+1][1],row[k][1],col,aux);prev=row})};
  // fotomateriaal langs de weg, met slijtage, vlekken en een goot aan de rand
  const pave=o=>patch(new THREE.MeshLambertMaterial({color:0xffffff,vertexColors:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-o,polygonOffsetUnits:-o*2}),s=>rep(s,'#include <color_fragment>',`
     float z=msz[int(vAux.x+.5)];vec3 t1=texture(dA,vec3(vQ/z,vAux.x)).rgb;
     float n1=texture2D(ns,vWp.xz*.031).r,n2=texture2D(ns,vWp.zx*.17).r;
     float ed=min(vQ.x,vAux.y-vQ.x);
     if(vAux.x<11.5){t1=t1*.6+texture(dA,vec3(vWp.zx/6.1,11.)).rgb*.4;float wt=abs(abs(vQ.x-vAux.y*.5)-vAux.y*.25);t1*=1.+.1*smoothstep(.5,.0,wt);if(vAux.y>4.)t1=mix(vec3(.3,.295,.28)*(.8+.3*n2),t1,smoothstep(.27,.29,ed));
       float cr=abs(n2-.5+(.5-n1)*.3);t1*=mix(.72,1.,smoothstep(.0,.008,cr));}
     diffuseColor.rgb=t1*vColor*(.76+.45*n1)*(.9+.2*n2)*mix(1.,ao(),.75);`));
  const mat=(t,o)=>new THREE.MeshLambertMaterial({map:t,vertexColors:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-o,polygonOffsetUnits:-o*2});
  const railT=tex(canvas(512,256,g=>{const st=canvas(512,256,q=>{q.drawImage(A.mat,3*1024,3*1024,1024,1024,0,0,512,256)});g.drawImage(st,0,0);g.fillStyle='#2a221caa';g.fillRect(0,0,512,256);g.fillStyle='#8f8b85';g.fillRect(84,88,344,68);g.fillStyle='#7d7973';for(let i=0;i<900;i++)g.fillRect(84+rnd()*340,88+rnd()*66,3,2);g.fillStyle='#4a3226';g.fillRect(138,0,28,256);g.fillRect(346,0,28,256);g.fillStyle='#d9dadb';g.fillRect(147,0,9,256);g.fillRect(355,0,9,256)}));railT.wrapS=railT.wrapT=THREE.RepeatWrapping;
  const walk=new Geo,kerb=new Geo,road=new Geo,mark=new Geo,rail=new Geo,car=new Set(['primary','secondary','tertiary','unclassified','residential','living_street']);
  for(const r of W.roads){const c=car.has(r.t);laag=r.br||r.n==='Rijweg'?undefined:-99;if(c){ribbon(walk,r.p,r.w+3.2,.05,0,[1,1,1],0,r.t==='living_street'?13:12);ribbon(kerb,r.p,r.w+.34,.085,0,[1.35,1.33,1.28],0,12)}
    const ly={living_street:13,footway:12,path:15,track:15,service:rnd()<.45?13:11}[r.t]??11,cl=r.t==='cycleway'?[.95,.5,.42]:[.62,.62,.64];ribbon(road,r.p,r.w,c?.12:.08,0,ly===11?cl:ly===13?[1.5,1.4,1.32]:[.9,.9,.9],0,ly);
    if(/primary|secondary|tertiary/.test(r.t)){ribbon(mark,r.p,.15,.14,0,[.75,.75,.73],6);if(r.t!=='tertiary')for(const s of[-1,1])ribbon(mark,r.p,.14,.14,s*(r.w/2-.5),[.75,.75,.73],1e6)}}
  laag=-99;
  // parking naast Mechelsesteenweg 457: twee vakken, dwars op de straat (u = langs de straat, v = naar de straat)
  const PK={x:-101.75,z:153.6,u:[.988,-.152],v:[.152,.988]},pk=(a,b)=>[PK.x+PK.u[0]*a+PK.v[0]*b,PK.z+PK.u[1]*a+PK.v[1]*b],inPK=(x,z)=>{x-=PK.x;z-=PK.z;return Math.abs(x*PK.u[0]+z*PK.u[1])<4&&Math.abs(x*PK.v[0]+z*PK.v[1]-3)<7.5};
  ribbon(road,[...pk(0,-3.1),...pk(0,0),...pk(0,3),...pk(0,8.2)],6.2,.115,0,[.55,.55,.57],0,11);
  for(const a of[-2.75,0,2.75])ribbon(mark,[...pk(a,-2.7),...pk(a,0),...pk(a,2.6)],.1,a?.14:.23,0,[.85,.85,.83],1e6);ribbon(mark,[...pk(-2.8,-2.7),...pk(0,-2.7),...pk(2.8,-2.7)],.1,.14,0,[.85,.85,.83],1e6);
  for(const p of W.rail)ribbon(rail,p,3.4,.12,0,[1,1,1],1.3);
  if(brug){// betonnen dek op stalen liggers, pijlers naast de sporen en een leuning
    const G=new Geo,{x,z,ux,uz,L,B}=brug,a=Math.atan2(uz,ux),D=l=>brug.a+(brug.b-brug.a)*l/L,b=(l,d,y,w,h,q,c)=>G.box(x+ux*l+uz*d,y,z+uz*l-ux*d,w,h,q,a,c),BT=[.47,.46,.43],ST=[.10,.17,.15],LE=[.42,.45,.46],n=Math.round(L/3),s=L/n;
    for(let i=0;i<n;i++){const l=(i+.5)*s,y=D(l);b(l,0,y-.42,s+.02,.4,B*2,BT);for(const d of[-B+.7,-1.6,1.6,B-.7]){b(l,d,y-1.35,s+.02,.95,.16,ST);b(l,d,y-1.42,s+.02,.09,.5,ST)}
      for(const k of[-1,1]){const d=k*(B-.14);b(l,d,y-.5,s+.02,.78,.3,BT);b(i*s+.1,d,y+.28,.09,.92,.09,LE);for(const h of[.52,.8,1.14])b(l,d,y+h,s+.02,h>1?.08:.04,h>1?.09:.04,LE)}}
    for(const zz of[542.3,563.6,577]){const l=(zz-z)/uz,y=D(l)-1.42;b(l,0,y-.7,1.1,.7,B*2-.8,BT);for(const d of[-3.6,0,3.6]){const X=x+ux*l+uz*d,Z=zz-ux*d,g=H0(X,Z)-.4;b(l,d,g,.85,y-.6-g,.85,BT);const q=[[-.45,-.45],[.45,-.45],[.45,.45],[-.45,.45]];q.forEach((v,i)=>{const w=q[(i+1)%4];seg(X+v[0],Z+v[1],X+w[0],Z+w[1],g,y-.1,0)})}}
    // landhoofden, en leuningen waar je niet door kan
    for(const l of[1.2,L-1.2]){const y=D(l);b(l,0,y-3.2,2.2,2.8,B*2,BT)}
    for(const k of[-1,1]){const d=k*(B-.14),P=l=>[x+ux*l+uz*d,z+uz*l-ux*d];const s=seg(...P(0),...P(L),Math.min(brug.a,brug.b)-1.4,Math.max(brug.a,brug.b)+.42,0);s.brug=true;for(let l=0;l<=L;l+=.5){const[X,Z]=P(l);block[Math.floor((Z+wz)/NS)*gn+Math.floor((X+wx)/NS)]=1}}
    const m=new THREE.Mesh(G.geometry(),new THREE.MeshLambertMaterial({vertexColors:true}));m.castShadow=m.receiveShadow=true;scene.add(m)}
  const dash=tex(canvas(32,256,g=>{g.fillStyle='#fff';g.fillRect(0,0,32,136);g.globalCompositeOperation='destination-out';for(let i=0;i<260;i++)g.fillRect(rnd()*32,rnd()*140,1+rnd()*2,1+rnd()*3)}));dash.wrapT=THREE.RepeatWrapping;const mk=mat(dash,5);mk.alphaTest=.5;
  roads(walk,pave(1),420);roads(kerb,pave(2),160);roads(road,pave(3),900);roads(mark,mk,260);roads(rail,mat(railT,4),500);
  // ---- instanties
  const M=new THREE.Matrix4,qt=new THREE.Quaternion,Y=new THREE.Vector3(0,1,0),V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const inst=(g,m,list,cast=true)=>{if(!list.length)return;const o=new THREE.InstancedMesh(g,m,list.length);list.forEach((t,i)=>{M.compose(t.p,qt.setFromAxisAngle(Y,t.r||0),t.s||V(1,1,1));o.setMatrixAt(i,M);if(t.c)o.setColorAt(i,t.c);const w=t.own||t;if(w.parts)w.parts.push([o,i])});o.castShadow=cast;o.receiveShadow=true;o.matrixAutoUpdate=false;if(m.alphaTest)o.renderOrder=2;o.computeBoundingSphere();scene.add(o);return o};
  // per blok instantiëren, zodat wat buiten beeld valt niet getekend wordt
  const instC=(g,m,list,cast,far=1500,ud)=>{const by=new Map,cs=far>600?300:far>200?190:120;for(const t of list){const k=Math.floor(t.p.x/cs)+','+Math.floor(t.p.z/cs);by.has(k)?by.get(k).push(t):by.set(k,[t])}for(const l of by.values()){const o=near(inst(g,m,l,cast),far);if(ud)o.userData[ud]=true}};
  
  // bomen: echte bladeren op kaartjes, of kale wintertakken
  const groen=initGroen({scene,atlas:A.groen,schors:A.schors,H});for(let i=0;i<526;i++)rnd(); // zelfde toevalsreeks als vroeger, zodat straatmeubels op hun plaats blijven
  const trees=[];
  for(let i=0;i<W.trees.length;i+=3){const[x,z,h]=W.trees.slice(i,i+3);if(SPOOR.lijnen(W).some((l,k)=>{const q=SPOOR.zOp(l,x);return Math.abs(q-z)<4.2||k%2===0&&x>SPOOR.PX0-3&&x<SPOOR.PX1+3&&z>q&&z<q+11}))continue;if(A.gevelData.k&&[[125.7,468.7,182.1,461.7,5.5],[155.3,502.4,220.8,494,5.5],[160,91,202,94.5,9],[-102.3,150,-100.7,161,4.5]].some(([a,b,c,d,r])=>{const q=Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2)));return Math.hypot(x-a-(c-a)*q,z-b-(d-b)*q)<r}))continue;const y=H(x,z),r=rnd(),w=Math.min(h*.34,4.4)*(.85+rnd()*.3),t=.8+rnd()*.4,own={x,y,z,h,w:Math.max(1.2,w),blad:r>=.42,parts:[]};trees.push(own);pole(x,z,.3);
    const q=rnd()*6;let c=1;if(r>=.42&&r<.72)c=.85+rnd()*.35;
    // kale bomen, herfstkleuren, nog groene bomen en enkele sparren
    groen.boom(own,r<.3?5:r<.42?6:r<.52?2:r<.62?3:r<.72?4:h>5&&r>.93?7:r<.86?0:1,t*c,q)}
  groen.klaar();
  const AU=A.autos,SRT=['p3008','tucson','c4','a4','duster','tesla','sprinter','logan','punto','c4','p3008','tucson','duster','ducato','a4','tesla'];const lamps=[],cars=[],hedges=[],CC=['#c9ccd0','#16181b','#5f656b','#6d1519','#14284a','#e8e8e5','#33373c','#1d3027','#8d9298'].map(c=>new THREE.Color(c));
  for(const r of W.roads){if(!car.has(r.t))continue;let d=9,side=1;for(let i=0;i+3<r.p.length;i+=2){const[x,z,X,Z]=r.p.slice(i,i+4),L=Math.hypot(X-x,Z-z),ux=(X-x)/L,uz=(Z-z)/L;
    // voortuinhagen, met openingen ertussen
    if(/residential|tertiary|unclassified/.test(r.t))for(const s of[-1,1])for(let e=6;e<L-6;e+=9){if(rnd()<.45)continue;const o=(r.w/2+2.05)*s,at=(a,b)=>[x+ux*(e+a)-uz*(o+b*s),z+uz*(e+a)+ux*(o+b*s)];if([[-3,0],[0,0],[3,0],[-3,1.6],[0,1.6],[3,1.6],[0,3]].some(q=>blocked(...at(...q)))||W.roads.some(R=>R!==r&&car.has(R.t)&&R.p.some((v,j)=>j%2===0&&Math.hypot(v-at(0,0)[0],R.p[j+1]-at(0,0)[1])<9)))continue;
      const[px,pz]=at(0,0),h=.85+rnd()*.75,a=Math.atan2(-uz,ux),hk=new THREE.Color(.75+rnd()*.4,.8+rnd()*.35,.7+rnd()*.3);if([-3,0,3].some(q=>inPK(px+ux*q,pz+uz*q)))continue;hedges.push({p:V(px,H(px,pz)-.12,pz),r:a,s:V(1,h,1),c:hk});const k=(i,j)=>[px+ux*i*3-uz*j*.36,pz+uz*i*3+ux*j*.36],q=[k(-1,-1),k(1,-1),k(1,1),k(-1,1)],y=H(px,pz);q.forEach((p,n)=>seg(...p,...q[(n+1)%4],y-1,y+h,0));hedges.at(-1).q=q}
    for(;d<L;d+=7.5){side=rnd()<.5?1:-1;const lampSpot=rnd()<.22,o=(lampSpot?r.w/2+1.1:r.w/2+.2)*side,px=x+ux*d-uz*o,pz=z+uz*d+ux*o;if(blocked(px,pz))continue;
      if(lampSpot){lamps.push({p:V(px,H(px,pz),pz),r:Math.atan2(uz*side,-ux*side)+Math.PI,parts:[],paal:pole(px,pz,.12)})}
      else if(rnd()<.42&&!/primary|secondary/.test(r.t)&&d>7&&L-d>7){const a=Math.atan2(-uz,ux)+(rnd()<.5?Math.PI:0);const own={p:V(px,H(px,pz)+.1,pz),r:a,c:CC[rnd()*CC.length|0],parts:[],soort:SRT[cars.length*7%16]};own.L=AU.types[own.soort].L;if(own.soort==='ducato'&&cars.length%3)own.c=new THREE.Color('#e4e5e3');cars.push(own);const K=(i,j)=>[px+ux*i*own.L-uz*j*.88,pz+uz*i*own.L+ux*j*.88],q=[K(-1,-1),K(1,-1),K(1,1),K(-1,1)],y=H(px,pz);q.forEach((p,n)=>seg(...p,...q[(n+1)%4],y-1,y+(own.L>2.6?2.1:1.35),0,{car:own}));fill(q,.2)}}d-=L}}
  for(const[a,soort,kl]of[[-1.375,'ev6','#7d848b'],[1.375,'b03x','#1f3d2e']]){const[px,pz]=pk(a,0),L=AU.types[soort].L,own={p:V(px,H(px,pz)+.12,pz),r:Math.atan2(-PK.v[1],PK.v[0]),c:new THREE.Color(kl),parts:[],soort,L};cars.push(own);const y=H(px,pz),K=(i,j)=>{const[x,z]=pk(a+j*.92,i*L);return[x,z]},q=[K(-1,-1),K(1,-1),K(1,1),K(-1,1)];q.forEach((p,n)=>seg(...p,...q[(n+1)%4],y-1,y+1.35,0,{car:own}));fill(q,.2)}
  {const[px,pz]=pk(3.3,-2.6),g=document.createElement('canvas');g.width=g.height=128;const c=g.getContext('2d');c.fillStyle='#f4f4f2';c.fillRect(0,0,128,128);c.fillStyle='#0b4ea2';c.fillRect(5,5,118,118);c.fillStyle='#fff';c.font='800 104px Overpass,Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('P',64,70);const t=new THREE.CanvasTexture(g);t.colorSpace=THREE.SRGBColorSpace;const y=H(px,pz),b=new THREE.Mesh(new THREE.BoxGeometry(.6,.6,.03),[0,1,2,3,4,5].map(i=>new THREE.MeshLambertMaterial(i===4?{map:t}:{color:0x8d9296}))),m=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,2.6,8),new THREE.MeshLambertMaterial({color:0x8d9296}));b.position.set(px,y+2.35,pz);b.rotation.y=Math.atan2(PK.v[0],PK.v[1]);m.position.set(px-PK.v[0]*.04,y+1.3,pz-PK.v[1]*.04);scene.add(b,m);pole(px,pz,.06)}
  for(const h of hedges)fill(h.q,.1);
  { // haag: donkere kern met bladkaartjes
    for(let i=0;i<202;i++)rnd();groen.hagen(hedges,instC)}
  // auto's: modellen uit autos.js; stand volgens p en r
  {const M=new THREE.Matrix4,q=new THREE.Quaternion,e1=V(1,1,1);for(const c of cars){const e=c.e=AU.nieuw(c.soort,c.c);e.m.copy(M.compose(c.p,q.setFromAxisAngle(V(0,1,0),c.r),e1));c.parts.push([AU.deel(e),0])}}
  {
    // schaduwvlek onder de auto
    const sg=new THREE.PlaneGeometry(4.9,2.5);sg.rotateX(-Math.PI/2);instC(sg,new THREE.MeshBasicMaterial({map:tex(canvas(128,64,g=>{const q=g.createRadialGradient(32,32,8,32,32,32);q.addColorStop(0,'#000d');q.addColorStop(1,'#0000');g.scale(2,1);g.fillStyle=q;g.fillRect(0,0,64,64)})),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-12}),cars.map(c=>({p:c.p.clone().add(V(0,.05,0)),r:c.r,own:c})),false,120,'vast');
  }
  const lg=new THREE.CylinderGeometry(.045,.085,6.5,10);lg.translate(0,3.25,0);const grey=new THREE.MeshStandardMaterial({color:0x7d8488,roughness:.55,metalness:.6});instC(lg,grey,lamps,true,260);const ag=new THREE.BoxGeometry(1.3,.05,.06);ag.translate(.62,6.45,0);instC(ag,grey,lamps,false,200);const hd=new THREE.SphereGeometry(.3,12,6);hd.scale(1.2,.28,.55);hd.translate(1.35,6.44,0);instC(hd,grey,lamps,false,200);
  // ---- straatnaamborden op kruispunten
  const names=[...new Set(W.roads.map(r=>r.n).filter(Boolean))],SW=512,SHt=64,sc=canvas(1024,2048,g=>{g.textAlign='center';g.textBaseline='middle';names.forEach((n,i)=>{const x=(i%2)*SW,y=(i>>1)*SHt;g.fillStyle='#fff';g.fillRect(x,y,SW,SHt);g.fillStyle='#0a4a9e';g.fillRect(x+4,y+4,SW-8,SHt-8);g.fillStyle='#fff';g.font='700 36px Overpass,Arial,sans-serif';g.fillText(n.replace(/ \(.*\)/,''),x+SW/2,y+SHt/2+3,SW-30)})});
  const nodes=new Map;for(const r of W.roads){if(!r.n||!car.has(r.t))continue;for(let i=0;i<r.p.length;i+=2){const k=Math.round(r.p[i]*2)+','+Math.round(r.p[i+1]*2),j=i+2<r.p.length?i+2:i-2;if(!nodes.has(k))nodes.set(k,new Map);nodes.get(k).set(r.n,{x:r.p[i],z:r.p[i+1],a:Math.atan2(r.p[j+1]-r.p[i+1],r.p[j]-r.p[i]),w:r.w})}}
  const sg=new Geo,sp=[];for(const n of nodes.values()){if(n.size<2)continue;const l=[...n],o=l[0][1];let q=null;for(let k=0;k<8&&!q;k++){const a=o.a+Math.PI/4+k*Math.PI/4,x=o.x+Math.cos(a)*(o.w*.5+3.2),z=o.z+Math.sin(a)*(o.w*.5+3.2);if(!blocked(x,z))q=[x,z]}if(!q)continue;const y=H(...q);sp.push({p:V(q[0],y,q[1]),s:V(.7,.46,.7)});pole(...q,.08);
    l.slice(0,3).forEach(([nm,e],i)=>{const k=names.indexOf(nm),u=(k%2)/2,v=1-(k>>1)/32,C=Math.cos(e.a)*.95,S=Math.sin(e.a)*.95,yy=y+2.75-i*.32;for(const s of[1,-1]){const ox=-Math.sin(e.a)*.06*s,oz=Math.cos(e.a)*.06*s,A=[q[0]-C*s+ox,yy,q[1]-S*s+oz],B=[q[0]+C*s+ox,yy,q[1]+S*s+oz],h=.27;sg.quad(A,B,[B[0],yy+h,B[2]],[A[0],yy+h,A[2]],[u,v-1/32],[u+.5,v-1/32],[u+.5,v],[u,v],[1,1,1])}})}
  add(sg.geometry(),new THREE.MeshLambertMaterial({map:tex(sc),vertexColors:true}),true,false);instC(lg,grey,sp,false,160);
  const leven=A.straat?streetLife({vloer,scene,S:A.straat,W,H,blocked,pole,seg,fill,instC,near,add,V,car,lamps}):null;
  // ---- vragen aan de wereld
  const cull=(x,z,k=1)=>{for(const l of lod)l.o.visible=Math.hypot(l.x-x,l.z-z)<l.d*(l.d>500?Math.max(k,.8):k)};
  let rid=0;
  const hit={t:0,nx:0,ny:0,nz:0};
  // straal door muren en grond; geeft afstand (of max) terug en vult `hit`
  const ray=(x,y,z,dx,dy,dz,max)=>{
    rid++;let best=max;hit.s=null;hit.ny=0;hit.nx=hit.nz=0;const h=Math.hypot(dx,dz);
    for(let t=0;t<best;t+=1.2){if(y+dy*t<H(x+dx*t,z+dz*t,y+dy*t)){let a=Math.max(0,t-1.2),b=t;for(let i=0;i<7;i++){const m=(a+b)/2;y+dy*m<H(x+dx*m,z+dz*m,y+dy*m)?b=m:a=m}best=a;hit.s=null;hit.nx=hit.nz=0;hit.ny=1;break}}
    if(h>1e-4){let i=Math.floor((x+wx)/CS),j=Math.floor((z+wz)/CS);const si=dx>0?1:-1,sj=dz>0?1:-1;let ti=dx?((i+(dx>0))*CS-wx-x)/dx:1e9,tj=dz?((j+(dz>0))*CS-wz-z)/dz:1e9;const di=Math.abs(CS/dx),dj=Math.abs(CS/dz);
      for(let t=0;t<best;){if(i<0||j<0||i>=cn||j>=cm)break;for(const s of cells[j*cn+i]){if(s.pole||s.off||s.id===rid)continue;s.id=rid;const ex=s.x2-s.x1,ez=s.z2-s.z1,d=dx*ez-dz*ex;if(Math.abs(d)<1e-9)continue;const ax=s.x1-x,az=s.z1-z,k=(ax*ez-az*ex)/d,u=(ax*dz-az*dx)/d;if(k>0&&k<best&&u>=0&&u<=1){const yy=y+dy*k;if(yy>s.y0&&yy<s.y1){best=k;hit.s=s;const l=Math.hypot(ex,ez),f=d>0?1:-1;hit.nx=-ez/l*f;hit.nz=ex/l*f;hit.ny=0}}}
        if(ti<tj){t=ti;ti+=di;i+=si}else{t=tj;tj+=dj;j+=sj}}}
    hit.t=best;return best};
  // duw een cirkel uit muren
  const push=(o,r)=>{for(let k=0;k<2;k++){const i0=Math.floor((o.x-r+wx)/CS),i1=Math.floor((o.x+r+wx)/CS),j0=Math.floor((o.z-r+wz)/CS),j1=Math.floor((o.z+r+wz)/CS);
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){if(i<0||j<0||i>=cn||j>=cm)continue;for(const s of cells[j*cn+i]){if(s.off)continue;let px,pz,R=r;if(s.pole){px=s.x;pz=s.z;R+=s.r}else{if(o.y>s.y1||s.brug&&o.y<s.y0-1.5)continue;const ex=s.x2-s.x1,ez=s.z2-s.z1,t=Math.min(1,Math.max(0,((o.x-s.x1)*ex+(o.z-s.z1)*ez)/(ex*ex+ez*ez||1)));px=s.x1+ex*t;pz=s.z1+ez*t}const dx=o.x-px,dz=o.z-pz,d=Math.hypot(dx,dz);if(d<R&&d>1e-5){o.x=px+dx/d*R;o.z=pz+dz/d*R}}}}
    o.x=Math.min(bw-wx-6,Math.max(6-wx,o.x));o.z=Math.min(bh-wz-6,Math.max(6-wz,o.z))};
  // looproute: afstandsveld rond de speler
  const RN=75,FN=RN*2+1,q=new Int32Array(FN*FN),NB=[1,-1,0,0],NC=[0,0,1,-1];
  const mkField=ring=>{const field=new Int16Array(FN*FN).fill(-1),reach=[],mid=[];let fi=0,fj=0;
    const flow=(x,z)=>{fi=Math.floor((x+wx)/NS)-RN;fj=Math.floor((z+wz)/NS)-RN;field.fill(-1);reach.length=mid.length=0;let a=0,b=0;const s=RN*FN+RN;field[s]=0;q[b++]=s;
      while(a<b){const c=q[a++],i=c%FN,j=c/FN|0,d=field[c]+1;if(ring){if(d>24)reach.push(c);else if(d>7&&d<13)mid.push(c)}for(let k=0;k<4;k++){const u=i+NB[k],v=j+NC[k];if(u<0||v<0||u>=FN||v>=FN)continue;const n=v*FN+u;if(field[n]>=0)continue;const I=u+fi,J=v+fj;if(I<4||J<4||I>=gn-4||J>=gm-4||block[J*gn+I])continue;field[n]=d;q[b++]=n}}};
    const fieldAt=(x,z)=>{const i=Math.floor((x+wx)/NS)-fi,j=Math.floor((z+wz)/NS)-fj;return i<0||j<0||i>=FN||j>=FN?-1:field[j*FN+i]};
    const step=(x,z)=>{const i=Math.floor((x+wx)/NS)-fi,j=Math.floor((z+wz)/NS)-fj;let b=1e9,r=null;const f=(u,v)=>u<0||v<0||u>=FN||v>=FN?-1:field[v*FN+u];
      for(let a=-1;a<2;a++)for(let c=-1;c<2;c++){if(!a&&!c)continue;const d=f(i+a,j+c);if(d<0||a&&c&&(f(i+a,j)<0||f(i,j+c)<0))continue;const w=d+(a&&c?.4:0);if(w<b){b=w;r=[(i+a+fi+.5)*NS-wx-x,(j+c+fj+.5)*NS-wz-z]}}return r};
    const pos=c=>[(c%FN+fi+.5)*NS-wx,((c/FN|0)+fj+.5)*NS-wz];
    // bereikbare plek op 12 à 18 m van de speler, in de gevraagde richting
    const ringCell=a=>{let b=.2,r=null;const X=Math.cos(a),Z=Math.sin(a);for(const c of mid){const u=c%FN-RN,v=(c/FN|0)-RN,w=(u*X+v*Z)/(Math.hypot(u,v)||1);if(w>b){b=w;r=c}}return r===null?null:pos(r)};
    return{flow,fieldAt,step,reach,pos,ringCell}};
  const mainF=mkField(true),{flow,fieldAt,step,reach,ringCell}=mainF;
  const spot=()=>reach.length?mainF.pos(reach[reach.length*(.25+rnd()*.75)|0]):null;
  // dichtstbijzijnde straat
  const street=(x,z)=>{let b=14,n='';for(const r of W.roads)if(r.n)for(let i=0;i+3<r.p.length;i+=2){const ex=r.p[i+2]-r.p[i],ez=r.p[i+3]-r.p[i+1],t=Math.min(1,Math.max(0,((x-r.p[i])*ex+(z-r.p[i+1])*ez)/(ex*ex+ez*ez||1))),d=Math.hypot(x-r.p[i]-ex*t,z-r.p[i+1]-ez*t);if(d<b){b=d;n=r.n}}return n.replace(/ \(.*\)/,'')};
  const onRoad=(x,z)=>{let b=1e9,o=null;for(const r of W.roads)if(car.has(r.t))for(let i=0;i+3<r.p.length;i+=2){const mx=(r.p[i]+r.p[i+2])/2,mz=(r.p[i+1]+r.p[i+3])/2,L=Math.hypot(r.p[i]-r.p[i+2],r.p[i+1]-r.p[i+3]),d=Math.hypot(mx-x,mz-z);if(L>8&&d<b&&!blocked(mx,mz)){b=d;o={x:mx,z:mz,a:Math.atan2(-(r.p[i+2]-r.p[i]),-(r.p[i+3]-r.p[i+1]))}}}return o};
  // zachte grond? 0 = weg of verharding, 1 = gras of aarde (zelfde kleurproef als in de grondshader)
  const zacht=(()=>{const n=768,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(A.ground,0,0,n,n);const d=g.getImageData(0,0,n,n).data,l=v=>(v/255)**2.2;return(x,z)=>{if(vloer(x,z))return 0;const i=Math.floor((x-W.x0)/W.bw*n),j=Math.floor((z-W.z0)/W.bh*n);if(i<0||j<0||i>=n||j>=n)return 1;const k=(j*n+i)*4,R=l(d[k]),G=l(d[k+1]),B=l(d[k+2]);if(G-R*.55-B*.55>.004)return 1;const m=Math.max(R,G,B);return(m-Math.min(R,G,B))/Math.max(m,.02)>.32?1:0}})();
  return{set kamer(v){kamer=v},spoorY,zacht,groen,hedges,autos:AU,trees,lamps,puin,puinWeg,opPuin,gevelData:A.gevelData,leven,hallen,bmats,bmesh,fm,segs,ruit:{mask:mask.image,fotos},seg,segs,pole,cars,bins:leven?leven.bins:[],panes:leven?leven.panes:[],H,vloer,ray,hit,push,flow,fieldAt,step,ringCell,field:r=>mkField(!!r),spot,street,onRoad,blocked,wx,wz,bw,bh,binnen,cull,skyTex,skyOff,COMMON,U,stats:{segs:segs.length,cars:cars.length,lamps:lamps.length,signs:sp.length,hedges:hedges.length}};
}
