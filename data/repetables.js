// Quêtes quotidiennes de faction, réputation et échanges uniques. Rédigé à la main d'après le wiki (Faction_Quests, Factions, Dojo, Kuudra, Heavy_Pearl, Trophy_Fish, Abiphones, pages des PNJ), consulté le 25 décembre 2026.
// Ne jamais changer un id : les cases cochées en dépendent.
window.FACTIONS = {
  // Rang, réputation, XP de combat, bits.
  rangs: [['D', 30, 2000, 20], ['C', 50, 5000, 30], ['B', 75, 10000, 40], ['A', 100, 15000, 50], ['S', 125, 20000, 60]],
  titres: [['Friendly', 1000, 5, 'Kuudra Hot'], ['Trusted', 3000, 10, 'Kuudra Burning'], ['Honored', 7000, 20, 'Kuudra Fiery'], ['Hero', 12000, 40, 'Kuudra Infernal']],
  types: [
    { nom: 'Mini-boss', quoi: 'Bats le mini-boss demandé. Il faut lui infliger au moins 250 000 dégâts pour recevoir un butin.', l: [['Bladesoul', -294, 82, -517, 'Crimson Isle'], ['Mage Outlaw', -180, 106, -859, 'Crimson Isle'], ['Barbarian Duke X', -535, 118, -902, 'Crimson Isle'], ['Ashfang', -484, 136, -1015, 'Crimson Isle'], ['Magma Boss', -368, 63, -804, 'Crimson Isle']], pts: ['Bladesoul : 50 millions de points de vie, revient environ 5 minutes après sa mort.', 'Ashfang : 50 millions, revient après 2 minutes. Il est calme tant que tu ne l’attaques pas.', 'Mage Outlaw : 70 millions. Il se protège avec un bouclier qui renvoie les dégâts.', 'Barbarian Duke X : 70 millions. Tu ne peux le toucher que dans son dôme de feu.'] },
    { nom: 'Fetch', quoi: 'Apporte au tableau les matériaux demandés : la quantité est écrite sur la quête.', obj: ['MAGMAG', 'SULPHUR_ORE', 'SPECTRE_DUST', 'TENTACLE_MEAT', 'CORRUPTED_FRAGMENT', 'SULPHUR', 'DIGESTED_MUSHROOMS', 'MYCEL', 'KADA_LEAD', 'WITHER_SOUL', 'MUTATED_BLAZE_ASHES', 'BURNING_EYE', 'GAZING_PEARL', 'SAND:1'], pts: ['Garde un petit stock de chaque objet pour finir ces quêtes tout de suite.'] },
    { nom: 'Dojo', quoi: 'Réussis l’épreuve demandée avec au moins le rang indiqué. Inventaire vide, sans armure ni familier.', l: ['Master Tao'], pts: ['Force : pousse les zombies dans la lave. Casque de fer 10 points, casque d’or 20, bébé en diamant 30. Évite ceux qui retirent des points.', 'Stamina : passe dans les trous des murs qui avancent.', 'Mastery : tire sur les cibles. Verte 8 points, jaune 16, rouge 32. Attends le rouge, et tire un peu en avance.', 'Discipline : frappe chaque zombie avec l’épée de la même matière que son casque. Le cuir va avec l’épée en bois.', 'Swiftness : reste sur la laine verte, évite la rouge.', 'Control : garde ton viseur sur le squelette.', 'Tenacity : évite les boules de feu des ghasts.', '1 000 points donnent le rang S. Le wiki ne donne pas les seuils des autres rangs.'] },
    { nom: 'Trophy Fish', quoi: 'Pêche dans la lave le poisson demandé.', pts: ['Partout : Blobfish et Lavahorse.', 'Blazing Volcano : Volcanic Stonefish. Steaming-Hot Flounder, à moins de 2 blocs d’un geyser. Flyfish, avec le bouchon au moins 8 blocs plus bas que toi. Gusher, 10 à 15 minutes après une éruption.', 'Moldfin : Mystic Marsh et Scarleton. Skeleton Fish : Burning Desert et Dragontail. Soul Fish : Stronghold.', 'Sulphur Skitter : à moins de 4 blocs d’un Sulphur Ore. Slugfish : bouchon posé depuis au moins 20 secondes. Mana Ray : au moins 1 200 de mana.', 'Golden Fish : apparaît après 8 minutes de pêche sans arrêt, et à coup sûr 4 minutes plus tard.'] },
    { nom: 'Sauvetage', quoi: 'Parle au Rescue Recruiter, puis à l’Undercover Agent, et retrouve l’otage.', pts: ['Barbarian : l’otage est dans la Cathedral.', 'Mage : l’otage est dans The Bastion.'], l: [['Rescue Recruiter (Dragontail)', -582, 100, -691, 'Crimson Isle'], ['Rescue Recruiter (Scarleton)', -121, 92, -752, 'Crimson Isle']] },
    { nom: 'Kuudra', quoi: 'Bats Kuudra au niveau demandé, dans le Forgotten Skull.', l: [['Kuudra', -372, 114, -1034, 'Crimson Isle']], pts: ['Basic : accessible avec Elle, sans réputation demandée.', 'Hot : quête principale finie, 1 000 de réputation et Kuudra Basic vaincu.', 'Burning, Fiery et Infernal : 3 000, 7 000 et 12 000 de réputation, dans la faction de ton choix.'] },
  ],
  // À refaire : id, texte, camp ('' = les deux), réputation, délai en jours, PNJ, objets.
  jour: [
    ['quetes', 'Les 5 quêtes du tableau de ta faction', '', '30 à 125 par quête', 1],
    ['miniboss', 'Une victoire contre chaque mini-boss', '', '20 par mini-boss', 1],
    ['kuudra', 'Une victoire contre Kuudra', '', '10 en Basic, 20 en Hot, 30 en Burning, 40 en Fiery, 50 en Infernal', 1],
    ['perles', '3 Heavy Pearls dans The Matriarch', '', 'aucune, sert à la forge et chez Gris', 1],
    ['pomtair', 'Donner 1 Enchanted Bone Meal à Pomtair', 'Barbarian', '50', 1, 'Pomtair', { ENCHANTED_BONE_MEAL: 1 }],
    ['kaus', 'Kaus, 7 jours de suite', 'Barbarian', '25 par jour', 1, 'Kaus'],
    ['sirih', 'Sirih', 'Barbarian', '10', 2, 'Sirih'],
    ['suus', 'Donner un Toy à Suus', 'Barbarian', '40', 5, 'Suus', null, 'Le wiki se contredit : tous les 5 jours ou tous les 2 jours.'],
    ['gris', 'Vendre des Heavy Pearls à Gris', 'Barbarian', '150 et 200 000 coins par perle', 1, 'Gris', { HEAVY_PEARL: 1 }, 'Le wiki ne donne pas de limite par jour.'],
    ['rollim', 'Rollim, 7 jours de suite', 'Mage', '25 par jour', 1, 'Rollim'],
    ['pablo', 'Pablo', 'Mage', '25', 2, 'Pablo'],
    ['avorius', 'Avorius', 'Mage', '5', 3, 'Avorius'],
  ],
  unique: { Mage: ['Alchemage : 250', 'Mollim : 20', 'Chickzilla : 100, avec 7 000 de réputation Mage'], Barbarian: ['Baar : 250', 'Lasea : 100'] },
};
// Contacts Abiphone : id, nom, île, ce qu'il faut faire, objets à donner. PNJ : même nom dans pnj.js.
window.ECHANGES = (() => {
  const c = (id, nom, ile, i, t = '', pnj = nom) => ({ id: 'a-' + id, nom, ile, i, t, pnj }), CI = 'Crimson Isle', FI = 'The Farming Islands', DM = 'Dwarven Mines', JW = "Jerry's Workshop", gems = {};
  for (const g of ['RUBY', 'AMBER', 'TOPAZ', 'JADE', 'SAPPHIRE', 'AMETHYST']) gems[`FLAWLESS_${g}_GEM`] = 1;
  return {
    contacts: [
      c('pablo', 'Pablo', CI), c('plumber', 'Plumber Joe', 'Hub'), c('rollim', 'Rollim', CI), c('rusty', 'Rusty', 'Golemforge'), c('taylor', 'Taylor', 'Hub'),
      c('jerry', 'St. Jerry', JW, null, 'Attends qu’il dise sa phrase, puis écris dans le chat : I love the warmth of the Holidays despite the snow'), c('tony', 'Tony', FI, null, 'Devine son animal préféré dans le chat : Horse.'),
      c('lumber', 'Lumber Merchant', 'Hub', { JUNGLE_AXE: 1 }), c('redstone', 'Mad Redstone Engineer', 'Hub', { ENCHANTED_REDSTONE_BLOCK: 1 }), c('wool', 'Wool Weaver', 'Hub', { ENCHANTED_WOOL: 512 }), c('alex', 'Frozen Alex', JW, { ENCHANTED_LAVA_BUCKET: 1 }), c('fred', 'Fred', DM, { FOUL_FLESH: 64 }), c('moby', 'Moby', FI, { FULL_CHUM_BUCKET: 64 }),
      c('maxwell', 'Maxwell', 'Hub', { ULTIMATE_CARROT_CANDY: 2 }), c('geo', 'Geo', DM, gems, 'Donne-les dans cet ordre.'), c('kat', 'Kat', 'Hub', { KAT_FLOWER: 1 }), c('jotraeline', 'Jotraeline Greatforge', DM, { ABIPHONE_BASIC: 1 }), c('tomioka', 'Tomioka', 'Dungeon Hub', { TITANIC_EXP_BOTTLE: 1 }),
      c('crag', 'Crag', CI, { SHARD_BEZAL: 1 }), c('kiara', 'Kiara', 'Moonglade Marsh', { SHARD_CHAMELEON: 1 }), c('kysha', 'Kysha', 'Moonglade Marsh', { SHARD_NESSIE: 1 }), c('malik', 'Malik', 'Dungeon Hub', { ESSENCE_UNDEAD: 5000 }), c('trinity', 'Trinity', 'Dungeon Hub', { REVIVE_STONE: 2 }),
      c('oringo', 'Oringo', 'Hub', { SILENT_PEARL: 64 }, 'Présent seulement pendant le Traveling Zoo.'), c('tyzzo', 'Tyzzo', 'The End', { DRAGON_SCALE: 1 }), c('hoppity', 'Hoppity', 'Hub', { STEAMED_CHOCOLATE_FISH: 1 }), c('gemma', 'Gemma', 'Crystal Hollows', { PET_ITEM_PURE_MITHRIL_GEM: 1 }), c('marigold', 'Marigold', DM, { MIDAS_JEWEL: 1 }, 'Ouvre aussi sa boutique d’améliorations.'),
      c('carrolyn', 'Carrolyn', CI, { MAGMA_CORE: 1 }), c('bulvar', 'Bulvar', DM, { SIL_EX: 1 }), c('wynd', 'Professor Wynd', 'Hub', { WEATHER_STICK: 1 }), c('mismyla', 'Queen Mismyla', DM, { ROYAL_PIGEON: 1 }), c('blacksmith', 'Blacksmith', 'Hub', { SKYBLOCK_COIN: 32e6 }), c('archie', 'Archie', 'Torrhus Canyon', { HELIXIS: 1 }), c('brynmor', 'Brynmor', DM, { SPECKLED_TEACUP: 1 }),
      c('einary', 'Einary', JW, { EINARY_RED_HOODIE: 1 }), c('jacob', 'Jacob', 'Hub', { JACOBS_TICKET: 10 }), c('jake', 'Jake', FI, { CHOCOBERRY: 1 }), c('joel', 'Junker Joel', 'Backwater Bayou', { BAYOU_WATER_ORB: 1 }), c('maddox', 'Maddox the Slayer', 'Hub', { AATROX_BATPHONE: 1 }), c('mort', 'Mort', 'Dungeon Hub', { SAVING_GRACE: 1, SPIRIT_BONE: 1 }, 'Le Saving Grace d’abord, puis le Spirit Bone.'),
      c('ophelia', 'Ophelia', 'Dungeon Hub', { CATACOMBS_EXPERT_RING: 1 }), c('phillip', 'Phillip', 'The Garden', { SQUEAKY_TOY: 1 }), c('roddy', 'Roddy', 'Backwater Bayou', { TORN_CLOTH: 1 }), c('rosemary', 'Rosemary', 'Moonglade Marsh', { FIGSTONE: 1 }), c('shifty', 'Shifty', 'Hub', { RED_THORNLEAF_TEA: 1, SCARLETON_PREMIUM: 1 }), c('sirius', 'Sirius', 'Hub', { SIRIUS_PERSONAL_PHONE_NUMBER: 1 }, 'L’objet se consomme.'),
      c('tamer', 'Spider Tamer', "Spider's Den", { 'TARANTULA;3': 1 }), c('talbot', 'Talbot', FI, null, 'Donne 100 Pelts.'), c('terry', 'Terry', JW, { WINTER_WATER_ORB: 1 }), c('trevor', 'Trevor', FI, { SKYBLOCK_COIN: 1e6 }, 'Donne aussi 24 Pelts.'), c('vincent', 'Vincent', 'Hub', null, 'Donne 1 familier Mole.'), c('walter', 'Walter', 'Deep Caverns', { ENCHANTED_SULPHUR_CUBE: 1 }, 'Il faut aussi Sulphur Collection VII.'),
      c('scott', 'Feast Baker Scott', 'Hub', { SCOTTS_CONTACT_BAKED_IN_BREAD: 1 }), c('ted', 'Feast Chef Ted', 'Hub', { TEDS_CONTACT_BAKED_IN_BREAD: 1 }),
      c('igrupan', 'Igrupan', CI, null, 'Ramène ses poulets.'), c('suus', 'Suus', CI, null, 'Rejoins la faction Barbarian.'), c('sirih', 'Sirih', CI, null, 'Rejoins la faction Barbarian. Il doit être sous sa forme humaine.'), c('nyx', 'Queen Nyx', CI, null, 'Atteins 12 000 de réputation Mage.'), c('shaggy', 'Shaggy', "Spider's Den", null, 'Tue Arachne.'), c('vulcan', 'Vulcan', CI, null, 'Bats Kuudra Infernal.'),
      c('tia', 'Tia the Fairy', 'Hub', null, 'Porte l’armure Fairy complète.'), c('dalir', 'Dalir', DM, null, 'Porte le Fallen Star Helmet et participe à 3 réunions du culte, en parlant à Dalir par Abiphone.'), c('anita', 'Anita', 'Hub', null, 'Gagne une médaille d’or aux concours de Jacob et obtiens d’abord le contact de Jacob.'), c('miria', 'Miria', 'Torrhus Canyon', null, 'Atteins le rang LEGENDARY à son concours.'),
      c('bartender', 'Bartender', 'Hub', null, 'Atteins Spider Slayer IX.'), c('odger', 'Odger', CI, null, 'Donne n’importe quel Trophy Fish DIAMOND.'), c('zog', 'Zog', 'Hub', null, 'Possède 5 familiers LEGENDARY ou plus, au niveau maximum.'),
    ],
    autres: [
      { id: 'x-minecart', nom: 'Rusty', pnj: 'Rusty', ile: 'Golemforge', t: 'Parle-lui une première fois.', gain: "Rusty's Minecart, qu'il vend sinon 500 coins" },
      { id: 'x-hiker', nom: 'Hungry Hiker', pnj: 'Hungry Hiker', ile: FI, t: 'Apporte-lui dix fois le plat exact qu’il demande, sans te tromper. Compte environ 36 jours SkyBlock entre deux repas. Sans repas pendant 144 jours SkyBlock, il disparaît.', gain: 'Farming Exp Boost UNCOMMON' },
      { id: 'x-sirius', nom: 'Sirius', pnj: 'Sirius', ile: 'Hub', t: 'Pendant le Great Spook, parle-lui avec exactement 7 871 265 coins dans ta bourse et réponds oui.', gain: 'Le livre « Shadows indicate riddles illuminating unseen stars »' },
    ],
  };
})();
