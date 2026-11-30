/* =========================================================
   SLIPLAND V10 — 7 formes à morphologie propre, Bulbiz à 4 raretés, 10 000 étages, Goutte de sperme
   ========================================================= */
(function (G) {
  'use strict';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ================== 1. SEPT FORMES ================== */
  // forme 1 → 20 · forme 2 → 30 · forme 3 → 40 · forme 4 → 50 · forme 5 → 100 · forme 6 → 200 · forme 7 (ultime, débloquée au niveau 200)
  G.EVO_MAX = 7;
  G.EVO_CAPS = [0, 20, 30, 40, 50, 100, 200, 200];
  G.MAX_LVL = 200;
  G.lvlCap = (e) => G.EVO_CAPS[clamp((e && e.evo) || 1, 1, 7)];
  G.maxStage = () => 6;
  G.stageFromEvo = (sid, evo) => clamp((evo || 1) - 1, 0, 6);
  G.formOf = (e) => clamp(((e && e.evo) || 1), 1, 7);
  G.isMastered = (e) => !!e && (e.evo || 1) >= 7;

  // « génome » : la morphologie propre à chaque Zob (tête, tige, bourses, pattes, têtes, ailes)
  const HEADS = { TANK: ['flat', 'round', 'bulb'], ASSASSIN: ['pointed', 'pointed', 'round'], MAGE: ['mushroom', 'bulb', 'pointed'], BERSERKER: ['round', 'flat', 'pointed'], SOIGNEUR: ['heart', 'bulb', 'mushroom'], BARDE: ['mushroom', 'heart', 'round'] };
  const SHAFTS = { TANK: ['segment', 'bulge', 'rect'], ASSASSIN: ['taper', 'wave', 'twist'], MAGE: ['twist', 'taper', 'wave'], BERSERKER: ['bulge', 'segment', 'taper'], SOIGNEUR: ['wave', 'rect', 'twist'], BARDE: ['wave', 'twist', 'bulge'] };
  const LEGS = { TANK: ['stubby', 'stubby', 'tentacles'], ASSASSIN: ['stubby', 'none', 'stubby'], MAGE: ['none', 'none', 'tentacles'], BERSERKER: ['stubby', 'stubby', 'stubby'], SOIGNEUR: ['none', 'stubby', 'none'], BARDE: ['tentacles', 'none', 'stubby'] };
  const PROP = { TANK: { len: 0.82, w: 1.5, bs: 1.35 }, ASSASSIN: { len: 1.4, w: 0.78, bs: 0.8 }, MAGE: { len: 1.15, w: 0.9, bs: 0.85 }, BERSERKER: { len: 1.12, w: 1.25, bs: 1.15 }, SOIGNEUR: { len: 1.0, w: 1.05, bs: 1.0 }, BARDE: { len: 1.2, w: 0.95, bs: 0.95 } };
  G.genome = function (sid) {
    const sp = G.SPECIES[sid], c = sp.c, h = G.hash(sid + "zob10") >>> 0, pick = (a, k = 0) => a[(h >>> k) % a.length];
    const P = PROP[c] || PROP.SOIGNEUR, j = (k) => 1 + (((h >>> k) % 9) - 4) * 0.05;
    return {
      head: pick(HEADS[c] || HEADS.BARDE, 1), shaft: pick(SHAFTS[c] || SHAFTS.BARDE, 3), legs: pick(LEGS[c] || LEGS.BARDE, 5),
      balls: (h >>> 7) % 4 === 0 ? 3 : 2, heads: c === 'BERSERKER' || c === 'MAGE' || (h >>> 9) % 5 === 0 ? ((h >>> 11) % 3 === 0 ? 3 : 2) : 1, headSide: (h >>> 12) % 2 ? 1 : -1,
      wings: c !== 'TANK' || (h >>> 13) % 3 === 0,
      wingType: ({ CHAUD: ['flame', 'bat'], FROID: ['fin', 'crystal'], POILU: ['leaf', 'feather'], GLUANT: ['crystal', 'bat'], COSMIQUE: ['mech', 'feather'] }[sp.t] || ['feather'])[(h >>> 14) % 2], halo: ['ring', 'sun', 'arc'][(h >>> 15) % 3],
      mut: ({ TANK: ['titan', 'golem'], ASSASSIN: ['bete', 'dragon'], MAGE: ['seraph', 'kraken'], BERSERKER: ['dragon', 'bete'], SOIGNEUR: ['seraph', 'golem'], BARDE: ['kraken', 'seraph'] }[c] || ['dragon'])[(h >>> 16) % 2],
      len: P.len * j(2), w: P.w * j(4), bs: P.bs * j(6), curve: ((h >>> 8) % 11 - 5) * 1.6,
    };
  };
  const lerp = (a, b, t) => a + (b - a) * t;
  const _formLook = G.formLook; // forme V9 (5 formes) : base commune + détails anatomiques
  G.formLook = function (sid, stage) {
    const f = clamp(stage || 0, 0, 6), sp = G.SPECIES[sid], gn = G.genome(sid);
    // formes 1 à 5 : progression V9, puis la morphologie propre prend le dessus
    const lk = _formLook(sid, Math.min(f, 4));
    const T = [0, 0.3, 0.55, 0.8, 1, 1, 1][f];
    lk.len = lerp(lk.len, gn.len * 1.05, T); lk.w = lerp(lk.w, gn.w, T); lk.bs = lerp(lk.bs, gn.bs, T);
    if (f >= 2) lk.head = gn.head;
    if (f >= 3) lk.shaft = gn.shaft;
    if (f >= 3) lk.curve = gn.curve;
    if (f >= 4) { lk.legs = gn.legs; lk.balls = gn.balls; }
    if (f >= 5) { lk.heads = gn.heads >= 2 ? 2 : 1; lk.headSide = gn.headSide; lk.tier = 6; lk.el = sp.t; lk.wings10 = gn.wings; lk.wingType = gn.wingType; lk.halo10 = gn.halo; lk.hue10 = lk.h; lk.scale = 1.16; }
    if (f >= 6) { lk.heads = gn.heads; lk.tier = 7; lk.wings10 = true; lk.scale = 1.2; lk.ex = (lk.ex || []).concat('stars'); }
    // V11 : lignée de mutation propre à chaque Zob, qui transforme la silhouette dès la forme 3
    lk.mut = gn.mut; lk.mutLv = Math.max(0, f - 1); lk.sid12 = sid;
    lk.scale = [0.74, 0.84, 0.94, 1.03, 1.1, 1.17, 1.24][f];
    return lk;
  };
  G.formNames = function (sid) {
    const sp = G.SPECIES[sid], n = sp.n, ev = sp.evo || [];
    const a = ev[0] && ev[0].n, b = ev[1] && ev[1].n;
    const base = /^(Petit|P'tit) /i.test(n) ? 'Bébé ' + n.replace(/^(Petit|P'tit) /i, '') : "P'tit " + n;
    const top = b || a || n;
    return [base, n, a || n + ' Adulte', b || (a ? a + ' Alpha' : n + ' Alpha'), top + ' Ultime', top + ' Céleste', top + ' Absolu'];
  };
  G.formName = (sid, stage) => { const sp = G.SPECIES[sid]; if (!sp || !sp.sk) return sp ? sp.n : sid; return G.formNames(sid)[clamp(stage || 0, 0, 6)]; };

  /* ================== 2. BULBIZ : 4 RARETÉS, 2 ÉVOLUTIONS CHACUNE ================== */
  // forme 2 et 3 : Bulbiz · formes 4 et 5 : Bulbiz Rare · formes 6 et 7 : Bulbiz Royal · forme 7 : + 1 Bulbiz Ultime
  Object.assign(G.RES.cristal, { n: 'Bulbiz', d: 'Formes 2 et 3. Uniquement dans les coffres.' });
  Object.assign(G.RES.bulbiz2, { d: 'Formes 4 et 5. Coffres dès l\'étage 160.' });
  Object.assign(G.RES.bulbiz3, { d: 'Formes 6 et 7. Coffres dès l\'étage 380.' });
  G.RES.bulbiz4 = { n: 'Bulbiz Ultime', ico: '<x-i class=ic-bulbiz4></x-i>', d: 'Forme 7 (ultime). Coffres dès l\'étage 620.' };
  G.BULBIZ_KEYS = ['cristal', 'bulbiz2', 'bulbiz3', 'bulbiz4'];
  G.BULBIZ_LOOT.types = [
    { k: 'cristal', minFloor: 1, chance: 0.8, perFloor: 0.0008, max: 0.95, qty: [1, 3] },
    { k: 'bulbiz2', minFloor: 160, chance: 0.15, perFloor: 0.0006, max: 0.6, qty: [1, 2] },
    { k: 'bulbiz3', minFloor: 380, chance: 0.06, perFloor: 0.00012, max: 0.4, qty: [1, 1] },
    { k: 'bulbiz4', minFloor: 620, chance: 0.015, perFloor: 0.00003, max: 0.25, qty: [1, 1] },
  ];
  G.EVO10 = [null,
    { lvl: 20, cost: { cristal: 3 } },
    { lvl: 30, cost: { cristal: 6 } },
    { lvl: 40, cost: { bulbiz2: 3 } },
    { lvl: 50, cost: { bulbiz2: 6 } },
    { lvl: 100, cost: { bulbiz3: 4 } },
    { lvl: 200, cost: { bulbiz3: 6, bulbiz4: 1 } },
  ];
  G.evoCheck = function (sid) {
    const e = G.S.coll[sid]; if (!e) return null;
    const s = e.evo || 1; if (s >= G.EVO_MAX) return { max: true, s };
    const R = G.EVO10[s], keys = Object.keys(R.cost);
    const items = keys.map(k => { const T = G.BULBIZ_LOOT.types.find(t => t.k === k); return { k, need: R.cost[k], have: G.res(k), missing: Math.max(0, R.cost[k] - G.res(k)), minFloor: T.minFloor }; });
    const lvlOk = e.lvl >= R.lvl, costOk = items.every(x => x.have >= x.need);
    const main = items[0];
    return { s, R: Object.assign({ cristal: main.need }, R), k: main.k, need: main.need, have: main.have, missing: main.missing, minFloor: main.minFloor, items,
      checks: [{ n: `Niveau ${R.lvl}`, ok: lvlOk }].concat(items.map(x => ({ n: `${x.need} ${G.RES[x.k].n}`, ok: x.have >= x.need, have: x.have, need: x.need }))), ok: lvlOk && costOk };
  };
  G.canEvolve = (sid) => { const c = G.evoCheck(sid); return !!(c && c.ok); };
  G.doEvolve = function (sid) {
    const c = G.evoCheck(sid); if (!c || !c.ok) return false;
    const e = G.S.coll[sid], spend = {}; c.items.forEach(x => { spend[x.k] = -x.need; });
    G.addRes(spend);
    e.evo = c.s + 1; e.stage = G.stageFromEvo(sid, e.evo);
    G.S.dex.caught[G.formKey(sid, e.stage)] = 1; G.markSeen(sid, e.stage);
    G.stat('evos'); G.statMax('maxEvo', e.evo); G.addBP(10); G.save();
    return true;
  };

  /* ================== 3. 10 000 ÉTAGES ================== */
  G.FLOOR_MAX = 10000;
  if (G.GOUFFRE) {
    // niveau des ennemis jusqu'à 200 (étage 235), puis puissance qui monte doucement jusqu'à l'étage 10 000
    G.GOUFFRE.lvlOf = (n) => Math.min(200, Math.round(1 + (Math.min(n, G.FLOOR_MAX) - 1) * 0.85));
    G.GOUFFRE.overK = (n) => { n = Math.min(n, G.FLOOR_MAX); return (1 + Math.min(0.25, n * 0.004)) * (n > 235 ? 1 + 0.0045 * (n - 235) + 0.0000004 * Math.pow(n - 235, 2) : 1); };
    G.GOUFFRE.milestones = [25, 50, 75, 100, 150, 200, 250, 300, 400, 500, 650, 800, 1000, 1250, 1500, 2000, 2500, 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10000];
    const _ms = G.GOUFFRE.milestoneReward;
    G.GOUFFRE.milestoneReward = (m) => Object.assign(_ms(m), { gems: Math.round(100 + Math.min(m, 10000) / 2) });
  }
  const _win = G.gouffreWin;
  G.gouffreWin = function (n, sids) {
    const out = _win.call(this, Math.min(n, G.FLOOR_MAX), sids);
    const g = G.gouffreState();   // (gouffreState recrée l'objet : le lire après la victoire)
    if (g.lvl > G.FLOOR_MAX) g.lvl = G.FLOOR_MAX;
    g.best = Math.min(g.best, G.FLOOR_MAX);
    out.maxed = g.best >= G.FLOOR_MAX; G.save();
    return out;
  };
  G.floorFmt = (n) => n >= 10000 ? '10 000' : G.fmt(n);

  /* ================== 4. GOUTTE DE SPERME (ancien « Jus de Zob ») ================== */
  Object.assign(G.RES.jus, { n: 'Goutte de sperme', ico: '<x-i class=ic-goutte></x-i>', d: 'Expérience : donne-la à un Zob depuis sa fiche pour le faire monter de niveau.' });

  /* ================== 5. MIGRATION ================== */
  const _mig = G.migrate;
  G.migrate = function () {
    _mig();
    const S = G.S;
    if (!S.v10) {
      // les anciens Zobs de forme 5 au-delà du niveau 100 restent au niveau atteint ; le plafond ne retire rien
      for (const sid in S.coll) { const e = S.coll[sid]; e.evo = clamp(e.evo || 1, 1, 7); e.stage = e.evo - 1; }
      S.res.bulbiz4 = S.res.bulbiz4 || 0;
      const g = S.gouffre; if (g) { g.lvl = Math.min(g.lvl, G.FLOOR_MAX); g.best = Math.min(g.best, G.FLOOR_MAX); }
      S.v10 = 1;
    }
  };
})(window.G);
