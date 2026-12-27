const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), R = path.join(__dirname, '..');
require('../assets/langue.js'); global.window ||= global; require('../data/patchs.js'); require('../assets/patchs.js');
const P = global.window.PATCHS, X = global.window.Patchs;
test('mises à jour du jeu : ordre, adresses, genres et textes', () => {
  assert.equal(new Set(P.map(p => p.v)).size, P.length); assert.equal(new Set(P.map(p => p.u)).size, P.length);
  P.forEach((p, i) => {
    assert.match(p.v, /^[a-z0-9.-]+$/); assert.match(p.d, /^2026-\d\d-\d\d$/); if (i) assert.ok(P[i - 1].d >= p.d, p.v); assert.ok(p.b.length && p.l.length && p.t && p.u > 6e6, p.v);
    for (const x of [...p.b, ...p.f]) assert.ok(x && x.length < 220, x);
    for (const [t, g, d, u] of p.l) { assert.ok(X.THEMES[t], t); assert.ok(X.GENRES[g], g); assert.ok(d.length > 15 && d.length < 260, d); if (u) assert.ok(fs.existsSync(path.join(R, u.split('#')[0])), u); }
  });
});
test('mises à jour citant un objet, et annonces pas encore résumées', () => {
  assert.equal(X.pour('Midas Staff')[0].p.v, 'dec-7'); assert.ok(X.pour('Clover Helmet').length); assert.equal(X.pour('Wheat').length, 0); assert.equal(X.pour('Midas Sta').length, 0); assert.equal(X.pour('Sorrow Armor').length, 1);
  const a = (text, link = 'https://hypixel.net/threads/9/') => ({ title: 'T', text, link });
  assert.equal(X.nouvelles([a('8th December 2026'), a('15th December 2026'), a('19th December 2026')]).length, 0); assert.equal(X.nouvelles([a('3rd January 2027')]).length, 1);
  assert.equal(X.nouvelles([a('3rd January 2027', 'javascript:alert(1)')]).length, 0); assert.equal(X.nouvelles(null).length, 0); assert.equal(X.nouvelles([a('bientôt')]).length, 0);
});
test('scripts/annonces.js : repère les sujets pas encore résumés', () => {
  const A = require('../scripts/annonces.js'), item = (n, t) => `<item><title>${t}</title><guid isPermaLink="false">urn:xenforo:thread:${n}</guid></item>`;
  const l = [...A.duFlux(`<rss>${item(9999999, 'Taylor&#039;s test')}${item(P[0].u, 'connu')}${item(6139315, 'couvert')}${item(5, 'ancien')}</rss>`), ...A.deLApi({ items: [{ link: 'https://hypixel.net/threads/un-titre.9999998/', title: 'B' }, { link: 'https://ailleurs.net/threads/9999997/', title: 'C' }] })];
  assert.deepEqual(A.nouveaux(l, P), [{ n: 9999998, t: 'B' }, { n: 9999999, t: "Taylor's test" }]);
  assert.equal(A.texte('<div class="bbWrapper">Un<ul><li>deux &amp; trois</li></ul><div>x</div></div>reste'), 'Un\n- deux & trois\nx');
});
