const test = require('node:test'), assert = require('node:assert'), F = require('../assets/flips-calc.js'), Calc = require('../assets/calc.js');
// 168 000 échanges par semaine = 1 000 par heure.
const x = (achat, vente, sem = 168000, carnet = [[1e6, achat]]) => [achat, vente, sem, sem, carnet, [100, 100, 5, 5]];
const P = { A: x(100, 90), RES: x(300, 280), LARGE: x(300, 100), LENT: x(1000, 900, 100) }, vide = { o: [], s: {} };
const o = { budget: 1e6, heures: 24, part: 0.2, taxe: 1.25, achat: 'direct', vente: 'offre', slots: 2 }, cx = { P, H: {}, V: vide };
const craft = (id, plus = {}) => ({ id, cout: 200, vente: P[id][0] - 0.1, gain: 90, volume: 1000, ing: [{ id: 'A', q: 2, pu: 100, via: 'bazar' }], parCraft: 1, ou: 'bazar', ...plus });

test('fiabilité au bazar : volume, écart, variation', () => {
  const n = (f, avant) => F.fiabilite(f, { ...cx, avant });
  assert.equal(n(craft('RES')).niveau, 'bon');
  assert.equal(n(craft('RES', { volume: 5 })).niveau, 'moyen'); assert.equal(n(craft('RES', { volume: 0.5 })).niveau, 'risque');
  assert.equal(n(craft('LARGE')).l[0][1], 'fourchette');
  assert.equal(n(craft('RES'), { RES: 220 }).niveau, 'moyen'); assert.equal(n(craft('RES'), { RES: 150 }).niveau, 'risque');
  assert.equal(n(craft('RES', { suspect: true })).niveau, 'risque');
});
test("fiabilité à l'hôtel des ventes : comparée aux ventes conclues, inconnue sans elles", () => {
  const f = (vente, stock = 10) => ({ id: 'EPEE', ou: 'hdv', volume: null, vente, stock }), V = (l, m = 100) => ({ o: Array.from({ length: m }, (_, i) => i), s: { EPEE: l.map((p, i) => [i, p]) } }), n = (g, v) => F.fiabilite(g, { ...cx, V: v }).niveau;
  assert.equal(n(f(100), V([])), null); assert.equal(n(f(100), V([], 2000)), 'risque');
  assert.equal(n(f(100), V([100, 98, 102, 101])), 'bon'); assert.equal(n(f(130), V([100, 98, 102, 101])), 'moyen'); assert.equal(n(f(200), V([100, 98, 102, 101])), 'risque');
  assert.equal(n(f(32e6), V([1.45e6])), 'risque'); assert.equal(n(f(100, 3), V([100, 98, 102, 101])), 'moyen');
  assert.equal(F.ventes({ o: [1], s: { 'BAT;5|n1': [[1, 7]] } }, 'BAT;5').n, 1);
});
test('chiffrer : budget, durée, carnet et revente prudente', () => {
  const r = F.chiffrer(craft('RES'), 'craft', o, cx);
  assert.equal(r.vente, 290); assert.equal(r.n, 4800); assert.ok(r.mise <= o.budget && r.heures <= 24.001);
  assert.ok(Math.abs(r.gain - (290 * 0.9875 - 200) * r.n) < 1e-3);
  assert.equal(F.chiffrer(craft('RES'), 'craft', { ...o, heures: 1 }, cx).n, 200);
  assert.equal(F.chiffrer(craft('RES'), 'craft', { ...o, budget: 100 }, cx), null);
  assert.equal(F.chiffrer(craft('LARGE'), 'craft', o, cx), null); assert.equal(F.chiffrer(craft('LENT'), 'craft', { ...o, heures: 1 }, cx), null);
  // Un carnet qui grimpe : on s'arrête avant de perdre de l'argent, et jamais au-delà de ce qui est visible.
  const p2 = { ...P, A: x(100, 90, 168000, [[20, 100], [20, 1000]]) }, r2 = F.chiffrer(craft('RES'), 'craft', o, { ...cx, P: p2 });
  assert.equal(r2.n, 10);
  assert.equal(F.chiffrer(craft('RES', { duree: 90000 }), 'forge', o, cx), null); assert.equal(F.chiffrer(craft('RES', { duree: 3600 }), 'forge', o, cx).n, 2);
});
test("chiffrer : l'hôtel des ventes demande quatre ventes connues et un seul exemplaire", () => {
  const f = { id: 'EPEE', ou: 'hdv', volume: null, vente: 5e5, cout: 1e5, gain: 395000, stock: 9, ing: [{ id: 'A', q: 1000, pu: 100, via: 'bazar' }] }, V = { o: Array.from({ length: 1440 }, (_, i) => i), s: { EPEE: [1, 2, 3, 4].map(i => [i, 3e5]) } };
  assert.equal(F.chiffrer(f, 'craft', o, cx), null);
  const r = F.chiffrer(f, 'craft', { ...o, heures: 48 }, { ...cx, V }); assert.equal(r.n, 1); assert.equal(r.vente, 3e5); assert.equal(r.gain, Calc.netHdv(3e5) - 1e5); assert.equal(r.heures, 30);
});
test('classer : un flip par objet, risqués écartés, répartition dans le budget', () => {
  const P2 = { ...P, B: x(50, 45), R2: x(200, 190), C: x(10, 9), R3: x(40, 38) }, c = { ...cx, P: P2 }, f = (id, i) => ({ ...craft('RES'), id, vente: P2[id][0], ing: [{ id: i, q: 2, pu: P2[i][0], via: 'bazar' }] });
  const r = F.classer({ craft: [f('RES', 'A'), f('R2', 'B'), f('R3', 'C'), { ...f('R3', 'C'), id: 'LENT', volume: 0.1 }], fusion: [f('RES', 'A')] }, o, c);
  assert.equal(r.ecartes, 1); assert.equal(r.l.length, 3); assert.ok(r.l.every((y, i) => !i || r.l[i - 1].gain >= y.gain));
  assert.ok(r.plan.mise <= o.budget && r.plan.l.every(y => y.mise <= 0.4 * o.budget + 1e-6)); assert.equal(new Set(r.plan.l.map(y => y.id)).size, r.plan.l.length);
  assert.ok(Math.abs(r.plan.gain - r.plan.l.reduce((s, y) => s + y.gain, 0)) < 1e-6);
});
test("Kat : sauter l'attente au moins cher, et gain restant", () => {
  const h = (p, n = 50) => [p, p, n, n, 'X'], J = 86400, c = (flower, bouquet) => ({ P: {}, H: { ...(flower && { KAT_FLOWER: flower }), ...(bouquet && { KAT_BOUQUET: bouquet }) }, V: vide }), f = (jours, gain = 1e7) => ({ duree: jours * J, gain }), s = (g, x) => F.sauterKat(g, x), l = r => r.l.map(y => [y.id, y.n]);
  // Bouquet moins cher que cinq Flowers : 7 jours = 1 Bouquet + 2 Flowers. Plus cher : 7 Flowers.
  let r = s(f(7), c(h(7e5), h(3e6)));
  assert.deepEqual(l(r), [['KAT_FLOWER', 2], ['KAT_BOUQUET', 1]]); assert.equal(r.cout, 4.4e6); assert.equal(r.reste, 5.6e6);
  r = s(f(7), c(h(7e5), h(3.6e6))); assert.deepEqual(l(r), [['KAT_FLOWER', 7]]); assert.equal(r.reste, 5.1e6);
  // Le gain restant peut devenir une perte : dit tel quel.
  assert.equal(s(f(7, 1e6), c(h(7e5), h(3.6e6))).reste, -3.9e6);
  // Moins d'un jour : une Flower entière. Un Bouquet n'est jamais compté pour moins de cinq jours, même moins cher.
  assert.deepEqual(l(s(f(1 / 24), c(h(7e5), h(3e6)))), [['KAT_FLOWER', 1]]); assert.deepEqual(l(s(f(4), c(h(7e5), h(1e5)))), [['KAT_FLOWER', 4]]);
});
test("Kat : prix introuvable ou pas assez d'annonces, coût inconnu et jamais 0", () => {
  const h = (p, n) => [p, p, n, n, 'X'], J = 86400, f = j => ({ duree: j * J, gain: 1e7 }), s = (j, H, P = {}) => F.sauterKat(f(j), { P, H, V: vide });
  for (const r of [s(7, {}), s(7, { KAT_BOUQUET: h(3e6, 9) }), s(7, { KAT_FLOWER: h(7e5, 3) })]) assert.deepEqual([r.cout, r.reste, r.l], [null, null, []]);
  assert.equal(s(5, { KAT_BOUQUET: h(3e6, 9) }).cout, 3e6); // un seul des deux suffit s'il couvre tout
  assert.equal(s(7, { KAT_FLOWER: h(7e5, 3), KAT_BOUQUET: h(9e6, 9) }).cout, 9e6 + 1.4e6); // trois Flowers en vente seulement
  assert.equal(s(2, {}, { KAT_FLOWER: x(6e5, 5e5) }).cout, 1.2e6); // vendu un jour au bazar : achat immédiat
});
test('ressources farmables : la ressource, ses versions enchantées et ses gemmes, rien d’autre', () => {
  const R = { UMBER: {}, GEMSTONE_COLLECTION: {}, MUSHROOM_COLLECTION: {}, ABSENT: {} }, un = i => [{ q: 1, i }];
  const rec = { ENCHANTED_UMBER_BLOCK: un({ ENCHANTED_UMBER: 160 }), ENCHANTED_UMBER: un({ UMBER: 160 }), REFINED_UMBER: un({ ENCHANTED_UMBER: 160 }), FLAWED_RUBY_GEM: un({ ROUGH_RUBY_GEM: 80 }), ENCHANTED_MIX: un({ UMBER: 1, AUTRE: 1 }), ENCHANTED_BOOK_X: un({ AUTRE: 1 }) };
  const prix = Object.fromEntries(['UMBER', 'AUTRE', 'RED_MUSHROOM', 'ROUGH_RUBY_GEM', 'BOOSTER_COOKIE', ...Object.keys(rec)].map(i => [i, x(2, 1)]));
  assert.deepEqual(F.farmables(R, rec, prix), { UMBER: 'UMBER', RED_MUSHROOM: 'MUSHROOM_COLLECTION', ROUGH_RUBY_GEM: 'GEMSTONE_COLLECTION', ENCHANTED_UMBER_BLOCK: 'UMBER', ENCHANTED_UMBER: 'UMBER', FLAWED_RUBY_GEM: 'GEMSTONE_COLLECTION' });
});
test('top des ventes : total de sept jours, classé par coins ou par quantité, prix inconnu en dernier et jamais 0', () => {
  const v = (prix, sem) => [prix && prix + 1, prix, 0, sem, [], [0, 0, 0, 0], prix ? [[1e6, prix]] : []];
  const prix = { CHER: v(100, 1680), COURANT: v(2, 168000), SANS: v(null, 16800) }, fam = { CHER: 'A', COURANT: 'B', SANS: 'C' }, f = (tri, plus) => F.topVentes(prix, fam, { q: 10, taxe: 1, tri, ...plus });
  const l = f('coins'); assert.deepEqual(l.map(y => y.id), ['COURANT', 'CHER', 'SANS']);
  assert.deepEqual([l[0].n, l[0].coins, l[0].lot.net, l[0].res], [168000, 336000, 19.8, 'B']); assert.deepEqual([l[2].n, l[2].coins, l[2].lot], [16800, null, null]);
  assert.deepEqual(f('nombre').map(y => y.id), ['COURANT', 'SANS', 'CHER']);
  // Heure choisie dans l'archive : quantité et prix de cette heure ; heure inconnue = null.
  const h = f('coins', { heure: { v: { CHER: 50, COURANT: 200 }, p: { CHER: 90, COURANT: 2 } } });
  assert.deepEqual(h.map(y => [y.id, y.n, y.coins]), [['CHER', 50, 4500], ['COURANT', 200, 400], ['SANS', null, null]]);
});
test('fiabilité d’une vente immédiate : volume et prix comptent, pas les offres des autres vendeurs', () => {
  const v = (sem, offres) => [100, 90, 168000, sem, [], [offres, 100, 5, 5], []], n = (sem, offres, avant) => F.fiabiliteVente('Z', { P: { Z: v(sem, offres) }, V: vide, avant });
  assert.deepEqual(n(168000, 1e9), { l: [], niveau: 'bon' });
  assert.equal(n(840, 0).niveau, 'moyen'); assert.equal(n(100, 0).niveau, 'risque'); assert.equal(n(168000, 0, { Z: 40 }).niveau, 'risque');
  assert.equal(F.fiabiliteVente('RIEN', { P: {}, V: vide }).niveau, null);
});
test('top des ventes : classé par ce que rapporte la quantité du joueur', () => {
  const v = l => [99, l[0]?.[1] ?? null, 0, 168, [], [0, 0, 0, 0], l], prix = { COURT: v([[5, 1000]]), BAS: v([[100, 1]]), HAUT: v([[100, 3]]) };
  assert.deepEqual(F.topVentes(prix, { COURT: 'A', BAS: 'B', HAUT: 'C' }, { q: 10, taxe: 0, tri: 'lot' }).map(y => y.id), ['HAUT', 'BAS', 'COURT']);
});
