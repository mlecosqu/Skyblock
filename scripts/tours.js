// Range dans data/marches.js (champ « o ») l'ordre de visite des fairy souls de chaque île, donné par Calc.tourneeAPied : la page n'a plus à le recalculer.
// Lancé par scripts/chemins.py. À relancer si Calc.tourneeAPied change (tests/tournee.test.js le vérifie).
const fs = require('fs'), path = require('path'), Calc = require('../assets/calc.js'), u = path.join(__dirname, '..', 'data', 'marches.js'), s = fs.readFileSync(u, 'utf8'), w = {};
global.window = w; require('../data/fairy.js'); new Function('window', s)(w);
for (const i of w.FAIRY.iles) { const M = w.MARCHES[i.id]; delete M.o; M.o = Calc.tourneeAPied(M, i.souls.map((_, k) => k)).l.map(x => x.j); }
fs.writeFileSync(u, `${s.split('\n')[0]}\nwindow.MARCHES=${JSON.stringify(w.MARCHES)};\n`);
