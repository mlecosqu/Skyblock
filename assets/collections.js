// Page « Collections » : musée, poissons de Coral, trophées et timecharms. Progression gardée sur l'appareil (carnet.collections).
// Clés : m: don au musée, x: pièce d'ensemble possédée, p: poisson, t: et g: trophée et grenouille par niveau, r: timecharm.
{
  const C = window.COLLECTIONS, F = window.FLIPS, recettes = { ...window.JEU, recettes: F.recettes }, fini = Number.isFinite, boite = $('fiche');
  const CATS = { combat: 'Combat', farming: 'Agriculture', mining: 'Minage', fishing: 'Pêche', foraging: 'Bûcheronnage', dungeoneering: 'Donjons', hunting: 'Chasse', special: 'Objets spéciaux' };
  const NIVEAUX = ['Bronze', 'Argent', 'Or', 'Diamant'], PAS = 60, lies = new Set(C.lies.split(',')), fait = new Set(memoire.lire('collections', []));
  const garder = () => memoire.ecrire('collections', [...fait]);
  const dons = Object.entries(C.musee).flatMap(([cat, l]) => l.map(id => ({ id, cat, xp: C.xp[id] || 0, set: C.sets[id] || null })));
  const parId = new Map(dons.map(d => [d.id, d])), normaux = dons.filter(d => d.cat !== 'special'), speciaux = dons.filter(d => d.cat === 'special');
  const capital = s => s.toLowerCase().split('_').map(m => /^(of|the|and)$/.test(m) ? m : m[0]?.toUpperCase() + m.slice(1)).join(' ').replace(/^./, c => c.toUpperCase());
  // Nom d'un ensemble : le début commun à toutes ses pièces (« Necron »), sinon son identifiant.
  const nomEnsemble = d => {
    const m = d.set.map(p => joli(p).split(' ')); let k = 0;
    while (m.every(x => x[k] && x[k] === m[0][k])) k++;
    return m.length === 1 ? joli(d.set[0]) : `${k ? m[0].slice(0, k).join(' ').replace(/'s$/, '') : capital(d.id)} (ensemble)`;
  };
  const titres = new Map(), titre = d => { if (!titres.has(d.id)) titres.set(d.id, d.set ? nomEnsemble(d) : joli(d.id)); return titres.get(d.id); };
  const vedette = d => d.set ? d.set.find(p => /CHESTPLATE|TUNIC/.test(p)) || d.set[0] : d.id;
  const sansAccent = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  let onglet = 'musee', visibles = PAS, ouvert = null, prix = new Map();

  // Un don plus avancé vaut aussi pour les objets qu'il remplace.
  let couverts = new Map();
  function couvrir() {
    couverts = new Map();
    for (const d of dons) if (fait.has('m:' + d.id)) for (let i = C.suite[d.id], n = 0; i && n < 20; i = C.suite[i], n++) if (!fait.has('m:' + i) && !couverts.has(i)) couverts.set(i, d.id);
  }
  const donne = id => fait.has('m:' + id) || couverts.has(id);

  // Toutes les façons connues d'obtenir un objet : { t: type, n: nom, c: coût ou null, d: précision }.
  const options = () => ({ H: window.HDV.p, achat: 'direct' });
  const monnaie = i => i === 'SKYBLOCK_COIN' ? 'coins' : i.startsWith('SKYBLOCK_') ? capital(i.slice(9)) : joli(i);
  const TYPES = { 'Achat immédiat au bazar': 'bazar', "Ordre d'achat au bazar": 'ordre', 'Vendeur PNJ': 'pnj', 'Hôtel des ventes': 'hdv', Fabrication: 'craft' };
  function moyens(id, vus = []) {
    if (prix.has(id)) return prix.get(id);
    const l = Calc.comparer(Prix.p, recettes, id, 1, options()).map(([n, c]) => ({ t: TYPES[n], n, c })).filter(x => x.t !== 'ordre');
    if ((F.recettes[id] || []).some(r => r.f)) { const f = Calc.comparer(Prix.p, recettes, id, 1, { ...options(), forge: true }).find(x => x[0] === 'Fabrication'); if (f) l.push({ t: 'craft', n: 'Forge', c: f[1], forge: true }); }
    if ((F.recettes[id] || []).length && !l.some(x => x.t === 'craft')) l.push({ t: 'craft', n: F.recettes[id].every(r => r.f) ? 'Forge' : 'Fabrication', c: null, d: "Un ingrédient n'a pas de prix connu.", forge: F.recettes[id].every(r => r.f) });
    const payer = c => { let s = 0; for (const [i, q] of Object.entries(c)) { const u = i === 'SKYBLOCK_COIN' ? 1 : i.startsWith('SKYBLOCK_') || vus.includes(i) || vus.length > 4 ? null : meilleur(i, [...vus, id])?.c; if (!fini(u)) return null; s += u * q; } return s; };
    const contre = c => Object.entries(c).map(([i, q]) => `${nf.format(q)} ${monnaie(i)}`).join(', ');
    for (const [i, q, c, qui] of F.boutiques) if (i === id) { const s = payer(c); l.push({ t: 'pnj', n: `Chez ${qui}`, c: s === null ? null : s / q, d: `Contre ${contre(c)}${q > 1 ? ` les ${q}` : ''}` }); }
    if (l.some(x => x.t === 'pnj' && x.n !== 'Vendeur PNJ')) for (let k = l.length; k--;) if (l[k].n === 'Vendeur PNJ') l.splice(k, 1);
    // Conditions d'accès inconnues : montré, jamais compté comme prix.
    if (C.echanges[id]) l.push({ t: 'pnj', n: 'Menu Trades du jeu', c: null, d: `Contre ${contre(C.echanges[id])}. Il peut falloir débloquer l'échange avant.` });
    if (C.butins[id]) l.push({ t: 'butin', n: 'Butin', c: null, b: C.butins[id] });
    const q = window.QUETES.journal.filter(x => x.gain && joli(id).length > 5 && x.gain.includes(joli(id)));
    for (const x of q) l.push({ t: 'quete', n: `Quête : ${x.nom}`, c: null, q: x.id });
    l.sort((a, b) => (a.c ?? Infinity) - (b.c ?? Infinity));
    if (!vus.length) prix.set(id, l);
    return l;
  }
  const meilleur = (id, vus) => moyens(id, vus).find(x => fini(x.c)) || null;
  // Coût d'un don : pour un ensemble, la somme des pièces qui manquent.
  function cout(d) {
    if (!d.set) { const m = meilleur(d.id); return { c: m ? m.c : null, sans: m ? 0 : 1, par: m ? [m.t] : [], n: m?.n }; }
    const l = d.set.filter(p => !fait.has('x:' + p)).map(p => meilleur(p)), ok = l.filter(Boolean);
    return { c: ok.length === l.length ? ok.reduce((s, m) => s + m.c, 0) : null, partiel: ok.reduce((s, m) => s + m.c, 0), sans: l.length - ok.length, par: [...new Set(ok.map(m => m.t))], n: ok.length ? 'Pièce par pièce' : null };
  }
  const acces = d => { const l = (d.set || [d.id]).flatMap(p => moyens(p).map(m => m.t)); return l.length ? l : ['autre']; };

  const ONGLETS = {
    musee: { n: 'Musée', fait: () => normaux.filter(d => donne(d.id)).length, sur: normaux.length },
    poissons: { n: 'The Fish', l: window.POISSONS.filter(x => !x[3]), p: 'p:' }, trophees: { n: 'Trophy Fish', l: window.TROPHEES, p: 't:', quatre: 1 },
    grenouilles: { n: 'Trophy Frogs', l: window.GRENOUILLES, p: 'g:', quatre: 1 }, timecharms: { n: 'Timecharms', l: window.TIMECHARMS, p: 'r:' },
  };
  const compte = o => o.fait ? o.fait() : o.quatre ? o.l.reduce((s, x) => s + NIVEAUX.filter((_, k) => fait.has(`${o.p}${x[0]}:${k}`)).length, 0) : o.l.filter(x => fait.has(o.p + x[0])).length;
  const total = o => o.sur || o.l.length * (o.quatre ? 4 : 1);
  const tuile = (a, b, c = '') => `<div><span>${a}</span><b>${b}</b>${c ? `<small>${c}</small>` : ''}</div>`;
  const coche = (k, nom, dis = '') => `<label class="col-coche"><input type="checkbox" data-c="${esc(k)}" aria-label="${esc(nom)}"${fait.has(k) || dis ? ' checked' : ''}${dis ? ' disabled' : ''}></label>`;
  const adresse = id => `#${onglet}/${encodeURIComponent(id)}`;
  const NOM_MOYEN = { bazar: 'Bazar', hdv: 'Hôtel des ventes', craft: 'Craft', pnj: 'Boutique', butin: 'Butin', quete: 'Quête' };

  function ligneMusee(x) {
    const { d, k } = x, par = couverts.get(d.id), ok = donne(d.id), prixTxt = ok ? 'Fait' : fini(k.c) ? plein(k.c) : k.partiel ? `${plein(k.partiel)} ou plus` : 'Prix inconnu';
    const voies = [...new Set(d.set ? k.par : acces(d))].slice(0, 3).map(t => NOM_MOYEN[t]).filter(Boolean).join(', ');
    return `<li class="${ok ? 'ok' : ''}">${coche('m:' + d.id, titre(d) + ' donné', par)}<a href="${adresse(d.id)}">${dessin(vedette(d))}<span><b class="r-${rang(d.set ? d.set[0] : d.id)}">${esc(titre(d))}</b>
      <small>${par ? `Compris avec ${esc(titre(parId.get(par)))}` : [CATS[d.cat], d.set && `${d.set.length} pièces`, voies].filter(Boolean).join(' · ')}</small></span></a>
      <span class="col-prix"><b>${prixTxt}</b><small>${d.xp ? `+${d.xp} SkyBlock XP${!ok && fini(k.c) ? `, ${coins(k.c / d.xp)} par point` : ''}` : 'Sans SkyBlock XP'}</small></span></li>`;
  }
  function musee(q) {
    const cat = $('c-cat').value, moyen = $('c-moyen').value, tri = $('c-tri').value, base = cat ? dons.filter(d => d.cat === cat) : normaux;
    const nf0 = normaux.filter(d => donne(d.id)), xp = nf0.reduce((s, d) => s + d.xp, 0), xpt = normaux.reduce((s, d) => s + d.xp, 0), sp = Math.min(C.max.special, speciaux.filter(d => donne(d.id)).length);
    $('c-intro').innerHTML = `<p>Le musée est dans le Hub. Un don compte une seule fois, donne du SkyBlock XP et lie l'objet à ta coopérative. Un ensemble se donne complet. Un objet amélioré compte aussi pour ses versions précédentes, quand la liste le prévoit.</p>${cat === 'special' ? `<p>Le musée accepte ${C.max.special} objets spéciaux au choix parmi cette liste. Ils ne donnent pas de SkyBlock XP.</p>` : ''}`;
    let l = base.map(d => ({ d, k: cout(d) }));
    const reste = l.filter(x => !donne(x.d.id)), connu = reste.reduce((s, x) => s + (x.k.c ?? x.k.partiel ?? 0), 0), sans = reste.filter(x => !fini(x.k.c)).length;
    $('c-tuiles').innerHTML = tuile('Dons faits', `${nf.format(nf0.length)} sur ${nf.format(normaux.length)}`) + tuile('SkyBlock XP du musée', `${nf.format(xp)} sur ${nf.format(xpt)}`) + tuile('Objets spéciaux', `${sp} sur ${C.max.special}`)
      + (cat === 'special' ? '' : tuile(cat ? `Coût du reste, ${CATS[cat].toLowerCase()}` : 'Coût du reste', coins(connu) + ' coins', sans ? `${sans} don${sans > 1 ? 's' : ''} sans prix complet` : ''));
    l = l.filter(x => (!q || sansAccent(titre(x.d) + ' ' + (x.d.set || []).map(joli).join(' ')).includes(q)) && (!$('c-cache').checked || !donne(x.d.id)) && (!moyen || acces(x.d).includes(moyen) || (moyen === 'autre' && acces(x.d).every(t => t === 'quete' || t === 'autre'))));
    const v = { prix: x => x.k.c ?? Infinity, ratio: x => x.d.xp && fini(x.k.c) ? x.k.c / x.d.xp : Infinity, xp: x => -x.d.xp, nom: () => 0 }[tri];
    l.sort((a, b) => { const x = v(a), y = v(b); return (donne(a.d.id) - donne(b.d.id)) || (x < y ? -1 : x > y ? 1 : 0) || titre(a.d).localeCompare(titre(b.d)); });
    return l.map(ligneMusee);
  }

  const RANGS_T = {
    trophees: { pnj: 'Odger', ou: 'Crimson Isle, X -374, Y 207, Z -811', xp: [4, 8, 16, 32], r: [['Novice', 'Bronze ou mieux pour 15 poissons', (n) => n[0] >= 15, 'Bronze Hunter Armor, sac de Trophy Fishing Bronze'], ['Adept', 'Argent ou mieux pour tous', n => n[1] === 18, 'Silver Hunter Armor, sac Silver'], ['Expert', 'Or ou mieux pour tous', n => n[2] === 18, 'Gold Hunter Armor'], ['Master', 'Les quatre niveaux de tous', n => n[3] === 72, 'Diamond Hunter Armor, Diamond the Fish']] },
    grenouilles: { pnj: 'Researcher Ribery', ou: 'Lotus Atoll, X -12, Y 71, Z -7', xp: [3, 6, 12, 24], r: [['Novice', 'Bronze ou mieux pour toutes', n => n[0] === 12, "20 Lotus, Applicant's Statement, sac Bronze"], ['Adept', 'Argent ou mieux pour toutes', n => n[1] === 12, '10 Silver Lotus, voyage rapide vers le Lotus Atoll, sac Silver'], ['Expert', 'Or ou mieux pour toutes', n => n[2] === 12, "5 Gold Lotus, Master's Thesis"], ['Master', 'Les quatre niveaux de toutes', n => n[3] === 48, "Diamond Lotus, PhD's Grimoire, Ribbit the Fish"]] },
  };
  function trophees(q, o) {
    const R = RANGS_T[onglet], a = (x, k) => fait.has(`${o.p}${x[0]}:${k}`), mieux = k => o.l.filter(x => [0, 1, 2, 3].some(j => j >= k && a(x, j))).length, n = [mieux(0), mieux(1), mieux(2), compte(o)];
    $('c-intro').innerHTML = `<p>À rapporter à <b>${R.pnj}</b> (${R.ou}). Chaque prise tire son niveau au hasard : l'or et le diamant sont garantis au bout d'un certain nombre de prises.</p>`;
    $('c-tuiles').innerHTML = R.r.map(([nom, quoi, ok, gain]) => tuile(`Rang ${nom}`, ok(n) ? 'Atteint' : 'À faire', `${quoi}. ${gain}`)).join(''); $('c-intro').innerHTML += `<p>SkyBlock XP des premières prises : <b>${nf.format(o.l.reduce((s, x) => s + R.xp.reduce((t, v, k) => t + (a(x, k) ? v : 0), 0), 0))} sur ${nf.format(o.l.length * R.xp.reduce((s, v) => s + v, 0))}</b>.</p>`;
    return o.l.filter(x => (!q || sansAccent(x[1] + ' ' + x[3]).includes(q)) && (!$('c-cache').checked || ![0, 1, 2, 3].every(k => a(x, k)))).map(x => `<li class="quatre${[0, 1, 2, 3].every(k => a(x, k)) ? ' ok' : ''}"><div class="col-nom">${onglet === 'trophees' ? `<span class="r-${x[2]}">${pixels(OBJETS.poisson)}</span>` : `<span class="r-${x[2]}">${pixels(OBJETS.patte)}</span>`}<span><b class="r-${x[2]}">${esc(x[1])}</b><small>${esc(x[3])}${x[4] ? ` Chance : ${x[4]}.` : ''}</small></span></div>
      <div class="col-niveaux">${NIVEAUX.map((nv, k) => `<label><input type="checkbox" data-c="${o.p}${x[0]}:${k}"${a(x, k) ? ' checked' : ''}>${nv}</label>`).join('')}</div></li>`);
  }
  function poissons(q, o) {
    const n = compte(o), reste = o.l.filter(x => !fait.has('p:' + x[0])).map(x => meilleur(x[0])), ok = reste.filter(Boolean);
    $('c-intro').innerHTML = "<p>Montre chaque poisson « the Fish » à <b>Coral</b>, sur Galatea (Moonglade Marsh, X -627, Y 99, Z -88). Montrer un poisson le lie à ta coopérative. Il existe 39 poissons, mais les quatre du lobby principal ne comptent pas.</p>";
    $('c-tuiles').innerHTML = tuile('Poissons montrés', `${n} sur ${o.l.length}`) + tuile('Respiration gagnée', `+${n * 2}`, '+2 par poisson, plus du Fishing XP') + tuile('SkyBlock XP', `${Math.min(15, n) * 3} sur 45`, '+3 pour chacun des 15 premiers') + tuile('Acheter ceux qui manquent', ok.length ? coins(ok.reduce((s, m) => s + m.c, 0)) + ' coins' : reste.length ? 'Prix inconnu' : 'Rien', reste.length - ok.length ? `${reste.length - ok.length} sans prix connu` : '');
    return window.POISSONS.filter(x => (!q || sansAccent(x[1] + ' ' + x[2]).includes(q)) && (!$('c-cache').checked || !fait.has('p:' + x[0]))).map(x => { const m = meilleur(x[0]), f = fait.has('p:' + x[0]); return `<li class="${f ? 'ok' : ''}">${x[3] ? '<span></span>' : coche('p:' + x[0], x[1] + ' montré')}<a href="${adresse(x[0])}"><span class="r-MYTHIC">${pixels(OBJETS.poisson)}</span><span><b>${esc(x[1])}</b><small>${x[3] ? 'Ne compte pas pour Coral. ' : ''}${esc(x[2])}</small></span></a><span class="col-prix"><b>${f ? 'Fait' : m ? plein(m.c) : 'Prix inconnu'}</b><small>${m && !f ? m.n : ''}</small></span></li>`; });
  }
  const objectif = nom => { for (const z of window.RIFT) { const k = z.t.findIndex(t => t[0] === nom); if (k >= 0) return { z, t: z.t[k], u: `quetes.html#rift-${z.id}/${k + 1}` }; } };
  function timecharms(q, o) {
    $('c-intro').innerHTML = "<p>Les huit timecharms se gagnent dans le Rift et se placent dans la Rift Gallery. Ils ne s'achètent pas. Chaque ligne ouvre l'objectif dans la page Quêtes.</p>";
    $('c-tuiles').innerHTML = tuile('Timecharms placés', `${compte(o)} sur 8`);
    return o.l.filter(x => (!q || sansAccent(x[1] + x[2]).includes(q)) && (!$('c-cache').checked || !fait.has('r:' + x[0]))).map(x => { const b = objectif(x[2]); return `<li class="${fait.has('r:' + x[0]) ? 'ok' : ''}">${coche('r:' + x[0], x[1] + ' placé')}<a href="${b.u}"><span class="r-MYTHIC">${pixels(OBJETS.etoile)}</span><span><b>${esc(x[1])}</b><small>${esc(b.t[1])}</small></span></a><span class="col-prix"><b>Quête</b><small>${esc(b.z.nom)}</small></span></li>`; });
  }

  function rendu() {
    couvrir();
    const o = ONGLETS[onglet], q = sansAccent($('c-q').value.trim());
    $('onglets').innerHTML = Object.entries(ONGLETS).map(([k, x]) => `<a href="#${k}"${k === onglet ? ' aria-current="true"' : ''}><b>${x.n}</b><span>${compte(x)} sur ${total(x)}</span><progress max="${total(x)}" value="${compte(x)}" aria-hidden="true"></progress></a>`).join('');
    $('c-titre').textContent = o.n === 'The Fish' ? 'Les poissons « the Fish »' : o.n;
    for (const e of document.querySelectorAll('.musee')) e.hidden = onglet !== 'musee';
    const l = { musee, poissons, trophees, grenouilles: trophees, timecharms }[onglet](q, o);
    $('c-liste').innerHTML = l.slice(0, visibles).join('') || '<li class="vide">Rien ne correspond à ces filtres.</li>';
    $('c-plus').hidden = l.length <= visibles; $('c-plus').textContent = `Afficher ${Math.min(PAS, l.length - visibles)} de plus (${l.length - visibles} restants)`;
  }

  // Fenêtre d'un objet : toutes les façons de l'obtenir, recette et liste d'achats.
  function blocMoyens(id) {
    const l = moyens(id), m = meilleur(id);
    let h = l.length ? `<ul class="moyens">${l.map(x => `<li${x === m ? ' class="top"' : ''}><div><b>${x.q ? `<a href="quetes.html#${x.q}">${esc(x.n)}</a>` : esc(x.n)}</b>${x.d ? `<small>${esc(x.d)}</small>` : ''}${x.b ? `<small>${x.b.slice(0, 8).map(([n, c]) => esc(n) + (c ? ` : ${esc(c)}` : '')).join('<br>')}${x.b.length > 8 ? `<br>et ${x.b.length - 8} autres` : ''}</small>` : ''}</div>${fini(x.c) ? `<b>${plein(x.c)}</b>` : ''}</li>`).join('')}</ul>` : `<p>Nos sources ne disent pas comment l'obtenir${C.wiki[id] ? ' : regarde sa page sur le wiki' : ''}.</p>`;
    const craft = l.find(x => x.t === 'craft');
    if (craft) {
      const r = Calc.arbre(Prix.p, recettes, id, 1, { ...options(), forge: !!craft.forge, choix: {} }), base = r?.d.r || F.recettes[id][0], req = F.req[id];
      h += `<h3>Recette</h3>${grilleRecette(base, id, r ? plein(r.cout) : 'Coût inconnu')}${req ? `<p>Demande : <b>${esc(req)}</b></p>` : ''}${base.f ? `<p>Durée de forge : <b>${duree(base.f)}</b></p>` : ''}
        ${r ? `<h3>Liste d'achats</h3><p class="releve">Chaque ingrédient est fabriqué si cela revient moins cher que de l'acheter.</p><ul class="articles">${[...r.liste].sort((a, b) => b.c - a.c).map(x => `<li><div class="article">${x.via === 'coins' ? `<b>${plein(x.n)}</b> à payer` : `${dessin(x.id)}<a href="${lieu(x.id)}">${esc(joli(x.id))}</a> <span>(${nf.format(x.n)}x)</span><b>${plein(x.c)}</b>`}</div></li>`).join('')}</ul><p class="actions"><a class="bouton" href="flips.html#${craft.forge ? 'forge' : 'craft'}/${encodeURIComponent(id)}">Voir toutes les étapes</a></p>` : ''}`;
    }
    return h + `<p class="actions">${Prix.p[id] || window.HDV.p[id] ? `<a class="bouton" href="${lieu(id)}">Évolution du prix</a>` : ''}${C.wiki[id] ? `<a class="bouton" href="https://hypixelskyblock.minecraft.wiki/w/${esc(C.wiki[id])}">Page du wiki</a>` : ''}</p>`;
  }
  function detail() {
    const id = ouvert, d = parId.get(id), piece = !d && dons.find(x => x.set?.includes(id)), p = window.POISSONS.find(x => x[0] === id), nomme = d ? titre(d) : p ? p[1] : joli(id);
    const cle = onglet === 'poissons' ? (p && !p[3] ? 'p:' : null) : d ? 'm:' : piece ? 'x:' : null, k = d && cout(d);
    $('f-corps').innerHTML = `<div class="f-tete"><h2 id="f-titre" tabindex="-1" autofocus>${p ? `<span class="r-MYTHIC">${pixels(OBJETS.poisson)}</span>` : dessin(d ? vedette(d) : id)}<span class="r-${p ? 'MYTHIC' : rang(d?.set ? d.set[0] : id)}">${esc(nomme)}</span></h2><button type="button" class="petit" data-fermer>Fermer</button></div>
      ${piece ? `<p><a href="${adresse(piece.id)}">Retour à l'ensemble ${esc(titre(piece))}</a></p>` : ''}
      ${cle ? `<label class="coche"><input type="checkbox" data-c="${esc(cle + id)}"${fait.has(cle + id) || (cle === 'm:' && couverts.has(id)) ? ' checked' : ''}${cle === 'm:' && couverts.has(id) ? ' disabled' : ''}>${{ 'p:': 'Montré à Coral', 'm:': 'Donné au musée', 'x:': 'Je possède cette pièce' }[cle]}</label>` : ''}
      ${p && onglet === 'poissons' ? `<p>${esc(p[2])}</p>` : ''}
      ${d && onglet === 'musee' ? `<div class="tuiles"><div class="neutre"><span>${d.set ? 'Pièces manquantes' : 'Au moins cher'}</span><b>${fini(k.c) ? plein(k.c) : k.partiel ? plein(k.partiel) + ' ou plus' : 'Prix inconnu'}</b></div><div class="neutre"><span>SkyBlock XP</span><b>${d.xp ? '+' + d.xp : 'Aucun'}</b></div></div>` : ''}
      ${!d?.set && lies.has(id) && !p ? '<p>Objet « soulbound » : il ne s\'achète pas à un autre joueur une fois lié.</p>' : ''}
      ${d?.set ? `<h3>Les pièces</h3><ul class="col-liste">${d.set.map(x => { const m = meilleur(x); return `<li>${coche('x:' + x, joli(x) + ' possédé')}<a href="${adresse(x)}">${dessin(x)}<span><b class="r-${rang(x)}">${esc(joli(x))}</b><small>${m ? m.n : [...new Set(moyens(x).map(y => NOM_MOYEN[y.t]))].join(', ') || 'Moyen inconnu'}</small></span></a><span class="col-prix"><b>${m ? plein(m.c) : 'Prix inconnu'}</b></span></li>`; }).join('')}</ul>` : `<h3>Comment l'obtenir</h3>${blocMoyens(id)}`}`;
  }
  function ouvrir() {
    const [o, x] = location.hash.slice(1).split('/'), avant = onglet;
    onglet = Object.hasOwn(ONGLETS, o) ? o : 'musee'; ouvert = null;
    if (x) try { const id = decodeURIComponent(x); if (parId.has(id) || window.POISSONS.some(p => p[0] === id) || dons.some(d => d.set?.includes(id))) ouvert = id; } catch { /* adresse abîmée */ }
    if (avant !== onglet) { visibles = PAS; $('c-q').value = ''; }
    rendu();
    if (ouvert) { detail(); if (!boite.open) boite.showModal(); boite.scrollTop = 0; $('f-titre').focus({ preventScroll: true }); } else if (boite.open) boite.close();
  }
  const fermer = () => { if (ouvert) { history.replaceState(null, '', '#' + onglet); ouvert = null; } if (boite.open) boite.close(); };
  document.addEventListener('change', e => {
    const k = e.target.dataset.c; if (!k) return;
    e.target.checked ? fait.add(k) : fait.delete(k); garder();
    const dans = boite.contains(e.target); rendu(); if (ouvert) detail();
    (dans ? boite : $('c-liste')).querySelector(`[data-c="${CSS.escape(k)}"]`)?.focus({ preventScroll: true });
  });
  boite.addEventListener('close', fermer);
  boite.addEventListener('click', e => { if (e.target === boite || e.target.closest('[data-fermer]')) fermer(); });
  $('c-plus').onclick = () => { const n = visibles; visibles += PAS; rendu(); $('c-liste').children[n]?.querySelector('a, input')?.focus(); };
  $('c-form').addEventListener('submit', e => e.preventDefault());
  $('c-q').addEventListener('input', () => { visibles = PAS; rendu(); });
  $('c-cat').innerHTML = '<option value="">Toutes, sauf objets spéciaux</option>' + Object.entries(CATS).map(([k, n]) => `<option value="${k}">${n} (${C.musee[k].length})</option>`).join('');
  souvenir('collections.vue', ['c-cat', 'c-moyen', 'c-tri', 'c-cache'], () => { visibles = PAS; rendu(); });
  addEventListener('hashchange', ouvrir);
  const relire = () => { prix = new Map(); rendu(); if (ouvert) detail(); };
  Prix.suivre(relire);
  enLigne('hdv.js').then(h => { if (h?.p && h.t > window.HDV.t) { window.HDV = h; relire(); } });
  ouvrir();
}
