const test = require('node:test'), assert = require('node:assert'), fs = require('fs');
global.window = {};
for (const f of ['metiers', 'metiers-textes']) require(`../data/${f}.js`);
const C = require('../assets/metiers-calc.js'), D = window.METIERS, T = window.METIERS_TEXTES, Q = ['farming', 'mining', 'fishing', 'foraging'];

test('formules : exemples du wiki', () => {
  assert.equal(C.mult(260), 3.6);
  assert.equal(C.ticksBloc(30, 201, 60) < 4.5, true); assert.equal(C.ticksBloc(30, 1800, 60), 4); assert.equal(C.ticksBloc(30, 1801, 60), 1); assert.equal(C.ticksBloc(500, 0, 60), Infinity);
  assert.equal(C.attente(0, 300), 17.5); assert.equal(C.attente(900, 300), 2.5);
  const fig = T.foraging.cibles.find(c => c[0] === 'fig')[3];
  assert.equal(C.buches(fig, 62), 10); assert.equal(C.buches(fig, 9999), 20); assert.equal(C.buches(fig, 0), 0);
  assert.ok(Math.abs(C.casse(10, 45.4545) - .2) < 1e-4);
});
test('XP entre deux niveaux', () => {
  assert.equal(C.manque(D.niveaux.FARMING.x, 0, 10), 9925); assert.equal(C.manque(D.niveaux.FARMING.x, 25, 50), 55172425 - 3022425); assert.equal(C.manque([50, 175], 1, 2, 500), 0);
  assert.equal(C.actions(100, 4, 25), 20);
});
test('choix du stuff : budget respecté, set pris malgré un premier achat peu rentable', () => {
  const l = { a: [{ id: 'a1', c: 10, v: 5 }, { id: 'a2', c: 50, v: 6 }], b: [{ id: 'b1', c: 10, v: 5 }, { id: 'b2', c: 50, v: 6 }] }, ens = [{ a: l.a[1], b: l.b[1] }];
  const noter = c => (c.a?.v || 0) + (c.b?.v || 0) + (c.a?.id === 'a2' && c.b?.id === 'b2' ? 20 : 0);
  assert.equal(C.choisir(l, ens, 100, noter).note, 32);
  const r = C.choisir(l, ens, 60, noter); assert.ok(r.cout <= 60); assert.equal(r.note, 11);
  assert.equal(C.choisir(l, ens, 0, noter).cout, 0); assert.equal(C.suivants(l, ens, r, noter)[0].g > 0, true);
});
test('textes : identifiants, sources et phases valides', () => {
  const src = s => s.split(' ').forEach(k => assert.ok(T.sources[k], k));
  for (const q of Q) {
    const m = T[q], max = D.niveaux[m.skill].x.length;
    m.ensembles.forEach(e => Object.entries(e.p).forEach(([p, i]) => assert.equal(D.pieces[i]?.e, p, i)));
    m.familiers.forEach(f => assert.ok(Object.keys(D.familiers).some(k => k.startsWith(f + ';')), f));
    [...(m.eau || []), ...(m.lave || [])].forEach(i => assert.ok(D.pieces[i], i));
    let n = 0; for (const [a, b, , s] of m.phases) { assert.equal(a, n); n = b + 1; src(s); } assert.equal(n, max + 1, q);
    m.reglages.forEach(r => src(r[2])); m.methodes.forEach(r => { assert.ok(r[1] > 0); src(r[3]); }); src(m.erreursS);
  }
  Object.entries(T.autres).forEach(([k, v]) => { assert.ok(D.niveaux[k]); src(v.at(-1)); });
});
