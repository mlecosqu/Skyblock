const test = require('node:test'), assert = require('node:assert');
global.window = {}; require('../assets/langue.js'); require('../data/arbres.js');
const C = require('../assets/arbres-calc.js'), W = window.ARBRES, somme = (A, m) => A.perks.filter(p => !m || p[5] === m).reduce((s, p) => s + C.total(p, p[4]), 0);
const proche = (a, b, e = 40) => assert.ok(Math.abs(a - b) <= e, `${a} au lieu de ${b}`);
test('coûts : totaux publiés par le wiki', () => {
  const t = (a, id) => { const p = W[a].perks.find(x => x[0] === id); return C.total(p, p[4]); };
  for (const [a, id, n] of [['hotm', 'mining_speed', 1758267], ['hotm', 'quick_forge', 93838], ['hotm', 'mole', 6646936], ['hotm', 'mining_master', 4705857], ['hotm', 'crystalline', 5335845], ['hotf', 'half_full', 3551741], ['hotf', 'ricochet', 1193169], ['hotf', 'daily_wishes', 110682], ['hotf', 'two_for_one', 2423618]]) proche(t(a, id), n, 5);
  const k = (A, m) => A.coeurs.couts.filter(x => x[0] === m).reduce((s, x) => s + x[1], 0) + somme(A, m);
  proche(k(W.hotm, 'mithril'), 12808220); proche(k(W.hotm, 'gemme'), 32550666); proche(k(W.hotm, 'glacite'), 37479533); proche(k(W.hotf, 'foret'), 14767237); proche(k(W.hotf, 'desert'), 52672500);
});
test('tokens et nombre de perks', () => {
  assert.equal(W.hotm.perks.length, 45); assert.equal(W.hotf.perks.length, 35);
  assert.equal(C.jetons(W.hotm, { palier: 10, coeur: 10 }), 25); assert.equal(C.jetons(W.hotf, { palier: 8, coeur: 5 }), 17); assert.equal(C.jetons(W.hotm, { palier: 4, coeur: 9 }), 7); assert.equal(C.jetons(W.hotm, { palier: 5 }), 10);
  for (const A of Object.values(W)) { assert.equal(new Set(A.perks.map(p => p[0])).size, A.perks.length); assert.equal(A.coeurs.jetons.length, A.coeurs.couts.length + 1); assert.equal(new Set(A.perks.map(p => p[2] + ',' + p[3])).size, A.perks.length); for (const b of A.buts) for (const i of b[3]) assert.ok(A.perks.some(p => p[0] === i), i); assert.ok(C.relie(C.cases(A), new Set(C.cases(A).map(n => n.id)))); }
});
test('ensemble : aussi bon que tous les essais possibles', () => {
  let g = 7; const h = () => (g = (g * 16807) % 2147483647) / 2147483647;
  for (const [A, pal] of [[W.hotm, 4], [W.hotf, 4], [W.hotm, 5]]) {
    const l = C.cases(A).map((n, i) => ({ ...n, i })).filter(n => n.y <= pal), N = l.length;
    // Tous les ensembles reliés, une seule fois.
    const vus = new Set([1]), file = [1]; while (file.length) { const m = file.pop(); for (let i = 0; i < N; i++) if (m >> i & 1) for (const j of l[i].v) if (j < N && !(m >> j & 1)) { const u = m | 1 << j; if (!vus.has(u)) { vus.add(u); file.push(u); } } }
    for (let e = 0; e < 6; e++) {
      const T = 3 + e, val = C.cases(A).map(n => n.y > pal ? null : !n.p ? 0 : h() < .35 ? 0 : h()); let m = 0;
      for (const u of vus) { let t = 0, v = 0; for (let i = 0; i < N; i++) if (u >> i & 1) { t += l[i].p ? 1 : 0; v += val[i]; } if (t <= T && v > m) m = v; }
      const pris = C.ensemble(C.cases(A), val, T), v = C.cases(A).reduce((s, n, i) => s + (pris.has(n.id) ? val[i] : 0), 0); assert.ok(C.relie(C.cases(A), pris)); assert.ok([...pris].filter(i => i !== A.coeur).length <= T); assert.ok(Math.abs(v - m) < 1e-9, `${v} au lieu de ${m}`);
    }
  }
});
const verifier = (A, c, r) => {
  const l = Object.keys(r.niv); assert.ok(l.length <= C.jetons(A, c)); for (const i of l) { const p = A.perks.find(x => x[0] === i); assert.ok(p[3] <= c.palier, i); assert.ok(r.niv[i] >= 1 && r.niv[i] <= p[4]); }
  const s = new Set(l), n = C.cases(A).find(x => !x.p); if (c.palier >= 5 && n.v.some(j => s.has(C.cases(A)[j].id))) s.add(n.id); assert.ok(C.relie(C.cases(A), s), l.join());
  for (const m in A.monnaies) { const d = l.reduce((t, i) => { const p = A.perks.find(x => x[0] === i); return t + (p[5] === m ? C.total(p, r.niv[i]) : 0); }, 0); assert.equal(d, r.depense[m]); if (c.budget?.[m] != null) assert.ok(d <= c.budget[m]); }
  assert.deepEqual([...r.ordre].sort(), [...l].sort()); const pris = new Set([r.ordre[0]]); assert.equal(r.ordre[0], A.perks[0][0]);
};
test('perks exigés, refusés et impossibles', () => {
  const A = W.hotm, c = { palier: 5, coeur: 1, but: 'gemmes', budget: { mithril: 3e5, gemme: 3e5, glacite: 0 }, garder: { quick_forge: 20 }, eviter: ['gem_lover'] }, r = C.optimiser(A, c);
  verifier(A, c, r); assert.equal(r.niv.quick_forge, 20); assert.equal(r.niv.gem_lover, undefined); assert.deepEqual(r.manque, []);
  assert.deepEqual(C.optimiser(A, { ...c, palier: 2 }).manque, ['quick_forge']);
});
test('Sweep : au palier 8, les perks de Sweep sont tous là', () => {
  const r = C.optimiser(W.hotf, { palier: 8, coeur: 5, but: 'sweep', base: { spd: 500, str: 1000 } }); for (const i of ['sweep', 'foraging_madness', 'forest_speed', 'forest_strength']) assert.ok(r.niv[i], i); assert.equal(r.niv.forest_speed, 50);
});
test('écart avec l’arbre du joueur', () => { assert.deepEqual(C.ecart(W.hotm, { mining_speed: 10, pickobulus: 1, mining_fortune: 5 }, { mining_speed: 50, mining_fortune: 5, efficient_miner: 1 }), { retirer: ['pickobulus'], ajouter: ['efficient_miner'], monter: ['mining_speed'], baisser: [] }); });
test('chaque dessin existe, chaque effet cité dans un texte aussi', () => {
  const I = new Function('L', require('node:fs').readFileSync(require('node:path').join(__dirname, '../assets/icones.js'), 'utf8') + ';return Icones')(L), connus = new Set([...I.formes, ...I.cubes]);
  for (const A of Object.values(W)) for (const p of A.perks) { assert.ok(connus.has(p[8].split(',')[0]), p[0] + ' : ' + p[8]); for (const [, k] of p[9].matchAll(/\{(\w+)\}/g)) assert.ok(p[7][k], p[0]); }
});
test('pourquoi : ce qu’un perk ajoute et ce qu’il ouvre', () => {
  const A = W.hotm, c = { palier: 7, coeur: 1, but: 'gemmes' }, r = C.optimiser(A, c); assert.ok(C.apport(A, c, r.niv, 'speedy_mineman') > .1); assert.equal(C.apport(A, c, r.niv, 'mole'), 0); assert.ok(C.ouvre(A, c, r.niv, 'mole').includes('gem_lover')); assert.deepEqual(C.ouvre(A, c, r.niv, 'gem_lover').filter(i => i === 'mole'), []);
  // Un passage ouvre toujours au moins un perk utile : sinon il n'aurait pas dû être pris.
  for (const B of Object.values(W)) for (const b of B.buts) { const k = { palier: B.paliers.length, coeur: 1, but: b[0] }, x = C.optimiser(B, k); for (const i in x.niv) if (!C.utile(B, k, x.niv, i) && !b[3].includes(i)) assert.ok(C.ouvre(B, k, x.niv, i).some(j => C.utile(B, k, x.niv, j) || b[3].includes(j)), `${b[0]} : ${i}`); }
});
