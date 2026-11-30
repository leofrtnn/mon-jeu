/* =========================================================
   SLIPLAND V11 — Combats : quitter un combat, pause, enchaînement automatique des étages
   ========================================================= */
(function (G) {
  'use strict';
  const esc = (s) => G.esc(s);
  // écran courant (le dernier affiché, pas celui qui est en train de partir)
  G.$cur = (sel) => [...document.querySelectorAll(sel)].filter(e => !e.classList.contains('leaving')).pop() || null;

  /* ================== PAUSE : G.sleep attend tant que le combat est en pause ================== */
  const _sleep = G.sleep;
  G.sleep = async function (ms) {
    const b = G.BATTLE;
    while (b && b.paused) await new Promise(r => setTimeout(r, 80));
    return _sleep(ms);
  };

  /* ================== QUITTER UN COMBAT ================== */
  const _start = G.startBattle;
  G.startBattle = function (opt) {
    const p = _start.apply(this, arguments);
    const B = G.BATTLE, scr = [...document.querySelectorAll('#screen > .battle-screen:not(.leaving)')].pop();
    if (!B || !scr) return p;
    const ctrl = scr.querySelector('.b-ctrl');
    if (ctrl && !scr.querySelector('#bQuit')) {
      ctrl.insertAdjacentHTML('afterbegin', `<button class="btn-mini quit11" id="bQuit" aria-label="Quitter le combat">${G.icon('door') || ''}<span>QUITTER</span></button>`);
      if (G._chainOn) ctrl.insertAdjacentHTML('beforeend', `<span class="chain11" id="bChain">${G.icon('repeat') || ''}ENCHAÎNÉ</span>`);
      scr.querySelector('#bQuit').onclick = () => G.askQuitBattle(B, opt);
    }
    return p;
  };
  G.quitText = function (opt) {
    if (opt.daily) return 'La tentative du jour est utilisée. Les dégâts déjà infligés au boss sont gardés.';
    if (G.RUN) return 'Le combat compte comme une défaite pour l\'expédition.';
    if (opt.gouffre) return 'L\'étage n\'est pas franchi. Rien n\'est perdu, tu pourras réessayer.';
    return 'Le combat compte comme perdu : aucune récompense.';
  };
  G.askQuitBattle = async function (B, opt) {
    if (!B || B.over || B.quitAsk) return;
    B.quitAsk = true; B.paused = true; G.sfx('click');
    const i = await G.choose('Quitter le combat ?', `<p class="center">${G.quitText(opt || {})}</p>`, ['Continuer le combat', 'Quitter']);
    B.quitAsk = false;
    if (i !== 1 || B.over) { B.paused = false; return; }
    // le combat reste figé (pause définitive) : la boucle ne reprendra jamais
    B.over = true; B.quit = true; G._chainOn = false;
    G.sfx('lose');
    B.resolve({ win: false, quit: true, timeUp: false, bossDmg: B.bossDmg, bossHp: (B.units.find(x => x.isBoss) || {}).maxhp || 1, kills: B.kills, kind: B.kind, combos: B.combos, enemies: B.units.filter(u => u.side === 'B' && !u.summoned) });
  };

  /* ================== GOUFFRE : étages enchaînés ================== */
  G._chainOn = false;
  let running = 0;
  const validTeam = (sids) => sids.filter(s => G.S.coll[s]).slice(0, G.TEAM_SIZE || 4);

  // entracte entre deux combats automatiques : résultat + récompenses, puis combat suivant
  G.chainInterlude = function (n, out, ms = 2200) {
    return new Promise(res => {
      const host = [...document.querySelectorAll('#screen > .battle-screen:not(.leaving)')].pop() || document.body;
      const rw = out && out.rw && Object.keys(out.rw).length ? G.rewardChips(out.rw) : '';
      const it = out && out.item ? G.itemRow ? G.itemRow(out.item) : esc(G.ITEMS[out.item].n) : '';
      const el = G.h(`<div class="itl11"><div class="itl-card"><small>ÉTAGE ${G.floorFmt ? G.floorFmt(n) : n}</small><b>FRANCHI !</b>${rw ? `<div class="rw-mats">${rw}</div>` : ''}${it ? `<div class="itl-item">${it}</div>` : ''}
        <div class="itl-next">Étage ${G.floorFmt ? G.floorFmt(n + 1) : n + 1} dans <i></i></div><div class="itl-bar"><span style="animation-duration:${ms}ms"></span></div>
        <div class="itl-btns"><button class="v3btn dark" data-a="stop">ARRÊTER</button><button class="v3btn blue" data-a="team">ÉQUIPE</button><button class="v3btn red" data-a="go">GO</button></div></div></div>`);
      host.appendChild(el);
      let left = Math.ceil(ms / 1000), done = false;
      const cd = el.querySelector('.itl-next i'); cd.textContent = left + ' s';
      const iv = setInterval(() => { left--; if (cd) cd.textContent = Math.max(0, left) + ' s'; }, 1000);
      const end = (a) => { if (done) return; done = true; clearInterval(iv); clearTimeout(to); el.remove(); res(a); };
      const to = setTimeout(() => end('go'), ms);
      el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { G.sfx('click'); end(b.dataset.a); });
    });
  };

  G.gouffreRun = async function (sids, backFn) {
    if ((running && Date.now() - running < 3000) || (G.BATTLE && !G.BATTLE.over)) return;   // jamais deux combats en même temps
    sids = validTeam(sids); if (!sids.length) return G.gouffreFight(backFn);
    running = Date.now();
    const g = G.gouffreState(), n = g.lvl, kind = G.gouffreKind(n), big = kind === 'boss' || kind === 'major';
    if (n > G.FLOOR_MAX || g.best >= G.FLOOR_MAX) { running = false; G._chainOn = false; await G.alert('Sommet atteint', '<p class="center">Tu as franchi les 10 000 étages du Gouffre.</p>'); return (backFn || G.home)(); }
    let res;
    try {
      res = await G.sideBattle(sids, G.gouffreFoes(n), { kind: big ? 'boss' : 'combat', biome: G.zoneOf ? G.zoneOf(n) : Math.floor((n - 1) / 10) % 5, title: 'Gouffre — étage ' + (G.floorFmt ? G.floorFmt(n) : n), gouffre: 1, floor: n });
    } finally { running = 0; }
    if (res.quit) { G._chainOn = false; G.toast('Combat quitté'); return (backFn || G.gouffreScreen)(); }
    if (!res.win) {
      G._chainOn = false;
      g.tries = (g.tries || 0) + 1; G.save();
      const counter = G.weakTo(G.gouffreTheme(n));
      await G.alert(G.icon('skull') + ' Défaite', `<p class="center">L'étage ${n} résiste.</p><p class="center small">Monte le niveau de tes Zobs, fais-les évoluer, équipe-les, ou aligne des Zobs <b>${G.TYPES[counter].n}</b>.</p>`);
      // tutoriel : retour à l'accueil, où l'indication utile (monter de niveau, invoquer...) s'affiche
      if (G.tutOn && G.tutOn()) return G.home();
      return G.gouffreFight(backFn);
    }
    // victoire : récompenses distribuées une seule fois, ici
    const out = G.gouffreWin(n, sids);
    G.sfx('win'); if (big) G.fx.confetti(80);
    if (out.maxed) { G._chainOn = false; await G.alert('Sommet atteint', '<p class="center">Étage 10 000 franchi !</p>'); return (backFn || G.home)(); }
    // tutoriel : avant un niveau de boss, on s'arrête à l'accueil pour préparer l'équipe (indication dédiée)
    if (G.tutOn && G.tutOn() && G.gouffreKind(n + 1) !== 'normal' && G.gouffreKind(n + 1) !== 'elite') { G._chainOn = false; G.toast('Prochain niveau : un BOSS !', 'gold'); return G.home(); }
    if (G._chainOn && G.S.settings.auto) {
      const a = await G.chainInterlude(n, out, big ? 3200 : 2000);
      if (a === 'go') return G.gouffreRun(sids, backFn);
      if (a === 'team') { G._chainOn = false; return G.gouffreFight(backFn); }
      G._chainOn = false;
    }
    const hasRw = Object.keys(out.rw).length || out.item;
    const go = await G.choose(G.icon('trophy') + ' Étage ' + (G.floorFmt ? G.floorFmt(n) : n) + ' franchi !', hasRw ? G.rewardGrid(out.rw, out.item ? [out.item] : []) : `<p class="center">Progression enregistrée.</p>`, ['Étage suivant', 'Enchaîner en auto', 'Changer d\'équipe', 'Retour']);
    if (go === 0) return G.gouffreRun(sids, backFn);
    if (go === 1) { G.S.settings.auto = 1; G._chainOn = true; G.save(); return G.gouffreRun(sids, backFn); }
    if (go === 2) return G.gouffreFight(backFn);
    return (backFn || G.home)();
  };

  // l'écran d'équipe ne sert plus qu'à préparer le premier combat
  G.gouffreFight = function (backFn) {
    const g = G.gouffreState(), n = g.lvl, kind = G.gouffreKind(n);
    const foes = G.gouffreFoes(n).map(G.foeInfo);
    G.teamPick({ mode: 'gouffre', floor: n, kind, back: backFn || G.home, foes, onBattle: (sids) => { G._chainOn = !!G.S.settings.auto; return G.gouffreRun(sids, backFn); } });
  };
})(window.G);
