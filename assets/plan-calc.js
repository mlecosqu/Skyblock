// « Tes prochaines actions » : trouve les candidats de chaque domaine d'après le profil et compose le plan. Pur, testé par tests/plan.test.js.
const Plan = (() => {
  const JOURS = 7, MAX = 5, PART = .25, CHER = 1e5;
  // Au-delà de ces écarts, un accès est trop loin pour être une prochaine action (notre choix : un niveau de Catacombs est très long).
  const PRES = k => k === 'sb' ? 5 : k === 'cata' ? 2 : 3;
  // Accès (wiki, 27 décembre 2026) : [identifiant, compteur, niveau demandé]. Une condition de plus (quête, étage d'avant) est dite dans la page.
  const ACCES = [['communaute', 'sb', 3], ['garden', 'sb', 5], ['bazar', 'sb', 7], ['rift', 'sb', 12], ['dwarven', 'MINING', 12], ['crimson', 'COMBAT', 22],
    ...[1, 3, 5, 9, 14, 19, 24].map((n, i) => ['F' + (i + 1), 'cata', n])];
  const compteur = (r, k) => k === 'sb' ? r.niveauSb : k === 'cata' ? r.cata : r.niveaux?.[k];
  // Accès pas encore ouverts, le plus proche d'abord. Un niveau absent du profil n'est jamais compté comme un manque.
  function acces(r) {
    const vus = new Set();
    return ACCES.map(([id, k, n]) => ({ id, k, n, a: compteur(r, k) })).filter(x => x.a != null && x.a < x.n && !(x.k === 'cata' && !x.a) && !vus.has(x.k) && vus.add(x.k)).map(x => ({ ...x, reste: x.n - x.a })).filter(x => x.reste <= PRES(x.k)).sort((a, b) => a.reste - b.reste);
  }
  // Objets possédés jamais donnés au musée : ce qu'on perd à les donner le moins cher par SkyBlock XP d'abord. portes : pièces sur le joueur, laissées de côté.
  function dons(C, faits, ids, portes, prix) {
    const a = new Set(ids), p = new Set(portes), fait = new Set(), l = [], nu = i => i.replace(/^STARRED_/, '');
    for (const i of ids) a.add(nu(i)); for (const i of portes) p.add(nu(i));
    const avant = (id, f) => { for (let i = id, n = 0; i && n < 20; i = C.suite[i], n++) f(i); };
    for (const k of faits) if (k.startsWith('m:')) avant(k.slice(2), i => fait.add(i));
    for (const [cat, x] of Object.entries(C.musee)) if (cat !== 'special') for (const id of x) {
      const pieces = C.sets[id] || [id]; if (fait.has(id) || !C.xp[id] || !pieces.every(i => a.has(i)) || pieces.some(i => p.has(i))) continue;
      const c = pieces.map(prix); l.push({ id, pieces, xp: C.xp[id], c: c.every(Number.isFinite) ? c.reduce((s, v) => s + v, 0) : null });
    }
    // Rend { l: à donner, autres: objets sans prix ou qui valent plus de CHER coins par XP, laissés au joueur }.
    const bon = l.filter(x => x.c !== null && x.c / x.xp <= CHER); return { l: bon.sort((x, y) => x.c / x.xp - y.c / y.xp), autres: l.length - bon.length };
  }
  // Slayers déjà commencés, le plus avancé vers son niveau suivant d'abord. t : le plus haut boss que le niveau de Combat permet.
  const COMBAT = [0, 5, 10, 15, 25];
  function slayers(S, r, slayer) {
    return S.filter(s => !s.motes && r.slayers?.[s.cle] > 0).map(s => {
      const xp = r.slayers[s.cle], n = s.n.filter(x => xp >= x[0]).length, but = s.n[n]; if (!but) return null;
      const t = s.t.map((_, i) => i).filter(i => (r.niveaux?.COMBAT ?? 0) >= COMBAT[i] && (i < 4 || n >= 7)).at(-1), b = slayer(s.t, xp, but[0])[t];
      return { s, xp, n: n + 1, but, part: xp / but[0], t: t + 1, boss: b.n, c: b.total };
    }).filter(Boolean).sort((a, b) => b.part - a.part);
  }
  // Collections commencées, la plus proche de son palier suivant d'abord. Le Rift est à part.
  function collections(P, q) {
    return Object.entries(P).filter(([k]) => k !== 'RIFT').flatMap(([, l]) => l).filter(([id]) => q[id] > 0).map(([id, n, p]) => { const k = p.findIndex(x => x[0] > q[id]); return k < 0 ? null : { id, n, k: k + 1, manque: p[k][0] - q[id], part: q[id] / p[k][0], u: p[k][1], xp: p[k][2] }; }).filter(Boolean).sort((a, b) => b.part - a.part);
  }
  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  // Premier chapitre pas fini de chaque île, le plus avancé d'abord. À égalité, l'ordre du jeu.
  function chapitres(CH, faits) {
    const f = new Set(faits);
    return CH.map(c => { for (const [i, x] of c.ch.entries()) { const reste = x.t.filter(([n]) => !f.has(`c:${c.id}:${i + 1}:${slug(n)}`)); if (reste.length) return { id: `${c.id}-${i + 1}`, c, i: i + 1, reste: reste.length, sur: x.t.length, part: 1 - reste.length / x.t.length, t: reste[0][0], gain: x.gain }; } return null; }).filter(Boolean).sort((a, b) => b.part - a.part);
  }
  // Fairy souls : par lots de 5 chez Tia. Les dernières, hors d'un lot, ne donnent rien.
  const ames = (n, total) => n == null || n >= total - total % 5 ? null : { n, total, manque: 5 - n % 5 };

  // Le plan : un choix par domaine, cinq au plus. D'abord ce qui ouvre une partie du jeu, puis ce qui ne demande qu'un trajet,
  // puis un achat et une chose à faire en jouant, à tour de rôle : achats du moins cher au plus cher, tâches de la plus avancée à la moins avancée.
  // candidats : { k: clé, d: domaine, g: 'acces' | 'trajet' | 'achat' | 'jeu', c, part }, dans l'ordre de préférence de leur domaine. caches : { clé: date de fin }.
  function composer(candidats, caches = {}, t = Date.now(), max = MAX) {
    const vus = new Set(), l = candidats.filter(x => !(caches[x.k] > t) && !vus.has(x.d) && vus.add(x.d)), de = g => l.filter(x => x.g === g);
    const achats = de('achat').sort((a, b) => a.c - b.c), jeu = de('jeu').sort((a, b) => b.part - a.part), suite = [];
    while (achats.length || jeu.length) for (const f of [achats, jeu]) if (f.length) suite.push(f.shift());
    const tout = [...de('acces'), ...de('trajet'), ...suite];
    return { l: tout.slice(0, max), reste: tout.slice(max), caches: candidats.filter(x => caches[x.k] > t).length };
  }
  return { JOURS, PART, CHER, acces, dons, slayers, collections, chapitres, ames, composer };
})();
if (typeof module !== 'undefined') module.exports = Plan;
