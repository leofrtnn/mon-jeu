# CHIBRE QUEST — Les Donjons du Zob Éternel

Un **roguelite dungeon crawler** mobile complètement absurde, avec collection de créatures et combats au tour par tour, où **tous les personnages sont des bites cartoon**.

> *Il était une fois Slipland, un royaume joyeux où toutes les bites vivaient fièrement. Mais le terrible **Seigneur Débandade** surgit du Cosmos Testiculaire avec un plan diabolique : plonger le royaume dans une **MOLLESSE ÉTERNELLE**. Toi seul, Dresseur de Zobs, peux redresser la situation. Littéralement.*

## Jouer

Aucune installation, aucun build : c'est du HTML/CSS/JS pur.

```bash
# depuis la racine du dépôt
python3 -m http.server 8000
# puis ouvrir http://localhost:8000 (sur mobile : l'IP de l'ordinateur)
```

Ouvrir `index.html` directement fonctionne aussi. Le jeu est pensé pour le mobile en mode portrait (installable comme application web) et marche aussi sur ordinateur.

## Boucle de jeu

1. **QG** : on choisit son équipe de 3, on fait évoluer ses créatures, on dépense ses ressources.
2. **Expédition** : 5 étages générés procéduralement, chacun avec sa carte à embranchements et son boss.
3. **Combats** au tour par tour, basés sur la vitesse (frise des tours visible).
4. Après les combats : **recrutement** d'ennemis vaincus, XP, butin, reliques, talents.
5. Fin de run : score, **Poils d'Or** (monnaie permanente) et gemmes → améliorations permanentes → on repart plus fort.

## Systèmes

| Système | Détail |
|---|---|
| **Créatures** | 46 espèces, 85+ formes avec évolutions, versions dorées (1/60), 12 personnalités → plus de 2000 variantes |
| **Raretés** | Commun, Rare, Épique, Légendaire, Mythique, Secret |
| **Classes** | Gardien, Assassin, Mage, Berserker, Soigneur, Barde |
| **Éléments** | Cycle à 5 : Bois > Terre > Eau > Feu > Métal > Bois (x2 / x0,5) |
| **Factions** | Ordre du Gland, Velus Sauvages, Confrérie du Prépuce, Circoncis du Néant (synergies à 2 et 3 membres) |
| **Synergies** | Faction, monotype, équipe équilibrée, Duo Couillu, Gang des Pointus, Rock'n'Rage… |
| **Combat** | Jauge de vitesse, 3 compétences par créature, recharges, critiques, esquive, boucliers, 11 statuts (Mollesse, Échauffement, Irritation cumulable, Rétréci, Capoté, Riposte…) |
| **Boss** | 5 boss d'étage + 1 boss secret, avec dialogues, phase 2 enragée et invocations |
| **Donjons** | Carte procédurale à embranchements : combats, élites, événements, trésors, boutiques, repos, salles secrètes |
| **Événements** | 16 événements à choix (Le Barbier Fou, Le Concours de Longueur, Le Gland Philosophe, La Pilule Bleue…) |
| **Équipement** | 22 objets permanents (C → Mythique) : Excalibite, Slip du Néant, Dentier de Mamie… |
| **Reliques** | 25 bonus d'équipe propres à une run |
| **Progression** | Niveaux (max 30), talents aux niveaux 5/12/20, évolutions aux niveaux 10/20, étoiles via les doublons |
| **Méta** | Arbre de la Virilité (13 améliorations permanentes avec prérequis) |
| **Rétention** | Cadeau du jour (série de 7 jours), 3 quêtes quotidiennes, 26 succès, classement, niveaux de difficulté « Raideur », 6 défis de run |
| **Gacha** | Le Distributeur de Capsules Magiques (x1 / x10, palier de pitié) |
| **Secrets** | Monsieur Zigounette (salle dorée ), Zizi Top (code secret), Seigneur Débandade (boss final), easter egg sur le logo… |
| **Sauvegarde** | Automatique (localStorage) + export/import ; les runs en cours sont reprenables |

