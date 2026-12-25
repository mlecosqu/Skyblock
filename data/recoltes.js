// Ce que récolte chaque minion, rédigé à la main d'après le wiki (Module:Minion/Data, version du 8 décembre 2026, et pages des minions), consulté le 25 décembre 2026.
// code : [catégorie, [[objet, quantité moyenne par récolte]], { a : actions par récolte (2 par défaut), m : fait naître des créatures, f : { objet : forme fondue }, x : remarque }]
window.RECOLTES = (() => {
  const bois = i => ['Bois', [[i, 3]], { x: '3 bûches par récolte, comme hors ligne. Quand tu es sur ton île, le wiki en compte 4.' }], fleurs = ['RED_ROSE:2', 'RED_ROSE:3', 'RED_ROSE:1', 'RED_ROSE:4', 'RED_ROSE:5', 'RED_ROSE:6', 'RED_ROSE:7', 'RED_ROSE:8', 'DOUBLE_PLANT:1', 'DOUBLE_PLANT:4', 'DOUBLE_PLANT:5'];
  const F = 'Ferme', M = 'Mine', C = 'Combat', P = 'Pêche', S = 'Slayer', un = { a: 1 }, mob = { m: 1 };
  return {
    WHEAT: [F, [['WHEAT', 1], ['SEEDS', 1.5]]], SUNFLOWER: [F, [['DOUBLE_PLANT', 1], ['MOONFLOWER', 1]], { x: 'Le wiki donne deux quantités différentes : nous gardons la plus basse, 1 fleur de chaque.' }],
    CARROT: [F, [['CARROT_ITEM', 3]]], POTATO: [F, [['POTATO_ITEM', 3]]], PUMPKIN: [F, [['PUMPKIN', 1]], { a: 1, x: 'Une récolte à chaque action. Le wiki signale des calculs différents hors ligne.' }], MELON: [F, [['MELON', 5]], un],
    MUSHROOM: [F, [['BROWN_MUSHROOM', 0.5], ['RED_MUSHROOM', 0.5]]], COCOA: [F, [['INK_SACK:3', 3]]], CACTUS: [F, [['CACTUS', 3]], { f: { CACTUS: 'INK_SACK:2' } }], SUGAR_CANE: [F, [['SUGAR_CANE', 3]]], NETHER_WARTS: [F, [['NETHER_STALK', 2.5]]],
    CHICKEN: [F, [['RAW_CHICKEN', 1], ['FEATHER', 1]], { m: 1, x: "Sans les œufs, qui demandent l'amélioration Enchanted Egg." }], COW: [F, [['RAW_BEEF', 1], ['LEATHER', 1]], mob], PIG: [F, [['PORK', 1]], mob], SHEEP: [F, [['MUTTON', 1], ['WOOL', 1]], mob], RABBIT: [F, [['RABBIT', 1], ['RABBIT_FOOT', 0.7], ['RABBIT_HIDE', 0.7]], mob],
    COBBLESTONE: [M, [['COBBLESTONE', 1]]], COAL: [M, [['COAL', 1]]], COPPER: [M, [['COPPER_INGOT', 1]]], IRON: [M, [['IRON_ORE', 1]], { f: { IRON_ORE: 'IRON_INGOT' } }], GOLD: [M, [['GOLD_ORE', 1]], { f: { GOLD_ORE: 'GOLD_INGOT' } }], DIAMOND: [M, [['DIAMOND', 1]]], LAPIS: [M, [['INK_SACK:4', 6]]], EMERALD: [M, [['EMERALD', 1]]],
    REDSTONE: [M, [['REDSTONE', 4.5]]], QUARTZ: [M, [['QUARTZ', 1]]], OBSIDIAN: [M, [['OBSIDIAN', 1]]], GLOWSTONE: [M, [['GLOWSTONE_DUST', 3]]], GRAVEL: [M, [['GRAVEL', 1]], { x: 'Sans Flint Shovel.' }], ICE: [M, [['ICE', 1]]], SAND: [M, [['SAND', 1]]], ENDER_STONE: [M, [['ENDER_STONE', 1]]],
    MITHRIL: [M, [['MITHRIL_ORE', 2]]], HARD_STONE: [M, [['HARD_STONE', 2]]], MYCELIUM: [M, [['MYCEL', 1]]], RED_SAND: [M, [['SAND:1', 1]]], SNOW: [M, [['SNOW_BALL', 4]]],
    ZOMBIE: [C, [['ROTTEN_FLESH', 1], ['POISONOUS_POTATO', 0.05], ['CARROT_ITEM', 0.025], ['POTATO_ITEM', 0.025]], mob], SKELETON: [C, [['BONE', 1]], mob], SPIDER: [C, [['STRING', 1], ['SPIDER_EYE', 1]], mob], CAVESPIDER: [C, [['STRING', 1], ['SPIDER_EYE', 1]], mob], CREEPER: [C, [['SULPHUR', 1]], mob],
    ENDERMAN: [C, [['ENDER_PEARL', 1]], mob], GHAST: [C, [['GHAST_TEAR', 1]], mob], SLIME: [C, [['SLIME_BALL', 2]], mob], BLAZE: [C, [['BLAZE_ROD', 1]], mob], MAGMA_CUBE: [C, [['MAGMA_CREAM', 2]], mob], VAMPIRE: [C, [['HEMOVIBE', 1]], {}],
    REVENANT: [S, [['ROTTEN_FLESH', 3.16], ['DIAMOND', 0.2]], mob], TARANTULA: [S, [['STRING', 3.16], ['SPIDER_EYE', 1], ['IRON_INGOT', 0.2]], mob], SVEN: [S, [['LEATHER', 3.08], ['MUTTON', 0.4], ['GOLD_INGOT', 0.2]], mob], VOIDLING: [S, [['OBSIDIAN', 2.5], ['QUARTZ', 0.4], ['ENCHANTED_ENDER_PEARL', 0.000625]], mob],
    INFERNO: [S, [['CRUDE_GABAGOOL', 1]], { x: 'Calculé sans carburant spécial : les Inferno Minion Fuels multiplient la production par 10 à 20 et donnent d’autres objets, non comptés ici.' }],
    OAK: bois('LOG'), SPRUCE: bois('LOG:1'), BIRCH: bois('LOG:2'), JUNGLE: bois('LOG:3'), ACACIA: bois('LOG_2'), DARK_OAK: bois('LOG_2:1'),
    FLOWER: ['Bois', [['YELLOW_FLOWER', 0.35], ['RED_ROSE', 0.15], ...fleurs.map(i => [i, 1 / 22])]],
    FISHING: [P, [['RAW_FISH', 0.54], ['RAW_FISH:1', 0.225], ['RAW_FISH:3', 0.117], ['RAW_FISH:2', 0.036], ['PRISMARINE_CRYSTALS', 0.02734], ['PRISMARINE_SHARD', 0.02734], ['SPONGE', 0.02734]], un], SPONGE: [P, [['SPONGE', 1]], un],
    CLAY: [P, [['CLAY_BALL', 4]]], LILY_PAD: [P, [['WATER_LILY', 1]]], COD: [P, [['RAW_FISH', 1]]], SALMON: [P, [['RAW_FISH:1', 1]]], PUFFERFISH: [P, [['RAW_FISH:3', 1]]], TROPICAL_FISH: [P, [['RAW_FISH:2', 1]]], SQUID: [P, [['INK_SACK', 1]]],
  };
})();
// Carburants : [identifiant, nom, vitesse en % ou x multiplicateur d'objets, durée en heures ou null si illimité].
window.CARBURANTS = [['ENCHANTED_LAVA_BUCKET', 'Enchanted Lava Bucket', 25, 1, null], ['MAGMA_BUCKET', 'Magma Bucket', 30, 1, null], ['PLASMA_BUCKET', 'Plasma Bucket', 35, 1, null], ['EVERBURNING_FLAME', 'Everburning Flame', 35, 1, null],
  ['ENCHANTED_BREAD', 'Enchanted Bread', 5, 1, 12], ['ENCHANTED_COAL', 'Enchanted Coal', 10, 1, 24], ['ENCHANTED_CHARCOAL', 'Enchanted Charcoal', 20, 1, 36], ['HAMSTER_WHEEL', 'Hamster Wheel', 50, 1, 24], ['FOUL_FLESH', 'Foul Flesh', 90, 1, 5],
  ['CHEESE_FUEL', 'Tasty Cheese', 0, 2, 1], ['CATALYST', 'Catalyst', 0, 3, 3], ['HYPER_CATALYST', 'Hyper Catalyst', 0, 4, 6]].map(([id, nom, v, x, h]) => ({ id, nom, v, x, h }));
// Améliorations (deux par minion). v : vitesse en %, c : compacte, f : fait fondre, d : Diamond Spreading, s : Corrupt Soil, u : une seule par minion.
window.AMELIORATIONS = { SUPER_COMPACTOR_3000: { nom: 'Super Compactor 3000', c: 1, u: 1 }, DWARVEN_COMPACTOR: { nom: 'Dwarven Super Compactor', c: 1, f: 1, u: 1 }, AUTO_SMELTER: { nom: 'Auto Smelter', f: 1, u: 1 }, DIAMOND_SPREADING: { nom: 'Diamond Spreading', d: 1, u: 1 }, FLYCATCHER_UPGRADE: { nom: 'Flycatcher', v: 20 }, MINION_EXPANDER: { nom: 'Minion Expander', v: 5 }, CORRUPT_SOIL: { nom: 'Corrupt Soil', s: 1, u: 1 } };
