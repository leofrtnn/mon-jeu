/* =========================================================
   SLIPLAND V6 — Boss quotidien à paliers : le Couillosaure
   - un seul boss permanent, élément qui change chaque jour
   - paliers sans limite (1, 2, 3...), progression jamais perdue
   - 5 essais par jour, remise à zéro à 20 h (heure locale), calculée depuis la date
   - les dégâts s'additionnent sur la journée (les PV du boss ne remontent qu'au reset)
   - 4 tranches de récompenses (0-33 %, 33-66 %, 66-100 %, 100 % = victoire + coffre)
   - comportement : actions A (coup + Brise-armure) et B (coup de rage) en alternance,
     la rage monte à chaque tour joué ; Rétréci / Ralentissement / Étourdissement la freinent
   ========================================================= */
(function (G) {
  'use strict';
  const I = (n) => G.icon(n);

  /* ---------- configuration (toutes les valeurs sont modifiables ici) ---------- */
  G.DB6 = {
    tries: 5,
    resetHour: 20,
    rageK: 0.12,        // +12 % de dégâts par tour joué (toutes ses attaques)
    rageKB: 0.2,        // l'action B profite de +20 % par tour joué
    lvl: (T) => Math.min(80, Math.round(3 + 2.5 * (T - 1))),
    over: (T) => T > 32 ? 1 + 0.05 * (T - 32) : 1,                       // au-delà du niveau 80 : croissance linéaire
    hpK: (T) => 45 * (1 + 0.11 * (T - 1)) * Math.pow(1 + 0.15 * (T - 1), 0.8), // PV : croissance polynomiale douce (environ +4 % par palier vers le palier 45)
    atkK: (T) => 1.7 * (1 + 0.05 * (T - 1)) * Math.sqrt(1 + 0.06 * (T - 1)),  // attaque : croissance polynomiale douce
    k: (T) => 1 + 0.12 * (T - 1),                                         // multiplicateur des récompenses
    tranches: [
      { n: 'Tranche 1', range: '0 à 33 %', rw: (k) => ({ jus: 900 * k, ore: 120 * k }), item: { chance: 0.08, rar: { C: 85, R: 15 } } },
      { n: 'Tranche 2', range: '33 à 66 %', rw: (k) => ({ jus: 2200 * k, ore: 320 * k, cristal: 1 }), item: { chance: 0.25, rar: { C: 50, R: 42, E: 8 } } },
      { n: 'Tranche 3', range: '66 à 100 %', rw: (k) => ({ jus: 4500 * k, ore: 700 * k, cristal: 2, eclat: 3 }), item: { chance: 0.6, rar: { R: 55, E: 38, L: 7 } } },
      { n: 'Tranche 4', range: '100 % : victoire', rw: (k) => ({ jus: 7000 * k, ore: 1100 * k, cristal: 3, eclat: 6, gems: 40 }), item: { chance: 1, rar: { R: 45, E: 42, L: 13 } } },
    ],
    // coffre de palier : nombre d'objets et qualité qui montent doucement avec le palier
    chest: (T) => ({
      rolls: Math.min(5, 1 + Math.floor(T / 8)),
      rar: { C: Math.max(0, 40 - 2 * T), R: 40, E: 15 + T, L: 3 + 0.6 * T, M: T >= 20 ? Math.min(8, 0.3 * (T - 19)) : 0 },
      gland: Math.min(0.35, 0.04 + 0.01 * T),
      egg: T % 5 === 0 ? 'egg_astral' : 'egg_mystere',
    }),
  };

  /* ---------- le boss ---------- */
  G.SKILLS.db6a = { n: 'Massue Velue', d: 'Frappe puissante sur une cible et Brise-armure (-35 % de DÉF) pendant 2 tours.', t: 'e', p: 1.25, st: [['faible', 2, 1]], a: 'melee' };
  G.SKILLS.db6b = { n: 'Rage du Colosse', d: 'Coup très puissant, augmenté par toute la rage accumulée.', t: 'e', p: 1.7, rageX: 1, a: 'slam', fx: 'shock' };
  G.BOSSES.db_couillo = {
    n: 'Le Couillosaure', c: 'BERSERKER', t: 'CHAUD', hpM: 1, atkM: 1, daily: 1, mech: 'bogar',
    lk: { h: 270, s: 55, l: 42, w: 1.6, len: 1.25, bs: 1.5, eyes: 'angry', mouth: 'toothy', hat: 'horns', wpn: 'axe', ex: ['spikes', 'aura'], hair: 3, pat: 'scales', brow: 'thick' },
    sk: ['db6a', 'db6b'],
    intro: 'Chaque jour je reviens. Chaque jour je suis plus fort. Et chaque coup que je donne fait plus mal que le précédent.',
    phase: 'Tu sens la rage monter ?', phase3: 'PLUS RIEN NE M\'ARRÊTE !', death: 'Grr... Demain, je serai encore plus fort.',
  };

  /* ---------- temps : cycle de 20 h à 20 h ---------- */
  G.now = () => Date.now() + (G._timeShift || 0);
  G.db6CycleStart = function (t = G.now()) {
    const d = new Date(t); const s = new Date(d.getFullYear(), d.getMonth(), d.getDate(), G.DB6.resetHour, 0, 0, 0);
    if (d < s) s.setDate(s.getDate() - 1);
    return s;
  };
  G.db6CycleKey = (t) => { const s = G.db6CycleStart(t); return s.getFullYear() + '-' + String(s.getMonth() + 1).padStart(2, '0') + '-' + String(s.getDate()).padStart(2, '0'); };
  G.db6NextReset = (t = G.now()) => { const s = G.db6CycleStart(t); s.setDate(s.getDate() + 1); return s.getTime(); };
  // élément du jour : change à chaque reset, parcourt les 5 éléments
  G.db6Element = (t) => { const s = G.db6CycleStart(t); const idx = Math.floor(Date.UTC(s.getFullYear(), s.getMonth(), s.getDate()) / 86400000); return G.TYPE_ORDER[((idx % 5) + 5) % 5]; };

  /* ---------- statistiques du boss selon le palier ---------- */
  G.db6MaxHp = function (T) {
    const u = G.makeEnemy('db_couillo', G.DB6.lvl(T), { boss: true });
    return Math.round(u.maxhp * G.DB6.hpK(T) * G.DB6.over(T));
  };
  G.db6Boss = function (st) {
    const T = st.tier, u = G.makeEnemy('db_couillo', G.DB6.lvl(T), { boss: true });
    const o = G.DB6.over(T);
    u.maxhp = G.db6MaxHp(T); u.hp = Math.max(1, st.hpLeft);
    u.atk = Math.round(u.atk * o * G.DB6.atkK(T)); u.def = Math.round(u.def * Math.pow(o, 0.6));
    u.type = G.db6Element(); u.mech = 'bogar'; u.altSkills = 1; u.noPhase = 1; u.rage = 0; u.f.tenace = 0;
    u.name = 'Couillosaure · palier ' + T;
    u.skills = ['db6a', 'db6b'].map(k => Object.assign({ id: k, cdLeft: 0, pw: 1 }, G.SKILLS[k]));
    return u;
  };

  /* ---------- état et remise à zéro fiable ---------- */
  G.dbState = function () {
    let d = G.S.dboss;
    const key = G.db6CycleKey();
    if (!d || !d.v6) {
      // ancienne sauvegarde : on part du palier 1, sans rien perdre d'autre
      d = G.S.dboss = { v6: 1, tier: 1, cycle: key, chances: G.DB6.tries, hpLeft: 0, best: 0, done: 0, pending: null, wins: 0 };
      d.hpLeft = G.db6MaxHp(1);
    }
    if (d.cycle !== key) {
      // fin de journée : récompense des dégâts sur le palier en cours si elle n'a pas été donnée
      const max = G.db6MaxHp(d.tier);
      if (!d.done && d.hpLeft < max) d.pending = { tier: d.tier, removed: max - d.hpLeft, max };
      Object.assign(d, { cycle: key, chances: G.DB6.tries, hpLeft: max, best: 0, done: 0 });
      G.save();
    }
    return d;
  };
  G.dailyBoss = () => ({ id: 'couillo', n: 'Le Couillosaure', t: G.db6Element() });
  G.DB_CHANCES = G.DB6.tries;
  // tranche exacte en nombres entiers : 33 % et 66 % tombent toujours dans la tranche supérieure
  G.db6Tranche = (removed, max) => removed >= max ? 4 : removed * 100 >= 66 * max ? 3 : removed * 100 >= 33 * max ? 2 : 1;
  G.dbTier = (pct) => pct >= 1 ? 3 : pct >= 0.66 ? 2 : pct >= 0.33 ? 1 : 0; // ancienne échelle (classement)

  function rollItem(rar) { const r = G.wpick(rar); const id = G.randomItemOfRarity(r); G.giveItem(id); return id; }
  G.db6TrancheReward = function (tr, T) {
    const D = G.DB6.tranches[tr - 1], k = G.DB6.k(T);
    const res = {}; const raw = D.rw(k); for (const x in raw) res[x] = Math.round(raw[x]);
    G.addRes(res);
    const items = []; if (Math.random() < D.item.chance) items.push(rollItem(D.item.rar));
    return { res, items, tranche: tr, n: D.n };
  };
  G.db6Chest = function (T) {
    const C = G.DB6.chest(T), items = [], res = {};
    for (let i = 0; i < C.rolls; i++) items.push(rollItem(C.rar));
    if (Math.random() < C.gland) res.gland = 1;
    res[C.egg] = 1;
    G.addRes(res);
    return { items, res };
  };
  G.dbClaimPending = function () {
    const d = G.dbState(); const P = d.pending; if (!P) return null;
    const tr = G.db6Tranche(P.removed, P.max);
    const r = G.db6TrancheReward(tr, P.tier);
    d.pending = null; G.save();
    return Object.assign(r, { pct: P.removed / P.max, tier: P.tier });
  };

  /* ---------- un essai : appliqué après chaque combat ---------- */
  G.db6Apply = function (removed) {
    const d = G.dbState(), T = d.tier, max = G.db6MaxHp(T);
    removed = Math.max(0, Math.min(Math.round(removed), d.hpLeft));
    d.hpLeft -= removed; d.best = Math.max(d.best, removed);
    const out = { tier: T, removed, total: max - d.hpLeft, max };
    if (d.hpLeft <= 0) {
      // victoire : récompense de tranche 4 + coffre du palier, puis palier suivant (PV pleins)
      out.win = true;
      out.reward = G.db6TrancheReward(4, T);
      out.chest = G.db6Chest(T);
      d.tier = T + 1; d.wins = (d.wins || 0) + 1; d.done = 0; d.best = 0;
      d.hpLeft = G.db6MaxHp(d.tier);
      G.stat('dbossWins'); G.stat('bosses'); G.statMax('dbTier', d.tier);
    } else if (d.chances <= 0 && !d.done) {
      // 5 essais utilisés sans le tuer : récompense selon les dégâts cumulés, palier conservé
      d.done = 1;
      out.reward = G.db6TrancheReward(G.db6Tranche(max - d.hpLeft, max), T);
    }
    G.statMax('dbBest', removed); G.save();
    return out;
  };

  /* ---------- comportement en combat (appelé au début de chaque tour du boss) ---------- */
  const _mech = G.dailyMech;
  G.dailyMech = async function (u, api) {
    if (u.mech !== 'bogar') return _mech(u, api);
    u.mturn = (u.mturn || 0) + 1;
    u.rage = u.mturn - 1;
    const mult = 1 + G.DB6.rageK * u.rage;
    let bar = u.el && u.el.querySelector('.u-rage');
    if (u.el && !bar) { u.el.insertAdjacentHTML('beforeend', '<div class="u-rage"><i></i><b></b></div>'); bar = u.el.querySelector('.u-rage'); }
    if (bar) { bar.querySelector('i').style.width = Math.min(100, u.rage * 8) + '%'; bar.querySelector('b').textContent = 'RAGE x' + mult.toFixed(2).replace('.', ','); bar.classList.toggle('hot', u.rage >= 6); }
    const next = u.skills[(u.mturn - 1) % 2];
    if (next.id === 'db6b') await api.banner(`${I('skull')} RAGE DU COLOSSE ${I('skull')}<small>Dégâts x${(1 + G.DB6.rageKB * u.rage).toFixed(2).replace('.', ',')} · Rétréci, Ralentissement ou Étourdissement le freinent</small>`, 'charge-warn');
    else api.log(`${I('warning')} <b>Le Couillosaure</b> lève sa massue : <b>Massue Velue</b> (Brise-armure). Rage : x${mult.toFixed(2).replace('.', ',')}`);
  };
})(window.G);
