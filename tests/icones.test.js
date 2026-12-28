const test = require('node:test'), assert = require('node:assert'), I = require('../assets/icones.js');
global.window = {}; for (const f of ['icones', 'flips', 'jeu', 'collections', 'prix', 'hdv']) require(`../data/${f}.js`);
const A = window.APPARENCES, s = (i, r) => I.spec(i, A, r);
test('icônes : tout objet connu a un dessin valide et non vide', () => {
  const connus = new Set([...I.formes, ...I.cubes]), vus = new Map();
  for (const i of new Set([...Object.keys(window.JEU.noms), ...Object.keys(window.FLIPS.noms), ...Object.keys(window.COLLECTIONS.noms), ...Object.keys(window.PRIX.p), ...Object.keys(window.HDV.p), ...window.FLIPS.eclats.map(e => e.b)])) vus.set(s(i, 'RARE'), i);
  for (const [x, i] of vus) {
    const [f, ...c] = x.split(','), [n, v] = f.split(':');
    assert.ok(connus.has(n), `${i} : ${x}`); if (v) assert.ok(I.visages[v] || n !== 'tete' && I.formes.includes(v), `${i} : ${x}`);
    c.filter((_, k) => k !== 3).forEach(k => assert.match(k, /^([0-9a-f]{6})?$/, `${i} : ${x}`));
    assert.ok(I.peindre(x).d.some((o, k) => k % 4 === 3 && o), `${i} vide`);
  }
});
test('icônes : chaque dessin tient dans sa grille, chaque visage a 64 cases', () => {
  for (const f of I.formes) { const { d } = I.peindre(f + ',4fd0cc'); assert.equal(d.length, 32 * 32 * 4, f); let n = 0; for (let k = 3; k < d.length; k += 4) if (d[k]) n++; assert.ok(n > 90 && n < 940, `${f} : ${n}`); }
  for (const [n, v] of Object.entries(I.visages)) assert.equal(v.length, 64, n);
});
test('icônes : apparence du jeu respectée', () => {
  assert.match(s('ENCHANTED_DIAMOND'), /^diamant,4fe0d8,,,1$/); assert.match(s('DIAMOND'), /^diamant,4fe0d8$/); assert.match(s('HYPERION', 'LEGENDARY'), /^necron,2fa8f0/); assert.equal(s('STARRED_HYPERION'), s('HYPERION')); assert.match(s('IRON_SWORD'), /^epee,d6dade/);
  assert.match(s('SUPERIOR_DRAGON_CHESTPLATE'), /^ecailles,f2df11/); assert.match(s('SOUL_STRING'), /^(ficelle|laisse)/); assert.match(s('WOLF;4'), /^tete:loup/); assert.match(s('ENCHANTMENT_SHARPNESS_5'), /^enchante.*1$/); assert.match(s('PERFECT_RUBY_GEM'), /^parfait,e8303c/); assert.match(s('COBBLESTONE_GENERATOR_11'), /^tete:minion/);
});
test('icônes : ni faux papier, ni faux meuble, et peu de dessins neutres', () => {
  assert.match(s('PAPER'), /^papier/); assert.match(s('ENCHANTED_PAPER'), /^papier,,,,1$/);
  for (const [i, f] of Object.entries({ COPPER_INGOT: 'lingot,d8774a', HONEYCOMB: 'alveole', MELON_JUICE: 'fiole', COPPER_BLOCK: 'metal', VINYL_BEETLE: 'disque', EXPORTABLE_CARROTS: 'caisse_carottes', UNSTABLE_FRAGMENT: 'frag_dragon', DUNGEON_BOSS_KEY: 'cle_ornee', LARGE_FISH_BOWL: 'bocal', BRONZE_BOWL: 'bol', REAPER_MASK: 'masque_crane', REAPER_SCYTHE: 'faux', KUUDRA_BURNING_TIER_KEY: 'cle_ornee', SYNTHESIS_GARDEN_CHIP: 'puce_jardin', CHILI_PEPPER: 'piment', LAMP_GREEN: 'lanterne_or', HUB_PORTAL: 'portail', CHEF_PERSONALITY: 'tete:minion', DIAMOND_ORE: 'minerai' })) assert.ok(s(i).startsWith(f), `${i} : ${s(i)}`);
  const noms = [...new Set([...Object.keys(window.JEU.noms), ...Object.keys(window.FLIPS.noms), ...Object.keys(window.COLLECTIONS.noms), ...Object.keys(window.PRIX.p), ...Object.keys(window.HDV.p)])], papiers = noms.filter(i => /^papier/.test(s(i)));
  assert.deepEqual(papiers.sort(), ['ENCHANTED_PAPER', 'PAPER']);
  const cats = {}; for (const [k, l] of Object.entries(window.FLIPS.cats)) for (const i of l.split(',')) cats[i] = k;
  const neutres = noms.filter(i => /^(brut|tete:simple),/.test(I.spec(i, A, 'COMMON', cats[i])) && !/^ROUGH_/.test(i)); assert.ok(neutres.length <= 70, `${neutres.length} objets au dessin neutre : ${neutres.join(' ')}`);
});
test('icônes : un objet inconnu garde un dessin neutre, sans rien inventer', () => { assert.equal(s('OBJET_XYZQ', 'COMMON'), 'brut,b8c0c8'); assert.equal(I.spec('OBJET_XYZQ', undefined, 'COMMON'), 'brut,b8c0c8'); assert.ok(I.peindre('forme_absente,4fd0cc').d.some(Boolean)); });
test('icônes : le tableau scripts/dessins.txt est bien recopié dans data/icones.js, un seul dessin par objet', () => {
  const l = require('node:fs').readFileSync(require.resolve('../scripts/dessins.txt'), 'utf8').split('\n').filter(x => x && x[0] !== '#').map(x => x.split(' = '));
  assert.deepEqual(A.o, Object.fromEntries(l.map(([d, i]) => [d, i.replaceAll(' ', ',')])));
  const ids = l.flatMap(x => x[1].split(' ')); assert.equal(new Set(ids).size, ids.length); assert.ok(ids.length > 2200);
});
test('icônes : emblèmes, runes et teintures', () => {
  assert.match(s('BAT_TALISMAN'), /^medaille:chauve/); assert.match(s('MUSIC_RUNE;2'), /^rune:disque/); assert.match(s('DYE_CARMINE'), /^teinture,[0-9a-f]{6}$/);
  const px = x => Buffer.from(I.peindre(x).d).toString('base64'); assert.notEqual(px('medaille:chauve,c8ced6'), px('medaille:loup,c8ced6')); assert.notEqual(px('medaille,c8ced6'), px('medaille:epee,c8ced6'));
});
test('icônes : aucune forme dessinée sans objet pour la montrer', () => {
  const src = require('node:fs').readFileSync(require.resolve('../assets/icones.js'), 'utf8').split('// </formes>')[1], posees = new Set(Object.keys(A.o).flatMap(x => x.split(',')[0].split(':')));
  assert.deepEqual(I.formes.filter(f => !posees.has(f) && !new RegExp(`['\\x60=;]${f}\\b|\\b${f}: \\[`).test(src)), []);
  for (const e of ['CROWN_OF_AVARICE', 'FIRST_MASTER_STAR', 'GIANTS_SWORD']) assert.notEqual(s(e), s('HYPERION'), e);
  assert.equal(new Set(['FIRST', 'SECOND', 'THIRD', 'FOURTH', 'FIFTH'].map(n => s(n + '_MASTER_STAR'))).size, 5);
});
