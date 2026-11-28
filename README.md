# 🍆 CHIBRE QUEST — Les Donjons du Zob Éternel

Un **roguelite dungeon crawler** mobile complètement absurde, avec collection de créatures et combats au tour par tour, où **tous les personnages sont des bites cartoon**.

> *Il était une fois Slipland, un royaume joyeux où toutes les bites vivaient fièrement. Mais le terrible **Seigneur Débandade** surgit du Cosmos Testiculaire avec un plan diabolique : plonger le royaume dans une **MOLLESSE ÉTERNELLE**. Toi seul, Dresseur de Zobs, peux redresser la situation. Littéralement.*

## ▶️ Jouer

Aucune installation, aucun build : c'est du HTML/CSS/JS pur.

```bash
# depuis la racine du dépôt
python3 -m http.server 8000
# puis ouvrir http://localhost:8000 (sur mobile : l'IP de l'ordinateur)
```

Ouvrir `index.html` directement fonctionne aussi. Le jeu est pensé pour le mobile en mode portrait (installable comme application web) et marche aussi sur ordinateur.

## 🎮 Boucle de jeu

1. **QG** : on choisit son équipe de 3, on fait évoluer ses créatures, on dépense ses ressources.
2. **Expédition** : 5 étages générés procéduralement, chacun avec sa carte à embranchements et son boss.
3. **Combats** au tour par tour, basés sur la vitesse (frise des tours visible).
4. Après les combats : **recrutement** d'ennemis vaincus, XP, butin, reliques, talents.
5. Fin de run : score, **Poils d'Or** (monnaie permanente) et gemmes → améliorations permanentes → on repart plus fort.

## 🧠 Systèmes

| Système | Détail |
|---|---|
| **Créatures** | 46 espèces, 85+ formes avec évolutions, versions dorées (1/60), 12 personnalités → plus de 2000 variantes |
| **Raretés** | Commun, Rare, Épique, Légendaire, Mythique, Secret |
| **Classes** | Gardien, Assassin, Mage, Berserker, Soigneur, Barde |
| **Types** | Cycle à 5 : Brûlant > Poilu > Gluant > Cosmique > Glacé > Brûlant (la douche froide calme tout) |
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
| **Secrets** | Monsieur Zigounette (salle dorée ✨), Zizi Top (code secret), Seigneur Débandade (boss final), easter egg sur le logo… |
| **Sauvegarde** | Automatique (localStorage) + export/import ; les runs en cours sont reprenables |

## ✨ Nouveautés de la version 2 (« Premium »)

- **Graphismes** : chaque créature a sa signature visuelle (motifs, accessoires, regards, sourcils), clignement des yeux, aura animée selon la rareté, 7 nouveaux chapeaux.
- **Combats** : jauge de Raideur et **ultimes** avec cinématique (un par classe, noms personnalisés pour les stars), effets visuels (entailles, ondes de choc, rayons, éclairs, météores), 5 **combos de statuts** (Choc Thermique, Vapeur, Coup Bas…), indicateurs d'efficacité sur les cibles.
- **Boss** : intro cinématique, barre de vie dédiée, **3 phases**, **attaques chargées** annoncées qu'on peut interrompre (Mollesse ou 20% de PV), 2 nouveaux boss (Coffre-Bite Mimic, Le Zob Doré).
- **Donjons** : **météo** par étage (9 effets), 4 nouvelles salles (🎰 Casino, 🗿 Autel, ⚒️ Forge, 🏟️ Arène), coffres piégés, 5 types de salles secrètes, 30 événements.
- **Progression** : **garde-robe** (22 chapeaux dont 4 exclusifs de boss, 7 teintures), amélioration des objets jusqu'à +5, **affinité** (5 cœurs), paliers de collection du Bitedex, maîtrise de faction, 4 talents à 3 choix et réinitialisation, 8 nouveaux succès.
- **Interface** : écran de chargement, bannières, finitions.

## 🗂️ Architecture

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
js/main.js          Démarrage
```

Pour ajouter du contenu, tout se passe dans `data.js` : une nouvelle créature, c'est un appel `S({...})` avec son apparence, ses compétences et ses répliques. Le rendu est entièrement procédural, donc aucun asset graphique à dessiner.

## 🔑 Codes secrets

Il y en a plusieurs, à entrer dans les paramètres. Indice : un groupe de rock barbu…

## 🌐 Jouer en ligne (GitHub Pages)

Le workflow `.github/workflows/pages.yml` publie le jeu à chaque push sur `main`.
Activation (une seule fois) : **Settings → Pages → Build and deployment → Source : « GitHub Actions »**.
Le jeu est ensuite disponible sur `https://<utilisateur>.github.io/mon-jeu/`.
