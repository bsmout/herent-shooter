// Auto's: echte modellen (makers in autos.md), klaargemaakt met tools/auto_*. Dichtbij het detailmodel, verder de lichte versie.
// Eén ontwerp per merk; elke wagen is een 'e' met stand (m), lakkleur (c), wielhoek (rol) en zwart = uitgebrand.
function initAutos(scene,data,im,Geo){
  const T=THREE,M=new T.Matrix4,S=new T.Matrix4,FR=new T.Frustum,PV=new T.Matrix4,SP=new T.Sphere(new T.Vector3,3.4),MH=14,ML=48;
  const dec=(s,A)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new A(u.buffer)};
  // politiestrepen: blauw-gele blokken en opschrift, op de flank geprojecteerd
  const strepen=(()=>{const c=document.createElement('canvas');c.width=1024;c.height=256;const g=c.getContext('2d');for(let i=0;i<10;i++)for(let j=0;j<2;j++){g.fillStyle=(i+j)%2?'#f2d400':'#1a3f9e';g.fillRect(i*103,150+j*42,103,42)}g.font='900 92px Overpass,Arial';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#173a92';g.fillText('POLITIE',500,92);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t})();
  function stof(o,k,map,pol){const s=o.u[k].s,m=new T.MeshStandardMaterial({map,envMapIntensity:1.15,side:T.DoubleSide}),U={as:{value:new T.Vector3(o.as[0]/s,o.as[1]/s,o.r/s)},dc:{value:strepen},gs:{value:s}};
    m.onBeforeCompile=q=>{Object.assign(q.uniforms,U);
      q.vertexShader='attribute vec4 kl,rm;attribute vec4 lk;uniform vec3 as;uniform float gs;varying vec4 vK;varying vec2 vR;varying vec4 vL;varying vec3 vO;varying float vZ;\n'+q.vertexShader.replace('#include <beginnormal_vertex>','float wi=floor(rm.z*255.+.5),wa=wi>.5?-lk.w:0.,wc=cos(wa),wz=sin(wa);mat2 wm=mat2(wc,wz,-wz,wc);vec3 objectNormal=normal;objectNormal.xy=wm*objectNormal.xy;').replace('#include <begin_vertex>','vec3 transformed=position;if(wi>.5){vec2 mp=vec2(wi<1.5?as.x:as.y,as.z);transformed.xy=wm*(transformed.xy-mp)+mp;}vK=vec4(kl.rgb*kl.rgb,kl.a);vR=rm.xy;vL=lk;vO=position*gs;vZ=normal.z;');
      q.fragmentShader='varying vec4 vK;varying vec2 vR;varying vec4 vL;varying vec3 vO;varying float vZ;uniform sampler2D dc;\n'+q.fragmentShader.replace('#include <color_fragment>',`float la=vK.a;${map&&k===0?'if(vMapUv.x<.99)la*=clamp((1.-diffuseColor.a)*2.,0.,1.);':''}vec3 kk=diffuseColor.rgb*vK.rgb;kk=mix(kk,kk*max(vL.rgb,vec3(0.)),la);${pol?"if(la>.5&&abs(vZ)>.45){vec2 du=vec2((vZ>0.?vO.x:-vO.x)/3.4+.5,(vO.y-.42)/.85);if(du.x>0.&&du.x<1.&&du.y>0.&&du.y<1.){vec4 dd=texture2D(dc,du);kk=mix(kk,dd.rgb,dd.a);}}":''}if(vL.r<0.)kk=vec3(.011,.01,.009)+kk*.03;diffuseColor=vec4(kk,1.);`).replace('#include <roughnessmap_fragment>','float roughnessFactor=vL.r<0.?.95:vR.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vL.r<0.?0.:vR.y;')};
    m.customProgramCacheKey=()=>'auto'+(map&&k===0?1:0)+(pol?1:0);return m}
  const types={};
  function ontwerp(naam,i,pol){const o=data[i],t=o.tex?new T.Texture(im[i]):null;if(t){t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.needsUpdate=true}
    const lod=o.u.map((u,k)=>{const g=new T.BufferGeometry,A=(n,a,z,nm=true)=>g.setAttribute(n,new T.BufferAttribute(a,z,nm));A('position',dec(u.P,Int16Array),3);A('normal',dec(u.N,Int8Array),4);A('uv',dec(u.U,Uint16Array),2);A('kl',dec(u.C,Uint8Array),4);A('rm',dec(u.M,Uint8Array),4);g.setIndex(new T.BufferAttribute(dec(u.I,Uint16Array),1));
      {const n=g.attributes.normal,q=new Int8Array(n.count*3);for(let j=0;j<n.count;j++)for(let z=0;z<3;z++)q[j*3+z]=n.array[j*4+z];g.setAttribute('normal',new T.BufferAttribute(q,3,true))}
      const mx=k?ML:MH,lk=new T.InstancedBufferAttribute(new Float32Array(mx*4),4).setUsage(T.DynamicDrawUsage);g.setAttribute('lk',lk);const m=new T.InstancedMesh(g,stof(o,k,k?null:t,pol),mx);m.count=0;m.frustumCulled=false;m.castShadow=m.receiveShadow=true;m.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(m);return{m,lk,mx,s:u.s}});
    types[naam]={naam,o,lod,L:o.L/2,B:Math.min(1.05,o.B),H:o.H,r:o.r}}
  data.forEach((o,i)=>ontwerp(o.n,i));ontwerp('politie',data.findIndex(o=>o.n==='p3008'),true);
  // nummerplaten
  const pc=document.createElement('canvas');pc.width=512;pc.height=512;{const g=pc.getContext('2d');g.textAlign='center';g.textBaseline='middle';['1-HRT-020','2-KRK-117','1-FRT-302','2-SLG-456','1-WLD-814','2-BRB-063','1-JST-790','2-DLN-235'].forEach((s,i)=>{const y=i*64;g.fillStyle='#f4f3ee';g.fillRect(0,y,512,64);g.strokeStyle='#9c1420';g.lineWidth=4;g.strokeRect(3,y+3,506,58);g.fillStyle='#1c3f94';g.fillRect(3,y+3,40,58);g.fillStyle='#ffd400';g.font='700 26px Overpass,Arial';g.fillText('B',22,y+36);g.fillStyle='#9c1420';g.font='800 54px Overpass,Arial';g.fillText(s,278,y+36)})}
  const pt=new T.CanvasTexture(pc);pt.colorSpace=T.SRGBColorSpace;pt.anisotropy=8;const pm=new T.MeshLambertMaterial({map:pt}),platen=[...Array(8)].map((_,i)=>{const g=new T.PlaneGeometry(.52,.112),u=g.attributes.uv;for(let j=0;j<4;j++)u.setY(j,1-(i+1-u.getY(j))/8);const m=new T.InstancedMesh(g,pm,12);m.count=0;m.frustumCulled=false;scene.add(m);return m});
  const lijst=[];let nr=0;
  const nieuw=(type,kleur)=>{const e={t:types[type],m:new T.Matrix4,c:new T.Color(kleur||'#fff'),zwart:false,rol:0,zie:true,nr:nr++%8};lijst.push(e);return e};
  // net genoeg van een InstancedMesh om door de andere onderdelen (ontploffen, rijden) gebruikt te worden
  const deel=e=>({auto:e,userData:{},instanceMatrix:{},instanceColor:{},getMatrixAt(i,b){b.copy(e.m)},setMatrixAt(i,b){e.m.copy(b)},getColorAt(i,c){c.copy(e.c)},setColorAt(i,c){e.zwart=c.r<0;if(!e.zwart)e.c.copy(c)}});
  const PL=[1,-1].map(s=>new T.Matrix4().makeRotationY(s*Math.PI/2)),buurt=[];
  function teken(cam,ver=1){cam.updateMatrixWorld();PV.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);FR.setFromProjectionMatrix(PV);const cx=cam.position.x,cz=cam.position.z,z=Math.tan(cam.fov*Math.PI/360)/.7265;
    for(const k in types)for(const l of types[k].lod)l.m.count=0;for(const p of platen)p.count=0;buurt.length=0;
    for(const e of lijst){if(!e.zie)continue;const x=e.m.elements,d=Math.hypot(x[12]-cx,x[14]-cz);if(d>320*Math.max(.6,ver))continue;SP.center.set(x[12],x[13]+1,x[14]);if(d>14&&!FR.intersectsSphere(SP))continue;e.d=d*z;buurt.push(e)}
    buurt.sort((a,b)=>a.d-b.d);let zwaar=0;
    for(const e of buurt){let k=e.d<30*ver&&zwaar<9*ver?0:1;if(!k&&e.t.lod[0].m.count>=MH)k=1;const l=e.t.lod[k],m=l.m;if(m.count>=l.mx)continue;if(!k)zwaar++;const j=m.count++;S.makeScale(l.s,l.s,l.s);m.setMatrixAt(j,M.multiplyMatrices(e.m,S));e.zwart?l.lk.setXYZW(j,-1,0,0,e.rol):l.lk.setXYZW(j,e.c.r,e.c.g,e.c.b,e.rol);
      if(e.d<48&&!e.zwart){const p=platen[e.nr];for(let s=0;s<2;s++){if(p.count>=12)break;const q=e.t.o.pl[s];S.copy(PL[s]).setPosition(q[0]+(s?-.012:.012),q[1],0);p.setMatrixAt(p.count++,M.multiplyMatrices(e.m,S))}}}
    for(const k in types)for(const l of types[k].lod)if(l.m.count){l.m.instanceMatrix.needsUpdate=l.lk.needsUpdate=true}for(const p of platen)if(p.count)p.instanceMatrix.needsUpdate=true}
  return{types,nieuw,deel,teken,lijst}}
