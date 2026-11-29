/* =========================================================
   SLIPLAND v4 — Équipements profonds, synergies, nouveaux boss, donjons, salles rares,
   événements à embranchements, performance.
   ========================================================= */
(function (G) {
  'use strict';
  const esc = (s) => G.esc(s);

  /* ================== RARETÉ D'INSTANCE ================== */
  const RORD = ['C', 'R', 'E', 'L', 'M'];
  const RAR_K = { C: 1, R: 1.25, E: 1.55, L: 1.9, M: 2.3 };
  G.itR = (it) => it.r || G.ITEMS[it.id].r;

  /* ================== SETS ================== */
  G.SETS = {
    burnes:    { n: 'Armure des Burnes', ico: '<x-i class=ic-shield></x-i>', col: '#4fb0ff', b2: { m: { def: 0.15 } }, b4: { f: { startShield: 0.2, reflect: 0.1 } }, d2: '+15% DÉF', d4: 'Bouclier de 20% au départ, renvoie 10% des dégâts' },
    furie:     { n: 'Furie du Gland', ico: '<x-i class=ic-fire></x-i>', col: '#ff6a3d', b2: { m: { atk: 0.15 } }, b4: { f: { rageLow: 0.35, lifesteal: 0.08 } }, d2: '+15% ATK', d4: '+35% ATK sous 50% PV, 8% vol de vie' },
    vent:      { n: 'Slip du Vent', ico: '<x-i class=ic-cloud></x-i>', col: '#7dffe0', b2: { m: { spd: 0.12 } }, b4: { f: { first: 0.4, dodge: 0.1 } }, d2: '+12% VIT', d4: '+40% de jauge au départ, +10% esquive' },
    lynx:      { n: 'Œil du Lynx-Zob', ico: '<x-i class=ic-target></x-i>', col: '#ffd23f', b2: { m: { crit: 0.1 } }, b4: { f: { critDmg: 0.5 } }, d2: '+10% critique', d4: '+50% dégâts critiques' },
    pommade:   { n: 'Pommade Éternelle', ico: '<x-i class=ic-regen></x-i>', col: '#7dffb2', b2: { m: { hp: 0.18 } }, b4: { f: { regen: 0.05, healBoost: 0.25 } }, d2: '+18% PV', d4: 'Régén. 5%/tour, soins +25%' },
    prepuce:   { n: 'Mystères du Prépuce', ico: '<x-i class=ic-orb></x-i>', col: '#c065ff', b2: { f: { startEnergy: 15 } }, b4: { f: { cdr: 1, stunOnHit: 0.08 } }, d2: '+15 jauge de Raideur au départ', d4: '-1 recharge, 8% de Mollesse par coup' },
    trophee:   { n: 'Trophée de Boss', ico: '<x-i class=ic-crown></x-i>', col: '#ffb627', b2: { m: { atk: 0.08, hp: 0.08 } }, b4: { f: { dmgUp: 0.12, tenace: 1 } }, d2: '+8% ATK et PV', d4: '+12% dégâts, survit à un coup fatal', boss: 1 },
  };
  const FARM_SETS = Object.keys(G.SETS).filter(k => !G.SETS[k].boss);

  /* ================== STATS SECONDAIRES ================== */
  G.SUBS = {
    hp: { n: 'PV', base: 0.04, t: 'm' }, atk: { n: 'ATK', base: 0.035, t: 'm' }, def: { n: 'DÉF', base: 0.045, t: 'm' }, spd: { n: 'VIT', base: 0.025, t: 'm' },
    crit: { n: 'Critique', base: 0.025, t: 'm' }, critDmg: { n: 'Dégâts crit.', base: 0.06, t: 'f' }, lifesteal: { n: 'Vol de vie', base: 0.02, t: 'f' },
    dodge: { n: 'Esquive', base: 0.02, t: 'f' }, regen: { n: 'Régén.', base: 0.008, t: 'f' },
  };
  const SUB_N = { C: 1, R: 2, E: 3, L: 4, M: 4 };
  const rollSub = (r, exclude = []) => { const keys = Object.keys(G.SUBS).filter(k => !exclude.includes(k)); const k = G.pick(keys); return { k, v: +(G.SUBS[k].base * RAR_K[r] * (0.7 + Math.random() * 0.6)).toFixed(4) }; };

  /* ================== EFFETS LÉGENDAIRES ================== */
  G.LEG_FX = {
    echo:     { n: 'Écho', d: '15% de chance de frapper une 2e fois', f: { echo: 0.15 } },
    phoenix:  { n: 'Phénix Velu', d: 'Revient à la vie une fois par combat avec 30% PV', f: { phoenix: 0.3 } },
    bourreau: { n: 'Bourreau', d: '+40% de dégâts contre les cibles sous 30% PV', f: { execBonus: 0.4 } },
    vampire:  { n: 'Vampire Royal', d: 'Soigne toute l\'équipe de 5% des dégâts infligés', f: { teamLeech: 0.05 } },
    tempete:  { n: 'Tempête de Poils', d: 'Début de combat : Échauffement sur tous les ennemis', f: { stormStart: 1 } },
    berserk:  { n: 'Berserk', d: '+3% ATK par tranche de 10% PV manquants', f: { berserk: 0.03 } },
  };

  /* ================== GÉNÉRATION D'INSTANCES ================== */
  G.rollInstance = function (it, opts = {}) {
    const I = G.ITEMS[it.id], r = G.itR(it);
    if (!it.set) it.set = opts.set || (I.ex ? 'trophee' : G.pick(FARM_SETS));
    if (!it.subs) { it.subs = []; for (let i = 0; i < SUB_N[r]; i++) it.subs.push(rollSub(r, it.subs.map(s => s.k))); }
    if (!it.leg && (r === 'L' || r === 'M') && !I.ex) it.leg = G.pick(Object.keys(G.LEG_FX));
    if (it.subUp === undefined) it.subUp = Math.floor((it.lv || 0) / 5);
    return it;
  };
  const _give = G.giveItem;
  G.giveItem = function (id, opts) { const iid = _give(id); const it = G.S.inv.find(i => i.iid === iid); if (it) G.rollInstance(it, opts || {}); G.save(); return iid; };
  // améliorations de sous-stats tous les 5 niveaux (équipements évolutifs)
  G.applySubUps = function (it) {
    const r = G.itR(it); const target = Math.floor((it.lv || 0) / 5); let ups = [];
    while ((it.subUp || 0) < target) { it.subUp = (it.subUp || 0) + 1; const s = G.pick(it.subs); s.v = +(s.v + G.SUBS[s.k].base * RAR_K[r] * 0.6).toFixed(4); ups.push(s.k); }
    return ups;
  };
  // Éveil : rareté +1
  G.awakenCost = (it) => { const o = RORD.indexOf(G.itR(it)); return { ore: 1500 * (o + 1), cristal: 2 * (o + 1), dust: 40 * (o + 1) }; };
  G.canAwaken = (it) => G.itR(it) !== 'M' && (it.lv || 0) >= 9;
  G.awaken = function (it) {
    if (!G.canAwaken(it) || !G.pay(G.awakenCost(it))) return false;
    it.r = RORD[RORD.indexOf(G.itR(it)) + 1];
    if (it.subs.length < 4) it.subs.push(rollSub(it.r, it.subs.map(s => s.k))); else it.subs.forEach(s => { s.v = +(s.v * 1.2).toFixed(4); });
    if ((it.r === 'L' || it.r === 'M') && !it.leg && !G.ITEMS[it.id].ex) it.leg = G.pick(Object.keys(G.LEG_FX));
    G.stat('awakens'); G.save(); return true;
  };
  G.reforgeCost = (it) => ({ dust: 15 * (RORD.indexOf(G.itR(it)) + 1) });
  G.reforgeSub = function (it, idx) { if (!G.pay(G.reforgeCost(it))) return false; const r = G.itR(it); const old = it.subs[idx]; const ns = rollSub(r, it.subs.filter((_, i) => i !== idx).map(s => s.k)); ns.v = +(ns.v + (old.v / (G.SUBS[old.k].base * RAR_K[r]) > 1 ? 0 : 0)).toFixed(4); it.subs[idx] = ns; for (let i = 0; i < (it.subUp || 0); i++) if (Math.random() < 1 / it.subs.length) ns.v = +(ns.v + G.SUBS[ns.k].base * RAR_K[r] * 0.6).toFixed(4); G.save(); return true; };
  G.changeSet = function (it, set) { if (!G.pay({ dust: 60 })) return false; it.set = set; G.save(); return true; };
  G.RES.dust = { n: 'Poussière de Slip', ico: '<x-i class=ic-sparkle></x-i>', d: 'Obtenue en recyclant. Sert à reforger les stats secondaires, changer de set et éveiller.' };
  G.recycleValue = (it) => { const o = RORD.indexOf(G.itR(it)); return { ore: 60 * (o + 1) * (1 + (it.lv || 0) * 0.3), dust: 4 * Math.pow(2, o) + (it.lv || 0), poils: [2, 5, 12, 30, 70][o] }; };
  G.recycle = function (iids) {
    const tot = {};
    iids.forEach(iid => { const it = G.S.inv.find(i => i.iid === iid); if (!it || it.lock || G.itemOwner(iid)) return; const v = G.recycleValue(it); for (const k in v) tot[k] = (tot[k] || 0) + Math.round(v[k]); G.S.inv = G.S.inv.filter(i => i.iid !== iid); });
    G.addRes(tot); G.stat('recycled', iids.length); return tot;
  };

  /* ================== STATS : intégration (rareté, sous-stats, sets, légendaires) ================== */
  G.itemK = (it) => { const lv = it.lv || 0; return (1 + 0.2 * Math.min(lv, 5) + 0.06 * Math.max(0, lv - 5)) * (1 + 0.25 * (it.asc || 0)) * (RAR_K[G.itR(it)] / RAR_K[G.ITEMS[it.id].r]); };
  G.itemLvCost = (it) => Math.round(60 * Math.pow((it.lv || 0) + 1, 1.5) * ({ C: 1, R: 1.4, E: 2, L: 3, M: 4 }[G.itR(it)]));
  G.setCounts = (e) => { const c = {}; G.itemsOf(e).forEach(it => { if (it.set) c[it.set] = (c[it.set] || 0) + 1; }); return c; };
  G.gearMods = function (e) {
    const m = {}, f = {};
    G.itemsOf(e).forEach(it => {
      (it.subs || []).forEach(s => { if (G.SUBS[s.k].t === 'm') m[s.k] = (m[s.k] || 0) + s.v; else f[s.k] = (f[s.k] || 0) + s.v; });
      if (it.leg && G.LEG_FX[it.leg]) G.addMods(f, G.LEG_FX[it.leg].f);
    });
    const sc = G.setCounts(e);
    for (const k in sc) { const S = G.SETS[k]; if (!S) continue; if (sc[k] >= 2) { G.addMods(m, S.b2.m); G.addMods(f, S.b2.f); } if (sc[k] >= 4) { G.addMods(m, S.b4.m); G.addMods(f, S.b4.f); } }
    return { m, f };
  };
  const _calc = G.calcStats;
  G.calcStats = function (sid, e, ctx = {}) {
    const out = _calc(sid, e, ctx);
    const g = G.gearMods(e);
    out.hp = Math.round(out.hp * (1 + (g.m.hp || 0)));
    out.atk = Math.round(out.atk * (1 + (g.m.atk || 0)));
    out.def = Math.round(out.def * (1 + (g.m.def || 0)));
    out.spd = Math.round(out.spd * (1 + (g.m.spd || 0)));
    out.crit = G.clamp(out.crit + (g.m.crit || 0), 0, 0.95);
    for (const k in g.f) out.f[k] = (out.f[k] || 0) + g.f[k];
    out.heal += g.f.healBoost || 0;
    if (ctx.syn) ctx.syn.forEach(s => { if (s.f) G.addMods(out.f, s.f); });
    return out;
  };

  /* ================== COMPARAISON ================== */
  G.compareGear = function (sid, iid) {
    const e = G.S.coll[sid], it = G.S.inv.find(i => i.iid === iid); if (!e || !it) return null;
    const slot = G.ITEMS[it.id].slot;
    const before = G.calcStats(sid, e, { global: G.globalMods(null) });
    const fake = Object.assign({}, e, { items: Object.assign({}, e.items, { [slot]: iid }) });
    const after = G.calcStats(sid, fake, { global: G.globalMods(null) });
    return { before, after, dBP: G.power(after) - G.power(before) };
  };
  G.compareHTML = function (sid, iid) {
    const c = G.compareGear(sid, iid); if (!c) return '';
    const row = (n, a, b, pct) => { const d = b - a; const f = (v) => pct ? (v * 100).toFixed(1) + '%' : G.fmt(v); return `<div class="cmp-r"><span>${n}</span><b>${f(a)}</b><em>→</em><b>${f(b)}</b><i class="${d > 0.0001 ? 'up' : d < -0.0001 ? 'down' : ''}">${d > 0.0001 ? '▲' : d < -0.0001 ? '▼' : '='} ${pct ? (Math.abs(d) * 100).toFixed(1) + '%' : G.fmt(Math.abs(d))}</i></div>`; };
    return `<div class="cmp"><div class="cmp-h"><x-i class=ic-scales></x-i> Avec cet objet sur ${esc(G.formName(sid, G.S.coll[sid].stage))}</div>${row('<x-i class=ic-heart></x-i> PV', c.before.hp, c.after.hp)}${row('<x-i class=ic-sword></x-i> ATK', c.before.atk, c.after.atk)}${row('<x-i class=ic-shield></x-i> DÉF', c.before.def, c.after.def)}${row('<x-i class=ic-cloud></x-i> VIT', c.before.spd, c.after.spd)}${row('<x-i class=ic-target></x-i> CRIT', c.before.crit, c.after.crit, true)}<div class="cmp-bp ${c.dBP >= 0 ? 'up' : 'down'}">PUISSANCE ${c.dBP >= 0 ? '+' : ''}${G.fmt(c.dBP)}</div></div>`;
  };
  G.itemStatLines = function (it) {
    const I = G.ITEMS[it.id], k = G.itemK(it), lines = [];
    if (I.m) for (const s in I.m) lines.push(`<p class="main">${G.statName(s)} : +${(I.m[s] * k * 100).toFixed(1)}%</p>`);
    const ff = G.scaleFlags(I.f, k); if (ff) for (const s in ff) lines.push(`<p class="main">${G.flagName(s, ff[s])}</p>`);
    (it.subs || []).forEach(s => lines.push(`<p class="sub">◆ ${G.SUBS[s.k].n} +${(s.v * 100).toFixed(1)}%</p>`));
    if (it.leg) lines.push(`<p class="leg">★ ${G.LEG_FX[it.leg].n} : ${G.LEG_FX[it.leg].d}</p>`);
    if (it.set) { const S = G.SETS[it.set]; lines.push(`<p class="set" style="color:${S.col}">${S.ico} ${S.n} — 2 : ${S.d2} · 4 : ${S.d4}</p>`); }
    return lines.join('');
  };

  /* ================== SYNERGIES ÉTENDUES ================== */
  G.DUOS = [
    { a: ['zboub', 'popaul'], n: 'Les Frères Burnes', ico: '<x-i class=ic-people></x-i>', d: '+12% ATK et DÉF', m: { atk: 0.12, def: 0.12 } },
    { a: ['kiki', 'vergette'], n: 'Clinique du Gland', ico: '<x-i class=ic-heal></x-i>', d: 'Soins +30%', m: { heal: 0.3 } },
    { a: ['glandalf', 'maitrezobi'], n: 'Conseil des Sages', ico: '<x-i class=ic-orb></x-i>', d: '+20 de jauge de Raideur au départ', f: { startEnergy: 5 } },
    { a: ['biroute', 'zizitop'], n: 'Blues des Caleçons', ico: '<x-i class=ic-music></x-i>', d: '+15% ATK, +10% VIT', m: { atk: 0.15, spd: 0.1 } },
    { a: ['jeanmichel', 'zboub'], n: 'Garde Royale', ico: '<x-i class=ic-shield></x-i>', d: '+20% DÉF, bouclier 10% au départ', m: { def: 0.2 }, f: { startShield: 0.1 } },
    { a: ['dardevil', 'lavazob'], n: 'Barbecue Infernal', ico: '<x-i class=ic-bowl></x-i>', d: '20% d\'Échauffement par coup', f: { burnOnHit: 0.2 } },
    { a: ['paf', 'bigorneau'], n: 'Rapides et Furieux', ico: '<x-i class=ic-fast></x-i>', d: '+15% VIT, +20% de jauge au départ', m: { spd: 0.15 }, f: { first: 0.2 } },
    { a: ['pinocchibre', 'zigoto'], n: 'Menteurs & Farceurs', ico: '<x-i class=ic-mask></x-i>', d: '+12% esquive', f: { dodge: 0.12 } },
    { a: ['phallussine', 'biroutelee'], n: 'Ombres du Kung-Zob', ico: '<x-i class=ic-dagger></x-i>', d: '+12% critique, +25% dégâts crit.', m: { crit: 0.12 }, f: { critDmg: 0.25 } },
    { a: ['chibrator', 'teubinator'], n: 'Robots du Futur', ico: '<x-i class=ic-gear></x-i>', d: '+15% PV, renvoie 10%', m: { hp: 0.15 }, f: { reflect: 0.1 } },
    { a: ['bitezilla', 'chibrosaure'], n: 'Jurassique Zob', ico: '<x-i class=ic-paw></x-i>', d: '+18% ATK', m: { atk: 0.18 } },
    { a: ['zeus', 'phallusdivin'], n: 'L\'Olympe', ico: '<x-i class=ic-bolt></x-i>', d: '+10% stats, +10% dégâts', m: { hp: 0.1, atk: 0.1, def: 0.1 }, f: { dmgUp: 0.1 } },
    { a: ['morpion', 'teub'], n: 'Colocs Douteux', ico: '<x-i class=ic-home></x-i>', d: 'Immunisés au Poison, régén. 3%', f: { poisonImm: 1, regen: 0.03 } },
    { a: ['quequette', 'kekette'], n: 'Sœurs Sorcières', ico: '<x-i class=ic-trash></x-i>', d: '+15% ATK, -1 recharge', m: { atk: 0.15 }, f: { cdr: 1 } },
  ];
  G.LEADER = {
    TANK: { n: 'Chef Gardien', d: 'Équipe : +10% DÉF et PV', m: { def: 0.1, hp: 0.1 } },
    ASSASSIN: { n: 'Chef Assassin', d: 'Équipe : +8% critique', m: { crit: 0.08 } },
    MAGE: { n: 'Chef Mage', d: 'Équipe : +10% ATK', m: { atk: 0.1 } },
    BERSERKER: { n: 'Chef Berserker', d: 'Équipe : +8% VIT, +5% ATK', m: { spd: 0.08, atk: 0.05 } },
    SOIGNEUR: { n: 'Chef Soigneur', d: 'Équipe : régén. 2%, soins +15%', m: { heal: 0.15 }, f: { regen: 0.02 } },
    BARDE: { n: 'Chef Barde', d: 'Équipe : +15 de jauge de Raideur au départ', f: { startEnergy: 4 } },
  };
  G.synergies = function (sids) {
    const out = [];
    const sps = sids.map(s => G.SPECIES[s]).filter(Boolean);
    if (!sps.length) return out;
    const fc = {}, tc = {}, cc = {};
    sps.forEach(s => { fc[s.f] = (fc[s.f] || 0) + 1; tc[s.t] = (tc[s.t] || 0) + 1; cc[s.c] = (cc[s.c] || 0) + 1; });
    for (const f in fc) if (fc[f] >= 2) {
      const F = G.FACTIONS[f], k = fc[f] >= 4 ? 2 : fc[f] >= 3 ? 1.2 : 0.5;
      const m = {}; for (const x in F.bonus) m[x] = F.bonus[x] * k;
      out.push({ cat: 'Faction', ico: F.ico, n: `${F.n} (${fc[f]})`, d: Object.entries(m).map(([a, v]) => `+${Math.round(v * 100)}% ${G.statName(a)}`).join(', '), m });
    }
    for (const t in tc) if (tc[t] >= 3) out.push({ cat: 'Élément', ico: G.TYPES[t].ico, n: 'Monotype ' + G.TYPES[t].n + (tc[t] >= 4 ? ' ★' : ''), d: tc[t] >= 4 ? '+25% ATK' : '+15% ATK', m: { atk: tc[t] >= 4 ? 0.25 : 0.15 } });
    if (Object.keys(tc).length >= 4) out.push({ cat: 'Élément', ico: '<x-i class=ic-sparkle></x-i>', n: 'Arc-en-Zob', d: '4 éléments différents : +8% partout', m: { hp: 0.08, atk: 0.08, def: 0.08, spd: 0.04 } });
    if (tc.CHAUD && tc.FROID) out.push({ cat: 'Élément', ico: '<x-i class=ic-fire></x-i>', n: 'Thermostat', d: 'Feu + Eau : combos de statuts +25 %', f: { comboBoost: 0.25 } });
    if (tc.POILU && tc.GLUANT) out.push({ cat: 'Élément', ico: '<x-i class=ic-drop></x-i>', n: 'Éponge Velue', d: 'Bois + Terre : +10% PV, immunité au Poison', m: { hp: 0.1 }, f: { poisonImm: 1 } });
    if (sps.length >= 3 && Object.keys(cc).length === sps.length) out.push({ cat: 'Classe', ico: '<x-i class=ic-scales></x-i>', n: 'Équipe Équilibrée', d: '+7% PV, ATK, DÉF', m: { hp: 0.07, atk: 0.07, def: 0.07 } });
    if (cc.TANK && cc.SOIGNEUR) out.push({ cat: 'Classe', ico: '<x-i class=ic-people></x-i>', n: 'Duo Couillu', d: 'Gardien + Soigneur : +10% DÉF', m: { def: 0.1 } });
    if ((cc.ASSASSIN || 0) >= 2) out.push({ cat: 'Classe', ico: '<x-i class=ic-dagger></x-i>', n: 'Gang des Pointus', d: '2 Assassins : +10% critique', m: { crit: 0.1 } });
    if (cc.BARDE && cc.BERSERKER) out.push({ cat: 'Classe', ico: '<x-i class=ic-music></x-i>', n: "Rock'n'Rage", d: 'Barde + Berserker : +8% ATK, +5% VIT', m: { atk: 0.08, spd: 0.05 } });
    if ((cc.MAGE || 0) >= 2) out.push({ cat: 'Classe', ico: '<x-i class=ic-hat></x-i>', n: 'Club des Capuches', d: '2 Mages : +12% ATK', m: { atk: 0.12 } });
    if ((cc.SOIGNEUR || 0) >= 2) out.push({ cat: 'Classe', ico: '<x-i class=ic-heal></x-i>', n: 'Clinique du Zob', d: '2 Soigneurs : +20% soins', m: { heal: 0.2 } });
    G.DUOS.forEach(D => { if (D.a.every(x => sids.includes(x))) out.push({ cat: 'Duo', ico: D.ico, n: D.n, d: D.d, m: D.m || {}, f: D.f }); });
    const lead = G.SPECIES[sids[0]]; if (lead && G.LEADER[lead.c]) { const L = G.LEADER[lead.c]; out.push({ cat: 'Chef', ico: '<x-i class=ic-crown></x-i>', n: L.n + ' (' + lead.n + ')', d: L.d, m: L.m || {}, f: L.f }); }
    return out;
  };

  /* ================== COMBOS DE COMPÉTENCES ================== */
  G.SKILL_COMBOS = [
    { n: 'Concert Destructeur', ico: '<x-i class=ic-music></x-i>', d: 'Hymne / Solo d\'un Barde, puis une attaque d\'un allié : dégâts x1.3', a: ['chant', 'solo', 'ult_BARDE'], ok: (sk) => !!sk.p, mul: 1.3 },
    { n: 'Coup en Traître', ico: '<x-i class=ic-dagger></x-i>', d: 'Provocation / Mur d\'un Gardien, puis un Assassin : +40% critique et x1.2', a: ['provoc', 'mur', 'ult_TANK'], ok: (sk, u) => u.cls === 'ASSASSIN' && !!sk.p, mul: 1.2, crit: 0.4 },
    { n: 'Choc Thermique Total', ico: '<x-i class=ic-fire></x-i>', d: 'Douche Glaciale, puis une attaque de Feu : x1,5', a: ['glace'], ok: (sk, u) => (sk.el || u.type) === 'CHAUD' && !!sk.p, mul: 1.5 },
    { n: 'Adrénaline', ico: '<x-i class=ic-heal></x-i>', d: 'Un soin, puis un Berserker : x1.25 et 30% de vol de vie', a: ['soin', 'soinzone', 'purge', 'tisane', 'resu', 'ult_SOIGNEUR'], ok: (sk, u) => u.cls === 'BERSERKER' && !!sk.p, mul: 1.25, ls: 0.3 },
    { n: 'Coup de Grâce', ico: '<x-i class=ic-skull></x-i>', d: 'Hypnose / Berceuse, puis Coup du Lapin / Kamikaze / Frappe de l\'Ombre : x1.6', a: ['hypnose', 'berceuse'], ok: (sk) => ['executer', 'kamikaze', 'ombre'].includes(sk.id), mul: 1.6 },
  ];
  G.skillCombo = function (last, sk, u) {
    if (!last) return null;
    return G.SKILL_COMBOS.find(c => c.a.includes(last) && c.ok(sk, u)) || null;
  };

  /* ================== NOUVEAUX BOSS DU JOUR (mécaniques d'adaptation) ================== */
  const NEW_DB = [
    { id: 'blinde', n: 'Le Zob Blindé-Élémentaire', t: 'GLUANT', mech: 'resist', md: 'Ne subit que 35% des dégâts, SAUF des attaques super efficaces. Aligne des créatures Poilues !', loot: 'armurezob',
      lk: { h: 75, s: 30, l: 50, w: 1.5, eyes: 'visor', mouth: 'flat', hat: 'helmet', wpn: 'shield', ex: ['cyber'], acc: 'belt' }, sk: ['coupgland', 'coupdeboule', 'gluant'], intro: 'Mon armure résiste à tout. Enfin, presque tout. Mais tu ne sais pas quoi. Hahaha.' },
    { id: 'titan', n: 'Le Titan Lent', t: 'POILU', mech: 'armor', md: 'Réduit 75% des dégâts tant qu\'il n\'est pas en Débandade. Amène des Bardes et des debuffs !', loot: 'gantstitan',
      lk: { h: 30, s: 25, l: 35, w: 1.6, len: 1.3, bs: 1.5, eyes: 'sleepy', mouth: 'beard', hat: 'none', wpn: 'hammer', hair: 3, pat: 'scales' }, sk: ['claque', 'slam', 'coupdeboule'], intro: 'Je... suis... très... lent. Mais... très... très... dur.' },
    { id: 'gourou', n: 'Le Gourou Anti-Pommade', t: 'COSMIQUE', mech: 'antiheal', md: 'Tous tes soins sont réduits de 70%. Mise sur le burst et les boucliers !', loot: 'encens',
      lk: { h: 290, s: 50, l: 55, w: 1.3, eyes: 'spiral', mouth: 'smug', hat: 'prepuce', wpn: 'book', ex: ['aura', 'stars'], acc: 'necklace' }, sk: ['etincelle', 'hypnose', 'laser'], intro: 'La pommade est une illusion. Seule la douleur est réelle. Namasté.' },
    { id: 'presse', n: 'La Reine Pressée', t: 'FROID', mech: 'haste', md: 'Rejoue presque immédiatement après chaque action, SAUF si elle est Rétrécie (Douche Glaciale, Jet Gluant).', loot: 'sablierrein',
      lk: { h: 190, s: 70, l: 70, w: 1.2, len: 1.2, eyes: 'anime', mouth: 'kiss', hat: 'crown', wpn: 'wand', ex: ['speed', 'cape'], acc: 'necklace' }, sk: ['pichenette', 'glace', 'triplestab'], intro: 'Vite vite vite ! J\'ai un rendez-vous dans 3 tours !' },
    { id: 'miroir', n: 'Le Miroir Velu', t: 'CHAUD', mech: 'mirror', md: 'Renvoie 50% des statuts négatifs à leur lanceur et 20% des dégâts. Frappe fort, sans debuffs !', loot: 'miroirpoche',
      lk: { h: 200, s: 15, l: 85, w: 1.3, eyes: 'star', mouth: 'grin', hat: 'none', wpn: 'shield', ex: ['aura', 'stars'], hair: 2, pat: 'stars' }, sk: ['claque', 'epines', 'boule'], intro: 'Miroir, mon beau miroir... qui est le plus beau ? MOI. Et tes attaques ? À TOI.' },
  ];
  Object.assign(G.ITEMS, {
    armurezob:   { n: 'Armure Élémentaire', r: 'L', ico: '<x-i class=ic-shield></x-i>', d: 'Absorbe un peu de tout.', m: { def: 0.25, hp: 0.15 }, ex: 1, slot: 'corps' },
    gantstitan:  { n: 'Gants du Titan', r: 'L', ico: '<x-i class=ic-atkup></x-i>', d: 'Lourds. Très lourds.', m: { atk: 0.2 }, f: { stunOnHit: 0.1 }, ex: 1, slot: 'charme' },
    encens:      { n: 'Encens du Gourou', r: 'L', ico: '<x-i class=ic-fire></x-i>', d: 'Sent le patchouli et la victoire.', f: { regen: 0.04, startEnergy: 15 }, ex: 1, slot: 'cou' },
    sablierrein: { n: 'Sablier de la Reine', r: 'L', ico: '<x-i class=ic-hourglass></x-i>', d: 'Le temps, c\'est de la raideur.', m: { spd: 0.15 }, f: { first: 0.3 }, ex: 1, slot: 'charme' },
    miroirpoche: { n: 'Miroir de Poche', r: 'L', ico: '<x-i class=ic-counter></x-i>', d: 'Pour admirer son reflet entre deux coups.', f: { reflect: 0.2, dodge: 0.08 }, ex: 1, slot: 'cou' },
  });
  NEW_DB.forEach(b => {
    G.DAILY_BOSSES.push(b);
    G.BOSSES['db_' + b.id] = { n: b.n, c: 'BERSERKER', t: b.t, hpM: 1, atkM: 0.95, daily: 1, mech: b.mech, lk: b.lk, sk: b.sk, intro: b.intro, phase: 'Tu as trouvé la faille... grrr.', phase3: 'PLUS DE QUARTIER !', death: 'Bien vu. Tu t\'es adapté. Respect.' };
    G.ITEM_SRC[b.loot] = 'Boss du jour : ' + b.n;
  });
  const _mech = G.dailyMech;
  G.dailyMech = async function (u, api) {
    if (u.mech === 'haste') { u.mturn = (u.mturn || 0) + 1; if (!u.st.gele && !u.st.mou) { u.gauge += 650; if (u.mturn === 1) api.log('<x-i class=ic-fast></x-i> <b>La Reine Pressée</b> rejoue sans cesse ! Rétrécis-la pour la ralentir !'); } else api.floatOn(u, '<x-i class=ic-snow></x-i> RALENTIE'); return; }
    if (['resist', 'armor', 'antiheal', 'mirror'].includes(u.mech)) {
      u.mturn = (u.mturn || 0) + 1;
      if (u.mturn === 1) api.log({ resist: '<x-i class=ic-shield></x-i> Seuls les coups <b>super efficaces</b> passent son armure !', armor: '<x-i class=ic-ore></x-i> Applique-lui <b>Débandade</b> pour percer sa carapace !', antiheal: '<x-i class=ic-no></x-i> Tes soins sont réduits de 70% !', mirror: '<x-i class=ic-counter></x-i> Ses reflets renvoient tes statuts négatifs !' }[u.mech]);
      if (u.mech === 'mirror') u.f.reflect = 0.2;
      return;
    }
    return _mech(u, api);
  };

  /* ================== DONJONS : DIFFICULTÉS ================== */
  G.DUNG_DIFF = [
    { n: 'Normal', keys: 1, lv: 0, k: 1, rar: 0.2 },
    { n: 'Héroïque', keys: 2, lv: 5, k: 2.2, rar: 0.9 },
    { n: 'Légendaire', keys: 3, lv: 12, k: 4, rar: 1.8, excl: 1 },
  ];

  /* ================== SALLES RARES (expédition) ================== */
  G.RARE_ROOMS = {
    library: async (nd) => {
      const run = G.RUN;
      const i = await G.choose('<x-i class=ic-book></x-i> La Bibliothèque Interdite', `<div class="event"><div class="chest"><x-i class=ic-book></x-i></div><p class="ev-d">Des milliers de grimoires sur l'art du zob. Un vieux bibliothécaire chuchote : « Chut. Choisis UN livre. »</p></div>`, ['<x-i class=ic-book></x-i> « Réapprendre ses talents » (réinitialiser les talents d\'un zob, gratuit)', '<x-i class=ic-book></x-i> « Le Zob pour les Nuls » (+beaucoup d\'XP pour l\'équipe)', '<x-i class=ic-book></x-i> « Théorie des Synergies » (+6% stats à toute l\'équipe pour la run)']);
      if (i === 0) {
        const sid = await G.choose('Quel zob ?', `<div class="pgrid sm">${run.party.map(p => G.petCard(p.sid)).join('')}</div>`, [], (box, close) => G.$$('.pcard', box).forEach(c => c.onclick = () => close(c.dataset.sid)));
        if (sid && G.S.coll[sid]) { G.S.coll[sid].perks = []; G.S.coll[sid].reroll = (G.S.coll[sid].reroll || 0) + 1; await G.perkPrompt(sid); }
      } else if (i === 1) { run.party.forEach(p => G.gainXp(p.sid, 150 + run.floor * 120)); G.toast('<x-i class=ic-book></x-i> Vous avez tout compris. Enfin, presque.'); for (const p of run.party) await G.perkPrompt(p.sid); }
      else { run.party.forEach(p => { ['hp', 'atk', 'def'].forEach(k => { p.mods[k] = (p.mods[k] || 0) + 0.06; }); }); G.toast('<x-i class=ic-book></x-i> Synergie intellectuelle activée !'); }
    },
    tavern: async (nd) => {
      const run = G.RUN; const biome = run.floor - 1;
      const pool = G.SPECIES_LIST.filter(s => !s.secret && (s.b.includes(biome) || G.RARITY[s.r].ord >= 2));
      const pick = G.shuffle(pool).slice(0, 3);
      const i = await G.choose('<x-i class=ic-mug></x-i> Le Bar des Zobs', `<div class="event"><p class="ev-d">Trois zobs accoudés au comptoir te regardent. « Tu payes ta tournée et l'un de nous te suit. » (<x-i class=ic-coin></x-i> 40)</p><div class="starter-pick">${pick.map(s => `<div class="stp">${G.speciesSVG(s.id, 0)}<b style="color:${G.RARITY[s.r].col}">${esc(s.n)}</b><small>${G.RARITY[s.r].n}</small></div>`).join('')}</div></div>`, pick.map(s => s.n).concat(['Partir sans payer']));
      if (i >= 0 && i < 3) {
        if (run.gold < 40) { G.toast('Pas assez d\'or pour la tournée !'); return; }
        run.gold -= 40; const r = G.addCreature(pick[i].id, { lvl: Math.max(1, G.enemyLevel(run, 2) - 1) }); if (r.isNew) G.addToParty(pick[i].id); G.stat('recruits');
        await G.revealCreature(pick[i].id, r, 'Nouveau compagnon de bar !');
      }
    },
    well: async (nd) => {
      const run = G.RUN;
      let msg = 'Un puits qui brille. Une pancarte : « Jette une pièce. Fais un vœu. Pas de remboursement. »';
      for (let n = 0; n < 3; n++) {
        const i = await G.choose('<x-i class=ic-drop></x-i> Le Puits aux Souhaits', `<div class="event"><div class="chest"><x-i class=ic-drop></x-i></div><p class="ev-res">${msg}</p><div class="pill gold big"><x-i class=ic-coin></x-i> ${run.gold}</div></div>`, [run.gold >= 30 ? '<x-i class=ic-coin></x-i> Jeter 30 pièces' : '—', 'Partir']);
        if (i !== 0 || run.gold < 30) break;
        run.gold -= 30; const r = Math.random();
        if (r < 0.1) { const it = G.randomItemOfRarity('L'); G.giveItem(it); msg = `<x-i class=ic-sparkle></x-i> JACKPOT ! Un objet légendaire remonte du puits : ${G.ITEMS[it].ico} <b>${G.ITEMS[it].n}</b> !`; G.sfx('rare'); G.fx.confetti(90); }
        else if (r < 0.35) { const k = G.pick(Object.keys(G.RELICS).filter(x => !run.relics.includes(x))); if (k) run.relics.push(k); msg = `Une relique flotte à la surface : ${k ? G.RELICS[k].ico + ' <b>' + G.RELICS[k].n + '</b>' : 'rien'} !`; G.sfx('coin'); }
        else if (r < 0.6) { G.addRes({ dust: 30, cristal: 1 }); msg = 'Le puits recrache <x-i class=ic-sparkle></x-i> 30 Poussières de Slip et <x-i class=ic-crystal></x-i> 1 Cristal. Pas mal !'; }
        else msg = G.pick(['Plouf. Rien.', 'Une grenouille te regarde avec pitié.', 'Le puits rote. C\'est tout.']);
      }
    },
    cursed: async (nd) => {
      const run = G.RUN;
      const i = await G.choose('<x-i class=ic-skull></x-i> Le Trésor Maudit', `<div class="event"><div class="chest wobble"><x-i class=ic-chest></x-i></div><p class="ev-d">Un coffre couvert de toiles d'araignée. Une voix d'outre-tombe : « Prends l'or... et la MALÉDICTION qui va avec. »</p></div>`, ['<x-i class=ic-moneybag></x-i> Prendre le trésor (+or, objet épique+, mais -10% PV max pour la run)', '<x-i class=ic-person></x-i> Laisser le trésor']);
      if (i !== 0) return;
      const g = G.gainGold(120 + run.floor * 30); const it = G.rollItem(1.2); G.giveItem(it);
      run.party.forEach(p => { p.mods.hp = (p.mods.hp || 0) - 0.1; });
      G.sfx('rare'); await G.alert('<x-i class=ic-skull></x-i> Trésor pris !', `<p class="center big"><x-i class=ic-coin></x-i> +${g}</p>${G.itemRow(it)}<p class="center muted">La malédiction s'abat : -10% PV max pour toute l'équipe.</p>`);
    },
  };
  Object.assign(G.NODE, { library: { ico: '<x-i class=ic-book></x-i>', n: 'Bibliothèque' }, tavern: { ico: '<x-i class=ic-mug></x-i>', n: 'Bar des Zobs' }, well: { ico: '<x-i class=ic-drop></x-i>', n: 'Puits' }, cursed: { ico: '<x-i class=ic-skull></x-i>', n: 'Trésor Maudit' } });

  /* ================== ÉVÉNEMENTS À EMBRANCHEMENTS ================== */
  const R = () => G.RUN;
  const healAll = (pc) => R().party.forEach(p => { if (p.hpPct > 0) p.hpPct = Math.min(1, p.hpPct + pc); });
  const hurtAll = (pc) => R().party.forEach(p => { if (p.hpPct > 0) p.hpPct = Math.max(0.05, p.hpPct - pc); });
  const mod = (k, v) => R().party.forEach(p => { p.mods[k] = (p.mods[k] || 0) + v; });
  G.EVENTS.push(
    { t: 'Le Labyrinthe des Slips', sp: 'speleo', d: "Trois couloirs tapissés de slips. Une flèche indique « SORTIE », une autre « TRÉSOR », la dernière « NE PAS ENTRER ».",
      o: [
        { l: '<x-i class=ic-door></x-i> Sortie', f: () => { healAll(0.2); return 'Tu sors tranquillement. Un peu de repos (+20% PV).'; } },
        { l: '<x-i class=ic-moneybag></x-i> Trésor', f: () => ({ text: 'Le couloir se divise encore ! Un coffre en or... et un coffre en bois.', next: { t: 'Deux coffres', sp: 'mandrin', d: 'Lequel ouvrir ?', o: [
          { l: '<x-i class=ic-star></x-i> Coffre en or', f: () => { if (Math.random() < 0.5) { const g = G.gainGold(150); return `Rempli d'or ! +${g} <x-i class=ic-coin></x-i>`; } hurtAll(0.2); return 'C\'était un Mimic miniature ! Il mord tout le monde (-20% PV).'; } },
          { l: '<x-i class=ic-leaf></x-i> Coffre en bois', f: () => { const it = G.rollItem(0.8); G.giveItem(it); return `Modeste mais honnête : ${G.ITEMS[it].ico} <b>${G.ITEMS[it].n}</b>.`; } },
        ] } }) },
        { l: '<x-i class=ic-no></x-i> Ne pas entrer', f: () => ({ text: 'Évidemment, tu entres. Une créature dort au fond...', next: { t: 'La Chose Endormie', sp: 'teub', d: 'C\'est La Teub, géante, qui ronfle sur une pile de cristaux.', o: [
          { l: '<x-i class=ic-mask></x-i> Voler des cristaux', f: () => { if (Math.random() < 0.6) { G.addRes({ cristal: 3 }); return 'Tu repars avec <x-i class=ic-crystal></x-i> 3 Cristaux. Elle n\'a rien vu.'; } hurtAll(0.3); return 'Elle se réveille. Elle s\'assoit sur toi. -30% PV.'; } },
          { l: '<x-i class=ic-home></x-i> Faire la sieste avec elle', f: () => { healAll(1); return 'Meilleure sieste de ta vie. Équipe soignée à 100%.'; } },
        ] } }) },
      ] },
    { t: 'Le Procès du Siècle', sp: 'prepuce', d: "Tu es accusé d'avoir « marché sur le slip du Juge ». Le tribunal des zobs est réuni.",
      o: [
        { l: '<x-i class=ic-person></x-i> Plaider coupable', f: () => { R().gold = Math.max(0, R().gold - 30); return 'Amende de 30 <x-i class=ic-coin></x-i>. Le juge te pardonne en reniflant.'; } },
        { l: '<x-i class=ic-music></x-i> Se défendre soi-même', f: () => ({ text: 'Tu te lèves. Silence dans la salle. Quelle stratégie ?', next: { t: 'Plaidoirie', sp: 'tetedenoeud', d: 'Le jury attend.', o: [
          { l: '<x-i class=ic-mask></x-i> Pleurer', f: () => { if (Math.random() < 0.5) { mod('crit', 0.05); return 'Le jury fond en larmes. Acquitté ! Ta confiance monte (+5% critique).'; } R().gold = Math.max(0, R().gold - 60); return 'Personne n\'y croit. Amende doublée : -60 <x-i class=ic-coin></x-i>.'; } },
          { l: '<x-i class=ic-mask></x-i> Faire une blague', f: () => { const g = G.gainGold(80); return `Le juge rit tellement qu\'il t'offre ${g} <x-i class=ic-coin></x-i> de dédommagement.`; } },
          { l: '<x-i class=ic-scroll></x-i> Accuser le juge', f: () => ({ text: 'Retournement de situation !', next: { t: 'Le juge vacille', sp: 'zboub', d: 'Le juge transpire. Il propose un marché.', o: [
            { l: '<x-i class=ic-people></x-i> Accepter le marché', f: () => { const k = G.pick(Object.keys(G.RELICS).filter(x => !R().relics.includes(x))); if (k) R().relics.push(k); return `Il te donne en douce ${k ? G.RELICS[k].ico + ' <b>' + G.RELICS[k].n + '</b>' : 'rien'}. Affaire classée.`; } },
            { l: '<x-i class=ic-scales></x-i> Exiger la justice', f: () => { mod('atk', 0.06); mod('def', 0.06); return 'Le juge est destitué. Ton équipe se sent invincible (+6% ATK et DÉF).'; } },
          ] } }) },
        ] } }) },
      ] },
    { t: 'L\'Expérience du Savant Fou', sp: 'chibrator', d: "« BIP. Volontaire pour une expérience scientifique ? 3 fioles : rouge, bleue, verte. BIP. »",
      o: [
        { l: '<x-i class=ic-dotr></x-i> Rouge', f: () => { mod('atk', 0.12); mod('hp', -0.06); return 'Tes muscles gonflent (+12% ATK) mais tu fondes un peu (-6% PV max).'; } },
        { l: '<x-i class=ic-dotb></x-i> Bleue', f: () => { mod('def', 0.12); mod('spd', -0.05); return 'Ta peau durcit (+12% DÉF). Tu bouges comme un frigo (-5% VIT).'; } },
        { l: '<x-i class=ic-dotg></x-i> Verte', f: () => ({ text: 'Tu te sens bizarre... Une deuxième fiole apparaît, violette et fumante.', next: { t: 'La fiole violette', sp: 'chibrator', d: '« BIP. Combinaison expérimentale. 50% de génie, 50% de catastrophe. »', o: [
          { l: '<x-i class=ic-flask></x-i> La boire aussi', f: () => { if (Math.random() < 0.5) { mod('atk', 0.15); mod('def', 0.15); mod('spd', 0.08); return '<x-i class=ic-flask></x-i> MUTATION RÉUSSIE ! +15% ATK/DÉF, +8% VIT !'; } hurtAll(0.4); return '<x-i class=ic-burst></x-i> BOUM. -40% PV pour tout le monde. Le savant prend des notes.'; } },
          { l: '<x-i class=ic-no></x-i> Refuser poliment', f: () => { healAll(0.25); return 'La fiole verte seule était un tonique. +25% PV.'; } },
        ] } }) },
      ] },
    { t: 'Le Dragon de Poussière', sp: 'chibrosaure', d: "Un énorme tas de poussière bouge. C'est un dragon. Un dragon fait de poussière. Il éternue.",
      o: [
        { l: '<x-i class=ic-trash></x-i> Le balayer', f: () => { G.addRes({ dust: 40 }); return 'Tu récupères <x-i class=ic-sparkle></x-i> 40 Poussières de Slip. Le dragon disparaît, vexé.'; } },
        { l: '<x-i class=ic-person></x-i> Lui parler', f: () => ({ text: '« Atchoum. Personne ne me parle jamais. Tu veux... un trésor ou un conseil ? »', next: { t: 'Le Dragon de Poussière', sp: 'chibrosaure', d: 'Il attend ta réponse en reniflant.', o: [
          { l: '<x-i class=ic-gem></x-i> Un trésor', f: () => { G.S.gems += 30; return 'Il te crache <x-i class=ic-gem></x-i> 30 gemmes poussiéreuses. Merci ?'; } },
          { l: '<x-i class=ic-mask></x-i> Un conseil', f: () => { R().party.forEach(p => G.gainXp(p.sid, 200)); return '« Range ta chambre. » Profond. Toute l\'équipe gagne beaucoup d\'XP.'; } },
        ] } }) },
      ] },
  );
  // runEvent avec embranchements
  G.runEvent = async function () {
    const run = R();
    let ev = G.pick(G.EVENTS), depth = 0;
    G.stat('events'); run.stats.events++;
    while (ev && depth < 5) {
      const opts = ev.o.filter(o => !o.req || o.req());
      const i = await G.choose('<x-i class=ic-question></x-i> ' + ev.t, `<div class="event"><div class="ev-spr">${G.speciesSVG(ev.sp, 0)}</div><p class="ev-d">${ev.d}</p>${depth ? '<p class="muted center small">↳ Suite de l\'événement</p>' : ''}</div>`, opts.map(o => o.l));
      let res = await (opts[i] || opts[0]).f();
      const next = res && typeof res === 'object' ? res.next : null;
      const txt = res && typeof res === 'object' ? res.text : res;
      G.sfx('coin');
      await G.choose('<x-i class=ic-question></x-i> ' + ev.t, `<div class="event"><div class="ev-spr">${G.speciesSVG(ev.sp, 0)}</div><p class="ev-res">${txt}</p></div>`, [next ? 'Continuer ➜' : 'Continuer']);
      ev = next; depth++;
    }
    for (const p of run.party) await G.perkPrompt(p.sid);
  };

  /* ================== MIGRATION v4 ================== */
  const _mig = G.migrate;
  G.migrate = function () {
    _mig();
    G.S.res.dust = G.S.res.dust || 0;
    G.S.inv.forEach(it => G.rollInstance(it));
    G.S.v4 = 1;
  };

  /* ================== PERFORMANCE : cache des SVG ================== */
  const _cSVG = G.creatureSVG, CACHE = new Map(); let CU = 0;
  G.creatureSVG = function (lk, opt = {}) {
    const key = JSON.stringify(lk) + '|' + JSON.stringify(opt);
    let tpl = CACHE.get(key);
    if (!tpl) {
      const svg = _cSVG(lk, opt);
      const m = svg.match(/id="(c\d+)s"/); const uid = m ? m[1] : null;
      tpl = uid ? svg.replace(new RegExp('(id="|url\\(#)' + uid + '(?=[a-z])', 'g'), '$1__U__') : svg;
      if (CACHE.size > 600) CACHE.clear();
      CACHE.set(key, tpl);
    }
    return tpl.split('__U__').join('k' + (++CU));
  };
})(window.G);
