const test = require('node:test'), assert = require('node:assert');
global.window = {}; require('../assets/langue.js'); require('../data/arbres.js');
const C = require('../assets/arbres-calc.js'), W = window.ARBRES;
const verifier = (A, c, r) => {
  const l = Object.keys(r.niv); assert.ok(l.length <= C.jetons(A, c)); for (const i of l) { const p = A.perks.find(x => x[0] === i); assert.ok(p[3] <= c.palier, i); assert.ok(r.niv[i] >= 1 && r.niv[i] <= p[4]); }
  const s = new Set(l), n = C.cases(A).find(x => !x.p); if (c.palier >= 5 && n.v.some(j => s.has(C.cases(A)[j].id))) s.add(n.id); assert.ok(C.relie(C.cases(A), s), l.join());
  for (const m in A.monnaies) { const d = l.reduce((t, i) => { const p = A.perks.find(x => x[0] === i); return t + (p[5] === m ? C.total(p, r.niv[i]) : 0); }, 0); assert.equal(d, r.depense[m]); if (c.budget?.[m] != null) assert.ok(d <= c.budget[m]); }
  assert.deepEqual([...r.ordre].sort(), [...l].sort()); const pris = new Set([r.ordre[0]]); assert.equal(r.ordre[0], A.perks[0][0]);
};
test('hotf : un arbre valable pour chaque but, palier et budget', () => {
  for (const A of [W.hotf]) for (const b of A.buts) for (const palier of [1, 3, 5, 7, A.paliers.length]) for (const x of [null, 0, 50000, 2e6]) {
    const c = { palier, coeur: 1, but: b[0], budget: x === null ? {} : Object.fromEntries(Object.keys(A.monnaies).map(m => [m, x])), base: { jou: 3 } }; verifier(A, c, C.optimiser(A, c));
  }
});
test('hotf : jamais moins bon avec plus de poudre, de tokens ou un palier de plus', () => {
  for (const A of [W.hotf]) for (const b of A.buts.filter(b => !b[3].length)) {
    let av = -1; for (const x of [0, 1e4, 1e5, 1e6, 1e7]) { const r = C.optimiser(A, { palier: A.paliers.length, coeur: 1, but: b[0], budget: Object.fromEntries(Object.keys(A.monnaies).map(m => [m, x])) }); assert.ok(r.note >= av - 2e-3, `${b[0]} ${x} : ${r.note} après ${av}`); av = r.note; }
    av = -1; for (let p = 1; p <= A.paliers.length; p++) { const r = C.optimiser(A, { palier: p, coeur: 1, but: b[0] }); assert.ok(r.note >= av - 1e-9, `${b[0]} palier ${p}`); av = r.note; }
  }
});
