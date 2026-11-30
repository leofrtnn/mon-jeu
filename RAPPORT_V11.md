# Slipland V11 — Interface, combats, évolutions, son

Le jeu existant est modifié, pas refait. Les sauvegardes et le mode en ligne de la V10 restent compatibles.

---

## Références étudiées

J'ai étudié les trois captures envoyées :

- **Planches d'évolution « Defiance » et « Resistance »** :
  - au départ, une silhouette très simple (un simple trait ou une goutte) ;
  - à chaque forme, une silhouette plus complexe : pattes, cornes, crêtes, griffes, puis ailes ;
  - des marques de couleur sur le corps ;
  - des formes finales spectaculaires (ailes, flammes).
- **Accueil** :
  - ciel clair et doux, reliefs en plusieurs plans, guirlandes ;
  - pastilles de ressources claires ;
  - icônes brillantes et colorées, avec un contour blanc ;
  - barre du bas sombre, gros boutons de couleur.

Ce que j'en ai tiré pour Zobs, sans copier les dessins :

- des transformations de silhouette progressives et propres à chaque Zob ;
- des décors clairs en plusieurs plans ;
- des icônes « autocollant » à contour blanc ;
- des pastilles claires.

## 1. Combat automatique qui s'enchaîne (point prioritaire)

**Avant**, chaque victoire renvoyait à l'écran d'équipe.

**Maintenant** :

- **COMBAT AUTO** : le combat se termine, puis un entracte s'affiche pendant 2 secondes (3 pour un boss) avec :
  - l'étage franchi et les récompenses ;
  - le compte à rebours ;
  - trois boutons : **ARRÊTER**, **ÉQUIPE**, **GO**.

  Ensuite, l'étage suivant démarre seul, avec la même équipe. Un badge **ENCHAÎNÉ** est visible pendant le combat.
