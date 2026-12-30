const test = require('node:test'), assert = require('node:assert');
global.window = {};
for (const f of ['maxer', 'metiers-textes', 'jeu', 'flips', 'prix', 'hdv']) require(`../data/${f}.js`);
const C = require('../assets/maxer-calc.js'), M = window.MAXER, S = window.METIERS_TEXTES.sources, max = l => l[4], pres = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} au lieu de ${b}`);

test('Sweep : retrouve les maximums du wiki, ligne par ligne', () => {
  const l = M.foraging.lignes;
  for (const [c, v] of [['fig', 1527.9812], ['mangrove', 1640.0412], ['helix', 1752.1012]]) { pres(C.total(l, max, 'sw', c, o => !o.e), 1211.9912); pres(C.total(l, max, 'sw', c), v); }
});
test('lignes : identifiants uniques, dépendances, cibles et sources valides', () => {
  for (const [m, d] of Object.entries(M)) {
    const ids = d.lignes.map(l => l[0]), cibles = d.cibles.map(c => c[0]), stats = d.stats.flatMap(s => [s[0], s[0] + 'p']);
    assert.equal(new Set(ids).size, ids.length, m); d.sources.split(' ').forEach(s => assert.ok(S[s], s));
    for (const l of d.lignes) {
      const o = l[7] || {}, w = `${m}/${l[0]}`; assert.ok(l[4] >= 1 && l[2] && l[1], w);
      for (const s of [l[3], o.b || {}, ...Object.values(o.sc || {})]) for (const k in s) assert.ok(stats.includes(k), w + k);
      if (o.si) assert.ok(ids.includes(o.si), w); for (const c of [...(o.c || []), ...Object.keys(o.sc || {}), ...Object.keys(o.a || {})]) assert.ok(cibles.includes(c), w + c);
      assert.ok(Object.keys(l[3]).length || o.sc, w);
    }
  }
});
test('familiers et sets : valeurs clés relues dans le jeu', () => {
  const v = (m, i, s, c) => C.valeur(M[m].lignes.find(l => l[0] === i), 1, s, c);
  assert.deepEqual([v('mining', 'scatha', 'mf', 'gemme'), v('mining', 'scatha', 'mf', 'bloc'), v('farming', 'a-helianthus', 'ff', 'ble'), v('foraging', 'sloth', 'sw', 'fig')], [225, 125, 225, 25]);
});
test('achats : tout objet cité est connu', () => {
  const vu = i => i === 'SKYBLOCK_COIN' || window.PRIX.p[i] || window.HDV.p[i] || window.FLIPS.recettes[i] || window.FLIPS.noms?.[i], sans = new Set();
  for (const d of Object.values(M)) for (const l of d.lignes) for (const c of d.cibles) for (const i of Object.keys(C.achats(l, 0, c[0]) || {})) if (!vu(i)) sans.add(i);
  assert.deepEqual([...sans], []);
});
test('une seule ligne par groupe, dépendance et prix', () => {
  const l = [['a', 'G', 'A', { v: 10 }, 1, 'X', '', { x: 'g' }], ['b', 'G', 'B', { v: 15 }, 1, 'Y', '', { x: 'g' }], ['c', 'G', 'C', { v: 2 }, 5, 'Z', '', { u: 1, si: 'b' }], ['d', 'G', 'D', { vp: 10 }, 1, '', '']], e = o => x => o[x[0]] || 0;
  pres(C.total(l, max, 'v'), 27.5); assert.equal(C.total(l, e({ a: 1, c: 5 }), 'v'), 10);
  assert.deepEqual(C.achats(l[2], 2), { Z: 3 }); assert.equal(C.cout({ Z: 3 }, () => null), null); assert.equal(C.cout(null, () => 1), null);
  const s = C.suivants(l, e({ a: 1 }), 'v', undefined, i => ({ X: 1, Y: 10, Z: 1 })[i], () => true); assert.deepEqual(s.map(x => [x.l[0], x.g, x.c]), [['b', 5, 10]]);
  assert.equal(C.achats(['e', '', '', { v: 1 }, 10, '~COMMON:S', ''], 0).S, 96); assert.equal(C.achats(['e', '', '', { v: 1 }, 10, '~LEGENDARY:S', ''], 9).S, 5); assert.equal(C.achats(['f', '', '', { v: 1 }, 10, 'L', ''], 3), null);
});
test('sets de foraging : pièces mélangées, comptées comme dans le menu du jeu (captures du 27 décembre 2026)', () => {
  const l = M.foraging.lignes, e = o => x => o[x[0]] || 0, t = o => C.total(l, e(o), 'sw', 'fig', o => !o.e);
  assert.equal(t({ 'a-fig': .5, 'a-canopy': .5 }), 32); assert.equal(t({ 'a-fig': .5, 'a-canopy': 1 }), 32); assert.equal(t({ 'a-fig': 1, 'a-canopy': 1 }), 40);
  pres(t({ helix: 1, frenzy: 13, etoiles: 5, 'b-hache': 1, 'h-sweep': 26, sloth: .86, 'a-fig': .5, 'a-canopy': .5, gifts: 3 }), 155.5); // le jeu : 156,5 avec le Mangrove Locket (+1), non compté
  const p = C.prixRestant(l, new Set(['FIG_HELMET', 'FIG_CHESTPLATE']), () => 10), s = C.suivants(l, e({ 'a-fig': .5, 'a-canopy': .5 }), 'sw', 'fig', p, o => !o.t).find(x => x.l[0] === 'a-fig'); assert.deepEqual([s.g, s.c], [8, 20]);
});
test('détail du total : la somme des lignes redonne le total', () => {
  for (const d of Object.values(M)) for (const [s] of d.stats) for (const [c] of d.cibles) { const som = k => C.parts(d.lignes, max, k, c).reduce((a, x) => a + x[1], 0); pres(som(s) * (1 + som(s + 'p') / 100), C.total(d.lignes, max, s, c)); }
});
test('boosters de Foraging : pose à l’enclume comptée, valeurs de la 0.27', () => {
  const l = id => M.foraging.lignes.find(x => x[0] === id), prix = () => 100;
  assert.equal(C.cout(C.achats(l('b-hache'), 0, 'fig'), prix), 250100); assert.equal(C.cout(C.achats(l('b-armure2'), 1, 'fig'), prix), 3 * 250100); assert.equal(C.cout(C.achats(l('f-equip'), 0, 'fig'), prix), 4 * 10100);
  for (const [k, c, a, b, d] of [['b', 'sw', 10, 5, 2], ['f', 'fo', 20, 10, 5]]) [['hache', a], ['armure', b], ['equip', d]].forEach(([g, v]) => assert.equal(l(`${k}-${g}`)[3][c] + l(`${k}-${g}2`)[3][c], v));
});
test('shards : celles absorbées entre deux niveaux et celles de la Hunting Box ne se rachètent pas', () => {
  const l = ['e', '', '', { v: 1 }, 10, '~COMMON:S', ''], q = (n, x) => C.achats(l, n, null, x && { S: x }).S;
  assert.equal(q(3), 87); assert.equal(q(3, [12, 0]), 84); assert.equal(q(3, [12, 4]), 80); assert.equal(q(3, [12, null]), 84, 'Hunting Box non lue'); assert.equal(q(0, [null, 4]), 96, 'absorbées inconnues : on ne déduit rien');
  assert.equal(q(3, [12, 200]), 0); assert.equal(q(5, [12, 4]), 74, 'niveau corrigé à la main : la lecture ne compte plus');
  const s = (x, prix) => C.suivants([l], () => 3, 'v', undefined, prix, () => true, 0, { S: x })[0]; assert.deepEqual([s([12, 4], () => 10).c, s([12, 200], () => null).c], [800, 0]);
});
