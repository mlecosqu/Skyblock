# Architecture de SkyMentor

État au 28 décembre 2026. Ce document dit comment le site est construit. Les règles de travail détaillées, page par page, sont dans `CLAUDE.md` : en cas de désaccord, `CLAUDE.md` l'emporte.

## 1. En bref

- **Le site** : https://skymentor.app, outils gratuits pour les joueurs d'Hypixel SkyBlock, en anglais (à la racine) et en français (`/fr/`).
- **Site statique** : des fichiers servis tels quels. Aucune étape de construction, aucun framework (ni React, ni npm). Ouvrir `index.html` sur un ordinateur suffit pour l'essayer.
- **Un petit serveur à part**, seulement pour les comptes, la lecture du profil Hypixel et les avis.
- **Le code** : dépôt GitHub public `mlecosqu/skyblock`. Tout ce qui arrive sur la branche `main` part en ligne.

| Rôle | Technique |
|---|---|
| Pages | HTML, une page par outil |
| Apparence | CSS, un seul fichier : `assets/style.css` |
| Fonctionnement | JavaScript sans bibliothèque, scripts classiques (pas de modules) |
| Carte 3D | WebGL 2, écrit à la main |
| Fabrication des données | Python et Node, lancés à la main (`scripts/`) |
| Serveur | Cloudflare Workers (`serveur/worker.mjs`), base D1 (SQL), e-mails par Resend |
| Hébergement du site | GitHub Pages, domaine chez Cloudflare |
| Relevé des prix | GitHub Actions, prévu tous les quarts d'heure |

## 2. Les dossiers

| Dossier | Contenu |
|---|---|
| racine | les pages en anglais (`flips.html`, `quetes.html`…) |
| `fr/` | les mêmes pages en français, même structure HTML (vérifié par un test) |
| `assets/` | l'apparence et le code, communs aux deux langues |
| `data/` | les données du jeu, en fichiers `.js` |
| `guides/`, `fr/guides/` | 115 pages par langue pour Google, écrites par `scripts/guides.js`, jamais à la main |
| `scripts/` | les programmes qui fabriquent les données et les dessins |
| `serveur/` | le serveur des comptes et sa notice (`LISEZMOI.md`) |
| `tests/` | les contrôles automatiques |
| `videos/` | fiches de tournage de la chaîne YouTube |
| `.github/workflows/` | le relevé automatique des prix |

## 3. Comment une page est faite

Une page HTML contient le texte fixe et charge ses scripts dans cet ordre :

1. `assets/saison.js` : décor de saison, avant l'apparence ;
2. `assets/langue.js` : la langue. `L('français', 'English')` donne le bon texte ;
3. les fichiers `data/*.js` utiles : chacun range ses données dans une variable (`window.PRIX`, `window.QUETES`…) ;
4. les calculs, puis `assets/commun.js` (en-tête, menu, pied, formats, sauvegarde, prix en direct) ;
5. le script de la page, qui affiche.

Règle de nommage dans `assets/` :

- `<sujet>-calc.js` : calculs purs, sans affichage, testés (`minions-calc.js`, `reforges-calc.js`…). `calc.js` contient les calculs communs. Quelques exceptions : `sets.js`, `coffres.js`, `profil.js`, `quetes-profil.js`.
- `<sujet>.js` : affichage de la page.
- `<sujet>-textes.js` ou `<sujet>-dit.js` : textes et réponses rédigées.

Fichiers partagés par beaucoup de pages : `commun.js`, `langue.js`, `calc.js`, `objets.js` (nom, rareté, recette, conditions d'un objet), `moyens.js` (comment obtenir un objet), `lieux-calc.js` (coordonnées cliquables), `icones.js` (dessins des objets), `perso.js` (personnages, mini-cartes, bulles), `pourquoi.js` (raison d'un conseil).

### Les pages

| Page | Outil | Scripts principaux |
|---|---|---|
| `index` | accueil, recherche, questions | `accueil`, `recherche`, `questions-calc`, `questions` |
| `wiki` | environ 7 500 fiches | `wiki`, `wiki-visuel`, `questions` |
| `parcours` | compte et prochaines actions | `parcours`, `synchro`, `profil`, `plan-calc`, `plan` |
| `flips` | 18 méthodes, hôtel des ventes, maire, budget | `flips`, `flips-calc`, `encheres`, `maires`, `hdv` |
| `argent` | gains par activité | `argent`, `coffres` |
| `minions` | coût, gains, emplacements | `minions`, `minions-gains`, `minions-calc` |
| `ressources` | meilleure façon de récolter | `ressources`, `ressources-calc`, `ressources-dit` |
| `objet` | prix, historique, recette | `objet` |
| `joueur` | annonces d'un joueur | `joueur`, `hdv` |
| `quetes` | quêtes, slayers, tâches du jour, échanges | `quetes`, `quetes-parties`, `spots-calc`, `spots-dit` |
| `donjons` | stuff, coffres, étages | `donjons`, `donjons-etages`, `sets`, `coffres` |
| `metiers` | stuff de métier, « Tout maxer » | `metiers`, `metiers-calc`, `maxer`, `maxer-calc` |
| `arbres` | HotM et HotF | `arbres`, `arbres-calc` |
| `stats` | stats du joueur et pistes | `mes-stats`, `mes-stats-calc` |
| `niveau` | SkyBlock Level | `niveau`, `niveau-calc` |
| `reforges` | reforges et gemmes | `reforges`, `reforges-calc`, `gemmes-calc` |
| `bestiaire` | Bestiary | `bestiaire`, `bestiaire-calc` |
| `collections` | musée, accessoires, warps | `collections`, `collections-plus`, `collections-calc` |
| `fairy-souls` | carte 3D et 2D | `fairy`, `carte3d`, `terrain`, `modeles3d`, `skyblocker` |
| `evenements` | comptes à rebours | `evenements`, `evenements-calc` |
| `patchs`, `nouveautes` | mises à jour du jeu et du site | `patchs`, `nouveautes` |
| `avis`, `legal` | messages, mentions, sauvegarde | `avis`, `legal`, `sauvegarde` |

