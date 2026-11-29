/* =========================================================
   CHIBRE QUEST — Données du jeu (contenu, équilibrage, lore)
   ========================================================= */
window.G = window.G || {};
(function (G) {
  'use strict';

  /* ---------- RARETÉS ---------- */
  G.RARITY = {
    C: { n: 'Commun', col: '#b8c4d6', mul: 1.0, ord: 0 },
    R: { n: 'Rare', col: '#4fb0ff', mul: 1.1, ord: 1 },
    E: { n: 'Épique', col: '#c065ff', mul: 1.22, ord: 2 },
    L: { n: 'Légendaire', col: '#ffb627', mul: 1.38, ord: 3 },
    M: { n: 'Mythique', col: '#ff4d7a', mul: 1.55, ord: 4 },
    S: { n: 'Secret', col: '#3dffd0', mul: 1.6, ord: 5 },
  };

  /* ---------- CLASSES ---------- */
  G.CLASSES = {
    TANK:      { n: 'Gardien', ico: '<x-i class=ic-shield></x-i>', hp: 125, atk: 14, def: 30, spd: 82,  crit: 0.05, anim: 'slam',  vic: 'flex' },
    ASSASSIN:  { n: 'Assassin', ico: '<x-i class=ic-dagger></x-i>', hp: 72,  atk: 24, def: 10, spd: 130, crit: 0.22, anim: 'dash',  vic: 'spin' },
    MAGE:      { n: 'Mage', ico: '<x-i class=ic-orb></x-i>', hp: 76,  atk: 26, def: 12, spd: 100, crit: 0.10, anim: 'magic', vic: 'float' },
    BERSERKER: { n: 'Berserker', ico: '<x-i class=ic-axe></x-i>', hp: 98,  atk: 24, def: 16, spd: 104, crit: 0.14, anim: 'melee', vic: 'flex' },
    SOIGNEUR:  { n: 'Soigneur', ico: '<x-i class=ic-heal></x-i>', hp: 88,  atk: 17, def: 16, spd: 100, crit: 0.05, anim: 'magic', vic: 'jump' },
    BARDE:     { n: 'Barde', ico: '<x-i class=ic-music></x-i>', hp: 86,  atk: 18, def: 18, spd: 112, crit: 0.08, anim: 'magic', vic: 'dance' },
  };

  /* ---------- TYPES (cycle de faiblesses) ---------- */
  // CHAUD > POILU > GLUANT > COSMIQUE > FROID > CHAUD
  G.TYPES = {
    CHAUD:    { n: 'Brûlant', ico: '<x-i class=ic-fire></x-i>', col: '#ff6a3d', beats: 'POILU',    why: 'Ça crame les poils' },
    POILU:    { n: 'Poilu', ico: '<x-i class=ic-leaf></x-i>', col: '#7ad04f', beats: 'GLUANT',   why: 'Les poils épongent tout' },
    GLUANT:   { n: 'Gluant', ico: '<x-i class=ic-flask></x-i>', col: '#c5e83b', beats: 'COSMIQUE', why: 'Ça colle aux étoiles' },
    COSMIQUE: { n: 'Cosmique', ico: '<x-i class=ic-sparkle></x-i>', col: '#b77bff', beats: 'FROID',    why: 'Le cosmos réchauffe' },
    FROID:    { n: 'Glacé', ico: '<x-i class=ic-snow></x-i>', col: '#6fd3ff', beats: 'CHAUD',    why: 'La douche froide calme tout' },
  };

  /* ---------- FACTIONS ---------- */
  G.FACTIONS = {
    GLAND:   { n: "L'Ordre du Gland", ico: '<x-i class=ic-shield></x-i>', bonus: { def: 0.12, hp: 0.08 }, d: 'Chevaliers droits dans leurs bottes.' },
    VELU:    { n: 'Les Velus Sauvages', ico: '<x-i class=ic-paw></x-i>', bonus: { atk: 0.12, spd: 0.04 }, d: 'Ils ne se rasent jamais. Jamais.' },
    PREPUCE: { n: 'La Confrérie du Prépuce', ico: '<x-i class=ic-orb></x-i>', bonus: { atk: 0.08, heal: 0.15 }, d: 'Des mages encapuchonnés très secrets.' },
    COSMIC:  { n: 'Les Circoncis du Néant', ico: '<x-i class=ic-planet></x-i>', bonus: { crit: 0.08, spd: 0.06 }, d: 'Venus du vide. Ils n\'ont rien à cacher.' },
  };

  /* ---------- STATUTS ---------- */
  G.STATUS = {
    mou:     { n: 'Mollesse', ico: '<x-i class=ic-stun></x-i>', d: 'Passe son tour. Trop mou pour agir.', bad: 1 },
    brule:   { n: 'Échauffement', ico: '<x-i class=ic-fire></x-i>', d: 'Perd 7% PV max par tour.', bad: 1 },
    irrite:  { n: 'Irritation', ico: '<x-i class=ic-poison></x-i>', d: 'Perd 4% PV max par tour et par cumul.', bad: 1, stack: 1 },
    gele:    { n: 'Rétréci', ico: '<x-i class=ic-snow></x-i>', d: '-30% ATK et -30% VIT. Douche froide.', bad: 1 },
    faible:  { n: 'Débandade', ico: '<x-i class=ic-defdown></x-i>', d: '-35% DÉF.', bad: 1 },
    raide:   { n: 'Raideur', ico: '<x-i class=ic-atkup></x-i>', d: '+35% ATK.', bad: 0 },
    blinde:  { n: 'Capoté', ico: '<x-i class=ic-bubble></x-i>', d: 'Subit 40% de dégâts en moins.', bad: 0 },
    esquive: { n: 'Glissant', ico: '<x-i class=ic-drop></x-i>', d: '50% de chance d\'esquiver.', bad: 0 },
    regen:   { n: 'Régénération', ico: '<x-i class=ic-regen></x-i>', d: 'Récupère 8% PV max par tour.', bad: 0 },
    provoc:  { n: 'Provocation', ico: '<x-i class=ic-mask></x-i>', d: 'Les ennemis sont obligés de le cibler.', bad: 0 },
    epine:   { n: 'Riposte', ico: '<x-i class=ic-leaf></x-i>', d: 'Renvoie 40% des dégâts subis.', bad: 0 },
  };

  /* ---------- COMPÉTENCES ----------
     t: e (ennemi) | ae (tous ennemis) | r (aléatoire, hits) | s (soi) | a (allié) | aa (tous alliés) | dead (allié KO ou blessé)
  */
  G.SKILLS = {
    // Attaques de base
    coupgland:  { n: 'Coup de Gland', d: 'Un bon coup de tête. Classique, efficace.', t: 'e', p: 1.0, a: 'melee' },
    pichenette: { n: 'Pichenette Sournoise', d: 'Rapide et vexante. 20% d\'Irritation.', t: 'e', p: 0.95, st: [['irrite', 2, 0.2]], a: 'dash' },
    etincelle:  { n: 'Étincelle Phallique', d: 'Un petit éclair magique tiré du bout.', t: 'e', p: 1.0, a: 'magic' },
    claque:     { n: 'Claque de Burnes', d: 'Rotation des hanches, impact dévastateur.', t: 'e', p: 1.1, a: 'melee' },
    tapesoin:   { n: 'Petite Tape Soignante', d: 'Frappe un ennemi et soigne l\'allié le plus blessé.', t: 'e', p: 0.7, healLow: 0.6, a: 'melee' },
    faussenote: { n: 'Fausse Note', d: 'Un couac atroce. 30% de Débandade (-DÉF).', t: 'e', p: 0.85, st: [['faible', 2, 0.3]], a: 'magic' },
    // Gardiens
    provoc:     { n: 'Regarde Mon Gland !', d: 'Provoque tous les ennemis 2 tours et gagne un bouclier.', t: 's', sh: 0.25, sst: [['provoc', 2]], cd: 3, a: 'buff' },
    capote:     { n: 'Capote Protectrice', d: 'Bouclier de latex sur un allié (35% des PV max du lanceur).', t: 'a', sh: 0.35, cd: 3, a: 'buff' },
    mur:        { n: 'Mur de Burnes', d: 'Tous les alliés sont Capotés (-40% dégâts) 2 tours.', t: 'aa', st: [['blinde', 2, 1]], cd: 4, a: 'buff' },
    slam:       { n: 'Écrasement Testiculaire', d: 'Saute et écrase tous les ennemis. 30% de Mollesse.', t: 'ae', p: 0.7, st: [['mou', 1, 0.3]], cd: 3, a: 'slam' },
    coupdeboule:{ n: 'Coup de Boule Royal', d: 'Dégâts basés sur la DÉF. Mollesse garantie.', t: 'e', p: 0.9, defScale: 1, st: [['mou', 1, 1]], cd: 4, a: 'melee' },
    epines:     { n: 'Poils Hérissés', d: 'Gagne Riposte 3 tours et un petit bouclier.', t: 's', sh: 0.15, sst: [['epine', 3]], cd: 4, a: 'buff' },
    // Assassins
    triplestab: { n: 'Triple Pique', d: '3 coups rapides sur des ennemis au hasard.', t: 'r', hits: 3, p: 0.55, cd: 2, a: 'dash' },
    executer:   { n: 'Coup du Lapin', d: 'Dégâts x2.2 sur une cible sous 40% PV.', t: 'e', p: 1.15, ex: 2.2, cd: 3, a: 'dash' },
    glissade:   { n: 'Glissade Lubrifiée', d: 'Frappe puis devient Glissant (50% esquive) 2 tours.', t: 'e', p: 0.85, sst: [['esquive', 2]], cd: 3, a: 'dash' },
    poison:     { n: 'Dard Venimeux', d: 'Inflige 3 cumuls d\'Irritation.', t: 'e', p: 0.6, st: [['irrite', 3, 1, 3]], cd: 3, a: 'dash' },
    ombre:      { n: 'Frappe de l\'Ombre', d: 'Ignore 70% de la DÉF, +30% de critique.', t: 'e', p: 1.4, pierce: 0.7, critB: 0.3, cd: 3, a: 'dash' },
    // Mages
    boule:      { n: 'Boule de Feu Testiculaire', d: 'Explose sur tous les ennemis. 40% Échauffement.', t: 'ae', p: 0.75, st: [['brule', 2, 0.4]], el: 'CHAUD', cd: 3, a: 'magic' },
    glace:      { n: 'Douche Glaciale', d: 'Rétrécit la cible (-ATK, -VIT) 2 tours.', t: 'e', p: 1.1, st: [['gele', 2, 1]], el: 'FROID', cd: 2, a: 'magic' },
    meteore:    { n: 'Pluie de Météorites Velues', d: '4 projectiles au hasard.', t: 'r', hits: 4, p: 0.5, cd: 3, a: 'magic' },
    laser:      { n: 'Rayon Prépucial', d: 'Un rayon dévastateur sur une seule cible.', t: 'e', p: 2.0, cd: 4, a: 'magic' },
    hypnose:    { n: 'Hypnose du Pendule', d: '70% de Mollesse sur la cible.', t: 'e', p: 0.6, st: [['mou', 1, 0.7]], cd: 3, a: 'magic' },
    gluant:     { n: 'Jet Gluant', d: 'Englue tous les ennemis : Rétréci et Irritation.', t: 'ae', p: 0.5, st: [['gele', 1, 0.5], ['irrite', 2, 0.6]], el: 'GLUANT', cd: 3, a: 'magic' },
    foudre:     { n: 'Foudre Olympienne', d: 'Frappe tous les ennemis. 25% de Mollesse.', t: 'ae', p: 1.05, st: [['mou', 1, 0.25]], el: 'COSMIQUE', cd: 3, a: 'magic' },
    // Berserkers
    rage:       { n: 'Raideur Maximale', d: 'Frappe et gagne Raideur (+35% ATK) 3 tours.', t: 'e', p: 1.0, sst: [['raide', 3]], cd: 3, a: 'melee' },
    tourbillon: { n: 'Tourbillon de Zgeg', d: 'Frappe tous les ennemis en tournant sur soi.', t: 'ae', p: 0.8, cd: 2, a: 'slam' },
    saignee:    { n: 'Morsure Vampirique', d: 'Frappe et récupère 60% des dégâts en PV.', t: 'e', p: 1.2, ls: 0.6, cd: 2, a: 'melee' },
    kamikaze:   { n: 'Charge Kamikaze', d: 'Dégâts énormes, mais perd 12% de ses PV.', t: 'e', p: 2.2, selfDmg: 0.12, cd: 3, a: 'dash' },
    fureur:     { n: 'Fureur Couillue', d: 'Plus il est blessé, plus ça fait mal (jusqu\'à x2).', t: 'e', p: 1.2, lowHp: 1, cd: 2, a: 'melee' },
    // Soigneurs
    soin:       { n: 'Pommade Miracle', d: 'Soigne fortement un allié.', t: 'a', heal: 1.7, cd: 1, a: 'heal' },
    soinzone:   { n: 'Massage Collectif', d: 'Soigne tous les alliés.', t: 'aa', heal: 0.85, cd: 3, a: 'heal' },
    purge:      { n: 'Bain Moussant', d: 'Purifie, soigne et donne Régénération à tous.', t: 'aa', heal: 0.45, cleanse: 1, st: [['regen', 2, 1]], cd: 4, a: 'heal' },
    resu:       { n: 'Bouche-à-Gland', d: 'Ressuscite un allié K.O. à 40% PV, sinon gros soin.', t: 'dead', revive: 0.4, heal: 2.2, cd: 5, a: 'heal' },
    tisane:     { n: 'Tisane aux Poils', d: 'Soigne un allié et lui donne Régénération 3 tours.', t: 'a', heal: 0.9, st: [['regen', 3, 1]], cd: 2, a: 'heal' },
    // Bardes
    chant:      { n: 'Hymne à la Trique', d: 'Tous les alliés gagnent Raideur 2 tours.', t: 'aa', st: [['raide', 2, 1]], cd: 3, a: 'buff' },
    solo:       { n: 'Solo de Gratte Endiablé', d: 'Dégâts de zone + 60% de Débandade.', t: 'ae', p: 0.65, st: [['faible', 2, 0.6]], cd: 3, a: 'magic' },
    berceuse:   { n: 'Berceuse Molle', d: '35% de Mollesse sur tous les ennemis.', t: 'ae', p: 0.3, st: [['mou', 1, 0.35]], cd: 4, a: 'magic' },
    accel:      { n: 'Tempo Accéléré', d: 'Un allié rejoue tout de suite et gagne Raideur.', t: 'a', gauge: 1, st: [['raide', 1, 1]], cd: 4, a: 'buff' },
    blague:     { n: 'Blague Graveleuse', d: 'Si nulle que l\'ennemi en souffre. 40% Mollesse.', t: 'e', p: 1.3, st: [['mou', 1, 0.4]], cd: 3, a: 'magic' },
    // Boss
    elastique:  { n: 'Élastique Claquant', d: 'CLAC ! 60% de Mollesse.', t: 'e', p: 1.4, st: [['mou', 1, 0.6]], cd: 2, a: 'melee' },
    lingesale:  { n: 'Odeur de Linge Sale', d: 'Irritation x2 sur toute l\'équipe.', t: 'ae', p: 0.55, st: [['irrite', 3, 0.9, 2]], cd: 3, a: 'magic' },
    essorage:   { n: 'Essorage 1400 Tours', d: 'Gros dégâts de zone.', t: 'ae', p: 1.1, cd: 4, a: 'slam' },
    pondre:     { n: 'Ponte de Morpions', d: 'Invoque un Morpion.', t: 's', summon: 'morpion', cd: 3, a: 'buff' },
    pincefatale:{ n: 'Pince Fatale', d: 'Grosse pince. Débandade garantie.', t: 'e', p: 1.6, st: [['faible', 2, 1]], cd: 2, a: 'melee' },
    capuche:    { n: 'Capuche Mystique', d: 'Se cache sous sa capuche : bouclier et esquive.', t: 's', sh: 0.1, sst: [['esquive', 1]], cd: 4, a: 'buff' },
    eruption:   { n: 'Éruption de Trique', d: 'Lave sur tout le monde. Échauffement.', t: 'ae', p: 1.0, st: [['brule', 3, 0.8]], el: 'CHAUD', cd: 3, a: 'slam' },
    mollesse:   { n: 'Mollesse Éternelle', d: 'Tous mous. Tous débandés.', t: 'ae', p: 0.8, st: [['mou', 1, 0.4], ['faible', 2, 0.6]], cd: 3, a: 'magic' },
    neant:      { n: 'Rayon du Néant Flasque', d: 'Ignore la moitié de la DÉF.', t: 'e', p: 2.3, pierce: 0.5, cd: 3, a: 'magic' },
    the:        { n: 'Petit Thé Désintégrant', d: 'Un thé à 9000 degrés.', t: 'ae', p: 1.2, st: [['brule', 2, 0.6]], cd: 3, a: 'magic' },
    // Attaques chargées des boss (annoncées un tour à l'avance, interruptibles)
    essorageult:{ n: 'ESSORAGE ULTIME 9000 TOURS', d: 'Toute l\'équipe passe à la machine.', t: 'ae', p: 1.6, st: [['mou', 1, 0.5]], a: 'slam', fx: 'shock' },
    nuee:       { n: 'NUÉE ROYALE DE MORPIONS', d: 'Une marée de morpions qui grattent.', t: 'ae', p: 1.3, st: [['irrite', 3, 1, 3]], summon: 'morpion', a: 'magic' },
    decalottage:{ n: 'DÉCALOTTAGE COSMIQUE', d: 'Un rayon d\'énergie pure.', t: 'ae', p: 1.8, pierce: 0.5, a: 'magic', fx: 'beam' },
    triqueeter: { n: 'TRIQUE ÉTERNELLE', d: 'Le volcan entre en éruption.', t: 'ae', p: 1.75, st: [['brule', 3, 1]], el: 'CHAUD', a: 'slam', fx: 'shock' },
    mollesseabs:{ n: 'MOLLESSE ABSOLUE', d: 'Plus rien ne tient debout.', t: 'ae', p: 1.6, st: [['mou', 1, 0.7], ['faible', 2, 1]], a: 'magic', fx: 'beam' },
    teatime:    { n: 'TEA TIME APOCALYPTIQUE', d: 'Earl Grey à la température du soleil.', t: 'ae', p: 1.75, st: [['brule', 2, 1]], a: 'magic' },
    devore:     { n: 'DÉVORATION', d: 'Le coffre referme sa mâchoire.', t: 'e', p: 2.6, a: 'melee' },
    eclatdore:  { n: 'ÉCLAT DORÉ ABSOLU', d: 'Brille si fort que ça fait mal.', t: 'ae', p: 1.7, st: [['faible', 2, 1]], a: 'magic', fx: 'beam' },
  };
  ['laser', 'neant'].forEach(k => { G.SKILLS[k].fx = 'beam'; });
  G.SKILLS.foudre.fx = 'bolt'; G.SKILLS.meteore.fx = 'meteor'; G.SKILLS.boule.fx = 'boom'; G.SKILLS.eruption.fx = 'shock';

  /* ---------- ULTIMES (jauge de Raideur) ---------- */
  G.ULTS = {
    TANK:      { n: 'Forteresse de Burnes', d: 'Bouclier massif pour toute l\'équipe, Capotés 2 tours, et provoque tous les ennemis.', t: 'aa', sh: 0.3, st: [['blinde', 2, 1]], sst: [['provoc', 2]], a: 'buff', fx: 'fortress' },
    ASSASSIN:  { n: 'Mille Piqûres', d: '7 frappes éclair sur des ennemis au hasard, +30% de critique.', t: 'r', hits: 7, p: 0.6, critB: 0.3, a: 'dash', fx: 'slash' },
    MAGE:      { n: 'Big Bang Testiculaire', d: 'Explosion cosmique sur tous les ennemis. 60% d\'Échauffement.', t: 'ae', p: 1.7, st: [['brule', 2, 0.6]], a: 'magic', fx: 'bigbang' },
    BERSERKER: { n: 'Rage Primale Absolue', d: 'Un coup monstrueux (x3.3) qui vole 50% des dégâts. Raideur 3 tours.', t: 'e', p: 3.3, ls: 0.5, sst: [['raide', 3]], a: 'melee', fx: 'rage' },
    SOIGNEUR:  { n: 'Miracle de la Pommade', d: 'Ressuscite tous les K.O. à 50%, soigne et purifie toute l\'équipe.', t: 'aa', heal: 1.3, cleanse: 1, reviveAll: 0.5, a: 'heal', fx: 'miracle' },
    BARDE:     { n: 'Concert Apocalyptique', d: 'Dégâts + 50% Mollesse sur tous les ennemis, Raideur et +50% de jauge pour les alliés.', t: 'ae', p: 0.9, st: [['mou', 1, 0.5]], allySt: [['raide', 2]], allyGauge: 500, a: 'magic', fx: 'concert' },
  };
  G.ULT_NAMES = {
    jeanmichel: 'Le Gland de la République', zeus: 'Colère du Mont Olympite', bitezilla: 'Souffle Atomique Testiculaire', zigounette: 'Thé de l\'Apocalypse',
    glandalf: 'Tu Ne Passeras Pas !', biroutelee: 'Dragon de Kung-Zob', teubinator: 'Hasta La Vista, Bitey', popol: 'La Soupe de Grand-Père',
    phallusdivin: 'Chœur des Anges Velus', comete: 'Pluie d\'Étoiles Filantes', maitrezobi: 'Puissante la Raideur Est', dardevil: 'Barbecue Infernal',
    prepuce: 'Cours Magistral Fatal', zizitop: 'Solo de Blues Interminable', debandade: 'Mollesse... Inversée !', bigorneau: 'Zoum Zoum Zoum',
    popaul: 'POPAUL SUPER SMASH', zboub: 'Zboub Protège Tout', kiki: 'Pommade Universelle', burnasse: 'Rebond Cosmique',
  };

  /* ---------- COMBOS DE STATUTS ---------- */
  G.COMBOS = [
    { n: 'Choc Thermique', ico: '<x-i class=ic-burst></x-i>', d: 'Attaque de Feu sur une cible Rétrécie : dégâts x1,5.' },
    { n: 'Vapeur', ico: '<x-i class=ic-fire></x-i>', d: 'Attaque d\'Eau sur une cible en Brûlure : dégâts x1,3, 60 % d\'Étourdissement.' },
    { n: 'Coup Bas', ico: '<x-i class=ic-atkup></x-i>', d: 'Frapper une cible en Mollesse : x1.25 dégâts.' },
    { n: 'Infection', ico: '<x-i class=ic-poison></x-i>', d: 'Attaque de Terre sur une cible empoisonnée : +2 cumuls de Poison.' },
    { n: 'Brise-Armure', ico: '<x-i class=ic-hammer></x-i>', d: 'Critique sur une cible en Débandade : x1.3 dégâts.' },
  ];

  /* ---------- PASSIFS ---------- */
  G.PASSIVES = {
    tenace:    { n: 'Increvable', d: 'Survit une fois par combat à un coup fatal.', f: { tenace: 1 } },
    vampire:   { n: 'Suceur de Vie', d: '12% de vol de vie.', f: { lifesteal: 0.12 } },
    epine:     { n: 'Peau d\'Oursin', d: 'Renvoie 15% des dégâts subis.', f: { reflect: 0.15 } },
    rapide:    { n: 'Démarrage en Trombe', d: 'Commence le combat avec 50% de jauge.', f: { first: 0.5 } },
    rage:      { n: 'Énervé du Gland', d: '+40% ATK sous 50% PV.', f: { rageLow: 0.4 } },
    regen:     { n: 'Auto-Pommade', d: 'Récupère 5% PV par tour.', f: { regen: 0.05 } },
    critique:  { n: 'Œil de Lynx', d: '+15% chance de critique, +30% dégâts critiques.', f: { crit: 0.15, critDmg: 0.3 } },
    esquive:   { n: 'Huilé', d: '15% de chance d\'esquive.', f: { dodge: 0.15 } },
    aura:      { n: 'Charisme Naturel', d: 'Tous les alliés gagnent +10% ATK.', f: { auraAtk: 0.1 } },
    poilu:     { n: 'Fourrure Épaisse', d: 'Immunisé à l\'Irritation. +10% PV.', f: { poisonImm: 1, hp: 0.1 } },
    vengeance: { n: 'Rancunier', d: 'Gagne Raideur quand un allié tombe.', f: { vengeance: 1 } },
    brulant:   { n: 'Toucher Brûlant', d: '25% d\'Échauffement à chaque attaque.', f: { burnOnHit: 0.25 } },
    assomme:   { n: 'Main Lourde', d: '12% de Mollesse à chaque attaque.', f: { stunOnHit: 0.12 } },
    soigneur:  { n: 'Mains de Fée', d: 'Soins +30%.', f: { healBoost: 0.3 } },
    bouclier:  { n: 'Toujours Couvert', d: 'Commence le combat avec un bouclier (20% PV).', f: { startShield: 0.2 } },
    chance:    { n: 'Bourses Pleines', d: '+15% d\'or gagné par l\'équipe.', f: { gold: 0.15 } },
    gentleman: { n: 'Gentleman Absolu', d: '+20% critique, +50% dégâts critiques, commence à 30% de jauge.', f: { crit: 0.2, critDmg: 0.5, first: 0.3 } },
  };

  /* ---------- NATURES (personnalités) ---------- */
  G.NATURES = [
    { n: 'Vantard', d: '+10% ATK, -10% DÉF', m: { atk: 0.1, def: -0.1 } },
    { n: 'Flasque', d: '+12% PV, -8% VIT', m: { hp: 0.12, spd: -0.08 } },
    { n: 'Nerveux', d: '+10% VIT, -10% DÉF', m: { spd: 0.1, def: -0.1 } },
    { n: 'Dur à Cuire', d: '+12% DÉF, -6% VIT', m: { def: 0.12, spd: -0.06 } },
    { n: 'Frileux', d: '+10% DÉF, -6% ATK', m: { def: 0.1, atk: -0.06 } },
    { n: 'Fier', d: '+8% critique', m: { crit: 0.08 } },
    { n: 'Paresseux', d: '+15% PV, -10% VIT', m: { hp: 0.15, spd: -0.1 } },
    { n: 'Chaud Bouillant', d: '+8% ATK, +5% VIT, -8% PV', m: { atk: 0.08, spd: 0.05, hp: -0.08 } },
    { n: 'Romantique', d: '+20% soins, -5% ATK', m: { heal: 0.2, atk: -0.05 } },
    { n: 'Équilibré', d: '+4% partout', m: { hp: 0.04, atk: 0.04, def: 0.04, spd: 0.04 } },
    { n: 'Timide', d: '+10% esquive, -5% ATK', m: { atk: -0.05 }, f: { dodge: 0.1 } },
    { n: 'Teigneux', d: '+12% ATK, -10% PV', m: { atk: 0.12, hp: -0.1 } },
  ];

  /* ---------- TALENTS (niveaux 5, 12, 20) ---------- */
  G.PERK_LEVELS = [5, 12, 20, 27];
  G.PERKS = {
    grosbras:  { n: 'Gros Bras', d: '+15% ATK', m: { atk: 0.15 } },
    cuir:      { n: 'Cuir Épais', d: '+18% DÉF', m: { def: 0.18 } },
    bourses:   { n: 'Grosses Bourses', d: '+18% PV', m: { hp: 0.18 } },
    turbo:     { n: 'Turbo-Zob', d: '+10% VIT', m: { spd: 0.1 } },
    precision: { n: 'Visée du Gland', d: '+12% critique', m: { crit: 0.12 } },
    vampirisme:{ n: 'Vampirisme', d: '+10% vol de vie', f: { lifesteal: 0.1 } },
    riposte:   { n: 'Riposte', d: 'Renvoie 15% des dégâts', f: { reflect: 0.15 } },
    increvable:{ n: 'Increvable', d: 'Survit à un coup fatal par combat', f: { tenace: 1 } },
    charisme:  { n: 'Charisme', d: 'Alliés +8% ATK', f: { auraAtk: 0.08 } },
    piment:    { n: 'Chaud Bouillant', d: '20% d\'Échauffement par attaque', f: { burnOnHit: 0.2 } },
    eclair:    { n: 'Départ Éclair', d: 'Commence avec 40% de jauge', f: { first: 0.4 } },
    sablier:   { n: 'Récup Express', d: '-1 tour de recharge sur toutes les compétences', f: { cdr: 1 } },
    latex:     { n: 'Latex Naturel', d: 'Commence avec un bouclier de 15%', f: { startShield: 0.15 } },
    huile:     { n: 'Huile d\'Olive', d: '+12% esquive', f: { dodge: 0.12 } },
    pommade:   { n: 'Pommade Perso', d: 'Régénère 4% PV par tour', f: { regen: 0.04 } },
    fee:       { n: 'Doigts de Fée', d: 'Soins +25%', f: { healBoost: 0.25 } },
    brutal:    { n: 'Brutal', d: '+40% dégâts critiques', f: { critDmg: 0.4 } },
    massue:    { n: 'Main Lourde', d: '10% de Mollesse par attaque', f: { stunOnHit: 0.1 } },
  };

  /* ---------- CRÉATURES ---------- */
  // lk = apparence. ex = extras. evo = formes suivantes (niv 10 / 20)
  const SP = [];
  function S(o) { SP.push(o); }

  S({ id: 'zboub', n: 'Zboub', c: 'TANK', t: 'FROID', f: 'GLAND', r: 'C', b: [0, 1],
    lk: { h: 205, s: 65, l: 62, w: 1.25, len: 0.9, eyes: 'round', mouth: 'smile', hat: 'helmet', wpn: 'shield' },
    sk: ['coupgland', 'provoc', 'capote'], ps: 'bouclier', pers: 'Loyal mais un peu lent',
    d: "Zboub n'est pas très malin, mais il est large. Très large. Il a trouvé son casque dans une poubelle et refuse de l'enlever, même pour dormir.",
    q: ['Zboub protège !', 'Tape pas mes copains !', 'Zboub pas content.'], v: 'Zboub content. Zboub dodo.',
    evo: [{ n: 'Zboub Blindé', lk: { hat: 'viking', w: 1.35 } }, { n: 'Sir Zboub de Fer', lk: { hat: 'crown', w: 1.45, h: 215, ex: ['cape'] } }] });

  S({ id: 'popaul', n: 'Popaul', c: 'BERSERKER', t: 'CHAUD', f: 'GLAND', r: 'C', b: [0, 3],
    lk: { h: 5, s: 75, l: 60, eyes: 'angry', mouth: 'fangs', hat: 'headband', wpn: 'axe' },
    sk: ['claque', 'rage', 'tourbillon'], ps: 'rage', pers: 'Colérique chronique',
    d: "Popaul a toujours été un peu sanguin. Il s'énerve quand on le regarde, quand on ne le regarde pas, et le mardi.",
    q: ['POPAUL SMASH !', 'Tu veux te battre ?! TU VEUX TE BATTRE ?!', 'GRAOU !'], v: "Qui c'est le patron ? C'EST POPAUL.",
    evo: [{ n: "Popaul l'Énervé", lk: { hat: 'mohawk', l: 55 } }, { n: 'Popaul Primal', lk: { hat: 'horns', len: 1.2, ex: ['flames'] } }] });

  S({ id: 'kiki', n: 'Kiki', c: 'SOIGNEUR', t: 'GLUANT', f: 'PREPUCE', r: 'C', b: [0, 2],
    lk: { h: 150, s: 55, l: 65, len: 0.85, eyes: 'cute', mouth: 'smile', hat: 'none', wpn: 'flask' },
    sk: ['tapesoin', 'soin', 'soinzone'], ps: 'soigneur', pers: 'Doux et très anxieux',
    d: "Kiki a fait trois semaines de médecine par correspondance. Il soigne tout avec de la pommade. Même les fractures. Surtout les fractures.",
    q: ['Ça va piquer un peu !', 'Bobo ? Pommade !', 'Respire, ça va aller !'], v: 'Tout le monde a bien mis sa pommade ?',
    evo: [{ n: 'Kiki Infirmier', lk: { hat: 'nurse' } }, { n: 'Docteur Kiki', lk: { hat: 'nurse', eyes: 'glasses', ex: ['aura'] } }] });

  S({ id: 'zizi', n: 'Petit Zizi', c: 'ASSASSIN', t: 'POILU', f: 'VELU', r: 'C', b: [0, 1],
    lk: { h: 95, s: 55, l: 55, len: 0.72, w: 0.85, eyes: 'angry', mouth: 'grin', hat: 'headband', wpn: 'daggers', hair: 1 },
    sk: ['pichenette', 'triplestab', 'glissade'], ps: 'rapide', pers: 'Complexé mais redoutable',
    d: "Tout le monde se moquait de Petit Zizi à cause de sa taille. Plus personne ne rit. Plus personne ne respire non plus, d'ailleurs.",
    q: ['La taille ne compte pas !', 'Trop rapide pour toi !', 'Qui a dit « petit » ?!'], v: 'Alors, qui est petit maintenant ?',
    evo: [{ n: 'Zizi Ninja', lk: { hat: 'ninja', h: 260, s: 30, l: 42 } }, { n: 'Grand Maître Zizi', lk: { hat: 'ninja', h: 260, s: 30, l: 42, mouth: 'beard', ex: ['aura'] } }] });

  S({ id: 'quequette', n: 'Quéquette', c: 'MAGE', t: 'COSMIQUE', f: 'PREPUCE', r: 'C', b: [0, 4],
    lk: { h: 280, s: 60, l: 66, eyes: 'round', mouth: 'o', hat: 'wizard', wpn: 'wand' },
    sk: ['etincelle', 'meteore', 'hypnose'], ps: 'critique', pers: 'Maladroite et enthousiaste',
    d: "Quéquette a raté l'examen d'entrée de l'Académie de Magie onze fois. Sa spécialité : les sorts qui explosent au mauvais endroit.",
    q: ['Abracadabite !', "Oups, c'était pas le bon sort !", 'Zizim salabim !'], v: "J'ai fait exprès ! ... Si si.",
    evo: [{ n: "Quéquette l'Apprentie", lk: { wpn: 'book' } }, { n: 'Archimage Quéquette', lk: { wpn: 'staff', mouth: 'beard', ex: ['stars'] } }] });

  S({ id: 'biroute', n: 'Biroute', c: 'BARDE', t: 'CHAUD', f: 'VELU', r: 'C', b: [0, 3],
    lk: { h: 25, s: 85, l: 60, eyes: 'shades', mouth: 'grin', hat: 'mohawk', wpn: 'guitar' },
    sk: ['faussenote', 'chant', 'solo'], ps: 'aura', pers: 'Rockeur incompris',
    d: "Biroute a monté un groupe : « Les Burnes de Feu ». Ils ont un seul fan. C'est sa mère. Elle est sourde.",
    q: ['UN, DEUX, TROIS, QUATRE !', "Ça c'est du ROCK !", 'Yeaaaah baby !'], v: 'Merci Slipland, vous êtes géniaux !',
    evo: [{ n: 'Biroute Rockstar', lk: { hat: 'afro', ex: ['flames'] } }] });

  S({ id: 'zgeg', n: 'Zgeg', c: 'BERSERKER', t: 'POILU', f: 'VELU', r: 'C', b: [1],
    lk: { h: 30, s: 45, l: 42, len: 1.05, eyes: 'angry', mouth: 'fangs', hat: 'none', wpn: 'hammer', hair: 2 },
    sk: ['claque', 'fureur', 'saignee'], ps: 'poilu', pers: 'Sauvage, grogne beaucoup',
    d: "Zgeg a été élevé par une meute de moumoutes sauvages. Il ne parle pas, il grogne. Il ne se lave pas, il... non, il ne se lave pas.",
    q: ['GRRRAAAH !', 'Zgeg... TAPER !', '*grogne poilument*'], v: '*grognement satisfait*',
    evo: [{ n: 'Zgeg Sauvage', lk: { hair: 3, hat: 'horns', w: 1.15 } }] });

  S({ id: 'teub', n: 'La Teub', c: 'TANK', t: 'GLUANT', f: 'GLAND', r: 'C', b: [1, 2],
    lk: { h: 120, s: 40, l: 50, w: 1.2, eyes: 'sleepy', mouth: 'flat', hat: 'cap', wpn: 'shield' },
    sk: ['coupgland', 'epines', 'slam'], ps: 'tenace', pers: 'Flemmarde légendaire',
    d: "La Teub est la bite la plus flemmarde de Slipland. Elle a survécu à toutes les catastrophes, principalement parce qu'elle dormait pendant.",
    q: ['Mmh... quoi ?', 'Laisse-moi dormir...', 'Bon. Si il faut.'], v: 'Bon. Je peux retourner dormir ?',
    evo: [{ n: 'Teub de Pierre', lk: { h: 30, s: 10, l: 55, spots: 1, w: 1.35 } }] });

  S({ id: 'paf', n: 'Paf le Chien', c: 'ASSASSIN', t: 'FROID', f: 'VELU', r: 'C', b: [0, 1],
    lk: { h: 35, s: 40, l: 70, eyes: 'cute', mouth: 'tongue', hat: 'ears', wpn: 'none' },
    sk: ['pichenette', 'executer', 'glissade'], ps: 'esquive', pers: 'Bon chien. Bonne bite.',
    d: "Paf est un bon chien. Paf est une bite. Paf est les deux. Personne ne comprend Paf, mais tout le monde aime Paf.",
    q: ['WOUF !', 'Paf ! Paf ! PAF !', '*renifle partout*'], v: '*remue la queue... enfin, lui-même*',
    evo: [{ n: 'Paf le Loup', lk: { h: 220, s: 15, l: 55, eyes: 'angry', mouth: 'fangs' } }] });

  S({ id: 'bistouquette', n: 'Bistouquette', c: 'SOIGNEUR', t: 'POILU', f: 'VELU', r: 'C', b: [1],
    lk: { h: 100, s: 50, l: 62, eyes: 'round', mouth: 'smile', hat: 'flower', wpn: 'staff', hair: 1 },
    sk: ['tapesoin', 'tisane', 'purge'], ps: 'regen', pers: 'Hippie bienveillante',
    d: "Bistouquette parle aux plantes. Les plantes ne répondent pas, mais Bistouquette est persuadée qu'elles l'aiment en secret.",
    q: ['Que la nature te soigne !', 'Respire les bonnes ondes !', 'Peace and zob.'], v: 'Câlin collectif ?',
    evo: [{ n: 'Bistouquette Druide', lk: { hat: 'antlers', ex: ['aura'] } }] });

  S({ id: 'morpion', n: 'Morpion', c: 'ASSASSIN', t: 'POILU', f: 'VELU', r: 'C', b: [1],
    lk: { h: 70, s: 35, l: 55, len: 0.6, w: 0.8, eyes: 'round', mouth: 'grin', hat: 'none', wpn: 'claws', ex: ['crab'] },
    sk: ['pichenette', 'poison', 'glissade'], ps: 'poilu', pers: 'Collant, très collant',
    d: "Petit, agaçant, il s'accroche partout. Une fois qu'il est là, impossible de s'en débarrasser. On ne vous fait pas un dessin.",
    q: ['Je m\'accroche !', 'Tu me lâcheras jamais !', 'Clic clic !'], v: 'On reste ensemble pour toujours ?' });

  S({ id: 'kekette', n: 'Kékette Givrée', c: 'MAGE', t: 'FROID', f: 'PREPUCE', r: 'C', b: [0, 2],
    lk: { h: 190, s: 60, l: 78, len: 0.8, eyes: 'sleepy', mouth: 'o', hat: 'beanie', wpn: 'wand' },
    sk: ['etincelle', 'glace', 'gluant'], ps: 'assomme', pers: 'Frileuse professionnelle',
    d: "Kékette Givrée a toujours froid. Toujours. Même dans le Volcan. Elle porte trois bonnets et elle est quand même toute rétrécie.",
    q: ['Brrrr !', 'Il fait froid, non ?', 'Gèle sur place !'], v: 'Quelqu\'un a une couverture ?',
    evo: [{ n: 'Kékette Polaire', lk: { hat: 'crown', ex: ['stars'], l: 85 } }] });

  S({ id: 'boutdchou', n: "Bout d'Chou", c: 'BARDE', t: 'POILU', f: 'VELU', r: 'C', b: [0, 1],
    lk: { h: 340, s: 60, l: 72, len: 0.7, w: 0.9, eyes: 'cute', mouth: 'smile', hat: 'party', wpn: 'mic' },
    sk: ['faussenote', 'chant', 'berceuse'], ps: 'aura', pers: 'Trop mignon pour ce monde',
    d: "Bout d'Chou chante des comptines. Ses ennemis s'endorment. Ses alliés pleurent d'émotion. Personne n'ose lui dire qu'il chante faux.",
    q: ['La la laaaa !', 'Une chanson pour toi !', 'Ah vous dirai-je zob...'], v: 'On refait la chanson ?',
    evo: [{ n: "Gros Bout d'Chou", lk: { len: 0.9, w: 1.05, hat: 'crown' } }] });

  S({ id: 'speleo', n: 'Spéléobite', c: 'TANK', t: 'GLUANT', f: 'PREPUCE', r: 'C', b: [2],
    lk: { h: 45, s: 30, l: 50, eyes: 'round', mouth: 'smile', hat: 'hardhat', wpn: 'hammer' },
    sk: ['coupgland', 'epines', 'provoc'], ps: 'epine', pers: 'Explorateur des profondeurs',
    d: "Spéléobite explore les Grottes du Prépuce depuis 30 ans. Il s'est perdu il y a 29 ans. Il fait semblant que c'est volontaire.",
    q: ['Je connais un raccourci !', 'Attention la tête !', 'Allumez les frontales !'], v: 'Bon, c\'est par où la sortie ?',
    evo: [{ n: 'Spéléobite Abyssal', lk: { h: 200, l: 40, ex: ['aura'] } }] });

  S({ id: 'lavazob', n: 'Lavazob', c: 'BERSERKER', t: 'CHAUD', f: 'COSMIC', r: 'C', b: [3],
    lk: { h: 15, s: 90, l: 50, eyes: 'angry', mouth: 'fangs', hat: 'none', wpn: 'none', ex: ['flames'] },
    sk: ['claque', 'rage', 'kamikaze'], ps: 'brulant', pers: 'Littéralement en feu',
    d: "Lavazob est né dans un geyser de magma. Il est chaud. Trop chaud. Ne lui faites jamais de câlin.",
    q: ['ÇA BRÛLE !', 'Je suis en feu !', 'Hot hot hot !'], v: 'Quelqu\'un a un extincteur ? Non ? Tant mieux.',
    evo: [{ n: 'Magmazob', lk: { w: 1.25, hat: 'horns', ex: ['flames', 'aura'] } }] });

  S({ id: 'astrobite', n: 'Astrobite', c: 'MAGE', t: 'COSMIQUE', f: 'COSMIC', r: 'C', b: [4],
    lk: { h: 250, s: 50, l: 70, eyes: 'round', mouth: 'o', hat: 'antenna', wpn: 'wand', ex: ['stars'] },
    sk: ['etincelle', 'meteore', 'hypnose'], ps: 'critique', pers: 'Toujours dans la lune',
    d: "Astrobite flotte en apesanteur depuis sa naissance. Elle ne sait pas ce qu'est le sol. Ça la terrifie un peu.",
    q: ['Houston, on a un zob !', 'Vers l\'infini !', 'Bip bip spatial !'], v: 'Un petit pas pour moi...',
    evo: [{ n: 'Astrobite Galactique', lk: { h: 270, ex: ['stars', 'aura'] } }] });

  // RARES
  S({ id: 'mandrin', n: 'Mandrin le Bandit', c: 'ASSASSIN', t: 'CHAUD', f: 'VELU', r: 'R', b: [1, 2],
    lk: { h: 350, s: 45, l: 48, eyes: 'round', mouth: 'mustache', hat: 'cowboy', wpn: 'daggers', ex: ['bandana'] },
    sk: ['pichenette', 'ombre', 'poison'], ps: 'chance', pers: 'Voleur au grand cœur (et aux grandes poches)',
    d: "Mandrin a volé le slip du roi, la couronne du roi, et le goûter du roi. Le roi lui en veut surtout pour le goûter.",
    q: ['La bourse ou la vie !', 'Je prends ça, merci !', 'Ni vu ni connu !'], v: 'Butin récupéré, mes mignons.',
    evo: [{ n: 'Mandrin Roi des Voleurs', lk: { hat: 'crown', ex: ['bandana', 'cape'] } }] });

  S({ id: 'bigorneau', n: 'Bigorneau', c: 'ASSASSIN', t: 'GLUANT', f: 'COSMIC', r: 'R', b: [0, 2], mod: { spd: 1.2 },
    lk: { h: 185, s: 75, l: 55, len: 0.9, w: 0.8, eyes: 'shades', mouth: 'grin', hat: 'cap', wpn: 'none', ex: ['speed'] },
    sk: ['pichenette', 'triplestab', 'executer'], ps: 'rapide', pers: 'Hyperactif ultra rapide',
    d: "Bigorneau est si rapide qu'il a déjà fini de lire cette description. Il l'a trouvée nulle.",
    q: ['Trop lent !', 'Zoum !', 'Déjà là !'], v: "Déjà fini ? J'ai même pas transpiré.",
    evo: [{ n: 'Bigorneau Éclair', lk: { hat: 'headband', h: 55, ex: ['speed'] } }, { n: 'Bigorneau Supersonique', lk: { hat: 'headband', h: 45, s: 95, ex: ['speed', 'flames'] } }] });

  S({ id: 'braquemart', n: 'Braquemart', c: 'BERSERKER', t: 'FROID', f: 'GLAND', r: 'R', b: [2, 3],
    lk: { h: 210, s: 30, l: 70, len: 1.2, eyes: 'angry', mouth: 'beard', hat: 'viking', wpn: 'axe' },
    sk: ['claque', 'kamikaze', 'tourbillon'], ps: 'vengeance', pers: 'Viking qui ne rétrécit jamais',
    d: "Braquemart vient des Fjords Glacés. Là-bas, on mesure son courage au froid qu'on supporte. Braquemart n'a jamais rétréci. Jamais.",
    q: ['POUR LE VALHALLAAA !', 'Le froid ? Connais pas.', 'SKÅL !'], v: 'Ce soir, on festoie !',
    evo: [{ n: 'Braquemart le Barbare', lk: { w: 1.2, wpn: 'hammer', ex: ['cape'] } }] });

  S({ id: 'chibrator', n: 'Chibrator', c: 'TANK', t: 'COSMIQUE', f: 'COSMIC', r: 'R', b: [3, 4],
    lk: { h: 230, s: 15, l: 65, w: 1.2, eyes: 'visor', mouth: 'flat', hat: 'antenna', wpn: 'shield', ex: ['cyber'] },
    sk: ['coupgland', 'mur', 'coupdeboule'], ps: 'epine', pers: 'Robot protecteur, dit BIP',
    d: "Prototype militaire de l'Empire du Néant. Programmé pour protéger. Programmé pour servir. Programmé pour dire « BIP » toutes les trois secondes.",
    q: ['BIP. CIBLE ACQUISE.', 'PROTOCOLE ZOB ACTIVÉ.', 'BIP BIP. BIP.'], v: 'MISSION ACCOMPLIE. BIP.',
    evo: [{ n: 'Chibrator 3000', lk: { h: 0, s: 60, l: 55, w: 1.35, ex: ['cyber', 'aura'] } }] });

  S({ id: 'pinocchibre', n: 'Pinocchibre', c: 'MAGE', t: 'POILU', f: 'PREPUCE', r: 'R', b: [1],
    lk: { h: 30, s: 60, l: 62, len: 1.35, w: 0.85, eyes: 'round', mouth: 'smile', hat: 'beret', wpn: 'wand' },
    sk: ['etincelle', 'glace', 'laser'], ps: 'critique', pers: 'Menteur pathologique',
    d: "Chaque fois que Pinocchibre ment, il grandit. Il est actuellement très, très grand.",
    q: ['Je ne mens jamais ! *grandit*', 'Celle-là va pas te faire mal. Promis.', 'Je suis tout petit en vrai.'], v: "J'ai gagné sans tricher ! *grandit encore*",
    evo: [{ n: 'Pinocchibre le Menteur', lk: { len: 1.55, hat: 'tophat' } }] });

  S({ id: 'trique', n: 'Trique', c: 'BARDE', t: 'COSMIQUE', f: 'GLAND', r: 'R', b: [2, 3],
    lk: { h: 310, s: 75, l: 65, eyes: 'star', mouth: 'grin', hat: 'afro', wpn: 'mic' },
    sk: ['faussenote', 'chant', 'accel'], ps: 'aura', pers: 'Roi de la piste de danse',
    d: "Trique ne vit que pour le dancefloor. Ses mouvements sont si puissants qu'ils redonnent la forme aux bites les plus molles.",
    q: ["Ça c'est du groove !", 'Tout le monde debout !', 'Boogie woogie !'], v: '*danse la macarena de la victoire*',
    evo: [{ n: 'Trique Disco', lk: { hat: 'party', ex: ['stars'] } }] });

  S({ id: 'phallussine', n: 'Phallussine', c: 'ASSASSIN', t: 'COSMIQUE', f: 'COSMIC', r: 'R', b: [3, 4],
    lk: { h: 265, s: 40, l: 38, eyes: 'angry', mouth: 'flat', hat: 'cowl', wpn: 'daggers' },
    sk: ['pichenette', 'ombre', 'executer'], ps: 'critique', pers: 'Ténébreux et mystérieux',
    d: "Membre de la Guilde des Phallussins. Il n'a jamais raté une cible. Il a raté son permis de conduire, par contre. Trois fois.",
    q: ["Rien n'est vrai, tout est zob.", 'Tu ne me vois pas.', 'Dans l\'ombre...'], v: '*disparaît dans un nuage de fumée*',
    evo: [{ n: 'Phallussine des Ombres', lk: { h: 280, l: 26, ex: ['aura'] } }] });

  S({ id: 'vergette', n: 'Vergette', c: 'SOIGNEUR', t: 'FROID', f: 'GLAND', r: 'R', b: [2],
    lk: { h: 195, s: 55, l: 76, eyes: 'cute', mouth: 'smile', hat: 'halo', wpn: 'staff' },
    sk: ['tapesoin', 'soin', 'resu'], ps: 'soigneur', pers: 'Pure, sent bon la lessive',
    d: "Vergette a fait vœu de pureté. Elle soigne gratuitement, ne juge personne, et sent bon l'adoucissant.",
    q: ['Que la lumière te recolle !', 'Sois béni, petit gland.', 'Paix et pommade.'], v: "Personne n'est mort ? Super !",
    evo: [{ n: 'Sainte Vergette', lk: { ex: ['wings'] } }] });

  S({ id: 'engin', n: "L'Engin", c: 'TANK', t: 'CHAUD', f: 'GLAND', r: 'R', b: [3],
    lk: { h: 15, s: 60, l: 45, w: 1.4, len: 1.1, eyes: 'round', mouth: 'mustache', hat: 'hardhat', wpn: 'hammer' },
    sk: ['coupgland', 'provoc', 'coupdeboule'], ps: 'tenace', pers: 'Ouvrier costaud',
    d: "L'Engin travaille sur les chantiers du Volcan. Il soulève des rochers de 3 tonnes. Avec quoi ? On préfère ne pas savoir.",
    q: ['Attention, ça passe !', 'Chantier en cours !', 'Hop, on soulève !'], v: 'Pause café les gars.',
    evo: [{ n: 'Le Gros Engin', lk: { w: 1.55, ex: ['flames'] } }] });

  S({ id: 'zigoto', n: 'Zigoto le Clown', c: 'BARDE', t: 'GLUANT', f: 'PREPUCE', r: 'R', b: [0, 2],
    lk: { h: 330, s: 70, l: 66, eyes: 'round', mouth: 'grin', hat: 'party', wpn: 'none', ex: ['clown'] },
    sk: ['faussenote', 'blague', 'berceuse'], ps: 'esquive', pers: 'Blagueur insupportable',
    d: "Zigoto fait des blagues. Toute la journée. Ses amis sont partis. Sa famille est partie. Même son ombre est partie.",
    q: ['Tu la connais celle-là ?', 'Pouet pouet !', 'Attends, elle est drôle !'], v: "Et le meilleur pour la fin... Non, j'ai oublié.",
    evo: [{ n: 'Zigoto le Magnifique', lk: { hat: 'tophat', ex: ['clown', 'stars'] } }] });

  S({ id: 'zoblunaire', n: 'Zob Lunaire', c: 'SOIGNEUR', t: 'COSMIQUE', f: 'COSMIC', r: 'R', b: [4],
    lk: { h: 240, s: 40, l: 82, eyes: 'cute', mouth: 'smile', hat: 'halo', wpn: 'wand', ex: ['stars'] },
    sk: ['tapesoin', 'soin', 'purge'], ps: 'regen', pers: 'Rêveur nocturne',
    d: "Le Zob Lunaire ne sort que la nuit. Il dit que la lune lui parle. La lune ne dit rien, mais elle écoute.",
    q: ['Clair de lune !', 'Que la nuit te soigne.', 'Ouuuuh la lune !'], v: 'Bonne nuit les ennemis.',
    evo: [{ n: 'Zob Éclipse', lk: { h: 270, l: 40, ex: ['stars', 'aura'] } }] });

  // ÉPIQUES
  S({ id: 'prepuce', n: 'Professeur Prépuce', c: 'MAGE', t: 'GLUANT', f: 'PREPUCE', r: 'E', b: [2],
    lk: { h: 345, s: 45, l: 70, eyes: 'glasses', mouth: 'beard', hat: 'prepuce', wpn: 'book' },
    sk: ['etincelle', 'gluant', 'laser'], ps: 'critique', pers: 'Érudit pompeux',
    d: "Titulaire de la chaire d'Élasticité Appliquée à l'Université de Slipland. Il a écrit 47 livres sur la capuche. Personne ne les a lus.",
    q: ['Comme je l\'écris dans mon 23e ouvrage...', 'Leçon numéro 1 : souffrir.', 'Silence dans l\'amphi !'], v: 'Interrogation surprise demain.',
    evo: [{ n: 'Doyen Prépuce', lk: { wpn: 'staff' } }, { n: 'Prépuce Suprême', lk: { wpn: 'staff', ex: ['aura', 'stars'] } }] });

  S({ id: 'dardevil', n: 'Dardevil', c: 'BERSERKER', t: 'CHAUD', f: 'COSMIC', r: 'E', b: [3],
    lk: { h: 355, s: 85, l: 46, eyes: 'angry', mouth: 'fangs', hat: 'horns', wpn: 'trident' },
    sk: ['claque', 'saignee', 'kamikaze'], ps: 'vampire', pers: 'Démon bagarreur (fait du macramé en secret)',
    d: "Né dans les flammes, nourri au piment, Dardevil ne connaît que la bagarre. Il est aussi très bon en macramé, mais chut.",
    q: ['Je vais te faire cuire !', 'BRÛÛÛLE !', 'À la broche !'], v: 'Encore ! ENCORE !',
    evo: [{ n: 'Dardevil Infernal', lk: { ex: ['flames', 'wings'] } }] });

  S({ id: 'glandalf', n: 'Glandalf le Gris', c: 'MAGE', t: 'COSMIQUE', f: 'PREPUCE', r: 'E', b: [2, 4],
    lk: { h: 0, s: 0, l: 72, eyes: 'sleepy', mouth: 'beard', hat: 'wizard', wpn: 'staff' },
    sk: ['etincelle', 'boule', 'meteore'], ps: 'regen', pers: 'Vieux sage toujours en retard',
    d: "Un sorcier ancien qui arrive toujours précisément quand il le décide. Il passe son temps à fumer des herbes de la Forêt Pubienne.",
    q: ['VOUS NE PASSEREZ PAS !', "Un sorcier n'est jamais en retard.", 'Fuyez, pauvres fous !'], v: 'Ah, on a gagné ? Je dormais.',
    evo: [{ n: 'Glandalf le Blanc', lk: { l: 94, ex: ['aura'] } }] });

  S({ id: 'burnasse', n: 'Burnasse', c: 'TANK', t: 'POILU', f: 'VELU', r: 'E', b: [1, 3],
    lk: { h: 25, s: 50, l: 42, w: 1.3, len: 0.8, bs: 1.5, eyes: 'round', mouth: 'beard', hat: 'none', wpn: 'none', hair: 3 },
    sk: ['coupgland', 'mur', 'slam'], ps: 'poilu', pers: 'Fier de ses proportions',
    d: "Burnasse, c'est essentiellement deux énormes couilles poilues avec un peu de bite au-dessus. Il en est très fier.",
    q: ['Admire mes bourses !', 'BOUM !', 'Elles sont belles hein ?'], v: '*fait rebondir ses burnes de joie*',
    evo: [{ n: 'Burnasse Colossale', lk: { w: 1.45, bs: 1.75, hat: 'crown' } }] });

  S({ id: 'chibrosaure', n: 'Chibrosaure', c: 'BERSERKER', t: 'POILU', f: 'VELU', r: 'E', b: [1, 3],
    lk: { h: 110, s: 55, l: 45, len: 1.15, eyes: 'angry', mouth: 'fangs', hat: 'none', wpn: 'none', ex: ['spikes'] },
    sk: ['claque', 'fureur', 'tourbillon'], ps: 'rage', pers: 'Préhistorique et grognon',
    d: "Les scientifiques pensent que les chibrosaures ont disparu à cause d'une météorite. En vrai, ils ont glissé sur une savonnette.",
    q: ['ROOOOAR !', '*bruits préhistoriques*', 'RAWR !'], v: 'ROAR. (Traduction : merci.)',
    evo: [{ n: 'Chibrosaurus Rex', lk: { w: 1.3, hat: 'crown', ex: ['spikes'] } }] });

  S({ id: 'tetedenoeud', n: 'Tête de Nœud', c: 'BARDE', t: 'FROID', f: 'GLAND', r: 'E', b: [2, 4],
    lk: { h: 200, s: 60, l: 60, eyes: 'monocle', mouth: 'mustache', hat: 'tophat', wpn: 'mic' },
    sk: ['faussenote', 'berceuse', 'accel'], ps: 'aura', pers: 'Poète maudit',
    d: "Tête de Nœud est le plus grand poète de Slipland. Ses vers font pleurer. Pas d'émotion : de douleur.",
    q: ['Ô rage, ô désespoir, ô zob ennemi !', 'Écoute ma prose !', 'Rime avec... zob.'], v: 'Un triomphe en alexandrins.',
    evo: [{ n: 'Tête de Nœud Royale', lk: { hat: 'crown', ex: ['cape'] } }] });

  S({ id: 'zobert', n: 'Frère Zobert', c: 'SOIGNEUR', t: 'CHAUD', f: 'PREPUCE', r: 'E', b: [3],
    lk: { h: 35, s: 35, l: 56, eyes: 'sleepy', mouth: 'smile', hat: 'prepuce', wpn: 'book' },
    sk: ['tapesoin', 'soinzone', 'resu'], ps: 'soigneur', pers: 'Moine brasseur jovial',
    d: "Frère Zobert brasse la meilleure bière de l'abbaye. Il dit que c'est un médicament. Personne ne vérifie.",
    q: ['Bénédiction houblonnée !', 'À la tienne !', 'Une petite mousse ?'], v: 'On fête ça ? Moi je fête ça.',
    evo: [{ n: 'Abbé Zobert', lk: { hat: 'halo', ex: ['aura'] } }] });

  S({ id: 'biroutelee', n: 'Biroute Lee', c: 'ASSASSIN', t: 'CHAUD', f: 'GLAND', r: 'E', b: [3],
    lk: { h: 45, s: 85, l: 62, eyes: 'angry', mouth: 'o', hat: 'headband', wpn: 'none' },
    sk: ['pichenette', 'triplestab', 'ombre'], ps: 'esquive', pers: 'Maître du Kung-Zob',
    d: "Maître du Kung-Zob. Il peut briser une planche avec sa tête. Il le fait souvent. Il a souvent mal à la tête.",
    q: ['WAAATAAAH !', "Sois comme l'eau, mon ami.", 'HIAAA !'], v: '*pose de kung-fu*',
    evo: [{ n: 'Biroute Lee Dragon', lk: { ex: ['flames', 'aura'] } }] });

  // LÉGENDAIRES
  S({ id: 'jeanmichel', n: 'Jean-Michel Le Gland', c: 'TANK', t: 'FROID', f: 'GLAND', r: 'L', b: [2, 4], mod: { hp: 1.15 },
    lk: { h: 220, s: 55, l: 60, w: 1.4, eyes: 'round', mouth: 'mustache', hat: 'crown', wpn: 'shield', ex: ['cape'] },
    sk: ['coupgland', 'mur', 'coupdeboule'], ps: 'tenace', pers: 'Héros national, très fier',
    d: "Héros national. Il a stoppé la Grande Invasion des Morpions avec seulement son gland et une pelle. La pelle s'est cassée. Pas le gland.",
    q: ['Pour Slipland !', 'Derrière moi, les enfants !', 'Ça, c\'est du gland !'], v: "C'est ça, la classe à la française.",
    evo: [{ n: 'Jean-Michel Le Gland Éternel', lk: { h: 45, s: 80, ex: ['cape', 'aura'] } }] });

  S({ id: 'teubinator', n: 'Teubinator', c: 'BERSERKER', t: 'COSMIQUE', f: 'COSMIC', r: 'L', b: [4],
    lk: { h: 210, s: 8, l: 55, eyes: 'visor', mouth: 'flat', hat: 'none', wpn: 'axe', ex: ['cyber'] },
    sk: ['claque', 'kamikaze', 'fureur'], ps: 'tenace', pers: 'Venu du futur',
    d: "Venu du futur pour empêcher la Grande Débandade. Il dit « Je reviendrai » à chaque fois qu'il va aux toilettes.",
    q: ['Hasta la vista, bitey.', 'Je reviendrai.', 'Cible : molle.'], v: 'Mission terminée. Je reviendrai.' });

  S({ id: 'maitrezobi', n: 'Maître Zobi', c: 'MAGE', t: 'COSMIQUE', f: 'PREPUCE', r: 'L', b: [4],
    lk: { h: 100, s: 45, l: 55, len: 0.7, eyes: 'sleepy', mouth: 'smile', hat: 'none', wpn: 'staff', ex: ['aura'] },
    sk: ['etincelle', 'hypnose', 'laser'], ps: 'regen', pers: 'Petit, vert, sage',
    d: "Petit il est, vert il est, sage il est. Huit cents ans de méditation il a. Mal au dos il a aussi.",
    q: ['Forte la raideur en toi est.', "Faire ou ne pas faire, d'essayer il n'y a pas.", 'Hmmm.'], v: 'Gagné nous avons. Content je suis.' });

  S({ id: 'popol', n: 'Grand-Père Popol', c: 'SOIGNEUR', t: 'POILU', f: 'VELU', r: 'L', b: [1, 3],
    lk: { h: 30, s: 20, l: 66, eyes: 'glasses', mouth: 'beard', hat: 'beret', wpn: 'staff' },
    sk: ['tapesoin', 'soinzone', 'purge'], ps: 'regen', pers: 'Ancien combattant, radote',
    d: "Grand-Père Popol a fait la guerre. Laquelle ? Il ne sait plus. Mais il se souvient de toutes ses recettes de soupe.",
    q: ["De mon temps, on se battait à mains nues !", 'Mange ta soupe !', 'Hein ? Quoi ?'], v: "Bon, c'est l'heure de ma sieste." });

  S({ id: 'phallusdivin', n: 'Phallus Divin', c: 'BARDE', t: 'COSMIQUE', f: 'COSMIC', r: 'L', b: [4],
    lk: { h: 50, s: 90, l: 72, eyes: 'star', mouth: 'smile', hat: 'halo', wpn: 'mic', ex: ['wings', 'aura'] },
    sk: ['faussenote', 'chant', 'berceuse'], ps: 'aura', pers: 'Divin et un peu prétentieux',
    d: "Descendu des cieux sur un nuage en forme de... bon, vous voyez. Sa voix guérit les cœurs et fait fondre le fromage.",
    q: ['Alléluia !', 'Écoutez la voix des cieux !', 'Lalalaaaa divin !'], v: 'Les cieux applaudissent.' });

  S({ id: 'comete', n: 'Queue de Comète', c: 'ASSASSIN', t: 'COSMIQUE', f: 'COSMIC', r: 'L', b: [4], mod: { spd: 1.15 },
    lk: { h: 190, s: 90, l: 65, eyes: 'angry', mouth: 'grin', hat: 'none', wpn: 'daggers', ex: ['speed', 'stars'] },
    sk: ['pichenette', 'triplestab', 'ombre'], ps: 'rapide', pers: 'Fonceuse intergalactique',
    d: "Queue de Comète traverse la galaxie à la vitesse de la lumière. Elle laisse une traînée scintillante et des voisins très énervés.",
    q: ['Fiouuu !', 'Attrape-moi si tu peux !', 'Vitesse lumière !'], v: "J'ai fait trois fois le tour de la galaxie entre-temps." });

  // MYTHIQUES
  S({ id: 'zeus', n: 'Zeus du Zob', c: 'BERSERKER', t: 'COSMIQUE', f: 'COSMIC', r: 'M', b: [4],
    lk: { h: 50, s: 20, l: 86, eyes: 'angry', mouth: 'beard', hat: 'laurel', wpn: 'lightning', ex: ['aura'] },
    sk: ['claque', 'rage', 'foudre'], ps: 'critique', pers: 'Roi des dieux, susceptible',
    d: "Le roi des dieux du Mont Olympite. Il lance des éclairs quand il est contrarié. Il est souvent contrarié.",
    q: ['PAR MES BOURSES DIVINES !', 'FOUDRE !', 'Agenouillez-vous !'], v: "Évidemment. Je suis un DIEU." });

  S({ id: 'bitezilla', n: 'Bitezilla', c: 'TANK', t: 'CHAUD', f: 'VELU', r: 'M', b: [3],
    lk: { h: 130, s: 40, l: 40, w: 1.5, len: 1.25, eyes: 'angry', mouth: 'fangs', hat: 'none', wpn: 'none', ex: ['spikes', 'flames'] },
    sk: ['coupgland', 'slam', 'eruption'], ps: 'epine', pers: 'Kaiju radioactif',
    d: "Réveillée par des essais nucléaires dans la Baie de Slipland, Bitezilla mesure 120 mètres. Réduite ici pour des raisons de format d'écran.",
    q: ['GRAAAOOOOOO !', '*détruit un immeuble*', 'ZILLAAAA !'], v: '*rugissement atomique*' });

  // SECRETS
  S({ id: 'zigounette', n: 'Monsieur Zigounette', c: 'MAGE', t: 'COSMIQUE', f: 'PREPUCE', r: 'S', b: [], secret: 'Battez-le dans une salle secrète dorée <x-i class=ic-sparkle></x-i>', mod: { atk: 1.12 },
    lk: { h: 280, s: 70, l: 55, eyes: 'monocle', mouth: 'mustache', hat: 'tophat', wpn: 'staff', ex: ['cape', 'aura'] },
    sk: ['etincelle', 'the', 'laser'], ps: 'gentleman', pers: 'Gentleman mystérieux',
    d: "Personne ne sait d'où il vient. Il apparaît, il prend le thé, il désintègre tout le monde, il repart. Un gentleman.",
    q: ['Un peu de thé ?', 'Pardonnez-moi, mais je vais vous détruire.', 'Quelle impolitesse !'], v: 'Ce fut un plaisir. Pour moi.' });

  S({ id: 'zizitop', n: 'Zizi Top', c: 'BARDE', t: 'CHAUD', f: 'VELU', r: 'S', b: [], secret: 'Code secret dans les Paramètres...',
    lk: { h: 20, s: 60, l: 55, eyes: 'shades', mouth: 'beard', hat: 'cowboy', wpn: 'guitar' },
    sk: ['faussenote', 'solo', 'chant'], ps: 'aura', pers: 'Légende du blues-rock',
    d: "Une barbe, une guitare, une légende du blues-rock des Caleçons. Il joue toujours le même morceau. Toujours le même. Depuis 1973.",
    q: ['Yeaaah !', 'Un petit blues ?', 'Tush tush !'], v: 'Rock and roll, baby.' });

  S({ id: 'debandade', n: 'Seigneur Débandade', c: 'MAGE', t: 'GLUANT', f: 'COSMIC', r: 'S', b: [], secret: 'Vainquez le boss final',
    lk: { h: 270, s: 25, l: 38, curve: 22, eyes: 'sleepy', mouth: 'flat', hat: 'crown', wpn: 'staff', ex: ['cape', 'aura'] },
    sk: ['etincelle', 'mollesse', 'neant'], ps: 'assomme', pers: 'Ancien tyran repenti (un peu mou)',
    d: "Ancien tyran qui voulait plonger Slipland dans une mollesse éternelle. Vaincu, il a rejoint votre équipe. Il est toujours un peu mou, mais il fait des efforts.",
    q: ['Soyez... mous...', 'La mollesse vous attend.', 'Pfff...'], v: "C'était... pas mal. Je crois." });

  // Signature visuelle unique de chaque espèce (motif, accessoire, sourcils, regard)
  const FEAT = {
    zboub: { pat:'belly',acc:'medal',brow:'thick' },
    popaul: { pat:'scar',acc:'chain' },
    kiki: { pat:'freckles',acc:'bowtie' },
    zizi: { pat:'stripes',acc:'belt' },
    quequette: { pat:'stars',acc:'necklace' },
    biroute: { pat:'tattoo',acc:'chain' },
    zgeg: { pat:'spots',acc:'collar',mouth:'drool',brow:'uni' },
    teub: { pat:'belly',acc:'scarf' },
    paf: { pat:'spots',acc:'collar',eyes:'anime' },
    bistouquette: { pat:'hearts',acc:'flowerlei',eyes:'heart' },
    morpion: { pat:'freckles',eyes:'spiral',mouth:'buck' },
    kekette: { pat:'freckles',acc:'scarf',eyes:'tired' },
    boutdchou: { pat:'hearts',acc:'bowtie',eyes:'anime' },
    speleo: { pat:'belly',acc:'belt',brow:'thick' },
    lavazob: { pat:'zigzag',acc:'chain',eyes:'crazy' },
    astrobite: { pat:'stars',acc:'belt',eyes:'anime' },
    mandrin: { pat:'scar',acc:'earring',mouth:'smug' },
    bigorneau: { pat:'zigzag',acc:'chain',mouth:'smug' },
    braquemart: { pat:'tattoo',acc:'belt' },
    chibrator: { acc:'medal' },
    pinocchibre: { pat:'freckles',acc:'bowtie',eyes:'wink',mouth:'smug' },
    trique: { pat:'stars',acc:'necklace',mouth:'kiss' },
    phallussine: { pat:'scar',acc:'scarf' },
    vergette: { pat:'hearts',acc:'necklace',eyes:'anime',mouth:'kiss' },
    engin: { pat:'belly',acc:'belt',brow:'thick' },
    zigoto: { pat:'spots',acc:'bowtie',eyes:'crazy',mouth:'toothy' },
    zoblunaire: { pat:'stars',acc:'necklace',eyes:'anime' },
    prepuce: { pat:'belly',acc:'tie',brow:'thick' },
    dardevil: { pat:'tattoo',acc:'chain' },
    glandalf: { acc:'belt',brow:'thick' },
    burnasse: { pat:'spots',acc:'medal',brow:'uni' },
    chibrosaure: { pat:'scales',acc:'collar' },
    tetedenoeud: { acc:'bowtie',brow:'worried' },
    zobert: { pat:'belly',acc:'necklace',mouth:'toothy' },
    biroutelee: { pat:'stripes',acc:'belt' },
    jeanmichel: { pat:'belly',acc:'medal',brow:'thick' },
    teubinator: { pat:'scar',acc:'belt' },
    maitrezobi: { pat:'freckles',acc:'necklace' },
    popol: { pat:'freckles',acc:'scarf',eyes:'tired' },
    phallusdivin: { pat:'hearts',acc:'necklace' },
    comete: { pat:'zigzag',acc:'scarf' },
    zeus: { pat:'tattoo',acc:'belt' },
    bitezilla: { pat:'scales',acc:'chain' },
    zigounette: { acc:'bowtie' },
    zizitop: { pat:'tattoo',acc:'belt' },
    debandade: { pat:'zigzag',acc:'chain',eyes:'sad' },
  };
  SP.forEach(sp => { if (FEAT[sp.id]) Object.assign(sp.lk, FEAT[sp.id]); });

  G.SPECIES = {};
  SP.forEach(s => { G.SPECIES[s.id] = s; });
  G.SPECIES_LIST = SP;

  /* ---------- BOSS ---------- */
  G.BOSSES = {
    slipounet: { n: 'Capitaine Slipounet', c: 'BERSERKER', t: 'GLUANT', hpM: 2.8, atkM: 0.92,
      lk: { h: 210, s: 55, l: 66, w: 1.35, eyes: 'angry', mouth: 'mustache', hat: 'captain', wpn: 'none', ex: ['briefs'] },
      sk: ['claque', 'elastique', 'lingesale', 'essorage'],
      intro: "Ahoy, moussaillons ! Bienvenue dans ma machine à laver ! Personne ne sort d'ici sans un bon essorage !",
      phase: "Vous avez taché mon slip préféré... VOUS ALLEZ LE PAYER !", phase3: "Mode ESSORAGE MAXIMUM activé ! Vous allez tourner jusqu'à la fin des temps !", charge: 'essorageult', death: 'Mon... slip... il était... propre...' },
    reinemorpion: { n: 'La Reine des Morpions', c: 'ASSASSIN', t: 'POILU', hpM: 3.2, atkM: 1.0,
      lk: { h: 75, s: 55, l: 50, w: 1.3, eyes: 'angry', mouth: 'grin', hat: 'crown', wpn: 'claws', ex: ['crab'] },
      sk: ['pincefatale', 'pondre', 'poison', 'pichenette'],
      intro: "Mes petits, mes chéris... Accrochez-vous à eux ! On ne les lâche plus JAMAIS !",
      phase: "VOUS AVEZ ÉCRASÉ MES BÉBÉS ! Je vais vous gratter jusqu'à la fin des temps !", phase3: "MES ENFANTS ! TOUS SUR EUX ! Grattez ! GRATTEZ !", charge: 'nuee', death: 'Je... reviendrai... on revient toujours...' },
    prepuceancestral: { n: 'Le Prépuce Ancestral', c: 'MAGE', t: 'GLUANT', hpM: 3.9, atkM: 1.02,
      lk: { h: 330, s: 30, l: 62, w: 1.3, eyes: 'sleepy', mouth: 'beard', hat: 'prepuce', wpn: 'staff', ex: ['aura'] },
      sk: ['laser', 'capuche', 'hypnose', 'gluant'],
      intro: "Depuis dix mille ans, je médite sous ma capuche... Et vous osez me DÉCALOTTER ma sieste ?",
      phase: "Assez ! Je sors de ma capuche ! Contemplez ma VRAIE puissance !", phase3: "Assez. Je retire ENTIÈREMENT ma capuche. Vous l'aurez voulu.", charge: 'decalottage', death: 'Je retourne... sous... ma capuche...' },
    priapos: { n: 'Priapos le Volcanique', c: 'BERSERKER', t: 'CHAUD', hpM: 4.1, atkM: 1.12,
      lk: { h: 10, s: 90, l: 52, w: 1.4, len: 1.3, eyes: 'angry', mouth: 'fangs', hat: 'laurel', wpn: 'trident', ex: ['flames'] },
      sk: ['eruption', 'rage', 'kamikaze', 'claque'],
      intro: "MORTELS ! Contemplez la TRIQUE ÉTERNELLE du Volcan ! Elle ne retombe JAMAIS !",
      phase: "QUOI ?! Je sens... je sens une légère baisse de régime... NOOOON !", phase3: "LA TRIQUE NE MOURRA JAMAIS ! ÉRUPTION TOTALE !", charge: 'triqueeter', death: "Ça fait... plus de 4 heures... consultez... un mage..." },
    debandade: { n: 'Le Seigneur Débandade', c: 'MAGE', t: 'COSMIQUE', hpM: 4.4, atkM: 1.05, final: 1,
      lk: { h: 270, s: 25, l: 38, w: 1.4, len: 1.35, curve: 18, eyes: 'sleepy', mouth: 'flat', hat: 'crown', wpn: 'staff', ex: ['cape', 'aura'] },
      sk: ['mollesse', 'neant', 'pondre', 'etincelle'],
      intro: "Enfin... vous êtes venus. Bientôt, tout Slipland sera mou. Tout. Mou. Pour. Toujours.",
      phase: "Impossible... Vous me redonnez... de la RAIDEUR ?! NON ! JE REFUSE !", phase3: "Si je dois tomber... alors TOUT Slipland tombera MOU avec moi !", charge: 'mollesseabs', death: "Je me sens... tout... dur... c'est... merveilleux..." },
    zigounette: { n: 'Monsieur Zigounette', c: 'MAGE', t: 'COSMIQUE', hpM: 2.6, atkM: 1.0, secret: 1,
      lk: { h: 280, s: 70, l: 55, eyes: 'monocle', mouth: 'mustache', hat: 'tophat', wpn: 'staff', ex: ['cape', 'aura'] },
      sk: ['the', 'laser', 'hypnose', 'etincelle'],
      intro: "Oh, des visiteurs ! Un peu de thé ? Non ? Alors un peu de DÉSINTÉGRATION, peut-être ?",
      phase: "Vous avez renversé mon thé. C'est... IMPARDONNABLE.", phase3: "Je vais devoir sortir... le service en porcelaine de GRAND-MÈRE.", charge: 'teatime', death: "Bravo. Vous m'avez convaincu. Je viens avec vous, j'apporte les petits gâteaux." },
  };
  G.BOSSES.mimic = { n: 'Coffre-Bite Mimic', c: 'BERSERKER', t: 'GLUANT', hpM: 2.2, atkM: 1.0, mimic: 1,
    lk: { h: 30, s: 55, l: 45, w: 1.3, len: 0.85, eyes: 'crazy', mouth: 'toothy', hat: 'none', wpn: 'none', ex: ['chest'] },
    sk: ['claque', 'saignee', 'pichenette'], charge: 'devore',
    intro: "SURPRISE ! Je ne suis pas un coffre ! Enfin si, mais un coffre qui MORD !", phase: "Tu crois vraiment que tu vas m'ouvrir ?!", phase3: "Mes charnières... grincent de RAGE !", death: 'Bon... prends le trésor. Mais referme bien derrière toi.' };
  G.BOSSES.zobdore = { n: 'Le Zob Doré', c: 'TANK', t: 'COSMIQUE', hpM: 3.2, atkM: 1.0, secret: 1,
    lk: { h: 46, s: 95, l: 58, w: 1.3, eyes: 'star', mouth: 'smug', hat: 'crown', wpn: 'shield', ex: ['aura', 'stars', 'cape'], acc: 'chain' },
    sk: ['coupgland', 'mur', 'coupdeboule'], charge: 'eclatdore',
    intro: "Je suis fait d'or massif. Chaque coup que vous me portez fait tomber des pièces. Vous allez adorer.", phase: "Vous rayez ma dorure !", phase3: "Je vais vous transformer en lingots !", death: 'Prenez... mes économies... *cling cling*' };
  G.SPECIES.morpion.summonable = 1;

  /* ---------- BIOMES / ÉTAGES ---------- */
  G.BIOMES = [
    { n: 'Les Caleçons Humides', sub: 'Une laverie infinie qui sent le linge sale', boss: 'slipounet',
      bg: ['#2b2a6b', '#5a3a8f', '#8a6fd1'], acc: '#8ee3ff', deco: 'bubbles' },
    { n: 'La Forêt Pubienne', sub: 'Une jungle de poils géants. Personne ne s\'y rase.', boss: 'reinemorpion',
      bg: ['#0e2b1f', '#1f5a33', '#4f9a3f'], acc: '#b6ff6b', deco: 'hair' },
    { n: 'Les Grottes du Prépuce', sub: 'Des cavernes humides et mystérieusement élastiques', boss: 'prepuceancestral',
      bg: ['#1c0f2e', '#4b2152', '#a3487a'], acc: '#ff9ad5', deco: 'cave' },
    { n: 'Le Volcan de la Trique', sub: 'Il ne retombe jamais. C\'est le problème.', boss: 'priapos',
      bg: ['#2a0905', '#7a1d0b', '#e2541a'], acc: '#ffcf4a', deco: 'lava' },
    { n: 'Le Cosmos Testiculaire', sub: 'Deux planètes jumelles flottent dans le vide...', boss: 'debandade',
      bg: ['#05030f', '#1a1046', '#4a2a9a'], acc: '#e6c3ff', deco: 'stars' },
  ];

  /* ---------- MÉTÉO DES ÉTAGES ---------- */
  G.WEATHER = {
    calme:      { n: 'Temps Calme', ico: '<x-i class=ic-sun></x-i>', d: 'Rien de spécial. Profitez-en, ça ne durera pas.' },
    inondation: { n: 'Inondation de Lessive', ico: '<x-i class=ic-wave></x-i>', d: 'Attaques d\'Eau +25 %, de Feu -20 %.', el: { FROID: 1.25, CHAUD: 0.8 } },
    canicule:   { n: 'Canicule Torride', ico: '<x-i class=ic-fire></x-i>', d: 'Attaques de Feu +25 %, d\'Eau -20 %.', el: { CHAUD: 1.25, FROID: 0.8 } },
    pousse:     { n: 'Pousse de Poils', ico: '<x-i class=ic-leaf></x-i>', d: 'Attaques Poilues +25%. Ça gratte.', el: { POILU: 1.25 } },
    alignement: { n: 'Alignement des Bourses', ico: '<x-i class=ic-planet></x-i>', d: 'Attaques de Métal et de Terre +20 %.', el: { COSMIQUE: 1.2, GLUANT: 1.2 } },
    pleinelune: { n: 'Pleine Lune', ico: '<x-i class=ic-sun></x-i>', d: 'Tout le monde a +10% de critique. Les zobs hurlent.', crit: 0.1 },
    brouillard: { n: 'Brouillard de Déo', ico: '<x-i class=ic-cloud></x-i>', d: 'Tout le monde a +10% d\'esquive. On ne voit rien.', dodge: 0.1 },
    ruee:       { n: 'Ruée vers l\'Or', ico: '<x-i class=ic-coin></x-i>', d: '+40% d\'or, mais les ennemis ont +15% PV.', gold: 0.4, ehp: 0.15 },
    happyhour:  { n: 'Happy Hour', ico: '<x-i class=ic-mug></x-i>', d: 'Soins +30% pour tout le monde. Santé !', heal: 0.3 },
  };
  G.weatherMul = (w, el) => { const W = G.WEATHER[w]; return (W && W.el && W.el[el]) || 1; };

  /* ---------- OBJETS (équipement permanent) ---------- */
  G.ITEMS = {
    slip:       { n: 'Slip Kangourou', r: 'C', ico: '<x-i class=ic-slip></x-i>', d: 'Il a vécu. Beaucoup vécu.', m: { hp: 0.1 } },
    chaussette: { n: 'Chaussette Porte-Bonheur', r: 'C', ico: '<x-i class=ic-shirt></x-i>', d: 'Jamais lavée, pour ne pas faire fuir la chance.', m: { crit: 0.08 } },
    gourmette:  { n: 'Gourmette en Toc', r: 'C', ico: '<x-i class=ic-ring></x-i>', d: 'Gravée « Kévin ». Personne ne sait qui est Kévin.', m: { atk: 0.08 } },
    bonnet:     { n: 'Bonnet de Laine', r: 'C', ico: '<x-i class=ic-shirt></x-i>', d: 'Protège du froid. Et de la honte.', m: { def: 0.1 } },
    baskets:    { n: 'Baskets Fluos', r: 'C', ico: '<x-i class=ic-shirt></x-i>', d: 'Elles clignotent quand on marche.', m: { spd: 0.08 } },
    pommade:    { n: 'Tube de Pommade', r: 'R', ico: '<x-i class=ic-drop></x-i>', d: 'Pour tous les bobos. Et les autres.', f: { regen: 0.04 } },
    piercing:   { n: 'Piercing Mystérieux', r: 'R', ico: '<x-i class=ic-crystal></x-i>', d: 'On ne demande pas où il était placé.', m: { atk: 0.12, crit: 0.05 } },
    string:     { n: 'String Léopard', r: 'R', ico: '<x-i class=ic-paw></x-i>', d: 'Glissant. Très glissant.', f: { dodge: 0.12 }, m: { spd: 0.05 } },
    noeudpap:   { n: 'Nœud Papillon', r: 'R', ico: '<x-i class=ic-gift></x-i>', d: 'La classe inspire les alliés.', f: { auraAtk: 0.06 }, m: { def: 0.05 } },
    spray:      { n: 'Spray au Piment', r: 'R', ico: '<x-i class=ic-fire></x-i>', d: 'Ne pas utiliser sur soi. Surtout pas là.', f: { burnOnHit: 0.2 } },
    haltere:    { n: 'Haltère Rose', r: 'R', ico: '<x-i class=ic-dumbbell></x-i>', d: '2 kg. Mais ça compte.', m: { atk: 0.15 } },
    armure:     { n: 'Armure en Latex', r: 'E', ico: '<x-i class=ic-bubble></x-i>', d: 'Moulante et protectrice.', m: { def: 0.25, hp: 0.1 } },
    dentier:    { n: 'Dentier de Mamie', r: 'E', ico: '<x-i class=ic-fang></x-i>', d: 'Il mord tout seul.', f: { lifesteal: 0.15 } },
    oursin:     { n: "Moumoute d'Oursin", r: 'E', ico: '<x-i class=ic-paw></x-i>', d: 'Pique quiconque ose toucher.', f: { reflect: 0.25 } },
    sablier:    { n: 'Sablier Turbo', r: 'E', ico: '<x-i class=ic-hourglass></x-i>', d: 'Le temps passe plus vite quand on s\'amuse.', f: { cdr: 1 } },
    marteau:    { n: 'Marteau-Piqueur', r: 'E', ico: '<x-i class=ic-hammer></x-i>', d: 'Vibre de manière inquiétante.', f: { stunOnHit: 0.15 }, m: { atk: 0.1 } },
    capesuper:  { n: 'Cape de Super-Zob', r: 'E', ico: '<x-i class=ic-person></x-i>', d: 'Avec un grand Z dessus.', f: { startShield: 0.25 }, m: { hp: 0.1 } },
    couronne:   { n: 'Couronne du Roi Slip', r: 'L', ico: '<x-i class=ic-crown></x-i>', d: 'Le pouvoir absolu. Elle sent un peu.', m: { hp: 0.2, atk: 0.2, def: 0.2 } },
    pilule:     { n: 'Pilule Bleue Légendaire', r: 'L', ico: '<x-i class=ic-heal></x-i>', d: 'Effet garanti. Consultez un mage si ça dure plus de 4 tours.', f: { rageLow: 0.6, first: 0.5 }, m: { atk: 0.15 } },
    excalibite: { n: 'Excalibite', r: 'L', ico: '<x-i class=ic-dagger></x-i>', d: 'Seul le plus digne pourra la sortir de son fourreau.', m: { atk: 0.35, crit: 0.15 }, f: { critDmg: 0.4 } },
    aureole:    { n: 'Auréole Sacrée', r: 'L', ico: '<x-i class=ic-person></x-i>', d: 'Bénie par Sainte Vergette en personne.', f: { tenace: 1, regen: 0.06, healBoost: 0.3 } },
    slipneant:  { n: 'Slip du Néant', r: 'M', ico: '<x-i class=ic-door></x-i>', d: 'Un slip qui contient l\'univers entier. C\'est serré.', m: { hp: 0.3, atk: 0.3, def: 0.3, spd: 0.15 }, f: { lifesteal: 0.1 } },
  };

  /* ---------- RELIQUES (bonus de run) ---------- */
  G.RELICS = {
    kebab:     { n: 'Kebab Sauce Blanche', r: 'C', ico: '<x-i class=ic-bowl></x-i>', d: 'Soigne 12% PV de l\'équipe après chaque combat.', run: { afterHeal: 0.12 } },
    deo:       { n: 'Déo Bas de Gamme', r: 'C', ico: '<x-i class=ic-drop></x-i>', d: '+10% DÉF à toute l\'équipe.', m: { def: 0.1 } },
    proteine:  { n: 'Shaker de Protéines', r: 'C', ico: '<x-i class=ic-drop></x-i>', d: '+12% ATK à toute l\'équipe.', m: { atk: 0.12 } },
    canette:   { n: 'Canette Énergisante', r: 'C', ico: '<x-i class=ic-mug></x-i>', d: '+10% VIT à toute l\'équipe.', m: { spd: 0.1 } },
    loupe:     { n: 'Loupe du Détective', r: 'C', ico: '<x-i class=ic-search></x-i>', d: '+10% critique.', m: { crit: 0.1 } },
    tirelire:  { n: 'Tirelire Cochon', r: 'C', ico: '<x-i class=ic-paw></x-i>', d: '+30% d\'or.', run: { gold: 0.3 } },
    filet:     { n: 'Filet à Papillons', r: 'R', ico: '<x-i class=ic-target></x-i>', d: '+15% de chance de recrutement.', run: { recruit: 0.15 } },
    trefle:    { n: 'Trèfle à 4 Poils', r: 'R', ico: '<x-i class=ic-leaf></x-i>', d: '+6% critique et +15% d\'or.', m: { crit: 0.06 }, run: { gold: 0.15 } },
    gel:       { n: 'Gel Coiffant Extra-Fort', r: 'R', ico: '<x-i class=ic-sparkle></x-i>', d: 'Bouclier de 12% en début de combat.', f: { startShield: 0.12 } },
    clous:     { n: 'Slip à Clous', r: 'R', ico: '<x-i class=ic-pin></x-i>', d: 'Renvoie 12% des dégâts.', f: { reflect: 0.12 } },
    dents:     { n: 'Fausses Dents de Vampire', r: 'R', ico: '<x-i class=ic-fang></x-i>', d: '8% de vol de vie.', f: { lifesteal: 0.08 } },
    tambour:   { n: 'Tambourin Maudit', r: 'R', ico: '<x-i class=ic-music></x-i>', d: 'Commence chaque combat avec 25% de jauge.', f: { first: 0.25 } },
    piment:    { n: 'Piment Radioactif', r: 'R', ico: '<x-i class=ic-fire></x-i>', d: '15% d\'Échauffement à chaque attaque.', f: { burnOnHit: 0.15 } },
    oreiller:  { n: 'Oreiller Moelleux', r: 'C', ico: '<x-i class=ic-home></x-i>', d: 'Régénère 3% PV par tour.', f: { regen: 0.03 } },
    bouee:     { n: 'Bouée Canard', r: 'E', ico: '<x-i class=ic-paw></x-i>', d: 'Chaque allié survit une fois à un coup fatal par combat.', f: { tenace: 1 } },
    manuel:    { n: 'Manuel du Petit Guerrier', r: 'C', ico: '<x-i class=ic-book></x-i>', d: '+30% d\'XP.', run: { xp: 0.3 } },
    cafe:      { n: 'Café Serré', r: 'C', ico: '<x-i class=ic-mug></x-i>', d: '+30% de jauge au départ et +5% VIT.', f: { first: 0.3 }, m: { spd: 0.05 } },
    glandor:   { n: "Gland d'Or", r: 'E', ico: '<x-i class=ic-acorn></x-i>', d: '+8% à toutes les stats.', m: { hp: 0.08, atk: 0.08, def: 0.08, spd: 0.08 } },
    disco:     { n: 'Boule Disco', r: 'R', ico: '<x-i class=ic-sparkle></x-i>', d: 'Tous les alliés +10% ATK.', f: { auraAtk: 0.1 } },
    lunettes:  { n: 'Lunettes 3D', r: 'C', ico: '<x-i class=ic-glasses></x-i>', d: '+8% esquive.', f: { dodge: 0.08 } },
    trompette: { n: 'Trompette de la Victoire', r: 'R', ico: '<x-i class=ic-music></x-i>', d: '+15 or et 8% de soin après chaque combat.', run: { afterHeal: 0.08, goldFlat: 15 } },
    molotov:   { n: 'Cocktail Molotov', r: 'E', ico: '<x-i class=ic-potion></x-i>', d: 'Les ennemis commencent le combat Échauffés.', run: { startBurn: 2 } },
    chaussale: { n: 'Chaussette Sale Lancée', r: 'R', ico: '<x-i class=ic-shirt></x-i>', d: 'Les ennemis commencent avec 2 Irritations.', run: { startPoison: 2 } },
    sablierd:  { n: "Sablier d'Or", r: 'L', ico: '<x-i class=ic-hourglass></x-i>', d: '-1 tour de recharge pour tout le monde.', f: { cdr: 1 } },
    couronnes: { n: 'Couronne en Carton', r: 'E', ico: '<x-i class=ic-sparkle></x-i>', d: '+15% de dégâts contre les boss et élites.', run: { bossDmg: 0.15 } },
  };

  /* ---------- AMÉLIORATIONS PERMANENTES (Arbre de la Virilité) ---------- */
  G.UPGRADES = [
    { id: 'hp', n: 'Couilles d\'Acier', ico: '<x-i class=ic-shield></x-i>', d: '+5% PV par niveau', max: 5, cost: [20, 40, 70, 110, 160], col: 0, row: 0 },
    { id: 'atk', n: 'Raideur Permanente', ico: '<x-i class=ic-atkup></x-i>', d: '+5% ATK par niveau', max: 5, cost: [20, 40, 70, 110, 160], col: 1, row: 0 },
    { id: 'gold', n: 'Bourses Pleines', ico: '<x-i class=ic-moneybag></x-i>', d: '+25 or de départ et +10% d\'or par niveau', max: 5, cost: [15, 30, 50, 80, 120], col: 2, row: 0 },
    { id: 'def', n: 'Peau Épaisse', ico: '<x-i class=ic-paw></x-i>', d: '+5% DÉF par niveau', max: 5, cost: [25, 50, 80, 120, 170], col: 0, row: 1, req: 'hp' },
    { id: 'crit', n: 'Œil du Gland', ico: '<x-i class=ic-target></x-i>', d: '+3% critique par niveau', max: 5, cost: [25, 50, 80, 120, 170], col: 1, row: 1, req: 'atk' },
    { id: 'recruit', n: 'Charisme Viril', ico: '<x-i class=ic-heart></x-i>', d: '+5% de chance de recrutement par niveau', max: 5, cost: [25, 45, 75, 110, 150], col: 2, row: 1, req: 'gold' },
    { id: 'heal', n: 'Pommade Magique', ico: '<x-i class=ic-drop></x-i>', d: 'Soigne 6% PV après chaque combat par niveau', max: 3, cost: [40, 80, 140], col: 0, row: 2, req: 'def' },
    { id: 'xp', n: 'Expérience de Vie', ico: '<x-i class=ic-book></x-i>', d: '+10% XP par niveau', max: 5, cost: [30, 55, 85, 125, 175], col: 1, row: 2, req: 'crit' },
    { id: 'shop', n: 'Négociateur Né', ico: '<x-i class=ic-people></x-i>', d: '-10% prix en boutique par niveau', max: 3, cost: [40, 80, 140], col: 2, row: 2, req: 'recruit' },
    { id: 'revive', n: 'Deuxième Souffle', ico: '<x-i class=ic-wind></x-i>', d: 'Une fois par run, ressuscite toute l\'équipe à 50% au lieu de perdre', max: 1, cost: [250], col: 0, row: 3, req: 'heal' },
    { id: 'choice', n: 'Embarras du Choix', ico: '<x-i class=ic-gift></x-i>', d: '+1 choix de relique et d\'objet', max: 1, cost: [220], col: 1, row: 3, req: 'xp' },
    { id: 'bench', n: 'Grand Slip', ico: '<x-i class=ic-slip></x-i>', d: '+1 place dans l\'équipe de run (réserve)', max: 3, cost: [60, 120, 200], col: 2, row: 3, req: 'shop' },
    { id: 'relic', n: 'Collectionneur', ico: '<x-i class=ic-chest></x-i>', d: 'Commence chaque run avec une relique', max: 1, cost: [300], col: 1, row: 4, req: 'choice' },
  ];

  /* ---------- GARDE-ROBE (cosmétiques) ---------- */
  G.HATS = [
    { id: 'party', n: 'Chapeau de Fête', cost: 60 }, { id: 'beanie', n: 'Bonnet à Pompon', cost: 60 }, { id: 'cap', n: 'Casquette', cost: 60 },
    { id: 'beret', n: 'Béret Français', cost: 80 }, { id: 'cowboy', n: 'Chapeau de Cowboy', cost: 90 }, { id: 'tophat', n: 'Haut-de-Forme', cost: 100 },
    { id: 'chef', n: 'Toque de Chef', cost: 100 }, { id: 'pirate', n: 'Tricorne Pirate', cost: 120 }, { id: 'sombrero', n: 'Sombrero', cost: 120 },
    { id: 'bunny', n: 'Oreilles de Lapin', cost: 120 }, { id: 'santa', n: 'Bonnet du Père Zoël', cost: 140 }, { id: 'propeller', n: 'Casquette à Hélice', cost: 150 },
    { id: 'wizard', n: 'Chapeau de Mage', cost: 150 }, { id: 'viking', n: 'Casque Viking', cost: 160 }, { id: 'graduation', n: 'Toque de Diplômé', cost: 160 },
    { id: 'antlers', n: 'Bois de Cerf', cost: 160 }, { id: 'halo', n: 'Auréole', cost: 200 }, { id: 'horns', n: 'Cornes de Démon', cost: 200 },
    { id: 'captain', n: 'Casquette du Capitaine', boss: 'slipounet' }, { id: 'prepuce', n: 'Capuche Ancestrale', boss: 'prepuceancestral' },
    { id: 'laurel', n: 'Couronne de Laurier', boss: 'priapos' }, { id: 'crown', n: 'Couronne Royale', boss: 'debandade' },
  ];
  G.DYES = [
    { v: 0, n: 'Rouge Passion', cost: 80 }, { v: 40, n: 'Orange Fluo', cost: 80 }, { v: 110, n: 'Vert Pomme', cost: 80 }, { v: 180, n: 'Bleu Lagon', cost: 80 },
    { v: 230, n: 'Bleu Schtroumpf', cost: 80 }, { v: 280, n: 'Violet Royal', cost: 100 }, { v: 320, n: 'Rose Bonbon', cost: 100 },
  ];
  G.DEX_REWARDS = [
    { n: 5, gems: 60 }, { n: 10, gems: 120, hat: 'party' }, { n: 15, gems: 150, item: 'E' }, { n: 20, gems: 200, hat: 'propeller' },
    { n: 25, gems: 250, item: 'L' }, { n: 30, gems: 300, hat: 'graduation' }, { n: 35, gems: 400, item: 'L' }, { n: 40, gems: 500, hat: 'halo' }, { n: 46, gems: 1500, item: 'M' },
  ];
  G.AFFINITY = [5, 15, 35, 70, 120];
  G.affinity = (e) => G.AFFINITY.filter(v => (e.bat || 0) >= v).length;
  G.factionSpecies = (f) => G.SPECIES_LIST.filter(s => s.f === f && !s.secret);
  G.factionMastered = (f) => G.S && G.factionSpecies(f).every(s => G.S.coll[s.id]);

  /* ---------- DÉFIS (modificateurs de run) ---------- */
  G.CHALLENGES = [
    { id: 'douche', n: 'Douche Froide', ico: '<x-i class=ic-drop></x-i>', d: 'Ennemis +35% PV', mul: 0.25 },
    { id: 'mou', n: 'Mode Tout Mou', ico: '<x-i class=ic-defdown></x-i>', d: 'Votre équipe a -15% ATK', mul: 0.25 },
    { id: 'radin', n: 'Radin', ico: '<x-i class=ic-coin></x-i>', d: 'Pas de boutique, -30% or', mul: 0.2 },
    { id: 'insomnie', n: 'Insomnie', ico: '<x-i class=ic-stun></x-i>', d: 'Les repos ne soignent que 15%', mul: 0.25 },
    { id: 'enerve', n: 'Boss Énervés', ico: '<x-i class=ic-mask></x-i>', d: 'Les boss ont +30% ATK', mul: 0.3 },
    { id: 'solo', n: 'Seul au Monde', ico: '<x-i class=ic-person></x-i>', d: 'Pas de recrutement pendant la run', mul: 0.2 },
  ];

  /* ---------- SUCCÈS ---------- */
  G.ACHIEVEMENTS = [
    { id: 'firstwin', n: 'Premier Sang', d: 'Gagner un combat', st: 'wins', v: 1, gems: 30 },
    { id: 'wins50', n: 'Bagarreur', d: 'Gagner 50 combats', st: 'wins', v: 50, gems: 100 },
    { id: 'wins250', n: 'Machine de Guerre', d: 'Gagner 250 combats', st: 'wins', v: 250, gems: 300 },
    { id: 'boss1', n: 'Lessiveur', d: 'Vaincre un boss', st: 'bosses', v: 1, gems: 50 },
    { id: 'boss10', n: 'Chasseur de Boss', d: 'Vaincre 10 boss', st: 'bosses', v: 10, gems: 200 },
    { id: 'floor3', n: 'Spéléologue', d: 'Atteindre l\'étage 3', st: 'maxFloor', v: 3, gems: 80 },
    { id: 'floor5', n: 'Astronaute', d: 'Atteindre le Cosmos Testiculaire', st: 'maxFloor', v: 5, gems: 150 },
    { id: 'final', n: 'Raideur Éternelle', d: 'Vaincre le Seigneur Débandade', st: 'finalWins', v: 1, gems: 500 },
    { id: 'asc3', n: 'Toujours Plus Dur', d: 'Gagner en Raideur 3', st: 'maxAsc', v: 3, gems: 400 },
    { id: 'rec1', n: 'Recruteur', d: 'Recruter une créature', st: 'recruits', v: 1, gems: 20 },
    { id: 'rec30', n: 'Chef de Meute', d: 'Recruter 30 créatures', st: 'recruits', v: 30, gems: 150 },
    { id: 'coll10', n: 'Collectionneur', d: 'Posséder 10 espèces', st: 'species', v: 10, gems: 100 },
    { id: 'coll25', n: 'Bitologue', d: 'Posséder 25 espèces', st: 'species', v: 25, gems: 250 },
    { id: 'coll40', n: 'Grand Bitedex', d: 'Posséder 40 espèces', st: 'species', v: 40, gems: 600 },
    { id: 'crit100', n: 'Pile au Bon Endroit', d: 'Infliger 100 coups critiques', st: 'crits', v: 100, gems: 60 },
    { id: 'dmg1', n: 'Gros Calibre', d: 'Infliger 50 000 dégâts au total', st: 'damage', v: 50000, gems: 120 },
    { id: 'evo1', n: 'Ça Pousse !', d: 'Faire évoluer une créature', st: 'evos', v: 1, gems: 60 },
    { id: 'evo10', n: 'Darwin du Zob', d: 'Réaliser 10 évolutions', st: 'evos', v: 10, gems: 250 },
    { id: 'shiny', n: 'Ça Brille !', d: 'Obtenir une créature dorée', st: 'shinies', v: 1, gems: 150 },
    { id: 'pull10', n: 'Accro au Distributeur', d: 'Faire 10 invocations', st: 'pulls', v: 10, gems: 50 },
    { id: 'pull100', n: 'Ruiné', d: 'Faire 100 invocations', st: 'pulls', v: 100, gems: 300 },
    { id: 'secret', n: 'Ce N\'est Pas Un Bug', d: 'Trouver une salle secrète', st: 'secrets', v: 1, gems: 150 },
    { id: 'events20', n: 'Curieux', d: 'Vivre 20 événements', st: 'events', v: 20, gems: 80 },
    { id: 'gold5k', n: 'Bourses Bien Remplies', d: 'Gagner 5000 or au total', st: 'goldEarned', v: 5000, gems: 100 },
    { id: 'runs10', n: 'Persévérant', d: 'Lancer 10 expéditions', st: 'runs', v: 10, gems: 80 },
    { id: 'lvl20', n: 'Vieux Briscard', d: 'Monter une créature au niveau 20', st: 'maxLvl', v: 20, gems: 200 },
    { id: 'ult10', n: 'Ultime Raideur', d: 'Lancer 10 ultimes', st: 'ults', v: 10, gems: 80 },
    { id: 'combo25', n: 'Combo Master', d: 'Réaliser 25 combos de statuts', st: 'combos', v: 25, gems: 100 },
    { id: 'break5', n: 'Briseur de Charges', d: 'Interrompre 5 attaques chargées de boss', st: 'breaks', v: 5, gems: 120 },
    { id: 'mimic', n: 'Il Avait des Dents', d: 'Vaincre un Coffre-Bite Mimic', st: 'mimics', v: 1, gems: 60 },
    { id: 'casino', n: 'Flambeur', d: 'Jouer 20 fois au casino', st: 'spins', v: 20, gems: 60 },
    { id: 'forge5', n: 'Forgeron du Dimanche', d: 'Améliorer 5 fois un objet', st: 'forges', v: 5, gems: 80 },
    { id: 'arena', n: 'Gladiateur', d: 'Vaincre un champion d\'arène', st: 'arenas', v: 1, gems: 100 },
    { id: 'fashion', n: 'Fashion Zob', d: 'Débloquer 5 cosmétiques', st: 'cosmetics', v: 5, gems: 80 },
  ];

  /* ---------- QUÊTES QUOTIDIENNES ---------- */
  G.QUEST_POOL = [
    { st: 'wins', v: 8, n: 'Gagner 8 combats', gems: 40 },
    { st: 'wins', v: 15, n: 'Gagner 15 combats', gems: 70 },
    { st: 'bosses', v: 1, n: 'Vaincre 1 boss', gems: 60 },
    { st: 'recruits', v: 2, n: 'Recruter 2 créatures', gems: 50 },
    { st: 'crits', v: 25, n: 'Infliger 25 critiques', gems: 40 },
    { st: 'events', v: 3, n: 'Vivre 3 événements', gems: 35 },
    { st: 'elites', v: 2, n: 'Vaincre 2 élites', gems: 50 },
    { st: 'goldEarned', v: 400, n: 'Gagner 400 or', gems: 40 },
    { st: 'skills', v: 40, n: 'Utiliser 40 compétences spéciales', gems: 40 },
    { st: 'pulls', v: 3, n: 'Faire 3 invocations', gems: 30 },
    { st: 'damage', v: 8000, n: 'Infliger 8000 dégâts', gems: 45 },
    { st: 'heals', v: 3000, n: 'Soigner 3000 PV', gems: 40 },
  ];

  G.DAILY_REWARDS = [
    { gems: 50 }, { gems: 60, poils: 10 }, { gems: 80 }, { gems: 80, poils: 20 },
    { gems: 100, item: 'R' }, { gems: 120, poils: 30 }, { gems: 250, item: 'E' },
  ];

  /* ---------- CLASSEMENT (rivaux) ---------- */
  G.RIVALS = [
    ['xX_GlandMaster_Xx', 48200], ['Popaul_du_93', 31500], ['ZobLeBricoleur', 22700], ['Mamie Zizi', 18400],
    ['Le Burné Masqué', 12900], ['Kévin (gourmette)', 8800], ['TeubTeub67', 5200], ['Jean-Pierre Zob', 2600], ['BigorneauFan', 1200],
  ];

  /* ---------- LORE ---------- */
  G.LORE = "Il était une fois Slipland, un royaume joyeux où toutes les bites vivaient fièrement. Mais un jour, le terrible Seigneur Débandade surgit du Cosmos Testiculaire avec un plan diabolique : plonger le royaume dans une MOLLESSE ÉTERNELLE. Toi seul, Dresseur de Zobs, peux rassembler une équipe de héros, traverser les cinq donjons et redresser la situation. Littéralement.";

  G.TIPS = [
    'L\'Eau bat le Feu, le Feu bat le Métal, le Métal bat le Bois, le Bois bat la Terre, la Terre bat l\'Eau.',
    'Les Gardiens avec Provocation obligent les ennemis à les frapper.',
    'Les doublons ne sont pas perdus : ils donnent des étoiles (+stats) !',
    'Trois créatures de la même faction activent un gros bonus de synergie.',
    'Trois classes différentes : bonus « Équipe Équilibrée ».',
    'Les salles dorées <x-i class=ic-sparkle></x-i> cachent des secrets...',
    'Les élites <x-i class=ic-skull></x-i> lâchent de meilleures récompenses.',
    'Monter de niveau 5, 12 et 20 débloque des talents à choisir.',
    'Les créatures évoluent aux niveaux 10 et 20 avec des Poils d\'Or.',
    'Un Morpion, ça s\'accroche. On vous aura prévenus.',
  ];
})(window.G);
