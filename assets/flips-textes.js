// Textes, icônes et guides de la page Flips. Dessins originaux de 12 x 12 pixels : chaque lettre est une couleur de COULEURS.
const COULEURS = { b: '#22303f', w: '#ffffff', g: '#8b98a8', o: '#f2a03d', j: '#ffd84d', r: '#d9483b', v: '#4fae4a', c: '#3fa7d6', m: '#8a5a34', f: '#e0218a', p: '#8d4fe0', X: 'currentColor' };
const ICONES = {
  kat: '............|..oo....oo..|..oo....oo..|oo..o..o..oo|oo.oo..oo.oo|............|...oooooo...|..oooooooo..|.oooooooooo.|.oooooooooo.|..ooo..ooo..|............',
  craft: 'mmmmmmmmmmmm|mooommooomma|mo.ommo.omm.|mooommooommm|mmmmmmmmmmmm|mooommooommm|mo.ommo.omm.|mooommooommm|mmmmmmmmmmmm|.mm......mm.|.mm......mm.|.mm......mm.',
  hdv: '.rrwwrrwwrr.|.rrwwrrwwrr.|rrwwrrwwrrww|rrwwrrwwrrww|.r.w.r.w.r..|.mmmmmmmmmm.|.m..m.jjjjm.|.m..m.jjjjm.|.m..m.jjjjm.|.m..mmmmmmm.|.m..mmmmmmm.|mmmmmmmmmmmm',
  composteur: '.....vv.....|..vv.vv.vv..|...vvvvvv...|....vvvv....|.mmmmmmmmmm.|.mbbbbbbbbm.|.mmmmmmmmmm.|.mbvbbvbbbm.|.mmmmmmmmmm.|.mbbvbbbvbm.|.mmmmmmmmmm.|.mm......mm.',
  bazar: '..........v.|.........vvv|..........v.|.......v..v.|......vvv.v.|.r.....v..v.|rrr..j.v..v.|.r..jjjv..v.|.r...j.v..v.|.r...j.v..v.|............|gggggggggggg',
  avance: '.....gggg...|...gg....gg.|..g........g|..g..v...v.g|.g...v...v..|.g.r.v.r.v.g|.g.r.v.r.v.g|..g.r..r..g.|..gg.....g..|.mmggggg....|mmm.........|mm..........',
  recents: '...cccccc...|..cwwwwwwc..|.cwwwbwwwwc.|cwwwwbwwwwwc|cwwwwbwwwwwc|cwwwwbbbbwwc|cwwwwwwwwwwc|cwwwwwwwwwwc|.cwwwwwwwwc.|..cwwwwwwc..|...cccccc...|............',
  variations: '........vvvv|..........vv|.........v.v|........v..v|...v...v....|..v.v.v.....|.v...v......|v...........|rr..........|..rr..rr....|....rr..rr.r|.........rrr',
  guides: '.pppp..pppp.|pwwwwppwwwwp|pwbbwppwbbwp|pwwwwppwwwwp|pwbbwppwbbwp|pwwwwppwwwwp|pwbbwppwbbwp|pwwwwppwwwwp|pwwwwppwwwwp|pppppppppppp|.pppp..pppp.|............',
  forge: '.....r......|....rr.r....|...ror.rr...|...rooror...|..rojjoor...|..rojjjor...|bbbbbbbbbbbb|.bggggggggb.|...bgggb....|...bgggb....|..bbbbbbb...|.bbbbbbbbb..',
  maire: '....ww......|...wwww.....|..wwbwww....|...wwwbww...|....wwww....|bbbbbwwbbbbb|bccccccccccb|bccccccccccb|bccccccccccb|bccccccccccb|bccccccccccb|bbbbbbbbbbbb',
  pnj: '...mmmmmm...|..mmmmmmmm..|..mooooooom.|..ooooooom..|..owboowbo..|..oooooooo..|..ooommooo..|..oooooooo..|...oooooo...|.vvvvvvvvvv.|vvvvvvvvvvvv|vvvvvvvvvvvv',
  inverse: '...j........|..jj........|.jjjjjjjjjj.|jjjjjjjjjjj.|.jjjjjjjjjj.|..jj........|...j....v...|........vv..|.vvvvvvvvvv.|.vvvvvvvvvvv|.vvvvvvvvvv.|........vv..',
  fusion: '.cc......ff.|cccc....ffff|cwcc....fwff|.cccc..ffff.|..cccppfff..|...cppppf...|...cppppf...|....pwpp....|....pppp....|.....pp.....|.....pp.....|............',
  amelioration: '..........cc|.........ccc|........ccc.|.......ccc..|......ccc...|.m...ccc....|.mm.ccc..j..|..mmcc..jjj.|...mm....j..|..mmmm...j..|.mm..mm..j..|mm..........',
  livres: '..........j.|.rrrrrrr.jjj|rrrrrrrr..j.|rwwwwwwr....|rrrrrrrr....|.rrrrrrr....|cccccccc....|cwwwwwwc....|cccccccc....|vvvvvvvv....|vwwwwwwv....|vvvvvvvv....',
  ananke: '.........cc.|.......cccw.|......cccwc.|.....cccwcc.|....cccwcc..|....ccwccc..|...ccwccc...|...cwccc....|...wccc.....|..w.........|.w..........|w...........',
};
const pixels = s => `<svg viewBox="0 0 12 12" aria-hidden="true" shape-rendering="crispEdges">${s.split('|').map((l, y) => [...l].map((c, x) => COULEURS[c] ? `<rect x="${x}" y="${y}" width="1" height="1" fill="${COULEURS[c]}"/>` : '').join('')).join('')}</svg>`;
const icone = n => pixels(ICONES[n]);

