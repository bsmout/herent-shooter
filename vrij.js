// Vrij rondlopen: geen robots, wel geld, een wapenhandel (Mechelsesteenweg 457) en politie die je zoekt.
// De politie zelf (auto's, agenten) staat in verkeer.js; hier: misdaden, sterren, geld, winkel, arrestatie.
function initVrij(E){
  const{P,world,scene,brand,msg,bp,nz}=E,$=i=>document.getElementById(i),far=(x,z)=>Math.hypot(x-P.x,z-P.z),eu=n=>'€ '+Math.round(n).toLocaleString('nl-BE');
  // voorgevel van nr. 457: van a naar b, deur in het midden
  const a=[-117.05,157.1],b=[-109.83,159.21],L=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/L,nz_=(b[0]-a[0])/L,mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,HUIS=387;
  const deur={x:mx+nx*1.6,z:mz+nz_*1.6},bord=new THREE.Mesh(new THREE.PlaneGeometry(3.6,.62),new THREE.MeshLambertMaterial({map:tex(canvas(1024,176,g=>{g.fillStyle='#1c2126';g.fillRect(0,0,1024,176);g.strokeStyle='#d8b45a';g.lineWidth=8;g.strokeRect(12,12,1000,152);g.fillStyle='#f0d27c';g.font='900 96px Overpass,Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('WAPENHANDEL',512,94)})),emissive:0x6a6250}));
  bord.material.emissiveMap=bord.material.map;bord.position.set(mx+nx*.16,world.H(deur.x,deur.z)+3.05,mz+nz_*.16);bord.rotation.y=Math.atan2(nx,nz_);scene.add(bord);
  let aan=false,geld=0,heb=[true,false,false,false],vest=0,heat=0,ongezien=0,greep=0,vastT=0,t=0,uurT=0,uur=1,tik=0,bij=false,zwart=0,reden='',ontdekt=false,zag={x:0,z:0,ok:false};
  try{const d=JSON.parse(localStorage.getItem('herent-vrij')||'null');if(d){geld=+d.geld||0;heb=[true,!!d.w[1],!!d.w[2],!!d.w[3]]}else geld=100}catch(e){geld=100}
  const bewaar=()=>{try{localStorage.setItem('herent-vrij',JSON.stringify({geld:Math.round(geld),w:heb}))}catch(e){}};
  const sterren=()=>aan?Math.min(5,Math.floor(heat+.001)):0;
  function geef(n,tekst){geld=Math.max(0,geld+n);bewaar();E.punt((n>=0?'+':'−')+eu(Math.abs(n))+(tekst?' '+tekst:''),n>=250);E.hud()}
  // een misdaad maakt de politie wakker; h telt op tot vijf sterren
  function misdaad(h,wat){if(!aan)return;const v=sterren();heat=Math.min(5.9,heat+h);ongezien=0;zag={x:P.x,z:P.z,ok:true};if(!v)ontdekt=false;const n=sterren();if(n>v){reden=wat;msg(v?`${wat}: ${n} sterren!`:`${wat}! De politie zoekt je`,2.2);bp(.09,.16,520,520,'square');bp(.09,.16,390,390,'square')}E.hud()}
  const LOON={burger:[40,110,1.05,'Moord'],spuitgast:[60,120,1.2,'Aanval op de brandweer'],ambulancier:[60,120,1.2,'Aanval op de ambulance'],agent:[250,350,1.4,'Agent gedood'],wagen:[400,400,1,'Politiewagen vernield'],heli:[1000,1000,1.5,'Politiehelikopter neergehaald'],vliegtuig:[1500,1500,2.5,'Vliegtuig neergehaald']};
  function dood(r){if(!aan)return;const l=LOON[r]||LOON.burger;geef(l[0]+Math.random()*(l[1]-l[0]));misdaad(l[2],l[3])}
  const binnen=initBinnen(E),KR=binnen.R;
  // ---- overvallen: blijf bij de buit tot de buit binnen is; weglopen mag, met wat je al hebt
  // ingang van een supermarkt: glazen schuifdeuren met licht erachter, een luifel en een grote naam erboven
  const ingang=(D,mx,mz,nx,nz,y,l,s,lamp)=>{const g=new THREE.Group,L=(w,h,d,k)=>new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color:k}));const gl=tex(canvas(512,256,c=>{c.fillStyle='#e9e6d8';c.fillRect(0,0,512,256);for(let i=0;i<9;i++)for(let j=0;j<4;j++){c.fillStyle=`hsl(${(i*67+j*31)%360} 45% 52%)`;c.fillRect(14+i*56,90+j*34,44,24)}c.fillStyle='#8a8a84';c.fillRect(0,226,512,30);c.fillStyle='#bcd2dc66';c.fillRect(0,0,512,256);c.fillStyle='#22262a';for(const x of[0,126,250,374,504])c.fillRect(x,0,9,256);c.fillRect(0,0,512,10)}));
    const f=new THREE.Mesh(new THREE.PlaneGeometry(5.6,2.6),new THREE.MeshLambertMaterial({map:gl,emissive:0x66665c,emissiveMap:gl}));f.position.set(0,1.3,.2);const o=L(6,2.9,.3,0x2a2d31);o.position.set(0,1.45,0);const lu=L(8.4,.28,2.2,D.markt);lu.position.set(0,3.05,1);g.add(f,o,lu);for(const k of[-1,1]){const p=L(.16,3.2,.16,0x3a3d40);p.position.set(k*3.9,1.4,1.9);g.add(p)}g.position.set(mx,y,mz);g.rotation.y=Math.atan2(nx,nz);g.traverse(q=>{q.castShadow=q.receiveShadow=true});scene.add(g);s.position.y=y+4.05;lamp.position.y=y+3.4;return{ing:g}};
  const gevel=(a,b,h,naam,kl,tk,D)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l,mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,x=mx+nx*1.7,z=mz+nz*1.7,m=new THREE.MeshLambertMaterial({map:tex(canvas(1024,176,g=>{g.fillStyle=kl;g.fillRect(0,0,1024,176);g.fillStyle=tk;g.font='900 104px Overpass,Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(naam,512,94,960)})),emissive:0x5a5a5a});m.emissiveMap=m.map;
    const s=new THREE.Mesh(new THREE.PlaneGeometry(D.b,D.b*.172),m),y=world.H(x,z);s.position.set(mx+nx*.17,y+3,mz+nz*.17);s.rotation.y=Math.atan2(nx,nz);scene.add(s);const lamp=new THREE.Mesh(new THREE.SphereGeometry(.13,10,8),new THREE.MeshBasicMaterial({color:0x3a0a08}));lamp.position.set(mx+nx*.2,y+3.75,mz+nz*.2);scene.add(lamp);return{x,z,y,nx,nz,h,s,lamp,leeg:0,alarm:0,...(D.markt?ingang(D,mx,mz,nx,nz,y,l,s,lamp):0),...D}};
  const ZAAK=[
    gevel([171.98,195.8],[172.83,201],1347,'CASH','#ffd400','#111111',{b:3,naam:'de CASH',plek:'de CASH',buit:[600,900],duur:8,h1:1.6,k:KR.cash,doe:'automaten openbreken',kl:['#f0a030','#7fb069','#5b8fd0']}),
    gevel([173.48,226],[173.64,233],147,'KBC','#00a0e6','#ffffff',{b:3.4,naam:'de KBC',plek:'de KBC',buit:[3000,4500],duur:16,h1:3.1,k:KR.kbc,doe:'kluis leeghalen',kl:['#f0a030','#7fb069','#5b8fd0']}),
    gevel([-124.6,154.85],[-118.2,156.75],385,'JUWELIER HUYBRECHTS','#20242b','#f1dfae',{b:4.2,naam:'juwelier Huybrechts',plek:'juwelier Huybrechts',buit:[1500,2300],duur:10,h1:2.1,k:KR.juwelier,doe:'vitrines leeghalen',kl:['#ffe28a','#dff4ff','#f6c945']}),
    gevel([126.54,-232.08],[146.43,-283.02],7,'Carrefour','#ffffff','#0e4a9e',{b:9,markt:0x0e4a9e,naam:'de Carrefour',buit:[500,800],duur:8,h1:1.3,k:KR.carrefour,doe:'kassa leeghalen',kl:['#f0a030','#7fb069','#5b8fd0']}),
    gevel([-491.99,-417.64],[-498.71,-441.53],2332,'Colruyt','#e87511','#ffffff',{b:9,markt:0xe87511,naam:'de Colruyt',buit:[600,900],duur:8,h1:1.3,k:KR.colruyt,doe:'kassa leeghalen',kl:['#f0a030','#7fb069','#5b8fd0']}),
    gevel([-720.06,-459.73],[-696.75,-452.45],1871,'Bio-Planet','#5c8a1e','#ffffff',{b:8,markt:0x5c8a1e,naam:'de Bio-Planet',buit:[400,650],duur:7,h1:1.3,k:KR.bioplanet,doe:'kassa leeghalen',kl:['#f0a030','#7fb069','#5b8fd0']})];
  // ---- eten stelen in de supermarkt: pakt wat er voor je neus ligt
  let hap=null,hapT=0,buitje=0;
  const zoekHap=()=>{const w=binnen.in&&binnen.in.winkel;return w&&!bezigMet?w.dicht(P.x-Math.sin(P.yaw)*.95,P.y+1.05,P.z-Math.cos(P.yaw)*.95,.85):null};
  function steel(){const q=zoekHap();if(!q||hapT>0||P.neer>0)return;hapT=.22;const w=binnen.in.winkel.pak(q),hp=P.hp;P.hp=Math.min(100,P.hp+6);buitje++;const pr=2+Math.random()*7;geld+=pr;E.punt(`${w.wat[0].toUpperCase()+w.wat.slice(1)}${P.hp>hp?' +'+Math.round(P.hp-hp)+' gezondheid':' +'+eu(pr)}`);bewaar();
    bp(.05,.07,520,760,'sine');nz(.1,.09,3200,900);E.burst(q.x[0],binnen.in.y+q.y+.1,q.x[1],4,1.2,.04,[w.kl],.6);if(binnen.in.mens.some(m=>m.zicht&&!m.dood))misdaad(.2,'Winkeldiefstal');E.hud();tik=Math.min(tik,.1)}
  let plek=null,bezigMet=null;
  let bijDeur=null; // de kamer waarvan je voor de deur staat
  const NAAM={cash:'CASH',kbc:'KBC',juwelier:'juwelier Huybrechts',wapens:'wapenhandel',carrefour:'Carrefour',colruyt:'Colruyt',bioplanet:'Bio-Planet'};
  const zegT=()=>{$('btip').innerHTML=bijDeur?`<b>B</b> ${NAAM[bijDeur.wat]} binnengaan`:plek?`<b>B</b> ${plek.doe}`:hap?'<b>B</b> eten stelen':'<b>B</b> wapens kopen';$('bt').textContent=bijDeur?'Binnen':plek?'Overval':hap?'Steel':'Winkel'};
  const kapot=o=>{const h=brand.live.find(q=>q.i===o.h);return E.weg(o.h)||!!(h&&h.s&&h.s.in)};
  function overval(o){if(bezigMet||o.leeg>0||kapot(o)||binnen.in!==o.k||P.neer>0)return;const q=o.k.punt;bezigMet=o;o.t=0;o.uit=0;o.kans=o.buit[0]+Math.random()*(o.buit[1]-o.buit[0]);o.alarm=o.duur+25;$('btip').hidden=$('bt').hidden=true;$('roof').hidden=false;$('roof').firstElementChild.textContent=`Je overvalt ${o.naam}. Blijf bij de buit!`;
    E.burst(q.x-o.nx*1.1,o.k.y+1.2,q.z-o.nz*1.1,30,3,.04,['#cfe6ea','#eef8fa','#9fb8bd'],1,o.nx,.3,o.nz);nz(.4,.5,7000,1800);misdaad(o.h1,'Overval');binnen.schrik()}
  function stopRoof(tekst){const o=bezigMet;if(!o)return;bezigMet=null;$('roof').hidden=true;o.leeg=o.uit>0?240:20;bewaar();if(tekst)msg(tekst,2.6)}
  function roof(dt){for(const o of ZAAK){if(o.leeg>0)o.leeg-=dt;if(o.alarm>0){o.alarm-=dt;const k=Math.floor(t*2.4)%2;if(k!==o.knip){o.knip=k;o.lamp.material.color.setHex(k?0xff2a18:0x3a0a08);const d=far(o.x,o.z);if(d<150)E.toon(k?1180:880,Math.min(.07,1.4/(d+14)),.36)}if(o.alarm<=0)o.lamp.material.color.setHex(0x3a0a08)}}
    const o=bezigMet;if(!o)return;if(P.neer>0||kapot(o)){stopRoof();return}
    if(binnen.in!==o.k||far(o.k.punt.x,o.k.punt.z)>3.2){stopRoof(o.uit>0?`Weg met ${eu(o.uit)}!`:'Overval afgebroken');return}
    o.t+=dt;const deel=Math.min(1,o.t/o.duur);$('roof').lastElementChild.firstElementChild.style.width=deel*100+'%';
    // de buit komt in porties, dus wie vroeger vlucht, heeft toch iets
    const n=Math.floor(deel*8);if(n*o.kans/8>o.uit+1){const b=n*o.kans/8-o.uit;o.uit+=b;geef(b);bp(.06,.08,1100+n*70,1500+n*70,'sine');const q=o.k.punt;E.burst(q.x-o.nx*1.1,o.k.y+1.1,q.z-o.nz*1.1,10,2.2,.045,o.kl,1.4,o.nx*.8,.5,o.nz*.8);nz(.16,.14,5200,1500);o.k.delen.forEach((m,i)=>m.visible=i>=n)}
    if(deel>=1)stopRoof(`Buit binnen: ${eu(o.uit)}. Wegwezen!`)}
  // ---- winkel
  const W=[
    ['Hagelgeweer','met 24 patronen',500,()=>!heb[1],()=>{heb[1]=true;E.vul(1,24);E.kies(1)}],
    ['Raketwerper','met 3 raketten',2500,()=>!heb[2],()=>{heb[2]=true;E.vul(2,3);E.kies(2)}],
    ['Hittezoeker','raketten die zelf hun doel volgen, met 4 raketten',4000,()=>!heb[3],()=>{heb[3]=true;E.vul(3,4);E.kies(3)}],
    ['16 hagelpatronen','voor het hagelgeweer',100,()=>heb[1],()=>E.vul(1,16)],
    ['3 raketten','voor de raketwerper',600,()=>heb[2],()=>E.vul(2,3)],
    ['4 zoekraketten','voor de hittezoeker',900,()=>heb[3],()=>E.vul(3,4)],
    ['3 granaten','je kan er 8 dragen',200,()=>P.gr<8,()=>P.gr=Math.min(8,P.gr+3)],
    ['Kogelvrij vest','vangt 100 schade op',350,()=>vest<100,()=>vest=100],
    ['Verbanddoos','je bent weer helemaal gezond',100,()=>P.hp<100,()=>P.hp=100]];
  function toon(){$('w-geld').textContent=eu(geld);$('w-lijst').innerHTML=W.map((w,i)=>{const k=w[3](),op=i<3&&!k;return`<button data-i="${i}" ${k&&geld>=w[2]?'':'disabled'}><span><b>${i+1}. ${w[0]}</b><small>${op?'heb je al':!k?(i>2&&i<6?'koop eerst het wapen':'niet nodig'):w[1]}</small></span><em>${eu(w[2])}</em></button>`}).join('')}
  function koop(i){const w=W[i];if(!w)return;if(!w[3]()||geld<w[2]){bp(.06,.12,220,160,'square');return}geld-=w[2];w[4]();bewaar();bp(.09,.09,900,1200,'sine');bp(.09,.16,1300,1700,'sine');E.hud();toon()}
  function winkel(open){if(open&&aan&&bijDeur){const k=bijDeur,z=ZAAK.find(o=>o.k===k);if(E.auto||zwart||P.neer>0)return;if(!z||z.leeg<=0)k.delen.forEach(m=>m.visible=true);binnen.erin(k);tik=0;return}if(open&&aan&&plek){overval(plek);return}if(open&&aan&&hap){steel();return}if(open){if(!aan||!bij||E.auto)return;E.dicht();toon();$('winkel').hidden=false;$('w-weg').focus({preventScroll:true})}else if(!$('winkel').hidden){$('winkel').hidden=true;E.open()}}
  $('w-lijst').onclick=e=>{const k=e.target.closest('button');if(k)koop(+k.dataset.i)};$('w-weg').onclick=()=>winkel(false);
  addEventListener('keydown',e=>{if($('winkel').hidden)return;const d=/^(?:Digit|Numpad)([1-9])$/.exec(e.code);if(d)koop(d[1]-1);else if(!e.repeat&&(e.code==='Escape'||e.key.toLowerCase()==='b')){e.preventDefault();winkel(false)}});
  // ---- opgepakt of neergeschoten: even zwart, dan verder op een andere plek
  function einde(soort){if(zwart)return;stopRoof();binnen.eruit(true);zwart=.01;greep=0;$('greep').hidden=true;$('zwart').textContent=soort==='pak'?'Opgepakt!':'Je bent geraakt';$('zwart').style.opacity=1;E.stilte();api.weg=soort}
  function verder(){const pak=api.weg==='pak',kost=Math.min(geld,pak?Math.max(100,geld*.3):Math.max(50,geld*.1));geld-=kost;if(pak){P.gr=0;E.leeg()}vest=0;heat=0;ongezien=0;zag.ok=false;P.hp=100;E.plaats(pak?'gemeente':'kerk');E.politieWeg();bewaar();E.hud();msg(pak?`Weer vrij. Boete ${eu(kost)}, je munitie en granaten zijn afgenomen`:`Opgelapt. Dat kostte ${eu(kost)}`,4)}
  function update(dt){t+=dt;
    if(zwart){zwart+=dt;if(zwart>2.4&&api.weg){verder();api.weg='';$('zwart').style.opacity=0}if(zwart>3)zwart=0;return}
    if(P.shotT===0){P.shotT=1;binnen.schrik()}if(hapT>0)hapT-=dt;if((tik-=dt)<0){tik=binnen.in?.12:.4;
      // elke brand die niet van een ander huis oversloeg, is jouw werk
      for(const o of brand.live)if(o.s&&!o.s.gen&&!o.s.gemeld){o.s.gemeld=true;misdaad(1.2,'Brandstichting')}
      const h=brand.live.find(o=>o.i===HUIS);if(h&&h.s&&h.s.in)bord.visible=false;
      for(const o of ZAAK){const v=!kapot(o);o.s.visible=o.lamp.visible=v;if(o.ing)o.ing.visible=v}
      if(binnen.in&&(binnen.in.wat==='wapens'?E.weg(HUIS):kapot(ZAAK.find(o=>o.k===binnen.in)))){binnen.eruit();msg('Het pand stort in! Je bent net op tijd buiten',2.4)}
      const was=[bij,plek,bijDeur,!!hap],nu=binnen.in;plek=!nu||bezigMet?null:ZAAK.find(o=>o.k===nu&&o.leeg<=0&&far(nu.punt.x,nu.punt.z)<2.2)||null;bij=!!nu&&nu.wat==='wapens'&&far(nu.punt.x,nu.punt.z)<2&&nu.mens[0].zicht&&!nu.mens[0].dood;hap=plek?null:zoekHap();
      bijDeur=nu||E.auto?null:far(deur.x,deur.z)<2.6&&!E.weg(HUIS)?KR.wapens:(ZAAK.find(o=>far(o.x,o.z)<2.6&&!kapot(o))||{}).k||null;if(bij!==was[0]||plek!==was[1]||bijDeur!==was[2]||!!hap!==was[3]){zegT();$('bt').hidden=$('btip').hidden=!bij&&!plek&&!bijDeur&&!hap}
      E.hud()}
    if(binnen.opMat()){binnen.eruit();tik=0}
    roof(dt);
    // om de vier minuten ander weer en, na een tijd, nacht
    if((uurT+=dt)>240){uurT=0;uur++;E.uur(uur)}
    const n=sterren();
    if(heat>0){if(!binnen.in)ongezien+=dt;if(api.gezien){ongezien=0;ontdekt=true;zag.x=P.x;zag.z=P.z}const rust=!n?6:ontdekt?14:45;if(ongezien>rust){heat=Math.max(0,heat-dt*(n?.16:.05));if(n&&!sterren()){heat=0;msg('De politie is je kwijt',2.2);E.hud()}}}
    api.gezien=false;
    // vastgegrepen: loskomen kan door weg te lopen of te schieten
    if(n&&vastT>0){vastT-=dt;greep+=dt/2.1}else greep=Math.max(0,greep-dt*.9);const g=$('greep');g.hidden=greep<=0;if(greep>0)g.lastElementChild.firstElementChild.style.width=Math.min(100,greep*100)+'%';if(greep>=1)einde('pak')}
  const api={weg:'',gezien:false,zag:()=>zag,update,misdaad,dood,geef,winkel,einde,koop,
    get aan(){return aan},get sterren(){return sterren()},get geld(){return geld},set geld(v){geld=v},get heat(){return heat},set heat(v){heat=v},get vest(){return vest},get bezig(){return zwart>0},get greep(){return greep},get deur(){return deur},heeft:i=>!aan||heb[i],
    wond(){misdaad(.35,'Geweld op straat')},pak(){if(!binnen.in)vastT=.25},
    // het vest vangt schade op; geeft terug wat er doorheen komt
    schade(d){if(zwart||binnen.in)return 0;const q=Math.min(vest,d);vest-=q;return d-q},
    begin(){aan=true;for(const o of ZAAK){o.leeg=o.alarm=0;o.lamp.material.color.setHex(0x3a0a08)}heat=vest=greep=zwart=vastT=uurT=ongezien=0;uur=1;zag.ok=false;bord.visible=true;api.weg='';P.gr=0;E.leeg();msg(`Vrij rondlopen. Wapens koop je op Mechelsesteenweg 457 (groen op de kaart). Roze: te overvallen`,4.5)},
    stop(){aan=false;stopRoof();binnen.eruit(true);bijDeur=null;plek=null;hap=null;for(const o of ZAAK){o.alarm=0;o.s.visible=o.lamp.visible=true;o.lamp.material.color.setHex(0x3a0a08)}zwart=greep=0;bij=false;for(const i of['bt','btip','greep','winkel'])$(i).hidden=true;$('zwart').style.opacity=0;bord.visible=true},
    kop(){const n=sterren();return`<b>${eu(geld)}</b><span class="st">${'★'.repeat(n)}<i>${'★'.repeat(5-n)}</i></span>${n?(ontdekt&&ongezien>2?'<br>Blijf uit het zicht…':'<br>Gezocht'):''}`},
    punten(dot){dot(deur.x,deur.z,'#1faa4b',5);for(const o of ZAAK)if(!kapot(o))dot(o.x,o.z,o.leeg>0?'#8a8f94':'#ff3fb4',5)},zaken:ZAAK,binnen,overval,get rooft(){return bezigMet}};
  return api}
