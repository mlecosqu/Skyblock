const test = require('node:test'), assert = require('node:assert');
global.window = {}; require('../assets/langue.js'); require('../data/arbres.js');
const C = require('../assets/arbres-calc.js'), W = window.ARBRES;
const verifier = (A, c, r) => {
  const l = Object.keys(r.niv); assert.ok(l.length <= C.jetons(A, c)); for (const i of l) { const p = A.perks.find(x => x[0] === i); assert.ok(p[3] <= c.palier, i); assert.ok(r.niv[i] >= 1 && r.niv[i] <= p[4]); }
  const s = new Set(l), n = C.cases(A).find(x => !x.p); if (c.palier >= 5 && n.v.some(j => s.has(C.cases(A)[j].id))) s.add(n.id); assert.ok(C.relie(C.cases(A), s), l.join());
  for (const m in A.monnaies) { const d = l.reduce((t, i) => { const p = A.perks.find(x => x[0] === i); return t + (p[5] === m ? C.total(p, r.niv[i]) : 0); }, 0); assert.equal(d, r.depense[m]); if (c.budget?.[m] != null) assert.ok(d <= c.budget[m]); }
  assert.deepEqual([...r.ordre].sort(), [...l].sort()); const pris = new Set([r.ordre[0]]); assert.equal(r.ordre[0], A.perks[0][0]);
};
test('hotm : un arbre valable pour chaque but, palier et budget', () => {
  for (const A of [W.hotm]) for (const b of A.buts) for (const palier of [1, 3, 5, 7, A.paliers.length]) for (const x of [null, 0, 50000, 2e6]) {
    const c = { palier, coeur: 1, but: b[0], budget: x === null ? {} : Object.fromEntries(Object.keys(A.monnaies).map(m => [m, x])), base: { jou: 3 } }; verifier(A, c, C.optimiser(A, c));
  }
});
test('hotm : jamais moins bon avec plus de poudre, de tokens ou un palier de plus', () => {
  for (const A of [W.hotm]) for (const b of A.buts.filter(b => !b[3].length)) {
    let av = -1; for (const x of [0, 1e4, 1e5, 1e6, 1e7]) { const r = C.optimiser(A, { palier: A.paliers.length, coeur: 1, but: b[0], budget: Object.fromEntries(Object.keys(A.monnaies).map(m => [m, x])) }); assert.ok(r.note >= av - 2e-3, `${b[0]} ${x} : ${r.note} après ${av}`); av = r.note; }
    av = -1; for (let p = 1; p <= A.paliers.length; p++) { const r = C.optimiser(A, { palier: p, coeur: 1, but: b[0] }); assert.ok(r.note >= av - 1e-9, `${b[0]} palier ${p}`); av = r.note; }
  }
});
test('hotm : poudre à gagner pour tout maxer, et niveaux du joueur déduits', () => {
  const A = W.hotm, c = { palier: 7, coeur: 1, but: 'gemmes' }, r = C.reste(A, c, {});
  // Totaux publiés par le wiki, Core compris, à l'arrondi près.
  for (const [m, n] of [['mithril', 12808220], ['gemme', 32550666], ['glacite', 37479533]]) { assert.ok(Math.abs(r[m].reste - n) <= 40, m); assert.equal(r[m].fait, 0); }
  // À la main : Mining Speed coûte la somme des cubes de 3 à 51 ; Core 4 = 50 000 + 100 000 Mithril, puis 200 000 Gemstone.
  let cubes = 0; for (let i = 3; i <= 51; i++) cubes += i ** 3; const x = C.reste(A, { ...c, coeur: 4 }, { mining_speed: 50, pickobulus: 1 }); assert.equal(x.mithril.fait, cubes + 150000); assert.equal(x.gemme.fait, 200000); assert.equal(x.mithril.reste, r.mithril.reste - cubes - 150000); assert.equal(x.glacite.reste, r.glacite.reste);
  const fini = C.reste(A, { ...c, coeur: 10 }, Object.fromEntries(A.perks.map(p => [p[0], p[4]]))); for (const m in A.monnaies) assert.equal(fini[m].reste, 0);
});
test('hotm : la poudre d’un perk hors de la cible est rendue, jamais comptée au-delà du besoin', () => {
  const A = W.hotm, c = { coeur: 10 }, cible = { mining_speed: 10 }; assert.equal(C.reste(A, c, { mining_fortune: 50 }, cible).mithril.reste, 0); assert.equal(C.reste(A, c, {}, cible).mithril.reste, C.total(A.perks[0], 10)); assert.ok(C.reste(A, c, { mining_fortune: 5 }, cible).mithril.reste < C.total(A.perks[0], 10));
});
test('hotm : un coût introuvable rend le total inconnu, jamais nul', () => {
  const A = { ...W.hotm, perks: W.hotm.perks.map(p => p[0] === 'mole' ? p.map((x, i) => i === 6 ? 0 : x) : p) }, r = C.reste(A, { coeur: 1 }, {}); assert.equal(r.gemme.reste, null); assert.deepEqual(r.gemme.inconnus, ['mole']); assert.ok(r.mithril.reste > 0);
  for (const B of Object.values(W)) for (const p of B.perks) assert.ok(C.coutConnu(p), p[0]);
});
test('hotm : le chemin le plus court ne demande jamais plus de poudre que l’arbre fini', () => {
  const A = W.hotm; for (const b of A.buts) for (const palier of [1, 5, 7, 10]) {
    const moi = { mining_speed: 12 }, f = C.finir(A, { palier, coeur: 1, but: b[0] }, moi);
    for (const m in A.monnaies) { assert.ok(f.arbre.depense[m] <= f.fin.depense[m], `${b[0]} ${palier} ${m}`); assert.ok(f.manque[m].reste <= f.tout[m].reste); for (const x of f.achats[m]) assert.ok(x.n > x.de && x.cout > 0 && x.n <= f.arbre.niv[x.id]); for (let i = 1; i < f.achats[m].length; i++) assert.ok(f.achats[m][i - 1].r >= f.achats[m][i].r); }
  }
  const tout = Object.fromEntries(A.perks.map(p => [p[0], p[4]])), z = C.finir(A, { palier: 10, coeur: 10, but: 'gemmes' }, tout); assert.equal(z.arbre, null); for (const m in A.monnaies) assert.equal(z.manque[m].reste, 0);
});
test('hotm : la poudre par commission dite sur la page est celle des règles', () => {
  const lire = f => require('node:fs').readFileSync(require('node:path').join(__dirname, '..', f), 'utf8'), t = lire('data/regles.js'), p = lire('assets/arbres.js');
  for (const n of ['500 Mithril', '1,000 Gemstone', '1,500 Glacite']) { assert.ok(t.includes(n), n); assert.ok(p.includes(n), n); }
});
test('hotm : spécialisations Flint et Forge, perks connus, sources datées, joueur trop bas prévenu', () => {
  const A = W.hotm, but = i => A.buts.find(b => b[0] === i), stats = new Set(A.perks.flatMap(p => Object.keys(p[7]))), arbre = (b, palier, plus = {}) => C.optimiser(A, { palier, coeur: 1, but: b, ...plus });
  for (const i of ['flint', 'forge']) {
    const b = but(i), s = b[5]; assert.ok(s, i); assert.match(s.lu, /^2026-\d\d-\d\d$/); assert.ok(s.src.length && s.pour.length); for (const [n, u] of s.src) assert.ok(n && u.startsWith('https://'), u);
    for (const p of b[3]) assert.ok(A.perks.some(x => x[0] === p), p); for (const k of b[2].flatMap(f => f[1])) assert.ok(stats.has(k), k);
  }
  assert.ok(but('flint')[5].flou.length);
  // Flint : les quatre perks du guide au maximum dès le palier 7, sans Sky Mall (îles de minage seulement) ni niveaux de Mining Speed.
  const f = arbre('flint', 7); for (const p of ['mining_fortune', 'efficient_miner', 'blockhead', 'fortunate_mineman']) assert.equal(f.niv[p], A.perks.find(x => x[0] === p)[4], p); assert.equal(f.niv.sky_mall, undefined); assert.equal(f.niv.mining_speed, 1);
  // Forge : Quick Forge au bout du chemin, dès le palier 3 et ses 5 tokens ; avant, il n'est jamais proposé.
  for (const p of [3, 7, 10]) { const r = arbre('forge', p); assert.equal(r.niv.quick_forge, 20); assert.equal(r.pris, 5); assert.equal(r.ordre.at(-1), 'quick_forge'); assert.ok(Math.abs(C.apport(A, { palier: p, but: 'forge' }, r.niv, 'quick_forge') - 3 / 7) < 1e-9); }
  assert.equal(arbre('forge', 2).niv.quick_forge, undefined);
  const peu = arbre('forge', 3, { budget: { mithril: 10000, gemme: 0, glacite: 0 } }); assert.ok(peu.niv.quick_forge > 1 && peu.niv.quick_forge < 20); assert.ok(peu.depense.mithril <= 10000);
});