// Une carte par méthode : c = réglages affichés, h = utilise l'hôtel des ventes, aide = mode d'emploi, notes = limites.
const METHODES = [
  { id: 'kat', t: 'Kat', d: 'Acheter un familier, le confier à Kat pour monter sa rareté, puis le revendre plus cher.', b: 'Voir les familiers', h: 1, c: ['budget', 'stock', 'niveau', 'achat', 'tri', 'q', 'sus'],
    aide: "Achète le familier et ses ingrédients, confie-le à Kat au Hub, puis revends-le une fois l'amélioration finie.",
    notes: [["Quel niveau de Taming faut-il ?", "Kat ne s'occupe que d'un familier à la fois et demande un niveau de Taming : 5 pour Rare, 10 pour Epic, 20 pour Legendary, 25 pour Mythic."], ["Le niveau du familier change-t-il le prix ?", "Elle retire 0,3 % des coins par niveau du familier. Les points d'expérience sont gardés, mais le niveau affiché peut baisser."]] },
  { id: 'craft', t: 'Craft', d: "Acheter les ingrédients, fabriquer l'objet et le revendre au bazar ou à l'hôtel des ventes.", b: 'Voir les crafts', h: 1, c: ['budget', 'vol', 'stock', 'ou', 'achat', 'vente', 'taxe', 'tri', 'q', 'etages', 'sus'],
    aide: 'Achète les ingrédients listés, assemble-les, puis revends le résultat.', notes: [["Que veut dire « Multi-étapes » ?", "Un ou plusieurs ingrédients coûtent au moins 5 % de moins fabriqués qu'achetés. Clique sur la carte pour voir ce qu'il faut fabriquer d'abord. Tu peux couper ce calcul dans les réglages."], ["Puis-je fabriquer tous ces objets ?", "Vérifie que tu as débloqué la recette : la condition est indiquée quand la base la connaît."]] },
  { id: 'hdv', t: 'Hôtel des ventes', d: 'Repérer une annonce nettement sous les autres exemplaires du même objet et la remettre en vente.', b: 'Voir les annonces', h: 1, c: ['budget', 'stock', 'tri', 'q', 'skins', 'sus'],
    aide: "Compare l'annonce la moins chère à la suivante du même objet. Relis l'hôtel des ventes juste avant d'acheter : ces annonces partent en quelques secondes.",
    notes: [["Comment le prix de revente est-il calculé ?", "La revente est comptée juste sous l'annonce suivante, qui est un prix demandé et pas une vente faite."], ["Comment ouvrir l'annonce en jeu ?", "Copie la commande et colle-la dans le jeu pour ouvrir l'annonce."]] },
  { id: 'composteur', t: 'Composteur', d: 'Transformer des récoltes et du carburant en Compost dans le Garden.', b: 'Calculer mon composteur', c: ['vitesse', 'multi', 'reduction', 'achat', 'vente', 'taxe'],
    aide: 'Indique les niveaux de tes trois améliorations : le calcul choisit la récolte et le carburant les moins chers.',
    notes: [["Que consomme un composteur sans amélioration ?", 'Sans amélioration, un Compost demande 4 000 de matière organique, 2 000 de carburant et 10 minutes.'], ["Qu'est-ce qui n'est pas compté ?", "Le prix des améliorations du composteur n'est pas compté. Une récolte trop peu vendue pour suivre ton rythme est écartée."]] },
  { id: 'bazar', t: 'Bazar', d: "Placer un ordre d'achat, puis remettre l'objet en offre de vente et garder l'écart.", b: 'Voir les écarts', c: ['budget', 'vol', 'taxe', 'tri', 'q', 'sus'],
    aide: "Place un ordre d'achat, attends qu'il se remplisse, puis mets l'objet en offre de vente.", notes: [["Vais-je vraiment gagner autant ?", "Le gain possible suppose que tu captes tout le volume : c'est un plafond, d'autres joueurs visent les mêmes objets."]] },
  { id: 'avance', t: 'Bazar avancé', d: 'Tenir compte de la demande et des offres déjà en file pour estimer la durée réelle du flip.', b: 'Analyser le carnet', c: ['budget', 'vol', 'part', 'duree', 'taxe', 'tri', 'q', 'sus'],
    aide: "Estime le temps pour remplir ton ordre puis vendre, si tu captes la part du marché indiquée. L'outil réduit la quantité pour tenir dans la durée choisie.",
    notes: [["Comment la durée est-elle estimée ?", 'Le temps vient du volume moyen des sept derniers jours. La part captée est une hypothèse : baisse-la si on te surenchérit souvent.'], ["Que veut dire « offres en place » ?", "« Offres en place » dit combien de jours d'achats sont déjà couverts par les vendeurs présents."]] },
  { id: 'recents', t: 'Flips récents', d: "Voir ce que les joueurs viennent d'acheter sous le prix du marché, et l'écart qui restait à prendre.", b: 'Voir les ventes', h: 1, c: ['stock', 'q', 'skins', 'sus'],
    aide: "Ventes déjà conclues sous l'annonce nue la moins chère. Elles montrent quels objets se flippent en ce moment.",
    notes: [["Pourquoi si peu de ventes ?", "L'API publique ne donne que les ventes de la dernière minute. Tant que cette page reste ouverte, elles s'ajoutent ici."]] },
  { id: 'variations', t: 'Plus fortes variations', d: 'Suivre les objets du bazar dont le prix monte ou chute le plus.', b: 'Voir les variations', c: ['ref', 'sens', 'vol', 'q'],
    aide: "Compare le prix actuel, à mi-chemin entre achat et vente immédiats, avec un relevé plus ancien.",
    notes: [["D'où vient l'ancien prix ?", "Hypixel ne fournit pas d'historique. Ce site compare avec ses propres relevés : un toutes les 6 heures est gardé sur ton appareil quand tu ouvres cette page."], ["Faut-il acheter ce qui monte ?", "Une forte hausse peut être une manipulation : regarde le volume avant d'acheter."]] },
  { id: 'guides', t: 'Guides', d: 'Choisir une méthode selon ton budget, compter les taxes et éviter les pièges.', b: 'Lire les guides', c: [], aide: '', notes: [] },
  { id: 'forge', t: 'Forge', d: 'Lancer des objets à la forge des Dwarven Mines et vendre le résultat quelques heures plus tard.', b: 'Voir la forge', h: 1, c: ['budget', 'vol', 'stock', 'slots', 'rapide', 'ou', 'achat', 'vente', 'taxe', 'tri', 'q', 'etages', 'sus'],
    aide: 'Le gain possible est donné par heure, sur tous tes emplacements, si tu relances la forge dès qu\'elle finit.',
    notes: [["Combien d'emplacements ai-je ?", "Tu as 2 emplacements au départ, puis un de plus par niveau de HotM, jusqu'à 7. Quick Forge retire de 10,5 % à 30 % de la durée, Molten Forge du maire Cole 25 %."], ["Puis-je tout forger ?", "Vérifie le niveau de HotM demandé par la recette. Pour un objet vendu à l'hôtel des ventes, un seul exemplaire est compté."]] },
  { id: 'maire', t: 'Maires', d: "Anticiper ce que l'élection en cours peut faire bouger, et surveiller les prix concernés.", b: "Voir l'élection", c: [], aide: 'Le maire change la demande. Voici le vote en cours et des objets à surveiller pour chaque candidat.',
    notes: [["Comment ces objets sont-ils choisis ?", "Les objets à surveiller sont notre lecture des avantages. Sans historique de prix, ce site ne chiffre aucune hausse."], ["Est-ce risqué ?", "Acheter avant une élection est un pari : le vote peut basculer et d'autres joueurs font le même calcul."]] },
  { id: 'pnj', t: 'Vendeurs PNJ', d: "Acheter à prix fixe chez un marchand et revendre au bazar ou à l'hôtel des ventes.", b: 'Voir les marchands', h: 1, c: ['budget', 'vol', 'stock', 'ou', 'achat', 'vente', 'taxe', 'tri', 'q', 'sus'],
    aide: 'Achète chez le PNJ indiqué, puis revends. Le gain possible est donné par jour.',
    notes: [["Y a-t-il une limite d'achat aux PNJ ?", 'La plupart des boutiques limitent à 640 exemplaires par jour. Avec Shopping Spree, du maire Diaz, la limite est dix fois plus haute.'], ["Pourquoi certains objets sont-ils inaccessibles ?", "Certains marchands demandent un niveau ou n'apparaissent que pendant un événement : la base ne le précise pas."]] },
  { id: 'inverse', t: 'Revente aux PNJ', d: 'Acheter aux joueurs sous le prix fixe des marchands et tout leur revendre, sans taxe.', b: 'Voir les objets', h: 1, c: ['budget', 'vol', 'achat', 'tri', 'q', 'sus'],
    aide: "Achète, puis vends à n'importe quel marchand. Le gain possible est donné par jour.",
    notes: [["Y a-t-il une limite de vente aux PNJ ?", 'Les PNJ achètent au plus 500 M de coins par jour et par joueur.'], ["Que vérifier avant de vendre ?", 'Un objet vendu à un PNJ ne remonte pas : vérifie le prix affiché en jeu sur un exemplaire avant de tout vendre.']] },
  { id: 'fusion', t: "Fusion d'éclats", d: "Combiner deux éclats d'attribut sur Galatea pour en obtenir un autre qui vaut plus.", b: 'Voir les fusions', c: ['budget', 'vol', 'achat', 'vente', 'taxe', 'tri', 'q', 'sus'],
    aide: 'Achète les deux éclats, passe-les à la Fusion Machine de Tangleburg et choisis le résultat indiqué.',
    notes: [["Pourquoi certaines fusions manquent-elles ?", 'La machine montre au plus trois résultats. Quand les règles connues ne permettent pas de savoir lesquels, la fusion est écartée.'], ["Que vérifier avant d'acheter ?", "Vérifie que le résultat s'affiche avant d'acheter en quantité. Pure Reptile, qui peut doubler le gain, n'est pas compté."]] },
  { id: 'amelioration', t: "Amélioration d'objets", d: "Ajouter livres, livres de patate ou recombobulator à un objet pour qu'il vaille plus que son coût.", b: 'Voir les améliorations', h: 1, c: ['budget', 'stock', 'achat', 'tri', 'q', 'sus'],
    aide: "Achète l'objet nu, applique les améliorations listées, puis vends-le juste sous l'annonce équivalente la moins chère.",
    notes: [["Le prix de revente est-il sûr ?", "Le prix de revente est demandé par un vendeur : rien ne prouve qu'un acheteur le paiera. Un objet amélioré se vend souvent moins que la somme de ses améliorations."], ["Quelles améliorations sont comptées ?", 'Étoiles, gemmes, parchemins et reforges ne sont pas pris en compte.']] },
  { id: 'livres', t: 'Livres enchantés', d: "Combiner des livres identiques à l'enclume pour vendre le niveau supérieur.", b: 'Voir les livres', c: ['budget', 'vol', 'achat', 'vente', 'taxe', 'tri', 'q', 'sus'],
    aide: "Achète les livres, combine-les deux par deux à l'enclume, puis vends le résultat.",
    notes: [["Jusqu'à quel niveau peut-on combiner ?", "Limité aux niveaux de la table d'enchantement et aux enchantements ultimes jusqu'au niveau V. Au-delà, les livres ne se combinent pas."]] },
  { id: 'ananke', t: 'Ananke Feather', d: 'Trouver la récompense qui rentabilise le mieux tes plumes sur la jauge RNG.', b: 'Comparer les récompenses', h: 1, c: ['vente', 'taxe', 'q'],
    aide: "Une plume ajoute 150 000 points à la jauge de la table d'expérimentation, la seule où elle fonctionne. Une fois la jauge pleine, la récompense choisie est garantie.",
    notes: [["Les plumes suffisent-elles ?", 'Il faut encore terminer un Superpairs pour recevoir la récompense. Les points gagnés en jouant réduisent le nombre de plumes.']] },
];

