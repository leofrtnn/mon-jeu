/* =========================================================
   SLIPLAND V9 — Évolutions en 5 formes, Bulbiz, niveaux jusqu'à 200
   - Forme 1 : base commune à tous les Zobs (mêmes proportions), identité par les yeux, l'expression et la couleur
   - Formes 2 à 5 : transformation progressive (proportions, anatomie, expression), forme 5 = forme finale unique
   - Plafonds : forme 1 → 20, forme 2 → 30, forme 3 → 40, forme 4 → 50, forme 5 → 200 (maîtrise visuelle au niveau 60)
   - Bulbiz : 3 raretés, obtenus UNIQUEMENT dans les coffres, selon l'étage atteint (table configurable)
   ========================================================= */
(function (G) {
  'use strict';
  const esc = (s) => G.esc(s);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ================== 1. NIVEAUX ET FORMES ================== */
  G.EVO_MAX = 5;
  G.EVO_CAPS = [0, 20, 30, 40, 50, 200];
  G.MAX_LVL = 200;
  G.MASTERY_LVL = 60;
  G.lvlCap = (e) => G.EVO_CAPS[clamp((e && e.evo) || 1, 1, 5)];
  G.maxStage = () => 4;
  G.stageFromEvo = (sid, evo) => clamp((evo || 1) - 1, 0, 4);
  G.formOf = (e) => clamp(((e && e.evo) || 1), 1, 5);
  G.isMastered = (e) => !!e && (e.evo || 1) >= 5 && e.lvl >= G.MASTERY_LVL;

  // détails anatomiques par élément et par rôle : chaque Zob reçoit sa propre suite de transformations
  const ELEM = { CHAUD: ['embers', 'horns', 'crest'], FROID: ['fins', 'drops', 'tail'], POILU: ['leaves', 'mane', 'veins'], GLUANT: ['crystals', 'plates', 'crest'], COSMIQUE: ['bolts', 'antenna', 'plates'] };
  const CLS = { TANK: ['plates', 'mane', 'horns'], ASSASSIN: ['tail', 'crest', 'fins'], MAGE: ['eye3', 'antenna', 'drops'], BERSERKER: ['veins', 'horns', 'crest'], SOIGNEUR: ['leaves', 'drops', 'mane'], BARDE: ['antenna', 'fins', 'leaves'] };
  const _lookFor = G.lookFor;
  const fullFinal = (sid) => { const sp = G.SPECIES[sid]; return _lookFor(sid, (sp.evo || []).length, false, false); };
  G.formFeatures = function (sid) {
    const sp = G.SPECIES[sid], E = ELEM[sp.t] || ELEM.COSMIQUE, C = CLS[sp.c] || CLS.BARDE;
    const h = G.hash(sid);
    const pool = [E[h % 3], C[h % 3], E[(h + 1) % 3], C[(h + 1) % 3], E[(h + 2) % 3], C[(h + 2) % 3]];
    return pool.filter((x, i) => pool.indexOf(x) === i).slice(0, 4);
  };
  const lerp = (a, b, t) => a + (b - a) * t;
  G.formLook = function (sid, stage) {
    const sp = G.SPECIES[sid], base = sp.lk, fin = fullFinal(sid);
    const f = clamp(stage || 0, 0, 4), T = [0, 0.35, 0.65, 0.9, 1][f];
    const feats = G.formFeatures(sid);
    const lk = {
      h: fin.h, s: f === 0 ? Math.max(28, Math.round(fin.s * 0.65)) : Math.round(lerp(fin.s * 0.8, fin.s, T)), l: f === 0 ? Math.min(82, fin.l + 8) : fin.l,
      // forme 1 : la même silhouette pour tous les Zobs
      len: f === 0 ? 0.86 : lerp(0.9, (fin.len || 1) * 1.08, T), w: f === 0 ? 1 : lerp(1, (fin.w || 1) * 1.05, T), bs: f === 0 ? 1 : lerp(1, fin.bs || 1, T),
      eyes: f >= 3 ? fin.eyes || base.eyes : base.eyes, mouth: base.mouth, brow: f >= 1 ? base.brow : undefined,
      pat: f >= 2 ? fin.pat : undefined, spots: f >= 2 ? fin.spots : undefined, curve: f >= 2 ? fin.curve || 0 : 0,
      ex: [], anat: feats.slice(0, f), scale: [0.84, 0.92, 1, 1.07, 1.14][f], stageMark: f >= 1 ? f + 1 : 0,
      hat: 'none', wpn: 'none',
    };
    if (f >= 3) lk.ex = (fin.ex || []).filter(x => !['aura', 'stars', 'cape', 'bandana', 'briefs', 'chest'].includes(x));
    if (f >= 4) { lk.ex.push('aura'); const e = G.S && G.S.coll[sid]; if (e && G.isMastered(e)) lk.ex.push('stars'); }
    return lk;
  };
  G.lookFor = function (sid, stage, shiny, boss) {
    if (!boss && G.SPECIES[sid] && G.SPECIES[sid].sk && (!(G.BOSSES && G.BOSSES[sid]) || stage > 0 || (G.S && G.S.coll && G.S.coll[sid]))) { const lk = G.formLook(sid, stage || 0); if (shiny) lk.shiny = 1; return lk; }
    return _lookFor(sid, stage, shiny, boss);
  };
  G.formNames = function (sid) {
    const sp = G.SPECIES[sid], n = sp.n, ev = sp.evo || [];
    const a = ev[0] && ev[0].n, b = ev[1] && ev[1].n;
    return [/^(Petit|P'tit) /i.test(n) ? 'Bébé ' + n.replace(/^(Petit|P'tit) /i, '') : "P'tit " + n, n, a || n + ' Adulte', b || (a ? a + ' Alpha' : n + ' Alpha'), (b || a || n) + ' Ultime'];
  };
  G.formName = (sid, stage) => { const sp = G.SPECIES[sid]; if (!sp || !sp.sk) return sp ? sp.n : sid; return G.formNames(sid)[clamp(stage || 0, 0, 4)]; };

  /* ================== 2. BULBIZ ================== */
  Object.assign(G.RES.cristal, { n: 'Bulbiz', ico: '<x-i class=ic-bulbiz1></x-i>', d: 'Bulbiz basique : formes 2 et 3. Uniquement dans les coffres.' });
  G.RES.bulbiz2 = { n: 'Bulbiz Rare', ico: '<x-i class=ic-bulbiz2></x-i>', d: 'Bulbiz rare : forme 4. Uniquement dans les coffres.' };
  G.RES.bulbiz3 = { n: 'Bulbiz Royal', ico: '<x-i class=ic-bulbiz3></x-i>', d: 'Bulbiz royal, très rare : forme finale. Uniquement dans les coffres.' };
  G.BULBIZ_KEYS = ['cristal', 'bulbiz2', 'bulbiz3'];
  // Table de butin configurable : étage minimum, chance par tirage, progression par étage, quantité, plafond par coffre
  G.BULBIZ_LOOT = {
    types: [
      { k: 'cristal', minFloor: 1, chance: 0.8, perFloor: 0.002, max: 0.95, qty: [1, 2] },
      { k: 'bulbiz2', minFloor: 160, chance: 0.18, perFloor: 0.004, max: 0.5, qty: [1, 1] },
      { k: 'bulbiz3', minFloor: 380, chance: 0.05, perFloor: 0.0025, max: 0.25, qty: [1, 1] },
    ],
    chests: {
      idle: { rollsPerHours: 3, minRolls: 1, maxRolls: 8, cap: 8 },
      boss: { rolls: (T) => 2 + Math.floor(T / 4), cap: 8 },
      event: { rolls: (stage) => 1 + Math.floor(stage / 2), cap: 8 },
    },
  };
  G.bulbizFloor = () => Math.max(1, (G.gouffreState && G.gouffreState().best) || 1);
  G.bulbizChance = (T, floor) => floor < T.minFloor ? 0 : Math.min(T.max, T.chance + T.perFloor * (floor - T.minFloor));
  G.rollBulbiz = function (rolls, floor, cap, rnd = Math.random) {
    const out = {}; let n = 0;
    const types = G.BULBIZ_LOOT.types.slice().reverse(); // le plus rare d'abord
    for (let r = 0; r < rolls && n < cap; r++) {
      for (const T of types) {
        if (rnd() < G.bulbizChance(T, floor)) { const q = Math.min(cap - n, T.qty[0] + Math.floor(rnd() * (T.qty[1] - T.qty[0] + 1))); out[T.k] = (out[T.k] || 0) + q; n += q; break; }
      }
    }
    return out;
  };
  // seules les ouvertures de coffre peuvent donner des Bulbiz
  G._chestGrant = 0;
  const isB = (k) => G.BULBIZ_KEYS.includes(k);
  const strip = (obj) => { if (!obj) return obj; const o = {}; for (const k in obj) if (!(isB(k) && obj[k] > 0)) o[k] = obj[k]; return o; };
  G.stripBulbiz = strip;
  const _add = G.addRes;
  G.addRes = function (obj, mult) { return _add.call(this, G._chestGrant > 0 ? obj : strip(obj), mult); };
  const chestMark = (o) => { Object.defineProperty(o, '__chest', { value: true, enumerable: false }); return o; };
  const _chips = G.rewardChips; G.rewardChips = (obj) => _chips(obj && obj.__chest ? obj : strip(obj));
  const _grid = G.rewardGrid; G.rewardGrid = (rw, items) => _grid(rw && rw.__chest ? rw : strip(rw), items);
  G.grantChest = function (res) { G._chestGrant++; try { G.addRes(res); } finally { G._chestGrant--; } };

  // coffre du jardin (idle) : plus de génération passive de Bulbiz, ils sont tirés à l'ouverture
  const _rates = G.chestRates; G.chestRates = () => { const r = _rates(); delete r.cristal; return r; };
  const _claim = G.claimChest;
  G.claimChest = function (instant) {
    const r = _claim(instant); if (!r) return r;
    const C = G.BULBIZ_LOOT.chests.idle, rolls = clamp(Math.floor(r.ms / (C.rollsPerHours * 3600e3)), C.minRolls, C.maxRolls);
    const b = G.rollBulbiz(rolls, G.bulbizFloor(), C.cap); G.grantChest(b);
    const res = Object.assign({}, r.res); for (const k in b) res[k] = (res[k] || 0) + b[k];
    r.res = chestMark(res); r.bulbiz = b; return r;
  };
  // coffre du boss quotidien
  const _dbc = G.db6Chest;
  if (_dbc) G.db6Chest = function (T) {
    const r = _dbc(T); const C = G.BULBIZ_LOOT.chests.boss;
    const b = G.rollBulbiz(C.rolls(T), G.bulbizFloor(), C.cap); G.grantChest(b);
    r.res = chestMark(Object.assign({}, r.res, b)); r.bulbiz = b; return r;
  };
  // coffre du boss mensuel (le contenu affiché ne montre pas de Bulbiz : ils sont tirés à l'ouverture)
  const _evc = G.evChestContent; G.evChestContent = (stage) => strip(_evc(stage));
  G.evChestBulbiz = (stage) => { const C = G.BULBIZ_LOOT.chests.event; const b = G.rollBulbiz(C.rolls(stage), G.bulbizFloor(), C.cap); G.grantChest(b); return b; };
  // autres sources retirées des définitions (combat, boss, missions, boutique, calendrier, paliers...)
  if (G.GOUFFRE) { const bR = G.GOUFFRE.bossReward, mR = G.GOUFFRE.majorReward, msR = G.GOUFFRE.milestoneReward; G.GOUFFRE.bossReward = (n) => strip(bR(n)); G.GOUFFRE.majorReward = (n) => strip(mR(n)); G.GOUFFRE.milestoneReward = (m) => strip(msR(m)); }
  if (G.ECO) { const bd = G.ECO.bossDung; G.ECO.bossDung = (L, k) => strip(bd(L, k)); }
  if (G.DB6 && G.DB6.tranches) G.DB6.tranches.forEach(t => { const f = t.rw; t.rw = (k) => strip(f(k)); });
  if (G.SHOP) {
    G.SHOP = G.SHOP.filter(p => !(p.give && p.give.cristal && Object.keys(p.give).length === 1));
    G.SHOP.forEach(p => { if (p.give && p.give.cristal) { p.give = Object.assign(strip(p.give), { jus: 2000 }); p.sub = p.sub.replace(/ \+ 5 Pierres d.évolution/, ' + 2 000 Gouttes de sperme'); } });
  }

  /* ================== 3. ÉVOLUTION ================== */
  G.EVO9 = [null,
    { lvl: 20, k: 'cristal', n: 3 },
    { lvl: 30, k: 'cristal', n: 6 },
    { lvl: 40, k: 'bulbiz2', n: 3 },
    { lvl: 50, k: 'bulbiz3', n: 2 },
  ];
  G.evoCheck = function (sid) {
    const e = G.S.coll[sid]; if (!e) return null;
    const s = e.evo || 1; if (s >= G.EVO_MAX) return { max: true, s };
    const R = G.EVO9[s], have = G.res(R.k), T = G.BULBIZ_LOOT.types.find(t => t.k === R.k);
    const checks = [
      { n: `Niveau ${R.lvl}`, ok: e.lvl >= R.lvl },
      { n: `${R.n} ${G.RES[R.k].n}`, ok: have >= R.n, have, need: R.n },
    ];
    return { s, R: Object.assign({ cristal: R.n }, R), k: R.k, need: R.n, have, missing: Math.max(0, R.n - have), minFloor: T ? T.minFloor : 1, checks, ok: checks.every(c => c.ok) };
  };
  G.canEvolve = (sid) => { const c = G.evoCheck(sid); return !!(c && c.ok); };
  G.doEvolve = function (sid) {
    const c = G.evoCheck(sid); if (!c || !c.ok) return false;
    const e = G.S.coll[sid];
    G.addRes({ [c.k]: -c.need });
    e.evo = c.s + 1; e.stage = G.stageFromEvo(sid, e.evo);
    G.S.dex.caught[G.formKey(sid, e.stage)] = 1; G.markSeen(sid, e.stage);
    G.stat('evos'); G.statMax('maxEvo', e.evo); G.addBP(10); G.save();
    return true;
  };

  /* ================== 4. ÉTAGES JUSQU'AU NIVEAU 200 ================== */
  if (G.GOUFFRE) {
    G.GOUFFRE.lvlOf = (n) => Math.min(200, Math.round(1 + (n - 1) * 0.85));
    G.GOUFFRE.overK = (n) => (1 + Math.min(0.25, n * 0.004)) * (n > 235 ? 1 + 0.012 * (n - 235) : 1);
  }

  /* ================== 5. MIGRATION ================== */
  const _mig = G.migrate;
  G.migrate = function () {
    _mig();
    const S = G.S;
    if (!S.v9) {
      for (const sid in S.coll) {
        const e = S.coll[sid]; e.evo = clamp(e.evo || 1, 1, 5); e.stage = e.evo - 1;
        for (let f = 0; f <= e.stage; f++) S.dex.caught[G.formKey(sid, f)] = 1;
      }
      S.res.bulbiz2 = S.res.bulbiz2 || 0; S.res.bulbiz3 = S.res.bulbiz3 || 0;
      S.v9 = 1;
    }
  };
})(window.G);
