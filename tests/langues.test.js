const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const R = path.join(__dirname, '..'), lire = f => fs.readFileSync(path.join(R, f), 'utf8'), tous = (s, r) => [...s.matchAll(r)].map(m => m[1]);
require('../assets/langue.js');
test('chaque page anglaise a la même structure que la française', () => {
  assert.deepEqual(fs.readdirSync(path.join(R, 'en')).sort(), [...TRADUITES].sort());
  for (const p of TRADUITES) {
    const fr = lire(p), en = lire('en/' + p); assert.match(en, /<html lang="en">/); assert.match(fr, /<html lang="fr">/);
    for (const [quoi, r] of [['identifiants', / id="([^"]+)"/g], ['réglages', / (data-[a-z]+="[^"]*")/g], ['classes', / class="([^"]+)"/g]]) assert.deepEqual(tous(en, r).sort(), tous(fr, r).sort(), `${p} : ${quoi}`);
    assert.deepEqual(tous(en, /<script src="\.\.\/([^"]+)"/g), tous(fr, /<script src="([^"]+)"/g), p + ' : scripts');
  }
});
test('langue.js est chargé avant tout autre script', () => { for (const p of fs.readdirSync(R).filter(f => f.endsWith('.html') && f !== '404.html')) assert.equal(tous(lire(p), /<script src="([^"]+)"/g)[0], 'assets/langue.js', p); });
