// Calculs purs de la page « Collections », testés.
const CollectionsCalc = (() => {
  const fini = Number.isFinite;
  // Paliers d'une collection : [quantité, déblocages, SkyBlock XP]. Rend le palier atteint, le suivant et ce qui manque.
  function paliers(l, n) {
    const q = Math.max(0, n || 0), k = l.filter(p => q >= p[0]).length, suivant = l[k] || null, xp = x => x.reduce((s, p) => s + p[2], 0);
    return { atteint: k, suivant, manque: suivant ? suivant[0] - q : 0, max: Math.max(0, l.at(-1)[0] - q), xp: xp(l.slice(0, k)), xpMax: xp(l) };
  }
  // Panier : prend à chaque fois ce qui revient le moins cher par point, sans dépasser le budget.
  // lignes : [{ id, c: coût, g: points, avec: [id des lignes comprises avec celle-ci] }]. Ce n'est pas une recherche exhaustive.
  function panier(lignes, budget) {
    const par = new Map(lignes.map(x => [x.id, x])), fait = new Set(), pris = [];
    const gain = x => (fait.has(x.id) ? 0 : x.g) + (x.avec || []).reduce((s, i) => s + (fait.has(i) ? 0 : par.get(i)?.g || 0), 0);
    let reste = budget ?? Infinity, l = lignes.filter(x => fini(x.c) && x.c >= 0);
    for (;;) {
      l = l.filter(x => !fait.has(x.id) && x.c <= reste);
      let m = null;
      for (const x of l) { const g = gain(x); if (g > 0 && (!m || x.c / g < m.c / m.g || (x.c / g === m.c / m.g && g > m.g))) m = { ...x, g }; }
      if (!m) break;
      reste -= m.c; pris.push(m); fait.add(m.id); for (const i of m.avec || []) fait.add(i);
    }
    return { pris, cout: pris.reduce((s, x) => s + x.c, 0), gain: pris.reduce((s, x) => s + x.g, 0) };
  }
  // Accessoires : une seule version compte par famille. etat : { indice de famille: rang possédé, -1 si aucun }.
  // familles : [[{ id, mp }]] du plus faible au plus fort. cout(f, de, vers) rend un prix ou null.
  function etapes(familles, etat, cout) {
    return familles.map((f, i) => {
      const de = etat[i] ?? -1, a = de < 0 ? 0 : f[de].mp || 0, l = [];
      f.forEach((x, k) => { if (k > de && x.mp > a) { const c = cout(i, de, k); if (fini(c)) l.push({ f: i, de, k, id: x.id, c, g: x.mp - a }); } });
      return l.sort((x, y) => x.c / x.g - y.c / y.g || y.g - x.g)[0] || null;
    });
  }
  function plan(familles, etat, budget, cout) {
    const e = { ...etat }, achats = new Map(), pas = [];
    let reste = budget ?? Infinity;
    // Les étapes trop chères sont écartées une par une : une version plus modeste de la même famille peut rentrer.
    const ok = (i, de, k) => { const c = cout(i, de, k); return fini(c) && c <= reste ? c : null; }, l = etapes(familles, e, ok);
    for (;;) {
      familles.forEach((_, i) => { if (l[i] && l[i].c > reste) l[i] = etapes([familles[i]], { 0: e[i] ?? -1 }, (_, de, k) => ok(i, de, k)).map(x => x && { ...x, f: i })[0]; });
      const m = l.reduce((a, x) => x && (!a || x.c / x.g < a.c / a.g) ? x : a, null);
      if (!m) break;
      reste -= m.c; e[m.f] = m.k; pas.push(m);
      const v = achats.get(m.f);
      achats.set(m.f, v ? { ...m, de: v.de, c: v.c + m.c, g: v.g + m.g } : m);
      l[m.f] = etapes([familles[m.f]], { 0: m.k }, (_, de, k) => ok(m.f, de, k)).map(x => x && { ...x, f: m.f })[0];
    }
    const pris = [...achats.values()];
    return { pris, pas, cout: pris.reduce((s, x) => s + x.c, 0), gain: pris.reduce((s, x) => s + x.g, 0) };
  }
  // Effet de l'Accessory Power (wiki, décembre 2026) : multiplicateur des stats du pouvoir choisi.
  const force = ap => 29.97 * Math.log(0.0019 * Math.max(0, ap) + 1) ** 1.2;
  // Identifiant d'un objet au musée. Deux écritures d'un même objet, d'après « mapped_ids » de NEU (constants/museum.json).
  const nu = id => id === 'PUFFERFISH_HAT_CELEBRATION' ? 'PUFFERFISH_HAT' : id.replace(/^STARRED_/, '');
  // Objets possédés que le musée accepte et qui n'ont jamais été donnés. faits : cases cochées (carnet.collections). ou : { identifiant: [emplacements] }.
  // dons : identifiants donnés d'après le profil. pris : objets spéciaux déjà au musée d'après le profil, y compris ceux qu'on ne reconnaît pas.
  // Un ensemble n'y est que complet. Un don plus avancé vaut pour ceux qu'il remplace. Rend { l, special, places: emplacements spéciaux libres }.
  function donnables(C, faits, ou, dons = [], pris = 0) {
    const a = {}, fait = new Set(), l = [], special = [];
    for (const [i, x] of Object.entries(ou)) a[nu(i)] = [...new Set([...(a[nu(i)] || []), ...x])];
    for (const id of [...faits.filter(k => k.startsWith('m:')).map(k => k.slice(2)), ...dons]) for (let i = id, n = 0; i && n < 20; i = C.suite[i], n++) fait.add(i);
    for (const [cat, x] of Object.entries(C.musee)) for (const id of x) {
      const pieces = C.sets[id] || [id]; if (fait.has(id) || !pieces.every(i => Object.hasOwn(a, i))) continue;
      (cat === 'special' ? special : l).push({ id, cat, pieces, ou: pieces.map(i => a[i]), xp: C.xp[id] || 0 });
    }
    return { l, special, places: Math.max(0, C.max.special - Math.max(pris, C.musee.special.filter(i => fait.has(i)).length)) };
  }
  return { paliers, panier, etapes, plan, force, nu, donnables };
})();
if (typeof module !== 'undefined') module.exports = CollectionsCalc;
