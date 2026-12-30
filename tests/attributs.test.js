// Corrections demandées par Moran le 30 décembre 2026 : attributs des éclats, recherches qui menaient au mauvais sujet.
const test = require('node:test'), assert = require('node:assert'), path = require('node:path'), fs = require('node:fs');
const R = path.join(__dirname, '..'); require('../assets/langue.js'); global.window ||= global;
for (const f of 'jeu flips prix hdv collections accessoires provenances obtentions descriptions voyages pnj quetes chapitres rift slayers etages metiers paliers fairy iles zones reperes creatures lexique attributs regles mes-stats'.split(' ')) require(`${R}/data/${f}.js`);
const w = global.window, Q = require('../assets/questions-calc.js'), I = Q.preparer(w), r = q => Q.comprendre(q, I);
test('attributs : un par éclat, noms du jeu, valeurs lisibles', () => {
  const m = new Map(w.ATTRIBUTS.map(a => [a.id, a])); assert.equal(m.size, w.ATTRIBUTS.length);
  for (const e of w.FLIPS.eclats) assert.ok(m.has(e.id), e.n);
  for (const a of w.ATTRIBUTS) { assert.ok(a.n && a.skill && a.t && !/undefined|NaN/.test(JSON.stringify(a)), a.id); assert.equal(a.v === null, !a.a, a.id); }
  const noms = new Map(Object.values(w.MES_STATS.attributs).map(a => [a[0], a[1]]));
  for (const e of w.FLIPS.eclats) if (noms.has(e.b)) assert.equal(m.get(e.id).n.replace(/’/g, "'"), noms.get(e.b), e.n);
});
test('attributs : trouvés par leur nom, sans prendre la place d’une stat ou d’un enchantement', () => {
  for (const [q, g, n] of [['nature elemental', 'objet', 'Shard Grove'], ['strong legs', 'objet', 'Shard Mochibear'], ['speed', 'terme', 'Speed'], ['mana steal', 'enchantement', 'Mana Steal'], ['liste des attributs', 'regle', L('Tous les attributs', 'All attributes')]]) { const x = r(q); assert.deepEqual([x?.g, x?.s?.n], [g, n], q); }
});
test('recherches corrigées : le bon sujet', () => {
  for (const [q, id] of [['commandes', 'commandes'], ['crystal hollows', 'crystal-hollows'], ['mines of divan', 'crystal-hollows'], ['goblin queen', 'crystal-hollows'], ['west village', 'rift'], ['liste des commandes', 'commandes'], ['command', 'commandes'], ['wardrobe', 'wardrobe'], ['the hex', 'hex'], ['glossaire', 'glossaire'], ['great spook', 'great-spook'], ['quand est le great spook', 'great-spook'], ['year of the pig', 'annees'], ['year of the seal', 'annees'], ['année de la sorcière', 'annees'], ['galatea', 'galatea'], ['dungeon puzzle', 'enigmes'], ['énigme donjon', 'enigmes'], ['water board', 'enigmes'], ['quiz', 'enigmes'], ['terminaux f7', 'terminaux'], ['simon says', 'terminaux'], ['potion critical', 'potions-liste'], ['haste potion', 'potions-liste'], ['comment faire une potion', 'potions'], ['comment aller à galatea', 'galatea']]) { const x = r(q); assert.deepEqual([x?.g, x?.s?.id], ['regle', id], q); }
  for (const [q, n] of [['great spook staff', 'Great Spook Staff'], ['pig pet', 'Pig Pet'], ['terminator', 'Terminator'], ['puzzler', 'Puzzler'], ['ice', 'Ice']]) assert.equal(r(q).s.n, n, q);
});
test('potions et anciens éclats ne sont pas des familiers', () => {
  for (const f of ['questions', 'objets', 'perso']) assert.ok(fs.readFileSync(`${R}/assets/${f}.js`, 'utf8').includes('^POTION_|^ATTRIBUTE_SHARD_'), f);
});
test('potions : le niveau maximum est celui du texte du jeu', () => {
  require('../data/sources.js'); const jeu = new Map(w.SOURCES.potions.map(x => [x[1].replace(/ [IVX]+ (Splash )?Potion$/, ''), x]));
  const [bien, mal] = w.REGLES.find(x => x.id === 'potions-liste').s; let n = 0;
  for (const [nom, , , vals] of [...bien[1].slice(1), ...mal[1].slice(1)]) { const x = jeu.get(nom), max = vals.split(' → ').at(-1); if (!x || nom === 'Burning') continue; n++; assert.ok(x[1].includes(` ${/([IVX]+)\)?$/.exec(max)[1]} `), nom); const v = max.replace(',', '.').match(/\d+(\.\d+)?/g) || []; for (const k of v) assert.ok(x[2].includes(k), nom + ' ' + k); }
  assert.ok(n > 20);
});
