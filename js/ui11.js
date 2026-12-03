/* =========================================================
   SLIPLAND V11 — Décors par zone (lobby, menus, combats), direction artistique lumineuse
   ========================================================= */
(function (G) {
  'use strict';

  /* ================== ZONES ================== */
  // la zone suit l'étage du Gouffre (10 étages par zone, 5 univers)
  G.zoneOf = (n) => Math.floor((Math.max(1, n || 1) - 1) / 10) % 5;
  G.curZone = () => G.zoneOf(G.S && G.S.gouffre ? G.S.gouffre.lvl : 1);

  // palettes claires : ciel (haut → bas), 3 plans de relief (loin → près), sol, accent
  const Z = [
    { sky: ['#bfe3ff', '#d9ccff', '#b49cf0'], hills: ['#c4b3f2', '#9f86e0', '#7a62c6'], ground: '#6a52b4', acc: '#8ee3ff', sun: '#fff6d8' },   // Caleçons Humides
    { sky: ['#d9f6ff', '#e4ffd0', '#a8e08c'], hills: ['#a6dd95', '#73bf6c', '#4f9c55'], ground: '#3f8248', acc: '#d4ff7a', sun: '#fffbe0' },   // Forêt Pubienne
    { sky: ['#ffe0f0', '#f6c3e6', '#d791cf'], hills: ['#e3a7d8', '#c27bb7', '#9c5a95'], ground: '#7f4679', acc: '#ffb8e8', sun: '#ffe9f6' },   // Grottes du Prépuce
    { sky: ['#ffe9c2', '#ffc39a', '#ff8f6a'], hills: ['#f3a27d', '#d9714f', '#b4513a'], ground: '#8c3a2a', acc: '#ffe066', sun: '#fff2b8' },   // Volcan de la Trique
    { sky: ['#cbbcff', '#9d86ec', '#6b55c9'], hills: ['#8d78dd', '#6c58c2', '#5242a6'], ground: '#3f318a', acc: '#ffd6ff', sun: '#ffe9ff' },   // Cosmos Testiculaire
  ];
  G.ZONE_PAL = Z;

  // relief : crêtes déterministes, lissées
  function ridge(seed, y, amp, n, sharp) {
    let s = seed * 9301 + 49297; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    const step = 390 / n, pts = [];
    for (let i = 0; i <= n; i++) pts.push([i * step, y - rnd() * amp]);
    let d = `M-20 900 L-20 ${pts[0][1].toFixed(1)} `;
    pts.forEach((p, i) => {
      if (!i) return; const q = pts[i - 1];
      if (sharp) d += `L${((q[0] + p[0]) / 2).toFixed(1)} ${(Math.min(q[1], p[1]) - amp * 0.35).toFixed(1)} L${p[0].toFixed(1)} ${p[1].toFixed(1)} `;
      else d += `Q${((q[0] + p[0]) / 2).toFixed(1)} ${(Math.min(q[1], p[1]) - amp * 0.25).toFixed(1)} ${p[0].toFixed(1)} ${p[1].toFixed(1)} `;
    });
    return d + 'L410 900 Z';
  }
  const hx = (c) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const mix = (a, b, k) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  const rng = (seed) => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };

  // éléments de décor propres à chaque zone (dessinés en aplats, sans contour noir)
  function props(z, P, mode, u) {
    const r = rng(77 + z * 31); let g = '';
    if (z === 0) { // laverie : cordes à linge, slips, bulles de savon, machines au loin
      g += `<path d="M-10 150 Q 195 205 400 140" stroke="#fff" stroke-width="2.5" fill="none" opacity=".8"/>`;
      ['#ff8fbf', '#7fd8ff', '#ffd75e', '#9cf08a', '#c9a2ff', '#ffab6b'].forEach((c, i) => { const x = 30 + i * 62, y = 157 + Math.sin(i * 0.9) * 10 + (i < 3 ? i * 7 : (5 - i) * 7); g += `<g transform="translate(${x} ${y}) rotate(${i % 2 ? 7 : -6})"><path d="M-15 0h30l-3 15c-3 3-7 4-12 0-5 4-9 3-12 0z" fill="${c}"/><path d="M-15 0h30" stroke="#fff" stroke-width="3" opacity=".7"/><circle cx="-6" cy="-1" r="2.2" fill="#fff"/><circle cx="6" cy="-1" r="2.2" fill="#fff"/></g>`; });
      for (let i = 0; i < 3; i++) { const x = 40 + i * 140 + r() * 30, y = 470 + r() * 20; g += `<g opacity=".55" transform="translate(${x} ${y})"><rect x="-26" y="-30" width="52" height="58" rx="9" fill="${P.hills[0]}"/><circle cy="2" r="17" fill="${P.sky[0]}"/><circle cy="2" r="11" fill="${P.acc}" opacity=".7"/></g>`; }
      for (let i = 0; i < 14; i++) { const x = r() * 390, y = 220 + r() * 520, rr = 5 + r() * 13; g += `<g class="bub11" style="animation-delay:${(r() * 6).toFixed(1)}s"><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${rr.toFixed(1)}" fill="#fff" fill-opacity=".14" stroke="#fff" stroke-opacity=".7" stroke-width="1.6"/><circle cx="${(x - rr * .35).toFixed(0)}" cy="${(y - rr * .35).toFixed(0)}" r="${(rr * .22).toFixed(1)}" fill="#fff" opacity=".8"/></g>`; }
    } else if (z === 1) { // forêt de poils géants, champignons
      for (let i = 0; i < 16; i++) { const x = r() * 400 - 5, h = 140 + r() * 200, b = 600 + r() * 60, c = i % 2 ? P.hills[1] : P.hills[2], k = (r() - 0.5) * 80; g += `<path d="M${x.toFixed(0)} ${b} q ${(k / 2).toFixed(0)} ${(-h / 2).toFixed(0)} ${k.toFixed(0)} ${(-h).toFixed(0)}" stroke="${c}" stroke-width="${(5 + r() * 6).toFixed(1)}" stroke-linecap="round" fill="none" opacity=".85"/>`; }
      for (let i = 0; i < 4; i++) { const x = 30 + i * 105 + r() * 30, y = 640 + r() * 30, s = .7 + r() * .6; g += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${s.toFixed(2)})"><rect x="-6" y="-16" width="12" height="20" rx="5" fill="#fff4e0"/><path d="M-22 -14 q22 -26 44 0z" fill="${['#ff7b8f', '#ffb347', '#d68bff', '#ff7b8f'][i]}"/><circle cx="-8" cy="-20" r="3" fill="#fff"/><circle cx="7" cy="-23" r="2.4" fill="#fff"/></g>`; }
      for (let i = 0; i < 10; i++) g += `<circle class="fly11" style="animation-delay:${(r() * 5).toFixed(1)}s" cx="${(r() * 390).toFixed(0)}" cy="${(300 + r() * 300).toFixed(0)}" r="2.4" fill="${P.acc}"/>`;
    } else if (z === 2) { // grottes : stalactites roses, cristaux
      for (let i = 0; i < 9; i++) { const x = i * 46 + r() * 20, h = 60 + r() * 120; g += `<path d="M${x.toFixed(0)} -10 l ${(14 + r() * 10).toFixed(0)} 0 l ${(-7 - r() * 4).toFixed(0)} ${h.toFixed(0)} z" fill="${i % 2 ? P.hills[0] : P.hills[1]}" opacity=".9"/>`; }
      for (let i = 0; i < 6; i++) { const x = 20 + i * 70 + r() * 20, y = 620 + r() * 40, s = .6 + r() * .7; g += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${s.toFixed(2)})"><path d="M0 0 l8 -34 l8 34z" fill="${P.acc}"/><path d="M8 -34 l8 34 h-8z" fill="#fff" opacity=".45"/><path d="M-12 0 l6 -20 l6 20z" fill="${P.hills[0]}"/></g>`; }
      for (let i = 0; i < 12; i++) g += `<circle class="bub11" style="animation-delay:${(r() * 6).toFixed(1)}s" cx="${(r() * 390).toFixed(0)}" cy="${(260 + r() * 400).toFixed(0)}" r="${(2 + r() * 3).toFixed(1)}" fill="#fff" opacity=".6"/>`;
    } else if (z === 3) { // volcan : cône, lave, braises
      g += `<path d="M120 470 L170 300 Q195 286 220 300 L270 470 Z" fill="${P.hills[1]}"/><path d="M170 300 Q195 286 220 300 L212 322 Q195 312 178 322 Z" fill="#ffd25a"/><path d="M190 318 q-8 60 -30 150 M200 318 q12 60 34 150" stroke="#ffb347" stroke-width="6" stroke-linecap="round" fill="none" opacity=".85"/>`;
      g += `<ellipse cx="195" cy="275" rx="70" ry="30" fill="#fff3c4" opacity=".35" class="smoke11"/>`;
      for (let i = 0; i < 18; i++) g += `<circle class="ember11" style="animation-delay:${(r() * 5).toFixed(1)}s" cx="${(r() * 390).toFixed(0)}" cy="${(380 + r() * 420).toFixed(0)}" r="${(1.6 + r() * 2.4).toFixed(1)}" fill="${r() > .5 ? '#ffe066' : '#ff9a3c'}"/>`;
    } else { // cosmos : planètes jumelles, étoiles, nébuleuse
      g += `<ellipse cx="110" cy="250" rx="160" ry="70" fill="#ff9ae0" opacity=".25"/><ellipse cx="300" cy="320" rx="140" ry="60" fill="#8ee3ff" opacity=".2"/>`;
      g += `<g transform="translate(110 200)"><circle r="44" fill="#ffc0e6"/><path d="M-44 0 a44 44 0 0 0 88 0" fill="#f294cf"/><ellipse rx="70" ry="13" fill="none" stroke="#fff" stroke-width="4" opacity=".75" transform="rotate(-14)"/><circle cx="-14" cy="-16" r="9" fill="#fff" opacity=".4"/></g>`;
      g += `<g transform="translate(290 260)"><circle r="34" fill="#b9e6ff"/><path d="M-34 0 a34 34 0 0 0 68 0" fill="#8cc8f0"/><circle cx="-10" cy="-12" r="7" fill="#fff" opacity=".45"/></g>`;
      for (let i = 0; i < 40; i++) { const x = r() * 390, y = r() * 560, s = r(); g += s > .85 ? `<path class="tw11" style="animation-delay:${(r() * 4).toFixed(1)}s" d="M${x.toFixed(0)} ${(y - 5).toFixed(0)}l1.4 3.6 3.6 1.4-3.6 1.4-1.4 3.6-1.4-3.6-3.6-1.4 3.6-1.4z" fill="#fff"/>` : `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(0.8 + s * 1.4).toFixed(1)}" fill="#fff" opacity="${(0.5 + s * 0.5).toFixed(2)}"/>`; }
    }
    return g;
  }

  // menus : seulement quelques particules légères (le relief et les couleurs gardent l'identité de la zone)
  function menuParticles(z, P) {
    const r = rng(11 + z * 5); let g = '';
    for (let i = 0; i < 10; i++) { const x = r() * 390, y = 120 + r() * 600, rr = 3 + r() * 7; g += z === 4 ? `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(rr / 4).toFixed(1)}" fill="#fff" opacity=".8"/>` : z === 3 ? `<circle class="ember11" style="animation-delay:${(r() * 5).toFixed(1)}s" cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(rr / 3).toFixed(1)}" fill="#ffe066"/>` : `<circle class="bub11" style="animation-delay:${(r() * 6).toFixed(1)}s" cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${rr.toFixed(1)}" fill="#fff" fill-opacity=".12" stroke="#fff" stroke-opacity=".5" stroke-width="1.4"/>`; }
    return g;
  }
  G.zoneBG = function (z, mode = 'menu') {
    z = ((z | 0) % 5 + 5) % 5; const u = 'zb' + z + mode;
    // menus : version plus soutenue (ton moyen) pour que les textes blancs restent lisibles
    const P = mode === 'menu' ? { sky: [mix(Z[z].sky[1], Z[z].hills[1], .55), Z[z].hills[1], Z[z].hills[2]], hills: [mix(Z[z].hills[1], '#ffffff', .15), Z[z].hills[2], mix(Z[z].hills[2], '#000000', .18)], ground: mix(Z[z].ground, '#000000', .15), acc: Z[z].acc, sun: Z[z].sun } : Z[z];
    const battle = mode === 'battle';
    const horizon = battle ? 520 : mode === 'lobby' ? 560 : 640;
    const ground = battle
      ? `<path d="M-20 ${horizon + 40} Q195 ${horizon - 10} 410 ${horizon + 40} V900 H-20Z" fill="${P.ground}"/><ellipse cx="195" cy="${horizon + 150}" rx="230" ry="70" fill="#fff" opacity=".08"/><path d="M-20 ${horizon + 40} Q195 ${horizon - 10} 410 ${horizon + 40}" stroke="#fff" stroke-opacity=".25" stroke-width="3" fill="none"/>`
      : `<path d="M-20 ${horizon + 50} Q195 ${horizon + 20} 410 ${horizon + 50} V900 H-20Z" fill="${P.ground}" opacity=".9"/>`;
    return `<div class="biome-bg zbg11 z${z} m-${mode}${battle ? ' bt9-bg' : ''}"><svg viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><linearGradient id="${u}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.sky[0]}"/><stop offset=".55" stop-color="${P.sky[1]}"/><stop offset="1" stop-color="${P.sky[2]}"/></linearGradient>
        <radialGradient id="${u}g" cx=".72" cy=".16" r=".45"><stop offset="0" stop-color="${P.sun}" stop-opacity=".95"/><stop offset="1" stop-color="${P.sun}" stop-opacity="0"/></radialGradient>
        <linearGradient id="${u}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
      <rect width="390" height="844" fill="url(#${u}s)"/><rect width="390" height="844" fill="url(#${u}g)"/>
      <path d="${ridge(z * 7 + 1, horizon - 170, 120, 6, z === 2 || z === 3)}" fill="${P.hills[0]}" opacity=".75"/>
      <path d="${ridge(z * 7 + 1, horizon - 170, 120, 6, z === 2 || z === 3)}" fill="url(#${u}h)"/>
      ${mode === 'menu' ? menuParticles(z, P) : props(z, P, mode, u)}
      <path d="${ridge(z * 7 + 2, horizon - 70, 90, 5, z === 3)}" fill="${P.hills[1]}"/>
      <path d="${ridge(z * 7 + 3, horizon + 10, 60, 4, false)}" fill="${P.hills[2]}"/>
      ${ground}</svg></div>`;
  };
  // tous les écrans utilisent les décors de zone
  G.biomeBG = (bi) => G.zoneBG(bi, 'menu');
  G.battleBG = (bi) => G.zoneBG(bi, 'battle');

  /* ================== BARRE DE NAVIGATION : vraie icône de boutique ================== */
  const _nav = G.navHTML;
  G.navHTML = function (active) { return _nav.apply(this, arguments).replace(/(data-nav="shop"><span class="nv-ico">)<x-i class=ic-home><\/x-i>/, '$1<x-i class=ic-shop></x-i>'); };


  /* ================== GESTES : glisser pour changer d'onglet ou de page ================== */
  // Onglets connus (dans l'ordre d'affichage). Si l'écran a des onglets, le glissement les fait défiler ;
  // au bout des onglets (ou sans onglets), il passe à la page voisine de la barre de navigation.
  const TABS = ['.bagtab10', '.tr-tabs', '.t7-tabs', '.ht-tabs', '.dx-tabs', '.bp-tabs', '.trk-tabs', '.sh11-tabs'];
  const NAV_ORDER = ['hatch', 'pets', 'home', 'shop', 'bag'];
  const curScreen = () => [...document.querySelectorAll('#screen > .screen:not(.leaving)')].pop();
  G.swipeTarget = function (dir) {   // dir : +1 = suivant (glisser vers la gauche), -1 = précédent
    const scr = curScreen(); if (!scr) return null;
    if (scr.classList.contains('battle-screen') || document.querySelector('.modal-wrap, .dlg-wrap, .evo9-anim, .itl11')) return null;
    for (const sel of TABS) {
      const bar = scr.querySelector(sel); if (!bar || !bar.offsetParent) continue;
      const bs = [...bar.querySelectorAll(':scope > button')]; const i = bs.findIndex(b => b.classList.contains('on'));
      if (i < 0) continue; const nb = bs[i + dir]; if (nb) return { kind: 'tab', el: nb };
      break;
    }
    const on = scr.querySelector('.v3nav .nv.on'); if (!on) return null;
    const k = NAV_ORDER.indexOf(on.dataset.nav); const nk = NAV_ORDER[k + dir]; if (k < 0 || !nk) return null;
    return { kind: 'nav', el: scr.querySelector(`.v3nav [data-nav="${nk}"]`) };
  };
  G.swipe = function (dir) {
    const t = G.swipeTarget(dir); if (!t || !t.el) return false;
    G._swipeDir = dir; G.sfx && G.sfx('swipe');
    t.el.click(); setTimeout(() => { G._swipeDir = 0; }, 400);
    return true;
  };
  // animation d'entrée dans le sens du geste
  const _pg = G.page;
  G.page = function () {
    const el = _pg.apply(this, arguments);
    if (el && G._swipeDir) { el.classList.remove('enter-fade', 'enter-slideL', 'enter-slideR'); el.classList.add(G._swipeDir > 0 ? 'enter-slideL' : 'enter-slideR'); }
    return el;
  };
  // ne pas voler les gestes des zones qui défilent horizontalement, des curseurs, des champs
  const blocked = (t) => {
    for (let e = t; e && e !== document.body; e = e.parentElement) {
      if (e.matches && e.matches('input, textarea, select, [data-noswipe], .battle-screen, .modal-wrap')) return true;
      const cs = getComputedStyle(e); if ((cs.overflowX === 'auto' || cs.overflowX === 'scroll') && e.scrollWidth > e.clientWidth + 4) return true;
    }
    return false;
  };
  let st = null, swallow = false;
  const down = (x, y, t, id) => { st = blocked(t) ? null : { x, y, t: Date.now(), id, moved: false, scr: curScreen() }; };
  const move = (x, y) => {
    if (!st) return; const dx = x - st.x, dy = y - st.y;
    if (!st.moved && Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.4) st.moved = true;
    if (!st.moved && Math.abs(dy) > 14) { st = null; return; }   // défilement vertical : on laisse faire
    if (st.moved && st.scr && G.swipeTarget(dx < 0 ? 1 : -1)) { st.scr.style.transform = `translateX(${(dx * 0.22).toFixed(1)}px)`; st.scr.style.transition = 'none'; }
  };
  const up = (x, y) => {
    if (!st) return; const s = st; st = null;
    if (s.scr) { s.scr.style.transition = 'transform .2s ease-out'; s.scr.style.transform = ''; }
    const dx = x - s.x, dy = y - s.y, dt = Date.now() - s.t;
    if (!s.moved || Math.abs(dx) < 55 || Math.abs(dx) < Math.abs(dy) * 1.4 || dt > 900) return;
    if (G.swipe(dx < 0 ? 1 : -1)) { swallow = true; setTimeout(() => { swallow = false; }, 350); }
  };
  document.addEventListener('touchstart', (e) => { if (e.touches.length === 1) down(e.touches[0].clientX, e.touches[0].clientY, e.target); }, { passive: true });
  document.addEventListener('touchmove', (e) => { if (st && e.touches.length === 1) move(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
  document.addEventListener('touchend', (e) => { const t = e.changedTouches[0]; if (t) up(t.clientX, t.clientY); }, { passive: true });
  // ordinateur : glisser à la souris, flèches du clavier
  let mouse = false;
  document.addEventListener('mousedown', (e) => { if (e.button === 0 && !('ontouchstart' in window && e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents)) { mouse = true; down(e.clientX, e.clientY, e.target); } });
  document.addEventListener('mousemove', (e) => { if (mouse) move(e.clientX, e.clientY); });
  document.addEventListener('mouseup', (e) => { if (mouse) { mouse = false; up(e.clientX, e.clientY); } });
  document.addEventListener('click', (e) => { if (swallow) { e.stopPropagation(); e.preventDefault(); swallow = false; } }, true);
  document.addEventListener('keydown', (e) => {
    if (e.target && e.target.matches && e.target.matches('input, textarea, select')) return;
    if (e.key === 'ArrowRight') G.swipe(1); else if (e.key === 'ArrowLeft') G.swipe(-1);
  });

  /* ================== LOBBY : décor de la zone de l'étage ================== */
  const _home = G.home;
  G.home = function () {
    _home.apply(this, arguments);
    const el = G.$cur('.home3'); if (!el) return;
    const bg = el.querySelector('.biome-bg'); if (bg) bg.outerHTML = G.zoneBG(G.curZone(), 'lobby');
  };
  G.hub = G.home;

  /* ================== MENUS : décor clair de la zone en fond ================== */
  const _page = G.page;
  G.page = function (cls, inner, nav) {
    const el = _page.apply(this, arguments);
    if (el && !el.querySelector(':scope > .biome-bg') && !/\b(home3)\b/.test(cls)) el.insertAdjacentHTML('afterbegin', G.zoneBG(G.curZone(), 'menu'));
    if (el) el.classList.add('lit11');
    return el;
  };
})(window.G);

/* ================== V11 : ÉVOLUTION — mise en scène complète ================== */
(function (G) {
  'use strict';
  const esc = (s) => G.esc(s);
  const RM = () => document.documentElement.classList.contains('reduce-motion');
  const W = (ms) => new Promise(r => setTimeout(r, RM() ? Math.min(ms, 120) : ms));
  G.evoAnim = async function (sid, from, to, before, after) {
    const e = G.S.coll[sid], sp = G.SPECIES[sid], names = G.formNames(sid), T = G.TYPES[sp.t] || { col: '#ffd23f' };
    const big = to >= 5, ult = to >= 6, col = T.col, E13 = (G.EVO13 && G.EVO13[sid]) || [null, ['#fff', col, '#ffd23f'], 'star', 'grow'];
    const title = ult ? 'FORME ABSOLUE' : big ? 'FORME CÉLESTE' : 'ÉVOLUTION';
    const spr = (st, cls) => `<div class="ev11-spr ${cls}">${G.speciesSVG(sid, st, { shiny: e.shiny })}</div>`;
    const m = G.h(`<div class="modal-wrap ev11 ev13-${E13[3]} ${big ? 'big' : ''} ${ult ? 'ult' : ''}" style="--ec:${col}">
      <div class="ev11-bg"></div><div class="ev11-rays"></div><div class="ev11-pillar"></div>
      <div class="ev11-banner"><span>${title}</span></div>
      <div class="ev11-stage"><div class="ev11-ped"></div>${spr(from, 'o11')}${spr(to, 'n11')}<div class="ev11-ring"></div><div class="ev11-ring r2"></div><div class="ev11-ring r3"></div></div>
      <div class="ev11-name"><small>FORME ${to + 1}/${G.EVO_MAX}</small><b>${esc(names[to])}</b>${G.EVO13 && G.EVO13[sid] ? `<span class="ev12-line">${G.EVO13[sid][0]}</span>` : ''}<em>${esc(names[from])} <i>›</i> ${esc(names[to])}</em></div>
      <div class="ev11-stats">${[['hp', 'heart', 'PV'], ['atk', 'bolt', 'ATQ'], ['def', 'shield', 'DÉF'], ['spd', 'fast', 'VIT']].map(([k, ic, n], i) => `<div style="--i:${i}"><span>${G.icon(ic)}</span><small>${n}</small><b>${G.fmt(before[k])} <i>›</i> <em>${G.fmt(after[k])}</em></b></div>`).join('')}</div>
      <button class="v3btn teal big ev11-ok">SUPER !</button><p class="ev11-skip">Touche pour accélérer</p></div>`);
    G.$('#modals').appendChild(m);
    let skip = false; m.addEventListener('click', (ev) => { if (!ev.target.closest('.ev11-ok')) skip = true; });
    const wait = (ms) => skip ? Promise.resolve() : W(ms);
    if (G.music && G.music.play) G.music.play('evolve');
    G.sfx('evolve');
    m.classList.add('s1'); await wait(1100);                       // 1. le Zob se concentre, l'énergie converge
    m.classList.add('s2');                                          // 2. métamorphose : silhouettes qui alternent de plus en plus vite
    const old = m.querySelector('.ev11-spr.o11'), nw = m.querySelector('.ev11-spr.n11');
    const swaps = big ? 9 : 7;
    for (let i = 0; i < swaps && !skip; i++) { const on = i % 2 === 0; old.classList.toggle('hide', on); nw.classList.toggle('show', on); G.sfx('tick'); await W(Math.max(70, 360 - i * 38)); }
    old.classList.add('hide'); nw.classList.add('show');
    m.classList.add('s3'); G.flash('#ffffff'); G.shake && G.shake(true);  // 3. explosion de lumière
    if (G.fx && G.fx.burst) { G.fx.burst(innerWidth / 2, innerHeight * 0.4, { color: E13[1], n: big ? 110 : 70, shape: E13[2], speed: big ? 13 : 10 }); }
    G.sfx('rare'); await wait(500);
    m.classList.add('s4'); G.fx.confetti(big ? 160 : 90);            // 4. révélation de la nouvelle forme
    if (ult && G.fx.burst) { await wait(500); G.flash(col); G.fx.burst(innerWidth / 2, innerHeight * 0.4, { color: E13[1].concat(col), n: 90, shape: E13[2], speed: 15 }); }
    await wait(big ? 1100 : 750);
    m.classList.add('s5');                                          // 5. nouvelles statistiques
    await new Promise(res => { m.querySelector('.ev11-ok').onclick = res; });
    if (G.music && G.music.play) G.music.play('lobby');
    m.classList.add('out'); await W(200); m.remove();
  };
})(window.G);

/* ================== V11 : OBJETS — plus de personnalité selon la rareté ================== */
(function (G) {
  'use strict';
  let AID = 0;
  const RC = { C: ['#eef2f8', '#a9b4c8'], R: ['#cdeeff', '#3b9cf0'], E: ['#f3dcff', '#a24ff0'], L: ['#fff3c0', '#ffa41f'], M: ['#ffd6e4', '#ff4f86'] };
  const wing = (sd) => `<g transform="translate(${50 + sd * 16} 46) scale(${sd * 0.66} 0.72)"><path d="M0 0 C 14 -22 34 -26 44 -18 C 38 -14 40 -8 34 -6 C 38 -2 36 4 28 4 C 30 8 24 12 16 10 C 10 12 4 8 0 4 Z" fill="#fff" stroke="#d9c8a0" stroke-width="2" stroke-linejoin="round"/><path d="M8 -2 C 18 -10 28 -12 36 -12 M10 3 C 18 -2 24 -2 30 -2" stroke="#e8dcc0" stroke-width="1.6" fill="none"/></g>`;
  const fly = `<g class="fly11i"><path d="M78 18 q 6 -6 10 0 q -6 3 -10 0" fill="#d8f0ff" stroke="#5a6a8a" stroke-width="1"/><path d="M78 18 q -4 -7 -9 -2 q 4 4 9 2" fill="#d8f0ff" stroke="#5a6a8a" stroke-width="1"/><ellipse cx="79" cy="21" rx="4" ry="3" fill="#3a3a4a"/><circle cx="82" cy="20" r="1.2" fill="#ff5050"/><path d="M66 30 q 4 -4 8 -2 q -3 4 -1 6" stroke="#8a94a8" stroke-width="1.2" fill="none" stroke-dasharray="2 2"/></g>`;
  const sticker = `<g transform="translate(20 76) rotate(-14)"><circle r="11" fill="#ff5f9e" stroke="#fff" stroke-width="2.4"/><text y="3.5" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="8.5" fill="#fff">TOP</text></g><path d="M30 26 l 40 40" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".35"/>`;
  const gems = `<g class="spin10" style="transform-origin:50px 50px">${[0, 120, 240].map((a, i) => { const r = a * Math.PI / 180, x = 50 + Math.cos(r) * 40, y = 50 + Math.sin(r) * 40; return `<path d="M${x} ${y - 6} l 5 6 -5 6 -5 -6z" fill="${['#ff8fe0', '#8fdcff', '#c48bff'][i]}" stroke="#fff" stroke-width="1.6"/>`; }).join('')}</g>`;
  const eyes = `<g class="eyes11i"><circle cx="40" cy="48" r="8.5" fill="#fff" stroke="#3b2466" stroke-width="2.4"/><circle cx="60" cy="48" r="8.5" fill="#fff" stroke="#3b2466" stroke-width="2.4"/><circle class="pp11" cx="42" cy="50" r="3.8" fill="#1a1030"/><circle class="pp11" cx="62" cy="50" r="3.8" fill="#1a1030"/><path d="M42 62 q 8 6 16 0" stroke="#3b2466" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>`;
  const crown = `<path d="M38 12 l 4 -8 l 4 6 l 4 -9 l 4 9 l 4 -6 l 4 8 z" fill="#ffd23f" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>`;
  G.itemArt = function (id) {
    const I = G.ITEMS[id]; if (!I) return '';
    const raw = G.itemSVG(id); if (!raw) return I.ico || '';
    const r = I.r || 'C', [c1, c2] = RC[r] || RC.C, u = 'ia11' + (++AID);
    const vb = (raw.match(/viewBox="([^"]+)"/) || [0, '0 0 100 100'])[1];
    const inner = raw.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '').replace(/#23153f/g, '#3b2466');
    let back = `<circle cx="50" cy="50" r="42" fill="url(#${u}g)"/>`, front = '';
    if (r === 'C') front += fly;
    if (r === 'R') front += sticker;
    if (r === 'E') { back += `<path d="M50 8 L 87 29 V 71 L 50 92 L 13 71 V 29 Z" fill="none" stroke="${c2}" stroke-width="3" opacity=".65"/>`; front += gems; }
    if (r === 'L' || r === 'M') back = `<g class="spin10" style="transform-origin:50px 50px">${Array.from({ length: 12 }, (_, i) => { const a = (i * 30) * Math.PI / 180, b = (i * 30 + 10) * Math.PI / 180; return `<path d="M50 50 L ${50 + 52 * Math.cos(a)} ${50 + 52 * Math.sin(a)} L ${50 + 52 * Math.cos(b)} ${50 + 52 * Math.sin(b)} Z" fill="${r === 'M' ? `hsl(${i * 30},95%,72%)` : '#ffe27a'}" opacity=".45"/>`; }).join('')}</g>` + back;
    if (r === 'L') back += wing(-1) + wing(1);
    if (r === 'M') { back += wing(-1) + wing(1); front += eyes + crown; }
    if (r !== 'C') front += [[16, 22], [86, 30], [82, 84], [18, 80]].slice(0, r === 'R' ? 2 : 4).map(([x, y], i) => `<path class="tw10" style="animation-delay:${i * .4}s" d="M${x} ${y - 5}l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z" fill="#fff"/>`).join('');
    return `<svg class="iart10 iart11 r-${r}" viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="${u}g"><stop offset="0" stop-color="${c1}"/><stop offset=".7" stop-color="${c1}" stop-opacity=".6"/><stop offset="1" stop-color="${c2}" stop-opacity="0"/></radialGradient></defs>${back}<svg x="12" y="10" width="76" height="76" viewBox="${vb}">${inner}</svg>${front}</svg>`;
  };
  for (const k in G.ITEMS) { const a = G.itemArt(k); if (a) G.ITEMS[k].ico = a; }
})(window.G);
