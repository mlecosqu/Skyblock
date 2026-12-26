# Carnet SkyBlock

Site d'outils gratuits, en anglais et en français, pour les joueurs d'Hypixel SkyBlock. Site statique : ouvrir `index.html` (anglais) ou `fr/index.html` (français) suffit.

- `quetes.html` : journal de quêtes, Chapters et guide du Rift expliqués, avec coordonnées, prix, recettes et progression.
- `minions.html` : items et coins pour monter un minion.
- `objet.html` : prix d'un objet et évolution. Historique : `scripts/historique.js`, tous les quarts d'heure par `.github/workflows/historique.yml` une fois ce fichier sur la branche principale.
- `flips.html` : 18 outils de flip (bazar, craft, forge, Kat, hôtel des ventes, PNJ, fusion, livres…), prix en direct.
- `fairy-souls.html` : carte, ordre de visite et progression.
- `donjons.html`, `metiers.html`, `collections.html`, `argent.html`, `joueur.html` : stuffs, collections, gains par activité et annonces d'un joueur.

- `parcours.html` : compte et conseils d'après le profil Hypixel. Pas encore ouvert : voir `serveur/LISEZMOI.md`.

## Mettre à jour les données

    git clone --depth 1 https://github.com/NotEnoughUpdates/NotEnoughUpdates-REPO.git vendor/neu
    python3 scripts/importer.py

## Tester

    node tests/comptes.js -  # comptes, avec le serveur en local (demande playwright)
    node --test              # calculs
    node tests/pages.js      # pages sur téléphone et ordinateur (demande playwright)

Site de fan, sans lien avec Hypixel ni Mojang.
