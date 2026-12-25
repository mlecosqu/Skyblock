const test = require('node:test'), assert = require('node:assert');
global.window = {};
for (const f of ['jeu', 'pnj', 'quetes', 'chapitres', 'rift']) require(`../data/${f}.js`);
const { JEU, PNJ, QUETES: Q, CHAPITRES: C, RIFT } = window;

test('journal : identifiants uniques, champs et enchaînements valides', () => {
  const ids = Q.journal.map(q => q.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const q of Q.journal) {
    assert.ok(q.nom && q.ou && q.etapes?.length, q.id);
    assert.ok(['debuts', 'minage', 'agriculture', 'peche', 'foraging', 'combat', 'factions'].includes(q.d), q.id);
    if (q.avant) assert.ok(ids.indexOf(q.avant) >= 0 && ids.indexOf(q.avant) < ids.indexOf(q.id), `${q.id} : quête précédente absente ou placée après`);
    for (const [i, n] of Object.entries(q.items || {})) assert.ok(JEU.noms[i] && n > 0, `${q.id} : objet ${i} inconnu`);
  }
});
test('chapitres : nombre de tâches annoncé par le wiki', () => {
  const attendu = { golemforge: [3, 19], 'deep-caverns': [4, 21 - 1], 'fishing-outpost': [3, 9], 'backwater-bayou': [7, 38], 'lotus-atoll': [7, 47], 'moonglade-marsh': [7, 69], 'torrhus-canyon': [7, 65] };
  for (const c of C) {
    assert.deepEqual([c.ch.length, c.ch.reduce((a, x) => a + x.t.length, 0)], attendu[c.id], c.id);
    assert.ok(PNJ[c.guide], c.guide);
    for (const x of c.ch) assert.equal(new Set(x.t.map(t => t[0])).size, x.t.length);
  }
});
test('Rift : objectifs uniques et PNJ connus', () => {
  for (const z of RIFT) {
    assert.equal(new Set(z.t.map(t => t[0])).size, z.t.length, z.id);
    for (const [n, aide, p] of z.t) { assert.ok(aide, n); if (p) assert.ok(PNJ[p], p); }
  }
});
