// Façons d'obtenir un objet et leur prix, communes à Collections et à la carte.
const Moyens = (() => {
  const C = window.COLLECTIONS, F = window.FLIPS, recettes = { ...window.JEU, recettes: F.recettes }, fini = Number.isFinite;
  let prix = new Map();
  const capital = s => s.toLowerCase().split('_').map(m => /^(of|the|and)$/.test(m) ? m : m[0]?.toUpperCase() + m.slice(1)).join(' ').replace(/^./, c => c.toUpperCase());
  const NOM_MOYEN = { bazar: L('Bazar', 'Bazaar'), hdv: L('Hôtel des ventes', 'Auction House'), craft: 'Craft', pnj: L('Boutique', 'Shop'), butin: L('Butin', 'Drop'), quete: L('Quête', 'Quest') };
  // Toutes les façons connues d'obtenir un objet : { t: type, n: nom, c: coût ou null, d: précision }.
  const options = () => ({ H: window.HDV.p, achat: 'direct' });
  const monnaie = i => i === 'SKYBLOCK_COIN' ? 'coins' : i.startsWith('SKYBLOCK_') ? capital(i.slice(9)) : joli(i);
  const ou = qui => { const p = window.PNJ?.[qui] || window.PNJ?.[`${qui} (Rift)`]; return p ? `. ${p[3]}, X ${p[0]}, Y ${p[1]}, Z ${p[2]}` : ''; };
  const ecrit = ([t, n, d, u]) => ({ t, n, d: d + (/^(Chez|From) /.test(n) ? ou(n.slice(5)) : ''), u, c: null });
  const TYPES = { 'Achat immédiat au bazar': 'bazar', "Ordre d'achat au bazar": 'ordre', 'Vendeur PNJ': 'pnj', 'Hôtel des ventes': 'hdv', Fabrication: 'craft' };
  // Index faits une fois : sans eux, chaque objet relisait toutes les boutiques, les quêtes et les fiches.
  const indexer = (l, cles) => { const m = new Map(); for (const x of l || []) for (const k of cles(x)) if (m.has(k)) m.get(k).push(x); else m.set(k, [x]); return m; };
  let index = null; const idx = () => index ||= { boutiques: indexer(F.boutiques, x => [x[0]]), voyages: indexer(window.VOYAGES, x => [x.id]), quetes: (window.QUETES?.journal || []).filter(x => x.gain) };
  let fiches = null;
  const vider = () => { prix = new Map(); verrou.clear(); };
  // Quêtes qui donnent un objet : la liste vérifiée des accessoires (data/obtentions.js), sinon le nom de l'objet dans les récompenses du journal. Une quête disparue ou retirée du jeu est laissée de côté.
  let donnees = null;
  function quetes(id) {
    const ligne = x => ({ t: 'quete', n: `${L('Quête :', 'Quest:')} ${x.nom}`, c: null, q: x.id }), journal = window.QUETES?.journal || [];
    donnees ||= indexer(window.QUETES_ACCESSOIRES, x => x[2]);
    if (donnees.has(id)) return donnees.get(id).flatMap(([q, n, , d, pnj]) => { if (!q) return [{ t: 'quete', n, c: null, d: d + (pnj && ou(pnj) ? ` ${pnj}${L(' :', ':')} ${ou(pnj).slice(2)}` : '') }]; const x = journal.find(y => y.id === q && !y.retiree); return x ? [ligne(x)] : []; });
    const nomme = joli(id); return nomme.length > 5 ? idx().quetes.filter(x => x.gain.includes(nomme)).map(ligne) : [];
  }
  function moyens(id, vus = []) {
    if (prix.has(id)) return prix.get(id);
    const v = idx().voyages.get(id)?.[0];
    if (v?.seul) return v.s.map(ecrit);
    const l = Calc.comparer(Prix.p, recettes, id, 1, options()).map(([n, c]) => ({ t: TYPES[n], n, c })).filter(x => x.t !== 'ordre');
    if ((F.recettes[id] || []).some(r => r.f)) { const f = Calc.comparer(Prix.p, recettes, id, 1, { ...options(), forge: true }).find(x => x[0] === 'Fabrication'); if (f) l.push({ t: 'craft', n: 'Forge', c: f[1], forge: true }); }
    if ((F.recettes[id] || []).length && !l.some(x => x.t === 'craft')) l.push({ t: 'craft', n: F.recettes[id].every(r => r.f) ? 'Forge' : 'Fabrication', c: null, d: L("Un ingrédient n'a pas de prix connu.", 'One ingredient has no known price.'), forge: F.recettes[id].every(r => r.f) });
    const payer = c => { let s = 0; for (const [i, q] of Object.entries(c)) { const u = i === 'SKYBLOCK_COIN' ? 1 : i.startsWith('SKYBLOCK_') || vus.includes(i) || vus.length > 4 ? null : meilleur(i, [...vus, id])?.c; if (!fini(u)) return null; s += u * q; } return s; };
    const contre = c => Object.entries(c).map(([i, q]) => `${nf.format(q)} ${monnaie(i)}`).join(', ');
    for (const [, q, c, qui] of idx().boutiques.get(id) || []) { const s = payer(c), y = presence(qui), z = exigence(qui, id); l.push({ t: 'pnj', n: `${L('Chez', 'From')} ${qui}${y ? ` (${y.bref})` : ''}`, c: s === null ? null : s / q, d: `${L('Contre', 'For')} ${contre(c)}${q > 1 ? L(` les ${q}`, ` for ${q}`) : ''}${ou(qui)}${z ? `. ${L('Demande :', 'Requires:')} ${z}` : ''}${y ? `. ${y.dit}` : ''}` }); }
    if (l.some(x => x.t === 'pnj' && x.n !== 'Vendeur PNJ')) for (let k = l.length; k--;) if (l[k].n === 'Vendeur PNJ') l.splice(k, 1);
    // Conditions d'accès inconnues : montré, jamais compté comme prix.
    if (C.echanges[id]) l.push({ t: 'pnj', n: L('Menu Trades du jeu', 'In-game Trades menu'), c: null, d: L(`Contre ${contre(C.echanges[id])}. Il peut falloir débloquer l'échange avant.`, `For ${contre(C.echanges[id])}. You may need to unlock the trade first.`) });
    for (const x of v?.s || []) if (x[0] !== 'butin' || !C.butins[id]) l.push(ecrit(x));
    const o = main(id);
    if (o?.[3]) { const [lot, q] = o[3], u = vus.includes(lot) ? null : meilleur(lot, [...vus, id])?.c; if (fini(u)) l.push({ t: 'hdv', n: L(`Ouvrir un ${joli(lot)}`, `Open an ${joli(lot)}`), c: u / q, d: L(`${plein(u)} le lot de ${q}.`, `${plein(u)} for ${q} of them.`) }); }
    if (C.butins[id] || o?.[1]) l.push({ t: 'butin', n: L('Butin', 'Drop'), c: null, b: C.butins[id], o });
    else if (o) for (const [n, d] of o[2]) l.push({ t: 'pnj', n, d, c: null });
    l.push(...quetes(id));
    // Une fabrication verrouillée n'est pas « le moins cher » pour tout le monde : sa condition est rappelée.
    if (F.req[id] || VERROUS[id]) for (const x of l) if (x.t === 'craft') x.d = [F.req[id] ? `${L('Demande :', 'Requires:')} ${F.req[id].split(' & ').map(y => y + Acces.dire(y)).join(' & ')}` : L('Recette à débloquer.', 'Recipe to unlock.'), x.d].filter(Boolean).join('. ');
    if (EN) for (const x of l) x.n = nomFacon(x.n);
    l.sort((a, b) => (a.c ?? Infinity) - (b.c ?? Infinity));
    if (!vus.length) prix.set(id, l);
    return l;
  }
  // Fiche rédigée à la main (data/obtentions.js), s'il y en a une.
  const main = id => (fiches ||= window.OBTENTIONS && indexer(window.OBTENTIONS, x => x[0]))?.get(id)?.[0];
  const ILES = { dungeon: 'The Catacombs', crimson_isle: 'Crimson Isle', combat_1: "Spider's Den", combat_3: 'The End', garden: 'The Garden', foraging_1: 'The Park', foraging_2: 'Galatea', foraging_3: 'Torrhus', winter: "Jerry's Workshop", crystal_hollows: 'Crystal Hollows', rift: 'The Rift', mineshaft: 'Glacite Mineshafts', lotus_atoll: 'Lotus Atoll', mining_3: 'Dwarven Mines', mining_2: 'Deep Caverns', fishing_1: 'Backwater Bayou', farming_1: 'The Farming Islands' };
  // « 0.075% » : « 0,075 %, soit 1 sur 1 333 ».
  function chance(c) {
    const p = /^[\d.]+%$/.test(c || '') ? parseFloat(c) : null; if (!c) return L('chance inconnue', 'unknown chance');
    return (EN ? c : c.replace(/%/g, ' %').replace(/ per hit/i, ' par coup').replace(' per ', ' par ').replace(' on kill', ' à la mort').replace(/(\d)\.(\d)/g, '$1,$2')) + (p > 0 && p < 50 ? L(`, soit 1 sur ${nf.format(Math.round(100 / p))}`, `, or 1 in ${nf.format(Math.round(100 / p))}`) : '');
  }
  // Conditions d'apparition d'une créature ou d'un butin : codes de data/provenances.js, écrits par scripts/obtenir.py.
  const EVENEMENTS = { 'Spooky Festival': 'le Spooky Festival', 'Fishing Festival': 'un Fishing Festival', 'Year of the Pig': 'le Year of the Pig' };
  const CODES = {
    F: n => `Fishing ${n}`, E: n => L(`pendant ${EVENEMENTS[n]}`, `during ${n === 'Year of the Pig' ? 'the' : 'a'} ${n}`), N: () => L('la nuit', 'at night'), D: () => L('le jour', 'by day'), O: () => L('pendant un orage', 'during a thunderstorm'),
    S: s => s === 'pe' ? L('au printemps ou en été', 'in spring or summer') : L('en automne ou en hiver', 'in autumn or winter'), J: () => L('quand Jerry est maire', 'when Jerry is mayor'), B: n => L(`avec du ${n}`, `with ${n}`), C: n => L(`près d’un ${n}`, `near a ${n}`),
    V: () => L('dans la lave', 'in lava'), L: n => L(`lieu : ${n}`, `place: ${n}`), H: n => L(`en frottant du Honeycomb sur un arbre ${n}`, `by lathering Honeycomb on ${n} Trees`), G: n => L(`dans les Tree Gifts des arbres ${n}`, `in ${n} Tree Gifts`),
    R: n => L(`en récoltant des ${n} au Greenhouse`, `by harvesting ${n} in the Greenhouse`), A: n => L(`attiré par : ${n}`, `attracted to ${n}`), Q: (n, t) => L(`pendant une quête ${n}, tier ${t.replace('+', ' ou plus')}`, `during a ${n} quest, tier ${t.replace('+', ' or higher')}`),
    P: n => L(`avec des Hunting Traps : ${n}`, `with Hunting Traps: ${n}`), T: n => L(`à attraper avec : ${n}`, `catch it with: ${n}`), H2: n => L(`en charmant : ${n}`, `by charming: ${n}`), U: () => L('par fusion', 'by fusion'), K: () => L('dans Kuudra', 'in Kuudra'),
    Z: n => L(`en tuant ${n} avec des Salts`, `by killing ${n} while using Salts`), Y: n => L(`il faut l’attribut ${n}`, `needs the ${n} attribute`),
    X: n => ({
      chickzilla: L('7 000 de réputation Mage et la quête d’Igrupan finie ; une seule fois par profil', '7,000 Mage Reputation and Igrupan’s quest done; only once per profile'), cavalier: L('à invoquer la nuit avec une Horseman’s Candle, au Graveyard ou dans la Wilderness', 'summoned at night with a Horseman’s Candle, in the Graveyard or the Wilderness'),
      zealot: L('apparaît parfois quand tu tues un Zealot', 'sometimes appears when you kill a Zealot'), ghast: L('0,02 % de chance quand un joueur casse du Mithril aux Dwarven Mines', '0.02% chance when any player breaks Mithril in the Dwarven Mines'), thyst: L('en minant de l’Amethyst dans les Crystal Hollows', 'by mining Amethyst in the Crystal Hollows'),
      gobelin: L('3,33 % de chance de remplacer un Golden Goblin', '3.33% chance to replace a Golden Goblin'), pinata: L('pendant le Spooky Festival, ou avec un Bat Firework', 'during the Spooky Festival, or with a Bat Firework'), miel: L('en fouillant un Honeyhive', 'by reaching into Honeyhives'),
    })[n],
  };
  // k : place dans PROVENANCES.k. Les codes répétés sont réunis : « lieu : Jungle, Mithril Deposits ».
  function condition(k) {
    const l = window.PROVENANCES?.k?.[k]; if (!l) return '';
    const par = new Map(); for (const [c, ...a] of l) if (['L', 'P', 'T', 'H2', 'H', 'A'].includes(c) && par.has(c)) par.get(c)[0] += ', ' + a[0]; else par.set(par.has(c) ? c + par.size : c, a);
    return [...par].map(([c, a]) => CODES[c.replace(/^(.[2]?)\d*$/, '$1')]?.(...a)).filter(Boolean).join(' ; ').replace(/ ; /g, L(' ; ', '; '));
  }
  // Se farme-t-il ? 'oui', 'non' (le wiki ne donne qu'un achat), 'craft', 'boutique' ou null si nos sources n'en disent rien.
  function farme(id) { const l = moyens(id), o = main(id); return l.some(x => x.t === 'butin') ? 'oui' : o ? 'non' : l.some(x => x.t === 'craft') ? 'craft' : l.some(x => x.t === 'pnj') ? 'boutique' : l.some(x => x.t === 'quete') ? 'quete' : null; }
  // Partie « En le farmant » d'une fiche.
  function farm(id, dessus) {
    const f = farme(id), b = C.butins[id] || [], o = main(id), t = `<h3>${L('En le farmant', 'By farming it')}</h3>`;
    if (f !== 'oui') return t + `<p>${{ non: L('Il ne se farme pas : nos sources ne donnent que les moyens ci-dessous.', 'It cannot be farmed: our sources only list the ways below.'), craft: L('Aucune créature connue ne le donne : il se fabrique. Farme ses ingrédients, dans la recette ', 'No known mob drops it: you craft it. Farm its ingredients, in the recipe ') + (dessus ? L('ci-dessus.', 'above.') : L('ci-dessous.', 'below.')), boutique: L('Aucune créature connue ne le donne : il s’obtient par échange ou en boutique.', 'No known mob drops it: you get it from a trade or a shop.'), quete: L('Aucune créature connue ne le donne : il vient d’une quête.', 'No known mob drops it: it comes from a quest.') }[f] || L('Nos sources ne disent pas s’il se farme.', 'Our sources do not say if it can be farmed.')}</p>`;
    const une = ([n, c, ile, coffre, k]) => { return `<li><div><b><a href="wiki.html#creature/${encodeURIComponent(n)}">${esc(n)}</a></b><small>${[coffre && L(`coffre ${coffre}, à ouvrir en fin de run`, `${coffre} chest, opened at the end of a run`), ILES[ile]].filter(Boolean).join(', ')}</small>${condition(k) ? `<small class="condition">${L('Condition :', 'Condition:')} ${esc(condition(k))}</small>` : ''}</div><b class="chance">${esc(chance(c))}</b></li>`; };
    return t + (o ? `<ul class="moyens">${o[2].map(([n, d]) => `<li><div><b>${esc(n)}</b><small>${esc(d)}</small></div></li>`).join('')}</ul>` : '')
      + (b.length ? `<ul class="moyens">${b.slice(0, 6).map(une).join('')}</ul>${b.length > 6 ? `<details><summary>${b.length === 7 ? L('Voir la dernière', 'See the last one') : L(`Voir les ${b.length - 6} autres`, `See the ${b.length - 6} others`)}</summary><ul class="moyens">${b.slice(6).map(une).join('')}</ul></details>` : ''}<p class="releve">${L('Chances de base, de la meilleure à la plus faible.', 'Base chances, from best to worst.')}</p>` : '');
  }
  // Le moins cher que le joueur peut vraiment faire : une recette que son profil dit verrouillée est laissée de côté.
  const verrou = new Map(), ferme = id => { if (!verrou.has(id)) verrou.set(id, Acces.recette(id).length > 0); return verrou.get(id); };
  const meilleur = (id, vus) => moyens(id, vus).find(x => fini(x.c) && !(x.t === 'craft' && ferme(id))) || null;
  // Façons de l'obtenir, recette et liste d'achats, en HTML : Collections et Questions, et page d'un objet (qui montre déjà la recette).
  function bloc(id, sansRecette) {
    const tous = moyens(id), l = tous.filter(x => x.t !== 'butin'), m = meilleur(id);
    let h = farm(id, sansRecette) + (l.length ? `<h3>${l.some(x => fini(x.c)) ? L('En l’achetant ou en le fabriquant', 'By buying or crafting it') : L('Autres moyens', 'Other ways')}</h3>` : '') + (l.length ? `<ul class="moyens">${l.map(x => `<li${x === m ? ' class="top"' : ''}><div><b>${x.q || x.u ? `<a href="${x.u || 'quetes.html#' + x.q}">${esc(x.n)}</a>` : esc(x.n)}</b>${x.d ? `<small>${typeof Lieux !== 'undefined' ? Lieux.lier(esc(x.d), x.n.replace(/^(Chez|From) /, '')) : esc(x.d)}</small>` : ''}</div>${fini(x.c) ? `<b>${plein(x.c)}</b>` : ''}</li>`).join('')}</ul>` : tous.length ? '' : `<p>${L("Nos sources ne disent pas comment l'obtenir", 'Our sources do not say how to get it')}.</p>`);
    if (!sansRecette) h += ficheRecette(id, l.find(x => x.t === 'craft')?.forge ?? null);
    return h + `<p class="actions">${!sansRecette && (Prix.p[id] || window.HDV.p[id]) ? `<a class="bouton" href="${lieu(id)}">${L('Évolution du prix', 'Price history')}</a>` : ''}${!sansRecette && !/^(wiki|index)\.html$/.test(document.body.dataset.page) ? `<a class="bouton" href="wiki.html#objet/${encodeURIComponent(id)}">${L('Sa fiche complète', 'Full item page')}</a>` : ''}</p>`;
  }
  // Accessoires : prix pour passer d'une version à une autre de la même famille. fam : [[{ id }]]. Gardé en mémoire : en refaire un quand les prix changent.
  function passeur(fam) {
    const caisse = new Map();
    // Prix d'un ingrédient pour n exemplaires, au moins cher.
    const prixDe = (id, n) => { const l = id === 'SKYBLOCK_COIN' ? n : Calc.comparer(Prix.p, recettes, id, n, options()).filter(x => x[0] !== "Ordre d'achat au bazar")[0]?.[1]; return fini(l) ? l : null; };
    // Passer de la version « de » (déjà possédée) à la version « vers » : l'acheter, ou la fabriquer en utilisant celle qu'on a.
    function passer(i, de, vers) {
      const cle = `${i}/${de}/${vers}`; if (caisse.has(cle)) return caisse.get(cle);
      const id = fam[i][vers].id, m = meilleur(id);
      let r = m ? { c: m.c, n: m.n } : null;
      if (de >= 0 && !ferme(id)) for (const x of F.recettes[id] || []) {
        let c = 0;
        for (const [j, q] of Object.entries(x.i)) {
          const k = fam[i].findIndex(y => y.id === j);
          const un = k === de ? 0 : k > de && k < vers ? passer(i, de, k)?.c : undefined, reste = un === undefined ? prixDe(j, q) : q > 1 ? prixDe(j, q - 1) : 0;
          if (!fini(reste) || un === null) { c = null; break; }
          c += reste + (un || 0);
        }
        if (c !== null && x.q === 1 && (!r || c < r.c)) r = { c, n: x.f ? L('Amélioration à la forge', 'Upgrade at the Forge') : L('Amélioration du tien', 'Upgrade of yours') };
      }
      caisse.set(cle, r); return r;
    }
    return passer;
  }
  // Ce que donne un palier de collection, texte du jeu traduit.
  const milliers = s => s.replace(/(\d),(?=\d{3})/g, '$1\u00a0');
  const francais = u => EN ? u.replace(/[\ue000-\uf8ff]/g, '') : u.replace(/^(.+) Recipes?$/, 'Recette : $1').replace(/^(.+) Trade$/, 'Échange : $1').replace(/^(.+) Exp Discount \(-25%\)$/, 'Enchantement $1 : 25 % d\'XP en moins à payer')
    .replace(/^\+([\d,]+) (\w+) Experience$/, (_, n, m) => `+${milliers(n)} XP de ${m}`).replace(/^\+(\d+) (.+) Slots$/, '+$1 emplacements : $2').replace(/^\+(\d+) (\w+) Level Cap$/, 'Niveau maximum de $2 +$1')
    .replace(/^Access to the Personal Bank \(and \/bank with Cookie Buff\)$/, 'Banque personnelle (et /bank avec un Booster Cookie)').replace(/[\ue000-\uf8ff]/g, '');
  return { condition, passeur, francais, moyens, quetes, meilleur, bloc, farme, chance, ILES, vider, options, recettes, capital, NOM_MOYEN };
})();
