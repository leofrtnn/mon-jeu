/* =========================================================
   CHIBRE QUEST — Moteur de combat au tour par tour
   ========================================================= */
(function (G) {
  'use strict';
  let B = null; // état du combat courant

  const pct = (u) => u.hp / u.maxhp;
  const alive = (side) => B.units.filter(u => u.side === side && u.alive);
  const foes = (u) => alive(u.side === 'A' ? 'B' : 'A');
  const friends = (u) => alive(u.side);

  /* ================== LANCEMENT ================== */
  G.startBattle = function (opt) {
    return new Promise(resolve => {
      B = { units: [], kind: opt.kind || 'combat', biome: opt.biome || 0, resolve, turn: 0, over: false, kills: 0, waiting: null, log: [], energy: opt.energy || 0, combos: 0, bossDmg: 0, timeLimit: opt.timeLimit || 0, daily: !!opt.daily };
      G.BATTLE = B;
      opt.allies.forEach(u => B.units.push(u));
      opt.enemies.forEach(u => { B.units.push(u); G.markSeen(u.sid, u.stage); });
      buildScreen(opt);
      B.api = { applyStatus: (...a) => applyStatus(...a), hurt: (...a) => hurt(...a), heal: (...a) => heal(...a), summon: (...a) => summon(...a), log: (t) => log(t), banner: (...a) => banner(...a),
        allies: () => alive('A'), floatOn: (u, t) => G.floatText(...G.centerOf(u.el), t, 'status bad'), retype: (u) => { const T = G.TYPES[u.type]; const ti = u.el.querySelector('.u-type'); if (ti) { ti.style.background = T.col; ti.innerHTML = T.ico; } refresh(u); } };
      loop().catch(err => { console.error(err); finish(false); });
    });
  };

  function buildScreen(opt) {
    const run = G.RUN;
    const scr = G.h(`<div class="screen battle-screen">
      ${G.battleBG ? G.battleBG(B.biome) : G.biomeBG(B.biome)}
      <div class="b-top">
        <div class="b-title">${opt.title || ''}</div>
        <div class="timeline" id="timeline"></div>
        <div class="b-ctrl">
          <button class="btn-mini" id="bSpeed">${G.SPEEDS ? G.SPEEDS[G.speedMul] : 'x' + G.speedMul}</button>
          <button class="btn-mini" id="bJour">JOURNAL</button>
          <button class="btn-mini ${G.S.settings.auto ? 'on' : ''}" id="bAuto">AUTO</button>
        </div>
      </div>
      ${opt.enemies.some(e => e.isBoss) ? '<div class="boss-bar" id="bossBar"></div>' : ''}
      <div class="b-field">
        <div class="side side-B" id="sideB"></div>
        <div class="b-log" id="blog">${opt.kind === 'boss' ? '<x-i class=ic-warning></x-i> COMBAT DE BOSS' : opt.kind === 'elite' ? '<x-i class=ic-skull></x-i> Combat d\'élite' : 'Le combat commence !'}</div>
        <div class="side side-A" id="sideA"></div>
      </div>
      <div class="b-skills" id="bskills"><div class="b-hint">...</div></div>
      <div class="b-journal" id="bjwrap"><div class="bj-h"><b>JOURNAL DU COMBAT</b><button id="bjClose">✕</button></div><div class="bj-list" id="bjournal"></div></div>
    </div>`);
    G.setScreen(scr, 'zoom');
    B.units.forEach(u => addCard(u));
    G.$('#bSpeed').onclick = () => {
      const sp = [1, 2, 3]; const i = (sp.indexOf(G.speedMul) + 1) % sp.length;
      G.speedMul = sp[i]; G.S.settings.speed = G.speedMul; G.save();
      document.documentElement.style.setProperty('--spd', G.speedMul);
      G.$('#bSpeed').textContent = G.SPEEDS ? G.SPEEDS[G.speedMul] : 'x' + G.speedMul; G.sfx('click');
    };
    const jw = G.$('#bjwrap');
    G.$('#bJour').onclick = () => { jw.classList.toggle('open'); G.sfx('click'); const l = G.$('#bjournal'); l.scrollTop = l.scrollHeight; };
    G.$('#bjClose').onclick = () => jw.classList.remove('open');
    G.$('#bAuto').onclick = () => {
      G.S.settings.auto = G.S.settings.auto ? 0 : 1; G.save();
      G.$('#bAuto').classList.toggle('on', !!G.S.settings.auto); G.sfx('click');
      if (G.S.settings.auto && B.waiting) { const w = B.waiting; B.waiting = null; w(aiChoose(B.current)); }
    };
    document.documentElement.style.setProperty('--spd', G.speedMul);
  }

  function addCard(u, spawn) {
    const side = u.side === 'A' ? '#sideA' : '#sideB';
    const T = G.TYPES[u.type];
    const el = G.h(`<div class="unit ${u.side === 'B' ? 'foe' : 'ally'} ${u.isBoss ? 'boss' : ''} ${u.isElite ? 'elite' : ''} ${spawn ? 'spawn' : ''}" data-uid="${u.uid}">
      <div class="u-turn">▼</div>
      <div class="u-status"></div>
      <div class="u-charge"><x-i class=ic-warning></x-i> CHARGE</div>${G.roleOf(u.cls) === 'tank' ? '<div class="u-role" title="Tank : ciblé en priorité"><x-i class=ic-shield></x-i></div>' : ''}
      <div class="u-sprite"><div class="u-flip">${G.speciesSVG(u.sid, u.stage, { shiny: u.shiny, boss: u.isBoss, cos: u.side === 'A' ? u.cos : false, plain: u.side !== 'A', fight: true })}</div></div>
      <div class="u-info">
        <div class="u-name"><span class="u-type" style="background:${T.col}">${T.ico}</span><span class="u-lvl">${u.lvl}</span>${G.esc(u.name)}</div>
        <div class="hpbar"><div class="hpghost"></div><div class="hpfill"></div><div class="hpshield"></div><div class="hptext"></div></div><div class="gbar"><i></i></div>
      </div>
    </div>`);
    el.addEventListener('click', () => { if (el._long && Date.now() - el._long < 700) return; onUnitTap(u); });
    if (G.bindLongPress) G.bindLongPress(el, () => G.unitSheet(u));
    u.el = el;
    G.$(side).appendChild(el);
    refresh(u);
  }

  function refresh(u) {
    if (!u.el) return;
    const p = Math.max(0, u.hp / u.maxhp);
    const fill = u.el.querySelector('.hpfill'), ghost = u.el.querySelector('.hpghost');
    fill.style.width = (p * 100) + '%';
    fill.className = 'hpfill ' + (p < 0.25 ? 'low' : p < 0.5 ? 'mid' : '');
    setTimeout(() => { ghost.style.width = (p * 100) + '%'; }, 350 / G.speedMul);
    u.el.querySelector('.hpshield').style.width = Math.min(100, (u.shield / u.maxhp) * 100) + '%';
    { const ht = u.el.querySelector('.hptext'), hb = u.el.querySelector('.u-info'), hpN = Math.max(0, Math.ceil(u.hp)), full = `${hpN}/${u.maxhp}`, txt = full.length > 7 ? String(hpN) : full;
      ht.textContent = txt; ht.title = full; ht.classList.toggle('lng', txt.length > 5);
      if (u.shield > 0) hb.dataset.sh = '+' + Math.round(u.shield); else delete hb.dataset.sh; }
    const sts = Object.entries(u.st).map(([k, v]) => `<span class="st ${G.STATUS[k].bad ? 'bad' : 'good'}" title="${G.STATUS[k].n} : ${G.STATUS[k].d}">${G.STATUS[k].ico}${v.stacks > 1 ? '<i>' + v.stacks + '</i>' : ''}<b>${v.tu}</b></span>`).join('');
    u.el.querySelector('.u-status').innerHTML = sts;
    u.el.classList.toggle('dead', !u.alive);
    u.el.classList.toggle('charging', !!u.charging);
    if (u.isBoss) bossBar(u);
  }
  function bossBar(u) {
    const bb = G.$('#bossBar'); if (!bb) return;
    const p = Math.max(0, u.hp / u.maxhp);
    bb.innerHTML = `<div class="bb-name"><x-i class=ic-crown></x-i> ${G.esc(u.name)} <span>${u.noPhase ? 'Rage x' + (1 + G.DB6.rageK * (u.rage || 0)).toFixed(2).replace('.', ',') : 'Phase ' + (u.phase + 1) + '/3'}</span></div><div class="bb-bar"><i style="width:${p * 100}%"></i><b style="width:${Math.min(100, u.shield / u.maxhp * 100)}%"></b><s style="left:66%"></s><s style="left:33%"></s><em>${Math.max(0, Math.ceil(u.hp))} / ${u.maxhp}</em></div>${B.timeLimit || u.noPhase ? `<div class="bb-score"><x-i class=ic-burst></x-i> Dégâts : <b>${G.fmt(B.bossDmg)}</b> (${Math.min(100, Math.floor(B.bossDmg / u.maxhp * 100))}%) · ${B.timeLimit ? `<x-i class=ic-clock></x-i> ${B.bossTurns || 0}/${B.timeLimit}` : ''}</div>` : ''}`;
    bb.className = 'boss-bar ph' + u.phase;
  }
  function refreshAll() { B.units.forEach(refresh); }
  function log(t) { const el = G.$('#blog'); if (el) { el.innerHTML = t; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); } }
  function expr(u, e, ms) {
    if (!u.el) return; const s = u.el.querySelector('.u-sprite');
    s.classList.remove('expr-hurt', 'expr-happy'); if (e) s.classList.add('expr-' + e);
    if (ms) setTimeout(() => { if (u.alive) s.classList.remove('expr-' + e); }, ms);
  }
  function bubble(u, text, ms = 1600) {
    if (!u.el) return;
    const b = G.h(`<div class="bubble ${u.side === 'B' ? 'down' : ''}">${G.esc(text)}</div>`);
    u.el.appendChild(b); setTimeout(() => b.classList.add('out'), ms / Math.max(1, G.speedMul * 0.7)); setTimeout(() => b.remove(), ms / Math.max(1, G.speedMul * 0.7) + 400);
  }

  /* ================== BOUCLE ================== */
  async function loop() {
    await G.sleep(450);
    // Intro boss
    const boss = B.units.find(u => u.isBoss);
    if (boss) {
      G.sfx('boss'); G.shake(true);
      await bossIntro(boss);
      await G.dialog(boss.sid, G.BOSSES[boss.bossId].n, G.BOSSES[boss.bossId].intro, true);
    }
    if (!G.NO_ULT && !G.S.tuto.ult && B.units.some(u => u.side === 'A')) {
      G.S.tuto.ult = 1; G.save();
      await G.dialog('biroute', 'Biroute (astuce)', "NOUVEAU ! Chaque action remplit la JAUGE DE RAIDEUR <x-i class=ic-atkup></x-i>. Quand elle est pleine, lance l'ULTIME d'une de tes créatures ! Et essaie les COMBOS : frappe une cible Rétrécie avec du Brûlant pour un CHOC THERMIQUE ! <x-i class=ic-fire></x-i>");
    }
    if (!G.S.tuto.battle) {
      G.S.tuto.battle = 1; G.save();
      await G.dialog('kiki', 'Kiki (tuto)', "Touche une compétence en bas, puis touche un ennemi pour attaquer ! Les compétences spéciales ont une recharge. Regarde la frise en haut pour savoir qui joue ensuite. Et n'oublie pas : le type Glacé bat le Brûlant, le Brûlant bat le Poilu... Bonne chance ! <x-i class=ic-heal></x-i>");
    }
    // Effets de départ
    for (const u of B.units) {
      u.gauge = 1000 * (u.f.first || 0) + Math.random() * 60;
      if (u.f.startShield) u.shield += u.f.startShield * u.maxhp;
      if (u.side === 'A' && u.f.startEnergy) B.energy = Math.min(100, B.energy + u.f.startEnergy);
      if (u.mech === 'thorns') u.f.reflect = (u.f.reflect || 0) + 0.3;
      if (u.f.relentless) applyStatus(u, 'raide', 1, 1);
    }
    const run = G.RUN;
    if (run) {
      const sb = G.runBonus(run, 'startBurn') || (alive('A').some(a => a.f.stormStart) ? 2 : 0), sp = G.runBonus(run, 'startPoison');
      alive('B').forEach(e => { if (sb) applyStatus(e, 'brule', sb, 1); if (sp) applyStatus(e, 'irrite', 3, 1, sp); });
    }
    else if (alive('A').some(a => a.f.stormStart)) alive('B').forEach(e => applyStatus(e, 'brule', 2, 1));
    refreshAll();
    while (!B.over) {
      const u = nextActor();
      if (!u) break;
      await takeTurn(u);
      if (checkEnd()) break;
    }
  }

  function effSpd(u) { return u.spd * (u.st.gele ? 0.7 : 1) * (u.st.lent ? 0.7 : 1) * (u.st.rapide ? 1.3 : 1); }
  const debuffs = (t) => Object.keys(t.st).filter(k => G.STATUS[k] && G.STATUS[k].bad).length;
  // dégâts sur la durée calculés sur les dégâts infligés (référence : « burn / bleed for X % of the damage dealt »)
  function applyDot(t, id, total, turns, src) {
    if (!t.alive || total <= 0) return;
    applyStatus(t, id, turns, 1);
    const S = t.st[id]; if (!S) return;
    S.v = (S.v || 0) + total / turns; S.vsrc = 1; if (src) S.src = Math.max(S.src || 0, src.atk);
  }
  function nextActor() {
    const al = B.units.filter(u => u.alive);
    if (!al.length) return null;
    let best = null, bt = Infinity;
    for (const u of al) { const t = (1000 - u.gauge) / effSpd(u); if (t < bt) { bt = t; best = u; } }
    if (bt > 0) for (const u of al) u.gauge += bt * effSpd(u);
    best.gauge -= 1000;
    return best;
  }
  function predictOrder(n = 7) {
    const al = B.units.filter(u => u.alive).map(u => ({ u, g: u.gauge, s: effSpd(u) }));
    const out = [];
    for (let k = 0; k < n && al.length; k++) {
      let best = null, bt = Infinity;
      for (const a of al) { const t = (1000 - a.g) / a.s; if (t < bt) { bt = t; best = a; } }
      if (bt > 0) for (const a of al) a.g += bt * a.s;
      best.g -= 1000; out.push(best.u);
    }
    return out;
  }
  function renderTimeline(cur) {
    const tl = G.$('#timeline'); if (!tl) return;
    const order = [cur].concat(predictOrder(6));
    B.units.forEach(x => { const g = x.el && x.el.querySelector('.gbar i'); if (g) g.style.width = (x === cur ? 0 : Math.max(0, Math.min(100, x.gauge / 10))) + '%'; });
    tl.innerHTML = '<span class="tl-lbl">ORDRE</span>' + order.map((u, i) => `<div class="tl-item ${u.side === 'A' ? 'a' : 'b'} ${i === 0 ? 'now' : i === 1 ? 'next' : ''}">${i === 0 ? '<em>JOUE</em>' : i === 1 ? '<em>SUIVANT</em>' : ''}${G.speciesSVG(u.sid, u.stage, { shiny: u.shiny, boss: u.isBoss, cos: u.side === 'A' ? undefined : false, plain: u.side !== 'A', portrait: true })}</div>`).join('');
  }

  async function takeTurn(u) {
    if (!u.el || !document.body.contains(u.el)) { B.over = true; return; }
    B.current = u; B.turn++; u.acted = 1;
    G.$$('.unit.active').forEach(e => e.classList.remove('active'));
    u.el.classList.add('active');
    renderTimeline(u);
    if (G.jr) G.jr(`<b class="${u.side === 'A' ? 'ja' : 'jb'}">${G.esc(u.name)}</b> joue (tour ${B.turn}).`, 'turn');
    // recharges
    u.skills.forEach(s => { if (s.cdLeft > 0) s.cdLeft--; });
    // effets de début de tour
    const dots = [];
    if (u.f.cleanseTurn) { const k = Object.keys(u.st).find(x => G.STATUS[x] && G.STATUS[x].bad && !G.STATUS[x].perm); if (k) { delete u.st[k]; refresh(u); G.floatText(...G.centerOf(u.el), 'Affaiblissement retiré', 'status good'); if (G.jr) G.jr(`${G.esc(u.name)} retire ${G.STATUS[k].n} (passif).`, 'stg'); } }
    if (u.f.badVibes && foes(u).length) {
      u.vibes = (u.vibes || 0) + 1; const v = Math.max(1, Math.round(u.atk * u.f.badVibes * (1 + 0.25 * (u.vibes - 1))));
      if (G.jr) G.jr(`${G.esc(u.name)} : Mauvaises Ondes sur tous les ennemis.`, 'act');
      for (const t of foes(u)) hurt(t, t.isBoss ? Math.round(v * 0.6) : v, u, { dot: 'malaise' });
      await G.sleep(300); if (checkEnd()) return;
    }
    if (u.st.brule) dots.push(['brule', u.st.brule.v || u.maxhp * 0.07]);
    if (u.st.malaise) dots.push(['malaise', u.st.malaise.v || 0]);
    if (u.st.irrite) dots.push(['irrite', u.maxhp * 0.04 * u.st.irrite.stacks]);
    if (u.st.saigne) dots.push(['saigne', u.st.saigne.v || u.maxhp * 0.03 * u.st.saigne.stacks]);
    for (const [k, d0] of dots) {
      await G.sleep(160);
      let d = d0;
      // contre un boss, les effets en % des PV sont plafonnés par l'attaque de celui qui les a posés
      if (u.isBoss && !(u.st[k] && u.st[k].vsrc)) { const S0 = u.st[k] || {}, cf = { brule: 0.6, irrite: 0.25 * (S0.stacks || 1), saigne: 0.2 * (S0.stacks || 1) }[k]; d = S0.src ? Math.min(d * 0.3, S0.src * cf) : d * 0.3; }
      if (u.mech === 'armor' && !u.st.faible) d *= 0.25;
      if (u.mech === 'resist') d *= 0.35;
      hurt(u, Math.max(1, Math.round(d)), null, { dot: k });
      if (!u.alive) { await G.sleep(300); return; }
    }
    if (B.turn > 70 && !u.isBoss) {
      const k = 0.05 * Math.ceil((B.turn - 70) / 12);
      if (B.turn === 71 || (B.turn - 71) % 12 === 0) log('<x-i class=ic-mask></x-i> <b>LES CRAMPES ARRIVENT !</b> Le combat dure trop, tout le monde fatigue...');
      hurt(u, Math.max(1, Math.round(u.maxhp * k)), null, { dot: 'brule' });
      if (!u.alive) { await G.sleep(300); return; }
    }
    const rg = B.turn > 70 ? 0 : (u.st.regen ? 0.08 : 0) + (u.f.regen || 0);
    if (rg > 0 && u.hp < u.maxhp) { heal(u, u.maxhp * rg, null, true); await G.sleep(150); }
    if (checkEnd()) return;
    if (u.st.mou) {
      delete u.st.mou; refresh(u);
      log(`<x-i class=ic-stun></x-i> <b>${G.esc(u.name)}</b> est trop mou pour agir...`); if (G.jr) G.jr(`${G.esc(u.name)} est étourdi et passe son tour.`, 'st');
      G.floatText(...G.centerOf(u.el), 'TROP MOU', 'status');
      u.el.querySelector('.u-sprite').classList.add('droop');
      G.sfx('boing'); await G.sleep(800);
      u.el.querySelector('.u-sprite').classList.remove('droop');
      endTurn(u); return;
    }
    if (u.f.rampAtk) u.atk = Math.round(u.atk * (1 + u.f.rampAtk));
    if (u.mech) {
      await G.dailyMech(u, B.api);
      if (checkEnd()) return;
      if (B.timeLimit) {
        B.bossTurns = (B.bossTurns || 0) + 1;
        const tl = G.$('#bossBar'); if (tl) tl.dataset.turns = `Actions : ${B.bossTurns}/${B.timeLimit}`;
        if (B.bossTurns > B.timeLimit) { log('<x-i class=ic-clock></x-i> <b>TEMPS ÉCOULÉ !</b> Le boss s\'en va en ricanant.'); finish(false, true); return; }
      }
    }
    if (u.isBoss && u.chargeSk) {
      if (u.charging) {
        u.charging = false; refresh(u);
        await banner(`<x-i class=ic-burst></x-i> ${u.chargeSk.n} <x-i class=ic-burst></x-i>`, 'charge-go');
        await exec(u, u.chargeSk, null);
        u.chargeCd = u.phase >= 2 ? 2 : 3;
        endTurn(u); await G.sleep(220); return;
      }
      u.chargeCd--;
      if (u.chargeCd <= 0 && foes(u).length) {
        u.charging = true; u.chargeDmg = 0; refresh(u);
        G.sfx('boss');
        log(`<x-i class=ic-warning></x-i> <b>${G.esc(u.name)}</b> prépare <b class="skname">${G.esc(u.chargeSk.n)}</b> ! Interromps-le avec un <b>Étourdissement</b> ou en lui infligeant <b>20% de ses PV</b> !`);
        await banner(`<x-i class=ic-warning></x-i> ${G.esc(u.name)} PRÉPARE :<br><b>${G.esc(u.chargeSk.n)}</b><small>Étourdissement ou 20 % de ses PV pour l'interrompre !</small>`, 'charge-warn');
        endTurn(u); return;
      }
    }
    let choice;
    if (u.forceNext) { const fsk = u.forceNext; u.forceNext = null; await G.sleep(300); choice = { sk: fsk, target: (validTargets(u, fsk) || [])[0] ? G.targetPool(foes(u), fsk).slice().sort((a, b) => pct(a) - pct(b))[0] : null }; }
    else if (u.side === 'A' && !G.S.settings.auto) choice = await playerChoose(u);
    else { await G.sleep(u.side === 'B' ? 380 : 260); choice = aiChoose(u); }
    if (B.over) return;
    const bsk = G.$('#bskills'); if (bsk) bsk.classList.add('off');
    await exec(u, choice.sk, choice.target);
    while (B.ripples && B.ripples.length && !checkEnd()) { const r = B.ripples.shift(); if (r.alive) { if (G.jr) G.jr(`${G.esc(r.name)} : Coût Irrécupérable déclenche une Ondulation.`, 'act'); for (const t of foes(r)) strike(r, t, { p: 0.6 * r.f.sunkCost, t: 'ae', a: 'slam', n: 'Ondulation' }, G.TYPES[r.type].col); await G.sleep(350); } }
    endTurn(u);
    await G.sleep(220);
  }
  function endTurn(u) {
    for (const k in u.st) { if (G.STATUS[k] && G.STATUS[k].perm) continue; u.st[k].tu--; if (u.st[k].tu <= 0) { const S = u.st[k]; delete u.st[k];
      if (k === 'dime' && u.alive && S.v) { if (G.jr) G.jr(`La Dîme Écarlate frappe ${G.esc(u.name)}.`, 'act'); hurt(u, Math.round(S.v), null, { col: '#ff4f6a' }); B.units.filter(x => x.side === S.side && x.alive).forEach(x => heal(x, S.v * 0.35, null)); } } }
    refresh(u);
  }

  /* ================== CHOIX JOUEUR ================== */
  function validTargets(u, sk) {
    if (sk.t === 'e') return G.targetPool(foes(u), sk);
    if (sk.t === 'a') return friends(u);
    if (sk.t === 'dead') return B.units.filter(x => x.side === u.side);
    return null;
  }
  function playerChoose(u) {
    return new Promise(res => {
      B.waiting = res;
      let sel = u.skills.find(k => !k.ddUsed && !(k.cdLeft > 0)) || u.skills[0];
      const box = G.$('#bskills'); box.classList.remove('off');
      const draw = () => {
        const ultSk = u.skills.find(s => s.ult), full = B.energy >= 100;
        const nfx = (k) => (k.st ? k.st.length : 0) + (k.sst ? k.sst.length : 0) + (k.allySt ? k.allySt.length : 0);
        const ico = (k, i) => k.heal ? 'regen' : k.sh ? 'shield' : k.t === 'ae' ? 'burst' : k.st && !k.p ? 'sparkle' : i === 0 ? 'atkup' : 'bolt';
        const fxn = nfx(sel);
        box.innerHTML = `<div class="b-who v7"><span class="b-actor">${G.esc(u.name)} · ${G.CLASSES[u.cls].n}</span><b class="b-skn">${G.esc(sel.n)}</b>
            <span class="b-meta">${sel.p ? `<em class="m-dmg">Dégâts : ${Math.round(sel.p * (sel.pw || 1) * 100)}</em>` : sel.heal ? `<em class="m-heal">Soin : ${Math.round(sel.heal * (sel.pw || 1) * 100)}</em>` : ''}${sel.cd ? `<em class="m-cd">Recharge : ${sel.cd}</em>` : ''}${fxn ? `<em class="m-fx">Effets : ${fxn}</em>` : ''}</span>
            <span class="b-desc">${G.esc(sel.d)}${sel.pt ? ' Peut contourner le tank.' : ''}</span></div>
          <div class="sk-row v7">${u.skills.filter(k => !k.ult).map((k, i) => `<button class="skill ${k === sel ? 'sel' : ''} ${k.cdLeft > 0 || k.ddUsed ? 'cd' : ''} ${i === 0 ? 'basic' : ''}" data-i="${i}" ${k.cdLeft > 0 || k.ddUsed ? 'disabled' : ''} style="--c:${G.TYPES[k.el || u.type].col}"><span class="sk-ico"><x-i class=ic-${ico(k, i)}></x-i></span><span class="sk-n">${G.esc(k.n)}</span>${k.cdLeft > 0 ? `<span class="sk-cd">${k.cdLeft}</span>` : ''}</button>`).join('')}</div>
          <p class="b-tip">${validTargets(u, sel) ? 'Touche une compétence, puis la cible.' : 'Touche à nouveau la compétence pour la lancer.'}</p>`;
        G.$$('.skill, .ult-btn', box).forEach(b => b.onclick = (ev) => {
          ev.stopPropagation();
          const s = u.skills[+b.dataset.i]; if (s.cdLeft > 0 || s.ddUsed) return;
          if (s.ult && B.energy < 100) return;
          G.sfx('click');
          const vt = validTargets(u, s);
          if (!vt) { if (s === sel) { done(s, null); return; } sel = s; draw(); return; }
          if (s === sel && vt.length === 1) { done(s, vt[0]); return; }
          sel = s; draw(); highlight();
          if (vt.length === 1 && s.t !== 'dead') done(s, vt[0]);
        });
        highlight();
      };
      const highlight = () => {
        G.$$('.unit').forEach(e => e.classList.remove('targetable'));
        G.$$('.eff').forEach(e => e.remove());
        const vt = validTargets(u, sel);
        if (vt) vt.forEach(t => t.el.classList.add('targetable'));
        // indicateurs d'efficacité / combos
        if (sel.p) foes(u).forEach(t => {
          const el = sel.el || u.type; let tag = '';
          const tm = G.typeMult(el, t.type);
          if (tm > 1) tag = '<b class="up">▲ x' + String(tm).replace('.', ',') + '</b>';
          else if (tm < 1) tag = '<b class="down">▼ x' + String(tm).replace('.', ',') + '</b>';
          const cb = comboFor(el, t, false);
          if (cb) tag += `<b class="cb">${cb.ico} ${cb.n}</b>`;
          if (tag) t.el.appendChild(G.h(`<div class="eff">${tag}</div>`));
        });
      };
      const done = (s, t) => {
        G.$$('.unit').forEach(e => e.classList.remove('targetable'));
        G.$$('.eff').forEach(e => e.remove());
        B.waiting = null; B.onTap = null; res({ sk: s, target: t });
      };
      B.onTap = (t) => {
        const vt = validTargets(u, sel);
        if (vt && vt.includes(t)) { G.sfx('click'); done(sel, t); }
      };
      draw();
    });
  }
  function onUnitTap(t) { if (B && B.onTap) B.onTap(t); }

  /* ================== IA ================== */
  function aiChoose(u) {
    if (u.f.doubleDown) { const free = u.skills.filter(s => !s.ddUsed); const sk = G.pick(free.length ? free : u.skills); const pool = G.targetPool(foes(u), sk); return { sk, target: pool.slice().sort((a, b) => pct(a) - pct(b))[0] }; }
    const ultSk = u.skills.find(s => s.ult);
    if (ultSk && u.side === 'A' && B.energy >= 100) {
      let tgt = null;
      if (ultSk.t === 'e') { tgt = G.targetPool(foes(u), ultSk).slice().sort((a, b) => (b.isBoss ? 1 : 0) - (a.isBoss ? 1 : 0) || pct(a) - pct(b))[0]; }
      const deadN = B.units.filter(x => x.side === 'A' && !x.alive).length;
      if (!(ultSk.reviveAll && deadN === 0 && friends(u).every(x => pct(x) > 0.6))) return { sk: ultSk, target: tgt };
    }
    const avail = u.skills.filter(s => s.cdLeft <= 0 && !s.ult);
    const fr = friends(u), fo = foes(u);
    const dead = B.units.filter(x => x.side === u.side && !x.alive && !x.summoned);
    const hurtFr = fr.filter(x => pct(x) < 0.55).sort((a, b) => pct(a) - pct(b));
    const pickTarget = (sk) => {
      if (sk.t === 'e') {
        const pool = G.targetPool(fo, sk); if (pool.length === 1) return pool[0];
        if (Math.random() < 0.55) return pool.slice().sort((a, b) => pct(a) - pct(b))[0];
        // préfère l'avantage d'élément
        const adv = pool.filter(x => G.typeMult(sk.el || u.type, x.type) > 1);
        if (adv.length && Math.random() < 0.6) return G.pick(adv);
        return G.pick(pool);
      }
      if (sk.t === 'a') {
        if (sk.heal) return fr.slice().sort((a, b) => pct(a) - pct(b))[0];
        if (sk.gauge) return G.pick(fr.filter(x => x !== u).length ? fr.filter(x => x !== u) : fr);
        return fr.slice().sort((a, b) => pct(a) - pct(b))[0];
      }
      if (sk.t === 'dead') return dead.length ? dead[0] : fr.slice().sort((a, b) => pct(a) - pct(b))[0];
      return null;
    };
    // soins prioritaires
    if (u.altSkills) { const ask = u.skills[((u.mturn || 1) - 1) % u.skills.length]; return { sk: ask, target: pickTarget(ask) }; }
    const res = avail.find(s => s.revive) ; if (res && dead.length) return { sk: res, target: dead[0] };
    if (hurtFr.length) {
      const hz = avail.find(s => s.heal && s.t === 'aa'); if (hz && hurtFr.length >= 2) return { sk: hz, target: null };
      const hs = avail.find(s => s.heal && (s.t === 'a' || s.t === 'dead')); if (hs) return { sk: hs, target: hurtFr[0] };
    }
    let specials = avail.filter(s => s.cd && !(s.heal && !hurtFr.length) && !(s.revive && !dead.length) && !(s.summon && foes(u).length && alive(u.side).length >= 4));
    if (specials.some(s => s.ex)) { const low = fo.filter(x => pct(x) < 0.4); const ex = specials.find(s => s.ex); if (low.length) return { sk: ex, target: low[0] }; }
    // empêcher la charge d'un boss si possible
    const chargingBoss = fo.find(x => x.charging);
    if (chargingBoss) { const st = avail.find(s => s.st && s.st.some(e => e[0] === 'mou') && (s.t === 'e' || s.t === 'ae')); if (st && Math.random() < 0.8) return { sk: st, target: chargingBoss }; }
    let sk = (specials.length && Math.random() < 0.72) ? G.pick(specials) : u.skills[0];
    if (sk.cdLeft > 0) sk = u.skills[0];
    return { sk, target: pickTarget(sk) };
  }

  /* ================== EXÉCUTION ================== */
  async function exec(u, sk, target) {
    if (sk.ult) { B.energy = 0; G.stat('ults'); await ultCutscene(u, sk); }
    if (sk.cd) { sk.cdLeft = Math.max(1, sk.cd - (u.f.cdr || 0)); if (u.side === 'A') G.stat('skills'); }
    // Quitte ou Double (Rapture) : x1, x2, x4 puis le cycle repart ; chaque compétence une fois par cycle
    if (u.f.doubleDown && !sk.ult) { u.ddN = u.ddN || 0; B.ddMul = Math.pow(2, u.ddN); sk.ddUsed = 1; u.ddN++; if (u.ddN >= 3) { u.ddN = 0; u.skills.forEach(x => { x.ddUsed = 0; }); } G.floatText(...G.centerOf(u.el), 'x' + B.ddMul, 'combo'); } else B.ddMul = 1;
    // Non Merci (Denial) : la première attaque ennemie ne fait aucun dégât
    B.blockSide = null; if (sk.p) { const ot = u.side === 'A' ? 'B' : 'A'; B.firstBlock = B.firstBlock || {}; if (!B.firstBlock[ot] && B.units.some(x => x.side === ot && x.alive && x.f.firstBlock)) { B.firstBlock[ot] = 1; B.blockSide = ot; } }
    if (u.side === 'A' && !sk.ult) gainEnergy(sk.cd ? 13 : 8);
    {
      const tg = sk.t === 'e' ? (target && target.alive ? target : (validTargets(u, sk) || [])[0]) : (sk.t === 'a' || sk.t === 'dead') ? target : null;
      const who = sk.t === 'ae' ? 'tous les ennemis' : sk.t === 'aa' ? 'toute son équipe' : sk.t === 's' ? 'lui-même' : sk.t === 'r' ? 'des ennemis au hasard' : tg ? G.esc(tg.name) : '';
      log(`${u.side === 'A' ? '<x-i class=ic-dotg></x-i>' : '<x-i class=ic-dotr></x-i>'} <b>${G.esc(u.name)}</b> utilise <b class="skname">${G.esc(sk.n)}</b>${who ? ' sur <b>' + who + '</b>' : ''}`);
      if (G.jr) G.jr(`<b class="${u.side === 'A' ? 'ja' : 'jb'}">${G.esc(u.name)}</b> utilise <b class="skname">${G.esc(sk.n)}</b>${who ? ' → ' + who : ''}`, 'act');
      const aimed = sk.t === 'ae' ? foes(u) : sk.t === 'aa' ? friends(u) : tg ? [tg] : [];
      aimed.forEach(x => x.el && x.el.classList.add('aimed'));
      // panneau du bas : la compétence jouée reste affichée (aussi en automatique et pour l'ennemi)
      const bsk = G.$('#bskills');
      if (bsk) {
        const nfx = (sk.st ? sk.st.length : 0) + (sk.sst ? sk.sst.length : 0) + (sk.allySt ? sk.allySt.length : 0);
        bsk.classList.remove('off');
        bsk.innerHTML = `<div class="b-who v7 play ${u.side === 'A' ? 'pa' : 'pb'}"><span class="b-actor">${u.side === 'A' ? 'Ton équipe' : 'Adversaire'} · ${G.esc(u.name)}${who ? ' → ' + who : ''}</span><b class="b-skn">${G.esc(sk.n)}</b>
          <span class="b-meta">${sk.p ? `<em class="m-dmg">Dégâts : ${Math.round(sk.p * (sk.pw || 1) * 100)}</em>` : sk.heal ? `<em class="m-heal">Soin : ${Math.round(sk.heal * (sk.pw || 1) * 100)}</em>` : ''}${sk.cd ? `<em class="m-cd">Recharge : ${sk.cd}</em>` : ''}${nfx ? `<em class="m-fx">Effets : ${nfx}</em>` : ''}</span>
          <span class="b-desc">${G.esc(sk.d || '')}</span></div>`;
      }
      u.el.classList.add('acting');
      await G.sleep(420);
      setTimeout(() => { aimed.forEach(x => x.el && x.el.classList.remove('aimed')); if (u.el) u.el.classList.remove('acting'); }, 1400 / G.speedMul);
    }
    B.skMul = 1; B.skCrit = 0; B.skLs = 0;
    if (u.side === 'A' && sk.p && G.skillCombo) {
      const sc = G.skillCombo(B.lastAllySk, sk, u);
      if (sc) { B.skMul = sc.mul || 1; B.skCrit = sc.crit || 0; B.skLs = sc.ls || 0; G.stat('skillCombos'); gainEnergy(8); G.floatText(...G.centerOf(u.el), `${sc.ico} ${sc.n.toUpperCase()} !`, 'combo'); log(`${sc.ico} <b>COMBO : ${G.esc(sc.n)}</b> — ${G.esc(sc.d)}`); G.sfx('magic'); }
    }
    if (u.side === 'A') B.lastAllySk = sk.ult ? 'ult_' + u.cls : sk.id;
    if (Math.random() < (u.side === 'A' ? 0.22 : 0.18) || (u.isBoss && Math.random() < 0.4)) {
      const sp = G.SPECIES[u.sid]; if (sp && sp.q) bubble(u, G.pick(sp.q));
    }
    const anim = sk.a || G.CLASSES[u.cls].anim;
    const isDmg = !!sk.p;
    let targets = [];
    if (sk.t === 'e') targets = [target && target.alive ? target : (validTargets(u, sk)[0])].filter(Boolean);
    else if (sk.t === 'ae') targets = foes(u);
    else if (sk.t === 's') targets = [u];
    else if (sk.t === 'a') targets = [target && target.alive ? target : u];
    else if (sk.t === 'aa') targets = friends(u);
    else if (sk.t === 'dead') targets = [target || u];
    // Éclair (Higher Form Down Bad) : la première attaque du combat touche tous les ennemis
    if (u.f.zooming && !u.zoomed && sk.p && sk.t === 'e') { u.zoomed = 1; targets = foes(u); B.zoomK = 0.5; } else B.zoomK = 1;
    const el = sk.el || u.type, col = G.TYPES[el].col;
    if (G.fx13 && G.fx13.cast) await G.fx13.cast(u, sk, targets, col);   // V13 : mise en scène des compétences puissantes

    if (sk.t === 'r') {
      const hits = sk.hits || 3;
      await animStart(u, null, anim);
      for (let i = 0; i < hits; i++) {
        const f = foes(u); if (!f.length) break;
        const t = G.pick(f.filter(x => x.st.provoc).length ? f.filter(x => x.st.provoc) : f);
        if (sk.fx === 'meteor') await vfxMeteor(t, col); else if (anim === 'magic') await projectile(u, t, col); else await G.sleep(sk.ult ? 70 : 110);
        strike(u, t, sk, col); await G.sleep(150);
      }
      await animEnd(u, anim);
    } else if (isDmg) {
      const hits = sk.hits || 1;
      await animStart(u, targets.length === 1 ? targets[0] : null, anim);
      if (sk.fx === 'beam') await Promise.all(targets.map(t => vfxBeam(u, t, col)));
      else if (sk.fx === 'bolt') await Promise.all(targets.map(t => vfxBolt(t)));
      else if (sk.fx === 'bigbang') { await Promise.all(targets.map(t => projectile(u, t, col))); G.flash(col); G.shake(true); }
      else if (anim === 'magic') await Promise.all(targets.map(t => projectile(u, t, col)));
      const deb0 = new Map(targets.map(t => [t, debuffs(t)]));
      for (let h = 0; h < hits; h++) { for (const t of targets) { if (t.alive) strike(u, t, sk, col); } if (h < hits - 1) await G.sleep(260); }
      // coups supplémentaires : un par affaiblissement (Canon à Boue) ou un de plus sur les cibles affaiblies (Tourbillon Barbelé)
      if (sk.debHits) for (const t of targets) { const n = Math.min(4, debuffs(t)); for (let i = 0; i < n && t.alive; i++) { await G.sleep(220); strike(u, t, sk, col); } }
      if (sk.debExtra) { await G.sleep(240); for (const t of targets) if (t.alive && (deb0.get(t) || debuffs(t))) strike(u, t, sk, col); }
      // Tir Groupé (Dauntless) : chaque allié frappe la cible avec son attaque de base
      if (sk.team && targets[0]) for (const a of friends(u)) { if (a === u || !targets[0].alive) continue; await G.sleep(320); a.el.classList.add('acting'); const bsk = a.skills[0]; strike(a, targets[0], bsk, G.TYPES[a.type].col); setTimeout(() => a.el && a.el.classList.remove('acting'), 500); if (G.jr) G.jr(`${G.esc(a.name)} se joint à l'attaque.`, 'act'); }
      if (sk.healHit && u.alive) heal(u, u.maxhp * sk.healHit * targets.length, u);
      if (sk.tickAll) for (const t of targets) { if (!t.alive) continue; for (const k of ['brule', 'saigne', 'malaise']) if (t.st[k] && t.st[k].v) hurt(t, Math.round(t.st[k].v), u, { dot: k }); if (t.st.irrite) hurt(t, Math.round(Math.min(t.maxhp * 0.04 * t.st.irrite.stacks, u.atk * 1.5)), u, { dot: 'irrite' }); }
      if (sk.t === 'ae' && anim === 'slam') G.shake(false);
      await animEnd(u, anim);
    } else {
      await animStart(u, null, anim === 'heal' ? 'heal' : 'buff');
    }
    // effets non offensifs
    for (const t of targets) {
      if (sk.revive && !t.alive && t.side === u.side) {
        t.alive = true; t.hp = Math.round(t.maxhp * sk.revive); t.st = {}; t.gauge = 0;
        t.el.classList.remove('dead'); expr(t, 'happy', 1200);
        G.floatText(...G.centerOf(t.el), 'RÉSURRECTION !', 'heal big'); G.fx.burst(...G.centerOf(t.el), { color: ['#fff', '#7dffb2', '#ffe066'], n: 30, shape: 'star', up: 3 });
        if (G.jr) G.jr(`${G.esc(t.name)} revient au combat.`, 'heal'); G.sfx('heal'); continue;
      }
      if (!t.alive) continue;
      if (sk.heal && t.side === u.side) heal(t, sk.heal * u.atk * 1.3 * u.healM * sk.pw, u);
      if (sk.sh && t.side === u.side) { const v = sk.sh * u.maxhp * sk.pw; t.shield += v; if (G.jr) G.jr(`${G.esc(t.name)} reçoit un bouclier de <b class="jh">${Math.round(v)}</b>.`, 'heal'); G.floatText(...G.centerOf(t.el), '<x-i class=ic-bubble></x-i> +' + Math.round(v), 'shield'); G.fx.ring(...G.centerOf(t.el), '#8ee3ff'); G.sfx('shield'); }
      if (sk.cleanse) { for (const k in t.st) if (G.STATUS[k].bad) delete t.st[k]; }
      if (sk.gauge && t !== u) { t.gauge = 1000; G.floatText(...G.centerOf(t.el), '<x-i class=ic-bolt></x-i> REJOUE !', 'status'); }
      if (sk.st && (t.side === u.side || !isDmg)) sk.st.forEach(([id, tu, ch, stk]) => applyStatus(t, id, tu, ch, stk));
      refresh(t);
    }
    if (sk.reviveAll) B.units.filter(x => x.side === u.side && !x.alive && !x.summoned).forEach(t => {
      t.alive = true; t.hp = Math.round(t.maxhp * sk.reviveAll); t.st = {}; t.gauge = 0; t.el.classList.remove('dead'); expr(t, 'happy', 1200);
      G.floatText(...G.centerOf(t.el), 'RÉSURRECTION !', 'heal big'); G.fx.burst(...G.centerOf(t.el), { color: ['#fff', '#7dffb2', '#ffe066'], n: 30, shape: 'star', up: 3 });
      refresh(t);
    });
    if (sk.allySt && sk.t !== 'ae') friends(u).forEach(t => sk.allySt.forEach(([id, tu]) => applyStatus(t, id, tu, 1)));
    if (sk.allyGauge) friends(u).forEach(t => { if (t !== u) t.gauge = Math.min(999, t.gauge + sk.allyGauge); });
    if (sk.fx === 'fortress' || sk.fx === 'miracle') friends(u).forEach(t => vfxBoom(t, sk.fx === 'miracle' ? '#7dffb2' : '#8ee3ff', 1.2));
    if (sk.sst) sk.sst.forEach(([id, tu]) => applyStatus(u, id, tu, 1));
    if (sk.healLow) { const low = friends(u).sort((a, b) => pct(a) - pct(b))[0]; if (low) heal(low, sk.healLow * u.atk * 1.3 * u.healM * sk.pw, u); }
    if (sk.selfDmg && u.alive) { u.hp = Math.max(1, u.hp - u.maxhp * sk.selfDmg); G.floatText(...G.centerOf(u.el), '-' + Math.round(u.maxhp * sk.selfDmg), 'dmg small'); }
    if (sk.summon) await summon(u, sk.summon);
    // marques, retraits et prolongations d'effets
    if (sk.dime) { const tg = foes(u); const k = tg.length === 1 ? 2 : 1; tg.forEach(t => { applyStatus(t, 'dime', 2, 1); if (t.st.dime) Object.assign(t.st.dime, { v: (t.st.dime.v || 0) + u.atk * sk.dime * k * (sk.pw || 1), side: u.side }); }); }
    if (sk.strip) for (const t of targets) { if (!t.alive || t.side === u.side) continue; let n = sk.strip; for (const k of Object.keys(t.st)) if (n > 0 && G.STATUS[k] && !G.STATUS[k].bad) { delete t.st[k]; n--; } if (n > 0 && t.shield > 0) t.shield = 0; refresh(t); }
    if (sk.extend) for (const t of targets) { if (!t.alive) continue; for (const k in t.st) if (G.STATUS[k] && G.STATUS[k].bad && k !== 'mou') t.st[k].tu++; refresh(t); }
    if (sk.allySt && sk.t === 'ae') friends(u).forEach(t => sk.allySt.forEach(([id, tu]) => applyStatus(t, id, tu, 1)));
    // combos (Malice) et action supplémentaire
    if (sk.chain && G.SKILLS[sk.chain] && u.alive) u.forceNext = Object.assign({ id: sk.chain, cdLeft: 0, pw: sk.pw || 1 }, G.SKILLS[sk.chain]);
    if (sk.extra && u.alive) { u.gauge = 999; if (G.jr) G.jr(`${G.esc(u.name)} rejoue aussitôt.`, 'act'); }
    if (!isDmg && sk.t !== 'r') await animEnd(u, anim === 'heal' ? 'heal' : 'buff');
    refreshAll();
    await G.sleep(520);
  }

  async function animStart(u, t, anim) {
    const sp = u.el;
    if (anim === 'melee' || anim === 'dash' || anim === 'slam') {
      const [x1, y1] = G.centerOf(sp);
      let x2, y2;
      if (t) [x2, y2] = G.centerOf(t.el);
      else { const side = G.$(u.side === 'A' ? '#sideB' : '#sideA'); [x2, y2] = G.centerOf(side); }
      const k = anim === 'dash' ? 0.82 : 0.62;
      sp.style.setProperty('--tx', ((x2 - x1) * k) + 'px'); sp.style.setProperty('--ty', ((y2 - y1) * k) + 'px');
      sp.classList.add('a-' + anim); G.sfx('swoosh');
      await G.sleep(anim === 'slam' ? 330 : anim === 'dash' ? 170 : 230);
    } else if (anim === 'magic') {
      sp.classList.add('a-magic'); G.sfx('magic');
      G.fx.burst(...G.centerOf(sp), { color: G.TYPES[u.type].col, n: 12, speed: 3, shape: 'star', gravity: -0.05 });
      await G.sleep(260);
    } else {
      sp.classList.add('a-' + anim); G.sfx(anim === 'heal' ? 'heal' : 'buff');
      G.fx.burst(...G.centerOf(sp), { color: anim === 'heal' ? ['#7dffb2', '#fff'] : ['#ffe066', '#ff8ad8'], n: 16, speed: 3, shape: anim === 'heal' ? 'plus' : 'star', gravity: -0.08 });
      await G.sleep(300);
    }
  }
  async function animEnd(u, anim) {
    await G.sleep(anim === 'slam' ? 260 : 180);
    u.el.classList.remove('a-melee', 'a-dash', 'a-slam', 'a-magic', 'a-heal', 'a-buff');
  }
  function projectile(u, t, col) {
    const [x1, y1] = G.centerOf(u.el), [x2, y2] = G.centerOf(t.el);
    const p = G.h(`<div class="proj" style="left:${x1}px;top:${y1}px;--c:${col}"></div>`);
    G.$('#ftexts').appendChild(p);
    const a = p.animate([{ transform: 'translate(-50%,-50%) scale(.6)' }, { transform: `translate(calc(${x2 - x1}px - 50%), calc(${y2 - y1}px - 50%)) scale(1.3)` }], { duration: 260 / G.speedMul, easing: 'cubic-bezier(.5,0,.8,.6)' });
    return a.finished.then(() => p.remove()).catch(() => p.remove());
  }

  /* Calcul et application des dégâts */
  function strike(u, t, sk, col) {
    if (!t.alive) return;
    const dodge = Math.min(0.75, (t.st.esquive ? 0.5 : 0) + (t.f.dodge || 0));
    if (dodge > 0 && Math.random() < dodge) {
      G.floatText(...G.centerOf(t.el), 'ESQUIVÉ !', 'miss'); G.sfx('miss');
      t.el.classList.remove('dodge'); void t.el.offsetWidth; t.el.classList.add('dodge');
      return;
    }
    const aura = friends(u).reduce((a, x) => a + (x.f.auraAtk || 0), 0);
    if (B.blockSide && t.side === B.blockSide) { G.floatText(...G.centerOf(t.el), 'BLOQUÉ', 'status good'); if (G.jr) G.jr(`Non Merci : ${G.esc(t.name)} ne subit aucun dégât.`, 'stg'); return; }
    let atk = u.atk * (u.st.raide ? 1.35 : 1) * (u.st.gele ? 0.7 : 1) * (u.st.atkbas ? 0.7 : 1) * (1 + aura);
    if (sk.hpScale) atk = u.maxhp * sk.hpScale * (atk / Math.max(1, u.atk));
    if (sk.spdScale) atk *= 1 + effSpd(u) / 650;
    if (sk.stack !== undefined) atk *= 1 + 0.08 * (u.pounce || 0);
    if (u.f.rageLow && pct(u) < 0.5) atk *= 1 + u.f.rageLow;
    if (u.f.berserk) atk *= 1 + u.f.berserk * Math.floor((1 - pct(u)) * 10);
    if (sk.defScale) atk = u.atk * 0.45 + u.def * 0.85;
    const def = t.def * (t.st.faible ? 0.65 : 1) * (t.st.defup ? 1.4 : 1) * (1 - Math.min(0.8, (sk.pierce || 0) + (sk.debPierce || 0) * debuffs(t))) * (1 - Math.min(0.5, u.f.pen || 0));
    let dmg = (sk.p || 1) * (sk.pw || 1) * 1.75 * atk * atk / (atk + def);
    const el = sk.el || u.type; let tag = '';
    const tm = G.typeMult(el, t.type);
    if (tm > 1) { dmg *= tm; tag = 'super'; }
    else if (tm < 1) { dmg *= tm; tag = 'weak'; }
    let crit = Math.random() < (u.crit + (sk.critB || 0) + (u.side === 'A' ? B.skCrit || 0 : 0));
    if (crit) dmg *= 1.6 + (u.f.critDmg || 0);
    if (sk.ex && pct(t) < (sk.exAt || 0.4)) dmg *= sk.ex;
    if (sk.vsBig && (t.isBoss || G.roleOf(t.cls) === 'tank')) dmg *= sk.vsBig;
    if (sk.unstun && t.isBoss) dmg *= sk.unstun;
    if (sk.boomBust && (pct(t) > 0.8 || pct(t) < 0.2)) dmg *= sk.boomBust;
    if (sk.ambush && !t.acted) dmg *= sk.ambush;
    if (sk.maxHpDmg) dmg += t.maxhp * sk.maxHpDmg * (t.isBoss ? 0.15 : 1);
    if (B.ddMul && B.ddMul > 1 && u === B.current) dmg *= B.ddMul;
    if (B.zoomK && B.zoomK < 1 && u === B.current) dmg *= B.zoomK;
    if (t.st.brule) { const bb = friends(u).reduce((a, x) => Math.max(a, x.f.burnBonus || 0), 0) + (u.f.burnBonusSelf || 0); if (bb) dmg *= 1 + bb; }
    if (t.st.irrite && u.f.poisonBonus) dmg *= 1 + u.f.poisonBonus;
    if (sk.lowHp) dmg *= 1 + (1 - pct(u));
    if (u.side === 'A' && (t.isBoss || t.isElite)) dmg *= 1 + G.runBonus(G.RUN, 'bossDmg');
    if (u.f.dmgUp) dmg *= 1 + u.f.dmgUp;
    if (u.rage) dmg *= 1 + (sk.rageX ? G.DB6.rageKB : G.DB6.rageK) * u.rage;
    if (u.side === 'A' && B.skMul) dmg *= B.skMul;
    if (u.f.execBonus && pct(t) < 0.3) dmg *= 1 + u.f.execBonus;
    if (t.mech === 'resist' && tag !== 'super') dmg *= 0.35;
    if (t.mech === 'armor' && !t.st.faible) dmg *= 0.25;
    const cb = comboFor(el, t, crit);
    if (cb && u.f.comboBoost) dmg *= 1 + u.f.comboBoost;
    if (cb) {
      dmg *= cb.mul || 1; B.combos++; if (u.side === 'A') G.stat('combos');
      const [cx2, cy2] = G.centerOf(t.el); G.floatText(cx2, cy2 - 46, `${cb.ico} ${cb.n.toUpperCase()} !`, 'combo'); G.sfx('magic');
      if (cb.n === 'Choc Thermique') delete t.st.gele;
      if (cb.n === 'Vapeur') { delete t.st.brule; if (Math.random() < 0.6) setTimeout(() => applyStatus(t, 'mou', 1, 1), 0); }
      if (cb.n === 'Infection' && t.st.irrite) t.st.irrite.stacks = Math.min(6, t.st.irrite.stacks + 2);
      if (u.side === 'A') gainEnergy(6);
    }
    vfxHit(u, t, sk, crit, col);
    dmg *= 0.92 + Math.random() * 0.16;
    if (t.st.blinde) dmg *= 0.6;
    if (t.f.dmgRed) dmg *= 1 - Math.min(0.4, t.f.dmgRed);
    dmg = Math.max(1, Math.round(dmg));
    const hp0 = t.hp + t.shield;
    const dealt = hurt(t, dmg, u, { crit, tag, col });
    if (sk.stack) u.pounce = (u.pounce || 0) + 1;
    if (sk.dot && dealt > 0) applyDot(t, sk.dot[0], dealt * sk.dot[1], sk.dot[2], u);
    // Roulé-Boulé : les dégâts en trop touchent les autres ennemis
    if (sk.overkill && !t.alive && dmg > hp0) { const rest = foes(u); if (rest.length) { const share = Math.round((dmg - hp0) / rest.length); rest.forEach(x => hurt(x, Math.max(1, share), u, { col })); if (G.jr) G.jr(`Les dégâts en trop rebondissent sur les autres ennemis.`, 'act'); } }
    // Assaut Implacable (Rancor) : un gros coup ne se recharge pas
    if (u.f.relentless && sk.cd && dealt >= t.maxhp * (t.isBoss ? 0.1 : 0.5)) { sk.cdLeft = 0; applyStatus(u, 'raide', 1, 1); G.floatText(...G.centerOf(u.el), 'Implacable !', 'combo'); }
    // passifs « à chaque attaque »
    for (const k in u.f) if (k.startsWith('onHit_') && t.alive && Math.random() < u.f[k]) applyStatus(t, k.slice(6), 2, 1, k === 'onHit_irrite' ? 1 : 1);
    if (u.side === 'A') { G.stat('damage', dealt); if (crit) { G.stat('crits'); gainEnergy(5); } if (G.RUN) G.RUN.stats.damage += dealt; }
    // vol de vie
    const ls = (sk.ls || 0) + (u.f.lifesteal || 0) + (u.st.vampire ? 0.3 : 0) + (u.side === 'A' ? B.skLs || 0 : 0);
    if (u.f.teamLeech && u.alive) friends(u).forEach(a => heal(a, dealt * u.f.teamLeech, null, true));
    if (ls > 0 && u.alive) heal(u, dealt * ls, null, true);
    // riposte
    const rf = t.f.reflect || 0;
    if (rf > 0 && u.alive && u !== t) { const r = Math.max(1, Math.round(dealt * rf)); hurt(u, r, null, { reflect: true }); }
    // contre-attaque : le porteur riposte avec 60 % de son attaque quand il est visé par une attaque ciblée
    if (t.st.epine && t.alive && u.alive && u !== t && sk.t === 'e' && !B.inCounter) {
      B.inCounter = true; G.floatText(...G.centerOf(t.el), 'CONTRE-ATTAQUE', 'combo');
      strike(t, u, { p: 0.6, t: 'e', a: 'melee', n: 'Contre-attaque' }, G.TYPES[t.type].col); B.inCounter = false;
    }
    // statuts
    if (t.alive) {
      if (sk.st && t.side !== u.side) sk.st.forEach(([id, tu, ch, stk]) => { applyStatus(t, id, tu, ch, stk); if (t.st[id]) t.st[id].src = Math.max(t.st[id].src || 0, u.atk); });
      if (u.f.burnOnHit && Math.random() < u.f.burnOnHit) { applyStatus(t, 'brule', 2, 1); if (t.st.brule) t.st.brule.src = Math.max(t.st.brule.src || 0, u.atk); }
      if (u.f.stunOnHit && Math.random() < u.f.stunOnHit) applyStatus(t, 'mou', 1, 1);
    }
    if (u.f.echo && !B.inEcho && t.alive && u.alive && Math.random() < u.f.echo) {
      B.inEcho = true; G.floatText(...G.centerOf(u.el), '<x-i class=ic-counter></x-i> ÉCHO !', 'combo'); strike(u, t, sk, col); B.inEcho = false;
    }
  }

  function hurt(t, dmg, src, o = {}) {
    let rest = dmg;
    if (t.f.tempered && !o.dot && t.alive) { const cap = (t.hp0max || (t.hp0max = t.maxhp)) * 2; if (t.maxhp < cap) { const inc = Math.round(t.maxhp * t.f.tempered); t.maxhp += inc; t.hp += inc; } }
    if (t.shield > 0) { const a = Math.min(t.shield, rest); t.shield -= a; rest -= a; }
    t.hp -= rest;
    if (t.isBoss && t.side === 'B') B.bossDmg += Math.min(rest, rest + Math.min(0, t.hp));
    if (t.side === 'A' && !o.dot) gainEnergy(3);
    if (t.charging) { t.chargeDmg = (t.chargeDmg || 0) + rest; if (t.chargeDmg >= t.maxhp * 0.2) breakCharge(t, 'Trop de dégâts encaissés !'); }
    if (t.hp <= 0 && (t.f.tenace || 0) > t.tenaceUsed) { t.hp = 1; t.tenaceUsed++; G.floatText(...G.centerOf(t.el), 'INCREVABLE !', 'status'); }
    const [x, y] = G.centerOf(t.el);
    const cls = o.dot ? 'dot ' + o.dot : o.reflect ? 'dmg small' : (o.crit ? 'crit' : 'dmg') + (o.tag ? ' ' + o.tag : '');
    if (G.jr) G.jr(o.dot ? `${G.esc(t.name)} subit <b class="jd">${dmg}</b> dégâts (${(G.STATUS[o.dot] || { n: 'effet' }).n}).` : o.reflect ? `${G.esc(t.name)} subit <b class="jd">${dmg}</b> dégâts renvoyés.` : `${G.esc(t.name)} perd <b class="jd">${dmg}</b> PV${o.crit ? ' (coup critique)' : ''}${o.tag === 'super' ? ' — super efficace' : o.tag === 'weak' ? ' — peu efficace' : ''}. Reste ${Math.max(0, Math.ceil(t.hp))}/${t.maxhp}.`, 'dmg');
    G.floatText(x + (Math.random() - 0.5) * 30, y - 10, (o.crit ? '<x-i class=ic-burst></x-i>' : '') + dmg + (o.tag === 'super' ? '<small>SUPER EFFICACE</small>' : o.tag === 'weak' ? '<small>pas très efficace</small>' : ''), cls);
    if (!o.dot) {
      G.fx.burst(x, y, { color: [o.col || '#fff', '#fff'], n: o.crit ? 26 : 12, speed: o.crit ? 8 : 5, shape: o.crit ? 'star' : 'dot' });
      G.sfx(o.crit ? 'crit' : 'hit'); if (o.crit) { G.shake(true); G.vibrate(30); }
    }
    const spr = t.el.querySelector('.u-sprite');
    spr.classList.remove('hit'); void spr.offsetWidth; spr.classList.add('hit');
    if (G.fx13 && !o.dot) G.fx13.impact(t, src, o, dmg);
    expr(t, 'hurt', 600);
    if (t.isBoss && t.hp > 0 && !t.noPhase) { const np = pct(t) < 0.33 ? 2 : pct(t) < 0.66 ? 1 : 0; if (np > t.phase) { t.phase = np; B.phasePending = t; } }
    if (t.hp <= 0) die(t, src);
    refresh(t);
    if (B.phasePending && !B.phaseBusy) bossPhase();
    return dmg;
  }

  async function bossPhase() {
    const t = B.phasePending; B.phasePending = null; B.phaseBusy = true;
    if (!t.alive) { B.phaseBusy = false; return; }
    const BD = G.BOSSES[t.bossId];
    G.flash('#ff2e4d'); G.sfx('boss'); G.shake(true);
    t.skills.forEach(s => { s.cdLeft = 0; });
    if (t.phase === 1) {
      bubble(t, BD.phase, 2600);
      applyStatus(t, 'raide', 3, 1); t.shield += t.maxhp * 0.1;
      t.el.classList.add('enraged');
      log(`<x-i class=ic-mask></x-i> <b>${G.esc(t.name)}</b> entre en PHASE 2 !`);
    } else {
      bubble(t, BD.phase3 || BD.phase, 2800);
      t.spd = Math.round(t.spd * 1.2); t.shield += t.maxhp * 0.12;
      applyStatus(t, 'raide', 4, 1);
      t.el.classList.add('enraged', 'enraged2');
      t.chargeCd = Math.min(t.chargeCd, 1);
      log(`<x-i class=ic-skull></x-i> <b>${G.esc(t.name)}</b> passe en PHASE FINALE ! Vitesse +20% !`);
      if (BD.final) { setTimeout(() => { summon(t, 'morpion'); }, 300); }
    }
    G.$('#app').classList.add('phase-flash'); setTimeout(() => G.$('#app').classList.remove('phase-flash'), 900);
    refresh(t);
    B.phaseBusy = false;
  }

  function die(t, src) {
    if (t.f.phoenix && !t.phoenixUsed) {
      t.phoenixUsed = true; t.hp = Math.max(1, Math.round(t.maxhp * t.f.phoenix));
      G.floatText(...G.centerOf(t.el), '<x-i class=ic-fire></x-i> PHÉNIX !', 'heal big'); G.fx.burst(...G.centerOf(t.el), { color: ['#ff8a3d', '#ffe066', '#fff'], n: 40, shape: 'star', up: 4 }); G.sfx('rare');
      return;
    }
    const mal = t.st.malaise;
    t.hp = 0; t.alive = false; t.st = {}; t.shield = 0;
    if (mal && mal.v && mal.tu > 0) { const left = Math.round(mal.v * mal.tu); setTimeout(() => { if (B.over) return; B.units.filter(x => x.side === t.side && x.alive).forEach(x => hurt(x, x.isBoss ? Math.round(left * 0.4) : left, null, { dot: 'malaise' })); if (G.jr) G.jr('Le Malaise se propage à toute l\'équipe.', 'act'); checkEnd(); }, 200); }
    B.ripples = B.ripples || []; B.units.filter(x => x.alive && x.f.sunkCost && x !== t).forEach(x => B.ripples.push(x));
    t.el.classList.add('dead'); if (G.fx13) G.fx13.ko(t); expr(t, 'hurt'); if (G.jr) G.jr(`<b>${G.esc(t.name)}</b> est K.O. !`, 'ko');
    G.sfx('death');
    G.fx.burst(...G.centerOf(t.el), { color: ['#fff', '#ccc', G.TYPES[t.type].col], n: 24, speed: 4, gravity: 0.25 });
    if (t.side === 'B') { B.kills++; if (G.RUN) G.RUN.stats.kills++; gainEnergy(12); }
    t.charging = false;
    if (t.isBoss) bubble(t, G.BOSSES[t.bossId].death, 2400);
    B.units.filter(x => x.side === t.side && x.alive && x.f.vengeance).forEach(x => applyStatus(x, 'raide', 3, 1));
  }

  function heal(t, amt, src, silent) {
    if (!t.alive) return 0;
    if (B.units.some(x => x.alive && x.mech === 'antiheal' && x.side !== t.side)) amt *= 0.3;
    if (t.st.antisoin) amt *= 0.5;
    const v = Math.max(1, Math.round(Math.min(amt, t.maxhp - t.hp)));
    if (t.hp >= t.maxhp) return 0;
    t.hp = Math.min(t.maxhp, t.hp + v);
    if (t.side === 'A') G.stat('heals', v);
    const [x, y] = G.centerOf(t.el);
    G.floatText(x, y - 10, '+' + v, 'heal'); if (G.fx13 && !silent) G.fx13.healed(t, v); if (G.jr) G.jr(`${G.esc(t.name)} récupère <b class="jh">${v}</b> PV.`, 'heal');
    if (!silent) { G.fx.burst(x, y, { color: ['#7dffb2', '#fff'], n: 12, speed: 3, shape: 'plus', gravity: -0.1 }); }
    refresh(t);
    return v;
  }

  function applyStatus(t, id, tu, ch = 1, stacks = 1) {
    if (!t.alive) return;
    const S = G.STATUS[id];
    if (S.bad && t.isBoss && id === 'mou' && !t.charging) ch *= 0.4;
    if (Math.random() >= ch) return;
    if (S.bad && t.mech === 'mirror' && Math.random() < 0.5) {
      const tg = G.pick(alive(t.side === 'A' ? 'B' : 'A'));
      if (tg && tg.mech !== 'mirror') { G.floatText(...G.centerOf(t.el), '<x-i class=ic-counter></x-i> RENVOYÉ !', 'status bad'); applyStatus(tg, id, tu, 1, stacks); return; }
    }
    if (id === 'mou' && t.charging) { breakCharge(t, 'Étourdi !'); return; }
    if (id === 'irrite' && t.f.poisonImm) { G.floatText(...G.centerOf(t.el), 'IMMUNISÉ', 'status'); return; }
    const cur = t.st[id];
    if (cur) { cur.tu = Math.max(cur.tu, tu); if (S.stack) cur.stacks = Math.min(S.max || 6, cur.stacks + stacks); }
    else t.st[id] = { tu, stacks: S.stack ? stacks : 1 };
    const [x, y] = G.centerOf(t.el);
    G.floatText(x, y + 22, `${S.ico} ${S.n}`, 'status ' + (S.bad ? 'bad' : 'good')); if (G.jr) G.jr(`${G.esc(t.name)} : ${S.ico} ${S.n}${S.perm || tu > 20 ? '' : ` (${tu} tour${tu > 1 ? 's' : ''})`}.`, S.bad ? 'stb' : 'stg');
    refresh(t);
  }

  async function summon(u, sid) {
    if (alive(u.side).length >= 4) return;
    const m = G.makeEnemy(sid, Math.max(1, u.lvl - 2));
    m.summoned = true; m.name = 'Bébé ' + m.name; m.maxhp = Math.round(m.maxhp * 0.6); m.hp = m.maxhp; m.gauge = 0;
    B.units.push(m); addCard(m, true);
    G.sfx('boing'); G.fx.burst(...G.centerOf(m.el), { color: ['#b6ff6b', '#fff'], n: 20 });
    await G.sleep(300);
  }

  /* ================== JAUGE, COMBOS, CHARGES ================== */
  function gainEnergy(v) {
    if (!B || B.over || G.NO_ULT) return;
    const before = B.energy;
    B.energy = Math.min(100, B.energy + v);
    if (before < 100 && B.energy >= 100) { G.sfx('level'); log('<x-i class=ic-fire></x-i> <b>JAUGE DE RAIDEUR PLEINE !</b> Un ULTIME est disponible !'); }
    const ub = G.$('.ult-btn i'); if (ub) ub.style.width = B.energy + '%';
  }
  function comboFor(el, t, crit) {
    if (G.NO_COMBOS) return null;
    if (el === 'CHAUD' && t.st.gele) return Object.assign({ mul: 1.5 }, G.COMBOS[0]);
    if (el === 'FROID' && t.st.brule) return Object.assign({ mul: 1.3 }, G.COMBOS[1]);
    if (el === 'GLUANT' && t.st.irrite) return Object.assign({ mul: 1 }, G.COMBOS[3]);
    if (t.st.mou) return Object.assign({ mul: 1.25 }, G.COMBOS[2]);
    if (crit && t.st.faible) return Object.assign({ mul: 1.3 }, G.COMBOS[4]);
    return null;
  }
  function breakCharge(t, why) {
    if (!t.charging) return;
    t.charging = false; t.chargeCd = 3;
    G.floatText(...G.centerOf(t.el), '<x-i class=ic-heartbroken></x-i> CHARGE BRISÉE !', 'combo'); G.sfx('crit'); G.shake(true);
    log(`<x-i class=ic-heartbroken></x-i> <b>${G.esc(t.name)}</b> est interrompu ! (${why}) Il est sonné : Brise-armure !`);
    t.st.faible = { tu: 2, stacks: 1 };
    t.gauge -= 400;
    G.stat('breaks'); gainEnergy(20);
    refresh(t);
  }

  /* ================== EFFETS VISUELS ================== */
  function vfxLayer() { return G.$('#ftexts'); }
  function vfxHit(u, t, sk, crit, col) {
    const [x, y] = G.centerOf(t.el);
    const a = sk.a || G.CLASSES[u.cls].anim;
    if (a === 'melee' || a === 'dash') vfxSlash(x, y, crit ? '#fff3a0' : col, a === 'dash' ? -25 + Math.random() * 50 : 35, crit);
    if (a === 'slam' || sk.fx === 'shock') vfxRing(x, y + 30, col);
    if (a === 'magic' || sk.fx === 'boom') vfxBoomXY(x, y, col, crit ? 1.4 : 1);
    if (crit) { t.el.classList.add('crit-zoom'); setTimeout(() => t.el.classList.remove('crit-zoom'), 380); }
  }
  function vfxSlash(x, y, col, ang, big) {
    const el = G.h(`<div class="vfx-slash ${big ? 'big' : ''}" style="left:${x}px;top:${y}px;--a:${ang}deg;--c:${col}"><svg viewBox="0 0 100 100"><path d="M10 80 Q 45 20 95 10 Q 55 35 10 80 Z" fill="var(--c)"/><path d="M18 74 Q 48 28 88 16" stroke="#fff" stroke-width="3" fill="none"/></svg></div>`);
    vfxLayer().appendChild(el); setTimeout(() => el.remove(), 450);
  }
  function vfxRing(x, y, col) { const el = G.h(`<div class="vfx-ring" style="left:${x}px;top:${y}px;--c:${col}"></div>`); vfxLayer().appendChild(el); setTimeout(() => el.remove(), 600); }
  function vfxBoomXY(x, y, col, k = 1) { const el = G.h(`<div class="vfx-boom" style="left:${x}px;top:${y}px;--c:${col};--k:${k}"></div>`); vfxLayer().appendChild(el); setTimeout(() => el.remove(), 550); G.fx.burst(x, y, { color: [col, '#fff'], n: 10, speed: 4, shape: 'star' }); }
  function vfxBoom(t, col, k) { vfxBoomXY(...G.centerOf(t.el), col, k); }
  function vfxBeam(u, t, col) {
    const [x1, y1] = G.centerOf(u.el), [x2, y2] = G.centerOf(t.el);
    const len = Math.hypot(x2 - x1, y2 - y1), ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
    const el = G.h(`<div class="vfx-beam" style="left:${x1}px;top:${y1}px;width:${len}px;--a:${ang}deg;--c:${col}"></div>`);
    vfxLayer().appendChild(el); G.sfx('magic');
    setTimeout(() => el.remove(), 520);
    return G.sleep(260);
  }
  function vfxBolt(t) {
    const [x, y] = G.centerOf(t.el);
    let d = `M${x} ${y - 420}`; let cy = y - 420;
    while (cy < y) { cy += 40; d += ` L ${x + (Math.random() - 0.5) * 50} ${Math.min(y, cy)}`; }
    const el = G.h(`<svg class="vfx-bolt" width="100%" height="100%"><path d="${d}" stroke="#fff6a0" stroke-width="7" fill="none"/><path d="${d}" stroke="#fff" stroke-width="2.5" fill="none"/></svg>`);
    vfxLayer().appendChild(el); G.flash('#fff6a0'); G.sfx('crit');
    setTimeout(() => el.remove(), 380);
    return G.sleep(160);
  }
  function vfxMeteor(t, col) {
    const [x, y] = G.centerOf(t.el);
    const el = G.h(`<div class="proj meteor" style="left:${x - 160}px;top:${y - 380}px;--c:${col}"></div>`);
    vfxLayer().appendChild(el);
    const a = el.animate([{ transform: 'translate(-50%,-50%) scale(.6)' }, { transform: 'translate(calc(160px - 50%), calc(380px - 50%)) scale(1.4)' }], { duration: 240 / G.speedMul, easing: 'ease-in' });
    return a.finished.then(() => { el.remove(); vfxRing(x, y + 20, col); }).catch(() => el.remove());
  }
  async function ultCutscene(u, sk) {
    const scr = G.$('.battle-screen'); if (!scr) return;
    const sp = G.SPECIES[u.sid];
    const el = G.h(`<div class="ult-cut" style="--c:${G.TYPES[u.type].col}"><div class="uc-band"></div><div class="uc-por">${G.speciesSVG(u.sid, u.stage, { shiny: u.shiny, cos: u.cos })}</div><div class="uc-txt"><small>ULTIME</small><b>${G.esc(sk.n)}</b><i>« ${G.esc(sp ? G.pick(sp.q) : '')} »</i></div></div>`);
    scr.appendChild(el); G.sfx('boss'); G.flash('#fff');
    await G.sleep(1150);
    el.classList.add('out'); setTimeout(() => el.remove(), 300);
  }
  async function banner(html, cls) {
    const scr = G.$('.battle-screen'); if (!scr) return;
    const el = G.h(`<div class="b-banner ${cls}"><div>${html}</div></div>`);
    scr.appendChild(el);
    await G.sleep(cls === 'charge-warn' ? 1500 : 900);
    el.classList.add('out'); setTimeout(() => el.remove(), 300);
  }
  async function bossIntro(boss) {
    const scr = G.$('.battle-screen'); if (!scr) return;
    const BD = G.BOSSES[boss.bossId];
    const el = G.h(`<div class="boss-intro"><div class="bi-stripe top"><x-i class=ic-warning></x-i> DANGER <x-i class=ic-warning></x-i> DANGER <x-i class=ic-warning></x-i> DANGER <x-i class=ic-warning></x-i> DANGER <x-i class=ic-warning></x-i></div><div class="bi-por">${G.speciesSVG(boss.sid, 0, { boss: true })}</div><div class="bi-name">${G.esc(BD.n)}</div><div class="bi-sub">Niveau ${boss.lvl} · ${G.TYPES[boss.type].ico} ${G.TYPES[boss.type].n} · 3 phases</div><div class="bi-stripe bot"><x-i class=ic-warning></x-i> BOSS <x-i class=ic-warning></x-i> BOSS <x-i class=ic-warning></x-i> BOSS <x-i class=ic-warning></x-i> BOSS <x-i class=ic-warning></x-i> BOSS <x-i class=ic-warning></x-i></div></div>`);
    scr.appendChild(el);
    await new Promise(r => setTimeout(r, 2000));
    el.classList.add('out'); setTimeout(() => el.remove(), 400);
  }

  /* ================== FIN ================== */
  function checkEnd() {
    if (B.over) return true;
    if (!alive('B').length) { finish(true); return true; }
    if (!alive('A').length) {
      const run = G.RUN;
      if (run && G.S.upg.revive && !run.revived) {
        run.revived = true;
        B.units.filter(u => u.side === 'A').forEach(u => { u.alive = true; u.hp = Math.round(u.maxhp * 0.5); u.st = {}; u.el.classList.remove('dead'); });
        G.flash('#fff'); G.sfx('level');
        log('<x-i class=ic-wind></x-i> <b>DEUXIÈME SOUFFLE !</b> Toute l\'équipe se relève !');
        G.fx.confetti(60); refreshAll();
        return false;
      }
      finish(false); return true;
    }
    return false;
  }

  async function finish(win, timeUp) {
    if (B.over) return; B.over = true; B.timeUp = !!timeUp;
    G.$$('.unit.active').forEach(e => e.classList.remove('active'));
    const box = G.$('#bskills'); if (box) box.classList.add('off');
    const allies = B.units.filter(u => u.side === 'A');
    // retour de l'état vers la run
    allies.forEach(u => { if (u.ref) u.ref.hpPct = u.alive ? Math.max(0.01, u.hp / u.maxhp) : 0; });
    await G.sleep(500);
    if (G.fx13) G.fx13.result(win, timeUp);
    if (win) {
      G.sfx('win');
      log('<x-i class=ic-trophy></x-i> <b>VICTOIRE !</b>');
      allies.filter(u => u.alive).forEach((u, i) => {
        const s = u.el.querySelector('.u-sprite');
        s.classList.add('expr-happy', 'v-' + G.CLASSES[u.cls].vic);
        if (i === 0) { const sp = G.SPECIES[u.sid]; if (sp && sp.v) bubble(u, sp.v, 2200); }
      });
      G.fx.confetti(B.kind === 'boss' ? 140 : 50);
      await G.sleep(1800);
    } else if (timeUp) {
      G.sfx('win'); log(`<x-i class=ic-clock></x-i> <b>FIN DU COMBAT</b> — ${G.fmt(B.bossDmg)} dégâts infligés !`);
      await G.sleep(1400);
    } else {
      G.sfx('lose'); log('<x-i class=ic-skull></x-i> <b>DÉFAITE...</b> Tout le monde est tout mou.');
      await G.sleep(1600);
    }
    B.resolve({ win, timeUp: B.timeUp, bossDmg: B.bossDmg, bossHp: (B.units.find(x => x.isBoss) || {}).maxhp || 1, kills: B.kills, kind: B.kind, combos: B.combos, enemies: B.units.filter(u => u.side === 'B' && !u.summoned) });
  }
})(window.G);
