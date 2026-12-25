const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), vm = require('node:vm'), C = require('../assets/collections-calc.js');
const lire = f => { const c = { window: {} }; vm.runInNewContext(fs.readFileSync(`${__dirname}/../data/${f}.js`, 'utf8'), c); return c.window; };

test('paliers : atteint, suivant, reste, XP', () => {
  const l = [[50, ['a'], 4], [100, ['b'], 4], [250, [], 4]];
  assert.deepEqual(C.paliers(l, 120), { atteint: 2, suivant: l[2], manque: 130, max: 130, xp: 8, xpMax: 12 });
  assert.equal(C.paliers(l, 50).atteint, 1); assert.equal(C.paliers(l, 49).atteint, 0);
  assert.equal(C.paliers(l, 9999).suivant, null); assert.equal(C.paliers(l, null).manque, 50);
});
test('panier : le moins cher par point, jamais au-dessus du budget, prix inconnus écartés', () => {
  const l = [{ id: 'a', c: 100, g: 1 }, { id: 'b', c: 150, g: 5 }, { id: 'c', c: null, g: 9 }, { id: 'd', c: 60, g: 1 }];
  const r = C.panier(l, 220); assert.deepEqual(r.pris.map(x => x.id), ['b', 'd']); assert.equal(r.cout, 210); assert.equal(r.gain, 6);
  assert.equal(C.panier(l, null).gain, 7); assert.equal(C.panier(l, 0).pris.length, 0);
});
test('panier : un don plus avancé compte aussi pour ceux qu\'il remplace, une seule fois', () => {
  const l = [{ id: 'bas', c: 50, g: 2 }, { id: 'haut', c: 60, g: 3, avec: ['bas'] }];
  const r = C.panier(l, null); assert.deepEqual(r.pris.map(x => [x.id, x.g]), [['haut', 5]]); assert.equal(r.cout, 60);
});
test('accessoires : une version par famille, améliorations enchaînées, budget tenu', () => {
  const f = [[{ id: 'a1', mp: 3 }, { id: 'a2', mp: 5 }, { id: 'a3', mp: 8 }], [{ id: 'b1', mp: 16 }], [{ id: 'c1', mp: null }]];
  const prix = [[30, 100, 1000], [800], [1]], cout = (i, de, k) => prix[i][k] - (de < 0 ? 0 : prix[i][de]);
  const r = C.plan(f, {}, 900, cout);
  assert.deepEqual(r.pris.map(x => [x.id, x.c, x.g]), [['a2', 100, 5], ['b1', 800, 16]]);
  assert.equal(r.cout, 900); assert.equal(r.gain, 21);
  assert.equal(C.plan(f, { 0: 2, 1: 0 }, null, cout).pris.length, 0);
  assert.equal(C.plan(f, {}, null, cout).gain, 24);
  assert.equal(C.plan(f, {}, 29, cout).pris.length, 0);
});
test('données : familles complètes, sans doublon, de la plus faible à la plus forte', () => {
  const { ACCESSOIRES: A } = lire('accessoires'), tous = A.familles.flat();
  assert.equal(new Set(tous).size, tous.length); assert.equal(tous.length, Object.keys(A.noms).length);
  for (const f of A.familles) for (let i = 1; i < f.length; i++) assert.ok((A.mp[f[i]] || 0) >= (A.mp[f[i - 1]] || 0), f[i]);
  assert.ok(!tous.some(i => /^PERSONAL_COMPACTOR_[4-7]000$/.test(i)));
});
test('données : paliers de collection croissants', () => {
  const { PALIERS: P } = lire('paliers');
  for (const l of Object.values(P.col)) for (const [id, nom, p] of l) { assert.ok(nom && p.length, id); p.forEach((x, i) => assert.ok(!i || x[0] > p[i - 1][0], id)); }
});
