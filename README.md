# Mélangeur de stuff mage (Hypixel SkyBlock)

Page web autonome qui calcule les meilleurs stuffs de mage en donjon, du F1 au Master Mode.
Ouvre `index.html` dans un navigateur pour l'utiliser.

## Modifier

Il faut Python 3 et Node. Modifie les fichiers de `src/`, puis :

    python3 scripts/build.py      # recrée index.html
    node tests/exact.js           # le moteur trouve-t-il le vrai optimum ?
    python3 tests/page.py         # la page marche-t-elle sur téléphone ? (demande playwright)

    node tests/budget.js          # la recherche avec budget est-elle exacte ?
    python3 tests/prices.py       # les prix sont-ils bien lus et validés ?

## Prix de l'hôtel des ventes

    python3 scripts/prices.py     # écrit data/prix.json, sans clé
    python3 scripts/validate.py   # vérifie ce fichier
    python3 -m http.server        # puis ouvre http://localhost:8000

La page lit `data/prix.json` à côté d'elle. Sans ce fichier, ou ouverte directement depuis le disque, elle marche sans prix ni budget.
`.github/workflows/prix.yml` relève les prix chaque heure et publie la page. Il faut un dépôt public et, dans Settings > Pages, la source « GitHub Actions ».

## Mettre à jour les stats

    git clone --depth 1 https://github.com/NotEnoughUpdates/NotEnoughUpdates-REPO.git vendor/neu
    python3 scripts/data.py && python3 scripts/build.py

Outil de fan, ni affilié à Hypixel ou Mojang, ni approuvé par eux.
