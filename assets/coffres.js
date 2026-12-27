// Calculs des coffres de donjon, purs et testés. Règle du tirage relevée sur le wiki : chaque objet coûte de la « qualité »,
// le coffre tire au poids parmi ceux qu'il peut encore payer, sans répéter un objet (sauf l'essence à l'unité), jusqu'à ne plus pouvoir.
// Un butin : [identifiant, coût ajouté à l'ouverture, qualité, poids, quantité]. Poids et qualité à 0 : toujours présent, ou avec la chance donnée en sixième.
{
  const qualite = (base, splus) => splus ? Math.floor(base * 1.05 + 1e-9) : base;
  // Tous les contenus possibles : [probabilité, indices des objets, nombre d'essences à l'unité tirées en cours de route].
  // Un contenu est un nombre : un bit par objet (les 30 premiers dans m, la suite dans h), puis l'essence. Bien plus rapide que des listes, même résultat.
  function tirages(l, q0) {
    const obj = l.map((x, i) => [x, i]).filter(([x]) => x[3] > 0 && x[2] > 0), rep = obj.find(([x]) => /^ESSENCE_/.test(x[0]) && x[4] === 1), seuls = obj.filter(o => o !== rep), fin = [];
    const N = seuls.length, prix = seuls.map(([x]) => x[2]), poids = seuls.map(([x]) => x[3]), prixE = rep ? rep[0][2] : 0, poidsE = rep ? rep[0][3] : 0, ids = s => seuls.filter((_, j) => pris(s, j)).map(o => o[1]), pris = (s, j) => j < 30 ? s.m >> j & 1 : s.h >> j - 30 & 1;
    if (N > 43) throw new Error('Coffre trop grand');
    let niveau = new Map([[0, { p: 1, m: 0, h: 0, e: 0, q: q0 }]]);
    while (niveau.size) {
      const suite = new Map(), ajouter = (p, m, h, e, q) => { const k = (h * 2 ** 30 + m) * 1024 + e, y = suite.get(k); if (y) y.p += p; else suite.set(k, { p, m, h, e, q }); };
      for (const s of niveau.values()) {
        const r = rep && prixE <= s.q ? poidsE : 0; let total = r, libre = false;
        for (let j = 0; j < N; j++) if (prix[j] <= s.q && !pris(s, j)) { total += poids[j]; libre = true; }
        // Plus rien d'autre à payer : le reste de qualité part en essence.
        if (!libre) { fin.push([s.p, ids(s), s.e + (rep ? Math.floor(s.q / prixE) : 0)]); continue; }
        for (let j = 0; j < N; j++) if (prix[j] <= s.q && !pris(s, j)) ajouter(s.p * poids[j] / total, j < 30 ? s.m | 1 << j : s.m, j < 30 ? s.h : s.h | 1 << j - 30, s.e, s.q - prix[j]);
        if (r) ajouter(s.p * r / total, s.m, s.h, s.e + 1, s.q - prixE);
      }
      niveau = suite;
    }
    return { fin, rep: rep ? rep[1] : -1 };
  }
  const sur = x => x[2] === 0 && x[3] === 0 ? x[5] ?? 1 : 0;
  // Chance que chaque objet soit dans le coffre (nombre moyen pour l'essence à l'unité).
  function chances(l, t) {
    const c = l.map(sur);
    for (const [p, ids, e] of t.fin) { for (const i of ids) c[i] += p; if (t.rep >= 0) c[t.rep] += p * e; }
    return c;
  }
  // Gain net de chaque contenu une fois le coffre payé, du meilleur au pire : [gain, probabilité]. valeur(objet) : prix net de vente, 0 si inconnu.
  function gains(l, base, t, valeur) {
    const v = l.map(x => valeur(x) - x[1]), fixe = l.reduce((s, x, i) => s + sur(x) * v[i], -base);
    return t.fin.map(([p, ids, e]) => [ids.reduce((s, i) => s + v[i], fixe) + (t.rep >= 0 ? e * v[t.rep] : 0), p]).sort((a, b) => b[0] - a[0]);
  }
  const moyenne = g => g.reduce((s, [x, p]) => s + x * p, 0);
  const rentable = g => g.reduce((s, [x, p]) => s + (x > 0 ? p : 0), 0);
  // Gain moyen quand on ouvre, à chaque run, les n coffres les plus rentables parmi tous (aucun si tous perdent).
  // typique : gain médian, un run sur deux fait au moins autant.
  // prix : ce que coûte chaque ouverture après la première (Dungeon Chest Key).
  function meilleurs(coffres, prix = Infinity) {
    const tous = coffres.flatMap((g, k) => g.map(([x, p]) => [x, p, k])).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0]);
    const vu = coffres.map(() => 0), choix = coffres.map(() => 0); let un = 0, deux = 0, cumul = 0, typique = 0;
    for (const [x, p, k] of tous) {
      // Probabilité que 0, ou 1 seul, des autres coffres fasse mieux.
      let zero = 1, seul = 0;
      vu.forEach((c, i) => { if (i === k) return; seul = seul * (1 - c) + zero * c; zero *= 1 - c; });
      un += x * p * zero; choix[k] += p * zero;
      if (cumul < .5 && cumul + p * zero >= .5) typique = x;
      cumul += p * zero;
      if (x > prix) deux += (x - prix) * p * seul;
      vu[k] += p;
    }
    return { un, deux, choix, typique };
  }
  // Coffres proposés selon le score (wiki). L'étage 7 terminé donne aussi Émeraude et Obsidienne ; M7 donne tout.
  const SCORE = { Emerald: 230, Obsidian: 270, Bedrock: 300 }, gardes = new Map();
  const proposes = (liste, id, score) => liste.filter(c => c.e === id && (id === 'M7' || (id === 'F7' && c.t !== 'Bedrock') || score >= (SCORE[c.t] || 0)));
  // Tirage d'un coffre, gardé en mémoire : il ne dépend pas des prix.
  function contenu(c, splus) {
    const k = c.e + c.t + splus;
    if (!gardes.has(k)) { const t = tirages(c.l, c.t === 'Bedrock' ? c.q : qualite(c.q, splus)); gardes.set(k, { t, ch: chances(c.l, t) }); }
    return gardes.get(k);
  }
  // Tous les coffres d'un étage : l = le détail de chacun, m = le meilleur du run.
  function bilan(liste, id, score, valeur, cle) {
    const l = proposes(liste, id, score).map(c => { const { t, ch } = contenu(c, score >= 300), g = gains(c.l, c.b, t, valeur); return { c, ch, g, moy: moyenne(g), ok: rentable(g) }; });
    return { l, m: meilleurs(l.map(x => x.g), cle) };
  }
  const Coffres = { proposes, contenu, bilan, qualite, tirages, chances, gains, moyenne, rentable, meilleurs };
  if (typeof window !== 'undefined') window.Coffres = Coffres;
  if (typeof module !== 'undefined') module.exports = Coffres;
}
