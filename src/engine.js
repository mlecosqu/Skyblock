const P=RAW.map(r=>({id:r[0],n:r[1],s:r[2],i:r[3],a:r[4],h:r[5],d:r[6],f:r[7],c:r[8],k:r[9],sl:r[10],ct:r[11],col:r[12],b:r[13],u:r[14],r:r[15],g:r[16]}));
const S='HCLB';
// bonus des objets de donjon par niveau de Catacombes (0 a 50)
const CATA=[10,15,20,25,31,38,46,55,65];while(CATA.length<51)CATA.push(CATA[CATA.length-1]+10);
const RI={c:0,u:1,r:2,e:3,l:4,m:5};
// toutes les versions ameliorees utiles d'une piece : reforge x gemmes, deja multipliees par Catacombes et etoiles (qui s'additionnent)
// prix : PX = {id: ligne de data/prix.json}, null sans releve. o.bud = budget en pieces, null = sans limite ; o.own = pieces possedees, a 0
let PX=null;
const prix=p=>PX&&PX[p.id]&&PX[p.id].prix||null;
const cout=(p,o)=>o.bud==null||o.own&&o.own.has(p.id)?0:prix(p)||1/0;
function variants(p,o){const R=Math.min(6,RI[p.r]+(o.rc?1:0)),m=mul(o);
 const c=cout(p,o);let ei=0,eh=0,ed=0;if(o.en){eh=o.en===2?90:75;ed=o.en===2?25:20;if(p.s==='H'||p.s==='L')ei=25;if(o.en===2)ei+=100}
 const rf=[['',0,0,0,0]];if(o.rf)for(const[n,st,sl,ad,t]of RF)if((!st||o.rf>1)&&(!sl||sl===p.s))rf.push([n,...t[R],ad]);
 const gs=[['',0,0,0]];if(o.gm&&p.g){gs.length=0;for(const k of 'SRA'){let v={S:0,R:0,A:0};for(const c of p.g){const u='SRA'.includes(c)?c:c==='D'&&k==='S'?'A':k;v[u]++}
   const q=GM,t=[v.S*q.S[o.gm][R],v.R*q.R[o.gm][R],v.A*q.A[o.gm][R]],n=[v.S&&v.S+' saphir'+(v.S>1?'s':''),v.R&&v.R+' rubis',v.A&&v.A+' améthyste'+(v.A>1?'s':'')].filter(Boolean).join(' + ')+' '+o.gm;
   if(!gs.some(x=>x[0]===n))gs.push([n,...t])}}
 const l=[];for(const a of rf)for(const b of gs)l.push({p,rf:a[0],gm:b[0],i:(p.i+a[1]+b[1]+ei)*m,h:(p.h+a[2]+b[2]+eh)*m,d:(p.d+a[3]+b[3]+ed)*m,a:p.a*(1+.1*o.st)+a[4],c});return prune(l)}
// garde les non dominees. La derniere qui en a elimine une passe devant : elle en elimine souvent d'autres
function prune(l){l.sort((x,y)=>y.i-x.i||y.a-x.a||y.h-x.h||y.d-x.d||(x.c||0)-(y.c||0));const k=[],r=new Float64Array(l.length*4);let n=0;
 for(const p of l){const h=p.h,d=p.d,a=p.a,c=p.c||0;let j=0;for(;j<n;j+=4)if(r[j]>=h&&r[j+1]>=d&&r[j+2]>=a&&r[j+3]<=c)break;
  if(j<n){const g=j>>3<<2;for(let z=0;z<4;z++){const v=r[j+z];r[j+z]=r[g+z];r[g+z]=v}}else{k.push(p);r[n]=h;r[n+1]=d;r[n+2]=a;r[n+3]=c;n+=4}}return k}
