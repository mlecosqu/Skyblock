const test = require('node:test'), assert = require('node:assert');
global.window = global; require('../assets/langue.js'); for (const f of ['bestiaire', 'fairy', 'zones', 'iles', 'reperes', 'creatures']) require(`../data/${f}.js`);
const C = require('../assets/bestiaire-calc.js'), B = window.BESTIAIRE, f = n => B.f.find(x => x[0] === n);
test('bestiary : 360 familles, total proche de celui du wiki, identifiants uniques', () => {
  const b = C.bilan(B, {}); assert.equal(b.l.length, 360); assert.equal(b.max, 5140); assert.equal(b.xpMax, 5650); assert.equal(b.t, 0); assert.equal(new Set(b.l.map(x => x.id)).size, 360); assert.match(B.f.map(C.id).join(''), /^[a-z0-9_]+$/i);
  for (const x of b.l) { assert.ok(x.s.length > 3 && x.s.at(-1) === x.f[3], x.id); assert.ok(x.s.every((v, i) => !i || v > x.s[i - 1]), x.id); }
});
test('bestiary : paliers, manque et maximum', () => {
  const z = f('Zealot'), s = C.serie(B, z); assert.deepEqual([C.etat(B, z, s[4]).t, C.etat(B, z, s[4] - 1).t], [5, 4]); assert.equal(C.etat(B, z, s[4] - 1).manque, 1);
  const m = C.etat(B, z, 1e7); assert.equal(m.but, null); assert.equal(m.t, m.max); assert.equal(C.xp(99), 99); assert.equal(C.xp(100), 110);
});
test('bestiary : kills du profil réunis par famille, sans rien inventer', () => {
  assert.equal(C.reunir(B, undefined), null); const a = f('Arachne'); assert.ok(a[4].length > 1);
  assert.deepEqual(C.reunir(B, { [a[4][0]]: 3, [a[4][1]]: 4, last_killed_mob: 'x', inconnu_3: 9, [f('Zealot')[4][0]]: -2 }), { [C.id(a)]: 7 });
});
test('bestiary : ordre par effort, un boss ne passe pas devant un zombie', () => {
  const l = [C.etat(B, f('Dragon'), 0), C.etat(B, f('Crypt Ghoul'), 0), C.etat(B, f('Lapis Zombie'), 1e6)]; assert.deepEqual(C.proches(l).map(x => x.f[0]), ['Crypt Ghoul', 'Dragon']); assert.deepEqual(C.proches(l, 'kills').map(x => x.f[0]), ['Dragon', 'Crypt Ghoul']);
  const ev = (n, t) => C.enEvenement(B, f(n), Date.parse(t)); assert.ok(ev('Yeti', '2026-07-02') && !ev('Yeti', '2026-12-27') && ev('Sphinx', '2026-12-27') && ev('Shiny Pig', '2026-12-27') && !ev('Headless Horseman', '2026-12-27') && !ev('Zealot', '2026-12-27')); assert.ok(C.enGroupe(B, f('Shadow Assassin')) && !C.enGroupe(B, f('Zealot')));
});
