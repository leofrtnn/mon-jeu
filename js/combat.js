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
      B = { units: [], kind: opt.kind || 'combat', biome: opt.biome || 0, resolve, turn: 0, over: false, kills: 0, waiting: null, log: [] };
      G.BATTLE = B;
      opt.allies.forEach(u => B.units.push(u));
      opt.enemies.forEach(u => { B.units.push(u); G.markSeen(u.sid, u.stage); });
      buildScreen(opt);
      loop().catch(err => { console.error(err); finish(false); });
    });
  };

  function buildScreen(opt) {
    const run = G.RUN;
    const scr = G.h(`<div class="screen battle-screen">
      ${G.biomeBG(B.biome)}
      <div class="b-top">
        <div class="b-title">${opt.title || ''}</div>
        <div class="timeline" id="timeline"></div>
        <div class="b-ctrl">
          <button class="btn-mini" id="bSpeed">x${G.speedMul}</button>
          <button class="btn-mini ${G.S.settings.auto ? 'on' : ''}" id="bAuto">AUTO</button>
        </div>
      </div>
      <div class="b-field">
        <div class="side side-B" id="sideB"></div>
        <div class="b-log" id="blog">${opt.kind === 'boss' ? '⚠️ COMBAT DE BOSS' : opt.kind === 'elite' ? '💀 Combat d\'élite' : 'Le combat commence !'}</div>
        <div class="side side-A" id="sideA"></div>
      </div>
      <div class="b-skills" id="bskills"><div class="b-hint">...</div></div>
    </div>`);
    G.setScreen(scr, 'zoom');
    B.units.forEach(u => addCard(u));
    G.$('#bSpeed').onclick = () => {
      const sp = [1, 2, 3]; const i = (sp.indexOf(G.speedMul) + 1) % sp.length;
      G.speedMul = sp[i]; G.S.settings.speed = G.speedMul; G.save();
      document.documentElement.style.setProperty('--spd', G.speedMul);
      G.$('#bSpeed').textContent = 'x' + G.speedMul; G.sfx('click');
    };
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
      <div class="u-sprite"><div class="u-flip">${G.speciesSVG(u.sid, u.stage, { shiny: u.shiny, boss: u.isBoss })}</div></div>
      <div class="u-info">
        <div class="u-name"><span class="u-type" style="background:${T.col}">${T.ico}</span><span class="u-lvl">${u.lvl}</span>${G.esc(u.name)}</div>
        <div class="hpbar"><div class="hpghost"></div><div class="hpfill"></div><div class="hpshield"></div><div class="hptext"></div></div>
      </div>
    </div>`);
    el.addEventListener('click', () => onUnitTap(u));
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
    u.el.querySelector('.hptext').textContent = `${Math.max(0, Math.ceil(u.hp))}${u.shield > 0 ? ' +' + Math.round(u.shield) : ''} / ${u.maxhp}`;
    const sts = Object.entries(u.st).map(([k, v]) => `<span class="st ${G.STATUS[k].bad ? 'bad' : 'good'}" title="${G.STATUS[k].n} : ${G.STATUS[k].d}">${G.STATUS[k].ico}${v.stacks > 1 ? '<i>' + v.stacks + '</i>' : ''}<b>${v.tu}</b></span>`).join('');
    u.el.querySelector('.u-status').innerHTML = sts;
    u.el.classList.toggle('dead', !u.alive);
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
      await G.dialog(boss.sid, G.BOSSES[boss.bossId].n, G.BOSSES[boss.bossId].intro, true);
    }
    if (!G.S.tuto.battle) {
      G.S.tuto.battle = 1; G.save();
      await G.dialog('kiki', 'Kiki (tuto)', "Touche une compétence en bas, puis touche un ennemi pour attaquer ! Les compétences spéciales ont une recharge. Regarde la frise en haut pour savoir qui joue ensuite. Et n'oublie pas : le type Glacé bat le Brûlant, le Brûlant bat le Poilu... Bonne chance ! 💊");
    }
    // Effets de départ
    for (const u of B.units) {
      u.gauge = 1000 * (u.f.first || 0) + Math.random() * 60;
      if (u.f.startShield) u.shield += u.f.startShield * u.maxhp;
    }
    const run = G.RUN;
    if (run) {
      const sb = G.runBonus(run, 'startBurn'), sp = G.runBonus(run, 'startPoison');
      alive('B').forEach(e => { if (sb) applyStatus(e, 'brule', sb, 1); if (sp) applyStatus(e, 'irrite', 3, 1, sp); });
    }
    refreshAll();
    while (!B.over) {
      const u = nextActor();
      if (!u) break;
      await takeTurn(u);
      if (checkEnd()) break;
    }
  }

  function effSpd(u) { return u.spd * (u.st.gele ? 0.7 : 1); }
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
    tl.innerHTML = order.map((u, i) => `<div class="tl-item ${u.side === 'A' ? 'a' : 'b'} ${i === 0 ? 'now' : ''}">${G.speciesSVG(u.sid, u.stage, { shiny: u.shiny, boss: u.isBoss })}</div>`).join('');
  }

  async function takeTurn(u) {
    B.current = u; B.turn++;
    G.$$('.unit.active').forEach(e => e.classList.remove('active'));
    u.el.classList.add('active');
    renderTimeline(u);
    // recharges
    u.skills.forEach(s => { if (s.cdLeft > 0) s.cdLeft--; });
    // effets de début de tour
    const dots = [];
    if (u.st.brule) dots.push(['brule', u.maxhp * 0.07]);
    if (u.st.irrite) dots.push(['irrite', u.maxhp * 0.04 * u.st.irrite.stacks]);
    for (const [k, d] of dots) {
      await G.sleep(160);
      hurt(u, Math.max(1, Math.round(d)), null, { dot: k });
      if (!u.alive) { await G.sleep(300); return; }
    }
    if (B.turn > 70) {
      const k = 0.05 * Math.ceil((B.turn - 70) / 12);
      if (B.turn === 71 || (B.turn - 71) % 12 === 0) log('😩 <b>LES CRAMPES ARRIVENT !</b> Le combat dure trop, tout le monde fatigue...');
      hurt(u, Math.max(1, Math.round(u.maxhp * k)), null, { dot: 'brule' });
      if (!u.alive) { await G.sleep(300); return; }
    }
    const rg = B.turn > 70 ? 0 : (u.st.regen ? 0.08 : 0) + (u.f.regen || 0);
    if (rg > 0 && u.hp < u.maxhp) { heal(u, u.maxhp * rg, null, true); await G.sleep(150); }
    if (checkEnd()) return;
    if (u.st.mou) {
      delete u.st.mou; refresh(u);
      log(`💤 <b>${G.esc(u.name)}</b> est trop mou pour agir...`);
      G.floatText(...G.centerOf(u.el), 'TROP MOU', 'status');
      u.el.querySelector('.u-sprite').classList.add('droop');
      G.sfx('boing'); await G.sleep(800);
      u.el.querySelector('.u-sprite').classList.remove('droop');
      endTurn(u); return;
    }
    let choice;
    if (u.side === 'A' && !G.S.settings.auto) choice = await playerChoose(u);
    else { await G.sleep(u.side === 'B' ? 380 : 260); choice = aiChoose(u); }
    if (B.over) return;
    G.$('#bskills').classList.add('off');
    await exec(u, choice.sk, choice.target);
    endTurn(u);
    await G.sleep(220);
  }
  function endTurn(u) {
    for (const k in u.st) { if (k === 'irrite') { u.st[k].tu--; } else u.st[k].tu--; if (u.st[k].tu <= 0) delete u.st[k]; }
    refresh(u);
  }

  /* ================== CHOIX JOUEUR ================== */
  function validTargets(u, sk) {
    if (sk.t === 'e') { const f = foes(u); const tz = f.filter(x => x.st.provoc); return tz.length ? tz : f; }
    if (sk.t === 'a') return friends(u);
    if (sk.t === 'dead') return B.units.filter(x => x.side === u.side);
    return null;
  }
  function playerChoose(u) {
    return new Promise(res => {
      B.waiting = res;
      let sel = u.skills[0];
      const box = G.$('#bskills'); box.classList.remove('off');
      const draw = () => {
        box.innerHTML = `<div class="b-who"><b>${G.esc(u.name)}</b> · ${G.CLASSES[u.cls].ico} ${G.CLASSES[u.cls].n}<span class="b-desc">${G.esc(sel.d)}</span></div>
          <div class="sk-row">${u.skills.map((s, i) => {
          const tgtIco = { e: '🎯', ae: '💥', r: '🎲', s: '🙋', a: '🤝', aa: '👥', dead: '✝️' }[s.t];
          return `<button class="skill ${s === sel ? 'sel' : ''} ${s.cdLeft > 0 ? 'cd' : ''} ${i === 0 ? 'basic' : ''}" data-i="${i}" ${s.cdLeft > 0 ? 'disabled' : ''}>
            <span class="sk-n">${G.esc(s.n)}</span><span class="sk-t">${tgtIco}${s.cd ? ' · ⏳' + s.cd : ''}</span>${s.cdLeft > 0 ? `<span class="sk-cd">${s.cdLeft}</span>` : ''}</button>`;
        }).join('')}</div>`;
        G.$$('.skill', box).forEach(b => b.onclick = (ev) => {
          ev.stopPropagation();
          const s = u.skills[+b.dataset.i]; if (s.cdLeft > 0) return;
          G.sfx('click');
          const vt = validTargets(u, s);
          if (!vt) { done(s, null); return; }
          if (s === sel && vt.length === 1) { done(s, vt[0]); return; }
          sel = s; draw(); highlight();
          if (vt.length === 1 && s.t !== 'dead') done(s, vt[0]);
        });
        highlight();
      };
      const highlight = () => {
        G.$$('.unit').forEach(e => e.classList.remove('targetable'));
        const vt = validTargets(u, sel);
        if (vt) vt.forEach(t => t.el.classList.add('targetable'));
      };
      const done = (s, t) => {
        G.$$('.unit').forEach(e => e.classList.remove('targetable'));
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
    const avail = u.skills.filter(s => s.cdLeft <= 0);
    const fr = friends(u), fo = foes(u);
    const dead = B.units.filter(x => x.side === u.side && !x.alive && !x.summoned);
    const hurtFr = fr.filter(x => pct(x) < 0.55).sort((a, b) => pct(a) - pct(b));
    const pickTarget = (sk) => {
      if (sk.t === 'e') {
        const tz = fo.filter(x => x.st.provoc); if (tz.length) return G.pick(tz);
        if (Math.random() < 0.55) return fo.slice().sort((a, b) => pct(a) - pct(b))[0];
        // préfère l'avantage de type
        const adv = fo.filter(x => G.TYPES[sk.el || u.type].beats === x.type);
        if (adv.length && Math.random() < 0.6) return G.pick(adv);
        return G.pick(fo);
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
    const res = avail.find(s => s.revive) ; if (res && dead.length) return { sk: res, target: dead[0] };
    if (hurtFr.length) {
      const hz = avail.find(s => s.heal && s.t === 'aa'); if (hz && hurtFr.length >= 2) return { sk: hz, target: null };
      const hs = avail.find(s => s.heal && (s.t === 'a' || s.t === 'dead')); if (hs) return { sk: hs, target: hurtFr[0] };
    }
    let specials = avail.filter(s => s.cd && !(s.heal && !hurtFr.length) && !(s.revive && !dead.length) && !(s.summon && foes(u).length && alive(u.side).length >= 4));
    if (specials.some(s => s.ex)) { const low = fo.filter(x => pct(x) < 0.4); const ex = specials.find(s => s.ex); if (low.length) return { sk: ex, target: low[0] }; }
    let sk = (specials.length && Math.random() < 0.72) ? G.pick(specials) : u.skills[0];
    if (sk.cdLeft > 0) sk = u.skills[0];
    return { sk, target: pickTarget(sk) };
  }

  /* ================== EXÉCUTION ================== */
  async function exec(u, sk, target) {
    if (sk.cd) { sk.cdLeft = Math.max(1, sk.cd - (u.f.cdr || 0)); if (u.side === 'A') G.stat('skills'); }
    log(`${u.side === 'A' ? '🟢' : '🔴'} <b>${G.esc(u.name)}</b> utilise <b class="skname">${G.esc(sk.n)}</b> !`);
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
    const el = sk.el || u.type, col = G.TYPES[el].col;

    if (sk.t === 'r') {
      const hits = sk.hits || 3;
      await animStart(u, null, anim);
      for (let i = 0; i < hits; i++) {
        const f = foes(u); if (!f.length) break;
        const t = G.pick(f.filter(x => x.st.provoc).length ? f.filter(x => x.st.provoc) : f);
        if (anim === 'magic') await projectile(u, t, col); else await G.sleep(110);
        strike(u, t, sk, col); await G.sleep(150);
      }
      await animEnd(u, anim);
    } else if (isDmg) {
      const hits = sk.hits || 1;
      await animStart(u, targets.length === 1 ? targets[0] : null, anim);
      if (anim === 'magic') await Promise.all(targets.map(t => projectile(u, t, col)));
      for (let h = 0; h < hits; h++) for (const t of targets) { if (t.alive) strike(u, t, sk, col); }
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
        G.sfx('heal'); continue;
      }
      if (!t.alive) continue;
      if (sk.heal && t.side === u.side) heal(t, sk.heal * u.atk * 1.3 * u.healM * sk.pw, u);
      if (sk.sh && t.side === u.side) { const v = sk.sh * u.maxhp * sk.pw; t.shield += v; G.floatText(...G.centerOf(t.el), '🎈 +' + Math.round(v), 'shield'); G.fx.ring(...G.centerOf(t.el), '#8ee3ff'); G.sfx('shield'); }
      if (sk.cleanse) { for (const k in t.st) if (G.STATUS[k].bad) delete t.st[k]; }
      if (sk.gauge && t !== u) { t.gauge = 1000; G.floatText(...G.centerOf(t.el), '⚡ REJOUE !', 'status'); }
      if (sk.st && t.side === u.side) sk.st.forEach(([id, tu, ch, stk]) => applyStatus(t, id, tu, ch, stk));
      refresh(t);
    }
    if (sk.sst) sk.sst.forEach(([id, tu]) => applyStatus(u, id, tu, 1));
    if (sk.healLow) { const low = friends(u).sort((a, b) => pct(a) - pct(b))[0]; if (low) heal(low, sk.healLow * u.atk * 1.3 * u.healM * sk.pw, u); }
    if (sk.selfDmg && u.alive) { u.hp = Math.max(1, u.hp - u.maxhp * sk.selfDmg); G.floatText(...G.centerOf(u.el), '-' + Math.round(u.maxhp * sk.selfDmg), 'dmg small'); }
    if (sk.summon) await summon(u, sk.summon);
    if (!isDmg && sk.t !== 'r') await animEnd(u, anim === 'heal' ? 'heal' : 'buff');
    refreshAll();
    await G.sleep(260);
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
    let atk = u.atk * (u.st.raide ? 1.35 : 1) * (u.st.gele ? 0.7 : 1) * (1 + aura);
    if (u.f.rageLow && pct(u) < 0.5) atk *= 1 + u.f.rageLow;
    if (sk.defScale) atk = u.atk * 0.45 + u.def * 0.85;
    const def = t.def * (t.st.faible ? 0.65 : 1) * (1 - (sk.pierce || 0));
    let dmg = (sk.p || 1) * (sk.pw || 1) * 1.75 * atk * atk / (atk + def);
    const el = sk.el || u.type; let tag = '';
    if (G.TYPES[el].beats === t.type) { dmg *= 1.5; tag = 'super'; }
    else if (G.TYPES[t.type].beats === el) { dmg *= 0.7; tag = 'weak'; }
    let crit = Math.random() < (u.crit + (sk.critB || 0));
    if (crit) dmg *= 1.6 + (u.f.critDmg || 0);
    if (sk.ex && pct(t) < 0.4) dmg *= sk.ex;
    if (sk.lowHp) dmg *= 1 + (1 - pct(u));
    if (u.side === 'A' && (t.isBoss || t.isElite)) dmg *= 1 + G.runBonus(G.RUN, 'bossDmg');
    dmg *= 0.92 + Math.random() * 0.16;
    if (t.st.blinde) dmg *= 0.6;
    dmg = Math.max(1, Math.round(dmg));
    const dealt = hurt(t, dmg, u, { crit, tag, col });
    if (u.side === 'A') { G.stat('damage', dealt); if (crit) G.stat('crits'); if (G.RUN) G.RUN.stats.damage += dealt; }
    // vol de vie
    const ls = (sk.ls || 0) + (u.f.lifesteal || 0);
    if (ls > 0 && u.alive) heal(u, dealt * ls, null, true);
    // riposte
    const rf = (t.f.reflect || 0) + (t.st.epine ? 0.4 : 0);
    if (rf > 0 && u.alive && u !== t) { const r = Math.max(1, Math.round(dealt * rf)); hurt(u, r, null, { reflect: true }); }
    // statuts
    if (t.alive) {
      if (sk.st && t.side !== u.side) sk.st.forEach(([id, tu, ch, stk]) => applyStatus(t, id, tu, ch, stk));
      if (u.f.burnOnHit && Math.random() < u.f.burnOnHit) applyStatus(t, 'brule', 2, 1);
      if (u.f.stunOnHit && Math.random() < u.f.stunOnHit) applyStatus(t, 'mou', 1, 1);
    }
  }

  function hurt(t, dmg, src, o = {}) {
    let rest = dmg;
    if (t.shield > 0) { const a = Math.min(t.shield, rest); t.shield -= a; rest -= a; }
    t.hp -= rest;
    if (t.hp <= 0 && (t.f.tenace || 0) > t.tenaceUsed) { t.hp = 1; t.tenaceUsed++; G.floatText(...G.centerOf(t.el), 'INCREVABLE !', 'status'); }
    const [x, y] = G.centerOf(t.el);
    const cls = o.dot ? 'dot ' + o.dot : o.reflect ? 'dmg small' : (o.crit ? 'crit' : 'dmg') + (o.tag ? ' ' + o.tag : '');
    G.floatText(x + (Math.random() - 0.5) * 30, y - 10, (o.crit ? '💥' : '') + dmg + (o.tag === 'super' ? '<small>SUPER EFFICACE</small>' : o.tag === 'weak' ? '<small>pas très efficace</small>' : ''), cls);
    if (!o.dot) {
      G.fx.burst(x, y, { color: [o.col || '#fff', '#fff'], n: o.crit ? 26 : 12, speed: o.crit ? 8 : 5, shape: o.crit ? 'star' : 'dot' });
      G.sfx(o.crit ? 'crit' : 'hit'); if (o.crit) { G.shake(true); G.vibrate(30); }
    }
    const spr = t.el.querySelector('.u-sprite');
    spr.classList.remove('hit'); void spr.offsetWidth; spr.classList.add('hit');
    expr(t, 'hurt', 600);
    if (t.isBoss && t.phase === 0 && pct(t) < 0.5 && t.hp > 0) { t.phase = 1; B.phasePending = t; }
    if (t.hp <= 0) die(t, src);
    refresh(t);
    if (B.phasePending && !B.phaseBusy) bossPhase();
    return dmg;
  }

  async function bossPhase() {
    const t = B.phasePending; B.phasePending = null; B.phaseBusy = true;
    if (!t.alive) { B.phaseBusy = false; return; }
    bubble(t, G.BOSSES[t.bossId].phase, 2600);
    G.flash('#ff2e4d'); G.sfx('boss');
    applyStatus(t, 'raide', 4, 1); t.shield += t.maxhp * 0.12;
    t.skills.forEach(s => { s.cdLeft = 0; });
    t.el.classList.add('enraged');
    log(`😡 <b>${G.esc(t.name)}</b> entre en PHASE 2 !`);
    B.phaseBusy = false;
  }

  function die(t, src) {
    t.hp = 0; t.alive = false; t.st = {}; t.shield = 0;
    t.el.classList.add('dead'); expr(t, 'hurt');
    G.sfx('death');
    G.fx.burst(...G.centerOf(t.el), { color: ['#fff', '#ccc', G.TYPES[t.type].col], n: 24, speed: 4, gravity: 0.25 });
    if (t.side === 'B') { B.kills++; if (G.RUN) G.RUN.stats.kills++; }
    if (t.isBoss) bubble(t, G.BOSSES[t.bossId].death, 2400);
    B.units.filter(x => x.side === t.side && x.alive && x.f.vengeance).forEach(x => applyStatus(x, 'raide', 3, 1));
  }

  function heal(t, amt, src, silent) {
    if (!t.alive) return 0;
    const v = Math.max(1, Math.round(Math.min(amt, t.maxhp - t.hp)));
    if (t.hp >= t.maxhp) return 0;
    t.hp = Math.min(t.maxhp, t.hp + v);
    if (t.side === 'A') G.stat('heals', v);
    const [x, y] = G.centerOf(t.el);
    G.floatText(x, y - 10, '+' + v, 'heal');
    if (!silent) { G.fx.burst(x, y, { color: ['#7dffb2', '#fff'], n: 12, speed: 3, shape: 'plus', gravity: -0.1 }); }
    refresh(t);
    return v;
  }

  function applyStatus(t, id, tu, ch = 1, stacks = 1) {
    if (!t.alive) return;
    const S = G.STATUS[id];
    if (S.bad && t.isBoss && id === 'mou') ch *= 0.4;
    if (Math.random() >= ch) return;
    if (id === 'irrite' && t.f.poisonImm) { G.floatText(...G.centerOf(t.el), 'IMMUNISÉ', 'status'); return; }
    const cur = t.st[id];
    if (cur) { cur.tu = Math.max(cur.tu, tu); if (S.stack) cur.stacks = Math.min(6, cur.stacks + stacks); }
    else t.st[id] = { tu, stacks: S.stack ? stacks : 1 };
    const [x, y] = G.centerOf(t.el);
    G.floatText(x, y + 22, `${S.ico} ${S.n}`, 'status ' + (S.bad ? 'bad' : 'good'));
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
        log('🫁 <b>DEUXIÈME SOUFFLE !</b> Toute l\'équipe se relève !');
        G.fx.confetti(60); refreshAll();
        return false;
      }
      finish(false); return true;
    }
    return false;
  }

  async function finish(win) {
    if (B.over) return; B.over = true;
    G.$$('.unit.active').forEach(e => e.classList.remove('active'));
    const box = G.$('#bskills'); if (box) box.classList.add('off');
    const allies = B.units.filter(u => u.side === 'A');
    // retour de l'état vers la run
    allies.forEach(u => { if (u.ref) u.ref.hpPct = u.alive ? Math.max(0.01, u.hp / u.maxhp) : 0; });
    await G.sleep(500);
    if (win) {
      G.sfx('win');
      log('🏆 <b>VICTOIRE !</b>');
      allies.filter(u => u.alive).forEach((u, i) => {
        const s = u.el.querySelector('.u-sprite');
        s.classList.add('expr-happy', 'v-' + G.CLASSES[u.cls].vic);
        if (i === 0) { const sp = G.SPECIES[u.sid]; if (sp && sp.v) bubble(u, sp.v, 2200); }
      });
      G.fx.confetti(B.kind === 'boss' ? 140 : 50);
      await G.sleep(1800);
    } else {
      G.sfx('lose'); log('💀 <b>DÉFAITE...</b> Tout le monde est tout mou.');
      await G.sleep(1600);
    }
    B.resolve({ win, kills: B.kills, kind: B.kind, enemies: B.units.filter(u => u.side === 'B' && !u.summoned) });
  }
})(window.G);
