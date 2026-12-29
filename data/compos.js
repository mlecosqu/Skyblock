// Stuffs de donjon, rédigés à la main d'après les guides cités (S). Avis, pas des faits : tous « à vérifier » tant qu'un joueur ne les a pas relus.
// Stats, conditions et étoiles : data/donjons.js (API). Prix : calculés par la page. Un test vérifie chaque identifiant.
{
  if (typeof L === 'undefined') require('../assets/langue.js');
  // Étages dans l'ordre. n : numéro ; cata : niveau Catacombs demandé ; conseil : première réussite selon le guide Master Mode du wiki.
  const ETAGES = [
    { id: 'E', nom: L('Entrée', 'Entrance'), cata: 0 }, { id: 'F1', nom: L('Étage 1', 'Floor 1'), boss: 'Bonzo', cata: 1 }, { id: 'F2', nom: L('Étage 2', 'Floor 2'), boss: 'Scarf', cata: 3 }, { id: 'F3', nom: L('Étage 3', 'Floor 3'), boss: 'The Professor', cata: 5 },
    { id: 'F4', nom: L('Étage 4', 'Floor 4'), boss: 'Thorn', cata: 9 }, { id: 'F5', nom: L('Étage 5', 'Floor 5'), boss: 'Livid', cata: 14 }, { id: 'F6', nom: L('Étage 6', 'Floor 6'), boss: 'Sadan', cata: 19 }, { id: 'F7', nom: L('Étage 7', 'Floor 7'), boss: 'Necron', cata: 24 },
    { id: 'M1', nom: 'Master 1', boss: 'Bonzo', cata: 24, conseil: 24 }, { id: 'M2', nom: 'Master 2', boss: 'Scarf', cata: 26, conseil: 28 }, { id: 'M3', nom: 'Master 3', boss: 'The Professor', cata: 28, conseil: 30 },
    { id: 'M4', nom: 'Master 4', boss: 'Thorn', cata: 30, conseil: 35 }, { id: 'M5', nom: 'Master 5', boss: 'Livid', cata: 32, conseil: 38 }, { id: 'M6', nom: 'Master 6', boss: 'Sadan', cata: 34, conseil: 40 }, { id: 'M7', nom: 'Master 7', boss: 'Necron', cata: 36 },
  ];
  // Sources : [titre, adresse, date].
  const S = {
    W: [L('Wiki, guide des Catacombs', 'Wiki, Catacombs guide'), 'https://hypixelskyblock.minecraft.wiki/w/Tutorial:Catacombs_Guide', L('6 novembre 2026', 'November 6, 2026')],
    WM: [L('Wiki, guide du Master Mode', 'Wiki, Master Mode guide'), 'https://hypixelskyblock.minecraft.wiki/w/Tutorial:Master_Mode_Guide', L('22 novembre 2026', 'November 22, 2026')],
    WA: [L("Wiki, guide des armures (en cours d'écriture)", 'Wiki, armor guide (work in progress)'), 'https://hypixelskyblock.minecraft.wiki/w/Tutorial:Armor_Guide', L('12 décembre 2026', 'December 12, 2026')],
    G: [L('Skyblockopedia, stuff par étage', 'Skyblockopedia, gear by floor'), 'https://skyblockopedia.com/guides/dungeon-gear-guide.html', L('décembre 2026', 'December 2026')],
    GE: [L('Skyblockopedia, équipement', 'Skyblockopedia, equipment'), 'https://skyblockopedia.com/guides/dungeon-equipment-guide.html', L('décembre 2026', 'December 2026')],
    GM: [L('Skyblockopedia, Master Mode', 'Skyblockopedia, Master Mode'), 'https://skyblockopedia.com/guides/master-mode-guide.html', L('décembre 2026', 'December 2026')],
    GC: [L('Skyblockopedia, classes', 'Skyblockopedia, classes'), 'https://skyblockopedia.com/guides/catacombs-class-guide.html', L('décembre 2026', 'December 2026')],
    A: [L('Forum Hypixel, guide Archer de GDRogue', 'Hypixel Forums, Archer guide by GDRogue'), 'https://hypixel.net/threads/a-guide-to-archer-class-f1-to-f7.6089924/', L('26 avril 2026', 'April 26, 2026')],
    Q: [L("Forum Hypixel, progression d'équipement", 'Hypixel Forums, equipment progression'), 'https://hypixel.net/threads/equipment-progression-2026.6070704/', L('6 mars 2026', 'March 6, 2026')],
    T: [L('Forum Hypixel, guide Tank de Ferno_ (ancien)', 'Hypixel Forums, Tank guide by Ferno_ (old)'), 'https://hypixel.net/threads/dungeons-in-depth-tank-progression-guide-f3-f6.5633721/', L('5 avril 2024', 'April 5, 2024')],
  };
  const P = ['HELMET', 'CHESTPLATE', 'LEGGINGS', 'BOOTS'];
  // Un ensemble : quatre pièces de même préfixe, avec remplacements éventuels { 0: casque, 1: plastron, 2: jambières, 3: bottes }.
  const E = (pre, autres = {}) => P.map((p, k) => autres[k] || `${pre}_${p}`);
  // Une option : pièces, premier et dernier étage, sources, raison, plus. « @ » = boss de l'étage. libre : pas d'objet précis.
  const o = (p, de, a, s, t, plus) => ({ p: [].concat(p), de, a, s: s.split(' '), t, ...plus });
  const libre = (n, de, a, s, t) => ({ p: [], n, de, a, s: s.split(' '), t });
  const TETE = 'GOLD_@_HEAD';

  // Du moins bon au meilleur : la page part du début et monte tant que le budget suit.
  const depart = libre(L('Armure que tu as déjà', 'Armor you already have'), 'E', 'F2', 'G', L("Au tout début, n'importe quelle armure suffit. Garde tes coins pour la suite.", 'At the very start, any armor will do. Save your coins for later.'));
  const armure = [
    depart,
    o(E('ROTTEN'), 'E', 'F3', 'A W', L('Armure trouvée en donjon, très peu chère. Elle sert de dépannage en attendant une armure de dragon.', 'Armor found in dungeons, very cheap. It fills in until you get dragon armor.')),
    o(E('ADAPTIVE'), 'F3', 'F5', 'W WA G', L("Son bonus s'adapte à ta classe. Bon choix si tu n'as aucune pièce de dragon.", 'Its bonus adapts to your class. A good choice if you have no dragon piece.')),
    o(E('UNSTABLE_DRAGON'), 'E', 'F6', 'W G A', L("Donne de la chance de coup critique pour peu cher. Plus forte que l'Adaptive une fois transformée en objet de donjon.", 'Gives Crit Chance for little money. Stronger than Adaptive once turned into a dungeon item.')),
    o(E('STRONG_DRAGON'), 'E', 'F6', 'W G', L("De la Force en plus. Le wiki la juge en général meilleure que l'Unstable.", 'More Strength. The wiki generally rates it above Unstable.')),
    o(E('SUPERIOR_DRAGON'), 'F1', 'F6', 'G WA', L("Citée au-dessus des autres dragons, mais elle demande Combat 20. Le wiki la juge trop chère à l'étage 3.", 'Ranked above the other dragons, but it requires Combat 20. The wiki finds it too expensive at floor 3.')),
    o(E('SHADOW_ASSASSIN'), 'F5', 'F7', 'W G A', L("La première vraie armure de donjon : ta Force monte à chaque monstre tué. Elle suffit pour une première victoire à l'étage 7.", 'The first real dungeon armor: your Strength goes up with each monster killed. It is enough for a first floor 7 win.')),
    o(E('POWER_WITHER', { 3: 'SPEED_WITHER_BOOTS' }), 'F7', 'F7', 'W G A', L("Les dégâts de Necron, et la vitesse des bottes de Maxor, que le guide Archer garde jusqu'au bout.", "Necron's damage, and the speed of Maxor's boots, which the Archer guide keeps until the end.")),
    o(E('POWER_WITHER', { 0: TETE, 3: 'SPEED_WITHER_BOOTS' }), 'M1', 'M7', 'WM', L("La tête dorée double ses stats sur l'étage de son boss. C'est la tenue minimale citée par le wiki.", "The golden head doubles its stats on its boss's floor. It is the minimum setup listed by the wiki.")),
    o(E('POWER_WITHER', { 0: TETE, 1: 'SKELETON_MASTER_CHESTPLATE', 3: 'SPEED_WITHER_BOOTS' }), 'M1', 'M7', 'GM A', L("Un Skeleton Master Chestplate de très bonne qualité remplace celui de Necron. Ne mets donc pas trop d'étoiles sur ce dernier.", "A very high quality Skeleton Master Chestplate replaces Necron's. So do not put too many stars on the latter."), { sans: { SKELETON_MASTER_CHESTPLATE: L("Il faut un exemplaire de qualité 50/50 trouvé à l'étage 7. L'annonce la moins chère n'a sûrement pas cette qualité : prix non compté.", 'You need a 50/50 quality one found on floor 7. The cheapest listing surely does not have that quality: price not counted.') }, min: 36 }),
  ];
  const collier = [
    o('ENDER_NECKLACE', 'E', 'F3', 'GE A Q', L("Facile à trouver sur l'End, il suffit pour les premiers étages.", 'Easy to find in The End, good enough for the first floors.')),
    o('BALLOON_SNAKE', 'F1', 'F4', 'W A Q', L("Butin de l'étage 1, peu cher.", 'Floor 1 drop, cheap.')),
    o('RIFT_NECKLACE_OUTSIDE', 'E', 'F4', 'GE A Q', L("Conseillé au début, si tu es déjà allé loin dans le Rift.", 'Recommended early on, if you are already far into the Rift.')),
    o('BONE_NECKLACE', 'F4', 'M7', 'W GE A', L('Défense et chance de coup critique : tu le gardes ensuite.', 'Defense and Crit Chance: you keep it from then on.')),
    o('STARRED_BONE_NECKLACE', 'F5', 'M7', 'GE A Q', L('Version améliorée avec 8 fragments de Thorn : de meilleures stats.', 'Version upgraded with 8 Thorn fragments: better stats.')),
  ];
  const cape = [
    o('ENDER_CLOAK', 'E', 'F5', 'GE A', L("Facile à trouver sur l'End.", 'Easy to find in The End.')),
    o('DAVIDS_CLOAK', 'E', 'F5', 'A', L('Autre choix du guide Archer en attendant la suivante.', 'Another pick from the Archer guide while waiting for the next one.')),
    o('SHADOW_ASSASSIN_CLOAK', 'F5', 'M7', 'W GE A WM', L("Force, vitesse et un coup renforcé après chaque téléportation. C'est la cape de fin de jeu.", 'Strength, speed and a stronger hit after each teleport. This is the late game cloak.')),
    o('STARRED_SHADOW_ASSASSIN_CLOAK', 'F5', 'M7', 'GE A Q', L('Version améliorée avec 8 fragments de Livid : de meilleures stats.', 'Version upgraded with 8 Livid fragments: better stats.')),
  ];
  const ceinture = [
    o('ENDER_BELT', 'E', 'F2', 'GE A', L("Facile à trouver sur l'End.", 'Easy to find in The End.')),
    o('ADAPTIVE_BELT', 'F2', 'M7', 'W G GE A', L("Son bonus change avec ta classe. Tu l'achètes une fois et tu la gardes.", 'Its bonus changes with your class. You buy it once and keep it.')),
    o('STARRED_ADAPTIVE_BELT', 'F3', 'M7', 'GE A Q', L('Version améliorée avec 8 fragments de Scarf : de meilleures stats.', 'Version upgraded with 8 Scarf fragments: better stats.')),
  ];
  const gants = [
    o('ENDER_GAUNTLET', 'E', 'F6', 'GE A', L('Facile à garder tant que tu n\'as pas fini l\'étage 6.', 'Easy to keep as long as you have not finished floor 6.')),
    o('SOULWEAVER_GLOVES', 'F6', 'M7', 'G GE A WM', L('Invoquent des crânes qui étourdissent les monstres. Utiles contre tous les boss.', 'Summon skulls that stun monsters. Useful against every boss.')),
  ];
  const arc = [
    libre(L('Arc que tu as déjà', 'Bow you already have'), 'E', 'F2', 'G', L("N'importe quelle arme suffit pour commencer.", 'Any weapon will do to start.')),
    o('DRAGON_SHORTBOW', 'E', 'F6', 'G A', L("Le guide Archer le garde jusqu'à l'étage 5 et déconseille le Spirit Shortbow, trop lent. Skyblockopedia conseille l'inverse à l'étage 4.", 'The Archer guide keeps it until floor 5 and advises against the Spirit Shortbow, too slow. Skyblockopedia recommends the opposite at floor 4.')),
    o('JUJU_SHORTBOW', 'F4', 'M3', 'W G A WM', L('Tir rapide et gros dégâts. Le wiki en fait le minimum pour les premiers étages du Master Mode.', 'Fast shots and high damage. The wiki makes it the minimum for the first Master Mode floors.')),
    o('TERMINATOR', 'F7', 'M7', 'G A WM GM', L("Trois flèches à la fois. Presque obligatoire après M3, mais il lui faut au moins 800 de Magical Power.", 'Three arrows at once. Almost mandatory after M3, but it needs at least 800 Magical Power.')),
  ];
  const melee = [
    libre(L('Arme que tu as déjà', 'Weapon you already have'), 'E', 'F2', 'G', L("N'importe quelle arme suffit pour commencer.", 'Any weapon will do to start.')),
    o('SUPER_CLEAVER', 'E', 'F3', 'W', L('Touche plusieurs monstres à la fois pour très peu cher. Elle s\'améliore ensuite.', 'Hits several monsters at once for very little money. It can be upgraded later.')),
    o('HYPER_CLEAVER', 'F3', 'F6', 'W', L('Suite de la Super Cleaver, que tu échanges chez Ophelia.', 'Next step after the Super Cleaver, traded with Ophelia.')),
    o('ASPECT_OF_THE_DRAGON', 'E', 'F4', 'W G', L('De bons dégâts de mêlée et une attaque de zone.', 'Good melee damage and an area attack.')),
    o('LIVID_DAGGER', 'F5', 'F6', 'G', L("Choix économique de Skyblockopedia. Le wiki lui préfère la Giant Cleaver, disponible après l'étage 6.", "Skyblockopedia's budget pick. The wiki prefers the Giant Cleaver, available after floor 6.")),
    o('SHADOW_FURY', 'F5', 'F7', 'G', L("Enchaîne des coups en te téléportant. Le wiki la juge dépassée par la Giant Cleaver.", 'Chains hits while teleporting you. The wiki considers it outclassed by the Giant Cleaver.')),
    o('GIANT_CLEAVER', 'F6', 'F7', 'W', L("Selon le wiki, une des meilleures armes de Berserk avant le Terminator, pour un prix raisonnable.", 'According to the wiki, one of the best Berserk weapons before the Terminator, for a reasonable price.')),
    o('GIANTS_SWORD', 'F6', 'M3', 'G WM', L("Énormes dégâts par coup. Le wiki conseille de ne la garder que si tu la trouves toi-même.", 'Huge damage per hit. The wiki advises keeping it only if you find it yourself.')),
    o('VALKYRIE', 'F7', 'F7', 'G GC', L("L'arme de fin de jeu du Berserk pour les étages normaux.", "The Berserk's late game weapon for normal floors.")),
    o('TERMINATOR', 'M1', 'M7', 'WM GM', L("Le wiki l'exige à partir de M5, même pour un Berserk.", 'The wiki requires it from M5 on, even for a Berserk.')),
  ];
  const degats = [
    libre(L('Familier de dégâts que tu as déjà', 'Damage pet you already have'), 'E', 'M2', 'G GC', L("Les guides ne nomment pas de familier précis avant la fin du jeu : prends ton meilleur familier de combat.", 'The guides name no specific pet before the late game: use your best combat pet.')),
    o('LION;4', 'M3', 'M3', 'WM', L('Cité par le wiki pour M3.', 'Listed by the wiki for M3.')),
    o('ENDER_DRAGON;4', 'M1', 'M7', 'WM', L('Très bon pour nettoyer les salles.', 'Very good for clearing rooms.')),
    o('GOLDEN_DRAGON;4', 'F7', 'M7', 'G WM GM', L("Le meilleur familier de dégâts. Il demande aussi beaucoup de coins en banque.", 'The best damage pet. It also needs a lot of coins in the bank.')),
  ];
  const soin = [
    o('WAND_OF_HEALING', 'E', 'F3', 'G', L('La première baguette de soin, presque gratuite à fabriquer.', 'The first healing wand, almost free to craft.')),
    o('WAND_OF_MENDING', 'F2', 'F5', 'G T W', L('Soigne nettement mieux que la première.', 'Heals much better than the first one.')),
    o('WAND_OF_RESTORATION', 'F4', 'F7', 'T W', L('Assez de soin pour les étages 5 et 6.', 'Enough healing for floors 5 and 6.')),
    o('WAND_OF_ATONEMENT', 'F5', 'M7', 'W T GM', L('La meilleure baguette de soin.', 'The best healing wand.')),
  ];
  const coeur = armure.map(x => x.p[0] && x.de[0] !== 'M' && !/WITHER|SHADOW/.test(x.p[0]) ? { ...x, p: ['ZOMBIE_HEART', ...x.p.slice(1)], s: ['W'], t: L('Tenue de Berserk avec un casque qui renforce les soins reçus.', 'Berserk setup with a helmet that boosts the healing you receive.') } : x);

  const CLASSES = {
    archer: { nom: 'Archer', d: L('Gros dégâts à distance, mais fragile. Demande de bien viser.', 'High ranged damage, but fragile. Requires good aim.'), lignes: { arme: arc, armure, familier: [
      o('SKELETON;4', 'E', 'F7', 'G GC A', L('Peu cher et meilleur que les autres familiers pour un arc.', 'Cheap and better than other pets for a bow.')),
      o('ENDER_DRAGON;4', 'M1', 'M7', 'WM GM', L('Pour nettoyer les salles, avant de passer au Golden Dragon contre le boss.', 'For clearing rooms, before switching to the Golden Dragon against the boss.')),
      o('GOLDEN_DRAGON;4', 'F7', 'M7', 'G A WM GM', L("Le but final. Il demande aussi beaucoup de coins en banque.", 'The final goal. It also needs a lot of coins in the bank.')),
    ], collier, cape, ceinture, gants },
      reglages: [[L('Arc', 'Bow'), L("Rapid, puis Precise sur un Terminator", 'Rapid, then Precise on a Terminator'), 'A'], [L('Armure', 'Armor'), L('Fierce au début, puis Ancient', 'Fierce at first, then Ancient'), 'A G'], [L('Équipement', 'Equipment'), L('Menacing ou Strengthened', 'Menacing or Strengthened'), 'A'], ['Accessory Power', 'Itchy', 'A GC'], ['Magical Power', L("300 à l'étage 1, 450 à l'étage 5, 500 à l'étage 6, 550 à l'étage 7", '300 at floor 1, 450 at floor 5, 500 at floor 6, 550 at floor 7'), 'A']] },
    berserk: { nom: 'Berserk', d: L('Dégâts de mêlée, se soigne en frappant. La classe de dégâts la plus simple.', 'Melee damage, heals by hitting. The simplest damage class.'), lignes: { arme: melee, armure, familier: degats, collier, cape, ceinture, gants: [gants[0], o('DRAGONFUSE_GLOVE', 'F3', 'F4', 'G GE', L("Utile seulement avec l'Aspect of the Dragons. Revends-le à l'étage 5.", 'Only useful with the Aspect of the Dragons. Resell it at floor 5.')), gants[1]] },
      reglages: [[L('Épée', 'Sword'), L('Spicy, puis Fabled, puis Withered', 'Spicy, then Fabled, then Withered'), 'G'], [L('Armure', 'Armor'), L('Pure ou Fierce, puis Ancient', 'Pure or Fierce, then Ancient'), 'G'], [L('Équipement', 'Equipment'), L('Blended ou Waxed', 'Blended or Waxed'), 'GE'], ['Accessory Power', L('Commando au tout début, puis Bloody ou Silky, puis Hurtful', 'Commando at the very start, then Bloody or Silky, then Hurtful'), 'GC']] },
    mage: { nom: 'Mage', d: L('Dégâts de zone, nettoie vite les salles. Chère et fragile : déconseillée comme première classe.', 'Area damage, clears rooms quickly. Expensive and fragile: not recommended as a first class.'), lignes: {
      arme: [
        libre(L('Arme que tu as déjà', 'Weapon you already have'), 'E', 'F1', 'G', L("N'importe quelle arme suffit pour commencer.", 'Any weapon will do to start.')),
        o('CRYPT_DREADLORD_SWORD', 'E', 'F2', 'W', L('Arme de mage du début, presque gratuite.', 'Early mage weapon, almost free.')),
        o('BONZO_STAFF', 'F1', 'F4', 'W G', L("Butin de l'étage 1, à prendre dès que tu l'as terminé.", 'Floor 1 drop, get it as soon as you have finished the floor.')),
        o('BAT_WAND', 'F4', 'F7', 'W G', L("Meilleure arme de mage à ce stade selon le wiki. Garde-la jusqu'à l'Hyperion.", 'Best mage weapon at this stage according to the wiki. Keep it until the Hyperion.')),
        o('HYPERION', 'F7', 'M7', 'W G WM', L("L'arme de fin de jeu. Il faut aussi ses trois parchemins, non comptés ici.", 'The late game weapon. You also need its three scrolls, not counted here.')),
        o('DARK_CLAYMORE', 'M7', 'M7', 'WM GM', L('Pour le mage au clic gauche, vers Catacombs 45 et plus.', 'For left-click mage, around Catacombs 45 and above.')),
      ],
      armure: [
        depart,
        o(E('ADAPTIVE', { 0: 'DARK_GOGGLES' }), 'F3', 'F5', 'W WA', L("Si tu n'as pas de pièces de Wise Dragon. Les Dark Goggles augmentent les dégâts magiques.", 'If you have no Wise Dragon pieces. Dark Goggles increase magic damage.')),
        o(E('WISE_DRAGON', { 0: 'DARK_GOGGLES' }), 'E', 'F6', 'W G', L("Tes capacités coûtent moins de mana. Les Dark Goggles passent avant tout autre casque au début.", 'Your abilities cost less mana. Dark Goggles come before any other helmet early on.')),
        o(E('WISE_DRAGON', { 0: 'SHADOW_GOGGLES' }), 'F3', 'F6', 'G', L("Les Shadow Goggles remplacent les Dark Goggles après l'étage 3.", 'Shadow Goggles replace Dark Goggles after floor 3.')),
        o(E('NECROMANCER_LORD', { 0: 'WITHER_GOGGLES' }), 'F6', 'F7', 'W WA G', L('Moins de dégâts, mais tu survis mieux. Bonne transition avant Storm.', 'Less damage, but you survive better. A good step before Storm.')),
        o(E('WISE_WITHER', { 0: 'WITHER_GOGGLES' }), 'F7', 'M7', 'W G WM GM', L("L'armure de mage de fin de jeu, avec les Wither Goggles pour les dégâts.", 'The late game mage armor, with Wither Goggles for damage.')),
      ],
      familier: [o('ENDER_DRAGON;4', 'M1', 'M3', 'WM', L('Autre choix du wiki pour les premiers étages du Master Mode. Selon notre calcul : plus de survie, et plus de dégâts si tu joues au clic gauche.', 'Another wiki pick for the first Master Mode floors. By our calculation: more survival, and more damage if you play left-click.')), o('SHEEP;4', 'E', 'M3', 'G GC WM', L('Sorts moins chers et plus puissants, et plus de mana en donjon. Trois de nos guides le citent.', 'Cheaper and stronger spells, and more mana in dungeons. Three of our guides name it.')), o('GOLDEN_DRAGON;4', 'M4', 'M7', 'WM', L('Cité par le wiki à partir de M4.', 'Listed by the wiki from M4 on.'))],
      collier, cape, ceinture: [...ceinture, o('IMPLOSION_BELT', 'F7', 'M7', 'GE WM Q', L('Préférée par les mages au clic droit.', 'Preferred by right-click mages.'))], gants },
      reglages: [[L('Arme', 'Weapon'), 'Heroic', 'G'], [L('Plastron', 'Chestplate'), L('Necrotic ou Loving', 'Necrotic or Loving'), 'G'], [L('Équipement', 'Equipment'), 'Brilliant', 'GE'], ['Accessory Power', L('Sighted, à débloquer avec 9 Ender Monocles chez Maxwell', 'Sighted, unlocked with 9 Ender Monocles at Maxwell'), 'G GC']] },
    tank: { nom: 'Tank', d: L("Encaisse et attire les monstres. Peu chère, facile, et recherchée à partir de l'étage 5.", 'Soaks up damage and draws monsters. Cheap, easy, and in demand from floor 5 on.'), lignes: {
      arme: [
        libre(L('Arme que tu as déjà', 'Weapon you already have'), 'E', 'F3', 'G', L('À ce stade, les soins et l\'armure comptent plus.', 'At this stage, healing and armor matter more.')),
        o('STONE_BLADE', 'F2', 'F6', 'G', L("Adaptive Blade, butin de l'étage 2.", 'Adaptive Blade, floor 2 drop.')),
        o('ASPECT_OF_THE_DRAGON', 'F3', 'F6', 'T', L('Bons dégâts de mêlée pour aider sur les boss.', 'Good melee damage to help on bosses.')),
        o('LIVID_DAGGER', 'F5', 'F7', 'T', L('Dégâts en plus contre le boss.', 'Extra damage against the boss.')),
        o('JUJU_SHORTBOW', 'F5', 'M7', 'T WM', L("Pour nettoyer les salles à distance. Le wiki le cite jusqu'à M5.", 'For clearing rooms from a distance. The wiki lists it up to M5.')),
        o('ASTRAEA', 'F7', 'M7', 'G GM', L("L'épée de fin de jeu du Tank, avec le parchemin Wither Shield (non compté).", "The Tank's late game sword, with the Wither Shield scroll (not counted).")),
      ],
      armure: [
        depart,
        o(E('HEAVY'), 'E', 'F3', 'G T', L('Beaucoup de défense pour très peu cher.', 'A lot of defense for very little money.')),
        o(E('ADAPTIVE'), 'F3', 'F5', 'W WA T', L("Son bonus de Tank donne de la défense. Bon choix sans pièces de dragon.", 'Its Tank bonus gives defense. A good choice without dragon pieces.')),
        o(E('OLD_DRAGON', { 0: 'ZOMBIE_HEART' }), 'E', 'F5', 'W G T', L('Beaucoup de vie, et un casque qui renforce les soins.', 'A lot of health, and a helmet that boosts healing.')),
        o(E('PROTECTOR_DRAGON', { 0: 'ZOMBIE_HEART' }), 'E', 'F5', 'W T', L("Plus de défense que l'Old Dragon.", 'More defense than Old Dragon.')),
        o(E('SHADOW_ASSASSIN'), 'F5', 'F6', 'W', L("Citée par le wiki pour le Tank aussi, en attendant une vraie armure de Tank après l'étage 6.", 'Also listed by the wiki for Tank, while waiting for real Tank armor after floor 6.')),
        o(E('PERFECT').map(x => x + '_12'), 'F5', 'F6', 'T', L("Énorme défense, conseillée par un guide de 2024 : à vérifier.", 'Huge defense, recommended by a 2024 guide: to be checked.')),
        o(E('NECROMANCER_LORD', { 0: 'REAPER_MASK' }), 'F6', 'F7', 'W WA G T', L('Très bonne pour un Tank. Le Reaper Mask renforce les soins.', 'Very good for a Tank. The Reaper Mask boosts healing.')),
        o(E('TANK_WITHER', { 0: 'REAPER_MASK' }), 'F7', 'M7', 'W WA G GM WM', L("La meilleure armure de Tank. Le wiki cite aussi le Spirit Mask, mais le jeu demande d'avoir fini M4 pour le porter.", 'The best Tank armor. The wiki also lists the Spirit Mask, but the game requires finishing M4 to wear it.')),
      ],
      familier: [o('BLUE_WHALE;3', 'E', 'F4', 'G', L('La version Epic suffit au début.', 'The Epic version is enough at first.')), o('BLUE_WHALE;4', 'E', 'M7', 'W G T WM GM', L("Beaucoup de vie. C'est le familier du Tank du début à la fin.", "A lot of health. It is the Tank's pet from start to finish."))],
      soin, collier, cape: [...cape, o('VANQUISHED_GHAST_CLOAK', 'F7', 'M7', 'GE', L('Pour une tenue de survie. Garde la cape Shadow Assassin pour les salles.', 'For a survival setup. Keep the Shadow Assassin cloak for the rooms.'))], ceinture, gants },
      reglages: [[L('Armure', 'Armor'), L('Heavy ou Titanic au début, puis Giant', 'Heavy or Titanic at first, then Giant'), 'G T'], [L('Équipement', 'Equipment'), 'Fortified', 'GE'], ['Accessory Power', L('Les mêmes que le Berserk : le Magical Power compte peu pour un Tank', 'Same as Berserk: Magical Power matters little for a Tank'), 'GC']] },
    healer: { nom: 'Healer', d: L("Soigne et aide l'équipe. Le wiki la déconseille avant l'étage 4, et elle est peu demandée en Master Mode.", 'Heals and helps the team. The wiki advises against it before floor 4, and it is in low demand in Master Mode.'),
      note: L("Les guides parlent peu du Healer. Le wiki conseille de l'équiper comme un Berserk ou un Mage : cette page part du Berserk et ajoute une baguette de soin.", 'The guides say little about Healer. The wiki recommends gearing it like a Berserk or a Mage: this page starts from Berserk and adds a healing wand.'),
      lignes: { soin, arme: melee.filter(x => !/VALKYRIE/.test(x.p[0])), armure: coeur, familier: degats, collier, cape, ceinture, gants },
      reglages: [[L('Tenue', 'Setup'), L('Mêmes reforges que le Berserk', 'Same reforges as Berserk'), 'W'], [L('Bonus de l\'Adaptive Belt', 'Adaptive Belt bonus'), L('Vie et Mending', 'Health and Mending'), 'GE']] },
  };
  // Objets d'appoint : [identifiant, premier étage, classes ou null, raison, sources].
  const UTILES = [
    ['ASPECT_OF_THE_END', 'E', null, L('Se téléporter. Suffit au début.', 'Teleport. Good enough early on.'), 'W A'], ['ASPECT_OF_THE_VOID', 'F5', null, L('Se téléporter plus loin et plus précisément.', 'Teleport farther and more precisely.'), 'WM A'],
    ['BONZO_MASK', 'F2', null, L("T'évite une mort de temps en temps.", 'Saves you from dying once in a while.'), 'A W'], ['DUNGEONBREAKER', 'F3', null, L('Casse des murs pour prendre des raccourcis.', 'Breaks walls to take shortcuts.'), 'W A WM'],
    ['TRIBAL_SPEAR', 'F4', null, L('Étourdit Thorn.', 'Stuns Thorn.'), 'A W', 'F4 M4'], ['SPIRIT;4', 'F4', null, L('Limite la perte de points à la première mort.', 'Limits the score lost on the first death.'), 'W A'], ['REVIVE_STONE', 'F4', null, L("Pour relever un joueur s'il n'y a pas de Healer.", 'To revive a player if there is no Healer.'), 'G'],
    ['FLORID_ZOMBIE_SWORD', 'F5', null, L('Soin rapide.', 'Quick healing.'), 'A T W'], ['ICE_SPRAY_WAND', 'F5', null, L('Gèle les mini-boss.', 'Freezes mini-bosses.'), 'T GM WM'], ['GLOOMLOCK_GRIMOIRE', 'F5', ['tank'], L("Se soigner, ou gagner du mana contre de la vie.", 'Heal yourself, or gain mana in exchange for health.'), 'T GM'],
    ['JERRY_STAFF', 'F7', null, L('Se propulser pendant le combat de Necron.', 'Launch yourself during the Necron fight.'), 'A W'], ['WITHER_CLOAK', 'F7', null, L("Survivre aux grosses attaques, après l'étage 7.", 'Survive big attacks, after floor 7.'), 'W WM GM'], ['GYROKINETIC_WAND', 'M4', null, L('Regroupe les monstres.', 'Groups monsters together.'), 'WM GM'],
  ];
  window.COMPOS = { date: '2026-12-25', statut: 'a_verifier', relu_par: null, etages: ETAGES, sources: S, classes: CLASSES, utiles: UTILES,
    noms: { arme: L('Arme', 'Weapon'), armure: L('Armure', 'Armor'), familier: L('Familier', 'Pet'), soin: L('Soin', 'Healing'), collier: L('Collier', 'Necklace'), cape: L('Cape', 'Cloak'), ceinture: L('Ceinture', 'Belt'), gants: L('Gants', 'Gloves') } };
}
