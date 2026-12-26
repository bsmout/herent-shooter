// Hittezoeker: het warme doel het dichtst bij het kruis (vliegtuig, helikopter, wagen of robot) krijgt een rood kader; elke raket gaat recht naar dat doel.
function initZoeker(E){
  const{P,cam,bots,world,shots,bp}=E,VAST=.3,vol=new Map,V=new THREE.Vector3,D=new THREE.Vector3,el=document.getElementById('zoek');let tik=0,lijst=[],piep=0,hoofd=null;
  const vak=Array.from({length:3},()=>{const d=document.createElement('div');d.hidden=true;d.appendChild(document.createElement('span'));el.appendChild(d);return d});
  // soort: 0 robot, 1 vliegtuig, 2 helikopter, 3 rijdende wagen, 4 geparkeerde wagen
  const srt=o=>o.vlieg?1:o.heli?2:o.T?0:o.p?4:3,RAAK=[0,4,1.7,1.5,1.5],VER=[170,380,260,130,75],MARGE=[0,.012,.012,-.002,-.006];
  const punt=o=>{const s=srt(o);return s===0?[o.x,o.y+(o.T.fly?0:o.h*.55),o.z,o.T.r]:s===4?[o.p.x,world.H(o.p.x,o.p.z,o.p.y)+.8,o.p.z,1.5]:[o.x,o.y+(s===1?0:s===2?.5:.8),o.z,RAAK[s]]};
  const leeft=o=>{const s=srt(o);return s===0?!o.dead&&o.hp>0:s===1?o.g.visible&&!o.val&&!o.wrak:s===2?o.g.visible&&!o.val&&!(o.weg>0):s===4?!o.dead:!o.wrak&&!o.speler&&o.g.visible};
  function*warm(){yield*bots;yield E.vlieg.o;const v=E.verkeer;yield v.heliV;yield v.heli;yield*v.VT;yield*world.cars}
  // vrij zicht tot vlak voor het doel; een wagen is zelf ook een obstakel
  const zie=(x,y,z,p,d,o)=>world.ray(x,y,z,(p[0]-x)/d,(p[1]-y)/d,(p[2]-z)/d,d)>d-p[3]-(srt(o)>2?2.2:.6);
  // [score, doel, punt, afstand, cos van de hoek], beste eerst: het midden van het beeld telt, met een klein voordeel voor wat vliegt
  function zoek(x,y,z,dx,dy,dz,cos,n){const L=[];for(const o of warm()){if(!leeft(o))continue;const p=punt(o),X=p[0]-x,Y=p[1]-y,Z=p[2]-z,d=Math.hypot(X,Y,Z),s=srt(o);if(d>VER[s]||d<3)continue;const c=(X*dx+Y*dy+Z*dz)/d;if(c<Math.max(cos,s===4?.985:0))continue;L.push([c+MARGE[s],o,p,d,c])}L.sort((a,b)=>b[0]-a[0]);const u=[];for(const q of L){if(u.length>=n)break;if(zie(x,y,z,q[2],q[3],q[1]))u.push(q)}return u}
  const blik=()=>{D.set(0,0,-1).applyEuler(cam.rotation);const c=cam.position;return zoek(c.x,c.y,c.z,D.x,D.y,D.z,.955,3)};
  function update(dt,aan){if(!aan){if(lijst.length||vol.size)reset();return}
    if((tik-=dt)<0){tik=.06;const L=blik(),nu=new Set(L.map(q=>q[1]));for(const[o,s]of vol)if(!leeft(o)||!nu.has(o)&&(s.weg+=.06)>.35)vol.delete(o);for(const q of L){let s=vol.get(q[1]);if(!s)vol.set(q[1],s={t:0,weg:0});s.weg=0;s.t+=.06}
      // het rode kader verspringt pas als een ander doel duidelijk dichter bij het kruis ligt
      const oud=hoofd&&L.find(q=>q[1]===hoofd),b=L[0];if(b&&(!oud||b[0]>oud[0]+.0015)&&b[1]!==hoofd){hoofd=b[1];hoofdT=0}if(hoofd&&!vol.has(hoofd))hoofd=null;lijst=[...vol].sort((a,b)=>(b[0]===hoofd)-(a[0]===hoofd)).slice(0,3)}
    if(hoofd){const w=hoofdT;hoofdT+=dt;if(w<VAST&&hoofdT>=VAST)bp(.045,.14,1500,1500,'square');else if(w<VAST&&(piep-=dt)<0){piep=.1;bp(.018,.04,900,900,'square')}}
    vak.forEach((d,i)=>{const q=lijst[i];if(!q||!leeft(q[0])){d.hidden=true;return}const o=q[0],p=punt(o),l=Math.hypot(p[0]-cam.position.x,p[1]-cam.position.y,p[2]-cam.position.z);V.set(p[0],p[1],p[2]).project(cam);if(V.z>1||Math.abs(V.x)>1.05||Math.abs(V.y)>1.05){d.hidden=true;return}const h=o===hoofd,vast=h&&hoofdT>=VAST,u=h?Math.min(1,hoofdT/VAST):1,s=Math.max(h?28:18,Math.min(170,innerHeight*(o.vlieg?16:o.T?o.h*.62+.5:2.6)/l*(h?1:.7)))*(2.1-1.1*u);d.hidden=false;d.className=vast?'vast':h?'':'ver';d.style.width=d.style.height=s+'px';d.style.transform=`translate(${(V.x+1)/2*innerWidth-s/2}px,${(1-V.y)/2*innerHeight-s/2}px) rotate(${(1-u)*45}deg)`;d.firstChild.textContent=vast?Math.round(l)+' m':''})}
  let hoofdT=0;
  // elke raket gaat naar het gekaderde doel, ook als het kader nog niet rood is
  function kies(){if(hoofd&&leeft(hoofd))return hoofd;const q=blik()[0];return q?q[1]:null}
  // stuurt een raket bij; true = vlak bij het doel, ontploffen
  function stap(o,dt){o.t+=dt;const s=Math.hypot(o.vx,o.vy,o.vz)||1;let x=o.vx/s,y=o.vy/s,z=o.vz/s;
    // doel al weg: rechtdoor, en enkel iets nieuws nemen dat vlak voor de neus ligt
    if(!o.doel||!leeft(o.doel)){o.doel=null;if((o.zt=(o.zt||0)-dt)<0){o.zt=.1;const q=zoek(o.x,o.y,o.z,x,y,z,.94,1)[0];if(q)o.doel=q[1]}}
    const lucht=o.doel&&(o.doel.vlieg||o.doel.heli),v=Math.min(lucht?110:70,26+o.t*110);
    if(o.doel){const p=punt(o.doel);let X=p[0]-o.x,Y=p[1]-o.y,Z=p[2]-o.z,d=Math.hypot(X,Y,Z);
      // voorbij het doel in deze stap? dan raakt hij
      const l=Math.max(0,Math.min(v*dt,X*x+Y*y+Z*z));if(d<p[3]+.9||Math.hypot(X-x*l,Y-y*l,Z-z*l)<p[3]+.5){o.x+=x*l;o.y+=y*l;o.z+=z*l;return true}
      // voorhouden: mik op waar het doel zal zijn (snelheid gemeten uit de vorige stap)
      if(o.op&&o.od===o.doel&&dt>0){const k=Math.min(1,dt*10),m=[0,1,2].map(i=>(p[i]-o.op[i])/dt);o.dv=o.dv?o.dv.map((q,i)=>q+(m[i]-q)*k):m}else o.dv=null;o.op=p;o.od=o.doel;
      if(o.dv){const T=Math.min(2,d/v);X+=o.dv[0]*T;Y+=o.dv[1]*T;Z+=o.dv[2]*T}
      const e=Math.hypot(X,Y,Z)||1;X/=e;Y/=e;Z/=e;
      // enkel als een gebouw het doel echt afdekt: eroverheen klimmen
      if(o.t>.2&&d>12&&(o.kt=(o.kt||0)-dt)<0){o.kt=.08;const k=Math.min(d,22),a=(p[0]-o.x)/d,b=(p[1]-o.y)/d,c=(p[2]-o.z)/d;o.klim=world.ray(o.x,o.y,o.z,a,b,c,k)<k-(k===d?4.5:.5)}if(d<=12)o.klim=false;
      if(o.klim){Y+=1.6;const q=Math.hypot(X,Y,Z);X/=q;Y/=q;Z/=q}
      const h=Math.acos(Math.max(-1,Math.min(1,x*X+y*Y+z*Z)));if(h>1e-4){const u=Math.min(1,Math.max(9,v/Math.max(1.5,d*.3))*dt/h);x+=(X-x)*u;y+=(Y-y)*u;z+=(Z-z)*u;const q=Math.hypot(x,y,z)||1;x/=q;y/=q;z/=q}}
    o.vx=x*v;o.vy=y*v;o.vz=z*v;o.g.lookAt(o.x-o.vx,o.y-o.vy,o.z-o.vz);return false}
  const reset=()=>{vol.clear();lijst=[];hoofd=null;hoofdT=0;vak.forEach(d=>d.hidden=true)};
  return{update,kies,stap,punt,get vast(){return hoofd&&hoofdT>=VAST?1:0},get hoofd(){return hoofd},reset}}
