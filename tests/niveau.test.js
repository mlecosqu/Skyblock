const test = require('node:test'), assert = require('node:assert/strict');
global.window = global; require('../assets/langue.js');
for (const f of 'jeu minions collections accessoires paliers chapitres quetes slayers niveau'.split(' ')) require(`../data/${f}.js`);
const N = require('../assets/niveau-calc.js'), M = require('../assets/minions-calc.js');
const D = { NIVEAU: window.NIVEAU, COLLECTIONS: window.COLLECTIONS, PALIERS: window.PALIERS, CHAPITRES: window.CHAPITRES, QUETES: window.QUETES, SLAYERS: window.SLAYERS.l, J: M.completer(window.JEU, window.MINIONS.xii) }, vide = { collections: [], minions: {}, quetes: [], objets: {} }, max = Object.fromEntries(D.NIVEAU.l.map(x => [x[0], x[3]]));

test('sources : identifiants uniques, groupes connus, total sous le maximum du wiki', () => {
  assert.equal(Object.keys(max).length, D.NIVEAU.l.length); for (const x of D.NIVEAU.l) { assert.ok(D.NIVEAU.groupes[x[1]], x[0]); assert.ok(x[2] && x[3] > 0 && x[4], x[0]); }
  assert.ok(Object.values(max).reduce((a, b) => a + b) < D.NIVEAU.max);
});
test('barèmes : ils retrouvent les maximums du wiki', () => {
  assert.equal(N.CATA(50), max.cata); assert.equal(N.SKILL(60), 1000);
  const total = k => Object.values(D.NIVEAU.essences[k]).reduce((a, n) => a + N.PERK(n), 0);
  assert.deepEqual(['dragon', 'undead', 'ice', 'spider', 'wither', 'crimson', 'gold', 'diamond', 'forest', 'fossil'].map(total), [185, 128, 121, 126, 161, 194, 188, 226, 171, 226]);
  const u = N.uniques({ t: [], e: [], m: [], b: {}, k: [] }, D), de = g => u.filter(x => x.g === g).reduce((a, x) => a + x.xp, 0);
  for (const g of ['etages', 'maitre', 'kuudra', 'dragons', 'arachne', 'banque']) assert.equal(de(g), max[g], g);
  const tout = N.acquis({ niveaux: {}, slayers: Object.fromEntries(D.SLAYERS.map(s => [s.cle, 1e12])), hotm: 10, hotf: 8, cata: 50, sb: null }, vide, D);
  assert.deepEqual([tout.slayers.a, tout.hotm.a, tout.hotf.a], [max.slayers, max.hotm, max.hotf]);
});
test('sans profil ni case : rien n’est compté, rien n’est mis à zéro', () => { assert.deepEqual(N.acquis(null, vide, D), {}); assert.deepEqual(N.portee(null, D), []); });
test('profil vide ou abîmé : extraire ne casse pas et ne devine pas', () => {
  for (const m of [null, {}, { leveling: 3, slayer: { slayer_bosses: 'x' }, dungeons: { dungeon_types: { catacombs: { tier_completions: null } } }, jacobs_contest: { perks: 4 } }]) { const x = N.extraire(m); assert.equal(x.xp, null); assert.equal(x.p, null); assert.deepEqual([x.t, x.e, x.k], [[], [], []]); }
  const o = N.acquis({ niveaux: {}, classes: {}, slayers: {}, essence: {}, sb: N.extraire({}) }, vide, D); for (const k of ['skills', 'pouvoirs', 'etages', 'boss', 'banque', 'essences']) assert.equal(o[k], undefined, k);
});
test('profil : chaque source au bon compte', () => {
  const sb = N.extraire({ leveling: { experience: 14250, completed_tasks: ['BANK_UPGRADE_DELUXE', 'KILL_OLD_DRAGON', 'UPGRADE_MINION_SLOTS_1', 'SONG_HYMN_JOY_50', 'DEFEAT_ZOMBIE_SLAYER_ONE'] }, dungeons: { dungeon_types: { catacombs: { tier_completions: { 0: 1, 1: 4, total: 5 } } } }, slayer: { slayer_bosses: { zombie: { boss_kills_tier_1: 2 } } }, nether_island_player_data: { kuudra_completed_tiers: { hot: 1, highest_wave_hot: 9 }, mages_reputation: 3500 }, accessory_bag_storage: { unlocked_powers: ['a', 'b'] }, pets_data: { pet_care: { pet_types_sacrificed: ['X'] } }, jacobs_contest: { perks: { double_drops: 4, farming_level_cap: 2 }, unique_brackets: { gold: ['WHEAT', 'WHEAT'] } }, skill_tree: { nodes: { mining: { core_of_the_mountain: 2 } } } });
  const o = N.acquis({ niveaux: { FARMING: 12, SOCIAL: 25 }, classes: { mage: 10 }, slayers: {}, ap: 100, scoreFamiliers: 10, ames: 23, sb }, { ...vide, minions: { WHEAT: 7 }, collections: ['v:x'] }, D);
  const a = Object.fromEntries(Object.entries(o).map(([k, x]) => [k, x.a]));
  assert.equal(sb.xp, 14250); assert.deepEqual([a.skills, a.classes, a.accessoires, a.familiers, a.ames, a.minions, a.voyages], [70, 40, 100, 30, 40, 8, 15]);
  assert.deepEqual([a.etages, a.boss, a.kuudra, a.dragons, a.banque, a.communaute, a.harpe, a.pouvoirs, a.taming, a.anita, a.concours, a.pic, a.reputation], [40, 50, 60, 25, 45, 10, 1, 30, 10, 60, 10, 60, 15]);
});
test('premières fois : la suivante de chaque suite, seulement si le niveau le permet', () => {
  const sb = N.extraire({ leveling: { completed_tasks: ['COMPLETE_CATACOMBS0', 'DEFEAT_ZOMBIE_SLAYER_ONE'] } }), l = N.portee({ niveaux: { COMBAT: 16 }, cata: 2, slayers: {}, sb }, D);
  assert.deepEqual(l.filter(x => x.g === 'etages').map(x => x.n), [1]); assert.deepEqual(l.filter(x => x.g === 'boss').map(x => x.k + x.n), ['zombie2']); assert.ok(!l.some(x => x.g === 'kuudra' || x.g === 'maitre'));
  assert.ok(!N.portee({ niveaux: { COMBAT: 3 }, cata: 0, slayers: {}, sb }, D).some(x => x.g === 'etages' || x.g === 'dragons'));
});
test('premières fois : un trou sous un niveau déjà battu n’est pas proposé', () => {
  const sb = N.extraire({ leveling: { completed_tasks: ['DEFEAT_ZOMBIE_SLAYER_THREE'] } }), l = N.portee({ niveaux: { COMBAT: 30 }, cata: 0, slayers: {}, sb }, D);
  assert.deepEqual(l.filter(x => x.k === 'zombie').map(x => x.n), [4]);
});
test('affichage : une ligne par suite, la plus grosse d’abord', () => {
  assert.deepEqual(N.lignes([{ g: 5, c: 1 }, { g: 9, c: 3, suite: 'a', rang: 1, du: 'II', au: 'III' }, { g: 1, c: 2, suite: 'a', rang: 0, du: 'I', au: 'I' }, { g: 7, c: 1 }]), [{ g: 10, c: 5, suite: 'a', rang: 1, du: 'I', au: 'III', d: undefined }, { g: 7, c: 1 }, { g: 5, c: 1 }]);
});
test('achats : une chaîne se coupe au meilleur prix moyen et garde son ordre', () => {
  assert.deepEqual(N.morceaux([{ c: 100, g: 1 }, { c: 20, g: 5 }, { c: 900, g: 1 }, { c: null, g: 9 }, { c: 1, g: 9 }]), [{ c: 120, g: 6, de: 0, a: 1 }, { c: 900, g: 1, de: 2, a: 2 }]);
  const p = N.panier([{ c: 50, g: 1, suite: 'a', rang: 0 }, { c: 60, g: 1, suite: 'a', rang: 1 }, { c: 10, g: 1 }, { c: null, g: 5 }, { c: 0, g: 2 }], 65);
  assert.deepEqual([p.c, p.g, p.pris.map(x => x.c)], [60, 4, [0, 10, 50]]);
});
