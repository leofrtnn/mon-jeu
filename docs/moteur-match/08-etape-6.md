# Étape 6 — Contrat moteur → animation

Découpage validé (validation entre chaque sous-étape) :
* **6a** : descriptif moteur en lecture seule et diagnostic de cohérence, sans migration visuelle ;
* **6b** : frappes, passes, centres et contrôles ;
* **6c** : duels, tacles, têtes et gardien ;
* **6d** : déplacement, et suppression des déductions correspondantes dans le rendu.

Le moteur est l'unique source de vérité sur les gestes et les déplacements ; le rendu 3D se contente
de les représenter. Pendant toute l'étape, on ne touche ni à la physique, ni aux contacts, ni aux
décisions, ni à l'arbitrage, ni à la cinématique.

## 6a — Descriptif moteur en lecture seule et diagnostic de cohérence — validé

### Principe
* **Module** `js/engine/gesture.js` (`GestureLog`). Il est instancié par `LiveSim` sous le nom
  `sim.gest`.
* **Points d'appel.** Le moteur l'appelle en écriture seule, à **27 endroits** de `live.js`, là où
  il a **déjà** décidé quelque chose :
  * un geste : armé d'une frappe, tacle, saut, plongeon, geste technique, remise en jeu ;
  * un contact physique : frappe, contrôle, touche de conduite, prise de balle, tacle sur le
    ballon, tête, mains du gardien ;
  * la fin d'un armé : abandon, ou ballon perdu.

  Le déplacement est décrit à la fin de chaque pas de `move()`, à partir de l'état du modèle 5c.
* **Garanties.**
  * L'enregistreur ne décide rien et ne consomme aucun hasard.
  * Le moteur ne lit jamais `p.act`, `p.loco` ni le journal (vérifié par recherche dans le code et
    par les tests).
  * `snapshot()` ne sauvegarde que ses propres champs. La synchronisation en ligne (chaque côté
    simule) n'est pas concernée.
* **Coût.** 3 matchs au pas de 1/96 s, joués deux fois avec l'enregistreur réel et deux fois avec
  un enregistreur muet : **+0,2 %** (162,8 → 163,1 µs par pas), soit le bruit de mesure. L'historique
  n'est conservé que si un outil le demande (`gest.all` ou `gest.keep`). En jeu, seul le geste
  courant de chaque joueur est gardé.

### Référence temporelle
* **Horloge** : `sim.now`, en secondes de jeu simulé (pas fixe `dt`, 1/96 s en jeu). Au pas n,
  `now` vaut la fin du pas.
* **Contact physique.**
  * Contact balayé à la fraction `frac` du pas : t = now − (1 − frac)·dt.
  * Frappe (impulsion donnée à l'exécution) : t = now, avec frac = 1.
* **Contact prévu** `tPlan` : l'instant que le moteur prévoit en décidant le geste (par exemple la
  fin de l'armé d'une frappe, ou le point de la trajectoire pour un saut de tête).
* **Contact animé** `t_anim`, tel que l'animation actuelle le représente (avant migration) :
  t_anim = début du geste (ou du dernier réarmé) + `anim.at` × `anim.dur`. `anim` indique le
  minuteur lu par le rendu, la durée réelle de l'animation (minuteur × 1,6 : le rendu le décompte à
  dt / 1,6) et la fraction où le contact est représenté.
* **Décalages.**
  * Δanim = t_anim − t_phys : positif quand l'animation montre le contact après le contact
    physique.
  * Δplan = t_phys − t_plan.
* **Précision de référence : un pas (1/96 s ≈ 10,4 ms).** Une animation est alignée si
  |Δanim| ≤ dt.

### Contrat
**Geste** (`p.act` : le dernier geste du joueur ; historique dans `gest.gestures`) :

| Champ | Sens |
|---|---|
| `id` | identifiant stable et croissant, unique dans le match |
| `pid`, `side` | joueur |
| `kind` | passe, passe levée, frappe, centre, dégagement, remise en jeu au pied, touche, contrôle, touche de conduite, prise de balle, tacle (fente), tacle (glissé), saut de tête, tête, saut, plongeon, mains, geste technique, subi |
| `part`, `foot` | partie du corps prévue (pied, tête, mains, jambe, corps) ; pied G / D |
| `src` | endroit du moteur qui a décidé le geste |
| `t0`, `tPlan`, `t0re` | début ; contact prévu (ou null si le contact sera constaté par la géométrie : tacle, plongeon, saut défensif) ; début du dernier réarmé ou de la dernière relance |
| `anim` | `{ timer, dur, at }` : représentation actuelle par le rendu (`at` null : pas encore définie, voir 6c) |
| `contacts`, `aux`, `tContact`, `cPart` | contacts principaux, contacts secondaires (touches de conduite pendant l'armé), instant et partie du corps du premier contact principal |
| `end`, `outcome`, `why` | fin ; issue : `contact`, `sans contact`, `annulé`, `interrompu` ou `subi` ; motif |
| `reflex`, `rearm`, `relaunch`, `notes` | geste ouvert au contact (aucun armé décidé avant) ; armé suspendu ; geste relancé par le moteur ; évènements sans ballon (tacle sur l'homme) |

**Contact** (`gest.contacts`) : `{ id, pid, side, kind, part, t, step, frac, gid, role }`.
* `gid` : le geste auquel le contact est rattaché.
* `role` : `principal` ou `secondaire`.
* Plusieurs contacts dans un même pas ont des identifiants distincts : 1 338 pas sur 70 078 en
  comptent plusieurs (joueurs différents).

**Règles de rattachement d'un contact à un geste :**
1. Le contact est **principal** pour le geste en cours qui l'attend :
   * une frappe armée reçoit le contact de la frappe exécutée, quel qu'en soit le type final ;
   * un tacle, un saut, un plongeon ou un geste technique reçoit tout contact survenu pendant son
     déroulement.
2. Pendant l'armé d'une frappe, une touche de conduite est un contact **secondaire** : le geste de
   frappe continue.
3. Sinon, un geste **réflexe** est ouvert au contact (contrôle, touche de conduite, prise de balle,
   frappe sans armé, subi).

Quand le moteur relance le même geste avant tout contact (saut relancé, armé recommencé), c'est le
**même geste** : son instant prévu est mis à jour.

**Déplacement** (`p.loco`, écrit par `move()` après le pas du modèle 5c) :
`{ speed, vx, vy, acc, face, turn, mode, ctrl }`.
* `mode` : arrêt (< 0,3 m/s), avant, pas chassés (écart vitesse / orientation entre 0,9 et 2,2 rad)
  ou reculons (> 2,2 rad).
* `ctrl` : libre, plongeon, tacle ou au sol.

Le rendu ne l'utilise pas encore (6d).

### Diagnostic (`gesture-report.mjs`, 8 matchs, graines 100-107, pas 1/96 s)
**Couverture et identifiants**
* Contacts du diagnostic physique : 62 990 sur 62 990 décrits (**100 %**) ; **0 contact sans
  geste**.
* Contacts décrits par match : 8 928, dont 7 965 principaux et 963 secondaires.
* Répartition par match :
  * conduite : 6 534 ;
  * frappe : 876 ;
  * réception : 705 ;
  * récupération : 426 ;
  * duel : 119 ;
  * tacle sur le ballon : 84 ;
  * tête : 62 ;
  * interception : 46 ;
  * lancer : 33 ;
  * déviation : 29 ;
  * mains : 11 ;
  * contres : 3,5.

**Partie du corps** : 4 contacts d'une autre partie que celle prévue, sur 52 990 gestes à partie
prévue (0,01 %). Il s'agit de trois sauts de tête touchés de la cuisse, du pied ou de la poitrine,
et d'un tacle touché de la cuisse.

**Gestes sans contact, par motif** (par match). Ils ne sont pas comptés comme des erreurs :

| Geste | Issue | Motif | Par match |
|---|---|---|---|
| Tacle (fente) | sans contact | geste exécuté, ballon manqué ou contact sur l'homme | 45,9 |
| Saut de tête | sans contact | saut disputé, ballon non touché (50,7 % des sauts) | 32,9 |
| Passe | annulé | armé abandonné, ballon hors de portée du pied | 22,5 |
| Passe | interrompu | ballon perdu pendant l'armé | 14,3 |
| Tacle (glissé) | sans contact | 93,6 % des glissés | 12,9 |
| Touche | sans contact | le tireur garde le ballon faute de partenaire disponible (24 % des touches) | 10,5 |
| Passe | sans contact | animation terminée sans exécution | 5,5 |
| Geste technique | sans contact | feinte sans toucher | 4,8 |
| Plongeon | sans contact | gardien battu ou ballon à côté (71 % des plongeons) | 2,5 |

**Décalage contact animé − contact physique** (animation actuelle, avant migration) :

| Geste | n | Médiane | p5 / p95 | Part \|Δ\| ≤ 1 pas |
|---|---|---|---|---|
| Passe (armée) | 5 331 | −0,008 s | −0,008 / −0,007 | 99,9 % |
| Passe levée / centre / dégagement / frappe (armés) | 765 / 178 / 178 / 80 | −0,010 s | | 100 % |
| Remise en jeu au pied | 403 | −0,004 s | | 100 % |
| Touche de conduite | 43 961 | **+0,128 s** | +0,112 / +0,128 | 0 % |
| Contrôle | 9 323 | **+0,240 s** | | 0 % |
| Subi (ballon qui heurte un joueur) | 254 | +0,240 s | | 0 % |
| Tête (sans saut préalable) | 239 | +0,240 s | | 0 % |
| Saut de tête | 256 | **+0,261 s** | +0,068 / +0,360 | 0,8 % |
| Passe / frappe sans armé | 71 | +0,25 à +0,28 s | | 0 % |
| Touche (lancer) | 261 | **+0,437 s** | | 0 % |
| Tacles, plongeon, gestes techniques | — | non défini (`at` null : instant de contact animé à établir en 6c) | | |

**Contact physique − contact prévu.**
* Frappes armées : entre 0 et 1 pas dans 99,9 à 100 % des cas. La frappe part au premier pas qui
  atteint l'instant prévu.
* Sauts de tête : −0,040 s en médiane. Le ballon arrive un peu avant le sommet prévu.

### Lecture
* Le contrat couvre tous les contacts physiques. Chaque contact est rattaché à un geste par un
  identifiant stable, et les gestes interrompus, annulés, feints ou sans contact sont distingués.
* Les **frappes armées** sont déjà synchronisées : l'animation et le contact physique coïncident à
  un pas près.
* **Les gestes réflexes sont en retard à l'écran.** Le rendu démarre leur animation au moment du
  contact et place le contact animé au milieu, donc toujours trop tard :
  * touche de conduite : +0,13 s ;
  * contrôle, tête, subi : +0,24 s ;
  * passe ou frappe sans armé : +0,25 à +0,28 s ;
  * touche : +0,44 s ;
  * saut de tête : le moteur déclenche le saut 0,28 s avant le contact prévu, mais le sommet animé
    tombe 0,36 s après le début du saut.

  Ce sont les cibles de 6b (frappes, passes, centres, contrôles) et de 6c (têtes, duels, gardien).
* **Particularités du moteur révélées, non corrigées** (ni physique ni décision ne changent en 6) :
  * touche sans lancer quand aucun partenaire n'est disponible : le tireur garde le ballon ;
  * frappes armées suspendues (réarmées) : 301 par match ;
  * saut de tête relancé par le moteur avant le contact. C'est le même geste dans le descriptif.

### Tests et non-régression
* **`tests/gesture.test.js`** (3 tests) :
  * neutralité : enregistreur réel, enregistreur muet, journal complet et diagnostic donnent le
    même match, sur deux graines ;
  * couverture de 100 % des contacts du diagnostic ;
  * identifiants croissants et références valides ;
  * frappes armées exécutées dans le pas qui suit l'instant prévu ;
  * issues explicites ;
  * déplacement cohérent avec le modèle 5c.
* **Déterminisme sur trois graines**, chacune jouée deux fois, avec et sans diagnostic : la graine
  change bien le résultat, et le match est identique d'une exécution à l'autre.

  | Graine | Empreinte |
  |---|---|
  | 5 | **112bd1dc** (inchangée) |
  | 104 | 2a6d7bc9 |
  | 300 | 8b411e7e |
* **Moteur rapide** : b47d8708.
* **Contacts physiquement possibles** : 100 % (`diag-report`).
* **Tests unitaires** : 126 réussis (les 123 existants et les 3 tests du contrat).
* **Tests d'interface** : réussis.
* **Match en ligne entre deux managers** (`duel.e2e.cjs`) : même match des deux côtés,
  576 001 pas.
* **Affichage mobile** (`render-cost.cjs`) :
  * Conditions : Pixel 5 émulé en paysage, rendu logiciel sans carte graphique, match en direct
    sans avance rapide.
  * Dans un même match, en alternant l'enregistreur réel et l'enregistreur muet par fenêtres de
    15 s, les images durent 206 / 185 ms et 185 / 194 ms : aucun écart régulier.
  * Entre deux matchs différents (avant et après 6a), on mesure 182 et 184 ms contre 197 et
    197 ms. Cet écart vient du match généré (équipes, stade), pas du descriptif : la mesure dans un
    même match le montre.
  * Le rendu n'est pas modifié en 6a. Cette mesure sert de référence pour 6b à 6d. Le rendu
    logiciel ne représente pas un vrai téléphone : seule la comparaison dans les mêmes conditions
    compte.

### Limites
* `anim.at` n'est pas encore défini pour les tacles, les plongeons et les gestes techniques.
  L'instant de contact de ces animations sera établi en 6c.
* Le contact animé est déduit des minuteurs que le rendu lit aujourd'hui, et non mesuré sur le
  squelette 3D. La mesure squelette contre ballon est une piste pour 6b.
* Les célébrations, chutes, déséquilibres, appels de l'arbitre et gestes du banc sont des états
  sans contact. Ils restent hors du contrat 6a, et le déplacement les reprendra en 6d.
* Les anciens indicateurs (`kick`, `ctrl`, `touch`, `jump`, `slide`…) pilotent toujours **tout**
  le rendu. Ils n'ont pas changé de statut en 6a : aucun geste n'est encore migré.

## 6b — Frappes, passes, centres et contrôles — validé avec réserves
### Principe
* **Affichage différé.** L'écran montre la partie avec un différé constant `DELAY` = **0,15 s**
  (`js/ui/animSync.js`).
  * Un contact a lieu au temps moteur t. L'image du temps t − 0,15 s n'a pas encore été affichée :
    le geste peut y commencer **avant** le contact. Le contact animé tombe alors exactement sur
    l'image du contact physique.
  * Le différé est supérieur à la plus longue anticipation nécessaire (0,15 s pour une frappe sans
    armé). Démarrer l'animation au moment du contact, comme avant, la mettait toujours en retard.
* **Couche d'affichage.**
  * À chaque pas, la vue copie les champs d'affichage des joueurs et du ballon, sans jamais modifier
    les objets du moteur.
  * Elle construit des objets d'affichage à t_aff = now − 0,15 s, avec des positions interpolées
    entre deux pas.
  * Le rendu 3D (joueurs, ballon, caméra) lit ces objets.
  * Les évènements du match (sons, commentaires, bannières, score) sont mis en file et diffusés
    quand l'image affichée atteint leur instant (diagnostic complémentaire ci-dessous). Les fins de
    période (mi-temps, fin) restent immédiates, après avoir vidé la file. L'horloge affichée reste au
    temps du moteur (0,15 s de jeu simulé d'avance sur l'image).
* **Gestes migrés (pilotés par le contrat).**
  * Familles : frappes, passes, passes levées, centres, dégagements, remises en jeu au pied (armés
    ou non), contrôles, contacts subis, touches de conduite.
  * Les champs de geste lus par le rendu (`kick`, `kickMax`, `kickFoot`, `kickPow`, `kickSide`,
    `kickLoft`, `kickOut`, `touch`, `touchMax`, `touchFoot`, `touchIn`, `ctrl`, `ctrlH`) sont
    **recalculés à partir du contrat** : contact, style du geste et issue.
  * Les anciens indicateurs du moteur ne pilotent plus ces gestes.
* **Anciens indicateurs.** Ils restent, avec le statut **non migrés**, pour les tacles, les têtes,
  le gardien, la touche, les chutes, les célébrations et les gestes techniques.
  * Un contrôle ou une touche rattachés à un tacle ou à un geste technique gardent l'ancien
    indicateur.
  * Au choix : `?anim=contrat` (défaut), `?anim=ancien` (même différé, anciens indicateurs, pour
    comparer), ou `?anim=direct` (sans différé, comme avant 6b).
* **Timing par famille.** Le contact animé coïncide exactement avec le contact physique :

  | Famille | Avant le contact | Au contact | Après le contact |
  |---|---|---|---|
  | Frappe armée | armé de l'instant décidé par le moteur jusqu'à l'élan (tenu si la frappe est suspendue), puis fouetté sur la dernière fraction du geste | fraction 0,55 | accompagnement |
  | Frappe sans armé | élan compressé dans les 0,15 s qui précèdent | fraction 0,55 | accompagnement |
  | Touche de conduite | 0,112 s | sommet du geste | 0,112 s |
  | Contrôle | le corps se présente 0,12 s avant | | amorti 0,24 s |
  | Contact subi (sans réaction) | aucune anticipation | réaction | |

  Les frappes armées gardent leur armé, mais le contact animé est maintenant exactement au contact
  (auparavant de 0 à 1 pas avant).
* **Contact visuel sur le squelette (cinématique inverse de la jambe).**
  * Le moteur place le ballon n'importe où dans la zone d'atteinte, jusqu'à 0,8 m du point de
    contact naturel. En conduite, il est souvent à 0,12-0,25 m du centre du joueur.
  * Un geste joué à une position fixe par rapport au corps passait donc loin du ballon : à 0,35-0,6 m
    au moment du contact, même pour les frappes déjà synchronisées en 6a.
  * Correction : autour du contact (0,08 à 0,1 s avant, 0,04 à 0,05 s après), la jambe du geste est
    amenée par cinématique inverse (hanche et genou, moindres carrés amortis sur le vrai squelette)
    sur le point de la surface du ballon le plus proche du pied, à la position du ballon à l'instant
    du contact (connue grâce au différé).
  * Hors du pas du contact, le pied du geste est empêché de pénétrer le ballon affiché.
* **Rien ne change dans le moteur** : physique, contacts, décisions, arbitrage et cinématique sont
  intacts. Le contrat relève seulement en plus le style du geste (pied, puissance, intérieur ou
  extérieur, ballon levé, durée de l'armé, hauteur du contrôle), déjà décidé par le moteur.

### Mesures
**Timing contrat → animation** (`tests/animsync.test.js`, sans navigateur) :
* Pour toutes les frappes d'un match : phase 0,55 exactement au contact physique.
* Animation commencée avant le contact, et au plus 0,15 s avant pour une frappe sans armé.
* Ancien contact animé des frappes armées : entre 0 et 1 pas avant le contact (aucune régression).
* Touches et contrôles : sommet exactement au contact.
* Gestes annulés ou interrompus : plus aucune animation après la fin du geste (pas de frappe
  fantôme).

**Contact visuel sur le squelette 3D** (`anim-probe.cjs`).
* Méthode :
  * même match, mêmes gestes, mêmes instants, ancien rendu puis contrat, rejoués pas à pas (1/96 s)
    autour de chaque contact avec le calcul de pose réel du rendu (pose, lissage, cinématique
    inverse) ;
  * 400 s de jeu, 271 gestes ;
  * distance mesurée entre la partie du corps (bout du pied ; genou, poitrine ou tête pour un
    contrôle) et la **surface** du ballon ;
  * « au contact » = minimum dans ±1 pas autour du contact physique.

| Famille | n | Distance au contact, ancien → contrat | Contact ≤ 3 cm, ancien → contrat | Rapprochement maximal à ≤ 1 pas du contact, ancien → contrat | Pied dans le ballon hors du contact > 2 cm, ancien → contrat |
|---|---|---|---|---|---|
| Touche de conduite | 187 | 0,453 → **0,007 m** | 4 → **80 %** | 8 → **63 %** | 4 → 5 % |
| Contrôle | 49 | 0,558 → **0,025 m** | 0 → **63 %** | 22 → **35 %** | 4 → 0 % |
| Passe (armée) | 23 | 0,347 → **−0,008 m** | 9 → **43 %** (le reste à moins de 4 cm, légèrement dans le ballon) | 17 → **96 %** | 4 → 4 % |
| Remise en jeu au pied | 5 | 0,426 → −0,009 m | 0 → 20 % | 20 → **100 %** | 20 → 0 % |
| Passe levée, dégagement, frappe, subi | 1 à 3 chacun | voir la sortie de l'outil | | | |

### Lecture
* **Le timing des familles migrées est exact.** Le contact animé coïncide avec le contact physique
  par construction (tests), et l'animation commence bien avant le contact.
* **Le contact visuel est obtenu dans la grande majorité des cas** : le pied est sur le ballon au
  contact (médianes de 0,7 cm à 2,5 cm), contre 35 à 56 cm avant 6b.
* **Écarts restants (non masqués) :**
  * Contrôles et touches : le rapprochement maximal n'est à un pas du contact que dans 35 à 63 % des
    cas. La distance reste quasi nulle sur plusieurs pas autour du contact : le ballon contrôlé reste
    au pied.
  * 5 % des touches de conduite ont le pied plus de 2 cm dans le ballon hors du contact. En conduite,
    le moteur garde le ballon à 0,12-0,25 m du centre du joueur, sous son corps : la jambe d'appui et
    la jambe de touche le frôlent. Cette géométrie relève du moteur (conduite), hors du champ de 6b.
  * Ballons hauts ou lointains (dégagement, quelques frappes) : la cinématique inverse ne peut pas
    toujours atteindre le ballon. Elle est limitée aux articulations de la jambe, sans saut ni
    pivot du corps.
  * Contrôles de la poitrine, de la cuisse ou de la tête : synchronisés dans le temps, mais sans
    cinématique inverse. Le corps n'est pas déplacé vers le ballon.
* **Anomalies de logique moteur révélées par 6a, non corrigées (consigne) :**
  * passes annulées, ballon hors de portée : 22,5 par match ;
  * frappes suspendues, puis réarmées : 301 par match ;
  * touches sans lancer faute de partenaire : 24 % des touches ;
  * ballon de conduite maintenu sous le corps du porteur (nouveau, vu sur le squelette).

  Elles sont transmises à la logique moteur, pour une étape à décider.

### Captures avant / après (`anim-shots.cjs`)
* Méthode : même instant de jeu (l'image du contact physique), même joueur filmé de côté, ancien
  rendu puis contrat.
* Sur la touche de conduite et le contrôle, le pied est sur le ballon avec le contrat, alors qu'il
  en est éloigné avec l'ancien rendu.
* Sur l'exemple de passe, le pied s'approche du ballon sans le toucher franchement : c'est un des
  cas résiduels mesurés ci-dessus (cinématique inverse limitée).
* Les captures ne sont pas versionnées (taille). Elles se régénèrent avec
  `node tools/bench/anim-shots.cjs`.

### Non-régression
* **Moteur** : match identique (112bd1dc), avec ou sans diagnostic.
* **Déterminisme** sur trois graines : 5 → 112bd1dc, 104 → 2a6d7bc9, 300 → 8b411e7e.
* **Moteur rapide** : b47d8708.
* **Contacts** : physiquement possibles à 100 %.
* **Contrat** : 100 % des contacts du diagnostic décrits, 0 contact sans geste (`gesture-report`,
  4 matchs).
* **Tests unitaires** : 128 réussis (126, plus 2 tests de synchronisation).
* **Tests d'interface** : réussis.
* **Match en ligne** entre deux managers : même match des deux côtés.
* **Couche d'affichage** : sans effet sur le match (test, deux graines).
* **Coût mobile** (`render-cost.cjs`, `AB6=1`) : même match, fenêtres de 15 s en alternant affichage
  direct (avant 6b) et contrat (6b).

  | Processeur | Direct | Contrat |
  |---|---|---|
  | Non ralenti | 240 et 216 ms par image | 236 et 202 ms par image |
  | Ralenti ×4 | 335 ms par image | 326 ms par image |

  Pas d'écart mesurable dans le bruit. L'enregistrement par pas, l'échantillonnage différé et la
  cinématique inverse (1 à 3 joueurs par image) restent marginaux devant le rendu.

## 6b — Diagnostic complémentaire — validé avec réserves
Demandé avant toute validation de 6b : distributions complètes, classes de contact, ballons hauts ou
lointains, décalage son / commentaires / image dû au différé, cohérence en ligne, captures des cas
résiduels. Aucune anomalie n'est retirée des mesures. Toutes les corrections sont **dans le rendu
seul** ; le moteur (physique, contacts, décisions, cinématique) n'est pas modifié.

### Méthode (`anim-probe.cjs`)
* 480 s de jeu d'un match, rejouées pas à pas (1/96 s) avec le calcul de pose réel du rendu : ancien
  rendu (anciens indicateurs, même différé) puis contrat.
* Gestes mesurés : **tous les gestes migrés ayant un contact physique** (passe, passe levée, centre,
  dégagement, remise en jeu au pied, frappe, armés ou non ; contrôle ; contact subi ; touche de
  conduite). Les gestes non migrés (tacles, têtes, gardien, touche, gestes techniques) relèvent de
  6c et ne sont pas dans cette sonde. Les gestes sans contact (annulés, feintes) n'ont pas de
  distance au contact ; ils sont comptés par le diagnostic 6a.
* **Couverture vérifiée** : la sonde compte, à chaque relevé, les gestes migrés avec contact depuis
  le relevé précédent, mesurés ou non. Campagne définitive : **593 sur 593 mesurés, 0 non mesuré**.
* d = distance entre la partie du corps (bout du pied ; genou, poitrine ou tête pour un contrôle) et
  la **surface** du ballon, minimum dans ±1 pas (±10,4 ms) autour du contact physique. Négatif = dans
  le ballon.
* Classes : **crédible** −1 cm ≤ d ≤ 3 cm ; **trop éloigné** d > 3 cm ; **pénétration** d < −1 cm.
* Pénétration hors contact : pied plus de 2 cm dans le ballon à plus d'un pas du contact (fenêtre
  −0,35 s à +0,3 s).
* Mesure temporelle : distance minimale à ± une image de 60 i/s (±16,7 ms) du contact.
* Portée : ok / fente (le corps se porte vers le ballon) / corps (contrôle cuisse, poitrine, tête) /
  hors de portée de la jambe / ballon haut (> 0,75 m).
* Jambes croisées : au contact, le pied du geste est passé de plus de 10 cm de l'autre côté du pied
  d'appui (repère du joueur).

### Correction du premier rapport (380 gestes annoncés, 361 au tableau)
* Les 19 gestes manquants n'étaient pas exclus : le tableau du message ne reprenait que trois
  familles. Ils étaient dans la sonde et dans ce document : remises en jeu au pied 5, dégagements 5,
  passes levées 3, contacts subis 3, centres 2, frappe 1 (265 + 63 + 33 + 19 = 380).
* En vérifiant ce point, un défaut de l'outil est apparu : la sonde relevait une fenêtre d'au plus
  1 s de jeu toutes les 2,5 s d'horloge. Quand le jeu avançait plus vite, les gestes entre deux
  fenêtres n'étaient pas mesurés. Le tri dépendait de l'instant, jamais du résultat du geste ; mais
  la couverture n'était que d'environ 57 % (324 gestes non mesurés sur 758 dans un essai de
  contrôle). Les 380 gestes du premier rapport étaient donc un échantillon, pas tout le match.
* Correction de l'outil seulement (historique d'affichage élargi pour la sonde, fenêtre jusqu'à 5 s,
  comptage de couverture). La campagne ci-dessous mesure 100 % des gestes. Elle remplace les chiffres
  du premier rapport. Avec la couverture complète, les touches de conduite sont crédibles à 95 % et
  non 98 % ; les contrôles à 53 % et non 63 %.

### Distributions, toutes familles (contrat ; ancien rendu → contrat pour la médiane)
| Famille | n | Médiane, ancien → contrat (cm) | p90 / p95 (cm) | \|d\| ≤ 1 / 2 / 3 / 4 cm | Crédible / trop éloigné / pénétration | À ± 1 image ≤ 3 cm | Pénétration hors contact | Jambes croisées > 10 cm | Hors de portée | Valeurs (cm) |
|---|---|---|---|---|---|---|---|---|---|---|
| Touche de conduite | 448 | 29,7 → 0,1 | 1,2 / 3,2 | 88 / 94 / 95 / 95 % | **95** / 5 / 0 % | 95 % | 0 | 20 (4,5 %) | 7 | |
| Contrôle | 74 | 54,1 → 2,9 | 11,1 / 27,0 | 19 / 36 / 53 / 72 % | 53 / 47 / 0 % | **85 %** | 0 | 0 | 4 | |
| Contact subi | 1 | 30,3 → 6,8 | | 0 % | 0 / 100 / 0 % | 0 % | 0 | 0 | 0 | 6,8 |
| Passe | 48 | 36,6 → −0,4 | 1,3 / 1,5 | 90 / 100 / 100 / 100 % | **100** / 0 / 0 % | 100 % | 0 | 0 | 0 | |
| Passe levée | 11 | 59,4 → −0,4 | 7,4 / 12,1 | 64 / 64 / 82 / 82 % | 82 / 18 / 0 % | 91 % | 0 | 0 | 0 | |
| Centre | 2 | 144,3 → 2,1 | | 50 / 50 / 100 / 100 % | 100 / 0 / 0 % | 100 % | 0 | 1 | 0 | 2,1 ; −0,5 |
| Dégagement | 2 | 71,7 → 132,8 | | 50 % | 50 / 50 / 0 % | 100 % | 0 | 0 | 0 | 132,8 ; −0,4 |
| Remise en jeu au pied | 6 | 15,0 → −0,4 | 1,4 / 1,4 | 67 / 100 / 100 / 100 % | 100 / 0 / 0 % | 100 % | 0 | 0 | 0 | −0,4 ; 1,4 ; −0,4 ; −0,4 ; −0,4 ; 1,3 |
| Frappe | 1 | 22,2 → −0,4 | | 100 % | 100 / 0 / 0 % | 100 % | 0 | 0 | 0 | −0,4 |

Total : 593 gestes. Aucun geste sans armé dans ce match (dans le premier rapport : 1 passe sans
armé). **Les centres, dégagements et remises en jeu au pied sont mesurés séparément des passes** ;
ils ne sont regroupés avec aucune famille. Leurs effectifs sont faibles (2 à 6 par match) : leurs
pourcentages ne sont pas significatifs, d'où les valeurs individuelles.

Cas particuliers :
* **Dégagement à 132,8 cm** : ballon à 0,15 m du joueur, pied à plus d'un mètre. Cas isolé, non
  expliqué par la sonde (geste du gardien probable : sa pose n'est pas encore migrée). À examiner
  en 6c avec le gardien. Il reste compté.
* **Passes levées trop éloignées** (2 sur 11, 7 et 12 cm), dont une en fente : la jambe n'atteint
  pas tout à fait le ballon.
* **Pénétration hors contact** : 0 sur 593 dans cette campagne. Le premier rapport en comptait 3
  (genou d'un contrôle de la cuisse, contact subi). L'anti-pénétration ne traite que les pieds ; ces
  cas restent possibles.
* **Les 5 % de touches à plus de 2 cm dans le ballon hors du contact** (avant correction) : ce
  n'était pas la géométrie de la conduite, mais l'anti-pénétration qui n'aboutissait pas en un seul
  essai (ballon entre les pieds). Elle essaie maintenant jusqu'à trois fois, en levant le pied.

### Contrôles : écart surtout temporel
* Les contrôles « trop éloignés » sont à 3-5 cm au pas du contact. Le ballon arrive à environ
  10 m/s, soit 1 cm par milliseconde ; le pied le rejoint 10 à 15 ms plus tard.
* À ± une image de 60 i/s, 85 % des contrôles sont à 3 cm ou moins.
* 64 contrôles sur 74 sont suivis, environ 20 ms plus tard, d'une touche de conduite du même joueur.
  La cinématique inverse vise alors la touche (priorité de la touche sur le contrôle) : le pied
  rejoint le ballon de la touche, à 1 ou 2 cm du ballon du contrôle. C'est une seule image de
  contact pour deux contacts physiques très proches.
* Restent hors tolérance : les contrôles de ballons hauts (ci-dessous).

### Ballons hauts et lointains (demande 3)
* **Ballons lointains au sol** : le moteur admet un contact jusqu'à 1,1-1,3 m du centre du joueur ;
  la jambe 3D en atteint environ 0,95 m.
  * À l'affichage, le corps se porte vers le ballon autour du contact (« fente », au plus 0,5 m),
    sans modifier la position du moteur. Au-delà, le cas reste classé « hors de portée » : la jambe
    n'est pas forcée.
  * Fente : 93 touches (ballon médian à 0,91 m, d médiane 0,5 cm), 33 contrôles, 13 passes.
  * Hors de portée restants : 7 touches sur 448 (1,6 % ; ballon médian à 1,28 m, d médiane 46 cm),
    4 contrôles.
* **Ballons derrière ou sur le côté** (cause principale des touches trop éloignées) : le moteur
  admet un contact dans toutes les directions ; 31 % des touches et 19 % des contrôles ont le ballon
  à plus de 60° de l'orientation du corps, souvent derrière lui. La jambe ne peut pas frapper vers
  l'arrière.
  * Représentation : le corps pivote vers le ballon autour du contact (0,22 s avant, 0,18 s après),
    au-delà de 60° d'écart, de 75° au plus, puis revient à l'orientation du moteur. C'est un crochet.
  * Pas de pivot pour un ballon collé au joueur (moins de 0,35 m) : il se joue de l'intérieur, de
    l'extérieur ou du talon.
  * Pivot médian 43° (touches) et 42° (contrôles) ; d médiane avec pivot 0,1 cm et 2,9 cm.
* **Ballons hauts** (contrôle de la poitrine, de la cuisse, de la tête) :
  * pas de jambe forcée vers un ballon haut ; le corps se porte vers le ballon (au plus 0,5 m) pour
    que la partie du corps prévue par le moteur le touche ;
  * 8 contrôles « corps » (ballon médian à 1,26 m de haut, d médiane 12,7 cm) ;
  * 4 contrôles hors de portée (ballon médian à 0,96 m de haut et 0,71 m du joueur, d médiane
    29 cm). Il leur faudrait une autre représentation (saut, extension de la jambe en l'air), que
    le squelette actuel n'a pas : cas restants (16 % des contrôles en comptant les contrôles « corps »), à traiter avec les gestes
    aériens (6c, têtes et sauts).
* **Jambes croisées** :
  * Frappes : le pied de frappe est décidé par le moteur. Le ballon est parfois du côté de l'autre
    pied ; la jambe croisait alors derrière la jambe d'appui (25 % des passes, visible sur les
    captures). Représentation : décalage latéral d'affichage du joueur (au plus 0,35 m, médiane
    28 cm pour les passes) pour que le ballon soit devant le pied de frappe. Passes : croisement
    > 10 cm 0 %.
  * Touches et contrôles : la jambe est choisie une fois par geste (pas de changement de jambe en
    cours de geste) : celle du côté du ballon si elle l'atteint, sinon celle qui l'atteint le mieux.
    Croisement > 10 cm : 8 à 14 % avant, 4,5 % des touches et 0 % des contrôles après. Les cas
    restants sont des touches de l'intérieur du pied à travers le corps (captures).

### Son, commentaires et image (demande 4) (`av-sync.cjs`)
* **Avant** : les évènements (sons de frappe, sifflets, commentaires, bannières, score) partaient au
  temps du moteur, donc **0,15 s avant l'image** qui les montre, plus jusqu'à une image d'attente.
* **Correction (rendu)** : les évènements sont mis en file et diffusés quand l'image affichée atteint
  leur instant. Mi-temps et fin restent immédiates, après avoir vidé la file. Avance rapide, ralentis
  et reprise vident la file.
* Mesure : même match, deux fenêtres. Rendu logiciel sans GPU, 4 à 5 images par seconde : la
  granularité d'image domine la mesure.

  | | Avance de l'évènement sur l'image, temps de jeu (médiane [p5, p95]) | Avance en temps réel (médiane) |
  |---|---|---|
  | Avant (11 évènements) | +212 ms [+160, +244] | +197 ms |
  | Après (6 évènements) | −48 ms [−110, −6] | **0 ms** [0, 1] |

  Après correction, l'évènement est diffusé avec l'image qui le montre (même image, 0 ms en temps
  réel). Au plus une image plus tard en temps de jeu (≤ 16,7 ms à 60 i/s, ici une image logicielle).
* L'horloge reste au temps du moteur : 0,15 s de jeu simulé d'avance, sans effet visible.

### Cohérence en ligne (demande 4)
* Indépendamment du résultat identique de la simulation : à la pause commune, les deux onglets ont
  **la même image différée** (même instant affiché, mêmes positions de joueurs et du ballon, mêmes
  phases de geste) et **les mêmes évènements en attente** dans la file. Vérification ajoutée à
  `tests/duel.e2e.cjs` ; réussie.
* Le différé et la file dépendent seulement du temps du moteur, identique des deux côtés.

### Captures (demande 5) (`anim-shots.cjs`)
* `RES=1` : cas résiduels classés par la sonde, y compris défavorables (trop éloigné, hors de portée,
  jambes croisées, pivot), une image au contact.
* `SEQ=1` : séquence de 13 images de −240 à +240 ms autour d'un contact avec pivot, caméra fixe de
  côté puis caméra de jeu.
* Constats :
  * touche « hors de portée » (ballon à 1,25 m, d 25 cm) : le pied est clairement loin du ballon.
    Cas défavorable, rare (moins de 1 % des touches) ;
  * touche « trop éloignée » de la sonde avec la semelle posée sur le ballon : la sonde ne mesure
    que le bout du pied, elle est pessimiste dans ce cas ;
  * contrôles à 3-4 cm : visuellement au contact ;
  * passe et touche à jambes croisées : croisement devant la jambe d'appui, plausible ;
  * séquence de pivot : en gros plan, le buste tourne d'environ 90° en 120 ms puis revient. Cela se
    lit comme un crochet rapide, mais se remarque au ralenti. À la caméra de jeu, le joueur fait une
    trentaine de pixels et le pivot est à peine perceptible.

### Corrections apportées (rendu seul)
1. Touches : jambe choisie une fois par geste (côté du ballon, sinon celle qui l'atteint).
2. Fente d'affichage jusqu'à 0,5 m ; fente de la partie du corps pour les contrôles cuisse,
   poitrine, tête.
3. Pivot d'affichage vers un ballon derrière ou sur le côté (touches, contrôles).
4. Décalage latéral d'affichage des frappes (ballon du côté de l'autre pied).
5. Anti-pénétration en trois essais (radial, puis en levant le pied).
6. Évènements (sons, commentaires, score) au rythme de l'image.

### Non-régression
* **Moteur** : match identique (112bd1dc), avec ou sans diagnostic.
* **Déterminisme** : 5 → 112bd1dc, 104 → 2a6d7bc9, 300 → 8b411e7e.
* **Moteur rapide** : b47d8708.
* **Contacts** : physiquement possibles à 100 %.
* **Tests unitaires** : 128 réussis. **Tests d'interface** : réussis.
* **Match en ligne** : même match des deux côtés, et même image différée avec les mêmes évènements en
  attente à la pause commune.
* **Coût mobile** (`render-cost.cjs`, `AB6=1 REP=4`) : même match, 8 fenêtres de 15 s en alternant
  affichage direct (référence 6a) et contrat. Moyenne des durées d'image par fenêtre :

  | Processeur | Direct (6a) | Contrat (6b) |
  |---|---|---|
  | Non ralenti | 256, 224, 235, 217 ms (moyenne 233) | 238, 245, 232, 281 ms (moyenne 249) |
  | Ralenti ×4 | 412, 387, 491, 326 ms (moyenne 404) | 343, 416, 436, 376 ms (moyenne 393) |

  Écart dans le bruit d'une fenêtre à l'autre (±20 %, selon les phases de jeu), sans tendance
  systématique. Rendu logiciel headless : la mesure compare deux versions, elle ne prédit pas un vrai
  téléphone. Le pivot, le décalage latéral et le choix de jambe ne coûtent une cinématique inverse
  supplémentaire qu'à la première image d'une touche ou d'un contrôle.

### Décision : 6b clôturée avec réserves documentées
**Bilan de référence de 6b** (mesure exhaustive, 593 gestes sur 593, aucun non mesuré ; elle remplace
les chiffres de l'échantillon du premier rapport, qui ne sont pas des résultats définitifs) :
* touches de conduite : **95 % crédibles** ;
* contrôles : **53 % au pas du contact, 85 % à une image près** ;
* passes : 100 % ; centres, dégagements, remises en jeu au pied : mesurés séparément (table ci-dessus).

Le code actuel de 6b reste la référence. La correction du choix de jambe des touches de conduite est
différée : correction indépendante de 6b, avec comparaison sur plusieurs graines et captures avant /
après ; elle n'est pas intégrée à 6c.

Réserves acceptées et documentées :
* contrôles rejoints dans les 10 à 15 ms suivant le contact physique ;
* jambes encore croisées sur une faible proportion des touches (4,5 %), quand la pose reste
  plausible ;
* pénétrations résiduelles brèves hors contact (genou, contact subi) ;
* son et commentaires diffusés au plus une image après le geste ;
* ballons hauts ou hors de portée : à traiter avec les gestes aériens de 6c ;
* pivot rapide : inscrit au backlog de l'étape 7 (contact admis derrière le joueur), sans correction
  visuelle supplémentaire dans 6b. Un pivot étalé masquerait l'incohérence du contact.

Points relevés pendant la clarification, non corrigés (aucun changement de comportement demandé) :
* jambe des touches et contrôles mémorisée avant que le contact soit connu, donc d'après la position
  du ballon à ce moment. Un essai (non conservé) de mémorisation au contact a fait passer, sur un même
  match, les touches crédibles de 94 à 97 %. Correction de rendu possible, à décider ;
* dégagement isolé à 1,33 m (gardien probable), à examiner en 6c.

## 6c — Duels, tacles, têtes, gardien et touche — découpage validé

Décisions :
* le **lancer de touche** rejoint 6c (contact physique et instant de libération du ballon) ;
* les **gestes techniques** rejoignent 6d, avec les feintes, les chutes et les célébrations (leurs
  contacts éventuels restent décrits par le contrat) ;
* les **contrôles hauts hors de portée** rejoignent les gestes aériens (6c-A).

Découpage, avec rapport complet et validation après chaque famille :
1. **6c-A** : têtes, sauts de tête et contrôles aériens ;
2. **6c-B** : gardien (plongeons, prises, parades, sorties aériennes ; diagnostic du dégagement à 1,33 m) ;
3. **6c-C** : tacles en fente et glissés, puis duels corporels ;
4. **6c-D** : lancer de touche.

Chaque rapport : couverture exhaustive, distributions de distances, synchronisation temporelle,
faux contacts visuels, gestes sans contact, captures représentatives (cas défavorables compris),
distinction contact joueur-joueur / joueur-ballon, non-régression complète et coût mobile comparé à 6b.

### Proposition initiale (pour mémoire)
Mêmes principes qu'en 6b : rendu seul, affichage différé de 0,15 s, contact animé = contact physique
du contrat, gestes sans contact représentés comme tels, anciens indicateurs retirés pour les gestes
migrés seulement. Moteur inchangé (112bd1dc, b47d8708).

### Gestes à migrer (sources du moteur, volumes du diagnostic 6a par match)
| Famille | Geste du contrat | Minuteur lu aujourd'hui par le rendu | Volume par match | Point dur |
|---|---|---|---|---|
| Tacles | tacle (fente), tacle (glissé) | `_tk` | ~84 tacles sur le ballon ; 46 fentes et 13 glissés sans contact | contact animé non défini en 6a ; tacle manqué ou sur l'homme sans faux contact visuel |
| Jeu de tête | saut de tête, tête, saut | `jump` | ~32 sauts de tête (50,7 % sans contact), ~30 têtes sans saut | sommet animé +0,26 s après le contact ; saut relancé par le moteur ; tête au ballon (hauteur réelle) |
| Duels | contacts de duel, subi | anciens indicateurs | ~119 duels | deux joueurs sur le même ballon ; lisibilité du vainqueur |
| Gardien | plongeon, mains, prise de balle, saut du gardien | `_dive`, minuteurs du gardien | ~3,5 plongeons (71 % sans contact), ~11 contacts des mains | mains sur le ballon ; plongeon battu sans contact visuel ; ballon tenu dans les mains |
| Reportés de 6b | contrôles de la poitrine, de la cuisse ou de la tête hors de portée ; dégagement du gardien à 1,33 m | | ~16 % des contrôles | représentation aérienne (saut, jambe en l'air) |

### Ce que 6c ajouterait
* Instant animé de chaque famille calé sur le contact physique (anticipation par le différé) :
  * sommet du saut au contact de la tête ;
  * pied ou jambe du tacle sur le ballon au contact ;
  * mains du gardien sur le ballon au contact.
* Gestes sans contact : animation complète, mais **aucun contact visuel**. Le pied, la tête ou la
  main ne passe pas par le ballon (tacle manqué, saut perdu, plongeon battu).
* Cinématique inverse étendue :
  * tête : cou et buste vers le ballon, hauteur de saut adaptée à la hauteur réelle du ballon ;
  * jambe du tacle ;
  * bras et mains du gardien.
* Ballon tenu par le gardien : cohérent avec les mains affichées.
* Anomalies moteur relevées : documentées, non corrigées (comme en 6b).

### Mesures prévues (même sonde, couverture vérifiée)
* Distance tête / mains / jambe ↔ surface du ballon au contact, par famille : médiane, p90, p95,
  part à 1 / 2 / 3 / 4 cm, classes crédible / trop éloigné / pénétration, mesure à ± une image.
* Gestes sans contact : distance minimale au ballon pendant le geste. Un « faux contact visuel »
  correspond à une partie du corps à moins de 1 cm du ballon sans contact physique.
* Hauteur du sommet du saut par rapport au ballon, décalage temporel sommet − contact.
* Captures et séquences avant / après, cas défavorables compris ; coût mobile contre la référence
  6b ; non-régression complète (112bd1dc, b47d8708, déterminisme, tests, match en ligne).


## 6c-A — Têtes, sauts de tête et contrôles aériens — validée
### Principe (rendu seul)
* **Gestes migrés** : saut de tête, tête (sans saut préalable), saut (mur, duel aérien perdu) des
  joueurs de champ, et contrôles hauts (poitrine, cuisse, tête). Le saut du gardien (partie « mains »)
  garde l'ancien indicateur : il relève de 6c-B. Le minuteur `jump` du moteur ne pilote plus ces
  gestes à l'affichage ; le contrat (`js/engine/gesture.js`) les pilote.
* **Synchronisation** (`jumpPhase`, `js/ui/animSync.js`) :
  * le saut dure 0,45 unité de geste, soit 0,72 s de jeu (GS = 1,6) ;
  * l'étalonnage sur le vrai squelette (`calib6`) place le coup de tête (sommet du saut, tête qui
    frappe vers l'avant) à la phase 0,5 ;
  * saut préparé : phase 0,5 au contact physique s'il est connu, sinon au contact prévu par le moteur ;
    le saut affiché commence 0,36 s avant (possible grâce au différé de 0,15 s, le moteur décidant le
    saut 0,28 s avant le contact prévu) ;
  * tête réflexe (sans saut décidé) et contrôle haut : montée compressée dans les 0,15 s avant le
    contact ;
  * saut sans contact : sommet au contact prévu ; saut du mur : calé comme le moteur.
  * Avant 6c-A, le sommet animé tombait 0,26 s après le contact (diagnostic 6a).
* **Hauteur** (`applyAir`, `js/ui/match3d.js`) : l'animation capturée a une hauteur fixe (front à
  2,6 m). Son amplitude (montée du bassin, repli des jambes) est réglée pour que le front (ou la
  poitrine) arrive à la hauteur réelle du ballon au contact. Au-delà de ×1,35, le ballon est classé
  « trop haut pour la tête » (jamais forcé).
* **Surface réelle du corps.** Le contact se vise et se mesure sur la **surface du modèle visible**,
  pas sur un point fixe : pour chaque joueur, un échantillon de sommets du modèle (réaliste de près,
  simplifié de loin) attachés à la tête, au buste et aux genoux, exprimé dans le repère de l'os ; au
  contact, le point de surface le plus proche du ballon. (Premier essai sur des points fixes : un
  « contact à 0 cm » pouvait cacher un ballon engagé de 5 à 8 cm dans le visage ou le buste, visible
  sur les captures ; corrigé.)
* **Contact** (`applyIK`, partie du corps) :
  * le corps pivote vers le ballon s'il arrive de côté ou de derrière (comme une touche de conduite) ;
  * la surface du corps se porte sur la surface du ballon (2 mm d'écart), horizontalement au plus
    0,5 m, verticalement au plus ±0,2 m (±0,25 m pour un contrôle haut) ;
  * contrôle de la cuisse : la jambe du côté du ballon (choisie une fois par geste) se lève pour que
    le genou soit à la hauteur du ballon (la pose d'origine levait toujours la jambe droite).
  * **pose « tête sans saut »** (correction demandée après le premier rapport) : sur un ballon bas, le
    buste se penche juste assez pour baisser la tête ; si la poitrine entrait alors dans le ballon, le
    rendu cherche la plus petite combinaison buste penché (au plus ~50°) + menton rentré (au plus
    0,3 rad, cou limité à 0,65 rad au total) qui amène le front au ballon en gardant la poitrine en
    retrait ; à défaut, la pose la moins pénétrante. Pas de tête plongeante, pas de flexion des genoux
    (essai écarté : la poitrine entrait dans le ballon plus souvent).
* **Pas de pénétration** : la tête, la poitrine (et les genoux pour un contrôle de la cuisse) n'entrent
  pas dans le ballon (8 mm tolérés au pas du contact) : ballon amorti contre la poitrine, ballon qui
  repart de la tête. Le corps s'en écarte, au plus 0,3 m, dans la direction centre du ballon → centre de
  la partie (une sortie vers le point de surface le plus proche, ou vers le bassin, échoue quand le
  ballon est déjà engagé dans la tête). Les mains ne font pas écarter le corps (un bras levé
  pousserait la tête hors du contact).
* **Aucun faux contact visuel** : pour un saut sans contact (duel aérien perdu, saut gêné), si une
  partie du corps (front, poitrine, mains, genoux, pieds) approche le ballon à moins de 3 cm, le joueur
  en est écarté à l'affichage (au plus 0,35 m) ; si le ballon passe à portée, le front reste sous lui.

### Méthode de mesure
* `probeAir` (`js/ui/match3d.js`) et `anim-probe.cjs` (`AIR=1 SPEED=20`) : un match complet,
  simulation accélérée (au plus 1 s de jeu par image), chaque geste rejoué pas à pas comme à l'écran,
  ancien rendu puis contrat. Ralentis coupés pendant la sonde (voir défaut d'interface ci-dessous).
* **Couverture** : tous les gestes aériens des joueurs de champ dont l'instant de référence (contact,
  sinon contact prévu) tombe pendant la sonde, avec ou sans contact, comptés à chaque relevé.
* Avec contact : distance de la partie du corps du contact à la surface du ballon (au pas du contact,
  et à ± une image), instant du sommet du saut − contact, phase de l'animation au contact.
* Sans contact : distance minimale de **tout le corps** au ballon pendant le geste ; faux contact
  visuel sous 1 cm ; bousculade (contact joueur-joueur du moteur) relevée séparément.

### Résultats (deux matchs complets, couverture 244 gestes sur 244, aucun non mesuré)
Mêmes gestes, ancien rendu → contrat ; d = surface du corps ↔ surface du ballon au contact.

| Famille | n | Médiane, ancien → contrat (cm) | p90 / p95 (cm) | \|d\| ≤ 1 / 2 / 3 / 4 cm | Crédible / trop éloigné / pénétration | À ± 1 image ≤ 3 cm | Sommet du saut − contact (sauts réels) | Autre partie du corps dans le ballon | Bousculade |
|---|---|---|---|---|---|---|---|---|---|
| Saut de tête, contact de la tête | 45 | 15,5 → −0,4 | 1,3 / 1,5 | 89 / 98 / 98 / 98 % | **98** / 2 / 0 % | 98 % | **−3 ms** (33) ; ancien +299 ms | 2 | 6 |
| Tête sans saut (réflexe) | 50 | 13,2 → −0,4 | 1,5 / 3,1 | 80 / 94 / 94 / 96 % | **92** / 6 / 2 % | 96 % | phase 0,49 au contact ; ancien +143 ms | **23** | 4 |
| Contrôle de la poitrine | 60 | 19,0 → −0,6 | 0,4 / 0,8 | 87 / 93 / 95 / 98 % | 87 / 2 / 12 % | 95 % | phase 0,49 | 0 | 3 |
| Contrôle de la cuisse | 45 | 34,7 → 0,5 | 4,9 / 5,3 | 53 / 69 / 76 / 82 % | 76 / 22 / 2 % | 76 % | — | 0 | 3 |
| Saut de tête touché de la cuisse | 1 | 68,2 → 24,3 | | | 0 / 100 / 0 % | | | | |

Gestes sans contact (distance minimale de tout le corps au ballon pendant le geste) :

| Famille | n | Distance minimale (médiane, p5) | Faux contact visuel (< 1 cm) | < 5 cm | Écartement d'affichage | Bousculade (joueur-joueur) |
|---|---|---|---|---|---|---|
| Saut de tête perdu (duel, coupe, receveur devancé) | 40 | 36,8 cm, 4,0 cm | **0** (ancien rendu : 6) | 3 | 3 | 15, dont 0 faux contact au ballon |
| Saut du mur | 3 | 108 cm | 0 | 0 | 0 | 0 |

**Joueur-joueur / joueur-ballon** : les bousculades du moteur (épaule contre épaule pendant un duel
aérien) sont relevées séparément ; 15 sauts perdus en comportent une, aucun ne montre de contact
avec le ballon. Le contact entre joueurs n'est pas un contact au ballon et n'est pas représenté par
le ballon.

**Écarts restants (non masqués)** :
* **Tête réflexe sur un ballon bas : poitrine dans le ballon au contact** (23 sur 50, médiane 6 cm,
  jusqu'à 13 cm). Le moteur annonce une tête sur un ballon centré vers 1,5-1,6 m, sous le front d'un
  joueur debout ; le ballon affiché est en outre agrandi (rayon ×1,15, ×1,45 sur mobile) pour rester
  lisible. Quand le front le touche de face, sa moitié basse atteint la poitrine. Essais : buste penché
  (retenu, 2 cas sur 7 dans l'essai court, 46 % sur les deux matchs), genoux fléchis (pire, écarté).
  Incohérence perceptible en gros plan. À décider (voir la décision proposée).
* **Contrôle de la cuisse** : 22 % à plus de 3 cm (médiane des écarts 4-5 cm) : ballon plus haut
  que le genou levé au maximum, ou plus bas que le genou au repos (0,42 m) — contact du tibia plutôt
  que de la cuisse.
* **Contrôle de la poitrine** : 12 % de pénétration de 1 à 8 cm au pas du contact (ballon amorti).
* **Saut de tête touché de la cuisse** (1 cas) : 24 cm, représentation aérienne de la jambe absente.
* **Tête sur un ballon à 0,37 m** (un cas vu en capture d'essai) : le moteur compte une tête sur un
  ballon presque au sol ; aucune représentation (plongeon de la tête) : anomalie du moteur, backlog.

### Non-régression 6b (même code, autre match, 480 s)
Touches de conduite 94 % crédibles (référence 95 %), passes 100 % (référence 100 %), contrôles 71 % au
pas du contact (référence 53 % : les contrôles hauts sont désormais représentés). 608 gestes sur 610
mesurés ; 2 non mesurés (joueur absent de l'affichage au moment du relevé), signalés par la sonde.

### Défaut d'interface relevé (hors 6c, non corrigé)
* Ralenti programmé qui fige le match à très faible cadence d'image : enregistré séparément,
  **DI-1** dans `docs/defauts-interface.md` (cause, impact, correction proposée).

### Captures (`anim-shots.cjs`, `AIR=1`)
* Avant / après au même instant (image du contact), caméra de côté relevée :
  * saut de tête (ballon à 2,34 m) : ancien rendu, ballon loin au-dessus du joueur ; contrat, front
    sur le ballon au sommet du saut ;
  * contrôle de la poitrine **défavorable** (pénétration 8 cm) : le ballon chevauche la poitrine et
    les bras ;
  * contrôle de la cuisse trop éloigné (4,4 cm, ballon plus bas que le genou levé) ;
  * saut de tête perdu (coupe) : aucun contact visuel.
* Séquence de −240 à +240 ms autour d'une tête (caméra de côté et caméra de jeu) : le front touche
  le ballon à 0 ms, puis le joueur pivote et le ballon repart ; l'adversaire saute à côté sans le
  toucher.
* Premier essai (avant la surface réelle du corps) : tête réflexe avec le ballon engagé dans le
  visage, alors que la sonde mesurait 0 cm sur un point fixe intérieur — d'où la correction.

### Non-régression et coût
* Moteur : match identique (112bd1dc), avec ou sans diagnostic ; déterminisme 5 → 112bd1dc,
  104 → 2a6d7bc9, 300 → 8b411e7e ; moteur rapide b47d8708.
* Couche d'affichage sans effet sur le match (test) ; nouveau test : coup de tête animé (phase 0,5)
  exactement au contact, saut sans contact calé sur le contact prévu, début du geste au plus 0,36 s
  avant le contact (0,15 s pour une tête réflexe).
* Tests unitaires : 129 réussis (128, plus le test des gestes aériens) ; tests d'interface réussis ; match
  en ligne entre deux managers réussi (même match, même image différée à la pause).
* Coût mobile (`render-cost.cjs`, `AB6=1 REP=4`), 6c-A et référence 6b mesurées l'une après l'autre ;
  rapport contrat / affichage direct dans la même série (la machine varie d'une série à l'autre) :

  | Processeur | 6c-A : direct / contrat | Référence 6b : direct / contrat |
  |---|---|---|
  | Non ralenti | 179 / 178 ms (0,99) | 210 / 207 ms (0,99) |
  | Ralenti ×4 | 342 / 332 ms (0,97) | 334 / 319 ms (0,95) |

  Pas d'écart mesurable. L'échantillon de surface est calculé une fois par joueur et par modèle
  (réaliste / simplifié) ; il n'est parcouru que pour les joueurs en geste aérien ou en contrôle haut.

### Décision proposée
* **Atteint** : coup de tête animé au contact (sommet −3 ms, contre +0,3 s avant) ; tête au ballon dans
  98 % des sauts de tête et 92 % des têtes réflexes ; contrôle de la poitrine 95 % à une image près ;
  **aucun faux contact visuel** sur 43 sauts sans contact (6 avec l'ancien rendu) ; aucune pénétration
  de la tête ; bousculades joueur-joueur distinguées des contacts au ballon.
* **Écart perceptible restant, à trancher avant validation** : poitrine dans le ballon pour une tête
  réflexe sur ballon bas (46 % de ces têtes, médiane 6 cm). Options, toutes dans le rendu :
  1. l'accepter comme réserve (visible surtout en gros plan) ;
  2. représenter ces contacts bas autrement (tête plongeante : corps projeté vers l'avant, poitrine
     en retrait) — nouvelle animation à construire ;
  3. réduire l'agrandissement d'affichage du ballon (×1,15, ×1,45 sur mobile), décision globale qui
     touche toute la lisibilité.
* Autres réserves mineures : contrôle de la cuisse (22 % à 4-5 cm), contrôle de la poitrine amorti
  (12 % de pénétration au pas du contact), 1 saut de tête touché de la cuisse, tête sur ballon
  presque au sol (anomalie du moteur, backlog). Défaut d'interface du ralenti figé (hors 6c).
* **6c-B n'est pas commencée.**

### Correction ciblée : pose « tête sans saut » (après le premier rapport de 6c-A)
Demande : la poitrine entrait dans le ballon sur 23 têtes sans saut sur 50 (médiane 6 cm, jusqu'à
13 cm). Correction exclusivement visuelle, sans tête plongeante, sans changer la taille du ballon,
le moteur ni les seuils.

**Ce que le diagnostic a montré** (banc d'essai `headTest` et captures de près) :
* Une première correction (buste penché à la demande pour dégager la poitrine) réduisait la mesure
  (23 → 6) mais produisait, de près, des poses peu naturelles : joueur très penché, ballon posé sur la
  nuque. Mesurer la seule distance ne suffisait pas : la sonde relève désormais aussi **la zone de la
  tête qui touche** (front, côté, dessus, arrière) et l'angle entre le regard et le ballon.
* Avant toute correction, la plupart des têtes sans saut touchaient déjà le ballon du **côté ou de
  l'arrière** du crâne. Deux causes, toutes deux dans le rendu :
  1. l'animation capturée du saut penche le corps vers l'avant (~0,27 rad au coup de tête) ; pour une
     tête sans saut (amplitude 0), cette inclinaison restait entière : la tête passait 0,3 m **devant**
     le ballon, et c'est la nuque qui le touchait ;
  2. la pose tourne la tête vers le ballon d'après l'orientation du corps avant le pivot vers le
     ballon ; après le pivot, les deux rotations s'additionnaient.
* L'animation de la tête comporte un coup de tête (menton vers la poitrine) : ajouté à un buste penché,
  il présentait le sommet du crâne au ballon.

**Pose retenue** (`applyAir`, `applyIK`, `js/ui/match3d.js`) :
* pour les têtes, l'inclinaison du corps de l'animation de saut est réduite avec l'amplitude du saut
  (comme la hauteur et le repli des jambes déjà). Les contrôles hauts la gardent : sans elle, le premier
  de deux touchers de poitrine rapprochés (17 ms) restait à 4 cm du ballon (médiane, 22 cas), relevé par
  la mesure puis vérifié en rejouant le même match avec et sans ce changement ;
* après le pivot vers le ballon, la tête est réorientée vers le ballon depuis l'orientation réelle du
  corps (au plus 1,1 rad, comme la pose d'origine) ;
* ballon bas : la tête descend d'abord par la flexion des genoux (au plus 30 cm), le buste ne se
  penchant que pour le reste ; ballon derrière : légère inclinaison vers l'arrière (déviation de la
  nuque, au plus ~26°), jamais le buste vers l'avant ;
* le visage reste presque face au ballon (inclinaison vers le bas au plus 0,25 rad) quand le buste se
  penche ; c'est le front qui est visé (points de surface du front et du visage) ;
* si la poitrine entre encore dans le ballon : plus petite combinaison buste penché + menton rentré qui
  la dégage en gardant le front au ballon ; jamais au prix du contact de la tête (un premier essai sans
  cette règle dégradait un cas : tête 0,6 → 4,5 cm) ;
* seuil « ballon proche » des sauts sans contact porté de 0,9 m à 1,3 m (faux contact de la poitrine
  relevé pendant la vérification, ballon à 0,97 m).

**Banc d'essai** (`HEADTEST=1 node tools/bench/anim-probe.cjs`) : joueur seul, ballon à 0,45 m, à 0°,
45°, 90°, 135°, 180° et à 1,5 / 1,75 / 2,1 m, modèle simplifié et réaliste (30 situations) : contact
du front dans 24 cas (côté dans 6 : ballon nettement derrière ou très bas sur le côté), regard vers le
ballon à 6-25° hors de ces cas, tête à 0,2 cm de la surface, poitrine dégagée dans les 30 cas
(+0,5 à +14 cm).

**Mêmes cas rejoués.** Les matchs du premier rapport n'étaient pas rejouables (sonde sans graine).
La sonde accepte maintenant `SEED=n` (outil seulement : `Math.random` de la page et horloge de création
de la partie figés), et deux passes donnent le même match. Deux matchs complets (graines 21 et 22),
code avant (commit 1eac56d) puis après, mêmes critères ; comparaison geste par geste (même joueur,
même instant). Les matchs divergent après la mi-temps (choix d'interface de la causerie) : seuls les
gestes appariés sont comparés ; aucun n'est exclu des mesures de chaque passe.

**Résultats** (mêmes gestes avant/après, appariés par joueur et instant ; 376 gestes appariés sur 398 ;
mêmes seuils : crédible −1 à +3 cm, trop éloigné > 3 cm, pénétration < −1 cm ; « autre partie dans le
ballon » : poitrine ou genou à plus de 1 cm dans le ballon au contact) :

| Famille (n appariés) | | crédible | trop éloigné | pénétration | autre partie dans le ballon |
|---|---|---|---|---|---|
| Tête sans saut (66) | avant | 94 % | 6 % | 0 % | **26** (médiane −6,1 cm, max −13,4) |
| | après | 95 % | 5 % | 0 % | **1** (−1,7 cm) |
| Saut de tête, tête (52) | avant | 92 % | 6 % | 2 % | 6 (médiane −2,3, max −9,7) |
| | après | 88 % | 12 % | 0 % | 0 |
| Saut de tête sans contact (74) | avant | faux contacts 2 | | | |
| | après | faux contacts 0 | | | |
| Contrôle haut, poitrine (116) | avant | 78 % | 4 % | 17 % | 0 |
| | après | 84 % | 7 % | 9 % | 0 |
| Contrôle haut, cuisse (66) | avant | 70 % | 26 % | 5 % | 0 |
| | après | 70 % | 26 % | 5 % | 0 |

Zone de la tête au contact (passe de la version d'origine refaite avec la mesure de zone, 247 gestes
appariés ; la passe a divergé plus tôt que la première) :
* tête sans saut (49) : avant arrière 29, côté 15, front 4, dessus 1 → après **front 48**, arrière 1 ;
* saut de tête (31) : avant arrière 22, côté 5, dessus 3, front 1 → après front 16, côté 11, arrière 4.

Réserves :
* sauts de tête : 3 cas nouvellement à 3,4-4,2 cm (4 cas améliorés, dont un à −4,7 cm ramené à −0,4) ;
  4 contacts encore par l'arrière de la tête et 11 par le côté (ballon nettement sur le côté ou derrière
  le joueur, que le moteur admet) ;
* contrôles de la poitrine : les cas « tête puis poitrine du même joueur à moins de 50 ms » (10)
  n'affichent qu'une pose, celle de la tête ; 4 restent trop éloignés de la poitrine ;
* contrôles de la cuisse : inchangés (réserve déjà documentée).

**Captures** (mêmes gestes, version d'origine et corrigée, même graine) : de près, la version d'origine
montre le corps entier penché en avant et le ballon sur l'arrière ou le côté du crâne ; la version
corrigée, le joueur droit, genoux fléchis pour un ballon bas, ballon au front. En vue de jeu (séquence
de −120 à +120 ms), le ballon passe de la poitrine et des épaules à la tête. Aucun défaut de cou ni de
contact faux relevé sur ces captures. Deux captures n'ont pas abouti : la caméra fixe de côté des
séquences (`SEQ=1`) ne cadrait pas le joueur, et la capture ciblée d'un saut de tête (graine 21,
1058,5 s) n'a pas été atteinte dans le temps imparti ; ce sont des limites de l'outil de capture.

**Non-régression** : empreintes du moteur inchangées (112bd1dc ; graine 104 → 2a6d7bc9 ; 300 → 8b411e7e ;
moteur rapide b47d8708) ; 129 tests unitaires, tests d'interface et test du match à deux réussis ; sonde
6b (graine 21, 8 min, version d'origine / corrigée) : conduite 92 / 91 %, contrôles 55 / 56 %, passes
92 / 92 % crédibles (le code des gestes au pied n'est pas modifié ; les deux passes en temps réel ne
sont pas identiques au geste près : 626 / 621 gestes) ; coût d'affichage : pas d'écart mesurable dans
le bruit de mesure (images de 170 à 260 ms dans les deux versions en rendu logiciel sans GPU).


**Décision (utilisateur)** : 6c-A validée après la correction ciblée. Réserves conservées : quelques
contacts de tête par le côté ou l'arrière (ballons arrivant de côté ou de derrière) ; quelques sauts de
tête à 3,4-4,2 cm ; séquences rapprochées tête puis contrôle de poitrine ; contrôles de la cuisse. Seuils
inchangés. DI-1 suivi séparément.

## 6c-B — Gardien — validée avec réserves

**Décision (utilisateur)** : 6c-B validée avec réserves. Réserves conservées explicitement : 6 contacts des
mains sur 34 à plus de 10 cm ; pénétrations des gants dans le ballon ; glissement du ballon pendant une prise
en plongeon ; ballon tenu avec gants croisés et bras traversant partiellement le buste ; relances au pied avec
un déplacement du corps de 35 cm en un pas (anomalie préexistante de la cinématique de frappe).

### Constat de départ (version d'origine, même sonde)
Sonde dédiée `probeGK` (`GK=1 node tools/bench/anim-probe.cjs`) : tous les gestes du gardien (plongeon, saut
« mains », mains debout, prise, relances au pied), avec ou sans contact ; distance des GANTS (surface du
modèle visible, MH ou simplifié) à la surface du ballon affiché ; ballon tenu (écart et pénétration des
gants, glissement du ballon par rapport aux gants) ; saut du ballon à la prise et au lâcher ; saut du corps
affiché par rapport au moteur. Deux matchs complets (graines 21 et 22), couverture 32/32 gestes.
* Au contact, les gants étaient à 92 cm du ballon (médiane), jusqu'à 2,1-2,6 m ; aucun contact crédible.
* Deux défauts d'origine expliquent la plupart des écarts : le côté du plongeon était tiré de l'axe du
  terrain sans tenir compte de l'orientation du gardien (et inversé en seconde période par un facteur de
  vue, alors que la vue retournée est une simple rotation) ; la pose de plongeon couche le corps sur le
  côté et place les gants à ~2,3 m de l'origine, alors que le moteur fait déjà glisser le gardien et
  place ses mains à 0,95 m au-delà du corps (portée comptée deux fois).
* Parade debout : la pose de parade (`block`) et le petit saut étaient lancés par le moteur APRÈS le
  contact, donc toujours en retard.
* Ballon tenu : jamais entre les deux gants (0 % des images), gant jusqu'à 4,9 cm dans le ballon.
* Relance du gardien ballon en main (le « dégagement à 1,33 m » de 6b) : le moteur frappe le ballon là où
  il le tient (0,3 m devant lui, 1,05 m de haut, sans armé) ; le pied ne peut pas l'atteindre ; le ballon
  sautait de 1,5 m entre les mains et sa trajectoire.

### Principe (rendu seul ; moteur, physique, contacts et décisions inchangés)
* Contrat (`js/ui/animSync.js`) : contact des mains du gardien (plongeon, sortie aérienne, mains debout,
  prise) ; résultat lu dans l'enregistrement grâce au différé de 0,15 s : capté (ballon tenu juste après),
  dévié (le ballon garde plus de 60 % de sa vitesse et dévie de moins de 35°), repoussé sinon. Parade
  debout et petit saut calés sur l'instant réel du contact. Côté du plongeon lu sur le déplacement réel du
  gardien. Ballon bas touché debout à plus d'un mètre : plongeon court vers lui, calé sur le contact.
* Rendu (`js/ui/match3d.js`, `applyGK`) : cinématique inverse des deux bras (épaule, coude) vers des points
  de la surface du ballon selon le résultat — capté : deux mains derrière le ballon ; repoussé : deux
  paumes sur la face qui arrive ; dévié : une main ; flexion des genoux pour un ballon bas, rotation vers
  le ballon, corps porté vers lui si les bras ne suffisent pas, aucune autre partie du corps dans le
  ballon. Plongeon : corps recalé sur la portée des mains du moteur et orienté vers le point de contact.
  Décalage du corps affiché borné à 6 m/s et sa rotation à 10 rad/s (aucun saut d'une image à l'autre).
* Ballon tenu : entre les deux gants, ramené contre la poitrine en 0,35 s ; il suit le corps.
* Plongeon battu, sortie manquée : aucune pose de contact ; si un gant approchait à moins de 3 cm du
  ballon, le corps s'en écarterait (jamais déclenché dans les matchs mesurés).
* Relance ballon en main : le ballon est lâché dans les 0,15 s avant la frappe et frappé à hauteur de
  genou (0,6 m) ; il rejoint la trajectoire du moteur en 0,12 s.

### Résultats (deux matchs complets ; avant : 32 gestes, après : 49 ; couverture 100 % des deux côtés)
Seuils inchangés : crédible −1 à +3 cm, trop éloigné > 3 cm, pénétration < −1 cm (minimum dans ±1 pas).

| Famille | avant | après |
|---|---|---|
| Contacts des mains (tous) | 17 · médiane 92,5 cm · crédible 0 | 34 · médiane 0,1 cm · crédible 12 · ±5 cm 19 · ±10 cm 27 · > 10 cm 6 |
| Mains debout (arrêt, prise) | 14 · médiane 92,5 cm, max 213 | 25 · médiane −0,5 cm · p90 13,4 · max 175 |
| Plongeon avec contact | 2 · 260 cm | 8 · médiane 0,3 cm · p90 65 |
| Sortie aérienne avec contact | 1 · 231 cm | 1 · 1,1 cm |
| Plongeon battu, sortie manquée (faux contact < 1 cm) | 0 / 6 | 0 / 6 (approche min. médiane 139 cm) |
| Relance au pied | 9 · crédible 56 % · max 115 cm | 9 · crédible 89 % · max −0,4 cm |
| Saut du ballon au lâcher | médiane 152 cm | médiane 15 cm, max 37 |
| Ballon tenu, deux gants au ballon | 0 % des images | 100 % (debout), 92 % (plongeon) |
| Saut du corps affiché d'un pas à l'autre | 0 | ≤ 6,3 cm (borne), sauf relances au pied 35 cm (comme avant) |

Synchronisation : le minimum de distance des gants au ballon tombe à 21 ms du contact physique (médiane ;
avant : 144 ms). Résultat lu dans l'enregistrement (après) : repoussé 19, dévié 8, capté 7.

### Réserves (cas défavorables, non exclus des mesures)
* 6 contacts sur 34 restent à plus de 10 cm : deux plongeons courts (ballon au sol à 1,4-1,5 m du
  gardien) à 0,65 m et 1,75 m, une déviation haute (ballon à 2,23 m) à 22 cm, trois déviations d'une main
  à 7-14 cm ;
* pénétrations des gants de 1 à 15 cm sur 13 contacts (mesure : minimum dans ±1 pas autour du contact ;
  un ballon à 20 m/s parcourt 20 cm en un pas) ;
* prise en plein plongeon : ballon tenu avec un gant jusqu'à 12 cm dedans et un glissement de 22 cm
  d'une image à l'autre au moment où le plongeon s'achève ;
* sortie aérienne au-dessus de 2,9 m : gants à 1-7 cm selon le match (amplitude du saut) ;
* relance au pied : le corps se porte vers le ballon de 35 cm en un pas (cinématique de frappe de 6b,
  identique avant/après) ;
* captures : la caméra de côté de l'outil cadre mal le gardien (ballon souvent hors champ ou masqué par
  le corps).

### Captures (`anim-shots.cjs`, `GK=1`, mêmes gestes avant/après, graine 22, au contact et à ±)
La caméra de côté de l'outil cadre mal le gardien (ballon masqué par le corps) ; une vue plongeante
centrée sur le ballon a été ajoutée pour le gardien. Constat (vue plongeante) :
* sortie aérienne repoussée : gants à 2,3 m du ballon avant, au ballon après ;
* ballon au sol à 1,4 m repoussé : avant, gardien debout bras tendus, ballon loin ; après, plongeon court,
  gants au ballon ;
* prise : ballon tenu contre la poitrine entre les gants (+300 ms) ; défaut visible : gants croisés devant
  le ballon, bras peu visibles (ils traversent en partie le buste) ;
* plongeon battu : aucun gant au ballon ;
* défavorables (non écartés) : une déviation d'une main à 16 cm ; dans cette passe de capture, une relance
  au pied d'un ballon au sol à 1,9 m du pied (le match a divergé de la passe de référence à cet instant :
  ce geste était à −0,4 cm dans les deux matchs mesurés ; frappe de 6b, hors gardien au sens strict).

### Non-régression
* Empreintes du moteur inchangées : 112bd1dc ; graine 104 → 2a6d7bc9 ; 300 → 8b411e7e ; moteur rapide
  b47d8708 ; la couche d'affichage ne modifie pas le match (test unitaire).
* 130 tests unitaires (dont le nouveau test du résultat lu dans l'enregistrement), tests d'interface (13
  étapes ; un premier passage a échoué par un rechargement de la page dû à un changement de version de
  l'application pendant le test, réussi au second passage) et test du match à deux (en ligne) réussis.
* Sonde 6b (graine 21, 8 min, version d'origine / corrigée) : conduite 92 / 92 %, contrôles 55 / 56 %,
  passes 92 / 92 %, centres et dégagements 100 / 100 % crédibles.
* Coût d'affichage (rendu logiciel sans GPU, mesures alternées) : sans ralentissement 211 ms (origine) /
  219-249 ms par image ; processeur ralenti ×4 348-358 / 292-363 ms : pas d'écart mesurable dans le bruit.
  Deux passes de référence sans vue 3D (17 et 23 ms, 900 images en 15 s) ont été écartées.
* Outils : sonde `probeGK` (`GK=1`), relevé pas à pas (`GKSERIES=1`), bancs `GKTEST` et `DIVESIDE`.



## 6c-C — Tacles et duels corporels — validée avec réserves

**Décision (utilisateur)** : 6c-C validée avec réserves (synchronisation des fentes et représentation des
contacts ballon suffisamment améliorées). Réserves conservées dans le rapport et le backlog, sans les masquer :
38 % des fentes avec contact ballon trop éloignées, dont 18 au-delà de 30 cm ; 7 % de pénétrations du pied
dans le ballon ; glissés sur l'homme trop éloignés des jambes de la victime ; chevauchements de bustes dans
les tacles sur l'homme ; deux faux contacts de fentes manquées ; pied estimé sous le sol ; poses peu
naturelles de la jambe d'appui. Moteur, physique, contacts, décisions et arbitrage non modifiés pour ces
résultats : les incohérences moteur/rendu restent documentées pour une décision ultérieure.

### Constat de départ (version 6c-B, même sonde)
Sonde dédiée `probeTK` (`TK=1 node tools/bench/anim-probe.cjs`) : tous les tacles (fente, glissé), avec contact
ballon, contact sur l'homme (faute ou non, lu dans les notes du moteur) ou sans contact ; distance de la
pointe des pieds à la SURFACE du ballon au contact (minimum dans ±1 pas) ; écart entre les jambes du tacleur
et celles des adversaires (segments hanche-genou-cheville, rayon 6 cm) ; approche minimale du ballon pour un
tacle manqué ; déplacement du corps affiché par rapport à la position du moteur ; et tous les débuts de
déséquilibre (`bump`, duels et chocs) avec l'écart entre les bustes. Deux matchs complets (graines 21 et 22),
couverture 213/213 tacles.
* Fente avec contact ballon : pied à 42 cm du ballon (médiane) au contact ; 4 % crédibles. La pose du tacle
  suivait l'ancien minuteur, 1,6 fois plus long que le geste réel : jambe tendue au maximum 149 ms après le
  contact (médiane).
* Tacle manqué : pied au ballon (< 1 cm) sur 5 tacles sans contact ballon (faux contact ballon).
* Fente avec faute sur l'homme : jambe à 1,2 cm des jambes de la victime (médiane) — souvent juste, par la
  géométrie du moteur ; contact sans faute : 38 cm.
* Duels et chocs : le moteur déclenche un déséquilibre quand deux centres sont à moins de 1 m (duel : 0,85 m) ;
  les bustes affichés sont alors à 54-55 cm l'un de l'autre (médiane).

### Principe (rendu seul ; moteur, physique, contacts, décisions et arbitrage inchangés)
* Contrat (`js/ui/animSync.js`, `tacklePhase`) : la phase du tacle suit la cinématique du moteur (`tackleFoot` :
  fente 0,55 s, jambe tendue à 0,36 s ; glissé 0,9 s, couché à 0,3 s, relevé à 0,6 s), et non plus l'ancien
  minuteur. Contact ballon : la jambe est tendue à l'instant réel du contact (s'il tombe avant 0,36 s).
* Contact ballon : cinématique inverse de la jambe d'attaque vers la surface du ballon au contact, sans
  déplacer le corps ; si la jambe ne suffit pas, le joueur fléchit sur sa jambe d'appui (bassin abaissé de
  0,35 m au plus). Une première version portait le corps de la fente vers le ballon (≤ 0,35 m) : mesurée,
  elle changeait surtout des « trop éloignés » en pénétrations (crédibles 55 → 47 %, pénétrations 6 → 17 %) ;
  retirée.
* Contact sur l'homme (note du moteur) : la jambe d'attaque va sur le tibia de l'adversaire le plus proche
  à l'instant noté, sans contact ballon ni déplacement du corps. La phase n'est pas recalée sur ce contact
  (essai mesuré : écart médian 1,2 → 6,7 cm).
* Tacle sans contact ballon : les pieds sont tenus à au moins 3 cm du ballon (anti-pénétration élargie).
* Glissé : aucun déplacement ajouté ; le corps suit la position du moteur (qui fait lui-même glisser le
  joueur), la pose couchée suit la phase réelle.
* Duels et chocs : aucune modification (un penché vers l'adversaire a été essayé : interpénétrations des
  bustes 6 → 14-21 ; retiré).

### Résultats (deux matchs complets ; avant : 216 tacles, après : 208 ; couverture 100 % des deux côtés)
Seuils inchangés : crédible −1 à +3 cm, trop éloigné > 3 cm, pénétration < −1 cm (minimum dans ±1 pas). Les
matchs du navigateur ne sont pas strictement identiques d'une passe à l'autre (cadence d'image) : le match de
la graine 21 diverge de la passe de référence à 513 s ; 110 tacles appariés (même joueur, même instant).

| Famille | avant | après |
|---|---|---|
| Fente, contact ballon | 112 · médiane 42,3 cm · p90 61 · crédible 4 % · trop éloigné 96 % · pénétration 0 % | 122 · médiane 1,3 cm · p90 50 · crédible 55 % · trop éloigné 38 % · pénétration 7 % |
| idem, appariés | 61 · médiane 42,0 · crédible 5 % | 61 · médiane 1,6 · crédible 57 % · pénétration 5 % |
| Fente, faute sur l'homme (jambe↔jambes) | 22 · médiane 1,2 cm · ≤ 5 cm 59 % | 11 · médiane −4,0 cm · ≤ 5 cm 82 % (max 29 cm) |
| Fente, contact sur l'homme sans faute | 8 · médiane 38,5 cm · ≤ 5 cm 0 % | 9 · médiane 5,1 cm · ≤ 5 cm 44 % |
| Fente manquée : faux contact ballon (< 1 cm) | 5 / 49 | 2 / 42 (approche min. médiane 37 cm) |
| Glissé, faute sur l'homme | 11 · médiane 33,8 cm · ≤ 5 cm 18 % | 7 · médiane 44,3 cm · ≤ 5 cm 43 % |
| Glissé, contact ballon | — | 1 · 48,5 cm (hors de portée sans déplacer le corps) |
| Glissé manqué : faux contact ballon | 0 / 14 | 0 / 16 (approche min. médiane 99 cm) |
| Déplacement du corps ajouté (max) | fente 34,6 cm (ancienne fente du rendu) | fente avec contact 6,8 cm ; glissé 0 |

Synchronisation (fente, contact ballon) : distance minimale pied↔ballon atteinte à 15 ms du contact
(médiane ; p90 212 ms ; avant : 149 ms, p90 537 ms).

Duels et chocs (début d'un déséquilibre, écart entre les bustes affichés, inchangés par 6c-C) :
| | avant | après |
|---|---|---|
| Duels, chocs entre adversaires | 2202 · médiane 55,4 cm · < 0 : 77 | 2153 · médiane 54,0 cm · < 0 : 88 |
| Chocs entre partenaires | 1244 · médiane 54,0 cm · < 0 : 39 | 1241 · médiane 52,5 cm · < 0 : 47 |
| Tacle sur l'homme | 8 · médiane 30,3 cm · < 0 : 0 | 8 · médiane −3,0 cm · < 0 : 5 (≤ −17 cm) |

### Réserves (cas défavorables, non exclus des mesures)
* Fente avec contact ballon : 38 % restent trop éloignés, dont 18 au-delà de 30 cm (jusqu'à 1,18 m) : le
  moteur compte un contact ballon que la jambe ne peut pas atteindre sans déplacer le corps ; 7 % de
  pénétrations (1 à 3 cm).
* Glissé avec faute : jambe à 44 cm des jambes de la victime (médiane) ; la pose couchée du rendu ne suit
  pas la position relative des deux joueurs.
* Tacle sur l'homme : au moment du choc, les bustes s'interpénètrent dans 5 cas sur 8 (jusqu'à −17 cm), là
  où l'ancienne pose (plus tardive) les séparait ; trois de ces cas ont des centres à 0,25-0,57 m dans le
  moteur. Un buste redressé au contact a été essayé (−6 → −17 cm sur le cas mesuré) : retiré.
* Duels et chocs : déséquilibre déclenché par le moteur à moins de 1 m entre les centres ; les corps
  affichés restent à ~54 cm sans se toucher (médiane), avec ~2-4 % d'interpénétrations (inchangé).
* Tacles manqués : 2 fentes passent encore à moins de 1 cm du ballon (−0,4 cm) ; pointe du pied estimée
  à 4 cm sous le niveau de la pelouse au contact (médiane ; avant +2 cm).

### Captures (`anim-shots.cjs`, `TK=1`, mêmes tacles avant/après, graine 22, vue plongeante, −150 ms / contact / +200 ms)
Neuf tacles choisis dans la mesure (favorables et défavorables, non écartés). L'outil de capture ne gardait
que 1,4 s d'historique d'affichage pour une recherche sur 30 s : une première passe filmait des instants
faux (distances incohérentes avec la sonde) ; corrigé (32 s), les distances affichées par l'outil
concordent avec la sonde.
* Fente, contact ballon (2 cas favorables) : avant, le tacleur est encore debout au contact et la pose de
  tacle arrive 200 ms plus tard, ballon déjà parti (dans un cas, glissé tardif « sur » le ballon qui
  s'éloigne) ; après, jambe tendue, pied au ballon (0,1 et 0,8 cm) au contact, relevé ensuite.
* Fente, faute sur l'homme : avant, pied sur le ballon au contact (faux contact ballon) ; après, jambe sur
  celles de la victime (−3,5 cm) ; le pied reste toutefois visuellement très près du ballon (3,3 cm).
* Fente, contact sur l'homme sans faute : avant, tacleur à 72 cm ; après, jambe vers les jambes de
  l'adversaire (17 cm).
* Fente et glissé manqués : aucun pied au ballon, avant comme après.
* Défavorables : deux fentes avec contact ballon à 21-22 cm (jambe tendue vers le ballon, trop courte, sans
  déplacement du corps) ; glissé avec faute : tacleur couché à 38 cm des jambes de la victime.
* Défaut visible : sur un des cas favorables, l'autre jambe est tendue loin derrière le corps au contact
  (pose peu naturelle).

### Non-régression
* Empreintes du moteur inchangées : 112bd1dc ; graine 104 → 2a6d7bc9 ; 300 → 8b411e7e ; moteur rapide
  b47d8708.
* 131 tests unitaires (dont le nouveau test de la phase du tacle), tests d'interface et test du match à deux
  (en ligne) réussis.
* Sonde 6b (graine 21, 8 min, 6c-B / 6c-C) : conduite 92 / 91 %, contrôles 54 / 54 %, passes 92 / 92 %,
  centres, dégagements et frappes 100 / 100 % crédibles ; remises en jeu au pied 100 / 100 %.
* Coût d'affichage (rendu logiciel sans GPU, mesures alternées 6c-B / 6c-C, médiane par image, trois
  passes chacune) : sans ralentissement 231-273 / 216-253 ms ; processeur ralenti ×4 283-343 / 309-366 ms :
  pas d'écart mesurable au-delà du bruit.
* Outils conservés : sondes `probe6`, `probeAir`, `probeGK`, `probeTK` (`TK=1`) ; captures `TK=1`.

### Backlog (décision ultérieure, moteur/rendu)
* Contact ballon de la fente compté hors de portée de la jambe (jusqu'à 1,18 m) ; tacle sur l'homme avec
  centres à 0,25-0,57 m ; déséquilibre déclenché à 1 m entre les centres (corps affichés à ~54 cm).


## 6c-D — Lancer de touche — validée (étape 6c clôturée)

**Décision (utilisateur)** : 6c-D validée ; étape 6c entièrement clôturée ; feu vert pour 6d uniquement. Les deux
corrections ciblées sont validées : mains au lâcher crédibles dans 100 % des 44 touches libérées, sans
pénétration (écart max 1,4 cm), synchronisation 12 ms ; aucune touche sans libération ne joue de lancer fictif,
déplacement du ballon d'une image à l'autre ≤ 13,7 cm, ballon affiché égal au ballon du moteur à la fin de la
dépose. Réserves conservées dans le bilan et le backlog (voir « Backlog 6c-D » en fin de section).

### Constat de départ (version 6c-C, même sonde)
Sonde dédiée `probeTH` (`TH=1 node tools/bench/anim-probe.cjs`) : tous les gestes « touche », avec ou sans
lâcher, de la prise du ballon posé (début du ballon tenu, relevé à l'enregistrement) jusqu'à 0,6 s après le
lâcher : ballon affiché (dans les mains tant qu'il est tenu, sinon celui du moteur) ; distance de chaque main
(surface du modèle visible) à la surface du ballon ; ballon au-dessus de la tête ; mains ↔ ballon du moteur à
l'instant réel du lâcher ; saut du ballon affiché d'une image à l'autre ; écart ballon affiché / moteur après le
lâcher. Deux matchs complets (graines 21 et 22), couverture 75/75.
* Moteur (inchangé) : le tireur tient le ballon (`hold`) pendant 9 à 14 s ; le ballon du moteur reste posé au
  sol, à ~0,6 m de lui. Le lâcher a lieu au pas même où le geste « touche » commence : ballon à 2,13 m de haut,
  à 66 cm du joueur (médiane), surtout de côté (52 cm) : le point de lâcher n'est pas au-dessus de la tête.
* Prise : le ballon sautait du sol aux mains en une image (1,5 m, médiane).
* Tenue : ballon derrière la tête, dedans de 9 cm (médiane), jamais au-dessus.
* Lâcher : l'ancien minuteur lançait le geste APRÈS le départ du ballon ; mains à 65-85 cm du ballon à
  l'instant réel du lâcher, au plus près 231 ms plus tard (médiane).
* Touche sans lâcher : 27 touches sur 75 commencent le geste sans lâcher (le moteur remet le ballon au sol,
  sur la ligne, où il roule à ~2 m/s vers le tireur, qui le joue au pied ; aucun contact enregistré) ; l'ancien
  affichage y jouait un lancer 25 fois sur 27.

### Principe (rendu seul ; moteur, physique, contacts, décisions et arbitrage inchangés)
* Contrat (`js/ui/animSync.js`, `TH`) : début du ballon tenu et ballon posé relevés à l'enregistrement (champs
  d'affichage) ; le lancer est calé sur l'instant réel du lâcher (`g.tContact`), connu 0,15 s à l'avance grâce
  au différé ; ballon dans les mains jusqu'à cet instant, puis uniquement la trajectoire du moteur ; ancien
  minuteur coupé ; aucun lancer sans lâcher.
* Rendu (`js/ui/match3d.js`, `applyThrow`) : prise — le joueur s'accroupit et se tourne vers le ballon posé
  (0,3 s), le ballon monte entre ses mains (devant la poitrine, puis au-dessus de la tête, 0,5 s) ; tenue — ballon
  au-dessus du crâne du modèle (1,5 cm au-dessus), une main de chaque côté ; lancer — dans les 0,14 s qui
  précèdent le lâcher, le ballon va d'au-dessus de la tête au point de lâcher du moteur, buste incliné vers lui
  (au plus 0,7 rad) ; après — accompagnement des bras, retour à la pose animée. Cinématique inverse des bras,
  chaque main du côté de son épaule ; main dans le ballon ramenée sur sa surface. Corps jamais déplacé ;
  rotation du corps affiché bornée à 10 rad/s, ballon tenu borné à 12 m/s d'une image à l'autre.

### Premier rapport (pour mémoire) — résultats (avant : 75 touches, après : 72)
Les matchs du navigateur ne sont pas strictement identiques d'une passe à l'autre ; 71 touches appariées.

| Famille / mesure | avant | après |
|---|---|---|
| Prise : saut du ballon affiché d'une image à l'autre | 1,54 m (médiane), max 1,97 m | ≤ 12,5 cm (borne 12 m/s) |
| Prise : mains ↔ ballon pendant la montée (écart max) | 8 cm (médiane) ; pénétration < −5 cm : 26/75 | 22,5 cm (médiane), max 39 cm ; pénétration < −5 cm : 6/72 |
| Tenue : ballon au-dessus de la tête | 0 % des images ; dans la tête −9,2 cm | 100 % ; 7,3 cm au-dessus (min 6,1) |
| Tenue : deux mains au ballon (≤ 3 cm) | 100 % ; écart max 2 cm (max 13) ; pénétration jusqu'à −10,6 cm | 100 % ; écart max 1,2 cm (max 1,8) ; pénétration ≤ −0,9 cm |
| Lâcher : main la plus proche / la plus loin (médiane) | 65 / 85 cm | 2,9 / 5,4 cm (p90 12 cm, max 18) |
| Lâcher : deux mains crédibles (−1 à +3 cm) | 0 % | 4 % ; une main > 3 cm : 91 % ; pénétration : 13 % (−1 à −6 cm) |
| Synchronisation : mains au plus près du point de lâcher | 231 ms après (médiane) | 33 ms (médiane, p90 44 ms) |
| Après le lâcher : ballon affiché / moteur | 0 cm | 0 cm (aucune image avec ballon encore tenu) |
| Touche sans lâcher : lancer joué | 25 / 27 | 0 / 25 |

### Premier rapport (pour mémoire) — réserves
* Lâcher : le point de lâcher du moteur est de côté (47 cm, médiane) ; la main la plus éloignée reste à plus de
  3 cm dans 91 % des touches (5,4 cm médiane, jusqu'à 18 cm) ; 13 % de pénétrations d'une main (jusqu'à −6 cm).
* Prise : le ballon posé est souvent hors de portée des mains au départ de la montée (écart jusqu'à 39 cm,
  22,5 cm en médiane) ; il quitte alors le sol en 0,12 s pour rejoindre les mains (mouvement propre de
  l'affichage, ballon arrêté) ; mains dans le ballon de plus de 5 cm sur 6 touches.
* Lancer : le ballon parcourt ~0,6 m en 0,14 s jusqu'au point de lâcher (jusqu'à 11,7 cm par image).
* Touche sans lâcher (incohérence moteur/rendu, pour décision ultérieure) : le ballon tenu au-dessus de la tête
  retombe au sol (2,1 m) en une image quand le moteur le remet en jeu sans lancer ; aucun geste n'est inventé.
  Options : dépose du ballon par l'affichage, ou correction du moteur.
* Le moteur réoriente le tireur d'un coup pendant la tenue (rotation bornée à l'affichage).

### Premier rapport (pour mémoire) — captures
Quatre touches (la cinquième, à 2 327 s, n'a pas pu être capturée dans le temps imparti), six instants chacune :
prise +0,15 s et +0,5 s, tenue +2 s, lâcher −0,1 s, lâcher, +0,15 s.
* Prise : avant, joueur debout, bras en l'air, ballon déjà « dans les mains » (resté au sol pour le moteur) ;
  après, joueur accroupi vers le ballon posé, puis ballon monté entre les mains.
* Tenue : avant, ballon derrière la tête, qu'il traverse ; après, au-dessus de la tête, deux mains dessus.
* Lâcher : avant, ballon déjà parti au-dessus du joueur, bras le long du corps, geste joué ensuite ; après,
  bras tendus, mains au ballon au point de lâcher, puis accompagnement.
* Défavorables : une touche avec une main à 11,5 cm du ballon au lâcher (point de lâcher à 56 cm, de côté) ;
  une touche sans lâcher : le ballon tenu au-dessus de la tête disparaît des mains d'une image à l'autre (le
  moteur le remet au sol sur la ligne) ; aucun lancer n'est joué.

### Décision (utilisateur) sur le premier rapport
Correction ciblée requise avant validation ; 6d non autorisée. Prise et tenue au-dessus de la tête validées
qualitativement ; synchronisation du lâcher et suivi du ballon du moteur après libération convaincants. À corriger :
(1) placement des deux mains au lâcher (décalage latéral du point de lâcher, épaules et bras orientés, lancer à deux
mains, sans pénétration ni déplacement artificiel du ballon ou du corps, point de lâcher du moteur inchangé) ;
(2) touches sans libération : tentative interrompue ou abandonnée, sans lancer joué, sans chute du ballon en une
image, cohérente avec la position réelle du ballon au sol, distincte d'un lancer libéré puis interrompu.

### Correction (rendu seul ; moteur, physique, contacts, décisions et arbitrage inchangés)
* Lâcher (`applyThrow`, `thReach`, `thFaceNormals`) : posture d'atteinte — le buste se tourne vers le point de lâcher
  du moteur (au plus 1,2 rad) et, si les épaules ne sont pas encore à portée (6 cm de marge), le corps bascule sur
  ses pieds (au plus 0,45 rad ; pivot entre les pieds, aucun déplacement) ; poids nul pendant la tenue, plein au
  lâcher. Les deux mains se placent derrière le ballon, sur sa face tournée vers le joueur, écartées de 50° vers
  chaque épaule (lancer à deux mains) ; bras résolus depuis la pose courante et depuis une pose bras levés (la
  meilleure est gardée) ; correction sur la surface réelle de la main (trois passes). Point de lâcher du moteur
  inchangé (décalage latéral compris).
* Deux erreurs trouvées : la hauteur du ballon visé par les mains ne tenait pas compte du rayon du ballon affiché
  (1,65 cm trop bas) ; la sonde comparait les mains au ballon du moteur interpolé entre deux pas — au lâcher, le
  moteur le fait passer du sol à 2,1 m en un pas — : elle mesure désormais au ballon du moteur à l'instant exact du
  lâcher (avant comme après).
* Touche sans libération (contrat : `_thDrop`, `TH.drop` = 0,45 s) : de 0,14 s avant à 0,45 s après le début du
  geste (le contact suivant du tireur arrive au plus tôt 0,98 s après, dans tous les cas observés), le joueur se
  tourne d'abord vers le ballon du moteur — qui peut être derrière lui — (10 rad/s au plus, sens de rotation mesuré,
  sans saut d'angle autour de ±π), ramène le ballon d'au-dessus de la tête vers l'avant, devant le visage et la
  poitrine (chemin calculé dans le repère du corps tourné), le porte entre ses mains en s'accroupissant (au plus
  85 %, buste moins penché que pour ramasser), le pose, puis se relève ; à la fin, le ballon affiché est exactement
  celui du moteur, et le joueur revient à l'orientation du moteur à 10 rad/s au plus (`thTurnRelax`). Aucun geste
  de lancer, aucune trajectoire de vol, aucun contact inventé. Une touche libérée puis interrompue reste dans la
  famille « libérée » (après le lâcher, ballon du moteur seulement).
* Ballon tenu (prise, tenue, lancer, dépose) : jamais dans la tête (écarté d'elle) ; déplacement borné à 12 m/s
  d'une image à l'autre avant de placer les mains ; « avant » du joueur lu sur le corps affiché (orientation bornée
  à 10 rad/s), et non sur l'orientation du moteur qui change d'un coup.
* Cas défavorables trouvés pendant la correction (relevé `THTRACE=1`) : le moteur remet parfois le ballon derrière
  le tireur (≈ 170°) ; l'ancienne rotation, bornée à 1,2 rad et de sens inversé (repère miroir), laissait la tête
  traverser le ballon porté (−15 cm) — corrigé ; à l'accroupi, le buste penché amenait la tête au-dessus du ballon
  porté (−10,8 cm) — buste moins penché.

### Résultats de la correction (deux matchs complets, graines 21 et 22 ; avant : 81 touches, après : 67 ; couverture 100 % des deux côtés)
Seuils inchangés : mains crédibles −1 à +3 cm de la surface du ballon. (Le nombre de touches diffère d'une passe à
l'autre : la sonde joue un temps réel fixe ; chaque touche jouée est mesurée.)

**Touches libérées** (avant 58, après 44)

| Mesure | avant (6c-C) | après |
|---|---|---|
| Mains ↔ ballon du moteur à l'instant exact du lâcher : main la plus proche / la plus loin (médiane) | 76 / 92 cm | 0,1 / 0,3 cm (p90 0,6, max 1,4) |
| Deux mains crédibles (−1 à +3 cm) | 0 % | 100 % |
| Pénétration d'une main (< −1 cm) | 0 % | 0 % (min −0,3 cm) |
| Mains au plus près du point de lâcher | 231 ms du lâcher (médiane) | 12 ms (p90 23 ms) |
| Ballon ↔ tête pendant le lancer (min) | −11,4 cm | −1,2 cm (3 touches sur 44 < 0, 1 < −1 cm) |
| Après le lâcher : ballon affiché / moteur ; images où le ballon est encore tenu | 0 cm ; 0 | 0 cm ; 0 |
| Tenue : ballon au-dessus de la tête ; écart max des mains | 0 % ; 2,3 cm | 100 % (7,3 cm au-dessus) ; 0,6 cm (max 1,1) |
| Prise : saut du ballon d'une image à l'autre | 1,52 m (médiane) | ≤ 12,5 cm |

Point de lâcher du moteur (inchangé) : à 66 cm du joueur, 52 cm de côté, 2,13 m de haut (médianes).

**Touches sans libération** (avant 23, après 23)

| Mesure | avant (6c-C) | après |
|---|---|---|
| Lancer joué | 20 / 23 | 0 / 23 |
| Déplacement max du ballon affiché d'une image à l'autre (au-delà du moteur) | 1,87 m (médiane, max 1,95) | 10,6 cm (médiane, max 13,7) |
| Écart ballon affiché / moteur après la dépose | 0 cm | 0 cm (dépose terminée 0,45 s après le début du geste) |
| Mains ↔ ballon porté (jusqu'à 65 % de la dépose ; ensuite il est posé) : écart max | — | 3,8 cm (médiane), max 10,8 cm (> 5 cm : 4/23) |
| Pénétration d'une main dans le ballon porté | — | max −1,0 cm (0 touche < −1 cm) |
| Ballon ↔ tête pendant la dépose (min) | −11,3 cm (lancer sans ballon) | −1,7 cm (7 touches sur 23 entre −1 et −1,7 cm ; aucune < −2 cm) |
| Tenue : ballon au-dessus de la tête | 0 % | 100 % |

### Réserves (cas défavorables, non exclus des mesures)
* Lâcher : le ballon frôle la tête pendant le lancer dans 3 touches sur 44 (jusqu'à −1,2 cm) ; pendant la tenue,
  une main entre de 1,8 cm dans le ballon dans 1 touche.
* Touche sans libération : contact ballon ↔ tête de 1 à 1,7 cm dans 7 touches sur 23 ; mains à plus de 5 cm du
  ballon porté dans 4 touches (max 10,8 cm) ; pendant la dépose, le ballon affiché est dans les mains alors que
  celui du moteur est déjà au sol et roule (jusqu'à 2,2 m d'écart au début de la dépose) — écart résorbé à la fin
  de la dépose (0,45 s) ; le joueur pivote jusqu'à 10 rad/s quand le moteur a remis le ballon derrière lui. Sur une
  passe de contrôle (graine 21), un cas reste à −5,3 cm (tête) et −5,4 cm (main) ; il n'apparaît pas dans la passe
  finale (temps réel fixe), il est signalé ici.
* Prise (validée qualitativement) : ballon posé souvent hors de portée au début de la montée ; mains dans le ballon
  porté de plus de 5 cm dans 23 touches sur 67 (max −15,3 cm).
* Incohérences moteur/rendu documentées : le moteur commence le geste de touche puis remet le ballon au sol sans le
  lancer (environ 34 % des touches), parfois derrière le tireur ; le point de lâcher est de côté (≈ 50 cm) plutôt
  qu'au-dessus de la tête.

### Captures de la correction
Graine 22, mêmes touches avant (6c-C) / après, instants : prise + 2 s, −100 ms, début du geste ou lâcher, +150,
+300, +450 ms (`TH=1 OFFS=h2,-0.1,0,0.15,0.3,0.45 KEYS=…`) :
* cas 1 et 2 — touches libérées (2373 à 216 s, 2589 à 542 s) : avant, ballon devant le visage et lancer en retard ;
  après, ballon au-dessus de la tête puis les deux mains derrière lui à l'instant exact du lâcher ;
* cas 3 — touche sans libération (2371 à 560 s) : avant, lancer joué sans ballon ; après, ballon ramené devant,
  posé accroupi, joueur relevé ;
* cas 4 — cas défavorable, ballon remis derrière le joueur (2589 à 1876 s) : après, le joueur se tourne, pose le
  ballon devant lui sans contact avec la tête.

### Non-régression (version finale, e53ead5)
* Empreintes du moteur inchangées : 112bd1dc ; graine 104 → 2a6d7bc9 ; 300 → 8b411e7e ; moteur rapide
  b47d8708 (relancées sur la version finale).
* 132 tests unitaires (dont le test de la touche : ballon tenu jusqu'à l'instant réel du lâcher, lâché ensuite,
  prise relevée, ancien minuteur coupé, aucun lancer sans lâcher, dépose bornée), tests d'interface et test du match
  à deux (en ligne) réussis.
* Sonde 6b (graine 21, 8 min, 6c-C / 6c-D) : taux crédibles identiques — conduite 92 / 92 %, passes 92 / 92 %,
  passes levées 75 / 75 %, centres, dégagements, frappes et remises en jeu au pied 100 / 100 %, contrôles 55 / 54 %
  (91 / 90 gestes) ; « subi » 40 / 20 % (5 gestes : un seul geste passe de part et d'autre du seuil ; l'ancien
  indicateur, que 6c-D ne touche pas, varie de la même façon ; la passe précédente donnait 20 / 20 %). Le nombre de
  gestes varie de 1 ou 2 d'une passe à l'autre (sonde en temps réel).
* Coût d'affichage (rendu logiciel sans GPU, passes alternées 6c-C / 6c-D, médianes par image) : sans
  ralentissement, direct 191 / 165 ms et contrat 184 / 156 ms ; processeur ralenti ×4 : direct 288 / 270 ms,
  contrat 306 / 308 ms. Les deux modes varient ensemble d'une passe à l'autre (bruit de la machine) : pas de coût
  mesurable du lancer de touche.
* Outils conservés : sondes `probe6`, `probeAir`, `probeGK`, `probeTK`, `probeTH` (`TH=1` ; `THTRACE=1` pour le
  relevé image par image de la prise et de la dépose : mains, tête, angle du ballon du moteur, accroupi) ; captures
  `TH=1` (`OFFS=h…` : instants comptés depuis la prise).

### Backlog 6c-D (décision ultérieure, moteur/rendu)
* Frôlements de la tête pendant les lancers (≤ 1,2 cm, 3/44) et les déposes (1 à 1,7 cm, 7/23).
* Mains parfois éloignées du ballon porté pendant la dépose (> 5 cm dans 4/23, max 10,8 cm).
* Décalage temporaire entre ballon porté et ballon du moteur au début de la dépose (jusqu'à 2,2 m, résorbé en
  0,45 s).
* Rotation du joueur pouvant atteindre 10 rad/s (ballon remis derrière lui).
* Pénétrations de plus de 5 cm pendant certaines prises (23/67, max −15,3 cm).
* Incohérences du moteur non corrigées : point de lâcher latéral (≈ 50 cm) ; touches sans libération (≈ 34 %),
  ballon parfois remis derrière le tireur.

## 6d — Chutes, célébrations et gestes techniques

**Décision (utilisateur)** : feu vert pour 6d uniquement. Principes : le moteur reste l'unique source de vérité
(décisions, contacts, déplacements, événements) ; les gestes techniques représentent les actions réellement
décidées, sans contact inventé avec le ballon ; chutes et célébrations suivent les événements et états du moteur
sans modifier leur durée ni leur issue ; gestes avec contact réel, sans contact et interrompus/annulés
distingués ; anciens indicateurs conservés pour les familles non migrées, puis vérification qu'ils ne pilotent
plus les gestes migrés ; mesure exhaustive par famille, résultats séparés, captures favorables et défavorables ;
pas de correction, pendant 6d, des anomalies moteur/rendu déjà consignées. Un rapport par sous-famille, validation
explicite avant la suivante.

Découpage : **6d-A — chutes** (au sol, relevé), **6d-B — célébrations**, **6d-C — gestes techniques / feintes**.

## 6d-A — Chutes — validée (avec les réserves documentées)

**Décision (utilisateur)** : 6d-A validée avec les réserves documentées (52 chutes affichées en entier, retard
maximal 17 ms). Feu vert pour 6d-B uniquement (célébrations) : `celeb` dans un état propre à l'affichage,
l'interface n'écrit plus dans les joueurs du moteur ; vérifier que le moteur ne dépend plus de l'affichage et que
les célébrations restent synchronisées ; comparer avec et sans interface ; ne pas toucher `jump`, `appeal`,
`headHands`, `hurt`, `fall` (décision séparée, backlog) ; aucune autre correction moteur ; garanties habituelles.

### Constat de départ (version 6c-D, même sonde)
Sonde dédiée `probeFL` (`FL=1 node tools/bench/anim-probe.cjs`) : chaque épisode de chute (`fall`) ou de blessure
au sol (`hurt`) est pris dans l'état du moteur relevé à chaque pas (front montant), avec sa cause déduite de la
valeur de départ du moteur (2,0 faute subie ; 1,0 glissé sur le ballon ; tacle sur l'homme ; 0,7 duel de corps ;
blessure), sa durée, s'il est interrompu ou prolongé. La pose affichée est rejouée à 60 images/s de −0,25 s à
+0,6 s après la fin : début et fin de la pose de chute affichée par rapport au moteur, séquence complète
(départ de la pose = valeur de départ du moteur), saut de pose d'une image à l'autre (plus grand déplacement d'un
point du corps, déplacement du corps entier retiré), point le plus bas du corps, déplacement du joueur couché
et en se relevant (moteur), ballon dans le corps au sol. Trois matchs complets (graines 21, 22, 24).
* Moteur (inchangé) : toutes les chutes observées sont des fautes subies (`fall` = 2,0, soit 3,2 s affichées) ;
  sur les trois matchs, aucun glissé sur le ballon ni choc de tacle, un seul duel de corps (graines 21-22,
  passe précédente), aucune blessure au sol, aucune chute interrompue ni prolongée.
* Début en retard : la liste des champs recopiés dans l'instantané d'affichage n'était rafraîchie qu'une fois par
  seconde ; une chute pouvait être absente de l'affichage pendant jusqu'à 1 s (médiane 0,267 s, 33/52 chutes
  en retard de plus d'une image) et la pose démarrait en cours de route (séquence complète 19/52).
* Orientation : à la faute, l'orientation du moteur bascule d'un coup et continue de tourner pendant que le joueur
  est au sol ; le corps couché pivotait avec elle (sauts de pose jusqu'à 1,5 m).
* Corps sous la pelouse : 4 cas, jusqu'à −16,1 cm.

### Principe (rendu seul ; moteur, physique, contacts, décisions et arbitrage inchangés)
* Contrat (`js/ui/animSync.js`, `ST6D`) : `fall` et `hurt` sont recopiés à chaque pas dans l'instantané, avec
  leur valeur de départ (`fall0`, `hurt0`) relevée au front montant ; la pose de chute est pilotée par ces
  valeurs : même début, même durée, même fin que le moteur.
* Rendu (`js/ui/match3d.js`) : progression de la pose calée sur `fall / fall0` (l'ancienne estimation
  `_fallMax`, déduite de la première valeur vue, ne sert plus que si `fall0` manque) ; orientation du joueur
  au sol tenue tant qu'il est couché ou à genoux (jusqu'à 88 % de la chute), puis ramenée vers celle du moteur
  à 6 rad/s au plus (`fallYaw`) ; lissage de pose ralenti (9/s au lieu de 24/s) pendant 0,25 s au début et à la
  fin d'une chute. Le déplacement du corps reste celui du moteur.
* Ancien affichage (mode `ancien`, familles non migrées) inchangé.

### Résultats appariés (graines 21, 22, 24 ; 52 chutes identiques avant et après ; couverture 100 %)
Les mêmes 52 épisodes (même joueur, même instant moteur) sont comparés : toutes des fautes subies, aucune
interrompue ni prolongée. La graine 24 peut jouer l'une de deux variantes du match selon le démarrage de la page ;
la comparaison utilise des passes de la même variante (variante A).
| | avant (6c-D) | après |
|---|---|---|
| début affiché − début moteur (médiane / max) | 0,267 s / 1,000 s | 0,017 s / 0,017 s (1 image) |
| chutes en retard de plus d'une image | 33/52 | 0/52 |
| fin affichée − fin moteur (max) | 8 ms | 8 ms |
| séquence complète | 19/52 | 52/52 |
| saut de pose, médiane / p90 / max | 28,2 / 117,6 / 153,0 cm | 12,0 / 27,5 / 135,1 cm |
| sauts > 20 cm / > 50 cm | 39 / 11 | 9 / 5 |
| corps sous la pelouse (min / cas < 0) | −16,1 cm / 4 | +3,9 cm / 0 |
| joueur couché déplacé par le moteur (médiane / max) | 2,36 / 6,75 m/s | 3,98 / 11,52 m/s |
| en se relevant (médiane) | 2,35 m/s | 2,35 m/s |
| ballon dans le corps au sol | 35 | 30 |

Le déplacement du joueur couché est une donnée du moteur, inchangée : la mesure « avant » ne voyait pas le début
de la chute (affiché en retard), où le moteur fait encore glisser le joueur ; d'où la hausse apparente.

### Réserves (cas défavorables, non exclus des mesures)
* Sauts de plus de 50 cm après : 5/52, tous ≥ 1,07 m, toujours la cheville gauche pendant une ou deux images.
  * Déjà présents avant, à l'identique : graine 21, 2376 à 5946,1 s (1,33 m ; avant 1,32) ; graine 24, 2376 à
    3778,7 s (1,25 ; avant 1,27) et 2373 à 4811,6 s (1,32 ; avant 1,32).
  * Aggravés : graine 24, 2372 à 1032,0 s (1,07 m ; avant 0,23) et 27414 à 4604,4 s (1,35 ; avant 0,39), tous
    deux juste après la fin de la chute (+3,5 s et +3,38 s), quand la pose sort de la chute.
  * Diagnostic non concluant : pour 2618 le saut vient de la pose du pied vers le ballon (6b) ; pour 2372 aucune
    touche, IK ni dépose n'est active sur l'image du saut. Dans la variante B de la graine 24, le moteur met
    `place` > 0 (dépose du ballon) pendant que la victime est encore au sol : la pose de dépose entre en
    conflit avec la pose de chute (sauts de 1,05 m répétés). Cause non établie, non corrigée (principe 7).
* Sauts de 20 à 50 cm (4/52) : changement de pose au début et à la fin de la chute, en partie absorbé par le
  lissage ralenti.
* Incohérences du moteur non corrigées :
  * le joueur couché glisse (décélération du moteur) : médiane 4,0 m/s, jusqu'à 11,5 m/s au tout début de la
    chute ;
  * le joueur se déplace à ~2,4 m/s pendant qu'il finit de se relever (le moteur l'autorise dès `fall` ≤ 0,3) ;
  * le ballon traverse le joueur au sol (30/52 après, 35/52 avant) ;
  * dépose du ballon (`place`) décidée pendant que le joueur est encore au sol (voir ci-dessus).
* Écritures de l'interface dans l'état des joueurs du moteur (principe 1, pour décision) : `matchView.js` écrit
  dans les objets joueurs partagés avec le moteur — `jump` (tête), `appeal` (contestation), `celeb`
  (célébration), `headHands` (mains sur la tête), et à la blessure `hurt = 4,5 ; fall = 0`. Le moteur relit
  `hurt`, `celeb` et `jump`. Relevé sur les trois matchs : jump 53, appeal 86, celeb 80, headHands 4 (identique
  avant et après), aucune blessure. Les empreintes du moteur sont mesurées sans interface et restent inchangées,
  mais en match affiché ces écritures peuvent influencer le moteur. Proposition : 6d-B (célébrations) déplace
  `celeb` vers un état propre à l'affichage ; `jump`, `appeal`, `headHands` et `hurt` font l'objet d'une
  décision séparée (backlog), 6d-A n'y touche pas.
* Couverture : aucune chute d'une autre cause (glissé sur le ballon, tacle sur l'homme, duel de corps, blessure)
  dans les trois matchs ; ces chemins utilisent le même contrat mais ne sont pas mesurés.

### Captures (graine 22, même instant moteur, −0,1 / +0,2 / +1,0 / +2,5 / +3,25 s)
`DBG=1 SEED=22 FL=1 OFFS=-0.1,0.2,1.0,2.5,3.25 KEYS=… node tools/bench/anim-shots.cjs <dossier> 4`
* Favorable — 2369 à 359,8 s : avant, retard d'une seconde ; le joueur est encore debout à +1,0 s et couché à
  +2,5 s. Après : couché à +1,0 s, en train de se relever à +2,5 s, debout à +3,25 s.
* Favorable — 2368 à 10,7 s : avant, retard de 0,37 s ; le joueur est à quatre pattes à +1,0 s. Après : allongé à
  +1,0 s, à quatre pattes à +2,5 s.
* Défavorable — 2598 à 43,0 s : la caméra télé suit le ballon et la victime sort du cadre après +0,2 s ; la chute
  n'est pas lisible à l'image (avant comme après). Le saut de 54 cm d'avant (9 cm après) n'est pas visible.
* Quatrième chute (2370 à 1019,5 s) : capturée avant seulement, la passe après n'a pas atteint cet instant.

### Non-régression
* Empreintes du moteur inchangées (112bd1dc ; graine 104 → 2a6d7bc9 ; graine 300 → 8b411e7e ; moteur rapide
  b47d8708).
* Tests unitaires 133/133 ; interface (`test:ui`) passe (un premier essai a expiré sous charge CPU, repassé seul
  avec succès) ; match en ligne (`duel.e2e`) passe.
* Sonde 6b (graine 21, 480 s, version 6c-D contre version actuelle) : conduite 92/92, contrôles 55/53, remise
  100/100 ; passes et autres familles inchangées.
* Coût du rendu : mesures bruitées, `contrat` et `direct` varient ensemble, aucun surcoût mesurable (médianes
  ×1 : avant 236–280 / 246–249 µs, après 229–373 / 225–272 µs ; ×4 : avant 323–378, après 376–413 µs).

### Outils conservés
`probeFL` (`FL=1`, trace image par image avec `FLTRACE=1`, liste des champs du joueur sur les images de saut),
`anim-shots.cjs` mode chute (`FL=1`, `KEYS=pid:t0`, `DBG=1`).

### Décision
Validée (voir en tête de section).

## 6d-B — Célébrations — premier rapport

### Constat de départ (version 6d-A, même sonde)
Sonde dédiée `probeCE` (`CE=1 node tools/bench/anim-probe.cjs`) : chaque épisode de célébration est pris dans
l'état du moteur relevé à chaque pas (front montant de `celeb`, un seul épisode même si la valeur remonte), avec
sa valeur de départ (3,2 buteur ; 2,6 coéquipier), son type (`celebType`), sa durée, ses remontées en cours
d'épisode et les écritures de `celeb` faites par l'interface. L'affichage est rejoué à 60 images/s de −0,25 s à
la fin + 0,6 s : début et fin de la célébration affichée, type affiché comparé au type du moteur, valeur affichée,
saut de pose. Moteurs jumeaux sans interface (`TWIN=1`, `js/ui/twin6.js`) : deux copies du moteur, créées depuis
la même configuration et le même état que le moteur affiché, avancent au même pas et sont comparées en entier
après chaque pas (joueurs, ballon, porteur, générateur aléatoire, score, événements) :
* « pur » : aucune écriture de l'interface ;
* « miroir » : toutes les écritures de l'interface dans les joueurs, sauf `celeb` ; s'il reste identique au
  moteur affiché, l'écriture de `celeb` par l'interface n'a aucun effet sur le moteur.
Décisions de l'entraîneur prises hors du moteur (causerie, remplacements, consignes) : recopiées dans les jumeaux.

Avant (version 6d-A) :
* `matchView.animate()` réécrivait `celeb` (3,2 / 2,6) dans les joueurs du moteur au traitement du but, avec le
  différé d'affichage : la célébration du moteur était relancée en cours d'épisode (108/110 épisodes) et prolongée
  (médiane 0,17–0,35 s, jusqu'à 0,99 s). Le moteur relit `celeb` (vitesse réduite, pas de contact, joueur occupé) :
  le match affiché différait du match du moteur seul.
* Le jumeau miroir diverge dès le premier but, sur `celeb` (graine 21 à 531,5 s : 2,59 contre 2,44 ; graine 24 à
  26,0 s : 2,59 contre 2,22).
* Type de célébration absent de l'affichage au premier but : la liste des champs de l'instantané n'était
  rafraîchie qu'une fois par seconde, `celebType` (texte, créé au premier but) manquait ; pose par défaut
  pendant jusqu'à 0,88 s (41/110 épisodes).
* Ralenti : `playReplay` écrivait `celeb = 0` dans les joueurs du moteur (moteur arrêté pendant le ralenti, état
  restauré ensuite).

### Principe (rendu seul ; moteur, physique, contacts, décisions et arbitrage inchangés)
* `celeb` et `celebType` sont décidés par le moteur seul (au but : 3,2 buteur, 2,6 coéquipiers, type choisi par
  le moteur ; remis à 0 à l'engagement et à l'annulation par la VAR, inchangé). L'interface ne les écrit plus.
* Contrat (`js/ui/animSync.js`) : `celeb` recopié à chaque pas dans l'instantané avec sa valeur de départ
  (`ST6D`), `celebType` recopié à chaque pas (`ST6DS`, champs texte) ; la pose de célébration suit l'état du
  moteur, différé de 0,15 s comme le reste de l'affichage.
* `js/ui/matchView.js` : la réécriture de `celeb` au but n'a lieu que dans l'ancien mode sans moteur en direct
  (`!this.live`, joueurs propres à la vue) ; `playReplay` n'écrit plus `celeb = 0` ; le dessin 2D masque la
  célébration pendant le ralenti (`replayLive`).
* `js/ui/match3d.js` : pendant le ralenti, la célébration est masquée sur une copie du joueur affiché, sans écrire
  dans l'état du moteur.
* Outils de mesure (inactifs en jeu) : `js/ui/twin6.js` (jumeaux, actif seulement si `globalThis.__twin6`),
  crochets dans `matchView.js` et `screens/match.js`, `probeCE` dans `match3d.js`, `CE=1` / `TWIN=1` dans
  `anim-probe.cjs`, `CE=1` dans `anim-shots.cjs`.
* Test unitaire (`tests/animsync.test.js`) : à chaque pas d'un match avec buts, l'instantané reprend `celeb` et
  `celebType` du moteur au pas même, et l'affichage (`record`, `sample`) ne modifie ni l'un ni l'autre.
* `jump`, `appeal`, `headHands`, `hurt` et `fall` : non modifiés (décision séparée).

### Résultats (graines 21 et 24, matchs complets, ×20, ralentis désactivés ; couverture 100 %)
Après le premier but, le match avant n'est plus le même que le match après (c'est l'effet de l'écriture
supprimée) : les mesures portent sur tous les épisodes de chaque passe, et les captures sur le premier but,
identique avant et après.
| | avant (6d-A) | après |
|---|---|---|
| épisodes (buteur / coéquipiers / buts) | 110 (11 / 99 / 10) | 100 (10 / 90 / 10) |
| écritures de `celeb` par l'interface | 110 | 0 |
| célébration du moteur relancée en cours d'épisode | 108/110 | 0/100 |
| prolongation (durée − valeur de départ / décompte), médiane / max | 0,17–0,35 s / 0,99 s | 0,007 s / 0,007 s (arrondi au pas) |
| début affiché − début moteur, max | 0,017 s | 0,017 s (1 image) |
| fin affichée − fin moteur, max | 0,013 s | 0,017 s (1 image) |
| type affiché ≠ type moteur | 41 épisodes, jusqu'à 0,88 s | 0 |
| valeur affichée ≠ moteur | 0 | 0 |
| saut de pose, médiane / max | 46–48 / 73,3 cm | 38–41 / 60,4 cm |
| sauts > 50 cm | 39/110 | 22/100 |

Jumeaux (preuve que l'interface ne modifie plus le moteur via `celeb`) :
| | avant | après |
|---|---|---|
| graine 24, miroir | diverge au 1er but (26,0 s, `celeb`) | identique pendant tout le match (576 001 pas, 2 buts, 20 épisodes, une recopie à la mi-temps) |
| graine 21, miroir | diverge au 1er but (531,5 s, `celeb`) | identique pendant 449 280 pas (jusqu'à 4680 s), soit les 8 buts et les 80 épisodes ; diverge ensuite à l'entrée d'un remplaçant (voir réserves) |
| pur (aucune écriture) | diverge à la 1re tête (21 : 88,5 s, `jump`) ou au 1er but (24) | diverge à la 1re tête (21 : 89,3 s, `jump`) ou à la 1re contestation (24 : 585,7 s, `appeal`) |
| écritures de l'interface relevées | celeb 110, jump 42, appeal 33, headHands 5 | jump 46, appeal 56, headHands 3, celeb 0 |

### Réserves (cas défavorables, non exclus des mesures)
* Le match affiché reste différent du match sans interface : `jump` (tête), `appeal` (contestation) et
  `headHands` sont encore écrits par l'interface dans les joueurs du moteur (hors périmètre, point 4). Les
  empreintes de référence, mesurées sans interface, sont inchangées ; l'identité stricte avec et sans
  interface ne sera atteinte qu'après la décision sur ces champs.
* Entrée d'un remplaçant : la vue crée le joueur entrant (`syncPlayers`) à 1,04 / −0,04 de la ligne de touche avec
  une phase de course aléatoire, le moteur sans interface à 1,03 / −0,03 avec une phase nulle. C'est un écart
  d'état de départ entre les deux chemins, antérieur à 6d-B et sans rapport avec `celeb` (seule divergence du
  miroir après, graine 21 à 4680 s). Non corrigé (principe 7), au backlog.
* Saut de pose au début et à la fin de la célébration (22/100 > 50 cm, jusqu'à 60 cm) : passage d'une image à
  l'autre de la pose de jeu à la pose de célébration (bras levés, saut), présent avant comme après ; la baisse
  vient de la fin d'épisode qui n'est plus relancée. Pas de transition ajoutée (rendu inchangé hors pilotage).
* Engagement et VAR : le moteur remet `celeb` à 0 à l'engagement et à l'annulation, souvent avant la fin du
  décompte ; l'affichage suit (fin d'épisode avancée), comportement du moteur inchangé.
* Ralentis : désactivés pendant les mesures (×20) ; le masquage de la célébration pendant le ralenti n'est pas
  mesuré par la sonde (vérifié par lecture du code : plus aucune écriture dans les joueurs du moteur).
* Ancien mode sans moteur en direct (`!this.live`) : la vue écrit toujours `celeb` dans ses propres joueurs
  (aucun moteur concerné). Sur but contre son camp, ce mode ne désigne aucun buteur (le marqueur est adverse) :
  comportement ancien conservé.

### Captures (graine 24, premier but à 25,43 s, identique avant et après ; −0,1 / +0,2 / +0,5 / +1,0 / +2,5 / +4,3 s)
`SEED=24 CE=1 OFFS=-0.1,0.2,0.5,1.0,2.5,4.3 KEYS=<pid>:25.427 node tools/bench/anim-shots.cjs <dossier> 1`
(avant : version 6d-A avec les sondes ; après : version actuelle ; caméra fixe centrée sur le joueur).
* Favorable — 2369 (coéquipier, accolade) : avant, la célébration du moteur est relancée par l'interface à
  +0,6 s et dure 4,5 s : à +4,3 s le joueur célèbre encore ; après, elle dure 4,17 s comme décidé par le moteur
  et le joueur a repris sa course à +4,3 s.
* Défavorable — 2374 (buteur, cœur) et 2376 (coéquipier, saut) : avant, la pose par défaut est affichée à la
  place du type du moteur pendant 0,68 s ; à cette distance, la pose par défaut et les poses saut / cœur /
  accolade se ressemblent dans la première seconde (bras écartés, course) : la correction du type n'est pas
  lisible à l'image, seulement à la mesure. À +4,3 s, le buteur célèbre encore dans les deux versions (sa
  célébration dure 5,1 s pour le moteur).
* Mêmes images de début dans les deux versions (−0,1 s, +0,2 s) : le début n'a pas changé (1 image).

### Non-régression (version finale)
* Empreintes du moteur inchangées (112bd1dc ; graine 104 → 2a6d7bc9 ; graine 300 → 8b411e7e ; moteur rapide
  b47d8708), déterminisme et neutralité du diagnostic vérifiés.
* Tests unitaires 134/134 (dont le nouveau test 6d-B) ; match en ligne (`duel.e2e`) passe.
* Interface (`test:ui`) : 7 passes sur 8. Un échec, non reproduit en 7 essais ensuite (dont 6 avec la pile
  d'erreur relevée) : match figé avant la mi-temps, erreur de page « Cannot read properties of undefined
  (reading 'x') ». Cause probable, antérieure à 6d-B : la boucle de rendu 3D parcourt les joueurs du moteur et
  lit leur état d'affichage (`VP.get(id).x`, `match3d.js`) ; un joueur entré sur le terrain entre deux
  échantillonnages de l'affichage n'a pas encore d'état d'affichage, l'exception interrompt la boucle
  d'animation (relancée en fin d'image) et le match reste figé. Ligne inchangée depuis 6d-A (6d-B n'ajoute
  qu'une condition évaluée après elle, en ralenti seulement). Non corrigé (consigne : pas d'autre correction),
  proposé en priorité au backlog.
* Coût du rendu (`render-cost.cjs`, `REP=3 AB6=1`, deux séries, version 6d-A contre 6d-B), médianes `contrat` :
  ×1 avant 218–341, après 238–270 ; ×4 avant 302–423, après 347–400 (`direct` varie de même : 236–307 /
  241–281 et 299–420 / 327–415). Aucun surcoût mesurable.

### Outils conservés
`probeCE` (`CE=1`), jumeaux sans interface (`TWIN=1`, `TWIN_NOMIRROR=…`, `js/ui/twin6.js`), `anim-shots.cjs`
mode célébration (`CE=1`, `KEYS=pid:t0`).

### Backlog 6d-B (décision ultérieure)
* Écritures de `jump`, `appeal`, `headHands`, `hurt`/`fall` (blessure) par l'interface dans les joueurs du moteur.
* État de départ du joueur entrant différent entre la vue et le moteur seul (position, phase).
* Transition vers la pose de célébration (saut de pose au début).
* **Prioritaire** : joueur sans état d'affichage dans la boucle de rendu 3D (match figé, voir non-régression).

### Décision (utilisateur) sur le premier rapport
Travail fonctionnel jugé convaincant (séparation de `celeb`, type synchronisé, plus de prolongation), mais 6d-B
non validée : vérification complémentaire ciblée demandée — (1) conditions exactes de l'échec intermittent du test
d'interface, même scénario rejoué sur 6d-A et 6d-B, défaut préexistant à établir par comparaison et non par la
seule absence de changement de la ligne ; (2) essai réel du ralenti en 2D et en 3D (moteur jamais modifié,
célébration qui réapparaît) ; (3) analyse des 22 changements de pose > 50 cm (fin normale, rupture réelle,
synchronisation), sans transition artificielle ; sans toucher `jump`, `appeal`, `headHands`, `hurt`, `fall`, ni
les décisions et règles de célébration, ni corriger l'entrée des remplaçants. Voir le rapport complémentaire.

## 6d-B — Célébrations — rapport complémentaire (validée)

Versions comparées : **6d-A** = `70a2484` (dernier état validé), **6d-B** = `ee591a1`, chacune dans sa propre copie
de travail, servie séparément. Aucune modification du jeu dans ce complément (seuls des outils de mesure sont
ajoutés : `tools/bench/repro-ffsub.cjs`, `tools/bench/replay-check.cjs`, trace `CETRACE=1` de `probeCE`).

### 1. Échec intermittent du test d'interface (« reading 'x' », match figé)
**Conditions exactes (reproduites à coup sûr)** : avance rapide des temps forts (`hl = 'skip'`, mode résumé ;
le test d'interface la force pendant toute la première mi-temps) **et** entrée d'un remplaçant décidée par le
moteur pendant cette avance rapide (blessure → remplacement automatique : `injure` → `doSub` → `live.sync` →
`syncPlayers` de la vue).
* Pendant l'avance rapide, `updateHighlights` fait avancer le moteur et vide l'historique d'affichage
  (`disp6.reset()`), sans rééchantillonner l'affichage : `dispPlayers` garde le dernier état d'affichage. Le rendu
  3D, lui, continue de dessiner chaque image et crée le nouveau joueur d'après les joueurs du moteur
  (`Match3D.syncPlayers`), puis lit son état d'affichage `VP.get(id)` : absent → `TypeError` sur `p.x`
  (`Match3D.render` ← `draw3D` ← `draw`). L'exception survient avant `requestAnimationFrame` en fin de
  `frame()` : la boucle d'animation s'arrête, le match reste figé, la causerie de mi-temps n'arrive jamais.
* Scénario rejoué (`node tools/bench/repro-ffsub.cjs <version> <scénario>`), vue 3D, même procédure ; blessure
  déclenchée par le chemin du moteur (`m._pendingInjury`, traité à la minute suivante comme une blessure réelle) :

| scénario | 6d-A (`70a2484`) | 6d-B (`ee591a1`) |
|---|---|---|
| avance rapide + blessure/remplaçant | **erreur** `reading 'x'` à `match3d.js:4442` (`render`) ; match figé à 70,37 s ; remplaçant 2375 absent de l'affichage | **erreur** `reading 'x'` à `match3d.js:4493` (même instruction, décalée par l'ajout de `probeCE`) ; match figé à 91,73 s ; remplaçant 2512 absent |
| avance rapide sans blessure (témoin) | aucune erreur, le match avance (minute 11 en 7 s) | aucune erreur (minute 8 en 7 s) |
| jeu affiché (×10) + blessure/remplaçant | aucune erreur ; remplaçant présent dès l'image suivante | aucune erreur ; idem |

* Fréquence naturelle : sur 60 premières mi-temps simulées sans interface (graines 500 à 559), **10 (17 %)**
  comportent une blessure suivie d'un remplacement automatique — cohérent avec 1 échec sur 8 passes du test.
* Remplacement décidé par l'entraîneur : appliqué par la file `view.queue` avant les pas du moteur, puis
  échantillonné ; non concerné.
* Origine : le défaut est identique, aux mêmes conditions, en 6d-A et en 6d-B ; aucune des fonctions en cause
  (`updateHighlights`, `sampleDisplay`, `DisplayBuffer.sample`, `syncPlayers`) n'est modifiée par 6d-B ; le code
  en cause date de l'étape 6b (affichage différé : `2c5827b`, `dd06edc`). La condition ajoutée par 6d-B dans la
  boucle de rendu n'est évaluée qu'en ralenti, jamais pendant l'avance rapide. **Défaut préexistant, hors
  périmètre de 6d-B, non corrigé**, classé prioritaire au backlog (match figé pour le joueur).

### 2. Ralenti du but — essai réel (2D et 3D)
`SEED=24 TWIN=1 node tools/bench/replay-check.cjs <version> <3d|anim>` : vrai match, premier but à 25,4 s,
ralenti de but automatique (deux passages), mesures image par image ; jumeaux sans interface pendant tout l'essai
(ils reçoivent toutes les écritures relevées de l'interface).

| | 6d-A 3D | 6d-B 3D | 6d-A 2D | 6d-B 2D |
|---|---|---|---|---|
| célébrations du moteur au début du ralenti | 10/10 (prolongées par l'interface) | 1/10 (buteur) | 10/10 | 1/10 |
| écritures de `celeb` pendant le ralenti | 20 (mise à 0) | **0** | 20 | **0** |
| célébrations dessinées pendant le ralenti (min–max) | 0–10 (image(s) dessinée(s) avant la première mise à 0 par `playReplay`) | **0–0** | non mesuré ¹ | **0–0** |
| première image après le ralenti : moteur / dessiné | 10 / 10 | 1 / 1 | 10 / 10 ¹ | 1 / 1 |

¹ 2D : le relevé applique la règle de dessin de 6d-B (`celeb > 0` et hors ralenti) ; en 6d-A la règle 2D est
`celeb > 0` seule, masquée par l'écriture `celeb = 0` dans le moteur : la colonne « dessiné » 6d-A 2D n'est donc
pas une mesure de son propre rendu.
| horloge du moteur pendant le ralenti | figée | figée | figée | figée |
| jumeau miroir (toutes écritures) | identique | identique | identique | identique |
| jumeau pur (aucune écriture) | diverge au but (`celeb`) | **identique** (but, célébration, ralenti, reprise) | diverge au but | **identique** |
| erreurs de page | 0 | 0 | 0 | 0 |

* La célébration réapparaît à la première image après le ralenti, telle que le moteur l'a laissée (moteur figé
  pendant le ralenti), puis suit le moteur avec le différé habituel de 0,15 s (écarts relevés hors ralenti : 1 à
  3 images, toutes dues à ce différé).
* État du moteur avant / après le ralenti, comparé champ par champ : `celeb` identique, positions, ballon,
  générateur aléatoire, horloge identiques. **Écart, identique en 6d-A et 6d-B** : `playReplay` écrit dans les
  joueurs du moteur les champs du ralenti (position, orientation, gestes) et `endReplay` restaure la copie
  enregistrée, mais ne retire pas les champs absents au départ : `bump`, `fall`, `kickPow` passent d'absents à 0
  (58 champs diffèrent dans chacun des quatre essais ; les 30 listés sont tous de cette forme). Le moteur lit ces
  champs comme nuls (`> 0`, `|| 0`) ; les jumeaux, qui comparent positions, vitesses, gestes, ballon, porteur,
  score, événements et générateur aléatoire, restent identiques après le ralenti. Préexistant (ralenti), hors `celeb`,
  non corrigé, au backlog.
* Captures (pendant le ralenti et 0,15 s après, 6d-A / 6d-B, 2D et 3D) : identiques à l'œil, la célébration
  n'est pas visible pendant le ralenti dans les deux versions (6d-A : par l'écriture de `celeb = 0` dans le
  moteur ; 6d-B : à l'affichage seulement).

### 3. Changements de pose > 50 cm
Trace image par image (`CETRACE=1` : temps, `celeb`, vitesse, orientation, rotation du corps, saut et point du
corps concerné) sur 60 épisodes rejoués (graine 24 jusqu'à 60 s, graine 21 jusqu'à 2300 s : 18 des 22 cas,
mêmes valeurs qu'au premier rapport). Saut = plus grand déplacement d'un point du corps d'une image à l'autre,
déplacement du joueur retiré (seuil inchangé).
* **Début de la célébration — 20/22 (16 tracés)** : saut sur la toute première image de la célébration (moteur
  + 1 image), toujours une **main** ; orientation et position inchangées. Les images suivantes décroissent
  géométriquement (exemple 2379 : 0,55 → 0,38 → 0,26 → 0,18 → 0,13 m) : c'est le lissage de pose existant
  (24/s, 63 % du chemin en 2,5 images) appliqué au plus grand changement de pose du jeu, bras le long du corps →
  bras levés (déplacement cumulé de la main ~1 m en 0,12 s, médiane ; ~1,6 m pour la célébration par défaut).
  Mouvement continu, sans saut de position ni d'orientation : transition très rapide mais pas une rupture entre
  deux poses. Concentré sur le type `jump` (14/21 > 50 cm), qui n'a pas de pose propre et prend la célébration
  par défaut (bras au ciel + bonds) ; accolade 2/33, buteur 2/6.
* **En cours de célébration — 2/22** (accolade, à 0,38 s et 0,15 s) : changement de pose quand la vitesse du
  moteur franchit 2 m/s (`sp > 2` : course bras écartés « l'avion » ↔ pose de célébration à l'arrêt), règle du
  rendu 3D existante. 50 des 60 épisodes ont au moins un tel changement (58 en tout, 3 au plus par épisode, vitesse
  médiane 2,05 m/s à ces images), presque tous < 50 cm (médiane 26 cm). **Vraie discontinuité de pose** (seuil
  sans hystérésis), lissée ; préexistante, non corrigée.
* **Fin de la célébration — 0/22** : retour à la course, sauts ≤ 49 cm (73 images > 20 cm) ; normal.
* **Synchronisation — 0/22** : début et fin à une image du moteur, type et valeur toujours égaux au moteur, une
  seule image tracée avec rotation du corps > 0,3 rad.
* Avant (6d-A), en plus de ces familles : sauts à l'arrivée tardive du vrai type (2611 à 0,15 s, 2377 à 0,70 s,
  pile à la fin de l'affichage du mauvais type) et sauts en fin d'épisodes prolongés par l'interface (épisode de
  2425,6 s relancé de 0,6 s : 9 sauts > 50 cm à la fin) : **causes de synchronisation, disparues en 6d-B**
  (39/110 → 22/100).
* Pas de transition ajoutée. Pistes pour une décision ultérieure : pose propre au type `jump`, vitesse de
  lissage à l'entrée en célébration, hystérésis du seuil de 2 m/s.

### Non-régression (version du complément : 6d-B + outils de mesure)
* Empreintes du moteur inchangées : 112bd1dc ; graine 104 → 2a6d7bc9 ; graine 300 → 8b411e7e ; moteur rapide
  b47d8708 ; déterminisme et neutralité du diagnostic vérifiés.
* Tests unitaires 134/134 ; interface (`test:ui`) 4/4 ; match en ligne (`duel.e2e`) réussi.
* Coût du rendu (`render-cost.cjs`, `REP=3 AB6=1`, 6d-A `70a2484` contre version actuelle, passes alternées),
  médianes `contrat` / `direct` :
  * ×1 série 1 : 6d-A 148–167 / 148–158, 6d-B 169–181 / 171–278 ;
  * ×1 série 2 : 6d-A 16,7 partout (une image à 60 Hz : la mesure n'a pas capté la charge, série anormale, conservée),
    6d-B 161–180 / 151–184 ;
  * ×1 série 3 (ajoutée à cause de la série 2) : 6d-A 186–205 / 175–186, 6d-B 171–176 / 161–247 ;
  * ×4 : 6d-A 262–266 et 270–388 / 250–293 et 317–373, 6d-B 298–355 et 258–303 / 265–387 et 252–360.
  Les écarts entre séries d'une même version dépassent les écarts entre versions, `contrat` et `direct` varient
  ensemble : aucun surcoût mesurable de 6d-B.

### Réserves restantes
* Défaut préexistant (6b) : remplaçant entré pendant l'avance rapide → match figé (17 % des premières mi-temps
  en avance rapide continue). Hors périmètre, prioritaire au backlog.
* Ralenti : champs `bump`, `fall`, `kickPow` ajoutés (à 0) dans les joueurs du moteur après le ralenti
  (préexistant, sans effet mesuré).
* Changements de pose : entrée en célébration très rapide (lissage existant) et bascule « avion » ↔ pose à
  l'arrêt au seuil de 2 m/s : préexistants, non corrigés.
* Réserves du premier rapport inchangées (`jump`, `appeal`, `headHands` écrits par l'interface ; état de départ du
  joueur entrant).

### Décision (utilisateur)
6d-B définitivement validée et clôturée : défaut intermittent du test d'interface préexistant (reproduit à l'identique
en 6d-A), ralenti vérifié en conditions réelles en 2D et en 3D, aucun des 22 changements de pose ne révèle de défaut
de synchronisation ; non-régression satisfaisante.

## 6d-C — Gestes techniques — rapport (en attente de validation)

**Décision (utilisateur)** : feu vert pour 6d-C uniquement. Migrer les gestes techniques vers le contrat
d'animation issu du moteur, sans seconde source de vérité ; le moteur reste seul responsable des décisions,
évènements, contacts et résultats ; représenter les phases (préparation, exécution, contact éventuel,
récupération) ; distinguer gestes réussis, interrompus, annulés, feints et sans contact, sans jamais inventer de
contact ni de mouvement ; anciens indicateurs sans effet sur les gestes migrés ; décisions, physique, contacts et
statistiques inchangés. Vérifications : inventaire exhaustif et couverture, mesures par famille (cas favorables
et défavorables), synchronisation avec les instants et contacts du moteur, captures avant / après aux mêmes
instants, gestes interrompus ou sans contact sans faux contact visuel, performances comparées à 6d-B.
Non-régression habituelle. Hors périmètre : anomalies du backlog (écritures de `jump`, `appeal`, `headHands`,
entrée des remplaçants pendant l'avance rapide, discontinuités de célébration). Pas de clôture de l'étape 6 ni
d'étape suivante sans validation explicite du rapport 6d-C.

### Constat de départ (version 6d-B + outils, `9ea4765`, même sonde)
Sonde dédiée `probeSK` (`SK=1 SPEED=20 node tools/bench/anim-probe.cjs`) : chaque geste « geste technique » du
journal du moteur (`GestureLog`, lecture seule) est relevé avec son mouvement (`move`), son instant de décision,
sa durée d'animation (`skillMax` × 1,6), sa fin réelle (`end`), son issue (`contact`, `sans contact`,
`interrompu` et la cause), ses contacts principaux avec le ballon et l'issue du dribble. L'affichage est rejoué
à 60 images/s sur toute la durée du geste : début et fin de la pose affichée par rapport au moteur, phase
affichée, pose encore présente après une interruption, distance pied-ballon aux instants de contact du moteur,
faux contacts (pied au ballon en dehors de ±0,05 s d'un contact réel), pied dans le ballon, sauts de pose
(> 0,5 m d'une image à l'autre, déplacement du corps entier retiré). Trois matchs complets (graines 21, 22, 24,
×20, ralentis désactivés).

Inventaire (moteur, identique avant et après) : 94 gestes appariés (même joueur, même instant moteur).
| mouvement | graine 21 | graine 22 | graine 24 | total |
|---|---|---|---|---|
| feinte | 8 | 9 | 4 | 21 |
| crochet | 8 | 2 | 9 | 19 |
| passement | 6 | 8 | 5 | 19 |
| petitpont | 4 | 3 | 8 | 15 |
| jongle | 5 | 1 | 6 | 12 |
| talon | 3 | 3 | 0 | 6 |
| roulette | 0 | 2 | 0 | 2 |

Issues du moteur : 78 avec contact (dont 3 terminés ensuite par un nouveau geste ou une chute), 14 sans contact
(« animation terminée sans contact »), 2 interrompus avant tout contact (tacle en fente ; chute). L'issue
« annulé » n'existe pas pour les gestes techniques dans le moteur ; les feintes sont un mouvement (`feinte`) avec
ou sans contact. Mouvements prévus par le moteur mais jamais observés : `sombrero`, `virgule`,
`coupdusombrero` (non mesurés). Un 95ᵉ geste (graine 21, passement à 5929,9 s) n'est relevé que dans la passe
après : il tombe hors de la fenêtre de la sonde (horloge réelle), ce n'est pas un écart du moteur.

Avant, la pose de geste était pilotée par les anciens indicateurs (`skill`, `skillT` recopiés de l'état du
joueur à une cadence irrégulière) et les touches du geste par la pose générique de conduite :
* début affiché en retard ou absent : 33/94 gestes, jusqu'à 0,95 s, 6 jamais affichés ;
* fin : la pose restait affichée jusqu'à 0,98 s après la fin du moteur ; 2 gestes interrompus restaient joués
  après l'interruption (jusqu'à 0,93 s) ;
* pied loin du ballon aux contacts du moteur : médiane 0,477 m, 117/141 contacts à plus de 0,15 m ;
* faux contacts : 24/94 gestes.

### Principe (rendu seul ; moteur, physique, contacts, décisions et arbitrage inchangés)
* Contrat (`js/ui/animSync.js`, `SKILL6`) : la pose du geste est lue dans le journal du moteur — début à la
  décision (ou à la relance `t0re`), durée décidée par le moteur, arrêt à la fin réelle (`end` : interruption,
  nouveau geste ou chute, y compris après un contact). Rien avant la décision ni après la fin. Les anciens
  indicateurs ne pilotent plus les gestes techniques (le mode `ancien` reste disponible pour la mesure).
* Touches : chaque contact principal « pied » d'un geste technique donne une touche calée sur l'instant du
  contact (fenêtre `TOUCH`, pose IK `touch`), sans le pivot d'orientation des touches de conduite :
  l'orientation reste celle du geste.
* Pas de faux contact : pendant le geste, hors de ±0,05 s d'un contact réel (`SK_CT`), les pieds sont tenus à
  3 cm au moins du ballon (`_skMiss`, comme le tacle manqué de 6c-C).
* Ballon hors de portée à l'instant d'une touche (`js/ui/match3d.js`, `applyIK`) : la jambe se tend vers le
  ballon jusqu'à sa portée, sans le toucher (`reach = 'tendue'`), au lieu de rester dans la pose puis d'y sauter.
  Aucun contact n'est représenté si le moteur place le ballon trop loin.
* Commits : `42cd051`, `6e60a8e`, `917082d` (et `1be7e25`, trace de diagnostic seule).

### Résultats appariés (graines 21, 22, 24 ; 94 gestes ; couverture 100 %)
| | avant (6d-B) | après |
|---|---|---|
| début affiché − décision du moteur, max | 0,95 s | 0,017 s (1 image) |
| gestes au début tardif (> 0,05 s) ou jamais affichés | 33 (dont 6 jamais) | 0 |
| fin affichée − fin du moteur, max | 0,98 s | 0,015 s |
| interrompus encore joués après l'interruption | 2/2 (max 0,933 s) | 0/2 |
| pied-ballon aux contacts du moteur, médiane | 0,477 m | 0,006 m |
| contacts à plus de 0,15 m | 117/141 | 17/141 |
| gestes avec faux contact | 24 | 9 |
| pied dans le ballon | 0 | 0 |
| gestes avec saut de pose > 0,5 m | 43 | 61 |

Par mouvement (avant → après) :
| mouvement | n | pied-ballon au contact, médiane (m) | contacts > 0,15 m | début tardif ou absent | faux contact | saut > 0,5 m |
|---|---|---|---|---|---|---|
| feinte | 21 | 0,489 → 0,010 | 31/35 → 4/35 | 7 → 0 | 3 → 2 | 7 → 13 |
| jongle | 12 | 0,431 → 0,009 | 19/23 → 1/23 | 5 → 0 | 6 → 2 | 7 → 9 |
| talon | 6 | 0,977 → 0,050 | 3/3 → 1/3 | 2 → 0 | 0 → 0 | 3 → 5 |
| petitpont | 15 | 0,750 → 0,014 | 13/18 → 6/18 | 4 → 0 | 2 → 1 | 8 → 8 |
| crochet | 19 | 0,735 → 0,016 | 15/18 → 3/18 | 6 → 0 | 6 → 2 | 9 → 13 |
| passement | 19 | 0,440 → 0,002 | 32/40 → 1/40 | 8 → 0 | 7 → 2 | 8 → 11 |
| roulette | 2 | 0,395 → 0,004 | 4/4 → 1/4 | 1 → 0 | 0 → 0 | 1 → 2 |

Par issue du geste (moteur) :
| issue | n | pied-ballon au contact, médiane (m) | contacts > 0,15 m | début tardif ou absent | faux contact | saut > 0,5 m |
|---|---|---|---|---|---|---|
| contact | 78 | 0,477 → 0,006 | 117/141 → 17/141 | 29 → 0 | 21 → 8 | 36 → 52 |
| sans contact | 14 | — | — | 2 → 0 | 3 → 1 | 5 → 7 |
| interrompu | 2 | — | — | 2 → 0 | 0 → 0 | 2 → 2 |

Par issue du dribble (cas favorables : éliminé, conservé ; défavorables : perdu, ballon libre) :
| issue | n | pied-ballon au contact, médiane (m) | contacts > 0,15 m | début tardif ou absent | faux contact | saut > 0,5 m |
|---|---|---|---|---|---|---|
| éliminé | 29 | 0,556 → 0,005 | 46/51 → 6/51 | 12 → 0 | 3 → 0 | 14 → 19 |
| conservé | 21 | 0,385 → 0,004 | 30/38 → 1/38 | 4 → 0 | 12 → 4 | 8 → 14 |
| perdu | 22 | 0,396 → 0,010 | 18/24 → 3/24 | 10 → 0 | 6 → 2 | 10 → 13 |
| ballon libre | 22 | 0,685 → 0,029 | 23/28 → 7/28 | 7 → 0 | 3 → 3 | 11 → 15 |

Phases : préparation et exécution suivent la progression du geste (0 à la décision, 1 à la fin prévue), le
contact éventuel est l'instant de contact du moteur, la récupération est la sortie de pose après la fin réelle ;
écart de phase affiché / moteur : 0 sur les 94 gestes.

### Réserves (cas défavorables, non exclus des mesures)
* **Sauts de pose > 0,5 m : 43 → 61 gestes** (hausse). Traces image par image (`jl`, `jInfo`) :
  * l'entrée et la sortie d'une touche (poids IK `touch` : montée 0,08 s, descente 0,04 s) amènent le pied de la
    pose du geste au ballon en une ou deux images ; avant, ces touches n'étaient presque jamais jouées au bon
    instant, d'où moins de sauts mesurés ;
  * le solveur de jambe (`ikLeg` puis `antiPen`) projette parfois la cheville d'une image à l'autre ; ce
    comportement existait déjà sur les mêmes gestes avant ;
  * les touches de conduite (6b) juste après la fin du geste.
  Le correctif de jambe tendue a supprimé la bascule binaire pose / ballon sur les touches de geste, mais le
  total n'a pas baissé. Les itérations ont été arrêtées ; deux options sont proposées pour décision : des durées IK propres
  aux touches de geste (plus longues) ; une reprise du solveur de jambe, qui touche toutes les familles.
* **17 contacts à plus de 0,15 m** (après), surtout graines 22 et 24 (petitpont 6, crochet 3, feinte 4, talon,
  roulette, passement, jongle) : au contact, le moteur place le ballon jusqu'à 1,3 m du joueur, hors de portée de
  la jambe. La jambe se tend vers le ballon sans le toucher ; aucun contact n'est inventé (principe 4). Écart à
  examiner côté moteur (hors périmètre). *(Précisé par le complément : 8 de ces contacts relèvent du moteur, 6 de
  l'affichage ; la fente avance le corps affiché vers le ballon.)*
* **Faux contacts restants : 9 gestes** (24 avant). Huit ont lieu après la fin du geste (pied au ballon par une
  touche de conduite 6b, hors du contrat du geste). Un seul a lieu pendant le geste : jongle, graine 24, à
  1,233–1,25 s, 0,39 s après le dernier contact du moteur ; cause non établie. *(Corrigé par le complément : il a
  lieu après l'interruption du geste par une chute, dans la pose de chute 6d-A.)*
* Mouvements jamais observés (`sombrero`, `virgule`, `coupdusombrero`) : même contrat, non mesurés.
* La vue 2D n'a pas d'animation de geste technique : non concernée.

### Captures (graine 21, même instant moteur, avant / après)
`SEED=21 SK=1 KEYS=pid:t0 OFFS=… TRIES=6000 node tools/bench/anim-shots.cjs <dossier> 1`, lancé sur la version
6d-B + outils (`9ea4765`) puis sur la version finale, même instant moteur pour chaque paire. Six paires sur les
sept cas prévus ; la caméra télé suit le joueur de près et le ballon sort souvent du cadre. L'arbitre et l'horloge
ne viennent pas du tampon d'affichage : ils peuvent différer d'une image à l'autre (arbitre visible d'un côté
seulement, horloge décalée d'une seconde), les joueurs sont au même instant.
* Feinte interrompue par un tacle (2261 à 12,6 s, +0,3 / +0,6 s) : avant, geste affiché avec 0,5 s de retard
  (joueur en fente à +0,3 s) ; après, pose du geste dès la décision, puis arrêt à l'interruption (0,479 s) ; à
  +0,6 s les deux images sont identiques, aucune pose de geste après l'interruption.
* Jongle interrompu par une chute (2371 à 369,4 s, +0,15 / +0,6 s) : avant, début à +0,35 s et pose jouée
  jusqu'à 0,93 s après l'interruption ; après, pose dès +0,017 s, arrêt à 0,302 s. À +0,6 s, la chute est la
  même des deux côtés.
* Talon avec contact (2373 à 523,0 s, instant du contact +0,344 s) : avant, geste jamais affiché, joueur debout
  jambes tendues ; après, jambe d'appel tendue vers l'arrière, geste du talon visible au contact.
* Jongle avec contact puis fin par un tacle (2266 à 695,3 s, +0,583 / +1,0 s) : au contact, avant, le pied est
  derrière le ballon sans le toucher (début affiché à +0,383 s) ; après, pied d'appui posé et jambe vers le
  ballon. À +1,0 s (après la fin à 0,812 s), poses identiques.
* Crochet avec deux contacts, dribble conservé (2374 à 1111,7 s, +0,115 / +0,365 s) : avant, geste en retard
  (+0,367 s) : au premier contact, jambe repliée haute en arrière (foulée de course) ; après, appuis fléchis et
  jambe basse sous le corps aux deux contacts. Le ballon est hors du cadre.
* Feinte à trois contacts, dribble conservé (2371 à 947,4 s, +0,167 / +0,437 s) : déjà affichée à temps avant
  (+0,017 s) ; poses quasi identiques, cas témoin sans changement visible.
* Non capturé : crochet sans contact (2374 à 3029,7 s, faux contacts 5 → 2 à la mesure) ; la passe avant a
  atteint la limite de 2 h de la tâche avant cet instant. Couvert par les mesures seulement.

### Performances (même machine, mêmes conditions, médianes de 9 mesures, ms par image)
Rendu logiciel de l'environnement de test : les valeurs absolues (~200 ms par image) ne sont pas comparables aux
rapports précédents ; seule la comparaison 6d-B / 6d-C l'est.
| version | ×1 contrat | ×1 direct | ×4 contrat | ×4 direct |
|---|---|---|---|---|
| 6d-B (`ee591a1`) | 189,4 (p95 274) | 195,5 | 321,8 (p95 409) | 321,4 |
| 6d-C (`917082d`) | 201,3 (p95 252) | 194,8 | 315,2 (p95 409) | 326,1 |
Moyennes ×1 contrat : 208,4 (6d-B) contre 198,5 (6d-C). Écarts au niveau du bruit : aucun surcoût mesurable.

### Non-régression
Version finale `917082d` (code) :
* Empreintes du moteur inchangées, déterministes, diagnostic neutre : 112bd1dc ; graine 104 → 2a6d7bc9 ;
  graine 300 → 8b411e7e ; moteur rapide b47d8708.
* Tests unitaires (`npm test`) : réussis (dont le test 6d-C du contrat dans `tests/animsync.test.js`).
* Interface (`npm run test:ui`) : deux passes réussies.
* Match en ligne (`tests/duel.e2e.cjs`) : réussi (même match des deux côtés, 0-0, 576 001 pas ; pause, mi-temps,
  transfert et discussion entre managers).
* Les sondes des familles déjà migrées (6b à 6d-B) ne sont pas touchées : seules les touches issues des gestes
  techniques changent de réglage (pas de pivot, jambe tendue), les touches de conduite gardent les leurs.

### Outils conservés
`probeSK` (`SK=1`, `SPEED=20`) avec trace des sauts (`jN`, `jInfo`, `jl`) et instants des faux contacts
(`fakeT`) ; `anim-shots.cjs` mode geste technique (`SK=1`, `KEYS=pid:t0`, `OFFS`).

### Décision
En attente de l'examen du rapport par l'utilisateur. L'étape 6 n'est pas déclarée terminée.

## 6d-C — Complément d'analyse (en attente de validation)
Demandé après le premier rapport 6d-C : analyse sans correction. **Aucun changement d'affichage, de moteur,
de physique, de contact ou de décision** dans ce complément : seule la sonde `probeSK` a reçu des relevés
supplémentaires (commit `f12c9e3`, diagnostic seul). Les deux options du premier rapport (durées des touches de
geste plus longues, reprise du calcul de la jambe) **ne sont pas appliquées**.

### Méthode
* Nouvelle passe appariée, graines 21, 22, 24, même sonde (`SK=1 SPEED=20`) des deux côtés : version 6d-B + outils
  (`9ea4765`) avec le même diagnostic ajouté hors dépôt, contre la version 6d-C (`b67942d`).
* Pour chaque image (1/60 s) de chaque geste, positions monde de 12 points (hanche, genou, cheville, bout du pied
  de chaque jambe, mains, tête, buste) relevées après chacune des trois étapes du rendu : pose animée + lissage,
  cinématique inverse (`applyIK` : touches, fente, pivot), anti-pénétration (`antiPen`). Le saut est la mesure
  inchangée du premier rapport (déplacement d'un point moins déplacement du corps, > 0,5 m) ; on relève en plus
  l'articulation, l'étape responsable, la phase du geste, l'état de la touche (poids, portée, jambe) et la durée
  (images jusqu'au retour de l'articulation à moins de 0,15 m de sa position d'avant, au plus 30 images).
* **Couverture de la sonde** : la sonde relève les gestes par fenêtres de temps réel ; la passe « avant » en a
  manqué 17 (77 au lieu de 94). La comparaison porte sur les **77 gestes relevés des deux côtés**, mêmes instants
  moteur (le moteur est identique et déterministe : mêmes gestes, mêmes contacts).
* **Variabilité de la mesure (constat nouveau)** : la même version 6d-C relevée deux fois donne 61 puis 54 gestes
  avec saut sur 94 (51 puis 45 sur les 77 gestes communs) ; l'amplitude maximale diffère sur 52 des 77 gestes et la
  distance pied-ballon au contact sur 21. Les contacts, les faux contacts et les instants moteur sont identiques.
  Cause probable (non démontrée) : la sonde rejoue la pose sur le vrai joueur sans réinitialiser l'état persistant
  du squelette (jambe de touche retenue `e._ikLeg`, rotation et accélération accumulées), laissé par l'affichage en
  direct au moment du relevé. Conséquence : **un écart de ±6 gestes sur 77 est du bruit de mesure**.
* Résultat à retenir sur les mêmes 77 gestes : 37 → 51 gestes avec saut (première passe), 35 → 45 (seconde passe).
  La hausse (+10 à +14) dépasse ce bruit : elle est réelle.

### 1. Les sauts de pose, en détail (seconde passe, 77 gestes)
| | avant (6d-B) | après (6d-C) |
|---|---|---|
| images de saut > 0,5 m | 70 | 109 |
| gestes avec saut > 0,5 m | 35 | 45 |
| amplitude médiane / p90 / max (m) | 0,90 / 1,65 / 2,15 | 0,89 / 1,55 / 2,06 |
| images de saut 0,2–0,5 m | 269 | 462 |

**Par famille de cause** (après ; amplitude médiane / max en m ; durée : retour la même image / 1–3 images /
4–30 images / pas de retour en 0,5 s) :
| famille | avant | après | amplitude | durée (après) | articulations (après) | phases (après) |
|---|---|---|---|---|---|---|
| contact réel : touche de conduite 6b (entrée/sortie de pose) | 40 | 42 | 0,84 / 1,55 | 11 / 3 / 2 / 26 | pied D 22, pied G 11, mains 9 | avant le geste 22, récupération 12, fin 8 |
| contact réel : touche du geste (entrée/sortie de pose) | 0 | **28** | 0,85 / 1,58 | 0 / 1 / 3 / 24 | pied D 21, pied G 7 | **contact 28** |
| calcul de la jambe : anti-pénétration | 14 | **20** | 1,52 / 2,06 | 0 / 1 / 2 / 17 | pied D 13, pied G 6, cheville D 1 | contact 7, début 6, exécution 3, avant 4 |
| calcul de la jambe : solveur (poids de touche stable) | 8 | 10 | 0,74 / 1,92 | 7 / 0 / 0 / 3 | mains 6, pied D 3, genou D 1 | avant 5, récupération 2, contact 2, début 1 |
| calcul de la jambe : changement de portée | 2 | 3 | 0,91 / 1,02 | — | pied D 2, main D 1 | avant 2, récupération 1 |
| pose d'un autre geste (tacle avec fente) | 3 | 3 | 0,62 / 1,18 | — | pied D 3 | récupération 3 |
| animation (pose, lissage, début/fin du geste) | 3 | 3 | 0,93 / 0,95 | — | mains 3 | fin 2, récupération 1 |

* **Articulations** : la hanche n'est jamais en cause ; genou 1 fois, cheville 1 fois ; le **bout du pied** dans
  88 cas sur 109 ; les mains dans 19 cas (tous hérités : pivot du corps d'une touche de conduite 6b, ou pose ; un
  saut de main revient en général la même image).
* **Étape responsable** (part dominante) : cinématique inverse dans 85 cas, anti-pénétration dans 20, pose
  animée dans 3. Médiane de la part « pose animée » : 0,06 m. **Les sauts ne viennent pas des animations de geste
  elles-mêmes**, mais du passage de la pose animée à la position du ballon (touches) et de l'anti-pénétration.
* **Phase** (après / avant) : avant le geste 33 / 31 ; début 7 / 3 ; exécution 3 / 1 ; **contact 37 / 5** ;
  fin 10 / 11 ; récupération 19 / 19. Toute la hausse est au contact et au début du geste.
* **Durée** : 74 sauts sur 109 ne « reviennent » pas : le pied passe d'une position à une autre et y reste (pose
  du geste → ballon, ou l'inverse), ce n'est pas un scintillement d'une image ; 21 reviennent dès l'image suivante
  (surtout les mains, pivot de la touche de conduite).
* **Par mouvement** (gestes avec saut, avant → après ; images) : crochet 7 → 11 (14 → 25) ; passement 8 → 10
  (16 → 20) ; feinte 6 → 7 (16 → 17) ; petitpont 5 → 6 (10 → 22) ; jongle 6 → 6 (9 → 12) ; talon 2 → 3 (4 → 10) ;
  roulette 1 → 2 (1 → 3).
* **Par joueur** : concentrés sur les dribbleurs qui font le plus de gestes (22/2594 : 6 gestes ; 21/4331,
  21/2374, 24/2371, 24/2374 : 3 chacun ; avant : 22/2594 5, 24/2371 3) ; aucun joueur ni morphologie isolé.

**Mécanisme des touches de geste (28 images, nouvelles)** : 21 sorties de pose 0,013 à 0,039 s après le contact
du moteur (poids de la touche qui chute de 0,4 à 0,6 en une image : descente réglée à 0,04 s), 7 entrées 0,013 à
0,044 s avant (montée 0,08 s, +0,24 à +0,30 par image). Le pied passe en 2 à 3 images de la pose animée du geste
au ballon, ou l'inverse ; l'écart entre ces deux positions est de l'ordre de 1 à 2 m (rapport amplitude / variation
de poids, médiane 1,9, estimation : le pivot du corps y contribue aussi). Avant 6d-C, ces touches n'existaient pas
(geste affiché sans pose au contact, pied à 0,48 m du ballon en médiane) : le saut est le prix du contact représenté.

**Mécanisme de l'anti-pénétration (20 images après, 14 avant)** : quand le bout du pied entre dans le ballon hors de
l'instant de contact, `antiPen` demande au solveur de jambe (`ikLeg`, poids 1) de le ressortir au rayon autorisé
(au plus ~0,3 m de déplacement demandé). Le pied bouge en fait de **1,1 à 2,1 m** en une image (part
« anti-pénétration » mesurée seule, celle des autres étapes est nulle) : le solveur ne converge pas vers la cible
proche, il bascule la jambe (pas de 0,35 rad par itération sur 8 itérations, butées de hanche jusqu'à 1,9 rad ;
cible relevée au-dessus du ballon aux passes 2 et 3). Ce mécanisme existait avant 6d-C sur 7 gestes, sans aucune
pose de touche (poids 0) : il est antérieur et commun à toutes les familles. Ce que 6d-C ajoute : le pied tenu à
3 cm du ballon hors des contacts réels (`_skMiss`) élargit le rayon qui déclenche `antiPen` ; 14 des 20 images
après sont dans ce cas, et les 4 gestes où l'anti-pénétration apparaît (8 images) l'ont tous.

### 2. Comparaison appariée image par image (même geste, même instant moteur)
* Sauts communs aux deux versions : 49 images ; même cause 47/49 ; amplitude médiane 0,842 → 0,838 m. **Les
  sauts déjà présents en 6d-B sont inchangés.**
* Avec une tolérance de ±2 images (le même saut peut se décaler d'une image) : **50 nouveaux, 12 disparus**.
  * Nouveaux : touche du geste 28 ; touche de conduite 6b 9 ; anti-pénétration avec pied tenu à 3 cm 8 ;
    solveur 3 ; anti-pénétration au rayon normal 2. Phases : contact 32, avant le geste 10, début 4, exécution 2,
    récupération 2.
  * Disparus : touche de conduite 6b 8 ; anti-pénétration 4.
  * Les variations « touche de conduite » (+9 / −8) viennent de l'état persistant du squelette (jambe retenue)
    qui diffère après un geste représenté : elles se compensent.
* Par geste : 32 gestes avec saut dans les deux versions, 13 nouveaux, 3 disparus. Plus grand saut des 13
  nouveaux : touche du geste au contact 6 ; anti-pénétration 4 (début 2, exécution 1, contact 1) ; touche de
  conduite avant le geste 2 ; solveur au contact 1.
* Bilan : **la régression a deux causes identifiées, toutes deux propres à 6d-C** : (a) les touches de geste,
  désormais jouées au contact du moteur avec les durées d'entrée et de sortie des touches 6b (28 images) ; (b) le
  rayon de 3 cm hors contact, qui déclenche plus souvent un défaut antérieur du solveur dans `antiPen` (8 à
  10 images). Le reste est inchangé ou du bruit.

### 3. Les 9 faux contacts (gestes ; 30 images ; identiques dans les deux passes)
Dans **les 30 images, le geste technique n'est plus affiché** (fin du moteur passée, aucune pose du geste,
aucune touche du geste active) : aucune animation technique ne continue après son interruption ou sa fin.
| cas | fin du moteur | faux contact | cause établie |
|---|---|---|---|
| passement 21/4331 à 2886,1 s | 0,958 s | 1,033–1,15 s (8 images) | foulée de course du porteur, ballon au pied entre la touche du geste (−0,18 s) et la touche de conduite suivante (+0,15 s) |
| crochet 21/2374 à 3029,7 s | 0,552 s | 0,667 et 0,717 s | foulée du porteur, touche de conduite suivante 0,41 s plus tard |
| crochet 21/2376 à 5076,0 s | 0,552 s | 0,567 s | foulée ; touche du geste terminée (poids 0) |
| passement 24/2618 à 1610,2 s | 0,958 s | 1,05–1,133 s (6 images) | foulée du porteur, 0,12 à 0,21 s après la touche du geste |
| jongle 24/2374 à 4543,3 s | 1,271 s | 1,35–1,45 s (5 images) | foulée du porteur, touche de conduite 0,39 à 0,49 s plus tard |
| feinte 22/27396 à 3511,4 s | 0,719 s | 0,85 et 0,883 s | foulée du porteur, entre la touche du geste (−0,19 s) et la touche de conduite (+0,17 s) |
| feinte 21/2376 à 2972,6 s | 0,719 s | 0,75 s | pose de la touche de conduite 6b qui monte (poids 0,28), 0,052 s avant le contact du moteur |
| petitpont 24/2371 à 357,2 s | 0,635 s | 0,70–0,733 s (3 images) | foulée (poids 0) puis pose de la touche de conduite qui monte, 0,058 à 0,092 s avant le contact |
| **jongle 24/2368 à 5938,6 s** | **0,99 s (interrompu : chute)** | 1,233 et 1,25 s | **chute du joueur (pose 6d-A)**, ballon libre à côté |

* Huit cas appartiennent bien à la **conduite** : six à la foulée de course du porteur qui frôle (≤ 2 cm) le
  ballon gardé au pied entre deux touches, deux à la montée de la pose d'une touche de conduite 6b qui arrive au
  ballon quelques centièmes avant le contact du moteur. Ce sont des comportements de la famille 6b (validée),
  pas du geste.
* **Le faux contact de la jongle (correction du premier rapport)** : il n'a pas lieu pendant le geste. Le moteur
  termine la jongle à 0,99 s avec l'issue « contact » et la raison « chute / blessure » (le joueur tombe,
  `fall` > 0,3 s ; dribble : ballon libre). La durée nominale de l'animation (1,28 s) avait fait croire à un
  contact « pendant le geste ». À 1,233 s le joueur est au sol dans la pose de chute 6d-A, le ballon libre passe à
  3 mm de son pied, sans contact du moteur. Avant 6d-C, la même image était un faux contact du geste (jongle
  encore affichée à 97 % de son animation après l'interruption) ; en 6d-C, c'est la pose de chute.
* Aucun faux contact n'est accepté sans explication ; aucun n'est corrigé (familles 6b et 6d-A validées,
  hors périmètre).

### 4. Les contacts hors de portée
Seconde passe : **14 contacts sur 141** à plus de 0,15 m au contact du moteur (17 à la première passe : même
variabilité de mesure). Distance au ballon mesurée depuis la position du moteur :
* **8 contacts où le moteur place le ballon à 1,21–1,32 m du joueur** (hors de portée d'une jambe) : feinte
  22/2594 à 1193,2 s et à 5310,6 s (deux contacts) ; talon 22/2373 à 4791,4 s ; petitpont 24/2373 à 431,2 s ;
  crochet 24/2619 à 660,8 s ; feinte 24/2368 à 5706,8 s ; jongle 24/2368 à 5938,6 s. Anomalie du moteur,
  inscrite au backlog moteur (ci-dessous), non compensée.
* **6 contacts où le ballon est à portée (0,50–0,93 m) mais où le pied affiché n'y est pas** (correction du
  premier rapport, qui les attribuait tous au moteur) :
  * 3 de décalage temporel : le pied touche le ballon à ±0,05 s du contact (minimum 0,02–0,13 m : petitpont
    24/2371 à 357,2 s, deux contacts dont un sans pose de touche car le contact suit le précédent de 0,07 s ;
    petitpont 24/2371 à 3272,5 s) ;
  * 3 où le pied reste loin (0,24–0,74 m au plus près) malgré une touche au poids plein : passement 22/2594 à
    1643,6 s, roulette 22/2373 à 4699,7 s, crochet 24/2372 à 5644,8 s. Défaut d'affichage (jambe choisie ou
    butées du solveur), cause précise non établie.
* Vérifications demandées :
  * **Aucun contact physique inexistant n'est montré** : voir les faux contacts, tous hors du geste et expliqués.
  * **Le pied se tend vers le ballon sans le toucher** quand il est inaccessible : oui, portée « tendue » ou
    « fente », pied à 0,16–0,99 m au plus près.
  * **Le ballon n'est jamais déplacé** par l'affichage (position du moteur).
  * **Le joueur, lui, est déplacé à l'affichage : réserve.** La fente des touches 6b (corps avancé vers le
    ballon, au plus 0,5 m, sans changer la position du moteur) s'applique aussi aux touches de geste depuis 6d-C :
    52 contacts sur 141 (médiane 0,20 m, max 0,50 m), dont 27 où le ballon est à 1,15 m ou plus ; parmi les
    8 contacts hors de portée, 5 ont le corps avancé de 0,15 à 0,50 m. Avant 6d-C : aucun (pas de touche). C'est un
    déplacement artificiel du joueur pour rapprocher le pied du ballon, contraire à la demande ; il n'est **pas
    corrigé sans autorisation**. Les mêmes durées d'entrée et de sortie s'y appliquent (avancée en 0,08 s, retour en
    0,04 s) ; ce glissement du corps n'est pas compté par la mesure des sauts, qui retranche le déplacement du corps.
  * **Les cas restent identifiables** : `cD` (portée, fente, décalage du corps, distance au ballon depuis la
    position du moteur) et `cMin` dans `probeSK`.
* Backlog moteur (ajout) : contacts de geste technique enregistrés avec le ballon à plus de 1,2 m du joueur
  (8 cas ci-dessus, graines 22 et 24). Aucune modification de la physique ni des décisions.

### 5. Couverture des gestes : limites
* **Sombrero, virgule, coup du foulard (`coupdusombrero`)** : jamais observés sur les trois graines (0 des
  94 gestes ; réservés aux joueurs à 4 étoiles de gestes techniques pour le sombrero, 5 pour la virgule et le coup du foulard). Même contrat que les autres
  mouvements, **mais non validés** : aucune mesure, aucune capture.
* **Issue « annulé »** : elle existe dans le journal des gestes et dans le moteur pour les frappes et passes
  armées (`live.js`, ballon hors de portée du pied), **jamais pour un geste technique** : non observée, non
  validée. Issues observées pour les gestes techniques : contact, sans contact, interrompu.

### 6. Tests (version `b67942d`)
* Tests unitaires (`npm test`) : **135 tests, 135 réussis**, 0 échec, 0 ignoré.
* Interface (`npm run test:ui`) : deux passes, 13 vérifications réussies sur 13 à chaque passe.
* Match en ligne (`tests/duel.e2e.cjs`) : réussi (même match des deux côtés, 0-0, 576 001 pas ; pause commune,
  transfert négocié, discussion).
* Empreintes du moteur inchangées, deux exécutions identiques, diagnostic neutre : 112bd1dc ; graine 104 →
  2a6d7bc9 ; graine 300 → 8b411e7e ; moteur rapide b47d8708.

### 7. Performances (séries appariées répétées)
**Méthode.** 8 tours ; à chaque tour et pour chaque vitesse (×1, ×4), une mesure de 6d-B (`ee591a1`) et une de
6d-C (`917082d`), dans deux copies séparées du dépôt, ordre alterné (tours impairs : 6d-B d'abord). Chaque mesure :
`REP=3 AB6=1 node tools/bench/render-cost.cjs 15 <vitesse>`, soit 3 répétitions de 15 s en mode contrat et en mode
direct. Valeur d'un tour : médiane des médianes des répétitions (ms par image) ; moyenne pondérée par les images.
Rendu logiciel de l'environnement de test (4 cœurs, charge ~3,5–4) : les valeurs absolues ne valent que pour cette
comparaison.

| ×1 (8 tours) | médiane des tours (IQR) | min–max | moyenne (écart-type entre tours) | p95 médian |
|---|---|---|---|---|
| 6d-B contrat | 154,7 (149,0–179,8) | 16,7–192,5 | 151,0 (57,2) | 195,8 |
| 6d-C contrat | 168,8 (157,6–178,3) | 150,4–186,8 | 170,3 (12,5) | 200,3 |
| 6d-B direct | 154,1 (143,0–165,4) | 16,7–188,7 | 143,9 (54,1) | 201,2 |
| 6d-C direct | 167,7 (152,7–187,8) | 143,5–197,3 | 168,4 (18,6) | 199,8 |

| ×4 (8 tours) | médiane des tours (IQR) | min–max | moyenne (écart-type entre tours) | p95 médian |
|---|---|---|---|---|
| 6d-B contrat | 249,6 (239,4–263,7) | 212,0–282,2 | 249,1 (21,0) | 310,2 |
| 6d-C contrat | 250,8 (247,4–260,2) | 231,2–284,3 | 256,1 (23,1) | 302,8 |
| 6d-B direct | 236,5 (224,3–249,6) | 195,9–265,6 | 238,2 (22,3) | 300,7 |
| 6d-C direct | 252,1 (246,7–258,1) | 220,3–272,2 | 251,7 (17,8) | 308,8 |

**Écarts appariés 6d-C − 6d-B (même tour) :**
| | médiane (IQR) | moyenne ± IC 95 % | tours où 6d-C est plus lent |
|---|---|---|---|
| ×1 contrat | +14,9 (−21,6 à +30,6) | +19,2 ± 52,9 | 4/8 |
| ×1 direct | +21,9 (−18,1 à +35,3) | +24,5 ± 56,8 | 5/8 |
| ×4 contrat | +8,3 (−17,0 à +23,4) | +7,1 ± 26,9 | 4/8 |
| ×4 direct | +15,6 (−0,3 à +34,1) | +13,5 ± 23,0 | 6/8 |

Rapport contrat / direct (médiane des tours) : ×1 1,053 (6d-B) et 1,026 (6d-C) ; ×4 1,048 et 1,021.

**Anomalie gardée dans les chiffres.** Au tour 5 en ×1, la mesure 6d-B donne 16,7 ms par image (900 images en
15 s, plafond de 60 i/s) dans les deux modes, alors que toutes les autres sont à 140–270 ms : le rendu n'a
manifestement pas tourné normalement pendant cette mesure (cause non établie ; la mesure 6d-C du même tour est
normale). Elle n'est pas exclue des tableaux ci-dessus. À titre de sensibilité seulement, sans ce tour (7 tours) :
écart ×1 contrat médiane +7,7, moyenne −1,1 ± 26,7, 6d-C plus lent 3/7 ; ×1 direct médiane +11,7, moyenne
+2,7 ± 28,5, 4/7. Deux autres mesures ont un match qui n'avance pas (temps de jeu 0 s, 6d-B ×1 tour 2 contrat
et 6d-C ×4 tour 5 contrat) ; elles sont aussi gardées.

**Lecture.**
* Dispersion : d'un tour à l'autre, la même version varie de 30 à 50 ms (×1) ou 50 à 70 ms (×4) entre min et
  max, et au sein d'une même mesure les répétitions vont de ~140 à ~270 ms. L'écart entre versions est plus petit
  que cette dispersion.
* Tendance : 6d-C est en moyenne un peu plus lent (+7 à +25 ms selon le cas, +3 à +5 % en ×4 direct), mais aucun
  intervalle de confiance n'exclut zéro, et 6d-C n'est plus lent que sur 4 à 6 tours sur 8. Seul le cas ×4 direct
  penche nettement (6/8, IQR presque entièrement positif) : un **surcoût faible (~10–15 ms, ~5 %) est possible mais
  non démontré**.
* **189 → 201 ms du premier rapport** (×1 contrat, médianes de 9 mesures, non appariées et non alternées) :
  +12 ms, du même ordre que l'écart apparié médian ici (+15 ms, IQR −22 à +31) et bien plus petit que la
  dispersion entre tours. Il n'est pas confirmé comme surcoût : il entre dans le bruit de mesure. Le premier rapport
  donnait d'ailleurs l'écart inverse sur les moyennes (208 contre 199 ms).
* Le rapport contrat/direct reste à ~1,02–1,05 pour les deux versions : le mode contrat ne coûte pas plus en 6d-C.

### Réserves (6d-C, état actuel)
1. **Sauts du pied aux touches de geste** : 28 nouvelles images de saut (> 0,5 m) sur 13 gestes, toutes au contact
   (entrée 0,013–0,044 s avant, sortie 0,013–0,039 s après) ; le poids de la touche varie de 0,4 à 0,6 par image.
2. **Divergence du solveur dans l'anti-pénétration** : correction demandée ~0,3 m au plus, pied déplacé de
   1,1 à 2,1 m ; préexistant (7 gestes en 6d-B), plus fréquent en 6d-C (20 images) avec la marge de 3 cm des
   touches manquées (`_skMiss`).
3. **Fente sur les touches de geste** : corps affiché avancé vers le ballon (52 contacts sur 141, jusqu'à 0,5 m),
   y compris quand le ballon est hors de portée : déplacement artificiel du joueur.
4. **3 contacts où le pied affiché reste loin** d'un ballon pourtant à portée (2594/1643, 2373/4699, 2372/5644) et
   3 contacts décalés dans le temps (2371/357 ×2, 2371/3272).
5. **9 faux contacts** hors geste (foulée de course 6, pose de touche 6b montée tôt 2, pose de chute 1) : aucun
   n'est une animation de geste qui continue ; ils relèvent de la conduite (6b) et de la chute (6d-A), hors
   périmètre 6d-C.
6. **Couverture** : sombrero, virgule, coup du foulard et issue « annulé » non observés, non validés.
7. **Reproductibilité de la sonde** : deux passes de la même version diffèrent (±6 gestes sur 77, amplitude des
   sauts différente sur 52/77) ; les comptes sont à lire avec cette marge.
8. **Performances** : surcoût non démontré, possible à ~5 % en ×4 direct.

### Pistes de correction (non appliquées, en attente d'autorisation)
Toutes locales aux touches de geste (SKILL6) ou aux outils de mesure ; aucune ne touche le moteur, ni la jambe
dans son ensemble, ni les familles validées en 6b, 6c et 6d-A/B.
* **A — Saut à la touche de geste** : (a) aligner la pose « contact » de l'image clé du geste sur l'instant de
  contact du moteur, pour que la touche n'ait presque rien à corriger ; (b) limiter le déplacement du pied par
  image pendant la seule touche de geste (plafond de vitesse sur la cible). L'allongement des durées d'entrée et
  de sortie est écarté, comme demandé.
* **B — Divergence de l'anti-pénétration** : borner la correction appliquée par l'anti-pénétration à la
  distance demandée (plus une marge), ou revenir à la pose d'entrée quand le solveur n'atteint pas la cible ;
  modification limitée à l'anti-pénétration, pas au calcul de la jambe.
* **C — Marge `_skMiss`** : ne pas appliquer la marge de 3 cm aux touches de geste manquées (ou la réduire), cause
  des 4 gestes nouveaux touchés par la piste B.
* **D — Fente** : désactiver la fente pour les touches de geste (le pied se tend, le corps ne bouge plus) ;
  conséquence attendue : plus de contacts « tendus » sans toucher le ballon quand il est loin, ce qui correspond
  à la demande.
* **E — Pied resté loin** : examiner au cas par cas les 3 contacts d'affichage (cible du pied, côté de la jambe,
  instant) avant toute correction.
* **F — Mesure** : faire remettre à zéro par la sonde l'état persistant du squelette (`e._ikLeg`, accumulateurs)
  avant chaque rejeu, pour rendre deux passes comparables ; outil seulement, sans effet sur le jeu.
* **G — Backlog moteur** : contacts de geste enregistrés avec le ballon à plus de 1,2 m (8 cas) ; à traiter côté
  moteur, dans une étape dédiée, pas à l'affichage.

### Décision
En attente de validation. Aucune correction appliquée depuis `917082d` ; l'étape 6 n'est pas déclarée terminée et
aucune nouvelle étape n'est commencée.

## 6d-C — Correctif ciblé (pistes F, A, B, D ; analyse E) — rapport comparatif (en attente de décision)

Périmètre autorisé : F (sonde reproductible), A (pose de contact), B (anti-pénétration bornée), D (pas de fente
aux touches de geste), E (analyse des 3 cas, sans correction). Non touchés : marge `_skMiss` de 3 cm (C), les 8
contacts moteur à ballon > 1,2 m (G), les faux contacts de conduite, de foulée et de chute, le moteur (décisions,
contacts, statistiques, physique) et les seuils de mesure.

### Modifications et commits
| Commit | Piste | Contenu | Effet sur le jeu |
|---|---|---|---|
| `b639b84`, `37951cc` | F | sonde : état persistant du squelette remis à zéro avant chaque rejeu, rendu ensuite | aucun |
| `5ac3556` | outils | journal de l'anti-pénétration, écart du corps à la position du moteur, rejeu remis à zéro dans la sonde 6b | aucun |
| `c08e2f1` | D | touche de geste sans fente (`noLunge`) : le corps reste à la position du moteur, seule la jambe se tend | rendu |
| `bd6f97d`, `330e4a9` | A | phase du geste recalée localement (±0,12 s, vitesse 0,25–1,75 ×) pour placer le sommet de l'image clé sur le contact du moteur ; test du contrat adapté | rendu |
| `54925a9` | B | correction de l'anti-pénétration refusée si le pied bouge de plus que la sortie demandée + 5 cm ; repli sur la pose d'avant la passe | rendu |
| `bd6e25f`, `0159493` | E | diagnostic des contacts de geste et du solveur de jambe dans la sonde | aucun |
| `b64dd11`, `beedd84`, `c143401`, `a41413c` | F (suite) | sonde : rotations de repos, longueur de jambe recalculée, horloge et énergie de l'instant rejoué fournies à la pose | aucun (paramètres optionnels, absents en jeu) |
| `5501e63` | B (repli) | si la correction est refusée : pose de jambe de l'image précédente (≤ 0,05 s) quand elle tient le pied hors du ballon, sinon pose d'avant la passe | rendu |

### 1. Piste F — reproductibilité de la mesure
Avant F, deux passes identiques (même version, mêmes graines) donnaient 16/34 et 12/28 gestes identiques.
Quatre états cachés faussaient le rejeu, trouvés l'un après l'autre en comparant les passes :
1. rotations des articulations laissées par l'affichage en direct (point de départ de la cinématique inverse) ;
2. longueur de jambe `_legLen`, calculée une seule fois au premier contact avec la cheville dans sa pose du
   moment : **0,99 à 1,11 m pour un même joueur** selon la passe (défaut du jeu, voir réserves) ;
3. vie à l'arrêt (respiration, appui) réglée sur l'horloge murale ;
4. fatigue lue sur le joueur vivant à l'instant où la sonde tourne.

Après correction (version finale de la sonde, deux passes, mêmes graines) :

| Graine | Gestes communs | Identiques sur tous les champs |
|---|---|---|
| 21 | 34 | 32 |
| 22 | 28 | 28 |

Les 2 gestes restants sont ceux d'un même joueur (2267) en fin de match : écart de 2 mm au contact, saut de
0,43 contre 0,49 m sur l'un. Chaque passe reproduit exactement ses propres valeurs d'une série à l'autre ; les bras
diffèrent dès la première image du rejeu ; la cause n'est pas identifiée. Ces 2 gestes sont signalés dans les
comparaisons. Les sondes de diagnostic relancées plus tard reproduisent à l'identique les 234 contacts déjà
mesurés.

### 2. Mesures appariées avant / après (gestes techniques)
Avant = `5ac3556` + diagnostic E + outils F ; après = version corrigée, même sonde, mêmes graines (21, 22, 24),
gestes appariés par identifiant et instant moteur : **95 gestes communs, 144 contacts**. La variante « sans A »
(D + B seulement, même sonde) isole l'effet de A. Le repli final de B (`5501e63`) a été mesuré sur les graines 21 et
24 (66 gestes communs) : sur les gestes techniques il donne exactement les mêmes sauts, contacts et faux contacts
que le premier repli.

#### Sauts de pose (> 0,5 m d'une image à l'autre), par phase
| Phase | Avant | Sans A (D+B) | Après (A+D+B) |
|---|---|---|---|
| avant le geste | 31 | 23 | 23 |
| début | 6 | 1 | 1 |
| exécution | 7 | 0 | 0 |
| contact | 45 | 38 | 44 |
| fin | 12 | 12 | 12 |
| récupération | 25 | 23 | 23 |
| **total** (gestes touchés) | **126** (54) | **97** (44) | **103** (46) |
| amplitude médiane / p90 / max | 0,77 / 1,50 / 1,85 m | 0,69 / 1,12 / 1,62 m | 0,68 / 1,06 / 1,67 m |

Durée (retour à moins de 15 cm de la position d'avant le saut) : avant 22 à l'image suivante, 14 en 0,1 s au plus,
7 en 0,1–0,5 s, 83 sans retour en 0,5 s ; après 22 / 7 / 9 / 65. Un saut « sans retour » est un changement de pose
qui dure (entrée dans la pose de touche), pas un aller-retour.

Par cause : les 30 sauts de l'anti-pénétration disparaissent (B) ; les sauts d'entrée et de sortie de la pose de
touche des gestes passent de 35 à 35 sans A et à 40 avec A ; ceux des touches de conduite (6b, hors périmètre)
restent à 42.

#### Piste A — constat : aucun bénéfice mesuré
* Écart pied ↔ ballon de la pose seule au contact (avant cinématique inverse) : médiane 0,623 m avant, 0,627 m
  après ; contacts où la pose seule est à moins de 10 cm du ballon : 10 et 10.
* La pose de geste est procédurale (sommets de jambe à des phases fixes) et ne vise pas le ballon : la recaler
  dans le temps ne la rapproche pas du ballon. A ajoute 6 sauts au contact et 7 nouveaux sauts appariés (entrée de
  touche plus brusque quand la pose est déplacée).
* Effet secondaire mesuré : en changeant la pose de départ du solveur, A fait converger 2 des 3 cas de la piste E
  (voir §5), par hasard et non par construction.
* **Recommandation : retirer A** (`bd6f97d`, test `330e4a9`). Décision laissée à l'utilisateur ; le code la
  contient encore.

#### Piste D — position du corps pendant les touches de geste
| | Avant | Après |
|---|---|---|
| images de touche de geste | 1 037 | 1 037 |
| dont corps affiché écarté de la position du moteur (> 1 mm) | 449 | **0** |
| écart maximal pendant ces images | 0,50 m | **0,000 m** |
| contacts en fente | 61 (fente médiane 0,17 m, max 0,50 m) | **0** |

Sur toute la durée du geste, un écart d'au plus 0,335 m subsiste en dehors des touches de geste : il vient des
touches de conduite (6b) qui précèdent ou suivent le geste, hors périmètre.

Les contacts qui utilisaient la fente (57 dans ces mesures, 52 dans le rapport précédent) : après correctif, plus
de fente ni de déplacement du corps ; portée « tendue » 33, « ok » 24 ; pied à ≤ 3 cm 16 (35 avant), 3–10 cm 11,
10–30 cm 18, > 30 cm 12 (médiane 0,117 m contre 0,014 m) ; aucun pied dans le ballon. C'est le prix attendu de
D : le joueur n'est plus déplacé, le pied ne peut pas toujours atteindre le ballon.

Ensemble des 144 contacts : pied à ≤ 3 cm 101 → 80 ; portée {ok 83, fente 57, tendue 4} → {ok 107, tendue 37} ;
aucun pied dans le ballon (< −1 cm) avant comme après ; le ballon n'est jamais déplacé (affichage seul).

#### Hors de portée
* Contacts classés hors de portée (jambe tendue vers le ballon) : 37 ; aucun pied dans le ballon ; 2 à moins de
  3 cm (0,7 et 2,9 cm) : le ballon y est juste au-delà de la portée.
* Contacts avec le ballon à ≥ 1,15 m du corps : 33 ; pied à ≤ 3 cm 13 avant, 4 après ; ces 4 sont classés
  « à portée » depuis la hanche (ballon de côté, jambe longue), pas hors de portée.

### 3. Piste B — anti-pénétration
Gestes techniques (95 gestes) :

| | Avant | Après |
|---|---|---|
| corrections | 358 | 371 |
| corrections qui auraient déplacé le pied de plus que la sortie demandée + 5 cm | 31 (0,23–2,12 m) | 51 (refusées) |
| déplacement maximal accepté | 2,116 m | 0,366 m |
| sauts dus à l'anti-pénétration | 30 | 0 |
| images où le pied reste dans la zone interdite (marge comprise) | 0 | 23 (pire 1,4 cm sous la surface) |
| images avec le pied > 3 cm dans le ballon | 0 | 0 |
| faux contacts (images, gestes) | 30 (9) | 41 (12) |

Les 11 images de faux contact en plus sont toutes sur des gestes où la correction a été refusée (5 gestes) : le pied
reste posé contre le ballon (≤ 2 cm) là où, avant, il était projeté à 1,1–1,6 m en une image.

Variante sans A : un jongle (graine 24, 4911) garde le pied **10,3 cm dans le ballon** pendant une image ; avec A,
ce geste ne pénètre pas, mais c'est un effet du calage, pas une garantie.

**Familles déjà validées (6b), sonde des contacts, graines 21 et 24, environ 6 100 contacts communs par graine.**
Images avec le pied à plus de 3 cm dans le ballon :

| Famille | Avant | B, repli « pose d'avant la passe » (`54925a9`) | B, repli « image précédente » (`5501e63`) |
|---|---|---|---|
| touche de conduite | 0 / 1 | 19 / 17 (max 10,5 / 10,9 cm) | 9 / 10 (max 8,8 / 9,2 cm) |
| passe | 0 / 0 | 4 / 4 | 1 / 0 |
| contrôle | 47 / 31 | 48 / 36 | 47 / 33 |
| frappe | 0 / 0 | 0 / 1 | 0 / 0 |
| subi | 3 / 4 | 3 / 5 | 2 / 5 |
| autres familles | 0 | 0 | 0 |

(graine 21 / graine 24 ; les comptes « avant » varient d'un ou deux contacts entre les deux comparaisons, faute du
même ensemble de contacts communs.) Le premier repli violait la condition « aucune pénétration significative
introduite par le repli » ; le repli sur l'image précédente la réduit de moitié sans l'annuler. Distances au
contact inchangées (médianes et p90 identiques par famille). Le repli sur l'image précédente ne change rien aux
gestes techniques (mêmes sauts, contacts, faux contacts sur les graines 21 et 24).

Conclusion B : on supprime des sauts du pied de 1 à 2 m en une image, au prix de quelques images de pénétration
(9 à 10 par match en touche de conduite, jusqu'à 9 cm). Un repli à la fois sans saut et sans pénétration n'existe
pas toujours avec le calcul de jambe actuel (la seule sortie trouvée par le solveur est loin) ; aller plus loin
toucherait au calcul de la jambe, exclu du périmètre.

### 4. Corps et position du moteur
Voir piste D : pendant toutes les images de touche de geste (1 037), le corps affiché est exactement à la position
du moteur (écart 0,000 m), contre 449 images écartées (jusqu'à 0,5 m) avant.

### 5. Piste E — les 3 cas (cause exacte, aucune correction)
Diagnostic ajouté à la sonde : au contact, même cible, solveur poursuivi (40 itérations au lieu de 8) depuis la pose
animée, puis relancé depuis une jambe neutre avec et sans la torsion de hanche de l'animation.

| Cas | Ballon (avant, côté) | Pose seule → après solveur | Diagnostic | Cause |
|---|---|---|---|---|
| passement 2594, graine 22, t0 1643,6 (1er contact) | −0,74 ; −0,17 m (derrière) | 0,93 → 0,39 m | 40 itérations : 0,000 m (hanche 0,78 → −0,01 rad, genou −1,91 → −1,38) ; aucune butée | **solveur arrêté avant convergence** : la pose de passement part hanche fléchie, genou très plié ; 8 itérations à pas borné ne suffisent pas |
| roulette 2373, graine 22, t0 4699,7 | 0,78 ; 0,45 m | 0,77 → 1,63 m | 40 itérations : 1,64 m, hanche en butée basse (−1,6 rad), genou tendu ; idem depuis une jambe neutre | **minimum local en butée de hanche** : depuis cette pose, le solveur part en extension jusqu'à la butée et éloigne le pied ; une solution existe (hanche ≈ +1,45 rad, genou ≈ −1,2 rad) |
| crochet 2372, graine 24, t0 5644,8 | 0,93 ; 0,09 m | 0,70 → 1,78 m | 40 itérations : 1,82 m, butée basse ; idem depuis une jambe neutre | **même cause** que la roulette (solution existante : hanche ≈ +1,44 rad) |

Écartés pour les trois : choix de la jambe (jambe du côté du ballon), torsion de hanche imposée par l'animation
(sans torsion, même résultat), anti-pénétration (écart inchangé après elle), cible (au ballon à 0,2–4 cm près).
Après correctif, la roulette et le crochet touchent le ballon (0,4 et 7 cm) parce que A change la pose de départ ;
le passement reste à 0,39 m.

Sur l'ensemble des contacts après correctif avec ballon à moins de 1,15 m et pied à plus de 3 cm (32) :
* 14 : le solveur, poursuivi, atteint le ballon (convergence incomplète) ;
* 18 : ni poursuivi ni relancé depuis une jambe neutre il n'atteint le ballon (dont 4 en butée basse de hanche,
  genou tendu, pied éloigné par le solveur ; 4 avant correctif, 5 sans A).

Pistes possibles, non appliquées (elles touchent le calcul de la jambe, hors périmètre) : plus d'itérations ou un
pas plus grand pour les seules touches de geste ; relance depuis une autre pose de départ quand le solveur éloigne
le pied.

### 6. Non-régression (version `5501e63`)
* Empreintes du moteur inchangées, déterministes, diagnostic neutre : 112bd1dc ; graine 104 → 2a6d7bc9 ; graine
  300 → 8b411e7e ; moteur rapide b47d8708.
* Tests unitaires : **135 / 135** réussis (le test du contrat 6d-C vérifie la phase recalée de A : exacte hors du
  voisinage des contacts, écart ≤ 0,09 s autour, croissante).
* Interface (`npm run test:ui`) : deux passes réussies.
* Match en ligne (`tests/duel.e2e.cjs`) : réussi (même match des deux côtés, 0-0, 576 001 pas ; résultat, transfert
  et discussion entre managers).
* Familles déjà migrées : seule l'anti-pénétration (B) les touche ; effets mesurés au §3.
* Performances comparées à 6d-B (ee591a1 contre 5501e63, mesure appariée, 8 tours, `REP=3 AB6=1 render-cost.cjs 15`) :

  | Vitesse | Mode | 6d-B médiane des médianes | correctif médiane des médianes | écart apparié correctif − 6d-B (médiane, IQR) | moyenne ± IC 95 % | tours où le correctif est plus lent |
  |---|---|---|---|---|---|---|
  | ×1 | contrat | 168.0 | 173.8 | −8.4 (−66.0 à 23.2) | −34.4 ± 62.2 | 3/8 |
  | ×1 | direct | 166.6 | 166.3 | −29.9 (−84.3 à 27.1) | −36.1 ± 61.1 | 3/8 |
  | ×4 | contrat | 244.7 | 271.8 | +29.4 (7.3 à 53.3) | +47.3 ± 73.1 | 6/8 |
  | ×4 | direct | 239.8 | 274.5 | +31.3 (21.9 à 42.8) | +51.9 ± 71.5 | 7/8 |

  Rapport contrat/direct : 6d-B 0.982 (×1) et 1.017 (×4) ; correctif 1.000 (×1) et 0.989 (×4).
  Lecture : la mesure est très bruitée (un tour aberrant à 16.7 de chaque côté, écart-type entre tours jusqu'à 79). À ×1, aucune différence n'est distinguable. À ×4, le correctif est plus lent sur 6 ou 7 tours sur 8, d'environ 30 en médiane, et l'intervalle de confiance de la moyenne contient 0. Ce ralentissement touche aussi le mode direct, qui n'exécute pas le chemin des gestes. Le correctif n'en est donc probablement pas la cause, sans que cela soit démontré. Le surcoût propre au contrat reste nul (rapport contrat/direct ≈ 1). Réserve : aucune conclusion ferme sur ×4 sans une mesure plus longue.

### Réserves
1. **A sans bénéfice** : +6 sauts au contact, distance pose ↔ ballon inchangée ; retrait recommandé.
2. **B : pénétration résiduelle** dans les familles validées (touches de conduite 9–10 images par match, jusqu'à
   9 cm ; passes 0–1) et 11 images de faux contact en plus sur les gestes ; un repli sans saut ni pénétration
   demanderait de toucher au calcul de la jambe.
3. **D : moins de contacts au pied** (101 → 80 à ≤ 3 cm) : le joueur n'est plus déplacé ; les ballons qui ne sont
   atteignables qu'avec une fente restent à distance (jambe tendue).
4. **Solveur de jambe (E)** : 14 contacts à convergence incomplète, 18 inaccessibles (dont 4 à 5 en butée de
   hanche) ; non corrigé.
5. **Longueur de jambe variable** (`_legLen`, 0,99–1,11 m pour un même joueur selon l'instant du premier contact) :
   défaut du jeu qui touche aussi les familles validées (portée, fente, jambe tendue) ; non corrigé (hors
   périmètre), seule la sonde le neutralise.
6. **Sonde** : 2 gestes sur 62 non reproductibles (un joueur, fin de match), cause non identifiée.
7. Inchangés : marge `_skMiss` (C), 8 contacts moteur à ballon > 1,2 m (G), faux contacts de conduite, de foulée
   et de chute, sauts d'entrée et de sortie des touches de conduite (6b).

### Décision
En attente de décision de l'utilisateur. Ce correctif ne vaut pas validation de 6d-C ; l'étape 6 n'est pas
déclarée terminée et aucune autre étape n'est commencée.

## 6d-C — Suite du correctif ciblé : A retirée, B limitée aux gestes, E roulette/crochet (en attente de décision)

Périmètre autorisé : retrait de A ; B reprise et limitée aux gestes techniques affichés ; E limitée à la roulette et au
crochet (déblocage de la butée de hanche du calcul de jambe) ; passement diagnostiqué seulement ; remise à zéro de
`_legLen` conservée dans la sonde ; explication des 2 gestes non reproductibles du joueur 2267. Non touchés : moteur
(décisions, contacts, physique, arbitrage, statistiques), seuils de mesure, autres gestes techniques, familles déjà
validées (vérifiées seulement).

### 1. Commits et modifications exactes
| Commit | Piste | Contenu | Effet sur le jeu |
|---|---|---|---|
| `ff8c907` | A retirée | la phase des gestes techniques redevient celle du moteur (annule `bd6f97d`, test `330e4a9` rétabli) ; aucune synchronisation générale de remplacement | rendu |
| `5f096a9` | B | correction anti-pénétration bornée **seulement pendant un geste technique affiché** (`p.skillT > 0`) ; toutes les autres familles retrouvent la correction d'origine. Si la correction est refusée (pied déplacé de plus que la sortie demandée + 5 cm) : 1) la même correction refaite en partant de la pose de jambe de l'image précédente (≤ 0,05 s), retenue si le pied sort du ballon sans aller plus loin ; 2) sinon la pose de l'image précédente telle quelle si elle tient le pied hors du ballon ; 3) sinon la pose d'avant la passe | rendu (gestes techniques) |
| `f437c51` | B | dernier repli pendant un geste : fraction de la solution refusée (0,07 à 0,5), la plus petite qui sort le pied du ballon sans dépasser la sortie demandée + 5 cm | rendu (gestes techniques) |
| `2b67b5d` | E | `ikLeg(…, unstick)` : quand le solveur finit contre la butée arrière de hanche (genou presque tendu, pied encore loin), il est relancé depuis 3 poses de départ fixes (hanche 0,5 / 1,0 / 1,45 rad, genou −0,6 / −1,2) et la meilleure solution est gardée si elle rapproche le pied d'au moins 1 cm. Limites anatomiques inchangées (hanche x ±0,9, z [−1,6 ; 1,9], genou [−2,4 ; 0]), pas de 8 itérations inchangé. Drapeau posé seulement pour `roulette` et `crochet` | rendu (roulette, crochet) |
| `21c75a3`, `a2d318b` | outils | sonde : trace image par image de gestes donnés (`SKTRACE`), banc du solveur (`IKTEST`), diagnostic des contacts de geste | aucun |
| `f1526e7` | E | correctif : l'objet de touche transmettait le geste sans son nom (`src`) ; le drapeau roulette/crochet restait toujours faux et E ne s'appliquait jamais en jeu | rendu (roulette, crochet) |
| `55aea38` | E | condition de déblocage : hanche à moins de 0,1 rad de la butée (et non 0,001) — le pas borné à 0,35 rad fait osciller la solution juste avant la limite (crochet 7462 bloqué à −1,55) | rendu (roulette, crochet) |
| `0adb07e` | E | même déblocage pour la jambe tendue vers un ballon hors de portée (appel « tendue » de `ikLeg`) — crochet 7462 était bloqué par ce chemin | rendu (roulette, crochet) |

Fichiers : `js/ui/animSync.js`, `js/ui/match3d.js`, `tests/animsync.test.js`, `tools/bench/anim-probe.cjs` (+ version).

### 2. Résultats comparatifs (gestes techniques)
Avant = même référence que le rapport précédent (`5ac3556` + sonde F) ; après = `0adb07e`. Même sonde, mêmes graines
(21, 22, 24), mêmes seuils, gestes appariés par identifiant et instant moteur : **95 gestes appariés, 144 contacts**.
Non appariés : aucun sur ces graines (35 / 28 / 32 gestes de chaque côté) ; une passe de la graine 21 en couvre un de
plus ou de moins selon la fin de match. L'échantillon reste petit (95 gestes, 2 roulettes) : les écarts de 1 à 3
unités ne sont pas significatifs.

| Mesure | Avant | Après |
|---|---|---|
| sauts de pose > 0,5 m (images / gestes) | 126 / 54 | **99 / 44** |
| — avant le geste · début · exécution · contact · fin · récupération | 31 · 6 · 7 · 45 · 12 · 25 | 31 · **1 · 0 · 30** · 12 · 25 |
| amplitude médiane / p90 / max | 0,77 / 1,50 / 1,85 m | 0,71 / 1,32 / 1,85 m |
| durée : image suivante · ≤ 0,1 s · 0,1–0,5 s · sans retour en 0,5 s | 22 · 14 · 7 · 83 | 22 · 10 · 7 · 60 |
| sauts dus à l'anti-pénétration | 30 | **10** (tous hors du geste affiché : avant le geste, récupération — chemin d'origine, identiques à avant) |
| sauts 0,2–0,5 m (images) | 571 | 604 |
| images avec le pied > 3 cm dans le ballon | 0 | 0 |
| contacts avec le pied dans le ballon (< −1 cm) | 0 | 0 |
| faux contacts (images / gestes) | 30 / 9 | 30 / 9 (mêmes 9 gestes, mêmes causes qu'au rapport d'analyse §3) |
| distance pied ↔ ballon au contact : médiane / p90 | 0,007 / 0,176 m | 0,020 / 0,436 m |
| pied à ≤ 3 cm au contact | 101 / 144 | 81 / 144 |
| portée | ok 83 · fente 57 · tendue 4 | ok 106 · tendue 38 |
| corps affiché écarté de la position du moteur pendant les touches de geste | 449 images (max 0,50 m) | 0 |

Appariement des sauts à ±2 images : 95 communs, 31 disparus, **4 nouveaux**, tous hérités de D/B (déjà présents au
rapport précédent) : feinte 2377/2768 et passement 2594/2793 (entrée de pose de touche, 0,55 et 0,53 m), petit pont
2594/3687 ×2 (1,07 et 1,24 m).

Par geste (gestes appariés ; sauts > 0,5 m · pied ≤ 3 cm au contact · faux contacts · pire pénétration) :

| Geste | n | Sauts | ≤ 3 cm | Faux contacts | Pire |
|---|---|---|---|---|---|
| feinte | 21 | 18 → 19 | 24/35 → 19/35 | 3 → 3 | −0,7 → −0,7 cm |
| jongle | 12 | 18 → 10 | 17/23 → 16/23 | 7 → 7 | −0,8 → −0,8 cm |
| talon | 6 | 11 → 11 | 1/3 → 0/3 | 0 → 0 | 0 → 0 |
| petit pont | 15 | 30 → 30 | 11/18 → 5/18 | 3 → 3 | −0,5 → −0,8 cm |
| crochet | 19 | 27 → 14 | 13/18 → 9/18 | 3 → 3 | −0,4 → −0,4 cm |
| passement | 20 | 19 → 14 | 32/43 → 28/43 | 14 → 14 | −0,8 → −0,8 cm |
| roulette | 2 | 3 → 1 | 3/4 → 4/4 | 0 → 0 | −0,1 → −0,1 cm |

La baisse des contacts à ≤ 3 cm vient de D (plus de fente : le corps n'est plus déplacé vers le ballon), déjà
mesurée au rapport précédent (101 → 80) ; elle n'est pas compensée.

**Contacts avec ballon à moins de 1,15 m et pied à plus de 3 cm** (classés avec le diagnostic du solveur : même
cible, 40 itérations depuis la pose animée, puis relances) :

| | Avant | Après |
|---|---|---|
| total | 23 | 33 |
| solveur arrêté trop tôt (atteint le ballon en 40 itérations) | — (15 « non atteints » sans distinction) | 11 (passement 6, feinte 2, talon 1, jongle 1, petit pont 1) |
| réellement hors de portée (jambe tendue, ballon au-delà) | — | 16 |
| non atteint même en 40 itérations | 15 | 6 (petit pont 4, jongle 1, crochet 1) |
| en fente | 8 | 0 |

Les 10 contacts de plus sont ceux que la fente atteignait avant (D) : ils passent en « tendue » ou « arrêté trop
tôt ». Aucun n'est un pied dans le ballon.

### 3. Les 2 gestes non reproductibles du joueur 2267 (diagnostic)
Rejeu de l'ancienne sonde (`37951cc`, avant les remises à zéro F-suite) deux fois sur la graine 21 avec la trace
image par image (`SKTRACE`) des gestes 6166 et 7684, puis comparaison entrée par entrée (`trdiff`) :

* les sorties diffèrent (6166 : distance minimale du pied −0,3 / +0,4 / +0,7 / −0,4 cm selon la passe ; 7684 : 2,3 /
  2,5 / 2,3 / 2,5 cm) ;
* la **première** divergence est à l'image 0, uniquement dans les **entrées** de l'affichage : phase de foulée
  (`inP.phase` 239,6019 contre 238,8649, même décalage de 0,737 sur les deux gestes : dérive accumulée plus tôt dans
  la passe), rotations des articulations au départ du calcul (`q0`), longueur de jambe (`legLen` 1,0932686 contre
  1,0963597) ;
* les entrées du calcul de jambe propres au geste (cible, ballon, état du moteur) sont identiques.

Conclusion : la variation venait d'**états résiduels de la sonde au rejeu** (horloge de foulée, pose de départ,
longueur de jambe), pas du calcul de l'affichage. Ces trois états sont remis à zéro depuis `c143401`, `b64dd11` et
`beedd84`. Avec la sonde actuelle : 34 / 34 gestes identiques entre deux passes (graine 21), traces des gestes 6166
et 7684 identiques image par image ; les 2 gestes « en plus » d'une passe sont de la couverture de fin de match, pas
une variation.

Limite : cette reproductibilité est démontrée pour la sonde des gestes techniques. Les sondes des autres familles
(contacts 6b, gardien, tacle, touche) **ne sont pas reproductibles** d'une passe à l'autre (voir §4) ; la cause
n'est pas identifiée et n'a pas été corrigée (hors périmètre).

### 4. B — résultats et familles déjà validées
**Gestes techniques** (95 gestes) : 349 corrections, 21 refusées et remplacées par un repli (reprise depuis l'image
précédente, pose de l'image précédente ou correction partielle), aucune image où le pied reste dans la zone interdite,
aucun pied > 3 cm dans le ballon, faux contacts inchangés (30 / 9). Les sauts de l'anti-pénétration pendant le geste
affiché disparaissent (20 → 0) ; les 10 restants sont hors du geste (chemin d'origine, inchangé).
Compromis : les 11 images de faux contact en plus du rapport précédent ont disparu (41 → 30) avec la reprise et la
correction partielle.

**Familles déjà validées** — sonde des contacts, graines 21 et 24, ~6 100–6 400 contacts communs par graine. Le bruit
a été mesuré : **deux passes du même code** (avant / avant, après / après) ne sont pas identiques.

| Comparaison | Contacts communs | Identiques (hors journal anti-pén.) | maxPen écart > 5 mm |
|---|---|---|---|
| avant / avant répété, g21 | 6 245 | 6 217 | 1 |
| après / après répété, g21 | 6 225 | 6 198 | 2 |
| avant / après, g21 | 6 138 | 6 108 | 4 |
| avant / avant répété, g24 | 6 460 | 6 440 | 1 |
| avant / après, g24 | 6 263 | 6 240 | 1 |

Images avec le pied (ou la partie du corps) à plus de 3 cm dans le ballon, par famille et par passe :

| Famille | avant g21 (2 passes) | après g21 (2 passes) | avant g24 (2 passes) | après g24 |
|---|---|---|---|---|
| touche de conduite | 0 · 0 | 0 · 1 | 1 · 1 | 1 |
| passe | 0 · 0 | 0 · 0 | 0 · 0 | 0 |
| contrôle | 48 · 49 | 50 · 53 | 33 · 35 | 33 |
| frappe, passe levée, centre, dégagement, remise en jeu | 0 | 0 | 0 | 0 |
| subi | 4 · 4 | 4 · 3 | 4 · 4 | 4 |

Distances au contact (médiane, part à ≤ 3 cm) identiques à 0,1–0,5 point près pour toutes les familles. Le repli de
B s'est déclenché sur 2 à 5 contacts par match (touches de conduite et un contrôle pendant un geste affiché) ; aucun
n'a de pénétration (maxPen ≤ 0,7 cm).

Contacts dont la pénétration change de plus de 5 mm, examinés un par un :
* contrôle 2261@251 (g21) : 5,8 / 11,8 cm — alterne d'une passe à l'autre **avec le même code** (avant comme après) :
  bruit de la sonde ;
* contrôle 2379@2921 (g21) : 4,6 / 13,2 cm — idem, bruit ;
* contrôle 2619@7786 (g24) : 0,6 / 8,0 cm — présent dans une passe **avant** répétée : bruit ;
* touche de conduite 2373@7184 (g21) : 4,1 cm dans une seule des deux passes après, sans refus de B : bruit probable ;
* **contrôle de la poitrine 2260@859 et 2260@860 (g21) : 0 avant (2 passes complètes, 1 passe courte), 9,8 et 9,5 cm
  après (2 passes complètes, 1 passe courte)**. Bissection en passes courtes (700 s) : déjà 9,8 / 9,5 cm à `5501e63`
  (correctif précédent), identique à `0adb07e` ; absent d'une passe complète de `5501e63`. Ce cas **ne vient pas de
  cette suite** (A retirée, B limitée, E), mais du correctif précédent (D, A, B ou sonde F-suite), et sa valeur dépend
  aussi du déroulé de la passe. Partie du corps : poitrine, aucune correction anti-pénétration sur ce contact. Cause
  exacte non établie ; signalé comme régression possible héritée.

Autres familles (graine 21) :
* **tête** (contacts aériens, 214 communs) : aucune pénétration avant ni après ; écarts > 5 mm : 3 avant/après, 6
  entre deux passes du même code ;
* **gardien** (31 gestes) : 2 / 31 identiques avant/après ; 2 / 31 aussi entre deux passes avant, et entre deux
  passes après. Pénétrations des mains (< −1 cm) : avant 7 et 7, après 6 et 5 ; écart dans le bruit, code du gardien
  non modifié ;
* **tacle** (118 communs) : 34 identiques avant/après ; 37 entre deux passes avant, 37 entre deux passes après.
  Pénétrations : avant 4 et 7, après 6 et 6 ; médiane au contact 1,7 / 1,8 cm avant, 1,4 / 2,1 cm après. Un tacle
  (6937) passe de 43–58 cm à −3 cm, de façon stable sur deux passes : sa distance minimale dans ±1 pas était déjà
  −1,7 cm avant (instant du minimum déplacé) ; aucun geste technique à proximité ; non expliqué ;
* **touche** (35 communs) : aucune paire identique (écarts de quelques millimètres sur les mains), indicateurs agrégés
  inchangés (écart mains-ballon maximal en tenue 0,9 cm, pénétration minimale −0,2 / −0,3 cm, aucun saut > 0,5 m) ;
  une seule passe de chaque côté, bruit non mesuré pour cette famille.

Conclusion B : sur les familles déjà validées, **aucune différence au-delà du bruit mesuré n'est attribuable à cette
suite** ; cela ne prouve pas l'absence de régression. Les seules différences reproductibles (contrôle 2260, tacle 6937)
ne sont pas causées par B (aucune correction anti-pénétration sur ces contacts) ; le contrôle 2260 date du correctif
précédent.

### 5. E — roulette et crochet
| Geste | Avant | Après (`0adb07e`) |
|---|---|---|
| roulette 6269, graine 22 | pied à 1,631 m du ballon après le solveur ; 2 sauts | **0,005 m** ; 0 saut ; hanche [−0,66 ; 0,28 ; 1,39], genou −1,25 |
| crochet 7459, graine 24 | 1,78 m ; 3 sauts | **0,074 m** ; 0 saut |
| crochet 7462, graine 24 | 2,051 m (jambe tendue) ; 3 sauts | **0,06 m**, jambe tendue : ballon à 1,24 m du corps, réellement hors de portée ; 0 saut |

Pour ces trois contacts : aucune pénétration, aucun faux contact, poses dans les limites anatomiques (vérifiées sur
les rotations finales). Les autres roulettes et crochets sont inchangés : le déblocage ne se déclenche que si le
solveur finit contre la butée arrière avec le pied encore à plus de 2 cm. Sur 95 gestes : crochet 27 → 14 sauts,
roulette 3 → 1. Échantillon : 2 roulettes et 19 crochets seulement.

### 6. Passement — diagnostic (aucune correction)
Passement 2594, graine 22 (premier contact) : ballon derrière le joueur (avant −0,74, côté −0,17 m), pied à 0,385 m
après 8 itérations. Trace du solveur : la hanche monte de 0,55 à la butée haute (1,9 rad) puis le genou atteint sa
butée (−2,4 rad) ; la solution oscille entre les deux butées jusqu'à la 8e itération. Poursuivi à 40 itérations
depuis la même pose : **0,000 m** (hanche [−0,2 ; −0,01], genou −1,38), sans butée. Cause : **solveur arrêté avant
convergence** (pas borné à 0,35 rad + butées), pas un minimum local. Sur l'ensemble des contacts, 6 passements sur les
11 « arrêtés trop tôt » ont la même cause. Correction possible (non appliquée) : plus d'itérations pour les seules
touches de passement.

### 7. Tests, empreintes, performances (version `0adb07e`)
* Empreintes inchangées, déterministes, diagnostic neutre : 112bd1dc ; graine 104 → 2a6d7bc9 ; graine 300 →
  8b411e7e ; moteur rapide b47d8708.
* Tests unitaires : **135 / 135** réussis.
* Interface (`npm run test:ui`) : deux passes réussies.
* Match en ligne (`tests/duel.e2e.cjs`) : réussi (résultat, transfert négocié, discussion entre managers).
* Performances comparées à 6d-B (`ee591a1` contre `0adb07e`, mesure appariée, 8 tours, `REP=3 AB6=1
  render-cost.cjs 15`, sans autre charge sur la machine ; ms par image de la mesure, plus bas = mieux) :

  | Vitesse | Mode | 6d-B médiane des médianes | suite médiane des médianes | écart apparié suite − 6d-B (médiane, IQR) | moyenne ± IC 95 % | tours où la suite est plus lente |
  |---|---|---|---|---|---|---|
  | ×1 | contrat | 164.7 | 180.8 | +11.8 (3.0 à 25.0) | +10.1 ± 15.7 | 6/8 |
  | ×1 | direct | 161.6 | 181.0 | +13.8 (1.4 à 25.3) | +8.5 ± 13.7 | 5/8 |
  | ×4 | contrat | 254.8 | 263.5 | +7.1 (−7.3 à 22.8) | +2.9 ± 22.5 | 5/8 |
  | ×4 | direct | 245.3 | 246.9 | −1.6 (−33.7 à 24.1) | −3.9 ± 29.2 | 3/8 |

  Images par tour à ×1 : 268.5 → 248.5 (contrat), 263.5 → 251.5 (direct) ; à ×4 : 178.5 → 173.5 (contrat),
  177.0 → 181.5 (direct).
  Rapport contrat/direct : 6d-B 1.007 (×1) et 1.004 (×4) ; suite 1.015 (×1, de 0.946 à 1.090) et 1.030 (×4, de
  0.963 à 1.126).
  Lecture :
  - **×1 : signal de ralentissement non écarté.** La suite est plus lente d'environ 12 en médiane (≈ 7 %), sur 6 tours
    sur 8 en contrat et 5 sur 8 en direct, avec moins d'images par tour. L'intervalle de confiance de la moyenne
    contient 0 dans les deux modes : le ralentissement n'est pas démontré, mais il n'est pas exclu non plus. La
    dispersion est inégale : écart-type entre tours 17.5 pour 6d-B contre 4.9 pour la suite en contrat.
  - Le ralentissement touche aussi le mode direct, qui n'exécute pas le chemin des gestes du contrat. Mais B et E
    agissent dans `applyIK` et `antiPen`, communs aux deux modes : le mode direct ne permet donc pas de mettre le
    correctif hors de cause.
  - **×4 : aucune différence distinguable** (intervalles larges, écart médian de −1.6 à +7.1).
  - Surcoût propre au contrat : rapport contrat/direct de 1.015 (×1) et 1.030 (×4) contre ≈ 1.00 pour 6d-B, dans la
    dispersion entre tours (jusqu'à 1.126) ; non démontré, non exclu.
  - Conclusion : aucune absence de régression de performance n'est établie. Il faudrait une mesure plus longue, ou
    un profilage de `applyIK`/`antiPen` sur les images avec geste, pour trancher à ×1.

### 8. Réserves et limites de validation
1. **Bruit des sondes** des familles déjà validées, gardien, tacle et touche : deux passes du même code diffèrent
   (environ 30 contacts sur 6 200, 29 gestes de gardien sur 31, 80 tacles sur 118). Une différence plus petite que ce
   bruit ne peut pas être attribuée ; l'absence de différence démontrée n'est pas une preuve d'absence de régression.
   La sonde des gestes techniques, elle, est reproductible.
2. **Contrôle de la poitrine 2260@859/860** : pénétration de 9,8 cm reproductible, apparue avec le correctif
   précédent (pas cette suite), cause non établie.
3. **Tacle 6937** : passe de « trop loin » à −3 cm de façon stable, sans lien établi avec les modifications.
4. **D** : contacts à ≤ 3 cm 101 → 81 sur les gestes techniques (plus de fente) ; non compensé.
5. **Solveur de jambe** : 11 contacts arrêtés avant convergence (dont 6 passements), 6 non atteints même en 40
   itérations ; seule la roulette et le crochet ont été traités (E).
6. **Échantillon** : 95 gestes, 2 roulettes ; 3 graines pour les gestes, 2 pour les familles validées, 1 pour gardien,
   tacle et touche.
7. Inchangés : marge `_skMiss` (C), contacts moteur à ballon > 1,2 m (G), faux contacts de conduite, de foulée et de
   chute, sauts d'entrée et de sortie des touches de conduite (6b), longueur de jambe `_legLen` variable en jeu (seule
   la sonde la remet à zéro).
8. **Performances** : à ×1, la suite est plus lente d'environ 12 ms en médiane sur 5–6 tours sur 8, avec un
   intervalle de confiance qui contient 0. Le ralentissement n'est ni démontré ni exclu (§7) ; à ×4, aucune différence
   n'est distinguable.

### Décision
En attente de décision de l'utilisateur. 6d-C n'est pas déclarée validée, l'étape 6 n'est pas terminée, aucune autre
étape n'est commencée.


## 6d-C — Complément de diagnostic et validation comparative (en attente de décision)

Point de départ : code `0adb07e` (rapport `330d3ad`). Périmètre : diagnostic de la poitrine 2260@859/860, des 10 sauts
résiduels, des 20 contacts perdus et des 11 calculs « arrêtés trop tôt » ; échantillon roulette/crochet élargi ;
performances sur un échantillon apparié plus grand ; non-régression. **Aucune modification du jeu dans ce
complément** (voir §1 et §2 : aucun correctif sûr dans le périmètre autorisé). Moteur, physique, contacts,
décisions, arbitrage, statistiques, seuils de mesure, logique E et calcul du passement : non touchés.

### 1. Commits et modifications exactes
| Commit | Contenu | Effet sur le jeu |
|---|---|---|
| `89a0122` | `js/ui/match3d.js` (sonde seulement) : `LOD=mh|simple` imposé aussi dans la sonde des contacts 6b (`probe6`), modèle relevé par contact, puis remis ; `tools/bench/render-cost.cjs` : option `SEED=n` (hasard et date figés comme dans `anim-probe`, même match pour les deux versions comparées) ; la sortie indique la graine et la charge machine ; l'aide précise que le 2e argument est le **ralentissement du processeur émulé**, pas la vitesse du jeu | aucun (outil) |
| (commit de ce rapport) | `docs/moteur-match/08-etape-6.md` : ce rapport | aucun |

Correction d'une erreur des rapports précédents : les colonnes « ×1 / ×4 » des performances désignent le
ralentissement du processeur émulé par Chrome (CPU ×1, CPU ×4), **pas** la vitesse du jeu.

Outils de diagnostic non versionnés (copies de travail) : trace image par image du rejeu de la sonde 6b (racine du
joueur après pose, saut, cinématique inverse et anti-pénétration ; distance du buste visible) et relevé de
l'affichage en direct (`live-chest`). Avant `89a0122`, `LOD` ne s'appliquait qu'aux sondes aérienne et gardien.

Changement de conteneur en cours de complément : le commit d'outils, non poussé, a été perdu puis refait à
l'identique (`89a0122`). Les fichiers bruts des sondes des §2 à §6 et §8 (familles) ont aussi été perdus ; les
chiffres rapportés sont ceux relevés avant la perte, sur le même code du jeu. Ont été refaites après la perte : la
mesure de performance (§7), les tests d'interface, le match en ligne et les tests unitaires (§8).

### 2. Contrôle de la poitrine 2260@859/860 — cause exacte, aucun correctif appliqué

**La valeur dépend du modèle affiché, pas de la version du code.** Le joueur est dessiné avec le modèle réaliste
(« mh ») ou le modèle simplifié selon sa distance à la caméra et le niveau graphique, que `adaptQuality` ajuste à la
cadence réelle des images : le modèle au moment du rejeu dépend donc de l'horloge, d'où la bissection non monotone
du rapport précédent. Toutes les passes « 9,8 cm » avaient le modèle simplifié, toutes les passes « 0 » le modèle
réaliste. Avec le modèle imposé (graine 21, 700 premières secondes) :

| Modèle imposé | 6d-B (`ee591a1`, avant tout 6d-C) | `0adb07e` |
|---|---|---|
| simplifié : 859 / 860 | −9,7 / −9,6 cm | −9,8 / −9,5 cm |
| réaliste : 859 / 860 | +2,2 / +2,5 cm | +2,2 / +2,5 cm |
| contrôles de la poitrine < −1 cm (simplifié) | 10 / 14 | 10 / 14 |
| contrôles de la poitrine < −1 cm (réaliste) | 3 / 13 | 4 / 12 |

Ce n'est **pas une régression de 6d-C** : le défaut existe à l'identique avant 6d-C. Le rapport précédent
(« apparu avec le correctif précédent ») était faux. Le défaut est déterministe à modèle égal (3 passes sur 3 avec
le modèle simplifié : −9,8 / −9,5 cm).

**Chronologie (trace image par image, pas de 1/96 s, modèle simplifié, geste 860, contact à 666,708 s) :**

| Instant / contact | Poids du contact | Saut (bassin) | Racine relevée par l'anti-pénétration | « Poitrine » échantillonnée | Buste visible |
|---|---|---|---|---|---|
| −0,13 s | 0 | 0,02 m | 0 | 1,90 m | 1,91 m |
| −0,017 s | 0,93 | 0,56 m | 0 | 4,7 cm | 5,1 cm |
| 0 (contact) | 0,98–0,99 | 0,59–0,61 m | 0 | 0 à 1,9 cm | **−0,5 à −4,6 cm** |
| +0,035 s | 0,21 | 0,66 m | 8,4 cm | 0,3 cm | −7,7 cm |
| +0,067 s (sommet du saut) | 0 | 0,67 m | 15,3 cm | 0,3 cm | −7,2 cm |
| +0,12 s | 0 | 0,64 m | 4,6 cm | 0,1 cm | **−12,1 cm** |
| +0,19 s | 0 | 0,53 m | 0 | 12 cm | +0,5 cm |

Causes, dans l'ordre :
1. **Échantillon de surface du modèle simplifié** (`_sampleSimple`, depuis 6c-A) : la « poitrine » est prise sur les
   pièces rattachées au groupe `upper` (épaules, col, cou). Le **buste** du modèle simplifié (`torsoA`, posé à 0,92 m)
   reste rattaché à `body` et n'est donc pas dans l'échantillon. La fente du contrôle de poitrine (cinématique
   inverse) amène les épaules au ballon, et le buste visible est déjà 0,5 à 4,6 cm dedans au contact. Après le
   contact, l'anti-pénétration ne contrôle, elle aussi, que les épaules.
2. **Chronologie du saut et du ballon après le contact** (commune aux deux modèles) : le saut réflexe du contrôle
   atteint son sommet 0,07 s **après** le contact, et le joueur pivote (+0,23 rad en 0,1 s). Le ballon du moteur
   reste à 1,4–1,5 m de hauteur et glisse latéralement devant le corps (2,3 m/s relativement au joueur). Pendant
   0,19 s, il traverse donc la zone du buste.
3. **Repli anti-pénétration du corps** : il soulève toute la racine pour sortir la partie échantillonnée.
   - Modèle simplifié : jusqu'à 15,3 cm vers le haut et 7,8 cm à l'horizontale ; le buste reste jusqu'à 12 cm dans
     le ballon.
   - Modèle réaliste (le cas « bon ») : jusqu'à **27,2 cm vers le haut** et 18,3 cm à l'horizontale. La pénétration
     n'y disparaît que par ce déplacement artificiel du corps.

Ni la pose précédente ni la synchronisation (différé du contrat) ne sont en cause. En mode « ancien », la poitrine
reste à 25 cm, sans saut aligné sur le ballon.

Mesure en direct (relevé de l'affichage réel pendant le match, modèle simplifié, environ 8 images/s en headless) :
poitrine échantillonnée à 0,2–1,2 cm, point fixe du buste à −2,4 cm, racine relevée de 2 à 6 cm. La cadence trop
basse ne permet pas d'observer le pire instant (+0,12 s).

**Contrôles comparables** (sonde complète, graines 21 et 24, modèle du moment) :
- graine 21 : 46 contrôles de la poitrine sur 58 affichés en modèle simplifié ont le buste à plus de 1 cm dans le
  ballon (point fixe), contre 0 sur 2 en modèle réaliste ;
- graine 24 : 30 sur 52 en modèle simplifié.

Dans le jeu réel, le modèle réaliste ne s'affiche qu'à moins de 34 m de la caméra (85 m en qualité Ultra) : la
plupart des contrôles de la poitrine sont vus avec le modèle simplifié. Le défaut est donc systématique, pas propre
au joueur 2260.

**Pourquoi aucun correctif n'est appliqué.** Le seul correctif ciblé du défaut propre au modèle simplifié est
d'ajouter le buste à l'échantillon « poitrine ». L'anti-pénétration ferait alors disparaître la pénétration en
soulevant le corps d'environ 27 cm, comme sur le modèle réaliste. C'est exactement le déplacement artificiel du
corps exclu par la consigne. Supprimer la pénétration sans déplacer le corps demande une **nouvelle pose** du
contrôle de poitrine après le contact : buste qui recule et accompagne le ballon, ou sommet du saut avancé au
contact. C'est un changement de comportement d'une famille validée (contrôle, 6c-A), pas un correctif ciblé.

Options soumises à décision (aucune appliquée) :
- **P1** : ajouter le buste simplifié à l'échantillon « poitrine », en repère `body`. Le contact est alors visé sur
  le buste visible et la fente est plus courte. La pénétration après le contact disparaît, mais par le relèvement
  existant d'environ 27 cm.
- **P2** : P1 limité à la cible de la fente (contact juste), sans toucher l'anti-pénétration. Le buste reste dans
  le ballon après le contact.
- **P3** : pose de poitrine qui cède après le contact (buste qui recule de l'angle nécessaire tant que le ballon est
  à moins d'un rayon du buste), sans déplacement de la racine. Correction la plus juste, mais nouvelle pose à
  valider sur toutes les têtes et poitrines.
- **P4** : sommet du saut réflexe au contact, avec descente aussitôt après.

### 3. Les 10 sauts B résiduels — détail
Sonde des gestes techniques reproductible (graines 21, 22, 24 ; trace image par image `SKTRACE`, pas de 1/60 s).
Les 10 images de saut forment **5 épisodes**, chacun compté deux fois (départ et retour de la pose). Aucun n'a lieu
pendant le geste technique affiché (`skillT = 0`) : ce sont des images de **touche de conduite** ou de récupération,
où l'anti-pénétration d'origine s'applique, hors du périmètre de B.

| Graine | Geste (joueur) | Images (instant / geste) | Temps moteur | Amplitude (bout du pied) | Durée | Pose avant → après la correction | Contexte |
|---|---|---|---|---|---|---|---|
| 21 | jongle 6559 (2283) | −0,150 et −0,133 s | 4939,548 / 4939,565 | 1,33 / 1,31 m | 2 images, 33 ms | hanche D z −0,08 → **−1,60**, genou −0,22 → **0** | conduite avant le geste, pied D 0,5–0,9 cm dans le ballon |
| 21 | crochet 6875 (2379) | −0,133 s | 5169,002 | 2,12 m | 1 image, 17 ms | hanche G z 0,62 → **−1,60** | sortie de la touche 6873 (poids 0) |
| 22 | petit pont 3132 (2594) | −0,250, −0,233, −0,217 s | 2478,927 – 2478,960 | 1,59–1,60 m | 3 images, 50 ms | hanche D z 0,53 → **−1,60**, genou −0,54 → **0** | conduite avant le geste |
| 22 | feinte 4581 (27396) | +0,867 s (fin du geste 0,719) | 3512,263 | 1,62 m | 1 image, 17 ms | hanche D z 0,22 → **−1,60**, genou −0,33 → **0** | récupération après le geste |
| 24 | jongle 1519 (2374) | −0,067 et −0,050 s | 1199,850 / 1199,867 | 1,48 / 1,47 m | 2 images, 33 ms | hanche D z 0,10 → **−1,60**, genou −0,17 → **0** | au contact de la touche de conduite 1518 (poids 0,99 / 0,77) |

**Cause exacte, la même pour les 5 épisodes.**
- La passe 0 de l'anti-pénétration de jambe sort le pied radialement. Ici, le pied est encore dans le ballon de
  0,5 à 1,6 cm.
- La passe 1 demande alors une sortie « par le haut » de 0,19 à 0,22 m.
- Le solveur (8 itérations, pas borné à 0,35 rad) part d'une pose où le pied est dans le ballon. Il finit contre la
  **butée arrière de la hanche** (−1,6 rad), genou tendu, jambe tendue en arrière : le pied se déplace de 1,3 à
  2,1 m au lieu des 0,2 m demandés.
- Hors d'un geste affiché, aucune borne de B ne s'applique (chemin d'origine), donc la solution est acceptée.
- À l'image suivante, le même calcul converge normalement : hanche +0,4 à +1,3, genou −1,3 à −1,45, pied levé de
  0,2 m. C'est le retour.

C'est le même blocage que E corrige pour la roulette et le crochet, mais dans la correction anti-pénétration des
touches de conduite.

Visibilité (estimée, non vérifiée à l'œil) :
- **Vitesse normale** (60 images/s) : une jambe tendue en arrière pendant 17 à 50 ms. Sur un joueur lointain, au
  seuil de perception ; l'épisode de 50 ms (petit pont 3132) est probablement perceptible comme un « coup de pied
  arrière ».
- **Ralenti** (0,55× puis 0,4×) : 30 à 125 ms, visible.

Ce sont des poses incorrectes réelles, non lissées.

Aucun correctif : la cause est établie, mais ces images appartiennent aux touches de conduite (famille validée). Les
corriger étend B (ou E) hors des gestes techniques, ce qui sort du périmètre autorisé. Proposition soumise à
décision : appliquer la borne de B (pied déplacé ≤ sortie demandée + 5 cm, sinon repli) à **toutes** les
corrections anti-pénétration de jambe, ou les relances E à la passe 1.

### 4. Les 20 contacts perdus (≤ 3 cm)
Bilan de l'appariement avant / après sur les 144 contacts :
- 21 contacts perdus et 1 gagné (roulette 2373/6269, graine 22 : 1,003 → 0,005 m), soit −20 net ;
- les 21 sont de **vrais contacts du moteur** ;
- les 21 avaient une **fente avant** (0,04 à 0,5 m), supprimée par D ; le corps reste désormais à la position du
  moteur ;
- ballon à 0,78–1,28 m du corps (médiane 1,13 m) ;
- écart du pied après : 0,033–1,34 m (médiane 0,25 m).

Par geste : petit pont 6, feinte 5, crochet 4, passement 4, talon 1, jongle 1.

Classement par cause démontrée (solveur rejoué sur la même cible : 40 itérations, relances) :

| Groupe | n | Contacts | Cause | Conséquence |
|---|---|---|---|---|
| A — hors de portée | 13 | talon 4331/966 ; petit pont 2371/1357, 4331/5523, 2374/32, 2371/4357 ; crochet 2281/4919, 2619/807, 2630/5778 #0 ; passement 2261/7787, 2587/7440, 2618/7303 ; feinte 2598/1573, 2383/578 #1 | non atteint même en 40 itérations : sans fente, le ballon est au-delà de la jambe | **gain de réalisme** (le corps n'est plus déplacé jusqu'à 0,5 m) ; visuel : la jambe se tend vers un ballon qu'elle ne touche pas ; le moteur, lui, compte une touche |
| B1 — convergence partielle | 4 | feinte 2383/578 #2 ; jongle 2611/4911 (0,67 m, 0,155 en 40 it.) ; petit pont 2611/5221 ; crochet 2630/5778 #1 (0,369, 0,12 en 40 it.) | 8 itérations insuffisantes | **régression de convergence** (le solveur pourrait s'approcher) |
| B2 — divergence | 1 | petit pont 2594/4887 (1,34 m > départ 0,96 m ; hanche −1,6, genou 0) | blocage en butée arrière (hors roulette/crochet, donc pas de E) | **régression**, même mécanisme qu'au §3 |
| C — atteignable | 3 | feinte 2376/5785 (3,3 cm ; 1,5 cm en 40 it.) ; passement 2594/3584 #4 (9,1 cm, oscillation 10,6 ↔ 12,5 cm ; 0,6 cm en 40 it.) ; feinte 2374/4683 (5,1 cm : poids 0,93 et cible décalée de 5,5 cm) | arrêt du solveur, poids du contact et cible | **régression de convergence/synchronisation**, faible amplitude |

Aucun de ces contacts n'est un pied dans le ballon. Compromis de D : le corps reste à la position du moteur (avant :
449 images déplacées, jusqu'à 0,5 m), mais le contact n'est plus montré pour 13 ballons réellement hors de portée
de la jambe.

### 5. Les 11 calculs « arrêtés trop tôt » — diagnostic corrigé
**Correction du rapport précédent** : la règle de classement (distance du ballon < 1,15 m, écart > 3 cm, atteint en
40 itérations) confondait trois causes.

Trace du solveur seul (8 itérations, poids 1) :
- **10 des 11 convergent** à 0,1–0,5 cm. Le résidu affiché vient :
  - du **poids du contact** à l'image relevée (0,93–0,99) : écart ≈ e0 × (1 − w). Par exemple talon 4,2 cm contre
    4,4 cm prédits, passement 2371/3899 5,6 contre 6,1 cm ;
  - et du **décalage de la cible** : point de contact du moteur contre ballon affiché, 0,6–5,5 cm.

  Ce n'est pas un arrêt du solveur.
- **1 seul vrai non-convergé** : passement 2594/2063 #0 (8 itérations : 52,2 cm ; 40 itérations : 0). Le solveur
  oscille entre la butée haute de la hanche (1,9) et la butée du genou (−2,4).

Par famille :

| Geste | Selon l'ancienne règle | Vraiment non convergés |
|---|---|---|
| passement | 6 : 2377/5253, 2594/2063 #0 et #1, 2594/3584 #3, 2372/3880, 2371/3899 | 1 |
| feinte | 2 | 0 |
| talon | 1 | 0 |
| jongle | 1 | 0 |
| petit pont | 1 | 0 |

Deux contacts classés « jambe tendue » s'arrêtent aussi trop tôt : passement 2594/3584 #4 (oscillation) et feinte
2376/5785 (plateau à 3 cm).

Passement : **diagnostic seulement**, calcul et limites non modifiés. Correction possible, soumise à décision : plus
d'itérations pour les seules touches de passement.

Roulette et crochet (E) : voir §6 ; pas de nouvelle modification de E.

### 6. Roulette et crochet — échantillon élargi (code `0adb07e`)
Graines 21, 22, 24 (sondes du rapport précédent) et **31, 32, 33** (nouvelles), même sonde, mêmes seuils. Un calcul
est « convergé » si le solveur, rejoué depuis la pose animée sur la même cible, finit à ≤ 2 cm en 8 itérations.

| | Roulette | Crochet |
|---|---|---|
| gestes (joueurs) | 6 (3) | 35 (21) |
| contacts réels du geste | 15 | 41 |
| calcul convergé / non convergé | 11 / 4 | 23 / 18 |
| contacts atteignables (portée ok) / jambe tendue (ballon hors de portée) | 11 / 4 | 27 / 14 |
| distance pied ↔ ballon : médiane, p90, max | 1,9 / 51,4 / 54,8 cm | 2,1 / 45,2 / 81,5 cm |
| ≤ 3 cm : tous / atteignables | 10/15 · 10/11 | 22/41 · 22/27 |
| pénétrations du pied > 1 cm | 0 (pire −0,1 cm) | 0 (pire −0,4 cm) |
| faux contacts (images) | 0 | 5 |
| sauts > 0,5 m (images / gestes) | 13 / 4 | 29 / 13 |
| — dont anti-pénétration | 2 | 6 |
| — dont entrée/sortie de pose de touche | 7 | 18 |
| — dont solveur de jambe | 2 | 4 |
| reproductibilité (graine 31 rejouée, 27 gestes tous identiques) | 2 / 2 identiques | 6 / 6 identiques |

Jambe du contact : roulette gauche 6 / droite 9 ; crochet gauche 31 / droite 10.

Non convergés **atteignables** restants, où E ne s'applique pas car la butée n'est pas la butée arrière :
- crochet 27414/1269 (g24) : 3,9 cm, hanche z 1,01 ;
- crochet 2267/6738 (g31) : 40,4 cm, hanche x −0,87, près de la butée de ±0,9 ;
- crochet 2266/7212 (g31) : 8,9 cm ;
- crochet 2371/3256 #2 (g32) : 20,6 cm, hanche z **1,9**, butée haute.

Les autres non-convergés (4 roulettes, 14 crochets) sont en jambe tendue vers un ballon à 0,88–1,30 m.

Les sauts des roulettes et crochets sont, pour l'essentiel, des sauts d'entrée et de sortie de pose de touche (6b) et
de l'anti-pénétration hors geste (§3). L'échantillon de roulettes reste petit (6 gestes, 3 joueurs).

### 7. Performances — échantillon élargi
Protocole : 6d-B (`ee591a1`) contre le code actuel (`0adb07e`), **24 tours appariés**, ordre alterné ABBA (A-B, B-A,
B-A, A-B…), graine `SEED` = numéro du tour, donc le même match pour les deux versions d'un même tour. Chaque passage
`render-cost` compte 3 paires de fenêtres direct / contrat de 15 s. Ralentissement du processeur émulé ×1 et ×4
(pas la vitesse du jeu). Rendu logiciel headless : les durées absolues (≈ 130 ms à ×1) ne représentent pas un
appareil réel, seule la comparaison compte.

Conditions : machine sans autre travail que la mesure, après le changement de conteneur de la session (les 24 tours
précédents ont été perdus et entièrement refaits). Charge sur 1 min, médiane : ×1 1,39 (6d-B) / 1,42 (actuel) ;
×4 1,83 / 1,79 ; maximum 2,78.

Valeur aberrante vérifiée : au tour 23, les deux versions tournent à 16,7 ms par image (900 images, 60 images/s),
dans les deux modes et aux deux ralentissements. La scène de ce match est donc bien moins coûteuse, de la même façon
pour les deux versions. Le tour est gardé : l'appariement l'absorbe. Il gonfle les écarts-types entre tours (≈ 29 ms
à ×1) mais pas les écarts appariés. La moyenne tronquée à 10 % ci-dessous sert de contrôle.

Écart apparié **actuel − 6d-B** par tour, en ms (positif = actuel plus lent). « IC » : bootstrap pour la médiane,
t de Student pour la moyenne.

| Processeur | Mode | Mesure | Médiane des écarts [IC 95 %] | Moyenne ± IC 95 % | Écart-type | Min / max | Moyenne tronquée 10 % | Tours actuel plus lent | Test du signe | Relatif (médiane) |
|---|---|---|---|---|---|---|---|---|---|---|
| ×1 | direct | moyenne des images | +0,90 [−3,20 ; +4,91] | +1,54 ± 3,48 | 8,17 | −12,9 / +20,6 | +1,28 | 14 / 24 | p = 0,54 | +0,6 % |
| ×1 | direct | médiane des images | +2,05 [−0,55 ; +7,50] | +2,74 ± 4,10 | 9,60 | −14,5 / +24,1 | +2,55 | 13 / 24 | p = 0,68 | +1,6 % |
| ×1 | direct | p95 | +1,60 [−5,30 ; +7,90] | −0,00 ± 9,87 | 23,13 | −38,5 / +45,0 | −0,52 | 13 / 24 | p = 0,84 | +0,9 % |
| ×1 | contrat | moyenne des images | +0,71 [−2,62 ; +3,46] | +1,36 ± 4,18 | 9,80 | −16,7 / +28,0 | +0,74 | 13 / 24 | p = 0,68 | +0,5 % |
| ×1 | contrat | médiane des images | 0,00 [−1,20 ; +2,20] | +2,18 ± 5,45 | 12,78 | −18,3 / +47,6 | +0,76 | 11 / 24 | p = 1,00 | 0,0 % |
| ×1 | contrat | p95 | −1,15 [−6,60 ; +7,20] | +2,96 ± 11,67 | 27,35 | −52,6 / +92,9 | +1,18 | 11 / 24 | p = 0,84 | −0,7 % |
| ×4 | direct | moyenne des images | −0,09 [−7,72 ; +3,32] | −0,88 ± 5,35 | 12,55 | −26,8 / +25,2 | −0,88 | 11 / 24 | p = 0,84 | −0,0 % |
| ×4 | direct | médiane des images | −3,00 [−8,50 ; +1,60] | −1,84 ± 8,56 | 20,07 | −44,9 / +56,3 | −2,28 | 9 / 24 | p = 0,31 | −1,4 % |
| ×4 | direct | p95 | −6,95 [−22,95 ; +7,10] | −6,33 ± 18,90 | 44,31 | −99,5 / +124,3 | −8,45 | 11 / 24 | p = 0,84 | −2,5 % |
| ×4 | contrat | moyenne des images | +1,63 [−4,97 ; +8,56] | +2,56 ± 6,39 | 14,99 | −26,6 / +44,0 | +2,11 | 13 / 24 | p = 0,84 | +0,7 % |
| ×4 | contrat | médiane des images | +0,40 [−3,60 ; +11,40] | +4,02 ± 9,12 | 21,37 | −39,7 / +55,2 | +3,39 | 12 / 24 | p = 1,00 | +0,2 % |
| ×4 | contrat | p95 | +6,15 [−1,00 ; +13,80] | +4,97 ± 12,22 | 28,66 | −42,0 / +100,2 | +3,35 | 16 / 24 | p = 0,15 | +2,2 % |

Niveaux absolus (médiane sur 24 tours de la médiane des images, ms) :
- ×1 direct : 6d-B 131,7, actuel 137,1 ;
- ×1 contrat : 134,3 et 134,1 ;
- ×4 direct : 211,9 et 205,1 ;
- ×4 contrat : 206,6 et 212,8.

Rapport contrat / direct, médiane :
- ×1 : 6d-B 1,008, actuel 0,994 ;
- ×4 : 1,024 et 1,042.

Variabilité du même code : écart-type entre les fenêtres d'un même tour de 9,7 à 17,8 ms selon le cas, du même
ordre que l'écart-type des écarts appariés (8 à 15 ms sur la moyenne des images). Les différences entre versions
sont donc noyées dans le bruit propre de la mesure.

Lecture, sans conclure à l'absence de régression :
- Aucun écart n'est distinguable du bruit ; tous les tests du signe donnent p ≥ 0,15.
- **Mais la mesure ne permet pas d'exclure un surcoût de quelques pour cent.** Les bornes hautes des intervalles de
  la moyenne des images vont de +3,5 à +8,6 ms, soit jusqu'à environ +4 % ; celles du p95 vont jusqu'à +13,8 ms.
- Le point le moins favorable est le **p95 en mode contrat à ×4** : actuel plus lent sur 16 tours sur 24, médiane
  +6,15 ms (+2,2 %), intervalle bootstrap [−1,00 ; +13,80] qui effleure zéro. C'est la queue de distribution du
  mode contrat sur processeur lent, à surveiller.
- Le même sens apparaît, plus faiblement, dans le rapport contrat/direct à ×4 (1,024 → 1,042), alors qu'il s'inverse
  à ×1 (1,008 → 0,994).
- La moyenne tronquée confirme que ces signes ne tiennent pas à un tour aberrant.
- L'aperçu de 6 tours du complément perdu (contrat ×1 : +7,96 ± 14,57 ms) n'est pas confirmé sur 24 tours (+1,36 ± 4,18).

Incertitude restante : un surcoût de l'ordre de 1 à 3 % sur la queue du mode contrat à ×4 n'est ni démontré ni
exclu. Le trancher demanderait une mesure moins bruitée, par exemple le temps de calcul de l'affichage isolé ou un
appareil réel, plutôt que davantage de tours headless.

### 8. Tests, empreintes, non-régression
Code du jeu identique à `0adb07e` (aucune modification dans ce complément).
* **Empreintes** inchangées et déterministes (deux exécutions identiques, diagnostic neutre, la graine change le
  résultat) : 112bd1dc ; graine 104 → 2a6d7bc9 ; graine 300 → 8b411e7e ; moteur rapide b47d8708 (40 matchs).
* Tests unitaires : **135 / 135** réussis avant le changement de conteneur. Après reconstitution (`89a0122`), cinq
  passes ont été faites. La première, lancée juste après le test du match en ligne, a donné **134 / 135 : un échec
  non identifié**, dont la sortie détaillée n'a pas été conservée. Les quatre passes suivantes ont donné 135 / 135.
  Le seul test de la suite qui dépend de l'horloge (`tests/life.test.js`, tournoi en moins de 3 s) est un candidat
  plausible, **non confirmé**. Cet échec isolé reste donc inexpliqué.
* Interface (`npm run test:ui`) : **deux passes réussies** (13 / 13 étapes chacune), sur la machine au repos
  (charge ≈ 1,7). Les deux premières tentatives, faites avant le changement de conteneur sous une charge d'environ 23,
  avaient échoué par dépassement de délai (120 s en attendant `[data-act=talk]`).
* Match en ligne (`tests/duel.e2e.cjs`) : réussi (résultat, transfert négocié, discussion entre managers), y compris après reconstitution.
* Familles validées : nouvelle mesure de la sonde des contacts 6b avec le **modèle simplifié imposé** (graine 21, match
  entier), pour séparer le bruit du changement de modèle.

  **Variabilité du même code** (`0adb07e`, deux passes) :

  | Famille | Communs | Identiques | Écart > 5 mm (vers le ballon / s'éloignant) | Pénétration > 3 cm (passe 1 / 2) | Médiane au contact | ≤ 3 cm |
  |---|---|---|---|---|---|---|
  | touche de conduite | 4 511 | 4 428 | 7 (5 / 2) | 0 / 0 | 0,1 / 0,1 cm | 93,8 / 93,8 % |
  | passe | 525 | 521 | 0 | 0 / 0 | −0,4 / −0,4 cm | 97,3 / 97,3 % |
  | contrôle | 933 | 925 | 4 (2 / 2) | 48 / 48 | 1,9 / 1,9 cm | 68,1 / 68,1 % |
  | frappe, passe levée, centre, dégagement, remise en jeu | 212 | 210 | 0 | 0 / 0 | −0,4 / −0,4 cm | 86,3 / 86,3 % |
  | subi | 34 | 34 | 0 | 4 / 4 | 5,2 / 5,2 cm | 32,4 / 32,4 % |
  | contrôle aérien | 108 | 29 | 13 (3 / 9) | 0 / 0 | −0,4 / −0,4 cm | 88,9 / 88,9 % |
  | tête | 49 | 23 | 0 | 0 / 0 | −0,4 / −0,4 cm | 87,8 / 87,8 % |

  Avec le modèle imposé, le bruit de la sonde 6b tombe à 11 écarts > 5 mm sur 6 215 contacts (contre environ 30 au
  rapport précédent).

  **6d-B (`ee591a1`) contre `0adb07e`** (apparié par geste ; non apparié : 6 637 contre 6 554 contacts relevés) :

  | Famille | Communs | Identiques | Écart > 5 mm (vers le ballon / s'éloignant / pénétration +5 mm) | Pénétration > 3 cm | Médiane au contact | ≤ 3 cm |
  |---|---|---|---|---|---|---|
  | touche de conduite | 4 481 | 1 472 | 229 (121 / 108 / 18) | 0 / 0 | 0,1 / 0,1 cm | 94,2 → 93,9 % |
  | passe | 531 | 338 | 28 (15 / 13 / 0) | 0 / 0 | −0,4 / −0,4 cm | 96,8 → 97,4 % |
  | contrôle | 944 | 116 | 82 (38 / 42 / 13) | 49 / 50 | 1,9 / 1,9 cm | 68,9 → 68,0 % |
  | frappe, passe levée, centre, dégagement, remise en jeu | 212 | 122 | 14 (6 / 8 / 0) | 0 / 0 | −0,4 / −0,4 cm | 85,4 → 85,8 % |
  | subi | 36 | 9 | 4 (2 / 2 / 2) | 4 / 4 | 5,2 / 5,2 cm | 36,1 → 33,3 % |
  | contrôle aérien | 108 | 24 | 14 (7 / 7 / 0) | 0 / 0 | −0,4 / −0,4 cm | 88,0 → 88,9 % |
  | tête | 48 | 24 | 0 | 0 / 0 | −0,4 / −0,4 cm | 87,5 / 87,5 % |

  Lecture :
  - Les écarts individuels dépassent nettement le bruit du même code : 357 contacts à plus de 5 mm, contre 11.
  - Mais cette comparaison mélange deux choses : les changements d'affichage de 6d-C et ceux de la **sonde** (remises
    à zéro F au rejeu : foulée, pose de départ, longueur de jambe, absentes de la sonde 6d-B). Elle ne permet donc pas
    d'attribuer ces écarts à l'affichage.
  - Les indicateurs agrégés sont égaux à 0,3–0,9 point près.
  - Les écarts sont symétriques (autant de contacts plus proches que plus éloignés).
  - La pénétration > 3 cm reste à 0 pour la conduite et la passe ; elle passe de 49 à 50 pour les contrôles (+1).
  - 33 contacts voient leur pénétration augmenter de plus de 5 mm : conduite 18, contrôle 13, subi 2, sans dépasser
    3 cm pour la conduite.

  La comparaison appariée à sonde égale (correctif contre référence 5ac3556 + F) reste celle du rapport précédent
  (§4 de la suite).

  Gardien, tacle, touche : non rejoués dans ce complément (code inchangé depuis la mesure précédente, qui reste
  valable, bruit compris).

### 9. Réserves
1. **Poitrine** : défaut systématique sur le modèle simplifié (buste jusqu'à 12 cm dans le ballon après le contact).
   Sur le modèle réaliste, il est masqué par un relèvement du corps jusqu'à 27 cm. Antérieur à 6d-C, non corrigé (§2).
2. **5 épisodes de jambe tendue en arrière** (10 images), 17 à 50 ms, sur des touches de conduite ou de
   récupération. Non corrigés, hors périmètre (§3).
3. **Contacts perdus** : 13 sont un gain de réalisme (ballon hors de portée), 8 sont des régressions de convergence
   ou de synchronisation de faible fréquence (§4).
4. **Solveur** : un seul passement réellement non convergé. Pour la roulette et le crochet : 4 non-convergés
   atteignables (butées autres que la butée arrière) et 18 en jambe tendue.
5. **Sondes 6b** : leur variabilité entre deux passes du même code venait au moins en partie du changement de modèle
   au rejeu. Avec le modèle imposé, deux passes du même code ne diffèrent plus que de 11 contacts à plus de 5 mm ; les contrôles aériens restent bruités (13 sur 108). La comparaison 6d-B / actuel à modèle imposé montre 357 écarts individuels non attribuables, car les sondes diffèrent, sans écart des indicateurs agrégés (§8).
6. **Performances** : aucun écart distinguable du bruit sur 24 tours appariés, mais un surcoût de 1 à 3 % sur le p95
   du mode contrat à ×4 (16 tours sur 24 plus lents) n'est pas exclu (§7).
7. **Test unitaire** : un échec isolé et non identifié sur 5 passes (§8).
8. **Échantillon** : 6 roulettes ; 6 graines pour les gestes techniques.

### Décision
En attente de décision de l'utilisateur. 6d-C n'est pas déclarée validée, l'étape 6 n'est pas terminée, aucune autre
étape n'est commencée.

## 6d-C — Dernier complément de vérification avant décision de validation (en attente de décision)
Vérifications et mesures seulement. Aucune modification du jeu, du calcul de jambe, des poses, du moteur, des
contacts, des statistiques, des seuils ni des familles validées. Les conclusions déjà documentées (24 tours de
performances appariés, direct / contrat, ×1 / ×4, réserve sur le p95 ×4 contrat, défaut poitrine 2260 antérieur et
non corrigé) sont conservées sans nouvelle campagne.

Versions utilisées :
* **actuelle** : `aedd8ed` (code du jeu identique à `0adb07e`) ;
* **6d-B** : `ee591a1` ;
* **référence « avant »** (affichage `5ac3556` + outils actuels) : reconstruite localement (`c0872d3`, non poussé)
  en annulant sur `0adb07e` les 9 commits d'affichage du correctif : `0adb07e`, `55aea38`, `f1526e7`, `f437c51`,
  `2b67b5d`, `5f096a9`, `5501e63`, `54925a9`, `c08e2f1`. La méthode d'origine (rapport précédent) n'a pas été
  conservée lors du changement de conteneur. Cette référence est donc **validée par reproduction** : elle redonne
  exactement les agrégats « avant » publiés. L'écart avec `5ac3556` ne porte que sur les outils de mesure (diff
  conservée).

Moteur identique dans les trois versions : même graine, même match, gestes appariés par identifiant et instant
moteur.

### 1. Décompte réconcilié des contacts perdus
Sondes des gestes techniques régénérées (`SK=1 SPEED=20`, graines 21, 22, 24, match entier), référence « avant »
contre version actuelle :

| | Avant (reconstruit) | Après | Rapport précédent |
|---|---|---|---|
| gestes appariés · contacts | 95 · 144 | 95 · 144 | 95 · 144 |
| pied à ≤ 3 cm au contact | 101 | 81 | 101 → 81 |
| portée | ok 83 · fente 57 · tendue 4 | ok 106 · tendue 38 | idem |
| sauts > 0,5 m (images / gestes) | 126 / 54 | 99 / 44 | idem |
| sauts par phase (avant · début · exécution · contact · fin · récupération) | 31 · 6 · 7 · 45 · 12 · 25 | 31 · 1 · 0 · 30 · 12 · 25 | idem |

Les chiffres publiés sont reproduits à l'identique.

**Explication de l'écart 20 / 21.** Aucun chiffre n'est faux et aucun contact n'est compté deux fois :
* 21 contacts passent de ≤ 3 cm à > 3 cm et 1 contact fait le chemin inverse (roulette 2373/6269, graine 22 :
  1,003 → 0,005 m) ;
* « 20 contacts perdus » est donc un **solde net** (101 − 81 = 21 − 1) ;
* les groupes portent sur les **21 contacts perdus bruts** : 13 (A, gain de réalisme) + 8 (B1 4 + B2 1 + C 3,
  régressions) = 21. Le titre « Les 20 contacts perdus » du rapport précédent aurait dû dire « 21 perdus, 1 gagné ».

**Catégories doubles.** Aucun **contact** n'appartient à deux catégories. En revanche, deux **gestes** ont un
contact dans A et un autre dans B1 :
* feinte 2383/578 : #1 en A, #2 en B1 ;
* crochet 2630/5778 : #0 en A, #1 en B1.

Les 21 contacts se répartissent donc sur 19 gestes. Par famille : petit pont 6, feinte 5, crochet 4, passement 4,
talon 1, jongle 1.

**Pour les 21 contacts :**
* ce sont de **vrais contacts du moteur** (contact principal du geste) ;
* tous avaient une **fente** avant le correctif : le corps affiché était porté vers le ballon de 0,043 à 0,499 m
  (médiane 0,294). Le correctif D l'a supprimée et le corps reste à la position du moteur. C'est la seule cause de
  la perte du contact visuel ;
* ballon à 0,78–1,28 m du corps (médiane 1,13), au sol sauf 3 cas (jusqu'à 0,32 m) ;
* écart pied ↔ ballon après correctif : 0,033–0,991 m (médiane 0,25).

Le groupe se recalcule par une règle explicite, appliquée aux diagnostics du solveur rejoué sur la même cible :
* **B2** : le calcul éloigne le pied (e1 > e0) ;
* **C** : 40 itérations atteignent le ballon (≤ 3 cm) ;
* **B1** : 40 itérations rapprochent le pied de plus de 5 cm sans atteindre 3 cm ;
* **A** : les autres.

Cette règle redonne exactement la liste du rapport précédent (13 · 4 · 1 · 3).

Détail par contact, version actuelle. Colonnes :
* **fente** : déplacement du corps avant correctif ;
* **e0 / e1** : pied ↔ ballon après la pose, puis après le calcul de jambe (8 itérations) ;
* **e40** : même calcul poursuivi à 40 itérations ;
* **w** : poids du contact ;
* **cible** : décalage entre le point de contact du moteur et le ballon affiché ;
* **marge** : distance hanche ↔ surface du ballon moins longueur de jambe tendue (repère du bassin ; > 0 signifie
  hors de portée géométrique ; indicatif).

| Gr. | Graine | Joueur/geste #contact | Famille | Avant → après (m) | fente | e0 | e1 | e40 | w | cible | marge |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A | 21 | 4331/966 #0 | talon | 0,004 → 0,035 | 0,043 | 0,723 | 0,035 | 0,035 | 1 | 0 | −0,088 |
| A | 21 | 2371/1357 #0 | petit pont | 0,007 → 0,340 | 0,402 | 1,033 | 0,340 | 0,475 | 0,99 | 0,024 | +0,242 |
| A | 21 | 2281/4919 #0 | crochet | 0,001 → 0,176 | 0,303 | 1,154 | 0,176 | 0,160 | 1 | 0 | +0,018 |
| A | 21 | 4331/5523 #0 | petit pont | 0,014 → 0,389 | 0,460 | 1,264 | 0,389 | 0,418 | 1 | 0,015 | +0,249 |
| A | 21 | 2261/7787 #2 | passement | 0,001 → 0,369 | 0,493 | 0,806 | 0,369 | 0,488 | 1 | 0 | +0,243 |
| A | 22 | 2598/1573 #0 | feinte | −0,007 → 0,251 | 0,374 | 0,913 | 0,251 | 0,314 | 0,99 | 0,013 | +0,080 |
| A | 22 | 2587/7440 #0 | passement | 0,013 → 0,474 | 0,499 | 1,288 | 0,474 | 0,449 | 1 | 0,015 | +0,180 |
| A | 24 | 2374/32 #0 | petit pont | −0,005 → 0,149 | 0,176 | 0,809 | 0,149 | 0,128 | 0,89 | 0,085 | −0,028 |
| A | 24 | 2383/578 #1 | feinte | −0,005 → 0,158 | 0,290 | 1,364 | 0,158 | 0,231 | 0,98 | 0,037 | −0,053 |
| A | 24 | 2619/807 #1 | crochet | −0,002 → 0,427 | 0,488 | 0,986 | 0,427 | 0,404 | 0,99 | 0,031 | +0,250 |
| A | 24 | 2371/4357 #0 | petit pont | 0,002 → 0,185 | 0,195 | 0,960 | 0,185 | 0,267 | 0,93 | 0,034 | −0,007 |
| A | 24 | 2630/5778 #0 | crochet | −0,004 → 0,202 | 0,216 | 0,787 | 0,202 | 0,287 | 1 | 0,013 | +0,037 |
| A | 24 | 2618/7303 #0 | passement | 0,002 → 0,250 | 0,366 | 0,823 | 0,250 | 0,525 | 0,97 | 0,023 | +0,178 |
| B1 | 24 | 2383/578 #2 | feinte | −0,001 → 0,290 | 0,425 | 0,623 | 0,290 | 0,176 | 0,99 | 0,027 | +0,064 |
| B1 | 24 | 2611/4911 #0 | jongle | −0,002 → 0,670 | 0,294 | 1,028 | 0,670 | 0,155 | 0,99 | 0,009 | −0,050 |
| B1 | 24 | 2611/5221 #0 | petit pont | 0,001 → 0,250 | 0,380 | 1,116 | 0,250 | 0,185 | 1 | 0 | +0,029 |
| B1 | 24 | 2630/5778 #1 | crochet | 0,030 → 0,369 | 0,219 | 1,165 | 0,369 | 0,120 | 1 | 0,015 | +0,016 |
| B2 | 22 | 2594/4887 #1 | petit pont | 0,016 → 0,991 | 0,282 | 0,962 | 1,340 | 0,180 | 1 | 0 | +0,065 |
| C | 21 | 2376/5785 #1 | feinte | −0,005 → 0,033 | 0,166 | 0,799 | 0,033 | 0,015 | 1 | 0,007 | −0,138 |
| C | 22 | 2594/3584 #4 | passement | −0,004 → 0,091 | 0,228 | 0,647 | 0,091 | 0,006 | 0,99 | 0,024 | −0,022 |
| C | 24 | 2374/4683 #1 | feinte | −0,005 → 0,051 | 0,057 | 1,173 | 0,051 | 0,002 | 0,97 | 0,055 | −0,164 |

(Pour B2, l'écart « après » relevé au contact est 0,991 m ; e1 = 1,340 m est l'écart du bout du pied de la jambe de
touche, mesuré dans le diagnostic.)

**Conséquences, groupe A (13).** Gain de réalisme : le corps n'est plus déplacé, jusqu'à 0,5 m. Lisibilité : la
jambe se tend vers un ballon qu'elle ne touche pas, alors que le moteur compte une touche.

Nuances que le rapport précédent ne donnait pas :
* **talon 4331/966** est à 0,5 cm du seuil (3,5 cm, inchangé en 40 itérations) : c'est un effet de seuil plus qu'un
  ballon hors de portée ;
* pour **4 contacts** (talon 4331/966, petit pont 2374/32, feinte 2383/578 #1, petit pont 2371/4357), la marge
  géométrique est négative. Le ballon est à portée de la longueur de jambe, mais le calcul ne l'atteint pas, même
  en 40 itérations, avec les butées et la torsion de hanche de l'animation. « Hors de portée » signifie ici « non
  atteignable par le calcul de jambe actuel », pas « au-delà de la longueur de jambe » ;
* **petit pont 2374/32** a aussi un poids de 0,89 et une cible décalée de 8,5 cm : il y a en plus une part de
  synchronisation.

### 2. Analyse des 8 régressions
| Contact | Ballon atteignable ? | Cause | Classement |
|---|---|---|---|
| feinte 2383/578 #2 (B1) | non atteint en 40 itérations (17,6 cm), marge +6 cm | 8 itérations insuffisantes : 29 → 17,6 cm en 40 | convergence partielle ; probablement hors de portée au seuil de 3 cm |
| jongle 2611/4911 (B1) | non atteint (15,5 cm), marge −5 cm | 67 → 15,5 cm en 40 itérations, genou −1,82 | **défaut de convergence** ; ballon peut-être atteignable avec d'autres départs |
| petit pont 2611/5221 (B1) | non atteint (18,5 cm), marge +3 cm | 25 → 18,5 cm | convergence partielle ; hors de portée au seuil de 3 cm |
| crochet 2630/5778 #1 (B1) | non atteint (12 cm), marge +2 cm | 36,9 → 12 cm | convergence partielle ; à la limite de portée |
| petit pont 2594/4887 (B2) | non atteint (18 cm), marge +6,5 cm | le calcul **éloigne** le pied (96 → 134 cm) : hanche bloquée en butée arrière (−1,6), genou 0 | **autre cause : blocage en butée** (même mécanisme que les sauts du §5) ; ballon hors de portée |
| feinte 2376/5785 (C) | **oui** (1,5 cm en 40 itérations) | 8 itérations : 3,3 cm, soit 0,3 cm au-dessus du seuil | **défaut de convergence**, faible amplitude |
| passement 2594/3584 #4 (C) | **oui** (0,6 cm) | oscillation 10,6 ↔ 12,5 cm à 8 itérations | **défaut de convergence** |
| feinte 2374/4683 (C) | **oui** (0,2 cm) | poids 0,97 et cible décalée de 5,5 cm : e0 × (1 − w) ≈ 3,5 cm + décalage | **synchronisation** (poids et cible), pas le solveur |

Bilan :
* sur les 8 régressions, **3 ballons sont réellement atteignables** (C) : 2 défauts de convergence et 1 défaut de
  synchronisation ;
* les 4 B1 ne sont pas atteints sous 3 cm même en 40 itérations : un meilleur solveur ne rétablirait pas le contact
  au seuil, il réduirait seulement l'écart (de 12 à 18,5 cm restants) ;
* B2 est un blocage en butée, avec un ballon hors de portée.

Aucun seuil n'a été modifié et aucune correction n'a été tentée.

### 3. Tests unitaires (sorties complètes conservées)
Conditions : node v22.23.5, 4 processeurs, `npm test` (135 tests). Code du jeu identique dans toutes les passes : les
commits intermédiaires ne touchent que les outils et `js/version.js`, que les tests n'importent pas.

| Campagne | Passes | Charge (1 min) | Résultat |
|---|---|---|---|
| au repos | 10 (+1 interrompue par un redémarrage du conteneur, conservée) | 0,0–1,1 au départ | **135 / 135 à chaque passe** |
| sous charge (en parallèle des sondes) | 5 (+1 interrompue par un redémarrage) | ≈ 4–7 | **135 / 135 à chaque passe** |
| forte charge artificielle (30 processus de calcul) | 2 | ≈ 33 | **135 / 135 à chaque passe** |

**Aucun échec en 17 passes complètes** (10 au repos, 5 sous charge, 2 sous forte charge). L'échec historique (134 / 135, une passe juste après le test du match en
ligne, sortie non conservée) **ne se reproduit pas**. Sa cause historique n'est pas identifiée et n'est pas
prétendue l'être.

### 4. Diagnostic du test d'horloge (« tournoi en moins de 3 s »)
Mesure isolée de la section chronométrée de `tests/life.test.js` (même préparation, même appel
`runSummerTournaments(s, 2030)`, même seuil de 3 000 ms) :

| Condition | Répétitions | Durée min / médiane / max | Échecs |
|---|---|---|---|
| repos (charge ≈ 0,6–1,1) | 30 | 95 / 104 / 179 ms | 0 |
| charge ≈ 4–5 | 30 | 78 / 95 / 184 ms | 0 |
| forte charge artificielle (20 processus, charge 15–24) | 10 | 396 / 1 444 / **2 034 ms** | 0 |

Dans `npm test`, le test entier (pas seulement la section chronométrée) dure environ 1,8 s au repos, 3,0 s sous
charge et 10,7 à 19,2 s sous forte charge ; il passe à chaque fois.

Conclusion :
* le test ne mesure pas une propriété fonctionnelle : il mesure le temps machine ;
* la section chronométrée prend environ 0,1 s au repos ; elle atteint 68 % du seuil sous une charge d'environ 24
  sur 4 processeurs ;
* il est donc **instable par construction sous forte charge**. C'est une cause plausible de l'échec isolé : les
  tentatives d'interface du rapport précédent avaient échoué sous une charge d'environ 23. Ce n'est **pas
  démontré**, faute de sortie conservée ;
* aucun défaut fonctionnel n'est mis en évidence (résultats du tournoi corrects à chaque passe) ;
* le test n'a pas été modifié.

### 5. Les cinq épisodes de sauts — comparaison 6d-B / actuelle
Outil `tools/bench/jump-trace.cjs` : même joueur, même instant moteur, même chaîne de calcul (pose + lissage,
cinématique inverse, anti-pénétration, pas de 1/60 s), sur 6d-B et sur la version actuelle. Variantes de l'état de
départ :
* RESET=keys : état persistant du squelette effacé ;
* RESET=fresh : remise à zéro de la sonde ;
* FROM : départ du rejeu à t0 − 0,3 s, − 1,0 s ou − 3,0 s.

Entrées du moteur identiques entre les deux versions : graines 21 et 22, écart 0 ; graine 24, ≤ 0,1 mm (arrondi),
ballon affiché ≤ 0,9 mm.

| Épisode | 6d-B | Actuelle | Origine |
|---|---|---|---|
| jongle 6559, joueur 2283 (g21), t0 − 0,17 s | 1,358 m, jambe en butée 50 ms | **identique** (même pied à 0,1 mm près) | anti-pénétration (étape 3 : 1,36 m ; pose et calcul de jambe : 0,015 m) ; hanche −1,6, genou 0 |
| crochet 6875, joueur 2379 (g21), t0 − 0,12 s | 2,100 m, 17 ms | **identique** | idem |
| petit pont 3132, joueur 2594 (g22), t0 − 0,25 s | 1,56 m, 50 ms (départ − 0,3 s) ; **absent** (départ − 1,0 s) | **identique** dans chaque variante (1,56 m à − 0,3 s ; absent à − 1,0 et − 3,0 s) | anti-pénétration ; apparaît seulement si le rejeu part 0,05 s avant |
| feinte 4581, joueur 27396 (g22), t0 + 0,87 s | 1,612 m, 17 ms | **identique** (pied à 2,9 mm près) | anti-pénétration, butée −1,6 / 0 |
| jongle 1519, joueur 2374 (g24), t0 − 0,05 s | 1,518 m, jambe en butée **50 ms** (retour à t0 : 1,56 m) ; autre épisode à t0 + 0,85 s (1,62 m) | 1,478 m, **17 ms** (retour à t0 − 0,033 s) ; pas d'épisode à + 0,85 s | anti-pénétration, butée −1,6 / 0 ; la pose de touche qui précède diffère (contrat 6d-C) |

Constats :
* **Aucun des cinq épisodes n'est introduit par 6d-C.** Tous existent en 6d-B au même instant moteur, avec la même
  origine : passe 1 de l'anti-pénétration de jambe (« sortie par le haut »), qui laisse la hanche à la butée arrière
  (−1,6 rad) et le genou tendu.
* **Aucun n'est aggravé.** Quatre sont identiques à l'image près. Le jongle 1519 est plus court en version actuelle
  (17 contre 50 ms), d'amplitude voisine (1,48 contre 1,52 m), et 6d-C supprime son second épisode à + 0,85 s.
* **Le petit pont 3132 dépend de l'état de départ du rejeu** : il n'apparaît que lorsque la reconstitution commence
  à t0 − 0,3 s, comme dans la sonde des gestes techniques. Avec 1 s ou 3 s de mise en route, il n'apparaît dans
  aucune des deux versions. Il est probablement dû au démarrage de la mesure plutôt qu'à l'affichage continu, ce
  que cette vérification ne permet pas de trancher.
* **Différences d'amplitude avec le rapport précédent** (1,33 / 2,12 / 1,60 / 1,62 / 1,48 m) : elles tiennent à la
  mesure, pas au calcul. La sonde des gestes prend le plus grand déplacement de toutes les articulations et part de
  t0 − 0,3 s ; la trace prend le bout du pied, avec une grille décalée d'au plus une image.
* Dans les mêmes fenêtres, la version actuelle montre en plus un saut de 0,60 m au contact du jongle 6559
  (t0 + 0,13 s). Il vient du calcul de jambe (entrée/sortie de la pose de touche du geste technique). Il n'existe
  pas en 6d-B, qui n'a pas de pose de geste technique, et il est déjà compté dans les 30 sauts « contact » du
  tableau du §1. Ce n'est pas l'un des cinq épisodes.

Les cinq épisodes restent des **anomalies distinctes, antérieures à 6d-C, à inscrire au backlog** (anti-pénétration
de jambe, passe 1, butée arrière). Ils ne sont pas corrigés.

### 6. Code du jeu
Aucun code du jeu n'a été modifié dans ce complément. `git diff aedd8ed HEAD` hors `docs/` et `tools/` ne contient
que les numéros de version (`version.json`, `sw.js`, `js/version.js`). Le code du jeu reste identique à `0adb07e`,
hors fonctions de sonde déjà documentées. Les empreintes du rapport précédent restent valables (code inchangé).

### 7. Commits et modifications d'outils
* `ecb6841` : nouvel outil `tools/bench/jump-trace.cjs` (trace image par image de la pose affichée d'un joueur
  autour d'instants moteur donnés), utilisable sur 6d-B et sur la version actuelle.
* `3ba3575` : même outil, départ du rejeu paramétrable (`FROM`, défaut −1,0 s inchangé), pour tester la
  sensibilité à l'état de départ (§5).
* Commit de ce rapport et des données brutes (documentation seulement).

Référence « avant » `c0872d3` : non poussée (branche de vérification locale). Ses deux différences sont conservées
dans les données.

### 8. Données brutes (reproductibilité)
Dossier `docs/moteur-match/donnees/6d-C-verif/` :
* `sondes-sk/` : sorties complètes et JSON compressés des sondes des gestes techniques :
  * `Av21/22/24` : référence « avant » ;
  * `Cur21/22/24` : version actuelle ;
  * `Cur21_run1` : premier passage de la graine 21, qui s'est arrêté avant le passement 2261/7787 en fin de match.
    Il est identique au second sur les gestes communs ;
* `traces-sauts/` : traces 6d-B et actuelle, avec les variantes RESET=keys / fresh et FROM = −0,3 / −1,0 / −3,0. Les
  deux traces interrompues par un redémarrage du conteneur sont conservées ;
* `tests-unitaires/` : chaque passe (`repos_*`, `charge_*`, `stress30_*`) avec en-tête (date, commit, version de
  node, processeurs, charge), sortie TAP complète, code et durée ; passes interrompues conservées ;
* `horloge/` : mesures isolées du test d'horloge (repos, charge, forte charge), une ligne JSON par répétition ;
* `analyse/` : sorties des scripts d'analyse :
  * `contacts.json` : 144 contacts appariés, 21 perdus et 1 gagné avec tous les champs ;
  * `sauts_*.json` : épisodes image par image, étape d'origine, butée ;
* `scripts/` : scripts de campagne et d'analyse (`contacts.js`, `jumps.js`, `horloge.mjs`, `campagne.sh`,
  `stress.sh`, `sk-*.sh`, `jt-*.sh`) ;
* `reference-avant/` : différences de la référence reconstruite contre `0adb07e` et contre `5ac3556` ;
* `perf-24-tours/` : données brutes des 24 tours de performances appariés du rapport précédent (récupérées), avec
  leur script.

Graines : 21, 22, 24. Paramètres :
* sondes : `SEED=n SK=1 SPEED=20 node tools/bench/anim-probe.cjs 6000` ;
* traces : `SEED=n JT="pid:t0,…" RESET=keys|fresh FROM=x node tools/bench/jump-trace.cjs`, avec les instants du §5.

### Réserves
1. La référence « avant » est reconstruite ; elle est validée par reproduction exacte des agrégats publiés, pas par
   identité de méthode.
2. La cause historique de l'échec unitaire isolé reste inconnue ; le test d'horloge est un candidat plausible, non
   démontré.
3. L'épisode du petit pont 3132 dépend de l'état de départ de la mesure ; son existence dans l'affichage continu
   n'est pas tranchée.
4. Échantillon de 3 graines pour les contacts perdus.

### Décision
En attente de décision de l'utilisateur. 6d-C n'est pas déclarée validée, l'étape 6 n'est pas terminée, aucune autre
étape n'est commencée.

## 6d-C — Dernière correction ciblée avant validation finale (en attente de décision)
Périmètre autorisé : A (feinte 2376/5785 #1, passement 2594/3584 #4, défauts de convergence sur ballon atteignable),
B (feinte 2374/4683 #1, défaut de synchronisation) et C (diagnostic des quatre convergences partielles 2383/578 #2,
2611/4911 #0, 2611/5221 #0, 2630/5778 #1). Moteur, contacts, physique, statistiques, décisions, seuils de mesure et
familles déjà validées : inchangés. Aucun déplacement du corps ni du ballon ; la fente supprimée par la piste D n'est
pas réintroduite.

Versions comparées, même moteur, mêmes graines (21, 22, 24), gestes appariés par identifiant et instant moteur :
* **avant** : `aedd8ed` (code du jeu identique à `0adb07e`, version mesurée au rapport précédent) ;
* **après** : `d6ff7b9` (version finale de cette correction) ;
* **référence « avant 6d-C »** (affichage `5ac3556`, reconstruite `c0872d3`) : pour le bilan des contacts seulement.

**À lire d'abord — portée réelle des corrections.** Les corrections A et B ne sont pas écrites pour trois gestes
(aucun test sur un identifiant) : chacune corrige une cause, et s'applique donc à toutes les touches de geste technique
qui ont la même cause. Sur les 141 contacts appariés des trois graines, **63 changent de plus de 5 mm** : 6 par A,
57 par B, tous en se rapprochant du ballon ; aucun ne s'éloigne. C'est plus large que « uniquement ce cas »
(consigne de B) : voir §2.4 et la décision.

### 1. Commits et modifications exactes
Code du jeu (`js/ui/animSync.js`, `js/ui/match3d.js`) ; numéros de version à chaque commit de code.

| Commit | Contenu |
|---|---|
| `f4ddde7` | A : portée réelle avant la jambe tendue ; B : cible au ballon affiché à l'image du contact ; outil `tools/bench/contact-case.cjs` |
| `1375f23` | B : à l'arrêt sur image (même instant redemandé), le pas d'affichage précédent est gardé |
| `a6d5091` | outil seulement : fenêtre de relevé paramétrable (`WIN`) de `contact-case.cjs` |
| `db0cdab` | A : pas contrôlé (réduit de moitié s'il n'améliore pas l'écart) dans la seule branche « portée réelle » — essai |
| `299d9f6` | A : articulation en butée retirée de l'itération — essai, sans effet mesurable (jamais déclenché), remplacé |
| `0b3f444` | A : genou fixé à la distance hanche ↔ cible, puis hanche seule — essai |
| `48925bc` | A : cible au point du ballon le plus proche de la hanche — essai |
| `d6ff7b9` | A : deux flexions du genou essayées, la plus proche de la cible gardée — **version finale** |
| `4b06c74` | outil seulement : `anim-shots.cjs`, reprise de la 2e mi-temps (captures) |
| `d4cc372` | outil seulement : `anim-shots.cjs`, 120 s d'historique des gestes pour les gestes techniques (comme `anim-probe`) |
| (ce commit) | rapport et données brutes (documentation seulement) |

Les essais intermédiaires (`db0cdab` à `48925bc`) sont conservés dans l'historique ; seule la version `d6ff7b9` est
mesurée en entier. Différence de code finale contre `aedd8ed` : 2 fichiers, +59 / −7 lignes.

**`js/ui/animSync.js` (B, synchronisation).**
* `sample()` : mémorise le pas d'affichage en temps moteur entre deux images (`stepD`, 0 si inconnu : premier appel,
  retour en arrière, saut de plus de 0,25 s ; pas précédent gardé si le même instant est redemandé).
* Touche d'un geste technique seulement (`SKILL6`) : sur **l'image la plus proche du contact du moteur** (écart à
  l'instant du contact dans ]−pas/2 ; +pas/2], une seule image), la cible de la jambe est le **ballon affiché à cette
  image** et le poids du contact vaut 1. Ailleurs et pour les autres familles, inchangé.

**`js/ui/match3d.js` (A, portée et calcul de jambe).**
* `applyIK`, touche d'un geste technique classée « hors de portée » : **portée réelle** = distance hanche ↔ bout du
  pied genou tendu (limite anatomique 0), avec la cheville de la pose courante. Si le ballon est à cette portée, il est
  visé comme un ballon atteignable (`reachFix`), au point du ballon le plus proche de la hanche (celui que mesure le
  test de portée). Sinon, la jambe tendue est inchangée.
* `ikLeg(…, safe)` : branche `safe` utilisée **seulement** pour ces touches (`reachFix`). Le genou est fixé dans ses
  limites à une flexion qui donne la distance hanche ↔ cible (recherche du maximum de la distance hanche ↔ pointe,
  puis dichotomie de chaque côté). Deux flexions conviennent en général ; chacune est suivie de l'orientation de la
  hanche (moindres carrés amortis, flexion et écartement, pas réduit de moitié s'il n'améliore pas l'écart, au plus
  8 itérations comme avant). La solution la plus proche de la cible est gardée.
* Limites articulaires, nombre d'itérations, pondération et calcul de jambe de tous les autres cas : **inchangés**
  (chemin non `safe` identique, vérifié par les familles validées, §5).

### 2. Résultats détaillés des trois corrections
Banc `tools/bench/contact-case.cjs` (rejeu identique aux sondes : départ t0 − 0,3 s, état frais, grille de 1/60 s) ;
les valeurs « avant » redonnent exactement celles des sondes. **df** : bout du pied ↔ surface du ballon affiché,
après l'anti-pénétration (le seuil de 3 cm et toutes les mesures sont inchangés). **e (cible)** : bout du pied ↔ cible
de la jambe avant l'anti-pénétration.

#### 2.1 Diagnostic corrigé (le rapport précédent se trompait sur A)
* **feinte 2376/5785 #1 et passement 2594/3584 #4 ne sont pas, d'abord, des défauts de convergence.** Le test de
  portée utilise une longueur de jambe mémorisée une fois (`_legLen`, 1,073 et 1,006 m), relevée avec la cheville de
  la pose de ce moment. Avec la cheville de la pose courante, la portée réelle est 1,140 et 1,115 m : le ballon
  (1,078 et 1,085 m) est atteignable, mais il est classé « hors de portée » et la jambe vise un point à 0,97 × 1,073
  et 0,97 × 1,006 m. L'écart restant (3,3 et 9,1 cm) vient de là ; les « 40 itérations » du rapport précédent
  atteignaient le ballon par hasard d'oscillation.
* Une fois la portée corrigée, **deux défauts du calcul de jambe** apparaissent près du genou tendu :
  * oscillation du pas borné entre deux poses (passement 2368/7069 : 2,8 cm avant → 8,7 cm avec la seule correction
    de portée, `f4ddde7`) ;
  * pour 3584 #4, avec la rotation propre de la hanche de l'animation (non modifiée), la flexion du genou choisie
    d'abord (genou plié à −0,80) ne permet pas d'orienter la jambe vers le ballon (blocage à 4,9 cm, `48925bc`). Un
    balayage exhaustif des poses permises (pas de 0,025 rad sur les trois articulations) trouve une pose à 0,3 cm,
    avec l'autre flexion (genou −0,375) : la distance hanche ↔ pointe passe par un maximum avant le genou tendu (pied
    incliné), donc deux flexions donnent la bonne distance. La version finale essaie les deux.
* **feinte 2374/4683 #1 est un défaut de synchronisation temporelle**, pas de solveur ni de cible spatiale fausse :
  le contact du moteur tombe entre deux images (8,3 ms avant l'image), le ballon file à 6,6 m/s. Sur l'image la plus
  proche, le ballon affiché est à 5,5 cm de sa position au contact (décalage de cible = vitesse × écart, exactement)
  et le poids du contact n'est que de 0,97. Le calcul de jambe atteint sa cible ; c'est la cible et le poids qui ne
  correspondent pas à l'image.

#### 2.2 Avant / après au contact

| Contact | df avant → après | Portée avant → après | Poids | Décalage de cible | e (cible) avant → après | Pose après (hanche x, z ; genou) | Limites |
|---|---|---|---|---|---|---|---|
| feinte 2376/5785 #1 (A) | **3,25 → −0,49 cm** | tendue → ok (portée réelle) | 0,998 → 1 | 0,7 → 0 cm | 3,84 → −2,24 cm | 0,80, 0,68 ; −0,67 | respectées (aucune en butée) |
| passement 2594/3584 #4 (A) | **9,11 → −0,24 cm** | tendue → ok (portée réelle) | 0,992 → 1 | 2,4 → 0 cm | 10,98 → −0,24 cm | 0,23, −0,88 ; **0** | genou à sa butée (tendu), hanche libre |
| feinte 2374/4683 #1 (B) | **5,06 → 1,00 cm** | ok → ok | 0,97 → 1 | 5,5 → 0 cm | 10,37 → 1,00 cm | 0,40, 1,52 ; −0,75 | respectées |

Convergence du calcul de jambe (écart à la cible avant chaque itération, en m) :
* 5785 #1 : avant, la jambe tendue atteint sa propre cible (0,878 → 0,001) mais cette cible n'est pas le ballon ;
  après, première flexion 0,864 → 0,022 (stable), seconde 0,959 → 0,057 : **première gardée**, convergée à 2,2 cm de
  la cible (toe 2,2 cm dans le ballon visé), ramenée à −0,49 cm par l'anti-pénétration existante.
* 3584 #4 : avant, cible tendue atteinte (0,002) à 9,1 cm du ballon ; après, première flexion bloquée à 0,049,
  seconde 1,021 → 0,002 : **seconde gardée** (genou tendu, pied sur le ballon).
* 4683 #1 : calcul de jambe général (non `safe`), 8 itérations, 1,173 → 0,055 puis 0,010 au final.

Pénétration (< −1 cm, classe inchangée) : aucune au contact pour les trois. Contact moteur : inchangé (mêmes
instants, même ballon, empreintes identiques) ; l'affichage n'invente aucun contact (contact à l'image la plus
proche du contact moteur seulement, à moins d'une demi-image).

Synchronisation : les trois contacts sont relevés sur l'image la plus proche du contact moteur (écarts −2,1 / −4,2 /
−8,3 ms, inchangés) ; après correction, la cible de cette image est le ballon affiché (décalage 0).

#### 2.3 Sauts et discontinuités autour des trois contacts (déplacement du bout du pied d'une image à l'autre)

| Contact | Image | Avant | Après |
|---|---|---|---|
| 5785 #1 | contact (−2 ms) | 0,126 m | 0,147 m |
| 5785 #1 | +31 ms | 0,500 m | 0,510 m |
| 3584 #4 | contact (−4 ms) | 0,144 m | 0,173 m |
| 3584 #4 | entrée dans la pose de touche (sonde, +0,633 s) | 0,53 m | 0,536 m (même épisode qu'avant `f4ddde7`) |
| 4683 #1 | −42 ms / −25 ms (préexistants) | 0,526 / 0,599 m | 0,526 / 0,599 m |
| 4683 #1 | contact (−8 ms) | 0,490 m | **0,558 m** (franchit 0,5 m) |
| 4683 #1 | +25 ms | 0,504 m | 0,504 m |

Le geste 4683 était déjà rapide (deux sauts > 0,5 m juste avant le contact) ; la correction de synchronisation porte
le pied sur le ballon à l'image du contact et franchit le seuil de 0,5 m à cette image : **régression de continuité
à signaler**.

Captures avant / après : §2.5.

#### 2.4 Effet des corrections sur les autres touches de geste technique
Sondes des gestes techniques (`SK=1 SPEED=20`, match entier, graines 21, 22, 24), avant contre après, 141 contacts
appariés (le passement 2261/7787, dernier geste de la graine 21, n'a pas été atteint par la sonde après, voir §4) :
* **63 contacts changent de plus de 5 mm, tous plus proches du ballon** ; 78 identiques ;
* **par A** (portée réelle) : 6 — feinte 2376/5785 #1, passement 2594/3584 #4, passement 2368/7069 #0 (2,8 → −0,5 cm),
  passement 2371/3899 #1 (8,0 → 5,7 cm), feinte 2368/7552 #0 (5,9 → −0,4 cm), jongle 2368/7812 #3 (6,6 → −0,4 cm) ;
* **par B** (synchronisation) : 57, dont 17 passent sous 3 cm (ex. talon 2373/744 : 5,0 → 0 cm ; passement 2267/6166 :
  8,8 → 0 cm ; crochet 2372/7459 : 7,4 → 0,1 cm ; jongle 2368/7812 #1 : 15,3 → 5,8 cm) ;
* **aucun contact ne repasse au-dessus de 3 cm** : le passement 2368/7069, dégradé par la première version (`f4ddde7`,
  2,8 → 8,7 cm), est à −0,5 cm dans la version finale.

A et B s'appliquent par règle (même cause), pas par geste. Restreindre B à 4683 seul demanderait un test sur un
identifiant de geste ; une restriction plus étroite mais générale reste possible (par exemple ne corriger que si le
décalage de cible dépasse une valeur), au choix de l'utilisateur (décision).

**Sauts > 0,5 m, sondes complètes** (images / gestes) : avant 99 / 44, après 105 / 45 (contact : 30 → 36 ; autres
phases inchangées). Détail des différences :
* **sauts de relâchement après le contact** (« entrée/sortie de pose de touche », poids qui retombe de 1 à 0,39 en une
  image) : ils existaient avant, à 0,50–0,62 m (poids 0,93 → 0,39). B porte le poids de l'image du contact à 1 au lieu
  de 0,93–0,99 ; l'amplitude augmente de 0 à 15 % (feinte 2377/3652 0,549 → 0,592 ; passement 2371/3899 0,596 →
  0,675 ; feinte 2368/7552 0,617 → 0,706 ; petit pont 2371/382 0,80 → 0,87 ; feinte 2374/4683 0,506 → 0,523), et
  **5 épisodes juste sous le seuil le franchissent** : petit pont 2371/4357 (0,57), feinte 2368/7552 #1 (0,54),
  jongle 2368/7812 ×3 (0,54–0,59, nouveau geste concerné). Un diminue (petit pont 2371/4357 à +0,367 s : 1,16 →
  0,94). La durée de relâchement (0,04 s) n'a pas été modifiée (paramètre général des touches) ;
* **talon 2373/6367** (graine 22, ballon hors de portée au contact, 1,50 m) : nouvel épisode de **1,74 m** une image
  après le contact. Sur cette image, le ballon entre dans la portée réelle et la branche `safe` calcule une pose
  correcte (jambe vers le ballon, 2 cm de sa cible ; pied à 0,30 m du ballon avec le poids 0,70 de cette image).
  Dans l'actuel, cette image restait sur la jambe tendue (pied à 1,47 m) ; avec la seule correction de portée
  (`1375f23`), le calcul général envoyait la hanche en butée arrière (−1,6) et éloignait le pied (1,89 m de sa cible).
  Les images voisines restent sur la jambe tendue, qui échoue en butée arrière
  (défaut du backlog, même mécanisme que le petit pont 2594/4887). Cette pose correcte, isolée, crée la discontinuité :
  **régression de continuité visible**, cause comprise, non corrigée (hors périmètre) ;
* les deux épisodes « avant le geste » du passement 2267/6166 relevés dans la première sonde après (`f4ddde7`)
  n'apparaissent ni dans les sondes suivantes ni au banc (images identiques avant / après) : variabilité de la sonde,
  pas un effet du code.

#### 2.5 Captures
`SEED=n SK=1 KEYS=pid:t0 OFFS=… node tools/bench/anim-shots.cjs <dossier> 1`, avant (`aedd8ed`) et après (`d6ff7b9`),
même instant moteur pour chaque paire, encadrant l'image du contact (instants depuis la décision du moteur) :
* feinte 2376/5785 #1 (graine 21, t0 4 447,573 s, contact à +0,302 s) : +267 / +300 / +317 ms ;
* passement 2594/3584 #4 (graine 22, t0 2 792,75 s, contact à +0,937 s) : +917 / +933 / +950 ms ;
* feinte 2374/4683 #1 (graine 24, t0 3 494,552 s, contact à +0,292 s) : +267 / +283 / +300 ms.

Planches (ligne du haut avant, ligne du bas après) et agrandissements : `donnees/6d-C-correction/captures/planches/`.

Constats :
* le corps du joueur est au même endroit avant et après sur les trois paires (tronc, bras, tête superposables) :
  aucun déplacement du corps, seule la jambe de touche change ;
* passement 3584 #4 : avant, genou fléchi, pied relevé derrière ; après, jambe tendue vers le bas, genou tendu
  (pose calculée, genou à 0) ;
* feinte 4683 #1 : poses très proches, pied de touche un peu plus bas après, à l'image du contact (+283 ms) ;
* **limite** : la caméra télé suit le joueur de près ; sur les trois paires, le ballon et le pied de touche sont hors
  du cadre ou sous le bandeau du bas. Les captures ne permettent pas de juger le contact à l'œil ; ce sont les
  mesures du banc (§2.2) qui font foi.

Les captures ont demandé deux corrections de l'outil (§8) : les gestes de 2e mi-temps n'étaient jamais atteints, et
un geste pouvait être retiré de l'historique avant d'être relevé. Les tentatives échouées sont conservées.

### 3. Les quatre convergences partielles — diagnostic individuel
Pour chaque contact : distance hanche ↔ surface du ballon au contact, portée réelle (genou tendu, cheville de la
pose), et **meilleure pose possible dans les limites anatomiques** trouvée par balayage exhaustif (pas de 0,04 rad
sur hanche x, hanche z, genou, puis 0,005 rad autour du meilleur point ; rotation propre de la hanche de l'animation
conservée). Banc sur la version finale (identique à l'avant pour ces quatre contacts, aucune des corrections ne s'y
applique).

| Contact | Hanche ↔ ballon | Portée réelle | Manque | Meilleure pose possible (df) | Jambe tendue actuelle (df) | Pose atteignable sous 3 cm ? |
|---|---|---|---|---|---|---|
| feinte 2383/578 #2 | 1,301 m | 1,168 m | 13,3 cm | 14,3 cm | 29,1 cm | **non** |
| jongle 2611/4911 #0 | 1,231 m | 1,143 m | 8,8 cm | 9,3 cm | 66,8 cm | **non** |
| petit pont 2611/5221 #0 | 1,310 m | 1,141 m | 16,9 cm | 17,1 cm | 25,0 cm | **non** |
| crochet 2630/5778 #1 | 1,120 m | 1,040 m | 8,0 cm | 9,6 cm | 36,7 cm | **non** |

Conclusion : **aucune pose atteignable n'existe** pour ces quatre contacts. Le contact visuel ne peut être rétabli
qu'en déplaçant le corps vers le ballon, ce qui est exclu (piste D). Aucune correction appliquée ; ils restent en
réserve comme **ballons hors de portée**. Les « 40 itérations » du rapport précédent (12 à 18,5 cm) mesuraient
l'écart à la cible tendue, pas au ballon.

Remarque, sans correction : la jambe tendue n'est pas toujours orientée au mieux vers le ballon (jusqu'à 57 cm de plus
que la meilleure pose pour 4911, où le genou reste fléchi à −1,81). Une meilleure orientation de la jambe tendue
réduirait l'écart sans rétablir le contact ; ce serait une modification du chemin « jambe tendue » (validé avec
6d-C, non autorisé ici), à décider séparément.

### 4. Bilan des contacts mis à jour
Seuil inchangé : pied à ≤ 3 cm de la surface du ballon au contact. Catégories exclusives (chaque contact dans une
seule). Référence « avant 6d-C » (`5ac3556`), état actuel `aedd8ed`, état final `d6ff7b9`.

| | Avant 6d-C | Actuel (`aedd8ed`) | Final (`d6ff7b9`) |
|---|---|---|---|
| contacts relevés | 144 | 144 | 141 + 3 au banc (voir ci-dessous) |
| pied à ≤ 3 cm | 101 | 81 | **102** |
| portée (141 appariés) | — | ok 106 · tendue 38 (144) | ok 112 · tendue 29 |
| pénétrations > 3 cm | 0 | 0 | 0 |

Passement 2261/7787 (3 contacts, dernier geste de la graine 21) : non atteint par la sonde finale ni par le banc
(fin de match avant le geste, comme au premier passage du rapport précédent). Sur la version actuelle, ses trois
contacts sont relevés sur une image exacte (écart 0, poids 1, cible = ballon affiché) et hors de portée réelle (portée
0,97–1,07 m pour 1,29–1,39 m) : ni A ni B ne s'y appliquent, valeurs reprises de l'actuel (82 / 43,6 / 36,9 cm).

**Contre la référence « avant 6d-C »** (101 − 18 + 19 = 102) :

| Catégorie | Nombre | Contacts |
|---|---|---|
| perdus — gain de réalisme, ballon hors de portée (ancien groupe A) | 11 | petit pont 2371/1357, crochet 2281/4919, petit pont 4331/5523, passement 2261/7787 #2, feinte 2598/1573, passement 2587/7440, feinte 2383/578 #1, crochet 2619/807 #1, petit pont 2371/4357, crochet 2630/5778 #0, passement 2618/7303 |
| perdus — atteignables non convergés, hors périmètre autorisé (ancien groupe A) | 2 | talon 4331/966 (3,5 cm), petit pont 2374/32 (14,9 cm) |
| perdus — hors de portée, réserve C (ancien B1) | 4 | 2383/578 #2, 2611/4911, 2611/5221, 2630/5778 #1 |
| perdus — hors de portée, hanche en butée arrière, backlog (ancien B2) | 1 | petit pont 2594/4887 #1 |
| **perdus, total** | **18** | |
| gagnés | 19 | 1 déjà gagné (roulette 2373/6269) ; 18 par cette correction : 2 par A (feinte 2368/7552 #0, jongle 2368/7812 #3), 16 par B |
| régressions (contact sous 3 cm dans l'actuel, au-dessus dans le final) | **0** | |
| atteignables non convergés dans le périmètre autorisé (A, B) | **0** | les trois contacts C sont rétablis |

Contre l'actuel : 21 contacts passent sous 3 cm (les 3 contacts C, rétablis, et les 18 gagnés ; 4 par A, 17 par B), aucun ne repasse au-dessus (81 → 102).

Remarques :
* talon 4331/966 et petit pont 2374/32 sont classés « ok » (pas « hors de portée ») : le ballon est à portée, le
  calcul de jambe général ne l'atteint pas. Ils ne font pas partie des deux cas autorisés et le calcul général n'a pas
  été modifié ;
* « gagnés » compte des contacts au-dessus de 3 cm dans la référence avant 6d-C ; une partie était déjà proche du
  seuil (3,1 à 11 cm).

### 5. Non-régression
**Familles déjà validées** (conduite, passe, contrôle, frappe / passe levée / centre / dégagement / remise en jeu,
subi, contrôle aérien, tête) : sonde des contacts 6b, modèle simplifié imposé, graine 21, match entier, actuel contre
final, appariée par geste :

Couverture : 5 980 gestes relevés dans la passe finale contre 6 435 dans l'actuelle (la sonde s'arrête selon
l'horloge) ; comparaison sur les gestes communs. Colonnes « actuel / final ».

| Famille | Communs | Identiques | Écart > 5 mm (vers le ballon / s'éloignant) | Pénétration > 3 cm (actuel / final) | Médiane au contact | ≤ 3 cm |
|---|---|---|---|---|---|---|
| touche de conduite | 4134 | 4130 | 1 (1 / 0) | 0 / 0 | 0,1 / 0,1 cm | 94,3 / 94,3 % |
| contrôle | 860 | 860 | 0 (0 / 0) | 27 / 27 | 1,9 / 1,9 cm | 67,9 / 67,9 % |
| passe | 488 | 488 | 0 (0 / 0) | 0 / 0 | −0,4 / −0,4 cm | 97,3 / 97,3 % |
| frappe, passe levée, centre, dégagement, remise en jeu | 196 | 196 | 0 (0 / 0) | 2 / 2 | −0,4 / −0,4 cm | 87,8 / 87,8 % |
| tête | 67 | 56 | 0 (0 / 0) | 0 / 0 | −0,4 / −0,4 cm | 86,6 / 86,6 % |
| contrôle aérien | 98 | 64 | 4 (1 / 3) | 1 / 1 | −0,4 / −0,4 cm | 86,7 / 86,7 % |
| subi | 31 | 31 | 0 (0 / 0) | 2 / 2 | 5,2 / 5,2 cm | 32,3 / 32,3 % |
| passe levée (sans armé) | 3 | 3 | 0 (0 / 0) | 0 / 0 | 6,0 / 6,0 cm | 33,3 / 33,3 % |
| centre (sans armé) | 2 | 2 | 0 (0 / 0) | 0 / 0 | 2,6 / 2,6 cm | 50,0 / 50,0 % |

Total : 5 879 contacts communs, 5 830 identiques, **5 écarts > 5 mm** (2 vers le ballon, 3 s'éloignant, tous en
contrôle aérien ou touche de conduite) ; aucun indicateur agrégé ne change. Même mesure sur `1375f23` : 6 écarts.

Le chemin de ces familles n'est pas modifié (branches `stretch` / `reachFix` / `safe` / synchronisation réservées aux
touches de geste technique) ; les écarts restent sous la variabilité du même code mesurée au rapport précédent
(11 écarts > 5 mm sur 6 215 contacts).

**Gardien, tacle, touche** (sondes GK / TK / TH, graine 21, une passe de chaque côté, sur `1375f23` : même chemin pour
ces familles que la version finale) : agrégats identiques ou dans le bruit de la sonde (modèle d'affichage non imposé
pour ces sondes ; couverture variable d'une passe à l'autre) :
* gardien : 31 gestes, mêmes issues (19 contacts, 10 sans contact, 2 interrompus), médiane au contact −0,2 cm des
  deux côtés ; pénétrations des mains < −3 cm : 3 → 2 ;
* tacle : 116 / 113 gestes, médiane 0,3 cm des deux côtés, contacts > 3 cm 13 → 12, pénétration < −3 cm 1 → 0 ;
* touche : 32 / 29 gestes relevés ; 2 gestes sans issue (`outcome` nul) dans la passe après : l'issue est écrite par
  le moteur à la fin du geste, la sonde l'a relevée avant (dépend de l'horloge de la sonde, pas de l'affichage).

### 6. Tests, empreintes, performances (version finale `d6ff7b9`)
* Empreintes : `determinism.mjs` 112bd1dc (graine 5), 2a6d7bc9 (104), 8b411e7e (300), deux passages identiques à
  chaque fois et `withDiag` identique ; `fast-fingerprint.mjs 40` b47d8708. **Toutes inchangées, moteur
  déterministe.**
* Tests unitaires (`npm test`, 135 tests) : **2 passes, 135 / 135 chacune** (passe 1 de 16 h 15 à 16 h 41, sous la
  charge des sondes, ≈ 10, sans en-tête ; passe 2 de 21 h 14 à 21 h 24, charge ≈ 3). Passes intermédiaires conservées :
  `f4ddde7` 135 / 135, `1375f23` 135 / 135.
* Interface (`npm run test:ui`) : **2 passes réussies, 13 / 13 étapes chacune** (charge 3,7 puis 1,0). La passe 1
  n'a pas de ligne de fin (le script qui l'avait lancée a été arrêté pendant qu'elle tournait ; sortie complète,
  « Tous les tests d'interface sont passés »).
* Match en ligne (`tests/duel.e2e.cjs`) : **réussi** (partie à deux, rendez-vous, résultat enregistré, transfert
  négocié, discussion entre managers).
* Performances : même protocole que le rapport précédent (`render-cost.cjs`, ordre ABBA, graine = numéro du tour,
  3 paires de fenêtres direct / contrat de 15 s par passage, processeur émulé ×1 et ×4), **6 tours appariés** actuel
  (`aedd8ed`) contre final (`d6ff7b9`), machine sans autre mesure (charge médiane 1,4–1,8). Les niveaux absolus
  diffèrent du rapport précédent (autre état de la machine : ≈ 105 ms par image à ×1 contre ≈ 134 ms), seule la
  comparaison appariée compte. Écart apparié final − actuel, médiane [IC 95 % bootstrap], en ms :

  | Processeur | Mode | Moyenne des images | Médiane des images | p95 | Tours final plus lent (moyenne) |
  |---|---|---|---|---|---|
  | ×1 | direct | +0,55 [−5,67 ; +6,71] | +1,90 [−2,65 ; +6,50] | −7,55 [−27,40 ; +15,15] | 3 / 6 |
  | ×1 | contrat | +0,37 [−6,26 ; +6,53] | −1,90 [−10,05 ; +4,05] | +2,70 [−26,50 ; +47,95] | 3 / 6 |
  | ×4 | direct | −8,47 [−26,12 ; +7,38] | −6,00 [−25,70 ; +14,40] | −24,25 [−58,10 ; +22,05] | 2 / 6 |
  | ×4 | contrat | +4,92 [−21,47 ; +12,76] | −0,10 [−20,75 ; +13,00] | +27,45 [−33,75 ; +62,60] | 4 / 6 |

  Aucun écart distinguable du bruit (tests du signe p ≥ 0,69). Le p95 du mode contrat à ×4 (+27 ms, 4 tours sur 6)
  va dans le sens de la réserve du rapport précédent, mais son intervalle est très large ; 6 tours ne permettent ni de
  le confirmer ni de l'exclure. Coût attendu du code ajouté : B ajoute une soustraction par image ; la branche `safe`
  ne tourne que sur les images d'une touche de geste technique dont le ballon est à la portée réelle (quelques images
  par match, moins de 0,1 % des images), avec au plus deux calculs de jambe de 8 itérations. Elle ne peut pas peser
  sur la moyenne ni sur le p95. Données brutes : `perf/`.

### 7. Réserves restantes
1. **Portée de B plus large que demandé** : 57 touches de geste technique changent (toutes plus proches, 17 passent
   sous 3 cm), pas seulement 4683.
2. **Portée de A plus large que les deux cas** : 6 contacts au contact, plus des images hors contact où le ballon
   entre dans la portée réelle (talon 2373/6367).
3. **Régressions de continuité** :
   * sauts de relâchement préexistants amplifiés par le poids 1 à l'image du contact, 5 épisodes passent au-dessus de
     0,5 m (et feinte 2374/4683 à l'image du contact : 0,49 → 0,56 m) ;
   * talon 2373/6367 : discontinuité de 1,74 m sur une image (pose correcte isolée entre deux poses en butée arrière).
4. Feinte 2376/5785 #1 et passement 2368/7069 : pied à 2,2 cm dans le ballon visé avant l'anti-pénétration, −0,5 cm
   après (classe crédible, l'anti-pénétration existante le corrige).
5. Passement 2594/3584 #4 : pose finale genou tendu (butée 0), anatomiquement permise.
6. Quatre convergences partielles : ballons hors de portée, aucune pose atteignable ; jambe tendue mal orientée
   (remarque §3).
7. Backlog inchangé : petit pont 2594/4887 (hanche en butée arrière), cinq épisodes de sauts, passements arrêtés avant
   convergence hors des deux cas, ballons hors de portée ; talon 4331/966 et petit pont 2374/32 (atteignables, calcul
   général, hors périmètre).
8. Passement 2261/7787 non remesuré sur la version finale (fin de match avant le geste) ; inchangé par construction.
9. Échantillon de 3 graines.

### 8. Données brutes
Dossier `docs/moteur-match/donnees/6d-C-correction/` :
* `banc-contacts/` : sorties JSON et texte du banc `contact-case.cjs` (une image par ligne : écart, saut, poids, portée,
  cible, poses avant / après le calcul de jambe et l'anti-pénétration, trace des itérations) :
  * `cc1-f4ddde7` (avant / première version), `cc2` à `cc6` (essais intermédiaires), `cc7-final` (version finale, les
    10 contacts) ; `cc8-7787` (passement 2261/7787, actuel ; final : fin de match avant le geste) ;
    `cc9-talon6367` (talon 2373/6367, trois versions) ; `jw-graine22-reception7552` (contrôle hors périmètre,
    identique avant / après) ;
  * `balayage/` : balayages exhaustifs des poses permises (passement 3584 #4 ; quatre convergences partielles) et les
    modifications de banc qui les produisent (jamais commitées) ;
* `sondes-sk/` : sondes des gestes techniques `Fix` (`f4ddde7`), `Fin` (`1375f23`), `Fin2` (`d6ff7b9`, finale), graines
  21, 22, 24, JSON compressés et sorties texte (l'avant `aedd8ed` et la référence sont dans `6d-C-verif/sondes-sk/`) ;
* `familles/` : sondes 6b (modèle simplifié imposé) `Cur`, `Fix`, `Fin2` et sondes gardien / tacle / touche `Cur`, `Fix`,
  graine 21 ;
* `analyse/` : comparaisons appariées (`comp_*`), bilan des contacts, tableau avant / après du banc, différences de
  sauts, tableaux des familles ;
* `scripts/` : scripts de campagne et d'analyse (`comp.js`, `epsdiff.js`, `bilan.py`, `cctab.py`, `fam6b.py`,
  `famagg.py`, `famcmp.py`, `sk-run.sh`, `fam-run.sh`, `captures.sh`, `non-regression.sh`, `perf.sh`, `perfan.js`,
  `campagne.sh`) ;
* `empreintes/`, `tests-unitaires/` (passes finales et intermédiaires), `interface/` (deux passes et match en ligne),
  `perf/` (tours bruts et analyse), `captures/` (planches avant / après, images d'origine, journaux, y compris les
  tentatives échouées).

Paramètres : banc `SEED=n CC="gid:k,…" [WIN=s] JSON=f node tools/bench/contact-case.cjs` ; sondes
`SEED=n SK=1 SPEED=20 node tools/bench/anim-probe.cjs 6000` ; familles `LOD=simple|GK=1|TK=1|TH=1 SEED=21 SPEED=20` ;
captures `SEED=n SK=1 KEYS=pid:t0 OFFS=… node tools/bench/anim-shots.cjs <dossier> 1`.

Outil modifié pendant cette correction : `tools/bench/anim-shots.cjs`, outil seulement :
* `4b06c74` : reprise de la 2e mi-temps (les captures de gestes de 2e mi-temps n'aboutissaient jamais : match arrêté
  à la mi-temps) ;
* `d4cc372` : 120 s d'historique des gestes en mode gestes techniques, comme la sonde (sans cela, le moteur ne garde
  que ses derniers gestes et l'outil pouvait relever le geste trop tard : capture « avant » de la graine 21 manquée
  deux fois). Sans effet sur le match : les mêmes gestes, aux mêmes instants, ont été trouvés avec et sans ce réglage.

### Décision
En attente de décision de l'utilisateur. 6d-C n'est pas déclarée validée, l'étape 6 n'est pas terminée. Options
possibles pour les réserves 1 à 3, sans rien appliquer :
* garder A et B tels quels (cause corrigée partout) ;
* restreindre B (par exemple aux images où le décalage de cible dépasse une valeur, ou garder le poids du moteur et ne
  corriger que la cible) ;
* traiter séparément les sauts de relâchement (durée de relâchement des touches) et la butée arrière de la jambe
  tendue (backlog).

## 6d-C — Dernière sous-étape : continuité du contact et butée arrière (en attente de décision)
Périmètre autorisé : (1) continuité du poids de contact autour de l'image du contact du moteur (piste B) ; (2) butée arrière
de la hanche (talon 2373/6367 et cas équivalents démontrés). Conservés : la piste A (portée, choix de flexion) et le principe
de B (poids 1 sur l'image du contact). Moteur, physique, contacts, décisions, statistiques et seuils de mesure : inchangés.

Versions comparées, mêmes graines (21, 22, 24), mêmes gestes, mêmes instants du moteur :
* **avant** : `d6ff7b9` (code du jeu du rapport précédent) ; **après** : `d7c5039`.
* Les fenêtres de tous les gestes techniques de chaque match ont été gardées en mémoire dans la page, puis rejouées avec les
  deux versions du code : l'avant redonne exactement les sondes du rapport précédent (aucun épisode de saut différent).

### 1. Commits et modifications exactes
| Commit | Contenu |
|---|---|
| `d7c5039` | code du jeu : continuité du contact et butée arrière (`js/ui/animSync.js`, `js/ui/match3d.js`), numéros de version |
| `94023c3`, `389f9ac`, (ce commit) | rapport et données brutes (documentation seulement) |

Toutes les modifications ne concernent que les touches de geste technique.

**Continuité du contact**
* Montée et relâchement du poids sur **0,11 s** (avant : 0,08 s et 0,04 s). Le poids vaut toujours 1 sur l'image du contact.
* **Relâchement depuis la pose du contact** : après l'image du contact, la jambe part de la pose affichée à cette image et
  revient à l'animation avec le poids. Avant, elle était recalculée à chaque image vers un point de contact déjà dépassé, et la
  solution pouvait changer d'une image à l'autre.
* **Deux contacts rapprochés** : le contact affiché est le plus proche de l'image. Avant, le premier restait jusqu'au bout de sa
  fenêtre ; le poids du second apparaissait d'un coup (0 → 0,93, passement 3584) ou son contact n'était jamais affiché
  (petit pont 382 #1).
* **Pas de faux contact** : le relâchement étant plus long, le pied est aussi tenu à 3 cm du ballon quand le geste se termine
  pendant le relâchement (jusqu'à 0,09 s du contact) ; la correction anti-pénétration y est bornée comme pendant le geste.

**Butée arrière**
* Les nouveaux départs du calcul (piste E, déjà en place pour roulette et crochet) servent maintenant à tous les gestes
  techniques.
* Ils se déclenchent aussi quand la hanche est partie vers l'arrière (plus de 0,1 rad), genou tendu, sans atteindre la cible,
  même si les 8 itérations s'arrêtent avant la butée. Limites, itérations et calcul général inchangés.

Essayé et **rejeté** : repartir de la solution de l'image précédente. Cela modifiait deux des quatre contacts réservés (jongle
4911, crochet 5778 #1) et dégradait le petit pont 32.

### 2. Les cinq épisodes de saut
Déplacement du bout du pied d'une image à l'autre (corps déduit), à 60 images/s, dans la fenêtre du contact. « Durée » : temps
passé au-dessus de 0,5 m par image. « Instant » : par rapport au contact du moteur.

| Épisode | Amplitude max. avant → après | Durée avant → après | Instant du max. avant → après | Après le contact, avant → après | Pied–ballon au contact |
|---|---|---|---|---|---|
| petit pont 2371/4357 #0 | 0,611 → **0,281 m** | 17 → 0 ms | +23 → +6 ms | 0,611 → 0,180 m | 14,27 → 14,27 cm (hors de portée) |
| feinte 2368/7552 #1 | 0,632 → **0,378 m** | 33 → 0 ms | +23 → −44 ms | 0,632 → 0,078 m | 0,53 → 0,53 cm |
| jongle 2368/7812 #0 | 0,632 → **0,378 m** | 17 → 0 ms | +23 → −60 ms | 0,632 → 0,124 m | 0,10 → 0,10 cm |
| jongle 2368/7812 #2 | 0,633 → **0,308 m** | 17 → 0 ms | +23 → −60 ms | 0,633 → 0,088 m | 0,12 → 0,12 cm |
| jongle 2368/7812 #3 | 0,676 → **0,321 m** | 17 → 0 ms | +23 → −60 ms | 0,676 → 0,102 m | −0,40 → −0,40 cm |

La pose de l'image du contact est la même avant et après. Le relâchement dure 90 ms au lieu de 23 ms. La sonde du rapport
précédent (cheville, genou, hanche, mains, tête, buste, sans le bout du pied) donnait 0,54 à 0,59 m pour ces épisodes ; elle n'en
relève plus aucun.

### 3. Feinte 2374/4683
| Contact | Amplitude max. avant → après | Instant du max. | Après le contact | Pied–ballon au contact |
|---|---|---|---|---|
| #0 | 0,574 → 0,278 m | +19 → −98 ms | 0,574 → 0,223 m | 21,5 → 21,5 cm (hors de portée) |
| **#1 (correction B)** | 0,504 → **0,382 m** | −25 → −42 ms | 0,406 → 0,068 m | **1,00 → 1,00 cm** |
| #2 | 0,537 → 0,368 m | +31 → +15 ms | 0,537 → 0,368 m | 0,09 → 0,09 cm |

**Précision au contact conservée** : 1,00 cm, poids 1, même pose. Avec la mesure du rapport précédent (déplacement du corps
compris), le saut à l'image du contact du #1, passé de 0,49 à 0,56 m, est maintenant de **0,39 m** ; le maximum sur tout le geste
passe de 0,66 à 0,49 m.

### 4. Talon 2373/6367
**Diagnostic.** Au contact, le ballon est à 1,09 m de la hanche. La jambe de l'animation est presque tendue (genou −0,05). Pour
allonger la jambe vers sa cible, le calcul demande de tendre encore le genou, déjà à sa limite (0) : le genou se bloque,
seule la hanche peut encore bouger et elle part vers l'arrière jusqu'à la butée (−1,6). Le pied finit à 1,50 m du ballon. Une
pose valable existe pourtant, cuisse vers l'avant ; le calcul ne peut pas y arriver depuis ce départ. L'image isolée où le
ballon entrait dans la portée réelle utilisait l'autre branche du calcul, juste, d'où le saut de 1,74 m (1,90 m au bout du pied).

**Résultat.**

| | Avant | Après |
|---|---|---|
| Amplitude max. (bout du pied) | 1,903 m | **0,237 m** |
| Images au-dessus de 0,5 m | 2 | 0 |
| Pose au contact (hanche avant-arrière ; genou) | −1,60 (butée) ; 0 | **1,20 ; −0,15** |
| Pied–ballon au contact | 150,0 cm | **7,7 cm** |

Le ballon reste **hors de portée** de la jambe tendue du jeu : le pied ne le touche pas et aucun contact n'est inventé. Le corps
n'est pas déplacé.

### 5. Autres cas de butée arrière
Même cause démontrée sur ces gestes (genou tendu, hanche partie en arrière, pied loin de sa cible) :

| Geste | Images bloquées avant → après | Saut max. au contact avant → après | Pied–ballon au contact avant → après |
|---|---|---|---|
| petit pont 2594/4887 | 5 → 2 (hanche −1,60 → −0,24) | 1,273 → < 0,5 m | #1 : 99,1 → 16,6 cm (hors de portée) |
| petit pont 2371/382 | 4 → 0 | 1,034 → < 0,5 m | #1 : 44,9 → 0,0 cm ; #2 : 43,3 → 0,0 cm |
| petit pont 2373/488 | 6 → 0 | 0,853 → < 0,5 m | 89,4 → 0,1 cm |
| petit pont 2371/4357 | 5 → 0 | 0,944 → < 0,5 m | #1 : 73,2 → 0,0 cm |
| petit pont 2371/1357 | 2 → 0 | 1,512 → < 0,5 m | 34,1 → 34,1 cm (hors de portée) |
| talon 4331/966 | 2 → 0 | 1,099 → < 0,5 m | 3,5 → 3,5 cm |
| petit pont 2373/350 | 1 → 0 | < 0,5 m | −0,1 → −0,1 cm |

Images encore signalées par ce critère, sans saut au-dessus de 0,5 m : passement 3584 (3 → 6), feinte 4102 (2 → 1), petit pont
1452 (0 → 1), feinte 1533 (1 → 1), crochet 5778 (3 → 1). Aucune n'atteint la butée. L'augmentation sur 3584 et 1452 vient de la
montée plus longue du poids, qui couvre plus d'images.

**Aucune nouvelle discontinuité** : à 60 images/s, quatre décalages de l'image par rapport au geste testés, aucun saut nouveau
ni amplifié au-dessus de 0,5 m sur les 94 gestes. À 30 images/s : aucun non plus.

### 6. Bilan des contacts et de leur précision
Seuil inchangé (pied à ≤ 3 cm du ballon), 141 contacts appariés.

| | Avant 6d-C | Avant cette sous-étape | Après |
|---|---|---|---|
| Contacts à ≤ 3 cm | 101 (144 relevés) | 102 | **106** |
| Portée atteignable / jambe tendue | — | 112 / 29 | 112 / 29 |
| Pénétrations > 3 cm | 0 | 0 | 0 |
| Faux contacts (images / gestes) | 30 / 9 | 30 / 9 | 29 / 8 |
| Images au-dessus de 0,5 m, **contact** | 45 | 36 | **0** |
| Images au-dessus de 0,5 m, autres phases | 81 | 69 | 69 (inchangées) |

**Améliorations de contact** : 4 contacts passent sous 3 cm (382 #1 et #2, 488, 4357 #1), tous dus à la butée arrière ou au choix
du contact le plus proche. 4 autres se rapprochent sans être rétablis (6367, 4887 #1, crochet 5778 #0 : 19,9 → 16,8 cm,
petit pont 32 : 14,9 → 11,1 cm, ce dernier sur l'image voisine du contact seulement).

**Améliorations de continuité** : 36 images de saut supprimées sur 17 gestes.

**Dégradations** :
* aucun contact ne repasse au-dessus de 3 cm, et sur l'image exacte du contact aucun ne s'éloigne à 60 images/s ;
* feinte 2594/7089 #1 : la sonde passe de 58,3 à 109,0 cm. Le ballon est hors de portée (1,54 m) et l'image du contact est la même
  avant et après (109,0 cm) ; la sonde retenait l'image suivante, à égale distance du contact, où la jambe sautait de 0,6 m vers une
  autre pose. Ce saut a disparu, et cette image reste donc sur la pose du contact.

Contre la référence d'avant 6d-C : 17 perdus, 23 gagnés parmi les contacts appariés (17 et 19 avant cette sous-étape).

**Quatre convergences partielles** : distances au contact inchangées (578 #2 : 29,1 cm ; 4911 #0 : 66,8 cm ; 5221 : 25,0 cm ;
5778 #1 : 36,7 cm).

**Corps, ballon, limites** : écart de position du corps et du ballon entre les deux versions **exactement 0** sur toutes les
images ; aucune limite anatomique dépassée par le calcul de jambe.

### 7. Non-régression
**Même match, mêmes instants, même page.** Graine 21, match entier (269 relevés, sans trou), modèle simplifié : à chaque relevé, les
gestes sont rejoués avec l'ancien code, le nouveau, puis encore l'ancien. La troisième passe donne le bruit propre de la sonde.

| Famille | Gestes | Écart max. au contact ancien / nouveau | Bruit (ancien / ancien) | ≤ 3 cm avant / après | Pénétration > 3 cm avant / après |
|---|---|---|---|---|---|
| conduite | 3 924 | **0** | 0 | 3 706 / 3 706 | 0 / 0 |
| passe | 462 | **0** | 0 | 449 / 449 | 0 / 0 |
| contrôle | 831 | **0** | 0 | 565 / 565 | 27 / 27 |
| frappe, passe levée, centre, dégagement, remise en jeu | 188 | **0** | 0 | 163 / 163 | 2 / 2 |
| subi | 30 | **0** | 0 | 12 / 12 | 2 / 2 |
| tête | 93 | 0,1 cm | 0,1 cm | 52 / 52 | 0 / 0 |
| contrôle aérien et saut | 100 | 0,5 cm | 1,1 cm | 85 / 85 | 1 / 1 |
| gardien | 27 | 0,1 cm | 0,6 cm | 10 / 10 | 0 / 0 |
| tacle | 103 | 0,1 cm | 0,1 cm | 34 / 34 | 0 / 0 |
| touche (mains ↔ ballon au lâcher) | 29 | 1,6 cm | 3,5 cm | 23 / 23 | 0 / 0 |

**Aucune régression** : aucun écart ne dépasse le bruit de la sonde. Cinq touches de conduite ont un journal d'anti-pénétration différent
hors du contact ; leur distance au contact est identique. Témoin : sur les gestes techniques, le même banc voit bien
les différences attendues.

**Pourquoi ce banc.** Les sondes habituelles, une passe par version, donnaient des agrégats stables mais 20 écarts de plus de 5 mm sur
5 209 contacts, plus que la référence de bruit (11 sur 6 215). La comparaison dans la même page montre qu'ils viennent de la sonde et
non du code. Ces sondes sont aussi archivées (`familles/`).

**Sondes indépendantes des gestes techniques** (`anim-probe` sur `d7c5039`, trois matchs entiers) : 94 gestes, **aucun saut au
contact**. 92 gestes identiques au rejeu ; 2 diffèrent dans la graine 21 (6166 : 0 → 1,6 cm ; 7684 : un saut avant le geste en
moins), deux gestes dont la variabilité était déjà signalée au rapport précédent.

### 8. Tests, empreintes, performances (version `d7c5039`)
* **Empreintes** : 112bd1dc (graine 5), 2a6d7bc9 (104), 8b411e7e (300), moteur rapide b47d8708. **Toutes inchangées, moteur
  déterministe.**
* **Tests unitaires** : 1 passe complète, **135 / 135**.
* **Interface** : 2 passages, 13 / 13 étapes chacun.
* **Match en ligne** (`tests/duel.e2e.cjs`) : réussi.
* **Performances** : les tours direct / contrat à ×1 et ×4 n'ont pas été refaits, car le code ne tourne que sur les touches de geste
  technique. Coût mesuré du calcul concerné, avant → après : 0,089 → 0,107, 0,105 → 0,137 et 0,115 → 0,133 ms par image (graines
  21, 22, 24), sur 547 à 684 images par match, soit 12 à 18 ms de plus sur un match entier. C'est trop peu pour être visible sur des
  images d'environ 100 ms.

### 9. Réserves restantes
1. **Autres phases** : 69 images de saut restent hors du contact (avant le geste, fin, récupération). Elles viennent
   d'autres familles d'animation ou de la reprise de la course, hors périmètre.
2. **Ballons hors de portée** : les quatre convergences partielles, 6367, 4887 #1 et les autres ballons hors de portée restent sans
   contact visuel. La jambe tendue peut encore être mal orientée (feinte 7089, crochet 807).
3. **Atteignables non convergés, hors périmètre** : talon 966 (3,5 cm) et petit pont 32 (11,1 cm).
4. **Autres cadences et autres décalages de l'image** (30, 60 et 120 images/s). Sur l'image exacte du contact, un seul contact
   s'éloigne : passement 3584 #4 à 120 images/s, −0,3 → 2,0 cm (toujours sous 3 cm). Autres écarts relevés :
   * sur l'image voisine du contact : petit pont 5221 (un des quatre cas réservés, 17,8 → 21,0 cm), passement 3584 #4
     (3,1 → 4,2 cm), feinte 1533 (71,8 → 96,6 cm), crochet 807 #1 (40,4 → 43,5 cm) ;
   * une pénétration de 3,1 cm avant le contact (passement 6166) à 30 images/s ;
   * à 120 images/s, trois images nouvelles au-dessus du seuil équivalent (0,25 m) : 0,26 à 0,32 m.
   À chaque cadence, le total des contacts à ≤ 3 cm augmente et celui des sauts baisse.
5. Échantillon de 3 graines. Aucune capture : la caméra télé cadre mal le pied et le ballon (rapport précédent).

### 10. Données brutes
`docs/moteur-match/donnees/6d-C-continuite/` : `traces/` (toutes les images de tous les gestes, avant et après), `sondes-sk/`,
`analyse/` (épisodes, bilan, cadences, régressions, images du contact, coût), `familles/`, `tests/`, `scripts/` (dont les
modifications d'outil jamais commitées dans le code).

### Décision
En attente de décision de l'utilisateur. 6d-C n'est pas déclarée validée, l'étape 6 n'est pas terminée, aucune autre étape n'est
commencée.

## 6d-C — Vérification des cadences d'affichage et des performances (en attente de décision)
Vérification seulement : **aucun code du jeu modifié**. Versions comparées : **ancien** `d6ff7b9`, **nouveau** `d7c5039`.

### 1. Méthode
* Les trois matchs (graines 21, 22, 24 ; 94 gestes techniques, 141 contacts) ont été **rejoués entièrement** après redémarrage de la
  machine. Le rejeu redonne **exactement** les traces archivées, pour les deux versions : 60 images/s, et 30 et 120 images/s aux
  décalages déjà étudiés. Toutes les anomalies signalées sont donc reproductibles.
* **Mêmes instants du moteur à toutes les cadences** : grille au pas de 1/240 s, soit 8 décalages à 30 images/s, 4 à 60, 2 à 120.
  Elle est décalée de 0,4 ms : une image tombant pile sur un pas du moteur dépend sinon d'un arrondi d'environ 10⁻¹³ s.
* **Balayage serré** (pas 1/960 s) : 32 décalages à 30 images/s, 16 à 60, pour mesurer la fréquence des cas rares.
* **Limite continue** : 240, 480 et 960 images/s. Quand le pas diminue, un mouvement rapide mais continu donne des écarts par image
  qui tendent vers 0 ; une vraie discontinuité garde son amplitude. C'est ce qui départage échantillonnage et saut réel.
* Seuils inchangés : contact ≤ 3 cm, pénétration > 3 cm, saut > 0,5 m par image à 60 images/s (1 m à 30, 0,25 m à 120).
  Un « saut » est le déplacement du bout du pied d'une image à l'autre, déplacement du corps déduit.

### 2. Résultats à 30, 60 et 120 images/s
Moyennes par décalage, ancien → nouveau :

| Cadence | Contacts ≤ 3 cm (sur 141) | Images de saut au contact | Pénétrations > 3 cm (grille) |
|---|---|---|---|
| 30 | 100,6 → **104,0** | 8,9 → **0** | 0 → **2** (crochet 1269) |
| 60 | 100,2 → **103,5** | 36,0 → **0,5** | 0 → 0 |
| 120 | 102,0 → **105,5** | 85,0 → **5,0** | 0 → 0 |

Balayage serré (chaque geste à chaque décalage) :

| | 30 images/s (3 008 essais) | 60 images/s (1 504 essais) |
|---|---|---|
| Essais avec un saut au contact au-dessus du seuil | 192 → **1** | 334 → **10** |
| Images avec pénétration > 3 cm | 0 → **3** | 0 → **1** |

* Les 10 essais à 60 images/s viennent de la feinte 7089 (8) et du crochet 807 (2) ; l'ancien code y saute autant ou plus.
* **Limite continue, 94 gestes à 480 images/s, phase de contact** : sauts ≥ 0,5 m : 10 → **0** ; ≥ 0,25 m : 22 → 10 ; ≥ 0,1 m :
  186 → 150. Autres phases inchangées.

**Le gain se confirme à toutes les cadences, mais les corrections ont aussi créé des défauts rares**, absents du rapport
précédent : voir §4, §5 et §6.

### 3. Petit pont 5221 (graine 24, joueur 2611, contact au temps moteur 3945,7083)
* **Contact synchronisé** : l'image du contact est la même avant et après, avec la même distance, à tous les décalages. À 60 images/s
  dans le cas signalé, elle tombe 8,3 ms avant le contact du moteur : 35,4 cm dans les deux versions (ballon hors de convergence, cas réservé).
* **C'est l'image suivante** (8,3 ms après le contact) qui passe de 17,8 à 21,0 cm. L'ancien code y recalculait la jambe vers un point
  déjà dépassé ; le nouveau garde presque la pose du contact (poids 0,98).
* **Selon la cadence**, distance sur l'image suivante, ancien → nouveau :

| | Résultat |
|---|---|
| 30 images/s | 8 décalages sur 8 plus proches (exemple : 48,9 → 18,5 cm) |
| 60 images/s | 3 sur 4 plus proches (27,4 → 11,0 ; 38,3 → 8,6 ; 20,5 → 15,5) ; 1 plus loin (17,7 → 20,5) |
| 120 images/s | 17,9 → 16,9 et 20,5 → 21,9 |

* **Aucune discontinuité** : le plus grand déplacement par image baisse à 30 (0,55–0,74 → 0,41–0,45 m), 60 (0,33–0,40 →
  0,22–0,23 m) et 120 images/s (0,20–0,22 → 0,12 m). Il tend vers 0 au pas fin (0,029 → 0,015 m à 960).
* **En lecture normale** : 3 cm d'écart, une image (17 ms), pied déjà à 20 cm du ballon, sans saut. Conclusion tirée des mesures ; aucune
  capture n'a été faite. L'écart vient donc du décalage de l'image par rapport au contact et de la pose tenue, pas d'un défaut de synchronisation.

### 4. Pénétrations à 30 images/s (et une à 60)
**Le cas signalé : passement 6166** (graine 21, joueur 2267, temps moteur 4721,3687, soit 27 ms avant le contact).
* **Pas une limite anatomique** : hanche 1,15 et genou −0,07, dans les limites.
* **Pas une interpolation entre deux images** : la pose est bien affichée, pendant 1 image (33 ms). Elle mélange l'animation et la jambe
  visant le ballon à sa position du contact (poids 0,85), alors que le ballon n'y est pas encore.
* **Mesure prise avant le contact** : à l'image du contact, le pied est à 0,7 cm.
* **Cause** : la correction anti-pénétration ne s'active que si le ballon est à moins de 1,30 m du corps. Il est ici à **1,3001 m** ; 0,4 ms
  plus tard elle s'active et le pied ressort (+1,0 cm). Cette limite existait déjà ; la montée plus longue du poids (0,11 s) y amène le pied
  plus tôt (ancien code : 8,7 cm du ballon à cette image).
* **Autres cadences** : au même instant, à 60 et 120 images/s, c'est l'autre jambe qui joue (voir réserve 1). Avec la même jambe à 60 images/s, le
  maximum est de 1,8 cm.

**Deux cas nouveaux, plus graves, trouvés par le balayage :**

| Cas | Cadence, fréquence | Instant | Profondeur | Durée |
|---|---|---|---|---|
| crochet 1269 (graine 24, joueur 27414) | 30 images/s, 3 décalages sur 32 | 21 à 25 ms après le contact | **8,0 à 10,1 cm** | 1 image (33 ms) |
| crochet 2555 (graine 22, joueur 2598) | 60 images/s, 1 décalage sur 16 | 15 ms après le contact | **5,7 cm** | 1 image (17 ms) |

Cause : après le contact, la jambe garde la pose du contact pendant que le ballon continue vers le pied. La hanche est déjà en butée (0,9 et
1,9, sans dépassement) et la correction ne peut plus sortir le pied. L'ancien code, qui relâchait en 0,04 s, avait déjà retiré le pied.
**C'est une régression de la piste B**, rare mais réelle : elle n'est pas due à la mesure. Seuil de 3 cm inchangé.

### 5. Les trois sauts à 120 images/s
| | passement 6745 | crochet 6750 | petit pont 382 |
|---|---|---|---|
| Graine, joueur | 21, 2376 | 21, 2376 | 24, 2371 |
| Temps moteur | 5074,1000 (58 ms après le contact) | 5076,5355 (87 ms après, geste fini) | 357,4125 (entre deux contacts) |
| Jambe | celle du contact | **l'autre jambe** | celle du contact |
| Amplitude, ancien → nouveau | 0,02 → **0,26 m** | 0,21 → **0,30 m** | 0,30 → **0,32 m** |
| Durée | 1 image (8 ms), après 3 autres sauts de 0,13 à 0,17 m en 33 ms | 1 image | 1 image |
| Pose avant (hanche côté ; avant ; genou) | −0,11 ; 1,04 ; −1,38 | 0,19 ; −0,04 ; −0,14 | −0,51 ; 0,70 ; −0,33 |
| Pose après | −0,11 ; 0,41 ; −0,65 | 0,22 ; 0,07 ; −1,02 | −0,30 ; 0,45 ; −0,41 |
| 60 images/s, selon le décalage | 0,05–0,07 → 0,06–0,27 m | 0,13–0,34 → 0,13–0,38 m | 0,05–0,46 → 0,05–0,30 m |
| 30 images/s, selon le décalage | 0,05–0,24 → 0,07–0,15 m | 0,20–0,23 → 0,20–0,36 m | 0,11–0,67 → 0,08–0,32 m |
| Limite continue (960) | 0,01 → 0,01 m ; à 240 : 0,02 → 0,16 m | 0,20 → 0,26 m | 0,06 → **0,28 m** |

(6745, ancien code à 30 images/s : le maximum de 0,24 m est le retour rapide du pied après le contact.)

* **6745 — régression réelle, petite.** La pose de contact tenue frôle le ballon (1 à 3 cm dedans) ; la correction anti-pénétration alterne
  d'une image à l'autre entre deux solutions (sortie directe ou par-dessus le ballon). Avant correction, la jambe est continue (0,035 m). Le
  phénomène dépend des instants affichés : il disparaît à 480 et 960 images/s. La cause est établie ; sa fréquence en jeu ne l'est pas.
* **6750 — défaut existant, aggravé.** L'autre pied frôle le ballon et la correction le déplace d'un coup. La marge de 3 cm prolongée après le
  geste la déclenche une image plus tôt, et plus fort.
* **382 — vraie discontinuité, due au choix du contact affiché.** La cible passe du 1er au 2e contact au milieu des deux (t = 0,182 s). Avant, le
  pied s'éloignait de 60 cm et le 2e contact n'était jamais affiché. Bilan favorable à 30 et 60 images/s, équivalent à 120.

**Ce ne sont donc pas de simples effets d'échantillonnage.** Aucun n'atteint 0,5 m à 60 images/s. Le jongle 7812 montre le même
effet que 6745 à un autre décalage (0,12 → 0,25 m). Le rapport précédent disait « aucune nouvelle discontinuité » : c'est vrai
au-dessus de 0,5 m à 60 images/s, **faux pour ces petits sauts**.

### 6. Un saut rare à 30 images/s : feinte 7552
Graine 24, joueur 2368. Le pied est déplacé de **2,06 m** pendant une image (33 ms), 19 ms avant le 1er contact, puis revient. Fréquence :
1 décalage sur 32 (fenêtre d'environ 1 ms sur 33) ; ancien code au même décalage : 0,95 m au plus. Rien de tel à 60 images/s sur 16 décalages.
**Cause établie** : le contact arrive 10 ms après le début du geste. À cette image, le geste n'a pas commencé : la limite de déplacement de la
correction anti-pénétration, réservée aux gestes techniques, ne s'applique pas. Pour sortir le pied de 6 cm, elle le déplace de 2,09 m.
La montée plus longue du poids rend le cas possible.

### 7. Performances
**Méthode.** Sur les mêmes fenêtres du moteur, temps de `applyIK` + `antiPen` sur les images à moins de 0,115 s d'un contact de geste
technique (mêmes images pour les deux versions). Ancien, nouveau et « nouveau bis » (même code, témoin du bruit) alternent dans la même page, dans un
ordre tournant, avec une passe de chauffe non comptée après chaque changement de code.

**Conditions.** Machine virtuelle Intel Xeon 2,1 GHz, 4 cœurs, Chromium 158, chronomètre à 0,1 ms près. 15 tours par graine sur machine libre, 12 avec
les trois pages en même temps, 8 avec le processeur ralenti 4 fois (graine 24). La mesure du rapport précédent (12 à 18 ms) reposait sur 6 tours
dont seule la médiane avait été gardée.

Surcoût médian nouveau − ancien, de la graine la plus basse à la plus haute :

| Condition | Temps par image, ancien → nouveau | Surcoût par image | Surcoût par match |
|---|---|---|---|
| libre, 30 images/s | 0,12–0,16 → 0,13–0,18 ms | +0,010 à +0,017 ms | +3 à +6 ms |
| libre, 60 images/s | 0,12–0,14 → 0,12–0,16 ms | +0,002 à +0,018 ms | +1 à +11 ms |
| libre, 120 images/s | 0,12–0,14 → 0,12–0,16 ms | +0,002 à +0,025 ms | +3 à +29 ms |
| 3 pages, 60 images/s | 0,12–0,14 → 0,12–0,16 ms | +0,004 à +0,019 ms | +3 à +11 ms |
| ralenti ×4, 60 images/s | 0,60 → 0,67 ms | +0,076 ms | +53 ms |

**Dispersion.** À 60 images/s sur machine libre, intervalles à 95 % de la médiane : −0,004 à +0,007 ms (graine 21), +0,001 à +0,026 (22), +0,009 à
+0,043 (24). D'un tour à l'autre, l'écart va de −0,06 à +0,13 ms. Le témoin (même code) donne −0,008 à +0,002 ms. Les images les plus
lentes (95e centile) passent de 0,3–0,5 à 0,3–0,7 ms.

**Conclusions**
* Il y a bien un **petit surcoût**, net sur les graines 22 et 24, non distinguable du bruit sur la 21.
* **Par image**, il ne dépend pas clairement de la cadence ni de la charge. **Par match**, il augmente avec le nombre d'images, donc avec la cadence.
* Il représente environ 0,1 % d'une image de 16,7 ms, et environ 0,3 % d'une image de 8,3 ms.
* **Limites** : au ralenti ×4, l'intervalle est trop large (−0,09 à +0,39 ms) pour conclure. La mesure porte sur le calcul de la jambe, pas sur l'image complète, et
  aucun téléphone n'a été testé. Le chronomètre est grossier : seules les sommes sont fiables.

### 8. Périmètre
Aucun fichier de `js/`, `css/`, `sw.js`, `version.json` ni du moteur n'est modifié : le code du jeu est identique à `d7c5039`. Les corrections A et B,
le calcul de jambe, les poses, la physique, les contacts, les statistiques, les seuils et les autres familles sont intacts. Les versions du code ont
été échangées seulement en mémoire, dans la page de mesure. Les tests et empreintes du rapport précédent, faits sur ce même code, restent
valables et n'ont pas été relancés.

### 9. Réserves restantes
1. **La jambe choisie dépend de l'instant de la première image** (36 gestes sur 94, identique dans l'ancien code). Elle est choisie une fois, à la
   première image de l'approche. Conséquence : 88 contacts sont à ≤ 3 cm à tous les décalages (82 avant), 28 à certains seulement (33), 25 jamais (26).
   Le bilan « 106 sur 141 » vaut donc pour un décalage donné ; la moyenne va de 103,5 à 105,5.
2. **Défauts rares liés aux corrections 6d-C** : pénétrations 1269 et 2555 (§4), saut 7552 (§6), alternances 6745 et 7812, aggravation 6750 (§5).
   Point commun de tous sauf 382 : la correction anti-pénétration, plus sollicitée par la montée et le relâchement allongés.
3. **382** : petite discontinuité au passage d'un contact au suivant.
4. Backlog inchangé : 69 images de saut hors contact, talon 966, petit pont 32.
5. Trois graines ; décalages balayés à 1 ms près (un cas plus étroit peut échapper) ; 120 images/s sur 2 décalages seulement ; aucune capture.

### 10. Données brutes
`docs/moteur-match/donnees/6d-C-cadences/` : `grille/` (toutes les images des cinq gestes étudiés, plus 1269, 2555, 7552 et 7812, à toutes les
cadences, décalages compris), `analyse/` (sorties complètes, dont `scan_*.json.gz` pour les 94 gestes), `perf/` (toutes les mesures), `scripts/` (dont la modification d'outil,
jamais commitée dans le code). Pour reproduire : `anim-probe` avec
`HOLD=1 SK=1` (modification archivée dans `6d-C-continuite/scripts/`), puis `grille.js`, `scan.js`, `fin.js` et `perf.sh`.

### Décision
En attente de décision de l'utilisateur. 6d-C n'est pas déclarée validée, l'étape 6 n'est pas terminée, aucune autre étape n'est commencée.

## 6d-C — Correctif ciblé de l'anti-pénétration autour du contact (en attente de décision)

Référence : `d7c5039` (diagnostic : `8510118`). Correctif : `8b66fb2`. Aucun seuil de mesure n'a changé : contact ≤ 3 cm, pénétration > 3 cm,
saut > 1 m par image à 30 images/s, 0,5 m à 60, 0,25 m à 120 (déplacement du corps déduit).

### 1. En bref
* **Corrigés** : 1269, 2555, 7552, 6745 (et 6166, trouvé au diagnostic). **Très réduit** : 6750 (la jambe opposée ne saute plus ; un saut
  du calcul de jambe reste à 1 décalage sur 8). **Non résolu** : 382, dont le saut ne vient pas de l'anti-pénétration.
* 94 gestes × 56 décalages = 5 264 essais : images à plus de 1 cm dans le ballon **15 → 0** (pire : 10,1 cm → 0,8 cm).
* Aucun contact ≤ 3 cm perdu. Aucun essai ne dépasse le seuil de saut sans le dépasser déjà avant.
* Images de saut hors contact : identiques, poses comprises, aux mêmes instants du moteur.

### 2. Fichiers et commits
| Commit | Contenu |
|---|---|
| `8b66fb2` | `js/ui/match3d.js` (`antiPen`, nouvelles méthodes `skillOut` et `skillNear`, constante `SKO`) ; `version.json`, `sw.js`, `js/version.js` |
| commits de documentation | ce rapport, `donnees/6d-C-antipenetration/` |

`js/ui/animSync.js` (synchronisation, journal, choix de jambe), `applyIK`, les poses et tout le moteur sont intacts.

### 3. La correction
**Avant** : le pied dans le ballon était envoyé vers un point de sortie, et le calcul de jambe cherchait une pose pour l'atteindre. Deux défauts : hanche en butée, il ne
trouvait rien et le pied restait dans le ballon (1269, 2555) ; plusieurs poses possibles, il passait de l'une à l'autre (7552, 6745, 6750).

**Maintenant**, autour d'un contact de geste technique :
1. **Sortie minimale.** Partant de la pose affichée, hanche (deux axes) et genou bougent pas à pas dans la direction qui éloigne le pied du ballon,
   et s'arrêtent à la surface. Aucune pose lointaine n'est atteignable. Une articulation en butée ne participe plus.
2. **Continuité.** La correction de l'image précédente est reprise et s'efface (constante de temps 0,04 s). Elle n'est **jamais** reprise sur
   l'image du contact, dont la pose reste celle du contact.
3. **Repli.** Si la sortie est impossible, le genou se plie juste assez pour dégager le pied. Utilisé une seule fois (3652, pas fin) ; jamais à 30, 60 ou 120.
4. **Jambes indépendantes** : corriger l'une ne change pas l'autre.

**Où elle s'applique** : touche technique affichée ; ou moins de 0,13 s d'un contact réel (pied) du geste, lu dans le journal du moteur, si aucune autre
touche ne pose la jambe ; ou fin d'une correction déjà commencée. Une correction générale déjà en cours n'est pas interrompue (le relais faisait
lui-même un saut : 5362, 0,10 → 0,28 m dans une version d'essai rejetée). La portée ballon-corps passe de 1,3 à 1,7 m pour ces images seulement
(6166 : ballon à 1,3001 m). Ailleurs, l'ancien code s'applique.

### 4. Les six cas, avant → après
Tous les décalages : 32 à 30 images/s, 16 à 60, 8 à 120, 2 à 480 (pas fin). Mêmes instants du moteur, images à moins de 0,13 s d'un contact.
« Correction » = écart d'angle (hanche et genou) ajouté par l'anti-pénétration.

| cas | ips | pire pénétration (cm) | images > 3 cm | déplacement max par image (m) | sauts > seuil | correction max (°) | variation max de la correction par image (°) | contacts ≤ 3 cm |
|---|---|---|---|---|---|---|---|---|
| crochet 1269 | 30 | -10,1 → 0,0 | 3 → 0 | 0,69 → 0,69 | 0 → 0 | 55 → 6 | 47 → 5 | 15/32 → 15/32 |
| crochet 1269 | 60 | -0,4 → -0,8 | 0 → 0 | 0,41 → 0,41 | 0 → 0 | 26 → 3 | 28 → 3 | 5/16 → 5/16 |
| crochet 1269 | 120 | -0,1 → -0,4 | 0 → 0 | 0,25 → 0,25 | 0 → 0 | 10 → 3 | 9 → 1 | 2/8 → 2/8 |
| crochet 1269 | 480 | 2,4 → 2,4 | 0 → 0 | 0,18 → 0,18 | 6 → 6 | 0 → 0 | 0 → 0 | 0/2 → 0/2 |
| crochet 2555 | 30 | 0,0 → 0,0 | 0 → 0 | 0,48 → 0,48 | 0 → 0 | 0 → 0 | 0 → 0 | 19/32 → 19/32 |
| crochet 2555 | 60 | -5,7 → -0,8 | 1 → 0 | 0,26 → 0,25 | 0 → 0 | 46 → 6 | 36 → 5 | 13/16 → 13/16 |
| crochet 2555 | 120 | -0,4 → -0,8 | 0 → 0 | 0,13 → 0,13 | 0 → 0 | 8 → 4 | 6 → 3 | 8/8 → 8/8 |
| crochet 2555 | 480 | -0,5 → -0,7 | 0 → 0 | 0,09 → 0,09 | 4 → 4 | 6 → 3 | 3 → 1 | 2/2 → 2/2 |
| feinte 7552 | 30 | -0,4 → -0,8 | 0 → 0 | 2,06 → 0,74 | 2 → 0 | 134 → 6 | 134 → 5 | 64/96 → 64/96 |
| feinte 7552 | 60 | -0,4 → -0,8 | 0 → 0 | 0,38 → 0,38 | 0 → 0 | 14 → 5 | 12 → 5 | 32/48 → 32/48 |
| feinte 7552 | 120 | -0,5 → -0,8 | 0 → 0 | 0,19 → 0,19 | 0 → 0 | 20 → 5 | 15 → 5 | 16/24 → 16/24 |
| feinte 7552 | 480 | -0,5 → -0,8 | 0 → 0 | 0,08 → 0,14 | 2 → 2 | 48 → 6 | 42 → 6 | 4/6 → 4/6 |
| passement 6745 | 30 | -0,5 → -0,8 | 0 → 0 | 0,31 → 0,31 | 0 → 0 | 73 → 70 | 60 → 61 | 96/96 → 96/96 |
| passement 6745 | 60 | -0,8 → -0,8 | 0 → 0 | 0,27 → 0,2 | 0 → 0 | 78 → 7 | 63 → 4 | 48/48 → 48/48 |
| passement 6745 | 120 | -0,7 → -0,8 | 0 → 0 | 0,26 → 0,17 | 1 → 0 | 79 → 7 | 74 → 4 | 24/24 → 24/24 |
| passement 6745 | 480 | -0,8 → -0,8 | 0 → 0 | 0,23 → 0,16 | 18 → 4 | 79 → 6 | 71 → 3 | 6/6 → 6/6 |
| crochet 6750 | 30 | -0,4 → -0,4 | 0 → 0 | 0,44 → 0,44 | 0 → 0 | 60 → 5 | 55 → 4 | 64/64 → 64/64 |
| crochet 6750 | 60 | -0,6 → -0,7 | 0 → 0 | 0,39 → 0,26 | 0 → 0 | 49 → 5 | 47 → 4 | 32/32 → 32/32 |
| crochet 6750 | 120 | -0,8 → -0,5 | 0 → 0 | 0,31 → 0,25 | 6 → 1 | 58 → 3 | 54 → 2 | 16/16 → 16/16 |
| crochet 6750 | 480 | -0,8 → -0,3 | 0 → 0 | 0,27 → 0,03 | 12 → 0 | 58 → 3 | 54 → 1 | 4/4 → 4/4 |
| petit pont 382 | 30 | -0,1 → -0,1 | 0 → 0 | 0,49 → 0,49 | 0 → 0 | 29 → 4 | 25 → 4 | 53/96 → 53/96 |
| petit pont 382 | 60 | -0,1 → -0,1 | 0 → 0 | 0,38 → 0,38 | 0 → 0 | 35 → 2 | 30 → 1 | 32/48 → 32/48 |
| petit pont 382 | 120 | -0,7 → -0,7 | 0 → 0 | 0,33 → 0,33 | 5 → 5 | 1 → 1 | 1 → 1 | 16/24 → 16/24 |
| petit pont 382 | 480 | -0,8 → -0,8 | 0 → 0 | 0,29 → 0,29 | 4 → 2 | 33 → 1 | 26 → 0 | 4/6 → 4/6 |
| passement 6166 | 30 | -2,6 → 0,0 | 0 → 0 | 0,68 → 0,68 | 0 → 0 | 9 → 3 | 7 → 2 | 32/32 → 32/32 |
| passement 6166 | 60 | -1,8 → -0,2 | 0 → 0 | 0,39 → 0,39 | 0 → 0 | 58 → 1 | 48 → 1 | 16/16 → 16/16 |
| passement 6166 | 120 | -1,7 → -0,6 | 0 → 0 | 0,23 → 0,23 | 0 → 0 | 51 → 3 | 42 → 2 | 8/8 → 8/8 |
| passement 6166 | 480 | -0,8 → -0,8 | 0 → 0 | 0,13 → 0,13 | 4 → 4 | 2 → 1 | 1 → 0 | 2/2 → 2/2 |

Lecture :
* **1269, 2555** : corrigés. Correction maximale 55° → 6° et 46° → 6°.
* **7552** : 2,06 → 0,74 m à 30 images/s (sous le seuil) ; correction 134° → 6°. Au pas fin, le pied bouge un peu plus à l'entrée dans le ballon (0,08 → 0,14 m).
* **6745** : plus d'alternance à 60 et 120. À 30 images/s, une grande correction de l'ancienne boucle reste (70°), avec un déplacement inchangé (0,31 m).
* **6750** : au pas fin 0,27 → 0,03 m. À 120, un décalage sur 8 garde 0,25 m, sans correction active : cela vient du calcul de jambe au contact.
* **382** : inchangé. L'anti-pénétration n'agit sur aucune image du saut, qui vient du passage d'un contact au suivant (0,073 s d'écart). La corriger demanderait
  de modifier `applyIK` ou `animSync`, hors autorisation.

### 5. Mesures globales, 94 gestes
Balayage au pas de 1/960 s :

| | 30 images/s (3 008 essais) | 60 (1 504) | 120 (752) |
|---|---|---|---|
| images > 3 cm dans le ballon | 3 → 0 | 1 → 0 | 2 → 0 |
| images > 1 cm dans le ballon | 5 → 0 | 7 → 0 | 3 → 0 |
| essais avec un saut au contact | 1 → 0 | 10 → 10 | 44 → 16 |
| plus grand déplacement au contact | 2,06 → 0,78 m | 0,64 → 0,64 m | 0,43 → 0,43 m |
| contacts ≤ 3 cm | 3 333 → 3 340 / 4 512 | 1 670 → 1 670 / 2 256 | 846 → 846 / 1 128 |
| images de saut hors contact | 585 → 585 | 985 → 985 | 1 160 → 1 160 |

Les sauts restants à 60 (7089, 807) existaient avant 6d-C. À 120 : 5523, 6750, 7684, 2063, 382, 6781, tous déjà présents avant le correctif.

**Matchs rejoués de zéro** (sonde indépendante, 60 images/s) : contacts ≤ 3 cm 106 → 106 sur 141 ; sauts au contact 0 → 0 ; images de saut hors
contact 22/27/19 → 26/27/19. Les 4 de plus (graine 21, 6166 et 7684, avant le geste) ne viennent pas du correctif : aux mêmes instants, les 1 116
images d'avant geste de ces deux cas sont identiques. 7684 avait déjà ce saut dans un autre passage de `d7c5039`, 6166 non.

### 6. Continuité des poses
Un vrai saut garde sa taille quand on affine le pas ; un geste rapide devient petit. À 480 images/s, 94 gestes :

| Déplacement en une image de 2 ms | autour du contact | ailleurs |
|---|---|---|
| ≥ 0,10 m | 150 → **40** | 368 → 359 |
| ≥ 0,25 m | 9 → **3** | 110 → 110 |
| ≥ 0,50 m | 0 → 0 | 60 → 60 |

* 23 gestes gagnent plus de 3 cm, 3 perdent : 7069 (0,06 → 0,10 m), 7552 (0,08 → 0,12), 4683 (0,25 → 0,31). Pour 4683, la jambe calculée change d'un coup ; l'ancien
  code montrait le même saut une image plus tard.
* Sur 13 479 appels : aucun autre élément que hanche et genou ne change (ni corps, ni ballon), aucune limite dépassée, rejeux identiques bit à bit.

### 7. Non-régression
| Contrôle | Résultat |
|---|---|
| Empreintes du moteur, graines 5, 104, 300 | `112bd1dc`, `2a6d7bc9`, `8b411e7e` : inchangées, déterministes |
| Moteur rapide, 40 matchs | `b47d8708` : inchangé |
| Tests unitaires | 135 sur 135 |
| Interface | 13 étapes, 2 passages sur 2 |
| Match en ligne | réussi, même match des deux côtés |
| Contacts partiels 578, 4911, 5221, 5778 | inchangés (29,1 ; 66,8 ; 25,0 ; 36,7 cm) |
| Images de saut hors contact (mêmes instants, 60 images/s) | 61 sur 61 identiques |

**Autres familles**, match complet (graine 21), chaque geste rejoué ancien / nouveau / ancien dans la même page :
* Passes, frappes, centres, contrôles, dégagements, remises en jeu, ballons subis : **identiques** (1 511 gestes).
* Touches de conduite : 3 911 identiques sur 3 919 ; les 8 autres touchent un geste technique voisin.
* Sauts, tacles, lancers de touche, gardien : la sonde ne se reproduit pas elle-même (ancien/ancien diffère déjà), l'écart moyen n'est pas plus grand
  avec le nouveau code. Preuve directe, sur le même match rejoué : la nouvelle méthode est
  appelée **0 fois** pendant les 203 gestes aériens, 27 gestes de gardien et 34 lancers de touche. Pendant les 101 tacles, 7 appels, aucun sur un tacleur.

### 8. Performance
Temps du calcul de jambe et de l'anti-pénétration, par image de touche technique ; mêmes images, versions alternées, rien d'autre ne tournant
(15 tours par graine ; 10 pour les deux derniers cas). Le témoin compare le nouveau code à lui-même.

| Condition | Avant → après (médianes, 3 graines) | Écart nouveau − ancien | Témoin |
|---|---|---|---|
| libre, 30 images/s | 0,147–0,164 → 0,136–0,163 ms | −0,009 à +0,003 ms | −0,008 à +0,006 |
| libre, 60 images/s | 0,128–0,147 → 0,123–0,146 ms | −0,005 à +0,001 ms | −0,007 à 0,000 |
| libre, 120 images/s | 0,131–0,150 → 0,122–0,155 ms | −0,008 à +0,003 ms | −0,001 à +0,005 |
| 3 pages ensemble, 60 images/s | 0,123–0,147 → 0,125–0,144 ms | −0,005 à +0,005 ms | −0,017 à −0,002 |
| processeur ralenti ×4, 60 images/s (graine 24) | 0,741 → 0,721 ms | −0,037 ms | −0,013 |

**Aucun surcoût mesurable** : l'écart change de signe et reste au niveau du témoin. Une seule mesure sur 19 a un intervalle à 95 % qui exclut zéro, en
faveur du nouveau code (graine 21, 30 images/s) ; je n'en conclus pas un gain. **Limites** : intervalles de ±0,01 à ±0,03 ms le plus souvent, jusqu’à −0,06 (−0,21 à +0,04 au
ralenti ×4) ; chronomètre à 0,1 ms, seules les sommes sont fiables ; calcul de jambe seul, pas l'image complète ; serveur, pas un téléphone.

### 9. Bilan des anomalies
**Corrigées** : 1269, 2555, 7552 (30 images/s), 6745 (60 et 120), jambe opposée de 6750, 6166 ; 7812 et 350 gagnent des contacts à 30 images/s.

**Persistantes ou légèrement aggravées**
1. **382** : saut de 0,33 m à 120 images/s, inchangé.
2. **6750** : un décalage sur 8 à 120 images/s.
3. À certains décalages, plus grand déplacement en hausse de plus de 3 cm, sous le seuil : jongles 767 (jusqu'à 0,28 → 0,44 m) et 4911 (jusqu'à 0,27 → 0,47 m)
   à 30 images/s ; feinte 1785 (0,24 → 0,27 m) à 60. Leur maximum tous décalages confondus est stable ou en baisse (0,44 → 0,44 ; 0,74 → 0,70 ; 0,29 → 0,29).
4. Au pas fin seulement : 7552, 4683, 7069 (§6). 6745 : grande correction à 30 images/s.

**Indépendantes du correctif, non traitées**
1. Jambe choisie selon la première image affichée (36 gestes sur 94).
2. 69 images de saut hors contact ; talon 966 ; petit pont 32.
3. 5362 : l'ancienne correction, après une touche de conduite, saute de 0,22 m à 120 images/s.
4. Sauts 7089, 807, 5523, 7684, 2063, 6781, présents avant le correctif.

### 10. Limites
* Trois matchs, 94 gestes ; décalages au pas de 1/960 s ; un cas plus étroit peut échapper. Pas fin : un décalage à 480 et un à 960.
* Mesures de poses, sans capture d'écran ni jugement visuel. Aucun téléphone testé.
* Autres familles comparées sur un seul match.
* Un passage de la sonde (graine 22) a été tué par manque de mémoire, trop de mesures tournant ensemble ; il a été relancé en entier.
* Le voisinage de 0,13 s du correctif est aussi celui de la mesure « autour du contact » : les images juste au-delà gardent l'ancien code.

### 11. Données
`docs/moteur-match/donnees/6d-C-antipenetration/` : `cas/`, `balayage/` (poses, balayages, pas fin), `analyse/`, `sondes/`, `tests/`, `perf/`, `scripts/`.
Dans les scripts, `ancien` = `d7c5039` et `nouveau8` = `8b66fb2`.

### Décision
En attente de décision de l'utilisateur. 6d-C n'est pas déclarée validée, l'étape 6 n'est pas close, aucune autre sous-étape n'est commencée.
