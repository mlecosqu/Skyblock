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
  const vider = () => { prix = new Map(); };
  function moyens(id, vus = []) {
    if (prix.has(id)) return prix.get(id);
    const v = idx().voyages.get(id)?.[0];
    if (v?.seul) return v.s.map(ecrit);
    const l = Calc.comparer(Prix.p, recettes, id, 1, options()).map(([n, c]) => ({ t: TYPES[n], n, c })).filter(x => x.t !== 'ordre');
    if ((F.recettes[id] || []).some(r => r.f)) { const f = Calc.comparer(Prix.p, recettes, id, 1, { ...options(), forge: true }).find(x => x[0] === 'Fabrication'); if (f) l.push({ t: 'craft', n: 'Forge', c: f[1], forge: true }); }
    if ((F.recettes[id] || []).length && !l.some(x => x.t === 'craft')) l.push({ t: 'craft', n: F.recettes[id].every(r => r.f) ? 'Forge' : 'Fabrication', c: null, d: L("Un ingrédient n'a pas de prix connu.", 'One ingredient has no known price.'), forge: F.recettes[id].every(r => r.f) });
    const payer = c => { let s = 0; for (const [i, q] of Object.entries(c)) { const u = i === 'SKYBLOCK_COIN' ? 1 : i.startsWith('SKYBLOCK_') || vus.includes(i) || vus.length > 4 ? null : meilleur(i, [...vus, id])?.c; if (!fini(u)) return null; s += u * q; } return s; };
    const contre = c => Object.entries(c).map(([i, q]) => `${nf.format(q)} ${monnaie(i)}`).join(', ');
    for (const [, q, c, qui] of idx().boutiques.get(id) || []) { const s = payer(c); l.push({ t: 'pnj', n: `${L('Chez', 'From')} ${qui}`, c: s === null ? null : s / q, d: `${L('Contre', 'For')} ${contre(c)}${q > 1 ? L(` les ${q}`, ` for ${q}`) : ''}${ou(qui)}` }); }
    if (l.some(x => x.t === 'pnj' && x.n !== 'Vendeur PNJ')) for (let k = l.length; k--;) if (l[k].n === 'Vendeur PNJ') l.splice(k, 1);
    // Conditions d'accès inconnues : montré, jamais compté comme prix.
    if (C.echanges[id]) l.push({ t: 'pnj', n: L('Menu Trades du jeu', 'In-game Trades menu'), c: null, d: L(`Contre ${contre(C.echanges[id])}. Il peut falloir débloquer l'échange avant.`, `For ${contre(C.echanges[id])}. You may need to unlock the trade first.`) });
    for (const x of v?.s || []) if (x[0] !== 'butin' || !C.butins[id]) l.push(ecrit(x));
    const o = main(id);
    if (o?.[3]) { const [lot, q] = o[3], u = vus.includes(lot) ? null : meilleur(lot, [...vus, id])?.c; if (fini(u)) l.push({ t: 'hdv', n: L(`Ouvrir un ${joli(lot)}`, `Open an ${joli(lot)}`), c: u / q, d: L(`${plein(u)} le lot de ${q}.`, `${plein(u)} for ${q} of them.`) }); }
    if (C.butins[id] || o?.[1]) l.push({ t: 'butin', n: L('Butin', 'Drop'), c: null, b: C.butins[id], o });
    else if (o) for (const [n, d] of o[2]) l.push({ t: 'pnj', n, d, c: null });
    const nomme = joli(id), q = nomme.length > 5 ? idx().quetes.filter(x => x.gain.includes(nomme)) : [];
    for (const x of q) l.push({ t: 'quete', n: `${L('Quête :', 'Quest:')} ${x.nom}`, c: null, q: x.id });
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
  // Se farme-t-il ? 'oui', 'non' (le wiki ne donne qu'un achat), 'craft', 'boutique' ou null si nos sources n'en disent rien.
  function farme(id) { const l = moyens(id), o = main(id); return l.some(x => x.t === 'butin') ? 'oui' : o ? 'non' : l.some(x => x.t === 'craft') ? 'craft' : l.some(x => x.t === 'pnj') ? 'boutique' : l.some(x => x.t === 'quete') ? 'quete' : null; }
  // Partie « En le farmant » d'une fiche.
  function farm(id) {
    const f = farme(id), b = C.butins[id] || [], o = main(id), t = `<h3>${L('En le farmant', 'By farming it')}</h3>`;
    if (f !== 'oui') return t + `<p>${{ non: L('Il ne se farme pas : nos sources ne donnent que les moyens ci-dessous.', 'It cannot be farmed: our sources only list the ways below.'), craft: L('Aucune créature connue ne le donne : il se fabrique. Farme ses ingrédients, dans la recette ci-dessous.', 'No known mob drops it: you craft it. Farm its ingredients, in the recipe below.'), boutique: L('Aucune créature connue ne le donne : il s’obtient par échange ou en boutique.', 'No known mob drops it: you get it from a trade or a shop.'), quete: L('Aucune créature connue ne le donne : il vient d’une quête.', 'No known mob drops it: it comes from a quest.') }[f] || L('Nos sources ne disent pas s’il se farme.', 'Our sources do not say if it can be farmed.')}</p>`;
    const une = ([n, c, ile, coffre]) => { const s = n.replace(/ \(.*$/, ''); return `<li><div><b><a href="index.html#${encodeURIComponent(s)}">${esc(n)}</a></b><small>${[coffre && L(`coffre ${coffre}, à ouvrir en fin de run`, `${coffre} chest, opened at the end of a run`), ILES[ile]].filter(Boolean).join(', ')}</small></div><b class="chance">${esc(chance(c))}</b></li>`; };
    return t + (o ? `<ul class="moyens">${o[2].map(([n, d]) => `<li><div><b>${esc(n)}</b><small>${esc(d)}</small></div></li>`).join('')}</ul>` : '')
      + (b.length ? `<ul class="moyens">${b.slice(0, 6).map(une).join('')}</ul>${b.length > 6 ? `<details><summary>${b.length === 7 ? L('Voir la dernière', 'See the last one') : L(`Voir les ${b.length - 6} autres`, `See the ${b.length - 6} others`)}</summary><ul class="moyens">${b.slice(6).map(une).join('')}</ul></details>` : ''}<p class="releve">${L('Chances de base, de la meilleure à la plus faible.', 'Base chances, from best to worst.')}</p>` : '');
  }
  const meilleur = (id, vus) => moyens(id, vus).find(x => fini(x.c)) || null;
  // Façons de l'obtenir, recette et liste d'achats, en HTML : Collections et Questions.
  function bloc(id) {
    const tous = moyens(id), l = tous.filter(x => x.t !== 'butin'), m = meilleur(id);
    let h = farm(id) + (l.length ? `<h3>${l.some(x => fini(x.c)) ? L('En l’achetant ou en le fabriquant', 'By buying or crafting it') : L('Autres moyens', 'Other ways')}</h3>` : '') + (l.length ? `<ul class="moyens">${l.map(x => `<li${x === m ? ' class="top"' : ''}><div><b>${x.q || x.u ? `<a href="${x.u || 'quetes.html#' + x.q}">${esc(x.n)}</a>` : esc(x.n)}</b>${x.d ? `<small>${typeof Lieux !== 'undefined' ? Lieux.lier(esc(x.d), x.n.replace(/^(Chez|From) /, '')) : esc(x.d)}</small>` : ''}</div>${fini(x.c) ? `<b>${plein(x.c)}</b>` : ''}</li>`).join('')}</ul>` : tous.length ? '' : `<p>${L("Nos sources ne disent pas comment l'obtenir", 'Our sources do not say how to get it')}${C.wiki[id] ? L(' : regarde sa page sur le wiki', ': see its wiki page') : ''}.</p>`);
    const craft = l.find(x => x.t === 'craft');
    if (craft) {
      const r = Calc.arbre(Prix.p, recettes, id, 1, { ...options(), forge: !!craft.forge, choix: {} }), base = r?.d.r || F.recettes[id][0], req = F.req[id];
      h += `<h3>${L('Recette', 'Recipe')}</h3>${grilleRecette(base, id, r ? plein(r.cout) : L('Coût inconnu', 'Unknown cost'))}${req && !window.VOYAGES?.some(v => v.id === id && v.cond) ? `<p>${L('Demande :', 'Requires:')} <b>${esc(req)}</b></p>` : ''}${base.f ? `<p>${L('Durée de forge :', 'Forge time:')} <b>${duree(base.f)}</b></p>` : ''}
        ${r ? `<h3>${L("Liste d'achats", 'Shopping list')}</h3><p class="releve">${L("Chaque ingrédient est fabriqué si cela revient moins cher que de l'acheter.", 'Each ingredient is crafted if that is cheaper than buying it.')}</p><ul class="articles">${[...r.liste].sort((a, b) => b.c - a.c).map(x => `<li><div class="article">${x.via === 'coins' ? `<b>${plein(x.n)}</b> ${L('à payer', 'to pay')}` : `${dessin(x.id)}<a href="${lieu(x.id)}">${esc(joli(x.id))}</a> <span>(${nf.format(x.n)}x)</span><b>${plein(x.c)}</b>`}</div></li>`).join('')}</ul><p class="actions"><a class="bouton" href="flips.html#${craft.forge ? 'forge' : 'craft'}/${encodeURIComponent(id)}">${L('Voir toutes les étapes', 'See every step')}</a></p>` : ''}`;
    }
    return h + `<p class="actions">${Prix.p[id] || window.HDV.p[id] ? `<a class="bouton" href="${lieu(id)}">${L('Évolution du prix', 'Price history')}</a>` : ''}${C.wiki[id] ? `<a class="bouton" href="https://hypixelskyblock.minecraft.wiki/w/${esc(C.wiki[id])}">${L('Page du wiki', 'Wiki page')}</a>` : ''}</p>`;
  }
  return { moyens, meilleur, bloc, farme, chance, ILES, vider, options, recettes, capital, NOM_MOYEN };
})();