## Nouveautés de la version 2 (« Premium »)

- **Graphismes** : chaque créature a sa signature visuelle (motifs, accessoires, regards, sourcils), clignement des yeux, aura animée selon la rareté, 7 nouveaux chapeaux.
- **Combats** : jauge de Raideur et **ultimes** avec cinématique (un par classe, noms personnalisés pour les stars), effets visuels (entailles, ondes de choc, rayons, éclairs, météores), 5 **combos de statuts** (Choc Thermique, Vapeur, Coup Bas…), indicateurs d'efficacité sur les cibles.
- **Boss** : intro cinématique, barre de vie dédiée, **3 phases**, **attaques chargées** annoncées qu'on peut interrompre (Mollesse ou 20% de PV), 2 nouveaux boss (Coffre-Bite Mimic, Le Zob Doré).
- **Donjons** : **météo** par étage (9 effets), 4 nouvelles salles (Casino, Autel, Forge, Arène), coffres piégés, 5 types de salles secrètes, 30 événements.
- **Progression** : **garde-robe** (22 chapeaux dont 4 exclusifs de boss, 7 teintures), amélioration des objets jusqu'à +5, **affinité** (5 cœurs), paliers de collection du Bitedex, maîtrise de faction, 4 talents à 3 choix et réinitialisation, 8 nouveaux succès.
- **Interface** : écran de chargement, bannières, finitions.

## Version 3 — « Slipland Premium »

Interface entièrement refaite d'après des captures de référence (structure et ergonomie reprises, univers Slipland) :
barre de navigation (Éclore · Zobs · Accueil · Boutique · Sac), accueil avec raccourcis, fiche créature, profil, équipe de 4 avec équipes sauvegardées et conseil de types, sac en grille, fiche objet, boutique, éclosion d'œufs avec taux et garantie, Dex (zobs / formes / ascension / objets / boss), classements par catégorie, paramètres.

| Système | Détail |
|---|---|
| **Évolution** | 8 stades (I → VIII), nouvelles formes aux stades III et VI, cristaux + Jus + conditions (affinité, combats, ascension), compétences renforcées, passif éveillé au VII, **8 formes secrètes** (Gland Mystique + condition spéciale) |
| **Ascension** | 1 à 5 : +10% stats, niveau max 30 → 80, bonus passifs par rang, objectif par rang, anneau visuel coloré |
| **Entraînement** | ATK / DÉF / VIT / PV, 25 niveaux chacun, maîtrises Bronze → Légende, limite de points (spécialisation), coût Minerai + Jus |
| **Équipement** | 4 emplacements (Tête, Cou, Corps, Accessoire), niveaux jusqu'à 25 avec Minerai, ascension d'objet avec doublons, 8 objets légendaires exclusifs de boss, échange d'équipement |
| **Coffre idle** | Temps réel (fonctionne jeu fermé), ouvrable dès 30 min, plein à 24 h, production par jour, objets toutes les 6 h, récolte instantanée 6 h, niveau de coffre lié à la progression |
| **Boss du jour** | 7 boss en rotation avec mécaniques uniques (épines, bouclier, rage, clones, caméléon, drain, bombe), 3 difficultés, 5 essais, paliers 33/66/100 %, récompenses à minuit |
| **Boss mensuel** | Stades croissants, butin légendaire, coffre de fin de mois |
| **Donjons à clés** | 10 clés/jour : XP Train (Jus de Zob) et donjon de Boss (Minerai, Cristaux, objets) |
| **Méta** | Battle pass 50 niveaux (gratuit + Élite), 5 quêtes du jour + grand coffre, calendrier 30 jours, missions en chaîne, Tracks en 4 catégories, paliers d'étages |

Les ressources circulent entre tous les systèmes : donjons → Minerai/Jus, boss du jour → Éclats d'ascension, coffre → équipement, expéditions → Cristaux, etc. Les anciennes sauvegardes sont migrées automatiquement.

## Version 4 — Audit, équipement profond, synergies, économie

