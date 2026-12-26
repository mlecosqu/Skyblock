// Page « Questions » : affiche la réponse trouvée par assets/questions-calc.js. Tout vient des données du site ; rien n'est envoyé.
{
  const WIKI = 'https://hypixelskyblock.minecraft.wiki/w/', C = window.COLLECTIONS, D = window.DESCRIPTIONS, F = window.FLIPS, I = Questions.preparer(window), fini = Number.isFinite;
  const ROMAIN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'], P = L(' :', ':');
  const EXEMPLES = L(['À quoi sert le Soulflow Pile ?', 'Comment avoir une Hyperion ?', 'Où est Maddox ?', "C'est quoi le Magic Find ?", 'Prix AOTV', "Combien d'XP pour Combat 24 ?", 'Fairy soul 10 Moonglade', 'Comment battre Sadan ?'], ['What does the Soulflow Pile do?', 'How do I get a Hyperion?', 'Where is Maddox?', 'What is Magic Find?', 'AOTV price', 'How much XP for Combat 24?', 'Fairy soul 10 Moonglade', 'How do I beat Sadan?']);
  const TYPES = L({ objet: 'Objet', enchantement: 'Enchantement', ensemble: 'Armure', voyage: 'Voyage rapide', minion: 'Minion', pnj: 'Personnage', quete: 'Quête', tache: 'Quête', slayer: 'Slayer', etage: 'Donjon', metier: 'Skill', collection: 'Collection', lieu: 'Lieu', creature: 'Créature', terme: 'Stat', sujet: 'Page du site' }, { objet: 'Item', enchantement: 'Enchantment', ensemble: 'Armor', voyage: 'Fast travel', minion: 'Minion', pnj: 'NPC', quete: 'Quest', tache: 'Quest', slayer: 'Slayer', etage: 'Dungeon', metier: 'Skill', collection: 'Collection', lieu: 'Place', creature: 'Mob', terme: 'Stat', sujet: 'Site page' });
  const co = p => `X ${Math.round(p[0])}, Y ${Math.round(p[1])}, Z ${Math.round(p[2])}`, bouton = (u, n) => `<a class="bouton" href="${esc(u)}">${esc(n)}</a>`, page = p => bouton(WIKI + p, L('Page du wiki', 'Wiki page')), actions = l => l.length ? `<p class="actions">${l.join('')}</p>` : '';
  const chercher = q => bouton('https://hypixelskyblock.minecraft.wiki/index.php?search=' + encodeURIComponent(q), L('Chercher sur le wiki', 'Search the wiki')), titre = t => `<h3>${t}</h3>`, liste = (l, c = 'q-liste') => `<ul class="${c}">${l.map(x => `<li>${x}</li>`).join('')}</ul>`;
  const pnj = n => window.PNJ[n] || window.PNJ[n + ' (Rift)'];
  const situe = n => { const p = pnj(n); return p ? `${esc(n)}${P} ${esc(p[3])}, <b>${co(p)}</b>` : esc(n); };
  const objets = l => `<ul class="q-objets">${l.map(([i, x]) => `<li><a href="#${encodeURIComponent(joli(i))}">${dessin(i)}<span class="r-${rang(i)}">${esc(joli(i))}</span></a>${x ? `<small>${esc(x)}</small>` : ''}</li>`).join('')}</ul>`;
  const chance = c => EN ? c : c.replace(/%/, ' %').replace('.', ',');

  // Prix en une phrase. Bazar : [achat immédiat, vente immédiate, …] ; hôtel des ventes : annonce la moins chère.
  function prixDit(i) {
    const b = Prix.p[i], h = window.HDV.p[i];
    if (b && b[0] > 0) return L(`${plein(b[0])} en achat immédiat au bazar${b[1] > 0 ? `, ${plein(b[1])} en vente immédiate` : ''}.`, `${plein(b[0])} to buy instantly at the Bazaar${b[1] > 0 ? `, ${plein(b[1])} to sell instantly` : ''}.`);
    if (h) return L(`${plein(h[0])} à l'hôtel des ventes. C'est l'annonce la moins chère, donc un prix demandé.`, `${plein(h[0])} at the Auction House. That is the cheapest listing, so an asking price.`);
    return null;
  }
  const FAMILIERS = i => /;\d$/.test(i) && !/_RUNE;/.test(i);
  const conditions = i => { const l = D.d[i]?.[1] || [], r = window.JEU.req[i] || F.req[i]; return r && !l.includes(r) ? [...l, L(`${r} pour la recette`, `${r} for the recipe`)] : l; };
  const STAT = /^([A-Z][\w' ]{2,28}): ([+-][\d.,]+%?)$/;
  const SECONDAIRE = /^(Works while|Soulflow costs|Right-click|Breaking Power)/; // lignes vraies mais qui ne disent pas à quoi sert l'objet

  const R = {
    objet(s, but) {
      const i = s.id, d = D.d[i] || [[], []], stats = d[0].filter(x => STAT.test(x)), effets = [...d[0].filter(x => !STAT.test(x) && !SECONDAIRE.test(x)), ...d[0].filter(x => SECONDAIRE.test(x))], cond = conditions(i), m = Moyens.meilleur(i), l = Moyens.moyens(i), prix = prixDit(i);
      const dit = {
        prix: prix || (m ? L(`Pas en vente en ce moment. Au moins cher${P} ${plein(m.c)}, ${m.n}.`, `Not for sale right now. Cheapest way: ${plein(m.c)}, ${m.n}.`) : L('Prix inconnu : ni le bazar ni l’hôtel des ventes ne le donnent en ce moment.', 'Unknown price: neither the Bazaar nor the Auction House gives one right now.')),
        condition: cond.length ? `${L('Il faut', 'You need')}${P} ${cond.join(', ')}.` : L('Nos données ne donnent aucune condition pour cet objet.', 'Our data lists no requirement for this item.'),
        effet: effets[0] || (stats.length ? stats.join(', ') + '.' : L('Le texte du jeu ne décrit aucun effet : c’est souvent un ingrédient ou une décoration.', 'The in-game text describes no effect: it is often an ingredient or a decoration.')),
        obtenir: m ? `${L('Le moins cher', 'Cheapest way')}${P} ${m.n}, ${plein(m.c)}.` : l.length ? `${[...new Set(l.map(x => x.n))].slice(0, 3).join(', ')}.` : L('Nos sources ne disent pas comment l’obtenir.', 'Our sources do not say how to get it.'),
      };
      dit.ou = dit.obtenir;
      const phrase = dit[but] || dit[effets.length ? 'effet' : 'obtenir'], enTexte = !dit[but] && effets.length || but === 'effet' && effets.length;
      return { icone: dessin(i), rang: rang(i), nom: FAMILIERS(i) ? s.n : joli(i), dit: phrase, jeu: enTexte, h:
        (effets.length > (enTexte ? 1 : 0) || stats.length && phrase !== stats.join(', ') + '.' ? titre(FAMILIERS(i) ? L(`Effets, au niveau 100 en ${NOMS_RANGS[rang(i)]}`, `Effects, at level 100 in ${NOMS_RANGS[rang(i)]}`) : L('Effets et stats, texte du jeu', 'Effects and stats, in-game text')) + (stats.length ? `<p class="q-stats" lang="en">${stats.map(x => `<span>${esc(x)}</span>`).join('')}</p>` : '') + (effets.length ? `<div lang="en">${liste(effets.slice(enTexte ? 1 : 0).map(esc))}</div>` : '') : '')
        + (cond.length && but !== 'condition' ? titre(L('Ce qu’il demande', 'What it requires')) + liste(cond.map(esc)) : '')
        + (prix && but !== 'prix' ? titre(L('Prix', 'Price')) + `<p>${esc(prix)}</p>` : '')
        + titre(L("Comment l'obtenir", 'How to get it')) + Moyens.bloc(i), wiki: C.wiki[i] ? null : joli(i) };
    },
    enchantement(s, but) {
      const [n, max, effets, cond, sources, sur] = D.e[s.id], ids = Array.from({ length: max }, (_, k) => [k + 1, `ENCHANTMENT_${s.id}_${k + 1}`]).filter(x => Prix.p[x[1]]?.[0] > 0), haut = ids.at(-1);
      const prix = haut ? L(`${n} ${haut[0]} coûte ${plein(Prix.p[haut[1]][0])} en achat immédiat au bazar.`, `${n} ${haut[0]} costs ${plein(Prix.p[haut[1]][0])} to buy instantly at the Bazaar.`) : L('Aucun prix au bazar en ce moment.', 'No Bazaar price right now.');
      const dit = { prix, condition: cond.length ? `${L('Il faut', 'You need')}${P} ${cond.join(', ')}.` : null, obtenir: sources.length ? `${sources.join(', ')}.` : null, ou: sources.length ? `${sources.join(', ')}.` : null };
      return { icone: dessin('ENCHANTED_BOOK'), nom: `${n} ${max}`, dit: dit[but] || effets[0], jeu: !dit[but], h: (dit[but] ? titre(L(`Effet au niveau ${max}, texte du jeu`, `Effect at level ${max}, in-game text`)) + `<div lang="en">${liste(effets.map(esc))}</div>` : effets.length > 1 ? `<div lang="en">${liste(effets.slice(1).map(esc))}</div>` : '')
        + (sur.length ? titre(L('Se met sur', 'Goes on')) + `<p lang="en">${esc(sur.join(', '))}</p>` : '') + (cond.length ? titre(L('Conditions', 'Requirements')) + `<div lang="en">${liste(cond.map(esc))}</div>` : '') + (sources.length ? titre(L("Comment l'obtenir", 'How to get it')) + `<div lang="en">${liste(sources.map(esc))}</div>` : '')
        + (ids.length ? titre(L('Prix au bazar, achat immédiat', 'Bazaar price, instant buy')) + liste(ids.map(([k, i]) => `${L('Niveau', 'Level')} ${k}${P} <b>${plein(Prix.p[i][0])}</b>`)) : ''), wiki: n };
    },
    ensemble(s) {
      const p = C.sets[s.id], k = p.map(i => Moyens.meilleur(i)?.c), som = k.filter(fini).reduce((a, b) => a + b, 0), bonus = p.map(i => D.d[i]?.[0].find(x => /^Full Set Bonus/.test(x))).find(Boolean), cond = [...new Set(p.flatMap(i => D.d[i]?.[1] || []))];
      return { icone: dessin(p.find(x => /CHESTPLATE|TUNIC/.test(x)) || p[0]), rang: rang(p[0]), nom: s.n, dit: k.every(fini) ? L(`L'ensemble de ${p.length} pièces coûte ${plein(som)} au moins cher.`, `The full set of ${p.length} pieces costs ${plein(som)} at its cheapest.`) : som ? L(`Au moins ${plein(som)} : une pièce ou plus n'a pas de prix connu.`, `At least ${plein(som)}: one or more pieces have no known price.`) : L('Prix inconnu en ce moment.', 'Unknown price right now.'),
        h: titre(L('Les pièces', 'The pieces')) + objets(p.map((i, j) => [i, fini(k[j]) ? plein(k[j]) : L('Prix inconnu', 'Unknown price')])) + (bonus ? titre(L('Bonus de set, texte du jeu', 'Set bonus, in-game text')) + `<p lang="en">${esc(bonus)}</p>` : '') + (cond.length ? titre(L('Ce qu’il demande', 'What it requires')) + liste(cond.map(esc)) : ''), wiki: s.n };
    },
    voyage(s) {
      const v = window.VOYAGES.find(x => x.id === s.id), m = Moyens.meilleur(v.id);
      return { icone: dessin(v.id), nom: s.n, dit: `${L('Il débloque', 'It unlocks')} /warp ${v.w}, ${v.ile}. ${m ? `${L('Le moins cher', 'Cheapest way')}${P} ${m.n}, ${plein(m.c)}.` : ''}`, h: (v.mvp || v.cond ? titre(L('Ce qu’il demande', 'What it requires')) + liste([v.mvp && L("Le rang MVP+ pour l'utiliser", 'MVP+ rank to use it'), v.cond].filter(Boolean).map(esc)) : '') + titre(L("Comment l'obtenir", 'How to get it')) + Moyens.bloc(v.id) };
    },
    minion(s) {
      const m = window.JEU.minions[s.id], t = Object.entries(m.t), [k, [a, b]] = t.at(-1), un = t[0], r = F.recettes[`${s.id}_GENERATOR_1`] || window.JEU.recettes[`${s.id}_GENERATOR_1`], req = window.JEU.req[`${s.id}_GENERATOR_1`];
      return { icone: dessin(`${s.id}_GENERATOR_1`), nom: m.nom, dit: L(`Une action toutes les ${nf1.format(un[1][0])} s au niveau ${un[0]}, toutes les ${nf1.format(a)} s au niveau ${k}.`, `One action every ${nf1.format(un[1][0])} s at tier ${un[0]}, every ${nf1.format(a)} s at tier ${k}.`), h: (req ? titre(L('Recette du niveau 1', 'Tier 1 recipe')) + `<p>${L('Demande', 'Requires')}${P} <b>${esc(req)}</b></p>` : '') + (r ? liste(Object.entries(r[0].i).map(([i, q]) => `${nf.format(q)} ${esc(joli(i))}`)) : `<p>${L("Le niveau 1 ne se fabrique pas, d'après nos données.", 'Tier 1 cannot be crafted, according to our data.')}</p>`) + actions([bouton('minions.html#cout', L('Son coût jusqu’au niveau 11', 'Its cost up to tier 11')), bouton('minions.html#gains', L('Ce qu’il rapporte', 'What it earns'))]) };
    },
    pnj(s) {
      const p = window.PNJ[s.id], n = s.id.replace(/ \(Rift\)$/, ''), vend = F.boutiques.filter(b => b[3] === n || b[3] === s.id), q = window.QUETES.journal.filter(x => !x.retiree && x.pnj?.includes(s.id)), c = window.ECHANGES.contacts.find(x => (x.pnj || x.nom) === s.id);
      return { nom: s.n, dit: `${p[3]}, ${co(p)}.`, h: (vend.length ? titre(L('Ce qu’il vend', 'What they sell')) + objets(vend.slice(0, 24).map(b => [b[0], Object.entries(b[2]).map(([i, n]) => `${nf.format(n)} ${i === 'SKYBLOCK_COIN' ? 'coins' : i.startsWith('SKYBLOCK_') ? Moyens.capital(i.slice(9)) : joli(i)}`).join(', ') + (b[1] > 1 ? L(` les ${b[1]}`, ` for ${b[1]}`) : '')])) + (vend.length > 24 ? `<p>${L(`Et ${vend.length - 24} autres.`, `And ${vend.length - 24} more.`)}</p>` : '') : '')
        + (q.length ? titre(L('Ses quêtes', 'Their quests')) + liste(q.map(x => `<a href="quetes.html#${x.id}">${esc(x.nom)}</a>`)) : '') + (c ? titre(L('Contact Abiphone', 'Abiphone contact')) + `<p>${c.t ? esc(c.t) + ' ' : ''}<a href="quetes.html#echanges/${c.id}">${L('Voir ce qu’il demande', 'See what they ask for')}</a></p>` : ''), wiki: n };
    },
    quete(s) {
      const q = window.QUETES.journal.find(x => x.id === s.id);
      return { nom: q.nom, dit: q.etapes[0], h: (q.etapes.length > 1 ? titre(L('La suite', 'Next steps')) + `<ol class="q-liste">${q.etapes.slice(1).map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : '') + titre(L('Où', 'Where')) + liste([esc(q.ou), ...(q.pnj || []).map(situe)]) + (q.gain ? titre(L('Récompense', 'Reward')) + `<p>${esc(q.gain)}</p>` : '') + actions([bouton('quetes.html#' + q.id, L('Voir la quête', 'See the quest'))]) };
    },
    tache(s) {
      const r = window.REPERES[s.n], noms = [...new Set([...(r?.l || []), s.pnj].filter(Boolean).map(n => n.replace(/ \(Rift\)$/, '')))];
      return { nom: s.n, dit: s.texte || L('Nos sources n’en disent pas plus.', 'Our sources say nothing more.'), h: (r?.n ? `<p>${esc(r.n)}</p>` : '') + (noms.length ? titre(L('Où aller', 'Where to go')) + liste(noms.map(situe)) : '') + (r?.i?.length ? titre(L('Objets utiles', 'Useful items')) + objets(r.i.map(i => [i])) : '') + `<p>${esc(s.ou)}</p>` + actions([bouton('quetes.html#' + s.id, L('Voir la quête', 'See the quest'))]) };
    },
    slayer(s, but, n) {
      const x = window.SLAYERS.l.find(y => y.id === s.id), k = n.find(v => v >= 1 && v <= x.n.length), vise = x.n[(k || 1) - 1], l = Calc.slayer(x.t, 0, vise[0]);
      const dit = k ? L(`${x.type} ${k} demande ${nf.format(vise[0])} XP en tout, par exemple ${l.map(y => `${nf.format(y.n)} boss ${ROMAIN[y.t]}`).join(' ou ')}.`, `${x.type} ${k} takes ${nf.format(vise[0])} XP in total, for example ${l.map(y => `${nf.format(y.n)} tier ${ROMAIN[y.t]} ${y.n > 1 ? 'bosses' : 'boss'}`).join(' or ')}.`) : x.motes ? L('Ce boss se lance dans le Rift.', 'This boss starts in the Rift.') : L('La quête se lance chez Maddox the Slayer, sous la taverne du Hub, en X -84, Y 68, Z -130.', 'The quest starts at Maddox the Slayer, under the Hub tavern, at X -84, Y 68, Z -130.');
      return { nom: `${x.nom} (${x.type})`, dit, h: `<p>${esc(x.acces)}</p>` + titre(L('Ce que débloque chaque niveau', 'What each level unlocks')) + liste(x.n.map((y, j) => `<b>${L('Niveau', 'Level')} ${j + 1}</b>, ${nf.format(y[0])} XP${P} ${esc([y[2], y[1]].filter(Boolean).join(', '))}`)) + titre(L('Ses attaques', 'Its attacks')) + liste(x.a.map(a => `<b>${esc(a[1])}</b> (${L('dès le niveau', 'from tier')} ${ROMAIN[a[0]]})${P} ${esc(a[2])}${a[3] ? ` <b>${esc(a[3])}</b>` : ''}`)) + actions([bouton('quetes.html#slayers/' + x.id, L('Coût et boss selon mon XP', 'Cost and bosses for my XP')), page(x.page)]) };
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
    collection(s, but, n) {
      const [i, nom, p] = Object.values(window.PALIERS.col).flat().find(x => x[0] === s.id), k = n.find(v => v >= 1 && v <= p.length), x = p[(k || p.length) - 1];
      return { nom: `${nom} Collection`, dit: L(`Le palier ${k || p.length} demande ${nf.format(x[0])} ${nom}.`, `Tier ${k || p.length} takes ${nf.format(x[0])} ${nom}.`), h: titre(L('Tous les paliers', 'Every tier')) + `<ol class="q-liste">${p.map(y => `<li><b>${nf.format(y[0])}</b>${P} <span lang="en">${esc(y[1].join(', '))}</span></li>`).join('')}</ol>` + actions([bouton('collections.html#objets/' + encodeURIComponent(i), L('Voir la collection', 'See the collection'))]) };
    },
    lieu(s) {
      const ile = window.FAIRY.iles.find(i => i.id === s.ile).nom, pts = window.POINTS[s.ile], libre = window.WARPS_LIBRES, v = w => { const c = w.replace('/warp ', ''); return Object.hasOwn(libre, c) || window.VOYAGES.some(y => y.w === c); };
      const w = (pts?.warps || []).filter(y => v(y[3])), pres = s.x === undefined ? w : [...w].sort((a, b) => Math.hypot(a[0] - s.x, a[2] - s.z) - Math.hypot(b[0] - s.x, b[2] - s.z)).slice(0, 2), mene = Object.entries(window.POINTS).flatMap(([id, o]) => (o.portails || []).filter(y => y[3].split(' et ').includes(ile)).map(y => [window.FAIRY.iles.find(i => i.id === id)?.nom, y]));
      return { nom: s.n, dit: s.x === undefined ? (mene.length ? L(`On y va par le portail de ${mene[0][0]}, en ${co(mene[0][1])}.`, `Go through the portal in ${mene[0][0]}, at ${co(mene[0][1])}.`) : L(`${ile} : c'est une île à part entière.`, `${ile} is an island of its own.`)) : L(`${ile}, vers X ${s.x}, Z ${s.z}.`, `${ile}, around X ${s.x}, Z ${s.z}.`), h: (pres.length ? titre(s.x === undefined ? L('Ses warps', 'Its warps') : L('Les warps les plus proches', 'Closest warps')) + liste(pres.map(y => { const c = y[3].replace('/warp ', ''), t = window.VOYAGES.find(z => z.w === c); return `<code>${esc(y[3])}</code>, ${co(y)}${t ? `. ${L('Demande', 'Requires')} <a href="collections.html#voyages/${t.id}">Travel Scroll to ${esc(t.n)}</a>` : ''}`; })) : '') + (s.x === undefined ? '' : `<p class="releve">${L('Position du nom sur notre carte, à quelques dizaines de blocs près.', 'Position of the name on our map, give or take a few dozen blocks.')}</p>`) + actions([bouton('fairy-souls.html#' + s.ile, L('Voir l’île sur la carte', 'See the island on the map'))]), wiki: s.n };
    },
    creature(s) { return { nom: s.n, dit: L(`Butins connus${P} ${s.b.length}.`, `Known drops: ${s.b.length}.`), h: objets(s.b.slice(0, 40).map(([i, c]) => [i, c ? chance(c) : ''])) + `<p class="releve">${L("Butins des objets suivis par le site seulement : la liste peut être incomplète.", 'Only drops of items this site follows: the list may be incomplete.')}</p>`, wiki: s.n.replace(/ [IVX]+$/, '') }; },
    terme(s) { const x = window.LEXIQUE[s.id]; return { nom: x.n, dit: x.t, h: (x.b || x.m ? liste([x.b && `${L('Au départ', 'Starting value')}${P} <b>${esc(x.b)}</b>`, x.m && `Maximum${P} <b>${esc(x.m)}</b>`].filter(Boolean)) : '') + actions([x.l && bouton(...x.l), page(x.p)].filter(Boolean)) }; },
    sujet(s, but, n, r) { const x = window.SUJETS[s.id]; return { nom: x.n, dit: x.t, h: actions(x.l.map(([u, t]) => bouton(r.etage ? u.replace('#', `?etage=${r.etage}#`) : u, t))) }; },
    fairy(s, but, n, r) {
      const i = window.FAIRY.iles.find(x => x.id === r.ile), k = n[0];
      if (!i) return { nom: 'Fairy souls', dit: L('Dis-moi aussi sur quelle île, par exemple « fairy soul 3 The Park ».', 'Tell me the island too, for example “fairy soul 3 The Park”.'), h: actions([bouton('fairy-souls.html', L('Ouvrir la carte', 'Open the map'))]) };
      const t = Calc.tourneeAPied(window.MARCHES[i.id], i.souls.map((_, j) => j)).l.map(x => i.souls[x.j]), p = t[k - 1], c = p && `${i.id}:${p.map(Math.round).join(',')}`, note = c && window.FAIRY_NOTES[c]?.[0];
      if (!p) return { nom: `Fairy souls, ${i.nom}`, dit: k ? L(`Il n'y a que ${t.length} fairy souls sur ${i.nom}.`, `There are only ${t.length} fairy souls on ${i.nom}.`) : L(`Il y en a ${t.length} sur ${i.nom}.`, `There are ${t.length} on ${i.nom}.`), h: `<ol class="q-liste">${t.map(x => `<li><b>${co(x)}</b>${window.FAIRY_NOTES[`${i.id}:${x.map(Math.round).join(',')}`]?.[0] ? `${P} ${esc(window.FAIRY_NOTES[`${i.id}:${x.map(Math.round).join(',')}`][0])}` : ''}</li>`).join('')}</ol>` + actions([bouton('fairy-souls.html#' + i.id, L('Ouvrir la carte', 'Open the map'))]) };
      return { nom: `Fairy soul ${k}, ${i.nom}`, dit: `${co(p)}.`, h: (note ? `<p>${esc(note)}</p>` : '') + (window.ZONES[c] ? `<p>${L('Zone', 'Area')}${P} ${esc(window.ZONES[c])}</p>` : '') + `<p class="releve">${L('Les numéros suivent la tournée de notre carte.', 'Numbers follow the route on our map.')}</p>` + actions([bouton(`fairy-souls.html#${i.id}/${k}`, L('Voir le chemin sur la carte', 'See the path on the map'))]) };
    },
  };

  const puces = (l, t) => l.length ? `${titre(t)}<p class="q-autres">${l.map((s, k) => `<button type="button" class="mini" data-autre="${k}">${esc(s.n)} <small>${TYPES[s.g]}</small></button>`).join('')}</p>` : '';
  let courant = null, autres = [];
  function rendu() {
    $('exemples').hidden = !!courant;
    if (!courant) { $('reponse').innerHTML = ''; autres = []; return; }
    const { q, r } = courant, cles = new Set();
    // Une même réponse n'est proposée qu'une fois.
    autres = r.autres.filter(s => s !== r.s && s.cle !== r.s?.cle && !cles.has(s.n + s.g) && cles.add(s.n + s.g));
    if (!r.g) { $('reponse').innerHTML = `<h2>${r.flou ? L('De quoi parles-tu ?', 'Which one do you mean?') : L('Je ne sais pas répondre à cette question', "I can't answer this question")}</h2><p>${r.flou ? L('Plusieurs réponses sont possibles.', 'There are several possible answers.') : L("Le site n'a rien trouvé d'assez proche dans ses données. Essaie avec le nom exact d'un objet, d'un personnage ou d'une quête.", 'The site found nothing close enough in its data. Try the exact name of an item, an NPC or a quest.')}</p>${puces(autres, r.flou ? L('Choisis', 'Choose one') : L('Peut-être', 'Maybe'))}${actions([chercher(q)])}`; return; }
    const x = R[r.g](r.s, r.but, r.n, r);
    $('reponse').innerHTML = `<h2>${x.icone || ''}<span${x.rang ? ` class="r-${x.rang}"` : ''}>${esc(x.nom)}</span></h2><p class="q-dit"${x.jeu ? ' lang="en"' : ''}>${esc(x.dit)}</p>${x.h}${x.wiki ? actions([chercher(x.wiki)]) : ''}${puces(autres, L('Tu parlais d’autre chose ?', 'Did you mean something else?'))}`;
  }
  function repondre(q) {
    q = q.trim().slice(0, 200); $('question').value = q;
    courant = q && Questions.simple(q) ? { q, r: Questions.comprendre(q, I) } : null; rendu();
  }
  const lire = () => { try { return decodeURIComponent(location.hash.slice(1)); } catch { return ''; } };
  const poser = q => { q = q.trim(); if (!q) { $('question').focus(); return; } const h = '#' + encodeURIComponent(q); if (location.hash === h) repondre(q); else location.hash = h; };
  $('demande').onsubmit = e => { e.preventDefault(); $('question').blur(); poser($('question').value); };
  $('exemples').innerHTML = EXEMPLES.map(q => `<button type="button">${esc(q)}</button>`).join('');
  $('exemples').onclick = e => { const b = e.target.closest('button'); if (b) poser(b.textContent); };
  $('reponse').addEventListener('click', e => { const b = e.target.closest('[data-autre]'); if (!b) return; const s = autres[b.dataset.autre], r = courant.r; courant = { q: courant.q, r: { ...r, g: s.g, s, autres: [...(r.s ? [r.s] : []), ...r.autres] } }; rendu(); $('reponse').focus({ preventScroll: true }); $('reponse').scrollIntoView({ block: 'nearest' }); });
  addEventListener('hashchange', () => { repondre(lire()); if (courant) $('reponse').focus({ preventScroll: true }); scrollTo(0, 0); });
  repondre(lire());
  Prix.suivre(() => { Moyens.vider(); rendu(); });
}
