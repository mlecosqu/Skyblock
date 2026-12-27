const test = require('node:test'), assert = require('node:assert');
require('../assets/langue.js'); global.window ||= global;
for (const f of 'fairy iles zones reperes creatures slayers spots frappe bestiaire voyages'.split(' ')) require(`../data/${f}.js`);
const w = global.window, C = require('../assets/spots-calc.js'), Lx = require('../assets/lieux-calc.js'), F = w.FRAPPE, j = (coup, plus) => ({ coup, parSec: 2, touche: 1, route: 1, combat: 60, pv: 1e5, def: 900, ...plus });
test('spots : lieux et créatures connus du site, chiffres valables', () => {
  const noms = new Set(w.BESTIAIRE.f.map(f => f[0].toLowerCase())), iles = new Set(w.FAIRY.iles.map(i => i.id)), warps = new Set(Object.values(w.VOYAGES.l || w.VOYAGES).map(v => v.id));
  assert.deepEqual(Object.keys(w.SPOTS), w.SLAYERS.l.filter(s => !s.motes).map(s => s.id));
  for (const l of Object.values(w.SPOTS)) for (const x of l) { assert.ok(iles.has(x.i), x.n); assert.ok(x.m.some(m => !m[5]), x.n); if (x.w) assert.ok(warps.has(x.w[1]), x.w[1]); for (const m of x.m) assert.ok(m[2] > 0 && m[3] > 0 && m[4] > 0, m[0]); if (x.p) assert.match(Lx.adresse(x.i, x.p, x.n), /^fairy-souls\.html#/); }
  assert.ok(noms.has('crypt ghoul'));
});
test('enchantements : valeurs du jeu', () => { assert.deepEqual(F.bane_of_arthropods, { t: ['spider'], v: [0, 5, 10, 15, 20, 30, 40, 50] }); assert.equal(F.sharpness.v[7], 65); assert.equal(F.first_strike, undefined); });
const LAME = ['§7Damage: §c+120 §e(+30)', '§7Strength: §c+100', '§7Crit Damage: §c+50%', '§7Deal §a+200% §7damage to', '§2Undead §7mobs.', '§5§lEPIC SLAYER SWORD'];
test('arme : stats, bonus multiplié et enchantements ajoutés', () => {
  const a = C.arme('REAPER_SWORD', LAME, { smite: 5, sharpness: 5, looting: 3 }, F); assert.deepEqual(a.x, { zombie: 3 }); assert.equal(a.s.deg, 120);
  const f = C.frapper({ cc: 100 }, a, 'zombie', 25); assert.equal(Math.round(f.coup), Math.round(125 * 2 * (1 + (100 + 30 + 30) / 100) * 3 * 1.5)); assert.equal(f.parSec, 2);
  assert.ok(C.frapper({ cc: 100 }, a, 'enderman', 25).coup < f.coup / 3); assert.equal(C.frapper({ va: 100 }, a, 'zombie', 0).parSec, 4);
  assert.equal(C.arme('X', ['§7Health: +5', '§6LEGENDARY HELMET'], {}, F), null);
});
test('arc : pas contre les Endermen, sauf Juju et Terminator ; arme trop haute ignorée', () => {
  const arc = id => C.arme(id, ['Damage: +300', 'LEGENDARY BOW'], {}, F), epee = C.arme('S', ['Damage: +10', 'COMMON SWORD'], {}, F), cad = { TERMINATOR: { f: .5 }, MOSQUITO_BOW: { f: .5 } };
  assert.equal(C.meilleure({}, [arc('MOSQUITO_BOW'), epee], 'enderman', { combat: 10 }, cad).a.id, 'S'); assert.equal(C.meilleure({}, [arc('TERMINATOR'), epee], 'enderman', { combat: 10 }, cad).a.id, 'TERMINATOR');
  assert.equal(C.meilleure({}, [arc('MOSQUITO_BOW')], 'zombie', { combat: 10 }, {}), null);
  const haut = C.arme('H', ['Damage: +999', '☠ Requires Zombie Slayer 6.', 'EPIC SLAYER SWORD'], {}, F); assert.equal(C.meilleure({}, [haut, epee], 'zombie', { combat: 60, slayers: { zombie: 5 } }).a.id, 'S'); assert.equal(C.meilleure({}, [haut, epee], 'zombie', { combat: 60, slayers: { zombie: 6 } }).a.id, 'H');
});
test('le meilleur lieu change avec les dégâts, le niveau et la survie', () => {
  const m = (s, x) => C.lieux(w.SPOTS[s], x).meilleur?.n;
  assert.equal(m('enderman', j(6000)), 'The End'); assert.equal(m('enderman', j(65000)), 'Zealot Bruiser Hideout'); assert.equal(m('enderman', j(1e6)), 'Void Sepulture'); assert.equal(m('enderman', j(1e6, { combat: 24 })), 'Zealot Bruiser Hideout');
  assert.equal(m('zombie', j(20, { pv: 100, def: 0 })), 'Graveyard'); assert.equal(m('zombie', j(2000)), 'Crypts'); assert.equal(m('spider', j(400)), "Arachne's Burrow"); assert.equal(m('spider', j(5e5)), 'Burning Desert');
  assert.notEqual(m('wolf', j(1e7)), 'Restless Cave'); assert.equal(m('blaze', j(1e5)), 'Stronghold'); assert.equal(m('blaze', j(2e6)), 'Smoldering Tomb'); assert.equal(m('zombie', j(null)), undefined);
  assert.equal(m('enderman', j(1e6, { pv: 1000, def: 0 })), 'The End');
});
test('temps et retour des créatures', () => {
  const x = w.SPOTS.zombie.find(y => y.n === 'Crypts'), b = C.bete(x.m[0], x, j(1000)); assert.equal(b.coups, 2); assert.equal(b.t, 2); assert.equal(b.xps, 24.5);
  const v = C.bete(x.m[0], x, j(1e6, { touche: 10, route: 0 })); assert.ok(v.limite && Math.abs(v.t - 14 / 30) < 1e-9);
});
test('niveau de boss : ouvert, battable, le plus d’XP par heure', () => {
  const s = w.SLAYERS.l[0], b = C.boss(s, 24.5, j(20000), { niveau: 3, vaincu: 3 }); assert.equal(b.l[4].ouvert, false); assert.equal(b.conseil.i, 3); assert.equal(Math.round(b.l[0].venir), Math.round(100 / 24.5));
  assert.equal(C.boss(s, 24.5, j(20000), { niveau: 3, vaincu: 1 }).conseil.i, 1); assert.equal(C.boss(s, 24.5, j(1), {}).conseil, null); assert.equal(C.boss(s, 24.5, j(1e5, { combat: 9 }), { niveau: 9 }).conseil.i, 1);
});
