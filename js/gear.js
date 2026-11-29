/* =========================================================
   SLIPLAND V6 — Équipement à 6 emplacements visibles sur les Zobs
   V7 : 4 emplacements — Tête, Cou, Mains, Pieds.
   Chaque objet a un type (tete, cou, main, pied), une apparence (lk) dessinée
   en calque sur le Zob, des statistiques et parfois un effet spécial.
   ========================================================= */
(function (G) {
  'use strict';
  const I = (n) => G.icon(n);

  /* ---------- emplacements et types ---------- */
  G.SLOTS = {
    tete: { n: 'Tête', ico: I('hat'), type: 'tete' },
    cou:  { n: 'Cou', ico: I('ring'), type: 'cou' },
    mains: { n: 'Mains', ico: I('sword'), type: 'main' },
    pieds: { n: 'Pieds', ico: I('boot'), type: 'pied' },
  };
  G.SLOT_ORDER = ['tete', 'cou', 'mains', 'pieds'];
  G.ITYPE = {
    tete: { n: 'Tête', ico: I('hat'), pos: ['tete'] },
    cou:  { n: 'Cou', ico: I('ring'), pos: ['cou'] },
    main: { n: 'Mains', ico: I('sword'), pos: ['mains'] },
    pied: { n: 'Pieds', ico: I('boot'), pos: ['pieds'] },
  };
  // compatibilité : les écrans existants lisent G.SLOTS[I.slot] avec le type de l'objet
  Object.keys(G.ITYPE).forEach(k => { if (!G.SLOTS[k]) Object.defineProperty(G.SLOTS, k, { value: G.ITYPE[k], enumerable: false }); });

  /* ---------- objets existants : nouveau type et apparence ---------- */
  const RE = {
    slip:       ['tete', ['hat', 'slip']],        chaussette: ['pied', ['shoe', 'sock']],
    gourmette:  ['main', ['weapon', 'bracelet']], bonnet:     ['tete', ['hat', 'beanie']],
    baskets:    ['pied', ['shoe', 'sneaker']],    pommade:    ['main', ['weapon', 'flask']],
    piercing:   ['tete', ['earring', 'gold']],    string:     ['cou', ['acc', 'scarf']],
    noeudpap:   ['cou', ['acc', 'bowtie']],       spray:      ['main', ['weapon', 'spray']],
    haltere:    ['main', ['weapon', 'dumbbell']], armure:     ['cou', ['acc', 'collar']],
    dentier:    ['main', ['weapon', 'dentures']], oursin:     ['main', ['weapon', 'spikyshield']],
    sablier:    ['main', ['weapon', 'hourglass']], marteau:   ['main', ['weapon', 'hammer']],
    capesuper:  ['cou', ['cape', 'red']],         couronne:   ['tete', ['hat', 'crown']],
    pilule:     ['main', ['weapon', 'pill']],     excalibite: ['main', ['weapon', 'goldsword']],
    aureole:    ['tete', ['hat', 'halo']],        slipneant:  ['tete', ['hat', 'slipneant']],
    cornezob:   ['tete', ['hat', 'unicorn']],     echarpemor: ['cou', ['acc', 'scarf']],
    capotetit:  ['main', ['weapon', 'shield']],   bagueraid:  ['main', ['weapon', 'ring']],
    casqueviki: ['tete', ['hat', 'viking']],      lanterne:   ['tete', ['hat', 'hardhat']],
    talisman:   ['cou', ['acc', 'necklace']],     monocle:    ['tete', ['glasses', 'monocle']],
    chemisette: ['cou', ['acc', 'flowerlei']],    lunsoleil:  ['tete', ['glasses', 'sun']],
    collierdent:['cou', ['acc', 'chain']],        toque:      ['tete', ['hat', 'chef']],
  };
  // nouveaux objets : chaque emplacement a des choix dans chaque rareté
  Object.assign(G.ITEMS, {
    // tête
    casque:      { n: 'Casque Cabossé', r: 'C', ico: I('hat'), d: 'Il a pris des coups pour toi.', m: { def: 0.12 } },
    bandeau:     { n: 'Bandeau de Sueur', r: 'C', ico: I('hat'), d: 'Pour courir sans transpirer des yeux.', m: { spd: 0.06, atk: 0.04 } },
    lunrondes:   { n: 'Lunettes Rondes', r: 'C', ico: I('glasses'), d: 'On voit mieux où taper.', m: { crit: 0.05 }, f: { dodge: 0.03 } },
    pirate:      { n: 'Tricorne de Corsaire', r: 'R', ico: I('hat'), d: 'À l\'abordage des points faibles.', m: { crit: 0.1 }, f: { critDmg: 0.2 } },
    cowboy:      { n: 'Chapeau de Cow-Zob', r: 'R', ico: I('hat'), d: 'Dégaine plus vite que son ombre.', m: { atk: 0.1, spd: 0.05 } },
    sorcier:     { n: 'Chapeau de Mage Mou', r: 'E', ico: I('hat'), d: 'Les soins et les sorts gagnent en puissance.', m: { atk: 0.15 }, f: { healBoost: 0.2 } },
    visiere:     { n: 'Visière Tactique', r: 'E', ico: I('glasses'), d: 'Repère les failles de l\'armure.', m: { crit: 0.06 }, f: { pen: 0.2 } },
    // cou
    cravate:     { n: 'Cravate du Lundi', r: 'C', ico: I('ring'), d: 'Sérieux et résistant.', m: { def: 0.08, hp: 0.04 } },
    collier:     { n: 'Collier Clouté', r: 'C', ico: I('ring'), d: 'Un peu punk.', m: { hp: 0.08 } },
    medaille:    { n: 'Médaille du Courage', r: 'R', ico: I('medal'), d: 'Décernée pour bravoure en slip.', m: { hp: 0.1 }, f: { regen: 0.02 } },
    chaineor:    { n: 'Chaîne en Or Massif', r: 'R', ico: I('ring'), d: 'Lourde, donc elle tape fort.', m: { atk: 0.12 } },
    // mains
    epeebois:    { n: 'Épée en Bois', r: 'C', ico: I('sword'), d: 'Ça pique quand même.', m: { atk: 0.1 } },
    bouclierbois:{ n: 'Bouclier en Bois', r: 'C', ico: I('shield'), d: 'Absorbe une partie des coups.', m: { def: 0.1 }, f: { dmgRed: 0.04 } },
    dague:       { n: 'Dague Rouillée', r: 'C', ico: I('dagger'), d: 'Petite, rapide, critique.', m: { crit: 0.08, atk: 0.04 } },
    fiole:       { n: 'Fiole de Jus Tiède', r: 'C', ico: I('flask'), d: 'Une gorgée de temps en temps.', f: { regen: 0.03 } },
    micro:       { n: 'Micro de Karaoké', r: 'C', ico: I('music'), d: 'Motive toute l\'équipe.', f: { auraAtk: 0.03 } },
    baguette:    { n: 'Baguette Magique', r: 'R', ico: I('sparkle'), d: 'Renforce les soins et les boucliers.', m: { atk: 0.06 }, f: { healBoost: 0.2 } },
    baton:       { n: 'Bâton de Druide', r: 'R', ico: I('tree'), d: 'Un soigneur ne sort jamais sans.', m: { hp: 0.08 }, f: { healBoost: 0.15 } },
    hache:       { n: 'Hache de Bûcheron', r: 'R', ico: I('axe'), d: 'Fend les armures.', m: { atk: 0.14 }, f: { pen: 0.08 } },
    guitare:     { n: 'Guitare Électrique', r: 'R', ico: I('music'), d: 'Le solo galvanise les alliés.', m: { spd: 0.04 }, f: { auraAtk: 0.05 } },
    grimoire:    { n: 'Grimoire Interdit', r: 'E', ico: I('book'), d: 'Recharge plus vite les compétences.', m: { atk: 0.08 }, f: { cdr: 1 } },
    trident:     { n: 'Trident des Abysses', r: 'E', ico: I('wave'), d: 'Perce la défense.', m: { atk: 0.18 }, f: { pen: 0.12 } },
    griffes:     { n: 'Griffes d\'Acier', r: 'E', ico: I('dagger'), d: 'Coups critiques dévastateurs.', m: { crit: 0.12 }, f: { critDmg: 0.25 } },
    eclair:      { n: 'Sceptre de Foudre', r: 'L', ico: I('bolt'), d: 'Chaque coup peut étourdir.', m: { atk: 0.25 }, f: { stunOnHit: 0.1 } },
    bouclieroyal:{ n: 'Bouclier Royal', r: 'L', ico: I('shield'), d: 'Le meilleur ami d\'un tank.', m: { def: 0.3 }, f: { dmgRed: 0.12, startShield: 0.1 } },
    // pieds
    bottes:      { n: 'Bottes de Pluie', r: 'C', ico: I('shirt'), d: 'Les pieds au sec, la défense en hausse.', m: { def: 0.08, hp: 0.04 } },
    tongs:       { n: 'Tongs de Plage', r: 'C', ico: I('shirt'), d: 'Flip, flop, esquive.', m: { spd: 0.03 }, f: { dodge: 0.05 } },
    patins:      { n: 'Patins à Roulettes', r: 'R', ico: I('shirt'), d: 'Part en tête du combat.', m: { spd: 0.12 }, f: { first: 0.2 } },
    chaussons:   { n: 'Chaussons Lapin', r: 'R', ico: I('shirt'), d: 'Confortables et réparateurs.', m: { hp: 0.1 }, f: { regen: 0.02 } },
    santiags:    { n: 'Santiags à Éperons', r: 'E', ico: I('shirt'), d: 'Des coups de pied précis.', m: { atk: 0.12, crit: 0.06 } },
    bottesailees:{ n: 'Bottes Ailées', r: 'E', ico: I('shirt'), d: 'Légères comme une plume.', m: { spd: 0.15 }, f: { dodge: 0.08 } },
    solerets:    { n: 'Solerets d\'Acier', r: 'L', ico: I('shield'), d: 'Ancrés dans le sol, imperturbables.', m: { def: 0.2 }, f: { dmgRed: 0.1 } },
    septlieues:  { n: 'Bottes de Sept Lieues', r: 'L', ico: I('fast'), d: 'Toujours le premier à agir.', m: { spd: 0.22 }, f: { first: 0.4 } },
    pantoufles:  { n: 'Pantoufles du Néant', r: 'M', ico: I('planet'), d: 'Marchent sur le vide.', m: { spd: 0.2, hp: 0.15 }, f: { dodge: 0.1 } },
  });
  Object.assign(RE, {
    casque: ['tete', ['hat', 'helmet']], bandeau: ['tete', ['hat', 'headband']], lunrondes: ['tete', ['glasses', 'round']],
    pirate: ['tete', ['hat', 'pirate']], cowboy: ['tete', ['hat', 'cowboy']], sorcier: ['tete', ['hat', 'wizard']], visiere: ['tete', ['glasses', 'visor']],
    cravate: ['cou', ['acc', 'tie']], collier: ['cou', ['acc', 'collar']], medaille: ['cou', ['acc', 'medal']], chaineor: ['cou', ['acc', 'chain']],
    epeebois: ['main', ['weapon', 'woodsword']], bouclierbois: ['main', ['weapon', 'woodshield']], dague: ['main', ['weapon', 'dagger']],
    fiole: ['main', ['weapon', 'flask']], micro: ['main', ['weapon', 'mic']], baguette: ['main', ['weapon', 'wand']], baton: ['main', ['weapon', 'staff']],
    hache: ['main', ['weapon', 'axe']], guitare: ['main', ['weapon', 'guitar']], grimoire: ['main', ['weapon', 'book']], trident: ['main', ['weapon', 'trident']],
    griffes: ['main', ['weapon', 'claw']], eclair: ['main', ['weapon', 'lightning']], bouclieroyal: ['main', ['weapon', 'royalshield']],
    bottes: ['pied', ['shoe', 'boot']], tongs: ['pied', ['shoe', 'sandal']], patins: ['pied', ['shoe', 'skate']], chaussons: ['pied', ['shoe', 'slipper']],
    santiags: ['pied', ['shoe', 'cowboyboot']], bottesailees: ['pied', ['shoe', 'winged']], solerets: ['pied', ['shoe', 'armored']],
    septlieues: ['pied', ['shoe', 'wingedgold']], pantoufles: ['pied', ['shoe', 'void']],
  });
  const FALLBACK = { tete: ['hat', 'beanie'], cou: ['acc', 'necklace'], main: ['weapon', 'wand'], pied: ['shoe', 'sneaker'] };
  const SLOT_LEGACY = { tete: 'tete', cou: 'cou', corps: 'cou', charme: 'main' };
  for (const k in G.ITEMS) {
    const it = G.ITEMS[k], r = RE[k];
    it.slot = r ? r[0] : (SLOT_LEGACY[it.slot] || 'main');
    it.lk = r ? r[1] : FALLBACK[it.slot];
  }
  // illustration de chaque objet : le même dessin que celui porté par le Zob
  for (const k in G.ITEMS) { G.ITEMS[k].ico = G.itemSVG(k) || G.ITEMS[k].ico; }
  G.slotType = (pos) => (G.SLOTS[pos] && G.SLOTS[pos].type) || pos;
  G.itemType = (it) => G.ITEMS[(it && it.id) || it].slot;

  /* ---------- apparence : skin neutre + calques ---------- */
  const WEAR = ['cape', 'bandana', 'briefs', 'chest'];
  G.neutralLook = function (lk) {
    const o = Object.assign({}, lk);
    o.hat = 'none'; o.wpn = 'none'; delete o.acc;
    o.ex = (lk.ex || []).filter(x => !WEAR.includes(x));
    if (['glasses', 'shades', 'monocle'].includes(o.eyes)) o.eyes = 'round';
    return o;
  };
  G.gearLook = function (e) {
    const out = {}; if (!e || !e.items) return out;
    for (const pos of G.SLOT_ORDER) {
      const iid = e.items[pos]; if (!iid) continue;
      const it = G.S.inv.find(i => i.iid === iid); if (!it || !G.ITEMS[it.id]) continue;
      const [k, v] = G.ITEMS[it.id].lk, g = { k, v, id: it.id };
      // V7 : l'objet des mains est tenu en main droite ; les chaussures habillent les deux pieds
      if (pos === 'mains') out.md = g; else if (pos === 'pieds') { out.pg = g; out.pd = g; } else out[pos] = g;
    }
    return out;
  };

  /* ---------- équiper / retirer / remplacer ---------- */
  G.itemsOf = (e) => G.SLOT_ORDER.map(p => e.items && e.items[p]).filter(Boolean).map(iid => G.S.inv.find(i => i.iid === iid)).filter(Boolean);
  G.posOf = (e, iid) => { if (!e || !e.items) return null; for (const p of G.SLOT_ORDER) if (e.items[p] === iid) return p; return null; };
  G.itemOwner = function (iid) { for (const sid in G.S.coll) if (G.posOf(G.S.coll[sid], iid)) return sid; return null; };
  G.equipTarget = null; // emplacement visé par le sélecteur d'équipement
  G.freePos = function (e, type) {
    const ps = G.ITYPE[type].pos;
    return ps.find(p => !(e.items || {})[p]) || ps[0];
  };
  G.equip = function (sid, iid, pos) {
    const it = G.S.inv.find(i => i.iid === iid); const e = G.S.coll[sid]; if (!it || !e) return false;
    const type = G.itemType(it);
    if (!pos && G.equipTarget && G.equipTarget.sid === sid && G.slotType(G.equipTarget.pos) === type) pos = G.equipTarget.pos;
    if (!pos || G.slotType(pos) !== type) pos = G.freePos(e, type);
    const own = G.itemOwner(iid); if (own) { const oe = G.S.coll[own]; const p0 = G.posOf(oe, iid); if (p0) delete oe.items[p0]; }
    e.items = e.items || {}; e.items[pos] = iid; e.item = null;
    G.equipTarget = null; G.stat('equips'); G.save();
    return pos;
  };
  G.unequip = function (sid, posOrType) {
    const e = G.S.coll[sid]; if (!e || !e.items) return;
    if (G.SLOT_ORDER.includes(posOrType)) delete e.items[posOrType];
    else { const ps = (G.ITYPE[posOrType] || {}).pos || []; const p = ps.find(x => e.items[x]); if (p) delete e.items[p]; }
    G.save();
  };
  G.unequipItem = function (iid) { const sid = G.itemOwner(iid); if (!sid) return; delete G.S.coll[sid].items[G.posOf(G.S.coll[sid], iid)]; G.save(); };
  G.compareGear = function (sid, iid, pos) {
    const e = G.S.coll[sid], it = G.S.inv.find(i => i.iid === iid); if (!e || !it) return null;
    const type = G.itemType(it);
    if (!pos && G.equipTarget && G.equipTarget.sid === sid && G.slotType(G.equipTarget.pos) === type) pos = G.equipTarget.pos;
    if (!pos || G.slotType(pos) !== type) pos = G.freePos(e, type);
    const before = G.calcStats(sid, e, { global: G.globalMods(null) });
    const items = Object.assign({}, e.items); for (const p in items) if (items[p] === iid) delete items[p];
    items[pos] = iid;
    const after = G.calcStats(sid, Object.assign({}, e, { items }), { global: G.globalMods(null) });
    return { before, after, pos, dBP: G.power(after) - G.power(before) };
  };

  /* ---------- plafonds contre les combinaisons abusives ---------- */
  G.FLAG_CAP = { lifesteal: 0.35, reflect: 0.5, cdr: 1, dmgRed: 0.4, pen: 0.5, regen: 0.1, startShield: 0.5, stunOnHit: 0.25, burnOnHit: 0.6, dodge: 0.4, first: 1, healBoost: 0.8, critDmg: 1.5, auraAtk: 0.2, startEnergy: 60, rampAtk: 0.06, echo: 0.3 };
  G.ITEM_CAP = { hp: 2.5, atk: 2.5, def: 2.5, spd: 1.6, crit: 0.4 }; // multiplicateur max dû à l'équipement (crit : +40 points)
  const _calc = G.calcStats;
  G.calcStats = function (sid, e, ctx = {}) {
    const full = _calc(sid, e, ctx);
    if (e && e.items && Object.keys(e.items).length) {
      const bare = _calc(sid, Object.assign({}, e, { items: {} }), ctx);
      ['hp', 'atk', 'def', 'spd'].forEach(k => { if (bare[k] > 0 && full[k] / bare[k] > G.ITEM_CAP[k]) full[k] = Math.round(bare[k] * G.ITEM_CAP[k]); });
      if (full.crit - bare.crit > G.ITEM_CAP.crit) full.crit = bare.crit + G.ITEM_CAP.crit;
    }
    for (const k in G.FLAG_CAP) if (full.f[k] > G.FLAG_CAP[k]) full.f[k] = G.FLAG_CAP[k];
    return full;
  };
  const _fn = G.flagName;
  G.flagName = function (k, v) {
    const p = Math.round(v * 100);
    return ({ pen: `Ignore ${p}% de la DÉF`, dmgRed: `-${p}% de dégâts subis`, healBoost: `+${p}% de soins et boucliers` })[k] || _fn(k, v);
  };

  /* ---------- migration : anciens emplacements (tête, cou, corps, accessoire) ---------- */
  const _mig = G.migrate;
  G.migrate = function () {
    _mig();
    const S = G.S;
    if (!S.v6) {
      for (const sid in S.coll) {
        const e = S.coll[sid]; const old = Object.values(e.items || {}).filter(Boolean); e.items = {};
        old.forEach(iid => { const it = S.inv.find(i => i.iid === iid); if (!it || !G.ITEMS[it.id]) return; const ps = G.ITYPE[G.itemType(it)].pos; const p = ps.find(x => !e.items[x]); if (p) e.items[p] = iid; });
      }
      S.v6 = 1;
    }
  };
})(window.G);
