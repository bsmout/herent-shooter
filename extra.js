// Extra effecten: brandende bomen, omvallende lantaarns, waterleidingen, elektrische vonken, as in de lucht, lichtflits en vertraagde tijd.
function initExtra(E){
  const{P,world,fx,brand,sloop,nz,tone,burst}=E,R=Math.random,{H,trees,lamps}=world,M4=THREE.Matrix4,far=(x,z)=>Math.hypot(x-P.x,z-P.z);
  const klank=(...a)=>{if(E.ac&&!E.mute)tone(...a)},later=[],vuurB=new Set,vallen=new Set,water=[],vonk=[],kleur=new THREE.Color,A=new M4,T=new M4,Q=new M4;
  const rustig=matchMedia('(prefers-reduced-motion:reduce)').matches,$=i=>document.getElementById(i);
  for(const o of[...trees,...lamps]){o.basis=o.parts.map(([m,i])=>{const b=new M4;m.getMatrixAt(i,b);return b});o.kl=o.parts.map(([m,i])=>{if(!m.instanceColor)return null;const c=new THREE.Color;m.getColorAt(i,c);return c})}
  const verf=(o,f)=>o.groen?o.f=f:o.parts.forEach(([m,i],k)=>{if(o.kl[k]){m.setColorAt(i,kleur.copy(o.kl[k]).multiplyScalar(f));m.instanceColor.needsUpdate=true}});
  const zet=(o,f)=>o.groen?(o.k=1):o.parts.forEach(([m,i],k)=>{m.setMatrixAt(i,f?f(k,o.basis[k]):o.basis[k]);m.instanceMatrix.needsUpdate=true});
  // ---- bomen: de kruin brandt, verkoolt en valt weg
  function steek(t){if(t.br)return;t.br={t:0,L:Array.from({length:7},(_,i)=>{const a=i*2.4+R(),q=t.w*(.65+R()*.35);return{x:t.x+Math.cos(a)*q,y:t.y+t.h*(.32+.45*(i/7)),z:t.z+Math.sin(a)*q,w:t.w*(.8+R()*.5),h:t.h*(.28+R()*.16),s:R()}})};vuurB.add(t)}
  function boomStap(t,dt){const b=t.br;b.t+=dt;const k=Math.min(1,b.t/2.5)*Math.min(1,Math.max(0,(20-b.t)/6)),d=far(t.x,t.z);if(k>.03&&d<260)for(const h of b.L)brand.los.push([h.x,h.y,h.z,h.w*(.5+.5*k),h.h*(.4+.6*k),h.s,k]);
    if((b.v=(b.v||0)-dt)<0){b.v=.2;verf(t,Math.max(.05,1-b.t/7));const s=Math.max(.02,1-Math.max(0,b.t-7)/12);if(t.blad&&b.t>7)t.k=s}
    if(d<110){if(R()<dt*5*k)fx.puff(t.x+(R()-.5)*t.w,t.y+t.h*.9,t.z+(R()-.5)*t.w,{vx:.9,vy:2.6+R(),vz:.3,s:1.6,e:5.5,a:.5,r:.06,G:.055,b:.05,l:3.5+R()*2,dr:.15});if(R()<dt*12*k)fx.puff(t.x+(R()-.5)*t.w*1.6,t.y+t.h*(.4+R()*.5),t.z+(R()-.5)*t.w*1.6,{vx:1+R()*2,vy:R()*2-.6,vz:(R()-.5)*2,s:.12,e:-.07,a:1,r:1,G:.5,b:.12,g:1,l:1.2+R()*1.4})}
    if(b.t>20)vuurB.delete(t)}
  // ---- lantaarns: kop stuk of de hele paal om
  const kop=l=>[l.p.x+Math.cos(l.r)*1.35,l.p.y+6.44,l.p.z-Math.sin(l.r)*1.35];
  function kapot(l){if(l.stuk)return;l.stuk=true;const[x,y,z]=l.om?[l.p.x,l.p.y+1,l.p.z]:kop(l);stroom(x,y,z,2.2);burst(x,y,z,16,3,.05,['#eef8fa','#ffe9a8','#9fb8bd'],1);nz(Math.min(.3,4/(far(x,z)+7)),.2,7000,3000)}
  function om(l,dx,dz){if(l.om)return;const q=Math.hypot(dx,dz)||1;kapot(l);l.om={t:0,a:0,v:.5,x:dz/q,z:-dx/q};if(l.paal)l.paal.off=true;vallen.add(l);nz(Math.min(.35,5/(far(l.p.x,l.p.z)+8)),.5,1400,200)}
  function valStap(l,dt){const o=l.om;o.v+=(1.2+4*Math.sin(o.a))*dt;o.a+=o.v*dt;let klaar=false;if(o.a>1.52){o.a=1.52;if(o.v>.9){o.v*=-.22;nz(Math.min(.45,7/(far(l.p.x,l.p.z)+8)),.3,900,130);klank(180,Math.min(.2,2/(far(l.p.x,l.p.z)+6)),.5,140);for(let i=0;i<6;i++)fx.puff(l.p.x+o.z*-i,H(l.p.x,l.p.z)+.2,l.p.z+o.x*i,{vy:.6,s:.5,e:1.6,a:.3,r:.4,G:.37,b:.33,l:1})}else klaar=true}
    T.makeTranslation(l.p.x,l.p.y+.1,l.p.z).multiply(Q.makeRotationAxis(new THREE.Vector3(o.x,0,o.z),o.a)).multiply(A.makeTranslation(-l.p.x,-l.p.y,-l.p.z));zet(l,(k,m)=>new M4().multiplyMatrices(T,m));if(klaar)vallen.delete(l)}
  // blauwwitte vonken met geknetter
  function stroom(x,y,z,l){vonk.push({x,y,z,l,n:0})}
  function vonkStap(v,dt){v.l-=dt;if((v.n-=dt)>0)return;v.n=.04+R()*.28;const d=far(v.x,v.z);if(d>90)return;fx.puff(v.x,v.y,v.z,{vy:0,s:.7+R()*.8,e:.4,a:.9,r:.6,G:.8,b:1,g:1,l:.07});for(let i=0;i<5;i++){const a=R()*6.28,q=1.5+R()*3;fx.puff(v.x,v.y,v.z,{vx:Math.cos(a)*q,vy:R()*3,vz:Math.sin(a)*q,s:.09,e:-.06,a:1,r:.75,G:.88,b:1,g:1,l:.3+R()*.4})}nz(Math.min(.14,1.4/(d+6)),.05,6000,2200);klank(90+R()*60,Math.min(.08,.8/(d+6)),.05,60,0,'sawtooth')}
  // ---- gesprongen waterleiding, met een plas die groeit en weer opdroogt
  const plasG=new THREE.CircleGeometry(1,40).rotateX(-Math.PI/2);{const p=plasG.attributes.position;for(let i=1;i<p.count;i++){const a=(i-1)/(p.count-2)*6.2832,f=.8+.12*Math.sin(a*3+1)+.1*Math.sin(a*5);p.setX(i,p.getX(i)*f);p.setZ(i,p.getZ(i)*f)}}
  const plassen=[0,1,2,3,4].map(()=>{const m=new THREE.Mesh(plasG,new THREE.MeshStandardMaterial({color:0x1c2228,roughness:.04,metalness:.55,envMapIntensity:1.5,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-9,polygonOffsetUnits:-18}));m.visible=false;E.scene.add(m);return{m,t:0,l:0}});let pi=0;
  function bron(x,z,l){water.push({x,y:H(x,z),z,t:0,l});const p=plassen[pi++%5],e=.8,nx=H(x-e,z)-H(x+e,z),nz_=H(x,z-e)-H(x,z+e);Object.assign(p,{t:0,l:l+22});p.m.position.set(x,H(x,z)+.07,z);p.m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(nx,2*e,nz_).normalize());p.m.visible=true}
  function waterStap(w,dt){w.t+=dt;const k=Math.min(1,w.t*3)*Math.min(1,Math.max(0,(w.l-w.t)/3)),d=far(w.x,w.z);if(d<120){for(let i=0,n=dt*75*k;i<n;i++){if(n-i<1&&R()>n-i)break;const a=R()*6.28,q=R()*1.3;fx.puff(w.x,w.y+.2,w.z,{vx:Math.cos(a)*q+.5,vy:(8+R()*5)*k,vz:Math.sin(a)*q,s:.34,e:2.1,a:.5,r:.72,G:.8,b:.86,l:1.1+R()*.5,dr:.05,zw:9})}if(R()<dt*7*k){const a=R()*6.28,q=1+R()*2.4;fx.puff(w.x+Math.cos(a)*q+.6,w.y+.15,w.z+Math.sin(a)*q,{vy:.6,s:.4,e:1.3,a:.24,r:.75,G:.8,b:.84,l:.6})}if((w.g=(w.g||0)-dt)<0){w.g=.16;nz(Math.min(.09,.9/(d+7))*k,.24,3800,900,'bandpass')}}for(const t of vuurB)if(t.br.t<13&&Math.hypot(t.x-w.x,t.z-w.z)<5)t.br.t=14;return w.t<w.l}
  // ---- scherm: flits bij een klap vlakbij, gloed van brand
  const flits=$('flits'),waas=$('waas');let laatst=-9,tijd=0,traag=0,gloed=0;
  function knal(x,y,z,k){const d=Math.hypot(x-P.x,y-P.y-1.5,z-P.z);
    for(const t of trees)if(!t.br){const q=Math.hypot(t.x-x,t.z-z);if(q<4.2*k+t.w*.5&&y<t.y+t.h+3)steek(t)}
    for(const l of lamps)if(!l.om){const q=Math.hypot(l.p.x-x,l.p.z-z);if(q<3.6*k)om(l,l.p.x-x,l.p.z-z);else if(q<7*k)kapot(l)}
    if(k>=1.2&&y-H(x,z)<1.6&&water.length<4&&!world.blocked(x,z)&&R()<.4){bron(x,z,14+R()*8);burst(x,H(x,z)+.3,z,20,7,.2,['#55585c','#3a3a3d','#7d7a72'],1.4)}
    if(d<16*k&&E.play){if(!rustig&&tijd-laatst>.5){laatst=tijd;const o=Math.min(.42,.5*(1-d/(17*k)));flits.style.transition='none';flits.style.opacity=o;requestAnimationFrame(()=>{flits.style.transition='opacity .45s';flits.style.opacity=0})}if(d<9*k)klank(3600,.035*(1-d/(9*k)),1.9,3500,0,'sine')}}
  // raakt een kogel een lantaarnkop? [lantaarn, afstand] of null
  function schot(ox,oy,oz,d,max){let r=null,b=max;for(const l of lamps){if(l.stuk||l.om)continue;const X=l.p.x-ox,Z=l.p.z-oz;if(X*X+Z*Z>8100)continue;const k=kop(l),cx=k[0]-ox,cy=k[1]-oy,cz=k[2]-oz,t=cx*d.x+cy*d.y+cz*d.z;if(t<0||t>b)continue;if(cx*cx+cy*cy+cz*cz-t*t<.16){b=t;r=l}}return r?[r,b]:null}
  let stof=0,buur=0;
  function update(dt){tijd+=dt;for(let i=later.length;i--;)if((later[i][0]-=dt)<=0)later.splice(i,1)[0][1]();
    for(const t of vuurB)boomStap(t,dt);for(const l of vallen)valStap(l,dt);for(let i=vonk.length;i--;){vonkStap(vonk[i],dt);if(vonk[i].l<=0)vonk.splice(i,1)}for(let i=water.length;i--;)if(!waterStap(water[i],dt))water.splice(i,1);
    for(const p of plassen)if(p.m.visible){p.t+=dt;const s=Math.min(4.6,.6+p.t*.42);p.m.scale.setScalar(s);p.m.material.opacity=.72*Math.min(1,p.t,Math.max(0,(p.l-p.t)/9));if(p.t>p.l)p.m.visible=false}
    for(const w of water)for(const o of brand.live)if(w.x>o.x0-9&&w.x<o.x1+9&&w.z>o.z0-9&&w.z<o.z1+9)brand.blus(o,dt*.6);
    // brandende huizen steken bomen vlakbij aan
    if((buur-=dt)<0){buur=.6;for(const o of brand.live)if(o.s.g>.6&&!o.in)for(const t of trees)if(!t.br&&t.x>o.x0-6&&t.x<o.x1+6&&t.z>o.z0-6&&t.z<o.z1+6&&R()<.12&&brand.dicht(o,t.x,t.z)[0]<t.w*.6+1)steek(t)}
    // as en gloeiende vonken op de wind
    let v=0;for(const o of brand.live)v+=o.s.g*Math.max(0,1-o.s.af/110);for(const t of vuurB)v+=.2*Math.max(0,1-far(t.x,t.z)/60);v=Math.min(1,v/2);gloed+=(v-gloed)*Math.min(1,dt*.8);waas.style.opacity=(gloed*.75).toFixed(2);
    if(v>.05&&R()<dt*(6+16*v)){const a=R()*6.28,q=2+R()*13,x=P.x+Math.cos(a)*q,z=P.z+Math.sin(a)*q,g=R()<.3;fx.puff(x,P.y+1+R()*6,z,g?{vx:1.6,vy:.3+R(),vz:.5,s:.05,e:-.02,a:1,r:1,G:.5,b:.12,g:1,l:2+R()*2}:{vx:1.1+R(),vy:-.55-R()*.4,vz:.4,s:.05+R()*.04,e:0,a:.75,r:.5,G:.48,b:.46,l:4+R()*2,dr:.02})}
    // stof onder de voeten op het puin
    const n=Math.hypot(P.vx,P.vz);if(!P.air&&n>2&&world.opPuin(P.x,P.z)>.05&&(stof-=dt*n)<0){stof=1.6;for(let i=0;i<3;i++)fx.puff(P.x+(R()-.5)*.5,P.y+.1,P.z+(R()-.5)*.5,{vx:P.vx*.1,vy:.5,vz:P.vz*.1,s:.3,e:1.2,a:.3,r:.4,G:.36,b:.32,l:.9});nz(.07,.08,1500,350)}
    const c=E.auto;if(c&&Math.abs(c.v)>7)for(const l of lamps)if(!l.om&&Math.hypot(l.p.x-c.p.x,l.p.z-c.p.z)<2.7){const s=Math.sign(c.v);om(l,Math.cos(c.r)*s,-Math.sin(c.r)*s);c.v*=.7;fx.hurt(c,14,null);fx.bump(.3)}}
  const reset=()=>{for(const t of trees)if(t.br){t.br=null;zet(t);verf(t,1)}for(const l of lamps){if(l.om)zet(l);l.stuk=false;l.om=null;if(l.paal)l.paal.off=false}vuurB.clear();vallen.clear();for(const p of plassen)p.m.visible=false;water.length=vonk.length=later.length=0;traag=gloed=0;waas.style.opacity=flits.style.opacity=0;laatst=-9};
  return{bron,knal,schot,kapot,om,steek,stroom,update,reset,water,vuurB,
    // robot gesneuveld: kortsluiting in het wrak
    wrak(b){for(let i=0,n=b.T.big?4:1;i<n;i++)later.push([.15+i*.3,()=>stroom(b.x+(R()-.5)*(b.T.big?2:.6),(b.T.fly?H(b.x,b.z):b.y)+.4+R()*(b.T.big?1.5:.4),b.z+(R()-.5)*(b.T.big?2:.6),b.T.big?2.4:1.1)])},
    vertraag(s){if(!rustig)traag=s},
    // tijdsfactor voor het spel; loopt vlot terug naar normaal
    tempo(raw){if(traag<=0)return 1;traag-=raw;return traag>.5?.3:Math.min(1,1-.7*Math.max(0,traag)/.5)}}}