// combat type : 20 s, 3 sorts par seconde au plus, mana = 100 + intelligence, regeneration 2 % par seconde
// armes : effet de l'intelligence, degats de base, mana, sorts max en 20 s, intelligence de l'arme
const WP={'0.2':[.2,2000,200,60,300],'0.3':[.3,15000,250,20,50],b:[.2,1000,90,60,250],f:[.3,1000,50,60,0],d:[.3,500,40,60,85]};
// pouvoirs du Thaumaturge : nom, pierre a trouver, combat requis, stats de base (int, vie, def), bonus fixes (int, vie, def, Ability Damage)
const PW=[['Pretty',0,0,10.8,1.68,1.2,0,0,0,0],['Simple',0,0,5.4,5.04,3.6,0,0,0,0],['Protected',0,0,0,11.76,10.8,0,0,0,0],['Inspired',0,15,16.2,1.68,1.2,0,0,0,0],['Prepared',0,15,0,12.432,11.28,0,0,0,0],['Sanguisuge',1,10,0,3.36,0,100,0,0,0],['Sighted',1,15,36,0,0,0,0,0,3],['Sweet',1,15,0,15.12,10.8,0,0,0,0],['Adept',1,20,3.6,16.8,9.6,0,100,50,0],['Crumbly',1,20,5.4,10.08,0,0,0,0,0],['Labgrown',1,20,0,0,24,0,0,0,0],['Mythical',1,20,6.12,5.71,4.08,0,150,0,0],['Bizarre',1,25,43.2,0,0,0,0,0,5],['Demonic',1,25,27.72,0,0,0,0,0,0],['Pleasant',1,25,0,13.44,14.4,0,0,0,0],['Healthy',1,30,0,33.6,0,0,200,0,0],['Slender',1,30,9,8.4,6,0,0,100,0]];
const mpx=mp=>29.97*Math.pow(Math.log(.0019*mp+1),1.2);
function powers(o){if(!o.pw||!o.mp)return[{n:'',t:'',i:0,a:0,h:0,d:0}];const x=mpx(o.mp),pt=Math.floor(o.mp/10),l=[];
 for(const[n,st,c,i,h,d,I,H,D,A]of PW)if(o.pw==='tous'?c<=o.c:o.pw==='gratuits'?!st&&c<=o.c:o.pw===n)for(const[t,ti,th,td]of[['intelligence',2,0,0],['vie',0,5,0],['défense',0,0,1]])l.push({n,t,i:i*x+I+ti*pt,a:A,h:h*x+H+th*pt,d:d*x+D+td*pt});
 return l.length?prune(l):[{n:'',t:'',i:0,a:0,h:0,d:0}]}
const mul=o=>1+CATA[Math.max(0,Math.min(50,o.ct|0))]/100+.1*o.st;
const T=20,fam=p=>p.id.replace(/_(HELMET|CHESTPLATE|LEGGINGS|BOOTS)$/,'');
const BON={WISE_DRAGON:'mana des sorts à 2/3',SUPERIOR_DRAGON:'+5 % de stats de combat',ADAPTIVE:'stats selon Catacombes, +50 intelligence'};
const bonus=set=>{const f=fam(set[0].p||set[0]);return BON[f]&&set.every(v=>fam(v.p||v)===f)?f:''};
const casts=(i,o,mc)=>o.bu?1:Math.min(WP[o.wp][3],(100+i)*(1+.02*T)/(WP[o.wp][2]*mc));
function stats(set,o){let i=0,a=0,h=0,d=0,mc=1;for(const p of set){i+=p.i;a+=p.a;h+=p.h;d+=p.d}
 const b=bonus(set);if(b==='ADAPTIVE'){const k=1+.02*Math.floor(o.ct/5);i=i*k+50;h*=k;d*=k}
 const w=set.pw||{i:0,a:0,h:0,d:0};i+=o.i+w.i+WP[o.wp][4]*mul(o);a+=w.a;h+=o.h+w.h;d+=o.d+w.d;if(b==='SUPERIOR_DRAGON'){i*=1.05;h*=1.05;d*=1.05}if(b==='WISE_DRAGON')mc=2/3;
 const dmg=(1+i*WP[o.wp][0]/100)*(1+a/100),n=casts(i,o,mc);return{i,a,h,d,dmg,n,fd:dmg*n*WP[o.wp][1],ehp:h*(1+d/100),b}}
