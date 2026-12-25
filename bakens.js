// De herkenbare gebouwen: Onze-Lieve-Vrouwekerk en het glazen station, opgebouwd naar foto's (Wikimedia Commons) en de grondplannen.
function landmarks({W,H,k,photoGeo,F,vlagT,scene,add,near,seg,fill,pole,V,hallen}){
  const B=[.375,.25],SL=[10,1,1,3],flat=[-1,1,1,0],stone=[.72,.68,.58],zinc=lin('#8d9396');
  {// ---- kerk: u langs het schip (oost), v dwars (zuid), oorsprong midden in de toren
    const g=W.b[28].g,ca=Math.cos(.0745),sa=Math.sin(.0745),X=(u,v,y)=>[163.1+u*ca-v*sa,g+y,91.1+u*sa+v*ca],n=(u,v)=>[u*ca-v*sa,u*sa+v*ca];
    // fotovlak van a naar b (van links naar rechts gezien van buiten), eventueel herhaald
    const wall=(a,b,y0,y1,t,rep=1)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),N=n((a[1]-b[1])/L,(b[0]-a[0])/L).map(v=>v),q=k[t];for(let i=0;i<rep;i++){const p=j=>[a[0]+(b[0]-a[0])*j/rep,a[1]+(b[1]-a[1])*j/rep],c=p(i),d=p(i+1);photoGeo([X(...c,y0),X(...d,y0),X(...d,y1),X(...c,y1)],[N[0],0,N[1]],[[q[0],q[1]],[q[2],q[1]],[q[2],q[3]],[q[0],q[3]]])}};
    const st=(a,b,y0,y1)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=Math.max(1,Math.round(L/2.8)),ny=Math.max(1,Math.round((y1-y0)/4.2));for(let j=0;j<ny;j++)wall(a,b,y0+(y1-y0)*j/ny,y0+(y1-y0)*(j+1)/ny,'dwarszij',nx)};
    const roof=(...p)=>{const[a,b,c]=p,up=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);if(up<0)p.reverse();for(let i=1;i+1<p.length;i++)F.tri(p[0],p[i],p[i+1],B,B,B,[.62,.64,.7],SL)};
    const gable=(a,b,m,y0,y1)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),N=n((a[1]-b[1])/L,(b[0]-a[0])/L),q=k.dwars,e=q[3]-(q[3]-q[1])*.3;photoGeo([X(...a,y0),X(...b,y0),X(...m,y1)],[N[0],0,N[1]],[[q[0]+(q[2]-q[0])*.03,e],[q[2]-(q[2]-q[0])*.03,e],[q[0]+(q[2]-q[0])*.45,q[3]-(q[3]-q[1])*.015]])};
    const beam=(u,v,y,w,h,d,c)=>{const p=X(u,v,y);F.box(p[0],p[1],p[2],w,h,d,Math.atan2(sa,ca),c,flat)};
    // toren met vier gelijke gevels, tentdak en naald
    const t=3.65,TT=17,c4=[[-t,t],[t,t],[t,-t],[-t,-t]];c4.forEach((a,i)=>{const b=c4[(i+1)%4];wall(a,b,TT-9.4,TT,'toren');st(a,b,-1,TT-9.4)});
    const r1=4.15,r2=2.35,y1=TT-.15,y2=TT+3.1,oct=(r,y)=>Array.from({length:8},(_,i)=>{const a=Math.PI/8+i*Math.PI/4;return X(Math.cos(a)*r,Math.sin(a)*r,y)}),sq=[[-r1,r1],[r1,r1],[r1,-r1],[-r1,-r1]].map(p=>X(...p,y1)),o=oct(r2,y2),top=X(0,0,36.2);
    F.quad(sq[3],sq[2],sq[1],sq[0],B,B,B,B,[.12,.1,.09],flat);sq.forEach((a,i)=>{const b=sq[(i+1)%4];F.quad([a[0],a[1]-.28,a[2]],[b[0],b[1]-.28,b[2]],b,a,B,B,B,B,[.05,.04,.04],flat)});
    {const s=i=>sq[i],O=i=>o[(i+8)%8];roof(s(1),O(1),O(0));roof(s(0),O(3),O(2));roof(s(3),O(5),O(4));roof(s(2),O(7),O(6));roof(s(1),O(2),O(1));roof(s(0),s(1),O(1),O(2));roof(s(3),s(0),O(3),O(4));roof(s(2),s(3),O(5),O(6));roof(s(1),s(2),O(7),O(0))}
    for(let i=0;i<8;i++)F.tri(o[(i+1)%8],o[i],top,B,B,B,i%2?[.55,.57,.63]:[.66,.68,.74],SL);
    {const p=X(0,0,35.8);F.box(...p,.09,2.6,.09,0,[.1,.09,.08],flat);F.box(p[0],p[1]+1.7,p[2],.09,.1,1,0,[.1,.09,.08],flat);F.box(p[0],p[1]+2.5,p[2],.5,.3,.05,0,[.5,.38,.1],flat)}
    if(k.portaal){const q=k.portaal,P=(fu,fv)=>[X(-t-.06,-2.8+5.6*fu,8.27*(1-fv)-.35),[q[0]+(q[2]-q[0])*fu,q[3]-(q[3]-q[1])*fv]],p=[P(.02,1),P(.86,1),P(.86,.34),P(.42,.08),P(.02,.33)];photoGeo(p.map(v=>v[0]),[-ca,0,-sa],p.map(v=>v[1]));
      // kerkhof: hek met gemetste pijlers, open aan het portaal en aan het monument
      const hk=canvas(256,128,c=>{c.fillStyle='#fff';for(let i=0;i<8;i++){const x=i*32+16;c.fillRect(x-2.5,14,5,114);c.beginPath();c.moveTo(x,0);c.lineTo(x+6,13);c.lineTo(x,24);c.lineTo(x-6,13);c.fill()}c.fillRect(0,34,256,5);c.fillRect(0,112,256,5)}),hT=tex(hk);hT.wrapS=THREE.RepeatWrapping;
      const hp=[],hu=[],hi=[],br=[1.05,.8,.68],bs=[.2,.21,.21],K=[0,1,1,5],lijn=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/4.2)),an=Math.atan2(b[1]-a[1],b[0]-a[0]),at=i=>[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n];
        for(let i=0;i<=n;i++){const p=at(i),y=H(...p);F.box(p[0],y-.5,p[1],.52,1.72,.52,an,br,K);F.box(p[0],y+1.22,p[1],.66,.13,.66,an,bs,flat);F.box(p[0],y+1.35,p[1],.46,.16,.46,an,bs,flat);F.box(p[0],y+1.51,p[1],.2,.1,.2,an,bs,flat);
          if(i<n){const r=at(i+1),y2=H(...r),m=[(p[0]+r[0])/2,(p[1]+r[1])/2],v=hp.length/3,w=L/n;F.box(m[0],Math.min(y,y2)-.5,m[1],w,.5+.24+Math.abs(y-y2)/2,.2,an,bs,flat);hp.push(p[0],y+.15,p[1],r[0],y2+.15,r[1],r[0],y2+1.2,r[1],p[0],y+1.2,p[1]);hu.push(0,0,w/1.1,0,w/1.1,1,0,1);hi.push(v,v+1,v+2,v,v+2,v+3)}}
        seg(...a,...b,g-2,g+1.15,0);fill([a,b,[b[0]+.01,b[1]+.01]],.3)};
      const R=[[155.6,87.6],[156.4,79.6],[172,78.2],[203.5,79.4],[205.6,95],[198,106.4],[171.6,103.9]];for(let i=0;i+1<R.length;i++)lijn(R[i],R[i+1]);lijn([155.2,102.4],[155.3,94]);lijn([155.2,102.4],[158.2,103]);
      const hg=new THREE.BufferGeometry;hg.setAttribute('position',new THREE.Float32BufferAttribute(hp,3));hg.setAttribute('uv',new THREE.Float32BufferAttribute(hu,2));hg.setIndex(hi);hg.computeVertexNormals();near(add(hg,new THREE.MeshLambertMaterial({color:0x17191b,alphaMap:hT,alphaTest:.45,side:THREE.DoubleSide}),false,true),190);
      // grafzerken en kruisen
      for(const[x,z,r,s]of[[176,81.4,.1,0],[180.5,81,.05,1],[185,81.5,-.1,2],[191,81,.1,1],[197,83,.2,0],[202,88,1.5,2],[176,101.6,.1,1],[181,102.3,.1,0],[190.5,104.4,.1,2],[159,82.5,.2,0],[164,81.2,0,2]]){const y=H(x,z);if(s===0){F.box(x,y-.2,z,1.9,.4,1,r,bs,flat);F.box(x,y+.2,z,1.5,.5,.7,r,[.15,.155,.155],flat);F.box(x,y+.7,z,1.65,.1,.85,r,bs,flat);fill([[x-.7,z],[x+.7,z],[x,z+.1]],.4)}else if(s===1)F.box(x,y-.2,z,1.9,.27,.9,r,[.17,.175,.18],flat);else{F.box(x,y-.2,z,.6,.45,.35,r,bs,flat);F.box(x,y+.25,z,.18,.95,.15,r,bs,flat);F.box(x,y+.75,z,.62,.18,.15,r,bs,flat)}}
      // oorlogsmonument, naar de foto van Marcel Celis
      {const mx=164.6,mz=101.6,y=H(mx,mz)-.05,a=Math.atan2(sa,ca),dx=ca,dz=sa,fx=-sa,fz=ca,O=(u,f)=>[mx+dx*u+fx*f,mz+dz*u+fz*f],bx=(u,f,yy,w,h,d,c)=>{const p=O(u,f);F.box(p[0],y+yy,p[1],w,h,d,a,c,flat)},w1=[.36,.34,.28],w2=[.45,.43,.36];
        bx(0,-.35,-.4,9.4,.6,1.5,w1);for(const s of[1,-1]){bx(s*2.4,-.55,.2,2.9,1.55,.35,w2);bx(s*2.4,-.55,1.75,3,.12,.45,w1);bx(s*4.2,-.4,.2,1.15,1.15,.75,w1);bx(s*4.2,-.4,1.35,.8,.3,.55,w2);bx(s*3.4,-.55,.2,1.4,.85,.35,w2)}bx(0,-.5,.2,1.9,.95,1,w1);for(let i=0;i<8;i++)bx(0,-.58,1.15+i*.36,1.62-i*.105,.36,.6-i*.02,w2);
        const q=k.monument,Q=(u,v)=>{const p=O((u-.47)*2.1,.02);return[[p[0],y+.2+(1-v)*4.05,p[1]],[q[0]+(q[2]-q[0])*u,q[3]-(q[3]-q[1])*v]]},pt=[Q(.05,.99),Q(.93,.99),Q(.93,.8),Q(.8,.72),Q(.63,.03),Q(.33,.03),Q(.1,.72),Q(.05,.8)];photoGeo(pt.map(v=>v[0]),[fx,0,fz],pt.map(v=>v[1]));
        const c=[O(-4.7,-1),O(4.7,-1),O(4.7,.3),O(-4.7,.3)];c.forEach((p,i)=>seg(...p,...c[(i+1)%4],g-2,g+2,0));fill(c,.35);
        // vlag van Herent
        const m=O(-5.8,.2),my=H(...m);F.box(m[0],my-.2,m[1],.09,7.6,.09,0,[.8,.8,.8],flat);pole(m[0],m[1],.15);const vq=k.vlag,V2=(u,v)=>[[m[0]-u*1.9,my+5.9+v*1.25-u*.12,m[1]+Math.sin(u*5)*.13*u],[u,v]],vp=[],vu=[],vi=[];for(let i=0;i<=8;i++)for(const v of[0,1]){const[p,t]=V2(i/8,v);vp.push(...p);vu.push(vq[0]+(vq[2]-vq[0])*t[0],vq[1]+(vq[3]-vq[1])*t[1]);if(i<8&&!v){const b=i*2;vi.push(b,b+2,b+3,b,b+3,b+1)}}
        const vg=new THREE.BufferGeometry;vg.setAttribute('position',new THREE.Float32BufferAttribute(vp,3));vg.setAttribute('uv',new THREE.Float32BufferAttribute(vu,2));vg.setIndex(vi);vg.computeVertexNormals();near(add(vg,new THREE.MeshLambertMaterial({map:vlagT,side:THREE.DoubleSide}),true,true),260)}}
    // schip, zijbeuken, dwarsbeuk en koor
    const h=4.1,E=10.6,R=16.4,u0=t,ut=22.6,uT=31.8,ue=39,A=7.55,aw=4.9,at=8.1,vt=11.3;
    for(const s of[1,-1]){const o2=(a,b)=>s>0?[a,b]:[b,a],w=(a,b,...r)=>wall(...o2(a,b),...r),z=(a,b,...r)=>st(...o2(a,b),...r);
      w([u0,s*h],[ut,s*h],at-.1,E,'schip',5);w([u0+1,s*A],[ut,s*A],-.4,aw,'zijbeuk',5);z([u0+1,s*A],[ut,s*A],-1.5,-.4);z([uT,s*h],[ue,s*h],-1,E);z([u0-.1,s*h],[u0+1.05,s*h],-1,at);
      roof(X(u0+1,s*(A+.25),aw-.1),X(ut,s*(A+.25),aw-.1),X(ut,s*h,at),X(u0+1,s*h,at));roof(X(u0+1.6*(s>0?1:1),0,R),X(ue,0,R),X(ue,s*(h+.3),E-.15),X(u0-.1,s*(h+.3),E-.15));
      s>0?st([u0+1,s*h],[u0+1,s*A],-1,aw):st([u0+1,s*A],[u0+1,s*h],-1,aw);
      photoGeo([X(u0+1,s*A,aw),X(u0+1,s*h,aw),X(u0+1,s*h,at)],[-ca,0,-sa],[[k.dwarszij[0],k.dwarszij[1]],[k.dwarszij[2],k.dwarszij[1]],[k.dwarszij[2],k.dwarszij[3]]]);
      for(let i=0;i<=5;i++)beam(u0+1.2+i*(ut-u0-1.6)/5,s*(A+.3),-1,.62,aw+.2-(i%5?0:.2),.7,stone);
      beam((u0+ut)/2,s*(h+.32),E-.2,ut-u0,.14,.16,[.2,.09,.06]);beam((u0+1+ut)/2,s*(A+.3),aw-.16,ut-u0-1,.13,.15,[.2,.09,.06]);
      // dwarsbeuk
      const q=k.dwars;{const a=s>0?[ut,s*vt]:[uT,s*vt],b=s>0?[uT,s*vt]:[ut,s*vt],N=n(0,s),e=q[3]-(q[3]-q[1])*.3;photoGeo([X(...a,-.6),X(...b,-.6),X(...b,E),X(...a,E)],[N[0],0,N[1]],[[q[0],q[1]],[q[2],q[1]],[q[2],e],[q[0],e]]);gable(a,b,[(ut+uT)/2,s*vt],E,R)}
      s>0?st([ut,h],[ut,vt],-1,E):st([ut,-vt],[ut,-h],-1,E);s>0?st([uT,vt],[uT,h],-1,E):st([uT,-h],[uT,-vt],-1,E);
      const um=(ut+uT)/2;roof(X(um,0,R),X(um,s*(vt-.05),R),X(ut-.3,s*(vt-.05),E-.15),X(ut-.3,s*h*.95,E-.15));roof(X(um,0,R),X(um,s*(vt-.05),R),X(uT+.3,s*(vt-.05),E-.15),X(uT+.3,s*h*.95,E-.15))}
    st([ue,h],[ue,-h],-1,E);gable([ue,h],[ue,-h],[ue,0],E,R);beam((u0+ue)/2,0,R-.02,ue-u0-1.6,.13,.26,zinc);{const p=X((ut+uT)/2,0,R-.02);F.box(...p,.26,.13,vt*2,Math.atan2(sa,ca),zinc,flat)}
    // sacristie
    st([32.2,9.4],[36,9.4],-1,4.6);st([36,9.4],[36,4],-1,4.6);roof(X(31.8,9.7,4.5),X(36.3,9.7,4.5),X(34,4,7.4));roof(X(36.3,9.7,4.5),X(36.3,4,4.5),X(34,4,7.4))}
  // ---- station: twee glazen hallen naast de sporen
  const gm=new THREE.MeshStandardMaterial({color:0x1f8f8c,transparent:true,opacity:.5,roughness:.06,metalness:.35,side:THREE.DoubleSide,depthWrite:false}),cl=new THREE.MeshStandardMaterial({color:0xa9c4bd,transparent:true,opacity:.32,roughness:.1,metalness:.2,side:THREE.DoubleSide,depthWrite:false});
  gm.userData.glas=cl.userData.glas=true;
  const lt=tex(canvas(1024,256,c=>{c.fillStyle='#fff';c.font='800 235px Overpass,Arial';c.textBaseline='middle';c.textAlign='center';c.fillText('HERENT',512,140,1000)})),nb=tex(canvas(1024,192,c=>{c.fillStyle='#14306e';c.fillRect(0,0,1024,192);c.fillStyle='#fff';c.font='700 92px Overpass,Arial';c.textBaseline='middle';c.fillText('↓  Naar de sporen',60,102)}));
  const hall=(a,b,d,front,mark)=>{ // a→b: voorgevel van links naar rechts, d: diepte naar achteren
    const L=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,nx=-uz,nz=ux,ang=Math.atan2(uz,ux),P=(s,o)=>[a[0]+ux*s-nx*o,a[1]+uz*s-nz*o];let g=-1e9;for(let s=0;s<=L;s+=4)for(const o of[0,d])g=Math.max(g,H(...P(s,o)));
    const G=new Geo,sb=(s,o,y,w,h,q,c)=>{const p=P(s,o);G.box(p[0],g+y,p[1],w,h,q,ang,c,flat)},ST=[.24,.25,.27],DK=[.05,.055,.06],y0=3.5,y1=8.3;
    sb(L/2,d/2,y1,L+.9,.75,d+.9,[.42,.43,.44]);for(let i=0;i<4;i++)sb(L/2,-.46,y1+.1+i*.16,L+.92,.05,.03,[.2,.2,.21]);sb(L/2,0,y0-.22,L+.1,.24,.3,ST);sb(L/2,d,y0-.22,L+.1,.24,.3,ST);sb(0,d/2,y0-.22,.3,.24,d,ST);sb(L,d/2,y0-.22,.3,.24,d,ST);sb(L/2,d/2,-.8,L,.86,d,[.36,.35,.33]);
    const g1=[],pane=(m,s,o,s2,o2,ya,yb)=>{const p=P(s,o),q=P(s2,o2);g1.push([m,p,q,ya,yb])},N=Math.round(L/2.6);
    pane(gm,0,0,L,0,y0,y1);pane(gm,0,d,L,d,y0,y1);pane(gm,0,0,0,d,y0,y1);pane(gm,L,0,L,d,y0,y1);const w=2.2;pane(cl,.3,w,L-.3,w,.9,y0-.2);pane(cl,.3,d-.1,L-.3,d-.1,.9,y0-.2);
    for(let i=0;i<=N;i++){const s=L*i/N;sb(s,0,y0,.06,y1-y0,.1,ST);sb(s,d,y0,.06,y1-y0,.1,ST);if(i%2===0){sb(s,w,0,.1,y0,.1,DK)}if(i%3===0){sb(s,.05,0,.24,y0,.24,ST);const p=P(s,.05);pole(p[0],p[1],.2)}}
    for(let i=1;i<3;i++){sb(0,d*i/3,y0,.1,y1-y0,.06,ST);sb(L,d*i/3,y0,.1,y1-y0,.06,ST)}
    sb(L/2,w,0,L-.4,.9,.16,[.45,.44,.38]);sb(L/2,w,.9,L-.4,.16,.2,DK);sb(L/2,d-.1,0,L-.4,.9,.16,[.45,.44,.38]);
    // roltrap en trap achter het glas
    for(let i=0;i<14;i++)sb(L*.42+i*.75,d*.68,.1+i*.3,.75,.16,1.7,DK);sb(L*.42+5,d*.5,4.3,11,.9,.05,DK);
    near(add(G.geometry(),new THREE.MeshLambertMaterial({vertexColors:true}),true,true),420);
    for(const m of[gm,cl]){const p=[],ix=[];for(const[q,A,Z,ya,yb]of g1)if(q===m){const k=p.length/3;p.push(A[0],g+ya,A[1],Z[0],g+ya,Z[1],Z[0],g+yb,Z[1],A[0],g+yb,A[1]);ix.push(k,k+1,k+2,k,k+2,k+3)}const q=new THREE.BufferGeometry;q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));q.setIndex(ix);q.computeVertexNormals();near(add(q,m,false,false),420)}
    const sign=(t,s,o,y,w,h)=>{const e=new THREE.PlaneGeometry(w,h),p=P(s,o),m=new THREE.Mesh(e,new THREE.MeshBasicMaterial({map:t,transparent:true,side:THREE.FrontSide,color:0xd8d8dc}));m.position.set(p[0],g+y,p[1]);m.rotation.y=Math.atan2(nx,nz);m.updateMatrix();m.matrixAutoUpdate=false;scene.add(m)};
    sign(lt,mark,-.14,y0+1.5,8.4,2.1);sign(nb,mark-4,.3,y0-.62,2.6,.5);sign(nb,L*.6,.3,y0-.62,2.6,.5);
    hallen.push({k:4,g,h:9.05,p:[P(0,0),P(L,0),P(L,d),P(0,d)].flat(),v:{lay:15,tint:[.5,.5,.5],seed:4}});
    const c=[P(0,w),P(L,w),P(L,d),P(0,d)];c.forEach((p,i)=>seg(...p,...c[(i+1)%4],g-2,g+y1,1));fill(c,.35)};
  hall([181.7,458.6],[125.3,465.5],6.3,1,8.5);hall([155.7,505.2],[221.2,497.1],6.2,1,57);
}
