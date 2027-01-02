const test = require('node:test'), assert = require('node:assert');
global.window = {}; if (typeof L === 'undefined') require('../assets/langue.js');
for (const f of ['metiers', 'mes-stats', 'stats', 'arbres', 'accessoires', 'slayers', 'descriptions', 'sources', 'lexique']) require(`../data/${f}.js`);
const P = require('../assets/mes-stats-calc.js'), { ECLATS } = require('../assets/maxer-calc.js'), StatCalc = require('../assets/stat-calc.js'), W = window;
const D = { M: W.MES_STATS, S: W.STATS, ARBRES: W.ARBRES, ACCESSOIRES: W.ACCESSOIRES, SLAYERS: W.SLAYERS.l, ECLATS, faits: { 'foraging/gifts': 3 } };
const R = () => ({ niveaux: { COMBAT: 20, FORAGING: 23, MINING: 10 }, niveauSb: 101, slayers: { zombie: 5, spider: 0 }, hotm: 3, cata: 0, ap: 250, pouvoir: 'fortuitous', reglage: { strength: 10, health: 2 },
  porte: [{ p: 'casque', id: 'HELIX_ARMOR_HELMET', ench: { growth: 5 }, l: ['§7Health: §c+175 §9(+15) §8(+434.29)', '§7Sweep: §2+20', '§7Crit Damage: §9+1,039.5%', '', '§9Growth V', 'Grants +75 Health.', '§6Full Set Bonus: Test §7(4/4)', '§7Grants §c+7 Strength§7.', '', '§6§lLEGENDARY HELMET'] }],
  sac: [{ id: 'FARMING_TALISMAN', l: ['Speed: +1'] }, { id: 'WOLF_TALISMAN', l: ['Health: +3'] }, { id: 'WOLF_RING', l: ['Health: +5'] }],
  familiers: [{ id: 'SLOTH', r: 4, n: 86, actif: true }], attributs: { nature_elemental: 4, forest_strength: 5 }, noeuds: { mining: {}, foraging: { sweep: 26, foraging_madness: 1, lottery: 1, iron_lungs: 5, toggle_iron_lungs: false } }, essence: { permanent_strength: 3, catacombs_strength: 5 }, scoreFamiliers: 60, cookie: true, gateaux: [['Strength', 2]] });
const O = { M: W.MES_STATS, SOURCES: W.SOURCES, D: W.DESCRIPTIONS, StatCalc, familles: W.ACCESSOIRES.familles, ARBRES: W.ARBRES, ECLATS, SLAYERS: W.SLAYERS.l, possede: new Set(['FARMING_TALISMAN']), nomsStats: W.MES_STATS.stats, prix: () => 1000 };

