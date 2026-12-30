// node --test tests/
const test = require('node:test'), assert = require('node:assert');
global.window = {};
for (const f of ['jeu', 'fairy', 'prix', 'flips', 'hdv']) require(`../data/${f}.js`);
const Calc = require('../assets/calc.js'), { JEU: J, PRIX, FAIRY, FLIPS: F, HDV } = window;
const pres = (a, b) => assert.ok(Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b)), `${a} != ${b}`);
const mini = { pnj: { PELLE: 5 }, bruts: ['BLE'], req: {}, recettes: { BLE_E: [{ q: 1, i: { BLE: 160 } }], X_GENERATOR_1: [{ q: 1, i: { BLE: 80, PELLE: 1 } }], X_GENERATOR_2: [{ q: 1, i: { BLE_E: 8, X_GENERATOR_1: 1 } }] } };
const P = { BLE: [2, 1, 168000, 168000, [[100, 2], [100000, 3]]], BLE_E: [1000, 400, 16800, 1680, [[1000, 1000]]] };

test("l'achat immédiat descend dans le carnet", () => {
  pres(Calc.acheter(P, 'BLE', 150, 'direct').cout, 350);
  assert.equal(Calc.acheter(P, 'BLE', 1e9, 'direct').profond, false);
  pres(Calc.acheter(P, 'BLE', 10, 'ordre').cout, 11);
  assert.equal(Calc.acheter(P, 'ABSENT', 1, 'direct'), null);
});
test('minion : coût, craft moins cher, PNJ et items bruts', () => {
  const C = { P, J: mini, mode: 'direct', craft: true }, r = Calc.minion(C, 'X', 0, 2, 2);
  // 160 blé = 380 ; 2 pelles = 10 ; 16 blé enchanté = min(16000, 2560 blé = 7580)
  pres(r.total, 380 + 10 + 7580);
  assert.equal(r.liste.find(x => x.id === 'BLE_E').via, 'craft');
  assert.deepEqual(r.bruts, [{ id: 'BLE', q: 2720 }, { id: 'PELLE', q: 2 }]);
  pres(Calc.minion({ ...C, craft: false }, 'X', 1, 2, 1).total, 8000);
});
test('flips : taxe, volume et budget', () => {
  const [f] = Calc.flipsBazar({ BLE_E: P.BLE_E }, { taxe: 1.25, budget: 2000 });
  pres(f.gain, 999.9 * 0.9875 - 400.1); pres(f.volume, 10); assert.equal(f.unites, 4);
  const [c] = Calc.flipsCraft(P, mini, { taxe: 1.25, budget: 1e6, achat: 'direct', vente: 'offre' });
  pres(c.cout, 380); /* 100 à 2, puis 60 à 3 */ pres(c.volume, 1000 / 160);
});
test('Wheat Minion 1 à 11 : quantités de blé recomptées à la main depuis les recettes', () => {
  let ble = 0;
  for (let t = 1; t < 12; t++) for (const [k, q] of Object.entries(J.recettes[`WHEAT_GENERATOR_${t}`][0].i)) ble += k === 'WHEAT' ? q : k === 'ENCHANTED_WHEAT' ? q * J.recettes.ENCHANTED_WHEAT[0].i.WHEAT : 0;
  const r = Calc.minion({ P: PRIX.p, J, mode: 'direct', craft: true }, 'WHEAT', 0, 11, 1);
  assert.equal(r.bruts[0].id, 'WHEAT'); assert.equal(r.bruts[0].q, ble); assert.ok(ble > 0 && r.total > 0);
});
test('tous les minions se calculent sans valeur invalide', () => {
  for (const m in J.minions) for (const mode of ['direct', 'ordre']) {
    const r = Calc.minion({ P: PRIX.p, J, mode, craft: true }, m, 0, 11, 25);
    assert.ok(isFinite(r.total) && r.total > 0, m);
    for (const x of [...r.liste, ...r.bruts]) assert.ok(J.noms[x.id] && x.q > 0, `${m} ${x.id}`);
  }
});
test('la tournée visite chaque fairy soul une fois', () => {
  for (const i of FAIRY.iles) {
    const t = Calc.tournee(i.souls, i.souls[0]);
    assert.equal(new Set(t.map(String)).size, i.souls.length, i.nom);
  }
});