// Questions communes aux méthodes qui donnent une liste d'objets.
const COMMUNES = [
  ["Comment le gain est-il calculé ?", "Prix de revente, moins la taxe du bazar ou les frais de l'hôtel des ventes, moins tout ce que tu achètes. La marge compare ce gain au coût."],
  ["Qu'est-ce que le volume ?", "Au bazar : combien d'exemplaires s'échangent par heure, en moyenne sur sept jours. À l'hôtel des ventes, Hypixel ne donne pas cette information : la carte indique combien d'exemplaires sont en vente en ce moment."],
  ["Pourquoi pas de prix médian ?", "Il faut un historique des ventes, qu'Hypixel ne fournit pas et que ce site n'enregistre pas encore. À la place, la revente reprend l'annonce sans amélioration la moins chère, qui est un prix demandé. Si un craft demande plusieurs exemplaires achetés à l'hôtel des ventes, tous sont comptés au prix du moins cher : le coût réel sera un peu plus haut."],
];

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
};
const GUIDES = `<div class="guide">
<h2>Par où commencer</h2><table class="stack"><thead><tr><th>Budget</th><th>Méthodes</th><th>Pourquoi</th></tr></thead><tbody>
<tr><td><b>Moins de 1 M</b></td><td><a href="#pnj">Vendeurs PNJ</a>, <a href="#inverse">Revente aux PNJ</a></td><td>Un des deux prix est fixe, donc peu de surprises.</td></tr>
<tr><td><b>De 1 M à 20 M</b></td><td><a href="#bazar">Bazar</a>, <a href="#livres">Livres</a>, <a href="#craft">Craft</a></td><td>Beaucoup d'échanges : tu récupères vite ton argent.</td></tr>
<tr><td><b>De 20 M à 200 M</b></td><td><a href="#kat">Kat</a>, <a href="#forge">Forge</a>, <a href="#fusion">Fusion</a></td><td>L'argent est bloqué des heures ou des jours, mais la concurrence est moindre.</td></tr>
<tr><td><b>Au-delà</b></td><td><a href="#hdv">Hôtel des ventes</a>, <a href="#amelioration">Amélioration</a></td><td>Gros gains à l'unité, revente lente et incertaine.</td></tr></tbody></table>
<h2>Compter les taxes</h2><p>Au bazar, 1,25 % du montant part à la vente, ou 1 % avec Bazaar Flipper au maximum.</p>
<p>À l'hôtel des ventes, une annonce à achat immédiat coûte 1 % sous 10 M, 2 % jusqu'à 100 M et 2,5 % au-dessus, même si elle ne se vend pas. Au-dessus de 1 M, 1 % de plus part à l'encaissement. Les outils retirent tout cela, sauf le petit supplément lié à la durée de l'annonce.</p>
<h2>Placer un ordre au bazar</h2><ul><li>Surenchéris de 0,1 coin sur le meilleur ordre : tu passes devant tout le monde.</li><li>Reviens voir : si quelqu'un est passé devant, annule et replace.</li><li>Répartis ton budget sur plusieurs objets : un seul ordre qui ne se remplit pas bloque tout.</li></ul>
<h2>Éviter les pièges</h2><ul><li><b>Marge énorme, volume minuscule.</b> Un joueur a pu gonfler le prix. Ces lignes sont masquées tant que tu ne les demandes pas.</li><li><b>Un seul exemplaire en vente.</b> Son prix ne prouve rien. Garde au moins trois exemplaires dans le réglage.</li><li><b>Skins et teintures.</b> L'écart paraît grand, mais la revente peut prendre des semaines.</li><li><b>Tout miser.</b> Garde de quoi absorber une baisse.</li></ul></div>`;

