const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), vm = require('node:vm'), Calc = require('../assets/calc.js');
const lire = f => { const c = { window: {}, L }; vm.runInNewContext(fs.readFileSync(`${__dirname}/../data/${f}.js`, 'utf8'), c); return c.window; };

test('tournée : reprend un warp quand marcher est plus long', () => {
  const M = { w: [['/warp a', 10, 20, 500], ['/warp b', 600, 600, 5]], s: [[0, 12, 480], [12, 0, 470], [480, 470, 0]] };
  const r = Calc.tourneeAPied(M, [0, 1, 2]);
  assert.equal(r.l.length, 3); assert.equal(r.blocs, 27); assert.equal(r.warps, 2);
  const sans = Calc.tourneeAPied(M, [0, 1, 2], w => w === '/warp a'); assert.ok(sans.blocs > 400); assert.equal(sans.warps, 1);
  assert.deepEqual(Calc.tourneeAPied(M, []).l, []);
});
test('tournée : chaque fairy soul une seule fois, longueurs réelles, au moins aussi courte que l\'ordre à vol d\'oiseau', () => {
  const { FAIRY } = lire('fairy'), { MARCHES } = lire('marches');
  for (const i of FAIRY.iles) {
    const M = MARCHES[i.id], tous = i.souls.map((_, k) => k), r = Calc.tourneeAPied(M, tous);
    assert.equal(M.s.length, i.souls.length, i.id); assert.ok(M.w.every(w => w.length === i.souls.length + 1));
    assert.deepEqual(r.l.map(x => x.j).sort((a, b) => a - b), tous);
    r.l.forEach((x, k) => assert.equal(x.d, x.w ? M.w.find(w => w[0] === x.w)[x.j + 1] : M.s[r.l[k - 1].j][x.j]));
    const vol = Calc.tournee(i.souls, i.souls[0]).map(s => i.souls.indexOf(s)), marche = vol.slice(1).reduce((s, j, k) => s + (M.s[vol[k]][j] < 0 ? 1e4 : M.s[vol[k]][j]), 0);
    assert.ok(r.blocs <= marche * 1.05 + 200, `${i.id} : ${r.blocs} contre ${marche}`);
  }
});
test('indications : une par fairy soul, lettres connues, total du jeu retrouvé', () => {
  const { FAIRY } = lire('fairy'), { FAIRY_NOTES: N, FAIRY_HORS: H } = lire('fairy-notes'), cles = FAIRY.iles.flatMap(i => i.souls.map(s => `${i.id}:${s.join(',')}`)), hors = H.flatMap(g => g[1]);
  assert.deepEqual(Object.keys(N).sort(), cles.slice().sort());
  for (const [k, [t, l = '']] of Object.entries(N)) { assert.ok(t || l === 'A', k); assert.match(l, /^[NSPTLMGA]*$/); }
  assert.equal(new Set(hors.map(x => x[0])).size, hors.length); assert.equal(cles.length + hors.length, FAIRY.annonce);
});

test('ordre des fairy souls rangé dans data/marches.js : celui du calcul', () => {
  const { FAIRY } = lire('fairy'), { MARCHES } = lire('marches');
  for (const i of FAIRY.iles) assert.deepEqual([...MARCHES[i.id].o], Calc.tourneeAPied(MARCHES[i.id], i.souls.map((_, k) => k)).l.map(x => x.j), `${i.id} : relancer node scripts/tours.js`);
});
