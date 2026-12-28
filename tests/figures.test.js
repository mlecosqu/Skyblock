const test = require('node:test'), assert = require('node:assert'), F = require('../assets/figures.js');
global.window ||= global; require('../data/monstres.js');
test('figures : chaque forme se peint, sans toucher les bords', () => {
  for (const f of F.corps) { const { w, h, d } = F.peindre(`${f},8a6a4a,c03040,3a3020`, 'essai', 4); let n = 0; for (let i = 3; i < d.length; i += 4) n += d[i] > 0; assert.ok(n > w * h * .15, f); for (let x = 0; x < w; x++) assert.equal(d[(x) * 4 + 3], 0, f + ' coupé en haut'); for (let y = 0; y < h; y++) { assert.equal(d[y * w * 4 + 3], 0, f + ' coupé à gauche'); assert.equal(d[(y * w + w - 1) * 4 + 3], 0, f + ' coupé à droite'); } }
});
test('figures : familles des créatures', () => {
  for (const [n, f] of [['Zealot', 'ender'], ['Voidgloom Seraph IV', 'ender'], ['Creeper', 'creeper'], ['Arachne', 'arai'], ['Superior Ender Dragon', 'dragon'], ['Sven Packmaster I', 'bete'], ['Tiger Shark', 'poisson'], ['Emerald Slime', 'gelee'], ['Necron', 'crane'], ['King Minos', 'humain']]) assert.equal(F.decrire(n, window.MONSTRES.m[n]?.t).split(',')[0], f, n);
  const m = Object.entries(window.MONSTRES.m).filter(([, x]) => x.g !== 'maire'); assert.ok(m.filter(([n, x]) => F.decrire(n, x.t)).length > m.length * .95); assert.equal(F.decrire('Volt', 'None!'), null);
});
test('figures : une armure change le personnage, un nom donne toujours les mêmes habits', () => {
  const v = F.personne('Maddox'), a = F.peindre(v, 'Maddox', 2), b = F.peindre(v, 'Maddox', 2, { casque: 'f0d020', bottes: 'c02020' }); assert.deepEqual(a.d, F.peindre(v, 'Maddox', 2).d); assert.notDeepEqual([...a.d], [...b.d]);
});
