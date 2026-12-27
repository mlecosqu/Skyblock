// Où se trouvent les lieux et les créatures, et leur adresse sur la carte. Pur et testé.
// Précision d'un lieu : « point » (coordonnées d'une source), « soul » (une fairy soul de la même zone), « nom » (place du nom sur notre carte, sans hauteur).
if (typeof L === 'undefined') require('./langue.js');
const Lieux = (() => {
  // w : les données (window dans une page). Demande fairy, zones, iles, reperes et creatures ; pas data/lieux.js, qui porte le même nom LIEUX.
  function preparer(w) {
    const iles = w.FAIRY.iles.map(i => [i.id, i.nom]), nomDe = new Map(iles), idDe = new Map(iles.map(([a, b]) => [b, a])), l = new Map();
    const mettre = (ile, n, p, precis, note = '') => { const k = ile + '/' + n; if (!l.has(k)) l.set(k, { cle: k, n, ile, p, precis, note }); };
    for (const [ile, o] of Object.entries(w.ENDROITS)) for (const [n, [p, note]] of Object.entries(o)) if (p) mettre(ile, n, p, 'point', note);
    // Positions « en ,5 » de reperes.js : ce sont des personnages, pas des lieux.
    for (const [n, v] of Object.entries(w.LIEUX)) if (Array.isArray(v) && idDe.has(v[3]) && Number.isInteger(v[0])) mettre(idDe.get(v[3]), n, v.slice(0, 3), 'point');
    for (const [k, n] of Object.entries(w.ZONES)) { const [ile, c] = k.split(':'); mettre(ile, n, c.split(',').map(Number), 'soul', w.ENDROITS[ile]?.[n]?.[1]); }
    for (const [ile, i] of Object.entries(w.ILES)) for (const [n, x, z] of i.noms) if (n !== nomDe.get(ile)) mettre(ile, n, [x, null, z], 'nom', w.ENDROITS[ile]?.[n]?.[1]);
    const betes = [];
    for (const [ile, o] of Object.entries(w.BETES)) for (const [n, [z, note, autres]] of Object.entries(o)) betes.push({ n, ile: nomDe.has(ile) ? ile : null, nomIle: nomDe.get(ile) || ile, z: z.map(x => l.get(ile + '/' + x)).filter(Boolean), attendus: z.length, note, autres: autres || [] });
    return { l: [...l.values()], betes, nomDe, idDe };
  }
  // Adresse de la carte ouverte sur un point : fairy-souls.html#crimson_isle/@-283,108,-1031/Smoldering%20Tomb. Une hauteur inconnue reste vide.
  const adresse = (ile, p, n) => `fairy-souls.html#${ile}/@${p.map(v => v === null ? '' : Math.round(v * 10) / 10).join(',')}/${encodeURIComponent(n)}`;
  // L'adresse vient de l'extérieur : tout ce qui n'a pas la bonne forme est refusé.
  function lire(h) {
    const m = /^#?([a-z0-9_]+)\/@(-?\d{1,4}(?:\.\d+)?),(-?\d{0,3}(?:\.\d+)?),(-?\d{1,4}(?:\.\d+)?)\/(.{1,240})$/.exec(h); if (!m || m[3] === '-') return null;
    try { return { ile: m[1], p: [+m[2], m[3] === '' ? null : +m[3], +m[4]], n: decodeURIComponent(m[5]).slice(0, 80) }; } catch { return null; }
  }
  // Nom d'île écrit dans nos données -> île de la carte. Rift, Crystal Hollows, Garden et Private Island n'ont pas de carte.
  const CARTES = { Hub: 'hub', "Spider's Den": 'combat_1', 'Crimson Isle': 'crimson_isle', 'The End': 'combat_3', 'The Park': 'foraging_1', 'Moonglade Marsh': 'foraging_2', Galatea: 'foraging_2', 'The Farming Islands': 'farming_1', Golemforge: 'mining_1', 'Deep Caverns': 'mining_2', 'Dwarven Mines': 'mining_3', "Jerry's Workshop": 'winter', 'Dungeon Hub': 'dungeon_hub', 'Backwater Bayou': 'fishing_1', 'Lotus Atoll': 'lotus_atoll', 'Torrhus Canyon': 'foraging_3', Safari: 'safari' };
  const texte = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  // Coordonnées cliquables, qui ouvrent la carte sur ce point. Sans carte de l'île : de simples coordonnées.
  function lien(ile, p, n, ecrit) {
    const id = Object.hasOwn(CARTES, ile) && CARTES[ile];
    return id ? `<a class="xyz" href="${texte(adresse(id, p, n))}" title="${L('Voir sur la carte', 'See on the map')}">${ecrit}</a>` : `<span class="xyz">${ecrit}</span>`;
  }
  // Rend cliquables les « <île>, X 1, Y 2, Z 3 » d'un texte déjà protégé (esc). ile : celle des coordonnées écrites sans île.
  const ECRITES = new RegExp(`(?:(${Object.keys(CARTES).map(texte).join('|')}), )?X (-?\\d+(?:\\.\\d+)?), Y (-?\\d+(?:\\.\\d+)?), Z (-?\\d+(?:\\.\\d+)?)`, 'g');
  const parTexte = new Map(Object.keys(CARTES).map(n => [texte(n), n]));
  const lier = (html, n, ile) => html.replace(ECRITES, (tout, i, x, y, z) => { const ou = i ? parTexte.get(i) : ile; return ou ? (i ? i + ', ' : '') + lien(ou, [+x, +y, +z], n, tout.slice(i ? i.length + 2 : 0)) : tout; });
  return { preparer, adresse, lire, lien, lier, CARTES };
})();
if (typeof module !== 'undefined') module.exports = Lieux;