const ok=(p,o)=>p.f<=o.f&&p.c<=o.c&&p.k<=o.k&&p.ct<=o.ct&&(o.sl||!p.sl)&&!o.no.has(p.id)&&(o.bud==null||cout(p,o)<=o.bud);
const score=(s,w)=>w*Math.log(s.fd)+(1-w)*Math.log(s.ehp);
const avec=(r,pw)=>{r.pw=pw;return r};
const SEUIL=[.75,.45];
// parcourt tout : pieces x reforges x gemmes x pouvoirs. mode nombre = score pondere ; mode 'trois' = degats, >=75 %, >=45 %
function solve(o,gs,w){const B=o.bud==null?1/0:o.bud,W=WP[o.wp],k=W[0]/100,wi=W[4]*mul(o),PO=powers(o),ad=1+.02*Math.floor(o.ct/5);
 gs=gs.filter(([g])=>g.every(x=>x.length));
 const pair=(A,Z)=>{const l=[];for(const a of A)for(const b of Z)if(a.c+b.c<=B)l.push({x:a,y:b,i:a.i+b.i,a:a.a+b.a,h:a.h+b.h,d:a.d+b.d,c:a.c+b.c});return l};
 // degats F et vie effective E de deux paires, pour un bonus de set et un pouvoir
 const calc=(b,p)=>{const q=b==='ADAPTIVE'?ad:1,u=b==='SUPERIOR_DRAGON'?1.05:1,mc=b==='WISE_DRAGON'?2/3:1,bi=o.i+p.i+wi+(b==='ADAPTIVE'?50:0),bh=o.h+p.h,bd=o.d+p.d;
  return[(x,y)=>{const i=(bi+(x.i+y.i)*q)*u;return(1+i*k)*(1+(x.a+y.a+p.a)/100)*casts(i,o,mc)*W[1]},(x,y)=>(bh+(x.h+y.h)*q)*u*(1+(bd+(x.d+y.d)*q)*u/100)]};
 // utile(f,e) : une borne haute peut-elle encore changer le resultat ? sinon on saute. Avec un budget, on trie ainsi les paires avant tout
 const listes=(gs,utile)=>gs.map(([g,b])=>{let X=pair(g[0],g[1]),Y=pair(g[2],g[3]);
  if(utile){const fs=PO.map(p=>calc(b,p)),tri=(X,Y)=>{const m=plafond(Y);return X.filter(x=>{const z=m(B-x.c);return z&&fs.some(([F,E])=>utile(F(x,z),E(x,z)))})};X=tri(X,Y);Y=tri(Y,X)}
  X=prune(X);return[X,partners(X,prune(Y),B),b]});
 const loop=(L,cb,utile)=>{for(const[X,Y,b]of L)for(const p of PO){const[F,E]=calc(b,p);
   X.forEach((x,n)=>{const z=Y[n];if(z&&utile(F(x,z.m),E(x,z.m)))for(const g of z.g||(z.g=paquets(z.l,B)))if(utile(F(x,g.m),E(x,g.m)))for(const y of g.l)cb(F(x,y),E(x,y),x,y,p)})}};
 // avec un budget : un echantillon donne vite de bons stuffs, la suite ne garde que ce qui peut faire mieux
 const tout=B===1/0?listes(gs):null,ech=tout||listes(gs.map(([g,b])=>[g.map(l=>echantillon(l,B)),b]));
 const passe=(cb,utile)=>{loop(ech,cb,utile);if(!tout)loop(listes(gs,utile),cb,utile)};
 const out=(x,y,p)=>avec([x.x,x.y,y.x,y.y],p);
 if(w!=='trois'){let m=-1e9,A;const v=(f,e)=>(w?w*Math.log(f):0)+(w<1?(1-w)*Math.log(e):0);passe((f,e,x,y,p)=>{const s=v(f,e);if(s>m){m=s;A=[x,y,p]}},(f,e)=>v(f,e)>m-1e-9);return A?out(...A):null}
 let m=0;passe(f=>{if(f>m)m=f},f=>f>m*(1-1e-12));if(!m)return null;const lim=[1-1e-9,...SEUIL].map(s=>m*s),E=[0,0,0],R=[];
 passe((f,e,x,y,p)=>{for(let j=0;j<3;j++)if(f>=lim[j]&&e>E[j]){E[j]=e;R[j]=[x,y,p]}},(f,e)=>lim.some((s,j)=>f>=s*(1-1e-12)&&e>E[j]*(1-1e-12)));return R.map(a=>out(...a))}
