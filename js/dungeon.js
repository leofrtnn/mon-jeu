/* =========================================================
   CHIBRE QUEST — Donjons : runs, carte procédurale, salles, récompenses
   ========================================================= */
(function (G) {
  'use strict';
  const NODE = {
    combat: { ico: '<x-i class=ic-sword></x-i>', n: 'Combat' }, elite: { ico: '<x-i class=ic-skull></x-i>', n: 'Élite' }, event: { ico: '<x-i class=ic-question></x-i>', n: 'Événement' },
    treasure: { ico: '<x-i class=ic-moneybag></x-i>', n: 'Trésor' }, shop: { ico: '<x-i class=ic-cart></x-i>', n: 'Boutique' }, rest: { ico: '<x-i class=ic-slip></x-i>', n: 'Pause Caleçon' },
    boss: { ico: '<x-i class=ic-crown></x-i>', n: 'BOSS' }, secret: { ico: '<x-i class=ic-sparkle></x-i>', n: '???' },
    casino: { ico: '<x-i class=ic-dice></x-i>', n: 'Casino du Slip' }, altar: { ico: '<x-i class=ic-ore></x-i>', n: 'Autel' }, forge: { ico: '<x-i class=ic-hammer></x-i>', n: 'Forge' }, arena: { ico: '<x-i class=ic-swords></x-i>', n: 'Arène' },
  };
  function rollWeather(floor) { if (floor === 1 && Math.random() < 0.5) return 'calme'; return G.pick(Object.keys(G.WEATHER)); }
  G.NODE = NODE;
  const FLOORS = 5;

  /* ================== DÉMARRAGE ================== */
  G.maxParty = () => 4 + 1 + (G.S.upg.bench || 0);
  G.newRun = function (team, ch, asc) {
    const run = {
      floor: 1, asc: asc || 0, ch: ch || [], gold: 40 + 25 * (G.S.upg.gold || 0), relics: [],
      party: team.map(sid => ({ sid, hpPct: 1, mods: {}, active: true })),
      map: null, pos: null, stats: { kills: 0, combats: 0, elites: 0, bosses: 0, damage: 0, gold: 0, recruits: 0, events: 0 },
      revived: false, started: Date.now(), secretFound: false,
    };
    if (G.S.upg.relic) run.relics.push(G.pick(Object.keys(G.RELICS).filter(k => G.RELICS[k].r !== 'L')));
    run.map = genMap(run.floor);
    run.weather = rollWeather(1);
    G.S.run = run; G.RUN = run;
    G.stat('runs'); G.save(true);
    G.floorIntro(() => G.mapScreen());
  };
  G.resumeRun = function () { G.RUN = G.S.run; G.mapScreen(); };

  /* ================== GÉNÉRATION DE CARTE ================== */
  function genMap(floor) {
    const ROWS = 7, rows = [];
    let id = 0;
    for (let r = 0; r < ROWS; r++) {
      const n = r === ROWS - 1 ? 1 : r === 0 ? G.ri(2, 3) : G.ri(2, 4);
      const row = [];
      for (let i = 0; i < n; i++) {
        let t;
        if (r === ROWS - 1) t = 'boss';
        else if (r === 0) t = 'combat';
        else if (r === ROWS - 2) t = G.wpick({ rest: 45, shop: 25, treasure: 20, event: 10 });
        else t = G.wpick({ combat: 34, event: 20, elite: r >= 2 ? 11 : 0, shop: r >= 2 ? 8 : 3, treasure: 8, rest: r >= 3 ? 8 : 2, secret: 2.6, casino: 4, altar: 4, forge: r >= 2 ? 3.5 : 0, arena: r >= 3 ? 3.5 : 0, library: 1.4, tavern: 1.6, well: 1.4, cursed: r >= 2 ? 1.2 : 0 });
        const jitter = (Math.random() - 0.5) * 0.1;
        row.push({ id: id++, r, t, x: n === 1 ? 0.5 : G.clamp(0.14 + (i / (n - 1)) * 0.72 + jitter, 0.08, 0.92), next: [], done: false });
      }
      rows.push(row);
    }
    // limite : 1 secret, 1 casino, 1 arène max par étage
    const cnt = {};
    rows.forEach(row => row.forEach(nd => { if (['secret', 'casino', 'arena', 'forge', 'library', 'tavern', 'well', 'cursed'].includes(nd.t)) { cnt[nd.t] = (cnt[nd.t] || 0) + 1; if (cnt[nd.t] > 1) nd.t = 'event'; } }));
    for (let r = 0; r < ROWS - 1; r++) {
      const a = rows[r], b = rows[r + 1];
      a.forEach(nd => {
        const sorted = b.slice().sort((p, q) => Math.abs(p.x - nd.x) - Math.abs(q.x - nd.x));
        nd.next.push(sorted[0].id);
        if (sorted[1] && Math.random() < 0.55 && Math.abs(sorted[1].x - nd.x) < 0.45) nd.next.push(sorted[1].id);
      });
      b.forEach(nb => {
        if (!a.some(nd => nd.next.includes(nb.id))) {
          const near = a.slice().sort((p, q) => Math.abs(p.x - nb.x) - Math.abs(q.x - nb.x))[0];
          near.next.push(nb.id);
        }
      });
    }
    return { rows, floor };
  }
  const nodeById = (run, id) => { for (const row of run.map.rows) for (const n of row) if (n.id === id) return n; return null; };
  function available(run) {
    if (!run.pos && run.pos !== 0) return run.map.rows[0].map(n => n.id);
    const cur = nodeById(run, run.pos);
    return cur ? cur.next : [];
  }

  /* ================== ÉCRAN : INTRO D'ÉTAGE ================== */
  G.floorIntro = function (cb) {
    const run = G.RUN, b = G.BIOMES[run.floor - 1];
    const scr = G.h(`<div class="screen floor-intro" style="--acc:${b.acc}">${G.biomeBG(run.floor - 1)}
      <div class="fi-box"><div class="fi-num">ÉTAGE ${run.floor} / ${FLOORS}</div><h1 class="fi-name">${b.n}</h1><div class="fi-sub">${b.sub}</div>
      ${run.asc ? `<div class="fi-asc"><x-i class=ic-fire></x-i> Raideur ${run.asc}</div>` : ''}
      ${run.weather ? `<div class="fi-weather"><b>${G.WEATHER[run.weather].ico} Météo : ${G.WEATHER[run.weather].n}</b><span>${G.WEATHER[run.weather].d}</span></div>` : ''}<div class="fi-tap">Toucher pour continuer</div></div></div>`);
    G.setScreen(scr, 'wipe');
    G.sfx('boss');
    let done = false;
    const go = () => { if (done) return; done = true; cb(); };
    scr.onclick = go; setTimeout(go, 4200);
  };

  /* ================== ÉCRAN : CARTE ================== */
  G.mapScreen = function () {
    const run = G.RUN; if (!run) return G.hub();
    const b = G.BIOMES[run.floor - 1];
    const av = available(run);
    const rows = run.map.rows;
    const H = rows.length * 110 + 80;
    let lines = '', nodes = '';
    rows.forEach((row, r) => row.forEach(nd => {
      const y = H - 60 - r * 110;
      nd.next.forEach(nid => {
        const nx = nodeById(run, nid); const y2 = H - 60 - nx.r * 110;
        const act = (nd.id === run.pos) || (nd.done && nx.done);
        lines += `<line x1="${nd.x * 100}%" y1="${y}" x2="${nx.x * 100}%" y2="${y2}" class="${act ? 'on' : ''} ${nd.id === run.pos && av.includes(nid) ? 'next' : ''}"/>`;
      });
      const isAv = av.includes(nd.id), isCur = nd.id === run.pos;
      const N = NODE[nd.t];
      nodes += `<button class="mnode t-${nd.t} ${nd.done ? 'done' : ''} ${isAv ? 'av' : ''} ${isCur ? 'cur' : ''}" style="left:${nd.x * 100}%;top:${y}px" data-id="${nd.id}" ${isAv ? '' : 'disabled'} aria-label="${N.n}">
        <span>${nd.t === 'secret' && !nd.done ? '<x-i class=ic-sparkle></x-i>' : N.ico}</span>${isCur ? '<i class="you"><x-i class=ic-pin></x-i></i>' : ''}</button>`;
    }));
    const scr = G.h(`<div class="screen map-screen">${G.biomeBG(run.floor - 1)}
      <div class="topbar">
        <div class="tb-left"><button class="btn-icon" id="mMenu">☰</button><div><div class="tb-title">${b.n}</div><div class="tb-sub">Étage ${run.floor}/${FLOORS}${run.asc ? ' · <x-i class=ic-fire></x-i>R' + run.asc : ''}${run.weather ? ` · <span class="wchip" id="mWeather">${G.WEATHER[run.weather].ico} ${G.WEATHER[run.weather].n}</span>` : ''}</div></div></div>
        <div class="tb-right"><div class="pill gold"><x-i class=ic-coin></x-i> ${run.gold}</div></div>
      </div>
      <div class="map-party" id="mParty"></div>
      <div class="map-relics">${run.relics.map(r => `<span class="relic-chip" data-r="${r}" title="${G.esc(G.RELICS[r].n)}">${G.RELICS[r].ico}</span>`).join('') || '<span class="muted">Aucune relique</span>'}</div>
      <div class="map-scroll" id="mScroll"><div class="map-inner" style="height:${H}px"><svg class="map-lines" width="100%" height="${H}">${lines}</svg>${nodes}</div></div>
      <div class="map-bottom"><button class="btn" id="mTeam"><x-i class=ic-people></x-i> Équipe</button><div class="map-legend"><x-i class=ic-sword></x-i> Combat · <x-i class=ic-skull></x-i> Élite · <x-i class=ic-question></x-i> Événement · <x-i class=ic-slip></x-i> Repos · <x-i class=ic-cart></x-i> Boutique · <x-i class=ic-moneybag></x-i> Trésor · <x-i class=ic-dice></x-i> Casino · <x-i class=ic-ore></x-i> Autel · <x-i class=ic-hammer></x-i> Forge · <x-i class=ic-swords></x-i> Arène · <x-i class=ic-book></x-i><x-i class=ic-mug></x-i><x-i class=ic-drop></x-i><x-i class=ic-skull></x-i> Salles rares · <x-i class=ic-crown></x-i> Boss</div></div>
    </div>`);
    G.setScreen(scr, 'fade');
    renderMapParty();
    const sc = G.$('#mScroll');
    const curRow = run.pos !== null && run.pos !== undefined ? nodeById(run, run.pos).r : -1;
    requestAnimationFrame(() => { sc.scrollTop = Math.max(0, H - sc.clientHeight - (curRow + 0.5) * 110 + 120); });
    G.$$('.mnode.av', scr).forEach(btn => btn.onclick = () => { G.sfx('click'); enterNode(+btn.dataset.id); });
    G.$$('.relic-chip', scr).forEach(c => c.onclick = () => { const R = G.RELICS[c.dataset.r]; G.toast(`${R.ico} <b>${R.n}</b> — ${R.d}`); });
    G.$('#mTeam').onclick = () => G.partyModal(() => renderMapParty());
    G.$('#mMenu').onclick = () => runMenu();
    const mw = G.$('#mWeather'); if (mw) mw.onclick = () => G.toast(`${G.WEATHER[run.weather].ico} <b>${G.WEATHER[run.weather].n}</b> — ${G.WEATHER[run.weather].d}`);
  };
  function renderMapParty() {
    const run = G.RUN, box = G.$('#mParty'); if (!box) return;
    box.innerHTML = run.party.map(p => {
      const e = G.S.coll[p.sid];
      return `<div class="mp ${p.active ? 'act' : ''} ${p.hpPct <= 0 ? 'ko' : ''}">${G.speciesSVG(p.sid, e.stage, { shiny: e.shiny })}<div class="mp-hp"><i style="width:${Math.max(0, p.hpPct) * 100}%"></i></div><b>${e.lvl}</b></div>`;
    }).join('');
    box.onclick = () => G.partyModal(() => renderMapParty());
  }
  async function runMenu() {
    const i = await G.choose('Menu de l\'expédition', `<p>Tu peux quitter et reprendre plus tard : la run est sauvegardée.</p>`, ['Continuer', '<x-i class=ic-home></x-i> Retour au QG (sauvegarder)', '<x-i class=ic-flag></x-i> Abandonner la run']);
    if (i === 1) { G.save(true); G.hub(); }
    if (i === 2) {
      const c = await G.choose('Abandonner ?', '<p>Tu recevras quand même des Poils d\'Or selon ta progression.</p>', ['Non !', 'Oui, j\'abandonne']);
      if (c === 1) endRun(false, true);
    }
  }

  /* ================== ENTRER DANS UNE SALLE ================== */
  async function enterNode(id) {
    const run = G.RUN, nd = nodeById(run, id);
    run.pos = id; G.save();
    switch (nd.t) {
      case 'combat': await fight(nd, 'combat'); break;
      case 'elite': await fight(nd, 'elite'); break;
      case 'boss': await fight(nd, 'boss'); break;
      case 'secret': await secretRoom(nd); break;
      case 'event': await G.runEvent(); nd.done = true; break;
      case 'treasure': await treasure(nd); nd.done = true; break;
      case 'casino': await casino(); nd.done = true; break;
      case 'altar': await altar(); nd.done = true; break;
      case 'forge': await forge(); nd.done = true; break;
      case 'arena': await arena(nd); break;
      default: if (G.RARE_ROOMS && G.RARE_ROOMS[nd.t]) { await G.RARE_ROOMS[nd.t](nd); nd.done = true; }
      case 'shop': await shop(); nd.done = true; break;
      case 'rest': await rest(); nd.done = true; break;
    }
    if (!G.RUN) return; // run terminée
    G.save();
    if (nd.t === 'boss' && nd.done) return nextFloor();
    G.mapScreen();
  }

  function battleTeam(run) {
    let act = run.party.filter(p => p.active && p.hpPct > 0);
    if (act.length < 4) for (const p of run.party) { if (act.length >= 4) break; if (!act.includes(p) && p.hpPct > 0) act.push(p); }
    return act.slice(0, 4);
  }
  function pickEnemySpecies(biome, n) {
    const pool = G.SPECIES_LIST.filter(s => s.b.includes(biome) && !s.secret);
    const w = { C: 60, R: 28, E: 10, L: 2.2, M: biome >= 3 ? 0.6 : 0 };
    const out = [];
    let healers = 0, guard = 0;
    while (out.length < n && guard++ < 50) {
      const r = G.wpick(w);
      const cand = pool.filter(s => s.r === r);
      const sp = cand.length ? G.pick(cand) : G.pick(pool);
      if (sp.c === 'SOIGNEUR') { if (healers >= 1) continue; healers++; }
      out.push(sp.id);
    }
    return out;
  }

  async function fight(nd, kind, forced) {
    const run = G.RUN, biome = run.floor - 1;
    const team = battleTeam(run);
    if (!team.length) return endRun(false);
    const lvl = G.enemyLevel(run, nd.r);
    let enemies = [];
    if (forced) enemies = forced;
    else if (kind === 'boss') enemies = [G.makeEnemy(G.BIOMES[biome].boss, lvl + 2, { boss: true })];
    else if (kind === 'elite') {
      enemies = [G.makeEnemy(pickEnemySpecies(biome, 1)[0], lvl + 2, { elite: true })];
      pickEnemySpecies(biome, run.floor >= 2 ? 2 : 1).forEach(s => enemies.push(G.makeEnemy(s, lvl)));
    } else {
      const n = nd.r === 0 && run.floor === 1 ? 2 : G.ri(2, run.floor >= 3 ? 3 : 2) + (run.asc >= 2 && Math.random() < 0.3 ? 1 : 0);
      pickEnemySpecies(biome, Math.min(3, n)).forEach(s => enemies.push(G.makeEnemy(s, Math.max(1, lvl + G.ri(-1, 1)))));
    }
    const syn = G.synergies(team.map(p => p.sid));
    const allies = team.map(p => G.unitFromColl(p.sid, run, syn));
    if (allies.length >= 4) enemies.forEach(e => { e.maxhp = Math.round(e.maxhp * 1.3); e.hp = e.maxhp; });
    const W = G.WEATHER[run.weather];
    if (W) allies.concat(enemies).forEach(u => {
      if (W.crit) u.crit += W.crit;
      if (W.dodge) u.f.dodge = (u.f.dodge || 0) + W.dodge;
      if (W.heal) u.healM *= 1 + W.heal;
      if (W.ehp && u.side === 'B') { u.maxhp = Math.round(u.maxhp * (1 + W.ehp)); u.hp = u.maxhp; }
    });
    const title = `${G.BIOMES[biome].n} · ${kind === 'boss' ? '<x-i class=ic-crown></x-i> BOSS' : kind === 'elite' ? '<x-i class=ic-skull></x-i> Élite' : kind === 'secret' ? '<x-i class=ic-sparkle></x-i> Secret' : '<x-i class=ic-sword></x-i> Combat'}`;
    const res = await G.startBattle({ allies, enemies, kind, biome, title });
    if (!res.win) return endRun(false);
    nd.done = true;
    run.stats.combats++;
    G.stat('wins');
    if (kind === 'elite') { run.stats.elites++; G.stat('elites'); }
    if (kind === 'boss') { run.stats.bosses++; G.stat('bosses'); }
    await rewards(res, kind, team);
  }

  async function secretRoom(nd) {
    const run = G.RUN;
    G.stat('secrets'); run.secretFound = true;
    const kinds = ['vault', 'ghost', 'shrine', 'zobdore'];
    if (!G.S.coll.zigounette) kinds.push('zig', 'zig');
    const kind = G.pick(kinds);
    if (kind === 'vault') { nd.done = true; return secretVault(); }
    if (kind === 'ghost') { nd.done = true; return ghostShop(); }
    if (kind === 'shrine') { nd.done = true; return shrine(); }
    if (kind === 'zobdore') {
      const ok = await G.choose('<x-i class=ic-sparkle></x-i> La Salle du Zob Doré', `<div class="event"><div class="ev-spr">${G.speciesSVG('zobdore', 0, { boss: true })}</div><p class="ev-d">Une salle entièrement en or. Au centre, une statue dorée... qui cligne des yeux. « Frappez-moi et je vous couvre d'or. Si vous survivez. »</p><p class="muted center"><x-i class=ic-warning></x-i> Combat difficile · Récompense : beaucoup d'or et de <x-i class=ic-gem></x-i></p></div>`, ['<x-i class=ic-sword></x-i> Le frapper', '<x-i class=ic-person></x-i> Non merci']);
      if (ok !== 0) { nd.done = true; return; }
      await fight(nd, 'secret', [G.makeEnemy('zobdore', G.enemyLevel(run, nd.r) + 1, { boss: true })]);
      if (G.RUN && nd.done) { const g = G.gainGold(150 + run.floor * 40); G.S.gems += 80; G.sfx('rare'); await G.alert('<x-i class=ic-moneybag></x-i> Pluie d\'or !', `<div class="chest"><x-i class=ic-moneybag></x-i></div><p class="center big"><x-i class=ic-coin></x-i> +${g} · <x-i class=ic-gem></x-i> +80</p>`); }
      return;
    }
    if (!G.S.coll.zigounette) {
      const ok = await G.choose('<x-i class=ic-sparkle></x-i> Une porte dorée...', `<div class="event"><div class="ev-spr">${G.speciesSVG('zigounette', 0, { silhouette: true })}</div><p class="ev-d">Une porte dorée entrouverte. Ça sent le thé à la bergamote. Une voix distinguée murmure : « Entrez donc... si vous l'osez. »</p><p class="muted center"><x-i class=ic-warning></x-i> Combat très difficile, mais une récompense SECRÈTE vous attend.</p></div>`, ['<x-i class=ic-door></x-i> Entrer', '<x-i class=ic-person></x-i> Passer son chemin']);
      if (ok !== 0) { nd.done = true; return; }
      const lvl = G.enemyLevel(run, nd.r) + 1;
      const z = G.makeEnemy('zigounette', lvl, { boss: true });
      await fight(nd, 'secret', [z]);
      if (G.RUN && nd.done) {
        await G.dialog('zigounette', 'Monsieur Zigounette', G.BOSSES.zigounette.death);
        const r = G.addCreature('zigounette', { lvl: Math.max(5, lvl - 3) });
        G.sfx('rare'); G.fx.confetti(120);
        addToParty('zigounette');
        await G.revealCreature('zigounette', r, 'Créature SECRÈTE obtenue !');
      }
    } else {
      nd.done = true;
      const it = G.rollItem(1.5); G.giveItem(it); const gems = 60; G.S.gems += gems;
      G.sfx('rare');
      await G.choose('<x-i class=ic-sparkle></x-i> Salon de Monsieur Zigounette', `<p>Monsieur Zigounette est absent (il est dans ton équipe, idiot). Il a laissé un pourboire :</p>${itemRow(it)}<p class="center big"><x-i class=ic-gem></x-i> +${gems}</p>`, ['Merci Monsieur !']);
    }
  }

  /* ================== RÉCOMPENSES ================== */
  function goldMul(run) {
    let m = 1 + 0.1 * (G.S.upg.gold || 0) + G.runBonus(run, 'gold');
    run.party.forEach(p => { const sp = G.SPECIES[p.sid]; if (sp.ps === 'chance') m += 0.15; });
    if (run.ch.includes('radin')) m *= 0.7;
    if (run.weather && G.WEATHER[run.weather].gold) m += G.WEATHER[run.weather].gold;
    return m;
  }
  G.gainGold = function (amt) { const run = G.RUN; const g = Math.round(amt * goldMul(run)); run.gold += g; run.stats.gold += g; G.stat('goldEarned', g); return g; };
  function addToParty(sid) {
    const run = G.RUN;
    if (run.party.some(p => p.sid === sid)) { const p = run.party.find(q => q.sid === sid); p.hpPct = Math.max(p.hpPct, 1); return 'already'; }
    if (run.party.length >= G.maxParty()) return 'full';
    run.party.push({ sid, hpPct: 1, mods: {}, active: run.party.filter(p => p.active).length < 4 });
    return 'ok';
  }
  G.addToParty = addToParty;

  async function rewards(res, kind, team) {
    const run = G.RUN;
    // soins post-combat
    const ah = G.runBonus(run, 'afterHeal') + 0.06 * (G.S.upg.heal || 0);
    if (ah) run.party.forEach(p => { if (p.hpPct > 0) p.hpPct = Math.min(1, p.hpPct + ah); });
    // or
    const baseGold = (10 + run.floor * 7 + res.kills * 4) * (kind === 'elite' ? 1.8 : kind === 'boss' ? 3.5 : kind === 'secret' ? 3 : 1) * (0.85 + Math.random() * 0.3) + G.runBonus(run, 'goldFlat');
    const gold = G.gainGold(baseGold);
    // XP
    const lvlSum = res.enemies.reduce((a, e) => a + e.lvl, 0);
    const xpMul = (1 + 0.1 * (G.S.upg.xp || 0) + G.runBonus(run, 'xp')) * (kind === 'elite' ? 1.5 : kind === 'boss' ? 2.6 : kind === 'secret' ? 2.5 : 1);
    const xpBase = 10 + lvlSum * 9;
    const xpLines = [];
    run.party.forEach(p => {
      const inTeam = team.includes(p);
      const amt = Math.round(xpBase * xpMul * (inTeam ? (p.hpPct > 0 ? 1 : 0.5) : 0.35));
      const before = G.S.coll[p.sid].lvl;
      const ups = G.gainXp(p.sid, amt);
      xpLines.push({ sid: p.sid, amt, ups, before, inTeam });
    });
    // butin
    let itemId = null;
    const dropCh = kind === 'boss' || kind === 'secret' ? 1 : kind === 'elite' ? 0.55 : 0.18;
    if (Math.random() < dropCh) itemId = G.rollItem(kind === 'boss' ? 1 : kind === 'elite' ? 0.5 : 0);
    if (itemId) G.giveItem(itemId);
    let gems = 0, poils = 0;
    if (kind === 'boss') {
      gems = 25 + run.floor * 5; poils = 10 + run.floor * 5;
      const bid = res.enemies.find(e => e.isBoss); const hat = bid && G.HATS.find(h => h.boss === bid.bossId);
      if (hat && G.unlockCos('hat_' + hat.id)) setTimeout(() => G.toast(`<x-i class=ic-hat></x-i> Cosmétique exclusif débloqué : <b>${hat.n}</b> ! (Garde-robe)`, 'gold'), 600);
    }
    team.forEach(p => { const e = G.S.coll[p.sid]; const before = G.affinity(e); e.bat = (e.bat || 0) + 1; if (G.affinity(e) > before) setTimeout(() => G.toast(`<x-i class=ic-heart></x-i> ${G.formName(p.sid, e.stage)} t'apprécie davantage ! Affinité ${G.affinity(e)}/5 (+2% stats)`), 900); });
    if (kind === 'elite') { gems = 8; }
    G.S.gems += gems; G.S.poils += poils;
    const mats = G.ECO.runCombat(kind, run.floor, res.kills, lvlSum);
    if (kind === 'boss') Object.assign(mats, G.ECO.runBoss(run.floor));
    if (kind === 'elite' && Math.random() < 0.5) mats.cristal = 1;
    if (Math.random() < 0.25) mats.frag = 1;
    G.addRes(mats); G.addBP(kind === 'boss' ? 15 : 3);
    G.sfx('coin');

    // écran de récompense
    const body = `<div class="rw">
      <div class="rw-gold"><span><x-i class=ic-coin></x-i> +${gold}</span>${gems ? `<span><x-i class=ic-gem></x-i> +${gems}</span>` : ''}${poils ? `<span><x-i class=ic-poil></x-i> +${poils}</span>` : ''}</div><div class="rw-mats">${G.rewardChips(mats)}</div>
      <div class="rw-xp">${xpLines.map(l => {
        const e = G.S.coll[l.sid];
        const pc = e.lvl >= G.MAX_LVL ? 100 : Math.round(e.xp / G.xpNeed(e.lvl) * 100);
        return `<div class="xpl ${l.ups ? 'up' : ''}"><div class="xpl-ico">${G.speciesSVG(l.sid, e.stage, { shiny: e.shiny })}</div><div class="xpl-main"><b>${G.esc(G.formName(l.sid, e.stage))}</b> <span class="muted">Niv. ${e.lvl}</span>${l.ups ? ` <span class="lvup">NIVEAU +${l.ups} !</span>` : ''}${G.canEvolve(l.sid) ? ' <span class="evo-tag"><x-i class=ic-sparkle></x-i> Peut évoluer</span>' : ''}<div class="xpbar"><i style="width:${pc}%"></i></div></div><div class="xpl-amt">+${l.amt} XP${l.inTeam ? '' : '<br><small>réserve</small>'}</div></div>`;
      }).join('')}</div>
      ${itemId ? `<div class="rw-sec"><div class="rw-h"><x-i class=ic-gift></x-i> Objet trouvé !</div>${itemRow(itemId)}</div>` : ''}
    </div>`;
    if (xpLines.some(l => l.ups)) G.sfx('level');
    await G.choose(kind === 'boss' ? '<x-i class=ic-crown></x-i> BOSS VAINCU !' : kind === 'elite' ? '<x-i class=ic-skull></x-i> Élite vaincue !' : '<x-i class=ic-trophy></x-i> Victoire !', body, ['Continuer']);
    // talents
    for (const l of xpLines) await G.perkPrompt(l.sid);
    // reliques
    if (kind === 'elite' || kind === 'boss') await relicChoice(kind === 'boss' ? 1 : 0.4);
    // recrutement
    if (kind !== 'boss' && kind !== 'secret' && !run.ch.includes('solo')) {
      const rc = 0.3 + 0.05 * (G.S.upg.recruit || 0) + G.runBonus(run, 'recruit') + (kind === 'elite' ? 0.15 : 0);
      const cands = res.enemies.filter(e => !e.isBoss && G.SPECIES[e.sid] && !G.SPECIES[e.sid].secret);
      if (cands.length && Math.random() < rc) await recruitOffer(G.pick(cands));
    }
    run.stats.score = calcScore(run, false);
    G.save();
  }

  function itemRow(id, lv) {
    const I = G.ITEMS[id], R = G.RARITY[I.r];
    return `<div class="itemrow r-${I.r}"><div class="ir-ico">${I.ico}${lv ? `<i class="ir-lv">+${lv}</i>` : ''}</div><div><b style="color:${R.col}">${I.n}${lv ? ' +' + lv : ''}</b> <span class="rtag" style="background:${R.col}">${R.n}</span><div class="muted">${G.esc(I.d)}</div><div class="ir-st">${G.itemStats(I, lv)}</div></div></div>`;
  }
  G.itemRow = itemRow;
  G.itemStats = function (I, lv) {
    const out = [], k2 = 1 + 0.2 * (lv || 0);
    if (I.m) for (const k in I.m) out.push(`+${Math.round(I.m[k] * k2 * 100)}% ${G.statName(k)}`);
    const ff = G.scaleFlags(I.f, k2);
    if (ff) for (const k in ff) out.push(flagName(k, ff[k]));
    return out.join(' · ');
  };
  function flagName(k, v) {
    const p = Math.round(v * 100);
    return ({ lifesteal: `${p}% vol de vie`, reflect: `Renvoie ${p}%`, dodge: `+${p}% esquive`, regen: `Régén ${p}%/tour`, critDmg: `+${p}% dégâts crit`, first: `+${p}% jauge de départ`, rageLow: `+${p}% ATK sous 50% PV`, tenace: 'Survit à un coup fatal', auraAtk: `Alliés +${p}% ATK`, burnOnHit: `${p}% Échauffement`, stunOnHit: `${p}% Mollesse`, startShield: `Bouclier ${p}%`, cdr: `-${v} recharge`, healBoost: `+${p}% soins`, poisonImm: 'Immunité Irritation' })[k] || k;
  }
  G.flagName = flagName;

  async function relicChoice(bonus) {
    const run = G.RUN;
    const n = 3 + (G.S.upg.choice || 0);
    const pool = Object.keys(G.RELICS).filter(k => !run.relics.includes(k));
    if (!pool.length) return;
    const pick = [];
    while (pick.length < Math.min(n, pool.length)) {
      const r = G.wpick({ C: 50 - bonus * 30, R: 35, E: 12 + bonus * 20, L: 3 + bonus * 10 });
      const c = pool.filter(k => G.RELICS[k].r === r && !pick.includes(k));
      const k = c.length ? G.pick(c) : G.pick(pool.filter(x => !pick.includes(x)));
      if (k && !pick.includes(k)) pick.push(k);
    }
    const i = await G.choose('<x-i class=ic-chest></x-i> Choisis une relique', `<p class="muted center">Les reliques donnent des bonus à toute l'équipe pendant cette expédition.</p>
      <div class="relic-pick">${pick.map(k => { const R = G.RELICS[k]; return `<div class="rp r-${R.r}"><div class="rp-ico">${R.ico}</div><b style="color:${G.RARITY[R.r].col}">${R.n}</b><span>${R.d}</span></div>`; }).join('')}</div>`,
      pick.map(k => G.RELICS[k].ico + ' ' + G.RELICS[k].n).concat(['Passer']));
    if (i < pick.length) { run.relics.push(pick[i]); G.sfx('rare'); G.toast(`${G.RELICS[pick[i]].ico} Relique obtenue : <b>${G.RELICS[pick[i]].n}</b>`); }
  }

  async function recruitOffer(enemy) {
    const run = G.RUN, sid = enemy.sid, sp = G.SPECIES[sid];
    const owned = G.S.coll[sid];
    const lines = ["Je veux rejoindre ton équipe ! Tu tapes fort, j'aime ça.", "Prends-moi avec toi, je ferai la vaisselle !", "Bon... t'as gagné. Je te suis.", "Tu as besoin d'un zob comme moi, crois-moi.", "J'ai rien de mieux à faire. On y va ?"];
    const R = G.RARITY[sp.r];
    const i = await G.choose('<x-i class=ic-people></x-i> Recrutement !', `<div class="recruit">
      <div class="rc-spr r-${sp.r}">${G.speciesSVG(sid, 0)}</div>
      <div class="rc-name" style="color:${R.col}">${G.esc(sp.n)} <span class="rtag" style="background:${R.col}">${R.n}</span></div>
      <div class="rc-cls">${G.CLASSES[sp.c].ico} ${G.CLASSES[sp.c].n} · ${G.TYPES[sp.t].ico} ${G.TYPES[sp.t].n}</div>
      <div class="rc-quote">« ${G.pick(lines)} »</div>
      ${owned ? `<div class="muted">Déjà possédé : donnera une <x-i class=ic-star></x-i> étoile (${owned.stars}/5)</div>` : '<div class="newtag">NOUVEAU !</div>'}
    </div>`, ['<x-i class=ic-check></x-i> Recruter', '<x-i class=ic-cross></x-i> Non merci']);
    if (i !== 0) return;
    const r = G.addCreature(sid, { lvl: Math.max(1, Math.round(enemy.lvl * 0.85)) });
    run.stats.recruits++; G.stat('recruits');
    G.sfx(r.isNew ? 'rare' : 'coin');
    if (r.isNew) {
      const st = addToParty(sid);
      G.toast(st === 'ok' ? `${sp.n} rejoint l'expédition !` : `${sp.n} rejoint ta collection (équipe pleine).`);
    } else G.toast(`<x-i class=ic-star></x-i> ${sp.n} gagne une étoile ! (${r.entry.stars}/5)`);
    if (r.shiny) G.toast('<x-i class=ic-sparkle></x-i> C\'est une version DORÉE !', 'gold');
  }

  /* ================== TALENTS ================== */
  G.perkPrompt = async function (sid) {
    let idx = G.pendingPerk(sid);
    while (idx >= 0) {
      const ch = G.perkChoices(sid, idx);
      const e = G.S.coll[sid];
      const i = await G.choose(`<x-i class=ic-star></x-i> Talent — ${G.esc(G.formName(sid, e.stage))}`, `<p class="center">Niveau ${G.PERK_LEVELS[idx]} atteint ! Choisis un talent permanent :</p>
        <div class="perk-pick">${ch.map(k => `<div class="pk"><b>${G.PERKS[k].n}</b><span>${G.PERKS[k].d}</span></div>`).join('')}</div>`, ch.map(k => G.PERKS[k].n));
      e.perks[idx] = ch[i] || ch[0];
      G.sfx('level'); G.save();
      idx = G.pendingPerk(sid);
    }
  };

  /* ================== TRÉSOR ================== */
  async function treasure(nd) {
    const run = G.RUN;
    if (nd && Math.random() < 0.2) {
      await G.alert('<x-i class=ic-moneybag></x-i> Un coffre...', '<div class="chest wobble"><x-i class=ic-chest></x-i></div><p class="center">Tu t\'approches du coffre. Il... respire ? Il a des DENTS ?!</p>', 'Oh non.');
      G.stat('mimics');
      await fight(nd, 'elite', [G.makeEnemy('mimic', G.enemyLevel(run, nd.r) + 1, { boss: true })]);
      if (!G.RUN) return;
      const g = G.gainGold(80 + run.floor * 25); const it = G.rollItem(0.8); G.giveItem(it);
      await G.alert('<x-i class=ic-chest></x-i> Le Mimic est vaincu !', `<p class="center">Il gardait un vrai trésor dans son ventre :</p><p class="center big"><x-i class=ic-coin></x-i> +${g}</p>${G.itemRow(it)}`);
      return;
    }
    const gold = G.gainGold(25 + run.floor * 12);
    const opts = [];
    const rid = G.pick(Object.keys(G.RELICS).filter(k => !run.relics.includes(k)));
    const iid = G.rollItem(0.3);
    G.sfx('coin');
    const i = await G.choose('<x-i class=ic-moneybag></x-i> Coffre au trésor !', `<div class="chest"><x-i class=ic-chest></x-i></div><p class="center">Le coffre contenait <b><x-i class=ic-coin></x-i> ${gold}</b> pièces... et deux trucs. Tu ne peux en garder qu'un :</p>
      ${rid ? `<div class="itemrow"><div class="ir-ico">${G.RELICS[rid].ico}</div><div><b>${G.RELICS[rid].n}</b> <span class="rtag">Relique</span><div class="muted">${G.RELICS[rid].d}</div></div></div>` : ''}
      ${itemRow(iid)}`, [rid ? '<x-i class=ic-chest></x-i> La relique' : '—', '<x-i class=ic-gift></x-i> L\'objet']);
    if (i === 0 && rid) { run.relics.push(rid); G.toast(`Relique : <b>${G.RELICS[rid].n}</b>`); }
    else { G.giveItem(iid); G.toast(`Objet ajouté au sac : <b>${G.ITEMS[iid].n}</b>`); }
  }

  /* ================== BOUTIQUE ================== */
  async function shop() {
    const run = G.RUN;
    if (run.ch.includes('radin')) { await G.choose('<x-i class=ic-cart></x-i> Boutique fermée', '<p>Le marchand a vu que tu étais en mode Radin. Il a fermé boutique en pleurant.</p>', ['Tant pis']); return; }
    const disc = 1 - 0.1 * (G.S.upg.shop || 0), fl = 1 + 0.12 * (run.floor - 1);
    const price = (b) => Math.round(b * fl * disc);
    const relPrice = { C: 55, R: 95, E: 150, L: 230 }, itPrice = { C: 35, R: 70, E: 130, L: 210, M: 320 };
    const stock = [];
    G.shuffle(Object.keys(G.RELICS).filter(k => !run.relics.includes(k))).slice(0, 2).forEach(k => stock.push({ kind: 'relic', id: k, p: price(relPrice[G.RELICS[k].r]) }));
    const it = G.rollItem(0.4); stock.push({ kind: 'item', id: it, p: price(itPrice[G.ITEMS[it].r]) });
    stock.push({ kind: 'heal', p: price(30), n: 'Pommade Familiale', ico: '<x-i class=ic-drop></x-i>', d: 'Soigne 50% PV à toute l\'équipe' });
    stock.push({ kind: 'revive', p: price(55), n: 'Défibrillateur à Zob', ico: '<x-i class=ic-bolt></x-i>', d: 'Ressuscite tous les K.O. à 40%' });
    stock.push({ kind: 'egg', p: price(85), n: 'Œuf Surprise Douteux', ico: '<x-i class=ic-egg></x-i>', d: 'Contient une créature au hasard. Peut-être.' });
    stock.push({ kind: 'xp', p: price(45), n: 'Protéines Premium', ico: '<x-i class=ic-bowl></x-i>', d: '+XP pour toute l\'équipe' });
    const sellers = ["Bienvenue chez Zob Market ! Tout doit disparaître, surtout ton argent.", "Prix d'ami ! Enfin, pas de MON ami.", "Satisfait ou... non, pas remboursé."];
    let msg = G.pick(sellers);
    while (true) {
      const html = `<div class="shop"><div class="shop-keeper">${G.speciesSVG('mandrin', 1)}<div class="bubble-static">${msg}</div></div>
        <div class="pill gold big"><x-i class=ic-coin></x-i> ${run.gold}</div>
        <div class="shop-list">${stock.map((s, i) => {
          let ico, n, d;
          if (s.kind === 'relic') { const R = G.RELICS[s.id]; ico = R.ico; n = R.n; d = R.d; }
          else if (s.kind === 'item') { const I = G.ITEMS[s.id]; ico = I.ico; n = `<span style="color:${G.RARITY[I.r].col}">${I.n}</span>`; d = G.itemStats(I); }
          else { ico = s.ico; n = s.n; d = s.d; }
          return `<button class="shop-it ${s.sold ? 'sold' : ''} ${run.gold < s.p ? 'poor' : ''}" data-i="${i}" ${s.sold ? 'disabled' : ''}><span class="si-ico">${ico}</span><span class="si-txt"><b>${n}</b><small>${d}</small></span><span class="si-p">${s.sold ? 'VENDU' : '<x-i class=ic-coin></x-i>' + s.p}</span></button>`;
        }).join('')}</div></div>`;
      const r = await G.choose('<x-i class=ic-cart></x-i> Zob Market', html, ['Partir'], (box, close) => {
        G.$$('.shop-it', box).forEach(b => b.onclick = () => close('buy' + b.dataset.i));
      });
      if (typeof r !== 'string') break;
      const s = stock[+r.slice(3)];
      if (s.sold) continue;
      if (run.gold < s.p) { msg = "Pas assez de pièces, radin ! Reviens avec des bourses pleines."; G.sfx('miss'); continue; }
      run.gold -= s.p; s.sold = true; G.sfx('coin');
      msg = G.pick(["Excellent choix ! Enfin, choix.", "Merci pour tes sous !", "Tu ne le regretteras pas. Probablement.", "Vendu ! Pas de garantie."]);
      if (s.kind === 'relic') run.relics.push(s.id);
      else if (s.kind === 'item') G.giveItem(s.id);
      else if (s.kind === 'heal') run.party.forEach(p => { if (p.hpPct > 0) p.hpPct = Math.min(1, p.hpPct + 0.5); });
      else if (s.kind === 'revive') run.party.forEach(p => { if (p.hpPct <= 0) p.hpPct = 0.4; });
      else if (s.kind === 'xp') run.party.forEach(p => G.gainXp(p.sid, 40 + run.floor * 45));
      else if (s.kind === 'egg') { await hatchEgg(); }
      G.save();
    }
    for (const p of run.party) await G.perkPrompt(p.sid);
  }

  async function hatchEgg() {
    const run = G.RUN;
    if (Math.random() < 0.12) { await G.choose('<x-i class=ic-egg></x-i> Œuf Surprise Douteux', '<div class="chest"><x-i class=ic-bowl></x-i></div><p class="center">C\'était un œuf au plat. Délicieux, mais pas très utile.</p>', ['Miam']); return; }
    const pool = G.SPECIES_LIST.filter(s => !s.secret && s.r !== 'M');
    const r = G.wpick({ C: 55, R: 30, E: 12, L: 3 });
    const sid = G.pick(pool.filter(s => s.r === r)).id;
    const res = G.addCreature(sid, { lvl: Math.max(1, G.enemyLevel(run, 2) - 2) });
    if (res.isNew) addToParty(sid);
    G.stat('recruits');
    await G.revealCreature(sid, res, 'L\'œuf éclot !');
  }

  /* ================== REPOS ================== */
  async function rest() {
    const run = G.RUN;
    const heal = run.ch.includes('insomnie') ? 0.15 : 0.4;
    const i = await G.choose('<x-i class=ic-slip></x-i> Pause Caleçon', `<div class="chest"><x-i class=ic-home></x-i></div><p class="center">Un vieux canapé confortable. Ça sent la chaussette, mais c'est le paradis. Que faire ?</p>`,
      [`<x-i class=ic-stun></x-i> Sieste (+${Math.round(heal * 100)}% PV, relève les K.O.)`, '<x-i class=ic-dumbbell></x-i> Musculation (+XP à toute l\'équipe)', '<x-i class=ic-person></x-i> Méditation (+6% ATK et DÉF pour la run)']);
    if (i === 0) { run.party.forEach(p => { p.hpPct = p.hpPct <= 0 ? 0.3 : Math.min(1, p.hpPct + heal); }); G.sfx('heal'); G.toast('Tout le monde a bien dormi. Ronflements compris.'); }
    else if (i === 1) { run.party.forEach(p => G.gainXp(p.sid, 50 + run.floor * 55)); G.sfx('level'); G.toast('Bras gonflés. Ego aussi.'); for (const p of run.party) await G.perkPrompt(p.sid); }
    else { run.party.forEach(p => { p.mods.atk = (p.mods.atk || 0) + 0.06; p.mods.def = (p.mods.def || 0) + 0.06; }); G.sfx('buff'); G.toast('Ommmmm... zob... ommmm.'); }
  }

  /* ================== CASINO ================== */
  const SLOTS = ['<x-i class=ic-zob></x-i>', '<x-i class=ic-bowl></x-i>', '<x-i class=ic-sound></x-i>', '<x-i class=ic-gem></x-i>', '<x-i class=ic-slip></x-i>', '7'];
  async function casino() {
    const run = G.RUN;
    let spins = 0, msg = 'Bienvenue au Casino du Slip ! Ici, tout le monde repart en caleçon.';
    while (spins < 5) {
      const r = await G.choose('<x-i class=ic-dice></x-i> Casino du Slip', `<div class="casino"><div class="cs-keeper">${G.speciesSVG('zigoto', 1)}<div class="bubble-static">${msg}</div></div>
        <div class="slot"><div class="reel" id="r0"><x-i class=ic-zob></x-i></div><div class="reel" id="r1"><x-i class=ic-bowl></x-i></div><div class="reel" id="r2">7</div></div>
        <div class="pill gold big"><x-i class=ic-coin></x-i> ${run.gold}</div>
        <p class="muted center small">3 identiques = x5 · 3 <x-i class=ic-zob></x-i> = x10 · 3 7 = x20 · 3 <x-i class=ic-gem></x-i> = relique · 3 <x-i class=ic-slip></x-i> = objet légendaire · 2 identiques = x1.5<br>Tours restants : ${5 - spins}</p></div>`,
        [run.gold >= 15 ? '<x-i class=ic-dice></x-i> Miser 15' : '—', run.gold >= 40 ? '<x-i class=ic-dice></x-i> Miser 40' : '—', '<x-i class=ic-door></x-i> Partir'], (box, close) => {
          G.$$('.modal-f .btn', box.parentElement).forEach((b, i) => { if (i < 2 && b.textContent === '—') b.disabled = true; });
        });
      if (r === 2 || r < 0) break;
      const bet = r === 0 ? 15 : 40; if (run.gold < bet) break;
      run.gold -= bet; spins++; G.stat('spins');
      const w = { '<x-i class=ic-zob></x-i>': 18, '<x-i class=ic-bowl></x-i>': 22, '<x-i class=ic-sound></x-i>': 22, '<x-i class=ic-gem></x-i>': 10, '<x-i class=ic-slip></x-i>': 8, '7': 8 };
      const res = [G.wpick(w), G.wpick(w), G.wpick(w)];
      if (Math.random() < 0.12) res[2] = res[1] = res[0];
      await spinAnim(res);
      const same3 = res[0] === res[1] && res[1] === res[2], same2 = !same3 && (res[0] === res[1] || res[1] === res[2] || res[0] === res[2]);
      if (same3 && res[0] === '<x-i class=ic-slip></x-i>') { const it = G.randomItemOfRarity('L'); G.giveItem(it); msg = `<x-i class=ic-slip></x-i><x-i class=ic-slip></x-i><x-i class=ic-slip></x-i> SLIP JACKPOT !!! Objet légendaire : ${G.ITEMS[it].ico} ${G.ITEMS[it].n} !`; G.fx.confetti(150); G.sfx('rare'); }
      else if (same3 && res[0] === '<x-i class=ic-gem></x-i>') { const k = G.pick(Object.keys(G.RELICS).filter(x => !run.relics.includes(x))); if (k) run.relics.push(k); msg = `<x-i class=ic-gem></x-i><x-i class=ic-gem></x-i><x-i class=ic-gem></x-i> Relique gagnée : ${k ? G.RELICS[k].ico + ' ' + G.RELICS[k].n : 'rien'} !`; G.sfx('rare'); G.fx.confetti(80); }
      else if (same3) { const m = res[0] === '7' ? 20 : res[0] === '<x-i class=ic-zob></x-i>' ? 10 : 5; run.gold += bet * m; run.stats.gold += bet * m; msg = `${res.join('')} JACKPOT x${m} ! +${bet * m} <x-i class=ic-coin></x-i> !`; G.sfx('rare'); G.fx.confetti(100); }
      else if (same2) { const g = Math.round(bet * 1.5); run.gold += g; msg = `Deux pareils ! +${g} <x-i class=ic-coin></x-i>. Pas mal, pas mal.`; G.sfx('coin'); }
      else { msg = G.pick(['Perdu ! La banque gagne toujours. Surtout ici.', 'Raté ! Encore un petit tour ?', 'Rien. Le slip de la chance n\'est pas avec toi.', 'Perdu. Zigoto rigole très fort.']); G.sfx('miss'); }
      G.save();
    }
  }
  async function spinAnim(res) {
    const m = G.h(`<div class="modal-wrap"><div class="modal"><div class="modal-h"><x-i class=ic-dice></x-i> ...</div><div class="modal-b"><div class="slot big"><div class="reel spin" id="s0"></div><div class="reel spin" id="s1"></div><div class="reel spin" id="s2"></div></div></div></div></div>`);
    G.$('#modals').appendChild(m);
    const reels = [0, 1, 2].map(i => G.$('#s' + i, m));
    const iv = setInterval(() => reels.forEach(r => { if (r.classList.contains('spin')) r.innerHTML = G.pick(SLOTS); }), 70);
    for (let i = 0; i < 3; i++) { await new Promise(r => setTimeout(r, 450 + i * 250)); reels[i].classList.remove('spin'); reels[i].innerHTML = res[i]; reels[i].classList.add('stop'); G.sfx('click'); }
    clearInterval(iv);
    await new Promise(r => setTimeout(r, 650));
    m.classList.add('out'); setTimeout(() => m.remove(), 220);
  }

  /* ================== AUTEL ================== */
  async function altar() {
    const run = G.RUN;
    const i = await G.choose('<x-i class=ic-ore></x-i> Autel du Grand Gland', `<div class="event"><div class="chest"><x-i class=ic-ore></x-i></div><p class="ev-d">Une statue de pierre géante en forme de... oui, voilà. Une inscription : « OFFRE-MOI QUELQUE CHOSE ET JE T'OFFRIRAI QUELQUE CHOSE. PEUT-ÊTRE. »</p></div>`,
      ['<x-i class=ic-blood></x-i> Offrir 20% des PV de l\'équipe (relique rare+)', run.gold >= 50 ? '<x-i class=ic-coin></x-i> Offrir 50 pièces (beaucoup d\'XP)' : '<x-i class=ic-coin></x-i> (pas assez d\'or)', '<x-i class=ic-person></x-i> Prier (bénédiction... ou malédiction)', '<x-i class=ic-person></x-i> Partir']);
    let res = 'Tu repars. La statue a l\'air déçue.';
    if (i === 0) {
      run.party.forEach(p => { if (p.hpPct > 0) p.hpPct = Math.max(0.05, p.hpPct - 0.2); });
      const pool = Object.keys(G.RELICS).filter(k => !run.relics.includes(k) && G.RELICS[k].r !== 'C');
      const k = G.pick(pool); if (k) run.relics.push(k);
      res = k ? `La statue boit ton sang (beurk) et te donne : ${G.RELICS[k].ico} <b>${G.RELICS[k].n}</b> — ${G.RELICS[k].d}` : 'La statue boit ton sang... et ne donne rien. Arnaque.';
    } else if (i === 1 && run.gold >= 50) {
      run.gold -= 50; run.party.forEach(p => G.gainXp(p.sid, 90 + run.floor * 70));
      res = 'Les yeux de la statue s\'illuminent ! Toute l\'équipe gagne beaucoup d\'XP !';
      for (const p of run.party) await G.perkPrompt(p.sid);
    } else if (i === 2) {
      if (Math.random() < 0.6) { run.party.forEach(p => { p.mods.atk = (p.mods.atk || 0) + 0.08; p.mods.crit = (p.mods.crit || 0) + 0.05; }); res = '<x-i class=ic-sparkle></x-i> BÉNÉDICTION ! Toute l\'équipe gagne +8% ATK et +5% critique pour la run.'; G.sfx('rare'); }
      else { run.party.forEach(p => { if (p.hpPct > 0) p.hpPct = Math.max(0.05, p.hpPct - 0.25); }); res = '<x-i class=ic-skull></x-i> MALÉDICTION ! La statue éternue. Toute l\'équipe perd 25% PV. Elle s\'excuse.'; G.sfx('lose'); }
    }
    await G.alert('<x-i class=ic-ore></x-i> Autel du Grand Gland', `<p class="ev-res">${res}</p>`, 'Continuer');
  }

  /* ================== FORGE ================== */
  G.itemLv = (it) => (it && it.lv) || 0;
  async function forge() {
    const run = G.RUN;
    while (true) {
      const eq = []; run.party.forEach(p => G.itemsOf(G.S.coll[p.sid]).forEach(it => eq.push({ p, it })));
      const cost = (it) => Math.round((35 + 30 * G.itemLv(it)) * (1 + 0.1 * (run.floor - 1)));
      const html = `<div class="forge"><div class="chest"><x-i class=ic-hammer></x-i></div><p class="center">Vulcazob, le forgeron, tape sur son enclume avec... sa tête. « J'améliore tes objets ! +1 niveau = +20% d'effets. Max +5. »</p>
        <div class="pill gold big"><x-i class=ic-coin></x-i> ${run.gold}</div>
        <div class="ilist">${eq.length ? eq.map(({ p, it }, i) => `<button class="ipick fg" data-i="${i}" ${G.itemLv(it) >= 5 || run.gold < cost(it) ? 'disabled' : ''}>${G.itemRow(it.id, G.itemLv(it))}<span class="iown">${G.esc(G.formName(p.sid, G.S.coll[p.sid].stage))} · ${G.itemLv(it) >= 5 ? 'MAX' : '<x-i class=ic-coin></x-i> ' + cost(it)}</span></button>`).join('') : '<p class="muted center">Aucun objet équipé sur l\'équipe. Équipe des objets depuis le Bitedex au QG !</p>'}</div>
        <button class="btn" id="fgRand" ${run.gold < 70 ? 'disabled' : ''}><x-i class=ic-dice></x-i> Forger un objet au hasard (<x-i class=ic-coin></x-i> 70)</button></div>`;
      const r = await G.choose('<x-i class=ic-hammer></x-i> Forge de Vulcazob', html, ['Partir'], (box, close) => {
        G.$$('.fg', box).forEach(b => b.onclick = () => close('up' + b.dataset.i));
        G.$('#fgRand', box).onclick = () => close('rand');
      });
      if (typeof r !== 'string') break;
      if (r === 'rand') { if (run.gold < 70) continue; run.gold -= 70; const it = G.rollItem(0.5); G.giveItem(it); G.sfx('coin'); G.toast(`<x-i class=ic-hammer></x-i> Forgé : ${G.ITEMS[it].ico} <b>${G.ITEMS[it].n}</b> (ajouté au sac)`); continue; }
      const { it } = eq[+r.slice(2)]; const c = cost(it);
      if (run.gold < c || G.itemLv(it) >= 5) continue;
      run.gold -= c; it.lv = G.itemLv(it) + 1; G.stat('forges');
      G.sfx('level'); G.fx.burst(innerWidth / 2, innerHeight / 2, { color: ['#ffb627', '#fff', '#ff6a3d'], n: 40, shape: 'star' });
      G.toast(`<x-i class=ic-hammer></x-i> ${G.ITEMS[it.id].ico} ${G.ITEMS[it.id].n} passe à <b>+${it.lv}</b> !`); G.save();
    }
  }

  /* ================== ARÈNE ================== */
  async function arena(nd) {
    const run = G.RUN;
    const pool = G.SPECIES_LIST.filter(s => !s.secret && (s.r === 'E' || s.r === 'L'));
    const champ = G.pick(pool);
    const i = await G.choose('<x-i class=ic-swords></x-i> Arène des Champions', `<div class="event"><div class="ev-spr">${G.speciesSVG(champ.id, 1)}</div><p class="ev-d">La foule hurle ! Le champion <b>${G.esc(champ.n)}</b> t'attend au centre de l'arène, huilé et menaçant. « Bats-moi en duel contre toute ton équipe. Ce sera rapide. »</p><p class="muted center"><x-i class=ic-warning></x-i> Champion d'élite très puissant · Récompense : relique épique+, objet rare+ et beaucoup d'or</p></div>`, ['<x-i class=ic-sword></x-i> Combattre', '<x-i class=ic-person></x-i> Fuir sous les huées']);
    if (i !== 0) { nd.done = true; G.toast('La foule te lance des tomates. Et des chaussettes.'); return; }
    const c = G.makeEnemy(champ.id, G.enemyLevel(run, nd.r) + 3, { elite: true });
    c.maxhp = Math.round(c.maxhp * 1.3); c.hp = c.maxhp; c.name = '<x-i class=ic-trophy></x-i> Champion ' + c.name;
    await fight(nd, 'elite', [c]);
    if (!G.RUN) return;
    G.stat('arenas');
    const g = G.gainGold(70 + run.floor * 20); const it = G.rollItem(1); G.giveItem(it);
    await G.alert('<x-i class=ic-swords></x-i> VICTOIRE DANS L\'ARÈNE !', `<p class="center">La foule t'acclame ! Des slips volent dans les airs !</p><p class="center big"><x-i class=ic-coin></x-i> +${g}</p>${G.itemRow(it)}`, 'Saluer la foule');
    await relicChoice(1);
  }

  /* ================== SALLES SECRÈTES ================== */
  async function secretVault() {
    const run = G.RUN;
    const pool = G.shuffle(Object.keys(G.RELICS).filter(k => !run.relics.includes(k) && G.RELICS[k].r !== 'C')).slice(0, 4);
    G.sfx('rare');
    await G.alert('<x-i class=ic-sparkle></x-i> La Chambre Forte Dorée', '<div class="chest"><x-i class=ic-moneybag></x-i></div><p class="center">Une porte secrète cachée derrière un vieux slip. Derrière : une chambre forte remplie de reliques ! Tu peux en prendre DEUX.</p>', 'Ouaaah');
    for (let n = 0; n < 2; n++) {
      const left = pool.filter(k => !run.relics.includes(k)); if (!left.length) break;
      const i = await G.choose(`<x-i class=ic-sparkle></x-i> Relique ${n + 1}/2`, `<div class="relic-pick">${left.map(k => { const R = G.RELICS[k]; return `<div class="rp r-${R.r}"><div class="rp-ico">${R.ico}</div><b style="color:${G.RARITY[R.r].col}">${R.n}</b><span>${R.d}</span></div>`; }).join('')}</div>`, left.map(k => G.RELICS[k].ico + ' ' + G.RELICS[k].n));
      if (left[i]) run.relics.push(left[i]);
    }
    G.gainGold(60);
  }
  async function ghostShop() {
    const offers = [
      { id: G.randomItemOfRarity('L'), p: 280 }, { id: G.randomItemOfRarity('E'), p: 140 }, { id: G.randomItemOfRarity('E'), p: 140 },
    ];
    let msg = 'Bouuuh... Je suis le Marchand Fantôme. Je n\'accepte que les GEMMES <x-i class=ic-gem></x-i>. L\'or, c\'est pour les vivants.';
    while (true) {
      const r = await G.choose('<x-i class=ic-skull></x-i> Le Marchand Fantôme', `<div class="shop"><div class="shop-keeper"><div class="ghost-ico"><x-i class=ic-skull></x-i></div><div class="bubble-static">${msg}</div></div><div class="pill big"><x-i class=ic-gem></x-i> ${G.S.gems}</div>
        <div class="shop-list">${offers.map((o, i) => { const I = G.ITEMS[o.id]; return `<button class="shop-it ${o.sold ? 'sold' : ''}" data-i="${i}" ${o.sold ? 'disabled' : ''}><span class="si-ico">${I.ico}</span><span class="si-txt"><b style="color:${G.RARITY[I.r].col}">${I.n}</b><small>${G.itemStats(I)}</small></span><span class="si-p">${o.sold ? 'VENDU' : '<x-i class=ic-gem></x-i>' + o.p}</span></button>`; }).join('')}</div></div>`, ['Partir'], (box, close) => {
        G.$$('.shop-it', box).forEach(b => b.onclick = () => close('b' + b.dataset.i));
      });
      if (typeof r !== 'string') break;
      const o = offers[+r.slice(1)];
      if (G.S.gems < o.p) { msg = 'Pas assez de gemmes, mortel... Bouuuh.'; G.sfx('miss'); continue; }
      G.S.gems -= o.p; o.sold = true; G.giveItem(o.id); G.sfx('rare'); msg = 'Il est à toi... pour l\'éterniiiité.'; G.save();
    }
  }
  async function shrine() {
    const run = G.RUN;
    const alive = run.party.filter(p => G.S.coll[p.sid].stars < 5);
    const i = await G.choose('<x-i class=ic-sparkle></x-i> Sanctuaire du Gland Sacré', `<div class="event"><div class="chest"><x-i class=ic-home></x-i></div><p class="ev-d">Un sanctuaire baigné de lumière dorée. Une voix céleste : « Choisis, ô zob : la FORCE ÉTERNELLE pour un compagnon, ou le REPOS pour tous. »</p></div>`,
      [alive.length ? '<x-i class=ic-star></x-i> +1 étoile permanente à un compagnon' : '<x-i class=ic-star></x-i> (tous à 5 étoiles)', '<x-i class=ic-regen></x-i> Soin complet + résurrection de toute l\'équipe']);
    if (i === 0 && alive.length) {
      const j = await G.choose('Qui reçoit l\'étoile ?', `<div class="cgrid sm">${alive.map(p => G.cardHTML(p.sid)).join('')}</div>`, [], (box, close) => {
        G.$$('.ccard', box).forEach(c => c.onclick = () => close(c.dataset.sid));
      });
      const e = G.S.coll[j]; if (e) { e.stars = Math.min(5, e.stars + 1); G.sfx('rare'); G.fx.confetti(60); G.toast(`<x-i class=ic-star></x-i> ${G.formName(j, e.stage)} passe à ${e.stars} étoiles !`, 'gold'); G.save(); }
    } else { run.party.forEach(p => { p.hpPct = 1; }); G.sfx('heal'); G.toast('Lumière divine ! Toute l\'équipe est en pleine forme.'); }
  }

  /* ================== ÉTAGE SUIVANT / FIN ================== */
  async function nextFloor() {
    const run = G.RUN;
    G.stat('floorsCleared');
    G.statMax('maxFloor', run.floor + 1 > FLOORS ? FLOORS : run.floor + 1);
    if (run.floor >= FLOORS) return endRun(true);
    run.floor++;
    run.map = genMap(run.floor); run.pos = null; run.weather = rollWeather(run.floor);
    run.party.forEach(p => { p.hpPct = p.hpPct <= 0 ? 0.25 : Math.min(1, p.hpPct + 0.25); });
    G.save(true);
    G.floorIntro(() => G.mapScreen());
  }

  function calcScore(run, win) {
    const st = run.stats;
    let s = st.kills * 30 + st.combats * 60 + st.elites * 150 + st.bosses * 900 + (run.floor - 1) * 600 + Math.round(st.gold / 2) + st.recruits * 40;
    if (win) s += 5000;
    const mul = 1 + run.ch.reduce((a, id) => a + (G.CHALLENGES.find(c => c.id === id) || { mul: 0 }).mul, 0) + run.asc * 0.25;
    return Math.round(s * mul);
  }

  async function endRun(win, abandoned) {
    const run = G.RUN; if (!run) return;
    G.RUN = null; G.S.run = null;
    const score = calcScore(run, win);
    const poils = Math.round(score / 30) + run.floor * 5 + (win ? 80 : 0);
    const gems = win ? 120 + run.asc * 40 : run.stats.bosses * 15;
    G.S.poils += poils; G.S.gems += gems;
    G.S.scores.push({ score, floor: run.floor, win, asc: run.asc, date: Date.now(), team: run.party.slice(0, 4).map(p => p.sid), ch: run.ch });
    G.S.scores.sort((a, b) => b.score - a.score); G.S.scores = G.S.scores.slice(0, 20);
    G.statMax('bestScore', score);
    let unlock = '';
    G.addRes(G.ECO.runEnd(run.floor, run.stats.bosses));
    if (win) {
      G.stat('finalWins');
      if (run.asc >= G.S.maxAsc) { G.S.maxAsc = run.asc + 1; }
      G.statMax('maxAsc', run.asc);
      if (!G.S.coll.debandade) { G.addCreature('debandade', { lvl: 15 }); unlock = 'debandade'; }
    }
    G.save(true);
    const best = G.S.scores[0] && G.S.scores[0].score === score;
    const scr = G.h(`<div class="screen end-screen ${win ? 'win' : 'lose'}">${G.biomeBG(win ? 4 : run.floor - 1)}
      <div class="end-box">
        <h1 class="end-title">${win ? '<x-i class=ic-trophy></x-i> SLIPLAND EST SAUVÉ !' : abandoned ? '<x-i class=ic-flag></x-i> Retraite stratégique' : '<x-i class=ic-skull></x-i> DÉBANDADE TOTALE'}</h1>
        <p class="end-sub">${win ? 'Le Seigneur Débandade est vaincu. Le royaume retrouve sa fierté. Les cloches sonnent. Les zobs dansent.' : abandoned ? 'Tu es rentré au QG la queue entre les jambes.' : 'Ton équipe est tombée à l\'étage ' + run.floor + '. Tout le monde est tout mou. Mais on se relève toujours !'}</p>
        <div class="end-team">${run.party.map(p => `<div class="et">${G.speciesSVG(p.sid, G.S.coll[p.sid].stage, { shiny: G.S.coll[p.sid].shiny })}</div>`).join('')}</div>
        <div class="end-stats">
          <div><span>Étage atteint</span><b>${run.floor}/${FLOORS}</b></div>
          <div><span>Ennemis vaincus</span><b>${run.stats.kills}</b></div>
          <div><span>Boss vaincus</span><b>${run.stats.bosses}</b></div>
          <div><span>Dégâts infligés</span><b>${G.fmt(run.stats.damage)}</b></div>
          <div><span>Or gagné</span><b>${run.stats.gold}</b></div>
          <div><span>Recrues</span><b>${run.stats.recruits}</b></div>
        </div>
        <div class="end-score">${best ? '<div class="newbest">NOUVEAU RECORD !</div>' : ''}SCORE <b>${G.fmt(score)}</b></div>
        <div class="end-gain"><span><x-i class=ic-poil></x-i> +${poils} Poils d'Or</span>${gems ? `<span><x-i class=ic-gem></x-i> +${gems}</span>` : ''}</div>
        ${win && G.S.maxAsc > run.asc ? `<div class="end-unlock"><x-i class=ic-fire></x-i> Niveau de Raideur ${G.S.maxAsc} débloqué !</div>` : ''}
        <button class="btn big primary" id="endOk">Retour au QG</button>
      </div></div>`);
    G.setScreen(scr, 'zoom');
    if (win) { G.fx.confetti(200); G.sfx('win'); } else G.sfx('lose');
    G.$('#endOk').onclick = async () => {
      if (unlock) await G.revealCreature(unlock, { isNew: true, entry: G.S.coll[unlock] }, 'Créature SECRÈTE débloquée !');
      G.hub();
    };
  }
  G.endRun = endRun;
})(window.G);