const O = { taxe: 1.25, budget: 1e9, achat: 'direct', vente: 'offre', niveau: 1 };
test("taxes de l'hôtel des ventes", () => {
  pres(Calc.netHdv(500000), 495000); // 1 % sous 10 M, rien à l'encaissement sous 1 M
  pres(Calc.netHdv(1005000), 1005000 * 0.99 - 5000); // la taxe ne fait pas passer sous 1 M
  pres(Calc.netHdv(5e7), 5e7 * 0.97); pres(Calc.netHdv(2e8), 2e8 * 0.965);
});
test('Kat : coins remisés selon le niveau, gain après taxes', () => {
  const M = { P: {}, H: { 'X;3': [1e6, 1e6, 5, 5, 'X'], 'X;4': [4e6, 4e6, 5, 5, 'X'] }, pnj: {} }, [f] = Calc.flipsKat(M, { 'X;4': ['X;3', 1e6, 7200, {}] }, { ...O, niveau: 100 });
  pres(f.cout, 1.7e6); pres(f.gain, 4e6 * 0.98 - 1.7e6); assert.equal(f.unites, 1);
});
test('livres : le niveau de départ le plus rentable, en puissances de 2', () => {
  const v = [1e5, 1e5], [f] = Calc.flipsLivres({ ENCHANTMENT_Z_1: [10, 9, ...v], ENCHANTMENT_Z_2: [30, 29, ...v], ENCHANTMENT_Z_3: [100, 90, ...v] }, { Z: 3 }, O).filter(f => f.id.endsWith('3'));
  pres(f.cout, 40); assert.deepEqual([f.ing[0].id, f.ing[0].q], ['ENCHANTMENT_Z_1', 4]);
});
test('PNJ : 640 par jour, et 500 M par jour dans l\'autre sens', () => {
  const P = { A: [100, 90, 1e7, 1e7] };
  assert.equal(Calc.flipsPnj({ P, H: {}, pnj: {} }, [['A', 2, { SKYBLOCK_COIN: 20 }, 'Bob']], O)[0].unites, 640);
  assert.ok(Calc.flipsPnjInverse({ P, H: {} }, { A: 1e6 }, { ...O, budget: 1e12 })[0].unites <= 500);
});
test('composteur au maximum : 63 Compost par heure, 108 000 de matière et 54 000 de carburant (chiffres du wiki)', () => {
  const r = Calc.composteur(PRIX.p, F, { ...O, vitesse: 25, multi: 25, reduction: 25 });
  pres(r.parHeure, 63); pres(r.qM * r.m.n, 108000); pres(r.qC * r.c.n, 54000);
});
test('fusion : exemples du wiki', () => {
  const { E, out } = Calc.preparerFusions(F.eclats, F.fusions), n = x => E.findIndex(e => e.n === x);
  const donne = (a, b) => out.flatMap((l, k) => l.filter(([i, j]) => (i === n(a) && j === n(b)) || (i === n(b) && j === n(a))).map(f => [E[k].n, f[2]]));
  assert.deepEqual(donne('Chameleon', 'Flaming Spider').map(x => x[0]).sort(), ['Kiwi', 'Sylvan', 'Zealot Bruiser']);
  assert.deepEqual(donne('Chameleon', 'Grizzly Bear'), []);
  assert.ok(donne('Troglobyte', 'Abyssal Lanternfish').some(x => x[0] === 'Quartzfang' && x[1] === 2));
  assert.ok(donne('Kraken', 'Kraken').some(x => x[0] === 'Daemon'));
  assert.equal(E[n('Mochibear')].s, 'Woodlouse');
  for (const [k, l] of out.entries()) for (const [i, j] of l) assert.ok(k !== i && k !== j);
});
test("hôtel des ventes : index, comparaison et annonces dominées", () => {
  const L = require('../assets/hdv.js'), a = (pu, e, n = 1) => ({ c: L.classer({ id: 'EPEE', ...e }), e: { id: 'EPEE', ...e }, n, pu, uuid: 'u' + pu, nom: 'Epée' });
  const r = L.indexer([a(1e6, {}), a(2e6, {}), a(2.1e6, {}), a(2.2e6, {}), a(3e6, { rarity_upgrades: 1, hot_potato_count: 10 }), a(5e6, { rarity_upgrades: 1 }), a(9e6, { gems: {} })]);
  assert.deepEqual(r.p.EPEE, [1e6, 1e6, 7, 4, 'Epée']);
  assert.deepEqual(r.f[0].slice(0, 5), ['EPEE', 1e6, 2e6, 'u1000000', 4]);
  assert.equal(r.a.length, 1); // le recombobulé à 5 M est battu par celui à 3 M, qui a en plus les livres
  assert.equal(L.classer({ id: 'EPEE', winning_bid: 5 }).variante, true);
  assert.ok(Object.keys(HDV.p).length > 1000 && HDV.e.maire);
  if (HDV.e.vote) for (const c of HDV.e.vote.candidats) for (const p of c[2]) assert.ok(Array.isArray(p) && p[1].length > 5, c[0]);
});
test('chaque méthode donne des résultats valides avec les vrais prix', () => {
  const M = { P: PRIX.p, H: HDV.p, pnj: J.pnj }, o = { ...O, H: HDV.p, slots: 5, rapide: 0, part: 20, duree: 24, vol: 0 }, R = { ...J, recettes: F.recettes };
  const tout = { kat: Calc.flipsKat(M, F.kat, o), craft: Calc.flipsCraft(PRIX.p, R, o), forge: Calc.flipsForge(PRIX.p, R, o), livres: Calc.flipsLivres(PRIX.p, F.livres, o), pnj: Calc.flipsPnj(M, F.boutiques, o), inverse: Calc.flipsPnjInverse(M, F.pnj, o), avance: Calc.flipsAvance(PRIX.p, o), fusion: Calc.flipsFusion(PRIX.p, Calc.preparerFusions(F.eclats, F.fusions), o), amelioration: Calc.flipsAmelioration(M, HDV.a, F.livres, o), hdv: Calc.flipsHdv(HDV.f, o) };
  for (const [k, l] of Object.entries(tout)) { assert.ok(l.length, k); for (const f of l) assert.ok(f.gain > 0 && isFinite(f.plafond) && f.cout > 0, `${k} ${f.id}`); }
  assert.ok(tout.amelioration.every(f => f.etapes.length));
});
test("craft en plusieurs étapes : ingrédient fabriqué si c'est moins cher, lots entiers, stock réel", () => {
  const v = [1e6, 1e6], P = { A: [1000, 900, ...v], B: [400, 300, ...v], C: [10, 9, ...v] }, R = { A: [{ q: 1, i: { B: 2 } }], B: [{ q: 4, i: { C: 5 } }] }, J2 = { recettes: R, pnj: {} };
  const f = e => Calc.flipsCraft(P, J2, { ...O, etages: e }).find(x => x.id === 'A');
  pres(f(false).cout, 800); pres(f(true).cout, 50); // 2 B demandés, un lot entier de 4 fabriqué
  assert.deepEqual(f(true).etages, [['B', 4]]); assert.deepEqual(f(true).ing.map(i => [i.id, i.q]), [['C', 5]]);
  P.C = [79, 70, ...v]; assert.deepEqual(f(true).etages, [['B', 4]]); // 395 contre 800
  const H = { D: [100, 100, 1, 1, 'D'] }, l = Calc.flipsCraft({ A: P.A }, { recettes: { A: [{ q: 1, i: { D: 2 } }] }, pnj: {} }, { ...O, H });
  assert.equal(l.length, 0); // une seule annonce, deux exemplaires demandés
});
test("détail d'un craft : quantité, choix d'acheter ou de fabriquer, liste regroupée", () => {
  const v = [1e6, 1e6], P = { A: [1000, 900, ...v], B: [400, 300, ...v], C: [10, 9, ...v] }, R = { recettes: { A: [{ q: 1, i: { B: 2, C: 1 } }], B: [{ q: 4, i: { C: 5 } }] }, pnj: {} };
  const a = Calc.arbre(P, R, 'A', 1, O), b = Calc.arbre(P, R, 'A', 1, { ...O, choix: { B: 'achat' } });
  pres(a.cout, 60); assert.deepEqual(a.liste.map(x => [x.id, x.n]), [['C', 6]]); pres(a.d.fils[0].achat, 800); pres(a.d.fils[0].craft, 50);
  pres(b.cout, 810); assert.equal(b.d.fils[0].fils, null); pres(b.gain, 999.9 * 0.9875 - 810);
  pres(Calc.arbre(P, R, 'A', 4, O).cout, 140); // 8 B = 2 lots de 5 C, plus 4 C
  assert.deepEqual(Calc.comparer(P, R, 'B', 4, O).map(x => x[0]), ['Fabrication', "Ordre d'achat au bazar", 'Achat immédiat au bazar']);
});
test('le détail et la carte donnent le même coût pour tous les crafts', () => {
  const R = { ...J, recettes: F.recettes }, o = { ...O, H: HDV.p, etages: true, budget: Infinity };
  for (const f of Calc.flipsCraft(PRIX.p, R, o)) { const a = Calc.arbre(PRIX.p, R, f.id, f.parCraft, o); assert.ok(Math.abs(a.cout / a.n - f.cout) < 1e-6 * f.cout, f.id); }
});
test('grilles de recette : chaque case renvoie à un ingrédient et les quantités tombent juste', () => {
  for (const [id, l] of Object.entries(F.recettes)) for (const r of l) if (!r.f) {
    const ids = Object.keys(r.i), somme = {}; assert.equal(r.g.length, 9, id);
    [...r.g].forEach((c, k) => { if (c !== '.') { const i = ids[c.charCodeAt(0) - 97]; somme[i] = (somme[i] || 0) + (r.n ? r.n[k] : r.i[i] / [...r.g].filter(x => x === c).length); } });
    assert.deepEqual(somme, r.i, id);
  }
});
test('historique : fichiers, éclaircissement et médiane', () => {
  assert.ok(Object.keys(PRIX.p).every(i => Calc.tranche(i) >= 0 && Calc.tranche(i) < 64));
  const H1 = 3600e3, fin = 1e12, t = Array.from({ length: 24 * 60 }, (_, i) => fin - (24 * 60 - 1 - i) * H1), g = Calc.eclaircir(t, fin);
  assert.equal(g.at(-1), t.length - 1); assert.ok(g.filter(i => fin - t[i] <= 14 * 864e5).length >= 336 && g.length <= 338 + 186);
  assert.equal(Calc.mediane([5, 1, 3]), 3); assert.equal(Calc.mediane([4, null, 2]), 3); assert.equal(Calc.mediane([]), null);
  require(`../data/historique/${Calc.tranche('EMERALD')}.js`);
  const x = window.HISTO[Calc.tranche('EMERALD')]; assert.ok(x.b.EMERALD[0].length === x.t.length && x.t.every((d, i) => !i || d > x.t[i - 1]));
});

