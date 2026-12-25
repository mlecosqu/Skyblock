const { test } = require('node:test'), assert = require('node:assert/strict');
global.window = {};
require('../data/coffres.js'); require('../data/etages.js');
const C = require('../assets/coffres.js'), L = window.COFFRES;

test('le tirage retrouve les chances moyennes du wiki, coffre par coffre', () => {
  assert.equal(L.length, 76);
  let n = 0;
  for (const c of L) {
    const t = C.tirages(c.l, c.q), ch = C.chances(c.l, t);
    assert.ok(Math.abs(t.fin.reduce((s, x) => s + x[0], 0) - 1) < 1e-9);
    c.l.forEach((x, i) => { if (x[2] === 1) return; n++; assert.ok(Math.abs(ch[i] * 100 - c.m[i]) < .02, `${c.e} ${c.t} ${x[0]} : ${ch[i] * 100} au lieu de ${c.m[i]}`); });
  }
  assert.ok(n > 1300);
});
test('le meilleur coffre et la clé : comparaison avec toutes les combinaisons', () => {
  const g = [[[10, .3], [-5, .7]], [[8, .5], [1, .5]], [[20, .1], [3, .2], [-1, .7]]], prix = 2;
  let un = 0, deux = 0;
  for (const a of g[0]) for (const b of g[1]) for (const c of g[2]) { const p = a[1] * b[1] * c[1], s = [a[0], b[0], c[0]].sort((x, y) => y - x); un += p * Math.max(0, s[0]); deux += p * Math.max(0, s[1] - prix); }
  const m = C.meilleurs(g, prix);
  assert.equal(m.typique, 8);
  assert.ok(Math.abs(m.un - un) < 1e-9); assert.ok(Math.abs(m.deux - deux) < 1e-9); assert.ok(Math.abs(m.choix.reduce((a, b) => a + b) - 1) < 1e-9);
});
test('gain d\'un coffre : base, suppléments et butin garanti', () => {
  const l = [['A', 5, 100, 1, 1], ['B', 0, 100, 3, 1], ['ESSENCE_WITHER', 0, 0, 0, 4], ['C', 0, 0, 0, 1, .5]], v = { A: 25, B: 2, ESSENCE_WITHER: 1, C: 6 };
  const g = C.gains(l, 10, C.tirages(l, 120), x => v[x[0]] * x[4]);
  assert.deepEqual(g.map(x => [x[0], x[1]]), [[17, .25], [-1, .75]]); assert.equal(C.moyenne(g), 3.5); assert.equal(C.rentable(g), .25); assert.equal(C.qualite(240, true), 252);
});
test('fiches des étages complètes', () => {
  assert.equal(Object.keys(window.ETAGES).length, 7);
  for (const f of Object.values(window.ETAGES)) { for (const k of ['n', 'p', 'x', 'm', 'w']) assert.ok(f[k].length, f.b + k); assert.ok(f.r && Object.keys(f.c).every(k => ['tous', 'berserk', 'mage', 'archer', 'tank', 'healer'].includes(k))); }
});