## 4. Les données

**Deux sortes de fichiers dans `data/`.**

- **Générés par un script** (la première ligne du fichier le dit) : ne jamais les modifier à la main. Sources : API officielle d'Hypixel, dépôts publics NotEnoughUpdates-REPO et SkyHanni-REPO. Exemples : `jeu.js`, `flips.js`, `prix.js`, `donjons.js`, `monstres.js`.
- **Rédigés à la main** d'après le wiki du jeu, avec nos mots : `quetes.js`, `chapitres.js`, `rift.js`, `slayers.js`, `regles.js`, `lexique.js`, `creatures.js`, `compos.js`, `etages.js`, `patchs.js`…

Quatre gros fichiers sont compactés (`flips`, `jeu`, `collections`, `relief`) et se déplient seuls au chargement : les lire avec Node, pas à l'œil.

**Prix.**

- Bazar : lu en direct par le navigateur du joueur dans l'API publique d'Hypixel, sans clé. `data/prix.js` est un relevé de secours.
- Hôtel des ventes : relevé dans `data/hdv.js`, lecture complète (environ 60 Mo) seulement au clic.
- Historique : `scripts/historique.js`, lancé par GitHub Actions, range ses fichiers sur la branche `historique`, que le site lit en ligne.

**Progression du joueur.** Gardée dans son navigateur (`localStorage`), sous des clés `carnet.*`. Avec un compte, elle est aussi copiée sur le serveur, sauf les clés listées dans `EXCLUS` (`assets/sauvegarde.js`).

**Profil Hypixel.** Le serveur le demande à Hypixel avec la clé secrète ; `assets/profil.js` le lit dans le navigateur et remplit les pages.

## 5. Le serveur

`serveur/worker.mjs`, à l'adresse `api.skymentor.app`. Il gère l'inscription par e-mail, la connexion, la progression, la lecture du profil, du Garden et du musée, et les avis. Tables : `comptes`, `sessions`, `liens`, `essais`, `progression`, `avis` (`serveur/schema.sql`).

Le mot de passe est transformé dans le navigateur avant l'envoi : ne rien changer à `deriver` (`assets/synchro.js`).

Les secrets (`HYPIXEL`, `RESEND`, `POIVRE`, `ESSAI`, `AVIS`) existent seulement dans Cloudflare. **Jamais dans le dépôt, ni dans une conversation, ni dans un projet Claude.**

## 6. Règles à ne jamais casser

1. Ne jamais renommer une clé `carnet.*`, un identifiant (`id`), un nom de tâche, une adresse de page ou un fichier de guide : la progression des joueurs et Google en dépendent.
2. Tout texte existe en français et en anglais. Noms du jeu en anglais.
3. Une valeur inconnue s'affiche comme inconnue : jamais 0, jamais inventée, jamais écrite de mémoire. Une donnée absente du profil n'est pas « manquante ».
4. Le wiki se cite et se résume avec nos mots. Aucun script ne l'interroge.
5. Aucune texture de Mojang, d'Hypixel ou d'un pack : dessins à nous.
6. Tout conseil dit pourquoi. Le résultat d'abord, les explications repliées.
7. Ordinateur d'abord (1 440 px), utilisable sur téléphone (390 px), thèmes clair et sombre, rien qui déborde ni qui saute au chargement.
8. Site gratuit et sans publicité, sauf décision contraire du propriétaire.
9. Rien ne part sur `main` sans accord explicite.

## 7. Vérifier et publier

- `node --test` : les tests des calculs et des données.
- `node tests/pages.js` : toutes les pages dans un vrai navigateur, téléphone et ordinateur, deux langues (`node tests/pages.js - flips` pour une seule).
- `node tests/illustrations-pages.js` et `node tests/comptes.js -` : dessins, parcours d'un compte.
- Après un changement de données ou d'icônes : `node scripts/guides.js`.
- Après un ajout visible par les joueurs : une ligne dans `data/nouveautes.js`.
- Ordre des générateurs de données : `importer`, `flips`, `musee`, `accessoires`, `descriptions`, puis les autres. Le détail est dans `CLAUDE.md`.

## 8. Copies dans les projets Claude

Les fichiers y portent leur dossier dans leur nom, car plusieurs ont le même nom : `data__quetes.js` est `data/quetes.js`, `assets__quetes.js` est `assets/quetes.js`. Toute réponse doit citer le vrai chemin.

Ce sont des copies du 28 décembre 2026 : la version exacte est toujours celle du dépôt GitHub. Les fichiers générés trop lourds n'y sont pas ; `donnees-exemples.md` en montre la forme.
