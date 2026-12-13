# STREET TO LEGEND

Jeu mobile de football arcade et de progression : pars d'une équipe de quartier très faible et construis la meilleure équipe du monde.

**Stack :** Phaser 3 · TypeScript · Vite · Capacitor (Android / iOS)

## Jouer sur iPhone / Android sans rien installer

Chaque push sur `main` publie automatiquement le jeu sur **GitHub Pages** (workflow `.github/workflows/deploy.yml`).
Une seule fois : dans le dépôt GitHub, **Settings → Pages → Source : GitHub Actions**.
Le jeu est ensuite à l'adresse `https://<ton-pseudo>.github.io/street-to-legend/`. Dans Safari : Partager → « Sur l'écran d'accueil » pour l'avoir comme une app en plein écran. Compatible iOS 14 et plus récent.

## Lancer le jeu en local

```bash
npm install
npm run dev        # serveur de dev (http://localhost:5173), accessible depuis le téléphone sur le même Wi-Fi
npm run build      # build de production dans dist/
npm run preview    # sert le build
```

Astuce test : ajouter `?fast` à l'URL raccourcit les matchs à 20 secondes.

## Application mobile (Capacitor)

Le projet Android est déjà généré dans `android/` (orientation portrait verrouillée).

```bash
npm run cap:android   # build + sync + ouvre Android Studio (Run ▶ pour installer sur un téléphone)
```

Pour iOS (sur Mac, Xcode requis) :

```bash
npx cap add ios
npm run cap:ios
```

La CLI Capacitor 7 demande Node.js 20 ou plus récent.

## Boucle de jeu

1. **Jouer** : un vrai match de football 5 contre 5 en vue de dessus (90 à 120 s).
2. **Gagner** des pièces (victoire, buts, clean sheet, bonus de 1re victoire) et de l'XP.
3. **Améliorer** : chaque stat +1 contre des pièces, ou avec les points d'entraînement gagnés en montant de niveau (+4 par niveau). Les remplaçants gagnent aussi 50 % de l'XP.
4. **Recruter** des joueurs plus rares (plafond 60 / 76 / 90 / 99 selon la rareté) : au **Mercato** (4 joueurs au choix, renouvelés toutes les 2 h ou contre des pièces) ou via 4 recruteurs aléatoires. Effectif jusqu'à 20 joueurs.
5. **Débloquer** l'adversaire suivant, puis la compétition suivante en battant le boss.

Six étapes de 4 adversaires chacune (notes de 14 à 90, environ 130 à 175 matchs pour devenir champion du monde) (le 4e est un boss) : Quartier → Terrains locaux → Régional → National → Europe → Monde. Chaque étape a son terrain (bitume, pelouse de quartier, stades, nocturne…), des adversaires plus forts et de meilleures récompenses. Il y a aussi des objectifs à récupérer, un bonus quotidien avec série et un classement mondial.

## Contrôles du match

| Action | Tactile | Clavier |
| --- | --- | --- |
| Courir | Joystick flottant (moitié gauche de l'écran) | Flèches / ZQSD / WASD |
| Tir (avec ballon) / Tacle (sans ballon) | Bouton vert | Espace ou K |
| Passe (avec ballon) / Changer de joueur (sans) | Bouton bleu | E ou J |
| Pause | Bouton ‖ | Échap |

Pour viser un côté du but, oriente le joystick au moment du tir. Le coéquipier entouré de bleu est celui qui recevra la passe.

## Structure

```
src/
  main.ts                 point d'entrée
  core/
    types.ts              modèles (Player, GameState, …)
    state.ts              état global + sauvegarde automatique (localStorage)
    progression.ts        récompenses, XP, améliorations, recrutement, objectifs, bonus quotidien
  data/
    players.ts            raretés, génération de joueurs, calcul de la note, coûts
    world.ts              étapes, adversaires, effectifs IA, classement
  game/
    MatchScene.ts         gameplay : physique du ballon, IA, tacles, arrêts, buts, HUD, contrôles tactiles
    pitch.ts              rendu des 6 terrains
    layout.ts             géométrie du terrain
    sound.ts              sons synthétisés (WebAudio, aucun fichier audio)
    launch.ts             création / destruction de l'instance Phaser
  ui/
    app.ts                routeur, barre du haut, barre d'onglets, réglages
    components.ts         avatars SVG, cartes joueur, modales, toasts, icônes
    match.ts              lancement d'un match, pause, fin de match
    styles.css            design system
    screens/              accueil, équipe, fiche joueur, entraînement, recrutement,
                          compétitions, résultat, classement, création du club
```

Tous les graphismes sont générés par le code (textures Phaser, avatars SVG) : le jeu n'a besoin d'aucun fichier image ou son externe.

## Sauvegarde

La progression est enregistrée automatiquement dans `localStorage` après chaque action (match, amélioration, recrutement…). Dans l'application Capacitor, ce stockage est conservé sur l'appareil. Réglages → « Réinitialiser la partie » pour recommencer.