// quelques bonnes pieces a chaque niveau de prix
function echantillon(l,B){const r=new Set();for(const c of[0,B/16,B/8,B/4,B/2,B]){const q=l.filter(v=>v.c<=c);if(q.length)for(const[i,a,h,d]of[[1,0,0,0],[1,8,0,0],[0,0,1,0],[0,0,0,1],[1,4,1,1],[0,0,1,2]]){let m=-1,b;for(const v of q){const s=v.i*i+v.a*a+v.h*h+v.d*d;if(s>m){m=s;b=v}}r.add(b)}}return[...r]}
// rend une fonction : reste de budget -> maximum de chaque stat parmi les paires qui tiennent dedans
function plafond(Y){const T=[...Y].sort((a,b)=>a.c-b.c),M=[];let m={i:0,a:0,h:0,d:0};for(const y of T){m={i:Math.max(m.i,y.i),a:Math.max(m.a,y.a),h:Math.max(m.h,y.h),d:Math.max(m.d,y.d)};M.push(m)}
 return r=>{let a=0,b=T.length;while(a<b){const c=a+b>>1;T[c].c<=r?a=c+1:b=c}return M[a-1]}}
const maxi=l=>{const m={i:-1/0,a:-1/0,h:-1/0,d:-1/0};for(const y of l){if(y.i>m.i)m.i=y.i;if(y.a>m.a)m.a=y.a;if(y.h>m.h)m.h=y.h;if(y.d>m.d)m.d=y.d}return m};
// paquets de 8 paires aux stats proches, chacun avec son maximum : une borne plus serree, donc plus de paquets sautes
function paquets(l,B){const r=[];if(B<1/0){l=[...l].sort((x,y)=>y.i-x.i);const t=[];for(let j=0;j<l.length;j+=64)t.push(...l.slice(j,j+64).sort((x,y)=>y.h-x.h));l=t}for(let j=0;j<l.length;j+=8){const q=l.slice(j,j+8);r.push({l:q,m:maxi(q)})}return r}
// pour chaque paire haute de X : l = les paires basses qui tiennent dans le reste du budget, sans les dominees ; m = le maximum de chaque stat
function partners(X,Y,B){const fini=l=>l.length?{l,m:maxi(l)}:null;
 if(B===1/0){const z=fini(Y);return X.map(()=>z)}
 const R=[],T=[...Y].sort((a,b)=>a.c-b.c),D=(q,p)=>q.i>=p.i&&q.a>=p.a&&q.h>=p.h&&q.d>=p.d;let l=[],n=0,z=null;
 for(const[x,j]of X.map((x,j)=>[x,j]).sort((a,b)=>b[0].c-a[0].c)){let neuf=0;for(;n<T.length&&T[n].c+x.c<=B;n++){const y=T[n];if(l.some(q=>D(q,y)))continue;l=l.filter(q=>!D(y,q));l.push(y);neuf=1}if(neuf)z=fini(l);R[j]=z}return R}
function groups(o){const g=[[[...S].map(z=>prune(P.filter(p=>p.s===z&&ok(p,o)).flatMap(p=>variants(p,o)))),'']];
 for(const f in BON){const ps=[...S].map(z=>P.find(p=>p.s===z&&fam(p)===f));if(ps.every(p=>p&&ok(p,o)))g.push([ps.map(p=>variants(p,o)),f])}return g}
// si le meilleur stuff parmi les pieces payables une par une tient deja dans le budget, inutile de chercher sous contrainte
const paye=(r,o)=>r.reduce((s,v)=>s+cout(v.p,o),0)<=o.bud;
function cherche(o,w){const G=groups(o);if(o.bud==null)return solve(o,G,w);const r=solve({...o,bud:null},G.map(([g,b])=>[g.map(l=>l.map(v=>({...v,c:0}))),b]),w);
 return!r||(w==='trois'?r.every(x=>paye(x,o)):paye(r,o))?r:solve(o,G,w)}
const best=(o,w)=>cherche(o,w),three=o=>cherche(o,'trois'),fit=(ps,o,w)=>{o={...o,bud:null};return solve(o,[[ps.map(p=>variants(p,o)),bonus(ps)]],w)};
// meilleure remplacante de chaque piece, les trois autres restant en place, sans depasser le budget
function alt(r,o,w){const b=score(stats(r,o),w),tot=r.reduce((t,v)=>t+cout(v.p,o),0);return r.map((v,j)=>{const t0=v.p.n.split(' - Tier')[0];let m=-1e9,q=null;for(const p of P)if(p.s===v.p.s&&p.n.split(' - Tier')[0]!==t0&&ok(p,o)&&(o.bud==null||tot-cout(v.p,o)+cout(p,o)<=o.bud))for(const x of variants(p,o)){const s=score(stats(avec(r.map((y,i)=>i===j?x:y),r.pw),o),w);if(s>m){m=s;q=x}}return q&&{v:q,l:1-Math.exp(m-b)}})}

