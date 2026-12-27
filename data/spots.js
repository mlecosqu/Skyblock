// Où gagner l'XP qui fait apparaître un boss de slayer. Rédigé à la main d'après les pages du wiki de chaque créature et de chaque lieu, lues le 27 décembre 2026.
// Par slayer : { n: lieu, i: île (adresse de la carte), p: position ou null, c: niveau de Combat exigé (null : non précisé), w: [warp, parchemin], a: [créatures, secondes] qui réapparaissent au plus,
//   t: note, d: 1 si aucune source ne confirme que ces créatures comptent, m: créatures [nom, niveau, vie, dégâts, XP de Combat, pourquoi elle n'est qu'un bonus] }.
// La défense des créatures n'est donnée nulle part. Le lieu d'une bête « bonus » n'est jamais classé d'après elle.
if (typeof L === 'undefined') require('../assets/langue.js');
{
  const GROTTE = L('Derrière un mur fragile près du milieu du Dark Thicket : casse-le à la Superboom TNT.', 'Behind a weak wall near the middle of the Dark Thicket: break it with Superboom TNT.'), NOMBRE = L('le wiki ne dit pas combien il y en a', 'the wiki does not say how many there are');
  window.SPOTS = {
    zombie: [
      { n: 'Graveyard', i: 'hub', p: [-99, 71, -54], c: null, m: [['Graveyard Zombie', 1, 100, 20, 5], ['Zombie Villager', 2, 120, 24, 5, L('la nuit seulement', 'at night only')]] },
      { n: 'Crypts', i: 'hub', p: [-146, 57, -100], c: null, w: ['crypts', 'HUB_CRYPTS_TRAVEL_SCROLL'], a: [30, 14], m: [['Crypt Ghoul', 33, 2000, 350, 49], ['Golden Ghoul', 65, 20000, 500, 97, L('seulement dans les deux plus grandes salles', 'only in the two largest rooms')]] },
      { n: 'Diamond Reserve', i: 'mining_2', p: [-60, 19, -478], c: null, m: [['Miner Zombie', 15, 300, 250, 22]] },
      { n: 'Lapis Quarry', i: 'mining_2', p: [-20, 118, -438], c: null, a: [19, 8], m: [['Lapis Zombie', 6, 200, 50, 9]] },
    ],
    spider: [
      { n: 'Spider Mound', i: 'combat_1', p: [-185, 135, -290], c: 1, m: [['Voracious Spider', 9, 300, 80, 13], ['Dasher Spider', 7, 210, 70, 10], ['Broodmother', 41, 3000, 125, 307, L('une seule, tout en haut, 2 min 30 après la précédente', 'only one, at the very top, 2 min 30 after the last')]] },
      { n: "Arachne's Burrow", i: 'combat_1', p: [-316, 96, -193], c: 1, t: L('Le mur fragile de l’entrée se casse à la Superboom TNT.', 'Break the weak wall at the entrance with Superboom TNT.'), m: [['Dasher Spider', 9, 300, 80, 40], ['Voracious Spider', 11, 430, 90, 40], ['Splitter Spider', 9, 370, 60, 40], ['Weaver Spider', 8, 310, 60, 40]] },
      { n: 'Burning Desert', i: 'crimson_isle', p: [-500, 127, -795], c: 22, m: [['Flaming Spider', 140, 5e5, 1000, 125]] },
    ],
    wolf: [
      { n: 'Ruins', i: 'hub', p: [-200, 90, 40], c: null, w: ['castle', 'HUB_CASTLE_TRAVEL_SCROLL'], m: [['Wolf', 11, 500, 75, 16], ['Old Wolf', 67, 15000, 750, 100, L('seulement dans quelques salles et derrière les Ruins', 'only in a few rooms and behind the Ruins')]] },
      { n: 'Howling Cave', i: 'foraging_1', p: [-370, 89, -44], c: null, w: ['howl', 'PARK_CAVE_TRAVEL_SCROLL'], t: GROTTE, m: [['Pack Spirit', 51, 7000, 500, 76], ['Soul of the Alpha', 90, 31150, 1425, 135, L('bien plus rare', 'much rarer')]] },
      { n: 'Soul Cave', i: 'foraging_1', p: [-419, 90, 42], c: null, w: ['soul', 'PARK_SOUL_CAVE_TRAVEL_SCROLL'], m: [['Howling Spirit', 51, 7000, 500, 76], ['Soul of the Alpha', 90, 31150, 1425, 135, L('bien plus rare', 'much rarer')]] },
      { n: 'Restless Cave', i: 'foraging_2', p: [-629, 89, 49], c: null, w: ['restless', 'RESTLESS_CAVE_TRAVEL_SCROLL'], d: 1, t: L('À Moonglade Marsh, derrière des murs fragiles.', 'In Moonglade Marsh, behind cracked walls.'), m: [['Restless Spirit', 120, 125000, 1650, 180], ['Poochtergeist', 160, 5e5, 2250, 240, NOMBRE]] },
    ],
    enderman: [
      { n: 'The End', i: 'combat_3', p: null, c: 12, w: ['end', 'DANGER_3_TRAVEL_SCROLL'], m: [['Enderman', 51, 6000, 600, 76]] },
      { n: "Dragon's Nest", i: 'combat_3', p: [-606, 22, -275], c: 12, w: ['drag', 'DRAGON_NEST_TRAVEL_SCROLL'], a: [16, 11], t: L('Plus aucun Zealot entre la mort d’un dragon et le retour de l’œuf.', 'No Zealots between a dragon’s death and the egg coming back.'), m: [['Zealot', 73, 13000, 1250, 109]] },
      { n: 'Zealot Bruiser Hideout', i: 'combat_3', p: [-575, null, -204], c: 20, m: [['Zealot Bruiser', 115, 65000, 2500, 172]] },
      { n: 'Void Sepulture', i: 'combat_3', p: [-562, 7, -314], c: 25, w: ['void', 'VOID_SEPULTURE_TRAVEL_SCROLL'], m: [['Voidling Fanatic', 183, 75e4, 3500, 274], ['Voidling Extremist', 305, 8e6, 13500, 457, NOMBRE]] },
    ],
    blaze: [
      { n: 'Stronghold', i: 'crimson_isle', p: [-360, 86, -515], c: 22, t: L('Les Blazes n’y sont que de 17 h à 9 h, heure du jeu.', 'Blazes are only there from 5 pm to 9 am, game time.'), m: [['Bezal', 144, 3e5, 2000, 216], ['Blaze', 140, 25e4, 2000, 210], ['Mutated Blaze', 163, 5e5, 2500, 244, L('apparaît au hasard', 'spawns at random')]] },
      { n: 'Smoldering Tomb', i: 'crimson_isle', p: [-283, 108, -1031], c: 22, w: ['smold', 'SMOLDERING_CHAMBERS_TRAVEL_SCROLL'], t: L('Le wiki conseille Combat 30.', 'The wiki recommends Combat 30.'), m: [['Smoldering Blaze', 201, 2e6, 2500, 301], ['Millennia-Aged Blaze', 290, 12e6, 6000, 435, L('en bas de la tombe seulement', 'only in the lower parts')]] },
    ],
  };
}
