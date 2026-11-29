/* =========================================================
   SLIPLAND V7 — Écrans conformes au jeu de référence
   - accueil sans les systèmes retirés (expédition, arbre, succès, défis d'étages)
   - entraînement : deux onglets « XP TRAIN » et « BOSS », 10 clés, recharge
   - ascension par Vœux
   - écran de récompenses en grille
   - invocation « Bite à branler » : on la branle, le sperme révèle le Zob
   ========================================================= */
(function (G) {
  'use strict';
  const esc = (s) => G.esc(s);
  const wait = (ms) => new Promise(r => setTimeout(r, G.S.settings.reduceMotion ? Math.min(ms, 150) : ms));

  /* ================== ACCUEIL ================== */
  const _home = G.home;
  G.home = function () {
    _home();
    ['hFloors', 'hTree', 'hAch', 'hRun'].forEach(id => { const b = document.getElementById(id); if (b) b.remove(); });
  };
  G.hub = G.home;

  /* ================== FICHE DU ZOB ================== */
  const _cre = G.creatureScreen;
  G.creatureScreen = function (sid, back) {
    _cre(sid, back);
    const el = document.querySelector('.cre3'); if (!el) return;
    const e = G.S.coll[sid], again = () => G.creatureScreen(sid, back);
    // retirés : entraînement de statistiques, garde-robe ; la faction n'existe pas dans la référence
    const vv = G.$('#cVivid', el); if (vv) vv.remove();
    const tb = G.$('#cTrain', el); if (tb) tb.onclick = () => G.trainingScreen('xp'); // l'entraînement = donjon XP TRAIN
    const ch = G.$('.c3-chips', el); if (ch && G.FACTIONS && G.FACTIONS[G.SPECIES[sid].f]) [...ch.children].forEach(s => { if (s.textContent.trim() === G.SPECIES[sid].f) s.remove(); });
    const c = G.ascCheck(sid), ab = G.$('#cAsc', el);
    if (ab) {
      ab.innerHTML = `<x-i class=ic-wish></x-i> ASCENSION${c.max ? '' : `<em class="badge">${Math.min(c.have, c.need)}/${c.need}</em>`}${c.ok ? '<i class="bang">!</i>' : ''}`;
      ab.onclick = () => G.ascendModal(sid, again);
    }
    const lv = G.$('#cLvl em.warn', el); if (lv && /Ascension/.test(lv.textContent)) lv.textContent = (e.evo || 1) < G.EVO_MAX ? 'Évolution requise' : 'Niveau max';
  };

  /* ================== ASCENSION (Vœux) ================== */
  G.ascendModal = function (sid, done) {
    const e = G.S.coll[sid], c = G.ascCheck(sid);
    if (c.max) { G.alert('<x-i class=ic-wish></x-i> Ascension maximale', `<p class="center">${esc(G.formName(sid, e.stage))} est à l'ascension ${c.a}.</p>`).then(() => done && done()); return; }
    G.choose('', `<div class="asc7"><small>ASCENSION : ${esc(G.formName(sid, e.stage).toUpperCase())}</small>
      <div class="big">Ascension ${c.a} → <em>${c.a + 1}</em></div>
      <div class="ev-spr">${G.speciesSVG(sid, e.stage)}</div>
      <p class="wish"><x-i class="ic-wish big"></x-i> ${Math.min(c.have, c.need)}/${c.need} VŒUX</p>
      <p class="muted small">Bonus : ${esc((G.ASC_BONUS[c.a] || {}).d || '')}</p>
      <p class="muted small">Les vœux s'obtiennent avec les doublons d'invocation, le boss du jour, les coffres et les récompenses de progression.</p></div>`,
    [c.ok ? 'ASCENSION' : 'Vœux insuffisants', 'Annuler']).then(i => {
      if (i === 0 && c.ok && G.doAscend(sid)) { G.sfx('rare'); G.fx.confetti(60); G.toast(`<x-i class=ic-wish></x-i> Ascension ${c.a + 1} !`, 'gold'); }
      done && done();
    });
  };

  /* ================== RÉCOMPENSES (grille) ================== */
  G.rewardGrid = (rw, items = []) => `<div class="rw7">${Object.entries(rw || {}).filter(([, v]) => v > 0).map(([k, v]) => `<div class="t"><i>${G.resIco(k)}</i><b>${G.fmtK(v)}</b><small>${esc(G.resName(k))}</small></div>`).join('')}${items.map(id => `<div class="t"><i class="r-${G.ITEMS[id].r}">${G.ITEMS[id].ico}</i><b>1</b><small>${esc(G.ITEMS[id].n)}</small></div>`).join('')}</div>`;
  G.rewardsPopup = (rw, items, sub) => G.choose('RÉCOMPENSES', `${sub ? `<p class="center">${sub}</p>` : ''}${Object.keys(rw || {}).length || (items && items.length) ? G.rewardGrid(rw, items) : '<p class="center muted">Aucune récompense sur ce combat.</p>'}`, ['Toucher pour fermer']);

  /* ================== ENTRAÎNEMENT (référence : XP TRAIN / BOSSES) ================== */
  const KEY_REFRESH_COST = 200;
  const avgLvl = (sids) => Math.round(sids.reduce((a, s) => a + G.S.coll[s].lvl, 0) / Math.max(1, sids.length));
  G.trainingScreen = function (tab) {
    if (tab !== 'boss') tab = 'xp';
    G.refreshKeys();
    const team = G.S.team.filter(s => G.S.coll[s]);
    const L = avgLvl(team.length ? team : Object.keys(G.S.coll).slice(0, 1));
    const dungBoss = G.BIOMES[G.dayIndex() % 5].boss;
    const hero = tab === 'xp'
      ? `<div class="potion3"><i></i><b>XP</b></div><p>${G.fmtK(G.ECO.xpTrain(L, 1))} par clé</p>`
      : `<div class="tr-boss">${G.speciesSVG(dungBoss, 0, { boss: true })}</div><p>${esc(G.BOSSES[dungBoss].n)}</p>`;
    const el = G.page('train3 train7', `<button class="tm-back abs" data-close>‹</button>
      <div class="v3scroll"><h1 class="t7-h">${tab === 'xp' ? 'XP TRAIN' : 'BOSS'}</h1><div class="t7-hero">${hero}</div>
      <div class="t7-keys"><small>TU AS</small><div class="row"><button class="plus" id="kPlus">+</button><x-i class="ic-key big"></x-i><span>${G.res('keys')}/${G.KEYS_MAX} clés de donjon</span></div>
        <p class="ref">Recharge des clés dans <em id="kT">--:--:--</em></p></div>
      <div class="t7-buy center"><small>RECHARGER LES CLÉS</small><button id="kBuy"><x-i class=ic-gem></x-i> ${KEY_REFRESH_COST}</button></div>
      <button class="v3btn indigo big t7-go" id="kGo">ENTRER (1 clé)</button>
      <div style="height:140px"></div></div>
      <div class="t7-tabs"><button class="${tab === 'xp' ? 'on' : ''}" data-t="xp">XP TRAIN</button><button class="${tab === 'boss' ? 'on' : ''}" data-t="boss">BOSS</button></div>`, null);
    G.$$('[data-t]', el).forEach(b => b.onclick = () => { G.sfx('click'); G.trainingScreen(b.dataset.t); });
    G.tick(() => { const t = G.$('#kT'); if (t) t.textContent = G.hms(G.nextMidnight() - Date.now()); });
    const refill = async () => {
      if (G.res('keys') >= G.KEYS_MAX) { G.toast('Tes clés sont déjà au maximum.'); return; }
      const i = await G.choose('<x-i class=ic-key></x-i> Recharger les clés', `<p class="center">Remettre tes clés à ${G.KEYS_MAX} pour <x-i class=ic-gem></x-i> ${KEY_REFRESH_COST} ?</p>`, ['Recharger', 'Annuler']);
      if (i !== 0) return;
      if (!G.pay({ gems: KEY_REFRESH_COST })) { G.toast('Pas assez de <x-i class=ic-gem></x-i>'); G.sfx('miss'); return; }
      G.addRes({ keys: G.KEYS_MAX - G.res('keys') }); G.sfx('coin'); G.trainingScreen(tab);
    };
    G.$('#kPlus', el).onclick = refill; G.$('#kBuy', el).onclick = refill;
    G.$('#kGo', el).onclick = () => {
      if (G.res('keys') < 1) { G.toast('Plus de clé ! Elles se rechargent à minuit, ou recharge-les avec des gemmes.'); G.sfx('miss'); return; }
      const mk = (sids) => tab === 'xp'
        ? [0, 1, 2].map(() => { const u = G.makeEnemy('teub', Math.max(1, avgLvl(sids) - 2)); u.name = 'Mannequin'; u.atk = Math.round(u.atk * 0.4); return u; })
        : [G.makeEnemy(dungBoss, avgLvl(sids) + 2, { boss: true })];
      G.teamPick({ mode: tab, back: () => G.trainingScreen(tab), foes: mk(team.length ? team : Object.keys(G.S.coll).slice(0, 1)).map(G.foeInfo), onBattle: async (sids) => {
        G.addRes({ keys: -1 }); G.stat('keysUsed', 1); G.addBP(5);
        const res = await G.sideBattle(sids, mk(sids), { kind: tab === 'boss' ? 'boss' : 'combat', biome: tab === 'xp' ? 1 : G.dayIndex() % 5, title: tab === 'xp' ? 'XP Train' : 'Donjon de boss' });
        let rw = {}; const items = [];
        if (res.win) {
          const l = avgLvl(sids);
          // XP TRAIN : des Gouttes de sperme (XP) à donner ensuite depuis la fiche du Zob
          if (tab === 'xp') rw = { jus: G.ECO.xpTrain(l, 1) };
          else {
            // BOSS : pierres d'évolution, XP, minerai et parfois un objet (référence : écran « Rewards »)
            rw = Object.assign(G.ECO.bossDung(l, 1), { jus: Math.round(G.ECO.xpTrain(l, 1) * 0.6) });
            if (Math.random() < 0.5) { const it = G.rollItem(0.5); G.giveItem(it); items.push(it); }
          }
          G.addRes(rw); G.stat('wins');
        }
        if (res.win) await G.rewardsPopup(rw, items, tab === 'xp' ? 'Donne les Gouttes de sperme à tes Zobs depuis leur fiche (bouton NIVEAU).' : '');
        else await G.alert('<x-i class=ic-skull></x-i> Échec', '<p class="center">La clé est perdue. Renforce ton équipe et reviens !</p>');
        G.trainingScreen(tab);
      } });
    };
  };

  /* ================== INVOCATION : BITE À BRANLER ================== */
  const BAB = {
    mystere:  { skin: '#ffc6d3', tip: '#ff86ad', line: '#7a2847', deco: '' },
    astral:   { skin: '#bcd6ff', tip: '#6f9bff', line: '#1e3a7a', deco: 'stars' },
    cosmique: { skin: '#d7b8ff', tip: '#9b5cff', line: '#3a1470', deco: 'galaxy' },
  };
  G.babSVG = function (type = 'mystere', uid = '') {
    const c = BAB[type] || BAB.mystere, id = 'bab' + type + uid;
    const deco = c.deco === 'stars' ? [[50, 70], [66, 96], [46, 104], [70, 60]].map(([x, y]) => `<path d="M${x} ${y - 4}l1.4 2.8 3 .4-2.2 2.1.5 3-2.7-1.4-2.7 1.4.5-3-2.2-2.1 3-.4z" fill="#fff" opacity=".9"/>`).join('')
      : c.deco === 'galaxy' ? [[48, 64, 2.4], [70, 80, 1.6], [56, 100, 2], [66, 112, 1.3], [52, 86, 1.2]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".85"/>`).join('') + `<path d="M44 92c8-8 22-8 30 2" stroke="#fff" stroke-opacity=".35" stroke-width="3" fill="none"/>` : '';
    return `<svg viewBox="0 0 120 150"><defs><linearGradient id="${id}s" x1="0" x2="1"><stop offset="0" stop-color="${c.skin}"/><stop offset=".55" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="${c.skin}"/></linearGradient></defs>
      <ellipse cx="60" cy="144" rx="40" ry="5" fill="rgba(0,0,0,.18)"/>
      <circle cx="40" cy="122" r="22" fill="${c.skin}" stroke="${c.line}" stroke-width="3"/><circle cx="80" cy="122" r="22" fill="${c.skin}" stroke="${c.line}" stroke-width="3"/>
      <path d="M41 122V52a19 19 0 0138 0v70z" fill="${c.skin}" stroke="${c.line}" stroke-width="3"/><path d="M41 122V52a19 19 0 0138 0v70z" fill="url(#${id}s)" opacity=".5"/>
      ${deco}
      <path d="M33 50c0-22 12-36 27-36s27 14 27 36c0 5-3.5 8-8 8H41c-4.5 0-8-3-8-8z" fill="${c.tip}" stroke="${c.line}" stroke-width="3"/>
      <path d="M60 17v11" stroke="${c.line}" stroke-width="3" stroke-linecap="round"/>
      <path d="M43 34c2-8 7-13 12-14" stroke="#fff" stroke-opacity=".7" stroke-width="4" stroke-linecap="round" fill="none"/>
      <circle cx="51" cy="44" r="3" fill="${c.line}"/><circle cx="69" cy="44" r="3" fill="${c.line}"/><path d="M54 50c3 3 9 3 12 0" stroke="${c.line}" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>`;
  };
  function spurt(fromEl, n = 16) {
    const r = fromEl.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height * 0.12;
    const box = G.h('<div class="bab-spurt"></div>');
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.7, d = 120 + Math.random() * 220;
      box.insertAdjacentHTML('beforeend', `<i style="left:${x - 11}px;top:${y - 15}px;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d + 60}px;animation-delay:${i * 25}ms"></i>`);
    }
    document.body.appendChild(box); setTimeout(() => box.remove(), 1700);
  }
  // la goutte de sperme contient la silhouette du Zob, puis la révélation complète
  function spermReveal(sid, stage) {
    return new Promise(res => {
      const m = G.h(`<div class="modal-wrap"><div class="sperm-reveal"><div class="drop"><div>${G.speciesSVG(sid, stage, { plain: true })}</div></div><div class="tail"></div><p class="center" style="margin-top:14px;font-weight:800">Le sperme prend forme...</p></div></div>`);
      const svg = m.querySelector('.drop > div'); svg.style.filter = 'brightness(0) opacity(.75)';
      G.$('#modals').appendChild(m);
      setTimeout(() => { svg.style.transition = 'filter .5s'; svg.style.filter = 'none'; }, 700);
      setTimeout(() => { m.remove(); res(); }, 1400);
    });
  }
  let babSel = 'mystere';
  G.hatchScreen = function () {
    const E = G.EGGS[babSel], stock = G.S.eggs[babSel] || 0;
    const el = G.page('hatch3 bab3', `<div class="v3pills c top">${G.pills(['ore', 'gems'])}</div><button class="v3corner r" id="btnMis"><span><x-i class=ic-clipboard></x-i></span><b>MISSIONS</b></button>
      <div class="ht-title"><h1>BITE À BRANLER</h1><button class="ht-info" id="hInfo">i</button></div>
      <div class="ht-tabs">${Object.keys(G.EGGS).map(k => `<button class="ht-tab ${k === babSel ? 'on' : ''}" data-e="${k}"><div class="egg3 bab-card"><div class="bab" style="width:46px;height:58px">${G.babSVG(k, 't')}</div></div><em>${G.S.eggs[k] || 0}</em></button>`).join('')}</div>
      <div class="ht-card"><h2>${esc(E.n.toUpperCase())}</h2><div class="ht-glow"><div class="bab big" id="hEgg">${G.babSVG(babSel, 'b')}</div></div>
        ${stock ? `<button class="ht-btn stock" id="hStock">BRANLER <span>${E.ico} ${stock} en stock</span></button>` : ''}
        <button class="ht-btn" id="h1">BRANLER <span><x-i class=ic-gem></x-i> ${E.cost}</span></button>
        <button class="ht-btn sm" id="h10">BRANLER x10 <span><x-i class=ic-gem></x-i> ${E.cost * 10}</span></button>
        <div class="ht-frag"><i><x-i class=ic-egg></x-i></i><b>${G.res('frag')}/5</b></div></div>`, 'hatch');
    G.$$('.ht-tab', el).forEach(b => b.onclick = () => { babSel = b.dataset.e; G.sfx('click'); G.hatchScreen(); });
    G.$('#hInfo', el).onclick = () => oddsModal();
    const go = async (n, useStock) => {
      if (!useStock && G.S.gems < E.cost * n) { G.toast('Pas assez de <x-i class=ic-gem></x-i>'); G.sfx('miss'); return; }
      G.$$('.ht-btn', el).forEach(b => b.disabled = true);
      const bab = G.$('#hEgg'); bab.classList.add('jerk'); G.sfx('boing');
      await wait(650); G.sfx('boing'); await wait(650);
      if (!document.body.contains(el)) return; // écran quitté pendant l'animation : rien n'est consommé
      bab.classList.remove('jerk'); spurt(bab, n > 1 ? 26 : 16); G.sfx('crit'); G.flash('#fffdf2');
      await wait(500);
      const res = []; for (let i = 0; i < n; i++) { const r = G.hatch(babSel, useStock); if (r) res.push(r); }
      G.save();
      if (n === 1 && res[0]) { await spermReveal(res[0].sid, res[0].res.entry.stage); await G.revealCreature(res[0].sid, res[0].res, 'Le sperme a donné...'); }
      else if (res.length) await G.choose('<x-i class=ic-sperm></x-i> Le sperme a donné... x' + res.length, `<div class="pull10">${res.map(({ sid, res: r }, i) => { const sp = G.SPECIES[sid]; return `<div class="p10 r-${sp.r}" style="--i:${i}">${G.speciesSVG(sid, r.entry.stage)}<b>${esc(G.formName(sid, r.entry.stage))}</b><small style="color:${G.RARITY[sp.r].col}">${G.RARITY[sp.r].n}</small>${r.isNew ? '<span class="newtag sm">NEW</span>' : r.wish ? '<span class="star"><x-i class=ic-wish></x-i>+1</span>' : ''}</div>`; }).join('')}</div><p class="center small muted">Les nouveaux Zobs rejoignent ta collection. Un doublon donne 1 Vœu.</p>`, ['Super !']);
      G.hatchScreen();
    };
    G.$('#h1', el).onclick = () => go(1, false);
    G.$('#h10', el).onclick = () => go(10, false);
    const st = G.$('#hStock', el); if (st) st.onclick = () => go(1, true);
  };
  G.gachaScreen = G.hatchScreen;
  function oddsModal() {
    const m = G.h(`<div class="modal-wrap odds-wrap"><div class="odds"><h1>CHANCES D'INVOCATION</h1><small>TAUX & GARANTIE PAR BITE</small><div class="odds-list">${Object.entries(G.EGGS).map(([k, E]) => `<div class="oc"><div class="oc-h"><div class="bab" style="width:40px;height:50px;margin:0">${G.babSVG(k, 'o')}</div><h2>${esc(E.n.toUpperCase())}</h2></div><div class="oc-sec"><x-i class=ic-chart></x-i> TAUX</div>${Object.entries(E.rates).sort((a, b) => G.RARITY[b[0]].ord - G.RARITY[a[0]].ord).map(([r, v]) => `<div class="oc-r"><i style="background:${G.RARITY[r].col}"></i><b>${G.RARITY[r].n.toUpperCase()}</b><span>${v}%</span><s style="width:${v}%;background:${G.RARITY[r].col}"></s></div>`).join('')}<div class="oc-p"><b><x-i class=ic-lock></x-i> PROGRESSION DE GARANTIE</b><span>${G.S.eggPity[k] || 0} / ${E.pity}</span></div><div class="oc-bar"><i style="width:${(G.S.eggPity[k] || 0) / E.pity * 100}%"></i></div><div class="oc-g"><x-i class=ic-shield></x-i> ${G.RARITY[E.pityR].n} garanti à ${E.pity}</div></div>`).join('')}</div><p class="odds-close">TOUCHER POUR FERMER</p></div></div>`);
    G.$('#modals').appendChild(m); m.onclick = () => { m.classList.add('out'); setTimeout(() => m.remove(), 200); };
  }

  /* ================== FICHE OBJET : sans éveil ni reforge ================== */
  const _ii = G.itemInfo;
  G.itemInfo = function (...args) {
    _ii.apply(this, args);
    const el = document.querySelector('.item3'); if (!el) return;
    const awk = G.$('#iiAwk', el); if (awk) awk.parentElement.remove();
    G.$$('.ii-stats .muted.small', el).forEach(p => { p.innerHTML = p.innerHTML.replace(' · Sous-stats améliorées tous les 5 niveaux', ''); });
  };

  /* ================== RÉGLAGES : vitesses nommées ================== */
  const _set = G.settings3;
  if (_set) G.settings3 = function () {
    _set();
    const v = document.querySelector('#sSpeed .st-v'); if (v && G.SPEEDS) v.textContent = G.SPEEDS[G.speedMul];
  };
})(window.G);
