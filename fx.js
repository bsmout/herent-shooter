// Effecten: ontploffende auto's, wegvliegende kliko's, sneuvelend glas, rook, vuur, schroeiplekken en kogelgaten.
// E geeft toegang tot het spel: speler, wereld, geluid en deeltjes.
function initFx(E){
  const{P,world,scene,cam,REN,burst,SPARK,cc,nz,tone,boom}=E;
  const M4=THREE.Matrix4,R=Math.random,cars=world.cars,bins=world.bins,panes=world.panes,far=(x,z)=>Math.hypot(x-P.x,z-P.z);
  for(const o of[...cars,...bins,...panes]){o.base=o.parts.map(([m,i])=>{const b=new M4;m.getMatrixAt(i,b);return b});o.col=o.parts.map(([m,i])=>{if(!m.instanceColor)return null;const c=new THREE.Color;m.getColorAt(i,c);return c})}
  // ---- rook en vuur: zachte vlekken; g = gloed (1 = licht, 0 = dekkend)
  const later=[];const N=1500,S=[],pos=new Float32Array(N*3),col=new Float32Array(N*4),dat=new Float32Array(N*4),geo=new THREE.BufferGeometry,at=(n,a,k)=>geo.setAttribute(n,new THREE.BufferAttribute(a,k).setUsage(THREE.DynamicDrawUsage));at('position',pos,3);at('c',col,4);at('d',dat,4);for(let i=0;i<N;i++)S.push({l:0});let si=0;
  // wolkige ruis, naadloos herhalend: geeft rook zijn krullen en vuur zijn tongen
  const ruis=(()=>{const n=128,d=new Uint8Array(n*n*4),L=[4,8,16,32].map(k=>[k,Float32Array.from({length:k*k},R)]);for(let y=0;y<n;y++)for(let x=0;x<n;x++){let v=0,w=.54;for(const[k,g]of L){const a=x/n*k,b=y/n*k,i=a|0,j=b|0,u=a-i,q=b-j,s=u*u*(3-2*u),t=q*q*(3-2*q),G=(p,r)=>g[(r%k)*k+p%k];v+=w*((G(i,j)*(1-s)+G(i+1,j)*s)*(1-t)+(G(i,j+1)*(1-s)+G(i+1,j+1)*s)*t);w*=.5}const c=Math.max(0,Math.min(255,(v-.2)*1.65*255));d.set([c,c,c,255],(y*n+x)*4)}const t=new THREE.DataTexture(d,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t})();
  const mat=new THREE.ShaderMaterial({uniforms:{h:{value:800},nk:{value:0},tx:{value:ruis},zon:{value:new THREE.Vector3(0,1,0)}},transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
    // d = grootte, gloed, zaad, leeftijd (0..1)
    vertexShader:'attribute vec4 c;attribute vec4 d;varying vec4 k;varying vec4 g;uniform float h;void main(){k=c;g=vec4(d.x,d.y,d.z,d.w);vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;if(d.x>.3){float vz=min(p.z+min(d.x*1.5,2.6),-.4);vec4 q=projectionMatrix*vec4(p.xy,vz,1.);gl_Position.z=q.z/q.w*gl_Position.w;}gl_PointSize=min(d.x*1.16*h/max(.3,-p.z),760.);k.a*=smoothstep(.25,1.6,-p.z);}',
    fragmentShader:`uniform float nk;uniform sampler2D tx;uniform vec3 zon;varying vec4 k;varying vec4 g;
    void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.||k.a<.004)discard;
      if(g.x<.3){float a=k.a*pow(1.-r,1.3);gl_FragColor=vec4(k.rgb*a*(1.-.88*nk*(1.-g.y)),a*(1.-g.y));return;}
      float vuur=smoothstep(.45,.75,g.y),t=g.w,an=(1.-vuur)*(g.z*6.28+t*(g.z-.5)*2.2),C=cos(an),S=sin(an);vec2 p=mat2(C,S,-S,C)*q,o=vec2(g.z*7.13,g.z*3.71);
      float n=texture2D(tx,p*.21+o+vec2(0.,vuur*t*.55)).r,f=texture2D(tx,p*.52-o.yx+vec2(t*.05,vuur*t*1.1)).r,m=n*.62+f*.38;
      // rand rafelt uit naarmate de wolk ouder wordt
      float b=(1.-r)*1.25+(m-.5)*1.15-t*.34,a=smoothstep(.12,.82,b)*k.a*1.12;if(a<.004)discard;
      vec3 nr=normalize(vec3(p.x+(n-f)*.7,-p.y+(f-.5)*.7,.55+sqrt(1.-r)*.6));nr.xy=mat2(C,S,-S,C)*nr.xy;
      float l=clamp(dot(nr,zon)*.5+.5,0.,1.);vec3 rook=(k.rgb*(.55+l*.85)+vec3(.05,.045,.04)*l*l*(1.-t*.5))*(.72+m*.55);
      float heet=clamp(b*1.05-.12-t*.45+(f-.5)*.5,0.,1.);vec3 vlam=mix(k.rgb*vec3(.85,.3,.12),k.rgb,smoothstep(.1,.42,heet));vlam=mix(vlam,vec3(1.,.9,.62),smoothstep(.55,1.,heet)*.85);
      vec3 kl=mix(rook*(1.-.88*nk),vlam,vuur);gl_FragColor=vec4(kl*a,a*(1.-g.y*(1.-.25*vuur)));}`});
  const pts=new THREE.Points(geo,mat);pts.frustumCulled=false;pts.renderOrder=5;scene.add(pts);
  const puff=(x,y,z,o)=>{const p=S[si];si=(si+1)%N;Object.assign(p,{x,y,z,vx:0,vy:1,vz:0,s:1,e:1.6,a:.5,r:.1,G:.1,b:.1,g:0,l:1,dr:0,zw:0,z0:R()},o);p.L=p.l};
  const smoke=(x,y,z,k=1,dark=.07)=>puff(x+(R()-.5)*.6*k,y,z+(R()-.5)*.6*k,{vx:.5+R()*.5,vy:1.3+R()*1.2,vz:R()*.4,s:.7*k,e:3.4*k,a:.42,r:dark,G:dark,b:dark*1.08,l:2+R()*1.6});
  const flame=(x,y,z,k=1)=>puff(x+(R()-.5)*k,y,z+(R()-.5)*k,{vx:.2,vy:1.6+R()*1.8,s:.9*k,e:-.6*k,a:.85,r:1,G:.36+R()*.25,b:.06,g:.85,l:.35+R()*.35});
  const ball=(x,y,z,k)=>{for(let i=0;i<12*k;i++){const a=R()*6.28,u=R(),v=(2.4+R()*5.5)*k,c=Math.cos(a)*v,q=Math.sin(a)*v;puff(x,y+.3,z,{vx:c,vy:u*v+1.4,vz:q,s:1.2*k,e:3.1*k,a:.95,r:1,G:.44+R()*.3,b:.1,g:.8,l:.4+R()*.45,dr:4.2});
      // dezelfde wolk koelt af tot rook
      if(i%2===0)later.push([.2+R()*.16,()=>puff(x+c*.2,y+.6+u*v*.2,z+q*.2,{vx:c*.35,vy:1.6+u*2.4*k,vz:q*.35,s:2.2*k,e:3.6*k,a:.66,r:.085,G:.07,b:.06,l:1.9+R()*2.2,dr:1.3})])}
    for(let i=0;i<4*k;i++){const a=R()*6.28,v=(1+R()*2.6)*k;puff(x,y+.5,z,{vx:Math.cos(a)*v,vy:1.5+R()*3*k,vz:Math.sin(a)*v,s:1.3*k,e:4*k,a:.6,r:.06,G:.05,b:.047,l:1.8+R()*2.2,dr:1.5})}};
  // ---- vonken: gloeiende strepen die vallen en stuiteren
  const NV=420,VK=Array.from({length:NV},()=>({l:0})),vp=new Float32Array(NV*6),vc=new Float32Array(NV*6),vg=new THREE.BufferGeometry;vg.setAttribute('position',new THREE.BufferAttribute(vp,3).setUsage(THREE.DynamicDrawUsage));vg.setAttribute('color',new THREE.BufferAttribute(vc,3).setUsage(THREE.DynamicDrawUsage));const vl=new THREE.LineSegments(vg,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));vl.frustumCulled=false;vl.renderOrder=6;scene.add(vl);let vi=0,vlive=0;
  const vonk=(x,y,z,n,v,o={})=>{for(let i=0;i<n;i++){const a=R()*6.28,u=R()*2-1,w=Math.sqrt(1-u*u),q=v*(.35+R()*.65),p=VK[vi];vi=(vi+1)%NV;p.x=x;p.y=y;p.z=z;p.vx=Math.cos(a)*w*q+(o.nx||0)*v*.7;p.vy=(o.nx===undefined?Math.abs(u):u)*q+(o.up??v*.25)+(o.ny||0)*v*.7;p.vz=Math.sin(a)*w*q+(o.nz||0)*v*.7;p.l=p.L=(o.l||.9)*(.4+R()*.8);p.k=o.k||1}vlive=1};
  const vonkStap=dt=>{vl.visible=!!vlive;if(!vlive)return;vlive=0;for(let i=0;i<NV;i++){const p=VK[i],k=i*6;if(p.l<=0){if(vc[k]||vc[k+3])vc.fill(0,k,k+6);continue}vlive=1;p.l-=dt;p.vy-=11*dt;const f=Math.exp(-dt*.9);p.vx*=f;p.vz*=f;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.vy<0){const g=world.H(p.x,p.z,p.y)+.03;if(p.y<g){p.y=g;p.vy*=-.38;p.vx*=.6;p.vz*=.6}}const t=.035;vp[k]=p.x;vp[k+1]=p.y;vp[k+2]=p.z;vp[k+3]=p.x-p.vx*t;vp[k+4]=p.y-p.vy*t;vp[k+5]=p.z-p.vz*t;const u=Math.max(0,p.l/p.L)*p.k;vc[k]=1.6*u;vc[k+1]=(.35+.85*u)*u;vc[k+2]=.5*u*u*u;vc[k+3]=.5*u;vc[k+4]=.14*u;vc[k+5]=0}vg.attributes.position.needsUpdate=vg.attributes.color.needsUpdate=true};
  // ---- lichtgloed en drukgolf rond een ontploffing
  const gT=tex(canvas(128,128,c=>{const q=c.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,236,200,1)');q.addColorStop(.18,'rgba(255,190,110,.62)');q.addColorStop(.45,'rgba(255,120,40,.2)');q.addColorStop(1,'rgba(255,80,10,0)');c.fillStyle=q;c.fillRect(0,0,128,128)}));
  const GL=[0,1,2,3].map(()=>{const o=new THREE.Sprite(new THREE.SpriteMaterial({map:gT,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,depthTest:false,opacity:0}));o.visible=false;o.renderOrder=7;scene.add(o);return{o,t:1,k:1}});let gi_=0;
  const DM=[0,1].map(()=>{const m=new THREE.Mesh(new THREE.SphereGeometry(1,28,14,0,6.2832,0,1.75),new THREE.ShaderMaterial({uniforms:{a:{value:0}},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,vertexShader:'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 n,v;uniform float a;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),3.5);gl_FragColor=vec4(vec3(1.,.93,.84)*f*a,1.);}'}));m.visible=false;m.renderOrder=6;scene.add(m);return{m,t:1,k:1}});let di=0;
  const gloed=(x,y,z,k)=>{const q=GL[gi_=(gi_+1)%4];q.o.position.set(x,y,z);q.t=0;q.k=k;
    // geen gloed door een muur heen
    const dx=x-cam.position.x,dy=y+1-cam.position.y,dz=z-cam.position.z,L=Math.hypot(dx,dy,dz)||1;q.z=world.ray(cam.position.x,cam.position.y,cam.position.z,dx/L,dy/L,dz/L,L)>L-1.5?1:.12;const e=DM[di=(di+1)%2];e.m.position.set(x,world.H(x,z),z);e.t=0;e.k=k};
  const gloedStap=dt=>{for(const q of GL)if(q.t<1){q.t=Math.min(1,q.t+dt*1.9);const u=1-q.t;q.o.visible=q.t<1;q.o.scale.setScalar(q.k*(13+q.t*9));q.o.material.opacity=u*u*.95*q.z}for(const e of DM)if(e.t<1){e.t=Math.min(1,e.t+dt*3.1);e.m.visible=e.t<1;e.m.scale.setScalar(e.k*(1.5+8*(1-(1-e.t)*(1-e.t))));e.m.material.uniforms.a.value=.13*(1-e.t)*(1-e.t)}};
  // ---- vlekken: kogelgaten en schroeiplekken
  const spots=(n,g,m)=>{const o=new THREE.InstancedMesh(g,m,n),z=new M4().makeScale(0,0,0);for(let i=0;i<n;i++)o.setMatrixAt(i,z);o.frustumCulled=false;scene.add(o);let i=0;return{put(b){o.setMatrixAt(i,b);i=(i+1)%n;o.instanceMatrix.needsUpdate=true},clear(){for(let k=0;k<n;k++)o.setMatrixAt(k,z);o.instanceMatrix.needsUpdate=true}}};
  const soft=(s,f)=>tex(canvas(s,s,f)),mm=(t,o=1)=>new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:o,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-16});
  const holes=spots(110,new THREE.PlaneGeometry(.17,.17),mm(soft(64,g=>{const q=g.createRadialGradient(32,32,2,32,32,30);q.addColorStop(0,'#080706');q.addColorStop(.25,'#100e0c');q.addColorStop(.34,'#c9bfae88');q.addColorStop(1,'#c9bfae00');g.fillStyle=q;g.fillRect(0,0,64,64)})));
  const scorch=spots(26,new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),mm(soft(128,g=>{for(let i=0;i<46;i++){const a=R()*6.28,d=R()*34,x=64+Math.cos(a)*d,y=64+Math.sin(a)*d,r=10+R()*18,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'#0605052e');q.addColorStop(1,'#06050500');g.fillStyle=q;g.fillRect(0,0,128,128)}}),.9));
  const D=new THREE.Object3D,A=new THREE.Vector3,B=new THREE.Vector3,T=new M4,Q=new M4,W1=new M4;
  const hole=(x,y,z,nx,ny,nz)=>{D.position.set(x+nx*.02,y+ny*.02,z+nz*.02);D.scale.setScalar(.7+R()*.6);D.lookAt(x+nx,y+ny,z+nz);D.updateMatrix();holes.put(D.matrix)};
  // schokgolf
  const ring=new THREE.Mesh(new THREE.RingGeometry(.86,1,48).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffd9a8,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));scene.add(ring);let rt=1,rk=1;
  const fire2=new THREE.PointLight(0xff7a28,0,26,1.6);scene.add(fire2);
  let shake=0;const brok=[],live=new Set;
  const pose=(o,t)=>o.parts.forEach(([m,i],k)=>{m.setMatrixAt(i,t?W1.multiplyMatrices(t,o.base[k]):o.base[k]);m.instanceMatrix.needsUpdate=true});
  const paint=(o,f)=>o.parts.forEach(([m,i],k)=>{if(o.col[k]){m.setColorAt(i,f?m.auto?cc.setRGB(-1,-1,-1):cc.copy(o.col[k]).multiplyScalar(f):o.col[k]);m.instanceColor.needsUpdate=true}});
  const hide=(o,k)=>{const[m,i]=o.parts[k];m.setMatrixAt(i,T.makeScale(0,0,0));m.instanceMatrix.needsUpdate=true};
  const low=(f,v,l)=>{if(!E.ac||E.mute)return;tone(f,v,l,f*.3)};
  // gelaagde ontploffing: flits, vuurbal, stofring, rokende brokstukken en een opstijgende rookkolom
  const knal=(x,y,z,k)=>{const dichtbij=far(x,z)<130;puff(x,y+.6*k,z,{vy:0,s:11*k,e:3,a:1,r:1,G:.86,b:.6,g:1,l:.11});puff(x,y+.6*k,z,{vy:0,s:5*k,e:6*k,a:.9,r:1,G:.5,b:.14,g:1,l:.3});gloed(x,y+1,z,k);if(!dichtbij)return;const g=world.H(x,z);vonk(x,y+.6,z,46*k|0,17*Math.sqrt(k),{l:1.5,up:5});for(let i=0;i<9;i++)later.push([.5+R()*1.2,()=>puff(x+(R()-.5)*7*k,g+1+R()*4,z+(R()-.5)*7*k,{vx:.6+R(),vy:1.2+R()*1.6,vz:(R()-.5),s:.09,e:-.04,a:1,r:1,G:.5,b:.12,g:1,l:1.4+R()*1.6})]);
    if(y-g<3)for(let i=0;i<14;i++){const a=i/14*6.28+R()*.3,v=(8+R()*4)*k;puff(x+Math.cos(a)*.8,g+.35,z+Math.sin(a)*.8,{vx:Math.cos(a)*v,vy:.5+R(),vz:Math.sin(a)*v,s:1*k,e:2.8*k,a:.34,r:.34,G:.3,b:.245,l:1+R()*.8,dr:2.6})}
    for(let i=0;i<7*k;i++){const a=R()*6.28,v=(5+R()*8)*Math.sqrt(k);brok.push({x,y:y+.5,z,vx:Math.cos(a)*v,vy:7+R()*9,vz:Math.sin(a)*v,l:1+R()*.9,k:.5+R()*.5})}while(brok.length>44)brok.shift();
    later.push([.09,()=>ball(x+(R()-.5)*1.6*k,y+1.1*k,z+(R()-.5)*1.6*k,k*.62)],[.22,()=>{for(let i=0;i<5;i++)puff(x+(R()-.5)*1.4*k,y+1.8*k,z+(R()-.5)*1.4*k,{vx:(R()-.5)*1.5,vy:3.4+R()*2.4,vz:(R()-.5)*1.5,s:1.7*k,e:4.2*k,a:.62,r:.1,G:.075,b:.06,l:2.4+R()*1.4,dr:.7});for(let i=0;i<5;i++)flame(x+(R()-.5)*3*k,g+.4,z+(R()-.5)*3*k,1.1)}],[.5,()=>{for(let i=0;i<4;i++)smoke(x,y+2.5*k,z,1.6*k,.06)}])};
  function blast(x,y,z,k){rk=Math.max(1,k);ball(x,y,z,k);knal(x,y,z,k);shake=Math.max(shake,Math.min(1.3,11*k/(far(x,z)+6)));ring.position.set(x,world.H(x,z)+.25,z);rt=0;const g=world.H(x,z);if(y-g<2.5){D.rotation.set(0,R()*6,0);D.position.set(x,g+.16,z);D.scale.set(5*k,1,5*k);D.updateMatrix();scorch.put(D.matrix)}low(95,Math.min(.6,12*k/(far(x,z)+12)),.9);low(46,Math.min(.7,14*k/(far(x,z)+12)),1.5);nz(Math.min(.35,8*k/(far(x,z)+14)),2.4,420,50);
    for(const c of cars)if(!c.dead){const d=Math.hypot(c.p.x-x,c.p.z-z);if(d<7*k)hurtCar(c,130*(1-d/(8*k)),null)}
    for(const b of bins){const d=Math.hypot(b.x-x,b.z-z);if(d<8*k)kick(b,(b.x-x)/(d||1),(b.z-z)/(d||1),9*k*(1-d/(10*k)))}
    for(const p of panes)if(!p.dead&&Math.hypot(p.p.x-x,p.p.z-z)<11*k)smash(p);if(world.leven)world.leven.scare(x,z,60)}
  // ---- auto's
  function hurtCar(c,d,at){if(c.dead)return;if(c.pijn){c.pijn(d);return}if(at){vonk(at.x,at.y,at.z,6,5,{l:.4,up:1});if(!c.glass&&c.hp<78){c.glass=true;burst(c.p.x,c.p.y+1.2,c.p.z,20,4,.05,['#cfe6ea','#eef8fa','#9fb8bd'],.9);if(E.ac&&!E.mute)for(let i=0;i<7;i++)tone(3200+R()*3800,.02,.09,0,i*.02)}}
    if(c.hp===100&&far(c.p.x,c.p.z)<45)c.alarm=2.6;c.hp-=d;live.add(c);if(c.hp<=0&&!c.fuse)c.fuse=at?.12:.12+R()*.35}
  function blowCar(c){c.dead=true;c.t=0;c.y=0;c.vy=6.5+R()*2.5;c.ro=0;c.vr=(R()<.5?-1:1)*(1.6+R()*1.6);c.pi=0;c.yw=0;c.vyw=(R()-.5)*1.6;paint(c,.045);c.parts.forEach(([m],k)=>{if(m.userData.los)hide(c,k)});E.punten(50);
    const{x,y,z}=c.p;boom(x,y+.8,z,7.5,150);burst(x,y+1,z,34,13,.2,['#1a1a1c','#3a3a3d','#55585c','#ffb040'],1.8)}
  function carStep(c,dt){const{x,y,z}=c.p;if(!c.dead){if(c.alarm>0){const o=c.alarm;c.alarm-=dt;if(Math.floor(o*4)!==Math.floor(c.alarm*4)&&E.ac&&!E.mute)tone(Math.floor(o*4)%2?880:660,Math.min(.05,.6/(far(x,z)+6)),.2,0,0,'square')}
      const hx=x+Math.cos(c.r)*1.5,hz=z-Math.sin(c.r)*1.5;if(c.hp<62&&R()<dt*9)smoke(hx,y+1,hz,.7,c.hp<32?.05:.3);if(c.hp<32){if(R()<dt*26)flame(hx,y+.9,hz,.8);c.hp-=dt*11;if(c.hp<=0&&!c.fuse)c.fuse=.05}
      if(c.fuse&&(c.fuse-=dt)<=0)blowCar(c);return}
    c.t+=dt;if(!c.rest){c.vy-=16*dt;c.y+=c.vy*dt;c.ro+=c.vr*dt;c.yw+=c.vyw*dt;if(c.y<=0&&c.vy<0){c.y=0;if(c.vy<-3){c.vy*=-.22;c.vr*=.3;c.vyw*=.3;nz(Math.min(.5,6/(far(x,z)+8)),.25,900,120);burst(x,y+.2,z,10,4,.09,SPARK,.5)}else{c.rest=true;c.ro=Math.abs(c.ro)%6.283>1.57&&Math.abs(c.ro)%6.283<4.71?Math.PI:(R()-.5)*.12}}
      // om de lengteas rollen, met het midden op 0,7 m
      const up=c.rest&&c.ro===Math.PI?-.12:0;T.makeTranslation(x,y+.7+c.y+up,z).multiply(Q.makeRotationY(c.r+c.yw)).multiply(Q.makeRotationX(c.ro)).multiply(Q.makeRotationY(-c.r)).multiply(Q.makeTranslation(-x,-y-.7,-z));c.parts.forEach(([m,i],k)=>{if(m.userData.los||m.userData.vast)return;m.setMatrixAt(i,W1.multiplyMatrices(T,c.base[k]));m.instanceMatrix.needsUpdate=true})}
    const n=far(x,z)<90;if(n&&c.t<14&&R()<dt*30)flame(x+(R()-.5)*1.6,y+.7+c.y,z+(R()-.5)*1.2,1.25*(1-c.t/18));if(n&&c.t<26&&R()<dt*7)smoke(x,y+1.4+c.y,z,1.25,.045);if(c.t>26&&c.rest)live.delete(c)}
  // ---- kliko's
  function kick(b,dx,dz,v){if(v<.6)return;b.vx+=dx*v;b.vz+=dz*v;b.vy+=v*.75;b.w=(b.w||0)+v*.9;b.ax=dz;b.az=-dx;live.add(b);if(!b.open){b.open=true;burst(b.x,b.y+.9,b.z,9,3.5,.09,['#e8e4d8','#6b8f3a','#c9452f','#d8b04a','#4a4038'],1.4)}}
  function binStep(b,dt){b.vy-=16*dt;b.x+=b.vx*dt;b.z+=b.vz*dt;b.y+=b.vy*dt;const o={x:b.x,y:b.y,z:b.z};world.push(o,.35);if(Math.abs(o.x-b.x)+Math.abs(o.z-b.z)>.001){b.vx*=-.3;b.vz*=-.3;b.x=o.x;b.z=o.z}b.an=Math.min(b.an+b.w*dt,b.an>1.4&&b.w<4?1.57:99);const g=world.H(b.x,b.z,b.y)+.05;
    if(b.y<g){b.y=g;if(b.vy<-2)nz(Math.min(.2,2/(far(b.x,b.z)+4)),.09,700,200);b.vy*=-.3;b.vx*=.55;b.vz*=.55;b.w*=.55;if(Math.hypot(b.vx,b.vz)<.3&&Math.abs(b.vy)<.9){b.vx=b.vy=b.vz=b.w=0;b.an=Math.round(b.an/1.5708)*1.5708;if(b.an%3.1416<.1&&b.an>.1)b.an+=1.5708;live.delete(b)}}
    const lie=Math.abs(Math.sin(b.an));T.makeTranslation(b.x,b.y+.5-.22*lie,b.z).multiply(Q.makeRotationAxis(A.set(b.ax||1,0,b.az||0).normalize(),b.an)).multiply(Q.makeTranslation(-b.p.x,-b.p.y-.5,-b.p.z));pose(b,T)}
  function smash(p){p.dead=true;p.segs.forEach(s=>s.off=true);hide(p,0);burst(p.p.x,p.p.y+1.2,p.p.z,34,3,.055,['#cfe6ea','#eef8fa','#9fc0c6'],1.1);nz(Math.min(.35,5/(far(p.p.x,p.p.z)+6)),.3,7000,3000);if(E.ac&&!E.mute)for(let i=0;i<10;i++)tone(2600+R()*4800,.018,.1+R()*.12,0,R()*.25)}
  const reset=()=>{for(const c of cars){if(c.hp!==100||c.dead){pose(c);paint(c)}Object.assign(c,{hp:100,dead:false,fuse:0,glass:false,alarm:0,rest:false,t:0})}for(const b of bins){if(b.an)pose(b);Object.assign(b,{x:b.p.x,y:b.p.y,z:b.p.z,vx:0,vy:0,vz:0,w:0,an:0,open:false})}for(const p of panes){if(p.dead)pose(p);p.dead=false;p.segs.forEach(s=>s.off=false)}holes.clear();scorch.clear();live.clear();later.length=brok.length=0;for(const p of S)p.l=0;for(const p of VK)p.l=0;vlive=1;for(const q of GL){q.t=1;q.o.visible=false}for(const e of DM){e.t=1;e.m.visible=false}shake=0};reset();
  return{vonk,gloed,nacht:mat.uniforms.nk,licht:fire2,hurt:hurtCar,smoke,flame,puff,ring(x,z,k=1){ring.position.set(x,world.H(x,z)+.25,z);rt=0;rk=k},bump(v){shake=Math.max(shake,v)},reset,blast,cars,bins,panes,live,ball,hole,
    // kogel of raket raakt iets vasts
    hit(o,x,y,z,nx,ny,nz_,dmg){if(o&&o.car)hurtCar(o.car,dmg,{x,y,z});else if(o&&o.pane){if(!o.pane.dead)smash(o.pane)}else{hole(x,y,z,nx,ny,nz_);if(far(x,z)<60){const w=ny>.6;puff(x+nx*.1,y+ny*.1,z+nz_*.1,{vx:nx*1.6,vy:ny*1.4+.5,vz:nz_*1.6,s:.32,e:w?.9:1.1,a:.5,r:w?.27:.42,G:w?.24:.38,b:w?.19:.33,l:.55+R()*.4,dr:3.2});vonk(x+nx*.05,y+ny*.05,z+nz_*.05,4,4.5,{nx,ny,nz:nz_,l:.35,up:0})}}},
    // raakt de straal een kliko? afstand of -1
    bin(ox,oy,oz,d,max){let r=null,b=max;for(const k of bins){const cx=k.x-ox,cy=k.y+.5-oy,cz=k.z-oz,t=cx*d.x+cy*d.y+cz*d.z;if(t<0||t>b+.4)continue;if(cx*cx+cy*cy+cz*cz-t*t<.2){b=t-.3;r=k}}return r?[r,b]:null},kick,
    shake(c,dt){if(shake>.002){const s=shake*shake*.09;c.rotation.x+=(R()-.5)*s;c.rotation.y+=(R()-.5)*s;c.rotation.z=(R()-.5)*s;shake*=Math.exp(-dt*4)}else c.rotation.z=0},
    update(dt){mat.uniforms.zon.value.copy(SUN).transformDirection(cam.matrixWorldInverse);vonkStap(dt);gloedStap(dt);mat.uniforms.h.value=REN.domElement.height/(2*Math.tan(cam.fov*Math.PI/360));let near=null,nd=60;for(const o of[...live]){if(o.hp!==undefined){carStep(o,dt);if(o.dead&&o.t<14||!o.dead&&o.hp<32){const d=far(o.p.x,o.p.z);if(d<nd){nd=d;near=o}}}else binStep(o,dt)}
      for(let i=later.length;i--;)if((later[i][0]-=dt)<=0)later.splice(i,1)[0][1]();
      for(let i=brok.length;i--;){const p=brok[i];p.l-=dt;p.vy-=15*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const g=world.H(p.x,p.z,p.y);if(p.y<g){p.y=g;p.vy*=-.3;p.vx*=.5;p.vz*=.5}if(p.l<=0){brok.splice(i,1);continue}puff(p.x,p.y,p.z,{vy:.3,s:.34*p.k,e:-.25*p.k,a:1,r:1,G:.55,b:.15,g:1,l:.12});for(let j=0;j<1;j++)if(R()<dt*30)puff(p.x-p.vx*dt*j*.5,p.y-p.vy*dt*j*.5,p.z-p.vz*dt*j*.5,{vx:p.vx*.1+R()-.5,vy:.7,vz:p.vz*.1+R()-.5,s:.5,e:2*p.k,a:.32,r:.09,G:.08,b:.075,l:.9+R()*.5})}
      if(near){fire2.position.set(near.p.x,near.p.y+2,near.p.z);fire2.intensity=26+R()*16}else fire2.intensity=0;
      if(rt<1){rt=Math.min(1,rt+dt*2.4);ring.scale.setScalar(1+rt*(rk>1?7:13));ring.material.opacity=.26*(1-rt)}
      for(let i=0;i<N;i++){const p=S[i];if(p.l<=0){if(col[i*4+3]){col[i*4+3]=0}continue}p.l-=dt;const u=Math.max(0,p.l/p.L),dr=Math.exp(-dt*(p.dr||.4));p.vx*=dr;p.vz*=dr;if(p.dr)p.vy=p.vy*dr+.8*dt;if(p.zw)p.vy-=p.zw*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;pos[i*3]=p.x;pos[i*3+1]=p.y;pos[i*3+2]=p.z;col[i*4]=p.r;col[i*4+1]=p.G*(p.g?.35+.65*u:1);col[i*4+2]=p.b;col[i*4+3]=p.a*Math.min(1,u*1.8)*Math.min(1,(1-u)*9+.25);const D4=i*4;dat[D4]=Math.max(.05,p.s+p.e*(p.dr>1?1-u*u:1-u));dat[D4+1]=p.g;dat[D4+2]=p.z0;dat[D4+3]=1-u}
      for(const n of['position','c','d'])geo.attributes[n].needsUpdate=true}}
}
