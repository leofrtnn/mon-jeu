# Slipland V8 — Grosse refonte : menus, graphismes, combats, compétences, équilibrage, récompenses

Règle de départ inchangée : **aucune mécanique inventée**. Chaque changement porte sur la présentation, l'ergonomie, les animations, les illustrations, la lisibilité, l'équilibrage des systèmes existants, ou sur la fidélité à Voidpet Dungeon.

**Nouvelle source officielle trouvée : le VoidDex et le blog de voidpet.com.**
- Le VoidDex donne, pour chacun des 60 Voidpets, son élément et le nom de ses 3 compétences.
- Les 10 fiches « Pet Spotlight » du blog donnent le kit complet de 10 Voidpets légendaires : passif, effets, recharges et statistiques de base.
- S'y ajoutent tes captures : Apathy, Spite, l'XP Train, les écrans de récompenses et d'équipe.

---

## 1. Améliorations graphiques réalisées

- **Zobs retravaillés** :
  - les yeux ont maintenant un iris coloré, une pupille, un grand et un petit reflet ;
  - le corps a du volume : ombre portée sous le gland, ombre de contact au-dessus des bourses, liseré de lumière sur un côté et ombre de l'autre, léger grain de peau ;
  - les silhouettes restent les mêmes, donc les Zobs restent immédiatement reconnaissables.
- **Illustrations originales en SVG** :
  - potion d'XP (Jus de Zob), Minerai de Burne (amas de cristaux bleus), Pierre d'Évolution (cristal violet à œil), Vœu (étoile filante dorée), Gemme, Clé de donjon, Fragment, Coffre ;
  - elles sont utilisées dans le sac, les écrans de récompenses et l'ouverture du coffre.
- **Raretés traitées graphiquement**, et pas seulement par une couleur :
  - Commun : pierre claire ;
  - Rare : azur avec halo ;
  - Épique : améthyste avec reflet qui balaie l'objet ;
  - Légendaire : or, reflet rapide et rayons tournants ;
  - Mythique : prisme aux couleurs changeantes avec halo rose.
  - C'est appliqué aux cartes d'objets, aux emplacements d'équipement, aux tuiles de récompense et aux ressources du sac.
- **Écrans de récompenses** : grille de tuiles illustrées qui apparaissent une par une avec un rebond, triées de la moins rare à la plus rare. Les légendaires et mythiques ont des rayons et leur quantité est colorée. Même rendu pour l'ouverture du coffre, les donjons et les étages de boss.
- **Arrière-plans des menus** : halos de lumière, ombre de profondeur et particules lumineuses qui dérivent lentement, sur chaque écran (fond jamais uni).
- **Boutons** : reflet nacré, enfoncement net quand on appuie.
- **Combats** :
  - recul avec flash blanc sur la cible touchée (vers la gauche ou la droite selon le camp) ;
  - dégâts et critiques en gros chiffres très contrastés ; soins en vert précédés de « + » ; boucliers en bleu ;
  - étiquettes d'effets vertes pour les améliorations, rouges pour les affaiblissements, avec un contour de la même couleur sur les icônes de statut ;
  - barres de vie en dégradé vert, jaune ou rouge selon les PV, avec texte détouré ;
  - un Zob K.O. passe en gris transparent ; celui qui agit a un halo doré.
- L'option « Animations réduites » coupe aussi toutes les nouvelles animations.

## 2. Menus corrigés

- **Le bouton rouge de l'accueil (« COMBATTRE · ÉTAGE n ») ouvre directement l'écran d'équipe.** L'écran intermédiaire du Gouffre est supprimé du parcours.
- Sur l'écran d'équipe, sans étape supplémentaire :
  - voir tous ses Zobs et leur apparence ;
  - composer l'équipe ;
  - ouvrir la **fiche** d'un Zob avec le bouton « i » : stats, compétences, équipement, niveau, évolution, ascension ;
  - toucher un Zob de l'équipe : « Fiche & améliorer » ou « Stats & compétences » ;
  - le retour de la fiche ramène à l'équipe.
- Infos d'étage et paliers : bouton « ÉTAGE n » dans l'équipe, ou toucher le nom de la zone sur l'accueil. Une pastille apparaît quand un palier est à récupérer.
- Après une victoire, « Niveau suivant » ramène directement à l'équipe de l'étage suivant.
- **Pastilles seulement pour de vraies actions** :
  - sur un Zob, seulement s'il peut réellement monter de niveau (Jus suffisant), évoluer ou faire son ascension ;
  - sur ENTRAÎNEMENT, seulement s'il reste des clés.
