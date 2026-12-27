const test = require('node:test'), assert = require('node:assert');
global.window = global.window || {}; global.L ??= (fr, en) => en; for (const f of ['quetes', 'chapitres', 'rift', 'repetables', 'paliers', 'collections-textes', 'voyages', 'flips', 'jeu']) require(`../data/${f}.js`);
const Q = require('../assets/quetes-profil.js'), D = { ...window, nom: i => ({ ENCHANTED_SWORD: 'Fancy Sword' }[i] || i) }, VIDE = { objets: [], collection: null, trophees: [], noeuds: { foraging: {} }, hotf: null, jardin: null, ames: null };
const lire = (m, r = {}) => Q.deduire(Q.indices(m), { ...VIDE, ...r }, D), journal = new Set(window.QUETES.journal.map(q => 'j:' + q.id));
const cles = new Set([...journal, ...window.CHAPITRES.flatMap(c => c.ch.flatMap((h, n) => h.t.map(t => `c:${c.id}:${n + 1}:${Q.slug(t[0])}`))), ...window.RIFT.flatMap(z => z.t.map(t => `r:${z.id}:${Q.slug(t[0])}`))]);
const noms = new Set(window.CHAPITRES.flatMap(c => c.ch.flatMap(h => h.t.map(t => t[0]))));

