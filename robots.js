// Robots: modellen met gewrichten, beweging en gedrag.
// Elk onderdeel (scheen, romp, kop…) is één InstancedMesh voor alle robots samen, dus twintig robots kosten evenveel tekenopdrachten als één.
const mergeGeo=(list,extra)=>{ // [{g,m(atrix),c(olor),gl}] → één geometrie zonder index
  let n=0;const L=list.map(o=>{const g=(o.g.index?o.g.toNonIndexed():o.g.clone()).applyMatrix4(o.m);n+=g.attributes.position.count;return{...o,g}}),p=new Float32Array(n*3),q=new Float32Array(n*3),u=new Float32Array(n*2),c=new Float32Array(n*3),e=new Float32Array(n);let k=0;
  for(const o of L){const a=o.g.attributes,m=a.position.count;p.set(a.position.array,k*3);q.set(a.normal.array,k*3);if(a.uv)u.set(a.uv.array,k*2);for(let i=0;i<m;i++){c.set([o.c.r,o.c.g,o.c.b],(k+i)*3);e[k+i]=+o.gl||0}k+=m;o.g.dispose()}
  const g=new THREE.BufferGeometry,A=(s,a,z)=>g.setAttribute(s,new THREE.BufferAttribute(a,z));A('position',p,3);A('normal',q,3);A('uv',u,2);if(extra){A('color',c,3);A('gl',e,1)}return g};
const collect=(root,glowSet,verf)=>{const L=[];root.updateMatrixWorld(true);root.traverse(o=>{if(o.isMesh)L.push({g:o.geometry,m:o.matrixWorld,c:o.material.color,gl:glowSet.includes(o.material)?1:verf===o.material?-1:0,mat:o.material})});return L};

