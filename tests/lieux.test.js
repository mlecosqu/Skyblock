const test = require('node:test'), assert = require('node:assert'), path = require('node:path'), fs = require('node:fs');
const R = path.join(__dirname, '..'); require('../assets/langue.js'); global.window ||= global;
for (const f of 'fairy zones iles reperes creatures nouveautes'.split(' ')) require(`${R}/data/${f}.js`);
const w = global.window, Lieux = require('../assets/lieux-calc.js'), X = Lieux.preparer(w);
test('chaque créature vise des lieux connus, dans son île', () => { for (const b of X.betes) assert.equal(b.z.length, b.attendus, `${b.n} (${b.nomIle})`); assert.ok(X.betes.length > 200); });
test('chaque lieu tombe sur la carte de son île', () => {
  const dans = (P, x, z) => { let r = false; for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) if ((P[i + 1] > z) !== (P[j + 1] > z) && x < (P[j] - P[i]) * (z - P[i + 1]) / (P[j + 1] - P[i + 1]) + P[i]) r = !r; return r; };
  // Une position peut être juste au bord d'un contour simplifié : 25 blocs de marge.
  for (const l of X.l) assert.ok([0, 25, -25].some(a => [0, 25, -25].some(b => w.ILES[l.ile].terres.some(t => dans(t[1], l.p[0] + a, l.p[2] + b)))), l.cle);
});
test('Millennia-Aged Blaze : Smoldering Tomb, avec ses coordonnées', () => { const b = X.betes.find(x => x.n === 'Millennia-Aged Blaze'); assert.deepEqual(b.z.map(z => [z.n, z.p, z.precis]), [['Smoldering Tomb', [-283, 108, -1031], 'point']]); });
test('adresse de la carte : aller et retour, hauteur inconnue gardée vide', () => {
  for (const [ile, p, n] of [['crimson_isle', [-283, 108, -1031], 'Smoldering Tomb'], ['mining_3', [0, null, 92], 'Ghost (The Mist)'], ['hub', [-0.5, 70, 3.5], 'Où ? 50 % / é']]) { const r = Lieux.lire(Lieux.adresse(ile, p, n).split('.html')[1]); assert.deepEqual(r, { ile, p, n }); }
  for (const h of ['', '#hub/3', '#hub/@1,2/x', '#hub/@1,-,3/x', '#hub/@1,2,3/%E0%A4%A', '#hub/@99999,2,3/x', '#../@1,2,3/x']) assert.equal(Lieux.lire(h), null, h);
});
test('nouveautés : textes complets, pages existantes, jours du plus récent au plus ancien', () => {
  const N = w.NOUVEAUTES; assert.deepEqual(N.map(x => x.d), N.map(x => x.d).sort().reverse());
  for (const x of N) for (const [g, t, d, u] of x.l) { assert.ok(['ajout', 'mieux', 'corrige'].includes(g), t); assert.ok(t && d); if (u) assert.ok(fs.existsSync(path.join(R, u.split('#')[0])), u); }
});

test('coordonnées cliquables : îles connues, texte protégé, pas de lien sans carte', () => {
  for (const i of w.FAIRY.iles) assert.equal(Lieux.CARTES[i.nom], i.id); for (const id of Object.values(Lieux.CARTES)) assert.ok(w.FAIRY.iles.some(i => i.id === id), id);
  assert.match(Lieux.lien('Hub', [1.5, 70, -3], 'A "<b>', 'ici'), /^<a class="xyz" href="fairy-souls\.html#hub\/@1\.5,70,-3\/A%20%22%3Cb%3E"/); assert.equal(Lieux.lien('Rift', [1, 2, 3], 'x', 'ici'), '<span class="xyz">ici</span>');
  assert.match(Lieux.lier('Contre 5. Spider&#39;s Den, X -4, Y 68, Z -265.', 'P'), /Spider&#39;s Den, <a [^>]*#combat_1\/@-4,68,-265\/P"[^>]*>X -4, Y 68, Z -265<\/a>\.$/);
  assert.equal(Lieux.lier('Rift, X 1, Y 2, Z 3', 'P'), 'Rift, X 1, Y 2, Z 3'); assert.match(Lieux.lier('en X 1, Y 2, Z 3', 'P', 'Hub'), /#hub\/@1,2,3\/P/);
});
