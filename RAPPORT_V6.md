# Slipland V6 — Équipements visibles, boss quotidien à paliers, équilibrage, refonte graphique

## 1. Fichiers modifiés

| Fichier | Rôle |
|---|---|
| `js/gear.js` (nouveau) | 6 emplacements (tête, cou, main gauche, main droite, pied gauche, pied droit), skin neutre, catalogue (34 objets existants reclassés + 33 nouveaux), équiper / retirer / remplacer / comparer, plafonds anti-abus, migration |
| `js/dboss.js` (nouveau) | Boss quotidien « Couillosaure » : paliers, reset à 20 h, 5 essais, dégâts cumulés, 4 tranches, coffre, rage, actions A/B |
| `js/ui6.js` (nouveau) | Écran d'équipement, écran du boss, saisie de texte intégrée, regroupement des doublons, particules d'ambiance |
| `css/v6.css`, `css/theme6.css` (nouveaux) | Styles de l'équipement et du boss, thème graphique commun, animations, option « Animations réduites », correctifs mobiles |
| `js/render.js` | Calques d'équipement ancrés sur la morphologie de chaque Zob, illustrations d'objets, nouveaux dessins (chaussures, lunettes, armes, coiffes) |
| `js/combat.js` | Pénétration et réduction de dégâts, rage, actions alternées, dégâts sur la durée plafonnés contre les boss, pas de fatigue pour les boss |
| `js/v5.js` | Anciens boss du jour ajoutés aux boss du Gouffre ; créature exclusive d'événement renommée |
| `js/ui3.js`, `js/ui3b.js`, `js/ui4.js`, `js/screens.js`, `js/main.js`, `js/icons.js` | Navigation, accueil, classement, paramètres, sélecteurs d'équipement |
| `index.html`, `sw.js` | Nouveaux fichiers chargés, version v6 |
| `tests/v6.js`, `tests/menus.js`, `tests/balance.js`, `tests/gallery.js` (nouveaux) | Tests de cette mise à jour |

## 2. Fonctionnalités ajoutées

### Équipement
- **Skin neutre** : plus aucun chapeau, arme, collier ou accessoire sur l'apparence de base. Les boss gardent leur tenue.
- **6 emplacements indépendants** :
  - les deux mains peuvent porter deux objets différents, de même que les deux pieds ;
  - un objet ne peut aller que sur un emplacement de son type (une épée ne va pas sur la tête).
- **Rendu en calques** :
  - chaque objet est dessiné en SVG sur un point d'ancrage calculé à partir de la taille et de la morphologie du Zob ;
  - les objets tenus suivent le bras qui bouge ;
  - les objets apparaissent dans la collection, la fiche, l'équipe, les combats, les victoires et les écrans de sélection.
- **Chaque objet** a un nom, une illustration (le même dessin que sur le Zob), une rareté (commun à mythique), des statistiques, parfois un effet spécial, et un niveau d'amélioration.
- **Nouveaux effets réels dans le moteur de combat** :
  - pénétration d'armure (haches, trident, visière) ;
  - réduction de dégâts (boucliers, solerets) ;
  - bonus de soins (bâton, baguette, chapeau de mage).
- **Écran d'équipement** :
  - le Zob en grand, entouré de ses 6 emplacements ;
  - tri par gain de puissance et comparaison ;
  - « Équiper le meilleur » et « Tout retirer » ;
  - animation à la pose d'un objet.
- **Plafonds anti-abus** :
  - l'équipement multiplie au maximum par 2,5 les PV, l'attaque et la défense, et ajoute au plus 40 points de critique ;
  - les effets spéciaux sont bornés (par exemple 40 % de réduction de dégâts au maximum).

### Boss quotidien
- **Un seul boss permanent**, le Couillosaure : même apparence, même comportement, mais un élément différent chaque jour, affiché avant le combat.
- **Paliers sans limite**, jamais perdus. Le palier 1 est le point de départ des nouveaux joueurs. La difficulté monte de façon polynomiale et non exponentielle (environ +4 % de PV par palier vers le palier 45).
- **5 essais par jour**, remis à zéro à 20 h (heure locale).
  - Le reset est calculé à partir de la date réelle : il fonctionne même navigateur fermé ou après plusieurs jours d'absence.
