// Écrit data/types.js : type du jeu des créatures dont le nom seul ne dit pas la forme (assets/figures.js). À relancer après scripts/monstres.py ou scripts/bestiaire.py : node scripts/types.js
global.window = global;
const F = require('../assets/figures.js'), R = '../data/'; for (const f of ['bestiaire', 'monstres', 'etages', 'slayers']) require(R + f + '.js');
const noms = new Set([...BESTIAIRE.f.map(x => x[0]), ...Object.values(ETAGES).map(e => e.b), ...SLAYERS.l.map(s => s.nom)]), t = {};
for (const n of noms) { const g = MONSTRES.m[n]?.t; if (n && g && !F.decrire(n) && F.decrire(n, g)) t[n] = g; }
require('fs').writeFileSync(require('path').join(__dirname, '../data/types.js'), `// Généré par scripts/types.js, ne pas modifier à la main.\nwindow.TYPES=${JSON.stringify(t)};\n`);
console.log(Object.keys(t).length + ' types');
