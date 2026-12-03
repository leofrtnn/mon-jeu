# Slipland V13 — Combats, dessin des Zobs et lignées d'évolution uniques

Travail fait sur le jeu existant, dans l'ordre demandé.
- Les **mécaniques de combat n'ont pas changé** : dégâts, tours, IA, recharges et mode auto enchaîné restent ceux de `combat.js`. Le nouveau module place les personnages, les habille et les anime.
- Les sauvegardes restent compatibles.

---

## 1. Nouvelle composition de la scène de combat

- **Trois zones** :
  1. en haut, la frise des tours (portraits recadrés sur la tête) et les boutons ;
  2. au centre, la scène ;
  3. en bas, la zone de compétences, fixe.
- **Perspective légère** : alliés à gauche, ennemis à droite, en formation sur deux rangs. Les rangs du fond sont plus petits et un peu atténués. Chaque personnage a une ombre au sol.
- **Grands personnages** (≥ 28 % de la hauteur du terrain), **sans chevauchement**. Vérifié sur iPhone SE, iPhone 13 et PC.
- **Aucun nom au-dessus des têtes**. Un appui long ouvre la fiche du Zob.
- **PV compacts** : une pastille de niveau et une barre fine. La barre affiche « PV/max » quand ça tient. Au-delà de 4 chiffres, elle affiche seulement les PV actuels, et la valeur complète reste dans la fiche. Le bouclier apparaît dans une petite pastille bleue.
- **Petites icônes d'état** au-dessus de la tête.
- **Tour en cours** : anneau doré au sol, flèche, portrait agrandi dans la frise.
- **Gros boutons de compétence**, avec une icône différente par compétence et les tours de recharge affichés sur le bouton.
- **Chiffres de dégâts** au-dessus de la cible, empilés sans se superposer.

## 2. Direction artistique

- Décors par zone, conservés de la V11 et éclaircis.
- Sol en perspective.
- Ombres et anneaux d'impact.

## 3. Modèles : 48 lignées dessinées à la main

- **Un nouveau moteur de dessin** (`js/zobs13.js`) : tubes effilés, glands de 4 formes, mains, pieds, épines, flammes, feuilles…
- **48 recettes écrites une par une** (`js/zobs13a/b/c.js`).
- **7 formes par Zob, toutes différentes : 336 dessins.** Aucune forme n'est partagée entre deux Zobs, et il n'y a plus de familles communes (dragon, titan…).
- Chaque recette suit les 7 noms du Zob. Exemples :
  - Tête de Nœud : son corps se noue de plus en plus, jusqu'au symbole ∞ ;
  - Débandade : finit en serpent qui se mord la queue ;
  - Zeus : finit sur un trône d'éclairs.
- **Forme 6 (niveau 100)** spectaculaire : aura et taille.
- **Forme 7 (niveau 200)**, l'ultime : rayons, anneaux et animation propre.
- **Un titre de lignée par Zob** (« Lignée du … ») et **une métamorphose propre** à chacun : grandir, tourbillon, tremblement, rebond, étirement ou éclipse, avec ses couleurs et ses particules.
- Les silhouettes des Zobs inconnus sont entièrement noires et sans visage.

## 4. Animations de combat

- **Élan** avant le coup, de 4 types : corps à corps, ruée, écrasement, magie.
- **Impact** : recul de la cible, anneau d'impact, tremblement de l'écran sur les critiques et les coups de zone.
- **Soins** : effet distinct (lueur verte qui monte), différent d'un coup.
- **Compétences puissantes** : phase de charge, puis un bandeau qui traverse l'écran avec le nom de la compétence.
- **K.O.** : 6 façons de tomber selon le Zob (s'effondre, se dégonfle, tourne, éclate, fond, s'envole). Les boss éclatent.
- **Victoire** : les survivants sautent de joie, puis la bannière apparaît.
- Tout reste lisible en vitesse accélérée : les durées suivent la vitesse choisie.
- Aucune « animation » réduite à un changement de couleur : chaque effet déplace, déforme ou fait apparaître quelque chose.

## 5. Vie hors combat

- Respiration et clignement des yeux sur tous les écrans.
- **Mouvement propre à la forme** : balancement, battement d'ailes, rotation, pulsation, flottement…
- **Réaction au toucher** : petit bond et visage joyeux.
- Respiration plus vive quand le Zob est sélectionné.
- L'option « réduire les animations » coupe tout cela.

## 6. Sons

Sons distincts pour :
- un coup simple ;
- un critique ;
- une compétence puissante ;
- une compétence spéciale ;
- un soin ;
- un K.O. (plus marqué) ;
- la victoire ;
- la défaite.

## 7. Tests et performance

`node tests/v13.js` : **33/33**. Il vérifie :
- la composition, sur iPhone SE (320 × 568), iPhone 13 et PC 1280 × 800 ;
- un vrai combat en mode auto ;
- les lignées ;
- la vie hors combat ;
- l'absence d'erreurs JavaScript.

Performance :
- les 336 dessins se génèrent en **28 ms au total**, soit 0,08 ms chacun ;
- l'écran des Zobs s'affiche en **≈ 26 ms**.

Les suites précédentes repassent toutes :
- v5 à v12 ;
- menus ;
- kits ;
- tutoriel : 24/24.

Les anciens tests sur les « familles d'évolution » de la V12 ont été remplacés par les critères V13.
