# Slipland V9 — Évolutions en 5 formes, Bulbiz, combats, direction artistique, bande-son

Le jeu existant est modifié, sans refonte de zéro. Les mécaniques confirmées de Voidpet Dungeon sont conservées. Les règles de cette mise à jour (5 formes, paliers de niveau, Bulbiz) sont les règles propres à notre jeu, comme tu les as définies.

---

## 1. Cinq formes pour chaque Zob

**Forme 1 commune**
- Les 48 Zobs partagent exactement la même silhouette : mêmes proportions, même corps, aucun détail anatomique.
- Ce qui les distingue : les yeux, l'expression (bouche, sourcils) et la couleur, un peu adoucie (version « bébé »).
- Le nom suit le même principe : « P'tit Zboub », « Bébé Zizi », etc.

**Formes 2 à 5 : transformation progressive**
- À chaque forme, de nouveaux détails anatomiques dessinés apparaissent.
- J'en ai créé 12 : flammèches, cornes, crête dorsale, nageoires, gouttes, queue, feuilles, crinière, veines saillantes, cristaux, plaques d'armure, rivets, antennes, troisième œil.
- Le choix et l'ordre de ces détails dépendent de l'élément (Feu, Eau, Bois, Terre, Métal) et du rôle (tank, assassin, mage, berserker, soigneur, barde). Chaque Zob suit donc sa propre trajectoire.
- Les proportions changent aussi : longueur, largeur, bourses. Les motifs de peau apparaissent en forme 3. L'expression finale arrive en forme 4. La taille augmente à chaque forme.
- **Forme 5 (finale)** : la vraie forme du Zob, avec tous ses détails et un halo. Le test confirme que les 48 formes finales sont toutes différentes.

**Maîtrise**
- Au niveau 60 en forme finale, le Zob est « maîtrisé » : étoiles autour de lui et badge MAÎTRISE sur sa fiche.
- Ce n'est pas un plafond de niveau.

