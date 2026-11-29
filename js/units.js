/* =========================================================
   CHIBRE QUEST — Statistiques, synergies, création d'unités
   ========================================================= */
(function (G) {
  'use strict';
  const STAGE_M = [1, 1.2, 1.42];

  /* Synergies d'équipe (liste d'ids d'espèces actives) */
  G.synergies = function (sids) {
    const out = [];
    const sps = sids.map(s => G.SPECIES[s]).filter(Boolean);
    if (!sps.length) return out;
    const fc = {}, tc = {}, cc = {};
    sps.forEach(s => { fc[s.f] = (fc[s.f] || 0) + 1; tc[s.t] = (tc[s.t] || 0) + 1; cc[s.c] = (cc[s.c] || 0) + 1; });
    for (const f in fc) {
      if (fc[f] >= 2) {
        const F = G.FACTIONS[f], k = fc[f] >= 3 ? 1.2 : 0.5;
        const m = {}; for (const x in F.bonus) m[x] = F.bonus[x] * k;
        out.push({ ico: F.ico, n: `${F.n} (${fc[f]})`, d: Object.entries(m).map(([a, v]) => `+${Math.round(v * 100)}% ${statName(a)}`).join(', '), m });
      }
    }
    for (const t in tc) if (tc[t] >= 3) out.push({ ico: G.TYPES[t].ico, n: 'Monotype ' + G.TYPES[t].n, d: '+15% ATK', m: { atk: 0.15 } });
    if (sps.length >= 3 && Object.keys(cc).length === sps.length) out.push({ ico: '<x-i class=ic-scales></x-i>', n: 'Équipe Équilibrée', d: '+7% PV, ATK, DÉF', m: { hp: 0.07, atk: 0.07, def: 0.07 } });
    if (cc.TANK && cc.SOIGNEUR) out.push({ ico: '<x-i class=ic-people></x-i>', n: 'Duo Couillu', d: 'Gardien + Soigneur : +10% DÉF', m: { def: 0.1 } });
    if ((cc.ASSASSIN || 0) >= 2) out.push({ ico: '<x-i class=ic-dagger></x-i>', n: 'Gang des Pointus', d: '2 Assassins : +10% critique', m: { crit: 0.1 } });
    if (cc.BARDE && cc.BERSERKER) out.push({ ico: '<x-i class=ic-music></x-i>', n: "Rock'n'Rage", d: 'Barde + Berserker : +8% ATK, +5% VIT', m: { atk: 0.08, spd: 0.05 } });
    if ((cc.MAGE || 0) >= 2) out.push({ ico: '<x-i class=ic-hat></x-i>', n: 'Club des Capuches', d: '2 Mages : +12% ATK', m: { atk: 0.12 } });
    if ((cc.SOIGNEUR || 0) >= 2) out.push({ ico: '<x-i class=ic-heal></x-i>', n: 'Clinique du Zob', d: '2 Soigneurs : +20% soins', m: { heal: 0.2 } });
    return out;
  };
  function statName(a) { return { hp: 'PV', atk: 'ATK', def: 'DÉF', spd: 'VIT', crit: 'CRIT', heal: 'soins' }[a] || a; }
  G.statName = statName;

  /* Bonus globaux d'une run (reliques + améliorations + défis) */
  G.globalMods = function (run) {
    const m = {}, f = {};
    const up = G.S.upg;
    if (up.hp) m.hp = (m.hp || 0) + 0.05 * up.hp;
    if (up.atk) m.atk = (m.atk || 0) + 0.05 * up.atk;
    if (up.def) m.def = (m.def || 0) + 0.05 * up.def;
    if (up.crit) m.crit = (m.crit || 0) + 0.03 * up.crit;
    if (run) {
      for (const rid of run.relics) { const R = G.RELICS[rid]; if (!R) continue; G.addMods(m, R.m); G.addMods(f, R.f); }
      if (run.ch.includes('mou')) m.atk = (m.atk || 0) - 0.15;
    }
    return { m, f };
  };
  G.runBonus = function (run, key) {
    let v = 0; if (!run) return 0;
    for (const rid of run.relics) { const R = G.RELICS[rid]; if (R && R.run && R.run[key]) v += R.run[key]; }
    return v;
  };

  /* Stats complètes d'une créature de la collection */
  G.calcStats = function (sid, e, ctx = {}) {
    const sp = G.SPECIES[sid], C = G.CLASSES[sp.c];
    const rm = G.RARITY[sp.r].mul, st = e.stage || 0, lv = e.lvl || 1;
    const lvM = 1 + 0.085 * (lv - 1), stM = STAGE_M[st] || 1, starM = 1 + 0.06 * ((e.stars || 1) - 1), shM = e.shiny ? 1.05 : 1;
    const mod = sp.mod || {};
    const base = {
      hp: C.hp * rm * lvM * stM * starM * shM * (mod.hp || 1),
      atk: C.atk * rm * lvM * stM * starM * shM * (mod.atk || 1),
      def: C.def * rm * lvM * stM * starM * shM * (mod.def || 1),
      spd: C.spd * (1 + 0.004 * (lv - 1)) * (1 + 0.04 * st) * (mod.spd || 1),
      crit: C.crit,
    };
    const m = {}, f = {};
    const nat = G.NATURES[e.nature || 0]; if (nat) { G.addMods(m, nat.m); G.addMods(f, nat.f); }
    const P = G.PASSIVES[sp.ps]; if (P) { G.addMods(f, P.f); if (P.m) G.addMods(m, P.m); }
    if (e.item) { const it = G.S.inv.find(i => i.iid === e.item); const I = it && G.ITEMS[it.id]; if (I) { const k = 1 + 0.2 * (it.lv || 0); G.addMods(m, I.m, k); G.addMods(f, G.scaleFlags(I.f, k)); } }
    (e.perks || []).forEach(pk => { const PK = G.PERKS[pk]; if (PK) { G.addMods(m, PK.m); G.addMods(f, PK.f); } });
    const aff = G.affinity(e); if (aff) G.addMods(m, { hp: 0.02 * aff, atk: 0.02 * aff, def: 0.02 * aff });
    if (G.factionMastered(sp.f)) G.addMods(m, { hp: 0.05, atk: 0.05, def: 0.05 });
    if (ctx.global) { G.addMods(m, ctx.global.m); G.addMods(f, ctx.global.f); }
    if (ctx.syn) ctx.syn.forEach(s => G.addMods(m, s.m));
    if (ctx.runMods) G.addMods(m, ctx.runMods);
    if (f.hp) { m.hp = (m.hp || 0) + f.hp; delete f.hp; }
    if (f.crit) { m.crit = (m.crit || 0) + f.crit; delete f.crit; }
    const out = {
      hp: Math.round(base.hp * Math.max(0.2, 1 + (m.hp || 0))),
      atk: Math.round(base.atk * Math.max(0.2, 1 + (m.atk || 0))),
      def: Math.round(base.def * Math.max(0.2, 1 + (m.def || 0))),
      spd: Math.round(base.spd * Math.max(0.3, 1 + (m.spd || 0))),
      crit: G.clamp(base.crit + (m.crit || 0), 0, 0.85),
      heal: 1 + (m.heal || 0) + (f.healBoost || 0),
      f,
    };
    return out;
  };
  G.scaleFlags = (f, k) => { if (!f) return f; const o = {}; for (const key in f) o[key] = ['tenace', 'cdr', 'poisonImm', 'vengeance'].includes(key) ? f[key] : f[key] * k; return o; };
  G.power = (s) => Math.round(s.hp * 0.25 + s.atk * 2.2 + s.def * 1.2 + s.spd * 0.6 + s.crit * 200);

  /* Skills d'une forme (puissance augmente avec l'évolution) */
  G.skillsFor = function (sid, stage, boss) {
    const sp = (boss && G.BOSSES[sid]) || G.SPECIES[sid] || G.BOSSES[sid];
    const list = sp.sk.map(k => Object.assign({ id: k, cdLeft: 0, pw: 1 + 0.15 * (stage || 0) }, G.SKILLS[k]));
    if (!boss && G.SPECIES[sid] && G.ULTS[sp.c]) list.push(Object.assign({ id: 'ult', ult: 1, cdLeft: 0, pw: 1 + 0.15 * (stage || 0) }, G.ULTS[sp.c], G.ULT_NAMES[sid] ? { n: G.ULT_NAMES[sid] } : {}));
    return list;
  };

  /* Unité de combat */
  let UNIT = 0;
  G.makeUnit = function (o) {
    return Object.assign({
      uid: ++UNIT, shield: 0, st: {}, gauge: 0, alive: true, tenaceUsed: 0, dmgDealt: 0, isBoss: false, isElite: false,
    }, o);
  };
  G.unitFromColl = function (sid, run, syn) {
    const e = G.S.coll[sid], sp = G.SPECIES[sid];
    const pm = run && run.party.find(p => p.sid === sid);
    const s = G.calcStats(sid, e, { global: G.globalMods(run), syn, runMods: pm && pm.mods });
    return G.makeUnit({
      side: 'A', sid, stage: e.stage, shiny: e.shiny, name: G.formName(sid, e.stage), lvl: e.lvl,
      maxhp: s.hp, hp: pm ? Math.min(s.hp, Math.round(pm.hpPct * s.hp)) : s.hp, atk: s.atk, def: s.def, spd: s.spd, crit: s.crit, healM: s.heal,
      type: sp.t, cls: sp.c, f: s.f, skills: G.skillsFor(sid, e.stage, false, true), ref: pm, cos: e.cos,
    });
  };
  G.enemyLevel = function (run, row) { return Math.max(1, Math.round(1 + (run.floor - 1) * 3.6 + row * 0.5 + run.asc * 2.5)); };
  G.makeEnemy = function (sid, lvl, opt = {}) {
    const isBoss = !!G.BOSSES[sid] && opt.boss;
    const sp = isBoss ? G.BOSSES[sid] : G.SPECIES[sid];
    const stage = isBoss ? 0 : (opt.stage !== undefined ? opt.stage : (lvl >= 20 && sp.evo && sp.evo[1] ? 2 : lvl >= 10 && sp.evo && sp.evo[0] ? 1 : 0));
    const C = G.CLASSES[sp.c], rm = isBoss ? 1.3 : G.RARITY[sp.r].mul;
    const lvM = 1 + 0.085 * (lvl - 1), stM = STAGE_M[stage] || 1;
    let hpM = 0.85, atkM = 0.95, defM = 0.9;
    if (opt.elite) { hpM *= 1.9; atkM *= 1.18; defM *= 1.1; }
    if (isBoss) { hpM *= sp.hpM; atkM *= sp.atkM; defM *= 1.1; }
    const run = G.RUN;
    if (run) {
      if (run.ch.includes('douche')) hpM *= 1.35;
      if (isBoss && run.ch.includes('enerve')) atkM *= 1.3;
    }
    const mod = sp.mod || {};
    const f = {}; const P = !isBoss && G.PASSIVES[sp.ps]; if (P) G.addMods(f, P.f);
    let crit = C.crit + (f.crit || 0); delete f.crit; let hpX = 1 + (f.hp || 0); delete f.hp;
    if (isBoss) f.tenace = 0;
    const hp = Math.round(C.hp * rm * lvM * stM * hpM * hpX * (mod.hp || 1));
    return G.makeUnit({
      side: 'B', sid, stage, name: (opt.elite ? 'Élite ' : '') + (isBoss ? sp.n : G.formName(sid, stage)), lvl,
      maxhp: hp, hp, atk: Math.round(C.atk * rm * lvM * stM * atkM * (mod.atk || 1)), def: Math.round(C.def * rm * lvM * stM * defM * (mod.def || 1)),
      spd: Math.round(C.spd * (1 + 0.004 * (lvl - 1)) * (mod.spd || 1) * (isBoss ? 0.95 : 1)), crit: G.clamp(crit, 0, 0.6), healM: 0.75 + (f.healBoost || 0),
      type: sp.t, cls: sp.c, f, skills: G.skillsFor(sid, stage, isBoss).filter(k => !k.ult), isBoss, chargeSk: isBoss && sp.charge ? Object.assign({ id: sp.charge, pw: 1, cdLeft: 0 }, G.SKILLS[sp.charge]) : null, chargeCd: 3, charging: false, isElite: !!opt.elite, bossId: isBoss ? sid : null, phase: 0,
    });
  };
})(window.G);
