// Stuffs de donjon, rédigés à la main d'après les guides cités (S). Avis, pas des faits : tous « à vérifier » tant qu'un joueur ne les a pas relus.
// Stats, conditions et étoiles : data/donjons.js (API). Prix : calculés par la page. Un test vérifie chaque identifiant.
{
  // Étages dans l'ordre. n : numéro ; cata : niveau Catacombs demandé ; conseil : première réussite selon le guide Master Mode du wiki.
  const ETAGES = [
    { id: 'E', nom: 'Entrée', cata: 0 }, { id: 'F1', nom: 'Étage 1', boss: 'Bonzo', cata: 1 }, { id: 'F2', nom: 'Étage 2', boss: 'Scarf', cata: 3 }, { id: 'F3', nom: 'Étage 3', boss: 'The Professor', cata: 5 },
    { id: 'F4', nom: 'Étage 4', boss: 'Thorn', cata: 9 }, { id: 'F5', nom: 'Étage 5', boss: 'Livid', cata: 14 }, { id: 'F6', nom: 'Étage 6', boss: 'Sadan', cata: 19 }, { id: 'F7', nom: 'Étage 7', boss: 'Necron', cata: 24 },
    { id: 'M1', nom: 'Master 1', boss: 'Bonzo', cata: 24, conseil: 24 }, { id: 'M2', nom: 'Master 2', boss: 'Scarf', cata: 26, conseil: 28 }, { id: 'M3', nom: 'Master 3', boss: 'The Professor', cata: 28, conseil: 30 },
    { id: 'M4', nom: 'Master 4', boss: 'Thorn', cata: 30, conseil: 35 }, { id: 'M5', nom: 'Master 5', boss: 'Livid', cata: 32, conseil: 38 }, { id: 'M6', nom: 'Master 6', boss: 'Sadan', cata: 34, conseil: 40 }, { id: 'M7', nom: 'Master 7', boss: 'Necron', cata: 36 },
  ];
  // Sources : [titre, adresse, date].
  const S = {
    W: ['Wiki, guide des Catacombs', 'https://hypixelskyblock.minecraft.wiki/w/Tutorial:Catacombs_Guide', '6 novembre 2026'],
    WM: ['Wiki, guide du Master Mode', 'https://hypixelskyblock.minecraft.wiki/w/Tutorial:Master_Mode_Guide', '22 novembre 2026'],
    WA: ["Wiki, guide des armures (en cours d'écriture)", 'https://hypixelskyblock.minecraft.wiki/w/Tutorial:Armor_Guide', '12 décembre 2026'],
    G: ['Skyblockopedia, stuff par étage', 'https://skyblockopedia.com/guides/dungeon-gear-guide.html', 'décembre 2026'],
    GE: ['Skyblockopedia, équipement', 'https://skyblockopedia.com/guides/dungeon-equipment-guide.html', 'décembre 2026'],
    GM: ['Skyblockopedia, Master Mode', 'https://skyblockopedia.com/guides/master-mode-guide.html', 'décembre 2026'],
    GC: ['Skyblockopedia, classes', 'https://skyblockopedia.com/guides/catacombs-class-guide.html', 'décembre 2026'],
    A: ['Forum Hypixel, guide Archer de GDRogue', 'https://hypixel.net/threads/a-guide-to-archer-class-f1-to-f7.6089924/', '26 avril 2026'],
    Q: ["Forum Hypixel, progression d'équipement", 'https://hypixel.net/threads/equipment-progression-2026.6070704/', '6 mars 2026'],
    T: ['Forum Hypixel, guide Tank de Ferno_ (ancien)', 'https://hypixel.net/threads/dungeons-in-depth-tank-progression-guide-f3-f6.5633721/', '5 avril 2024'],
  };
  const P = ['HELMET', 'CHESTPLATE', 'LEGGINGS', 'BOOTS'];
  // Un ensemble : quatre pièces de même préfixe, avec remplacements éventuels { 0: casque, 1: plastron, 2: jambières, 3: bottes }.
  const E = (pre, autres = {}) => P.map((p, k) => autres[k] || `${pre}_${p}`);
  // Une option : pièces, premier et dernier étage, sources, raison, plus. « @ » = boss de l'étage. libre : pas d'objet précis.
  const o = (p, de, a, s, t, plus) => ({ p: [].concat(p), de, a, s: s.split(' '), t, ...plus });
  const libre = (n, de, a, s, t) => ({ p: [], n, de, a, s: s.split(' '), t });
  const TETE = 'GOLD_@_HEAD';

  // Du moins bon au meilleur : la page part du début et monte tant que le budget suit.
  const depart = libre('Armure que tu as déjà', 'E', 'F2', 'G', "Au tout début, n'importe quelle armure suffit. Garde tes coins pour la suite.");
  const armure = [
    depart,
    o(E('ROTTEN'), 'E', 'F3', 'A W', 'Armure trouvée en donjon, très peu chère. Elle sert de dépannage en attendant une armure de dragon.'),
    o(E('ADAPTIVE'), 'F3', 'F5', 'W WA G', "Son bonus s'adapte à ta classe. Bon choix si tu n'as aucune pièce de dragon."),
    o(E('UNSTABLE_DRAGON'), 'E', 'F6', 'W G A', "Donne de la chance de coup critique pour peu cher. Plus forte que l'Adaptive une fois transformée en objet de donjon."),
    o(E('STRONG_DRAGON'), 'E', 'F6', 'W G', "De la Force en plus. Le wiki la juge en général meilleure que l'Unstable."),
    o(E('SUPERIOR_DRAGON'), 'F1', 'F6', 'G WA', "Citée au-dessus des autres dragons, mais elle demande Combat 20. Le wiki la juge trop chère à l'étage 3."),
    o(E('SHADOW_ASSASSIN'), 'F5', 'F7', 'W G A', "La première vraie armure de donjon : ta Force monte à chaque monstre tué. Elle suffit pour une première victoire à l'étage 7."),
    o(E('POWER_WITHER', { 3: 'SPEED_WITHER_BOOTS' }), 'F7', 'F7', 'W G A', "Les dégâts de Necron, et la vitesse des bottes de Maxor, que le guide Archer garde jusqu'au bout."),
    o(E('POWER_WITHER', { 0: TETE, 3: 'SPEED_WITHER_BOOTS' }), 'M1', 'M7', 'WM', "La tête dorée double ses stats sur l'étage de son boss. C'est la tenue minimale citée par le wiki."),
    o(E('POWER_WITHER', { 0: TETE, 1: 'SKELETON_MASTER_CHESTPLATE', 3: 'SPEED_WITHER_BOOTS' }), 'M1', 'M7', 'GM A', "Un Skeleton Master Chestplate de très bonne qualité remplace celui de Necron. Ne mets donc pas trop d'étoiles sur ce dernier.", { sans: { SKELETON_MASTER_CHESTPLATE: "Il faut un exemplaire de qualité 50/50 trouvé à l'étage 7. L'annonce la moins chère n'a sûrement pas cette qualité : prix non compté." }, min: 36 }),
  ];
  const collier = [
    o('ENDER_NECKLACE', 'E', 'F3', 'GE A Q', "Facile à trouver sur l'End, il suffit pour les premiers étages."),
    o('BALLOON_SNAKE', 'F1', 'F4', 'W A Q', "Butin de l'étage 1, peu cher."),
    o('RIFT_NECKLACE_OUTSIDE', 'E', 'F4', 'GE A Q', "Conseillé au début, si tu es déjà allé loin dans le Rift."),
    o('BONE_NECKLACE', 'F4', 'M7', 'W GE A', 'Défense et chance de coup critique : tu le gardes ensuite.'),
    o('STARRED_BONE_NECKLACE', 'F5', 'M7', 'GE A Q', 'Version améliorée avec 8 fragments de Thorn : de meilleures stats.'),
  ];
  const cape = [
    o('ENDER_CLOAK', 'E', 'F5', 'GE A', "Facile à trouver sur l'End."),
    o('DAVIDS_CLOAK', 'E', 'F5', 'A', 'Autre choix du guide Archer en attendant la suivante.'),
    o('SHADOW_ASSASSIN_CLOAK', 'F5', 'M7', 'W GE A WM', "Force, vitesse et un coup renforcé après chaque téléportation. C'est la cape de fin de jeu."),
    o('STARRED_SHADOW_ASSASSIN_CLOAK', 'F5', 'M7', 'GE A Q', 'Version améliorée avec 8 fragments de Livid : de meilleures stats.'),
  ];
  const ceinture = [
    o('ENDER_BELT', 'E', 'F2', 'GE A', "Facile à trouver sur l'End."),
    o('ADAPTIVE_BELT', 'F2', 'M7', 'W G GE A', "Son bonus change avec ta classe. Tu l'achètes une fois et tu la gardes."),
    o('STARRED_ADAPTIVE_BELT', 'F3', 'M7', 'GE A Q', 'Version améliorée avec 8 fragments de Scarf : de meilleures stats.'),
  ];
  const gants = [
    o('ENDER_GAUNTLET', 'E', 'F6', 'GE A', 'Facile à garder tant que tu n\'as pas fini l\'étage 6.'),
    o('SOULWEAVER_GLOVES', 'F6', 'M7', 'G GE A WM', 'Invoquent des crânes qui étourdissent les monstres. Utiles contre tous les boss.'),
  ];
  const arc = [
    libre('Arc que tu as déjà', 'E', 'F2', 'G', "N'importe quelle arme suffit pour commencer."),
    o('DRAGON_SHORTBOW', 'E', 'F6', 'G A', "Le guide Archer le garde jusqu'à l'étage 5 et déconseille le Spirit Shortbow, trop lent. Skyblockopedia conseille l'inverse à l'étage 4."),
    o('JUJU_SHORTBOW', 'F4', 'M3', 'W G A WM', 'Tir rapide et gros dégâts. Le wiki en fait le minimum pour les premiers étages du Master Mode.'),
    o('TERMINATOR', 'F7', 'M7', 'G A WM GM', "Trois flèches à la fois. Presque obligatoire après M3, mais il lui faut au moins 800 de Magical Power."),
  ];
  const melee = [
    libre('Arme que tu as déjà', 'E', 'F2', 'G', "N'importe quelle arme suffit pour commencer."),
    o('SUPER_CLEAVER', 'E', 'F3', 'W', 'Touche plusieurs monstres à la fois pour très peu cher. Elle s\'améliore ensuite.'),
    o('HYPER_CLEAVER', 'F3', 'F6', 'W', 'Suite de la Super Cleaver, que tu échanges chez Ophelia.'),
    o('ASPECT_OF_THE_DRAGON', 'E', 'F4', 'W G', 'De bons dégâts de mêlée et une attaque de zone.'),
    o('LIVID_DAGGER', 'F5', 'F6', 'G', "Choix économique de Skyblockopedia. Le wiki lui préfère la Giant Cleaver, disponible après l'étage 6."),
    o('SHADOW_FURY', 'F5', 'F7', 'G', "Enchaîne des coups en te téléportant. Le wiki la juge dépassée par la Giant Cleaver."),
    o('GIANT_CLEAVER', 'F6', 'F7', 'W', "Selon le wiki, une des meilleures armes de Berserk avant le Terminator, pour un prix raisonnable."),
    o('GIANTS_SWORD', 'F6', 'M3', 'G WM', "Énormes dégâts par coup. Le wiki conseille de ne la garder que si tu la trouves toi-même."),
    o('VALKYRIE', 'F7', 'F7', 'G GC', "L'arme de fin de jeu du Berserk pour les étages normaux."),
    o('TERMINATOR', 'M1', 'M7', 'WM GM', "Le wiki l'exige à partir de M5, même pour un Berserk."),
  ];
  const degats = [
    libre('Familier de dégâts que tu as déjà', 'E', 'M2', 'G GC', "Les guides ne nomment pas de familier précis avant la fin du jeu : prends ton meilleur familier de combat."),
    o('LION;4', 'M3', 'M3', 'WM', 'Cité par le wiki pour M3.'),
    o('ENDER_DRAGON;4', 'M1', 'M7', 'WM', 'Très bon pour nettoyer les salles.'),
    o('GOLDEN_DRAGON;4', 'F7', 'M7', 'G WM GM', "Le meilleur familier de dégâts. Il demande aussi beaucoup de coins en banque."),
  ];
  const soin = [
    o('WAND_OF_HEALING', 'E', 'F3', 'G', 'La première baguette de soin, presque gratuite à fabriquer.'),
    o('WAND_OF_MENDING', 'F2', 'F5', 'G T W', 'Soigne nettement mieux que la première.'),
    o('WAND_OF_RESTORATION', 'F4', 'F7', 'T W', 'Assez de soin pour les étages 5 et 6.'),
    o('WAND_OF_ATONEMENT', 'F5', 'M7', 'W T GM', 'La meilleure baguette de soin.'),
  ];
  const coeur = armure.map(x => x.p[0] && x.de[0] !== 'M' && !/WITHER|SHADOW/.test(x.p[0]) ? { ...x, p: ['ZOMBIE_HEART', ...x.p.slice(1)], s: ['W'], t: 'Tenue de Berserk avec un casque qui renforce les soins reçus.' } : x);

  const CLASSES = {
    archer: { nom: 'Archer', d: 'Gros dégâts à distance, mais fragile. Demande de bien viser.', lignes: { arme: arc, armure, familier: [
      o('SKELETON;4', 'E', 'F7', 'G GC A', 'Peu cher et meilleur que les autres familiers pour un arc.'),
      o('ENDER_DRAGON;4', 'M1', 'M7', 'WM GM', 'Pour nettoyer les salles, avant de passer au Golden Dragon contre le boss.'),
      o('GOLDEN_DRAGON;4', 'F7', 'M7', 'G A WM GM', "Le but final. Il demande aussi beaucoup de coins en banque."),
    ], collier, cape, ceinture, gants },
      reglages: [['Arc', "Rapid, puis Precise sur un Terminator", 'A'], ['Armure', 'Fierce au début, puis Ancient', 'A G'], ['Équipement', 'Menacing ou Strengthened', 'A'], ['Accessory Power', 'Itchy', 'A GC'], ['Magical Power', "300 à l'étage 1, 450 à l'étage 5, 500 à l'étage 6, 550 à l'étage 7", 'A']] },
    berserk: { nom: 'Berserk', d: 'Dégâts de mêlée, se soigne en frappant. La classe de dégâts la plus simple.', lignes: { arme: melee, armure, familier: degats, collier, cape, ceinture, gants: [gants[0], o('DRAGONFUSE_GLOVE', 'F3', 'F4', 'G GE', "Utile seulement avec l'Aspect of the Dragons. Revends-le à l'étage 5."), gants[1]] },
      reglages: [['Épée', 'Spicy, puis Fabled, puis Withered', 'G'], ['Armure', 'Pure ou Fierce, puis Ancient', 'G'], ['Équipement', 'Blended ou Waxed', 'GE'], ['Accessory Power', 'Commando au tout début, puis Bloody ou Silky, puis Hurtful', 'GC']] },
    mage: { nom: 'Mage', d: 'Dégâts de zone, nettoie vite les salles. Chère et fragile : déconseillée comme première classe.', lignes: {
      arme: [
        libre('Arme que tu as déjà', 'E', 'F1', 'G', "N'importe quelle arme suffit pour commencer."),
        o('CRYPT_DREADLORD_SWORD', 'E', 'F2', 'W', 'Arme de mage du début, presque gratuite.'),
        o('BONZO_STAFF', 'F1', 'F4', 'W G', "Butin de l'étage 1, à prendre dès que tu l'as terminé."),
        o('BAT_WAND', 'F4', 'F7', 'W G', "Meilleure arme de mage à ce stade selon le wiki. Garde-la jusqu'à l'Hyperion."),
        o('HYPERION', 'F7', 'M7', 'W G WM', "L'arme de fin de jeu. Il faut aussi ses trois parchemins, non comptés ici."),
        o('DARK_CLAYMORE', 'M7', 'M7', 'WM GM', 'Pour le mage au clic gauche, vers Catacombs 45 et plus.'),
      ],
      armure: [
        depart,
        o(E('ADAPTIVE', { 0: 'DARK_GOGGLES' }), 'F3', 'F5', 'W WA', "Si tu n'as pas de pièces de Wise Dragon. Les Dark Goggles augmentent les dégâts magiques."),
        o(E('WISE_DRAGON', { 0: 'DARK_GOGGLES' }), 'E', 'F6', 'W G', "Tes capacités coûtent moins de mana. Les Dark Goggles passent avant tout autre casque au début."),
        o(E('WISE_DRAGON', { 0: 'SHADOW_GOGGLES' }), 'F3', 'F6', 'G', "Les Shadow Goggles remplacent les Dark Goggles après l'étage 3."),
        o(E('NECROMANCER_LORD', { 0: 'WITHER_GOGGLES' }), 'F6', 'F7', 'W WA G', 'Moins de dégâts, mais tu survis mieux. Bonne transition avant Storm.'),
        o(E('WISE_WITHER', { 0: 'WITHER_GOGGLES' }), 'F7', 'M7', 'W G WM GM', "L'armure de mage de fin de jeu, avec les Wither Goggles pour les dégâts."),
      ],
      familier: [o('SHEEP;4', 'E', 'M3', 'G GC WM', 'Capacités moins chères et plus puissantes. Il sert presque tout le jeu.'), o('ENDER_DRAGON;4', 'M1', 'M3', 'WM', 'Autre choix du wiki pour les premiers étages du Master Mode.'), o('GOLDEN_DRAGON;4', 'M4', 'M7', 'WM', 'Cité par le wiki à partir de M4.')],
      collier, cape, ceinture: [...ceinture, o('IMPLOSION_BELT', 'F7', 'M7', 'GE WM Q', 'Préférée par les mages au clic droit.')], gants },
      reglages: [['Arme', 'Heroic', 'G'], ['Plastron', 'Necrotic ou Loving', 'G'], ['Équipement', 'Brilliant', 'GE'], ['Accessory Power', 'Sighted, à débloquer avec 9 Ender Monocles chez Maxwell', 'G GC']] },
    tank: { nom: 'Tank', d: "Encaisse et attire les monstres. Peu chère, facile, et recherchée à partir de l'étage 5.", lignes: {
      arme: [
        libre('Arme que tu as déjà', 'E', 'F3', 'G', 'À ce stade, les soins et l\'armure comptent plus.'),
        o('STONE_BLADE', 'F2', 'F6', 'G', "Adaptive Blade, butin de l'étage 2."),
        o('ASPECT_OF_THE_DRAGON', 'F3', 'F6', 'T', 'Bons dégâts de mêlée pour aider sur les boss.'),
        o('LIVID_DAGGER', 'F5', 'F7', 'T', 'Dégâts en plus contre le boss.'),
        o('JUJU_SHORTBOW', 'F5', 'M7', 'T WM', "Pour nettoyer les salles à distance. Le wiki le cite jusqu'à M5."),
        o('ASTRAEA', 'F7', 'M7', 'G GM', "L'épée de fin de jeu du Tank, avec le parchemin Wither Shield (non compté)."),
      ],
      armure: [
        depart,
        o(E('HEAVY'), 'E', 'F3', 'G T', 'Beaucoup de défense pour très peu cher.'),
        o(E('ADAPTIVE'), 'F3', 'F5', 'W WA T', "Son bonus de Tank donne de la défense. Bon choix sans pièces de dragon."),
        o(E('OLD_DRAGON', { 0: 'ZOMBIE_HEART' }), 'E', 'F5', 'W G T', 'Beaucoup de vie, et un casque qui renforce les soins.'),
        o(E('PROTECTOR_DRAGON', { 0: 'ZOMBIE_HEART' }), 'E', 'F5', 'W T', "Plus de défense que l'Old Dragon."),
        o(E('SHADOW_ASSASSIN'), 'F5', 'F6', 'W', "Citée par le wiki pour le Tank aussi, en attendant une vraie armure de Tank après l'étage 6."),
        o(E('PERFECT').map(x => x + '_12'), 'F5', 'F6', 'T', "Énorme défense, conseillée par un guide de 2024 : à vérifier."),
        o(E('NECROMANCER_LORD', { 0: 'REAPER_MASK' }), 'F6', 'F7', 'W WA G T', 'Très bonne pour un Tank. Le Reaper Mask renforce les soins.'),
        o(E('TANK_WITHER', { 0: 'REAPER_MASK' }), 'F7', 'M7', 'W WA G GM WM', "La meilleure armure de Tank. Le wiki cite aussi le Spirit Mask, mais le jeu demande d'avoir fini M4 pour le porter."),
      ],
      familier: [o('BLUE_WHALE;3', 'E', 'F4', 'G', 'La version Epic suffit au début.'), o('BLUE_WHALE;4', 'E', 'M7', 'W G T WM GM', "Beaucoup de vie. C'est le familier du Tank du début à la fin.")],
      soin, collier, cape: [...cape, o('VANQUISHED_GHAST_CLOAK', 'F7', 'M7', 'GE', 'Pour une tenue de survie. Garde la cape Shadow Assassin pour les salles.')], ceinture, gants },
      reglages: [['Armure', 'Heavy ou Titanic au début, puis Giant', 'G T'], ['Équipement', 'Fortified', 'GE'], ['Accessory Power', 'Les mêmes que le Berserk : le Magical Power compte peu pour un Tank', 'GC']] },
    healer: { nom: 'Healer', d: "Soigne et aide l'équipe. Le wiki la déconseille avant l'étage 4, et elle est peu demandée en Master Mode.",
      note: "Les guides parlent peu du Healer. Le wiki conseille de l'équiper comme un Berserk ou un Mage : cette page part du Berserk et ajoute une baguette de soin.",
      lignes: { soin, arme: melee.filter(x => !/VALKYRIE/.test(x.p[0])), armure: coeur, familier: degats, collier, cape, ceinture, gants },
      reglages: [['Tenue', 'Mêmes reforges que le Berserk', 'W'], ['Bonus de l\'Adaptive Belt', 'Vie et Mending', 'GE']] },
  };
  // Objets d'appoint : [identifiant, premier étage, classes ou null, raison, sources].
  const UTILES = [
    ['ASPECT_OF_THE_END', 'E', null, 'Se téléporter. Suffit au début.', 'W A'], ['ASPECT_OF_THE_VOID', 'F5', null, 'Se téléporter plus loin et plus précisément.', 'WM A'],
    ['BONZO_MASK', 'F2', null, "T'évite une mort de temps en temps.", 'A W'], ['DUNGEONBREAKER', 'F3', null, 'Casse des murs pour prendre des raccourcis.', 'W A WM'],
    ['TRIBAL_SPEAR', 'F4', null, 'Étourdit Thorn.', 'A W', 'F4 M4'], ['SPIRIT;4', 'F4', null, 'Limite la perte de points à la première mort.', 'W A'], ['REVIVE_STONE', 'F4', null, "Pour relever un joueur s'il n'y a pas de Healer.", 'G'],
    ['FLORID_ZOMBIE_SWORD', 'F5', null, 'Soin rapide.', 'A T W'], ['ICE_SPRAY_WAND', 'F5', null, 'Gèle les mini-boss.', 'T GM WM'], ['GLOOMLOCK_GRIMOIRE', 'F5', ['tank'], "Se soigner, ou gagner du mana contre de la vie.", 'T GM'],
    ['JERRY_STAFF', 'F7', null, 'Se propulser pendant le combat de Necron.', 'A W'], ['WITHER_CLOAK', 'F7', null, "Survivre aux grosses attaques, après l'étage 7.", 'W WM GM'], ['GYROKINETIC_WAND', 'M4', null, 'Regroupe les monstres.', 'WM GM'],
  ];
  window.COMPOS = { date: '2026-12-25', statut: 'a_verifier', relu_par: null, etages: ETAGES, sources: S, classes: CLASSES, utiles: UTILES,
    noms: { arme: 'Arme', armure: 'Armure', familier: 'Familier', soin: 'Soin', collier: 'Collier', cape: 'Cape', ceinture: 'Ceinture', gants: 'Gants' } };
}
