/* =========================================================
   SLIPLAND V12 — Tracks fiables, Bulbiz par étage (1 / 160 / 380 / 620), rééquilibrage de la progression
   ========================================================= */
(function (G) {
  'use strict';
  const esc = (s) => G.esc(s);
  const back = (el) => { const b = el.querySelector('[data-close]'); if (b) b._back = G.home; };

  /* ================== 1. TRACKS : une seule source de vérité ==================
     Bugs corrigés :
     - la pastille comptait les paliers terminés des parties SUIVANTES, que l'écran ne permet pas encore de récupérer
       (pastille impossible à faire disparaître) ;
     - la récompense de fin de partie (œuf) n'était jamais signalée, et devenait irrécupérable dès qu'on passait
       à la partie suivante.
     Désormais la partie en cours est la première qui n'est pas entièrement terminée (paliers ET récompense de partie),
     et la pastille signale exactement ce qui est récupérable dans cette partie. */
  G.trackState = function (k) {
    const tr = G.TRACKS[k], C = G.S.tracksClaimed || (G.S.tracksClaimed = {});
    let part = tr.parts.findIndex((p, pi) => p.some((m, i) => !C[k + pi + '_' + i]) || !C['part_' + k + pi]);
    const done = part < 0; if (done) part = tr.parts.length - 1;
    const missions = tr.parts[part].map((m, i) => { const key = k + part + '_' + i, v = m.fn(); return { key, m, i, v, got: !!C[key], ok: v >= m.v }; });
    const allGot = missions.every(x => x.got), partKey = 'part_' + k + part;
    return { k, part, done, missions, partKey, partOk: allGot && !C[partKey], partGot: !!C[partKey], claimable: missions.filter(x => x.ok && !x.got).length + (allGot && !C[partKey] ? 1 : 0) };
  };
  G.trackBadge = (k) => G.trackState(k).claimable > 0;
  G.tracksBadge = () => Object.keys(G.TRACKS).some(G.trackBadge);
  G.claimTrack = function (k, key) {
    const st = G.trackState(k), x = st.missions.find(y => y.key === key);
    if (!x || x.got || !x.ok) return false;                // déjà récupéré ou pas terminé : rien
    G.S.tracksClaimed[key] = 1; G.addRes(x.m.r); G.save(); return true;
  };
  G.claimTrackPart = function (k) {
    const st = G.trackState(k); if (!st.partOk) return false;
    G.S.tracksClaimed[st.partKey] = 1; G.addRes(G.TRACK_PART_REWARD); G.save(); return true;
  };
  G.tracksScreen = function (tab = 'pets') {
    const st = G.trackState(tab), tr = G.TRACKS[tab], P = st.missions, doneN = P.filter(x => x.got).length;
    const el = G.page('trk3', `<h1 class="trk-h">TRACKS</h1>
      <div class="trk-tabs">${Object.entries(G.TRACKS).map(([k, t]) => `<button class="${k === tab ? 'on' : ''}" data-t="${k}">${t.n.toUpperCase()}${G.trackBadge(k) ? '<i class="bang">!</i>' : ''}</button>`).join('')}</div>
      <div class="v3scroll"><div class="trk-sum"><div><b>${st.done ? 'TOUT EST TERMINÉ' : `PARTIE ${st.part + 1} SUR ${tr.parts.length}`}</b><p>${doneN} paliers sur ${P.length} récupérés.</p><div class="trk-bar"><i style="width:${doneN / P.length * 100}%"></i></div></div><button class="trk-egg ${st.partOk ? 'can' : ''}" id="trkPart"><span><x-i class=ic-egg></x-i></span><b>${st.partGot ? '✓' : '1'}</b>${st.partOk ? '<i class="bang">!</i>' : ''}</button></div>
        ${P.map(x => { const rk = Object.keys(x.m.r)[0]; return `<div class="trk-m ${x.got ? 'got' : x.ok ? 'ok' : ''}" data-k="${x.key}"><div class="trk-rw"><span>${G.resIco(rk)}</span><em>${G.fmtK(x.m.r[rk])}</em></div><div class="trk-t"><b>${esc(x.m.n)}</b>${x.got ? '' : `<small>${Math.min(x.v, x.m.v)}/${x.m.v}</small><div class="trk-bar sm"><i style="width:${Math.min(100, x.v / x.m.v * 100)}%"></i></div>`}</div>${x.got ? '<b class="ck">✓</b>' : x.ok ? '<button class="v3btn gold">OK</button>' : ''}</div>`; }).join('')}
        <div style="height:120px"></div></div>${G.closeBtn()}`, null);
    back(el);
    G.$$('.trk-tabs button', el).forEach(b => b.onclick = () => { G.sfx('click'); G.tracksScreen(b.dataset.t); });
    G.$$('.trk-m.ok', el).forEach(c => c.onclick = () => { if (G.claimTrack(tab, c.dataset.k)) { G.sfx('rare'); } G.tracksScreen(tab); });
    G.$('#trkPart', el).onclick = () => { if (!G.claimTrackPart(tab)) { G.toast('Récupère tous les paliers de la partie d\'abord.'); return; } G.sfx('rare'); G.fx.confetti(80); G.tracksScreen(tab); };
  };
  // pastille TRACKS de l'accueil : même calcul que l'écran
  const _home = G.home;
  G.home = function () {
    _home.apply(this, arguments);
    const el = G.$cur('.home3'), b = el && el.querySelector('#hTracks'); if (!b) return;
    const has = G.tracksBadge(), dot = b.querySelector('.bang');
    if (has && !dot) b.insertAdjacentHTML('beforeend', '<i class="bang">!</i>'); else if (!has && dot) dot.remove();
  };
  G.hub = G.home;
  // missions des tracks liées à des systèmes retirés : remplacées par des objectifs réellement faisables
  (function fixTracks() {
    const T = (n, fn, v, r) => ({ n, fn, v, r });
    const items = G.TRACKS.items && G.TRACKS.items.parts;
    if (items && items[1]) items[1] = items[1].map(m => /Ascensionner un objet/.test(m.n) ? T('Posséder 3 objets rares ou mieux', () => G.S.inv.filter(i => G.RARITY[G.ITEMS[i.id].r].ord >= 1).length, 3, m.r) : m);
  })();
})(window.G);

