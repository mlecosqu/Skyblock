// Calculs purs de l'onglet Minions : emplacements et gains. Testé par tests/minions.test.js.
const Minions = (() => {
  const fini = x => typeof x === 'number' && isFinite(x);
  // Minions différents fabriqués -> emplacements gagnés (wiki, page Minions, 25 décembre 2026). Chaque niveau compte séparément.
  const PALIERS = [5, 15, 30, 50, 75, 100, 125, 150, 175, 200, 225, 250, 275, 300, 350, 400, 450, 500, 550, 600, 650, 700];
  const emplacements = n => 5 + PALIERS.filter(p => p <= n).length;
  const prochain = n => PALIERS.find(p => p > n) ?? null;

  // Les n fabrications les moins chères au total. chaines : { code: [coût du niveau suivant, puis d'après…] }.
  // Un niveau demande le précédent : on prend toujours le début d'une chaîne. Un coût inconnu arrête la chaîne.
  function moinsCher(chaines, n) {
    let t = Array(n + 1).fill(Infinity); t[0] = 0;
    const choix = [], codes = Object.keys(chaines);
    for (const c of codes) {
      const s = t.slice(), pris = Array(n + 1).fill(0);
      let total = 0;
      for (let k = 1; k <= Math.min(n, chaines[c].length); k++) {
        if (!fini(chaines[c][k - 1])) break;
        total += chaines[c][k - 1];
        for (let i = k; i <= n; i++) if (t[i - k] + total < s[i]) { s[i] = t[i - k] + total; pris[i] = k; }
      }
      choix.push(pris); t = s;
    }
    if (!fini(t[n])) return null;
    const l = [];
    for (let j = codes.length - 1, i = n; j >= 0; j--) if (choix[j][i]) { const k = choix[j][i]; l.push({ code: codes[j], n: k, cout: chaines[codes[j]].slice(0, k).reduce((a, b) => a + b, 0) }); i -= k; }
    return { total: t[n], l: l.sort((a, b) => a.cout / a.n - b.cout / b.n) };
  }
  // Fabrications déjà comptées et coûts de celles qui restent. faits : { code: plus haut niveau fabriqué }. chaine(code) : [{ t, cout }]. limite(code) : dernier niveau proposé.
  // bloque(c, t) : vrai si le profil dit que la recette n'est pas débloquée. La chaîne s'arrête là, et le minion est noté dans « bloques ».
  function restants(J, faits, chaine, limite, bloque = () => false) {
    const chaines = {}, niveau = {}, bloques = []; let n = 0;
    for (const c in J.minions) {
      const t = Object.keys(J.minions[c].t).map(Number), bas = Math.min(...t), haut = Math.max(...t), v = faits[c], a = Number.isInteger(v) && v >= Math.max(1, bas - 1) && v <= haut ? v : 0;
      niveau[c] = a; if (a) n += a - bas + 1;
      // Un niveau I qui ne se fabrique pas (Snow, Flower) : sans lui, la suite n'est pas proposée.
      const suite = bas > 1 && !a ? [] : chaine(c).filter(x => x.t > a && x.t <= (limite ? limite(c) : haut)), k = suite.findIndex(x => bloque(c, x.t));
      if (k >= 0) bloques.push([c, suite[k].t]); chaines[c] = (k < 0 ? suite : suite.slice(0, k)).map(x => x.cout);
    }
    return { n, chaines, niveau, bloques };
  }
  // Ajoute au jeu de données les niveaux XII, vendus par un PNJ contre le niveau XI, des objets, des coins ou une autre monnaie.
  function completer(J, xii) {
    const MONNAIE = { Pelts: 'SKYBLOCK_PELT', 'North Stars': 'SKYBLOCK_NORTH_STAR' };
    J.pnj.SKYBLOCK_COIN = 1; J.noms.SKYBLOCK_COIN = 'Coins';
    for (const [c, x] of Object.entries(xii)) {
      const i = { [`${c}_GENERATOR_11`]: 1, ...x.i };
      if (x.coins) i.SKYBLOCK_COIN = x.coins;
      for (const m in x.autre) { i[MONNAIE[m]] = x.autre[m]; J.noms[MONNAIE[m]] = m; }
      if (!J.minions[c].t[12]) { J.minions[c].t[12] = x.t; J.recettes[`${c}_GENERATOR_12`] = [{ q: 1, i }]; }
    }
    return J;
  }

  // Production d'un minion par jour. o : { carburant, ameliorations: [2], bonus en % , valeur(id) -> prix de revente net }.
  // Les bonus de vitesse s'additionnent ; les catalyseurs multiplient les objets sans changer la vitesse (wiki, Minion Fuel).
  const COMPACT = 160;
  function produire([, drops, x = {}], [base, stock], o) {
    const am = o.ameliorations.filter(Boolean), a = k => am.some(m => m[k]), c = o.carburant;
    const vitesse = 1 + ((c?.v || 0) + (o.bonus || 0) + am.reduce((s, m) => s + (m.v || 0), 0)) / 100;
    const action = base / vitesse, recoltes = 86400 / action / (x.a || 2), l = {};
    const met = (id, q) => { l[id] = (l[id] || 0) + q; };
    let objets = 0;
    for (const [id, q] of drops) { met(a('f') && x.f?.[id] || id, q * recoltes * (c?.x || 1)); objets += q; }
    if (a('d')) met('DIAMOND', objets * recoltes * 0.1);
    if (a('s') && x.m) { met('SULPHUR_ORE', recoltes); met('CORRUPTED_FRAGMENT', recoltes); }
    const lignes = Object.entries(l).map(([id, q]) => { const v = o.valeur(id); return { id, q, v, gain: v ? v.pu * q : null }; }).sort((p, q) => (q.gain || 0) - (p.gain || 0));
    const total = Object.values(l).reduce((s, q) => s + q, 0);
    return { action, recoltes, lignes, brut: lignes.reduce((s, y) => s + (y.gain || 0), 0), connu: lignes.some(y => y.v), plein: stock ? stock / total * (a('c') ? COMPACT : 1) : null };
  }
  // Bilan : gain net par jour, mise de départ et jours pour la rembourser. prix(id) = achat, cout = fabrication du minion.
  function bilan(p, o, cout, prix) {
    const c = o.carburant, sans = [], achat = id => { const v = prix(id); if (!fini(v)) sans.push(id); return fini(v) ? v : 0; };
    const parJour = c?.h ? achat(c.id) * 24 / c.h : 0, mise = (cout || 0) + (c && !c.h ? achat(c.id) : 0) + o.ameliorations.filter(Boolean).reduce((s, m) => s + achat(m.id), 0), net = p.brut - parJour;
    return { net, parJour, mise, sans, jours: net > 0 ? mise / net : null };
  }
  return { restants, completer, produire, bilan, PALIERS, emplacements, prochain, moinsCher };
})();
if (typeof module !== 'undefined') module.exports = Minions;