test('Hôtel des ventes : signature, ventes de référence et estimation', () => {
  const L = require('../assets/hdv.js'), s = e => L.signer({ id: 'EPEE', ...e }).s;
  assert.equal(s({ modifier: 'spicy', enchantments: { sharpness: 5 } }), '');
  assert.equal(s({ upgrade_level: 5, enchantments: { ender_slayer: 6, ultimate_wise: 2, sharpness: 5 }, hot_potato_count: 10 }), 'ender_slayer6,ultimate_wise2,p10,e5');
  assert.equal(s({ champ_inconnu: 3 }), null);
  const pet = L.signer({ id: 'PET', petInfo: '{"heldItem":"PET_ITEM_X"}' }, '§7[Lvl 95] §6Chien');
  assert.equal(pet.s, 'n90,PET_ITEM_X');

  const V = { o: [], s: {} }, vente = (m, pu, sig = '') => ({ cle: 'EPEE', s: sig, pu, t: m * 6e4 });
  Calc.noterVentes(V, 1000 * 6e4, [vente(1000, 100e3), vente(1000, 110e3)]); Calc.noterVentes(V, 1000 * 6e4, [vente(1000, 1)]);
  assert.equal(V.s.EPEE.length, 2, 'une minute déjà lue ne compte pas deux fois');
  Calc.noterVentes(V, 1001 * 6e4, [vente(1001, 120e3), vente(1001, 130e3), vente(1001, 9e6, null)]);
  assert.equal(Calc.volumeVentes(V, 'EPEE'), 2 * 1440); assert.equal(Object.keys(V.s).length, 1);

  const x = (uuid, pu, plus = {}) => ({ uuid, cle: 'EPEE', s: '', pu, n: 1, bin: true, variante: false, ...plus });
  const un = (l, H, mode) => Calc.encheres(l, H, V, mode).find(f => f.uuid === 'a');
  const H = { EPEE: [105e3, 105e3, 9, 9] };
  assert.equal(un([x('a', 50e3)], H, 'auto').par, 'annonces', 'la référence la plus basse gagne');
  assert.equal(un([x('a', 50e3)], H, 'ventes').vente, 115e3);
  assert.equal(un([x('a', 50e3), x('b', 60e3)], H, 'auto').vente, 60e3 - 1, 'une autre annonce récente moins chère fixe le prix');
  assert.equal(un([x('a', 50e3), x('b', 50e3)], H, 'auto'), undefined, 'deux annonces au même prix : aucun gain');
  assert.equal(un([x('a', 50e3, { variante: true, s: null })], H, 'auto'), undefined, 'objet non comparable écarté');
  assert.equal(un([x('a', 50e3)], { EPEE: [105e3, 105e3, 2, 2] }, 'annonces'), undefined, 'trop peu d\'annonces');
  assert.equal(un([x('a', 50e3)], {}, 'auto').par, 'ventes');
  for (let m = 1002; m < 1040; m++) Calc.noterVentes(V, m * 6e4, [vente(m, 100e3)]);
  assert.equal(V.s.EPEE.length, 16); assert.equal(Calc.volumeVentes(V, 'EPEE'), 1440);
  Calc.elaguerVentes(V, (1040 + 8 * 1440) * 6e4); assert.deepEqual(V, { o: [], s: {} });
});

