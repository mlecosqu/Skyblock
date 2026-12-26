// Rédigé à la main. Où trouver les lieux et les créatures du jeu, pour la recherche et la carte (assets/lieux-calc.js).
// Sources : pages du wiki de chaque lieu et de chaque créature, lues le 26 décembre 2026 ; île de chaque créature : bestiaire de NotEnoughUpdates.
// Rien n'a été vérifié en jeu. Un détail que les pages ne donnent pas n'est pas ajouté.
// ENDROITS, par île : nom du lieu : [[x, y, z] ou null, comment y entrer]. Sans position, la recherche prend une fairy soul de la même zone ou le nom écrit sur la carte.
// Écartées, car elles contredisent les relevés de SkyHanni ou d'autres pages : les positions du wiki pour Burning Desert, Wizard Tower, Rampart's Quarry, Redstone Caverns et les trois grottes de The Park.
// Les autres lieux viennent de LIEUX (reperes.js), ZONES (zones.js) et ILES (iles.js).
window.ENDROITS = {
  crimson_isle: {
    'Smoldering Tomb': [[-283, 108, -1031], L('/warp smold si tu as son Travel Scroll et le rang MVP+', '/warp smold if you have its Travel Scroll and the MVP+ rank')],
    'Burning Desert': [null, L('Juste après Dragontail', 'Just outside Dragontail')],
    'Crimson Fields': [[-360, 83, -604], L('Première zone à la sortie du Stronghold', 'First area after leaving the Stronghold')],
    "Odger's Hut": [[-373, 206, -802], L('Près du sommet du Blazing Volcano', 'Near the top of the Blazing Volcano')],
    'Ruins of Ashfang': [[-472, 133, -983], ''],
    'Courtyard': [[-185, 105, -865], ''],
    'Plhlegblast Pool': [[-382, 81, -703], ''],
    'Barbarian Outpost': [[-425, 104, -679], L('Au bord du Burning Desert', 'On the edge of the Burning Desert')],
    "Matriarch's Lair": [[-527.5, 40, -888], L('Dans la Magma Chamber, sous le Blazing Volcano', 'In the Magma Chamber, below the Blazing Volcano')],
    'Magma Chamber': [[-368, 63, -779], L('Sous le Blazing Volcano', 'Below the Blazing Volcano')],
    'The Dukedom': [[-536, 116, -904], L('Position du Barbarian Duke X', 'Position of the Barbarian Duke X')],
    'The Wasteland': [null, L('Derrière le Blazing Volcano', 'Behind the Blazing Volcano')],
  },
  hub: {
    'Graveyard': [[-99, 71, -54], L('Au bord sud de la zone', 'On the south edge of the area')],
    'Crypts': [[-146, 57, -100], L('Par le Graveyard, ou par un mur fragile de la Coal Mine', 'Through the Graveyard, or a weak wall in the Coal Mine')],
    'Archery Range': [[-55, 61, -84], ''], 'Combat Settlement': [[-51, 69, -77], ''],
    'Ruins': [[-200, 90, 40], L("À gauche du tremplin qui mène à The Park", 'To the left of the launch pad to The Park')],
  },
  combat_1: {
    "Archaeologist's Camp": [[-355, 111, -285], ''], "Grandma's House": [[-280, 114, -190], ''],
    "Arachne's Burrow": [[-316, 96, -193], L('Position d’un mur fragile, à casser à la Superboom TNT. Il y en a un autre en X -233, Y 71, Z -317.', 'Position of a weak wall to break with Superboom TNT. There is another one at X -233, Y 71, Z -317.')],
    "Arachne's Sanctuary": [[-282, 47, -190], L("Dans l'Arachne's Burrow", "Inside Arachne's Burrow")],
  },
  combat_3: {
    'Void Slate': [[-608, 5, -275], ''],
    'Void Sepulture': [[-562, 7, -314], L('Position du téléporteur. Demande Combat 25.', 'Position of the teleport pad. Requires Combat 25.')],
    'Zealot Bruiser Hideout': [null, L('Par deux portails du Void Slate. Demande Combat 20.', 'Through two portals in the Void Slate. Requires Combat 20.')],
    "Dragon's Nest": [[-606, 22, -275], ''],
  },
  foraging_1: {
    'Soul Cave': [null, L('Un mur fragile de la mine d’or de Savanna Woodland, à casser à la Superboom TNT', 'A weak wall in the Savanna Woodland gold mine, to break with Superboom TNT')],
    'Spirit Cave': [null, L('Un mur fragile de Jungle Island', 'A weak wall on Jungle Island')],
  },
  farming_1: {
    "Trapper's Den": [[286, 102, -570], ''], 'Desert Settlement': [[165, 77, -383], ''],
    'Mushroom Gorge': [[205, 76, -480], L("Position d'une entrée", 'Position of an entrance')],
    'Glowing Mushroom Cave': [[206, 42, -514], L('Une entrée en X 244, Y 54, Z -503', 'An entrance at X 244, Y 54, Z -503')],
  },
  mining_2: {
    'Slimehill': [[-4, 46, -373], ''], 'Diamond Reserve': [[-60, 19, -478], ''], 'Cult Baths': [[-8, 109, -498], ''],
  },
  mining_3: {
    'Goblin Burrows': [[-113, 142, 110], L('Relié au Far Reserve', 'Connected to the Far Reserve')], 'Upper Mines': [[-126, 175, -55], ''],
    'Royal Mines': [[140, 152, 35], L('Sous le Palace Bridge', 'Below the Palace Bridge')], 'Cliffside Veins': [[20, 128, 53], ''],
    'Lava Springs': [[72, 197, -18], L('À droite au début du Palace Bridge', 'Turn right at the start of the Palace Bridge')], "Divan's Gateway": [[0, 128, 96], ''],
    'Great Ice Wall': [[0, 128, 160], L("Par Divan's Gateway, les Goblin Burrows ou l'Aristocrat Passage", "Through Divan's Gateway, the Goblin Burrows or the Aristocrat Passage")],
    'Great Glacite Lake': [[4, 132, 390], ''], 'Glacite Tunnels': [[9, 121, 247], ''], 'Palace Bridge': [[130, 187, 42], ''], 'Hanging Court': [[86, 187, 131], ''],
    'The Mist': [null, L("Sous Divan's Gateway", "Below Divan's Gateway")],
  },
};
// BETES, par île : nom : [lieux connus (vide = toute l'île ou lieu inconnu), précision, autres noms].
window.BETES = {
  crimson_isle: {
    'Millennia-Aged Blaze': [['Smoldering Tomb'], L('Dans les parties basses de la tombe.', 'In the lower parts of the tomb.'), ['Millenia Aged Blaze', 'Millenial Blaze', 'Millennial Blaze']],
    'Smoldering Blaze': [['Smoldering Tomb'], L('Dans toute la tombe.', 'Throughout the tomb.')],
    'Blaze': [['Stronghold'], ''], 'Mutated Blaze': [['Stronghold'], ''], 'Bezal': [['Stronghold'], ''], 'Wither Skeleton': [['Stronghold'], ''],
    'Wither Spectre': [['Stronghold'], L('Sur le côté gauche du Stronghold.', 'On the left side of the Stronghold.')], 'Bladesoul': [['Stronghold'], 'Miniboss.'],
    'Magma Cube': [['Crimson Fields'], ''], 'Magma Cube Rider': [['Burning Desert'], ''], 'Flaming Spider': [['Burning Desert'], ''],
    'Mushroom Bull': [['Mystic Marsh'], ''], 'Exe': [['Mystic Marsh'], ''],
    'Flare': [['Magma Chamber'], L('Sur les 12 piliers de pierre autour de la plateforme.', 'On the 12 stone pillars around the platform.')], 'Magma Boss': [['Magma Chamber'], L('Miniboss. Il revient quelque temps après sa mort.', 'Miniboss. It comes back some time after it is killed.')],
    'Kada Knight': [['Magma Chamber'], L('Dans les grottes nord et sud qui mènent à la Magma Chamber.', 'In the north and south caves that lead to the Magma Chamber.')],
    'Ghast': [['Forgotten Skull'], L('Au nord de l’île, près du Forgotten Skull, de 19 h à 6 h du jeu.', 'At the northern end of the island, near the Forgotten Skull, from 7 PM to 6 AM in game.')],
    'Dive Ghast': [['Forgotten Skull'], L('Dans les airs au-dessus de The Wasteland, la nuit, près du Forgotten Skull.', 'In the air above The Wasteland, at night, near the Forgotten Skull.')],
    'Ashfang': [['Ruins of Ashfang'], 'Miniboss.'], 'Mage Outlaw': [['Courtyard'], 'Miniboss.'], 'Barbarian Duke X': [['The Dukedom'], 'Miniboss.'],
    'Matcho': [['Blazing Volcano'], L('Seulement après l’éruption du volcan.', 'Only after the volcano erupts.')],
    'Vanquisher': [[], L('Partout sur l’île : 1 chance sur 640 à chaque ennemi tué, sûr au bout de 750.', 'Anywhere on the island: a 1 in 640 chance per enemy killed, guaranteed at 750.')],
    'Barbarian': [['Barbarian Outpost'], ''], 'Goliath Barbarian': [['Barbarian Outpost'], L('Rare.', 'Rare.')], 'Plhlegblast': [['Plhlegblast Pool'], L('Se pêche dans la lave du bassin.', 'Fished from the lava in the pool.')],
    'The Matriarch': [["Matriarch's Lair"], ''],
  },
  hub: {
    'Graveyard Zombie': [['Graveyard'], L('De jour comme de nuit.', 'Day and night.')], 'Zombie Villager': [['Graveyard'], L('La nuit seulement.', 'At night only.')],
    'Crypt Ghoul': [['Crypts'], L('Dans toutes les cryptes.', 'Throughout the crypts.')], 'Golden Ghoul': [['Crypts'], L('Seulement dans les deux plus grandes salles.', 'Only in the two larger rooms.')],
    'Wolf': [['Ruins'], ''], 'Old Wolf': [['Ruins'], L('Salle du trône et salle en dessous, derrière les Ruins à l’ouest et au sud, balcon de la tour du Lonely Philosopher.', 'The throne room and the chamber below it, behind the Ruins to the west and south, and the balcony of the Lonely Philosopher’s tower.')],
    'Shiny Pig': [['Village'], L('Pendant l’année du cochon seulement.', 'During the Year of the Pig only.')],
    'Headless Horseman': [['Graveyard', 'Wilderness'], L('À invoquer avec une Horseman’s Candle, la nuit (de 19 h à 5 h du jeu).', 'Summoned with a Horseman’s Candle at night (7 PM to 5 AM in game).')],
  },
  combat_1: {
    'Broodmother': [['Spider Mound'], L('Miniboss, tout en haut de la butte.', 'Miniboss, at the very top of the mound.')],
    'Arachne': [["Arachne's Sanctuary"], L('S’invoque à l’Arachne’s Altar.', 'Summoned at Arachne’s Altar.')], "Arachne's Brood": [["Arachne's Sanctuary"], ''],
    "Arachne's Keeper": [["Arachne's Burrow"], L('À l’un de 9 emplacements du terrier.', 'In one of 9 spots in the burrow.')],
    'Dasher Spider': [['Spider Mound', "Arachne's Burrow"], ''], 'Voracious Spider': [['Spider Mound', "Arachne's Burrow", "Arachne's Sanctuary"], ''], 'Splitter Spider': [['Spider Mound', "Arachne's Burrow", "Arachne's Sanctuary"], ''], 'Weaver Spider': [['Spider Mound', "Arachne's Sanctuary"], ''],
    'Spider Jockey': [['Spider Mound', "Arachne's Burrow", "Arachne's Sanctuary"], ''], 'Silverfish': [['Spider Mound', "Arachne's Burrow", "Arachne's Sanctuary"], ''], 'Cave Spider': [['Spider Mound'], ''],
    'Flint Skeleton': [["Arachne's Burrow"], L('À la surface, au-dessus du terrier, près du tremplin vers The End.', 'On the surface above the burrow, near the launch pad to The End.')],
    'Rain Slime': [[], L('Partout, seulement sous la pluie ou l’orage.', 'Anywhere, only during rain or a thunderstorm.')],
  },
  combat_3: {
    'Zealot': [["Dragon's Nest"], ''], 'Special Zealot': [["Dragon's Nest"], L('Remplace un Zealot de temps en temps.', 'Replaces a Zealot now and then.')], 'Seer': [["Dragon's Nest"], ''], 'Obsidian Defender': [["Dragon's Nest"], ''], 'Ender Dragon': [["Dragon's Nest"], '', ['Dragon']], 'End Stone Protector': [["Dragon's Nest"], '', ['Golem']],
    'Endermite': [["Dragon's Nest"], L('Aussi en cassant de l’End Stone ailleurs dans The End.', 'Also when breaking End Stone elsewhere in The End.')],
    'Zealot Bruiser': [['Zealot Bruiser Hideout'], ''], 'Voidling Fanatic': [['Void Sepulture'], ''], 'Voidling Extremist': [['Void Sepulture'], ''], 'Enderman': [[], L('Partout dans The End.', 'Throughout The End.')],
  },
  foraging_1: {
    'Pack Spirit': [['Dark Thicket'], L('Dans la Howling Cave, en groupe : casse le mur fragile près du milieu du Dark Thicket à la Superboom TNT.', 'In the Howling Cave, in groups: break the weak wall near the middle of the Dark Thicket with Superboom TNT.')], 'Howling Spirit': [['Soul Cave'], ''], 'Soul of the Alpha': [['Soul Cave', 'Spirit Cave', 'Dark Thicket'], L('Dans le Dark Thicket, elle est dans la Howling Cave, derrière un mur fragile.', 'In the Dark Thicket, it is in the Howling Cave, behind a weak wall.')],
  },
  farming_1: {
    'Mushroom Cow': [['Mushroom Gorge', 'Glowing Mushroom Cave'], '', ['Mooshroom']], 'Rabbit': [['Oasis'], ''], 'Sheep': [['Oasis'], ''], 'Oasis Rabbit': [['Oasis'], L('Se pêche dans l’eau de l’oasis.', 'Fished from the oasis water.')], 'Oasis Sheep': [['Oasis'], L('Se pêche dans l’eau de l’oasis.', 'Fished from the oasis water.')],
  },
  mining_2: {
    'Lapis Zombie': [['Lapis Quarry'], ''], 'Redstone Piglin': [['Redstone Caverns'], '', ['Redstone Pigman']], 'Emerald Slime': [['Slimehill'], L('Aussi dans une structure des Crystal Hollows.', 'Also in a structure of the Crystal Hollows.')],
    'Miner Zombie': [['Diamond Reserve'], ''], 'Miner Skeleton': [['Diamond Reserve'], ''], 'Sneaky Creeper': [[], L('Dans le Hidden Cavern. Il est invisible en arrivant.', 'In the Hidden Cavern. It is invisible when it spawns.')],
  },
  mining_3: {
    'Ghost': [['The Mist'], L('En grand nombre dans toute la zone.', 'In large numbers throughout the area.')], 'Glacite Walker': [['Great Ice Wall'], ''], 'Goblin': [['Goblin Burrows'], ''], 'Knifethrower': [['Goblin Burrows'], ''], 'Fireslinger': [['Goblin Burrows'], ''], 'Treasure Hoarder': [['Upper Mines'], ''],
    'Powder Ghast': [["Divan's Gateway", "Rampart's Quarry", 'Cliffside Veins'], L('Rare, en minant du Mithril. Aussi au Forge Basin.', 'Rare, while mining Mithril. Also in the Forge Basin.')],
    'Star Sentry': [['Royal Mines', 'Far Reserve', 'Goblin Burrows', 'Upper Mines', "Rampart's Quarry", 'Great Ice Wall', 'Cliffside Veins'], L('Pendant l’évènement Fallen Star seulement.', 'During the Fallen Star event only.')],
    'Golden Goblin': [[], L('Rare, en jetant un Goblin Egg ici, dans les Crystal Hollows ou dans les Glacite Tunnels.', 'Rare, from throwing a Goblin Egg here, in the Crystal Hollows or in the Glacite Tunnels.')], 'Diamond Goblin': [[], L('Remplace parfois un Golden Goblin (3,33 % au départ).', 'Sometimes replaces a Golden Goblin (3.33% to start with).')],
    ...Object.fromEntries(['Glacite Bowman', 'Glacite Caver', 'Glacite Mage', 'Glacite Mutt', 'Littlefoot'].map(n => [n, [['Glacite Tunnels'], n === 'Littlefoot' ? L('Dans les Glacite Mineshafts : 1 % de chance de remplacer un monstre.', 'In Glacite Mineshafts: a 1% chance to replace a mob.') : L('Dans les Glacite Mineshafts, trouvés en minant dans les tunnels.', 'In Glacite Mineshafts, found while mining in the tunnels.')]])),
  },
  foraging_2: {
    'Bambuleaf': [['Tranquility Sanctum'], L('Du début du printemps à la fin de l’été.', 'From early spring to late summer.')], 'Mochibear': [['Tranquility Sanctum'], L('Du début de l’automne à la fin de l’hiver.', 'From early autumn to late winter.')],
    'Joydive': [['Murkwater Shallows', 'Murkwater Depths'], L('Dans l’eau.', 'In the water.')], 'Spike': [['Murkwater Shallows', 'Murkwater Depths'], L('Dans l’eau. Aussi dans les Kelpwoven Tunnels.', 'In the water. Also in the Kelpwoven Tunnels.')], 'Shellwise': [['Murkwater Depths'], L('Une chance sur deux au début de chaque heure du jeu.', 'A 50% chance at the start of each in-game hour.')],
    'Lumisquid': [['Squid Cave'], ''], 'Mossybit': [['Murkwater Loch'], L('Sur la terre autour du lac.', 'On the land around the loch.')], 'Coralot': [['Murkwater Loch', 'Westbound Wetlands'], L('Dans l’eau. Aussi à Moonglade’s Edge et dans les Wetlands du nord et du sud.', 'In the water. Also at Moonglade’s Edge and in the North and South Wetlands.')],
    'Tidetot': [['Murkwater Depths'], L('Dans le Drowned Reliquary, par le Reefguard Pass depuis les Murkwater Depths.', 'In the Drowned Reliquary, through the Reefguard Pass from the Murkwater Depths.')], 'Stridersurfer': [['Stride-Ember Fissure'], ''],
    'Hideonleaf': [['Hideonleafs'], L('Autour de blocs verts, partout sur l’île. Cette position est l’une d’elles.', 'Around green blocks, all over the island. This position is one of them.')],
    'Azure': [[], L('Dans l’eau, partout sur l’île.', 'In water, all over the island.')], 'Verdant': [[], L('Dans l’eau, partout sur l’île.', 'In water, all over the island.')], 'Invisibug': [[], L('Au-dessus du sol et des arbres, partout sur l’île.', 'Above the ground and trees, all over the island.')],
    'Birries': [[], L('10 % de chance en récoltant un Lushlilac ou un Sea Lumies.', 'A 10% chance when harvesting a Lushlilac or Sea Lumies.')], 'Poochtergeist': [[], L('Dans la Restless Cave.', 'In the Restless Cave.')], 'Restless Spirit': [[], L('Dans la Restless Cave.', 'In the Restless Cave.')],
  },
  foraging_3: {
    'Ant': [["Ant's Cave"], ''], 'Queen Ant': [["Ant's Cave"], L('2,5 % de chance par fourmi en cassant une fourmilière.', 'A 2.5% chance per ant when breaking an anthill.')], 'Blue Jay': [['Torrhus Heights', 'Torrhus Springs'], L('En hauteur, souvent sur les arbres.', 'High up, often on trees.')],
    'Ember': [['Spring Depths'], ''], 'Solar': [['Spring Depths'], L('Aussi dans les Spring Shallows.', 'Also in the Spring Shallows.')], 'Water Snake': [['Spring Depths'], L('Aussi dans les Spring Shallows.', 'Also in the Spring Shallows.')], 'Sepialot': [['Torrhus Springs', 'Spring Path', 'Spring Depths'], ''], 'Dustybit': [['Torrhus Springs'], L('Sur la terre autour des sources.', 'On the land around the springs.')],
    'Mountain Goat': [['Spring Path', 'Torrhus Heights'], ''], 'Sneaky Tiki': [['Torrhus Heights'], L('Un totem de trois têtes. Tourne-les dans la même direction pour le réveiller.', 'A totem of three heads. Turn them to face the same way to wake it up.')],
    'Bunbun': [[], L('Partout dans le canyon.', 'Throughout the canyon.')], 'Timil': [[], L('Dans l’eau du canyon, souvent en groupe.', 'In the canyon’s water, often in groups.')], 'Torrid': [[], L('Se pêche dans l’eau du canyon, avec Fishing 15.', 'Fished from the canyon’s water, with Fishing 15.')], 'Parched': [[], L('Une chance sur trois en posant un Pot of Honeycomb sur un Helix Tree protégé.', 'A 1 in 3 chance after using a Pot of Honeycomb on a protected Helix Tree.')], 'Pangolin': [[], L('Dans les Pangolin Hideaways.', 'In Pangolin Hideaways.')],
  },
  lotus_atoll: { 'Tewtil': [["Lotus Eater's Cave"], L('Dans l’eau. Aussi dans le Tewtil Tunnel.', 'In the water. Also in the Tewtil Tunnel.')] },
  winter: { 'Yeti': [[], L('Se pêche dans l’eau de l’atelier, avec Fishing 25.', 'Fished from the workshop’s water, with Fishing 25.')] },
  // Îles sans carte sur le site.
  'Crystal Hollows': {
    'Bal': [[], L('Dans Khazad-dûm, une structure des profondeurs dont la place change.', 'In Khazad-dûm, a structure deep down whose place changes.')], 'Yog': [[], L('Dans les Magma Fields et Khazad-dûm.', 'In the Magma Fields and Khazad-dûm.')], 'Boss Corleone': [[], L('Dans les Mithril Deposits, 0,76 % de chance de remplacer un membre de Team Treasurite.', 'In the Mithril Deposits, a 0.76% chance to replace a Team Treasurite member.')], 'Grunt': [[], L('Dans les Mithril Deposits.', 'In the Mithril Deposits.')],
    'Key Guardian': [[], L('Dans deux tours de granite de la Jungle.', 'In two granite towers in the Jungle.')], 'Sludge': [[], L('Dans la Jungle et le Jungle Temple.', 'In the Jungle and the Jungle Temple.')], 'Thyst': [[], L('20 % de chance en cassant de l’Amethyst dans la Jungle.', 'A 20% chance when breaking Amethyst in the Jungle.')], 'Automaton': [[], L('Dans les Precursor Remnants, et les plus forts dans la Lost Precursor City.', 'In the Precursor Remnants, with stronger ones in the Lost Precursor City.')],
    'Butterfly': [[], L('Dans la Fairy Grotto.', 'In the Fairy Grotto.')], 'Stoneworm': [[], L('1 chance sur 600 en cassant de la Hard Stone dans un tunnel.', 'A 1 in 600 chance when breaking Hard Stone in a tunnel.'), ['Worm', 'Scatha']],
  },
};
// Créatures dont nous ne connaissons que l'île (bestiaire de NotEnoughUpdates).
for (const [ile, noms] of Object.entries({
  crimson_isle: 'Fiery Scuttler, Fire Eel, Fireproof Witch, Fried Chicken, Lava Flame, Lava Leech, Lord Jawbus, Magma Pillar, Magma Slug, Moogma, Pyroclastic Worm, Ragnarok, Taurus, Thunder, Volcanic Snail',
  farming_1: 'Chicken, Cow, Pig', mining_3: 'Goblin Raiders', fishing_1: 'Alligator, Banshee, Bayou Sludge, Dumpster Diver, Titanoboa, Trash Gobbler', winter: 'Frosty, Frozen Steve, Grinch, Nutcracker, Reindrake',
  foraging_2: 'Bogged, Dreadwing, Ent, Hewver, Honeyhog, Honeymite, Murkbat, Nessie, Phanflare, Phanpyre, Stag Beetle, Tadgang, The Loch Emperor, Wetwing, Woodlouse',
  foraging_3: 'Beeheemoth, Brineling, Drybark, Firefox, Giant Isopod, Grizzly Bear, Groundhog, Haggard, Hideonsun, Hivethief, Honeybuzz, Pollendart, Puck, Silkbreeze, Sprawl',
  lotus_atoll: 'Atoll Croaker, Drowned Captain, Flipflopper, Frog Prince, Lotum, Lotus Guardian, Lotusfish, Puddle Jumper, Seashine, gorF',
  'The Garden': 'Beetle, Cricket, Earthworm, Dragonfly, Field Mouse, Locust, Lunar Moth, Mosquito, Praying Mantis, Firefly, Zombuddy',
})) for (const n of noms.split(', ')) (window.BETES[ile] ??= {})[n] ??= [[], ''];
for (const [zone, noms] of Object.entries({ 'Cavern Biome': 'Cavernfish, Chuckwalla, Driftling, Flitter, Gemzie, Rockmite, Scrappy, Shyworm, Snoozle', 'Forest Biome': 'Bluebird, Fluffling, Foxtrot, Hideonfloor, Honeybug, Macaw, Parakeet, Treefrog, Woodchucker', 'Haunted Biome': 'Areita, Bloodbat, Doomspiral, Duplico, Gazer, Gimmiegold, Hideonwall, Hideyho, Litterbug, Solsnatcher', 'Icy Biome': 'Billygoat, Mantis Shrimp, Nozzlenose, Polaris, Shuddersquid, Strongarm, Tepid, Troodon, Wumpa' }))
  for (const n of noms.split(', ')) (window.BETES.safari ??= {})[n] = [[zone], ''];
