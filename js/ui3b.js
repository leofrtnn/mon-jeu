/* =========================================================
   SLIPLAND — Interface v3, partie 2
   Sac, objets, boutique, œufs, équipe, entraînement & donjons, boss du jour, boss mensuel,
   battle pass, quêtes, calendrier, missions, tracks, classement, paliers, dex, paramètres
   ========================================================= */
(function (G) {
  'use strict';
  const esc = (s) => G.esc(s);
  const back = (el, fn) => { const b = G.$('[data-close]', el); if (b) b.onclick = () => { G.sfx('click'); (fn || G.home)(); }; };
  const missionsBtn = () => `<button class="v3corner r" id="btnMis"><span><x-i class=ic-clipboard></x-i></span><b>MISSIONS</b></button>`;
  const dexBtn = () => `<button class="v3corner l" id="btnDex"><span><x-i class=ic-book></x-i></span><b>DEX</b></button>`;
  const corners = (el) => { const m = G.$('#btnMis', el); if (m) m.onclick = () => G.missionsScreen(); const d = G.$('#btnDex', el); if (d) d.onclick = () => G.dex3(); };

  /* ================== SAC ================== */
  let bagSort = 'level';
  G.bagGrid = function () {
    const inv = G.S.inv.slice().sort((a, b) => bagSort === 'level' ? ((b.lv || 0) - (a.lv || 0) || G.RARITY[G.ITEMS[b.id].r].ord - G.RARITY[G.ITEMS[a.id].r].ord) : (G.RARITY[G.ITEMS[b.id].r].ord - G.RARITY[G.ITEMS[a.id].r].ord || (b.lv || 0) - (a.lv || 0)));
    const el = G.page('bag3', `<div class="v3head">${dexBtn()}<h1>INVENTAIRE</h1>${missionsBtn()}<button class="v3sub" id="bSort">TRIER PAR ${bagSort === 'level' ? 'NIVEAU' : 'RARETÉ'} ↑</button></div>
      <div class="v3scroll"><div class="v3pills c">${G.pills(['ore', 'gems'])}</div>
      ${inv.length ? `<div class="igrid">${inv.map(it => G.itemCard(it)).join('')}</div>` : '<div class="empty-big"><x-i class=ic-bag></x-i><p>Ton sac est vide. Ouvre le coffre de l\'accueil, bats des boss et fais des donjons !</p></div>'}
      <div class="bag-res">${Object.keys(G.RES).map(k => `<div class="br"><i>${G.RES[k].ico}</i><b>${G.fmtK(G.res(k))}</b><small>${G.RES[k].n}</small></div>`).join('')}${Object.keys(G.EGGS).map(k => `<div class="br"><i>${G.EGGS[k].ico}</i><b>${G.S.eggs[k] || 0}</b><small>${G.EGGS[k].n}</small></div>`).join('')}</div>
      </div>`, 'bag');
    corners(el);
    G.$('#bSort', el).onclick = () => { bagSort = bagSort === 'level' ? 'rarity' : 'level'; G.bagGrid(); };
    G.$$('.icard', el).forEach(c => c.onclick = () => G.itemInfo(+c.dataset.iid, () => G.bagGrid()));
  };

  G.itemInfo = function (iid, backFn, sidCtx) {
    const it = G.S.inv.find(i => i.iid === iid); if (!it) return backFn && backFn();
    const I = G.ITEMS[it.id], R = G.RARITY[I.r], own = G.itemOwner(iid);
    const lv = it.lv || 0, maxLv = G.itemMaxLv(it), cost = G.itemLvCost(it);
    const dups = G.S.inv.filter(x => x.id === it.id && x.iid !== iid && !G.itemOwner(x.iid));
    const k = G.itemK(it);
    const lines = [];
    if (I.m) for (const s in I.m) lines.push(`${G.statName(s)} : +${(I.m[s] * k * 100).toFixed(1)}%`);
    const ff = G.scaleFlags(I.f, k); if (ff) for (const s in ff) lines.push(G.flagName(s, ff[s]));
    const el = G.page('item3', `<div class="v3head"><h1>INFO OBJET</h1>${missionsBtn()}</div><div class="v3pills c">${G.pills(['ore', 'gems'])}</div>
      <div class="ii-card"><div class="ii-band r-${I.r}">${R.n.toUpperCase()} · ${G.SLOTS[I.slot].n.toUpperCase()}</div>
        <div class="ii-top"><div class="icard big r-${I.r}"><div class="ic-lv">Niv${lv + 1}</div><div class="ic-ico">${I.ico}</div><div class="ic-bot"><i>${G.SLOTS[I.slot].ico}</i>${it.asc ? G.ascStars(it.asc, 'sm') : ''}</div>${own ? `<div class="ic-own">${G.speciesSVG(own, G.S.coll[own].stage, { plain: true })}</div>` : ''}</div>
          <div><h2>${esc(I.n.toUpperCase())}</h2><p>${esc(I.d)}</p></div></div>
        <div class="ii-stats">${lines.map(l => `<p>${l}</p>`).join('')}<p class="muted small">Niveau ${lv + 1}/${maxLv + 1} · Ascension ${it.asc || 0}/3</p></div>
        <div class="ii-btns">
          <button class="v3btn orange" id="iiAsc" ${(it.asc || 0) >= 3 ? 'disabled' : ''}>✦ ASCENSION<em class="badge">${Math.min(dups.length, 1)}/1</em></button>
          <button class="v3btn teal" id="iiLvl" ${lv >= maxLv ? 'disabled' : ''}><x-i class=ic-bolt></x-i> NIVEAU +1<em class="badge ${G.res('ore') < cost ? 'warn' : ''}">${lv >= maxLv ? 'MAX' : '<x-i class=ic-ore></x-i> ' + G.fmtK(G.res('ore')) + '/' + G.fmtK(cost)}</em></button>
        </div>
        <div class="ii-btns">
          <button class="v3btn blue" id="iiEq">${own ? '<x-i class=ic-counter></x-i> Changer de porteur' : '<x-i class=ic-puzzle></x-i> Équiper'}</button>
          ${own ? '<button class="v3btn dark" id="iiUn">Retirer</button>' : `<button class="v3btn dark" id="iiRec"><x-i class=ic-recycle></x-i> Recycler</button>`}
        </div>
      </div>
      <p class="ii-src">${G.ITEM_SRC[it.id] ? '<x-i class=ic-target></x-i> OBTENU SUR : ' + esc(G.ITEM_SRC[it.id].toUpperCase()) : I.ex ? '<x-i class=ic-target></x-i> OBJET EXCLUSIF DE BOSS' : '<x-i class=ic-target></x-i> COFFRES, DONJONS, BOSS ET BOUTIQUES'}</p>
      ${G.closeBtn()}`, null);
    corners(el);
    const again = () => G.itemInfo(iid, backFn, sidCtx);
    back(el, backFn || G.bagGrid);
    G.$('#iiLvl', el).onclick = () => {
      if (lv >= maxLv) return;
      if (!G.pay({ ore: cost })) { G.toast('Pas assez de <x-i class=ic-ore></x-i> Minerai !'); G.sfx('miss'); return; }
      it.lv = lv + 1; G.stat('forges'); G.statMax('maxItemLv', it.lv + 1); G.save(); G.sfx('level');
      G.fx.burst(innerWidth / 2, innerHeight * 0.35, { color: ['#7dffe0', '#fff'], n: 26, shape: 'star' }); again();
    };
    G.$('#iiAsc', el).onclick = async () => {
      if (!dups.length) { G.toast('Il faut un doublon de cet objet (non équipé) pour l\'ascension.'); return; }
      const i = await G.choose('✦ Ascension d\'objet', `<p class="center">Sacrifier un doublon de <b>${esc(I.n)}</b> pour : <b>+25% d'effets</b> et <b>+5 niveaux max</b>.</p>`, ['✦ Ascensionner', 'Annuler']);
      if (i !== 0) return;
      G.S.inv = G.S.inv.filter(x => x.iid !== dups[0].iid); it.asc = (it.asc || 0) + 1; G.save(); G.sfx('rare'); G.fx.confetti(60); again();
    };
    G.$('#iiEq', el).onclick = () => {
      G.choose('Équiper sur qui ?', `<div class="pgrid sm">${G.sortedOwned().map(s => G.petCard(s)).join('')}</div>`, ['Annuler'], (box, close) => {
        G.$$('.pcard', box).forEach(c => c.onclick = () => { G.equip(c.dataset.sid, iid); G.sfx('coin'); close(); again(); });
      });
    };
    const un = G.$('#iiUn', el); if (un) un.onclick = () => { G.unequipItem(iid); G.sfx('click'); again(); };
    const rc = G.$('#iiRec', el); if (rc) rc.onclick = async () => {
      const v = ({ C: 3, R: 8, E: 20, L: 50, M: 120 }[I.r]) * (1 + lv); const ore = 50 * (1 + lv);
      const i = await G.choose('<x-i class=ic-recycle></x-i> Recycler ?', `<p class="center">Recycler <b>${esc(I.n)}</b> contre <x-i class=ic-poil></x-i> ${v} et <x-i class=ic-ore></x-i> ${ore} ?</p>`, ['Recycler', 'Annuler']);
      if (i !== 0) return;
      G.S.inv = G.S.inv.filter(x => x.iid !== iid); G.S.poils += v; G.addRes({ ore }); G.sfx('coin'); (backFn || G.bagGrid)();
    };
  };

  /* ================== BOUTIQUE ================== */
  G.shopScreen = function () {
    const day = G.today(); G.S.shopBuy[day] = G.S.shopBuy[day] || {};
    for (const d in G.S.shopBuy) if (d !== day) delete G.S.shopBuy[d];
    const bought = G.S.shopBuy[day];
    const egg = (t) => `<div class="egg3 ${t}"></div>`;
    const el = G.page('shop3', `<div class="v3head"><h1>BOUTIQUE</h1>${missionsBtn()}</div><div class="v3pills c">${G.pills(['ore', 'gems', 'poils'])}</div>
      <div class="v3scroll">
        <div class="sh-band"><b>SOLDES DU SLIP</b><span>Se termine dans <em id="shT">--:--:--</em></span></div>
        ${G.SHOP.map(o => { const left = o.lim - (bought[o.id] || 0); const curK = Object.keys(o.cost)[0]; return `<div class="sh-card ${left <= 0 ? 'sold' : ''}">
          <div class="sh-icons">${(o.eggs || []).slice(0, 2).map(egg).join('')}<span class="sh-gem">${G.resIco(Object.keys(o.give)[o.eggs ? 1 : 0] || Object.keys(o.give)[0])}</span></div>
          <div class="sh-in"><div class="sh-ribbon">${left > 0 ? left + ' disponible' + (left > 1 ? 's' : '') : 'ÉPUISÉ'}</div><h3><x-i class=ic-sparkle></x-i> ${o.n} <x-i class=ic-sparkle></x-i></h3><p>${esc(o.sub)}</p></div>
          <button class="sh-price" data-o="${o.id}" ${left <= 0 ? 'disabled' : ''}>${o.was ? `<s>${G.resIco(curK)} ${o.was}</s>` : ''}<b>${G.resIco(curK)} ${G.fmt(o.cost[curK])}</b></button></div>`; }).join('')}
        <div class="sh-more"><button class="v3btn blue" id="shGacha"><x-i class=ic-egg></x-i> Bite à branler</button></div>
        <div style="height:30px"></div>
      </div>`, 'shop');
    corners(el);
    G.tick(() => { const t = G.$('#shT'); if (t) t.textContent = G.hms(G.nextMidnight() - Date.now()); });
    G.$('#shGacha', el).onclick = () => G.hatchScreen();
    const sw = G.$('#shWard', el); if (sw) sw.onclick = () => G.wardrobeScreen();
    G.$$('[data-o]', el).forEach(b => b.onclick = async () => {
      const o = G.SHOP.find(x => x.id === b.dataset.o);
      if ((bought[o.id] || 0) >= o.lim) return;
      const i = await G.choose(o.n, `<p class="center">${esc(o.sub)}</p><div class="rw-mats">${G.rewardChips(o.give)}</div><p class="center">Prix : <b>${Object.entries(o.cost).map(([k, v]) => G.resIco(k) + ' ' + G.fmt(v)).join(' ')}</b></p>`, ['Acheter', 'Annuler']);
      if (i !== 0) return;
      if (!G.pay(o.cost)) { G.toast('Pas assez de ressources !'); G.sfx('miss'); return; }
      bought[o.id] = (bought[o.id] || 0) + 1; G.addRes(o.give); G.sfx('rare'); G.fx.confetti(40); G.toast('Achat effectué !'); G.shopScreen();
    });
  };

  /* ================== ŒUFS ================== */
  let eggSel = 'mystere';
  G.hatchScreen = function () {
    const E = G.EGGS[eggSel], stock = G.S.eggs[eggSel] || 0;
    const el = G.page('hatch3', `<div class="v3pills c top">${G.pills(['ore', 'gems'])}</div>${missionsBtn()}
      <div class="ht-title"><h1>ÉCLORE DES ŒUFS</h1><button class="ht-info" id="hInfo">i</button></div>
      <div class="ht-tabs">${Object.keys(G.EGGS).map(k => `<button class="ht-tab ${k === eggSel ? 'on' : ''}" data-e="${k}"><div class="egg3 ${k}"></div><em>${G.S.eggs[k] || 0}</em></button>`).join('')}</div>
      <div class="ht-card"><h2>${E.n.toUpperCase()}</h2><div class="ht-glow"><div class="egg3 big ${eggSel}" id="hEgg"></div></div>
        ${stock ? `<button class="ht-btn stock" id="hStock">ÉCLORE <span>${G.EGGS[eggSel].ico} ${stock} en stock</span></button>` : ''}
        <button class="ht-btn" id="h1">ÉCLORE <span><x-i class=ic-gem></x-i> ${E.cost}</span></button>
        <button class="ht-btn sm" id="h10">10x ÉCLORE <span><x-i class=ic-gem></x-i> ${E.cost * 10}</span></button>
        <div class="ht-frag"><i><x-i class=ic-egg></x-i></i><b>${G.res('frag')}/5</b></div></div>`, 'hatch');
    corners(el);
    G.$$('.ht-tab', el).forEach(b => b.onclick = () => { eggSel = b.dataset.e; G.sfx('click'); G.hatchScreen(); });
    G.$('#hInfo', el).onclick = () => oddsModal();
    const go = async (n, useStock) => {
      if (!useStock && G.S.gems < E.cost * n) { G.toast('Pas assez de <x-i class=ic-gem></x-i>'); G.sfx('miss'); return; }
      const egg = G.$('#hEgg'); egg.classList.add('wobble'); G.sfx('boing');
      await G.sleep(700); egg.classList.add('crack'); G.sfx('crit'); await G.sleep(450); G.flash('#fff');
      const res = []; for (let i = 0; i < n; i++) { const r = G.hatch(eggSel, useStock); if (r) res.push(r); }
      G.save();
      if (n === 1 && res[0]) await G.revealCreature(res[0].sid, res[0].res, 'L\'œuf éclot !');
      else if (res.length) await G.choose('<x-i class=ic-egg></x-i> Résultats x' + res.length, `<div class="pull10">${res.map(({ sid, res: r }, i) => { const sp = G.SPECIES[sid]; return `<div class="p10 r-${sp.r} ${r.shiny ? 'shiny' : ''}" style="--i:${i}">${G.speciesSVG(sid, r.entry.stage, { shiny: r.shiny })}<b>${esc(G.formName(sid, r.entry.stage))}</b><small style="color:${G.RARITY[sp.r].col}">${G.RARITY[sp.r].n}</small>${r.isNew ? '<span class="newtag sm">NEW</span>' : r.star ? '<span class="star"><x-i class=ic-star></x-i>+1</span>' : ''}</div>`; }).join('')}</div>`, ['Super !']);
      G.hatchScreen();
    };
    G.$('#h1', el).onclick = () => go(1, false);
    G.$('#h10', el).onclick = () => go(10, false);
    const st = G.$('#hStock', el); if (st) st.onclick = () => go(1, true);
  };
  function oddsModal() {
    const m = G.h(`<div class="modal-wrap odds-wrap"><div class="odds"><h1>CHANCES D'ÉCLOSION</h1><small>TAUX & GARANTIE PAR ŒUF</small><div class="odds-list">${Object.entries(G.EGGS).map(([k, E]) => `<div class="oc"><div class="oc-h"><div class="egg3 ${k}"></div><h2>${E.n.toUpperCase()}</h2></div><div class="oc-sec"><x-i class=ic-chart></x-i> TAUX</div>${Object.entries(E.rates).sort((a, b) => G.RARITY[b[0]].ord - G.RARITY[a[0]].ord).map(([r, v]) => `<div class="oc-r"><i style="background:${G.RARITY[r].col}"></i><b>${G.RARITY[r].n.toUpperCase()}</b><span>${v}%</span><s style="width:${v}%;background:${G.RARITY[r].col}"></s></div>`).join('')}<div class="oc-p"><b><x-i class=ic-lock></x-i> PROGRESSION DE GARANTIE</b><span>${G.S.eggPity[k] || 0} / ${E.pity}</span></div><div class="oc-bar"><i style="width:${(G.S.eggPity[k] || 0) / E.pity * 100}%"></i></div><div class="oc-g"><x-i class=ic-shield></x-i> ${G.RARITY[E.pityR].n} garanti à ${E.pity}</div></div>`).join('')}</div><p class="odds-close">TOUCHER POUR FERMER</p></div></div>`);
    G.$('#modals').appendChild(m); m.onclick = () => { m.classList.add('out'); setTimeout(() => m.remove(), 200); };
  }

  /* ================== ÉQUIPE (sélection avant combat) ================== */
  G.teamPick = function (cfg) {
    let sel = (cfg.sel || G.S.team).filter(s => G.S.coll[s]).slice(0, G.TEAM_SIZE);
    let ch = [], asc = Math.min(G.S.asc || 0, G.S.maxAsc || 0);
    const foes = cfg.foes || defaultFoes(cfg);
    const draw = () => {
      const bp = G.teamBP(sel), fbp = foes.reduce((a, f) => a + f.bp, 0);
      const owned = G.sortedOwned();
      const el = G.page('team3', `<div class="tm-top"><button class="tm-back" id="tBack">‹</button><div class="tm-title"><h1>ÉQUIPE</h1><small>PUISSANCE : ${G.fmt(bp)}</small></div><button class="tm-load" id="tLoad" title="Équipes">◔</button><button class="tm-clear" id="tClear">✕ Vider</button></div>
        <div class="tm-slots">${[0, 1, 2, 3].map(i => { const s = sel[i]; if (!s) return '<div class="tms empty"><span>+</span></div>'; const e = G.S.coll[s], sp = G.SPECIES[s]; return `<div class="tms" data-i="${i}"><div class="tms-lv"><i>${G.TYPES[sp.t].ico}</i>Niv${e.lvl}</div><div class="tms-spr">${G.speciesSVG(s, e.stage, { shiny: e.shiny })}</div><div class="tms-n"><i>${G.CLASSES[sp.c].ico}</i>${esc(G.formName(s, e.stage).toUpperCase())}</div></div>`; }).join('')}</div>
        <button class="tm-foes" id="tFoes"><div><b>ADVERSAIRES</b><small>PUISSANCE : ${G.fmt(fbp)}</small></div><div class="tmf-row">${foes.slice(0, 5).map(f => `<div class="tmf-spr"><span class="tmf-lv"><i>${G.TYPES[f.t].ico}</i>Niv${f.lvl}</span>${G.speciesSVG(f.sid, f.stage || 0, { boss: f.boss, plain: true })}${f.role === 'tank' ? `<em class="tmf-tank">${G.ROLES.tank.ico}</em>` : ''}</div>`).join('')}</div></button>
        ${cfg.mode === 'gouffre' ? `<button class="tm-floor" id="tFloor"><span>${G.icon('flag')}</span><b>ÉTAGE ${cfg.floor}</b><small>${cfg.kind === 'boss' || cfg.kind === 'major' ? 'Boss · ' : ''}infos et paliers</small>${G.gouffreMilestones && G.gouffreMilestones().some(x => x.ok && !x.claimed) ? '<i class="bang">!</i>' : ''}</button>` : ''}
        ${G.matchupStrip ? G.matchupStrip(sel, foes) : ''}
        <div class="tm-sheet"><div class="tm-sh-h"><button class="tm-ic" id="tSort">☰</button><h2>CHOISIR LES ZOBS</h2><button class="tm-ic" id="tSyn">⁂</button></div>
          ${cfg.mode === 'run' ? `<div class="tm-run"><button class="chip" id="tCh"><x-i class=ic-skull></x-i> Défis${ch.length ? ' (' + ch.length + ')' : ''}</button>${(G.S.maxAsc || 0) > 0 ? `<button class="chip" id="tAsc"><x-i class=ic-fire></x-i> Raideur ${asc}</button>` : ''}<span class="muted small">${G.synergies(sel).map(s => s.ico).join(' ')}</span></div>` : ''}
          <div class="tm-grid">${owned.map(s => { const e = G.S.coll[s], sp = G.SPECIES[s]; return `<div class="tmc ${sel.includes(s) ? 'sel' : ''}" data-sid="${s}" style="${G.elBG(sp.t)}"><div class="pc-top"><i>${G.TYPES[sp.t].ico}</i>Niv${e.lvl}</div><div class="tmc-spr">${G.speciesSVG(s, e.stage, { shiny: e.shiny })}</div>${sel.includes(s) ? '<div class="pc-check">✓</div>' : ''}${G.ascStars(e.asc, 'sm')}<button class="tmc-info" data-info="${s}" aria-label="Fiche">i</button>${G.canUpgrade && G.canUpgrade(s) ? '<i class="bang">!</i>' : ''}<div class="pc-bot"><i>${G.CLASSES[sp.c].ico}</i><b>${esc(G.formName(s, e.stage).toUpperCase())}</b></div></div>`; }).join('')}</div>
        </div>
        ${fbp > bp * 1.05 ? '<div class="tm-warn"><x-i class=ic-warning></x-i> Puissance faible pour ce combat</div>' : ''}
        <div class="tm-btns"><button class="v3btn blue big" id="tAuto">COMBAT AUTO</button><button class="v3btn red big" id="tGo">COMBAT</button></div>`, null);
      G.$('#tBack', el).onclick = () => (cfg.back || G.home)();
      G.$('#tClear', el).onclick = () => { sel = []; draw(); };
      const tfl = G.$('#tFloor', el); if (tfl) tfl.onclick = () => { G.sfx('click'); G.S.team = sel.slice(); G.save(); G.gouffreScreen(); };
      G.$('#tSort', el).onclick = () => G.sortSheet(draw);
      G.$('#tSyn', el).onclick = () => G.synergyModal(sel);
      G.$('#tFoes', el).onclick = () => G.matchupModal(sel, foes);
      G.$('#tLoad', el).onclick = () => loadTeams(sel, (t) => { sel = t.slice(0, 4); draw(); });
      const tch = G.$('#tCh', el); if (tch) tch.onclick = async () => {
        await G.choose('<x-i class=ic-skull></x-i> Défis', `<div class="ch-list">${G.CHALLENGES.map(c => `<button class="chal ${ch.includes(c.id) ? 'on' : ''}" data-c="${c.id}"><span>${c.ico}</span><b>${c.n}</b><small>${c.d}</small><i>+${Math.round(c.mul * 100)}%</i></button>`).join('')}</div>`, ['OK'], (box) => {
          G.$$('.chal', box).forEach(b => b.onclick = () => { const id = b.dataset.c; ch = ch.includes(id) ? ch.filter(x => x !== id) : ch.concat(id); b.classList.toggle('on'); });
        }); draw();
      };
      const tas = G.$('#tAsc', el); if (tas) tas.onclick = () => { asc = (asc + 1) % ((G.S.maxAsc || 0) + 1); draw(); };
      G.$$('.tmc-info', el).forEach(b => b.onclick = (ev) => { ev.stopPropagation(); G.sfx('click'); G.creatureScreen(b.dataset.info, draw); });
      G.$$('.tmc', el).forEach(c => c.onclick = () => {
        const s = c.dataset.sid; G.sfx('click');
        if (sel.includes(s)) sel = sel.filter(x => x !== s); else if (sel.length < G.TEAM_SIZE) sel.push(s); else { G.toast('4 créatures maximum. Retires-en une.'); return; }
        draw();
      });
      G.$$('.tms[data-i]', el).forEach(c => c.onclick = () => slotMenu(sel[+c.dataset.i], () => { sel = sel.filter(x => x !== sel[+c.dataset.i]); draw(); }, draw));
      const go = (auto) => {
        if (!sel.length) { G.toast('Choisis au moins une créature !'); return; }
        G.S.team = sel.slice(); G.S.lastTeam = sel.slice(); if (auto !== null) G.S.settings.auto = auto ? 1 : 0; G.save(); G.sfx('win');
        if (cfg.mode === 'run') { G.S.asc = asc; G.newRun(sel, ch, asc); }
        else cfg.onBattle(sel);
      };
      G.$('#tAuto', el).onclick = () => go(true);
      G.$('#tGo', el).onclick = () => go(false);
    };
    draw();
  };
  function defaultFoes(cfg) {
    const bid = G.BIOMES[0].boss; const u = G.makeEnemy(bid, 3 + (G.S.asc || 0) * 3, { boss: true });
    return [{ sid: bid, boss: true, lvl: u.lvl, t: u.type, bp: G.power({ hp: u.maxhp / 4, atk: u.atk, def: u.def, spd: u.spd, crit: u.crit }) }];
  }
  G.foeInfo = (u) => ({ role: G.roleOf(u.cls), sid: u.sid, boss: u.isBoss, stage: u.stage, lvl: u.lvl, t: u.type, bp: G.power({ hp: u.maxhp / (u.isBoss ? 3 : 1), atk: u.atk, def: u.def, spd: u.spd, crit: u.crit }) });
  function slotMenu(sid, remove, redraw) {
    const e = G.S.coll[sid], st = G.calcStats(sid, e, { global: G.globalMods(null) }), sp = G.SPECIES[sid];
    const m = G.h(`<div class="modal-wrap slotm-wrap"><div class="slotm-stats"><p><x-i class=ic-heart></x-i> END : <b>${G.fmt(st.hp)}</b></p><p><x-i class=ic-bolt></x-i> ATK : <b>${G.fmt(st.atk)}</b></p><p><x-i class=ic-shield></x-i> DÉF : <b>${G.fmt(st.def)}</b></p><p><x-i class=ic-cloud></x-i> VIT : <b>${G.fmt(st.spd)}</b></p><p><x-i class=ic-target></x-i> CRT : <b>${Math.round(st.crit * 100)}%</b></p></div><div class="slotm-spr">${G.speciesSVG(sid, e.stage)}</div>
      <div class="slotm"><div class="slotm-h"><i>${G.CLASSES[sp.c].ico}</i>${esc(G.formName(sid, e.stage).toUpperCase())}</div>
        <div class="slotm-tabs"><button id="smUp" class="gold"><x-i class=ic-arrowup></x-i> FICHE & AMÉLIORER</button><button id="smProf"><x-i class=ic-clipboard></x-i> STATS & COMPÉTENCES</button><button id="smSwap" class="pink">⇄ ÉCHANGER L'ÉQUIPEMENT</button></div>
        <div class="slotm-gear">${Object.entries(G.SLOTS).map(([k, S]) => { const it = e.items[k] && G.S.inv.find(i => i.iid === e.items[k]); return it ? `<div class="gslot r-${G.itR(it)}"><span class="gs-lv">Niv${(it.lv || 0) + 1}</span><span class="gs-ico">${G.ITEMS[it.id].ico}</span><i>${S.ico}</i></div>` : `<div class="gslot empty"><span class="gs-ico">—</span><i>${S.ico}</i></div>`; }).join('')}</div>
        <button class="slotm-rm" id="smRm">⊖ RETIRER DE L'ÉQUIPE</button></div></div>`);
    G.$('#modals').appendChild(m);
    const close = () => { m.classList.add('out'); setTimeout(() => m.remove(), 200); };
    m.onclick = (ev) => { if (ev.target === m) close(); };
    G.$('#smRm', m).onclick = () => { close(); remove(); };
    G.$('#smProf', m).onclick = () => { close(); G.profile3 ? G.profile3(sid, redraw) : G.creatureDetail(sid, redraw); };
    G.$('#smUp', m).onclick = () => { close(); G.creatureScreen(sid, redraw); };
    G.$('#smSwap', m).onclick = () => {
      close();
      G.choose('⇄ Échanger tout l\'équipement avec...', `<div class="pgrid sm">${G.sortedOwned().filter(s => s !== sid).map(s => G.petCard(s)).join('')}</div>`, ['Annuler'], (box, cl) => {
        G.$$('.pcard', box).forEach(c => c.onclick = () => { const o = G.S.coll[c.dataset.sid]; const tmp = e.items; e.items = o.items || {}; o.items = tmp; G.save(); G.sfx('coin'); G.toast('Équipements échangés !'); cl(); redraw(); });
      });
    };
  }
  function typeChart(sel, foes) {
    const f = foes[0]; let tip = '';
    if (f) {
      const weak = sel.filter(s => G.TYPES[f.t].beats === G.SPECIES[s].t);
      const strongT = Object.keys(G.TYPES).find(k => G.TYPES[k].beats === f.t);
      tip = `L'adversaire est de type <b>${G.TYPES[f.t].ico} ${G.TYPES[f.t].n}</b>. ${weak.length ? `<b>${weak.map(s => esc(G.formName(s, G.S.coll[s].stage).toUpperCase())).join(', ')}</b> va prendre cher. ` : ''}Pense à aligner un zob de type <b>${G.TYPES[strongT].ico} ${G.TYPES[strongT].n.toUpperCase()}</b>.`;
    }
    const m = G.h(`<div class="modal-wrap"><div class="tchart"><h1>AVANTAGES DE TYPE</h1><div class="tc-h"><span>TYPE</span><span>FORT CONTRE</span><span>TYPE</span></div>${Object.entries(G.TYPES).map(([k, t]) => `<div class="tc-r"><span><i>${t.ico}</i>${t.n}</span><em>→</em><span><i>${G.TYPES[t.beats].ico}</i>${G.TYPES[t.beats].n}</span></div>`).join('')}${tip ? `<div class="tc-tip"><b>ASTUCE</b><p>${tip}</p></div>` : ''}<p class="odds-close">TOUCHER POUR FERMER</p></div></div>`);
    G.$('#modals').appendChild(m); m.onclick = () => { m.classList.add('out'); setTimeout(() => m.remove(), 200); };
  }
  function loadTeams(cur, pick) {
    const card = (t, i, last) => `<div class="lt-card"><div class="lt-h">${last ? '<b>Dernière équipe</b>' : `<b>${esc(t.name)}</b><button data-ren="${i}"><x-i class=ic-pen></x-i></button><button data-del="${i}"><x-i class=ic-trash></x-i></button>`}</div><button class="lt-row" data-pick="${last ? 'last' : i}">${(last ? t : t.sids).filter(s => G.S.coll[s]).map(s => `<div class="lt-mini" style="${G.elBG(G.SPECIES[s].t)}"><span>Niv${G.S.coll[s].lvl}</span>${G.speciesSVG(s, G.S.coll[s].stage)}<b>${esc(G.formName(s, G.S.coll[s].stage).toUpperCase())}</b></div>`).join('')}<em>›</em></button>${last ? '<small>Ta dernière équipe de combat</small>' : ''}</div>`;
    const m = G.h(`<div class="modal-wrap"><div class="ltm"><div class="ltm-h">CHARGER UNE ÉQUIPE</div><div class="ltm-b">${G.S.lastTeam.length ? card(G.S.lastTeam, 0, true) : ''}${G.S.teams.map((t, i) => card(t, i)).join('')}<button class="v3btn blue wide" id="ltSave"><x-i class=ic-save></x-i> Sauvegarder l'équipe actuelle</button></div><button class="ltm-cancel" id="ltX">ANNULER</button></div></div>`);
    G.$('#modals').appendChild(m);
    const close = () => { m.classList.add('out'); setTimeout(() => m.remove(), 200); };
    G.$('#ltX', m).onclick = close;
    G.$$('[data-pick]', m).forEach(b => b.onclick = () => { const k = b.dataset.pick; pick(k === 'last' ? G.S.lastTeam : G.S.teams[+k].sids); close(); });
    G.$$('[data-del]', m).forEach(b => b.onclick = () => { G.S.teams.splice(+b.dataset.del, 1); G.save(); close(); loadTeams(cur, pick); });
    G.$$('[data-ren]', m).forEach(b => b.onclick = () => { const i0 = +b.dataset.ren; G.askText('Nom de l\'équipe', G.S.teams[i0].name).then(n => { if (n) { G.S.teams[i0].name = n.slice(0, 20); G.save(); } close(); loadTeams(cur, pick); }); });
    G.$('#ltSave', m).onclick = () => { if (!cur.length) return; if (G.S.teams.length >= 6) { G.toast('6 équipes maximum.'); return; } G.S.teams.push({ name: ['Boss', 'Équipe', 'Rush', 'Tank', 'Farm', 'Fun'][G.S.teams.length], sids: cur.slice() }); G.save(); close(); loadTeams(cur, pick); };
  }

  /* ---------- combat hors expédition ---------- */
  async function sideBattle(sids, enemies, opt) {
    const saved = G.RUN; G.RUN = null;
    const syn = G.synergies(sids);
    const allies = sids.map(s => G.unitFromColl(s, null, syn));
    const res = await G.startBattle(Object.assign({ allies, enemies, kind: opt.kind || 'boss', biome: opt.biome || 0, title: opt.title || '' }, opt));
    if (G.RUN === null) G.RUN = saved;
    if (res.win || res.timeUp) sids.forEach(s => { const e = G.S.coll[s]; e.bat = (e.bat || 0) + (res.win ? 1 : 0); });
    return res;
  }
  G.sideBattle = sideBattle;
  const avgLvl = (sids) => Math.round(sids.reduce((a, s) => a + G.S.coll[s].lvl, 0) / Math.max(1, sids.length));

  /* ================== ENTRAÎNEMENT & DONJONS ================== */
  let trainSid = null;
  let dungDiff = 0, dungSet = 'furie';
  G.trainingScreen = function (tab = 'train', sid) {
    G.refreshKeys();
    if (sid) trainSid = sid;
    if (!trainSid || !G.S.coll[trainSid]) trainSid = G.S.team[0] || Object.keys(G.S.coll)[0];
    const tabs = `<div class="tr-tabs"><button class="trt ${tab === 'train' ? 'on' : ''}" data-t="train">ENTRAÎNEMENT</button><button class="trt ${tab === 'xp' ? 'on' : ''}" data-t="xp">XP TRAIN</button><button class="trt ${tab === 'boss' ? 'on' : ''}" data-t="boss">BOSS</button><button class="trt ${tab === 'equip' ? 'on' : ''}" data-t="equip">ÉQUIP.</button></div>`;
    const DD = G.DUNG_DIFF[dungDiff];
    const diffRow = `<div class="db-diff">${G.DUNG_DIFF.map((d, i) => `<button class="chip ${i === dungDiff ? 'on' : ''}" data-dd="${i}">${d.n} · <x-i class=ic-key></x-i>${d.keys}</button>`).join('')}</div>`;
    const keysBox = `<div class="tr-keys"><small>TU AS</small><div class="trk"><button class="trk-plus" id="kPlus">+</button><span class="trk-ico"><x-i class=ic-key></x-i></span><b>${G.res('keys')}/${G.KEYS_MAX} clés de donjon</b></div><p>Recharge dans <em id="kT">--:--:--</em></p>${tab !== 'train' ? diffRow : ''}<button class="v3btn indigo big" id="kGo">ENTRER DANS LE DONJON</button></div>`;
    let body = '';
    const lvl = avgLvl(G.S.team.length ? G.S.team : [trainSid]);
    const xpPerKey = G.ECO.xpTrain(lvl, DD.k);
    const dungBoss = G.BIOMES[G.dayIndex() % 5].boss;
    if (tab === 'train') {
      const e = G.S.coll[trainSid];
      const used = G.trainUsed(e), cap = G.trainCap(e);
      body = `<h1 class="tr-h">ENTRAÎNEMENT</h1><div class="tr-chars">${G.sortedOwned().map(s => `<button class="trc ${s === trainSid ? 'on' : ''}" data-s="${s}">${G.speciesSVG(s, G.S.coll[s].stage, { plain: true })}</button>`).join('')}</div>
        <div class="tr-who"><b>${esc(G.formName(trainSid, e.stage))}</b><span>Points d'entraînement : <b>${used}/${cap}</b></span><div class="cm-bar"><i style="width:${used / cap * 100}%"></i></div><small>Limite : 15 + 10 par ascension + 5 au stade V. Spécialise-toi !</small></div>
        <div class="tr-stats">${Object.entries(G.TRAIN).map(([k, T]) => { const lv = (e.train || {})[k] || 0, c = G.trainCost(lv), ms = G.mastery(lv), full = lv >= G.TRAIN_STAT_MAX || used >= cap; return `<div class="trs m${ms}"><div class="trs-ico">${T.ico}</div><div class="trs-m"><b>${T.n} <em class="mast">${G.MASTERY[ms]}</em></b><small>${T.d} · ${T.mast}</small><div class="cm-bar"><i style="width:${lv / G.TRAIN_STAT_MAX * 100}%"></i></div><span>Niv. ${lv}/${G.TRAIN_STAT_MAX}${lv ? ` · +${(T.per * lv * 100).toFixed(1)}%` : ''}</span></div><button class="trs-btn" data-k="${k}" ${full ? 'disabled' : ''}>${full ? 'MAX' : `+1<small><x-i class=ic-ore></x-i>${G.fmtK(c.ore)} <x-i class=ic-flask></x-i>${G.fmtK(c.jus)}</small>`}</button></div>`; }).join('')}</div>`;
    } else if (tab === 'xp') {
      body = `<h1 class="tr-h">XP TRAIN</h1><div class="tr-hero"><div class="potion3"><i></i><b>XP</b></div><p>${G.fmtK(xpPerKey)} <x-i class=ic-flask></x-i> par clé</p></div>${keysBox}<p class="v3hint">Combat contre des mannequins d'entraînement. Plus ton équipe est forte, plus tu gagnes de Jus.</p>`;
    } else if (tab === 'equip') {
      body = `<h1 class="tr-h">ÉQUIPEMENT</h1><div class="tr-hero"><div class="chest3 big"><i></i></div><p>2 objets du set choisi par victoire</p><small>${DD.n} : objets ${DD.rar >= 1.5 ? 'Épiques à Mythiques' : DD.rar >= 0.8 ? 'Rares à Légendaires' : 'Communs à Épiques'}${DD.excl ? ' · 1 objet LÉGENDAIRE garanti' : ''}</small></div>
        <div class="set-pick">${Object.entries(G.SETS).filter(([, S]) => !S.boss).map(([k, S]) => `<button class="setc ${k === dungSet ? 'on' : ''}" data-set="${k}" style="--c:${S.col}"><i>${S.ico}</i><b>${S.n}</b><small>2 : ${S.d2}<br>4 : ${S.d4}</small></button>`).join('')}</div>${keysBox}`;
    } else {
      body = `<h1 class="tr-h">BOSS</h1><div class="tr-hero"><div class="tr-boss">${G.speciesSVG(dungBoss, 0, { boss: true })}</div><p>${esc(G.BOSSES[dungBoss].n)} · Niv. ${lvl + 2}</p><small>Butin : <x-i class=ic-ore></x-i> Minerai, <x-i class=ic-crystal></x-i> Cristaux, objets</small></div>${keysBox}`;
    }
    const el = G.page('train3', `<button class="tm-back abs" data-close>‹</button>${dexBtn().replace('v3corner l', 'v3corner r')}<div class="v3scroll">${body}<div style="height:130px"></div></div>${tabs}`, null);
    back(el); corners(el);
    G.$$('.trt', el).forEach(b => b.onclick = () => { G.sfx('click'); G.trainingScreen(b.dataset.t); });
    G.$$('.trc', el).forEach(b => b.onclick = () => { trainSid = b.dataset.s; G.trainingScreen('train'); });
    G.$$('[data-dd]', el).forEach(b => b.onclick = () => { dungDiff = +b.dataset.dd; G.sfx('click'); G.trainingScreen(tab); });
    G.$$('[data-set]', el).forEach(b => b.onclick = () => { dungSet = b.dataset.set; G.sfx('click'); G.trainingScreen(tab); });
    G.$$('.trs-btn', el).forEach(b => b.onclick = () => {
      if (!G.doTrain(trainSid, b.dataset.k)) { G.toast('Pas assez de ressources (<x-i class=ic-ore></x-i> / <x-i class=ic-flask></x-i>) ou limite atteinte !'); G.sfx('miss'); return; }
      G.sfx('level'); G.fx.burst(...G.centerOf(b), { color: ['#ffd23f', '#fff'], n: 18, shape: 'star' });
      const lv = G.S.coll[trainSid].train[b.dataset.k]; if (lv % 5 === 0) G.toast(`<x-i class=ic-medal></x-i> Maîtrise ${G.MASTERY[G.mastery(lv)]} atteinte !`, 'gold');
      G.trainingScreen('train');
    });
    G.tick(() => { const t = G.$('#kT'); if (t) t.textContent = G.hms(G.nextMidnight() - Date.now()); });
    const kp = G.$('#kPlus', el); if (kp) kp.onclick = async () => { const i = await G.choose('<x-i class=ic-key></x-i> Acheter des clés', '<p class="center">5 clés de donjon pour <x-i class=ic-gem></x-i> 100 ?</p>', ['Acheter', 'Annuler']); if (i === 0) { if (!G.pay({ gems: 100 })) { G.toast('Pas assez de <x-i class=ic-gem></x-i>'); return; } G.addRes({ keys: 5 }); G.trainingScreen(tab); } };
    const kg = G.$('#kGo', el); if (kg) kg.onclick = () => {
      if (G.res('keys') < DD.keys) { G.toast(`Il faut ${DD.keys} clé(s) ! Recharge à minuit (ou achète-en).`); G.sfx('miss'); return; }
      const mk = (sids) => tab === 'xp'
        ? [0, 1, 2].map(() => { const u = G.makeEnemy('teub', Math.max(1, avgLvl(sids) - 2 + DD.lv)); u.name = 'Mannequin'; u.atk = Math.round(u.atk * (0.4 + dungDiff * 0.25)); return u; })
        : tab === 'equip' ? [0, 1, 2].map(i => G.makeEnemy(G.pick(G.SPECIES_LIST.filter(x => !x.secret && x.r !== 'M')).id, avgLvl(sids) + DD.lv, { elite: i === 0 }))
        : [G.makeEnemy(dungBoss, avgLvl(sids) + 2 + DD.lv, { boss: true })];
      G.teamPick({ mode: tab, back: () => G.trainingScreen(tab), foes: mk(G.S.team.length ? G.S.team : [trainSid]).map(G.foeInfo), onBattle: async (sids) => {
        G.addRes({ keys: -DD.keys }); G.stat('keysUsed', DD.keys); G.addBP(5 * DD.keys);
        const res = await sideBattle(sids, mk(sids), { kind: tab === 'boss' ? 'boss' : tab === 'equip' ? 'elite' : 'combat', biome: tab === 'xp' ? 1 : G.dayIndex() % 5, title: (tab === 'xp' ? 'XP Train' : tab === 'equip' ? 'Donjon d\'Équipement' : 'Donjon de Boss') + ' · ' + DD.n });
        let rw = {}, items = [];
        if (res.win) {
          const L = avgLvl(sids);
          if (tab === 'xp') rw = { jus: G.ECO.xpTrain(L, DD.k) };
          else if (tab === 'equip') { rw = { ore: Math.round((150 + L * 20) * DD.k), dust: 10 * (dungDiff + 1) }; for (let n = 0; n < 2; n++) { const it = G.rollItem(DD.rar); G.giveItem(it, { set: dungSet }); items.push(it); } if (DD.excl) { const it = G.randomItemOfRarity('L'); G.giveItem(it, { set: dungSet }); items.push(it); } }
          else { rw = G.ECO.bossDung(L, DD.k); if (DD.excl && Math.random() < 0.25) rw.gland = 1; if (Math.random() < 0.5 + 0.2 * dungDiff) { const it = G.rollItem(0.5 + DD.rar); G.giveItem(it); items.push(it); } }
          G.addRes(rw); G.stat('wins'); G.statMax('dungDiff', dungDiff + 1);
        }
        await G.alert(res.win ? '<x-i class=ic-trophy></x-i> Donjon terminé !' : '<x-i class=ic-skull></x-i> Échec...', res.win ? `<div class="rw-mats">${G.rewardChips(rw)}</div>${items.map(i => G.itemRow(i)).join('')}` : '<p class="center">La clé est perdue. Entraîne-toi et reviens plus fort !</p>');
        G.trainingScreen(tab);
      } });
    };
  };

  /* ================== BOSS DU JOUR ================== */
  let dbDiff = 0;
  G.dailyBossScreen = function () {
    const d = G.dbState(), B = G.dailyBoss();
    const best = d.best[dbDiff] || { pct: 0, dmg: 0 };
    const tiers = [33, 66, 100];
    const el = G.page('dboss3', `<button class="tm-back abs" data-close>‹</button><div class="db-title"><h1>BOSS DU JOUR</h1><small>STADE ${G.dayIndex() % 50 + 1} · ${esc(B.n.toUpperCase())}</small><i class="db-el">${G.TYPES[B.t].ico}</i></div>
      <div class="db-spr">${G.speciesSVG('db_' + B.id, 0, { boss: true })}</div>
      <div class="db-mech"><b><x-i class=ic-gear></x-i> MÉCANIQUE</b><p>${esc(B.md)}</p></div>
      <div class="db-diff">${G.DB_DIFF.map((x, i) => `<button class="chip ${i === dbDiff ? 'on' : ''}" data-d="${i}">${x.n}${d.best[i] ? ' · ' + Math.round(d.best[i].pct * 100) + '%' : ''}</button>`).join('')}</div>
      <p class="db-res">Résultats dans <em id="dbT">--:--:--</em></p>
      <div class="db-rw-h">RÉCOMPENSES <button id="dbInfo">ⓘ</button></div>
      <div class="db-rw">${[1, 2, 3].map(t => `<div class="dbr ${best.pct * 100 >= tiers[t - 1] ? 'on' : ''}"><div class="dbr-ico">${t === 3 ? G.ITEMS[B.loot].ico : t === 2 ? '<x-i class=ic-crystal></x-i>' : '<x-i class=ic-star></x-i>'}</div><b>PALIER ${t}</b></div>`).join('')}</div>
      <div class="db-bar"><i style="width:${Math.min(100, best.pct * 100)}%"></i><s style="left:33%"></s><s style="left:66%"></s><span style="left:33%">33%</span><span style="left:66%">66%</span></div>
      <p class="db-ch">Chances ${d.chances}/${G.DB_CHANCES} · Meilleur : ${G.fmt(best.dmg)} dégâts</p>
      <button class="v3btn red big db-go" id="dbGo" ${d.chances <= 0 ? 'disabled' : ''}>DÉFIER</button>`, null);
    back(el);
    G.tick(() => { const t = G.$('#dbT'); if (t) t.textContent = G.hms(G.nextMidnight() - Date.now()); });
    G.$$('[data-d]', el).forEach(b => b.onclick = () => { dbDiff = +b.dataset.d; G.dailyBossScreen(); });
    G.$('#dbInfo', el).onclick = () => G.alert('ⓘ Récompenses (' + G.DB_DIFF[dbDiff].n + ')', `<p>Tu as ${G.DB_TURNS} actions du boss pour infliger un maximum de dégâts. Ton <b>meilleur essai</b> du jour compte. Les récompenses arrivent au changement de jour.</p>${[1, 2, 3].map(t => `<p><b>Palier ${t} (${[33, 66, 100][t - 1]}%)</b><br>${G.rewardChips(G.dbRewards(t, dbDiff))}${t === 3 ? `<br>+ chance d'objet exclusif : ${G.ITEMS[B.loot].ico} <b>${esc(G.ITEMS[B.loot].n)}</b>` : ''}</p>`).join('')}<p class="muted small">Chaque essai donne aussi du Minerai immédiatement.</p>`);
    G.$('#dbGo', el).onclick = () => {
      if (d.chances <= 0) return;
      const mkBoss = (sids) => {
        const lvl = avgLvl(sids) + G.DB_DIFF[dbDiff].lv;
        const u = G.makeEnemy('db_' + B.id, lvl, { boss: true });
        u.mech = B.mech; u.name = B.n;
        const allies = sids.map(s => G.unitFromColl(s, null, G.synergies(sids)));
        const est = allies.reduce((a, x) => a + 1.75 * x.atk * x.atk / (x.atk + u.def) * (x.spd / u.spd), 0);
        u.maxhp = Math.max(500, Math.round(est * G.DB_TURNS * G.DB_DIFF[dbDiff].k * 0.8)); u.hp = u.maxhp;
        return u;
      };
      G.teamPick({ mode: 'daily', back: G.dailyBossScreen, foes: [G.foeInfo(mkBoss(G.S.team.length ? G.S.team : Object.keys(G.S.coll).slice(0, 4)))], onBattle: async (sids) => {
        d.chances--; G.stat('dbossTries'); G.addBP(10); G.save();
        const boss = mkBoss(sids);
        const res = await sideBattle(sids, [boss], { kind: 'boss', biome: 4, daily: 1, timeLimit: G.DB_TURNS, title: 'Boss du jour' });
        const pct = Math.min(1, res.bossDmg / res.bossHp);
        sids.forEach(s => { G.S.coll[s].dbk = (G.S.coll[s].dbk || 0) + 1; });
        if (res.win) G.stat('dbossWins');
        const prev = d.best[dbDiff];
        if (!prev || pct > prev.pct) d.best[dbDiff] = { pct, dmg: Math.round(res.bossDmg) };
        G.statMax('dbBest', Math.round(res.bossDmg));
        const part = G.ECO.dbPart(avgLvl(sids));
        G.addRes(part);
        G.sfx(pct >= 1 ? 'rare' : 'win');
        await G.alert('<x-i class=ic-chart></x-i> Résultat', `<div class="center"><p class="big">${G.fmt(Math.round(res.bossDmg))} dégâts</p><div class="db-bar big"><i style="width:${pct * 100}%"></i><s style="left:33%"></s><s style="left:66%"></s></div><p><b>${Math.round(pct * 100)}%</b> des PV du boss · Palier ${G.dbTier(pct)} ${'<x-i class=ic-medal></x-i>'.repeat(G.dbTier(pct))}</p><p class="muted">Récompense immédiate :</p><div class="rw-mats">${G.rewardChips(part)}</div><p class="muted small">Les récompenses de palier arrivent à minuit.</p></div>`);
        G.dailyBossScreen();
      } });
    };
  };

  /* ================== BOSS MENSUEL ================== */
  G.eventBossScreen = function () {
    const ev = G.evState(), BD = G.BOSSES[ev.boss], loot = G.evLoot();
    const lvl = 3 + ev.stage * 3;
    const el = G.page('ev3', `<button class="tm-back abs" data-close>‹</button><button class="ev-gift" id="evGift"><x-i class=ic-gift></x-i></button>
      <div class="db-title"><h1>${esc(BD.n.toUpperCase())}</h1><small>STADE ${ev.stage}</small></div>
      <div class="ev-avail">Disponible encore <b>${G.dh(G.monthEnd() - Date.now())}</b></div><i class="db-el c">${G.TYPES[BD.t].ico}</i>
      <div class="db-spr">${G.speciesSVG(ev.boss, 0, { boss: true })}</div>
      <div class="v3scroll ev-sc">
        <button class="ev-chest" id="evChest"><span class="evc-ico"><x-i class=ic-chest></x-i></span><div><b>COFFRE DU BOSS MENSUEL</b><small>S'ouvre dans <em>${G.dh(G.monthEnd() - Date.now())}</em></small></div><div class="evc-pre">${G.rewardChips(Object.fromEntries(Object.entries(G.evChestContent(ev.stage)).filter(([, v]) => v)).valueOf())}</div><em>›</em></button>
        <div class="p3-sec">✦ BUTIN LÉGENDAIRE</div>
        <div class="ev-loot"><p>Bats ${esc(BD.n)} pour avoir une chance d'obtenir ces objets légendaires.</p><div class="ev-items">${loot.map(id => `<div class="evi"><div class="icard r-L"><div class="ic-ico">${G.ITEMS[id].ico}</div><div class="ic-bot"><i>${G.SLOTS[G.ITEMS[id].slot].ico}</i></div></div><small>${esc(G.ITEMS[id].n.toUpperCase())}</small></div>`).join('')}</div></div>
        <div class="p3-sec">≋ CAPACITÉS PASSIVES</div>
        <div class="ev-loot"><p>• 3 phases, attaque chargée : ${esc((G.SKILLS[BD.charge] || {}).n || '—')}</p><p>• Chaque stade : +3 niveaux. Stade actuel : niveau ${lvl}.</p><p>• Le coffre mensuel dépend du stade max atteint ce mois-ci.</p></div>
        <div style="height:120px"></div>
      </div>
      <button class="v3btn red big ev-go" id="evGo">DÉFIER <x-i class=ic-sword></x-i></button>`, null);
    back(el);
    G.$('#evChest', el).onclick = () => G.alert('<x-i class=ic-chest></x-i> Coffre du Boss Mensuel', `<p class="center">Contenu actuel (stade ${ev.stage}) :</p><div class="rw-mats">${G.rewardChips(G.evChestContent(ev.stage))}</div><p class="center muted">Il s'ouvre automatiquement au début du mois prochain. Plus tu montes de stades, plus il est gros !</p>`);
    G.$('#evGift', el).onclick = () => G.$('#evChest', el).click();
    G.$('#evGo', el).onclick = () => {
      const mk = () => G.makeEnemy(ev.boss, lvl, { boss: true });
      G.teamPick({ mode: 'event', back: G.eventBossScreen, foes: [G.foeInfo(mk())], onBattle: async (sids) => {
        const res = await sideBattle(sids, [mk()], { kind: 'boss', biome: 3, title: 'Boss mensuel' });
        if (res.win) {
          const rw = { gems: 20 + 5 * ev.stage, ore: 200 * ev.stage, eclat: 1 };
          G.addRes(rw); ev.stage++; G.stat('evWins'); G.statMax('evStage', ev.stage); G.stat('bosses');
          let it = null; if (Math.random() < 0.2) { it = G.pick(loot); G.giveItem(it); G.ITEM_SRC[it] = G.ITEM_SRC[it] || 'Boss mensuel'; }
          G.save(); G.sfx('rare');
          await G.alert('<x-i class=ic-crown></x-i> Boss mensuel vaincu !', `<p class="center">Stade ${ev.stage - 1} terminé ! Prochain : stade ${ev.stage}.</p><div class="rw-mats">${G.rewardChips(rw)}</div>${it ? '<p class="center"><b>BUTIN LÉGENDAIRE !</b></p>' + G.itemRow(it) : ''}`);
        } else await G.alert('<x-i class=ic-skull></x-i> Défaite', '<p class="center">Le boss mensuel t\'a mis une raclée. Améliore ton équipe et reviens !</p>');
        G.eventBossScreen();
      } });
    };
  };

  /* ================== BATTLE PASS ================== */
  G.bpScreen = function (tab = 'rw') {
    const b = G.bpState(), lv = G.bpLevel(), pts = b.pts % G.BP_PTS;
    const rows = Array.from({ length: G.BP_LEVELS }, (_, i) => i + 1);
    const cell = (l, elite) => { const r = G.bpReward(l, elite), k = Object.keys(r)[0], got = elite ? b.ce[l] : b.cf[l], can = l <= lv && !got && (!elite || b.elite); return `<button class="bpc ${got ? 'got' : ''} ${can ? 'can' : ''} ${elite && !b.elite ? 'lock' : ''}" data-l="${l}" data-e="${elite ? 1 : 0}">${elite && !b.elite ? '<i class="lk"><x-i class=ic-lock></x-i></i>' : ''}<span class="bpc-ico">${G.resIco(k)}</span><em class="${elite ? 'g' : ''}">${G.fmtK(r[k])}x</em>${got ? '<b class="ck">✓</b>' : ''}</button>`; };
    const el = G.page('bp3', `<div class="v3head"><h1>BATTLE PASS</h1><small class="bp-end">Se termine dans <em>${G.dh(G.bpEnds() - Date.now())}</em></small></div>
      <div class="bp-card"><div class="bp-l"><h2>NIVEAU ${lv}</h2><p>${lv >= G.BP_LEVELS ? 'MAX' : pts + ' / ' + G.BP_PTS + ' points'}</p><div class="bp-bar"><i style="width:${pts / G.BP_PTS * 100}%"></i></div></div><div class="bp-r"><b>PASS ÉLITE</b>${b.elite ? '<span class="bp-ok">✓ ACTIF</span>' : `<button class="v3btn gold" id="bpUp">AMÉLIORER<small><x-i class=ic-gem></x-i> ${G.BP_ELITE_COST}</small></button>`}</div></div>
      <div class="bp-tabs"><button class="${tab === 'rw' ? 'on' : ''}" data-t="rw">RÉCOMPENSES</button><button class="${tab === 'q' ? 'on' : ''}" data-t="q">QUÊTES</button></div>
      <div class="v3scroll bp-body">${tab === 'rw' ? `<div class="bp-rows">${rows.map(l => `<div class="bpr ${l <= lv ? 'reached' : ''}">${cell(l, false)}<div class="bp-dia"><span>${l}</span></div>${cell(l, true)}</div>`).join('')}</div>`
        : `<div class="bp-q"><p class="v3hint">Gagne des points de Battle Pass en jouant : victoires (+3), quêtes du jour (+15), boss du jour (+10), coffre (+5), clés (+5), évolutions (+10), ascensions (+15).</p>${G.S.quests.list.map(q => `<div class="quest ${q.claimed ? 'claimed' : G.questProg(q) >= q.v ? 'ok' : ''}"><div class="q-main"><b>${esc(q.n)}</b><div class="xpbar"><i style="width:${Math.min(100, G.questProg(q) / q.v * 100)}%"></i></div></div><span class="bpq">+15 <x-i class=ic-ticket></x-i></span></div>`).join('')}<button class="v3btn blue wide" id="bpQ">Voir les quêtes du jour</button></div>`}
        <div style="height:120px"></div></div>${G.closeBtn()}`, null);
    back(el);
    G.$$('.bp-tabs button', el).forEach(x => x.onclick = () => G.bpScreen(x.dataset.t));
    const up = G.$('#bpUp', el); if (up) up.onclick = async () => { const i = await G.choose('<x-i class=ic-ticket></x-i> Pass Élite', `<p class="center">Débloquer la colonne Élite (récompenses x4, Glands Mystiques...) pour la saison ?</p>`, [`<x-i class=ic-gem></x-i> ${G.BP_ELITE_COST}`, 'Annuler']); if (i === 0) { if (!G.pay({ gems: G.BP_ELITE_COST })) { G.toast('Pas assez de <x-i class=ic-gem></x-i>'); return; } b.elite = true; G.save(); G.sfx('rare'); G.fx.confetti(100); G.bpScreen(); } };
    const q = G.$('#bpQ', el); if (q) q.onclick = () => G.dailyQuests3();
    G.$$('.bpc', el).forEach(c => c.onclick = () => {
      const l = +c.dataset.l, elite = c.dataset.e === '1';
      if (elite && !b.elite) { G.toast('<x-i class=ic-lock></x-i> Pass Élite requis'); return; }
      if (l > lv) { G.toast(`Niveau ${l} requis`); return; }
      const store = elite ? b.ce : b.cf; if (store[l]) return;
      store[l] = 1; const r = G.bpReward(l, elite); G.addRes(r); G.sfx('coin'); G.fx.burst(...G.centerOf(c), { color: ['#ffd23f', '#fff'], n: 16, shape: 'star' });
      G.toast(`<x-i class=ic-ticket></x-i> ${G.rewardChips(r)}`); c.classList.add('got'); c.classList.remove('can'); c.insertAdjacentHTML('beforeend', '<b class="ck">✓</b>'); G.updatePills();
    });
    const body = G.$('.bp-body', el); requestAnimationFrame(() => { const r = G.$('.bpr:not(.reached)', el); if (r && tab === 'rw') body.scrollTop = Math.max(0, r.offsetTop - 260); });
  };

  /* ================== QUÊTES DU JOUR ================== */
  G.dailyQuests3 = function () {
    G.refreshQuests();
    const L = G.S.quests.list, claimed = L.filter(q => q.claimed).length, allDone = claimed === L.length;
    const finalGot = G.S.qfinal === G.today();
    const el = G.page('dq3', `<div class="dq-top"><h1>QUÊTES DU JOUR</h1><p>Renouvellement dans <em id="dqT">--:--:--</em></p>
      <div class="dq-track"><i class="dq-start"></i>${L.map((q, i) => `<div class="dq-node ${q.claimed ? 'on' : ''}"><span>${['<x-i class=ic-ore></x-i>', '<x-i class=ic-flask></x-i>', '<x-i class=ic-crystal></x-i>', '<x-i class=ic-gem></x-i>', '<x-i class=ic-star></x-i>'][i % 5]}</span>${q.claimed ? '<b>✓</b>' : ''}</div>`).join('')}<div class="dq-node big ${finalGot ? 'on' : allDone ? 'can' : ''}" id="dqFinal"><span><x-i class=ic-gift></x-i></span>${finalGot ? '<b>✓</b>' : ''}</div><s style="width:${claimed / L.length * 86}%"></s></div></div>
      <div class="dq-sheet">${allDone && finalGot ? `<h2>TOUT EST FAIT POUR AUJOURD'HUI !</h2><div class="dq-dance">${G.S.team.slice(0, 3).map((s, i) => `<div style="--i:${i}">${G.speciesSVG(s, G.S.coll[s].stage)}</div>`).join('')}</div>` :
        `${L.map((q, i) => { const p = G.questProg(q), ok = p >= q.v; return `<div class="dq-q ${q.claimed ? 'claimed' : ok ? 'ok' : ''}"><div class="q-main"><b>${esc(q.n)}</b><div class="xpbar"><i style="width:${Math.min(100, p / q.v * 100)}%"></i></div><small>${Math.min(p, q.v)} / ${q.v}</small></div><button class="v3btn ${ok && !q.claimed ? 'gold' : 'dis'}" data-q="${i}" ${ok && !q.claimed ? '' : 'disabled'}>${q.claimed ? '✓' : `<x-i class=ic-gem></x-i>${q.gems} +<x-i class=ic-ticket></x-i>15`}</button></div>`; }).join('')}
        ${allDone && !finalGot ? '<button class="v3btn gold wide big" id="dqF"><x-i class=ic-gift></x-i> RÉCUPÉRER LE GRAND COFFRE</button>' : `<p class="v3hint">Termine les ${L.length} quêtes pour ouvrir le grand coffre : ${G.rewardChips(G.QUEST_FINAL)}</p>`}`}
      </div>${G.closeBtn()}`, null);
    back(el);
    G.tick(() => { const t = G.$('#dqT'); if (t) t.textContent = G.hms(G.nextMidnight() - Date.now()); });
    G.$$('[data-q]', el).forEach(b => b.onclick = () => { const q = L[+b.dataset.q]; if (q.claimed) return; q.claimed = true; G.S.gems += q.gems; G.addBP(15); G.save(); G.sfx('rare'); G.dailyQuests3(); });
    const f = G.$('#dqF', el) || (allDone && !finalGot ? G.$('#dqFinal', el) : null);
    if (f) f.onclick = () => { G.S.qfinal = G.today(); G.addRes(G.QUEST_FINAL); G.sfx('rare'); G.fx.confetti(100); G.dailyQuests3(); };
  };

  /* ================== RÉCOMPENSE QUOTIDIENNE (30 jours) ================== */
  G.daily30Screen = function () {
    const c = G.S.daily.count || 0, avail = G.dailyAvailable(), base = Math.floor((avail ? c : c - 1) / 30) * 30;
    const el = G.page('d30s', `<h1 class="d30-h">CADEAU DU JOUR</h1><p class="d30-s">Série : ${G.S.daily.streak} jour(s) <x-i class=ic-fire></x-i></p>
      <div class="d30-grid">${G.DAILY30.map((r, i) => { const n = base + i, got = n < c, today = avail && n === c; const k = Object.keys(r)[0]; return `<button class="d30 ${got ? 'got' : ''} ${today ? 'today' : ''}" data-i="${i}"><span>${G.resIco(k)}</span><em>${G.fmtK(r[k])}</em>${got ? '<b>✓</b>' : ''}<i>${i + 1}</i></button>`; }).join('')}</div>
      ${G.closeBtn()}`, null);
    back(el);
    const t = G.$('.d30.today', el); if (t) t.onclick = () => { const r = G.claimDaily(); if (!r) return; G.sfx('rare'); G.fx.confetti(60); G.toast(`<x-i class=ic-gift></x-i> ${G.rewardChips(r.r)}`, 'gold'); G.daily30Screen(); };
  };

  /* ================== MISSIONS ================== */
  G.missionsScreen = function () {
    const M = G.mission(), cur = Math.min(M.v, G.S.stats[M.st] || 0), done = cur >= M.v;
    const el = G.page('mis3', `<h1 class="mis-h">MISSIONS</h1>
      <div class="mis-card"><div class="mis-prog">PROGRESSION : ${cur}/${M.v}</div><h2><x-i class=ic-target></x-i> ${esc(M.n)}</h2><hr><b class="mis-rw"><x-i class=ic-gift></x-i> Récompenses</b>
        <div class="mis-items">${Object.entries(M.r).map(([k, v]) => `<div class="mi"><span>${G.resIco(k)}</span><b>${G.fmtK(v)}</b></div>`).join('')}</div>
        <button class="v3btn ${done ? 'gold' : 'indigo'} wide big" id="misGo">${done ? 'RÉCUPÉRER' : 'Y ALLER →'}</button></div>
      <p class="v3hint light">Mission ${(G.S.missionIdx || 0) + 1} · Les missions s'enchaînent et guident ta progression.</p>${G.closeBtn()}`, null);
    back(el);
    G.$('#misGo', el).onclick = () => {
      if (done) { G.addRes(M.r); G.S.missionIdx = (G.S.missionIdx || 0) + 1; G.save(); G.sfx('rare'); G.fx.confetti(60); G.missionsScreen(); return; }
      ({ battle: () => G.S.run ? G.resumeRun() : G.teamPick({ mode: 'run' }), pets: G.petsScreen, home: G.home, dboss: G.dailyBossScreen, train: () => G.trainingScreen(), hatch: G.hatchScreen }[M.go] || G.home)();
    };
  };

  /* ================== TRACKS ================== */
  G.tracksScreen = function (tab = 'pets') {
    const tr = G.TRACKS[tab];
    let part = tr.parts.findIndex((p, pi) => p.some((m, i) => !G.S.tracksClaimed[tab + pi + '_' + i]));
    if (part < 0) part = tr.parts.length - 1;
    const P = tr.parts[part], doneN = P.filter((m, i) => G.S.tracksClaimed[tab + part + '_' + i]).length;
    const partKey = 'part_' + tab + part, partOk = doneN === P.length && !G.S.tracksClaimed[partKey];
    const has = (k) => G.TRACKS[k].parts.some((p, pi) => p.some((m, i) => !G.S.tracksClaimed[k + pi + '_' + i] && m.fn() >= m.v));
    const el = G.page('trk3', `<h1 class="trk-h">TRACKS</h1>
      <div class="trk-tabs">${Object.entries(G.TRACKS).map(([k, t]) => `<button class="${k === tab ? 'on' : ''}" data-t="${k}">${t.n.toUpperCase()}${has(k) ? '<i class="bang">!</i>' : ''}</button>`).join('')}</div>
      <div class="v3scroll"><div class="trk-sum"><div><b>PARTIE ${part + 1} SUR ${tr.parts.length}</b><p>${doneN} paliers sur ${P.length} terminés.</p><div class="trk-bar"><i style="width:${doneN / P.length * 100}%"></i></div></div><button class="trk-egg ${partOk ? 'can' : ''}" id="trkPart"><span><x-i class=ic-egg></x-i></span><b>${G.S.tracksClaimed[partKey] ? '✓' : '1'}</b></button></div>
        ${P.map((m, i) => { const k = tab + part + '_' + i, got = G.S.tracksClaimed[k], v = m.fn(), ok = v >= m.v, rk = Object.keys(m.r)[0]; return `<div class="trk-m ${got ? 'got' : ok ? 'ok' : ''}" data-k="${k}" data-i="${i}"><div class="trk-rw"><span>${G.resIco(rk)}</span><em>${G.fmtK(m.r[rk])}</em></div><div class="trk-t"><b>${esc(m.n)}</b>${got ? '' : `<small>${Math.min(v, m.v)}/${m.v}</small><div class="trk-bar sm"><i style="width:${Math.min(100, v / m.v * 100)}%"></i></div>`}</div>${got ? '<b class="ck">✓</b>' : ok ? '<button class="v3btn gold">OK</button>' : ''}</div>`; }).join('')}
        <div style="height:120px"></div></div>${G.closeBtn()}`, null);
    back(el);
    G.$$('.trk-tabs button', el).forEach(b => b.onclick = () => G.tracksScreen(b.dataset.t));
    G.$$('.trk-m.ok', el).forEach(c => c.onclick = () => { G.S.tracksClaimed[c.dataset.k] = 1; G.addRes(P[+c.dataset.i].r); G.sfx('rare'); G.tracksScreen(tab); });
    G.$('#trkPart', el).onclick = () => { if (!partOk) { G.toast('Termine tous les paliers de la partie !'); return; } G.S.tracksClaimed[partKey] = 1; G.addRes(G.TRACK_PART_REWARD); G.sfx('rare'); G.fx.confetti(80); G.tracksScreen(tab); };
  };

  /* ================== CLASSEMENT ================== */
  let lbCat = 'floor';
  const LB = {
    floor: { n: 'Classement des étages', ico: '<x-i class=ic-crown></x-i>', col: 'ÉTAGE', me: () => (G.S.stats.floorsCleared || 0) + 1, base: 40 },
    score: { n: 'Meilleur score', ico: '<x-i class=ic-trophy></x-i>', col: 'SCORE', me: () => G.S.stats.bestScore || 0, base: 30000 },
    dboss: { n: 'Boss quotidien', ico: null, boss: () => 'db_couillo', col: 'PALIER', me: () => (G.dbState().tier || 1), base: 12 },
    event: { n: 'Boss mensuel', ico: null, boss: () => G.S.ev.boss, col: 'STADE', me: () => (G.S.ev.stage || 1) - 1, base: 18 },
    hard: { n: 'Mode Raideur', ico: '<x-i class=ic-dice></x-i>', col: 'RAIDEUR', me: () => G.S.maxAsc || 0, base: 8 },
    dmg: { n: 'Dégâts totaux', ico: '<x-i class=ic-fire></x-i>', col: 'DÉGÂTS', me: () => G.S.stats.damage || 0, base: 900000 },
  };
  G.leaderScreen = function () {
    const C = LB[lbCat], my = C.me();
    const rng = G.seeded(G.hash(lbCat + G.today()));
    const rivals = G.RIVAL_NAMES.map((n, i) => ({ n, v: Math.round(C.base * Math.pow(0.82, i) * (0.85 + rng() * 0.3)), s: G.SPECIES_LIST[Math.floor(rng() * 30)].id }));
    const all = rivals.concat([{ n: G.S.name, v: my, me: 1, s: G.S.team[0] }]).sort((a, b) => b.v - a.v);
    const el = G.page('lb3', `<button class="lb-title" id="lbCat"><h1>CLASSEMENT ▾</h1></button><div class="lb-chips"><span><x-i class=ic-sparkle></x-i> Slipland</span><span>${C.ico || '<x-i class=ic-skull></x-i>'} ${esc(C.col)}</span></div>
      <div class="lb-head"><span>RANG</span><span>JOUEUR</span><span>${C.col}</span></div>
      <div class="v3scroll lb-list">${all.map((r, i) => `<div class="lb-r ${r.me ? 'me' : ''}"><b>#${i + 1}</b><div class="lb-av">${r.s && G.SPECIES[r.s] ? G.speciesSVG(r.s, 0, { plain: true }) : ''}</div><span>${esc(r.n)}</span><em>${G.fmtK(r.v)}</em></div>`).join('')}<p class="v3hint light">Classement local : tes records contre les légendes de Slipland. Recalculé chaque jour.</p><div style="height:120px"></div></div>${G.closeBtn()}`, null);
    back(el);
    G.$('#lbCat', el).onclick = () => {
      const m = G.h(`<div class="modal-wrap sheet-wrap"><div class="lbsheet"><div class="lbs-top"><div class="lbs-me">${(() => { const ld = G.S.team.find(x => G.S.coll[x]) || Object.keys(G.S.coll)[0]; return ld ? G.speciesSVG(ld, G.S.coll[ld].stage) : ''; })()}<div><b>Slipland</b><small>${esc(G.S.name)}</small></div></div><div class="lbs-glob"><x-i class=ic-planet></x-i> Local</div></div><small class="lbs-c">Catégorie</small>
        <div class="lbs-list">${Object.entries(LB).map(([k, c]) => `<button class="lbs ${k === lbCat ? 'on' : ''}" data-k="${k}"><span class="lbs-ico">${c.boss && (G.BOSSES[c.boss()] || G.SPECIES[c.boss()]) ? G.speciesSVG(c.boss(), 0, { boss: true }) : (c.ico || G.icon('trophy'))}</span><b>${c.n}</b>${k === 'event' ? '<em><x-i class=ic-trophy></x-i> Prix</em>' : ''}${k === lbCat ? '<i>✓</i>' : ''}</button>`).join('')}</div><p class="lbs-note">LES CLASSEMENTS SE RECALCULENT CHAQUE JOUR.</p></div></div>`);
      G.$('#modals').appendChild(m);
      m.onclick = (e) => { if (e.target === m) { m.classList.add('out'); setTimeout(() => m.remove(), 200); } };
      G.$$('.lbs', m).forEach(b => b.onclick = () => { lbCat = b.dataset.k; m.remove(); G.leaderScreen(); });
    };
  };

  /* ================== PALIERS D'ÉTAGES (parrainage) ================== */
  G.floorsScreen = function () {
    const n = G.S.stats.floorsCleared || 0;
    const el = G.page('fl3', `<h1 class="fl-h">DÉFIS D'ÉTAGES</h1><p class="fl-s">${n} étages franchis</p>
      <div class="fl-card"><div class="fl-band">JEAN-MICHEL T'A INVITÉ</div><b class="fl-yr">TES RÉCOMPENSES</b><div class="fl-row">${G.FLOOR_MS.map((m, i) => { const ok = n >= m.f, got = G.S.floorMs[i]; const k = Object.keys(m.r)[0]; return `<button class="flr ${got ? 'got' : ok ? 'can' : ''}" data-i="${i}"><span>${G.resIco(k)}</span>${got ? '<i>✓</i>' : ''}<small>Étage</small><b>${m.f}</b></button>`; }).join('')}</div></div>
      <div class="fl-bubble">Dis à tes amis de franchir plus d'étages !</div>
      <div class="fl-sled"><div class="sled"></div>${G.S.team.slice(0, 4).map((s, i) => `<div class="fl-c" style="--i:${i}">${G.speciesSVG(s, G.S.coll[s].stage)}</div>`).join('')}</div>
      <button class="v3btn gold big fl-share" id="flShare">⇪ PARTAGER MES EXPLOITS</button>${G.closeBtn()}`, null);
    back(el);
    G.$$('.flr.can', el).forEach(b => b.onclick = () => { const i = +b.dataset.i; G.S.floorMs[i] = 1; G.addRes(G.FLOOR_MS[i].r); G.sfx('rare'); G.fx.confetti(50); G.floorsScreen(); });
    G.$('#flShare', el).onclick = async () => {
      const txt = `J'ai franchi ${n} étages dans SLIPLAND / CHIBRE QUEST avec mon équipe de zobs ! Record : ${G.fmt(G.S.stats.bestScore || 0)} points.`;
      try { if (navigator.share) await navigator.share({ text: txt }); else { await navigator.clipboard.writeText(txt); G.toast('<x-i class=ic-clipboard></x-i> Copié dans le presse-papier !'); } } catch (e) { G.toast(txt); }
    };
  };

  /* ================== DEX ================== */
  G.dex3 = function (tab = 'pets', sub = 'base') {
    let grid = '';
    if (tab === 'pets') {
      const list = G.SPECIES_LIST;
      if (sub === 'base') grid = list.map(s => { const own = !!G.S.coll[s.id], seen = own || Object.keys(G.S.dex.seen).some(k => k.startsWith(s.id + '_')); return `<button class="dx ${own ? 'own' : seen ? 'seen' : ''}" data-sid="${s.id}">${G.speciesSVG(s.id, 0, { silhouette: !own, plain: true })}<b>${own || seen ? esc(s.n) : ''}</b></button>`; }).join('');
      else if (sub === 'forms') grid = list.flatMap(s => [0].concat((s.evo || []).map((_, i) => i + 1)).map(f => ({ s, f })).concat(G.SECRET_FORMS[s.id] ? [{ s, f: 'sf' }] : [])).map(({ s, f }) => { if (f === 'sf') { const got = G.S.coll[s.id] && G.S.coll[s.id].sf; return `<button class="dx ${got ? 'own' : ''}" data-sid="${s.id}">${got ? G.speciesSVG(s.id, G.S.coll[s.id].stage) : G.speciesSVG(s.id, G.maxStage(s.id), { silhouette: true })}<b>${got ? esc(G.SECRET_FORMS[s.id].n) : '<x-i class=ic-acorn></x-i> ???'}</b></button>`; } const got = G.S.dex.caught[G.formKey(s.id, f)]; return `<button class="dx ${got ? 'own' : ''}" data-sid="${s.id}">${G.speciesSVG(s.id, f, { silhouette: !got, plain: true })}<b>${got ? esc(G.formName(s.id, f)) : ''}</b></button>`; }).join('');
      else grid = list.filter(s => G.S.coll[s.id]).map(s => { const e = G.S.coll[s.id]; return `<button class="dx own" data-sid="${s.id}">${G.speciesSVG(s.id, e.stage)}<b>${esc(G.formName(s.id, e.stage))} ${G.ascStars(e.asc, 'sm')}</b></button>`; }).join('') || '<p class="muted">Aucune créature.</p>';
    } else if (tab === 'items') {
      grid = Object.entries(G.ITEMS).map(([k, I]) => { const own = G.S.inv.some(i => i.id === k); return `<button class="dx it ${own ? 'own' : ''}" data-it="${k}"><div class="icard r-${I.r} ${own ? '' : 'dim'}"><div class="ic-ico">${own ? I.ico : '?'}</div><div class="ic-bot"><i>${G.SLOTS[I.slot].ico}</i></div></div><b>${own ? esc(I.n) : '???'}</b></button>`; }).join('');
    } else {
      const ids = Object.keys(G.BOSSES);
      grid = `<div class="dx-tip"><x-i class=ic-sparkle></x-i> Les Boss appartiennent à la classe Cauchemar. Contrairement aux zobs, ils sont hostiles par nature, ne s'attachent à personne et changent d'humeur sans prévenir.</div>` + ids.map((k, i) => `<button class="dxb" data-b="${k}"><span class="dxb-n">B${String(i + 1).padStart(2, '0')}</span><div class="dxb-spr">${G.speciesSVG(k, 0, { boss: true })}</div><b>${esc(G.BOSSES[k].n.toUpperCase())}</b></button>`).join('');
    }
    const el = G.page('dex3 ' + tab, `<h1 class="dx-h">DEX</h1><div class="dx-tabs">${[['pets', 'ZOBS'], ['items', 'OBJETS'], ['bosses', 'BOSS']].map(([k, n]) => `<button class="${k === tab ? 'on' : ''}" data-t="${k}">${n}</button>`).join('')}</div>
      ${tab === 'pets' ? `<div class="dx-sub">${[['base', 'BASE'], ['forms', '<x-i class=ic-planet></x-i> FORMES'], ['asc', 'ASCENSION']].map(([k, n]) => `<button class="${k === sub ? 'on' : ''}" data-s="${k}">${n}</button>`).join('')}</div>` : ''}
      <div class="v3scroll"><div class="${tab === 'bosses' ? 'dxb-grid' : 'dx-grid'}">${grid}</div><p class="v3hint">${Object.keys(G.S.coll).length}/${G.SPECIES_LIST.length} espèces</p><div style="height:120px"></div></div>${G.closeBtn()}`, null);
    back(el);
    G.$$('.dx-tabs button', el).forEach(b => b.onclick = () => G.dex3(b.dataset.t));
    G.$$('.dx-sub button', el).forEach(b => b.onclick = () => G.dex3('pets', b.dataset.s));
    G.$$('.dx[data-sid]', el).forEach(b => b.onclick = () => G.creatureDetail(b.dataset.sid, () => G.dex3(tab, sub)));
    G.$$('.dx[data-it]', el).forEach(b => b.onclick = () => { const I = G.ITEMS[b.dataset.it]; G.alert(I.ico + ' ' + I.n, G.itemRow(b.dataset.it) + `<p class="center muted small">Emplacement : ${G.SLOTS[I.slot].n}${G.ITEM_SRC[b.dataset.it] ? ' · ' + esc(G.ITEM_SRC[b.dataset.it]) : ''}</p>`); });
    G.$$('.dxb', el).forEach(b => b.onclick = () => { const B = G.BOSSES[b.dataset.b]; G.alert('<x-i class=ic-skull></x-i> ' + B.n, `<div class="center"><div class="ev-spr">${G.speciesSVG(b.dataset.b, 0, { boss: true })}</div><p>${G.TYPES[B.t].ico} ${G.TYPES[B.t].n}</p><p class="dt-quote">« ${esc(B.intro)} »</p>${B.mech ? `<p><x-i class=ic-gear></x-i> ${esc(G.DAILY_BOSSES.find(x => 'db_' + x.id === b.dataset.b).md)}</p>` : ''}</div>`); });
    const dxo = G.$('#dxOld', el); if (dxo) dxo.onclick = () => G.dex3();
  };

  /* ================== PARAMÈTRES ================== */
  G.PATCH_NOTES = [
    ['v3.0 — Slipland Premium', 'Nouvelle interface complète, équipes de 4, évolution en 8 stades + formes secrètes, ascension ★1-★5, entraînement avec maîtrises, 4 emplacements d\'équipement, coffre idle 24 h, boss du jour (7 mécaniques), boss mensuel, donjons à clés, battle pass, œufs, missions, tracks, calendrier 30 jours.'],
    ['v2.0 — Premium', 'Ultimes, combos, boss à 3 phases, météo, casino, forge, arène, garde-robe, affinité.'],
    ['v1.0', 'Sortie de Chibre Quest. Slipland est en danger.'],
  ];
  G.settings3 = function () {
    const st = G.S.settings, lead = G.S.avatar || G.S.team[0];
    const row = (id, ico, n, extra = '') => `<button class="st-row" id="${id}"><i>${ico}</i><b>${n}</b>${extra}</button>`;
    const el = G.page('set3', `<h1 class="set-h">PARAMÈTRES</h1><div class="v3scroll">
      <small class="set-sec">MON COMPTE</small>
      <button class="st-acc" id="sAcc"><div class="st-ava">${lead ? G.speciesSVG(lead, G.S.coll[lead].stage) : ''}</div><b>${esc(G.S.name)}#${String(G.hash(String(G.S.created)) % 10000).padStart(4, '0')}</b><em>›</em></button>
      ${row('sName', '@', 'Changer de pseudo')}${row('sAva', '<x-i class=ic-screen></x-i>', 'Changer d\'avatar')}
      <small class="set-sec">GÉNÉRAL</small>
      ${row('sSound', '<x-i class=ic-music></x-i>', 'Sons & vibrations', `<em class="st-v">${st.sound ? 'ON' : 'OFF'} / ${st.vibe ? 'ON' : 'OFF'}</em>`)}
      ${row('sGfx', '<x-i class=ic-screen></x-i>', 'Graphismes', `<em class="st-v">${st.fx ? 'Effets élevés' : 'Effets réduits'}</em>`)}${row('sMotion', '<x-i class=ic-fast></x-i>', 'Animations', `<em class="st-v">${st.reduce ? 'Réduites' : 'Normales'}</em>`)}
      ${row('sSpeed', '<x-i class=ic-fast></x-i>', 'Vitesse de combat', `<em class="st-v">x${G.speedMul}</em>`)}
      ${row('sLang', '<x-i class=ic-planet></x-i>', 'Langue', '<em class="st-v">Français</em>')}
      ${row('sInstall', '<x-i class=ic-screen></x-i>', 'Installer sur l\'écran d\'accueil', `<em class="st-v">${G.isStandalone && G.isStandalone() ? 'Installé ✓' : ''}</em>`)}
      ${row('sAdv', '<x-i class=ic-key></x-i>', 'Codes secrets & sauvegarde')}
      ${row('sLore', '<x-i class=ic-book></x-i>', 'Lore de Slipland')}
      ${row('sBug', '<x-i class=ic-paw></x-i>', 'Signaler un bug')}
      ${row('sNotes', '<x-i class=ic-scroll></x-i>', 'Notes de mise à jour')}
      <div style="height:130px"></div></div>${G.closeBtn()}`, null);
    back(el);
    const on = (id, fn) => { G.$('#' + id, el).onclick = () => { G.sfx('click'); fn(); }; };
    on('sAcc', () => G.alert('<x-i class=ic-person></x-i> Profil', `<div class="center"><div class="ev-spr">${lead ? G.speciesSVG(lead, G.S.coll[lead].stage) : ''}</div><h2>${esc(G.S.name)}</h2><p>Espèces : ${Object.keys(G.S.coll).length} · Étages franchis : ${G.S.stats.floorsCleared || 0} · Record : ${G.fmt(G.S.stats.bestScore || 0)}</p><p>Victoires : ${G.S.stats.wins || 0} · Boss : ${G.S.stats.bosses || 0}</p></div>`));
    on('sName', async () => { const n = await G.askText('Nouveau pseudo', G.S.name); if (n && n.trim()) { G.S.name = n.trim().slice(0, 20); G.save(); G.settings3(); } });
    on('sAva', () => G.choose('<x-i class=ic-screen></x-i> Choisis ton avatar', `<div class="pgrid sm">${G.sortedOwned().map(s => G.petCard(s)).join('')}</div>`, ['Annuler'], (box, close) => { G.$$('.pcard', box).forEach(c => c.onclick = () => { G.S.avatar = c.dataset.sid; G.S.avatarHome = c.dataset.sid; G.save(); close(); G.settings3(); }); }));
    on('sSound', async () => { const i = await G.choose('<x-i class=ic-music></x-i> Sons & vibrations', '', [`Sons : ${st.sound ? 'ON' : 'OFF'}`, `Vibrations : ${st.vibe ? 'ON' : 'OFF'}`, 'Fermer']); if (i === 0) st.sound = st.sound ? 0 : 1; if (i === 1) st.vibe = st.vibe ? 0 : 1; G.save(); G.settings3(); });
    on('sGfx', () => { st.fx = st.fx ? 0 : 1; document.documentElement.classList.toggle('lowfx', !st.fx); G.save(); G.settings3(); });
    on('sMotion', () => { st.reduce = st.reduce ? 0 : 1; document.documentElement.classList.toggle('reduce-motion', !!st.reduce); G.save(); G.settings3(); G.toast(st.reduce ? 'Animations réduites' : 'Animations normales'); });
    on('sSpeed', () => { const sp = [1, 2, 3]; G.speedMul = sp[(sp.indexOf(G.speedMul) + 1) % 3]; st.speed = G.speedMul; G.save(); G.settings3(); });
    on('sLang', () => G.toast('<x-i class=ic-flag></x-i><x-i class=ic-flag></x-i> Seul le français est disponible. Le zob est universel.'));
    on('sInstall', () => G.installApp());
    on('sAdv', () => G.settingsScreen());
    on('sLore', () => G.loreScreen());
    on('sBug', () => G.alert('<x-i class=ic-paw></x-i> Signaler un bug', '<p>Exporte ta sauvegarde (Codes secrets & sauvegarde → Exporter) et décris ce qui s\'est passé. Merci, tu es un zob formidable !</p>'));
    on('sNotes', () => G.alert('<x-i class=ic-scroll></x-i> Notes de mise à jour', G.PATCH_NOTES.map(([t, d]) => `<p><b>${t}</b><br>${d}</p>`).join('')));
  };
})(window.G);
window.G.dailyPopup = function () { return Promise.resolve(window.G.daily30Screen()); };
