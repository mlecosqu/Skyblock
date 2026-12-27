const test = require('node:test'), assert = require('node:assert/strict');
global.window = global; require('../data/reforges.js'); const C = require('../assets/reforges-calc.js'), R = window.REFORGES;
const de = n => R.l.find(x => x.n === n), B = { Damage: 200, Strength: 300, 'Crit Chance': 70, 'Crit Damage': 200, Health: 1000, Defense: 500, Intelligence: 500 }, un = () => 1000;
test('données : stats du wiki, pose selon la pierre, genres connus', () => {
  assert.deepEqual(C.stats(de('Fierce'), 4), { Strength: 10, 'Crit Chance': 6, 'Crit Damage': 18 }); assert.deepEqual(C.stats(de('Fabled'), 5), { Strength: 75, 'Crit Damage': 50 }); assert.equal(C.stats(de('Withered'), 5).Strength, 170); assert.equal(C.stats(de('Necrotic'), 4).Intelligence, 150);
  const G = new Set(Object.values(C.T).flat()); for (const x of R.l) { assert.ok(Array.isArray(x.t) || G.has(x.t), x.n); assert.ok(!x.i || [5e3, 25e3, 1e5, 25e4, 5e5, 1e6, 2e6].includes(x.c), x.n); } assert.deepEqual(Object.keys(R.o).sort(), Object.keys(C.T).sort());
});
test('objets : genre, rareté, reforges réservées', () => {
  assert.equal(C.objet(R, 'HYPERION').g, 'epee'); assert.equal(C.objet(R, 'JUJU_SHORTBOW').g, 'arc'); assert.equal(C.objet(R, 'DIAMOND'), null); assert.equal(C.objet(R, '.*'), null);
  const n = (g, i) => C.possibles(R, g, i).map(x => x.n); assert.ok(n('epee', 'ASPECT_OF_THE_END').includes('Warped')); assert.ok(!n('epee').includes('Warped')); assert.ok(n('epee', 'STARRED_MIDAS_SWORD').includes('Gilded')); assert.ok(!n('bottes').includes('Loving') && n('plastron').includes('Loving') && n('canne').includes('Sharp'));
  assert.equal(C.reconnaitre(R, 'arc', null, 'rich_bow').n, 'Rich'); assert.equal(C.reconnaitre(R, 'plastron', null, 'warped').n, 'Hyper'); assert.equal(C.reconnaitre(R, 'arc', null, 'inconnu'), null); assert.equal(C.reconnaitre(R, 'arc', null, null), null);
});
test('gain : formule des dégâts, plafond de Crit Chance, effets sans condition', () => {
  assert.ok(Math.abs(C.gain({ n: 'x', s: { Strength: [40] } }, 0, 'degats', B) - 10) < 1e-9); assert.equal(C.gain({ n: 'x', s: { 'Crit Chance': [20] } }, 0, 'degats', { ...B, 'Crit Chance': 100 }), 0);
  assert.ok(C.gain(de('Withered'), 4, 'degats', B, 30) > C.gain(de('Withered'), 4, 'degats', B, 0)); assert.ok(Math.abs(C.gain({ n: 'x', s: { Defense: [60] } }, 0, 'survie', B) - 10) < 1e-9); assert.equal(C.gain(de('Fierce'), 4, 'Strength', B), 10);
  const va = (v, b = B) => C.gain({ n: 'x', s: { 'Attack Speed': [v] } }, 0, 'degats', b); assert.equal(va(4), 0); assert.ok(Math.abs(va(50) - 300 / 7) < 1e-9); assert.ok(Math.abs(va(4, { ...B, arc: true }) - 4) < 1e-9); assert.ok(R.sorts.includes('HYPERION') && !R.sorts.includes('GIANTS_SWORD'));
  assert.ok(C.gain({ n: 'x', s: { Intelligence: [-50] } }, 0, 'sorts', B) < 0); assert.equal(C.gain(de('Fierce'), 4, 'survie', {}), 0);
});
test('classement : ordre, coûts, prix inconnu, compromis, reforge déjà posée', () => {
  const t = C.classer(R, { g: 'plastron', r: 4, but: 'degats', base: B, cata: 30, prix: un }); for (let i = 1; i < t.l.length; i++) assert.ok(t.l[i - 1].v >= t.l[i].v); assert.equal(t.sans.c, 4500); assert.equal(t.sans.essais, 9); assert.equal(t.haut.c, 1000 + t.haut.x.c);
  if (t.malin) assert.ok(t.malin.v >= .8 * t.haut.v && t.malin.c <= t.haut.c / 2);
  const s = C.classer(R, { g: 'plastron', r: 4, but: 'Intelligence', base: B, prix: () => null }); assert.equal(s.haut.x.n, 'Necrotic'); assert.equal(s.haut.c, null); assert.equal(s.malin.x.n, 'Wise');
  const m = C.classer(R, { g: 'plastron', r: 4, but: 'degats', base: B, prix: un, actuelle: de('Fierce') }); assert.equal(m.base.Strength, 290); assert.equal(m.base['Crit Damage'], 182); assert.equal(m.moi.x.n, 'Fierce');
});
