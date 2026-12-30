// Fiabilité d'un flip et répartition d'un budget. Calculs purs, testés par tests/flips-calc.test.js. Demande assets/calc.js.
const FlipsCalc = (() => {
  const C = typeof module === 'object' ? require('./calc.js') : Calc;
  const fini = Number.isFinite, heure = n => n / 168;
  // Seuils : notre choix. Sur un relevé du 25 décembre 2026, neuf objets sur dix du bazar bougeaient de moins de 22 % en 11 heures.
  const SEUILS = { peu: 10, rare: 1, hausse: 0.2, bond: 0.5, offres: 3, ecart: 1.1, loin: 1.5, stock: 5, fourchette: 1.5, max: 0.4 };
  // Exemplaire sans amélioration : un familier se compare au niveau 1.
  const cleNue = id => /;\d$/.test(id) && !/_RUNE;/.test(id) ? id + '|n1' : id;

  // Ce qu'on sait des ventes conclues d'un objet nu. minutes : temps réellement observé.
  function ventes(V, id) {
    const k = cleNue(id), l = V?.s?.[k] || [];
    return { n: l.length, med: l.length >= 4 ? C.mediane(l.map(x => x[1])) : null, haut: l.length ? Math.max(...l.map(x => x[1])) : null, jour: l.length ? C.volumeVentes(V, k) : null, minutes: V?.o?.length || 0 };
  }
  // Signaux d'un flip : l = [gravité 1 ou 2, code, valeur]. niveau : 'bon', 'moyen', 'risque', ou null quand trop peu de ventes sont connues.
  function fiabilite(f, { P, V, avant }) {
    const l = [], S = SEUILS, x = P[f.id];
    let connu = true;
    if (f.suspect) l.push([2, 'marge', f.marge]);
    if (f.ou === 'hdv' && f.volume === null) {
      const v = ventes(V, f.id);
      if (f.etapes) { l.push([1, 'demande', null]); }
      else if (v.med !== null) { const r = f.vente / v.med; if (r > S.ecart) l.push([r > S.loin ? 2 : 1, 'ventes', v.med]); if (v.jour < 1) l.push([1, 'lent', v.jour]); }
      else if (v.n) { connu = false; if (f.vente > S.loin * v.haut) l.push([2, 'vendu', v.haut]); }
      else { connu = false; if (v.minutes >= 1440) l.push([2, 'aucune', v.minutes]); }
      if ((f.stock ?? 1) < S.stock) l.push([1, 'stock', f.stock ?? 1]);
    } else if (f.volume !== null && f.volume !== undefined) {
      if (f.volume < S.rare) l.push([2, 'volume', f.volume]); else if (f.volume < S.peu) l.push([1, 'volume', f.volume]);
      if (x && f.vente !== undefined) {
        const m = fini(x[0]) && fini(x[1]) ? (x[0] + x[1]) / 2 : null, a = avant?.[f.id], d = m && a ? m / a - 1 : 0;
        if (Math.abs(d) >= S.hausse) l.push([Math.abs(d) >= S.bond ? 2 : 1, 'prix', d]);
        if (!(x[0] <= S.fourchette * x[1])) l.push([1, 'fourchette', x[1] ? x[0] / x[1] : null]);
        const j = x[5] && x[2] ? x[5][0] / (x[2] / 7) : 0;
        if (j > S.offres) l.push([1, 'offres', j]);
      }
    }
    l.sort((a, b) => b[0] - a[0]);
    return { l, niveau: l.some(s => s[0] === 2) ? 'risque' : !connu ? null : l.length ? 'moyen' : 'bon' };
  }

  // Ce que rapporte un flip avec un budget et une durée. o : budget, heures, part (0 à 1), taxe (%), achat, vente. m : méthode.
  // Un seul cycle : on achète, on attend, on revend. Rend null si rien ne tient dans la durée ou le budget.
  function chiffrer(f, m, o, { P, H, V }) {
    const lot = f.parCraft || 1, x = P[f.id], attente = (f.duree || 0) / 3600, unique = m === 'kat';
    if (attente >= o.heures) return null;
    // Vente : heures par exemplaire, et net reçu.
    let net = f.gain + f.cout, vente = f.vente, tV = 0, max = Infinity;
    if (m === 'inverse') max = 5e8 / f.vente;
    else if (f.ou === 'hdv') {
      const v = ventes(V, f.id);
      if (v.med === null) return null;
      vente = Math.min(f.vente, v.med); net = C.netHdv(vente); tV = 24 / (v.jour * o.part); max = 1;
    } else if (x) {
      const direct = o.vente === 'direct' && m !== 'bazar';
      // Prudence : un écart trop large se referme avant la revente, et une offre finit souvent à mi-chemin des deux prix du bazar.
      if (!(x[0] <= SEUILS.fourchette * x[1])) return null;
      if (!direct) { vente = (x[0] + x[1]) / 2; net = vente * (1 - o.taxe / 100); }
      tV = 1 / (heure(direct ? x[3] : x[2]) * o.part);
    } else return null;
    if (unique) max = 1;
    if (m === 'forge') max = Math.min(max, o.slots * lot);
    // Achat : heures par lot (ordres d'achat), et coût réel de k lots.
    const ing = f.ing || [{ id: f.id, q: 1, pu: f.cout, via: m === 'inverse' ? f.ou : 'bazar' }], ordre = i => i.via === 'bazar' && (m === 'bazar' || o.achat === 'ordre' && !(P[i.id][0] > 2 * P[i.id][1]));
    let tA = 0;
    for (const i of ing) if (ordre(i)) tA = Math.max(tA, i.q / (heure(P[i.id][3]) * o.part)); else if (i.via === 'hdv') max = Math.min(max, lot);
    const cout = k => {
      let c = 0;
      for (const i of ing) {
        const n = i.q * k, p = P[i.id];
        if (i.via === 'coins') c += n;
        else if (i.via === 'pnj') { if (n > 640) return Infinity; c += n * i.pu; }
        else if (i.via === 'hdv') { if (n > (H[i.id]?.[2] ?? 0)) return Infinity; c += n * i.pu; }
        else if (ordre(i)) c += n * (p[1] + 0.1);
        // Achat immédiat : jamais plus que le carnet visible, en une seule fois.
        else { const a = C.acheter(P, i.id, n, 'direct'); if (!a || (p[4]?.length ? !a.profond : n > heure(p[2]) * o.part)) return Infinity; c += a.cout; }
      }
      return c;
    };
    const parLot = tA + tV * lot, haut = Math.floor(Math.min(max / lot, parLot ? (o.heures - attente) / parLot : Infinity, o.budget / cout(1), m === 'pnj' ? 640 / lot : Infinity));
    if (!(haut >= 1)) return null;
    let mieux = null;
    const voir = k => { const c = cout(k), g = net * k * lot - c; if (c <= o.budget && (!mieux || g > mieux.gain)) mieux = { gain: g, mise: c, lots: k }; };
    for (let k = haut; k >= 1; k = Math.min(k - 1, Math.floor(k * 0.85))) voir(k);
    // Puis on affine autour du meilleur.
    if (mieux) for (let b = mieux.lots, p = Math.max(1, Math.ceil(b * 0.01)), k = Math.min(haut, Math.ceil(b * 1.18)); k > b * 0.85; k -= p) voir(k);
    if (!mieux || mieux.gain <= 0) return null;
    const n = mieux.lots * lot;
    return { f, m, id: f.id, n, mise: mieux.mise, gain: mieux.gain, marge: mieux.gain / mieux.mise, vente, heures: attente + mieux.lots * parLot, achat: ing.some(ordre) ? 'ordre' : 'direct', ing };
  }

  // Répartit le budget entre quelques flips différents, sans acheter deux fois le même ingrédient, 40 % au plus sur un seul. Deux essais, le meilleur l'emporte : pas exhaustif.
  function repartir(l, o, cx, max = 5) {
    const essai = cle => {
      const pris = [], deja = new Set();
      let reste = o.budget;
      for (const c of [...l].sort((a, b) => b[cle] - a[cle])) {
        if (pris.length >= max || reste < o.budget * 0.01) break;
        const ids = [c.id, ...c.ing.filter(i => i.via !== 'coins').map(i => i.id)];
        if (ids.some(i => deja.has(i))) continue;
        const r = chiffrer(c.f, c.m, { ...o, budget: Math.min(reste, o.budget * SEUILS.max) }, cx);
        // Un gain de moins de 1 % du meilleur flip ne vaut pas une ligne de plus.
        if (!r || r.gain < 0.01 * l[0].gain) continue;
        pris.push(r); reste -= r.mise; ids.forEach(i => deja.add(i));
      }
      return { l: pris, reste, mise: o.budget - reste, gain: pris.reduce((s, x) => s + x.gain, 0), heures: Math.max(0, ...pris.map(x => x.heures)) };
    };
    return [essai('gain'), essai('marge')].sort((a, b) => b.gain - a.gain)[0];
  }
  // listes : { méthode: flips }. Rend les flips classés par gain, un seul par objet, et la répartition. Les flips risqués sont écartés et comptés.
  function classer(listes, o, cx) {
    const par = new Map();
    let ecartes = 0;
    for (const [m, l] of Object.entries(listes)) for (const f of l) {
      const s = fiabilite(f, cx);
      if (s.niveau === 'risque' && !o.risque) { ecartes++; continue; }
      const c = chiffrer(f, m, o, cx);
      if (c && (!par.has(c.id) || par.get(c.id).gain < c.gain)) par.set(c.id, { ...c, s });
    }
    const l = [...par.values()].sort((a, b) => b.gain - a.gain);
    return { l, ecartes, plan: l.length ? repartir(l, o, cx) : null };
  }

  // Ce qui saute l'attente chez Kat, en jours : wiki (pages Kat et Kat Flower) et texte du jeu, lus le 29 décembre 2026.
  const SAUTS = { KAT_FLOWER: 1, KAT_BOUQUET: 5 };
  // Prix de n exemplaires : achat immédiat au bazar, sinon annonce la moins chère. null si introuvable ou s'il n'y en a pas assez.
  function prixSaut(id, n, { P, H }) {
    if (P?.[id]) { const a = fini(P[id][0]) ? C.acheter(P, id, n, 'direct') : null; return a && (a.profond || !P[id][4]?.length) ? a.cout : null; }
    const h = H?.[id];
    return h && fini(h[0]) && n <= h[2] ? h[0] * n : null;
  }
  // Sauter toute l'attente d'un familier, au moins cher. Un jour entamé compte une Flower entière ; un Bouquet seulement s'il reste cinq jours pleins :
  // aucune source ne dit ce que devient le temps en trop. l = [{ id, n, c }], vide et cout null si le prix est inconnu.
  function sauterKat(f, cx) {
    const jours = Math.ceil(f.duree / 86400);
    let mieux = null;
    for (let b = 0; b * SAUTS.KAT_BOUQUET <= jours; b++) {
      const l = [['KAT_FLOWER', jours - b * SAUTS.KAT_BOUQUET], ['KAT_BOUQUET', b]].filter(x => x[1]).map(([id, n]) => ({ id, n, c: prixSaut(id, n, cx) }));
      if (l.some(x => x.c === null)) continue;
      const cout = l.reduce((s, x) => s + x.c, 0);
      if (!mieux || cout < mieux.cout) mieux = { l, cout };
    }
    return mieux ? { jours, ...mieux, reste: f.gain - mieux.cout } : { jours, l: [], cout: null, reste: null };
  }
  // Ce qui se farme et se vend au bazar : { objet: ressource de data/ressources.js }. Versions enchantées et gemmes taillées comprises, si leur recette ne demande que cette ressource.
  const enchante = id => /^ENCHANTED_/.test(id) || /^(FLAWED|FINE|FLAWLESS)_\w+_GEM$/.test(id);
  function farmables(R, recettes, P) {
    const f = {}, noter = (id, res) => { if (P[id] && R[res]) f[id] = res; };
    for (const id in R) noter(id, id);
    for (const id of ['RED_MUSHROOM', 'BROWN_MUSHROOM']) noter(id, 'MUSHROOM_COLLECTION');
    for (const id in P) if (/^ROUGH_\w+_GEM$/.test(id)) noter(id, 'GEMSTONE_COLLECTION');
    for (let encore = true; encore;) {
      encore = false;
      for (const [id, l] of Object.entries(recettes)) if (!f[id] && P[id] && enchante(id)) for (const r of l) {
        const s = new Set(Object.keys(r.i).map(k => f[k])), [res] = s;
        if (s.size === 1 && res) { f[id] = res; encore = true; break; }
      }
    }
    return f;
  }
  // Fiabilité d'une vente immédiate : mêmes seuils que les flips, sans la file des offres de vente, qui ne la gêne pas.
  function fiabiliteVente(id, cx) {
    const x = cx.P[id]; if (!x || !fini(x[3])) return { l: [], niveau: null };
    const l = fiabilite({ id, ou: 'bazar', volume: heure(x[3]), vente: x[1] }, cx).l.filter(s => s[1] !== 'offres');
    return { l, niveau: l.some(s => s[0] === 2) ? 'risque' : l.length ? 'moyen' : 'bon' };
  }
  // Classement des ventes immédiates de tous les joueurs. n = vendus par heure (moyenne des sept derniers jours, ou l'heure archivée o.heure = { v, p }), coins = n x prix, avant taxe.
  // lot = ce que rapporte la vente immédiate de o.q unités (Calc.vendre). Inconnu = null, classé en dernier.
  function topVentes(P, familles, o) {
    const cle = { nombre: x => x.n, lot: x => x.lot?.net }[o.tri] || (x => x.coins);
    return Object.entries(familles).filter(([id]) => P[id]).map(([id, res]) => {
      const x = P[id], n = (o.heure ? o.heure.v[id] : fini(x[3]) ? heure(x[3]) : null) ?? null, pu = (o.heure ? o.heure.p[id] : x[1]) ?? null;
      return { id, res, n, pu, coins: n === null || pu === null ? null : n * pu, lot: C.vendre(P, id, o.q, o.taxe) };
    }).sort((a, b) => (cle(b) ?? -1) - (cle(a) ?? -1));
  }
  return { farmables, fiabiliteVente, topVentes, SEUILS, SAUTS, ventes, fiabilite, chiffrer, repartir, classer, prixSaut, sauterKat };
})();
if (typeof module === 'object') module.exports = FlipsCalc;
