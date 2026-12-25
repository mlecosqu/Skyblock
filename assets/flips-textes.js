// Textes, icônes et guides de la page Flips. Dessins originaux de 12 x 12 pixels : chaque lettre est une couleur de COULEURS (assets/objets.js).
const ICONES = {
  budget: '....mmmm....|...mjjjjm...|....mmmm....|...mmmmmm...|..mmmmmmmm..|.mmmjjjjmmm.|.mmjjmmjjmm.|.mmjjmmmmmm.|.mmjjmmjjmm.|.mmmjjjjmmm.|..mmmmmmmm..|...mmmmmm...',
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
const icone = n => pixels(ICONES[n]);

// Une carte par méthode : c = réglages affichés, h = utilise l'hôtel des ventes, aide = mode d'emploi, notes = limites.
const METHODES = [
  { id: 'budget', t: 'Selon ton budget', d: 'Donner tes coins et ton temps : la page classe les flips de huit méthodes et répartit ta mise.', b: 'Trouver mes flips', h: 1, c: ['budget', 'horizon', 'part', 'niveau', 'slots', 'rapide', 'achat', 'vente', 'taxe', 'etages', 'col'],
    aide: 'Indique ce que tu peux miser et combien de temps tes coins peuvent rester bloqués.',
    notes: [["Pourquoi le gain est-il plus bas que dans les autres outils ?", "Ici, tout est compté avec prudence. Au bazar, la revente est prise à mi-chemin entre achat et vente immédiats, car d'autres vendeurs baissent leur prix avant toi. À l'hôtel des ventes, c'est le plus bas entre l'annonce la moins chère et la médiane des ventes conclues."], ["Quels flips sont écartés ?", "Ceux jugés risqués, ceux dont le prix d'achat immédiat dépasse une fois et demie le prix de vente immédiate, et les objets de l'hôtel des ventes dont on connaît moins de quatre ventes. L'amélioration d'objets et les annonces en direct n'y sont pas : leur revente est trop incertaine pour être classée."], ["Comment la durée est-elle estimée ?", "Avec le volume moyen des sept derniers jours et la part du marché que tu captes, 20 % au départ. Un seul cycle est compté : achat, attente éventuelle, revente."], ["Comment la mise est-elle répartie ?", "40 % au plus sur un seul flip, cinq flips au plus, jamais deux fois le même ingrédient. Ces limites sont notre choix, et la recherche est rapide, pas exhaustive."], ["Puis-je tout faire ?", "Pas forcément : certaines recettes et boutiques demandent un niveau. Ouvre le détail pour voir la condition, et décoche les méthodes que tu n'as pas débloquées."]] },
  { id: 'kat', t: 'Kat', d: 'Acheter un familier, le confier à Kat pour monter sa rareté, puis le revendre plus cher.', b: 'Voir les familiers', h: 1, c: ['budget', 'stock', 'niveau', 'achat', 'tri', 'q', 'sus'],
    aide: "Achète le familier et ses ingrédients, confie-le à Kat au Hub, puis revends-le une fois l'amélioration finie.",
    notes: [["Quel niveau de Taming faut-il ?", "Kat ne s'occupe que d'un familier à la fois et demande un niveau de Taming : 5 pour Rare, 10 pour Epic, 20 pour Legendary, 25 pour Mythic."], ["Le niveau du familier change-t-il le prix ?", "Elle retire 0,3 % des coins par niveau du familier. Les points d'expérience sont gardés, mais le niveau affiché peut baisser."]] },
  { id: 'craft', t: 'Craft', d: "Acheter les ingrédients, fabriquer l'objet et le revendre au bazar ou à l'hôtel des ventes.", b: 'Voir les crafts', h: 1, c: ['budget', 'vol', 'stock', 'ou', 'achat', 'vente', 'taxe', 'tri', 'q', 'etages', 'sus'],
    aide: 'Achète les ingrédients listés, assemble-les, puis revends le résultat.', notes: [["Que veut dire « Multi-étapes » ?", "Un ou plusieurs ingrédients reviennent au moins 1 % moins cher fabriqués qu'achetés. Clique sur la carte pour voir chaque étape, et choisir toi-même ce que tu achètes ou fabriques."], ["Puis-je fabriquer tous ces objets ?", "Vérifie que tu as débloqué la recette : la condition est indiquée quand la base la connaît."]] },
  { id: 'hdv', t: 'Hôtel des ventes', d: 'Repérer une annonce nettement sous les autres exemplaires du même objet et la remettre en vente.', b: 'Voir les annonces', c: [],
    aide: "Chaque minute, les nouvelles annonces sont comparées au prix du marché. Celles qui sont en dessous s'ajoutent ici.",
    notes: [] },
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
  { id: 'maire', t: 'Maires', d: "Anticiper ce que l'élection en cours peut faire bouger, et surveiller les prix concernés.", b: "Voir l'élection", c: [], aide: "Le maire en poste, le vote en cours, les dates à retenir et les objets dont le prix peut bouger.",
    notes: [] },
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
  ["Le prix change-t-il si j'achète beaucoup ?", "Oui, et c'est compté : en achat immédiat, le calcul descend dans le carnet du bazar, donc le prix moyen monte avec la quantité. Hypixel ne montre que les 30 premiers niveaux ; au-delà, le dernier prix visible est repris et la fenêtre le signale."],
  ["Comment le gain est-il calculé ?", "Prix de revente, moins la taxe du bazar ou les frais de l'hôtel des ventes, moins tout ce que tu achètes. La marge compare ce gain au coût."],
  ["Qu'est-ce que le volume ?", "Au bazar : combien d'exemplaires s'échangent par heure, en moyenne sur sept jours. À l'hôtel des ventes, Hypixel ne donne pas cette information : la carte indique combien d'exemplaires sont en vente en ce moment."],
  ["Comment la fiabilité est-elle jugée ?", "Au bazar : le volume, l'écart entre achat et vente, les offres déjà en place et la variation depuis le dernier relevé. À l'hôtel des ventes : les ventes conclues que le site a vues et le nombre d'annonces. Les seuils sont notre choix. « Fiable » veut dire qu'aucun signal d'alerte n'a été trouvé, pas que le gain est garanti."],
  ["Pourquoi pas de prix médian ?", "Le site n'enregistre qu'une partie des ventes, environ 20 %, depuis le 25 décembre 2026. Quand au moins quatre ventes d'un objet sont connues, leur médiane sert à juger la fiabilité du flip, et la carte te prévient si le prix en est loin. La revente affichée reprend l'annonce sans amélioration la moins chère, qui est un prix demandé. Si un craft demande plusieurs exemplaires achetés à l'hôtel des ventes, tous sont comptés au prix du moins cher : le coût réel sera un peu plus haut."],
];

const GUIDES = `<div class="guide">
<h2 id="g-budget" tabindex="-1">Par où commencer</h2><p>Le plus simple : <a href="#budget">donne ton budget</a>, la page classe les flips du moment. Sinon, voici par quelles méthodes commencer.</p><table class="stack"><thead><tr><th>Budget</th><th>Méthodes</th><th>Pourquoi</th></tr></thead><tbody>
<tr><td><b>Moins de 1 M</b></td><td><a href="#pnj">Vendeurs PNJ</a>, <a href="#inverse">Revente aux PNJ</a></td><td>Un des deux prix est fixe, donc peu de surprises.</td></tr>
<tr><td><b>De 1 M à 20 M</b></td><td><a href="#bazar">Bazar</a>, <a href="#livres">Livres</a>, <a href="#craft">Craft</a></td><td>Beaucoup d'échanges : tu récupères vite ton argent.</td></tr>
<tr><td><b>De 20 M à 200 M</b></td><td><a href="#kat">Kat</a>, <a href="#forge">Forge</a>, <a href="#fusion">Fusion</a></td><td>L'argent est bloqué des heures ou des jours, mais la concurrence est moindre.</td></tr>
<tr><td><b>Au-delà</b></td><td><a href="#hdv">Hôtel des ventes</a>, <a href="#amelioration">Amélioration</a></td><td>Gros gains à l'unité, revente lente et incertaine.</td></tr></tbody></table>
<h2 id="g-taxes" tabindex="-1">Compter les taxes</h2><p>Au bazar, 1,25 % du montant part à la vente, ou 1 % avec Bazaar Flipper au maximum.</p>
<p>À l'hôtel des ventes, une annonce à achat immédiat coûte 1 % sous 10 M, 2 % jusqu'à 100 M et 2,5 % au-dessus, même si elle ne se vend pas. Au-dessus de 1 M, 1 % de plus part à l'encaissement. Les outils retirent tout cela, sauf le petit supplément lié à la durée de l'annonce.</p>
<h2 id="g-objet" tabindex="-1">Trouver un bon objet</h2><ol><li>Règle ton budget et un gain minimum qui vaut ton temps.</li><li>Monte le volume minimum : mieux vaut un petit gain qui se répète qu'un gros qui ne se vend pas.</li><li>Ouvre la page de l'objet et regarde sa courbe. Un prix qui vient de bondir peut retomber avant ta revente.</li><li>Commence par un seul exemplaire, puis augmente si la vente s'est bien passée.</li></ol>
<h2 id="g-ordre" tabindex="-1">Placer un ordre au bazar</h2><ul><li>Surenchéris de 0,1 coin sur le meilleur ordre : tu passes devant tout le monde.</li><li>Reviens voir : si quelqu'un est passé devant, annule et replace.</li><li>Répartis ton budget sur plusieurs objets : un seul ordre qui ne se remplit pas bloque tout.</li></ul>
<h2 id="g-pieges" tabindex="-1">Éviter les pièges</h2><ul><li><b>Marge énorme, volume minuscule.</b> Un joueur a pu gonfler le prix. Ces lignes sont masquées tant que tu ne les demandes pas.</li><li><b>Un seul exemplaire en vente.</b> Son prix ne prouve rien. Garde au moins trois exemplaires dans le réglage.</li><li><b>Skins et teintures.</b> L'écart paraît grand, mais la revente peut prendre des semaines.</li><li><b>Tout miser.</b> Garde de quoi absorber une baisse.</li></ul>
<h2 id="g-gains" tabindex="-1">Suivre tes gains</h2><p>Note pour chaque flip le prix payé, le prix reçu après taxes et le temps écoulé. Au bout d'une dizaine de flips, divise le gain par la durée : tu sauras quelle méthode te rapporte vraiment. Le site ne voit pas tes achats en jeu, il ne peut donc pas le faire à ta place.</p></div>`;

// Conseils sous la grille des méthodes.
const HUB_CONSEILS = `<p>Certaines méthodes vont vite, comme le bazar. D'autres bloquent ton argent plus longtemps, mais rapportent plus à chaque vente. Voici comment t'y retrouver.</p>
<h2>Quelle méthode choisir ?</h2><ul>
<li><b>Tu ne sais pas par où commencer :</b> <a href="#budget">Selon ton budget</a>.</li>
<li><b>Simple et à répéter, avec un petit budget :</b> <a href="#bazar">Bazar</a>, <a href="#pnj">Vendeurs PNJ</a>, <a href="#inverse">Revente aux PNJ</a>.</li>
<li><b>Transformer pour revendre plus cher :</b> <a href="#craft">Craft</a>, <a href="#livres">Livres enchantés</a>, <a href="#forge">Forge</a>, <a href="#fusion">Fusion d'éclats</a>, <a href="#composteur">Composteur</a>.</li>
<li><b>Tu connais bien les objets et tu peux attendre :</b> <a href="#hdv">Hôtel des ventes</a>, <a href="#amelioration">Amélioration d'objets</a>, <a href="#kat">Kat</a>.</li>
<li><b>Observer le marché avant d'acheter :</b> <a href="#variations">Plus fortes variations</a>, <a href="#recents">Flips récents</a>, <a href="#maire">Maires</a>, <a href="objet.html">Prix d'un objet</a>.</li></ul>
<h2>Quatre chiffres à comparer</h2><ul>
<li><b>La marge :</b> ce qui te reste après les taxes, même si tu dois baisser un peu ton prix.</li>
<li><b>Le volume :</b> si peu de joueurs achètent l'objet, tu risques de le garder longtemps.</li>
<li><b>Le gain par heure :</b> un petit gain en dix minutes peut battre un gros gain en deux jours.</li>
<li><b>La tendance :</b> un prix stable est plus sûr qu'un prix poussé par un événement ou un maire.</li></ul>
<h2>Pour aller plus loin</h2><ul>
<li><a href="#guides/budget">Par où commencer</a> : les méthodes selon ton budget.</li>
<li><a href="#guides/objet">Trouver un bon objet</a> : les réglages à utiliser, dans l'ordre.</li>
<li><a href="#guides/taxes">Compter les taxes</a> : au bazar et à l'hôtel des ventes.</li>
<li><a href="#guides/pieges">Éviter les pièges</a> : marges trop belles et prix manipulés.</li>
<li><a href="#guides/gains">Suivre tes gains</a> : savoir ce qui marche vraiment pour toi.</li></ul>`;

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
// Effet attendu d'un avantage sur des prix : [sens, raison, objets]. C'est notre lecture, pas une mesure. -1 = plus d'offre, 1 = plus de demande.
const EFFETS = {
  'SLASHED Pricing': [-1, 'Des quêtes moins chères : plus de boss tués, donc plus de matériaux de slayer à vendre.', ['REVENANT_FLESH', 'TARANTULA_WEB', 'WOLF_TOOTH', 'NULL_SPHERE', 'DERELICT_ASHE']],
  'Slayer XP Buff': [-1, 'Les joueurs font plus de slayers, donc vendent plus de matériaux.', ['REVENANT_FLESH', 'TARANTULA_WEB', 'WOLF_TOOTH', 'NULL_SPHERE', 'DERELICT_ASHE']],
  'Mining XP Buff': [-1, 'Plus de joueurs minent, donc plus de minerais arrivent au bazar.', ['ENCHANTED_DIAMOND', 'ENCHANTED_MITHRIL', 'ENCHANTED_TITANIUM']],
  'Mining Fiesta': [-1, 'Ces matériaux tombent pendant les fêtes du minage.', ['REFINED_MINERAL', 'GLOSSY_GEMSTONE']],
  'Molten Forge': [-1, 'La forge va plus vite, donc plus de pièces forgées sont mises en vente.', ['REFINED_TITANIUM', 'REFINED_MITHRIL']],
  'Mythological Ritual': [-1, 'Les créatures mythologiques donnent ces matériaux pendant le mandat.', ['ANCIENT_CLAW', 'ENCHANTED_ANCIENT_CLAW', 'GRIFFIN_FEATHER', 'DAEDALUS_STICK', 'BRAIDED_GRIFFIN_FEATHER']],
  'Stock Exchange': [-1, 'Les enchères distribuent cet objet.', ['STOCK_OF_STONKS']],
  'Sweet Benevolence': [-1, 'Les événements donnent plus de bonbons et de cadeaux.', ['GREEN_CANDY', 'PURPLE_CANDY', 'WHITE_GIFT', 'RED_GIFT']],
  'A Time for Giving': [-1, "Les Party Gifts se récoltent pendant le Spooky Festival et à l'atelier de Jerry.", ['PARTY_GIFT', 'GREEN_CANDY', 'PURPLE_CANDY']],
  'Fishing Festival': [-1, 'Des requins apparaissent plus souvent, donc leurs matériaux aussi.', ['SHARK_FIN', 'ENCHANTED_SHARK_FIN', 'BLUE_SHARK_TOOTH', 'GREAT_WHITE_SHARK_TOOTH']],
  'Double Trouble': [-1, 'Plus de créatures pêchées, donc plus de leurs matériaux à vendre.', ['SHARK_FIN', 'ENCHANTED_SHARK_FIN', 'BLUE_SHARK_TOOTH', 'GREAT_WHITE_SHARK_TOOTH']],
  'Grand Feast': [-1, "Plus de joueurs cultivent pendant toute l'année, donc plus de récoltes à vendre.", ['ENCHANTED_HAY_BALE', 'MUTANT_NETHER_STALK', 'FERMENTO', 'COMPOST']],
  Marauder: [-1, 'Les coffres de donjon coûtent moins cher à ouvrir, donc ces récompenses sont plus souvent prises.', ['RECOMBOBULATOR_3000', 'FUMING_POTATO_BOOK']],
  EZPZ: [1, 'Plus de joueurs font des donjons et utilisent ces objets sur les coffres.', ['KISMET_FEATHER', 'DUNGEON_CHEST_KEY']],
};
const MAIRE_QUESTIONS = [
  ["Comment gagner avec les maires ?", "Un maire change ce que les joueurs font pendant environ cinq jours réels. S'il fait produire plus d'un objet, son prix a tendance à baisser pendant le mandat puis à remonter après : on achète vers la fin et on garde. S'il en fait consommer plus, on achète avant l'élection."],
  ["D'où viennent les tendances affichées ?", "La flèche « baisse probable » ou « hausse probable » est notre lecture des avantages, pas une mesure. Quand le site aura suivi un mandat complet du même maire, la variation réellement constatée s'affichera à la place. Le suivi des prix a commencé le 25 décembre 2026."],
  ["Le candidat en tête va-t-il gagner ?", "Pas forcément. Les votes affichés viennent d'Hypixel et peuvent encore bouger jusqu'à la fermeture. Sous 10 points d'écart, la page indique que rien n'est joué."],
  ["Qui devient ministre ?", "Le candidat arrivé deuxième, avec un seul de ses avantages."],
  ["Comment limiter le risque ?", "Achète petit, étale tes achats et regarde le volume : beaucoup de joueurs font le même pari, et le prix peut avoir déjà bougé avant la fin du vote."],
];

// Hôtel des ventes : questions et conseils sous l'outil.
const HDV_QUESTIONS = [
  ["Comment les bonnes affaires sont-elles trouvées ?", "Chaque nouvelle annonce est comparée à deux prix : la médiane des ventes conclues d'exemplaires semblables, et l'annonce la moins chère du même objet. Par défaut, l'outil retient le plus bas des deux. Le gain est donné après les frais de l'hôtel des ventes."],
  ["Qu'est-ce qu'un exemplaire semblable ?", "Même objet, mêmes étoiles, recombobulator, livres de patate, enchantements ultimes ou de niveau 6 et plus, gemmes Flawless et Perfect, skin et teinture. Pour un familier : même tranche de niveau et même objet tenu. La reforge, les runes et les enchantements courants ne sont pas comptés : vérifie-les."],
  ["Est-ce fiable ?", "C'est une estimation. Elle dépend du nombre de ventes connues, affiché sur chaque carte : à moins de dix ventes, méfie-toi. Clique sur « Comparer aux ventes conclues » pour voir les ventes utilisées."],
  ["Pourquoi l'annonce est-elle déjà vendue ?", "Hypixel ne renouvelle ses données que toutes les minutes environ, donc une annonce arrive ici avec une à deux minutes de retard. Les meilleures partent souvent avant. L'étiquette « Vendu » apparaît quand la vente a été vue."],
  ["Faut-il payer ou se connecter ?", "Non. Tout est gratuit et tous les réglages sont ouverts. Rien n'est caché ni retardé."],
  ["Que veulent dire les étiquettes ?", "« BIN » : achat immédiat au prix affiché. « Enchère » : prix de départ, d'autres joueurs peuvent surenchérir. « Médiane » : la revente vient des ventes conclues. « Annonce » : elle vient de l'annonce la moins chère, donc d'un prix demandé."],
  ["Comment le volume est-il compté ?", "Hypixel ne montre que les ventes de la dernière minute. L'outil en relève une partie et en déduit un nombre par jour : c'est un ordre de grandeur."],
  ["Faut-il acheter un objet peu vendu ?", "Évite si tu débutes. L'argent peut rester bloqué plusieurs jours, et un prix fondé sur peu de ventes se trompe plus souvent."],
];
const HDV_CONSEILS = `<h2>Quand choisir l'hôtel des ventes</h2><ul><li>Tu vises de plus gros gains par objet : équipement, familiers, objets améliorés.</li><li>Tu acceptes de garder un objet quelques heures ou quelques jours.</li><li>Tu sais reconnaître une amélioration qui se paie.</li></ul>
<h2>Une bonne affaire</h2><ul><li>L'objet se vend plusieurs fois par jour.</li><li>Plusieurs ventes récentes confirment le prix de revente.</li><li>L'écart reste intéressant si tu dois baisser ton prix de 5 %.</li></ul>
<h2>Éviter les pièges</h2><p>Un joueur peut mettre plusieurs annonces très chères pour faire croire qu'un objet vaut plus. Regarde les ventes conclues, pas seulement les annonces. Si tu ne vois pas qui achèterait l'objet à ce prix, passe à la suivante.</p>
<h2>Outils liés</h2><ul><li><a href="#recents">Flips récents</a> : ce que les joueurs viennent d'acheter sous le marché.</li><li><a href="#amelioration">Amélioration</a> : ajouter toi-même les améliorations qui rapportent.</li><li><a href="#guides">Guides</a> : choisir une méthode selon ton budget.</li><li><a href="objet.html">Prix d'un objet</a> : son évolution.</li></ul>`;
