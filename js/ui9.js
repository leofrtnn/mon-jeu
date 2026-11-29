/* =========================================================
   SLIPLAND V9 — Interface : Bulbiz, écran d'évolution, animation, appui long en combat, décor de combat
   ========================================================= */
(function (G) {
  'use strict';
  const esc = (s) => G.esc(s);
  let AID = 0;
  const SVG = (inner) => `<svg class="art" viewBox="0 0 64 64" aria-hidden="true">${inner}</svg>`;

  /* ================== ILLUSTRATIONS DES BULBIZ ================== */
  const bulb = (u, c1, c2, c3, line, extra = '') => SVG(`<defs><radialGradient id="${u}b" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="${c1}"/><stop offset=".55" stop-color="${c2}"/><stop offset="1" stop-color="${c3}"/></radialGradient></defs>
    <ellipse cx="32" cy="59" rx="17" ry="3.5" fill="rgba(0,0,0,.28)"/>
    <path d="M32 18c12 0 20 9 20 20 0 11-8.6 19-20 19S12 49 12 38c0-11 8-20 20-20z" fill="url(#${u}b)" stroke="${line}" stroke-width="2.4"/>
    <path d="M32 18c-1-7 2-12 9-14 1 7-3 12-9 14z" fill="#62d35a" stroke="#235c20" stroke-width="2"/><path d="M32 18c-5-4-11-4-14-1 4 4 9 4 14 1z" fill="#4fbf46" stroke="#235c20" stroke-width="2"/>
    <path d="M20 33c2-6 6-9 11-10" stroke="#fff" stroke-width="3.2" stroke-linecap="round" fill="none" opacity=".75"/>
    <circle cx="24" cy="44" r="2" fill="#fff" opacity=".5"/>${extra}`);
  G.ART = G.ART || {};
  G.ART.cristal = () => { const u = 'b1' + (++AID); return bulb(u, '#ffd6e8', '#ff8fbd', '#d2457f', '#7a2847', `<path d="M26 40c2 3 10 3 12 0" stroke="#7a2847" stroke-width="2" stroke-linecap="round" fill="none"/>`); };
  G.ART.bulbiz2 = () => { const u = 'b2' + (++AID); return bulb(u, '#d8f6ff', '#5fc8ff', '#1f5fb8', '#123a73', `<path d="M32 22l10 8-3 16-7 6-7-6-3-16z" fill="#fff" opacity=".22"/><path d="M22 30h20M32 22v30M25 46l7-16 7 16" stroke="#123a73" stroke-width="1.3" fill="none" opacity=".5"/><path d="M49 12l1.6 3.4 3.4 1.6-3.4 1.6L49 22l-1.6-3.4L44 17l3.4-1.6z" fill="#fff"/>`); };
  G.ART.bulbiz3 = () => { const u = 'b3' + (++AID); return bulb(u, '#fff6c2', '#ffc93c', '#c26b06', '#6a3a00', `<path d="M22 22l3-10 7 6 7-6 3 10z" fill="#ffe680" stroke="#6a3a00" stroke-width="2" stroke-linejoin="round"/><circle cx="32" cy="38" r="4" fill="#ff4d7a" stroke="#6a3a00" stroke-width="2"/><circle cx="31" cy="37" r="1.3" fill="#fff"/><path d="M8 20l1.4 3 3 1.4-3 1.4L8 29l-1.4-3-3-1.4 3-1.4zM55 40l1.2 2.6 2.6 1.2-2.6 1.2-1.2 2.6-1.2-2.6-2.6-1.2 2.6-1.2z" fill="#fff"/>`); };

  /* ================== COMPTEUR DE BULBIZ (toujours visible) ================== */
  G.bulbizBar = (highlight) => `<div class="bzbar">${G.BULBIZ_KEYS.map(k => `<div class="bz ${k === highlight ? 'hl' : ''}" title="${esc(G.RES[k].n)}"><i>${G.ART[k]()}</i><b>${G.fmt(G.res(k))}</b></div>`).join('')}</div>`;

  /* ================== ÉCRAN D'ÉVOLUTION ================== */
  const statRow = (st) => ({ hp: Math.round(st.hp), atk: Math.round(st.atk), def: Math.round(st.def), spd: Math.round(st.spd) });
  const statsAt = (sid, evo, stage) => { const e = G.S.coll[sid]; return statRow(G.calcStats(sid, Object.assign({}, e, { evo, stage }), { global: G.globalMods(null) })); };
  G.evolveModal = function (sid, done) {
    const e = G.S.coll[sid]; if (!e) return;
    const back = done || (() => G.creatureScreen(sid));
    const c = G.evoCheck(sid), f = G.formOf(e), names = G.formNames(sid);
    const card = (stage, cls, extra = '') => `<div class="ev9-card ${cls}"><div class="ev9-spr">${G.speciesSVG(sid, stage, { shiny: e.shiny })}</div><b>${esc(names[stage])}</b><small>FORME ${stage + 1}/5</small>${extra}</div>`;
    let body;
    if (c.max) {
      const mast = G.isMastered(e);
      body = `<div class="ev9-final">${card(4, 'cur', `<em class="ev9-tag ${mast ? 'gold' : ''}">${mast ? 'FORME FINALE MAÎTRISÉE' : 'FORME FINALE'}</em>`)}</div>
        <div class="ev9-req">
          <div class="rq9 ${mast ? 'ok' : ''}"><span>${G.icon('star')}</span><b>Maîtrise</b><em>Niv ${Math.min(e.lvl, G.MASTERY_LVL)}/${G.MASTERY_LVL}</em></div>
          <div class="rq9"><span>${G.icon('arrowup')}</span><b>Niveau max</b><em>${e.lvl}/${G.MAX_LVL}</em></div>
        </div>`;
    } else {
      const R = c.R, ok1 = e.lvl >= R.lvl, ok2 = c.have >= c.need;
      body = `<div class="ev9-pair">${card(f - 1, 'cur', `<em class="ev9-lv">Niv ${e.lvl}/${G.lvlCap(e)}</em>`)}<div class="ev9-arrow">${G.icon('arrowup')}</div>${card(f, 'next', `<em class="ev9-lv">Niv max ${G.EVO_CAPS[f + 1]}</em>`)}</div>
        <div class="ev9-req">
          <div class="rq9 ${ok1 ? 'ok' : ''}"><span>${G.icon(ok1 ? 'check' : 'lock')}</span><b>Niveau ${R.lvl}</b><em>${Math.min(e.lvl, R.lvl)}/${R.lvl}</em></div>
          <div class="rq9 big ${ok2 ? 'ok' : ''}"><span class="art">${G.ART[c.k]()}</span><b>${esc(G.RES[c.k].n)}</b><em><strong>${c.have}</strong>/${c.need}</em>${ok2 ? '' : `<small>Il en manque ${c.missing} · coffres dès l'étage ${c.minFloor}</small>`}</div>
        </div>`;
    }
    const el = G.page('evo9', `<button class="tm-back abs" data-close>‹</button><div class="v3head"><h1>ÉVOLUTION</h1></div>
      ${G.bulbizBar(c.k)}
      <div class="v3scroll">${body}<div style="height:120px"></div></div>
      ${c.max ? '' : `<div class="ev9-btns"><button class="v3btn ${c.ok ? 'teal' : 'dark'} big" id="ev9Go" ${c.ok ? '' : 'disabled'}>${G.icon('arrowup')} ÉVOLUER</button></div>`}`, null);
    G.$('[data-close]', el).onclick = () => { G.sfx('click'); back(); };
    const go = G.$('#ev9Go', el);
    if (go) go.onclick = async () => {
      const before = statsAt(sid, e.evo, e.stage), from = e.stage;
      if (!G.doEvolve(sid)) return;
      const after = statsAt(sid, e.evo, e.stage);
      await G.evoAnim(sid, from, e.stage, before, after);
      G.evolveModal(sid, done);
    };
  };

  /* ================== ANIMATION D'ÉVOLUTION ================== */
  const W = (ms) => new Promise(r => setTimeout(r, document.documentElement.classList.contains('reduce-motion') ? Math.min(ms, 120) : ms));
  G.evoAnim = async function (sid, from, to, before, after) {
    const e = G.S.coll[sid], names = G.formNames(sid);
    const m = G.h(`<div class="modal-wrap evo9-anim"><div class="ea-rays"></div><div class="ea-stage"><div class="ea-spr old">${G.speciesSVG(sid, from, { shiny: e.shiny })}</div><div class="ea-spr new">${G.speciesSVG(sid, to, { shiny: e.shiny })}</div><div class="ea-ring"></div><div class="ea-ring r2"></div></div>
      <div class="ea-name"><small>FORME ${to + 1}/5</small><b>${esc(names[to])}</b></div>
      <div class="ea-stats">${[['hp', 'heart', 'PV'], ['atk', 'bolt', 'ATQ'], ['def', 'shield', 'DÉF'], ['spd', 'fast', 'VIT']].map(([k, ic, n], i) => `<div style="--i:${i}"><span>${G.icon(ic)}</span><small>${n}</small><b>${G.fmt(before[k])} → <em>${G.fmt(after[k])}</em></b></div>`).join('')}</div>
      <button class="v3btn teal big ea-ok">SUPER !</button></div>`);
    G.$('#modals').appendChild(m);
    let skip = false; m.addEventListener('click', (ev) => { if (!ev.target.closest('.ea-ok')) skip = true; });
    const step = async (cls, ms) => { m.classList.add(cls); if (!skip) await W(ms); };
    G.sfx('evolve');
    await step('s1', 900);   // 1. le Zob se prépare (vibre, s'illumine)
    await step('s2', 900);   // 2. effets : anneaux, particules
    if (!skip) G.fx.burst(innerWidth / 2, innerHeight * 0.38, { color: ['#fff', '#ffd23f', '#ff8fd8'], n: 60, shape: 'star', speed: 9 });
    G.flash('#ffffff');
    await step('s3', 650);   // 3. transformation (bascule de silhouette)
    G.sfx('rare'); G.fx.confetti(90);
    await step('s4', 700);   // 4. révélation de la nouvelle forme
    m.classList.add('s5');   // 5. nouvelles statistiques
    await new Promise(res => { m.querySelector('.ea-ok').onclick = res; });
    m.classList.add('out'); await W(200); m.remove();
  };

  /* ================== FICHE DU ZOB : forme, Bulbiz, maîtrise ================== */
  const _cre = G.creatureScreen;
  G.creatureScreen = function (sid, back) {
    _cre(sid, back);
    const el = document.querySelector('.cre3'); if (!el) return;
    const e = G.S.coll[sid], c = G.evoCheck(sid);
    const st = G.$('.c3-left b.roman', el); if (st) st.textContent = G.formOf(e) + '/5';
    const sl = G.$('.c3-left small:nth-of-type(3)', el); if (sl && /STADE/.test(sl.textContent)) sl.textContent = 'FORME';
    G.$$('.c3-left small', el).forEach(s => { if (s.textContent.trim() === 'STADE') s.textContent = 'FORME'; });
    const ev = G.$('#cEvo', el);
    if (ev) {
      ev.innerHTML = c.max ? (G.isMastered(e) ? `${G.icon('star')} MAÎTRISÉ` : 'FORME FINALE') : `${G.icon('arrowup')} ÉVOLUER<em class="badge ${c.have >= c.need ? '' : 'warn'}"><span class="bzi">${G.ART[c.k]()}</span>${c.have}/${c.need}</em>${c.ok ? '<i class="bang">!</i>' : ''}`;
      ev.onclick = () => G.evolveModal(sid, () => G.creatureScreen(sid, back));
    }
    const head = G.$('.c3-head', el); if (head && !G.$('.bzbar', el)) head.insertAdjacentHTML('afterend', G.bulbizBar(c && c.k));
    if (G.isMastered(e)) { const sp = G.$('#cSpr', el); if (sp) sp.insertAdjacentHTML('beforeend', '<em class="mast9">MAÎTRISE</em>'); }
    // badge « niveau max » cohérent avec les nouvelles formes
    const lv = G.$('#cLvl em.warn', el); if (lv) lv.textContent = (e.evo || 1) < G.EVO_MAX ? 'Évolution requise' : 'Niveau max';
  };

  /* ================== COFFRE : table des Bulbiz par étage ================== */
  G.bulbizTable = function () {
    const fl = G.bulbizFloor();
    return `<div class="bzt">${G.BULBIZ_LOOT.types.map(T => { const ch = G.bulbizChance(T, fl), lock = fl < T.minFloor; return `<div class="bzt-r ${lock ? 'lock' : ''}"><i>${G.ART[T.k]()}</i><b>${esc(G.RES[T.k].n)}</b><span>${lock ? `${G.icon('lock')} Étage ${T.minFloor}` : `${Math.round(ch * 100)} % par tirage`}</span><em>${G.fmt(G.res(T.k))}</em></div>`; }).join('')}<p class="bzt-n">Ton record : étage ${fl}</p></div>`;
  };
  const _cm = G.chestModal;
  G.chestModal = function () {
    _cm();
    const box = document.querySelector('.chestm'); if (box && !box.querySelector('.bzt')) box.insertAdjacentHTML('beforeend', `<div class="cm-bz"><h3>BULBIZ</h3>${G.bulbizTable()}</div>`);
  };

  /* ================== COMBAT : fiche par appui long ================== */
  G.unitSheet = function (u) {
    if (!u) return;
    document.querySelectorAll('.us9-wrap').forEach(x => x.remove());
    const T = G.TYPES[u.type], C = G.CLASSES[u.cls];
    const e = u.side === 'A' && G.S.coll[u.sid];
    const items = e ? G.SLOT_ORDER.map(p => e.items && e.items[p] && G.S.inv.find(i => i.iid === e.items[p])).filter(Boolean) : [];
    const sts = Object.entries(u.st || {}).map(([k, v]) => G.STATUS[k] ? `<span class="st9 ${G.STATUS[k].bad ? 'bad' : 'good'}">${G.STATUS[k].ico} ${G.STATUS[k].n}${v.tu < 50 ? ` · ${v.tu}t` : ''}</span>` : '').join('');
    const m = G.h(`<div class="modal-wrap us9-wrap"><div class="us9 ${u.side === 'B' ? 'foe' : ''}">
      <div class="us9-top"><div class="us9-spr">${G.speciesSVG(u.sid, u.stage, { shiny: u.shiny, boss: u.isBoss, plain: u.side !== 'A' })}</div>
        <div><h2>${esc(u.name)}</h2><p><span style="background:${T.col}" class="us9-el">${T.ico}</span> ${T.n} · ${C ? C.n : ''} · Niv ${u.lvl}</p>
        <div class="us9-hp"><b>${Math.max(0, Math.ceil(u.hp))}</b> / ${u.maxhp} PV${u.shield > 0 ? ` · ${G.icon('shield')} ${Math.round(u.shield)}` : ''}</div></div></div>
      <div class="us9-stats"><div>${G.icon('bolt')}<b>${G.fmt(u.atk)}</b><small>ATQ</small></div><div>${G.icon('shield')}<b>${G.fmt(u.def)}</b><small>DÉF</small></div><div>${G.icon('fast')}<b>${G.fmt(u.spd)}</b><small>VIT</small></div><div>${G.icon('target')}<b>${Math.round((u.crit || 0) * 100)}%</b><small>CRIT</small></div></div>
      ${sts ? `<div class="us9-sts">${sts}</div>` : ''}
      <div class="us9-sk">${u.skills.map(s => `<div class="sk9"><b>${esc(s.n)}</b>${s.cd ? `<em>${s.cdLeft > 0 ? s.cdLeft + ' / ' : ''}${s.cd} t</em>` : '<em>base</em>'}<p>${esc(s.d || '')}</p></div>`).join('')}</div>
      ${items.length ? `<div class="us9-gear">${items.map(it => `<div class="gslot r-${G.itR(it)}"><span class="gs-ico">${G.ITEMS[it.id].ico}</span></div>`).join('')}</div>` : ''}
      <p class="odds-close">TOUCHER POUR FERMER</p></div></div>`);
    G.$('#modals').appendChild(m); G.sfx('click');
    m.onclick = () => { m.classList.add('out'); setTimeout(() => m.remove(), 180); };
  };
  // appui long (téléphone) ou clic droit / appui long souris (ordinateur)
  G.bindLongPress = function (el, fn) {
    let t = null, sx = 0, sy = 0;
    const clear = () => { clearTimeout(t); t = null; };
    el.addEventListener('pointerdown', (ev) => { sx = ev.clientX; sy = ev.clientY; clear(); t = setTimeout(() => { el._long = Date.now(); fn(); }, 430); });
    el.addEventListener('pointermove', (ev) => { if (t && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 12) clear(); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(k => el.addEventListener(k, clear));
    el.addEventListener('contextmenu', (ev) => { ev.preventDefault(); clear(); el._long = Date.now(); fn(); });
  };

  /* ================== DÉCOR DE COMBAT ================== */
  const PAL = [['#2a1d4a', '#3c2a66', '#6b4fa8', '#ffb3d9'], ['#14304a', '#1f4a6b', '#3f86b0', '#bff4ff'], ['#3a1f14', '#5a2f1c', '#a8553a', '#ffd2a1'], ['#163a24', '#235c36', '#4f9c5a', '#d8ffb8'], ['#2b2b38', '#3d3d52', '#6c6c8c', '#e6e6ff']];
  G.battleBG = function (biome) {
    const [c0, c1, c2, c3] = PAL[(biome || 0) % PAL.length];
    const tiles = Array.from({ length: 9 }, (_, i) => `<path d="M${-40 + i * 60} 844 L ${120 + i * 19} 560" stroke="${c3}" stroke-opacity=".08" stroke-width="2"/>`).join('') + Array.from({ length: 6 }, (_, i) => { const y = 560 + Math.pow(i + 1, 1.6) * 14; return `<path d="M0 ${y} H390" stroke="${c3}" stroke-opacity=".07" stroke-width="2"/>`; }).join('');
    const slips = Array.from({ length: 6 }, (_, i) => { const x = 30 + i * 62, y = 74 + Math.sin(i * 1.3) * 8 + i * 3; const col = ['#ff6fae', '#6fd3ff', '#ffd23f', '#9cff7a', '#c48bff', '#ff9f5a'][i]; return `<g transform="translate(${x} ${y}) rotate(${(i % 2 ? 6 : -5)})"><path d="M-14 0 h28 l-3 14 q-11 8 -22 0 z" fill="${col}" stroke="#1a0f22" stroke-width="2" opacity=".85"/><path d="M-12 3 h24" stroke="#fff" stroke-opacity=".5" stroke-width="1.5"/><rect x="-6" y="-3" width="2" height="6" fill="#ddd"/><rect x="4" y="-3" width="2" height="6" fill="#ddd"/></g>`; }).join('');
    const bubbles = Array.from({ length: 9 }, (_, i) => `<circle class="bb9" style="animation-delay:${i * 1.3}s" cx="${20 + (i * 47) % 370}" cy="${500 + (i * 61) % 300}" r="${4 + (i % 4) * 3}" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="1.5"/>`).join('');
    const duck = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" opacity=".55"><path d="M0 0 q 18 -14 34 0 q 6 10 -4 16 h-28 q -10 -6 -2 -16z" fill="#ffd23f" stroke="#1a0f22" stroke-width="2.5"/><circle cx="26" cy="-10" r="9" fill="#ffd23f" stroke="#1a0f22" stroke-width="2.5"/><path d="M33 -10 l9 2 -9 4z" fill="#ff8a3d" stroke="#1a0f22" stroke-width="2"/><circle cx="28" cy="-12" r="1.8" fill="#1a0f22"/></g>`;
    return `<div class="bt9-bg"><svg viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><linearGradient id="bt9s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset=".62" stop-color="${c0}"/><stop offset="1" stop-color="#0c0716"/></linearGradient>
      <radialGradient id="bt9v" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></radialGradient>
      <pattern id="bt9t" width="34" height="34" patternUnits="userSpaceOnUse"><rect width="34" height="34" fill="none" stroke="${c3}" stroke-opacity=".06" stroke-width="2"/></pattern></defs>
      <rect width="390" height="844" fill="url(#bt9s)"/>
      <rect y="0" width="390" height="560" fill="url(#bt9t)"/>
      <path d="M0 64 Q 195 108 390 60" stroke="#e8e0d0" stroke-opacity=".55" stroke-width="2" fill="none"/>${slips}
      <ellipse cx="195" cy="250" rx="160" ry="120" fill="${c2}" opacity=".18"/>
      <path d="M-20 560 H 410 V 844 H -20 Z" fill="${c0}" opacity=".55"/>${tiles}
      <ellipse cx="195" cy="600" rx="210" ry="26" fill="${c3}" opacity=".06"/>
      ${duck(22, 790, 0.9)}${duck(330, 770, 0.7)}${bubbles}
      <rect width="390" height="844" fill="url(#bt9v)"/></svg></div>`;
  };
})(window.G);

/* ================== RÉGLAGES : musique et volumes ================== */
(function (G) {
  'use strict';
  const _set = G.settings3;
  if (_set) G.settings3 = function () {
    _set();
    const el = document.querySelector('.set3') || [...document.querySelectorAll('#screen > .screen')].pop(); if (!el) return;
    const st = G.S.settings, v = (k, d) => Math.round(((st[k] === undefined ? d : st[k])) * 100);
    const host = el.querySelector('.v3scroll') || el;
    host.insertAdjacentHTML('afterbegin', `<div class="vol9"><h3>${G.icon('music')} SON</h3>
      <label class="v9row"><span>Musique</span><button class="tog9 ${st.music === 0 ? '' : 'on'}" id="sMusic9"><i></i></button></label>
      ${[['volMaster', 'Général', 0.9], ['volMusic', 'Musique', 0.55], ['volSfx', 'Effets', 0.9]].map(([k, n, d]) => `<label class="v9row"><span>${n}</span><input type="range" min="0" max="100" value="${v(k, d)}" data-vol="${k}"><em>${v(k, d)}</em></label>`).join('')}</div>`);
    host.querySelectorAll('[data-vol]').forEach(r => r.oninput = () => { st[r.dataset.vol] = r.value / 100; r.nextElementSibling.textContent = r.value; G.audioBus && G.audioBus(); G.save(); });
    host.querySelectorAll('[data-vol]').forEach(r => r.onchange = () => G.sfx('click'));
    const mb = host.querySelector('#sMusic9'); mb.onclick = () => { st.music = st.music === 0 ? 1 : 0; mb.classList.toggle('on', st.music !== 0); G.save(); if (st.music === 0) G.music.stop(); else G.music.play('lobby'); };
  };
})(window.G);
