// De vier wapens in beeld. Vaste onderdelen worden per materiaal samengevoegd; pomp, magazijn en raket bewegen apart.
function buildGuns({vs,MT,mats:{dark,steel,blue,red,white,cyan},bx,cy,side}){
  const wood=MT(0x5a3018,{metalness:0,roughness:.62}),skin=MT(0x1b1f22,{metalness:0,roughness:.95}),knuck=MT(0x32383c,{metalness:.1,roughness:.8}),brass=MT(0xb98a3c,{metalness:.9,roughness:.3}),green=MT(0x3c4a2d,{metalness:.15,roughness:.75}),yell=MT(0xd9a514,{metalness:.1,roughness:.7}),lens=new THREE.MeshBasicMaterial({color:0x9fd4e6,transparent:true,opacity:.09,depthWrite:false,side:THREE.DoubleSide}),dot=new THREE.MeshBasicMaterial({color:0xff4a3a}),black=MT(0x08090a,{metalness:.2,roughness:.9});
  const bake=g=>{const by=new Map;g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),kids=[];g.traverse(o=>{if(o!==g&&o.userData.los)o.traverse(q=>q.skip=true);if(o.isMesh&&!o.skip){kids.push(o);const m=new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld);(by.get(o.material)||by.set(o.material,[]).get(o.material)).push({g:o.geometry,m,c:o.material.color})}});kids.forEach(o=>o.parent.remove(o));for(const[m,l]of by)g.add(new THREE.Mesh(mergeGeo(l),m))};
  // holle buis langs z: je kijkt er echt door
  const buis=(g,m,uit,bin,l,y,z)=>{const h=l/2,o=new THREE.Mesh(new THREE.LatheGeometry([[bin,-h],[uit,-h],[uit,h],[bin,h],[bin,-h]].map(p=>new THREE.Vector2(...p)),28),m);o.rotation.x=Math.PI/2;o.position.set(0,y,z);g.add(o)};
  const los=(g,f)=>{const o=new THREE.Group;o.userData.los=true;g.add(o);f(o);bake(o);return o};
  // gehandschoende hand rond een greep, met voorarm
  const hand=(g,x,y,z,ax,az,ry=0,s=1)=>{const h=new THREE.Group;h.position.set(x,y,z);h.rotation.y=ry;g.add(h);bx(h,skin,.062,.075,.085,.012*s,-.01,.012);for(let i=0;i<4;i++){bx(h,skin,.075,.017,.03,-.004*s,.02-i*.019,-.036);bx(h,knuck,.02,.015,.024,.036*s,.02-i*.019,-.03)}bx(h,skin,.024,.026,.06,-.03*s,.03,-.005);const d=new THREE.Vector3(Math.sin(az),-Math.cos(az)*Math.cos(ax),Math.cos(az)*Math.sin(ax)),a=cy(h,skin,.036,.06,.5,d.x*.27,d.y*.27,d.z*.27+.03);a.rotation.set(-ax,0,az);const c=cy(h,knuck,.043,.045,.05,d.x*.07,d.y*.07,d.z*.07+.03);c.rotation.set(-ax,0,az);return h};
  const guns=[0,1,2,3].map(i=>{const g=new THREE.Group;g.muz=new THREE.Vector3(0,.012,-.72);
    if(i===0){
      side(g,dark,[[-.1,-.045],[.02,-.05],[.06,-.035],[.24,-.03],[.25,.035],[.2,.05],[-.1,.05]],.052);
      side(g,white,[[.2,-.032],[.46,-.026],[.48,.0],[.46,.036],[.2,.04]],.056);
      for(let k=0;k<6;k++)bx(g,dark,.06,.012,.022,0,.004,-.24-k*.036);
      side(g,dark,[[-.34,-.07],[-.3,-.075],[-.1,-.03],[-.1,.035],[-.3,.03],[-.34,.02]],.036);bx(g,blue,.058,.012,.12,0,.02,-.1);
      side(g,dark,[[-.075,-.16],[-.03,-.165],[.0,-.04],[-.055,-.04]],.036);
      cy(g,steel,.0095,.0095,.2,0,.01,-.56,'z');cy(g,dark,.017,.015,.07,0,.01,-.67,'z');for(let k=0;k<15;k++)bx(g,dark,.026,.009,.013,0,.058,.06-k*.034);
      bx(g,dark,.036,.012,.09,0,.068,-.08);bx(g,dark,.014,.012,.05,0,.075,-.08);buis(g,black,.0262,.0232,.062,.104,-.08);for(const z of[-.108,-.052])buis(g,steel,.0275,.0236,.006,.104,z);for(const z of[-.1,-.06]){const o=new THREE.Mesh(new THREE.CircleGeometry(.0234,28),lens);o.position.set(0,.104,z);g.add(o)}{const o=new THREE.Mesh(new THREE.CircleGeometry(.0011,12),dot);o.position.set(0,.104,-.0995);g.add(o)}bx(g,steel,.006,.02,.05,.029,.01,-.05);
      g.mag=los(g,o=>{side(o,dark,[[.05,-.2],[.115,-.185],[.105,-.04],[.045,-.04]],.028);bx(o,cyan,.03,.008,.03,0,-.12,-.085)});hand(g,.004,-.1,.055,1.05,.18);g.links=los(g,o=>hand(o,-.01,-.055,-.33,1.0,-.5,.15,-1))}
    if(i===1){
      side(g,dark,[[-.12,-.05],[.0,-.058],[.2,-.05],[.22,.0],[.21,.045],[-.06,.048],[-.12,.02]],.056);bx(g,steel,.006,.03,.085,.029,.012,-.09);bx(g,black,.058,.012,.1,0,-.052,-.1);
      cy(g,dark,.021,.021,.56,0,.028,-.47,'z');cy(g,black,.0165,.0165,.565,0,.028,-.4705,'z');cy(g,steel,.0235,.0235,.03,0,.028,-.735,'z');cy(g,dark,.0175,.0175,.44,0,-.016,-.42,'z');cy(g,steel,.02,.02,.025,0,-.016,-.64,'z');bx(g,dark,.03,.065,.022,0,.006,-.6);
      bx(g,dark,.012,.006,.5,0,.052,-.45);for(let k=0;k<11;k++)bx(g,black,.013,.008,.01,0,.0515,-.24-k*.043);cy(g,dot,.004,.004,.012,0,.061,-.715,'z');
      side(g,wood,[[-.42,-.12],[-.4,-.125],[-.2,-.06],[-.11,-.045],[-.11,.025],[-.2,.02],[-.4,-.005],[-.42,-.01]],.04);side(g,black,[[-.44,-.125],[-.418,-.125],[-.418,-.005],[-.44,-.005]],.042);side(g,wood,[[-.15,-.135],[-.105,-.145],[-.055,-.04],[-.12,-.04]],.036);
      const t=new THREE.Mesh(new THREE.TorusGeometry(.026,.004,6,14),dark);t.rotation.y=Math.PI/2;t.position.set(0,-.066,-.02);g.add(t);
      for(let k=0;k<4;k++){cy(g,red,.0085,.0085,.042,-.034,.006,.0-k*.021);cy(g,brass,.009,.009,.012,-.034,-.018,.0-k*.021)}bx(g,black,.008,.02,.09,-.031,-.004,-.032);
      g.pomp=los(g,o=>{cy(o,wood,.031,.031,.17,0,-.014,-.36,'z');for(let k=0;k<7;k++)cy(o,dark,.0325,.0325,.006,0,-.014,-.292-k*.023,'z');hand(o,-.006,-.05,-.355,1.0,-.5,.15,-1)});hand(g,.004,-.095,.095,1.05,.18);
      g.patroon=los(g,o=>{cy(o,red,.0095,.0095,.045,0,0,0,'z');cy(o,brass,.01,.01,.014,0,0,.025,'z')});g.patroon.visible=false}
    if(i===2){
      cy(g,green,.062,.062,.86,0,.03,-.13,'z');cy(g,black,.056,.056,.862,0,.03,-.13,'z');cy(g,dark,.072,.066,.07,0,.03,-.545,'z');cy(g,black,.058,.06,.072,0,.03,-.546,'z');cy(g,dark,.066,.086,.13,0,.03,.33,'z');cy(g,black,.058,.078,.131,0,.03,.331,'z');for(const z of[-.42,-.2,.08,.22])cy(g,dark,.066,.066,.025,0,.03,z,'z');for(let k=0;k<2;k++)cy(g,yell,.0635,.0635,.012,0,.03,-.47+k*.022,'z');
      side(g,dark,[[-.05,-.15],[0,-.16],[.04,-.03],[-.02,-.03]],.036);side(g,dark,[[.2,-.14],[.24,-.145],[.255,-.03],[.205,-.03]],.034);bx(g,dark,.04,.03,.36,0,-.035,-.12);bx(g,black,.075,.035,.15,0,-.04,.17);
      bx(g,dark,.045,.02,.12,-.045,.1,-.14);for(const s of[-1,1]){bx(g,dark,.004,.06,.09,-.055+s*.0255,.137,-.14);bx(g,dark,.055,.004,.09,-.055,.137+s*.028,-.14)}bx(g,lens,.047,.052,.002,-.055,.137,-.1);bx(g,cyan,.02,.003,.004,-.055,.137,-.091);bx(g,cyan,.003,.02,.004,-.055,.137,-.0905);bx(g,yell,.004,.05,.12,.0625,.04,-.3);
      const tr=[dark,yell];for(let k=0;k<5;k++)bx(g,tr[k%2],.005,.05,.018,-.0625,.03,.0+k*.018);
      g.raket=los(g,o=>{rocketModel(o,cy,bx,red,steel,dark);o.children.forEach(c=>c);o.position.set(0,.03,-.52)});hand(g,.004,-.1,.01,1.05,.18);hand(g,-.006,-.09,-.23,1.0,-.45,.15,-1);g.muz.set(0,.03,-.62)}
    if(i===3){const zand=MT(0x4b5052,{metalness:.35,roughness:.6}),kop=new THREE.MeshStandardMaterial({color:0x8fb4c4,roughness:.12,metalness:.6});
      side(g,zand,[[-.3,-.045],[.4,-.045],[.43,-.02],[.43,.1],[.4,.125],[-.26,.125],[-.3,.09]],.15);bx(g,dark,.162,.182,.035,0,.04,-.1);bx(g,dark,.162,.182,.035,0,.04,.2);bx(g,dark,.166,.186,.05,0,.04,-.425);bx(g,yell,.164,.012,.05,0,.1,-.37);
      for(const x of[-.036,.036])for(const y of[.004,.076]){cy(g,black,.031,.031,.03,x,y,-.445,'z');buis(g,steel,.034,.03,.03,y,-.452);g.children[g.children.length-1].position.x=x;cy(g,black,.03,.034,.05,x,y,.305,'z')}
      side(g,dark,[[-.05,-.15],[0,-.16],[.04,-.03],[-.02,-.03]],.036);side(g,dark,[[.2,-.14],[.24,-.145],[.255,-.03],[.205,-.03]],.034);bx(g,black,.09,.035,.17,0,-.06,.17);
      // zoekkop met schermpje
      bx(g,dark,.05,.06,.14,-.102,.1,-.12);const oog=new THREE.Mesh(new THREE.SphereGeometry(.021,14,10),kop);oog.position.set(-.102,.1,-.19);g.add(oog);bx(g,black,.062,.05,.008,-.102,.142,-.045);bx(g,cyan,.05,.003,.004,-.102,.142,-.04);bx(g,cyan,.003,.036,.004,-.102,.142,-.04);bx(g,dot,.008,.008,.005,-.092,.15,-.039);
      g.raketten=[[-.036,.076],[.036,.076],[-.036,.004],[.036,.004]].map(([x,y])=>los(g,o=>{const k=new THREE.Mesh(new THREE.SphereGeometry(.024,14,10),kop);k.position.set(x,y,-.45);o.add(k);cy(o,red,.0245,.0245,.03,x,y,-.44,'z')}));
      hand(g,.004,-.1,.01,1.05,.18);hand(g,-.006,-.09,-.23,1.0,-.45,.15,-1);g.muz.set(0,.04,-.55)}
    bake(g);g.scale.setScalar(i===0?.72:i===1?.78:i===3?.6:.8);g.visible=false;g.muz.multiplyScalar(g.scale.x);vs.add(g);return g});
  // uitgeworpen hulzen
  const hg=new THREE.CylinderGeometry(.006,.006,.03,7),hulzen=Array.from({length:8},()=>{const o=new THREE.Mesh(hg,brass);o.visible=false;vs.add(o);return o});let hi=0;
  const eject=(big,p)=>{const o=hulzen[hi=(hi+1)%8];o.material=big?red:brass;o.scale.setScalar(big?1.5:.8);o.position.set(p.x+.03,p.y+.02,p.z-.06);o.v=[.7+Math.random()*.5,.9+Math.random()*.5,.25];o.l=.6;o.visible=true};
  return{guns,eject,update(dt){for(const o of hulzen)if(o.visible){o.l-=dt;if(o.l<0)o.visible=false;o.v[1]-=5*dt;o.position.x+=o.v[0]*dt;o.position.y+=o.v[1]*dt;o.position.z+=o.v[2]*dt;o.rotation.x+=dt*17;o.rotation.z+=dt*11}}}}
// raket met kop en vinnen, punt naar -z
function rocketModel(g,cy,bx,red,steel,dark){cy(g,red,.012,.046,.09,0,0,-.06,'z').rotation.x=-Math.PI/2;cy(g,steel,.046,.046,.03,0,0,0,'z');cy(g,dark,.034,.034,.2,0,0,.11,'z');for(let i=0;i<4;i++){const f=bx(g,steel,.075,.006,.06,0,0,.18);f.rotation.z=i*Math.PI/2+.785;f.position.set(Math.cos(f.rotation.z)*.045,Math.sin(f.rotation.z)*.045,.18)}return g}
