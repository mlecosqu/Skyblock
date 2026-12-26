// Page « Collections » : musée, poissons de Coral, trophées et timecharms. Progression gardée sur l'appareil (carnet.collections).
// Clés : m: don au musée, x: pièce d'ensemble possédée, p: poisson, t: et g: trophée et grenouille par niveau, r: timecharm, v: parchemin de voyage (lu aussi par la carte).
{
  const C = window.COLLECTIONS, F = window.FLIPS, { moyens, meilleur, options, recettes, capital, NOM_MOYEN } = Moyens, fini = Number.isFinite, boite = $('fiche');
  const CATS = EN ? { combat: 'Combat', farming: 'Farming', mining: 'Mining', fishing: 'Fishing', foraging: 'Foraging', dungeoneering: 'Dungeons', hunting: 'Hunting', special: 'Special items' }
    : { combat: 'Combat', farming: 'Agriculture', mining: 'Minage', fishing: 'Pêche', foraging: 'Bûcheronnage', dungeoneering: 'Donjons', hunting: 'Chasse', special: L('Objets spéciaux', 'Special items') };
  const NIVEAUX = ['Bronze', L('Argent', 'Silver'), L('Or', 'Gold'), L('Diamant', 'Diamond')], PAS = 60, lies = new Set(C.lies.split(',')), fait = new Set(memoire.lire('collections', []));
  const garder = () => memoire.ecrire('collections', [...fait]);
  const dons = Object.entries(C.musee).flatMap(([cat, l]) => l.map(id => ({ id, cat, xp: C.xp[id] || 0, set: C.sets[id] || null })));
  const parId = new Map(dons.map(d => [d.id, d])), normaux = dons.filter(d => d.cat !== 'special'), speciaux = dons.filter(d => d.cat === 'special');
  // Nom d'un ensemble : le début commun à toutes ses pièces (« Necron »), sinon son identifiant.
  const nomEnsemble = d => {
    const m = d.set.map(p => joli(p).split(' ')); let k = 0;
    while (m.every(x => x[k] && x[k] === m[0][k])) k++;
    return m.length === 1 ? joli(d.set[0]) : `${k ? m[0].slice(0, k).join(' ').replace(/'s$/, '') : capital(d.id)} ${L('(ensemble)', '(set)')}`;
  };
  const titres = new Map(), titre = d => { if (!titres.has(d.id)) titres.set(d.id, d.set ? nomEnsemble(d) : joli(d.id)); return titres.get(d.id); };
  const vedette = d => d.set ? d.set.find(p => /CHESTPLATE|TUNIC/.test(p)) || d.set[0] : d.id;
  const sansAccent = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  let onglet = 'musee', visibles = PAS, ouvert = null;

  // Un don plus avancé vaut aussi pour les objets qu'il remplace.
  let couverts = new Map();
  function couvrir() {
    couverts = new Map();
    for (const d of dons) if (fait.has('m:' + d.id)) for (let i = C.suite[d.id], n = 0; i && n < 20; i = C.suite[i], n++) if (!fait.has('m:' + i) && !couverts.has(i)) couverts.set(i, d.id);
  }
  const donne = id => fait.has('m:' + id) || couverts.has(id);

  // Coût d'un don : pour un ensemble, la somme des pièces qui manquent.
  function cout(d) {
    if (!d.set) { const m = meilleur(d.id); return { c: m ? m.c : null, sans: m ? 0 : 1, par: m ? [m.t] : [], n: m?.n }; }
    const l = d.set.filter(p => !fait.has('x:' + p)).map(p => meilleur(p)), ok = l.filter(Boolean);
    return { c: ok.length === l.length ? ok.reduce((s, m) => s + m.c, 0) : null, partiel: ok.reduce((s, m) => s + m.c, 0), sans: l.length - ok.length, par: [...new Set(ok.map(m => m.t))], n: ok.length ? L('Pièce par pièce', 'Piece by piece') : null };
  }
  const acces = d => { const l = (d.set || [d.id]).flatMap(p => moyens(p).map(m => m.t)); return l.length ? l : ['autre']; };

  const plus = CollectionsPlus({ fait, garder, tuile: (...a) => tuile(...a), sansAccent, adresse: id => adresse(id) });
  const ONGLETS = {
    musee: { n: L('Musée', 'Museum'), fait: () => normaux.filter(d => donne(d.id)).length, sur: normaux.length },
    objets: { n: L('Collections du jeu', 'In-game collections'), fait: plus.paliersFaits, sur: plus.paliersTotal }, accessoires: { n: L('Accessoires', 'Accessories'), fait: plus.famillesFaites, sur: plus.familles },
    poissons: { n: 'The Fish', l: window.POISSONS.filter(x => !x[3]), p: 'p:' }, trophees: { n: 'Trophy Fish', l: window.TROPHEES, p: 't:', quatre: 1 },
    grenouilles: { n: 'Trophy Frogs', l: window.GRENOUILLES, p: 'g:', quatre: 1 }, timecharms: { n: 'Timecharms', l: window.TIMECHARMS, p: 'r:' },
    voyages: { n: L('Voyages rapides', 'Fast travel'), l: window.VOYAGES.map(v => [v.id, v]), p: 'v:' },
  };
  // Noms gardés sur l'appareil pour l'accueil français : toujours en français.
  const NOMS_FR = { musee: 'Musée', objets: 'Collections du jeu', accessoires: 'Accessoires', voyages: 'Voyages rapides' };
  const compte = o => o.fait ? o.fait() : o.quatre ? o.l.reduce((s, x) => s + NIVEAUX.filter((_, k) => fait.has(`${o.p}${x[0]}:${k}`)).length, 0) : o.l.filter(x => fait.has(o.p + x[0])).length;
  const total = o => o.sur || o.l.length * (o.quatre ? 4 : 1);
  const tuile = (a, b, c = '') => `<div><span>${a}</span><b>${b}</b>${c ? `<small>${c}</small>` : ''}</div>`;
  const coche = (k, nom, dis = '') => `<label class="col-coche"><input type="checkbox" data-c="${esc(k)}" aria-label="${esc(nom)}"${fait.has(k) || dis ? ' checked' : ''}${dis ? ' disabled' : ''}></label>`;
  const adresse = id => `#${onglet}/${encodeURIComponent(id)}`;

  function ligneMusee(x) {
    const { d, k } = x, par = couverts.get(d.id), ok = donne(d.id), prixTxt = ok ? L('Fait', 'Done') : fini(k.c) ? plein(k.c) : k.partiel ? `${plein(k.partiel)} ${L('ou plus', 'or more')}` : L('Prix inconnu', 'Unknown price');
    const voies = [...new Set(d.set ? k.par : acces(d))].slice(0, 3).map(t => NOM_MOYEN[t]).filter(Boolean).join(', ');
    return `<li class="${ok ? 'ok' : ''}">${coche('m:' + d.id, titre(d) + L(' donné', ' donated'), par)}<a href="${adresse(d.id)}">${dessin(vedette(d))}<span><b class="r-${rang(d.set ? d.set[0] : d.id)}">${esc(titre(d))}</b>
      <small>${par ? `${L('Compris avec', 'Included with')} ${esc(titre(parId.get(par)))}` : [CATS[d.cat], d.set && `${d.set.length} ${L('pièces', 'pieces')}`, voies].filter(Boolean).join(' · ')}</small></span></a>
      <span class="col-prix"><b>${prixTxt}</b><small>${d.xp ? `+${d.xp} SkyBlock XP${!ok && fini(k.c) ? `, ${coins(k.c / d.xp)} ${L('par point', 'per point')}` : ''}` : L('Sans SkyBlock XP', 'No SkyBlock XP')}</small></span></li>`;
  }
  function musee(q) {
    const cat = $('c-cat').value, moyen = $('c-moyen').value, tri = $('c-tri').value, base = cat ? dons.filter(d => d.cat === cat) : normaux;
    const nf0 = normaux.filter(d => donne(d.id)), xp = nf0.reduce((s, d) => s + d.xp, 0), xpt = normaux.reduce((s, d) => s + d.xp, 0), sp = Math.min(C.max.special, speciaux.filter(d => donne(d.id)).length);
    $('c-intro').innerHTML = `<p>${L("Le musée est dans le Hub. Un don compte une seule fois, donne du SkyBlock XP et lie l'objet à ta coopérative. Un ensemble se donne complet. Un objet amélioré compte aussi pour ses versions précédentes, quand la liste le prévoit.", 'The museum is in the Hub. A donation counts once, gives SkyBlock XP and binds the item to your co-op. A set must be donated complete. An upgraded item also counts for its previous versions, when the list allows it.')}</p><p>${L("Paliers du musée : le 10 donne Dust the Fish, le 20 donne Eon the Fish et demande 2 000 XP d'objets donnés. Nos sources ne donnent pas les autres.", 'Museum milestones: 10 gives Dust the Fish, 20 gives Eon the Fish and requires 2,000 XP of donated items. Our sources do not give the others.')}</p>${cat === 'special' ? `<p>${L(`Le musée accepte ${C.max.special} objets spéciaux au choix parmi cette liste. Ils ne donnent pas de SkyBlock XP.`, `The museum accepts ${C.max.special} special items of your choice from this list. They give no SkyBlock XP.`)}</p>` : ''}`;
    let l = base.map(d => ({ d, k: cout(d) }));
    const reste = l.filter(x => !donne(x.d.id)), connu = reste.reduce((s, x) => s + (x.k.c ?? x.k.partiel ?? 0), 0), sans = reste.filter(x => !fini(x.k.c)).length;
    $('c-tuiles').innerHTML = tuile(L('Dons faits', 'Donations made'), `${nf.format(nf0.length)} ${L('sur', 'of')} ${nf.format(normaux.length)}`) + tuile(L('SkyBlock XP du musée', 'Museum SkyBlock XP'), `${nf.format(xp)} ${L('sur', 'of')} ${nf.format(xpt)}`) + tuile(L('Objets spéciaux', 'Special items'), `${sp} ${L('sur', 'of')} ${C.max.special}`)
      + (cat === 'special' ? '' : tuile(cat ? `${L('Coût du reste', 'Cost of the rest')}, ${CATS[cat].toLowerCase()}` : L('Coût du reste', 'Cost of the rest'), coins(connu) + ' coins', sans ? L(`${sans} don${sans > 1 ? 's' : ''} sans prix complet`, `${sans} donation${sans > 1 ? 's' : ''} without a full price`) : ''));
    l = l.filter(x => (!q || sansAccent(titre(x.d) + ' ' + (x.d.set || []).map(joli).join(' ')).includes(q)) && (!$('c-cache').checked || !donne(x.d.id)) && (!moyen || acces(x.d).includes(moyen) || (moyen === 'autre' && acces(x.d).every(t => t === 'quete' || t === 'autre'))));
    const v = { prix: x => x.k.c ?? Infinity, ratio: x => x.d.xp && fini(x.k.c) ? x.k.c / x.d.xp : Infinity, xp: x => -x.d.xp, nom: () => 0 }[tri];
    l.sort((a, b) => { const x = v(a), y = v(b); return (donne(a.d.id) - donne(b.d.id)) || (x < y ? -1 : x > y ? 1 : 0) || titre(a.d).localeCompare(titre(b.d)); });
    return l.map(ligneMusee);
  }

  // Ce que chaque don rapporte : son XP, et celui des dons moins avancés qu'il remplace.
  const donsAPrendre = () => ($('c-cat').value ? dons.filter(d => d.cat === $('c-cat').value) : normaux).filter(d => !donne(d.id)).map(d => {
    const avec = []; for (let i = C.suite[d.id], n = 0; i && n < 20; i = C.suite[i], n++) if (!donne(i) && parId.has(i)) avec.push(i);
    return { id: d.id, nom: titre(d), icone: vedette(d), c: cout(d).c, g: d.xp, avec };
  });

  const RANGS_T = {
    trophees: { pnj: 'Odger', ou: 'Crimson Isle, X -374, Y 207, Z -811', xp: [4, 8, 16, 32], r: [['Novice', L('Bronze ou mieux pour 15 poissons', 'Bronze or better for 15 fish'), (n) => n[0] >= 15, L('Bronze Hunter Armor, sac de Trophy Fishing Bronze', 'Bronze Hunter Armor, Bronze Trophy Fishing Sack')], ['Adept', L('Argent ou mieux pour tous', 'Silver or better for all'), n => n[1] === 18, L('Silver Hunter Armor, sac Silver', 'Silver Hunter Armor, Silver Sack')], ['Expert', L('Or ou mieux pour tous', 'Gold or better for all'), n => n[2] === 18, 'Gold Hunter Armor'], ['Master', L('Les quatre niveaux de tous', 'All four tiers of each'), n => n[3] === 72, 'Diamond Hunter Armor, Diamond the Fish']] },
    grenouilles: { pnj: 'Researcher Ribery', ou: 'Lotus Atoll, X -12, Y 71, Z -7', xp: [3, 6, 12, 24], r: [['Novice', L('Bronze ou mieux pour toutes', 'Bronze or better for all'), n => n[0] === 12, L("20 Lotus, Applicant's Statement, sac Bronze", "20 Lotus, Applicant's Statement, Bronze Sack")], ['Adept', L('Argent ou mieux pour toutes', 'Silver or better for all'), n => n[1] === 12, '10 Silver Lotus, sac Silver'], ['Expert', L('Or ou mieux pour toutes', 'Gold or better for all'), n => n[2] === 12, "5 Gold Lotus, Master's Thesis"], ['Master', L('Les quatre niveaux de toutes', 'All four tiers of each'), n => n[3] === 48, "Diamond Lotus, PhD's Grimoire, Ribbit the Fish"]] },
  };
  function trophees(q, o) {
    const R = RANGS_T[onglet], a = (x, k) => fait.has(`${o.p}${x[0]}:${k}`), mieux = k => o.l.filter(x => [0, 1, 2, 3].some(j => j >= k && a(x, j))).length, n = [mieux(0), mieux(1), mieux(2), compte(o)];
    $('c-intro').innerHTML = `<p>${L('À rapporter à', 'Bring them to')} <b>${R.pnj}</b> (${R.ou}). ${L("Chaque prise tire son niveau au hasard : l'or et le diamant sont garantis au bout d'un certain nombre de prises.", 'Each catch gets a random tier: gold and diamond are guaranteed after a certain number of catches.')}</p>`;
    $('c-tuiles').innerHTML = R.r.map(([nom, quoi, ok, gain]) => tuile(L(`Rang ${nom}`, `${nom} rank`), ok(n) ? L('Atteint', 'Reached') : L('À faire', 'To do'), `${quoi}. ${gain}`)).join(''); $('c-intro').innerHTML += `<p>${L('SkyBlock XP des premières prises :', 'SkyBlock XP from first catches:')} <b>${nf.format(o.l.reduce((s, x) => s + R.xp.reduce((t, v, k) => t + (a(x, k) ? v : 0), 0), 0))} ${L('sur', 'of')} ${nf.format(o.l.length * R.xp.reduce((s, v) => s + v, 0))}</b>.</p>`;
    return o.l.filter(x => (!q || sansAccent(x[1] + ' ' + x[3]).includes(q)) && (!$('c-cache').checked || ![0, 1, 2, 3].every(k => a(x, k)))).map(x => `<li class="quatre${[0, 1, 2, 3].every(k => a(x, k)) ? ' ok' : ''}"><div class="col-nom">${onglet === 'trophees' ? `<span class="r-${x[2]}">${Icones.image('poisson,4fb0c8,2a6a8a,e0ecec')}</span>` : `<span class="r-${x[2]}">${Icones.image('patte,6ab03a')}</span>`}<span><b class="r-${x[2]}">${esc(x[1])}</b><small>${esc(x[3])}${x[4] ? ` ${L('Chance :', 'Chance:')} ${EN ? x[4].replace(' %', '%') : x[4]}.` : ''}</small></span></div>
      <div class="col-niveaux">${NIVEAUX.map((nv, k) => `<label><input type="checkbox" data-c="${o.p}${x[0]}:${k}"${a(x, k) ? ' checked' : ''}>${nv}</label>`).join('')}</div></li>`);
  }
  function poissons(q, o) {
    const n = compte(o), reste = o.l.filter(x => !fait.has('p:' + x[0])).map(x => meilleur(x[0])), ok = reste.filter(Boolean);
    $('c-intro').innerHTML = L("<p>Montre chaque poisson « the Fish » à <b>Coral</b>, sur Galatea (Moonglade Marsh, X -627, Y 99, Z -88). Montrer un poisson le lie à ta coopérative. Il existe 39 poissons, mais les quatre du lobby principal ne comptent pas.</p>", `<p>Show each "the Fish" to <b>Coral</b>, on Galatea (Moonglade Marsh, X -627, Y 99, Z -88). Showing a fish binds it to your co-op. There are 39 fish, but the four from the main lobby do not count.</p>`);
    $('c-tuiles').innerHTML = tuile(L('Poissons montrés', 'Fish shown'), `${n} ${L('sur', 'of')} ${o.l.length}`) + tuile(L('Respiration gagnée', 'Respiration gained'), `+${n * 2}`, L('+2 par poisson, plus du Fishing XP', '+2 per fish, plus Fishing XP')) + tuile('SkyBlock XP', `${Math.min(15, n) * 3} ${L('sur', 'of')} 45`, L('+3 pour chacun des 15 premiers', '+3 for each of the first 15')) + tuile(L('Acheter ceux qui manquent', 'Buying the missing ones'), ok.length ? coins(ok.reduce((s, m) => s + m.c, 0)) + ' coins' : reste.length ? L('Prix inconnu', 'Unknown price') : L('Rien', 'Nothing'), reste.length - ok.length ? `${reste.length - ok.length} ${L('sans prix connu', 'with no known price')}` : '');
    return window.POISSONS.filter(x => (!q || sansAccent(x[1] + ' ' + x[2]).includes(q)) && (!$('c-cache').checked || !fait.has('p:' + x[0]))).map(x => { const m = meilleur(x[0]), f = fait.has('p:' + x[0]); return `<li class="${f ? 'ok' : ''}">${x[3] ? '<span></span>' : coche('p:' + x[0], x[1] + L(' montré', ' shown'))}<a href="${adresse(x[0])}"><span class="r-MYTHIC">${Icones.image('poisson,4fb0c8,2a6a8a,e0ecec')}</span><span><b>${esc(x[1])}</b><small>${x[3] ? L('Ne compte pas pour Coral. ', 'Does not count for Coral. ') : ''}${esc(x[2])}</small></span></a><span class="col-prix"><b>${f ? L('Fait', 'Done') : m ? plein(m.c) : L('Prix inconnu', 'Unknown price')}</b><small>${m && !f ? m.n : ''}</small></span></li>`; });
  }
  const objectif = nom => { for (const z of window.RIFT) { const k = z.t.findIndex(t => t[0] === nom); if (k >= 0) return { z, t: z.t[k], u: `quetes.html#rift-${z.id}/${k + 1}` }; } };
  function timecharms(q, o) {
    $('c-intro').innerHTML = L("<p>Les huit timecharms se gagnent dans le Rift et se placent dans la Rift Gallery. Ils ne s'achètent pas. Chaque ligne ouvre l'objectif dans la page Quêtes.</p>", "<p>The eight timecharms are earned in the Rift and placed in the Rift Gallery. They cannot be bought. Each line opens the objective on the Quests page.</p>");
    $('c-tuiles').innerHTML = tuile(L('Timecharms placés', 'Timecharms placed'), `${compte(o)} ${L('sur', 'of')} 8`);
    return o.l.filter(x => (!q || sansAccent(x[1] + x[2]).includes(q)) && (!$('c-cache').checked || !fait.has('r:' + x[0]))).map(x => { const b = objectif(x[2]); return `<li class="${fait.has('r:' + x[0]) ? 'ok' : ''}">${coche('r:' + x[0], x[1] + L(' placé', ' placed'))}<a href="${b.u}"><span class="r-MYTHIC">${Icones.image('etoile,f2c234')}</span><span><b>${esc(x[1])}</b><small>${esc(b.t[1])}</small></span></a><span class="col-prix"><b>${L('Quête', 'Quest')}</b><small>${esc(b.z.nom)}</small></span></li>`; });
  }

  // Parchemins de voyage : le craft et l'achat sont montrés côte à côte.
  function voyages(q, o) {
    const reste = o.l.filter(x => !fait.has('v:' + x[0])).map(x => meilleur(x[0])), ok = reste.filter(Boolean);
    $('c-intro').innerHTML = `<p>${L('Un Travel Scroll ajoute sa destination au menu Fast Travel pour toujours. Utilise-le une fois, puis tape sa commande. Coche ceux que tu as : la <a href="fairy-souls.html">carte des fairy souls</a> peut alors partir de tes warps.', 'A Travel Scroll adds its destination to the Fast Travel menu forever. Use it once, then type its command. Check the ones you have: the <a href="fairy-souls.html">fairy soul map</a> can then start from your warps.')}</p><details><summary>${L('Warps sans parchemin', 'Warps without a scroll')}</summary><p>${Object.entries(window.WARPS_LIBRES).map(([w, d]) => `<b>/warp ${w}</b>${d ? ` (${esc(d)})` : ''}`).join(', ')}.</p></details>`;
    $('c-tuiles').innerHTML = tuile(L('Destinations débloquées', 'Destinations unlocked'), `${compte(o)} ${L('sur', 'of')} ${o.l.length}`) + tuile(L('Coût de celles qui manquent', 'Cost of the missing ones'), ok.length ? coins(ok.reduce((s, m) => s + m.c, 0)) + ' coins' : reste.length ? L('Prix inconnu', 'Unknown price') : L('Rien', 'Nothing'), reste.length - ok.length ? `${reste.length - ok.length} ${L('sans prix : quête, chapitre ou autre monnaie', 'with no price: quest, chapter or another currency')}` : '');
    return o.l.filter(([id, v]) => (!q || sansAccent(`${v.n} ${v.ile} /warp ${v.w}`).includes(q)) && (!$('c-cache').checked || !fait.has('v:' + id))).map(([id, v]) => {
      const f = fait.has('v:' + id), l = moyens(id), m = meilleur(id), prixes = l.filter(x => fini(x.c) && x.t !== 'butin');
      return `<li class="${f ? 'ok' : ''}">${coche('v:' + id, v.n + L(' débloqué', ' unlocked'))}<a href="${adresse(id)}">${dessin(id)}<span><b class="r-${rang(id)}">${esc(v.n)}</b><small>${esc(v.ile)}, /warp ${v.w}${v.mvp ? L(' · Rang MVP+', ' · MVP+ rank') : ''}</small></span></a>
        <span class="col-prix"><b>${f ? L('Débloqué', 'Unlocked') : m ? plein(m.c) : [...new Set(l.map(x => NOM_MOYEN[x.t]))].join(', ') || L('Moyen inconnu', 'Unknown method')}</b><small>${f ? '' : prixes.map(x => `${x.n}${prixes.length > 1 ? ` ${coins(x.c)}` : ''}`).join(' · ') || esc(l[0]?.n || '')}</small></span></li>`;
    });
  }

  function rendu() {
    couvrir();
    const o = ONGLETS[onglet], q = sansAccent($('c-q').value.trim());
    memoire.resumer(Object.fromEntries(Object.entries(ONGLETS).map(([k, x]) => ['c-' + k, [compte(x), total(x), NOMS_FR[k] || x.n]])));
    $('onglets').innerHTML = Object.entries(ONGLETS).map(([k, x]) => `<a href="#${k}"${k === onglet ? ' aria-current="true"' : ''}><b>${x.n}</b><span>${compte(x)} ${L('sur', 'of')} ${total(x)}</span><progress max="${total(x)}" value="${compte(x)}" aria-hidden="true"></progress></a>`).join('');
    $('c-titre').textContent = o.n === 'The Fish' ? L('Les poissons « the Fish »', '"the Fish" collection') : o.n;
    for (const e of document.querySelectorAll('[data-o]')) if (e.closest('form') === $('c-form')) e.hidden = !e.dataset.o.split(' ').includes(onglet);
    const l = { musee, objets: plus.objets, accessoires: plus.accessoires, poissons, trophees, grenouilles: trophees, timecharms, voyages }[onglet](q, o);
    $('c-panier').innerHTML = ['musee', 'accessoires'].includes(onglet) ? plus.panier(onglet, donsAPrendre) : '';
    $('c-liste').innerHTML = l.slice(0, visibles).join('') || `<li class="vide">${L('Rien ne correspond à ces filtres.', 'Nothing matches these filters.')}</li>`;
    $('c-plus').hidden = l.length <= visibles; $('c-plus').textContent = L(`Afficher ${Math.min(PAS, l.length - visibles)} de plus (${l.length - visibles} restants)`, `Show ${Math.min(PAS, l.length - visibles)} more (${l.length - visibles} left)`);
  }

  // Fenêtre d'un objet : toutes les façons de l'obtenir, recette et liste d'achats.
  function blocMoyens(id) {
    const l = moyens(id), m = meilleur(id);
    let h = l.length ? `<ul class="moyens">${l.map(x => `<li${x === m ? ' class="top"' : ''}><div><b>${x.q || x.u ? `<a href="${x.u || 'quetes.html#' + x.q}">${esc(x.n)}</a>` : esc(x.n)}</b>${x.d ? `<small>${esc(x.d)}</small>` : ''}${x.b ? `<small>${x.b.slice(0, 8).map(([n, c]) => esc(n) + (c ? `${L(' :', ':')} ${esc(EN ? c.replace(' %', '%') : c)}` : '')).join('<br>')}${x.b.length > 8 ? `<br>${L('et', 'and')} ${x.b.length - 8} ${L('autres', 'more')}` : ''}</small>` : ''}</div>${fini(x.c) ? `<b>${plein(x.c)}</b>` : ''}</li>`).join('')}</ul>` : `<p>${L("Nos sources ne disent pas comment l'obtenir", 'Our sources do not say how to get it')}${C.wiki[id] ? L(' : regarde sa page sur le wiki', ': see its wiki page') : ''}.</p>`;
    const craft = l.find(x => x.t === 'craft');
    if (craft) {
      const r = Calc.arbre(Prix.p, recettes, id, 1, { ...options(), forge: !!craft.forge, choix: {} }), base = r?.d.r || F.recettes[id][0], req = F.req[id];
      h += `<h3>${L('Recette', 'Recipe')}</h3>${grilleRecette(base, id, r ? plein(r.cout) : L('Coût inconnu', 'Unknown cost'))}${req && !window.VOYAGES.some(v => v.id === id && v.cond) ? `<p>${L('Demande :', 'Requires:')} <b>${esc(req)}</b></p>` : ''}${base.f ? `<p>${L('Durée de forge :', 'Forge time:')} <b>${duree(base.f)}</b></p>` : ''}
        ${r ? `<h3>${L("Liste d'achats", 'Shopping list')}</h3><p class="releve">${L("Chaque ingrédient est fabriqué si cela revient moins cher que de l'acheter.", 'Each ingredient is crafted if that is cheaper than buying it.')}</p><ul class="articles">${[...r.liste].sort((a, b) => b.c - a.c).map(x => `<li><div class="article">${x.via === 'coins' ? `<b>${plein(x.n)}</b> ${L('à payer', 'to pay')}` : `${dessin(x.id)}<a href="${lieu(x.id)}">${esc(joli(x.id))}</a> <span>(${nf.format(x.n)}x)</span><b>${plein(x.c)}</b>`}</div></li>`).join('')}</ul><p class="actions"><a class="bouton" href="flips.html#${craft.forge ? 'forge' : 'craft'}/${encodeURIComponent(id)}">${L('Voir toutes les étapes', 'See every step')}</a></p>` : ''}`;
    }
    return h + `<p class="actions">${Prix.p[id] || window.HDV.p[id] ? `<a class="bouton" href="${lieu(id)}">${L('Évolution du prix', 'Price history')}</a>` : ''}${C.wiki[id] ? `<a class="bouton" href="https://hypixelskyblock.minecraft.wiki/w/${esc(C.wiki[id])}">${L('Page du wiki', 'Wiki page')}</a>` : ''}</p>`;
  }
  function detail() {
    if (onglet === 'objets' || onglet === 'accessoires') {
      const o = onglet === 'objets', x = o ? plus.ficheObjet(ouvert) : plus.ficheAccessoire(ouvert, blocMoyens(ouvert));
      $('f-corps').innerHTML = `<div class="f-tete"><h2 id="f-titre" tabindex="-1" autofocus>${x.icone || dessin(ouvert)}<span${o ? '' : ` class="r-${rang(ouvert)}"`}>${esc(x.nom)}</span></h2><button type="button" class="petit" data-fermer>${L('Fermer', 'Close')}</button></div>${x.html}`;
      return;
    }
    const id = ouvert, d = parId.get(id), piece = !d && dons.find(x => x.set?.includes(id)), p = window.POISSONS.find(x => x[0] === id), v = onglet === 'voyages' && window.VOYAGES.find(x => x.id === id), nomme = v ? L(`Travel Scroll : ${v.n}`, `Travel Scroll: ${v.n}`) : d ? titre(d) : p ? p[1] : joli(id);
    const cle = v ? 'v:' : onglet === 'poissons' ? (p && !p[3] ? 'p:' : null) : d ? 'm:' : piece ? 'x:' : null, k = d && cout(d);
    $('f-corps').innerHTML = `<div class="f-tete"><h2 id="f-titre" tabindex="-1" autofocus>${p ? `<span class="r-MYTHIC">${Icones.image("poisson,4fb0c8,2a6a8a,e0ecec")}</span>` : dessin(d ? vedette(d) : id)}<span class="r-${p ? 'MYTHIC' : rang(d?.set ? d.set[0] : id)}">${esc(nomme)}</span></h2><button type="button" class="petit" data-fermer>${L('Fermer', 'Close')}</button></div>
      ${piece ? `<p><a href="${adresse(piece.id)}">${L("Retour à l'ensemble", 'Back to the set')} ${esc(titre(piece))}</a></p>` : ''}
      ${cle ? `<label class="coche"><input type="checkbox" data-c="${esc(cle + id)}"${fait.has(cle + id) || (cle === 'm:' && couverts.has(id)) ? ' checked' : ''}${cle === 'm:' && couverts.has(id) ? ' disabled' : ''}>${{ 'p:': L('Montré à Coral', 'Shown to Coral'), 'm:': L('Donné au musée', 'Donated to the museum'), 'x:': L('Je possède cette pièce', 'I own this piece'), 'v:': L('Destination débloquée', 'Destination unlocked') }[cle]}</label>` : ''}
      ${v ? `<p class="voyage"><code>/warp ${v.w}</code> <button type="button" class="mini" data-w="/warp ${v.w}">${L('Copier', 'Copy')}</button> ${esc(v.ile)}</p>${v.mvp || v.cond ? `<p>${L('Demande :', 'Requires:')} <b>${[v.mvp && L("rang MVP+ pour l'utiliser", 'MVP+ rank to use it'), v.cond].filter(Boolean).map(esc).join(', ')}</b></p>` : ''}${v.note ? `<p class="releve">${esc(v.note)}</p>` : ''}` : ''}
      ${p && onglet === 'poissons' ? `<p>${esc(p[2])}</p>` : ''}
      ${d && onglet === 'musee' ? `<div class="tuiles"><div class="neutre"><span>${d.set ? L('Pièces manquantes', 'Missing pieces') : L('Au moins cher', 'Cheapest')}</span><b>${fini(k.c) ? plein(k.c) : k.partiel ? plein(k.partiel) + L(' ou plus', ' or more') : L('Prix inconnu', 'Unknown price')}</b></div><div class="neutre"><span>SkyBlock XP</span><b>${d.xp ? '+' + d.xp : L('Aucun', 'None')}</b></div></div>` : ''}
      ${!d?.set && lies.has(id) && !p ? `<p>${L("Objet « soulbound » : il ne s'achète pas à un autre joueur une fois lié.", 'Soulbound item: it cannot be bought from another player once bound.')}</p>` : ''}
      ${d?.set ? `<h3>${L('Les pièces', 'The pieces')}</h3><ul class="col-liste">${d.set.map(x => { const m = meilleur(x); return `<li>${coche('x:' + x, joli(x) + L(' possédé', ' owned'))}<a href="${adresse(x)}">${dessin(x)}<span><b class="r-${rang(x)}">${esc(joli(x))}</b><small>${m ? m.n : [...new Set(moyens(x).map(y => NOM_MOYEN[y.t]))].join(', ') || L('Moyen inconnu', 'Unknown method')}</small></span></a><span class="col-prix"><b>${m ? plein(m.c) : L('Prix inconnu', 'Unknown price')}</b></span></li>`; }).join('')}</ul>` : `<h3>${L("Comment l'obtenir", 'How to get it')}</h3>${blocMoyens(id)}`}`;
  }
  function ouvrir() {
    const [o, x] = location.hash.slice(1).split('/'), avant = onglet;
    onglet = Object.hasOwn(ONGLETS, o) ? o : 'musee'; ouvert = null;
    if (x) try { const id = decodeURIComponent(x); if (plus.connait(onglet, id) || parId.has(id) && onglet !== 'objets' && onglet !== 'accessoires' || window.POISSONS.some(p => p[0] === id) || (onglet === 'voyages' && window.VOYAGES.some(v => v.id === id)) || dons.some(d => d.set?.includes(id))) ouvert = id; } catch { /* adresse abîmée */ }
    if (avant !== onglet) { visibles = PAS; $('c-q').value = ''; }
    rendu();
    if (ouvert) { detail(); if (!boite.open) boite.showModal(); boite.scrollTop = 0; $('f-titre').focus({ preventScroll: true }); } else if (boite.open) boite.close();
  }
  const fermer = () => { if (ouvert) { history.replaceState(null, '', '#' + onglet); ouvert = null; } if (boite.open) boite.close(); };
  document.addEventListener('change', e => {
    if (e.target.dataset.a) { const i = e.target.dataset.a; plus.choisir(+i, +e.target.value); rendu(); $('c-liste').querySelector(`[data-a="${i}"]`)?.focus({ preventScroll: true }); return; }
    if (e.target.dataset.o && e.target.tagName === 'INPUT') {
      const o = e.target.dataset.o, ok = plus.noterObjet(o, e.target.value); e.target.setAttribute('aria-invalid', !ok); if (ok) rendu(); return;
    }
    const k = e.target.dataset.c; if (!k) return;
    e.target.checked ? fait.add(k) : fait.delete(k); garder();
    const dans = boite.contains(e.target); rendu(); if (ouvert) detail();
    (dans ? boite : $('c-liste')).querySelector(`[data-c="${CSS.escape(k)}"]`)?.focus({ preventScroll: true });
  });
  boite.addEventListener('close', fermer);
  boite.addEventListener('click', e => { const w = e.target.closest('[data-w]'); if (w) copier(w, w.dataset.w); if (e.target === boite || e.target.closest('[data-fermer]')) fermer(); });
  $('c-plus').onclick = () => { const n = visibles; visibles += PAS; rendu(); $('c-liste').children[n]?.querySelector('a, input')?.focus(); };
  $('c-form').addEventListener('submit', e => e.preventDefault());
  $('c-q').addEventListener('input', () => { visibles = PAS; rendu(); });
  $('c-cat').innerHTML = `<option value="">${L('Toutes, sauf objets spéciaux', 'All, except special items')}</option>` + Object.entries(CATS).map(([k, n]) => `<option value="${k}">${n} (${C.musee[k].length})</option>`).join('');
  souvenir('collections.vue', ['c-cat', 'c-moyen', 'c-tri', 'c-cache', 'o-cat', 'o-tri', 'a-tri', 'c-budget'], () => { visibles = PAS; rendu(); });
  addEventListener('hashchange', ouvrir);
  const relire = () => { Moyens.vider(); plus.vider(); rendu(); if (ouvert) detail(); };
  Prix.suivre(relire);
  enLigne('hdv.js').then(h => { if (h?.p && h.t > window.HDV.t) { window.HDV = h; relire(); } });
  ouvrir();
}
