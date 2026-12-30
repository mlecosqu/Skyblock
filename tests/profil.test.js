const test = require('node:test'), assert = require('node:assert'), zlib = require('node:zlib');
global.window = {}; for (const f of ['metiers', 'maxer', 'accessoires', 'donjons', 'jeu', 'slayers', 'paliers', 'flips', 'prix', 'mes-stats']) require(`../data/${f}.js`);
const P = require('../assets/profil.js'), M = require('../assets/maxer-calc.js'), W = window, UUID = 'a'.repeat(32);
// Écrit un sac au format du jeu.
const chaine = s => { const b = Buffer.from(s); const n = Buffer.alloc(2); n.writeUInt16BE(b.length); return Buffer.concat([n, b]); };
const valeur = v => typeof v === 'string' ? [8, chaine(v)] : typeof v === 'number' ? (() => { const b = Buffer.alloc(4); b.writeInt32BE(v); return [3, b]; })() : Array.isArray(v) ? (() => { const l = v.map(valeur), n = Buffer.alloc(5); n[0] = l[0]?.[0] || 0; n.writeInt32BE(v.length, 1); return [9, Buffer.concat([n, ...l.map(x => x[1])])]; })() : [10, Buffer.concat([...Object.entries(v).flatMap(([k, x]) => { const [t, b] = valeur(x); return [Buffer.from([t]), chaine(k), b]; }), Buffer.from([0])])];
const sac = l => ({ type: 0, data: zlib.gzipSync(Buffer.concat([Buffer.from([10]), chaine(''), valeur({ i: l.map(e => e ? { id: 1, Count: 1, tag: { ExtraAttributes: e } } : {}) })[1]])).toString('base64') });
const HACHE = { id: 'HELIX_CHOPPER', modifier: 'moonglade', upgrade_level: 5, logs_cut: 272398, enchantments: { absorb: 7, ultimate_first_impression: 5 }, booster_tiers: { sweep: 2 }, gems: { CITRINE_0: 'PERFECT', CITRINE_1: { quality: 'PERFECT' }, unlocked_slots: ['CITRINE_0'] } };
const membre = { player_data: { experience: { SKILL_FORAGING: W.METIERS.niveaux.FORAGING.x[24], SKILL_COMBAT: 0 }, crafted_generators: ['WHEAT_1', 'WHEAT_7', 'INCONNU_3'] }, skill_tree: { nodes: { foraging: { sweep: 50, foraging_madness: 1, half_full: 4, toggle_sweep: true }, mining: { mining_speed: 12 } }, experience: { mining: 12000 } }, attributes: { stacks: { unity_is_strength: 96, fig_sharpening: 14 } },
  pets_data: { pets: [{ type: 'SLOTH', tier: 'LEGENDARY', exp: 3e7, heldItem: 'WINDING_IVY' }, { type: 'JADE_DRAGON', tier: 'LEGENDARY', exp: 3e7 }] }, inventory: { inv_contents: sac([null, HACHE]), inv_armor: sac([{ id: 'HELIX_ARMOR_BOOTS', enchantments: { forest_pledge: 6 } }, { id: 'HELIX_ARMOR_LEGGINGS' }, { id: 'HELIX_ARMOR_CHESTPLATE' }, { id: 'HELIX_ARMOR_HELMET' }]), ender_chest_contents: { data: 'abîmé' }, bag_contents: { talisman_bag: sac([{ id: 'MOONGLADE_ARTIFACT' }, { id: 'FARMING_TALISMAN' }]) } },
  collection: { LOG: 1234.5 }, slayer: { slayer_bosses: { zombie: { xp: 500 } } }, dungeons: { dungeon_types: { catacombs: { experience: 125 } } }, currencies: { coin_purse: 1e6 } };
const rep = m => ({ success: true, profiles: [{ profile_id: 'x', cute_name: 'Kiwi', selected: false, members: {} }, { profile_id: 'y', cute_name: 'Mango', selected: true, banking: { balance: 2e6 }, members: { [UUID]: m, ['b'.repeat(32)]: { player_data: { crafted_generators: ['WHEAT_9'] } } } }] });

