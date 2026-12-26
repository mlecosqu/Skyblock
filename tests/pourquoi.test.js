const test = require('node:test'), assert = require('node:assert');
const P = require('../assets/pourquoi.js');
// Note en logarithme d'une somme de points.
const noter = c => Math.log(100 + Object.values(c).reduce((s, x) => s + (x?.v || 0), 0)), o = (id, c, v, plus) => ({ id, c, v, ...plus });
test('comparer : gain, moins cher, trop cher, bloqué, sans prix', () => {
  const l = [o('a', 10, 5), o('b', 50, 20), o('c', 500, 60), o('d', 5000, 61), o('nul', 20, 0)], choix = { x: l[1], y: o('z', 0, 0) };
  const r = P.comparer({ place: 'x', choix, options: l, ecartees: [o('r', 0, 90, { pb: 'refus' }), o('r2', 0, 40, { pb: 'refus' }), o('p', 0, 30, { pb: 'prix' }), o('p2', 0, 1, { pb: 'prix' })], noter, reste: 100 });
  assert.ok(Math.abs(Math.exp(r.gain) - 1.2) < 1e-9); assert.equal(r.moins.o.id, 'a'); assert.equal(r.moins.d, -40); assert.equal(r.plus.o.id, 'c'); assert.equal(r.plus.d, 450); assert.equal(r.refus.o.id, 'r'); assert.equal(r.prix.o.id, 'p'); assert.equal(r.vus, 4);
});
test('comparer : emplacement vide, budget sans limite, écart trop faible', () => {
  const l = [o('c', 500, 60)], r = P.comparer({ place: 'x', choix: { x: null }, options: l, noter, reste: 100 }); assert.equal(r.pris, null); assert.equal(r.gain, 0); assert.equal(r.plus.o.id, 'c'); assert.equal(r.moins, null);
  const s = P.comparer({ place: 'x', choix: { x: l[0] }, options: [...l, o('e', 900, 60.2)], noter, reste: 100 }); assert.equal(s.plus, null);
  assert.equal(P.comparer({ place: 'x', choix: { x: l[0] }, options: [o('e', 900, 90)], noter }).plus, null);
});