// Avantages des maires, avec nos mots. Un avantage absent d'ici s'affiche avec le texte du jeu.
const AVANTAGES = {
  'SLASHED Pricing': 'quêtes de slayer à moitié prix', 'Slayer XP Buff': "25 % d'XP de slayer en plus", Pathfinder: '+20 de Magic Find, doublé sur les boss de slayer',
  Prospection: 'minions de minage 25 % plus rapides', 'Mining XP Buff': '+60 de Mining Wisdom sur les îles publiques', 'Mining Fiesta': 'fêtes du minage, avec Refined Mineral et Glossy Gemstone', 'Molten Forge': 'forge 25 % plus rapide',
  "Huntress' Intuition": '+10 de Tracking', 'Mythological Ritual': 'vend le Griffin, qui permet de trouver les créatures mythologiques', 'Pet XP Buff': "les familiers gagnent plus d'XP", 'Sharing is Caring': 'plus de familiers en Exp Share',
  'Long Term Investment': "le ministre revient avec tous ses avantages à l'élection suivante", 'Volume Trading': "deux fois plus d'objets aux enchères de Shen", 'Stock Exchange': 'enchères de Stock of Stonks', 'Shopping Spree': "limite d'achat quotidienne aux PNJ multipliée par 10",
  'Sweet Benevolence': '30 % de bonbons et de cadeaux en plus pendant les événements', 'Extra Event': "un événement de plus dans l'année", 'A Time for Giving': 'Party Chests et Party Gifts à récolter',
  'Grand Feast': "Harvest Feast prolongé toute l'année SkyBlock, et Grand Bakery ouverte pour échanger des Kernels", 'Double Trouble': '+0,1 de Double Hook Chance par point de Sea Creature Chance',
  Marauder: 'coffres de donjon 20 % moins chers', EZPZ: '10 points de score de donjon en plus', Benediction: 'bénédictions de donjon 25 % plus fortes', 'QUAD TAXES!!!': 'taxes multipliées par quatre',
};
const SURVEILLER = {
  Aatrox: ['REVENANT_FLESH', 'TARANTULA_WEB', 'WOLF_TOOTH', 'NULL_SPHERE', 'DERELICT_ASHE'], Cole: ['REFINED_MINERAL', 'GLOSSY_GEMSTONE', 'REFINED_TITANIUM', 'REFINED_MITHRIL', 'ENCHANTED_DIAMOND'],
  Diana: ['ANCIENT_CLAW', 'GRIFFIN_FEATHER', 'DAEDALUS_STICK', 'BRAIDED_GRIFFIN_FEATHER', 'GRIFFIN_UPGRADE_STONE_LEGENDARY'], Diaz: ['STOCK_OF_STONKS'], Foxy: ['GREEN_CANDY', 'PURPLE_CANDY', 'WHITE_GIFT', 'RED_GIFT', 'PARTY_GIFT'],
  Marina: ['SHARK_FIN', 'ENCHANTED_SHARK_FIN', 'BLUE_SHARK_TOOTH', 'GREAT_WHITE_SHARK_TOOTH'], Paul: ['RECOMBOBULATOR_3000', 'FUMING_POTATO_BOOK', 'KISMET_FEATHER', 'DUNGEON_CHEST_KEY'], Finnegan: ['COMPOST', 'ENCHANTED_HAY_BALE', 'FERMENTO', 'MUTANT_NETHER_STALK'],
};
