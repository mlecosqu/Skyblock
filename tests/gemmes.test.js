const test = require('node:test'), assert = require('node:assert/strict');
global.window = global; require('../data/reforges.js'); require('../data/gemmes.js'); const RC = require('../assets/reforges-calc.js'), C = require('../assets/gemmes-calc.js'), P = require('../assets/profil.js'), G = window.GEMMES, R = window.REFORGES;
const B = { Damage: 200, Strength: 500, 'Crit Chance': 90, 'Crit Damage': 600, Intelligence: 800, Health: 2500, Defense: 900 }, PRIX = { FINE: 4e4, FLAWLESS: 3e6, PERFECT: 2e7 }, prix = i => PRIX[i.split('_')[0]] ?? null;
const choisir = (id, o) => C.choisir(G, { id, r: 4, but: 'degats', base: B, porte: true, posees: C.lire({}), prix, ...o });
test('données : stats du wiki, une hausse à chaque palier, objets connus', () => {
  assert.equal(C.valeur(G, 'JASPER', 'PERFECT', 4), 13); assert.equal(C.valeur(G, 'RUBY', 'FLAWLESS', 5), 22); assert.equal(C.valeur(G, 'CITRINE', 'PERFECT', 4), 16); assert.equal(C.valeur(G, 'CITRINE', 'FINE', 4), 10); assert.equal(C.valeur(G, 'PERIDOT', 'PERFECT', 4), 8); assert.equal(C.valeur(G, 'RUBY', 'PERFECT', 6), 30);
  for (const g in G.g) for (let r = 0; r < 7; r++) for (let q = 1; q < 5; q++) assert.ok(G.g[g][1][q][r] >= G.g[g][1][q - 1][r], g);
  for (const [, l] of G.s) for (const [t] of l) assert.ok(G.t[t] || G.g[t], t); assert.equal(Object.keys(G.g).length, 12);
});
test('emplacements : clés du jeu, gemmes acceptées, objet étoilé, objet sans emplacement', () => {
  assert.deepEqual(C.emplacements(G, 'DIVAN_CHESTPLATE').map(e => e.k), ['AMBER_0', 'JADE_0', 'AMBER_1', 'JADE_1', 'TOPAZ_0']); assert.deepEqual(C.emplacements(G, 'HYPERION').map(e => e.g.length), [1, 6]); assert.deepEqual(C.emplacements(G, 'DIAMOND'), []); assert.deepEqual(C.emplacements(G, 'MELON_DICER_3').map(e => e.niv), [5, 15, 25, 50].slice(0, C.emplacements(G, 'MELON_DICER_3').length));
});
test('lecture des gemmes posées, sur le profil et sur la page', () => {
  const g = { COMBAT_0: { uuid: 'x', quality: 'FINE' }, COMBAT_0_gem: 'RUBY', SAPPHIRE_0: 'PERFECT', unlocked_slots: ['COMBAT_0', 'SAPPHIRE_0'] }, vu = { p: { COMBAT_0: ['RUBY', 'FINE'], SAPPHIRE_0: ['SAPPHIRE', 'PERFECT'] }, o: ['COMBAT_0', 'SAPPHIRE_0'] };
  assert.deepEqual(C.lire(g), vu); assert.deepEqual(C.lire(P.gemmesDe({ gems: g })), vu); assert.deepEqual(C.lire(undefined), { p: {}, o: [] }); assert.deepEqual(P.gemmesDe({}), {});
});
test('choix : la plus forte sous la limite, ouverture et retrait comptés, jamais pire', () => {
  const posees = C.lire({ COMBAT_0: 'FINE', COMBAT_0_gem: 'RUBY' }), petit = choisir('WISE_WITHER_CHESTPLATE', { posees, limite: 1e6 }), x = petit.lignes.find(l => l.e.k === 'COMBAT_0');
  assert.equal(x.choix.g, 'JASPER'); assert.equal(x.choix.q, 'FINE'); assert.equal(x.choix.c, 4e4 + 1e4); assert.equal(petit.lignes.find(l => l.e.k === 'SAPPHIRE_0').seule, 'SAPPHIRE');
  const grand = choisir('WISE_WITHER_CHESTPLATE', { posees }); assert.equal(grand.lignes.find(l => l.e.k === 'COMBAT_0').choix.q, 'PERFECT'); assert.ok(grand.total > petit.total);
  const h = choisir('HYPERION', { but: 'sorts' }); for (const l of h.lignes) assert.equal(l.choix.g, 'SAPPHIRE'); assert.equal(h.lignes[0].choix.c, 2e7 + 25e4 + 4 * 3e6);
  const fini = choisir('HYPERION', { but: 'sorts', posees: C.lire({ SAPPHIRE_0: 'PERFECT', COMBAT_0: 'PERFECT', COMBAT_0_gem: 'SAPPHIRE' }) }); assert.ok(fini.lignes.every(l => !l.choix)); assert.equal(fini.total, 0);
});
test('choix : prix inconnu écarté, niveau d’outil', () => {
  assert.ok(choisir('HYPERION', { but: 'sorts', prix: () => null }).lignes.every(l => !l.choix));
  const l = choisir('MELON_DICER_3', { but: 'Farming Fortune', outil: 16 }).lignes; assert.deepEqual(l.map(x => x.ferme), l.map(x => x.e.niv > 16)); for (const x of l) assert.equal(!!x.choix, !x.ferme);
  assert.equal(choisir('DIVAN_CHESTPLATE', { but: 'Mining Fortune', prix: i => i === 'GEMSTONE_CHAMBER' ? 7e6 : prix(i) }).total, 80);
});
test('métier d’une pièce et reforge à viser', () => {
  const de = n => R.l.find(x => x.n === n); assert.equal(C.metier(R, G, { g: 'plastron', id: 'HELIX_ARMOR_CHESTPLATE', r: 4, x: null }), 'Foraging Fortune'); assert.equal(C.metier(R, G, { g: 'plastron', id: 'WISE_WITHER_CHESTPLATE', r: 4, x: de('Necrotic') }), null);
  const t = RC.classer(R, { g: 'plastron', r: 4, but: 'degats', base: B, prix: () => 1e6, actuelle: de('Pure') }), tout = C.reforge(t, 'degats', { seuil: .5 }), pauvre = C.reforge(t, 'degats', { seuil: .5, limite: 5000 });
  assert.equal(tout.choix.y, t.haut); assert.equal(tout.fort, null); if (tout.malin) assert.ok(tout.malin.v >= .8 * tout.choix.v && tout.malin.y.c <= tout.choix.y.c / 2);
  const s = C.reforge(RC.classer(R, { g: 'jambieres', r: 4, but: 'sorts', base: B, prix: () => 7000, actuelle: de('Fierce') }), 'sorts', { seuil: .5 }); assert.equal(s.choix.y.x.n, 'Necrotic'); assert.equal(s.malin.y.x.n, 'Wise'); assert.ok(!pauvre.choix || !pauvre.choix.y.x.i); assert.equal(pauvre.fort.y, t.haut); assert.notEqual(C.reforge(t, 'degats', { refuse: y => y === t.haut }).choix.y, t.haut);
});