| Domaine | Nouveautés |
|---|---|
| **Équipement** | 7 sets (bonus 2 et 4 pièces), rareté propre à chaque objet, 1 à 4 stats secondaires améliorées tous les 5 niveaux, 6 effets légendaires (Écho, Phénix, Bourreau, Vampire Royal, Tempête, Berserk), **Éveil** (rareté +1), **Reforge** (relancer une stat, changer de set), **recyclage** (unitaire ou en masse) avec verrouillage, **comparaison** (écart de puissance, comparaison de deux objets) |
| **Synergies** | Factions jusqu'à 4 membres (bonus doublé), éléments (Monotype, Arc-en-Zob, Thermostat, Éponge Velue), 14 duos d'espèces, chef d'équipe (passif selon la classe), 5 combos de compétences enchaînées |
| **Boss & donjons** | 5 nouveaux boss du jour (12 au total) avec mécaniques d'adaptation (armure élémentaire, carapace, anti-soin, hâte, miroir), donjons en 3 difficultés (Normal / Héroïque / Légendaire), nouveau Donjon d'Équipement (cibler un set), 4 salles rares (Bibliothèque, Bar des Zobs, Puits, Trésor Maudit), 4 événements à embranchements |
| **Économie** | Formules centralisées (`G.ECO`), coffre plafonné, courbe d'XP plus longue après 30, coûts d'évolution/ascension revus, battle pass à 250 pts/niveau, Glands Mystiques accessibles |
| **Qualité** | Cache des SVG, limite de particules, rendu différé hors écran, transitions glissées entre onglets |

### Tests automatisés

Avec un serveur local (`python3 -m http.server 8765`) et Playwright :

```bash
node tests/audit.js          # 36 invariants des systèmes v1-v3 (rendu, stats, probabilités, coffre hors ligne, migrations…)
node tests/audit_v4.js       # 30 vérifications v4 (sets, sous-stats, éveil, recyclage, synergies, 12 boss en combat réel, événements…)
node tests/economy.js 56 assidu   # simulation de 8 semaines de progression (ou « casual »)
```


## Version 5 — Refonte stratégique (inspirée des mécaniques de Voidpet Dungeon)

- **5 éléments** : Bois > Terre > Eau > Feu > Métal > Bois. Dégâts x2 avec l'avantage, x0,5 avec le désavantage. Le tableau des avantages s'affiche avant chaque combat.
- **3 rôles** : Tank, Attaquant, Soigneur. Les attaques ciblées doivent viser un tank vivant, sauf attaques de zone et compétences « contourne les tanks ».
- **Statuts** : brûlure, poison, saignement permanent, étourdissement, protection, attaque +, défense +, ralentissement, vol de vie, contre-attaque…
- **Évolution en 5 stades**, niveau maximum 20 / 35 / 50 / 65 / 80. Compétences débloquées au niveau 5 et au stade II.
- **Le Gouffre** : donjon principal sans fin, boss tous les 10 niveaux, gardiens tous les 50, paliers de récompenses.
- **Événements hebdomadaires** pilotés par des données, avec boss, jetons, boutique et créatures exclusives.
- **6 quêtes du jour**, dont toujours : franchir des niveaux du Gouffre, monter de niveau, s'entraîner, vaincre un boss.
- **Aucun emoji** : 100 icônes vectorielles dessinées (`js/icons.js`).

Tests : `node tests/v5.js` (les 19 points demandés). Recherche : `docs/RECHERCHE.md`. Rapport : `RAPPORT_V5.md`.

## Version 13 — Combats, dessin des Zobs, lignées uniques
- Scène de combat recomposée : perspective légère, grands personnages sans chevauchement, PV compacts, frise des tours, zone de compétences fixe.
- Animations d'élan, d'impact, de soin, de charge, 6 K.O. différents, victoire ; sons distincts par type d'action.
- 48 lignées dessinées à la main : 7 formes par Zob, 336 dessins tous différents, métamorphose propre à chaque Zob.
- Vie hors combat : respiration, clignement, mouvement propre à la forme, réaction au toucher.

