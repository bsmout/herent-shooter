// Bomen en hagen: vertakte stammen met twijgen uit gescande bladeren (groen.webp, 4x4 cellen, zie tools/bladatlas.py).
// Per soort één dicht model (dichtbij) en één licht model (veraf); elke boom kiest elk beeld zelf, dus er zijn maar een dertigtal tekenopdrachten.
function initGroen({scene,atlas,schors,H}){
  let zaad=20261225;const R=()=>{zaad=zaad*1664525+1013904223>>>0;return zaad/4294967296},V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const tex=(im,rep)=>{const t=new THREE.Texture(im);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;return t};
  const stil=matchMedia('(prefers-reduced-motion:reduce)').matches,tijd={get value(){return stil?0:performance.now()/1000%3600}};
  const bladM=new THREE.MeshLambertMaterial({map:tex(atlas),alphaTest:.4,side:THREE.DoubleSide,vertexColors:true}),houtM=new THREE.MeshLambertMaterial({map:tex(schors,true),vertexColors:true});
  bladM.onBeforeCompile=s=>{s.uniforms.tijd=tijd;
    s.vertexShader='uniform float tijd;attribute float zwaai;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
{float f=instanceMatrix[3].x*.31+instanceMatrix[3].z*.23;transformed+=zwaai*vec3(sin(tijd*1.3+f+position.y*5.),.35*sin(tijd*2.3+f+position.x*17.),cos(tijd*1.1+f+position.z*9.));}
#endif`);
    s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
      // verkleinde bladeren worden anders doorzichtig en de boom veraf kaal
      .replace('#include <map_fragment>','#include <map_fragment>\n{vec2 q=vMapUv*2048.,a=dFdx(q),b=dFdy(q);float kaal=step(.5,vMapUv.y)*step(vMapUv.y,.75)*step(.25,abs(vMapUv.x-.5));diffuseColor.a*=1.+mix(.3,.1,kaal)*max(0.,.5*log2(max(dot(a,a),dot(b,b))));}')};
  // ---- bouwstenen
  const maak=()=>({p:[],n:[],u:[],c:[],z:[],ix:[]}),geo=(g,dy=0)=>{const b=new THREE.BufferGeometry(),a=(k,v,s)=>b.setAttribute(k,new THREE.Float32BufferAttribute(v,s));a('position',g.p,3);a('normal',g.n,3);a('uv',g.u,2);a('color',g.c,3);a('zwaai',g.z,1);b.setIndex(g.ix);if(dy)b.translate(0,dy,0);return b};
  const cel=(k,a,b)=>[(k%4+.008+a*.984)/4,1-((k>>2)+1-.008-b*.984)/4];
  function kaart(g,k,p,d,zij,l,br,mid,licht,buig=0){const b=g.p.length/3;for(const[i,j]of[[-.5,0],[.5,0],[.5,1],[-.5,1]]){const v=p.clone().addScaledVector(d,j*l).addScaledVector(zij,i*br);v.y-=j*buig*l;const m=v.clone().sub(mid).normalize();m.y+=.25;m.normalize();g.p.push(v.x,v.y,v.z);g.n.push(m.x,m.y,m.z);g.u.push(...cel(k,i+.5,j));const w=licht*(.75+.25*j);g.c.push(w,w,w);g.z.push(.002+.007*j)}g.ix.push(b,b+1,b+2,b,b+2,b+3)}
  function buis(g,pts,r0,r1,n){const b=g.p.length/3;let l=0;pts.forEach((p,i)=>{const t=(pts[Math.min(i+1,pts.length-1)].clone().sub(pts[Math.max(0,i-1)])).normalize(),a=Math.abs(t.y)<.9?V(0,1,0):V(1,0,0),x=a.cross(t).normalize(),y=t.clone().cross(x),r=r0+(r1-r0)*i/(pts.length-1);if(i)l+=p.distanceTo(pts[i-1]);for(let k=0;k<=n;k++){const h=k/n*6.2832,m=x.clone().multiplyScalar(Math.cos(h)).addScaledVector(y,Math.sin(h));g.p.push(p.x+m.x*r,p.y+m.y*r,p.z+m.z*r);g.n.push(m.x,m.y,m.z);g.u.push(k/n*Math.max(1,Math.round(r0*60)),l*5);const c=.75+.25*Math.min(1,p.y*2);g.c.push(c,c,c);g.z.push(0)}});for(let i=0;i<pts.length-1;i++)for(let k=0;k<n;k++){const q=b+i*(n+1)+k;g.ix.push(q,q+1,q+n+2,q,q+n+2,q+n+1)}}
  const richt=(d,hoek,rond)=>{const a=Math.abs(d.y)<.95?V(0,1,0):V(1,0,0),x=a.cross(d).normalize(),y=d.clone().cross(x);return d.clone().multiplyScalar(Math.cos(hoek)).addScaledVector(x,Math.sin(hoek)*Math.cos(rond)).addScaledVector(y,Math.sin(hoek)*Math.sin(rond)).normalize()};
  // ---- loofboom van hoogte 1, kroonstraal ongeveer .34
  const MID=V(0,.6,0);
  function loof(o){const hout=maak(),houtV=maak(),bl=[],stam=[V(0,-.06,0)];let p=V(0,0,0);const lean=R()*6.28;
    for(let i=0;i<=6;i++){stam.push(p.clone());p=p.clone().add(V(Math.cos(lean+i)*.012*(i>1),.115,Math.sin(lean+i*1.3)*.012*(i>1)))}
    buis(hout,stam,.021,.006,8);buis(houtV,[stam[0],stam[4],stam[7]],.021,.007,5);buis(hout,[V(0,-.06,0),V(0,.03,0)],.031,.02,8);
    const op=t=>{const f=t*(stam.length-2)+1,i=Math.min(stam.length-2,Math.floor(f));return stam[i].clone().lerp(stam[i+1],f-i)};
    for(let i=0;i<o.takken;i++){const t=o.laag+(1-o.laag)*(i+.3)/o.takken,h=i*2.39996+R()*.5,s=op(t),f=(t-o.laag)/(1-o.laag),L=(o.breed*(.62+.38*Math.sin(Math.PI*Math.min(1,f*.85+.2))))*(1-.35*f)*(.85+R()*.3);let d=V(Math.cos(h)*Math.cos(o.steil+f*.5),Math.sin(o.steil+f*.5),Math.sin(h)*Math.cos(o.steil+f*.5)),q=s.clone();const pts=[q];
      for(let j=0;j<4;j++){d=richt(d,.16*R(),R()*6.28);d.y+=.05;d.normalize();q=q.clone().addScaledVector(d,L/4);pts.push(q)}
      buis(hout,pts,.0095*(1-.4*f),.003,5);if(i%2===0)buis(houtV,[pts[0],pts[2],pts[4]],.01,.003,3);
      for(let j=1;j<=4;j++)for(let k=0;k<o.zij;k++){const dd=richt(d,j===4&&!k?.15:.5+R()*.6,h+k*3.14+j*1.7+R()),l=o.tak*(.75+R()*.4)*(j===4?1:.85),e=pts[j];if(o.kaal||k%2===0){const m=e.clone().addScaledVector(dd,l*.35);buis(hout,[e,m],.0035,.002,3);bl.push([m,dd,l])}else bl.push([e,dd,l])}}
    for(let i=0;i<6;i++)bl.push([op(.82+.1*(i%2)),richt(V(0,1,0),.45+R()*.6,i*1.05+R()),o.tak*.8]);
    const G=maak(),F=maak();bl.forEach(([e,d,l],i)=>{const zij=richt(d,1.5708,R()*6.28),k=o.cel[i%o.cel.length],top=e.clone().addScaledVector(d,l*.6),r=Math.hypot((top.x)/.34,(top.y-.6)/.4,(top.z)/.34),li=o.kaal?1.5:Math.min(1.08,.45+.5*r+.18*(top.y-.6));kaart(G,k,e,d,zij,l*1.15,l*1.15,MID,li,o.hang||0);
      if(i%o.elk===0)kaart(F,k,e.clone().addScaledVector(d,-l*.25),d,zij,l*o.groot,l*o.groot,MID,li*.97)});
    return[geo(hout),geo(houtV),geo(G,-.6),geo(F,-.6)]}
  // ---- fijnspar: stam met kransen van hangende takken
  function spar(){const hout=maak(),houtV=maak(),G=maak(),F=maak();buis(hout,[V(0,-.06,0),V(0,.5,0),V(0,.97,0)],.02,.003,7);buis(houtV,[V(0,-.06,0),V(0,.5,0)],.02,.01,4);
    for(let i=0;i<30;i++){const f=i/29,y=.07+.86*f,L=.33*Math.pow(1-f,.85)*(.82+R()*.3)+.035,n=f>.8?3:5;for(let k=0;k<n;k++){const h=k/n*6.2832+i*2.4+R()*.5,d=V(Math.cos(h),-.12+.55*f+(R()-.5)*.15,Math.sin(h)).normalize(),z=V(-Math.sin(h),(R()-.5)*1.7,Math.cos(h)).normalize(),li=1.05+.5*f+R()*.25;kaart(G,k%2?3:14,V(0,y,0),d,z,L*1.12,L*.95,V(0,y-.2,0),li,.18);if((i+k)%3===0)kaart(F,3,V(0,y,0),d,z,L*1.2,L*1.7,V(0,y-.2,0),li,.18)}}
    kaart(G,14,V(0,.88,0),V(0,1,0),V(1,0,0),.13,.07,V(0,.8,0),1);kaart(G,14,V(0,.88,0),V(0,1,0),V(0,0,1),.13,.07,V(0,.8,0),1);kaart(F,14,V(0,.88,0),V(0,1,0),V(1,0,0),.13,.07,V(0,.8,0),1);
    return[geo(hout),geo(houtV),geo(G,-.6),geo(F,-.6)]}
  const B={takken:15,laag:.3,breed:.3,steil:.45,zij:2,tak:.2,elk:3,groot:1.95};
  const SOORT=[{...B,cel:[0]},{...B,cel:[5,0,5],takken:16,steil:.7,breed:.28},{...B,cel:[1],breed:.32},{...B,cel:[6,1,6],steil:.55},{...B,cel:[2],breed:.34,steil:.3,takken:15},{...B,cel:[4,7],kaal:1,zij:2,tak:.24,elk:2,groot:1.3,steil:.65},{...B,cel:[7,4],kaal:1,zij:2,tak:.26,elk:2,groot:1.3,steil:.35,breed:.33},null];
  // ---- bomen
  const lijst=SOORT.map(()=>[]),M=new THREE.Matrix4,q=new THREE.Quaternion,Y=V(0,1,0),kl=new THREE.Color;let mesh=null;
  function boom(own,soort,t,r){own.groen=true;own.f=1;own.k=1;own.r=r;own.t=t;own.s=soort;own.b=own.w/.34;own.kr=(R()-.5)*.24;lijst[soort].push(own)}
  function klaar(){mesh=SOORT.map((o,s)=>{const L=lijst[s];if(!L.length)return null;const g=o?loof(o):spar();return g.map((x,j)=>{const m=new THREE.InstancedMesh(x,j<2?houtM:bladM,L.length);m.setColorAt(0,kl.set(1,1,1));m.count=0;m.frustumCulled=false;m.castShadow=j%2===0;m.receiveShadow=true;m.matrixAutoUpdate=false;if(j>1)m.renderOrder=2;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.instanceColor.setUsage(THREE.DynamicDrawUsage);scene.add(m);return m})})}
  const fr=new THREE.Frustum,bol=new THREE.Sphere;
  // elk beeld: dichtbij alles (ook voor de schaduw achter je), veraf enkel wat in beeld staat
  function update(cam,k=1){if(!mesh)return;cam.updateMatrixWorld();fr.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));const cx=cam.position.x,cz=cam.position.z,D=58*k;
    mesh.forEach((m,s)=>{if(!m)return;const n=[0,0,0,0];for(const t of lijst[s]){const d=Math.hypot(t.x-cx,t.z-cz),dicht=d<D;if(!dicht){bol.center.set(t.x,t.y+t.h*.5,t.z);bol.radius=Math.max(t.h*.6,t.w*1.3);if(!fr.intersectsSphere(bol))continue}
        q.setFromAxisAngle(Y,t.r);const j=dicht?0:1,f=t.f*t.t;
        if(dicht||d<330){M.compose(bol.center.set(t.x,t.y,t.z),q,sch.set(t.b,t.h,t.b));m[j].setMatrixAt(n[j],M);m[j].setColorAt(n[j]++,kl.setScalar(t.f*(.8+.2*t.t)))}
        if(t.k>.03){M.compose(bol.center.set(t.x,t.y+t.h*.6,t.z),q,sch.set(t.b*t.k,t.h*t.k,t.b*t.k));m[j+2].setMatrixAt(n[j+2],M);m[j+2].setColorAt(n[j+2]++,s<2?kl.setRGB(f*(1+t.kr),f*.84,f*.8):kl.setRGB(f*(1+t.kr),f,f*(1-t.kr)))}}
      m.forEach((o,j)=>{o.count=n[j];o.visible=n[j]>0;if(n[j])for(const a of[o.instanceMatrix,o.instanceColor]){a.clearUpdateRanges&&a.clearUpdateRanges();a.addUpdateRange&&a.addUpdateRange(0,n[j]*a.itemSize);a.needsUpdate=true}})})}
  const sch=V(1,1,1);
  // ---- hagen: hobbelige wand met uitstekende twijgen; 0 buxus, 1 beuk, 2 thuja, 3 laurier
  const bult=(x,y,z)=>.035*Math.sin(x*3.1+y*4+z*5)+.03*Math.sin(x*7.3-y*6+1)+.02*Math.sin(x*13+z*9+y*11);
  function haagG(k){const w=maak(),tw=maak(),N=12,L=5.7,prof=[[-.3,0],[-.33,.35],[-.33,.7],[-.27,.93],[0,1],[.27,.93],[.33,.7],[.33,.35],[.3,0]],P=(i,j)=>{const x=-L/2+L*i/N,[z,y]=prof[j],e=1-(i===0||i===N?.14:0),b=bult(x,y,z);return V(x,y*(e*.5+.5)+(j>2&&j<6?b*.8:0),(z+Math.sign(z)*b)*e)};
    for(let i=0;i<N;i++)for(let j=0;j<8;j++){const b=w.p.length/3,tu=j<4?j:j-4;for(const[a,c]of[[0,0],[1,0],[1,1],[0,1]]){const p=P(i+a,j+c),n=V(0,.12+Math.max(0,p.y-.75)*3.4,p.z*2.4).normalize(),li=(.5+.5*Math.min(1,p.y*1.1))*(k===2?1.7:1);w.p.push(p.x,p.y,p.z);w.n.push(n.x,n.y,n.z);w.u.push(...cel(8+k,((i%3)+a)/3,(tu+c)/4));w.c.push(li,li,li);w.z.push(0)}w.ix.push(b,b+1,b+2,b,b+2,b+3)}
    for(const e of[0,N]){const b=w.p.length/3,s=e?1:-1;prof.forEach((_,j)=>{const p=P(e,j);w.p.push(p.x,p.y,p.z);w.n.push(s,.15,0);w.u.push(...cel(8+k,(p.z+.4)/1.2,Math.min(1,p.y)));const li=.5+.45*p.y;w.c.push(li,li,li);w.z.push(0)});for(let j=1;j<8;j++)w.ix.push(b,b+j,b+j+1)}
    for(let i=0;i<78;i++){const x=(R()-.5)*L*.98,o=i%3,kant=R()<.5?1:-1,p=o?V(x,.86+R()*.06,(R()-.5)*.5):V(x,.2+R()*.65,kant*.27),d=(o?V((R()-.5)*.7,1,(R()-.5)*.9):V((R()-.5)*.8,.75,kant*.8)).normalize(),z=V(1,0,(R()-.5)*1.6);z.addScaledVector(d,-z.dot(d)).normalize();const l=o?.1+R()*.1:.17+R()*.13;if(o)p.y-=.03;kaart(tw,12+k,p,d,z,l*1.1,l*1.3,V(x,.3,0),(o?.98:.8)*(k===2?1.6:1))}
    return[geo(w),geo(tw)]}
  const hagen=(L,instC)=>{const per=[[],[],[],[]];L.forEach(h=>{const k=Math.floor(Math.abs(Math.sin(Math.round(h.p.x/45)*12.9+Math.round(h.p.z/45)*78.2))*97)%4;per[k].push(Object.assign(h,{r:h.r+(per[k].length%2?Math.PI:0)}))});per.forEach((l,k)=>{if(!l.length)return;const[w,t]=haagG(k);instC(w,bladM,l,true,420);instC(t,bladM,l,false,85)})};
  return{boom,klaar,update,hagen,aantal:()=>lijst.map(l=>l.length)}}
