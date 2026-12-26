// Hittezoeker: zoekt warme doelen in beeld (robots, helikopters, en in de vrije modus rijdende voertuigen), zet ze vast en stuurt de raketten bij.
function initZoeker(E){
  const{P,cam,bots,world,shots,bp,fx}=E,R=Math.random,BEREIK=170,VAST=.45,vol=new Map,V=new THREE.Vector3,D=new THREE.Vector3,el=document.getElementById('zoek');let tik=0,lijst=[],piep=0;
  const vak=Array.from({length:4},()=>{const d=document.createElement('div');d.hidden=true;d.appendChild(document.createElement('span'));el.appendChild(d);return d});
  const punt=o=>o.vlieg?[o.x,o.y,o.z,4]:o.T?[o.x,o.y+(o.T.fly?0:o.h*.55),o.z,o.T.r]:o.heli?[o.x,o.y+.5,o.z,1.7]:[o.x,o.y+.8,o.z,1.1];
  const leeft=o=>o.vlieg?o.g.visible&&!o.val&&!o.wrak:o.T?!o.dead&&o.hp>0:o.heli?o.g.visible&&!o.val:!o.wrak&&!o.speler&&o.g.visible;
  function*warm(){yield*bots;yield E.vlieg.o;const v=E.verkeer,vr=E.vrij.aan;if(v.heliV.g.visible)yield v.heliV;if(vr){if(v.heli.g.visible)yield v.heli;for(const o of v.VT)yield o}}
  // vrij zicht van a naar het doel?
  const zie=(x,y,z,p,d)=>world.ray(x,y,z,(p[0]-x)/d,(p[1]-y)/d,(p[2]-z)/d,d)>d-p[3]-.6;
  function zoek(x,y,z,dx,dy,dz,ver,cos,n){const L=[];for(const o of warm()){if(!leeft(o))continue;const p=punt(o),X=p[0]-x,Y=p[1]-y,Z=p[2]-z,d=Math.hypot(X,Y,Z);if(d>(o.vlieg&&ver>100?380:ver)||d<2)continue;const c=(X*dx+Y*dy+Z*dz)/d;if(c<cos)continue;L.push([c+(o.heli?.02:0),o,p,d])}L.sort((a,b)=>b[0]-a[0]);const u=[];for(const q of L){if(u.length>=n)break;if(zie(x,y,z,q[2],q[3]))u.push(q)}return u}
  const onderweg=o=>shots.reduce((n,s)=>n+(s.hz&&s.doel===o?1:0),0);
  function update(dt,aan){if(!aan){if(lijst.length||vol.size){lijst=[];vol.clear();vak.forEach(d=>d.hidden=true)}return}
    if((tik-=dt)<0){tik=.07;D.set(0,0,-1).applyEuler(cam.rotation);const c=cam.position,L=zoek(c.x,c.y,c.z,D.x,D.y,D.z,BEREIK,.955,4),nu=new Set(L.map(q=>q[1]));for(const[o,s]of vol)if(!nu.has(o)&&((s.weg+=.07)>.4||!leeft(o)))vol.delete(o);for(const q of L){let s=vol.get(q[1]);if(!s)vol.set(q[1],s={t:0,weg:0});s.weg=0;const was=s.t<VAST;s.t+=.07;if(was&&s.t>=VAST)bp(.045,.12,1500,1500,'square')}lijst=[...vol].filter(([o])=>leeft(o)).slice(0,4)}
    const zoekt=lijst.some(([,s])=>s.t<VAST);if(zoekt&&(piep-=dt)<0){piep=.13;bp(.018,.04,900,900,'square')}
    vak.forEach((d,i)=>{const q=lijst[i];if(!q||!leeft(q[0])){d.hidden=true;return}const p=punt(q[0]),l=Math.hypot(p[0]-cam.position.x,p[1]-cam.position.y,p[2]-cam.position.z);V.set(p[0],p[1],p[2]).project(cam);if(V.z>1||Math.abs(V.x)>1.05||Math.abs(V.y)>1.05){d.hidden=true;return}const vast=q[1].t>=VAST,u=Math.min(1,q[1].t/VAST),s=Math.max(26,Math.min(170,innerHeight*(q[0].vlieg?16:q[0].T?q[0].h*.62+.5:2.3)/l))*(2.1-1.1*u);d.hidden=false;d.className=vast?'vast':'';d.style.width=d.style.height=s+'px';d.style.transform=`translate(${(V.x+1)/2*innerWidth-s/2}px,${(1-V.y)/2*innerHeight-s/2}px) rotate(${(1-u)*45}deg)`;d.firstChild.textContent=vast?Math.round(l)+' m':''})}
  // het vaste doel met de minste raketten onderweg, liefst het midden van het beeld
  function kies(){D.set(0,0,-1).applyEuler(cam.rotation);let b=null,m=1e9;for(const[o,s]of vol){if(s.t<VAST||!leeft(o))continue;const p=punt(o);V.set(p[0]-cam.position.x,p[1]-cam.position.y,p[2]-cam.position.z).normalize();const w=onderweg(o)/(o.T&&o.T.big?4:1)*2+(1-V.dot(D))*8;if(w<m){m=w;b=o}}return b}
  // stuurt een raket bij; true = vlak bij het doel, ontploffen
  function stap(o,dt){o.t+=dt;const s=Math.hypot(o.vx,o.vy,o.vz)||1;const sn=o.doel&&o.doel.vlieg;let x=o.vx/s,y=o.vy/s,z=o.vz/s,v=Math.min(sn?105:56,17+o.t*66);
    if(!o.doel||!leeft(o.doel)){o.doel=null;if((o.zt=(o.zt||0)-dt)<0){o.zt=.12;const q=zoek(o.x,o.y,o.z,x,y,z,95,.35,3).sort((a,b)=>onderweg(a[1])-onderweg(b[1])||b[0]-a[0])[0];if(q)o.doel=q[1]}}
    if(o.doel&&o.t>.1){const p=punt(o.doel);let X=p[0]-o.x,Y=p[1]-o.y,Z=p[2]-o.z;const d=Math.hypot(X,Y,Z);if(d<p[3]+.95)return true;X/=d;Y/=d;Z/=d;const k=d>5?Math.min(d,26):0;
      // muur of dak in de weg: eerst klimmen
      if(k&&world.ray(o.x,o.y,o.z,X,Y,Z,k)<k-p[3]-1)o.klim=.3;if((o.klim=(o.klim||0)-dt)>0){Y+=1.5;const l=Math.hypot(X,Y,Z);X/=l;Y/=l;Z/=l}
      const c=Math.max(-1,Math.min(1,x*X+y*Y+z*Z)),h=Math.acos(c);if(c<.75)v*=.5;if(h>1e-3){const u=Math.min(1,(3+o.t*6)*dt/h);x+=(X-x)*u;y+=(Y-y)*u;z+=(Z-z)*u;const l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l}}
    o.vx=x*v;o.vy=y*v;o.vz=z*v;o.g.lookAt(o.x-o.vx,o.y-o.vy,o.z-o.vz);return false}
  return{update,kies,stap,punt,get vast(){return lijst.filter(q=>q[1].t>=VAST).length},reset(){vol.clear();lijst=[];vak.forEach(d=>d.hidden=true)}}}
