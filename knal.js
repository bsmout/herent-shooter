// Handgranaten en gasflessen.
function initKnal(E){
  const{P,W,world,scene,cam,fx,bots,nz,bp,burst,SPARK,harm,boom,cy,mats:{dark,steel,glow}}=E,R=Math.random,far=(x,z)=>Math.hypot(x-P.x,z-P.z),V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const verf=(g,rough=.45)=>{const o=new THREE.MeshStandardMaterial({vertexColors:true,roughness:rough,metalness:.45});return[mergeGeo(collect(g,[]),true),o]},K=h=>new THREE.MeshBasicMaterial({color:h});
  // ---- granaat
  const gg=new THREE.Group,gr=K(0x3c4a26);{const b=new THREE.Mesh(new THREE.SphereGeometry(.075,14,10),gr);b.scale.y=1.25;gg.add(b);for(let i=-2;i<3;i++)cy(gg,K(0x2a351b),Math.sqrt(1-(i*.34)**2)*.077,Math.sqrt(1-(i*.34)**2)*.077,.006,0,i*.032,0);cy(gg,K(0x9a9a92),.028,.034,.05,0,.11,0);cy(gg,K(0xc9a227),.079,.079,.012,0,.05,0);const h=new THREE.Mesh(new THREE.BoxGeometry(.022,.13,.012),K(0x8a8c88));h.position.set(.055,.075,0);h.rotation.z=.32;gg.add(h)}
  const[gG,gM]=verf(gg),nades=[];
  function gooi(){if(!E.play||P.neer>0||E.auto||P.gr<=0&&!P.god||P.gT>0){if(E.play&&P.gr<=0&&!P.god&&!E.auto)bp(.05,.06,300,200);return}if(!P.god)P.gr--;P.gT=.55;const d=E.look(),m=new THREE.Mesh(gG,gM);m.scale.setScalar(1.5);m.castShadow=true;const o={m,x:cam.position.x+d.x*.5,y:cam.position.y+d.y*.5-.1,z:cam.position.z+d.z*.5,vx:d.x*18+P.vx*.6,vy:d.y*18+3.6,vz:d.z*18+P.vz*.6,l:2.3,s:0,t:0};scene.add(m);nades.push(o);bp(.08,.04,2900,2300,'square');nz(.09,.18,1500,500);E.hud()}
  function nadeStep(dt){for(let i=nades.length;i--;){const o=nades[i];o.l-=dt;o.t+=dt;let raak=o.l<=0;const n=Math.max(1,Math.ceil(Math.hypot(o.vx,o.vy,o.vz)*dt/.4)),h=dt/n;
      for(let k=0;k<n&&!raak;k++){o.vy-=15*h;const v=Math.hypot(o.vx,o.vy,o.vz)||1e-4;if(v>.4&&world.ray(o.x,o.y,o.z,o.vx/v,o.vy/v,o.vz/v,v*h+.12)<v*h+.1){const{nx,ny,nz:n3}=world.hit,q=o.vx*nx+o.vy*ny+o.vz*n3;if(q<0){o.vx-=1.45*q*nx;o.vy-=1.45*q*ny;o.vz-=1.45*q*n3;const f=ny>.6?.72:.8;o.vx*=f;o.vz*=f;if(q<-1.4){nz(Math.min(.16,1.2/(far(o.x,o.z)+3)),.05,2600,900);bp(Math.min(.05,.5/(far(o.x,o.z)+3)),.05,1500,900)}}}
        else{o.x+=o.vx*h;o.y+=o.vy*h;o.z+=o.vz*h}const g=world.H(o.x,o.z,o.y)+.1;if(o.y<g){o.y=g;if(o.vy<0)o.vy*=-.35;o.vx*=.75;o.vz*=.75}
        if(o.t>.08)for(const b of bots)if(Math.hypot(b.x-o.x,b.z-o.z)<b.T.r+.2&&o.y>b.y-.4&&o.y<b.y+b.T.h+.2){raak=true;break}}
      o.s+=dt*Math.hypot(o.vx,o.vz)*1.6;o.m.position.set(o.x,o.y,o.z);o.m.rotation.set(o.s,o.s*.6,0);if(R()<dt*30)fx.puff(o.x,o.y+.1,o.z,{vy:.5,s:.07,e:.35,a:.25,r:.6,G:.6,b:.6,l:.6});
      if(raak){scene.remove(o.m);nades.splice(i,1);boom(o.x,o.y+.2,o.z,9.5,240);E.deel(['b',o.x,o.y+.2,o.z,9.5,240,E.mijn()])}}}

  // ---- gasflessen
  const F=[],soort=[[0x2f6f9f,.155,.44],[0xc8541c,.155,.5],[0x8f1f1c,.15,.95],[0xb9b9b2,.14,.8]].map(([h,r,l])=>{const g=new THREE.Group,m=K(h),b=K(0x1b1c1d);cy(g,m,r,r,l,0,.06+l/2,0);cy(g,b,r*.9,r*.92,.06,0,.03,0);const d=new THREE.Mesh(new THREE.SphereGeometry(r,14,7,0,6.29,0,1.571),m);d.scale.y=.62;d.position.y=.06+l;g.add(d);cy(g,K(0xe2dfd2),r+.003,r+.003,l*.26,0,.06+l*.55,0);cy(g,K(0xd8a514),r+.004,r+.004,.035,0,.06+l*.72,0);const y=.06+l+r*.6;cy(g,K(0x9a8347),.022,.03,.09,0,y+.03,0);for(let i=0;i<5;i++){const a=.8+i*.95,p=new THREE.Mesh(new THREE.BoxGeometry(.05,.14,.014),m);p.position.set(Math.sin(a)*r*.62,y+.03,Math.cos(a)*r*.62);p.rotation.y=a;g.add(p)}const t=new THREE.Mesh(new THREE.TorusGeometry(r*.62,.012,5,16),m);t.rotation.x=Math.PI/2;t.position.y=y+.1;g.add(t);const[G,M]=verf(g,.35);return{G,M,h:y+.12,r,L:[]}});
  let zaad=4211;const rn=()=>(zaad=(zaad*16807)%2147483647)/2147483647;
  const groep=(x,z,a,n)=>{const s=rn()*4|0;for(let i=0;i<n;i++){const X=x+Math.cos(a)*(i-(n-1)/2)*.42+(rn()-.5)*.08,Z=z-Math.sin(a)*(i-(n-1)/2)*.42+(rn()-.5)*.08;if(world.blocked(X,Z))continue;const S=soort[(s+(rn()<.3?1:0))%4],o={S,x:X,z:Z,y:world.H(X,Z),x0:X,z0:Z,r:rn()*6,hp:28,i:S.L.length};o.pole=world.pole(X,Z,S.r);S.L.push(o);F.push(o)}};
  const plek=(x,z,n,q0=3.9)=>{const o=world.onRoad(x,z);if(!o)return false;for(const q of rn()<.5?[q0,-q0,q0+.8,-q0-.8]:[-q0,q0,-q0-.8,q0+.8])for(const t of[0,3,-3,6]){const X=o.x+Math.cos(o.a)*q-Math.sin(o.a)*t,Z=o.z-Math.sin(o.a)*q-Math.cos(o.a)*t;if(world.blocked(X,Z)||E.fietsen.some(b=>Math.hypot(b.x-X,b.z-Z)<2)||F.some(b=>Math.hypot(b.x-X,b.z-Z)<9)||world.cars.some(c=>Math.hypot(c.p.x-X,c.p.z-Z)<2.6))continue;groep(X,Z,o.a+Math.PI/2,n);return true}return false};
  for(const k in W.poi)plek(W.poi[k][1]+(rn()-.5)*16,W.poi[k][2]+(rn()-.5)*16,3+rn()*2|0);
  for(let i=0,c=0;i<900&&c<56;i++){const r=W.roads[rn()*W.roads.length|0],k=(rn()*r.p.length/2|0)*2,x=r.p[k],z=r.p[k+1];if(world.binnen(x,z,40)&&!F.some(b=>Math.hypot(b.x-x,b.z-z)<65)&&plek(x,z,1+rn()*3.4|0))c++}
  const M=new THREE.Matrix4,Q=new THREE.Quaternion,EU=new THREE.Euler,p=V(0,0,0),één=V(1,1,1),nul=V(0,0,0);
  for(const S of soort){const o=S.o=new THREE.InstancedMesh(S.G,S.M,Math.max(1,S.L.length));o.count=S.L.length;o.castShadow=o.receiveShadow=true;o.frustumCulled=false;o.matrixAutoUpdate=false;scene.add(o)}
  const zet=o=>{EU.set(o.kx||0,o.r,o.kz||0,'YXZ');M.compose(p.set(o.x,o.y+(o.vl?.15:0),o.z),Q.setFromEuler(EU),o.weg?nul:één);o.S.o.setMatrixAt(o.i,M);o.S.o.instanceMatrix.needsUpdate=true};
  const heel=o=>{Object.assign(o,{x:o.x0,z:o.z0,y:world.H(o.x0,o.z0),hp:28,weg:false,lek:0,fuse:0,vl:false,kx:0,kz:0,vx:0,vy:0,vz:0});if(o.pole)o.pole.off=false;zet(o)},live=new Set;F.forEach(heel);
  function raak(o,d,snel){if(o.weg||o.fuse)return;o.hp-=d;burst(o.x,o.y+.5,o.z,5,4,.05,SPARK,.35);if(o.lek||snel){o.fuse=snel||.03;live.add(o);return}
    // eerst spuit er een steekvlam uit, daarna volgt de klap; soms gaat de fles eerst vliegen
    o.lek=o.hp<=-60?.08:o.hp<=0?.45+R()*.5:1.5+R()*.9;live.add(o);o.a=R()*6.28;if(R()<.35&&o.lek>.3){o.vl=true;if(o.pole)o.pole.off=true;o.lek=1.1+R()*.5;o.vx=Math.cos(o.a)*3;o.vz=Math.sin(o.a)*3;o.vy=5+R()*3}nz(Math.min(.35,4/(far(o.x,o.z)+6)),o.lek,6500,3500,'bandpass')}
  function knalF(o){o.weg=true;live.delete(o);if(o.pole)o.pole.off=true;zet(o);E.punten(25);boom(o.x,o.y+.5,o.z,8.5,200);burst(o.x,o.y+.6,o.z,12,14,.12,['#8f1f1c','#55585c','#d8d8d0'],1.6)}
  function flesStep(dt){for(const o of[...live]){if(o.fuse&&(o.fuse-=dt)<=0){knalF(o);continue}if(!o.lek)continue;o.lek-=dt;if(o.lek<=0){knalF(o);continue}
      if(o.vl){o.a+=dt*7*(R()-.35);o.vx+=Math.cos(o.a)*26*dt;o.vz+=Math.sin(o.a)*26*dt;o.vy+=(R()*24-13)*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;const g=world.H(o.x,o.z,o.y);if(o.y<g){o.y=g;o.vy=Math.abs(o.vy)*.5+1}const q={x:o.x,y:o.y,z:o.z};world.push(q,.25);if(Math.hypot(q.x-o.x,q.z-o.z)>.01){o.x=q.x;o.z=q.z;o.vx*=-.6;o.vz*=-.6;o.a+=2.5}o.kx+=dt*11;o.r+=dt*6;zet(o);for(let i=0;i<2;i++)fx.flame(o.x-o.vx*dt*i,o.y+.2,o.z-o.vz*dt*i,.4)}
      else{const y=o.y+o.S.h;for(let i=0;i<2;i++)fx.puff(o.x,y+R()*.2,o.z,{vx:Math.cos(o.a)*3.5+(R()-.5),vy:5+R()*3,vz:Math.sin(o.a)*3.5+(R()-.5),s:.16,e:.75,a:.9,r:.7+R()*.3,G:.45+R()*.2,b:R()<.4?.7:.1,g:.95,l:.22+R()*.16})}}}
  const buurt=(x,y,z,r)=>{for(const o of F)if(!o.weg&&!o.fuse){const d=Math.hypot(o.x-x,o.y+.4-y,o.z-z);if(d<r)raak(o,99,.06+d*.035+R()*.12)}};
  return{gooi,flessen:F,nades,raak,buurt,
    // raakt een kogel een fles? [fles, afstand] of null
    schot(ox,oy,oz,d,max){let r=null,b=max;for(const o of F){if(o.weg)continue;const X=o.x-ox,Z=o.z-oz;if(X*X+Z*Z>14400)continue;for(const h of[.2,.5,o.S.h-.12]){const Y=o.y+h-oy,t=X*d.x+Y*d.y+Z*d.z;if(t<0||t>b+.3)continue;if(X*X+Y*Y+Z*Z-t*t<.034){b=t-.16;r=o}}}return r?[r,b]:null},
    update(dt){P.gT=Math.max(0,(P.gT||0)-dt);nadeStep(dt);flesStep(dt);const c=E.autoObj;if(c&&Math.abs(c.v)>4)for(const o of F)if(!o.weg&&!o.fuse&&Math.hypot(o.x-c.p.x,o.z-c.p.z)<2.5)raak(o,99,.12)},
    golf(){P.gr=Math.min(8,P.gr+2);for(const o of F)if(o.weg&&far(o.x0,o.z0)>70)heel(o)},
    reset(){for(const o of nades)scene.remove(o.m);nades.length=0;live.clear();F.forEach(heel);P.gr=4;P.gT=0}}}
