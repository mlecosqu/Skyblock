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