test('profil : niveaux, objets, familiers, champs absents signalés', async () => {
  const r = await P.lire(rep(membre), UUID, null, W.METIERS.niveaux);
  assert.equal(r.nom, 'Mango'); assert.equal(r.niveaux.FORAGING, 25); assert.equal(r.niveaux.COMBAT, 0); assert.equal(r.niveaux.MINING, undefined); assert.equal(r.hotm, 3); assert.equal(r.hotf, null); assert.equal(r.cata, 2);
  assert.deepEqual(r.familiers.map(f => f.n), [100, 102]); assert.equal(r.objets.length, 7); assert.ok(r.manque.includes('Ender Chest')); assert.equal(r.minions.WHEAT, 9, 'minions de la coopérative'); assert.equal(r.ap, null);
});
test('Tout maxer se remplit d’après le profil', async () => {
  const r = await P.lire(rep(membre), UUID, null, W.METIERS.niveaux), x = P.maxer(r, W.MAXER, M.ECLATS, W.ACCESSOIRES.familles), f = k => x['foraging/' + k];
  for (const [k, n] of Object.entries({ helix: 1, etoiles: 5, frenzy: 13, moonglade: 1, 'b-hache': 1, 'b-hache2': 1, 'f-hache': undefined, absorb: 7, impression: 1, 'g-hache': 1, 'a-helix': 1, 'a-fig': undefined, pledge: 1, jacinthe: 1, sloth: 1, jade: undefined, ivy: 1, 'h-sweep': 50, 'h-madness': 1, 'h-half': 4, 'h-speed': undefined, 'e-tadgang': 10, 'e-crow': 3, 'acc-m': 1, niveau: 25 })) assert.equal(f(k), n, k);
  assert.equal(x['mining/h-v1'], 12); assert.equal(x['farming/acc-farming'], 1); assert.equal(x['farming/niveau'], undefined);
});
test('familier : ses stats comptent selon son niveau, et on ne conseille pas de le racheter', () => {
  const l = W.MAXER.foraging.lignes, r = n => ({ objets: [], niveaux: {}, noeuds: { mining: {}, foraging: {} }, attributs: null, familiers: [{ id: 'SLOTH', r: 4, n }, { id: 'JADE_DRAGON', r: 4, n: 150 }] }), x = P.maxer(r(85), W.MAXER, M.ECLATS, W.ACCESSOIRES.familles), e = y => x['foraging/' + y[0]] || 0;
  assert.equal(x['foraging/sloth'], 0.85); assert.equal(x['foraging/jade'], undefined); assert.equal(M.total(l, e, 'sw', 'fig'), 21.25, 'Sweep lu en jeu sur un Sloth de niveau 85');
  assert.ok(!M.suivants(l, e, 'sw', 'fig', () => 1000, () => true, 0).some(y => y.l[0] === 'sloth'));
});
test('règles : chacune vise une vraie ligne', () => { for (const m in P.REGLES) for (const k in P.REGLES[m]) assert.ok(W.MAXER[m].lignes.some(l => l[0] === k), m + '/' + k); });
test('remplir : rien n’est perdu ni décoché', async () => {
  // Collections : somme de la coopérative, et palier déjà débloqué comme minimum.
  const co = rep({ ...membre, collection: { GRAVEL: 49741, LOG: 10 } }), y = co.profiles[1].members; Object.assign(y['b'.repeat(32)], { collection: { GRAVEL: 5400000 } }); y['b'.repeat(32)].player_data.unlocked_coll_tiers = ['LOG_4', 'LOG_-1', 'GRAVEL_9'];
  const rc = await P.lire(co, UUID, null, W.METIERS.niveaux), PAL = W.PALIERS, qc = P.remplir(rc, { ...W, ECLATS: M.ECLATS }, () => null)['collections-objets'];
  const cap = rep({ ...membre, player_data: { ...membre.player_data, experience: { SKILL_FARMING: 1e12 } }, jacobs_contest: { perks: { farming_level_cap: 3 } }, fairy_soul: { total_collected: 57, unspent_souls: 12 } }); cap.profiles[1].members['b'.repeat(32)].leveling = { completed_tasks: ['BANK_UPGRADE_GOLD', 'AUTRE'] };
  const rk = await P.lire(cap, UUID, null, W.METIERS.niveaux); assert.equal(rk.niveaux.FARMING, 53); assert.equal(rk.amesPoche, 12); assert.deepEqual(rk.banqueCoop, ['BANK_UPGRADE_GOLD']);
  assert.equal(qc.GRAVEL, 5449741); assert.equal(qc.LOG, Object.values(PAL.col).flat().find(x => x[0] === 'LOG')[2][3][0]);
  const r = await P.lire(rep(membre), UUID, null, W.METIERS.niveaux), av = { metiers: { foraging: { budget: '5M', niveau: '3' } }, 'metiers-maxer': { 'foraging/agatha': 3 }, collections: ['m:X', 'a:MOONGLADE_TALISMAN'], 'minions-faits': { WHEAT: 11 }, 'collections-objets': { LOG: 9999 } };
  const s = P.remplir(r, { ...W, ECLATS: M.ECLATS }, k => av[k]);
  assert.deepEqual(s.metiers.foraging, { budget: '5M', niveau: '25' }); assert.equal(s['metiers-maxer']['foraging/agatha'], 3); assert.ok(s['metiers-pieces'].includes('HELIX_CHOPPER')); assert.deepEqual(s.collections.sort(), ['a:FARMING_TALISMAN', 'a:MOONGLADE_ARTIFACT', 'm:X']);
  assert.deepEqual(s['minions-faits'], { WHEAT: 11 }); assert.equal(s['collections-objets'].LOG, 9999); assert.equal(s['slayers-xp'].zombie, 500); assert.equal(s.donjons.banque, '2000000'); assert.equal(s.donjons.ap, undefined);
});
test('musée, Trophy Fish, Trophy Frogs et Timecharms', async () => {
  global.L = L; for (const f of ['collections', 'collections-textes']) require(`../data/${f}.js`);
  const m = { ...membre, trophy_fish: { rewards: [1], total_caught: 9, blobfish_bronze: 7, blobfish_gold: 1, blobfish: 8, gusher_silver: 0 }, leveling: { experience: 100, completed_tasks: ['TROPHY_COMMON_FROG_BRONZE', 'AUTRE_TACHE'] }, rift: { gallery: { secured_trophies: [{ type: 'wyldly_supreme' }] } } };
  const r = await P.lire(rep(m), UUID, null, W.METIERS.niveaux), sp = W.COLLECTIONS.musee.special[0]; r.musee = await P.musee({ members: { [UUID]: { items: { POWER_WITHER: {}, STARRED_BONZO_STAFF: {}, NOUVEAU: {} }, special: [{ items: sac([{ id: sp }]) }, { items: { data: 'abîmé' } }] } } }, UUID);
  assert.equal(r.musee.illisibles, 1); assert.deepEqual(P.classerMusee(r.musee, W.COLLECTIONS).inconnus, ['NOUVEAU']); assert.equal(await P.musee({ members: {} }, UUID), null);
  const s = P.remplir(r, { ...W, ECLATS: M.ECLATS }, k => k === 'collections' ? ['p:X'] : null).collections;
  assert.deepEqual(s.filter(x => !x.startsWith('a:')).sort(), ['g:COMMON_FROG:0', 'm:BONZO_STAFF', 'm:POWER_WITHER', 'm:' + sp, 'p:X', 'r:RIFT_TROPHY_WYLDLY_SUPREME', 't:BLOBFISH:0', 't:BLOBFISH:2'].sort());
});
test('profil vide ou d’un autre joueur : pas de plantage', async () => {
  assert.equal(await P.lire(rep(membre), 'c'.repeat(32), null, W.METIERS.niveaux), null); assert.equal(await P.lire({ profiles: null }, UUID, null, {}), null);
  const r = await P.lire(rep({}), UUID, null, W.METIERS.niveaux); assert.ok(r.manque.length >= 6); assert.deepEqual(P.maxer(r, W.MAXER, M.ECLATS, W.ACCESSOIRES.familles), {});
});
test('deux appareils : clé par clé, un décochage passe, deux changements se réunissent', () => {
  const S = require('../assets/sauvegarde.js'), stock = o => { const x = Object.fromEntries(Object.entries(o).map(([k, v]) => ['carnet.' + k, JSON.stringify(v)])); Object.defineProperties(x, { getItem: { value: k => x[k] ?? null }, setItem: { value: (k, v) => { x[k] = v; } }, removeItem: { value: k => { delete x[k]; } } }); return x; };
  const base = S.empreintes({ a: [1, 2], b: [1], c: 'x', d: 5, f: 1 }), s = stock({ a: [1, 2], b: [1, 2], c: 'y', d: 5, e: 1, f: 2, compte: { v: 1 } });
  assert.equal(S.reunir(s, { a: [1], b: [1, 3], c: 'x', g: 7 }, base), true);
  assert.deepEqual({ ...s }, { 'carnet.a': '[1]', 'carnet.b': '[1,2,3]', 'carnet.c': '"y"', 'carnet.e': '1', 'carnet.f': '2', 'carnet.g': '7', 'carnet.compte': '{"v":1}' });
});

