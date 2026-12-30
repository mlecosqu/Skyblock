// Archive des ventes du bazar, heure par heure (scripts/ventes-heure.js).
const test = require('node:test'), assert = require('node:assert'), V = require('../scripts/ventes-heure.js');
const H = 36e5, T = Date.UTC(2026, 11, 30, 20, 1), vide = () => ({ base: null, l: [], v: {}, jours: {} }), prix = (...l) => Object.fromEntries(l.map((i, k) => [i, 10 + k]));
// Une observation : relevés [date, { objet: total des 7 derniers jours }] autour du retrait des ventes de la semaine d'avant.
const releves = (t, ...l) => l.map((s, i) => [t - (l.length - 1 - i) * 3e4, s]);

test('ventes d’une heure : hausse du total, plus ce qu’Hypixel a retiré', () => {
  const r = V.compter({ t: T, s: { A: 1000, B: 500 } }, releves(T + H, { A: 1300, B: 500 }, { A: 1100, B: 500 }, { A: 1150, B: 500 }), 1);
  // A : 300 vendus avant le retrait, 200 retirés, puis 50 vendus = 350. B : rien.
  assert.deepEqual(r, { a: T, b: T + H, v: { A: 350, B: 0 } });
});
test('heure impossible à compter : pas de base, trou trop long, ou retrait pas vu', () => {
  const l = releves(T + H, { A: 1300 }, { A: 1100 });
  assert.equal(V.compter(null, l, 1), null);
  assert.equal(V.compter({ t: T - H, s: { A: 1000 } }, l, 1), null, 'deux heures');
  assert.equal(V.compter({ t: T, s: { A: 1000 } }, releves(T + H, { A: 1300 }, { A: 1310 }), 1), null, 'retrait absent');
});
test('objet nouveau ou total incohérent : inconnu, jamais 0', () => {
  const r = V.compter({ t: T, s: { A: 1000, C: 900 } }, releves(T + H, { A: 1300, N: 5, C: 100 }, { A: 1200, N: 5, C: 100 }), 1);
  assert.deepEqual(r.v, { A: 300, N: null, C: null });
});
test('archive : colonnes par heure, total par jour, vieilles heures retirées', () => {
  const X = vide(); V.ranger(X, { a: T, b: T + H, v: { A: 10, Z: 0 } }); V.ranger(X, { a: T + H, b: T + 2 * H, v: { A: 5, N: 7 } });
  assert.deepEqual(X.l, [[T, T + H], [T + H, T + 2 * H]]); assert.deepEqual(X.v, { A: [10, 5], Z: [0, null], N: [null, 7] });
  assert.deepEqual(X.jours, { '2026-12-30': { h: 2, v: { A: 15, N: 7 } } });
  V.ranger(X, { a: T + 15 * 24 * H, b: T + (15 * 24 + 1) * H, v: { A: 1 } });
  assert.equal(X.l.length, 1); assert.deepEqual(X.v, { A: [1] }, 'objet sans aucune valeur retiré'); assert.equal(X.jours['2026-12-30'].v.A, 15);
});
test('fichier de la page : ressources farmables seulement, 24 heures au plus, prix de chaque heure', () => {
  const X = vide(); let P = null;
  for (let i = 0; i < 30; i++) { V.ranger(X, { a: T + i * H, b: T + (i + 1) * H, v: { UMBER: i + 1, AUTRE: 1 } }); P = V.page(P, X, { UMBER: 100 + i, AUTRE: 3 }, { UMBER: 'UMBER' }); }
  assert.equal(P.l.length, 24); assert.deepEqual(Object.keys(P.v), ['UMBER']); assert.equal(P.v.UMBER.at(-1), 30); assert.equal(P.v.UMBER[0], 7); assert.equal(P.p.UMBER[0], 106); assert.equal(P.p.UMBER.at(-1), 129);
});
test('attente : on observe si la tâche démarre dans la seconde moitié de l’heure, sinon un relevé suffit', () => {
  const m = x => Date.UTC(2026, 11, 30, 20, x);
  assert.equal(V.fenetre(m(10)), null); assert.deepEqual(V.fenetre(m(35)), [m(51), m(61)]); assert.deepEqual(V.fenetre(m(53)), [m(53), m(61)]); assert.equal(V.fenetre(m(54)), null, 'trop tard');
});
