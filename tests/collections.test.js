const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), vm = require('node:vm'), C = require('../assets/collections-calc.js');
const lire = f => { const c = { window: {} }; vm.runInNewContext(fs.readFileSync(`${__dirname}/../data/${f}.js`, 'utf8'), c); return c.window; };

test('paliers : atteint, suivant, reste, XP', () => {
  const l = [[50, ['a'], 4], [100, ['b'], 4], [250, [], 4]];
  assert.deepEqual(C.paliers(l, 120), { atteint: 2, suivant: l[2], manque: 130, max: 130, xp: 8, xpMax: 12 });
  assert.equal(C.paliers(l, 50).atteint, 1); assert.equal(C.paliers(l, 49).atteint, 0);
  assert.equal(C.paliers(l, 9999).suivant, null); assert.equal(C.paliers(l, null).manque, 50);
});
test('panier : le moins cher par point, jamais au-dessus du budget, prix inconnus écartés', () => {
  const l = [{ id: 'a', c: 100, g: 1 }, { id: 'b', c: 150, g: 5 }, { id: 'c', c: null, g: 9 }, { id: 'd', c: 60, g: 1 }];
  const r = C.panier(l, 220); assert.deepEqual(r.pris.map(x => x.id), ['b', 'd']); assert.equal(r.cout, 210); assert.equal(r.gain, 6);
  assert.equal(C.panier(l, null).gain, 7); assert.equal(C.panier(l, 0).pris.length, 0);
});
test('panier : un don plus avancé compte aussi pour ceux qu\'il remplace, une seule fois', () => {
  const l = [{ id: 'bas', c: 50, g: 2 }, { id: 'haut', c: 60, g: 3, avec: ['bas'] }];
  const r = C.panier(l, null); assert.deepEqual(r.pris.map(x => [x.id, x.g]), [['haut', 5]]); assert.equal(r.cout, 60);
});
test('accessoires : une version par famille, améliorations enchaînées, budget tenu', () => {
  const f = [[{ id: 'a1', mp: 3 }, { id: 'a2', mp: 5 }, { id: 'a3', mp: 8 }], [{ id: 'b1', mp: 16 }], [{ id: 'c1', mp: null }]];
  const prix = [[30, 100, 1000], [800], [1]], cout = (i, de, k) => prix[i][k] - (de < 0 ? 0 : prix[i][de]);
  const r = C.plan(f, {}, 900, cout);
  assert.deepEqual(r.pris.map(x => [x.id, x.c, x.g]), [['a2', 100, 5], ['b1', 800, 16]]);
  assert.equal(r.cout, 900); assert.equal(r.gain, 21);
  assert.equal(C.plan(f, { 0: 2, 1: 0 }, null, cout).pris.length, 0);
  assert.equal(C.plan(f, {}, null, cout).gain, 24);
  assert.equal(C.plan(f, {}, 29, cout).pris.length, 0);
});
test('données : familles complètes, sans doublon, de la plus faible à la plus forte', () => {
  const { ACCESSOIRES: A } = lire('accessoires'), tous = A.familles.flat();
  assert.equal(new Set(tous).size, tous.length); assert.equal(tous.length, Object.keys(A.noms).length);
  for (const f of A.familles) for (let i = 1; i < f.length; i++) assert.ok((A.mp[f[i]] || 0) >= (A.mp[f[i - 1]] || 0), f[i]);
  assert.ok(!tous.some(i => /^PERSONAL_COMPACTOR_[4-7]000$/.test(i)));
});
test('données : paliers de collection croissants', () => {
  const { PALIERS: P } = lire('paliers');
  for (const l of Object.values(P.col)) for (const [id, nom, p] of l) { assert.ok(nom && p.length, id); p.forEach((x, i) => assert.ok(!i || x[0] > p[i - 1][0], id)); }
});
// « Donnable maintenant » : possédé, accepté par le musée et jamais donné.
const W = lire('collections').COLLECTIONS, noms = r => r.l.map(x => x.id).sort(), M = W.musee;
test('donnables : exactement les objets possédés et non donnés, une seule fois', () => {
  const ou = { ROGUE_SWORD: ['inventaire', 'Ender Chest'], SPIDER_SWORD: ['inventaire'], STARRED_BAT_WAND: ['sac à dos'], BAT_WAND: ['inventaire'], PAS_UN_DON: ['inventaire'] };
  const r = C.donnables(W, ['m:SPIDER_SWORD'], ou); assert.deepEqual(noms(r), ['BAT_WAND', 'ROGUE_SWORD']);
  assert.deepEqual(r.l.find(x => x.id === 'ROGUE_SWORD').ou, [['inventaire', 'Ender Chest']]); assert.deepEqual(r.l.find(x => x.id === 'BAT_WAND').ou, [['sac à dos', 'inventaire']], 'version étoilée réunie avec l’autre');
  assert.deepEqual(noms(C.donnables(W, [], ou, ['ROGUE_SWORD', 'BAT_WAND', 'SPIDER_SWORD'])), [], 'don lu dans le profil, même décoché à la main'); assert.deepEqual(noms(C.donnables(W, [], {})), []);
});
test('donnables : musée vide, puis entièrement rempli', () => {
  const tout = Object.fromEntries([...Object.values(M).flat(), ...Object.values(W.sets).flat()].map(i => [i, ['inventaire']])), normaux = Object.entries(M).filter(([c]) => c !== 'special').flatMap(([, l]) => l);
  const vide = C.donnables(W, [], tout); assert.equal(vide.l.length, W.max.total); assert.equal(vide.special.length, M.special.length); assert.equal(vide.places, 48);
  const plein = C.donnables(W, [], tout, [...normaux, ...M.special.slice(0, 48)], 48); assert.equal(plein.l.length, 0); assert.equal(plein.places, 0);
});
test('donnables : ensemble complet seulement, don plus avancé, objets spéciaux à part', () => {
  const [set, p] = Object.entries(W.sets).find(([k, l]) => l.length > 2 && !W.musee.special.includes(k)), de = l => Object.fromEntries(l.map(i => [i, ['garde-robe']]));
  assert.ok(!noms(C.donnables(W, [], de(p.slice(1)))).includes(set)); assert.ok(noms(C.donnables(W, [], de(p))).includes(set));
  const [haut, bas] = Object.entries(W.suite).find(([a, b]) => W.xp[b] && !W.sets[a] && !W.sets[b]); assert.ok(!noms(C.donnables(W, [], de([bas]), [haut])).includes(bas));
  const s = C.donnables(W, [], de(['BEDROCK']), [], 47); assert.deepEqual([s.l.length, s.special.map(x => x.id), s.places], [0, ['BEDROCK'], 1]);
});
test('accessoires de quêtes : chaque quête existe, chaque accessoire aussi, une seule ligne par accessoire', () => {
  const charger = en => { const c = { window: {}, L: (f, e) => en ? e : f }; for (const f of ['quetes', 'accessoires', 'obtentions']) vm.runInNewContext(fs.readFileSync(`${__dirname}/../data/${f}.js`, 'utf8'), c); return c.window; };
  const w = charger(false), w2 = charger(true), ids = new Set(w.ACCESSOIRES.familles.flat()), vus = new Set();
  assert.equal(w.QUETES_ACCESSOIRES.length, 13);
  w.QUETES_ACCESSOIRES.forEach(([q, nom, l, d], i) => {
    if (q) { const x = w.QUETES.journal.find(y => y.id === q); assert.ok(x && !x.retiree, q); assert.equal(nom, null, q); }
    else { const [, n2, , d2] = w2.QUETES_ACCESSOIRES[i]; assert.ok(nom && d && n2 && d2 && nom !== n2 && d !== d2, nom); }
    assert.ok(l.length); for (const id of l) { assert.ok(ids.has(id), id); assert.ok(!vus.has(id), id); vus.add(id); }
  });
  // Le journal nomme ses accessoires dans ses récompenses : aucun ne doit manquer à la liste.
  for (const x of w.QUETES.journal) for (const id of ids) { const n = w.ACCESSOIRES.noms[id]; if (n.length > 5 && x.gain?.includes(n)) assert.ok(w.QUETES_ACCESSOIRES.some(y => y[0] === x.id && y[2].includes(id)), `${x.id} ${id}`); }
});