Tests : `node tests/v13.js`. Rapport : `RAPPORT_V13.md`.

## Version 12 — Progression, Bulbiz, tutoriel, formes évoluées
- Choix du starter (3 communs) et tutoriel interactif des niveaux 1 à 10 avec déblocage progressif.
- Formes 6 et 7 : anatomies propres à 6 lignées × 3 variantes (dragon, titan, séraphin, bête, kraken, golem).
- Bulbiz dans les coffres dès les étages 1 / 160 / 380 / 620, progression rééquilibrée et simulée (3 profils).
- Tracks fiables, 7 noms par Zob, recyclage supprimé, « Poils de couilles », cache de rendu.

Tests : `node tests/v12.js`, `node tests/tuto12.js`. Simulation : `node tools/sim12.js`. Rapport : `RAPPORT_V12.md`.

## Version 11 — Interface lumineuse, combats enchaînés, évolutions, son
- Combat auto qui enchaîne les étages (entracte, arrêt, équipe), étage suivant direct, bouton Quitter avec confirmation et pause.
- Barres modernes (fin des barres en forme de bite), décors par zone (lobby, menus, combats), icônes à contour blanc redessinées.
- Navigation par glissement (onglets et pages), souris et clavier sur ordinateur.
- Mutations par lignée pour les 7 formes, nouvelle mise en scène d'évolution, objets plus drôles selon la rareté.
- Musique et effets sonores refaits (6 ambiances, fondus, réglages).

Tests : `node tests/v11.js`. Rapport : `RAPPORT_V11.md`.

