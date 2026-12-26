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
    return{p:xyz(s[0]),yaw:num(s[1],-999,999),pit:num(s[2],-1.6,1.6),gun:Math.max(0,heel(s[3],4)),vl:num(s[4],0,3)|0,tel:num(s[5],0,1e9)|0,rk:arr(s[6],6).map(xyz),w:r}};
  // ---- mijn eigen toestand
  const rond=v=>Math.round(v*100)/100;
  function ik(){const c=rij.auto,f=rij.fiets;let w=0;if(c&&c.lucht){const h=rij.lucht.h;w=['h',0,rond(c.r),rond(h.rol),rond(h.neus),rond(h.toer)]}else if(c){const i=world.cars.indexOf(c);if(i>=0)w=['a',i,rond(c.r),rond(c.pt||0),rond(c.rl||0)]}else if(f)w=['f',rij.bikes.indexOf(f),rond(f.r)];
    const rk=[];for(const s of E.shots)if(s.me&&rk.length<4)rk.push([rond(s.x),rond(s.y),rond(s.z)]);for(const n of E.nades())if(rk.length<6)rk.push([rond(n.x),rond(n.y),rond(n.z)]);
    return[[rond(P.x),rond(P.y),rond(P.z)],rond(wrap(P.yaw)),rond(P.pitch),E.gun,E.play?0:1,teller,rk,w]}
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
      const W=B.w,zelfde=W&&o.w&&W[0]===o.w[0]&&W[1]===o.w[1];if(o.w&&!zelfde)los(o);o.w=W;let hoog=2.15;const r=W&&A.w&&A.w[0]===W[0]&&A.w[1]===W[1]?H(A.w[2],W[2]):W?W[2]:0;m.zicht=!B.vl||true;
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
  function doe(e){e=arr(e,7);if(!E.gestart)return;if(e[0]==='b'){const p=xyz(e.slice(1,4));E.boom(...p,num(e[4],1,10,6),num(e[5],0,250,100))}else if(e[0]==='c'){const i=heel(e[1],world.cars.length);if(i>=0&&!dood.a.has(i)){dood.a.add(i);fx.hurt(world.cars[i],999,null)}}else if(e[0]==='h'){const B=E.huizen(),i=heel(e[1],B.length);if(i>=0&&!dood.h.has(i)){dood.h.add(i);E.stort(B[i])}}}
  const druk=(o,n)=>{const t=nu();if(t-(o.evT||0)>1000){o.evT=t;o.ev=0}return(o.ev+=n)<=60};
  // ---- verbinding
  const stuur=(c,d)=>{try{c.open&&c.send(d)}catch(e){}},allen=(d,niet)=>{for(const[c,o]of lijnen)if(o.id&&c!==niet)stuur(c,d)};
  function melding(t,fout){bezig=t;const o=$('s-stand');o.textContent=t;o.className=fout?'fout':'';lijst()}
  function lijst(){const a=!!peer&&(gast||mijn>0);$('s-lijst').textContent=a?[naam+' (jij)',...[...sp.values()].map(o=>o.n)].join(', '):'';$('s-begin').hidden=a;$('s-aan').hidden=!a;$('s-code').textContent=code;$('weer').disabled=$('tijd').disabled=E.soort==='samen'&&a&&!gast;$('starts').hidden=E.soort!=='samen'?$('starts').hidden:!gast}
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
    else if(!o.id)return;else if(d.k==='s'){o.s=arr(d.s,10);neem(o.id,o.n,o.s)}else if(d.k==='e'){const e=arr(d.e,30);if(!druk(o,e.length))return;e.forEach(doe);allen({k:'e',e},c)}
    else if(d.k==='begin')stuur(c,{k:'stuk',a:[...dood.a],h:[...dood.h]});else if(d.k==='dag')sluit(c)}
  async function doeMee(c){leesNaam();c=String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);$('s-in').value=c;if(c.length!==6){melding('Een code heeft 6 tekens.',true);return}stop(true);const beurt=++volg;melding('Verbinden…');let p;try{p=await maak()}catch(e){melding(GEEN,true);return}if(beurt!==volg){p.destroy();return}peer=p;
    const klok=setTimeout(()=>{if(peer===p&&!mijn){stop(true);melding('De verbinding lukt niet. Op sommige netwerken kan het niet rechtstreeks; probeer op dezelfde wifi.',true)}},20000);
    p.on('error',e=>{if(peer!==p||mijn)return;clearTimeout(klok);stop(true);melding(FOUT[e.type]||GEEN,true)});
    p.on('open',()=>{if(peer!==p)return;const l=p.connect(VOOR+c,{serialization:'json',reliable:true});lijnen.set(l,{id:1,t:nu()});l.on('open',()=>stuur(l,{k:'hoi',n:naam}));l.on('close',()=>{if(peer===p)verbroken()});
      l.on('data',d=>{if(peer!==p||!d||typeof d!=='object')return;const o=lijnen.get(l);if(o)o.t=nu();if(d.k==='welkom'){clearTimeout(klok);mijn=heel(d.id,MAX+1);if(mijn<2){stop(true);return}code=c;E.zetInstelling(d);melding('Verbonden. Druk op Start.')}else if(d.k==='vol'){clearTimeout(klok);stop(true);melding('Dit spel zit vol (4 spelers).',true)}
        else if(d.k==='s')for(const q of arr(d.l,MAX)){const[i,n,s]=arr(q,3),id=heel(i,MAX+1);if(id>0)neem(id,net(n),s)}else if(d.k==='e')arr(d.e,60).forEach(doe);else if(d.k==='weg')eraf(heel(d.id,MAX+1));
        else if(d.k==='stuk'){arr(d.a,300).forEach(i=>doe(['c',i]));arr(d.h,300).forEach(i=>doe(['h',i]))}else if(d.k==='opnieuw'){E.zetInstelling(d);if(E.gestart&&E.play)E.herbegin()}})})}
  function verbroken(){stop(true);melding('De gastheer is gestopt.',true);E.einde('De gastheer is gestopt','Maak zelf een nieuw spel of doe mee met een andere code.')}
  function stop(stil){volg++;for(const[c]of lijnen)stuur(c,{k:gast?'':'dag'});uitLijst();if(kijker){kijker.destroy();kijker=null}kT=0;gevonden.clear();toonLijst();const p=peer;peer=null;for(const id of[...sp.keys()])eraf(id);lijnen.clear();if(p)setTimeout(()=>{try{p.destroy()}catch(e){}},stil?80:0);gast=false;mijn=0;code='';uit.length=0;lijst()}
  // 15 keer per seconde mijn toestand; in pauze één keer
  setInterval(()=>{if(!peer||!mijn)return;const t=nu();for(const[c,o]of lijnen)if(t-o.t>(o.id?9000:20000)){if(gast)sluit(c);else{verbroken();return}}if(!E.play&&t-hart<900)return;hart=t;if(E.gestart&&E.play)kijkStuk();const s=ik();
    if(gast){for(const[c,o]of lijnen){if(!o.id)continue;const l=[[1,naam,s]];for(const q of lijnen.values())if(q.id&&q!==o&&q.s)l.push([q.id,q.n,q.s]);stuur(c,{k:'s',l})}if(uit.length)allen({k:'e',e:uit.splice(0,30)})}else for(const[c]of lijnen){stuur(c,{k:'s',s});if(uit.length)stuur(c,{k:'e',e:uit.splice(0,30)})}},66);
  addEventListener('pagehide',()=>{if(peer)stop()});
  // ---- menu
  const link=()=>`${location.origin}${location.pathname}#samen=${code}`;$('s-naam').value=naam;$('s-maak').onclick=()=>open();$('s-doe').onclick=()=>doeMee($('s-in').value);$('s-in').onkeydown=e=>{if(e.key==='Enter')doeMee($('s-in').value)};$('s-stop').onclick=()=>{stop();melding('')};
  zetToon();$('s-toon').onclick=()=>{toonMij=!toonMij;try{localStorage.setItem('herent-lijst',toonMij?'ja':'nee')}catch(e){}zetToon();if(toonMij)zetInLijst();else uitLijst()};
  $('s-kopie').onclick=async()=>{try{await navigator.clipboard.writeText(link());melding('Link gekopieerd.')}catch(e){melding(link())}};
  const h=/^#samen=([A-Za-z0-9]{6})$/.exec(location.hash);if(h)$('s-in').value=h[1].toUpperCase();
  const api={open,doeMee,stop,teken,mensen:()=>[...sp.values()].map(o=>o.m),spelers:sp,melding,uitgenodigd:!!h,schiet(){teller++},deel(e){if(peer&&mijn)uit.push(e)},
    get aan(){return!!peer&&mijn>0},get gast(){return gast},get code(){return code},get mijn(){return mijn},
    // bij een nieuw begin is het dorp weer heel; de gastheer laat iedereen mee herbeginnen
    begin(){dood.a.clear();dood.h.clear();uit.length=0;for(const o of sp.values())o.w=null;if(!peer)return;if(gast)allen({k:'opnieuw',...E.instelling()});else for(const[c]of lijnen)stuur(c,{k:'begin'})},
    plek:()=>[0,0,1.4,-1.4,2.8][mijn]||0,punten(dot){for(const o of sp.values())if(o.buf.length)dot(o.m.x,o.m.z,KL[o.id%4],6)},kop:()=>`<b>Samen</b>${1+sp.size} speler${sp.size?'s':''}, code ${code}`};return api}
