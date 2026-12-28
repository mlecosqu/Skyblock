const test = require('node:test'), assert = require('node:assert'), I = require('../assets/icones.js');
global.window = {}; for (const f of ['icones', 'flips', 'jeu', 'collections', 'prix', 'hdv']) require(`../data/${f}.js`);
const A = window.APPARENCES, s = (i, r) => I.spec(i, A, r);
test('icônes : tout objet connu a un dessin valide et non vide', () => {
  const connus = new Set([...I.formes, ...I.cubes]), vus = new Map();
  for (const i of new Set([...Object.keys(window.JEU.noms), ...Object.keys(window.FLIPS.noms), ...Object.keys(window.COLLECTIONS.noms), ...Object.keys(window.PRIX.p), ...Object.keys(window.HDV.p), ...window.FLIPS.eclats.map(e => e.b)])) vus.set(s(i, 'RARE'), i);
  for (const [x, i] of vus) {
    const [f, ...c] = x.split(','), [n, v] = f.split(':');
    if (n === 'legende') assert.ok(I.legendes.includes(v), i); else assert.ok(connus.has(n), `${i} : ${x}`); if (v && n !== 'legende') assert.ok(I.visages[v], `${i} : ${x}`);
    c.slice(0, 3).forEach(k => assert.match(k, /^([0-9a-f]{6})?$/, `${i} : ${x}`));
    assert.ok(I.peindre(x).d.some((o, k) => k % 4 === 3 && o), `${i} vide`);
  }
});
test('icônes : chaque dessin tient dans sa grille, chaque visage a 64 cases', () => {
  for (const f of I.formes) { const { d } = I.peindre(f + ',4fd0cc'); let n = 0; for (let k = 3; k < d.length; k += 4) if (d[k]) n++; assert.ok(n > 25 && n < 235, `${f} : ${n}`); }
  for (const [n, v] of Object.entries(I.visages)) assert.equal(v.length, 64, n);
});
test('icônes : apparence du jeu respectée', () => {
  assert.match(s('ENCHANTED_DIAMOND'), /^diamant,4fe0d8,,,1$/); assert.match(s('DIAMOND'), /^diamant,4fe0d8$/); assert.match(s('ROGUE_SWORD', 'COMMON'), /^epee,/);
  assert.match(s('SUPERIOR_DRAGON_CHESTPLATE'), /^legende:SUPERIOR_DRAGON_CHESTPLATE,f2df11/); assert.match(s('SOUL_STRING'), /^(ficelle|laisse)/); assert.match(s('WOLF;4'), /^tete:loup/); assert.match(s('ENCHANTMENT_SHARPNESS_5'), /^enchante.*1$/); assert.match(s('PERFECT_RUBY_GEM'), /^parfait,e8303c/); assert.match(s('COBBLESTONE_GENERATOR_11'), /^tete:minion/);
});
test('icônes : les légendaires dessinés à la main sont ceux du générateur, et existent dans le jeu', () => {
  const D = require('../scripts/dessins.js'), faits = Object.keys(D);
  assert.deepEqual(I.legendes, faits);
  assert.deepEqual(faits.filter(i => !(D.ROLES[i]?.length > 20)), [], 'fonction de l’objet non écrite');
  assert.deepEqual(Object.keys(D.ROLES).filter(i => !D[i]), []);
  for (const i of faits) {
    assert.ok(window.JEU.noms[i] || window.FLIPS.noms[i] || window.COLLECTIONS.noms[i], i);
    const { n, d } = I.peindre(s(i, 'LEGENDARY')); let vues = 0; assert.equal(n, 96);
    D[i].forEach((l, y) => l.forEach((c, x) => { const k = ((y * 3 + 1) * 96 + x * 3 + 1) * 4; if (c) vues++; assert.equal(d[k + 3] ? [0, 1, 2].map(j => d[k + j].toString(16).padStart(2, '0')).join('') : null, c || null, `${i} ${x},${y} : relancer node scripts/dessins.js`); }));
    assert.ok(vues > 200, i);
  }
  assert.equal(s('STARRED_HYPERION').split(',')[0], 'legende:HYPERION');
});
test('icônes : la forme suit le type du jeu, pas le nom', () => {
  for (const [f, l] of Object.entries({ arc: 'BINGBOW SOULS_REBOUND SPIDER_QUEENS_STINGER STARRED_SPIDER_QUEENS_STINGER JUJU_SHORTBOW', epee: 'BONE_REAVER EARTH_SHARD WITHER_CLOAK BINGOLIBUR', dague: 'SILVERTWIST_KARAMBIT SILVER_LACED_KARAMBIT', pioche: 'BINGONIMBUS_2000', baton: 'TRIBAL_SPEAR', collier: 'MAGMA_LORD_GAUNTLET', ceinture: 'MANGROVE_VINE THE_PRIMORDIAL STARRED_THE_PRIMORDIAL', cape: 'PEST_VEST GOLDEN_FLEECE' })) for (const i of l.split(' ')) assert.equal(s(i, 'LEGENDARY').split(/[,:]/)[0], f, i);
  assert.match(s('REAPER_MASK', 'LEGENDARY'), /masque/);
});