function initBots(E){
  const{P,scene,world,bots,shots,wear,mats:{dark,steel,blue,red,white,glow},cy,ouch,bp,nz,burst,SPARK,fx}=E,R=Math.random,TAU=Math.PI*2;
  // hoekige platen met één schuine rand: weinig driehoeken, toch glans op de randen
  const pc={},plate=(w,h,d)=>{const k=[w,h,d].join();if(pc[k])return pc[k];const b=Math.min(w,h,d)*.18,x=w/2-b,y=h/2-b,c=Math.min(x,y)*.35,s=new THREE.Shape([[-x+c,-y],[x-c,-y],[x,-y+c],[x,y-c],[x-c,y],[-x+c,y],[-x,y-c],[-x,-y+c]].map(p=>new THREE.Vector2(...p))),g=new THREE.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:1});g.translate(0,0,-(d-2*b)/2);return pc[k]=g};
  const bx=(g,m,w,h,d,x,y,z,rx=0,ry=0,rz=0)=>{const o=new THREE.Mesh(plate(w,h,d),m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);g.add(o);return o};
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,map:wear,roughness:.5,metalness:.55});
  const slang=(g,p,r=.016)=>g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q=>new THREE.Vector3(...q))),7,r,5),dark)),bout=(g,x,y,z,ax='z')=>cy(g,steel,.014,.014,.014,x,y,z,ax);
  mat.onBeforeCompile=s=>{s.vertexShader='attribute float gl;attribute vec2 st;attribute vec4 tn;varying float vG;varying vec2 vS;varying vec4 vT;varying vec3 vO;varying vec3 vN2;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvG=gl;vS=st;vT=tn;vO=position*length(instanceMatrix[0].xyz);vN2=normal;');
    s.fragmentShader=`varying float vG;varying vec2 vS;varying vec4 vT;varying vec3 vO;varying vec3 vN2;float slijt,vuil;
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+1.),f.x),f.y),f.z);}
`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
{float pa=step(vG,-.5);vec3 q=vO+vT.w*7.;float a=n3(q*9.),b=n3(q*34.),c=n3(q*vec3(46.,5.,46.));
 diffuseColor.rgb=mix(diffuseColor.rgb,vT.rgb*(.82+.36*a)*texture2D(map,vMapUv).rgb,pa);
 vec3 g=abs(fract(vO/vec3(.31,.27,.31)+vT.w)-.5)*vec3(.31,.27,.31),w=step(abs(vN2),vec3(.6));float fw=max(length(fwidth(vO)),.0008);vec3 l=(1.-smoothstep(vec3(.003),vec3(.003+fw*1.5),g))*w;float naad=max(l.x,max(l.y,l.z))*pa*clamp(.012/fw,0.,1.);
 slijt=smoothstep(.62,.72,a*.62+b*.46)*pa;vuil=smoothstep(.45,.95,a*.35+c*.75)*(1.-vG*vG*step(0.,vG));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.32,.3),slijt*.85);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.075,.055,.038),vuil*.6);diffuseColor.rgb*=1.-naad*.78;}
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.93,.85),clamp(vS.x,0.,1.)*.75);`).replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(roughness-slijt*.2+vuil*.35,.2,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=clamp(metalness+slijt*.4-vuil*.4-step(vG,-.5)*(1.-slijt)*.25,0.,1.);').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=max(vG,0.)*vec3(1.,.2,.05)*(1.1+vS.y*5.)+vS.x*vec3(.5,.3,.15);')};
  const Geel=new THREE.MeshStandardMaterial({color:0xd9a312});
  // ---- onderdelen
  const kinds={},part=(name,cap,fn,verf=red)=>{const g=new THREE.Group;fn(g);const geo=mergeGeo(collect(g,[glow],verf),true),tn=new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4),st=new THREE.InstancedBufferAttribute(new Float32Array(cap*2),2);st.setUsage(THREE.DynamicDrawUsage);geo.setAttribute('st',st);tn.setUsage(THREE.DynamicDrawUsage);geo.setAttribute('tn',tn);
    const o=new THREE.InstancedMesh(geo,mat,cap);o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);o.frustumCulled=false;o.castShadow=o.receiveShadow=true;o.matrixAutoUpdate=false;o.count=0;o.visible=false;scene.add(o);kinds[name]={o,st,tn,n:0,cap}};
  for(const[t,m,m2,cap]of[['loper',white,blue,58],['reus',red,dark,14],['kolos',red,dark,6]]){const big=t!=='loper',kolos=t==='kolos',deel=part,part_=(n,c,f)=>deel(n,c,f,m);{const part=part_;
    part(t+'bekken',cap,g=>{bx(g,dark,.3,.17,.24,0,0,0);bx(g,m,.2,.16,.07,0,-.02,-.13);for(const s of[-1,1])cy(g,steel,.075,.075,.1,s*.17,-.02,0,'x')});
    part(t+'romp',cap,g=>{cy(g,dark,.11,.13,.2,0,.07,0);for(let i=0;i<3;i++)cy(g,steel,.135,.135,.02,0,.02+i*.055,0);bx(g,m,.54,.34,.34,0,.36,0);bx(g,m,.42,.2,.3,0,.18,-.01);bx(g,m2,.36,.2,.05,0,.38,-.17);cy(g,glow,.055,.055,.04,0,.38,-.19,'z');bx(g,m,.2,.07,.32,-.17,.545,0,0,0,.22);bx(g,m,.2,.07,.32,.17,.545,0,0,0,-.22);
      bx(g,dark,.38,.4,.15,0,.34,.22);for(const s of[-1,1]){cy(g,steel,.045,.055,.3,s*.11,.3,.31);cy(g,dark,.05,.05,.03,s*.11,.46,.31);for(let k=0;k<3;k++)bx(g,dark,.1,.014,.02,s*.17,.27+k*.035,-.175);cy(g,steel,.018,.018,.2,s*.12,.08,-.09);slang(g,[[s*.13,.5,.24],[s*.2,.6,.2],[s*.13,.62,.06],[s*.06,.55,.02]]);slang(g,[[s*.16,.2,.26],[s*.27,.25,.2],[s*.3,.4,.1]],.02);for(const y of[.25,.48])bout(g,s*.2,y,-.176);bx(g,m,.1,.16,.3,s*.275,.32,0,0,0,s*.1)}bx(g,dark,.3,.03,.06,0,.21,-.165);bx(g,steel,.09,.05,.03,-.14,.47,-.18);cy(g,dark,.03,.03,.03,.15,.47,-.18,'z');
      if(big)for(const s of[-1,1]){cy(g,dark,.075,.075,.5,s*.27,.72,.02,'z');cy(g,steel,.085,.085,.08,s*.27,.72,-.22,'z');cy(g,glow,.05,.05,.02,s*.27,.72,-.265,'z')}
      if(kolos){for(const s of[-1,1]){bx(g,m,.28,.24,.34,s*.4,.78,.06);for(let i=0;i<6;i++){const X=s*.4+(i%3-1)*.08,Y=.78+(i<3?.055:-.055);cy(g,dark,.034,.034,.05,X,Y,-.115,'z');cy(g,steel,.022,.006,.05,X,Y,-.13,'z').rotation.x=-Math.PI/2}cy(g,steel,.035,.04,.34,s*.09,.68,.33);cy(g,dark,.042,.042,.05,s*.09,.85,.33);for(let i=0;i<4;i++)bx(g,i%2?dark:Geel,.06,.05,.02,s*(.04+i*.055),.265,-.185,0,0,.3)}for(let i=0;i<5;i++)bx(g,steel,.16,.012,.02,0,.2+i*.07,.42);cy(g,glow,.035,.035,.02,-.2,.5,-.185,'z');cy(g,glow,.035,.035,.02,.2,.5,-.185,'z')}});
    part(t+'kop',cap,g=>{cy(g,dark,.06,.08,.12,0,.03,0);bx(g,m,.3,.24,.3,0,.2,0);bx(g,m,.22,.07,.26,0,.335,.01);bx(g,dark,.31,.09,.08,0,.21,-.13);cy(g,steel,.052,.052,.05,-.06,.215,-.165,'z');cy(g,glow,.036,.036,.02,-.06,.215,-.192,'z');cy(g,steel,.034,.034,.05,.05,.235,-.165,'z');cy(g,glow,.02,.02,.02,.05,.235,-.191,'z');cy(g,steel,.026,.026,.04,.105,.19,-.165,'z');cy(g,glow,.013,.013,.02,.105,.19,-.187,'z');for(const s of[-1,1]){bx(g,m,.05,.15,.14,s*.15,.13,-.1,0,0,s*.12);bout(g,s*.1,.3,-.152);slang(g,[[s*.1,.1,.12],[s*.13,0,.1],[s*.07,-.05,.05]],.013)}for(let i=0;i<3;i++)bx(g,steel,.1,.008,.02,0,.095+i*.018,-.165);bx(g,m,.2,.05,.06,0,.285,-.15,.4);bx(g,dark,.16,.07,.05,0,.11,-.14);for(const s of[-1,1])cy(g,steel,.045,.045,.05,s*.16,.2,.02,'x');cy(g,dark,.008,.008,.24,.13,.42,.08);if(big)for(const s of[-1,1])bx(g,dark,.05,.24,.07,s*.15,.42,-.02,-.5,0,s*-.35)});
    part(t+'bovenarm',cap*2,g=>{bx(g,m,.17,.17,.24,0,.02,0);bx(g,m2,.175,.045,.2,0,.09,0);cy(g,steel,.05,.05,.2,0,0,0,'x');bx(g,dark,.09,.26,.1,0,-.15,0);cy(g,steel,.055,.055,.12,0,-.29,0,'x')});
    part(t+'onderarm',cap*2,g=>{bx(g,m,.13,.26,.14,0,-.15,0);bx(g,dark,.1,.1,.1,0,-.3,0);cy(g,dark,.035,.035,.24,0,-.42,0);cy(g,steel,.045,.045,.05,0,-.36,0);cy(g,dark,.048,.04,.05,0,-.54,0);cy(g,glow,.02,.02,.012,0,-.567,0);bx(g,dark,.06,.13,.05,0,-.2,.09);for(const s of[-1,1])cy(g,steel,.014,.014,.2,s*.045,-.4,-.03);bx(g,steel,.03,.03,.16,0,-.33,.06);slang(g,[[-.06,-.05,.05],[-.1,-.18,.07],[-.05,-.32,.05]],.014);bout(g,.03,-.06,-.076);bout(g,-.03,-.22,-.076);cy(g,steel,.012,.012,.24,.05,-.24,.06)});
    part(t+'dij',cap*2,g=>{bx(g,dark,.11,.4,.12,0,-.21,0);bx(g,m,.15,.28,.17,0,-.18,-.01);cy(g,steel,.065,.065,.15,0,-.44,0,'x');cy(g,steel,.016,.016,.3,0,-.26,.085)});
    part(t+'scheen',cap*2,g=>{bx(g,dark,.09,.36,.1,0,-.2,.01);bx(g,m,.14,.3,.15,0,-.19,-.02);bx(g,m,.12,.08,.06,0,.0,-.08);cy(g,steel,.014,.014,.22,0,-.2,.075);bx(g,dark,.16,.07,.32,0,-.42,-.06);bx(g,steel,.15,.045,.07,0,-.42,-.2);bx(g,m,.13,.07,.1,0,-.36,-.1,.35);for(const s of[-1,1]){cy(g,steel,.03,.03,.03,s*.075,-.38,.03,'x');bout(g,s*.045,-.1,-.1);bout(g,s*.045,-.3,-.1)}slang(g,[[.06,-.02,.06],[.085,-.18,.08],[.06,-.36,.05]],.012)})}}
  part('drone',58,g=>{const b=new THREE.Mesh(new THREE.SphereGeometry(.26,14,9),white);b.scale.set(1,.62,1.15);g.add(b);bx(g,blue,.3,.05,.4,0,.13,.02);cy(g,dark,.13,.13,.08,0,-.02,-.25,'z');cy(g,glow,.085,.085,.05,0,-.02,-.29,'z');cy(g,steel,.14,.14,.02,0,-.02,-.27,'z');for(const r of[.785,-.785])bx(g,dark,1.12,.045,.07,0,.07,0,0,r);for(const[x,z]of[[1,1],[1,-1],[-1,1],[-1,-1]]){cy(g,blue,.05,.06,.12,x*.39,.1,z*.39);const t=new THREE.Mesh(new THREE.TorusGeometry(.25,.014,5,18),dark);t.rotation.x=Math.PI/2;t.position.set(x*.39,.15,z*.39);g.add(t)}cy(g,dark,.03,.03,.26,0,-.2,-.16,'z');cy(g,steel,.05,.05,.12,0,-.18,-.04,'z');for(const s of[-1,1])bx(g,steel,.03,.16,.03,s*.16,-.2,.08);cy(g,steel,.03,.03,.05,.12,.03,-.26,'z');cy(g,dark,.006,.006,.2,-.1,.24,.16);slang(g,[[.1,-.1,.1],[.06,-.2,.06],[0,-.2,-.02]],.012)},white);
  part('rotor',220,g=>{bx(g,steel,.46,.01,.045,0,0,0);cy(g,dark,.03,.03,.04,0,0,0)});

  const GR={reus:2.05,kolos:4.3},KL={loper:[[.24,.27,.13],[.34,.36,.37],[.62,.52,.35],[.75,.75,.7]],reus:[[.6,.1,.06],[.26,.3,.15],[.3,.32,.35]],kolos:[[.95,.5,.05],[.62,.1,.06],[.36,.4,.24]],drone:[[.75,.75,.72],[.35,.37,.39],[.27,.31,.16]]};
  // ---- skelet per robot
  const node=(up,k,x,y,z)=>{const o=new THREE.Object3D;o.position.set(x,y,z);o.kind=k;up&&up.add(o);return o};
  function rig(t){const r=node(null,null,0,0,0),j={r,all:[]};const N=(u,k,x,y,z)=>{const o=node(u,k,x,y,z);if(k)j.all.push(o);return o};
    if(t==='loper'||GR[t]){j.hip=N(r,t+'bekken',0,.94,0);j.tor=N(j.hip,t+'romp',0,.07,0);j.head=N(j.tor,t+'kop',0,.55,-.01);j.ua=[-1,1].map(s=>N(j.tor,t+'bovenarm',s*.36,.47,0));j.fa=j.ua.map(u=>N(u,t+'onderarm',0,-.29,0));j.th=[-1,1].map(s=>N(j.hip,t+'dij',s*.15,-.03,0));j.sh=j.th.map(u=>N(u,t+'scheen',0,-.44,0));if(GR[t])r.scale.setScalar(GR[t])}
    if(t==='drone'){j.hip=N(r,'drone',0,0,0);j.ro=[[1,1],[1,-1],[-1,1],[-1,-1]].map(([x,z])=>N(j.hip,'rotor',x*.39,.17,z*.39))}
    return j}
  const wreck=[],S1=new THREE.Vector3,Q1=new THREE.Quaternion,E1=new THREE.Euler,M1=new THREE.Matrix4;
  const put=(k,m,f,c,t)=>{const q=kinds[k];if(q.n>=q.cap)return;q.o.setMatrixAt(q.n,m);q.tn.setXYZW(q.n,...t);q.st.setXY(q.n++,f,c)};
  // uit elkaar vallen: elk onderdeel vliegt apart weg
  function scatter(b,dx,dz,v){pose(b,.001);b.j.r.updateMatrixWorld(true);for(const o of b.j.all){const p=new THREE.Vector3,q=new THREE.Quaternion,s=new THREE.Vector3;o.matrixWorld.decompose(p,q,s);const a=R()*TAU,w=v*(.3+R()*.8);wreck.push({k:o.kind,p,q,s,vx:Math.cos(a)*w*.6+dx*v,vy:2+R()*v,vz:Math.sin(a)*w*.6+dz*v,ax:(R()-.5)*14,ay:(R()-.5)*14,az:(R()-.5)*14,l:2.6+R()*1.6,hot:1,tn:b.tn})}while(wreck.length>90)wreck.shift()}

  const lerp=(a,b,k)=>a+(b-a)*k,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
  function pose(b,dt){const j=b.j,t=b.t,k=1-Math.exp(-dt*12),r=j.r;r.position.set(b.x,b.y,b.z);r.rotation.y=b.yaw;b.v=lerp(b.v,b.mv,k);b.cr=lerp(b.cr,b.duck?1:0,1-Math.exp(-dt*8));b.rec*=Math.exp(-dt*7);b.kik*=Math.exp(-dt*14);
    if(t==='drone'){const s=Math.sin(b.yaw),c=Math.cos(b.yaw),f=-(b.wx*s+b.wz*c),z=b.wx*c-b.wz*s;b.lx=lerp(b.lx||0,-f*.05+b.kik*.2-b.rec*.5,k*.5);b.lz=lerp(b.lz||0,-z*.06,k*.5);j.hip.rotation.set(b.lx-.05,0,b.lz+Math.sin(E.time*2.1+b.ph)*.05);j.ro.forEach((o,i)=>o.rotation.y=(i%2?1:-1)*E.time*46);return}
    if(t==='hond'){const A=Math.min(1,b.v/6);b.ph+=dt*(4+b.v*1.75);const p=b.ph,l=b.leap>0?1:0;b.lp=lerp(b.lp||0,l,k);const c=b.cr;j.hip.position.y=.56+Math.abs(Math.sin(p))*.07*A-.16*c;j.hip.rotation.set(Math.sin(p+.6)*.13*A+b.lp*.25-b.rec*.4,0,0);j.head.rotation.set(-Math.sin(p+.4)*.12*A+b.pt*.6,Math.sin(E.time*1.3+b.ph*.01)*.15*(1-A),0);
      j.th.forEach((o,i)=>{const f=i<2,q=p+(f?0:2.3)+(i%2)*.45,g=Math.sin(q)*.85*A;o.rotation.x=lerp(g+(f?.25:-.35)+c*(f?.6:-.55),f?1.25:-1.2,b.lp);j.sh[i].rotation.x=lerp((f?-.5:.62)*(1+c*1.2)-Math.max(0,Math.cos(q))*.7*A*(f?1:-1)*.8,f?-.2:.25,b.lp)});return}
    // benen volgen de looprichting, de romp blijft op het doel gericht
    const big=GR[t]||1,A=Math.min(1,b.v/big/2.6);let rel=0,back=1;if(b.v>.3){rel=wrap(Math.atan2(-b.wx,-b.wz)-b.yaw);if(Math.abs(rel)>1.75){rel=wrap(rel+Math.PI);back=-1}}b.hy=lerp(b.hy||0,rel*A,k*.7);
    const o=b.ph;b.ph+=dt*back*(b.v/big)*2.55;if(big>1&&b.v>.4&&Math.floor(o/Math.PI)!==Math.floor(b.ph/Math.PI)){const d=Math.hypot(b.x-P.x,b.z-P.z);const kl=big>3;fx().bump(Math.min(kl?.6:.34,(kl?9:3)/(d+4)));nz(Math.min(kl?.6:.35,(kl?11:4)/(d+6)),kl?.45:.22,kl?170:240,kl?32:50);const s=Math.sin(b.ph)>0?1:-1;burst(b.x+Math.cos(b.yaw)*s*.2*big,b.y+.1,b.z,kl?12:4,kl?3.5:1.6,kl?.2:.12,['#a39884','#8d8370'],.6);if(kl){for(const c of world.cars)if(!c.dead&&Math.hypot(c.p.x-b.x,c.p.z-b.z)<3)fx().hurt(c,70,null);for(let i=0;i<4;i++)fx().puff(b.x+(R()-.5)*2,b.y+.3,b.z+(R()-.5)*2,{vx:(R()-.5)*3,vy:.6,vz:(R()-.5)*3,s:.6,e:1.8,a:.3,r:.36,G:.32,b:.26,l:1.1,dr:2})}}
    const p=b.ph,c=b.cr,sw=Math.sin(p),sm=b.stomp>0?Math.sin(Math.min(1,(1-b.stomp/.85)*1.25)*Math.PI):0;j.hip.position.y=.94-.27*c-.045*A+Math.abs(Math.cos(p))*.06*A;j.hip.rotation.set(0,b.hy,sw*.04*A);
    [0,1].forEach(i=>{const s=i?-1:1,q=p+(i?Math.PI:0),up=i?sm:0;j.th[i].rotation.x=Math.sin(q)*.62*A+.13+c*.88+up*1.2;j.sh[i].rotation.x=-.24-Math.max(0,Math.cos(q))*1*A-c*1.42-up*1.3;j.th[i].rotation.z=s*-.03});
    j.tor.rotation.set(-.07-A*.09-c*.16+b.rec*.75,-b.hy+Math.sin(p)*.09*A,b.rs*b.rec*.35);j.head.rotation.set(b.pt*.55-b.rec*.4,b.los?0:Math.sin(E.time*1.1+b.sd)*.6,0);b.am=lerp(b.am||0,b.see>0?1:0,k*.6);
    [0,1].forEach(i=>{const s=i?-1:1,g=Math.sin(p+(i?0:Math.PI))*.55*A;j.ua[i].rotation.set(lerp(g-.1,-.3+b.pt,b.am)-b.kik*(b.arm===i?.35:0),0,s*-.1);j.fa[i].rotation.x=lerp(.75,Math.PI/2+.37+b.rec*.5,b.am)})}

  // ---- gedrag
  const tok={t:0};let ff=0;const flank=[world.field(),world.field()];
  const cover=b=>{let best=null,bd=1e9;for(let i=0;i<13;i++){const a=R()*TAU,r=2.5+R()*8.5,x=b.x+Math.cos(a)*r,z=b.z+Math.sin(a)*r;if(r>bd||world.blocked(x,z)||world.fieldAt(x,z)<4)continue;const gy=world.H(x,z),ex=P.x,ey=P.y+1.6,ez=P.z,d=Math.hypot(x-ex,gy+1.05-ey,z-ez);if(world.ray(ex,ey,ez,(x-ex)/d,(gy+1.05-ey)/d,(z-ez)/d,d)>=d-.4)continue;if(world.ray(b.x,b.y+.6,b.z,Math.cos(a),0,Math.sin(a),r)<r-.3)continue;bd=r;best=[x,z]}return best};
  const ball0=new THREE.SphereGeometry(1,8,6);
  function shoot(b,D,d,off=0){const P=b.mik&&!(b.T.big>3&&Math.hypot(b.x-E.P.x,b.z-E.P.z)<45)?b.mik:E.P,MK=P===b.mik?b.mik:null;const T=b.T,big=b.T.big;b.arm=b.arm?0:1;b.kik=1;let sx,sy,sz;if(T.fly){sx=b.x-Math.sin(b.yaw)*.4;sz=b.z-Math.cos(b.yaw)*.4;sy=b.y-.2}else{S1.set(0,-.6,0);b.j.fa[b.arm].localToWorld(S1);sx=S1.x;sy=S1.y;sz=S1.z}
    // mikt vooruit op je loop, maar nooit perfect
    const ld=D/T.shot*.55,e=.03*D+.12,X=P.x+P.vx*ld-sx+(R()-.5)*e,Y=P.y+1.15-sy+(R()-.5)*e*.6,Z=P.z+P.vz*ld-sz+(R()-.5)*e,l=Math.hypot(X,Y,Z),co=Math.cos(off),si=Math.sin(off),vx=(X*co-Z*si)/l,vz=(X*si+Z*co)/l,m=new THREE.Mesh(ball0,glow),s=big>3?.34:big?.2:.085;m.scale.set(s,s,s*3.4);m.position.set(sx,sy,sz);scene.add(m);m.lookAt(sx+vx,sy+Y/l,sz+vz);shots.push({g:m,x:sx,y:sy,z:sz,vx:vx*T.shot,vy:Y/l*T.shot,vz:vz*T.shot,l:4,mik:MK,dmg:T.dmg,fx:b.x,fz:b.z});burst(sx,sy,sz,big?4:2,2,.05,['#ffd0a0','#ff7a3a'],.18);bp(Math.min(.12,2/(d+4)),big?.26:.13,big?300:560,big?70:150,'sawtooth')}
  // de kolos vuurt ook raketten uit zijn schouders; ze zijn traag genoeg om te ontwijken
  function raket(b){const P=b.mik&&!(b.T.big>3&&Math.hypot(b.x-E.P.x,b.z-E.P.z)<45)?b.mik:E.P,MK=P===b.mik?b.mik:null;const n=b.bur,s=n%2?1:-1;S1.set(s*.4,.8,-.2);b.j.tor.localToWorld(S1);const D=Math.hypot(P.x-S1.x,P.z-S1.z)||1,t=D/19,e=1+D*.05,X=P.x+P.vx*t*.6+(R()-.5)*e*2-S1.x,Y=P.y+.4-S1.y,Z=P.z+P.vz*t*.6+(R()-.5)*e*2-S1.z,g=E.raket.clone();g.scale.setScalar(2.1);g.position.copy(S1);scene.add(g);g.lookAt(S1.x-X,S1.y-Y,S1.z-Z);shots.push({g,x:S1.x,y:S1.y,z:S1.z,vx:X/t,vy:Y/t+4.5*t,vz:Z/t,l:6,rk:true,mik:MK,dmg:7,fx:b.x,fz:b.z});nz(.35,.6,1100,220);for(let i=0;i<5;i++)fx().puff(S1.x,S1.y,S1.z,{vx:(R()-.5)*3-X/D*2,vy:1,vz:(R()-.5)*3-Z/D*2,s:.6,e:2,a:.4,r:.5,G:.48,b:.45,l:1,dr:2})}
  function update(dt){
    tok.t-=dt;ff-=dt;if(ff<0){ff=.9;
      // omsingelen: twee doelpunten links en rechts van de lijn tussen jou en de groep
      let cx=0,cz=0,n=0;for(const b of bots)if(!b.T.fly){cx+=b.x-P.x;cz+=b.z-P.z;n++}if(n>1){const a=Math.atan2(cz,cx);flank.forEach((f,i)=>{const g=world.ringCell(a+(i?-1:1)*1.9);if(g){f.flow(...g);f.ok=true}else f.ok=false})}else flank[0].ok=flank[1].ok=false}
    const lk=E.look();
    for(const b of[...bots]){const P=b.mik||E.P,F=b.mik?b.mik.veld:world,raak=(d,x,z)=>b.mik?b.mik.speler?E.treffer(b.mik,d,x,z):E.schade(d,b.T.big>3):ouch(d,x,z),T=b.T,dx=P.x-b.x,dz=P.z-b.z,d=Math.hypot(dx,dz)||.01,ey=b.y+(T.fly?0:b.h*.78),dy=P.y+1.3-ey,D=Math.hypot(d,dy)||1;b.cd-=dt;b.see-=dt;b.flash-=dt;b.hurtT-=dt;b.tm-=dt;b.pt=lerp(b.pt,b.los?Math.atan2(dy,d):0,Math.min(1,dt*6));
      b.chk-=dt;if(b.chk<0){b.chk=.2+R()*.06;b.los=D<70&&world.ray(b.x,ey,b.z,dx/D,dy/D,dz/D,D)>=D-.05;if(b.los)b.see=2.2}
      let ux=0,uz=0,sp=T.sp*(1+Math.min(.4,E.wave*.025));b.duck=false;const busy=b.wind>0||b.bur>0;
      if(T.fly){const w=d>15?1:d<9?-1:0,q=b.side;ux=dx/d*w-dz/d*.7*q;uz=dz/d*w+dx/d*.7*q;const ty=Math.max(world.H(b.x,b.z)+(b.los?4.2:15)+Math.sin(E.time*1.7+b.sd),P.y+2);b.y+=(ty-b.y)*dt*1.5;const l=Math.hypot(ux,uz)||1;ux/=l;uz/=l;if(R()<dt*.3)b.side*=-1;
        // ontwijkt als je er recht op mikt
        if(b.los&&b.dod<0&&(-dx*lk.x-dy*lk.y-dz*lk.z)/D>.997&&R()<dt*3.5){b.dod=1.6+R()*1.4;const s=R()<.5?-1:1;b.kx+=-dz/d*s*9;b.kz+=dx/d*s*9}b.dod-=dt}
      else if(b.leap>0){b.leap-=dt;b.vy-=17*dt;b.x+=b.jx*dt;b.z+=b.jz*dt;b.ly+=b.vy*dt;if(!b.bit&&D<1.5&&E.play){b.bit=true;raak(T.dmg,b.x,b.z);bp(.14,.16,220,70,'sawtooth')}if(b.ly<=0&&b.vy<0){b.leap=0;b.ly=0;b.cd=1.1+R()*.7;b.tm=.9;b.st='weg'}}
      else if(b.t==='hond'){if(b.wind>0){b.duck=true}
        else if(b.st==='weg'&&b.tm>0){ux=-dx/d*.5-dz/d*b.side;uz=-dz/d*.5+dx/d*b.side}
        else{b.st='';const q=!b.los||d>9?F.step(b.x,b.z):null;if(q){const l=Math.hypot(...q)||1;ux=q[0]/l;uz=q[1]/l}else if(d>1){ux=dx/d;uz=dz/d}if(b.los&&d<24){const w=Math.sin(E.time*3.1+b.sd)*.75;ux+=-dz/d*w;uz+=dx/d*w}}}
      else{ // lopers, reuzen en kolossen
        if(b.st==='dek'){const gx=b.tx-b.x,gz=b.tz-b.z,l=Math.hypot(gx,gz);if(l>.5&&!b.at){ux=gx/l;uz=gz/l;sp*=1.45;if((b.go-=dt)<0)b.at=true}else{b.at=true;b.duck=true;if(b.los&&b.tm>.5)b.tm=.5}if(b.at&&b.tm<0)b.st=''}
        else if(b.los&&d<(b.mik?Math.min(T.range*.72,b.mik.r):T.range*.72)){if(busy){}else{ux=-dz/d*b.side*.6;uz=dx/d*b.side*.6;if(d<6){ux-=dx/d*.7;uz-=dz/d*.7}else if(d>13){ux+=dx/d*.45;uz+=dz/d*.45}if(R()<dt*.5)b.side*=-1}
          if(b.t==='loper'&&b.wind<=0&&(b.thk-=dt)<0){b.thk=.35;if((b.hurtT>0||b.salvo>1)&&R()<.75){const c=cover(b);if(c){b.st='dek';[b.tx,b.tz]=c;b.tm=1.3+R()*1.7;b.go=3;b.at=false;b.salvo=0;b.bur=0}else b.salvo=0}}}
        else{const f=!b.mik&&b.role&&d>9&&flank[b.role>0?0:1];let q=f&&f.ok&&f.fieldAt(b.x,b.z)>1?f.step(b.x,b.z):null;q=q||F.step(b.x,b.z);if(q){const l=Math.hypot(...q)||1;ux=q[0]/l;uz=q[1]/l}else if(d>1.5){ux=dx/d;uz=dz/d}}
        if(b.stomp>0){ux=uz=0;b.stomp-=dt;if(b.stomp<=0){fx().ring(b.x,b.z,T.big>3?2:1.1);fx().bump(.8);nz(.6,.6,420,50);burst(b.x,b.y+.2,b.z,30,7,.18,['#a39884','#8d8370','#6d6558'],.9);if(d<(T.big>3?12:7.5)&&!P.air&&E.play){raak((T.big>3?34:22)*(1-d/(T.big>3?17:11)),b.x,b.z);P.vx+=dx/d*9;P.vz+=dz/d*9}}}}
      for(const o of bots)if(o!==b){const ax=b.x-o.x,az=b.z-o.z,l=Math.hypot(ax,az),m=T.r+o.T.r+.3;if(l<m&&l>.01){ux+=ax/l*.8;uz+=az/l*.8}}
      const ox=b.x,oz=b.z,ks=Math.exp(-dt*6);
      // vaart opbouwen en afremmen in plaats van meteen op volle snelheid
      const ac=1-Math.exp(-dt*(T.fly?2.6:T.big?4:9));b.wx+=(ux*sp-b.wx)*ac;b.wz+=(uz*sp-b.wz)*ac;b.x+=(b.wx+b.kx)*dt;b.z+=(b.wz+b.kz)*dt;b.kx*=ks;b.kz*=ks;
      if(T.fly){if(world.ray(ox,b.y,oz,(b.x-ox)||1e-6,0,(b.z-oz)||1e-6,1.5)<1.4){b.x=ox;b.z=oz;b.wx=b.wz=b.kx=b.kz=0;b.y+=dt*6}}else{world.push(b,Math.min(T.r,.6));b.y=world.H(b.x,b.z,b.y)+b.ly}
      const mv=Math.hypot(b.x-ox,b.z-oz)/Math.max(dt,.001);b.mv=Math.min(mv,12);
      // vastgelopen of te ver: elders opnieuw laten opduiken
      const want=Math.hypot(ux,uz)>.3;if(!b.los&&b.st!=='dek'&&(d>125||!T.fly&&F.fieldAt(b.x,b.z)<0||want&&mv<sp*.15))b.stuck+=dt;else b.stuck=Math.max(0,b.stuck-dt);if(b.stuck>4){const q=b.mik?b.mik.veld.pos(b.mik.veld.reach[b.mik.veld.reach.length*(.3+R()*.5)|0]):world.spot();if(q){b.x=q[0];b.z=q[1];b.stuck=0;b.los=false;b.st=''}}
      const face=b.leap>0?b.yaw:(b.los||T.fly)&&b.t!=='hond'?Math.atan2(-dx,-dz):b.wind>0?Math.atan2(-dx,-dz):Math.hypot(b.wx,b.wz)>.4?Math.atan2(-b.wx,-b.wz):b.yaw;b.yaw+=wrap(face-b.yaw)*Math.min(1,dt*(T.big>3?2.2:T.big?4:9));
      // aanvallen: eerst opladen (ogen en loop gloeien op), dan pas vuren
      if(E.play){
        if(b.t==='hond'){if(b.wind>0){b.wind-=dt;if(b.wind<=0){b.leap=1;b.bit=false;const t=Math.min(.75,Math.max(.4,d/11)),v=d/t;b.jx=(dx+P.vx*t*.5)/t;b.jz=(dz+P.vz*t*.5)/t;b.vy=17*t/2+.6;b.ly=.02;b.wx=b.wz=0;bp(Math.min(.14,1/(d+2)),.2,340,120,'sawtooth')}}else if(b.los&&b.cd<0&&d<6.8&&b.leap<=0&&b.st!=='weg')b.wind=.34}
        else if(b.bur>0){b.gap-=dt;if(b.gap<=0){b.bur--;b.gap=T.gap;if(b.rkt){b.gap=.24;raket(b)}else if(b.los||T.big)shoot(b,D,d,T.big?(b.bur-2)*.075:0);if(!b.bur){b.salvo++;b.cd=T.rate*(.8+R()*.7)}}}
        else if(b.wind>0){b.wind-=dt;if(b.wind<=0){if(b.los||T.big>3){b.rkt=T.big>3&&d>11&&(b.beurt=!b.beurt);b.bur=b.rkt?4:T.bur}b.gap=0}}
        else if(b.los&&b.cd<0&&b.st!=='dek'&&!(b.stomp>0)){if(T.big&&d<(T.big>3?10:6.5)){b.stomp=.85;b.cd=2.6;bp(.12,.7,70,160,'sawtooth')}else if(d<T.range&&tok.t<0){tok.t=Math.max(.16,.42-E.wave*.02);b.wind=T.wind;if(d<30)bp(Math.min(.05,.5/(d+3)),T.wind,300,T.big?700:1100,'triangle')}}}
      // beschadigd: vonken en rook
      if(b.hp<b.max*.45&&d<60&&R()<dt*5){const y=b.y+(T.fly?0:b.h*.6);R()<.5?burst(b.x,y,b.z,2,2.5,.04,SPARK,.35):fx().smoke(b.x,y,b.z,T.big>3?1.5:T.big?.6:.3,.12)}
      if(T.big>3&&d<110&&R()<dt*7){S1.set((R()<.5?-1:1)*.09,.9,.33);b.j.tor.localToWorld(S1);fx().smoke(S1.x,S1.y,S1.z,.55,.1)}
      b.h=T.h*(1-.17*b.cr);pose(b,dt)}
    draw(dt)}
  // samen spelen, bij de gasten: robots alleen tonen; de gastheer berekent ze
  function toon(dt){for(const b of bots){b.flash-=dt;b.hurtT-=dt;if(b.stomp>0&&(b.stomp-=dt)<=0){const k=b.T.big>3;fx().ring(b.x,b.z,k?2:1.1);nz(.4,.6,420,50);burst(b.x,b.y+.2,b.z,30,7,.18,['#a39884','#8d8370','#6d6558'],.9)}b.h=b.T.h*(1-.17*b.cr);pose(b,dt)}draw(dt)}
  // een schot van een robot dat via de gastheer binnenkomt; gr: 0 klein, 1 reus, 2 kolos, 3 raket
  function schot(x,y,z,vx,vy,vz,gr,dmg,ax,az){let m;if(gr===3){m=E.raket.clone();m.scale.setScalar(2.1)}else{m=new THREE.Mesh(ball0,glow);const s=[.085,.2,.34][gr];m.scale.set(s,s,s*3.4)}m.position.set(x,y,z);scene.add(m);m.lookAt(gr===3?x-vx:x+vx,gr===3?y-vy:y+vy,gr===3?z-vz:z+vz);shots.push({g:m,x,y,z,vx,vy,vz,l:gr===3?6:4,rk:gr===3,dmg,fx:ax,fz:az});const d=Math.hypot(x-P.x,z-P.z);burst(x,y,z,2,2,.05,['#ffd0a0','#ff7a3a'],.18);bp(Math.min(.12,2/(d+4)),.13,gr?300:560,gr?70:150,'sawtooth')}
  function draw(dt){for(const k in kinds)kinds[k].n=0;
    for(const b of bots){b.j.r.updateMatrixWorld(true);const c=b.wind>0?1-b.wind/((b.t==='hond'?.34:b.T.wind)||1):b.bur>0||b.stomp>0?1:0,f=Math.max(0,b.flash/.09);for(const o of b.j.all)put(o.kind,o.matrixWorld,f,c,b.tn)}
    for(let i=wreck.length;i--;){const w=wreck[i];w.l-=dt;if(w.l<=0){wreck.splice(i,1);continue}w.vy-=15*dt;w.p.x+=w.vx*dt;w.p.y+=w.vy*dt;w.p.z+=w.vz*dt;const g=world.H(w.p.x,w.p.z,w.p.y)+.09*w.s.x;if(w.p.y<g){w.p.y=g;w.vy=w.vy<-1.5?-w.vy*.32:0;w.vx*=.6;w.vz*=.6;w.ax*=.5;w.ay*=.5;w.az*=.5}w.q.premultiply(Q1.setFromEuler(E1.set(w.ax*dt,w.ay*dt,w.az*dt)));w.hot*=Math.exp(-dt*4);M1.compose(w.p,w.q,S1.copy(w.s).multiplyScalar(Math.min(1,w.l*2.5)));put(w.k,M1,w.hot*.5,-.22,w.tn)}
    for(const k in kinds){const q=kinds[k];q.o.count=q.n;q.o.visible=q.n>0;if(q.n){q.o.instanceMatrix.needsUpdate=true;q.st.needsUpdate=q.tn.needsUpdate=true}}}
  const make=(t,T,x,y,z,hp)=>({t,T,tn:[...KL[t][R()*KL[t].length|0].map(v=>v*(.85+R()*.3)),R()],j:rig(t),x,z,y,h:T.h,hp,max:hp,cd:.8+R()*1.6,yaw:R()*6,ph:R()*9,sd:R()*9,see:0,side:R()<.5?-1:1,flash:0,stuck:0,chk:R()*.25,thk:R(),v:0,mv:0,wx:0,wz:0,kx:0,kz:0,pt:0,cr:0,rec:0,rs:1,kik:0,arm:0,wind:0,bur:0,gap:0,salvo:0,st:'',tm:0,hurtT:0,leap:0,ly:0,vy:0,dod:1,stomp:0,role:t==='loper'&&R()<.55?(R()<.5?1:-1):0});
  return{make,update,toon,schot,draw,scatter,clear(){wreck.length=0;draw(0)},wreck,flank}}
