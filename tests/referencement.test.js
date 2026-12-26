const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const R = path.join(__dirname, '..'), lire = f => fs.readFileSync(path.join(R, f), 'utf8'), un = (s, r) => r.exec(s)?.[1], S = 'https://skymentor.app/';
const pages = fs.readdirSync(R).filter(f => f.endsWith('.html') && f !== '404.html'), plan = lire('sitemap.xml'), adresse = (p, fr) => S + (fr ? 'fr/' : '') + (p === 'index.html' ? '' : p);
test('référencement : titre, résumé, adresse officielle et langues de chaque page, d’accord avec sitemap.xml', () => {
  const titres = new Set();
  for (const p of pages) for (const fr of [false, true]) {
    const f = (fr ? 'fr/' : '') + p, s = lire(f), t = un(s, /<title>([^<]+)/), u = adresse(p, fr), dedans = plan.includes(`<loc>${u}</loc>`);
    assert.ok(t.length >= 20 && t.length <= 65, `${f} : titre de ${t.length} signes`); assert.ok(!titres.has(t), t); titres.add(t); assert.ok(un(s, /name="description" content="([^"]+)/), f);
    if (/content="noindex"/.test(s)) { assert.ok(!dedans && !/canonical/.test(s), f); continue; }
    assert.ok(dedans, f); assert.equal(un(s, /rel="canonical" href="([^"]+)/), u); assert.equal(un(s, /og:url" content="([^"]+)/), u);
    for (const [l, x] of [['en', adresse(p)], ['fr', adresse(p, true)], ['x-default', adresse(p)]]) assert.ok(s.includes(`hreflang="${l}" href="${x}"`), `${f} ${l}`);
  }
  assert.ok(lire('robots.txt').includes(S + 'sitemap.xml')); assert.ok(fs.existsSync(path.join(R, 'assets/partage.png')));
});
