# Slipland V10 — 7 formes, Bulbiz, 10 000 étages, objets, comptes et classement en ligne

Le jeu existant est modifié, pas refait de zéro. Les sauvegardes existantes sont migrées automatiquement (drapeau `v10`) : niveaux, formes, Bulbiz, objets et étages sont conservés.

---

## 1. Sept formes par Zob

**Plafonds de niveau par forme**

| Forme | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|
| Niveau max | 20 | 30 | 40 | 50 | 100 | 200 | 200 |

- La forme 6 se débloque au niveau 100, la forme 7 (ultime) au niveau 200.
- Le niveau maximum du jeu est 200.

**Morphologie propre à chaque Zob**
- Chaque Zob a un « génome » fixe, tiré de son identité et de sa classe. Il définit sa forme de gland, son corps, ses pattes, ses bourses, le nombre de têtes, le type d'ailes et l'auréole.
- **Têtes** : ronde, champignon, pointue, bulbe, plate, cœur.
- **Corps** : droit, effilé, bombé, ondulé, segmenté, torsadé.
- **Pattes** : normales, lévitation, tentacules.
- **Bourses** : deux ou trois.
- **Têtes multiples** : jusqu'à trois.

**Transformation forme par forme**
- Formes 1 et 2 : base commune (comme en V9).
- Forme 3 : la tête change de forme.
- Forme 4 : le corps et la courbure changent.
- Forme 5 : les pattes et les bourses changent.
- **Forme 6** :
  - ailes selon l'élément : chauve-souris, nageoire, flammes, cristal, feuilles, mécaniques ou plumes ;
  - auréole, rayons, veines lumineuses ;
  - nouvelle teinte.
- **Forme 7 (ultime)** :
  - toutes les têtes du Zob ;
  - couronne de pointes, orbes, étoiles ;
  - grande taille ;
  - silhouette radicalement différente de la forme 1, mais toujours reconnaissable.
