if (typeof L === 'undefined') require('./langue.js');
// Repères pour le mod Skyblocker (/skyblocker waypoints, Import/Export). Format relevé dans un parcours partagé par
// un joueur, puis import essayé en jeu par Moran le 26 décembre 2026. Pur et testé.
const Skyblocker = (() => {
  const SORTES = [[/échelle|ladder/i, L('Échelle', 'Ladder')], [/wiki/i, 'Wiki'], [/entrée|entrance/i, L('Entrée', 'Entrance')]];
  // Points de passage cités dans une note (« entrée en 23 72 -245 ») : la note est la seule source.
  function passages(note) {
    const l = []; let fin = 0;
    for (const m of note.matchAll(/(-?\d+) (-?\d+) (-?\d+)/g)) {
      const autour = note.slice(fin, m.index) + (/wiki/i.test(note) ? ' wiki' : ''); fin = m.index + m[0].length;
      l.push({ pos: [+m[1], +m[2], +m[3]], nom: SORTES.find(s => s[0].test(autour))?.[1] || L('Passage', 'Way') });
    }
    return l;
  }
  // Gzip sans compression : immédiat, donc la copie part bien du clic, et lisible par tout décompresseur.
  function gzip(o) {
    let c = ~0; for (const x of o) { c ^= x; for (let k = 0; k < 8; k++) c = c >>> 1 ^ (c & 1 ? 0xEDB88320 : 0); } c = ~c >>> 0;
    const n = o.length, q = v => [v & 255, v >>> 8 & 255, v >>> 16 & 255, v >>> 24 & 255], r = [31, 139, 8, 0, 0, 0, 0, 0, 0, 255];
    for (let i = 0; i < n || !i; i += 65535) { const t = Math.min(65535, n - i); r.push(+(i + 65535 >= n), t & 255, t >> 8, ~t & 255, ~t >> 8 & 255); for (let j = i; j < i + t; j++) r.push(o[j]); }
    return Uint8Array.from([...r, ...q(c), ...q(n)]);
  }
  // Teinte légère : à .5, le cube cachait la fairy soul de près (film de Moran).
  // l : [{ n, pos, note }], dans l'ordre de visite. Entrées en jaune, fairy souls en rose.
  function texte(ile, nom, l) {
    const w = (pos, name, colorComponents) => ({ pos, name, colorComponents, alpha: .15, shouldRender: true });
    const waypoints = l.flatMap(x => [...passages(x.note || '').map(p => w(p.pos, `${x.n} ${p.nom}`, [1, .8, 0])), w(x.pos, `${x.n} Fairy`, [1, .3, .7])]);
    let s = ''; for (const o of gzip(new TextEncoder().encode(JSON.stringify([{ name: `${nom} Fairy Souls`, island: ile, waypoints }])))) s += String.fromCharCode(o);
    return '[Skyblocker-Waypoint-Data-V1]' + btoa(s);
  }
  return { passages, texte };
})();
if (typeof module === 'object') module.exports = Skyblocker;
