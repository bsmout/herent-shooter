// Opdrachten: acht taken op echte plekken in Herent, met een doel in de wereld en op de kaart.
function initOpdracht(E){
  const{W,P,world,scene,bots,brand,verkeer,nacht,weer,sloop,burst,nz,bp,SPARK,harm}=E,{H}=world,R=Math.random,V=THREE.Vector3,far=(x,z)=>Math.hypot(x-P.x,z-P.z),$=i=>document.getElementById(i);
  const plek=(x,z)=>{const o=world.onRoad(x,z);return{x:o.x,z:o.z,a:o.a}},poi=k=>plek(W.poi[k][1],W.poi[k][2]);
  const NAAM=['Nachtaanval op het station','Brand op de Mechelsesteenweg','Inwoners naar de kerk','De drie zendmasten','De kolos en De Wildeman','Bommen aan het gemeentehuis','Race naar Bart Swings','Match op KFC Herent'];
  let nr=-1,fase='',t=0,tel=0,sp=0,doel=null,hp=100,mik=null,veld=null,data={},stopT=0,hudT=0,mikT=0,deel=0;
  // ---- baken: een lichtzuil boven het doel
  const zg=new THREE.CylinderGeometry(1.3,1.3,70,20,1,true).translate(0,35,0),zuil=new THREE.Mesh(zg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{k:{value:1}},vertexShader:'varying float y;void main(){y=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float k;varying float y;void main(){gl_FragColor=vec4(vec3(1.,.74,.16)*k*(1.-y)*(1.-y),1.);}'}));zuil.frustumCulled=false;zuil.visible=false;scene.add(zuil);
  // ---- zendmasten van de robots
  const masten=[];
  function mast(x,z){const G=new Geo,dk=[.05,.055,.065],or=[.45,.16,.03];for(const[a,c]of[[1,1],[1,-1],[-1,1],[-1,-1]])G.box(a*.42,0,c*.42,.1,7,.1,0,dk);for(let i=0;i<7;i++){G.box(0,i+.6,.42,.84,.07,.07,0,i%2?or:dk);G.box(0,i+.6,-.42,.84,.07,.07,0,i%2?or:dk);G.box(.42,i+.6,0,.07,.07,.84,0,dk);G.box(-.42,i+.6,0,.07,.07,.84,0,dk)}G.box(0,0,0,1.5,.35,1.5,0,dk);G.box(0,1.1,0,.6,1.2,.6,0,[.12,.13,.15]);G.box(0,7,0,.5,.5,.5,0,or);G.box(0,7.5,0,.06,2.2,.06,0,dk);
    const g=new THREE.Group,m=new THREE.Mesh(G.geometry(),new THREE.MeshLambertMaterial({vertexColors:true}));m.castShadow=true;g.add(m);weer.bewerk(g);const l=new THREE.Mesh(new THREE.SphereGeometry(.2,10,8),new THREE.MeshBasicMaterial({color:0xff2a1a}));l.position.y=9.7;g.add(l);const kern=new THREE.Mesh(new THREE.BoxGeometry(.62,.5,.62),new THREE.MeshBasicMaterial({color:0xff5a2a}));kern.position.y=1.6;g.add(kern);g.position.set(x,H(x,z),z);scene.add(g);
    const o={x,z,y:g.position.y,g,l,hp:260,paal:world.pole(x,z,.75),wacht:false,licht:[x,g.position.y+5,z,20,[4,.35,.15],.02]};masten.push(o);nacht.extra.push(o.licht);return o}
  const weg=o=>{scene.remove(o.g);o.g.traverse(q=>{if(q.isMesh){q.geometry.dispose();q.material.dispose()}});o.paal.off=true;const i=nacht.extra.indexOf(o.licht);if(i>=0)nacht.extra.splice(i,1)};
  function raakMast(o,d){if(o.hp<=0)return;o.hp-=d;if(o.hp<=0){weg(o);masten.splice(masten.indexOf(o),1);E.punten(500);E.boom(o.x,o.y+3,o.z,8,140);for(let i=0;i<4;i++)burst(o.x,o.y+1+i*1.8,o.z,12,7,.2,['#1a1a1c','#b5521a','#55585c'],1.6);E.msg(masten.length?`Zendmast vernield! Nog ${masten.length}`:'Alle zendmasten vernield!',2.2)}}
  // ---- losse dingen van een opdracht: bommen, poort van de race, voetbal
  const spul=[],los=(G,x,z,extra)=>{const g=new THREE.Group,m=new THREE.Mesh(G.geometry(),new THREE.MeshLambertMaterial({vertexColors:true}));m.castShadow=true;g.add(m);weer.bewerk(g);if(extra)g.add(extra);g.position.set(x,H(x,z),z);scene.add(g);spul.push(g);return g};
  const lamp=(y,r,c)=>{const l=new THREE.Mesh(new THREE.SphereGeometry(r,10,8),new THREE.MeshBasicMaterial({color:c}));l.position.y=y;return l};
  const ruim=()=>{for(const g of spul){scene.remove(g);g.traverse(q=>{if(q.isMesh){q.geometry.dispose();q.material.dispose()}})}spul.length=0};
  function bom(x,z){const G=new Geo,dk=[.05,.055,.065];G.box(0,0,0,.95,.12,.6,0,dk);for(const k of[-1,0,1])G.box(k*.28,.12,0,.24,.62,.36,0,[.5,.08,.05]);G.box(0,.3,0,.92,.09,.42,0,dk);G.box(0,.74,0,.34,.16,.24,0,[.5,.4,.06]);const l=lamp(1,.09,0xff2a1a);return{x,z,g:los(G,x,z,l),l,k:0}}
  function poort(){const G=new Geo,w=[.8,.8,.78],o=[.6,.3,.02];for(const s of[-1,1]){G.box(s*3.6,0,0,.5,.12,.9,0,[.08,.08,.09]);for(let i=0;i<5;i++)G.box(s*3.6,.12+i*.72,0,.2,.72,.2,0,i%2?w:o)}for(let i=0;i<9;i++)G.box(-3.2+i*.8,3.4,0,.8,.55,.12,0,i%2?w:[.03,.03,.035]);return los(G,0,0)}
  // hoofdveld van KFC Herent: midden, lengterichting en doelen
  const VELD={x:-717,z:-278,u:[.264,.9645],L:51};
  // ---- robots laten opduiken rond een plek die ze kunnen bereiken
  const uit=(v,a,b,min=20)=>{for(let i=0;i<60;i++){const c=v.reach[v.reach.length*(a+(b-a)*R())|0];if(c===undefined)return null;const p=v.pos(c);if(far(...p)>min&&!world.blocked(...p))return p}return null};
  const stuur=(ty,a=.25,b=.9,op=true)=>{const p=uit(veld,a,b);if(!p)return null;const r=E.spawn(ty,p);if(!r)return null;r.taak=op;r.mik=op?mik:null;return r};
  const soort=()=>{const r=R();return r<.34?'drone':'loper'};
  const maakVeld=(x,z)=>{const v=world.field(true);v.flow(x,z);return v};
  const mikpunt=(x,z,r)=>({x,z,y:H(x,z),vx:0,vz:0,air:true,veld,r});
  const gebouw=(x,z)=>{let b=null,d=1e9;for(const o of brand.B){const q=brand.binnen(o,x,z)?0:brand.dicht(o,x,z)[0];if(q<d){d=q;b=o}}return b};
  const steekAan=(o,x,z)=>{o.hit=0;const[,p]=brand.dicht(o,x,z);brand.steek(o,p[0],o.b.g+1.6,p[1]);return o};
  const leeg=()=>{for(const m of verkeer.md)m.volg=null;ruim();while(masten.length)weg(masten.pop());for(const o of brand.B)if(o.hit<-9)o.hit=0;mik=null;veld=null;for(const b of bots){b.mik=null;b.taak=false}data={};zuil.visible=false};
  const straalP=E.verkeer.straal();
  // vertrekpunt van de inwoners: op straat, zo'n 100 m stappen van de kerk, aan de kant van De Wildeman
  let begin3=null;const vertrek=()=>{const k=poi('kerk'),v=maakVeld(k.x,k.z),w=W.poi.wildeman;let b=1e9,r=null;for(const c of v.reach){const p=v.pos(c),f=v.fieldAt(...p);if(f<66||f>72)continue;const o=world.onRoad(...p),e=Math.hypot(o.x-p[0],o.z-p[1]);const d=Math.hypot(p[0]-w[1],p[1]-w[2])+e*3;if(d<b){b=d;r={x:p[0],z:p[1],a:Math.atan2(-(k.x-p[0]),-(k.z-p[1]))}}}return r||k};
  const M=[
    {nacht:1,weer:'zon',uitleg:'Hou de robots weg van het station, tot de versterking er is',plek:()=>poi('station'),
      start(){const p=W.poi.station;mik=mikpunt(doel.x,doel.z,13);data.b=gebouw(p[1],p[2]);if(data.b)data.b.hit=-99;t=90;sp=1},
      stap(dt){t-=dt;if((sp-=dt)<0){sp=t>60?2.6:2;if(bots.length<11&&t>6)stuur(soort(),.25,.8,R()<.7)}if(t<48&&!data.reus){data.reus=true;stuur('reus',.4,.9);E.msg('Een reus! Mik op zijn kop',2)}if(t<=0)return true},
      tekst:()=>`Versterking over ${Math.max(0,Math.ceil(t))} s`,balk:()=>hp,verlies:'Het station is verloren.'},
    {nacht:1,weer:'zon',uitleg:'Blus mee en bescherm de brandweer',plek:()=>poi('kruispunt'),
      start(){data.l=[];const k=brand.B.filter(o=>{if(o.s||o.a<45||o.a>260||o.b.k===3)return false;const[d,p]=brand.dicht(o,doel.x,doel.z);o.q=p;return d>12&&d<62&&Math.hypot(...(r=>[r.x-p[0],r.z-p[1]])(world.onRoad(...p)))<26}).sort((a,b)=>brand.dicht(a,doel.x,doel.z)[0]-brand.dicht(b,doel.x,doel.z)[0]);
        data.k=[];for(const o of k)if(data.k.length<3&&!data.k.some(q=>Math.hypot(q.q[0]-o.q[0],q.q[1]-o.q[1])<16))data.k.push(o);t=0;sp=4},
      stap(dt){t+=dt;if(data.l.length<data.k.length&&t>data.l.length*24){const o=steekAan(data.k[data.l.length],doel.x,doel.z);if(o.s){o.s.slaat=0;o.s.D=115}data.l.push(o);E.msg('Er staat een huis in brand!',2)}
        if((sp-=dt)<0){sp=4.2;if(bots.length<7)stuur(R()<.75?'loper':'drone',.2,.6,false)}
        // kijk naar het vuur binnen 25 m en je spuit mee
        let b=null,bd=26;for(const o of data.l){if(!o.s||o.s.in||o.s.geblust)continue;const d=far(o.s.x,o.s.z),a=Math.atan2(-(o.s.x-P.x),-(o.s.z-P.z))-P.yaw;if(d<bd&&Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<.3+3/Math.max(d,3)){bd=d;b=o}}
        straalP.visible=!!b;data.spuit=b;if(b){const s=Math.sin(P.yaw),c=Math.cos(P.yaw),g=b.s.L.find(h=>h.d<b.s.r&&h.y<P.y+7)||b.s;data.m=data.m||new V(g.x,g.y,g.z);data.m.lerp(new V(g.x,g.y+.5,g.z),Math.min(1,dt*3));E.verkeer.boog(straalP,new V(P.x-c*.4-s*.6,P.y+1.2,P.z+s*.4-c*.6),data.m);brand.blus(b,dt*1.35);if(R()<dt*24)E.fx.puff(data.m.x+(R()-.5),data.m.y,data.m.z+(R()-.5),{vx:(R()-.5)*3,vy:1.5+R()*2,vz:(R()-.5)*3,s:.4,e:2.4,a:.3,r:.8,G:.84,b:.88,l:.9,dr:1.2});if(R()<dt*5)nz(.04,.25,3400,1200,'bandpass')}
        const weg=data.l.filter(o=>!o.s||o.s.in).length,ok=data.l.filter(o=>o.s&&o.s.geblust).length;data.ok=ok;data.weg=weg;hp=100-weg*50;if(weg>1)return'mis';if(weg+ok===data.k.length&&data.l.length===data.k.length)return true;
        const n=data.l.filter(o=>o.s&&!o.s.in&&!o.s.geblust).sort((a,b)=>far(a.s.x,a.s.z)-far(b.s.x,b.s.z))[0];if(n)deel={x:n.s.x,z:n.s.z}},
      tekst:()=>data.spuit?`Je blust: ${Math.min(99,Math.round((data.spuit.s.nat||0)*5))}%`:`${data.ok||0} van ${data.k.length} huizen gered. Kijk van dichtbij naar het vuur om te blussen`,balk:()=>data.spuit?Math.min(100,(data.spuit.s.nat||0)*5):hp,verlies:'Twee huizen zijn ingestort.'},
    {nacht:0,weer:'sneeuw',uitleg:'Breng de inwoners veilig naar de kerk. Blijf dicht bij hen',plek:()=>begin3||(begin3=vertrek()),
      start(){const k=poi('kerk');data.k=k;veld=maakVeld(k.x,k.z);deel=k;data.l=verkeer.md.filter(m=>m.rol==='burger').slice(0,5);const vrij=[];for(const p of veld.reach.map(veld.pos).filter(p=>Math.hypot(p[0]-doel.x,p[1]-doel.z)<14).sort((a,b)=>Math.hypot(a[0]-doel.x,a[1]-doel.z)-Math.hypot(b[0]-doel.x,b[1]-doel.z)))if(vrij.length<5&&!vrij.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<1.4))vrij.push(p);data.l.forEach((m,i)=>{verkeer.op(m);m.zicht=true;m.bang=0;m.pad=m.pad||[];[m.x,m.z]=vrij[i]||[doel.x,doel.z];m.y=H(m.x,m.z);m.er=false;m.cdT=i*.3;m.volg=volg});t=0;sp=3},
      stap(dt){t+=dt;if((sp-=dt)<0){sp=3;if(bots.length<8)stuur(R()<.85?'loper':'drone',.12,.6,false)}const er=data.l.filter(m=>m.er&&!m.dood).length,dood=data.l.filter(m=>m.dood).length;data.er=er;data.dood=dood;hp=100-dood*33;if(dood>2)return'mis';if(er+dood===5&&er>2)return true},
      tekst:()=>`${data.er||0} van 5 binnen${data.dood?`, ${data.dood} gewond`:''}${data.wacht?'. Ze wachten op je!':''}`,balk:()=>(data.er||0)*20,verlies:'Te veel inwoners zijn geraakt.'},
    {nacht:0,weer:'onweer',uitleg:'Vernietig de drie zendmasten. Neem een auto of fiets',plek:()=>poi('fantasia'),
      start(){for(const[x,z]of[[22,306],[-250,-60],[300,-170]]){const o=plek(x,z);let q=[o.x,o.z];for(let r=1.5;r<5;r+=.5)for(const s of[1,-1]){const X=o.x+Math.cos(o.a)*r*s,Z=o.z-Math.sin(o.a)*r*s;if(r<5&&[0,1,2,3,4,5,6,7].every(i=>!world.blocked(X+Math.cos(i*.785)*2.3,Z+Math.sin(i*.785)*2.3))){q=[X,Z]}}mast(...q)}t=300;sp=4},
      stap(dt){t-=dt;const m=masten.slice().sort((a,b)=>far(a.x,a.z)-far(b.x,b.z))[0];if(!m)return true;deel=m;for(const o of masten){o.l.visible=(t*1.4)%1<.5;o.licht[4][0]=o.l.visible?4:.6;if(!o.wacht&&far(o.x,o.z)<75){o.wacht=true;veld=maakVeld(o.x,o.z);for(const ty of['loper','loper','loper','loper','drone','reus'])stuur(ty,0,.12,false)}}
        if((sp-=dt)<0){sp=7;if(bots.length<4){const q=world.spot();if(q)E.spawn(soort(),q)}}if(t<=0)return'mis'},
      tekst:()=>`Nog ${masten.length} ${masten.length===1?'mast':'masten'}, ${Math.floor(Math.max(0,t)/60)}:${String(Math.floor(Math.max(0,t)%60)).padStart(2,'0')}`,balk:()=>masten.length&&far(deel.x,deel.z)<60?Math.max(0,deel.hp/2.6):(3-masten.length)*33.4,verlies:'De tijd is op.'},
    {nacht:1,weer:'zon',uitleg:'Stop de kolos voor hij De Wildeman vernielt',plek:()=>poi('wildeman'),
      start(){const p=W.poi.wildeman;mik=mikpunt(doel.x,doel.z,16);data.b=gebouw(p[1],p[2]);if(data.b)data.b.hit=-99;let q=null;for(let i=0;i<40&&!q;i++)q=uit(veld,.86,1,45);data.r=E.spawn('kolos',q||world.spot());if(data.r){data.r.taak=true;data.r.mik=mik}for(const k of['ammo','ammo','friet']){const q=uit(veld,0,.03,1);if(q)E.drop(...q,k)}t=0;sp=6},
      stap(dt){t+=dt;if((sp-=dt)<0){sp=5.5;if(bots.length<6)stuur(soort(),.2,.7,R()<.3)}const b=data.r;if(!b||b.dead)return true;deel=b;if(t>40*(data.am=data.am||1)){data.am++;const q=uit(veld,0,.03,1);if(q)E.drop(...q,'ammo')}},
      tekst:()=>`De Wildeman: ${Math.max(0,Math.ceil(hp))}%`,balk:()=>hp,verlies:'De Wildeman is vernield.'},
    {nacht:0,weer:'zon',uitleg:'Ga vlak bij elke bom staan om hem onschadelijk te maken',plek:()=>poi('gemeente'),
      start(){const p=W.poi.gemeente,b=gebouw(p[1],p[2]);data.b=b;b.hit=-99;const k=veld.reach.map(veld.pos).filter(q=>{const d=brand.dicht(b,...q)[0];return d>1.3&&d<4.5&&!brand.binnen(b,...q)&&!world.blocked(...q)});data.bom=[];let q=k.sort((a,c)=>Math.hypot(a[0]-doel.x,a[1]-doel.z)-Math.hypot(c[0]-doel.x,c[1]-doel.z))[0]||[doel.x,doel.z];
        for(let i=0;i<4&&q;i++){data.bom.push(bom(...q));let m=9;q=null;for(const c of k){const d=Math.min(...data.bom.map(o=>Math.hypot(o.x-c[0],o.z-c[1])));if(d>m){m=d;q=c}}}data.n=data.bom.length;t=120;sp=2},
      stap(dt){t-=dt;const l=data.bom.filter(o=>o.k<1).sort((a,c)=>far(a.x,a.z)-far(c.x,c.z)),o=l[0];if(!o)return true;deel=o;data.bij=null;for(const q of l)q.l.visible=(t*(t<30?5:2))%1<.5;
        if(far(o.x,o.z)<2.8&&!E.rijdt()){data.bij=o;o.k+=dt/3.2;if((data.piep=(data.piep||0)-dt)<0){data.piep=.32;bp(.05,.07,900+o.k*700,900+o.k*700,'square')}if(o.k>=1){o.l.visible=true;o.l.material.color.set(0x35c759);E.punten(200);bp(.12,.3,660,1100,'sine');E.msg(l.length>1?`Bom onschadelijk! Nog ${l.length-1}`:'Alle bommen onschadelijk!',2)}}
        if((sp-=dt)<0){sp=3.4;if(bots.length<8)stuur(soort(),.06,.5,false)}if(t<=0){for(const q of l)E.fx.blast(q.x,H(q.x,q.z)+.6,q.z,1.3);return'mis'}},
      tekst:()=>data.bij?`Onschadelijk maken: ${Math.min(99,Math.round(data.bij.k*100))}%`:`Nog ${data.bom.filter(o=>o.k<1).length} bommen, ${Math.ceil(Math.max(0,t))} s`,balk:()=>data.bij?data.bij.k*100:t/1.2,verlies:'De bommen zijn ontploft.'},
    {nacht:0,weer:'zon',uitleg:'Neem de fiets met F en rij door alle poorten',plek:()=>poi('gemeente'),
      start(){const r=[doel,...fietsroute(doel,poi('swings'))],e=r[r.length-1];if(r.length>3&&(r[2].x-doel.x)*(r[1].x-doel.x)+(r[2].z-doel.z)*(r[1].z-doel.z)<0)r.splice(1,1);
        data.p=[];let L=0,over=38;for(let i=1;i<r.length;i++){const p=r[i-1],q=r[i],l=Math.hypot(q.x-p.x,q.z-p.z),ux=(q.x-p.x)/(l||1),uz=(q.z-p.z)/(l||1);let s=over;for(;s<l;s+=46)data.p.push({x:p.x+ux*s,z:p.z+uz*s,a:Math.atan2(-ux,-uz)});over=s-l;L+=l}data.p.push({x:e.x,z:e.z,a:data.p.length?data.p[data.p.length-1].a:0});data.L=L;data.i=0;data.poort=poort();t=14+L/8.2;data.t0=t;sp=9;const d=data.p[0];E.fiets(P.x-Math.sin(d.a)*1.6,P.z-Math.cos(d.a)*1.6,d.a)},
      stap(dt){t-=dt;const p=data.p[data.i],g=data.poort;g.position.set(p.x,H(p.x,p.z),p.z);g.rotation.y=p.a;deel=p;if(far(p.x,p.z)<6){data.i++;E.punten(50);bp(.09,.16,620+data.i*24,880+data.i*24,'sine');if(data.i>=data.p.length)return true}
        if((sp-=dt)<0){sp=6;const q=data.p[data.i+2];if(q&&bots.length<4)E.spawn(R()<.5?'drone':'loper',[q.x+(R()-.5)*5,q.z+(R()-.5)*5])}if(t<=0)return'mis'},
      tekst:()=>`Poort ${data.i+1} van ${data.p.length}, nog ${Math.ceil(Math.max(0,t))} s`,balk:()=>data.i/data.p.length*100,verlies:'Je was te laat aan Bart Swings.'},
    {nacht:0,weer:'zon',uitleg:'Bescherm de spelers tot het eindsignaal',plek:()=>({x:VELD.x-14,z:VELD.z+4,a:-1.4}),
      start(){mik=mikpunt(VELD.x,VELD.z,17);data.l=verkeer.md.filter(m=>m.rol==='burger').slice(0,6);data.l.forEach((m,i)=>{verkeer.op(m);m.zicht=true;m.bang=0;m.pad=m.pad||[];m.ploeg=i%2;m.rij=(i>>1)-1;m.x=VELD.x+(m.ploeg?1:-1)*VELD.u[0]*14+m.rij*VELD.u[1]*11;m.z=VELD.z+(m.ploeg?1:-1)*VELD.u[1]*14-m.rij*VELD.u[0]*11;m.y=H(m.x,m.z);m.cdT=i*.3;m.volg=speelt});
        const G=new Geo;G.box(0,0,0,.01,.01,.01,0,[1,1,1]);const s=new THREE.Mesh(new THREE.IcosahedronGeometry(.24,1),new THREE.MeshLambertMaterial({color:0xffffff}));s.castShadow=true;s.position.y=.24;weer.bewerk(s);data.bal={x:VELD.x,z:VELD.z,vx:0,vz:0,g:los(G,VELD.x,VELD.z,s),s};data.goal=[0,0];t=100;sp=5;fluit(1)},
      stap(dt){t-=dt;const b=data.bal,[ux,uz]=VELD.u;for(const m of data.l)if(!m.dood&&t>0&&Math.hypot(m.x-b.x,m.z-b.z)<.9&&!(m.trap>0)){m.trap=.7;const s=m.ploeg?-1:1,dx=VELD.x+ux*VELD.L*s-b.x+(R()-.5)*22,dz=VELD.z+uz*VELD.L*s-b.z+(R()-.5)*12,l=Math.hypot(dx,dz)||1,v=7+R()*9;b.vx=dx/l*v;b.vz=dz/l*v;nz(Math.min(.12,2/(far(b.x,b.z)+8)),.08,420,90)}
        if(far(b.x,b.z)<.8){b.vx=-Math.sin(P.yaw)*13;b.vz=-Math.cos(P.yaw)*13;nz(.1,.08,420,90)}const f=Math.exp(-dt*.75);b.vx*=f;b.vz*=f;b.x+=b.vx*dt;b.z+=b.vz*dt;let lang=(b.x-VELD.x)*ux+(b.z-VELD.z)*uz,dwars=(b.x-VELD.x)*uz-(b.z-VELD.z)*ux;
        if(Math.abs(lang)>VELD.L){if(Math.abs(dwars)<4.2){data.goal[lang>0?0:1]++;E.msg(`Goal! ${data.goal[0]}-${data.goal[1]}`,1.6);fluit(1)}b.x=VELD.x;b.z=VELD.z;b.vx=b.vz=0}else if(Math.abs(dwars)>31){const k=Math.sign(dwars),w=b.vx*uz-b.vz*ux;b.vx-=w*uz*1.7;b.vz+=w*ux*1.7;dwars=k*30.8;b.x=VELD.x+lang*ux+dwars*uz;b.z=VELD.z+lang*uz-dwars*ux}
        b.g.position.set(b.x,H(b.x,b.z),b.z);b.s.rotation.x+=b.vz*dt*4;b.s.rotation.z-=b.vx*dt*4;
        if((sp-=dt)<0){sp=t>60?2.7:t>30?2.2:1.8;if(bots.length<12&&t>4)stuur(soort(),.15,.7,R()<.88)}const re=data.reus||0;if(re<2&&t<(re?30:64)){data.reus=re+1;stuur('reus',.4,.9);E.msg(re?'Nog een reus!':'Een reus op het veld!',2)}
        const dood=data.l.filter(m=>m.dood).length;data.dood=dood;hp=100-dood*33;deel=b;if(dood>2)return'mis';if(t<=0){fluit(3);return true}},
      tekst:()=>`${data.goal[0]}-${data.goal[1]}, nog ${Math.ceil(Math.max(0,t))} s${data.dood?`, ${data.dood} speler${data.dood>1?'s':''} geraakt`:''}`,balk:()=>hp,verlies:'Te veel spelers zijn geraakt.'}];
  // kortste weg over alle straten, fiets- en voetpaden die in het spel open zijn, tot zo dicht mogelijk bij het doel
  function fietsroute(v,d){const K=new Map,node=(x,z)=>{const k=Math.round(x)+','+Math.round(z);let n=K.get(k);if(!n)K.set(k,n={x,z,b:[],l:1e9,van:null});return n};
    for(const r of W.roads)for(let i=0;i+3<r.p.length;i+=2){const a=node(r.p[i],r.p[i+1]),b=node(r.p[i+2],r.p[i+3]),l=Math.hypot(a.x-b.x,a.z-b.z);if(a===b||!world.binnen(a.x,a.z,12)||!world.binnen(b.x,b.z,12))continue;let n=0;const k=Math.max(1,Math.ceil(l/1.5));for(let j=0;j<=k;j++)if(world.blocked(a.x+(b.x-a.x)*j/k,a.z+(b.z-a.z)*j/k))n++;if(n>2||n>k*.5)continue;a.b.push([b,l]);b.b.push([a,l])}
    let s=null,m=1e9;for(const n of K.values())if(n.b.length){const q=Math.hypot(n.x-v.x,n.z-v.z);if(q<m){m=q;s=n}}if(!s)return[d];s.l=0;const op=new Set([s]);let e=s,ed=1e9;while(op.size){let u=null;for(const n of op)if(!u||n.l<u.l)u=n;op.delete(u);u.af=true;const q=Math.hypot(u.x-d.x,u.z-d.z);if(q<ed){ed=q;e=u}for(const[n,l]of u.b)if(!n.af&&u.l+l<n.l){n.l=u.l+l;n.van=u;op.add(n)}}
    const p=[];for(let n=e;n;n=n.van)p.unshift({x:n.x,z:n.z});return p}
  const fluit=n=>{for(let i=0;i<n;i++)setTimeout(()=>bp(.09,i===n-1?.5:.22,2350,2300,'square'),i*340)};
  // een voetballer: de dichtste van elke ploeg jaagt op de bal, de rest houdt zijn plaats; bij gevaar schieten de robots op hem
  function speelt(m,dt){const b=data.bal;if(!b)return;m.trap=(m.trap||0)-dt;const [ux,uz]=VELD.u,s=m.ploeg?1:-1,d=Math.hypot(b.x-m.x,b.z-m.z),jaag=!data.l.some(o=>o!==m&&!o.dood&&o.ploeg===m.ploeg&&Math.hypot(b.x-o.x,b.z-o.z)<d);let gx=b.x,gz=b.z;if(!jaag){gx=VELD.x+(b.x-VELD.x)*.45+s*ux*12+m.rij*uz*12;gz=VELD.z+(b.z-VELD.z)*.45+s*uz*12-m.rij*ux*12}
    const dx=gx-m.x,dz=gz-m.z,l=Math.hypot(dx,dz)||1,v=l<(jaag?.3:1.5)||fase!=='bezig'?0:jaag?5.2:3.4;m.v+=(v-m.v)*Math.min(1,dt*4);m.bang=m.v>1?1:0;if(m.v>.15){m.x+=dx/l*m.v*dt;m.z+=dz/l*m.v*dt;const a=Math.atan2(dx,dz)-m.yaw;m.yaw+=Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,dt*7)}m.y=H(m.x,m.z);world.push(m,.35);
    if((m.cdT-=dt)<0){m.cdT=1;for(const q of bots)if(Math.hypot(q.x-m.x,q.z-m.z)<24&&R()<(q.T.fly?.1:.2)*(.4+.6*E.graad)){verkeer.mikpunt(m,q);break}}}
  // een inwoner die je volgt: wacht als je te ver weg bent, loopt vlotter bij gevaar
  function volg(m,dt){const k=data.k;if(!k)return;const dk=Math.hypot(m.x-k.x,m.z-k.z);if(dk<11)m.er=true;const bij=far(m.x,m.z)<24;let v=0,ux=0,uz=0;if(!m.er&&bij&&fase==='bezig'){let q=veld.step(m.x,m.z);if(!q){let b=1e9;for(const c of veld.reach){const p=veld.pos(c),d=Math.hypot(p[0]-m.x,p[1]-m.z);if(d<b){b=d;q=[p[0]-m.x,p[1]-m.z]}}if(b>1.5){m.x+=q[0];m.z+=q[1]}}if(q){const l=Math.hypot(...q)||1;ux=q[0]/l;uz=q[1]/l;v=2.9+m.lengte*.4}}for(const o of data.l)if(o!==m&&!o.dood&&!o.er){const dx=m.x-o.x,dz=m.z-o.z,l=Math.hypot(dx,dz);if(l<1.1&&l>.01){ux+=dx/l*.7;uz+=dz/l*.7}}
    m.v+=(v-m.v)*Math.min(1,dt*5);m.bang=v?1:0;if(m.v>.15){m.x+=ux*m.v*dt;m.z+=uz*m.v*dt;const a=Math.atan2(ux,uz)-m.yaw;m.yaw+=Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,dt*7)}m.y=H(m.x,m.z);world.push(m,.35);
    if((m.cdT-=dt)<0){m.cdT=.9;if(!m.er)for(const b of bots)if(!b.T.fly&&Math.hypot(b.x-m.x,b.z-m.z)<20&&R()<.2){verkeer.mikpunt(m,b);break}}}
  function begin(i,reis){leeg();straalP.visible=false;nr=i;const m=M[i];doel=m.plek();deel=doel;hp=100;nacht.zet(m.nacht);weer.zet(m.weer);if(!reis){nacht.meteen();weer.meteen()}E.golf=Math.min(6,i+2);fase=reis?'reis':'klaar';stopT=reis?0:4;sp=5;data.reis=0;E.msg(`Opdracht ${i+1}: ${NAAM[i]}`,3.5);toonHud()}
  function start(){fase='bezig';veld=maakVeld(doel.x,doel.z);t=0;M[nr].start();E.msg(M[nr].uitleg,4);bp(.12,.4,300,620,'sawtooth');toonHud()}
  function eind(goed){straalP.visible=false;if(goed){E.punten(1000);E.klaar(nr);const laatste=nr===M.length-1;for(const b of[...bots])setTimeout(()=>E.derde(()=>{if(!b.dead&&bots.includes(b))harm(b,9999,false,0,1,3)}),200+R()*1300);fase=laatste?'feest':'gelukt';stopT=laatste?9:5;E.msg(laatste?'Herent is bevrijd!':'Opdracht geslaagd! +1000',4);E.vul();weer.feest(laatste?18:5);bp(.15,.3,520,780,'sine');zuil.visible=false}
    else{const o=data.b;if(o){o.hit=0;const s=steekAan(o,doel.x,doel.z);if(s.s){s.s.t=20;s.s.D=16}}fase='mis';stopT=3.2;E.msg(M[nr].verlies,3)}toonHud()}
  function update(dt){if(nr<0)return;
    if(fase==='gelukt'){if((stopT-=dt)<0)begin(nr+1,true)}
    else if(fase==='feest'){if((stopT-=dt)<0){E.einde('Herent is bevrijd!','Je hebt alle acht de opdrachten voltooid. Heel het dorp is je dankbaar.','Opnieuw spelen',0);return}}
    else if(fase==='mis'){if((stopT-=dt)<0){E.einde('Opdracht mislukt',`${M[nr].verlies} Probeer opdracht ${nr+1} opnieuw.`,'Opnieuw proberen',nr);return}}
    else if(fase==='klaar'){if((stopT-=dt)<0)start()}
    else if(fase==='reis'){if((sp-=dt)<0){sp=8;if(bots.length<3){const q=world.spot();if(q)E.spawn(R()<.7?'loper':'drone',q)}}if(far(doel.x,doel.z)<26)start()}
    else if(fase==='bezig'){
      // wie ver van je is valt het doel aan; kom je dichtbij of schiet je op hem, dan ben jij het doel
      if(mik&&(mikT-=dt)<0){mikT=.4;for(const b of bots)if(b.taak&&!(b.T.big>3))b.mik=far(b.x,b.z)<13||b.hurtT>0?null:mik}
      const r=M[nr].stap(dt);if(r===true)eind(true);else if(r==='mis'||mik&&hp<=0)eind(false)}
    const d=far(deel.x,deel.z),z=fase==='reis'||fase==='bezig'&&nr!==4&&nr!==7;zuil.visible=z&&d>9;if(z){zuil.position.set(deel.x,H(deel.x,deel.z)-1,deel.z);zuil.material.uniforms.k.value=Math.min(.5,(d-9)*.03)*(1-.45*nacht.n)}
    data.wacht=nr===2&&fase==='bezig'&&data.l&&data.l.some(m=>!m.er&&!m.dood&&far(m.x,m.z)>24);
    if((hudT-=dt)<0){hudT=.2;toonHud()}}
  function toonHud(){const o=$('doel');o.hidden=nr<0||fase==='feest';if(o.hidden)return;const d=Math.round(far(deel.x,deel.z)),[a,b,c]=o.children;a.textContent=`${nr+1}. ${NAAM[nr]}`;b.textContent=fase==='reis'?`Ga naar de gele zuil, ${d} m`:fase==='klaar'?M[nr].uitleg:fase==='bezig'?M[nr].tekst()+(d>30&&nr!==1&&nr!==7?` (${d} m)`:''):fase==='gelukt'?'Geslaagd!':'Mislukt';c.hidden=fase!=='bezig';if(!c.hidden)c.firstElementChild.style.width=Math.max(0,Math.min(100,M[nr].balk()))+'%'}
  return{NAAM,begin,update,masten,M,get aan(){return nr>=0},get nr(){return nr},get fase(){return fase},get hp(){return hp},get data(){return data},get deel(){return deel},get t(){return t},set t(v){t=v},
    stop(){leeg();straalP.visible=false;nr=-1;fase='';toonHud()},
    schade(d,big){if(fase==='bezig'&&mik)hp-=d*(big?.5:.22)*E.graad},
    punten(dot){if(nr<0)return;if(fase==='reis'||fase==='bezig')dot(deel.x,deel.z,'#ffb300',6);for(const m of masten)dot(m.x,m.z,'#ff7a00',5);if(data.bom)for(const o of data.bom)dot(o.x,o.z,o.k<1?'#ff3b30':'#35c759',4.5);if((nr===2||nr===7)&&data.l)for(const m of data.l)dot(m.x,m.z,m.dood?'#777':'#35c759',3.4)},
    schot(x,y,z,d,max){let r=null,b=max;for(const o of masten){const X=o.x-x,Z=o.z-z,q=d.x*d.x+d.z*d.z,s=(X*d.x+Z*d.z)/(q||1);if(s<0||s>b)continue;const e=Math.hypot(X-d.x*s,Z-d.z*s),Y=y+d.y*s-o.y;if(e<.8&&Y>0&&Y<9.5){b=s;r=o}}return r?[r,Math.max(.1,b-.5)]:null},raakMast,
    knal(x,y,z,k){for(const o of[...masten]){const d=Math.hypot(o.x-x,o.z-z);if(d<6*k)raakMast(o,150*k*(1-d/(7*k)))}}}}