test('« Tout maxer » : mêmes cases en anglais (familiers et accessoires compris)', () => {
  const code = `if (process.argv[1]) globalThis.document = { documentElement: { lang: 'en' } }; global.window = {}; for (const f of ['metiers', 'maxer', 'accessoires']) require('./data/' + f + '.js'); const P = require('./assets/profil.js'), W = window, lignes = Object.values(W.MAXER).flatMap(m => m.lignes);
    const ids = lignes.map(l => l[5]).filter(a => typeof a === 'string'), r = { objets: ids.flatMap(a => a.split('+')).map(id => ({ id })), niveaux: {}, noeuds: { mining: {}, foraging: {} }, attributs: null, familiers: ids.filter(a => /;\\d$/.test(a)).map(a => ({ id: a.split(';')[0], r: +a.split(';')[1], n: 200, tenu: 'YELLOW_BANDANA' })) };
    console.log(JSON.stringify(P.maxer(r, W.MAXER, {}, W.ACCESSOIRES.familles)));`, lancer = (...a) => require('node:child_process').execFileSync(process.execPath, ['-e', code, ...a], { cwd: __dirname + '/..', encoding: 'utf8' });
  const fr = lancer(), en = lancer('en'); assert.equal(en, fr); for (const k of ['foraging/frog', 'foraging/acc-m', 'farming/bandana-j']) assert.equal(JSON.parse(fr)[k], 1, k);
});
test('arbres : perks lus dans le profil, inconnus notés, réglages du joueur gardés', async () => {
  require('../data/arbres.js'); const r = await P.lire(rep({ ...membre, skill_tree: { ...membre.skill_tree, nodes: { ...membre.skill_tree.nodes, mining: { mining_speed: 999, core_of_the_mountain: 3, zz: 2, toggle_zz: true } } } }), UUID, null, W.METIERS.niveaux), av = { arbres: { hotm: { but: 'poudre', budget: { mithril: '1M' } } } };
  const s = P.remplir(r, { ...W, ECLATS: M.ECLATS }, k => av[k] ?? null).arbres; assert.deepEqual(s.hotm, { but: 'poudre', budget: { mithril: '1M' }, palier: 3, coeur: 3, moi: { mining_speed: 50 }, inconnus: ['zz'] }); assert.deepEqual(s.hotf.moi, { sweep: 50, foraging_madness: 1, half_full: 4 });
});
test('armure mélangée : la meilleure pièce de chaque emplacement', () => {
  const lire = l => P.maxer({ objets: l.map(id => ({ id })), niveaux: {}, noeuds: { mining: {}, foraging: {} }, attributs: null, familiers: [] }, W.MAXER, M.ECLATS, W.ACCESSOIRES.familles);
  const x = lire(['FIG_HELMET', 'FIG_CHESTPLATE', 'CANOPY_HELMET', 'CANOPY_LEGGINGS', 'CANOPY_BOOTS']); assert.equal(x['foraging/a-fig'], .5); assert.equal(x['foraging/a-canopy'], .5); assert.equal(x['foraging/a-helix'], undefined);
});
test('une pièce trop haute pour le joueur ne compte pas, et corrige l’ancienne lecture', () => {
  const HELIX = ['HELMET', 'CHESTPLATE', 'LEGGINGS', 'BOOTS'].map(p => 'HELIX_ARMOR_' + p), lire = n => P.maxer({ objets: [...HELIX, 'FIG_HELMET', 'FIG_CHESTPLATE', 'CANOPY_LEGGINGS', 'CANOPY_BOOTS'].map(id => ({ id, booster_tiers: id === HELIX[0] ? { sweep: 1 } : {} })), niveaux: { FORAGING: n }, noeuds: { mining: {}, foraging: {} }, attributs: null, familiers: [] }, W.MAXER, M.ECLATS, W.ACCESSOIRES.familles);
  const x = lire(23), y = lire(25), t = z => M.total(W.MAXER.foraging.lignes, l => z['foraging/' + l[0]] || 0, 'sw', 'fig');
  assert.deepEqual(['a-helix', 'a-fig', 'a-canopy', 'b-armure'].map(k => x['foraging/' + k]), [0, .5, .5, 0]); assert.equal(t({ 'foraging/a-helix': 1, 'foraging/b-armure': 1, ...x }), 32);
  assert.deepEqual(['a-helix', 'a-fig', 'b-armure'].map(k => y['foraging/' + k]), [1, 0, 1]); assert.equal(t(y), 82);
});

