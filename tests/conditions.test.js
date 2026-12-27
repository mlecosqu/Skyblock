// Aucune condition perdue en route : codes traduits, vendeurs et objets qui existent, recettes à condition connue.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm');
const lire = f => fs.readFileSync(`${__dirname}/../${f}`, 'utf8');
for (const EN of [false, true]) test(`Conditions d'achat, de recette et d'apparition (${EN ? 'en' : 'fr'})`, () => {
  const c = { EN, L: (a, b) => EN ? b : a, nf: new Intl.NumberFormat('fr'), document: {}, memoire: {}, Prix: { p: {} } }; c.window = c; vm.createContext(c);
  vm.runInContext(['data/flips.js', 'data/provenances.js', 'data/jeu.js', 'assets/objets.js'].map(lire).join('\n') + ';window.X = EXIGENCES; window.ex = exigence; window.cr = conditionsRecettes;', c);
  const vend = {}; for (const [i, , , p] of c.FLIPS.boutiques) (vend[p] ||= new Set()).add(i);
  for (const [p, l] of Object.entries(c.X)) { assert.ok(vend[p], p); for (const i in l) assert.ok(i === '*' || vend[p].has(i), `${p} ne vend pas ${i}`); }
  assert.equal(c.ex('Bubu', 'TITANIUM_PICKAXE'), 'HotM 3'); assert.equal(c.ex('Bubu', 'BIOFUEL'), ''); assert.equal(c.ex('Inconnu', 'X') || '', '');
  assert.equal(c.FLIPS.req.ASPECT_OF_THE_VOID, 'Enderman Slayer 6'); assert.match(c.JEU.req.RED_SAND_GENERATOR_11, /Barbarian Reputation 10000/);
  const src = lire('assets/moyens.js'), a = src.indexOf('  const EVENEMENTS'), z = src.indexOf('  // Se farme-t-il'); vm.runInContext(src.slice(a, z).replace('function condition', 'window.condition = function') + ';window.CODES = CODES;', c);
  const P = c.PROVENANCES; P.k.forEach((l, k) => { for (const [x, ...r] of l) assert.ok(c.CODES[x]?.(...r) && !/undefined/.test(c.CODES[x](...r)), JSON.stringify([x, r])); assert.ok(c.condition(k)); });
  assert.match(c.condition(P.m['Wither Gourd']), EN ? /at night/ : /la nuit/); assert.match(c.condition(P.m['Wither Gourd']), /Spooky Festival/);
  for (const l of Object.values(P.b)) for (const x of l) if (x[4] != null) assert.ok(P.k[x[4]]);
});
