# Mélangeur de stuff mage (Hypixel SkyBlock)

Page web autonome qui calcule les meilleurs stuffs de mage en donjon, du F1 au Master Mode.
Ouvre `index.html` dans un navigateur pour l'utiliser.

## Modifier

Il faut Python 3 et Node. Modifie les fichiers de `src/`, puis :

    python3 scripts/build.py      # recrée index.html
    node tests/exact.js           # le moteur trouve-t-il le vrai optimum ?
    python3 tests/page.py         # la page marche-t-elle sur téléphone ? (demande playwright)

## Mettre à jour les stats

    git clone --depth 1 https://github.com/NotEnoughUpdates/NotEnoughUpdates-REPO.git vendor/neu
    python3 scripts/data.py && python3 scripts/build.py

Outil de fan, sans lien avec Hypixel ni Mojang.