- Sac :
  - le doublon « Vœu » est supprimé ;
  - le bouton « Sets » est supprimé (les sets n'existent plus) ;
  - les monnaies devenues inutiles (Poussière de Slip, Poils d'Or, Glands) sont masquées.

## 3. Compétences adaptées à chaque Zob

Les 48 Zobs (46 de base et 2 exclusifs d'événement) ont **chacun un passif et 3 compétences uniques**. Plus aucune compétence générique n'est partagée.

Le tableau complet est dans `docs/KITS_V8.md` : pour chaque Zob, le Voidpet de référence, la raison du choix, le passif et les compétences avec leur nom officiel.

| Fidélité | Zobs |
|---|---|
| **Kit officiel complet** (fiche officielle : passif, effets, recharges, stats de base) | Braquemart → Humble, Jean-Michel → Temperance, Biroute → Dauntless, Dardevil → Rapture, Chibrosaure → Malice, Bigorneau → Rancor, Zigoto → Denial, Zoblunaire → Chastity, Glandalf → Bummer, Zeus → Higher Form Down Bad |
| **Vu sur tes captures** | Burnasse → Apathy (Coup de Sabot, Empalement, Bélier, passif « retire un affaiblissement »), Phallussine → Spite (Laser : soins réduits ; Coup dans le Dos : contourne le tank) |
| **Effets déduits des noms officiels et du rôle** (le VoidDex ne donne que les noms) | Zboub → Abandonment, Paf → Rejection, Kékette → Sad, Vergette → Sonder, Tête de Nœud → Sadge, Popaul → Anger, Lavazob → Panic, Mandrin → Pain, Engin → Determination, Zobert → Devotion, Biroute Lée → Greed, Bitezilla → Defiance, Zizitop → Wrath, Petit Zizi → Anxious, Zgeg → Curious, Morpion → Cringe, Bistouquette → Merry, Bout d'Chou → Jealous, Pinocchibre → Mischief, Popol → Wonder, Kiki → Nostalgia, Teub → Resistance, Spéléo → Salty, Prépuce → Sanctimony, Débandade → Sloth, Quéquette → Envy, Astrobite → Disdain, Chibrator → Judgement, Trique → Paranoia, Teubinator → Pride, Maître Zobi → Lust, Phallus Divin → Glee, Comète → Desperate, Zigounette → Envy (variante), Zob Éclipsé → Estrangement, Braisouille → Gluttony |

**Méthode** :
- même élément et même rôle quand c'est possible, sinon le Voidpet le plus proche, avec la raison indiquée ;
- les rôles sont vérifiés sur tes captures d'équipe : Resistance et Determination sont des tanks, Merry est un support ;
- les noms des compétences sont des adaptations françaises qui gardent le sens ;
- pour les Voidpets documentés, le profil de statistiques de base (attaque, défense, vitesse, endurance) est appliqué au Zob.

**Effets ajoutés au moteur de combat, tous issus de la référence** :
- dégâts sur la durée calculés en % des dégâts infligés ;
- attaque réduite, soins réduits, vitesse augmentée ;
- dégâts x2 contre un boss ou un tank (Gravity Beam) ;
- un coup de plus par affaiblissement (Sludge Cannon) ou sur les cibles affaiblies (Barbed Whirl) ;
- défense ignorée selon les affaiblissements (Impaling Stab) ;
- dégâts selon les PV max et soin par cible touchée (Temperance) ;
- dégâts en trop qui rebondissent sur les autres ennemis (Belly Roll) ;
- « Quitte ou Double » : x1, x2, x4 (Rapture) ;
- attaque commune de toute l'équipe (Focus Fire) ;
- combos débloqués : Sabotage → Lacérer, Déchirer → Décimer (Malice) ;
- action supplémentaire (Growth Spurt) ;
- blocage de la première attaque ennemie (Denial) ;
- dégâts croissants sur tous les ennemis au début de chaque tour (Bummer) ;
- Malaise qui se propage à la mort de la cible ;
- Dîme qui frappe puis soigne 2 tours plus tard (Chastity) ;
- Ondulation automatique à chaque mort (Humble) ;
- compétence qui ne se recharge pas après un gros coup (Rancor) ;
- premier tour garanti avec une première attaque de zone (Down Bad) ;
- retrait d'améliorations, prolongation d'affaiblissements, retrait d'un affaiblissement à chaque tour (Apathy).

## 4. Ajustements d'équilibrage

Mesurés par de vrais combats automatiques avec `tests/sim8.js` :
- chaque Zob avec trois coéquipiers fixes, à deux difficultés (étages 30 et 38) ;
- 7 compositions à synergie.

| Problème mesuré | Correction |
|---|---|
| Zeus (Down Bad) : 100 % de victoires, 82 % de PV restants | Bond 1,0 → 0,85, Ruée 1,4 → 1,2, bonus de vitesse réduit, première attaque de zone à 50 % |
| Zizitop (Wrath) : 100 % | Aura d'attaque +20 % → +10 %, Supernova 1,3 → 1,05 |
| Jean-Michel (Temperance) : 83 % sur l'étage difficile | Dégâts selon les PV 0,22 → 0,15 |
| Glandalf (Bummer) trop faible, équipe « dégâts sur la durée » à 20 % | Mauvaises Ondes 0,12 → 0,20, Dégonflage et Malaise renforcés, attaque de base +10 % |
| Engin, Teub, Paf, Pinocchibre, Astrobite, Quéquette, Popol, Burnasse, Bigorneau sous la moyenne | Hausses ciblées de 10 à 20 % sur leurs compétences signature, boucliers +10 points |
| Bout d'Chou (commun) trop fort grâce à son buff d'équipe | Buff d'attaque 2 tours → 1 tour |

**Résultat sur l'étage 38** :
- la plupart des Zobs ont entre 40 et 75 % de victoires ; les légendaires et mythiques sont devant ;
- les compositions comptent : « Brûlure » (Dauntless + brûleurs) 100 %, « Affaiblissements » (Denial + Rancor) 75 %, « Tank + soins » 50 %, contre 0 % pour les quatre communs de départ ;
- les équipes fortes le sont donc par leur composition.

## 5. Changements économiques

Mesurés avec `tests/eco8.js`.

| Monnaie | Utilité | Changement |
|---|---|---|
| Jus de Zob (XP) | Monter les niveaux (donné à la main) | **XP Train : une clé ≈ un niveau** du niveau moyen de l'équipe : 11 000 au niveau 40, 62 000 au niveau 70, comme les 70,8K par clé de ta capture. Avant, monter un seul Zob du niveau 65 à 80 demandait environ 20 jours ; maintenant, environ 6 jours pour une équipe complète. |
| Minerai de Burne | Niveaux d'objets | Donjon Boss : 800 → 1 500 par clé au niveau 40. Le recyclage rend uniquement du minerai (80 / 160 / 320 / 640 selon la rareté). |
| Pierres d'évolution | Évolutions | Inchangé (environ 5,5 par jour en milieu de partie, soit une évolution majeure par semaine environ) |
| Vœux | Ascension (1 à 5) | Inchangé (environ 1,2 par jour) |
| Gemmes | Invocations, recharge des clés | Inchangé (environ 270 par jour, soit 1 à 2 invocations) |
| Poussière de Slip | Ne servait plus | **Supprimée** : convertie en minerai (×5) dans les sauvegardes et dans toutes les récompenses |

Les sources de récompenses de base ne bougent pas : boss, coffres, progression, entraînement.

## 6. Bugs corrigés

- Une condition « Éclair » avait été insérée au milieu de la chaîne de choix des cibles. Corrigé.
- Sac : doublon « Vœu » et bouton « Sets » orphelin supprimés.
- Bouton rouge : le libellé « NIVEAU n » était coupé.
- Écran d'équipe : la collection était presque masquée sur téléphone. L'en-tête est compacté et la grille défile.
- Les 2 Zobs exclusifs d'événement n'avaient pas de kit : c'est corrigé.
- Une compétence qui affaiblit sans faire de dégâts n'appliquait pas son effet aux ennemis. Corrigé.
- Quitter l'écran pendant l'animation d'invocation n'affiche plus de révélation fantôme (déjà corrigé en V7, vérifié).

## 7. Tests effectués

| Suite | Résultat |
|---|---|
| `tests/v8.js` : bouton rouge → équipe, fiche depuis l'équipe et retour, kits, effets, blocage réel « Non Merci », récompenses illustrées, sac, économie, sauvegarde, combat | 17/17 |
| `tests/kits.js` : 48 kits, 96 combats réels, compétences uniques | 48/48, aucune erreur (5 compétences de soutien n'ont simplement pas été nécessaires dans ces combats courts) |
| `tests/sim8.js` et `tests/eco8.js` | voir sections 4 et 5 |
| `tests/v7.js` | 22/22 |
| `tests/v6.js` | 41/41 (test « stats » adapté : sans sous-stats, un objet change au moins 2 statistiques) |
| `tests/v5.js` | 29/29 |
| `tests/menus.js` (chaque bouton de chaque écran, retours, fenêtres) | voir la publication |
| Affichage mobile (iPhone 13, captures) | contrôlé |

**Ce qui reste à décider de ton côté** :
- Pour 36 Zobs, les effets sont déduits des noms officiels : si tu as des captures des descriptions de compétences en jeu, envoie-les et je les rendrai exacts.
- Les Vivids restent en attente, faute de connaître leurs effets exacts.
