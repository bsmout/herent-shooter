// Binnen: vier panden waar je in de vrije modus echt binnenloopt. Elke kamer ligt op haar echte plaats achter de gevel.
// Kamermaten: s = meter langs de gevel (0 = deur), o = meter naar binnen. Het licht is ingekleurd, zodat het ook 's nachts helder is.
function initBinnen(E){
  const{P,world,scene,nz}=E,fade=document.getElementById('zwart'),glasM=new THREE.MeshBasicMaterial({color:0xbfe4ee,transparent:true,opacity:.2,depthWrite:false,side:THREE.DoubleSide}),TK=['#b8b8b8'];
  const doek=(w,h,f)=>tex(canvas(w,h,f)),plaat=(t,w,h)=>new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}));
  const tegel=(k,v,hout)=>{const t=doek(512,512,g=>{g.fillStyle=k;g.fillRect(0,0,512,512);for(let i=0;i<900;i++){g.fillStyle=Math.random()<.5?'#00000010':'#ffffff10';g.fillRect(Math.random()*512,Math.random()*512,2+Math.random()*(hout?70:9),2)}g.strokeStyle=v;g.lineWidth=3;if(hout)for(let i=0;i<8;i++){g.strokeRect(-2,i*64,516,64);const x=(i*191)%512;g.beginPath();g.moveTo(x,i*64);g.lineTo(x,i*64+64);g.stroke()}else for(let i=0;i<4;i++)for(let j=0;j<4;j++)g.strokeRect(i*128,j*128,128,128)});t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
  const straat=doek(256,256,g=>{const l=g.createLinearGradient(0,0,0,256);l.addColorStop(0,'#cfe0ee');l.addColorStop(.45,'#e9eef0');l.addColorStop(.5,'#a89a8c');l.addColorStop(.72,'#8d8378');l.addColorStop(.74,'#77787a');l.addColorStop(1,'#8b8b8a');g.fillStyle=l;g.fillRect(0,0,256,256);g.filter='blur(5px)';for(const[x,w,k]of[[10,60,'#8f5a44'],[80,50,'#c9bfae'],[140,70,'#7d4a3a'],[215,40,'#b5a892']]){g.fillStyle=k;g.fillRect(x,70,w,112)}});
  const bord=(txt,bg,fg,w=1024,h=200)=>doek(w,h,g=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.font=`900 ${h*.56}px Overpass,Arial`;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,w/2,h*.54,w*.94)});
  function kamer(D,bouw){
    const[a,b]=[D.a,D.b],l=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,nx=-uz,nz_=ux,rot=Math.atan2(uz,ux),mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,VO=.32,at=(s,o)=>[mx+ux*s-nx*(o+VO),mz+uz*s-nz_*(o+VO)],loc=(x,z)=>[(x-mx)*ux+(z-mz)*uz,-((x-mx)*nx+(z-mz)*nz_)-VO],h=D.W/2;
    const HO=D.H=D.H||3.1;let y=-1e9;for(let s=-h;s<=h;s+=.5)for(let o=-.3;o<=D.D;o+=.5)y=Math.max(y,world.H(...at(s,o)));y+=.12;
    const g=new THREE.Group,G=new Geo,segs=[],delen=[];g.visible=false;scene.add(g);
    const K={g,y,at,rot,
      box(s,o,yy,w,hh,d,k){const p=at(s,o);G.box(p[0],y+yy,p[1],w,hh,d,rot,k)},
      // blok waar je niet door kan
      blok(s,o,yy,w,hh,d,k){K.box(s,o,yy,w,hh,d,k);K.muur(s,o,w,d,yy+hh)},
      muur(s,o,w,d,hh){const q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>at(s+i*w/2,o+j*d/2));q.forEach((p,i)=>{const e=world.seg(...p,...q[(i+1)%4],y-2,y+hh,0);e.off=true;segs.push(e)})},
      // vlak aan een muur: kant 0 achter, 1 links, 2 rechts, 3 voor
      hang(m,s,o,yy,kant){const p=at(s,o);m.position.set(p[0],y+yy,p[1]);m.rotation.y=Math.atan2(nx,nz_)+[0,Math.PI/2,-Math.PI/2,Math.PI][kant];g.add(m);return m},
      glas(s,o,yy,w,hh,d){const m=new THREE.Mesh(new THREE.BoxGeometry(w,hh,d),glasM),p=at(s,o);m.position.set(p[0],y+yy+hh/2,p[1]);m.rotation.y=-rot;m.renderOrder=3;g.add(m);return m},
      ding(geo,k,s,o,yy){const m=new THREE.Mesh(geo,k.isMaterial?k:new THREE.MeshBasicMaterial({color:k})),p=at(s,o);m.position.set(p[0],y+yy,p[1]);m.rotation.y=-rot;g.add(m);return m},
      deel(m){delen.push(m);return m}};
    // vloer, plafond met lichtpanelen, muren, deur en etalage
    const vl=new THREE.Mesh(new THREE.PlaneGeometry(D.W+.1,D.D+.1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:D.vloer})),mid=at(0,D.D/2);D.vloer.repeat.set(D.W/2.4,D.D/2.4);vl.position.set(mid[0],y,mid[1]);vl.rotation.y=-rot;g.add(vl);
    const pl=new THREE.Mesh(new THREE.PlaneGeometry(D.W+.1,D.D+.1).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:0xb4b2ac}));pl.position.set(mid[0],y+HO,mid[1]);pl.rotation.y=-rot;g.add(pl);
    const nl=Math.max(2,Math.round(D.W/4)),no=Math.max(2,Math.round(D.D/4));for(let i=0;i<nl;i++)for(let j=0;j<no;j++){const s=(i+.5)*D.W/nl-h,o=(j+.5)*D.D/no;const p=at(s,o),m=new THREE.Mesh(new THREE.PlaneGeometry(1.4,.5).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:0xffffff}));m.position.set(p[0],y+HO-.02,p[1]);m.rotation.y=-rot;g.add(m)}
    const w=D.muur;K.box(0,D.D+.05,0,D.W+.2,HO,.1,w);K.box(-h-.05,D.D/2,0,.1,HO,D.D,w.map(v=>v*.93));K.box(h+.05,D.D/2,0,.1,HO,D.D,w.map(v=>v*.93));K.box(0,-.05,0,D.W+.2,HO,.1,w.map(v=>v*.85));
    K.box(0,D.D-.01,0,D.W,.12,.03,[.2,.2,.2]);for(const k of[-1,1])K.box(k*(h-.01),D.D/2,0,.03,.12,D.D,[.2,.2,.2]);
    K.box(0,.02,0,1.3,2.35,.08,[.1,.1,.11]);K.hang(plaat(straat,1.1,2.2),0,.07,1.12,3);K.box(.42,.09,1,.04,.35,.05,[.7,.7,.7]);
    for(const s of[-1,1]){const x=s*(h/2+.45),b=h-1.5;K.box(x,.02,.75,b+.12,1.75,.06,[.12,.12,.13]);K.hang(plaat(straat,b,1.6),x,.06,1.62,3)}
    K.hang(plaat(bord('UITGANG','#0a7a3c','#ffffff',512,140),.8,.22),0,.07,2.55,3);
    const extra=bouw(K,D,h)||{};
    // muren als hindernis
    const q=[[-h,0],[h,0],[h,D.D],[-h,D.D]].map(p=>at(...p));q.forEach((p,i)=>{const e=world.seg(...p,...q[(i+1)%4],y-2,y+HO,0);e.off=true;segs.push(e)});
    const geo=G.geometry(),n=geo.attributes.normal,c=geo.attributes.color;for(let i=0;i<c.count;i++){const f=n.getY(i)>.5?1.05:Math.abs(n.getX(i)*ux+n.getZ(i)*uz)>.6?.74:.88;const q=v=>Math.pow(v,1.9)*f;c.setXYZ(i,q(c.getX(i)),q(c.getY(i)),q(c.getZ(i)))}
    g.add(new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide})));g.traverse(m=>{if(m!==g){m.updateMatrix();m.matrixAutoUpdate=false}});
    const kr={D,y,g,segs,delen,at,loc,h,winkel:K.winkel,in:(x,z)=>{const[s,o]=loc(x,z);return s>-h-.3&&s<h+.3&&o>-.3&&o<D.D+.3},buiten:{x:mx+nx*1.7,z:mz+nz_*1.7},yaw:Math.atan2(nx,nz_),punt:(p=>({x:p[0],z:p[1]}))(at(...D.punt)),
      mens:[],dT:0};
    // personeel: [s, o, soort, vluchtweg]; klanten wandelen, of staan te wachten als er geen gangen zijn
    const volk=[...(D.man||[]).map(m=>({m,vast:true})),...(extra.kas||[]).slice(0,D.kassiers||0).map((s,i)=>({m:[s+.85,2.9,[1,5,6,2][i%4]],vast:true}))];if(K.winkel)for(let i=0;i<D.klanten;i++)volk.push({m:[K.winkel.gangen[i%K.winkel.gangen.length],7.5+(i*3.7)%(D.D-11),[0,4,1,3,7,2,8,5,6][i%9]]});
    for(const v of volk)kr.mens.push({rol:'burger',type:v.m[2],lengte:.97+Math.random()*.06,v:0,zicht:true,af:Math.random(),rij:null,over:0,hp:100,dood:0,bang:0,val:0,binnen:kr,thuis:v.m,vast:v.vast,pad:[],rust:Math.random()*4,volg:gedrag});
    kr.mens.forEach(m=>thuis(m));return kr}
  function thuis(m){const k=m.binnen,p=k.at(m.thuis[0],m.thuis[1]);Object.assign(m,{x:p[0],y:k.y,z:p[1],yaw:k.yaw,dood:0,hp:100,zicht:true,bang:0,val:0,v:0,plas:false,vlucht:null,held:null,kx:0,kz:0,ky:0,pad:[]})}
  // klant of personeel: rustig rondwandelen of blijven staan; bij schoten of een overval naar buiten rennen
  function gedrag(m,dt){const k=m.binnen;m.y=k.y;if(!m.zicht)return;const[s,o]=k.loc(m.x,m.z);m.bang-=dt;
    if(m.bang>0&&!m.vlucht){m.vlucht=true;m.wacht=Math.random()*.7;m.pad=k.winkel?k.winkel.vlucht(s,o):(m.thuis[3]||[]).concat([[0,.75]])}
    let doel=0;if(m.vlucht){if((m.wacht-=dt)<0){doel=5;if(!m.pad.length){m.zicht=false;return}}}else if(!m.vast&&k.winkel){if(!m.pad.length&&(m.rust-=dt)<0){m.rust=3+Math.random()*6;m.pad=k.winkel.wandel(s,o)}if(m.pad.length)doel=1.15}
    m.v+=(doel-m.v)*Math.min(1,dt*6);let wil=null;
    if(m.pad.length&&doel){const q=k.at(...m.pad[0]),dx=q[0]-m.x,dz=q[1]-m.z,d=Math.hypot(dx,dz),st=m.v*dt;if(d<=Math.max(.12,st)){m.pad.shift();if(!m.pad.length&&!m.vlucht)m.kant=(Math.random()<.5?1:-1)*Math.PI/2}else{m.x+=dx/d*st;m.z+=dz/d*st;wil=Math.atan2(dx,dz)}}
    else if(m.vast){const d=Math.hypot(P.x-m.x,P.z-m.z);wil=d<5?Math.atan2(P.x-m.x,P.z-m.z):k.yaw}else if(m.kant)wil=k.yaw+m.kant;
    if(wil!==null){let w=wil-m.yaw;w=Math.atan2(Math.sin(w),Math.cos(w));m.yaw+=w*Math.min(1,dt*8)}}
  // een geweer voor in het rek: k = soort
  const GR=[.09,.09,.1],HT=[.34,.2,.1],geweer=(K,s,o,yy,k,zij)=>{const L=[1.05,1.2,1.35][k],b=(d,dy,w,hh,t,kl)=>zij?K.box(s,o+d,yy+dy,t,hh,w,kl):K.box(s+d,o,yy+dy,w,hh,t,kl);b(0,0,L*.36,.12,.05,GR);b(L*.36,.05,L*.42,.04,.035,[.16,.16,.17]);b(-L*.34,-.05,L*.3,.13,.045,k===1?HT:GR);b(-L*.1,-.13,.06,.14,.04,GR);if(k===0)b(L*.04,-.16,.07,.17,.04,GR);if(k===1)b(L*.3,.01,L*.2,.06,.05,HT);if(k===2)b(L*.1,.12,.9,.13,.12,[.26,.31,.18])};
  const plant=(K,s,o)=>{K.blok(s,o,0,.4,.45,.4,[.75,.73,.68]);for(let i=0;i<14;i++){const a=i*2.4;K.box(s+Math.cos(a)*.2,o+Math.sin(a)*.2,.45+(i%5)*.13,.24,.2,.05,[.14,.3+(i%3)*.05,.12])}};
  const HO=3.1,R={
    cash:kamer({a:[171.98,195.8],b:[172.83,201],W:7.8,D:5.6,vloer:tegel('#c9c8c4','#9b9a96'),muur:[.93,.92,.88],punt:[0,3.9],man:[[2.4,3.7,0]]},(K,D,h)=>{
      K.box(0,D.D-.03,0,D.W,HO,.04,[1,.83,.05]);K.hang(plaat(bord('CASH','#111111','#ffd400'),3,.58),0,D.D-.08,2.7,0);
      for(const s of[-2.4,0,2.4]){K.blok(s,D.D-.4,0,1.15,2.15,.75,[.16,.17,.19]);K.box(s,D.D-.79,.82,.95,.06,.2,[.5,.51,.53]);K.box(s,D.D-.79,1.02,.7,.05,.03,[.02,.02,.02]);
        K.hang(plaat(doek(256,200,g=>{g.fillStyle='#0b4fa0';g.fillRect(0,0,256,200);g.fillStyle='#fff';g.font='900 34px Overpass,Arial';g.textAlign='center';g.fillText('Welkom',128,60);g.font='700 22px Overpass,Arial';g.fillText('Steek uw kaart in',128,100);g.fillStyle='#ffd400';g.fillRect(48,130,160,36)}),.62,.48),s,D.D-.8,1.5,0);
        for(let i=0;i<12;i++)K.box(s-.12+(i%3)*.09,D.D-.86+(i>>2)*0,.885+Math.floor(i/3)*.012,.06,.012,.05,[.8,.8,.8]);
        for(let i=0;i<3;i++)if(!(s&&i===2))K.deel(K.ding(new THREE.BoxGeometry(.2,.05+i*.02,.1),['#f0a030','#7fb069','#5b8fd0'][i],s-.3+i*.3,D.D-.82,.93))}
      K.blok(-h+.35,1.4,0,.5,.8,.4,[.3,.3,.32]);K.hang(plaat(bord('Camerabewaking','#20242b','#ffffff',512,160),1.1,.34),-h+.02,2.6,1.9,1);plant(K,h-.5,.9)}),
    kbc:kamer({a:[173.48,226],b:[173.64,233],W:7.8,D:6.7,vloer:tegel('#a9b4ba','#8d989e'),muur:[.94,.95,.96],punt:[2.3,5.1],man:[[-1.7,4.6,4,[[1.2,4.7],[1.2,2.4]]],[2.9,2.3,6]]},(K,D,h)=>{
      K.box(0,D.D-.03,0,D.W,HO,.04,[.0,.42,.66]);K.hang(plaat(bord('KBC','#00a0e6','#ffffff',512,200),1.7,.66),-1.8,D.D-.08,2.45,0);
      // balie met glas, en een doorgang rechts naar de kluis
      K.blok(-1.6,3.6,0,4.4,1.08,.7,[.92,.92,.9]);K.box(-1.6,3.6,1.08,4.5,.06,.82,[.35,.22,.12]);K.box(-1.6,3.24,.3,4.4,.18,.02,[0,.55,.85]);K.glas(-1.6,3.5,1.14,4.4,.75,.03);K.box(-2.5,3.75,1.14,.5,.36,.05,[.06,.06,.07]);K.box(-.7,3.75,1.14,.5,.36,.05,[.06,.06,.07]);
      // kluis: ronde deur die openstaat, met de buit op de rekken
      K.box(2.3,D.D-.06,.35,1.9,2,.05,[.05,.05,.06]);const st=new THREE.MeshBasicMaterial({color:0x9aa2a8}),dk=new THREE.MeshBasicMaterial({color:0x596066});const p=K.ding(new THREE.CylinderGeometry(.95,.95,.22,36).rotateZ(Math.PI/2),st,h-.2,D.D-1.15,1.35);K.ding(new THREE.CylinderGeometry(.75,.75,.24,36).rotateZ(Math.PI/2),dk,h-.22,D.D-1.15,1.35);K.ding(new THREE.TorusGeometry(.32,.035,8,24).rotateY(Math.PI/2),0xe0e4e6,h-.38,D.D-1.15,1.35);for(let i=0;i<8;i++){const a=i*.785;K.ding(new THREE.CylinderGeometry(.05,.05,.3,8).rotateZ(Math.PI/2),0xdfe3e6,h-.22,D.D-1.15+Math.cos(a)*.84,1.35+Math.sin(a)*.84)}
      for(const y of[.55,1.15,1.75])K.box(2.3,D.D-.25,y,1.8,.04,.4,[.45,.47,.5]);for(let i=0;i<8;i++){const goud=i>5,g=new THREE.Group,m=new THREE.MeshBasicMaterial({color:goud?0xf2c230:['#f0a030','#7fb069','#5b8fd0'][i%3]}),wt=new THREE.MeshBasicMaterial({color:goud?0xc99a18:0xf2efe6}),q=new THREE.BoxGeometry(.2,.07,.12),q2=new THREE.BoxGeometry(.05,.075,.125);for(let k=0;k<6;k++){const e=new THREE.Mesh(q,m),f=new THREE.Mesh(q2,wt);e.position.set((k%2-.5)*.23,(k>>1)*.075,0);f.position.copy(e.position);g.add(e,f)}const c=K.at(1.7+(i%3)*.6,D.D-.25);g.position.set(c[0],K.y+.63+Math.floor(i/3)*.6,c[1]);g.rotation.y=p.rotation.y;K.g.add(g);K.deel(g)}
      K.blok(-h+.5,1.7,0,.7,.45,1.8,[.16,.2,.26]);K.box(-h+.2,1.7,.45,.14,.5,1.8,[.16,.2,.26]);plant(K,h-.5,.8);K.hang(plaat(bord('Kluis','#20242b','#ffffff',512,160),.9,.28),2.3,D.D-.09,2.65,0)}),
    juwelier:kamer({a:[-124.6,154.85],b:[-118.2,156.75],W:7.6,D:4.6,vloer:tegel('#7a5636','#55391f',true),muur:[.9,.86,.78],punt:[0,2.45],man:[[.6,4.05,3,[[2.62,4.05],[2.62,3],[1.4,2.1]]],[-1.4,2.3,7]]},(K,D,h)=>{
      K.box(0,D.D-.03,.9,D.W,1.9,.04,[.13,.14,.2]);K.hang(plaat(bord('Juwelier Huybrechts','#21243a','#f1dfae'),2.8,.5),0,D.D-.08,2.5,0);
      const goud=new THREE.MeshBasicMaterial({color:0xffd35a}),zilver=new THREE.MeshBasicMaterial({color:0xe9f2f7}),fluweel=new THREE.MeshBasicMaterial({color:0x4a1020}),steen=['#39c6e0','#e0394f','#4fd06a','#ffffff'].map(k=>new THREE.MeshBasicMaterial({color:k})),ring=new THREE.TorusGeometry(.035,.009,6,16),ket=new THREE.TorusGeometry(.09,.008,6,24).rotateX(-.9),st=new THREE.OctahedronGeometry(.02),uur=new THREE.CylinderGeometry(.045,.045,.02,18).rotateX(Math.PI/2-.5);let nr=0;
      const kast=(s,o,w,d)=>{K.blok(s,o,0,w,.85,d,[.28,.17,.1]);K.muur(s,o,w,d,1.3);K.box(s,o,.85,w-.08,.03,d-.08,[.42,.1,.17]);K.glas(s,o,.86,w,.4,d);
        for(let e=0;e<2;e++){const g=new THREE.Group,lang=w>d;for(let i=0;i<9;i++){const t=(i%5-2)*.2,r=(i>4?.12:-.1),m=i>4?new THREE.Mesh(i%2?ket:uur,i%2?goud:zilver):new THREE.Mesh(ring,i%2?zilver:goud);m.position.set(lang?t:r,.06,lang?r:t);g.add(m);const q=new THREE.Mesh(st,steen[(i+e)%4]);q.position.copy(m.position);q.position.y+=i>4?.0:.045;g.add(q)}const k=(e-.5)*(lang?w:d)*.5,c=K.at(s+(lang?k:0),o+(lang?0:k));g.position.set(c[0],K.y+.9,c[1]);g.rotation.y=-Math.atan2(K.at(1,0)[1]-K.at(0,0)[1],K.at(1,0)[0]-K.at(0,0)[0]);K.g.add(g);K.deel(g)}};
      kast(-1.15,3.4,2.1,.6);kast(1.15,3.4,2.1,.6);kast(-h+.45,1.9,.6,2);kast(h-.45,1.9,.6,2);
      // klokken aan de muur
      for(let i=0;i<4;i++){const c=doek(128,128,g=>{g.fillStyle='#21243a';g.fillRect(0,0,128,128);g.fillStyle='#fbf7ea';g.beginPath();g.arc(64,64,56,0,7);g.fill();g.strokeStyle='#c9a24a';g.lineWidth=8;g.stroke();g.strokeStyle='#222';g.lineWidth=5;g.beginPath();g.moveTo(64,64);g.lineTo(64+Math.sin(i*1.7)*26,64-Math.cos(i*1.7)*26);g.moveTo(64,64);g.lineTo(64+Math.sin(i*2.9)*42,64-Math.cos(i*2.9)*42);g.stroke()});K.hang(plaat(c,.42,.42),[-3,-2.2,2.2,3][i],D.D-.08,1.75,0)}
      void fluweel}),
    wapens:kamer({a:[-117.05,157.1],b:[-109.83,159.21],W:6.8,D:6.2,vloer:tegel('#6b5a48','#463a2e',true),muur:[.55,.52,.46],punt:[0,3.7],man:[[0,5.35,8,[[2.2,4.95],[2.5,3.6]]],[-1.5,2.2,4]]},(K,D,h)=>{
      K.box(0,D.D-.03,0,D.W,HO,.04,[.24,.27,.24]);K.hang(plaat(bord('WAPENHANDEL','#1c2126','#f0d27c'),3,.55),0,D.D-.08,2.75,0);
      K.blok(0,4.4,0,3.9,1,.65,[.3,.2,.12]);K.box(0,4.4,1,4.05,.05,.78,[.16,.11,.07]);K.box(1.4,4.45,1.05,.4,.28,.3,[.1,.1,.11]);geweer(K,-.7,4.4,1.17,0);
      for(let i=0;i<6;i++){const r=i>>1,s=(i%2?1:-1)*1.75;K.box(s,D.D-.08,1.02+r*.48,1.5,.03,.06,[.5,.42,.3]);geweer(K,s,D.D-.14,1.14+r*.48,(i+r)%3)}
      for(const k of[-1,1]){K.box(k*(h-.03),2.6,.7,.04,1.9,3.2,[.36,.27,.17]);for(let r=0;r<4;r++)for(const o of[1.8,3.35])geweer(K,k*(h-.1),o,.98+r*.44,(r+(o>2?1:0)+(k>0?1:0))%3,true)}
      for(const[s,o,y]of[[-h+.45,.75,0],[-h+.45,.75,.42],[h-.45,.75,0],[-2.75,5.4,0],[-2.75,5.4,.42],[2.75,5.4,0]]){(y?K.box:K.blok)(s,o,y,.75,.4,.5,[.25,.3,.17]);K.box(s,o-.26,y+.15,.4,.1,.01,[.85,.75,.3])}})};
  // de drie supermarkten; de inrichting staat in super.js
  const beton=(k,v)=>tegel(k,v),wit=[.93,.93,.91];
  R.carrefour=kamer({a:[126.54,-232.08],b:[146.43,-283.02],W:24,D:18,H:4.2,vloer:beton('#d9d8d2','#bdbcb6'),muur:wit,punt:[2.1,3.1],kassiers:2,klanten:7},(K,D,h)=>superInrichting(K,D,h,{naam:'Carrefour',zaad:77,kl:'#0e4a9e',rek:[.86,.87,.88],hout:[.5,.36,.22],kas:[.75,.77,.8]}));
  R.colruyt=kamer({a:[-491.99,-417.64],b:[-498.71,-441.53],W:22,D:22,H:4.4,vloer:beton('#a7a8a6','#96979a'),muur:[.8,.8,.79],punt:[2.1,3.1],kassiers:2,klanten:7},(K,D,h)=>superInrichting(K,D,h,{naam:'Colruyt',zaad:191,kl:'#e87511',rek:[.42,.44,.47],hout:[.4,.41,.43],kas:[.5,.52,.55]}));
  R.bioplanet=kamer({a:[-720.06,-459.73],b:[-696.75,-452.45],W:17,D:13,H:3.9,vloer:tegel('#b08d62','#94734c',true),muur:[.92,.9,.82],punt:[2.1,3.1],kassiers:1,klanten:5},(K,D,h)=>superInrichting(K,D,h,{naam:'Bio-Planet',zaad:43,kl:'#5c8a1e',rek:[.6,.45,.28],hout:[.55,.4,.24],kas:[.6,.45,.28]}));
  for(const k in R)R[k].wat=k;
  let nu=null;
  const flits=()=>{fade.textContent='';fade.style.transition='none';fade.style.opacity=1;void fade.offsetWidth;fade.style.transition='';fade.style.opacity=0};
  function zet(k,aan){k.g.visible=aan;for(const s of k.segs)s.off=!aan;world.kamer=aan?k:null}
  return{R,get in(){return nu},
    erin(k){if(nu)return;nu=k;P.binnen=true;P.shotT=1;zet(k,true);if(performance.now()-k.dT>1e5){k.mens.forEach(thuis);if(k.winkel)k.winkel.vul()}E.md().push(...k.mens);const p=k.at(0,1.5);P.x=p[0];P.z=p[1];P.y=k.y;P.vx=P.vy=P.vz=0;P.air=false;P.yaw=k.yaw;P.pitch=0;flits();nz(.12,.25,900,250)},
    eruit(stil){if(!nu)return;const k=nu;nu=null;P.binnen=false;zet(k,false);k.dT=performance.now();const L=E.md();for(const m of k.mens){const i=L.indexOf(m);if(i>=0)L.splice(i,1);if(!m.dood&&m.vlucht)m.zicht=false}if(stil)return;P.x=k.buiten.x;P.z=k.buiten.z;P.y=world.H(P.x,P.z);P.vx=P.vy=P.vz=0;P.air=false;P.yaw=k.yaw+Math.PI;P.pitch=0;flits();nz(.12,.25,900,250)},
    // sta je op de deurmat, dan ga je naar buiten
    opMat(){if(!nu)return false;const[s,o]=nu.loc(P.x,P.z);return Math.abs(s)<.75&&o<.72},schrik(){if(nu)for(const m of nu.mens)m.bang=9}}}
