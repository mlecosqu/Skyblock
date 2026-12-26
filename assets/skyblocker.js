if (typeof L === 'undefined') require('./langue.js');
// Repères pour le mod Skyblocker (/skyblocker waypoints, Import/Export). Format relevé dans un parcours partagé par
// un joueur, puis import essayé en jeu par Moran le 26 décembre 2026. Pur et testé.
const Skyblocker = (() => {
  const SORTES = [[/échelle|ladder/i, L('Échelle', 'Ladder')], [/wiki/i, 'Wiki'], [/entrée|entrance/i, L('Entrée', 'Entrance')], [/mur|wall/i, L('Mur à exploser', 'Wall to blow up')]];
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
  const repere = (pos, name, colorComponents) => ({ pos, name, colorComponents, alpha: .15, shouldRender: true }), JAUNE = [1, .8, 0], ROSE = [1, .3, .7], BLEU = [.3, .7, 1];
  function coder(name, island, waypoints) {
    let s = ''; for (const o of gzip(new TextEncoder().encode(JSON.stringify([{ name, island, waypoints }])))) s += String.fromCharCode(o);
    return '[Skyblocker-Waypoint-Data-V1]' + btoa(s);
  }
  // Trajet complet vers une seule fairy soul : l = chemin de data/chemins.js. Étapes numérotées en bleu ; un virage à moins de 5 blocs du précédent est omis s'il n'a pas de nom, une entrée loin de ce chemin aussi.
  function trajet(ile, nom, n, depart, l, note) {
    const w = [repere(l[0].slice(0, 3), `1. ${depart}`, BLEU)]; let avant = l[0];
    for (const p of l.slice(1, -1)) {
      const saut = p[3] === -1, zone = typeof p[3] === 'string' ? p[3] : '';
      if (!saut && !zone && Math.hypot(p[0] - avant[0], p[1] - avant[1], p[2] - avant[2]) < 5) continue;
      const dy = p[1] - avant[1], sens = Math.abs(dy) < 4 ? '' : dy > 0 ? L('monte', 'up') : L('descends', 'down');
      w.push(repere(p.slice(0, 3), [`${w.length + 1}.`, saut ? L('arrivée du saut', 'landing') : sens, zone].filter(Boolean).join(' '), BLEU)); avant = p;
    }
    return coder(`${nom} ${n}`, ile, [...w, ...passages(note || '').filter(p => l.some(q => Math.hypot(...p.pos.map((v, k) => v - q[k])) < 12)).map(p => repere(p.pos, `${n} ${p.nom}`, JAUNE)), repere(l.at(-1).slice(0, 3), `${n} Fairy`, ROSE)]);
  }
  // l : [{ n, pos, note }], dans l'ordre de visite. Entrées en jaune, fairy souls en rose.
  function texte(ile, nom, l) {
    return coder(`${nom} Fairy Souls`, ile, l.flatMap(x => [...passages(x.note || '').map(p => repere(p.pos, `${x.n} ${p.nom}`, JAUNE)), repere(x.pos, `${x.n} Fairy`, ROSE)]));
  }
  return { passages, texte, trajet };
})();
if (typeof module === 'object') module.exports = Skyblocker;
