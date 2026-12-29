// Vérifie les stuffs de donjon : identifiants, emplacements, sources, et la répartition du budget.
const test = require('node:test'), assert = require('node:assert');
global.window = {};
for (const f of ['donjons', 'compos', 'hdv']) require(`../data/${f}.js`);
const Calc = require('../assets/calc.js'), K = window.COMPOS, D = window.DONJONS.pieces, H = window.HDV.p;
const RANG = Object.fromEntries(K.etages.map((e, i) => [e.id, i])), BOSS = ['BONZO', 'SCARF', 'PROFESSOR', 'THORN', 'LIVID', 'SADAN', 'NECRON'], PLACES = ['casque', 'plastron', 'jambieres', 'bottes'];
const options = Object.entries(K.classes).flatMap(([c, x]) => Object.entries(x.lignes).flatMap(([l, os]) => os.map(o => ({ c, l, o }))));

test('chaque pièce existe et va au bon emplacement', () => {
  for (const { c, l, o } of options) o.p.forEach((p, k) => {
    for (const b of p.includes('@') ? BOSS : ['']) {
      const id = p.replace('@', b);
      if (l === 'familier') assert.ok(H[id], `${c} : familier inconnu ${id}`);
      else assert.equal(D[id]?.e, { armure: PLACES[k], soin: 'utile' }[l] || l, `${c} : ${id}`);
    }
  });
});
test('chaque conseil a une raison, des sources connues et des étages valides', () => {
  for (const { c, o } of options) {
    assert.ok(o.t && o.s.length && o.s.every(s => K.sources[s]), `${c} ${o.p}`);
    assert.ok(RANG[o.de] <= RANG[o.a], `${c} ${o.p}`);
    assert.ok(o.p.length || o.n);
  }
  for (const s of Object.values(K.sources)) assert.match(s[1], /^https:\/\//);
  for (const [i, de, , t, s] of K.utiles) assert.ok((D[i] || H[i]) && de in RANG && t && s.split(' ').every(x => K.sources[x]), i);
});
test("aucun conseil avant l'étage qui débloque la pièce", () => {
  for (const { c, o } of options) for (const p of o.p) for (const [t, a] of D[p]?.c || []) if (t === 'etage') assert.ok(RANG[a] <= RANG[o.de], `${c} : ${p} demande ${a}, conseillé dès ${o.de}`);
});
test('mage : le Sheep est au-dessus de l\'Ender Dragon, à acheter ou déjà possédé', () => {
  const f = K.classes.mage.lignes.familier.map(o => o.p[0]), s = f.indexOf('SHEEP;4'), d = f.indexOf('ENDER_DRAGON;4');
  assert.ok(d >= 0 && s > d);
  // Lignes de la page : rien, Ender Dragon, Sheep. Sans budget, puis Ender Dragon possédé, puis Ender Dragon possédé et budget trop petit.
  assert.deepEqual([Calc.stuff([[0, 425e6, 4.3e6]], null), Calc.stuff([[0, 0, 4.3e6]], null), Calc.stuff([[0, 0, 4.3e6]], 1e6)], [[2], [2], [1]]);
});
test('aucun stuff déclaré vérifié sans relecteur', () => assert.ok(K.statut === 'a_verifier' || (K.relu_par && K.verifie_le)));
test('le budget est réparti par priorité et jamais dépassé', () => {
  assert.deepEqual(Calc.stuff([[0, 10, 50], [0, 20]], 35), [1, 1]);
  assert.deepEqual(Calc.stuff([[0, 10, 50], [0, 20]], 70), [2, 1]);
  assert.deepEqual(Calc.stuff([[0, 10, 50], []], null), [2, -1]);
  assert.deepEqual(Calc.stuff([[5, 3, 9]], 0), [1]);
  assert.deepEqual(Calc.stuff([[0, 6], [0, 8]], 10, [1, 4]), [0, 1]);
  assert.deepEqual(Calc.stuff([[0, 100, 40]], 50), [2]);
});
