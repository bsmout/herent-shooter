// Brandende gebouwen: vlammen uit ramen en dak, rook, zwartgeblakerde muren en overslaand vuur.
// Een raster van 1 m zegt welk gebouw waar staat (enkel de brandende), een klein vel zegt per gebouw hoe erg het is.
function initBrand(E){
  const{P,W,world,scene,cam,fx,bots,harm,ouch,nz,burst,SPARK}=E,R=Math.random,{wx,wz,bw,bh}=world,gw=Math.ceil(bw),gh=Math.ceil(bh);
  const id=new Uint8Array(gw*gh),st=new Float32Array(256*2*4);
  const tI=new THREE.DataTexture(id,gw,gh,THREE.RedFormat,THREE.UnsignedByteType),tS=new THREE.DataTexture(st,256,2,THREE.RGBAFormat,THREE.FloatType);tI.needsUpdate=tS.needsUpdate=true;
  const U={bI:{value:tI},bS:{value:tS},bN:world.U.ns,bH:{value:new THREE.Vector2(wx,wz)},bT:{value:0}};
  // ---- roet en gloed in elk gebouwmateriaal
  for(const m of world.bmats){const oud=m.onBeforeCompile,sleutel=m.customProgramCacheKey();
    m.onBeforeCompile=function(s,r){oud.call(this,s,r);Object.assign(s.uniforms,U);const glas=/float gl=0\./.test(s.fragmentShader)?'gl':m.map?'(1.-smoothstep(.004,.014,dot(diffuseColor.rgb,vec3(.33))))':'0.';
      s.vertexShader='varying vec3 vBw;varying vec2 vBi;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvBw=(modelMatrix*vec4(transformed,1.)).xyz;vBi=vBw.xz-(mat3(modelMatrix)*normal).xz*.9;');
      s.fragmentShader='uniform sampler2D bI,bS,bN;uniform vec2 bH;uniform float bT;varying vec3 vBw;varying vec2 vBi;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      {int bi=int(texelFetch(bI,ivec2(clamp(vBi+bH,vec2(0.),vec2(${gw-1}.,${gh-1}.))),0).r*255.+.5);
       if(bi>0){vec4 b0=texelFetch(bS,ivec2(bi,0),0),b1=texelFetch(bS,ivec2(bi,1),0);vec2 bq=vec2(vBw.x+vBw.z,vBw.y*.6+vBw.x*.35);
        float bn=texture2D(bN,bq*.045).r*.6+texture2D(bN,bq*.21).r*.4,bk=1.-smoothstep(b0.w-4.,b0.w+1.,distance(vBw,b0.xyz)+(bn-.5)*7.);
        float bm=bk*b1.r*clamp(.62+(bn-.5)*1.5,.34,.93),bg=${glas},fl=.65+.7*texture2D(bN,vec2(bq.x*.05+bT*.21,bq.y*.09-bT*.6)).r;
        totalEmissiveRadiance*=1.-bm;diffuseColor.rgb=diffuseColor.rgb*(1.-bm)+vec3(.012,.011,.010)*bm;
        totalEmissiveRadiance+=vec3(1.5,.5,.09)*bk*b1.g*fl*(bg*${glas==='gl'?'1.1':'.3'}+.35*smoothstep(.62,.85,bn));${glas==='gl'?'if(bk*max(b1.r,b1.g)>.35)gl=0.;':''}}}`)};
    m.customProgramCacheKey=()=>sleutel+'brand'+m.uuid;m.needsUpdate=true}
  // ---- vlammen: staande vlakken met bewegende ruis, met het gezicht naar de speler
  const N=230,pos=new Float32Array(N*3),dat=new Float32Array(N*4),g=new THREE.InstancedBufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3));g.setIndex([0,1,2,0,2,3]);
  const aP=new THREE.InstancedBufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage),aD=new THREE.InstancedBufferAttribute(dat,4).setUsage(THREE.DynamicDrawUsage);g.setAttribute('ip',aP);g.setAttribute('id',aD);g.instanceCount=0;
  const vm=new THREE.ShaderMaterial({uniforms:{bN:U.bN,bT:U.bT},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
    vertexShader:`attribute vec3 ip;attribute vec4 id;varying vec2 q;varying vec2 k;void main(){q=vec2(position.x*2.,position.y);k=id.zw;vec3 d=cameraPosition-ip;vec2 f=normalize(d.xz+1e-4);vec3 p=ip+vec3(f.y,0.,-f.x)*position.x*id.x+vec3(0.,position.y*id.y,0.)+vec3(f.x,0.,f.y)*.3;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:`uniform sampler2D bN;uniform float bT;varying vec2 q;varying vec2 k;void main(){float t=bT+k.x*31.,y=q.y;float a=texture2D(bN,vec2(q.x*.17+k.x*7.,y*.13-t*.26)).r,b=texture2D(bN,vec2(q.x*.42-k.x*5.,y*.24-t*.55)).r,n=(a*.6+b*.4-.5)*2.6;
      float x=q.x*(1.+.5*smoothstep(.3,0.,y))+n*(.18+.55*y),d=(1.-x*x*(1.+1.2*y))*(1.05-y*.95)*1.25+n*1.25*(.25+y)-.1;d*=smoothstep(0.,.16,y+n*.10-x*x*.07)*smoothstep(1.,.8,y)*smoothstep(1.,.7,abs(q.x));float v=smoothstep(.12,.55,d)*k.y;if(v<.01)discard;
      vec3 c=mix(vec3(.85,.13,.015),vec3(1.,.5,.07),smoothstep(.15,.55,d));c=mix(c,vec3(1.,.86,.42),smoothstep(.6,1.15,d));gl_FragColor=vec4(c*v,v*.68);}`});
  const vl=new THREE.Mesh(g,vm);vl.frustumCulled=false;vl.renderOrder=4;scene.add(vl);
  // ---- gebouwen
  const B=[...W.b,...world.hallen].map((b,i)=>{let p=[];for(let k=0;k<b.p.length;k+=2)p.push([b.p[k],b.p[k+1]]);let a=0;p.forEach((s,k)=>{const q=p[(k+1)%p.length];a+=s[0]*q[1]-q[0]*s[1]});if(a>0)p.reverse();const X=p.map(q=>q[0]),Z=p.map(q=>q[1]);return{i,b,p,a:Math.abs(a)/2,x0:Math.min(...X),x1:Math.max(...X),z0:Math.min(...Z),z1:Math.max(...Z),hit:0,s:null}});
  const binnen=(o,x,z)=>{if(x<o.x0||x>o.x1||z<o.z0||z>o.z1)return false;let c=false;const p=o.p;for(let i=0,j=p.length-1;i<p.length;j=i++)if(p[i][1]>z!==p[j][1]>z&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c};
  const dicht=(o,x,z)=>{let d=1e9,r=null;o.p.forEach((a,i)=>{const b=o.p[(i+1)%o.p.length],X=b[0]-a[0],Z=b[1]-a[1],t=Math.min(1,Math.max(0,((x-a[0])*X+(z-a[1])*Z)/(X*X+Z*Z||1))),q=Math.hypot(x-a[0]-X*t,z-a[1]-Z*t);if(q<d){d=q;r=[a[0]+X*t,a[1]+Z*t]}});return[d,r]};
  const buren=(o,m)=>B.filter(q=>q!==o&&q.x0<o.x1+m&&q.x1>o.x0-m&&q.z0<o.z1+m&&q.z1>o.z0-m);
  const dak=(b,x,z)=>{if(!b.r)return b.h;const a=b.r[0]*Math.PI/180;return b.r[2]-b.r[3]*Math.abs(-Math.sin(a)*x+Math.cos(a)*z-b.r[1])};
  const los=[];let nr=0,live=[],tik=0,kraak=0;
  function haarden(o,x,y,z){const L=[],b=o.b,near=buren(o,2),hoog=Math.min(...o.p.map(q=>dak(b,...q))),fl=Math.max(1,Math.round(hoog/2.9));
    o.p.forEach((a,i)=>{const c=o.p[(i+1)%o.p.length],l=Math.hypot(c[0]-a[0],c[1]-a[1]),dx=(c[0]-a[0])/l,dz=(c[1]-a[1])/l,n=Math.floor(l/2.1);
      for(let k=0;k<n;k++){const s=(k+.5)*l/n,X=a[0]+dx*s,Z=a[1]+dz*s;if(near.some(q=>binnen(q,X-dz*1.1,Z+dx*1.1)&&dak(q.b,X,Z)>dak(b,X,Z)-1))continue;const muur=!near.some(q=>binnen(q,X-dz*1.1,Z+dx*1.1));
        if(muur)for(let f=0;f<Math.min(fl,5);f++)if(R()<.8)L.push([X-dz*.12,b.g+(f+.32)*hoog/fl,Z+dx*.12,1.9+R()*1.3,2+R()*1.8,-dz,dx]);
        if(R()<.75)L.push([X,b.g+dak(b,X,Z)-.15,Z,2.8+R()*1.6,2.3+R()*2.2])}});
    for(let k=0,m=Math.min(18,2+o.a/8);k<m*4&&m>0;k++){const X=o.x0+R()*(o.x1-o.x0),Z=o.z0+R()*(o.z1-o.z0);if(binnen(o,X,Z)){L.push([X,b.g+dak(b,X,Z)-.25,Z,3+R()*2,3+R()*2.8]);if(--m<=0)break}}
    return L.map(q=>({nx:q[5],nz:q[6],x:q[0],y:q[1],z:q[2],w:q[3],h:q[4],s:R(),d:Math.hypot(q[0]-x,(q[1]-y)*.7,q[2]-z)})).sort((p,q)=>p.d-q.d)}
  function steek(o,x,y,z,gen=0){if(o.s||nr>=254)return false;const n=++nr,b=o.b,k=n*4;y=Math.min(Math.max(y,b.g+.5),b.g+b.h);
    // binnen het grondplan altijd, net erbuiten (dakrand) enkel waar nog niets staat
    for(let j=Math.max(0,Math.floor(o.z0+wz)-1);j<=Math.min(gh-1,o.z1+wz+1);j++)for(let i=Math.max(0,Math.floor(o.x0+wx)-1);i<=Math.min(gw-1,o.x1+wx+1);i++){const X=i+.5-wx,Z=j+.5-wz,q=j*gw+i;if(binnen(o,X,Z)||!id[q]&&dicht(o,X,Z)[0]<.75)id[q]=n}tI.needsUpdate=true;
    o.s={n,t:0,D:55+R()*30,x,y,z,gen,L:haarden(o,x,y,z),slaat:12+R()*8,dak:11+R()*7,r:0,ver:Math.max(o.x1-o.x0,o.z1-o.z0)+b.h};st[k]=x;st[k+1]=y;st[k+2]=z;st[k+3]=1;st[1024+k]=st[1024+k+1]=0;tS.needsUpdate=true;live.push(o);
    if(Math.hypot(x-P.x,z-P.z)<90){burst(x,y+.6,z,26,6,.07,['#cfe6ea','#eef8fa','#9fb8bd','#3a3a3d'],1.2);nz(.3,.35,6500,2500)}return true}
  // een gebouw dat al een tijd brandt, stort bij een tweede klap meteen in
  const knal=(x,y,z,k)=>{const r=5.6*k;for(const o of B){if(o.s&&!o.s.in&&o.s.t>10&&(binnen(o,x,z)||dicht(o,x,z)[0]<r*.8))o.s.D=Math.min(o.s.D,o.s.t-3);if(o.s||x<o.x0-r||x>o.x1+r||z<o.z0-r||z>o.z1+r||y>o.b.g+(o.b.r?o.b.r[2]:o.b.h)+r)continue;const[d,p]=dicht(o,x,z),q=binnen(o,x,z)?0:d;if(q>=r)continue;o.hit+=2.1*k*(1-q/r);if(o.hit>=1)steek(o,p[0],y,p[1])}};
  function stap(o,dt){const s=o.s,k=s.n*4;s.t+=dt;s.r=Math.min(s.ver,1.5+s.t*1.15);const uit=Math.max(0,Math.min(1,(s.t-s.D)/14));s.g=Math.min(1,s.t/3)*(1-uit);
    if(!s.in&&!s.geblust&&s.t>s.D+2.5){s.in=true;api.instort&&api.instort(o);const L=[];for(let i=0;i<60&&L.length<Math.min(12,3+o.a/14);i++){const X=o.x0+R()*(o.x1-o.x0),Z=o.z0+R()*(o.z1-o.z0);if(binnen(o,X,Z))L.push({x:X,y:Math.max(o.b.g,world.H(X,Z))+.5,z:Z,w:1.5+R(),h:1.1+R()*1.3,s:R(),d:0})}s.L=L;s.dak=s.slaat=0;s.D=s.t+20+R()*12;s.g=.7}
    st[k+3]=s.r+3;st[1024+k]=s.in?Math.max(.55,(st[1024+k]||1)-dt*.25):Math.min(1,s.t/9);st[1024+k+1]=s.g;
    const d=Math.hypot(s.x-P.x,s.z-P.z);s.af=d;
    if(s.dak&&s.t>s.dak){s.dak=0;const X=(o.x0+o.x1)/2,Z=(o.z0+o.z1)/2,Y=o.b.g+(o.b.r?o.b.r[2]:o.b.h);if(d<110){fx.ball(X,Y,Z,1.5);burst(X,Y,Z,26,9,.22,['#1a1a1c','#4a2f24','#7a3c28','#ffb040'],2);nz(Math.min(.5,12/(d+12)),1.1,700,60);fx.bump(Math.min(.35,6/(d+8)))}}
    if(s.slaat&&s.t>s.slaat){s.slaat=0;if(s.gen<2&&live.length<12){const L=buren(o,1.5).filter(q=>!q.s&&q.a>25).map(q=>{for(const v of[...q.p]){const[e,p]=dicht(o,...v);if(e<1.3)return[q,p]}for(const v of o.p){const[e,p]=dicht(q,...v);if(e<1.3)return[q,p]}return null}).filter(Boolean);if(L.length&&R()<.55){const[q,p]=L[R()*L.length|0];steek(q,p[0],q.b.g+Math.max(1,q.b.h-1),p[1],s.gen+1)}}}
    return s.t<s.D+34}
  function update(dt){U.bT.value+=dt;if(!live.length&&!los.length){if(g.instanceCount)g.instanceCount=0;return}
    const uit=new Set(live.slice().filter(o=>!stap(o,dt)));live=live.filter(o=>!uit.has(o));tS.needsUpdate=true;live.sort((a,b)=>a.s.af-b.s.af);
    let n=0,pijn=false,dn=26,licht=null;const pr=(tik-=dt)<0;if(pr)tik=.5;
    live.forEach((o,q)=>{const s=o.s;if(s.af>330)return;let c=0;const max=q<3?52:18;const act=[];
      for(const h of s.L){if(h.d>s.r)break;if(c++>=max)break;const k=Math.min(1,(s.r-h.d)/3)*s.g;if(k<.03)continue;act.push(h);const d=Math.hypot(h.x-P.x,h.z-P.z);if(d<dn){dn=d;licht=h}if(d<1.7&&Math.abs(h.y-P.y-1)<2.2)pijn=true;
        if(n<N){pos[n*3]=h.x;pos[n*3+1]=h.y;pos[n*3+2]=h.z;dat[n*4]=h.w*(.6+.4*k);dat[n*4+1]=h.h*(.35+.65*k);dat[n*4+2]=h.s;dat[n*4+3]=Math.min(1,k*1.6);n++}
        if(pr)for(const b of bots)if(!b.T.fly&&b.T.big===undefined&&Math.hypot(b.x-h.x,b.z-h.z)<1.6&&Math.abs(h.y-b.y-1)<2)harm(b,14,false,0,0,0)}
      if(q<4){const r=act.length?Math.min(9,4+act.length*.25):s.t>s.D?1.6:0;if(R()<dt*r){const h=act.length?act[R()*act.length|0]:s.L[R()*s.L.length|0];if(h){const v=.045+R()*.04;fx.puff(h.x,h.y+h.h*.6,h.z,{vx:.8+R()*.6,vy:2.4+R()*1.6,vz:.2+R()*.4,s:2.2,e:9,a:act.length?.62:.26,r:v,G:v*.95,b:v*.95,l:4+R()*2,dr:.12})}}
        if(act.length&&s.af<60&&R()<dt*9){const h=act[R()*act.length|0];fx.puff(h.x+(R()-.5),h.y+h.h*.5,h.z+(R()-.5),{vx:(R()-.2)*2,vy:3+R()*3,vz:(R()-.5)*2,s:.09,e:-.05,a:1,r:1,G:.6,b:.2,g:1,l:1+R()*1.3})}}});
    // losse vlammen van bomen
    for(const[x,y,z,w,h,s,k]of los){const d=Math.hypot(x-P.x,z-P.z);if(d<dn){dn=d;licht={x,y,z}}if(d<1.4&&Math.abs(y-P.y-1)<2)pijn=true;if(n<N){pos[n*3]=x;pos[n*3+1]=y;pos[n*3+2]=z;dat[n*4]=w;dat[n*4+1]=h;dat[n*4+2]=s;dat[n*4+3]=Math.min(1,k*1.6);n++}}los.length=0;
    g.instanceCount=n;aP.needsUpdate=aD.needsUpdate=true;
    if(licht&&(dn<20||!fx.licht.intensity)){fx.licht.position.set(licht.x+(P.x-licht.x)/(dn+.1)*1.6,licht.y+1,licht.z+(P.z-licht.z)/(dn+.1)*1.6);fx.licht.intensity=48+R()*22}
    if(pijn&&pr)ouch(5);
    // knetteren
    if(licht&&(kraak-=dt)<0){kraak=.05+R()*.22;nz(Math.min(.1,.5/(dn+4)),.02+R()*.05,2500+R()*3500,700)}}
  const reset=()=>{for(const o of B){o.s=null;o.hit=0}live=[];nr=0;id.fill(0);st.fill(0);tI.needsUpdate=tS.needsUpdate=true;g.instanceCount=0};
  const api={los,
    // water op de brand: genoeg water redt het gebouw van instorten
    blus(o,dt){const s=o.s;if(!s||s.in||s.geblust)return;s.nat=(s.nat||0)+dt;s.slaat=0;if(s.nat>20){s.geblust=true;s.D=Math.min(s.D,s.t-5);api.gered&&api.gered(o)}},binnen,dicht,buren,instort:null,update,knal,reset,steek,B,get live(){return live},get n(){return g.instanceCount}};return api}
