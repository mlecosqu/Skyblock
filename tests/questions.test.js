const test = require('node:test'), assert = require('node:assert'), path = require('node:path');
const R = path.join(__dirname, '..');
require('../assets/langue.js'); global.window ||= global;
for (const f of 'jeu flips prix hdv collections accessoires provenances obtentions descriptions voyages pnj quetes chapitres rift slayers etages metiers paliers fairy iles zones reperes creatures lexique attributs regles'.split(' ')) require(`${R}/data/${f}.js`);
for (const k of Object.keys(global.window)) if (/^[A-Z_]+$/.test(k)) global[k] ??= global.window[k];
const Q = require('../assets/questions-calc.js'), I = Q.preparer(global.window), r = q => Q.comprendre(q, I);
// [question, type attendu, nom attendu, intention]
const CAS = [
  ['Comment avoir une Hyperion ?', 'objet', 'Hyperion', 'obtenir'], ['prix hyperoin', 'objet', 'Hyperion', 'prix'], ['prix AOTV', 'objet', 'Aspect of the Void', 'prix'], ['À quoi sert le Soulflow Pile ?', 'objet', 'Soulflow Pile', 'effet'],
  ['casque de storm', 'objet', "Storm's Helmet"], ['combien coûte un lingot de fer enchanté', 'objet', 'Enchanted Iron Ingot', 'prix'], ['golden dragon', 'objet', 'Golden Dragon Pet'], ['ultimate wise', 'enchantement', 'Ultimate Wise'],
  ['armure necron', 'ensemble', 'Necron Armor'], ['warp castle', 'voyage', 'Travel Scroll to Hub Castle'], ['minion neige', 'minion', 'Snow Minion'], ['Où est Maddox ?', 'pnj', 'Maddox the Slayer', 'ou'], ['better pickaxe', 'tache', 'Buy the Better Pickaxe'],
  ['combien de boss pour enderman 5', 'slayer', 'Voidgloom Seraph'], ['comment battre Sadan', 'etage', 'Sadan', 'battre'], ['étage 7', 'etage', 'Necron'], ["combien d'xp pour combat 24", 'metier', 'Combat'], ['collection de diamant', 'collection', 'Diamond Collection'],
  ['où est la wizard tower', 'lieu', 'Wizard Tower', 'ou'], ["c'est quoi le magic find", 'terme', 'Magic Find', 'effet'], ["comment gagner de l'argent", 'sujet', 'Gagner des coins'], ['quel stuff pour mage f7', 'sujet', 'Stuff de donjon'],
  ['millenial blaze', 'creature', 'Millennia-Aged Blaze'], ['où est le millenial blaze', 'creature', 'Millennia-Aged Blaze', 'ou'], ['où sont les zealots', 'creature', 'Zealot', 'ou'], ['smoldering tomb', 'lieu', 'Smoldering Tomb'],
  ['How do I get a Hyperion?', 'objet', 'Hyperion', 'obtenir'], ["how to get to spider's den", 'lieu', "Spider's Den", 'ou'],
];
test('chaque question trouve le bon sujet et ce qu’elle demande', () => { for (const [q, g, n, but] of CAS) { const x = r(q); assert.equal(x.g, g, q); assert.equal(x.s.n, n, q); if (but) assert.equal(x.but, but, q); } });
test('« comment maxer » une stat, dans les deux langues, sans la confondre avec Maxor', () => {
  for (const [q, n] of [['comment maxer ma speed', 'Speed'], ['How do I max my Speed?', 'Speed'], ['comment avoir plus de vie', 'Health'], ['augmenter mon intelligence', 'Intelligence'], ['courir plus vite', 'Speed'], ['how to run faster', 'Speed'], ['max out magic find', 'Magic Find'], ['maxer le mining speed', 'Mining Speed'], ['meilleure armure pour la speed', 'Speed'], ['maxer combat wisdom', 'Wisdom']]) { const x = r(q); assert.deepEqual([x?.g, x?.s?.n, x?.but], ['terme', n, 'maxer'], q); }
  for (const [q, g] of [["maxor's helmet", 'objet'], ['maxer farming', 'metier'], ['comment avoir Speed Artifact', 'objet'], ['gagner plus de coins', 'sujet'], ["c'est quoi la speed", 'terme']]) { const x = r(q); assert.equal(x.g, g, q); assert.notEqual(x.but, 'maxer', q); }
});
test('fairy soul : île et numéro', () => { const x = r('fairy soul 10 moonglade'); assert.equal(x.g, 'fairy'); assert.equal(x.ile, 'foraging_2'); assert.deepEqual(x.n, [10]); assert.equal(r('fairy souls').g, 'sujet'); });
test('question hors sujet : aucune réponse inventée', () => { for (const q of ['quel est le sens de la vie', 'capitale de la france', 'bonjour', 'who are you', 'can i craft a jacuzzi', 'what is the meaning of life', '??', 'xqzvw']) assert.ok(!r(q)?.g, q); });
test('question trop vague : la page demande de choisir', () => { const x = r('épée'); assert.equal(x.g, null); assert.ok(x.flou && x.autres.length > 1); });
test('nom exact d’un objet en vente : il est trouvé, seul ou à côté', () => {
  const noms = { ...global.window.JEU.noms, ...global.window.FLIPS.noms }, ids = Object.keys(global.window.PRIX.p).filter(i => noms[i] && !/;/.test(i)), rate = []; let n = 0;
  for (let k = 0; k < ids.length; k += 9) { const nom = noms[ids[k]].replace(/^[^\x20-\x7e]+ +/, ''); if (/;|\((livre|book)\)/.test(nom)) continue; n++; const x = r(nom); if (![x.s, ...x.autres].some(s => s?.n === nom)) rate.push(nom); }
  assert.ok(n > 100); assert.deepEqual(rate, []);
});
test('XP d’un Skill entre deux niveaux', () => { assert.equal(Q.xp([50, 175, 375], 0, 2), 175); assert.equal(Q.xp([50, 175, 375], 1, 3), 325); assert.equal(Q.xp([50, 175], 2, 1), null); assert.equal(Q.xp([50, 175], 0, 3), null); });
test('lexique et sujets : textes complets, pages du site existantes', () => {
  const fs = require('node:fs');
  for (const x of global.window.LEXIQUE) { assert.ok(x.n && x.t && x.p, x.n); if (x.l) assert.ok(fs.existsSync(path.join(R, x.l[0].split('#')[0])), x.l[0]); }
  for (const x of global.window.SUJETS) { assert.ok(x.n && x.t && x.a.length, x.n); for (const [u, t] of x.l) { assert.ok(t); assert.ok(fs.existsSync(path.join(R, u.split('#')[0])), u); } }
});
test('descriptions : le texte du jeu est propre', () => { for (const [i, [a, b]] of Object.entries(global.window.DESCRIPTIONS.d)) for (const x of [...a, ...b]) assert.ok(x && !/§|[\ue000-\uf8ff]|\{\w+\}/.test(x), i + ' ' + x); assert.deepEqual(global.window.DESCRIPTIONS.d.SOULFLOW_PILE[1], ['Enderman Slayer 2']); });
test('obtentions rédigées à la main : identifiants connus, sans doublon, textes complets', () => {
  const w = global.window, ok = i => w.PRIX.p[i] || w.JEU.noms[i] || w.FLIPS.noms[i] || w.DESCRIPTIONS.d[i] || w.ACCESSOIRES.noms[i], vus = new Set();
  for (const [ids, f, l, lot] of w.OBTENTIONS) { assert.ok(ids.some(ok) || /^HOT_/.test(ids[0]), ids[0]); if (!/^HOT_/.test(ids[0])) for (const i of ids) assert.ok(ok(i), i); for (const i of ids) { assert.ok(!vus.has(i), i); vus.add(i); } assert.ok(f === 0 || f === 1); assert.ok(l.length && l.flat().every(x => x && !/undefined|NaN/.test(x)), ids[0]); if (lot) assert.ok(ok(lot[0])); }
  assert.equal(w.COLLECTIONS.butins.SEVERED_HAND[0][1], '0.075%'); assert.ok(Object.keys(w.PROVENANCES.b).length > 1000);
});
test('boss de slayer : chaque nom de nos butins mène à une fiche de slayer', () => {
  const noms = new Set(Object.values(global.window.PROVENANCES.b).flat().map(x => x[0]));
  for (const s of global.window.SLAYERS.l) assert.ok([...noms].some(n => n.startsWith(s.nom)), s.nom);
});
test('une version du jeu ouvre son résumé', () => {
  for (const [q, v] of [['what changed in 0.28', '0.28'], ['patch 0.27.3', '0.27.3'], ['0.27', '0.27']]) { const x = r(q); assert.equal(x.g, 'patch', q); assert.equal(x.version, v); }
  for (const q of ['patch notes', 'quoi de neuf', 'latest update']) assert.equal(r(q).s.n, L('Mises à jour du jeu', 'Game updates'), q);
});
test('pouvoirs du Thaumaturgist : trouvés par leur nom, sans voler les autres sujets', () => {
  const n = 'Accessoires et pouvoirs de Maxwell';
  for (const q of ['classes du thaumaturgist', 'pouvoirs du thaumaturgist', 'thaumaturge', 'bloody power', 'pouvoir silky', 'warrior power', 'pouvoir sighted', 'maxwell']) { const x = r(q); assert.deepEqual([x?.g, x?.s?.n], ['regle', n], q); }
  for (const [q, g, m] of [['où est le thaumaturgist', 'lieu', 'Thaumaturgist'], ['thaumaturgist', 'lieu', 'Thaumaturgist'], ['accessory power', 'sujet', 'Accessory Power'], ['beating heart', 'objet', 'Beating Heart'], ['talisman of power', 'objet', 'Talisman of Power']]) { const x = r(q); assert.deepEqual([x?.g, x?.s?.n], [g, m], q); }
});
