// Samen spelen: één speler is gastheer, de anderen verbinden rechtstreeks met hem (WebRTC via PeerJS). Stap 1: elkaar zien, rondlopen, rijden, vliegen en schieten in hetzelfde dorp.
// Alles wat binnenkomt, komt van een ander toestel: elk getal en elke naam wordt nagekeken voor het gebruikt wordt.
function initSamen(E){
  const{P,world,scene,cam,fx,rij,tracer,nz,msg}=E,$=i=>document.getElementById(i),V=(x,y,z)=>new THREE.Vector3(x,y,z),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),VOOR='slagomherent-',LET='ABCDEFGHJKMNPQRSTUVWXYZ23456789',MAX=4,KL=['#ffd21f','#38bdf8','#4ade80','#f472b6'],TYPE=[0,4,1,5];
  let peer=null,gast=false,code='',naam='',mijn=0,bezig='',teller=0,hart=0,volg=1,schoon=true;
  const lijnen=new Map,sp=new Map,uit=[],dood={a:new Set,h:new Set};
  try{naam=localStorage.getItem('herent-naam')||''}catch(e){}
  // ---- nakijken van binnenkomende gegevens
  const num=(v,a,b,d=0)=>typeof v==='number'&&isFinite(v)?Math.max(a,Math.min(b,v)):d,heel=(v,b)=>Number.isInteger(v)&&v>=0&&v<b?v:-1,arr=(v,n)=>Array.isArray(v)?v.slice(0,n):[];
  const net=s=>String(s??'').replace(/[^\p{L}\p{N} .'-]/gu,'').trim().slice(0,14)||'Speler',xyz=v=>{v=arr(v,3);return[num(v[0],-4000,4000),num(v[1],-200,600),num(v[2],-4000,4000)]};
  const stand=s=>{s=arr(s,10);const w=arr(s[7],8),k=w[0];let r=null;if(k==='a'){const i=heel(w[1],world.cars.length);if(i>=0)r=['a',i,num(w[2],-99,99),num(w[3],-2,2),num(w[4],-2,2)]}else if(k==='f'){const i=heel(w[1],rij.bikes.length);if(i>=0)r=['f',i,num(w[2],-99,99)]}else if(k==='h')r=['h',0,num(w[2],-99,99),num(w[3],-3,3),num(w[4],-3,3),num(w[5],0,1)];
    return{p:xyz(s[0]),yaw:num(s[1],-999,999),pit:num(s[2],-1.6,1.6),gun:Math.max(0,heel(s[3],4)),vl:num(s[4],0,2)|0,tel:num(s[5],0,1e9)|0,rk:arr(s[6],6).map(xyz),w:r}};
  // ---- mijn eigen toestand
  const rond=v=>Math.round(v*100)/100;
  function ik(){const c=rij.auto,f=rij.fiets;let w=0;if(c&&c.lucht){const h=rij.lucht.h;w=['h',0,rond(c.r),rond(h.rol),rond(h.neus),rond(h.toer)]}else if(c){const i=world.cars.indexOf(c);if(i>=0)w=['a',i,rond(c.r),rond(c.pt||0),rond(c.rl||0)]}else if(f)w=['f',rij.bikes.indexOf(f),rond(f.r)];
    const rk=[];for(const s of E.shots)if(s.me&&rk.length<4)rk.push([rond(s.x),rond(s.y),rond(s.z)]);for(const n of E.nades())if(rk.length<6)rk.push([rond(n.x),rond(n.y),rond(n.z)]);
    return[[rond(P.x),rond(P.y),rond(P.z)],rond(wrap(P.yaw)),rond(P.pitch),E.gun,E.play?P.neer>0?2:0:1,teller,rk,w]}
  // ---- medespelers
  function bord(n,kl){const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d');g.font='800 34px Overpass,Arial';g.textAlign='center';g.textBaseline='middle';const w=Math.min(250,g.measureText(n).width+30);g.fillStyle='#000a';g.beginPath();g.roundRect?g.roundRect(128-w/2,8,w,48,12):g.rect(128-w/2,8,w,48);g.fill();g.fillStyle=kl;g.fillText(n,128,34,236);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false,depthWrite:false,fog:false}));s.renderOrder=20;scene.add(s);return s}
  function erbij(id,n){let o=sp.get(id);if(o){if(o.n!==n){o.n=n;weg3(o.bord);o.bord=bord(n,KL[id%4])}return o}o={id,n,buf:[],tel:-1,bord:bord(n,KL[id%4]),m:{rol:'burger',speler:true,type:TYPE[id%4],lengte:1,x:0,y:0,z:0,yaw:0,v:0,zicht:false,af:0,rij:null,over:0},rk:[],w:null,heli:null,ev:0};o.bord.visible=false;sp.set(id,o);if(id!==mijn)msg(`${n} doet mee`,2);lijst();return o}
  const weg3=o=>{if(!o)return;scene.remove(o);if(o.isSprite){o.material.map.dispose();o.material.dispose()}};
  function eraf(id){const o=sp.get(id);if(!o)return;los(o);weg3(o.bord);weg3(o.heli);o.rk.forEach(weg3);sp.delete(id);msg(`${o.n} is weg`,2);lijst()}
  const los=o=>{if(!o.w)return;if(o.w[0]==='a')rij.extern(o.w[1],null);if(o.w[0]==='f')rij.externF(o.w[1],null);if(o.heli)o.heli.visible=false;o.w=null};
  const nu=()=>performance.now();
  function neem(id,n,s){if(id===mijn)return;const o=erbij(id,n),t=nu();o.buf.push({t,...stand(s)});while(o.buf.length>12)o.buf.shift()}
  // tekenen met een kleine vertraging, zodat de beweging tussen twee berichten vloeiend is
  function teken(dt){const t=nu()-150;for(const o of sp.values()){const b=o.buf;if(!b.length)continue;while(b.length>2&&b[1].t<=t)b.shift();const A=b[0],B=b[1]||A,u=B===A?1:Math.max(0,Math.min(1.25,(t-A.t)/Math.max(1,B.t-A.t))),L=(p,q)=>p+(q-p)*u,H=(p,q)=>p+wrap(q-p)*u,ver=Math.hypot(B.p[0]-A.p[0],B.p[2]-A.p[2])>25,p=ver?B.p:[0,1,2].map(i=>L(A.p[i],B.p[i])),m=o.m,ox=m.x,oz=m.z;
      m.x=p[0];m.y=p[1];m.z=p[2];const v=Math.hypot(m.x-ox,m.z-oz)/Math.max(dt,.001);m.v+=((v>40?0:v)-m.v)*Math.min(1,dt*10);m.yaw=H(A.yaw,B.yaw)+Math.PI;
      const W=B.w,zelfde=W&&o.w&&W[0]===o.w[0]&&W[1]===o.w[1];if(o.w&&!zelfde)los(o);o.w=W;let hoog=2.15;const r=W&&A.w&&A.w[0]===W[0]&&A.w[1]===W[1]?H(A.w[2],W[2]):W?W[2]:0;m.zicht=true;m.dood=B.vl===2;
      if(W&&W[0]==='a'){m.zicht=false;rij.extern(W[1],{x:p[0],y:p[1],z:p[2],r,pt:W[3],rl:W[4]},dt)}
      else if(W&&W[0]==='f'){rij.externF(W[1],{x:p[0],z:p[2],r});m.y+=.28;m.v=0;hoog=2.4}
      else if(W&&W[0]==='h'){m.zicht=false;hoog=4.3;if(!o.heli){o.heli=rij.lucht.kopie();scene.add(o.heli)}const g=o.heli;g.visible=true;g.position.set(p[0],p[1]+1.62,p[2]);g.rotation.set(W[3],r,W[4]);g.children[1].rotation.y+=dt*W[5]*27;g.children[3].rotation.z+=dt*W[5]*44}
      // schoten: een spoor vanaf de loop in de kijkrichting
      if(o.tel<0)o.tel=B.tel;let n=Math.min(3,B.tel-o.tel);if(n>0)o.mikT=1.4;o.mikT=(o.mikT||0)-dt;m.richt=o.mikT>0&&!W;
      if(n>0){o.tel=B.tel;const c=Math.cos(B.pit),dx=-Math.sin(B.yaw)*c,dy=Math.sin(B.pit),dz=-Math.cos(B.yaw)*c,y=p[1]+(W&&W[0]==='h'?.6:1.42),d0=W&&W[0]==='h'?3.5:.7,x0=p[0]+dx*d0,y0=y+dy*d0,z0=p[2]+dz*d0,d=world.ray(x0,y0,z0,dx,dy,dz,160),af=Math.hypot(p[0]-P.x,p[2]-P.z);tracer(V(x0,y0,z0),V(x0+dx*d,y0+dy*d,z0+dz*d),B.gun===1?0xffd9a0:0x9fe9ff);fx.puff(x0,y0,z0,{vx:0,vy:0,vz:0,s:.3,e:.4,a:1,r:1,G:.75,b:.35,g:1,l:.06});if(d<159)E.burst(x0+dx*d,y0+dy*d,z0+dz*d,4,3,.06,['#8a8f94','#ffc060'],.35);nz(Math.min(.2,4/(af+10)),B.gun===1?.35:.1,4000,500)}
      // raketten en granaten onderweg
      while(o.rk.length<B.rk.length){const g=E.raket.clone();g.scale.setScalar(1.2);scene.add(g);o.rk.push(g)}o.rk.forEach((g,i)=>{const q=B.rk[i];g.visible=!!q;if(!q)return;const a=A.rk.length===B.rk.length?A.rk[i]:q,x=L(a[0],q[0]),yy=L(a[1],q[1]),z=L(a[2],q[2]);if(Math.hypot(x-g.position.x,z-g.position.z)>.05)g.lookAt(2*g.position.x-x,2*g.position.y-yy,2*g.position.z-z);g.position.set(x,yy,z);if(Math.random()<dt*50)fx.puff(x,yy,z,{vx:0,vy:.3,vz:0,s:.18,e:.8,a:.4,r:.6,G:.59,b:.57,l:1.2})});
      const d=Math.hypot(p[0]-cam.position.x,p[1]-cam.position.y,p[2]-cam.position.z),k=Math.max(.6,d*.085);o.bord.visible=true;o.bord.position.set(p[0],p[1]+hoog+k*.22,p[2]);o.bord.scale.set(k*2.6,k*.65,1);o.bord.material.opacity=B.vl?.45:1}}
  // ---- wat er stuk gaat, geldt voor iedereen
  function kijkStuk(){world.cars.forEach((c,i)=>{if(c.dead&&!dood.a.has(i)){dood.a.add(i);uit.push(['c',i])}});E.huizen().forEach((h,i)=>{if(h.in&&!dood.h.has(i)){dood.h.add(i);uit.push(['h',i])}})}
  // ---- robots: de gastheer berekent ze, de gasten tonen ze en melden hun treffers
  const SRT=['loper','drone','reus','kolos'],doelen=new Map;let nid=0,kiesT=0,robotsAan=true,treffers=new Map,rust=0;
  try{robotsAan=localStorage.getItem('herent-samenrobots')!=='nee'}catch(e){}
  const leeft=o=>o.buf.length&&!o.buf[o.buf.length-1].vl;
  // elke robot valt de dichtstbijzijnde speler aan; per gast is er een looproute naar zijn plaats
  function leid(dt){if(!api.leidt)return;
    for(const[id,m]of doelen)if(!sp.has(id))doelen.delete(id);
    for(const o of sp.values()){let m=doelen.get(o.id);if(!m)doelen.set(o.id,m={speler:true,id:o.id,x:0,y:0,z:0,vx:0,vz:0,air:false,r:99,veld:world.field(true),vT:0});const L=o.buf[o.buf.length-1];if(!L)continue;const K=o.buf[o.buf.length-2]||L,t=(L.t-K.t)/1000,s=t>.02?Math.min(1,20/(Math.hypot(L.p[0]-K.p[0],L.p[2]-K.p[2])/t+.01)):0;m.x=L.p[0];m.y=L.p[1];m.z=L.p[2];m.vx=t>.02?(L.p[0]-K.p[0])/t*s:0;m.vz=t>.02?(L.p[2]-K.p[2])/t*s:0;m.air=m.y>world.H(m.x,m.z,m.y)+.5;m.leeft=leeft(o);if((m.vT-=dt)<0){m.vT=.5+m.id*.05;m.veld.flow(m.x,m.z)}}
    if((kiesT-=dt)<0){kiesT=.4;const L=[...doelen.values()].filter(m=>m.leeft),ik_=!(P.neer>0);for(const b of E.bots){let q=null,d=ik_?Math.hypot(b.x-P.x,b.z-P.z)-(b.mik?0:3):1e9;for(const m of L){const e=Math.hypot(b.x-m.x,b.z-m.z)-(b.mik===m?3:0);if(e<d){d=e;q=m}}if(b.mik!==q){b.mik=q;b.los=false;b.chk=0}}}
    // iedereen neer: de golf begint opnieuw
    if(P.neer>0&&P.neer<6.5&&[...sp.values()].every(o=>!o.buf.length||o.buf[o.buf.length-1].vl===2)){const g=Math.max(1,E.golf[0]);uit.push(['x',g]);E.opnieuwGolf();E.opstaan(`Iedereen is neer. Golf ${g} begint opnieuw`)}
    for(const s of E.shots)if(!s.me&&!s.gem){s.gem=true;uit.push(['r',...[s.x,s.y,s.z,s.vx,s.vy,s.vz].map(rond),s.rk?3:s.dmg===E.TYPE.kolos.dmg?2:s.dmg===E.TYPE.reus.dmg?1:0,rond(s.dmg),rond(s.fx),rond(s.fz)])}}
  const vlag=b=>(b.see>0?1:0)|(b.duck?2:0)|(b.wind>0||b.bur>0?4:0)|(b.stomp>0?8:0)|(b.los?16:0);
  const robotLijst=()=>E.gestart?E.bots.map(b=>[b.nid||(b.nid=++nid),SRT.indexOf(b.t),rond(b.x),rond(b.y),rond(b.z),rond(wrap(b.yaw)),Math.max(1,Math.round(b.hp/b.max*100)),vlag(b),rond(b.pt)]):[];
  function volg_(r,L){if(!E.gestart||gast)return;const t=nu(),er=new Set;for(let q of arr(L,40)){q=arr(q,9);const id=num(q[0],1,1e9)|0,s=heel(q[1],4),p=xyz(q.slice(2,5));if(s<0||!id)continue;er.add(id);let b=E.bots.find(b=>b.nid===id);if(!b){if(E.bots.length>40)continue;b=E.maak(SRT[s],...p);b.nid=id;b.buf=[]}const v=num(q[7],0,31)|0;b.hp=b.max*num(q[6],1,100,100)/100;b.see=v&1?1:0;b.duck=!!(v&2);b.wind=v&4?b.T.wind*.35:0;if(v&8&&!(b.vv&8))b.stomp=.8;b.los=!!(v&16);b.vv=v;b.pt=num(q[8],-2,2);b.buf.push({t,p,yaw:num(q[5],-7,7)});if(b.buf.length>12)b.buf.shift()}
    for(const b of[...E.bots])if(!er.has(b.nid))E.weg(b);r=arr(r,3);E.zetGolf(num(r[0],0,999)|0,num(r[1],0,999)|0,num(r[2],0,1e9)|0)}
  function toonRobots(dt){if(!api.volgt)return;const t=nu()-130;for(const b of E.bots){const f=b.buf;if(!f||!f.length)continue;while(f.length>2&&f[1].t<=t)f.shift();const A=f[0],B=f[1]||A,u=B===A?1:Math.max(0,Math.min(1.2,(t-A.t)/Math.max(1,B.t-A.t))),ver=Math.hypot(B.p[0]-A.p[0],B.p[2]-A.p[2])>6?1:u,ox=b.x,oz=b.z;b.x=A.p[0]+(B.p[0]-A.p[0])*ver;b.y=A.p[1]+(B.p[1]-A.p[1])*ver;b.z=A.p[2]+(B.p[2]-A.p[2])*ver;b.yaw=A.yaw+wrap(B.yaw-A.yaw)*u;const k=1-Math.exp(-dt*12),vx=(b.x-ox)/Math.max(dt,.001),vz=(b.z-oz)/Math.max(dt,.001),s=Math.hypot(vx,vz);if(s<30){b.wx+=(vx-b.wx)*k;b.wz+=(vz-b.wz)*k}b.mv=Math.min(12,Math.hypot(b.wx,b.wz))}}
  // alleen de gastheer stuurt deze gebeurtenissen; true = afgehandeld
  function vanHost(e){const k=e[0];if(k==='r'){const p=xyz(e.slice(1,4)),v=e.slice(4,7).map(q=>num(q,-80,80)),g=heel(e[7],4);if(g>=0&&Math.hypot(...v)>1&&E.shots.length<150)E.robots.schot(...p,...v,g,num(e[8],0,60),num(e[9],-4000,4000),num(e[10],-4000,4000))}
    else if(k==='k'){const b=E.bots.find(b=>b.nid===e[1]);if(b&&!b.dead)E.sterf(b,!!e[2],num(e[4],-1,1),num(e[5],-1,1),num(e[6],0,12),e[3]===mijn)}
    else if(k==='x')E.opstaan(`Iedereen is neer. Golf ${num(e[1],1,999,1)|0} begint opnieuw`);else return false;return true}
  function doe(e,van){e=arr(e,11);if(!E.gestart)return;if(van===1&&vanHost(e))return;if(e[0]==='b'){const p=xyz(e.slice(1,4));E.boom(van,...p,num(e[4],1,10,6),num(e[5],0,250,100))}else if(e[0]==='c'){const i=heel(e[1],world.cars.length);if(i>=0&&!dood.a.has(i)){dood.a.add(i);fx.hurt(world.cars[i],999,null)}}else if(e[0]==='h'){const B=E.huizen(),i=heel(e[1],B.length);if(i>=0&&!dood.h.has(i)){dood.h.add(i);E.stort(B[i])}}}
  const druk=(o,n)=>{const t=nu();if(t-(o.evT||0)>1000){o.evT=t;o.ev=0}return(o.ev+=n)<=90};
  // ---- verbinding
  const stuur=(c,d)=>{try{c.open&&c.send(d)}catch(e){}},allen=(d,niet)=>{for(const[c,o]of lijnen)if(o.id&&c!==niet)stuur(c,d)};
  function melding(t,fout){bezig=t;const o=$('s-stand');o.textContent=t;o.className=fout?'fout':'';lijst()}
  function lijst(){const a=!!peer&&(gast||mijn>0);$('s-lijst').textContent=a?[naam+' (jij)',...[...sp.values()].map(o=>o.n)].join(', '):'';$('s-robots').hidden=$('s-toon').hidden=!gast;$('s-begin').hidden=a;$('s-aan').hidden=!a;$('s-code').textContent=code;$('weer').disabled=$('tijd').disabled=E.soort==='samen'&&a&&!gast;$('starts').hidden=E.soort!=='samen'?$('starts').hidden:!gast}
  let lib=null;const laad=()=>lib||(lib=new Promise((ok,nee)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.5/peerjs.min.js';s.integrity='sha512-XEKeWX+mI3Ov+tg2evDlVQFzVOIp4T8J3cNcCEPaEUGpxJV3eZaN8rHuvnFPvQpGJBHPmrozJDMpm2xcDvtmyQ==';s.crossOrigin='anonymous';s.onload=ok;s.onerror=()=>{lib=null;nee()};document.head.appendChild(s)}));
  const FOUT={'peer-unavailable':'Geen spel gevonden met die code. Is de gastheer nog aan het spelen?','browser-incompatible':'Deze browser ondersteunt samen spelen niet.'},GEEN='Geen verbinding met de verbindingsdienst. Samen spelen werkt op bsmout.github.io/herent-shooter, niet in de versie op claude.ai.';
  function leesNaam(){naam=net($('s-naam').value);$('s-naam').value=naam;try{localStorage.setItem('herent-naam',naam)}catch(e){}}
  async function maak(id){const o=api.opties||{};await laad();return id?new Peer(id,{debug:0,...o}):new Peer({debug:0,...o})}
  async function open(poging=0){leesNaam();stop(true);const beurt=++volg;melding('Spel wordt gemaakt…');const r=crypto.getRandomValues(new Uint32Array(6));const c=[...r].map(v=>LET[v%LET.length]).join('');let p;try{p=await maak(VOOR+c)}catch(e){melding(GEEN,true);return}if(beurt!==volg){p.destroy();return}peer=p;
    p.on('open',()=>{if(peer!==p)return;gast=true;mijn=1;code=c;zetInLijst();melding('Geef de code of de link aan je medespelers en druk op Start.')});
    p.on('error',e=>{if(peer!==p)return;if(e.type==='unavailable-id'&&poging<3){open(poging+1);return}if(gast)return;stop(true);melding(FOUT[e.type]||GEEN,true)});
    p.on('disconnected',()=>{if(peer===p&&!p.destroyed)setTimeout(()=>{if(peer===p&&p.disconnected&&!p.destroyed)p.reconnect()},3000)});
    p.on('connection',c=>{lijnen.set(c,{id:0,t:nu()});c.on('data',d=>vanGast(c,d));c.on('close',()=>sluit(c));c.on('error',()=>sluit(c))})}
  // ---- lijst "nu aan het spelen": een zichtbaar spel bezet één van zes vaste adressen en antwoordt daar met naam, aantal en code
  const PL=6;let toonMij=true,plekP=null,kijker=null,gevonden=new Map,kT=0;try{toonMij=localStorage.getItem('herent-lijst')!=='nee'}catch(e){}
  async function zetInLijst(i=1){if(!gast||!toonMij||plekP||i>PL)return;const wie=peer;let p;try{p=await maak(VOOR+'plek-'+i)}catch(e){return}if(peer!==wie||!toonMij||plekP){p.destroy();return}plekP=p;let vast=false;
    p.on('open',()=>{vast=true});p.on('error',e=>{if(plekP!==p||vast)return;plekP=null;p.destroy();if(e.type==='unavailable-id')zetInLijst(i+1)});p.on('disconnected',()=>{if(plekP===p&&!p.destroyed)setTimeout(()=>{if(plekP===p&&p.disconnected&&!p.destroyed)p.reconnect()},3000)});
    p.on('connection',c=>{c.on('open',()=>{stuur(c,{k:'info',n:naam,a:1+sp.size,c:code});setTimeout(()=>c.close(),1500)})})}
  const uitLijst=()=>{const p=plekP;plekP=null;if(p)p.destroy()};
  function toonLijst(){const t=nu(),L=[...gevonden.values()].filter(q=>t-q.t<26000),o=$('s-open');o.textContent='';for(const q of L){const b=document.createElement('button');b.type='button';b.textContent=`${q.n}, ${q.a} van ${MAX} spelers`+(q.a>=MAX?' (vol)':': doe mee');b.disabled=q.a>=MAX;b.onclick=()=>doeMee(q.c);o.appendChild(b)}$('s-leeg').hidden=L.length>0}
  async function kijkLijst(){if(peer||E.play||E.soort!=='samen'){if(kijker){kijker.destroy();kijker=null}return}if(nu()<kT)return;kT=nu()+11000;
    const vraag=p=>{for(let i=1;i<=PL;i++){const c=p.connect(VOOR+'plek-'+i,{serialization:'json',reliable:true});if(!c)continue;c.on('data',d=>{if(!d||d.k!=='info'||!/^[A-Z0-9]{6}$/.test(d.c))return;gevonden.set(d.c,{n:net(d.n),a:Math.max(1,num(d.a,1,MAX,1)|0),c:d.c,t:nu()});toonLijst();c.close()})}setTimeout(toonLijst,6000)};
    if(kijker&&!kijker.destroyed&&kijker.open){vraag(kijker);return}if(kijker)kijker.destroy();let p;try{p=await maak()}catch(e){$('s-leeg').textContent='De lijst is hier niet beschikbaar.';return}if(peer||kijker&&!kijker.destroyed){p.destroy();return}kijker=p;p.on('open',()=>{$('s-leeg').textContent='Nog niemand. De lijst ververst vanzelf.';vraag(p)});p.on('error',e=>{if(e.type!=='peer-unavailable'&&kijker===p){$('s-leeg').textContent='De lijst is nu niet bereikbaar. In de versie op claude.ai werkt samen spelen niet.';kijker=null;p.destroy()}})}
  setInterval(kijkLijst,1000);
  const zetToon=()=>{$('s-toon').textContent=toonMij?'In de lijst: ja':'In de lijst: nee, enkel met code';$('s-toon').setAttribute('aria-pressed',toonMij)};
  function sluit(c){const o=lijnen.get(c);if(!o)return;lijnen.delete(c);try{c.close()}catch(e){}if(o.id){eraf(o.id);allen({k:'weg',id:o.id})}}
  // berichten bij de gastheer
  function vanGast(c,d){const o=lijnen.get(c);if(!o||!d||typeof d!=='object')return;o.t=nu();
    if(d.k==='hoi'&&!o.id){const vrij=[2,3,4].find(i=>![...lijnen.values()].some(q=>q.id===i));if(!vrij||lijnen.size>MAX+4){stuur(c,{k:'vol'});setTimeout(()=>sluit(c),500);return}o.id=vrij;o.n=net(d.n);erbij(o.id,o.n);stuur(c,{k:'welkom',id:o.id,...E.instelling()})}
    else if(!o.id)return;else if(d.k==='s'){o.s=arr(d.s,10);neem(o.id,o.n,o.s)}else if(d.k==='e'){const e=arr(d.e,30);if(!druk(o,e.length))return;e.forEach(q=>doe(q,o.id));allen({k:'e',e:e.filter(q=>Array.isArray(q)&&['b','c','h'].includes(q[0]))},c)}
    else if(d.k==='t'){const l=arr(d.l,30);if(!druk(o,l.length)||!api.leidt)return;for(let q of l){q=arr(q,6);const b=E.bots.find(b=>b.nid===q[0]);if(b)E.harmVan(o.id,b,num(q[1],0,600),!!q[2],num(q[3],-1,1),num(q[4],-1,1),num(q[5],0,12))}}
    else if(d.k==='begin')stuur(c,{k:'stuk',a:[...dood.a],h:[...dood.h]});else if(d.k==='dag')sluit(c)}
  async function doeMee(c){leesNaam();c=String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);$('s-in').value=c;if(c.length!==6){melding('Een code heeft 6 tekens.',true);return}stop(true);const beurt=++volg;melding('Verbinden…');let p;try{p=await maak()}catch(e){melding(GEEN,true);return}if(beurt!==volg){p.destroy();return}peer=p;
    const klok=setTimeout(()=>{if(peer===p&&!mijn){stop(true);melding('De verbinding lukt niet. Op sommige netwerken kan het niet rechtstreeks; probeer op dezelfde wifi.',true)}},20000);
    p.on('error',e=>{if(peer!==p||mijn)return;clearTimeout(klok);stop(true);melding(FOUT[e.type]||GEEN,true)});
    p.on('open',()=>{if(peer!==p)return;const l=p.connect(VOOR+c,{serialization:'json',reliable:true});lijnen.set(l,{id:1,t:nu()});l.on('open',()=>stuur(l,{k:'hoi',n:naam}));l.on('close',()=>{if(peer===p)verbroken()});
      l.on('data',d=>{if(peer!==p||!d||typeof d!=='object')return;const o=lijnen.get(l);if(o)o.t=nu();if(d.k==='welkom'){clearTimeout(klok);mijn=heel(d.id,MAX+1);if(mijn<2){stop(true);return}code=c;E.zetInstelling(d);melding('Verbonden. Druk op Start.')}else if(d.k==='vol'){clearTimeout(klok);stop(true);melding('Dit spel zit vol (4 spelers).',true)}
        else if(d.k==='s')for(const q of arr(d.l,MAX)){const[i,n,s]=arr(q,3),id=heel(i,MAX+1);if(id>0)neem(id,net(n),s);if(id===1)rust=arr(s,5)[4]===1?1:0}if(d.k==='s'){volg_(d.r,d.b)}else if(d.k==='e')arr(d.e,60).forEach(q=>doe(q,1));else if(d.k==='m')E.ouch(num(d.d,0,60),num(d.x,-4000,4000),num(d.z,-4000,4000));else if(d.k==='weg')eraf(heel(d.id,MAX+1));
        else if(d.k==='stuk'){arr(d.a,300).forEach(i=>doe(['c',i],1));arr(d.h,300).forEach(i=>doe(['h',i],1))}else if(d.k==='opnieuw'){E.zetInstelling(d);if(E.gestart&&E.play)E.herbegin()}})})}
  function verbroken(){stop(true);melding('De gastheer is gestopt.',true);E.einde('De gastheer is gestopt','Maak zelf een nieuw spel of doe mee met een andere code.')}
  function stop(stil){volg++;for(const[c]of lijnen)stuur(c,{k:gast?'':'dag'});uitLijst();if(kijker){kijker.destroy();kijker=null}kT=0;gevonden.clear();toonLijst();const p=peer;peer=null;for(const id of[...sp.keys()])eraf(id);lijnen.clear();if(p)setTimeout(()=>{try{p.destroy()}catch(e){}},stil?80:0);gast=false;mijn=0;code='';uit.length=0;lijst()}
  // 15 keer per seconde mijn toestand; in pauze één keer
  setInterval(()=>{if(!peer||!mijn)return;const t=nu();for(const[c,o]of lijnen)if(t-o.t>(o.id?9000:20000)){if(gast)sluit(c);else{verbroken();return}}if(!E.play&&t-hart<900)return;hart=t;if(E.gestart&&E.play)kijkStuk();const s=ik();
    if(treffers.size){const l=[...treffers.values()].map(q=>q.map(rond));treffers.clear();for(const[c]of lijnen)stuur(c,{k:'t',l})}
    if(gast){if(uit.length)allen({k:'e',e:uit.splice(0,50)});const r=E.golf,b=robotLijst();for(const[c,o]of lijnen){if(!o.id)continue;const l=[[1,naam,s]];for(const q of lijnen.values())if(q.id&&q!==o&&q.s)l.push([q.id,q.n,q.s]);stuur(c,{k:'s',l,r,b})}}else for(const[c]of lijnen){stuur(c,{k:'s',s});if(uit.length)stuur(c,{k:'e',e:uit.splice(0,30)})}},66);
  addEventListener('pagehide',()=>{if(peer)stop()});
  // ---- menu
  const link=()=>`${location.origin}${location.pathname}#samen=${code}`;$('s-naam').value=naam;$('s-maak').onclick=()=>open();$('s-doe').onclick=()=>doeMee($('s-in').value);$('s-in').onkeydown=e=>{if(e.key==='Enter')doeMee($('s-in').value)};$('s-stop').onclick=()=>{stop();melding('')};
  const zetRob=()=>{$('s-robots').textContent=robotsAan?'Robots: aan':'Robots: uit';$('s-robots').setAttribute('aria-pressed',robotsAan)};zetRob();$('s-robots').onclick=()=>{robotsAan=!robotsAan;try{localStorage.setItem('herent-samenrobots',robotsAan?'ja':'nee')}catch(e){}zetRob();if(E.gestart&&gast)E.leeg()};
  zetToon();$('s-toon').onclick=()=>{toonMij=!toonMij;try{localStorage.setItem('herent-lijst',toonMij?'ja':'nee')}catch(e){}zetToon();if(toonMij)zetInLijst();else uitLijst()};
  $('s-kopie').onclick=async()=>{try{await navigator.clipboard.writeText(link());melding('Link gekopieerd.')}catch(e){melding(link())}};
  const h=/^#samen=([A-Za-z0-9]{6})$/.exec(location.hash);if(h)$('s-in').value=h[1].toUpperCase();
  const api={open,doeMee,stop,leid,teken(dt){toonRobots(dt);teken(dt)},
    // rekent dit toestel de robots uit (gastheer), of toont het ze alleen (gast)?
    get leidt(){return gast&&robotsAan&&!!api.gestart},get volgt(){return!gast&&mijn>1&&!!api.gestart},
    tref(b,d,head,dx,dz,kr){const q=treffers.get(b.nid);if(q){q[1]+=d;q[2]=q[2]||+head;q[5]=Math.min(12,q[5]+kr)}else treffers.set(b.nid,[b.nid,d,+!!head,dx,dz,kr])},
    dood(b,head,dx,dz,kr,van){if(api.leidt&&b.nid)uit.push(['k',b.nid,+!!head,van,rond(dx),rond(dz),rond(kr)])},treffer(m,d,x,z){for(const[c,o]of lijnen)if(o.id===m.id)stuur(c,{k:'m',d:rond(d),x:rond(x),z:rond(z)})},
    spot(){const L=[...doelen.values()].filter(m=>m.leeft&&m.veld.reach.length),i=Math.random()*(L.length+1)|0,m=L[i-1];if(!m)return;const f=m.veld,p=f.pos(f.reach[f.reach.length*(.25+Math.random()*.75)|0]);return Math.hypot(p[0]-P.x,p[1]-P.z)>18?p:undefined},
    mensen:()=>[...sp.values()].map(o=>o.m),spelers:sp,melding,uitgenodigd:!!h,schiet(){teller++},deel(e){if(peer&&mijn)uit.push(e)},
    get aan(){return!!peer&&mijn>0},get gast(){return gast},get code(){return code},get mijn(){return mijn},
    // bij een nieuw begin is het dorp weer heel; de gastheer laat iedereen mee herbeginnen
    begin(){doelen.clear();treffers.clear();dood.a.clear();dood.h.clear();uit.length=0;for(const o of sp.values())o.w=null;if(!peer)return;if(gast)allen({k:'opnieuw',...E.instelling()});else for(const[c]of lijnen)stuur(c,{k:'begin'})},
    plek:()=>[0,0,1.4,-1.4,2.8][mijn]||0,punten(dot){for(const o of sp.values())if(o.buf.length)dot(o.m.x,o.m.z,KL[o.id%4],6)},kop:()=>{const[w,l,s]=E.golf,n=l+E.bots.length,h=`${1+sp.size} speler${sp.size?'s':''}, code ${code}`;return !gast&&rust?`<b>Pauze</b>De gastheer pauzeert<br>${h}`:api.leidt||w?`<b>${s}</b>Golf ${Math.max(1,w)}<br>${n} robot${n===1?'':'s'} over<br>${h}`:`<b>Samen</b>${h}`}};return api}
