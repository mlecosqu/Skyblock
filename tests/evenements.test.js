const test = require('node:test'), assert = require('node:assert'), path = require('node:path');
const R = path.join(__dirname, '..');
require('../assets/langue.js'); global.window ||= global;
for (const f of 'jeu flips prix hdv collections accessoires provenances obtentions descriptions voyages pnj quetes chapitres rift slayers etages metiers paliers fairy iles zones reperes creatures lexique attributs regles evenements sources'.split(' ')) require(`${R}/data/${f}.js`);
for (const k of Object.keys(global.window)) if (/^[A-Z_]+$/.test(k)) global[k] ??= global.window[k];
const E = require('../assets/evenements-calc.js'), Calc = require('../assets/calc.js'), Q = require('../assets/questions-calc.js'), I = Q.preparer(global.window), EV = global.window.EVENEMENTS;
const T = Date.UTC(2026, 11, 27, 17, 53), e = id => EV.find(x => x.id === id), H = 36e5;
test('date du jeu : mêmes repères que les élections', () => {
  const k = Calc.calendrier(T); assert.deepEqual(E.mandat(T), [k.precedente, k.fermeture]);
  assert.deepEqual([E.date(k.fermeture).nom, E.date(k.fermeture).jour, E.date(k.ouverture).nom, E.date(k.ouverture).jour], ['Late Spring', 27, 'Late Summer', 27]);
});
test('horaires du wiki : Dark Auction à :55, Jacob de :15 à :35, chaque heure, même au changement d’année', () => {
  for (let t = T, i = 0; i < 300; i++, t += H) {
    const [d] = E.prochaines(e('dark-auction'), t), [j] = E.prochaines(e('jacob'), t);
    assert.equal(new Date(d[0]).getUTCMinutes(), 55); assert.ok(d[0] - t <= H); assert.equal(new Date(j[0]).getUTCMinutes(), 15); assert.equal(j[1] - j[0], H / 3); assert.ok(j[1] - t <= H);
  }
});
test('durées et fréquences du wiki', () => {
  const z = E.prochaines(e('zoo'), T, 3); assert.equal(z[0][1] - z[0][0], H); assert.equal(z[1][0] - z[0][0], 62 * H);
  for (const [id, h] of [['spooky', 1], ['jerry', 1], ['nouvel-an', 1], ['hoppity', 31], ['recolte', 31]]) { const [p] = E.prochaines(e(id), E.prochaines(e(id), T)[0][1] + 1); assert.equal(p[1] - p[0], h * H, id); }
  assert.equal(E.prochaines(e('etoile'), T, 4).every(p => p[1] - p[0] === 3e5 && [7, 14, 21, 28].includes(E.date(p[0]).jour)), true);
});
test('évènements de maire : seulement avec l’avantage, jamais après le mandat', () => {
  assert.deepEqual(E.prochaines(e('peche'), T, 3, null), []); assert.deepEqual(E.prochaines(e('peche'), T, 3, ['Autre']), []);
  const fin = E.mandat(T)[1], l = E.prochaines(e('peche'), T, 99, ['Fishing Festival']); assert.ok(l.length > 5 && l.every(p => p[1] <= fin && p[1] - p[0] === H));
  assert.deepEqual(E.prochaines(e('minage'), T, 1, ['Mining Fiesta'])[0], E.mandat(T)); assert.equal(E.prochaines(e('recolte'), T, 1, ['Grand Feast'])[0][1], fin);
});
test('évènements : textes, dessins et lieux valables, suivis en tête', () => {
  const Ic = require('../assets/icones.js'), Lx = require('../assets/lieux-calc.js'), vus = new Set();
  for (const x of EV) { assert.ok(x.n && x.f && x.wiki && !vus.has(x.id)); vus.add(x.id); assert.ok([...Ic.formes, ...Ic.cubes].includes(x.ic.split(',')[0]) || /^tete:\w+,/.test(x.ic), x.ic); if (x.ou) assert.ok(Lx.CARTES[x.ou[0]], x.id); }
  assert.equal(E.liste(EV, T, null, ['hoppity']).avenir[0].e.id, 'hoppity'); assert.equal(E.duree(65e3), L('1 min 05 s', '1m 05s'));
});
test('questions de joueurs', () => {
  const s = n => ['sujet', n], S = global.window.SUJETS.map(x => x.n), ev = n => ['evenement', n], g = i => ['regle', global.window.REGLES.find(x => x.id === i).n];
  const CAS = [['comment marche le bazar', ...g('bazar')], ['bazaar tax', ...g('bazar')], ['taxe hdv', ...g('hdv')], ['que se passe t il quand je meurs', ...g('mort')], ['comment enchanter un objet', ...g('enchanter')], ['calcul des dégâts', ...g('degats')], ['how does magic find work', ...g('magic-find')], ['how to upgrade pet rarity', ...g('kat')], ['comment monter un familier', ...g('familiers')], ['maxwell', ...g('accessoires')], ['comment utiliser la forge', ...g('forge')], ['pests', ...g('pests')], ['dungeon score', ...g('score')], ['kuudra phases', ...g('kuudra')], ['motes', ...g('rift')], ['comment jouer en coop', ...g('coop')],
    ['prochain dark auction', ...ev('Dark Auction')], ['next dark auction', ...ev('Dark Auction')], ['dark auction', ...ev('Dark Auction')], ['quand est le jacob contest', ...ev("Jacob's Farming Contest")], ["when is jacob's contest", ...ev("Jacob's Farming Contest")], ['when is spooky festival', ...ev('Spooky Festival')], ['next traveling zoo', ...ev('Traveling Zoo')], ['next mayor', ...ev(L('Nouveau maire', 'New mayor'))], ['quand est le festival de pêche', ...ev('Fishing Festival')],
    ['who is the mayor', ...s(L('Maire en place', 'Current mayor'))], ['qui est le maire', ...s(L('Maire en place', 'Current mayor'))], ['quand est le prochain évènement', ...s(L('Calendrier des évènements', 'Event calendar'))], ['what should I do next', ...s(L('Que faire ensuite ?', 'What to do next'))], ['que faire en late game', ...s(L('Que faire ensuite ?', 'What to do next'))],
    ['how to get skyblock levels fast', ...s('SkyBlock Level')], ['comment avoir plus de magic power', ...s('Accessory Power')], ['comment débloquer le garden', ...s(L('Débloquer le Garden', 'Unlock the Garden'))], ['comment aller dans le rift', ...s(L('Aller dans le Rift', 'Get into the Rift'))], ['comment faire kuudra', ...s('Kuudra')], ['comment avoir des bits', ...s('Bits')], ['how to unlock crimson isle', ...s('Crimson Isle')], ['bestiary', ...s('Bestiary')], ['comment faire du mithril powder', ...s('Mithril Powder')],
    ['meilleure armure pour débuter', ...s(L('Quel stuff choisir ?', 'Which gear to pick?'))], ['best pet for dungeons', ...s(L('Quel stuff choisir ?', 'Which gear to pick?'))], ['quel enchantement mettre sur mon épée', ...s(L('Choisir ses enchantements', 'Choosing enchantments'))], ["comment gagner de l'argent au début", ...s(L('Gagner des coins', 'Make coins'))],
    ['quel reforge pour hyperion', 'reforge', 'Hyperion'], ['best reforge for juju shortbow', 'reforge', 'Juju Shortbow'], ['meilleure reforge armure necron', 'reforge', 'Necron Armor'], ['hyperion vs valkyrie', 'duel', 'Hyperion'], ['hyperion ou valkyrie', 'duel', 'Hyperion'],
    ['comment monter combat vite', 'metier', 'Combat'], ['how to level carpentry', 'metier', 'Carpentry'], ['fishing guide', 'metier', 'Fishing'], ['comment monter taming', 'metier', 'Taming'],
    ['travel scroll to dark auction', 'objet|voyage', 'Travel Scroll to Dark Auction'], ['where is jacob', 'pnj', 'Jacob'], ['où est oringo', 'pnj', 'Oringo'], ['garden sack', 'objet', 'Garden Sack'], ['rift prism', 'objet', 'Rift Prism'], ['reforge anvil', 'objet', 'Reforge Anvil'], ['spooky helmet', 'objet', 'Spooky Helmet'], ['bits talisman', 'objet', 'Bits Talisman'], ["jacob's ticket", 'objet', "Jacob's Ticket"], ['new year cake bag', 'objet', 'New Year Cake Bag']];
  const faux = CAS.map(([q, g, n]) => { const x = Q.comprendre(q, I), nom = x?.g === 'sujet' ? S[x.s.id] : x?.s?.n; return new RegExp(`^(${g})$`).test(x?.g) && nom === n ? null : `${q} : ${x?.g} ${nom}`; }).filter(Boolean); assert.deepEqual(faux, []);
});
test('reforges d’un objet : du bon genre seulement', () => {
  const C = require('../assets/stat-calc.js'), S = global.window.SOURCES, n = (i, c) => new Set((C.reforgesDe(S, i, c) || []).map(x => x[1]));
  assert.deepEqual([...n('HYPERION', 'epee')].sort(), ['SWORD', 'SWORD/ROD']); assert.deepEqual([...n('JUJU_SHORTBOW', 'arc')], ['BOW']); assert.ok(n('POWER_WITHER_CHESTPLATE').has('ARMOR')); assert.equal(C.reforgesDe(S, 'SPEED_TALISMAN'), null);
});
