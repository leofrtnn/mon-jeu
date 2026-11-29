/* =========================================================
   CHIBRE QUEST — Écrans : titre, QG, Bitedex, équipe, sac, arbre,
   distributeur, quêtes, succès, classement, paramètres
   ========================================================= */
(function (G) {
  'use strict';

  /* ================== CHARGEMENT ================== */
  G.splash = function (cb) {
    const msgs = ['Gonflage des bourses...', 'Polissage des glands...', 'Repassage des slips...', 'Calibrage de la raideur...', 'Négociation avec le Seigneur Débandade...', 'Comptage des poils (1 sur 4 milliards)...', 'Réveil de La Teub... (ça peut prendre du temps)'];
    const scr = G.h(`<div class="screen splash">${G.biomeBG(4)}<div class="sp-box"><div class="sp-spr">${G.speciesSVG('kiki', 0)}</div><div class="sp-logo">CHIBRE<b>QUEST</b></div><div class="sp-bar"><i id="spBar"></i></div><div class="sp-msg" id="spMsg">${msgs[0]}</div></div></div>`);
    G.setScreen(scr, 'fade');
    let k = 0; const steps = 5;
    const iv = setInterval(() => {
      k++; const bar = G.$('#spBar'), m = G.$('#spMsg');
      if (bar) bar.style.width = Math.min(100, k / steps * 100) + '%';
      if (m) m.textContent = msgs[Math.min(msgs.length - 1, k + Math.floor(Math.random() * 2))];
      if (k >= steps) { clearInterval(iv); setTimeout(cb, 250); }
    }, 260);
  };

  /* ================== TITRE ================== */
  G.title = function () {
    const show = ['jeanmichel', 'popaul', 'quequette', 'bigorneau', 'kiki'];
    const scr = G.h(`<div class="screen title-screen">${G.biomeBG(4)}
      <div class="ts-float">${['zizi', 'trique', 'glandalf', 'paf', 'chibrator', 'biroute'].map((s, i) => `<div class="tsf" style="--i:${i}">${G.speciesSVG(s, 0)}</div>`).join('')}</div>
      <div class="ts-main">
        <div class="logo" id="logo"><span class="l1">CHIBRE</span><span class="l2">QUEST</span><span class="l3">Les Donjons du Zob Éternel</span></div>
        <div class="ts-heroes">${show.map((s, i) => `<div class="tsh" style="--i:${i}">${G.speciesSVG(s, i === 0 ? 1 : 0)}</div>`).join('')}</div>
        <button class="btn big primary pulse" id="tsPlay">► JOUER</button>
        <div class="ts-foot">Un RPG 100% absurde · v5.0</div>
      </div></div>`);
    G.setScreen(scr, 'fade');
    let taps = 0;
    G.$('#logo').onclick = () => {
      taps++; G.sfx('boing');
      const l = G.$('#logo'); l.classList.remove('boing'); void l.offsetWidth; l.classList.add('boing');
      if (taps === 7 && !G.S.codes.logo) { G.S.codes.logo = 1; G.S.gems += 77; G.save(); G.toast('<x-i class=ic-egg></x-i> Easter egg : tu as tapoté le gland 7 fois. +77 <x-i class=ic-gem></x-i>. Bizarre, mais bravo.', 'gold'); }
    };
    G.$('#tsPlay').onclick = () => { G.sfx('win'); if (!G.S.starter) G.intro(); else G.hub(); };
  };

  /* ================== INTRO + STARTERS ================== */
  G.intro = async function () {
    await G.dialog('jeanmichel', 'Jean-Michel Le Gland', G.LORE);
    await G.dialog('jeanmichel', 'Jean-Michel Le Gland', "Je t'offre trois compagnons pour commencer : Zboub le costaud, Popaul l'énervé et Kiki l'infirmier. Et tu peux choisir un quatrième ami en bonus !");
    ['zboub', 'popaul', 'kiki'].forEach(s => G.addCreature(s, { shiny: false }));
    const opts = ['zizi', 'quequette', 'biroute'];
    const i = await G.choose('Choisis ton compagnon bonus', `<div class="starter-pick">${opts.map(s => { const sp = G.SPECIES[s]; return `<div class="stp">${G.speciesSVG(s, 0)}<b>${sp.n}</b><span>${G.CLASSES[sp.c].ico} ${G.CLASSES[sp.c].n}</span><small>${G.esc(sp.pers)}</small></div>`; }).join('')}</div>`, opts.map(s => G.SPECIES[s].n));
    const pick = opts[i] || opts[0];
    const r = G.addCreature(pick, { shiny: false });
    G.S.team = ['zboub', 'popaul', 'kiki', pick];
    G.S.starter = true; G.save(true);
    await G.revealCreature(pick, r, 'Bienvenue dans l\'équipe !');
    await G.dialog('kiki', 'Kiki', "Le Seigneur Débandade nous attend au bout de 5 donjons. On commence par Les Caleçons Humides. Lance une EXPÉDITION depuis le QG ! Et récupère ta récompense quotidienne, il y a des gemmes pour le Distributeur ! <x-i class=ic-gem></x-i>");
    G.hub();
  };

  /* ================== QG (HUB) ================== */
  G.hub = function () {
    G.refreshQuests();
    if (!G.S.team.length) G.S.team = Object.keys(G.S.coll).slice(0, 4);
    const run = G.S.run;
    const questReady = G.S.quests.list.some(q => !q.claimed && G.questProg(q) >= q.v);
    const achReady = Object.values(G.S.ach).some(a => !a.claimed);
    const total = G.SPECIES_LIST.length, owned = Object.keys(G.S.coll).length;
    const perkReady = Object.keys(G.S.coll).some(s => G.pendingPerk(s) >= 0 || G.canEvolve(s));
    const scr = G.h(`<div class="screen hub">${G.biomeBG(Math.min(4, Math.max(0, (G.S.stats.maxFloor || 1) - 1)))}
      ${G.topbar('<span class="mini-logo">CHIBRE<b>QUEST</b></span>', false, '<button class="btn-icon" id="hSet"><x-i class=ic-gear></x-i></button>')}
      <div class="hub-hero" id="hTeam">
        <div class="hh-podium">${G.S.team.map((s, i) => G.S.coll[s] ? `<div class="hh-c" style="--i:${i}">${G.speciesSVG(s, G.S.coll[s].stage, { shiny: G.S.coll[s].shiny })}<span>${G.esc(G.formName(s, G.S.coll[s].stage))} · ${G.S.coll[s].lvl}</span></div>` : '').join('')}</div>
        <div class="hh-label"><x-i class=ic-people></x-i> Équipe principale — toucher pour modifier</div>
      </div>
      <div class="hub-main">
        ${run ? `<button class="btn huge primary pulse" id="hCont">► CONTINUER<small>Étage ${run.floor} · ${G.BIOMES[run.floor - 1].n} · <x-i class=ic-coin></x-i>${run.gold}</small></button>` :
        `<button class="btn huge primary pulse" id="hPlay"><x-i class=ic-sword></x-i> EXPÉDITION<small>${G.S.maxAsc ? '<x-i class=ic-fire></x-i> Raideur max ' + G.S.maxAsc : 'Partir sauver Slipland'}</small></button>`}
        <div class="hub-grid">
          <button class="tile" id="hDex"><span class="ti"><x-i class=ic-book></x-i></span><b>Bitedex</b><small>${owned}/${total}</small>${perkReady ? '<i class="dot"></i>' : ''}</button>
          <button class="tile" id="hGacha"><span class="ti"><x-i class=ic-dice></x-i></span><b>Distributeur</b><small>Invocations</small></button>
          <button class="tile" id="hBag"><span class="ti"><x-i class=ic-bag></x-i></span><b>Sac</b><small>${G.S.inv.length} objets</small></button>
          <button class="tile" id="hTree"><span class="ti"><x-i class=ic-tree></x-i></span><b>Arbre</b><small>Améliorations</small></button>
          <button class="tile" id="hQuest"><span class="ti"><x-i class=ic-scroll></x-i></span><b>Quêtes</b><small>& cadeau du jour</small>${questReady || G.dailyAvailable() ? '<i class="dot"></i>' : ''}</button>
          <button class="tile" id="hAch"><span class="ti"><x-i class=ic-trophy></x-i></span><b>Succès</b><small>${Object.keys(G.S.ach).length}/${G.ACHIEVEMENTS.length}</small>${achReady ? '<i class="dot"></i>' : ''}</button>
          <button class="tile" id="hRank"><span class="ti"><x-i class=ic-chart></x-i></span><b>Classement</b><small>Record ${G.fmt(G.S.stats.bestScore || 0)}</small></button>
          <button class="tile" id="hLore"><span class="ti"><x-i class=ic-book></x-i></span><b>Lore</b><small>Slipland</small></button>
          <button class="tile wide" id="hWard"><span class="ti"><x-i class=ic-hat></x-i></span><b>Garde-robe</b><small>${Object.keys(G.S.cosOwned).length} cosmétiques</small></button>
        </div>
        <div class="hub-tip"><x-i class=ic-sparkle></x-i> ${G.pick(G.TIPS)}</div>
      </div></div>`);
    G.setScreen(scr, 'fade');
    const on = (id, fn) => { const e = G.$('#' + id); if (e) e.onclick = () => { G.sfx('click'); fn(); }; };
    on('hTeam', () => G.teamScreen());
    on('hPlay', () => G.prepScreen());
    on('hCont', () => G.resumeRun());
    on('hDex', () => G.dexScreen());
    on('hGacha', () => G.gachaScreen());
    on('hBag', () => G.bagScreen());
    on('hTree', () => G.treeScreen());
    on('hQuest', () => G.questScreen());
    on('hAch', () => G.achScreen());
    on('hRank', () => G.rankScreen());
    on('hLore', () => G.loreScreen());
    on('hSet', () => G.settingsScreen());
    on('hWard', () => G.wardrobeScreen());
    if (G.dailyAvailable() && !G.dailyShownThisSession) { G.dailyShownThisSession = true; setTimeout(() => G.dailyPopup(), 450); }
  };

  /* ================== GARDE-ROBE ================== */
  let wardSid = null;
  G.wardrobeScreen = function () {
    const owned = Object.keys(G.S.coll);
    if (!wardSid || !G.S.coll[wardSid]) wardSid = G.S.team[0] || owned[0];
    const e = G.S.coll[wardSid];
    const cos = e.cos || {};
    const scr = G.h(`<div class="screen page">${G.biomeBG(2)}${G.topbar('<x-i class=ic-hat></x-i> Garde-robe')}
      <div class="ward-top"><div class="ward-spr">${G.speciesSVG(wardSid, e.stage, { shiny: e.shiny })}</div><div class="ward-name">${G.esc(G.formName(wardSid, e.stage))}</div></div>
      <div class="chips" id="wChar">${owned.map(s => `<button class="chip ${s === wardSid ? 'on' : ''}" data-s="${s}">${G.esc(G.formName(s, G.S.coll[s].stage))}</button>`).join('')}</div>
      <div class="page-b">
        <div class="card-p"><h3><x-i class=ic-hat></x-i> Chapeaux</h3><div class="ward-grid">
          <button class="wi ${!cos.hat ? 'on' : ''}" data-hat=""><div class="wi-spr">${G.speciesSVG(wardSid, e.stage, { shiny: e.shiny, cos: { dye: cos.dye } })}</div><b>Original</b></button>
          ${G.HATS.map(hh => { const own = G.S.cosOwned['hat_' + hh.id]; return `<button class="wi ${cos.hat === hh.id ? 'on' : ''} ${own ? '' : 'lock'}" data-hat="${hh.id}"><div class="wi-spr">${G.speciesSVG(wardSid, e.stage, { shiny: e.shiny, cos: { hat: hh.id, dye: cos.dye } })}</div><b>${hh.n}</b><small>${own ? 'Possédé' : hh.boss ? '<x-i class=ic-crown></x-i> Boss : ' + G.BOSSES[hh.boss].n : '<x-i class=ic-gem></x-i> ' + hh.cost}</small></button>`; }).join('')}
        </div></div>
        <div class="card-p"><h3><x-i class=ic-sparkle></x-i> Teintures</h3>${e.shiny ? '<p class="muted">Les créatures dorées ne peuvent pas être teintes (elles sont déjà parfaites).</p>' : ''}<div class="ward-grid">
          <button class="wi ${cos.dye === undefined || cos.dye === null ? 'on' : ''}" data-dye=""><div class="wi-spr">${G.speciesSVG(wardSid, e.stage, { cos: { hat: cos.hat } })}</div><b>Couleur d'origine</b></button>
          ${G.DYES.map((dd, i) => { const own = G.S.cosOwned['dye_' + i]; const shift = (dd.v - G.lookFor(wardSid, e.stage).h + 360) % 360; return `<button class="wi ${cos.dyeId === i ? 'on' : ''} ${own ? '' : 'lock'}" data-dye="${i}"><div class="wi-spr">${G.speciesSVG(wardSid, e.stage, { cos: { hat: cos.hat, dye: shift } })}</div><b>${dd.n}</b><small>${own ? 'Possédé' : '<x-i class=ic-gem></x-i> ' + dd.cost}</small></button>`; }).join('')}
        </div></div>
      </div></div>`);
    G.setScreen(scr, 'fade'); G.bindBack(scr);
    G.$$('#wChar .chip', scr).forEach(c => c.onclick = () => { wardSid = c.dataset.s; G.sfx('click'); G.wardrobeScreen(); });
    const buy = async (key, cost, n) => {
      if (G.S.cosOwned[key]) return true;
      if (cost === undefined) { G.toast('<x-i class=ic-lock></x-i> Ce cosmétique se gagne en battant son boss !'); return false; }
      const i = await G.choose('Acheter ?', `<p class="center">${n} pour <b><x-i class=ic-gem></x-i> ${cost}</b> ? Utilisable sur toutes tes créatures.</p>`, ['Acheter', 'Annuler']);
      if (i !== 0) return false;
      if (G.S.gems < cost) { G.toast('Pas assez de <x-i class=ic-gem></x-i>'); G.sfx('miss'); return false; }
      G.S.gems -= cost; G.unlockCos(key); G.sfx('rare'); return true;
    };
    G.$$('[data-hat]', scr).forEach(b => b.onclick = async () => {
      const id = b.dataset.hat; e.cos = e.cos || {};
      if (id) { const hh = G.HATS.find(x => x.id === id); if (!(await buy('hat_' + id, hh.cost, hh.n))) return; e.cos.hat = id; } else delete e.cos.hat;
      G.save(); G.sfx('click'); G.wardrobeScreen();
    });
    G.$$('[data-dye]', scr).forEach(b => b.onclick = async () => {
      if (e.shiny) return;
      const v = b.dataset.dye; e.cos = e.cos || {};
      if (v !== '') { const dd = G.DYES[+v]; if (!(await buy('dye_' + v, dd.cost, dd.n))) return; e.cos.dye = (dd.v - G.lookFor(wardSid, e.stage).h + 360) % 360; e.cos.dyeId = +v; }
      else { delete e.cos.dye; delete e.cos.dyeId; }
      G.save(); G.sfx('click'); G.wardrobeScreen();
    });
  };
  G.cosPicker = function (sid, done) { wardSid = sid; document.querySelectorAll('.detail-wrap').forEach(m => m.remove()); G.wardrobeScreen(); };

  /* ================== RÉCOMPENSE QUOTIDIENNE ================== */
  G.dailyPopup = async function () {
    const streak = G.S.daily.streak, nextIdx = (G.S.daily.last && (() => { const y = new Date(); y.setDate(y.getDate() - 1); return G.S.daily.last === y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate(); })()) ? streak % 7 : 0;
    const cal = G.DAILY_REWARDS.map((r, i) => `<div class="dday ${i < nextIdx ? 'got' : i === nextIdx ? 'today' : ''}"><small>J${i + 1}</small><b><x-i class=ic-gem></x-i>${r.gems}</b>${r.poils ? `<span><x-i class=ic-poil></x-i>${r.poils}</span>` : ''}${r.item ? `<span><x-i class=ic-gift></x-i>${G.RARITY[r.item].n}</span>` : ''}</div>`).join('');
    const i = await G.choose('<x-i class=ic-gift></x-i> Cadeau du jour', `<p class="center">Connecte-toi chaque jour pour de meilleures récompenses ! Série actuelle : <b>${streak}</b> <x-i class=ic-fire></x-i></p><div class="dcal">${cal}</div>`, ['Récupérer !', 'Plus tard']);
    if (i !== 0) return;
    const res = G.claimDaily(); if (!res) return;
    G.sfx('rare'); G.fx.confetti(60); G.updateCur();
    G.toast(`<x-i class=ic-gift></x-i> +${res.r.gems} <x-i class=ic-gem></x-i>${res.r.poils ? ` +${res.r.poils} <x-i class=ic-poil></x-i>` : ''}${res.itemId ? ` + ${G.ITEMS[res.itemId].ico} ${G.ITEMS[res.itemId].n}` : ''}`, 'gold');
    if (G.$('.hub')) G.hub();
  };

  /* ================== LORE ================== */
  G.loreScreen = function () {
    const scr = G.h(`<div class="screen page">${G.biomeBG(2)}${G.topbar('<x-i class=ic-book></x-i> Lore de Slipland')}
      <div class="page-b">
        <div class="card-p"><h3>L'histoire</h3><p>${G.LORE}</p></div>
        <div class="card-p"><h3>Les Factions</h3>${Object.values(G.FACTIONS).map(f => `<p><b>${f.ico} ${f.n}</b> — ${f.d}<br><small class="muted">Synergie : ${Object.entries(f.bonus).map(([k, v]) => `+${Math.round(v * 100)}% ${G.statName(k)}`).join(', ')} (x1.2 avec 3 membres)</small></p>`).join('')}</div>
        <div class="card-p"><h3>Le Cycle des Éléments</h3><div class="type-cycle">${Object.entries(G.TYPES).map(([k, t]) => `<div class="tc"><span style="background:${t.col}">${t.ico}</span><b>${t.n}</b> bat <b>${G.TYPES[t.beats].ico} ${G.TYPES[t.beats].n}</b><small>${t.why}</small></div>`).join('')}</div><p class="muted">Avantage = dégâts x2. Désavantage = dégâts x0,5.</p></div>
        <div class="card-p"><h3>Les Classes</h3>${Object.values(G.CLASSES).map(c => `<p><b>${c.ico} ${c.n}</b> — PV ${c.hp}, ATK ${c.atk}, DÉF ${c.def}, VIT ${c.spd}</p>`).join('')}</div>
        <div class="card-p"><h3><x-i class=ic-burst></x-i> Les Combos</h3>${G.COMBOS.map(c => `<p>${c.ico} <b>${c.n}</b> : ${c.d}</p>`).join('')}</div>
        <div class="card-p"><h3><x-i class=ic-fire></x-i> Jauge de Raideur & Ultimes</h3><p>Chaque action, coup reçu, critique, combo et ennemi vaincu remplit la jauge. Pleine, elle permet de lancer l'ULTIME d'un de tes compagnons.</p>${Object.entries(G.ULTS).map(([k, u]) => `<p>${G.CLASSES[k].ico} <b>${u.n}</b> : ${u.d}</p>`).join('')}</div>
        <div class="card-p"><h3><x-i class=ic-crown></x-i> Les Boss</h3><p>Chaque boss a 3 phases (à 66% et 33% de PV) et prépare une attaque dévastatrice annoncée un tour à l'avance. Interromps-la avec une <b>Mollesse</b> ou en lui infligeant <b>20% de ses PV</b> !</p></div>
        <div class="card-p"><h3><x-i class=ic-cloud></x-i> La Météo des Étages</h3>${Object.values(G.WEATHER).map(w => `<p>${w.ico} <b>${w.n}</b> : ${w.d}</p>`).join('')}</div>
        <div class="card-p"><h3>Les Statuts</h3>${Object.values(G.STATUS).map(s => `<p>${s.ico} <b>${s.n}</b> : ${s.d}</p>`).join('')}</div>
        <div class="card-p"><h3>Les Donjons</h3>${G.BIOMES.map((b, i) => `<p><b>${i + 1}. ${b.n}</b> — ${b.sub}<br><small class="muted">Gardien : ${G.BOSSES[b.boss].n}</small></p>`).join('')}</div>
      </div></div>`);
    G.setScreen(scr, 'fade'); G.bindBack(scr);
  };

  /* ================== BITEDEX ================== */
  let dexFilter = 'all';
  G.dexScreen = function () {
    const list = G.SPECIES_LIST.slice().sort((a, b) => G.RARITY[a.r].ord - G.RARITY[b.r].ord);
    const forms = list.reduce((a, s) => a + 1 + (s.evo ? s.evo.length : 0), 0);
    const caught = Object.keys(G.S.dex.caught).length, shinies = Object.keys(G.S.dex.shiny).length;
    const filt = list.filter(s => dexFilter === 'all' || (dexFilter === 'own' ? G.S.coll[s.id] : s.r === dexFilter || G.CLASSES[dexFilter] && s.c === dexFilter));
    const scr = G.h(`<div class="screen page">${G.biomeBG(1)}${G.topbar('<x-i class=ic-book></x-i> Bitedex')}
      <div class="dex-stats"><span>Espèces <b>${Object.keys(G.S.coll).length}/${list.length}</b></span><span>Formes <b>${caught}/${forms}</b></span><span>Dorées <b>${shinies}/${list.length}</b></span></div>
      <div class="chips" id="dexF">${[['all', 'Tous'], ['own', 'Possédés'], ['C', 'Commun'], ['R', 'Rare'], ['E', 'Épique'], ['L', 'Légendaire'], ['M', 'Mythique'], ['S', 'Secret']].concat(Object.entries(G.CLASSES).map(([k, c]) => [k, c.ico])).map(([k, n]) => `<button class="chip ${dexFilter === k ? 'on' : ''}" data-f="${k}">${n}</button>`).join('')}</div>
      <div class="page-b">
      <div class="dex-miles">${G.DEX_REWARDS.map((r, i) => { const own = Object.keys(G.S.coll).filter(k => !G.SPECIES[k].secret).length; const ok = own >= r.n, cl = G.S.dexClaimed[i]; return `<button class="dm ${cl ? 'cl' : ok ? 'ok' : ''}" data-dm="${i}" ${ok && !cl ? '' : 'disabled'}><b>${r.n}</b><small>${cl ? '<x-i class=ic-check></x-i>' : `<x-i class=ic-gem></x-i>${r.gems}${r.hat ? ' <x-i class=ic-hat></x-i>' : ''}${r.item ? ' <x-i class=ic-gift></x-i>' : ''}`}</small></button>`; }).join('')}</div>
      <div class="fac-row">${Object.entries(G.FACTIONS).map(([k, f]) => { const sp = G.factionSpecies(k), own = sp.filter(x => G.S.coll[x.id]).length; return `<div class="fac ${own >= sp.length ? 'done' : ''}" title="${G.esc(f.n)}">${f.ico}<small>${own}/${sp.length}</small></div>`; }).join('')}<span class="muted small">Faction complète = +5% stats pour ses membres</span></div>
      <div class="cgrid">${filt.map(s => G.cardHTML(s.id)).join('')}</div>
      <p class="muted center">Plus de ${forms * 2 * G.NATURES.length} variantes possibles (formes × dorées × personnalités) !</p></div></div>`);
    G.setScreen(scr, 'fade'); G.bindBack(scr);
    G.$$('#dexF .chip', scr).forEach(c => c.onclick = () => { dexFilter = c.dataset.f; G.sfx('click'); G.dexScreen(); });
    G.$$('.ccard', scr).forEach(c => c.onclick = () => { G.sfx('click'); G.creatureDetail(c.dataset.sid, () => G.dexScreen()); });
    G.$$('[data-dm]', scr).forEach(b => b.onclick = async () => {
      const i = +b.dataset.dm, r = G.DEX_REWARDS[i]; if (G.S.dexClaimed[i]) return;
      G.S.dexClaimed[i] = 1; G.S.gems += r.gems;
      let extra = '';
      if (r.hat) { G.unlockCos('hat_' + r.hat); extra += `<p class="center"><x-i class=ic-hat></x-i> Chapeau : <b>${G.HATS.find(h => h.id === r.hat).n}</b></p>`; }
      if (r.item) { const it = G.randomItemOfRarity(r.item); G.giveItem(it); extra += G.itemRow(it); }
      G.save(); G.sfx('rare'); G.fx.confetti(70);
      await G.alert(`<x-i class=ic-book></x-i> Palier ${r.n} espèces !`, `<p class="center big"><x-i class=ic-gem></x-i> +${r.gems}</p>${extra}`);
      G.dexScreen();
    });
  };

  /* ================== FICHE CRÉATURE ================== */
  G.creatureDetail = function (sid, onClose, opt = {}) {
    const sp = G.SPECIES[sid], e = G.S.coll[sid], R = G.RARITY[sp.r];
    const m = G.h(`<div class="modal-wrap detail-wrap"><div class="detail r-${sp.r}"></div></div>`);
    G.$('#modals').appendChild(m);
    const close = () => { m.classList.add('out'); setTimeout(() => m.remove(), 220); if (onClose) onClose(); };
    const draw = () => {
      const d = G.$('.detail', m);
      if (!e) {
        const seen = Object.keys(G.S.dex.seen).some(k => k.startsWith(sid + '_'));
        d.innerHTML = `<button class="btn-icon dt-close">✕</button><div class="dt-spr">${G.speciesSVG(sid, 0, { silhouette: !seen })}</div>
          <h2 style="color:${R.col}">${seen ? G.esc(sp.n) : '???'}</h2><div class="dt-tags"><span class="rtag" style="background:${R.col}">${R.n}</span></div>
          <p class="center muted">${sp.secret ? '<x-i class=ic-lock></x-i> ' + sp.secret : seen ? 'Rencontré dans les donjons. Recrute-le après un combat ou trouve-le au Distributeur !' : 'Jamais rencontré. Explore les donjons !'}</p>
          ${seen ? `<p class="center">${G.CLASSES[sp.c].ico} ${G.CLASSES[sp.c].n} · ${G.TYPES[sp.t].ico} ${G.TYPES[sp.t].n}</p><p class="dt-desc">${G.esc(sp.d)}</p>` : ''}`;
        G.$('.dt-close', d).onclick = close; return;
      }
      const s = G.calcStats(sid, e, {});
      const nat = G.NATURES[e.nature];
      const P = G.PASSIVES[sp.ps];
      const it = G.itemsOf(e)[0];
      const I = it && G.ITEMS[it.id];
      const maxSt = G.maxStage(sid);
      const xpPct = e.lvl >= G.lvlCap(e) ? 100 : Math.round(e.xp / G.xpNeed(e.lvl) * 100);
      const ecx = G.evoCheck(sid);
      const evoBlock = `<div class="dt-evo"><div><b>Stade ${G.ROMAN[e.evo || 1]} / VIII</b> · Ascension ★${e.asc || 0}<br><small class="muted">${ecx.max ? 'Stade maximum atteint' + (G.SECRET_FORMS[sid] && !e.sf ? ' — une forme secrète existe...' : '') : 'Prochain stade : ' + ecx.checks.map(c => (c.ok ? '✓ ' : '✗ ') + c.n).join(' · ')}</small></div>
          <button class="btn ${ecx.ok ? 'primary pulse' : ''}" id="dtEvo">${ecx.max ? 'Voir' : ecx.ok ? 'ÉVOLUER !' : 'Détails'}</button></div>`;
      d.innerHTML = `<button class="btn-icon dt-close">✕</button>
        <div class="dt-head">
          <div class="dt-spr idle" id="dtSpr">${G.speciesSVG(sid, e.stage, { shiny: e.shiny })}</div>
          <div class="dt-anims"><button class="btn-mini" id="dtAtk"><x-i class=ic-sword></x-i> Attaque</button><button class="btn-mini" id="dtWin"><x-i class=ic-sparkle></x-i> Victoire</button></div>
        </div>
        <h2 style="color:${R.col}">${e.shiny ? '<x-i class=ic-sparkle></x-i> ' : ''}${G.esc(G.formName(sid, e.stage))}</h2>
        <div class="dt-tags"><span class="rtag" style="background:${R.col}">${R.n}</span><span class="tag">${G.CLASSES[sp.c].ico} ${G.CLASSES[sp.c].n}</span><span class="tag" style="background:${G.TYPES[sp.t].col};color:#1a0f22">${G.TYPES[sp.t].ico} ${G.TYPES[sp.t].n}</span><span class="tag">${G.FACTIONS[sp.f].ico} ${G.FACTIONS[sp.f].n}</span></div>
        <div class="dt-stars">${'★'.repeat(e.stars)}<i>${'★'.repeat(5 - e.stars)}</i> <small>(doublons = étoiles, +6% stats chacune)</small></div>
        <div class="dt-aff">${'<x-i class=ic-heart></x-i>'.repeat(G.affinity(e))}<i>${'<x-i class=ic-heart></x-i>'.repeat(5 - G.affinity(e))}</i> <small>Affinité · ${e.bat || 0} combats gagnés${G.affinity(e) < 5 ? ' · prochain cœur à ' + G.AFFINITY[G.affinity(e)] : ' · MAX'} (+2% stats/cœur)</small></div>
        ${G.factionMastered(sp.f) ? `<div class="dt-mast">${G.FACTIONS[sp.f].ico} Faction maîtrisée : +5% PV/ATK/DÉF</div>` : ''}
        <div class="dt-lvl">Niveau <b>${e.lvl}</b>/${G.lvlCap(e)}<div class="xpbar"><i style="width:${xpPct}%"></i></div><small>${e.lvl >= G.lvlCap(e) ? 'MAX' : e.xp + ' / ' + G.xpNeed(e.lvl) + ' XP'}</small></div>
        <div class="dt-stats">
          <div><span><x-i class=ic-heart></x-i> PV</span><b>${s.hp}</b></div><div><span><x-i class=ic-sword></x-i> ATK</span><b>${s.atk}</b></div><div><span><x-i class=ic-shield></x-i> DÉF</span><b>${s.def}</b></div>
          <div><span><x-i class=ic-cloud></x-i> VIT</span><b>${s.spd}</b></div><div><span><x-i class=ic-target></x-i> CRIT</span><b>${Math.round(s.crit * 100)}%</b></div><div><span><x-i class=ic-atkup></x-i> Puissance</span><b>${G.power(s)}</b></div>
        </div>
        <div class="dt-sec"><div class="dt-h">Personnalité</div><p><b>${G.esc(sp.pers)}</b> · Nature <b>${nat.n}</b> <small class="muted">(${nat.d})</small></p></div>
        <div class="dt-sec"><div class="dt-h">Passif</div><p><b>${P.n}</b> — ${P.d}</p></div>
        <div class="dt-sec"><div class="dt-h">Compétences</div>${sp.sk.map((k, i) => { const S = G.SKILLS[k]; return `<div class="dt-sk"><b>${i === 0 ? '<x-i class=ic-crystal></x-i>' : '<x-i class=ic-crystal></x-i>'} ${S.n}</b>${S.cd ? `<span class="muted"> · recharge ${S.cd}</span>` : '<span class="muted"> · base</span>'}<br><small>${S.d}</small></div>`; }).join('')}</div>
        <div class="dt-sec"><div class="dt-h">Talents ${e.perks.filter(Boolean).length ? `<button class="btn-mini" id="dtReroll"><x-i class=ic-recycle></x-i> Réinitialiser (<x-i class=ic-poil></x-i> 30)</button>` : ''}</div><div class="dt-perks">${G.PERK_LEVELS.map((lv, i) => { const pk = e.perks[i]; return pk ? `<div class="pk on"><small>Niv.${lv}</small><b>${G.PERKS[pk].n}</b><span>${G.PERKS[pk].d}</span></div>` : `<div class="pk ${e.lvl >= lv ? 'ready' : ''}" ${e.lvl >= lv ? 'data-perk="1"' : ''}><small>Niv.${lv}</small><b>${e.lvl >= lv ? '<x-i class=ic-star></x-i> Choisir !' : '<x-i class=ic-lock></x-i>'}</b></div>`; }).join('')}</div></div>
        <div class="dt-sec"><div class="dt-h">Ultime</div><p><b><x-i class=ic-fire></x-i> ${G.esc(G.ULT_NAMES[sid] || G.ULTS[sp.c].n)}</b><br><small>${G.ULTS[sp.c].d}</small></p></div>
        <div class="dt-sec"><div class="dt-h">Style <button class="btn-mini" id="dtCos"><x-i class=ic-hat></x-i> Garde-robe</button></div><p class="muted small">${e.cos && (e.cos.hat || e.cos.dye !== undefined) ? 'Look personnalisé <x-i class=ic-sparkle></x-i>' : 'Look d\'origine'}</p></div>
        <div class="dt-sec"><div class="dt-h">Équipement</div>${I ? `<div class="dt-item">${G.itemRow(it.id, it.lv)}<button class="btn-mini" id="dtUneq">Retirer</button></div>` : '<p class="muted">Aucun objet équipé.</p>'}<button class="btn" id="dtEq"><x-i class=ic-bag></x-i> ${I ? 'Changer' : 'Équiper'} un objet</button></div>
        <div class="dt-sec"><div class="dt-h">Évolution</div>${evoBlock}</div>
        <div class="dt-sec"><p class="dt-desc">${G.esc(sp.d)}</p><p class="dt-quote">« ${G.esc(sp.q[0])} »</p></div>`;
      G.$('.dt-close', d).onclick = close;
      const spr = G.$('#dtSpr', d);
      G.$('#dtAtk', d).onclick = () => { G.sfx('swoosh'); const svgw = spr; svgw.className = 'dt-spr'; void svgw.offsetWidth; svgw.classList.add('demo-' + G.CLASSES[sp.c].anim); const q = G.pick(sp.q); G.toast(`« ${G.esc(q)} »`); setTimeout(() => { G.sfx('hit'); G.fx.burst(...G.centerOf(spr), { color: G.TYPES[sp.t].col, n: 20, shape: 'star' }); }, 300); setTimeout(() => { svgw.className = 'dt-spr idle'; }, 900); };
      G.$('#dtWin', d).onclick = () => { G.sfx('win'); spr.className = 'dt-spr'; void spr.offsetWidth; spr.classList.add('expr-happy', 'v-' + G.CLASSES[sp.c].vic); G.toast(`« ${G.esc(sp.v)} »`); G.fx.confetti(30); setTimeout(() => { spr.className = 'dt-spr idle'; }, 2200); };
      const pp = G.$('[data-perk]', d); if (pp) pp.onclick = async () => { await G.perkPrompt(sid); draw(); };
      const rr = G.$('#dtReroll', d); if (rr) rr.onclick = async () => {
        if (G.S.poils < 30) { G.toast('Pas assez de Poils d\'Or <x-i class=ic-poil></x-i>'); return; }
        const c = await G.choose('<x-i class=ic-recycle></x-i> Réinitialiser les talents ?', '<p class="center">Tous les talents seront oubliés et tu pourras en choisir de nouveaux (nouvelles propositions !).</p>', ['Oui (<x-i class=ic-poil></x-i> 30)', 'Non']);
        if (c !== 0) return;
        G.S.poils -= 30; e.perks = []; e.reroll = (e.reroll || 0) + 1; G.save(); G.updateCur();
        await G.perkPrompt(sid); draw();
      };
      G.$('#dtCos', d).onclick = () => G.cosPicker(sid, draw);
      G.$('#dtEq', d).onclick = () => G.itemPicker(sid, draw);
      const un = G.$('#dtUneq', d); if (un) un.onclick = () => { G.unequip(sid, G.ITEMS[it.id].slot); G.sfx('click'); draw(); };
      const ev = G.$('#dtEvo', d); if (ev) ev.onclick = () => G.evolveModal(sid, draw);
    };
    draw();
  };

  async function evolve(sid, redraw) {
    const e = G.S.coll[sid]; if (!G.canEvolve(sid)) return;
    const cost = G.EVO_COST[e.stage]; if (G.S.poils < cost) return;
    G.S.poils -= cost;
    const from = G.formName(sid, e.stage);
    const m = G.h(`<div class="modal-wrap evo-wrap"><div class="evo-anim"><div class="evo-a">${G.speciesSVG(sid, e.stage, { shiny: e.shiny })}</div><div class="evo-b">${G.speciesSVG(sid, e.stage + 1, { shiny: e.shiny })}</div><div class="evo-txt">Quoi ?! <b>${G.esc(from)}</b> évolue !</div></div></div>`);
    G.$('#modals').appendChild(m);
    G.sfx('magic');
    await G.sleep(1800); G.flash('#fff'); G.sfx('rare');
    e.stage++; G.S.dex.caught[G.formKey(sid, e.stage)] = 1; G.markSeen(sid, e.stage);
    G.stat('evos'); G.save();
    m.querySelector('.evo-anim').classList.add('done');
    m.querySelector('.evo-txt').innerHTML = `<b>${G.esc(from)}</b> est devenu <b>${G.esc(G.formName(sid, e.stage))}</b> !`;
    G.fx.confetti(120);
    await G.sleep(2200 * G.speedMul);
    m.onclick = null; m.classList.add('out'); setTimeout(() => m.remove(), 220);
    G.updateCur(); redraw();
  }

  G.itemPicker = function (sid, done) {
    const inv = G.S.inv.slice().sort((a, b) => G.RARITY[G.ITEMS[b.id].r].ord - G.RARITY[G.ITEMS[a.id].r].ord);
    G.choose('<x-i class=ic-bag></x-i> Choisir un objet', inv.length ? `<div class="ilist">${inv.map(it => { const own = G.itemOwner(it.iid); return `<button class="ipick" data-iid="${it.iid}">${G.itemRow(it.id, it.lv)}${own ? `<span class="iown">Équipé : ${G.esc(G.formName(own, G.S.coll[own].stage))}</span>` : ''}</button>`; }).join('')}</div>` : '<p class="center muted">Ton sac est vide. Trouve des objets dans les donjons !</p>', ['Annuler'], (box, close) => {
      G.$$('.ipick', box).forEach(b => b.onclick = () => {
        const iid = +b.dataset.iid, own = G.itemOwner(iid);
        G.equip(sid, iid); G.sfx('coin'); close('ok'); done();
      });
    });
  };

  /* ================== ÉQUIPE PRINCIPALE ================== */
  G.teamScreen = function (onDone) {
    let sel = G.S.team.filter(s => G.S.coll[s]).slice(0, 4);
    const owned = Object.keys(G.S.coll).sort((a, b) => G.S.coll[b].lvl - G.S.coll[a].lvl || G.RARITY[G.SPECIES[b].r].ord - G.RARITY[G.SPECIES[a].r].ord);
    const scr = G.h(`<div class="screen page">${G.biomeBG(0)}${G.topbar('<x-i class=ic-people></x-i> Équipe')}
      <div class="team-slots" id="tSlots"></div>
      <div class="syn-box" id="tSyn"></div>
      <div class="page-b"><p class="muted center">Touche une créature pour l'ajouter / la retirer (4 max). Appui long : fiche.</p><div class="cgrid" id="tGrid"></div></div>
      <div class="page-f"><button class="btn big primary" id="tOk"><x-i class=ic-check></x-i> Valider l'équipe</button></div></div>`);
    G.setScreen(scr, 'fade'); G.bindBack(scr, onDone || G.hub);
    const draw = () => {
      G.$('#tSlots').innerHTML = [0, 1, 2, 3].map(i => sel[i] ? `<div class="tslot">${G.speciesSVG(sel[i], G.S.coll[sel[i]].stage, { shiny: G.S.coll[sel[i]].shiny })}<b>${G.esc(G.formName(sel[i], G.S.coll[sel[i]].stage))}</b></div>` : '<div class="tslot empty">+</div>').join('') +
        `<div class="tpow"><x-i class=ic-atkup></x-i> ${sel.reduce((a, s) => a + G.power(G.calcStats(s, G.S.coll[s], { global: G.globalMods(null), syn: G.synergies(sel) })), 0)}</div>`;
      const syn = G.synergies(sel);
      G.$('#tSyn').innerHTML = syn.length ? syn.map(s => `<span class="syn">${s.ico} <b>${s.n}</b> <small>${s.d}</small></span>`).join('') : '<span class="muted">Aucune synergie. Essaie 2-3 créatures de la même faction, ou 3 classes différentes !</span>';
      G.$('#tGrid').innerHTML = owned.map(s => G.cardHTML(s, { sel: sel.includes(s), order: sel.includes(s) ? sel.indexOf(s) + 1 : 0 })).join('');
      G.$$('#tGrid .ccard').forEach(c => {
        let t = null, long = false;
        c.onpointerdown = () => { long = false; t = setTimeout(() => { long = true; G.creatureDetail(c.dataset.sid, draw); }, 450); };
        c.onpointerup = c.onpointerleave = () => clearTimeout(t);
        c.onclick = () => {
          if (long) return;
          const s = c.dataset.sid; G.sfx('click');
          if (sel.includes(s)) sel = sel.filter(x => x !== s); else if (sel.length < 4) sel.push(s); else { sel[3] = s; }
          draw();
        };
      });
    };
    draw();
    G.$('#tOk').onclick = () => {
      if (!sel.length) { G.toast('Choisis au moins une créature !'); return; }
      G.S.team = sel.slice(); G.save(); G.sfx('win'); (onDone || G.hub)();
    };
  };

  /* ================== PRÉPARATION D'EXPÉDITION ================== */
  G.prepScreen = function () {
    let ch = [], asc = Math.min(G.S.asc || 0, G.S.maxAsc || 0);
    const team = G.S.team.filter(s => G.S.coll[s]);
    const scr = G.h(`<div class="screen page">${G.biomeBG(0)}${G.topbar('<x-i class=ic-sword></x-i> Préparer l\'expédition')}
      <div class="page-b">
        <div class="card-p"><h3>Ton équipe</h3><div class="prep-team">${team.map(s => `<div class="tslot">${G.speciesSVG(s, G.S.coll[s].stage, { shiny: G.S.coll[s].shiny })}<b>${G.esc(G.formName(s, G.S.coll[s].stage))}</b><small>Niv. ${G.S.coll[s].lvl}</small></div>`).join('')}</div>
          <div class="syn-box">${G.synergies(team).map(s => `<span class="syn">${s.ico} <b>${s.n}</b></span>`).join('') || '<span class="muted">Pas de synergie</span>'}</div>
          <button class="btn" id="pTeam"><x-i class=ic-pen></x-i> Modifier l'équipe</button></div>
        <div class="card-p"><h3><x-i class=ic-fire></x-i> Niveau de Raideur</h3><p class="muted">Ennemis plus forts, meilleur score. Bats le boss final pour débloquer le niveau suivant.</p>
          <div class="asc-row" id="pAsc">${Array.from({ length: (G.S.maxAsc || 0) + 1 }, (_, i) => `<button class="chip ${i === asc ? 'on' : ''}" data-a="${i}">${i === 0 ? 'Normal' : 'R' + i}</button>`).join('')}</div></div>
        <div class="card-p"><h3><x-i class=ic-skull></x-i> Défis (bonus de score)</h3><div class="ch-list" id="pCh">${G.CHALLENGES.map(c => `<button class="chal" data-c="${c.id}"><span>${c.ico}</span><b>${c.n}</b><small>${c.d}</small><i>+${Math.round(c.mul * 100)}%</i></button>`).join('')}</div></div>
        <div class="card-p"><h3><x-i class=ic-clipboard></x-i> Infos</h3><p>5 étages · 7 salles par étage · 1 boss par étage.<br>Réserve de l'expédition : <b>${G.maxParty()}</b> créatures (recrute en chemin !).<br>${G.S.upg.relic ? '<x-i class=ic-chest></x-i> Tu commences avec une relique.' : ''}</p></div>
      </div>
      <div class="page-f"><button class="btn big primary pulse" id="pGo"><x-i class=ic-planet></x-i> PARTIR !</button></div></div>`);
    G.setScreen(scr, 'fade'); G.bindBack(scr);
    G.$('#pTeam').onclick = () => G.teamScreen(() => G.prepScreen());
    G.$$('#pAsc .chip').forEach(b => b.onclick = () => { asc = +b.dataset.a; G.$$('#pAsc .chip').forEach(x => x.classList.toggle('on', x === b)); G.sfx('click'); });
    G.$$('#pCh .chal').forEach(b => b.onclick = () => { const id = b.dataset.c; ch = ch.includes(id) ? ch.filter(x => x !== id) : ch.concat(id); b.classList.toggle('on'); G.sfx('click'); });
    G.$('#pGo').onclick = () => {
      if (!team.length) { G.toast('Il te faut une équipe !'); return; }
      G.S.asc = asc; G.sfx('win'); G.newRun(team, ch, asc);
    };
  };

  /* ================== ÉQUIPE EN RUN ================== */
  G.partyModal = function (onClose) {
    const run = G.RUN;
    G.choose('<x-i class=ic-people></x-i> Équipe de l\'expédition', '', ['Fermer'], (box, close) => {
      const draw = () => {
        const act = run.party.filter(p => p.active).map(p => p.sid);
        const syn = G.synergies(act);
        box.innerHTML = `<p class="muted center">Jusqu'à 4 créatures actives combattent. Les autres sont en réserve (35% d'XP). Réserve max : ${G.maxParty()}.</p>
          <div class="party-list">${run.party.map((p, i) => {
            const e = G.S.coll[p.sid];
            const st = G.calcStats(p.sid, e, { global: G.globalMods(run), runMods: p.mods });
            return `<div class="pl ${p.active ? 'act' : ''} ${p.hpPct <= 0 ? 'ko' : ''}" data-i="${i}">
              <div class="pl-spr">${G.speciesSVG(p.sid, e.stage, { shiny: e.shiny })}</div>
              <div class="pl-main"><b>${G.esc(G.formName(p.sid, e.stage))}</b> <small>Niv.${e.lvl} ${G.CLASSES[G.SPECIES[p.sid].c].ico}${G.TYPES[G.SPECIES[p.sid].t].ico}</small>
              <div class="hpbar sm"><div class="hpfill ${p.hpPct < 0.3 ? 'low' : ''}" style="width:${Math.max(0, p.hpPct) * 100}%"></div><div class="hptext">${p.hpPct <= 0 ? 'K.O.' : Math.round(p.hpPct * st.hp) + '/' + st.hp}</div></div>
              ${Object.keys(p.mods).length ? `<small class="mods">${Object.entries(p.mods).map(([k, v]) => (v > 0 ? '+' : '') + Math.round(v * 100) + '% ' + G.statName(k)).join(' · ')}</small>` : ''}</div>
              <button class="btn-mini ${p.active ? 'on' : ''}" data-t="${i}">${p.active ? 'ACTIF' : 'Réserve'}</button>
              <button class="btn-mini" data-d="${i}"><x-i class=ic-info></x-i></button></div>`;
          }).join('')}</div>
          <div class="syn-box">${syn.map(s => `<span class="syn">${s.ico} <b>${s.n}</b> <small>${s.d}</small></span>`).join('') || '<span class="muted">Aucune synergie active</span>'}</div>
          <div class="dt-h">Reliques (${run.relics.length})</div><div class="relic-list">${run.relics.map(r => `<div class="itemrow"><div class="ir-ico">${G.RELICS[r].ico}</div><div><b>${G.RELICS[r].n}</b><div class="muted">${G.RELICS[r].d}</div></div></div>`).join('') || '<p class="muted">Aucune relique.</p>'}</div>`;
        G.$$('[data-t]', box).forEach(b => b.onclick = (ev) => {
          ev.stopPropagation();
          const p = run.party[+b.dataset.t];
          if (p.active) { if (run.party.filter(x => x.active).length <= 1) { G.toast('Il faut au moins 1 créature active !'); return; } p.active = false; }
          else { if (run.party.filter(x => x.active).length >= 4) { G.toast('4 actifs maximum. Retire-en un d\'abord.'); return; } p.active = true; }
          G.sfx('click'); G.save(); draw();
        });
        G.$$('[data-d]', box).forEach(b => b.onclick = (ev) => { ev.stopPropagation(); G.creatureDetail(run.party[+b.dataset.d].sid, draw); });
      };
      draw();
    }).then(() => onClose && onClose());
  };

  /* ================== SAC ================== */
  G.bagScreen = function () {
    const val = { C: 3, R: 8, E: 20, L: 50, M: 120 };
    const inv = G.S.inv.slice().sort((a, b) => G.RARITY[G.ITEMS[b.id].r].ord - G.RARITY[G.ITEMS[a.id].r].ord);
    const scr = G.h(`<div class="screen page">${G.biomeBG(3)}${G.topbar('<x-i class=ic-bag></x-i> Sac')}
      <div class="page-b">${inv.length ? `<p class="muted center">Touche un objet pour l'équiper ou le recycler en Poils d'Or.</p><div class="ilist">${inv.map(it => { const own = G.itemOwner(it.iid); return `<button class="ipick" data-iid="${it.iid}">${G.itemRow(it.id, it.lv)}${own ? `<span class="iown"><x-i class=ic-bolt></x-i> ${G.esc(G.formName(own, G.S.coll[own].stage))}</span>` : ''}</button>`; }).join('')}</div>` : '<div class="empty-big"><x-i class=ic-bag></x-i><p>Ton sac est vide.<br>Les objets se trouvent dans les donjons (élites, boss, trésors, boutiques) !</p></div>'}
      <div class="card-p"><h3><x-i class=ic-chest></x-i> Catalogue des objets</h3><div class="ilist">${Object.keys(G.ITEMS).map(k => `<div class="${G.S.inv.some(i => i.id === k) ? '' : 'dim'}">${G.itemRow(k)}</div>`).join('')}</div></div></div></div>`);
    G.setScreen(scr, 'fade'); G.bindBack(scr);
    G.$$('.ipick', scr).forEach(b => b.onclick = async () => {
      const iid = +b.dataset.iid, it = G.S.inv.find(i => i.iid === iid), I = G.ITEMS[it.id];
      const lv = it.lv || 0, upC = 25 * (lv + 1) + { C: 0, R: 10, E: 25, L: 50, M: 80 }[I.r];
      const i = await G.choose(I.ico + ' ' + I.n + (lv ? ' +' + lv : ''), G.itemRow(it.id, it.lv) + `<p class="muted center small">Amélioration : +20% d'effets par niveau (max +5).</p>`, ['<x-i class=ic-puzzle></x-i> Équiper sur...', lv >= 5 ? '<x-i class=ic-hammer></x-i> Niveau MAX' : `<x-i class=ic-hammer></x-i> Améliorer +${lv + 1} (<x-i class=ic-poil></x-i> ${upC})`, `<x-i class=ic-recycle></x-i> Recycler (+${val[I.r] * (1 + lv)} <x-i class=ic-poil></x-i>)`, 'Annuler']);
      if (i === 1) {
        if (lv >= 5) return;
        if (G.S.poils < upC) { G.toast('Pas assez de Poils d\'Or <x-i class=ic-poil></x-i>'); return; }
        G.S.poils -= upC; it.lv = lv + 1; G.stat('forges'); G.save(); G.sfx('level'); G.fx.burst(innerWidth / 2, innerHeight / 2, { color: ['#ffb627', '#fff'], n: 30, shape: 'star' });
        G.toast(`<x-i class=ic-hammer></x-i> ${I.n} passe à +${it.lv} !`); G.bagScreen(); return;
      }
      if (i === 0) {
        const owned = Object.keys(G.S.coll);
        G.choose('Équiper sur qui ?', `<div class="cgrid sm">${owned.map(s => G.cardHTML(s)).join('')}</div>`, ['Annuler'], (box, close) => {
          G.$$('.ccard', box).forEach(c => c.onclick = () => { G.equip(c.dataset.sid, iid); G.sfx('coin'); close(); G.toast(`${I.ico} équipé sur ${G.formName(c.dataset.sid, G.S.coll[c.dataset.sid].stage)}`); G.bagScreen(); });
        });
      } else if (i === 2) {
        const own = G.itemOwner(iid); if (own) { const oe = G.S.coll[own]; for (const sl in oe.items) if (oe.items[sl] === iid) delete oe.items[sl]; }
        G.S.inv = G.S.inv.filter(x => x.iid !== iid); G.S.poils += val[I.r] * (1 + (it.lv || 0)); G.save(); G.sfx('coin'); G.bagScreen();
      }
    });
  };

  /* ================== ARBRE DE LA VIRILITÉ ================== */
  G.treeScreen = function () {
    const ups = G.UPGRADES, rows = Math.max(...ups.map(u => u.row)) + 1;
    const scr = G.h(`<div class="screen page">${G.biomeBG(1)}${G.topbar('<x-i class=ic-tree></x-i> Arbre de la Virilité')}
      <div class="page-b"><p class="muted center">Améliorations permanentes achetées avec des <x-i class=ic-poil></x-i> Poils d'Or (gagnés en fin d'expédition, sur les boss et en recyclant).</p>
      <div class="tree" style="--rows:${rows}">${ups.map(u => {
        const lv = G.S.upg[u.id] || 0, max = lv >= u.max, lock = u.req && !G.S.upg[u.req];
        const cost = max ? 0 : u.cost[lv], can = !max && !lock && G.S.poils >= cost;
        return `<button class="tnode ${max ? 'max' : ''} ${lock ? 'lock' : ''} ${can ? 'can' : ''} ${u.req ? 'hasreq' : ''}" style="grid-column:${u.col + 1};grid-row:${u.row + 1}" data-u="${u.id}">
          <span class="tn-ico">${lock ? '<x-i class=ic-lock></x-i>' : u.ico}</span><b>${u.n}</b><small>${u.d}</small><span class="tn-lv">${'●'.repeat(lv)}${'○'.repeat(u.max - lv)}</span><span class="tn-cost">${max ? 'MAX' : '<x-i class=ic-poil></x-i> ' + cost}</span></button>`;
      }).join('')}</div></div></div>`);
    G.setScreen(scr, 'fade'); G.bindBack(scr);
    G.$$('.tnode', scr).forEach(b => b.onclick = () => {
      const u = ups.find(x => x.id === b.dataset.u), lv = G.S.upg[u.id] || 0;
      if (lv >= u.max) return;
      if (u.req && !G.S.upg[u.req]) { G.toast('<x-i class=ic-lock></x-i> Débloque d\'abord : ' + ups.find(x => x.id === u.req).n); return; }
      const cost = u.cost[lv];
      if (G.S.poils < cost) { G.toast('Pas assez de Poils d\'Or <x-i class=ic-poil></x-i>'); G.sfx('miss'); return; }
      G.S.poils -= cost; G.S.upg[u.id] = lv + 1; G.save(); G.sfx('level');
      G.fx.burst(...G.centerOf(b), { color: ['#ffd23f', '#fff'], n: 24, shape: 'star' });
      G.toast(`${u.ico} <b>${u.n}</b> niveau ${lv + 1} !`);
      setTimeout(() => G.treeScreen(), 250);
    });
  };

  /* ================== DISTRIBUTEUR (GACHA) ================== */
  const RATES = { C: 52, R: 30, E: 13, L: 4.5, M: 0.5 };
  function gachaRoll(minRar) {
    G.S.pity = (G.S.pity || 0) + 1;
    let r = G.wpick(RATES);
    if (G.S.pity >= 40) r = Math.random() < 0.9 ? 'L' : 'M';
    if (minRar && G.RARITY[r].ord < G.RARITY[minRar].ord) r = minRar;
    if (G.RARITY[r].ord >= 3) G.S.pity = 0;
    const pool = G.SPECIES_LIST.filter(s => s.r === r && !s.secret);
    return G.pick(pool).id;
  }
  G.gachaScreen = function () {
    const scr = G.h(`<div class="screen page gacha">${G.biomeBG(2)}${G.topbar('<x-i class=ic-dice></x-i> Le Distributeur')}
      <div class="page-b">
        <div class="machine" id="gMach">
          <div class="m-top">DISTRIBUTEUR DE<br><b>CAPSULES MAGIQUES</b></div>
          <div class="m-glass">${['#ff4f8b', '#4fb0ff', '#c065ff', '#ffb627', '#3dffd0', '#7ad04f', '#ff8a3d', '#fff'].map((c, i) => `<i class="cap" style="--c:${c};--i:${i}"></i>`).join('')}</div>
          <div class="m-body"><div class="m-slot"></div><div class="m-knob" id="gKnob"></div></div>
          <div class="m-out" id="gOut"></div>
        </div>
        <div class="g-btns">
          <button class="btn big primary" id="g1"><x-i class=ic-dice></x-i> x1<small><x-i class=ic-gem></x-i> 100</small></button>
          <button class="btn big gold" id="g10"><x-i class=ic-dice></x-i> x10<small><x-i class=ic-gem></x-i> 900 · Épique+ garanti</small></button>
        </div>
        <div class="card-p g-rates"><h3>Taux</h3>${Object.entries(RATES).map(([k, v]) => `<span style="color:${G.RARITY[k].col}">${G.RARITY[k].n} ${v}%</span>`).join(' · ')}<p class="muted">Légendaire garanti tous les 40 tirages (compteur : ${G.S.pity || 0}/40). Doublon = <x-i class=ic-star></x-i> étoile. 1 chance sur 60 d'être DORÉ <x-i class=ic-sparkle></x-i>.</p></div>
      </div></div>`);
    G.setScreen(scr, 'fade'); G.bindBack(scr);
    G.$('#g1').onclick = () => pull(1);
    G.$('#g10').onclick = () => pull(10);
  };
  let pulling = false;
  async function pull(n) {
    if (pulling) return;
    const cost = n === 10 ? 900 : 100;
    if (G.S.gems < cost) { G.toast('Pas assez de <x-i class=ic-gem></x-i> ! Fais des quêtes, des succès et récupère ton cadeau du jour.'); G.sfx('miss'); return; }
    pulling = true;
    G.S.gems -= cost; G.updateCur();
    const res = [];
    for (let i = 0; i < n; i++) res.push(gachaRoll(n === 10 && i === 9 && !res.some(s => G.RARITY[G.SPECIES[s].r].ord >= 2) ? 'E' : null));
    G.stat('pulls', n);
    const best = res.reduce((a, s) => Math.max(a, G.RARITY[G.SPECIES[s].r].ord), 0);
    const mach = G.$('#gMach'); mach.classList.add('shaking'); G.sfx('boing');
    G.$('#gKnob').classList.add('turn');
    await G.sleep(900);
    mach.classList.remove('shaking');
    const out = G.$('#gOut'); const col = Object.values(G.RARITY).find(r => r.ord === best).col;
    out.innerHTML = `<div class="capsule" style="--c:${col}"></div>`;
    G.sfx(best >= 3 ? 'rare' : 'coin');
    await G.sleep(700);
    if (best >= 3) { G.flash(col); G.fx.confetti(100); }
    const results = res.map(sid => ({ sid, r: G.addCreature(sid) }));
    G.save(true);
    pulling = false;
    G.$('#gKnob').classList.remove('turn'); out.innerHTML = '';
    if (n === 1) { await G.revealCreature(results[0].sid, results[0].r, 'Capsule ouverte !'); }
    else {
      await G.choose('<x-i class=ic-dice></x-i> Résultats x10', `<div class="pull10">${results.map(({ sid, r }, i) => { const sp = G.SPECIES[sid]; return `<div class="p10 r-${sp.r} ${r.shiny ? 'shiny' : ''}" style="--i:${i}">${G.speciesSVG(sid, r.entry.stage, { shiny: r.shiny })}<b>${G.esc(G.formName(sid, r.entry.stage))}</b><small style="color:${G.RARITY[sp.r].col}">${G.RARITY[sp.r].n}</small>${r.isNew ? '<span class="newtag sm">NEW</span>' : r.star ? '<span class="star"><x-i class=ic-star></x-i>+1</span>' : ''}</div>`; }).join('')}</div>`, ['Super !']);
    }
    G.gachaScreen();
  }

  /* ================== QUÊTES ================== */
  G.questScreen = function () {
    G.refreshQuests();
    const scr = G.h(`<div class="screen page">${G.biomeBG(0)}${G.topbar('<x-i class=ic-scroll></x-i> Quêtes')}
      <div class="page-b">
        <div class="card-p"><h3><x-i class=ic-gift></x-i> Cadeau du jour</h3><p>Série : <b>${G.S.daily.streak}</b> jour(s) <x-i class=ic-fire></x-i></p>
          <button class="btn ${G.dailyAvailable() ? 'primary pulse' : ''}" id="qDaily" ${G.dailyAvailable() ? '' : 'disabled'}>${G.dailyAvailable() ? 'Récupérer le cadeau !' : 'Reviens demain !'}</button></div>
        <div class="card-p"><h3><x-i class=ic-clipboard></x-i> Quêtes du jour</h3><p class="muted">Nouvelles quêtes chaque jour.</p>
          ${G.S.quests.list.map((q, i) => { const p = G.questProg(q), ok = p >= q.v; return `<div class="quest ${q.claimed ? 'claimed' : ok ? 'ok' : ''}"><div class="q-main"><b>${q.n}</b><div class="xpbar"><i style="width:${Math.min(100, p / q.v * 100)}%"></i></div><small>${Math.min(p, q.v)} / ${q.v}</small></div><button class="btn-mini ${ok && !q.claimed ? 'on' : ''}" data-q="${i}" ${ok && !q.claimed ? '' : 'disabled'}>${q.claimed ? '<x-i class=ic-check></x-i>' : '<x-i class=ic-gem></x-i> ' + q.gems}</button></div>`; }).join('')}</div>
      </div></div>`);
    G.setScreen(scr, 'fade'); G.bindBack(scr);
    G.$('#qDaily').onclick = () => G.dailyPopup().then(() => G.questScreen());
    G.$$('[data-q]', scr).forEach(b => b.onclick = () => {
      const q = G.S.quests.list[+b.dataset.q]; if (q.claimed) return;
      q.claimed = true; G.S.gems += q.gems; G.save(); G.sfx('rare'); G.fx.burst(...G.centerOf(b), { color: ['#4fb0ff', '#fff'], n: 20, shape: 'star' });
      G.questScreen();
    });
  };

  /* ================== SUCCÈS ================== */
  G.achScreen = function () {
    const scr = G.h(`<div class="screen page">${G.biomeBG(3)}${G.topbar('<x-i class=ic-trophy></x-i> Succès')}
      <div class="page-b"><div class="ach-list">${G.ACHIEVEMENTS.map(a => {
        const got = G.S.ach[a.id], cur = Math.min(a.v, G.S.stats[a.st] || 0);
        return `<div class="ach ${got ? (got.claimed ? 'claimed' : 'got') : ''}"><span class="a-ico">${got ? '<x-i class=ic-trophy></x-i>' : '<x-i class=ic-lock></x-i>'}</span><div class="q-main"><b>${a.n}</b><small>${a.d}</small><div class="xpbar"><i style="width:${cur / a.v * 100}%"></i></div></div>
          <button class="btn-mini ${got && !got.claimed ? 'on' : ''}" data-a="${a.id}" ${got && !got.claimed ? '' : 'disabled'}>${got && got.claimed ? '<x-i class=ic-check></x-i>' : '<x-i class=ic-gem></x-i> ' + a.gems}</button></div>`;
      }).join('')}</div></div></div>`);
    G.setScreen(scr, 'fade'); G.bindBack(scr);
    G.$$('[data-a]', scr).forEach(b => b.onclick = () => {
      const a = G.ACHIEVEMENTS.find(x => x.id === b.dataset.a), st = G.S.ach[a.id];
      if (!st || st.claimed) return;
      st.claimed = true; G.S.gems += a.gems; G.save(); G.sfx('rare'); G.achScreen();
    });
  };

  /* ================== CLASSEMENT ================== */
  G.rankScreen = function () {
    const me = (G.S.scores || []).slice(0, 10).map(s => ({ n: '<x-i class=ic-star></x-i> ' + G.S.name, sc: s.score, me: 1, s }));
    const all = G.RIVALS.map(([n, sc]) => ({ n, sc })).concat(me).sort((a, b) => b.sc - a.sc);
    const scr = G.h(`<div class="screen page">${G.biomeBG(4)}${G.topbar('<x-i class=ic-chart></x-i> Classement')}
      <div class="page-b">
        <div class="card-p"><h3><x-i class=ic-medal></x-i> Hall of Zob</h3><p class="muted">Classement local (tes meilleures runs contre les légendes de Slipland).</p>
        <div class="rank">${all.slice(0, 20).map((r, i) => `<div class="rk ${r.me ? 'me' : ''}"><span class="rk-pos">${i < 3 ? ['<x-i class=ic-star></x-i>', '<x-i class=ic-medal></x-i>', '<x-i class=ic-medal></x-i>'][i] : i + 1}</span><span class="rk-n">${G.esc(r.n)}${r.s ? `<small>Étage ${r.s.floor}${r.s.win ? ' <x-i class=ic-trophy></x-i>' : ''}${r.s.asc ? ' <x-i class=ic-fire></x-i>R' + r.s.asc : ''}</small>` : ''}</span><b>${G.fmt(r.sc)}</b></div>`).join('')}</div></div>
        <div class="card-p"><h3><x-i class=ic-arrowup></x-i> Statistiques</h3><div class="dt-stats">${[['Expéditions', 'runs'], ['Victoires', 'wins'], ['Boss', 'bosses'], ['Étage max', 'maxFloor'], ['Recrues', 'recruits'], ['Critiques', 'crits'], ['Dégâts', 'damage'], ['Soins', 'heals'], ['Invocations', 'pulls']].map(([n, k]) => `<div><span>${n}</span><b>${G.fmt(G.S.stats[k] || 0)}</b></div>`).join('')}</div></div>
      </div></div>`);
    G.setScreen(scr, 'fade'); G.bindBack(scr);
  };

  /* ================== PARAMÈTRES ================== */
  const CODES = {
    CHIBRE: { d: '+500 <x-i class=ic-gem></x-i>', f: () => { G.S.gems += 500; } },
    ZIZITOP: { d: 'Débloque Zizi Top !', f: async () => { const r = G.addCreature('zizitop', { lvl: 5 }); await G.revealCreature('zizitop', r, 'Créature SECRÈTE !'); } },
    SLIPLAND: { d: '+150 <x-i class=ic-poil></x-i>', f: () => { G.S.poils += 150; } },
    JEANMI: { d: 'Couronne du Roi Slip', f: () => { G.giveItem('couronne'); } },
  };
  G.settingsScreen = function () {
    const st = G.S.settings;
    const scr = G.h(`<div class="screen page">${G.biomeBG(2)}${G.topbar('<x-i class=ic-gear></x-i> Paramètres')}
      <div class="page-b">
        <div class="card-p"><h3>Joueur</h3><label class="field">Nom de dresseur<input id="sName" maxlength="20" value="${G.esc(G.S.name)}"></label></div>
        <div class="card-p"><h3>Options</h3>
          <label class="toggle"><input type="checkbox" id="sSound" ${st.sound ? 'checked' : ''}><span><x-i class=ic-sound></x-i> Sons</span></label>
          <label class="toggle"><input type="checkbox" id="sVibe" ${st.vibe ? 'checked' : ''}><span><x-i class=ic-screen></x-i> Vibrations</span></label>
          <label class="toggle"><input type="checkbox" id="sAuto" ${st.auto ? 'checked' : ''}><span><x-i class=ic-gear></x-i> Combat automatique par défaut</span></label>
          <div class="asc-row">Vitesse : ${[1, 2, 3].map(v => `<button class="chip ${G.speedMul === v ? 'on' : ''}" data-sp="${v}">x${v}</button>`).join('')}</div></div>
        <div class="card-p"><h3><x-i class=ic-key></x-i> Code secret</h3><div class="code-row"><input id="sCode" placeholder="Entre un code..." autocomplete="off"><button class="btn" id="sCodeOk">OK</button></div><p class="muted">Indice : un groupe de rock barbu des Caleçons... <x-i class=ic-music></x-i></p></div>
        <div class="card-p"><h3>Sauvegarde</h3><p class="muted">La progression est sauvegardée automatiquement sur cet appareil.</p>
          <button class="btn" id="sExport"><x-i class=ic-arrowup></x-i> Exporter</button> <button class="btn" id="sImport"><x-i class=ic-arrowdown></x-i> Importer</button> <button class="btn danger" id="sReset"><x-i class=ic-trash></x-i> Tout effacer</button></div>
        <div class="card-p"><h3>À propos</h3><p>CHIBRE QUEST — un roguelite absurde où tout le monde est une bite. Aucun zob n'a été maltraité pendant le développement.</p></div>
      </div></div>`);
    G.setScreen(scr, 'fade'); G.bindBack(scr);
    G.$('#sName').onchange = (e) => { G.S.name = e.target.value.trim().slice(0, 20) || 'Dresseur de Zobs'; G.save(); };
    G.$('#sSound').onchange = (e) => { st.sound = e.target.checked ? 1 : 0; G.save(); G.sfx('click'); };
    G.$('#sVibe').onchange = (e) => { st.vibe = e.target.checked ? 1 : 0; G.save(); };
    G.$('#sAuto').onchange = (e) => { st.auto = e.target.checked ? 1 : 0; G.save(); };
    G.$$('[data-sp]', scr).forEach(b => b.onclick = () => { G.speedMul = +b.dataset.sp; st.speed = G.speedMul; G.save(); G.settingsScreen(); });
    G.$('#sCodeOk').onclick = async () => {
      const c = G.$('#sCode').value.trim().toUpperCase().replace(/\s+/g, '');
      const C = CODES[c];
      if (!C) { G.toast('Code invalide. Essaie encore, petit zob.'); G.sfx('miss'); return; }
      if (G.S.codes[c]) { G.toast('Code déjà utilisé !'); return; }
      G.S.codes[c] = 1; await C.f(); G.save(); G.sfx('rare'); G.toast('<x-i class=ic-key></x-i> Code accepté : ' + C.d, 'gold'); G.updateCur();
    };
    G.$('#sExport').onclick = () => {
      const data = btoa(unescape(encodeURIComponent(JSON.stringify(G.S))));
      G.choose('<x-i class=ic-arrowup></x-i> Exporter', `<p class="muted">Copie ce texte et garde-le précieusement :</p><textarea class="savebox" readonly>${data}</textarea>`, ['Fermer'], (box) => { const t = G.$('textarea', box); t.focus(); t.select(); });
    };
    G.$('#sImport').onclick = () => {
      G.choose('<x-i class=ic-arrowdown></x-i> Importer', `<p class="muted">Colle ta sauvegarde exportée :</p><textarea class="savebox" id="impT"></textarea>`, ['Importer', 'Annuler']).then(i => { });
      setTimeout(() => {
        const btn = G.$('.modal-wrap:last-child .modal-f .btn');
        if (!btn) return;
        btn.onclick = () => {
          try {
            const txt = G.$('#impT').value.trim();
            const obj = JSON.parse(decodeURIComponent(escape(atob(txt))));
            if (!obj || !obj.coll) throw new Error('bad');
            localStorage.setItem('chibrequest_save_v1', JSON.stringify(obj)); location.reload();
          } catch (e) { G.toast('Sauvegarde invalide.'); }
        };
      }, 50);
    };
    G.$('#sReset').onclick = async () => {
      const i = await G.choose('<x-i class=ic-trash></x-i> Tout effacer ?', '<p>Toute ta progression sera perdue. Définitivement. Pour toujours. Même Zboub.</p>', ['Non, surtout pas', 'Oui, tout effacer']);
      if (i === 1) { G.resetSave(); G.title(); }
    };
  };
})(window.G);
