/* =========================================================
   SLIPLAND V10 — Interface : illustrations (objets, Bulbiz, Goutte), inventaire, barres, invocation, révélation
   ========================================================= */
(function (G) {
  'use strict';
  const esc = (s) => G.esc(s);
  let AID = 0;
  const SVG = (inner) => `<svg class="art" viewBox="0 0 64 64" aria-hidden="true">${inner}</svg>`;

  /* ================== GOUTTE DE SPERME (XP) ================== */
  G.ART.jus = () => { const u = 'gt' + (++AID); return SVG(`<defs><radialGradient id="${u}a" cx=".38" cy=".3" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#f6f1e2"/><stop offset="1" stop-color="#cfc6ad"/></radialGradient></defs>
    <ellipse cx="32" cy="59" rx="15" ry="3.5" fill="rgba(0,0,0,.25)"/>
    <path d="M32 4c9 12 19 22 19 33a19 19 0 01-38 0C13 26 23 16 32 4z" fill="url(#${u}a)" stroke="#5d4f3a" stroke-width="2.4"/>
    <path d="M22 33c1-6 4-11 8-15" stroke="#fff" stroke-width="3.4" stroke-linecap="round" fill="none"/>
    <text x="32" y="47" text-anchor="middle" font-family="Lilita One, sans-serif" font-size="14" fill="#ff4fa8" stroke="#7a1e52" stroke-width=".6">XP</text>
    <path d="M51 10l1.4 3 3 1.4-3 1.4L51 19l-1.4-3-3-1.4 3-1.4z" fill="#fff"/>`); };

  /* ================== BULBIZ ULTIME ================== */
  G.ART.bulbiz4 = () => { const u = 'b4' + (++AID); return SVG(`<defs><radialGradient id="${u}b" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#ffe9ff"/><stop offset=".5" stop-color="#c46bff"/><stop offset="1" stop-color="#4b1a8a"/></radialGradient><linearGradient id="${u}r" x1="0" x2="1"><stop offset="0" stop-color="#ff4d7a"/><stop offset=".33" stop-color="#ffd23f"/><stop offset=".66" stop-color="#4fffb0"/><stop offset="1" stop-color="#4fb0ff"/></linearGradient></defs>
    <circle cx="32" cy="36" r="27" fill="none" stroke="url(#${u}r)" stroke-width="3" opacity=".8" class="spin10"/>
    <ellipse cx="32" cy="60" rx="17" ry="3" fill="rgba(0,0,0,.28)"/>
    <path d="M32 18c12 0 20 9 20 20 0 11-8.6 19-20 19S12 49 12 38c0-11 8-20 20-20z" fill="url(#${u}b)" stroke="#2c0b52" stroke-width="2.4"/>
    <path d="M32 2l3 7 7.5.7-5.7 5 1.7 7.3L32 18.3 25.5 22l1.7-7.3-5.7-5L29 9z" fill="#fff3a0" stroke="#6a3a00" stroke-width="1.8" stroke-linejoin="round"/>
    <circle cx="32" cy="38" r="6" fill="#4fffe0" stroke="#2c0b52" stroke-width="2"/><circle cx="30" cy="36" r="2" fill="#fff"/>
    <path d="M20 31c2-5 6-8 10-9" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".7"/>`); };

  /* ================== OBJETS : illustration encadrée selon la rareté ================== */
  const RC = { C: ['#e9edf4', '#9aa6bd'], R: ['#c9ecff', '#2f8fe0'], E: ['#f1d6ff', '#9c3ce6'], L: ['#fff1b8', '#ff9f1a'], M: ['#ffd0de', '#ff4d7a'] };
  G.itemArt = function (id) {
    const I = G.ITEMS[id]; if (!I) return '';
    const raw = G.itemSVG(id); if (!raw) return I.ico || '';
    const r = I.r || 'C', [c1, c2] = RC[r] || RC.C, u = 'ia' + (++AID);
    const vb = (raw.match(/viewBox="([^"]+)"/) || [0, '0 0 100 100'])[1], inner = raw.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
    let deco = `<circle cx="50" cy="50" r="40" fill="url(#${u}g)"/>`;
    if (r === 'R' || r === 'E' || r === 'L' || r === 'M') deco += [[16, 20], [84, 26], [80, 82], [20, 78]].map(([x, y], i) => `<path class="tw10" style="animation-delay:${i * .4}s" d="M${x} ${y - 5}l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z" fill="#fff"/>`).join('');
    if (r === 'E') deco += `<path d="M50 12 L83 31 V69 L50 88 L17 69 V31 Z" fill="none" stroke="${c2}" stroke-width="2.5" opacity=".6"/>`;
    if (r === 'L' || r === 'M') deco = `<g class="spin10" style="transform-origin:50px 50px">${Array.from({ length: 12 }, (_, i) => `<path d="M50 50 L${50 + 50 * Math.cos((i * 30 - 5) * Math.PI / 180)} ${50 + 50 * Math.sin((i * 30 - 5) * Math.PI / 180)} L${50 + 50 * Math.cos((i * 30 + 5) * Math.PI / 180)} ${50 + 50 * Math.sin((i * 30 + 5) * Math.PI / 180)} Z" fill="${r === 'M' ? `hsl(${i * 30},90%,70%)` : c1}" opacity=".35"/>`).join('')}</g>` + deco + `<circle cx="50" cy="50" r="42" fill="none" stroke="${r === 'M' ? `url(#${u}p)` : c2}" stroke-width="3"/>`;
    return `<svg class="iart10 r-${r}" viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="${u}g"><stop offset="0" stop-color="${c1}" stop-opacity=".9"/><stop offset="1" stop-color="${c2}" stop-opacity="0"/></radialGradient><linearGradient id="${u}p" x1="0" x2="1"><stop offset="0" stop-color="#ff4d7a"/><stop offset=".5" stop-color="#ffd23f"/><stop offset="1" stop-color="#4fb0ff"/></linearGradient></defs>${deco}<svg x="12" y="10" width="76" height="76" viewBox="${vb}">${inner}</svg></svg>`;
  };
  for (const k in G.ITEMS) { const a = G.itemArt(k); if (a) G.ITEMS[k].ico = a; }

  /* ================== INVENTAIRE : onglets Objets / Ressources ================== */
  let bagTab = 'items';
  const _bag = G.bagGrid;
  G.bagGrid = function () {
    _bag();
    const el = document.querySelector('.bag3'); if (!el) return;
    const items = el.querySelector('.igrid'), res = el.querySelector('.bag-res');
    if (!items || !res || el.querySelector('.bagtab10')) return;
    const n = G.S.inv.length;
    items.insertAdjacentHTML('beforebegin', `<div class="bagtab10"><button data-bt="items" class="${bagTab === 'items' ? 'on' : ''}">OBJETS<em>${n}</em></button><button data-bt="res" class="${bagTab === 'res' ? 'on' : ''}">RESSOURCES</button></div>`);
    const apply = () => { items.style.display = bagTab === 'items' ? '' : 'none'; res.style.display = bagTab === 'res' ? '' : 'none'; G.$$('.bagtab10 button', el).forEach(b => { b.classList.toggle('on', b.dataset.bt === bagTab); b.disabled = b.dataset.bt === bagTab; }); };
    G.$$('.bagtab10 button', el).forEach(b => b.onclick = () => { bagTab = b.dataset.bt; G.sfx('click'); apply(); });
    apply();
  };

  /* ================== FICHE : barre d'expérience en forme de bite ================== */
  const _cre = G.creatureScreen;
  G.creatureScreen = function (sid, back) {
    _cre(sid, back);
    const el = document.querySelector('.cre3'); if (!el) return;
    const e = G.S.coll[sid], cap = G.lvlCap(e), need = G.xpNeed(e.lvl), p = e.lvl >= cap ? 1 : Math.min(1, (e.xp || 0) / need);
    const lc = G.$('.c3-left .lcap', el);
    if (lc && !G.$('.xp10', el)) lc.insertAdjacentHTML('afterend', `<div class="xp10 b10w"><div class="bite10"><i style="width:${p * 100}%"></i></div><small>${e.lvl >= cap ? 'MAX' : Math.floor(p * 100) + ' %'}</small></div>`);
  };

  /* ================== ENTRAÎNEMENT : la Goutte remplace la fiole ================== */
  const _tr = G.trainingScreen;
  G.trainingScreen = function (tab) { _tr(tab); const p = document.querySelector('.train7 .potion3'); if (p) p.outerHTML = `<div class="t10-drop">${G.ART.jus()}</div>`; };

  /* ================== RÉVÉLATION D'UN ZOB (invocation, intro) ================== */
  const STARS = { C: 1, R: 2, E: 3, L: 4, M: 5, S: 5 };
  G.revealCreature = function (sid, res, title = 'Nouveau Zob !') {
    const sp = G.SPECIES[sid], R = G.RARITY[sp.r], e = (res && res.entry) || G.S.coll[sid];
    if (R.ord >= 2) G.sfx('rare'); else G.sfx('level');
    if (R.ord >= 3) G.fx.confetti(110);
    const info = res && res.isNew ? '<span class="newtag">NOUVEAU !</span>' : res && res.wish ? `<span class="rv-dup">${G.icon('wish')} Doublon : +1 Vœu</span>` : '';
    return G.choose('', `<div class="rv10 r-${sp.r}" style="--rc:${R.col}"><div class="rv-title">${esc(title)}</div>
      <div class="rv-rays" style="--rc:${R.col}"></div>
      <div class="rv-card"><div class="rv-spr">${G.speciesSVG(sid, e.stage, { shiny: e.shiny, rar: sp.r })}</div>
        <div class="rv-stars">${'★'.repeat(STARS[sp.r] || 1)}</div><span class="rv-r">${R.n.toUpperCase()}</span>
        <div class="rv-n">${esc(G.formName(sid, e.stage))}</div>
        <div class="rv-meta">${G.TYPES[sp.t].ico} ${G.TYPES[sp.t].n} · ${G.CLASSES[sp.c].ico} ${G.CLASSES[sp.c].n}</div></div>
      <div class="rv-info">${info}</div></div>`, ['Génial !'], null, { cls: 'reveal-wrap' });
  };

  /* ================== INVOCATION : taux visibles, garantie en jauge ================== */
  const _h = G.hatchScreen;
  G.hatchScreen = function () {
    _h();
    const el = document.querySelector('.bab3'); if (!el) return;
    const sel = (G.$('.ht-tab.on', el) || {}).dataset; const k = (sel && sel.e) || 'mystere', E = G.EGGS[k];
    const col = { mystere: 'rgba(255,140,200,.4)', astral: 'rgba(110,170,255,.45)', cosmique: 'rgba(190,120,255,.5)' }[k];
    el.style.setProperty('--bab-c', col);
    const card = G.$('.ht-card', el), btn = G.$('#h1', el);
    if (card && btn && !card.querySelector('.odds10')) {
      btn.insertAdjacentHTML('beforebegin', `<div class="odds10">${Object.entries(E.rates).sort((a, b) => G.RARITY[b[0]].ord - G.RARITY[a[0]].ord).map(([r, v]) => `<span style="background:${G.RARITY[r].col}">${G.RARITY[r].n} ${v}%</span>`).join('')}</div>
        <div class="pity10 b10w"><div class="bite10"><i style="position:absolute;left:0;top:0;bottom:0;width:${Math.min(100, (G.S.eggPity[k] || 0) / E.pity * 100)}%;background:linear-gradient(180deg,#ffd76a,#ff9f1a)"></i></div><small>${G.RARITY[E.pityR].n} garanti : ${G.S.eggPity[k] || 0}/${E.pity}</small></div>`);
    }
  };
})(window.G);
