/* =========================================================
   SLIPLAND V5 — Interface : Gouffre, événements, avantages élémentaires
   ========================================================= */
(function (G) {
  'use strict';
  const esc = G.esc;
  const back = (el, fn) => { const b = G.$('[data-close]', el); if (b) b.onclick = () => { G.sfx('click'); (fn || G.home)(); }; };
  const mtxt = (m) => m > 1 ? `<b class="mu up">x${String(m).replace('.', ',')}</b>` : m < 1 ? `<b class="mu down">x${String(m).replace('.', ',')}</b>` : '<b class="mu">x1</b>';

  /* ================== AVANTAGES ÉLÉMENTAIRES AVANT LE COMBAT ================== */
  G.matchupStrip = function (sel, foes) {
    if (!sel.length || !foes.length) return '';
    let good = 0, bad = 0;
    sel.forEach(s => foes.forEach(f => { const t = G.SPECIES[s].t; if (G.typeMult(t, f.t) > 1) good++; if (G.typeMult(f.t, t) > 1) bad++; }));
    const hasTank = foes.some(f => f.role === 'tank');
    return `<div class="mu-strip"><span class="mu-g">${G.icon('arrowup')} ${good} avantage${good > 1 ? 's' : ''}</span><span class="mu-b">${G.icon('arrowdown')} ${bad} faiblesse${bad > 1 ? 's' : ''}</span>${hasTank ? `<span class="mu-t">${G.ROLES.tank.ico} Tank adverse : à abattre d'abord</span>` : ''}</div>`;
  };
  G.matchupModal = function (sel, foes) {
    const cols = foes.slice(0, 5);
    const head = `<tr><th></th>${cols.map(f => `<th><div class="mu-spr">${G.speciesSVG(f.sid, f.stage || 0, { boss: f.boss, plain: true })}</div><small>${G.TYPES[f.t].ico}${f.role === 'tank' ? G.ROLES.tank.ico : ''}</small></th>`).join('')}</tr>`;
    const rows = sel.map(s => { const t = G.SPECIES[s].t, e = G.S.coll[s]; return `<tr><td><div class="mu-spr">${G.speciesSVG(s, e.stage, { plain: true })}</div><small>${G.TYPES[t].ico}</small></td>${cols.map(f => `<td><span class="mu-a">${G.icon('sword')}${mtxt(G.typeMult(t, f.t))}</span><span class="mu-d">${G.icon('shield')}${mtxt(G.typeMult(f.t, t))}</span></td>`).join('')}</tr>`; }).join('');
    const cycle = G.TYPE_ORDER.map(k => `<span class="cy">${G.TYPES[k].ico}<b>${G.TYPES[k].n}</b></span>`).join('<i class="cy-a">›</i>') + `<i class="cy-a">›</i><span class="cy">${G.TYPES[G.TYPE_ORDER[0]].ico}</span>`;
    const m = G.h(`<div class="modal-wrap"><div class="tchart mu-modal"><h1>AVANTAGES ÉLÉMENTAIRES</h1>
      <div class="cy-row">${cycle}</div>
      <p class="mu-leg">Chaque élément bat le suivant : dégâts <b class="mu up">x2</b> avec l'avantage, <b class="mu down">x0,5</b> avec le désavantage.</p>
      ${sel.length ? `<div class="mu-wrap"><table class="mu-tab">${head}${rows}</table></div><p class="mu-leg">${G.icon('sword')} = tes dégâts sur cet ennemi · ${G.icon('shield')} = ses dégâts sur toi</p>` : ''}
      <p class="mu-leg">${G.ROLES.tank.ico} Tant qu'un tank ennemi est debout, tes attaques ciblées doivent le viser. Les attaques de zone et les compétences « Contourne les tanks » passent outre.</p>
      <p class="odds-close">TOUCHER POUR FERMER</p></div></div>`);
    G.$('#modals').appendChild(m); m.onclick = () => { m.classList.add('out'); setTimeout(() => m.remove(), 200); };
  };

  /* ================== LE GOUFFRE ================== */
  const KIND = { normal: { n: 'Combat', ico: 'swords' }, elite: { n: 'Élite', ico: 'star' }, boss: { n: 'Boss', ico: 'skull' }, major: { n: 'Gardien', ico: 'crown' } };
  G.gouffreScreen = function () {
    const g = G.gouffreState(), n = g.lvl, kind = G.gouffreKind(n), theme = G.gouffreTheme(n), T = G.TYPES[theme];
    const foes = G.gouffreFoes(n).map(G.foeInfo);
    const rw = G.gouffreRewards(n);
    const counter = G.weakTo(theme);
    const ladder = [];
    for (let k = Math.max(1, n - 2); k <= n + 5; k++) { const kd = G.gouffreKind(k); ladder.push(`<div class="gl ${k < n ? 'done' : k === n ? 'cur' : ''} k-${kd}"><span>${G.icon(k < n ? 'check' : KIND[kd].ico)}</span><b>${k}</b></div>`); }
    const ms = G.gouffreMilestones().filter(x => !x.claimed).slice(0, 4);
    const el = G.page('gouf3', `${G.biomeBG(Math.floor((n - 1) / 10) % 5)}
      <div class="v3head"><h1>LE GOUFFRE</h1></div>
      <div class="v3scroll">
        <div class="gf-top"><div><small>NIVEAU</small><b>${n}</b></div><div><small>RECORD</small><b>${g.best}</b></div><div><small>PROCHAIN BOSS</small><b>${Math.ceil(n / G.GOUFFRE.bossEvery) * G.GOUFFRE.bossEvery}</b></div></div>
        <div class="gf-ladder">${ladder.join('')}</div>
        <div class="gf-card">
          <div class="gf-kind k-${kind}">${G.icon(KIND[kind].ico)} ${KIND[kind].n.toUpperCase()} — NIVEAU ${n}</div>
          <p class="gf-theme"><span style="background:${T.col}">${T.ico}</span>Élément dominant : <b>${T.n}</b>. Aligne des zobs de <b>${G.TYPES[counter].ico} ${G.TYPES[counter].n}</b> (dégâts x2).</p>
          <div class="gf-foes">${foes.map(f => `<div class="gf-foe ${f.boss ? 'boss' : ''}"><div class="gf-fs">${G.speciesSVG(f.sid, f.stage || 0, { boss: f.boss, plain: true })}</div><small>${G.TYPES[f.t].ico} Niv${f.lvl}${f.role === 'tank' ? ' ' + G.ROLES.tank.ico : ''}</small></div>`).join('')}</div>
          ${Object.keys(rw).length || G.gouffreXp(n) > 0 || kind === 'boss' || kind === 'major' ? '<div class="gf-sec">RÉCOMPENSES</div>' : '<div class="gf-sec dim">Progression : avance vers le prochain boss et les coffres</div>'}
          <div class="rw-mats">${G.rewardChips(rw)}${G.gouffreXp(n) > 0 ? `<span class="rchip"><i>${G.icon('arrowup')}</i>${G.fmt(G.gouffreXp(n))} XP</span>` : ''}${kind === 'boss' || kind === 'major' ? `<span class="rchip"><i>${G.icon('ring')}</i>Équipement</span>` : ''}</div>
        </div>
        <div class="gf-sec">PALIERS</div>
        <div class="gf-ms">${ms.map(x => `<div class="gfm ${x.ok ? 'ok' : ''}"><b>Niveau ${x.m}</b><div class="rw-mats">${G.rewardChips(Object.fromEntries(Object.entries(x.r).filter(([, v]) => v)))}</div>${x.ok ? `<button class="v3btn gold" data-ms="${x.m}">RÉCUPÉRER</button>` : `<span class="muted small">${x.m - g.best} niveaux</span>`}</div>`).join('')}</div>
        <p class="v3hint">Le Gouffre ne s'arrête jamais : la difficulté monte à chaque niveau. Si tu bloques, améliore ton équipe (niveaux, évolution, équipement, entraînement) puis reviens.</p>
        <div style="height:110px"></div>
      </div>
      <div class="gf-btns"><button class="v3btn blue big" id="gfTeam">ÉQUIPE</button><button class="v3btn red big" id="gfGo">COMBATTRE</button></div>${G.closeBtn()}`, null);
    back(el);
    G.$$('[data-ms]', el).forEach(b => b.onclick = () => { const r = G.claimMilestone(+b.dataset.ms); if (r) { G.sfx('rare'); G.fx.confetti(60); G.toast(G.icon('gift') + ' Palier récupéré !', 'gold'); } G.gouffreScreen(); });
    const fight = () => G.gouffreFight(G.gouffreScreen);
    G.$('#gfGo', el).onclick = () => { G.sfx('click'); fight(); };
    G.$('#gfTeam', el).onclick = () => { G.sfx('click'); fight(); };
  };
  // V8 : le bouton rouge de l'accueil ouvre directement l'équipe de l'étage en cours
  G.gouffreFight = function (backFn) {
    const g = G.gouffreState(), n = g.lvl, kind = G.gouffreKind(n), theme = G.gouffreTheme(n);
    const foes = G.gouffreFoes(n).map(G.foeInfo), counter = G.weakTo(theme);
    G.teamPick({ mode: 'gouffre', floor: n, kind, back: backFn || G.home, foes, onBattle: async (sids) => {
      const enemies = G.gouffreFoes(n);
      const big = kind === 'boss' || kind === 'major';
      const res = await G.sideBattle(sids, enemies, { kind: big ? 'boss' : 'combat', biome: Math.floor((n - 1) / 10) % 5, title: 'Gouffre — niveau ' + n });
      if (res.win) {
        const out = G.gouffreWin(n, sids);
        G.sfx('win'); if (big) G.fx.confetti(80);
        const ups = ''; void sids.filter(s => out.ups[s] > 0).map(s => `<p class="center small">${esc(G.formName(s, G.S.coll[s].stage))} : niveau ${G.S.coll[s].lvl}${out.ups[s] > 1 ? ' (+' + out.ups[s] + ')' : ''}</p>`).join('');
        const hasRw = Object.keys(out.rw).length || out.item;
        const go = await G.choose(G.icon('trophy') + ' Niveau ' + n + ' franchi !', hasRw ? G.rewardGrid(out.rw, out.item ? [out.item] : []) : `<p class="center">Progression enregistrée : le coffre produit davantage.</p><p class="center small muted">Les étages normaux ne donnent ni XP ni objet. Les étages de boss (tous les 10) donnent des récompenses.</p>`, ['Niveau suivant', 'Retour']);
        if (go === 0) G.gouffreFight(backFn); else (backFn || G.home)();
      } else {
        g.tries = (g.tries || 0) + 1; G.save();
        await G.alert(G.icon('skull') + ' Défaite', `<p class="center">Le niveau ${n} résiste. Pistes :</p><p class="center small">• monte le niveau de tes créatures avec le Goutte de sperme<br>• fais-les évoluer pour débloquer le niveau max suivant<br>• équipe et améliore des objets<br>• utilise des zobs de <b>${G.TYPES[counter].n}</b> contre ce niveau<br>• l'entraînement et le coffre donnent des ressources</p>`);
        G.gouffreFight(backFn);
      }
    } });
  };

  /* ================== ÉVÉNEMENT TEMPORAIRE ================== */
  G.eventBoss = function () {
    const E = G.eventNow(), s = G.evtState();
    const lvl = Math.min(80, 6 + 4 * s.stage + Math.floor(G.gouffreState().best / 8));
    const b = G.makeEnemy(E.boss, lvl, { boss: true });
    b.type = E.t; b.maxhp = Math.round(b.maxhp * (1 + 0.08 * (s.stage - 1))); b.hp = b.maxhp;
    return b;
  };
  G.eventScreen = function () {
    const E = G.eventNow(), s = G.evtState(), T = G.TYPES[E.t], X = G.SPECIES[E.excl];
    const boss = G.eventBoss();
    const own = !!G.S.coll[E.excl];
    const el = G.page('evt3', `${G.biomeBG(3)}
      <div class="v3head"><h1>ÉVÉNEMENT</h1></div>
      <div class="v3scroll">
        <div class="ev5-head" style="--c:${T.col}"><small>${T.ico} ${T.n.toUpperCase()} · se termine dans ${G.dh(E.endsIn)}</small><h2>${esc(E.n.toUpperCase())}</h2><p>${esc(E.d)}</p></div>
        <div class="ev5-row">
          <div class="ev5-box"><small>JETONS</small><b>${G.fmt(s.tokens)}</b></div>
          <div class="ev5-box"><small>STADE DU BOSS</small><b>${s.stage}</b></div>
          <div class="ev5-box"><small>ESSAIS DU JOUR</small><b>${s.tries}/${G.EVT_TRIES}</b></div>
        </div>
        <div class="ev5-boss"><div class="ev5-bs">${G.speciesSVG(E.boss, 0, { boss: true })}</div><div><b>${esc(boss.name)}</b><small>${T.ico} ${T.n} · Niveau ${boss.lvl}</small><p class="small">Victoire : ${40 + 15 * s.stage} jetons et stade suivant. Défaite : 10 jetons.</p></div></div>
        <div class="gf-sec">CRÉATURE EXCLUSIVE</div>
        <div class="ev5-excl"><div class="ev5-xs">${G.speciesSVG(E.excl, 0, { plain: true })}</div><div><b>${esc(X.n)}</b><small style="color:${G.RARITY[X.r].col}">${G.RARITY[X.r].n} · ${G.TYPES[X.t].ico} ${G.TYPES[X.t].n} · ${G.roleTag(X.c)}</small><p class="small">${esc(X.d)}</p><p class="small muted">Introuvable dans les œufs : uniquement pendant cet événement.</p></div></div>
        <div class="gf-sec">BOUTIQUE DE L'ÉVÉNEMENT</div>
        <div class="ev5-shop">${G.EVT_SHOP.map(it => { const n = s.bought[it.id] || 0; const done = (it.once && (n || own)) || (it.max && n >= it.max); return `<div class="ev5-it ${done ? 'done' : ''}"><b>${it.id === 'excl' ? esc(X.n) : esc(it.n)}</b>${it.r ? `<div class="rw-mats">${G.rewardChips(it.r)}</div>` : ''}<button class="v3btn ${s.tokens >= it.cost && !done ? 'gold' : 'grey'}" data-buy="${it.id}" ${done ? 'disabled' : ''}>${done ? 'OBTENU' : G.icon('ticket') + ' ' + it.cost}</button></div>`; }).join('')}</div>
        <div style="height:110px"></div>
      </div>
      <div class="gf-btns"><button class="v3btn red big" id="evtGo" ${s.tries > 0 ? '' : 'disabled'}>${s.tries > 0 ? 'DÉFIER LE BOSS' : 'REVIENS DEMAIN'}</button></div>${G.closeBtn()}`, null);
    back(el);
    G.$$('[data-buy]', el).forEach(b => b.onclick = () => {
      const it = G.EVT_SHOP.find(x => x.id === b.dataset.buy);
      if (s.tokens < it.cost) { G.toast('Pas assez de jetons.'); return; }
      if (G.buyEvent(it.id)) { G.sfx('rare'); G.toast(G.icon('check') + ' Acheté !', 'gold'); if (it.id === 'excl') G.fx.confetti(90); }
      G.eventScreen();
    });
    G.$('#evtGo', el).onclick = () => {
      if (s.tries <= 0) return;
      G.teamPick({ mode: 'event5', back: G.eventScreen, foes: [G.foeInfo(boss)], onBattle: async (sids) => {
        s.tries--; G.save();
        const res = await G.sideBattle(sids, [G.eventBoss()], { kind: 'boss', biome: 3, title: E.n });
        const tok = res.win ? 40 + 15 * s.stage : 10;
        s.tokens += tok; if (res.win) { s.stage++; G.stat('bosses'); G.stat('evWins'); }
        G.save();
        await G.alert(res.win ? G.icon('trophy') + ' Boss de l\'événement vaincu !' : G.icon('skull') + ' Défaite', `<p class="center">+${tok} jetons d'événement.</p>`);
        G.eventScreen();
      } });
    };
  };
})(window.G);
