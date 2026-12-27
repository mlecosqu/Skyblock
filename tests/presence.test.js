const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm');
const lire = f => fs.readFileSync(`${__dirname}/../${f}`, 'utf8');
for (const EN of [false, true]) test(`Vendeurs absents la plupart du temps (${EN ? 'en' : 'fr'})`, () => {
  const c = { EN, L: (a, b) => EN ? b : a, nf: new Intl.NumberFormat('fr') }; c.window = c; vm.createContext(c);
  vm.runInContext(lire('data/pnj.js') + lire('data/flips.js') + lire('assets/objets.js') + ';window.P = PRESENCE; window.pr = presence;', c);
  const noms = new Set([...Object.keys(c.PNJ), ...c.FLIPS.boutiques.map(b => b[3])]);
  for (const [n, x] of Object.entries(c.P)) { if (n !== 'jerry') assert.ok(noms.has(n), n); assert.ok(x.length === 4 && x.every(Boolean), n); }
  assert.match(c.pr('Gregory').dit, /Dragon.*Reindrake/); assert.equal(c.pr('Lumber Merchant'), null); assert.equal(c.pr('Alchemist (Rift)'), null);
});
