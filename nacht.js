// Nacht: maan en sterren, lantaarns die de straat echt verlichten, ramen met licht, koplampen, zwaailichten en een zaklamp.
// Al het lamplicht zit in één kaart van heel Herent (sterkte + grondhoogte), dus honderden lantaarns kosten maar één opzoeking per pixel.
function initNacht(E){
  const{W,P,world,scene,vs,cam,fx}=E,{H,wx,wz,bw,bh,lamps}=world,S=1.5,w=Math.ceil(bw/S),h=Math.ceil(bh/S),hf=THREE.DataUtils.toHalfFloat,V=THREE.Vector3,kl=(a,b,x)=>Math.min(b,Math.max(a,x));
  const NL=4,data=new Uint16Array(w*h*2),som=new Float32Array(w*h),kaart=new THREE.DataTexture(data,w,h,THREE.RGFormat,THREE.HalfFloatType);kaart.minFilter=kaart.magFilter=THREE.LinearFilter;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)data[(j*w+i)*2+1]=hf(H((i+.5)*S-wx,(j+.5)*S-wz));
  const lijst=()=>Array.from({length:NL},()=>new THREE.Vector4),U={nk:world.U.nk,lmT:{value:kaart},lmS:{value:new THREE.Vector2(1/(w*S),1/(h*S))},lmH:{value:new THREE.Vector2(wx,wz)},lmA:{value:0},zl:{value:0},wM:{value:cam.matrixWorld},dP:{value:lijst()},dD:{value:lijst()},dC:{value:lijst()},dN:{value:0}};
  let telt=-1;
  function maakKaart(){const n=lamps.reduce((s,l)=>s+(l.stuk||l.om?1:0),0);if(n===telt)return;telt=n;som.fill(0);const r=15;
    for(const l of lamps){if(l.stuk||l.om)continue;const x=(l.p.x+Math.cos(l.r)*1.35+wx)/S-.5,z=(l.p.z-Math.sin(l.r)*1.35+wz)/S-.5;for(let j=Math.max(0,Math.ceil(z-r));j<=Math.min(h-1,z+r);j++)for(let i=Math.max(0,Math.ceil(x-r));i<=Math.min(w-1,x+r);i++){const q=((i-x)**2+(j-z)**2)*S*S,f=1-q/(r*r*S*S);if(f>0)som[j*w+i]+=Math.pow(41/(41+q),1.35)*f}}
    for(let k=0;k<w*h;k++)data[k*2]=hf(Math.min(2.2,som[k]));kaart.needsUpdate=true}
  maakKaart();
  // komt in elk verlicht materiaal, via weer.js
  const pars=`uniform float nk,lmA,zl;uniform sampler2D lmT;uniform vec2 lmS,lmH;uniform mat4 wM;uniform vec4 dP[${NL}],dD[${NL}],dC[${NL}];uniform int dN;\n`;
  const code=`if(nk+lmA>.01){vec3 wq=(wM*vec4(-vViewPosition,1.)).xyz,wn=(wM*vec4(normal,0.)).xyz,ir=vec3(0.);
    if(lmA>.01){vec2 lm=texture2D(lmT,(wq.xz+lmH)*lmS).rg;float hy=wq.y-lm.g;ir+=vec3(1.,.66,.33)*4.2*lmA*lm.r*(hy<6.2?1.:exp(-(hy-6.2)*.9))*(.42+.58*max(wn.y,0.));}
    if(zl>.01){float d=length(vViewPosition),ca=vViewPosition.z/d;if(ca>.8)ir+=vec3(.93,.97,1.)*zl*(smoothstep(.83,.97,ca)*.35+smoothstep(.945,.99,ca))*max(dot(normal,vViewPosition/d),0.)*26./(5.+d*d*.032);}
    for(int i=0;i<${NL};i++){if(i>=dN)break;vec3 L=dP[i].xyz-wq;float q=dot(L,L);if(q>=dP[i].w)continue;L*=inversesqrt(q+1e-4);float c=dD[i].w<-.5?1.:smoothstep(dD[i].w,mix(dD[i].w,1.,.7),dot(-L,dD[i].xyz)),e=1.-q/dP[i].w;ir+=dC[i].rgb*c*(max(dot(wn,L),0.)*.85+.15)*e*e/(1.+q*dC[i].w);}
    reflectedLight.directDiffuse+=ir*BRDF_Lambert(material.diffuseColor);__SPEC__}\n`;
  // ---- koplampen, achterlichten: puntjes licht op de wagens
  const MP=60,pp=new Float32Array(MP*3),pc=new Float32Array(MP*3),pg=new THREE.BufferGeometry;pg.setAttribute('position',new THREE.BufferAttribute(pp,3).setUsage(THREE.DynamicDrawUsage));pg.setAttribute('color',new THREE.BufferAttribute(pc,3).setUsage(THREE.DynamicDrawUsage));
  const gT=tex(canvas(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.18,'#ffffffaa');q.addColorStop(.5,'#ffffff22');q.addColorStop(1,'#ffffff00');g.fillStyle=q;g.fillRect(0,0,64,64)})),pt=new THREE.Points(pg,new THREE.PointsMaterial({map:gT,size:1.15,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));pt.frustumCulled=false;pt.visible=false;scene.add(pt);
  let n=0,doel=0,keuze='wissel',plan=0,lamp=true,t=0;const extra=[],std=[];
  for(const s of[scene,vs])s.traverse(o=>{for(const m of[].concat(o.material||[]))if(m.isMeshStandardMaterial&&!std.some(q=>q[0]===m))std.push([m,m.envMapIntensity])});
  const vl=vs.children.filter(o=>o.isLight).map(o=>[o,o.intensity,o.color.clone()]),K=W.poi.kerk,kg=H(K[1],K[2]);
  const ZON=new THREE.Color(0xffe0b8),ROOD=new THREE.Color(0xff8a48),MAAN=new THREE.Color(0x8fb0ff),LD=new THREE.Color(0xc4d4ea),LN=new THREE.Color(0x4a639c),GD=new THREE.Color(0x8c7c68),GN=new THREE.Color(0x1a2030),MIST=new THREE.Color(0x0b111f),zon=new THREE.Color,luchtk=new THREE.Color,grond=new THREE.Color;
  function lichten(){const L=[];const add=(x,y,z,r,c,k,dx,dy,dz,co)=>{const d=Math.hypot(x-cam.position.x,z-cam.position.z);if(d<r+110)L.push([d-Math.min(r*.5,14),x,y,z,r*r,dx||0,dy||0,dz||0,co===undefined?-1:co,c,k])};let q=0;
    const punt=(x,y,z,r,g,b)=>{if(q<MP){pp.set([x,y,z],q*3);pc.set([r*n,g*n,b*n],q*3);q++}};
    const wagen=(x,y,z,c,s,l,b,hy,eigen)=>{for(const u of[1,-1]){punt(x+c*l-s*b*u,y+hy,z+s*l+c*b*u,1,.95,.82);punt(x-c*l-s*b*u,y+hy+.1,z-s*l+c*b*u,.75,.04,.02)}add(x+c*(l+.1),y+hy+.15,z+s*(l+.1),38,[14,13,11],.02,c*.985,-.17,s*.985,.8);if(eigen&&L.length)L[L.length-1][0]=-999};
    for(const o of E.verkeer.VT){if(o.wrak||!o.g.visible)continue;const c=Math.cos(o.yaw),s=-Math.sin(o.yaw);if(!o.speler)wagen(o.x,o.y,o.z,c,s,o.L,o.B*.72,o.L>3?.85:.62);if(o.sir){const f=(o.t*2.4)%1;add(o.x,o.y+o.hoog+.5,o.z,24,(f*8%1)<.62?[.5,1.3,6.5]:[.05,.1,.6],.03)}}
    const a=E.auto;if(a)wagen(a.p.x,a.p.y,a.p.z,Math.cos(a.r),-Math.sin(a.r),a.L||2.1,.66,.62,true);
    const e=E.verkeer.heli;if(e.bm.visible)add(e.tx,H(e.tx,e.tz)+9,e.tz,13,[5,5.6,6.6],.012,0,-1,0,.86);
    for(const[dx,dz]of[[20,14],[-16,20]])add(K[1]+dx,kg+1,K[2]+dz,52,[7,4.9,2.7],.006,-dx/36,.76,-dz/36,.45);
    for(const x of extra)add(...x);
    L.sort((p,q)=>p[0]-q[0]);const m=Math.min(NL,L.length);for(let i=0;i<m;i++){const o=L[i];U.dP.value[i].set(o[1],o[2],o[3],o[4]);U.dD.value[i].set(o[5],o[6],o[7],o[8]);U.dC.value[i].set(o[9][0]*n,o[9][1]*n,o[9][2]*n,o[10])}U.dN.value=m;pg.setDrawRange(0,q);pg.attributes.position.needsUpdate=pg.attributes.color.needsUpdate=true}
  const lokaal=()=>{const i=kl(0,w-1,(P.x+wx)/S|0),j=kl(0,h-1,(P.z+wz)/S|0);return som[j*w+i]};
  // n: 0 = late namiddag, 1 = nacht; daartussen gaat de zon onder
  function stand(){const a=kl(0,1,n*2),b=kl(0,1,n*2-1);zon.copy(ZON).lerp(ROOD,a).lerp(MAAN,b);luchtk.copy(LD).lerp(LN,n);grond.copy(GD).lerp(GN,n);return{zon,lucht:luchtk,grond,mist:MIST,zi:n<.5?1-.72*a:.28-.05*b,hi:1-.57*n}}
  function update(dt){t+=dt;n+=kl(-dt/16,dt/16,doel-n);toon()}
  let kt=0;
  function toon(){U.nk.value=n;U.lmA.value=Math.max(kl(0,1,(n-.35)*3),E.storm());U.zl.value=E.auto&&!E.auto.tank||!lamp?0:kl(0,1,(n-.5)*3);pt.visible=n>.2;if(n>.01)lichten();else U.dN.value=0;if(U.lmA.value>0&&--kt<0){kt=20;maakKaart()}
    for(const[m,i]of std)m.envMapIntensity=i*(1-.85*n);const l=lokaal()*U.lmA.value;for(const[o,i,c]of vl){o.intensity=i*(1-.74*n+n*l*.4);o.color.copy(c).lerp(n>.5&&l>.3?ROOD:MAAN,n*.35)}fx.nacht.value=n}
  const kies=()=>{doel=keuze==='wissel'?plan:keuze==='nacht'?1:0};
  return{U,pars,code,stand,update,toon,extra,som,get n(){return n},get keuze(){return keuze},zaklamp(){lamp=!lamp;return lamp},meteen(){n=doel;toon()},
    kies(k){keuze=k;kies()},zet(v){plan=v;kies()},golf(g){plan=(g-1)%4>1?1:0;kies()}}}
