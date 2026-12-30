const { test } = require('node:test'), assert = require('node:assert/strict');
global.window = {};
for (const f of ['pnj', 'objets', 'quetes', 'slayers', 'repetables', 'jeu']) require(`../data/${f}.js`);
const Calc = require('../assets/calc.js'), { SLAYERS: { l: S }, FACTIONS: F, ECHANGES: E, PNJ, OBJETS: O } = window;

test('slayers : niveaux croissants et champs complets', () => {
  assert.equal(S.length, 6);
  for (const s of S) {
    assert.ok([4, 5].includes(s.t.length), s.id); assert.equal(s.n.length, s.id === 'vampire' ? 5 : 9);
    for (const k of [0, 1, 2, 3]) s.t.forEach((t, i) => assert.ok(t.length === 6 && (!i || t[k] > s.t[i - 1][k]), `${s.id} ${i + 1}`));
    s.n.forEach((n, i) => assert.ok(n.length === 4 && n[1] && (!i || n[0] > s.n[i - 1][0]), `${s.id} niveau ${i + 1}`));
    for (const a of s.a) assert.ok(a.length === 4 && a[0] >= 1 && a[0] <= s.t.length && a[2], s.id);
  }
});
test('slayers : boss à tuer et coût', () => {
  const t = S[0].t, r = Calc.slayer(t, 0, 1e6);
  assert.deepEqual([r[3].n, r[3].total, r[3].combat], [2000, 1e8, 1e7]);
  assert.equal(Calc.slayer(t, 0, 1e6, { bonus: 0.25 })[3].n, 1600);
  assert.equal(Calc.slayer(t, 999, 1000)[4].n, 1);
  assert.equal(Calc.slayer(t, 5, 5)[0].total, 0);
  assert.equal(Calc.slayer(t, 0, 5, { cout: 0.48 })[0].total, 960);
});
test('factions et échanges : identifiants uniques, PNJ et objets connus', () => {
  const ids = [...E.contacts, ...E.autres].map(c => c.id), sans = [];
  assert.equal(new Set(ids).size, ids.length); assert.equal(new Set(F.jour.map(j => j[0])).size, F.jour.length);
  for (const c of [...E.contacts, ...E.autres]) { if (!PNJ[c.pnj]) sans.push(c.nom); for (const [i, n] of Object.entries(c.i || {})) assert.ok(O[i]?.n && O[i].n !== i && n > 0, `${c.nom} : ${i}`); }
  assert.deepEqual(sans, ['Tomioka', 'Trinity', 'Phillip']);
  for (const j of F.jour) if (j[5]) assert.ok(PNJ[j[5]], j[5]);
  for (const t of F.types) for (const i of t.obj || []) assert.ok(O[i]?.n, i);
});
test('quêtes retirées du jeu : aucune quête active n’en dépend', () => {
  const J = window.QUETES.journal, r = new Set(J.filter(q => q.retiree).map(q => q.id));
  assert.deepEqual([...r], ['time-to-mine', 'lost-and-found', 'going-deeper', 'helpful-miner', 'there-are-dwarves']);
  for (const q of J) assert.ok(!r.has(q.avant), q.id);
});