/* ================== 2. BULBIZ : seuils 1 / 160 / 380 / 620 et rééquilibrage ================== */
(function (G) {
  'use strict';
  // Correspondance avec la demande (4 types, 7 formes = 6 évolutions) :
  //   Bulbiz        → évolutions 1 et 2 (formes 2-3)   : dès le début
  //   Bulbiz Rare   → évolutions 3 et 4 (formes 4-5)   : coffres dès l'étage 160
  //   Bulbiz Royal  → évolutions 5 et 6 (formes 6-7)   : coffres dès l'étage 380
  //   Bulbiz Ultime → dernière évolution (forme 7)     : coffres dès l'étage 620
  G.BAL12 = {
    floors: { cristal: 1, bulbiz2: 160, bulbiz3: 380, bulbiz4: 620 },
    types: [
      { k: 'cristal', minFloor: 1, chance: 0.6, perFloor: 0.0002, max: 0.8, qty: [1, 1] },
      { k: 'bulbiz2', minFloor: 160, chance: 0.18, perFloor: 0.0002, max: 0.32, qty: [1, 1] },
      { k: 'bulbiz3', minFloor: 380, chance: 0.07, perFloor: 0.00006, max: 0.22, qty: [1, 1] },
      { k: 'bulbiz4', minFloor: 620, chance: 0.02, perFloor: 0.00001, max: 0.08, qty: [1, 1] },
    ],
    // coûts par Zob (formes 2 → 7)
    evo: [null,
      { lvl: 20, cost: { cristal: 2 } },
      { lvl: 30, cost: { cristal: 4 } },
      { lvl: 40, cost: { bulbiz2: 2 } },
      { lvl: 50, cost: { bulbiz2: 4 } },
      { lvl: 100, cost: { bulbiz3: 3 } },
      { lvl: 200, cost: { bulbiz3: 5, bulbiz4: 1 } },
    ],
    // niveau des ennemis : calé sur les paliers d'évolution (forme 3 plafonnée à 40 avant l'étage 160, etc.)
    lvlPts: [[1, 1], [160, 37], [380, 86], [620, 148], [1000, 200]],
  };
  const B = G.BAL12;
  G.BULBIZ_LOOT.types = B.types;
  // coffres des étages avancés plus intéressants : un tirage de plus tous les 250 étages franchis
  const C = G.BULBIZ_LOOT.chests;
  C.idle.rollsPerHours = 6; C.idle.maxRolls = 4; C.idle.cap = 6; C.boss.rolls = (T) => 1 + Math.floor(T / 6); C.boss.cap = 5; C.event.rolls = (st) => 1 + Math.floor(st / 3); C.event.cap = 5;
  const _idleRolls = C.idle; G.bulbizBonusRolls = (floor) => Math.min(3, Math.floor(floor / 1000));
  const _roll = G.rollBulbiz;
  G.rollBulbiz = function (rolls, floor, cap, rnd) { return _roll(rolls + G.bulbizBonusRolls(floor || 1), floor, cap + G.bulbizBonusRolls(floor || 1), rnd); };
  G.EVO10 = B.evo;
  Object.assign(G.RES.cristal, { d: 'Évolutions vers les formes 2 et 3. Uniquement dans les coffres.' });
  Object.assign(G.RES.bulbiz2, { d: 'Évolutions vers les formes 4 et 5. Coffres dès l\'étage 160.' });
  Object.assign(G.RES.bulbiz3, { d: 'Évolutions vers les formes 6 et 7. Coffres dès l\'étage 380.' });
  Object.assign(G.RES.bulbiz4, { d: 'Dernière évolution (forme 7). Coffres dès l\'étage 620.' });
  const lerpPts = (pts, n) => { for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; if (n <= x1) return y0 + (y1 - y0) * (n - x0) / (x1 - x0); } return pts[pts.length - 1][1]; };
  if (G.GOUFFRE) {
    G.GOUFFRE.lvlOf = (n) => Math.max(1, Math.min(200, Math.round(lerpPts(B.lvlPts, Math.min(n, G.FLOOR_MAX)))));
    // au-delà du niveau 200 (étage 1 000), la puissance continue de monter doucement jusqu'à l'étage 10 000
    G.GOUFFRE.overK = (n) => { n = Math.min(n, G.FLOOR_MAX); return n <= 400 ? 1 : n <= 1000 ? 1 + 0.0004 * (n - 400) : 1.24 + 0.000195 * (n - 1000); };
  }
})(window.G);

