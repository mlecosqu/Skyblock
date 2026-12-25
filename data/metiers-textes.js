// Page « Métiers » : cibles, conseils et façons de monter, rédigés à la main d'après les pages citées (S), lues le 25 décembre 2026.
// Conseils « à vérifier » : aucun joueur ne les a relus. Ne pas changer un identifiant : les réglages des joueurs en dépendent.
{
  const W = 'https://hypixelskyblock.minecraft.wiki/w/';
  const S = {
    F: ['Wiki, guide Farming', W + 'Tutorial:Farming_Guide', '2 novembre 2026'], FF: ['Wiki, Farming Fortune (se dit dépassée)', W + 'Farming_Fortune', '8 décembre 2026'], FX: ['Wiki, Farming', W + 'Farming', 'décembre 2026'], FT: ['Wiki, outils de ferme', W + 'Farming_Tools', '8 novembre 2026'],
    M: ['Wiki, guide Mining (se dit dépassé)', W + 'Tutorial:Mining_Guide', '8 décembre 2026'], MV: ['Wiki, Mining Speed', W + 'Mining_Speed', '23 décembre 2026'], MX: ['Wiki, Mining', W + 'Mining', '10 décembre 2026'], MH: ['Wiki, Heart of the Mountain', W + 'Heart_of_the_Mountain', 'novembre 2026'], MB: ['Wiki, Breaking Power', W + 'Breaking_Power', '21 novembre 2026'],
    P: ['Wiki, guide Fishing', W + 'Tutorial:Fishing_Guide', 'date non affichée'], PV: ['Wiki, Fishing Speed', W + 'Fishing_Speed', '16 décembre 2026'], PC: ['Wiki, Sea Creature Chance', W + 'Sea_Creature_Chance', '19 décembre 2026'], SH: ['SkyHanni, créatures de pêche', 'https://github.com/hannibal002/SkyHanni-REPO', 'décembre 2026'],
    B: ['Wiki, guide Foraging', W + 'Tutorial:Foraging_Guide', 'date non affichée'], BS: ['Wiki, Sweep', W + 'Sweep', '24 décembre 2026'], BX: ['Wiki, Foraging', W + 'Foraging', '10 décembre 2026'], BH: ['Wiki, Heart of the Forest', W + 'Heart_of_the_Forest', '12 décembre 2026'], BW: ['Wiki, Foraging Wisdom', W + 'Foraging_Wisdom', '12 décembre 2026'],
    BF: ['Wiki, Foraging Fortune (se dit dépassée)', W + 'Foraging_Fortune', '21 novembre 2026'], MF: ['Wiki, Mining Fortune', W + 'Mining_Fortune', '19 décembre 2026'], PD: ['Wiki, Double Hook Chance', W + 'Double_Hook_Chance', '14 décembre 2026'],
    EN: ['Wiki, Enchanting', W + 'Enchanting', '24 novembre 2026'], AL: ['Wiki, Alchemy', W + 'Alchemy', '19 novembre 2026'], TA: ['Wiki, Taming (se dit dépassée)', W + 'Taming', '16 décembre 2026'], CA: ['Wiki, Carpentry', W + 'Carpentry', '5 septembre 2026'], HU: ['Wiki, Hunting', W + 'Hunting', '21 novembre 2026'],
  };
  const P = ['casque', 'plastron', 'jambieres', 'bottes'], SUF = ['HELMET', 'CHESTPLATE', 'LEGGINGS', 'BOOTS'];
  const E = pre => Object.fromEntries(P.map((p, i) => [p, pre + '_' + SUF[i]]));

  window.METIERS_TEXTES = {
    sources: S,
    farming: {
      nom: 'Farming', skill: 'FARMING', prefixe: 'Farming',
      but: 'Le calcul vise la Farming Fortune, qui multiplie tes récoltes dans The Garden. Elle ne marche pas sur ton île privée et ne donne pas plus d’XP.',
      // Set complet : Farming Fortune en plus des quatre pièces (page Farming Fortune moins stats nues de l'API).
      ensembles: [['MELON', 30], ['CROPIE', 45], ['SQUASH', 60], ['FERMENTO', 75], ['HELIANTHUS', 75]].map(([n, b]) => ({ p: E(n), b: { ff: b } })),
      familiers: ['ELEPHANT', 'MOOSHROOM_COW', 'BEE'],
      sansOutil: ['Ton outil', 'Chaque culture a son outil spécialisé, vendu 250 Brass au SkyMart. Un seul outil bien monté vaut mieux que plusieurs débutants : il gagne 4 de fortune par niveau pour sa culture, jusqu’à 200 au niveau 50.', 'F FT'],
      reglages: [
        ['Outil', 'Reforge Bountiful. Harvesting 5 tôt, puis 6 quand tu peux. Cultivating dès le début, Dedication 3, Turbo-Crop de ta culture, Replenish là où il faut replanter.', 'F'],
        ['Armure', 'Bustling, peu cher, dès le Tater Armor. Mossy ensuite. Le guide met Mantid sur une des quatre pièces à partir de Farming 40.', 'F'],
        ['Équipement', 'Blooming, puis Rooted vers Farming 35.', 'F'],
        ['Gemmes', 'Peridot Fine pour commencer. Les Perfect Peridot sont rarement rentables selon le guide.', 'F'],
        ['Fortune hors stuff', '+4 par niveau de Farming, +3 par parcelle de The Garden débloquée (72 au plus), jusqu’à 60 chez Anita. Le Pesthunter donne 5 par Pest rapporté pendant 30 minutes, jusqu’à 200.', 'FF'],
        ['Familier', 'Rabbit épique pour l’XP jusqu’à Farming 40. Ensuite Elephant ou Mooshroom Cow. Selon le guide, Mooshroom Cow passe devant Elephant légendaire vers 1 430 de Strength. Le Rose Dragon niveau 200 est le meilleur en fin de jeu : +336 au mieux.', 'F FF'],
        ['Chasse aux Pests', 'À commencer vers Farming 40. Slug pour en faire apparaître, Hedgehog pour les tuer, avec l’équipement Pesthunter.', 'F'],
      ],
      phases: [
        [0, 9, 'Ouvre The Garden avec Sam au SkyBlock Level 5. Récolte des cultures variées pour les paliers du Garden, avec les outils de base.', 'F'],
        [10, 39, 'Champignons dès le Garden 9 : 6 XP par bloc, le plus haut du tableau. Familier Rabbit épique. Sers les visiteurs abordables. Les concours de Jacob s’ouvrent à Farming 10.', 'F FX'],
        [40, 49, 'Arrête les champignons. Passe au blé, au melon, au tournesol ou à la moonflower, avec la chasse aux Pests.', 'F'],
        [50, 60, 'Pour dépasser 50, il faut une médaille d’or dans des cultures différentes aux concours de Jacob, puis payer Anita. Chaque amélioration ajoute un niveau, dix au plus.', 'F FX'],
      ],
      methodes: [['Champignon', 6, 'blocs', 'FX'], ['Citrouille', 4.5, 'blocs', 'FX'], ['Blé, carotte, pomme de terre, melon, Nether Wart, cacao, tournesol, moonflower, Wild Rose', 4, 'blocs', 'FX'], ['Canne à sucre, cactus', 2, 'blocs', 'FX'], ['Pest', 1500, 'Pests tués', 'FX'], ['Field Mouse', 6000, 'tués', 'FX']],
      sagesse: 'Booster Cookie +25, familier Rabbit au niveau 100 +30 (+25 en rare), potion d’XP jusqu’à +20, outils spécialisés +1 à +3 chacun.',
      erreurs: ['Dépenser trop de Brass dans les outils de jardinage de base : ils sont provisoires.', 'Monter tous les outils à la fois au lieu d’un seul.', 'Rester sur les champignons après Farming 40.', 'Acheter deux armures Helianthus avant d’avoir l’équipement pour les Pests.', 'Utiliser un Pest Repellent pendant une session de chasse aux Pests.'], erreursS: 'F',
    },
    mining: {
      nom: 'Mining', skill: 'MINING', prefixe: 'Mining',
      but: 'Le calcul cherche le plus de ressources par minute : la vitesse compte autant que la fortune, et ton outil doit avoir assez de Breaking Power pour le bloc.',
      // Bloc : [identifiant, nom, Breaking Power, dureté, facteur pour casser d'un coup, fortune propre].
      cibles: [['charbon', 'Charbon', 1, 30, 60, 'of'], ['fer', 'Fer, lapis', 2, 30, 60, 'of'], ['or', 'Or, redstone, émeraude, diamant', 3, 30, 60, 'of'], ['pur', 'Minerais purs', 3, 600, 60, 'of'], ['obsidienne', 'Obsidienne', 4, 500, 60, 'bf'],
        ['mithril', 'Mithril gris', 4, 500, 60], ['mithril-p', 'Mithril prismarine', 4, 800, 60], ['mithril-b', 'Mithril bleu clair', 4, 1500, 60], ['titane', 'Titanium', 5, 2000, 60],
        ['ruby', 'Ruby', 6, 2500, 60, 'gf'], ['amber', 'Amber, Sapphire, Jade, Amethyst, Opal', 7, 3000, 60, 'gf'], ['topaz', 'Topaz', 8, 3500, 60, 'gf'], ['jasper', 'Jasper, Onyx, Aquamarine, Citrine, Peridot', 9, 4000, 60, 'gf'],
        ['umber', 'Umber, Tungsten', 9, 5600, 60], ['glacite', 'Glacite', 9, 6000, 60]],
      ensembles: [{ p: E('GLACITE'), b: { msNiveau: 2 } }],
      familiers: ['SILVERFISH', 'BAL', 'MITHRIL_GOLEM', 'SCATHA', 'GOBLIN', 'MOLE', 'GLACITE_GOLEM', 'ENDERMITE', 'BEE'],
      reglages: [
        ['Ordre du guide, armure', 'Prospecting, puis Flamebreaker ou Yog, Glacite dès Mining 31, Sorrow au Heart of the Mountain 5 et Divan au 6. Yog protège de la chaleur dans les Magma Fields.', 'M'],
        ['Outil pour minerais', 'Mithril Pickaxe au Heart of the Mountain 2, Titanium Drill DR-X355 ou DR-X555 au 5, DR-X655 au 6. Le guide déconseille les Mithril Drill, chers pour ce qu’ils font.', 'M'],
        ['Outil pour gemmes', 'Ruby Drill TX-15 au Heart of the Mountain 3, Gemstone Drill LT-522 au 4, Gemstone Gauntlet au 6. La Topaz Drill est jugée moins rentable que la LT-522.', 'M'],
        ['Équipement', 'Mithril au Heart of the Mountain 2, Titanium au 3, les quatre pièces de gemmes au 5, Dwarven Handwarmers au 8, Pendant of Divan au 10.', 'M'],
        ['Heart of the Mountain', 'Mining Fortune d’abord, puis Efficient Miner pour le charbon et le quartz. Selon les tableaux du wiki, le premier perk de vitesse donne 20 par niveau et celui de fortune 2.', 'M MH'],
        ['Gagner des paliers', 'Les commissions rapportent de 100 à 750 d’XP du Heart of the Mountain. Les quatre premières de la journée en ajoutent 900.', 'MH'],
        ['Familier', 'Silverfish pour l’XP de Mining. Bal pour les Magma Fields. Glacite Golem pour les Mineshafts.', 'M'],
      ],
      phases: [
        [0, 11, 'Les minerais simples donnent de 5 à 10 XP par bloc : le diamant en donne le plus. Depuis la mise à jour 0.28, termine les chapitres des Deep Caverns pour ouvrir les Dwarven Mines.', 'MX MH'],
        [12, 24, 'Mithril des Dwarven Mines : 45 XP par bloc. Fais tes commissions en même temps pour monter le Heart of the Mountain.', 'MX MH'],
        [25, 49, 'Mithril des Crystal Hollows : environ deux fois plus d’XP par bloc que celui des Dwarven Mines selon le guide. Il faut le Heart of the Mountain 4.', 'M MH'],
        [50, 60, 'Même méthode avec un meilleur stuff. Le guide annonce jusqu’à 5 M d’XP par heure sur ce mithril, avec le stuff Divan complet et un Golden Dragon.', 'M'],
      ],
      methodes: [['Diamant', 10, 'blocs', 'MX'], ['Émeraude', 9, 'blocs', 'MX'], ['Charbon ou fer', 5, 'blocs', 'MX'], ['Charbon, or ou diamant pur', 20, 'blocs', 'MX'], ['Mithril', 45, 'blocs', 'MX'], ['Gemme', 70, 'blocs', 'MX'], ['Titanium', 100, 'blocs', 'MX']],
      sagesse: 'Booster Cookie, familier Silverfish légendaire (+30 au niveau 100), potion d’XP, perk Seasoned Mineman (de 5 à 15).',
      erreurs: ['Acheter une Pickonimbus 2000 pour la Topaz ou le Jasper : elle ne les casse pas sans amélioration.', 'Regarder seulement les stats : l’enchaînement des blocs et ta connexion comptent aussi.', 'Oublier que la Mining Speed ne sert à rien sur ton île privée, au Garden ou au Hub.'], erreursS: 'M MV',
    },
    fishing: {
      nom: 'Fishing', skill: 'FISHING', prefixe: 'Fishing',
      but: 'Le calcul cherche le plus de créatures par heure. La Fishing Speed s’arrête au plafond du lieu et la Sea Creature Chance à 100 % : au-delà, c’est perdu.',
      // Lieu : [identifiant, nom, plafond de Fishing Speed, lave, niveau de Fishing demandé].
      cibles: [['hub', 'Hub', 100, 0, 0], ['bayou', 'Backwater Bayou', 200, 0, 5], ['lotus', 'Lotus Atoll', 250, 0, 10], ['eau', 'Autre lieu, dans l’eau', 300, 0, 0], ['lave-ch', 'Crystal Hollows, dans la lave', 300, 1, 0], ['crimson', 'Crimson Isle, dans la lave', 350, 1, 0]],
      eau: ['FISHING_ROD', 'CHALLENGE_ROD', 'CHAMP_ROD', 'LEGEND_ROD', 'ROD_OF_THE_SEA'], lave: ['STARTER_LAVA_ROD', 'POLISHED_TOPAZ_ROD', 'MAGMA_ROD', 'INFERNO_ROD', 'HELLFIRE_ROD'],
      ensembles: [], familiers: ['DOLPHIN', 'AMMONITE', 'FLYING_FISH', 'BABY_YETI', 'BAT', 'MEGALODON', 'PENGUIN', 'REINDEER', 'SEAL', 'HERMIT_CRAB', 'SPINOSAURUS', 'FROG'],
      reglages: [
        ['Canne à pêche', 'Reforge Pitchin’ Koi, ou Trashy pour les trésors du Bayou. Enchantement Piscary : +1 de Fishing Speed par niveau.', 'P'],
        ['Pièces de la canne', 'Speedy Line dès Fishing 5 (+10 de Fishing Speed). Junk Sinker au Backwater Bayou.', 'P'],
        ['Armure', 'Calcified au début, puis Submerged pour la Sea Creature Chance. Bobbin’ Time ajoute de 0,6 à 1 % par pièce.', 'P'],
        ['Équipement', 'Snowy, seule reforge utile selon le guide. L’équipement Ichthyic est déconseillé : il ne donne pas de Sea Creature Chance.', 'P'],
        ['Appâts', 'Fish Bait (+45 de Fishing Speed) si tu es loin du plafond, Spiked Bait (+6 %) s’il te manque de la Sea Creature Chance.', 'P'],
        ['Familier', 'Squid pour l’XP. Dolphin, Ammonite ou Flying Fish au quotidien. Baby Yeti et Reindeer à Jerry’s Workshop, Megalodon au Fishing Festival, Hermit Crab pour les trésors.', 'P'],
        ['Pour tuer', 'En lave, l’armure Thunder ou Magma Lord réduit les dégâts et augmente les tiens contre ces créatures. Le calcul compte seulement les prises, pas ta survie.', 'P'],
      ],
      phases: [
        [0, 18, 'Donne des poissons « the Fish » à Coral : 20 poissons mènent au niveau 19 selon le guide. Complète avec le Backwater Bayou et Lotus Atoll.', 'P'],
        [19, 26, 'Flaming Worms des Crystal Hollows, dans la lave : le guide les conseille pour leur XP à ce niveau.', 'P'],
        [27, 50, 'Crimson Isle, dans la lave. Prévois une arme de zone : le guide conseille Hyperion avec Wither Impact. Sans elle, les Flaming Worms restent un peu meilleurs.', 'P'],
      ],
      methodes: [['Créatures de base du Hub', 25, 'créatures', 'SH'], ['Trash Gobbler (Bayou)', 175, 'créatures', 'SH'], ['Flaming Worm (Crystal Hollows)', 240, 'créatures', 'SH'], ['Nurse Shark ou Catfish', 405, 'créatures', 'SH'], ['Magma Slug (Crimson Isle)', 730, 'créatures', 'SH'], ['Moogma (Crimson Isle)', 950, 'créatures', 'SH'], ['Lava Flame (Crimson Isle)', 2100, 'créatures', 'SH'], ['Taurus (Crimson Isle)', 4300, 'créatures', 'SH'], ['Thunder (Crimson Isle, rare)', 12000, 'créatures', 'SH']],
      sagesse: 'Booster Cookie, familier Squid légendaire (+30 au niveau 100), Chumming Talisman (+1), attribut Fishing Wisdom (jusqu’à +5).',
      erreurs: ['Monter la Sea Creature Chance au-dessus de 100 % ou la Fishing Speed au-dessus du plafond.', 'Acheter une Starter Lava Rod en pensant l’améliorer : elle ne devient pas une Magma Rod.', 'Mettre un Treasure Hook pour pêcher des créatures : il les empêche.', 'Pêcher sur ton île privée pour l’XP : les créatures n’y donnent pas d’XP de Fishing.'], erreursS: 'P PV PC',
    },
    foraging: {
      nom: 'Foraging', skill: 'FORAGING', prefixe: 'Foraging',
      but: 'Le calcul cherche le plus de bûches par coup de hache : le Sweep dit combien de bûches tombent, la Foraging Fortune les multiplie.',
      // Arbre : [identifiant, nom, dureté, points [bûches, Sweep] du wiki, niveau de Foraging demandé].
      cibles: [['parc', 'Arbres de The Park', 0, null, 1], ['fig', 'Fig (Moonglade Marsh)', 10, [[1, 7], [10, 62], [20, 234]], 12], ['mangrove', 'Mangrove (Moonglade Marsh)', 50, [[1, 50], [10, 230], [20, 1055]], 12], ['helix', 'Helix (Torrhus Canyon)', 150, [[1, 150], [10, 540], [20, 2190]], 12]],
      ensembles: [], familiers: ['MONKEY', 'FROG', 'SLOTH', 'BEE'],
      reglages: [
        ['Hache', 'Moonglade Jewel, la meilleure reforge selon le guide. First Impression comme enchantement ultime.', 'B'],
        ['Armure', 'Forest Pledge, le seul enchantement d’armure qui donne de la fortune. Groovy sur l’armure Helix : +5 par pièce pour peu cher.', 'B'],
        ['Boosters', 'Sweep et fortune, à poser d’abord sur la hache, puis sur l’armure, puis sur l’équipement.', 'B'],
        ['Heart of the Forest', 'À ouvrir avec la quête de Hina à Foraging 12. Le premier perk donne +1 de Sweep par niveau, jusqu’à 50. Le palier 4 ouvre Torrhus Canyon.', 'BH B'],
        ['Quand changer d’arbre', 'Fig jusqu’à environ 300 de Sweep, puis Mangrove. Helix comme arbre principal vers 600 de Sweep.', 'B'],
        ['Familier', 'Ocelot pour l’XP, Frog épique pour la fortune (il faut sauter : l’effet dure 20 secondes), Sloth pour les concours. Le Jade Dragon est le meilleur en fin de jeu, avec 10 M de Mangrove dans ta collection.', 'B'],
      ],
      phases: [
        [0, 11, 'The Park : 6 XP par bûche, quel que soit l’arbre. La Treecapitator y gagne 100 de fortune.', 'BX B'],
        [12, 49, 'Galatea. Coupe des Fig dans Moonglade Marsh, puis des Mangrove vers 300 de Sweep. Les concours Starlyn donnent de 10 000 à 60 000 XP.', 'BX B'],
        [50, 57, 'Le niveau s’arrête à 50. Sept niveaux de plus s’obtiennent un par un : collections Fig, Mangrove et Helix au palier 9, et les paliers 4 et 5 des boutiques d’Agatha et de Miria.', 'BX'],
      ],
      methodes: [['Arbres de The Park', 6, 'bûches', 'BX'], ['Fig', 15, 'bûches', 'BX'], ['Mangrove', 20, 'bûches', 'BX'], ['Helix', 25, 'bûches', 'BX']],
      sagesse: 'Booster Cookie +25, familier Ocelot jusqu’à +30, potion d’XP jusqu’à +20, Frog Mask +5 dans la région du jour, perk Efficient Forager jusqu’à +15.',
      erreurs: ['Fabriquer l’armure Canopy si tu peux acheter la Fig : le guide la réserve aux profils Ironman.', 'Monter le Monkey en légendaire : le Frog épique le dépasse selon le guide.', 'Couper les arbres de Galatea dans le mauvais ordre : moitié moins de bûches.'], erreursS: 'B BS',
    },
    autres: {
      ENCHANTING: ['L’Experimentation Table est la source d’XP la plus efficace selon le wiki.', 'Enchanter avec des niveaux donne aussi de l’XP, avec un plafond d’environ 500 000 par jour à la table.', 'EN'],
      ALCHEMY: ['L’XP arrive quand tu retires les potions de l’alambic.', 'Les ingrédients enchantés donnent le plus : Enchanted Sugar Cane 15 000, Enchanted Blaze Rod 23 000, Enchanted Fermented Spider Eye 15 000.', 'AL'],
      CARPENTRY: ['Fabriquer un objet donne 3 % du prix de vente PNJ de ses ingrédients. La plupart des recettes de Minecraft ne donnent rien.', 'Le wiki conseille les objets qui montent par paliers : Perfect Armor, Griffin Upgrade Stones, Power Scrolls au Sapphire.', 'CA'],
      TAMING: ['L’XP vient de celle que gagne ton familier. Choisis un familier du même métier que ton activité.', 'Pour passer de 50 à 60, donne à George des familiers épiques ou mieux.', 'TA'],
      HUNTING: ['Charmer une créature donne dix fois plus d’XP que la chasser : de 750 (commune) à 10 000 (légendaire).', 'Le Critter Safari s’ouvre à Hunting 15 : 5 000 XP par créature différente, 185 000 au plus par visite.', 'HU'],
    },
    autresMethodes: { HUNTING: [['Charmer une créature commune', 750, 'créatures', 'HU'], ['Charmer une créature rare', 3000, 'créatures', 'HU'], ['Charmer une créature légendaire', 10000, 'créatures', 'HU'], ['Créature différente au Critter Safari', 5000, 'créatures', 'HU']] },
  };
}