test('Élections : calendrier du jeu et effet d\'un mandat', () => {
  const d = s => Date.parse(s), k = Calc.calendrier(d('2026-12-25T17:25:00Z'));
  assert.deepEqual([k.annee, k.ouvert, k.precedente, k.ouverture, k.fermeture, k.suivante], [533, true, d('2026-12-21T15:15:00Z'), d('2026-12-22T22:15:00Z'), d('2026-12-26T19:15:00Z'), d('2026-12-28T02:15:00Z')]);
  const apres = Calc.calendrier(d('2026-12-26T19:16:00Z'));
  assert.equal(apres.annee, 534); assert.equal(apres.ouvert, false);
  const f = k.fermeture, l = [];
  for (let h = -24; h < 124; h++) l.push([f + h * 36e5, h < 0 ? 100 : 80]);
  assert.ok(Math.abs(Calc.effetMandat(l, 533) + 0.2) < 1e-9);
  assert.equal(Calc.effetMandat(l.slice(0, 60), 533), null, 'mandat incomplet');
});
test('Maires : chaque objet suivi a un prix', () => {
  const s = require('fs').readFileSync(require('path').join(__dirname, '../assets/flips-textes.js'), 'utf8'), e = new Function(s + ';return EFFETS')();
  for (const p in e) for (const i of e[p][2]) assert.ok(PRIX.p[i] || HDV.p[i], `${p} : ${i}`);
});
test('Gagner des coins : revente, minage, butins et sessions', () => {
  const compact = Calc.compacter({ BLOC: [{ q: 1, i: { GRAIN: 160 } }], TABLE: [{ q: 1, i: { GRAIN: 2, BOIS: 1 } }] });
  const M = { P: { GRAIN: [3, 1, 1e6, 1e6], BLOC: [500, 400, 1e6, 1e6], MORT: [500, 400, 5, 5] }, H: { EPEE: [2e6, 2e6, 5, 5], SEULE: [1e9, 1e9, 1, 1] }, pnj: { GRAIN: 2 }, compact }, r = { taxe: 0, ferme: 100, blocs: 10, vitesse: 3000, fortune: 100, pristine: 0, part: 0.5 };
  assert.deepEqual([Calc.valeur(M, 'GRAIN', r).pu, Calc.valeur(M, 'GRAIN', r).forme], [2.5, 'BLOC']);
  assert.equal(Calc.valeur(M, 'SEULE', r), null, 'un seul exemplaire ne fait pas un prix');
  assert.equal(Calc.valeur(M, 'RIEN', r), null);
  assert.deepEqual([Calc.ticks(3000, 3000), Calc.ticks(30, 1500), Calc.ticks(30, 1801)], [30, 4, 1]);
  assert.equal(Calc.gainTache(M, { c: [['GRAIN', 1]] }, r, {}).heure, 36000 * 2 * 2.5);
  assert.equal(Calc.gainTache(M, { b: ['GRAIN', 4, 3000] }, r, {}).heure, 72000 / 30 * 0.5 * 8 * 2.5);
  const g = Calc.gainTache(M, { k: 'X', n: 10, h: 20 }, r, { X: [[['GRAIN', 8, 100], ['EPEE', 1, 0.5], ['RIEN', 1, 1]], ['FLOU']] });
  assert.ok(Math.abs(g.unite - (20 + Calc.netHdv(2e6) * 0.005 - 10)) < 1e-6); assert.equal(g.heure, g.unite * 20); assert.ok(g.suppose);
  assert.deepEqual(g.sans, ['RIEN', 'FLOU']);
  assert.ok(Math.abs(Calc.gainTache(M, { k: 'X', h: 20 }, { ...r, magie: 100 }, { X: [[['EPEE', 1, 0.5]], []] }).unite - Calc.netHdv(2e6) * 0.01) < 1e-6, 'Magic Find');
  assert.equal(Calc.gainTache(M, { k: 'X', h: 100 }, r, { X: [[['EPEE', 1, 100]], []] }).heure, 2 * Calc.netHdv(2e6), 'deux ventes par heure');
  assert.deepEqual(Calc.compacter({ LINGOT: [{ q: 1, f: 600, i: { GRAIN: 9 } }] }), {}, 'pas de forge');
  assert.equal(Calc.gainTache(M, { o: 'GRAIN' }, r, {}).heure, null, 'sans rythme, pas de gain par heure');
  // Frais d'achat, coins directs, butin sans Magic Find, table incomplète.
  const clef = { k: 'X', h: 10, n: 1, v: 6, a: [[['ABSENT', 'GRAIN'], 2]] }, coffre = { X: [[['GRAIN', 1, 50, 1]], []] }, k = Calc.gainTache(M, clef, { ...r, magie: 400 }, coffre);
  assert.ok(Math.abs(k.unite - (2.5 * 0.5 + 6 - 1 - 2 * M.P.GRAIN[0])) < 1e-9, 'frais et coins directs');
  assert.equal(Calc.gainTache(M, { ...clef, a: [[['ABSENT'], 1]] }, r, coffre).heure, null, 'objet à acheter sans prix');
  assert.equal(Calc.gainTache(M, { ...clef, i: true }, r, coffre).unite, null, 'butin incomplet');
  assert.equal(Calc.gainTache(M, {}, r, {}), null);
  assert.equal(Calc.gainMesure(M, { min: 30, coins: 100, objets: [['GRAIN', 100]] }, r).heure, 700);
});
test('Gagner des coins : tâches et butins cohérents', () => {
  require('../data/taches.js'); require('../data/butins.js');
  assert.equal(new Set(window.TACHES.map(t => t.id)).size, window.TACHES.length);
  for (const t of window.TACHES) if (t.k) assert.ok(window.BUTINS.b[t.k], t.k);
});
test('à fabriquer avant : un ingrédient vient toujours avant ce qui en a besoin, quantités justes', () => {
  const v = [1e6, 1e6], P = { A: [1e6, 9e5, ...v], B: [400, 300, ...v], C: [90, 80, ...v], D: [1, 1, ...v] }, R = { A: [{ q: 1, i: { B: 2, C: 5 } }], B: [{ q: 1, i: { C: 3 } }], C: [{ q: 4, i: { D: 8 } }] };
  const l = d => Calc.avant(d).map(e => [e.id, e.k, e.i]), r = Calc.arbre(P, { recettes: R, pnj: {} }, 'A', 1, { ...O, H: {}, achat: 'direct', choix: {} });
  assert.deepEqual(l(r.d), [['C', 16, { D: 32 }], ['B', 2, { C: 6 }]]);
  let n = 0; for (const id of Object.keys(F.recettes)) { const x = Calc.arbre(PRIX.p, { ...J, recettes: F.recettes }, id, 1, { ...O, H: HDV.p, achat: 'direct', choix: {} }); if (!x) continue; n++; const e = Calc.avant(x.d), rang = new Map(e.map((y, k) => [y.id, k])); e.forEach((y, k) => { for (const i of Object.keys(y.i)) assert.ok(!(rang.get(i) >= k), `${id} : ${i} après ${y.id}`); }); }
  assert.ok(n > 500);
});
test('vente immédiate en gros : le carnet des ordres est descendu, la taxe retirée', () => {
  const V = { X: [12, 10, 0, 0, [], [], [[100, 10], [50, 8], [50, 4]]] };
  // À la main : 100 x 10 + 50 x 8 = 1 400 ; moyenne 9,333… ; 1 400 x 0,99 = 1 386.
  const r = Calc.vendre(V, 'X', 150, 1);
  pres(r.brut, 1400); pres(r.net, 1386); pres(r.moyen, 1400 / 150); pres(r.baisse, 1 - 1400 / 1500); assert.equal(r.profond, true);
  pres(Calc.vendre(V, 'X', 200, 0).net, 1600);
});
test('vente immédiate : carnet trop court, rien n’est extrapolé', () => {
  const V = { X: [12, 10, 0, 0, [], [], [[100, 10], [50, 8]]] };
  assert.deepEqual(Calc.vendre(V, 'X', 151, 1), { profond: false, visible: 150, brut: null, net: null, moyen: null, baisse: null });
});
test('vente immédiate : prix ou quantité inconnus donnent null, jamais 0', () => {
  const V = { VIDE: [12, null, 0, 0, [], [], []], VIEUX: [12, 10, 0, 0, [], []], X: [12, 10, 0, 0, [], [], [[100, 10]]] };
  for (const id of ['VIDE', 'VIEUX', 'ABSENT']) assert.equal(Calc.vendre(V, id, 10, 1), null, id);
  for (const q of [0, -5, NaN, null, undefined, Infinity, '10']) assert.equal(Calc.vendre(V, 'X', q, 1), null, String(q));
});
test('lecture de l’API : le carnet des ordres d’achat est gardé en plus, le reste ne bouge pas', () => {
  const { p } = Calc.lirePrix({ lastUpdated: 5, products: { X: { buy_summary: [{ amount: 3, pricePerUnit: 12, orders: 1 }], sell_summary: [{ amount: 4, pricePerUnit: 10, orders: 2 }], quick_status: { buyMovingWeek: 7, sellMovingWeek: 8, buyVolume: 3, sellVolume: 4, buyOrders: 1, sellOrders: 2 } } } });
  assert.deepEqual(p.X, [12, 10, 7, 8, [[3, 12]], [3, 4, 1, 2], [[4, 10]]]);
});
