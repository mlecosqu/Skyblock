// Bestiary : paliers atteints, kills qui manquent et ordre conseillé. Pur, testé par tests/bestiaire.test.js.
const BestiaireCalc = (() => {
  // Un palier : +1 SkyBlock XP, et +3 de Strength et de Magic Find contre la famille. 10 paliers : 1 Milestone. 10 Milestones : +10 XP (wiki, 27 décembre 2026).
  const xp = t => t + Math.floor(t / 100) * 10, id = f => f[4][0];
  const serie = (B, f) => B.b[f[2]].filter(x => x <= f[3]);
  // Kills du profil (par créature) -> kills par famille. null si le profil ne les donne pas.
  function reunir(B, kills) {
    if (!kills || typeof kills !== 'object') return null;
    return Object.fromEntries(B.f.map(f => [id(f), f[4].reduce((a, m) => a + (Number.isFinite(kills[m]) && kills[m] > 0 ? kills[m] : 0), 0)]).filter(x => x[1]));
  }
  // Le jeu demande lui-même plus ou moins de kills selon la créature : 40 000 pour le palier XV d'une créature courante, 100 pour un boss.
  // L'effort d'un palier est la part de cette échelle qui reste à faire : c'est ce qui permet de comparer un boss et un zombie. Notre choix.
  const echelle = (B, f) => { const s = B.b[f[2]]; return s[Math.min(14, s.length - 1)]; };
  function etat(B, f, n = 0) {
    const s = serie(B, f), t = s.filter(x => x <= n).length, but = s[t] ?? null;
    return { f, id: id(f), n, s, t, max: s.length, but, manque: but === null ? 0 : but - n, effort: but === null ? Infinity : (but - n) / echelle(B, f) };
  }
  function bilan(B, faits) {
    const l = B.f.map(f => etat(B, f, faits[id(f)])), t = l.reduce((a, x) => a + x.t, 0), max = l.reduce((a, x) => a + x.max, 0);
    return { l, t, max, xp: xp(t), xpMax: xp(max), finies: l.filter(x => x.but === null).length, milestone: Math.floor(t / 10), avant: 10 - t % 10 };
  }
  // Paliers à faire, un par famille : le moins d'effort d'abord, ou le moins de kills.
  const proches = (l, tri = 'effort') => l.filter(x => x.but !== null).sort((a, b) => tri === 'kills' ? a.manque - b.manque || a.effort - b.effort : a.effort - b.effort || a.manque - b.manque);
  // Zones qui n'existent que pendant un évènement ou avec un maire.
  // Jerry's Workshop est ouvert tout le mois de décembre ; le Headless Horseman s'invoque toute l'année.
  const EVENEMENT = /spooky_festival|fishing_festival|fishing\/winter|^mythological|^jerry$/, enEvenement = (B, f, t = Date.now()) => EVENEMENT.test(B.z[f[1]][0]) && f[0] !== 'Headless Horseman' && !(B.z[f[1]][0] === 'fishing/winter' && new Date(t).getUTCMonth() === 11) || f[0] === 'Shiny Pig';
  const enGroupe = (B, f) => /^(catacombs|kuudra)$/.test(B.z[f[1]][0]);
  return { xp, id, serie, reunir, etat, bilan, proches, enEvenement, enGroupe };
})();
if (typeof module !== 'undefined') module.exports = BestiaireCalc;
