const test = require('node:test'), assert = require('node:assert');
global.window = {};
for (const f of ['fairy', 'iles']) require(`../data/${f}.js`);
const Terrain = require('../assets/terrain.js');
test('îles : chacune a un décor, et tous les biomes et dessins existent', () => {
  assert.deepEqual(window.FAIRY.iles.map(i => i.id).filter(i => !window.ILES[i]), []);
  assert.deepEqual(Terrain.verifier(), []);
});
test('carte 3D : relief présent et modèles complets pour chaque île', () => {
  global.Terrain = Terrain; require('../data/relief.js');
  const Carte3D = require('../assets/carte3d.js');
  assert.deepEqual(Carte3D.verifier(), []);
  for (const i of window.FAIRY.iles) { const r = window.RELIEF[i.id]; assert.ok(r && (r.y ? Buffer.from(r.y, 'base64').length === r.w * r.h : Buffer.from(r.sols, 'base64').length % 4 === 0), i.id); }
});
