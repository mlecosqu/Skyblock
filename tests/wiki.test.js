const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
require('../assets/langue.js'); global.window ||= global;
for (const f of 'jeu flips monstres fairy pnj'.split(' ')) require(`../data/${f}.js`);
const M = global.window.MONSTRES;
test('monstres : genres, nombres et butins valables', () => {
  assert.ok(Object.keys(M.m).length > 340);
  for (const [n, m] of Object.entries(M.m)) {
    assert.match(m.g, /^(monstre|boss|miniboss|mer|evenement|maire)$/, n); assert.doesNotMatch(JSON.stringify(m), /§|[\ue000-\uf8ff]/, n);
    for (const v of m.v || []) for (const x of v.slice(0, 4)) assert.ok(x === null || x > 0, n);
    for (const [i, , c] of m.b || []) { assert.ok(i, n); if (c) assert.match(c, /%|^[\d.,/ ]+$/, n + ' ' + c); }
    if (m.g === 'maire') assert.ok(m.p.length, n);
  }
  assert.deepEqual(M.m.Zealot.v[0].slice(0, 2), [73, 109]);
  for (const n of Object.values(M.noms)) assert.notEqual(n, 'Combinable in Anvil');
});
// Demande de Moran, 27 décembre 2026 : le joueur trouve sa réponse ici. Un lien vers le wiki du jeu ne sert plus qu'à citer une source.
test('wiki : aucun bouton n’envoie vers le wiki du jeu', () => {
  for (const f of fs.readdirSync(path.join(R, 'assets')).filter(f => f.endsWith('.js'))) { const s = fs.readFileSync(path.join(R, 'assets', f), 'utf8'); assert.doesNotMatch(s, /class="bouton" href="[^"]*(minecraft\.wiki|\$\{WIKI)/, f); }
  assert.doesNotMatch(fs.readFileSync(path.join(R, 'assets/questions.js'), 'utf8'), /class="bouton"[^>]*minecraft\.wiki/);
});
test('règles du jeu : textes complets, tableaux réguliers, liens justes', () => {
  require('../data/attributs.js'); require('../data/regles.js'); const G = global.window.REGLES, ids = new Set(G.map(x => x.id)); assert.equal(ids.size, G.length); assert.ok(G.length >= 35);
  for (const x of G) {
    assert.ok(x.n && x.d.length < 200 && x.t && x.s.length && x.p.length, x.id);
    for (const [t, l] of x.s) { assert.ok(t && l.length, x.id); if (Array.isArray(l[0])) for (const r of l) assert.equal(r.length, l[0].length, x.id + ' ' + t); else for (const y of l) assert.ok(y === 1 || typeof y === 'string', x.id); }
    for (const i of x.voir || []) assert.ok(ids.has(i), x.id + ' → ' + i);
    for (const [u] of x.l || []) assert.ok(fs.existsSync(path.join(R, u.split(/[?#]/)[0])), u);
    for (const m of JSON.stringify(x.s).matchAll(/wiki\.html#regle\/([a-z-]+)/g)) assert.ok(ids.has(m[1]), x.id + ' → ' + m[1]);
    for (const m of JSON.stringify(x.s).matchAll(/wiki\.html#pnj\/([^"\\]+)/g)) assert.ok(global.window.PNJ[m[1]], x.id + ' → ' + m[1]);
  }
});
test('règles du jeu : mêmes chiffres que les autres données du site', () => {
  const G = Object.fromEntries(global.window.REGLES.map(x => [x.id, x])), F = global.window.FLIPS.recettes, n = s => +String(s).replace(/\D/g, '');
  for (const l of G.forge.s.at(-1)[1].slice(1)) { const r = F[l[0].toUpperCase().replace(/ /g, '_')][0]; assert.equal(n(l[2]) * 3600, r.f, l[0]); assert.equal(n(l[1]), Object.values(r.i)[0], l[0]); }
  assert.deepEqual(F.PERFECT_RUBY_GEM[0], { q: 1, i: { RUBY_CRYSTAL: 1, FLAWLESS_RUBY_GEM: 5 }, f: 72000 });
  const K = JSON.stringify(G.kuudra.s); for (const x of [1000, 3000, 7000, 12000]) assert.ok(K.includes(x.toLocaleString(LOCALE)) || K.includes(x.toLocaleString('fr').replace(/\s/g, ' ')), x);
});
// Demande de Moran, 29 décembre 2026 : tous les pouvoirs du Thaumaturgist sur la fiche des accessoires.
test('pouvoirs de Maxwell : les 33 sont sur la fiche, avec les chiffres des calculs de donjon', () => {
  require('../data/stats.js'); const S = global.window.STATS.pouvoirs, G = global.window.REGLES, s = JSON.stringify(G.find(x => x.id === 'accessoires').s);
  assert.deepEqual(G.pouvoirs.map(p => p[0]).sort(), Object.keys(S).sort());
  for (const [n, c, i, nom, st, u] of G.pouvoirs) {
    const { cw, ...bonus } = u; assert.deepEqual([c, i, st, bonus], [S[n].c, S[n].i ?? null, S[n].s, S[n].u], n); assert.equal(cw, n === 'Bubba' ? 2 : undefined, n);
    if (i) { assert.equal(nom, (global.window.FLIPS.noms[i] || global.window.JEU.noms[i]).replace(/^[^\x20-\x7e]+ +/, ''), n); assert.ok(s.includes('#objet/' + i), n); } else assert.ok(s.includes('["' + n + '"'), n);
  }
});
