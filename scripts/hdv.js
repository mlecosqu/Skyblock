// Relève l'hôtel des ventes, les ventes récentes et l'élection en cours dans data/hdv.js (relevé de secours daté).
//   node scripts/hdv.js [minutes de ventes récentes à suivre, 1 par défaut]
const fs = require('fs'), path = require('path'), L = require('../assets/hdv.js'), minutes = +process.argv[2] || 1;
(async () => {
  const r = await L.lire((n, t) => { if (n % 10 === 0 || n === t) console.log(`page ${n}/${t}`); });
  const vus = new Map(r.v.map(v => [v.join(), v]));
  for (let k = 1; k < minutes; k++) { await new Promise(s => setTimeout(s, 60000)); for (const v of await L.ventes()) vus.set(v.join(), v); }
  const e = await (await fetch('https://api.hypixel.net/v2/resources/skyblock/election')).json(), j = L.rapport(r, [...vus.values()], e);
  fs.writeFileSync(path.join(__dirname, '..', 'data', 'hdv.js'), '// Généré par scripts/hdv.js, ne pas modifier à la main.\nwindow.HDV=' + JSON.stringify(j) + ';\n');
  console.log(Object.keys(j.p).length, 'objets,', j.f.length, 'annonces basses,', j.a.length, 'annonces améliorées,', j.v.length, 'ventes');
})();
