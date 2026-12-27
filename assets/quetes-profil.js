// Quêtes terminées d'après le profil Hypixel. Pur, testé par tests/quetes-profil.test.js.
// Règle : une quête n'est cochée que si le profil le prouve. Un doute = pas cochée. Ce que le site ne reconnaît pas est gardé dans « inconnus », jamais deviné.
// Champs relevés dans la bibliothèque publique @zikeji/hypixel 4.2.0 (décembre 2026) ; identifiants « rift_… » dans NotEnoughUpdates-REPO (rift_guide.json).
const QuetesProfil = (() => {
  const objet = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {}, liste = x => Array.isArray(x) ? x.filter(y => typeof y === 'string') : [], nombre = x => typeof x === 'number' && isFinite(x) ? x : 0;
  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  // Même forme pour « Talk to Sad Jacquelle » et « talk_to_sad_jacquelle » : sans casse, ponctuation ni article.
  const norme = s => String(s).toLowerCase().replace(/['’]/g, '').split(/[^a-z0-9]+/).filter(m => m && !/^(a|an|the|your)$/.test(m)).join(' ');
  const ROMAINS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'], NIV = ['BRONZE', 'SILVER', 'GOLD', 'DIAMOND'];
  // Tâches de Moonglade Marsh suivies par le jeu (foraging.hina) : identifiant, nom du chapitre.
  const HINA = { CATCH_AZURE_5: 'Catch Azure Shards', CATCH_VERDANT_5: 'Catch Verdant Shards', KILL_CHILLSHOTS_10: 'Kill Chillshots', CATCH_INVISIBUG_1: 'Catch an Invisibug', COLLECT_50_BERRIES: 'Collect Berries from Bushes', CATCH_MOSSYBIT_5: 'Catch Mossybit Shards', COLLECT_50_SEA_LUMIES: 'Collect Sea Lumies', CATCH_COD_5: 'Catch Cod Shards', CATCH_SALMON_5: 'Catch Salmon Shards', CATCH_HIDEONLEAF_5: 'Catch Hideonleaf Shards', CATCH_CORALOT_5: 'Catch Coralot Shards', CATCH_DREADWING_3: 'Catch Dreadwing Shards', CATCH_MUDWORM_1: 'Find a Mudworm', KILL_25_DROWNED: 'Kill Drowned Creatures', CATCH_STRIDER_SURFER_10: 'Catch Stridersurfer Shards', FUSE_5_ELEMENTAL_SHARDS: 'Fuse into Elemental Shards', CATCH_JOYDIVE_10: 'Catch Joydive Shards', CATCH_LUMISQUID_10: 'Catch Lumisquid Shards', CATCH_SHELLWISE_10: 'Catch Shellwise Shards', CATCH_SPIKE_10: 'Catch Spike Shards' };
  // Guide du Rift : identifiant du jeu, puis zone et nom chez nous quand le nom ne suffit pas (deux bateaux du même nom, orthographes différentes).
  const RIFT = { rift_boat_1: ['wyld-woods', "Reed's Boat: Powerful Glue (Larva Silk)"], rift_boat_5: ['colosseum', "Reed's Boat: Powerful Glue"], rift_eye_2: ['black-lagoon', 'Eye: The Gill-Man'], rift_eye_5: ['colosseum', 'Eye: The Gooey'], rift_eye_7: ['mountaintop', 'Eye: The Seventh Sin'], rift_dead_cat_8: ['living-cave', "Montezuma's Eighth"], rift_threebrothers: ['wyld-woods', 'Talk to the Threebrothers'], rift_jacquelle: ['wyld-woods', 'Talk to Sad Jacquelle'], rift_dead_cat_1: ['wyld-woods', "Montezuma's First"], rift_dead_cat_2: ['wyld-woods', "Montezuma's Second"], rift_dead_cat_3: ['black-lagoon', "Montezuma's Third"], rift_dead_cat_4: ['west-village', "Montezuma's Fourth"], rift_dead_cat_5: ['dreadfarm', "Montezuma's Fifth"], rift_dead_cat_6: ['village-plaza', "Montezuma's Sixth"], rift_dead_cat_7: ['village-plaza', "Montezuma's Seventh"], rift_dead_cat_9: ['stillgore-chateau', "Montezuma's Ninth"], rift_eye_1: ['wyld-woods', 'Eye: The Intruder'], rift_eye_3: ['dreadfarm', 'Eye: The Baba Yaga'], rift_eye_4: ['village-plaza', 'Eye: The Bankster'], rift_eye_6: ['stillgore-chateau', 'Eye: The Prince'],
    rift_accessory_1: ['wyld-woods', 'Craft the Crux Talisman'], rift_accessory_2: ['west-village', 'Craft the Crux Ring'], rift_accessory_3: ['dreadfarm', 'Craft the Crux Artifact'], rift_accessory_4: ['village-plaza', 'Craft the Crux Relic'], rift_accessory_5: ['living-cave', 'Craft the Crux Heirloom'], rift_accessory_6: ['stillgore-chateau', 'Craft the Crux Chronomicon'], rift_accessory_7: ['mountaintop', 'Craft the Celestial Starstone'], rift_boat_2: ['dreadfarm', "Reed's Boat: Replacement Wood"], rift_boat_3: ['village-plaza', "Reed's Boat: Tasty Provisions"], rift_boat_4: ['living-cave', "Reed's Boat: Living Anchor"], rift_bughunter: ['wyld-woods', 'Help out Bughunter'], rift_inverted_sirius: ['wyld-woods', 'Help Inverted Sirius'], rift_porhtal: ['wyld-woods', 'Talk to Porhtal'], rift_talk_to_enigma: ['wyld-woods', "Wear Enigma's Cloak"], rift_trafficker: ['wyld-woods', 'Wear the Wyld Armor Set'], rift_deadgehog_helmet: ['black-lagoon', 'Slay Deadgehogs'], rift_defeat_leech_supreme: ['black-lagoon', 'Defeat the Leech Supreme'], rift_reed: ['black-lagoon', 'Talk to Reed'], rift_complete_mirrorverse: ['west-village', 'Complete the Mirrorverse'], rift_complete_okron: ['west-village', 'Ward against the fireball'], rift_disinfestor: ['west-village', 'Cleanup the Infested House'], rift_unhinged_kloon: ['west-village', 'Hacking for dummies'], rift_west_parkour: ['west-village', "Gunther's Race"], rift_shania: ['dreadfarm', 'Harvest for Shania'], rift_barry: ['village-plaza', 'Barry, Premier Leader of SkyBlock'], rift_bid_shen: ['village-plaza', 'Shen Auctions'], rift_carrots: ['village-plaza', "Cowboy Nick's Rabbits"], rift_detective: ['village-plaza', 'Reverse-Murder Investigation'], rift_seraphine: ['village-plaza', "Seraphine's Horrible Face"], rift_seymour: ['village-plaza', 'Fancy Sneakers'], rift_cave_1_craft_pickaxe: ['living-cave', 'Craft Self-Recursive Pickaxe'], rift_cave_3_max_suit: ['living-cave', 'Max out your suit'], rift_cave_4_craft_timecharm: ['living-cave', 'Craft the Living Timecharm'], rift_cave_5_unlock_collection: ['living-cave', 'Obtain a Living Metal Heart'], rift_defeat_bacte: ['colosseum', 'Defeat Bacte'], rift_obtain_healing_melon: ['stillgore-chateau', 'Obtain Healing Melon'], rift_find_shen: ['mountaintop', 'The Richest Man in the Multiverse'], rift_mountain_close_breach: ['mountaintop', 'Close the Breach'], rift_mountain_unlock_timite: ['mountaintop', 'Unlock Timite Collection'], rift_mountain_wizardman_trials: ['mountaintop', 'Wizardman Trials'], rift_reverse_murder_part_two: ['mountaintop', 'Second Reverse-Murder'], rift_reverse_murder_part_three: ['mountaintop', 'Third Reverse-Murder'] };
  // Une zone qu'on ne peut atteindre qu'après la quête (d'après sa récompense sur le wiki).
  const ACCES = { 'spruce woods': 'into-the-woods', 'dark thicket': 'a-helping-hand', 'savanna woodland': 'the-campfire-cult', 'jungle island': 'the-rebuild', 'moonglade marsh': 'mole-problems', 'backwater bayou': 'finding-the-engine', 'dwarven base camp': 'beyond-the-wall' };
  // Noms de contacts qui diffèrent entre le jeu et notre liste (identifiants de NEU).
  const CONTACT = { 'pesthunter phillip': 'phillip', 'tony shop': 'tony' };

  // Ce qui, dans le membre du profil, parle de quêtes. Sert aussi à la liste que le joueur peut envoyer : ni pseudo, ni identifiant de joueur.
  function indices(m) {
    const n = objet(m?.nether_island_player_data), finis = o => Object.entries(objet(o)).filter(([, x]) => /^COMPLETE/i.test(x?.status || '')).map(x => x[0]), encours = o => Object.entries(objet(o)).filter(([, x]) => x?.status && !/^COMPLETE/i.test(x.status)).map(x => x[0]), R = objet(m?.rift), z = k => objet(R[k]);
    return {
      taches: liste(m?.leveling?.completed_tasks), objectifs: finis(m?.objectives), encours: encours(m?.objectives), nether: finis(n.quests?.quest_data), hina: liste(m?.foraging?.hina?.tasks?.completed_tasks), zones: liste(m?.player_data?.visited_zones), contacts: liste(n.abiphone?.active_contacts),
      faction: typeof n.selected_faction === 'string' ? n.selected_faction : null, reputation: { Mage: nombre(n.mages_reputation), Barbarian: nombre(n.barbarians_reputation) }, kuudra: Object.fromEntries(Object.entries(objet(n.kuudra_completed_tiers)).filter(x => nombre(x[1]))),
      cadeaux: Object.fromEntries(Object.entries(objet(m?.foraging?.tree_gifts)).filter(x => nombre(x[1]))), harpe: Object.entries(objet(m?.foraging?.songs?.harp)).filter(([k, v]) => /_completions$/.test(k) && nombre(v)).length, puces: Object.values(objet(m?.player_data?.garden_chips)).filter(nombre).length,
      cristaux: Object.fromEntries(Object.entries(objet(m?.mining_core?.crystals)).filter(([, x]) => nombre(x?.total_found)).map(([k, x]) => [k, x.total_found])),
      rift: { lu: !!m?.rift, jacquelle: z('dead_cats').talked_to_jacquelle === true, chats: liste(z('dead_cats').found_cats), yeux: liste(z('wither_cage').killed_eyes), cape: z('enigma').bought_cloak === true, freres: liste(z('wyld_woods').talked_threebrothers).length, sirius: z('wyld_woods').sirius_claimed_doubloon === true, barry: objet(z('village_plaza').barry_center).received_reward === true, miroir: objet(z('west_village').mirrorverse).claimed_reward === true, kloon: objet(z('west_village').crazy_kloon).quest_complete === true,
        etapes: { insectes: z('wyld_woods').bughunter_step, lagon: z('black_lagoon').completed_step, meurtre: objet(z('village_plaza').murder).step_index, seraphine: objet(z('village_plaza').seraphine).step_index, cowboy: objet(z('village_plaza').cowboy).stage, shania: z('dreadfarm').shania_stage } },
    };
  }

  // x : indices ; r : profil lu (objets, collection, trophees, noeuds, hotf, jardin, ames) ; D : données des pages.
  // Rend { quetes: clés cochées, contacts, faction, reputation, inconnus }.
  function deduire(x, r, D) {
    const q = new Set(), contacts = new Set(), inconnus = [], J = D.QUETES.journal, noms = new Map(), j = id => { for (let y = J.find(z => z.id === id); y && !q.has('j:' + y.id); y = J.find(z => z.id === y.avant)) q.add('j:' + y.id); };
    const taches = [...D.CHAPITRES.flatMap(c => c.ch.flatMap((h, n) => h.t.map(t => [t[0], `c:${c.id}:${n + 1}:${slug(t[0])}`, c.id]))), ...D.RIFT.flatMap(z => z.t.map(t => [t[0], `r:${z.id}:${slug(t[0])}`, 'rift']))];
    for (const [n, k] of taches) { const c = norme(n); noms.set(c, noms.has(c) ? null : k); } // deux tâches du même nom : on ne tranche pas
    const parNom = (n, k = taches.find(t => t[0] === n)?.[1]) => { if (k) q.add(k); }, rift = id => { const y = RIFT[id]; if (y) q.add(`r:${y[0]}:${slug(y[1])}`); return !!y; };

    // 1. Ce que le jeu note terminé, reconnu par son nom exact.
    const quete = new Map(J.map(y => [norme(y.nom), y.id])); quete.set('explore hub', 'hub-explorer');
    for (const [l, journal] of [[x.taches, false], [x.objectifs, true], [x.nether, true]]) for (const t of l) {
      const c = norme(t), id = t.toLowerCase();
      if (rift(id)) continue; if (noms.get(c)) q.add(noms.get(c)); else if (journal && quete.has(c)) j(quete.get(c)); else inconnus.push(t);
    }
    for (const t of x.hina) if (HINA[t]) parNom(HINA[t]); else if (noms.get(norme(t))) q.add(noms.get(norme(t))); else inconnus.push('hina:' + t);

    // 2. Zones, faction, contacts : une récompense de quête déjà reçue prouve la quête, et celles d'avant.
    const vues = new Set(x.zones.map(norme));
    for (const [z, id] of Object.entries(ACCES)) if (vues.has(z)) j(id);
    const f = /^mage/i.test(x.faction || '') ? 'Mage' : /^barb/i.test(x.faction || '') ? 'Barbarian' : null; if (f) j('select-a-faction');
    const net = c => { const y = norme(c).replace(/ npc$/, ''); return CONTACT[y] || y; }, tous = D.ECHANGES.contacts.map(c => norme(c.nom)), complet = c => { const y = net(c), l = tous.filter(n => n.startsWith(y + ' ')); return !tous.includes(y) && l.length === 1 ? l[0] : y; }, amis = new Set(x.contacts.map(complet)); // « maddox » vaut « Maddox the Slayer » s'il n'y en a qu'un
    for (const c of D.ECHANGES.contacts) if (amis.has(norme(c.nom))) contacts.add(c.id);
    for (const [c, id] of [['dean', 'purchase-abiphone'], ['captain ahone', 'find-apprentice']]) if (amis.has(c) && f === 'Mage') j(id);
    const connus = new Set([...D.ECHANGES.contacts.map(c => norme(c.nom)), 'dean', 'captain ahone', 'elle']); for (const c of x.contacts) if (!connus.has(complet(c))) inconnus.push('contact:' + c);
    // Un Kuudra au-dessus du premier niveau demande d'avoir fini l'histoire de sa faction ; s'il a servi les deux camps, on ne sait pas laquelle.
    if (f && !(x.reputation.Mage > 0 && x.reputation.Barbarian > 0) && Object.keys(x.kuudra).some(k => /^(hot|burning|fiery|infernal)/.test(k))) j(f === 'Mage' ? 'mage-sulphur' : 'barbarian-sulphur-3');
    if (x.harpe) j('the-rebuild'); if (Object.keys(objet(r.noeuds?.foraging)).length) j('heart-of-the-forest'); if (nombre(x.cadeaux.FIG) || nombre(x.cadeaux.MANGROVE)) j('mole-problems');
    if (r.jardin?.visiteurs > 0) j('crop-n-profit'); if (x.puces) j('gearing-up'); if (nombre(r.ames) >= 295) j('fairy-souls');

    // 3. Chapitres qui se comptent : collections, cadeaux d'arbres, grenouilles, objets tenus, zones.
    const col = new Map(Object.values(D.PALIERS.col).flat().map(c => [norme(c[1]), c])), possede = new Set((r.objets || []).map(e => norme(D.nom(e.id)))), grenouilles = new Set((D.GRENOUILLES || []).map(g => g[0]));
    for (const [n, k] of taches) {
      let y;
      if (y = /^Reach (.+) Collection ([IVX]+)$/.exec(n)) { const c = col.get(norme(y[1])), s = c?.[2][ROMAINS.indexOf(y[2])]?.[0]; if (s && nombre(r.collection?.[c[0]]) >= s) q.add(k); }
      else if (y = /^Obtain (\d+) (Fig|Mangrove|Helix) Tree Gifts$/.exec(n)) { if (nombre(x.cadeaux[y[2].toUpperCase()]) >= +y[1]) q.add(k); }
      else if (n === 'Open a Helix Tree Gift') { if (nombre(x.cadeaux.HELIX)) q.add(k); }
      else if (y = /^Reach HOTF Tier (\d+)$/.exec(n)) { if (nombre(r.hotf) >= +y[1]) q.add(k); }
      else if (y = /^Catch (a|all 12 unique) (BRONZE|SILVER|GOLD|DIAMOND) Trophy Frogs?$/.exec(n)) { const s = new Set((r.trophees || []).map(t => t.split(':')).filter(t => +t[1] === NIV.indexOf(y[2]) && grenouilles.has(t[0])).map(t => t[0])).size; if (s >= (y[1] === 'a' ? 1 : 12)) q.add(k); }
      else if (y = /^Hold an? (.+)$/.exec(n)) { if (possede.has(norme(y[1]))) q.add(k); }
      else if (y = /^Enter the (.+)$/.exec(n)) { if (vues.has(norme(y[1]))) q.add(k); }
    }

    // 4. Rift.
    const R = x.rift; for (const [ok, id] of [[R.jacquelle, 'rift_jacquelle'], [R.cape, 'rift_talk_to_enigma'], [R.freres >= 3, 'rift_threebrothers'], [R.sirius, 'rift_inverted_sirius'], [R.barry, 'rift_barry'], [R.miroir, 'rift_complete_mirrorverse'], [R.kloon, 'rift_unhinged_kloon']]) if (ok) rift(id);
    // Tous trouvés : pas besoin de savoir lequel est où.
    if (new Set(R.chats).size >= 9) for (let i = 1; i <= 9; i++) rift('rift_dead_cat_' + i); if (new Set(R.yeux).size >= 7) for (let i = 1; i <= 7; i++) rift('rift_eye_' + i);
    return { quetes: [...q], contacts: [...contacts], faction: f, reputation: f ? x.reputation[f] : 0, inconnus };
  }
  return { indices, deduire, norme, slug, HINA, RIFT, ACCES };
})();
if (typeof module !== 'undefined') module.exports = QuetesProfil;
