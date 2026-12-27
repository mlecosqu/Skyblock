// Décor du site selon la date (demande de Moran, 27 décembre 2026) : quatre saisons, plus Halloween, Noël et Pâques. Chargé dans <head>, avant la feuille de style, pour que la page s'affiche tout de suite avec les bonnes couleurs.
// Les couleurs sont dans style.css (:root[data-decor=…]). Dates : hémisphère nord, à l'heure de l'appareil. Choix du joueur : clé « carnet.decor » (auto, sans ou un décor).
{
  const DECORS = ['printemps', 'ete', 'automne', 'hiver', 'halloween', 'noel', 'paques'];
  // Dimanche de Pâques (calendrier grégorien, calcul de Meeus).
  const paques = a => { const g = a % 19, c = Math.floor(a / 100), e = a % 100, h = (19 * g + c - Math.floor(c / 4) - Math.floor((c - Math.floor((c + 8) / 25) + 1) / 3) + 15) % 30, l = (32 + 2 * (c % 4) + 2 * Math.floor(e / 4) - h - e % 4) % 7, m = Math.floor((g + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114; return new Date(a, Math.floor(n / 31) - 1, n % 31 + 1); };
  const du = d => {
    const j = (d.getMonth() + 1) * 100 + d.getDate(), ecart = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - paques(d.getFullYear())) / 864e5);
    if (j >= 1201 || j <= 102) return 'noel';
    if (j >= 1017 && j <= 1102) return 'halloween';
    if (ecart >= -9 && ecart <= 1) return 'paques';
    return j < 320 ? 'hiver' : j < 621 ? 'printemps' : j < 922 ? 'ete' : 'automne';
  };
  // Petits dessins originaux, un caractère par point : accrochés à la guirlande (g) et tombant du ciel de l'accueil (c).
  const S = {
    printemps: { fil: '#4f8f43', g: [['.p.', 'pyp', '.p.', '.v.'], ['.b.', 'byb', '.b.', '.v.']], c: ['pp', 'pq'], k: { p: '#f48fc0', q: '#d9659d', y: '#ffd84d', b: '#a98bf0', v: '#4f8f43' } },
    ete: { fil: '#8a6a3f', g: [['ooooo', 'ooooo', '.ooo.', '..o..'], ['ttttt', 'ttttt', '.ttt.', '..t..'], ['yyyyy', 'yyyyy', '.yyy.', '..y..']], c: ['.y.', 'yyy', '.y.'], k: { o: '#ff7b54', t: '#17a2a2', y: '#ffd21f' } },
    automne: { fil: '#6f4b2c', g: [['.r.', 'rrr', 'rnr', '.n.'], ['.o.', 'ooo', 'ono', '.n.'], ['.y.', 'yyy', 'yny', '.n.']], c: ['.o.', 'ooo', '.n.'], k: { r: '#c43d1e', o: '#ef8a2c', y: '#f3bd3f', n: '#7a4a20' } },
    hiver: { fil: '#a9cbe6', g: [['wwww', 'wiiw', '.ii.', '.i..'], ['www', '.i.', '.i.'], ['wwwww', 'wiiiw', '.wiw.', '..i..', '..i..']], c: ['.w.', 'www', '.w.'], k: { w: '#ffffff', i: '#8cc4ec' } },
    halloween: { fil: '#5b4a75', g: [['..v..', 'ooooo', 'ojojo', 'ooooo'], ['k...k', 'kkkkk', 'kkkkk', 'k.k.k']], c: ['k...k', 'kk.kk', '.kkk.', '..k..'], k: { o: '#f08a24', j: '#3a1a08', v: '#5a9a3c', k: '#6b4b9e' } },
    noel: { fil: '#2f6b3a', g: [['.n.', 'rrr', 'rrr', '.r.'], ['.n.', 'yyy', 'yyy', '.y.'], ['.n.', 'bbb', 'bbb', '.b.'], ['.n.', 'vvv', 'vvv', '.v.']], c: ['.w.', 'www', '.w.'], k: { n: '#7a858f', r: '#e8453c', y: '#ffc93c', b: '#3f9ce8', v: '#45b05a', w: '#ffffff' } },
    paques: { fil: '#8a6fd0', g: [['.p.', 'pyp', 'yyy', 'ppp', '.p.'], ['.t.', 'twt', 'www', 'ttt', '.t.'], ['.o.', 'oyo', 'yyy', 'ooo', '.o.']], c: ['pp', 'pq'], k: { p: '#f28fc4', q: '#d96fa9', y: '#ffe07a', t: '#5cc4c0', w: '#ffffff', o: '#ff9d6b' } },
  };
  const points = (l, k, x0 = 0, y0 = 0) => l.flatMap((r, y) => [...r].map((c, x) => k[c] ? `<path fill="${k[c]}" d="M${x + x0} ${y + y0}h1v1h-1z"/>` : '')).join('');
  const svg = (w, h, d) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" shape-rendering="crispEdges">${d}</svg>`)}")`;
  // Une guirlande de 16 points par objet : le fil pend entre deux attaches, un objet au milieu de chaque vague.
  const guirlande = id => { const s = S[id], w = 16 * s.g.length, bas = x => Math.round(3 * Math.sin(Math.PI * (x % 16 + .5) / 16)); return svg(w, 10, Array.from({ length: w }, (_, x) => `<path fill="${s.fil}" d="M${x} ${bas(x)}h1v1h-1z"/>`).join('') + s.g.map((g, i) => points(g, s.k, i * 16 + 8 - Math.ceil(g[0].length / 2), 4)).join('')); };
  const flocon = id => { const c = S[id].c; return svg(c[0].length, c.length, points(c, S[id].k)); };
  const Saison = { DECORS, paques, du, guirlande, flocon, choix: 'auto', actuel: null };
  if (typeof document !== 'undefined') {
    Saison.poser = c => { Saison.choix = c === 'sans' || DECORS.includes(c) ? c : 'auto'; const d = Saison.actuel = Saison.choix === 'auto' ? du(new Date()) : Saison.choix === 'sans' ? null : Saison.choix, r = document.documentElement; if (d) { r.dataset.decor = d; r.style.setProperty('--guirlande', guirlande(d)); r.style.setProperty('--flocon', flocon(d)); } else delete r.dataset.decor; };
    let c; try { c = JSON.parse(localStorage.getItem('carnet.decor')); } catch { /* navigation privée */ }
    Saison.poser(c); window.Saison = Saison;
  } else module.exports = Saison;
}
