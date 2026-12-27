const test = require('node:test'), assert = require('node:assert');
global.window = global; require('../assets/langue.js'); for (const f of ['slayers', 'paliers', 'collections', 'chapitres']) require(`../data/${f}.js`);
const P = require('../assets/plan-calc.js'), Calc = require('../assets/calc.js');
const c = (k, g, x = {}) => ({ k, d: k.split(':')[0], g, ...x });
test('plan : cinq au plus, un par domaine, accès puis trajet, puis achat et jeu à tour de rôle', () => {
  const l = [c('slayer:a', 'jeu', { part: .5 }), c('slayer:b', 'jeu', { part: .4 }), c('quete:a', 'jeu', { part: .9 }), c('minions', 'achat', { c: 50 }), c('acc', 'achat', { c: 10 }), c('musee', 'trajet'), c('acces:rift', 'acces')], r = P.composer(l, {}, 0);
  assert.deepEqual(r.l.map(x => x.k), ['acces:rift', 'musee', 'acc', 'quete:a', 'minions']); assert.deepEqual(r.reste.map(x => x.k), ['slayer:a']);
  const s = P.composer(l, { 'slayer:a': 10, musee: 10, acc: 3 }, 5); assert.equal(s.caches, 2); assert.deepEqual(s.l.map(x => x.k), ['acces:rift', 'acc', 'quete:a', 'minions', 'slayer:b'], 'mis de côté, puis de retour');
  assert.deepEqual(P.composer([], {}, 0).l, []);
});
test('accès : le plus proche, rien si le profil ne donne pas le niveau', () => {
  assert.deepEqual(P.acces({ niveauSb: 6, niveaux: { MINING: 10, COMBAT: 3 }, cata: 13 }).map(x => [x.id, x.reste]), [['bazar', 1], ['F5', 1], ['dwarven', 2]]);
  assert.deepEqual(P.acces({ niveauSb: null, niveaux: {}, cata: null }), []); assert.deepEqual(P.acces({ niveauSb: 200, niveaux: { MINING: 60, COMBAT: 60 }, cata: 40 }), []);
});
test('musée : seulement ce qui est possédé, jamais donné et pas porté', () => {
  const C = window.COLLECTIONS, prix = i => ({ ROGUE_SWORD: 100, SPIDER_SWORD: 5 })[i] ?? null, ids = r => r.l.map(x => x.id);
  assert.deepEqual(ids(P.dons(C, [], ['ROGUE_SWORD', 'SPIDER_SWORD', 'PAS_UN_DON'], [], prix)), ['SPIDER_SWORD', 'ROGUE_SWORD']);
  assert.deepEqual(ids(P.dons(C, ['m:SPIDER_SWORD'], ['ROGUE_SWORD', 'SPIDER_SWORD'], ['ROGUE_SWORD'], prix)), []);
  assert.equal(P.dons(C, [], ['ROGUE_SWORD', 'SPIDER_SWORD'], [], i => i === 'SPIDER_SWORD' ? 1e9 : null).autres, 2, 'cher ou sans prix : laissé au joueur');
  const [haut, bas] = Object.entries(C.suite).find(([a, b]) => C.xp[b] && !C.sets[a] && !C.sets[b]); assert.ok(!ids(P.dons(C, ['m:' + haut], [bas], [], () => 1)).includes(bas), 'couvert par un don plus avancé');
  const [set, pieces] = Object.entries(C.sets).find(([k, l]) => l.length > 2 && C.xp[k]); assert.ok(!ids(P.dons(C, [], pieces.slice(1), [], () => 1)).includes(set)); assert.ok(ids(P.dons(C, [], pieces, [], () => 1)).includes(set));
});
test('slayers, collections, chapitres et fairy souls', () => {
  const S = window.SLAYERS.l, z = P.slayers(S, { slayers: { zombie: 900, spider: 30, blaze: 0 }, niveaux: { COMBAT: 12 } }, Calc.slayer);
  assert.deepEqual(z.map(x => [x.s.id, x.n, x.t]), [['zombie', 4, 3], ['spider', 3, 3]]); assert.equal(z[0].boss, 1);
  assert.equal(P.slayers(S, { slayers: { zombie: 5e5 }, niveaux: { COMBAT: 60 } }, Calc.slayer)[0].t, 5); assert.deepEqual(P.slayers(S, { slayers: { zombie: 9e9 }, niveaux: {} }, Calc.slayer), []);
  const [id, , p] = window.PALIERS.col.FARMING[1], q = P.collections(window.PALIERS.col, { [id]: p[0][0] - 1 }); assert.deepEqual([q[0].id, q[0].k, q[0].manque], [id, 1, 1]);
  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), g = window.CHAPITRES[1], faits = g.ch[0].t.slice(1).map(([n]) => `c:${g.id}:1:${slug(n)}`), h = P.chapitres(window.CHAPITRES, faits);
  assert.equal(h[0].id, g.id + '-1'); assert.equal(h[0].reste, 1); assert.equal(P.chapitres(window.CHAPITRES, []).length, window.CHAPITRES.length);
  assert.equal(P.ames(228, 295).manque, 2); assert.equal(P.ames(230, 295).manque, 5); assert.equal(P.ames(291, 295).manque, 4); assert.equal(P.ames(295, 295), null); assert.equal(P.ames(null, 295), null);
});
