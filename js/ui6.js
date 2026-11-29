/* =========================================================
   SLIPLAND V6 — Interface : écran d'équipement (Zob et 6 emplacements)
   ========================================================= */
(function (G) {
  'use strict';
  const esc = G.esc;
  const back = (el, fn) => { const b = G.$('[data-close]', el); if (b) b.onclick = () => { G.sfx('click'); (fn || G.home)(); }; };
  const cur = () => [...document.querySelectorAll('#screen > .screen')].pop() || document;
  const LAYOUT = { tete: 'l1', cou: 'r1', mg: 'l2', md: 'r2', pg: 'l3', pd: 'r3' };

  G.gearScreen = function (sid, back, flash) {
    const e = G.S.coll[sid]; if (!e) return (back || G.home)();
    const st = G.calcStats(sid, e, { global: G.globalMods(null) });
    const sets = G.setCounts ? G.setCounts(e) : {};
    const slotBtn = (pos) => {
      const S = G.SLOTS[pos], iid = e.items && e.items[pos], it = iid && G.S.inv.find(i => i.iid === iid);
      if (!it) return `<button class="gd-slot empty ${LAYOUT[pos]}" data-pos="${pos}"><span class="gd-ico">${S.ico}</span><b>${S.n}</b><small>Vide</small></button>`;
      const I = G.ITEMS[it.id], r = G.itR ? G.itR(it) : I.r;
      return `<button class="gd-slot r-${r} ${LAYOUT[pos]} ${flash === pos ? 'pop' : ''}" data-pos="${pos}"><span class="gd-art">${I.ico}</span><b>${S.n}</b><small>${esc(I.n)} · Niv${(it.lv || 0) + 1}</small></button>`;
    };
    const setTxt = Object.entries(sets).filter(([k, n]) => n >= 2 && G.SETS && G.SETS[k]).map(([k, n]) => `<span class="gd-set">${esc(G.SETS[k].n)} x${n}</span>`).join('');
    const el = G.page('gear6', `
      <div class="v3head"><h1>ÉQUIPEMENT</h1></div>
      <div class="gd-name">${esc(G.formName(sid, e.stage).toUpperCase())} · Niv${e.lvl}</div>
      <div class="gd-doll">
        <div class="gd-spr ${flash ? 'equip-pop' : ''}">${G.speciesSVG(sid, e.stage, { shiny: e.shiny })}</div>
        ${G.SLOT_ORDER.map(slotBtn).join('')}
      </div>
      <div class="gd-stats">
        <div><x-i class=ic-heart></x-i><b>${G.fmt(st.hp)}</b><small>PV</small></div>
        <div><x-i class=ic-sword></x-i><b>${G.fmt(st.atk)}</b><small>ATQ</small></div>
        <div><x-i class=ic-shield></x-i><b>${G.fmt(st.def)}</b><small>DÉF</small></div>
        <div><x-i class=ic-fast></x-i><b>${G.fmt(st.spd)}</b><small>VIT</small></div>
        <div><x-i class=ic-target></x-i><b>${Math.round(st.crit * 100)}%</b><small>CRIT</small></div>
      </div>
      ${setTxt ? `<div class="gd-sets">${setTxt}</div>` : ''}
      <div class="gd-btns"><button class="v3btn blue" id="gdAuto">Équiper le meilleur</button><button class="v3btn grey" id="gdNone">Tout retirer</button></div>
      ${G.closeBtn()}`, null);
    G.$('[data-close]', el).onclick = () => { G.sfx('click'); (back || G.home)(); };
    const again = (p) => G.gearScreen(sid, back, p);
    G.$$('.gd-slot', el).forEach(b => b.onclick = () => {
      G.sfx('click'); const pos = b.dataset.pos, iid = e.items && e.items[pos];
      G.equipTarget = { sid, pos };
      if (iid) G.itemInfo(iid, () => again(pos), sid); else G.gearPicker(sid, pos, () => again(pos));
    });
    G.$('#gdNone', el).onclick = () => { e.items = {}; G.save(); G.sfx('click'); again(); };
    G.$('#gdAuto', el).onclick = () => {
      // pour chaque emplacement, l'objet libre qui augmente le plus la puissance
      let n = 0;
      for (const pos of G.SLOT_ORDER) {
        const type = G.slotType(pos);
        const cand = G.S.inv.filter(i => G.ITEMS[i.id].slot === type && (!G.itemOwner(i.iid) || G.itemOwner(i.iid) === sid) && G.posOf(e, i.iid) !== (pos === 'mg' ? 'md' : pos === 'md' ? 'mg' : pos === 'pg' ? 'pd' : pos === 'pd' ? 'pg' : '-'));
        let best = null, bd = 0;
        cand.forEach(i => { const c = G.compareGear(sid, i.iid, pos); if (c && c.dBP > bd) { bd = c.dBP; best = i; } });
        if (best) { G.equip(sid, best.iid, pos); n++; }
      }
      G.sfx(n ? 'coin' : 'click'); G.toast(n ? `${n} emplacement${n > 1 ? 's' : ''} amélioré${n > 1 ? 's' : ''}` : 'Déjà le meilleur équipement disponible'); again();
    };
  };

  // la fiche du Zob ouvre l'écran d'équipement
  const _cs = G.creatureScreen;
  G.creatureScreen = function (sid, back) {
    _cs(sid, back);
    const gear = G.$('.c3-gear');
    if (gear && !G.$('#cGear6')) {
      gear.insertAdjacentHTML('beforeend', `<button class="gslot gd-open" id="cGear6"><span class="gs-ico">${G.icon('person')}</span><i>ÉQUIPER</i></button>`);
      G.$('#cGear6').onclick = () => { G.sfx('click'); G.gearScreen(sid, () => G.creatureScreen(sid, back)); };
    }
  };

  /* ================== BOSS QUOTIDIEN À PALIERS ================== */
  const pctTxt = (removed, max) => (Math.floor(removed / max * 1000) / 10).toString().replace('.', ',') + ' %';
  G.dailyBossScreen = function () {
    const d = G.dbState(), T = d.tier, el0 = G.db6Element(), TY = G.TYPES[el0];
    const max = G.db6MaxHp(T), removed = max - d.hpLeft, tr = G.db6Tranche(removed, max);
    const k = G.DB6.k(T);
    const trCard = (i) => { const D = G.DB6.tranches[i]; const raw = D.rw(k); const rw = {}; for (const x in raw) rw[x] = Math.round(raw[x]); return `<div class="d6-tr ${tr === i + 1 ? 'cur' : tr > i + 1 ? 'past' : ''}"><b>${D.n}</b><small>${D.range}</small><div class="rw-mats">${G.rewardChips(rw)}</div><em>${i === 3 ? 'Coffre du palier ' + T : 'Équipement : ' + Math.round(D.item.chance * 100) + ' %'}</em></div>`; };
    const el = G.page('dboss6', `
      <div class="v3head"><h1>BOSS QUOTIDIEN</h1></div>
      <div class="v3scroll">
        <div class="d6-top">
          <div class="d6-el" style="--c:${TY.col}"><small>ÉLÉMENT DU JOUR</small><span>${TY.ico}</span><b>${TY.n}</b><i>Bat-le avec : ${G.TYPES[G.weakTo(el0)].ico} ${G.TYPES[G.weakTo(el0)].n}</i></div>
          <div class="d6-spr">${G.speciesSVG('db_couillo', 0, { boss: true })}</div>
          <div class="d6-tier"><small>PALIER</small><b>${T}</b></div>
        </div>
        <div class="d6-name">LE COUILLOSAURE</div>
        <div class="d6-hp"><div class="d6-hpbar"><i style="width:${d.hpLeft / max * 100}%"></i><s style="left:33%"></s><s style="left:66%"></s></div><span>${G.fmt(d.hpLeft)} / ${G.fmt(max)} PV · dégâts du jour ${pctTxt(removed, max)}</span></div>
        <div class="d6-info">
          <div><small>ESSAIS</small><b>${'<i class="pip on"></i>'.repeat(d.chances)}${'<i class="pip"></i>'.repeat(Math.max(0, G.DB6.tries - d.chances))}</b><em>${d.chances}/${G.DB6.tries}</em></div>
          <div><small>RESET À 20 H DANS</small><b id="d6T">--:--:--</b></div>
          <div><small>MEILLEUR ESSAI</small><b>${G.fmt(d.best)}</b><em>dégâts</em></div>
        </div>
        <div class="d6-mech"><b>${G.icon('skull')} COMPORTEMENT</b><p>Il alterne <b>Massue Velue</b> (coup + Brise-armure) et <b>Rage du Colosse</b> (coup très puissant). Chaque tour joué ajoute de la <b>rage</b> : +12 % de dégâts par tour, +20 % pour la Rage du Colosse. <b>Rétréci</b> réduit son attaque, <b>Ralentissement</b> lui fait jouer moins de tours, <b>Étourdissement</b> lui fait sauter un tour sans gagner de rage.</p></div>
        <div class="gf-sec">RÉCOMPENSES DU PALIER ${T}</div>
        <div class="d6-trs">${[0, 1, 2, 3].map(trCard).join('')}</div>
        <p class="v3hint">Les dégâts de tous tes essais s'additionnent. Tue-le pour ouvrir le coffre et passer au palier ${T + 1}. Sinon, après tes 5 essais, tu reçois la récompense de ta tranche et tu gardes ton palier. Ses PV reviennent à 20 h.</p>
        <div style="height:110px"></div>
      </div>
      <div class="gf-btns"><button class="v3btn red big" id="dbGo" ${d.chances > 0 ? '' : 'disabled'}>${d.chances > 0 ? 'DÉFIER' : 'REVIENS À 20 H'}</button></div>${G.closeBtn()}`, null);
    back(el);
    G.tick(() => { const t = G.$('#d6T'); if (t) t.textContent = G.hms(G.db6NextReset() - G.now()); if (G.db6CycleKey() !== d.cycle && G.$('.dboss6')) G.dailyBossScreen(); });
    const go = G.$('#dbGo', el); if (go) go.onclick = () => {
      if (G.dbState().chances <= 0) return;
      G.teamPick({ mode: 'daily', back: G.dailyBossScreen, foes: [G.foeInfo(G.db6Boss(G.dbState()))], onBattle: async (sids) => {
        const st = G.dbState(); if (st.chances <= 0) { G.dailyBossScreen(); return; }
        st.chances--; G.stat('dbossTries'); G.addBP(10); G.save();
        const boss = G.db6Boss(st);
        const hp0 = boss.hp;
        const res = await G.sideBattle(sids, [boss], { kind: 'boss', biome: 4, daily: 1, title: 'Boss quotidien' });
        sids.forEach(s => { G.S.coll[s].dbk = (G.S.coll[s].dbk || 0) + 1; });
        const out = G.db6Apply(hp0 - Math.max(0, boss.hp));
        await G.db6ResultPopup(out);
        G.dailyBossScreen();
      } });
    };
  };
  G.db6ResultPopup = async function (out) {
    const tr = out.win ? 4 : G.db6Tranche(out.total, out.max);
    const rwHTML = (r) => r ? `<p class="center"><b>${r.n}</b></p><div class="rw-mats">${G.rewardChips(r.res)}</div>${r.items.map(i => G.itemRow(i)).join('')}` : '';
    if (out.win) {
      G.sfx('rare'); G.fx.confetti(160);
      await G.choose(`${G.icon('trophy')} PALIER ${out.tier} TERMINÉ !`, `<div class="center d6-win"><div class="d6-chest"><div class="chest3 full open"><i></i></div></div><p>Tu as abattu le Couillosaure !</p>${rwHTML(out.reward)}<p class="center"><b>Coffre du palier ${out.tier}</b></p><div class="rw-mats">${G.rewardChips(out.chest.res)}</div>${out.chest.items.map(i => G.itemRow(i)).join('')}<p class="center">Prochain palier : <b>${out.tier + 1}</b></p></div>`, ['Continuer']);
    } else {
      G.sfx(out.removed > 0 ? 'win' : 'lose');
      await G.choose(`${G.icon('chart')} Résultat de l'essai`, `<div class="center"><p class="big">${G.fmt(out.removed)} dégâts</p><div class="d6-hpbar"><i style="width:${(1 - out.total / out.max) * 100}%"></i><s style="left:33%"></s><s style="left:66%"></s></div><p>Total du jour : <b>${pctTxt(out.total, out.max)}</b> · ${G.DB6.tranches[tr - 1].n}</p>${out.reward ? '<p class="center">Plus d\'essais aujourd\'hui : récompense de ta tranche.</p>' + rwHTML(out.reward) : '<p class="muted small">Récompense de tranche à la fin de tes essais (ou au reset de 20 h).</p>'}</div>`, ['OK']);
    }
    G.updatePills && G.updatePills();
  };

  /* ================== SAISIE DE TEXTE INTÉGRÉE ================== */
  G.askText = function (title, val) {
    let v = val || '';
    return G.choose(esc(title), `<input id="askT" class="ask-in" maxlength="20" autocomplete="off" value="${esc(v)}">`, ['Valider', 'Annuler'], (box) => {
      const i = G.$('#askT', box); i.oninput = () => { v = i.value; }; setTimeout(() => { try { i.focus(); i.select(); } catch (e) { } }, 60);
      i.onkeydown = (e) => { if (e.key === 'Enter') { v = i.value; const b0 = box.parentElement.querySelector('.modal-f .btn'); if (b0) b0.click(); } };
    }).then(k => k === 0 ? v : null);
  };

  /* ================== TUILES D'INFORMATION : aucun bouton sans réponse ================== */
  const _d30 = G.daily30Screen;
  G.daily30Screen = function () {
    _d30.apply(this, arguments);
    G.$$('.d30:not(.today)', cur()).forEach(b => { if (!b.onclick) b.onclick = () => { G.sfx('click'); const i = +b.dataset.i; G.toast(b.classList.contains('got') ? `Jour ${i + 1} : déjà récupéré` : `Jour ${i + 1} : reviens ce jour-là pour le récupérer`); }; });
  };
  const _fl = G.floorsScreen;
  G.floorsScreen = function () {
    _fl.apply(this, arguments);
    G.$$('.flr', cur()).forEach((b, i) => { if (!b.classList.contains('can') && !b.onclick) b.onclick = () => { G.sfx('click'); const m = G.FLOOR_MS[i]; G.toast(b.classList.contains('got') ? 'Récompense déjà récupérée' : `Franchis ${m ? m.f : ''} étages en expédition pour la débloquer`); }; });
  };
  const _evb = G.eventBossScreen;
  G.eventBossScreen = function () {
    _evb.apply(this, arguments);
    const loot = G.evLoot ? G.evLoot() : [];
    G.$$('.ev-items .evi', cur()).forEach((b, i) => { b.style.cursor = 'pointer'; b.onclick = () => { const id = loot[i]; if (id) G.alert(G.ITEMS[id].ico + ' ' + esc(G.ITEMS[id].n), G.itemRow(id)); }; });
  };

  /* ================== DOUBLONS : un seul écran par fonctionnalité ================== */
  G.dexScreen = () => G.dex3();
  G.bagScreen = () => G.bagGrid();
  G.gachaScreen = () => G.hatchScreen();
  G.questScreen = () => G.dailyQuests3();
  G.rankScreen = () => G.leaderScreen();
  G.prepScreen = () => G.teamPick({ mode: 'run' });
  G.itemPicker = (sid, done) => G.gearScreen(sid, done);

  /* ================== AMBIANCE : particules lumineuses lentes derrière chaque écran ================== */
  const _page = G.page;
  G.page = function (cls, inner, nav) {
    const el = _page(cls, inner, nav);
    const H = document.documentElement;
    if (!H.classList.contains('reduce-motion') && !H.classList.contains('lowfx') && !/\b(team3|cre3|dq3|dex3|set3)\b/.test(cls)) {
      const d = document.createElement('div'); d.className = 'fx6-dust';
      d.innerHTML = Array.from({ length: 10 }, (_, i) => `<i style="left:${(i * 37 + 11) % 100}%;bottom:-10px;animation-delay:${-(i * 1.7).toFixed(1)}s;animation-duration:${12 + (i % 4) * 3}s;transform:scale(${0.6 + (i % 3) * 0.3})"></i>`).join('');
      el.prepend(d);
    }
    return el;
  };
})(window.G);
