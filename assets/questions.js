// Réponse aux questions posées dans la barre de l'accueil (index.html#<question>), trouvée par assets/questions-calc.js. Tout vient des données du site ; rien n'est envoyé.
// Chargé par accueil.js à la première question seulement, avec toutes les données.
(() => {
  const C = window.COLLECTIONS, D = window.DESCRIPTIONS, F = window.FLIPS, S = window.SOURCES, fini = Number.isFinite;
  // Objets absents des autres fichiers, connus seulement par leur texte.
  for (const [i, [n, l, c]] of Object.entries(S.plus)) { D.d[i] ??= [l, c]; F.noms[i] ??= n; }
  const I = Questions.preparer(window);
  if (!Prix.p) Object.assign(Prix, { p: window.PRIX.p, t: window.PRIX.t }); // chargé après commun.js sur l'accueil
  const ROMAIN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'], P = L(' :', ':');
  const tableau = ([tete, ...l]) => `<div class="q-duel"><table><thead><tr>${tete.map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${l.map(r => `<tr>${r.map((x, i) => i ? `<td>${x}</td>` : `<th scope="row">${x}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const TYPES = L({ evenement: 'Évènement', objet: 'Objet', enchantement: 'Enchantement', ensemble: 'Armure', voyage: 'Voyage rapide', minion: 'Minion', pnj: 'Personnage', quete: 'Quête', tache: 'Quête', slayer: 'Slayer', etage: 'Donjon', metier: 'Skill', collection: 'Collection', ressource: 'Ressource', lieu: 'Lieu', creature: 'Créature', maire: 'Maire', terme: 'Stat', sujet: 'Page du site', regle: 'Règle du jeu' }, { evenement: 'Event', objet: 'Item', enchantement: 'Enchantment', ensemble: 'Armor', voyage: 'Fast travel', minion: 'Minion', pnj: 'NPC', quete: 'Quest', tache: 'Quest', slayer: 'Slayer', etage: 'Dungeon', metier: 'Skill', collection: 'Collection', ressource: 'Resource', lieu: 'Place', creature: 'Mob', maire: 'Mayor', terme: 'Stat', sujet: 'Site page', regle: 'Game rule' });
  const co = p => `X ${Math.round(p[0])}, Y ${Math.round(p[1])}, Z ${Math.round(p[2])}`, bouton = (u, n) => `<a class="bouton" href="${esc(u)}">${esc(n)}</a>`, actions = l => l.length ? `<p class="actions">${l.join('')}</p>` : '';
  // Adresse d'une fiche dans wiki.html. Une stat ou un sujet n'a qu'un rang dans sa liste : son nom sert d'adresse.
  const adresse = (g, id, n) => `wiki.html#${g}/${encodeURIComponent(/^(terme|sujet)$/.test(g) ? n : id)}`, titre = t => `<h3>${t}</h3>`, liste = (l, c = 'q-liste') => `<ul class="${c}">${l.map(x => `<li>${x}</li>`).join('')}</ul>`;
  const pnj = n => window.PNJ[n] || window.PNJ[n + ' (Rift)'];
  const situe = n => { const p = pnj(n); return p ? `${esc(n)}${P} ${esc(p[3])}, <b>${co(p)}</b>${LX.idDe.has(p[3]) ? ` <a href="${esc(Lieux.adresse(LX.idDe.get(p[3]), p.slice(0, 3), n))}">${L('Carte', 'Map')}</a>` : ''}` : esc(n); };
  // Butins cités par data/monstres.js sous leur identifiant de NEU : éclat, variante de bloc (« LOG-3 »), livre (mène à son enchantement). Inconnu du site : pas de lien.
  const ECLATS = new Map(F.eclats.map(e => [e.n + ' Shard', e.b])), connu = i => F.noms[i] || window.JEU.noms[i] || D.d[i] || window.ACCESSOIRES.noms[i];
  const canon = i => connu(i) ? i : ECLATS.get(window.MONSTRES.noms[i]) || (connu(i.replace('-', ':')) ? i.replace('-', ':') : i);
  const appeler = i => window.MONSTRES.noms[i] && !F.noms[i] && !window.JEU.noms[i] ? window.MONSTRES.noms[i] : joli(i);
  const adresseObjet = i => { const e = i.split(';')[0]; return D.e[e] && !F.noms[i] ? adresse('enchantement', e) : connu(i) ? adresse('objet', i) : null; };
  const objets = l => `<ul class="q-objets">${l.map(([brut, x]) => { const i = canon(brut), u = adresseObjet(i), t = `${dessin(i)}<span class="r-${rang(i)}">${esc(appeler(i))}</span>`; return `<li>${u ? `<a href="${u}">${t}</a>` : `<span class="w-nu">${t}</span>`}${x ? `<small>${esc(x)}</small>` : ''}</li>`; }).join('')}</ul>`;
  // Butins en tableau : objet, quantité, chance, valeur au prix du moment (vente immédiate au bazar, sinon annonce la moins chère).
  const butinsEnTableau = l => `<div class="q-duel w-butins"><table><thead><tr><th scope="col">${L('Objet', 'Item')}</th><th scope="col">${L('Chance', 'Chance')}</th><th scope="col">${L('Valeur', 'Value')}</th></tr></thead><tbody>${l.map(([brut, q, c, e]) => { const i = canon(brut), u = adresseObjet(i), t = `${dessin(i)}<span class="r-${rang(i)}">${esc(appeler(i))}</span>`, v = Prix.p[i]?.[1] || window.HDV.p[i]?.[0]; return `<tr><th scope="row">${u ? `<a href="${u}">${t}</a>` : `<span class="w-nu">${t}</span>`}${q.length || e ? `<small>${esc([q.length && `x${q.join(L(' ou x', ' or x'))}`, e].filter(Boolean).join(', '))}</small>` : ''}</th><td>${c ? esc(chance(c)) : L('Pas donnée', 'Not listed')}</td><td>${v > 0 ? coins(v) : L('Inconnue', 'Unknown')}</td></tr>`; }).join('')}</tbody></table></div>`;
  const chance = c => EN ? c : c.replace(/%/, ' %').replace('.', ',');

  // Prix en une phrase. Bazar : [achat immédiat, vente immédiate, …] ; hôtel des ventes : annonce la moins chère.
  function prixDit(i) {
    const b = Prix.p[i], h = window.HDV.p[i];
    if (b && b[0] > 0) return L(`${plein(b[0])} en achat immédiat au bazar${b[1] > 0 ? `, ${plein(b[1])} en vente immédiate` : ''}.`, `${plein(b[0])} to buy instantly at the Bazaar${b[1] > 0 ? `, ${plein(b[1])} to sell instantly` : ''}.`);
    if (h) return L(`${plein(h[0])} à l'hôtel des ventes. C'est l'annonce la moins chère, donc un prix demandé.`, `${plein(h[0])} at the Auction House. That is the cheapest listing, so an asking price.`);
    return null;
  }
  const FAMILIERS = i => /;\d$/.test(i) && !/_RUNE;|^POTION_|^ATTRIBUTE_SHARD_/.test(i);
  // Éclat : son attribut (data/attributs.js), retrouvé par son numéro. Les anciens identifiants ATTRIBUTE_SHARD_…;1 passent par le nom.
  const ATTRIBUT = new Map(); for (const a of window.ATTRIBUTS) { const e = F.eclats.find(e => e.id === a.id); if (e) for (const i of [e.b, ...Object.keys(F.noms).filter(i => /^ATTRIBUTE_SHARD_/.test(i) && F.noms[i] === e.n + ' Shard'), ...Object.keys(window.JEU.noms).filter(i => /^ATTRIBUTE_SHARD_/.test(i) && window.JEU.noms[i] === e.n + ' Shard')]) ATTRIBUT.set(i, a); }
  const effetAttribut = a => a.v === null ? a.t : L(`${a.t}, ${a.a} au niveau 1 et ${a.b} au niveau 10.`, `${a.t}, ${a.a} at level 1 and ${a.b} at level 10.`);
  const attribut = a => titre(L('Son attribut', 'Its attribute')) + `<p><b lang="en">${esc(a.n)}</b> (${esc(a.skill)})${P} ${esc(effetAttribut(a))}</p>` + (a.note ? `<p class="note">${esc(a.note)}</p>` : '') + `<p><a href="${adresse('regle', 'attributs')}">${L('Tous les attributs', 'All attributes')}</a>, <a href="${adresse('regle', 'chasse')}">${L('comment les monter', 'how to level them')}</a></p>`;
  const conditions = i => { const l = D.d[i]?.[1] || [], r = window.JEU.req[i] || F.req[i]; return r && !l.includes(r) ? [...l, L(`${r} pour la recette`, `${r} for the recipe`)] : l; };
  const STAT = /^([A-Z][\w' ]{2,28}): ([+-][\d.,]+%?)$/;
  const SECONDAIRE = /^(Works while|Soulflow costs|Right-click|Breaking Power)/; // lignes vraies mais qui ne disent pas à quoi sert l'objet

  // Lieux : position, warps proches et lien vers la carte ouverte sur ce point (assets/lieux-calc.js).
  const LX = Lieux.preparer(window), nomIle = id => LX.nomDe.get(id) || id;
  const pos = p => p[1] === null ? L(`vers X ${Math.round(p[0])}, Z ${Math.round(p[2])}`, `around X ${Math.round(p[0])}, Z ${Math.round(p[2])}`) : co(p), carte = (ile, p, n) => bouton(Lieux.adresse(ile, p, n), L('Voir sur la carte', 'See on the map'));
  const precision = p => p.precis === 'point' ? '' : `<p class="releve">${p.precis === 'soul' ? L('Ces coordonnées sont celles d’une fairy soul de la zone : elles y mènent, sans en être le centre.', 'These are the coordinates of a fairy soul in the area: they take you there, not to its center.') : L('Position approximative : le milieu de la zone sur notre carte.', 'Approximate position: the middle of the area on our map.')}</p>`;
  function warps(ile, p) {
    const libre = window.WARPS_LIBRES, w = (window.POINTS[ile]?.warps || []).filter(y => { const c = y[3].replace('/warp ', ''); return Object.hasOwn(libre, c) || window.VOYAGES.some(v => v.w === c); }), l = p ? [...w].sort((a, b) => Math.hypot(a[0] - p[0], a[2] - p[2]) - Math.hypot(b[0] - p[0], b[2] - p[2])).filter((y, k, t) => k === 0 || y === t.find(z => Object.hasOwn(libre, z[3].replace('/warp ', '')))) : w;
    return l.length ? titre(p ? L('Les warps les plus proches', 'Closest warps') : L('Ses warps', 'Its warps')) + liste(l.map(y => { const t = window.VOYAGES.find(z => z.w === y[3].replace('/warp ', '')); return `<code>${esc(y[3])}</code>, ${co(y)}${t ? `. ${L('Demande', 'Requires')} <a href="collections.html#voyages/${t.id}">Travel Scroll to ${esc(t.n)}</a>` : ''}`; })) : '';
  }
  const habitants = p => { const l = LX.betes.filter(x => x.z.includes(LX.l.find(y => y.cle === p.cle))); return l.length ? titre(L('Créatures de la zone', 'Creatures in the area')) + `<p>${l.map(x => `<a href="${adresse('creature', x.n)}">${esc(x.n)}</a>`).join(', ')}</p>` : ''; };

  const M = window.MONSTRES, VERSIONS = new Map(Object.entries(M.m).flatMap(([n, m]) => (m.v || []).filter(v => v[4]).map(v => [v[4], n]))), monstre = n => M.m[n] || M.m[VERSIONS.get(n)];
  // Ordre commun à toutes les fiches (demande de Moran, 29 décembre 2026, d'après celle de l'Hyperion) : carte du jeu, comment l'obtenir ou où le trouver, détail, mises à jour récentes.
  // Dans le wiki (r.wiki), le texte du jeu va dans la carte sombre : « <!--bulle--> » dit où, x.carte ce qu'elle contient (sans x.carte : celle de l'objet). L'accueil garde ce texte en sections, dans le même ordre.
  const BULLE = '<!--bulle-->', OBTENIR = L("Comment l'obtenir", 'How to get it'), OU = L('Où le trouver', 'Where to find it'), REGLES_LUES = new Date('2026-12-27T12:00').toLocaleDateString(LOCALE, { day: 'numeric', month: 'long', year: 'numeric' });
  const luLe = x => x.lu ? new Date(x.lu + 'T12:00').toLocaleDateString(LOCALE, { day: 'numeric', month: 'long', year: 'numeric' }) : REGLES_LUES;
  const maj = nom => { const x = Patchs.pour(nom); return x.length ? titre(L('Dans les mises à jour récentes', 'In recent updates')) + liste(x.slice(0, 3).map(({ p, x }) => `<a href="patchs.html#${p.v}">${esc(Patchs.nomme(p))}</a>${P} ${esc(x[2])}`)) : ''; };
  // Stats des pièces d'une armure, additionnées : [nom, valeur, en pourcentage].
  function statsSet(l) { const st = {}; for (const i of l) for (const x of D.d[i]?.[0] || []) { const m = STAT.exec(x); if (m) st[m[1]] = [(st[m[1]]?.[0] || 0) + parseFloat(m[2].replace(/,/g, '')), /%$/.test(m[2])]; } return Object.entries(st).map(([n, [v, c]]) => [n, v, c]); }
  const R = {
    objet(s, but, n, r) {
      const i = s.id, d = D.d[i] || [[], []], stats = d[0].filter(x => STAT.test(x)), effets = [...d[0].filter(x => !STAT.test(x) && !SECONDAIRE.test(x)), ...d[0].filter(x => SECONDAIRE.test(x))], cond = conditions(i), m = Moyens.meilleur(i), l = Moyens.moyens(i), prix = prixDit(i), at = ATTRIBUT.get(i);
      const dit = {
        prix: prix || (m ? L(`Pas en vente en ce moment. Au moins cher${P} ${plein(m.c)}, ${m.n}.`, `Not for sale right now. Cheapest way: ${plein(m.c)}, ${m.n}.`) : L('Prix inconnu : ni le bazar ni l’hôtel des ventes ne le donnent en ce moment.', 'Unknown price: neither the Bazaar nor the Auction House gives one right now.')),
        condition: cond.length ? `${L('Il faut', 'You need')}${P} ${cond.join(', ')}.` : L('Nos données ne donnent aucune condition pour cet objet.', 'Our data lists no requirement for this item.'),
        effet: at ? `${at.n}${P} ${effetAttribut(at)}` : effets[0] || (stats.length ? stats.join(', ') + '.' : L('Le texte du jeu ne décrit aucun effet : c’est souvent un ingrédient ou une décoration.', 'The in-game text describes no effect: it is often an ingredient or a decoration.')),
        obtenir: m ? `${L('Le moins cher', 'Cheapest way')}${P} ${m.n}, ${plein(m.c)}.` : l.some(x => x.t !== 'butin') ? `${[...new Set(l.filter(x => x.t !== 'butin').map(x => x.n))].slice(0, 3).join(', ')}.` : L('Nos sources ne disent pas comment l’obtenir.', 'Our sources do not say how to get it.'),
      };
      if (!m && l.length && l.every(x => x.t === 'butin')) dit.obtenir = '';
      // Se farme-t-il ? Dit tout de suite, avec la meilleure source.
      const farme = Moyens.farme(i), haut = C.butins[i]?.[0], aLaMain = window.OBTENTIONS.find(x => x[0].includes(i));
      if (farme === 'oui') dit.obtenir += ` ${L('En le farmant', 'By farming it')}${P} ${haut ? `${haut[0]}${haut[1] ? ` (${Moyens.chance(haut[1])})` : ''}` : aLaMain[2][0][0]}.`; else if (farme === 'non') dit.obtenir += L(' Il ne se farme pas.', ' It cannot be farmed.');
      dit.ou = dit.obtenir;
      if (r?.wiki) return { icone: dessin(i), rang: rang(i), nom: FAMILIERS(i) ? s.n : joli(i), dit: at ? dit.effet : dit.obtenir.trim(), h: BULLE + (at ? attribut(at) : '') + suite() };
      const phrase = dit[but] || dit[effets.length || at ? 'effet' : 'obtenir'], enTexte = !at && (!dit[but] && effets.length || but === 'effet' && effets.length);
      return { icone: dessin(i), rang: rang(i), nom: FAMILIERS(i) ? s.n : joli(i), dit: phrase, jeu: enTexte, h:
        (at ? attribut(at) : '') + (at ? '' : effets.length > (enTexte ? 1 : 0) || stats.length && phrase !== stats.join(', ') + '.' ? titre(FAMILIERS(i) ? L(`Effets, au niveau 100 en ${NOMS_RANGS[rang(i)]}`, `Effects, at level 100 in ${NOMS_RANGS[rang(i)]}`) : L('Effets et stats, texte du jeu', 'Effects and stats, in-game text')) + (stats.length ? `<p class="q-stats" lang="en">${stats.map(x => `<span>${esc(x)}</span>`).join('')}</p>` : '') + (effets.length ? `<div lang="en">${liste(effets.slice(enTexte ? 1 : 0).map(esc))}</div>` : '') : '')
        + (cond.length && but !== 'condition' ? titre(L('Ce qu’il demande', 'What it requires')) + liste(cond.map(esc)) : '')
        + (prix && but !== 'prix' ? titre(L('Prix', 'Price')) + `<p>${esc(prix)}</p>` : '')
        + suite() };
      function suite() { return titre(OBTENIR) + (Ressources.cols.has(i) ? actions([bouton('ressources.html#' + encodeURIComponent(i), L('Meilleure façon de la farmer', 'Best way to farm it'))]) : '') + Moyens.bloc(i)
        + maj(joli(i)); }
    },
    enchantement(s, but, n0, r) {
      const [n, max, effets, cond, sources, sur] = D.e[s.id], ids = Array.from({ length: max }, (_, k) => [k + 1, `ENCHANTMENT_${s.id}_${k + 1}`]).filter(x => Prix.p[x[1]]?.[0] > 0), haut = ids.at(-1);
      const prix = haut ? L(`${n} ${haut[0]} coûte ${plein(Prix.p[haut[1]][0])} en achat immédiat au bazar.`, `${n} ${haut[0]} costs ${plein(Prix.p[haut[1]][0])} to buy instantly at the Bazaar.`) : L('Aucun prix au bazar en ce moment.', 'No Bazaar price right now.');
      const dit = { prix, condition: cond.length ? `${L('Il faut', 'You need')}${P} ${cond.join(', ')}.` : null, obtenir: sources.length ? `${sources.join(', ')}.` : null, ou: sources.length ? `${sources.join(', ')}.` : null };
      const suite = (sources.length ? titre(OBTENIR) + `<div lang="en">${liste(sources.map(esc))}</div>` : '')
        + (ids.length ? titre(L('Prix au bazar, achat immédiat', 'Bazaar price, instant buy')) + liste(ids.map(([k, i]) => `${L('Niveau', 'Level')} ${k}${P} <b>${plein(Prix.p[i][0])}</b>`)) : '');
      if (r?.wiki) return { icone: dessin('ENCHANTED_BOOK'), nom: `${n} ${max}`, dit: prix, h: BULLE + suite, carte: { ef: [...effets, ...(sur.length ? [['Applied to:', sur.join(', ')]] : [])], c: cond } };
      return { icone: dessin('ENCHANTED_BOOK'), nom: `${n} ${max}`, dit: dit[but] || effets[0], jeu: !dit[but], h: (dit[but] ? titre(L(`Effet au niveau ${max}, texte du jeu`, `Effect at level ${max}, in-game text`)) + `<div lang="en">${liste(effets.map(esc))}</div>` : effets.length > 1 ? `<div lang="en">${liste(effets.slice(1).map(esc))}</div>` : '')
        + (sur.length ? titre(L('Se met sur', 'Goes on')) + `<p lang="en">${esc(sur.join(', '))}</p>` : '') + (cond.length ? titre(L('Conditions', 'Requirements')) + `<div lang="en">${liste(cond.map(esc))}</div>` : '') + suite };
    },
    ensemble(s, but, n, r) {
      const p = C.sets[s.id], k = p.map(i => Moyens.meilleur(i)?.c), som = k.filter(fini).reduce((a, b) => a + b, 0), bonus = p.map(i => D.d[i]?.[0].find(x => /^Full Set Bonus/.test(x))).find(Boolean), cond = [...new Set(p.flatMap(i => D.d[i]?.[1] || []))];
      return { icone: dessin(p.find(x => /CHESTPLATE|TUNIC/.test(x)) || p[0]), rang: rang(p[0]), nom: s.n, dit: k.every(fini) ? L(`L'ensemble de ${p.length} pièces coûte ${plein(som)} au moins cher.`, `The full set of ${p.length} pieces costs ${plein(som)} at its cheapest.`) : som ? L(`Au moins ${plein(som)} : une pièce ou plus n'a pas de prix connu.`, `At least ${plein(som)}: one or more pieces have no known price.`) : L('Prix inconnu en ce moment.', 'Unknown price right now.'),
        carte: { r: rang(p[0]), st: statsSet(p).map(([n, v, c]) => [n, `${v > 0 ? '+' : ''}${v.toLocaleString('en-US', { maximumFractionDigits: 1 })}${c ? '%' : ''}`]), ef: bonus ? [bonus] : [], c: cond, pied: 'ARMOR SET' },
        h: (r?.wiki ? BULLE : (bonus ? titre(L('Bonus de set, texte du jeu', 'Set bonus, in-game text')) + `<p lang="en">${esc(bonus)}</p>` : '') + (cond.length ? titre(L('Ce qu’il demande', 'What it requires')) + liste(cond.map(esc)) : '')) + titre(L("Comment l'obtenir, pièce par pièce", 'How to get it, piece by piece')) + objets(p.map((i, j) => [i, fini(k[j]) ? plein(k[j]) : L('Prix inconnu', 'Unknown price')])) };
    },
    voyage(s, but, n, r) {
      const v = window.VOYAGES.find(x => x.id === s.id), m = Moyens.meilleur(v.id);
      return { icone: dessin(v.id), nom: s.n, dit: `${L('Il débloque', 'It unlocks')} /warp ${v.w}, ${v.ile}. ${m ? `${L('Le moins cher', 'Cheapest way')}${P} ${m.n}, ${plein(m.c)}.` : ''}`, h: (r?.wiki ? BULLE : '') + (v.mvp || v.cond ? titre(L('Ce qu’il demande', 'What it requires')) + liste([v.mvp && L("Le rang MVP+ pour l'utiliser", 'MVP+ rank to use it'), v.cond].filter(Boolean).map(esc)) : '') + titre(OBTENIR) + Moyens.bloc(v.id) };
    },
    minion(s) {
      const m = window.JEU.minions[s.id], t = Object.entries(m.t), [k, [a, b]] = t.at(-1), un = t[0], r = F.recettes[`${s.id}_GENERATOR_1`] || window.JEU.recettes[`${s.id}_GENERATOR_1`], req = window.JEU.req[`${s.id}_GENERATOR_1`];
      return { icone: dessin(`${s.id}_GENERATOR_1`), nom: m.nom,  dit: L(`Une action toutes les ${nf1.format(un[1][0])} s au niveau ${un[0]}, toutes les ${nf1.format(a)} s au niveau ${k}.`, `One action every ${nf1.format(un[1][0])} s at tier ${un[0]}, every ${nf1.format(a)} s at tier ${k}.`), h: titre(L('Recette du niveau 1', 'Tier 1 recipe')) + (req ? `<p>${L('Demande', 'Requires')}${P} <b>${esc(req)}</b></p>` : '') + (r ? liste(Object.entries(r[0].i).map(([i, q]) => `${nf.format(q)} ${esc(joli(i))}`)) : `<p>${L("Le niveau 1 ne se fabrique pas, d'après nos données.", 'Tier 1 cannot be crafted, according to our data.')}</p>`) + titre(L('Tous les niveaux', 'Every tier')) + tableau([[L('Niveau', 'Tier'), L('Une action toutes les', 'One action every'), L('Stockage', 'Storage')], ...t.map(([k, [a, b]]) => [ROMAIN[k] || (+k === 11 ? 'XI' : +k === 12 ? 'XII' : k), `${nf1.format(a)} s`, b ? nf.format(b) : L('Pas donné', 'Not listed')])]) + actions([bouton('minions.html#cout', L('Son coût jusqu’au niveau 11', 'Its cost up to tier 11')), bouton('minions.html#gains', L('Ce qu’il rapporte', 'What it earns'))]) };
    },
    pnj(s, but, n1, r) {
      const p = window.PNJ[s.id], n = s.id.replace(/ \(Rift\)$/, ''), vend = F.boutiques.filter(b => b[3] === n || b[3] === s.id), q = window.QUETES.journal.filter(x => !x.retiree && x.pnj?.includes(s.id)), c = window.ECHANGES.contacts.find(x => (x.pnj || x.nom) === s.id);
      const ile = LX.idDe.get(p[3]);
      return { nom: s.n, dit: `${p[3]}, ${co(p)}.${presence(s.id) ? ' ' + presence(s.id).dit : ''}`, carte: { ef: M.n[s.id], pied: 'NPC' }, h: (!M.n[s.id] ? '' : r?.wiki ? BULLE : `<p lang="en">${M.n[s.id].map(esc).join('<br>')}</p>`) + (ile ? titre(OU) + actions([carte(ile, p.slice(0, 3), n)]) + warps(ile, p) : '') + (vend.length ? titre(L('Ce qu’il vend', 'What they sell')) + objets(vend.slice(0, 24).map(b => [b[0], Object.entries(b[2]).map(([i, n]) => `${nf.format(n)} ${i === 'SKYBLOCK_COIN' ? 'coins' : i.startsWith('SKYBLOCK_') ? Moyens.capital(i.slice(9)) : joli(i)}`).join(', ') + (b[1] > 1 ? L(` les ${b[1]}`, ` for ${b[1]}`) : '') + (exigence(b[3], b[0]) ? ` (${exigence(b[3], b[0])})` : '')])) + (vend.length > 24 ? `<p>${L(`Et ${vend.length - 24} autres.`, `And ${vend.length - 24} more.`)}</p>` : '') : '')
        + (q.length ? titre(L('Ses quêtes', 'Their quests')) + liste(q.map(x => `<a href="quetes.html#${x.id}">${esc(x.nom)}</a>`)) : '') + (c ? titre(L('Contact Abiphone', 'Abiphone contact')) + `<p>${c.t ? esc(c.t) + ' ' : ''}<a href="quetes.html#echanges/${c.id}">${L('Voir ce qu’il demande', 'See what they ask for')}</a></p>` : '') };
    },
    quete(s) {
      const q = window.QUETES.journal.find(x => x.id === s.id);
      return { nom: q.nom, dit: q.etapes[0], h: titre(L('Où aller', 'Where to go')) + liste([esc(q.ou), ...(q.pnj || []).map(situe)]) + (q.etapes.length > 1 ? titre(L('Les étapes suivantes', 'Next steps')) + `<ol class="q-liste" start="2">${q.etapes.slice(1).map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : '') + (q.gain ? titre(L('Récompense', 'Reward')) + `<p>${esc(q.gain)}</p>` : '') + actions([bouton('quetes.html#' + q.id, L('Voir la quête', 'See the quest'))]) };
    },
    tache(s) {
      const r = window.REPERES[s.n], noms = [...new Set([...(r?.l || []).filter(x => typeof x === 'string'), s.pnj].filter(Boolean).map(n => n.replace(/ \(Rift\)$/, '')))], points = (r?.l || []).filter(Array.isArray).map(([n, x, y, z, ou]) => `${esc(n)}${P} ${esc(ou)}, ${LX.idDe.has(ou) ? `<a href="${esc(Lieux.adresse(LX.idDe.get(ou), [x, y, z], n))}"><b>${co([x, y, z])}</b></a>` : `<b>${co([x, y, z])}</b>`}`);
      return { nom: s.n, dit: s.texte || L('Nos sources n’en disent pas plus.', 'Our sources say nothing more.'), h: (r?.n ? `<p>${esc(r.n)}</p>` : '') + (noms.length + points.length ? titre(L('Où aller', 'Where to go')) + liste([...noms.map(situe), ...points]) : '') + (r?.c ? titre(L('Le chemin à pied', 'The way on foot')) + `<ol>${r.c.slice(1).map(e => `<li>${Lieux.lier(esc(e), r.c[0], r.c[0])}</li>`).join('')}</ol>` : '') + (r?.i?.length ? titre(L('Objets utiles', 'Useful items')) + objets(r.i.map(i => [i])) : '') + `<p>${esc(s.ou)}</p>` + actions([bouton('quetes.html#' + s.id, L('Voir la quête', 'See the quest'))]) };
    },
    slayer(s, but, n) {
      const x = window.SLAYERS.l.find(y => y.id === s.id), k = n.find(v => v >= 1 && v <= x.n.length), vise = x.n[(k || 1) - 1], l = Calc.slayer(x.t, 0, vise[0]);
      const dit = k ? L(`${x.type} ${k} demande ${nf.format(vise[0])} XP en tout, par exemple ${l.map(y => `${nf.format(y.n)} boss ${ROMAIN[y.t]}`).join(' ou ')}.`, `${x.type} ${k} takes ${nf.format(vise[0])} XP in total, for example ${l.map(y => `${nf.format(y.n)} tier ${ROMAIN[y.t]} ${y.n > 1 ? 'bosses' : 'boss'}`).join(' or ')}.`) : x.motes ? L('Ce boss se lance dans le Rift.', 'This boss starts in the Rift.') : L('La quête se lance chez Maddox the Slayer, sous la taverne du Hub, en X -84, Y 68, Z -130.', 'The quest starts at Maddox the Slayer, under the Hub tavern, at X -84, Y 68, Z -130.');
      const sp = Spots.reponse(x.id), spot = titre(L('Meilleur spot pour appeler le boss', 'Best spot to spawn the boss')) + (sp.tete || `<p>${L('Avec tes dégâts et ta vie, le site dit quel lieu est le plus rapide pour toi.', 'With your damage and health, the site tells which place is fastest for you.')}</p>`) + actions([bouton('quetes.html#slayers/' + x.id, sp.tete && sp.m ? L('Comparer les lieux', 'Compare the places') : L('Calculer avec mes dégâts', 'Work it out with my damage'))]);
      if (but === 'ou') return { nom: `${x.nom} (${x.type})`, dit: sp.court, h: spot };
      return { nom: `${x.nom} (${x.type})`, dit, h: titre(L('Comment lancer la quête', 'How to start the quest')) + `<p>${esc(x.acces)}</p>` + spot + titre(L('Ses attaques', 'Its attacks')) + liste(x.a.map(a => `<b>${esc(a[1])}</b> (${L('dès le niveau', 'from tier')} ${ROMAIN[a[0]]})${P} ${esc(a[2])}${a[3] ? ` <b>${esc(a[3])}</b>` : ''}`)) + titre(L('Ce que débloque chaque niveau', 'What each level unlocks')) + liste(x.n.map((y, j) => `<b>${L('Niveau', 'Level')} ${j + 1}</b>, ${nf.format(y[0])} XP${P} ${esc([y[2], y[1]].filter(Boolean).join(', '))}`)) + actions([bouton('quetes.html#slayers/' + x.id, L('Coût et boss selon mon XP', 'Cost and bosses for my XP'))]) };
    },
    etage(s, but, n, r) {
      const e = window.ETAGES[s.id], v = r.master ? e.vm : e.v;
      return { nom: `${r.master ? 'Master ' : L('Étage ', 'Floor ')}${s.id}${P} ${s.id === '7' ? L('les Wither Lords', 'the Wither Lords') : e.b}`, dit: e.r, h: (v ? `<p>${L('Vie du boss', 'Boss health')}${P} <b>${esc(v)}</b></p>` : '') + titre(L('Le combat', 'The fight')) + `<ol class="q-liste">${e.p.map(([a, t]) => `<li><b>${esc(a)}</b>${P} ${esc(t)}</li>`).join('')}</ol>` + titre(L('Ce qui tue', 'What kills you')) + liste(e.x.map(esc)) + (r.master ? titre(L('Ce qui change en Master Mode', 'What changes in Master Mode')) + liste(e.m.map(esc)) : '') + actions([bouton(`donjons.html?etage=${r.master ? 'M' : 'F'}${s.id}#stuff`, L('Mon stuff pour cet étage', 'My gear for this floor')), bouton(`donjons.html?etage=${r.master ? 'M' : 'F'}${s.id}#coffres`, L('Ses coffres', 'Its chests'))]) };
    },
    metier(s, but, n) {
      const m = window.METIERS.niveaux[s.id], max = m.x.length, l = n.filter(v => v >= 1 && v <= max), [a, b] = l.length > 1 ? [Math.min(l[0], l[1]), Math.max(l[0], l[1])] : [0, l[0] || max], x = Questions.xp(m.x, a, b), trop = n.length && !l.length;
      const suite = Object.entries(m.o).filter(([k]) => +k >= (a || (l.length ? b : 1)) && +k <= b), lien = { FARMING: 'farming', MINING: 'mining', FISHING: 'fishing', FORAGING: 'foraging' }[s.id];
      return { nom: m.n, dit: trop ? L(`${m.n} s'arrête au niveau ${max}.`, `${m.n} stops at level ${max}.`) : x === null ? L('Donne deux niveaux différents.', 'Give two different levels.') : L(`Du niveau ${a} au niveau ${b} de ${m.n}, il faut ${nf.format(x)} XP.`, `From ${m.n} level ${a} to ${b}, you need ${nf.format(x)} XP.`), h: (b > 1 && a !== b - 1 && !trop ? `<p>${L(`Seulement du niveau ${b - 1} au niveau ${b}`, `From level ${b - 1} to ${b} only`)}${P} <b>${nf.format(Questions.xp(m.x, b - 1, b))} XP</b>.</p>` : '') + (suite.length ? titre(L('Ce que cela débloque', 'What it unlocks')) + `<div lang="en">${liste(suite.slice(0, 20).map(([k, o]) => `<b>${k}</b>: ${o.map(esc).join(', ')}`))}</div>` : '') + actions([bouton('metiers.html' + (lien ? '#' + lien : ''), L('Stuff et conseils pour monter', 'Gear and tips to level up'))]) };
    },
    ressource(s) {
      const x = Ressources.reponse(s.id, Ressources.reglages(), Ressources.manque(s.id).n);
      return { icone: dessin(s.id), nom: L(`Farmer : ${s.n}`, `Farming ${s.n}`), dit: x.court, h: Ressources.html(x) + (x.b.R?.t ? liste(x.b.R.t.map(esc)) : '') + actions([bouton('ressources.html#' + encodeURIComponent(s.id), L('Comparer avec mes stats', 'Compare with my stats'))]) };
    },
    collection(s, but, n) {
      const [i, nom, p] = Object.values(window.PALIERS.col).flat().find(x => x[0] === s.id), k = n.find(v => v >= 1 && v <= p.length), x = p[(k || p.length) - 1];
      return { nom: `${nom} Collection`, dit: L(`Le palier ${k || p.length} demande ${nf.format(x[0])} ${nom}.`, `Tier ${k || p.length} takes ${nf.format(x[0])} ${nom}.`), h: titre(OBTENIR) + actions([bouton('ressources.html#' + encodeURIComponent(i), L('Meilleure façon de la farmer', 'Best way to farm it'))]) + titre(L('Tous les paliers', 'Every tier')) + tableau([[L('Palier', 'Tier'), L('Quantité', 'Amount'), L('Débloque', 'Unlocks')], ...p.map((y, j) => [ROMAIN[j + 1] || j + 1, nf.format(y[0]), `<span lang="en">${esc(y[1].join(', '))}</span>`])]) + actions([bouton('collections.html#objets/' + encodeURIComponent(i), L('Voir la collection', 'See the collection'))]) };
    },
    lieu(s) {
      const ile = nomIle(s.ile), p = s.lieu, mene = Object.entries(window.POINTS).flatMap(([id, o]) => (o.portails || []).filter(y => y[3].split(' et ').includes(ile)).map(y => [nomIle(id), y]));
      if (p) return { nom: s.n, dit: `${ile}, ${pos(p.p)}.`, h: titre(OU) + (p.note ? `<p>${esc(p.note)}.</p>` : '') + precision(p) + actions([carte(p.ile, p.p, p.n)]) + warps(p.ile, p.p) + habitants(p) };
      return { nom: s.n, dit: mene.length ? L(`On y va par le portail de ${mene[0][0]}, en ${co(mene[0][1])}.`, `Go through the portal in ${mene[0][0]}, at ${co(mene[0][1])}.`) : L(`${ile} : c'est une île à part entière.`, `${ile} is an island of its own.`), h: titre(OU) + actions([bouton('fairy-souls.html#' + s.ile, L("Voir l'île sur la carte", 'See the island on the map'))]) + warps(s.ile) };
    },
    maire(s, but, n, r) {
      return { nom: s.n, dit: L(`Quand ${s.n} est maire, ses avantages comptent pour tout le serveur.`, `While ${s.n} is mayor, their perks apply to the whole server.`), carte: { ef: window.MONSTRES.m[s.id].p.map(([a, t]) => [a + ':', t]), pied: 'MAYOR' }, h: (r?.wiki ? BULLE : titre(L('Ses avantages, texte de NotEnoughUpdates', 'Their perks, text from NotEnoughUpdates')) + `<div lang="en">${liste(window.MONSTRES.m[s.id].p.map(([a, t]) => `<b>${esc(a)}</b>: ${esc(t)}`))}</div>`) + actions([bouton('flips.html#maire', L('Le maire du moment et les élections', 'Current mayor and elections'))]) };
    },
    creature(s, but, n, r) {
      const x = R.lieuDe(s), m = monstre(s.n); if (!m) return x;
      const v = (m.v || []).filter(y => y.length), non = L('Pas donné', 'Not listed'), col = [[L('Niveau', 'Level'), 0], ['Combat XP', 1], ['Fishing XP', 2], ['Coins', 3]].filter(([, k]) => v.some(y => y[k])), noms = v.some(y => y[4]);
      const butins = new Map(); for (const [i, q, c, e] of m.b || []) { const k = i + '|' + (c || '') + '|' + (e || ''), y = butins.get(k); if (!y) butins.set(k, [i, q ? [q] : [], c, e]); else if (q && !y[1].includes(q)) y[1].push(q); }
      const l = [...butins.values()].sort((a, b) => (parseFloat(b[2]) || 0) - (parseFloat(a[2]) || 0)).map(([i, q, c, e]) => [i, q, c, e && e.replace(/^Drop Count: /, '')]);
      const ile = Moyens.ILES[m.i], perdu = ile && !s.ou?.length && !x.h.includes('slayers/') && !x.situe;
      return { ...x, dit: perdu ? ile + '.' : x.dit, carte: { st: v.length === 1 && v[0][0] ? [['Level', nf.format(v[0][0])]] : [], ef: [...m.d || [], ...(m.a || []).map(([n, t, e]) => [n + (e ? ` (${e})` : '') + ':', t])], pied: { boss: 'BOSS', miniboss: 'MINIBOSS', mer: 'SEA CREATURE', evenement: 'EVENT MOB' }[m.g] || 'MOB' },
        h: (r?.wiki ? (m.d || m.a ? BULLE : '') : (m.d ? `<p lang="en">${m.d.map(esc).join('<br>')}</p>` : '') + (m.t ? `<p>${L('Type', 'Type')}${P} <b lang="en">${esc(m.t)}</b></p>` : '')
        + (m.a ? titre(L('Ses attaques', 'Its attacks')) + `<div lang="en">${liste(m.a.map(([n, t, e]) => `<b>${esc(n)}</b>${e ? ` (${esc(e)})` : ''}: ${esc(t)}`))}</div>` : '')) + x.ou
        + (col.length && !(r?.wiki && v.length === 1) ? titre(L('En chiffres', 'Numbers')) + `<div class="q-duel"><table><thead><tr>${noms ? `<th scope="col">${L('Version', 'Version')}</th>` : ''}${col.map(([n]) => `<th scope="col">${n}</th>`).join('')}</tr></thead><tbody>${v.map(y => `<tr>${noms ? `<th scope="row">${esc(y[4] || s.n)}</th>` : ''}${col.map(([, k]) => `<td>${y[k] ? nf.format(y[k]) : non}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '')
        + (l.length ? titre(L('Butins', 'Drops')) + butinsEnTableau(l) + `<p class="releve">${L('Chances de base, sans Magic Find, d’après NotEnoughUpdates. Valeur d’un exemplaire, au prix du moment.', 'Base chances, without Magic Find, from NotEnoughUpdates. Value of one item, at current prices.')}</p>` : x.butins) };
    },
    // Où trouver une créature. ou : la section, butins : ceux des objets suivis, si data/monstres.js n'en donne pas.
    lieuDe(s) {
      const x = s.ou?.[0], p = x?.z[0], quand = Moyens.condition(window.PROVENANCES.m[s.n] ?? window.PROVENANCES.m[x?.n]);
      const butins = s.b.length ? titre(L('Butins connus', 'Known drops')) + objets(s.b.slice(0, 40).map(([i, c]) => [i, c ? chance(c) : ''])) + `<p class="releve">${L("Butins des objets suivis par le site seulement : la liste peut être incomplète.", 'Only drops of items this site follows: the list may be incomplete.')}</p>` : '';
      const rendre = (dit, h, plus) => { const t = (quand ? `<p><b>${L('Condition :', 'Condition:')}</b> ${esc(quand)}.</p>` : '') + h, ou = t && titre(L('Où la trouver', 'Where to find it')) + t; return { nom: s.n, dit, ou, butins, h: ou + butins, ...plus }; };
      if (!x) {
        // Boss de slayer, sinon l'île d'après data/provenances.js.
        const boss = window.SLAYERS.l.find(y => s.n.startsWith(y.nom)), ile = Moyens.ILES[Object.values(window.PROVENANCES.b).flat().find(y => y[0] === s.n && y[2])?.[2]];
        if (boss) return rendre(boss.motes ? L(`Boss de slayer (${boss.type}). Il se lance dans le Rift.`, `Slayer boss (${boss.type}). It starts in the Rift.`) : L(`Boss de slayer (${boss.type}) : il se fait apparaître par une quête de Maddox.`, `Slayer boss (${boss.type}): a quest from Maddox makes it spawn.`), actions([bouton('quetes.html#slayers/' + boss.id, L('Coût et conseils', 'Cost and tips'))]));
        if (ile) return rendre(`${ile}. ${L("Nos sources ne donnent pas l'endroit précis.", 'Our sources do not give the exact spot.')}`, '', { situe: true });
        return rendre(L('Nos sources ne disent pas où la trouver.', 'Our sources do not say where to find it.'), '');
      }
      const inconnu = !x.z.length && !x.note, sansCarte = !x.ile, plusieurs = x.z.length > 1;
      return rendre(`${x.nomIle}${x.z.length ? P + ' ' + x.z.map(z => z.n).join(', ') : ''}.${x.note ? ' ' + x.note : ''}`,
        (!p ? '' : plusieurs ? liste(x.z.map(z => `<b>${esc(z.n)}</b>${P} ${pos(z.p)} <a href="${esc(Lieux.adresse(z.ile, z.p, z.n))}">${L('Voir sur la carte', 'See on the map')}</a>`)) : `<p><b>${esc(p.n)}</b>${P} ${pos(p.p)}.${p.note ? ` ${esc(p.note)}.` : ''}</p>` + precision(p))
        + (inconnu ? `<p>${L("Nous connaissons son île, pas l'endroit précis.", 'We know its island, not the exact spot.')}</p>` : '') + (sansCarte ? `<p class="releve">${L('Le site n’a pas de carte de cet endroit.', 'This site has no map of this place.')}</p>` : '')
        + actions([p && !plusieurs && carte(p.ile, p.p, p.n), !p && !sansCarte && bouton('fairy-souls.html#' + x.ile, L("Voir l'île sur la carte", 'See the island on the map')), bouton('bestiaire.html#' + encodeURIComponent(x.n), L('Voir dans le Bestiary', 'See in the Bestiary'))].filter(Boolean)) + (p ? warps(p.ile, p.p) : ''));
    },
    terme(s, but, n, r) { return but === 'maxer' ? maxer(window.LEXIQUE[s.id], r.texte || '') : R.definir(s, r); },
    definir(s, r) { const x = window.LEXIQUE[s.id]; return { nom: x.n, dit: x.t, h: ((x.b || x.m) && !r?.wiki ? liste([x.b && `${L('Au départ', 'Starting value')}${P} <b>${esc(x.b)}</b>`, x.m && `Maximum${P} <b>${esc(x.m)}</b>`].filter(Boolean)) : '') + actions([bouton('#' + encodeURIComponent(L(`Comment maxer ${x.n} ?`, `How to max ${x.n}?`)), L('Comment la maxer', 'How to max it')), x.l && bouton(...x.l)].filter(Boolean)) }; },
    evenement(s) {
      const e = window.EVENEMENTS.find(x => x.id === s.id), av = window.MAIRE && [...MAIRE.perks, MAIRE.ministre?.[1]], t = Date.now(), p = Evenements.prochaines(e, t, 3, av), h = x => new Date(x).toLocaleString(LOCALE, { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
      const dit = !p.length ? L('Pas de date connue : cet évènement dépend du maire élu.', 'No known date: this event depends on the elected mayor.') : p[0][0] <= t ? L(`En ce moment, jusqu’au ${h(p[0][1])}.`, `Happening now, until ${h(p[0][1])}.`) : L(`Dans ${Evenements.duree(p[0][0] - t)}, le ${h(p[0][0])}.`, `In ${Evenements.duree(p[0][0] - t)}, on ${h(p[0][0])}.`);
      return { icone: Icones.image(e.ic), nom: e.n, dit, h: `<p>${esc(e.f)}</p>${e.r ? `<p>${esc(e.r)}</p>` : ''}${p.length > 1 ? titre(L('Ensuite', 'After that')) + liste(p.slice(1).map(x => h(x[0]))) : ''}` + actions([bouton('evenements.html' + (p.length ? '#' + e.id : ''), p.length ? L('Voir le compte à rebours', 'See the countdown') : L('Voir le calendrier', 'See the calendar')), ...(e.lien ? [bouton(...e.lien)] : e.ou ? [bouton(Lieux.adresse(Lieux.CARTES[e.ou[0]], e.ou[1], e.ou[2]), L('Voir sur la carte', 'See on the map'))] : [])]) };
    },
    // Deux objets côte à côte : prix, stats du texte du jeu, conditions. Le site ne désigne pas de gagnant.
    duel(s, but, n, r) {
      const l = [s, r.avec], st = l.map(x => new Map((D.d[x.id]?.[0] || []).map(t => STAT.exec(t)).filter(Boolean).map(m => [m[1], m[2]]))), num = v => +v.replace(/[,%+]/g, ''), cles = [...new Set(st.flatMap(m => [...m.keys()]))];
      const lignes = [[L('Prix', 'Price'), ...l.map(x => { const p = Prix.p[x.id]?.[0] || window.HDV.p[x.id]?.[0]; return p ? coins(p) : L('Inconnu', 'Unknown'); })], ...cles.map(k => { const v = st.map(m => m.get(k)), a = v.map(x => x ? num(x) : 0), f = i => a[i] > a[1 - i] ? `<b>${esc(v[i])}</b>` : esc(v[i] || '0'); return [esc(k), f(0), f(1)]; })];
      return { nom: `${s.n} ${L('ou', 'or')} ${r.avec.n}`, dit: L('Voici leurs stats de base et leur prix. Le meilleur choix dépend de ta classe et de ton activité : le site ne désigne pas de gagnant ici.', 'Here are their base stats and price. The better pick depends on your class and activity: the site does not name a winner here.'),
        h: `<div class="q-duel"><table><thead><tr><th></th>${l.map(x => `<th scope="col"><a href="${lieu(x.id)}">${esc(x.n)}</a></th>`).join('')}</tr></thead><tbody>${lignes.map(([a, b, c]) => `<tr><th scope="row">${a}</th><td>${b}</td><td>${c}</td></tr>`).join('')}</tbody></table></div>` + l.map(x => { const t = (D.d[x.id]?.[0] || []).filter(y => !STAT.test(y) && !SECONDAIRE.test(y)); return t.length ? titre(esc(x.n)) + `<p lang="en">${t.map(esc).join(' ')}</p>` : ''; }).join('') + actions([bouton('donjons.html#stuff', L('Comparer dans une tenue complète', 'Compare in a full set'))]) };
    },
    // Reforges possibles sur un objet, avec leurs stats en Legendary. Pas de classement général : cela dépend de ce qu'on cherche.
    reforge(s) {
      const i = s.g === 'ensemble' ? C.sets[s.id]?.find(x => /CHESTPLATE|TUNIC/.test(x)) || C.sets[s.id]?.[0] : s.id, T = StatCalc.reforgesDe(S, i, Object.keys(F.cats).find(k => `,${F.cats[k]},`.includes(`,${i},`)));
      if (!T) return { nom: s.n, dit: L('Le site ne sait pas quelles reforges vont sur cet objet.', 'The site does not know which reforges fit this item.'), h: actions([bouton('index.html#' + encodeURIComponent(s.n), L("Voir l'objet", 'See the item'))]) };
      const outil = !/^(SWORD|BOW|ARMOR|EQUIPMENT)/.test(T[0][1]), POINTS = [[L('Dégâts', 'Damage'), ['Strength', 'Crit Damage']], [L('Crit Chance', 'Crit Chance'), ['Crit Chance']], ['Intelligence', ['Intelligence']], [L('Survie', 'Survival'), ['Health', 'Defense']], ['Attack Speed', ['Attack Speed']], ['Speed', ['Speed']], ...['Mining Speed', 'Mining Fortune', 'Farming Fortune', 'Foraging Fortune', 'Sweep', 'Fishing Speed', 'Sea Creature Chance', 'Magic Find'].map(x => [x, [x]])].sort((a, b) => outil ? /Fortune|Mining|Sweep|Fishing|Sea/.test(b[0]) - /Fortune|Mining|Sweep|Fishing|Sea/.test(a[0]) : 0), som = (x, k) => k.reduce((a, y) => a + (x[2][y] || 0), 0);
      const h = POINTS.map(([nom, k]) => [nom, k, T.filter(x => som(x, k) > 0).sort((a, b) => som(b, k) - som(a, k)).slice(0, 3)]).filter(x => x[2].length).map(([nom, k, l]) => titre(esc(nom)) + liste(l.map(x => { const p = x[3] && (Prix.p[x[3]]?.[0] || window.HDV.p[x[3]]?.[0]); return `<b>${esc(x[0])}</b>${P} ${Object.entries(x[2]).map(([a, v]) => `${v > 0 ? '+' : ''}${nf1.format(v)} ${esc(a)}`).join(', ')}. ${x[3] ? `<a href="${lieu(x[3])}">${esc(joli(x[3]))}</a>${p ? `, ${coins(p)}` : ''}` : L('Au forgeron, sans pierre', 'At the Blacksmith, no stone needed')}`; }))).join('');
      return { nom: `${L('Reforges pour', 'Reforges for')} ${s.n}`, dit: L(`${T.length} reforges vont sur cet objet. Les plus fortes sont rangées par stat, car la meilleure dépend de ce que tu cherches.`, `${T.length} reforges fit this item. The strongest are sorted by stat, because the best one depends on what you need.`), h: h + actions([bouton('reforges.html#' + encodeURIComponent(i), L('Classer selon mes stats et mon but', 'Rank them for my stats and goal'))]) + `<p class="releve">${L('Stats sur un objet Legendary. Les effets spéciaux des reforges ne sont pas comptés.', 'Stats on a Legendary item. Special reforge effects are not counted.')}</p>` };
    },
    // Règles du jeu (data/regles.js) : textes écrits à la main, rendus tels quels (gras et liens déjà en HTML).
    regle(s) { const x = window.REGLES.find(y => y.id === s.id), voir = (x.voir || []).map(i => window.REGLES.find(y => y.id === i));
      return { nom: x.n, dit: x.d, h: (x.f ? `<p class="note">${x.f}</p>` : '') + x.s.map(([t, l, plie]) => (h => plie ? `<details><summary>${esc(t)}</summary>${h}</details>` : titre(esc(t)) + h)(l[0] === 1 ? `<ol class="q-liste">${l.slice(1).map(y => `<li>${y}</li>`).join('')}</ol>` : Array.isArray(l[0]) ? tableau(l) : liste(l))).join('')
        + actions((x.l || []).map(([u, t]) => bouton(u, t))) + (voir.length ? titre(L('À lire aussi', 'Read next')) + `<p>${voir.map(y => `<a href="${adresse('regle', y.id)}">${esc(y.n)}</a>`).join(', ')}</p>` : '')
        + `<p class="source"><small>${L('Faits repris avec nos mots du wiki SkyBlock, lu le ', 'Facts from the SkyBlock wiki, in our own words, read on ')}${luLe(x)}${P} ${x.p.map(p => `<a href="https://hypixelskyblock.minecraft.wiki/w/${p}">${p.replace(/_/g, ' ')}</a>`).join(', ')}.</small></p>` }; },
    sujet(s, but, n, r) { const x = window.SUJETS[s.id], M = x.vif === 'maire' && window.MAIRE?.n ? window.MAIRE : null; return { nom: x.n, dit: M ? L(`${M.n} est maire jusqu’au `, `${M.n} is mayor until `) + new Date(Evenements.mandat(Date.now())[1]).toLocaleString(LOCALE, { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) + L(`. Avantages : ${M.perks.join(', ')}.`, `. Perks: ${M.perks.join(', ')}.`) + (M.ministre?.[1] ? L(` Ministre : ${M.ministre[0]}, avec ${M.ministre[1]}.`, ` Minister: ${M.ministre[0]}, with ${M.ministre[1]}.`) : '') : x.t, h: actions(x.l.map(([u, t]) => bouton(r.etage ? u.replace('#', `?etage=${r.etage}#`) : u, t))) }; },
    patch(s, but, n, r) {
      const p = window.PATCHS.find(x => x.v === r.version), lire = actions([bouton(p ? `patchs.html#${p.v}` : 'patchs.html', p ? L('Tout le détail', 'All the details') : L('Lire les résumés', 'Read the summaries'))]);
      if (!p) return { nom: L(`Mise à jour ${r.version}`, `Update ${r.version}`), dit: L('Nous n’avons pas de résumé de cette version.', 'We have no summary of this version.'), h: lire };
      return { nom: Patchs.nomme(p), dit: p.b[0], h: (p.b.length > 1 ? liste(p.b.slice(1).map(esc)) : '') + (p.f.length ? titre(L('Ce que tu peux faire', 'What you can do')) + liste(p.f.map(esc)) : '') + lire };
    },
    fairy(s, but, n, r) {
      const i = window.FAIRY.iles.find(x => x.id === r.ile), k = n[0];
      if (!i) return { nom: 'Fairy souls', dit: L('Dis-moi aussi sur quelle île, par exemple « fairy soul 3 The Park ».', 'Tell me the island too, for example “fairy soul 3 The Park”.'), h: actions([bouton('fairy-souls.html', L('Ouvrir la carte', 'Open the map'))]) };
      const t = Calc.tourneeAPied(window.MARCHES[i.id], i.souls.map((_, j) => j)).l.map(x => i.souls[x.j]), p = t[k - 1], c = p && `${i.id}:${p.map(Math.round).join(',')}`, note = c && window.FAIRY_NOTES[c]?.[0];
      if (!p) return { nom: `Fairy souls, ${i.nom}`, dit: k ? L(`Il n'y a que ${t.length} fairy souls sur ${i.nom}.`, `There are only ${t.length} fairy souls on ${i.nom}.`) : L(`Il y en a ${t.length} sur ${i.nom}.`, `There are ${t.length} on ${i.nom}.`), h: `<ol class="q-liste">${t.map(x => `<li><b>${co(x)}</b>${window.FAIRY_NOTES[`${i.id}:${x.map(Math.round).join(',')}`]?.[0] ? `${P} ${esc(window.FAIRY_NOTES[`${i.id}:${x.map(Math.round).join(',')}`][0])}` : ''}</li>`).join('')}</ol>` + actions([bouton('fairy-souls.html#' + i.id, L('Ouvrir la carte', 'Open the map'))]) };
      return { nom: `Fairy soul ${k}, ${i.nom}`, dit: `${co(p)}.`, h: (note ? `<p>${esc(note)}</p>` : '') + (window.ZONES[c] ? `<p>${L('Zone', 'Area')}${P} ${esc(window.ZONES[c])}</p>` : '') + `<p class="releve">${L('Les numéros suivent la tournée de notre carte.', 'Numbers follow the route on our map.')}</p>` + actions([bouton(`fairy-souls.html#${i.id}/${k}`, L('Voir le chemin sur la carte', 'See the path on the map'))]) };
    },
  };

  // « Comment maxer <stat> » : tout ce qui la donne, d'après le texte du jeu, avec prix et conditions.
  const TOUTES = [...new Set([...window.LEXIQUE.map(x => x.n), ...Object.values(D.d).flatMap(d => d[0].map(x => STAT.exec(x)?.[1]).filter(Boolean))])];
  const PLACES = L({ casque: 'Casque', plastron: 'Plastron', jambieres: 'Jambières', bottes: 'Bottes', collier: 'Collier', cape: 'Cape', ceinture: 'Ceinture', gants: 'Gants ou bracelet' }, { casque: 'Helmet', plastron: 'Chestplate', jambieres: 'Leggings', bottes: 'Boots', collier: 'Necklace', cape: 'Cloak', ceinture: 'Belt', gants: 'Gloves or bracelet' });
  const TYPES_REFORGE = L({ ARMOR: 'armure', HELMET: 'casque', CHESTPLATE: 'plastron', EQUIPMENT: 'équipement', CLOAK: 'cape', BELT: 'ceinture', SWORD: 'arme de mêlée', 'SWORD/ROD': 'arme de mêlée ou canne à pêche', BOW: 'arc', ROD: 'canne à pêche', AXE: 'hache', PICKAXE: 'pioche ou foreuse', FARMING_TOOL: 'outil de ferme', VACUUM: 'aspirateur', FISHING_NET: 'filet' }, { ARMOR: 'armor', HELMET: 'helmet', CHESTPLATE: 'chestplate', EQUIPMENT: 'equipment', CLOAK: 'cloak', BELT: 'belt', SWORD: 'melee weapon', 'SWORD/ROD': 'melee weapon or fishing rod', BOW: 'bow', ROD: 'fishing rod', AXE: 'axe', PICKAXE: 'pickaxe or drill', FARMING_TOOL: 'farming tool', VACUUM: 'vacuum', FISHING_NET: 'fishing net' });
  function maxer(x, texte) {
    const seule = /\b(combat|mining|farming|fishing|foraging|enchanting|alchemy|hunting|taming|carpentry|global) wisdom\b/.exec(texte)?.[1], capitale = seule && seule[0].toUpperCase() + seule.slice(1) + ' Wisdom';
    const noms = x.n === 'Wisdom' ? (seule ? [capitale] : TOUTES.filter(t => / Wisdom$/.test(t))) : [x.n === 'Mana' ? 'Intelligence' : x.n], nom = capitale || x.n, max = L(`Maxer ${nom}`, `How to max ${nom}`);
    const boutons = actions([x.l && bouton(...x.l)].filter(Boolean)), s = !x.z && StatCalc.sources(noms, TOUTES, { D, S, familles: window.ACCESSOIRES.familles });
    if (!s || StatCalc.vide(s)) return { nom: max, dit: x.l ? L('Cette stat se travaille sur une page du site, ouverte par le bouton ci-dessous.', 'This stat has its own page on the site. Use the button below.') : L('Le site n’a pas la liste de ce qui augmente cette stat.', 'The site has no list of what raises this stat.'), h: `<p>${esc(x.t)}</p>` + boutons };
    const t = StatCalc.total(s, parseFloat(x.b) || 0), plus = v => `+${nf2.format(v)}${s.u && L(' %', '%')}`, limite = /^[\d\s,.]+$/.test(x.m || '') ? +x.m.replace(/\D/g, '') : null, cout = i => Moyens.meilleur(i)?.c;
    const fiche = (l, k) => objets(l.slice(0, k).map(y => [y.i, [plus(y.v), ...conditions(y.i), fini(cout(y.i)) ? plein(cout(y.i)) : ''].filter(Boolean).join(', ')])), pli = (n, h) => `<details><summary>${n}</summary>${h}</details>`;
    const jeu = l => `<ul class="q-liste">${l.map(([n, t, p]) => `<li><b>${n}</b>${P} <span lang="en">${esc(t)}</span>${p ? ` <small>${p}</small>` : ''}</li>`).join('')}</ul>`, objet = i => `<a href="#${encodeURIComponent(joli(i))}">${esc(joli(i))}</a>`, bazar = i => Prix.p[i]?.[0] > 0 ? plein(Prix.p[i][0]) : '';
    const nomSet = l => { const m = l.map(i => joli(i).split(' ')); let k = 0; while (m.every(y => y[k] && y[k] === m[0][k])) k++; return m[0].slice(0, k).join(' ').replace(/'s$/, '') || joli(l[0]); };
    const pieces = p => s.places[p] ? `<h4>${PLACES[p]}</h4>` + fiche(s.places[p], 3) : '', bloc = (l, n, f) => l?.length ? titre(n) + f(l) : '';
    const dit = (x.b ? `${L('Au départ', 'You start at')}${EN ? '' : P} ${x.b}. ` : '') + (x.m ? `Maximum${P} ${x.m}. ` : '') + L(`Le meilleur objet nu à chaque emplacement, tous les accessoires et le meilleur familier donnent ${plus(t.v - t.depart)}.`, `The best plain item in every slot, every accessory and the best pet give ${plus(t.v - t.depart)}.`) + (limite && t.v >= limite ? L(' La limite est donc atteignable sans reforge.', ' So you can reach the cap without reforges.') : '');
    return { nom: max, dit, h: (x.n === 'Mana' ? `<p>${L("Le mana maximum monte avec l'Intelligence : voici ce qui donne de l'Intelligence.", 'Maximum mana grows with Intelligence, so here is what gives Intelligence.')}</p>` : '')
      + `<p><b>${L('Pourquoi ces objets ?', 'Why these items?')}</b> ${L('Dans chaque liste, ceux qui donnent le plus de cette stat viennent en premier, sans regarder le prix.', 'In each list, the items that give the most of this stat come first, whatever the price.')}</p>` + (x.c ? titre(L('En pratique', 'In practice')) + liste(x.c.map(esc)) : '') + (/\/maxer$/.test(x.l?.[0] || '') ? `<p>${L('Pour cocher ce que tu as déjà et voir ton prochain achat, ouvre « Tout maxer ».', 'To tick what you already own and see your next purchase, open the full list.')}</p>` + actions([bouton(...x.l)]) : '')
      + bloc(s.plafond, L('Ce qui relève la limite', 'What raises the cap'), l => jeu(l.map(y => y.set?.length === 4 ? [esc(nomSet(y.set)), y.t, y.set.map(cout).every(fini) ? plein(y.set.map(cout).reduce((a, b) => a + b, 0)) : ''] : [y.eclat ? esc(y.n) : objet(y.i), y.t, y.eclat ? L('Valeur au niveau 1 sur 10.', 'Value at level 1 of 10.') : fini(cout(y.i)) ? plein(cout(y.i)) : ''])))
      + bloc(s.ensembles, L('Armures complètes', 'Full armor sets'), l => `<ul class="q-liste">${l.slice(0, 5).map(y => { const c = y.l.map(cout), k = conditions(y.l[0]); return `<li><b>${esc(nomSet(y.l))}</b>${P} ${plus(y.v)}${y.b ? L(`, dont ${plus(y.b)} de bonus de set`, `, including ${plus(y.b)} from the set bonus`) : ''}. ${c.every(fini) ? plein(c.reduce((a, b) => a + b, 0)) : L('Prix inconnu', 'Unknown price')}${k.length ? `, ${esc(k.join(', '))}` : ''}.${y.t ? `<br><small lang="en">${esc(y.t)}</small>` : ''}</li>`; }).join('')}</ul>`)
      + (StatCalc.TENUE.some(p => s.places[p]) ? pli(L('Pièce par pièce', 'Piece by piece'), StatCalc.TENUE.map(pieces).join('')) : '')
      + (StatCalc.EQUIPEMENT.some(p => s.places[p]) ? pli(L('Équipement', 'Equipment'), StatCalc.EQUIPEMENT.map(pieces).join('')) : '')
      + bloc(s.places.familier, L('Familiers, au niveau 100', 'Pets, at level 100'), l => fiche(l, 6)) + bloc(s.places['objet-familier'], L('Objets de familier', 'Pet items'), l => fiche(l, 6))
      + bloc(s.places.accessoire, L(`Accessoires : ${plus(t.accessoires)} en tout`, `Accessories: ${plus(t.accessoires)} in total`), l => fiche(l, 12)) + bloc(s.places.main, L('En main', 'Held item'), l => fiche(l, 6))
      + bloc(s.reforges, L('Reforges, sur un objet légendaire', 'Reforges, on a legendary item'), l => { const v = {}; for (const y of l) (v[y.type] ||= []).push(y); return liste(Object.entries(v).map(([k, m]) => `<b>${TYPES_REFORGE[k] || k}</b>${P} ${m.slice(0, 3).map(y => `${esc(y.n)} ${plus(y.v)}`).join(', ')}`)); })
      + bloc(s.enchants, L('Enchantements', 'Enchantments'), l => jeu(l.map(y => [`${esc(y.n)} ${y.max}`, y.t, [y.sur.join(', '), bazar(`ENCHANTMENT_${y.i}_${y.max}`)].filter(Boolean).join(', ')])))
      + bloc(s.gemmes, L('Gemme, sur un objet légendaire', 'Gemstone, on a legendary item'), l => liste(l.map(y => `${objet(y.i)}${P} ${plus(y.v)}${bazar(y.i) ? `, ${bazar(y.i)}` : ''}`)))
      + bloc(s.pouvoirs, L('Pouvoirs de Maxwell, à 250 Accessory Power', "Maxwell's powers, at 250 Accessory Power"), l => liste(l.slice(0, 6).map(y => `<b>${esc(y.n)}</b>${P} ${plus(y.v)}, ${objet(y.i)}`)))
      + bloc(s.eclats, L('Éclats d’attribut, niveau 1 sur 10', 'Attribute shards, level 1 of 10'), l => jeu(l.map(y => [esc(EN ? y.n : joli(y.i)), y.t, bazar(y.i)])))
      + bloc([...s.conso.map(y => [objet(y.i), y.t, fini(cout(y.i)) ? plein(cout(y.i)) : '']), ...s.potions.map(y => [esc(y.n), y.t])], L('À manger ou à boire', 'Food and potions'), jeu)
      + bloc(s.effets, L('Effets selon la situation', 'Situational effects'), l => pli(L(`${l.length} ${l.length > 1 ? 'objets' : 'objet'}, texte du jeu`, `${l.length} ${l.length > 1 ? 'items' : 'item'}, in-game text`), jeu(l.map(y => [objet(y.i), y.t]))))
      + `<p class="releve">${L("Valeurs lues dans le texte du jeu, objets sans amélioration. Non comptés : étoiles, niveaux de Skills, arbres de compétences, boutiques d'essence, maires. Un prix est celui du moment, un objet sans prix ne se vend pas ou n'est pas en vente en ce moment.", 'Values come from the in-game text, for items with no upgrades. Not included: stars, Skill levels, skill trees, essence shops and mayors. Prices are current; an item with no price is not tradable or not for sale right now.')}</p>` + boutons };
  }

  window.Fiches = { I, R, TYPES, adresse, objets, titre, liste, FAMILIERS, STAT, SECONDAIRE, conditions, LX, monstre, situer: co, maj, statsSet, luLe };
  if (!$('s-reponse')) return; // wiki.html : seulement les fiches
  const puces = (l, t) => l.length ? `${titre(t)}<p class="q-autres">${l.map((s, k) => `<button type="button" class="mini" data-autre="${k}">${esc(s.n)} <small>${TYPES[s.g]}</small></button>`).join('')}</p>` : '';
  let courant = null, autres = [];
  function rendu() {
    $('s-reponse').hidden = !courant; document.body.classList.toggle('repondu', !!courant);
    if (!courant) { $('reponse').innerHTML = ''; autres = []; return; }
    const { q, r } = courant, cles = new Set();
    // Une même réponse n'est proposée qu'une fois.
    autres = r.autres.filter(s => s !== r.s && s.cle !== r.s?.cle && !cles.has(s.n + s.g) && cles.add(s.n + s.g));
    if (!r.g) { $('reponse').innerHTML = `<h2>${r.flou ? L('De quoi parles-tu ?', 'Which one do you mean?') : L('Je ne sais pas répondre à cette question', "I can't answer this question")}</h2><p>${r.flou ? L('Plusieurs réponses sont possibles.', 'There are several possible answers.') : L("Le site n'a rien trouvé d'assez proche dans ses données. Essaie avec le nom exact d'un objet, d'un personnage ou d'une quête.", 'The site found nothing close enough in its data. Try the exact name of an item, an NPC or a quest.')}</p>${puces(autres, r.flou ? L('Choisis', 'Choose one') : L('Peut-être', 'Maybe'))}${actions([bouton('wiki.html', L('Parcourir le wiki', 'Browse the wiki')), bouton('avis.html#' + encodeURIComponent('index.html#' + q), L('Nous signaler cette question', 'Tell us about this question'))])}`; return; }
    const x = R[r.g](r.s, r.but, r.n, r);
    $('reponse').innerHTML = `<h2>${x.icone || ''}<span${x.rang ? ` class="r-${x.rang}"` : ''}>${esc(x.nom)}</span></h2><p class="q-dit"${x.jeu ? ' lang="en"' : ''}>${esc(x.dit)}</p>${x.h}${r.s && !/^(ressource|sujet|quete|tache)$/.test(r.g) ? actions([bouton(adresse(r.g, r.s.id, r.s.n), L('Sa fiche dans le wiki', 'Its wiki page'))]) : ''}${puces(autres, L('Tu parlais d’autre chose ?', 'Did you mean something else?'))}`;
  }
  function repondre(q) {
    q = q.trim().slice(0, 200); $('cherche').value = q;
    courant = q && Questions.simple(q) ? { q, r: Questions.comprendre(q, I) } : null; rendu();
  }
  const lire = () => { try { return decodeURIComponent(location.hash.slice(1)); } catch { return ''; } };
  $('q-fermer').onclick = () => { history.pushState(null, '', location.pathname + location.search); repondre(''); $('cherche').focus(); };
  $('reponse').addEventListener('click', e => { const b = e.target.closest('[data-autre]'); if (!b) return; const s = autres[b.dataset.autre], r = courant.r; courant = { q: courant.q, r: { ...r, g: s.g, s, autres: [...(r.s ? [r.s] : []), ...r.autres] } }; rendu(); $('reponse').focus({ preventScroll: true }); $('reponse').scrollIntoView({ block: 'nearest' }); });
  const venir = () => { repondre(lire()); if (courant) { $('reponse').focus({ preventScroll: true }); scrollTo(0, 0); } };
  addEventListener('maire', () => { if (/^(evenement|sujet)$/.test(courant?.r.g)) rendu(); });
  addEventListener('hashchange', venir); addEventListener('popstate', () => { if (!location.hash) repondre(''); }); venir();
  Prix.suivre(() => { Moyens.vider(); rendu(); });
})();