/* lignées des formes 6 et 7 (affichées pendant l'évolution) */
window.G.LINEAGE = { dragon: 'LIGNÉE DU DRAGON', titan: 'LIGNÉE DU TITAN', seraph: 'LIGNÉE DU SÉRAPHIN', bete: 'LIGNÉE DE LA BÊTE', kraken: 'LIGNÉE DU KRAKEN', golem: 'LIGNÉE DU GOLEM' };

/* début de partie : le starter est seul → peu d'ennemis aux premiers niveaux */
(function (G) { if (G.GOUFFRE) G.GOUFFRE.count = (n) => n <= 2 ? 1 : n <= 6 ? 2 : n < 12 ? 3 : 4; })(window.G);
/* niveaux 1 à 9 : adversaires affaiblis pour qu'un starter seul (quel qu'il soit) apprenne sans être bloqué */
(function (G) {
  const _f = G.gouffreFoes, K = [0, 0.45, 0.55, 0.62, 0.68, 0.74, 0.8, 0.85, 0.9, 0.95];
  G.gouffreFoes = function (n) { const foes = _f.apply(this, arguments); const k = K[n]; if (k) foes.forEach(u => { u.maxhp = Math.max(8, Math.round(u.maxhp * k)); u.hp = u.maxhp; u.atk = Math.max(2, Math.round(u.atk * k)); }); return foes; };
})(window.G);
/* niveaux 1 à 9 : élément ennemi neutre face au chef d'équipe (aucun starter n'est désavantagé par le tirage d'élément) */
(function (G) {
  const _f = G.gouffreFoes;
  G.gouffreFoes = function (n) {
    const foes = _f.apply(this, arguments);
    if (n <= 9) { const lead = G.S && G.S.team && G.S.team[0] && G.SPECIES[G.S.team[0]]; if (lead) { const t = lead.t, neutral = Object.keys(G.TYPES).filter(k => k !== t && G.TYPES[k].beats !== t && G.TYPES[t].beats !== k); if (neutral.length) foes.forEach((u, i) => { u.type = neutral[(n + i) % neutral.length]; }); } }
    return foes;
  };
})(window.G);
/* équilibre des trois starters : le tank et la soigneuse frappent un peu plus fort (la brute restait loin devant) */
(function (G) {
  const add = (sid, m) => { const sp = G.SPECIES[sid]; if (sp) sp.mod = Object.assign({}, sp.mod || {}, m); };
  add('zboub', { atk: 1.25 }); add('bistouquette', { atk: 1.3, hp: 1.05 });
})(window.G);
