const P=RAW.map(r=>({id:r[0],n:r[1],s:r[2],i:r[3],a:r[4],h:r[5],d:r[6],f:r[7],c:r[8],k:r[9],sl:r[10],ct:r[11],col:r[12],b:r[13],u:r[14],r:r[15],g:r[16]}));
const S='HCLB';
// bonus des objets de donjon par niveau de Catacombes (0 a 50)
const CATA=[10,15,20,25,31,38,46,55,65];while(CATA.length<51)CATA.push(CATA[CATA.length-1]+10);
const RI={c:0,u:1,r:2,e:3,l:4,m:5};
// toutes les versions ameliorees utiles d'une piece : reforge x gemmes, deja multipliees par Catacombes et etoiles (qui s'additionnent)
function variants(p,o){const R=Math.min(6,RI[p.r]+(o.rc?1:0)),m=mul(o);
 let ei=0,eh=0,ed=0;if(o.en){eh=o.en===2?90:75;ed=o.en===2?25:20;if(p.s==='H'||p.s==='L')ei=25;if(o.en===2)ei+=100}
 const rf=[['',0,0,0,0]];if(o.rf)for(const[n,st,sl,ad,t]of RF)if((!st||o.rf>1)&&(!sl||sl===p.s))rf.push([n,...t[R],ad]);
 const gs=[['',0,0,0]];if(o.gm&&p.g){gs.length=0;for(const k of 'SRA'){let v={S:0,R:0,A:0};for(const c of p.g){const u='SRA'.includes(c)?c:c==='D'&&k==='S'?'A':k;v[u]++}
   const q=GM,t=[v.S*q.S[o.gm][R],v.R*q.R[o.gm][R],v.A*q.A[o.gm][R]],n=[v.S&&v.S+' saphir'+(v.S>1?'s':''),v.R&&v.R+' rubis',v.A&&v.A+' améthyste'+(v.A>1?'s':'')].filter(Boolean).join(' + ')+' '+o.gm;
   if(!gs.some(x=>x[0]===n))gs.push([n,...t])}}
 const l=[];for(const a of rf)for(const b of gs)l.push({p,rf:a[0],gm:b[0],i:(p.i+a[1]+b[1]+ei)*m,h:(p.h+a[2]+b[2]+eh)*m,d:(p.d+a[3]+b[3]+ed)*m,a:p.a*(1+.1*o.st)+a[4]});return prune(l)}
const dom=(q,p)=>q.i>=p.i&&q.a>=p.a&&q.h>=p.h&&q.d>=p.d;
function prune(l){l.sort((x,y)=>y.i-x.i||y.a-x.a||y.h-x.h||y.d-x.d);const k=[];for(const p of l)if(!k.some(q=>dom(q,p)))k.push(p);return k}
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
const ok=(p,o)=>p.f<=o.f&&p.c<=o.c&&p.k<=o.k&&p.ct<=o.ct&&(o.sl||!p.sl)&&!o.no.has(p.id);
const score=(s,w)=>w*Math.log(s.fd)+(1-w)*Math.log(s.ehp);
const avec=(r,pw)=>{r.pw=pw;return r};
const SEUIL=[.75,.45];
// parcourt tout : pieces x reforges x gemmes x pouvoirs. mode nombre = score pondere ; mode 'trois' = degats, >=75 %, >=45 %
function solve(o,gs,w){const pair=(A,B)=>{const l=[];for(const a of A)for(const b of B)l.push({x:a,y:b,i:a.i+b.i,a:a.a+b.a,h:a.h+b.h,d:a.d+b.d});return prune(l)};
 const W=WP[o.wp],k=W[0]/100,wi=W[4]*mul(o),PO=powers(o),ad=1+.02*Math.floor(o.ct/5),L=gs.filter(([g])=>g.every(x=>x.length)).map(([g,b])=>[pair(g[0],g[1]),pair(g[2],g[3]),b]);if(!L.length)return null;
 const loop=cb=>{for(const[X,Y,b]of L){const q=b==='ADAPTIVE'?ad:1,u=b==='SUPERIOR_DRAGON'?1.05:1,mc=b==='WISE_DRAGON'?2/3:1,pi=b==='ADAPTIVE'?50:0;
  for(const p of PO){const bi=o.i+p.i+wi+pi,bh=o.h+p.h,bd=o.d+p.d;for(const x of X)for(const y of Y){const i=(bi+(x.i+y.i)*q)*u;cb((1+i*k)*(1+(x.a+y.a+p.a)/100)*casts(i,o,mc)*W[1],(bh+(x.h+y.h)*q)*u*(1+(bd+(x.d+y.d)*q)*u/100),x,y,p)}}}};
 const out=(x,y,p)=>avec([x.x,x.y,y.x,y.y],p);
 if(w!=='trois'){let m=-1e9,A;loop((f,e,x,y,p)=>{const v=(w?w*Math.log(f):0)+(w<1?(1-w)*Math.log(e):0);if(v>m){m=v;A=[x,y,p]}});return out(...A)}
 let m=0;loop(f=>{if(f>m)m=f});const lim=[1-1e-9,...SEUIL].map(s=>m*s),E=[0,0,0],R=[];
 loop((f,e,x,y,p)=>{for(let j=0;j<3;j++)if(f>=lim[j]&&e>E[j]){E[j]=e;R[j]=[x,y,p]}});return R.map(a=>out(...a))}
function groups(o){const g=[[[...S].map(z=>prune(P.filter(p=>p.s===z&&ok(p,o)).flatMap(p=>variants(p,o)))),'']];
 for(const f in BON){const ps=[...S].map(z=>P.find(p=>p.s===z&&fam(p)===f));if(ps.every(p=>p&&ok(p,o)))g.push([ps.map(p=>variants(p,o)),f])}return g}
const best=(o,w)=>solve(o,groups(o),w),three=o=>solve(o,groups(o),'trois'),fit=(ps,o,w)=>solve(o,[[ps.map(p=>variants(p,o)),bonus(ps)]],w);
// meilleure remplacante de chaque piece, les trois autres restant en place
function alt(r,o,w){const b=score(stats(r,o),w);return r.map((v,j)=>{const t0=v.p.n.split(' - Tier')[0];let m=-1e9,q=null;for(const p of P)if(p.s===v.p.s&&p.n.split(' - Tier')[0]!==t0&&ok(p,o))for(const x of variants(p,o)){const s=score(stats(avec(r.map((y,i)=>i===j?x:y),r.pw),o),w);if(s>m){m=s;q=x}}return q&&{v:q,l:1-Math.exp(m-b)}})}

