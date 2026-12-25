// Nom, rareté et icône de chaque objet : partagé par les pages Flips et Objet.
const COULEURS = { b: '#22303f', w: '#ffffff', g: '#8b98a8', o: '#f2a03d', j: '#ffd84d', r: '#d9483b', v: '#4fae4a', c: '#3fa7d6', m: '#8a5a34', f: '#e0218a', p: '#8d4fe0', X: 'currentColor' };
const pixels = s => `<svg viewBox="0 0 12 12" aria-hidden="true" shape-rendering="crispEdges">${s.split('|').map((l, y) => [...l].map((c, x) => COULEURS[c] ? `<rect x="${x}" y="${y}" width="1" height="1" fill="${COULEURS[c]}"/>` : '').join('')).join('')}</svg>`;
// Icônes d'objets, dessins originaux par catégorie. X prend la couleur de la rareté.
const OBJETS = {
  cube: '............|.....XX.....|...XXXXXX...|.XXXXXXXXXX.|.ggXXXXXXbb.|.ggggXXbbbb.|.gggggbbbbb.|.gggggbbbbb.|.gggggbbbbb.|...gggbbb...|.....gb.....|............',
  epee: '..........XX|.........XXX|........XXX.|.......XXX..|......XXX...|.b...XXX....|.bb.XXX.....|..bbXX......|...bb.......|..mmbb......|.mm..bb.....|mm..........',
  arc: '...mmmmm....|..X....mm...|...X....mm..|....X....mm.|.....X....m.|......X...m.|.......X..m.|........X.m.|.........Xm.|..........X.|............|............',
  casque: '............|............|..XXXXXXXX..|.XXXXXXXXXX.|.XXXXXXXXXX.|.XXXXXXXXXX.|.XXXbbbbXXX.|.XXb....bXX.|.XXb....bXX.|.XX......XX.|............|............',
  plastron: '............|.XX......XX.|XXXX....XXXX|XXXXXXXXXXXX|XXXXXXXXXXXX|..XXXXXXXX..|..XXXbbXXX..|..XXXXXXXX..|..XXXbbXXX..|..XXXXXXXX..|..XXXXXXXX..|............',
  jambieres: '............|..XXXXXXXX..|..XXbXXbXX..|..XXXXXXXX..|..XXXXXXXX..|..XXX..XXX..|..XXX..XXX..|..XXX..XXX..|..XXX..XXX..|..XXX..XXX..|..XXX..XXX..|............',
  bottes: '............|............|............|..XXX..XXX..|..XXX..XXX..|..XXX..XXX..|..XXX..XXX..|.XXXX..XXXX.|XXXXX..XXXXX|bbbbb..bbbbb|............|............',
  bijou: '....XXXX....|....XwXX....|....XXXX....|.....XX.....|...jjjjjj...|..jj....jj..|.jj......jj.|.jj......jj.|.jj......jj.|..jj....jj..|...jjjjjj...|............',
  outil: '...XXXXX....|..XXXXXXXX..|......mXXX..|......mmXXX.|.....mm..XX.|....mm...XX.|....mm...XX.|...mm.......|..mm........|..mm........|.mm.........|............',
  canne: '.........mm.|........mmg.|.......mm.g.|......mm..g.|.....mm...g.|....mm....g.|...mm.....g.|..mm......g.|.mm......XX.|mm.......XX.|m.......gXX.|............',
  baton: '........XXX.|.......XXwXX|.......XXXXX|.......XXXXX|......mmXXX.|.....mm.....|....mm......|...mm.......|..mm........|.mm.........|mm..........|............',
  gemme: '............|...XXXXXX...|..XXwXXXXX..|.XXwXXXXXXX.|.bbbbbbbbbb.|.XXXXXXXXXX.|..XXXXXXXX..|...XXXXXX...|....XXXX....|.....XX.....|............|............',
  parchemin: '............|.mmmmmmmmmm.|.mwwwwwwwwm.|..wXXXXXXw..|..wwwwwwww..|..wXXXXXww..|..wwwwwwww..|..wXXXXXXw..|..wwwwwwww..|.mwwwwwwwwm.|.mmmmmmmmmm.|............',
  sac: '....mmmm....|.....mm.....|....jjjj....|...XXXXXX...|..XXXXXXXX..|.XXXXXXXXXX.|.XXXXXXXXXX.|.XXXbbbbXXX.|.XXXbbbbXXX.|.XXXXXXXXXX.|..XXXXXXXX..|............',
  livre: '............|.XXXXXXXXX..|.XXXXXXXXXX.|.XXjjjjjXXw.|.XXjXXXjXXw.|.XXjjjjjXXw.|.XXXXXXXXXw.|.XXXXXXXXXw.|.XXXXXXXXXw.|.Xwwwwwwwww.|.XXXXXXXXX..|............',
  patte: '............|...XX..XX...|...XX..XX...|.XX.XXXX.XX.|.XX......XX.|....XXXX....|...XXXXXX...|..XXXXXXXX..|..XXXXXXXX..|...XX..XX...|............|............',
  lingot: '............|............|....XXXXXXX.|...XwwwwwXX.|..XXXXXXXXb.|.XXXXXXXXbb.|.XXXXXXXXbb.|.XXXXXXXXb..|.bbbbbbbb...|............|............|............',
  joyau: '............|....XXXX....|...XwXXXX...|..XwXXXXXX..|..XwXXXXXX..|..XXXXXXXX..|..XXXXXXXX..|..XXXXXXXb..|..XXXXXXbb..|...XXXXbb...|....bbbb....|............',
  cristal: '......X.....|..X..XX..X..|..XX.XX.XX..|..XX.XX.XX..|..XXXXXXXX..|.XXwXXXXXX..|.XXwXXXXXXX.|.XXXXXXXXXX.|..XXXXXXXX..|...bbbbbb...|............|............',
  poudre: '............|............|............|.....X......|....XXX.X...|...XXXXX....|..XXwXXXX.X.|.XXXXXXXXX..|XXXXXXwXXXX.|bbbbbbbbbbbb|............|............',
  dent: '............|........XX..|.......XXXX.|......XXXXX.|.....XXwXX..|....XXwXX...|...XXwXX....|...XXXX.....|..XXXX......|..XXb.......|..Xb........|............',
  plume: '.........XX.|.......XXXw.|......XXXwX.|.....XXXwXX.|....XXXwXX..|....XXwXXX..|...XXwXXX...|...XwXXX....|...wXXX.....|..w.........|.w..........|w...........',
  graine: '............|......XX....|.....XXXX...|..X..XXXX...|.XXX..XX....|.XXXX.......|..XXX...XX..|.......XXXX.|...XX...XXX.|..XXXX...X..|...XXX......|............',
  poisson: '............|............|...XXXXX....|..XXXXXXX..X|.XXXXXXXXXXX|.XbXXXXXXXXX|.XXXXXXXXXX.|..XXXXXXX.XX|...XXXXX...X|............|............|............',
  perle: '............|....XXXX....|..XXXXXXXX..|..XwwXXXXX..|.XXwXXXXXXX.|.XXXXXXXXXX.|.XXXXXXXXXX.|.XXXXXXXXXX.|..XXXXXXXb..|..XXXXXXbb..|....bbbb....|............',
  fil: '............|..XXXX......|.X....X..X..|.X....X..X..|..XXXX..X...|.....XXX....|....XX......|...X..XXXX..|..X..X....X.|..X..X....X.|......XXXX..|............',
  fiole: '....mmmm....|.....ww.....|.....ww.....|....w..w....|...w....w...|..w......w..|..wXXXXXXw..|..wXXwXXXw..|..wXXXXXXw..|...wXXXXw...|....wwww....|............',
  plante: '.....XX.....|....XXXX....|.XX.XXXX.XX.|.XXX.XX.XXX.|..XX.XX.XX..|...XXXXXX...|.....vv.....|..vv.vv.vv..|...vvvvvv...|.....vv.....|.....vv.....|............',
  champignon: '............|...XXXXXX...|..XXwXXXXX..|.XXXXXXwXXX.|.XwXXXXXXXX.|.XXXXXwXXXX.|....wwww....|....wwww....|....wwww....|....wwww....|............|............',
  etoile: '.....XX.....|.....XX.....|....XXXX....|XXXXXXXXXXXX|.XXXXwXXXXX.|..XXXXXXXX..|..XXXXXXXX..|..XXXXXXXX..|.XXXX..XXXX.|.XX......XX.|............|............',
  orbe: '............|..bbbbbbbb..|.bbXXXXXXbb.|.bXXbbbbXXb.|.bXbXXXXbXb.|.bXbXwXXbXb.|.bXbXXXXbXb.|.bXbXXXXbXb.|.bXXbbbbXXb.|.bbXXXXXXbb.|..bbbbbbbb..|............',
  buche: '............|..XXXXXXXX..|.XXXbXXXbXX.|.XXXbXXXbXX.|.XbXXXbXXXX.|.XbXXXbXXXX.|.XXXbXXXbXX.|.XXXbXXXbXX.|.XbXXXbXXXX.|..jjjjjjjj..|...jjjjjj...|............',
  cle: '............|..XXXX......|.XX..XX.....|.X....X.....|.XX..XX.....|..XXXX......|....XXX.....|......XX....|.......XX.X.|........XXX.|.......X.XX.|............',
  coeur: '............|..XX....XX..|.XXXX..XXXX.|.XwXXXXXXXX.|.XwXXXXXXXX.|.XXXXXXXXXX.|..XXXXXXXX..|...XXXXXX...|....XXXX....|.....XX.....|............|............',
  os: '..XX........|.XXXX.......|.XXXX.......|..XXXX......|....XXX.....|.....XXX....|......XXX...|.......XXXX.|........XXXX|........XXXX|.........XX.|............',
  viande: '............|......XXXX..|....XXXXXXX.|...XXXwXXXX.|...XXwXXXXX.|...XXXXXXXX.|...XXXXXXX..|....XXXXX...|..ww........|.www........|..w.........|............',
};
// Forme et couleur devinées d'après le nom, quand la catégorie du jeu ne dit rien. Premier motif trouvé.
const FORMES = [[/ENCHANTMENT_|BOOK/, 'livre'], [/_RUNE;|_GEM$|RELIC/, 'gemme'], [/TOOTH|CLAW|FANG|TALON|HORN/, 'dent'], [/_BLOCK$/, 'cube'], [/ORB$|ORB_|CORE$|REACTOR|BATTERY/, 'orbe'], [/KEY/, 'cle'], [/HEART|SOUL|SPIRIT/, 'coeur'], [/STAR|NUCLEUS/, 'etoile'], [/CAPACITOR|CRYSTAL|SHARD|FRAGMENT|QUARTZ|PRISMARINE|GEMSTONE/, 'cristal'], [/EMERALD|DIAMOND|OPAL|RUBY|SAPPHIRE|AMBER|TOPAZ|JADE|AMETHYST|PEARL_GEM/, 'joyau'],
  [/BLOCK|ENCHANTED_COBBLE|STONE|OBSIDIAN|ICE$|SAND|CLAY|GLOWSTONE$/, 'cube'], [/INGOT|ENCHANTED_GOLD|ENCHANTED_IRON|PLATE|REFINED|TITANIUM|MITHRIL|GOLD|IRON|UMBER|TUNGSTEN|LEAD/, 'lingot'], [/FEATHER|QUILL/, 'plume'], [/BONE/, 'os'], [/STRING|SILK|WEB|WOOL|CLOTH|HIDE|LEATHER|FUR/, 'fil'],
  [/POWDER|DUST|REDSTONE|SULPHUR|GUNPOWDER|SUGAR|ASH|GLOWSTONE|INK_SACK|DYE/, 'poudre'], [/POTION|BOTTLE|VIAL|ELIXIR|FLASK|BREW|JUICE|ESSENCE/, 'fiole'], [/SEEDS|WART|STALK|BEANS|COCOA/, 'graine'], [/FISH|SALMON|SQUID|LUMIES|SPONGE|LILY/, 'poisson'], [/EYE|PEARL|EGG|BALL|SLIME|HELIX/, 'perle'], [/MUSHROOM/, 'champignon'], [/LOG|WOOD|STICK|PLANK/, 'buche'],
  [/BEEF|PORK|MUTTON|CHICKEN|RABBIT|FLESH|MEAT|STEAK/, 'viande'], [/WHEAT|HAY|CARROT|POTATO|CANE|CACTUS|MELON|PUMPKIN|ROSE|FLOWER|LEAF|SAPLING|BERRY|COMPOST|VINE/, 'plante'], [/SKIN|HEAD|MASK/, 'casque']];
