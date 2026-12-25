// Îles en pixel art, dessins originaux. Les lieux sont à leurs vraies coordonnées ; le contour, le relief et le décor sont imaginés.
const Terrain = (() => {
  // Un biome = [couleurs du sol, couleurs de la falaise, décor {dessin: fréquence}].
  const roche = ['#8d8790', '#6d6874', '#524e5b'], terre = ['#a87848', '#8a5f38', '#66503f'];
  const B = {
    herbe: [['#86cf5a', '#7ac24f', '#70b647'], terre, { arbre: .16, fleur: .3, buisson: .14 }],
    foret: [['#69b348', '#5fa740', '#569b39'], terre, { arbre: .75, buisson: .15 }],
    village: [['#d9c08d', '#cfb57f', '#86cf5a'], terre, { maison: .34, arbre: .14, fleur: .25 }],
    ble: [['#f0cd5c', '#e2ba49', '#d3a93d'], terre, { gerbe: .5 }, 'raies'],
    cimetiere: [['#7d9a68', '#728d5e', '#677f55'], roche, { tombe: .6, mort: .2 }],
    pierre: [['#aab0b8', '#9da3ac', '#9096a0'], roche, { rocher: .4, sapin: .15 }],
    sable: [['#f2dc9f', '#e8d08f', '#dec380'], ['#d8b878', '#bd9a5f', '#9c7c4b'], { cactus: .3, rocher: .12 }],
    eau: [['#5cbdea', '#52b1e0', '#69c7f0'], roche, { vague: .4 }],
    marais: [['#5f9a62', '#548d59', '#4a8054'], ['#6b5a44', '#54483a', '#403831'], { saule: .4, nenuphar: .1, buisson: .25 }],
    etang: [['#3f8f92', '#388487', '#469a9b'], ['#6b5a44', '#54483a', '#403831'], { nenuphar: .5 }],
    bouleau: [['#92d066', '#87c45c', '#7db953'], terre, { bouleau: .8, fleur: .15 }],
    epicea: [['#6da36c', '#639862', '#5a8d5a'], terre, { sapin: .85 }],
    sombre: [['#4d7f3c', '#457536', '#3d6a30'], terre, { chene: .85, champignon: .15 }],
    savane: [['#c9bd5a', '#bdb04f', '#b1a447'], terre, { acacia: .5, buisson: .15 }],
    jungle: [['#4fb23c', '#46a535', '#3d982e'], terre, { jungle: .85, buisson: .15 }],
    mycelium: [['#a98b9c', '#9d7f91', '#917486'], terre, { champignon: .7 }],
    toile: [['#746a76', '#6a616d', '#605763'], ['#574f5b', '#443e49', '#332e38'], { toile: .32, rocher: .25, mort: .25 }],
    nether: [['#a3433c', '#963b36', '#893430'], ['#74302d', '#592524', '#421c1c'], { flamme: .16, rochenoir: .3 }],
    lave: [['#ff9a2e', '#ffb547', '#f58320'], ['#74302d', '#592524', '#421c1c'], { bulle: .3 }],
    cendre: [['#6b606a', '#615660', '#574d57'], ['#4c4450', '#3b3540', '#2c2831'], { rochenoir: .4, flamme: .06 }],
    mage: [['#7f6fb0', '#7565a5', '#6b5b9a'], ['#74302d', '#592524', '#421c1c'], { maisonmage: .45, cristalbleu: .15 }],
    barbare: [['#b5653c', '#a85b35', '#9b512e'], ['#74302d', '#592524', '#421c1c'], { tente: .45, flamme: .12 }],
    end: [['#e9e6a8', '#dedb9b', '#d2cf8e'], ['#bdb97c', '#9c9866', '#78754f'], { pilier: .16, plante: .3 }],
    cuivre: [['#c98a62', '#bd7e57', '#b0734d'], roche, { minecuivre: .3, rocher: .2 }], fer: [['#c9c2bb', '#bcb5ae', '#afa8a2'], roche, { minefer: .3, rocher: .2 }], or: [['#d9c478', '#cdb76b', '#c0aa5f'], roche, { mineor: .3, rocher: .2 }],
    lapis: [['#7d8cb5', '#7281aa', '#68769e'], roche, { cristalbleu: .6 }], redstone: [['#a57d7f', '#997274', '#8d686a'], roche, { cristalrouge: .6 }], emeraude: [['#82a98c', '#779d81', '#6c9176'], roche, { cristalvert: .6 }], diamant: [['#8fb5c0', '#84a9b4', '#799da8'], roche, { cristalclair: .6 }], obsidienne: [['#5c5273', '#524968', '#49405d'], roche, { pilier: .3, cristalviolet: .3 }],
    cave: [['#8a8d99', '#7f828e', '#747783'], roche, { rocher: .4, cristalclair: .12 }], neige: [['#f4fafd', '#e8f2f8', '#dce9f2'], ['#b9cfdf', '#97b1c6', '#758ea6'], { sapinneige: .5, bonhomme: .06 }], fete: [['#f4fafd', '#e8f2f8', '#d9c9b2'], ['#b9cfdf', '#97b1c6', '#758ea6'], { maisonneige: .34, cadeau: .25, sapinneige: .2 }],
    canyon: [['#e3965a', '#d8894e', '#cc7d44'], ['#c56f3f', '#a65a34', '#7f442a'], { helice: .3, cactus: .2, rocherocre: .3 }], donjon: [['#8b91a0', '#7f8594', '#747a89'], roche, { colonne: .35, rocher: .15, torche: .25 }],
  };
  // Une île = [ciel haut, ciel bas, fond (nuages, étoiles ou braises), biome général, zones [x, z, rayon, biome, nom affiché], monuments [dessin, x, z]].
  const I = {
    hub: ['#7fcdf3', '#d3f0fc', 'nuages', 'herbe', [[-3, -85, 42, 'village', 'Village'], [65, -82, 42, 'ble', 'Farm'], [-99, -54, 40, 'cimetiere', 'Graveyard'], [-125, -8, 45, 'foret', 'Forest'], [-12, 44, 48, 'pierre', 'Mountain'], [-2, -162, 32, 'pierre', 'Coal Mine'], [106, 118, 44, 'foret', 'Wilderness'], [-200, 40, 40, 'pierre', 'Ruins'], [111, -30, 26, 'eau', 'Fishing Outpost']], [['tour', 47, 100], ['arene', 165, 135], ['chateau', -248, 60], ['phare', 88, 178]]],
    combat_1: ['#8a7f9b', '#c4b7c6', 'nuages', 'toile', [[-203, -236, 22, 'cimetiere'], [-282, -190, 26, 'toile', "Arachne's Sanctuary"], [-355, -340, 24, 'nether']], [['araignee', -290, -262]]],
    crimson_isle: ['#5a1f28', '#c2502f', 'braises', 'nether', [[-360, -515, 60, 'cendre', 'Stronghold'], [-90, -785, 95, 'mage', 'Scarleton'], [-600, -745, 85, 'barbare', 'Dragontail'], [-368, -779, 72, 'lave', 'Magma Chamber'], [-527, -888, 60, 'sable', 'Burning Desert'], [-235, -597, 40, 'barbare', 'Dojo'], [-372, -982, 55, 'cendre', 'Forgotten Skull']], [['chateau', -360, -530], ['volcan', -368, -850], ['tour', -38, -874]]],
    combat_3: ['#1b1230', '#4a2f6e', 'etoiles', 'end', [[-606, -275, 40, 'end', "Dragon's Nest"], [-565, -300, 25, 'obsidienne']], [['dragon', -606, -240]]],
    foraging_1: ['#7fcdf3', '#d3f0fc', 'nuages', 'herbe', [[-290, -18, 32, 'bouleau', 'Birch Park'], [-350, 35, 40, 'epicea', 'Spruce Woods'], [-360, -88, 40, 'sombre', 'Dark Thicket'], [-412, 60, 36, 'savane', 'Savanna Woodland'], [-452, -64, 45, 'jungle', 'Jungle Island']], []],
    foraging_2: ['#5b86b5', '#b5d8d2', 'nuages', 'marais', [[-582, -16, 30, 'village', 'Tangleburg'], [-645, -12, 34, 'etang', 'Murkwater Shallows'], [-690, 70, 28, 'foret', 'South Reaches'], [-650, -50, 26, 'foret'], [-736, 2, 22, 'bouleau', 'Tranquility Sanctum']], [['tour', -676, 74]]],
    farming_1: ['#8fd3f2', '#fbe9c4', 'nuages', 'sable', [[130, -240, 62, 'ble', 'The Barn'], [165, -365, 45, 'sable', 'Mushroom Desert'], [206, -514, 48, 'mycelium', 'Glowing Mushroom Cave'], [285, -560, 40, 'herbe', "Trapper's Den"], [330, -400, 45, 'savane']], [['grange', 140, -268]]],
    mining_1: ['#8ec4e0', '#dfe9ea', 'nuages', 'pierre', [[0, -262, 25, 'village'], [-50, -263, 21, 'cuivre', 'Copper Mine'], [-54, -322, 24, 'fer', 'Iron Mine'], [43, -316, 26, 'or', 'Gold Mine'], [-8, -293, 14, 'lave', 'Golemheart Mine']], []],
    mining_2: ['#1d2233', '#3d4358', 'etoiles', 'cave', [[-43, -430, 24, 'redstone', "Piglin's Den"], [-25, -416, 24, 'emeraude', 'Slimehold'], [-60, -478, 24, 'diamant', 'Diamond Reserve'], [-8, -500, 24, 'lapis', 'Enchanted Cult'], [15, -455, 18, 'obsidienne']], []],
    mining_3: ['#242b44', '#5d6f94', 'etoiles', 'cave', [[0, -80, 40, 'cuivre', 'The Forge'], [20, 225, 75, 'neige', 'Dwarven Base Camp'], [-20, 340, 70, 'neige'], [130, 170, 55, 'village'], [-80, -120, 40, 'village'], [-135, -40, 40, 'emeraude']], [['chateau', 130, 190], ['volcan', 0, -58]]],
    winter: ['#6fa3d6', '#dbeefb', 'neige', 'neige', [[0, 82, 26, 'fete', "Jerry's Workshop"], [50, 40, 24, 'fete']], [['sapingeant', 4, 50]]],
    dungeon_hub: ['#33405f', '#8a93b8', 'nuages', 'donjon', [[-90, 20, 30, 'pierre']], [['chateau', -72, 6]]],
    fishing_1: ['#6fae9f', '#d9e6b8', 'nuages', 'marais', [[14, 8, 14, 'village'], [38, -18, 20, 'etang']], []],
    lotus_atoll: ['#7ed0e6', '#f7dce8', 'nuages', 'herbe', [[-10, 0, 14, 'village'], [44, -10, 30, 'eau'], [28, -60, 18, 'jungle', 'Lotus Highlands'], [90, -4, 14, 'foret', "Lotus Eater's Cave"]], [['lotus', 44, -6]]],
    foraging_3: ['#f0a873', '#fde6c4', 'nuages', 'canyon', [[-646, 200, 26, 'eau', 'Torrhus Springs'], [-720, 183, 20, 'village', 'Critter Safari Entrance'], [-598, 205, 18, 'canyon', 'Spring Path'], [-560, 270, 22, 'savane']], []],
    safari: ['#86cfe8', '#eef4cf', 'nuages', 'savane', [[-120, 10, 38, 'jungle'], [-40, 30, 28, 'neige'], [15, 40, 28, 'foret'], [-60, -15, 25, 'cave']], []],
  };

  const hasard = (x, y, s = 0) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s, 1274126177) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
  const doux = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
  const bruit = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), u = doux(x - i), v = doux(y - j); return mix(mix(hasard(i, j, s), hasard(i + 1, j, s), u), mix(hasard(i, j + 1, s), hasard(i + 1, j + 1, s), u), v); };
  const rgb = h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16));

  // Dessins : r(x, y, largeur, hauteur, couleur), origine au pied du dessin.
  const boule = (r, y, l, a, b, c) => { r(-l + 1, y, 2 * l - 1, 2 * l - 1, b); r(-l, y + 1, 2 * l + 1, 2 * l - 3, b); r(-l + 1, y, 2 * l - 3, l - 1, a); r(-l + 1, y + 2 * l - 3, 2 * l - 1, 2, c); };
  const feuillu = (a, b, c, tr = '#7a5634') => r => { r(-3, 0, 7, 1, 'rgba(0,0,0,.22)'); r(0, -3, 1, 4, tr); boule(r, -9, 3, a, b, c); };
  const conifere = (a, b, n) => r => { r(-3, 0, 7, 1, 'rgba(0,0,0,.22)'); r(0, -2, 1, 3, '#6b4a2d'); for (const [y, l] of [[-3, 3], [-5, 3], [-7, 2], [-9, 1]]) { r(-l, y, 2 * l + 1, 2, b); r(-l, y, l, 1, n || a); } r(0, -11, 1, 2, n || a); };
  const batisse = (toit, ombre, mur, neige) => r => { r(-4, 0, 10, 1, 'rgba(0,0,0,.25)'); r(-4, -4, 9, 5, mur); r(2, -4, 3, 5, 'rgba(0,0,0,.14)'); r(-1, -2, 2, 3, '#5c4124'); r(-3, -3, 1, 1, '#ffe08a'); r(-5, -6, 11, 2, ombre); r(-4, -8, 9, 2, toit); r(-2, -10, 5, 2, toit); if (neige) { r(-4, -8, 9, 1, '#fff'); r(-2, -10, 5, 1, '#fff'); } };
  const cristal = (a, b, c) => r => { r(-3, 0, 7, 1, 'rgba(0,0,0,.25)'); r(-1, -7, 2, 8, a); r(1, -6, 1, 7, c); r(-3, -4, 1, 5, b); r(3, -3, 1, 4, b); r(-1, -7, 1, 3, '#fff'); };
  const filon = c => r => { r(-4, 0, 9, 1, 'rgba(0,0,0,.25)'); r(-4, -4, 9, 5, '#7a7f89'); r(-3, -6, 6, 2, '#8d929c'); r(-1, -2, 3, 3, '#2a2730'); for (const [x, y] of [[-3, -4], [2, -5], [3, -2], [-3, -1]]) r(x, y, 1, 1, c); r(-1, -5, 1, 1, c); };
  const D = {
    arbre: feuillu('#8fd860', '#58a83c', '#3f8330'), chene: feuillu('#4f8a3a', '#356b2a', '#264f20'), bouleau: feuillu('#b8e27a', '#86c255', '#649c41', '#ece8dc'), saule: feuillu('#86b86a', '#4f8555', '#3a6746'),
    jungle: r => { r(-3, 0, 7, 1, 'rgba(0,0,0,.25)'); r(0, -7, 1, 8, '#7d5a30'); boule(r, -13, 3, '#76d650', '#36932a', '#28701f'); r(-4, -8, 2, 2, '#36932a'); r(3, -7, 2, 2, '#36932a'); },
    acacia: r => { r(-3, 0, 8, 1, 'rgba(0,0,0,.22)'); r(0, -4, 1, 5, '#96613c'); r(1, -6, 1, 2, '#96613c'); r(-4, -8, 9, 2, '#7f9c37'); r(-3, -9, 7, 1, '#a3c04b'); },
    helice: r => { r(-2, 0, 6, 1, 'rgba(0,0,0,.22)'); for (let k = 0; k < 6; k++) r(k % 2 ? 0 : -1, -1 - 2 * k, 2, 2, k % 2 ? '#c4452f' : '#f0d7a4'); r(-3, -13, 6, 2, '#5da04a'); r(-2, -14, 4, 1, '#85c866'); },
    sapin: conifere('#6fae6a', '#3c7547'), sapinneige: conifere('#6fae6a', '#3c7a58', '#fff'), mort: r => { r(-2, 0, 5, 1, 'rgba(0,0,0,.22)'); r(0, -7, 1, 8, '#4e4046'); r(-2, -6, 2, 1, '#4e4046'); r(1, -4, 2, 1, '#4e4046'); },
    sapingeant: r => { r(-7, 0, 15, 1, 'rgba(0,0,0,.22)'); r(-1, -3, 3, 4, '#6b4a2d'); for (let k = 0; k < 7; k++) { r(-7 + k, -5 - 3 * k, 15 - 2 * k, 3, '#2f6d49'); r(-7 + k, -5 - 3 * k, 15 - 2 * k, 1, '#4d9465'); r(-5 + k + k % 3, -4 - 3 * k, 1, 1, '#ff5a5a'); r(3 - k % 4, -4 - 3 * k, 1, 1, '#ffd84d'); } r(0, -26, 1, 3, '#ffe66b'); r(-1, -25, 3, 1, '#ffe66b'); },
    buisson: r => { r(-1, -1, 4, 2, '#4d9337'); r(-1, -2, 2, 1, '#7cc653'); }, fleur: r => { r(0, 0, 1, 1, '#ff7fb0'); r(2, 1, 1, 1, '#fff2a0'); r(-2, 2, 1, 1, '#fff'); }, gerbe: r => { r(-1, -2, 3, 3, '#c8962b'); r(-1, -3, 3, 1, '#ffe588'); }, plante: r => { r(0, -3, 1, 4, '#9a6fb0'); r(-1, -4, 1, 1, '#c9a2dd'); r(1, -5, 1, 1, '#c9a2dd'); },
    maison: batisse('#d3604c', '#a94438', '#f3e3c3'), maisonmage: batisse('#5f7fe0', '#4460b8', '#d8cdf0'), maisonneige: batisse('#c94f4f', '#9c3a3f', '#d9a873', 1), grange: r => { r(-8, 0, 18, 1, 'rgba(0,0,0,.25)'); r(-8, -8, 17, 9, '#c0453a'); r(-10, -11, 21, 3, '#8c2f2b'); r(-7, -14, 15, 3, '#a63a33'); r(-3, -5, 7, 6, '#f0dcc0'); r(-2, -4, 5, 5, '#7b2f28'); },
    tente: r => { r(-4, 0, 9, 1, 'rgba(0,0,0,.25)'); for (let k = 0; k < 5; k++) { r(-4 + k, -k * 1, 9 - 2 * k, 1, k % 2 ? '#d98a4a' : '#f0b36a'); } r(0, -1, 1, 2, '#5a2a20'); },
    tombe: r => { r(-1, 0, 4, 1, 'rgba(0,0,0,.25)'); r(-1, -3, 3, 4, '#c3c8cc'); r(0, -4, 1, 1, '#c3c8cc'); r(1, -3, 1, 4, '#959ca3'); }, rocher: r => { r(-2, 0, 6, 1, 'rgba(0,0,0,.2)'); r(-2, -2, 5, 3, '#8a919b'); r(-1, -3, 3, 1, '#c2c8cf'); r(-2, -2, 2, 1, '#b0b6be'); }, rochenoir: r => { r(-1, -5, 2, 6, '#4a414c'); r(1, -3, 2, 4, '#39323b'); r(-1, -5, 1, 2, '#776a78'); }, rocherocre: r => { r(-3, 0, 7, 1, 'rgba(0,0,0,.2)'); r(-2, -5, 5, 6, '#b9623a'); r(-2, -5, 5, 1, '#f3b27a'); r(-2, -3, 5, 1, '#d98452'); },
    cactus: r => { r(0, -5, 2, 6, '#4f9a45'); r(-2, -3, 2, 1, '#4f9a45'); r(-2, -4, 1, 1, '#4f9a45'); r(2, -4, 2, 1, '#3b7a36'); r(3, -5, 1, 1, '#3b7a36'); r(0, -5, 1, 5, '#7cc268'); }, champignon: r => { r(-2, 0, 6, 1, 'rgba(0,0,0,.22)'); r(0, -3, 2, 4, '#f1e4d3'); r(-2, -5, 6, 2, '#d8433f'); r(-1, -6, 4, 1, '#ef6a5e'); r(-1, -5, 1, 1, '#fff'); r(2, -4, 1, 1, '#fff'); },
    toile: r => { for (let k = -3; k < 4; k++) { r(k, k - 3, 1, 1, '#e6e2ea'); r(k, -k - 3, 1, 1, '#e6e2ea'); } r(-3, -3, 7, 1, '#cfc9d4'); r(0, -6, 1, 7, '#cfc9d4'); }, araignee: r => { r(-7, 1, 15, 1, 'rgba(0,0,0,.3)'); for (const y of [-6, -4, -2]) { r(-9, y, 5, 1, '#2a2430'); r(5, y, 5, 1, '#2a2430'); r(-10, y, 1, 3, '#2a2430'); r(10, y, 1, 3, '#2a2430'); } r(-4, -9, 9, 7, '#3a3242'); r(-3, -4, 7, 5, '#4c4256'); r(-2, -2, 2, 1, '#ff4a4a'); r(2, -2, 1, 1, '#ff4a4a'); },
    flamme: r => { r(-1, -3, 3, 4, '#ff8a2b'); r(0, -5, 1, 3, '#ffc04a'); r(0, -1, 1, 2, '#fff0a0'); }, bulle: r => { r(-1, 0, 4, 1, '#ffe07a'); r(1, -1, 1, 1, '#fff3b0'); }, vague: r => { r(-2, 0, 3, 1, '#c5ecfb'); r(1, 1, 2, 1, '#c5ecfb'); }, nenuphar: r => { r(-2, -1, 4, 2, '#6cbf5a'); r(-2, 1, 3, 1, '#4a9a48'); r(0, -2, 1, 1, '#ff9ccc'); }, bonhomme: r => { r(-1, -2, 3, 3, '#fff'); r(0, -4, 2, 2, '#fff'); r(1, -4, 1, 1, '#f08a2b'); r(-1, 1, 4, 1, 'rgba(0,0,0,.15)'); }, cadeau: r => { r(-1, -2, 3, 3, '#4d9a5c'); r(0, -2, 1, 3, '#ffd84d'); r(-1, -3, 3, 1, '#ffd84d'); }, torche: r => { r(0, -3, 1, 4, '#6b4a2d'); r(0, -4, 1, 1, '#ffd257'); }, colonne: r => { r(-2, 0, 6, 1, 'rgba(0,0,0,.25)'); r(-1, -7, 3, 8, '#b3b9c6'); r(1, -7, 1, 8, '#888fa0'); r(-2, -8, 5, 1, '#cdd2dc'); },
    pilier: r => { r(-3, 0, 8, 1, 'rgba(0,0,0,.28)'); r(-2, -13, 5, 14, '#33264d'); r(-2, -13, 2, 14, '#4e3b73'); r(-1, -15, 3, 2, '#f08be0'); r(0, -16, 1, 1, '#fff'); },
    dragon: r => { r(-10, 5, 22, 2, 'rgba(0,0,0,.25)'); r(-3, -4, 7, 6, '#2a1f3d'); r(-13, -8, 10, 4, '#3d2d5a'); r(4, -8, 10, 4, '#3d2d5a'); r(-15, -10, 5, 3, '#4e3b73'); r(11, -10, 5, 3, '#4e3b73'); r(-1, 2, 3, 6, '#2a1f3d'); r(-2, -9, 5, 5, '#2a1f3d'); r(-1, -7, 1, 1, '#f08be0'); r(1, -7, 1, 1, '#f08be0'); },
    tour: r => { r(-5, 1, 13, 1, 'rgba(0,0,0,.25)'); r(-4, -17, 9, 18, '#a9a4b8'); r(2, -17, 3, 18, '#857f97'); r(-5, -18, 11, 2, '#c6c1d3'); for (let k = 0; k < 6; k++) r(-5 + k, -20 - 2 * k, 11 - 2 * k, 2, k % 2 ? '#7b4fb5' : '#8d62c9'); r(0, -13, 2, 3, '#ffe08a'); r(-1, -3, 3, 4, '#5c4124'); },
    chateau: r => { r(-11, 1, 25, 1, 'rgba(0,0,0,.25)'); r(-9, -8, 19, 9, '#a2a7b2'); r(-9, -9, 19, 1, '#c9cdd5'); for (const x of [-11, 7]) { r(x, -14, 6, 15, '#b5bac4'); r(x + 4, -14, 2, 15, '#878d9a'); r(x, -16, 2, 2, '#b5bac4'); r(x + 4, -16, 2, 2, '#878d9a'); r(x + 2, -11, 1, 3, '#3a3f4d'); } r(-2, -5, 5, 6, '#4b3a33'); r(0, -15, 1, 6, '#6b4a2d'); r(1, -15, 4, 3, '#d3445a'); },
    arene: r => { r(-13, 2, 28, 2, 'rgba(0,0,0,.2)'); r(-10, -9, 21, 12, '#d9c3a0'); r(-13, -6, 27, 7, '#d9c3a0'); r(-8, -7, 17, 7, '#a98b66'); r(-6, -6, 13, 5, '#f0dcae'); for (let x = -11; x < 13; x += 4) r(x, -1, 2, 3, '#8d7150'); }, phare: r => { r(-3, 0, 9, 1, 'rgba(0,0,0,.25)'); r(-3, -7, 7, 8, '#efe6d6'); r(-3, -4, 7, 2, '#d3604c'); r(-4, -10, 9, 3, '#4a3b66'); r(-1, -9, 3, 1, '#ffe08a'); },
    volcan: r => { for (let k = 0; k < 9; k++) r(-10 + k, -k * 1.6 | 0, 21 - 2 * k, 2, k % 3 ? '#4c3436' : '#5d4042'); r(-3, -15, 7, 2, '#ff9a2e'); r(-1, -13, 2, 8, '#ffb547'); r(2, -13, 1, 5, '#f58320'); }, lotus: r => { r(-9, 1, 19, 4, '#4f9f63'); r(-7, -1, 15, 4, '#64b577'); r(-6, -4, 13, 5, '#f39cc6'); r(-4, -7, 9, 5, '#ffc1de'); r(-1, -9, 3, 7, '#ffe3f0'); r(0, -3, 1, 2, '#ffd84d'); },
    cristalbleu: cristal('#5d86f0', '#4168cc', '#3553a6'), cristalrouge: cristal('#f0555a', '#cc3b42', '#a32c35'), cristalvert: cristal('#4fd87f', '#37b364', '#298a4d'), cristalclair: cristal('#8df0ee', '#5fcfd6', '#43a7b3'), cristalviolet: cristal('#b57bf0', '#9159cc', '#7142a6'), minecuivre: filon('#ff9a5c'), minefer: filon('#f3dfcf'), mineor: filon('#ffd84d'),
  };

  const lieux = i => [...Object.values(window.PNJ), ...Object.values(window.LIEUX).filter(Array.isArray)].filter(p => p[3] === i.nom);
  const points = i => [...i.souls, ...i.portails, ...i.warps, ...lieux(i), ...(I[i.id]?.[4] || []).map(z => [z[0], null, z[1]])];
  const cadre = i => { const p = points(i), a = p.map(q => q[0]), b = p.map(q => q[2]); return [Math.min(...a), Math.max(...a), Math.min(...b), Math.max(...b)]; };
  const noms = i => (I[i.id]?.[4] || []).filter(z => z[4]).map(z => [z[0], z[1], z[4]]);

  // Largeur moyenne de terre autour d'un point connu, en pixels de dessin.
  const rayon = (w, h) => Math.min(w, h) * .075 + 4;

  // Peint l'île sur un canevas de w × h pixels de dessin. X et Y placent une coordonnée du jeu dans ce canevas.
  function peindre(cv, i, w, h, X, Y, e) {
    const [haut, bas, fond, base, zones, monuments] = I[i.id] || I.hub, c = cv.getContext('2d'), graine = [...i.id].reduce((a, k) => a * 31 + k.charCodeAt(0) | 0, 7);
    cv.width = w; cv.height = h;
    const im = c.createImageData(w, h), px = im.data, A = rgb(haut), Z = rgb(bas);
    const pts = points(i).map(p => [X(p[0]), Y(p[2]), p[1]]), R = rayon(w, h);
    // Relie les points entre eux (arbre couvrant) pour former une seule île.
    const ponts = [], reste = pts.slice(1).map(p => [p, Math.hypot(p[0] - pts[0][0], p[1] - pts[0][1]), pts[0]]);
    while (reste.length) {
      let m = 0; for (let k = 1; k < reste.length; k++) if (reste[k][1] < reste[m][1]) m = k;
      const [p, , q] = reste.splice(m, 1)[0]; ponts.push([p, q]);
      for (const r of reste) { const d = Math.hypot(r[0][0] - p[0], r[0][1] - p[1]); if (d < r[1]) { r[1] = d; r[2] = p; } }
    }
    const ys = pts.map(p => p[2]).filter(y => y !== null).sort((a, b) => a - b), y0 = ys[ys.length * .12 | 0], y1 = ys[ys.length * .88 | 0];
    // Distance et altitude calculées une fois sur trois, puis interpolées.
    const P = 3, gw = Math.ceil(w / P) + 2, gh = Math.ceil(h / P) + 2, dist = new Float32Array(gw * gh), alt = new Float32Array(gw * gh);
    for (let b = 0; b < gh; b++) for (let a = 0; a < gw; a++) {
      const x = a * P, y = b * P; let d = 1e9, s = 0, t = 0;
      for (const p of pts) { const k = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (k < d) d = k; if (p[2] !== null) { const v = 1 / (k + 40); s += v * v * Math.min(y1, Math.max(y0, p[2])); t += v * v; } }
      d = Math.sqrt(d);
      for (const [p, q] of ponts) { const ux = q[0] - p[0], uy = q[1] - p[1], n = ux * ux + uy * uy || 1, k = Math.min(1, Math.max(0, ((x - p[0]) * ux + (y - p[1]) * uy) / n)); d = Math.min(d, Math.hypot(p[0] + k * ux - x, p[1] + k * uy - y) + R * .42); }
      dist[b * gw + a] = d; alt[b * gw + a] = (s / t - y0) / (y1 - y0 || 1);
    }
    const lire = (g, x, y) => { const a = x / P | 0, b = y / P | 0, u = x / P - a, v = y / P - b, k = b * gw + a; return mix(mix(g[k], g[k + 1], u), mix(g[k + gw], g[k + gw + 1], u), v); };
    const terre = new Uint8Array(w * h), biome = new Array(w * h), zs = zones.map(z => [X(z[0]), Y(z[1]), Math.max(z[2] * e, 5), z[3]]);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const n = bruit(x / 9, y / 9, graine) * .7 + bruit(x / 3.5, y / 3.5, graine + 1) * .3;
      if (lire(dist, x, y) > R * (.72 + n * .75)) continue;
      const k = y * w + x; terre[k] = 1 + Math.min(4, Math.max(0, Math.floor(lire(alt, x, y) * 4 + n * .8)));
      let m = 1.05, bi = base; for (const z of zs) { const d = Math.hypot(x - z[0], y - z[1]) / z[2] + (n - .5) * .7; if (d < m) { m = d; bi = z[3]; } }
      biome[k] = bi;
    }
    const pal = {}; for (const k in B) pal[k] = [B[k][0].map(rgb), B[k][1].map(rgb)];
    const met = (k, q, f = 1, a = 0) => { for (let j = 0; j < 3; j++) px[k * 4 + j] = Math.min(255, q[j] * f + a); px[k * 4 + 3] = 255; };
    const clair = fond === 'nuages' || fond === 'neige';
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const k = y * w + x, n = Math.floor(y / h * 9) / 8;
      if (terre[k]) {
        const bi = biome[k], t = terre[k], p = pal[bi][0], v = hasard(x >> 1, y >> 1, graine);
        let q = p[v < .55 ? 0 : v < .85 ? 1 : 2]; if (B[bi][3] === 'raies') q = p[(y >> 1) % 3];
        const bas2 = y + 1 < h ? terre[k + w] : t, haut2 = y ? terre[k - w] : 0;
        met(k, q, .86 + t * .045 + (haut2 && haut2 > t ? -.2 : 0) + (!haut2 ? .1 : 0) + (bas2 && bas2 < t ? .08 : 0));
        continue;
      }
      // Falaise : la tranche de l'île, visible sous son bord sud.
      let d = 1; const lim = 5 + Math.floor(bruit(x / 4, 3, graine + 5) * Math.max(8, h * .075)); while (d <= lim && y - d >= 0 && !terre[k - d * w]) d++;
      let ep = 0; while (d <= lim && ep < 12 && y - d - ep >= 0 && terre[k - (d + ep) * w]) ep++;
      if (d <= lim && y - d >= 0 && d <= ep * 1.5) { const p = pal[biome[k - d * w]][1]; met(k, p[d < 3 ? 0 : d < 7 ? 1 : 2], hasard(x >> 1, y >> 1, graine + 2) < .25 ? .88 : 1); continue; }
      const q = [0, 1, 2].map(j => mix(A[j], Z[j], n));
      if (clair) { const m = bruit(x / 20, y / 6, graine + 9) * .75 + bruit(x / 6, y / 3, graine + 8) * .25; met(k, q, 1, m > .66 ? 26 : m > .6 ? 13 : 0); if (fond === 'neige' && hasard(x, y, graine) < .012) met(k, [255, 255, 255]); }
      else { const v = hasard(x, y, graine); if (v < .006) met(k, fond === 'braises' ? [255, 170, 80] : [255, 255, 255], .95); else met(k, q); }
    }
    c.putImageData(im, 0, 0);
    // Décor, du fond vers l'avant.
    const pose = [], libre = (x, y, l) => [[0, 0], [-l, 0], [l, 0], [0, -l], [0, 1]].every(([a, b]) => { const u = x + a, v = y + b; return u >= 0 && v >= 0 && u < w && v < h && terre[v * w + u]; });
    const mons = monuments.map(([s, x, z]) => [s, Math.round(X(x)), Math.round(Y(z))]);
    for (let b = 4; b < h; b += 8) for (let a = 4; a < w; a += 9) {
      const x = a + Math.floor(hasard(a, b, graine + 3) * 7) - 3, y = b + Math.floor(hasard(a, b, graine + 4) * 6) - 3;
      if (!libre(x, y, 4) || mons.some(m => Math.abs(m[1] - x) < 19 && y > m[2] - 14 && y < m[2] + 16)) continue;
      let v = hasard(a, b, graine + 6); for (const [s, f] of Object.entries(B[biome[y * w + x]][2])) { if (v < f) { pose.push([s, x, y]); break; } v -= f; }
    }
    if (w > 170) pose.push(...mons);
    for (const [s, x, y] of pose.sort((p, q) => p[2] - q[2])) D[s]((a, b, l, k, f) => { c.fillStyle = f; c.fillRect(x + a, y + b, l, k); });
  }
  return { peindre, cadre, rayon, noms, connues: Object.keys(I), verifier: () => [...Object.values(B).flatMap(b => Object.keys(b[2])).filter(k => !D[k]), ...Object.values(I).flatMap(i => [...[i[3], ...i[4].map(z => z[3])].filter(k => !B[k]), ...i[5].map(m => m[0]).filter(k => !D[k])])] };
})();
if (typeof module !== 'undefined') module.exports = Terrain;
