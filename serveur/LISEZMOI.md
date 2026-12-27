# Mettre en marche les comptes

Le serveur tourne chez Cloudflare (Workers et D1), les e-mails partent par Resend. Offres gratuites, limites relevées le 25 décembre 2026 : 100 000 demandes par jour, 5 Go de base, 100 e-mails par jour et 3 000 par mois. Seul le nom de domaine est payant.

**Aucune clé ne doit entrer dans ce dépôt, qui est public.** Les quatre secrets se saisissent dans le tableau de bord de Cloudflare.

Le domaine est `skymentor.app`, acheté chez Cloudflare le 26 décembre 2026. Le site doit être sur ce domaine et le serveur sur `api.skymentor.app` : avec une adresse en `github.io` ou `workers.dev`, les navigateurs bloqueraient le cookie de connexion.

1. **Domaine.** Acheté. D'abord GitHub : Settings > Pages > Custom domain, `skymentor.app` (GitHub ajoute un fichier `CNAME` à `main`, le garder). Ensuite Cloudflare > DNS : deux enregistrements `CNAME`, `@` et `www`, vers `mlecosqu.github.io`, « DNS uniquement » (nuage gris). Puis GitHub : Enforce HTTPS, obligatoire pour un `.app`.
2. **Base.** Cloudflare > D1 > Create Database, nom `carnet`, et **Data location > Specify jurisdiction > European Union** (impossible à changer ensuite). Ouvrir Console, coller le contenu de `schema.sql`. Copier l'identifiant de la base dans `wrangler.toml` (`database_id`) : ce n'est pas un secret. Créée le 26 décembre 2026.
3. **Réglages publics.** Faits dans `wrangler.toml` : `SITE`, `EXPEDITEUR` et l'adresse sous `[[routes]]`.
4. **Serveur.** Cloudflare > Workers > créer un Worker depuis le dépôt GitHub. Nom `carnet-comptes`, dossier racine `serveur`. Aucune commande de construction, branches autres que `main` non déployées. Puis Settings > Build > Build watch paths : `serveur/*` seulement.
5. **E-mails.** Compte Resend, ajouter le domaine, recopier chez Cloudflare les enregistrements DNS demandés, créer une clé limitée à l'envoi.
6. **Clé Hypixel.** Sur https://developer.hypixel.net, « Create Application », type **Personal API Key** : Hypixel l'accepte pour un site public sans argent (lu le 27 décembre 2026). Elle peut demander une relecture. La « Development Key » expire : essais seulement. Si le site gagne un jour de l'argent, il faudra une « Production ». Clé montrée une seule fois. Une clé sans aucune demande 14 jours après sa création, ou pendant plus de 28 jours, est désactivée.
7. **Secrets.** Worker > Settings > Variables and Secrets, type « Secret » :
   - `HYPIXEL` : la clé d'API ;
   - `RESEND` : la clé d'envoi ;
   - `POIVRE` : une valeur au hasard de 40 caractères au moins, gardée aussi en lieu sûr. La perdre ou la changer rend tous les comptes inutilisables ;
   - `ESSAI` : les adresses autorisées avant l'ouverture, séparées par des virgules ;
   - `AVIS` : l'adresse qui reçoit les messages des joueurs (`avis.html`). Sans elle, ils sont seulement gardés dans la base : D1 > `carnet` > Console, `SELECT * FROM avis ORDER BY id DESC;`.
8. **Brancher le site.** Fait : `SERVEUR` (`assets/commun.js`) vaut `https://api.skymentor.app` sur `skymentor.app` seulement, vide ailleurs (aperçu, fichiers locaux). « Mon parcours » apparaît dans le menu et la partie « Comptes » de `legal.html` s'affiche. Seules les adresses de `ESSAI` peuvent s'inscrire.
9. **Vérifier avec un vrai profil** que niveaux, objets et attributs sont bien lus.
10. **Ouvrir.** Dans l'ordre : adresse `contact@skymentor.app` (Cloudflare > Compute > Email Service > Email Routing, renvoi vers une boîte vérifiée), clé Hypixel « Personal », puis `OUVERT = "oui"` (`wrangler.toml`) et `INSCRIPTIONS` à `true` (`assets/commun.js`) dans le même envoi sur `main` : le serveur se met à jour tout seul. Refermer : l'inverse. Au plus 75 liens d'inscription ou de mot de passe par jour (offre gratuite de Resend : 100 e-mails), 20 pour les messages des joueurs.

Fuite de données : prévenir la CNIL dans les 72 heures, sauf si elle est sans risque pour les joueurs, et déconnecter tout le monde en vidant la table `sessions`.
