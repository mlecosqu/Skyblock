# Projet : Carnet SkyBlock

Répondre en français. Site d'outils pour les joueurs d'Hypixel SkyBlock. Le projet est reparti de zéro le 25 décembre 2026 à la demande de Moran ; l'ancien « mélangeur de stuff mage » reste dans l'historique Git (commit `ef6a071`). « Carnet SkyBlock » est un nom provisoire.

## Vision de Moran

Un site complet pour aider dans le gameplay : carte des fairy souls, explication de toutes les quêtes, calculateurs de flips en direct (bazar, craft, etc.), compos de stuff selon niveau de combat, donjon, étage et budget, meilleur stuff de métier selon le niveau, coût d'un minion jusqu'au niveau 11. Objectif d'origine : revenus complémentaires.

## Fichiers

- Une page HTML par outil, sans étape de construction. Scripts classiques (pas de modules) pour que l'ouverture en `file://` marche.
- `assets/calc.js` : calculs purs, testés. `assets/commun.js` : en-tête, pied, formats, `localStorage` (clés `carnet.*`, ne pas les renommer), prix en direct.
- Menu à gauche à partir de 1 100 px (`--menu`), derrière un bouton « Menu » en dessous : demande de Moran, d'après SkyCofl. Seulement des pages qui existent. Liste dans `commun.js`.
- `data/*.js` : générés par `scripts/importer.py`, ne pas modifier à la main. `prix.js` est un relevé de secours, affiché avec sa date si l'API ne répond pas.
- `data/reperes.js` : rédigé à la main, relie chaque tâche à ses lieux, PNJ et objets. `data/objets.js` est généré à partir de ces objets (vendeurs, recettes, Kat) : relancer l'importateur après un ajout.
- `data/quetes.js`, `chapitres.js`, `rift.js` : rédigés à la main, à modifier directement. Ne jamais changer un `id` ni un nom de tâche : la progression des joueurs en dépend. `data/pnj.js` est généré.
- `data/iles.js` : géographie des 16 îles (contours, zones, rivières, routes, monuments, noms), en coordonnées du jeu, simplifiée à la main. À modifier directement. Coordonnées calées sur SkyHanni-REPO, vues de dessus du wiki regardées comme modèle seulement (« <île> (Top View).png »).
- `assets/terrain.js` : peint ces îles en pixel art sur canevas. `B` = biomes (couleurs, décor), `D` = dessins. Arbres et petits décors placés librement, la page le dit.
- `data/zones.js` : généré par `scripts/zones.py <skyhanni-repo>` après l'importateur : zone de chaque fairy soul (188 sur 277), portails et warps à jour. SkyHanni l'emporte sur NEU ; `/warp jungle` et `/warp howl` retirés (à plus de 15 blocs de tout chemin connu).
- `assets/carte3d.js` : vue 3D de la carte (WebGL 2, sans bibliothèque), par défaut ; repli sur le plan 2D sans WebGL. Les marqueurs restent en SVG par-dessus.
  Rendu « réaliste » demandé par Moran : soleil et ombres portées, matières dans le shader (numéros en tête de `FS`), ombres de contact, brume ; lumière de chaque île dans `AIR`. Sur cette carte, ne pas suivre le thème du site. Demande de Moran : de vrais cubes Minecraft. Terrain et modèles sont en cubes de 1 bloc (2 sur Crimson Isle), faces fusionnées (`fusionner`, `modele`), textures 16 x 16 originales dessinées par `peindreBlocs`. Ce n'est pas la carte exacte du jeu : aucune donnée de monde d'Hypixel n'est utilisée (elle leur appartient ; à revoir s'ils donnent leur accord). Au choix d'une fairy soul, les autres points sont masqués. `charger(île, passage)` ouvre le terrain en tranchée autour d'un passage souterrain ; `photo()` dessine l'image d'une fairy soul (ce n'est pas une capture du jeu).
- `data/chemins.js` : généré par `scripts/chemins.py <skyhanni-repo>` après `zones.py` : chemin vers chaque fairy soul depuis le warp le plus proche, puis depuis le warp principal. `Calc.etapes` le découpe en consignes.
- `assets/modeles3d.js` : modèles 3D en blocs (`M`, dimensions réelles en blocs, façade au sud), décor semé par biome (`DECOR`), roches des falaises (`ROCHE`), sols (`SOL`). Dessins originaux d'après les captures du wiki, regardées comme modèle seulement. Indépendants des dessins 2D de `terrain.js`.
- `data/lieux.js` : rédigé à la main, monuments de la carte 3D (modèle, x, z, quart de tour, échelle, hauteur du sol). Dans une grotte, toujours donner la hauteur, sinon le monument se pose sur l'étage du haut. Un test vérifie que chaque modèle existe.
- `data/relief.js` : généré par `scripts/relief.py <skyhanni-repo>`, à relancer après un changement de contour dans `iles.js`. Hauteurs déduites des chemins (entre deux chemins, c'est une estimation). Grottes et The End (`GROTTES`) : sols à étages au lieu d'un relief.
- `flips.html` : grille de 17 cartes, une adresse par méthode (`#kat`), organisation reprise du « Flipping Hub » de SkyCofl à la demande de Moran, avec nos textes et icônes. `assets/flips-textes.js` : textes, icônes, guides, maires (à la main). `assets/flips.js` : affichage. Chaque outil reprend la structure des pages de SkyCofl (demande de Moran) : questions dépliables, filtres, grille de cartes à lignes « libellé, valeur », détail au clic dans une fenêtre. Couleur du nom = rareté (`F.rangs`), icône originale par catégorie (`F.cats`, `OBJETS`). Rien n'est réservé à des abonnés. Calculs dans `calc.js`. Pas de carte « proposer une méthode » : rien ne reçoit les messages.
- `data/flips.js` : généré par `scripts/flips.py <neu>`, après l'importateur. `scripts/faits-wiki.json` : faits relevés à la main sur le wiki. Ne pas faire interroger le wiki par un script (contrôle anti-robots), ni lire ses pages `User:` (exclues par robots.txt).
- `assets/hdv.js` : lecture de l'hôtel des ventes, commune au navigateur et à `node scripts/hdv.js [minutes]`, qui écrit `data/hdv.js` (relevé daté). Une lecture complète pèse environ 60 Mo : jamais lancée sans clic.
- Fenêtre d'un craft (`flips.html#craft/ID`) et page d'objet (`objet.html#ID`) : structure des pages de SkyCofl, à la demande de Moran. `Calc.arbre` donne l'arbre des étapes et la liste d'achats, `Calc.comparer` les façons d'obtenir un objet. `assets/objets.js` : nom, rareté et icône d'un objet (forme et couleur devinées d'après le nom), partagé par les deux pages. Grille des recettes : `g` et `n` dans `data/flips.js`.
- `flips.html#hdv` : structure de l'« Auction Flipper » de SkyCofl (demande de Moran), dans `assets/encheres.js`. Lit la première page des annonces (les 1 000 plus récentes) et les ventes conclues chaque minute, en pause si l'onglet est masqué ou la connexion est mobile. `HDVLecture.signer` donne la signature d'un exemplaire (améliorations qui comptent), `Calc.encheres` l'estimation : par défaut le plus bas entre la médiane des ventes semblables (4 au moins) et l'annonce la moins chère. Reforge, runes et enchantements courants ignorés, la page le dit. Pas de pseudo de vendeur ni d'anciens propriétaires : l'API ne donne que des identifiants. Aucun compte ni version payante.
- `flips.html#maire` : structure de la page des élections de SkyCofl (demande de Moran), dans `assets/maires.js`. `Calc.calendrier` donne les dates d'après le calendrier du jeu. `EFFETS` (`flips-textes.js`) : effet supposé de chaque avantage, notre lecture, présentée comme telle ; remplacé par la variation constatée (`Calc.effetMandat`) après un mandat complet suivi. Aucune prédiction chiffrée sans mesure. `data/historique/elections.js` : résultats gardés par `scripts/historique.js`, l'API ne donne que le dernier (531 saisi à la main).
- `data/historique/ventes.js` (ventes conclues, 16 par signature, 7 jours) et `hdv.js` (relevé complet de l'heure, non suivi par Git ici) : écrits par `scripts/historique.js`, lus en ligne par `enLigne` (`commun.js`). L'API ne montre que les ventes de la dernière minute : trois lectures par passage, soit environ 20 % des ventes ; volume par jour déduit.
- `data/historique/0..63.js` : historique des prix, écrit par `scripts/historique.js` (`Calc.tranche(id)` donne le fichier). Demande de Moran : prix du bazar par l'API d'Hypixel toutes les 15 minutes (hôtel des ventes une fois par heure) ; points tous gardés 2 jours, puis de plus en plus espacés. En plus, `Releves` (`commun.js`, IndexedDB) garde tout le bazar tous les quarts d'heure sur l'appareil tant qu'une page de prix est ouverte. `.github/workflows/historique.yml` le lance tous les quarts d'heure et range le résultat sur la branche `historique` (un seul commit, remplacé). Il ne tourne que depuis la branche principale ; il tourne depuis le 25 décembre 2026. La page d'objet lit d'abord `data/historique`, puis la branche sur raw.githubusercontent.com (dépôt public nécessaire ; lue comme du JSON, jamais exécutée). Ne pas interroger l'API de SkyCofl : seulement un lien vers leur page.
- `legal.html` : sources, vie privée, mentions légales (demande de Moran, d'après SkyCofl), liée en pied de page. À mettre à jour si le site appelle un nouveau service, garde de nouvelles données ou change d'hébergeur. Ne jamais y écrire le nom ou l'adresse de Moran sans sa demande.
- `index.html` : structure de l'accueil de SkyCofl (demande de Moran). Tenir « Nouveautés du site » à jour à la main. `assets/accueil.js` : Fire Sales en direct.
- `assets/recherche.js` : barre commune (accueil, objet, joueur), objets, quêtes (`quetes.html#groupe/n` vise une tâche) puis pseudo ; charge les noms d'objets au premier clic. `joueur.html` + `HDVLecture.joueur` : annonces et offres en cours d'un joueur, en lisant tout l'hôtel des ventes (environ 60 Mo, seulement au clic). Pseudo vers identifiant : PlayerDB (Mojang refuse les appels d'un navigateur). Ne rien enregistrer sur les joueurs ; anciennes ventes : lien vers SkyCofl.
- `collections.html` (demande de Moran) : musée (647 dons, 48 objets spéciaux au choix parmi 340), 35 poissons « the Fish » pour Coral, Trophy Fish, Trophy Frogs, timecharms. `data/collections.js` : généré par `scripts/musee.py <neu>` après `flips.py` (ne pas nommer un script `collections.py` : il masquerait un module de Python). `data/collections-textes.js` : rédigé à la main, ne pas changer un identifiant. `assets/collections.js` : `moyens(id)` réunit bazar, hôtel des ventes, craft, forge, boutiques, échanges, butins et quêtes ; un échange du menu Trades n'est jamais compté comme prix (condition d'accès inconnue). Paliers du musée absents : pas relevés.
- `data/voyages.js` (demande de Moran) : 37 Travel Scrolls, rédigé à la main d'après le wiki ; onglet « Voyages rapides » de `collections.html`, clés `v:`. Le parchemin des Crystal Hollows n'existe plus. `seul` : la boutique importée est dépassée (Bayou, Lotus Atoll). `assets/moyens.js` : façons d'obtenir un objet, partagé avec la carte, qui ne charge les prix qu'au clic sur un warp. « Partir seulement des warps que j'ai débloqués » : décoché par défaut.
- `argent.html` : « Gagner des coins », structure du « Money Making » de SkyCofl (demande de Moran), dans `assets/argent.js`. Leurs chiffres viennent des joueurs de leur mod : ne pas les reprendre. Les nôtres : ferme et minage calculés (`Calc.gainTache`), butin moyen x rythme pour les créatures, sinon « À compléter ». Chaque ligne dit son origine. `data/taches.js` : liste rédigée à la main (ne pas changer un identifiant), rythmes `h` = notre supposition. `data/butins.js` : généré par `scripts/butins.py <neu>`. Sessions notées par le joueur, gardées sur l'appareil. Magic Find : tout butin sous 100 %, 500 au plus (wiki, novembre 2026).
- `donjons.html` (demande de Moran : « stuff par classe », guides + calcul), dans `assets/donjons.js`. `data/compos.js` : conseils rédigés à la main d'après des guides cités et datés, du moins bon au meilleur par ligne ; tous « à vérifier », ne jamais les dire vérifiés sans relecteur donné par Moran. `data/donjons.js` : généré par `scripts/donjons.py` d'après l'API officielle (stats, conditions, étoiles) ; l'API l'emporte sur les guides. `Calc.stuff` répartit le budget, l'amélioration la moins chère par pièce d'abord, notre choix. Niveau vide = condition affichée, pas bloquante. Prix d'une pièce dont la qualité compte (Skeleton Master) ou gagnée par collection de boss (têtes dorées) : inconnu. Healer : peu de sources, part du Berserk. M6 et M7 : peu détaillés par les guides.
- `data/prix-avant.js` : relevé de comparaison des variations, renouvelé par l'importateur quand l'ancien a plus de 20 h.
- Après chaque changement : `node --test` et `node tests/pages.js` (`node tests/pages.js - flips` pour une seule page).

## Règles de calcul

- Bazar : `buy_summary[0]` = achat immédiat, `sell_summary[0]` = vente immédiate. L'API publique accepte les appels depuis un navigateur, sans clé.
- Achat immédiat d'un minion : parcourt le carnet des ventes (30 niveaux visibles) et prévient s'il ne suffit pas.
- Vendeur PNJ : utilisé seulement sans prix au bazar. Forge : jamais proposée d'office.
- Taxe du bazar : 1,25 % par défaut (guide tiers, pas de source officielle), modifiable par le joueur.
- Hôtel des ventes : prix d'un objet = annonce nue (sans amélioration) la moins chère, masqué par défaut sous 3 exemplaires. C'est un prix demandé, l'API ne donne ni volume ni historique. Frais : 1 / 2 / 2,5 % à la mise en vente, 1 % à l'encaissement au-dessus de 1 M.
- Craft en plusieurs étapes : un ingrédient est fabriqué s'il revient au moins 1 % moins cher que l'achat, par lots entiers, au plus 71 680 exemplaires par ingrédient. Achat immédiat : le carnet est parcouru, le prix monte avec la quantité (cartes et détail donnent le même coût, un test le vérifie). Achat à l'hôtel des ventes refusé s'il n'y a pas assez d'annonces ; au-delà d'un exemplaire, tous sont comptés au prix du premier.
- Prix médian et volume de l'hôtel des ventes : seulement dans `#hdv`, d'après `ventes.js`.
- Fusion : si les sources ne s'accordent pas sur les résultats affichés, la paire est écartée.
- Ordre d'achat d'un ingrédient à moins de la moitié du prix immédiat : compté au prix immédiat.
- Marge de plus de 100 % : masquée par défaut (seuil choisi arbitrairement).
- Prix introuvable = affiché comme inconnu, jamais 0 ni estimé.

## Limites connues

- Fairy souls : 277 positions dans la base, qui en annonce 295 ; le wiki dit 273. Écart affiché sur la page, non expliqué.
- Flower et Snow Minion : niveau 1 non fabricable.

- Quêtes : 73 du journal, 267 tâches de Chapters, 63 objectifs du Rift, d'après le wiki consulté le 25 décembre 2026. Rien n'a été vérifié en jeu. Le wiki dit que sa section minage est dépassée (`vieux`) et manque de détails sur d'autres quêtes (`flou`). Deep Caverns : 20 tâches listées, 21 annoncées.
- Absents : slayers, quêtes quotidiennes de faction, échanges uniques avec des PNJ.

- « Better Pickaxe » : aucun objet ne porte ce nom. Thomas Pickson Jr. vend trois pioches possibles ; la page conseille celle en fer et le dit.
- Environ 50 tâches n'ont pas de lieu précis (surtout des créatures à pêcher ou à chasser partout sur une île).

## Décisions

- Le wiki est sous licence CC BY-NC-SA 3.0 : reprendre les faits avec nos mots et citer la page, ne jamais copier son texte.

- Pas de textures de Mojang ou d'Hypixel : illustrations originales.
- Politique de l'API Hypixel (https://developer.hypixel.net/policies, version du 18 novembre 2026, relue le 25 décembre 2026) : gagner de l'argent est permis (publicité, dons, abonnements). Conditions : version gratuite pour tous, contenu payant « transformé » (analyses, pas les données brutes), rien d'abusif, aucun pari, non-affiliation affichée. Sans clé d'API, comme ici, pas d'inscription. L'ancienne note « usage commercial interdit » était dépassée. Relire cette page avant toute monétisation.
- Le site reste gratuit et sans publicité tant que Moran n'a pas décidé autre chose. Si cela change : `legal.html` à refaire (éditeur nommé, conditions de vente), hébergement hors GitHub Pages à étudier, et prudence avec les faits du wiki (licence non commerciale).
- Téléphone d'abord (390 px), thèmes clair et sombre.

## Suite prévue

1. Mise en ligne (GitHub Pages ou autre).
2. Relevé de l'hôtel des ventes par script horaire (donnerait aussi un historique), puis stuffs de métier et de donjon avec budget.
3. Quêtes : relecture par des joueurs, puis slayers et factions quotidiennes.
