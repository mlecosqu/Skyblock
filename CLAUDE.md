# Projet : outil de stuff Hypixel SkyBlock

Contexte repris d'une conversation claude.ai des 22 et 23 décembre 2026. Répondre en français.

## But

Moran veut un projet de niche pour des revenus complémentaires. Constat de départ : les conseils de stuff par classe et par étage existent, mais dispersés dans des guides et des vidéos. L'outil les remplace par un calcul à partir des stats, conditions et effets des pièces, sans se servir des guides. Moran joue mage et a surtout utilisé des full sets : il ne se considère pas comme expert des mélanges.

Page en ligne (artifact claude.ai privé) : https://claude.ai/artifact/3sNYcmWreRADvom2KvBK4L
`index.html` est identique à la version `1797975436-6c47`.

## Fichiers

- `src/head.html` : HTML et CSS. `src/data.js` : 349 pièces, reforges, gemmes (généré, ne pas modifier à la main).
- `src/engine.js` : moteur. `variants` (reforge x gemmes), `powers` (Thaumaturge), `stats`, `solve` (recherche exacte), `three`, `alt`.
- `src/ui.js` : onglet Calculateur et icônes en pixels. `src/tree.js` : onglet Arbre, profils types `TY`, stuffs de guide `GU`.
- `scripts/build.py` assemble tout dans `index.html` et précalcule l'arbre. Toujours reconstruire après une modification.
- `ui.js` finit par `}</script></body></html>` : build.py insère `tree.js` juste avant.

## Modèle

- Dégâts d'un sort = base arme x (1 + int x effet / 100) x (1 + Ability Damage / 100). Vie effective = vie x (1 + défense / 100).
- Combat type : 20 s, 3 sorts/s au plus (1 pour la Yeti Sword), mana = 100 + int, régénération 2 %/s. HYPOTHÈSE.
- Bonus de donjon = 1 + Catacombes + 10 % par étoile. Les deux S'ADDITIONNENT : déduit de profils de joueurs, à confirmer en jeu.
- Ability Damage des pièces : multiplié par les étoiles seulement (déduit d'un profil).
- Pouvoirs : base x 29,97 x ln(0,0019 x MP + 1)^1,2 + bonus fixe. Un point de réglage pour 10 MP : +2 int, +5 vie ou +1 défense, tous dans la même stat.
- Bonus de set comptés : Wise Dragon (mana x 2/3), Superior (+5 %), Adaptive.
- Dégâts = maximum. Équilibré = plus de vie effective avec au moins 75 % des dégâts max. Survie = pareil avec 45 %.
- Les profils types par étage (`TY`) sont des ESTIMATIONS, jamais validées par un joueur.
- Perfect et les armures de pêche sont écartées par défaut : leur condition de pêche n'est pas dans les données.

## Pas encore compté

Prix, familier, bonus de classe, Master Stars, Legion, attributs, bénédictions, missiles d'Aurora, Witherborn, résurrection de Bonzo's Mask.

## Décisions

- Ne pas reprendre les textures de Mojang ou d'Hypixel : les icônes sont un pack original, et le nom de chaque pièce ouvre le wiki.
- La politique de l'API Hypixel (https://developer.hypixel.net/policies) interdit l'usage commercial et demande que les fonctions tirées de l'API soient ouvertes à tous. Tant qu'Hypixel n'a pas répondu, rester gratuit si l'API est utilisée. Aucun message ne leur a encore été envoyé.
- Interface pensée d'abord pour le téléphone (390 px), thèmes clair et sombre.

## Suite prévue

1. Faire valider les stuffs F6 et F7 par Moran, avec son vrai pouvoir et sa Magical Power.
2. Prix de l'AH : script horaire (GitHub Actions) qui lit les enchères, garde la médiane des 3 à 5 prix immédiats les plus bas par pièce, écrit un fichier de prix, puis un champ « budget ». Séparer les pièces améliorées des pièces de base, afficher « prix inconnu » sans annonce. Un artifact claude.ai ne peut pas appeler de site extérieur : il faudra héberger la page ailleurs, par exemple GitHub Pages.
3. Branches Berserk et Archer (force et critiques), puis Tank et Healer.
4. Colonne « Mon stuff » dans le comparatif, puis les métiers.
