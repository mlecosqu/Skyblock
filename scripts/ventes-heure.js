// Archive des ventes immédiates du bazar : combien d'exemplaires de chaque objet les joueurs vendent, heure par heure.
//   node scripts/ventes-heure.js [dossier, data/historique par défaut]
// L'API ne donne qu'un total des sept derniers jours (sellMovingWeek). Mesuré toutes les 20 secondes le 30 décembre 2026 : il monte à chaque vente, et les ventes
// d'il y a sept jours en sont retirées d'un bloc, une fois par objet, entre les minutes 54 et 59. Ventes de l'heure = hausse du total + bloc retiré.
// Il faut donc voir ce retrait : la tâche doit démarrer entre les minutes 30 et 53. Sinon, l'heure n'est pas comptée, jamais estimée.
// Écrit archive-ventes.js { base: dernier relevé, l: [[début, fin]], v: { id: [vendus] }, jours: { date: { h: heures comptées, v: { id: vendus } } } } (heures gardées 14 jours, jours gardés un an)
// et ventes-heure.js { l, v, p: { id: [prix de vente immédiate à la fin de l'heure] } }, lu par flips.html#ventes : 24 heures, ressources farmables.
const fs = require('fs'), path = require('path'), MIN = 6e4, JOUR = 864e5;

// Moment à observer [début, fin], ou null si la tâche démarre trop tôt ou trop tard pour voir le retrait en entier.
function fenetre(t) {
  const h = Math.floor(t / 36e5) * 36e5, m = (t - h) / MIN;
  return m < 30 || m >= 54 ? null : [Math.max(t, h + 51 * MIN), h + 61 * MIN];
}
// base : { t, s: { id: total } }, dernier relevé de l'heure d'avant. releves : [[t, { id: total }]] pendant le retrait. min : nombre d'objets qui doivent baisser pour que le retrait soit reconnu.
function compter(base, releves, min = 200) {
  const [t, fin] = releves.at(-1) || [];
  if (!base || !fin || t - base.t < 45 * MIN || t - base.t > 75 * MIN) return null;
  const v = {}; let baisses = 0;
  for (const id in fin) {
    const l = releves.map(r => r[1][id]);
    if (!Number.isFinite(base.s[id]) || !l.every(Number.isFinite) || l[0] < base.s[id]) { v[id] = null; continue; }
    let retire = 0; for (let i = 1; i < l.length; i++) retire += Math.max(0, l[i - 1] - l[i]);
    if (retire) baisses++;
    v[id] = l.at(-1) - base.s[id] + retire;
  }
  return baisses < min ? null : { a: base.t, b: t, v };
}
// Ajoute une heure à l'archive X.
function ranger(X, { a, b, v }) {
  const n = X.l.length; X.l.push([a, b]);
  for (const id in v) X.v[id] ||= Array(n).fill(null);
  for (const id in X.v) X.v[id].push(v[id] ?? null);
  const j = X.jours[new Date(a).toISOString().slice(0, 10)] ||= { h: 0, v: {} }; j.h++;
  for (const id in v) if (v[id]) j.v[id] = (j.v[id] || 0) + v[id];
  const vieux = X.l.filter(x => x[1] < b - 14 * JOUR).length;
  if (vieux) { X.l.splice(0, vieux); for (const id in X.v) { X.v[id].splice(0, vieux); if (X.v[id].every(x => x === null)) delete X.v[id]; } }
  const limite = new Date(b - 366 * JOUR).toISOString().slice(0, 10); for (const d in X.jours) if (d < limite) delete X.jours[d];
}
// Fichier de la page, après ranger. avant : le fichier précédent, pour les prix des heures passées. prix : { id: vente immédiate }.
function page(avant, X, prix, familles, max = 24) {
  const l = X.l.slice(-max), v = {}, p = {}, ici = new Map((avant?.l || []).map((x, i) => [x[1], i]));
  for (const id in familles) if (X.v[id]) {
    v[id] = X.v[id].slice(-max);
    p[id] = l.map((x, i) => i === l.length - 1 ? Number.isFinite(prix[id]) ? +prix[id].toPrecision(5) : null : avant?.p[id]?.[ici.get(x[1])] ?? null);
  }
  return { l, v, p };
}
module.exports = { fenetre, compter, ranger, page };

if (require.main === module) (async () => {
  const dossier = path.resolve(process.argv[2] || path.join(__dirname, '..', 'data', 'historique')), f = fenetre(Date.now()), attendre = t => new Promise(s => setTimeout(s, Math.max(0, t - Date.now())));
  if (!f) return console.log("Ventes de l'heure : démarrage hors des minutes 30 à 53, rien à compter.");
  global.window = {}; const chemin = n => path.join(dossier, n + '.js');
  const charger = (n, nom, d) => { if (fs.existsSync(chemin(n))) new Function('window', fs.readFileSync(chemin(n), 'utf8'))(window); return window[nom] || d; };
  const ecrire = (n, nom, v) => fs.writeFileSync(chemin(n), `// Généré par scripts/ventes-heure.js, ne pas modifier à la main.\nwindow.${nom}=${JSON.stringify(v)};\n`);
  const X = charger('archive-ventes', 'ARCHIVE_VENTES', { base: null, l: [], v: {}, jours: {} }), avant = charger('ventes-heure', 'VENTES_HEURE', null), releves = []; let prix = {};
  await attendre(f[0]);
  for (;;) {
    const debut = Date.now();
    try {
      const r = await fetch('https://api.hypixel.net/v2/skyblock/bazaar', { signal: AbortSignal.timeout(20e3) }); if (!r.ok) throw new Error(r.status); const j = await r.json(), l = Object.entries(j.products);
      if (j.lastUpdated > (releves.at(-1)?.[0] || 0)) { releves.push([j.lastUpdated, Object.fromEntries(l.map(([i, x]) => [i, x.quick_status.sellMovingWeek]))]); prix = Object.fromEntries(l.map(([i, x]) => [i, x.sell_summary[0]?.pricePerUnit])); }
    } catch (e) { console.log('Relevé manqué :', e.message); }
    if (debut >= f[1]) break;
    await attendre(Math.min(debut + 30e3, f[1]));
  }
  // Un trou dans les relevés cacherait une partie du retrait.
  const suite = releves.length > 1 && releves.at(-1)[0] >= f[1] - 2 * MIN && releves[0][0] <= f[0] + MIN;
  const r = suite ? compter(X.base, releves) : null;
  if (suite) X.base = { t: releves.at(-1)[0], s: releves.at(-1)[1] };
  fs.mkdirSync(dossier, { recursive: true });
  if (r) {
    for (const n of ['ressources', 'flips']) require(`../data/${n}.js`);
    ranger(X, r); ecrire('ventes-heure', 'VENTES_HEURE', page(avant, X, prix, require('../assets/flips-calc.js').farmables(window.RESSOURCES, window.FLIPS.recettes, Object.fromEntries(Object.keys(prix).map(i => [i, 1])))));
  }
  if (suite) ecrire('archive-ventes', 'ARCHIVE_VENTES', X);
  console.log(r ? `Ventes de l'heure comptées : ${Object.values(r.v).filter(x => x).length} objets, ${X.l.length} heures gardées.` : suite ? "Première base enregistrée, ou heure d'avant manquante : rien à compter cette fois." : 'Relevés incomplets : heure non comptée.');
})();
