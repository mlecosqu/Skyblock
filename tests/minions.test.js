const { test } = require('node:test'), assert = require('node:assert/strict');
global.window = {};
for (const f of ['jeu', 'prix', 'flips', 'minions', 'recoltes']) require(`../data/${f}.js`);
const M = require('../assets/minions-calc.js'), Calc = require('../assets/calc.js'), J = M.completer(window.JEU, window.MINIONS.xii), R = window.RECOLTES, pres = (a, b) => assert.ok(Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b)), `${a} au lieu de ${b}`);
const nu = { ameliorations: [], valeur: () => ({ pu: 1 }) };

test('chaque minion a une récolte, avec des objets connus', () => {
  assert.deepEqual(Object.keys(R).sort(), Object.keys(J.minions).sort());
  const cent = Calc.compacter(window.FLIPS.recettes);
  for (const c in R) for (const [i, q] of R[c][1]) { assert.ok(q > 0); assert.ok(window.PRIX.p[i] || window.FLIPS.pnj[i] || cent[i], `${c} : ${i}`); }
});
test('récoltes par jour : chiffres publiés par le wiki', () => {
  pres(M.produire(R.WHEAT, J.minions.WHEAT.t[1], nu).recoltes, 2880);
  pres(M.produire(R.PUMPKIN, J.minions.PUMPKIN.t[1], nu).recoltes, 2700);
  assert.equal(Math.round(M.produire(R.COW, J.minions.COW.t[1], nu).recoltes), 1662);
  pres(M.produire(R.CLAY, J.minions.CLAY.t[11], { ...nu, bonus: 10 }).action, 16 / 1.1);
});
test('carburants, améliorations et bilan', () => {
  const A = window.AMELIORATIONS, c = window.CARBURANTS, ct = c.find(x => x.id === 'CATALYST'), base = M.produire(R.DIAMOND, [10, 100], nu);
  pres(M.produire(R.DIAMOND, [10, 100], { ...nu, carburant: ct }).brut, base.brut * 3);
  pres(M.produire(R.COAL, [10, 100], { ...nu, ameliorations: [A.DIAMOND_SPREADING] }).lignes.find(x => x.id === 'DIAMOND').q, 432);
  pres(M.produire(R.COAL, [10, 100], { ...nu, ameliorations: [A.FLYCATCHER_UPGRADE, A.FLYCATCHER_UPGRADE] }).recoltes, 4320 * 1.4);
  assert.equal(M.produire(R.IRON, [10, 100], { ...nu, ameliorations: [A.DWARVEN_COMPACTOR] }).lignes[0].id, 'IRON_INGOT');
  const b = M.bilan({ brut: 1000 }, { carburant: ct, ameliorations: [{ id: 'X' }] }, 500, i => ({ CATALYST: 50, X: 100 })[i]);
  assert.deepEqual([b.parJour, b.net, b.mise, b.jours], [400, 600, 600, 1]);
  assert.deepEqual(M.bilan({ brut: 1 }, { carburant: c[3], ameliorations: [] }, 0, () => null).sans, ['EVERBURNING_FLAME']);
});
test('emplacements et fabrications les moins chères', () => {
  assert.deepEqual([M.emplacements(0), M.emplacements(5), M.emplacements(49), M.emplacements(700)], [5, 6, 8, 27]);
  assert.deepEqual([M.prochain(0), M.prochain(5), M.prochain(700)], [5, 15, null]);
  const ch = { A: [10, 1, 1], B: [4, 9], C: [3, null, 1], D: [] }, force = n => { let m = Infinity; for (let a = 0; a <= 3; a++) for (let b = 0; b <= 2; b++) for (let c = 0; c <= 1; c++) if (a + b + c === n) m = Math.min(m, [0, 10, 11, 12][a] + [0, 4, 13][b] + [0, 3][c]); return m; };
  for (let n = 0; n <= 6; n++) assert.equal(M.moinsCher(ch, n).total, force(n), 'n = ' + n);
  assert.equal(M.moinsCher(ch, 7), null);
});
test('niveau XII : objets, coins et monnaies sans prix', () => {
  const C = { P: window.PRIX.p, J, mode: 'direct', craft: true }, r = Calc.minion(C, 'COBBLESTONE', 11, 12, 1), p = Calc.minion(C, 'WHEAT', 11, 12, 1);
  assert.ok(r.total > 2e6 && !r.sansPrix.length); assert.deepEqual(p.sansPrix.map(x => x.id), ['SKYBLOCK_PELT']); assert.equal(p.niveaux[0].complet, false);
});

