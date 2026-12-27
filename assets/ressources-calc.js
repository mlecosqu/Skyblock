// Meilleure façon de récolter une ressource. Pur, testé par tests/ressources.test.js. Données : data/ressources.js, data/recoltes.js.
const RessourcesCalc = (() => {
  const minions = typeof module !== 'undefined' ? require('./minions-calc.js') : Minions;
  // Durée d'un bloc en ticks (wiki, Block Strength) : d'un coup au-delà de x fois la solidité, sinon 4 au moins.
  const ticks = (s, v, x) => v > x * s ? 1 : Math.max(4, Math.round(30 * s / v));
  // r : { vitesse, fortune, ferme, blocs (par seconde, plafond), part (0 à 1) }. Rend les blocs triés, par heure ; heure null = quantité inconnue.
  function main(R, r) {
    return (R?.m || []).map(m => {
      const n = m.c ? r.blocs : Math.min(r.blocs, 20 / ticks(m.s, r.vitesse, m.x)), parBloc = m.q === null ? null : m.q * (1 + (m.c ? r.ferme : r.fortune) / 100);
      return { m, blocs: n, parBloc, heure: parBloc === null ? null : n * 3600 * r.part * parBloc };
    }).sort((a, b) => (b.heure ?? -1) - (a.heure ?? -1));
  }
  // Un objet récolté sous une autre forme compte pour la même collection.
  const FORMES = { IRON_INGOT: ['IRON_ORE'], GOLD_INGOT: ['GOLD_ORE'], MUSHROOM_COLLECTION: ['RED_MUSHROOM', 'BROWN_MUSHROOM'] };
  // Minions qui donnent la ressource, par jour et pour un seul minion. o : { niveau, carburant, bonus }.
  function parMinion(id, J, REC, o) {
    const ids = [id, ...(FORMES[id] || [])], l = [];
    for (const [code, x] of Object.entries(REC)) {
      if (!x[1].some(([i]) => ids.includes(i)) || !J.minions[code]) continue;
      const t = J.minions[code].t, n = Math.min(o.niveau, Math.max(...Object.keys(t))); if (!t[n]?.[0]) continue;
      const p = minions.produire(x, t[n], { carburant: o.carburant, ameliorations: [{ c: 1 }], bonus: o.bonus || 0, valeur: () => null });
      l.push({ code, n, jour: p.lignes.reduce((a, y) => a + (ids.includes(y.id) ? y.q : 0), 0), plein: p.plein });
    }
    return l.sort((a, b) => b.jour - a.jour);
  }
  // Deux créatures : la plus généreuse, et la plus généreuse des faciles (niveau 40 au plus, notre choix). Les boss sont à part.
  function creatures(R) {
    const l = [...(R?.k || [])].sort((a, b) => b[2] - a[2] || (a[1] ?? 999) - (b[1] ?? 999)), libres = l.filter(x => x[4] !== 'b');
    return { l, forte: libres[0] || null, facile: libres.find(x => x[1] !== null && x[1] <= 40) || null };
  }
  // Jerry's Workshop : tout le mois de décembre, ou pendant le Late Winter du jeu (12e mois, 31 jours de 20 minutes ; wiki). Rend { ouvert, debut, fin }.
  const EPOQUE = 1560275700e3, AN = 446400e3, JOUR = 1200e3;
  function atelier(t) {
    const d = new Date(t), an = Math.floor((t - EPOQUE) / AN); let debut = EPOQUE + an * AN + 341 * JOUR, fin = EPOQUE + (an + 1) * AN;
    if (d.getUTCMonth() === 11) return { ouvert: true, decembre: true, debut: t, fin: Date.UTC(d.getUTCFullYear() + 1, 0, 1) };
    return { ouvert: t >= debut && t < fin, decembre: false, debut, fin };
  }
  // Tout réuni. n : quantité voulue. prix : achat immédiat à l'unité, ou null.
  function bilan(id, D, r, n, t, prix) {
    const R = D.R[id], mains = main(R, r), min = parMinion(id, D.J, D.REC, r.minion), k = creatures(R), a = atelier(t);
    const ouvertes = mains.filter(x => x.heure && !x.m.rare && (!x.m.saison || a.ouvert)), m = ouvertes[0] || null, g = min[0] || null, jour = g ? g.jour * r.minion.nb : null;
    return { R, mains, main: m, fermee: !m && mains.some(x => x.m.saison) ? mains.find(x => x.m.saison) : null, minions: min, minion: g, jour, creatures: k, atelier: a, n, heures: m ? n / m.heure : null, jours: jour ? n / jour : null,
      // Heures de jeu qui valent une journée de minions, et kills par heure pour battre la récolte à la main.
      vaut: m && jour ? jour / m.heure : null, seuil: m && k.forte ? m.heure / k.forte[2] : null, achat: prix ? prix * n : null };
  }
  return { ticks, main, parMinion, creatures, atelier, bilan, FORMES };
})();
if (typeof module !== 'undefined') module.exports = RessourcesCalc;
