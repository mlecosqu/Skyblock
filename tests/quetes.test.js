const test = require('node:test'), assert = require('node:assert');
global.window = {};
for (const f of ['jeu', 'pnj', 'quetes', 'chapitres', 'rift', 'reperes', 'objets']) require(`../data/${f}.js`);
const { JEU, PNJ, QUETES: Q, CHAPITRES: C, RIFT, LIEUX, REPERES: R, OBJETS: O } = window;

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
  // Deep Caverns : le wiki annonce 21 tâches mais n'en liste que 20 : celle de Guy a été retirée avant la 0.28.
  const attendu = { golemforge: [3, 19], 'deep-caverns': [4, 20], 'fishing-outpost': [3, 9], 'backwater-bayou': [7, 38], 'lotus-atoll': [7, 47], 'moonglade-marsh': [7, 69], 'torrhus-canyon': [7, 65] };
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
test('repères : tâches, lieux et objets existent tous', () => {
  const taches = new Set([...C.flatMap(c => c.ch.flatMap(x => x.t.map(t => t[0]))), ...RIFT.flatMap(z => z.t.map(t => t[0])), ...Q.journal.map(q => 'q:' + q.id)]);
  for (const [k, r] of Object.entries(R)) {
    assert.ok(taches.has(k), `tâche inconnue : ${k}`);
    for (const l of r.l || []) assert.ok(Array.isArray(l) ? l.length === 5 : LIEUX[l] || PNJ[l], `${k} : lieu ${l}`);
    for (const i of r.i || []) assert.ok(O[i], `${k} : objet ${i}`);
  }
  for (const q of Q.journal) for (const n of q.pnj || []) assert.ok(LIEUX[n] || PNJ[n], `${q.id} : ${n} sans position`);
});
test('repères : parler, acheter, fabriquer ou entrer donne toujours un lieu ou un objet', () => {
  const l = [...C.flatMap(c => c.ch.flatMap(x => x.t)), ...RIFT.flatMap(z => z.t)];
  for (const [n, , p] of l) if (/^(Talk|Buy|Purchase|Craft|Hold|Forge|Wear|Enter)\b/.test(n)) assert.ok(p || R[n], n);
  assert.deepEqual(O.IRON_PICKAXE.v, [['Thomas Pickson Jr.', { SKYBLOCK_COIN: 25 }, 1]]);
});
test('Infiltrer le bastion : trouvable, avec trajet, falaise et recherches', () => {
  const l = Q.journal.filter(q => q.alias?.includes('Infiltrate the Bastion')), q = l[0];
  assert.deepEqual(l.map(x => x.id), ['recover-lost-research']); assert.ok(q.alias.includes('Infiltrer le bastion'));
  assert.equal(q.carte, 'Crimson Isle'); for (const e of q.trajets.flatMap(t => t.l)) assert.match(e, /X -\d+, Y \d+, Z -\d+/);
  for (const p of ['X -612, Y 154, Z -893', 'X -684, Y 124, Z -1048']) assert.ok(q.etapes.some(e => e.includes(p)), p);
});
test('apprenti du Dean : position donnée avant l’appel à Captain Ahone', () => {
  const e = Q.journal.find(q => q.id === 'find-apprentice').etapes, n = e.findIndex(x => x.includes('X -521, Y 104, Z -916'));
  assert.ok(n >= 0 && /Abiphone/.test(e[n + 1]));
});
test('fiches relues sur le wiki : sources et date, agriculture, minage, débuts, pêche, foraging, combat et factions faits', () => {
  for (const q of Q.journal) { assert.equal(!!q.src, !!q.lu, q.id); if (q.src) { assert.ok(q.src.length && q.src.every(p => /^[\w'()-]+$/.test(p)), q.id); assert.match(q.lu, /^2\d{3}-\d\d-\d\d$/, q.id); } }
  for (const q of Q.journal.filter(x => ['agriculture', 'minage', 'debuts', 'peche', 'foraging', 'combat', 'factions'].includes(x.d) && !x.retiree)) assert.ok(q.src, q.id);
});

test('chapitres relus sur le wiki : sources, date et chemins à pied', () => {
  for (const id of ['golemforge', 'deep-caverns']) { const c = C.find(x => x.id === id); assert.ok(c.src.length && /^\d{4}-\d\d-\d\d$/.test(c.lu), id); }
  for (const [n, r] of Object.entries(R)) if (r.c) { assert.ok(r.c.length > 2, n); for (const e of r.c.slice(1)) assert.match(e, /^X -?\d+, Y \d+, Z -?\d+/, n); }
});
