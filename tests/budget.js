// Compare la recherche avec budget a une recherche exhaustive, sur des prix fictifs (certains inconnus)
const fs=require('fs'),path=require('path'),rd=n=>fs.readFileSync(path.join(__dirname,'..','src',n),'utf8');new Function('assert',rd('data.js')+rd('engine.js')+`
let g=7;const al=()=>(g=(g*1103515245+12345)%2147483648)/2147483648,tire=l=>l[Math.floor(al()*l.length)];
let n=0,vides=0,lies=0;
for(let t=0;t<240;t++){
 const F=['WISE_DRAGON','SUPERIOR_DRAGON','ADAPTIVE'][t%3],garde=new Set();
 for(const z of S){const l=P.filter(p=>p.s===z);for(let i=0;i<4;i++)garde.add(tire(l).id);garde.add(l.find(p=>fam(p)===F).id)}
 PX={};for(const p of P)PX[p.id]={prix:al()<.15?null:Math.round(Math.exp(11+al()*7))};
 const own=new Set([...garde].filter(()=>al()<.15));
 const o={f:7,c:40,k:5,ct:Math.floor(al()*40),sl:true,st:t%6,rf:t%4?0:1,gm:'',en:1,rc:false,mp:Math.floor(al()*800),pw:'gratuits',i:al()*600,h:400,d:120,wp:tire(Object.keys(WP)),no:new Set(P.filter(p=>!garde.has(p.id)).map(p=>p.id)),own,bud:t%8?Math.round(Math.exp(12+al()*7)):0};
 const V=[...S].map(z=>P.filter(p=>ok(p,{...o,bud:null})&&p.s===z&&(own.has(p.id)||PX[p.id].prix)).flatMap(p=>variants(p,{...o,bud:null}).map(v=>({...v,k:own.has(p.id)?0:PX[p.id].prix}))));
 const all=[];for(const a of V[0])for(const b of V[1])for(const c of V[2])for(const d of V[3])if(a.k+b.k+c.k+d.k<=o.bud)for(const q of powers(o))all.push(stats(avec([a,b,c,d],q),o));
 const w=[0,.3,.7,1][t%4],r=best(o,w),r3=three(o);n++;
 if(!all.length){assert(r===null&&r3===null,'devrait etre vide');vides++;continue}
 const paye=r=>r.reduce((s,v)=>s+(own.has(v.p.id)?0:PX[v.p.id].prix||1/0),0);
 for(const x of[r,...r3]){assert(paye(x)<=o.bud,'budget depasse');assert(x.every(v=>own.has(v.p.id)||PX[v.p.id].prix),'prix inconnu retenu')}
 const pres=(a,b)=>Math.abs(a-b)<=1e-9*Math.abs(b)+1e-12;let m=-1/0,mf=0;for(const s of all){m=Math.max(m,score(s,w));mf=Math.max(mf,s.fd)}
 assert(pres(score(stats(r,o),w),m),'score '+t);
 [1-1e-9,...SEUIL].forEach((s,j)=>{let e=0;for(const x of all)if(x.fd>=mf*s)e=Math.max(e,x.ehp);assert(pres(stats(r3[j],o).ehp,e),'trois '+t+' '+j)});
 if(stats(r,o).b)lies++;
 alt(r,o,w||.5).forEach((a,j)=>assert(!a||paye(r.map((v,i)=>i===j?a.v:v))<=o.bud,'remplacante trop chere'));
}
console.log(n+' cas, '+vides+' sans solution, '+lies+' avec bonus de set : ok')`)((c,m)=>{if(!c)throw Error(m)});
