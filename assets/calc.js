// Calculs purs, sans affichage : utilisés par les pages et par tests/calc.test.js.
// Un prix P[id] = [achat immédiat, vente immédiate, achetés/semaine, vendus/semaine, carnet des ventes [[quantité, prix]…],
//   [unités en offre de vente, unités demandées, nombre d'offres, nombre d'ordres d'achat], carnet des ordres d'achat [[quantité, prix]…] (seulement en direct)]
// Un prix de l'hôtel des ventes H[clé] = [le plus bas, le plus bas sans amélioration, en vente, dont sans amélioration, nom]
if (typeof L === 'undefined') require('./langue.js');
const Calc = (() => {
  const fini = x => typeof x === 'number' && isFinite(x);

  // Réduit la réponse de l'API bazar au format ci-dessus.
  function lirePrix(rep) {
    const p = {};
    for (const [id, x] of Object.entries(rep.products)) {
      const a = x.buy_summary, v = x.sell_summary, s = x.quick_status;
      p[id] = [a[0]?.pricePerUnit ?? null, v[0]?.pricePerUnit ?? null, s.buyMovingWeek, s.sellMovingWeek, a.map(o => [o.amount, o.pricePerUnit]), [s.buyVolume, s.sellVolume, s.buyOrders, s.sellOrders], v.map(o => [o.amount, o.pricePerUnit])];
    }
    return { t: rep.lastUpdated, p };
  }

  // Coût de q unités au bazar. « direct » vide le carnet des ventes ; « ordre » surenchérit de 0,1 sur le meilleur ordre d'achat.
  function acheter(P, id, q, mode) {
    const x = P[id];
    if (!x) return null;
    if (mode === 'ordre' && fini(x[1])) return { cout: q * (x[1] + 0.1), profond: true };
    if (!fini(x[0])) return null;
    if (!x[4]?.length) return { cout: q * x[0], profond: false };
    let reste = q, cout = 0, dernier = x[0];
    for (const [n, pu] of x[4]) {
      const k = Math.min(n, reste);
      cout += k * pu; reste -= k; dernier = pu;
      if (!reste) break;
    }
    return { cout: cout + reste * dernier, profond: !reste };
  }

  // Vente immédiate de q unités : descend dans le carnet des ordres d'achat. taxe en %.
  // null = prix ou quantité inconnus ; carnet trop court = aucun montant, rien n'est extrapolé.
  function vendre(P, id, q, taxe) {
    const x = P[id], l = x?.[6];
    if (!x || !fini(x[1]) || !l?.length || !fini(q) || q <= 0) return null;
    let reste = q, brut = 0;
    for (const [n, pu] of l) { const k = Math.min(n, reste); brut += k * pu; reste -= k; if (!reste) break; }
    if (reste) return { profond: false, visible: q - reste, brut: null, net: null, moyen: null, baisse: null };
    return { profond: true, visible: q, brut, net: brut * (1 - taxe / 100), moyen: brut / q, baisse: 1 - brut / q / l[0][1] };
  }

  // Façon la moins chère d'obtenir q unités : bazar, craft ou, à défaut de bazar, vendeur PNJ.
  function obtenir(C, id, q, vus = []) {
    const { P, J, mode, craft } = C, choix = [];
    const b = acheter(P, id, q, mode);
    if (b) choix.push({ id, q, via: 'bazar', ...b });
    else if (fini(J.pnj[id])) choix.push({ id, q, via: 'pnj', cout: q * J.pnj[id], profond: true });
    if ((craft || !choix.length) && !vus.includes(id)) for (const r of J.recettes[id] || []) {
      if (r.f) continue; // la forge prend des heures : jamais proposée d'office
      const n = Math.ceil(q / r.q), sous = Object.entries(r.i).map(([k, v]) => obtenir(C, k, v * n, [...vus, id]));
      const cout = sous.every(s => fini(s.cout)) ? sous.reduce((a, s) => a + s.cout, 0) : null;
      choix.push({ id, q, via: 'craft', cout, sous, profond: sous.every(s => s.profond) });
    }
    choix.sort((a, b) => (a.cout ?? Infinity) - (b.cout ?? Infinity));
    return choix[0] || { id, q, via: null, cout: null, profond: true };
  }

  // Ressources de base (objets de collection) cachées dans q unités.
  function bruts(J, id, q, out = {}, vus = []) {
    const r = J.bruts.includes(id) || vus.includes(id) ? null : (J.recettes[id] || []).find(r => !Object.keys(r.i).some(k => vus.includes(k)));
    if (!r) out[id] = (out[id] || 0) + q;
    else for (const [k, v] of Object.entries(r.i)) bruts(J, k, v * q / r.q, out, [...vus, id]);
    return out;
  }

  const somme = l => l.reduce((a, x) => a + (x.cout || 0), 0);

  // Ingrédients pour amener n minions du niveau « de » (0 = aucun) au niveau « a ».
  function minion(C, code, de, a, n) {
    const besoin = {}, niveaux = [], impossibles = [];
    for (let t = de + 1; t <= a; t++) {
      const options = (C.J.recettes[`${code}_GENERATOR_${t}`] || []).map(r => {
        const l = Object.entries(r.i).filter(([k]) => !k.includes('_GENERATOR_')).map(([k, v]) => obtenir(C, k, v));
        return { l, cout: somme(l), complet: l.every(x => fini(x.cout)) };
      }).sort((x, y) => y.complet - x.complet || x.cout - y.cout);
      if (!options.length) { impossibles.push(t); continue; }
      niveaux.push({ t, cout: options[0].cout, complet: options[0].complet });
      for (const x of options[0].l) besoin[x.id] = (besoin[x.id] || 0) + x.q * n;
    }
    const liste = Object.entries(besoin).map(([k, q]) => obtenir(C, k, q)).sort((x, y) => (y.cout || 0) - (x.cout || 0));
    const brut = {};
    for (const [k, q] of Object.entries(besoin)) bruts(C.J, k, q, brut);
    return {
      liste, niveaux, impossibles, total: somme(liste), sansPrix: liste.filter(x => !fini(x.cout)),
      bruts: Object.entries(brut).map(([id, q]) => ({ id, q: Math.ceil(q - 1e-9) })).sort((x, y) => y.q - x.q),
    };
  }

  const heure = x => (x || 0) / 168;
  function finir(f, o) {
    f.marge = f.gain / f.cout;
    // Sans volume connu (hôtel des ventes), on compte un seul exemplaire.
    f.unites = Math.floor(Math.min(o.budget / f.cout, f.volume ?? 1));
    f.plafond = f.gain * f.unites;
    f.suspect = f.marge > 1;
    return f;
  }

  // Acheter par ordre, revendre par offre.
  function flipsBazar(P, o) {
    const l = [];
    for (const [id, x] of Object.entries(P)) {
      if (!fini(x[0]) || !fini(x[1])) continue;
      const cout = x[1] + 0.1, vente = x[0] - 0.1, gain = vente * (1 - o.taxe / 100) - cout;
      if (gain > 0) l.push(finir({ id, cout, vente, gain, volume: heure(Math.min(x[2], x[3])) }, o));
    }
    return l;
  }

  // Net touché pour un achat immédiat (BIN) vendu v : frais de mise en vente, puis 1 % à l'encaissement au-dessus d'1 M.
  function netHdv(v) {
    return v - v * (v < 1e7 ? 0.01 : v <= 1e8 ? 0.02 : 0.025) - (v > 1e6 ? Math.min(v * 0.01, v - 1e6) : 0);
  }

  // M = { P, H, pnj } : prix du bazar, de l'hôtel des ventes et des vendeurs PNJ.
  function payer(M, id, mode) {
    if (id === 'SKYBLOCK_COIN') return { pu: 1, via: 'coins' };
    const x = M.P[id];
    // Un ordre d'achat à moins de la moitié du prix immédiat a peu de chances d'être servi : on compte alors l'achat immédiat.
    if (x) return mode === 'ordre' && fini(x[1]) && !(x[0] > 2 * x[1]) ? { pu: x[1] + 0.1, via: 'bazar', vol: heure(x[3]) } : fini(x[0]) ? { pu: x[0], via: 'bazar', vol: heure(x[2]) } : null;
    if (fini(M.pnj?.[id])) return { pu: M.pnj[id], via: 'pnj' };
    return fini(M.H?.[id]?.[0]) ? { pu: M.H[id][0], via: 'hdv' } : null;
  }
  function revendre(M, id, o) {
    const x = M.P[id];
    if (x) {
      const v = o.vente === 'direct' ? x[1] : fini(x[0]) ? x[0] - 0.1 : null;
      return fini(v) ? { vente: v, net: v * (1 - o.taxe / 100), ou: 'bazar', vol: heure(o.vente === 'direct' ? x[3] : x[2]) } : null;
    }
    const h = M.H?.[id];
    return h && fini(h[1]) ? { vente: h[1], net: netHdv(h[1]), ou: 'hdv', vol: null, stock: h[3] } : null;
  }

  // Coût d'achat de n exemplaires. En achat immédiat au bazar, le carnet des ventes est parcouru : le prix monte avec la quantité.
  function achat(M, id, n, mode) {
    const a = payer(M, id, mode);
    // À l'hôtel des ventes, impossible d'acheter plus d'exemplaires qu'il n'y en a.
    if (!a || (a.via === 'hdv' && n > M.H[id][2])) return null;
    const b = a.via === 'bazar' && a.pu === M.P[id][0] ? acheter(M.P, id, n, 'direct') : { cout: a.pu * n, profond: true };
    return { ...a, c: b.cout, mince: !b.profond && !!M.P[id][4]?.length };
  }

  // Se procurer n exemplaires : achat, ou fabrication si o.etages (les recettes) et si elle revient au moins 1 % moins cher.
  // Rend un arbre { id, n, achat, craft, c, fils, k, r } : fils = ingrédients si l'objet est fabriqué, k = quantité obtenue par lots entiers.
  // o.choix[id] impose 'achat' ou 'craft' ; o.tout calcule les deux coûts partout, même quand l'un est battu.
  const MAX_ORDRE = 71680;
  function procurer(M, id, n, o, vus) {
    const a = achat(M, id, n, o.achat), d = { id, n, achat: a ? a.c : null, via: a?.via, mince: a?.mince, craft: null, c: a ? a.c : Infinity, fils: null };
    if (o.etages && a?.via !== 'coins' && vus.length < 5 && !vus.includes(id)) {
      const choix = o.choix?.[id] || (vus.length ? o.defaut : 'craft');
      let fils = null;
      for (const r of o.etages[id] || []) {
        // La forge n'est proposée que pour l'objet demandé, jamais pour un ingrédient.
        if (!r.f === !!(o.forge && !vus.length)) continue;
        const k = Math.ceil(n / r.q), l = [], max = o.tout ? Infinity : Math.min(d.craft ?? Infinity, d.c);
        let c = 0, ok = true;
        for (const [j, q] of Object.entries(r.i)) {
          const s = q * k <= MAX_ORDRE ? procurer(M, j, q * k, o, [...vus, id]) : null;
          if (!s || (c += s.c) >= max) { ok = false; break; }
          l.push(s);
        }
        if (ok && c < (d.craft ?? Infinity)) { d.craft = c; d.k = k * r.q; d.r = r; fils = l; }
      }
      if (fils && (choix === 'craft' || (choix !== 'achat' && d.craft < d.c * 0.99) || d.achat === null)) { d.fils = fils; d.c = d.craft; }
    }
    return isFinite(d.c) ? d : null;
  }
  // Additionne ce qu'il faut acheter (achats) et fabriquer (etages, ingrédients avant résultat).
  function aplatir(d, achats, etages) {
    if (!d.fils) { achats[d.id] = (achats[d.id] || 0) + d.n; return; }
    for (const f of d.fils) aplatir(f, achats, etages);
    const e = etages.find(y => y[0] === d.id);
    if (e) e[1] += d.k; else etages.push([d.id, d.k]);
  }

  // Détail d'un craft pour n exemplaires : arbre des étapes, liste d'achats regroupée, coût et gain.
  function arbre(P, J, id, n, o) {
    const M = { P, H: o.H, pnj: J.pnj }, d = procurer(M, id, n, { ...o, etages: J.recettes, tout: true, choix: { ...o.choix, [id]: 'craft' } }, []);
    if (!d?.fils) return null;
    const achats = {}, etages = [], r = revendre(M, id, o);
    aplatir(d, achats, etages);
    const liste = Object.entries(achats).map(([i, q]) => ({ id: i, n: q, ...achat(M, i, q, o.achat) })), cout = liste.reduce((s, x) => s + (x.c ?? Infinity), 0);
    return { d, liste, etages, cout, n: d.k, vente: r && r.vente * d.k, gain: r && r.net * d.k - cout, frais: r && (r.vente - r.net) * d.k, ou: r?.ou, stock: r?.stock };
  }
  // Ce qu'il faut fabriquer avant l'objet, dans l'ordre : [{ id, k, i }], k = nombre obtenu, i = ingrédients pour ce nombre. « d » : racine d'un arbre.
  function avant(d) {
    const m = new Map(), l = [], vus = new Set();
    (function lire(x) { for (const y of x.fils || []) { if (!y.fils) continue; const e = m.get(y.id) || { id: y.id, k: 0, i: {} }; m.set(y.id, e); e.k += y.k; for (const z of y.fils) e.i[z.id] = (e.i[z.id] || 0) + z.n; lire(y); } })(d);
    const poser = id => { if (!m.has(id) || vus.has(id)) return; vus.add(id); Object.keys(m.get(id).i).forEach(poser); l.push(m.get(id)); };
    for (const id of m.keys()) poser(id);
    return l;
  }
  // Toutes les façons d'obtenir n exemplaires, pour comparer.
  function comparer(P, J, id, n, o) {
    const M = { P, H: o.H, pnj: J.pnj }, l = [], x = P[id];
    if (x && fini(x[0])) { const b = acheter(P, id, n, 'direct'); l.push(['Achat immédiat au bazar', b.cout, !b.profond && !!x[4]?.length]); }
    if (x && fini(x[1])) l.push(["Ordre d'achat au bazar", (x[1] + 0.1) * n]);
    if (fini(J.pnj?.[id])) l.push(['Vendeur PNJ', J.pnj[id] * n]);
    if (!x && M.H?.[id] && n <= M.H[id][2]) l.push(['Hôtel des ventes', M.H[id][0] * n]);
    const c = procurer(M, id, n, { ...o, etages: J.recettes, tout: true, choix: {} }, []);
    if (c?.craft != null) l.push(['Fabrication', c.craft]);
    return l.sort((a, b) => a[1] - b[1]);
  }

  // Réunir des ingrédients { id: quantité } pour revendre q exemplaires de « id ».
  function assembler(M, id, q, i, o, plus) {
    const r = revendre(M, id, o), ing = [];
    if (!r) return null;
    let cout = 0, volume = r.vol;
    const achats = {}, etages = [];
    for (const [k, v] of Object.entries(i)) {
      const s = procurer(M, k, v, o, [id]);
      if (!s) return null;
      aplatir(s, achats, etages);
    }
    for (const [k, v] of Object.entries(achats)) {
      const a = achat(M, k, v, o.achat);
      if (!a) return null;
      cout += a.c / q;
      if (a.vol !== undefined && volume !== null) volume = Math.min(volume, a.vol * q / v);
      ing.push({ id: k, q: v, pu: a.c / v, via: a.via });
    }
    return { id, cout, vente: r.vente, gain: r.net - cout, volume, ing, etages, parCraft: q, ou: r.ou, stock: r.stock, ...plus };
  }

  // Historique des prix : 64 fichiers, chaque objet toujours dans le même.
  const tranche = id => [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 64, 7);
  // Tous les points sur 2 jours (un par quart d'heure), un par heure sur 14 jours, un toutes les 6 heures sur 60 jours, puis un par jour. Rend les index gardés.
  function eclaircir(t, maintenant) {
    let dernier = null;
    return t.map((x, i) => i).filter(i => {
      const age = (maintenant - t[i]) / 864e5, pas = age <= 2 ? 0 : age <= 14 ? 36e5 : age <= 60 ? 216e5 : 864e5, c = pas ? pas + ':' + Math.floor(t[i] / pas) : null;
      if (c && c === dernier) return false;
      dernier = c; return true;
    });
  }
  function mediane(l) {
    const s = l.filter(fini).sort((a, b) => a - b), m = s.length >> 1;
    return s.length ? s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2 : null;
  }
  const garder = (l, o) => l.filter(f => f && f.cout > 0 && f.gain > 0).map(f => finir(f, o));
  const meilleur = l => l.filter(Boolean).sort((a, b) => b.gain - a.gain)[0];

  // Acheter les ingrédients, fabriquer (ou forger si o.forge), revendre au bazar ou, à défaut, à l'hôtel des ventes (o.H).
  function flipsCraft(P, J, o) {
    const M = { P, H: o.H, pnj: J.pnj };
    o = { ...o, etages: o.etages && J.recettes };
    return garder(Object.entries(J.recettes).map(([id, rs]) => meilleur(rs.filter(r => !r.f === !o.forge).map(r => assembler(M, id, r.q, r.i, o, { forge: r.f || 0, req: J.req?.[id] })))), o);
  }

  // Forge : gain par heure sur tous les emplacements, avec la réduction de durée du joueur.
  function flipsForge(P, J, o) {
    return flipsCraft(P, J, { ...o, forge: true }).map(f => {
      f.duree = f.forge * (1 - o.rapide / 100);
      f.unites = f.volume === null ? f.unites : Math.min(o.slots, Math.floor(o.budget / f.cout));
      // À l'hôtel des ventes on ne vend pas un exemplaire par minute : au moins une heure par vente.
      f.plafond = f.gain * f.unites / Math.max(f.duree / 3600, f.volume === null ? 1 : 1 / 60);
      return f;
    }).filter(f => f.volume === null || f.volume * f.duree / 3600 >= 1);
  }

  // Kat : familier acheté à l'hôtel des ventes, amélioré, revendu. Remise de 0,3 % par niveau sur les coins.
  function flipsKat(M, K, o) {
    return garder(Object.entries(K).map(([id, [de, prix, s, i]]) => assembler(M, id, 1, { [de]: 1, SKYBLOCK_COIN: prix * (1 - 0.003 * o.niveau), ...i }, o, { duree: s, de })), o)
      .map(f => { f.plafond = f.unites * f.gain / Math.max(f.duree / 3600, 1); return f; });
  }

  // Livres : 2 livres identiques donnent le niveau suivant. L = niveau maximal atteignable en combinant.
  function flipsLivres(P, L, o) {
    const l = [];
    for (const [n, max] of Object.entries(L)) for (let t = 2; t <= max; t++)
      l.push(meilleur(Array.from({ length: t - 1 }, (_, k) => assembler({ P }, `ENCHANTMENT_${n}_${t}`, 1, { [`ENCHANTMENT_${n}_${k + 1}`]: 2 ** (t - k - 1) }, o))));
    return garder(l, o);
  }

  // Boutiques des PNJ : 640 exemplaires par jour au plus. gain par jour dans « plafond ».
  const LIMITE_PNJ = 640;
  function flipsPnj(M, B, o) {
    const par = {};
    for (const [id, q, i, pnj] of B) (par[id] ||= []).push(assembler(M, id, q, i, o, { pnj }));
    return garder(Object.values(par).map(meilleur), o).map(f => {
      f.unites = Math.floor(Math.min(o.budget / f.cout, f.volume === null ? 1 : f.volume * 24, LIMITE_PNJ));
      f.plafond = f.gain * f.unites;
      return f;
    });
  }

  // L'inverse : acheter aux joueurs, revendre au prix fixe des PNJ, sans taxe, 500 M par jour au plus.
  function flipsPnjInverse(M, V, o) {
    return garder(Object.entries(V).map(([id, vente]) => {
      const a = payer({ P: M.P, H: M.H }, id, o.achat);
      return a && { id, cout: a.pu, vente, gain: vente - a.pu, volume: a.vol ?? null, ou: a.via, stock: M.H?.[id]?.[2] };
    }), o).map(f => {
      f.unites = Math.floor(Math.min(o.budget / f.cout, f.volume === null ? 1 : f.volume * 24, 5e8 / f.vente));
      f.plafond = f.gain * f.unites;
      return f;
    });
  }

  // Bazar avancé : temps pour remplir un ordre puis écouler l'offre, en ne captant qu'une part du marché.
  function flipsAvance(P, o) {
    return flipsBazar(P, o).map(f => {
      const x = P[f.id], c = x[5], part = o.part / 100, tA = 1 / (heure(x[3]) * part), tV = 1 / (heure(x[2]) * part);
      f.unites = Math.floor(Math.min(o.budget / f.cout, o.duree / (tA + tV)));
      f.tAchat = f.unites * tA; f.tVente = f.unites * tV;
      f.plafond = f.gain * f.unites / (f.tAchat + f.tVente);
      f.total = f.gain * f.unites;
      // Jours d'achats déjà couverts par les offres en place : au-delà, la revente risque de traîner.
      f.stockJours = c ? c[0] / (x[2] / 7) : null;
      f.offres = c?.[2]; f.ordres = c?.[3];
      return f;
    }).filter(f => f.unites > 0);
  }

  // Variations entre deux relevés du bazar : prix moyen entre achat et vente immédiats.
  function mouvements(P, avant) {
    const l = [];
    for (const [id, x] of Object.entries(P)) {
      const m = fini(x[0]) && fini(x[1]) ? (x[0] + x[1]) / 2 : null, a = avant[id];
      if (m && a) l.push({ id, avant: a, prix: m, ecart: m - a, pct: m / a - 1, volume: heure(Math.min(x[2], x[3])) });
    }
    return l;
  }
  const milieux = P => Object.fromEntries(Object.entries(P).filter(([, x]) => fini(x[0]) && fini(x[1])).map(([id, x]) => [id, +((x[0] + x[1]) / 2).toPrecision(5)]));

  // Composteur : 4 000 de matière et 2 000 de carburant par compost, un compost toutes les 10 minutes, avant améliorations.
  function composteur(P, F, o) {
    const cout = t => Object.entries(t).map(([id, n]) => { const a = payer({ P }, id, o.achat); return a && { id, n, parUnite: a.pu / n, vol: a.vol }; }).filter(Boolean).sort((a, b) => a.parUnite - b.parUnite);
    const parH = 6 * (1 + 0.2 * o.vitesse), reduc = 1 - 0.01 * o.reduction, produit = 1 + 0.03 * o.multi, r = revendre({ P }, 'COMPOST', o);
    const matiere = cout(F.matiere), carburant = cout(F.carburant), besoinM = 4000 * reduc, besoinC = 2000 * reduc;
    // On écarte ce que le marché ne fournit pas au rythme du composteur.
    const assez = (l, b) => l.find(x => x.vol * x.n >= parH * b) || null;
    const m = assez(matiere, besoinM), c = assez(carburant, besoinC);
    if (!r || !m || !c) return null;
    const cout1 = m.parUnite * besoinM + c.parUnite * besoinC;
    return { matiere, carburant, m, c, besoinM, besoinC, parHeure: parH * produit, recette: r.net * produit, vente: r.vente, cout: cout1, gainHeure: (r.net * produit - cout1) * parH, qM: besoinM * parH / m.n, qC: besoinC * parH / c.n };
  }

  // Fusion : pour chaque éclat obtenu, toutes les paires qui le donnent. E = éclats, R = recettes [résultat, condition, condition, aussi par numéro].
  // Long sur téléphone : la page peut avancer éclat par éclat avec « etapesFusions », le résultat est le même.
  function preparerFusions(E, R) { const g = etapesFusions(E, R); for (;;) { const x = g.next(); if (x.done) return x.value; } }
  function* etapesFusions(E, R) {
    const rang = e => 'CUREL'.indexOf(e.id[0]) * 1000 + +e.id.slice(1).split('-')[0], num = new Map(E.map((e, i) => [e.n, i])), RAR = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];
    const vrai = (e, m) => {
      if (m === '*') return true;
      const [t, v] = [m[0], m.slice(2)];
      if (t === 's') return e.n === v;
      if (t === 'f') return e.f.includes(v);
      if (t === 'c') return e.c === v;
      if (t === 'm') return !!e.m;
      const r = 'CUREL'.indexOf(e.id[0]), k = RAR.indexOf(v.replace('+', ''));
      return v.endsWith('+') ? r >= k : r === k;
    };
    const ok = (e, [op, ...l]) => op === '|' ? l.some(m => vrai(e, m)) : l.every(m => vrai(e, m));
    // Une même condition sert à beaucoup de règles : lue une seule fois.
    const lues = new Map(), lire = c => { const k = c.join(); if (!lues.has(k)) lues.set(k, E.map(e => ok(e, c))); return lues.get(k); };
    const regles = R.filter(r => num.has(r[0])).map(([n, a, b, g]) => ({ i: num.get(n), g, a: lire(a), b: lire(b) }))
      .sort((x, y) => x.g - y.g || rang(E[y.i]) - rang(E[x.i]));
    const out = E.map(() => []), cam = num.get('Chameleon');
    const rangs = E.map(rang);
    for (let i = 0; i < E.length; i++) { yield; const miennes = regles.filter(r => r.a[i] || r.b[i]); for (let j = i; j < E.length; j++) {
      const pris = [], ajouter = (k, q) => { if (k !== undefined && k !== i && k !== j && !pris.includes(k) && pris.length < 3) { pris.push(k); out[k].push([i, j, q]); } };
      if (i === cam || j === cam) { if (i !== j) for (const n of E[i === cam ? j : i].x) ajouter(num.get(n), 1); continue; }
      for (const r of miennes) if (pris.length === 3) break; else if ((r.a[i] && r.b[j]) || (r.a[j] && r.b[i])) ajouter(r.i, 2);
      const a = E[i], b = E[j];
      let s = a.c !== b.c ? [a.s, b.s] : a.id[0] === b.id[0] ? (a.s === b.s ? [a.s] : []) : [rangs[i] > rangs[j] ? a.s : b.s];
      s = [...new Set(s.filter(Boolean).map(n => num.get(n)))].filter(k => k !== undefined && k !== i && k !== j && !pris.includes(k));
      // Les sources ne s'accordent pas sur l'ordre des résultats : sans place pour tous, on n'en promet aucun.
      if (s.length <= 3 - pris.length) for (const k of s) ajouter(k, 1);
    } }
    return { E, out };
  }
  function flipsFusion(P, { E, out }, o) {
    const pr = E.map(e => payer({ P }, e.b, o.achat));
    return garder(out.map((l, k) => {
      let b = null, c = Infinity;
      for (const f of l) {
        const x = pr[f[0]], y = pr[f[1]];
        if (!x || !y) continue;
        const n = (x.pu * E[f[0]].k + y.pu * E[f[1]].k) / f[2], v = Math.min(x.vol / E[f[0]].k, y.vol / E[f[1]].k) * f[2];
        if (n < c && v >= (o.vol || 0)) { c = n; b = f; }
      }
      if (!b) return null;
      const i = {};
      for (const z of [b[0], b[1]]) i[E[z].b] = (i[E[z].b] || 0) + E[z].k;
      return assembler({ P }, E[k].b, b[2], i, o);
    }), o);
  }

  // Améliorer un objet nu (livres, livres de patate, recombobulator) puis le revendre au prix de l'annonce améliorée la moins chère.
  function flipsAmelioration(M, A, L, o) {
    const livre = (n, t) => {
      const d = payer({ P: M.P }, `ENCHANTMENT_${n}_${t}`, o.achat)?.pu ?? Infinity;
      return t > 1 && t <= (L[n] || 0) ? Math.min(d, 2 * livre(n, t - 1)) : d;
    };
    const cher = id => payer({ P: M.P }, id, o.achat)?.pu ?? Infinity, par = {};
    for (const [id, vente, recomb, patates, ench] of A) {
      const base = M.H[id]?.[1];
      if (!fini(base)) continue;
      const etapes = [];
      if (recomb) etapes.push(['Recombobulator 3000', cher('RECOMBOBULATOR_3000')]);
      if (patates) etapes.push([`${Math.min(patates, 10)} × Hot Potato Book`, Math.min(patates, 10) * cher('HOT_POTATO_BOOK')]);
      if (patates > 10) etapes.push([`${patates - 10} × Fuming Potato Book`, (patates - 10) * cher('FUMING_POTATO_BOOK')]);
      for (const [k, n] of Object.entries(ench)) etapes.push([`${k.replace(/^ultimate_/i, '').replace(/_/g, ' ').toLowerCase().replace(/^./, c => c.toUpperCase())} ${n}`, livre(k.toUpperCase(), n)]);
      const cout = etapes.reduce((a, e) => a + e[1], base);
      if (!etapes.length || !isFinite(cout)) continue;
      const f = { id, cout, base, vente, gain: netHdv(vente) - cout, volume: null, etapes: etapes.sort((a, b) => b[1] - a[1]), ou: 'hdv', stock: M.H[id][3] };
      if (!par[id] || f.gain > par[id].gain) par[id] = f;
    }
    return garder(Object.values(par), o);
  }

  // Annonces d'un relevé sous le reste du marché : revente juste sous l'annonce suivante. Secours de l'outil Hôtel des ventes quand l'API est injoignable.
  function flipsHdv(F, o) {
    return garder(F.map(([id, cout, suivant, uuid, stock, plus]) => ({ id, cout, vente: suivant - 1, gain: netHdv(suivant - 1) - cout, volume: null, uuid, stock, plus, ou: 'hdv' })), o);
  }
  // Gagner des coins. Formes compressées d'un objet : recettes à un seul ingrédient, sans la forge qui prend des heures, { ingrédient: [[résultat, nombre obtenu par unité]] }.
  function compacter(recettes) {
    const c = {};
    for (const [id, l] of Object.entries(recettes)) for (const r of l) { const i = Object.entries(r.i); if (!r.f && i.length === 1 && i[0][1] > r.q) (c[i[0][0]] ||= []).push([id, r.q / i[0][1]]); }
    return c;
  }
  // Meilleure revente d'une unité : bazar, PNJ, forme compressée ou hôtel des ventes. M = { P, H, pnj, compact }. Le bazar ne compte que si l'objet s'échange (2 000 par semaine).
  function valeur(M, id, o, fond = 4) {
    const x = M.P[id], l = [];
    if (x) {
      const ordre = o.ordre && fini(x[0]) && fini(x[1]) && x[0] <= 2 * x[1] && x[2] >= 2000, v = ordre ? x[0] - 0.1 : x[1];
      if (fini(v) && (fond === 4 || x[3] >= 2000)) l.push({ pu: v * (1 - o.taxe), via: ordre ? 'ordre' : 'bazar', forme: id });
    } else if (M.H[id]?.[3] >= 3) l.push({ pu: netHdv(M.H[id][1]), via: 'hdv', forme: id });
    if (fini(M.pnj[id])) l.push({ pu: M.pnj[id], via: 'pnj', forme: id });
    if (fond) for (const [r, n] of M.compact[id] || []) if (M.P[r]) { const v = valeur(M, r, o, fond - 1); if (v) l.push({ ...v, pu: v.pu * n }); }
    return l.length ? l.reduce((a, b) => b.pu > a.pu ? b : a) : null;
  }
  // Durée pour miner un bloc, en ticks : 4 au moins, ou 1 si la vitesse dépasse 60 fois la solidité.
  const ticks = (solidite, vitesse) => vitesse > 60 * solidite ? 1 : Math.max(4, Math.round(30 * solidite / vitesse));
  // Magic Find augmente la probabilité de tout butin sous 100 % (500 au maximum). À l'hôtel des ventes, on compte 2 ventes par heure et par objet au plus ; le surplus vaut le prix PNJ.
  const VENTES_HDV = 2;
  // Gain d'une tâche. r = réglages, rythme = unités par heure choisies par le joueur. unite : gain par bloc, créature ou objet ; heure : null si le rythme est inconnu.
  function gainTache(M, t, r, butins, rythme) {
    const lignes = [], sans = [], met = (id, q, chance, n, fixe) => { const v = valeur(M, id, r); if (v) lignes.push({ id, q, chance, n, fixe, ...v, gain: v.pu * q }); else sans.push(id); };
    let parHeure = rythme || null, suppose = false;
    if (t.c) { parHeure = r.blocs * 3600; for (const [i, q] of t.c) met(i, q * (1 + r.ferme / 100)); }
    else if (t.b) {
      const [i, q, s] = t.b, n = q * (1 + r.fortune / 100), p = t.g ? r.pristine / 100 : 0;
      parHeure = 72000 / ticks(s, r.vitesse) * r.part;
      met(i, n * (1 - p)); if (p) met(t.g, n * p);
    } else if (t.k) {
      const [connus, inconnus] = butins[t.k];
      if (t.t) met(...t.t);
      for (const [i, q, c, fixe] of connus) if (i !== t.t?.[0]) met(i, q * c / 100 * (c < 100 && !fixe ? 1 + (r.magie || 0) / 100 : 1), c, q, fixe);
      sans.push(...inconnus);
      if (!parHeure && t.h) { parHeure = t.h; suppose = true; }
    } else if (t.o) met(t.o, 1);
    else return null;
    if (!lignes.length) return { lignes, sans, unite: null, heure: null, parHeure, suppose, rare: 0 };
    lignes.sort((a, b) => b.gain - a.gain);
    // t.v : coins reçus directement ; t.n : coût fixe ; t.a : objets à acheter, le moins cher de chaque liste.
    const achats = (t.a || []).map(([l, q]) => { const [id, pu] = l.map(i => [i, M.P[i]?.[0]]).filter(x => x[1]).sort((a, b) => a[1] - b[1])[0] || []; return { id, q, pu }; });
    if (t.i || achats.some(a => !a.id)) return { lignes, sans, unite: null, heure: null, parHeure, suppose, rare: 0 };
    const frais = (t.n || 0) + achats.reduce((s, a) => s + a.q * a.pu, 0), brut = lignes.reduce((a, l) => a + l.gain, 0) + (t.v || 0), unite = brut - frais;
    const perte = l => l.via === 'hdv' ? Math.max(0, l.q * parHeure - VENTES_HDV) * (l.pu - (M.pnj[l.id] || 0)) : 0, trop = parHeure ? lignes.reduce((a, l) => a + perte(l), 0) : 0;
    return { lignes, sans, achats, frais, unite, parHeure, suppose, trop, heure: parHeure ? unite * parHeure - trop : null, rare: brut ? lignes.reduce((a, l) => a + (l.chance < 1 ? l.gain : 0), 0) / brut : 0 };
  }
  // Gain par heure d'une session notée par le joueur, aux prix du moment.
  function gainMesure(M, m, r) {
    const l = m.objets.map(([i, q]) => [i, q, valeur(M, i, r)]);
    return { heure: ((m.coins || 0) + l.reduce((a, x) => a + (x[2] ? x[2].pu * x[1] : 0), 0)) * 60 / m.min, sans: l.filter(x => !x[2]).map(x => x[0]) };
  }
  // Élections, d'après le calendrier du jeu : une année dure 124 h réelles, un jour 20 minutes. Le vote numéroté A ouvre le 27 du 6e mois de l'année A et ferme le 27 du 3e mois de l'année suivante.
  const EPOQUE = 1560275700e3, AN = 446400e3, FERME = 88 * 1200e3, OUVRE = 181 * 1200e3;
  const fermeture = a => EPOQUE + a * AN + FERME, ouverture = a => EPOQUE + (a - 1) * AN + OUVRE;
  // annee : prochaine élection à se conclure. Le maire en poste vient de l'année précédente.
  function calendrier(t) {
    const annee = Math.floor((t - EPOQUE - FERME) / AN) + 1;
    return { annee, precedente: fermeture(annee - 1), ouverture: ouverture(annee), fermeture: fermeture(annee), suivante: ouverture(annee + 1), ouvert: t >= ouverture(annee) };
  }
  // Variation d'un prix entre les 24 h avant un mandat et le mandat lui-même, pour chaque mandat complet et bien couvert. l = [[date, prix], …].
  function effetMandat(l, annee) {
    const a = fermeture(annee), avant = l.filter(p => p[0] >= a - 864e5 && p[0] < a), pendant = l.filter(p => p[0] >= a && p[0] < a + AN);
    if (avant.length < 3 || pendant.length < 6 || pendant.at(-1)[0] - pendant[0][0] < AN * 0.7) return null;
    return mediane(pendant.map(p => p[1])) / mediane(avant.map(p => p[1])) - 1;
  }
  // Ventes conclues, pour les prix de référence. V = { o: [minutes observées], s: { 'clé|signature': [[minute, prix], …] } }, 16 ventes par signature et 7 jours au plus.
  // L'API ne montre que la dernière minute : un relevé vaut une minute d'observation, le volume par jour en est déduit.
  const cleVente = (cle, s) => s ? `${cle}|${s}` : cle;
  function noterVentes(V, t, ventes) {
    const m = Math.round(t / 6e4);
    if (V.o.includes(m)) return V;
    V.o.push(m); V.o.sort((a, b) => a - b);
    for (const v of ventes) {
      if (v.s === null) continue;
      const l = V.s[cleVente(v.cle, v.s)] ||= [], p = +v.pu.toPrecision(4), q = Math.round(v.t / 6e4);
      l.push([q, p]); l.sort((a, b) => a[0] - b[0]); if (l.length > 16) l.shift();
    }
    return V;
  }
  function elaguerVentes(V, t, max = 8000) {
    const m = t / 6e4 - 7 * 1440;
    V.o = V.o.filter(x => x > m);
    V.s = Object.fromEntries(Object.entries(V.s).map(([k, l]) => [k, l.filter(x => x[0] > m)]).filter(([, l]) => l.length).sort((a, b) => b[1].length - a[1].length || b[1].at(-1)[0] - a[1].at(-1)[0]).slice(0, max));
    return V;
  }
  // Ventes par jour d'une signature, ou null si rien n'a été observé.
  function volumeVentes(V, k) {
    const l = V.s[k] || [], depuis = l.length === 16 ? l[0][0] : -Infinity, minutes = V.o.filter(m => m >= depuis).length;
    return minutes ? l.length / minutes * 1440 : null;
  }
  // Prix de revente d'une annonce x. bas : annonce la moins chère d'un exemplaire comparable, fiable : assez d'annonces pour s'y fier seule, mode : 'auto' (la plus prudente des deux références), 'annonces' ou 'ventes'.
  function estimer(x, bas, fiable, V, mode = 'auto') {
    const k = cleVente(x.cle, x.s), l = x.s === null ? [] : V.s[k] || [], med = l.length >= 4 ? mediane(l.map(v => v[1])) : null;
    const choix = [mode !== 'ventes' && fini(bas) && (fiable || mode === 'auto' && med !== null) && ['annonces', bas - 1], mode !== 'annonces' && med !== null && ['ventes', med]].filter(Boolean).sort((a, b) => a[1] - b[1])[0];
    if (!choix) return null;
    const vente = choix[1] * (x.n || 1), cout = x.pu * (x.n || 1), gain = netHdv(vente) - cout;
    return { par: choix[0], vente, cout, gain, marge: gain / cout, bas: fini(bas) ? bas : null, med, ventes: l, parJour: x.s === null ? null : volumeVentes(V, k) };
  }
  // Annonces nouvelles sous leur prix de référence. H : { clé: [plus bas, plus bas nu, nombre, dont nus] }.
  function encheres(L, H, V, mode) {
    const autres = {};
    for (const x of L) if (x.bin) (autres[x.cle] ||= []).push(x);
    return L.map(x => {
      const h = H[x.cle], nus = h && fini(h[1]) && h[3] >= 3;
      // Un exemplaire amélioré vaut au moins le prix du nu : la référence reste prudente. Une variante inconnue n'est comparée à rien.
      const a = (autres[x.cle] || []).filter(y => y.uuid !== x.uuid && !y.variante).map(y => y.pu), l = [...(nus ? [h[0], h[1]] : []), ...a];
      const r = estimer(x, l.length && !x.variante ? Math.min(...l) : null, nus || a.length >= 3, V, mode);
      return r && r.gain > 0 ? { ...x, ...r, stock: h?.[2] ?? null } : null;
    }).filter(Boolean);
  }
  // Ventes récentes conclues sous l'annonce nue la moins chère du moment.
  function flipsRecents(V, H, o) {
    return garder(V.map(([id, cout, t, plus]) => { const v = H[id]?.[1]; return fini(v) && H[id][3] >= 3 ? { id, cout, vente: v, gain: netHdv(v) - cout, volume: null, t, plus, stock: H[id][3], ou: 'hdv' } : null; }), o);
  }

  // Ananke Feather : 150 000 points sur la jauge RNG de la table d'expérimentation.
  function ananke(M, R, o) {
    const plume = M.H?.ANANKE_FEATHER?.[0];
    if (!fini(plume)) return null;
    return { plume, liste: R.map(([id, xp]) => { const r = revendre(M, id, o), n = xp / 150000; return r && { id, xp, plumes: n, cout: n * plume, vente: r.vente, gain: r.net - n * plume, valeur: r.net / n, volume: r.vol, ou: r.ou, stock: r.stock }; }).filter(Boolean).sort((a, b) => b.valeur - a.valeur) };
  }

  // Ordre de visite : plus proche voisin puis 2-opt, distances à vol d'oiseau.
  function tournee(pts, depart) {
    const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    const reste = pts.slice(), r = [depart];
    while (reste.length) {
      let m = 0;
      for (let i = 1; i < reste.length; i++) if (d(r.at(-1), reste[i]) < d(r.at(-1), reste[m])) m = i;
      r.push(reste.splice(m, 1)[0]);
    }
    for (let mieux = true, tours = 0; mieux && tours < 60; tours++) {
      mieux = false;
      for (let i = 1; i < r.length - 1; i++) for (let j = i + 1; j < r.length; j++) {
        const fin = r[j + 1], avant = d(r[i - 1], r[i]) + (fin ? d(r[j], fin) : 0), apres = d(r[i - 1], r[j]) + (fin ? d(r[i], fin) : 0);
        if (apres < avant - 1e-6) { r.splice(i, j - i + 1, ...r.slice(i, j + 1).reverse()); mieux = true; }
      }
    }
    return r.slice(1);
  }

  // Ordre de visite à pied : M = une île de data/marches.js, reste = indices à visiter, ok(warp) dit si le warp est utilisable.
  // Entre deux fairy souls, on marche ou on reprend un warp, compté « retour » blocs. Recherche rapide, pas exhaustive.
  function pasAPied(M, ok, retour) {
    const warps = M.w.filter(w => ok(w[0])), deps = warps.length ? warps : M.w.slice(0, 1), memo = new Map();
    const depuisWarp = j => { if (!memo.has(j)) memo.set(j, deps.map(w => ({ w: w[0], d: w[j + 1] })).filter(x => x.d >= 0).sort((a, b) => a.d - b.d)[0] || { w: deps[0][0], d: 5000 }); return memo.get(j); };
    return (i, j) => { const v = depuisWarp(j), m = i < 0 ? -1 : M.s[i][j]; return m >= 0 && m <= v.d + retour ? { d: m, w: null, c: m } : { d: v.d, w: v.w, c: v.d + retour }; };
  }
  // Longueur d'un ordre déjà choisi : l = [{ j, d: blocs à pied, w: warp à reprendre avant, ou null }].
  function suivreTournee(M, ordre, ok = () => true, retour = 30) {
    const pas = pasAPied(M, ok, retour), l = ordre.map((j, k) => { const p = pas(k ? ordre[k - 1] : -1, j); return { j, d: p.d, w: p.w }; });
    return { l, blocs: l.reduce((s, x) => s + x.d, 0), warps: l.filter(x => x.w).length };
  }
  function tourneeAPied(M, reste, ok = () => true, retour = 30) {
    const pas = pasAPied(M, ok, retour);
    const c = (i, j) => j === undefined ? 0 : pas(i, j).c, cout = l => l.reduce((s, j, k) => s + c(k ? l[k - 1] : -1, j), 0);
    let r = [], libres = [...reste];
    while (libres.length) { const a = r.at(-1) ?? -1; let m = 0; libres.forEach((j, k) => { if (c(a, j) < c(a, libres[m])) m = k; }); r.push(libres.splice(m, 1)[0]); }
    let total = cout(r);
    // Déplace un petit groupe, ou retourne un morceau, tant que le total baisse.
    for (let mieux = true, tours = 0; mieux && tours < 30; tours++) {
      mieux = false;
      for (let n = 1; n <= 3; n++) for (let i = 0; i + n <= r.length; i++) {
        const g = r.slice(i, i + n), b = [...r.slice(0, i), ...r.slice(i + n)], a = b[i - 1] ?? -1, base = total - c(a, g[0]) - c(g.at(-1), b[i]) + c(a, b[i]);
        let top = null;
        for (let k = 0; k <= b.length; k++) { const p = b[k - 1] ?? -1, t = base - c(p, b[k]) + c(p, g[0]) + c(g.at(-1), b[k]); if (k !== i && t < total - .5 && (!top || t < top.t)) top = { t, k }; }
        if (top) { b.splice(top.k, 0, ...g); r = b; total = cout(r); mieux = true; }
      }
      for (let i = 0; i < r.length - 1; i++) for (let j = i + 1; j < Math.min(r.length, i + 14); j++) { const l = [...r.slice(0, i), ...r.slice(i, j + 1).reverse(), ...r.slice(j + 1)], t = cout(l); if (t < total - .5) { r = l; total = t; mieux = true; } }
    }
    return suivreTournee(M, r, ok, retour);
  }

  // Découpe un chemin de data/chemins.js en consignes lisibles. Nord = -z, est = +x.
  function etapes(l) {
    const CAP = EN ? ['east', 'southeast', 'south', 'southwest', 'west', 'northwest', 'north', 'northeast'] : ["l'est", 'le sud-est', 'le sud', 'le sud-ouest', "l'ouest", 'le nord-ouest', 'le nord', 'le nord-est'], r = []; let a = 0;
    const plat = (p, q) => Math.hypot(q[0] - p[0], q[2] - p[2]), cap = (p, q) => Math.atan2(q[2] - p[2], q[0] - p[0]), blocs = n => `${n} ${L('bloc', 'block')}${n > 1 ? 's' : ''}`;
    const genre = (p, q) => q[3] === -1 ? 'saut' : Math.abs(q[1] - p[1]) >= 4 && plat(p, q) < Math.abs(q[1] - p[1]) * .5 ? 'vertical' : 'marche';
    while (a < l.length - 1) {
      let b = a + 1; const g = genre(l[a], l[b]);
      if (g === 'vertical') while (b < l.length - 1 && genre(l[b], l[b + 1]) === g && (l[b + 1][1] > l[b][1]) === (l[b][1] > l[a][1])) b++;
      if (g === 'marche') while (b < l.length - 1 && genre(l[b], l[b + 1]) === g && typeof l[b][3] !== 'string') {
        const e = Math.abs(Math.atan2(Math.sin(cap(l[b], l[b + 1]) - cap(l[a], l[b])), Math.cos(cap(l[b], l[b + 1]) - cap(l[a], l[b]))));
        if (plat(l[a], l[b]) >= 10 && e > .9 && plat(l[b], l[b + 1]) >= 4) break;
        b++;
      }
      let long = 0; for (let k = a; k < b; k++) long += Math.hypot(...[0, 1, 2].map(j => l[k + 1][j] - l[k][j]));
      const dy = Math.round(l[b][1] - l[a][1]), d = Math.max(1, Math.round(long)), pente = Math.abs(dy) < 4 ? '' : dy > 0 ? L(`, en montant de ${dy}`, `, going up ${dy}`) : L(`, en descendant de ${-dy}`, `, going down ${-dy}`);
      const texte = g === 'saut' ? L('Prends le téléporteur, le tremplin ou le grand saut', 'Take the teleporter, the launch pad or the big jump') : g === 'vertical' ? dy > 0 ? L(`Monte de ${blocs(dy)}`, `Go up ${blocs(dy)}`) : L(`Descends de ${blocs(-dy)}`, `Go down ${blocs(-dy)}`) : `${L('Va vers', 'Go')} ${CAP[(Math.round(cap(l[a], l[b]) / (Math.PI / 4)) + 8) % 8]} ${L('sur', 'for')} ${blocs(d)}${pente}`;
      r.push({ texte, a, b, zone: typeof l[b][3] === 'string' ? l[b][3] : '', long: g === 'saut' ? 0 : d }); a = b;
    }
    return r;
  }

  // Stuff selon un budget. lignes = [[coût de chaque choix, du moins bon au meilleur]], par ordre de priorité.
  // Part du premier choix partout, puis prend à chaque tour l'amélioration la moins chère par pièce (pieces : nombre de pièces de chaque ligne, 4 pour une armure), tant que le budget suit. Rend l'indice retenu par ligne (-1 : aucun choix).
  function stuff(lignes, budget, pieces = []) {
    const pris = lignes.map(l => l.length ? 0 : -1);
    let reste = (budget ?? Infinity) - lignes.reduce((s, l) => s + (l[0] || 0), 0);
    for (;;) {
      let m = null;
      lignes.forEach((l, i) => { for (let j = pris[i] + 1; pris[i] >= 0 && j < l.length; j++) { const d = l[j] - l[pris[i]]; if ((d <= 0 || d <= reste) && (!m || d / (pieces[i] || 1) < m.d / (pieces[m.i] || 1))) m = { i, j, d }; } });
      if (!m) return pris;
      pris[m.i] = m.j; reste -= m.d;
    }
  }

  // Slayer : boss à tuer par niveau de boss pour passer de xp à but, avec le coût des quêtes et l'XP de combat à gagner.
  function slayer(tiers, xp, but, { bonus = 0, cout = 1 } = {}) {
    const reste = Math.max(0, but - xp);
    return tiers.map(([c, combat, x], i) => { const n = Math.max(0, Math.ceil(reste / (x * (1 + bonus)) - 1e-9)), prix = Math.round(c * cout); return { t: i + 1, n, prix, total: n * prix, combat: n * combat }; });
  }

  return { slayer, stuff, revendre, etapes, lirePrix, acheter, vendre, obtenir, bruts, minion, tournee, tourneeAPied, suivreTournee, netHdv, avant, flipsBazar, flipsCraft, flipsForge, flipsKat, flipsLivres, flipsPnj, flipsPnjInverse, flipsAvance, mouvements, milieux, composteur, preparerFusions, etapesFusions, flipsFusion, flipsAmelioration, flipsHdv, flipsRecents, ananke, arbre, comparer, tranche, eclaircir, mediane, noterVentes, elaguerVentes, volumeVentes, estimer, encheres, calendrier, effetMandat, compacter, valeur, ticks, gainTache, gainMesure };
})();
if (typeof module !== 'undefined') module.exports = Calc;
