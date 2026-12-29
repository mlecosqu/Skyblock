// Vérifie le calcul des sets de donjon : règles relevées sur le wiki, puis recherche comparée à un essai de toutes les combinaisons.
const test = require('node:test'), assert = require('node:assert');
global.window = {};
for (const f of ['donjons', 'stats']) require(`../data/${f}.js`);
const Sets = require('../assets/sets.js'), D = window.DONJONS.pieces, T = window.STATS;
const J = { classe: 'berserk', cata: 0, combat: 0, etoiles: 0, niveauClasse: 0, familier: 100, banque: 0 }, proche = (a, b, e = .01) => assert.ok(Math.abs(a - b) <= e, `${a} au lieu de ${b}`);

test('bonus des Catacombs du wiki', () => { for (const [n, b] of [[0, 10], [5, 38], [8, 65], [20, 185], [50, 485], [80, 485]]) proche(Sets.bonusCata(n) * 100, b, 1e-6); });
test("l'Accessory Power redonne les stats affichées à 250", () => {
  proche(Sets.multAP(250), 9.64);
  proche(Sets.pouvoir(T.pouvoirs.Bloody, 250)[Sets.K.indexOf('force')], 104.13);
  assert.equal(Sets.pouvoir(T.pouvoirs.Bloody, 0)[Sets.K.indexOf('force')], 0);
  assert.equal(Object.keys(T.pouvoirs).length, 33);
});
test('dégâts et vie effective à la main', () => {
  const nu = { ...J, classe: 'healer' }, b = Sets.bilan([{ v: Sets.vec({ deg: 95, force: 100, cc: 70 }), arme: {} }], [], nu);
  // Vie 100 + Growth 300, Défense 80 ; 100 % de critique ; (5 + 95) x 2 x 1,3 x (1 + 100 %), 2 coups par seconde.
  proche(b.survie, 400 * 1.8); proche(b.coup, 520); proche(b.degats, 1040);
  proche(Sets.bilan([{ v: Sets.vec({ deg: 95, force: 100, cc: 70, fero: 50 }), arme: {} }], [], nu).degats, 1560);
  proche(Sets.bilan([{ v: Sets.vec({ deg: 95, force: 100, cc: 70, fero: 50 }), arme: {} }], [], J).degats, 1040 * 1.4);
});
test("cadence des arcs courts selon la vitesse d'attaque", () => {
  const arc = va => { const v = Sets.vec({ va }); return Sets.bilan([{ v, arme: { f: .5 } }], [], { ...J, classe: 'archer' }).degats; }, base = arc(0);
  for (const [va, t] of [[11, 10], [12, 9], [25, 8], [43, 7], [67, 6], [100, 5]]) proche(arc(va) / base, 10 / t, 1e-9);
});
test('mage : mana, attente entre deux sorts, Wise Dragon', () => {
  const m = { ...J, classe: 'mage' }, sort = (t, ens = []) => Sets.bilan([{ v: Sets.vec({ base: 1000 }), arme: { x: .3, m: 100, t } }], ens, m).degats;
  // 250 d'Intelligence, 350 de mana, 5 % de dégâts de capacité : 3,5 sorts.
  proche(sort(0), 1000 * 1.75 * 1.05 * 3.5); proche(sort(0, [{ mana: .01 }]), 1000 * 1.75 * 1.05 * 50); proche(sort(0, [{ mana: .5 }]), 1000 * 1.75 * 1.05 * 7); proche(sort(5), 1000 * 1.75 * 1.05 * 2);
});
test("mage au clic droit : le Sheep passe devant l'Ender Dragon, le clic gauche garde l'inverse", () => {
  const W = 'WISE_WITHER_', pieces = ['WITHER_GOGGLES', W + 'CHESTPLATE', W + 'LEGGINGS', W + 'BOOTS', 'STARRED_BONE_NECKLACE', 'STARRED_SHADOW_ASSASSIN_CLOAK'];
  const tenue = (fam, arme, jeu) => { const j = { ...J, classe: 'mage', cata: 26, niveauClasse: 26, combat: 35, jeu }; return Sets.bilan([...[...pieces, arme].map(i => ({ ...Sets.piece(i, D[i], j), ...(i === arme && { arme: T.armes[i] || {} }) })), { v: Sets.pouvoir(T.pouvoirs.Sighted, 700) }, Sets.familier(fam, T.familiers[fam], j)], [], j); };
  const s = tenue('SHEEP', 'BAT_WAND'), d = tenue('ENDER_DRAGON', 'BAT_WAND');
  assert.ok(s.degats > d.degats * 1.3, `${s.degats} contre ${d.degats}`); assert.ok(d.survie > s.survie);
  assert.ok(tenue('ENDER_DRAGON', 'HYPERION', 'gauche').degats > tenue('SHEEP', 'HYPERION', 'gauche').degats);
});
test('objet de donjon : le bonus suit le niveau Catacombs, les étoiles et la transformation', () => {
  const pv = (id, j) => Sets.piece(id, D[id], { ...J, ...j }).v[Sets.K.indexOf('pv')], b = D.SHADOW_ASSASSIN_CHESTPLATE.s.HEALTH;
  proche(pv('SHADOW_ASSASSIN_CHESTPLATE', { cata: 20 }), b * 2.85); proche(pv('SHADOW_ASSASSIN_CHESTPLATE', { cata: 20, etoiles: 5 }), b * 3.35);
  proche(pv('STRONG_DRAGON_CHESTPLATE', { cata: 5 }), D.STRONG_DRAGON_CHESTPLATE.s.HEALTH);
});
test('la recherche respecte le budget et reste proche du meilleur résultat possible', () => {
  let g = 7; const al = n => (g = g * 48271 % 2147483647) % n, places = ['casque', 'plastron', 'jambieres', 'bottes', 'arme'], j = { ...J, classe: 'healer' };
  let ecarts = 0; const essais = 20;
  for (let essai = 0; essai < essais; essai++) {
    const l = Object.fromEntries(places.map(p => [p, [{ id: null, c: 0, v: Sets.vec() }, ...[1, 2, 3, 4, 5, 6].map(i => { const c = 5 + al(60); return { id: p + i, c: c * 1e5, v: Sets.vec({ pv: al(3 * c), def: al(2 * c), force: al(2 * c), dc: al(2 * c), ...(p === 'arme' ? { deg: 50 + 3 * c } : {}) }), ...(p === 'arme' ? { arme: {} } : {}) }; })]]));
    l.arme[0].arme = {};
    const B = 1e7, note = b => Math.log(b.degats + 1) + Math.log(b.survie + 1), r = Sets.chercher(l, B, .5, j);
    let top = -1; const suite = (i, c, k) => { if (k > B) return; if (i === 5) { top = Math.max(top, note(Sets.bilan(c, [], j))); return; } for (const x of l[places[i]]) suite(i + 1, [...c, x], k + x.c); }; suite(0, [], 0);
    assert.ok(r.cout <= B); ecarts += top - note(r); assert.ok(note(r) > top - .2, `essai ${essai} : ${note(r)} au lieu de ${top}`);
  }
  assert.ok(ecarts / essais < .03, `écart moyen ${ecarts / essais}`);
});
test('chaque effet écrit à la main vise une pièce ou un familier qui existe', () => {
  for (const id of ['HYPERION', 'VALKYRIE', 'SCYLLA', 'ASTRAEA', 'TERMINATOR', 'STING', 'STONE_BLADE', 'ADAPTIVE_BELT', 'SUPERIOR_DRAGON_HELMET', 'WISE_DRAGON_HELMET', 'ADAPTIVE_HELMET']) assert.ok(D[id], id);
  for (const id of ['SKELETON', 'LION', 'ENDER_DRAGON', 'BLUE_WHALE', 'TURTLE', 'ELEPHANT', 'SHEEP', 'TIGER', 'GOLDEN_DRAGON']) assert.ok(T.familiers[id], id);
  for (const n of ['Ancient', 'Withered', 'Loving', 'Renowned', 'Perfect']) assert.ok(T.reforges[n], n);
});
