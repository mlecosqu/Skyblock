const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const R = path.join(__dirname, '..'), lire = f => fs.readFileSync(path.join(R, f), 'utf8'), un = (s, r) => r.exec(s)?.[1], tous = (s, r) => [...s.matchAll(r)].map(m => m[1]), S = 'https://skymentor.app/';
const F = fs.readdirSync(path.join(R, 'guides')), plan = lire('sitemap.xml'), adresse = (f, fr) => S + (fr ? 'fr/' : '') + 'guides/' + (f === 'index.html' ? '' : f), texte = s => s.slice(s.indexOf('<main>'), s.indexOf('</main>')).replace(/<[^>]+>/g, ' ');
test('guides : mêmes pages, mêmes repères et mêmes objets dans les deux langues', () => {
  assert.deepEqual(fs.readdirSync(path.join(R, 'fr/guides')), F);
  for (const f of F) for (const r of [/ id="([^"]+)"/g, / data-ic="([^"]+)"/g, / class="([^"]+)"/g, / href="([^"#:]+\.html)/g]) assert.deepEqual(tous(lire('guides/' + f), r).map(x => x.replace(/^\.\.\/\.\.\//, '../')), tous(lire('fr/guides/' + f), r).map(x => x.replace(/^\.\.\/\.\.\//, '../')), f);
});
test('guides : référencement, textes et liens', () => {
  const titres = new Set();
  for (const f of F) for (const fr of [false, true]) {
    const p = (fr ? 'fr/' : '') + 'guides/' + f, s = lire(p), t = un(s, /<title>([^<]+)/), u = adresse(f, fr), d = un(s, /name="description" content="([^"]+)/), corps = texte(s);
    assert.ok(t.length >= 20 && t.length <= 65 && !titres.has(t), p + ' : ' + t); titres.add(t); assert.ok(d.length >= 80 && d.length <= 200, `${p} : résumé de ${d.length}`);
    assert.equal(un(s, /rel="canonical" href="([^"]+)/), u); assert.ok(plan.includes(`<loc>${u}</loc>`), u); for (const [l, x] of [['en', adresse(f)], ['fr', adresse(f, true)]]) assert.ok(s.includes(`hreflang="${l}" href="${x}"`));
    assert.ok(!/undefined|NaN|Infinity|\[object/.test(s), p); assert.ok(corps.length > 900, p + ' : page trop maigre');
    if (!fr) { const m = /[àâçèéêëîïôùû«»]|\b(les|des|une|pour|avec|dans|sur|est|sont|et|du|voir|aucun)\b/i.exec(corps.replace(/Stillgore Château|Déjà Vu Alley/g, '')); assert.ok(!m, `${p} : « ${corps.slice(m?.index - 30, m?.index + 30)} »`); }
    for (const h of tous(s, /href="([^"#:]+\.html)/g)) assert.ok(fs.existsSync(path.join(R, path.dirname(p), h)), `${p} : ${h}`);
    for (const h of tous(s, /href="#([^"]+)"/g)) assert.ok(s.includes(`id="${h}"`), `${p} : #${h}`);
  }
  assert.equal(tous(plan, /<loc>([^<]+)/g).filter(u => u.includes('/guides/')).length, 2 * F.length);
});
test('guides : à jour avec les données (sinon, node scripts/guides.js)', () => {
  global.window ||= {}; for (const f of ['jeu', 'fairy']) require(`../data/${f}.js`);
  const nom = s => s.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-');
  for (const m of Object.values(window.JEU.minions)) assert.ok(F.includes(nom(m.nom) + '.html'), m.nom);
  for (const i of window.FAIRY.iles) { const s = lire(`guides/fairy-souls-${nom(i.nom)}.html`); assert.equal(tous(s, / id="(soul-\d+)"/g).length, i.souls.length, i.nom); for (const x of i.souls) assert.ok(s.includes(`X ${x[0]}, Y ${x[1]}, Z ${x[2]}`), i.nom + x); }
});
test('guides de minions : le titre dit « Hypixel SkyBlock », garde le nom entier et tient en 60 signes', () => {
  for (const [d, r] of [['guides/', /^(.+ Minion) - Hypixel SkyBlock: recipes, (levels, )?speed$/], ['fr/guides/', /^(.+ Minion) - Hypixel SkyBlock : recettes, (niveaux, )?vitesse$/]]) for (const f of F.filter(f => f.endsWith('-minion.html'))) {
    const s = lire(d + f), t = un(s, /<title>([^<]+)/), m = r.exec(t); assert.ok(m, d + f + ' : ' + t); assert.equal(m[1], un(s, /<h1>([^<]+)/)); assert.ok(t.length <= 60, `${t} : ${t.length} signes`);
    // Pas de prix dans ces pages : le titre n'en promet pas.
    assert.ok(!/cost|price|co[uû]t|prix/i.test(t), t);
  }
});
test('guides : chaque minion et chaque stat est lié depuis la page de son outil', () => {
  global.window ||= {}; for (const f of ['langue', '../data/maxer']) require('../assets/' + f + '.js');
  for (const x of Object.values(window.MAXER)) for (const [k, n] of x.stats || []) assert.equal(F.includes(`max-${n.toLowerCase().replace(/ /g, '-')}.html`), k !== 'dh', n);
  for (const d of ['', 'fr/']) for (const [page, r] of [['minions.html', /-minion\.html$/], ['stats.html', /^max-/]]) assert.deepEqual(tous(lire(d + page), /href="guides\/([^"]+)"/g).filter(f => f !== 'index.html').sort(), F.filter(f => r.test(f)), d + page);
});