- **Vérifié par les tests** :
  - pour les 48 Zobs, les 7 formes sont toutes différentes à l'image ;
  - les 48 formes ultimes sont toutes différentes entre elles ;
  - les formes 6 et 7 ajoutent de vrais éléments dessinés (le dessin s'alourdit de 35 à 70 %), ce n'est pas une recoloration.
- Les deux Zobs secrets (Seigneur Débandade, Monsieur Zigounette) ont aussi leurs 7 formes quand ils sont dans ton équipe. Ils gardent leur tenue de boss quand on les affronte.
- **Noms** : 7 par Zob, par exemple « Bébé … » → … → « … Ultime » → « … Céleste » → « … Absolu ».
- **Planches de contrôle** : `node tests/forms9.js <dossier>`.

## 2. Bulbiz : 4 types, un par paire d'évolutions

| Type | Sert pour | Coffres dès l'étage |
|---|---|---|
| Bulbiz | formes 2 et 3 (3 puis 6) | 1 |
| Bulbiz Rare | formes 4 et 5 (3 puis 6) | 30 |
| Bulbiz Royal | formes 6 et 7 (4 puis 6) | 120 |
| Bulbiz Ultime | forme 7 (1, en plus des 6 Royaux) | 240 |

- **Choix d'interprétation** : 7 formes font 6 évolutions. J'ai donc associé chaque type à deux évolutions consécutives, et la forme ultime demande en plus le type ultime.
- **Une seule source : les coffres.**
  - Coffre du Gouffre, coffres de boss et coffres d'événement.
  - Aucune boutique, aucun combat, aucun gain passif. Le test le vérifie.
- **Chances selon l'étage** : elles montent avec l'étage, avec un plafond par type. Sur 3 000 coffres simulés :

| Étage | Bulbiz Royal | Bulbiz Ultime |
|---|---|---|
| 300 | 1 140 | 213 |
| 5 000 | 4 994 | 2 340 |

- Chaque type a sa propre illustration. Le Bulbiz Ultime a un anneau prismatique animé.
- L'écran d'évolution affiche, pour chaque type requis, la quantité possédée et la quantité nécessaire.

## 3. 10 000 étages

- **Ennemis** :
  - leur niveau monte jusqu'à 200, atteint vers l'étage 235 ;
  - ensuite, leur puissance continue de monter progressivement jusqu'à l'étage 10 000 (multiplicateur ×1 à l'étage 10, ×104 à l'étage 10 000).
- **Paliers de récompense** : 25 paliers jusqu'à 10 000 (25, 50, 100, …, 1 000, 2 000, …, 10 000), avec plus de gemmes à chaque palier.
- **Plafond** : l'étage 10 000 est le dernier. Au-delà, le compteur ne bouge plus.
- **Affichage** : nombres lisibles (« 10 000 »).

## 4. Goutte de sperme

« Jus de Zob » devient **« Goutte de sperme »** partout : menus, récompenses, inventaire, descriptions, missions, boutique. Une nouvelle icône (goutte) et une nouvelle illustration remplacent l'ancienne. Un test parcourt les écrans et les données : plus aucune occurrence de l'ancien nom.

## 5. Accueil

- **Pastilles de notification** : placées à l'intérieur des boutons, elles ne sont plus coupées.
- **Boutons des coins** : plus gros, à gauche comme à droite.
- **Colonne de droite** : toujours une seule colonne verticale.
- **Tailles d'écran testées** : iPhone SE (320 × 568), iPhone 13, Pixel 7, tablette 768 × 1024 et ordinateur 1280 × 800. Le test vérifie que :
  - les boutons ne se chevauchent pas et ne débordent pas ;
  - les pastilles sont visibles et non coupées ;
  - la barre de navigation reste visible.
- **Écrans corrigés** :
  - sur iPhone SE, la barre du bas sortait de l'écran et les compteurs se chevauchaient : corrigé ;
  - le bouton COMBATTRE du Gouffre débordait : corrigé ;
  - sur un étage sans récompense, « 0 XP » et un titre vide ne s'affichent plus.

## 6. Barres en forme de bite

- **Forme** : tige, gland bien visible avec son sillon, deux boules.
- **Remplissage** : il suit la forme sans la déformer, grâce à un rapport largeur/hauteur fixe (vérifié : 6,0).
- **Où** :
  - barre de vie en combat ;
  - fiche (niveau / XP) ;
  - boss ;
  - progression de l'invocation ;
  - chargement.
- **Chiffres** : affichés à côté, lisibles.

## 7. Objets et inventaire

- **Illustrations** : chaque objet (73/73) a une illustration encadrée selon sa rareté.
  - Commun : sobre.
  - Rare : scintillements.
  - Épique : cadre hexagonal.
  - Légendaire : rayons tournants.
  - Mythique : rayons arc-en-ciel et anneau prismatique.
- **Inventaire** :
  - deux onglets, OBJETS et RESSOURCES ;
  - cartes aérées, illustrations plus grandes, rareté en bandeau, moins de texte.

## 8. Bites à branler

- **Écran** :
  - taux de chaque rareté visibles ;
  - garantie (pitié) affichée en jauge-bite ;
  - halo de la couleur de la bite choisie.
- **Animation d'obtention** :
  - nouvelle carte de révélation : rayons de la couleur de la rareté, étoiles (1 à 5), nom, élément et classe ;
  - confettis pour les raretés élevées ;
  - « NOUVEAU ! » ou « Doublon : +1 Vœu ».

## 9. Comptes et classement en ligne (vrai serveur)

**Service** : un vrai backend **Supabase**, avec authentification et base PostgreSQL.
- **Projet** : `slipland`, région Paris, dans ton organisation Supabase.
- **Schéma serveur** : `server/schema.sql`.

**Comptes**
- Le compte est obligatoire : JOUER ouvre la création de compte (pseudo, e-mail, mot de passe d'au moins 8 caractères) ou la connexion.
- La déconnexion est possible depuis l'écran titre et depuis les réglages.
- La session est renouvelée automatiquement.

**Sécurité**
- **Mots de passe** : gérés par Supabase Auth, stockés hachés côté serveur, jamais conservés par le jeu.
- **Clés** : le navigateur ne contient que l'adresse du projet et la clé publique « anon ». Elle est prévue pour être publique et ne donne aucun droit sans compte. Aucune clé secrète n'est côté client.
- **Lecture des données** : règles RLS, chaque joueur ne lit que sa propre sauvegarde.
- **Écriture** : aucune écriture directe dans les tables depuis le navigateur. Le test vérifie qu'une modification directe du score est refusée (HTTP 403).
  - Toutes les écritures passent par des fonctions serveur qui vérifient l'identité du joueur.
- **Pseudo** : unique, sans distinction de majuscules ; 3 à 16 caractères (lettres, chiffres, - et _).

**Sauvegarde en ligne**
- La progression part sur le serveur à chaque sauvegarde (envoi groupé), à chaque étage gagné et quand l'application passe en arrière-plan.
- Se connecter sur un autre appareil recharge la progression du compte.
- **Deux appareils** : si les deux jouent, celui qui a une version ancienne le détecte. Il propose de charger la progression la plus récente ou de garder la sienne.
- **Autre joueur sur le même appareil** : il ne récupère pas la partie du précédent.
- **Joueur qui avait déjà une partie avant les comptes** : sa partie est importée sur son nouveau compte.

**Classement**
- **Données** : lues sur le serveur. Il affiche le rang, le pseudo et l'étage max ; ta ligne est mise en avant et ton rang est rappelé en haut.
- **Joueurs classés** : uniquement les vrais joueurs ayant franchi au moins un étage.
- **États affichés** : chargement, liste vide (« Aucun joueur classé pour l'instant »), et serveur injoignable (« Classement indisponible » avec un bouton RÉESSAYER).
- **Aucun faux joueur, aucun score inventé.** Les comptes créés par les tests ont été supprimés ; la base est vide en attendant les vrais joueurs.

**Anti-triche, côté serveur**
- L'étage annoncé par la partie est borné à 10 000.
- **Vitesse de progression** : un compte ne peut pas monter plus vite qu'un étage toutes les 8 secondes depuis sa dernière hausse, avec une marge de 10 étages.
- **Première importation** d'une partie jouée avant les comptes : plafonnée à 300 étages.
- **Test** : un étage passé à 9 000 dans le navigateur est ramené à la valeur plausible (18).
- **Limite honnête** : un jeu qui calcule ses combats dans le navigateur ne peut pas être rendu totalement inviolable. Un tricheur patient peut encore progresser à la vitesse maximale plausible. Pour aller plus loin, il faudrait simuler les combats sur le serveur, ce qui est un chantier à part.

**Points à connaître**
- **Pas de confirmation d'e-mail** : désactivée, car l'envoi d'e-mails gratuit de Supabase est très limité.
  - Conséquence : pas de récupération de mot de passe par e-mail pour l'instant.
  - Pour l'activer : brancher un service d'envoi (SMTP) dans Supabase, puis réactiver la confirmation.
- Le jeton d'administration Supabase que tu as fourni est enregistré dans l'environnement « Slipland » de Claude Code (pas dans le dépôt). Tu peux le révoquer à tout moment depuis ton compte Supabase.

## 10. Tests réalisés

| Suite | Résultat |
|---|---|
| `tests/online10.js` — vrai serveur : inscription, pseudo invalide ou pris, mot de passe faux, sauvegarde, classement, rang, triche refusée, écriture directe refusée, 2e appareil, conflit, déconnexion, 2e joueur, serveur coupé | 23/23 |
| `tests/v10.js` — 7 formes, paliers 100/200, Bulbiz, 10 000 étages, renommage, objets, inventaire, barres, invocation, accueil sur 5 tailles d'écran | 32/32 |
| `tests/v9.js` (mis à jour aux règles V10) | 29/29 |
| `tests/v8.js` | 17/17 |
| `tests/v7.js` | 22/22 |
| `tests/v6.js` (dont 16 écrans sur 3 téléphones) | 41/41 |
| `tests/v5.js` | 29/29 |
| `tests/kits.js` — 48 kits, 96 vrais combats | aucune erreur JS |
| `tests/menus.js` — chaque bouton de 25 écrans touché pour de vrai | tous OK, aucune erreur JS |
| Site publié (github.io) : `online10.js` et `v10.js` relancés sur la version en ligne | 23/23 et 32/32 |

- **Nettoyage** : les comptes de test sont supprimés après chaque passage (`tools/cleanup_test_accounts.sql`).
- **Captures de contrôle** : `node tests/shots10.js <dossier> [largeur hauteur]`.
