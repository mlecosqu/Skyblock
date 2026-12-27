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
  return { paliers, panier, etapes, plan, force };
})();
if (typeof module !== 'undefined') module.exports = CollectionsCalc;
