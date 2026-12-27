// « SkyBlock Level » : ce que le profil prouve, source par source, ce qui reste, et le SkyBlock XP le moins cher à acheter. Pur, testé par tests/niveau.test.js.
const Niveau = (() => {
  const objet = x => x && typeof x === 'object' ? x : {}, nombre = x => Number.isFinite(x) ? x : null, liste = x => Array.isArray(x) ? x : [], somme = l => l.reduce((a, b) => a + b, 0);
  const TIERS = ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE'], KUUDRA = [['none', 'Basic', 20], ['hot', 'Hot', 40], ['burning', 'Burning', 60], ['fiery', 'Fiery', 80], ['infernal', 'Infernal', 100]];
  // --- À la lecture du profil : ce qui n'est pas déjà dans Profil.lire. m : membre brut. Un champ absent rend null, jamais 0. ---
  function extraire(m) {
    const d = objet(m?.dungeons?.dungeon_types), etages = o => Object.keys(objet(objet(o).tier_completions)).filter(k => /^\d$/.test(k) && o.tier_completions[k] > 0).map(Number), long = x => Array.isArray(x) ? new Set(x).size : null, j = objet(m?.jacobs_contest);
    return {
      xp: nombre(m?.leveling?.experience), t: liste(m?.leveling?.completed_tasks).filter(x => /^(BANK_UPGRADE|COMPLETE_|DEFEAT_|KILL_|SONG_|UPGRADE_|YOTW_)/.test(x)),
      e: etages(d.catacombs), m: etages(d.master_catacombs), k: Object.keys(objet(m?.nether_island_player_data?.kuudra_completed_tiers)).filter(k => KUUDRA.some(x => x[0] === k) && m.nether_island_player_data.kuudra_completed_tiers[k] > 0),
      b: Object.fromEntries(Object.entries(objet(m?.slayer?.slayer_bosses)).map(([k, x]) => [k, [1, 2, 3, 4, 5].filter(n => objet(x)['boss_kills_tier_' + (n - 1)] > 0)])),
      p: long(m?.accessory_bag_storage?.unlocked_powers), f: long(m?.pets_data?.pet_care?.pet_types_sacrificed), a: m?.jacobs_contest ? somme(['double_drops', 'farming_level_cap'].map(k => nombre(objet(j.perks)[k]) || 0)) : null, o: long(objet(j.unique_brackets).gold),
      cm: nombre(m?.skill_tree?.nodes?.mining?.core_of_the_mountain), cf: nombre(m?.skill_tree?.nodes?.foraging?.center_of_the_forest), r: ['mages', 'barbarians'].map(k => nombre(m?.nether_island_player_data?.[k + '_reputation']) || 0),
    };
  }

  // --- Barèmes ---
  const cumul = l => n => somme(l.slice(0, Math.max(0, n)));
  const SKILL = n => somme(Array.from({ length: n }, (_, i) => i < 10 ? 5 : i < 25 ? 10 : i < 50 ? 20 : 30)), CATA = n => Math.min(n, 39) * 20 + Math.max(0, Math.min(n, 50) - 39) * 40;
  const HOTM = cumul([35, 45, 60, 75, 90, 110, 130, 180, 210, 240]), PIC = cumul([25, 35, 50, 65, 75, 100, 125, 150, 175, 200]), PERK = cumul([2, 2, 3, 5, 7, 8, 8, 8, 9, 10]), MINION = n => n <= 6 ? 1 : [2, 3, 4, 6, 12, 24][n - 7];
  const ETAGE = n => n < 5 ? 20 : 30, BOSS = [25, 25, 50, 50, 75], BANQUE = [['GOLD', 20], ['DELUXE', 25], ['SUPER_DELUXE', 30], ['PREMIER', 35], ['LUXURIOUS', 40], ['PALATIAL', 50]], DRAGONS = ['OLD', 'YOUNG', 'WISE', 'PROTECTOR', 'UNSTABLE', 'STRONG', 'SUPERIOR'];
  // Chansons : HYMN_JOY et FRERE_JACQUES vus dans un vrai profil. Un autre nom n'est pas deviné : ses points ne sont pas comptés tant qu'on ne le reconnaît pas.
  const HARPE = [[/^HYMN_JOY|^FRERE_JACQUES|^AMAZING_GRACE/, 1], [/^BRAHMS|^HAPPY_BIRTHDAY|^GREENSLEEVES/, 2], [/^MINUET|^JOY_WORLD/, 4], [/^VIE_EN_ROSE/, 7], [/^PACHELBEL/, 12]];
  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  // XP prouvé par source. r : profil gardé (null sans profil), l : { collections, minions, quetes, objets } cases de l'appareil, D : données des pages.
  // Rend { source: { a: XP acquis, min: true si le vrai total peut être plus haut } }. Une source absente n'est pas lue.
  function acquis(r, l, D) {
    const o = {}, sb = r?.sb, c = l.collections, avec = p => c.filter(k => k.startsWith(p)).map(k => k.slice(p.length)), poser = (k, a, min) => { if (a != null && Number.isFinite(a)) o[k] = min ? { a, min: true } : { a }; };
    // Cases du joueur : remplies par le profil, ou à la main.
    const dons = new Set(); for (const id of avec('m:')) for (let i = id, n = 0; i && n < 20; i = D.COLLECTIONS.suite[i], n++) dons.add(i);
    if (dons.size || r?.dons != null) poser('musee', somme([...dons].map(i => D.COLLECTIONS.xp[i] || 0)), true);
    if (Object.keys(l.minions).length) poser('minions', somme(Object.entries(l.minions).map(([k, n]) => somme(Object.keys(D.J.minions[k]?.t || {}).filter(t => +t <= n).map(t => MINION(+t))))), true);
    if (Object.keys(l.objets).length) poser('collections', 4 * somme(Object.values(D.PALIERS.col).flat().map(([id, , p]) => p.filter(x => (l.objets[id] || 0) >= x[0]).length)), true);
    const v = avec('v:').length; if (v) poser('voyages', 15 * v, true);
    const tr = (p, x) => { const y = avec(p); if (y.length) poser(p === 't:' ? 'trophees' : 'grenouilles', somme(y.map(k => x[+k.split(':').at(-1)] || 0)), true); }; tr('t:', [4, 8, 16, 32]); tr('g:', [3, 6, 12, 24]);
    const tc = avec('r:').length; if (tc) poser('timecharms', 100 * tc, true);
    const f = new Set(l.quetes); if (f.size) {
      poser('chapitres', somme(D.CHAPITRES.flatMap(y => y.ch.map((x, i) => x.t.every(([n]) => f.has(`c:${y.id}:${i + 1}:${slug(n)}`)) ? +(/(\d+) SkyBlock XP/.exec(x.gain) || [0, 0])[1] : 0))), true);
      poser('journal', 5 * D.QUETES.journal.filter(q => !q.retiree && f.has('j:' + q.id) && /SkyBlock XP/.test(JSON.stringify(q))).length, true);
    }
    if (!r) return borner(o, D);
    if (Object.keys(r.niveaux || {}).length) poser('skills', somme(Object.entries(r.niveaux).filter(([k]) => !/SOCIAL|RUNECRAFTING/.test(k)).map(([, n]) => SKILL(n))));
    poser('accessoires', r.ap); if (r.scoreFamiliers != null) poser('familiers', r.scoreFamiliers * 3); if (r.ames != null) poser('ames', Math.floor(r.ames / 5) * 10);
    if (r.cata != null) poser('cata', CATA(r.cata)); if (Object.keys(r.classes || {}).length) poser('classes', 4 * somme(Object.values(r.classes).map(n => Math.min(50, n))));
    if (r.paliersB != null) poser('bestiaire', r.paliersB + Math.floor(r.paliersB / 100) * 10); else if (r.bestiaire != null) poser('bestiaire', r.bestiaire * 10 + Math.floor(r.bestiaire / 10) * 10, true);
    if (r.hotm != null) poser('hotm', HOTM(r.hotm)); if (r.hotf != null) poser('hotf', HOTM(Math.min(8, r.hotf)));
    if (r.jardin?.n != null) poser('garden', 10 * Math.max(0, r.jardin.n - 1)); if (r.jardin?.parcelles != null) poser('parcelles', 5 * r.jardin.parcelles);
    if (r.quetes?.contacts != null) poser('contacts', 10 * r.quetes.contacts);
    if (Object.keys(r.slayers || {}).length) poser('slayers', somme(D.SLAYERS.map(s => somme(s.n.filter(x => (r.slayers[s.cle] || 0) >= x[0]).map(x => x[3])))));
    if (Object.keys(r.essence || {}).length) poser('essences', somme(Object.values(D.NIVEAU.essences).flatMap(b => Object.entries(b).map(([k, max]) => PERK(Math.min(max, r.essence[k] || 0))))));
    if (!sb) return borner(o, D);
    const t = new Set(sb.t), u = uniques(sb, D), de = g => somme(u.filter(x => x.g === g && x.ok).map(x => x.xp));
    if (t.size || sb.e.length) { poser('etages', de('etages')); poser('maitre', de('maitre')); }
    if (t.size || Object.values(sb.b).some(x => x.length)) poser('boss', de('boss'), true);
    if (t.size) { for (const g of ['dragons', 'arachne', 'banque']) poser(g, de(g), true); poser('communaute', 10 * sb.t.filter(x => /^UPGRADE_(ISLAND_SIZE|MINION_SLOTS|GUESTS_COUNT|COINS_ALLOWANCE)_/.test(x)).length, true);
      const h = sb.t.filter(x => /^SONG_/.test(x)); if (h.length) poser('harpe', somme(h.map(x => HARPE.find(y => y[0].test(x.slice(5)))?.[1] || 0)), true); const s = sb.t.filter(x => /^YOTW_STEW_/.test(x)).length; if (s) poser('sorciere', 5 * s, true); }
    if (sb.k.length) poser('kuudra', de('kuudra'));
    if (sb.p != null) poser('pouvoirs', 15 * sb.p); if (sb.f != null) poser('taming', 10 * sb.f); if (sb.a != null) poser('anita', 10 * sb.a); if (sb.o != null) poser('concours', 10 * sb.o);
    if (sb.cm != null) poser('pic', PIC(sb.cm)); if (sb.cf != null) poser('centre', PIC(Math.min(5, sb.cf)));
    const rep = Math.max(...sb.r); poser('reputation', somme([[1000, 5], [3000, 10], [7000, 20], [12000, 40]].filter(x => rep >= x[0]).map(x => x[1])), true);
    return borner(o, D);
  }
  const borner = (o, D) => { for (const [id, , , max] of D.NIVEAU.l) if (o[id]) o[id].a = Math.min(max, Math.round(o[id].a)); return o; };

  // Actions uniques : { g: source, k: clé, n: numéro ou nom, xp, ok: vue dans le profil }.
  function uniques(sb, D) {
    const t = new Set(sb.t), l = [];
    for (let n = 0; n <= 7; n++) l.push({ g: 'etages', n, xp: ETAGE(n), ok: sb.e.includes(n) || t.has('COMPLETE_CATACOMBS' + n) });
    for (let n = 1; n <= 7; n++) l.push({ g: 'maitre', n, xp: 50, ok: sb.m.includes(n) || t.has('COMPLETE_MASTER_CATACOMBS' + n) });
    for (const s of D.SLAYERS) s.t.forEach((_, i) => l.push({ g: 'boss', k: s.id, nom: s.nom, n: i + 1, xp: BOSS[i], ok: !!sb.b[s.cle]?.includes(i + 1) || t.has(`DEFEAT_${s.cle.toUpperCase()}_SLAYER_${TIERS[i]}`) }));
    KUUDRA.forEach(([k, n, xp], i) => l.push({ g: 'kuudra', k, nom: n, n: i + 1, xp, ok: sb.k.includes(k) || sb.k.some(x => KUUDRA.findIndex(y => y[0] === x) > i) }));
    for (const n of DRAGONS) l.push({ g: 'dragons', nom: n[0] + n.slice(1).toLowerCase(), xp: n === 'SUPERIOR' ? 50 : 25, ok: t.has(`KILL_${n}_DRAGON`) });
    for (const n of [1, 2]) l.push({ g: 'arachne', n, xp: 20 * n, ok: t.has('KILL_ARACHNE_TIER_' + n) });
    const b = Math.max(-1, ...BANQUE.map(([k], i) => t.has('BANK_UPGRADE_' + k) ? i : -1)); BANQUE.forEach(([k, xp], i) => l.push({ g: 'banque', nom: k.split('_').map(x => x[0] + x.slice(1).toLowerCase()).join(' '), n: i + 1, xp, ok: i <= b }));
    return l;
  }
  // Action qui suit la dernière vue de chaque suite (étages, boss…) : un trou plus bas vient sans doute du profil, il n'est pas proposé. Seulement si le profil dit que le joueur a le niveau. Du plus grand gain au plus petit.
  const COMBAT = [0, 5, 10, 15, 25], ENTREE = [0, 1, 3, 5, 9, 14, 19, 24];
  function portee(r, D) {
    if (!r?.sb?.t.length) return [];
    const u = uniques(r.sb, D), l = [], premier = (f, permis) => { const s = u.filter(f), x = s[s.findLastIndex(y => y.ok) + 1]; if (x && permis(x)) l.push(x); };
    premier(x => x.g === 'etages', x => r.cata != null && r.cata >= ENTREE[x.n] && (x.n || (r.niveaux?.COMBAT ?? 0) >= 15));
    // Niveau demandé en Master Mode : lu dans un tableau du wiki dont le titre était coupé, donc jamais proposé sans que l'étage VII soit fini.
    premier(x => x.g === 'maitre', x => u.find(y => y.g === 'etages' && y.n === 7).ok && r.cata >= 22 + 2 * x.n);
    for (const s of D.SLAYERS) if (!s.motes) premier(x => x.g === 'boss' && x.k === s.id, x => (r.niveaux?.COMBAT ?? 0) >= COMBAT[x.n - 1] && (x.n === 1 ? ouvert(s.id, u) : true) && (x.n < 5 || s.n.filter(y => (r.slayers?.[s.cle] || 0) >= y[0]).length >= 7));
    premier(x => x.g === 'arachne', () => true); for (const x of u) if (x.g === 'dragons' && !x.ok && r.niveaux?.COMBAT >= 12) l.push(x);
    premier(x => x.g === 'kuudra', () => (r.niveaux?.COMBAT ?? 0) >= 22 && r.sb.k.length > 0); { const vus = new Set(r.banqueCoop || []), b = u.filter(x => x.g === 'banque'), n = b.findLastIndex((x, i) => x.ok || vus.has('BANK_UPGRADE_' + BANQUE[i][0])); if (b[n + 1]) l.push(b[n + 1]); }
    return l.sort((a, b) => b.xp - a.xp);
  }
  const AVANT = { spider: ['zombie', 2], wolf: ['spider', 2], enderman: ['wolf', 4], blaze: ['enderman', 3] }, ouvert = (id, u) => !AVANT[id] || u.some(x => x.g === 'boss' && x.k === AVANT[id][0] && x.n === AVANT[id][1] && x.ok);

  // --- Acheter du SkyBlock XP ---
  // Une chaîne se prend dans l'ordre : on la coupe en morceaux au meilleur prix moyen. pas : [{ c, g, ... }] ; un coût inconnu arrête la chaîne.
  function morceaux(pas) {
    const l = [], n = pas.findIndex(x => !Number.isFinite(x.c)), p = n < 0 ? pas : pas.slice(0, n);
    for (let i = 0; i < p.length;) { let c = 0, g = 0, m = null; for (let j = i; j < p.length; j++) { c += p[j].c; g += p[j].g; if (!m || c / g <= m.c / m.g) m = { c, g, de: i, a: j }; } l.push(m); i = m.a + 1; }
    return l;
  }
  // Du moins cher par XP au plus cher, sans dépasser le budget. Les morceaux d'une même suite gardent leur ordre.
  function panier(l, budget) {
    const pris = [], bloque = new Set(); let reste = budget;
    for (const x of [...l].filter(x => x.g > 0 && Number.isFinite(x.c)).sort((a, b) => a.c / a.g - b.c / b.g || (a.rang || 0) - (b.rang || 0))) { if (x.suite && bloque.has(x.suite)) continue; if (x.c > reste) { if (x.suite) bloque.add(x.suite); continue; } pris.push(x); reste -= x.c; }
    return { pris, c: budget - reste, g: somme(pris.map(x => x.g)) };
  }
  // Affichage : une ligne par suite (du premier pas au dernier), la plus grosse d'abord.
  function lignes(pris) {
    const l = new Map(); for (const x of [...pris].sort((a, b) => (a.rang || 0) - (b.rang || 0))) { const k = x.suite || x, v = l.get(k); l.set(k, v ? { ...x, c: v.c + x.c, g: v.g + x.g, du: v.du, d: v.d } : x); }
    return [...l.values()].sort((a, b) => b.g - a.g || a.c - b.c);
  }
  return { lignes, extraire, acquis, uniques, portee, morceaux, panier, MINION, SKILL, CATA, PERK };
})();
if (typeof module !== 'undefined') module.exports = Niveau;
