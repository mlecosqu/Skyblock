// node --test tests/
const test = require('node:test'), assert = require('node:assert');
global.window = {};
for (const f of ['jeu', 'fairy', 'prix']) require(`../data/${f}.js`);
const Calc = require('../assets/calc.js'), { JEU: J, PRIX, FAIRY } = window;
const pres = (a, b) => assert.ok(Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b)), `${a} != ${b}`);
const mini = { pnj: { PELLE: 5 }, bruts: ['BLE'], req: {}, recettes: { BLE_E: [{ q: 1, i: { BLE: 160 } }], X_GENERATOR_1: [{ q: 1, i: { BLE: 80, PELLE: 1 } }], X_GENERATOR_2: [{ q: 1, i: { BLE_E: 8, X_GENERATOR_1: 1 } }] } };
const P = { BLE: [2, 1, 168000, 168000, [[100, 2], [100000, 3]]], BLE_E: [1000, 400, 16800, 1680, [[1000, 1000]]] };

test("l'achat immédiat descend dans le carnet", () => {
  pres(Calc.acheter(P, 'BLE', 150, 'direct').cout, 350);
  assert.equal(Calc.acheter(P, 'BLE', 1e9, 'direct').profond, false);
  pres(Calc.acheter(P, 'BLE', 10, 'ordre').cout, 11);
  assert.equal(Calc.acheter(P, 'ABSENT', 1, 'direct'), null);
});
test('minion : coût, craft moins cher, PNJ et items bruts', () => {
  const C = { P, J: mini, mode: 'direct', craft: true }, r = Calc.minion(C, 'X', 0, 2, 2);
  // 160 blé = 380 ; 2 pelles = 10 ; 16 blé enchanté = min(16000, 2560 blé = 7580)
  pres(r.total, 380 + 10 + 7580);
  assert.equal(r.liste.find(x => x.id === 'BLE_E').via, 'craft');
  assert.deepEqual(r.bruts, [{ id: 'BLE', q: 2720 }, { id: 'PELLE', q: 2 }]);
  pres(Calc.minion({ ...C, craft: false }, 'X', 1, 2, 1).total, 8000);
});
test('flips : taxe, volume et budget', () => {
  const [f] = Calc.flipsBazar({ BLE_E: P.BLE_E }, { taxe: 1.25, budget: 2000 });
  pres(f.gain, 999.9 * 0.9875 - 400.1); pres(f.volume, 10); assert.equal(f.unites, 4);
  const [c] = Calc.flipsCraft(P, mini, { taxe: 1.25, budget: 1e6, achat: 'direct', vente: 'offre' });
  pres(c.cout, 320); pres(c.volume, 1000 / 160);
});
test('Wheat Minion 1 à 11 : quantités de blé recomptées à la main depuis les recettes', () => {
  let ble = 0;
  for (let t = 1; t < 12; t++) for (const [k, q] of Object.entries(J.recettes[`WHEAT_GENERATOR_${t}`][0].i)) ble += k === 'WHEAT' ? q : k === 'ENCHANTED_WHEAT' ? q * J.recettes.ENCHANTED_WHEAT[0].i.WHEAT : 0;
  const r = Calc.minion({ P: PRIX.p, J, mode: 'direct', craft: true }, 'WHEAT', 0, 11, 1);
  assert.equal(r.bruts[0].id, 'WHEAT'); assert.equal(r.bruts[0].q, ble); assert.ok(ble > 0 && r.total > 0);
});
test('tous les minions se calculent sans valeur invalide', () => {
  for (const m in J.minions) for (const mode of ['direct', 'ordre']) {
    const r = Calc.minion({ P: PRIX.p, J, mode, craft: true }, m, 0, 11, 25);
    assert.ok(isFinite(r.total) && r.total > 0, m);
    for (const x of [...r.liste, ...r.bruts]) assert.ok(J.noms[x.id] && x.q > 0, `${m} ${x.id}`);
  }
});
test('la tournée visite chaque fairy soul une fois', () => {
  for (const i of FAIRY.iles) {
    const t = Calc.tournee(i.souls, i.souls[0]);
    assert.equal(new Set(t.map(String)).size, i.souls.length, i.nom);
  }
});
