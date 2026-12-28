// Pages illustrées : décors du haut, types des créatures, réglages partagés.
const { test } = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
global.window = global; for (const f of ['bestiaire', 'etages', 'types']) require(`../data/${f}.js`);
const F = require('../assets/figures.js'), I = require('../assets/icones.js');
test('chaque décor demandé par une page existe, et chaque décor sert', () => {
  const vus = new Set();
  for (const d of ['', 'fr/', 'guides/', 'fr/guides/']) for (const f of fs.readdirSync(path.join(R, d)).filter(x => x.endsWith('.html'))) for (const [, u] of fs.readFileSync(path.join(R, d, f), 'utf8').matchAll(/<img src="([^"]*assets\/scenes\/[^"]+)" width="240" height="216" alt="">/g)) { const p = path.join(R, d, u); assert.ok(fs.existsSync(p), f + ' ' + u); vus.add(path.basename(p)); }
  assert.deepEqual([...vus].sort(), fs.readdirSync(path.join(R, 'assets/scenes')).sort());
});
test('un décor reste léger et fait 240 x 216', () => { for (const f of fs.readdirSync(path.join(R, 'assets/scenes'))) { const b = fs.readFileSync(path.join(R, 'assets/scenes', f)); assert.ok(b.length < 25000, f); assert.deepEqual([b.readUInt32BE(16), b.readUInt32BE(20)], [240, 216]); } });
test('les boss des étages ont un dessin entier', () => { for (const e of Object.values(ETAGES)) assert.ok(F.decrire(e.b, TYPES[e.b]), e.b); });
test('neuf familles du Bestiary sur dix ont un dessin entier', () => { const l = BESTIAIRE.f.map(x => x[0]), n = l.filter(x => F.decrire(x, TYPES[x])).length; assert.ok(n / l.length > .9, String(n)); });
test('les icônes des guides sont dessinables', () => { for (const [, s] of fs.readFileSync(path.join(R, 'guides/index.html'), 'utf8').matchAll(/data-ic="([^"]+)"/g)) assert.ok(I.peindre(s).d.some(Boolean), s); });