// Onglet « Que poser ? » : choix des minions selon la place et le budget.
const CX = { P: window.PRIX.p, J, mode: 'direct', craft: true }, AM = Object.entries(window.AMELIORATIONS).map(([id, a]) => ({ ...a, id })), VAL = new Map(), MV = { P: window.PRIX.p, H: {}, pnj: window.FLIPS.pnj, compact: Calc.compacter(window.FLIPS.recettes) };
const reel = { J, R, carburants: window.CARBURANTS, ameliorations: AM, bonus: () => 0, valeur: id => { if (!VAL.has(id)) VAL.set(id, Calc.valeur(MV, id, { taxe: 0.0125 })); return VAL.get(id); }, minion: (c, de, a, n) => Calc.minion(CX, c, de, a, n), obtenir: (id, q) => Calc.obtenir(CX, id, q) };
// Petit jeu inventé : A rapporte 10 par jour et par niveau, B 25 au niveau 1, C n'a pas de prix. Une amélioration V double la vitesse.
const petit = (x = {}) => {
  const prix = { a1: 10, a2: 90, b1: 200, V: 50, ...x.prix }, t = { A: { 1: [4320], 2: [2160] }, B: { 1: [1728] }, C: { 1: [100] } }, r = { A: { 1: 'a1', 2: 'a2' }, B: { 1: 'b1' }, C: { 1: 'c1' } };
  const obtenir = (id, q) => ({ id, q, cout: id in prix && prix[id] !== null ? prix[id] * q * (x.hausse ? 1 + q / 10 : 1) : null, profond: true });
  return { J: { minions: Object.fromEntries(Object.entries(t).map(([c, y]) => [c, { nom: c, t: y }])) }, R: { A: ['Ferme', [['x', 1]]], B: ['Ferme', [['x', 1]]], C: ['Ferme', [['x', 1]]] }, carburants: [], ameliorations: [{ id: 'V', v: 100, u: 1 }], bonus: () => 0, valeur: () => ({ pu: 1, via: 'pnj', forme: 'x' }), obtenir, places: 3, reserve: [],
    minion: (c, de, a, n) => { const liste = []; for (let k = de + 1; k <= a; k++) liste.push(obtenir(r[c][k], n)); return { liste, total: liste.reduce((s, y) => s + (y.cout || 0), 0), sansPrix: liste.filter(y => y.cout === null), impossibles: [] }; }, ...x };
};
const resume = c => c.groupes.map(g => `${g.n}${g.code}${g.t}${g.am.map(a => a.id).join('')}`).join(' ');

