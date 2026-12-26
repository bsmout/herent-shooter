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
  function winkel(open){if(open){if(!aan||!bij||E.auto)return;E.dicht();toon();$('winkel').hidden=false;$('w-weg').focus({preventScroll:true})}else if(!$('winkel').hidden){$('winkel').hidden=true;E.open()}}
  $('w-lijst').onclick=e=>{const k=e.target.closest('button');if(k)koop(+k.dataset.i)};$('w-weg').onclick=()=>winkel(false);
  addEventListener('keydown',e=>{if($('winkel').hidden)return;const d=/^(?:Digit|Numpad)([1-9])$/.exec(e.code);if(d)koop(d[1]-1);else if(!e.repeat&&(e.code==='Escape'||e.key.toLowerCase()==='b')){e.preventDefault();winkel(false)}});
  // ---- opgepakt of neergeschoten: even zwart, dan verder op een andere plek
  function einde(soort){if(zwart)return;zwart=.01;greep=0;$('greep').hidden=true;$('zwart').textContent=soort==='pak'?'Opgepakt!':'Je bent geraakt';$('zwart').style.opacity=1;E.stilte();api.weg=soort}
  function verder(){const pak=api.weg==='pak',kost=Math.min(geld,pak?Math.max(100,geld*.3):Math.max(50,geld*.1));geld-=kost;if(pak){P.gr=0;E.leeg()}vest=0;heat=0;ongezien=0;zag.ok=false;P.hp=100;E.plaats(pak?'gemeente':'kerk');E.politieWeg();bewaar();E.hud();msg(pak?`Weer vrij. Boete ${eu(kost)}, je munitie en granaten zijn afgenomen`:`Opgelapt. Dat kostte ${eu(kost)}`,4)}
  function update(dt){t+=dt;
    if(zwart){zwart+=dt;if(zwart>2.4&&api.weg){verder();api.weg='';$('zwart').style.opacity=0}if(zwart>3)zwart=0;return}
    if((tik-=dt)<0){tik=.4;
      // elke brand die niet van een ander huis oversloeg, is jouw werk
      for(const o of brand.live)if(o.s&&!o.s.gen&&!o.s.gemeld){o.s.gemeld=true;misdaad(1.2,'Brandstichting')}
      const h=brand.live.find(o=>o.i===HUIS);if(h&&h.s&&h.s.in)bord.visible=false;
      const was=bij;bij=!E.auto&&far(deur.x,deur.z)<3.2;if(bij!==was){$('bt').hidden=!bij;$('btip').hidden=!bij}
      E.hud()}
    // om de vier minuten ander weer en, na een tijd, nacht
    if((uurT+=dt)>240){uurT=0;uur++;E.uur(uur)}
    const n=sterren();
    if(heat>0){ongezien+=dt;if(api.gezien){ongezien=0;ontdekt=true;zag.x=P.x;zag.z=P.z}const rust=!n?6:ontdekt?14:45;if(ongezien>rust){heat=Math.max(0,heat-dt*(n?.16:.05));if(n&&!sterren()){heat=0;msg('De politie is je kwijt',2.2);E.hud()}}}
    api.gezien=false;
    // vastgegrepen: loskomen kan door weg te lopen of te schieten
    if(n&&vastT>0){vastT-=dt;greep+=dt/2.1}else greep=Math.max(0,greep-dt*.9);const g=$('greep');g.hidden=greep<=0;if(greep>0)g.lastElementChild.firstElementChild.style.width=Math.min(100,greep*100)+'%';if(greep>=1)einde('pak')}
  const api={weg:'',gezien:false,zag:()=>zag,update,misdaad,dood,geef,winkel,einde,koop,
    get aan(){return aan},get sterren(){return sterren()},get geld(){return geld},set geld(v){geld=v},get heat(){return heat},set heat(v){heat=v},get vest(){return vest},get bezig(){return zwart>0},get greep(){return greep},get deur(){return deur},heeft:i=>!aan||heb[i],
    wond(){misdaad(.35,'Geweld op straat')},pak(){vastT=.25},
    // het vest vangt schade op; geeft terug wat er doorheen komt
    schade(d){if(zwart)return 0;const q=Math.min(vest,d);vest-=q;return d-q},
    begin(){aan=true;heat=vest=greep=zwart=vastT=uurT=ongezien=0;uur=1;zag.ok=false;bord.visible=true;api.weg='';P.gr=0;E.leeg();msg(`Vrij rondlopen. Wapens koop je op Mechelsesteenweg 457 (groen op de kaart)`,4.5)},
    stop(){aan=false;zwart=greep=0;bij=false;for(const i of['bt','btip','greep','winkel'])$(i).hidden=true;$('zwart').style.opacity=0;bord.visible=true},
    kop(){const n=sterren();return`<b>${eu(geld)}</b><span class="st">${'★'.repeat(n)}<i>${'★'.repeat(5-n)}</i></span>${n?(ontdekt&&ongezien>2?'<br>Blijf uit het zicht…':'<br>Gezocht'):''}`},
    punten(dot){dot(deur.x,deur.z,'#1faa4b',5)}};
  return api}