- **Dégâts cumulés** sur la journée : les PV du boss ne remontent qu'au reset, donc aucun dégât n'est compté deux fois.
- **4 tranches exactes**, calculées en nombres entiers pour que 33 % et 66 % tombent toujours dans la tranche supérieure :
  - **Tranche 1** (moins de 33 %) : petite récompense, 8 % de chance d'objet ;
  - **Tranche 2** (33 à 66 %) : récompense moyenne, 25 % de chance d'objet ;
  - **Tranche 3** (66 à 100 %) : grosse récompense, 60 % de chance d'objet rare ou épique ;
  - **Tranche 4** (100 %) : victoire.
- **Victoire** :
  - récompenses immédiates et mise en scène de la victoire ;
  - ouverture du coffre du palier, dont la qualité monte avec le palier ;
  - passage au palier suivant, sauvegardé.
- **Défaite** :
  - après les 5 essais, récompense selon la tranche atteinte ;
  - le palier est conservé et le boss retrouve ses PV à 20 h.
- **Comportement** :
  - il alterne Massue Velue (coup puissant et Brise-armure) et Rage du Colosse (coup très puissant) ;
  - la rage augmente à chaque tour joué : +12 % de dégâts par tour, +20 % pour la Rage du Colosse ;
  - une jauge de rage est affichée et la Rage du Colosse est annoncée par une bannière ;
  - Rétréci réduit son attaque, Ralentissement réduit son nombre de tours, et Étourdissement lui fait sauter un tour sans gagner de rage.
- **Écran du boss** : élément du jour, palier, essais restants, compte à rebours jusqu'à 20 h, PV restants, meilleur essai, tranche atteinte, récompenses de chaque tranche.
- **Anciens boss du jour** : les 12 boss et leurs mécaniques n'ont pas été supprimés. Ils sont maintenant boss du Gouffre.

### Refonte graphique
- **Un thème commun à tous les écrans** :
  - fonds en dégradés avec éclairage, texture discrète et particules lumineuses lentes ;
  - panneaux en verre, ombres ;
  - boutons en relief avec reflet et éclat ;
  - titres en relief.
- **Animations** :
  - fenêtres qui apparaissent en 0,26 s ;
  - transitions d'écran de 0,22 s ;
  - cartes qui apparaissent en cascade ;
  - animations de sélection d'un Zob, de pose d'un objet et d'ouverture de coffre.
- **Option « Animations réduites »** dans les Paramètres. La préférence système des téléphones est aussi respectée.

## 3. Bugs corrigés

| Bug | Correction |
|---|---|
| Accueil sur téléphone : la zone du Zob central recouvrait 7 raccourcis (Défis, Cadeau, Arbre, Succès, Quêtes, Tracks, Expédition), qui ne réagissaient pas | Ordre d'affichage corrigé |
| Cadeau du jour : l'écran portait la même classe que ses cases ; il faisait 390 px de haut et coupait les dernières cases | Classe renommée, défilement ajouté |
| Classement : plantage à l'ouverture du choix de catégorie | Protégé |
| Boutons Missions et Dex (Entraînement, fiche du Zob) et cadeau du boss mensuel recouverts par les titres | Ordre d'affichage corrigé |
| Doublons de la version 1 encore accessibles (ancien Dex, ancien distributeur, ancien sac, anciennes quêtes, ancien classement, ancienne préparation) | Redirigés vers les écrans actuels, sans perte de fonctionnalité |
| Ancienne fiche : « Stade … / VIII » et un seul emplacement d'objet | 5 stades, accès à l'écran d'équipement |
| Pseudo et nom d'équipe : fenêtre `prompt()` bloquée dans certaines applications mobiles | Saisie intégrée au jeu |
| Faille d'équilibrage : brûlure, poison et saignement retiraient un pourcentage des PV max d'un boss, quelle que soit sa taille, et la fatigue tuait les boss dans les longs combats | Dégâts plafonnés selon l'attaque de celui qui a posé l'effet ; pas de fatigue pour les boss |
| La créature « exclusive » de l'événement avait l'identifiant d'un Zob Rare déjà dans les œufs | Nouvel identifiant (Zob Éclipsé) |
| Écran d'équipement : « Équiper » redemandait sur quel Zob | Équipe directement sur l'emplacement choisi |
| iPhone SE : minuteur du coffre et 5e colonne du Cadeau du jour hors écran ; titre et onglets de l'Entraînement coupés | Tailles adaptatives |
| Boss du jour à 12 actions : il pouvait tuer en un seul essai (équipe de niveau 8 au palier 1) | Remplacé par le système à paliers, recalibré par simulation |

