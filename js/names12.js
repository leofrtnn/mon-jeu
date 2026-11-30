/* =========================================================
   SLIPLAND V12 — Noms des Zobs : 7 noms écrits à la main pour chaque Zob (un par forme),
   sans préfixe « P'tit » à répétition ni suffixes artificiels (Adulte, Alpha, Ultime...).
   Forme 1-2 : jeune · 3-4 : affirmé · 5 : redoutable · 6 (niv. 100) : métamorphose · 7 (niv. 200) : aboutissement.
   ========================================================= */
(function (G) {
  'use strict';
  G.NAMES12 = {
    // ---------- FROID ----------
    zboub:        ['Zboubichon', 'Zboub', 'Zboub Blindé', 'Sir Zboub de Fer', 'Zboubastion', 'Glacier-Zboub le Rempart', 'Zboub-Banquise, Mur du Monde'],
    paf:          ['Pafounet', 'Paf le Chien', 'Paf le Loup', 'Paf Croc-de-Givre', 'Pafenrir', 'Paf, Hurleur des Blizzards', 'Pafenrir Dévoreur de Lunes'],
    kekette:      ['Glaçounette', 'Kékette Givrée', 'Kékette Polaire', 'Kékette des Neiges', 'Blizzarkette', 'Impératrice Kékette du Givre', 'Kékette Zéro Absolu'],
    braquemart:   ['Braquinou', 'Braquemart', 'Braquemart le Barbare', 'Jarl Braquemart', 'Braquemart Brise-Glace', 'Braquemart, Seigneur de Valzob', 'Ragnabraque, Fin des Glaces'],
    vergette:     ['Vergeotte', 'Vergette', 'Sainte Vergette', 'Vergette la Lumineuse', 'Vergette des Aurores', 'Archange Vergette', 'Vergette Séraphine Boréale'],
    tetedenoeud:  ['Nœunœud', 'Tête de Nœud', 'Tête de Nœud Royale', 'Barde Nœud-Coulant', 'Nœud Gordien', 'Grand Nœud des Sept Vents', 'Nœud Cosmique, Poète Infini'],
    jeanmichel:   ['Jean-Mimi', 'Jean-Michel Le Gland', 'Jean-Michel Éternel', 'Président Jean-Michel', 'Jean-Michel Monumental', 'Jean-Michel, Gland de la Nation', 'Jean-Michel Immortel, Gland Suprême'],
    // ---------- CHAUD ----------
    popaul:       ['Popaulito', 'Popaul', 'Popaul l\'Énervé', 'Popaul Primal', 'Popaul Rage-Brûlante', 'Popaul, Fléau Volcanique', 'Popaulcalypse'],
    biroute:      ['Birouchette', 'Biroute', 'Biroute Rockstar', 'Biroute Hard-Rock', 'Biroute Feedback', 'Biroute, Dieu du Larsen', 'Birouteslave, Riff Éternel'],
    lavazob:      ['Tisonnet', 'Lavazob', 'Magmazob', 'Magmazob Coulée-Vive', 'Pyrozob', 'Éruptozob, Cœur de Lave', 'Supervolcazob'],
    mandrin:      ['Mandrinou', 'Mandrin le Bandit', 'Mandrin Roi des Voleurs', 'Mandrin Main-Rapide', 'Mandrin des Grands Chemins', 'Mandrin, Prince des Ombres Brûlantes', 'Mandrin le Grand Casse'],
    engin:        ['Enginet', 'L\'Engin', 'Le Gros Engin', 'L\'Engin Lourd', 'Mégengin', 'Engin, Forge Ambulante', 'Engin Titanesque, Usine à Baffes'],
    dardevil:     ['Diablotin', 'Dardevil', 'Dardevil Infernal', 'Dardevil Cornes-Brûlées', 'Archidardevil', 'Dardevil, Seigneur des Braises', 'Dardémon, Roi des Enfers'],
    zobert:       ['Frérot Zobert', 'Frère Zobert', 'Abbé Zobert', 'Prieur Zobert', 'Zobert le Bienheureux', 'Saint Zobert de la Brasserie', 'Pape Zobert Ier'],
    biroutelee:   ['Scarabée Lee', 'Biroute Lee', 'Biroute Lee Dragon', 'Biroute Poing-de-Feu', 'Biroute Lee Phénix', 'Biroute, Dragon Céleste', 'Biroute Lee, Légende du Kung-Zob'],
    bitezilla:    ['Bitezillon', 'Bitezilla', 'Bitezilla Radioactive', 'Mécha-Bitezilla', 'Bitezilla Atomique', 'Bitezilla, Roi des Monstres', 'Omégazilla'],
    zizitop:      ['Zizi Tip', 'Zizi Top', 'Zizi Top Blues', 'Zizi Top Boogie', 'Zizi Top Légendaire', 'Zizi Top, Barbe Électrique', 'Zizi Top, Dieu du Blues-Rock'],
    braisouille:  ['Braisounette', 'Braisouille', 'Grande Braisouille', 'Braisouille Fiesta', 'Braisouille Feu d\'Artifice', 'Braisouille, Reine du Bal Brûlant', 'Braisouille Supernova'],
    // ---------- POILU ----------
    zizi:         ['Zizinet', 'Zizi', 'Zizi Ninja', 'Grand Maître Zizi', 'Zizi Lame-d\'Ombre', 'Zizi, Shogun des Poils', 'Zizi Kami, Lame Invisible'],
    zgeg:         ['Zgegounet', 'Zgeg', 'Zgeg Sauvage', 'Zgeg Crinière-Folle', 'Zgeg des Broussailles', 'Zgeg, Fauve Primordial', 'Zgegarou, Bête Suprême'],
    morpion:      ['Lentichou', 'Morpion', 'Morpion Collant', 'Morpion Grappin', 'Morpion Géant', 'Morpion, Reine de la Toison', 'Morpionarque'],
    bistouquette: ['Graine de Bistou', 'Bistouquette', 'Bistouquette Druide', 'Bistouquette Fleurie', 'Bistouquette des Bois Sacrés', 'Bistouquette, Esprit de la Forêt', 'Grande Mère Bistouquette'],
    boutdchou:    ['Choupinou', 'Bout d\'Chou', 'Gros Bout d\'Chou', 'Bout d\'Chou Câlin', 'Chou Colossal', 'Bout d\'Chou, Gardien des Câlins', 'Méga-Chou Tendresse'],
    pinocchibre:  ['Brindille', 'Pinocchibre', 'Pinocchibre le Menteur', 'Pinocchibre Nez-Long', 'Pinocchibre l\'Affabulateur', 'Pinocchibre, Grand Mytho', 'Pinocchibre, Arbre à Bobards'],
    burnasse:     ['Burnichette', 'Burnasse', 'Burnasse Colossale', 'Burnasse Montagne', 'Burnasse Titanesque', 'Burnasse, Pilier du Monde', 'Burnassaurus Maximus'],
    chibrosaure:  ['Chibrœuf', 'Chibrosaure', 'Chibrosaurus Rex', 'Chibrosaure Écailleux', 'Chibrosaure Tyran', 'Chibrosaure, Terreur Jurassique', 'Chibrosaure Primordial'],
    popol:        ['Popol Junior', 'Grand-Père Popol', 'Popol l\'Ancien', 'Popol Vétéran', 'Popol Barbe-Sage', 'Popol, Patriarche des Poils', 'Popol l\'Immémorial'],
    // ---------- GLUANT (Terre) ----------
    kiki:         ['Kikinou', 'Kiki', 'Kiki Infirmier', 'Docteur Kiki', 'Professeur Kiki', 'Kiki, Grand Guérisseur', 'Kiki Panacée'],
    teub:         ['Teubette', 'La Teub', 'Teub de Pierre', 'Teub Granitique', 'Teub Menhir', 'Teub, Montagne qui Dort', 'Teub Tectonique'],
    speleo:       ['Spéléochon', 'Spéléobite', 'Spéléobite Abyssal', 'Spéléobite Foreur', 'Spéléobite Géodique', 'Spéléobite, Roi des Cavernes', 'Spéléobite du Noyau Terrestre'],
    bigorneau:    ['Bigornichon', 'Bigorneau', 'Bigorneau Éclair', 'Bigorneau Supersonique', 'Bigorneau Turbo', 'Bigorneau, Comète des Marais', 'Bigorneau Mach 10'],
    zigoto:       ['Zigoton', 'Zigoto le Clown', 'Zigoto le Magnifique', 'Zigoto l\'Illusionniste', 'Zigoto Grand Guignol', 'Zigoto, Roi du Cirque', 'Zigoto, Farce Cosmique'],
    prepuce:      ['Prépucinet', 'Professeur Prépuce', 'Doyen Prépuce', 'Prépuce Suprême', 'Recteur Prépuce', 'Prépuce, Archimage des Glaises', 'Prépuce Omniscient'],
    debandade:    ['Débandounet', 'Seigneur Débandade', 'Débandade Repentie', 'Débandade Molle-Fureur', 'Débandade Ressuscité', 'Débandade, Tyran Gélatineux', 'Débandade l\'Éternel Retour'],
    // ---------- COSMIQUE (Métal) ----------
    quequette:    ['Quéquinette', 'Quéquette', 'Quéquette l\'Apprentie', 'Archimage Quéquette', 'Quéquette Arcanique', 'Quéquette, Sorcière des Étoiles', 'Quéquette Omnisciente'],
    astrobite:    ['Astrobébé', 'Astrobite', 'Astrobite Galactique', 'Astrobite Orbital', 'Astrobite Nébuleux', 'Astrobite, Voyageur Stellaire', 'Astrobite Big Bang'],
    chibrator:    ['Chibrator Mini', 'Chibrator', 'Chibrator 3000', 'Chibrator 9000', 'Chibrator Méga-Unité', 'Chibrator, Forteresse Cybernétique', 'Chibrator Oméga Prime'],
    trique:       ['Triquette', 'Trique', 'Trique Disco', 'Trique Paillettes', 'Trique Funk Galactique', 'Trique, Roi de la Boule à Facettes', 'Trique Stayin\' Alive'],
    phallussine:  ['Ombrelette', 'Phallussine', 'Phallussine des Ombres', 'Phallussine Lame-Noire', 'Phallussine Spectrale', 'Phallussine, Main du Néant', 'Phallussine Éclipse Totale'],
    zoblunaire:   ['Croissant de Zob', 'Zob Lunaire', 'Zob Éclipse', 'Zob Marée-Haute', 'Zob Pleine Lune', 'Zob, Gardien des Nuits', 'Zob Sélénite Éternel'],
    glandalf:     ['Glandounet', 'Glandalf le Gris', 'Glandalf le Blanc', 'Glandalf le Pèlerin', 'Glandalf Bâton-Tonnerre', 'Glandalf, Maître des Anneaux', 'Glandalf l\'Immortel'],
    teubinator:   ['Teubinator T-1', 'Teubinator', 'Teubinator T-800', 'Teubinator T-1000', 'Teubinator Exécuteur', 'Teubinator, Juge du Futur', 'Teubinator Jugement Dernier'],
    maitrezobi:   ['Zobi Padawan', 'Maître Zobi', 'Maître Zobi Sage', 'Grand Maître Zobi', 'Zobi Lumière-Verte', 'Zobi, Gardien de la Force', 'Zobi Un-avec-la-Force'],
    phallusdivin: ['Chérubite', 'Phallus Divin', 'Phallus Rayonnant', 'Phallus Prophète', 'Phallus Olympien', 'Phallus, Lumière des Mondes', 'Phallus Créateur'],
    comete:       ['Étincelle', 'Queue de Comète', 'Comète Filante', 'Comète Supraluminique', 'Comète Pulsar', 'Comète, Flèche des Galaxies', 'Comète Trou Noir'],
    zeus:         ['Zeusichon', 'Zeus du Zob', 'Zeus Tonnant', 'Zeus Foudroyant', 'Zeus Olympique', 'Zeus, Roi de l\'Olympe', 'Zeus Panthéon Suprême'],
    zigounette:   ['Zigounet', 'Monsieur Zigounette', 'Zigounette Gentleman', 'Sir Zigounette', 'Lord Zigounette', 'Zigounette, Baron de l\'Infini', 'Zigounette, Maître du Temps'],
    zobeclipse:   ['Zob Pénombre', 'Zob Éclipsé', 'Zob Éclipsé Total', 'Zob Couronne Noire', 'Zob Syzygie', 'Zob, Dévoreur d\'Étoiles', 'Zob Horizon des Événements'],
  };
  const _fn = G.formNames;
  G.formNames = function (sid) { const n = G.NAMES12[sid]; return n ? n.slice() : _fn(sid); };
  G.formName = (sid, stage) => { const sp = G.SPECIES[sid]; if (!sp || !sp.sk) return sp ? sp.n : sid; return G.formNames(sid)[Math.max(0, Math.min(6, stage || 0))]; };
  // le nom de base de l'espèce (forme 2) reste le nom « officiel » ; quelques noms trop génériques sont renommés
  if (G.SPECIES.zizi) G.SPECIES.zizi.n = 'Zizi';
})(window.G);
