// Calculs purs, sans affichage : utilisés par les pages et par tests/calc.test.js.
// Un prix P[id] = [achat immédiat, vente immédiate, achetés/semaine, vendus/semaine, carnet des ventes [[quantité, prix]…]]
const Calc = (() => {
  const fini = x => typeof x === 'number' && isFinite(x);

  // Réduit la réponse de l'API bazar au format ci-dessus.
  function lirePrix(rep) {
    const p = {};
    for (const [id, x] of Object.entries(rep.products)) {
      const a = x.buy_summary, v = x.sell_summary, s = x.quick_status;
      p[id] = [a[0]?.pricePerUnit ?? null, v[0]?.pricePerUnit ?? null, s.buyMovingWeek, s.sellMovingWeek, a.map(o => [o.amount, o.pricePerUnit])];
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
    f.unites = Math.floor(Math.min(o.budget / f.cout, f.volume));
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

  // Acheter les ingrédients, fabriquer, revendre au bazar.
  function flipsCraft(P, J, o) {
    const l = [];
    for (const [id, rs] of Object.entries(J.recettes)) {
      const x = P[id];
      if (!x) continue;
      const vente = o.vente === 'direct' ? x[1] : fini(x[0]) ? x[0] - 0.1 : null;
      if (!fini(vente)) continue;
      let best = null;
      for (const r of rs) {
        let cout = 0, volume = heure(o.vente === 'direct' ? x[3] : x[2]);
        const ing = [];
        for (const [k, v] of Object.entries(r.i)) {
          const y = P[k], bazar = y && (o.achat === 'ordre' ? fini(y[1]) : fini(y[0]));
          const pu = bazar ? (o.achat === 'ordre' ? y[1] + 0.1 : y[0]) : !y && fini(J.pnj[k]) ? J.pnj[k] : null;
          if (pu === null) { cout = null; break; }
          cout += pu * v / r.q;
          if (bazar) volume = Math.min(volume, heure(o.achat === 'ordre' ? y[3] : y[2]) * r.q / v);
          ing.push({ id: k, q: v, pu, pnj: !bazar });
        }
        if (cout !== null && (!best || cout < best.cout)) best = { id, cout, vente, volume, ing, parCraft: r.q, forge: r.f || 0, req: J.req[id] };
      }
      if (!best) continue;
      best.gain = vente * (1 - o.taxe / 100) - best.cout;
      if (best.gain > 0) l.push(finir(best, o));
    }
    return l;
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

  // Découpe un chemin de data/chemins.js en consignes lisibles. Nord = -z, est = +x.
  function etapes(l) {
    const CAP = ["l'est", 'le sud-est', 'le sud', 'le sud-ouest', "l'ouest", 'le nord-ouest', 'le nord', 'le nord-est'], r = []; let a = 0;
    const plat = (p, q) => Math.hypot(q[0] - p[0], q[2] - p[2]), cap = (p, q) => Math.atan2(q[2] - p[2], q[0] - p[0]), blocs = n => `${n} bloc${n > 1 ? 's' : ''}`;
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
      const dy = Math.round(l[b][1] - l[a][1]), d = Math.max(1, Math.round(long)), pente = Math.abs(dy) < 4 ? '' : dy > 0 ? `, en montant de ${dy}` : `, en descendant de ${-dy}`;
      const texte = g === 'saut' ? 'Prends le téléporteur, le tremplin ou le grand saut' : g === 'vertical' ? dy > 0 ? `Monte de ${blocs(dy)}` : `Descends de ${blocs(-dy)}` : `Va vers ${CAP[(Math.round(cap(l[a], l[b]) / (Math.PI / 4)) + 8) % 8]} sur ${blocs(d)}${pente}`;
      r.push({ texte, a, b, zone: typeof l[b][3] === 'string' ? l[b][3] : '', long: g === 'saut' ? 0 : d }); a = b;
    }
    return r;
  }

  return { etapes, lirePrix, acheter, obtenir, bruts, minion, flipsBazar, flipsCraft, tournee };
})();
if (typeof module !== 'undefined') module.exports = Calc;
