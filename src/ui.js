const $=i=>document.getElementById(i),fr=(x,n=0)=>x.toLocaleString('fr-FR',{minimumFractionDigits:n,maximumFractionDigits:n});
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const SL={H:'Casque',C:'Plastron',L:'Jambières',B:'Bottes'},ids=['w','f','c','ct','k','i','h','d','sc','sl','st','rf','gm','en','rc','mp','pw','bud','om'];
let no=new Set(),mine=['WISE_DRAGON_HELMET','WISE_DRAGON_CHESTPLATE','WISE_DRAGON_LEGGINGS','WISE_DRAGON_BOOTS'];
// pieces cochees « J'ai » dans l'arbre ou le calculateur
let have=new Set();try{have=new Set((JSON.parse(localStorage.stuffarbre||'null')||{}).have)}catch(e){}
const own=()=>new Set([...have,...($('om').checked?mine:[])]);
const lim=()=>({bud:PX&&$('bud').value!==''?Math.max(0,+$('bud').value*1e6):null,own:own()});
const by=id=>P.find(p=>p.id===id);
try{const s=JSON.parse(localStorage.stuffmage||'null');if(s){if(!('mp' in s.v))for(const x of['i','h','d'])delete s.v[x];for(const x of ids)if(x in s.v){if($(x).type==='checkbox')$(x).checked=s.v[x];else{const a=$(x).value;$(x).value=s.v[x];if($(x).value==='')$(x).value=a}}no=new Set(s.no);if(s.mine.every(by))mine=s.mine}}catch(e){}
const opt=()=>({w:$('w').value/100,f:+$('f').value,c:+$('c').value,ct:+$('ct').value,k:+$('k').value,i:+$('i').value||0,h:+$('h').value||1,d:+$('d').value||0,wp:$('sc').value,sl:$('sl').checked,st:+$('st').value,rf:+$('rf').value,gm:$('gm').value,en:+$('en').value,rc:$('rc').checked,mp:Math.max(0,+$('mp').value||0),pw:$('pw').value,no,...lim()});
const colr=p=>p.col||(p.s==='H'&&P.find(q=>q.s==='C'&&q.col&&fam(q)===fam(p))||{}).col||(/Goggles/.test(p.n)?'#4b2a7b':/Eye|Heart/.test(p.n)?'#c0392b':/Dragon/.test(p.n)?'#29f0e9':/Aurora/.test(p.n)?'#2841f1':/Perfect|Diamond/.test(p.n)?'#4fe0d8':'#b9c4c9');
const SH={H:{3:[7,11],4:[5,11],5:[4,11],6:[3,11],7:[3,11],8:[3,11],9:[3,11],10:[3,11],11:[3,11],12:[3,11],13:[3,11],14:[3,7,11,11],15:[3,6,11,11],16:[3,6],17:[3,6],18:[3,7],19:[4,7]},
C:{2:[5,8],3:[3,9],4:[1,10],5:[1,11],6:[0,11],7:[0,11],8:[0,11],9:[0,11],10:[0,3,5,11],11:[0,3,5,11],12:[1,3,5,11],13:[5,11],14:[5,11],15:[5,11],16:[5,11],17:[5,11],18:[5,11],19:[4,11],20:[4,11],21:[5,11]},
L:{2:[4,11],3:[4,11],4:[4,11],5:[4,11],6:[4,11],7:[4,11],8:[3,11],9:[3,10],10:[3,9],11:[3,9],12:[3,9],13:[3,9],14:[3,9],15:[4,9],16:[4,9],17:[4,9],18:[4,9],19:[4,9],20:[4,9],21:[4,9]},
B:{5:[4,9],6:[4,9],7:[4,9],8:[4,9],9:[4,9],10:[4,9],11:[4,9],12:[4,9],13:[3,9],14:[2,9],15:[1,9],16:[0,9],17:[0,9],18:[0,9],19:[0,9]}};
const hex=c=>[1,3,5].map(x=>parseInt(c.slice(x,x+2),16)),mixc=(a,b,t)=>a.map((v,i)=>Math.round(v*(1-t)+b[i]*t)),lum=c=>c[0]*.3+c[1]*.59+c[2]*.11;
const FAM=[['gog',/Goggles/],['eye',/Precursor Eye/],['heart',/Heart/],['mask',/Mask|Hat$|Crown|Fedora|Hood/],['dragon',/Dragon|Drake/],['wither',/Storm's|Necron's|Goldor's|Maxor's|^Wither /],['kuudra',/Aurora|Crimson|Terror|Hollow|Fervor|Magma Lord|Blaze|Flaming|Taurus|Moogma|Slug/],['bone',/Necromancer|Skelet|Zombie|Crypt|Rotten|Reaper|Revenant|Revived/],['spider',/Spider|Tarantula|Primordial|Arachne/],['crystal',/Perfect|Diamond|Crystal/],['beast',/Werewolf|Pack|Mastiff/],['cloth',/Shimmering|Mender|Adaptive|Spirit|Thunder|Bouncy/]];
const famOf=p=>(FAM.find(f=>f[1].test(p.n))||['plate'])[0];
const ACC={Storm:'#eaffff',Necron:'#ffb12b',Goldor:'#fff3b0',Maxor:'#ff7bf2',Aurora:'#7df9ff',Crimson:'#ffc02e',Terror:'#ff5bd0',Hollow:'#fff6d8',Fervor:'#ffe14a',Wise:'#ffffff',Superior:'#fff19c',Magma:'#ffb000'};
const cache={};
function art(p){if(cache[p.id])return cache[p.id];
 const N=24,g=Array.from({length:N},()=>Array(N).fill(null)),F=famOf(p);let b=hex(colr(p));if(lum(b)<38)b=mixc(b,[120,110,160],.32);
 const hi=mixc(b,[255,250,225],.42),hh=mixc(b,[255,255,255],.72),lo=mixc(b,[30,10,70],.38),dk=mixc(b,[14,4,40],.68),ol=mixc(b,[8,2,26],.86);
 const ak=Object.keys(ACC).find(k=>p.n.includes(k)),A=ak?hex(ACC[ak]):mixc(b,[255,240,170],.75),gold=[245,196,66],gd=[158,98,26],bone=[236,228,202],bd=[150,136,112];
 const set=(x,y,c)=>{if(x>=0&&x<N&&y>=0&&y<N)g[y][x]=c},sy=(x,y,c)=>{set(x,y,c);set(23-x,y,c)},on=(x,y)=>!!(g[y]&&g[y][x]),so=(x,y,c)=>{if(on(x,y))set(x,y,c);if(on(23-x,y))set(23-x,y,c)};
 const special={gog:1,eye:1,heart:1}[F];
 if(!special){const M=SH[p.s],In=(x,y)=>{const r=M[y];if(!r)return false;const q=x>11?23-x:x;for(let i=0;i<r.length;i+=2)if(q>=r[i]&&q<=r[i+1])return true;return false};
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(In(x,y)){const e=!In(x-1,y)||!In(x+1,y)||!In(x,y-1)||!In(x,y+1);let c=b;
   if(e)c=ol;else if(!In(x,y-2)||!In(x-2,y))c=hi;else if(!In(x,y+2)||!In(x+2,y))c=dk;else if(!In(x+3,y)||!In(x,y+3))c=lo;else if((x*7+y*11)%13===0)c=mixc(b,hi,.45);else if((x*5+y*3)%11===0)c=mixc(b,lo,.5);set(x,y,c)}
  if(p.s==='H'){sy(5,5,hh);if(F!=='mask')for(let x=8;x<11;x++)for(let y=14;y<18;y++)sy(x,y,[16,8,28])}
  if(p.s==='L'){for(let x=4;x<12;x++)so(x,4,F==='bone'?bd:gd),so(x,3,F==='bone'?bone:gold);for(const[x,y]of[[11,3],[11,4],[10,3],[10,4]])so(x,y,A)}
  if(p.s==='B')for(let x=4;x<10;x++)so(x,6,hh),so(x,7,lo)}
 const s=p.s;
 if(F==='dragon'){for(let y=6;y<21;y+=3)for(let x=1;x<12;x++)if((x+(y%2)*2)%4===0){if(on(x,y)&&g[y][x]!==ol)so(x,y,dk),so(x,y-1,hi)}
  if(s==='H'){for(const[x,y]of[[3,4],[2,3],[2,2],[1,1],[3,3]])sy(x,y,bone);sy(1,2,bd);sy(2,4,bd);sy(3,5,bd);sy(9,15,A);sy(8,15,A);for(let y=2;y<9;y++)sy(11,y,y%2?hh:hi)}
  if(s==='C'){for(const[x,y]of[[1,3],[0,2],[2,2],[3,1]])sy(x,y,bone);for(const[x,y]of[[11,8],[10,9],[11,9],[11,10],[10,10],[11,11]])sy(x,y,A);sy(9,9,gd);sy(10,8,gd);sy(10,11,gd);sy(9,10,gd);sy(11,12,gd)}
  if(s==='L')sy(6,12,bone),sy(6,13,bd);if(s==='B'){sy(0,15,bone);sy(2,13,bone);sy(5,4,bone)}}
 if(F==='wither'){const t=mixc(A,b,.2);
  if(s==='H'){for(const[x,y]of[[4,3],[4,2],[8,2],[8,1],[11,1],[11,0],[11,2]])sy(x,y,t);sy(4,1,A);for(let x=4;x<12;x++)so(x,10,ol),so(x,9,t);sy(8,15,A);sy(9,15,A);sy(9,16,t)}
  if(s==='C'){for(const[y,x0]of[[12,6],[15,6],[18,7]])for(let x=x0;x<10;x++)so(x,y,t),so(x,y+1,ol);for(let x=1;x<5;x++)so(x,6,t),so(x,7,ol);for(const[x,y]of ak==='Storm'?[[13,6],[12,7],[11,8],[12,8],[10,9],[11,9],[12,9],[13,9],[12,10],[11,11],[10,12],[11,10]]:[[11,7],[12,7],[10,8],[11,8],[12,8],[13,8],[10,9],[11,9],[12,9],[13,9],[11,10],[12,10]])set(x,y,A)}
  if(s==='L')for(const y of[10,14,18])for(let x=5;x<9;x++)so(x,y,t),so(x,y+1,ol);
  if(s==='B'){for(let x=2;x<9;x++)so(x,15,t);sy(6,10,A);sy(6,11,A);sy(7,10,t);sy(5,11,t);sy(1,14,t)}}
 if(F==='kuudra'){const h2=mixc(A,[255,90,20],p.n.includes('Aurora')||p.n.includes('Hollow')?0:.45),cr={H:[[5,7],[6,8],[7,8],[8,9],[8,10],[7,11],[4,12],[5,13]],C:[[2,6],[3,7],[2,8],[7,9],[8,10],[9,10],[9,11],[8,12],[7,14],[8,15],[9,16],[7,18]],L:[[5,8],[6,9],[6,10],[7,11],[6,13],[5,14],[6,16],[7,17],[6,18]],B:[[5,9],[6,10],[6,11],[7,12],[5,14],[4,15],[3,16],[5,17],[7,17]]}[s];cr.forEach(([x,y],i)=>{so(x,y,i%3?h2:A);if(on(x,y+1)&&i%2)so(x,y+1,dk)});
  if(s==='H'){for(const[x,y]of[[2,6],[1,5],[1,4],[5,3],[5,2],[9,2]])sy(x,y,lo);sy(1,3,A);sy(5,1,A);sy(9,1,A);sy(8,15,A);sy(9,16,h2);sy(11,6,A);sy(11,7,h2)}
  if(s==='C'){for(const[x,y]of[[2,3],[1,3],[1,2],[0,4],[0,5]])sy(x,y,lo);sy(0,3,A);sy(1,1,A);for(const[x,y]of[[11,7],[10,8],[11,9]])sy(x,y,A);sy(11,8,h2)}
  if(s==='B')sy(3,12,A),sy(3,11,lo)}
 if(F==='bone'){if(s==='H'){for(let x=4;x<12;x++)so(x,11,bone),so(x,12,bd);sy(8,15,[255,70,60]);sy(9,15,[255,150,90]);sy(6,13,bone);sy(6,14,bd);for(const[x,y]of[[11,5],[10,6],[11,6],[11,7]])sy(x,y,bone);sy(10,5,bd)}
  if(s==='C'){for(const y of[7,10,13,16])for(let x=7;x<11;x++)so(x,y+(x<9?1:0),bone),so(x,y+1+(x<9?1:0),bd);for(let y=6;y<19;y++)sy(11,y,y%2?bone:bd);sy(2,5,bone);sy(3,5,bone);sy(2,6,bd)}
  if(s==='L')for(const y of[9,10]){sy(6,y,bone);sy(7,y,y===9?bone:bd)}if(s==='L')for(let y=13;y<19;y++)so(6,y,y%2?bone:bd);
  if(s==='B'){for(const x of[1,3,5])sy(x,18,bone),sy(x,17,bd);so(6,10,bone);so(7,10,bone);so(6,11,bd)}}
 if(F==='spider'){const R=[255,60,70];if(s==='H'){for(const[x,y]of[[6,8],[8,7],[8,10],[10,9]])sy(x,y,R);sy(10,8,[255,170,170]);sy(1,9,ol);sy(2,8,ol);sy(1,10,ol);sy(9,18,bone);sy(9,19,bone)}else for(let i=0;i<9;i++){so(11-i,6+i,hh);if(i%3===2)for(let x=0;x<i;x++)so(11-x,6+i,hi)}if(s==='C')for(const[x,y]of[[11,9],[10,10],[11,10],[11,12]])sy(x,y,R)}
 if(F==='crystal'){for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(g[y][x]&&g[y][x]!==ol){const q=(x+y)%8,w=(x-y+48)%10;if(q===0)g[y][x]=hh;else if(q===1)g[y][x]=hi;else if(w===0)g[y][x]=lo}const c=s==='B'?[6,10]:s==='H'?[11,7]:s==='L'?[6,13]:[11,10];sy(c[0],c[1],[255,255,255]);for(const[a,d]of[[1,0],[-1,0],[0,1],[0,-1]])so(c[0]+a,c[1]+d,hh)}
 if(F==='beast'){for(let y=5;y<21;y++)for(let x=0;x<12;x++)if(on(x,y)&&g[y][x]!==ol&&(x+y*2)%5===0)so(x,y,(y%2)?hi:lo);if(s==='H'){for(const[x,y]of[[3,4],[3,3],[4,3],[3,2],[4,4],[5,3]])sy(x,y,b);sy(4,3,[230,140,140]);sy(8,15,gold)}if(s==='B')for(const x of[0,2,4])sy(x,20,bone)}
 if(F==='cloth'||F==='mask'){if(s==='H'){for(let x=4;x<12;x++)so(x,12,gold),so(x,13,gd);if(F==='mask'){for(let x=4;x<12;x++)for(let y=14;y<19;y++)if(x>4||y<18)sy(x,y,y>17||x<5?lo:mixc(b,[255,240,220],.35));for(const[x,y]of[[7,15],[8,15],[7,16],[8,16]])sy(x,y,[18,8,30]);sy(8,15,A)}sy(11,8,A);sy(11,9,A);sy(10,9,gold)}
  if(s==='C'){for(let y=5;y<21;y++)sy(11,y,y%4?gold:gd);for(let x=5;x<11;x++)so(x,19,gold),so(x,20,gd);for(let x=0;x<4;x++)so(x,10,gold);for(const[x,y]of[[8,9],[7,10],[8,10],[9,10],[8,11]])so(x,y,A)}
  if(s==='L')for(let x=4;x<10;x++)so(x,19,gold),so(x,20,gd);if(s==='B')for(let x=0;x<10;x++)so(x,18,gold)}
 if(F==='plate'){for(const y of{H:[7,11],C:[8,13,17],L:[9,14,18],B:[9,13]}[s])for(let x=0;x<12;x++)if(on(x,y)&&g[y][x]!==ol)so(x,y,dk),so(x,y+1,hi);for(const[x,y]of{H:[[5,9],[9,9]],C:[[2,6],[7,10],[7,15]],L:[[6,11],[6,16]],B:[[6,11],[4,16]]}[s])so(x,y,hh)}
 if(F==='gog'){const W=p.n.startsWith('Wither'),Sd=p.n.startsWith('Shadow'),L=W?[90,235,255]:Sd?[190,110,255]:[255,96,96],fr=W?[52,40,74]:Sd?[40,32,66]:[60,56,64],f2=mixc(fr,[255,255,255],.35);
  for(let y=8;y<12;y++)for(let x=0;x<3;x++)sy(x,y,y===8?[150,100,60]:[96,60,34]);
  for(let y=5;y<17;y++)for(let x=2;x<11;x++){const dx=x-6.2,dy=y-10.7,r=Math.hypot(dx,dy);if(r<5.5)sy(x,y,r>4.4?(dx+dy<0?f2:mixc(fr,[0,0,0],.4)):r>3.5?fr:mixc(L,dx+dy>1.5?[20,0,60]:[255,255,255],dx+dy>1.5?.45:dx+dy<-3?.65:.08))}
  sy(11,9,f2);sy(11,10,fr);sy(11,11,fr);for(const[x,y]of[[2,6],[10,6],[6,16]])sy(x,y,gold);if(W){sy(6,4,f2);sy(6,3,fr);sy(6,2,L);sy(3,4,fr);sy(3,3,L)}}
 if(F==='eye'){for(let y=1;y<23;y++)for(let x=1;x<23;x++){const r=Math.hypot(x-11.5,y-11.5);if(r<10.6)set(x,y,r>9.5?[40,14,18]:r>7.6?((x+y)%5?[128,132,142]:[82,86,98]):r>6.7?[62,20,26]:r>4.6?[214,44,40]:r>2.6?[255,132,52]:[30,4,10])}for(const[x,y]of[[8,7],[9,7],[8,8]])set(x,y,[255,236,220]);for(const[x,y]of[[11,2],[2,11],[11,21]])sy(x,y,gold)}
 if(F==='heart'){for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=(x-11.5)/8.6,v=(12-y)/8.6,k=(u*u+v*v-1)**3-u*u*v*v*v;if(k<0)set(x,y,k>-.05?[70,6,20]:x+y<18?[255,150,150]:x+y>27?[140,16,40]:[222,42,62])}for(const[x,y]of[[11,8],[12,9],[11,10],[10,11],[11,12]])set(x,y,A)}
 const cv=document.createElement('canvas');cv.width=cv.height=N;const q=cv.getContext('2d');g.forEach((r,y)=>r.forEach((c,x)=>{if(c){q.fillStyle=`rgb(${c})`;q.fillRect(x,y,1,1)}}));
 return cache[p.id]=cv.toDataURL()}
