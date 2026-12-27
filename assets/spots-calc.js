// Slayers : où faire apparaître le boss le plus vite, d'après les dégâts, la vie et le niveau de Combat du joueur. Pur, testé par tests/spots.test.js.
// Règles du wiki (Damage Calculation, Combat) : (5 + Damage) x (1 + Strength) x (1 + dégâts critiques) x (1 + bonus additifs) x bonus d'arme. Enchantements et Combat s'additionnent, « Deal +200 % damage to… » multiplie.
const SpotsCalc = (() => {
  const VISE = { zombie: /Undead|Zombie/, spider: /Arthropod|Spider/, wolf: /Animal|Wol(f|ves)/, enderman: /Ender/, blaze: /Infernal|Blaze/ };
  // Nos choix, dits sur la page. MORT : une créature qui te tue en moins de coups que cela est trop dangereuse. BOSS : secondes pour battre un boss conseillé. SEUL : secondes tenues sans soin face à lui. QUETE : secondes pour reprendre une quête et revenir.
  const MORT = 4, BOSS = 90, SEUL = 5, ROUTE = 1, QUETE = 30, CLICS = 2, COMBAT = [0, 5, 10, 15, 25];
  const propre = t => String(t).replace(/§./g, '').replace(/[^\x20-\x7e]/g, '').replace(/\s+/g, ' ').trim();
  const STATS = { Damage: 'deg', Strength: 'force', 'Crit Damage': 'dc', 'Crit Chance': 'cc', 'Attack Speed': 'va', 'Bonus Attack Speed': 'va', Ferocity: 'fero' };
  // Une arme telle que le jeu l'écrit : stats, enchantements utiles et bonus contre chaque type de créature. null si ce n'en est pas une.
  function arme(id, lignes, ench, F) {
    const l = (lignes || []).map(propre), type = / (LONGSWORD|SWORD|GAUNTLET|BOW)\b/.exec(l.findLast(Boolean) || '')?.[1]; if (!type) return null;
    const a = { id, s: {}, e: {}, x: {} }; if (type === 'BOW') a.arc = 1;
    for (const t of l) { const m = /^([A-Z][A-Za-z ]+): \+?(-?[\d,]*\.?\d+)/.exec(t), k = m && STATS[m[1]]; if (k && a.s[k] === undefined) a.s[k] = +m[2].replace(/,/g, ''); }
    if (!a.s.deg) return null;
    for (const [k, n] of Object.entries(ench || {})) { const e = F[k]; if (e) for (const t of e.t) a.e[t] = (a.e[t] || 0) + (e.v.slice(0, n + 1).findLast(v => v > 0) || 0); }
    const texte = l.join(' ');
    for (const m of texte.matchAll(/Deals? (?:\+(\d+)%|([\d.]+)x) damage to ([^.]*)/gi)) for (const [k, r] of Object.entries(VISE)) if (r.test(m[3])) a.x[k] = Math.max(a.x[k] || 1, m[1] ? 1 + m[1] / 100 : +m[2]);
    const q = [...texte.matchAll(/Requires (Combat|Zombie Slayer|Spider Slayer|Wolf Slayer|Enderman Slayer|Blaze Slayer)(?: Skill)?(?: Level)? (\d+)/g)].map(m => [m[1], +m[2]]); if (q.length) a.q = q;
    return a;
  }
  // Un arc ne touche pas les Endermen, sauf Juju Shortbow et Terminator (wiki). Un arc sans tir rapide n'est pas compté : sa cadence n'est pas connue.
  const permis = (a, k, cadence) => !a.arc || cadence > 0 && (k !== 'enderman' || /JUJU_SHORTBOW|TERMINATOR/.test(a.id));
  // Dégâts moyens d'un coup et coups par seconde. s : stats du joueur sans l'arme.
  function frapper(s, a, k, combat, cadence = 0) {
    const v = x => (s[x] || 0) + (a.s[x] || 0), term = /TERMINATOR/.test(a.id), cc = Math.min(100, Math.max(0, v('cc')) / (term ? 4 : 1)) / 100, va = Math.min(100, Math.max(0, v('va')));
    const plus = 4 * Math.min(combat, 50) + Math.max(0, combat - 50) + (a.e[a.arc ? 'arc' : 'melee'] || 0) + (a.e[k] || 0);
    const nu = (5 + v('deg')) * (1 + v('force') / 100) * (1 + plus / 100) * (a.x[k] || 1), ticks = a.arc ? Math.ceil(cadence * 2000 / (100 + va) - 1e-9) : Math.round(1000 / (100 + va));
    return { a, coup: nu * (1 + cc * v('dc') / 100) * (term ? 3 : 1), parSec: 20 / ticks * (1 + Math.min(500, v('fero')) / 100) };
  }
  // La meilleure arme du joueur contre ce type de créature.
  function meilleure(s, armes, k, r, cadences = {}) {
    const SL = { 'Zombie Slayer': 'zombie', 'Spider Slayer': 'spider', 'Wolf Slayer': 'wolf', 'Enderman Slayer': 'enderman', 'Blaze Slayer': 'blaze' };
    const ok = a => (a.q || []).every(([t, n]) => { const x = t === 'Combat' ? r.combat : r.slayers?.[SL[t]]; return x == null || x >= n; }), c = a => cadences[a.id]?.f || 0;
    return (armes || []).filter(a => ok(a) && permis(a, k, c(a))).map(a => frapper(s, a, k, r.combat || 0, c(a))).sort((x, y) => y.coup * y.parSec - x.coup * x.parSec)[0] || null;
  }
  // j : { coup, parSec, touche (créatures touchées à la fois), route (secondes entre deux groupes), combat, pv, def }. Un lieu, une créature : temps par kill et XP par seconde.
  function bete(m, lieu, j) {
    const o = { n: m[0], niv: m[1], pv: m[2], deg: m[3], xp: m[4], bonus: m[5] || '' };
    if (j.coup > 0) {
      o.coups = Math.max(1, Math.ceil(m[2] / j.coup)); o.t = (o.coups / j.parSec + j.route) / j.touche;
      if (lieu.a) { const mini = lieu.a[1] / lieu.a[0]; if (o.t < mini) { o.t = mini; o.limite = 1; } }
      o.xps = m[4] / o.t;
    }
    if (j.pv > 0) { o.tenir = j.pv * (100 + (j.def || 0)) / 100 / m[3]; o.danger = o.tenir < MORT; }
    return o;
  }
  // Tous les lieux d'un slayer, le plus rapide d'abord. Trop dangereux, pas encore ouvert ou pas confirmé : après les autres, jamais conseillé.
  function lieux(S, j) {
    const l = S.map(x => { const b = x.m.map(m => bete(m, x, j)), base = b.filter(y => !y.bonus), v = [...base].sort((p, q) => (q.xps || 0) - (p.xps || 0) || q.xp - p.xp)[0]; return { ...x, betes: b, vise: v, ferme: x.c != null && j.combat != null && j.combat < x.c, bonus: b.filter(y => y.bonus) }; });
    const rang = x => x.ferme ? 3 : x.d ? 2 : x.vise.danger ? 1 : 0; l.sort((a, b) => rang(a) - rang(b) || (b.vise.xps || 0) - (a.vise.xps || 0) || b.vise.xp - a.vise.xp);
    const sur = l.filter(x => rang(x) === 0); return { l, meilleur: j.coup > 0 ? sur[0] || l.filter(x => rang(x) === 1).sort((a, b) => b.vise.tenir - a.vise.tenir)[0] || null : null };
  }
  // Chaque niveau de boss : temps pour le faire apparaître, temps pour le battre, XP de slayer par heure. vaincu : plus haut niveau déjà battu, null si inconnu.
  function boss(s, xps, j, { niveau = null, vaincu = null } = {}) {
    const l = s.t.map((t, i) => {
      const o = { i, faut: t[1], xp: t[2], ouvert: !(j.combat != null && j.combat < COMBAT[i] || i === 4 && niveau != null && niveau < 7 || vaincu != null && i > vaincu) };
      if (xps > 0) o.venir = t[1] / xps; if (j.coup > 0) o.battre = t[3] / (j.coup * j.parSec); if (o.venir && o.battre) o.heure = 3600 * t[2] / (o.venir + o.battre + QUETE);
      if (j.pv > 0 && t[4]) o.tenir = j.pv * (100 + (j.def || 0)) / 100 / t[4]; o.long = o.battre > (s.d ? s.d * 60 : Infinity); o.dur = o.battre > BOSS || o.tenir < SEUL; return o;
    });
    return { l, conseil: l.filter(o => o.ouvert && !o.dur && o.heure).sort((a, b) => b.heure - a.heure)[0] || null };
  }
  return { arme, permis, frapper, meilleure, bete, lieux, boss, MORT, BOSS, SEUL, ROUTE, QUETE, CLICS };
})();
if (typeof module !== 'undefined') module.exports = SpotsCalc;
