// Calendrier de SkyBlock et prochaines dates des évènements. Pur et testé.
// Temps du jeu (wiki) : un jour = 20 minutes réelles, un mois = 31 jours, une année = 12 mois, soit 124 heures réelles.
const Evenements = (() => {
  const JOUR = 1200e3, MOIS = 31 * JOUR, AN = 12 * MOIS, EPOQUE = 1560275700e3, FERME = 88 * JOUR; // mêmes repères que Calc.calendrier (testé), pour ne pas charger calc.js sur l'accueil
  const mandat = t => { const a = Math.floor((t - EPOQUE - FERME) / AN); return [EPOQUE + a * AN + FERME, EPOQUE + (a + 1) * AN + FERME]; };
  const NOMS = ['Early Spring', 'Spring', 'Late Spring', 'Early Summer', 'Summer', 'Late Summer', 'Early Autumn', 'Autumn', 'Late Autumn', 'Early Winter', 'Winter', 'Late Winter'];
  function date(t) {
    const d = t - EPOQUE, a = Math.floor(d / AN), r = d - a * AN, m = Math.floor(r / MOIS), j = Math.floor(r % MOIS / JOUR), min = Math.floor(r % JOUR / JOUR * 1440);
    return { annee: a + 1, mois: m + 1, nom: NOMS[m], jour: j + 1, h: Math.floor(min / 60), min: min % 60 };
  }
  // Périodes [début, fin] d'une règle pendant l'année a (1 = première année), dans l'ordre. Des mois entiers qui se suivent ne font qu'une période.
  function annee(q, heures, a) {
    const t0 = EPOQUE + (a - 1) * AN, l = [], jour = (j, n = 1) => { const d = t0 + j * JOUR; l.push(heures ? [d + heures[0] / 24 * JOUR, d + heures[1] / 24 * JOUR] : [d, d + n * JOUR]); };
    if (q.tous) for (let j = q.premier - 1; j < 372; j += q.tous) jour(j);
    else for (const m of q.mois || NOMS.map((_, i) => i + 1)) { const j = (m - 1) * 31 - 1; if (q.jours) for (const x of q.jours) jour(j + x); else jour(j + q.du, q.au - q.du + 1); }
    return l.reduce((r, p) => { if (r.length && r.at(-1)[1] === p[0]) r.at(-1)[1] = p[1]; else r.push(p); return r; }, []);
  }
  // Les n prochaines périodes pas encore finies. avantages : ceux du maire et du ministre, ou null si on ne sait pas.
  // Un évènement de maire n'est donné que jusqu'à la fin du mandat : après, personne ne sait qui sera élu.
  function prochaines(e, t, n = 1, avantages = null) {
    const a = date(t).annee, [ouvre, ferme] = mandat(t), bout = p => [Math.max(p[0], ouvre), Math.min(p[1], ferme)];
    if (e.maire && !avantages?.includes(e.maire)) return [];
    const l = [a - 1, a, a + 1, a + 2].flatMap(x => annee(e.quand, e.heures, x)).reduce((r, p) => { if (r.length && r.at(-1)[1] === p[0] && p[1] - p[0] >= MOIS) r.at(-1)[1] = p[1]; else r.push([...p]); return r; }, []);
    if (e.maire) return l.filter(p => p[1] > ouvre && p[0] < ferme).map(bout).filter(p => p[1] > t).slice(0, n);
    if (e.toute && avantages?.includes(e.toute)) { const m = [t, ferme], reste = l.filter(p => p[1] > ferme); return [m, ...reste].slice(0, n); }
    // Un évènement sans durée connue (instant) est passé dès qu'il a commencé.
    return l.filter(p => (e.instant ? p[0] : p[1]) > t).slice(0, n);
  }
  // Tous les évènements, en cours d'abord, puis par date. suivis : identifiants mis en avant par le joueur.
  function liste(E, t, avantages = null, suivis = []) {
    const l = E.map(e => ({ e, p: prochaines(e, t, 4, avantages) })).filter(x => x.p.length).map(x => ({ ...x, encours: x.p[0][0] <= t }));
    const rang = x => suivis.includes(x.e.id) ? 0 : 1;
    return { encours: l.filter(x => x.encours).sort((a, b) => rang(a) - rang(b) || a.p[0][1] - b.p[0][1]), avenir: l.filter(x => !x.encours).sort((a, b) => rang(a) - rang(b) || a.p[0][0] - b.p[0][0]) };
  }
  // « 2 j 4 h », « 4 h 05 min », « 12 min 08 s »
  function duree(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000)), j = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), d = x => String(x).padStart(2, '0');
    return j ? `${j}${L(' j', 'd')} ${h}${L(' h', 'h')}` : h ? `${h}${L(' h', 'h')} ${d(m)}${L(' min', 'm')}` : m ? `${m}${L(' min', 'm')} ${d(s % 60)}${L(' s', 's')}` : `${s}${L(' s', 's')}`;
  }
  return { date, mandat, prochaines, liste, duree, NOMS, JOUR, AN };
})();
if (typeof module !== 'undefined') module.exports = Evenements;