## Version 10 — 7 formes, Bulbiz, 10 000 étages, comptes et classement en ligne
- 7 formes par Zob (formes 6 et 7 aux niveaux 100 et 200), morphologie propre à chaque Zob.
- 4 types de Bulbiz (un par paire d'évolutions), uniquement dans les coffres, selon l'étage.
- 10 000 étages, « Goutte de sperme », nouvelles barres en forme de bite, objets et inventaire refaits, invocation retravaillée.
- Compte obligatoire et classement réel : backend Supabase (Auth + PostgreSQL). Schéma et règles de sécurité : `server/schema.sql`. Configuration publique : `js/online-config.js`.

Tests : `node tests/v10.js` · en ligne (vrai serveur) : `node tests/online10.js` puis `tools/cleanup_test_accounts.sql`. Rapport : `RAPPORT_V10.md`.

## Version 9 — 5 formes, Bulbiz, combats, bande-son

- **5 formes par Zob** : forme 1 commune à tous, puis transformation anatomique jusqu'à une forme finale unique. Plafonds 20/30/40/50/200, maîtrise au niveau 60.
- **Bulbiz** (basique, rare, royal) : uniquement dans les coffres, selon l'étage atteint (table configurable `G.BULBIZ_LOOT`).
- **Écran d'évolution** côte à côte et animation en 5 temps.
- **Combats** : décor de salle de bain, noms retirés, fiche par appui long, barres de vie en forme de bite, Zobs plus grands.
- **Bande-son originale** (accueil, combat, boss) et volumes réglables.

Tests : `node tests/v9.js` · planches des formes : `node tests/forms9.js <dossier>`. Rapport : `RAPPORT_V9.md`.

## Version 7 — Respect strict du jeu de référence

- **Mécaniques inventées supprimées** : météo, expéditions et leurs événements aléatoires, arbre de la Virilité, succès, défis d'étages, ultimes, combos, natures, factions, synergies, talents, entraînement de statistiques, formes secrètes, sets et sous-stats d'objets, codes secrets, garde-robe.
- **XP** : aucun gain en combat. Le Jus de Zob (potion d'XP) se donne à la main depuis la fiche du Zob. Les étages normaux ne donnent ni XP ni objet ; les étages de boss donnent les récompenses de progression.
- **Équipement** : 4 emplacements (Tête, Cou, Mains, Pieds), visibles sur le Zob ; il s'obtient sur les boss, dans les coffres et en récompense.
- **Combats lisibles** : séquence claire (qui joue, quelle compétence, quelle cible), journal du combat, barre de tour, vitesses Normale / Accélérée / Rapide ; ton équipe à gauche, les ennemis à droite.
- **Invocation « Bite à branler »** : on la branle, le sperme révèle le Zob obtenu.
- **Ascension par Vœux**, entraînement XP TRAIN / BOSS avec 10 clés.

Tests : `node tests/v7.js`. Rapport : `RAPPORT_V7.md`.

## Version 6 — Équipements visibles, boss quotidien à paliers, refonte graphique

- **Équipement à 6 emplacements** (tête, cou, main gauche, main droite, pied gauche, pied droit), dessiné en calques sur chaque Zob ; les Zobs n'ont aucun objet sur leur apparence de base. 67 objets de commun à mythique, comparaison, plafonds anti-abus.
- **Boss quotidien à paliers** : le Couillosaure. Paliers sans limite, 5 essais par jour, reset à 20 h, dégâts cumulés, 4 tranches de récompenses, coffre de palier. Il alterne deux attaques et sa rage monte à chaque tour.
- **Équilibrage** simulé par vrais combats (`tests/balance.js`) ; effets en % des PV plafonnés contre les boss.
- **Refonte graphique** : thème commun, panneaux en verre, boutons en relief, transitions rapides, option « Animations réduites ».
- **Menus audités** bouton par bouton (`tests/menus.js`) ; doublons regroupés.

Tests : `node tests/v6.js` · `node tests/menus.js` · `node tests/balance.js`. Rapport : `RAPPORT_V6.md`.

## Architecture

```
index.html          Coquille de l'application
css/style.css       Direction artistique, animations, mise en page responsive
js/data.js          Tout le contenu : créatures, compétences, objets, reliques, boss, biomes, succès…
js/core.js          Utilitaires, audio synthétisé (WebAudio), sauvegarde, stats, quêtes, collection
js/render.js        Créatures en SVG procéduraux (corps, visages, expressions, chapeaux, armes), décors, particules
js/units.js         Calcul des stats, synergies, création des unités de combat
js/ui.js            Primitives d'interface : écrans, transitions, modales, dialogues
js/combat.js        Moteur de combat au tour par tour + IA + animations
js/dungeon.js       Runs, génération de carte, salles, récompenses, recrutement, fin de run
js/events.js        Événements aléatoires
js/screens.js       Écrans : titre, QG, Bitedex, équipe, sac, arbre, distributeur, quêtes, succès, classement, réglages
js/meta.js          Systèmes v3 : ressources, évolution, ascension, entraînement, coffre, boss du jour, battle pass, œufs, missions, migration
js/ui3.js / ui3b.js Interface v3 (accueil, créatures, équipe, boutique, éclosion, dex, etc.)
js/v4.js            Systèmes v4 : sets, sous-stats, effets légendaires, éveil, synergies, combos, nouveaux boss, salles rares, événements
js/ui4.js           Interface v4 : fiche objet, comparaison, recyclage, synergies, transitions
css/v4.css          Style v4
tests/              Audits automatisés et simulation économique
css/v3.css          Style de l'interface v3
js/main.js          Démarrage
```

Pour ajouter du contenu, tout se passe dans `data.js` : une nouvelle créature, c'est un appel `S({...})` avec son apparence, ses compétences et ses répliques. Le rendu est entièrement procédural, donc aucun asset graphique à dessiner.

## Codes secrets

Il y en a plusieurs, à entrer dans les paramètres. Indice : un groupe de rock barbu…

## Jouer en ligne (GitHub Pages)

Le workflow `.github/workflows/pages.yml` publie le jeu à chaque push sur `main`.
Activation (une seule fois) : **Settings → Pages → Build and deployment → Source : « GitHub Actions »**.
Le jeu est ensuite disponible sur `https://<utilisateur>.github.io/mon-jeu/`.
