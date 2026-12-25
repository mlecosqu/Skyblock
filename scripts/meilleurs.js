// Meilleurs flips du moment pour l'accueil, calculés par scripts/historique.js : quelques lignes au lieu de charger toutes les données sur l'accueil.
// Même calcul que flips.html#budget (assets/flips-calc.js), réglages de départ, seulement les flips jugés fiables.
const fs = require('fs'), path = require('path'), C = require('../assets/calc.js'), I = require('../assets/icones.js'), F = require('../assets/flips-calc.js');
module.exports = function meilleurs({ t, P, H, V, avant }) {
  const w = {};
  for (const f of ['jeu', 'flips', 'icones']) new Function('window', fs.readFileSync(path.join(__dirname, '..', 'data', f + '.js'), 'utf8'))(w);
  const J = w.JEU, D = w.FLIPS, M = { P, H, pnj: J.pnj }, R = { ...J, recettes: D.recettes }, o = { budget: Infinity, H, etages: true, taxe: 1.25, achat: 'direct', vente: 'offre', niveau: 1, slots: 2, rapide: 0 };
  const listes = { bazar: C.flipsBazar(P, o), craft: C.flipsCraft(P, R, o), forge: C.flipsForge(P, R, o), kat: C.flipsKat(M, D.kat, o), pnj: C.flipsPnj(M, D.boutiques, o), inverse: C.flipsPnjInverse(M, D.pnj, o), livres: C.flipsLivres(P, D.livres, o), fusion: C.flipsFusion(P, C.preparerFusions(D.eclats, D.fusions), o) };
  const nom = i => (J.noms[i] || D.noms[i] || H[i]?.[4] || i.replace(/_/g, ' ').toLowerCase()).replace(/^[^\x20-\x7e]+ +/, '').replace(/^Shard (.+)$/, 'Éclat de $1').trim();
  const lire = (o, i) => Object.keys(o).find(k => `,${o[k]},`.includes(`,${i},`)), icone = i => I.spec(i, w.APPARENCES, /;\d$/.test(i) ? Object.keys(I.raretes)[+i.at(-1)] : lire(D.rangs, i) || { C: 'COMMON', U: 'UNCOMMON', R: 'RARE', E: 'EPIC', L: 'LEGENDARY' }[D.eclats.find(e => e.b === i)?.id[0]], lire(D.cats, i));
  return { t, l: Object.fromEntries([1e6, 1e7, 1e8].map(b => [b, F.classer(listes, { ...o, budget: b, heures: 24, part: 0.2 }, { P, H, V, avant }).l.filter(x => x.s.niveau === 'bon').slice(0, 5).map(x => [x.id, nom(x.id), x.m, Math.round(x.gain), Math.round(x.mise), x.n, icone(x.id)])])) };
};
