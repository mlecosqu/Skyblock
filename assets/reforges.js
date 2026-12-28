// Page « Reforges et gemmes ». Adresse : #ID d'un objet, ou #genre. Calculs : assets/reforges-calc.js et assets/gemmes-calc.js.
// En tête, « Ce que tu peux changer » : une seule proposition par reforge et par gemme, d'après le profil ; le détail d'un objet est dessous.
(() => {
  const R = window.REFORGES, C = ReforgesCalc, G = window.GEMMES, GC = GemmesCalc, H = window.HDV.p, P2 = EN ? ':' : ' :', fini = Number.isFinite;
  const GENRES = { epee: L('Épée', 'Sword'), arc: L('Arc', 'Bow'), casque: L('Casque', 'Helmet'), plastron: L('Plastron', 'Chestplate'), jambieres: L('Jambières', 'Leggings'), bottes: L('Bottes', 'Boots'), collier: L('Collier', 'Necklace'), cape: L('Cape', 'Cloak'), ceinture: L('Ceinture', 'Belt'), gants: L('Gants ou bracelet', 'Gloves or bracelet'), pioche: L('Pioche ou foreuse', 'Pickaxe or drill'), hache: L('Hache', 'Axe'), ferme: L('Outil de ferme', 'Farming tool'), canne: L('Canne à pêche', 'Fishing rod'), aspirateur: L('Aspirateur', 'Vacuum'), filet: L('Filet', 'Fishing net') };
  const BUTS = { degats: L('Dégâts', 'Damage'), sorts: L('Dégâts de sorts', 'Ability damage'), survie: L('Survie', 'Survival') }, DEPART = { pioche: 'Mining Fortune', hache: 'Foraging Fortune', ferme: 'Farming Fortune', canne: 'Sea Creature Chance', aspirateur: 'Farming Fortune', filet: 'Pull' };
  const RAR = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Mythic', 'Divine'], EXEMPLE = { Damage: 200, Strength: 300, 'Crit Chance': 70, 'Crit Damage': 200, 'Attack Speed': 0, Ferocity: 0, Intelligence: 500, 'Ability Damage': 0, Health: 1500, Defense: 500 };
  const POURCENT = new Set(['Crit Chance', 'Crit Damage', 'Attack Speed', 'Ability Damage', 'Sea Creature Chance', 'Treasure Chance', 'Trophy Chance']);
  const garde = memoire.lire('profil', null), jeu = memoire.lire('stats-jeu', {}), lues = garde?.s?.s || null, cataLu = garde?.r?.cata ?? null, notees = memoire.lire('reforges-stats', {});
  const lue = k => fini(jeu?.[k]) ? jeu[k] : lues?.[k] ? Math.round(lues[k].reduce((a, x) => a + x[1], 0) * 10) / 10 : lues && k !== 'Damage' ? 0 : null;
  let etat = { g: 'plastron', id: null, r: 4, but: null, mien: null }, tout = false;
  const prix = i => { const l = [Prix.p[i]?.[0], H[i]?.[0]].filter(x => x > 0); return l.length ? Math.min(...l) : null; };
  // Pièces du joueur, avec leur reforge : la rareté monte d'un cran avec un Recombobulator.
  const miens = (garde?.refs || []).map(e => { const o = C.objet(R, e.id); return o && { ...o, r: Math.min(6, o.r + (e.u ? 1 : 0)), x: C.reconnaitre(R, o.g, e.id, e.r), brut: e.r, porte: e.p, gemmes: e.g ? GC.lire(e.g) : null, outil: e.n ?? null }; }).filter(Boolean);

  const val = (k, v) => `${v > 0 ? '+' : ''}${nf1.format(v)}${POURCENT.has(k) ? L(' %', '%') : ''} ${esc(k)}`, gain = v => BUTS[etat.but] ? `+${nf1.format(v)}${L(' %', '%')}` : `+${nf1.format(v)}${POURCENT.has(etat.but) ? L(' %', '%') : ''}`;
  const exemple = k => !fini(notees[k]) && lue(k) === null;
  const base = () => Object.fromEntries(Object.keys(EXEMPLE).map(k => [k, fini(notees[k]) ? notees[k] : lue(k) ?? EXEMPLE[k]])), cata = () => fini(notees.cata) ? notees.cata : cataLu ?? 0;
  const paye = y => !y.x.i ? L(`environ ${nf.format(y.c)} coins`, `about ${nf.format(y.c)} coins`) : y.c === null ? L('prix inconnu', 'unknown price') : `${coins(y.c)} coins`;

  const sansNom = m => m.brut ? `${L('reforge inconnue du site :', 'reforge unknown to the site:')} ${esc(m.brut)}` : L('sans reforge', 'no reforge');
  function pourquoi(t) {
    const b = t.base, h = t.haut, deux = t.l[1], l = [];
    if (deux) l.push(BUTS[etat.but] ? L(`${esc(h.x.n)} donne ${gain(h.v)}, contre ${gain(deux.v)} pour ${esc(deux.x.n)}, la suivante.`, `${esc(h.x.n)} gives ${gain(h.v)}, against ${gain(deux.v)} for ${esc(deux.x.n)}, the next one.`) : L(`${esc(h.x.n)} donne ${gain(h.v)} ${esc(etat.but)}, contre ${gain(deux.v)} pour ${esc(deux.x.n)}, la suivante.`, `${esc(h.x.n)} gives ${gain(h.v)} ${esc(etat.but)}, against ${gain(deux.v)} for ${esc(deux.x.n)}, the next one.`));
    if (etat.but === 'degats') { const c = b['Crit Chance']; l.push(c >= 100 ? L('Ton Crit Chance atteint déjà 100 % : celui des reforges ne compte plus.', 'Your Crit Chance is already at 100%: any more from a reforge does nothing.') : L(`${t.moi ? 'Sans la reforge actuelle, ton' : 'Ton'} Crit Chance est à ${nf1.format(c)} % : en gagner compte encore, jusqu’à 100 %.`, `${t.moi ? 'Without the current reforge, your' : 'Your'} Crit Chance is ${nf1.format(c)}%: more of it still helps, up to 100%.`)); if (b.Strength || b['Crit Damage']) l.push(b.Strength > b['Crit Damage'] ? L('Tu as plus de Strength que de Crit Damage : à points égaux, le Crit Damage rapporte plus.', 'You have more Strength than Crit Damage: point for point, Crit Damage gives more.') : L('Tu as plus de Crit Damage que de Strength : à points égaux, la Strength rapporte plus.', 'You have more Crit Damage than Strength: point for point, Strength gives more.')); if (c < 60 && b.Strength > b['Crit Damage']) l.pop(); }
    const moins = Object.entries(h.s).filter(x => x[1] < 0); if (moins.length) l.push(L(`Attention, elle enlève : ${moins.map(x => val(...x)).join(', ')}.`, `Careful, it takes away: ${moins.map(x => val(...x)).join(', ')}.`));
    return l.join(' ');
  }
  function ligne(y) {
    const p = y.x.i;
    return `<li>${p ? dessin(p) : dessin('ANVIL')}<div><b>${esc(y.x.n)}</b><small>${Object.entries(y.s).map(x => val(...x)).join(', ')}</small>${y.x.a ? `<small><b>${C.COMPTES.includes(y.x.n) && BUTS[etat.but] ? L('Effet compté', 'Effect counted') : L('Effet non compté', 'Effect not counted')}${P2}</b> <span lang="en">${esc(y.x.a)}</span></small>` : ''}<small>${p ? `<a href="${lieu(p)}">${esc(joli(p))}</a>${y.pierre !== null ? ` ${coins(y.pierre)}` : ''}${L(`, pose ${coins(y.pose)}`, `, ${coins(y.pose)} to apply`)}${y.x.q ? `, Mining ${y.x.q}` : ''}` : L(`Au forgeron, au hasard : 1 chance sur ${y.essais} à chaque essai`, `At the Blacksmith, random: 1 in ${y.essais} each try`)}</small></div><b>${gain(y.v)}<small>${paye(y)}</small></b></li>`;
  }
  // --- Ce que tu peux changer ---
  // choix : but de combat, dépense au plus par changement (0 : sans limite), but choisi à la main pour une pièce.
  const choix = { but: null, max: null, p: {}, ...memoire.lire('reforges-choix', {}) }, garder = () => memoire.ecrire('reforges-choix', choix), PALIERS = [1e5, 1e6, 1e7, 5e7, 0];
  const argent = (garde?.r?.bourse || 0) + (garde?.r?.banque || 0);
  // Au départ, nos choix : sorts si l'Intelligence dépasse Strength et Crit Damage réunis ; un dixième des coins du joueur par changement.
  const butCombat = () => choix.but || (lues && lue('Intelligence') > lue('Strength') + lue('Crit Damage') ? 'sorts' : 'degats');
  const depense = () => choix.max === null ? argent ? PALIERS.filter(x => x && x <= argent / 10).pop() || 1e5 : 1e6 : choix.max;
  const butDe = m => choix.p[m.id] || GC.metier(R, G, m) || (DEPART[m.g] && C.butsDe(R, m.g, m.id, m.r).includes(DEPART[m.g]) ? DEPART[m.g] : butCombat());
  const gemme = (g, q) => `${q[0]}${q.slice(1).toLowerCase()} ${g[0]}${g.slice(1).toLowerCase()}`, TYPES = { COMBAT: 'Combat', DEFENSIVE: 'Defensive', MINING: 'Mining', UNIVERSAL: 'Universal', CHISEL: 'Chisel' }, nomType = t => TYPES[t] || t[0] + t.slice(1).toLowerCase();
  const plus = (v, but) => `+${nf1.format(v)}${BUTS[but] || POURCENT.has(but) ? L(' %', '%') : ''}${BUTS[but] ? '' : ' ' + esc(but)}`, limite = () => depense() || 1 / 0, bas = but => BUTS[but] ? .1 : 1e-9;
  const mining = garde?.r?.niveaux?.MINING ?? null, trop = y => y.x.q && mining !== null && mining < y.x.q;

  // Changements proposés sur une pièce. seuil : sous 0,5 % une reforge ne vaut pas l'effort, sous 0,1 % une gemme non plus (nos choix).
  function changer(m) {
    const but = butDe(m), calc = !!BUTS[but], b = base(), l = [], t = C.classer(R, { g: m.g, id: m.id, r: m.r, but, base: b, cata: cata(), prix, actuelle: m.x && (m.porte || !calc) ? m.x : null });
    if (m.x && !t.moi) t.moi = t.l.find(y => y.x === m.x) || { v: C.gain(m.x, m.r, but, b, cata()) };
    let rf = { choix: null, fort: null }; if (!m.brut || m.x) rf = GC.reforge(t, but, { limite: limite(), seuil: calc ? .5 : 0, refuse: y => y.x === m.x || trop(y) });
    if (rf.choix) l.push({ sorte: 'reforge', y: rf.choix.y, v: rf.choix.v, c: rf.choix.y.c, but }); else if (rf.fort) l.push({ sorte: 'cher', y: rf.fort.y, v: rf.fort.v, c: rf.fort.y.c, but });
    const gm = m.gemmes && GC.choisir(G, { id: m.id, r: m.r, but, base: b, porte: m.porte && calc, posees: m.gemmes, prix, limite: limite(), outil: m.outil });
    for (const x of gm?.lignes || []) { const o = x.choix && x.choix.v > bas(gm.but) ? x.choix : null; if (!o) continue; const k = [x.e.t, x.moi, o.g, o.q, x.ouvert].join(), y = l.find(z => z.k === k); if (y) { y.n++; y.v += o.v; y.c += o.c; y.ouvrir += x.ouvrir; } else l.push({ sorte: 'gemme', k, n: 1, x, o, v: o.v, c: o.c, ouvrir: x.ouvrir, but: gm.but }); }
    l.sort((a, z) => (a.sorte === 'cher') - (z.sorte === 'cher') || z.v / (z.c || 1) - a.v / (a.c || 1));
    return { m, but, l, bon: !l.some(x => x.sorte !== 'cher'), note: m.brut && !m.x ? sansNom(m) : '' };
  }
  const nomActuel = m => m.x ? esc(m.x.n) : m.brut ? '?' : L('Aucune', 'None');
  function changement(a, m) {
    if (a.sorte === 'gemme') {
      const { x, o } = a, perd = x.moi && GC.stat(G, x.moi[0]) !== o.s[0] ? `${L('Tu perds', 'You lose')} ${nf1.format(GC.valeur(G, ...x.moi, m.r))} ${GC.stat(G, x.moi[0])}. ` : '';
      return `<li>${dessin(GC.objet(o.g, o.q))}<div><small>${L('Gemme', 'Gem')}${P2} ${L(`emplacement ${nomType(x.e.t)}`, `${nomType(x.e.t)} slot`)}${a.n > 1 ? ` × ${a.n}` : ''}</small><span class="rf-v"><s>${x.moi ? gemme(...x.moi) : L('Vide', 'Empty')}</s> → <b>${gemme(o.g, o.q)}</b></span><small>${L('Donne', 'Gives')} ${val(o.s[0], o.s[1])}${a.n > 1 ? L(' chacune', ' each') : ''}. ${perd}${x.ouvert ? '' : L(`Emplacement à ouvrir : ${coins(a.ouvrir)}, compris. `, `Slot to unlock: ${coins(a.ouvrir)}, included. `)}${x.e.niv && m.outil === null ? L(`Outil au niveau ${x.e.niv}. `, `Tool at level ${x.e.niv}. `) : ''}</small></div><b>${plus(a.v, a.but)}<small>${coins(a.c)} coins</small></b></li>`;
    }
    const y = a.y, moins = Object.entries(y.s).filter(z => z[1] < 0);
    return `<li>${dessin(y.x.i || 'ANVIL')}<div><small>Reforge</small><span class="rf-v"><s>${nomActuel(m)}</s> → <b>${esc(y.x.n)}</b></span><small>${L('Donne', 'Gives')} ${Object.entries(y.s).filter(z => z[1] > 0).map(z => val(...z)).join(', ')}. ${moins.length ? `${L('Enlève', 'Takes away')} ${moins.map(z => `${nf1.format(-z[1])} ${esc(z[0])}`).join(', ')}. ` : ''}${y.x.i ? `${L('Pierre', 'Stone')}${P2} <a href="${lieu(y.x.i)}">${esc(joli(y.x.i))}</a>. ` : L('Au forgeron, au hasard : prix moyen. ', 'At the Blacksmith, random: average price. ')}${m.x?.a && !C.COMPTES.includes(m.x.n) ? L(`Tu perds aussi l’effet de ${esc(m.x.n)}, non compté. `, `You also lose the effect of ${esc(m.x.n)}, not counted. `) : ''}</small></div><b>${plus(a.v, a.but)}<small>${a.sorte === 'cher' ? a.c === null ? L('prix inconnu', 'unknown price') : L(`${coins(a.c)} coins, au-dessus de ta limite`, `${coins(a.c)} coins, over your limit`) : paye(y)}</small></b></li>`;
  }
  const carte = p => `<article class="rf-p"><header>${dessin(p.m.id)}<h3>${esc(joli(p.m.id))}</h3><small>${L('But', 'Goal')}${P2} ${BUTS[p.but] || esc(p.but)}${p.note ? `. ${p.note}` : ''}</small></header><ul class="mx-suite rf-l">${p.l.map(a => changement(a, p.m)).join('')}</ul><button type="button" data-mien="${miens.indexOf(p.m)}">${L('Voir tous les choix', 'See every option')}</button></article>`;
  const petits = l => `<div class="rf-m">${l.map(p => `<button type="button" data-mien="${miens.indexOf(p.m)}">${dessin(p.m.id)}<span>${esc(joli(p.m.id))}<small>${p.note || nomActuel(p.m)}</small></span></button>`).join('')}</div>`;
  function plan() {
    if (!miens.length) { $('miens').innerHTML = SERVEUR ? `<p class="note">${L('Connecte-toi et lis ton profil Hypixel : la page te dira quoi changer sur chacune de tes pièces.', 'Sign in and read your Hypixel profile: the page will tell you what to change on each of your pieces.')} <a href="parcours.html">${L('Ouvrir Mon parcours', 'Open My path')}</a></p>` : ''; return; }
    const ouvert = $('p-sac')?.open, l = miens.map(changer), force = p => Math.max(0, ...p.l.filter(a => a.sorte !== 'cher').map(a => a.v / (a.c || 1) * (BUTS[a.but] ? 1e6 : 1))), trier = x => x.sort((a, z) => force(z) - force(a)), a = trier(l.filter(p => p.m.porte && !p.bon)), ok = l.filter(p => p.m.porte && p.bon), sac = trier(l.filter(p => !p.m.porte && !p.bon));
    const t = a[0]?.l[0], n = a.reduce((s, p) => s + p.l.filter(x => x.sorte !== 'cher').reduce((q, x) => q + (x.n || 1), 0), 0), foyer = document.activeElement?.id;
    $('miens').innerHTML = `<h2>${L('Ce que tu peux changer', 'What you can change')}</h2>
      <div class="champs filtre"><label>${L('Ton but au combat', 'Your combat goal')}<select id="p-but">${Object.entries(BUTS).map(([k, v]) => `<option value="${k}"${k === butCombat() ? ' selected' : ''}>${v}</option>`).join('')}</select></label><label>${L('Dépense au plus, par changement', 'Most to spend, per change')}<select id="p-max">${PALIERS.map(x => `<option value="${x}"${x === depense() ? ' selected' : ''}>${x ? `${coins(x)} coins` : L('Sans limite', 'No limit')}</option>`).join('')}</select></label></div>
      ${t ? `<p class="rf-t">${L(`${n} changement${n > 1 ? 's' : ''} utile${n > 1 ? 's' : ''} sur ce que tu portes. Commence par`, `${n} useful change${n > 1 ? 's' : ''} on what you wear. Start with`)} <b>${esc(joli(a[0].m.id))}</b>${P2} ${t.sorte === 'gemme' ? gemme(t.o.g, t.o.q) : esc(t.y.x.n)}, ${plus(t.v, t.but)} ${L('pour', 'for')} ${coins(t.c)} coins. ${L('C’est ce qui rapporte le plus par coin.', 'It gives the most per coin.')}</p>` : `<p class="rf-t">${L('Rien d’utile à changer sur ce que tu portes, pour ce but et cette dépense.', 'Nothing useful to change on what you wear, for this goal and budget.')}</p>`}
      ${miens.some(m => !m.gemmes) ? `<p class="alerte">${L('Tes gemmes ne sont pas encore lues.', 'Your gems have not been read yet.')} <a href="parcours.html">${L('Ouvre Mon parcours', 'Open My path')}</a>${L(' une fois, puis reviens ici.', ' once, then come back here.')}</p>` : ''}
      <div class="rf-g">${a.map(carte).join('')}</div>
      ${ok.length ? `<p><b>${depense() ? L(`Rien à changer pour ${coins(depense())} coins ou moins`, `Nothing to change for ${coins(depense())} coins or less`) : L('Rien à changer', 'Nothing to change')}</b></p>${petits(ok)}` : ''}
      ${sac.length ? `<details class="mod" id="p-sac"${ouvert ? ' open' : ''}><summary>${L(`Dans ton inventaire : ${sac.length} objet${sac.length > 1 ? 's' : ''} à améliorer`, `In your inventory: ${sac.length} item${sac.length > 1 ? 's' : ''} to improve`)}</summary><div class="rf-g">${sac.map(carte).join('')}</div></details>` : ''}`;
    if (foyer === 'p-but' || foyer === 'p-max') $(foyer).focus();
  }

  // Gemmes de l'objet choisi : un choix par emplacement, puis ce que donne chaque palier.
  function gemmesDe() {
    const titre = `<h2>${L('Gemmes', 'Gems')}</h2>`; if (!etat.id) return `${titre}<p>${L('Choisis un objet précis : les emplacements changent d’un objet à l’autre.', 'Pick a specific item: slots differ from one item to another.')}</p>`;
    const m = etat.mien, calc = !!BUTS[etat.but], t = GC.choisir(G, { id: etat.id, r: etat.r, but: etat.but, base: base(), porte: !!(m?.porte && calc), posees: m?.gemmes, prix, limite: limite(), outil: m?.outil ?? null }); if (!t.lignes.length) return `${titre}<p>${L('Cet objet n’a pas d’emplacement de gemme.', 'This item has no gem slot.')}</p>`;
    const mg = v => plus(v, t.but), rangs = t.paliers.filter(p => p.v > 0);
    const li = x => { const c = x.choix, f = x.fort, nom = L(`Emplacement ${nomType(x.e.t)}`, `${nomType(x.e.t)} slot`), y = c || (x.moi ? null : f), i = y ? GC.objet(y.g, y.q) : x.moi ? GC.objet(...x.moi) : `FINE_${x.e.g[0] || 'RUBY'}_GEM`;
      const dit = c ? L(`Donne ${val(...c.s)}`, `Gives ${val(...c.s)}`) : x.ferme ? L(`S’ouvre au niveau ${x.e.niv} de l’outil`, `Opens at tool level ${x.e.niv}`) : x.seule ? L(`Seule ${gemme(x.seule, 'FINE').slice(5)} peut y aller : ${val(GC.stat(G, x.seule), GC.valeur(G, x.seule, 'FINE', etat.r))} en Fine. Ne sert pas ce but`, `Only ${gemme(x.seule, 'FINE').slice(5)} fits: ${val(GC.stat(G, x.seule), GC.valeur(G, x.seule, 'FINE', etat.r))} as Fine. No use for this goal`) : !x.e.g.length ? L('Pour les fouilles seulement', 'For excavating only') : f ? x.moi ? L(`Mieux, au-dessus de ta limite : ${gemme(f.g, f.q)}, ${mg(f.v)} pour ${coins(f.c)} coins`, `Better, over your limit: ${gemme(f.g, f.q)}, ${mg(f.v)} for ${coins(f.c)} coins`) : L(`Au-dessus de ta limite. Donne ${val(...f.s)}`, `Over your limit. Gives ${val(...f.s)}`) : x.moi ? L('Rien de mieux pour ce but', 'Nothing better for this goal') : L('Aucune gemme ne sert ce but ici, ou son prix est inconnu', 'No gem serves this goal here, or its price is unknown');
      return `<li>${dessin(i)}<div><small>${nom}${x.e.niv && !x.moi ? L(`, outil au niveau ${x.e.niv}`, `, tool at level ${x.e.niv}`) : ''}</small><span class="rf-v">${x.moi ? y ? `<s>${gemme(...x.moi)}</s> → ` : `<b>${gemme(...x.moi)}</b>` : ''}${y ? `<b><a href="${lieu(GC.objet(y.g, y.q))}">${gemme(y.g, y.q)}</a></b>` : x.moi ? '' : L('Vide', 'Empty')}</span><small>${dit}.${!x.ouvert && !x.ferme ? L(` À ouvrir : ${x.e.c.map(([a, n]) => a === 'SKYBLOCK_COIN' ? `${coins(n)} coins` : `${n} ${esc(joli(a))}`).join(', ')}.`, ` To unlock: ${x.e.c.map(([a, n]) => a === 'SKYBLOCK_COIN' ? `${coins(n)} coins` : `${n} ${esc(joli(a))}`).join(', ')}.`) : ''}</small></div>${y ? `<b>${mg(y.v)}<small>${coins(y.c)} coins</small></b>` : '<b></b>'}</li>`; };
    return `${titre}${rangs.length ? `<div class="tuiles">${rangs.map(p => `<div><span>${L('Tout en', 'All')} ${gemme('X', p.q).slice(0, -2)}</span><b>${mg(p.v)}</b><small>${p.c === null ? L('prix inconnu', 'unknown price') : `${coins(p.c)} coins`}</small></div>`).join('')}</div>` : ''}<ol class="mx-suite rf-l">${t.lignes.map(li).join('')}</ol><p class="d-note">${L(`Au plus ${depense() ? coins(depense()) + ' coins' : 'n’importe quel prix'} par gemme, ouverture de l’emplacement et retrait de l’ancienne gemme compris.`, `At most ${depense() ? coins(depense()) + ' coins' : 'any price'} per gem, including unlocking the slot and removing the old gem.`)}${rangs.length ? L(' Les trois cases du haut : tous les emplacements remplis, par rapport à vides.', ' The three boxes above: every slot filled, compared to empty.') : ''}</p>`;
  }

  // Avec des pièces affichées en tête, le détail attend qu'un objet ou un type soit choisi.
  let vu = false;
  function calculer() {
    if (miens.length && !vu) { $('res').innerHTML = `<p>${L('Choisis un objet ou un type, ou une de tes pièces plus haut, pour voir toutes ses reforges et ses gemmes.', 'Pick an item or a type, or one of your pieces above, to see all its reforges and gems.')}</p>`; $('stats').hidden = !BUTS[etat.but]; return; }
    const mien = etat.mien, t = C.classer(R, { ...etat, base: base(), cata: cata(), prix, actuelle: mien?.porte && BUTS[etat.but] ? mien.x : null }), VUS = 6, moi = mien?.x && t.l.find(y => y.x === mien.x), calc = !!BUTS[etat.but];
    const tuile = (n, y, s) => `<div><span>${n}</span><b>${esc(y.x.n)}</b><small>${gain(y.v)}, ${paye(y)}${s ? `. ${s}` : ''}</small></div>`;
    $('res').innerHTML = `<h2>${L('Reforge', 'Reforge')}</h2>` + (!t.haut ? `<p>${L('Aucune reforge ne sert ce but sur cet objet.', 'No reforge serves this goal on this item.')}</p>` : `<div class="tuiles">${tuile(L('La plus forte', 'The strongest'), t.haut)}${t.malin ? tuile(L('Presque aussi bien, moins cher', 'Almost as good, cheaper'), t.malin) : ''}${t.sans && t.sans !== t.haut && t.sans !== t.malin ? tuile(L('Sans pierre', 'Without a stone'), t.sans) : ''}</div>
      ${mien ? `<p class="d-note">${mien.x ? moi === t.haut ? L(`Tu as déjà ${esc(mien.x.n)}, la plus forte pour ce but.`, `You already have ${esc(mien.x.n)}, the strongest for this goal.`) : L(`Tu as ${esc(mien.x.n)} (${moi ? gain(moi.v) : L('rien pour ce but', 'nothing for this goal')}).`, `You have ${esc(mien.x.n)} (${moi ? gain(moi.v) : 'nothing for this goal'}).`) : mien.brut ? L(`Ta reforge actuelle (${esc(mien.brut)}) n’est pas dans nos données : elle n’est pas comparée.`, `Your current reforge (${esc(mien.brut)}) is not in our data: it is not compared.`) : L('Ton profil ne montre pas de reforge sur cet objet.', 'Your profile shows no reforge on this item.')}</p>` : ''}
      <p><b>${L('Pourquoi ?', 'Why?')}</b> ${pourquoi(t)}</p>
      <ol class="mx-suite rf-l">${t.l.slice(0, tout ? 1 / 0 : VUS).map(ligne).join('')}</ol>${t.l.length > VUS && !tout ? `<p><button type="button" id="b-tout">${L(`Voir les ${t.l.length - VUS} autres`, `See the other ${t.l.length - VUS}`)}</button></p>` : ''}
      ${calc ? `<p class="d-note">${L('Gain par rapport au même objet sans reforge.', 'Gain compared to the same item without a reforge.')} ${etat.but === 'survie' ? L('Survie = Health et Defense ensemble.', 'Survival = Health and Defense together.') : ''}</p>` : ''}`);
    $('res').insertAdjacentHTML('beforeend', gemmesDe());
    const ex = calc ? C.CLES[etat.but].filter(k => exemple(k) && (k !== 'Damage' || C.possibles(R, etat.g, etat.id).some(x => x.s.Damage))) : []; if (ex.length) $('res').insertAdjacentHTML('afterbegin', `<p class="alerte">${L(`Calculé avec des valeurs d’exemple (${ex.join(', ')}). Ouvre « Tes stats » pour mettre les tiennes.`, `Computed with example values (${ex.join(', ')}). Open “Your stats” to enter yours.`)}</p>`);
    $('stats').hidden = !calc; if ($('b-tout')) $('b-tout').onclick = () => { tout = true; calculer(); };
  }
  function dessiner() {
    const { g, id, r } = etat, l = [...new Set([...C.butsDe(R, g, id, r), ...(id ? GC.emplacements(G, id).flatMap(e => e.g.map(x => GC.stat(G, x))) : [])])].sort(), arme = /^(epee|arc|canne)$/.test(g), but = etat.but, possibles = [...(DEPART[g] && g !== 'canne' ? [] : ['degats', 'sorts', 'survie']), ...l];
    etat.but = possibles.includes(but) ? but : possibles.includes(DEPART[g]) ? DEPART[g] : possibles[0];
    $('genre').innerHTML = Object.entries(GENRES).map(([k, n]) => `<option value="${k}"${k === g ? ' selected' : ''}>${n}</option>`).join('');
    $('rarete').innerHTML = RAR.map((n, i) => `<option value="${i}"${i === r ? ' selected' : ''}>${n}</option>`).join('');
    $('but').innerHTML = (possibles[0] === 'degats' ? `<optgroup label="${L('Calculé avec tes stats', 'Computed with your stats')}">${possibles.slice(0, 3).map(k => `<option value="${k}"${k === etat.but ? ' selected' : ''}>${BUTS[k]}</option>`).join('')}</optgroup>` : '') + `<optgroup label="${L('Une seule stat', 'A single stat')}">${l.map(k => `<option${k === etat.but ? ' selected' : ''}>${esc(k)}</option>`).join('')}</optgroup>`;
    $('objet').value = id ? joli(id) : ''; $('objet').setAttribute('aria-invalid', 'false'); $('o-dit').textContent = '';
    champs(); tout = false; calculer(); plan();
  }
  function champs() {
    const k = C.CLES[etat.but]; if (!k) return; const b = base();
    $('stats-c').innerHTML = [...k, 'cata'].map(x => `<label>${x === 'cata' ? L('Niveau de Catacombs', 'Catacombs level') : x === 'Damage' ? L("Damage de l'arme", 'Weapon Damage') : x}<input data-s="${x}" inputmode="decimal" autocomplete="off" value="${x === 'cata' ? cata() : b[x]}"></label>`).join('');
    const ex = k.filter(exemple); $('stats-d').textContent = ex.length ? L(`Valeurs d’exemple, à remplacer par les tiennes : ${ex.join(', ')}.`, `Example values, replace them with yours: ${ex.join(', ')}.`) : L('Lues dans ton profil ou écrites par toi. Corrige-les si le jeu affiche autre chose.', 'Read from your profile or typed by you. Correct them if the game shows something else.');
  }
  const choisir = o => { vu = true; etat = { ...etat, id: o.id, g: o.g, but: R.sorts.includes(o.id) ? 'sorts' : etat.but === 'sorts' ? null : etat.but, r: o.r, mien: o.porte !== undefined || 'x' in o ? o : miens.find(m => m.id === o.id) || null }; if (etat.mien) etat.r = etat.mien.r; };
  function lireAdresse() { let h = ''; try { h = decodeURIComponent(location.hash.slice(1)); } catch { /* adresse abîmée */ } const o = GENRES[h] ? { id: null, g: h, r: etat.r } : h && C.objet(R, h); if (o) choisir(o); dessiner(); if (h && !o) $('o-dit').textContent = L('Cet objet ne se reforge pas, ou le site ne le connaît pas.', 'This item cannot be reforged, or the site does not know it.'); }
  const aller = h => { history.replaceState(null, '', '#' + encodeURIComponent(h)); };

  let noms = null; const lister = () => { if (noms) return; noms = new Map(); for (const g in R.o) for (const x of R.o[g].split(',')) { const id = x.slice(0, -2), n = joli(id); if (!noms.has(n.toLowerCase())) noms.set(n.toLowerCase(), id); } $('noms').innerHTML = [...noms.values()].map(i => `<option value="${esc(joli(i))}">`).join(''); };
  $('objet').onfocus = lister;
  $('objet').onchange = () => { lister(); const v = $('objet').value.trim(); if (!v) { etat.id = null; etat.mien = null; aller(etat.g); return dessiner(); } const id = noms.get(v.toLowerCase()); if (!id) { $('objet').setAttribute('aria-invalid', 'true'); $('o-dit').textContent = L('Objet introuvable : choisis-le dans la liste, ou choisis seulement son type.', 'Item not found: pick it from the list, or just pick its type.'); return; } choisir(C.objet(R, id)); aller(id); dessiner(); };
  $('genre').onchange = e => { vu = true; etat = { ...etat, g: e.target.value, id: null, mien: null }; aller(etat.g); dessiner(); };
  $('rarete').onchange = e => { vu = true; etat.r = +e.target.value; dessiner(); };
  $('but').onchange = e => { vu = true; etat.but = e.target.value; if (etat.mien) { choix.p[etat.mien.id] = etat.but; garder(); plan(); } champs(); tout = false; calculer(); };
  $('miens').onclick = e => { const b = e.target.closest('[data-mien]'); if (!b) return; const m = miens[+b.dataset.mien]; choisir(m); etat.but = butDe(m); aller(m.id); dessiner(); $('autre').focus({ preventScroll: true }); $('autre').scrollIntoView(); };
  $('miens').onchange = e => { if (e.target.id === 'p-but') choix.but = e.target.value; else if (e.target.id === 'p-max') choix.max = +e.target.value; else return; garder(); if (etat.mien) { etat.but = butDe(etat.mien); dessiner(); } else plan(); };
  $('stats-c').onchange = e => { const k = e.target.dataset.s, t = e.target.value.trim().replace(/[\s%\u202f\u00a0]/g, ''), n = parseFloat(EN ? t.replace(/,/g, '') : t.replace(',', '.')); if (!t) delete notees[k]; else if (!fini(n) || n < 0 || n > 1e6) { e.target.setAttribute('aria-invalid', 'true'); return; } else notees[k] = n; e.target.setAttribute('aria-invalid', 'false'); memoire.ecrire('reforges-stats', notees); if (!t) champs(); calculer(); plan(); };
  addEventListener('hashchange', lireAdresse); $('f-rf').onsubmit = e => e.preventDefault();
  lireAdresse(); Prix.suivre(() => { calculer(); plan(); });
})();
