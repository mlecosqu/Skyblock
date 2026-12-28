// Gemmes : emplacements d'un objet, meilleure gemme pour un but et un budget. Et ce qu'il faut changer sur une pièce, reforge comprise. Pur, testé par tests/gemmes.test.js. Règles du wiki (page Gemstone Slot), 28 décembre 2026.
const GemmesCalc = (() => {
  const RC = typeof ReforgesCalc !== 'undefined' ? ReforgesCalc : require('./reforges-calc.js'), QUALITES = ['ROUGH', 'FLAWED', 'FINE', 'FLAWLESS', 'PERFECT'], fini = Number.isFinite;
  // Emplacements d'un objet : clé du jeu (COMBAT_0, AMBER_1…), type, prix d'ouverture, niveau d'outil demandé.
  function emplacements(G, id) {
    const s = (G.s.find(x => `,${x[0]},`.includes(`,${id},`)) || G.s.find(x => `,${x[0]},`.includes(`,${id.replace(/^STARRED_/, '')},`)))?.[1] || [], n = {};
    return s.map(([t, c, niv]) => { const k = `${t}_${n[t] = (n[t] ?? -1) + 1}`; return { k, t, c, niv: niv || 0, g: G.t[t] || [t] }; });
  }
  // Gemmes posées, telles que le jeu les garde sur l'objet. Rend { p: { COMBAT_0: ['JASPER', 'FINE'] }, o: emplacements ouverts }.
  function lire(gems) {
    const p = {}, x = gems && typeof gems === 'object' ? gems : {};
    for (const [k, v] of Object.entries(x)) { const m = /^([A-Z]+)_\d+$/.exec(k), q = v?.quality || v; if (m && QUALITES.includes(q)) p[k] = [typeof x[k + '_gem'] === 'string' ? x[k + '_gem'] : m[1], q]; }
    return { p, o: Array.isArray(x.unlocked_slots) ? x.unlocked_slots.map(String) : [] };
  }
  const valeur = (G, g, q, r) => G.g[g]?.[1][QUALITES.indexOf(q)]?.[r] || 0, stat = (G, g) => G.g[g]?.[0], objet = (g, q) => `${q}_${g}_GEM`;
  const calcule = but => !!RC.BUTS[but];
  // Écart entre deux gains mesurés depuis la même base : en % pour un but calculé, en points sinon.
  const ecart = (a, b, but) => calcule(but) ? ((1 + a / 100) / (1 + b / 100) - 1) * 100 : a - b;
  // Reforges de pêche : aucune gemme ne donne de Sea Creature Chance, la Fishing Speed sert le même métier.
  const butGemme = but => /^(Sea Creature|Treasure|Trophy) Chance$/.test(but) ? 'Fishing Speed' : but;
  const mesure = (G, l, r, but, base) => RC.gain({ n: '', s: l.reduce((s, x) => { if (x) { const k = stat(G, x[0]); s[k] = Array(7).fill((s[k]?.[0] || 0) + valeur(G, ...x, r)); } return s; }, {}) }, r, but, base);

  // Un choix par emplacement. posees : lire(...) ou null si inconnu. porte : les gemmes posées sont déjà dans base. limite : dépense au plus par gemme.
  function choisir(G, { id, r, but, base, porte, posees, prix, limite = 1 / 0, outil = null }) {
    const E = emplacements(G, id), P = posees?.p || {}, vise = butGemme(but), b = { ...base };
    if (porte) for (const e of E) { const x = P[e.k], k = x && stat(G, x[0]); if (k in b) b[k] = Math.max(0, b[k] - valeur(G, ...x, r)); }
    const somme = l => l.reduce((a, [i, n]) => { const p = i === 'SKYBLOCK_COIN' ? 1 : prix(i); return a === null || !fini(p) ? null : a + p * n; }, 0);
    const etat = E.map(e => { const moi = P[e.k] || null, ouvert = !e.c.length || !!moi || !!posees?.o.includes(e.k); return { e, moi, ouvert, ouvrir: ouvert ? 0 : somme(e.c), ferme: !moi && e.niv > 0 && outil !== null && outil < e.niv, oter: moi ? G.r[QUALITES.indexOf(moi[1])] : 0 }; });
    const options = x => x.ferme ? [] : x.e.g.flatMap(g => ['FINE', 'FLAWLESS', 'PERFECT'].map(q => { const p = prix(objet(g, q)); return { g, q, p: fini(p) ? p : null, c: fini(p) && x.ouvrir !== null ? p + x.ouvrir + x.oter : null }; }));
    // La meilleure de chaque emplacement, l'une après l'autre, puis une relecture : une gemme change la valeur des autres. Rapide, pas exhaustif.
    const remplir = max => {
      const l = etat.map(x => x.moi && [...x.moi]);
      for (let tour = 0; tour < 2; tour++) etat.forEach((x, i) => {
        const sans = l.slice(); sans[i] = x.moi; let haut = mesure(G, sans, r, vise, b), pris = x.moi, cout = 0;
        for (const o of options(x)) { if (o.c === null || o.c > max) continue; const t = l.slice(); t[i] = [o.g, o.q]; const v = mesure(G, t, r, vise, b); if (v > haut + 1e-9 || pris && pris !== x.moi && Math.abs(v - haut) < 1e-9 && o.c < cout) { haut = v; pris = [o.g, o.q]; cout = o.c; } }
        l[i] = pris;
      });
      return l;
    };
    const mien = etat.map(x => x.moi), l = remplir(limite), fort = remplir(1 / 0), v = mesure(G, mien, r, vise, b);
    // Gain de chaque changement, les autres restant comme aujourd'hui.
    const un = (i, c) => { if (!c || c === mien[i]) return 0; const t = mien.slice(); t[i] = c; return ecart(mesure(G, t, r, vise, b), v, vise); };
    const detail = (x, i, c) => { if (!c || c === mien[i]) return null; const o = options(x).find(y => y.g === c[0] && y.q === c[1]); return { g: c[0], q: c[1], c: o.c, p: o.p, v: un(i, c), s: [stat(G, c[0]), valeur(G, ...c, r)] }; };
    const lignes = etat.map((x, i) => ({ ...x, choix: detail(x, i, l[i]), fort: detail(x, i, fort[i]),
      // Rien ici ne sert le but, mais une seule gemme peut entrer : la dire quand même.
      seule: x.e.g.length === 1 && !x.moi && !x.ferme && !(valeur(G, x.e.g[0], 'FINE', r) && mesure(G, [[x.e.g[0], 'FINE']], r, vise, b) > 0) ? x.e.g[0] : null }));
    const paliers = QUALITES.slice(2).map(q => { let c = 0; const t = etat.map(x => { const o = options(x).filter(y => y.q === q && y.p !== null).map(y => ({ ...y, v: mesure(G, [[y.g, y.q]], r, vise, b) })).sort((a, z) => z.v - a.v)[0]; return o && o.v > 0 ? (c = c === null || x.ouvrir === null ? null : c + o.p + x.ouvrir, [o.g, q]) : null; }); return { q, l: t, v: mesure(G, t, r, vise, b), c }; });
    return { lignes, paliers, but: vise, total: ecart(mesure(G, l, r, vise, b), v, vise), base: b };
  }
  // But d'une pièce : son métier si ses emplacements ou sa reforge le montrent, sinon null (combat).
  const METIER = { PERIDOT: 'Farming Fortune', CITRINE: 'Foraging Fortune', AQUAMARINE: 'Sea Creature Chance', JADE: 'Mining Fortune', AMBER: 'Mining Speed' }, STATS = ['Farming Fortune', 'Foraging Fortune', 'Mining Fortune', 'Mining Speed', 'Sea Creature Chance', 'Fishing Speed', 'Bonus Pest Chance', 'Overbloom'];
  function metier(R, G, { g, id, r, x }) {
    const E = emplacements(G, id), k = Object.keys(METIER).find(k => E.some(e => e.t === k)), buts = RC.butsDe(R, g, id, r), l = [];
    if (k) l.push(METIER[k], 'Fishing Speed'); if (x) { const s = RC.stats(x, r); if (!['Strength', 'Crit Chance', 'Crit Damage', 'Intelligence', 'Health', 'Defense'].some(y => s[y] > 0)) l.push(...STATS.filter(y => s[y] > 0)); }
    return l.find(y => buts.includes(y)) || null;
  }
  // La reforge à viser : la plus forte qu'on peut payer, comparée à celle qui est posée. null si elle n'apporte pas au moins `seuil`.
  function reforge(t, but, { limite = 1 / 0, seuil = 0, refuse = () => false } = {}) {
    const moi = t.moi?.v ?? 0, l = t.l.filter(y => !refuse(y)).map(y => ({ y, v: ecart(y.v, moi, but) })).filter(o => o.v > seuil), y = l.find(o => o.y.c !== null && o.y.c <= limite) || null, fort = l[0] || null;
    // Presque aussi bien, moins cher : la moins chère qui donne au moins 80 % du gain pour la moitié du prix au plus (même règle que ReforgesCalc.classer).
    const malin = y && l.filter(o => o !== y && o.y.c !== null && o.v >= .8 * y.v && o.y.c <= y.y.c / 2).sort((a, z) => a.y.c - z.y.c)[0] || null;
    return { choix: y, malin, fort: fort && fort.y !== y?.y ? fort : null };
  }
  return { QUALITES, emplacements, lire, valeur, stat, objet, choisir, metier, reforge, ecart, butGemme };
})();
if (typeof module !== 'undefined') module.exports = GemmesCalc;
