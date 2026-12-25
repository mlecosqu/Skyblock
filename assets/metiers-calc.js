// Calculs purs de la page « Métiers », testés. Formules : wiki, pages Mining Speed, Fishing Speed, Sweep et Farming Fortune (décembre 2026).
const MetiersCalc = (() => {
  // Fortune : chaque tranche de 100 garantit un exemplaire de plus, le reste est une chance.
  const mult = f => 1 + Math.max(0, f) / 100;
  // Minage : durée d'un bloc en ticks. 4 au minimum, sauf si la vitesse suffit à le casser d'un coup.
  const ticksBloc = (dur, vitesse, facteur) => vitesse <= 0 ? Infinity : vitesse > dur * facteur ? 1 : Math.max(4, dur * 30 / vitesse);
  // Pêche : attente moyenne sans Fishing Speed (entre 200 et 400 ticks, sans Lure), puis environ 2,5 s avant de remonter.
  const attente = (fs, cap) => 15 * (1 - Math.min(1, Math.max(0, fs) / cap)) + 2.5;
  // Foresterie : bûches coupées d'un coup d'après des points [bûches, Sweep] du wiki, en ligne droite entre deux points.
  function buches(points, sw) {
    let [n0, s0] = [0, 0];
    for (const [n, s] of points) { if (sw <= s) return n0 + (n - n0) * (sw - s0) / (s - s0); [n0, s0] = [n, s]; }
    return n0;
  }
  const casse = (durete, sw) => durete ? durete / (1.1 * sw) : 0;

  // Choisit une option par emplacement sans dépasser le budget. lignes : { emplacement: [{ id, c, … }] }, ensembles : [{ emplacement: option }].
  // On prend à chaque fois l'échange qui gagne le plus par coin, puis on garde le meilleur résultat de plusieurs départs.
  function choisir(lignes, ensembles, budget, noter) {
    const max = budget ?? Infinity, cout = c => Object.values(c).reduce((s, o) => s + (o?.c || 0), 0);
    const coups = [...Object.entries(lignes).flatMap(([k, l]) => l.map(o => ({ [k]: o }))), ...ensembles];
    const monter = c => {
      let n = noter(c), prix = cout(c);
      for (;;) {
        let m = null;
        for (const x of coups) {
          const e = { ...c, ...x }, p = cout(e); if (p > max) continue;
          const g = noter(e) - n; if (g <= 1e-9) continue;
          const r = p <= prix ? Infinity : g / (p - prix);
          if (!m || r > m.r || (r === m.r && g > m.g)) m = { e, p, g, r };
        }
        if (!m) return { choix: c, note: n, cout: prix };
        c = m.e; n += m.g; prix = m.p;
      }
    };
    let mieux = null;
    for (const d of [{}, ...ensembles.filter(x => cout(x) <= max)]) { const r = monter(d); if (!mieux || r.note > mieux.note + 1e-9 || (Math.abs(r.note - mieux.note) <= 1e-9 && r.cout < mieux.cout)) mieux = r; }
    return mieux;
  }
  // Achats suivants : un seul échange à la fois, hors budget, du plus rentable au moins rentable (le meilleur par emplacement).
  function suivants(lignes, ensembles, r, noter) {
    const l = new Map();
    for (const x of [...Object.entries(lignes).flatMap(([k, o]) => o.map(y => ({ [k]: y }))), ...ensembles]) {
      const e = { ...r.choix, ...x }, g = noter(e) - r.note, d = Object.values(e).reduce((s, o) => s + (o?.c || 0), 0) - r.cout, k = Object.keys(x).length > 1 ? 'ensemble' : Object.keys(x)[0];
      if (g > 1e-9 && d > 0 && (!l.has(k) || g / d > l.get(k).g / l.get(k).d)) l.set(k, { x, g, d });
    }
    return [...l.values()].sort((a, b) => b.g / b.d - a.g / a.d);
  }
  // XP qui manque entre deux niveaux ; totaux[n - 1] = XP totale du niveau n.
  const manque = (totaux, de, a, deja = 0) => Math.max(0, (totaux[a - 1] || 0) - (de ? totaux[de - 1] : 0) - deja);
  const actions = (xp, unite, sagesse = 0) => Math.ceil(xp / (unite * (1 + sagesse / 100)) - 1e-9);
  return { mult, ticksBloc, attente, buches, casse, choisir, suivants, manque, actions };
})();
if (typeof module !== 'undefined') module.exports = MetiersCalc;