- **Combat manuel gagné** : le jeu propose **Étage suivant** (le combat démarre directement, sans passer par l'équipe), **Enchaîner en auto**, **Changer d'équipe** ou **Retour**.
- **Défaite** : l'enchaînement s'arrête et le jeu ouvre l'écran d'équipe pour ajuster.
- **Sécurités** :
  - jamais deux combats en même temps ;
  - les récompenses ne sont distribuées qu'une fois par étage (vérifié sur 5 étages enchaînés) ;
  - l'équipe est revalidée avant chaque combat.

## 2. Quitter un combat

- Un bouton **QUITTER** est toujours visible en haut du combat.
- Le combat se met en **pause** pendant la confirmation (vérifié : rien ne bouge).
- **Continuer** reprend le combat.
- **Quitter** arrête proprement le combat et coupe l'enchaînement. Les conséquences dépendent du mode :

  | Mode | Conséquence |
  |---|---|
  | Gouffre | Étage non franchi, aucune pénalité, aucun essai compté. |
  | Boss quotidien | La tentative est utilisée, les dégâts déjà infligés sont gardés (comme à la fin normale du combat). |
  | Expédition | Le combat compte comme une défaite. |
  | Autres combats | Le combat compte comme perdu, sans récompense. |

## 3. Barres

- **Supprimé** : toutes les barres en forme de bite.
- **Nouvelles barres** : arrondies, épaisses, avec un reflet et un contour clair.
- **Couleurs** :
  - vie : vert, jaune puis rouge, avec le nombre lisible dans la barre ;
  - XP : violet ;
  - progression et coffre : rose ;
  - garantie d'invocation : or ;
  - jauge de tour : fine et dorée ;
  - chargement : rose et orange.
- **En combat** : une carte compacte (niveau + vie) laisse plus de place au Zob.

## 4. Décors par zone

- **5 zones**, qui suivent l'étage (10 étages par zone) : laverie des Caleçons Humides, forêt de poils, grottes roses, volcan, cosmos.
- **Composition** : chaque zone a son ciel, son soleil, trois plans de relief et son sol.
- **Éléments animés propres à chaque zone** :
  - laverie : cordes à linge avec slips, machines, bulles de savon ;
  - forêt : poils géants, champignons, lucioles ;
  - grottes : stalactites, cristaux ;
  - volcan : cône, coulées de lave, braises ;
  - cosmos : planètes jumelles, nébuleuse, étoiles scintillantes.
- **Trois variantes** :
  - accueil : complète ;
  - combat : avec un sol pour les combattants ;
  - menus : plus sobre et d'un ton plus soutenu, pour que les textes restent lisibles.
- **Lisibilité** : les titres et libellés posés sur le décor sont blancs avec un contour violet profond.

## 5. Direction artistique plus lumineuse

- Les fonds bleu nuit des menus sont remplacés par le décor de la zone.
- Les pastilles de ressources sont claires, avec un texte foncé.
- **En combat** : boutons blancs lisibles, journal clair, panneau des compétences violet plutôt que noir.
- **Zobs** : le contour est moins noir (ton profond de leur couleur).

## 6. Icônes

- **Contour** : toutes les icônes (127) ont désormais un contour blanc de type « autocollant ». Les traits intérieurs presque noirs deviennent violet profond et plus fins.
- **Redessinées**, avec dégradés et reflets : gemme, minerai, Goutte de sperme, clé, coffre, cadeau, trophée, médaille, calendrier, parchemin, missions, drapeau, ticket, mégaphone, boutique, sac, épée, épées croisées, bouclier, cœur, éclair, étoile, couronne, porte, répéter, personnes, pièce, maison, cadenas, Bite à branler.
- **Barre du bas** : la boutique a enfin une vraie icône d'échoppe.

## 7. Navigation par glissement

- **Glisser à gauche ou à droite** :
  - sur un écran à onglets (Inventaire, Entraînement, Bites à branler, Bitedex, Battle Pass, Tracks), cela change d'onglet ;
  - au bout des onglets, ou sans onglets, cela passe à la page voisine de la barre du bas.
- **Transitions** : l'écran suit le doigt (effet élastique), puis la nouvelle page glisse dans le sens du geste.
- **Défilement vertical** : il reste natif. Un geste vertical ne change jamais d'onglet.
- **Pas de conflit** : aucun glissement pendant un combat, dans une fenêtre, sur un curseur ou un champ, ni sur une zone qui défile horizontalement (par exemple les étages du Gouffre).
- **Ordinateur** : on peut glisser à la souris ou utiliser les flèches gauche et droite du clavier.

## 8. Évolutions

- **Lignées** : chaque Zob a sa propre lignée de mutation, selon sa classe et son identité. Il y en a six :
  - **dragon** : queue en fer de lance, crête d'épines, cornes, griffes ;
  - **titan** : épaulières, plastron, manteau de pierre, cornes ;
  - **séraphin** : ailes de plumes dès la forme 3, auréole ;
  - **bête** : crinière en pointes, queue touffue, griffes ;
  - **kraken** : tentacules qui s'étalent, nageoires sur la tête ;
  - **golem** : épines de cristal, éclats sur les épaules.
- **Progression** : la mutation apparaît à la forme 3 et grandit à chaque forme. Les épines poussent des deux côtés à partir de la forme 6, et les yeux deviennent incandescents dès la forme 6.
- **Formes 6 et 7** : elles gardent en plus les ailes, l'auréole et les effets de la V10.
- **Taille** : elle progresse nettement (×0,74 à la forme 1, ×1,24 à la forme 7).
- **Paliers** : les 7 formes et les paliers 100 et 200 sont inchangés.
- **Nouvelle mise en scène** :
  1. bannière (« ÉVOLUTION », « FORME CÉLESTE » ou « FORME ABSOLUE ») ; le Zob se concentre sur un piédestal ;
  2. métamorphose : l'ancienne et la nouvelle silhouette, en blanc, alternent de plus en plus vite, avec des anneaux et une colonne de lumière à la couleur de l'élément ;
  3. explosion de lumière, secousse, particules ;
  4. révélation : la nouvelle forme flotte devant des rayons tournants, avec son nom et le passage « ancienne forme › nouvelle forme » ;
  5. nouvelles statistiques.

  Pour les formes 6 et 7, le fond et les effets sont plus riches ; la forme 7 a une seconde explosion et une bannière arc-en-ciel. Une musique d'évolution dédiée joue pendant la scène.

## 9. Objets

Chaque rareté ajoute un vrai élément de dessin, pas seulement une couleur :

| Rareté | Élément ajouté |
|---|---|
| Commun | une mouche qui tourne autour |
| Rare | un autocollant « TOP » et un reflet |
| Épique | un cadre hexagonal et des gemmes en orbite |
| Légendaire | des ailes d'ange et des rayons dorés |
| Mythique | des ailes, des yeux vivants qui bougent, une bouche, une couronne et des rayons arc-en-ciel |

Ces illustrations s'affichent partout : inventaire, coffres, récompenses et fiches.

## 10. Musique et effets sonores

- **Création** : tout est synthétisé en direct dans le navigateur, sans aucun fichier. Les sons sont donc originaux et sans question de droits.
- **6 ambiances**, qui bouclent proprement sur la mesure, avec un fondu enchaîné entre elles :

  | Ambiance | Style |
  |---|---|
  | Accueil | fanfare joyeuse |
  | Menus | marimba et arpèges, plus calme |
  | Combat | énergique |
  | Boss | lourd, avec des toms |
  | Évolution | cloches et nappe ascendante |
  | Récompense | court thème triomphal |

- **Sur un combat enchaîné**, il n'y a plus de bascule vers l'accueil entre deux combats.
- **Effets refaits** :
  - interface : clic, glissement, navigation ;
  - combat : coups, critique, magie, compétence, soins, bouclier, esquive, K.O., boss, victoire, défaite ;
  - récompenses : coffre, objet rare, nouveau Zob, évolution.
- **Confort d'écoute** :
  - la musique baisse automatiquement pendant les jingles ;
  - le même son ne peut pas se répéter en rafale ;
  - pas plus de 14 sons à la fois.
- **Réglages** : couper tout le son, effets sonores oui/non, musique oui/non, et volumes général, musique et effets.

## 11. Corrections trouvées en route

- **Écran ré-affiché par-dessus lui-même** (par exemple l'inventaire après un tri) : certains ajouts se greffaient sur l'ancien écran en train de disparaître. Corrigé pour l'inventaire, la fiche, l'invocation, l'accueil et les réglages.
- **Taille des Zobs** : un agrandissement supplémentaire, hérité de la V9, rendait certains Zobs trop gros en combat et pendant l'évolution. Il est supprimé : la taille suit maintenant la forme.
- **Titre « INVENTAIRE »** : il était tronqué en « I... ». Corrigé.

## 12. Tests

| Suite | Résultat |
|---|---|
| `tests/v11.js` — enchaînement auto (5 étages, aucune double récompense), entracte, arrêt, étage suivant direct, quitter (pause, annuler, confirmer, aucune relance), défaite, barres, décors par zone, icônes, glissements tactiles, souris et clavier, mutations, animation d'évolution, objets, musique et réglages | 34/34 |
| `tests/v10.js` (barre d'XP mise à jour : moderne au lieu de bite) | 32/32 |
| `tests/v9.js` (animation d'évolution et barres mises à jour) | 29/29 |
| `tests/v8.js` | 17/17 |
| `tests/v7.js` | 22/22 |
| `tests/v6.js` (16 écrans sur 3 téléphones) | 41/41 |
| `tests/v5.js` (le test d'un combat isolé coupe l'enchaînement) | 29/29 |
| `tests/menus.js` (chaque bouton de 25 écrans) | tous OK, aucune erreur JS |
| `tests/kits.js` (48 kits, 96 combats) | aucune erreur JS |
| `tests/online10.js` (comptes et classement, vrai serveur) | 23/23 |

Captures de contrôle : `node tests/shots11.js <dossier> [largeur hauteur]`.
