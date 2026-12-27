// « Reforges » : lesquelles vont sur un objet, laquelle sert le mieux un but, et à quel prix. Pur, testé par tests/reforges.test.js. Règles du wiki (page Reforging), 27 décembre 2026.
const ReforgesCalc = (() => {
  const RARETES = ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHIC', 'DIVINE'], BASE = 500, fini = Number.isFinite;
  const T = { casque: ['ARMOR', 'HELMET'], plastron: ['ARMOR', 'CHESTPLATE'], jambieres: ['ARMOR'], bottes: ['ARMOR'], collier: ['EQUIPMENT'], cape: ['EQUIPMENT', 'CLOAK'], ceinture: ['EQUIPMENT', 'BELT'], gants: ['EQUIPMENT'], epee: ['SWORD', 'SWORD/ROD'], arc: ['BOW'], canne: ['ROD', 'SWORD/ROD'], pioche: ['PICKAXE'], hache: ['AXE'], ferme: ['FARMING_TOOL'], aspirateur: ['VACUUM'], filet: ['FISHING_NET'] };
  const sansEtoile = i => i.replace(/^STARRED_/, '');
  // Genre et rareté de départ d'un objet, ou null s'il ne se reforge pas (ou n'est pas connu).
  function objet(R, id) { for (const g in R.o) { const m = `,${R.o[g]},`.match(new RegExp(`,${id.replace(/[^\w:;-]/g, '')}:(\\d),`)); if (m) return { id, g, r: +m[1] }; } return null; }
  // Reforges possibles : par genre, ou aussi celles réservées à cet objet. Sans objet, les réservées ne sont pas proposées.
  const possibles = (R, g, id) => R.l.filter(x => Array.isArray(x.t) ? id && x.t.some(i => sansEtoile(i) === sansEtoile(id)) : T[g]?.includes(x.t));
  const stats = (x, r) => Object.fromEntries(Object.entries(x.s).map(([k, v]) => [k, v[r]]).filter(y => y[1]));
  const nbt = x => x.m || x.n.toLowerCase().replace(/ /g, '_'), reconnaitre = (R, g, id, m) => m && possibles(R, g, id).find(x => nbt(x) === m) || null;

  // Effets fixes que le jeu décrit sans condition, les seuls comptés en plus des stats. cata : niveau de Catacombs.
  function effets(x, s, cata) {
    const o = { ...s }, plus = (k, v) => { o[k] = (o[k] || 0) + v; };
    if (x.n === 'Ancient') plus('Crit Damage', cata); if (x.n === 'Withered') plus('Strength', cata); if (x.n === 'Loving') plus('Ability Damage', 5);
    return o;
  }
  const COMPTES = ['Ancient', 'Withered', 'Loving', 'Renowned', 'Perfect'];
  // b : stats du joueur. Rend un nombre à comparer. Ce qui ne change pas d'une reforge à l'autre (enchantements, classe) s'annule.
  // Coups par seconde : le jeu attend un nombre entier de vingtièmes de seconde entre deux coups d'épée (même règle que assets/sets.js). Arcs : pas d'arrondi, l'attente change d'un arc à l'autre.
  const vitesse = b => { const v = Math.min(100, b['Attack Speed']); return b.arc ? 1 + v / 100 : 10 / Math.round(1000 / (100 + v)); };
  const BUTS = {
    degats: b => (5 + b.Damage) * (1 + b.Strength / 100) * (1 + Math.min(100, Math.max(0, b['Crit Chance'])) / 100 * b['Crit Damage'] / 100) * vitesse(b) * (1 + b.Ferocity / 100),
    sorts: b => (1 + b.Intelligence / 100) * (1 + b['Ability Damage'] / 100),
    survie: b => b.Health * (1 + b.Defense / 100),
  };
  const CLES = { degats: ['Damage', 'Strength', 'Crit Chance', 'Crit Damage', 'Attack Speed', 'Ferocity'], sorts: ['Intelligence', 'Ability Damage'], survie: ['Health', 'Defense'] };
  const TOUT = [...new Set(Object.values(CLES).flat())], COMBAT = ['Health', 'Defense', 'Strength', 'Crit Chance', 'Crit Damage', 'Attack Speed', 'Intelligence', 'Ferocity', 'Ability Damage'];
  const remplir = b => Object.fromEntries(TOUT.map(k => [k, Math.max(0, +b[k] || 0)]));
  // Gain d'une reforge : en % pour un but calculé, en points pour une stat.
  function gain(x, r, but, base, cata = 0) {
    const s = effets(x, stats(x, r), cata); if (!BUTS[but]) return s[but] || 0;
    const b = { ...remplir(base), arc: base.arc }, n = { ...b }; for (const k of TOUT) n[k] = Math.max(0, b[k] + (s[k] || 0));
    if (x.n === 'Renowned') for (const k of COMBAT) n[k] *= 1.01; if (x.n === 'Perfect') n.Defense *= 1.02;
    const a = BUTS[but](b); return a > 0 ? (BUTS[but](n) / a - 1) * 100 : 0;
  }
  // Coût : pierre et pose ; sans pierre, 500 coins par essai et une chance égale pour chacune (moyenne : autant d'essais que de reforges).
  function cout(x, l, prix) { if (!x.i) { const n = l.filter(y => !y.i).length; return { c: BASE * n, essais: n }; } const p = prix(x.i); return { c: fini(p) && fini(x.c) ? p + x.c : null, pierre: fini(p) ? p : null, pose: x.c }; }
  function classer(R, { g, id, r, but, base, cata, prix, actuelle }) {
    const l = possibles(R, g, id);
    // La reforge déjà posée est dans les stats du joueur : on la retire avant de comparer.
    const b = { ...base, arc: g === 'arc' }; if (actuelle) for (const [k, v] of Object.entries(effets(actuelle, stats(actuelle, r), cata || 0))) if (k in b) b[k] = Math.max(0, b[k] - v);
    const t = l.map(x => ({ x, v: gain(x, r, but, b, cata), s: stats(x, r), ...cout(x, l, prix) })).filter(y => y.v > 1e-9).sort((a, c) => c.v - a.v || (a.c ?? 1 / 0) - (c.c ?? 1 / 0));
    const haut = t[0] || null, sans = t.find(y => !y.x.i) || null;
    // Bon compromis : la moins chère parmi celles qui donnent au moins 80 % du meilleur gain (notre choix), si elle coûte au moins deux fois moins.
    const malin = haut && t.filter(y => y !== haut && y.v >= .8 * haut.v && y.c !== null && (haut.c === null || y.c <= haut.c / 2)).sort((a, c) => a.c - c.c)[0] || null;
    return { l: t, haut, sans, malin, base: b, moi: actuelle ? t.find(y => y.x === actuelle) || { x: actuelle, v: gain(actuelle, r, but, b, cata), s: stats(actuelle, r) } : null };
  }
  const butsDe = (R, g, id, r) => [...new Set(possibles(R, g, id).flatMap(x => Object.entries(stats(x, r)).filter(y => y[1] > 0).map(y => y[0])))].sort();
  return { RARETES, T, objet, possibles, stats, nbt, reconnaitre, gain, classer, butsDe, BUTS, CLES, COMPTES, BASE };
})();
if (typeof module !== 'undefined') module.exports = ReforgesCalc;
