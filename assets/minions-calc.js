// Calculs purs de l'onglet Minions : emplacements, gains et choix des minions à poser. Testé par tests/minions.test.js.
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
  // Onglet « Que poser ? ». Emplacements saisis par le joueur : { n } libres, ou { err } : total, pris ou plein.
  const MAXIMUM = 33;
  function libres(total, pris) {
    const lu = s => /^\d+$/.test(String(s).trim()) ? +s : null, t = lu(total), p = String(pris).trim() === '' ? 0 : lu(pris);
    return t === null || t < 1 || t > MAXIMUM ? { err: 'total' } : p === null || p > t ? { err: 'pris' } : p === t ? { err: 'plein' } : { n: t - p };
  }
  // Réglages possibles d'un minion : un carburant (ou aucun) et deux améliorations au plus. Ce qui n'a pas de prix est écarté et noté dans « objets ».
  function reglagesPossibles(D, objets) {
    const prix = id => { const v = D.obtenir(id, D.places).cout; if (fini(v)) return v / D.places; objets.push(id); return null; }, l = [];
    const carb = [[null, 0, 0], ...D.carburants.map(c => { const v = prix(c.id); return v === null ? null : c.h ? [c, 0, v * 24 / c.h] : [c, v, 0]; }).filter(Boolean)], am = D.ameliorations.map(a => [a, prix(a.id)]).filter(a => a[1] !== null), duos = [[[], 0]];
    am.forEach(([a, p], i) => { duos.push([[a], p]); for (const [b, q] of am.slice(a.u ? i + 1 : i)) duos.push([[a, b], p + q]); });
    for (const [c, mise, jour] of carb) for (const [x, p] of duos) l.push({ c, am: x, cout: mise + p, jour });
    return l;
  }
  // Garde les options qu'aucune autre ne bat à la fois en coût et en gain. À égalité, l'ordre de départ (nom du minion, puis niveau, puis réglage le plus simple).
  function meilleures(l) {
    let haut = 0; return l.sort((a, b) => a.x - b.x || b.net - a.net).filter(o => o.net > haut && ((haut = o.net), true));
  }
  // Options d'un minion à partir du niveau « de » (bas - 1 = à fabriquer en entier). x : dépense, premier jour de carburant compris.
  function optionsDe(D, code, de, regl, exclus) {
    const t = D.J.minions[code].t, ref = Object.values(t).find(y => y[0]), l = [], N = D.places; if (!ref) return l;
    let r = regl.map(o => { const p = produire(D.R[code], ref, { carburant: o.c, ameliorations: o.am, bonus: D.bonus(code), valeur: D.valeur }); return { ...o, brut: p.lignes.every(y => y.v) ? p.brut : null }; });
    if (r.some(o => o.brut === null)) return null;
    r = r.filter((o, i) => !r.some((y, j) => j !== i && y.brut >= o.brut && y.cout <= o.cout && y.jour <= o.jour && (j < i || y.brut > o.brut || y.cout < o.cout || y.jour < o.jour)));
    for (const n of Object.keys(t).map(Number).filter(n => n >= de && t[n][0])) {
      let fab = 0;
      if (n > de) {
        if (D.bloque?.(code, n)) { exclus.bloques.push([code, n]); break; }
        const m = D.minion(code, de, n, N); if (m.sansPrix.length || m.impossibles.length) { exclus.niveaux.push([code, n]); break; }
        fab = m.total / N;
      }
      // La production suit la vitesse : un même réglage se déduit d'un niveau à l'autre.
      for (const o of r) l.push({ code, de, t: n, c: o.c, am: o.am, net: o.brut * ref[0] / t[n][0] - o.jour, x: fab + o.cout + o.jour });
    }
    return meilleures(l);
  }
  // Vrai coût d'un ensemble : tous les achats réunis, car le prix monte avec la quantité. jour : carburant à renouveler, déjà retiré du gain.
  function chiffrer(D, l) {
    const g = new Map(), besoin = {}, feu = {}, lignes = {}; let brut = 0;
    for (const o of l) { const k = [o.code, o.de, o.t, o.c?.id, ...o.am.map(a => a.id)].join(); if (!g.has(k)) g.set(k, { ...o, n: 0 }); g.get(k).n++; }
    const groupes = [...g.values()].sort((a, b) => b.net - a.net), met = (s, id, q) => { s[id] = (s[id] || 0) + q; };
    for (const o of groupes) {
      for (const y of D.minion(o.code, o.de, o.t, o.n).liste) met(besoin, y.id, y.q);
      for (const a of o.am) met(besoin, a.id, o.n);
      if (o.c) met(o.c.h ? feu : besoin, o.c.id, o.c.h ? o.n * 24 / o.c.h : o.n);
      o.p = produire(D.R[o.code], D.J.minions[o.code].t[o.t], { carburant: o.c, ameliorations: o.am, bonus: D.bonus(o.code), valeur: D.valeur }); brut += o.p.brut * o.n;
      for (const y of o.p.lignes) { const z = lignes[y.id] ||= { ...y, q: 0, gain: 0 }; z.q += y.q * o.n; z.gain += y.gain * o.n; }
    }
    const achats = Object.entries(besoin).map(([id, q]) => D.obtenir(id, q)).sort((a, b) => b.cout - a.cout), cout = achats.reduce((s, y) => s + y.cout, 0);
    const jour = Object.entries(feu).reduce((s, [id, q]) => s + D.obtenir(id, Math.ceil(q)).cout * q / Math.ceil(q), 0), net = brut - jour;
    return { groupes, achats, lignes: Object.values(lignes).sort((a, b) => b.gain - a.gain), cout, jour, net, jours: net > 0 ? cout / net : null };
  }
  // Meilleur gain pour une dépense donnée : emplacements et budget découpé en 4 000 parts, dépenses arrondies vers le haut.
  function sousBudget(neuves, reserve, N, budget) {
    const part = Math.max(1, budget / 4000), G = Math.floor(budget / part + 1e-9), L1 = G + 1, etapes = [];
    let t = new Float64Array((N + 1) * L1).fill(-Infinity); t.fill(0, 0, L1);
    const poser = (de, vers, choix, l) => { for (let j = 1; j <= N; j++) l.forEach((o, i) => { const w = Math.ceil(o.x / part - 1e-9), a = (j - 1) * L1 - w, c = j * L1; for (let b = w; b <= G; b++) { const v = de[a + b] + o.net; if (v > vers[c + b] + 1e-9) { vers[c + b] = v; choix[c + b] = i; } } }); };
    for (const l of reserve) { const u = t.slice(), c = new Int16Array(u.length).fill(-1); poser(t, u, c, l); etapes.push([l, c]); t = u; }
    const c = new Int16Array(t.length).fill(-1); poser(t, t, c, neuves);
    let j = 0, b = 0; for (let k = 0; k <= N; k++) for (let y = 0; y <= G; y++) if (t[k * L1 + y] > t[j * L1 + b] + 1e-9) { j = k; b = y; }
    const pris = [], enlever = o => { pris.push(o); b -= Math.ceil(o.x / part - 1e-9); j--; };
    while (j && c[j * L1 + b] >= 0) enlever(neuves[c[j * L1 + b]]);
    for (const [l, d] of etapes.reverse()) if (j && d[j * L1 + b] >= 0) enlever(l[d[j * L1 + b]]);
    return pris;
  }
  // Les quatre choix. D : { J, R, carburants, ameliorations, bonus(code), valeur(id), minion(code, de, a, n), obtenir(id, q), bloque(code, t), places, reserve: [{ code, t, nb }], budget }.
  function quoiPoser(D) {
    const exclus = { objets: [], vente: [], niveaux: [], bloques: [], depart: [], reserve: [] }, regl = reglagesPossibles(D, exclus.objets), N = D.places, neuves = [], unites = [];
    for (const code in D.J.minions) {
      const bas = Math.min(...Object.keys(D.J.minions[code].t)); if (bas > 1) { exclus.depart.push(code); continue; }
      const l = optionsDe(D, code, bas - 1, regl, exclus); if (l) neuves.push(...l); else exclus.vente.push(code);
    }
    const bord = meilleures(neuves);
    for (const { code, t, nb } of D.reserve) { const l = optionsDe(D, code, t, regl, { niveaux: [], bloques: [] }); if (l?.length) for (let i = 0; i < Math.min(nb, N); i++) unites.push(l); else exclus.reserve.push(code); }
    if (!bord.length && !unites.length) return { max: null, min: null, equilibre: null, budget: null, manque: 0, exclus };
    // Sans limite d'argent, chaque emplacement se choisit seul : la meilleure valeur, un minion en réserve ne servant qu'une fois.
    const remplir = valeur => {
      const top = l => l.reduce((a, o) => { const v = valeur(o); return !a || v > a.v + 1e-9 || v > a.v - 1e-9 && o.net > a.o.net ? { o, v } : a; }, null), n = top(bord);
      const r = unites.map(top).sort((a, b) => b.v - a.v).filter(y => !n || y.v >= n.v).slice(0, N).map(y => y.o); while (n && r.length < N) r.push(n.o); return chiffrer(D, r);
    };
    const max = remplir(o => o.net), min = remplir(o => -o.x), depense = c => c.cout + c.jour, B = D.budget;
    // Équilibré : le plus de gain par coin pour l'ensemble. On repart du rapport trouvé tant qu'un autre ensemble fait mieux.
    let equilibre = min; for (let i = 0; i < 20 && depense(equilibre) > 0; i++) { const q = equilibre.net / depense(equilibre), c = remplir(o => o.net - q * o.x); if (!(c.net > q * depense(c) * (1 + 1e-9))) break; equilibre = c; }
    let budget = null, manque = 0;
    if (B > 0) {
      manque = Math.max(0, depense(min) - B); budget = chiffrer(D, []);
      const garder = c => { if (depense(c) <= B && (c.net > budget.net + 1e-6 || c.net > budget.net - 1e-6 && depense(c) < depense(budget))) budget = c; };
      // Les prix unitaires supposent N achats ; le vrai total peut s'en écarter, on ajuste alors la somme visée.
      for (let i = 0, vise = B; i < 6 && vise > 0; i++) { const c = chiffrer(D, sousBudget(bord, unites, N, vise)), d = depense(c); garder(c); if (d > B) vise *= B / d * 0.99; else if (d < B * 0.97 && vise < B * 2 && c.net < max.net - 1e-6) vise += (B - d) / 2; else break; }
      for (const c of [min, equilibre, max]) garder(c);
    }
    return { max, min, equilibre, budget, manque, exclus };
  }
  // Objets dont la vente prendrait plus de 20 % de ce qui s'échange au bazar en un jour : le prix risque de baisser.
  const satures = (lignes, P, taxe) => lignes.filter(({ v, gain }) => { const x = P[v.forme], ordre = v.via === 'ordre'; return v.via !== 'pnj' && x && gain / ((ordre ? x[0] - 0.1 : x[1]) * (1 - taxe)) > 0.2 * x[ordre ? 2 : 3] / 7; }).map(y => y.id);
  return { libres, quoiPoser, satures, MAXIMUM, restants, completer, produire, bilan, PALIERS, emplacements, prochain, moinsCher };
})();
if (typeof module !== 'undefined') module.exports = Minions;
