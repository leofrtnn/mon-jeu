/* =========================================================
   SLIPLAND — Interface v3 (menus inspirés des références)
   Partie 1 : navigation, accueil, coffre, créatures, fiche, évolution, ascension, profil
   ========================================================= */
(function (G) {
  'use strict';
  const esc = (s) => G.esc(s);

  /* ---------- minuteurs d'écran ---------- */
  G.tick = function (fn, ms = 1000) { clearInterval(G._tickId); fn(); G._tickId = setInterval(() => { if (!document.body.contains(G._tickEl)) { clearInterval(G._tickId); return; } fn(); }, ms); };

  /* ---------- barre de navigation ---------- */
  const NAV = [
    { id: 'hatch', n: 'BITES', ico: '<x-i class=ic-egg></x-i>', go: () => G.hatchScreen() },
    { id: 'pets', n: 'ZOBS', ico: null, go: () => G.petsScreen() },
    { id: 'home', n: 'ACCUEIL', ico: '<x-i class=ic-sword></x-i>', go: () => G.home() },
    { id: 'shop', n: 'BOUTIQUE', ico: '<x-i class=ic-home></x-i>', go: () => G.shopScreen() },
    { id: 'bag', n: 'SAC', ico: '<x-i class=ic-bag></x-i>', go: () => G.bagGrid() },
  ];
  G.navHTML = function (active) {
    const lead = G.S.team[0] || Object.keys(G.S.coll)[0];
    return `<nav class="v3nav">${NAV.map(n => `<button class="nv ${n.id === active ? 'on' : ''}" data-nav="${n.id}"><span class="nv-ico">${n.ico || (lead ? G.speciesSVG(lead, G.S.coll[lead].stage, { plain: true }) : '<x-i class=ic-zob></x-i>')}</span>${n.id === active ? `<b>${n.n}</b>` : ''}</button>`).join('')}</nav>`;
  };
  G.bindNav = function (el) { G.$$('[data-nav]', el).forEach(b => b.onclick = () => { G.sfx('click'); NAV.find(n => n.id === b.dataset.nav).go(); }); };
  G.page = function (cls, inner, nav) {
    const el = G.h(`<div class="screen v3 ${cls}">${inner}${nav ? G.navHTML(nav) : ''}</div>`);
    G.setScreen(el, 'fade'); if (nav) G.bindNav(el); G._tickEl = el;
    G.$$('[data-close]', el).forEach(b => b.onclick = () => { G.sfx('click'); (b._back || G.home)(); });
    const bm = G.$('#btnMis', el); if (bm) bm.onclick = () => { G.sfx('click'); G.missionsScreen(); };
    const bd = G.$('#btnDex', el); if (bd) bd.onclick = () => { G.sfx('click'); G.dex3(); };
    return el;
  };
  G.closeBtn = (cls = '') => `<button class="v3close ${cls}" data-close>✕</button>`;
  G.pills = (keys) => keys.map(k => `<div class="v3pill"><i>${G.resIco(k)}</i><span data-res="${k}">${G.fmtK(k === 'gems' ? G.S.gems : k === 'poils' ? G.S.poils : G.res(k))}</span></div>`).join('');
  G.updatePills = () => G.$$('[data-res]').forEach(e => { const k = e.dataset.res; e.textContent = G.fmtK(k === 'gems' ? G.S.gems : k === 'poils' ? G.S.poils : G.res(k)); });
  const missionsBtn = () => `<button class="v3corner r" id="btnMis"><span><x-i class=ic-clipboard></x-i></span><b>MISSIONS</b>${missionReady() ? '<i class="bang">!</i>' : ''}</button>`;
  const dexBtn = () => `<button class="v3corner l" id="btnDex"><span><x-i class=ic-book></x-i></span><b>DEX</b></button>`;
  function bindCorners(el) { const m = G.$('#btnMis', el); if (m) m.onclick = () => G.missionsScreen(); const d = G.$('#btnDex', el); if (d) d.onclick = () => G.dex3(); }
  function missionReady() { const M = G.mission(); return (G.S.stats[M.st] || 0) >= M.v; }

  /* ================== ACCUEIL ================== */
  G.home = function () {
    G.refreshQuests(); G.refreshKeys(); G.dbState(); G.evState(); G.bpState();
    if (!G.S.team.length) G.S.team = Object.keys(G.S.coll).slice(0, 4);
    const lead = G.S.avatarHome || G.S.team[0];
    const gf = G.gouffreState(), zoneI = Math.floor((gf.lvl - 1) / 10) % 5;
    const B = G.BIOMES[zoneI];
    const db = G.dailyBoss(), ev = G.S.ev, EVB = G.BOSSES[ev.boss];
    const run = G.S.run;
    const dots = {
      daily: G.dailyAvailable(), quests: G.S.quests.list.some(q => !q.claimed && G.questProg(q) >= q.v),
      bp: bpClaimable(), tracks: tracksClaimable(), floors: G.FLOOR_MS.some((m, i) => !G.S.floorMs[i] && (G.S.stats.floorsCleared || 0) >= m.f),
      ach: Object.values(G.S.ach).some(a => !a.claimed), tree: G.UPGRADES.some(u => (G.S.upg[u.id] || 0) < u.max && (!u.req || G.S.upg[u.req]) && G.S.poils >= u.cost[G.S.upg[u.id] || 0]),
    };
    const side = (id, ico, n, dot) => `<button class="hs" id="${id}"><span class="hs-ico">${ico}</span><b>${n}</b>${dot ? '<i class="bang">!</i>' : ''}</button>`;
    const el = G.page('home3', `${G.biomeBG(zoneI)}
      <div class="h3-top">
        <button class="h3-ava" id="hAva">${lead ? G.speciesSVG(lead, G.S.coll[lead].stage) : ''}</button>
        <div class="h3-pills">${G.pills(['jus', 'ore', 'gems'])}</div>
        ${missionsBtn()}
      </div>
      <div class="h3-garland"></div>
      <div class="h3-zone"><small>- GOUFFRE · NIVEAU ${gf.lvl} -</small><h1>${esc(B.n.toUpperCase())}</h1></div>
      <button class="h3-event" id="hEvent"><small>ÉVÉNEMENT DE LA SEMAINE :</small><b>${esc(G.eventNow().n.toUpperCase())}</b><i>${G.dh(G.eventNow().endsIn)}</i></button>
      <div class="h3-side l">${side('hFloors', '<x-i class=ic-taunt></x-i>', 'DÉFIS<br>D\'ÉTAGES', dots.floors)}${side('hDaily', '<x-i class=ic-calendar></x-i>', 'CADEAU<br>DU JOUR', dots.daily)}${side('hTree', '<x-i class=ic-tree></x-i>', 'ARBRE', dots.tree)}${side('hAch', '<x-i class=ic-trophy></x-i>', 'SUCCÈS', dots.ach)}</div>
      <div class="h3-side r">${side('hBP', '<x-i class=ic-ticket></x-i>', 'BATTLE<br>PASS', dots.bp)}${side('hRank', '<x-i class=ic-medal></x-i>', 'CLASSE-<br>MENT', false)}${side('hQuests', '<x-i class=ic-scroll></x-i>', 'QUÊTES<br>DU JOUR', dots.quests)}${side('hTracks', '<x-i class=ic-flag></x-i>', 'TRACKS', dots.tracks)}${side('hRun', '<x-i class=ic-door></x-i>', 'EXPÉ-<br>DITION', !!run)}</div>
      <div class="h3-stage"><div class="h3-plinth"></div><div class="h3-lead" id="hLead">${lead ? G.speciesSVG(lead, G.S.coll[lead].stage) : ''}</div></div>
      <div class="h3-row">
        <button class="h3-mini" id="hEv"><div class="h3m-spr">${G.speciesSVG(ev.boss, 0, { boss: true })}</div><b>BOSS MENSUEL</b><small>Stade ${ev.stage}</small></button>
        <button class="h3-mini" id="hDB"><div class="h3m-spr">${G.speciesSVG('db_' + db.id, 0, { boss: true })}</div><b>BOSS · PALIER ${G.S.dboss.tier}</b><small>${G.TYPES[db.t].ico} ${G.S.dboss.chances}/${G.DB_CHANCES} essais</small></button>
        <button class="h3-chest" id="hChest"><div class="chest3 ${G.chestElapsed() >= G.CHEST_MAX ? 'full' : ''}"><i></i></div><div class="h3c-txt"><b>NIV ${G.chestLv()}</b><span id="chestT">00:00:00</span></div><small><x-i class=ic-gem></x-i> 100</small></button>
      </div>
      <div class="h3-btns">
        <button class="v3btn blue big" id="hTrain">ENTRAÎNEMENT</button>
        <button class="v3btn red big" id="hBattle"><em>ÉTAGE ${gf.lvl}</em>COMBATTRE</button>
      </div>`, 'home');
    const on = (id, fn) => { const b = G.$('#' + id, el); if (b) b.onclick = () => { G.sfx('click'); fn(); }; };
    bindCorners(el);
    on('hAva', () => G.settings3()); on('hEvent', () => G.eventScreen()); on('hEv', () => G.eventBossScreen());
    on('hFloors', () => G.floorsScreen()); on('hDaily', () => G.daily30Screen()); on('hTree', () => G.treeScreen()); on('hAch', () => G.achScreen());
    on('hBP', () => G.bpScreen()); on('hRank', () => G.leaderScreen()); on('hQuests', () => G.dailyQuests3()); on('hTracks', () => G.tracksScreen());
    on('hLead', () => lead && G.creatureScreen(lead)); on('hDB', () => G.dailyBossScreen()); on('hChest', () => G.chestModal());
    on('hTrain', () => G.trainingScreen()); on('hBattle', () => G.gouffreScreen()); on('hRun', () => run ? G.resumeRun() : G.teamPick({ mode: 'run' })); on('hEvt', () => G.eventScreen());
    G.tick(() => { const t = G.$('#chestT'); if (t) t.textContent = G.hms(G.chestElapsed()); });
    // popups d'arrivée
    setTimeout(async () => {
      if (!G.$('.home3') || G.$('.modal-wrap')) return;
      if (G.dbState().pending) { const r = G.dbClaimPending(); if (r) await dbResultPopup(r); }
      if (G.S.ev.chestPending) await evChestPopup();
      if (G.dailyAvailable() && !G.dailyShownThisSession) { G.dailyShownThisSession = true; G.daily30Screen(); }
    }, 500);
  };
  G.hub = G.home;
  async function dbResultPopup(r) {
    G.sfx('rare');
    await G.choose('<x-i class=ic-chart></x-i> Boss quotidien : bilan d\'hier', `<div class="center"><div class="ev-spr">${G.speciesSVG('db_couillo', 0, { boss: true })}</div><b>Palier ${r.tier}</b>
      <p>Dégâts cumulés : <b>${Math.floor(r.pct * 1000) / 10} %</b> · ${r.n}</p>
      <div class="rw-mats">${G.rewardChips(r.res)}</div>${r.items.map(i => G.itemRow(i)).join('')}</div>`, ['Récupérer']);
    G.updatePills();
  }
  async function evChestPopup() {
    const P = G.S.ev.chestPending; const c = G.evChestContent(P.stage); for (const k in c) if (!c[k]) delete c[k];
    G.addRes(c); if (G.evChestBulbiz) { const b = G.evChestBulbiz(P.stage); Object.assign(c, b); Object.defineProperty(c, '__chest', { value: true }); } G.S.ev.chestPending = null; G.save(); G.sfx('rare'); G.fx.confetti(80);
    await G.choose('<x-i class=ic-gift></x-i> Coffre du Boss Mensuel', `<div class="chest"><x-i class=ic-chest></x-i></div><p class="center">Le mois est terminé ! Tu avais atteint le stade <b>${P.stage}</b>.</p><div class="rw-mats">${G.rewardChips(c)}</div>`, ['Super !']);
  }
  function bpClaimable() { const b = G.bpState(), lv = G.bpLevel(); for (let i = 1; i <= lv; i++) { if (!b.cf[i]) return true; if (b.elite && !b.ce[i]) return true; } return false; }
  function tracksClaimable() { for (const k in G.TRACKS) if (trackClaimable(k)) return true; return false; }
  function trackClaimable(k) { const tr = G.TRACKS[k]; for (let p = 0; p < tr.parts.length; p++) for (let i = 0; i < tr.parts[p].length; i++) { const m = tr.parts[p][i]; if (!G.S.tracksClaimed[k + p + '_' + i] && m.fn() >= m.v) return true; } return false; }

  /* ================== COFFRE IDLE ================== */
  G.chestModal = function () {
    let details = false;
    const m = G.h(`<div class="modal-wrap"><div class="v3modal chestm"></div></div>`);
    G.$('#modals').appendChild(m);
    const close = () => { m.classList.add('out'); clearInterval(iv); setTimeout(() => m.remove(), 220); };
    m.onclick = (e) => { if (e.target === m) close(); };
    const draw = () => {
      const r = G.chestRates(), el = G.chestElapsed(), box = G.$('.chestm', m);
      const perDay = (k) => G.fmtK(r[k]) + (r[k] < 50 ? '' : '') + '/jour';
      const minsTo = (k) => { const per = 1440 / r[k]; const carry = (G.S.chest.carry[k] || 0) + r[k] * el / 86400000; const frac = carry - Math.floor(carry); return { pct: frac * 100, min: Math.ceil((1 - frac) * per) }; };
      const can = el >= G.CHEST_MIN;
      box.innerHTML = `<h2>COFFRE NIV ${G.chestLv()}</h2>
        <div class="cm-rates"><span><i><x-i class=ic-ore></x-i></i>${perDay('ore')}</span><span><i><x-i class=ic-goutte></x-i></i>${perDay('jus')}</span><span><i><x-i class=ic-gem></x-i></i>${perDay('gems')}</span></div>
        ${details ? `<div class="cm-det">${['eclat', 'frag'].map(k => { const x = minsTo(k); return `<div class="cmd"><div class="cmd-h"><i>${G.resIco(k)}</i><b>${r[k].toFixed(1).replace('.0', '')}/jour</b><span>${x.min} minutes</span></div><div class="cmd-bar"><i style="width:${x.pct}%"></i></div></div>`; }).join('')}
          <p class="cm-note">+1 objet aléatoire toutes les 6 h · Stockage max 24 h · Ouvrable dès 30 min</p>
          <div class="cm-prev"><b>Contenu potentiel :</b> objets ${['C', 'R', 'E', 'L'].map(x => `<span style="color:${G.RARITY[x].col}">${G.RARITY[x].n}</span>`).join(' · ')}</div></div>` : ''}
        <button class="cm-toggle" id="cmT">${details ? 'Masquer les détails' : 'Afficher les détails'}</button>
        <div class="cm-bar"><i style="width:${el / G.CHEST_MAX * 100}%"></i></div>
        <p class="cm-acc">${el >= G.CHEST_MAX ? '<x-i class=ic-warning></x-i> Coffre PLEIN ! Récupère-le vite.' : `Le butin s'accumule depuis <b>${G.hms(el)}</b>`}</p>
        <button class="v3btn ${can ? 'gold' : 'dis'} wide" id="cmOpen" ${can ? '' : 'disabled'}>${can ? 'OUVRIR LE COFFRE' : 'Disponible dans ' + G.hms(G.CHEST_MIN - el)}</button>
        <button class="v3btn blue wide" id="cmInst">RÉCOLTE INSTANTANÉE 6H <small><x-i class=ic-gem></x-i> 100 · ${3 - (G.S.chest.inst === G.today() ? G.S.chest.instN : 0)}/3 aujourd'hui</small></button>`;
      G.$('#cmT', box).onclick = () => { details = !details; draw(); };
      G.$('#cmOpen', box).onclick = () => { const r2 = G.claimChest(false); if (r2) { close(); openAnim(r2); } };
      G.$('#cmInst', box).onclick = () => {
        if (G.S.chest.inst !== G.today()) { G.S.chest.inst = G.today(); G.S.chest.instN = 0; }
        if (G.S.chest.instN >= 3) { G.toast('Limite de 3 récoltes instantanées par jour.'); return; }
        if (G.S.gems < 100) { G.toast('Pas assez de <x-i class=ic-gem></x-i>'); return; }
        G.S.gems -= 100; G.S.chest.instN++; const r2 = G.claimChest(true); close(); openAnim(r2);
      };
    };
    const iv = setInterval(() => { if (!document.body.contains(m)) clearInterval(iv); else draw(); }, 1000);
    draw();
  };
  async function openAnim(r) {
    const best = r.items.reduce((a, i) => Math.max(a, G.RARITY[G.ITEMS[i].r].ord), 0);
    const col = Object.values(G.RARITY).find(x => x.ord === best).col;
    const m = G.h(`<div class="modal-wrap chest-open"><div class="co-rays" style="--c:${col}"></div><div class="chest3 big shake"><i></i></div><div class="co-loot"></div><button class="v3btn gold" id="coOk" style="display:none">SUPER !</button></div>`);
    G.$('#modals').appendChild(m);
    G.sfx('chest');
    await G.sleep(900); m.querySelector('.chest3').classList.remove('shake'); m.querySelector('.chest3').classList.add('open');
    G.flash(col); G.sfx(best >= 2 ? 'rare' : 'coin'); if (best >= 3) G.fx.confetti(120);
    const loot = m.querySelector('.co-loot');
    const entries = Object.entries(r.res).filter(([, v]) => v > 0).map(([k, v]) => `<div class="co-it"><i>${G.resIco(k)}</i><b>${G.fmtK(v)}</b></div>`).concat(r.items.map(i => `<div class="co-it r-${G.ITEMS[i].r}"><i>${G.ITEMS[i].ico}</i><b>${esc(G.ITEMS[i].n)}</b></div>`));
    loot.innerHTML = G.rewardGrid ? G.rewardGrid(r.res, r.items) : entries.map((x, i) => x.replace('class="co-it', `style="--i:${i}" class="co-it`)).join('');
    m.querySelector('#coOk').style.display = '';
    m.querySelector('#coOk').onclick = () => { m.classList.add('out'); setTimeout(() => m.remove(), 220); if (G.$('.home3')) G.home(); };
  }

  /* ================== CARTES ================== */
  const EL_BG = { CHAUD: ['#5a2a44', '#c94f6d', '#f0a35e'], FROID: ['#3c4864', '#5e8fd6', '#9fe0f0'], POILU: ['#2e4a3e', '#3d8a63', '#a7d36a'], GLUANT: ['#4a4a2c', '#8a9a3a', '#e3df6a'], COSMIQUE: ['#3a2c60', '#7b52c9', '#e59bf0'] };
  G.elBG = (t) => { const c = EL_BG[t] || EL_BG.COSMIQUE; return `--e1:${c[0]};--e2:${c[1]};--e3:${c[2]}`; };
  G.ascStars = (n, cls = '') => n ? `<span class="astars ${cls}">${'<i>★</i>'.repeat(n)}</span>` : '';
  G.petCard = function (sid, opt = {}) {
    const sp = G.SPECIES[sid], e = G.S.coll[sid];
    if (!e) return '';
    return `<div class="pcard ${opt.sel ? 'sel' : ''} ${e.shiny ? 'shiny' : ''}" data-sid="${sid}" style="${G.elBG(sp.t)}">
      <div class="pc-top"><i>${G.TYPES[sp.t].ico}</i>Niv${e.lvl}</div>
      <div class="pc-spr">${G.speciesSVG(sid, e.stage, { shiny: e.shiny })}</div>
      ${opt.sel ? '<div class="pc-check">✓</div>' : ''}
      ${G.ascStars(e.asc)}${(G.canEvolve(sid) || G.pendingPerk(sid) >= 0) ? '<i class="bang">!</i>' : ''}
      <div class="pc-bot"><i>${G.CLASSES[sp.c].ico}</i><b>${esc(G.formName(sid, e.stage).toUpperCase())}</b></div>
    </div>`;
  };
  G.itemCard = function (it, opt = {}) {
    const I = G.ITEMS[it.id], own = G.itemOwner(it.iid);
    return `<div class="icard r-${I.r}" data-iid="${it.iid}"><div class="ic-lv">Niv${(it.lv || 0) + 1}</div><div class="ic-ico">${I.ico}</div>
      <div class="ic-bot"><i>${G.SLOTS[I.slot].ico}</i>${it.asc ? G.ascStars(it.asc, 'sm') : ''}</div>
      ${own ? `<div class="ic-own">${G.speciesSVG(own, G.S.coll[own].stage, { plain: true })}</div>` : ''}</div>`;
  };

  /* ================== LISTE DES CRÉATURES ================== */
  G.SORTS = [
    { k: 'vivid', n: 'BRILLANT', ico: '<x-i class=ic-sparkle></x-i>', f: (s, e) => (e.shiny ? 1 : 0) },
    { k: 'species', n: 'ESPÈCE', ico: '<x-i class=ic-egg></x-i>', f: (s) => -G.SPECIES_LIST.findIndex(x => x.id === s) },
    { k: 'stage', n: 'STADE', ico: '<x-i class=ic-chart></x-i>', f: (s, e) => e.evo || 1 },
    { k: 'level', n: 'NIVEAU', ico: '123', f: (s, e) => e.lvl },
    { k: 'asc', n: 'ASCENSION', ico: '<x-i class=ic-star></x-i>', f: (s, e) => e.asc || 0 },
    { k: 'element', n: 'ÉLÉMENT', ico: '<x-i class=ic-fire></x-i>', f: (s) => -Object.keys(G.TYPES).indexOf(G.SPECIES[s].t) },
    { k: 'bp', n: 'PUISSANCE', ico: '◔', f: (s) => G.bp(s) },
    { k: 'rarity', n: 'RARETÉ', ico: '<x-i class=ic-gem></x-i>', f: (s) => G.RARITY[G.SPECIES[s].r].ord },
    { k: 'role', n: 'RÔLE', ico: '<x-i class=ic-shield></x-i>', f: (s) => -Object.keys(G.CLASSES).indexOf(G.SPECIES[s].c) },
  ];
  G.sortedOwned = function () {
    const S = G.SORTS.find(x => x.k === G.S.sortBy.k) || G.SORTS[3];
    return Object.keys(G.S.coll).sort((a, b) => (S.f(b, G.S.coll[b]) - S.f(a, G.S.coll[a])) * -G.S.sortBy.dir || G.S.coll[b].lvl - G.S.coll[a].lvl);
  };
  G.sortSheet = function (done) {
    const m = G.h(`<div class="modal-wrap sheet-wrap"><div class="v3sheet white"><h1>TRIER PAR</h1><div class="sort-list">${G.SORTS.map(s => `<button class="so" data-k="${s.k}"><i>${s.ico}</i><b>${s.n}</b>${G.S.sortBy.k === s.k ? `<em>${G.S.sortBy.dir < 0 ? '↓' : '↑'}</em>` : ''}</button>`).join('')}</div>${G.closeBtn()}</div></div>`);
    G.$('#modals').appendChild(m);
    const close = () => { m.classList.add('out'); setTimeout(() => m.remove(), 200); };
    G.$('[data-close]', m).onclick = close;
    G.$$('.so', m).forEach(b => b.onclick = () => { const k = b.dataset.k; if (G.S.sortBy.k === k) G.S.sortBy.dir *= -1; else G.S.sortBy = { k, dir: -1 }; G.save(); G.sfx('click'); close(); done(); });
  };
  G.petsScreen = function () {
    const S = G.SORTS.find(x => x.k === G.S.sortBy.k) || G.SORTS[3];
    const list = G.sortedOwned();
    const el = G.page('pets3', `<div class="v3head">${dexBtn()}<h1>ZOBS</h1>${missionsBtn()}<button class="v3sub" id="pSort">TRIER PAR ${S.n} ${G.S.sortBy.dir < 0 ? '↓' : '↑'}</button></div>
      <div class="v3scroll"><div class="pgrid">${list.map(s => G.petCard(s)).join('')}</div>
      <p class="v3hint">${list.length} créatures · ${G.SPECIES_LIST.length - list.length} à découvrir</p></div>`, 'pets');
    bindCorners(el);
    G.$('#pSort', el).onclick = () => G.sortSheet(() => G.petsScreen());
    G.$$('.pcard', el).forEach(c => c.onclick = () => { G.sfx('click'); G.creatureScreen(c.dataset.sid, () => G.petsScreen()); });
  };

  /* ================== FICHE CRÉATURE (écran principal) ================== */
  G.creatureScreen = function (sid, back) {
    const sp = G.SPECIES[sid], e = G.S.coll[sid]; if (!e) return;
    back = back || G.home;
    const st = G.calcStats(sid, e, { global: G.globalMods(null) });
    const ec = G.evoCheck(sid), ac = G.ascCheck(sid);
    const cap = G.lvlCap(e), atCap = e.lvl >= cap, need = atCap ? 0 : G.xpNeed(e.lvl) - e.xp;
    const effects = activeEffects(sid, e, st);
    const R = G.RARITY[sp.r];
    const el = G.page('cre3', `
      <div class="c3-head"><i>${G.CLASSES[sp.c].ico}</i><h1>${esc(G.formName(sid, e.stage).toUpperCase())}</h1></div>
      ${missionsBtn().replace('v3corner r', 'v3corner r dark')}
      <div class="c3-body">
        <div class="c3-left"><small>NIVEAU</small><b class="big">${e.lvl}</b><small class="lcap">/ ${cap}</small>
          <div class="c3-chips"><span style="color:${R.col}"><x-i class=ic-gem></x-i> ${R.n.toUpperCase()}</span><span>${G.TYPES[sp.t].ico} ${G.TYPES[sp.t].n.toUpperCase()}</span><span>${G.FACTIONS[sp.f].ico} ${esc(sp.f)}</span><span>${G.CLASSES[sp.c].ico} ${G.CLASSES[sp.c].n.toUpperCase()}</span>${G.roleTag(sp.c)}</div>
          <small>STADE</small><b class="roman">${G.ROMAN[e.evo]}</b></div>
        <div class="c3-spr idle" id="cSpr">${G.speciesSVG(sid, e.stage, { shiny: e.shiny })}</div>
        <div class="c3-bp"><span>PUISSANCE</span><b>${G.fmt(G.power(st))}</b></div>
        <div class="c3-asc">ASC. ${e.asc} ${G.ascStars(e.asc, 'big') || '<span class="astars big empty"><i>☆</i></span>'}</div>
        <div class="c3-gear">${Object.entries(G.SLOTS).map(([k, S]) => { const iid = e.items[k], it = iid && G.S.inv.find(i => i.iid === iid); return it ? `<button class="gslot r-${G.itR(it)}" data-slot="${k}"><span class="gs-lv">Niv${(it.lv || 0) + 1}</span><span class="gs-ico">${G.ITEMS[it.id].ico}</span><i>${S.ico}</i></button>` : `<button class="gslot empty" data-slot="${k}"><span class="gs-ico">＋</span><i>${S.ico}</i></button>`; }).join('')}</div>
        <div class="c3-actions">
          <div class="c3a-l">
            <button class="v3btn blue" id="cEvo">${ec.max ? 'STADE MAX' : '<x-i class=ic-arrowup></x-i> ÉVOLUER'}${ec.max ? '' : `<em class="badge"><x-i class=ic-crystal></x-i> ${G.res('cristal')}/${ec.R.cristal}</em>`}${ec.ok ? '<i class="bang">!</i>' : ''}</button>
            <button class="v3btn orange" id="cAsc">✦ ASCENSION${ac.max ? '' : `<em class="badge">${ac.objDone}/4</em>`}${ac.ok ? '<i class="bang">!</i>' : ''}</button>
          </div>
          <div class="c3a-r">
            <button class="c3-eff" id="cEff"><x-i class=ic-sparkle></x-i> ${effects.length} effets actifs</button>
            <div class="c3-icons"><button id="cVivid"><span>${e.shiny ? '<x-i class=ic-star></x-i>' : '<x-i class=ic-sparkle></x-i>'}</span><b>STYLE</b></button><button id="cStats"><span><x-i class=ic-chart></x-i></span><b>STATS</b></button><button id="cTrain"><span><x-i class=ic-dumbbell></x-i></span><b>ENTRAÎN.</b></button></div>
            <button class="v3btn teal" id="cLvl" ${atCap ? 'disabled' : ''}>${atCap ? 'MAX' : '<x-i class=ic-arrowup></x-i> NIVEAU'}<em class="badge ${atCap ? 'warn' : ''}">${atCap ? (e.asc < 5 ? 'Ascension requise' : 'Niveau max') : '<x-i class=ic-goutte></x-i> ' + G.fmtK(need)}</em></button>
          </div>
        </div>
      </div>
      <div class="c3-waves"></div>${G.closeBtn()}`, null);
    G.$('[data-close]', el)._back = back; G.$('[data-close]', el).onclick = () => back();
    bindCorners(el);
    const again = () => G.creatureScreen(sid, back);
    G.$('#cSpr', el).onclick = () => { const s = G.$('#cSpr', el); s.className = 'c3-spr'; void s.offsetWidth; s.classList.add('expr-happy', 'v-' + G.CLASSES[sp.c].vic); G.sfx('boing'); G.toast(`« ${esc(G.pick(sp.q))} »`); setTimeout(() => { s.className = 'c3-spr idle'; }, 1800); };
    G.$('#cEvo', el).onclick = () => G.evolveModal(sid, again);
    G.$('#cAsc', el).onclick = () => G.ascendModal(sid, again);
    G.$('#cStats', el).onclick = () => G.profile3(sid, again);
    G.$('#cTrain', el).onclick = () => G.trainingScreen('train', sid);
    G.$('#cVivid', el).onclick = () => { G.cosPicker(sid); };
    G.$('#cEff', el).onclick = () => G.alert(`<x-i class=ic-sparkle></x-i> Effets actifs (${effects.length})`, `<div class="effl">${effects.map(x => `<p>${x}</p>`).join('') || '<p class="muted">Aucun</p>'}</div>`);
    G.$('#cLvl', el).onclick = async () => {
      const i = await G.choose('<x-i class=ic-arrowup></x-i> Monter de niveau', `<p class="center">Niveau ${e.lvl} → ? · Tu as <x-i class=ic-goutte></x-i> <b>${G.fmtK(G.res('jus'))}</b> Goutte de sperme</p><p class="center muted">Prochain niveau : <x-i class=ic-goutte></x-i> ${G.fmtK(need)}</p>`, ['+1 niveau', '+5 niveaux', 'Maximum possible', 'Annuler']);
      if (i > 2 || i < 0) return;
      const n = G.levelWithJus(sid, i === 0 ? 1 : i === 1 ? 5 : 999);
      if (!n) { G.toast('Pas assez de <x-i class=ic-goutte></x-i> Goutte de sperme ! (coffre, donjons XP, récompenses)'); G.sfx('miss'); return; }
      G.sfx('level'); G.fx.burst(innerWidth / 2, innerHeight * 0.4, { color: ['#ff6fd8', '#fff'], n: 30, shape: 'star', gravity: -0.05 });
      G.toast(`<x-i class=ic-arrowup></x-i> +${n} niveau${n > 1 ? 'x' : ''} !`); G.save();
      await G.perkPrompt(sid); again();
    };
    G.$$('.gslot', el).forEach(b => b.onclick = () => {
      const slot = b.dataset.slot, iid = e.items[slot];
      if (iid) G.itemInfo(iid, again, sid); else G.gearPicker(sid, slot, again);
    });
  };
  function activeEffects(sid, e, st) {
    const out = [];
    for (const k in st.f) if (st.f[k]) out.push('<x-i class=ic-crystal></x-i> ' + G.flagName(k, st.f[k]));
    (e.perks || []).filter(Boolean).forEach(p => out.push('<x-i class=ic-star></x-i> Talent : ' + G.PERKS[p].n + ' — ' + G.PERKS[p].d));
    if (e.asc) out.push(`<x-i class=ic-star></x-i> Ascension ★${e.asc}`);
    if (e.evo >= 4) out.push('<x-i class=ic-sparkle></x-i> Passif éveillé (x1,5)');
    if (e.sf) out.push('<x-i class=ic-acorn></x-i> Forme secrète : +12% ATK/PV, compétences +10%');
    for (const k in G.TRAIN) { const ms = G.mastery((e.train || {})[k] || 0); if (ms) out.push(`<x-i class=ic-dumbbell></x-i> Maîtrise ${G.TRAIN[k].n} : ${G.MASTERY[ms]}`); }
    return out;
  }
  const _flagName = G.flagName;
  G.flagName = function (k, v) {
    const p = Math.round(v * 100);
    return ({ rampAtk: `+${p}% ATK par tour`, startEnergy: `+${Math.round(v)} jauge de Raideur au départ`, dmgUp: `+${p}% dégâts infligés`, gold: `+${p}% or`, reflect: `Renvoie ${p}%` })[k] || _flagName(k, v);
  };

  G.gearPicker = function (sid, slot, done) {
    const list = G.S.inv.filter(i => G.ITEMS[i.id].slot === G.slotType(slot)).sort((a, b) => G.RARITY[G.ITEMS[b.id].r].ord - G.RARITY[G.ITEMS[a.id].r].ord || (b.lv || 0) - (a.lv || 0));
    G.choose(`${G.SLOTS[slot].ico} Équiper : ${G.SLOTS[slot].n}`, list.length ? `<div class="igrid sm">${list.map(it => G.itemCard(it)).join('')}</div><p class="muted center small">Touche un objet pour l'équiper.</p>` : `<p class="center muted">Aucun objet « ${G.SLOTS[slot].n} » dans ton sac. Ouvre le coffre, bats des boss et fais des donjons !</p>`, ['Annuler'], (box, close) => {
      G.$$('.icard', box).forEach(c => c.onclick = () => { G.equip(sid, +c.dataset.iid, slot); G.sfx('coin'); close(); done(); });
    });
  };

  /* ================== ÉVOLUTION ================== */
  G.evolveModal = function (sid, done) {
    const e = G.S.coll[sid], c = G.evoCheck(sid), sc = G.secretCheck(sid);
    if (c.max) {
      if (G.SECRET_FORMS[sid] && !e.sf) return secretModal(sid, done);
      G.alert('<x-i class=ic-sparkle></x-i> Stade maximum', `<div class="center"><div class="ev-spr">${G.speciesSVG(sid, e.stage)}</div><p>${esc(G.formName(sid, e.stage))} a atteint le stade <b>VIII</b>. ${e.sf ? 'Sa forme secrète est débloquée !' : G.SECRET_FORMS[sid] ? '' : 'Aucune forme secrète connue... pour l\'instant.'}</p></div>`); return;
    }
    const nextStage = G.stageFromEvo(sid, c.s + 1);
    G.choose(`<x-i class=ic-arrowup></x-i> Évolution : stade ${G.ROMAN[c.s]} → ${G.ROMAN[c.s + 1]}`, `<div class="evo3">
      <div class="e3-row"><div class="e3-spr">${G.speciesSVG(sid, e.stage, { evo: c.s })}<b>${G.ROMAN[c.s]}</b></div><div class="e3-arrow">➜</div><div class="e3-spr next">${G.speciesSVG(sid, nextStage, { evo: c.s + 1 })}<b>${G.ROMAN[c.s + 1]}</b></div></div>
      ${nextStage !== e.stage ? `<p class="center e3-new"><x-i class=ic-star></x-i> NOUVELLE FORME : <b>${esc(G.formName(sid, nextStage))}</b></p>` : ''}
      <div class="e3-bonus">Bonus : <b>+7% PV/ATK/DÉF</b>, compétences +5%${G.EVO_BONUS[c.s + 1] ? ' · ' + G.EVO_BONUS[c.s + 1] : ''}</div>
      <div class="reqs">${c.checks.map(x => `<div class="rq ${x.ok ? 'ok' : ''}"><i>${x.ok ? '✓' : '✗'}</i>${esc(x.n)}</div>`).join('')}</div>
      <div class="e3-track">${G.ROMAN.slice(1).map((r, i) => `<span class="${i + 1 <= c.s ? 'done' : ''} ${i + 1 === c.s + 1 ? 'nx' : ''}">${r}</span>`).join('')}</div>
      ${G.SECRET_FORMS[sid] ? '<p class="muted center small"><x-i class=ic-acorn></x-i> Cette créature cache une ÉVOLUTION SECRÈTE au stade V...</p>' : ''}
    </div>`, [c.ok ? '<x-i class=ic-arrowup></x-i> ÉVOLUER' : '<x-i class=ic-lock></x-i> Conditions manquantes', 'Fermer']).then(async i => {
      if (i !== 0 || !c.ok) return;
      const from = G.speciesSVG(sid, e.stage, { evo: c.s }), fromN = G.formName(sid, e.stage);
      G.doEvolve(sid);
      await evoAnim(from, G.speciesSVG(sid, e.stage), `<b>${esc(fromN)}</b> atteint le stade <b>${G.ROMAN[e.evo]}</b> !${nextStage !== G.stageFromEvo(sid, c.s) ? `<br>Il devient <b>${esc(G.formName(sid, e.stage))}</b> !` : ''}`);
      done && done();
    });
  };
  async function secretModal(sid, done) {
    const SF = G.SECRET_FORMS[sid], c = G.secretCheck(sid);
    const i = await G.choose('<x-i class=ic-acorn></x-i> ÉVOLUTION SECRÈTE', `<div class="evo3 secret"><div class="e3-row"><div class="e3-spr">${G.speciesSVG(sid, G.S.coll[sid].stage, { sf: false })}</div><div class="e3-arrow">➜</div><div class="e3-spr next">${c.ok ? G.creatureSVG(Object.assign(G.lookFor(sid, G.S.coll[sid].stage), SF.lk)) : G.speciesSVG(sid, G.S.coll[sid].stage, { silhouette: true })}</div></div>
      <p class="center"><b>${c.ok ? esc(SF.n) : '???'}</b></p><div class="reqs">${c.checks.map(x => `<div class="rq ${x.ok ? 'ok' : ''}"><i>${x.ok ? '✓' : '✗'}</i>${esc(x.n)}</div>`).join('')}</div><p class="muted center small">Forme secrète : nouveau look, +12% ATK/PV, compétences +10%.</p></div>`, [c.ok ? '<x-i class=ic-acorn></x-i> RÉVÉLER' : '<x-i class=ic-lock></x-i> Conditions manquantes', 'Fermer']);
    if (i !== 0 || !c.ok) return;
    const from = G.speciesSVG(sid, G.S.coll[sid].stage, { sf: false });
    G.doSecret(sid);
    await evoAnim(from, G.speciesSVG(sid, G.S.coll[sid].stage), `Forme secrète révélée : <b>${esc(SF.n)}</b> !`, true);
    done && done();
  }
  async function evoAnim(fromHtml, toHtml, text, secret) {
    const m = G.h(`<div class="modal-wrap evo-wrap ${secret ? 'secret' : ''}"><div class="evo-rays"></div><div class="evo-anim"><div class="evo-a">${fromHtml}</div><div class="evo-b">${toHtml}</div><div class="evo-txt">Hein ?! Quelque chose se passe...</div></div></div>`);
    G.$('#modals').appendChild(m);
    G.sfx('magic');
    for (let i = 0; i < 6; i++) { await G.sleep(260); G.fx.burst(innerWidth / 2, innerHeight * 0.4, { color: ['#fff', secret ? '#ffd23f' : '#9fe0ff'], n: 10, speed: 6, shape: 'star' }); }
    G.flash('#fff'); G.sfx('rare'); G.shake(true);
    m.querySelector('.evo-anim').classList.add('done');
    m.querySelector('.evo-txt').innerHTML = text;
    G.fx.confetti(secret ? 200 : 120);
    await new Promise(r => { m.onclick = r; setTimeout(r, 3500); });
    m.classList.add('out'); setTimeout(() => m.remove(), 220);
  }
  G.evoAnim = evoAnim;

  /* ================== ASCENSION ================== */
  G.ascendModal = function (sid, done) {
    const e = G.S.coll[sid], c = G.ascCheck(sid);
    const stars = Array.from({ length: 5 }, (_, i) => `<i class="${i < e.asc ? 'on' : ''}" style="--c:${G.ASC_COL[i + 1]}">★</i>`).join('');
    G.choose('✦ ASCENSION', `<div class="asc3"><div class="a3-spr">${G.speciesSVG(sid, e.stage)}</div><div class="a3-stars">${stars}</div>
      <p class="center muted small">L'ascension ne change pas la forme : elle repousse les limites (niveau max, stats, entraînement) et débloque des bonus passifs.</p>
      <div class="a3-ranks">${G.ASC_BONUS.map((b, i) => `<div class="a3r ${i < e.asc ? 'done' : i === e.asc ? 'next' : ''}"><b style="color:${G.ASC_COL[i + 1]}">${b.n}</b><span>${b.d}</span></div>`).join('')}</div>
      ${c.max ? '<p class="center"><b>✦ Ascension maximale atteinte ! ✦</b></p>' : `<div class="dt-h">Objectifs pour ★${c.a + 1}</div><div class="reqs">${c.checks.map(x => `<div class="rq ${x.ok ? 'ok' : ''}"><i>${x.ok ? '✓' : '✗'}</i>${esc(x.n)}</div>`).join('')}</div>`}
    </div>`, [c.max ? 'Fermer' : c.ok ? '✦ ASCENSIONNER' : '<x-i class=ic-lock></x-i> Objectifs manquants', ...(c.max ? [] : ['Fermer'])]).then(async i => {
      if (c.max || i !== 0 || !c.ok) return;
      G.doAscend(sid);
      const m = G.h(`<div class="modal-wrap asc-wrap"><div class="asc-pillar" style="--c:${G.ASC_COL[e.asc]}"></div><div class="asc-spr">${G.speciesSVG(sid, e.stage)}</div><div class="asc-txt">ASCENSION ★${e.asc}<small>${esc(G.ASC_BONUS[e.asc - 1].n)}</small></div></div>`);
      G.$('#modals').appendChild(m); G.sfx('boss'); G.flash(G.ASC_COL[e.asc]);
      setTimeout(() => { G.sfx('rare'); G.fx.confetti(150); }, 700);
      await new Promise(r => { m.onclick = r; setTimeout(r, 3200); });
      m.classList.add('out'); setTimeout(() => m.remove(), 220);
      done && done();
    });
  };

  /* ================== PROFIL (stats & compétences) ================== */
  G.profile3 = function (sid, back) {
    const sp = G.SPECIES[sid], e = G.S.coll[sid], st = G.calcStats(sid, e, { global: G.globalMods(null) });
    const P = G.PASSIVES[sp.ps];
    const forms = [0].concat((sp.evo || []).map((_, i) => i + 1));
    const max = { hp: 4000, atk: 900, def: 700, spd: 400, crit: 1 };
    const statRow = (ico, n, v, k, fmt) => `<div class="p3s"><i>${ico}</i><b>${n}</b><span>${fmt || G.fmt(v)}</span><div class="p3s-bar"><s style="width:${Math.min(100, v / max[k] * 100)}%"></s></div></div>`;
    const skills = G.skillsFor(sid, e.stage);
    const el = G.page('prof3', `<div class="p3-head"><i>${G.CLASSES[sp.c].ico}</i><h1>${esc(G.formName(sid, e.stage).toUpperCase())}</h1></div>
      <div class="v3scroll">
        <div class="p3-forms">${forms.map(f => `<div class="pf ${f === e.stage ? 'on' : ''} ${G.S.dex.caught[G.formKey(sid, f)] ? '' : 'lock'}">${G.speciesSVG(sid, f, { silhouette: !G.S.dex.caught[G.formKey(sid, f)], plain: true })}</div>`).join('')}${G.SECRET_FORMS[sid] ? `<div class="pf ${e.sf ? '' : 'lock'}">${e.sf ? G.speciesSVG(sid, e.stage) : G.speciesSVG(sid, e.stage, { silhouette: true })}</div>` : ''}</div>
        <div class="p3-badges"><span><x-i class=ic-gem></x-i> ${G.RARITY[sp.r].n.toUpperCase()}</span><span>${G.TYPES[sp.t].ico} ${G.TYPES[sp.t].n.toUpperCase()}</span><span>${G.FACTIONS[sp.f].ico} ${esc(G.FACTIONS[sp.f].n)}</span><span>${G.CLASSES[sp.c].ico} ${G.CLASSES[sp.c].n.toUpperCase()}</span>${G.roleTag(sp.c)}</div>
        <p class="p3-role">${G.ROLES[G.roleOf(sp.c)].d}</p>
        <div class="p3-sec">≋ CAPACITÉ PASSIVE</div>
        <div class="p3-card"><div class="p3-pass">${esc(P.n.toUpperCase())}</div><p>${esc(P.d)}${e.evo >= 4 ? ' <b class="up">(éveillé x1,5)</b>' : ''}</p></div>
        <div class="p3-sec"><x-i class=ic-chart></x-i> STATS</div>
        <div class="p3-card">${statRow('<x-i class=ic-heart></x-i>', 'ENDURANCE', st.hp, 'hp')}${statRow('<x-i class=ic-bolt></x-i>', 'ATTAQUE', st.atk, 'atk')}${statRow('<x-i class=ic-shield></x-i>', 'DÉFENSE', st.def, 'def')}${statRow('<x-i class=ic-cloud></x-i>', 'VITESSE', st.spd, 'spd')}${statRow('<x-i class=ic-target></x-i>', 'CRITIQUE', st.crit, 'crit', (st.crit * 100).toFixed(1) + '%')}</div>
        <div class="p3-sec"><x-i class=ic-ticket></x-i> COMPÉTENCES</div>
        <div class="p3-card">${skills.map((s, i) => `<div class="p3k ${!s.ult && !G.skillUnlocked(e, i) ? 'locked' : ''}"><div class="p3k-ico" style="--c:${G.TYPES[s.el || sp.t].col}">${s.ult ? '<x-i class=ic-fire></x-i>' : s.heal ? '<x-i class=ic-regen></x-i>' : s.sh ? '<x-i class=ic-shield></x-i>' : s.st && !s.p ? '<x-i class=ic-sparkle></x-i>' : i === 0 ? '<x-i class=ic-atkup></x-i>' : '<x-i class=ic-burst></x-i>'}</div><div class="p3k-t"><b>${esc(s.n)}</b><span>${esc(s.d)}${s.pt ? '' : ''}</span>${!s.ult && !G.skillUnlocked(e, i) ? `<small class="p3k-lock"><x-i class=ic-lock></x-i> ${G.SKILL_UNLOCK[i].n}</small>` : ''}</div>${s.ult ? '<em class="kb ult">ULT</em>' : s.heal ? `<em class="kb heal"><x-i class=ic-regen></x-i> ${Math.round(s.heal * st.atk * 1.3 * st.heal * s.pw)}</em>` : s.cd ? `<em class="kb"><x-i class=ic-hourglass></x-i> ${s.cd}</em>` : `<em class="kb dmg"><x-i class=ic-bolt></x-i> ${Math.round((s.p || 0) * s.pw * 100)}%</em>`}</div>`).join('')}</div>
        <div class="p3-sec"><x-i class=ic-scroll></x-i> HISTOIRE</div>
        <div class="p3-card"><p><b>${esc(sp.pers)}</b></p><p class="dt-desc">${esc(sp.d)}</p><p class="dt-quote">« ${esc(sp.q[0])} »</p>
          <button class="v3btn blue" id="pOld">Talents, équipement & détails complets</button></div>
        <div style="height:120px"></div>
      </div><div class="c3-waves"></div>${G.closeBtn()}`, null);
    G.$('[data-close]', el).onclick = () => (back || G.home)();
    G.$('#pOld', el).onclick = () => G.creatureDetail(sid, () => G.profile3(sid, back));
  };
})(window.G);
