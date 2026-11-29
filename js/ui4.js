/* =========================================================
   SLIPLAND v4 — Interface : équipement profond, comparaison, recyclage, synergies, transitions
   ========================================================= */
(function (G) {
  'use strict';
  const esc = (s) => G.esc(s);

  /* ---------- carte d'objet (rareté d'instance, set, verrou) ---------- */
  G.itemCard = function (it, opt = {}) {
    const I = G.ITEMS[it.id], own = G.itemOwner(it.iid), r = G.itR(it), S = it.set && G.SETS[it.set];
    return `<div class="icard r-${r} ${opt.sel ? 'picked' : ''}" data-iid="${it.iid}"><div class="ic-lv">Niv${(it.lv || 0) + 1}</div><div class="ic-ico">${I.ico}</div>
      ${S ? `<div class="ic-set" style="--c:${S.col}" title="${esc(S.n)}">${S.ico}</div>` : ''}${it.leg ? '<div class="ic-leg">★</div>' : ''}${it.lock ? '<div class="ic-lock"><x-i class=ic-lock></x-i></div>' : ''}
      ${opt.delta !== undefined ? `<div class="ic-delta ${opt.delta >= 0 ? 'up' : 'down'}">${opt.delta >= 0 ? '▲' : '▼'}${G.fmtK(Math.abs(opt.delta))}</div>` : ''}
      <div class="ic-bot"><i>${G.SLOTS[I.slot].ico}</i>${it.asc ? G.ascStars(it.asc, 'sm') : ''}</div>
      ${own ? `<div class="ic-own">${G.speciesSVG(own, G.S.coll[own].stage, { plain: true })}</div>` : ''}</div>`;
  };

  /* ---------- fiche objet complète ---------- */
  G.itemInfo = function (iid, backFn, sidCtx) {
    const it = G.S.inv.find(i => i.iid === iid); if (!it) return backFn ? backFn() : G.bagGrid();
    const I = G.ITEMS[it.id], r = G.itR(it), R = G.RARITY[r], own = G.itemOwner(iid);
    const lv = it.lv || 0, maxLv = G.itemMaxLv(it), cost = G.itemLvCost(it);
    const dups = G.S.inv.filter(x => x.id === it.id && x.iid !== iid && !G.itemOwner(x.iid) && !x.lock);
    const ctx = sidCtx || own;
    const ac = G.awakenCost(it);
    const el = G.page('item3', `<div class="v3head"><h1>INFO OBJET</h1><button class="v3corner r" id="iiLock"><span>${it.lock ? '<x-i class=ic-lock></x-i>' : '<x-i class=ic-unlock></x-i>'}</span><b>${it.lock ? 'VERROUILLÉ' : 'VERROU'}</b></button></div><div class="v3pills c">${G.pills(['ore', 'dust', 'gems'])}</div>
      <div class="v3scroll">
      <div class="ii-card"><div class="ii-band r-${r}">${R.n.toUpperCase()} · ${G.SLOTS[I.slot].n.toUpperCase()}${r !== I.r ? ' · ÉVEILLÉ' : ''}</div>
        <div class="ii-top">${G.itemCard(it).replace('class="icard', 'class="icard big')}<div><h2>${esc(I.n.toUpperCase())}</h2><p>${esc(I.d)}</p></div></div>
        <div class="ii-stats">${G.itemStatLines(it)}<p class="muted small">Niveau ${lv + 1}/${maxLv + 1} · Ascension ${it.asc || 0}/3 · Sous-stats améliorées tous les 5 niveaux</p></div>
        <div class="ii-btns">
          <button class="v3btn orange" id="iiAsc" ${(it.asc || 0) >= 3 ? 'disabled' : ''}>✦ ASCENSION<em class="badge">${Math.min(dups.length, 1)}/1</em></button>
          <button class="v3btn teal" id="iiLvl" ${lv >= maxLv ? 'disabled' : ''}><x-i class=ic-bolt></x-i> NIVEAU +1<em class="badge ${G.res('ore') < cost ? 'warn' : ''}">${lv >= maxLv ? 'MAX' : '<x-i class=ic-ore></x-i> ' + G.fmtK(G.res('ore')) + '/' + G.fmtK(cost)}</em></button>
        </div>
        <div class="ii-btns">
          <button class="v3btn gold" id="iiAwk" ${G.canAwaken(it) ? '' : 'disabled'}><x-i class=ic-star></x-i> ÉVEIL<small>${r === 'M' ? 'Rareté max' : (lv < 9 ? 'Niveau 10 requis' : `<x-i class=ic-ore></x-i>${G.fmtK(ac.ore)} <x-i class=ic-crystal></x-i>${ac.cristal} <x-i class=ic-sparkle></x-i>${ac.dust}`)}</small></button>
          <button class="v3btn blue" id="iiForge"><x-i class=ic-hammer></x-i> REFORGER<small><x-i class=ic-sparkle></x-i> ${G.reforgeCost(it).dust} / stat</small></button>
        </div>
        <div class="ii-btns">
          <button class="v3btn blue" id="iiEq">${own ? '<x-i class=ic-counter></x-i> Changer de porteur' : '<x-i class=ic-puzzle></x-i> Équiper'}</button>
          ${own ? '<button class="v3btn dark" id="iiUn">Retirer</button>' : `<button class="v3btn dark" id="iiRec" ${it.lock ? 'disabled' : ''}><x-i class=ic-recycle></x-i> Recycler</button>`}
        </div>
        <div class="ii-btns one"><button class="v3btn dark" id="iiCmp"><x-i class=ic-scales></x-i> Comparer avec un autre objet</button></div>
      </div>
      ${ctx ? `<div class="ii-cmpbox">${G.compareHTML(ctx, iid)}</div>` : ''}
      <p class="ii-src">${G.ITEM_SRC[it.id] ? '<x-i class=ic-target></x-i> OBTENU SUR : ' + esc(G.ITEM_SRC[it.id].toUpperCase()) : I.ex ? '<x-i class=ic-target></x-i> OBJET EXCLUSIF DE BOSS' : '<x-i class=ic-target></x-i> COFFRES, DONJONS, BOSS ET BOUTIQUES'}</p>
      <div style="height:110px"></div></div>${G.closeBtn()}`, null);
    const again = () => G.itemInfo(iid, backFn, sidCtx);
    G.$('[data-close]', el).onclick = () => { G.sfx('click'); (backFn || G.bagGrid)(); };
    G.$('#iiLock', el).onclick = () => { it.lock = !it.lock; G.save(); G.sfx('click'); again(); };
    G.$('#iiLvl', el).onclick = () => {
      if (lv >= maxLv) return;
      if (!G.pay({ ore: cost })) { G.toast('Pas assez de <x-i class=ic-ore></x-i> Minerai !'); G.sfx('miss'); return; }
      it.lv = lv + 1; const ups = G.applySubUps(it); G.stat('forges'); G.save(); G.sfx('level');
      G.fx.burst(innerWidth / 2, innerHeight * 0.35, { color: ['#7dffe0', '#fff'], n: 26, shape: 'star' });
      if (ups.length) G.toast(`◆ Sous-stat améliorée : ${ups.map(k => G.SUBS[k].n).join(', ')} !`, 'gold');
      again();
    };
    G.$('#iiAsc', el).onclick = async () => {
      if (!dups.length) { G.toast('Il faut un doublon (non équipé, non verrouillé) de cet objet.'); return; }
      const i = await G.choose('✦ Ascension d\'objet', `<p class="center">Sacrifier un doublon de <b>${esc(I.n)}</b> pour <b>+25% d'effets</b> et <b>+5 niveaux max</b> ?</p>`, ['✦ Ascensionner', 'Annuler']);
      if (i !== 0) return;
      G.S.inv = G.S.inv.filter(x => x.iid !== dups[0].iid); it.asc = (it.asc || 0) + 1; G.save(); G.sfx('rare'); G.fx.confetti(60); again();
    };
    G.$('#iiAwk', el).onclick = async () => {
      if (!G.canAwaken(it)) return;
      const nr = ['C', 'R', 'E', 'L', 'M'][['C', 'R', 'E', 'L', 'M'].indexOf(r) + 1];
      const i = await G.choose('<x-i class=ic-star></x-i> Éveil d\'objet', `<p class="center">Faire passer <b>${esc(I.n)}</b> de <b style="color:${R.col}">${R.n}</b> à <b style="color:${G.RARITY[nr].col}">${G.RARITY[nr].n}</b> ?</p><p class="center">Stats principales augmentées, ${it.subs.length < 4 ? '+1 sous-stat' : 'sous-stats +20%'}${(nr === 'L' || nr === 'M') && !it.leg ? ', + effet légendaire !' : ''}.</p><div class="rw-mats">${G.rewardChips(ac)}</div>`, ['<x-i class=ic-star></x-i> Éveiller', 'Annuler']);
      if (i !== 0) return;
      if (!G.awaken(it)) { G.toast('Ressources insuffisantes.'); G.sfx('miss'); return; }
      G.sfx('rare'); G.flash(G.RARITY[nr].col); G.fx.confetti(90); again();
    };
    G.$('#iiForge', el).onclick = () => {
      G.choose('<x-i class=ic-hammer></x-i> Reforger', `<p class="center muted">Relance UNE sous-stat (<x-i class=ic-sparkle></x-i> ${G.reforgeCost(it).dust}) ou change le set de l'objet (<x-i class=ic-sparkle></x-i> 60). Tu as <x-i class=ic-sparkle></x-i> ${G.res('dust')}.</p><div class="forge-subs">${it.subs.map((s, i) => `<button class="fsub" data-i="${i}">◆ ${G.SUBS[s.k].n} +${(s.v * 100).toFixed(1)}% <em><x-i class=ic-dice></x-i></em></button>`).join('')}</div>
        <div class="set-pick sm">${Object.entries(G.SETS).filter(([k, S]) => !S.boss && k !== it.set).map(([k, S]) => `<button class="setc" data-set="${k}" style="--c:${S.col}"><i>${S.ico}</i><b>${S.n}</b></button>`).join('')}</div>`, ['Fermer'], (box, close) => {
        G.$$('.fsub', box).forEach(b => b.onclick = () => { if (!G.reforgeSub(it, +b.dataset.i)) { G.toast('Pas assez de <x-i class=ic-sparkle></x-i> Poussière de Slip (recycle des objets !)'); return; } G.sfx('magic'); close(); again(); });
        G.$$('[data-set]', box).forEach(b => b.onclick = () => { if (G.ITEMS[it.id].ex) { G.toast('Les objets de boss restent dans le set Trophée.'); return; } if (!G.changeSet(it, b.dataset.set)) { G.toast('Il faut <x-i class=ic-sparkle></x-i> 60 Poussières de Slip.'); return; } G.sfx('magic'); close(); again(); });
      });
    };
    G.$('#iiEq', el).onclick = () => {
      // depuis l'écran d'équipement d'un Zob : on équipe directement sur l'emplacement choisi
      if (sidCtx && G.equipTarget && G.equipTarget.sid === sidCtx) { G.equip(sidCtx, iid); G.sfx('coin'); (backFn || again)(); return; }
      G.choose('Équiper sur qui ?', `<div class="pgrid sm">${G.sortedOwned().map(s => { const c = G.compareGear(s, iid); return G.petCard(s).replace('<div class="pc-bot">', `<div class="pc-delta ${c.dBP >= 0 ? 'up' : 'down'}">${c.dBP >= 0 ? '▲' : '▼'}${G.fmtK(Math.abs(c.dBP))}</div><div class="pc-bot">`); }).join('')}</div>`, ['Annuler'], (box, close) => {
        G.$$('.pcard', box).forEach(c => c.onclick = () => { G.equip(c.dataset.sid, iid); G.sfx('coin'); close(); again(); });
      });
    };
    const un = G.$('#iiUn', el); if (un) un.onclick = () => { G.unequipItem(iid); G.sfx('click'); again(); };
    const rc = G.$('#iiRec', el); if (rc) rc.onclick = async () => {
      const v = G.recycleValue(it);
      const i = await G.choose('<x-i class=ic-recycle></x-i> Recycler ?', `<p class="center">Recycler <b>${esc(I.n)}</b> contre :</p><div class="rw-mats">${G.rewardChips(Object.fromEntries(Object.entries(v).map(([k, x]) => [k, Math.round(x)])))}</div>`, ['Recycler', 'Annuler']);
      if (i !== 0) return;
      G.recycle([iid]); G.sfx('coin'); (backFn || G.bagGrid)();
    };
    G.$('#iiCmp', el).onclick = () => {
      const others = G.S.inv.filter(x => x.iid !== iid && G.ITEMS[x.id].slot === I.slot);
      if (!others.length) { G.toast('Aucun autre objet de cet emplacement.'); return; }
      G.choose('<x-i class=ic-scales></x-i> Comparer avec...', `<div class="igrid sm">${others.map(x => G.itemCard(x)).join('')}</div>`, ['Annuler'], (box, close) => {
        G.$$('.icard', box).forEach(c => c.onclick = () => { close(); compareTwo(it, G.S.inv.find(x => x.iid === +c.dataset.iid), ctx); });
      });
    };
  };
  function compareTwo(a, b, sid) {
    const col = (it) => `<div class="cmp2-c">${G.itemCard(it)}<b>${esc(G.ITEMS[it.id].n)}</b>${G.itemStatLines(it)}${sid ? `<p class="cmp2-bp">Puissance sur ${esc(G.formName(sid, G.S.coll[sid].stage))} : <b>${G.fmt(G.power(G.compareGear(sid, it.iid).after))}</b></p>` : ''}</div>`;
    G.alert('<x-i class=ic-scales></x-i> Comparaison', `<div class="cmp2">${col(a)}${col(b)}</div>`);
  }

  /* ---------- sélecteur d'équipement avec écart de puissance ---------- */
  G.gearPicker = function (sid, slot, done) {
    G.equipTarget = { sid, pos: slot };
    const list = G.S.inv.filter(i => G.ITEMS[i.id].slot === G.slotType(slot)).map(it => ({ it, d: G.compareGear(sid, it.iid, slot).dBP })).sort((a, b) => b.d - a.d);
    G.choose(`${G.SLOTS[slot].ico} Équiper : ${G.SLOTS[slot].n}`, list.length ? `<p class="muted center small">Triés par gain de puissance. ▲ = meilleur que l'actuel.</p><div class="igrid sm">${list.map(x => G.itemCard(x.it, { delta: x.d })).join('')}</div>` : `<p class="center muted">Aucun objet « ${G.SLOTS[slot].n} ». Fais le Donjon d'Équipement ou ouvre le coffre !</p>`, ['Annuler'], (box, close) => {
      G.$$('.icard', box).forEach(c => c.onclick = () => { close(); G.itemInfo(+c.dataset.iid, done, sid); });
    });
  };

  /* ---------- sac : recyclage en masse ---------- */
  const _bag = G.bagGrid;
  G.bagGrid = function () {
    _bag();
    const head = G.$('.bag3 .v3pills');
    if (!head) return;
    head.insertAdjacentHTML('afterend', `<div class="bag-tools"><button class="v3btn dark" id="bRec"><x-i class=ic-recycle></x-i> Recycler en masse</button><button class="v3btn dark" id="bSets"><x-i class=ic-puzzle></x-i> Sets</button></div>`);
    G.$('#bRec').onclick = bulkRecycle;
    G.$('#bSets').onclick = () => G.alert('<x-i class=ic-puzzle></x-i> Sets d\'équipement', Object.values(G.SETS).map(S => `<div class="setrow" style="--c:${S.col}"><b>${S.ico} ${S.n}</b><span>2 pièces : ${S.d2}</span><span>4 pièces : ${S.d4}</span></div>`).join('') + '<p class="muted small center">Le Donjon d\'Équipement (Entraînement → ÉQUIP.) permet de cibler un set.</p>');
  };
  function bulkRecycle() {
    let rar = { C: true, R: false, E: false };
    const draw = (box) => {
      const pick = G.S.inv.filter(it => rar[G.itR(it)] && !it.lock && !G.itemOwner(it.iid));
      const tot = {}; pick.forEach(it => { const v = G.recycleValue(it); for (const k in v) tot[k] = (tot[k] || 0) + Math.round(v[k]); });
      box.innerHTML = `<p class="center muted">Recycle tous les objets <b>non équipés</b> et <b>non verrouillés</b> des raretés choisies.</p>
        <div class="db-diff">${['C', 'R', 'E'].map(r => `<button class="chip ${rar[r] ? 'on' : ''}" data-r="${r}">${G.RARITY[r].n}</button>`).join('')}</div>
        <p class="center"><b>${pick.length}</b> objet(s) → ${G.rewardChips(tot) || '—'}</p>`;
      G.$$('[data-r]', box).forEach(b => b.onclick = () => { rar[b.dataset.r] = !rar[b.dataset.r]; draw(box); });
      box._pick = pick;
    };
    G.choose('<x-i class=ic-recycle></x-i> Recyclage en masse', '', ['Recycler', 'Annuler'], (box) => { draw(box); G._recBox = box; }).then(i => {
      if (i !== 0) return; const box = G._recBox; if (!box._pick.length) return;
      const tot = G.recycle(box._pick.map(it => it.iid)); G.sfx('coin'); G.toast('<x-i class=ic-recycle></x-i> ' + G.rewardChips(tot)); G.bagGrid();
    });
  }

  /* ---------- synergies ---------- */
  G.synergyModal = function (sel) {
    const syn = G.synergies(sel || []);
    const cats = ['Chef', 'Duo', 'Faction', 'Élément', 'Classe'];
    G.choose('⁂ Synergies de l\'équipe', `${syn.length ? cats.map(c => { const l = syn.filter(s => s.cat === c); return l.length ? `<div class="syn-cat">${c}</div>${l.map(s => `<div class="syn-l"><i>${s.ico}</i><div><b>${esc(s.n)}</b><small>${esc(s.d)}</small></div></div>`).join('')}` : ''; }).join('') : '<p class="muted center">Aucune synergie active.</p>'}
      <p class="muted small center"><x-i class=ic-crown></x-i> Le premier zob de l'équipe est le CHEF : il donne un passif d'équipe selon sa classe.</p>`, ['<x-i class=ic-book></x-i> Toutes les synergies & combos', 'Fermer']).then(i => { if (i === 0) G.synergyGuide(); });
  };
  G.synergyGuide = function () {
    G.alert('<x-i class=ic-book></x-i> Synergies & combos', `<div class="syn-cat">Duos d'espèces</div>${G.DUOS.map(D => `<div class="syn-l"><i>${D.ico}</i><div><b>${esc(D.n)}</b><small>${D.a.map(x => esc(G.SPECIES[x].n)).join(' + ')} — ${esc(D.d)}</small></div></div>`).join('')}
      <div class="syn-cat">Chefs d'équipe</div>${Object.entries(G.LEADER).map(([c, L]) => `<div class="syn-l"><i>${G.CLASSES[c].ico}</i><div><b>${L.n}</b><small>${L.d}</small></div></div>`).join('')}
      <div class="syn-cat">Combos de compétences</div>${G.SKILL_COMBOS.map(c => `<div class="syn-l"><i>${c.ico}</i><div><b>${c.n}</b><small>${c.d}</small></div></div>`).join('')}
      <div class="syn-cat">Éléments</div><div class="syn-l"><i><x-i class=ic-sparkle></x-i></i><div><b>Arc-en-Zob</b><small>4 éléments différents : +8% partout</small></div></div><div class="syn-l"><i><x-i class=ic-fire></x-i></i><div><b>Thermostat</b><small>Brûlant + Glacé : combos de statuts +25%</small></div></div><div class="syn-l"><i><x-i class=ic-drop></x-i></i><div><b>Éponge Velue</b><small>Poilu + Gluant : +10% PV, immunité Irritation</small></div></div><div class="syn-l"><i><x-i class=ic-fire></x-i></i><div><b>Monotype</b><small>3 du même élément : +15% ATK, 4 : +25%</small></div></div>
      <div class="syn-cat">Factions</div><p class="small">2 membres : x0.5 · 3 membres : x1.2 · 4 membres : x2 du bonus de faction.</p>`);
  };

  /* ---------- transitions : glissement entre les onglets de navigation ---------- */
  const ORDER = ['hatch', 'pets', 'home', 'shop', 'bag'];
  let lastNav = 'home';
  const _page = G.page;
  G.page = function (cls, inner, nav) {
    const el = _page(cls, inner, nav);
    if (nav && nav !== lastNav) { const d = ORDER.indexOf(nav) - ORDER.indexOf(lastNav); el.classList.remove('enter-fade'); el.classList.add(d > 0 ? 'enter-slideL' : 'enter-slideR'); lastNav = nav; }
    return el;
  };

  /* ---------- compteur animé pour les récompenses ---------- */
  G.countUp = function (el, to, ms = 700) { const t0 = performance.now(); const step = (t) => { const k = Math.min(1, (t - t0) / ms); el.textContent = G.fmtK(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); };
  // limite de particules (performances mobiles)
  const _burst = G.fx.burst;
  G.fx.burst = function (x, y, o = {}) { if (G.fx.parts.length > 350) return; _burst(x, y, o); };
})(window.G);
