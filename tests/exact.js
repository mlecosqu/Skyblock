// Compare le moteur a une recherche exhaustive : les trois lignes doivent afficher true
const fs=require('fs'),path=require('path'),rd=n=>fs.readFileSync(path.join(__dirname,'..','src',n),'utf8');new Function(rd('data.js')+rd('engine.js')+`
let o={c:26,k:0,ct:22,sl:false,i:220,h:460,d:120,wp:'0.2',st:5,en:1,mp:500,pw:'tous',f:7,no:new Set(P.filter(p=>!/Wise|Superior|Storm|Goldor|Necromancer|Goggles|Precursor/.test(p.n)).map(p=>p.id)),rf:0,gm:'Fine'};
console.log('x250',mpx(250).toFixed(2),'Sighted 250',(36*mpx(250)).toFixed(1),'mul',mul(o));
const g=[...S].map(z=>P.filter(p=>p.s===z&&ok(p,o)).flatMap(p=>variants(p,o))),PO=powers(o);let mm=0;const all=[];for(const a of g[0])for(const b of g[1])for(const c of g[2])for(const d of g[3])for(const q of PO){const s=stats(avec([a,b,c,d],q),o);all.push(s);if(s.fd>mm)mm=s.fd}
const r=three(o).map(x=>stats(x,o));[1-1e-9,.75,.45].forEach((s,j)=>{let b=0;for(const x of all)if(x.fd>=mm*s&&x.ehp>b)b=x.ehp;console.log(j,all.length,Math.abs(b-r[j].ehp)<1e-6*b)});
o={...o,no:new Set(),rf:2};let t=Date.now();for(let i=0;i<4;i++)three(o);console.log((Date.now()-t)/4+' ms')`)()