**Noms** : 5 noms par Zob (par exemple P'tit Zboub → Zboub → Zboub Blindé → Sir Zboub de Fer → Sir Zboub de Fer Ultime).

Les planches de contrôle des 5 formes de chaque Zob se génèrent avec `node tests/forms9.js <dossier>`.

## 2. Niveaux et conditions d'évolution

| Forme | Plafond de niveau | Pour évoluer vers la forme suivante |
|---|---|---|
| 1 | 20 | niveau 20 + 3 Bulbiz |
| 2 | 30 | niveau 30 + 6 Bulbiz |
| 3 | 40 | niveau 40 + 3 Bulbiz Rares |
| 4 | 50 | niveau 50 + 2 Bulbiz Royaux |
| 5 (finale) | **200** | aucune 6e forme |

- Les statistiques progressent jusqu'au niveau 200 (attaque de Kiki : 65 au niveau 20, 151 au 60, 280 au 120, 451 au 200).
- Les ennemis du Gouffre montent eux aussi jusqu'au niveau 200 (étage 235) ; au-delà, ils deviennent plus durs sans gagner de niveau.
- Le coût en XP entre 60 et 200 en fait un investissement de long terme : environ 140 clés d'XP Train par Zob.

**Une interprétation à valider** : ta liste parle d'« Évolution 5 : Bulbiz très rare », mais 5 formes ne font que 4 évolutions. J'ai appliqué : évolutions 1 et 2 en Bulbiz basique, évolution 3 en Bulbiz Rare, évolution 4 (vers la forme finale) en Bulbiz Royal, le très rare.

## 3. Bulbiz

**Partout dans le jeu, « Pierre d'évolution » et « Cristaux » deviennent Bulbiz.**

| Type | Rareté | Illustration | Sert à | Coffres dès l'étage |
|---|---|---|---|---|
| Bulbiz | basique | bulbe rose avec pousse verte et petit sourire | formes 2 et 3 | 1 |
| Bulbiz Rare | rare | bulbe de cristal bleu à facettes, étincelle | forme 4 | 30 |
| Bulbiz Royal | très rare | bulbe doré couronné, joyau, étoiles | forme 5 | 55 |

**Uniquement dans les coffres** : le coffre du jardin, le coffre du boss quotidien et le coffre du boss mensuel. Tout le reste est retiré :
- combats et étages de boss ;
- paliers, donjons, missions, Tracks, calendrier ;
- boutique (le pack « + 5 pierres » donne maintenant du Jus, et la « Géode » est retirée) ;
- génération passive du coffre : les Bulbiz sont tirés à l'ouverture, pas produits dans le temps.

Un garde-fou dans le code refuse tout Bulbiz qui ne vient pas d'une ouverture de coffre.

**Table de butin configurable** (`G.BULBIZ_LOOT` dans `js/v9.js`) :
- pour chaque type : étage minimum, chance par tirage, hausse de chance par étage, chance maximale, quantité ;
- pour chaque coffre : nombre de tirages (jardin : 1 tirage par 3 heures, de 1 à 8 ; boss quotidien : selon le palier ; boss mensuel : selon le stade) et plafond de 8 Bulbiz.

**Mesuré sur 10 000 tirages** :
- étage 5 : aucun Bulbiz Rare ni Royal ;
- étage 40 : des Rares, aucun Royal ;
- étage 80 : 1 136 Royaux ;
- étage 200 : 2 505 Royaux.

**Toujours visible** : un compteur des 3 Bulbiz (illustration + nombre) en haut de la fiche du Zob et de l'écran d'évolution. Le test confirme qu'aucun élément ne le recouvre. La fenêtre du coffre affiche le tableau des Bulbiz avec, pour chacun : stock, chance à ton étage, ou cadenas avec l'étage requis.

## 4. Écran et animation d'évolution

- **Écran** :
  - la forme actuelle et la forme suivante côte à côte, entièrement dessinées, avec une flèche entre elles ;
  - le niveau actuel et le plafond, puis le plafond de la prochaine forme ;
  - deux lignes de conditions seulement : le niveau requis, et les Bulbiz possédés sur le nombre nécessaire, en grand ;
  - si ce n'est pas suffisant : « Il en manque N · coffres dès l'étage X » ;
  - un grand bouton ÉVOLUER, grisé tant qu'il manque quelque chose.
  - En forme finale, l'écran affiche la progression de maîtrise (niveau 60) et vers le niveau 200.
- **Animation en 5 temps** (environ 3 secondes, un toucher passe directement à la fin) :
  1. le Zob vibre et s'illumine ;
  2. des anneaux et des particules apparaissent ;
  3. flash, puis bascule de silhouette ;
  4. la nouvelle forme apparaît avec des rayons dorés et des confettis ;
  5. les nouvelles statistiques s'affichent (PV, ATQ, DÉF, VIT, avant → après).
- Un son d'évolution dédié accompagne l'animation.

## 5. Ergonomie et boutons

- **Boutons calqués sur tes captures** : couleurs pleines (bleu, rouge, turquoise, orange), grand anneau clair autour, bord bas plus sombre, coins très arrondis, enfoncement net quand on appuie. Le reflet décoratif ajouté en V8 est retiré.
- **Moins de texte** :
  - les paragraphes d'aide (« astuces ») et les descriptions de mécaniques secondaires sont masqués ;
  - les écrans d'évolution et de coffre utilisent des illustrations et de gros chiffres plutôt que des phrases.
- **Superpositions** : les fenêtres passent désormais devant les nombres flottants du combat.

## 6. Combats

- **Décor** :
  - une arène de salle de bain, sombre pour rester lisible : faïence en perspective, corde à linge avec des slips colorés, canards en caoutchouc, bulles de savon qui montent lentement, vignette sombre sur les bords ;
  - 5 palettes de couleur selon la zone.
- **Noms retirés** au-dessus des Zobs. Il reste l'élément, le niveau et les PV.
- **Appui long sur un Zob** (environ 0,4 s sur téléphone ; clic droit ou appui long à la souris sur ordinateur), allié comme ennemi : une fiche s'ouvre en bas de l'écran avec le nom, l'élément, le rôle, le niveau, les PV, le bouclier, ATQ, DÉF, VIT, CRIT, les effets en cours (et leurs tours restants), les compétences (avec les recharges restantes) et l'équipement.
- **Zobs plus grands** en combat (+40 %), toujours dessinés dans leur forme actuelle, avec leur équipement.
- **Barres en forme de bite** :
  - bourses à gauche, tige, gland à droite avec son sillon et un reflet ;
  - appliqué aux barres de vie, à la barre de tour, à la barre du boss, aux barres de progression (coffre, garanties d'invocation) et à la barre de chargement ;
  - les chiffres de PV restent au centre et parfaitement lisibles.

## 7. Musique et sons

- **Bande-son originale générée en direct** (Web Audio : aucun fichier externe, donc aucun problème de licence). Trois morceaux qui bouclent sans coupure :
  - accueil et menus : 104 BPM, joyeux et sautillant, en do majeur ;
  - combat : 140 BPM, nerveux, en la mineur ;
  - boss : 152 BPM, lourd, en ré mineur, avec toms.
- **Transitions** : fondu enchaîné (0,6 s de sortie, 0,8 s d'entrée). La musique de boss se déclenche seulement si un vrai boss est présent. Retour automatique à la musique d'accueil après le combat.
- **Nouveaux sons** : évolution, ouverture de coffre, impact. Ils s'ajoutent aux sons d'interface, d'attaque, de récompense, etc.
- **Réglages** : volume général, volume de la musique et volume des effets (curseurs), plus un interrupteur pour couper la musique. Tout est sauvegardé.
- La musique démarre au premier toucher, car les navigateurs bloquent le son avant.

## 8. Chargement

L'écran de chargement montre un Zob qui passe ses 5 formes pendant que la barre, elle aussi en forme de bite, se remplit.

## 9. Tests effectués

| Suite | Résultat |
|---|---|
| `tests/v9.js` : formes, niveaux 20/30/40/50/200, Bulbiz (sources, étages, probabilités, plafond, coffre réel, sauvegarde), écran et animation d'évolution, compteur visible, combat (décor, noms, barres, appui long, clic droit), musiques, volumes | **28/28** |
| `tests/v8.js` (adapté : pas de Bulbiz hors coffre) | 17/17 |
| `tests/v7.js` (adapté : boss d'étage sans Bulbiz) | 22/22 |
| `tests/v6.js` | 41/41 |
| `tests/v5.js` (adapté : plafond 30 en forme 2) | 29/29 |
| `tests/kits.js` : 48 kits, 96 combats | aucune erreur |
| `tests/menus.js` : chaque bouton de chaque écran | voir la publication (un bug trouvé et corrigé : la fenêtre du coffre lisait encore le débit de « cristaux ») |
| Affichage mobile iPhone 13 : captures de l'évolution, de l'animation, de la fiche, du combat, de l'appui long et des réglages | contrôlé |

**Sauvegardes** : les anciennes parties sont converties. Chaque Zob garde son stade d'évolution, qui devient sa forme. Les anciens cristaux deviennent des Bulbiz basiques.
