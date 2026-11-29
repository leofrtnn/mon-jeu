# Slipland V5 — Refonte stratégique inspirée de Voidpet Dungeon

Même jeu, même univers, mêmes créatures, sauvegardes conservées. Les mécaniques ont été alignées sur la référence (détail des sources dans `docs/RECHERCHE.md`).

## 1. Recherche

- Lu : site officiel (accueil, page Dungeon, VoidDex, fiches de créatures avec statistiques et compétences), fiche App Store, guides de joueurs (débutant et boss).
- Non lu : le wiki voidpet.wiki.gg et le wiki Fandom bloquent les accès automatisés. Ce blocage n'a pas été contourné.
- Les règles confirmées et les choix pris faute de source sont listés dans `docs/RECHERCHE.md`. Les valeurs incertaines sont regroupées dans des données faciles à modifier.

## 2. Ce qui a changé

| Domaine | Avant (V4) | Maintenant (V5) |
|---|---|---|
| Éléments | Brûlant, Poilu, Gluant, Cosmique, Glacé ; x1,5 / x0,7 | **Bois > Terre > Eau > Feu > Métal > Bois**, **x2 / x0,5**, visibles avant chaque combat (tableau complet : tes dégâts et les siens) |
| Rôles | 6 classes | 6 classes regroupées en **3 rôles** : Tank, Attaquant, Soigneur. **Les attaques ciblées doivent viser un tank vivant** (dans les deux camps), sauf attaques de zone et compétences « contourne les tanks » |
| Statuts | 11 statuts « maison » | Brûlure, Poison, **Saignement** (permanent jusqu'à purification), Étourdissement, Protection, Bouclier, Attaque +, **Défense +**, **Ralentissement**, **Vol de vie**, **Contre-attaque** (vraie riposte), Brise-armure, Rétréci, Régénération, Provocation, Glissant |
| Évolution | 8 stades | **5 stades** avec **plafonds de niveau** 20 / 35 / 50 / 65 / 80. Évoluer est obligatoire pour monter plus haut. Coût selon la rareté. L'apparence change à chaque stade (médaille, nouvelle forme, aura, forme finale et étoiles) |
| Compétences | Toutes disponibles | 1re dès le départ, **2e au niveau 5, 3e au stade II**. Puissance qui augmente avec le stade, passif éveillé au stade IV |
| Donjon principal | Expéditions de 5 étages | **Le Gouffre** : niveaux numérotés sans fin, élite tous les 5, **boss tous les 10, gardien tous les 50**, élément dominant par tranche de 10, paliers de récompenses (25 → 5000), objets sur les boss. Les expéditions restent disponibles |
| Événements | Boss mensuel | En plus : **événements hebdomadaires pilotés par des données** (4 en rotation), boss d'événement, jetons, boutique, **2 créatures exclusives** introuvables dans les œufs |
| Missions | 5 quêtes au hasard | **6 quêtes**, dont toujours : Gouffre, montée de niveau, entraînement, boss. Plus deux parmi : évolution, amélioration d'équipement, équiper, boss du jour, victoires, invocations |
| Emojis | environ 1 260 dans le code | **0** : 100 icônes vectorielles dessinées (`js/icons.js`) |

Les systèmes V4 sont conservés : équipement (sets, sous-stats, effets légendaires, éveil, recyclage, comparaison), synergies, boss du jour, coffre passif, entraînement, battle pass, ascension et formes secrètes.

## 3. Tests réellement exécutés

| Suite | Résultat |
|---|---|
| `tests/v5.js` : les 19 points demandés, dans Chromium (iPhone 13 et Pixel 7 simulés) | **29 / 29** en local, **29 / 29 sur le lien public** https://leofrtnn.github.io/Chibre-Quest/ |
| Migration d'une sauvegarde de la V4.1 en ligne vers la V5 | gemmes, créatures, objets équipés conservés ; stade VI → V |
| `tests/audit.js` : invariants v1 à v3, mis à jour pour les règles V5 | **36 / 36** |
| `tests/audit_v4.js` : systèmes v4, dont 12 boss du jour en combat réel | **30 / 30** |

Mesures relevées par `tests/v5.js` :
- **Éléments** : le même coup fait 478 dégâts sur Métal, 217 sur Bois et 125 sur Eau. Le rapport avantage / désavantage vaut environ 3,8 (attendu : 4, avec une variation aléatoire de ±8 %).
- **Ordre des tours** : en 26 tours, l'unité à VIT 300 a joué 17 fois, celle à VIT 100 six fois, celle à VIT 50 trois fois.
- **Tanks** : le mage ennemi n'a jamais été touché tant que son tank était debout. Notre soigneur n'a reçu aucun dégât tant que notre tank vivait.
- **Effets** : le saignement est toujours là après 8 tours, la brûlure a expiré, l'unité étourdie a passé son tour, la contre-attaque a blessé l'attaquant.
- **Nouvelle partie** : jouée de bout en bout avec de vrais clics (tutoriel compris). Équipe composée à la main, combat, victoire, récompenses exactes.
- **Sauvegarde** : identique après rechargement.
- **Affichage** : aucun débordement sur 11 écrans, aucun emoji ni à l'écran ni dans le code.

**Défauts trouvés par les tests et corrigés** :
- sur téléphone, le bouton « Vider » de l'écran Équipe ne pouvait pas être touché ;
- les cartes de créatures se chevauchaient dans la grille de l'écran Équipe ;
- les raccourcis de l'accueil passaient sous la rangée des boss.

## 4. Difficulté du Gouffre (combats automatiques réels, 3 essais par cas)

Équipe de 4 sans équipement, au niveau indiqué :

| Équipe | Gouffre | Victoires |
|---|---|---|
| niv 5, stade I | 5 (élite) | 3/3 |
| niv 17, stade I | 20 (boss) | 3/3 |
| niv 35, stade II | 40 (boss) | 3/3 |
| niv 65, stade IV | 80 (boss) | 3/3 |
| niv 80, stade V | 150 (gardien) | 2/3 |
| niv 80, stade V | 250 (gardien) | 0/3 |

Ces mesures ont été faites avant le dernier renfort des boss (+30 % de PV), qui n'a pas été remesuré. Les ennemis gagnent 0,85 niveau par niveau du Gouffre, alors que l'XP, le Jus et les cristaux limitent la progression de l'équipe. Les murs arrivent donc avant d'atteindre ces niveaux d'équipe. Au-delà du niveau 150 environ, il faut de l'équipement, de l'ascension et de l'entraînement.

## 5. Limites connues

1. Les sources principales (wikis) n'ont pas pu être lues. Les formules exactes de la référence (dégâts, taux) restent inconnues : celles du jeu sont documentées et modifiables.
2. Les sauvegardes existantes passent de 8 à 5 stades (I→I, II→II, III et IV→III, V→IV, VI à VIII→V). Une créature dont le niveau dépasse le nouveau plafond le garde, mais ne monte plus avant la prochaine évolution.
3. La simulation économique sur 8 semaines (`tests/economy.js`) n'a pas été relancée avec les nouvelles règles.
4. Tests faits sur iPhone et Android simulés, pas sur de vrais téléphones.
