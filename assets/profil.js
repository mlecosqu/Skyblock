// Lecture d'un profil Hypixel : ce que le joueur possède, puis de quoi remplir les pages du site. Pur, testé par tests/profil.test.js.
// Noms des champs : relevés dans les bibliothèques publiques @zikeji/hypixel (septembre 2026) et skyhelper-networth (décembre 2026).
// Un champ absent n'est jamais compté comme zéro : il est noté dans « manque » et la page le dit.
if (typeof L === 'undefined') require('./langue.js');
const Profil = (() => {
  // Relevé dans NEU (constants/pets.json et leveling.json), XP par niveau.
  const FAMILIER = [100, 110, 120, 130, 145, 160, 175, 190, 210, 230, 250, 275, 300, 330, 360, 400, 440, 490, 540, 600, 660, 730, 800, 880, 960, 1050, 1150, 1260, 1380, 1510, 1650, 1800, 1960, 2130, 2310, 2500, 2700, 2920, 3160, 3420, 3700, 4000, 4350, 4750, 5200, 5700, 6300, 7000, 7800, 8700, 9700, 10800, 12000, 13300, 14700, 16200, 17800, 19500, 21300, 23200, 25200, 27400, 29800, 32400, 35200, 38200, 41400, 44800, 48400, 52200, 56200, 60400, 64800, 69400, 74200, 79200, 84700, 90700, 97200, 104200, 111700, 119700, 128200, 137200, 146700, 156700, 167700, 179700, 192700, 206700, 221700, 237700, 254700, 272700, 291700, 311700, 333700, 357700, 383700, 411700, 441700, 476700, 516700, 561700, 611700, 666700, 726700, 791700, 861700, 936700, 1016700, 1101700, 1191700, 1286700, 1386700, 1496700, 1616700, 1746700, 1886700];
  const DECALAGE = { COMMON: 0, UNCOMMON: 6, RARE: 11, EPIC: 16 }, RARETES = ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHIC'];
  const CATA = [50, 75, 110, 160, 230, 330, 470, 670, 950, 1340, 1890, 2665, 3760, 5260, 7380, 10300, 14400, 20000, 27600, 38000, 52500, 71500, 97000, 132000, 180000, 243000, 328000, 445000, 600000, 800000, 1065000, 1410000, 1900000, 2500000, 3300000, 4300000, 5600000, 7200000, 9200000, 12000000, 15000000, 19000000, 24000000, 30000000, 38000000, 48000000, 60000000, 75000000, 93000000, 116250000];
  const MONTAGNE = [0, 3000, 9000, 25000, 60000, 100000, 150000, 210000, 290000, 400000], JARDIN = [0, 70, 70, 140, 240, 600, 1500, 2000, 2500, 3000, 10000, 10000, 10000, 10000, 10000];
  const nombre = x => typeof x === 'number' && Number.isFinite(x) ? x : null, objet = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {};
  // Niveau atteint : pas = XP demandée pour chaque niveau.
  function niveau(xp, pas) { let n = 0, r = xp; while (n < pas.length && r >= pas[n]) r -= pas[n++]; return n; }
  // Niveau avec un tableau d'XP totale (data/metiers.js).
  const palier = (xp, totaux) => totaux.filter(x => xp >= x).length;
  const DRAGON = /^(GOLDEN|JADE|ROSE)_DRAGON$/;
  function niveauFamilier(p) {
    const pas = FAMILIER.slice(DECALAGE[p.tier] ?? 20).slice(0, 99), xp = nombre(p.exp) || 0, n = 1 + niveau(xp, pas);
    // Les dragons continuent jusqu'au niveau 200, à 1 886 700 XP par niveau.
    return n < 100 || !DRAGON.test(p.type) ? n : Math.min(200, 100 + Math.floor((xp - pas.reduce((a, b) => a + b, 0)) / 1886700));
  }

  // Objets d'un sac, dans un texte compressé. Un sac illisible est signalé, pas ignoré en silence.
  async function sac(b64, entier) {
    const s = atob(b64), o = Uint8Array.from(s, c => c.charCodeAt(0)), H = typeof HDVLecture === 'undefined' ? require('./hdv.js') : HDVLecture;
    const x = new Uint8Array(await new Response(new Blob([o]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
    return entier ? (H.nbt(x).i || []).map(i => i?.tag) : (H.nbt(x).i || []).map(i => i?.tag?.ExtraAttributes).filter(e => e?.id);
  }

  // Shards. Hypixel garde l'ancien nom de certains attributs : nom du profil → nom du jeu, comme dans nos données (NEU, attribute_shards : internalName et abilityName ; même lecture que SkyCrypt et skyblock-pv, décembre 2026).
  const NOMS_SHARDS = { hunter: 'creature_fisher', arachno_resistance: 'arthropod_resistance', visitor_bait: 'visitor_speed', hunters_suppress: 'hunter_s_suppress', blazing: 'infernal_ruler', fishing_experience: 'sea_wisdom', big_game_hunter: 'mythological_tracker', foragers_fortune: 'forager_s_fortune', fishers_fortune: 'fisher_s_fortune', fortitude: 'unlimited_fortitude', mending: 'vitality', maximal_torment: 'unlimited_torment', life_regeneration: 'help_from_above', double_hook: 'crimson_hook', hunter_karma: 'hunter_s_karma', rare_bird: 'tracking', almighty: 'almighty_echo', bayou_biter: 'bayou_hook', flora: 'unique_bonus', ice_essence: 'essence_of_ice', hunters_pressure: 'hunter_s_pressure', catacomb_box: 'catacombs_box', humanoid_ruler: 'undead_fortune', kuudra_box: 'kuudra_s_box', spider_essence: 'essence_of_arthropods', crimson_essence: 'essence_of_crimson', undead_essence: 'essence_of_unliving', winter_serendipity: 'winter_s_serendipity', pretty_clothes: 'visitor_brass', forest_essence: 'essence_of_the_forest', hunters_grasp: 'hunter_s_grasp', dragon_essence: 'essence_of_dragons', wither_essence: 'essence_of_wither', humanoid_ruler_new: 'humanoid_ruler', witchs_fortune: 'witch_s_fortune', hunters_fangs: 'hunter_s_fang', insect_power: 'pest_ruler', undead: 'undead_ruler', spirit_axe: 'woodland_ruler', arachno: 'arthropod_ruler', kat_favorite: 'kat_s_favorite', ender: 'ender_ruler', forest_felling: 'helix_timber' };
  // Attribut d'une shard citée par nos pages : { SHARD_ID: nom de l'attribut }.
  function idsShards() {
    const W = typeof window === 'undefined' ? global.window : window, ids = {};
    for (const [k, x] of Object.entries({ ...W.MES_STATS?.attributs, ...W.MES_STATS?.cond })) ids[x[0]] = k;
    for (const m in W.MAXER) for (const l of W.MAXER[m].lignes) if (typeof l[5] === 'string' && l[5][0] === '~') ids[l[5].split(':')[1]] = cleAttribut(l[2]);
    return ids;
  }
  // attributes.stacks : shards absorbées. shards.owned : celles de la Hunting Box, pas encore absorbées. Rend { t: [absorbées, Hunting Box], l: { SHARD_ID: idem } } ; null = non lu, jamais zéro.
  function lireShards(attributs, boite) {
    if (!attributs && !boite) return null;
    const b = {}, somme = o => Object.values(o).reduce((s, n) => s + n, 0), l = {}, ids = idsShards();
    for (const x of boite || []) if (typeof x?.type === 'string' && nombre(x.amount_owned) !== null) { const i = 'SHARD_' + x.type.toUpperCase().replace(/^SHARD_/, ''); b[i] = (b[i] || 0) + x.amount_owned; }
    for (const i of new Set([...Object.keys(ids), ...Object.keys(b)])) { const a = attributs && ids[i] ? attributs[ids[i]] || 0 : null, n = boite ? b[i] || 0 : null; if (a || n) l[i] = [a, n]; }
    return { t: [attributs ? somme(attributs) : null, boite ? somme(b) : null], l };
  }

  const PLACES = ['inventaire', 'armure', 'équipement', 'Ender Chest', 'coffre personnel', 'garde-robe', 'accessoires', 'sac de pêche', 'sac à dos', 'tenues', 'trousse à outils'];
  const liste = j => (Array.isArray(j?.profiles) ? j.profiles : []).map(p => ({ id: p.profile_id, nom: p.cute_name || '?', mode: p.game_mode || null, choisi: !!p.selected }));
  // j : réponse de /skyblock/profiles. uuid sans tirets. Rend null si le joueur n'a pas ce profil.
  async function lire(j, uuid, id, NIVEAUX, jardin) {
    const p = (j?.profiles || []).find(x => id ? x.profile_id === id : x.selected) || (id ? null : j?.profiles?.[0]), m = p?.members?.[uuid];
    if (!m) return null;
    const manque = [], r = { id: p.profile_id, nom: p.cute_name || '?', mode: p.game_mode || null, manque };
    const xp = m.player_data?.experience, inv = m.inventory;
    r.niveaux = {}; if (xp) { for (const k in NIVEAUX) if (nombre(xp['SKILL_' + k]) !== null) r.niveaux[k] = palier(xp['SKILL_' + k], NIVEAUX[k].x); } else manque.push('niveaux de métier');
    // Niveau maximum : 50, puis un niveau par achat chez Anita (Farming). L'XP continue de monter au-delà, le niveau non.
    if (r.niveaux.FARMING > 50 && m.jacobs_contest) r.niveaux.FARMING = Math.min(r.niveaux.FARMING, 50 + (nombre(m.jacobs_contest.perks?.farming_level_cap) || 0));
    const arbre = objet(m.skill_tree), xpM = nombre(arbre.experience?.mining) ?? nombre(m.mining_core?.experience), xpF = nombre(arbre.experience?.foraging);
    r.hotm = xpM === null ? null : niveau(xpM, MONTAGNE); r.hotf = xpF === null ? null : niveau(xpF, MONTAGNE.slice(0, 7).concat(200000));
    r.noeuds = { mining: objet(arbre.nodes?.mining), foraging: objet(arbre.nodes?.foraging) }; if (!arbre.nodes) manque.push('Heart of the Mountain et Heart of the Forest');
    r.attributs = m.attributes?.stacks ? Object.fromEntries(Object.entries(m.attributes.stacks).filter(x => nombre(x[1]) !== null).map(([k, n]) => [NOMS_SHARDS[k] || k, n])) : null; if (!r.attributs) manque.push('attributs');
    const boite = Array.isArray(m.shards?.owned) ? m.shards.owned : null; if (!boite) manque.push('Hunting Box');
    r.shards = lireShards(r.attributs, boite);
    r.familiers = (m.pets_data?.pets || []).filter(x => x?.type && RARETES.includes(x.tier)).map(x => ({ id: x.type, r: Math.min(5, RARETES.indexOf(x.tier) + (x.heldItem === 'PET_ITEM_TIER_BOOST' ? 1 : 0)), n: niveauFamilier(x), tenu: x.heldItem || null, ...(x.active ? { actif: true } : {}) }));
    if (!m.pets_data) manque.push('familiers');
    r.objets = []; r.sacs = [];
    // Où peuvent se trouver les objets. [clé interne, contenu]
    const sacs = [];
    if (inv) {
      const b = objet(inv.bag_contents), ajouter = (n, x) => { if (typeof x?.data === 'string' && x.data) sacs.push([n, x.data]); };
      for (const [n, x] of [['inventaire', inv.inv_contents], ['armure', inv.inv_armor], ['équipement', inv.equipment_contents], ['Ender Chest', inv.ender_chest_contents], ['coffre personnel', inv.personal_vault_contents], ['garde-robe', inv.wardrobe_contents], ['accessoires', b.talisman_bag], ['sac de pêche', b.fishing_bag]]) ajouter(n, x);
      for (const x of Object.values(objet(inv.backpack_contents))) ajouter('sac à dos', x);
      for (const t of ['armor', 'equipment']) for (const l of Object.values(objet(m.loadout?.[t]))) for (const x of Object.values(objet(l))) ajouter('tenues', x);
      for (const t of [m.garden_player_data?.farming_toolkit, m.foraging?.hunting_toolkit]) for (const c of Object.values(objet(t))) for (const x of Object.values(objet(c))) ajouter('trousse à outils', x);
    } else manque.push('inventaire');
    for (const [n, d] of sacs) try { for (const e of await sac(d)) r.objets.push({ ...e, ou: n }); r.sacs.push(n); } catch { manque.push(n); }
    if (inv && !inv.bag_contents?.talisman_bag) manque.push('sac d\'accessoires');
    // Emplacements sans contenu lisible : cachés par le joueur, pas encore débloqués ou abîmés. On ne sait donc pas ce qu'il y a dedans.
    r.nonLus = PLACES.filter(n => !r.sacs.includes(n) || manque.includes(n));
    // Pour « Mes stats » : texte des pièces portées et des accessoires, tel que le jeu l'écrit.
    const lignes = t => (Array.isArray(t?.display?.Lore) ? t.display.Lore : []).map(String), b = objet(inv?.bag_contents), PLACE = { HELMET: 'casque', CHESTPLATE: 'plastron', LEGGINGS: 'jambieres', BOOTS: 'bottes', NECKLACE: 'collier', CLOAK: 'cape', BELT: 'ceinture', GLOVES: 'gants', BRACELET: 'gants' }; r.porte = []; r.sac = null;
    for (const [x, places] of [[inv?.inv_armor, ['bottes', 'jambieres', 'plastron', 'casque']], [inv?.equipment_contents, ['collier', 'cape', 'ceinture', 'gants']]]) if (x?.data) try { (await sac(x.data, true)).forEach((t, i) => { const p = PLACE[/(HELMET|CHESTPLATE|LEGGINGS|BOOTS|NECKLACE|CLOAK|BELT|GLOVES|BRACELET)/.exec(lignes(t).at(-1) || '')?.[1]] || places[i]; if (t?.ExtraAttributes?.id && p) r.porte.push({ p, id: t.ExtraAttributes.id, ench: { ...objet(t.ExtraAttributes.enchantments) }, l: lignes(t) }); }); } catch { /* déjà signalé plus haut */ }
    // Pour les spots de slayer : texte des armes (assets/spots-calc.js en tire les dégâts).
    r.armes = []; for (const x of [inv?.inv_contents, inv?.ender_chest_contents, ...Object.values(objet(inv?.backpack_contents))]) if (x?.data) try { for (const t of await sac(x.data, true)) if (t?.ExtraAttributes?.id && lignes(t).some(y => /(SWORD|BOW|GAUNTLET)/.test(y))) r.armes.push({ id: t.ExtraAttributes.id, l: lignes(t), ench: { ...objet(t.ExtraAttributes.enchantments) } }); } catch { /* idem */ }
    for (const x of [b.talisman_bag, inv?.inv_contents]) if (x?.data) try { const l = (await sac(x.data, true)).filter(t => t?.ExtraAttributes?.id && lignes(t).some(y => /ACCESSORY/.test(y))).map(t => ({ id: t.ExtraAttributes.id, l: lignes(t) })); if (x === b.talisman_bag || r.sac) r.sac = [...(r.sac || []), ...l]; } catch { /* idem */ }
    // Noms vérifiés dans @zikeji/hypixel 4.2.0 (décembre 2026). Absents ou d'une autre forme : ignorés, la page le dit.
    const chiffres = o => Object.fromEntries(Object.entries(objet(o)).filter(([, v]) => nombre(v) > 0));
    r.pouvoir = typeof m.accessory_bag_storage?.selected_power === 'string' ? m.accessory_bag_storage.selected_power : null; const reglage = m.accessory_bag_storage?.tuning?.slot_0; r.reglage = reglage && typeof reglage === 'object' ? chiffres(reglage) : null; /* null = non lu, jamais « aucun point » */ r.essence = chiffres(m.player_data?.perks);
    r.kills = m.bestiary?.kills ? chiffres(m.bestiary.kills) : null; r.bestiaire = nombre(m.bestiary?.milestone?.last_claimed_milestone); r.scoreFamiliers = nombre(m.leveling?.highest_pet_score); r.cookie = m.profile?.cookie_buff_active === true;
    r.gateaux = (Array.isArray(m.player_data?.temp_stat_buffs) ? m.player_data.temp_stat_buffs : []).filter(x => /^cake_/.test(x?.key) && nombre(x.amount) > 0 && x.expire_at > Date.now()).map(x => [String(x.key).slice(5).replace(/^walk_/, '').replace('pet_luck', 'pet_growth').split('_').map(y => y[0]?.toUpperCase() + y.slice(1)).join(' '), x.amount]);
    // Collections : le jeu additionne ce que toute la coopérative a récolté, anciens membres compris (capture de Moran, 27 décembre 2026).
    // Un membre qui cache ses données manque à la somme : les paliers déjà débloqués servent alors de minimum (voir remplir).
    const coop = Object.values(objet(p.members)); r.collection = null; r.paliersCol = {};
    for (const x of coop) for (const [k, v] of Object.entries(objet(x?.collection))) if (nombre(v) > 0) (r.collection ||= {})[k] = (r.collection[k] || 0) + v;
    for (const x of coop) for (const y of Array.isArray(x?.player_data?.unlocked_coll_tiers) ? x.player_data.unlocked_coll_tiers : []) { const k = /^(.+)_(\d+)$/.exec(y); if (k) r.paliersCol[k[1]] = Math.max(r.paliersCol[k[1]] || 0, +k[2]); }
    if (!r.collection) manque.push('collections');
    // Minions : ceux de toute la coopérative comptent pour les emplacements.
    const g = Object.values(objet(p.members)).flatMap(x => x?.player_data?.crafted_generators || []); r.minions = {};
    for (const x of g) { const k = /^(.+)_(\d+)$/.exec(x); if (k) r.minions[k[1]] = Math.max(r.minions[k[1]] || 0, +k[2]); }
    if (!g.length) manque.push('minions fabriqués');
    r.slayers = {}; for (const [k, x] of Object.entries(objet(m.slayer?.slayer_bosses))) if (nombre(x?.xp) !== null) r.slayers[k] = x.xp;
    const c = nombre(m.dungeons?.dungeon_types?.catacombs?.experience); r.cata = c === null ? null : niveau(c, CATA);
    r.classes = Object.fromEntries(Object.entries(objet(m.dungeons?.player_classes)).filter(([, x]) => nombre(x?.experience) !== null).map(([k, x]) => [k, niveau(x.experience, CATA)]));
    r.bourse = nombre(m.currencies?.coin_purse); r.banque = nombre(p.banking?.balance); r.ap = nombre(m.accessory_bag_storage?.highest_magical_power);
    // Trophy Fish : un compteur par poisson et par niveau. Trophy Frogs : le même compteur s'il existe, sinon les tâches de SkyBlock Level.
    const taches = Array.isArray(m.leveling?.completed_tasks) ? m.leveling.completed_tasks : null, NIV = ['BRONZE', 'SILVER', 'GOLD', 'DIAMOND']; r.trophees = [];
    for (const o of [m.trophy_fish, m.trophy_frog]) for (const [k, v] of Object.entries(objet(o))) { const x = /^(\w+)_(BRONZE|SILVER|GOLD|DIAMOND)$/.exec(k.toUpperCase()); if (x && v > 0) r.trophees.push(`${x[1]}:${NIV.indexOf(x[2])}`); }
    for (const t of taches || []) { const x = /^TROPHY_(\w+)_(BRONZE|SILVER|GOLD|DIAMOND)$/.exec(String(t).toUpperCase()); if (x) r.trophees.push(`${x[1]}:${NIV.indexOf(x[2])}`); }
    r.trophees = [...new Set(r.trophees)]; if (!m.trophy_fish) manque.push('Trophy Fish'); if (!m.trophy_frog && !taches) manque.push('Trophy Frogs');
    const charmes = m.rift?.gallery?.secured_trophies; r.charmes = Array.isArray(charmes) ? charmes.map(x => 'RIFT_TROPHY_' + String(x?.type).toUpperCase()) : []; if (!m.rift) manque.push('Timecharms');
    r.niveauSb = nombre(m.leveling?.experience) === null ? null : Math.floor(m.leveling.experience / 100); r.ames = nombre(m.fairy_soul?.total_collected); r.amesPoche = nombre(m.fairy_soul?.unspent_souls);
    // Banque : améliorée une fois pour toute la coopérative (wiki).
    r.banqueCoop = [...new Set(coop.flatMap(x => Array.isArray(x?.leveling?.completed_tasks) ? x.leveling.completed_tasks : []).filter(x => /^BANK_UPGRADE_/.test(x)))];
    r.anita = nombre(m.jacobs_contest?.perks?.double_drops); r.cropshot = nombre(m.player_data?.garden_chips?.cropshot);
    const q = jardin?.garden; r.jardin = q ? { n: nombre(q.garden_experience) === null ? null : niveau(q.garden_experience, JARDIN), parcelles: Array.isArray(q.unlocked_plots_ids) ? q.unlocked_plots_ids.length : null, visiteurs: nombre(q.commission_data?.unique_npcs_served) } : null;
    return r;
  }

  // Musée (/skyblock/museum) : dons du joueur seul, pas de sa coopérative. Rend { dons, special } en identifiants, ou null s'il n'est pas donné.
  async function musee(j, uuid) {
    const m = (j?.members || j?.profile?.members)?.[uuid]; if (!m) return null;
    const special = []; let illisibles = 0;
    for (const x of Array.isArray(m.special) ? m.special : []) try { const e = (await sac(x.items.data))[0]; if (e) special.push(e.id); else illisibles++; } catch { illisibles++; }
    return { dons: Object.keys(objet(m.items)), special, illisibles };
  }
  // Dons du profil retrouvés sur la page Collections, et ceux que nos listes ne connaissent pas.
  function classerMusee(x, C) {
    const { nu } = typeof CollectionsCalc === 'undefined' ? require('./collections-calc.js') : CollectionsCalc;
    const connus = new Set(Object.values(C.musee).flat()), ok = new Set(), inconnus = [];
    for (const i of [...x.dons, ...x.special]) { const k = [i, nu(i)].find(k => connus.has(k)); if (k) ok.add(k); else inconnus.push(i); }
    return { ok: [...ok], inconnus };
  }
  // Où se trouve chaque objet que le musée accepte : { identifiant: [emplacements, une fois chacun] }. Les autres objets n'y sont pas.
  function emplacements(objets, C) {
    const { nu } = typeof CollectionsCalc === 'undefined' ? require('./collections-calc.js') : CollectionsCalc, connus = new Set([...Object.values(C.musee), ...Object.values(C.sets)].flat()), ou = {};
    for (const e of objets) { const i = nu(e.id); if (connus.has(i) && !(ou[i] ||= []).includes(e.ou)) ou[i].push(e.ou); }
    return ou;
  }

  // Niveau d'un attribut d'après les éclats déjà absorbés.
  const niveauAttribut = (n, eclats) => niveau(n, eclats);
  const cleAttribut = nom => nom.replace(/ \(.*/, '').toLowerCase().replace(/[^a-z]+/g, '_');
  // Gemmes posées et emplacements ouverts, pour la page Reforges. Même lecture que GemmesCalc.lire.
  const gemmesDe = e => { const x = objet(e.gems), p = {}; for (const [k, v] of Object.entries(x)) if (/^[A-Z]+_\d+$/.test(k) && typeof (v?.quality || v) === 'string') { p[k] = v?.quality || v; if (typeof x[k + '_gem'] === 'string') p[k + '_gem'] = x[k + '_gem']; } if (Array.isArray(x.unlocked_slots)) p.unlocked_slots = x.unlocked_slots.map(String); return p; };
  const gemmes = (e, sorte) => Object.entries(objet(e.gems)).filter(([k, v]) => k.startsWith(sorte + '_') && (v?.quality || v) === 'PERFECT').length;

  // Règles de « Tout maxer » : ligne → niveau trouvé dans le profil. Types :
  // ref (reforge), ench (enchantement, dès le niveau n ; sans n, son niveau), champ (compteur de l'objet), boost, gem, noeud (perks des arbres).
  const o = (g, f) => ({ g, f }), ref = (g, n) => o(g, e => e.modifier === n), ench = (g, n, v) => o(g, e => { const k = e.enchantments?.[n] || 0; return v ? k >= v : k; }), champ = (g, n) => o(g, e => +e[n] || 0);
  const boost = (g, n, v) => o(g, e => (e.booster_tiers?.[n] ?? (Array.isArray(e.boosters) && e.boosters.includes(n) ? 1 : 0)) >= v), gem = (g, s, v) => o(g, e => gemmes(e, s) >= v), piece = (g, n, v) => o(g, e => String(e[n]?.part ?? e[n] ?? '').toUpperCase() === v);
  const REGLES = {
    foraging: { etoiles: o('outil', e => e.id === 'HELIX_CHOPPER' ? +e.upgrade_level || 0 : 0), frenzy: o('outil', e => e.id === 'HELIX_CHOPPER' ? Math.floor((+e.logs_cut || 0) / 20000) : 0), 'b-hache': boost('outil', 'sweep', 1), 'b-hache2': boost('outil', 'sweep', 2), 'f-hache': boost('outil', 'foraging_fortune', 1), 'f-hache2': boost('outil', 'foraging_fortune', 2), moonglade: ref('outil', 'moonglade'), singularite: champ('outil', 'wood_singularity_count'), absorb: ench('outil', 'absorb'), impression: ench('outil', 'ultimate_first_impression', 5), 'g-hache': gem('outil', 'CITRINE', 2),
      'b-armure': boost('armure', 'sweep', 1), 'b-armure2': boost('armure', 'sweep', 2), 'f-armure': boost('armure', 'foraging_fortune', 1), 'f-armure2': boost('armure', 'foraging_fortune', 2), pledge: ench('armure', 'forest_pledge', 5), jacinthe: ench('armure', 'forest_pledge', 6), groovy: ref('armure', 'groovy'), 'g-armure': gem('armure', 'CITRINE', 2), 'ceinture-s': o('equip', e => e.id === 'SAFARI_BELT' && e.modifier === 'majestic'),
      'b-equip': boost('equip', 'sweep', 1), 'b-equip2': boost('equip', 'sweep', 2), 'f-equip': boost('equip', 'foraging_fortune', 1), 'f-equip2': boost('equip', 'foraging_fortune', 2), marshy: ref('equip', 'marshy'),
      'h-sweep': 'sweep', 'h-fortune': 'foraging_fortune', 'h-madness': 'foraging_madness', 'h-speed': 'forest_speed', 'h-strength': 'forest_strength', 'h-half': 'half_empty', 'h-lottery': 'lottery', 'h-slicer': 'maniac_slicer', 'h-early': 'early_bird' },
    farming: { outil: champ('outil', 'levelable_lvl'), earthy: ref('outil', 'earthy'), overpriced: ref('outil', 'overpriced'), recolte5: ench('outil', 'harvesting', 5), recolte6: ench('outil', 'harvesting', 6), cultivating: ench('outil', 'cultivating'), dummies: champ('outil', 'farming_for_dummies_count'), 'g-outil': gem('outil', 'PERIDOT', 4), fever: ench('outil', 'ultimate_crop_fever', 5),
      bustling: ref('armure', 'bustling'), mossy: ref('armure', 'mossy'), pester5: ench('armure', 'pesterminator', 5), pester6: ench('armure', 'pesterminator', 6), 'g-armure': gem('armure', 'PERIDOT', 2), blossom: o('equip', e => /^BLOSSOM_/.test(e.id)), rooted: ref('equip', 'rooted'),
      'g-anita': r => r.anita, 'g-cropshot': r => r.cropshot, 'g-parcelles': r => r.jardin?.parcelles, pouce: r => compter(r, 'farming', 'equip', e => (e.enchantments?.green_thumb || 0) >= 5) >= 4 ? r.jardin?.visiteurs : null },
    mining: { 'm-saphir': piece('outil', 'drill_part_engine', 'SAPPHIRE_POLISHED_DRILL_ENGINE'), 'm-ambre': piece('outil', 'drill_part_engine', 'AMBER_POLISHED_DRILL_ENGINE'), starfall: piece('outil', 'drill_part_upgrade_module', 'STARFALL_SEASONING'), omelette: piece('outil', 'drill_part_upgrade_module', 'GOBLIN_OMELETTE_SUNNY_SIDE'), bleue: piece('outil', 'drill_part_upgrade_module', 'GOBLIN_OMELETTE_BLUE_CHEESE'), poudre: champ('outil', 'divan_powder_coating'), lustrous: ref('outil', 'lustrous'), ambered: ref('outil', 'ambered'), eff5: ench('outil', 'efficiency', 5), silex: o('outil', e => Math.max(0, (e.enchantments?.efficiency || 0) - 5)), fortune: ench('outil', 'fortune', 4), lapidary: ench('outil', 'lapidary', 5), flowstate: ench('outil', 'ultimate_flowstate', 3), 'go-ambre': gem('outil', 'AMBER', 2), 'go-jade': gem('outil', 'JADE', 2),
      jaded: ref('armure', 'jaded'), 'ga-ambre': gem('armure', 'AMBER', 2), 'ga-jade': gem('armure', 'JADE', 2), pa: o('armure', e => +e.divan_powder_coating > 0), oxi: ref('equip', 'oxidizing'), 'gp-ambre': o('equip', e => e.id === 'DIVAN_PENDANT' && gemmes(e, 'AMBER') > 0), 'gp-jade': o('equip', e => e.id === 'DIVAN_PENDANT' && gemmes(e, 'JADE') > 0),
      'h-v1': 'mining_speed', 'h-f1': 'mining_fortune', 'h-v2': 'speedy_mineman', 'h-f2': 'fortunate_mineman', 'h-pro': 'professional', 'h-gem': 'gem_lover', 'h-arm': 'strong_arm', 'h-metal': 'metal_head', 'h-old': 'old_school', 'h-bloc': 'blockhead', 'h-mall': 'sky_mall' },
    fishing: { speedy: piece('outil', 'line', 'SPEEDY_LINE'), titan: piece('outil', 'line', 'TITAN_LINE'), pitchin: ref('outil', 'pitchin'), stiff: ref('outil', 'stiff'), piscary: ench('outil', 'piscary', 6), bulle: ench('outil', 'piscary', 7), angler: ench('outil', 'angler', 6), expertise: ench('outil', 'expertise'), 'g-canne': gem('outil', 'AQUAMARINE', 2), submerged: ref('armure', 'submerged'), festive: ref('armure', 'festive'), 'g-armure': gem('armure', 'AQUAMARINE', 2), bobbin: ench('armure', 'ultimate_bobbin_time', 5), snowy: ref('equip', 'snowy') },
  };
  const STATS = { foraging: ['sw', 'fo'], farming: ['ff'], mining: ['ms', 'mf'], fishing: ['fs', 'sc'] }, GROUPE = p => p === 'outil' ? 'outil' : /^(casque|plastron|jambieres|bottes)$/.test(p) ? 'armure' : 'equip';
  const PIECES = () => (typeof window === 'undefined' ? global.window : window).METIERS.pieces;
  // Pièce que le niveau du joueur lui permet de porter. Niveau non lu : on ne bloque pas.
  const portable = (r, p) => (p?.c || []).every(([t, a, b]) => t === 'skill' ? !(r.niveaux?.[a] < b) : t === 'hotm' ? !(r.hotm != null && r.hotm < a) : t === 'garden' ? !(r.jardin?.n != null && r.jardin.n < a) : true);
  // Objets du joueur utiles à un métier, avec leur place.
  function utiles(r, metier) {
    const P = PIECES();
    return r.objets.map(e => ({ e, p: P[e.id] })).filter(({ p }) => p && (p.e === 'outil' ? metier === 'farming' ? p.c?.some(c => c[1] === 'FARMING') : metier === 'mining' ? p.s.bp : metier === 'fishing' ? p.s.fs : p.s.sw : STATS[metier].some(k => p.s[k] > 0)) || false);
  }
  // Outil : le meilleur exemplaire. Armure et équipement : nombre de places où une pièce convient.
  function compter(r, metier, g, f, tout) {
    const l = utiles(r, metier).filter(({ p }) => GROUPE(p.e) === g && (tout || portable(r, p))).map(({ e, p }) => [p.e, Number(f(e)) || 0]);
    return g === 'outil' ? Math.max(0, ...l.map(x => x[1])) : new Set(l.filter(x => x[1] > 0).map(x => x[0])).size;
  }

  // Rend { « métier/ligne » : niveau } pour les lignes que le profil permet de connaître.
  function maxer(r, M, ECLATS, familles) {
    const ids = new Set(r.objets.map(e => e.id)), res = {}, P = PIECES(), rang = {}; (familles || []).forEach((f, i) => f.forEach((id, k) => { rang[id] = [i, k]; }));
    const accessoire = id => { const x = rang[id]; return x ? (familles[x[0]] || []).slice(x[1]).some(y => ids.has(y)) : null; };
    for (const m in M) for (const l of M[m].lignes) {
      const k = l[0], g = REGLES[m]?.[k], a = typeof l[5] === 'string' ? l[5] : ''; let n = null;
      if (typeof g === 'string') { const b = r.noeuds[m === 'mining' ? 'mining' : 'foraging']; n = nombre(b[g]); if (n === null && g === 'half_empty') n = nombre(b.half_full); }
      else if (typeof g === 'function') n = nombre(g(r));
      else if (g) { n = compter(r, m, g.g, g.f); if (n !== compter(r, m, g.g, g.f, true)) { res[`${m}/${k}`] = Math.min(l[4], Math.floor(n)); continue; } } // Une pièce trop haute pour le joueur ne compte pas : on corrige aussi l'ancienne lecture.
      else if (k === 'niveau') n = r.niveaux[m.toUpperCase()] ?? null;
      else if (a[0] === '~') { if (r.attributs) n = niveauAttribut(r.attributs[cleAttribut(l[2])] || 0, ECLATS[a.slice(1).split(':')[0]]); }
      else if (/;\d$/.test(a)) { // Les stats d'un familier montent avec son niveau : niveau 85 = 0,85. Dragons : seulement au niveau 200, leur montée n'est pas régulière.
        const [t, q] = a.split(';'), mieux = Math.max(0, ...r.familiers.filter(f => f.id === t && f.r >= +q).map(f => f.n)); n = DRAGON.test(t) ? +(mieux >= 200) : Math.min(1, mieux / 100); if (n > 0) { res[`${m}/${k}`] = n; continue; } }
      else if (l[1] === L('Familier', 'Pet') && a && !a.includes('+')) n = r.familiers.some(f => f.tenu === a) ? 1 : 0;
      else if (l[1] === L('Accessoires', 'Accessories')) n = accessoire(a) ? 1 : 0;
      else if (l[7]?.q) { // Pièces mélangées : la meilleure de chaque emplacement, puis la part de ce set.
        const mieux = {}; for (const i of M[m].lignes.filter(y => y[7]?.q).flatMap(y => y[5].split('+'))) if (ids.has(i) && P[i] && portable(r, P[i]) && !(P[mieux[P[i].e]]?.s.sw >= P[i].s.sw)) mieux[P[i].e] = i;
        n = a.split('+').filter(i => mieux[P[i]?.e] === i).length / l[7].q; if (n > 0 || a.split('+').some(i => ids.has(i))) { res[`${m}/${k}`] = n; continue; } }
      else if (a && l[4] === 1 && a.split('+').every(i => P[i])) n = a.split('+').every(i => ids.has(i)) ? 1 : 0;
      if (n > 0) res[`${m}/${k}`] = Math.min(l[4], Math.floor(n));
    }
    return res;
  }

  // De quoi remplir les pages : { clé de mémoire : valeur }. avant(clé) rend ce qui est déjà noté. Rien n'est décoché.
  function remplir(r, D, avant) {
    const s = {}, ids = new Set(r.objets.map(e => e.id)), objets = k => ({ ...objet(avant(k)) }), ajouter = (k, l) => { const a = Array.isArray(avant(k)) ? avant(k) : [], n = [...new Set([...a, ...l])]; if (n.length > a.length) s[k] = n; };
    const reg = objets('metiers'); for (const [k, n] of Object.entries(r.niveaux)) { const c = /^(FARMING|MINING|FISHING|FORAGING)$/.test(k) ? k.toLowerCase() : k; reg[c] = { ...reg[c], niveau: String(n) }; }
    if (r.hotm !== null) reg.mining = { ...reg.mining, hotm: String(r.hotm) }; if (r.jardin?.n) reg.farming = { ...reg.farming, garden: String(r.jardin.n) }; s.metiers = reg;
    const fam = r.familiers.filter(f => f.n >= (DRAGON.test(f.id) ? 200 : 100)).map(f => f.id + ';' + f.r);
    ajouter('metiers-pieces', [...Object.keys(D.METIERS.pieces).filter(i => ids.has(i)), ...fam.filter(i => D.METIERS.familiers[i])]);
    // Arbres : les réglages du joueur restent, son arbre et son palier sont remplacés. Un perk inconnu de nos données est noté à part, la page le dit.
    if (D.ARBRES) {
      const av = objet(avant('arbres')); s.arbres = { ...av };
      for (const [k, b, n] of [['hotm', r.noeuds.mining, r.hotm], ['hotf', r.noeuds.foraging, r.hotf]]) {
        const A = D.ARBRES[k], l = Object.entries(b).filter(([i, x]) => typeof x === 'number' && x > 0 && i !== A.coeur), x = { ...objet(av[k]) }; if (n) x.palier = n; if (nombre(b[A.coeur])) x.coeur = b[A.coeur];
        if (l.length) { x.moi = Object.fromEntries(l.filter(([i]) => A.perks.some(p => p[0] === i)).map(([i, y]) => [i, Math.min(y, A.perks.find(p => p[0] === i)[4])])); x.inconnus = l.map(e => e[0]).filter(i => !(i in x.moi)).slice(0, 20); }
        s.arbres[k] = x;
      }
    }
    s['metiers-maxer'] = { ...objets('metiers-maxer'), ...maxer(r, D.MAXER, D.ECLATS, D.ACCESSOIRES.familles) };
    if (D.DONJONS) ajouter('donjons-pieces', [...Object.keys(D.DONJONS.pieces).filter(i => ids.has(i)), ...fam]);
    const don = objets('donjons'); for (const [k, v] of [['cata', r.cata], ['combat', r.niveaux.COMBAT], ['mining', r.niveaux.MINING], ['ap', r.ap], ['banque', r.banque]]) if (v !== null && v !== undefined) don[k] = String(Math.floor(v)); s.donjons = don;
    const quatre = (p, l) => { const c = new Set((l || []).map(x => x[0])); return (r.trophees || []).filter(x => c.has(x.split(':')[0])).map(x => p + x); };
    ajouter('collections', [...D.ACCESSOIRES.familles.map(f => f.findLast(i => ids.has(i))).filter(Boolean).map(i => 'a:' + i), ...quatre('t:', D.TROPHEES), ...quatre('g:', D.GRENOUILLES),
      ...(D.TIMECHARMS || []).filter(x => (r.charmes || []).includes(x[0])).map(x => 'r:' + x[0]), ...(r.musee && D.COLLECTIONS ? classerMusee(r.musee, D.COLLECTIONS).ok.map(i => 'm:' + i) : [])]);
    const col = Array.isArray(s.collections) ? s.collections : null; // une seule version par famille : la meilleure
    if (col) s.collections = col.filter(x => { if (!x.startsWith('a:')) return true; const f = D.ACCESSOIRES.familles.find(f => f.includes(x.slice(2))); return !f || !f.slice(f.indexOf(x.slice(2)) + 1).some(i => col.includes('a:' + i)); });
    if (r.collection) { const q = objets('collections-objets'); for (const [k, v] of Object.entries(r.collection)) if (v > 0) q[k] = Math.max(q[k] || 0, Math.floor(v)); for (const [id, , p] of Object.values(D.PALIERS?.col || {}).flat()) { const n = r.paliersCol?.[id]; if (n) q[id] = Math.max(q[id] || 0, p[Math.min(n, p.length) - 1][0]); } s['collections-objets'] = q; }
    const mi = objets('minions-faits'); for (const [k, n] of Object.entries(r.minions)) if (D.JEU.minions[k]) mi[k] = Math.max(mi[k] || 0, n); s['minions-faits'] = mi;
    const sl = objets('slayers-xp'); for (const x of D.SLAYERS.l) { const v = r.slayers[x.id] ?? r.slayers[x.cle]; if (v !== undefined) sl[x.id] = Math.max(sl[x.id] || 0, Math.floor(v)); } s['slayers-xp'] = sl;
    return s;
  }
  return { NOMS_SHARDS, gemmesDe, liste, lire, musee, classerMusee, emplacements, maxer, remplir, niveau, niveauFamilier, cleAttribut, REGLES, sac };
})();
if (typeof module !== 'undefined') module.exports = Profil;
