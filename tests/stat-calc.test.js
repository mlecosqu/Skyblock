const test = require('node:test'), assert = require('node:assert'), path = require('node:path');
const R = path.join(__dirname, '..');
require('../assets/langue.js'); global.window ||= global;
for (const f of ['descriptions', 'sources', 'accessoires', 'lexique']) require(`${R}/data/${f}.js`);
const { DESCRIPTIONS: D, SOURCES: S, ACCESSOIRES, LEXIQUE } = global.window, C = require('../assets/stat-calc.js');
const TOUTES = [...new Set([...LEXIQUE.map(x => x.n), ...Object.values(D.d).flatMap(d => d[0].map(x => /^([A-Z][\w' ]{2,28}): \+/.exec(x)?.[1]).filter(Boolean))])];
const src = (...n) => C.sources(n, TOUTES, { D, S, familles: ACCESSOIRES.familles }), val = (l, i) => l.find(x => x.i === i)?.v;
test('Speed : pièces, bonus de set, limite, et rien de Mining Speed', () => {
  const s = src('Speed');
  assert.equal(val(s.places.bottes, 'RANCHERS_BOOTS'), 50); assert.equal(val(s.places.main, 'HUNTER_KNIFE'), 40);
  const y = s.ensembles.find(x => x.k === 'YOUNG_DRAGON'); assert.deepEqual([y.v, y.b], [150, 70]);
  assert.deepEqual(['BLACK_CAT;4', 'UNALLOYED_SPEED', 'SHARD_FOLF'].map(i => val(s.plafond, i)), [100, 50, 5]); assert.ok(s.plafond.some(x => x.set?.length === 4));
  assert.ok(!s.effets.some(x => x.i === 'WARDEN_HELMET') && !s.plafond.some(x => /THERMODYNAMIC/.test(x.i)));
  assert.ok(!Object.values(s.places).flat().some(x => /^(SPEED_RACER|KINDRED|BOSS|RACING_HELMET)$/.test(x.i))); // introuvables ou uniques
});
test('« Speed » et « Attack Speed » ne se mélangent pas', () => {
  const r = C.lecteurs(['Speed'], TOUTES), n = t => [...t.matchAll(r.plus)].length;
  for (const t of ['Grants +10 Mining Speed.', '+3% Arrow Speed', 'Grants +50 Attack Speed Cap.', 'Grants +100 Speed Cap.']) assert.equal(n(t), 0, t);
  for (const t of ['Grants +6 Speed.', 'Gain +70 Walk Speed while', 'Increases Speed by +20.']) assert.equal(n(t), 1, t);
});
test('une version par famille d’accessoires et par familier', () => {
  const s = src('Speed'), a = s.places.accessoire.map(x => x.i); assert.ok(a.includes('SPEED_RELIC') && !a.includes('SPEED_TALISMAN') && !a.includes('SPEED_RING'));
  const p = s.places.familier.map(x => x.i.split(';')[0]); assert.equal(new Set(p).size, p.length);
});
test('total : départ, tenue, équipement, accessoires, familier', () => {
  const s = { places: { casque: [{ v: 10 }, { v: 5 }], bottes: [{ v: 7 }], cape: [{ v: 2 }], accessoire: [{ v: 3 }, { v: 1 }], familier: [{ v: 20 }], main: [{ v: 99 }] } };
  assert.equal(C.total(s, 100).v, 143);
});
test('chaque stat du lexique a des sources, ou la page dit qu’elle n’en a pas', () => { for (const x of LEXIQUE) { const s = src(x.n); assert.equal(typeof C.vide(s), 'boolean'); for (const l of Object.values(s.places)) for (const y of l) assert.ok(y.v > 0 && Number.isFinite(y.v), x.n + ' ' + y.i); if (x.c) assert.ok(x.c.every(Boolean)); } });
