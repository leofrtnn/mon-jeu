# Lueurs — Recherche sur la référence et règles retenues

Le jeu reprend la **profondeur mécanique** de Voidpet Dungeon (combat au tour par tour 4 contre 4, rôles, cinq éléments, évolution en cinq stades, équipement, donjon de milliers de niveaux, modes secondaires), avec un univers, des créatures, des noms et des graphismes entièrement originaux.

## Sources consultées

| Source | Résultat |
|---|---|
| Site officiel voidpet.com (accueil, page Dungeon, VoidDex, blog, fiches « Pet Spotlight ») | Lu |
| Fiche App Store (id 6733247800) | Lue |
| Guides de tori (note.com) : guide débutant et guide des boss | Lus |
| Guide Clashiverse | Lu, peu fiable (contredit les autres sources sur les éléments) |
| Wiki communautaire voidpet.wiki.gg | **Inaccessible** : le site bloque les accès automatisés (Cloudflare). Le blocage n'a pas été contourné. |
| Wiki Fandom | Inaccessible (protection anti-robot) ; seul un extrait de recherche a été vu |

## Ce qui est confirmé

| Règle | Source |
|---|---|
| Combats 4 contre 4 au tour par tour | App Store (« Master 4v4 battles ») |
| Trois rôles : attaquant (Fighter), tank, soigneur/soutien | Site officiel, guide tori |
| Les ennemis attaquent les tanks en priorité | Extrait Fandom (page Tank), guide tori |
| Cinq éléments en cycle : Eau > Feu > Métal > Bois > Terre > Eau | Guide tori (cycle du wuxing), identique à la demande |
| Quatre statistiques de base : attaque, défense, vitesse, endurance (endurance = points de vie) | Fiches officielles (Temperance, Rancor…) |
| Critique : augmente les dégâts **et** les soins | Guide tori |
| Ordre d'action : une jauge se remplit selon la vitesse ; l'unité agit quand elle est pleine. Les tanks sont lents. | Guide tori |
| Une créature a 1 à 3 compétences : une attaque de base, puis des compétences plus fortes avec un temps de recharge (souvent 3 tours), plus une passive | Fiches officielles, guide tori |
| L'attaque augmente les soins et les boucliers | Guide tori |
| Évolution en 5 stades ; atteindre le niveau maximum | App Store ; Fandom (pierres d'évolution tous les 10 niveaux) |
| Équipement : tête, cou, accessoire ; amélioration et promotion ; effets légendaires | Guide tori, App Store |
| Raretés Rare, Épique, Légendaire ; formes supérieures très rares (« Higher Form ») | Fiches officielles, App Store |
| Donjon de plus de 1000 niveaux, ennemis d'élite et boss | App Store ; tori joue au-delà du niveau 2500 |
| Boss à mécaniques : préparation puis gros coup suivi d'un étourdissement, invocation d'adds dont la mort blesse le boss, cumul d'attaque annulé par l'étourdissement, saignement cumulatif, malédiction mortelle à retardement | Guide des boss de tori |
| Pas de limite de tours en combat ; les dégâts sur la durée permettent de gagner à l'usure | Guide tori |
| Coffre d'objets passif (« 放置宝箱 ») et récompenses de niveau | Guide tori |
| Œufs à éclore, événements temporaires avec œufs et créatures exclusives, missions quotidiennes, passe de combat | App Store, avis joueurs |
| Les ennemis lancent en priorité leurs grosses compétences | Guide tori |

## Ce qui est incertain (choix d'implémentation modifiables)

Ces valeurs n'ont pas pu être confirmées. Elles sont définies dans `js/data/economy.js` et les fichiers de données, donc faciles à changer.

| Sujet | Choix retenu |
|---|---|
| Formule exacte des dégâts | `puissance × ATQ × ATQ / (ATQ + DÉF)` × élément × critique × variation ±5 % |
| Multiplicateur élémentaire | ×2 avec avantage, ×0,5 avec désavantage (demandé) |
| Plafonds de niveau | 20 / 40 / 60 / 80 / 100 selon le stade I à V |
| Taux d'invocation | Affichés en jeu, définis dans `summons.js` |
| Plafond du coffre passif | 12 heures |
| Clés d'entraînement | 10 par jour |
| Tentatives du boss quotidien | 3 par jour |
| Fréquence des boss du donjon | Tous les 10 niveaux, boss majeur tous les 50 |
