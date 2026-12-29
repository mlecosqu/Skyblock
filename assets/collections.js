// Page « Collections » : musée, poissons de Coral, trophées et timecharms. Progression gardée sur l'appareil (carnet.collections).
// Clés : m: don au musée, x: pièce d'ensemble possédée, p: poisson, t: et g: trophée et grenouille par niveau, r: timecharm, v: parchemin de voyage (lu aussi par la carte).
{
  const C = window.COLLECTIONS, F = window.FLIPS, { moyens, meilleur, options, recettes, capital, NOM_MOYEN, bloc: blocMoyens } = Moyens, fini = Number.isFinite, boite = $('fiche');
  const CATS = EN ? { combat: 'Combat', farming: 'Farming', mining: 'Mining', fishing: 'Fishing', foraging: 'Foraging', dungeoneering: 'Dungeons', hunting: 'Hunting', special: 'Special items' }
    : { combat: 'Combat', farming: 'Agriculture', mining: 'Minage', fishing: 'Pêche', foraging: 'Bûcheronnage', dungeoneering: 'Donjons', hunting: 'Chasse', special: L('Objets spéciaux', 'Special items') };
  const NIVEAUX = ['Bronze', L('Argent', 'Silver'), L('Or', 'Gold'), L('Diamant', 'Diamond')], PAS = 20, lies = new Set(C.lies.split(',')), fait = new Set(memoire.lire('collections', []));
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
  const VUES = { musee: 'GOLD_BLOCK', objets: 'WHEAT', accessoires: 'SPEED_TALISMAN', poissons: 'RAW_FISH', trophees: 'GOLDFISH_GOLD', grenouilles: 'SLIME_BALL', timecharms: 'WATCH', voyages: 'EMPTY_MAP' };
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
    return l.map(x => () => ligneMusee(x)); // dessinée seulement si elle est affichée
  }

  // « Donnable maintenant » : objets possédés et jamais donnés, d'après le profil lu par Mon parcours. Sans profil, rien. Ce qui n'a pas été lu est dit.
  const LIEUX = EN ? { inventaire: 'Inventory', armure: 'Worn armor', équipement: 'Worn equipment', 'coffre personnel': 'Personal Vault', 'garde-robe': 'Wardrobe', accessoires: 'Accessory Bag', 'sac de pêche': 'Fishing Bag', 'sac à dos': 'Backpack', tenues: 'Loadouts', 'trousse à outils': 'Toolkit' }
    : { inventaire: 'Inventaire', armure: 'Armure portée', équipement: 'Équipement porté', 'coffre personnel': 'Personal Vault', 'garde-robe': 'Garde-robe', accessoires: 'Accessory Bag', 'sac de pêche': 'Fishing Bag', 'sac à dos': 'Backpack', tenues: 'Tenues enregistrées', 'trousse à outils': 'Trousse à outils' };
  const VUS = 8, lieux = l => l.map(x => LIEUX[x] || x).join(', ');
  function donnables() {
    const g = memoire.lire('profil', null); if (!g?.r) return '';
    const cadre = (n, t) => `<h3>${L('Donnable maintenant', 'Ready to donate')}${n === null ? '' : ` (${n})`}</h3>${t}`, alerte = t => `<p class="alerte">${t}</p>`, relire = `<a href="parcours.html">${L('Ouvre Mon parcours', 'Open My path')}</a>`;
    if (!g.ou || !g.r.nonLus) return cadre(null, `<p>${L(`${relire} pour relire ton profil : la dernière lecture ne disait pas encore où sont tes objets.`, `${relire} to read your profile again: the last reading did not say where your items are yet.`)}</p>`);
    if (!g.dons) return cadre(null, alerte(L(`Ton musée n'a pas pu être lu : le site ne sait pas ce que tu as déjà donné. Vérifie les réglages d'API de SkyBlock en jeu, attends cinq minutes, puis relis ton profil. ${relire}.`, `Your museum could not be read: the site does not know what you already donated. Check the SkyBlock API settings in game, wait five minutes, then read your profile again. ${relire}.`)));
    if (!g.r.sacs.length) return cadre(null, alerte(L(`Tes objets n'ont pas pu être lus : le site ne sait pas ce que tu possèdes. Active l'inventaire dans les réglages d'API de SkyBlock en jeu, puis relis ton profil. ${relire}.`, `Your items could not be read: the site does not know what you own. Turn on the inventory in the SkyBlock API settings in game, then read your profile again. ${relire}.`)));
    const x = CollectionsCalc.donnables(C, [...fait], g.ou, g.dons, g.speciaux), nom = (a, b) => titre(parId.get(a.id)).localeCompare(titre(parId.get(b.id))), l = x.l.sort((a, b) => b.xp - a.xp || nom(a, b)), sp = x.places ? x.special.sort(nom) : [], xp = l.reduce((s, y) => s + y.xp, 0);
    const place = y => y.ou.every(o => String(o) === String(y.ou[0])) ? lieux(y.ou[0]) : y.pieces.map((p, i) => `${joli(p)}${L(' : ', ': ')}${lieux(y.ou[i])}`).join(' ; ');
    const ligne = y => { const d = parId.get(y.id); return `<li>${coche('m:' + y.id, titre(d) + L(' donné', ' donated'))}<a href="${adresse(y.id)}">${dessin(vedette(d))}<span><b class="r-${rang(y.pieces[0])}">${esc(titre(d))}</b><small>${y.pieces.length > 1 ? `${y.pieces.length} ${L('pièces', 'pieces')} · ` : ''}${esc(place(y))}</small></span></a><span class="col-prix"><b>${y.xp ? `+${y.xp} SkyBlock XP` : L('Sans SkyBlock XP', 'No SkyBlock XP')}</b></span></li>`; };
    const liste = (l, k) => `<ul class="col-liste">${l.slice(0, VUS).map(ligne).join('')}</ul>${l.length > VUS ? `<details class="mod" data-suite="${k}"><summary>${L(`Voir les ${l.length - VUS} autres`, `See the ${l.length - VUS} others`)}</summary><ul class="col-liste">${l.slice(VUS).map(ligne).join('')}</ul></details>` : ''}`;
    const inconnus = g.r.donsInconnus?.length || 0, non = g.r.nonLus;
    return cadre(l.length + sp.length, `<p>${l.length ? `${L('Tu les as déjà et ils ne sont pas dans ton musée.', 'You already have them and they are not in your museum.')} <b>+${nf.format(xp)} SkyBlock XP</b>. ${L('Un don lie l’objet à ta coopérative : garde ce que tu veux vendre.', 'A donation binds the item to your co-op: keep what you want to sell.')}` : L('Rien à donner parmi les emplacements que le site a pu lire, hors objets spéciaux.', 'Nothing to donate in the places the site could read, special items aside.')}</p>${l.length ? liste(l, 'dons') : ''}
      ${sp.length ? `<h4>${L('Objets spéciaux', 'Special items')}</h4><p>${L(`Ils ne donnent pas de SkyBlock XP. Places libres : ${x.places} sur ${C.max.special}.`, `They give no SkyBlock XP. Free slots: ${x.places} of ${C.max.special}.`)}</p>${liste(sp, 'speciaux')}` : x.special.length ? `<p>${L(`Tu as aussi des objets spéciaux, mais tes ${C.max.special} places sont prises.`, `You also have special items, but your ${C.max.special} slots are taken.`)}</p>` : ''}
      ${non.length ? `<p><b>${L('Non lu :', 'Not read:')}</b> ${esc(lieux(non))}. ${L('Hypixel n’a rien donné pour ces emplacements : cachés, ou pas encore débloqués.', 'Hypixel gave nothing for these places: hidden, or not unlocked yet.')}</p>` : ''}${inconnus ? `<p>${L(`Dons de ton musée que le site ne reconnaît pas : ${inconnus}. L'un d'eux peut encore figurer ici.`, `Donations in your museum that the site does not recognize: ${inconnus}. One of them may still be listed here.`)}</p>` : ''}
      <details class="mod" data-suite="aide"><summary>${L('D’où vient cette liste', 'Where this list comes from')}</summary><p>${L(`Profil ${esc(g.r.nom)}, lu le ${new Date(g.t).toLocaleString(LOCALE, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}. Le site lit tes dons et tes objets, pas ceux des autres membres de ta coopérative, ni les coffres posés sur ton île. Un ensemble n'apparaît que si tu as toutes ses pièces. Une case cochée compte comme un don, même cochée pour un autre profil.`, `Profile ${esc(g.r.nom)}, read on ${new Date(g.t).toLocaleString(LOCALE, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}. The site reads your donations and your items, not those of your co-op members, nor the chests placed on your island. A set only appears if you have all its pieces. A checked box counts as a donation, even if checked for another profile.`)}</p></details>`);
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
    $('c-intro').innerHTML = `<p>${L('À rapporter à', 'Bring them to')} <b>${R.pnj}</b> (${Lieux.lier(esc(R.ou), R.pnj)}). ${L("Chaque prise tire son niveau au hasard : l'or et le diamant sont garantis au bout d'un certain nombre de prises.", 'Each catch gets a random tier: gold and diamond are guaranteed after a certain number of catches.')}</p>`;
    $('c-tuiles').innerHTML = R.r.map(([nom, quoi, ok, gain]) => tuile(L(`Rang ${nom}`, `${nom} rank`), ok(n) ? L('Atteint', 'Reached') : L('À faire', 'To do'), `${quoi}. ${gain}`)).join(''); $('c-intro').innerHTML += `<p>${L('SkyBlock XP des premières prises :', 'SkyBlock XP from first catches:')} <b>${nf.format(o.l.reduce((s, x) => s + R.xp.reduce((t, v, k) => t + (a(x, k) ? v : 0), 0), 0))} ${L('sur', 'of')} ${nf.format(o.l.length * R.xp.reduce((s, v) => s + v, 0))}</b>.</p>`;
    return o.l.filter(x => (!q || sansAccent(x[1] + ' ' + x[3]).includes(q)) && (!$('c-cache').checked || ![0, 1, 2, 3].every(k => a(x, k)))).map(x => `<li class="quatre${[0, 1, 2, 3].every(k => a(x, k)) ? ' ok' : ''}"><div class="col-nom">${onglet === 'trophees' ? `<span class="r-${x[2]}">${Icones.image('poisson,4fb0c8,2a6a8a,e0ecec')}</span>` : `<span class="r-${x[2]}">${Icones.image('patte,6ab03a')}</span>`}<span><b class="r-${x[2]}">${esc(x[1])}</b><small>${esc(x[3])}${x[4] ? ` ${L('Chance :', 'Chance:')} ${EN ? x[4].replace(' %', '%') : x[4]}.` : ''}</small></span></div>
      <div class="col-niveaux">${NIVEAUX.map((nv, k) => `<label><input type="checkbox" data-c="${o.p}${x[0]}:${k}"${a(x, k) ? ' checked' : ''}>${nv}</label>`).join('')}</div></li>`);
  }
  function poissons(q, o) {
    const n = compte(o), reste = o.l.filter(x => !fait.has('p:' + x[0])).map(x => meilleur(x[0])), ok = reste.filter(Boolean);
    $('c-intro').innerHTML = Lieux.lier(L("<p>Montre chaque poisson « the Fish » à <b>Coral</b>, sur Galatea (Moonglade Marsh, X -627, Y 99, Z -88). Montrer un poisson le lie à ta coopérative. Il existe 39 poissons, mais les quatre du lobby principal ne comptent pas.</p>", `<p>Show each "the Fish" to <b>Coral</b>, on Galatea (Moonglade Marsh, X -627, Y 99, Z -88). Showing a fish binds it to your co-op. There are 39 fish, but the four from the main lobby do not count.</p>`), 'Coral', 'Moonglade Marsh');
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
  // Une case vide n'est pas une preuve : /warp castle était débloqué chez Moran sans figurer dans son profil (27 décembre 2026). Les parchemins MVP+ n'y sont donc jamais dits manquants.
  const VERIFIER = v => v.mvp ? L('Hypixel ne nous dit pas si tu l’as. Regarde ton menu Fast Travel avant d’acheter.', 'Hypixel does not tell us whether you have it. Check your Fast Travel menu before you buy.') : L('Pas trouvé dans ton profil, ou jamais coché. Regarde ton menu Fast Travel avant d’acheter.', 'Not found in your profile, or never checked. Check your Fast Travel menu before you buy.');
  function voyages(q, o) {
    const reste = o.l.filter(x => !fait.has('v:' + x[0])).map(x => meilleur(x[0])), ok = reste.filter(Boolean);
    $('c-intro').innerHTML = `<p>${L('Un Travel Scroll ajoute sa destination au menu Fast Travel pour toujours. Utilise-le une fois, puis tape sa commande. Coche ceux que tu as : la <a href="fairy-souls.html">carte des fairy souls</a> peut alors partir de tes warps.', 'A Travel Scroll adds its destination to the Fast Travel menu forever. Use it once, then type its command. Check the ones you have: the <a href="fairy-souls.html">fairy soul map</a> can then start from your warps.')}</p><details><summary>${L('Warps sans parchemin', 'Warps without a scroll')}</summary><p>${Object.entries(window.WARPS_LIBRES).map(([w, d]) => `<b>/warp ${w}</b>${d ? ` (${esc(d)})` : ''}`).join(', ')}.</p></details><p>${L('Sur Crimson Isle, le menu montre aussi <b>The Wasteland</b>, <b>Dragontail</b> et <b>Scarleton</b>. Selon le wiki, leurs parchemins ne s’obtiennent plus : ils ne sont pas dans cette liste.', 'On the Crimson Isle, the menu also shows <b>The Wasteland</b>, <b>Dragontail</b> and <b>Scarleton</b>. According to the wiki, their scrolls can no longer be obtained, so they are not in this list.')}</p>`;
    $('c-tuiles').innerHTML = tuile(L('Destinations débloquées', 'Destinations unlocked'), `${compte(o)} ${L('sur', 'of')} ${o.l.length}`) + tuile(L('Coût des cases vides', 'Cost of the empty boxes'), ok.length ? coins(ok.reduce((s, m) => s + m.c, 0)) + ' coins' : reste.length ? L('Prix inconnu', 'Unknown price') : L('Rien', 'Nothing'), reste.length - ok.length ? `${reste.length - ok.length} ${L('sans prix : quête, chapitre ou autre monnaie', 'with no price: quest, chapter or another currency')}` : '');
    return o.l.filter(([id, v]) => (!q || sansAccent(`${v.n} ${v.ile} /warp ${v.w}`).includes(q)) && (!$('c-cache').checked || !fait.has('v:' + id))).map(([id, v]) => {
      const f = fait.has('v:' + id), l = moyens(id), m = meilleur(id), prixes = l.filter(x => fini(x.c) && x.t !== 'butin');
      return `<li class="${f ? 'ok' : ''}">${coche('v:' + id, v.n + L(' débloqué', ' unlocked'))}<a href="${adresse(id)}">${dessin(id)}<span><b class="r-${rang(id)}">${esc(v.n)}</b><small>${esc(v.ile)}, /warp ${v.w}${v.mvp ? L(' · Rang MVP+', ' · MVP+ rank') : ''}${f ? '' : `<br>${L('À vérifier en jeu avant d’acheter', 'Check in game before you buy')}`}</small></span></a>
        <span class="col-prix"><b>${f ? L('Débloqué', 'Unlocked') : m ? plein(m.c) : [...new Set(l.map(x => NOM_MOYEN[x.t]))].join(', ') || L('Moyen inconnu', 'Unknown method')}</b><small>${f ? '' : prixes.map(x => `${x.n}${prixes.length > 1 ? ` ${coins(x.c)}` : ''}`).join(' · ') || esc(l[0]?.n || '')}</small></span></li>`;
    });
  }

  function rendu() {
    couvrir();
    const o = ONGLETS[onglet], q = sansAccent($('c-q').value.trim());
    memoire.resumer(Object.fromEntries(Object.entries(ONGLETS).map(([k, x]) => ['c-' + k, [compte(x), total(x), NOMS_FR[k] || x.n]])));
    $('onglets').innerHTML = Object.entries(ONGLETS).map(([k, x]) => `<a href="#${k}"${k === onglet ? ' aria-current="true"' : ''}><i>${dessin(VUES[k])}</i><b>${x.n}</b><span>${compte(x)} ${L('sur', 'of')} ${total(x)}</span><progress max="${total(x)}" value="${compte(x)}" aria-hidden="true"></progress></a>`).join('');
    $('c-titre').textContent = o.n === 'The Fish' ? L('Les poissons « the Fish »', '"the Fish" collection') : o.n;
    for (const e of document.querySelectorAll('[data-o]')) if (e.closest('form') === $('c-form')) e.hidden = !e.dataset.o.split(' ').includes(onglet);
    const l = { musee, objets: plus.objets, accessoires: plus.accessoires, poissons, trophees, grenouilles: trophees, timecharms, voyages }[onglet](q, o);
    const doute = { voyages: L('Une case vide ne veut pas dire que ce warp te manque. Regarde ton menu Fast Travel en jeu avant d’acheter : Hypixel ne nous donne pas tout, surtout pour les parchemins MVP+.', 'An empty box does not mean you lack this warp. Check your Fast Travel menu in game before you buy: Hypixel does not give us everything, especially for MVP+ scrolls.'), poissons: L('Le site ne peut pas lire tes poissons dans ton profil. Vérifie auprès de Coral avant d’acheter.', 'The site cannot read your fish from your profile. Check with Coral before you buy.') }[onglet];
    $('c-prudence').hidden = !doute; $('c-prudence').textContent = doute || '';
    const zone = $('c-donnables'), ouverts = [...zone.querySelectorAll('details[open]')].map(x => x.dataset.suite); zone.innerHTML = onglet === 'musee' ? donnables() : ''; zone.hidden = !zone.innerHTML; for (const x of zone.querySelectorAll('details')) x.open = ouverts.includes(x.dataset.suite);
    $('c-panier').innerHTML = ['musee', 'accessoires'].includes(onglet) ? plus.panier(onglet, donsAPrendre) : '';
    $('c-liste').innerHTML = l.slice(0, visibles).map(x => typeof x === 'function' ? x() : x).join('') || `<li class="vide">${L('Rien ne correspond à ces filtres.', 'Nothing matches these filters.')}</li>`;
    $('c-plus').hidden = l.length <= visibles; $('c-plus').textContent = L(`Afficher ${Math.min(PAS, l.length - visibles)} de plus (${l.length - visibles} restants)`, `Show ${Math.min(PAS, l.length - visibles)} more (${l.length - visibles} left)`);
  }

  // Fenêtre d'un objet : toutes les façons de l'obtenir, recette et liste d'achats.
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
      ${d?.set ? `<h3>${L('Les pièces', 'The pieces')}</h3><ul class="col-liste">${d.set.map(x => { const m = meilleur(x); return `<li>${coche('x:' + x, joli(x) + L(' possédé', ' owned'))}<a href="${adresse(x)}">${dessin(x)}<span><b class="r-${rang(x)}">${esc(joli(x))}</b><small>${m ? m.n : [...new Set(moyens(x).map(y => NOM_MOYEN[y.t]))].join(', ') || L('Moyen inconnu', 'Unknown method')}</small></span></a><span class="col-prix"><b>${m ? plein(m.c) : L('Prix inconnu', 'Unknown price')}</b></span></li>`; }).join('')}</ul>` : `${onglet === 'voyages' && !fait.has('v:' + id) ? `<p class="alerte">${VERIFIER(window.VOYAGES.find(v => v.id === id))}</p>` : ''}<h3>${L("Comment l'obtenir", 'How to get it')}</h3>${blocMoyens(id)}`}`;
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
  souvenir('collections.vue', ['c-cat', 'c-moyen', 'c-tri', 'c-cache', 'o-cat', 'o-tri', 'a-tri', 'c-budget', 'a-quete'], () => { visibles = PAS; rendu(); });
  addEventListener('hashchange', ouvrir);
  let pret = false; // un seul premier affichage, sur le bon onglet
  const relire = () => { if (!pret) return; Moyens.vider(); plus.vider(); rendu(); if (ouvert) detail(); };
  Prix.suivre(relire);
  enLigne('hdv.js').then(h => { if (h?.p && h.t > window.HDV.t) { window.HDV = h; relire(); } });
  pret = true; ouvrir();
}