const TEINTES = [[/EMERALD|JADE|LUSH/, '#17a34a'], [/DIAMOND|AQUAMARINE|PRISMARINE|ICE|MITHRIL|LUMIES/, '#27a9c4'], [/REDSTONE|RUBY|BLOOD|OVERFLUX|RED_|ROSE|HEART/, '#d43a34'], [/LAPIS|SAPPHIRE|MANA_FLUX|INK/, '#2f5fd0'], [/GOLD|HAY|WHEAT|TOPAZ|GLOWSTONE|HONEY/, '#d9a514'], [/PLASMA|AMETHYST|OBSIDIAN|ENDER|EYE|END_|SOUL/, '#8d4fe0'], [/COAL|OIL|WITHER/, '#59626e'], [/IRON|QUARTZ|BONE|STRING|SILK|WEB|WOOL|FEATHER|SUGAR|SNOW|TOOTH|TITANIUM|PEARL/, '#8e9cad'], [/COPPER|UMBER|AMBER|MAGMA|BLAZE|MOLTEN|LAVA|PUMPKIN|CARROT|HELIX|SULPHUR/, '#d9702b'], [/LOG|WOOD|STICK|LEATHER|HIDE|POTATO|COCOA|CHOCOLATE/, '#96633a'], [/BEEF|PORK|MUTTON|FLESH|RABBIT|CHICKEN|WART|STALK/, '#c4574b'], [/SLIME|CACTUS|MELON|LEAF|SEEDS|RADIANT|CANE|VINE/, '#4a9e3f'], [/COBBLE|STONE|GRAVEL|FLINT|SAND/, '#7f8791']];

