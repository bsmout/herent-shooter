// De drie plaatsen in het westen en zuiden: Sportcentrum Bart Swings, het gemeentehuis (De Kouter) en de velden van KFC Herent aan De Kempen.
// Naar de luchtfoto, de OpenStreetMap-grondplannen en vrije foto's op Panoramax. Wordt aangeroepen tijdens de opbouw in world.js.
function plekken({W,H,chunk,scene,add,near,seg,fill,pole}){
  const flat=[-1,1,1,0],B=(x,y,z,w,h,d,r,c,a=flat)=>chunk(x,z)[0].box(x,y,z,w,h,d,r,c,a),V3=THREE.Vector3;
  const bord=(t,x,y,z,w,h,rot,o={})=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:t,emissiveMap:t,emissive:0x55585e,alphaTest:o.at||0,side:o.ds?THREE.DoubleSide:THREE.FrontSide}));m.position.set(x,y,z);m.rotation.y=rot;m.updateMatrix();m.matrixAutoUpdate=false;scene.add(m);m.geometry.computeBoundingSphere();return m};
  const letters=(t,kl,w=1024,h=160,f='900 150px "Arial Black",Overpass,Arial')=>tex(canvas(w,h,c=>{c.fillStyle=kl;c.font=f;c.textAlign='center';c.textBaseline='middle';c.fillText(t,w/2,h/2+8,w-20)}));
  const by={};for(const b of W.b)if(b.plek)by[b.plek]=b;
  { // ---- Bart Swings: luifel op kolommen met de naam erbovenop, medaille aan de hoek
    const g=by.cafe.g,a=[-296,625.4],b=[-265.7,619.9],c=[-268.2,600.2],L=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,an=Math.atan2(uz,ux),beton=[.4,.4,.385],p=(s,d)=>[a[0]+ux*s+uz*d,a[1]+uz*s-ux*d];
    {const m=p(L/2,10.3);B(m[0],g+3.9,m[1],L,1.15,20.6,an,beton)}
    for(let i=0;i<=5;i++){const q=p(.6+i*(L-1.2)/5,.5);B(q[0],g-.6,q[1],.42,4.6,.42,an,beton);pole(q[0],q[1],.3)}for(const d of[7,13.5]){const q=p(L-.6,d);B(q[0],g-.6,q[1],.42,4.6,.42,an,beton);pole(q[0],q[1],.3)}
    const vl=(t,s,y,w,h)=>{const q=p(s,-.08);bord(t,q[0],g+y,q[1],w,h,-an,{at:.5,ds:1})};
    vl(letters('BART SWINGS','#26282b'),L*.52,5.75,15.5,1.75);vl(letters('S P O R T C E N T R U M','#fbfbf8',1024,90,'700 74px Overpass,Arial'),L*.52,4.45,11,.72);
    // medaille met lint
    const q=p(L-.6,.18),md=tex(canvas(256,512,c=>{c.fillStyle='#8a3a22';c.beginPath();c.moveTo(70,0);c.lineTo(110,0);c.lineTo(150,280);c.lineTo(110,280);c.fill();c.fillStyle='#a34a2c';c.beginPath();c.moveTo(186,0);c.lineTo(146,0);c.lineTo(106,280);c.lineTo(146,280);c.fill();for(const[r,k]of[[116,'#a89a70'],[108,'#d8ca9c'],[86,'#b3a57a'],[80,'#e2d6ac'],[52,'#b9ab80'],[47,'#ddd0a4']]){c.fillStyle=k;c.beginPath();c.arc(128,384,r,0,7);c.fill()}}));
    bord(md,q[0],g+3.05,q[1],1.05,2.1,-an,{at:.5,ds:1});
    // terras
    const wit=[.82,.82,.8],zw=[.05,.05,.055];for(let i=0;i<5;i++){const t=p(4+i*5,2.6),y=H(...t);if(i%2){B(t[0],y+.72,t[1],1.5,.05,.8,an,zw);B(t[0],y-.1,t[1],.1,.84,.1,an,zw);for(const s of[-1,1])for(const d of[-.65,.65]){const k=p(4+i*5+s*.45,2.6+d);B(k[0],y+.42,k[1],.42,.05,.42,an,zw);B(k[0],y,k[1],.06,.44,.06,an,zw);B(k[0]+uz*d*.25,y+.45,k[1]-ux*d*.25,.42,.4,.04,an,zw)}}else{B(t[0],y+1,t[1],1.4,.08,.7,an,wit);for(const s of[-.55,.55]){const k=p(4+i*5+s,2.6);B(k[0],y-.1,k[1],.08,1.12,.5,an,wit)}}pole(t[0],t[1],.55)}
    // skatepark: hellingen en een wip
    for(const[x,z,r,w]of[[-386,590,.1,7],[-383,614,3.2,7],[-366,600,1.6,6]]){const y=H(x,z)-.3,C=Math.cos(r),S=Math.sin(r),F=chunk(x,z)[0],k=(i,j,h)=>[x+i*C-j*S,y+h,z+i*S+j*C],gr=[.5,.5,.5],q=[.375,.25];for(let i=0;i<4;i++){const h=t=>.3+1.7*t*t;F.quad(k(-w/2,2-i,h(i/4)),k(w/2,2-i,h(i/4)),k(w/2,1-i,h((i+1)/4)),k(-w/2,1-i,h((i+1)/4)),q,q,q,q,gr,flat);for(const s of[-1,1]){const A=[k(s*w/2,2-i,-.3),k(s*w/2,1-i,-.3),k(s*w/2,1-i,h((i+1)/4)),k(s*w/2,2-i,h(i/4))];s>0?F.quad(...A,q,q,q,q,gr,flat):F.quad(A[1],A[0],A[3],A[2],q,q,q,q,gr,flat)}}B(...k(0,-2.6,-.3),w,2.3,1.2,r,gr);const h=[k(-w/2,-.4,0),k(w/2,-.4,0),k(w/2,-3.2,0),k(-w/2,-3.2,0)];h.forEach((p,i)=>{const n=h[(i+1)%4];seg(p[0],p[2],n[0],n[2],y-2,y+2,0)});fill(h.map(p=>[p[0],p[2]]),.3)}
  }
  { // ---- gemeentehuis: grijze panelen met daarop zwarte, geribde volumes
    const g=by.gemeente.g,an=Math.atan2(7,79.6),C=Math.cos(an),S=Math.sin(an),o=[47.1,574.4],zw=[.045,.047,.05],rib=[.1,.103,.11],P=(u,v)=>{const x=60.9+u*C+v*S*0,z=0;return[x,z]};
    // vleugels: midden en richting, x langs de straat; de lange as loopt van noord naar zuid
    const wing=(x0,x1,z0,z1,y0,y1)=>{const cx=(x0+x1)/2,cz=(z0+z1)/2,w=x1-x0,d=z1-z0,F=chunk(cx,cz)[0],at=(i,k,y)=>[cx+i*C-k*S,g+y,cz+i*S+k*C];B(cx,g+y0,cz,w,y1-y0,d,an,zw);
      const kant=(L,D,f)=>{const n=Math.round(L/.55);for(let i=0;i<=n;i++){const s=-L/2+L*i/n;for(const e of[-1,1]){const[u,k]=f(s,e*(D/2+.04)),q=at(u,k,0);B(q[0],g+y0,q[2],.09,y1-y0,.09,an,rib)}}};kant(w,d,(s,e)=>[s,e]);kant(d,w,(s,e)=>[e,s]);
      // ramen in het zwarte vlak, noord en zuid
      const glas=[2,.03],G=[.16,.2,.25];for(const e of[-1,1])for(let y=y0+.9;y+1.9<y1;y+=3.5){const n=Math.max(1,Math.round(w/4.5));for(let i=0;i<n;i++){const s=-w/2+(i+.5)*w/n,q=at(s,e*(d/2+.07),0);B(q[0],g+y,q[2],w/n*.55,1.8,.1,an,G);B(q[0],g+y-.08,q[2],w/n*.6,.08,.2,an,[.5,.5,.5])}}
      for(const p of[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]]){void p}};
    wing(62.5,74.5,540.6,572,4.1,15.1);wing(88.5,104,541.6,575.4,4.1,15.1);wing(118,128.4,545.8,578,4.1,15.1);
    // glazen middendeel met spijlen en de ingang
    const q0=[104.5,543.1],q1=[117.4,544.1],L=Math.hypot(q1[0]-q0[0],q1[1]-q0[1]),a2=Math.atan2(q1[1]-q0[1],q1[0]-q0[0]);for(let i=0;i<=12;i++){const t=i/12;B(q0[0]+(q1[0]-q0[0])*t,g,q0[1]+(q1[1]-q0[1])*t-.1,.1,11.2,.16,a2,rib)}
    B(111,g+3.2,542.2,11,.28,3,a2,zw);
    bord(letters('GEMEENTE HERENT','#17191c',1024,110,'800 92px Overpass,Arial'),97.75,g+15.75,541.75,13,1.4,Math.PI-an,{at:.4,ds:1});
    bord(tex(canvas(512,128,c=>{c.fillStyle='#f4f4f2';c.fillRect(0,0,512,128);c.fillStyle='#1c2a3a';c.font='800 58px Overpass,Arial';c.textAlign='center';c.fillText('De Kouter',256,58);c.font='600 34px Overpass,Arial';c.fillText('Het Huis van de Gemeente',256,104)})),111,g+3.95,541.9,4.6,1.15,Math.PI-a2);
    // zwart beeld op het plein
    {const x=104,z=531,y=H(x,z);for(const[dx,yy,dz,w,h,d,r]of[[0,-.2,0,.7,1.6,.7,.3],[.2,1.2,.1,1.7,.7,.7,.9],[-.4,1.8,0,.7,1.5,.7,.2],[.5,1.8,-.1,.65,1,.65,1.2],[0,3.1,.1,1.6,.55,.6,2.3],[.55,3.5,0,.5,1,.5,.5]])B(x+dx,y+yy,z+dz,w,h,d,r,[.03,.03,.033]);fill([[x-.6,z-.6],[x+.6,z-.6],[x+.6,z+.6],[x-.6,z+.6]],.3);pole(x,z,.8)}
    for(const x of[134,137,140]){const z=536,y=H(x,z);B(x,y-.2,z,.1,8,.1,0,[.8,.8,.8]);pole(x,z,.15)}
    ['#111111,#f2c500,#d21f2b','#f2c500,#f2c500,#f2c500','#17499e,#17499e,#17499e'].forEach((k,i)=>{const c3=k.split(','),x=134+i*3;bord(tex(canvas(96,64,c=>{c3.forEach((f,j)=>{c.fillStyle=f;c.fillRect(j*32,0,32,64)});if(i===1){c.fillStyle='#111';c.font='700 46px serif';c.textAlign='center';c.fillText('♌',48,48)}if(i===2){c.fillStyle='#ffd400';for(let s=0;s<12;s++)c.fillRect(46+Math.cos(s*.5236)*20,30+Math.sin(s*.5236)*20,4,4)}})),x+1.05,H(x,536)+6.9,536,2,1.35,0,{ds:1})});
  }
  { // ---- KFC Herent: vier velden met lijnen, doelen, lichtmasten en reclameborden
    const lp=[],li=[],wit=[.86,.86,.86],net=tex(canvas(128,128,c=>{c.strokeStyle='#fff';c.lineWidth=5;for(let i=0;i<=8;i++){c.beginPath();c.moveTo(i*16,0);c.lineTo(i*16,128);c.moveTo(0,i*16);c.lineTo(128,i*16);c.stroke()}}));net.wrapS=net.wrapT=THREE.RepeatWrapping;const np=[],nu=[],ni=[];
    const lijn=(a,b,w=.13)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/2)),nx=-(b[1]-a[1])/L*w/2,nz=(b[0]-a[0])/L*w/2,k=lp.length/3;for(let i=0;i<=n;i++){const x=a[0]+(b[0]-a[0])*i/n,z=a[1]+(b[1]-a[1])*i/n;lp.push(x-nx,H(x-nx,z-nz)+.045,z-nz,x+nx,H(x+nx,z+nz)+.045,z+nz);if(i<n){const q=k+i*2;li.push(q,q+1,q+2,q+1,q+3,q+2)}}};
    const veld=(P,groot)=>{let[a,b,c,d]=P;if(Math.hypot(b[0]-a[0],b[1]-a[1])<Math.hypot(c[0]-b[0],c[1]-b[1]))[a,b,c,d]=[b,c,d,a]; // a→b is de lange kant
      const L=Math.hypot(b[0]-a[0],b[1]-a[1]),D=Math.hypot(d[0]-a[0],d[1]-a[1]),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,vx=(d[0]-a[0])/D,vz=(d[1]-a[1])/D,m=groot?2.5:2,l=L/2-m,w=D/2-m,cx=(a[0]+c[0])/2,cz=(a[1]+c[1])/2,Q=(u,v)=>[cx+ux*u+vx*v,cz+uz*u+vz*v],ln=(u,v,U,V)=>lijn(Q(u,v),Q(U,V)),an=Math.atan2(uz,ux),k=Math.min(1,l/50);
      ln(-l,-w,l,-w);ln(-l,w,l,w);ln(-l,-w,-l,w);ln(l,-w,l,w);ln(0,-w,0,w);const R=9.15*k;for(let i=0;i<32;i++){const t=i*Math.PI/16,q=t+Math.PI/16;ln(Math.cos(t)*R,Math.sin(t)*R,Math.cos(q)*R,Math.sin(q)*R)}
      for(const s of[-1,1]){for(const[p,q]of[[16.5,20.15],[5.5,9.16]]){const e=s*(l-p*k),f=q*k;ln(s*l,-f,e,-f);ln(s*l,f,e,f);ln(e,-f,e,f)}{const o=Q(s*(l-11*k),0);lijn([o[0]-.12,o[1]],[o[0]+.12,o[1]],.24)}
        const gw=groot?3.66:k>.8?3.66:2.5,gh=groot?2.44:k>.8?2.44:2;for(const e of[-1,1]){const o=Q(s*l,e*gw),y=H(...o);B(o[0],y-.2,o[1],.12,gh+.2,.12,an,wit);pole(o[0],o[1],.12);const r=Q(s*(l+1.7),e*gw),y2=H(...r);B(r[0],y2-.1,r[1],.06,gh*.75,.06,an,wit)}
        const o=Q(s*l,0),y=H(...o);B(o[0],y+gh-.06,o[1],.12,.12,gw*2+.12,an,wit);
        const N=(p,q,h1,h2,rep)=>{const v=np.length/3,A=(t,h)=>{const e=Q(...t);np.push(e[0],H(...e)+h,e[1])};A(p,h1[0]);A(q,h1[1]);A(q,h2[1]);A(p,h2[0]);nu.push(0,0,rep,0,rep,2,0,2);ni.push(v,v+1,v+2,v,v+2,v+3)};const I=s*l,U=s*(l+1.7);
        N([U,-gw],[U,gw],[0,0],[gh*.7,gh*.7],6);N([I,-gw],[I,gw],[gh,gh],[gh,gh],6);{const v=np.length/3,A=(u,e,h)=>{const q=Q(u,e);np.push(q[0],H(...q)+h,q[1])};A(I,-gw,gh);A(I,gw,gh);A(U,gw,gh*.7);A(U,-gw,gh*.7);nu.push(0,0,6,0,6,1.5,0,1.5);ni.push(v,v+1,v+2,v,v+2,v+3)}for(const e of[-1,1])N([I,e*gw],[U,e*gw],[0,0],[gh,gh*.7],1.5)}
      for(const[e,f]of[[-l,-w],[-l,w],[l,-w],[l,w]]){const o=Q(e,f);B(o[0],H(...o),o[1],.04,1.5,.04,an,[.9,.75,.05])}
      if(!groot)return;
      // lichtmasten
      for(const e of[-1,1])for(const u of[-.62,.62]){const o=Q(u*l,e*(w+4.2)),y=H(...o);B(o[0],y-.5,o[1],.26,17.5,.26,an,[.5,.52,.54]);pole(o[0],o[1],.25);B(o[0],y+16.6,o[1],2.6,.12,.2,an,[.4,.42,.44]);for(const t of[-1,0,1]){const q=Q(u*l+t,e*(w+3.9));B(q[0],y+16.3,q[1],.6,.45,.3,an,[.85,.86,.84])}}
      // leuning met borden rond het hoofdveld
      const rk=[['KFC HERENT','#0d4a2c','#fff'],['HERENT 3020','#123a7a','#ffd84a'],['HUP HERENT!','#f3f3ef','#0d4a2c'],['DE KEMPEN','#7a1620','#fff']].map(([t,a,k])=>tex(canvas(512,128,c=>{c.fillStyle=a;c.fillRect(0,0,512,128);c.fillStyle=k;c.font='800 70px Overpass,Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(t,256,68,480)})));
      const mats=rk.map(t=>new THREE.MeshLambertMaterial({map:t,emissiveMap:t,emissive:0x33363a,side:THREE.FrontSide})),bd=mats.map(()=>({p:[],u:[],i:[]}));let nr=0;
      const rand=[[-l-2.2,-w-2.2],[l+2.2,-w-2.2],[l+2.2,w+2.2],[-l-2.2,w+2.2]];
      rand.forEach((p,j)=>{const q=rand[(j+1)%4],LL=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.round(LL/4.2);for(let i=0;i<n;i++){const t=i/n,t2=(i+1)/n,A=Q(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t),E=Q(p[0]+(q[0]-p[0])*t2,p[1]+(q[1]-p[1])*t2),ya=H(...A),ye=H(...E),r=Math.atan2(E[1]-A[1],E[0]-A[0]),mx=(A[0]+E[0])/2,mz=(A[1]+E[1])/2;
          if(j%2===0&&Math.abs(i-n/2)<1.1)continue; // doorgang
          B(A[0],ya-.3,A[1],.07,1.4,.07,r,[.5,.52,.54]);B(mx,(ya+ye)/2+1.06,mz,4.2,.06,.06,r,[.6,.62,.64]);const o=bd[nr++%4],inx=-(E[1]-A[1])/4.2*.05,inz=(E[0]-A[0])/4.2*.05;for(const s of[1,-1]){const v=o.p.length/3,[X,Y]=s>0?[A,E]:[E,A],[y0,y1]=s>0?[ya,ye]:[ye,ya];o.p.push(X[0]+inx*s,y0+.08,X[1]+inz*s,Y[0]+inx*s,y1+.08,Y[1]+inz*s,Y[0]+inx*s,y1+1.02,Y[1]+inz*s,X[0]+inx*s,y0+1.02,X[1]+inz*s);o.u.push(0,0,1,0,1,1,0,1);o.i.push(v,v+1,v+2,v,v+2,v+3)}
          seg(A[0],A[1],E[0],E[1],ya-2,ya+1.1,0);fill([A,E,[E[0]+.01,E[1]+.01]],.3)}});
      bd.forEach((o,i)=>{const e=new THREE.BufferGeometry;e.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));e.setAttribute('uv',new THREE.Float32BufferAttribute(o.u,2));e.setIndex(o.i);e.computeVertexNormals();near(add(e,mats[i],false,true),260)});
      // dug-outs aan de kant van het clubhuis
      const zij=Math.hypot(...Q(0,-w).map((c,i)=>c-[-775,-300][i]))<Math.hypot(...Q(0,w).map((c,i)=>c-[-775,-300][i]))?-1:1;for(const u of[-14,14]){const o=Q(u,zij*(w+1)),y=H(...o);const bk=Q(u,zij*(w+1.7));B(o[0],y+2,o[1],5,.08,1.5,an,[.25,.28,.3]);B(bk[0],y-.1,bk[1],5,2.1,.08,an,[.3,.34,.36]);B(o[0],y+.4,o[1],4.6,.08,.45,an,[.05,.28,.15]);seg(...Q(u-2.5,zij*(w+1.7)),...Q(u+2.5,zij*(w+1.7)),y-2,y+2,0)}
    };
    veld([[-763.4,-320.5],[-735.4,-218],[-670.5,-235.7],[-698.4,-338.1]],true);veld([[-756.2,-201],[-741.6,-148.9],[-653.8,-173.4],[-668.4,-225.6]]);veld([[-818.2,-374.9],[-803.4,-331.2],[-888.3,-302.4],[-903.1,-346.1]]);veld([[-898.6,-291.1],[-803.3,-323.4],[-784.1,-266.7],[-879.4,-234.4]]);
    const mk=(p,ix,m,uv)=>{const e=new THREE.BufferGeometry;e.setAttribute('position',new THREE.Float32BufferAttribute(p,3));if(uv)e.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));e.setIndex(ix);e.computeVertexNormals();near(add(e,m,false,true),200)};
    const lm=new THREE.MeshLambertMaterial({color:0xd8d8d4,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});mk(lp,li,lm);mk(np,ni,new THREE.MeshLambertMaterial({color:0xe8e8e8,alphaMap:net,alphaTest:.4,side:THREE.DoubleSide}),nu);
    // naam op het clubhuis, kant van de parking
    const b=by.kfc,a=b.r[0]*Math.PI/180,p=[b.p[0],b.p[1]];void p;const P=[];for(let i=0;i<b.p.length;i+=2)P.push([b.p[i],b.p[i+1]]);
    const kfc=tex(canvas(1024,256,c=>{c.fillStyle='#0d4a2c';c.fillRect(0,0,1024,256);c.strokeStyle='#fff';c.lineWidth=10;c.strokeRect(12,12,1000,232);c.fillStyle='#fff';c.font='900 150px "Arial Black",Overpass,Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('KFC HERENT',512,138,940)}));
    const zet=(A,E,y,w)=>{const L=Math.hypot(E[0]-A[0],E[1]-A[1]),nx=-(E[1]-A[1])/L,nz=(E[0]-A[0])/L;bord(kfc,(A[0]+E[0])/2+nx*.12,b.g+y,(A[1]+E[1])/2+nz*.12,w,w/4,Math.atan2(nx,nz))};
    let ar=0;P.forEach((p,i)=>{const q=P[(i+1)%P.length];ar+=p[0]*q[1]-q[0]*p[1]});if(ar>0)P.reverse();const Z=P.map((p,i)=>[p,P[(i+1)%P.length]]).map(e=>[...e,Math.hypot(e[1][0]-e[0][0],e[1][1]-e[0][1])]).sort((a,b)=>b[2]-a[2]);for(const e of Z.slice(0,2))zet(e[0],e[1],4.6,8);
// aan de parkeerkant hangt de echte gevelfoto met de clubbanner
  }
}
