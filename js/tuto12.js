/* =========================================================
   SLIPLAND V12 — Début de partie : choix du starter + tutoriel interactif des niveaux 1 à 10 du Gouffre
   - Le joueur choisit son premier Zob parmi 3 communs (choix définitif).
   - Les fonctionnalités se débloquent au fil des niveaux : on ne montre pas ce qui n'est pas encore utilisable.
   - Explications très courtes, posées directement sur le bon bouton (anneau + flèche + bulle), « Passer » pour
     les explications non essentielles. Progression sauvegardée (S.tut12).
   ========================================================= */
(function (G) {
  'use strict';
  const esc = (s) => G.esc(s);

  /* ================== STARTERS ================== */
  G.STARTERS = [
    { sid: 'zboub', tag: 'Le Rempart', d: 'Encaisse tout, ne recule jamais. Un peu lent, mais quel mur.' },
    { sid: 'popaul', tag: 'La Brute', d: 'Frappe d\'abord, réfléchit jamais. Énervé dès le réveil.' },
    { sid: 'bistouquette', tag: 'La Soigneuse', d: 'Soigne l\'équipe en chantant. Sent la lavande et l\'encens.' },
  ];

  /* ================== ÉTAT DU TUTORIEL ================== */
  const T = () => (G.S.tut12 = G.S.tut12 || { on: false, done: {}, given: {} });
  G.tutOn = () => !!(G.S && G.S.tut12 && G.S.tut12.on);
  const best = () => (G.S.gouffre && G.S.gouffre.best) || 0;
  // niveau du Gouffre (étages franchis) à partir duquel chaque fonctionnalité est visible pour un nouveau joueur
  G.UNLOCK12 = { chest: 1, pets: 1, xp: 1, hatch: 2, bag: 4, train: 5, quests: 6, missions: 6, shop: 7, all: 10 };
  G.unlocked = (k) => !G.tutOn() || best() >= (G.UNLOCK12[k] !== undefined ? G.UNLOCK12[k] : G.UNLOCK12.all);
  // migration : les parties existantes (starter déjà choisi) n'ont pas de tutoriel ni de verrous
  const _mig = G.migrate;
  G.migrate = function (S) { const r = _mig ? _mig.apply(this, arguments) : undefined; const s = S || G.S; if (s && !s.tut12) s.tut12 = { on: false, done: {}, given: {} }; return r; };
  if (G.S && !G.S.tut12) G.S.tut12 = { on: false, done: {}, given: {} };

  /* ================== CHOIX DU STARTER ================== */
  const statBars = (sid) => {
    const sp = G.SPECIES[sid], C = G.CLASSES[sp.c], keys = [['hp', 'PV', 130], ['atk', 'ATQ', 32], ['def', 'DÉF', 30], ['spd', 'VIT', 120]];
    return keys.map(([k, n, mx]) => `<div class="st12"><small>${n}</small><div class="bar11"><i style="width:${Math.min(100, (C[k] || 0) / mx * 100)}%"></i></div></div>`).join('');
  };
  G.starterPick = function (done) {
    let sel = null;
    const el = G.page('start12', `<div class="s12-head"><small>JEAN-MICHEL LE GLAND</small><h1>Choisis ton premier Zob</h1><p>Il t'accompagnera dans le Gouffre. Ce choix est définitif.</p></div>
      <div class="s12-list">${G.STARTERS.map(S => { const sp = G.SPECIES[S.sid], Ty = G.TYPES[sp.t], Cl = G.CLASSES[sp.c]; return `<button class="s12-card" data-sid="${S.sid}" style="--tc:${Ty.col}">
        <div class="s12-spr">${G.speciesSVG(S.sid, 1, { plain: true })}</div>
        <div class="s12-info"><b>${esc(sp.n)}</b><em>${S.tag}</em><div class="s12-chips"><span>${Ty.ico} ${Ty.n}</span><span>${Cl.ico} ${Cl.n}</span></div><p>${esc(S.d)}</p><div class="s12-stats">${statBars(S.sid)}</div></div></button>`; }).join('')}</div>
      <button class="v3btn red big s12-go" id="s12Go" disabled>CHOISIR</button>`, null);
    const go = el.querySelector('#s12Go');
    el.querySelectorAll('.s12-card').forEach(c => c.onclick = () => { sel = c.dataset.sid; G.sfx('click'); el.querySelectorAll('.s12-card').forEach(x => x.classList.toggle('on', x === c)); go.disabled = false; go.textContent = 'CHOISIR ' + G.SPECIES[sel].n.toUpperCase(); });
    go.onclick = async () => {
      if (!sel) return;
      const i = await G.choose('Choix définitif', `<div class="s12-conf">${G.speciesSVG(sel, 1, { plain: true })}</div><p class="center"><b>${esc(G.SPECIES[sel].n)}</b> sera ton premier compagnon.</p>`, ['C\'est lui !', 'Je réfléchis encore']);
      if (i !== 0) return;
      const r = G.addCreature(sel, { shiny: false }); void r;
      G.S.team = [sel]; G.S.starter = true;
      G.S.tuto = Object.assign(G.S.tuto || {}, { battle: 1, ult: 1 });   // anciens longs tutoriels remplacés par les indications
      G.S.settings.auto = 0;
      G.S.chest = Object.assign(G.S.chest || {}, { start: Date.now() - 6 * 3600e3 });   // premier coffre déjà un peu rempli
      const t = T(); t.on = true; t.starter = sel; t.done = {}; t.given = {}; G.save(true);
      G.sfx('newzob'); G.fx.confetti(90);
      (done || G.home)();
    };
  };
  // nouvelle partie : une phrase d'accueil, puis le choix du starter (plus de long texte)
  G.intro = async function () {
    await G.dialog('jeanmichel', 'Jean-Michel Le Gland', 'Bienvenue à Slipland ! Le Gouffre déborde de Zobs mal lunés. Choisis ton compagnon, on descend !');
    G.starterPick(() => G.home());
  };

  /* ================== VERROUS VISUELS ================== */
  const LOCKS = [['#hChest', 'chest'], ['#hTrain', 'train'], ['#hQuests', 'quests'], ['#btnMis', 'missions'], ['#hFloors', 'all'], ['#hDaily', 'all'], ['#hTree', 'all'], ['#hAch', 'all'], ['#hBP', 'all'], ['#hRank', 'all'], ['#hTracks', 'all'], ['#hRun', 'all'], ['#hEvent', 'all'], ['#hDB', 'all'], ['#hEv', 'all'], ['.h3-row', 'chest']];
  const NAVK = { pets: 'pets', hatch: 'hatch', bag: 'bag', shop: 'shop' };
  G.applyLocks = function (root) {
    if (!root) return;
    for (const [sel, k] of LOCKS) root.querySelectorAll(sel).forEach(e => e.classList.toggle('lock12', !G.unlocked(k)));
    root.querySelectorAll('.v3nav [data-nav]').forEach(b => { const k = NAVK[b.dataset.nav]; if (k) b.classList.toggle('lock12', !G.unlocked(k)); });
    // le coffre fait partie de la rangée du bas : on garde la rangée mais on masque les boss tant qu'ils ne sont pas débloqués
    const row = root.querySelector('.h3-row'); if (row && G.unlocked('chest')) row.classList.remove('lock12');
  };
  const _page = G.page;
  G.page = function () { const el = _page.apply(this, arguments); if (G.tutOn()) G.applyLocks(el); return el; };
  const _home = G.home;
  G.home = function () {
    if (G.tutOn()) G.dailyShownThisSession = true;   // pas de cadeau du jour qui s'ouvre tout seul pendant le tutoriel
    _home.apply(this, arguments);
    if (G.tutOn()) { G.applyLocks(G.$cur('.home3')); grantStep(); }
    G.coachTick && G.coachTick();
  };
  G.hub = G.home;
  // cadeaux de découverte (une seule fois) : une Bite à branler au niveau 3, un objet au niveau 4
  function grantStep() {
    const t = T();
    if (best() >= G.UNLOCK12.hatch && !t.given.egg) { t.given.egg = 1; G.addRes({ egg_mystere: 1 }); G.save(); }
    if (best() >= G.UNLOCK12.bag && !t.given.item) { t.given.item = 1; G.giveItem('casque'); G.save(); }
    if (best() >= G.UNLOCK12.all && t.on) { t.on = false; G.save(); setTimeout(() => G.toast('Tout est débloqué : boss quotidien, événements, battle pass, classement, tracks...', 'gold'), 600); }
  }

  /* ================== INDICATIONS (coach) ================== */
  const scr = () => G.$cur('#screen > .screen');
  const on = (cls) => { const s = scr(); return !!(s && s.classList.contains(cls)); };
  const inBattle = () => !!(G.BATTLE && !G.BATTLE.over);
  const coll = () => Object.keys(G.S.coll || {});
  // étapes, dans l'ordre ; « when » = quand l'indication devient utile ; « sel » = bouton désigné ; « ess » = essentielle (pas de « Passer »)
  G.TUT12_STEPS = [
    { id: 'fight', when: () => best() === 0 && on('home3'), sel: '#hBattle', txt: 'Lance ton premier combat !', ess: 1 },
    { id: 'team', when: () => best() === 0 && on('team3'), sel: '#tGo', txt: 'Ton Zob est dans l\'équipe. Combat !', ess: 1 },
    { id: 'aim', when: () => inBattle() && best() === 0, sel: '.unit.targetable', txt: 'Ton attaque est prête (en bas) : touche un ennemi pour frapper.', ess: 1 },
    { id: 'turns', when: () => inBattle() && best() === 0, sel: '#timeline', txt: 'Ici : l\'ordre de jeu. Le plus rapide joue en premier.', info: 1 },
    { id: 'floors', when: () => best() >= 1 && on('home3'), sel: '.h3-zone', txt: 'Chaque victoire te fait descendre d\'un niveau. Tous les 10 : un boss.', info: 1 },
    { id: 'chest', when: () => best() >= 1 && on('home3') && G.chestElapsed && G.chestElapsed() >= (G.CHEST_MIN || 0), sel: '#hChest', txt: 'Ton coffre se remplit tout seul. Ouvre-le !' },
    { id: 'auto', when: () => inBattle() && best() >= 1, sel: '#bAuto', txt: 'AUTO : ton équipe joue toute seule et enchaîne les niveaux.', info: 1 },
    { id: 'pets', when: () => best() >= 1 && G.res('jus') > 0 && on('home3') && T12().done.chest, sel: '.v3nav [data-nav="pets"]', txt: 'Tes Zobs sont ici.' },
    { id: 'card', when: () => best() >= 1 && on('pets3'), sel: '.pcard', txt: 'Ouvre la fiche de ton Zob.' },
    { id: 'xp', when: () => best() >= 1 && on('cre3') && G.res('jus') > 0, sel: '#cLvl', txt: 'Les Gouttes de sperme font monter ton Zob de niveau.' },
    { id: 'hatch', when: () => best() >= 2 && (G.S.eggs.mystere || 0) > 0 && !on('hatch3'), sel: '.v3nav [data-nav="hatch"]', txt: 'Cadeau : une Bite à branler ! Va l\'utiliser.' },
    { id: 'summon', when: () => best() >= 2 && on('hatch3') && (G.S.eggs.mystere || 0) > 0, sel: '#hStock', txt: 'Branle-la pour obtenir un nouveau Zob.', ess: 1 },
    { id: 'team2', when: () => coll().length >= 2 && G.S.team.length < Math.min(4, coll().length) && on('team3'), sel: '.tmc:not(.sel)', txt: 'Ajoute ton nouveau Zob à l\'équipe (4 maximum).' },
    { id: 'team2b', when: () => coll().length >= 2 && G.S.team.length < Math.min(4, coll().length) && on('home3'), sel: '#hBattle', txt: 'Ouvre l\'équipe pour y ajouter ton nouveau Zob.' },
    { id: 'bag', when: () => best() >= 4 && on('home3') && G.S.inv.some(i => !G.itemOwner(i.iid)), sel: '.v3nav [data-nav="bag"]', txt: 'Un objet t\'attend dans le sac.' },
    { id: 'item', when: () => best() >= 4 && on('bag3') && G.S.inv.some(i => !G.itemOwner(i.iid)), sel: '.igrid .icard', txt: 'Touche l\'objet...' },
    { id: 'equip', when: () => best() >= 4 && on('item3'), sel: '#iiEq', txt: '...et équipe-le sur un Zob. Il apparaît sur lui !' },
    { id: 'equip2', modal: 1, when: () => best() >= 4 && on('item3') && !!document.querySelector('.modal-wrap .pcard'), sel: '.modal-wrap .pcard', txt: 'Choisis le Zob qui le porte.', ess: 1 },
    { id: 'train', when: () => best() >= 5 && on('home3'), sel: '#hTrain', txt: 'Entraînement : des clés chaque jour pour gagner Gouttes et poils de couilles.' },
    { id: 'quests', when: () => best() >= 6 && on('home3'), sel: '#hQuests', txt: 'Des quêtes chaque jour, avec des gemmes à la clé.' },
    { id: 'shop', when: () => best() >= 7 && on('home3'), sel: '.v3nav [data-nav="shop"]', txt: 'La boutique est ouverte.', info: 1 },
    { id: 'xp2', when: () => (G.S.gouffre.tries || 0) > 0 && on('home3') && G.unlocked('pets') && coll().some(sd => { const e = G.S.coll[sd]; return e.lvl < G.lvlCap(e) && G.res('jus') >= G.xpNeed(e.lvl) - (e.xp || 0); }), sel: '.v3nav [data-nav="pets"]', txt: 'Défaite ? Monte tes Zobs de niveau avec tes Gouttes de sperme.' },
    { id: 'boss', when: () => best() === 9 && on('home3'), sel: '#hBattle', txt: 'Niveau 10 : un BOSS t\'attend. Prépare ton équipe !', info: 1 },
    { id: 'evolve', when: () => on('cre3') && G.evoCheck && (() => { const sid = (G.$cur('.cre3') || {}).dataset && G.$cur('.cre3').dataset.sid; const c = sid && G.evoCheck(sid); return c && !c.max && G.S.coll[sid].lvl >= G.lvlCap(G.S.coll[sid]); })(), sel: '#cEvo', txt: 'Niveau max atteint : fais évoluer ton Zob avec des Bulbiz (dans les coffres).' },
  ];
  let cur = null, ring = null, bub = null, raf = 0, stepT = 0;
  // élément désigné : le dernier visible, hors écran en train de partir
  const qs = (sel) => [...document.querySelectorAll(sel)].filter(e => !e.closest('.leaving') && e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== 'hidden').pop() || null;
  G.coachEl = () => cur ? qs(cur.sel) : null;
  const T12 = () => T();
  function ensure() {
    if (ring) return;
    ring = document.createElement('div'); ring.className = 'coach12-ring'; ring.innerHTML = '<i class="coach12-arrow"></i>';
    bub = document.createElement('div'); bub.className = 'coach12-bub';
    document.body.appendChild(ring); document.body.appendChild(bub);
  }
  function hide() { if (ring) { ring.style.display = 'none'; bub.style.display = 'none'; } cur = null; cancelAnimationFrame(raf); }
  function place() {
    if (!cur) return;
    const t = qs(cur.sel);
    if (!t) { hide(); return; }
    const r = t.getBoundingClientRect(), pad = 6;
    Object.assign(ring.style, { display: 'block', left: (r.left - pad) + 'px', top: (r.top - pad) + 'px', width: (r.width + pad * 2) + 'px', height: (r.height + pad * 2) + 'px' });
    const below = r.top < innerHeight * 0.55, bw = Math.min(280, innerWidth - 24);
    bub.style.display = 'block'; bub.style.width = bw + 'px';
    bub.style.left = Math.max(12, Math.min(innerWidth - bw - 12, r.left + r.width / 2 - bw / 2)) + 'px';
    if (below) { bub.style.top = (r.bottom + 18) + 'px'; bub.style.bottom = 'auto'; ring.classList.remove('up'); } else { bub.style.top = 'auto'; bub.style.bottom = (innerHeight - r.top + 18) + 'px'; ring.classList.add('up'); }
    raf = requestAnimationFrame(place);
  }
  function show(step) {
    ensure(); cur = step; stepT = Date.now();
    bub.innerHTML = `<p>${step.txt}</p>${step.ess ? '' : `<div class="coach12-b">${step.info ? '<button data-c="ok">OK</button>' : ''}<button data-c="skip">Passer</button></div>`}`;
    bub.querySelectorAll('[data-c]').forEach(b => b.onclick = (ev) => { ev.stopPropagation(); G.sfx('click'); complete(step.id); });
    cancelAnimationFrame(raf); place();
  }
  function complete(id) { const t = T12(); t.done[id] = 1; G.save(); if (cur && cur.id === id) hide(); }
  // un clic sur le bouton désigné valide l'étape
  document.addEventListener('click', (ev) => { if (!cur) return; const t = qs(cur.sel); if (t && (t === ev.target || t.contains(ev.target))) complete(cur.id); }, true);
  G.coachTick = function () {
    if (!G.S || !G.S.tut12 || !G.S.tut12.on) { if (cur) hide(); return; }
    const t = T12();
    const busy = !!document.querySelector('.modal-wrap, .dlg-wrap, .ev11, .itl11');
    if (cur) { if (!cur.when() || !qs(cur.sel) || (busy && !cur.modal)) hide(); else return; }
    const step = G.TUT12_STEPS.find(s => !t.done[s.id] && (!busy || s.modal) && s.when() && qs(s.sel));
    if (step) show(step);
  };
  setInterval(() => { try { G.coachTick(); } catch (e) { /* écran en cours de changement */ } }, 450);
  G.coachCurrent = () => cur && cur.id;

  // fiche du Zob : garder le sid pour l'étape d'évolution
  const _cre = G.creatureScreen;
  G.creatureScreen = function (sid) { const r = _cre.apply(this, arguments); const el = G.$cur('.cre3'); if (el) el.dataset.sid = sid; return r; };
})(window.G);

/* tutoriel : la première invocation donne forcément un Zob que le joueur n'a pas encore (pas de doublon décevant) */
(function (G) {
  const _hatch = G.hatch;
  G.hatch = function () {
    const t = G.S.tut12;
    if (!(t && t.on && !t.given.newZob)) return _hatch.apply(this, arguments);
    const _pick = G.pick;
    G.pick = (arr) => { const fresh = (arr || []).filter(x => x && x.id && G.SPECIES[x.id] && !G.S.coll[x.id]); return _pick(fresh.length ? fresh : arr); };
    try { const r = _hatch.apply(this, arguments); if (r) t.given.newZob = 1; return r; } finally { G.pick = _pick; }
  };
})(window.G);