const nom = i => window.JEU.noms[i] || window.FLIPS.noms[i] || window.COLLECTIONS?.noms[i] || window.HDV?.p[i]?.[4] || i.replace(/_/g, ' ').toLowerCase();
const joli = i => nom(i).replace(/^[^\x20-\x7e]+ +/, '').replace(/^Shard (.+)$/, 'Éclat de $1').trim();
const duree = s => s >= 172800 ? nf1.format(s / 86400) + ' j' : s >= 3600 ? nf1.format(s / 3600) + ' h' : s >= 60 ? nf.format(s / 60) + ' min' : nf.format(s) + ' s';
const pct = x => nf1.format(x * 100) + ' %', quand = t => new Date(t).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

// Rareté (couleur du nom) et icône de chaque objet.
const eclater = d => Object.fromEntries(Object.entries(d).flatMap(([k, l]) => l.split(',').map(i => [i, k])));
const RANGS = ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHIC', 'DIVINE'], NOMS_RANGS = { COMMON: 'Common', UNCOMMON: 'Uncommon', RARE: 'Rare', EPIC: 'Epic', LEGENDARY: 'Legendary', MYTHIC: 'Mythic', DIVINE: 'Divine' };
const rangs = { ...eclater(window.COLLECTIONS?.rangs || {}), ...eclater(window.FLIPS.rangs) }, cats = eclater(window.FLIPS.cats);
for (const e of window.FLIPS.eclats) { rangs[e.b] = RANGS['CUREL'.indexOf(e.id[0])]; cats[e.b] = 'gemme'; }
const rang = i => /;\d$/.test(i) && !/_RUNE;/.test(i) ? RANGS[+i.at(-1)] || 'COMMON' : rangs[i] || 'COMMON';
// Montant en toutes lettres sur les cartes : 2 000 000 coins.
const plein = x => `${Math.abs(x) < 100 ? nf1.format(x) : nf.format(x)} coins`;
const lieu = i => 'objet.html#' + encodeURIComponent(i);
function dessin(i) {
  const f = (/POWER_ORB$/.test(i) ? 'orbe' : cats[i]) || (/;\d$/.test(i) && !/_RUNE;/.test(i) ? 'patte' : FORMES.find(x => x[0].test(i))?.[1]) || 'cube', c = !cats[i] && !/^ENCHANTMENT_|;\d$/.test(i) && TEINTES.find(x => x[0].test(i))?.[1];
  return `<span class="${c ? '' : 'r-' + rang(i)}"${c ? ` style="color:${c}"` : ''}>${pixels(OBJETS[f])}</span>`;
}
// Recette dans sa grille de 3 x 3 (ou simple liste), partagée par Flips et Collections.
const case1 = (i, n) => `<a class="case" href="${lieu(i)}" title="${esc(joli(i))}" aria-label="${nf.format(n)} ${esc(joli(i))}">${dessin(i)}<b>${n > 1 ? nf.format(n) : ''}</b></a>`;

function grilleRecette(r, id, prix) {
  const ids = Object.keys(r.i), par = c => r.i[ids[c.charCodeAt(0) - 97]] / [...r.g].filter(x => x === c).length;
  const cases = r.g ? `<div class="grille3">${[...r.g].map((c, k) => c === '.' ? '<span class="case"></span>' : case1(ids[c.charCodeAt(0) - 97], r.n ? r.n[k] : par(c))).join('')}</div>` : `<div class="ingredients">${ids.map(i => i === 'SKYBLOCK_COIN' ? '' : case1(i, r.i[i])).join('')}</div>`;
  return `<div class="recette">${cases}<span class="fleche" aria-hidden="true"></span>${case1(id, r.q)}<b class="badge">${prix}</b></div>`;
}
