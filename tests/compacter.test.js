// Fichiers compactés : ce qui est déplié au chargement est exactement ce qui a été plié.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const { plier, deplier, plierRelief, deplierRelief } = require('../scripts/compacter.js');
const lire = f => { const w = {}, s = fs.readFileSync(path.join(__dirname, '../data', f + '.js'), 'utf8'); new Function('window', s)(w); return [Object.values(w)[0], s]; }, copie = x => JSON.parse(JSON.stringify(x));

test('noms, wiki, raretés : aller et retour', () => {
  const X = { a: 1, noms: { HOT_POTATO_BOOK: 'Hot Potato Book', ASPECT_OF_THE_END: 'Aspect of the End', X_1: "Étrange 'nom' \\" }, wiki: { HOT_POTATO_BOOK: 'Hot_Potato_Book', X_1: 'Autre' }, rangs: { RARE: 'HOT_POTATO_BOOK,SANS_NOM', EPIC: 'X_1' } }, Y = copie(plier(copie(X)));
  assert.ok(!JSON.stringify(Y).includes('Potato')); deplier(Y); assert.deepStrictEqual(Y, X);
  assert.throws(() => plier({ noms: { A: 'a|b' } }));
});
test('relief : aller et retour, tous les écarts', () => {
  const y = Buffer.from(Array.from({ length: 600 }, (_, i) => (i * i * 7) % 256)).toString('base64'), X = { a: { w: 30, h: 20, y }, b: { w: 9, h: 9, noms: [''], sols: Buffer.from([1, 2, 200, 0, 1, 3, 4, 1, 250, 0, 255, 1]).toString('base64') } }, Y = copie(plierRelief(X));
  deplierRelief(Y); assert.deepStrictEqual(copie(Y), X);
});
test('data : fichiers déjà compactés, et complets', () => {
  for (const f of ['flips', 'jeu', 'collections', 'relief']) assert.ok(lire(f)[1].includes('=JSON.parse('), `${f} : lancer node scripts/compacter.js ${f}`);
  const F = lire('flips')[0], J = lire('jeu')[0], C = lire('collections')[0];
  assert.equal(J.noms.ABSOLUTE_ENDER_PEARL, 'Absolute Ender Pearl'); assert.ok(Object.keys(F.noms).length > 4000 && Object.keys(C.wiki).length > 1400 && F.rangs.LEGENDARY.split(',').length > 500);
});
