const test = require('node:test'), assert = require('node:assert');
require('../assets/langue.js'); global.window ||= global;
for (const f of 'jeu flips prix hdv collections accessoires provenances obtentions descriptions voyages pnj quetes chapitres rift slayers etages metiers paliers fairy iles zones reperes creatures lexique attributs regles evenements sources recoltes ressources bestiaire'.split(' ')) require(`../data/${f}.js`);
const w = global.window, C = require('../assets/ressources-calc.js'), Q = require('../assets/questions-calc.js'), Lx = require('../assets/lieux-calc.js'), I = Q.preparer(w);
const D = { R: w.RESSOURCES, J: w.JEU, REC: w.RECOLTES }, cols = Object.values(w.PALIERS.col).flat(), r = { vitesse: 1000, fortune: 100, ferme: 100, blocs: 10, part: 0.5, minion: { niveau: 11, nb: 10, carburant: null } }, NOEL = Date.UTC(2026, 11, 27), ETE = Date.UTC(2027, 6, 1);
test('chaque ressource existe, avec des îles, des zones et des quantités valables', () => {
  const ids = new Set(cols.map(c => c[0])), iles = new Set([...w.FAIRY.iles.map(i => i.id), 'The Garden', 'Crystal Hollows']), LX = Lx.preparer(w);
  for (const [id, x] of Object.entries(w.RESSOURCES)) {
    assert.ok(ids.has(id), id); assert.ok(x.fr && (x.m || x.k || x.f || x.seul), id);
    for (const m of x.m || []) { assert.ok(iles.has(m.i), id + m.i); assert.ok(m.q === null || m.q > 0); assert.ok(m.b); }
    for (const [n, , q, i] of x.k || []) { assert.ok(q > 0, n); assert.ok(!i || i === '?' || iles.has(i), n); assert.ok(i || w.BESTIAIRE.f.some(f => f[0].toLowerCase() === n.toLowerCase()), 'lieu inconnu : ' + n); }
  }
  assert.equal(cols.filter(c => !w.RESSOURCES[c[0]]).length, 7); // Rift
  for (const z of w.RESSOURCES.ICE.m[0].z) assert.ok(LX.l.some(l => l.ile === 'winter' && l.n === z), z);
});
test('durée d’un bloc : règles du wiki', () => {
  assert.equal(C.ticks(30, 1801, 60), 1); assert.equal(C.ticks(30, 1800, 60), 4); assert.equal(C.ticks(30, 15, 60), 60); assert.equal(C.ticks(50, 1501, 30), 1); assert.equal(C.ticks(6000, 2976, 60), 60);
});
test('glace : à la main quand l’atelier est ouvert, sinon les minions', () => {
  const b = C.bilan('ICE', D, r, 36000, NOEL, 2); assert.equal(b.main.heure, 10 * 3600 * 0.5 * 2); assert.equal(b.heures, 1); assert.equal(b.achat, 72000);
  assert.equal(b.minion.code, 'ICE'); assert.equal(Math.round(b.jour), Math.round(86400 / 7 / 2 * 10)); assert.equal(b.creatures.forte[0], 'Nutcracker'); assert.equal(b.creatures.facile[0], 'Grinch');
  let t = ETE; while (C.atelier(t).ouvert) t += 36e5; const f = C.bilan('ICE', D, r, 36000, t, 2); assert.equal(f.main, null); assert.ok(f.fermee && f.jours > 0);
  const a = C.atelier(t); assert.ok(a.debut > t && a.debut - t < 446400e3); assert.equal(C.atelier(a.debut).ouvert, true); assert.equal(C.atelier(a.fin).ouvert, false); assert.ok(Math.abs((a.fin - a.debut) / 36e5 - 10.33) < 0.1);
});
test('le meilleur bloc dépend des stats ; quantité inconnue = pas de rythme', () => {
  assert.equal(C.bilan('COPPER_INGOT', D, { ...r, vitesse: 20000, blocs: 16 }, 1, NOEL).main.m.b, 'Pure Copper'); assert.equal(C.bilan('COPPER_INGOT', D, { ...r, vitesse: 1801, blocs: 16 }, 1, NOEL).main.m.b, 'Copper Ore');
  assert.equal(C.bilan('UMBER', D, r, 1, NOEL).main, null); assert.equal(C.bilan('SULPHUR_ORE', D, r, 1, NOEL).main, null); assert.equal(C.bilan('TIMITE', D, r, 1, NOEL).main, null);
});
test('questions : farmer une ressource', () => {
  const q = EN ? [['how to farm ice', 'ICE'], ['best way to farm ender pearls', 'ENDER_PEARL'], ['fastest ice collection', 'ICE'], ['most efficient way to farm mithril', 'MITHRIL_ORE'], ['how to mine gold ingot fast', 'GOLD_INGOT']]
    : [['moyen le plus opti de farm la ice', 'ICE'], ['comment farmer la glace', 'ICE'], ['meilleur moyen de farm des perles de l’end', 'ENDER_PEARL'], ['comment farm l’or', 'GOLD_INGOT'], ['farm mithril', 'MITHRIL_ORE'], ['monter la collection de cuir', 'LEATHER'], ['comment farmer la canne à sucre', 'SUGAR_CANE']];
  for (const [t, id] of q) { const x = Q.comprendre(t, I); assert.equal(x.g, 'ressource', t); assert.equal(x.s.id, id, t); }
  for (const t of ['farming fortune', 'comment maxer ma mining speed', 'ice minion', 'comment farm hyperion', 'ice']) assert.notEqual(Q.comprendre(t, I)?.g, 'ressource', t);
});
test('questions : meilleur spot d’un slayer', () => {
  const q = EN ? [['best zombie slayer spot', 'zombie'], ['fastest way to spawn voidgloom', 'enderman'], ['where to farm spider slayer', 'spider']] : [['meilleur spot zombie slayer', 'zombie'], ['meilleur endroit pour spawn tarantula', 'spider'], ['comment faire spawn le boss blaze slayer vite', 'blaze'], ['où farm sven', 'wolf']];
  for (const [t, id] of q) { const x = Q.comprendre(t, I); assert.equal(x.g + x.s.id + x.but, 'slayer' + id + 'ou', t); }
  for (const t of ['tarantula web', 'où trouver tarantula web', 'zombie slayer 5', 'revenant falchion']) assert.notEqual(Q.comprendre(t, I)?.but + Q.comprendre(t, I)?.g, 'ouslayer', t);
});
