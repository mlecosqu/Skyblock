// Sets de donjon calculés : stats, dégâts et survie d'une tenue, puis recherche de la meilleure tenue pour un budget.
// Règles relevées sur le wiki le 25 décembre 2026 (pages Damage Calculation, Ability Damage, Stats, Attack Speed, Ferocity, Dungeoneering, Upgrade Star, Powers et classes).
const Sets = (() => {
  // Stats d'un choix, dans l'ordre des vecteurs. base : dégâts de la capacité ; add : dégâts en plus (%), qui s'additionnent.
  const K = ['pv', 'def', 'force', 'dc', 'cc', 'int', 'va', 'dcap', 'fero', 'deg', 'base', 'add'], N = K.length, I = Object.fromEntries(K.map((k, i) => [k, i]));
  const API = { HEALTH: 'pv', DEFENSE: 'def', STRENGTH: 'force', CRITICAL_DAMAGE: 'dc', CRITICAL_CHANCE: 'cc', INTELLIGENCE: 'int', ATTACK_SPEED: 'va', ABILITY_DAMAGE_PERCENT: 'dcap', FEROCITY: 'fero', DAMAGE: 'deg', WEAPON_ABILITY_DAMAGE: 'base' };
  const SANS_CATA = new Set(['cc', 'va', 'dcap', 'fero']);
  // Durée d'un combat au clic droit, notre choix. À 5 secondes, la mana ne manquait jamais : le Sheep ne servait à rien.
  const DUREE = 10;
  const vec = (o = {}) => { const v = new Float64Array(N); for (const k in o) if (k in I) v[I[k]] += o[k]; return v; };

  // Bonus d'un objet de donjon selon le niveau Catacombs : 10 % au niveau 0, 485 % au niveau 50.
  const PAS = [10, 5, 5, 5, 6, 7, 8, 9];
  const bonusCata = n => { let s = 0; for (let i = 0; i <= Math.min(n, 50); i++) s += PAS[i] ?? 10; return s / 100; };
  // Multiplicateur des pouvoirs de Maxwell selon l'Accessory Power. Les fiches du jeu donnent les stats à 250.
  const multAP = a => 29.97 * Math.log(.0019 * a + 1) ** 1.2;
  const pouvoir = (p, ap) => { const v = vec(p.s), u = vec(p.u), m = multAP(ap) / multAP(250); return v.map((x, i) => x * m + (ap > 0 ? u[i] : 0)); };

  // Effets écrits sur les pièces et pris en compte. cata : par niveau Catacombs. classe : selon la classe jouée. set : les quatre pièces portées.
  const PIECES = {
    HYPERION: { cata: { deg: 1, int: 2 } }, VALKYRIE: { cata: { deg: 1, force: 1 } }, SCYLLA: { cata: { deg: 1, dc: 1 } }, ASTRAEA: { cata: { deg: 1, def: 2 } },
    TERMINATOR: { fleches: 3, cc: 4 }, STING: { plus: { cc: 100 } },
    STONE_BLADE: { classe: { berserk: { deg: 10, force: 75 }, mage: { deg: 10, int: 100 }, tank: { def: 100 } } },
    ADAPTIVE_BELT: { classe: { berserk: { force: 10 }, healer: { pv: 10 }, mage: { int: 25 }, tank: { pv: 5, def: 10 }, archer: { cc: 2, dc: 5 } } },
  };
  const ENSEMBLES = {
    SUPERIOR_DRAGON: { pct: 5 }, WISE_DRAGON: { mana: 2 / 3 },
    ADAPTIVE: { classe: { berserk: { force: 20 }, healer: { pv: 40 }, mage: { int: 50 }, tank: { def: 30 }, archer: { cc: 5, dc: 15 } } },
  };
  const FAMILIERS = {
    SKELETON: o => ({ plus: { add: 2 * o[0] }, arc: 1 }), LION: o => ({ plus: { deg: o[0], force: o[1] } }), ENDER_DRAGON: o => ({ pct: o[3] }), BLUE_WHALE: o => ({ pvPct: o[2], defPv: o[1] / 20 }),
    TURTLE: o => ({ defPct: o[0] }), ELEPHANT: o => ({ pvDef: o[1] / 10 }), SHEEP: o => ({ mana: 1 - o[0] / 100, reserve: o[2] }), TIGER: o => ({ feroPct: o[0] }),
    GOLDEN_DRAGON: (o, j) => ({ plus: { add: Math.min(o[3] * (j.banque || 0) / 1e6, o[4]) } }),
  };
  const sansEtoile = id => id.replace(/^STARRED_/, '');

  // Stats d'une pièce sur ce joueur. j : { classe, cata, etoiles, boss }.
  function piece(id, p, j) {
    const actif = p.g && !(p.cd || []).some(([t, a]) => t === 'cata' && j.cata < a), et = actif ? .1 * Math.min(j.etoiles, (p.u || []).length) : 0, b = 1 + (actif ? bonusCata(j.cata) : 0) + et;
    const o = {}, tete = j.boss && new RegExp(`^(GOLD|DIAMOND)_${j.boss}_HEAD$`).test(id) ? 2 : 1;
    for (const [k, v] of Object.entries(p.s)) { const n = API[k.toUpperCase()]; if (n) o[n] = (o[n] || 0) + v * tete * (SANS_CATA.has(n) ? 1 + et : b); }
    const x = PIECES[sansEtoile(id)] || {}, v = vec(o);
    for (const plus of [x.plus, x.classe?.[j.classe]]) if (plus) vec(plus).forEach((y, i) => { v[i] += y; });
    if (x.cata) vec(x.cata).forEach((y, i) => { v[i] += y * j.cata; });
    return { v, ...(x.fleches ? { fleches: x.fleches, divCC: x.cc } : {}) };
  }
  function familier(id, f, j) {
    const n = Math.max(0, Math.min(1, (j.familier - 1) / 99)), m = (a, b) => (a || 0) + ((b || 0) - (a || 0)) * n, o = {};
    for (const k in f.h) o[k] = m(f.b[k], f.h[k]);
    const x = FAMILIERS[id]?.(f.o[1].map((b, i) => m(f.o[0][i], b)), j) || {}, v = vec(o);
    if (x.plus && (!x.arc || j.classe === 'archer')) vec(x.plus).forEach((y, i) => { v[i] += y; });
    return { ...x, v };
  }
  // Reforge d'une pièce : stats selon la rareté, plus les bonus fixes que le jeu décrit sans condition.
  function reforge(nom, r, rar, j) {
    const s = r.s[rar]; if (!s) return null;
    const v = vec(s), x = { v };
    if (nom === 'Ancient') v[I.dc] += j.cata;
    if (nom === 'Withered') v[I.force] += j.cata;
    if (nom === 'Loving') v[I.dcap] += 5;
    if (nom === 'Renowned') x.pct = 1;
    if (nom === 'Perfect') x.defPct = 2;
    return x;
  }
  // Stats de départ : joueur nu, niveaux, classe, et enchantements courants de niveau V (Growth, Protection, Critical).
  function depart(j) {
    const n = Math.min(j.niveauClasse, 50), c = j.classe, v = vec({ pv: 100 + 2 * Math.min(j.cata, 50) + 4 * 75, def: 4 * 20, cc: 30 + .5 * j.combat, dc: 50 + (c === 'archer' ? 0 : 50) });
    // Sharpness V ou Power V, puis 4 % par niveau de Combat (1 % après 50).
    v[I.add] = (c === 'archer' ? 40 : 30) + 4 * Math.min(j.combat, 50) + Math.max(0, j.combat - 50);
    if (c === 'mage') { v[I.int] += 250 + 5 * n; v[I.dcap] += 5 + Math.floor(n / 5); }
    if (c === 'tank') { v[I.pv] += 100; v[I.def] += 50 + n; }
    return v;
  }

  // Tout ce qui s'additionne d'une pièce à l'autre tient dans un vecteur : les stats, puis les pourcentages et effets.
  const X = ['pct', 'defPct', 'pvPct', 'feroPct', 'defPv', 'pvDef', 'reserve', 'lnMana'], J = Object.fromEntries(X.map((k, i) => [k, N + i])), M = N + X.length;
  const total = x => { if (x.t) return x.t; const t = new Float64Array(M); if (x.v) t.set(x.v); for (const k of X) t[J[k]] = k === 'lnMana' ? Math.log(x.mana || 1) : x[k] || 0; return x.t = t; };
  // Calcul final à partir du total. arme : { x, m, t, f }, fleches et divCC viennent de l'arme. Rend [dégâts, survie] ; sortie reçoit le détail.
  const s = new Float64Array(M);
  function finir(t, w, j, sortie) {
    s.set(t);
    const pct = 1 + s[J.pct] / 100, n = Math.min(j.niveauClasse, 50), c = j.classe;
    // « Combat Stats » (wiki, page Stats) : toutes sauf les dégâts de l'arme.
    if (pct !== 1) for (let i = 0; i <= I.fero; i++) s[i] *= pct;
    s[I.fero] *= 1 + s[J.feroPct] / 100;
    s[I.pv] += s[J.pvDef] * s[I.def]; s[I.pv] *= 1 + s[J.pvPct] / 100; s[I.def] += s[J.defPv] * s[I.pv];
    if (c === 'berserk') s[I.def] += .05 * s[I.force];
    s[I.def] *= 1 + s[J.defPct] / 100;
    if (c === 'tank') s[I.def] *= 1.2 + .002 * n;
    for (let i = 0; i < N; i++) if (s[i] < 0) s[i] = 0;
    const survie = s[I.pv] * (100 + s[I.def]) / 100, cc = Math.min(100, s[I.cc] / (w?.divCC || 1)), a = w?.arme;
    let coup = 0, degats = 0;
    if (a && c === 'mage' && j.jeu !== 'gauche') {
      coup = s[I.base] * (1 + s[I.int] / 100 * a.x) * (1 + s[I.dcap] / 100);
      // Sorts lancés en DUREE secondes, en partant d'une barre de mana pleine : limités par la mana, par l'attente entre deux sorts et par cinq clics par seconde (notre choix).
      degats = coup * Math.min((100 + s[I.int]) * (1 + s[J.reserve] / 100) / (a.m * Math.exp(s[J.lnMana])), DUREE / Math.max(a.t || 0, .2));
    } else if (a) {
      const brut = (5 + s[I.deg]) * (1 + s[I.force] / 100) * (1 + s[I.add] / 100) * (c === 'archer' ? 2.5 + .016 * n : c === 'berserk' ? 1.4 + .008 * n : c === 'mage' ? .3 + .9 * s[I.int] / 1000 : 1);
      coup = brut * (1 + s[I.dc] / 100);
      const va = Math.min(100, s[I.va]), ticks = a.f ? Math.ceil(a.f * 2000 / (100 + va) - 1e-9) : Math.round(1000 / (100 + va));
      // Le jeu désactive la Ferocity des Berserks en donjon ; pour le rayon du Mage, rien n'est documenté : pas comptée non plus.
      const fero = c === 'berserk' || c === 'mage' ? 0 : Math.min(500, s[I.fero]);
      degats = brut * (1 + cc / 100 * s[I.dc] / 100) * (w.fleches || 1) * 20 / ticks * (1 + fero / 100);
    }
    if (sortie) Object.assign(sortie, { s: Object.fromEntries(K.map((k, i) => [k, k === 'cc' ? cc : s[i]])), survie, coup, degats });
    r[0] = degats; r[1] = survie;
    return r;
  }
  const r = [0, 0];
  // Résultat complet d'une tenue. choix : options ; ens : effets d'ensembles complets.
  function bilan(choix, ens, j) {
    const t = new Float64Array(M), o = {}; t.set(depart(j));
    for (const x of [...choix, ...ens]) total(x).forEach((y, i) => { t[i] += y; });
    finir(t, choix.find(x => x.arme), j, o);
    return o;
  }

  // Meilleure tenue. lignes = { place: [options { id, c, v, ens }] }, chaque ligne contenant un choix à 0 coin. poids : part des dégâts (0 à 1).
  // Méthode : pour un prix donné du coin, chaque place prend son meilleur choix jusqu'à stabilité ; on règle ce prix pour tenir dans le budget, puis on dépense le reste.
  // Plusieurs départs (armes de prix différents, ensembles). C'est une recherche rapide, pas une preuve que rien ne fait mieux.
  function chercher(lignes, budget, poids, j) {
    const places = Object.keys(lignes), B = budget ?? Infinity, ARM = ['casque', 'plastron', 'jambieres', 'bottes'].map(p => places.indexOf(p)), ia = places.indexOf('arme'), base = new Float64Array(M);
    base.set(depart(j));
    const cout = c => c.reduce((a, x) => a + x.c, 0), utiles = places.map(p => lignes[p].utiles ||= alleger(lignes[p].filter(x => x.c <= B), j)), tous = places.map(p => lignes[p].tous ||= reduire(lignes[p].filter(x => x.c <= B), j)), effets = {}, t = new Float64Array(M), u = new Float64Array(M);
    const eff = e => effets[e] ||= total(effet(e, j));
    const valeur = (v, w) => { const x = finir(v, w, j); return poids * Math.log(x[0] + 1) + (1 - poids) * Math.log(x[1] + 1); };
    const monter = (c0, prix, max) => {
      const c = [...c0]; let depense = cout(c);
      for (let tour = 0; tour < 6; tour++) {
        let bouge = false;
        for (let i = 0; i < c.length; i++) {
          // Total des autres places, puis essai de chaque choix.
          t.set(base); for (let k = 0; k < c.length; k++) if (k !== i) { const x = total(c[k]); for (let q = 0; q < M; q++) t[q] += x[q]; }
          const autres = ARM.filter(k => k !== i).map(k => c[k].ens), commun = autres.every(e => e && e === autres[0]) ? autres[0] : null, arm = ARM.includes(i);
          if (!arm && commun && autres.length === 4) { const e = eff(commun); for (let q = 0; q < M; q++) t[q] += e[q]; }
          const essai = x => { const y = total(x), e = arm && commun && x.ens === commun ? eff(commun) : null; for (let q = 0; q < M; q++) u[q] = t[q] + y[q] + (e ? e[q] : 0); return valeur(u, i === ia ? x : c[ia]) - prix * x.c; };
          let mieux = null, v = essai(c[i]) + 1e-9;
          for (const x of utiles[i]) { if (depense - c[i].c + x.c > max) continue; const n = essai(x); if (n > v) { v = n; mieux = x; } }
          if (mieux) { depense += mieux.c - c[i].c; c[i] = mieux; bouge = true; }
        }
        if (!bouge) break;
      }
      return c;
    };
    const complets = c => { const e = c[ARM[0]].ens; return e && ARM.every(i => c[i].ens === e) ? [effet(e, j)] : []; };
    const noter = c => { const b = bilan(c, complets(c), j); return poids * Math.log(b.degats + 1) + (1 - poids) * Math.log(b.survie + 1); };
    const vide = places.map(p => lignes[p].find(x => !x.c) || lignes[p][0]), noms = [...new Set(lignes[places[ARM[0]]].map(x => x.ens).filter(Boolean))];
    const tenues = [vide, ...noms.map(e => { const c = [...vide]; for (const i of ARM) { const x = lignes[places[i]].filter(o => o.ens === e).sort((a, b) => a.c - b.c)[0]; if (!x) return null; c[i] = x; } return c; }).filter(Boolean)];
    // Armes de départ : la meilleure, seule, sous plusieurs parts du budget.
    const seule = w => { u.set(base); const x = total(w); for (let q = 0; q < M; q++) u[q] += x[q]; return finir(u, w, j)[0]; };
    const armes = [...new Set([.02, .1, .3, .6, 1].map(k => utiles[ia].filter(w => w.c <= B * k || !w.c).sort((a, b) => seule(b) - seule(a))[0]).filter(Boolean))];
    const somme = (c, sauf) => { const v = Float64Array.from(base); c.forEach((x, k) => { if (!sauf.includes(k)) total(x).forEach((y, q) => { v[q] += y; }); }); return v; };
    function echanger({ c: depart }) {
      const c = [...depart]; let n = noter(c);
      for (let tour = 0; tour < 12; tour++) {
        // Pour chaque place, seulement les choix qui rapportent plus que tous les moins chers.
        const utile = c.map((_, i) => { const v = somme(c, [i]); let h = -Infinity; return tous[i].filter(x => { const y = total(x); for (let q = 0; q < M; q++) u[q] = v[q] + y[q]; const m = valeur(u, i === ia ? x : c[ia]); if (m <= h + 1e-9 && !x.ens) return false; h = Math.max(h, m); return true; }); });
        const reste = B - cout(c); let mieux = null, h = n + 1e-9;
        for (let i = 0; i < c.length; i++) for (let k = i + 1; k < c.length; k++) {
          const v = somme(c, [i, k]), max = reste + c[i].c + c[k].c, fixes = ARM.filter(q => q !== i && q !== k).map(q => c[q].ens), e0 = fixes[0] && fixes.every(e => e === fixes[0]) ? fixes[0] : null;
          for (const x of utile[i]) {
            if (x.c > max) break;
            const yx = total(x);
            for (const y of utile[k]) {
              if (x.c + y.c > max) break;
              const yy = total(y), e = e0 && (!ARM.includes(i) || x.ens === e0) && (!ARM.includes(k) || y.ens === e0) ? eff(e0) : null;
              for (let q = 0; q < M; q++) u[q] = v[q] + yx[q] + yy[q] + (e ? e[q] : 0);
              const m = valeur(u, i === ia ? x : k === ia ? y : c[ia]);
              if (m > h) { h = m; mieux = [i, x, k, y]; }
            }
          }
        }
        if (!mieux) break;
        c[mieux[0]] = mieux[1]; c[mieux[2]] = mieux[3]; n = noter(c);
      }
      return { n, c };
    }
    // Les meilleures tenues trouvées, une par arme.
    const candidats = [], finalistes = l => { const vues = new Set(); return l.sort((a, b) => b.n - a.n).filter(x => !vues.has(x.c[ia].id) && vues.add(x.c[ia].id)).slice(0, 4); };
    let best = null;
    for (const w of armes) for (const d of tenues) {
      const c0 = [...d]; c0[ia] = w;
      if (cout(c0) > B) continue;
      const garder = c => { const n = noter(c); candidats.push({ n, c }); if (!best || n > best.n + 1e-9) best = { n, c }; };
      const c = monter(c0, 0, Infinity);
      if (cout(c) > B) {
        let bas = -12, haut = -4, ok = null; // logarithme décimal du prix d'un coin
        for (let k = 0; k < 8; k++) { const m = (bas + haut) / 2, x = monter(c0, 10 ** m, Infinity); if (cout(x) <= B) { haut = m; ok = x; } else bas = m; }
        if (ok) garder(monter(ok, 0, B));
        garder(monter(c0, 0, B));
      } else garder(c);
    }
    if (!best) return null;
    // Retouches : changer deux places à la fois (baisser l'une pour monter l'autre) tant que c'est mieux.
    if (B < Infinity) best = finalistes(candidats).map(echanger).sort((a, b) => b.n - a.n)[0];
    return { choix: Object.fromEntries(places.map((p, i) => [p, best.c[i]])), cout: cout(best.c), ...bilan(best.c, complets(best.c), j) };
  }
  // Bilan d'une tenue { emplacement: pièce }, bonus d'ensemble compris : sert à dire ce qu'apporte chaque pièce.
  const evaluer = (choix, j) => { const a = ['casque', 'plastron', 'jambieres', 'bottes'].map(p => choix[p]?.ens); return bilan(Object.values(choix), a[0] && a.every(e => e === a[0]) ? [effet(a[0], j)] : [], j); };
  const effet = (e, j) => { const x = ENSEMBLES[e]; return { ...x, v: x.classe ? vec(x.classe[j.classe]) : null }; };
  // Retire les choix battus partout par un choix au plus aussi cher.
  function alleger(l, j) {
    // Au-delà de 90 choix, retire aussi ceux qui n'apportent presque rien de plus qu'un choix moins cher.
    let r = reduire(l, j);
    for (let e = .01; r.length > 90 && e < .2; e += .015) r = reduire(r, j, e);
    return r;
  }
  function reduire(l, j, tol = 0) {
    const m = !j ? K : j.classe === 'mage' ? (j.jeu === 'gauche' ? ['pv', 'def', 'force', 'dc', 'cc', 'int', 'va', 'deg'] : ['pv', 'def', 'int', 'dcap', 'base']) : ['pv', 'def', 'force', 'dc', 'cc', 'va', 'deg', 'add', ...(j.classe === 'berserk' ? [] : ['fero'])], idx = m.map(k => I[k]);
    // Deux choix ne se comparent que s'ils ont les mêmes effets particuliers ; le plus cher part s'il n'apporte rien de plus.
    const genre = x => JSON.stringify([x.pct, x.defPct, x.pvPct, x.defPv, x.pvDef, x.mana, x.reserve, x.feroPct, x.fleches, x.arme, x.ens]), groupes = {}, r = [], marge = tol ? K.map((_, i) => Math.max(...l.map(x => Math.abs(x.v[i])))) : null;
    for (const x of [...l].sort((a, b) => a.c - b.c)) {
      const g = groupes[genre(x)] ||= [], simple = groupes[genre({})] || [], bat = y => idx.every(i => y.v[i] >= x.v[i] - tol * Math.abs(x.v[i]) - (tol ? marge[i] * tol : 0));
      if (g.some(bat) || (!x.arme && !x.mana && !x.ens && x.pct === undefined && x.defPct === undefined && simple.some(bat))) continue;
      g.push(x); r.push(x);
    }
    return r;
  }
  const ensemble = id => { const m = /^(?:STARRED_)?(.+)_(HELMET|CHESTPLATE|LEGGINGS|BOOTS)$/.exec(id); return m && ENSEMBLES[m[1]] ? m[1] : null; };
  return { DUREE, K, vec, bonusCata, multAP, pouvoir, piece, familier, reforge, depart, bilan, evaluer, chercher, reduire, ensemble };
})();
if (typeof module !== 'undefined') module.exports = Sets;
