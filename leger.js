// Het leger: soldaten, twee tanks en twee gevechtshelikopters die mee tegen de vijanden vechten. Aan of uit in het menu.
// De soldaten zijn gewone mensen in verkeer.md (rol soldaat); de vijanden mikken ook op het leger via b.mik (zie robots.js).
function initLeger(E){
  const{P,scene,world,fx,burst,nz,bots,harm,tracer,verkeer,mensen,SPARK}=E,{H}=world,{md}=verkeer,R=Math.random,TAU=Math.PI*2,V=THREE.Vector3;
  const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),kl=(v,a,b)=>Math.max(a,Math.min(b,v)),far=(x,z)=>Math.hypot(x-P.x,z-P.z),A=new V,B=new V,LAAD=4.5,THP=520,HHP=420;
  const zie=(x,y,z,X,Y,Z)=>{const l=Math.hypot(X-x,Y-y,Z-z)||1;return world.ray(x,y,z,(X-x)/l,(Y-y)/l,(Z-z)/l,l)>l-.8},hoog=b=>b.y+(b.T.fly?0:b.T.h*.6);
  const uitZicht=(x,z)=>{const d=far(x,z);return d>28&&((x-P.x)*-Math.sin(P.yaw)+(z-P.z)*-Math.cos(P.yaw)<d*.3||!zie(P.x,P.y+1.7,P.z,x,H(x,z)+2,z))};
  let wens=false,actief=false,t=0,gemeld=false,kiesT=0,frontT=0,front=null,volgT=0;const naarVijand=world.field(),veld=world.field(true);
  const mik=(u,pijn)=>u.mik={leger:true,x:0,y:0,z:0,vx:0,vz:0,air:true,veld,r:99,pijn};

  // ---- soldaten
  const SOL=[];for(let i=0;i<6;i++){const m={i:md.length,rol:'soldaat',lengte:.98+R()*.06,x:0,z:0,y:0,yaw:0,v:0,zicht:false,hp:100,kT:R(),cd:1,sal:0,zij:0,zT:3,vast:0,weg:0};mensen.geef(m);md.push(m);SOL.push(m);mik(m,(d,x,z)=>verkeer.tref(m,d*2,x,z,2))}
  // achter de speler op een plek waar je te voet kan komen
  function opstel(m){for(let k=0;k<30;k++){const a=P.yaw+(R()-.5)*(k<15?1.7:6),r=9+R()*12,x=P.x+Math.sin(a)*r,z=P.z+Math.cos(a)*r;if(world.blocked(x,z)||world.fieldAt(x,z)<1||world.fieldAt(x,z)>70||SOL.some(o=>o!==m&&o.zicht&&Math.hypot(o.x-x,o.z-z)<1.2))continue;verkeer.op(m);Object.assign(m,{x,z,y:H(x,z),hp:160,zicht:true,doel:null,v:0,weg:0,vast:0,richt:false,yaw:a+Math.PI});return true}return false}
  // het dichtste doelwit in zicht, vanaf een punt
  function zoek(x,y,z,max,vlieg=6){const L=[];for(const b of bots){const d=Math.hypot(b.x-x,b.z-z)+(b.T.fly?vlieg:0);if(d<max)L.push([d,b])}L.sort((a,b)=>a[0]-b[0]);for(let i=0;i<L.length&&i<4;i++){const b=L[i][1];if(zie(x,y,z,b.x,hoog(b),b.z))return b}return null}
  const leeft=b=>b&&!b.dead&&bots.includes(b);
  // lichtspoor met kans op een treffer
  function kogel(x,y,z,b,kans,dmg,kleur,sp){const raak=R()<kans;B.set(b.x+(R()-.5)*(raak?.4:2.2),hoog(b)+(R()-.5)*(raak?.5:1.8),b.z+(R()-.5)*(raak?.4:2.2));A.set(x,y,z);const ver=far(x,z);if(ver<150)tracer(A,B,kleur);if(ver<60)fx.puff(x,y,z,{vy:0,s:sp,e:.1,a:1,r:1,G:.75,b:.35,g:1,l:.05});nz(Math.min(.13,2.4/(ver+9)),.08,3600,500);if(raak){E.derde(()=>harm(b,dmg,false,0,0,.1));burst(B.x,B.y,B.z,2,3,.045,SPARK,.3)}}
  function soldaat(m,i,dt){
    if(m.dood){m.weg+=dt;if(m.weg>24&&uitZicht(m.x,m.z)||m.weg>45)opstel(m);return}
    const d=far(m.x,m.z);if(!m.zicht||d>100){if((m.weg-=dt)<0&&!opstel(m))m.weg=1;return}m.weg=0;
    if((m.kT-=dt)<0){m.kT=.35+R()*.2;m.doel=zoek(m.x,m.y+1.5,m.z,48)}
    if(m.doel&&!leeft(m.doel))m.doel=null;const b=m.doel,e=b?Math.hypot(b.x-m.x,b.z-m.z):0;let ux=0,uz=0,sp=5.2;
    if(b&&e<36){m.zT-=dt;if(m.zT<0){m.zT=2.5+R()*3.5;m.zij=(R()<.5?-1:1)*(.7+R()*.6)}
      if(m.zij&&m.sal<=0){const s=Math.sign(m.zij);m.zij-=s*dt;if(Math.sign(m.zij)!==s)m.zij=0;ux=-(b.z-m.z)/e*s;uz=(b.x-m.x)/e*s}else if(e<7+b.T.r*2){ux=-(b.x-m.x)/e;uz=-(b.z-m.z)/e}}
    else{const vooruit=front&&d<42&&i%3!==2,q=vooruit?naarVijand.step(m.x,m.z):d>5+i*1.3?world.step(m.x,m.z):null;if(q){const l=Math.hypot(...q)||1;ux=q[0]/l;uz=q[1]/l;if(!vooruit&&d<11)sp=2}}
    const wil=Math.hypot(ux,uz)>.1;for(const o of SOL)if(o!==m&&o.zicht&&!o.dood){const l=Math.hypot(o.x-m.x,o.z-m.z);if(l<1.5&&l>.01){ux+=(m.x-o.x)/l*.7;uz+=(m.z-o.z)/l*.7}}if(d<1.5&&d>.01){ux+=(m.x-P.x)/d*1.5;uz+=(m.z-P.z)/d*1.5}
    const l=Math.hypot(ux,uz),loopt=l>.35;m.v+=((loopt?sp:0)-m.v)*Math.min(1,dt*7);if(loopt){const ox=m.x,oz=m.z;m.x+=ux/l*m.v*dt;m.z+=uz/l*m.v*dt;world.push(m,.35);if(world.blocked(m.x,m.z)){m.x=ox;m.z=oz}m.vast=wil&&Math.hypot(m.x-ox,m.z-oz)<m.v*dt*.2?m.vast+dt:0;if(m.vast>4&&d>20&&uitZicht(m.x,m.z)){m.vast=0;opstel(m);return}}
    m.y=H(m.x,m.z,m.y+.5);m.richt=!!b&&!loopt&&e<48;const gz=b&&!loopt?Math.atan2(b.x-m.x,b.z-m.z):loopt?Math.atan2(ux,uz):m.yaw;m.yaw+=wrap(gz-m.yaw)*Math.min(1,dt*9);
    if((m.cd-=dt)<0&&m.richt&&m.v<1.2){if(m.sal<=0)m.sal=3+(R()*3|0);m.sal--;m.cd=m.sal>0?.11:1+R()*1.1;const s=Math.sin(m.yaw),c=Math.cos(m.yaw);kogel(m.x+s*.95-c*.07,m.y+1.42*m.lengte,m.z+c*.95+s*.07,b,.46-e*.005,5,0xffe2a0,.28)}
  }

  // ---- granaten en raketten onderweg
  const KOG=[];function vuur(m,X,Y,Z,v,r,dmg,schaal){const g=E.raket.clone();g.scale.setScalar(schaal);g.position.copy(m);scene.add(g);const l=Math.hypot(X-m.x,Y-m.y,Z-m.z)||1;g.lookAt(m.x-(X-m.x),m.y-(Y-m.y),m.z-(Z-m.z));KOG.push({g,x:m.x,y:m.y,z:m.z,vx:(X-m.x)/l*v,vy:(Y-m.y)/l*v,vz:(Z-m.z)/l*v,t:l/v,r,dmg,X,Y,Z,rook:v<60})}
  function kogels(dt){for(let i=KOG.length;i--;){const o=KOG[i];o.t-=dt;if(o.t<=0){scene.remove(o.g);KOG.splice(i,1);E.knal(o.X,o.Y,o.Z,o.r,o.dmg);continue}o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;o.g.position.set(o.x,o.y,o.z);if(o.rook&&far(o.x,o.z)<130)fx.puff(o.x,o.y,o.z,{vy:.3,s:.2,e:.9,a:.4,r:.6,G:.59,b:.57,l:1.1,dr:2})}}
  // nooit op een plek waar jij, een vriend of een soldaat vlakbij staat
  const veilig=(x,z,r)=>far(x,z)>r+3&&!SOL.some(m=>m.zicht&&!m.dood&&Math.hypot(m.x-x,m.z-z)<r)&&!E.vrienden().some(m=>Math.hypot(m.x-x,m.z-z)<r+2);

  // ---- tanks: rijden over de straten, stoppen om te vuren
  const TK=[0,1].map(i=>{const g=E.tank.kopie();const band=[];for(const o of g.children)if(o.isMesh&&o.geometry.index){o.material=o.material.clone();o.material.map=o.material.map.clone();o.material.map.needsUpdate=true;band.push(o.material.map)}const toren=g.children.find(q=>q.isGroup),loop=toren.children.find(q=>q.isGroup);scene.add(g);const o={tank:true,i,g,band,toren,loop,x:0,y:0,z:0,yaw:0,v:0,th:0,lp:0,pt:0,rl:0,slag:0,hp:THP,laad:2,mg:0,mgT:1,pad:[],plan:0,kT:0,doel:null,er:false,weg:5+i*4,wacht:0,geest:0};mik(o,d=>tPijn(o,d*1.5));return o});
  const knoop=(x,z,f)=>{let b=1e9,r=null;for(const n of verkeer.NN){if(f&&!f(n))continue;const d=Math.hypot(n.x-x,n.z-z);if(d<b){b=d;r=n}}return r};
  function tPlaats(o){const L=verkeer.NN.filter(n=>{const d=far(n.x,n.z);return d>48&&d<100&&!TK.some(q=>q!==o&&q.er&&Math.hypot(q.x-n.x,q.z-n.z)<15)});for(let k=0;k<14&&L.length;k++){const n=L[R()*L.length|0];if(!uitZicht(n.x,n.z))continue;const q=n.b[0][0];Object.assign(o,{x:n.x,z:n.z,y:H(n.x,n.z),yaw:Math.atan2(-(q.z-n.z),q.x-n.x),v:0,th:0,lp:0,hp:THP,er:true,weg:0,pad:[],plan:0,van:n,doel:null,laad:2});o.g.visible=true;return}o.weg=2}
  function tPijn(o,d){if(!o.er)return;o.hp-=d;if(o.hp>0||E.gast)return;o.er=false;o.g.visible=false;o.weg=30;E.knal(o.x,o.y+1,o.z,6,90);burst(o.x,o.y+1.8,o.z,46,12,.24,['#4d5a36','#2f3a26','#6b5437','#2a2b2a','#ffb040'],1.8);E.msg('Een legertank is vernield! Er komt versterking',2)}
  function tZet(o){const c=Math.cos(o.yaw),s=-Math.sin(o.yaw),h=(a,b)=>H(o.x+c*a-s*b,o.z+s*a+c*b,o.y+.5)+world.vloer(o.x+c*a-s*b,o.z+s*a+c*b);if((o.hT=(o.hT||0)-1)<0){o.hT=2;const F=h(2.8,0),A_=h(-2.8,0),C=h(0,1.4),D=h(0,-1.4);o.dy=Math.max((F+A_)/2,(C+D)/2);o.dp=Math.atan2(F-A_,5.6);o.dr=Math.atan2(D-C,2.8)}o.y+=(o.dy-o.y)*.2;o.pt+=(o.dp-o.pt)*.15;o.rl+=(o.dr-o.rl)*.15;o.g.position.set(o.x,o.y,o.z);o.g.rotation.set(o.rl+Math.sin(o.th)*o.slag*.05,o.yaw,o.pt+Math.cos(o.th)*o.slag*.05);o.toren.rotation.y=o.th;o.loop.rotation.z=o.lp;o.loop.position.x=1.35-o.slag*.42}
  const lok=(o,x,z)=>{const dx=x-o.x,dz=z-o.z,c=Math.cos(o.yaw),s=-Math.sin(o.yaw);return[dx*c+dz*s,-dx*s+dz*c]};
  const mond=o=>{o.g.updateMatrixWorld(true);return new V(5.15,0,0).applyMatrix4(o.loop.matrixWorld)};
  function duw(o){const c=E.auto,r=c?1.15:.42,X=c?c.p:P,[l,w]=lok(o,X.x,X.z),a=3.75+r-Math.abs(l),e=1.8+r-Math.abs(w);if(!E.boven&&a>0&&e>0&&P.y<o.y+2.4){const C=Math.cos(o.yaw),S=-Math.sin(o.yaw),q=a<e?[C*Math.sign(l||1)*a,S*Math.sign(l||1)*a]:[-S*Math.sign(w||1)*e,C*Math.sign(w||1)*e];X.x+=q[0];X.z+=q[1];if(!c)world.push(P,.42)}}
  function sporen(o,dt,d,draai){o.band[0].offset.y-=(o.v+draai*1.4)*dt/.72;o.band[1].offset.y-=(o.v-draai*1.4)*dt/.72;if(o.v>1.5&&d<90&&R()<dt*12){const k=R()<.5?1:-1,c=Math.cos(o.yaw),s=-Math.sin(o.yaw);fx.puff(o.x-c*3.4-s*k*1.4,o.y+.15,o.z-s*3.4+c*k*1.4,{vx:(R()-.5)*1.4,vy:.6,vz:(R()-.5)*1.4,s:.5,e:2.4,a:.22,r:.4,G:.39,b:.37,l:1.2,dr:1.6})}if((o.mT=(o.mT||0)-dt)<0){o.mT=.12;nz(Math.min(.06,(o.v>1?1.3:.6)/(d+8)),.14,190,45)}}
  function tank(o,dt){if(!o.er){if((o.weg-=dt)<0)tPlaats(o);return}
    const d=far(o.x,o.z);if(d>190){o.er=false;o.g.visible=false;o.weg=.5;return}o.laad-=dt;o.slag*=Math.exp(-dt*7);
    if((o.kT-=dt)<0){o.kT=.5+R()*.2;o.doel=zoek(o.x,o.y+2.3,o.z,72,14)}if(o.doel&&!leeft(o.doel))o.doel=null;
    const b=o.doel,e=b?Math.hypot(b.x-o.x,b.z-o.z):99,stop=b&&e<58||!b&&!front&&d<20;
    // route naar de vijand of naar de speler
    if((o.plan-=dt)<0&&!stop){o.plan=3+R();const X=front||P,n=knoop(X.x,X.z),v=knoop(o.x,o.z);if(n&&v&&n!==v){const r=verkeer.route(v,n);if(r){if(r.length>1&&(r[1].x-r[0].x)*(o.x-r[0].x)+(r[1].z-r[0].z)*(o.z-r[0].z)>0)r.shift();o.pad=r}}}
    while(o.pad.length&&Math.hypot(o.pad[0].x-o.x,o.pad[0].z-o.z)<2.6)o.pad.shift();
    let vd=0,dr=0;const w=o.pad[0];if(w&&!stop){const da=wrap(Math.atan2(-(w.z-o.z),w.x-o.x)-o.yaw);dr=kl(da*2.4,-.95,.95);vd=8*Math.max(0,1-Math.abs(da)*1.5);const vrij=(x,z,r)=>{const[l,q]=lok(o,x,z);return!(l>0&&l<6.2+r+o.v*.5&&Math.abs(q)<1.9+r)};if(o.geest>0)o.geest-=dt;else if(!vrij(P.x,P.z,.6)||SOL.some(m=>m.zicht&&!m.dood&&!vrij(m.x,m.z,.3))||E.vrienden().some(m=>!vrij(m.x,m.z,.5))||verkeer.VT.some(q=>q.g.visible&&!q.wrak&&!vrij(q.x,q.z,1.6))||TK.some(q=>q!==o&&q.er&&!vrij(q.x,q.z,2.4))){vd=0;if((o.wacht+=dt)>4){o.wacht=0;o.geest=3}}else o.wacht=0}
    o.v+=kl(vd-o.v,-14*dt,4.5*dt);o.yaw+=dr*dt;const c=Math.cos(o.yaw),s=-Math.sin(o.yaw);o.x+=c*o.v*dt;o.z+=s*o.v*dt;
    // de toren volgt het doelwit
    const doel=b?wrap(Math.atan2(-(b.z-o.z),b.x-o.x)-o.yaw):0,dh=wrap(doel-o.th);o.th=wrap(o.th+kl(dh,-1.5*dt,1.5*dt));o.lp+=(kl(b?Math.atan2(hoog(b)-o.y-2.2,e):0,-.16,.42)-o.lp)*Math.min(1,dt*5);tZet(o);sporen(o,dt,d,dr);duw(o);
    if(b&&Math.abs(dh)<.06){if(!b.T.fly&&e>9&&o.laad<=0&&o.v<1.5&&veilig(b.x,b.z,5.5)){o.laad=b.T.big?LAAD:LAAD+3;o.slag=1;const m=mond(o);vuur(m,b.x,b.y+Math.min(1.4,b.T.h*.4),b.z,110,5,b.T.big?170:120,.9);schotbeeld(m,o)}
      else if((o.mgT-=dt)<0){if(o.mg<=0)o.mg=6;o.mg--;o.mgT=o.mg?.09:1.6+R();const m=mond(o);kogel(m.x,m.y+.2,m.z,b,.42-e*.003,5,0xffc070,.4)}}
    if(o.hp<THP*.4&&R()<dt*14)fx.smoke(o.x-c*2,o.y+2,o.z-s*2,.8,.12)}
  function schotbeeld(m,o){const a=o.yaw+o.th,x=Math.cos(a),z=-Math.sin(a),d=far(o.x,o.z);nz(Math.min(.7,16/(d+14)),.9,1500,45);fx.bump(Math.min(.25,4/(d+8)));if(d<140)for(let i=0;i<9;i++)fx.puff(m.x+x*i*.25,m.y,m.z+z*i*.25,{vx:x*(8-i*.5)+(R()-.5)*3,vy:R(),vz:z*(8-i*.5)+(R()-.5)*3,s:.5,e:2.6,a:.4,r:.5,G:.48,b:.45,l:1+R()*.8,dr:3});fx.puff(m.x+x*.4,m.y,m.z+z*.4,{vy:0,s:1.1,e:1.5,a:1,r:1,G:.72,b:.3,g:1,l:.09})}

  // ---- gevechtshelikopters, met boordkanon en raketten
  // romp: smal, twee cockpits achter elkaar, vleugelstompen met raketbuizen en geleide raketten, kanon onder de neus; de rotors komen van helico.js
  const romp=(()=>{const g=new THREE.Group,M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.75,metalness:.15,side:THREE.DoubleSide,...o}),verf=M(0x4a5038),donker=M(0x23261f),staal=M(0x6d7276,{metalness:.7,roughness:.4}),glas=M(0x1a2a30,{roughness:.07,metalness:.8}),L=new Map,zet=(q,m)=>{(L.get(m)||L.set(m,[]).get(m)).push(q.index?q.toNonIndexed():q)};
    // doorsneden langs x: [x, halve breedte, onderkant, bovenkant, z]
    const schil=(D,m,e=.62)=>{const S=16,p=[],ix=[];for(const[x,b,o,t,z=0]of D)for(let j=0;j<=S;j++){const a=j/S*TAU,q=Math.sin(a),k=Math.cos(a);p.push(x,(o+t)/2+Math.sign(k)*Math.abs(k)**e*(t-o)/2,z+Math.sign(q)*Math.abs(q)**e*b)}for(let i=0;i<D.length-1;i++)for(let j=0;j<S;j++){const a=i*(S+1)+j,b=a+S+1;ix.push(a,b,a+1,b,b+1,a+1)}const G=new THREE.BufferGeometry;G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setIndex(ix);zet(G,m)};
    const doos=(x,y,z,w,h,d,m,ry=0,rz=0)=>{const q=new THREE.BoxGeometry(w,h,d).rotateY(ry).rotateZ(rz).translate(x,y,z);q.deleteAttribute('uv');zet(q,m)},buis=(x,y,z,a,b,l,m,as='x')=>{const q=new THREE.CylinderGeometry(a,b,l,12);if(as==='x')q.rotateZ(-Math.PI/2);if(as==='z')q.rotateX(Math.PI/2);q.translate(x,y,z);q.deleteAttribute('uv');zet(q,m)};
    schil([[4,.12,-.55,-.25],[3.8,.32,-.72,0],[3.1,.46,-.85,.22],[2,.52,-.95,.5],[.6,.6,-1,.95],[-.8,.62,-.95,1.15],[-2,.5,-.6,1.05],[-3,.27,-.05,.85]],verf);schil([[-2.8,.28,0,.86],[-4.8,.2,.25,.74],[-6.7,.13,.42,.7]],verf);
    schil([[3.35,.2,.05,.2],[2.95,.36,.1,.62],[2.05,.42,.2,.86],[1.85,.42,.3,.8]],glas,.8);schil([[1.95,.36,.4,.85],[1.55,.42,.5,1.26],[.65,.45,.6,1.42],[.4,.4,.6,1.3]],glas,.8);
    for(const x of[2.95,2.05])doos(x,.52,0,.05,.06,.86,verf);doos(1.75,.8,0,.1,.75,.8,verf,0,.25);
    schil([[.5,.25,1.1,1.45],[0,.42,1,1.72],[-1.1,.42,1,1.75],[-1.9,.2,.9,1.3]],verf);buis(-.35,1.8,0,.12,.17,.5,staal,'y');
    for(const s of[1,-1]){schil([[.75,.22,.45,1,s*.78],[.4,.33,.35,1.15,s*.8],[-1.1,.33,.35,1.12,s*.8],[-1.8,.2,.5,1,s*.72]],verf);buis(.77,.74,s*.78,.2,.2,.05,donker);buis(-1.9,.76,s*.76,.15,.2,.45,donker);
      doos(-.05,-.22,s*1.35,.95,.12,1.7,verf);doos(-.05,-.42,s*1.35,.6,.3,.08,donker);doos(-.05,-.42,s*1.98,.6,.3,.08,donker);buis(0,-.72,s*1.35,.24,.24,1.55,donker);for(let k=0;k<7;k++){const a=k*1.047,q=k<6?.15:0;buis(.79,-.72+Math.sin(a)*q,s*1.35+Math.cos(a)*q,.05,.05,.02,staal)}
      for(const[a,b]of[[-.13,-.58],[.13,-.58],[-.13,-.84],[.13,-.84]]){buis(.05,b,s*1.98+a,.085,.085,1.45,verf);buis(.86,b,s*1.98+a,.03,.085,.18,donker)}
      doos(1.55,-1.15,s*.72,.1,.65,.1,donker,0,.3);buis(1.42,-1.42,s*.86,.24,.24,.18,donker,'z');doos(-5.6,.62,s*.85,.65,.06,1.5,verf)}
    doos(-6.75,1.25,0,.8,1.6,.12,verf,0,.42);buis(-6.1,-.05,0,.15,.15,.12,donker,'z');doos(-6.1,.2,0,.07,.45,.07,donker);
    buis(3.95,-.62,0,.2,.2,.34,donker,'z');buis(4.08,-.62,0,.13,.13,.2,glas);buis(2.7,-1.02,0,.16,.2,.32,donker,'y');buis(3.35,-1.18,0,.045,.055,1.5,staal);doos(2.55,-1.18,0,.6,.2,.24,donker);
    for(const[m,l]of L){const n=l.reduce((a,q)=>a+q.attributes.position.count,0),p=new Float32Array(n*3);let k=0;for(const q of l){p.set(q.attributes.position.array,k);k+=q.attributes.position.array.length}const G=new THREE.BufferGeometry;G.setAttribute('position',new THREE.BufferAttribute(p,3));G.computeVertexNormals();const o=new THREE.Mesh(G,m);o.castShadow=o.receiveShadow=true;g.add(o)}return g})();
  const HE=[0,1].map(i=>{const g=E.lucht.kopie();g.children[0].removeFromParent();g.children.unshift(i?romp.clone():romp);g.children[0].parent=g;g.children[2].material=g.children[2].material.clone();g.children[2].material.opacity=.2;g.children[3].position.set(-6.85,1.55,.2);scene.add(g);const o={heli:true,i,g,x:0,y:0,z:0,yaw:0,vx:0,vz:0,a:i*Math.PI,hp:HHP,val:0,er:false,weg:3+i*5,schot:3,sal:0,rk:5+i*3,kT:0,doel:null,wop:0,nk:0,rl:0,af:6};mik(o,d=>hPijn(o,d*2));return o});
  function hPijn(o,d){if(!o.er||o.val||E.gast)return;o.hp-=d;if(o.hp>0)return;o.val=.01;o.vy=1.5;fx.blast(o.x,o.y,o.z,.7);E.msg('Een legerhelikopter stort neer!',2)}
  function hZet(o,dt){const g=o.g;g.position.set(o.x,o.y,o.z);g.rotation.set(o.rl,o.yaw,o.nk);g.children[1].rotation.y+=dt*27;g.children[3].rotation.z+=dt*44;const d=Math.hypot(o.x-P.x,o.y-P.y,o.z-P.z);if((o.wop-=dt)<0){o.wop=.095;nz(Math.min(.055,2.3/d),.07,230,80)}}
  function val(o,dt){o.val+=dt;o.vy=Math.max(-22,o.vy-9*dt);o.yaw+=dt*(2+o.val*2);o.rl=Math.sin(o.val*4)*.3;o.nk=-Math.min(.6,o.val*.3);o.x+=o.vx*.6*dt;o.z+=o.vz*.6*dt;o.y+=o.vy*dt;for(let i=0;i<2;i++)fx.puff(o.x+(R()-.5),o.y+.8,o.z+(R()-.5),{vx:(R()-.5)*1.5,vy:1.3,vz:(R()-.5)*1.5,s:.8,e:4,a:.5,r:.1,G:.095,b:.09,l:1.8+R()});fx.flame(o.x,o.y+1,o.z,1.2);hZet(o,dt);if(o.y<H(o.x,o.z)+1.5||world.blocked(o.x,o.z)&&world.ray(o.x,o.y,o.z,0,-1,0,2)<1.8||o.val>9){o.er=false;o.val=0;o.g.visible=false;o.weg=35;E.knal(o.x,Math.max(o.y,H(o.x,o.z)+.8),o.z,7,120);burst(o.x,o.y+1,o.z,44,13,.24,['#434a2f','#2c3122','#1a1c20','#8b9197','#ffb040'],2)}}
  function heli(o,dt){if(!o.er){if((o.weg-=dt)<0){const a=P.yaw+(R()-.5)*2;Object.assign(o,{er:true,weg:0,val:0,hp:HHP,x:P.x+Math.sin(a)*150,z:P.z+Math.cos(a)*150,y:H(P.x,P.z)+50,vx:0,vz:0,schot:3,sal:0,rl:0,nk:0,doel:null});o.g.visible=true}return}
    if(o.val){val(o,dt);return}
    if((o.kT-=dt)<0){o.kT=.5+R()*.2;const h=verkeer.heliV;o.lucht=h.g.visible&&!h.val&&!h.wrak&&!(h.weg>0)&&zie(o.x,o.y,o.z,h.x,h.y+.5,h.z);o.doel=zoek(o.x,o.y-1.3,o.z,85,0)}if(o.doel&&!leeft(o.doel))o.doel=null;
    const b=o.doel,h=o.lucht&&(o.i===0||!b)?verkeer.heliV:null,m=h||b,M=front||P,mx=(M.x+P.x)/2,mz=(M.z+P.z)/2;o.a+=dt*(o.i?-.17:.2);const X=mx+Math.cos(o.a)*32,Z=mz+Math.sin(o.a)*32,Y=H(P.x,P.z)+24+o.i*9+Math.sin(E.time*.7+o.i)*1.2,k=1-Math.exp(-dt*.75),ox=o.x,oz=o.z;o.x+=kl((X-o.x)*k,-26*dt,26*dt);o.z+=kl((Z-o.z)*k,-26*dt,26*dt);o.y+=(Y-o.y)*k;o.vx=(o.x-ox)/dt;o.vz=(o.z-oz)/dt;
    const gz=m?Math.atan2(-(m.z-o.z),m.x-o.x):Math.atan2(-o.vz,o.vx),dy=wrap(gz-o.yaw);o.yaw+=dy*Math.min(1,dt*2.4);const c=Math.cos(o.yaw),s=-Math.sin(o.yaw),vf=o.vx*c+o.vz*s,vz_=-o.vx*s+o.vz*c;o.nk+=(-kl(vf*.018,-.2,.28)-(m?.1:0)-o.nk)*Math.min(1,dt*2);o.rl+=(kl(vz_*.02,-.3,.3)-o.rl)*Math.min(1,dt*2);hZet(o,dt);if(o.hp<HHP*.45&&R()<dt*18)fx.smoke(o.x,o.y+1,o.z,.8,.1);
    if(m&&Math.abs(dy)<.35){const e=Math.hypot(m.x-o.x,m.z-o.z);
      if((o.schot-=dt)<0){if(o.sal<=0)o.sal=9;o.sal--;o.schot=o.sal?.08:2.4+R()*1.4;const x=o.x+c*3.1,y=o.y-1,z=o.z+s*3.1;if(h){A.set(x,y,z);const raak=R()<.4;B.set(h.x+(R()-.5)*(raak?.8:4),h.y+.5+(R()-.5)*(raak?.6:3),h.z+(R()-.5)*(raak?.8:4));tracer(A,B,0xffc070);nz(Math.min(.12,2.4/(far(x,z)+9)),.08,3000,400);if(raak)verkeer.heliPijn(h,10,true)}else kogel(x,y,z,b,.42,5,0xffc070,.45)}
      if(b&&(o.rk-=dt)<0){o.rk=1;if(!b.T.fly&&(b.T.big||bots.length>5)&&veilig(b.x,b.z,6)){o.rk=8+R()*3;for(const q of[1,-1])A.set(o.x+c*.8-s*q*1.58,o.y-.6,o.z+s*.8+c*q*1.58),vuur(A,b.x+(R()-.5)*2,b.y+.8,b.z+(R()-.5)*2,42+q*4,4.5,b.T.big?110:75,1.1);nz(Math.min(.3,8/(far(o.x,o.z)+12)),.8,2400,400)}}}
    // de vijandelijke helikopter schiet terug
    if(o.lucht&&(o.af-=dt)<0){o.af=6+R()*4;const v=verkeer.heliV;for(let i=0;i<4;i++){A.set(v.x,v.y-.2,v.z);B.set(o.x+(R()-.5)*3,o.y+(R()-.5)*2,o.z+(R()-.5)*3);tracer(A,B,0xff5a3a)}nz(Math.min(.14,5/(far(v.x,v.z)+8)),.2,2400,300);hPijn(o,45)}}

  // ---- wie valt wie aan: elke vijand kiest de dichtste, het leger of een speler
  function kies(){const L=[];for(const m of SOL)if(m.zicht&&!m.dood)L.push(m);for(const o of TK)if(o.er)L.push(o);for(const m of L)Object.assign(m.mik,{x:m.x,y:m.y,z:m.z});for(const o of HE)Object.assign(o.mik,{x:o.x,y:o.y-1.2,z:o.z});
    for(const b of bots){if(b.taak&&b.mik&&!b.mik.leger)continue;const eigen=b.mik&&b.mik.leger;let q=null;
      if(b.T.fly&&b.sd>7.4){const h=HE.find(o=>o.er&&!o.val&&Math.hypot(o.x-b.x,o.z-b.z)<45);if(h)q=h.mik}
      if(!q){let d=1e9;for(const p of[P,...E.vrienden()])d=Math.min(d,Math.hypot(b.x-p.x,b.z-p.z));d-=eigen?0:4;for(const m of L){const e=Math.hypot(b.x-m.x,b.z-m.z)-(b.mik===m.mik?3:0);if(e<d){d=e;q=m.mik}}}
      if(q?b.mik!==q:eigen){b.mik=q;b.los=false;b.chk=0}}
    // verweesde doelwitten
    }
  function frontlijn(){let d=75;front=null;for(const b of bots)if(!b.T.fly){const e=far(b.x,b.z);if(e<d){d=e;front=b}}if(front){front={x:front.x,z:front.z};naarVijand.flow(front.x,front.z)}const L=SOL.filter(m=>m.zicht&&!m.dood);const m=L[0]||TK.find(o=>o.er);if(m)veld.flow(m.x,m.z)}
  function weg(){for(const m of SOL){verkeer.op(m);m.zicht=false;m.richt=false;m.doel=null;m.weg=0}for(const o of TK){o.er=o.g.visible=false;o.weg=5+o.i*5;o.pad=[]}for(const o of HE){o.er=o.g.visible=false;o.val=0;o.weg=3+o.i*5}for(const o of KOG)scene.remove(o.g);KOG.length=0;for(const b of bots)if(b.mik&&b.mik.leger)b.mik=null;front=null}
  function update(dt){const wil=wens&&E.mag;if(wil!==actief){actief=wil;weg();t=0;gemeld=false}if(!actief)return;t+=dt;if(t<1.5)return;if(!gemeld){gemeld=true;E.msg('Het leger is onderweg!',2.4)}
    if((frontT-=dt)<0){frontT=1.1;frontlijn()}if((kiesT-=dt)<0){kiesT=.4;kies()}
    SOL.forEach((m,i)=>soldaat(m,i,dt));for(const o of TK)tank(o,dt);for(const o of HE)heli(o,dt);kogels(dt)}

  // ---- samen spelen: de gastheer stuurt het leger door, de gasten tonen het
  const rond=v=>Math.round(v*100)/100;
  const lijst=()=>!actief||t<1.5?0:[...SOL.map(m=>[rond(m.x),rond(m.y),rond(m.z),rond(wrap(m.yaw)),m.dood?2:m.zicht?m.richt?3:1:0,rond(m.v)]),...TK.map(o=>[rond(o.x),rond(o.y),rond(o.z),rond(wrap(o.yaw)),o.er?1:0,rond(o.th),rond(o.lp)]),...HE.map(o=>[rond(o.x),rond(o.y),rond(o.z),rond(wrap(o.yaw)),o.er?o.val?2:o.sal>0?3:1:0,rond(o.nk),rond(o.rl)])];
  const getal=(v,a,b)=>typeof v==='number'&&isFinite(v)?kl(v,a,b):0;let gastAan=false;
  function volg(L){if(!Array.isArray(L)||L.length!==SOL.length+TK.length+HE.length){if(gastAan){gastAan=false;weg()}return}gastAan=true;L.forEach((q,i)=>{if(!Array.isArray(q))return;const o=i<6?SOL[i]:i<8?TK[i-6]:HE[i-8],n=o.net||(o.net={});n.x=getal(q[0],-4000,4000);n.y=getal(q[1],-200,400);n.z=getal(q[2],-4000,4000);n.r=getal(q[3],-7,7);n.s=getal(q[4],0,3)|0;n.a=getal(q[5],-7,40);n.b=getal(q[6],-2,2)})}
  function toon(dt){if(!gastAan)return;const k=1-Math.exp(-dt*9),naar=o=>{const n=o.net;if(Math.hypot(n.x-o.x,n.z-o.z)>12){o.x=n.x;o.y=n.y;o.z=n.z;o.yaw=n.r}const ox=o.x,oz=o.z;o.x+=(n.x-o.x)*k;o.y+=(n.y-o.y)*k;o.z+=(n.z-o.z)*k;o.yaw+=wrap(n.r-o.yaw)*k;o.v=Math.hypot(o.x-ox,o.z-oz)/Math.max(dt,.001);return n};
    const spoor=(x,y,z,a,l)=>{A.set(x,y,z);B.set(x+Math.cos(a)*l,Math.max(H(x,z)+.8,y-l*.02),z-Math.sin(a)*l);tracer(A,B,0xffe2a0);nz(Math.min(.12,2.2/(far(x,z)+9)),.08,3600,500)};
    for(const m of SOL){const n=m.net;if(!n)continue;m.zicht=n.s>0;if(!m.zicht)continue;if(n.s===2){if(!m.dood)verkeer.tref(m,9999,m.x+R()-.5,m.z+R()-.5,2);continue}if(m.dood)verkeer.op(m);m.hp=100;naar(m);m.v=n.a;m.richt=n.s===3;if(m.richt&&R()<dt*2.6)spoor(m.x+Math.sin(m.yaw)*.95,m.y+1.42,m.z+Math.cos(m.yaw)*.95,m.yaw-Math.PI/2,26)}
    for(const o of TK){const n=o.net;if(!n)continue;o.er=o.g.visible=n.s>0;if(!o.er)continue;o.hp=THP;naar(o);o.th+=wrap(n.a-o.th)*k;o.lp+=(n.b-o.lp)*k;o.slag*=Math.exp(-dt*7);tZet(o);sporen(o,dt,far(o.x,o.z),0);duw(o)}
    for(const o of HE){const n=o.net;if(!n)continue;o.er=o.g.visible=n.s>0;if(!o.er)continue;naar(o);o.nk+=(n.a-o.nk)*k;o.rl+=(n.b-o.rl)*k;hZet(o,dt);if(n.s===2)fx.puff(o.x,o.y+.8,o.z,{vy:1.3,s:.8,e:4,a:.5,r:.1,G:.095,b:.09,l:2});if(n.s===3&&R()<dt*8)spoor(o.x+Math.cos(o.yaw)*3,o.y-1,o.z-Math.sin(o.yaw)*3,o.yaw,36)}}

  return{SOL,TK,HE,KOG,update,toon,lijst,volg,kies(v){wens=!!v},get wens(){return wens},get actief(){return actief},
    reset(){weg();t=0;gemeld=false;actief=gastAan=false},
    // vijandelijke kogel of ontploffing op een tank of helikopter
    raakt(x,y,z,dmg){if(!actief)return false;for(const o of TK){if(!o.er||y>o.y+2.6||Math.abs(x-o.x)+Math.abs(z-o.z)>8)continue;const[l,w]=lok(o,x,z);if(Math.abs(l)<3.75&&Math.abs(w)<1.8){tPijn(o,dmg*.9);return true}}for(const o of HE)if(o.er&&Math.hypot(x-o.x,y-o.y,z-o.z)<2){hPijn(o,dmg*1.5);return true}return false},
    ontploft(x,y,z,k){if(!actief)return;for(const o of TK){const d=Math.hypot(x-o.x,z-o.z);if(o.er&&d<6*k)tPijn(o,110*k*(1-d/(7*k)))}for(const o of HE){const d=Math.hypot(x-o.x,y-o.y,z-o.z);if(o.er&&d<6*k)hPijn(o,220*k*(1-d/(7*k)))}},
    punten(dot){if(!actief&&!gastAan)return;for(const m of SOL)if(m.zicht&&!m.dood)dot(m.x,m.z,'#8fe04a',3);for(const o of TK)if(o.er)dot(o.x,o.z,'#8fe04a',6);for(const o of HE)if(o.er)dot(o.x,o.z,'#c8ff8a',5)}}}
