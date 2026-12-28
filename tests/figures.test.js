const test = require('node:test'), assert = require('node:assert'), F = require('../assets/figures.js');
global.window ||= global; require('../data/monstres.js'); require('../data/figures.js'); require('../data/bestiaire.js');
test('figures : chaque mob de base se peint, sans toucher les bords', () => {
  for (const f of F.corps) { const { w, h, d } = F.peindre(f, 'essai', 4); let n = 0; for (let i = 3; i < d.length; i += 4) n += d[i] > 0; assert.ok(n > w * h * .13, f); for (let x = 0; x < w; x++) assert.equal(d[x * 4 + 3], 0, f + ' coupé en haut'); for (let y = 0; y < h; y++) { assert.equal(d[y * w * 4 + 3], 0, f + ' coupé à gauche'); assert.equal(d[(y * w + w - 1) * 4 + 3], 0, f + ' coupé à droite'); } }
});
test('figures : chaque créature part du bon mob de Minecraft', () => {
  const base = n => F.decrire(n, window.MONSTRES.m[n]?.t)?.split(/[,;]/)[0];
  for (const [b, l] of Object.entries({ chauve: ['Bat', 'Murkbat'], sorciere: ['Witch', 'Sea Witch', 'Crazy Witch'], blaze: ['Blaze', 'Ashfang', 'Millennia-Aged Blaze', 'Inferno Demonlord IV'], ender: ['Zealot', 'Voidgloom Seraph IV'], creeper: ['Creeper'], araignee: ['Arachne', 'Tarantula Broodfather'], dragon: ['Superior Ender Dragon'], loup: ['Sven Packmaster I'], wither: ['Necron'], gelee: ['Emerald Slime'], magma: ['Magma Boss'], pieuvre: ['Squid'], cochon: ['Pig'], mouton: ['Sheep'], tortue: ['Snapping Turtle'], joueur: ['King Minos', 'Tiger Shark', 'Goblin'], zombie: ['Crypt Ghoul', 'Revenant Horror'], squelette: ['Sniper'] })) for (const n of l) assert.equal(base(n), b, n);
  // Un blaze reste un blaze : seules ses stats changent.
  assert.equal(F.decrire('Ashfang'), F.decrire('Blaze'));
  const m = Object.entries(window.MONSTRES.m).filter(([, x]) => x.g !== 'maire'); assert.ok(m.filter(([n, x]) => F.decrire(n, x.t)).length > m.length * .95); assert.equal(F.decrire('Volt', 'None!'), null);
  const connus = new Set(F.corps); for (const [n, v] of Object.entries(window.FIGURES)) { assert.ok(connus.has(v.split(/[,;]/)[0]), n + ' : ' + v); const { d } = F.peindre(v, n, 1); assert.ok(d.some((x, i) => i % 4 === 3 && x), n); }
});
test('figures : tout familier et tout éclat a un corps', () => { const I = require('../assets/icones.js'); for (const n of ['BAT', 'BLAZE', 'WITCH', 'GOLDEN_DRAGON', 'BAL', 'OWL', 'MAMMOTH']) assert.ok(F.corps.includes(I.creatureDe(n).split(',')[0]), n); });
test('figures : une armure change le personnage, un nom donne toujours les mêmes habits', () => {
  const v = F.personne('Maddox'), a = F.peindre(v, 'Maddox', 2), b = F.peindre(v, 'Maddox', 2, { casque: 'f0d020', bottes: 'c02020' }); assert.deepEqual(a.d, F.peindre(v, 'Maddox', 2).d); assert.notDeepEqual([...a.d], [...b.d]);
});
