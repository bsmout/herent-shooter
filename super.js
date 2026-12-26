// Inrichting van een supermarkt: rekken met losse producten (instanties, dus goedkoop), fruit, koeling, kassa's en looproutes.
// s = meter langs de gevel, o = meter naar binnen; zie kamer() in binnen.js.
const AFD={
  fruit:{t:'Groenten & fruit',w:['appels','sinaasappelen','tomaten','citroenen'],k:['#d8392b','#f08a1c','#c9d13a','#7fae2e','#f2cf2e']},
  brood:{t:'Brood & gebak',w:['een brood','croissants','een taart','pistolets'],k:['#c98d4b','#b5743a','#e0b070','#8f5a2c']},
  koek:{t:'Koeken & chocolade',w:['chocolade','wafels','speculoos','chips'],k:['#7a2f8f','#d92b2b','#f2b632','#2b62b8','#8a4a22']},
  pasta:{t:'Pasta, rijst & conserven',w:['spaghetti','rijst','een blik soep','erwtjes'],k:['#1f58a8','#e2c33c','#c33a2a','#3f8f43','#e8e4d8']},
  drank:{t:'Dranken',w:['cola','spuitwater','appelsap','limonade'],k:['#a3121a','#2f8fd0','#4aa04a','#f0a020','#d8e4ea']},
  zuivel:{t:'Zuivel & kaas',w:['melk','yoghurt','kaas','pudding'],k:['#f4f4f0','#5aa0dc','#f2d24a','#e86a8a','#8fc36a']},
  diep:{t:'Diepvries',w:['een pizza','frieten','ijsjes','vissticks'],k:['#2a6fb8','#e8f0f6','#d8402f','#f2c53a','#3a9a8a']}};
