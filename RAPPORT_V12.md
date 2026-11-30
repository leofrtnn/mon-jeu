# Slipland V12 — Progression, Bulbiz, tutoriel et refonte visuelle

Travail fait directement sur le jeu existant. Les sauvegardes restent compatibles :
- un joueur qui avait déjà une partie ne voit ni tutoriel ni verrous ;
- sa progression, ses Zobs, ses objets et ses Bulbiz sont conservés.

---

## 1. Notifications de Tracks : la vraie cause, corrigée

Deux bugs de logique, pas d'affichage :

1. **Pastille impossible à faire disparaître.** Elle comptait les paliers terminés dans les **parties suivantes**, alors que l'écran n'affiche que la partie en cours. Ces paliers ne pouvaient donc pas être récupérés, et la pastille restait affichée pour toujours.
2. **Récompense de fin de partie (l'œuf) jamais signalée, puis perdue.** Dès que tous les paliers d'une partie étaient récupérés, l'écran passait à la partie suivante sans permettre de prendre l'œuf.

**Correction**
- Un seul calcul d'état (`G.trackState`) sert à la fois à l'écran, aux onglets et à la pastille de l'accueil.
- La partie en cours est la première qui n'est pas entièrement terminée : paliers **et** récompense de partie.
- La pastille signale exactement ce qui est récupérable dans cette partie.
- Récupérer est protégé : impossible deux fois, impossible avant d'avoir terminé.
- **Persistance** : l'état est stocké dans la sauvegarde, donc identique après un redémarrage ou une reconnexion. Vérifié par rechargement réel de la page.
- Le palier « Ascensionner un objet », lié à un système retiré, est remplacé par un objectif réalisable.

## 2. Noms des Zobs

- **7 noms écrits à la main pour chacun des 48 Zobs**, un par forme : 336 noms, tous différents.
- **Supprimés** : le préfixe « P'tit » répété partout, et les suffixes artificiels « Adulte », « Alpha », « Ultime », « Céleste », « Absolu ».
- **Une trajectoire par Zob**, du petit au légendaire, selon son caractère et son élément. Exemples :
  - Zboubichon → Zboub → Zboub Blindé → Sir Zboub de Fer → Zboubastion → Glacier-Zboub le Rempart → Zboub-Banquise, Mur du Monde ;
  - Pafounet → … → Pafenrir Dévoreur de Lunes ;
  - Chibrator Mini → … → Chibrator Oméga Prime ;
  - Zobert : Frérot Zobert → … → Pape Zobert Ier.

## 3. Formes évoluées : un vrai nouveau rendu

L'ancien moteur ajoutait des détails à une même silhouette. J'ai écrit un **nouveau système de rendu d'anatomies** pour les formes 6 et 7 :

- **À la forme 6 (niveau 100)**, le Zob quitte la silhouette de base et prend un corps entièrement nouveau, selon sa lignée.
- **À la forme 7 (niveau 200)**, cette anatomie atteint son aboutissement :
  - plus grande ;
  - ailes ou membres supplémentaires ;
  - couronne, rayons et ornements d'élément.

**6 lignées × 3 variantes**, choisies selon le Zob :

| Lignée | Variantes |
|---|---|
| Dragon | wyverne ailée, hydre à trois têtes, serpent céleste à moustaches |
| Titan | chevalier à plumet, samouraï au casque à cornes d'or, mécha à visière et réacteurs |
| Séraphin | ange à plusieurs paires d'ailes, fée aux ailes de papillon, prêtre solaire |
| Bête | lion à crinière, taureau à grandes cornes et anneau, loup à oreilles pointues |
| Kraken | pieuvre, méduse à cloche translucide, calmar |
| Golem | cristal, lave aux fissures incandescentes, totem à visages empilés |

- **Toujours des bites, dans l'esprit du jeu** :
  - le gland sert de tête (avec les yeux et la bouche du Zob) ;
  - la tige devient cou, torse ou corps ;
  - les bourses deviennent cuisses, rochers ou orbes.
- **Éléments** : des flammes, glaçons, feuilles, rochers ou orbites flottent autour, selon l'élément.
- **Formes 3 à 5** : les mutations de la lignée (introduites en V11) apparaissent progressivement et préparent ce grand changement.
- **Animation d'évolution** : vers la forme 6 ou 7, elle annonce en plus la lignée (« LIGNÉE DU DRAGON »...) au moment de la révélation.
- **Vérifié** :
  - les 48 formes finales sont toutes différentes ;
  - les 6 lignées et au moins 15 combinaisons lignée × variante sont utilisées ;
  - les formes 6 et 7 utilisent le nouveau rendu, la forme 5 non.

## 4. Bulbiz : nouveaux seuils

Les 7 formes représentent 6 évolutions. Les 4 types de Bulbiz se répartissent ainsi :

| Type | Sert pour | Coffres dès l'étage |
|---|---|---|
| Bulbiz | évolutions 1-2 (formes 2-3) | 1 |
| Bulbiz Rare | évolutions 3-4 (formes 4-5) | **160** |
| Bulbiz Royal | évolutions 5-6 (formes 6-7) | **380** |
| Bulbiz Ultime | dernière évolution (forme 7) | **620** |

- **Interprétation des paliers.** Ta demande parle de « paliers 3 à 5, 5 à 7, 7 à 9 ». Le jeu n'a que 4 types de Bulbiz et 7 formes. J'ai donc associé chaque ligne du tableau au type suivant, dans l'ordre, pour qu'il n'y ait ni doublon ni conflit. Les plages qui se chevauchent (5 et 7) correspondent à la frontière entre deux types.
- **Anciens seuils (30 / 120 / 240) remplacés partout** : tables de butin (V9, V10 et V12), descriptions, écran d'évolution, tests.
- **Seule source : les coffres**, vérifié par un test.
- **Chances** :
  - elles augmentent avec l'étage ;
  - les coffres très avancés donnent un tirage de plus tous les 1 000 étages ;
  - les rares restent rares : au même étage, Ultime < Royal < Rare.

## 5. Rééquilibrage, vérifié par simulation

**Méthode**
- **Étalonnage (`tools/calib12.js`)** : de vrais combats du moteur à 9 niveaux d'équipe différents. Une équipe gagne quand sa puissance atteint à peu près celle des ennemis (rapport entre 0,75 et 1,14).
- **Simulation jour par jour (`tools/sim12.js`)** : elle utilise les vraies fonctions du jeu :
  - stats ;
  - ennemis de chaque étage ;
  - coffres (avec leurs tirages de Bulbiz) ;
  - XP et équipement (montée de niveau aux poils de couilles) ;
  - récompenses du Gouffre et boss quotidien.

  Trois profils sont simulés :

  | Profil | Temps de jeu | Ouvertures de coffre |
  |---|---|---|
  | Occasionnel | 20 min/jour | 2 par jour |
  | Régulier | 1 h/jour | 3 par jour |
  | Acharné | 3 h/jour | 4 par jour |

**Réglages retenus**
- **Coûts par Zob** :
  - formes 2 et 3 : 2 puis 4 Bulbiz ;
  - formes 4 et 5 : 2 puis 4 Bulbiz Rares ;
  - forme 6 : 3 Bulbiz Royaux ;
  - forme 7 : 5 Bulbiz Royaux et 1 Bulbiz Ultime.
- **Paliers de niveau** inchangés : 20 / 30 / 40 / 50 / 100 / 200.
- **Courbe des ennemis calée sur ces paliers.** Les ennemis atteignent le niveau 37 à l'étage 160, au moment où la forme 3 plafonne à 40. Ils sont niveau 86 à l'étage 380, 148 à l'étage 620 et 200 à l'étage 1 000. Au-delà, leur puissance continue de monter progressivement jusqu'à l'étage 10 000.
- **Tirages de Bulbiz** fortement réduits : la V10 en distribuait des centaines.

**Résultats (jour où chaque jalon est atteint)**

| Profil | Étage 160 | Forme 4 | Étage 380 | Forme 5 | Forme 6 | Forme 7 | Étage 1 000 | Étage 10 000 |
|---|---|---|---|---|---|---|---|---|
| Occasionnel | 9 | 17 | 31 | 30 | 80 | 146 | 96 | 352 |
| Régulier | 8 | 18 | 26 | 28 | 66 | 98 | 67 | 167 |
| Acharné | 7 | 15 | 23 | 25 | 56 | 82 | 59 | 109 |

- **Rythme** : une nouvelle forme environ toutes les 1 à 6 semaines, sans attente excessive. Les jours d'attente de Bulbiz, en équipe au niveau maximum, sont environ 24 sur toute la partie.
- **Début de partie** facile, **dernières évolutions** longues, sans être bloquantes.
- **Long terme** : une équipe de Zobs communs plafonne vers les étages 3 000 à 5 000 une fois son équipement au maximum. Pour atteindre 10 000, il faut invoquer et faire évoluer des Zobs plus rares, ce que la simulation fait automatiquement. Les Bulbiz accumulés gardent ainsi un vrai usage.
- **Limite honnête de la simulation** : l'ascension des Zobs et des objets n'y est pas modélisée. Le jeu réel offre donc un peu plus de croissance que celle simulée.

## 6. Recyclage supprimé

- **Supprimé** :
  - le bouton « Recycler » de la fiche objet ;
  - le « Recycler en masse » du sac ;
  - les fonctions `G.recycle` et `G.recycleValue` ;
  - l'ancien sac qui recyclait en Poils d'Or ;
  - les textes qui y renvoyaient.
- **Toujours en place** : le sac, la fiche objet (équiper, retirer, comparer), les sets et les récompenses.
- **Aucun bouton vide** : quand un objet n'est porté par personne, la ligne n'affiche que « Équiper ».

## 7. « Poils de couilles »

- Le « Minerai de Burne » s'appelle désormais « **Poils de couilles** » partout : ressources, boutique (« TOUFFE GÉANTE »), messages d'erreur, coûts, récompenses, missions.
- **Nouvelle icône et illustration** : une touffe de poils frisés dorés.
- **Vérifié** : plus aucune occurrence de « minerai » dans les données ni dans les écrans.

## 8. Début de partie : choix du starter et tutoriel

**Choix du starter**
- **Trois Zobs communs**, avec des rôles et des éléments différents :

  | Starter | Rôle | Élément |
  |---|---|---|
  | Zboub, « Le Rempart » | Gardien | Glacé |
  | Popaul, « La Brute » | Berserker | Brûlant |
  | Bistouquette, « La Soigneuse » | Soigneur | Poilu |

- **Présentation** : grande illustration, élément, rôle, barres de stats et une phrase drôle pour chacun.
- **Confirmation** : le choix est définitif, mais on peut encore changer d'avis avant de confirmer.

**Équilibre des starters, vérifié par de vrais combats**
- Les trois gagnent seuls les niveaux 1 et 2.
- Tout trio de niveau 12 passe les niveaux 7 à 10, boss compris.
- **Corrections faites pour y arriver** :
  - Zboub perdait dès le niveau 1, car les 10 premiers niveaux avaient tous l'élément qui bat le Glacé. Les niveaux 1 à 9 prennent désormais un élément neutre face au chef d'équipe.
  - Popaul dominait les deux autres : l'attaque de Zboub (+25 %) et de Bistouquette (+30 %) a été relevée.
  - Les ennemis des niveaux 1 à 9 sont progressivement affaiblis (de 45 % à 95 % de leur force), avec 1 ennemi aux niveaux 1-2, puis 2 jusqu'au niveau 6.

**Tutoriel des niveaux 1 à 10 du Gouffre (interactif)**
- **Déblocage progressif** : on ne voit pas ce qu'on ne peut pas encore utiliser.

  | Niveau franchi | Ce qui apparaît |
  |---|---|
  | — | combat uniquement |
  | 1 | coffre, Zobs, montée de niveau |
  | 2 | Bites à branler (une offerte, Zob forcément nouveau) |
  | 4 | sac (un objet offert) |
  | 5 | entraînement |
  | 6 | quêtes, missions |
  | 7 | boutique |
  | 10 | tout le reste (boss quotidien, événements, battle pass, classement, tracks, cadeau du jour, etc.) |

- **Indications courtes sur le bon bouton** : un anneau lumineux, une flèche et une bulle d'une phrase. Elles se valident en touchant le bouton désigné, et les non essentielles ont un bouton « Passer ».
- **Étapes, au moment où elles deviennent utiles** :
  - premier combat, équipe, attaque et cible ;
  - ordre des tours ;
  - progression dans le Gouffre ;
  - coffre ;
  - mode AUTO ;
  - fiche et Gouttes de sperme ;
  - invocation ;
  - ajout du Zob à l'équipe ;
  - objet à équiper ;
  - entraînement, quêtes, boutique ;
  - boss du niveau 10.
- **Étapes conditionnelles** :
  - après une défaite : « monte tes Zobs de niveau » ;
  - quand un Zob atteint son niveau maximum : évolution avec des Bulbiz.
- **Progression sauvegardée** : on ne recommence jamais le tutoriel, vérifié par rechargement.

## 9. Visuel et performance

**Visuel**
- **Formes 6-7** : voir la section 3.
- **Icônes** : nouvelle icône des poils de couilles.
- **Panneaux sombres restants**, désormais en verre violet clair :
  - Gouffre : statistiques, carte, paliers ;
  - boss quotidien ;
  - fiche du Zob ;
  - réglages ;
  - tracks ;
  - bandeaux de la boutique.
- **Écrans du starter et du tutoriel** : lumineux, dans le style des captures de référence.

**Performance**
- **Cache de rendu des Zobs** : le dessin SVG d'un Zob n'est plus regénéré à chaque affichage de liste (Zobs, équipe, inventaire, combats), et ses identifiants internes sont renouvelés pour éviter toute collision. Vérifié : réutilisations du cache, aucun identifiant dupliqué.
- **Flous d'arrière-plan retirés** des éléments répétés (pastilles, cartes de combat, entracte), très coûteux sur mobile.
- **Tutoriel** : sa vérification périodique s'arrête dès que le tutoriel est terminé.

## 10. Tests

| Suite | Résultat |
|---|---|
| `tests/v12.js` — Tracks (pastilles, récompense de partie, pas de double récupération, redémarrage), noms, Bulbiz (seuils exacts 159/160, 379/380, 619/620, rareté, coffres seulement), coûts, courbe, recyclage retiré, renommage, anatomies 6-7, starters, cache | 20/20 |
| `tests/tuto12.js` — un nouveau joueur suit les indications à l'écran, du choix du starter au niveau 10, en vrais combats ; 22 indications vues, sauvegarde et reprise vérifiées | 24/24 |
| `tests/v11.js` (mis à jour aux nouvelles anatomies et noms) | 34/34 |
| `tests/v10.js` (mis à jour : seuils et coûts V12) | 32/32 |
| `tests/v9.js` (mis à jour : coûts V12) | 29/29 |
| `tests/v8.js` (contrôle du recyclage inversé : il doit avoir disparu) | 17/17 |
| `tests/v7.js` | 22/22 |
| `tests/v6.js` (16 écrans sur 3 téléphones) | 41/41 |
| `tests/v5.js` (nouvelle partie via le choix du starter) | 29/29 |
| `tests/menus.js` (chaque bouton de 25 écrans) | tous OK, aucune erreur JS |
| `tests/kits.js` (48 kits, 96 combats) | aucune erreur JS |
| `tests/online10.js` (comptes et classement, vrai serveur ; comptes de test supprimés) | 23/23 |
| Simulations : `tools/calib12.js` (étalonnage sur de vrais combats), `tools/sim12.js` (3 profils, 450 jours) | voir section 5 |

**Points corrigés grâce au test du tutoriel (de vrais défauts, pas seulement du test)**
- La Bite à branler offerte pouvait redonner le starter : la première invocation du tutoriel donne désormais un Zob nouveau.
- Après une défaite, un débutant restait sur l'écran d'équipe sans voir l'aide : pendant le tutoriel, une défaite ramène à l'accueil, où l'indication « monte tes Zobs de niveau » s'affiche.
- Le combat auto enchaînait jusqu'au boss du niveau 10 sans prévenir : il s'arrête avant le boss pendant le tutoriel.
- La sécurité anti-double-combat pouvait rester verrouillée si l'écran changeait pendant la fin d'un combat : elle est maintenant limitée dans le temps.
- La compétence « Recyclage » de La Teub est renommée « Seconde Peau », pour qu'il ne reste aucune référence au recyclage.

Captures de contrôle : `node tests/shots11.js <dossier> [largeur hauteur]` (vérifiées en 390×844, 320×568 et 1280×800). Planches des 7 formes : `node tests/forms9.js <dossier>`.
