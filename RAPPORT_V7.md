# Slipland V7 — Respect strict du jeu de référence

Sources utilisées pour vérifier chaque mécanique :
- **tes 20 captures d'écran** : accueil, entraînement (XP Train / Bosses), fiche objet, choix d'équipement, vivids, fiche du Zob, évolution, ascension, statistiques, combat, équipe, récompenses ;
- les articles publics consultés avant la V7 (blog officiel, articles de joueurs). Le wiki est bloqué pour les robots et je n'ai pas contourné ce blocage.

Règle suivie : **si une mécanique n'est pas confirmée, elle n'est pas ajoutée**. Les points que je n'ai pas pu confirmer sont listés à la fin.

---

## 1. Mécaniques SUPPRIMÉES (inventées, absentes de la référence)

| Mécanique | Pourquoi | Ce qu'elle devient |
|---|---|---|
| Météo des étages | Aucune météo dans la référence | Supprimée (combat, bannière, encyclopédie) |
| Expéditions (salles, reliques, casino, boutique de run, événements aléatoires) | Absentes de l'accueil de référence : le jeu se joue en étages du Gouffre | Bouton retiré ; l'ancien lien mène au Gouffre ; les runs en cours sont effacés |
| Événements aléatoires inventés (coach, choix A/B…) | Liés aux expéditions | Supprimés avec elles |
| Arbre de la Virilité et Poils d'Or | Pas de système d'améliorations permanentes dans la référence | Écran retiré ; les Poils d'Or sont convertis en minerai |
| Succès | Absents de l'accueil de référence | Écran retiré (les Tracks restent) |
| Défis d'étages | Doublon inventé des Tracks | Retiré |
| Ultimes et jauge de Raideur | Absents du combat de référence (3 compétences, recharge, effets) | Retirés |
| Combos de statuts et de compétences | Absents | Retirés |
| Natures, affinité, factions, synergies d'équipe, passif de chef | Absents des fiches et du combat de référence | Retirés (sans effet, plus affichés) |
| Talents (perks) | Absents | Retirés |
| Entraînement de statistiques (ATQ/DÉF/VIT/PV) | Dans la référence, « Training » = donjons XP Train et Bosses | Remplacé par les deux donjons |
| Formes secrètes et Glands Mystiques | Non confirmées | Retirées ; les glands deviennent des Vœux |
| Étoiles de doublon (+6 % de stats) | La référence a l'ascension par Vœux | Un doublon donne 1 Vœu ; les anciennes étoiles sont converties en Vœux |
| Sets d'objets, sous-stats aléatoires, reforge, éveil de rareté | La fiche objet de référence montre : stats, effet légendaire, niveau, ascension par doublon | Retirés |
| Donjon d'équipement et difficultés de donjon | La référence n'a que XP Train et Bosses, sans difficulté | Retirés |
| Codes secrets | Absents | Retirés |
| Garde-robe (cosmétiques) | Absente | Retirée |

## 2. Mécaniques CORRIGÉES (présentes dans la référence mais mal reproduites)

