const test = require('node:test'), assert = require('node:assert');
global.window = {};
for (const f of ['fairy', 'zones', 'chemins']) require(`../data/${f}.js`);
const Calc = require('../assets/calc.js'), cles = window.FAIRY.iles.flatMap(i => i.souls.map(s => [i, s, i.id + ':' + s.join(',')]));
test('chemins : un par fairy soul, du warp annoncé jusqu\'à elle', () => {
  for (const [i, s, k] of cles) for (const [dep, l] of window.CHEMINS[k]) {
    assert.deepEqual(l.at(-1), s, k); const w = window.POINTS[i.id].warps.find(w => w[3] === dep);
    if (i.id !== 'safari') assert.ok(Math.hypot(...[0, 1, 2].map(j => w[j] - l[0][j])) < 16, k + ' ' + dep);
  }
});
test('zones : les clés correspondent aux fairy souls', () => { const c = new Set(cles.map(x => x[2])); assert.deepEqual(Object.keys(window.ZONES).filter(k => !c.has(k)), []); });
test('étapes : directions, dénivelés et sauts', () => {
  const e = Calc.etapes([[0, 70, 0], [20, 70, 0], [20, 60, 1], [20, 60, -29, 'Forest'], [100, 90, 0, -1]]);
  assert.deepEqual(e.map(x => x.texte), ["Va vers l'est sur 20 blocs", 'Descends de 10 blocs', 'Va vers le nord sur 30 blocs', 'Prends le téléporteur, le tremplin ou le grand saut']); assert.equal(e[2].zone, 'Forest');
  for (const [, , k] of cles) for (const [, l] of window.CHEMINS[k]) { const r = Calc.etapes(l); assert.equal(r.at(-1).b, l.length - 1); assert.ok(r.every((x, n) => !/NaN|undefined/.test(x.texte) && x.a === (n ? r[n - 1].b : 0)), k); }
});
