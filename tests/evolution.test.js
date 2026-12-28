global.window ||= global; const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
require('../data/jeu.js'); require('../data/flips.js');
const source = fs.readFileSync(path.join(__dirname, '../assets/objets.js'), 'utf8'), nf = new Intl.NumberFormat('fr');
// objets.js est un script de page : le reste du site est remplacé par le strict nécessaire.
const charger = (en, FLIPS = window.FLIPS) => new Function('window', 'L', 'EN', 'esc', 'nf', 'nf1', 'Icones', 'memoire', source + '; return Evolution;')({ JEU: window.JEU, FLIPS }, (fr, a) => en ? a : fr, en, s => String(s), nf, nf, { objet: () => '' }, { lire: () => null });
const E = charger(false), drills = Object.keys(window.FLIPS.recettes).filter(E.est);
const avec = recettes => charger(false, { ...window.FLIPS, recettes, req: {} });

test('chaque drill des données montre sa voie, ou dit qu’il n’a pas de suite connue', () => {
  assert.ok(drills.length >= 11); const { avant, apres, voies } = E.lire(window.FLIPS.recettes);
  for (const id of drills) for (const [e, suite, fin, debut] of [[E, 'Il peut évoluer vers', 'Aucune évolution connue', 'point de départ'], [charger(true), 'It can evolve into', 'No known evolution', 'starting point']]) {
    const h = e.fiche(id); assert.ok(voies.some(v => v.includes(id)), id);
    assert.equal(h.includes(suite), !!apres[id], id); assert.equal(h.includes(fin), !apres[id], id); assert.equal(h.includes(debut), !avant[id], id);
    assert.ok(!/undefined|null|NaN/.test(h), id); for (const x of [...avant[id] || [], ...apres[id] || []]) assert.ok(h.includes('#' + x + '"'), `${id} vers ${x}`);
  }
});
test('voies lues dans les recettes', () => {
  const { voies } = E.lire(window.FLIPS.recettes);
  assert.ok(voies.some(v => v.join() === 'TITANIUM_DRILL_1,TITANIUM_DRILL_2,TITANIUM_DRILL_3,TITANIUM_DRILL_4,DIVAN_DRILL'));
  for (const v of voies) v.slice(1).forEach((x, k) => assert.ok(window.FLIPS.recettes[x].some(r => r.i[v[k]]), x));
});
test('plusieurs voies possibles : toutes montrées, et une boucle ne bloque pas la page', () => {
  const r = i => [{ q: 1, i }], e = avec({ A_DRILL: r({ X: 1 }), B_DRILL: r({ A_DRILL: 1 }), C_DRILL: [...r({ A_DRILL: 1 }), ...r({ B_DRILL: 1 })], D_DRILL_1: r({ D_DRILL_2: 1 }), D_DRILL_2: r({ D_DRILL_1: 1 }) });
  const h = e.fiche('A_DRILL'); assert.equal(h.split('<ol').length - 1, 2); for (const x of ['B_DRILL', 'C_DRILL']) assert.ok(h.includes(`href="objet.html#${x}"`));
  assert.ok(h.includes('Aucune condition dans nos sources')); assert.ok(e.fiche('D_DRILL_1').includes('Il vient de'));
});
test('drill absent des données : dit inconnu ; autre objet : rien', () => {
  const h = E.fiche('ZZ_DRILL_9'); assert.ok(h.includes('origine est inconnue') && h.includes('Aucune évolution connue') && !h.includes('point de départ'));
  for (const i of ['EMERALD', 'DRILL_ENGINE', 'AMBER_POLISHED_DRILL_ENGINE', 'ZZ_INCONNU', 'GRIFFIN;4', '']) assert.equal(E.fiche(i), '');
});
