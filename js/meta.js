/* =========================================================
   SLIPLAND — Systèmes de progression long terme (v3)
   Ressources, évolution (8 stades), ascension, entraînement, équipement à 4 emplacements,
   coffre idle, boss du jour, boss mensuel, clés de donjon, battle pass, œufs, missions,
   tracks, paliers d'étages, récompense 30 jours, équipes sauvegardées, migration.
   ========================================================= */
(function (G) {
  'use strict';
  const DAY = 86400000, HOUR = 3600000, MIN = 60000;

  /* ================== RESSOURCES ================== */
  G.RES = {
    jus:    { n: 'Goutte de sperme', ico: '<x-i class=ic-flask></x-i>', d: 'Potion d\'XP. Sert à monter le niveau des créatures.' },
    ore:    { n: 'Poils de couilles', ico: '<x-i class=ic-ore></x-i>', d: 'Sert à monter le niveau des objets, à l\'entraînement et à l\'ascension.' },
    cristal:{ n: 'Cristal d\'Évolution', ico: '<x-i class=ic-crystal></x-i>', d: 'Indispensable pour faire évoluer une créature.' },
    eclat:  { n: 'Vœu', ico: '<x-i class=ic-wish></x-i>', d: 'Sert à l\'ascension des Zobs (1 vœu pour ★1, 2 pour ★2... jusqu\'à ★5).' },
    gland:  { n: 'Gland Mystique', ico: '<x-i class=ic-acorn></x-i>', d: 'Ultra rare. Débloque les évolutions secrètes.' },
    frag:   { n: 'Fragment de Bite', ico: '<x-i class=ic-egg></x-i>', d: '5 fragments = 1 Bite à branler.' },
    keys:   { n: 'Clé de Donjon', ico: '<x-i class=ic-key></x-i>', d: 'Permet d\'entrer dans les donjons d\'entraînement.' },
  };
  G.res = (k) => (G.S.res && G.S.res[k]) || 0;
  G.addRes = function (obj, mult = 1) {
    for (const k in obj) {
      const v = Math.round(obj[k] * mult);
      if (k === 'gems') G.S.gems += v;
      else if (k === 'poils') G.S.poils += v;
      else if (k === 'egg_mystere' || k === 'egg_astral' || k === 'egg_cosmique') G.S.eggs[k.slice(4)] = (G.S.eggs[k.slice(4)] || 0) + v;
      else if (k === 'bp') G.addBP(v);
      else G.S.res[k] = (G.S.res[k] || 0) + v;
      if (k === 'jus' || k === 'ore') G.stat(k + 'Got', Math.max(0, v));
    }
    while ((G.S.res.frag || 0) >= 5) { G.S.res.frag -= 5; G.S.eggs.mystere = (G.S.eggs.mystere || 0) + 1; G.toast('<x-i class=ic-egg></x-i> 5 fragments → 1 Bite à branler !'); }
    G.save();
  };
  G.canPay = (cost) => Object.entries(cost).every(([k, v]) => (k === 'gems' ? G.S.gems : k === 'poils' ? G.S.poils : G.res(k)) >= v);
  G.pay = function (cost) { if (!G.canPay(cost)) return false; const neg = {}; for (const k in cost) neg[k] = -cost[k]; G.addRes(neg); return true; };
  G.resIco = (k) => k === 'gems' ? '<x-i class=ic-gem></x-i>' : k === 'poils' ? '<x-i class=ic-poil></x-i>' : k.startsWith('egg_') ? G.EGGS[k.slice(4)].ico : (G.RES[k] || {}).ico || '?';
  G.resName = (k) => k === 'gems' ? 'Gemmes' : k === 'poils' ? 'Poils d\'Or' : k.startsWith('egg_') ? G.EGGS[k.slice(4)].n : (G.RES[k] || {}).n || k;
  G.fmtK = (n) => { n = Math.round(n); if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace('.0', '') + 'M'; if (n >= 1e4) return (n / 1e3).toFixed(1).replace('.0', '') + 'K'; return G.fmt(n); };
  G.rewardChips = (obj) => Object.entries(obj).map(([k, v]) => `<span class="rchip"><i>${G.resIco(k)}</i>${G.fmtK(v)}</span>`).join('');

  /* ================== TEMPS ================== */
  G.nextMidnight = () => { const d = new Date(); d.setHours(24, 0, 0, 0); return d.getTime(); };
  G.hms = (ms) => { ms = Math.max(0, ms); const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}`; };
  G.dh = (ms) => { const d = Math.floor(ms / DAY), h = Math.floor(ms % DAY / HOUR), m = Math.floor(ms % HOUR / MIN); return d ? `${d}j ${h}h` : h ? `${h}h ${m}min` : `${m}min`; };
  G.monthKey = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1); };
  G.monthEnd = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth() + 1, 1).getTime(); };
  G.dayIndex = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * MIN) / DAY);

  /* ================== ÉQUIPEMENT : 4 EMPLACEMENTS ================== */
  G.SLOTS = { tete: { n: 'Tête', ico: '<x-i class=ic-hat></x-i>' }, cou: { n: 'Cou', ico: '<x-i class=ic-ring></x-i>' }, corps: { n: 'Corps', ico: '<x-i class=ic-shirt></x-i>' }, charme: { n: 'Accessoire', ico: '<x-i class=ic-crystal></x-i>' } };
  const SLOT_OF = { slip: 'corps', chaussette: 'charme', gourmette: 'cou', bonnet: 'tete', baskets: 'corps', pommade: 'charme', piercing: 'tete', string: 'corps', noeudpap: 'cou', spray: 'charme', haltere: 'charme', armure: 'corps', dentier: 'tete', oursin: 'corps', sablier: 'charme', marteau: 'charme', capesuper: 'cou', couronne: 'tete', pilule: 'charme', excalibite: 'charme', aureole: 'tete', slipneant: 'corps' };
  Object.assign(G.ITEMS, {
    cornezob:   { n: 'Corne de Licorne-Zob', r: 'L', ico: '<x-i class=ic-paw></x-i>', d: 'Gagne 3% d\'attaque à chaque tour. Ça monte, ça monte...', m: { atk: 0.1 }, f: { rampAtk: 0.03 }, ex: 1 },
    echarpemor: { n: 'Écharpe en Morpion', r: 'L', ico: '<x-i class=ic-shirt></x-i>', d: 'Tricotée avec amour par 400 morpions. Ça gratte mais ça soigne.', m: { hp: 0.2 }, f: { regen: 0.03 }, ex: 1 },
    capotetit:  { n: 'Capote en Titane', r: 'L', ico: '<x-i class=ic-shield></x-i>', d: 'Résiste à tout. Même aux mauvaises blagues.', m: { def: 0.3 }, f: { startShield: 0.15 }, ex: 1 },
    bagueraid:  { n: 'Bague de Raideur', r: 'L', ico: '<x-i class=ic-crystal></x-i>', d: 'Remplit la jauge de Raideur dès le début du combat.', m: { atk: 0.12 }, f: { startEnergy: 25 }, ex: 1 },
    casqueviki: { n: 'Casque du Viking Mou', r: 'L', ico: '<x-i class=ic-shield></x-i>', d: 'Les cornes sont un peu tombantes. Personne n\'ose le dire.', m: { hp: 0.15, def: 0.15 }, ex: 1 },
    lanterne:   { n: 'Chapeau Lanterne', r: 'L', ico: '<x-i class=ic-fire></x-i>', d: 'Éclaire les points faibles de l\'ennemi.', m: { crit: 0.08 }, f: { critDmg: 0.5 }, ex: 1 },
    talisman:   { n: 'Talisman Explosif', r: 'L', ico: '<x-i class=ic-fire></x-i>', d: 'Ne pas secouer. Surtout ne pas secouer.', f: { burnOnHit: 0.3, stunOnHit: 0.05 }, ex: 1 },
    monocle:    { n: 'Monocle du Prépuce', r: 'L', ico: '<x-i class=ic-glasses></x-i>', d: 'Voir tout, comprendre tout, esquiver tout.', m: { crit: 0.1 }, f: { dodge: 0.15 }, ex: 1 },
    chemisette: { n: 'Chemisette Hawaïenne', r: 'E', ico: '<x-i class=ic-leaf></x-i>', d: 'Tellement détendue qu\'elle régénère.', m: { hp: 0.12 }, f: { regen: 0.02 } },
    lunsoleil:  { n: 'Lunettes de Soleil Zob', r: 'R', ico: '<x-i class=ic-glasses></x-i>', d: 'La classe absolue.', m: { crit: 0.06, spd: 0.04 } },
    collierdent:{ n: 'Collier de Dents', r: 'E', ico: '<x-i class=ic-fang></x-i>', d: 'Les dents de ses ennemis. Brr.', m: { atk: 0.14 }, f: { lifesteal: 0.05 } },
    toque:      { n: 'Toque Étoilée', r: 'R', ico: '<x-i class=ic-person></x-i>', d: 'Trois étoiles au guide Zoblin.', m: { def: 0.1, hp: 0.06 } },
  });
  Object.assign(SLOT_OF, { cornezob: 'tete', echarpemor: 'cou', capotetit: 'corps', bagueraid: 'charme', casqueviki: 'tete', lanterne: 'tete', talisman: 'charme', monocle: 'tete', chemisette: 'corps', lunsoleil: 'tete', collierdent: 'cou', toque: 'tete' });
  for (const k in G.ITEMS) G.ITEMS[k].slot = SLOT_OF[k] || 'charme';
  // les objets exclusifs n'apparaissent pas dans les tirages aléatoires
  const _rand = G.randomItemOfRarity;
  G.randomItemOfRarity = function (r) { const ids = Object.keys(G.ITEMS).filter(k => G.ITEMS[k].r === r && !G.ITEMS[k].ex); return G.pick(ids.length ? ids : Object.keys(G.ITEMS).filter(k => !G.ITEMS[k].ex)); };
  G.itemMaxLv = (it) => 15 + 5 * (it.asc || 0);
  G.itemK = (it) => { const lv = it.lv || 0; return (1 + 0.2 * Math.min(lv, 5) + 0.06 * Math.max(0, lv - 5)) * (1 + 0.25 * (it.asc || 0)); };
  G.itemLvCost = (it) => Math.round(60 * Math.pow((it.lv || 0) + 1, 1.5) * ({ C: 1, R: 1.4, E: 2, L: 3, M: 4 }[G.ITEMS[it.id].r]));
  G.itemsOf = (e) => Object.values(e.items || {}).map(iid => G.S.inv.find(i => i.iid === iid)).filter(Boolean);
  G.itemOwner = function (iid) { for (const sid in G.S.coll) { const e = G.S.coll[sid]; if (e.items && Object.values(e.items).includes(iid)) return sid; } return null; };
  G.equip = function (sid, iid) {
    const it = G.S.inv.find(i => i.iid === iid); if (!it) return;
    const own = G.itemOwner(iid); if (own) { const oe = G.S.coll[own]; for (const s in oe.items) if (oe.items[s] === iid) delete oe.items[s]; }
    const e = G.S.coll[sid]; e.items = e.items || {}; e.items[G.ITEMS[it.id].slot] = iid; e.item = null; G.save();
  };
  G.unequip = function (sid, slot) { const e = G.S.coll[sid]; if (e.items) delete e.items[slot]; G.save(); };
  G.ITEM_SRC = {};

  /* ================== ÉVOLUTION : 8 STADES ================== */
  G.ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
  G.EVO_MAX = 8;
  // requis pour passer du stade s au stade s+1 (index s)
  G.EVO_REQ = [null,
    { lvl: 4, cristal: 1, jus: 300 },
    { lvl: 9, cristal: 3, jus: 1200 },
    { lvl: 15, cristal: 5, jus: 4000, cond: 'aff1' },
    { lvl: 22, cristal: 8, jus: 10000 },
    { lvl: 30, cristal: 12, jus: 25000, cond: 'bat15' },
    { lvl: 40, cristal: 18, jus: 60000, cond: 'asc1' },
    { lvl: 50, cristal: 25, jus: 120000, cond: 'asc2' },
  ];
  G.COND = {
    aff1: { n: 'Affinité <x-i class=ic-heart></x-i> 1', ok: (e) => G.affinity(e) >= 1 },
    bat15: { n: '15 combats gagnés avec elle', ok: (e) => (e.bat || 0) >= 15 },
    asc1: { n: 'Ascension ★1', ok: (e) => (e.asc || 0) >= 1 },
    asc2: { n: 'Ascension ★2', ok: (e) => (e.asc || 0) >= 2 },
  };
  G.EVO_BONUS = ['', '', '+7% stats', 'Nouvelle forme !', 'Compétences +10%', '+7% stats', 'Forme finale !', 'Passif éveillé (x1.5)', 'Aura stellaire + compétences +10%'];
  G.stageFromEvo = function (sid, evo) {
    const mx = G.maxStage(sid);
    if (mx >= 2) return evo >= 6 ? 2 : evo >= 3 ? 1 : 0;
    if (mx === 1) return evo >= 4 ? 1 : 0;
    return 0;
  };
  G.evoCheck = function (sid) {
    const e = G.S.coll[sid]; if (!e) return null;
    const s = e.evo || 1; if (s >= G.EVO_MAX) return { max: true };
    const R = G.EVO_REQ[s];
    const checks = [
      { n: `Niveau ${R.lvl}`, ok: e.lvl >= R.lvl },
      { n: `${R.cristal} ${G.RES.cristal.ico} Cristaux`, ok: G.res('cristal') >= R.cristal, have: G.res('cristal'), need: R.cristal },
      { n: `${G.fmtK(R.jus)} ${G.RES.jus.ico} Goutte de sperme`, ok: G.res('jus') >= R.jus },
    ];
    if (R.cond) checks.push({ n: G.COND[R.cond].n, ok: G.COND[R.cond].ok(e) });
    return { s, R, checks, ok: checks.every(c => c.ok) };
  };
  G.canEvolve = (sid) => { const c = G.evoCheck(sid); return !!(c && c.ok); };
  G.doEvolve = function (sid) {
    const c = G.evoCheck(sid); if (!c || !c.ok) return false;
    const e = G.S.coll[sid];
    G.addRes({ cristal: -c.R.cristal, jus: -c.R.jus });
    e.evo = c.s + 1;
    const ns = G.stageFromEvo(sid, e.evo);
    if (ns !== e.stage) { e.stage = ns; G.S.dex.caught[G.formKey(sid, ns)] = 1; G.markSeen(sid, ns); }
    G.stat('evos'); G.statMax('maxEvo', e.evo); G.addBP(10); G.save();
    return true;
  };

  /* Évolutions secrètes */
  G.SECRET_FORMS = {
    popaul:     { n: 'Popaul Ultra Instinct', lk: { h: 200, s: 90, l: 72, hat: 'mohawk', eyes: 'star', ex: ['aura', 'flames', 'stars'] }, cond: 'Avoir gagné 60 combats avec lui', ok: (e) => (e.bat || 0) >= 60 },
    kiki:       { n: 'Archange Kiki', lk: { hat: 'halo', eyes: 'anime', ex: ['wings', 'aura', 'stars'] }, cond: 'Avoir soigné 20 000 PV au total', ok: () => (G.S.stats.heals || 0) >= 20000 },
    zboub:      { n: 'Zboub Divin', lk: { h: 46, s: 90, l: 62, hat: 'crown', ex: ['cape', 'aura', 'wings'] }, cond: 'Affinité <x-i class=ic-heart></x-i> 5', ok: (e) => G.affinity(e) >= 5 },
    zizi:       { n: 'Zizi Géant (ironie)', lk: { len: 1.6, w: 1.3, hat: 'ninja', ex: ['aura', 'speed'] }, cond: 'Infliger 200 coups critiques', ok: () => (G.S.stats.crits || 0) >= 200 },
    glandalf:   { n: 'Glandalf l\'Éternel', lk: { l: 96, eyes: 'star', ex: ['aura', 'stars', 'wings'] }, cond: 'Vaincre le boss final 3 fois', ok: () => (G.S.stats.finalWins || 0) >= 3 },
    morpion:    { n: 'Empereur Morpion', lk: { hat: 'crown', w: 1.3, len: 0.8, ex: ['crab', 'aura', 'cape'] }, cond: 'Recruter 50 créatures', ok: () => (G.S.stats.recruits || 0) >= 50 },
    jeanmichel: { n: 'Jean-Michel Le Gland Cosmique', lk: { h: 270, s: 80, l: 55, ex: ['cape', 'aura', 'stars', 'wings'] }, cond: 'Battre 20 boss du jour', ok: () => (G.S.stats.dbossWins || 0) >= 20 },
    debandade:  { n: 'Seigneur Raideur', lk: { h: 10, s: 85, l: 50, curve: 0, eyes: 'angry', ex: ['cape', 'aura', 'flames'] }, cond: 'Atteindre la Raideur 5', ok: () => (G.S.maxAsc || 0) >= 5 },
  };
  G.secretCheck = function (sid) {
    const SF = G.SECRET_FORMS[sid], e = G.S.coll[sid]; if (!SF || !e || e.sf) return null;
    const checks = [{ n: 'Stade VIII', ok: (e.evo || 1) >= 8 }, { n: '3 <x-i class=ic-acorn></x-i> Glands Mystiques', ok: G.res('gland') >= 3 }, { n: SF.cond, ok: SF.ok(e) }];
    return { checks, ok: checks.every(c => c.ok) };
  };
  G.doSecret = function (sid) { const c = G.secretCheck(sid); if (!c || !c.ok) return false; G.addRes({ gland: -3 }); G.S.coll[sid].sf = 1; G.stat('secretEvos'); G.save(); return true; };

  /* ================== ASCENSION ================== */
  G.ASC_MAX = 5;
  G.lvlCap = (e) => 30 + 10 * ((e && e.asc) || 0);
  G.ASC_REQ = [
    { eclat: 12, ore: 1500, obj: { n: 'Gagner 10 combats avec elle', ok: (e) => (e.bat || 0) >= 10 } },
    { eclat: 25, ore: 5000, obj: { n: 'Atteindre le stade IV', ok: (e) => (e.evo || 1) >= 4 } },
    { eclat: 45, ore: 12000, obj: { n: 'Affronter un boss du jour avec elle', ok: (e) => (e.dbk || 0) >= 1 } },
    { eclat: 75, ore: 25000, obj: { n: 'Atteindre le stade VI', ok: (e) => (e.evo || 1) >= 6 } },
    { eclat: 120, ore: 50000, obj: { n: 'Affinité <x-i class=ic-heart></x-i> 5', ok: (e) => G.affinity(e) >= 5 } },
  ];
  G.ASC_BONUS = [
    { n: '★1 — Éveil', d: '+10% stats, niveau max 40, +5% critique' },
    { n: '★2 — Persévérance', d: '+10% stats, niveau max 50, bouclier de départ 10%' },
    { n: '★3 — Transcendance', d: '+10% stats, niveau max 60, +20 de jauge de Raideur au départ' },
    { n: '★4 — Apothéose', d: '+10% stats, niveau max 70, régénération 3%/tour' },
    { n: '★5 — Légende Vivante', d: '+10% stats, niveau max 80, +15% dégâts infligés' },
  ];
  G.ASC_COL = ['#9aa3b8', '#4fb0ff', '#4fb0ff', '#c065ff', '#c065ff', '#ffb627'];
  G.ascCheck = function (sid) {
    const e = G.S.coll[sid]; const a = e.asc || 0; if (a >= G.ASC_MAX) return { max: true };
    const R = G.ASC_REQ[a];
    const checks = [
      { n: `Niveau ${G.lvlCap(e)} (max actuel)`, ok: e.lvl >= G.lvlCap(e) },
      { n: `${R.eclat} <x-i class=ic-star></x-i> Éclats`, ok: G.res('eclat') >= R.eclat },
      { n: `${G.fmtK(R.ore)} <x-i class=ic-ore></x-i> Poils de couilles`, ok: G.res('ore') >= R.ore },
      { n: R.obj.n, ok: R.obj.ok(e), obj: 1 },
    ];
    return { a, R, checks, ok: checks.every(c => c.ok), objDone: checks.filter(c => c.ok).length };
  };
  G.doAscend = function (sid) { const c = G.ascCheck(sid); if (!c || !c.ok) return false; G.addRes({ eclat: -c.R.eclat, ore: -c.R.ore }); G.S.coll[sid].asc = c.a + 1; G.stat('ascends'); G.statMax('maxAscCre', c.a + 1); G.addBP(15); G.save(); return true; };

  /* ================== ENTRAÎNEMENT ================== */
  G.TRAIN = {
    atk: { n: 'Attaque', ico: '<x-i class=ic-sword></x-i>', per: 0.025, d: '+2,5% ATK / niveau', mast: '+2% critique / maîtrise', mf: { crit: 0.02 } },
    def: { n: 'Défense', ico: '<x-i class=ic-shield></x-i>', per: 0.03, d: '+3% DÉF / niveau', mast: '+3% bouclier de départ / maîtrise', ff: { startShield: 0.03 } },
    spd: { n: 'Vitesse', ico: '<x-i class=ic-cloud></x-i>', per: 0.015, d: '+1,5% VIT / niveau', mast: '+6% jauge de départ / maîtrise', ff: { first: 0.06 } },
    hp:  { n: 'Santé', ico: '<x-i class=ic-heart></x-i>', per: 0.03, d: '+3% PV / niveau', mast: '+1% régénération / maîtrise', ff: { regen: 0.01 } },
  };
  G.MASTERY = ['Novice', 'Bronze', 'Argent', 'Or', 'Platine', 'Légende'];
  G.TRAIN_STAT_MAX = 25;
  G.trainCap = (e) => 15 + 10 * (e.asc || 0) + ((e.evo || 1) >= 5 ? 5 : 0);
  G.trainUsed = (e) => Object.values(e.train || {}).reduce((a, b) => a + b, 0);
  G.trainCost = (lv) => ({ ore: Math.round(80 * Math.pow(lv + 1, 1.5)), jus: 300 * (lv + 1) });
  G.mastery = (lv) => Math.min(5, Math.floor(lv / 5));
  G.doTrain = function (sid, stat) {
    const e = G.S.coll[sid]; e.train = e.train || {};
    const lv = e.train[stat] || 0;
    if (lv >= G.TRAIN_STAT_MAX || G.trainUsed(e) >= G.trainCap(e)) return false;
    const c = G.trainCost(lv); if (!G.pay(c)) return false;
    e.train[stat] = lv + 1; G.stat('trains'); G.save();
    return true;
  };

  /* ================== STATS : intégration ================== */
  const _calc = G.calcStats;
  G.calcStats = function (sid, e, ctx = {}) {
    const items = G.itemsOf(e);
    const fakeE = Object.assign({}, e, { item: null, stage: 0 });
    const out = _calc(sid, fakeE, ctx);
    const m = {}, f = {};
    items.forEach(it => { const I = G.ITEMS[it.id]; const k = G.itemK(it); G.addMods(m, I.m, k); G.addMods(f, G.scaleFlags(I.f, k)); });
    const tr = e.train || {};
    for (const k in G.TRAIN) {
      const lv = tr[k] || 0; if (!lv) continue;
      m[k] = (m[k] || 0) + G.TRAIN[k].per * lv;
      const ms = G.mastery(lv); if (ms) { G.addMods(m, G.TRAIN[k].mf, ms); G.addMods(f, G.TRAIN[k].ff, ms); }
    }
    const evo = e.evo || 1, asc = e.asc || 0;
    const evoM = 1 + 0.07 * (evo - 1), ascM = 1 + 0.1 * asc;
    if (asc >= 1) m.crit = (m.crit || 0) + 0.05;
    if (asc >= 2) f.startShield = (f.startShield || 0) + 0.1;
    if (asc >= 3) f.startEnergy = (f.startEnergy || 0) + 20;
    if (asc >= 4) f.regen = (f.regen || 0) + 0.03;
    if (asc >= 5) f.dmgUp = (f.dmgUp || 0) + 0.15;
    if (evo >= 7) { const P = G.PASSIVES[G.SPECIES[sid].ps]; if (P) G.addMods(f, P.f, 0.5); }
    if (e.sf) { m.atk = (m.atk || 0) + 0.12; m.hp = (m.hp || 0) + 0.12; }
    if (f.hp) { m.hp = (m.hp || 0) + f.hp; delete f.hp; }
    if (f.crit) { m.crit = (m.crit || 0) + f.crit; delete f.crit; }
    out.hp = Math.round(out.hp * evoM * ascM * (1 + (m.hp || 0)));
    out.atk = Math.round(out.atk * evoM * ascM * (1 + (m.atk || 0)));
    out.def = Math.round(out.def * evoM * ascM * (1 + (m.def || 0)));
    out.spd = Math.round(out.spd * (1 + 0.012 * (evo - 1)) * (1 + 0.03 * asc) * (1 + (m.spd || 0)));
    out.crit = G.clamp(out.crit + (m.crit || 0), 0, 0.95);
    out.heal += (f.healBoost || 0);
    for (const k in f) out.f[k] = (out.f[k] || 0) + f[k];
    return out;
  };
  const _skills = G.skillsFor;
  G.skillsFor = function (sid, stage, boss, own) {
    const list = _skills(sid, stage, boss);
    const e = own && !boss && G.S && G.S.coll[sid];
    if (e) { const evo = e.evo || 1; const pw = 1 + 0.05 * (evo - 1) + (evo >= 4 ? 0.1 : 0) + (evo >= 8 ? 0.1 : 0) + (e.sf ? 0.1 : 0); list.forEach(s => { s.pw = pw; }); }
    return list;
  };
  G.bp = function (sid) { const e = G.S.coll[sid]; return e ? G.power(G.calcStats(sid, e, { global: G.globalMods(null) })) : 0; };
  G.teamBP = (sids) => sids.reduce((a, s) => a + G.bp(s), 0);

  /* ================== XP : niveau max dépendant de l'ascension ================== */
  G.gainXp = function (sid, amount) {
    const e = G.S.coll[sid]; if (!e) return 0;
    const cap = G.lvlCap(e); let ups = 0;
    if (e.lvl >= cap) return 0;
    e.xp += Math.round(amount);
    while (e.lvl < cap && e.xp >= G.xpNeed(e.lvl)) { e.xp -= G.xpNeed(e.lvl); e.lvl++; ups++; }
    if (e.lvl >= cap) e.xp = 0;
    G.statMax('maxLvl', e.lvl);
    return ups;
  };
  G.levelWithJus = function (sid, maxLevels = 1) {
    const e = G.S.coll[sid]; let n = 0;
    while (n < maxLevels && e.lvl < G.lvlCap(e)) {
      const need = G.xpNeed(e.lvl) - e.xp; if (G.res('jus') < need) break;
      G.addRes({ jus: -need }); G.gainXp(sid, need); n++;
    }
    return n;
  };

  /* ================== FORMULES DE RÉCOMPENSES (partagées jeu + simulation) ================== */
  G.ECO = {
    runCombat: (kind, floor, kills, lvlSum) => { const k = kind === 'boss' ? 3 : kind === 'elite' ? 1.8 : 1; return { ore: Math.round((15 + kills * 5) * floor * k), jus: Math.round((80 + lvlSum * 12) * k) }; },
    runBoss: (floor) => ({ cristal: floor >= 3 ? 1 : 0, eclat: 1 }),
    runEnd: (floor, bosses) => ({ ore: 120 * floor, jus: 800 * floor, eclat: bosses }),
    xpTrain: (L, k) => Math.round((800 + L * 120) * k),
    bossDung: (L, k) => ({ ore: Math.round((200 + L * 15) * k), cristal: k >= 4 ? 2 : 1 }),
    dbPart: (L) => ({ ore: 150 + 15 * L }),
  };

  /* ================== COFFRE IDLE ================== */
  G.CHEST_MAX = 24 * HOUR; G.CHEST_MIN = 30 * MIN;
  G.chestLv = () => Math.min(60, 1 + Math.floor(2 * Math.sqrt((G.S.stats.floorsCleared || 0) + 0.5 * (G.S.stats.bosses || 0) + (G.S.stats.dbossWins || 0))));
  G.chestRates = function () {
    const lv = G.chestLv(), k = 1 + 0.05 * (lv - 1);
    return { ore: 700 * k, jus: 5000 * k, cristal: 1 + 0.03 * (lv - 1), eclat: 0.15 + 0.005 * (lv - 1), frag: 2, gems: 24 };
  };
  G.chestElapsed = () => Math.min(G.CHEST_MAX, Math.max(0, Date.now() - G.S.chest.start));
  G.chestLoot = function (ms) {
    const r = G.chestRates(), frac = ms / DAY, out = {}, carry = G.S.chest.carry || {};
    for (const k in r) {
      const raw = r[k] * frac + (carry[k] || 0);
      const v = Math.floor(raw); out[k] = v; carry[k] = raw - v;
    }
    return { out, carry, items: Math.floor(ms / (6 * HOUR)) };
  };
  G.claimChest = function (instant) {
    const ms = instant ? 6 * HOUR : G.chestElapsed();
    if (!instant && ms < G.CHEST_MIN) return null;
    const L = G.chestLoot(ms);
    G.S.chest.carry = L.carry;
    if (!instant) G.S.chest.start = Date.now();
    const items = [];
    for (let i = 0; i < L.items; i++) { const id = G.rollItem(0.2 + G.chestLv() * 0.02); G.giveItem(id); items.push(id); }
    G.addRes(L.out); G.addBP(5); G.stat('chests');
    return { res: L.out, items, ms };
  };

  /* ================== CLÉS DE DONJON ================== */
  G.KEYS_MAX = 10;
  G.refreshKeys = function () { if (G.S.keysDate !== G.today()) { G.S.keysDate = G.today(); if (G.res('keys') < G.KEYS_MAX) G.S.res.keys = G.KEYS_MAX; G.save(); } };

  /* ================== BOSS DU JOUR ================== */
  G.DAILY_BOSSES = [
    { id: 'herisson', n: 'Le Hérisson Couillu', t: 'POILU', mech: 'thorns', md: 'Couvert de poils-épines : renvoie 30% des dégâts subis. Les soigneurs sont tes amis.', loot: 'echarpemor',
      lk: { h: 30, s: 50, l: 40, w: 1.45, len: 1.1, bs: 1.4, eyes: 'angry', mouth: 'toothy', hat: 'none', wpn: 'none', ex: ['spikes'], hair: 3, pat: 'spots' }, sk: ['claque', 'epines', 'slam'],
      intro: 'Approche-toi si tu l\'oses. Chaque coup te coûtera CHER. Je suis tout piquant de partout.' },
    { id: 'capotator', n: 'Capotator', t: 'GLUANT', mech: 'shield', md: 'Toutes les 3 actions, il s\'enveloppe d\'une capote géante (gros bouclier). Brise-la vite !', loot: 'capotetit',
      lk: { h: 330, s: 60, l: 70, w: 1.4, eyes: 'visor', mouth: 'flat', hat: 'helmet', wpn: 'shield', ex: ['cyber'], acc: 'medal' }, sk: ['coupgland', 'coupdeboule', 'mur'],
      intro: 'PROTECTION ACTIVÉE. ZÉRO RISQUE. ZÉRO DÉGÂT. BIP.' },
    { id: 'furieux', n: 'Le Zob Furieux', t: 'CHAUD', mech: 'enrage', md: 'Gagne +12% d\'ATK à chaque action. Plus le combat dure, plus il cogne. Tape vite et fort !', loot: 'cornezob',
      lk: { h: 2, s: 90, l: 48, w: 1.5, len: 1.2, eyes: 'angry', mouth: 'fangs', hat: 'horns', wpn: 'axe', ex: ['flames'], pat: 'zigzag' }, sk: ['claque', 'rage', 'tourbillon'],
      intro: 'JE SUIS PAS ÉNERVÉ ! ... BON SI, UN PEU ! ET ÇA VA EMPIRER !' },
    { id: 'multizob', n: 'Le Multi-Zob', t: 'COSMIQUE', mech: 'clones', md: 'Se dédouble en clones toutes les 4 actions. Les clones attaquent aussi !', loot: 'bagueraid',
      lk: { h: 260, s: 65, l: 60, w: 1.3, eyes: 'crazy', mouth: 'grin', hat: 'party', wpn: 'wand', ex: ['stars'], pat: 'stars' }, sk: ['etincelle', 'meteore', 'hypnose'],
      intro: 'Nous sommes un. Nous sommes plusieurs. Nous sommes... beaucoup trop.' },
    { id: 'cameleo', n: 'Le Caméléobite', t: 'FROID', mech: 'elements', md: 'Change de type toutes les 2 actions. Adapte tes attaques à son élément du moment !', loot: 'monocle',
      lk: { h: 150, s: 70, l: 55, w: 1.3, len: 1.1, eyes: 'spiral', mouth: 'tongue', hat: 'none', wpn: 'none', ex: ['aura'], pat: 'scales' }, sk: ['etincelle', 'glace', 'gluant'],
      intro: 'Tu me vois ? Et maintenant ? Et là ? Hihihi.' },
    { id: 'suceur', n: 'Le Suceur Nocturne', t: 'GLUANT', mech: 'drain', md: 'À chaque action, aspire 6% des PV de toute ton équipe et se soigne d\'autant.', loot: 'lanterne',
      lk: { h: 280, s: 40, l: 30, w: 1.3, eyes: 'angry', mouth: 'fangs', hat: 'cowl', wpn: 'none', ex: ['cape', 'wings'], acc: 'collar' }, sk: ['saignee', 'pichenette', 'poison'],
      intro: 'Votre vigueur... elle sent si bon... laissez-moi juste... goûter.' },
    { id: 'bombe', n: 'La Bombe à Burnes', t: 'CHAUD', mech: 'bomb', md: 'Compte à rebours ! À sa 10e action, elle explose et inflige 60% des PV à toute l\'équipe. Fais un max de dégâts avant !', loot: 'talisman',
      lk: { h: 15, s: 20, l: 25, w: 1.5, len: 0.8, bs: 1.6, eyes: 'crazy', mouth: 'toothy', hat: 'antenna', wpn: 'none', ex: ['flames'], acc: 'belt' }, sk: ['claque', 'boule', 'kamikaze'],
      intro: 'Tic. Tac. Tic. Tac. Devinez ce qui arrive à la fin ?' },
  ];
  G.DAILY_BOSSES.forEach(b => {
    G.BOSSES['db_' + b.id] = { n: b.n, c: 'BERSERKER', t: b.t, hpM: 1, atkM: 0.95, daily: 1, mech: b.mech, lk: b.lk, sk: b.sk, intro: b.intro,
      phase: 'Tu commences à m\'agacer...', phase3: 'MAINTENANT JE SUIS SÉRIEUX !', death: 'Bien joué... à demain, même heure.' };
    G.ITEM_SRC[b.loot] = 'Boss du jour : ' + b.n;
  });
  G.DB_DIFF = [
    { n: 'Normal', k: 0.9, rw: 1, lv: 0 },
    { n: 'Difficile', k: 1.5, rw: 1.8, lv: 5 },
    { n: 'Cauchemar', k: 2.4, rw: 3, lv: 12 },
  ];
  G.DB_CHANCES = 5; G.DB_TURNS = 12;
  G.dailyBoss = () => G.DAILY_BOSSES[G.dayIndex() % G.DAILY_BOSSES.length];
  G.dbState = function () {
    const d = G.S.dboss;
    if (d.date !== G.today()) {
      // résultats de la veille à réclamer
      if (d.date && d.best && Object.keys(d.best).length && !d.claimed) d.pending = { date: d.date, best: d.best, boss: d.bossId };
      Object.assign(d, { date: G.today(), chances: G.DB_CHANCES, best: {}, claimed: false, bossId: G.dailyBoss().id });
      G.save();
    }
    return d;
  };
  G.dbTier = (pct) => pct >= 1 ? 3 : pct >= 0.66 ? 2 : pct >= 0.33 ? 1 : 0;
  G.dbRewards = function (tier, diff) {
    const k = G.DB_DIFF[diff].rw, out = {};
    if (tier >= 1) Object.assign(out, { eclat: Math.round(4 * k), ore: Math.round(500 * k) });
    if (tier >= 2) Object.assign(out, { cristal: Math.round(2 * k), jus: Math.round(4000 * k) });
    if (tier >= 3) Object.assign(out, { gland: diff >= 1 ? 1 : 0, gems: Math.round(40 * k), eclat: Math.round(8 * k) });
    if (!out.gland) delete out.gland;
    return out;
  };
  G.dbClaimPending = function () {
    const d = G.S.dboss; const P = d.pending; if (!P) return null;
    let total = {}, items = [], lines = [];
    for (const diff in P.best) {
      const b = P.best[diff]; const tier = G.dbTier(b.pct);
      const rw = G.dbRewards(tier, +diff); for (const k in rw) total[k] = (total[k] || 0) + rw[k];
      if (tier >= 3 && Math.random() < 0.35 + 0.2 * diff) { const B = G.DAILY_BOSSES.find(x => x.id === P.boss); if (B) { G.giveItem(B.loot); items.push(B.loot); } }
      lines.push({ diff: +diff, pct: b.pct, tier });
    }
    G.addRes(total); d.pending = null; G.save();
    return { total, items, lines, boss: P.boss };
  };
  // mécaniques appelées par le moteur de combat au début de chaque action du boss
  G.dailyMech = async function (u, api) {
    u.mturn = (u.mturn || 0) + 1;
    const n = u.mturn;
    switch (u.mech) {
      case 'thorns': if (n === 1) api.log('<x-i class=ic-leaf></x-i> Le Hérisson est couvert d\'épines : 30% des dégâts sont renvoyés !'); break;
      case 'shield': if (n % 3 === 1) { u.shield += u.maxhp * 0.12; api.applyStatus(u, 'blinde', 2, 1); api.log('<x-i class=ic-bubble></x-i> <b>Capotator</b> enfile une CAPOTE GÉANTE !'); await api.banner('<x-i class=ic-bubble></x-i> CAPOTE GÉANTE ! <x-i class=ic-bubble></x-i><small>Gros bouclier + Capoté</small>', 'charge-go'); } break;
      case 'enrage': u.atk = Math.round(u.atk * 1.12); api.floatOn(u, `<x-i class=ic-mask></x-i> ATK +12% (x${(Math.pow(1.12, n)).toFixed(1)})`); break;
      case 'clones': if (n % 4 === 1) { api.log('<x-i class=ic-people></x-i> Le Multi-Zob se dédouble !'); await api.summon(u, 'zigoto'); await api.summon(u, 'zigoto'); } break;
      case 'elements': if (n % 2 === 0) { const ks = Object.keys(G.TYPES).filter(t => t !== u.type); u.type = G.pick(ks); api.retype(u); api.log(`<x-i class=ic-paw></x-i> Le Caméléobite devient ${G.TYPES[u.type].ico} <b>${G.TYPES[u.type].n}</b> !`); } break;
      case 'drain': { let tot = 0; api.allies().forEach(a => { const d = Math.max(1, Math.round(a.maxhp * 0.06)); api.hurt(a, d, null, { dot: 'irrite' }); tot += d; }); api.heal(u, tot); api.log('<x-i class=ic-fang></x-i> Le Suceur Nocturne aspire votre vigueur !'); break; }
      case 'bomb': {
        const left = 10 - n; api.floatOn(u, left > 0 ? `<x-i class=ic-burst></x-i> ${left}` : '<x-i class=ic-burst></x-i>');
        if (left === 3) await api.banner('<x-i class=ic-burst></x-i> PLUS QUE 3 ACTIONS !', 'charge-warn');
        if (left <= 0) { await api.banner('<x-i class=ic-burst></x-i> KABOOOOM ! <x-i class=ic-burst></x-i>', 'charge-go'); G.shake(true); G.flash('#ff8a3d'); api.allies().forEach(a => api.hurt(a, Math.round(a.maxhp * 0.6), null, {})); u.mturn = 0; }
        break;
      }
    }
  };

  /* ================== BOSS MENSUEL (ÉVÉNEMENT) ================== */
  G.EVENT_BOSSES = ['priapos', 'reinemorpion', 'prepuceancestral', 'slipounet', 'zobdore', 'debandade', 'mimic'];
  G.EVENT_LOOT = [['casqueviki', 'lanterne', 'cornezob'], ['echarpemor', 'monocle', 'talisman'], ['capotetit', 'bagueraid', 'casqueviki']];
  G.evState = function () {
    const ev = G.S.ev;
    if (ev.month !== G.monthKey()) {
      if (ev.month && ev.stage > 1 && !ev.chestClaimed) ev.chestPending = { stage: ev.stage, month: ev.month };
      Object.assign(ev, { month: G.monthKey(), stage: 1, chestClaimed: false, boss: G.EVENT_BOSSES[new Date().getMonth() % G.EVENT_BOSSES.length] });
      G.save();
    }
    return ev;
  };
  G.evLoot = () => G.EVENT_LOOT[new Date().getMonth() % G.EVENT_LOOT.length];
  G.evChestContent = (stage) => ({ eclat: Math.ceil(stage / 2), cristal: Math.floor(stage * 1.5), ore: stage * 400, gems: stage * 15, egg_astral: stage >= 6 ? 1 : 0 });

  /* ================== BATTLE PASS ================== */
  G.BP_LEVELS = 50; G.BP_PTS = 250; G.BP_ELITE_COST = 1200;
  G.bpSeason = () => Math.floor(G.dayIndex() / 30);
  G.bpEnds = () => { const start = G.bpSeason() * 30; return (start + 30) * DAY + new Date().getTimezoneOffset() * MIN; };
  G.bpState = function () { const b = G.S.bp; if (b.season !== G.bpSeason()) Object.assign(b, { season: G.bpSeason(), pts: 0, elite: false, cf: {}, ce: {} }); return b; };
  G.bpLevel = () => Math.min(G.BP_LEVELS, Math.floor(G.bpState().pts / G.BP_PTS) + 1);
  G.addBP = function (v) { if (!G.S.bp) return; const b = G.bpState(); const before = G.bpLevel(); b.pts += v; if (G.bpLevel() > before) G.toast(`<x-i class=ic-ticket></x-i> Battle Pass niveau ${G.bpLevel()} !`); };
  G.bpReward = function (lv, elite) {
    const cyc = [{ jus: 3000 }, { cristal: 1 }, { ore: 400 }, { eclat: 1 }, { gems: 20 }, { frag: 2 }, { jus: 5000 }, { keys: 2 }, { ore: 700 }, { cristal: 2 }];
    let r = Object.assign({}, cyc[(lv - 1) % cyc.length]);
    if (lv === 25 || lv === 50) r = { gland: elite ? 2 : 1 };
    else if (lv % 10 === 0) r = { egg_astral: 1 };
    else if (lv % 5 === 0) r = elite ? { gland: 1 } : { egg_mystere: 1 };
    const k = Math.floor(1 + lv / 15);
    for (const x in r) r[x] = Math.max(1, Math.round(r[x] * k * (elite && lv % 5 ? 4 : 1)));
    return r;
  };

  /* ================== ŒUFS ================== */
  G.EGGS = {
    mystere:  { n: 'Bite à branler', ico: '<x-i class=ic-egg></x-i>', col: ['#9fb6d9', '#3c5a8a'], cost: 200, rates: { C: 60, R: 31.5, E: 8, L: 0.5 }, pity: 120, pityR: 'L' },
    astral:   { n: 'Bite Astrale', ico: '<x-i class=ic-orb></x-i>', col: ['#c56cff', '#3a1470'], cost: 650, rates: { E: 91, L: 9 }, pity: 30, pityR: 'L' },
    cosmique: { n: 'Bite Cosmique', ico: '<x-i class=ic-planet></x-i>', col: ['#5cc8ff', '#1640a8'], cost: 1500, rates: { L: 88, M: 12 }, pity: 15, pityR: 'M' },
  };
  G.hatch = function (type, useStock) {
    const E = G.EGGS[type];
    if (useStock) { if ((G.S.eggs[type] || 0) < 1) return null; G.S.eggs[type]--; }
    else { if (G.S.gems < E.cost) return null; G.S.gems -= E.cost; }
    G.S.eggPity[type] = (G.S.eggPity[type] || 0) + 1;
    let r = G.wpick(E.rates);
    if (G.S.eggPity[type] >= E.pity) r = E.pityR;
    if (G.RARITY[r].ord >= G.RARITY[E.pityR].ord) G.S.eggPity[type] = 0;
    const pool = G.SPECIES_LIST.filter(s => s.r === r && !s.secret);
    const sid = G.pick(pool).id;
    const res = G.addCreature(sid);
    G.stat('hatches'); G.stat('pulls'); G.addBP(3);
    return { sid, res };
  };

  /* ================== RÉCOMPENSE QUOTIDIENNE 30 JOURS ================== */
  G.DAILY30 = Array.from({ length: 30 }, (_, i) => {
    const d = i + 1;
    if (d === 30) return { egg_astral: 1 };
    if (d % 10 === 0) return { egg_mystere: 1 };
    return [{ gems: 50 }, { cristal: 2 }, { ore: 600 }, { jus: 5000 }, { gems: 60 }, { eclat: 1 }, { jus: 6000 }, { frag: 2 }, { ore: 800 }][i % 9];
  });
  G.claimDaily = function () {
    if (!G.dailyAvailable()) return null;
    const y = new Date(); y.setDate(y.getDate() - 1);
    const yest = y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate();
    G.S.daily.streak = (G.S.daily.last === yest) ? G.S.daily.streak + 1 : 1;
    G.S.daily.last = G.today();
    const idx = (G.S.daily.count || 0) % 30;
    G.S.daily.count = (G.S.daily.count || 0) + 1;
    const r = G.DAILY30[idx];
    G.addRes(r);
    return { idx, r };
  };

  /* ================== QUÊTES DU JOUR (5 + coffre final) ================== */
  G.QUEST_FINAL = { gems: 80, egg_mystere: 1, bp: 30 };

  /* ================== MISSIONS (chaîne) ================== */
  G.MISSIONS = [
    { n: 'Atteindre l\'étage 2', st: 'maxFloor', v: 2, r: { egg_mystere: 1 }, go: 'battle' },
    { n: 'Faire évoluer une créature au stade III', st: 'maxEvo', v: 3, r: { cristal: 3 }, go: 'pets' },
    { n: 'Récupérer le coffre', st: 'chests', v: 1, r: { gems: 50 }, go: 'home' },
    { n: 'Affronter le boss du jour', st: 'dbossTries', v: 1, r: { eclat: 1 }, go: 'dboss' },
    { n: 'Entraîner une créature 5 fois', st: 'trains', v: 5, r: { ore: 800 }, go: 'train' },
    { n: 'Faire 3 invocations', st: 'hatches', v: 3, r: { frag: 5 }, go: 'hatch' },
    { n: 'Atteindre l\'étage 3', st: 'maxFloor', v: 3, r: { egg_mystere: 1 }, go: 'battle' },
    { n: 'Ascensionner une créature', st: 'ascends', v: 1, r: { eclat: 2 }, go: 'pets' },
    { n: 'Utiliser 10 clés de donjon', st: 'keysUsed', v: 10, r: { keys: 5 }, go: 'train' },
    { n: 'Vaincre le Seigneur Débandade', st: 'finalWins', v: 1, r: { egg_astral: 1 }, go: 'battle' },
    { n: 'Atteindre le stade V', st: 'maxEvo', v: 5, r: { eclat: 2 }, go: 'pets' },
    { n: 'Battre 5 boss du jour à 100%', st: 'dbossWins', v: 5, r: { egg_astral: 1 }, go: 'dboss' },
    { n: 'Atteindre la Raideur 3', st: 'maxAsc', v: 3, r: { egg_cosmique: 1 }, go: 'battle' },
  ];
  G.mission = () => { const i = G.S.missionIdx || 0; if (i >= G.MISSIONS.length) { const k = i - G.MISSIONS.length + 1; return { n: `Gagner ${k * 50} combats au total`, st: 'wins', v: k * 50, r: { gems: 100, cristal: 3 }, go: 'battle', inf: 1 }; } return G.MISSIONS[i]; };

  /* ================== TRACKS ================== */
  const T = (n, fn, v, r) => ({ n, fn, v, r });
  const countColl = (pred) => Object.entries(G.S.coll).filter(([sid, e]) => pred(e, sid)).length;
  G.TRACKS = {
    pets: { n: 'Créatures', parts: [
      [T('Monter 1 créature au niveau 10', () => countColl(e => e.lvl >= 10), 1, { jus: 3000 }), T('Monter 3 créatures au niveau 10', () => countColl(e => e.lvl >= 10), 3, { jus: 5000 }), T('Posséder 10 espèces', () => Object.keys(G.S.coll).length, 10, { cristal: 2 }), T('Monter 1 Gardien au niveau 20', () => countColl((e, s) => e.lvl >= 20 && G.SPECIES[s].c === 'TANK'), 1, { ore: 1000 })],
      [T('Monter 1 créature au niveau 30', () => countColl(e => e.lvl >= 30), 1, { eclat: 1 }), T('Monter 4 créatures au niveau 25', () => countColl(e => e.lvl >= 25), 4, { jus: 15000 }), T('Posséder 20 espèces', () => Object.keys(G.S.coll).length, 20, { cristal: 4 }), T('Monter 1 Soigneur au niveau 30', () => countColl((e, s) => e.lvl >= 30 && G.SPECIES[s].c === 'SOIGNEUR'), 1, { ore: 3000 })],
      [T('Monter 1 créature au niveau 50', () => countColl(e => e.lvl >= 50), 1, { eclat: 2 }), T('Monter 4 créatures au niveau 40', () => countColl(e => e.lvl >= 40), 4, { jus: 50000 }), T('Posséder 30 espèces', () => Object.keys(G.S.coll).length, 30, { eclat: 1 }), T('Monter 1 créature au niveau 80', () => countColl(e => e.lvl >= 80), 1, { eclat: 2 })],
    ] },
    items: { n: 'Objets', parts: [
      [T('Équiper 4 objets', () => G.S.inv.filter(i => G.itemOwner(i.iid)).length, 4, { ore: 500 }), T('Monter un objet niveau 5', () => G.S.inv.filter(i => (i.lv || 0) >= 5).length, 1, { ore: 800 }), T('Posséder un objet épique', () => G.S.inv.filter(i => G.RARITY[G.ITEMS[i.id].r].ord >= 2).length, 1, { gems: 40 })],
      [T('Monter 3 objets niveau 10', () => G.S.inv.filter(i => (i.lv || 0) >= 10).length, 3, { ore: 3000 }), T('Ascensionner un objet', () => G.S.inv.filter(i => (i.asc || 0) >= 1).length, 1, { eclat: 1 }), T('Posséder un objet exclusif de boss', () => G.S.inv.filter(i => G.ITEMS[i.id].ex).length, 1, { gems: 100 })],
      [T('Équiper 16 objets', () => G.S.inv.filter(i => G.itemOwner(i.iid)).length, 16, { ore: 8000 }), T('Monter un objet niveau 20', () => G.S.inv.filter(i => (i.lv || 0) >= 20).length, 1, { gland: 1 }), T('Posséder 4 objets exclusifs', () => new Set(G.S.inv.filter(i => G.ITEMS[i.id].ex).map(i => i.id)).size, 4, { egg_astral: 1 })],
    ] },
    hatch: { n: 'Invocation', parts: [
      [T('Faire 1 invocation', () => G.S.stats.hatches || 0, 1, { frag: 2 }), T('Faire 5 invocations', () => G.S.stats.hatches || 0, 5, { gems: 60 }), T('Obtenir une créature épique', () => countColl((e, s) => G.RARITY[G.SPECIES[s].r].ord >= 2), 1, { frag: 3 })],
      [T('Faire 20 invocations', () => G.S.stats.hatches || 0, 20, { gems: 150 }), T('Obtenir 3 légendaires', () => countColl((e, s) => G.RARITY[G.SPECIES[s].r].ord >= 3), 3, { egg_astral: 1 }), T('Obtenir une créature dorée', () => Object.keys(G.S.dex.shiny).length, 1, { gems: 200 })],
      [T('Faire 60 invocations', () => G.S.stats.hatches || 0, 60, { egg_astral: 1 }), T('Obtenir une mythique', () => countColl((e, s) => G.SPECIES[s].r === 'M'), 1, { egg_cosmique: 1 })],
    ] },
    growth: { n: 'Croissance', parts: [
      [T('Évoluer au stade III', () => G.S.stats.maxEvo || 1, 3, { cristal: 2 }), T('Entraîner 10 fois', () => G.S.stats.trains || 0, 10, { ore: 1000 }), T('Atteindre une maîtrise Bronze', () => countColl(e => Object.values(e.train || {}).some(v => v >= 5)), 1, { ore: 1500 })],
      [T('Évoluer au stade IV', () => G.S.stats.maxEvo || 1, 4, { cristal: 5 }), T('Ascension ★1', () => G.S.stats.maxAscCre || 0, 1, { eclat: 1 }), T('Utiliser 50 clés de donjon', () => G.S.stats.keysUsed || 0, 50, { ore: 5000 })],
      [T('Évoluer au stade V', () => G.S.stats.maxEvo || 1, 5, { eclat: 2 }), T('Ascension ★3', () => G.S.stats.maxAscCre || 0, 3, { eclat: 3 }), T('Ascension ★5', () => G.S.stats.maxAscCre || 0, 5, { egg_cosmique: 1 })],
    ] },
  };
  G.TRACK_PART_REWARD = { egg_mystere: 1, gems: 50 };

  /* ================== PALIERS D'ÉTAGES (« parrainage ») ================== */
  G.FLOOR_MS = [{ f: 5, r: { ore: 800 } }, { f: 10, r: { egg_mystere: 1 } }, { f: 25, r: { egg_mystere: 2 } }, { f: 50, r: { gland: 1 } }, { f: 100, r: { gems: 500 } }, { f: 200, r: { egg_astral: 1 } }, { f: 300, r: { egg_cosmique: 1 } }];

  /* ================== BOUTIQUE ================== */
  G.SHOP = [
    { id: 'deal', n: 'OFFRE DU JOUR', sub: '1 Bite Astrale + 300 Gouttes de sperme', cost: { gems: 300 }, was: 900, give: { egg_astral: 1, jus: 300 }, lim: 1, eggs: ['astral'], hot: 1 },
    { id: 'small', n: 'PETIT PACK', sub: '1 Bite à branler + 5 Pierres d\'évolution', cost: { gems: 250 }, was: 400, give: { egg_mystere: 1, cristal: 5 }, lim: 2, eggs: ['mystere'] },
    { id: 'medium', n: 'PACK MOYEN', sub: '3 Bites à branler + 2 Vœux', cost: { gems: 700 }, was: 1100, give: { egg_mystere: 3, eclat: 2 }, lim: 1, eggs: ['mystere', 'mystere'] },
    { id: 'big', n: 'PACK DU SEIGNEUR', sub: '1 Bite Cosmique + 2 Vœux', cost: { gems: 2000 }, was: 3500, give: { egg_cosmique: 1, eclat: 2 }, lim: 1, eggs: ['cosmique'] },
    { id: 'keys', n: 'TROUSSEAU', sub: '5 Clés de Donjon', cost: { gems: 100 }, give: { keys: 5 }, lim: 3 },
    { id: 'ore', n: 'TOUFFE GÉANTE', sub: '3 000 Poils de couilles', cost: { poils: 60 }, give: { ore: 3000 }, lim: 5 },
    { id: 'jus', n: 'TONNEAU DE GOUTTES', sub: '20 000 Gouttes de sperme', cost: { poils: 60 }, give: { jus: 20000 }, lim: 5 },
    { id: 'cris', n: 'GÉODE', sub: '4 Cristaux d\'Évolution', cost: { poils: 90 }, give: { cristal: 4 }, lim: 3 },
  ];

  /* ================== CLASSEMENTS ================== */
  G.RIVAL_NAMES = ['Mamie Zizi', 'xX_GlandMaster_Xx', 'Popaul_du_93', 'ZobLeBricoleur', 'Le Burné Masqué', 'Kévin (gourmette)', 'TeubTeub67', 'Jean-Pierre Zob', 'BigorneauFan', 'Slipophile', 'Dresseur2Zob', 'LaTrique', 'Zgeg_Officiel', 'Monsieur Slip', 'Capote Man'];

  /* ================== ÉQUIPES SAUVEGARDÉES ================== */
  G.TEAM_SIZE = 4;

  /* ================== MIGRATION DES SAUVEGARDES ================== */
  G.migrate = function () {
    const S = G.S;
    S.res = Object.assign({ jus: 2000, ore: 500, cristal: 3, eclat: 0, gland: 0, frag: 0, keys: 10 }, S.res || {});
    S.eggs = Object.assign({ mystere: 1, astral: 0, cosmique: 0 }, S.eggs || {});
    S.eggPity = S.eggPity || {};
    S.chest = S.chest || { start: Date.now(), carry: {} };
    S.keysDate = S.keysDate || G.today();
    S.dboss = S.dboss || {};
    S.ev = S.ev || {};
    S.bp = S.bp || {};
    S.daily.count = S.daily.count || 0;
    S.teams = S.teams || [];
    S.lastTeam = S.lastTeam || [];
    S.tracksClaimed = S.tracksClaimed || {};
    S.missionIdx = S.missionIdx || 0;
    S.floorMs = S.floorMs || {};
    S.shopBuy = S.shopBuy || {};
    S.qfinal = S.qfinal || '';
    S.sortBy = S.sortBy || { k: 'level', dir: -1 };
    S.avatar = S.avatar || null;
    S.settings.fx = S.settings.fx === undefined ? 1 : S.settings.fx;
    S.v3 = 1;
    for (const sid in S.coll) {
      const e = S.coll[sid];
      if (!e.evo) e.evo = e.stage >= 2 ? 6 : e.stage >= 1 ? (G.maxStage(sid) >= 2 ? 3 : 4) : 1;
      e.stage = G.stageFromEvo(sid, e.evo);
      if (e.asc === undefined) e.asc = 0;
      e.train = e.train || {};
      if (!e.items) { e.items = {}; if (e.item) { const it = S.inv.find(i => i.iid === e.item); if (it) e.items[G.ITEMS[it.id].slot] = it.iid; } }
      e.item = null;
    }
    const maxIid = S.inv.reduce((a, i) => Math.max(a, i.iid || 0), 0);
    if (!Number.isFinite(S.nextIid) || S.nextIid <= maxIid) S.nextIid = maxIid + 1;
    S.inv = S.inv.filter(i => G.ITEMS[i.id]);
    for (const sid in S.coll) { G.statMax('maxEvo', S.coll[sid].evo || 1); G.statMax('maxAscCre', S.coll[sid].asc || 0); }
    if (S.team && S.team.length < G.TEAM_SIZE) {
      const extra = Object.keys(S.coll).filter(s => !S.team.includes(s)).sort((a, b) => S.coll[b].lvl - S.coll[a].lvl);
      while (S.team.length < G.TEAM_SIZE && extra.length) S.team.push(extra.shift());
    }
  };
  const _load = G.load;
  G.load = function () { _load(); G.migrate(); };
  const _add = G.addCreature;
  G.addCreature = function (sid, opts) {
    const r = _add(sid, opts);
    if (r && r.entry) { const e = r.entry; if (!e.evo) e.evo = 1; if (e.asc === undefined) e.asc = 0; e.train = e.train || {}; e.items = e.items || {}; }
    return r;
  };

  /* Quêtes : 5 par jour */
  G.refreshQuests = function () {
    const day = G.today();
    if (G.S.quests.date === day && G.S.quests.list.length >= 5) return;
    const rng = G.seeded(G.hash(day + (G.S.created || 0)));
    const pool = G.QUEST_POOL.slice(), list = [], used = new Set();
    while (list.length < 5 && pool.length) {
      const i = Math.floor(rng() * pool.length), q = pool.splice(i, 1)[0];
      if (used.has(q.st)) continue; used.add(q.st);
      list.push({ st: q.st, v: q.v, n: q.n, gems: q.gems, base: G.S.stats[q.st] || 0, claimed: false });
    }
    G.S.quests = { date: day, list };
    G.save();
  };
})(window.G);