test('que poser : les quatre choix sur un cas calculé à la main', () => {
  const r = M.quoiPoser(petit({ budget: 400 }));
  assert.equal(resume(r.max), '3B1V'); assert.deepEqual([r.max.cout, r.max.net, r.max.jours], [750, 150, 5]);
  assert.equal(resume(r.min), '3A1'); assert.deepEqual([r.min.cout, r.min.net], [30, 30]);
  assert.ok(r.budget.cout <= 400); assert.deepEqual([r.budget.cout, r.budget.net], [360, 100], 'deux A2V et un A1V');
});
test('que poser : le budget trouve le meilleur ensemble, comparé à la recherche complète', () => {
  const o = [[10, 10], [60, 20], [100, 20], [150, 40], [200, 25], [250, 50]];
  for (const budget of [10, 60, 130, 260, 310, 400, 520, 749, 750, 5000]) {
    let mieux = 0; const l = [[0, 0], ...o]; for (const a of l) for (const b of l) for (const c of l) if (a[0] + b[0] + c[0] <= budget) mieux = Math.max(mieux, a[1] + b[1] + c[1]);
    const r = M.quoiPoser(petit({ budget })).budget; pres(r.net, mieux); assert.ok(r.cout <= budget, 'budget ' + budget);
  }
});
test('que poser : équilibré, le meilleur gain par coin dépensé pour tout remplir', () => {
  const r = M.quoiPoser(petit({ prix: { b1: 20 } })); assert.equal(resume(r.min), '3A1'); assert.equal(resume(r.equilibre), '3B1', '25 pour 20 coins bat 10 pour 10');
  // Un B déjà possédé rapporte 25 sans rien coûter : avec deux A, 45 pour 20 coins ; avec deux B de plus, 75 pour 40.
  assert.equal(resume(M.quoiPoser(petit({ prix: { b1: 20 }, reserve: [{ code: 'B', t: 1, nb: 1 }] })).equilibre), '1B1 2A1');
  const z = M.quoiPoser(petit({ reserve: [{ code: 'B', t: 1, nb: 3 }] })).equilibre; assert.deepEqual([z.cout, z.net], [0, 75], 'rien à payer');
});
test('que poser : budget absent ou trop petit', () => {
  for (const budget of [null, 0]) assert.equal(M.quoiPoser(petit({ budget })).budget, null);
  const r = M.quoiPoser(petit({ budget: 25 })); assert.equal(r.manque, 5); assert.equal(resume(r.budget), '2A1');
  const z = M.quoiPoser(petit({ budget: 5 })); assert.equal(z.manque, 25); assert.equal(z.budget.groupes.length, 0);
});
test('que poser : un prix inconnu écarte le minion ou l’amélioration, et le dit', () => {
  const r = M.quoiPoser(petit({ prix: { V: null } })); assert.deepEqual(r.exclus.objets, ['V']); assert.deepEqual(r.exclus.niveaux, [['C', 1]]); assert.equal(resume(r.max), '3B1');
  assert.deepEqual(M.quoiPoser(petit({ valeur: () => null })).exclus.vente, ['A', 'B', 'C']); assert.equal(M.quoiPoser(petit({ valeur: () => null })).max, null);
});
test('que poser : prix qui monte avec la quantité, le total est celui de toute la liste', () => {
  const r = M.quoiPoser(petit({ hausse: true, budget: 300 })); pres(r.max.cout, 3 * 250 * 1.3); assert.ok(r.budget.cout <= 300 && r.budget.net > 0);
});
test('que poser : minions en réserve, jamais payés deux fois ni comptés deux fois', () => {
  const r = M.quoiPoser(petit({ reserve: [{ code: 'A', t: 1, nb: 1 }, { code: 'B', t: 1, nb: 1 }] }));
  assert.equal(r.min.cout, 10); assert.equal(r.min.groupes.filter(g => g.de).length, 2);
  assert.equal(r.max.cout, 250 * 2 + 50, 'le B déjà possédé ne paie que son amélioration'); assert.equal(r.max.groupes.reduce((a, g) => a + g.n, 0), 3);
  assert.deepEqual(r.exclus.reserve, []); assert.deepEqual(M.quoiPoser(petit({ reserve: [{ code: 'C', t: 1, nb: 1 }], valeur: () => null })).exclus.reserve, ['C']);
});
test('que poser : recette non débloquée laissée de côté', () => {
  const r = M.quoiPoser(petit({ bloque: c => c === 'B' })); assert.deepEqual(r.exclus.bloques, [['B', 1]]); assert.ok(r.max.groupes.every(g => g.code === 'A'));
});
test('que poser : égalité, toujours le même ordre', () => {
  const p = petit(); p.J.minions = { A: p.J.minions.A, Z: p.J.minions.A }; p.R.Z = p.R.A; const m = p.minion; p.minion = (c, ...x) => m('A', ...x);
  const r = M.quoiPoser({ ...p, budget: 100 }); for (const k of ['max', 'min', 'equilibre', 'budget']) assert.ok(r[k].groupes.every(g => g.code === 'A'), k);
});
test('que poser : saisie des emplacements', () => {
  for (const [t, p, v] of [['25', '10', 15], ['5', '', 5], ['0', '0', null], ['5', '5', null], ['-3', '0', null], ['abc', '0', null], ['2.5', '0', null], ['34', '0', null], ['10', '-1', null], ['10', '12', null], ['', '', null]]) assert.equal(M.libres(t, p).n ?? null, v, `${t} - ${p}`);
  assert.equal(M.libres('5', '5').err, 'plein'); assert.equal(M.libres('abc', '').err, 'total'); assert.equal(M.libres('5', 'x').err, 'pris');
});
test('que poser : vrais prix, mêmes chiffres que les onglets Coût et Gains', () => {
  const r = M.quoiPoser({ ...reel, places: 1, reserve: [], budget: 5e6 });
  for (const k of ['max', 'min', 'equilibre', 'budget']) {
    const [g] = r[k].groupes, c = Calc.minion(CX, g.code, 0, g.t, 1).total, o = { carburant: g.c, ameliorations: g.am, bonus: 0, valeur: reel.valeur }, b = M.bilan(M.produire(R[g.code], J.minions[g.code].t[g.t], o), o, c, id => Calc.obtenir(CX, id, 1).cout);
    assert.ok(Math.abs(b.net - r[k].net) < 0.01 * b.net, `${k} : gain ${r[k].net} et ${b.net}`); assert.ok(Math.abs(b.mise - r[k].cout) < 0.01 * b.mise + 1, `${k} : mise ${r[k].cout} et ${b.mise}`);
  }
  const s = M.quoiPoser({ ...reel, places: 25, reserve: [], budget: 5e6 }); assert.ok(s.budget.cout + s.budget.jour <= 5e6); assert.ok(s.max.net >= s.budget.net && s.budget.net >= s.min.net && s.min.cout <= s.budget.cout);
  for (const k of ['max', 'min', 'equilibre', 'budget']) assert.equal(s[k].groupes.reduce((a, g) => a + g.n, 0), 25, k);
});
test('que poser : vente trop grosse pour le bazar signalée', () => {
  const P = { x: [2, 1, 700, 700] }, l = (gain, via = 'bazar') => [{ id: 'x', gain, v: { forme: 'x', via } }];
  assert.deepEqual([M.satures(l(19), P, 0), M.satures(l(21), P, 0), M.satures(l(21, 'pnj'), P, 0)], [[], ['x'], []]);
});
