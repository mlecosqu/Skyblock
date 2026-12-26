const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
global.window ||= {}; require('../assets/langue.js'); for (const f of ['fairy', 'marches']) require('../data/' + f + '.js');
const Calc = require('../assets/calc.js'), D = path.join(__dirname, '../videos');
test('fiches de tournage : mêmes positions et même ordre que le site', () => {
  for (const f of fs.readdirSync(D).filter(f => f.endsWith('.json'))) {
    const v = JSON.parse(fs.readFileSync(path.join(D, f), 'utf8')), i = window.FAIRY.iles.find(i => i.nom === v.ile); assert.ok(i, f);
    assert.deepEqual(v.points.map(p => p[0]), Calc.tourneeAPied(window.MARCHES[i.id], i.souls.map((_, k) => k)).l.map(x => i.souls[x.j].join(' ')), f);
    assert.ok(v.titre.length <= 100 && v.points.every(p => p[1].length <= 60), f);
  }
});
