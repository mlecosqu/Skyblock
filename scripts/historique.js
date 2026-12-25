// Ajoute un relevé à l'historique des prix : bazar (achat et vente immédiats) à chaque passage, hôtel des ventes (annonce nue la moins chère) une fois par heure.
//   node scripts/historique.js [dossier, data/historique par défaut] [anciens prix.js ou hdv.js à reprendre…]
// À chaque passage, trois lectures des ventes conclues, à une minute d'écart, vont dans ventes.js (prix de référence de l'outil Hôtel des ventes).
// Le relevé complet de l'heure va dans hdv.js, même format que data/hdv.js.
// 64 fichiers window.HISTO[n] = { t: [dates du bazar], b: { id: [[achats], [ventes]] }, th: [dates de l'hôtel des ventes], h: { id: [annonces] }, m: [[date, maire]] }.
const fs = require('fs'), path = require('path'), C = require('../assets/calc.js'), L = require('../assets/hdv.js');
const dossier = path.resolve(process.argv[2] || path.join(__dirname, '..', 'data', 'historique')), anciens = process.argv.slice(3), API = 'https://api.hypixel.net/v2/';
const court = x => Number.isFinite(x) ? +x.toPrecision(4) : null, lire = async u => { const r = await fetch(API + u); if (!r.ok) throw new Error(`${u} : ${r.status}`); return r.json(); };
const ecrire = (f, nom, v) => fs.writeFileSync(path.join(dossier, f + '.js'), `// Généré par scripts/historique.js, ne pas modifier à la main.\n${nom}=${JSON.stringify(v)};\n`);
const charger = k => { const f = path.join(dossier, k + '.js'); if (fs.existsSync(f)) new Function('window', fs.readFileSync(f, 'utf8'))(window); if (k === 'ventes') return window.VENTES || { o: [], s: {} }; if (k === 'elections') return window.ELECTIONS || {}; return window.HISTO[k] || { t: [], b: {}, th: [], h: {}, m: [] }; };
// Ajoute les valeurs d'une date à des séries { id: [colonnes] }, puis trie et espace les vieux points.
function ajouter(t, series, releves, k, largeur, valeur) {
  for (const r of releves) {
    if (t.includes(r.t)) continue;
    for (const id in r.v) if (C.tranche(id) === k) series[id] ||= Array.from({ length: largeur }, () => Array(t.length).fill(null));
    t.push(r.t);
    for (const id in series) series[id].forEach((c, i) => c.push(court(valeur(r.v[id], i))));
  }
  const ordre = t.map((_, i) => i).sort((a, b) => t[a] - t[b]), garde = t.length ? C.eclaircir(ordre.map(i => t[i]), Math.max(...t)).map(i => ordre[i]) : [], prendre = l => garde.map(i => l[i]);
  // Un objet disparu depuis longtemps n'a plus aucune valeur : il est retiré.
  return [prendre(t), Object.fromEntries(Object.entries(series).map(([id, c]) => [id, c.map(prendre)]).filter(([, c]) => c.some(l => l.some(x => x !== null))))];
}
(async () => {
  global.window = { HISTO: {} };
  const bazar = [], ventes = [], maires = [];
  if (anciens.length) for (const f of anciens) {
    require(path.resolve(f)); const { PRIX, HDV } = window;
    if (PRIX) bazar.push({ t: PRIX.t, v: PRIX.p }); else { ventes.push({ t: HDV.t, v: HDV.p }); if (HDV.e) maires.push([HDV.t, HDV.e.maire]); }
    window.PRIX = window.HDV = undefined;
  } else {
    const heure = Date.now() - (charger(0).th.at(-1) || 0) > 55 * 60e3;
    const [b, h, e] = await Promise.all([lire('skyblock/bazaar'), heure && L.lire(), heure && lire('resources/skyblock/election')]);
    bazar.push({ t: b.lastUpdated, v: C.lirePrix(b).p });
    const V = charger('ventes'), lues = [];
    for (let i = 0; i < 3; i++) { if (i) await new Promise(s => setTimeout(s, 61e3)); const f = await L.finies(); lues.push(...L.enBref(f)); C.noterVentes(V, f.t, f.l); }
    fs.mkdirSync(dossier, { recursive: true });
    C.elaguerVentes(V, Date.now());
    ecrire('ventes', 'window.VENTES', V);
    console.log(`Ventes : ${V.o.length} minutes observées, ${Object.keys(V.s).length} sortes d'objets.`);
    // Résultat de chaque élection : { année: { m: maire, min: ministre, c: [[candidat, votes], …] } }.
    if (heure) { const E = charger('elections'), x = e.mayor; E[x.election.year] = { m: x.name, min: x.minister?.name || null, c: x.election.candidates.map(y => [y.name, y.votes || 0]) }; ecrire('elections', 'window.ELECTIONS', E); }
    if (heure) ecrire('hdv', 'window.HDV', L.rapport(h, lues, e));
    if (heure) { ventes.push({ t: h.t, v: Object.fromEntries(Object.entries(h.p).filter(([id]) => !b.products[id])) }); maires.push([h.t, e.mayor.name]); }
  }
  fs.mkdirSync(dossier, { recursive: true });
  for (let k = 0; k < 64; k++) {
    const x = charger(k);
    for (const m of maires) if (x.m.at(-1)?.[1] !== m[1]) x.m.push(m);
    const [t, b] = ajouter(x.t, x.b, bazar, k, 2, (v, i) => v?.[i]);
    const [th, h] = ajouter(x.th, Object.fromEntries(Object.entries(x.h).map(([i, l]) => [i, [l]])), ventes, k, 1, v => v?.[1]);
    fs.writeFileSync(path.join(dossier, k + '.js'), `// Généré par scripts/historique.js, ne pas modifier à la main.\n(window.HISTO||={})[${k}]=${JSON.stringify({ t, b, th, h: Object.fromEntries(Object.entries(h).map(([i, c]) => [i, c[0]])), m: x.m })};\n`);
    if (!k) console.log(`Bazar : ${t.length} relevés, le dernier du ${new Date(t.at(-1)).toISOString()}. Hôtel des ventes : ${th.length}.`);
  }
  // Meilleurs flips pour l'accueil. Un échec ici ne doit pas perdre le relevé des prix.
  if (!anciens.length) try {
    if (!window.HDV) new Function('window', fs.readFileSync(path.join(dossier, 'hdv.js'), 'utf8'))(window);
    const b = bazar[0], avant = {}, veille = b.t - 864e5;
    for (const x of Object.values(window.HISTO)) { const i = x.t.reduce((m, t, n) => Math.abs(t - veille) < Math.abs(x.t[m] - veille) ? n : m, 0); for (const [id, [a, v]] of Object.entries(x.b)) if (a[i] && v[i]) avant[id] = (a[i] + v[i]) / 2; }
    ecrire('accueil', 'window.MEILLEURS', require('./meilleurs.js')({ t: b.t, P: b.v, H: window.HDV.p, V: window.VENTES, avant }));
  } catch (e) { console.log('Meilleurs flips non calculés :', e.message); }
})();
