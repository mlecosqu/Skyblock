global.window ||= global; const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
test('conditions de recettes : une condition sans niveau ne fait pas planter la fiche', () => {
  const s = fs.readFileSync(path.join(__dirname, '../assets/objets.js'), 'utf8'), a = s.indexOf('const romain ='), b = s.indexOf('\n}', s.indexOf('function conditionsRecettes')) + 2; require('../data/flips.js');
  const w = (global.window || global), f = new Function('window', s.slice(a, b) + '; return { romain, conditionsRecettes };')(w);
  assert.equal(f.romain('XVII'), 17); assert.equal(f.romain('IX'), 9); let n = 0;
  for (const i of Object.keys(w.FLIPS.req)) { f.conditionsRecettes([i]); n++; } assert.ok(n > 500);
});