## 4. Tests réellement exécutés

| Suite | Résultat |
|---|---|
| `tests/v6.js` : équipements, boss, interface mobile, plafonds anti-abus | **43 / 43** (iPhone 13, Pixel 7, iPhone SE simulés) |
| `tests/menus.js` : 28 écrans, chaque bouton touché comme un vrai doigt | **28 / 28** écrans sans bouton mort, sans fenêtre bloquante, sans contenu coupé, sans erreur JavaScript |
| `tests/v5.js` : les 19 points de la V5 | **29 / 29** |
| `tests/audit.js` : invariants v1 à v3 | **36 / 36** |
| `tests/audit_v4.js` : systèmes v4, dont les 12 anciens boss en combat réel | **30 / 30** |

Détail des vérifications de `tests/v6.js` :
- **Équipement** :
  - un objet équipé sur chacun des 6 emplacements change l'apparence ;
  - les deux mains sont indépendantes ;
  - retirer, remplacer et comparer fonctionnent, et un objet de main est refusé sur la tête ;
  - les statistiques changent ;
  - l'équipement est visible dans 6 écrans et après rechargement ;
  - équiper au cou par l'interface fonctionne.
- **Boss** :
  - un nouveau joueur commence au palier 1 avec 5 essais ;
  - les tranches sont exactes aux limites (y compris avec 777 PV) et les récompenses grandissent de tranche en tranche ;
  - le cycle des attaques A/B est respecté et chaque coup de même type frappe plus fort que le précédent ;
  - 5 vrais essais sont joués, puis la défaite garde le palier et donne la récompense de tranche ;
  - une victoire ouvre le coffre et fait passer au palier suivant ;
  - rien ne change à 19 h 59 et un nouveau cycle commence à 20 h 01 : essais renouvelés, PV pleins, palier gardé, dégâts de la veille récompensés ;
  - le lendemain matin, on est toujours dans le même cycle ;
  - l'élément change sur 5 jours ;
  - la progression est sauvegardée.

## 5. Équilibrage (simulation `tests/balance.js`, vrais combats automatiques)

% des PV du boss retirés par essai (moyenne de 2 essais) :

| Palier (équipe type) | Communs | Tout attaque | Tanks et soins | Légendaires | Rares |
|---|---|---|---|---|---|
| 1 (niv 4, sans objet) | 20 % | 66 % | 12 % | 74 % | 52 % |
| 6 (niv 15, objets communs) | 22 % | 29 % | 8 % | 45 % | 45 % |
| 15 (niv 35, objets rares) | 55 % | 36 % | 15 % | 68 % | 94 % |
| 30 (niv 68, objets épiques) | 69 % | 82 % | 34 % | 100 % | 100 % |
| 60 (niv 80, objets légendaires) | 9 % | 100 % | 11 % | 33 % | 100 % |
| 130 (niv 80, objets légendaires) | 8 % | 11 % | 1 % | 7 % | 6 % |

En résumé : au début, il faut entre 2 et 5 essais par palier, et une équipe au maximum finit par bloquer entre les paliers 60 et 130 selon sa composition. Les écarts au palier 60 (9 % à 100 %) viennent surtout de l'élément du jour et de la composition. La simulation joue avec l'élément du jour où elle a été lancée.

## 6. Problèmes restants

1. **Équipe défensive** : une équipe composée uniquement de tanks et de soigneurs progresse beaucoup plus lentement sur ce boss, qui mesure surtout les dégâts. C'est voulu, mais elle peut paraître frustrante.
2. **Écarts de puissance** : les Rares font parfois mieux que les Légendaires selon l'élément du jour et les synergies. Les Légendaires restent plus réguliers.
3. **Anciens écrans** : ceux de la version 1 (Arbre, Succès, Garde-robe, Lore, Paramètres avancés, ancienne fiche) ont reçu le thème commun mais gardent leur mise en page d'origine.
4. **Équipement des ennemis** : les ennemis ordinaires apparaissent avec le skin neutre ; ils ne portent pas d'équipement.
5. **Vrais téléphones** : les tests ont été faits sur des téléphones simulés (iPhone 13, iPhone SE, Pixel 7), pas sur de vrais appareils.
6. **Sauvegardes** :
   - le boss quotidien repart au palier 1 (l'ancien système n'avait pas de paliers) ;
   - les objets déjà équipés sont replacés automatiquement dans les nouveaux emplacements ; un objet qui n'y trouve pas de place retourne dans le sac.
