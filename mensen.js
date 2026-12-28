// Mensen: Microsoft Rocketbox-modellen (MIT). De videokaart buigt ze zelf: elke rij van de bottextuur is één houding.
// data komt uit mensen.json (tools: zetom.js en pak.py), im = textuur per model
function initMensen(scene,data,im){
  const dec=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)},M=new THREE.Matrix4,Q=new THREE.Quaternion,E=new THREE.Euler,P=new THREE.Vector3,S=new THREE.Vector3,MAX=8;
  const KOP='attribute vec4 bi,bw;attribute vec3 hv;uniform sampler2D bt;uniform float gs;\nmat4 bot(float b,int r){int x=int(b+.5)*3;return transpose(mat4(texelFetch(bt,ivec2(x,r),0),texelFetch(bt,ivec2(x+1,r),0),texelFetch(bt,ivec2(x+2,r),0),vec4(0.,0.,0.,1.)));}\nmat4 rij(int r){mat4 m=bot(bi.x,r)*bw.x;if(bw.y>0.)m+=bot(bi.y,r)*bw.y;if(bw.z>0.)m+=bot(bi.z,r)*bw.z;if(bw.w>0.)m+=bot(bi.w,r)*bw.w;return m;}\nmat4 houding(){mat4 a=rij(int(hv.x+.5));return hv.z<.004?a:a*(1.-hv.z)+rij(int(hv.y+.5))*hv.z;}\n';
  const types=data.a.map((o,i)=>{const g=new THREE.BufferGeometry,A=(n,a,k,z)=>g.setAttribute(n,new THREE.BufferAttribute(a,k,z));A('position',dec(o.P,Int16Array),3,true);A('normal',dec(o.N,Int8Array),3,true);A('uv',dec(o.U,Uint16Array),2,true);A('bi',dec(o.I,Uint8Array),4,false);A('bw',dec(o.W,Uint8Array),4,true);g.setIndex(new THREE.BufferAttribute(dec(o.X,Uint16Array),1));
    const h=new THREE.InstancedBufferAttribute(new Float32Array(MAX*3),3).setUsage(THREE.DynamicDrawUsage);g.setAttribute('hv',h);
    const bt=new THREE.DataTexture((r=>{const u=new Uint16Array(r.length);u.set(r);return u})(dec(o.H,Uint16Array)),o.nb*3,o.rows,THREE.RGBAFormat,THREE.HalfFloatType);bt.needsUpdate=true;
    const t=new THREE.Texture(im[i]);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.needsUpdate=true;const u={bt:{value:bt},gs:{value:o.s}};
    const buig=(m,n)=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=KOP+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=mat3(houding())*normal;').replace('#include <begin_vertex>','vec3 transformed=(houding()*vec4(position*gs,1.)).xyz;')};m.customProgramCacheKey=()=>'mens'+n;return m};
    const m=new THREE.InstancedMesh(g,buig(new THREE.MeshLambertMaterial({map:t,alphaTest:.4,side:THREE.DoubleSide}),1),MAX);m.customDepthMaterial=buig(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:t,alphaTest:.4}),2);
    m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.count=0;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(m);return{o,m,h,info:o.info}});
  const van={burger:[0,4,1,5,2,6,3,7,8],agent:[9,10],spuitgast:[11],ambulancier:[12],soldaat:[13,14,15]},tel={};
  // dienstwapen in de handen van agenten
  const pg=new Geo;pg.box(0,.02,.05,.028,.035,.2,0,[.03,.032,.036]);pg.box(0,-.09,-.02,.026,.12,.05,0,[.02,.02,.022]);const pi=new THREE.InstancedMesh(pg.geometry(),new THREE.MeshLambertMaterial({vertexColors:true}),MAX);pi.frustumCulled=false;pi.count=0;scene.add(pi);
  // geweer van de soldaten, met de greep in de oorsprong en de loop naar +z; info.hand geeft per houding waar de handen zijn
  const rg=new Geo;for(const[x,y,z,w,h,d,c]of[[0,-.01,.03,.05,.085,.3,.035],[0,0,.29,.048,.058,.26,.05],[0,.02,.53,.02,.02,.28,.02],[0,.01,.68,.03,.036,.07,.02],[0,-.05,-.24,.036,.1,.24,.045],[0,-.2,.1,.03,.2,.065,.03],[0,-.12,-.05,.034,.12,.045,.03],[0,.075,.04,.03,.045,.12,.02],[0,.05,.6,.008,.05,.012,.02]])rg.box(x,y,z,w,h,d,0,[c,c*1.02,c*.95]);
  const ri=new THREE.InstancedMesh(rg.geometry(),new THREE.MeshLambertMaterial({vertexColors:true}),MAX*2);ri.frustumCulled=false;ri.castShadow=true;ri.count=0;scene.add(ri);const RM=new THREE.Matrix4,RT=new THREE.Matrix4,rR=new THREE.Vector3,rL=new THREE.Vector3,NUL=new THREE.Vector3,OP=new THREE.Vector3(0,1,0);
  function houdt(h,a,b,k){const p=h[a],q=h[b];rR.set(p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k+.035,p[2]+(q[2]-p[2])*k);rL.set(p[3]+(q[3]-p[3])*k,p[4]+(q[4]-p[4])*k+.035,p[5]+(q[5]-p[5])*k).sub(rR).normalize();RM.lookAt(rL,NUL,OP).setPosition(rR.addScaledVector(rL,.06));ri.setMatrixAt(ri.count++,RT.multiplyMatrices(M,RM))}
  function geef(m){const l=van[m.rol];tel[m.rol]=(tel[m.rol]||0)+1;m.type=l[(tel[m.rol]-1)%l.length];m.rij=null;m.af=Math.random();m.over=0}
  function teken(md,cam,dt){const cx=cam.position.x,cz=cam.position.z,e=cam.matrixWorld.elements,fx=-e[8],fz=-e[10];for(const t of types)t.m.count=0;pi.count=ri.count=0;
    for(const m of md){if(!m.zicht)continue;const t=types[m.type],I=t.info,c=m.dood?'lig':m.richt?'mik':m.v>2.6?'ren':m.v>.2?'loop':'sta',[r0,n,duur,pas]=I[c];if(c==='loop'||c==='ren')m.af+=m.v*dt/pas/m.lengte;else if(n>1)m.af+=dt/duur;m.af%=1;
      if(m.clip!==c){m.oud=m.rij===null||m.rij===undefined?null:m.rij;m.over=m.oud===null?0:.22;m.clip=c}
      const k=m.af*n,a=Math.floor(k)%n;m.rij=r0+a;const dx=m.x-cx,dz=m.z-cz,d=Math.hypot(dx,dz);if(m.over>0)m.over-=dt;if(d>130||d>12&&dx*fx+dz*fz<-6||t.m.count>=MAX)continue;
      const j=t.m.count++;if(m.over>0)t.h.setXYZ(j,m.oud,m.rij,1-m.over/.22);else t.h.setXYZ(j,r0+a,r0+(a+1)%n,n>1?k-Math.floor(k):0);
      Q.setFromEuler(E.set(-(m.val||0),m.yaw,0,'YXZ'));M.compose(P.set(m.x,m.y+(m.val||0)*.09,m.z),Q,S.setScalar(m.lengte));t.m.setMatrixAt(j,M);if(I.hand&&c!=='lig'&&ri.count<MAX*2)houdt(I.hand,r0+a,r0+(a+1)%n,n>1?k-Math.floor(k):0);
      if((c==='mik'||m.speler)&&c==='mik'&&(m.rol==='agent'||m.speler)&&pi.count<MAX){M.multiply(new THREE.Matrix4().makeTranslation(0,1.44,.62));pi.setMatrixAt(pi.count++,M)}}
    for(const t of types)if(t.m.count){t.h.needsUpdate=t.m.instanceMatrix.needsUpdate=true}pi.instanceMatrix.needsUpdate=ri.instanceMatrix.needsUpdate=true}
  return{geef,teken,types}}