test('texte du jeu : premier nombre seulement, jamais la phrase d’un enchantement', () => {
  assert.deepEqual(P.lireTexte(R().porte[0].l), { Health: 175, Sweep: 20, 'Crit Damage': 1039.5 }); assert.deepEqual(P.bonusSet(['Full Set Bonus: X (2/4)', 'Grants +7 Strength.']), null);
  assert.deepEqual(P.fixe('Grants +10 Fig Fortune and +10 Mangrove Fortune.'), { 'Fig Fortune': 10, 'Mangrove Fortune': 10 }); assert.equal(P.fixe('Grants +5 Strength while on Foraging Islands.'), null);
});
test('stats : chaque source compte une fois', () => {
  const c = P.calculer(R(), D), de = (s, o) => (c.s[s] || []).filter(x => x[0] === o).reduce((a, x) => a + x[1], 0);
  assert.equal(de('Health', 'base'), 100); assert.equal(de('Health', 'sb'), 505); assert.equal(de('Strength', 'sb'), 20); assert.equal(de('Health', 'armure'), 175); assert.equal(de('Strength', 'set'), 7);
  assert.equal(de('Health', 'slayer'), 2); assert.equal(de('Strength', 'reglage'), 10); assert.equal(de('Health', 'reglage'), 10); assert.equal(de('Strength', 'essence'), 3, 'un perk des Catacombs ne compte pas partout'); assert.equal(de('Strength', 'gateau'), 2);
  assert.equal(de('Crit Damage', 'pouvoir'), W.STATS.pouvoirs.Fortuitous.s.dc, 'à 250 d’Accessory Power, les valeurs de la fiche'); assert.equal(de('Health', 'attribut'), 4, 'quatre éclats communs = niveau 2, +2 chacun');
  assert.ok(Math.abs(de('Sweep', 'familier') - 21.25) < .3); assert.equal(de('Sweep', 'arbre'), 36, 'perk Sweep 26 et Foraging Madness, sans la loterie'); assert.equal(de('Respiration', 'arbre'), 0, 'perk désactivé'); assert.equal(de('Sweep', 'progres'), 3);
  assert.equal(de('Combat Wisdom', 'cookie'), 25); assert.equal(de('Magic Find', 'score'), 3); assert.equal(de('Crit Chance', 'metier'), 10); assert.ok(c.cond.some(x => x[0] === 'Strength' && /Foraging Islands/.test(x[2])));
  assert.equal(P.calculer({ ...R(), sac: null }, D).manque.includes('accessoires'), true); for (const s in c.s) assert.ok(P.TOUTES.includes(s), s);
});
test('accessoires : une seule version par famille', () => { const f = W.ACCESSOIRES.familles.find(x => x.length > 1), c = P.calculer({ ...R(), sac: [f[1], f[0], f[0]].map((id, i) => ({ id, l: [`Health: +${10 - i}`] })) }, D); assert.equal(c.s.Health.filter(x => x[0] === 'accessoire').length, 1); assert.equal(c.s.Health.find(x => x[0] === 'accessoire')[1], 10); });
test('profil vide : aucune stat inventée, tout ce qui manque est dit', () => { const c = P.calculer({}, D); assert.equal(P.total(c, 'Strength'), 0); assert.equal(P.total(c, 'Health'), 100); assert.deepEqual(c.manque.sort(), ['accessoires', 'attributs', 'familier', 'metiers', 'pouvoir', 'sb', 'tenue']); });
test('pistes : gain réel, rien de déjà possédé, rien d’interdit par le niveau', () => {
  const r = R(), c = P.calculer(r, D);
  for (const s of P.TOUTES) { const x = P.pistes(s, r, c, O); for (const y of [...x.sans, ...x.avec, ...x.jeu, ...x.bientot]) assert.ok(y.v > 0 && !Number.isNaN(y.v), s + JSON.stringify(y)); for (const y of [...x.sans, ...x.avec]) { assert.ok(y.i && y.c !== null && y.c !== undefined, s); assert.ok(!O.possede.has(y.i) || y.a); for (const t of W.DESCRIPTIONS.d[y.i]?.[1] || []) assert.notEqual(P.permis(t, r, c), false, y.i + ' ' + t); } assert.equal(new Set(x.avec.map(y => y.p)).size, x.avec.length); }
  const h = P.pistes('Health', r, c, O); assert.ok(h.sans.some(y => /^ENCHANTMENT_GROWTH_[67]$/.test(y.i)), 'Growth'); assert.ok(P.pistes('Strength', r, c, O).jeu.some(y => y.n === 'FORAGING' && y.x === 24 && y.v === 2));
  const sw = P.pistes('Sweep', r, c, O); assert.ok(sw.avec.every(y => y.i !== 'HELIX_ARMOR_HELMET')); assert.ok(sw.bientot.length || sw.avec.length);
});
test('sans profil : les pistes marchent quand même', () => { const x = P.pistes('Strength', {}, P.VIDE, O); assert.ok(x.sans.length > 3 && x.jeu.length); assert.equal(x.avec.length, 0); });
test('condition : non lue ne vaut pas refusée', () => { const c = P.calculer(R(), D); assert.equal(P.permis('Foraging Skill 25', R(), c), false); assert.equal(P.permis('Combat Skill 20', R(), c), true); assert.equal(P.permis('Fishing Skill 5', R(), c), null); assert.equal(P.permis('Zombie Slayer 1', R(), c), true); assert.equal(P.permis('MVP+ to consume!', R(), c), null); });
test('pistes : les shards de la Hunting Box sont déduites', () => {
  const x = shards => P.pistes('Health', { ...R(), shards }, P.calculer(R(), D), O).sans.find(y => y.i === 'SHARD_GROVE'); // 4 absorbées : niveau 2, il en faut 5 pour le 3
  assert.deepEqual([x(undefined).q, x({ t: [4, null], l: { SHARD_GROVE: [4, null] } }).q], [5, 5]); const a = x({ l: { SHARD_GROVE: [4, 2] } }), b = x({ l: { SHARD_GROVE: [4, 9] } }); assert.deepEqual([a.q, a.b, a.c, b.q, b.c, b.a], [3, 2, 3000, 0, 0, true]);
});
// Shards achetées au moindre coût. 96 communes = niveau 10, 24 légendaires = niveau 10.
const Os = prix => ({ M: W.MES_STATS, ECLATS, cout: (i, q) => prix[i] === undefined ? null : prix[i] * q }), lu = (attributs, plus = {}) => { const r = { ...R(), attributs, ...plus }; return [r, P.calculer(r, D)]; };
test('shards : présentes, elles changent le total ; absentes, rien ne bouge et c’est dit', () => {
  const [, avec] = lu({ nature_elemental: 96 }), [, vide] = lu({}), [, sans] = lu(null);
  assert.equal(P.total(avec, 'Health') - P.total(vide, 'Health'), 20); assert.equal(P.total(sans, 'Health'), P.total(vide, 'Health')); assert.ok(sans.manque.includes('attributs')); assert.ok(!vide.manque.includes('attributs'));
});
test('shards : un Echo renforce ses attributs, sur une ligne à part', () => {
  const de = a => lu(a)[1].s.Health.filter(x => x[0] === 'attribut').map(x => [x[2], x[1]]);
  assert.deepEqual(de({ nature_elemental: 96, echo_of_elemental: 24 }), [['Nature Elemental', 20], ['Echo of Elemental', 4]]);
  assert.deepEqual(de({ nature_elemental: 96, echo_of_elemental: 24, echo_of_echoes: 24 })[1], ['Echo of Elemental', 6]); assert.ok(!lu({ echo_of_elemental: 24 })[1].s.Health.some(x => x[0] === 'attribut'));
});
test('shards : un attribut inconnu est signalé, jamais additionné ; un bonus de situation reste à part', () => {
  const [, c] = lu({ nature_elemental: 1, attribut_tout_neuf: 9, animal_resistance: 96, pas_absorbe: 0 }); assert.deepEqual(c.hors, ['attribut_tout_neuf']); assert.ok(!(c.s.Defense || []).some(x => x[0] === 'attribut')); assert.ok(c.cond.some(x => x[0] === 'Defense' && /Animal Resistance/.test(x[1])));
});
test('shards : chaque Echo vise une vraie shard, de la bonne rareté', () => {
  require('../data/flips.js'); require('../data/attributs.js'); const L2 = { C: 'COMMON', U: 'UNCOMMON', R: 'RARE', E: 'EPIC', L: 'LEGENDARY' };
  for (const [k, [id, nom, rar, pc, vise]] of Object.entries(P.ECHOS)) { const e = W.FLIPS.eclats.find(x => x.b === id), a = W.ATTRIBUTS.find(x => x.id === e.id); assert.equal(a.n, nom, k); assert.equal(L2[e.id[0]], rar, nom); assert.equal(parseFloat(a.v), pc, nom); if (vise) assert.ok(Object.keys(W.MES_STATS.attributs).some(x => vise.test(x)), nom); }
});
test('shards à acheter : la moins chère par point, sans prix inventé, Hunting et Hunting Box compris', () => {
  const prix = { SHARD_GROVE: 100, SHARD_BRAMBLE: 10, SHARD_SYLVAN: 1, SHARD_MIST: 50 }, go = (attributs, plus) => { const [r, c] = lu(attributs, plus); return P.shardsUtiles(r, c, Os(prix), ['Health', 'Intelligence']); }, h = n => ({ niveaux: { HUNTING: n } });
  let u = go({}, h(5)); assert.deepEqual(u.acheter.map(x => x.i), ['SHARD_BRAMBLE', 'SHARD_MIST']); assert.deepEqual(u.bientot.map(x => [x.i, x.h]), [['SHARD_SYLVAN', 10]]); assert.ok(u.inconnus > 0); assert.ok([...u.acheter, ...u.bientot].every(x => prix[x.i]));
  assert.equal(go({}, h(10)).acheter[0].i, 'SHARD_SYLVAN'); assert.equal(go({ forest_elemental: 1 }, h(0)).acheter[0].i, 'SHARD_SYLVAN', 'déjà commencé : le joueur peut l’absorber'); assert.equal(go({}).acheter[0].i, 'SHARD_SYLVAN', 'Hunting non lu : proposé, condition affichée');
  u = go({}, { ...h(0), shards: { l: { SHARD_GROVE: [0, 1] } } }); assert.deepEqual(u.absorber.map(x => [x.i, x.c]), [['SHARD_GROVE', 0]]); assert.ok(!u.acheter.some(x => x.i === 'SHARD_GROVE'));
  assert.deepEqual(go({ nature_elemental: 96, echo_of_elemental: 24, wood_elemental: 1 }, h(5)).acheter.find(x => x.i === 'SHARD_BRAMBLE').v, { Health: 2.4 });
});
test('shards à acheter : une stat au maximum n’est pas proposée', () => { const [r, c] = lu({}); c.s.Speed = [['armure', 400, 'X']]; assert.equal(P.shardsUtiles(r, c, Os({ SHARD_OBSIDIAN_DEFENDER: 1 }), ['Speed']).acheter.length, 0); });
// Stat tuning, chez Maxwell. Stats et points des captures de Moran, 2 janvier 2027.
require('../data/tuning.js'); const RC = require('../assets/reforges-calc.js'), Profil = require('../assets/profil.js'), T = W.TUNING, JEU = { Health: 1596, Defense: 688, Speed: 400, Strength: 398, 'Crit Damage': 289, 'Crit Chance': 133, 'Attack Speed': 0, Intelligence: 613 };
const tun = (but, x = {}) => P.tuning({ T, stats: JEU, pose: {}, n: 76, but, BUTS: RC.BUTS, CLES: RC.CLES, ...x });
test('tuning : règles identiques au reste du site, sources datées', () => { assert.deepEqual(T.valeurs, W.MES_STATS.reglage); assert.ok(T.sources.length && /^\d{4}-\d\d-\d\d$/.test(T.lu)); for (const s of ['Attack Speed', 'Speed']) assert.equal(T.limites[s], W.MES_STATS.max[s]); });
test('tuning : profil complet, une réponse par objectif', () => {
  assert.deepEqual(tun('survie').p, { health: 76 }); assert.deepEqual(tun('survie').lignes, [['health', 0, 76, 1596, 1976]]); assert.deepEqual(tun('sorts').p, { intelligence: 76 });
  assert.deepEqual(tun('degats').p, { critical_damage: 17, attack_speed: 59 }); assert.deepEqual(tun('Strength').p, { strength: 76 }); for (const s of ['Speed', 'Crit Chance']) { const x = tun(s); assert.deepEqual([x.p, x.reste], [{}, 76], s); }
});
test('tuning : part des points déjà placés', () => {
  const x = tun('survie', { pose: { strength: 40, health: 10 } }); assert.deepEqual(x.lignes, [['health', 10, 76, 1596, 1926], ['strength', 40, 0, 398, 358]]); assert.ok(tun('survie', { pose: { health: 76 } }).deja);
  const y = tun('Crit Chance', { stats: { ...JEU, 'Crit Chance': 99 }, pose: { health: 70 } }); assert.deepEqual([y.p, y.reste], [{ health: 70, critical_chance: 5 }, 1], 'les points de trop restent où ils sont');
});
test('tuning : le meilleur, vérifié en essayant tout', () => {
  for (const [f, d, c, a, n] of [[100, 50, 60, 0, 30], [398, 289, 133, 10, 30], [20, 400, 97, 50, 25], [300, 300, 0, 99, 20], [500, 20, 95, 30, 30]]) {
    const stats = { Strength: f, 'Crit Damage': d, 'Crit Chance': c, 'Attack Speed': a }, v = (s, e, k) => RC.BUTS.degats({ Damage: 0, Ferocity: 0, Strength: f + s, 'Crit Damage': d + e, 'Crit Chance': c + k * .2, 'Attack Speed': a + (n - s - e - k) * .3 }); let haut = 0;
    for (let s = 0; s <= n; s++) for (let e = 0; e <= n - s; e++) for (let k = 0; k <= n - s - e; k++) haut = Math.max(haut, v(s, e, k));
    const p = tun('degats', { stats, n }).p, moi = RC.BUTS.degats({ Damage: 0, Ferocity: 0, Strength: f + (p.strength || 0), 'Crit Damage': d + (p.critical_damage || 0), 'Crit Chance': c + (p.critical_chance || 0) * .2, 'Attack Speed': a + (p.attack_speed || 0) * .3 }); assert.ok(moi >= haut * (1 - 1e-8), JSON.stringify([f, d, c, a, n, p]));
  }
});
test('tuning : champ absent = inconnu, jamais zéro', async () => {
  assert.deepEqual(tun('survie', { stats: { ...JEU, Defense: null } }), { manque: ['Defense'] }); assert.equal(P.pointsTuning(T, { ap: null, reglage: null }, ECLATS), null); assert.equal(P.pointsTuning(T, { ap: 765 }, ECLATS).n, 76); assert.equal(P.pointsTuning(T, { ap: 100, reglage: { health: 15 } }, ECLATS).n, 15);
  assert.equal(P.pointsTuning(T, { ap: 100, attributs: { tuning_box: 24 } }, ECLATS).n, 20);
  const lire = async a => (await Profil.lire({ success: true, profiles: [{ cute_name: 'Kiwi', selected: true, members: { a: { ...(a && { accessory_bag_storage: a }) } } }] }, 'a', null, W.METIERS.niveaux)).reglage;
  assert.equal(await lire(null), null); assert.equal(await lire({ tuning: {} }), null); assert.deepEqual(await lire({ tuning: { slot_0: { health: 0 } } }), {}); assert.deepEqual(await lire({ tuning: { slot_0: { strength: 10 } } }), { strength: 10 });
  const { reglage, ...sans } = R(); assert.equal(P.total(P.calculer({ ...sans, reglage: null }, D), 'Strength'), P.total(P.calculer(R(), D), 'Strength') - 10);
});