test('armes : texte lu dans l’inventaire et l’Ender Chest, puis dégâts calculés', async () => {
  const S = require('../assets/spots-calc.js'); require('../data/frappe.js');
  const plein = l => ({ type: 0, data: zlib.gzipSync(Buffer.concat([Buffer.from([10]), chaine(''), valeur({ i: l })[1]])).toString('base64') });
  const lame = { id: 1, Count: 1, tag: { ExtraAttributes: { id: 'VOIDEDGE_KATANA', enchantments: { ender_slayer: 6 } }, display: { Lore: ['§7Damage: §c+155', '§7Strength: §c+60', '§7Deal §a+200% §7damage to §5Endermen§7.', '§9§lRARE SLAYER SWORD'] } } };
  const r = await P.lire(rep({ ...membre, inventory: { ...membre.inventory, inv_contents: sac([null, HACHE]), ender_chest_contents: plein([lame]) } }), UUID, null, W.METIERS.niveaux);
  assert.deepEqual(r.armes.map(a => a.id), ['VOIDEDGE_KATANA']); const a = S.arme(r.armes[0].id, r.armes[0].l, r.armes[0].ench, (global.window || global).FRAPPE);
  assert.deepEqual([a.x, a.e, a.s], [{ enderman: 3 }, { enderman: 40 }, { deg: 155, force: 60 }]); assert.equal(Math.round(S.meilleure({}, [a], 'enderman', { combat: 10 }).coup), Math.round(160 * 1.6 * 1.8 * 3));
});
test('donnables : emplacement de chaque objet, et « non lu » au lieu de « tu n’en as pas »', async () => {
  global.L = L; require('../data/collections.js'); const C = W.COLLECTIONS, K = require('../assets/collections-calc.js');
  const lis = inventory => P.lire(rep({ ...membre, inventory }), UUID, null, W.METIERS.niveaux);
  const r = await lis({ inv_contents: sac([{ id: 'ROGUE_SWORD', modifier: 'sharp' }, { id: 'ROGUE_SWORD' }, { id: 'PAS_UN_DON' }]), ender_chest_contents: sac([{ id: 'ROGUE_SWORD' }, { id: 'STARRED_BAT_WAND', upgrade_level: 5 }]), backpack_contents: { 0: sac([{ id: 'SPIDER_SWORD' }]), 1: { data: 'abîmé' } } }), ou = P.emplacements(r.objets, C);
  assert.deepEqual(ou, { ROGUE_SWORD: ['inventaire', 'Ender Chest'], BAT_WAND: ['Ender Chest'], SPIDER_SWORD: ['sac à dos'] });
  assert.ok(!r.nonLus.includes('inventaire') && !r.nonLus.includes('Ender Chest')); for (const x of ['coffre personnel', 'garde-robe', 'accessoires', 'sac à dos']) assert.ok(r.nonLus.includes(x), x);
  const m = await P.musee({ members: { [UUID]: { items: { SPIDER_SWORD: {}, PUFFERFISH_HAT_CELEBRATION: {} } } } }, UUID), d = P.classerMusee(m, C); assert.deepEqual(d, { ok: ['SPIDER_SWORD', 'PUFFERFISH_HAT'], inconnus: [] });
  assert.deepEqual(K.donnables(C, [], ou, d.ok).l.map(x => x.id).sort(), ['BAT_WAND', 'ROGUE_SWORD']);
  const ferme = await lis(undefined); assert.deepEqual(ferme.sacs, []); assert.equal(ferme.nonLus.length, 11, 'inventaires fermés : tout est non lu'); assert.deepEqual(P.emplacements(ferme.objets, C), {});
});
// Shards : Hypixel donne à part celles déjà absorbées (attributes.stacks) et celles de la Hunting Box (shards.owned).
const lireShards = (attributes, shards) => P.lire(rep({ attributes, shards }), UUID, null, W.METIERS.niveaux), stock = (...l) => ({ owned: l.map(([type, amount_owned]) => ({ type, amount_owned, captured: 1 })) });
test('shards : la somme de toutes les sources, sans perte ni doublon', async () => {
  const r = await lireShards({ stacks: { fortunate_farmer: 12, hunter: 5 } }, stock(['FLY', 4], ['fly', 1], ['SEA_ARCHER', 0], ['TIAMAT', 2]));
  assert.deepEqual(r.shards.t, [17, 7]); assert.deepEqual(r.shards.l.SHARD_FLY, [12, 5]); assert.deepEqual(r.shards.l.SHARD_TIAMAT, [0, 2]);
  assert.equal(r.attributs.creature_fisher, 5, 'Hypixel range Creature Fisher sous « hunter »'); assert.ok(!('hunter' in r.attributs));
  const x = P.maxer(r, W.MAXER, M.ECLATS, W.ACCESSOIRES.familles); assert.equal(x['fishing/e-sea_archer'], 2); assert.equal(x['farming/e-fly'], 3);
});
test('shards : seconde lecture, le nouveau total remplace l’ancien', async () => {
  const a = await lireShards({ stacks: { fortunate_farmer: 9 } }, stock(['FLY', 1])), b = await lireShards({ stacks: { fortunate_farmer: 12 } }, stock(['FLY', 4]));
  assert.deepEqual([a.shards.t, b.shards.t], [[9, 1], [12, 4]]); const l = W.MAXER.farming.lignes.find(y => y[0] === 'e-fly');
  assert.equal(M.achats(l, 3, null, a.shards.l).SHARD_FLY, 86); assert.equal(M.achats(l, 3, null, b.shards.l).SHARD_FLY, 80);
});
test('shards : absent n’est pas zéro, et zéro n’est pas absent', async () => {
  const rien = await lireShards(undefined, undefined); assert.equal(rien.shards, null); assert.ok(rien.manque.includes('attributs') && rien.manque.includes('Hunting Box'));
  const zero = await lireShards({ stacks: {} }, { owned: [] }); assert.deepEqual(zero.shards.t, [0, 0]); assert.ok(!zero.manque.includes('attributs') && !zero.manque.includes('Hunting Box'));
  const sansBoite = await lireShards({ stacks: { fortunate_farmer: 12 } }, {}); assert.deepEqual(sansBoite.shards.t, [12, null]); assert.deepEqual(sansBoite.shards.l.SHARD_FLY, [12, null]); assert.ok(sansBoite.manque.includes('Hunting Box'));
  const sansAttributs = await lireShards(undefined, stock(['FLY', 4])); assert.deepEqual(sansAttributs.shards.t, [null, 4]); assert.equal(sansAttributs.attributs, null);
});
test('shards : les noms du profil retrouvent les attributs de nos pages', () => {
  const N = P.NOMS_SHARDS, cles = new Set([...Object.keys(W.MES_STATS.attributs), ...Object.keys(W.MES_STATS.cond)]); assert.equal(new Set(Object.values(N)).size, Object.keys(N).length, 'deux noms pour un attribut');
  for (const [a, b] of [['hunter', 'creature_fisher'], ['bayou_biter', 'bayou_hook'], ['double_hook', 'crimson_hook'], ['mending', 'vitality'], ['rare_bird', 'tracking'], ['humanoid_ruler', 'undead_fortune']]) { assert.equal(N[a], b); assert.ok(cles.has(b), b); assert.ok(!cles.has(a), a); }
});
