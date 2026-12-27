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
  assert.doesNotMatch(fs.readFileSync(path.join(R, 'assets/questions.js'), 'utf8'), /minecraft\.wiki/);
});
