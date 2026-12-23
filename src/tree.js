// ===== Arbre du mage =====
const FL=['F1','F2','F3','F4','F5','F6','F7','Master'];
// profil type suppose a chaque etape
const TY={ct:[2,5,8,11,14,18,22,28],c:[16,16,18,20,22,24,26,30],st:[0,0,1,2,3,4,5,5],rf:[1,1,1,1,2,2,2,2],gm:['','','','','Fine','Fine','Fine','Flawless'],en:[1,1,1,1,1,1,1,2],i:[60,80,100,120,150,180,220,300],h:[250,270,300,330,370,410,460,550],d:[60,70,80,90,100,110,120,140],mp:[50,100,150,200,300,400,500,700]};
const four=f=>['HELMET','CHESTPLATE','LEGGINGS','BOOTS'].map(x=>f+'_'+x),WD=four('WISE_DRAGON'),NL=four('NECROMANCER_LORD'),ST=four('WISE_WITHER');
const swap=(a,h)=>[h,...a.slice(1)];
const GU=[[['Wise Dragon complet',WD]],[['Wise Dragon complet',WD],['Dark Goggles, Heavy et Rotten',['DARK_GOGGLES','HEAVY_CHESTPLATE','ROTTEN_LEGGINGS','ROTTEN_BOOTS']]],[['Adaptive complet',four('ADAPTIVE')]],[['Shadow Goggles + 3 Wise Dragon',swap(WD,'SHADOW_GOGGLES')]],[['Shadow Goggles + 3 Wise Dragon',swap(WD,'SHADOW_GOGGLES')]],[['Shadow Goggles + 3 Necromancer Lord',swap(NL,'SHADOW_GOGGLES')]],[['Wither Goggles + 3 Storm',swap(ST,'WITHER_GOGGLES')]],[['Wither Goggles + 3 Storm',swap(ST,'WITHER_GOGGLES')]]];
const ARM=['Dreadlord Sword (dès Catacombes 3)',"Bonzo's Staff (après le F1)","Bonzo's Staff ou Frozen Scythe","Bonzo's Staff, puis Spirit Sceptre après le F4",'Spirit Sceptre','Spirit Sceptre ou Yeti Sword','Spirit Sceptre, Yeti Sword ou Midas Staff','Midas Staff, Hyperion ou Astraea'];
const PET=['Sheep','Sheep','Sheep','Sheep, ou Blue Whale pour survivre','Sheep, ou Blue Whale pour survivre','Sheep ou Blue Whale','Sheep, Blue Whale, ou Wither Skeleton au boss','Sheep, puis Golden Dragon'];
let sel=5,leaf=1,have=new Set(),rich=false,kuu=false;
try{const s=JSON.parse(localStorage.stuffarbre||'null');if(s){sel=Math.min(7,Math.max(0,s.sel|0));have=new Set(s.have);rich=!!s.rich;kuu=!!s.kuu}}catch(e){}
$('trich').checked=rich;$('tkuu').checked=kuu;
const bigs=P.filter(p=>/^Perfect |^Magma Lord|^Thunder|^Flaming|^Taurus|^Moogma|^Slug/.test(p.n)).map(p=>p.id);
const topt=(n,after)=>({f:n+(after?1:0),c:TY.c[n],ct:TY.ct[n],k:kuu?Math.max(0,n-3):0,sl:false,st:TY.st[n],rf:TY.rf[n],gm:TY.gm[n],en:TY.en[n],rc:false,mp:TY.mp[n],pw:n<2?'gratuits':'tous',i:TY.i[n],h:TY.h[n],d:TY.d[n],wp:'dbbb'[n]||'0.2',no:new Set(rich?[]:bigs)});
let memo={};const vk=r=>r.map(v=>v.p.id+v.rf+v.gm).join()+(r.pw?r.pw.n+r.pw.t:'');
function compos(n){const key=[n,rich,kuu].join();if(memo[key])return memo[key];const o=topt(n),l=[],seen={};
 const push=(name,note,r,oo,kind)=>{if(!r)return;const id=(kind==='c'?vk(r):r.map(v=>v.p.id).join());if(seen[id]!==undefined){const q=l[seen[id]];if(name!==q.name&&kind!=='a'&&!q.tags.includes(name))q.tags.push(name);return}seen[id]=l.length;{const q=r.map(v=>v.p.id).join();if(seen[q]===undefined)seen[q]=l.length}l.push({name,note,r,s:stats(r,o),kind,tags:[]})};
 [['Dégâts','Le plus de dégâts sur un combat de 20 secondes.',1],['Équilibré','Le plus de vie effective en gardant au moins 75 % des dégâts maximum.',.5],['Survie','Le plus de vie effective en gardant au moins 45 % des dégâts maximum.',.5]].forEach(([nm,no,w],j)=>{push(nm,no,leaves(n)[j],o,'c');const q=l[l.length-1];if(q.name===nm)q.w=w});
 {const q={...o,bu:1},r=best(q,1);if(r)push('Plus gros sort','Le plus de dégâts par sort, sans regarder la mana. Utile sur un boss court.',r,o,'c')}
 if(n<7){const a=topt(n,1);push('Après ta première victoire','Avec les pièces débloquées en terminant le '+FL[n]+'.',best(a,.8),a,'a')}
 for(const[nm,ids]of GU[n]){const ps=ids.map(by);if(ps.every(Boolean))push(nm,'Pour comparer : conseillé par un guide de la communauté, pas utilisé dans le calcul.',fit(ps,o,.8),o,'g')}
 for(const[nm,ids]of[['Wise Dragon complet',WD],['Necromancer Lord complet',NL],['Storm complet',ST]]){const ps=ids.map(by);if(ps.every(p=>ok(p,{...o,no:new Set()})))push(nm,'Set complet, pour comparer.',fit(ps,o,.8),o,'f')}
 return memo[key]=l}
