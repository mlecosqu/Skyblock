// Peint les îles en pixel art, dessins originaux. La géographie vient de data/iles.js ; ce fichier choisit les couleurs et le décor.
const Terrain = (() => {
  // Un biome = [couleurs du sol, couleurs de la falaise, décor {dessin: fréquence}, motif].
  const roche = ['#8d8790', '#6d6874', '#524e5b'], terre = ['#a87848', '#8a5f38', '#66503f'], sang = ['#7a302f', '#5d2526', '#431b1e'], noir = ['#46414d', '#36323d', '#27242e'], ocre = ['#c08a55', '#9f6d40', '#7a5232'];
  const B = {
    herbe: [['#86cf5a', '#7ec653', '#77be4e'], terre, { arbre: .1, fleur: .16, buisson: .08 }], foret: [['#6fb84c', '#68b046', '#61a840'], terre, { arbre: .5, buisson: .1 }], foretverte: [['#6fae48', '#68a642', '#619e3d'], terre, { chene: .22, arbre: .4 }],
    sombre: [['#4f8a45', '#48823f', '#427a3a'], terre, { chene: .62, champignon: .05 }], jungle: [['#58b944', '#50b03d', '#49a737'], terre, { jungle: .55, buisson: .12 }], bouleau: [['#e3bd4a', '#dab341', '#d0a938'], roche, { bouleau: .5 }], savane: [['#a8a04c', '#9f9745', '#968e3f'], ocre, { acacia: .4 }],
    cimetiere: [['#5d7a55', '#56724f', '#4f6a49'], terre, { tombe: .28, mort: .32 }], ble: [['#f0cd5c', '#e4bd4c', '#d6ad40'], terre, { gerbe: .3 }, 'raies'], labour: [['#a9744a', '#98663f', '#b98357'], terre, {}, 'raies'], citrouilles: [['#a9744a', '#9f6c44', '#b27c50'], terre, { citrouille: .8 }], melons: [['#8a7a45', '#80713f', '#94834b'], terre, { melon: .8 }],
    pierre: [['#aeb4bb', '#a4aab2', '#9aa0a9'], roche, { rocher: .4 }], dalle: [['#c3c5ca', '#b5b8be', '#bcbec4'], roche, {}, 'dalles'], mine: [['#b98a5e', '#af8055', '#a5774d'], terre, { rocher: .38 }], chemin: [['#d0a473', '#c69a69', '#bd9161'], terre, {}],
    sable: [['#f2dfa8', '#ecd79c', '#e5cf91'], ocre, { cactus: .1, rocher: .04 }], mesa: [['#c2643c', '#b85b35', '#ad532f'], ['#a5532f', '#853f25', '#652f1d'], { rocherocre: .26 }], oasis: [['#6aa552', '#629c4b', '#5a9345'], terre, { champignon: .22, arbre: .16, buisson: .1 }],
    eau: [['#5cbdea', '#56b6e5', '#64c3ee'], roche, { vague: .22 }], eauprofonde: [['#3b63c4', '#355bb8', '#426bcc'], roche, {}], glace: [['#9fd3f5', '#95cbf0', '#a9daf8'], roche, { reflet: .2 }], lagon: [['#6fd0c8', '#67c8c1', '#78d8cf'], roche, { nenuphar: .16 }], etang: [['#4d9c84', '#47947d', '#54a48b'], roche, { nenuphar: .25 }], acide: [['#58c95a', '#4fbe52', '#66d566'], noir, {}],
    neige: [['#f4fafd', '#ecf4f9', '#e4eef6'], ['#b9cfdf', '#97b1c6', '#758ea6'], { sapinneige: .2, bonhomme: .02 }], neigeroche: [['#e6eef4', '#dbe5ed', '#d0dbe5'], ['#b9cfdf', '#97b1c6', '#758ea6'], { rocherneige: .5 }], brume: [['#d9e6f2', '#cedded', '#c4d5e8'], roche, { cristalclair: .12, rocherneige: .1 }], glacite: [['#bcd9ee', '#b1d0e8', '#a7c7e1'], ['#7fa3c4', '#6386a8', '#4b6a8a'], { cristalbleu: .1, rocherneige: .2 }],
    toile: [['#6a6472', '#635d6b', '#5c5664'], noir, { toile: .14, rocher: .2, mort: .05 }], monticule: [['#7d7886', '#6a6573', '#8b8694'], noir, { rocher: .22, toile: .1 }, 'anneaux'], gouffre: [['#262230', '#211d2a', '#2b2736'], noir, {}],
    nether: [['#a3433c', '#9a3d37', '#913833'], sang, { flamme: .08, rochenoir: .12 }], desertorange: [['#e59148', '#dc8840', '#d37f39'], sang, { rochenoir: .22, cactussec: .05 }], desolation: [['#7a6a72', '#71616a', '#8c4642'], sang, { rochenoir: .35, mort: .1 }], maree: [['#b39aa6', '#a98f9c', '#9f8592'], sang, { arbrenether: .22 }], basalte: [['#4c4954', '#45424d', '#535060'], noir, { rochenoir: .16 }], lave: [['#ff9a2e', '#ffab3d', '#f98b24'], sang, { bulle: .12 }],
    sentier: [['#c97d6b', '#c07462', '#b76c5a'], sang, {}], sangsec: [['#6e2430', '#662029', '#762936'], sang, {}], sentiersable: [['#c79f5c', '#be9654', '#b58d4c'], ocre, {}], sentierolive: [['#c9a468', '#c09b60', '#b79258'], ocre, {}],
    canyon: [['#b9463a', '#b03f34', '#a7392f'], ['#a5532f', '#853f25', '#652f1d'], { helice: .3, rocherocre: .14, buissonrouge: .1 }], ocre: [['#df8a3f', '#d68138', '#cd7932'], ['#b06a30', '#8d5226', '#6b3f1f'], { rocherocre: .18, acacia: .12, fleur: .08 }], hante: [['#4f4a55', '#48434e', '#565060'], noir, { mort: .36, tombe: .1 }],
    marais: [['#4f8f6a', '#498763', '#437f5d'], terre, { chene: .25, saule: .25, nenuphar: .06 }], marecage: [['#6f7b45', '#68743f', '#616c3a'], terre, { saule: .5, buisson: .12 }], boue: [['#a77f52', '#9e764a', '#956e43'], terre, { roseau: .16, rocher: .05 }], plancher: [['#b98a55', '#a87a48', '#c4955f'], terre, {}, 'raies'], pont: [['#b98a55', '#a87a48', '#c4955f'], terre, {}, 'raies'], tuyau: [['#9aa4ae', '#8a949e', '#aab3bc'], roche, {}],
    cerisaie: [['#93cf6c', '#f3b6cf', '#8ac763'], terre, { cerisierpetit: .72 }], end: [['#e9e6a8', '#e2df9f', '#dbd897'], ['#bdb97c', '#9c9866', '#78754f'], { plante: .12 }], endviolet: [['#cfc0d8', '#c6b6d0', '#e2df9f'], ['#8d7a9e', '#6f5f80', '#544763'], { plante: .22, pilierpetit: .05 }], endombre: [['#5a4d73', '#534669', '#61547b'], ['#46395c', '#362b49', '#281f38'], { plante: .1 }], veine: [['#9a5fd0', '#9157c7', '#a368d8'], ['#46395c', '#362b49', '#281f38'], {}],
    dongris: [['#8f95a4', '#878d9c', '#7f8594'], roche, { rocher: .16, cristalclair: .03 }], caverne: [['#a37a55', '#9a724e', '#916a47'], roche, { rocher: .16 }], ordalle: [['#f0c945', '#e4bb38', '#f7d55a'], roche, {}, 'dalles'],
    minenaine: [['#a8955f', '#9f8c57', '#96834f'], roche, { rocher: .2, cristalclair: .04 }], goblin: [['#8fa05a', '#879853', '#7f904c'], roche, { champignon: .2, tente: .06 }], boisnain: [['#94764f', '#8b6e48', '#836741'], roche, { rocher: .05 }], dallerouge: [['#b9aeb4', '#b0a5ab', '#c1b6bc'], roche, {}, 'dalles'], tapis: [['#d8453f', '#cd3d38', '#e04f48'], roche, {}], rail: [['#6f747d', '#676c75', '#a37a4e'], roche, {}, 'raies'], orrail: [['#e8b83c', '#deae34', '#f0c247'], roche, {}],
    fer: [['#c3c0d4', '#bab7cc', '#b1aec4'], roche, { rocher: .28 }], cuivre: [['#c98567', '#c07d60', '#b77559'], ['#99604a', '#7d4d3c', '#613c30'], { rocherocre: .1 }], filonor: [['#f3bd35', '#eab22c', '#f9c742'], roche, {}],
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
    citrouille: r => { r(-1, -1, 3, 2, '#f08a2b'); r(0, -2, 1, 1, '#4d9337'); r(1, -1, 1, 2, '#cf6f1d'); }, melon: r => { r(-1, -1, 3, 2, '#8bcf4a'); r(0, -1, 1, 2, '#5f9f35'); }, roseau: r => { r(-1, -4, 1, 5, '#7d8f3f'); r(1, -3, 1, 4, '#94a84c'); r(-1, -5, 1, 2, '#6b4a2d'); }, reflet: r => { r(-2, 0, 4, 1, '#d6eefc'); r(0, 1, 3, 1, '#d6eefc'); },
    cactussec: r => { r(0, -4, 1, 5, '#7c5a3a'); r(-1, -3, 1, 1, '#7c5a3a'); r(1, -2, 1, 1, '#7c5a3a'); }, buissonrouge: r => { r(-1, -1, 4, 2, '#7d2c2a'); r(-1, -2, 2, 1, '#e0705a'); }, rocherneige: r => { r(-2, 0, 6, 1, 'rgba(0,0,0,.18)'); r(-2, -3, 5, 4, '#8f99a6'); r(-1, -4, 3, 2, '#fff'); r(1, -2, 2, 3, '#737d8b'); }, pilierpetit: r => { r(-1, -7, 3, 8, '#33264d'); r(-1, -7, 1, 8, '#4e3b73'); r(-1, -8, 3, 1, '#f08be0'); },
    cerisierpetit: feuillu('#ffd3e4', '#f59cc0', '#d9749f', '#5a3a44'), cerisier: r => { r(-6, 0, 13, 1, 'rgba(0,0,0,.22)'); r(0, -6, 2, 7, '#5a3a44'); boule(r, -14, 5, '#ffd3e4', '#f59cc0', '#d9749f'); }, grandarbre: r => { r(-7, 0, 15, 1, 'rgba(0,0,0,.25)'); r(-1, -7, 3, 8, '#6b4a2d'); boule(r, -17, 6, '#8fcf62', '#559a43', '#3f7a35'); }, arbrenether: r => { r(0, -4, 1, 5, '#6b3040'); boule(r, -9, 2, '#5f6fd0', '#36408f', '#28306f'); },
    maisonsombre: batisse('#7a2433', '#581a26', '#b9a08f'), maisonjaune: batisse('#f2c93f', '#c99f28', '#f3e3c3'), maisonviolette: batisse('#a83f78', '#7f2d5a', '#e6d2b5'), maisonnoire: batisse('#4a4552', '#33303b', '#c08a5a'), maisonnaine: batisse('#8f6a3f', '#6b4e2e', '#c9c2b4'), chalet: batisse('#a8623a', '#7d472a', '#d9a873', 1), cabane: batisse('#9b7444', '#74532e', '#c79a62'), tentesable: r => { r(-5, 0, 11, 1, 'rgba(0,0,0,.22)'); for (let k = 0; k < 6; k++) r(-5 + k, -k, 11 - 2 * k, 1, k % 2 ? '#e9dcc0' : '#d96b52'); r(0, -2, 1, 3, '#7b5a3a'); },
    mairie: r => { r(-9, 1, 20, 1, 'rgba(0,0,0,.25)'); r(-8, -8, 17, 9, '#efe3cd'); r(-10, -11, 21, 3, '#5b3d56'); r(-7, -13, 15, 2, '#74506e'); r(-2, -19, 5, 11, '#efe3cd'); r(-3, -21, 7, 2, '#5b3d56'); r(-1, -17, 3, 3, '#ffe08a'); r(-1, -4, 3, 5, '#5c4124'); r(-6, -5, 2, 2, '#ffe08a'); r(5, -5, 2, 2, '#ffe08a'); }, fontaine: r => { r(-4, -2, 9, 4, '#dfe1e5'); r(-3, -1, 7, 2, '#5cbdea'); r(0, -5, 1, 4, '#dfe1e5'); r(-1, -5, 3, 1, '#c5ecfb'); },
    moulin: r => { r(-4, 0, 10, 1, 'rgba(0,0,0,.25)'); r(-3, -10, 7, 11, '#efe3cd'); r(2, -10, 2, 11, '#d3c4a8'); r(-4, -12, 9, 2, '#b04a38'); r(-2, -14, 5, 2, '#c9584a'); for (let k = -6; k < 7; k++) { r(k, -10 + k, 1, 2, '#8a5f38'); r(k, -10 - k, 1, 2, '#8a5f38'); } r(-1, -2, 2, 3, '#5c4124'); }, silo: r => { r(-2, -11, 5, 12, '#b9bfc8'); r(1, -11, 2, 12, '#929aa5'); r(-2, -13, 5, 2, '#d8dce2'); },
    entree: r => { r(-5, -5, 11, 6, '#8d8790'); r(-4, -6, 9, 1, '#b0aab3'); r(-2, -4, 5, 5, '#231f29'); r(-3, -4, 1, 5, '#8a5f38'); r(3, -4, 1, 5, '#8a5f38'); r(-3, -5, 7, 1, '#8a5f38'); }, portecatacombe: r => { r(-7, -10, 15, 11, '#6d7383'); r(-7, -12, 15, 2, '#a7adbb'); r(-4, -8, 9, 9, '#17141f'); r(-1, -11, 3, 2, '#d3445a'); r(-6, -7, 1, 2, '#ffd257'); r(6, -7, 1, 2, '#ffd257'); },
    forteresse: r => { r(-15, 1, 32, 1, 'rgba(0,0,0,.3)'); r(-13, -8, 27, 9, '#77727f'); r(-13, -9, 27, 1, '#a5a0ad'); for (const x of [-15, -4, 10]) { const t = x === -4 ? 7 : 0; r(x, -14 - t, 7, 15 + t, '#8b8693'); r(x + 5, -14 - t, 2, 15 + t, '#5e5966'); r(x, -16 - t, 2, 2, '#8b8693'); r(x + 4, -16 - t, 2, 2, '#8b8693'); r(x + 2, -10 - t, 2, 3, '#ff9a2e'); } r(-2, -6, 5, 7, '#2b2026'); }, palais: r => { r(-15, 1, 32, 1, 'rgba(0,0,0,.3)'); r(-13, -9, 27, 10, '#d9d3da'); r(-14, -11, 29, 2, '#c9a03a'); for (const x of [-14, -3, 9]) { r(x, -19, 6, 20, '#ece7ec'); r(x + 4, -19, 2, 20, '#bdb5bf'); r(x - 1, -21, 8, 2, '#c9a03a'); r(x + 1, -24, 4, 3, '#e8b83c'); r(x + 2, -15, 1, 3, '#5b7fd0'); } r(-2, -6, 5, 7, '#8f2f35'); },
    cathedrale: r => { r(-9, 1, 20, 1, 'rgba(0,0,0,.3)'); r(-8, -11, 17, 12, '#5a3440'); for (let k = 0; k < 8; k++) r(-8 + k, -12 - k, 17 - 2 * k, 1, '#3f2430'); for (const x of [-10, 7]) { r(x, -18, 4, 19, '#6b414e'); r(x, -22, 4, 4, '#3f2430'); r(x + 1, -24, 2, 2, '#3f2430'); } r(-1, -10, 3, 4, '#ff7fd0'); r(-2, -5, 5, 6, '#24141b'); }, bastion: r => { r(-10, 1, 22, 1, 'rgba(0,0,0,.3)'); r(-9, -7, 19, 8, '#4a3038'); for (const x of [-11, 6]) { r(x, -12, 6, 13, '#5d3d46'); r(x, -13, 6, 1, '#c9584a'); } r(-3, -5, 7, 6, '#ff9a2e'); r(-2, -4, 5, 5, '#ffc04a'); }, pagodesombre: r => { r(-7, 0, 16, 1, 'rgba(0,0,0,.3)'); r(-5, -4, 11, 5, '#6b3b33'); r(-7, -6, 15, 2, '#33211f'); r(-3, -9, 7, 3, '#6b3b33'); r(-5, -11, 11, 2, '#33211f'); r(-1, -13, 3, 2, '#33211f'); r(0, -3, 2, 4, '#ffb547'); },
    pagode: r => { r(-6, 0, 14, 1, 'rgba(0,0,0,.25)'); r(-4, -4, 9, 5, '#f0dcae'); r(-7, -6, 15, 2, '#1f8f8f'); r(-6, -7, 13, 1, '#f3c541'); r(-3, -10, 7, 3, '#f0dcae'); r(-5, -12, 11, 2, '#1f8f8f'); r(-4, -13, 9, 1, '#f3c541'); r(-1, -15, 3, 2, '#1f8f8f'); r(0, -3, 1, 4, '#7b2f28'); }, manoir: r => { r(-11, 1, 24, 1, 'rgba(0,0,0,.3)'); r(-10, -10, 21, 11, '#6d6878'); r(-12, -13, 25, 3, '#3a3445'); r(-9, -16, 19, 3, '#4a4358'); r(-3, -20, 7, 5, '#3a3445'); for (const [x, y] of [[-8, -7], [-4, -7], [4, -7], [8, -7], [-8, -3], [8, -3]]) r(x, y, 1, 2, '#ffd257'); r(-1, -5, 3, 6, '#1f1a28'); }, statue: r => { r(-3, 0, 7, 1, 'rgba(0,0,0,.25)'); r(-2, -2, 5, 3, '#c8b98a'); r(-1, -7, 3, 5, '#e2d5a8'); r(-1, -9, 2, 2, '#e2d5a8'); r(-3, -6, 7, 1, '#e2d5a8'); },
    crane: r => { r(-8, 1, 17, 1, 'rgba(0,0,0,.3)'); r(-8, -12, 17, 9, '#efe3c4'); r(-6, -14, 13, 2, '#efe3c4'); r(-5, -3, 11, 4, '#d8c9a4'); r(-5, -9, 4, 4, '#2a1c1f'); r(2, -9, 4, 4, '#2a1c1f'); r(0, -5, 1, 2, '#2a1c1f'); for (const x of [-4, -1, 2, 5]) r(x, -1, 1, 3, '#2a1c1f'); }, squelette: r => { r(-11, 0, 20, 2, '#efe9dd'); for (let x = -9; x < 7; x += 3) { r(x, -5, 1, 5, '#efe9dd'); r(x, 2, 1, 4, '#d5cdbd'); } r(8, -4, 6, 6, '#efe9dd'); r(10, -2, 1, 2, '#3a3242'); r(12, -2, 1, 2, '#3a3242'); r(-14, 1, 3, 1, '#d5cdbd'); }, toilegeante: r => { for (let k = -6; k < 7; k++) { r(k, k - 5, 1, 1, '#f2eef6'); r(k, -k - 5, 1, 1, '#f2eef6'); } r(-6, -5, 13, 1, '#ddd6e4'); r(0, -11, 1, 13, '#ddd6e4'); for (const l of [3, 5]) { r(-l, -5 - l + 1, 2 * l + 1, 1, '#ddd6e4'); r(-l, -5 + l - 1, 2 * l + 1, 1, '#ddd6e4'); } },
    portailend: r => { r(-6, 0, 14, 1, 'rgba(0,0,0,.3)'); r(-5, -10, 11, 11, '#dedb9b'); r(-3, -8, 7, 8, '#1a1030'); r(-1, -6, 1, 1, '#c98bff'); r(2, -3, 1, 1, '#c98bff'); r(-2, -2, 1, 1, '#7fe0c0'); r(-7, -13, 2, 5, '#33264d'); r(6, -13, 2, 5, '#33264d'); }, forgenaine: r => { r(-7, 1, 16, 1, 'rgba(0,0,0,.3)'); r(-6, -8, 13, 9, '#7c7f8a'); r(-8, -10, 17, 2, '#5c5f6a'); r(-2, -16, 5, 6, '#6b6e79'); r(-1, -18, 3, 2, '#ff9a2e'); r(-3, -5, 7, 6, '#ff8a2b'); r(-1, -3, 3, 4, '#ffe07a'); }, muraille: r => { for (let x = -20; x < 21; x += 5) { r(x, -9, 5, 10, x / 5 & 1 ? '#c9def0' : '#b7d0e6'); r(x, -11, 3, 2, '#e8f4fc'); r(x + 4, -9, 1, 10, '#94b2cc'); } r(-3, -6, 7, 7, '#5a7a98'); },
    bateau: r => { r(-6, 2, 14, 1, 'rgba(0,0,0,.2)'); r(-6, -2, 13, 3, '#9b6a3c'); r(-5, 1, 11, 1, '#74492a'); r(0, -10, 1, 8, '#6b4a2d'); r(1, -10, 5, 6, '#f5ecd8'); r(-4, -9, 4, 5, '#e8705a'); }, cheminee: r => { r(-3, 0, 8, 1, 'rgba(0,0,0,.25)'); r(-2, -12, 5, 13, '#a3aab3'); r(1, -12, 2, 13, '#7c848e'); r(-3, -13, 7, 2, '#c3c8ce'); r(-1, -13, 3, 1, '#231f29'); }, nenuphars: r => { r(-6, 0, 5, 2, '#6cbf5a'); r(1, 2, 5, 2, '#5aa84c'); r(-1, -3, 4, 2, '#7ccd68'); r(0, -4, 1, 1, '#ff9ccc'); }, champigeant: r => { r(-5, 0, 11, 1, 'rgba(0,0,0,.25)'); r(-1, -7, 3, 8, '#f1e4d3'); r(-6, -11, 13, 5, '#cf4a42'); r(-4, -13, 9, 2, '#e8685c'); r(-4, -10, 2, 2, '#fff'); r(2, -11, 2, 2, '#fff'); }, crevette: r => { r(-3, -3, 7, 4, '#3fb7b0'); r(-2, -5, 5, 2, '#69d6cf'); },
    golem: r => { r(-4, 0, 9, 1, 'rgba(0,0,0,.25)'); r(-3, -8, 7, 6, '#d98a5f'); r(-1, -11, 3, 3, '#eba377'); r(-5, -8, 2, 6, '#b96f48'); r(4, -8, 2, 6, '#b96f48'); r(-2, -2, 2, 3, '#b96f48'); r(1, -2, 2, 3, '#b96f48'); r(-1, -10, 1, 1, '#5cf0c0'); r(1, -10, 1, 1, '#5cf0c0'); }, ruche: r => { r(-2, -6, 5, 5, '#f0b93a'); r(-2, -4, 5, 1, '#c98f22'); r(0, -3, 1, 1, '#5c4124'); r(0, -1, 1, 2, '#7a5634'); },
    volcan: r => { for (let k = 0; k < 9; k++) r(-10 + k, -k * 1.6 | 0, 21 - 2 * k, 2, k % 3 ? '#4c3436' : '#5d4042'); r(-3, -15, 7, 2, '#ff9a2e'); r(-1, -13, 2, 8, '#ffb547'); r(2, -13, 1, 5, '#f58320'); }, lotus: r => { r(-9, 1, 19, 4, '#4f9f63'); r(-7, -1, 15, 4, '#64b577'); r(-6, -4, 13, 5, '#f39cc6'); r(-4, -7, 9, 5, '#ffc1de'); r(-1, -9, 3, 7, '#ffe3f0'); r(0, -3, 1, 2, '#ffd84d'); },
    cristalbleu: cristal('#5d86f0', '#4168cc', '#3553a6'), cristalrouge: cristal('#f0555a', '#cc3b42', '#a32c35'), cristalvert: cristal('#4fd87f', '#37b364', '#298a4d'), cristalclair: cristal('#8df0ee', '#5fcfd6', '#43a7b3'), cristalviolet: cristal('#b57bf0', '#9159cc', '#7142a6'), minecuivre: filon('#ff9a5c'), minefer: filon('#f3dfcf'), mineor: filon('#ffd84d'),
  };


  const carte = i => window.ILES[i.id], X0 = 1e9;
  const cadre = i => {
    const c = [X0, -X0, X0, -X0], voit = (x, z) => { c[0] = Math.min(c[0], x); c[1] = Math.max(c[1], x); c[2] = Math.min(c[2], z); c[3] = Math.max(c[3], z); };
    for (const [, p] of carte(i).terres) for (let k = 0; k < p.length; k += 2) voit(p[k], p[k + 1]);
    for (const p of [...i.souls, ...i.portails, ...i.warps]) voit(p[0], p[2]);
    return c;
  };
  const noms = i => carte(i).noms.map(([n, x, z]) => [x, z, n]);

  // Arrondit un contour (Chaikin), puis l'ondule un peu pour casser les lignes droites.
  function arrondir(p, g) {
    let q = []; for (let k = 0; k < p.length; k += 2) q.push([p[k], p[k + 1]]);
    for (let t = 0; t < 2; t++) q = q.flatMap((a, k) => { const b = q[(k + 1) % q.length]; return [[a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]]; });
    return q.flatMap((a, k) => { const b = q[(k + 1) % q.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4)); return Array.from({ length: n }, (_, j) => { const x = mix(a[0], b[0], j / n), y = mix(a[1], b[1], j / n); return [x + (bruit(x / 7, y / 7, g) - .5) * 5, y + (bruit(x / 7, y / 7, g + 1) - .5) * 5]; }); });
  }

  // Répartit les biomes sur une grille de w × h cases. Sert à la carte 2D et à la carte 3D.
  const cles = Object.keys(B), num = Object.fromEntries(cles.map((k, n) => [k, n + 1])), grainer = i => [...i.id].reduce((a, k) => a * 31 + k.charCodeAt(0) | 0, 7);
  function tracer(i, w, h, ox, oy, e) {
    const m = carte(i), graine = grainer(i), X = x => x * e + ox, Y = z => z * e + oy;
    const sol = new Uint8Array(w * h), socle = new Uint8Array(w * h);
    // Remplit un polygone ligne par ligne ; hors « libre », seulement là où il y a déjà de la terre.
    const remplir = (pts, id, libre) => {
      const q = pts.map(p => [X(p[0]), Y(p[1])]), hautY = Math.max(0, Math.floor(Math.min(...q.map(p => p[1])))), basY = Math.min(h - 1, Math.ceil(Math.max(...q.map(p => p[1]))));
      for (let y = hautY; y <= basY; y++) {
        const t = []; for (let k = 0; k < q.length; k++) { const a = q[k], b = q[(k + 1) % q.length]; if (a[1] <= y !== b[1] <= y) t.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
        t.sort((a, b) => a - b);
        for (let k = 0; k + 1 < t.length; k += 2) for (let x = Math.max(0, Math.ceil(t[k])); x < Math.min(w, t[k + 1]); x++) if (libre || sol[y * w + x]) { sol[y * w + x] = id; if (libre) socle[y * w + x] = id; }
      }
    };
    const rond = (x, y, r, id, libre) => { for (let b = Math.max(0, Math.ceil(y - r)); b <= Math.min(h - 1, y + r); b++) for (let a = Math.max(0, Math.ceil(x - r)); a <= Math.min(w - 1, x + r); a++) if ((a - x) ** 2 + (b - y) ** 2 <= r * r && (libre || sol[b * w + a])) { sol[b * w + a] = id; if (libre === true) socle[b * w + a] = id; } };
    for (const [b, p] of m.terres) remplir(arrondir(p, graine), num[b], true);
    // Un point connu reste toujours sur la terre ferme, reliée à l'île si elle est à moins de 25 blocs.
    for (const p of [...i.souls, ...i.portails, ...i.warps]) { const x = X(p[0]), y = Y(p[2]), k = Math.round(y) * w + Math.round(x), r = Math.max(4, 5 * e); if (sol[k]) continue;
      let mieux = 25 * e, vers = null; for (let b = Math.max(0, Math.floor(y - mieux)); b < Math.min(h, y + mieux); b++) for (let a = Math.max(0, Math.floor(x - mieux)); a < Math.min(w, x + mieux); a++) if (socle[b * w + a]) { const d = Math.hypot(a - x, b - y); if (d < mieux) { mieux = d; vers = [a, b, socle[b * w + a]]; } }
      const n = vers ? Math.ceil(mieux) : 0; for (let j = 0; j <= n; j++) rond(vers ? mix(x, vers[0], j / (n || 1)) : x, vers ? mix(y, vers[1], j / (n || 1)) : y, r, vers ? vers[2] : num[m.terres[0][0]], true); }
    for (const [b, p] of m.zones) remplir(arrondir(p, graine + 3), num[b]);
    for (const [b, x, z, r] of m.taches) remplir(arrondir(Array.from({ length: 10 }, (_, k) => [x + r * 1.05 * Math.cos(k * .628), z + r * 1.05 * Math.sin(k * .628)]).flat(), graine), num[b]);
    for (const [b, l, p] of m.lignes) for (let k = 0; k + 3 < p.length; k += 2) {
      const n = Math.max(2, Math.ceil(Math.hypot(p[k + 2] - p[k], p[k + 3] - p[k + 1]) / 2)), droit = ['pont', 'dalle', 'rail', 'tapis', 'tuyau'].includes(b);
      for (let j = 0; j <= n; j++) { const x = mix(p[k], p[k + 2], j / n), z = mix(p[k + 1], p[k + 3], j / n), d = droit ? 0 : 6; rond(X(x + (bruit(x / 14, z / 14, graine + 5) - .5) * d), Y(z + (bruit(x / 14, z / 14, graine + 6) - .5) * d), Math.max(.75, l * e / 2), num[b], b === 'pont' && 1); }
    }
    return { sol, socle, cles };
  }

  // Peint l'île sur un canevas de w × h pixels de dessin. Un point (x, z) du jeu tombe en (x·e + ox, z·e + oy).
  function peindre(cv, i, w, h, ox, oy, e) {
    const X = x => x * e + ox, Y = z => z * e + oy;
    const m = carte(i), [haut, bas, fond] = m.ciel, c = cv.getContext('2d'), graine = grainer(i);
    const pal = cles.map(k => [B[k][0].map(rgb), B[k][1].map(rgb)]);
    cv.width = w; cv.height = h;
    const { sol, socle } = tracer(i, w, h, ox, oy, e);
    const im = c.createImageData(w, h), px = im.data, A = rgb(haut), Z = rgb(bas), clair = fond === 'nuages' || fond === 'neige';
    const met = (k, q, f = 1, a = 0) => { for (let j = 0; j < 3; j++) px[k * 4 + j] = Math.min(255, q[j] * f + a); px[k * 4 + 3] = 255; };
    const liquide = new Set(['eau', 'eauprofonde', 'glace', 'lagon', 'etang', 'acide', 'lave', 'gouffre', 'veine'].map(k => num[k])), plat = new Set(['dalle', 'dallerouge', 'pont', 'plancher', 'ordalle', 'tapis', 'rail', 'orrail', 'chemin', 'sentiersable', 'sentier', 'sentierolive'].map(k => num[k]));
    const cote = (x, y) => Math.floor((bruit((x - ox) / e / 38, (y - oy) / e / 38, graine + 11) * .75 + bruit((x - ox) / e / 11, (y - oy) / e / 11, graine + 12) * .25) * 6);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const k = y * w + x, id = sol[k], n = Math.floor(y / h * 9) / 8;
      if (id) {
        const p = pal[id - 1][0], motif = B[cles[id - 1]][3], v = hasard(x >> 1, y >> 1, graine);
        let q = p[v < .5 ? 0 : v < .8 ? 1 : 2], f = 1;
        if (motif === 'raies') q = p[(y >> 1) % 3];
        if (motif === 'dalles') { q = p[(x >> 2) + (y >> 2) & 1]; if (!(x & 3) || !(y & 3)) f = .94; }
        const h1 = y ? sol[k - w] : 0, b1 = y + 1 < h ? sol[k + w] : id;
        if (liquide.has(id)) { if (h1 && !liquide.has(h1)) f = .74; else if (b1 && !liquide.has(b1)) f = 1.13; }
        else if (!plat.has(id)) {
          const t = motif === 'anneaux' ? cote(x, y) * 2 : cote(x, y), t0 = y ? cote(x, y - 1) : t;
          f = .95 + t * .022; if (t0 > t) f -= .1; else if (t0 < t) f += .05;
          if (h1 && liquide.has(h1)) f += .07;
        }
        if (!h1) f += .1;
        met(k, q, f); continue;
      }
      // Falaise : la tranche de l'île, visible sous son bord sud, moins profonde là où la terre est fine.
      const lim = 4 + Math.floor(bruit(x / 4, 3, graine + 5) * Math.max(7, h * .06)); let d = 1; while (d <= lim && y - d >= 0 && !socle[k - d * w]) d++;
      if (d <= lim && y - d >= 0) {
        let ep = 0; while (ep < 12 && y - d - ep >= 0 && socle[k - (d + ep) * w]) ep++;
        if (d <= ep * 1.3) { const p = pal[socle[k - d * w] - 1][1]; met(k, p[d < 3 ? 0 : d < 7 ? 1 : 2], hasard(x >> 1, y >> 1, graine + 2) < .25 ? .88 : 1); continue; }
      }
      const q = [0, 1, 2].map(j => mix(A[j], Z[j], n));
      if (clair) { const v = bruit(x / 20, y / 6, graine + 9) * .75 + bruit(x / 6, y / 3, graine + 8) * .25; met(k, q, 1, v > .66 ? 24 : v > .6 ? 12 : 0); if (fond === 'neige' && hasard(x, y, graine) < .01) met(k, [255, 255, 255]); }
      else { const v = hasard(x, y, graine); if (v < .004) met(k, fond === 'braises' ? [255, 170, 80] : [255, 255, 255], .9); else met(k, q); }
    }
    c.putImageData(im, 0, 0);
    // Décor, du fond vers l'avant. Rien ne pousse sur une fairy soul, un portail, une route ou un monument.
    const pose = [], repere = [...i.souls, ...i.portails, ...i.warps].map(p => [X(p[0]), Y(p[2])]), mons = m.objets.map(([s, x, z]) => [s, Math.round(X(x)), Math.round(Y(z))]);
    const libre = (x, y) => { const id = sol[y * w + x]; return id && [[-3, 0], [3, 0], [0, -3], [0, 2]].every(([a, b]) => { const u = x + a, v = y + b; return u >= 0 && v >= 0 && u < w && v < h && sol[v * w + u] === id; }); };
    for (let b = 4; b < h; b += 8) for (let a = 4; a < w; a += 9) {
      const x = a + Math.floor(hasard(a, b, graine + 3) * 7) - 3, y = b + Math.floor(hasard(a, b, graine + 4) * 6) - 3;
      if (y < 0 || y >= h || !libre(x, y) || repere.some(p => Math.abs(p[0] - x) < 6 && y > p[1] - 4 && y < p[1] + 13) || mons.some(p => Math.abs(p[1] - x) < 12 && y > p[2] - 12 && y < p[2] + 9)) continue;
      let v = hasard(a, b, graine + 6); for (const [s, f] of Object.entries(B[cles[sol[y * w + x] - 1]][2])) { if (v < f) { pose.push([s, x, y]); break; } v -= f; }
    }
    // Sur une vignette, seuls quelques monuments tiennent.
    const place = []; for (const p of mons) if (w > 170 || !place.some(q => Math.hypot(q[1] - p[1], q[2] - p[2]) < 22)) place.push(p);
    for (const [s, x, y] of [...pose, ...place].sort((p, q) => p[2] - q[2])) D[s]((a, b, l, k, f) => { c.fillStyle = f; c.fillRect(x + a, y + b, l, k); });
  }
  const verifier = () => [...Object.entries(B).flatMap(([k, b]) => Object.keys(b[2]).filter(d => !D[d]).map(d => k + ':' + d)), ...Object.entries(window.ILES).flatMap(([k, m]) => [...[...m.terres, ...m.zones, ...m.taches, ...m.lignes].filter(x => !B[x[0]]), ...m.objets.filter(x => !D[x[0]])].map(x => k + ':' + x[0]))];
  return { peindre, tracer, biomes: B, cadre, noms, verifier, rgb, hasard, bruit };
})();
if (typeof module !== 'undefined') module.exports = Terrain;
