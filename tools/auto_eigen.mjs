// maakt van ev/<naam>_ruw.json een zware en een lichte versie: node auto_eigen.mjs <map met ev/> <meshopt_simplifier.module.js, hernoemd naar .mjs>
import fs from'fs';const[,,D,M]=process.argv;const{MeshoptSimplifier:S}=await import(M);S.useExperimentalFeatures=true;await S.ready;
for(const n of['ev6','b03x']){const o=JSON.parse(fs.readFileSync(`${D}/ev/${n}_ruw.json`)),v=[],ix=[],vv=[],vi=[];
 for(const g of o.g){const a=g.vast?vv:v,b=g.vast?vi:ix,k=a.length;for(const q of g.v)a.push(q);for(const i of g.i)b.push(i+k)}
 const P=new Float32Array(v.flatMap(q=>q.slice(0,3))),A=new Float32Array(v.flatMap(q=>q.slice(3,6)));
 o.uit=[13000,3000].map(d=>{const[I,e]=S.simplifyWithAttributes(new Uint32Array(ix),P,3,A,3,[.5,.5,.5],null,d*3,.05);const m=new Map,L=[],J=[];for(const i of I){let q=m.get(i);if(q===undefined){m.set(i,q=L.length);L.push(v[i])}J.push(q)}const k=L.length;for(const q of vv)L.push(q);for(const i of vi)J.push(i+k);console.log(n,ix.length/3,'->',I.length/3,'+',vi.length/3,'fout',e.toFixed(4),'punten',L.length);return{v:L,i:J}});
 delete o.g;fs.writeFileSync(`${D}/ev/${n}_uit.json`,JSON.stringify(o))}
