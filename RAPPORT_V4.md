# Slipland v4 — Rapport d'audit et d'évolution

## 1. Audit de la v3 : bugs trouvés et corrigés

| # | Problème | Gravité | Correction |
|---|---|---|---|
| 1 | Les ennemis profitaient de l'évolution des créatures du joueur (un Popaul ennemi frappait 55 % plus fort si ton Popaul était au stade VIII) | Haute | Le bonus d'évolution ne s'applique qu'aux créatures du joueur |
| 2 | Les ennemis affichaient les chapeaux, l'aura et l'anneau d'ascension du joueur | Moyenne | Rendu « neutre » pour les ennemis |
| 3 | Inflation du coffre : son niveau grimpait sans limite (+1 par boss), production ×50 après 6 semaines | Haute | Croissance en racine carrée, plafond niveau 60 |
| 4 | Poids de tirage d'objets négatifs avec un gros bonus de rareté | Moyenne | Bonus plafonné, communs toujours possibles |
| 5 | Migration v2 : stade max non repris (mission « stade III » bloquée) | Moyenne | Synchronisation à la migration |
| 6 | Sauvegardes incomplètes : compteur d'objets invalide | Faible | Réparé à la migration |
| 7 | L'ancienne fiche détaillée utilisait l'ancien système d'évolution (stade et forme désynchronisés) | Haute | Redirige vers le nouveau système 8 stades |
| 8 | Dégâts sur la durée en % des PV max : énormes contre les boss à grosse vie, et ignoraient l'armure | Haute | ×0,3 contre les boss, armure/résistance appliquées |
| 9 | Une boucle de combat pouvait continuer si son écran disparaissait | Faible | Arrêt propre |
| 10 | Un combat annexe qui se terminait pouvait écraser une partie en cours | Faible | Restauration conditionnelle |

Vérifiés et sans bug : timers hors ligne (coffre plafonné à 24 h, horloge reculée → 0, fermé avant 30 min, production exacte sur 24 h), taux des œufs (100 %), 100 récompenses de battle pass, calendrier 30 jours, migration idempotente, interactions évolution / ascension / entraînement / équipement (stade VIII bloqué sans ascension, niveau max 80 à ★5, plafonds d'entraînement, un objet par emplacement).

## 2. Nouveautés v4

- **Équipement** : 7 sets (bonus 2 et 4 pièces), rareté propre à chaque objet, 1 à 4 sous-stats améliorées tous les 5 niveaux, 6 effets légendaires, éveil (rareté +1), reforge, recyclage unitaire ou en masse (avec verrou), comparaison (gain de puissance, comparaison côte à côte).
- **Synergies** : factions jusqu'à 4 membres, 4 synergies d'éléments, 14 duos d'espèces, chef d'équipe, 5 combos de compétences.
- **Boss & donjons** : 5 nouveaux boss du jour à mécanique d'adaptation (12 au total), donjons en 3 difficultés, Donjon d'Équipement ciblant un set, 4 salles rares, 4 événements à embranchements (jusqu'à 3 niveaux).
- **Économie** : formules centralisées (`G.ECO`) utilisées par le jeu et par la simulation.
- **Qualité** : cache des SVG, limite de particules, rendu différé hors écran, transitions glissées.

## 3. Tests exécutés (résultats réels)

| Suite | Résultat |
|---|---|
| `tests/audit.js` — invariants v1-v3 | ✅ 36 / 36 |
| `tests/audit_v4.js` — systèmes v4, dont 12 boss du jour en combat réel | ✅ 30 / 30 |
| Nouvelle partie complète (titre → tuto → QG → expédition → combat → récompenses) | ✅ 0 erreur |
| Migration d'une sauvegarde v2 + écrans v3 (accueil, coffre, créature, évolution, ascension) | ✅ 0 erreur |
| Équipe, boss du jour, boss mensuel, donjons, BP, quêtes, missions, tracks, classement, dex, paramètres, boutique, œufs, sac | ✅ 0 erreur |
| Salles de donjon v2 (casino, autel, forge, arène, trésor, secret) | ✅ 0 erreur |
| Interface v4 (fiche objet, reforge, comparaison, éveil, sélecteur, recyclage, synergies, donjon d'équipement, 4 salles rares, embranchements) | ✅ 0 erreur |
| Difficulté du boss du jour (9 combats, équipe niv. 15) | Normal 70-89 %, Difficile 33-41 %, Cauchemar 13-24 % |
| Simulation économique 56 jours | voir §4 |

Note : le test « armure du Titan » a d'abord échoué. C'est ce qui a révélé le bug n°8 ; il passe après la correction.

## 4. Simulation économique (56 jours, avant le dernier recalibrage du boss du jour)

- **Avant correctifs** : équipe au maximum (niv 80, stade VIII, ★5) en 14 jours, 19 M de Jus et 2,4 M de Minerai inutilisés, battle pass bouclé en 7 jours.
- **Après, joueur assidu** : niv 39 (J7), 50 (J14), 62 (J28), 75 (J56) ; ascension ★4,75 et stade VII en moyenne à J56. Jus et Minerai entièrement dépensés, battle pass complété vers J28.
- **Après, joueur occasionnel** : niv 64 et ★4 à J56, aucun blocage dur.
- **Glands Mystiques** : environ 1 tous les 9-12 jours, donc une forme secrète accessible vers 1 mois.

## 5. Problèmes restants / limites connues

1. La simulation économique **modélise** les revenus des expéditions (étage estimé selon le niveau) au lieu de jouer les combats : c'est une estimation.
2. Le joueur simulé ne dépense pas ses gemmes : environ 19 000 💎 s'accumulent en 8 semaines. Elles servent en jeu (œufs, pass Élite, boutique), mais il faudra peut-être un puits de gemmes supplémentaire.
3. Cristaux et Éclats restent excédentaires pour 4 créatures. Ils servent à faire progresser le reste de la collection et à l'éveil d'objets, mais un convertisseur pourrait être utile.
4. Le dernier recalibrage du boss du jour (PV ×0,8) n'a pas été repassé dans la simulation de 56 jours.
5. Performances : le cache SVG accélère la génération ×20, mais l'essentiel du temps d'affichage (75 ms pour l'écran Zobs, 153 ms pour l'écran Équipe en headless) vient de la mise en page. Non mesuré sur un vrai téléphone.
6. Les tests n'ont pas été lancés sur iOS/Android réels, seulement dans Chromium headless (400×860).
7. Classement et parrainage restent locaux (pas de serveur).
