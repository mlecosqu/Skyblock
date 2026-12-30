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

// Shards conseillées (demande de Moran, 30 décembre 2026).
for (const f of ['attributs', 'flips', 'sources', 'descriptions', 'prix']) require(`../data/${f}.js`);
const { ECLATS } = require('../assets/maxer-calc.js'), Calc = require('../assets/calc.js'), W = window;
const vrai = (k, prix = (id, q) => Calc.acheter(W.PRIX.p, id, q, 'direct')) => C.shards(T.shards[k], { attributs: W.ATTRIBUTS, eclats: W.FLIPS.eclats, pas: ECLATS, ecarts: T.shardsEcarts, prix });
test('shards : tri par valeur, autres unités ensuite, effets sous condition à part', () => {
  const o = { attributs: [['C1', '2'], ['C2', '5'], ['C3', '50%'], ['C4', '90'], ['C5', null]].map(([id, v]) => ({ id, v, n: id, t: id, ...(v && { a: '+' + v, b: 'x' }) })), eclats: ['C1', 'C2', 'C3', 'C4', 'C5'].map(id => ({ id, b: 'S_' + id, n: id })), pas: ECLATS, prix: (id, q) => ({ cout: q * 3, profond: true }) };
  const [g] = C.shards([['X', 'C5 C3 C4* C1 C2 C9', 'C2']], o);
  assert.deepEqual(g.toujours.map(x => x.id), ['C2', 'C1', 'C5', 'C3', 'C4']); assert.deepEqual(g.cas.map(x => x.id), ['C2']);
  assert.deepEqual([g.toujours[0].q, g.toujours[0].un, g.toujours[0].tout], [96, 3, 288]); assert.equal(g.toujours[2].b, null);
  assert.deepEqual(C.shards([['X', 'C9', '']], o), []); assert.deepEqual(C.shards([], o), []); assert.deepEqual(C.shards(undefined, o), []);
});
test('shards : prix introuvable = null, jamais 0 ; carnet trop court signalé', () => {
  for (const g of vrai('mining', () => null)) for (const s of [...g.toujours, ...g.cas]) assert.deepEqual([s.un, s.tout, s.profond], [null, null, false]);
  const [s] = C.shards([['X', 'C36', '']], { attributs: W.ATTRIBUTS, eclats: W.FLIPS.eclats, pas: ECLATS, prix: (id, q) => Calc.acheter({ [id]: [10, 5, 0, 0, [[4, 10], [6, 20]]] }, id, q, 'direct') })[0].toujours;
  assert.deepEqual([s.un, s.tout, s.profond], [10, 40 + 120 + 86 * 20, false]);
});
test('shards : sources contradictoires, la valeur basse et la note', () => {
  const s = vrai('mining')[0].cas.find(x => x.id === 'R33'); assert.deepEqual([s.a, s.b], ['+10', '+100']); assert.ok(s.note);
});
test('shards : chaque numéro existe, une seule fois par métier, et correspond au texte du jeu', () => {
  const noms = [...Q, ...Object.keys(T.autres)]; assert.deepEqual(Object.keys(T.shards).sort(), noms.sort());
  const jeu = new Map(); for (const l of Object.values(W.SOURCES)) if (Array.isArray(l)) for (const x of l) if (/^SHARD_/.test(x?.[0])) jeu.set(x[0], x[2]);
  let compares = 0;
  for (const [k, g] of Object.entries(T.shards)) {
    const ids = g.flatMap(x => (x[1] + ' ' + x[2]).replace(/\*/g, '').split(' ').filter(Boolean)); assert.equal(new Set(ids).size, ids.length, k);
    const vus = vrai(k).flatMap(x => [...x.toujours, ...x.cas]); assert.equal(vus.length, ids.length, k);
    for (const s of vus) { const a = W.ATTRIBUTS.find(a => a.id === s.id), t = jeu.get(s.objet); if (!t || !a.v || T.shardsEcarts[s.id]) continue; compares++; assert.ok((t.match(/[\d.]+/g) || []).some(x => parseFloat(x) === Math.abs(parseFloat(a.v))), `${s.nom} : ${t}`); }
  }
  assert.ok(compares > 40, String(compares)); assert.deepEqual(T.shards.CARPENTRY, []);
  const sweep = vrai('foraging')[0]; assert.equal(sweep.titre, 'Sweep'); assert.deepEqual(sweep.cas.slice(0, 3).map(s => s.nom), ['Vulture', 'Heron', 'Crow']);
});
