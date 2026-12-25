const test = require('node:test'), assert = require('node:assert');
global.window = {};
for (const f of ['fairy', 'pnj', 'reperes']) require(`../data/${f}.js`);
const Terrain = require('../assets/terrain.js');
test('îles : chacune a un décor, et tous les biomes et dessins existent', () => {
  assert.deepEqual(window.FAIRY.iles.map(i => i.id).filter(i => !Terrain.connues.includes(i)), []);
  assert.deepEqual(Terrain.verifier(), []);
});
