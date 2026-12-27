const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const R = path.join(__dirname, '..'), lire = f => fs.readFileSync(path.join(R, f), 'utf8'), tous = (s, r) => [...s.matchAll(r)].map(m => m[1]);
require('../assets/langue.js');
test('chaque page française (fr/) a la même structure que l’anglaise (racine)', () => {
  const pages = fs.readdirSync(R).filter(f => f.endsWith('.html') && f !== '404.html'); assert.deepEqual(fs.readdirSync(path.join(R, 'fr')).filter(f => f.endsWith('.html')).sort(), pages.sort());
  for (const p of pages) {
    const fr = lire('fr/' + p), en = lire(p); assert.match(en, /<html lang="en">/); assert.match(fr, /<html lang="fr">/);
    for (const [quoi, r] of [['identifiants', / id="([^"]+)"/g], ['réglages', / (data-[a-z]+="[^"]*")/g], ['classes', / class="([^"]+)"/g]]) assert.deepEqual(tous(en, r).sort(), tous(fr, r).sort(), `${p} : ${quoi}`);
    assert.deepEqual(tous(fr, /<script src="\.\.\/([^"]+)"/g), tous(en, /<script src="([^"]+)"/g), p + ' : scripts');
  }
});
test('langue.js est chargé avant tout autre script, sauf le décor (dans <head>)', () => { for (const p of fs.readdirSync(R).filter(f => f.endsWith('.html') && f !== '404.html')) assert.equal(tous(lire(p), /<script src="([^"]+)"/g).find(x => x !== 'assets/saison.js'), 'assets/langue.js', p); });
test('vidéos des fairy souls : îles et positions connues, adresses bien formées', () => {
  global.window ||= {}; for (const f of ['fairy', 'fairy-videos']) require('../data/' + f + '.js');
  const iles = window.FAIRY.iles, V = window.FAIRY_VIDEOS;
  for (const [id, x] of Object.entries(V)) {
    const i = iles.find(i => i.id === id); assert.ok(i, id); assert.ok(x.a); const la = new Set(i.souls.map(s => s.join(',')));
    x.p ? assert.match(x.p, /^PL[\w-]{32}$/) : assert.match(x.v, /^[\w-]{11}$/);
    const vues = (x.zones || []).flatMap(z => { assert.match(z.v, /^[\w-]{11}$/); assert.ok(z.s.length <= z.n, z.nom); return z.s; }); assert.equal(new Set(vues).size, vues.length);
    for (const c of [...vues, ...Object.keys(x.t || {})]) assert.ok(la.has(c), id + ' ' + c);
  }
  assert.deepEqual(iles.filter(i => !V[i.id]).map(i => i.id), ['mining_1']);
});
