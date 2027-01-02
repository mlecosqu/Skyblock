// « Mes stats » : recalcule les stats d'un joueur d'après son profil, puis cherche comment les améliorer. Pur, testé par tests/mes-stats.test.js.
// Hypixel ne donne pas les stats toutes faites. On additionne ce qui compte toujours ; ce qui dépend d'une situation est listé à part, jamais ajouté.
const MesStats = (() => {
  const FAMILLES = [
    ['combat', 'Combat', ['Health', 'Defense', 'True Defense', 'Strength', 'Crit Chance', 'Crit Damage', 'Attack Speed', 'Ferocity', 'Swing Range', 'Intelligence', 'Ability Damage', 'Health Regen', 'Vitality', 'Mending']],
    ['mining', 'Mining', ['Mining Speed', 'Mining Spread', 'Gemstone Spread', 'Mining Fortune', 'Ore Fortune', 'Block Fortune', 'Dwarven Metal Fortune', 'Gemstone Fortune', 'Pristine']],
    ['farming', 'Farming', ['Farming Fortune', 'Bonus Pest Chance', 'Overbloom']],
    ['foraging', 'Foraging', ['Sweep', 'Foraging Fortune', 'Fig Fortune', 'Mangrove Fortune', 'Helix Fortune', 'Timber']],
    ['fishing', 'Fishing', ['Fishing Speed', 'Sea Creature Chance', 'Double Hook Chance', 'Trophy Chance', 'Treasure Chance']],
    ['misc', 'Miscellaneous', ['Speed', 'Magic Find', 'Pet Growth', 'Heat Resistance', 'Cold Resistance', 'Respiration', 'Pressure Resistance']],
    ['hunting', 'Hunting', ['Hunting Fortune', 'Charm Chance', 'Tracking']],
    ['wisdom', 'Wisdom', ['Combat', 'Farming', 'Fishing', 'Mining', 'Foraging', 'Enchanting', 'Alchemy', 'Carpentry', 'Runecrafting', 'Taming', 'Social', 'Hunting'].map(x => x + ' Wisdom')],
  ];
  const TOUTES = FAMILLES.flatMap(f => f[2]), POURCENT = new Set(['Crit Chance', 'Crit Damage', 'Attack Speed', 'Ability Damage', 'Bonus Pest Chance', 'Sea Creature Chance', 'Double Hook Chance', 'Trophy Chance', 'Treasure Chance', 'Charm Chance']);
  const rond = v => Math.round(v * 100) / 100, TENUE = ['casque', 'plastron', 'jambieres', 'bottes', 'collier', 'cape', 'ceinture', 'gants'];
  // Perks des arbres qui donnent leur stat partout : clé d'effet de data/arbres.js -> stat.
  const NOEUDS = { mining: { ms: 'Mining Speed', mf: 'Mining Fortune', sp: 'Mining Spread', foo: 'Ore Fortune', fob: 'Block Fortune', fog: 'Gemstone Fortune', fod: 'Dwarven Metal Fortune', chaud: 'Heat Resistance', froid: 'Cold Resistance', pr: 'Pristine', sa: 'Mining Wisdom' }, foraging: { sw: 'Sweep', fo: 'Foraging Fortune', pression: 'Pressure Resistance', hf: 'Hunting Fortune', air: 'Respiration', tim: 'Timber', sa: 'Foraging Wisdom' } };
  const HASARD = new Set(['sky_mall', 'lottery', 'early_bird', 'precision_cutting', 'front_loaded']);
  // Lignes de « Tout maxer » que le jeu compte partout et que rien d'autre ici ne donne.
  const PROGRES = { 'farming/g-anita': ['Farming Fortune', 4], 'farming/g-parcelles': ['Farming Fortune', 3], 'farming/g-cropshot': ['Farming Fortune', 5], 'farming/g-elizabeth': ['Farming Fortune', 4], 'foraging/gifts': ['Sweep', 1], 'foraging/m-agatha': ['Foraging Fortune', 2], 'foraging/m-miria': ['Foraging Fortune', 2], 'mining/collections': ['Mining Fortune', 1] };
  const POUVOIR = { pv: 'Health', def: 'Defense', vdef: 'True Defense', force: 'Strength', int: 'Intelligence', vit: 'Speed', cc: 'Crit Chance', dc: 'Crit Damage', va: 'Attack Speed', dcap: 'Ability Damage', fero: 'Ferocity' };
  const multAP = a => 29.97 * Math.log(.0019 * a + 1) ** 1.2;

  const propre = t => String(t).replace(/§./g, '').replace(/[\ue000-\uf8ff]/g, '').replace(/\s+/g, ' ').trim();
  const LIGNE = /^([A-Z][A-Za-z ]+): \+?(-?[\d,]*\.?\d+)%?(?: \(|$)/;
  // Stats écrites sur un objet. Le premier nombre comprend déjà enchantements, reforge, gemmes et livres.
  function lireTexte(lignes) { const s = {}; for (const l of lignes || []) { const m = LIGNE.exec(propre(l)); if (m && TOUTES.includes(m[1]) && s[m[1]] === undefined) s[m[1]] = +m[2].replace(/,/g, ''); } return s; }
  // Bonus d'armure complète porté : { nom, t } si le jeu l'affiche actif, par exemple (4/4).
  function bonusSet(lignes) {
    const l = (lignes || []).map(propre), i = l.findIndex(t => /^(Full Set|Piece|Tiered) Bonus: .*\((\d)\/(\d)\)$/.test(t)); if (i < 0) return null;
    const m = /: (.*?) \((\d)\/(\d)\)$/.exec(l[i]), t = []; for (let k = i + 1; k < l.length && l[k]; k++) t.push(l[k]);
    return m[2] >= m[3] ? { nom: m[1], t: t.join(' ') } : null;
  }
  const FIXE = new RegExp(`^(?:Grants|Gain|Increases) \\+?([\\d.]+)%? (${[...TOUTES].sort((a, b) => b.length - a.length).join('|')})(?:,? and \\+?([\\d.]+)%? (${[...TOUTES].sort((a, b) => b.length - a.length).join('|')}))?\\.?$`);
  const fixe = t => { const m = FIXE.exec(t); if (!m) return null; const s = { [m[2]]: +m[1] }; if (m[4]) s[m[4]] = (s[m[4]] || 0) + +m[3]; return s; };
  const niveauEclats = (n, pas) => { let k = 0, r = n; while (k < pas.length && r >= pas[k]) r -= pas[k++]; return [k, r]; };

  // Attributs « Echo » : chaque niveau renforce de tant de % ceux dont le nom finit par ce mot (wiki, page Attributes, relue le 1er janvier 2027). Le wiki parle de la famille Elemental : ses attributs de stats portent tous ce nom.
  // Echo of Hunter n'y est pas : rien ne dit si Trophy Hunter et Hunter's Karma en font partie. Arrondis du jeu inconnus.
  const ECHOS = { echo_of_elemental: ['SHARD_STARBORN', 'Echo of Elemental', 'LEGENDARY', 2, /_elemental$/], echo_of_wisdom: ['SHARD_WYVERN', 'Echo of Wisdom', 'LEGENDARY', 2, /_wisdom$/], echo_of_resistance: ['SHARD_ALLIGATOR', 'Echo of Resistance', 'EPIC', 2, /_resistance$/], echo_of_boxes: ['SHARD_CUBOA', 'Echo of Boxes', 'UNCOMMON', 2, /_box$/], echo_of_echoes: ['SHARD_TIAMAT', 'Echo of Echoes', 'LEGENDARY', 5, null] };
  // Niveau de Hunting demandé pour absorber une shard (même page). Le wiki excepte les attributs plus anciens que ce métier, sans dire lesquels.
  const HUNTING = { COMMON: 0, UNCOMMON: 5, RARE: 10, EPIC: 15, LEGENDARY: 20 };
  // Ce que donnent des attributs à ces niveaux : [[stat, valeur, attribut]]. Le renfort d'un Echo est une ligne à part.
  function apports(M, niv) {
    const l = [], echo = 1 + (niv.echo_of_echoes || 0) * ECHOS.echo_of_echoes[3] / 100;
    for (const [k, [, nom, , st]] of Object.entries(M.attributs)) if (niv[k]) for (const s in st) {
      const v = st[s] * niv[k]; l.push([s, v, nom]);
      for (const e in ECHOS) if (ECHOS[e][4]?.test(k) && niv[e]) l.push([s, v * ECHOS[e][3] * niv[e] * echo / 100, ECHOS[e][1]]);
    }
    return l;
  }
  const sommes = l => l.reduce((a, [s, v]) => { a[s] = (a[s] || 0) + v; return a; }, {});
  // Niveau suivant de chaque attribut qui augmente une stat : { i: shard, n, x: niveau, q: à acheter, b: à prendre dans la Hunting Box, v: { stat: gain }, c: coût ou null, h: Hunting demandé ou 0 }.
  // cout(shard, quantité) rend null si le prix est inconnu. Un attribut déjà commencé prouve que le joueur peut l'absorber.
  function attributsSuivants(r, c, { M, ECLATS, cout }) {
    const niv = Object.fromEntries(Object.entries(c.attr).map(([k, x]) => [k, x[0]])), avant = sommes(apports(M, niv)), res = [];
    for (const [k, [id, nom, rar]] of [...Object.entries(M.attributs), ...Object.entries(ECHOS)]) {
      const [n, reste] = c.attr[k] || [0, 0]; if (n >= 10) continue;
      const apres = sommes(apports(M, { ...niv, [k]: n + 1 })), v = {}; for (const s in apres) { const g = rond(apres[s] - (avant[s] || 0)); if (g > 0) v[s] = g; } if (!Object.keys(v).length) continue;
      const du = ECLATS[rar][n] - reste, boite = r.shards?.l[id]?.[1] || 0, q = Math.max(0, du - boite); res.push({ i: id, n: nom, x: n + 1, q, b: Math.min(boite, du), v, c: q ? cout(id, q) : 0, h: n || reste ? 0 : HUNTING[rar] });
    }
    return res;
  }
  // Shards à acheter au moindre coût : pour chaque stat, la moins chère par point, puis les moins chères d'abord. stats : celles qui intéressent le joueur.
  // Rend { absorber: déjà payées, acheter, bientot: Hunting trop bas, inconnus: sans prix }. Une stat au maximum n'est pas proposée.
  function shardsUtiles(r, c, O, stats = TOUTES) {
    const l = attributsSuivants(r, c, O), voulues = stats.filter(s => !(total(c, s) >= O.M.max[s])), utile = x => voulues.some(s => x.v[s]), ferme = x => r.niveaux?.HUNTING != null && r.niveaux.HUNTING < x.h;
    const meilleures = l2 => { const pris = new Set(); for (const s of voulues) { const x = l2.filter(y => y.v[s]).sort((a, b) => a.c / a.v[s] - b.c / b.v[s])[0]; if (x) pris.add(x); } return [...pris].sort((a, b) => a.c - b.c); };
    const connues = l.filter(x => utile(x) && x.c !== null), payees = connues.filter(x => !x.q && !ferme(x));
    return { absorber: payees, acheter: meilleures(connues.filter(x => x.q && !ferme(x))), bientot: meilleures(connues.filter(ferme)), inconnus: l.filter(x => utile(x) && x.c === null).length };
  }

  // r : Profil.lire (avec porte, sac, essence, reglage...). D : { M: MES_STATS, S: STATS, ARBRES, ACCESSOIRES, SLAYERS, ECLATS, faits: carnet.metiers-maxer }.
  // Rend { s: { stat: [[origine, valeur, nom]] }, cond: [[stat, nom, texte]], tenue, familier, attr, hors: attributs absorbés qu'on n'additionne pas, manque }.
  function calculer(r, D) {
    const M = D.M, s = {}, cond = [], manque = [], ajouter = (stat, o, v, n) => { if (!v || !TOUTES.includes(stat)) return; const l = s[stat] ||= [], x = l.find(y => y[0] === o && y[2] === n); if (x) x[1] = rond(x[1] + v); else l.push([o, rond(v), n]); };
    for (const k in M.base) ajouter(k, 'base', M.base[k]);
    for (const [k, n] of Object.entries(r.niveaux || {})) for (const [stat, t] of Object.entries(M.metiers[k] || {})) ajouter(stat, 'metier', t[Math.min(n, t.length - 1)], k);
    if (!Object.keys(r.niveaux || {}).length) manque.push('metiers');
    if (r.niveauSb != null) { ajouter('Health', 'sb', 5 * r.niveauSb); ajouter('Strength', 'sb', Math.floor(r.niveauSb / 5)); } else manque.push('sb');
    ajouter('Health', 'bestiaire', r.bestiaire);
    const sl = {}; for (const [k, xp] of Object.entries(r.slayers || {})) { const n = sl[k] = (D.SLAYERS?.find(x => x.id === k)?.n || []).filter(x => xp >= x[0]).length; for (const [stat, t] of Object.entries(M.slayers[k] || {})) ajouter(stat, 'slayer', t[n], k); }
    // Tenue.
    const tenue = {}; let set = null;
    for (const p of r.porte || []) { const st = lireTexte(p.l); tenue[p.p] = { id: p.id, ench: p.ench }; for (const k in st) ajouter(k, p.p === 'collier' || p.p === 'cape' || p.p === 'ceinture' || p.p === 'gants' ? 'equipement' : 'armure', st[k], p.id); set ||= bonusSet(p.l); }
    if (!(r.porte || []).length) manque.push('tenue');
    if (set) { const f = fixe(set.t); if (f) for (const k in f) ajouter(k, 'set', f[k], set.nom); else for (const k of TOUTES) if (new RegExp(`\\d%? ${k}\\b`).test(set.t)) cond.push([k, set.nom, set.t]); }
    // Accessoires : une seule version par famille, la meilleure.
    const fam = new Map((D.ACCESSOIRES?.familles || []).flatMap((f, i) => f.map((x, k) => [x, [i, k]]))), garde = new Map();
    for (const a of r.sac || []) { const f = fam.get(a.id) || [a.id, 0], x = garde.get(f[0]); if (!x || f[1] > x[1]) garde.set(f[0], [a, f[1]]); }
    for (const [a] of garde.values()) { const st = lireTexte(a.l); for (const k in st) ajouter(k, 'accessoire', st[k], a.id); }
    if (!r.sac) manque.push('accessoires');
    // Familier sorti : ses stats seules, à son niveau.
    const f = (r.familiers || []).find(x => x.actif);
    if (f) { const st = M.familiers[f.id]?.[f.r]; if (st) { const haut = st._ || 100, q = Math.min(1, (f.n - 1) / (haut - 1)); for (const k in st) if (k !== '_') ajouter(k, 'familier', st[k][0] + (st[k][1] - st[k][0]) * q, f.id); } } else manque.push('familier');
    // Maxwell.
    const p = r.pouvoir && Object.entries(D.S?.pouvoirs || {}).find(([n]) => n.toLowerCase().replace(/\W/g, '') === String(r.pouvoir).toLowerCase().replace(/\W/g, ''));
    if (p && r.ap > 0) { const m = multAP(r.ap) / multAP(250); for (const k in p[1].s) ajouter(POUVOIR[k], 'pouvoir', p[1].s[k] * m, p[0]); for (const k in p[1].u) ajouter(POUVOIR[k], 'pouvoir', p[1].u[k], p[0]); } else manque.push('pouvoir');
    for (const [k, n] of Object.entries(r.reglage || {})) if (M.reglage[k] && n > 0) ajouter(M.reglage[k][0], 'reglage', M.reglage[k][1] * n);
    // Attributs.
    const attr = {}, hors = []; for (const [k, n] of Object.entries(r.attributs || {})) {
      const a = M.attributs[k] || ECHOS[k], c = M.cond[k]; if (!a && !c) { if (n > 0) hors.push(k); continue; }
      const pas = D.ECLATS[(a || c).at(a ? 2 : 3)] || D.ECLATS.COMMON, [niv, reste] = niveauEclats(n, pas); if (a) attr[k] = [niv, reste]; else if (niv) for (const st of TOUTES) if (new RegExp(`[\\d.]+%? (?:Mining Fortune, )?${st}\\b`).test(c[2])) cond.push([st, `${c[1]} ${niv}`, c[2]]);
    }
    for (const [st, v, n] of apports(M, Object.fromEntries(Object.entries(attr).map(([k, x]) => [k, x[0]])))) ajouter(st, 'attribut', v, n);
    if (!r.attributs) manque.push('attributs');
    // Arbres : un perk désactivé en jeu ne compte pas.
    const noeuds = {}; for (const [k, A] of [['mining', D.ARBRES?.hotm], ['foraging', D.ARBRES?.hotf]]) for (const q of A?.perks || []) {
      const n = r.noeuds?.[k]?.[q[0]]; if (!(n > 0) || r.noeuds[k]['toggle_' + q[0]] === false) continue; noeuds[q[0]] = n; if (HASARD.has(q[0])) continue;
      for (const [e, [a, b]] of Object.entries(q[7])) if (NOEUDS[k][e] && !(e === 'sa' && !q[0])) ajouter(NOEUDS[k][e], 'arbre', a + b * n, q[1]);
    }
    for (const [k, n] of Object.entries(r.essence || {})) if (M.essences[k]) for (const st in M.essences[k][2]) ajouter(st, 'essence', M.essences[k][2][st] * n, M.essences[k][1]);
    if (r.scoreFamiliers != null) ajouter('Magic Find', 'score', M.trouve.reduce((a, [q, v]) => r.scoreFamiliers >= q ? v : a, 0));
    for (const [k, [st, v]] of Object.entries(PROGRES)) ajouter(st, 'progres', (D.faits?.[k] || 0) * v, k);
    // Temporaires : cookie et gâteaux d'anniversaire, seulement si le profil les donne encore actifs.
    if (r.cookie) { for (const st of FAMILLES[7][2]) ajouter(st, 'cookie', 25); ajouter('Magic Find', 'cookie', 10); }
    for (const [st, v] of r.gateaux || []) ajouter(st, 'gateau', v);
    return { s, cond, tenue, familier: f ? { id: f.id, r: f.r, n: f.n } : null, attr, noeuds, slayers: sl, essence: r.essence || {}, hors, manque };
  }
  const total = (c, stat) => rond((c.s[stat] || []).reduce((a, x) => a + x[1], 0));

  // Condition de niveau remplie ? true, false, ou null si le profil ne permet pas de le savoir.
  const ROMAIN = { zombie: 'Zombie', spider: 'Spider', wolf: 'Wolf', enderman: 'Enderman', blaze: 'Blaze', vampire: 'Vampire' };
  function permis(t, r, c) {
    let m; if ((m = /^(\w+) (?:Skill|Level) (\d+)$/.exec(t))) { const k = m[1].toUpperCase(), n = k === 'CATACOMBS' ? r.cata : k === 'GARDEN' ? r.jardin?.n : r.niveaux?.[k]; return n == null ? null : n >= +m[2]; }
    if ((m = /^Heart of the Mountain Tier (\d+)$/.exec(t))) return r.hotm == null ? null : r.hotm >= +m[1];
    if ((m = /^(\w+) Slayer (\d+)$/.exec(t))) { const k = Object.keys(ROMAIN).find(x => ROMAIN[x] === m[1]); return k && c.slayers[k] != null ? c.slayers[k] >= +m[2] : null; }
    return null;
  }
  // Résultat vide : joueur sans profil lu. Les pistes restent générales.
  const VIDE = { s: {}, cond: [], tenue: {}, familier: null, attr: {}, noeuds: {}, slayers: {}, essence: {}, manque: [] };
  // Pistes pour une stat. O : { M, SOURCES, D (descriptions), StatCalc, familles, ECLATS, SLAYERS, prix(id), possede: Set, budget, nomsStats }.
  // Rend { sans: rien à enlever, avec: remplace une pièce, jeu: gratuit, bientot }. Chaque piste : { g: genre, i, n, v: gain, c: coût ou null, perte, cond, x }.
  function pistes(stat, r, c, O) {
    const M = O.M, sans = [], avec = [], jeu = [], bientot = [], src = O.StatCalc.sources([stat], O.nomsStats, { D: O.D, S: O.SOURCES, familles: O.familles });
    const nu = id => lireTexte((O.D.d[id] || O.SOURCES.plus[id]?.slice(1))?.[0]), reqs = id => (O.D.d[id]?.[1] || []).map(t => [t, permis(t, r, c)]);
    const poser = (l, x, id, plus = []) => { const q = [...(id ? reqs(id) : []), ...plus.map(t => [t, permis(t, r, c)])], non = q.filter(y => y[1] === false).map(y => y[0]); x.v = rond(x.v); if (x.v <= 0) return; if (non.length) { if (x.c !== null) bientot.push({ ...x, cond: non }); } else l.push({ ...x, cond: q.filter(y => y[1] === null).map(y => y[0]) }); };
    for (const [k, t] of Object.entries(M.metiers)) if (t[stat] && r.niveaux?.[k] != null) { const n = r.niveaux[k], a = t[stat], v = a[n + 1] - a[n]; if (v > 0) jeu.push({ g: 'metier', n: k, x: n + 1, v: rond(v), max: a.length - 1, tout: rond(a.at(-1) - a[n]) }); }
    for (const [k, t] of Object.entries(M.slayers)) if (t[stat]) { const n = c.slayers[k] || 0, x = t[stat].findIndex((v, i) => i > n && v > t[stat][n]); if (x > 0) jeu.push({ g: 'slayer', n: k, x, v: rond(t[stat][x] - t[stat][n]), xp: O.SLAYERS.find(y => y.id === k).n[x - 1][0] - (r.slayers?.[k] || 0) }); }
    if (stat === 'Health' && r.niveauSb != null) jeu.push({ g: 'sb', x: r.niveauSb + 1, v: 5 });
    if (stat === 'Strength' && r.niveauSb != null) jeu.push({ g: 'sb', x: 5 * (Math.floor(r.niveauSb / 5) + 1), v: 1 });
    const reg = Object.values(M.reglage).find(x => x[0] === stat); if (reg && r.ap >= 10) jeu.push({ g: 'reglage', v: reg[1], x: Math.floor(r.ap / 10) });
    for (const [k, A, B] of [['mining', O.ARBRES.hotm, 'hotm'], ['foraging', O.ARBRES.hotf, 'hotf']]) for (const p of A.perks) for (const [e, [a, b]] of Object.entries(p[7])) if (NOEUDS[k][e] === stat && !HASARD.has(p[0])) { const n = c.noeuds[p[0]] || 0; if (n < p[4]) jeu.push({ g: B, n: p[1], x: n + 1, max: p[4], v: rond(n ? b : a + b) }); }
    // Attributs : jusqu'au niveau suivant.
    for (const x of attributsSuivants(r, c, { M, ECLATS: O.ECLATS, cout: (i, q) => { const u = O.prix(i); return u == null ? null : u * q; } })) if (x.v[stat]) poser(sans, { g: 'attribut', i: x.i, n: x.n, x: x.x, q: x.q, b: x.b, v: x.v[stat], c: x.c, ...(x.q ? {} : { a: true }) }, null, x.h ? [`Hunting Skill ${x.h}`] : []);
    for (const [k, [ess, nom, st, cout]] of Object.entries(M.essences)) if (st[stat]) { const n = c.essence[k] || 0; if (n < cout.length) { const u = O.prix(ess); poser(sans, { g: 'essence', i: ess, n: nom, x: n + 1, q: cout[n], v: st[stat], c: u == null ? null : u * cout[n] }); } }
    // Accessoires : la meilleure version de chaque famille, moins celle déjà possédée.
    for (const a of src.places.accessoire || []) { const f = O.familles.find(y => y.includes(a.i)) || [a.i], rang = f.findLastIndex(i => O.possede.has(i)); if (rang >= f.indexOf(a.i)) continue; const av = rang < 0 ? 0 : nu(f[rang])[stat] || 0; poser(sans, { g: 'accessoire', i: a.i, v: a.v - av, c: O.prix(a.i), rem: rang < 0 ? null : f[rang] }, a.i); }
    // Enchantements des pièces portées.
    const OU = { Armor: TENUE.slice(0, 4), Helmet: ['casque'], Chestplate: ['plastron'], Leggings: ['jambieres'], Boots: ['bottes'], Necklace: ['collier'], Cloak: ['cape'], Belt: ['ceinture'], Gloves: ['gants'], Bracelet: ['gants'], Equipment: TENUE.slice(4) };
    for (const [k, nivs] of Object.entries(M.ench)) {
      const e = O.D.e[k.toUpperCase()]; if (!e || !Object.values(nivs).some(x => x[stat])) continue;
      const places = [...new Set((e[5] || []).flatMap(t => OU[t] || []))].filter(p => c.tenue[p]);
      let meilleur = null; for (const L of Object.keys(nivs).map(Number).sort((a, b) => a - b)) {
        const l = places.filter(p => (c.tenue[p].ench?.[k] || 0) < L), g = l.reduce((a, p) => a + (nivs[L][stat] || 0) - (nivs[c.tenue[p].ench?.[k]]?.[stat] || 0), 0), u = O.prix(`ENCHANTMENT_${k.toUpperCase()}_${L}`);
        if (l.length && g > 0 && u != null) { const x = { g: 'ench', i: `ENCHANTMENT_${k.toUpperCase()}_${L}`, n: e[0], x: L, q: l.length, v: g, c: u * l.length }; if (!meilleur || x.c / x.v < meilleur.c / meilleur.v) meilleur = x; }
      }
      if (meilleur) { const q = (e[3] || []).map(t => [t, permis(t, r, c)]); if (q.some(y => y[1] === false)) bientot.push({ ...meilleur, v: rond(meilleur.v), cond: q.filter(y => y[1] === false).map(y => y[0]) }); else poser(sans, meilleur); }
    }
    // Pièces : comparées nues, car reforge et enchantements se refont.
    const pertes = (a, b) => Object.keys(a).filter(k => k !== stat && a[k] - (b[k] || 0) > 0).map(k => [k, rond(a[k] - (b[k] || 0))]).sort((x, y) => y[1] - x[1]).slice(0, 4);
    for (const p of TENUE) if (Object.keys(c.tenue).length) { const moi = c.tenue[p]?.id, a = moi ? nu(moi) : {}; for (const x of (src.places[p] || []).filter(y => y.i !== moi && y.i.replace('STARRED_', '') !== moi)) { const n = nu(x.i), a2 = O.possede.has(x.i); poser(avec, { g: 'piece', p, i: x.i, v: x.v - (a[stat] || 0), c: a2 ? 0 : O.prix(x.i), rem: moi || null, perte: pertes(a, n), a: a2 }, x.i); } }
    // Familiers : au niveau maximum, sauf ceux du joueur, à leur niveau.
    const val = (f, n) => { const s = M.familiers[f.id]?.[f.r]; if (!s?.[stat]) return 0; return s[stat][0] + (s[stat][1] - s[stat][0]) * Math.min(1, (n - 1) / ((s._ || 100) - 1)); }, act = c.familier, tout = (f, n) => Object.fromEntries(Object.entries(M.familiers[f.id]?.[f.r] || {}).filter(([k]) => k !== '_').map(([k, [a, b]]) => [k, a + (b - a) * Math.min(1, (n - 1) / ((M.familiers[f.id][f.r]._ || 100) - 1))])), perdu = (f, n) => act ? pertes(tout(act, act.n), tout(f, n)) : [], ici = act ? val(act, act.n) : 0;
    if (act || r.familiers?.length) {
      const miens = (r.familiers || []).filter(f => !f.actif).map(f => ({ f, v: val(f, f.n) - ici })).sort((a, b) => b.v - a.v)[0]; if (miens?.v > 0) avec.push({ g: 'familier', p: 'familier', i: `${miens.f.id};${miens.f.r}`, x: miens.f.n, v: rond(miens.v), c: 0, rem: act ? `${act.id};${act.r}` : null, perte: perdu(miens.f, miens.f.n), cond: [], a: true });
      for (const y of src.places.familier || []) { const [id, q] = y.i.split(';'); if ((r.familiers || []).some(f => f.id === id && f.r >= +q)) continue; const h = M.familiers[id]?.[q]?._ || 100; poser(avec, { g: 'familier', p: 'familier', i: y.i, x: h, v: val({ id, r: +q }, h) - ici, c: O.prix(y.i), rem: act ? `${act.id};${act.r}` : null, perte: perdu({ id, r: +q }, h) }, y.i); }
    }
    const parPoint = (a, b) => (a.c ?? Infinity) / a.v - (b.c ?? Infinity) / b.v || b.v - a.v, connus = l => l.filter(x => x.c !== null).sort(parPoint);
    // Une seule pièce par emplacement : la plus forte que le budget permet, sinon la moins chère par point.
    const B = O.budget ?? Infinity, fort = (a, b) => (b.c <= B) - (a.c <= B) || (a.c <= B ? b.v - a.v || a.c - b.c : parPoint(a, b));
    const uneParPlace = l => { const vus = new Set(); return l.filter(x => !vus.has(x.p) && vus.add(x.p)); };
    return { sans: connus(sans), avec: uneParPlace(avec.filter(x => x.c !== null).sort(fort)), jeu: jeu.sort((a, b) => b.v - a.v), bientot: connus(bientot).slice(0, 2), inconnus: [...sans, ...avec].filter(x => x.c === null).length };
  }
  // Points de tuning que le profil permet de compter : { n, ap, boite }, ou null si l'Accessory Power n'est pas lu. C'est un minimum (voir data/tuning.js).
  function pointsTuning(T, r, ECLATS) {
    const pose = Object.values(r.reglage || {}).reduce((a, x) => a + x, 0); if (!Number.isFinite(r.ap)) return null;
    const ap = Math.floor(r.ap / T.parPouvoir), boite = niveauEclats(r.attributs?.[T.boite[0]] || 0, ECLATS[T.boite[1]])[0];
    return { n: Math.max(pose, ap + boite), ap, boite };
  }
  // Meilleure répartition de n points. T : TUNING ; stats : valeurs actuelles, points déjà posés compris ; pose : { clé: points } ; but : un objectif de BUTS, ou une stat.
  // BUTS et CLES : ceux de assets/reforges-calc.js, pour que les deux pages jugent pareil. Exact : toutes les répartitions utiles sont essayées.
  // Rend { manque: [stats] } si une stat nécessaire est inconnue, sinon { p, reste, gain: % ou null, seuls: [[clé, gain]], lignes: [[clé, points avant, après, stat avant, après]], deja }.
  function tuning({ T, stats, pose, n, but, BUTS, CLES }) {
    const V = T.valeurs, cles = Object.keys(V), de = k => pose[k] || 0, connue = s => Number.isFinite(stats[s]), calcul = !!BUTS[but], utiles = cles.filter(k => calcul ? CLES[but].includes(V[k][0]) : V[k][0] === but);
    const manque = utiles.map(k => V[k][0]).filter(s => !connue(s)); if (manque.length) return { manque };
    const nue = Object.fromEntries(utiles.map(k => [V[k][0], Math.max(0, stats[V[k][0]] - de(k) * V[k][1])])), stat = (k, x) => nue[V[k][0]] + x * V[k][1];
    // Ce que les points ne changent pas (Damage, Ferocity, Ability Damage) s'annule dans la comparaison.
    const score = p => { const b = { Damage: 0, Ferocity: 0, 'Ability Damage': 0 }; for (const k of utiles) b[V[k][0]] = stat(k, p[k] || 0); return calcul ? BUTS[but](b) : Math.min(T.limites[but] ?? Infinity, b[but]); };
    // Au-delà de ce nombre, la limite de la stat est atteinte.
    const plein = k => { const m = T.limites[V[k][0]]; return m === undefined ? n : Math.min(n, Math.max(0, Math.ceil((m - nue[V[k][0]]) / V[k][1] - 1e-9))); };
    let p = {}, haut = score({}); const essai = q => { const v = score(q); if (v > haut * (1 + 1e-9)) { haut = v; p = q; } };
    if (but === 'degats') for (let c = 0; c <= plein('critical_chance'); c++) for (let a = 0; a <= Math.min(n - c, plein('attack_speed')); a++) {
      // Strength et Crit Damage se multiplient : le sommet est à un endroit précis, entre deux entiers.
      const r = n - c - a, q = Math.min(1, stat('critical_chance', c) / 100), m = q ? (r + 100 / q + nue['Crit Damage'] - 100 - nue.Strength) / 2 : r, borne = x => Math.max(0, Math.min(r, x));
      for (const s of new Set([borne(Math.floor(m)), borne(Math.ceil(m))])) essai({ strength: s, critical_damage: r - s, critical_chance: c, attack_speed: a });
    } else if (but === 'survie') for (let h = 0; h <= n; h++) essai({ health: h, defense: n - h });
    else { // Une stat : jusqu'à sa limite ; les points de trop restent où ils sont.
      const q = { [utiles[0]]: plein(utiles[0]) }; let r = n - q[utiles[0]]; for (const k of cles) if (k !== utiles[0] && de(k)) { q[k] = Math.min(r, de(k)); r -= q[k]; } essai(q);
    }
    const avant = score(pose), total = Object.values(pose).reduce((a, x) => a + x, 0), deja = total <= n && avant >= haut * (1 - 1e-9) && avant > 0; if (deja) p = { ...pose };
    p = Object.fromEntries(Object.entries(p).filter(x => x[1] > 0));
    const pc = v => avant > 0 ? (v / avant - 1) * 100 : 0;
    return { p, deja, reste: n - Object.values(p).reduce((a, x) => a + x, 0), gain: calcul ? pc(score(p)) : null, seuls: calcul ? utiles.map(k => [k, pc(score({ [k]: n }))]).sort((a, b) => b[1] - a[1]) : [],
      lignes: cles.filter(k => de(k) || p[k]).map(k => { const s = V[k][0], x = connue(s) ? stats[s] : null; return [k, de(k), p[k] || 0, x, x === null ? null : rond(x + ((p[k] || 0) - de(k)) * V[k][1])]; }) };
  }
  return { pointsTuning, tuning, FAMILLES, TOUTES, POURCENT, TENUE, ECHOS, HUNTING, apports, attributsSuivants, shardsUtiles, propre, lireTexte, bonusSet, fixe, VIDE, calculer, total, permis, pistes, multAP };
})();
if (typeof module !== 'undefined') module.exports = MesStats;
