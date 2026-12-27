const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), R = path.join(__dirname, '..');
const S = require('../assets/saison.js');
test('décor : la bonne saison à la bonne date', () => {
  const d = (a, m, j) => S.du(new Date(a, m - 1, j));
  for (const [a, m, j] of [[2024, 3, 31], [2025, 4, 20], [2026, 4, 5], [2027, 3, 28], [2038, 4, 25]]) assert.deepEqual([S.paques(a).getMonth() + 1, S.paques(a).getDate()], [m, j], a);
  for (const [m, j, r] of [[1, 2, 'noel'], [1, 3, 'hiver'], [3, 18, 'hiver'], [3, 19, 'paques'], [3, 29, 'paques'], [3, 30, 'printemps'], [6, 20, 'printemps'], [6, 21, 'ete'], [9, 21, 'ete'], [9, 22, 'automne'], [10, 16, 'automne'], [10, 17, 'halloween'], [11, 2, 'halloween'], [11, 3, 'automne'], [11, 30, 'automne'], [12, 1, 'noel'], [12, 31, 'noel']]) assert.equal(d(2027, m, j), r, `${j}/${m}`);
  const vus = new Set(); for (let i = 0; i < 365; i++) vus.add(S.du(new Date(2027, 0, 1 + i))); assert.deepEqual([...vus].sort(), [...S.DECORS].sort());
  for (const x of S.DECORS) { assert.match(S.guirlande(x), /^url\("data:image/); assert.ok(!S.flocon(x).includes('undefined')); }
});
test('décor : textes lisibles dans chaque palette, clair et sombre', () => {
  const css = fs.readFileSync(path.join(R, 'assets/style.css'), 'utf8'), lire = s => Object.fromEntries([...s.matchAll(/--([a-z0-9]+):light-dark\((#\w+),(#\w+)\)/g)].map(m => [m[1], [m[2], m[3]]]));
  const base = lire(css.match(/^:root\{.*$/m)[0]), lum = h => { const c = h.length === 4 ? [...h.slice(1)].map(x => x + x) : h.slice(1).match(/../g); const [r, g, b] = c.map(x => { const v = parseInt(x, 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; }, ct = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  for (const x of S.DECORS) { const p = { ...base, ...lire(css.match(new RegExp(`^:root\\[data-decor=${x}\\].*$`, 'm'))[0]) }; for (const i of [0, 1]) for (const [t, f] of [['ink', 'bg'], ['ink', 'champ'], ['ink', 'ciel'], ['ink', 'ciel2'], ['doux', 'bg'], ['doux', 'champ'], ['fee', 'bg'], ['fee', 'champ'], ['surfee', 'fee'], ['vert', 'bg'], ['vert', 'champ'], ['alerte', 'bg'], ['alerte', 'champ'], ['surtete', 'tete']]) assert.ok(ct(p[t][i], p[f][i]) >= 4.5, `${x} ${i ? 'sombre' : 'clair'} : ${t} sur ${f} = ${ct(p[t][i], p[f][i]).toFixed(2)}`); }
});
test('décor : chargé dans chaque page, avant la feuille de style', () => {
  for (const d of ['', 'fr', 'guides', 'fr/guides']) for (const f of fs.readdirSync(path.join(R, d)).filter(f => f.endsWith('.html') && f !== '404.html')) assert.match(fs.readFileSync(path.join(R, d, f), 'utf8'), /assets\/saison\.js"><\/script>\n<link rel="stylesheet" href="[./]*assets\/style\.css">/, `${d}/${f}`);
});
