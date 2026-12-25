// Relève l'hôtel des ventes, les ventes récentes et l'élection en cours dans data/hdv.js (relevé de secours daté).
//   node scripts/hdv.js [minutes de ventes récentes à suivre, 1 par défaut]
const fs = require('fs'), path = require('path'), L = require('../assets/hdv.js'), minutes = +process.argv[2] || 1;
(async () => {
  const r = await L.lire((n, t) => { if (n % 10 === 0 || n === t) console.log(`page ${n}/${t}`); });
  const vus = new Map(r.v.map(v => [v.join(), v]));
  for (let k = 1; k < minutes; k++) { await new Promise(s => setTimeout(s, 60000)); for (const v of await L.ventes()) vus.set(v.join(), v); }
  // Ventes utiles seulement : payées moins cher que l'annonce nue la moins chère.
  r.v = [...vus.values()].filter(v => r.p[v[0]]?.[1] > v[1] && r.p[v[0]][3] >= 3).sort((a, b) => b[2] - a[2]).slice(0, 300);
  const e = await (await fetch('https://api.hypixel.net/v2/resources/skyblock/election')).json(), c = l => l.map(p => [p.name, p.description.replace(/§./g, '')]);
  r.e = { t: e.lastUpdated, maire: e.mayor.name, perks: c(e.mayor.perks), ministre: e.mayor.minister && [e.mayor.minister.name, ...c([e.mayor.minister.perk])], vote: e.current && { annee: e.current.year, candidats: e.current.candidates.map(x => [x.name, x.votes || 0, c(x.perks)]) } };
  for (const k in r.p) r.p[k] = r.p[k].map(x => typeof x === 'number' ? Math.round(x * 10) / 10 : x);
  fs.writeFileSync(path.join(__dirname, '..', 'data', 'hdv.js'), '// Généré par scripts/hdv.js, ne pas modifier à la main.\nwindow.HDV=' + JSON.stringify(r) + ';\n');
  console.log(Object.keys(r.p).length, 'objets,', r.f.length, 'annonces basses,', r.a.length, 'annonces améliorées,', r.v.length, 'ventes');
})();