const icon=p=>`<img class="ic r-${p.r}" src="${art(p)}" alt="">`;
const nom=p=>p.u?`<a href="https://hypixelskyblock.minecraft.wiki/w/${esc(p.u)}" target="_blank" rel="noopener">${esc(p.n)}</a>`:esc(p.n);
function stand(r){const R=(x,y,w,h,f,o=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" opacity="${o}"/>`;let g='';
 for(let y=0;y<9;y++)for(let x=-1;x<8;x++)g+=R(x*24+(y%2?12:0)+1,y*20+1,22,18,(x*7+y*5)%4?'#ffffff':'#000000',.07);
 g+=R(0,184,160,16,'#06303a',.6)+R(40,180,80,8,'#8a5a2b')+R(40,180,80,2,'#c08a4e')+R(76,30,8,150,'#8f5d2f')+R(76,30,3,150,'#b98046')+R(48,66,64,5,'#a06a35');
 const im=(p,x,y,w)=>`<image href="${art(p)}" x="${x}" y="${y}" width="${w}" height="${w}" style="image-rendering:pixelated"/>`;
 return g+im(r[3],50,122,60)+im(r[2],47,98,66)+im(r[1],38,39,84)+im(r[0],53,0,54)}
const pc=x=>(x>=0?'+':'−')+fr(Math.abs(x)*100)+' %';
const need=p=>[p.f&&'F'+p.f+' terminé',p.c&&'combat '+p.c,p.k&&'Kuudra '+['','Basic','Hot','Burning','Fiery','Infernal'][p.k],p.sl&&'Slayer '+p.sl,p.ct&&'Catacombes '+p.ct].filter(Boolean).join(', ')||'aucune condition indiquée';
const line=p=>[p.i&&'+'+p.i+' intelligence',p.a&&'+'+p.a+' % dégâts de sort',p.h&&'+'+p.h+' vie',p.d&&'+'+p.d+' défense'].filter(Boolean).join(', ');
const pwt=r=>r.pw&&r.pw.n?`Pouvoir ${esc(r.pw.n)}, points de réglage en ${r.pw.t}`:'';
const how=v=>v.rf||v.gm?`<em>${[v.rf&&'Reforge '+v.rf,v.gm].filter(Boolean).join(', ')}</em>`:'';
// prix : piece nue, releve par scripts/prices.py. Rien ne s'affiche sans releve
const fm=x=>x>=1e9?fr(x/1e9,2)+' Md':x>=1e6?fr(x/1e6,x<1e8?1:0)+' M':x>=1e3?fr(Math.round(x/1e3))+' k':fr(x);
const pxt=(p,ow)=>{if(!PX)return'';const e=PX[p.id]||{};let t;if(ow.has(p.id))t='Tu l\'as';else if(e.echangeable===false)t='Non échangeable : à obtenir toi-même';
 else{t=e.prix?fm(e.prix)+(e.nb_annonces<3?`, peu fiable (${e.nb_annonces} annonce${e.nb_annonces>1?'s':''})`:''):'Prix inconnu : aucune annonce sans amélioration';if(e.prix_ameliore&&!(e.prix<=e.prix_ameliore))t+=`. Déjà améliorée : vers ${fm(e.prix_ameliore)}`}
 return`<span class="px">${t}</span>`};
const bilan=(r,ow)=>{const l=r.map(v=>v.p).filter(p=>!ow.has(p.id));return{t:l.reduce((s,p)=>s+(prix(p)||0),0),sans:l.filter(p=>!prix(p)),flou:l.some(p=>prix(p)&&PX[p.id].nb_annonces<3)}};
const tot=(r,ow)=>{if(!PX)return'';const b=bilan(r,ow);return`<b>${b.sans.length?'Total partiel':'Total'} : ${fm(b.t)}</b>${b.sans.length?'<br>Sans prix : '+esc(b.sans.map(p=>p.n).join(', ')):''}${b.flou?'<br>Au moins un prix peu fiable, faute d\'annonces.':''}`};
let dirty=0;
function garde(){try{localStorage.stuffmage=JSON.stringify({v:Object.fromEntries(ids.map(x=>[x,$(x).type==='checkbox'?$(x).checked:$(x).value])),no:[...no],mine})}catch(e){}}
function draw(){garde();if($('vc').hidden){dirty=1;return}dirty=0;const o=opt(),r=best(o,o.w);
 $('reset').hidden=!no.size;
 if(!r){$('pieces').textContent=(o.bud==null?'Aucune pièce possible pour un emplacement. Remets les pièces écartées.':'Aucun stuff complet ne tient dans ce budget. Augmente-le, ou coche les pièces que tu as déjà.');for(const x of['stand','total','power'])$(x).innerHTML='';$('ndmg').textContent=$('nehp').textContent='–'}
 const s=r&&stats(r,o);if(r){$('stand').innerHTML=stand(r.map(v=>v.p));$('ndmg').textContent='×'+fr(s.dmg,2);$('nehp').textContent=fr(s.ehp);
 $('pieces').innerHTML=r.map(v=>[v.p,v]).map(([p,v])=>`<div class="piece">${icon(p)}<div><b>${nom(p)}</b>${how(v)}<small>Base : ${line(p)}<br>${esc(need(p))}</small>${pxt(p,o.own)}</div><div class="act"><button data-no="${p.id}" aria-label="Écarter ${esc(p.n)}">Écarter</button>${PX?`<label class="hv"><input type="checkbox" data-h="${p.id}"${have.has(p.id)?' checked':''}>J'ai</label>`:''}</div></div>`).join('');$('total').innerHTML=tot(r,o.own);
 $('power').innerHTML=pwt(r)?`<b>Thaumaturge</b> ${pwt(r)}`:''}
 const rows=r?[['Mélange conseillé',s,'','',r]]:[];for(const [f,n] of [['WISE_DRAGON','Wise Dragon'],['NECROMANCER_LORD','Necromancer Lord'],['WISE_WITHER','Storm'],['AURORA','Aurora']]){const t=['HELMET','CHESTPLATE','LEGGINGS','BOOTS'].map(x=>by(f+'_'+x));if(t.every(p=>p&&ok(p,{...o,no:new Set(),bud:null}))){const q=fit(t,o,o.w);rows.push([n+' complet',stats(q,o),t[1].b,pwt(q),q])}}
 const md=Math.max(...rows.map(x=>x[1].fd)),me=Math.max(...rows.map(x=>x[1].ehp));
 $('cmp').innerHTML=rows.map(([n,x,b,pp,q])=>`<div class="row"><b>${n}</b><div><div class="bar"><i style="width:${x.fd/md*68}%"></i>${fr(Math.round(x.fd/1e3))} k</div><div class="bar"><i class="e" style="width:${x.ehp/me*68}%"></i>${fr(x.ehp)}</div>${pp?`<small>${pp}</small><br>`:''}${PX?`<small>${tot(q,o.own)}</small><br>`:''}${b?`<small>${esc(b)}</small>`:''}</div></div>`).join('');
 const m=mine.map(by);m.forEach((p,n)=>$('ic'+n).innerHTML=icon(p));const mv=fit(m,o,o.w),a=($('minep').innerHTML=pwt(mv)?'Avec ce que tu portes : '+pwt(mv)+'.':'',stats(mv,o)),base=score(a,o.w),full=m.every(p=>fam(p)===fam(m[0]))&&m[0].b;
 const u=P.filter(p=>ok(p,o)&&!mine.includes(p.id)).map(p=>{let bx=null,bg=-1e9,bv;for(const v of variants(p,o)){const x=stats(avec(mv.map(q=>q.p.s===p.s?v:q),mv.pw),o),g=score(x,o.w);if(g>bg)bg=g,bx=x,bv=v}return{p,v:bv,q:m[S.indexOf(p.s)],x:bx,g:bg-base}}).filter(x=>x.g>1e-6).sort((x,y)=>y.g-x.g);
 const seen={},top=u.filter(x=>(seen[x.p.s]=(seen[x.p.s]||0)+1)<=1).slice(0,4);
 $('ups').innerHTML=(top.map(x=>`<div class="up">${icon(x.p)}<div><b>${nom(x.p)}</b>${how(x.v)}<small>remplace ${esc(x.q.n)}<br>${esc(need(x.p))}</small>${pxt(x.p,o.own)}</div><span>${pc(x.x.fd/a.fd-1)} dégâts<br>${pc(x.x.ehp/a.ehp-1)} vie eff.</span></div>`).join('')||'<p>Aucun remplacement seul ne fait mieux avec ces réglages.</p>')+(full&&top.length?`<small>Changer une pièce te fait perdre : ${esc(full)}</small>`:'');}
$('mine').innerHTML=[...S].map((z,n)=>`<label>${SL[z]}<span class="pick"><span id="ic${n}"></span><select id="m${n}">${P.filter(p=>p.s===z).sort((a,b)=>a.n.localeCompare(b.n)).map(p=>`<option value="${p.id}"${p.id===mine[n]?' selected':''}>${esc(p.n)}</option>`).join('')}</select></span></label>`).join('');
let tm;for(const x of ids)if(x!=='bud'&&x!=='om')$(x).addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(draw,60)});
for(const n of[0,1,2,3])$('m'+n).addEventListener('change',e=>{mine[n]=e.target.value;draw()});
$('pieces').addEventListener('click',e=>{const b=e.target.closest('[data-no]');if(b){const p=by(b.dataset.no),t=p.n.split(' - Tier')[0];for(const q of P)if(q.n.split(' - Tier')[0]===t)no.add(q.id);draw()}});
$('reset').addEventListener('click',()=>{no.clear();draw()});
draw();
}</script></body></html>
