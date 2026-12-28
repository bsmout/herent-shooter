// Andere vijanden op het skelet van de robots: aliens, gemene kerstmannen en kippen.
// Elke soort heeft dezelfde onderdelen (bekken, romp, kop, armen, benen) en dus hetzelfde gedrag; alleen lijf, kogels, geluid en brokstukken verschillen.
const SOORTEN=[
  {k:'robots',een:'robot',veel:'robots',baas:'Kolos',pre:''},
  {k:'aliens',een:'alien',veel:'aliens',baas:'Opperalien',pre:'alien-',stuk:['#7dff6a','#2fae2b','#c4ffab'],maat:.13},
  {k:'kerstmannen',een:'kerstman',veel:'kerstmannen',baas:'Kolossale kerstman',pre:'kerst-',stuk:['#ffffff','#dfe8f0','#c3141c','#f2c230'],maat:.13},
  {k:'kippen',een:'kip',veel:'kippen',baas:'Reuzenkip',pre:'kip-',stuk:['#ffffff','#f1e6d2','#d8b48a'],maat:.17}];
const KEUZES=['robots','aliens','kerstmannen','kippen','gemengd','elke golf anders'];

function initWezens({part,cy,bx,bp,R}){
  const M=(c,gl)=>new THREE.MeshStandardMaterial({color:c}),wit=M(0xf3f1ec),zwart=M(0x08080a),lijf=M(0xffffff),lijf2=M(0xb9b9b9),goud=M(0xd9a020);
  // zacht materiaal: vlekjes in huid, stof of veren, glanzend waar het bijna zwart is, en ogen die in hun eigen kleur gloeien
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,metalness:0});
  mat.onBeforeCompile=s=>{s.vertexShader='attribute float gl;attribute vec2 st;attribute vec4 tn;varying float wG;varying vec2 wS;varying vec4 wT;varying vec3 wO;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwG=gl;wS=st;wT=tn;wO=position*length(instanceMatrix[0].xyz);');
    s.fragmentShader=`varying float wG;varying vec2 wS;varying vec4 wT;varying vec3 wO;float glad;
float w3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float m3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(w3(i),w3(i+vec3(1,0,0)),f.x),mix(w3(i+vec3(0,1,0)),w3(i+vec3(1,1,0)),f.x),f.y),mix(mix(w3(i+vec3(0,0,1)),w3(i+vec3(1,0,1)),f.x),mix(w3(i+vec3(0,1,1)),w3(i+1.),f.x),f.y),f.z);}
`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
{vec3 q=wO+wT.w*7.;float a=m3(q*11.),b=m3(q*vec3(70.,26.,70.));diffuseColor.rgb*=mix(vec3(1.),wT.rgb,step(wG,-.5));if(wG<.5)diffuseColor.rgb*=.72+.3*a+.26*b;glad=1.-smoothstep(.01,.05,max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)));}
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.93,.85),clamp(wS.x,0.,1.)*.75);`).replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness,.16,glad);').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=max(wG,0.)*vColor.rgb*(1.2+max(wS.y,0.)*4.)+wS.x*vec3(.4,.3,.2);')};
  const bol=(g,m,a,b,c,x,y,z,rx=0,ry=0,rz=0,n=12)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(1,n,Math.max(5,n*.66|0)),m);o.scale.set(a,b,c);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);g.add(o);return o},
    lid=(g,m,r,l,x,y,z,rx=0,rz=0)=>{const o=new THREE.Mesh(new THREE.CapsuleGeometry(r,l,3,9),m);o.position.set(x,y,z);o.rotation.set(rx,0,rz);g.add(o);return o},
    punt=(g,m,r,l,x,y,z,rx=0,rz=0)=>{const o=new THREE.Mesh(new THREE.ConeGeometry(r,l,9),m);o.position.set(x,y,z);o.rotation.set(rx,0,rz);g.add(o);return o},
    ring=(g,m,r,d,x,y,z,rx=Math.PI/2,s=1)=>{const o=new THREE.Mesh(new THREE.TorusGeometry(r,d,6,16),m);o.position.set(x,y,z);o.rotation.x=rx;o.scale.y=s;g.add(o);return o},
    buis=(g,m,p,r)=>g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q=>new THREE.Vector3(...q))),10,r,6),m));
  const MATEN=[['loper',58],['reus',14],['kolos',6]],Z=[-1,1];
  const BOUW={
    1(){ // aliens
      const gloei=M(0x35ff4a),paars=M(0x9a4fd0),roze=M(0xd77f9a),glow=[gloei],P=(n,c,f)=>part('alien-'+n,c,f,[lijf,lijf2],mat,glow);
      for(const[t,cap]of MATEN){const big=t!=='loper',kolos=t==='kolos';
        P(t+'bekken',cap,g=>{bol(g,lijf,.17,.13,.13,0,0,0);ring(g,zwart,.16,.035,0,.05,0);bol(g,gloei,.035,.035,.02,0,.05,-.18);for(const s of Z)bol(g,lijf,.09,.09,.09,s*.13,-.03,0)});
        P(t+'romp',cap,g=>{bol(g,lijf,.15,.2,.12,0,.12,0);bol(g,lijf,.25,.25,.17,0,.35,0);for(let i=0;i<3;i++)for(const s of Z)bol(g,lijf2,.1,.022,.03,s*.09,.24+i*.07,-.145,0,s*.4,s*.25,8);cy(g,lijf,.055,.07,.16,0,.56,0);for(const s of Z)bol(g,lijf,.1,.1,.1,s*.29,.47,0);for(let i=0;i<5;i++)punt(g,lijf2,.035,.13,0,.1+i*.1,.17,1.2);
          bol(g,zwart,.16,.13,.06,0,.41,-.13);bol(g,gloei,.05,.06,.03,0,.41,-.18);
          if(big)for(const s of Z)for(let i=0;i<2;i++)buis(g,lijf,[[s*.1,.2+i*.2,.12],[s*(.35+i*.05),.25+i*.32,.32],[s*(.55+i*.06),.1+i*.45,.22],[s*(.5+i*.15),-.1+i*.5,.02]],.035-i*.006);
          if(kolos)for(const s of Z){bol(g,paars,.19,.21,.22,s*.4,.74,.06);for(let i=0;i<5;i++)bol(g,gloei,.045,.045,.045,s*.4+Math.cos(i*1.26)*.1,.75+Math.sin(i*1.26)*.1,-.13,0,0,0,8)}});
        P(t+'kop',cap,g=>{cy(g,lijf,.05,.06,.14,0,.03,0);bol(g,lijf,.24,.22,.27,0,.31,.05,0,0,0,18);bol(g,lijf,.125,.15,.13,0,.14,-.05);for(const s of Z){bol(g,zwart,.075,.115,.05,s*.1,.225,-.165,.15,s*-.35,s*.5,14);bol(g,gloei,.018,.026,.012,s*.085,.245,-.215,0,0,s*.5,8);bol(g,zwart,.008,.014,.01,s*.018,.13,-.178,0,0,0,6)}bol(g,zwart,.05,.012,.02,0,.065,-.155);
          if(!big)for(const s of Z){buis(g,lijf,[[s*.09,.48,.02],[s*.14,.6,-.02],[s*.2,.68,-.08]],.011);bol(g,gloei,.03,.03,.03,s*.2,.69,-.08,0,0,0,8)}
          else{for(let i=0;i<9;i++)bol(g,roze,.075,.05,.09,Math.sin(i*2.4)*.13,.47+(i%3)*.015,.05+Math.cos(i*2.4)*.15,0,i,0,8);for(const s of Z)punt(g,lijf2,.045,.22,s*.24,.3,.08,.3,s*-1.2)}
          if(kolos){bol(g,zwart,.06,.05,.04,0,.36,-.2,0,0,0,12);bol(g,gloei,.03,.035,.02,0,.36,-.235,0,0,0,8)}});
        P(t+'bovenarm',cap*2,g=>{bol(g,lijf,.075,.08,.075,0,0,0);lid(g,lijf,.042,.2,0,-.15,0);bol(g,lijf2,.05,.05,.05,0,-.29,0)});
        P(t+'onderarm',cap*2,g=>{lid(g,lijf,.04,.2,0,-.14,0);bol(g,lijf,.055,.06,.05,0,-.31,0);for(let i=0;i<3;i++)lid(g,lijf2,.013,.08,-.04+i*.04,-.36,-.045,.4);cy(g,zwart,.035,.03,.16,0,-.37,.02);cy(g,paars,.05,.05,.03,0,-.42,.02);cy(g,paars,.042,.042,.03,0,-.48,.02);cy(g,zwart,.018,.018,.14,0,-.5,.02);bol(g,gloei,.04,.04,.04,0,-.57,.02,0,0,0,10);bol(g,gloei,.028,.05,.028,0,-.36,.075,0,0,0,8)});
        P(t+'dij',cap*2,g=>{lid(g,lijf,.068,.26,0,-.19,0);bol(g,lijf2,.06,.06,.06,0,-.43,0)});
        P(t+'scheen',cap*2,g=>{lid(g,lijf,.045,.26,0,-.19,0);bol(g,lijf,.075,.04,.1,0,-.42,-.03);for(let i=-1;i<2;i++)lid(g,lijf,.026,.12,i*.055,-.435,-.14,Math.PI/2)})}
      P('drone',58,g=>{bol(g,lijf2,.62,.1,.62,0,0,0,0,0,0,24);bol(g,lijf2,.34,.13,.34,0,.05,0,0,0,0,18);bol(g,zwart,.3,.06,.3,0,-.08,0,0,0,0,16);bol(g,gloei,.15,.05,.15,0,-.13,0,0,0,0,12);bol(g,lijf,.12,.13,.13,0,.24,0,0,0,0,12);for(const s of Z)bol(g,zwart,.035,.055,.025,s*.05,.25,-.11,0,0,s*.5,8);ring(g,gloei,.24,.018,0,.15,0)});
      P('slag',58,g=>{for(let i=0;i<10;i++){const a=i*Math.PI/5;bol(g,gloei,.035,.03,.035,Math.cos(a)*.56,0,Math.sin(a)*.56,0,0,0,6)}})},
    2(){ // gemene kerstmannen
      const gloei=M(0xff2410),huid=M(0xd9a184),neus=M(0xb8432f),zak=M(0x5b3d22),rood=M(0xb80d18),groen=M(0x14652c),glow=[gloei],P=(n,c,f)=>part('kerst-'+n,c,f,[lijf,lijf2],mat,glow);
      const pak=(g,m,l,s,x,y,z,r=0)=>{bx(g,m,s,s,s,x,y,z,0,r,0);bx(g,l,s*1.04,s*1.04,s*.2,x,y,z,0,r,0);bx(g,l,s*.2,s*1.04,s*1.04,x,y,z,0,r,0);for(const q of Z)bol(g,l,s*.18,s*.12,s*.12,x+q*s*.15,y+s*.58,z,0,0,q*.5,6)};
      for(const[t,cap]of MATEN){const big=t!=='loper',kolos=t==='kolos';
        P(t+'bekken',cap,g=>{bol(g,lijf,.25,.19,.22,0,-.01,0);cy(g,zwart,.265,.265,.08,0,.08,0);bx(g,goud,.13,.1,.03,0,.08,-.265);bx(g,zwart,.07,.05,.034,0,.08,-.267)});
        P(t+'romp',cap,g=>{bol(g,lijf,.31,.27,.31,0,.17,-.04,0,0,0,18);bol(g,lijf,.28,.25,.22,0,.4,0,0,0,0,16);for(let i=0;i<7;i++){const y=.0+i*.085,z=-Math.sqrt(Math.max(.03,.115-(y-.18)*(y-.18)*.75))-.015;bol(g,wit,.05,.055,.035,0,y,z,0,0,0,8)}ring(g,wit,.15,.06,0,.57,0);for(const s of Z)bol(g,lijf,.13,.13,.13,s*.3,.46,0);
          bol(g,zak,.27,.33,.2,0,.3,.33);ring(g,zak,.1,.03,0,.62,.32);pak(g,groen,goud,.14,.08,.68,.31,.4);pak(g,rood,wit,.11,-.09,.67,.34,.9);
          if(kolos)for(const s of Z){pak(g,s>0?groen:rood,goud,.32,s*.42,.76,.06);for(let i=0;i<4;i++)cy(g,zwart,.045,.045,.06,s*.42+(i%2-.5)*.13,.76+((i>>1)-.5)*.13,-.115,'z')}});
        P(t+'kop',cap,g=>{bol(g,huid,.15,.17,.15,0,.17,0,0,0,0,14);bol(g,wit,.17,.15,.13,0,.06,-.07);bol(g,wit,.12,.19,.08,0,-.04,-.14,-.25);punt(g,wit,.075,.18,0,-.2,-.15,Math.PI);for(const s of Z){bol(g,wit,.075,.032,.035,s*.06,.115,-.165,0,0,s*-.3,8);bol(g,wit,.06,.12,.09,s*.13,.14,-.03,0,0,0,8);bx(g,wit,.1,.035,.04,s*.062,.262,-.145,0,0,s*.5);bol(g,zwart,.036,.03,.02,s*.058,.215,-.135,0,0,0,8);bol(g,gloei,.021,.021,.014,s*.056,.213,-.153,0,0,0,8);punt(g,wit,.012,.04,s*.03,.062,-.2,Math.PI)}bol(g,neus,.035,.035,.04,0,.165,-.165,0,0,0,8);bol(g,zwart,.05,.022,.02,0,.08,-.19,0,0,0,8);
          ring(g,wit,.15,.048,0,.31,0);punt(g,lijf,.155,.26,0,.43,.01,.12);punt(g,lijf,.09,.24,.07,.53,.05,.3,-1);bol(g,wit,.055,.055,.055,.18,.57,.09,0,0,0,8);if(big)for(const s of Z)punt(g,zwart,.04,.22,s*.16,.38,-.04,-.3,s*-.6)});
        P(t+'bovenarm',cap*2,g=>{bol(g,lijf,.105,.11,.11,0,0,0);lid(g,lijf,.075,.18,0,-.15,0)});
        P(t+'onderarm',cap*2,g=>{lid(g,lijf,.07,.12,0,-.1,0);ring(g,wit,.065,.035,0,-.22,0);bol(g,zwart,.062,.07,.062,0,-.3,0);for(let i=0;i<8;i++)cy(g,i%2?rood:wit,.034,.034,.036,0,-.3-i*.034,.03);cy(g,zwart,.045,.045,.03,0,-.55,.03);cy(g,gloei,.028,.028,.02,0,-.567,.03);buis(g,rood,[[0,-.3,.03],[0,-.22,.05],[0,-.2,.12],[0,-.25,.16]],.03)});
        P(t+'dij',cap*2,g=>{lid(g,lijf,.105,.24,0,-.2,0)});
        P(t+'scheen',cap*2,g=>{lid(g,lijf,.08,.1,0,-.06,0);ring(g,wit,.085,.04,0,-.15,0);cy(g,zwart,.09,.085,.24,0,-.28,0);bol(g,zwart,.088,.07,.17,0,-.4,-.06);bx(g,zwart,.16,.03,.32,0,-.445,-.06)})}
      const vacht=M(0x6b4426),hoorn=M(0xc9ad83);
      P('drone',58,g=>{bol(g,vacht,.17,.18,.36,0,0,.04,0,0,0,16);bol(g,wit,.13,.1,.24,0,-.1,.02);lid(g,vacht,.08,.22,0,.17,-.32,-.6);bol(g,vacht,.095,.1,.12,0,.32,-.42);bol(g,vacht,.06,.06,.12,0,.28,-.54);bol(g,gloei,.05,.05,.05,0,.3,-.655,0,0,0,10);bol(g,wit,.05,.07,.05,0,.1,.4,.5);cy(g,rood,.178,.178,.1,0,.01,-.02,'z');ring(g,goud,.1,.02,0,.16,-.3,1);
        for(const s of Z){bol(g,gloei,.02,.02,.02,s*.075,.36,-.48,0,0,0,6);bol(g,vacht,.025,.07,.03,s*.12,.38,-.36,0,0,s*-1);buis(g,hoorn,[[s*.05,.4,-.4],[s*.13,.55,-.34],[s*.24,.68,-.38],[s*.22,.8,-.46]],.016);buis(g,hoorn,[[s*.13,.55,-.34],[s*.22,.58,-.24],[s*.27,.66,-.2]],.013);buis(g,hoorn,[[s*.2,.63,-.36],[s*.32,.68,-.42],[s*.34,.76,-.46]],.012)}});
      P('slag',240,g=>{lid(g,vacht,.036,.18,0,-.11,0);lid(g,vacht,.026,.15,0,-.3,.03,-.3);bol(g,zwart,.036,.035,.045,0,-.4,.06,0,0,0,8)})},
    3(){ // kippen
      const gloei=M(0xff3a12),rood=M(0xc4141a),geel=M(0xe39a1c),schaal=M(0xf4e3c8),staal=M(0x59605f),nest=M(0x8a6a35),glow=[gloei],P=(n,c,f,v=[lijf,lijf2])=>part('kip-'+n,c,f,v,mat,glow);
      const kopje=(g,big,k)=>{bol(g,lijf,.15,.15,.16,0,.26,-.02,0,0,0,14);punt(g,geel,.065,.17,0,.235,-.23,-Math.PI/2);bol(g,geel,.05,.02,.06,0,.2,-.18,.2);for(const s of Z){bol(g,wit,.045,.05,.03,s*.085,.29,-.135,0,s*-.6,0,10);bol(g,gloei,.022,.026,.014,s*.088,.288,-.163,0,s*-.6,0,8);bx(g,zwart,.09,.022,.03,s*.075,.345,-.15,0,s*-.5,s*.5);bol(g,rood,.032,.065,.025,s*.035,.13,-.17,0,0,0,8)}
        for(let i=0;i<4;i++)bol(g,rood,.028,(big?.1:.075)-(i%2)*.012,.05,0,.42+(i===1?.03:0),-.12+i*.07,-.25+i*.15,0,0,8)};
      for(const[t,cap]of MATEN){const big=t!=='loper',kolos=t==='kolos';
        P(t+'bekken',cap,g=>{bol(g,lijf,.24,.2,.27,0,.02,.04,0,0,0,14)});
        P(t+'romp',cap,g=>{bol(g,lijf,.32,.28,.38,0,.2,.05,-.25,0,0,18);bol(g,lijf,.25,.27,.22,0,.34,-.13,0,0,0,14);for(let i=0;i<9;i++)bol(g,lijf2,.07,.055,.03,Math.sin(i*2.1)*.17,.16+(i%3)*.11,-.33+(Math.abs(Math.sin(i*2.1))*.1),.3,0,0,7);for(let i=0;i<7;i++){const a=(i-3)*.28;bol(g,i%2?lijf2:lijf,.055,big?.32:.24,.025,Math.sin(a)*.26,.42+Math.cos(a)*.17,.44,.55,0,-a,8)}
          if(big){for(let i=0;i<7;i++)bol(g,schaal,.045,.06,.045,-.24+i*.08,.17+i*.055,-.37+Math.abs(i-3)*.03,0,0,-.6,8);buis(g,nest,[[-.3,.12,-.2],[0,.33,-.36],[.3,.54,-.12]],.025)}
          if(kolos)for(const s of Z){ring(g,nest,.17,.06,s*.42,.7,.06);bol(g,nest,.17,.07,.17,s*.42,.68,.06);for(let i=0;i<4;i++)bol(g,schaal,.07,.095,.07,s*.42+Math.cos(i*1.6)*.075,.8,.06+Math.sin(i*1.6)*.075,-.5,0,0,8)}});
        P(t+'kop',cap,g=>{bol(g,lijf,.13,.2,.14,0,.07,0);for(let i=0;i<8;i++)bol(g,lijf2,.045,.09,.025,Math.sin(i*.785)*.14,-.02,Math.cos(i*.785)*.14,0,i*.785,0,6);kopje(g,big);if(t==='reus'){const h=new THREE.Mesh(new THREE.SphereGeometry(.18,14,7,0,6.3,0,1.45),staal);h.position.set(0,.29,.02);g.add(h);ring(g,staal,.18,.018,0,.31,.02)}});
        P(t+'bovenarm',cap*2,g=>{bol(g,lijf,.085,.2,.15,0,-.12,.02,0,0,0,12)});
        P(t+'onderarm',cap*2,g=>{bol(g,lijf,.06,.19,.12,0,-.12,.03);for(let i=0;i<4;i++)bol(g,lijf2,.022,.17,.045,0,-.22-i*.012,.0+i*.05,.25+i*.18,0,0,7);cy(g,staal,.045,.045,.2,0,-.38,-.05);cy(g,zwart,.03,.03,.16,0,-.5,-.05);cy(g,staal,.05,.04,.05,0,-.55,-.05);cy(g,gloei,.028,.028,.012,0,-.577,-.05);bx(g,nest,.05,.1,.07,0,-.3,.0);bol(g,schaal,.04,.055,.04,0,-.38,.02,0,0,0,8)});
        P(t+'dij',cap*2,g=>{bol(g,lijf,.13,.21,.15,0,-.13,0,0,0,0,12);cy(g,geel,.034,.034,.2,0,-.36,0);bol(g,geel,.045,.045,.045,0,-.44,0,0,0,0,8)});
        P(t+'scheen',cap*2,g=>{cy(g,geel,.033,.028,.4,0,-.21,0);for(let i=0;i<3;i++)ring(g,geel,.034,.008,0,-.1-i*.09,0);for(let i=-1;i<2;i++){const o=lid(g,geel,.022,.17,i*.07,-.44,-.1,Math.PI/2);o.rotation.set(Math.PI/2,0,i*.5);punt(g,zwart,.016,.05,i*.12,-.445,-.215+Math.abs(i)*.02,-Math.PI/2)}lid(g,geel,.02,.08,0,-.44,.08,Math.PI/2)})}
      const dons=M(0xf6cf3a),dons2=M(0xe0ae22);
      P('drone',58,g=>{bol(g,dons,.24,.22,.27,0,0,.04,0,0,0,16);bol(g,dons,.17,.17,.17,0,.24,-.12,0,0,0,14);punt(g,geel,.05,.12,0,.22,-.33,-Math.PI/2);for(const s of Z){bol(g,zwart,.055,.055,.03,s*.075,.28,-.255,0,s*-.3,0,10);bol(g,gloei,.028,.028,.014,s*.077,.28,-.28,0,s*-.3,0,8);ring(g,staal,.055,.013,s*.075,.28,-.265,0);cy(g,geel,.014,.014,.16,s*.08,-.26,.05);bol(g,geel,.045,.012,.06,s*.08,-.34,.02,0,0,0,7)}for(let i=0;i<3;i++)bol(g,dons2,.05,.11,.02,(i-1)*.06,.08,.3,.8,0,(1-i)*.4,7);const h=new THREE.Mesh(new THREE.SphereGeometry(.178,14,7,0,6.3,0,1.2),nest);h.position.set(0,.255,-.1);g.add(h);cy(g,staal,.035,.035,.26,0,-.2,-.16,'z')});
      P('slag',120,g=>{bol(g,dons2,.2,.025,.12,.17,0,0,0,0,0,10);for(let i=0;i<3;i++)bol(g,dons,.13,.018,.04,.27,0,-.05+i*.06,0,-.2-i*.15,0,7)})}};
  const klaar=new Set;
  const maak=s=>{if(!s||klaar.has(s))return;klaar.add(s);BOUW[s]()};
  // kleur van huid, pak of veren; kleine verschillen zodat ze niet allemaal gelijk zijn
  const TINT=[null,{loper:[[.2,.42,.16],[.32,.4,.36],[.16,.36,.34]],reus:[[.3,.14,.42],[.12,.34,.2]],kolos:[[.16,.4,.1]],drone:[[.3,.42,.36],[.42,.44,.48]]},
    {loper:[[.52,.012,.02],[.52,.012,.02],[.44,.01,.03],[.02,.2,.05]],reus:[[.34,.008,.014],[.02,.14,.04]],kolos:[[.4,.008,.012]],drone:[[.4,.2,.1]]},
    {loper:[[.86,.82,.74],[.42,.17,.05],[.86,.82,.74],[.06,.055,.06]],reus:[[.3,.1,.03],[.8,.76,.68]],kolos:[[.85,.8,.72]],drone:[[1,1,1]]}];
  // kogels: groene straal, sneeuwbal, ei; en de zware lading van de kolos: plasmabol, cadeau, reuzenei
  const kogelG=new THREE.SphereGeometry(1,10,8),BM=c=>new THREE.MeshBasicMaterial({color:c}),KM=[null,BM(0x59ff5e),BM(0xf4f8ff),BM(0xffe9c4)],REK=[3.4,3.4,1.15,1.4],DIK=[1,1,1.7,1.6];
  const kogel=(s,d)=>{const o=new THREE.Mesh(kogelG,KM[s]);d*=d>.1?1+(DIK[s]-1)*.25:DIK[s];o.scale.set(d,d,d*REK[s]);return o};
  const lading=s=>{const g=new THREE.Group;if(s===2){const r=new THREE.Mesh(new THREE.BoxGeometry(.8,.8,.8),new THREE.MeshLambertMaterial({color:0xc3141c}));g.add(r);for(const q of[[.84,.84,.18],[.18,.84,.84]])g.add(new THREE.Mesh(new THREE.BoxGeometry(...q),new THREE.MeshLambertMaterial({color:0xf2c230})))}else{const o=new THREE.Mesh(kogelG,KM[s]);o.scale.set(.42,.42,s===3?.58:.42);g.add(o)}return g};
  // geluid bij het aanleggen en bij het neergaan
  const stem=(s,d,big,dood)=>{const v=Math.min(dood?.14:.07,(dood?1.6:.8)/(d+3)),k=big?.5:1,r=.9+R()*.2;
    if(s===1){bp(v,dood?.5:.22,(dood?900:500)*k*r,(dood?120:1300)*k,'sine');bp(v*.5,.2,1500*k*r,600*k,'triangle')}
    else if(s===2){if(dood)bp(v,.5,260*k*r,70*k,'sawtooth');else for(let i=0;i<3;i++)setTimeout(()=>bp(v*1.2,.15,190*k*r,120*k,'sawtooth'),i*190)}
    else{if(dood){bp(v,.1,700*k,1500*k*r,'sawtooth');setTimeout(()=>bp(v,.35,1500*k*r,420*k,'sawtooth'),90)}else for(let i=0;i<3;i++)setTimeout(()=>bp(v,i===2?.16:.05,(i===2?620:430)*k*r,(i===2?980:330)*k,'square'),i*95)}};
  return{maak,TINT,kogel,lading,stem}}
