/* =========================================================
   SLIPLAND V8 — Compétences de chaque Zob, calquées sur un Voidpet de référence
   Sources : VoidDex officiel (élément + noms des 3 compétences de chaque Voidpet),
   fiches « Pet Spotlight » du blog officiel (passif, effets, recharges, statistiques de base),
   captures du jeu fournies (Apathy, Spite).
   src : 'guide' = kit officiel complet · 'capture' = vu en jeu · 'nom' = effet déduit du nom officiel et du rôle
   ========================================================= */
(function (G) {
  'use strict';
  // statistiques de base officielles (attaque, défense, vitesse, endurance) -> léger profil par espèce
  const BASE = { atk: 31, def: 24, spd: 30, sta: 24 };
  const prof = (a, d, s, h) => ({ atk: 1 + 0.6 * (a / BASE.atk - 1), def: 1 + 0.6 * (d / BASE.def - 1), spd: 1 + 0.5 * (s / BASE.spd - 1), hp: 1 + 0.6 * (h / BASE.sta - 1) });

  // n, d, t, p, cd, st, a ... (voir combat.js pour les nouveaux champs : dot, vsBig, debHits, debExtra, debPierce, unstun, strip, extend, healHit, hpScale, overkill, team, chain, spdScale, stack, extra, dime)
  const K = {
    /* ===================== EAU ===================== */
    zboub: { ref: 'Abandonment', src: 'nom', why: 'Gardien d\'Eau commun, carapace : Abandonment est le Voidpet d\'Eau à carapace (Spiked Shell).',
      ps: { n: 'Carapace Froide', d: 'Commence le combat avec un bouclier de 20 % de ses PV.', f: { startShield: 0.2 } },
      sk: [
        { n: 'Épaule Froide', o: 'Cold Shoulder', d: 'Attaque un ennemi et réduit son attaque pendant 1 tour.', t: 'e', p: 1.0, st: [['atkbas', 1, 1]], a: 'melee' },
        { n: 'Carapace à Pointes', o: 'Spiked Shell', d: 'Provoque les ennemis 2 tours, gagne un bouclier et renvoie 40 % des dégâts subis.', t: 's', sh: 0.25, sst: [['provoc', 2], ['epine', 2]], cd: 3, a: 'buff' },
        { n: 'Bouclier de Burnes', o: 'Spiked Shell', d: 'Donne un bouclier de 30 % des PV du lanceur à un allié.', t: 'a', sh: 0.3, cd: 3, a: 'buff' },
      ] },
    paf: { ref: 'Rejection', src: 'nom', why: 'Assassin d\'Eau : Rejection frappe en courants (Rip Current) et vide sa cible (Hydro Gulp).',
      ps: { n: 'Rejet', d: '+15 % de chances de critique.', f: { crit: 0.15 } },
      sk: [
        { n: 'Averse', o: 'Downpour', d: 'Attaque un ennemi.', t: 'e', p: 1.0, a: 'dash' },
        { n: 'Gorgée d\'Eau', o: 'Hydro Gulp', d: 'Attaque un ennemi et se soigne de 30 % des dégâts infligés.', t: 'e', p: 1.9, ls: 0.3, cd: 3, a: 'dash' },
        { n: 'Courant de Retour', o: 'Rip Current', d: 'Attaque un ennemi en contournant le tank. Dégâts x1,5 sur une cible sous 40 % PV.', t: 'e', p: 2.0, ex: 1.5, pt: 1, cd: 3, a: 'dash' },
      ] },
    kekette: { ref: 'Sad', src: 'nom', why: 'Mage d\'Eau commun : Sad lance des bulles et isole sa cible.',
      ps: { n: 'Larmes', d: 'Ses attaques ont 20 % de chances de ralentir la cible.', f: {} , onHit: ['lent', 1, 0.2] },
      sk: [
        { n: 'Jet d\'Eau', o: 'Water Bolt', d: 'Attaque un ennemi.', t: 'e', p: 1.0, a: 'magic' },
        { n: 'Bulles Tristes', o: 'Bubble Blast', d: 'Attaque tous les ennemis et réduit leur vitesse 2 tours.', t: 'ae', p: 0.8, st: [['lent', 2, 1]], cd: 3, a: 'magic' },
        { n: 'Isolement', o: 'Isolate', d: 'Attaque un ennemi en contournant le tank et réduit sa défense 2 tours.', t: 'e', p: 1.6, pt: 1, st: [['faible', 2, 1]], cd: 3, a: 'magic' },
      ] },
    braquemart: { ref: 'Humble', src: 'guide', why: 'Attaquant d\'Eau : Humble, attaquant d\'Eau officiel.',
      base: [35, 26, 24, 25],
      ps: { n: 'Coût Irrécupérable', o: 'Sunk Cost', d: 'Lance Ondulation à 50 % d\'efficacité chaque fois qu\'un allié ou un ennemi meurt.', f: { sunkCost: 0.5 } },
      sk: [
        { n: 'Ondulation', o: 'Ripple', d: 'Attaque tous les ennemis.', t: 'ae', p: 0.6, a: 'slam' },
        { n: 'Rayon Gravitationnel', o: 'Gravity Beam', d: 'Attaque un ennemi. Dégâts doublés sur un boss ou un tank.', t: 'e', p: 1.6, vsBig: 2, cd: 3, a: 'magic', fx: 'beam' },
        { n: 'Lessivage', o: 'Wash Away', d: 'Attaque tous les ennemis et retire 1 amélioration à chacun.', t: 'ae', p: 0.9, strip: 1, cd: 3, a: 'slam' },
      ] },
    vergette: { ref: 'Sonder', src: 'nom', why: 'Soigneuse d\'Eau : Sonder possède Restore (soin) et Meaning of Life (résurrection).',
      ps: { n: 'Sens de la Vie', d: 'Soins +30 %.', f: { healBoost: 0.3 } },
      sk: [
        { n: 'Plaquage', o: 'Tackle', d: 'Attaque un ennemi et soigne l\'allié le plus blessé.', t: 'e', p: 0.8, healLow: 0.6, a: 'melee' },
        { n: 'Restauration', o: 'Restore', d: 'Soigne un allié et retire ses affaiblissements.', t: 'a', heal: 1.6, cleanse: 1, cd: 3, a: 'heal' },
        { n: 'Sens de la Vie', o: 'Meaning of Life', d: 'Ramène un allié K.O. à 50 % PV (ou soigne fortement un allié).', t: 'dead', heal: 1.4, revive: 0.5, cd: 4, a: 'heal' },
      ] },
    tetedenoeud: { ref: 'Sadge', src: 'nom', why: 'Barde d\'Eau : Sadge affaiblit (Latent Misery) et gèle toute l\'équipe adverse (Snowpocalypse).',
      ps: { n: 'Spleen', d: 'Ses affaiblissements durent plus longtemps : 25 % de chances de les prolonger d\'1 tour.', f: { extendChance: 0.25 } },
      sk: [
        { n: 'Stalactite', o: 'Icicle', d: 'Attaque un ennemi. 30 % de chances de réduire sa défense.', t: 'e', p: 0.95, st: [['faible', 2, 0.3]], a: 'magic' },
        { n: 'Misère Latente', o: 'Latent Misery', d: 'Réduit l\'attaque et la défense d\'un ennemi 2 tours.', t: 'e', p: 0.6, st: [['atkbas', 2, 1], ['faible', 2, 1]], cd: 3, a: 'magic' },
        { n: 'Neigepocalypse', o: 'Snowpocalypse', d: 'Attaque tous les ennemis et les ralentit 2 tours.', t: 'ae', p: 0.9, st: [['lent', 2, 1]], cd: 3, a: 'magic' },
      ] },
    jeanmichel: { ref: 'Temperance', src: 'guide', why: 'Gardien légendaire d\'Eau : Temperance, tank légendaire d\'Eau officiel.',
      base: [10, 28, 26, 30],
      ps: { n: 'Coquille Trempée', o: 'Tempered Shell', d: 'Gagne 3 % de PV max à chaque coup reçu. Ses dégâts dépendent de ses PV max.', f: { tempered: 0.03 } },
      sk: [
        { n: 'Coup de Froid', o: 'Cold Snap', d: 'Attaque un ennemi (dégâts selon les PV max). Fortifie 1 tour (-40 % de dégâts subis).', t: 'e', p: 1.0, hpScale: 0.15, sst: [['blinde', 1]], a: 'slam' },
        { n: 'Glace à l\'Eau', o: 'Ice Pop', d: 'Attaque un ennemi (dégâts selon les PV max). Fortifie 2 tours et provoque.', t: 'e', p: 1.5, hpScale: 0.15, sst: [['blinde', 2], ['provoc', 2]], cd: 3, a: 'slam' },
        { n: 'Reflux', o: 'Tidal Reclamation', d: 'Attaque tous les ennemis (dégâts selon les PV max). Se soigne de 15 % PV par cible touchée.', t: 'ae', p: 0.9, hpScale: 0.15, healHit: 0.15, cd: 3, a: 'slam' },
      ] },

    /* ===================== FEU ===================== */
    popaul: { ref: 'Anger', src: 'nom', why: 'Berserker de Feu énervé : Anger (Unbridled Rage). Le guide de Bummer cite Crossfire pour achever une cible.',
      ps: { n: 'Colère', d: '+40 % d\'attaque sous 50 % PV.', f: { rageLow: 0.4 } },
      sk: [
        { n: 'Frappe Brûlante', o: 'Scorching Strike', d: 'Attaque un ennemi et le brûle (25 % des dégâts sur 2 tours).', t: 'e', p: 1.1, dot: ['brule', 0.25, 2], a: 'melee' },
        { n: 'Feu Croisé', o: 'Crossfire', d: 'Frappe 2 fois un ennemi. Dégâts x1,5 sous 40 % PV : parfait pour achever.', t: 'e', p: 0.9, hits: 2, ex: 1.5, cd: 3, a: 'melee' },
        { n: 'Rage Débridée', o: 'Unbridled Rage', d: 'Augmente son attaque 2 tours puis attaque un ennemi.', t: 'e', p: 1.6, sst: [['raide', 2]], cd: 3, a: 'melee' },
      ] },
    biroute: { ref: 'Dauntless', src: 'guide', why: 'Barde de Feu qui motive l\'équipe : Dauntless, support de Feu officiel.',
      base: [30, 17, 36, 27],
      ps: { n: 'Pionnier', o: 'Trailblazer', d: 'Lui et ses alliés infligent +25 % de dégâts aux ennemis brûlés.', f: { burnBonus: 0.25 } },
      sk: [
        { n: 'Fusée', o: 'Flare', d: 'Attaque un ennemi et le brûle (25 % des dégâts).', t: 'e', p: 1.0, dot: ['brule', 0.25, 2], a: 'magic' },
        { n: 'Tir Groupé', o: 'Focus Fire', d: 'Lui et tous ses alliés attaquent l\'ennemi avec leur attaque de base.', t: 'e', p: 1.0, team: 1, cd: 3, a: 'magic' },
        { n: 'Embrasement', o: 'Mass Ignition', d: 'Augmente l\'attaque de tous les alliés 2 tours, puis attaque tous les ennemis et les brûle (50 % des dégâts).', t: 'ae', p: 0.7, allySt: [['raide', 2]], dot: ['brule', 0.5, 2], cd: 3, a: 'magic' },
      ] },
    lavazob: { ref: 'Panic', src: 'nom', why: 'Berserker de Feu explosif (kamikaze) : Panic et son Going Nuclear.',
      ps: { n: 'Panique', d: 'Commence le combat avec 30 % de jauge de tour.', f: { first: 0.3 } },
      sk: [
        { n: 'Coup de Bec', o: 'Peck', d: 'Attaque un ennemi.', t: 'e', p: 1.05, a: 'dash' },
        { n: 'Boule de Feu', o: 'Fireball', d: 'Attaque un ennemi et le brûle (40 % des dégâts).', t: 'e', p: 1.5, dot: ['brule', 0.4, 2], cd: 3, a: 'magic' },
        { n: 'Fusion Nucléaire', o: 'Going Nuclear', d: 'Attaque tous les ennemis très fort, mais perd 15 % de ses PV.', t: 'ae', p: 1.3, selfDmg: 0.15, cd: 3, a: 'slam', fx: 'bigbang' },
      ] },
    mandrin: { ref: 'Pain', src: 'nom', why: 'Assassin de Feu : Pain transperce (Flame Lance) et se sacrifie (Self Sabotage).',
      ps: { n: 'Douleur', d: '+30 % de dégâts critiques.', f: { critDmg: 0.3, crit: 0.05 } },
      sk: [
        { n: 'Lance de Flammes', o: 'Flame Lance', d: 'Attaque un ennemi en ignorant 20 % de sa défense.', t: 'e', p: 1.0, pierce: 0.2, a: 'dash' },
        { n: 'Auto-Sabotage', o: 'Self Sabotage', d: 'Perd 10 % de ses PV pour frapper très fort un ennemi en contournant le tank.', t: 'e', p: 2.2, selfDmg: 0.1, pt: 1, cd: 3, a: 'dash' },
        { n: 'Brûlure Vive', o: 'Flame Lance', d: 'Attaque un ennemi et le brûle (60 % des dégâts).', t: 'e', p: 1.3, dot: ['brule', 0.6, 3], cd: 3, a: 'dash' },
      ] },
    engin: { ref: 'Determination', src: 'nom', why: 'Gardien de Feu : Determination est un tank de Feu (icône bouclier sur ta capture d\'équipe).',
      ps: { n: 'Flamme Inébranlable', d: 'Survit une fois par combat à un coup fatal.', f: { tenace: 1 } },
      sk: [
        { n: 'Gloutonnerie Ardente', o: 'Flame Gobble', d: 'Attaque un ennemi et se soigne de 25 % des dégâts.', t: 'e', p: 1.0, ls: 0.25, a: 'slam' },
        { n: 'Combustion', o: 'Burn Off', d: 'Retire ses affaiblissements, gagne un bouclier et provoque 2 tours.', t: 's', sh: 0.35, cleanse: 1, sst: [['provoc', 2]], cd: 3, a: 'buff' },
        { n: 'Flamme Inébranlable', o: 'Unwavering Flame', d: 'Attaque tous les ennemis et les brûle (30 % des dégâts).', t: 'ae', p: 1.0, dot: ['brule', 0.3, 2], cd: 3, a: 'slam' },
      ] },
    dardevil: { ref: 'Rapture', src: 'guide', why: 'Berserker de Feu épique : Rapture, attaquant de Feu officiel.',
      base: [34, 23, 26, 27],
      ps: { n: 'Quitte ou Double', o: 'Double Down', d: 'Ses dégâts doublent à chaque compétence utilisée (x1, x2, x4), puis le cycle repart.', f: { doubleDown: 1 } },
      sk: [
        { n: 'Roulé-Boulé', o: 'Belly Roll', d: 'Attaque un ennemi. Les dégâts en trop sont infligés aux autres ennemis.', t: 'e', p: 0.75, overkill: 1, a: 'slam' },
        { n: 'Grosse Dent', o: 'Big Tooth', d: 'Attaque un ennemi et le fait saigner (100 % des dégâts).', t: 'e', p: 0.75, dot: ['saigne', 1, 3], a: 'melee' },
        { n: 'Tout ou Rien', o: 'Boom and Bust', d: 'Attaque un ennemi. Dégâts doublés s\'il est au-dessus de 80 % ou sous 20 % PV.', t: 'e', p: 0.75, boomBust: 2, a: 'melee' },
      ] },
    zobert: { ref: 'Devotion', src: 'nom', why: 'Soigneur de Feu : Devotion et son Vœu protecteur.',
      ps: { n: 'Dévotion', d: 'Soins +25 % et régénère 3 % PV par tour.', f: { healBoost: 0.25, regen: 0.03 } },
      sk: [
        { n: 'Flamme Douce', o: 'Vow', d: 'Attaque un ennemi et soigne l\'allié le plus blessé.', t: 'e', p: 0.8, healLow: 0.6, a: 'magic' },
        { n: 'Vœu', o: 'Vow', d: 'Soigne toute l\'équipe et lui donne Régénération 2 tours.', t: 'aa', heal: 0.8, st: [['regen', 2, 1]], cd: 3, a: 'heal' },
        { n: 'Serment', o: 'Vow', d: 'Ramène un allié K.O. à 40 % PV (ou le soigne fortement).', t: 'dead', heal: 1.3, revive: 0.4, cd: 4, a: 'heal' },
      ] },
    biroutelee: { ref: 'Greed', src: 'nom', why: 'Assassin de Feu épique : Greed brûle tout (Festering Flame, Firestorm).',
      ps: { n: 'Avidité', d: '+25 % de dégâts contre les ennemis qui brûlent.', f: { burnBonusSelf: 0.25 } },
      sk: [
        { n: 'Trait de Feu', o: 'Firebolt', d: 'Attaque un ennemi et le brûle (25 % des dégâts).', t: 'e', p: 1.0, dot: ['brule', 0.25, 2], a: 'dash' },
        { n: 'Flamme Purulente', o: 'Festering Flame', d: 'Brûle fortement un ennemi (80 % des dégâts sur 3 tours) en contournant le tank.', t: 'e', p: 1.4, dot: ['brule', 0.8, 3], pt: 1, cd: 3, a: 'magic' },
        { n: 'Tempête de Feu', o: 'Firestorm', d: 'Attaque tous les ennemis et les brûle (40 % des dégâts).', t: 'ae', p: 0.9, dot: ['brule', 0.4, 2], cd: 3, a: 'magic' },
      ] },
    bitezilla: { ref: 'Defiance', src: 'nom', why: 'Monstre de Feu mythique : Defiance, le dragon de Feu (Dragon Breath, Volcanic Outburst).',
      ps: { n: 'Défi', d: 'Commence avec un bouclier de 20 % PV et renvoie 15 % des dégâts.', f: { startShield: 0.2, reflect: 0.15 } },
      sk: [
        { n: 'Pique Caudale', o: 'Tail Spike', d: 'Attaque un ennemi et réduit sa défense 1 tour.', t: 'e', p: 1.0, st: [['faible', 1, 1]], a: 'slam' },
        { n: 'Souffle du Dragon', o: 'Dragon Breath', d: 'Attaque tous les ennemis et les brûle (30 % des dégâts). Provoque 2 tours.', t: 'ae', p: 0.9, dot: ['brule', 0.3, 2], sst: [['provoc', 2]], cd: 3, a: 'magic', fx: 'beam' },
        { n: 'Éruption', o: 'Volcanic Outburst', d: 'Énorme attaque sur tous les ennemis.', t: 'ae', p: 1.4, cd: 4, a: 'slam', fx: 'bigbang' },
      ] },
    zizitop: { ref: 'Wrath', src: 'nom', why: 'Forme secrète de Feu : Wrath (Flames of Fury, Supernova).',
      ps: { n: 'Courroux', d: '+10 % d\'attaque pour toute l\'équipe.', f: { auraAtk: 0.1 } },
      sk: [
        { n: 'Tranche Infernale', o: 'Inferno Slice', d: 'Attaque un ennemi et le brûle.', t: 'e', p: 1.0, dot: ['brule', 0.3, 2], a: 'melee' },
        { n: 'Flammes de Fureur', o: 'Flames of Fury', d: 'Augmente l\'attaque de tous les alliés 2 tours.', t: 'aa', st: [['raide', 2, 1]], cd: 3, a: 'buff' },
        { n: 'Supernova', o: 'Supernova', d: 'Attaque tous les ennemis très fort.', t: 'ae', p: 1.05, cd: 3, a: 'magic', fx: 'bigbang' },
      ] },

    /* ===================== BOIS ===================== */
    zizi: { ref: 'Anxious', src: 'nom', why: 'Petit assassin de Bois nerveux : Anxious (Jitters, Restless Strike), présent sur ta capture d\'équipe.',
      ps: { n: 'Nerveux', d: 'Commence le combat avec 40 % de jauge de tour.', f: { first: 0.4 } },
      sk: [
        { n: 'Petit Coup', o: 'Poke', d: 'Attaque un ennemi.', t: 'e', p: 1.0, a: 'dash' },
        { n: 'Tremblote', o: 'Jitters', d: 'Gagne Glissant (50 % d\'esquive) 2 tours et rejoue aussitôt.', t: 's', sst: [['esquive', 2]], extra: 1, cd: 3, a: 'buff' },
        { n: 'Frappe Agitée', o: 'Restless Strike', d: 'Frappe 3 fois des ennemis au hasard. 35 % de saignement par coup.', t: 'r', hits: 3, p: 0.6, st: [['saigne', 3, 0.35]], cd: 3, a: 'dash' },
      ] },
    zgeg: { ref: 'Curious', src: 'nom', why: 'Berserker de Bois aux griffes : Curious (Claw, Scratch, Wild Flurry).',
      ps: { n: 'Curiosité', d: '+10 % de chances de critique.', f: { crit: 0.1 } },
      sk: [
        { n: 'Griffure', o: 'Scratch', d: 'Attaque un ennemi et le fait saigner (20 % des dégâts).', t: 'e', p: 1.0, dot: ['saigne', 0.2, 2], a: 'melee' },
        { n: 'Coup de Griffe', o: 'Claw', d: 'Attaque un ennemi et réduit sa défense 2 tours.', t: 'e', p: 1.5, st: [['faible', 2, 1]], cd: 3, a: 'melee' },
        { n: 'Rafale Sauvage', o: 'Wild Flurry', d: 'Frappe 4 fois des ennemis au hasard.', t: 'r', hits: 4, p: 0.55, cd: 3, a: 'melee' },
      ] },
    morpion: { ref: 'Cringe', src: 'nom', why: 'Petit Bois sournois qui immobilise : Cringe (Constricting Vines, Watermelon Seed).',
      ps: { n: 'Gênant', d: 'Ses attaques ont 25 % de chances d\'irriter (poison).', f: {}, onHit: ['irrite', 3, 0.25] },
      sk: [
        { n: 'Gifle de Vrille', o: 'Tendril Slap', d: 'Attaque un ennemi.', t: 'e', p: 1.0, a: 'dash' },
        { n: 'Pépin de Pastèque', o: 'Watermelon Seed', d: 'Attaque un ennemi en contournant le tank et l\'irrite (poison) 3 tours.', t: 'e', p: 1.3, pt: 1, st: [['irrite', 3, 1, 2]], cd: 3, a: 'magic' },
        { n: 'Lianes Étrangleuses', o: 'Constricting Vines', d: 'Attaque un ennemi et l\'étourdit 1 tour.', t: 'e', p: 1.2, st: [['mou', 1, 1]], cd: 4, a: 'magic' },
      ] },
    bistouquette: { ref: 'Merry', src: 'nom', why: 'Soigneuse de Bois : Merry, support de Bois (Cleanse, Rejuvenate), sur ta capture d\'équipe.',
      ps: { n: 'Gaieté', d: 'Soins +20 %.', f: { healBoost: 0.2 } },
      sk: [
        { n: 'Ding Dong', o: 'Ding Dong', d: 'Attaque un ennemi et soigne l\'allié le plus blessé.', t: 'e', p: 0.8, healLow: 0.6, a: 'magic' },
        { n: 'Purification', o: 'Cleanse', d: 'Retire les affaiblissements de toute l\'équipe et la soigne un peu.', t: 'aa', heal: 0.4, cleanse: 1, cd: 3, a: 'heal' },
        { n: 'Rajeunissement', o: 'Rejuvenate', d: 'Soigne fortement un allié et lui donne Régénération 3 tours.', t: 'a', heal: 1.5, st: [['regen', 3, 1]], cd: 3, a: 'heal' },
      ] },
    boutdchou: { ref: 'Jealous', src: 'nom', why: 'Barde de Bois : Jealous revendique (Verdant Claim) et arrose de feuilles (Leaf Volley).',
      ps: { n: 'Jalousie', d: 'Ses attaques ont 20 % de chances de réduire l\'attaque de la cible.', f: {}, onHit: ['atkbas', 1, 0.2] },
      sk: [
        { n: 'Volée de Feuilles', o: 'Leaf Volley', d: 'Frappe 2 fois des ennemis au hasard.', t: 'r', hits: 2, p: 0.55, a: 'magic' },
        { n: 'Revendication', o: 'Verdant Claim', d: 'Retire 1 amélioration d\'un ennemi et augmente l\'attaque de toute l\'équipe 2 tours.', t: 'e', p: 0.8, strip: 1, allySt: [['raide', 1]], cd: 3, a: 'magic' },
        { n: 'Éclats Verts', o: 'Fragment Burst', d: 'Attaque tous les ennemis et réduit leur défense 2 tours.', t: 'ae', p: 0.7, st: [['faible', 2, 1]], cd: 3, a: 'magic' },
      ] },
    pinocchibre: { ref: 'Mischief', src: 'nom', why: 'Mage de Bois farceur et menteur : Mischief (Ambush, Copycat).',
      ps: { n: 'Espièglerie', d: '15 % d\'esquive.', f: { dodge: 0.15 } },
      sk: [
        { n: 'Frappe Épineuse', o: 'Thorn Strike', d: 'Attaque un ennemi et l\'irrite (poison) 2 tours.', t: 'e', p: 1.0, st: [['irrite', 2, 0.5]], a: 'magic' },
        { n: 'Embuscade', o: 'Ambush', d: 'Attaque un ennemi en contournant le tank. Dégâts x1,5 s\'il n\'a pas encore joué de tour.', t: 'e', p: 1.8, pt: 1, ambush: 1.5, cd: 3, a: 'dash' },
        { n: 'Copieur', o: 'Copycat', d: 'Copie les améliorations d\'un ennemi : gagne Raideur et Capoté 2 tours, puis l\'attaque.', t: 'e', p: 1.4, sst: [['raide', 2], ['blinde', 2]], cd: 3, a: 'magic' },
      ] },
    burnasse: { ref: 'Apathy', src: 'capture', why: 'Combattant résistant : Apathy (tes captures : Hoof Strike, Impale, Ram, passif « retire un affaiblissement chaque tour »). Aucun tank de Bois documenté.',
      ps: { n: 'Indifférence', d: 'Retire un affaiblissement au début de chacun de ses tours.', f: { cleanseTurn: 1 } },
      sk: [
        { n: 'Coup de Sabot', o: 'Hoof Strike', d: 'Attaque un ennemi et réduit sa défense 1 tour.', t: 'e', p: 1.0, st: [['faible', 1, 1]], a: 'slam' },
        { n: 'Empalement', o: 'Impale', d: 'Attaque un ennemi en ignorant 20 % de sa défense.', t: 'e', p: 1.85, pierce: 0.2, cd: 3, a: 'melee' },
        { n: 'Bélier', o: 'Ram', d: 'Attaque un ennemi et l\'étourdit 1 tour. Dégâts x1,5 sur les cibles qui ne peuvent pas être étourdies.', t: 'e', p: 2.15, st: [['mou', 1, 1]], unstun: 1.5, cd: 3, a: 'dash' },
      ] },
    chibrosaure: { ref: 'Malice', src: 'guide', why: 'Berserker de Bois épique : Malice, attaquant de Bois officiel à combos.',
      base: [35, 25, 30, 20],
      ps: { n: 'Préméditation', o: 'Premeditation', d: 'Sabotage débloque Lacérer ; Déchirer débloque Décimer. Le coup débloqué est joué au tour suivant.', f: {} },
      sk: [
        { n: 'Éraflure', o: 'Scrape', d: 'Attaque un ennemi et le fait saigner (15 % des dégâts).', t: 'e', p: 1.0, dot: ['saigne', 0.15, 2], a: 'melee' },
        { n: 'Sabotage', o: 'Sabotage', d: 'Attaque un ennemi et réduit sa défense 2 tours. Débloque Lacérer.', t: 'e', p: 1.0, st: [['faible', 2, 1]], chain: 'riptoshreds', cd: 4, a: 'melee' },
        { n: 'Déchirer', o: 'Tear Asunder', d: 'Attaque tous les ennemis et réduit leur défense 2 tours. Débloque Décimer.', t: 'ae', p: 0.7, st: [['faible', 2, 1]], chain: 'decimate', cd: 4, a: 'slam' },
      ] },
    popol: { ref: 'Wonder', src: 'nom', why: 'Soigneur légendaire de Bois : Wonder (Big Dream, Germinate, Sylvan Pulse).',
      ps: { n: 'Émerveillement', d: 'Soins +30 % et régénère 3 % PV par tour.', f: { healBoost: 0.3, regen: 0.03 } },
      sk: [
        { n: 'Pulsation Sylvestre', o: 'Sylvan Pulse', d: 'Attaque un ennemi et soigne l\'allié le plus blessé.', t: 'e', p: 1.0, healLow: 0.85, a: 'magic' },
        { n: 'Germination', o: 'Germinate', d: 'Donne Régénération 3 tours et un bouclier à toute l\'équipe.', t: 'aa', sh: 0.12, st: [['regen', 3, 1]], cd: 3, a: 'heal' },
        { n: 'Grand Rêve', o: 'Big Dream', d: 'Soigne toute l\'équipe et retire ses affaiblissements.', t: 'aa', heal: 1.0, cleanse: 1, cd: 4, a: 'heal' },
      ] },

    /* ===================== TERRE ===================== */
    kiki: { ref: 'Nostalgia', src: 'nom', why: 'Soigneur de Terre : Nostalgia (Warm Dream = soin, Dissolve = purification).',
      ps: { n: 'Souvenirs', d: 'Soins +20 %.', f: { healBoost: 0.2 } },
      sk: [
        { n: 'Tape Réconfortante', o: 'Warm Dream', d: 'Attaque un ennemi et soigne l\'allié le plus blessé.', t: 'e', p: 0.75, healLow: 0.6, a: 'melee' },
        { n: 'Rêve Chaud', o: 'Warm Dream', d: 'Soigne fortement un allié.', t: 'a', heal: 1.8, cd: 3, a: 'heal' },
        { n: 'Dissolution', o: 'Dissolve', d: 'Soigne toute l\'équipe et retire 1 affaiblissement à chacun.', t: 'aa', heal: 0.7, cleanse: 1, cd: 3, a: 'heal' },
      ] },
    teub: { ref: 'Resistance', src: 'nom', why: 'Gardien de Terre : Resistance est un tank de Terre (icône bouclier sur ta capture d\'équipe).',
      ps: { n: 'Résistance', d: '+10 % PV et immunisé à l\'irritation.', f: { hp: 0.1, poisonImm: 1 } },
      sk: [
        { n: 'Géo-Écrasement', o: 'Geosquash', d: 'Attaque un ennemi et le ralentit 1 tour.', t: 'e', p: 1.15, st: [['lent', 1, 1]], a: 'slam' },
        { n: 'Ancrage', o: 'Grounding', d: 'Provoque 2 tours, devient Capoté (-40 % de dégâts) 2 tours.', t: 's', sst: [['provoc', 2], ['blinde', 2]], cd: 3, a: 'buff' },
        { n: 'Seconde Peau', o: 'Repurpose', d: 'Transforme ses affaiblissements en bouclier : se purifie et gagne un bouclier de 30 % PV.', t: 's', sh: 0.4, cleanse: 1, cd: 3, a: 'buff' },
      ] },
    speleo: { ref: 'Salty', src: 'nom', why: 'Gardien de Terre à croûte : Salty (Hard Crust).',
      ps: { n: 'Salé', d: 'Renvoie 20 % des dégâts subis.', f: { reflect: 0.2 } },
      sk: [
        { n: 'Coup de Sel', o: 'Hard Crust', d: 'Attaque un ennemi.', t: 'e', p: 1.0, a: 'slam' },
        { n: 'Croûte Dure', o: 'Hard Crust', d: 'Tous les alliés sont Capotés (-40 % de dégâts) 2 tours.', t: 'aa', st: [['blinde', 2, 1]], cd: 4, a: 'buff' },
        { n: 'Provocation Salée', o: 'Hard Crust', d: 'Provoque 2 tours et gagne un bouclier.', t: 's', sh: 0.25, sst: [['provoc', 2]], cd: 3, a: 'buff' },
      ] },
    bigorneau: { ref: 'Rancor', src: 'guide', why: 'Assassin de Terre à pinces : Rancor, attaquant de Terre officiel (Pincer Strike).',
      base: [36, 25, 28, 21],
      ps: { n: 'Assaut Implacable', o: 'Relentless Assault', d: 'Attaque augmentée au 1er tour. Si une compétence inflige plus de 50 % des PV max (10 % sur un boss), elle ne se recharge pas et l\'attaque augmente 1 tour.', f: { relentless: 1 } },
      sk: [
        { n: 'Coup de Pince', o: 'Pincer Strike', d: 'Frappe 2 fois un ennemi.', t: 'e', p: 0.6, hits: 2, a: 'melee' },
        { n: 'Perforation', o: 'Impaling Stab', d: 'Attaque un ennemi en ignorant 30 % de sa défense, +10 % par affaiblissement.', t: 'e', p: 1.6, pierce: 0.3, debPierce: 0.1, cd: 3, a: 'dash' },
        { n: 'Tourbillon Barbelé', o: 'Barbed Whirl', d: 'Attaque tous les ennemis ; frappe une fois de plus ceux qui ont un affaiblissement.', t: 'ae', p: 0.7, debExtra: 1, cd: 3, a: 'slam' },
      ] },
    zigoto: { ref: 'Denial', src: 'guide', why: 'Barde de Terre farceur : Denial, support de Terre officiel.',
      base: [27, 25, 34, 24],
      ps: { n: 'Non Merci', o: 'No Thanks', d: 'Annule tous les dégâts de la première attaque ennemie.', f: { firstBlock: 1 } },
      sk: [
        { n: 'Sonde', o: 'Probe', d: 'Attaque un ennemi et réduit ses soins reçus 1 tour.', t: 'e', p: 1.0, st: [['antisoin', 1, 1]], a: 'magic' },
        { n: 'Canon à Boue', o: 'Sludge Cannon', d: 'Réduit l\'attaque d\'un ennemi 2 tours, puis l\'attaque une fois de plus par affaiblissement.', t: 'e', p: 0.6, st: [['atkbas', 2, 1]], debHits: 1, cd: 3, a: 'magic' },
        { n: 'Sables Mouvants', o: 'Quicksand', d: 'Attaque tous les ennemis, réduit leur vitesse 2 tours et prolonge leurs affaiblissements d\'1 tour.', t: 'ae', p: 0.6, st: [['lent', 2, 1]], extend: 1, cd: 3, a: 'magic' },
      ] },
    prepuce: { ref: 'Sanctimony', src: 'nom', why: 'Mage de Terre épique : Sanctimony (Earth Blast, Fracture).',
      ps: { n: 'Sainteté', d: '+10 % d\'attaque et +10 % de défense.', f: {}, m: { atk: 0.1, def: 0.1 } },
      sk: [
        { n: 'Lame de Pierre', o: 'Stone Slash', d: 'Attaque un ennemi.', t: 'e', p: 1.0, a: 'magic' },
        { n: 'Fracture', o: 'Fracture', d: 'Attaque un ennemi et réduit fortement sa défense 2 tours.', t: 'e', p: 1.5, st: [['faible', 2, 1]], cd: 3, a: 'magic' },
        { n: 'Explosion Tellurique', o: 'Earth Blast', d: 'Attaque tous les ennemis.', t: 'ae', p: 1.0, cd: 3, a: 'magic', fx: 'shock' },
      ] },
    debandade: { ref: 'Sloth', src: 'nom', why: 'Forme secrète de Terre, mollesse incarnée : Sloth (Crush, Shockwave).',
      ps: { n: 'Paresse', d: '+20 % PV.', f: { hp: 0.2 } },
      sk: [
        { n: 'Écrasement', o: 'Crush', d: 'Attaque un ennemi. 25 % de chances de l\'étourdir.', t: 'e', p: 1.0, st: [['mou', 1, 0.25]], a: 'slam' },
        { n: 'Onde de Choc', o: 'Shockwave', d: 'Attaque tous les ennemis et les ralentit 2 tours.', t: 'ae', p: 1.0, st: [['lent', 2, 1]], cd: 3, a: 'slam', fx: 'shock' },
        { n: 'Grand Écrasement', o: 'Crush', d: 'Attaque un ennemi très fort et l\'étourdit 1 tour.', t: 'e', p: 2.0, st: [['mou', 1, 1]], unstun: 1.5, cd: 4, a: 'slam' },
      ] },

    /* ===================== MÉTAL ===================== */
    quequette: { ref: 'Envy', src: 'nom', why: 'Mage de Métal commun : Envy (Dark Blast, Gaslight, Shadowflame).',
      ps: { n: 'Envie', d: '+10 % de dégâts.', f: { dmgUp: 0.1 } },
      sk: [
        { n: 'Explosion Sombre', o: 'Dark Blast', d: 'Attaque un ennemi.', t: 'e', p: 1.0, a: 'magic' },
        { n: 'Manipulation', o: 'Gaslight', d: 'Attaque un ennemi, réduit son attaque 2 tours. 30 % de chances de l\'étourdir.', t: 'e', p: 1.3, st: [['atkbas', 2, 1], ['mou', 1, 0.3]], cd: 3, a: 'magic' },
        { n: 'Flamme d\'Ombre', o: 'Shadowflame', d: 'Attaque tous les ennemis et les brûle (30 % des dégâts).', t: 'ae', p: 0.85, dot: ['brule', 0.3, 2], cd: 3, a: 'magic' },
      ] },
    astrobite: { ref: 'Disdain', src: 'nom', why: 'Mage de Métal : Disdain empoisonne et corrode (Toxify, Corrosive Blast).',
      ps: { n: 'Dédain', d: '+20 % de dégâts sur les ennemis irrités.', f: { poisonBonus: 0.2 } },
      sk: [
        { n: 'Embrochage', o: 'Skewer', d: 'Attaque un ennemi en ignorant 15 % de sa défense.', t: 'e', p: 1.0, pierce: 0.25, a: 'magic' },
        { n: 'Toxification', o: 'Toxify', d: 'Irrite (poison) un ennemi 3 tours, 3 cumuls.', t: 'e', p: 0.5, st: [['irrite', 3, 1, 3]], cd: 3, a: 'magic' },
        { n: 'Explosion Corrosive', o: 'Corrosive Blast', d: 'Attaque tous les ennemis et réduit leur défense 2 tours.', t: 'ae', p: 0.95, st: [['faible', 2, 1]], cd: 3, a: 'magic' },
      ] },
    chibrator: { ref: 'Judgement', src: 'nom', why: 'Gardien de Métal robotique : Judgement (Steel Whirl, Tail Lash, Vertical Plummet).',
      ps: { n: 'Jugement', d: 'Commence avec un bouclier de 15 % PV, -10 % de dégâts subis.', f: { startShield: 0.15, dmgRed: 0.1 } },
      sk: [
        { n: 'Coup de Queue', o: 'Tail Lash', d: 'Attaque un ennemi et réduit son attaque 1 tour.', t: 'e', p: 1.0, st: [['atkbas', 1, 1]], a: 'slam' },
        { n: 'Tourbillon d\'Acier', o: 'Steel Whirl', d: 'Attaque tous les ennemis et provoque 2 tours.', t: 'ae', p: 0.7, sst: [['provoc', 2]], sh: 0, cd: 3, a: 'slam' },
        { n: 'Chute Verticale', o: 'Vertical Plummet', d: 'Attaque un ennemi très fort et l\'étourdit 1 tour.', t: 'e', p: 1.7, st: [['mou', 1, 1]], cd: 4, a: 'slam' },
      ] },
    trique: { ref: 'Paranoia', src: 'nom', why: 'Barde de Métal : Paranoia aiguise (Sharpen) et sème le doute (Conspiracy Theory), sur ta capture d\'équipe.',
      ps: { n: 'Paranoïa', d: '15 % d\'esquive.', f: { dodge: 0.15 } },
      sk: [
        { n: 'Petite Pique', o: 'Sharpen', d: 'Attaque un ennemi.', t: 'e', p: 1.0, a: 'magic' },
        { n: 'Aiguisage', o: 'Sharpen', d: 'Augmente l\'attaque d\'un allié 2 tours et le fait rejouer tout de suite.', t: 'a', st: [['raide', 2, 1]], gauge: 1, cd: 3, a: 'buff' },
        { n: 'Théorie du Complot', o: 'Conspiracy Theory', d: 'Réduit l\'attaque et la vitesse de tous les ennemis 2 tours.', t: 'ae', p: 0.4, st: [['atkbas', 2, 1], ['lent', 2, 1]], cd: 4, a: 'magic' },
      ] },
    phallussine: { ref: 'Spite', src: 'capture', why: 'Assassin de Métal : Spite (tes captures de combat : Laser, Backstab).',
      ps: { n: 'Rancune', d: '+15 % de chances de critique.', f: { crit: 0.15 } },
      sk: [
        { n: 'Griffe de Fer', o: 'Iron Claw', d: 'Attaque un ennemi.', t: 'e', p: 1.0, a: 'dash' },
        { n: 'Laser de Rancune', o: 'Laser', d: 'Attaque un ennemi et réduit ses soins reçus 2 tours.', t: 'e', p: 1.8, st: [['antisoin', 2, 1]], cd: 3, a: 'magic', fx: 'beam' },
        { n: 'Coup dans le Dos', o: 'Backstab', d: 'Attaque un ennemi. Peut contourner le tank.', t: 'e', p: 2.0, pt: 1, cd: 3, a: 'dash' },
      ] },
    zoblunaire: { ref: 'Chastity', src: 'guide', why: 'Soigneur de Métal : Chastity, support de Métal officiel (bouclier + soin différé).',
      base: [25, 29, 34, 22],
      ps: { n: 'Rubans de Retenue', o: 'Ribbons of Restraint', d: 'Coup de Ruban et Dîme Écarlate réduisent l\'attaque de la cible 1 tour.', f: {} },
      sk: [
        { n: 'Coup de Ruban', o: 'Ribbon Lash', d: 'Attaque un ennemi et réduit son attaque 1 tour.', t: 'e', p: 1.0, st: [['atkbas', 1, 1]], a: 'magic' },
        { n: 'Barrière Sacrée', o: 'Sacred Barrier', d: 'Donne un bouclier à un allié et augmente sa défense 2 tours.', t: 'a', sh: 0.35, st: [['defup', 2, 1]], cd: 3, a: 'buff' },
        { n: 'Dîme Écarlate', o: 'Crimson Tithe', d: 'Marque tous les ennemis et réduit leur attaque. 2 tours plus tard : dégâts et soin de l\'équipe. Doublé contre un ennemi seul.', t: 'ae', p: 0, dime: 1.0, st: [['atkbas', 1, 1]], cd: 3, a: 'magic' },
      ] },
    glandalf: { ref: 'Bummer', src: 'guide', why: 'Mage de Métal à dégâts sur la durée : Bummer, attaquant de Métal officiel.',
      base: [35, 22, 29, 24],
      ps: { n: 'Mauvaises Ondes', o: 'Bad Vibes', d: 'Au début de chacun de ses tours, blesse tous les ennemis. Ces dégâts augmentent à chaque tour.', f: { badVibes: 0.2 } },
      sk: [
        { n: 'Coup de Crâne', o: 'Numbskull', d: 'Attaque un ennemi.', t: 'e', p: 1.1, a: 'magic' },
        { n: 'Dégonflage', o: 'Deflate', d: 'Attaque un ennemi, réduit sa défense et ajoute un tick de chacun de ses dégâts sur la durée.', t: 'e', p: 1.6, st: [['faible', 2, 1]], tickAll: 1, cd: 3, a: 'magic' },
        { n: 'Malaise Persistant', o: 'Lingering Malaise', d: 'Dégâts sur 5 tours. Si la cible meurt avant, le reste touche tous les ennemis.', t: 'e', p: 0.5, dot: ['malaise', 3.0, 5], cd: 3, a: 'magic' },
      ] },
    teubinator: { ref: 'Pride', src: 'nom', why: 'Berserker de Métal légendaire, rouleau compresseur : Pride (Pierce, Steamroll).',
      ps: { n: 'Orgueil', d: '+12 % d\'attaque, +10 % de dégâts critiques.', f: { critDmg: 0.1 }, m: { atk: 0.12 } },
      sk: [
        { n: 'Perçage', o: 'Pierce', d: 'Attaque un ennemi en ignorant 25 % de sa défense.', t: 'e', p: 1.0, pierce: 0.25, a: 'melee' },
        { n: 'Rouleau Compresseur', o: 'Steamroll', d: 'Attaque tous les ennemis et réduit leur défense 1 tour.', t: 'ae', p: 1.0, st: [['faible', 1, 1]], cd: 3, a: 'slam' },
        { n: 'Perce-Blindage', o: 'Pierce', d: 'Attaque très fort un ennemi en ignorant 50 % de sa défense.', t: 'e', p: 1.8, pierce: 0.5, cd: 3, a: 'melee' },
      ] },
    maitrezobi: { ref: 'Lust', src: 'nom', why: 'Mage de Métal légendaire : Lust (Alloy Burst, Blindside, Wrecking Ball).',
      ps: { n: 'Désir', d: '+15 % de chances de critique et 10 % de vol de vie.', f: { crit: 0.15, lifesteal: 0.1 } },
      sk: [
        { n: 'Éclat d\'Alliage', o: 'Alloy Burst', d: 'Attaque un ennemi.', t: 'e', p: 1.0, a: 'magic' },
        { n: 'Prise à Revers', o: 'Blindside', d: 'Attaque un ennemi en contournant le tank et l\'étourdit 1 tour.', t: 'e', p: 1.4, pt: 1, st: [['mou', 1, 1]], cd: 4, a: 'dash' },
        { n: 'Boulet de Démolition', o: 'Wrecking Ball', d: 'Attaque tous les ennemis.', t: 'ae', p: 1.1, cd: 3, a: 'slam', fx: 'shock' },
      ] },
    phallusdivin: { ref: 'Glee', src: 'nom', why: 'Barde légendaire protecteur : Glee (Earth Ward). Aucun support de Métal documenté.',
      ps: { n: 'Joie', d: 'Toute l\'équipe gagne +10 % d\'attaque.', f: { auraAtk: 0.1 } },
      sk: [
        { n: 'Jet de Boue', o: 'Mud Blast', d: 'Attaque un ennemi et le ralentit 1 tour.', t: 'e', p: 1.0, st: [['lent', 1, 1]], a: 'magic' },
        { n: 'Garde de Terre', o: 'Earth Ward', d: 'Donne un bouclier et +DÉF 2 tours à toute l\'équipe.', t: 'aa', sh: 0.15, st: [['defup', 2, 1]], cd: 3, a: 'buff' },
        { n: 'Montée de Pierre', o: 'Stone Surge', d: 'Augmente l\'attaque de toute l\'équipe 2 tours et attaque tous les ennemis.', t: 'ae', p: 0.6, allySt: [['raide', 2]], cd: 4, a: 'magic' },
      ] },
    comete: { ref: 'Desperate', src: 'nom', why: 'Assassin de Métal légendaire : Desperate (Frantic Lunge, Smooth Swipe).',
      ps: { n: 'Désespoir', d: '+40 % d\'attaque sous 50 % PV, commence avec 25 % de jauge.', f: { rageLow: 0.4, first: 0.25 } },
      sk: [
        { n: 'Coup de Mâchoire', o: 'Chomp', d: 'Attaque un ennemi et le fait saigner (20 % des dégâts).', t: 'e', p: 1.0, dot: ['saigne', 0.2, 2], a: 'dash' },
        { n: 'Balayage', o: 'Smooth Swipe', d: 'Attaque tous les ennemis.', t: 'ae', p: 0.85, cd: 3, a: 'dash' },
        { n: 'Fente Désespérée', o: 'Frantic Lunge', d: 'Attaque un ennemi en contournant le tank. Dégâts augmentés selon les PV perdus.', t: 'e', p: 1.7, pt: 1, lowHp: 1, cd: 3, a: 'dash' },
      ] },
    zeus: { ref: 'Higher Form Down Bad', src: 'guide', why: 'Berserker mythique ultra rapide : Higher Form Down Bad (toujours premier, vitesse = dégâts). Aucun Métal documenté de ce profil.',
      base: [28, 21, 38, 23],
      ps: { n: 'Éclair', o: 'Zooming', d: 'Joue toujours en premier au début du combat. Sa première attaque touche tous les ennemis.', f: { first: 1, zooming: 1 } },
      sk: [
        { n: 'Bond', o: 'Pounce', d: 'Attaque un ennemi. Chaque coup augmente les dégâts de Bond et de Ruée.', t: 'e', p: 0.85, stack: 0.08, a: 'dash' },
        { n: 'Ruée', o: 'Jungle Rush', d: 'Attaque un ennemi en ignorant 25 % de sa défense. Dégâts selon l\'attaque et la vitesse.', t: 'e', p: 1.2, pierce: 0.25, spdScale: 1, stack: 0, cd: 2, a: 'dash', fx: 'bolt' },
        { n: 'Poussée de Croissance', o: 'Growth Spurt', d: 'Augmente la vitesse de tous les alliés 2 tours (3 pour lui) et rejoue aussitôt.', t: 'aa', st: [['rapide', 2, 1]], extra: 1, cd: 3, a: 'buff' },
      ] },
    zigounette: { ref: 'Envy', src: 'nom', why: 'Forme secrète de Métal : variante d\'Envy (Shadowflame).',
      ps: { n: 'Infusion', d: 'Régénère 4 % PV par tour.', f: { regen: 0.04 } },
      sk: [
        { n: 'Flamme d\'Ombre', o: 'Shadowflame', d: 'Attaque un ennemi et le brûle.', t: 'e', p: 1.0, dot: ['brule', 0.3, 2], a: 'magic' },
        { n: 'Manipulation', o: 'Gaslight', d: 'Réduit l\'attaque de tous les ennemis 2 tours.', t: 'ae', p: 0.5, st: [['atkbas', 2, 1]], cd: 3, a: 'magic' },
        { n: 'Explosion Sombre', o: 'Dark Blast', d: 'Attaque un ennemi très fort.', t: 'e', p: 2.0, cd: 3, a: 'magic', fx: 'beam' },
      ] },

    /* ===================== EXCLUSIFS D'ÉVÉNEMENT ===================== */
    zobeclipse: { ref: 'Estrangement', src: 'nom', why: 'Mage légendaire d\'événement : Estrangement, mage draconique (Icebolt, Ice Breath, Draconic Roar). Aucun mage de Métal documenté libre.',
      ps: { n: 'Éclipse', d: '+15 % de dégâts et commence avec 20 % de jauge.', f: { dmgUp: 0.15, first: 0.2 } },
      sk: [
        { n: 'Trait Glacé', o: 'Icebolt', d: 'Attaque un ennemi. 30 % de chances de le ralentir.', t: 'e', p: 1.0, st: [['lent', 1, 0.3]], a: 'magic' },
        { n: 'Souffle Gelé', o: 'Ice Breath', d: 'Attaque tous les ennemis et les ralentit 2 tours.', t: 'ae', p: 0.9, st: [['lent', 2, 1]], cd: 3, a: 'magic', fx: 'beam' },
        { n: 'Rugissement Draconique', o: 'Draconic Roar', d: 'Réduit l\'attaque de tous les ennemis 2 tours et augmente celle de l\'équipe.', t: 'ae', p: 0.5, st: [['atkbas', 2, 1]], allySt: [['raide', 2]], cd: 4, a: 'magic' },
      ] },
    braisouille: { ref: 'Gluttony', src: 'nom', why: 'Berserker d\'événement qui dévore : Gluttony (Slash, Lacerate, Ravage). Aucun berserker de Feu documenté libre.',
      ps: { n: 'Gloutonnerie', d: '15 % de vol de vie.', f: { lifesteal: 0.15 } },
      sk: [
        { n: 'Entaille', o: 'Slash', d: 'Attaque un ennemi.', t: 'e', p: 1.05, a: 'melee' },
        { n: 'Lacération', o: 'Lacerate', d: 'Attaque un ennemi et le fait saigner (60 % des dégâts).', t: 'e', p: 1.4, dot: ['saigne', 0.6, 3], cd: 3, a: 'melee' },
        { n: 'Ravage', o: 'Ravage', d: 'Frappe 3 fois un ennemi. Dégâts x1,5 sous 40 % PV.', t: 'e', p: 0.7, hits: 3, ex: 1.5, cd: 3, a: 'melee' },
      ] },
  };
  // coups débloqués par les combos de Malice (Préméditation)
  G.SKILLS.riptoshreds = { n: 'Lacérer', o: 'Rip to Shreds', d: 'Frappe 3 fois. Dégâts accrus selon les PV max de la cible, saignement de 50 % des dégâts.', t: 'e', p: 0.6, hits: 3, maxHpDmg: 0.03, dot: ['saigne', 0.5, 2], a: 'melee' };
  G.SKILLS.decimate = { n: 'Décimer', o: 'Decimate', d: 'Frappe 2 fois tous les ennemis. +50 % de dégâts sous 50 % PV.', t: 'ae', p: 0.55, hits: 2, ex: 1.5, exAt: 0.5, a: 'slam' };

  // nouveaux statuts confirmés par la référence (attaque réduite, soins réduits, défense et vitesse augmentées)
  Object.assign(G.STATUS, {
    atkbas:   { n: 'Attaque réduite', ico: '<x-i class=ic-atkdown></x-i>', d: '-30 % d\'attaque.', bad: 1 },
    antisoin: { n: 'Soins réduits', ico: '<x-i class=ic-heartbroken></x-i>', d: 'Reçoit 50 % de soins en moins.', bad: 1 },
    rapide:   { n: 'Vitesse augmentée', ico: '<x-i class=ic-fast></x-i>', d: '+30 % de vitesse.', bad: 0 },
    malaise:  { n: 'Malaise', ico: '<x-i class=ic-poison></x-i>', d: 'Dégâts à chaque tour. S\'il meurt, le reste touche ses alliés.', bad: 1 },
    dime:     { n: 'Dîme', ico: '<x-i class=ic-target></x-i>', d: 'À la fin : dégâts, et l\'équipe adverse est soignée.', bad: 1 },
  });
  if (!G.STATUS.defup) G.STATUS.defup = { n: 'Défense augmentée', ico: '<x-i class=ic-shield></x-i>', d: '+40 % de DÉF.', bad: 0 };
  if (!G.STATUS.lent) G.STATUS.lent = { n: 'Ralenti', ico: '<x-i class=ic-snow></x-i>', d: '-30 % de vitesse.', bad: 1 };
  if (!G.STATUS.saigne) G.STATUS.saigne = { n: 'Saignement', ico: '<x-i class=ic-drop></x-i>', d: 'Perd des PV à chaque tour.', bad: 1, stack: 1, max: 5 };

  // installation : compétences et passifs uniques, profil de statistiques des Voidpets documentés
  G.KITS = K;
  for (const sid in K) {
    const sp = G.SPECIES[sid]; if (!sp) continue;
    const k = K[sid];
    sp.sk = k.sk.map((s, i) => { const id = `k_${sid}_${i}`; G.SKILLS[id] = Object.assign({ el: undefined }, s); delete G.SKILLS[id].el; return id; });
    const pid = 'p_' + sid; G.PASSIVES[pid] = { n: k.ps.n, d: k.ps.d, o: k.ps.o, f: Object.assign({}, k.ps.f), m: k.ps.m, onHit: k.ps.onHit };
    if (k.ps.onHit) { const [st] = k.ps.onHit; G.PASSIVES[pid].f['onHit_' + st] = k.ps.onHit[2]; }
    sp.ps = pid; sp.ref = k.ref; sp.refSrc = k.src; sp.refWhy = k.why;
    if (k.base) { const p = prof(...k.base); sp.mod = Object.assign({}, sp.mod || {}, p); }
  }
})(window.G);