const lm={},leaves=n=>lm[[n,rich,kuu]]=lm[[n,rich,kuu]]||(PRE[[n,rich,kuu]]?unpack(PRE[[n,rich,kuu]],topt(n)):three(topt(n)));
// resultats calcules d'avance par build.py avec les memes fonctions
function unpack(q,o){const PO=powers(o);return q.map(([v,n,t])=>avec(v.map(([id,rf,gm])=>variants(by(id),o).find(x=>x.rf===rf&&x.gm===gm)),PO.find(x=>x.n===n&&x.t===t)))}
const EM={Mage:['....11...','...1221..','...1221..','....11...','....3....','....3....','....3....','....3....','....3....'],Archer:['..333....','.....3.2.','......32.','111111121','......32.','.....3.2.','..333....','.........','.........'],Berserk:['.......11','......121','.....121.','....121..','.3.121...','..321....','..33.....','.3..3....','3........'],Tank:['111111111','122232221','122232221','133333331','122232221','122232221','.1223221.','..12321..','...111...'],Healer:['.11...11.','1221.1221','122212221','122232221','122333221','.1223221.','..12221..','...121...','....1....']};
const CL={Mage:['#7fe6ff','#ffffff','#b98046'],Archer:['#dfe8ea','#cfd8da','#b98046'],Berserk:['#dfe8ea','#ffffff','#c97a3a'],Tank:['#dfe8ea','#8fa6b3','#d9b84a'],Healer:['#5a1420','#e2455c','#ffffff']};
const glyph=(k,x,y,s)=>EM[k].map((r,j)=>[...r].map((c,i)=>c==='.'?'':`<rect x="${x+i*s}" y="${y+j*s}" width="${s+.05}" height="${s+.05}" fill="${CL[k][c-1]}"/>`).join('')).join('');
function tree(){const done=+$('f').value,X=195,HY=138,Y0=252,ST_=80;let g='';
 const L=(x1,y1,x2,y2,c,w,d='')=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="square" ${d}/>`;
 // branches des autres classes
 for(const[k,x,y]of[['Archer',52,150],['Berserk',98,46],['Tank',292,46],['Healer',338,150]]){g+=L(X,HY,x,y,'#ffffff44',8)+L(X,HY,x,y,'#0b3b47',4,'stroke-dasharray="6 7"');
  g+=`<g opacity=".78"><rect x="${x-27}" y="${y-27}" width="54" height="54" fill="#0d4350" stroke="#ffffff55" stroke-width="3"/>${glyph(k,x-18,y-18,4)}</g><text x="${x}" y="${y+44}" class="tl">${k}</text>`}
 // tronc
 g+=L(X,HY,X,Y0+ST_*7,'#052a33',14);const dn=Math.min(7,done);g+=L(X,HY,X,Y0+ST_*dn,'#ffd23f',6);
 g+=`<rect x="${X-37}" y="${HY-37}" width="74" height="74" fill="#0a2730" stroke="#ffd23f" stroke-width="4"/>${glyph('Mage',X-27,HY-27,6)}<text x="${X}" y="${HY+58}" class="tl b">Mage</text>`;
 for(let n=0;n<8;n++){const y=Y0+n*ST_,sd=n%2?1:-1,ok_=n<done,nx=n===done;
  const a=X+sd*24,b=X+sd*172;g+=L(a,y,b,y,ok_?'#ffd23f':'#ffffff55',4);
  leaves(n).forEach((r,j)=>{const cx=X+sd*(54+j*49),on=n===sel&&j===leaf,all=r.every(v=>have.has(v.p.id));
   g+=`<g class="lf" data-n="${n}" data-l="${j}" role="button" tabindex="0" aria-label="${FL[n]}, ${['dégâts','équilibré','survie'][j]}"><rect x="${cx-23}" y="${y-23}" width="46" height="46" fill="${on?'#3a2508':'#0a2730'}" stroke="${on?'#ffd23f':all?'#55e055':'#8fc7d1'}" stroke-width="${on?4:2}"/><image href="${art(r[1].p)}" x="${cx-19}" y="${y-19}" width="38" height="38" style="image-rendering:pixelated"/></g>`});
  g+=`<g class="lf" data-n="${n}" data-l="1" role="button" tabindex="0" aria-label="Étape ${FL[n]}"><rect x="${X-25}" y="${y-25}" width="50" height="50" transform="rotate(45 ${X} ${y})" fill="${ok_?'#ffd23f':nx?'#ffffff':'#17899c'}" stroke="${n===sel?'#ffffff':'#052a33'}" stroke-width="4"/><text x="${X}" y="${y+6}" class="nd" fill="${ok_||nx?'#0b2a33':'#fff'}">${n===7?'MM':FL[n]}</text></g>`}
 $('tree').innerHTML=g}
function panel(){const l=compos(sel),t=FL[sel]==='Master'?'Master Mode':FL[sel];
 const lf=vk(leaves(sel)[leaf]);
 $('ptit').textContent=sel===7?'Stuffs pour le Master Mode':'Stuffs pour faire le '+t;
 $('pinfo').innerHTML=`<span><b>Arme</b>${esc(ARM[sel])}</span><span><b>Familier</b>${esc(PET[sel])}</span><span><b>Profil type</b>Combat ${TY.c[sel]}, Catacombes ${TY.ct[sel]}, ${TY.st[sel]?TY.st[sel]+' étoile'+(TY.st[sel]>1?'s':''):'sans étoile'}, ${TY.mp[sel]} de Magical Power</span>`;
 const o=topt(sel);
 const tr=leaves(sel),ts=tr.map(r=>stats(r,o)),nm=['Dégâts','Équilibré','Survie'];
 const LN=[['Dégâts sur 20 s',s=>s.fd,v=>fr(Math.round(v/1e3))+' k'],['Puissance par sort',s=>s.dmg,v=>'×'+fr(v,1)],['Sorts lancés en 20 s',s=>s.n,v=>fr(v)],['Intelligence',s=>s.i,v=>fr(Math.round(v))],['Bonus Ability Damage',s=>s.a,v=>'+'+fr(v)+' %'],['Vie',s=>s.h,v=>fr(Math.round(v))],['Défense',s=>s.d,v=>fr(Math.round(v))],['Vie effective',s=>s.ehp,v=>fr(Math.round(v/100)*100)]];
 $('cmp3').innerHTML=`<table><thead><tr><td></td>${tr.map((r,j)=>`<th scope="col"><button data-l="${j}" aria-pressed="${j===leaf}" aria-label="Voir le stuff ${nm[j]}"><span class="ics">${r.map(v=>icon(v.p)).join('')}</span>${nm[j]}</button></th>`).join('')}</tr></thead><tbody><tr><th scope="row">Pouvoir</th>${tr.map(r=>`<td><b>${esc(r.pw.n)}</b><br><span class="pt">${r.pw.t}</span></td>`).join('')}</tr>${LN.map(([n,f,w])=>{const v=ts.map(f),m=Math.max(...v),lo=Math.min(...v);return `<tr><th scope="row">${n}</th>${v.map(x=>`<td${m-lo>1e-6&&m-x<1e-6?' class="top1"':''}>${w(x)}<span class="mb"><i style="width:${m?Math.max(2,x/m*100):0}%"></i></span></td>`).join('')}</tr>`}).join('')}</tbody></table>`;
 $('plist').innerHTML=l.map((c,i)=>{const al=c.w!==undefined?(c.al=c.al||alt(c.r,o,c.w)):[],op=vk(c.r)===lf,late=c.r.filter(v=>v.p.f>o.f),got=c.r.filter(v=>have.has(v.p.id)).length;
  return `<details class="cp"${op?' open':''}><summary><span class="ics">${c.r.map(v=>icon(v.p)).join('')}</span><span class="ct"><b>${esc(c.name)}${c.tags.length?' <i>= '+esc(c.tags.join(', '))+'</i>':''}</b><small>${fr(Math.round(c.s.fd/1e3))} k dégâts, ${fr(Math.round(c.s.ehp/100)*100)} vie eff.${got?`, ${got}/4 pièces`:''}</small></span></summary><p>${esc(c.note)}${late.length&&c.kind!=='a'?` À partir de ta première victoire au F${Math.max(...late.map(v=>v.p.f))}.`:''}</p>${pwt(c.r)?`<p class="pw"><b>Thaumaturge</b> ${pwt(c.r)}</p>`:''}${c.s.b?`<p><b>Bonus de set actif :</b> ${BON[c.s.b]}.</p>`:''}${c.r.map((v,j)=>`<div class="pc">${icon(v.p)}<div><b>${nom(v.p)}</b>${how(v)}<small>${esc(need(v.p))}${al[j]?`<br>Sinon : ${esc(al[j].v.p.n)} (−${fr(Math.max(.1,al[j].l*100),1)} %)`:''}</small></div><label class="hv"><input type="checkbox" data-h="${v.p.id}"${have.has(v.p.id)?' checked':''}>J'ai</label></div>`).join('')}</details>`}).join('');
 $('prev').disabled=sel===0;$('next').disabled=sel===7;
 try{localStorage.stuffarbre=JSON.stringify({sel,have:[...have],rich,kuu})}catch(e){}}
function show(n,l,go){sel=n;leaf=l;tree();panel();if(go&&innerWidth<860)$('pan').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
const hit=e=>{const b=e.target.closest('[data-n]');if(b)show(+b.dataset.n,+b.dataset.l,1)};
$('tree').addEventListener('click',hit);$('tree').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();const b=e.target.closest('[data-n]');if(!b)return;const q=`[data-n="${b.dataset.n}"][data-l="${b.dataset.l}"]`;hit(e);$('tree').querySelector(q)?.focus()}});
$('plist').addEventListener('change',e=>{const h=e.target.dataset.h;if(!h)return;e.target.checked?have.add(h):have.delete(h);document.querySelectorAll(`[data-h="${h}"]`).forEach(x=>x.checked=e.target.checked);tree();try{localStorage.stuffarbre=JSON.stringify({sel,have:[...have],rich,kuu})}catch(x){}});
$('cmp3').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(!b)return;const j=+b.dataset.l;show(sel,j);$('cmp3').querySelector(`[data-l="${j}"]`).focus({preventScroll:true});$('plist').querySelector('details[open]')?.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});
$('prev').addEventListener('click',()=>show(sel-1,leaf));$('next').addEventListener('click',()=>show(sel+1,leaf));
$('back').addEventListener('click',()=>scrollTo({top:0}));
$('trich').addEventListener('change',e=>{rich=e.target.checked;tree();panel()});$('tkuu').addEventListener('change',e=>{kuu=e.target.checked;tree();panel()});
$('tf').value=$('f').value;$('tf').addEventListener('change',e=>{$('f').value=e.target.value;draw();show(Math.min(7,+e.target.value),leaf)});$('f').addEventListener('change',e=>{$('tf').value=e.target.value;tree()});
$('tocalc').addEventListener('click',()=>{const o=topt(sel);$('sc').value=o.wp;for(const k of['c','ct','st','rf','gm','en','i','h','d','mp','pw'])$(k).value=o[k];$('f').value=o.f;$('tf').value=o.f;draw();tree();location.hash='calculateur'});
function view(){const c=location.hash==='#calculateur';$('va').hidden=c;$('vc').hidden=!c;$('na').toggleAttribute('aria-current',!c);$('nc').toggleAttribute('aria-current',c);if(c&&dirty)draw();scrollTo(0,0)}
addEventListener('hashchange',view);view();tree();panel();
