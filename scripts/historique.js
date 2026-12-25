// Ajoute un relevé à l'historique des prix : bazar (achat et vente immédiats) et hôtel des ventes (annonce nue la moins chère).
//   node scripts/historique.js [dossier, data/historique par défaut] [anciens prix.js ou hdv.js à reprendre…]
// 64 fichiers window.HISTO[n] = { t: [dates], m: [[date, maire]], b: { id: [[achats], [ventes]] }, h: { id: [annonces] } }.
const fs = require('fs'), path = require('path'), C = require('../assets/calc.js'), L = require('../assets/hdv.js');
const dossier = path.resolve(process.argv[2] || path.join(__dirname, '..', 'data', 'historique')), anciens = process.argv.slice(3), API = 'https://api.hypixel.net/v2/';
const court = x => Number.isFinite(x) ? +x.toPrecision(4) : null, lire = async u => { const r = await fetch(API + u); if (!r.ok) throw new Error(`${u} : ${r.status}`); return r.json(); };
(async () => {
  global.window = {};
  let releves = [];
  for (const f of anciens) { require(path.resolve(f)); const { PRIX, HDV } = window; releves.push(PRIX ? { t: PRIX.t, b: PRIX.p } : { t: HDV.t, h: HDV.p, m: HDV.e?.maire }); window.PRIX = window.HDV = undefined; }
  if (!anciens.length) {
    const [bazar, hdv, e] = await Promise.all([lire('skyblock/bazaar'), L.lire(), lire('resources/skyblock/election')]);
    releves = [{ t: bazar.lastUpdated, b: C.lirePrix(bazar).p, h: hdv.p, m: e.mayor.name }];
  }
  fs.mkdirSync(dossier, { recursive: true });
  window.HISTO = {};
  for (let k = 0; k < 64; k++) {
    const f = path.join(dossier, k + '.js');
    if (fs.existsSync(f)) new Function('window', fs.readFileSync(f, 'utf8'))(window);
    let x = window.HISTO[k] || { t: [], m: [], b: {}, h: {} };
    for (const r of releves) {
      if (x.t.includes(r.t)) continue;
      const n = x.t.length, vide = () => Array(n).fill(null);
      for (const id in r.b) if (C.tranche(id) === k) x.b[id] ||= [vide(), vide()];
      for (const id in r.h) if (C.tranche(id) === k && !r.b?.[id]) x.h[id] ||= vide();
      x.t.push(r.t);
      for (const id in x.b) { x.b[id][0].push(court(r.b?.[id]?.[0])); x.b[id][1].push(court(r.b?.[id]?.[1])); }
      for (const id in x.h) x.h[id].push(court(r.h?.[id]?.[1]));
      if (r.m && x.m.at(-1)?.[1] !== r.m) x.m.push([r.t, r.m]);
    }
    const ordre = x.t.map((_, i) => i).sort((a, b) => x.t[a] - x.t[b]), garde = C.eclaircir(ordre.map(i => x.t[i]), Math.max(...x.t)).map(i => ordre[i]), prendre = l => garde.map(i => l[i]);
    x = { t: prendre(x.t), m: x.m, b: Object.fromEntries(Object.entries(x.b).map(([i, [a, v]]) => [i, [prendre(a), prendre(v)]])), h: Object.fromEntries(Object.entries(x.h).map(([i, l]) => [i, prendre(l)])) };
    fs.writeFileSync(f, `// Généré par scripts/historique.js, ne pas modifier à la main.\n(window.HISTO||={})[${k}]=${JSON.stringify(x)};\n`);
    if (!k) console.log(x.t.length, 'relevés, le dernier du', new Date(x.t.at(-1)).toISOString());
  }
})();