function superInrichting(K,D,h,S){
  const R=(i=>()=>(i=(i*16807)%2147483647)/2147483647)(S.zaad),items=[],DD=D.D,o0=7,o1=DD-2.8,meng=(k,f)=>{const c=new THREE.Color(k);return[c.r*f,c.g*f,c.b*f]},rekK=S.rek,merk=meng(S.kl,1).map(v=>Math.pow(v,.5));
  const doek=(w,q,f)=>tex(canvas(w,q,f)),bordje=t=>doek(768,160,g=>{g.fillStyle=S.kl;g.fillRect(0,0,768,160);g.fillStyle='#fff';g.font='900 70px Overpass,Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(t,384,86,730)}),plaat=(t,w,q)=>new THREE.Mesh(new THREE.PlaneGeometry(w,q),new THREE.MeshBasicMaterial({map:t}));
  const zet=(t,s,o,y,w,q,d,k,afd)=>items.push({t,s,o,y,w,q,d,k:meng(k,.78+R()*.3),afd});
  // een rij producten: van a tot b langs het rek, telkens een paar dezelfde naast elkaar
  const rij=(a,b,y,ruim,diep,afd,plek)=>{const A=AFD[afd];let p=a;while(p<b-.27){const rond=afd==='drank'||afd==='pasta'&&R()<.45||afd==='zuivel'&&R()<.3,w=rond?.085+R()*.03:.13+R()*.13,q=Math.min(ruim-.05,rond?(afd==='drank'?.3:.13):.14+R()*.2),n=2+R()*4|0,k=A.k[R()*A.k.length|0];for(let i=0;i<n&&p+w<b;i++){if(R()>.05){const[s,o]=plek(p+w/2);zet(rond?1:0,s,o,y,rond?w:plek.dwars?diep*.8:w*.93,q,rond?w:plek.dwars?w*.93:diep*.8,k,afd)}p+=w}}};
  const LV=[.14,.58,1.02,1.46];
  function rek(s,a,b,l,r){const L=b-a,m=(a+b)/2;K.blok(s,m,0,1,.12,L,rekK);K.muur(s,m,1,L,2);K.box(s,m,.12,.05,1.85,L,rekK);for(const y of LV)if(y>.2)K.box(s,m,y-.03,.96,.03,L,rekK);for(const e of[-1,1])K.box(s+e*.485,m,LV[1]-.05,.015,.05,L,merk);K.box(s,m,1.95,.12,.16,L,merk);for(const e of[a,b])K.box(s,e,0,1,1.97,.05,rekK);
    for(const[e,afd]of[[-1,l],[1,r]])for(const y of LV){const f=p=>[s+e*.27,p];f.dwars=true;rij(a+.08,b-.08,y,.42,.42,afd,f)}}
  // open koeling tegen een muur
  function koel(horiz,c,a,b,afd,e){const L=b-a,m=(a+b)/2,wit=[.86,.89,.92],B=(q,y,d,hh,t,k)=>horiz?K.box(m,c+q,y,L,hh,d,k):K.box(c+q*e,m,y,d,hh,L,k);if(horiz)K.muur(m,c-.45,L,.9,2.2);else K.muur(c-.45*e,m,.9,L,2.2);B(-.45,0,.9,.35,0,wit);B(-.03,0,.06,2.2,0,wit);B(-.4,2.05,.8,.18,0,merk);for(const y of[.35,.9,1.45]){B(-.38,y-.03,.7,.03,0,wit);const f=p=>horiz?[p,c-.4]:[c-.4*e,p];f.dwars=!horiz;rij(a+.05,b-.05,y,.5,.5,afd,f)}}
  const gangen=[],rekken=[];const n=Math.floor((2*h-4.4)/3);for(let i=0;i<=n;i++)gangen.push((i-n/2)*3);for(let i=0;i<n;i++)rekken.push((i-n/2+.5)*3);
  const V=['brood','koek','pasta','drank','koek','pasta','brood','drank'];rekken.forEach((s,i)=>rek(s,o0,o1,V[i%8],V[(i+1)%8]));
  gangen.forEach((s,i)=>{const t=i===0?'zuivel':i===gangen.length-1?'diep':V[i%8];K.hang(plaat(bordje(AFD[t].t),2,.42),s,o0+.3,2.75,0);K.box(s,o0+.33,2.98,2.05,.03,.03,[.2,.2,.2])});
  koel(true,DD,-h+1.2,h-1.2,'drank',1);koel(false,-h,o0,o1+.6,'zuivel',-1);koel(false,h,o0,o1+.6,'diep',1);
  // groenten en fruit: schuine tafels links vooraan
  for(let s=-h+1.7;s<-2.4;s+=2.6)for(const o of[2.6,4.8]){K.blok(s,o,0,1.7,.7,1.2,S.hout);for(let i=0;i<3;i++)for(let j=0;j<2;j++){const k=AFD.fruit.k[(R()*5)|0],cs=s-.55+i*.55,co=o-.28+j*.56;K.box(cs,co,.7,.52,.12,.53,S.hout.map(v=>v*1.25));for(let a=0;a<4;a++)for(let b=0;b<4;b++)zet(2,cs-.17+a*.115,co-.17+b*.115,.79+R()*.04,.12,.12,.12,k,'fruit')}}
  // kassa's rechts vooraan
  const kas=[];for(let s=3;s<h-1.3;s+=2.7){kas.push(s);K.blok(s,3.3,0,.75,.82,2.4,S.kas);K.box(s-.05,3.6,.82,.5,.03,1.6,[.12,.12,.13]);K.box(s+.1,2.45,.82,.34,.4,.3,[.13,.13,.15]);K.box(s-.05,2.62,1.24,.4,.28,.05,[.08,.1,.12]);K.box(s-.3,4.4,0,.05,2.35,.05,[.5,.5,.5]);K.hang(plaat(bordje('KASSA '+kas.length),.8,.24),s-.1,4.37,2.3,3);K.hang(plaat(bordje('KASSA '+kas.length),.8,.24),s-.1,4.43,2.3,0);for(let i=0;i<3;i++)zet(0,s-.05,3.3+i*.38,.85,.2,.12+R()*.12,.16,AFD.koek.k[i],'koek')}
  // winkelkarren bij de ingang
  for(let i=0;i<4;i++){const o=1+i*.32,s=-h+1,g=[.62,.64,.67];for(const e of[-1,1]){K.box(s+e*.26,o+.3,.45,.02,.5,.85,g);K.box(s+e*.24,o,.0,.04,.45,.04,g);K.box(s+e*.24,o+.6,.0,.04,.45,.04,g)}K.box(s,o+.3,.45,.52,.02,.85,g);K.box(s,o-.12,.92,.56,.04,.04,merk)}K.muur(-h+1,1.8,.6,2,1);
  K.box(0,DD-.02,2.25,D.W,D.H-2.25,.03,merk);K.hang(plaat(doek(1024,200,g=>{g.fillStyle=S.kl;g.fillRect(0,0,1024,200);g.fillStyle='#fff';g.font='900 120px Overpass,Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(S.naam,512,108,980)}),5,.98),0,DD-.06,3.1,0);
  // producten als instanties per vorm, met een etiket en ingekleurde schaduwkanten
  const lab=doek(64,64,g=>{g.fillStyle='#fff';g.fillRect(0,0,64,64);g.fillStyle='#ffffff';g.fillRect(6,12,52,20);g.fillStyle='#d8d8d8';g.fillRect(0,40,64,24);g.fillStyle='#555';g.fillRect(12,18,40,4);g.fillRect(16,25,28,3)}),kant=g=>{const N=g.attributes.normal,c=new Float32Array(N.count*3);for(let i=0;i<N.count;i++){const v=N.getY(i)>.5?1:.72+.2*Math.abs(N.getX(i))+.08*N.getY(i);c.fill(v,i*3,i*3+3)}g.setAttribute('color',new THREE.BufferAttribute(c,3));return g};
  const VM=[kant(new THREE.BoxGeometry(1,1,1).translate(0,.5,0)),kant(new THREE.CylinderGeometry(.42,.5,1,9).translate(0,.5,0)),kant(new THREE.IcosahedronGeometry(.5,1).translate(0,.5,0))],M=new THREE.Matrix4,Q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),-K.rot),P=new THREE.Vector3,Sc=new THREE.Vector3,C=new THREE.Color;
  VM.forEach((g,t)=>{const L=items.filter(i=>i.t===t);if(!L.length)return;const m=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({map:t===2?null:lab,vertexColors:true}),L.length);m.frustumCulled=false;L.forEach((i,n)=>{i.m=m;i.n=n;i.x=K.at(i.s,i.o);i.er=true;M.compose(P.set(i.x[0],K.y+i.y,i.x[1]),Q,Sc.set(i.w,i.q,i.d));m.setMatrixAt(n,M);i.M=M.clone();m.setColorAt(n,C.setRGB(...i.k))});K.g.add(m)});
  const leeg=new THREE.Matrix4().makeScale(0,0,0),voor=6.1,achter=DD-1.7;
  K.winkel={items,gangen,
    // pak wat het dichtst bij (x,y,z) ligt, samen met de stuks ernaast
    dicht(x,y,z,r){let b=r,q=null;for(const i of items){if(!i.er)continue;const d=Math.hypot(i.x[0]-x,(K.y+i.y+i.q/2-y)*.6,i.x[1]-z);if(d<b){b=d;q=i}}return q},
    pak(q){let n=0;for(const i of items)if(i.er&&i.afd===q.afd&&n<4&&Math.hypot(i.x[0]-q.x[0],i.y-q.y,i.x[1]-q.x[1])<.34){i.er=false;i.m.setMatrixAt(i.n,leeg);i.m.instanceMatrix.needsUpdate=true;n++}const w=AFD[q.afd].w;return{wat:w[(q.n+(q.y*7|0))%w.length],kl:'#'+C.setRGB(...q.k).getHexString()}},
    vul(){for(const i of items)if(!i.er){i.er=true;i.m.setMatrixAt(i.n,i.M);i.m.instanceMatrix.needsUpdate=true}},
    // een nieuwe plek om naartoe te wandelen, langs de gangen
    wandel(s,o){const g=gangen[Math.random()*gangen.length|0],d=o0+.5+Math.random()*(o1-o0-1),L=[];if(o<o0-.2)L.push([g,voor]);else if(Math.abs(g-s)>.4){const k=Math.random()<.5?voor:achter;L.push([s,k],[g,k])}L.push([g,d]);return L},
    vlucht(s,o){const L=[];if(o>o0-.3)L.push([s,o>(o0+o1)/2&&o>o1?o:voor]);if(o>o1){const g=gangen.reduce((a,b)=>Math.abs(b-s)<Math.abs(a-s)?b:a);L.length=0;L.push([g,achter],[g,voor])}else if(o<5&&s>1.5)L.push([s,5]);L.push([0,5.4],[0,.75]);return L}};
  return{kas}}
