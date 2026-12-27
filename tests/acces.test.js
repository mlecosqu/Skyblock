// Conditions remplies ou non d'après le profil, recettes verrouillées et bonus que le profil ne donne pas.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm');
const lire = f => fs.readFileSync(`${__dirname}/../${f}`, 'utf8');
const c = { EN: false, L: a => a, nf: new Intl.NumberFormat('fr'), Prix: { p: {} }, document: {} }; c.window = c; vm.createContext(c);
c.profil = { r: { hotm: 4, slayers: { wolf: 1500 }, sb: { r: [600, 0] }, niveaux: { FISHING: 20 }, cols: { Gravel: 9, 'Raw Salmon': 0 }, poissons: 3, grenouilles: null }, s: { slayers: { wolf: 4 } } }; c.memoire = { lire: k => k === 'profil' ? c.profil : null };
vm.runInContext(['data/jeu.js', 'data/flips.js', 'data/maxer.js', 'data/metiers.js', 'assets/objets.js', 'assets/minions-calc.js', 'assets/maxer-calc.js', 'assets/profil.js'].map(lire).join('\n') + ';window.A = Acces; window.Mi = Minions; window.MC = MaxerCalc; window.Pr = Profil;', c);
const l = x => JSON.parse(JSON.stringify(x));
test('manque : seulement ce que le profil prouve', () => {
  assert.deepEqual(l(c.A.manque('Wolf Slayer 6 & HotM 4 & Gravel IX')), ['Wolf Slayer 6']);
  assert.deepEqual(l(c.A.manque('Zombie Slayer 1 & Salmon I & Fishing XXXV & Mage Reputation 1000')), ['Zombie Slayer 1', 'Salmon I', 'Fishing XXXV', 'Mage Reputation 1000']);
  assert.deepEqual(l(c.A.manque('Bonzo VI & Mithril IV & 20 Museum Donations')), []); assert.deepEqual(l(c.A.manque('Wolf Slayer 6', { r: {} })), []); assert.deepEqual(l(c.A.manque('Wolf Slayer 6', { r: { slayers: {} } })), []);
  assert.equal(c.A.accessoire([{ type: 'SLAYER', slayer_boss_type: 'wolf', level: 6 }]), true); assert.equal(c.A.accessoire([{ type: 'TROPHY_FISHING', trophy_type: 'LAVA', reward: 'GOLD' }], ['t:X:1']), true);
  assert.equal(c.A.accessoire([{ type: 'TROPHY_FISHING', trophy_type: 'LAVA', reward: 'SILVER' }], ['t:X:1']), false); assert.equal(c.A.accessoire([{ type: 'TROPHY_FISHING', trophy_type: 'FROG', reward: 'GOLD' }], []), false);
});
test('restants : un minion verrouillé est laissé de côté', () => {
  const J = { minions: { A: { t: { 1: 1, 2: 1, 3: 1 } }, B: { t: { 1: 1 } } } }, ch = k => Object.keys(J.minions[k].t).map(t => ({ t: +t, cout: 5 })), x = c.Mi.restants(J, { A: 1 }, ch, null, (k, t) => k === 'B' || t === 3);
  assert.deepEqual(l(x.chaines), { A: [5], B: [] }); assert.deepEqual(l(x.bloques), [['A', 3], ['B', 1]]);
});
test('bonus achetables que le profil ne donne pas : tous dans NON_LUS', () => {
  const P = c.METIERS.pieces, sans = [];
  for (const m in c.MAXER) for (const x of c.MAXER[m].lignes) { const a = typeof x[5] === 'string' ? x[5] : ''; if (!a || x[7]?.t) continue;
    if (!(c.Pr.REGLES[m]?.[x[0]] || x[0] === 'niveau' || a[0] === '~' || /;\d$/.test(a) || x[1] === 'Familier' && !a.includes('+') || x[1] === 'Accessoires' || x[7]?.q || x[4] === 1 && a.split('+').every(i => P[i]))) sans.push(x[0]); }
  assert.deepEqual(sans.sort(), [...c.MC.NON_LUS].sort());
});
