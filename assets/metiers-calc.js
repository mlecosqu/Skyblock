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
  // Shards conseillées : groupes de data/metiers-textes.js complétés. o = { attributs, eclats (listes), pas (shards par niveau et rareté), ecarts, prix(id, quantité) → { cout, profond } ou null }.
  // Tri dans chaque groupe : valeur au niveau 10, de la plus haute à la plus basse ; pourcentages, autres unités et effets sans chiffre ensuite, dans l'ordre écrit.
  // Numéro sans effet connu = écarté. Prix introuvable = null, jamais 0.
  const RARETES = { C: 'COMMON', U: 'UNCOMMON', R: 'RARE', E: 'EPIC', L: 'LEGENDARY' };
  function shards(groupes, o) {
    const A = new Map(o.attributs.map(a => [a.id, a])), E = new Map(o.eclats.map(e => [e.id, e]));
    const fiche = x => {
      const id = x.replace('*', ''), a = A.get(id), e = E.get(id), d = o.ecarts?.[id]; if (!a || !e) return null;
      const bas = i => { const l = d.v.map(v => v[i]).filter(Number.isFinite); return l.length ? Math.min(...l) : null; };
      const n = d ? bas(1) : a.v && !/[^\d.]/.test(a.v) ? a.v * 10 : null, q = o.pas[RARETES[id[0]]].reduce((s, y) => s + y, 0), un = o.prix(e.b, 1), tout = un && o.prix(e.b, q);
      const dire = v => v === null ? null : '+' + v;
      return { id, objet: e.b, nom: e.n, attribut: a.n, t: d?.t || a.t, a: d ? dire(bas(0)) : a.a ?? null, b: d ? dire(bas(1)) : a.b ?? null, note: d?.note || a.note || '', q, un: un ? un.cout : null, tout: tout ? tout.cout : null, profond: !!tout?.profond, rang: x.endsWith('*') ? null : n };
    };
    const liste = s => s.split(' ').filter(Boolean).map(fiche).filter(Boolean).map((f, i) => [f, i]).sort(([a, i], [b, j]) => (b.rang ?? -1) - (a.rang ?? -1) || i - j).map(x => x[0]);
    return (groupes || []).map(([titre, toujours, cas, replie]) => ({ titre, toujours: liste(toujours), cas: liste(cas), replie: !!replie })).filter(g => g.toujours.length || g.cas.length);
  }
  return { shards, mult, ticksBloc, attente, buches, casse, choisir, suivants, manque, actions };
})();
if (typeof module !== 'undefined') module.exports = MetiersCalc;
