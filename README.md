# Carnet SkyBlock

Site d'outils gratuits, en français, pour les joueurs d'Hypixel SkyBlock. Site statique : ouvrir `index.html` suffit.

- `quetes.html` : journal de quêtes, Chapters et guide du Rift expliqués, avec coordonnées, prix, recettes et progression.
- `minions.html` : items et coins pour monter un minion.
- `objet.html` : prix d'un objet et évolution. Historique : `scripts/historique.js`, tous les quarts d'heure par `.github/workflows/historique.yml` une fois ce fichier sur la branche principale.
- `flips.html` : 17 méthodes de flip (bazar, craft, forge, Kat, hôtel des ventes, PNJ, fusion, livres…), prix en direct.
- `fairy-souls.html` : carte, ordre de visite et progression.

## Mettre à jour les données

    git clone --depth 1 https://github.com/NotEnoughUpdates/NotEnoughUpdates-REPO.git vendor/neu
    python3 scripts/importer.py

## Tester

    node --test              # calculs
    node tests/pages.js      # pages sur téléphone et ordinateur (demande playwright)

Site de fan, sans lien avec Hypixel ni Mojang.