| Mécanique | Avant | Maintenant (conforme) |
|---|---|---|
| **Expérience** | XP donnée automatiquement à chaque combat d'étage | **Aucune XP en combat.** L'XP est un objet (Jus de Zob, la potion d'XP) que **tu donnes toi-même** depuis la fiche du Zob (bouton NIVEAU) |
| **Récompenses d'étage** | Chaque étage donnait du Jus, du minerai, parfois des gemmes | **Les étages normaux ne donnent rien** à part la progression (qui fait monter le coffre). Seuls les étages de boss (tous les 10) donnent des récompenses de progression : XP en objet, pierres d'évolution, minerai, gemmes, et **parfois** un équipement (35 %, 70 % sur les grands boss), jamais garanti |
| **Équipement : où on le trouve** | Aussi via un donjon d'équipement | Boss (étages de boss, donjon Bosses, boss du jour, boss d'événement), coffres, récompenses de progression, boutique |
| **Emplacements** | 6 cases (main G/D, pied G/D) | **4 cases : Tête, Cou, Mains, Pieds**, visibles sur le Zob (l'objet des mains est tenu en main, les chaussures vont sur les deux pieds) |
| **Ascension du Zob** | Éclats + minerai + objectifs | **Vœux uniquement** (1, puis 2, 3, 4, 5), comme « 0/3 Wishes » sur ta capture |
| **Évolution** | Niveau + cristaux + conditions annexes | **Niveau max du stade + pierres d'évolution**, comme « Stage 6 → 7 · 11/8 » |
| **Entraînement** | 4 onglets, difficultés, achat de 5 clés | **2 onglets XP TRAIN / BOSS**, 10 clés partagées, recharge à minuit, « Recharger les clés » pour 200 gemmes. XP Train donne des potions d'XP ; Boss donne pierres, XP, minerai et parfois un objet |
| **Quêtes du jour** | 6 | **5** |
| **Invocation** | Œufs | **« Bite à branler »** (voir section 4) |
| **Combat** | Rapide, actions qui s'enchaînent | Lent et lisible (section 3) ; disposition de la référence : ton équipe à gauche, les ennemis à droite, panneau de compétence en bas |
| **Écran de récompenses** | Petites puces | Grille de tuiles « RÉCOMPENSES » comme ta capture |

## 3. Combats lisibles

- Chaque action suit cette séquence : **qui joue** (cadre jaune, « JOUE » dans la frise) → **quelle compétence et sur qui** (message en haut, panneau du bas, cercle orange sur la cible) → courte pause → animation d'attaque → dégâts appliqués → nombre de dégâts → la barre de PV descend lentement → effets (statuts, boucliers, soins) → K.O. éventuel → **suivant** (indiqué dans la frise).
- Plusieurs coups d'une même compétence s'enchaînent l'un après l'autre, plus en même temps.
- Le panneau du bas affiche **toujours** la compétence jouée (nom, dégâts, recharge, nombre d'effets, description), y compris en automatique et pendant le tour de l'adversaire.
- **Journal du combat** (bouton JOURNAL) : chaque tour, chaque action, chaque montant de dégâts ou de soin, chaque statut et chaque K.O., dans l'ordre et sans disparaître.
- Barre jaune sous les PV : l'avancement du tour de chaque Zob (comme la référence).
- Vitesses **Normale / Accélérée / Rapide**. En Normale, une action dure environ 4 secondes (mesuré). Le mode auto utilise exactement les mêmes animations et les mêmes délais.
- Les chiffres flottants restent 2 secondes au lieu de 1,2.

## 4. Invocation « Bite à branler »

- Les trois œufs deviennent trois objets : **Bite à branler**, **Bite Astrale**, **Bite Cosmique**. Ce sont des dessins originaux, en cartoon et sans détail anatomique.
- Bouton **BRANLER** (×1 ou ×10) : l'objet est secoué, puis une giclée de gouttes blanches part. La goutte de sperme montre d'abord la silhouette du Zob, qui se révèle ensuite : « Le sperme a donné... ». Le Zob rejoint la collection, et un doublon donne 1 Vœu.
- Partout dans le jeu : barre de navigation (BITES), boutique, quêtes, Tracks, fragments (« 5 fragments = 1 Bite à branler »), fenêtre des chances.
- **Taux, raretés et garanties inchangés**, comme demandé.

## 5. Mécaniques CONSERVÉES (confirmées)

Accueil (missions, récompense du jour, classement, battle pass, quêtes du jour, Tracks, bannière d'événement, boss d'événement à stades, boss quotidien à 5 essais, coffre à niveau et minuteur, entraînement, combat d'étage) ; Gouffre infini avec boss et paliers ; 5 éléments ; rôles et priorité du tank (« Can bypass the tank ») ; ordre des tours par la vitesse ; 3 compétences avec recharge, dégâts et effets ; passif ; statuts ; évolution par stades ; ascension ; équipement à niveau (minerai) et ascension par doublon ; effets légendaires ; recyclage ; boss quotidien (Couillosaure, paliers, rage, reset 20 h) ; boss d'événement et coffre ; boutique ; gemmes ; garanties d'invocation ; 4 Zobs en équipe avec puissance et alerte « puissance faible » ; combat auto.

## 6. Points NON vérifiables — je te les signale au lieu de les inventer

1. **Les 4 emplacements de la référence** sont Tête, Cou et **deux bijoux** (sur ta capture de fiche). J'ai appliqué ta consigne (Tête, Cou, Mains, Pieds).
2. **Nombre de stades** : ta capture montre un stade VI → VII, nous en avons V. Je n'ai pas ajouté de stades sans connaître le total exact.
3. **Taux d'invocation et garanties** de la référence : non visibles. Les nôtres sont gardés tels quels.
4. **Vivids** (versions colorées débloquées avec le Champignon Fantôme, 50 % Void / 50 % Élément, paliers Rare → Absurde) : c'est confirmé par tes captures. Mais les effets exacts de chaque vivid me sont inconnus, donc je ne les ai pas encore reproduits. Le bouton STYLE est retiré en attendant ; les Zobs « brillants » déjà obtenus le restent.
5. **Parrainage (« Refer a friend »)** : il demande un serveur, impossible en jeu hors ligne. Non ajouté.
6. **Charge des boss et « crampes » après 70 tours** (dégâts anti-blocage) : je n'ai pas pu les confirmer ni les infirmer. Conservés pour éviter les combats infinis ; je les retire si tu veux.
7. **Pierres d'évolution** : ta capture de récompenses montre 4 tailles de pierre. Nous en avons une seule sorte.

## 7. Tests

| Suite | Résultat |
|---|---|
| `tests/v7.js` (nouveau : suppressions, XP, butin, 4 cases, invocation, ascension, entraînement, combat lisible, migration) | 22/22 en local et 22/22 sur le site en ligne |
| `tests/v6.js` (adapté aux 4 cases) | 41/41 |
| `tests/v5.js` (adapté : 5 quêtes, étages sans butin) | 29/29 |
| `tests/menus.js` (chaque bouton de chaque écran) | aucune erreur JavaScript, aucun bouton mort |
| `tests/audit.js`, `tests/audit_v4.js` | les seuls échecs restants portent sur les systèmes **volontairement supprimés** (ultime, entraînement de stats, 6 quêtes, sets, synergies, factions, combos) |

Sauvegardes : une sauvegarde V6 est convertie automatiquement. Les 6 cases passent à 4, les étoiles, éclats et glands deviennent des Vœux, les Poils d'Or du minerai, et les expéditions en cours sont effacées.