test('profil vide ou illisible : rien n’est coché', () => { for (const m of [{}, null, { objectives: 3, leveling: [], rift: 'x' }]) { const r = lire(m); assert.deepEqual([r.quetes, r.contacts, r.faction, r.inconnus], [[], [], null, []]); } });
test('les correspondances visent de vraies tâches', () => {
  for (const [z, n] of Object.values(Q.RIFT)) assert.ok(cles.has(`r:${z}:${Q.slug(n)}`), n);
  for (const n of Object.values(Q.HINA)) assert.ok(noms.has(n), n); for (const i of [...Object.values(Q.ACCES), ...Object.keys(Q.JOURNAL)]) assert.ok(journal.has('j:' + i), i);
  for (const n of Object.keys(Q.CHAPITRE)) assert.ok(noms.has(n), n); for (const v of Object.values(Q.VOYAGE)) assert.ok(window.VOYAGES.some(x => x.id === v + '_TRAVEL_SCROLL'), v);
});
test('objectif terminé reconnu, objectif en cours non coché, inconnu signalé', () => {
  const r = lire({ objectives: { tutorial: ['x'], explore_hub: { status: 'COMPLETE' }, lost_and_found: { status: 'ACTIVE' }, truc: { status: 'COMPLETE' } }, leveling: { completed_tasks: ['rift_boat_5'] } });
  assert.deepEqual(r.quetes.sort(), ['j:hub-explorer', 'r:colosseum:reed-s-boat-powerful-glue']); assert.deepEqual(r.inconnus, ['truc']);
});
test('une quête prouvée coche celles d’avant, pas celles d’après', () => {
  const r = lire({ player_data: { visited_zones: ['Dark Thicket'] } }); assert.deepEqual(r.quetes.sort(), ['j:a-helping-hand', 'j:foraging-tutorial', 'j:into-the-woods']);
});
const fini = (...l) => ({ objectives: Object.fromEntries(l.map(x => [x, { status: 'COMPLETE' }])) });
test('noms du jeu : tous les objectifs d’une quête, pas une partie', () => {
  assert.deepEqual(lire(fini('talk_to_banker')).quetes, []); assert.deepEqual(lire(fini('talk_to_banker', 'deposit_coins')).quetes, ['j:saving-up']);
  assert.deepEqual(lire(fini('purchase_abiphone')).quetes, [], 'un objectif au nom de la quête ne suffit pas');
  const c = v => ['crystal_core', 'giant_mushroom', 'precursor_ruins'].slice(0, v).map((x, i) => `complete_the_${x}_${['anything', 'no_pearls', 'nothing'][i]}_no_return_race_4`); assert.deepEqual(lire(fini(...c(2))).quetes, []); assert.deepEqual(lire(fini(...c(3))).quetes, ['j:dungeon-hub-racing']);
});
test('SkyBlock Level : objectifs, voyages rapides, contacts, concours d’Agatha', () => {
  const r = lire({ leveling: { completed_tasks: ['OBJECTIVE_PLACE_SMELTING_TALISMAN', 'FAST_TRAVEL_MUSEUM', 'FAST_TRAVEL_NETHER_FORTRESS', 'FAST_TRAVEL_CRYSTAL_HOLLOWS', 'FAST_TRAVEL_TORRHUS_CANYON', 'FAST_TRAVEL_TORRHUS_SPRINGS', 'ABIPHONE_kat'] }, foraging: { hina: { tasks: { completed_tasks: ['FIG_GIFTS_100', 'AGATHA_CONTEST_POINTS_1000'] } } } });
  assert.deepEqual(r.voyages, ['MUSEUM_TRAVEL_SCROLL', 'DANGER_2_TRAVEL_SCROLL']); assert.deepEqual(r.contacts, ['a-kat']); assert.deepEqual(r.inconnus, []);
  assert.deepEqual(r.quetes.sort(), ['c:moonglade-marsh:3:obtain-100-fig-tree-gifts', "c:moonglade-marsh:4:reach-rare-in-agatha-s-contest", 'j:smeltin-time']);
});
test('zones du jeu : la mine de Golemforge et les Deep Caverns', () => {
  assert.deepEqual(lire({ player_data: { visited_zones: ['golemforge_copper_mine', 'deep_caverns_slimehold'] } }).quetes.sort(), ['c:deep-caverns:3:find-slimehold', 'c:golemforge:1:enter-the-copper-mine']);
});
test('faction, contacts et Kuudra', () => {
  const m = (a, b, k = { hot: 2 }) => ({ nether_island_player_data: { selected_faction: 'barbarians', mages_reputation: a, barbarians_reputation: b, kuudra_completed_tiers: k, abiphone: { active_contacts: ['kat', 'maddox', 'queen', 'tony_shop'] } } }), r = lire(m(0, 1500));
  assert.equal(r.faction, 'Barbarian'); assert.equal(r.reputation, 1500); assert.deepEqual(r.contacts.sort(), ['a-kat', 'a-maddox', 'a-tony']); assert.deepEqual(r.inconnus, ['contact:queen']);
  assert.ok(r.quetes.includes('j:barbarian-sulphur-3') && r.quetes.includes('j:select-a-faction')); assert.ok(!r.quetes.some(k => /mage/.test(k)));
  assert.ok(!lire(m(500, 1500)).quetes.includes('j:barbarian-sulphur-3'), 'deux camps servis : on ne tranche pas'); assert.ok(!lire(m(0, 10, { none: 3 })).quetes.includes('j:barbarian-sulphur-3'));
});
test('tâches qui se comptent : au palier exact, pas avant', () => {
  const p = window.PALIERS.col.MINING.find(c => c[1] === 'Diamond'), k = [...cles].find(x => x.endsWith('reach-diamond-collection-iii')), f = n => lire({}, { collection: { [p[0]]: n } }).quetes; assert.ok(k);
  assert.deepEqual(f(p[2][2][0] - 1), []); assert.deepEqual(f(p[2][2][0]), [k]);
  const connues = new Set(Object.values(window.PALIERS.col).flat().map(c => Q.norme(c[1]))), sans = [...noms].map(n => /^Reach (.+) Collection/.exec(n)?.[1]).filter(n => n && !connues.has(Q.norme(n))); assert.deepEqual([...new Set(sans)], [], 'collections inconnues');
  assert.ok(lire({}, { objets: [{ id: 'ENCHANTED_SWORD' }] }).quetes.some(x => x.endsWith('hold-a-fancy-sword')));
  const rang = l => lire({}, { trophees: l }).quetes.filter(x => /trophy-frog/.test(x)).length, g = window.GRENOUILLES.map(x => x[0]); assert.equal(rang([g[0] + ':0']), 1); assert.equal(rang(['AUTRE:0']), 0); assert.equal(rang(g.slice(0, 12).map(x => x + ':0')), 2);
});
test('Rift : chats et yeux seulement quand tous sont trouvés', () => {
  const r = n => lire({ rift: { dead_cats: { found_cats: Array.from({ length: n }, (_, i) => 'c' + i) } } }).quetes.length; assert.equal(r(8), 0); assert.equal(r(9), 9);
});
test('la liste copiée ne contient ni pseudo ni identifiant', () => { const t = JSON.stringify(Q.indices({ player_id: 'secret', nether_island_player_data: { last_minibosses_killed: ['x'] }, profile: { coop_invitation: { invited_by: 'secret' } } })); assert.ok(!t.includes('secret')); });
test('toute clé cochée existe sur la page', () => {
  const m = { objectives: Object.fromEntries(window.QUETES.journal.map(q => [Q.norme(q.nom).replace(/ /g, '_'), { status: 'COMPLETE' }])), leveling: { completed_tasks: Object.keys(Q.RIFT) }, foraging: { hina: { tasks: { completed_tasks: Object.keys(Q.HINA) } }, tree_gifts: { FIG: 1e6, MANGROVE: 1e6, HELIX: 1e6 } } };
  for (const k of lire(m, { hotf: 10 }).quetes) assert.ok(cles.has(k), k);
});

test('Iron Mine et Gold Mine : les chapitres qui les ouvrent sont finis, pas les suivants', () => {
  const de = zones => lire({ player_data: { visited_zones: zones } }).quetes, n = (l, c) => l.filter(k => k.startsWith(`c:golemforge:${c}:`)).length, t = window.CHAPITRES.find(c => c.id === 'golemforge').ch.map(h => h.t.length);
  const fer = de(['golemforge_iron_mine']); assert.equal(n(fer, 1), t[0]); assert.equal(n(fer, 2), 1);
  const or = de(['golemforge_gold_mine', 'deep_caverns', 'dwarven_village']); assert.deepEqual([n(or, 1), n(or, 2), n(or, 3)], [t[0], t[1], 1]); assert.ok(!or.some(k => k.startsWith('c:deep-caverns')));
});
