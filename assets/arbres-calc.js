// Calculs purs de l'optimiseur d'arbres (Heart of the Mountain, Heart of the Forest), testés par tests/arbres.test.js. Données : data/arbres.js.
const ArbresCalc = (() => {
  const FORTUNES = ['for', 'ffo'], opt = p => p[10] || {};
  const cout = (p, n) => { const o = opt(p); return n < 2 ? 0 : o.lin ? 200 + 18 * n : p[6] ? Math.floor((n + (o.d || 1)) ** p[6]) : 0; };
  const sommes = new Map();
  // Coût total du niveau 1 au niveau n.
  const total = (p, n) => { let t = sommes.get(p); if (!t) { t = [0, 0]; for (let i = 2; i <= p[4]; i++) t.push(t[i - 1] + cout(p, i)); sommes.set(p, t); } return t[Math.max(0, Math.min(n, p[4]))]; };
  const effet = (p, k, n) => { const o = opt(p); return n >= p[4] && o.fin?.[k] !== undefined ? o.fin[k] : p[7][k][0] + p[7][k][1] * n; };
  const borne = (x, a, b) => Math.max(a, Math.min(b, Math.floor(+x) || 0));
  const coeur = (A, c) => c.palier < 5 ? 0 : borne(c.coeur || 1, 1, A.coeurs.jetons.length - 1);
  const jetons = (A, c) => A.paliers[borne(c.palier, 1, A.paliers.length) - 1] + A.coeurs.jetons[coeur(A, c)];
  const but = (A, c) => A.buts.find(b => b[0] === c.but) || A.buts[0];
  const reglage = (A, c, k) => { const r = A.reglages.find(x => x[0] === k), v = c.base?.[k]; return v === null || v === undefined || v === '' || !isFinite(v) ? r[2] : Math.max(0, Math.min(r[3], +v)); };
  // Ce qu'un perk apporte vraiment avec les réglages du joueur : { stat : [départ, par niveau] }, déjà ramené à une moyenne.
  function apports(A, c, p) {
    const o = opt(p), b = but(A, c)[0]; if ((o.jour && !c.options?.jour) || (o.vise && !c.options?.vise) || o.pas?.includes(b)) return {};
    if (p[0] === 'mining_speed_boost') return { hb: [coeur(A, c) >= 2 ? 250 * 15 / 120 : 200 * 10 / 120, 0] };
    const r = {}; for (const k in p[7]) r[k] = p[7][k].map(x => x * (o.p || 1)); return r;
  }
  function stats(A, c, niv, ap) {
    const s = {}; let moitie = 0;
    for (const p of A.perks) {
      const n = niv[p[0]]; if (!n) continue;
      if (opt(p).moitie) { moitie = Math.max(moitie, n); continue; }
      const e = ap.get(p), fin = n >= p[4] && opt(p).fin; for (const k in e) s[k] = (s[k] || 0) + (fin && fin[k] !== undefined ? fin[k] : e[k][0] + e[k][1] * n);
    }
    if (moitie) { s.mfo = moitie; s.msw = .4 * moitie; }
    return s;
  }
  // Valeur de chaque facteur du but pour un ensemble de stats.
  function valeurs(A, c, s) {
    if (A.coeur === 'center_of_the_forest') {
      const j = Math.min(5, reglage(A, c, 'jou')), plus = (s.cs || 0) / 100 * Math.min(500, reglage(A, c, 'spd') + (s.spd || 0)) + (s.cf || 0) / 100 * Math.min(1000, reglage(A, c, 'str') + (s.str || 0));
      s = { ...s, sw: (s.sw || 0) + plus + j * (s.msw || 0), fo: (s.fo || 0) + plus + j * (s.mfo || 0) };
    }
    // Pristine : une gemme sur 100 par point vaut 80 fois plus, d'où le départ de 100 / 79.
    return but(A, c)[2].map(([d, cles]) => d === 'temps' ? 100 / (1 - Math.min(99, cles.reduce((x, k) => x + (s[k] || 0), 0)) / 100) : cles.reduce((x, k) => x + (s[k] || 0), typeof d === 'number' ? d : (FORTUNES.includes(d) ? 100 : d === 'pri' ? 100 / 79 : 0) + reglage(A, c, d)));
  }
  // Note : somme des logarithmes des facteurs. Une hausse de 0,01 vaut environ 1 % de gain.
  const noter = (A, c, s) => valeurs(A, c, s).reduce((t, x) => t + Math.log(Math.max(1, x)), 0);
  // Note d'un ensemble de perks imposé, une fois la poudre répartie : sert aux essais.
  const niveaux = (A, c, pris) => moteur(A, c).juger(pris).note;
  const tous = (A, c) => new Map(A.perks.map(p => [p, apports(A, c, p)])), score = (A, c, niv) => noter(A, c, stats(A, c, niv, tous(A, c)));
  // Ce que l'arbre ajoute à chaque facteur du but.
  const facteurs = (A, c, niv) => { const ap = tous(A, c), z = valeurs(A, c, stats(A, c, {}, ap)); return valeurs(A, c, stats(A, c, niv, ap)).map((x, i) => x - z[i]); };
  // Vrai si le perk compte pour le but ; sinon il sert seulement de passage.
  const utile = (A, c, niv, id) => { const s = { ...niv }; delete s[id]; return score(A, c, niv) - score(A, c, s) > 1e-9; };
  // Un perk s'ouvre s'il touche un perk déjà pris, à côté, au-dessus ou en dessous. Le cœur de l'arbre ne coûte pas de token et sert de passage.
  function cases(A) {
    const l = A.perks.map(p => ({ id: p[0], x: p[2], y: p[3], p })); l.push({ id: A.coeur, x: 3, y: 5, p: null });
    l.sort((a, b) => a.y - b.y || a.x - b.x); const ou = new Map(l.map((n, i) => [n.x + ',' + n.y, i]));
    for (const n of l) n.v = [[-1, 0], [1, 0], [0, 1], [0, -1]].map(([a, b]) => ou.get((n.x + a) + ',' + (n.y + b))).filter(i => i !== undefined);
    return l;
  }
  const relie = (C, pris) => { if (!pris.has(C[0].id)) return !pris.size; const vus = new Set([0]), f = [0]; while (f.length) for (const j of C[f.pop()].v) if (!vus.has(j) && pris.has(C[j].id)) { vus.add(j); f.push(j); } return vus.size === [...pris].filter(i => C.some(n => n.id === i)).length; };
  // Meilleur ensemble relié d'au plus T tokens pour des valeurs données : exact, ligne par ligne. valeurs[i] = null : perk interdit.
  // Un état est un nombre : le groupe de chaque colonne (3 bits, 0 = vide), puis les tokens dépensés.
  const COL = 7, groupe = (k, j) => k >> 3 * j & 7;
  function ensemble(C, valeurs, T) {
    let etats = new Map([[0, { v: 0, l: null }]]), meilleur = null, y = 1; const lignes = {}; for (const n of C) lignes[n.y] = (lignes[n.y] || 0) | 1 << n.x;
    const f = new Uint8Array(COL), lire = k => { for (let j = 0; j < COL; j++) f[j] = groupe(k, j); };
    for (let i = 0; i < C.length; i++) {
      const n = C[i], suiv = new Map(), v = valeurs[i], x = n.x, prix = n.p ? 1 : 0;
      if (n.y !== y) {
        // Colonnes sans case sur la nouvelle ligne : le perk du dessous n'a plus de voisin à venir.
        const la = lignes[n.y], av = new Map(); y = n.y;
        for (const [k, e] of etats) {
          let avant = 0, reste = 0, k2 = k; for (let j = 0; j < COL; j++) { const c = groupe(k, j); if (!c) continue; avant |= 1 << c; if (la >> j & 1) reste |= 1 << c; else k2 &= ~(7 << 3 * j); }
          if (avant !== reste) continue; const w = av.get(k2); if (!w || e.v > w.v) av.set(k2, e);
        }
        etats = av;
      }
      const aGauche = x && lignes[n.y] >> x - 1 & 1;
      for (const [k, e] of etats) {
        lire(k); const t = k >> 3 * COL, bas = f[x]; let relie = !bas; for (let j = 0; j < COL && !relie; j++) relie = j !== x && f[j] === bas;
        // Sans cette case : son groupe doit rester visible ailleurs, sinon il serait coupé du reste.
        if (i && relie) { f[x] = 0; poser(suiv, f, t, e.v, e.l); f[x] = bas; }
        if (v === null || t + prix > T) continue;
        const gauche = aGauche ? f[x - 1] : 0; for (let j = 0; j < COL; j++) if (f[j] && (f[j] === gauche || f[j] === bas)) f[j] = 7; f[x] = 7;
        poser(suiv, f, t + prix, e.v + v, { n: i, a: e.l });
      }
      etats = suiv;
      for (const [k, e] of etats) { if (meilleur && e.v <= meilleur.v + 1e-12) continue; let g = 0; for (let j = 0; j < COL; j++) g |= 1 << groupe(k, j); g &= ~1; if (g && !(g & g - 1)) meilleur = e; }
    }
    const pris = new Set(); for (let l = meilleur?.l; l; l = l.a) pris.add(C[l.n].id); return pris;
  }
  // Renumérote les groupes de gauche à droite, pour que deux états équivalents soient le même nombre.
  const neuf = new Uint8Array(8);
  function poser(m, f, t, v, l) {
    neuf.fill(0); let k = 0, r = t << 3 * COL; for (let j = 0; j < COL; j++) if (f[j]) r |= (neuf[f[j]] ||= ++k) << 3 * j; const w = m.get(r); if (!w || v > w.v) m.set(r, { v, l });
  }

  // c : { palier, coeur, but, budget { monnaie: poudre en tout ou null }, base { réglages }, options, garder { id: niveau }, eviter [ids] }.
  function moteur(A, c) {
    const C = cases(A), ap = tous(A, c), P = Object.fromEntries(A.perks.map(p => [p[0], p])), T = jetons(A, c), pal = borne(c.palier, 1, A.paliers.length), B = but(A, c);
    const permis = n => n.y <= pal && !(n.p && c.eviter?.includes(n.id)), garder = Object.keys(c.garder || {}).filter(i => P[i] && P[i][3] <= pal && !c.eviter?.includes(i)), vouloir = B[3].filter(i => P[i][3] <= pal && !c.eviter?.includes(i));
    const noteDe = niv => noter(A, c, stats(A, c, niv, ap));
    // Valeur d'une unité de chaque stat autour de l'arbre donné.
    const pentes = (niv, plein) => {
      const s = stats(A, c, niv, ap); if (plein) for (const k of ['cs', 'cf']) s[k] = Math.max(s[k] || 0, k === 'cs' ? 10 : 5); const d = {}, z = noter(A, c, s);
      for (const p of A.perks) for (const k in ap.get(p)) d[k] ??= (noter(A, c, { ...s, [k]: (s[k] || 0) + .01 }) - z) / .01; return d;
    };
    const poids = (p, d) => { let a = 0, b = 0; const e = ap.get(p); for (const k in e) { a += d[k] * e[k][0]; b += d[k] * e[k][1]; } return [a, b]; };
    // Niveaux d'un ensemble choisi : les niveaux exigés d'abord, puis ce qui rapporte le plus par poudre, puis les perks voulus par le but.
    function niveaux(pris, plein) {
      const l = [...pris].filter(i => P[i]), niv = Object.fromEntries(l.map(i => [i, 1])), reste = {}; for (const m in A.monnaies) reste[m] = c.budget?.[m] ?? Infinity;
      for (const i of l.filter(i => garder.includes(i)).sort((a, b) => total(P[a], c.garder[a]) - total(P[b], c.garder[b]))) { const p = P[i], but = borne(c.garder[i], 1, p[4]); while (niv[i] < but && cout(p, niv[i] + 1) <= reste[p[5]]) reste[p[5]] -= cout(p, ++niv[i]); }
      const sol = { ...niv }, apres = { ...reste };
      for (let tour = 0; tour < (plein ? 3 : 2); tour++) {
        const d = pentes(tour ? niv : Object.fromEntries(l.map(i => [i, P[i][4]])), !tour && plein); Object.assign(niv, sol); Object.assign(reste, apres);
        for (const m in A.monnaies) {
          const q = l.filter(i => P[i][5] === m && P[i][4] > 1).map(i => [i, poids(P[i], d)[1]]).filter(x => x[1] > 1e-12); if (!q.length) continue;
          if (reste[m] === Infinity) { for (const [i] of q) niv[i] = P[i][4]; continue; }
          for (;;) { let b = null, r = 0; for (const [i, w] of q) { if (niv[i] >= P[i][4]) continue; const k = cout(P[i], niv[i] + 1); if (k <= reste[m] && w / k > r) { r = w / k; b = i; } } if (!b) break; reste[m] -= cout(P[b], ++niv[b]); }
        }
      }
      for (;;) { let b = null, r = Infinity; for (const i of l) if (vouloir.includes(i) && niv[i] < P[i][4]) { const k = cout(P[i], niv[i] + 1); if (k <= reste[P[i][5]] && k < r) { r = k; b = i; } } if (!b) break; reste[P[b][5]] -= cout(P[b], ++niv[b]); }
      return { niv, reste };
    }
    const bonus = pris => garder.reduce((s, i) => s + (pris.has(i) ? 1e6 : 0), 0) + vouloir.reduce((s, i) => s + (pris.has(i) ? 100 : 0), 0);
    const juger = pris => { const x = niveaux(pris, A.coeur === 'center_of_the_forest'); return { pris, ...x, note: noteDe(x.niv), v: noteDe(x.niv) + bonus(pris) }; };
    return { C, P, T, pal, permis, garder, vouloir, pentes, poids, juger, bonus };
  }
  function optimiser(A, c) {
    const M = moteur(A, c), { C, P, T } = M; let mieux = null; const vus = new Set();
    const essai = pris => { const k = [...pris].sort().join(); if (vus.has(k)) return null; vus.add(k); const r = M.juger(pris); if (!mieux || r.v > mieux.v + 1e-10 || (r.v > mieux.v - 1e-10 && pris.size < mieux.pris.size)) mieux = r; return r; };
    const tout = Object.fromEntries(A.perks.filter(p => p[3] <= M.pal).map(p => [p[0], p[4]]));
    const deux = A.perks.filter(p => opt(p).moitie).map(p => p[0]), variantes = deux.length && reglage(A, c, 'jou') ? deux : [null];
    for (const sans of variantes) for (const depart of (Object.keys(A.monnaies).some(m => c.budget?.[m] != null) ? [0, 1e-9, 1e-8, 1e-7] : [0, 1])) {
      let niv = depart ? {} : tout, prix = Object.fromEntries(Object.keys(A.monnaies).map(m => [m, c.budget?.[m] == null ? 0 : depart]));
      for (let t = 0; t < 5; t++) {
        const d = M.pentes(niv, true), val = C.map(n => {
          if (!M.permis(n)) return null; if (!n.p) return 0; const [a, b] = n.id === sans ? [0, 0] : M.poids(n.p, d); let v = 0;
          for (let k = 1; k <= n.p[4]; k++) v = Math.max(v, a + b * k - prix[n.p[5]] * total(n.p, k));
          return v - 1e-7 + (M.garder.includes(n.id) ? 1e6 : 0) + (M.vouloir.includes(n.id) ? 100 : 0);
        });
        const r = essai(ensemble(C, val, T)); if (!r) break; niv = r.niv;
        // Prix d'une poudre : ce que rapporte encore le meilleur niveau qu'on n'a pas pu payer.
        const e = M.pentes(niv); for (const m in prix) { let x = 0; for (const i in niv) if (P[i][5] === m && niv[i] < P[i][4]) x = Math.max(x, M.poids(P[i], e)[1] / cout(P[i], niv[i] + 1)); prix[m] = x; }
      }
    }
    // Retouches : retirer un perk, en ajouter un ou deux voisins, tant que la note monte.
    const voisins = pris => C.filter(n => n.p && !pris.has(n.id) && M.permis(n) && n.v.some(j => pris.has(C[j].id)));
    for (let encore = true, tours = 0; encore && tours < 12; tours++) {
      encore = false; const base = mieux, coeurPris = s => { const k = C.find(n => !n.p); if (M.permis(k) && k.v.some(j => s.has(C[j].id))) s.add(k.id); else s.delete(k.id); return s; };
      for (const i of [null, ...base.pris]) {
        if (i === C[0].id || i === A.coeur) continue; const s = new Set(base.pris); if (i) s.delete(i); coeurPris(s);
        for (const n of voisins(s)) { const u = coeurPris(new Set(s).add(n.id)); if ([...u].filter(x => P[x]).length > T || !relie(C, u)) continue; if (essai(u) && mieux.v > base.v + 1e-10) encore = true; }
      }
    }
    // Retirer ce qui ne sert à rien et n'ouvre rien.
    for (let encore = true; encore;) { encore = false; for (const i of [...mieux.pris].reverse()) { if (i === C[0].id || M.garder.includes(i) || M.vouloir.includes(i)) continue; const s = new Set(mieux.pris); s.delete(i); if (!relie(C, s)) continue; const r = M.juger(s); if (r.v >= mieux.v - 1e-9) { mieux = r; encore = true; } } }
    const pris = mieux.pris, l = Object.keys(mieux.niv), depense = {}; for (const m in A.monnaies) depense[m] = 0; for (const i of l) depense[P[i][5]] += total(P[i], mieux.niv[i]);
    return { niv: mieux.niv, note: mieux.note, jetons: T, pris: l.length, depense, reste: mieux.reste, manque: Object.keys(c.garder || {}).filter(i => P[i] && !pris.has(i)), ordre: ordre(A, c, mieux.niv) };
  }
  // Dans quel ordre prendre les perks : à chaque fois, le chemin qui rapporte le plus par token.
  function ordre(A, c, niv) {
    const M = moteur(A, c), { C } = M, d = M.pentes(niv), val = n => { if (!n.p || !niv[n.id]) return 0; const [a, b] = M.poids(n.p, d); return a + b * niv[n.id] + (M.garder.includes(n.id) ? 1 : 0) + (M.vouloir.includes(n.id) ? .5 : 0); };
    const ok = i => niv[C[i].id] || (!C[i].p && M.pal >= 5), pris = new Set([0]), l = [C[0].id], bat = Object.keys(niv).length;
    while (l.length < bat) {
      let mieux = null; const dist = new Map([...pris].map(i => [i, { k: 0, v: 0, che: [] }])), file = [...pris];
      while (file.length) { const i = file.shift(), e = dist.get(i); for (const j of C[i].v) { if (!ok(j) || pris.has(j)) continue; const k = e.k + (C[j].p ? 1 : 0), v = e.v + val(C[j]), w = dist.get(j); if (w && (w.k < k || (w.k === k && w.v >= v))) continue; const x = { k, v, che: [...e.che, j] }; dist.set(j, x); file.push(j); } }
      for (const [i, x] of dist) if (!pris.has(i) && x.k && C[i].p) { const r = x.v / x.k; if (!mieux || r > mieux.r + 1e-12) mieux = { r, che: x.che }; }
      if (!mieux) break; for (const i of mieux.che) if (!pris.has(i)) { pris.add(i); if (C[i].p) l.push(C[i].id); }
    }
    return l;
  }
  // Prochains niveaux à acheter, du plus rentable au moins rentable, une fois l'arbre en place.
  function suivants(A, c, niv, nb = 3) {
    const M = moteur(A, c), d = M.pentes(niv), l = [];
    for (const i in niv) { const p = M.P[i]; if (niv[i] < p[4]) { const w = M.poids(p, d)[1], k = cout(p, niv[i] + 1); if (w > 1e-12) l.push({ id: i, n: niv[i] + 1, cout: k, gain: w, r: w / k }); } }
    return l.sort((a, b) => b.r - a.r).slice(0, nb);
  }
  // Perks utiles qui ne seraient plus accessibles sans celui-ci : la raison d'être d'un passage.
  function ouvre(A, c, niv, id) {
    const C = cases(A), ok = n => n.id !== id && (n.p ? niv[n.id] : c.palier >= 5); if (id === C[0].id) return Object.keys(niv).filter(i => i !== id); const vus = new Set([0]), f = [0];
    while (f.length) for (const j of C[f.pop()].v) if (!vus.has(j) && ok(C[j])) { vus.add(j); f.push(j); }
    return C.filter((n, i) => n.p && n.id !== id && niv[n.id] && !vus.has(i)).map(n => n.id);
  }
  // Ce que le perk ajoute au résultat, les autres gardés tels quels (0,1 = 10 %).
  const apport = (A, c, niv, id) => { const s = { ...niv }; delete s[id]; return Math.exp(score(A, c, niv) - score(A, c, s)) - 1; };
  // Ce qu'il faut changer entre l'arbre du joueur et l'arbre conseillé.
  const ecart = (A, moi, niv) => ({ retirer: A.perks.filter(p => moi[p[0]] && !niv[p[0]]).map(p => p[0]), ajouter: Object.keys(niv).filter(i => !moi[i]), monter: Object.keys(niv).filter(i => moi[i] && moi[i] < niv[i]), baisser: Object.keys(niv).filter(i => moi[i] > niv[i]) });
  // Poudre pour finir : cible = { id: niveau }, ou rien pour tous les perks au maximum ; le cœur va jusqu'à son dernier niveau.
  // Une réinitialisation rend la poudre des perks, pas celle du cœur : celle déjà mise dans n'importe quel perk compte donc pour la cible. Jamais d'addition entre monnaies ; un coût inconnu rend le total inconnu (null).
  const coutConnu = p => p[4] < 2 || !!p[6] || !!opt(p).lin;
  function reste(A, c, moi, cible) {
    const r = {}, k = borne(c.coeur || 1, 1, A.coeurs.couts.length);
    for (const m in A.monnaies) {
      const l = A.perks.filter(p => p[5] === m), vise = p => cible ? cible[p[0]] || 0 : p[4], flou = l.filter(p => !coutConnu(p) && (vise(p) > 1 || moi[p[0]] > 1)).map(p => p[0]), somme = f => l.reduce((s, p) => s + total(p, f(p)), 0);
      const perks = somme(vise), mis = Math.min(perks, somme(p => moi[p[0]] || 0)), coeurs = f => A.coeurs.couts.reduce((s, [x, n], i) => s + (x === m && f(i) ? n : 0), 0), tout = perks + coeurs(() => true), fait = mis + coeurs(i => i < k);
      r[m] = flou.length ? { total: null, fait: null, reste: null, perks: null, inconnus: flou } : { total: tout, fait, reste: tout - fait, perks: perks - mis, inconnus: [] };
    }
    return r;
  }
  // Le plus court vers l'arbre fini du but choisi : d'abord les perks qui font gagner plus de poudre, sans jamais y mettre plus que l'arbre fini ne demandera, puisque cette poudre est rendue.
  function finir(A, c, moi) {
    const fin = optimiser(A, { ...c, palier: A.paliers.length, coeur: A.coeurs.couts.length, budget: {} }), manque = reste(A, c, moi, fin.niv), tout = reste(A, c, moi), achats = {}; let arbre = null;
    if (A.buts.some(b => b[0] === 'poudre') && Object.values(manque).some(x => x.reste)) {
      const k = { ...c, but: 'poudre', budget: fin.depense, garder: {} }; arbre = optimiser(A, k); const M = moteur(A, k), d = M.pentes(arbre.niv);
      for (const m in A.monnaies) achats[m] = Object.keys(arbre.niv).map(i => { const p = M.P[i], a = Math.max(1, moi[i] || 0), n = arbre.niv[i], prix = total(p, n) - total(p, a); return { id: i, de: a, n, cout: prix, r: M.poids(p, d)[1] * (n - a) / prix }; }).filter(x => M.P[x.id][5] === m && x.n > x.de && x.r > 1e-12).sort((a, b) => b.r - a.r);
    }
    return { fin, manque, tout, arbre, achats };
  }
  return { cout, total, effet, coeur, jetons, but, reglage, cases, relie, ensemble, optimiser, ordre, ouvre, apport, suivants, score, facteurs, utile, niveaux, ecart, apports, coutConnu, reste, finir };
})();
if (typeof module !== 'undefined') module.exports = ArbresCalc;
