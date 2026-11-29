/* =========================================================
   CHIBRE QUEST — Primitives d'interface : écrans, modales, dialogues
   ========================================================= */
(function (G) {
  'use strict';

  /* ---------- Changement d'écran avec transition ---------- */
  G.setScreen = function (el, kind = 'fade') {
    const root = G.$('#screen');
    const old = Array.from(root.children);
    G.$$('.modal-wrap').forEach(m => { if (!m.classList.contains('persist')) m.remove(); });
    if (kind === 'wipe') { const w = G.$('#wipe'); w.classList.remove('on'); void w.offsetWidth; w.classList.add('on'); }
    old.forEach(o => {
      o.classList.add('leaving');
      o.removeAttribute('id'); o.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'));
      setTimeout(() => o.remove(), 320);
    });
    el.classList.add('enter-' + kind);
    root.appendChild(el);
    root.scrollTop = 0;
    return el;
  };

  /* ---------- Modale générique à choix ---------- */
  G.choose = function (title, html, buttons, setup, opt = {}) {
    return new Promise(resolve => {
      const m = G.h(`<div class="modal-wrap ${opt.cls || ''}"><div class="modal">
        ${title ? `<div class="modal-h">${title}</div>` : ''}
        <div class="modal-b">${html}</div>
        ${buttons && buttons.length ? `<div class="modal-f ${buttons.length > 2 ? 'col' : ''}">${buttons.map((b, i) => `<button class="btn ${i === 0 ? 'primary' : ''}" data-i="${i}">${b}</button>`).join('')}</div>` : ''}
      </div></div>`);
      G.$('#modals').appendChild(m);
      let closed = false;
      const close = (v) => { if (closed) return; closed = true; m.classList.add('out'); setTimeout(() => m.remove(), 220); resolve(v); };
      G.$$('.modal-f .btn', m).forEach(b => b.onclick = () => { G.sfx('click'); close(+b.dataset.i); });
      if (opt.dismiss) m.addEventListener('click', (e) => { if (e.target === m) close(-1); });
      if (setup) setup(G.$('.modal-b', m), close, m);
    });
  };
  G.alert = (title, html, btn = 'OK') => G.choose(title, html, [btn]);

  /* ---------- Dialogue de personnage ---------- */
  G.dialog = function (sid, name, text, boss) {
    return new Promise(resolve => {
      const lk = G.lookFor(sid, 0, false, boss);
      const d = G.h(`<div class="modal-wrap dlg-wrap"><div class="dlg ${boss ? 'boss' : ''}">
        <div class="dlg-por">${G.creatureSVG(lk, { boss })}</div>
        <div class="dlg-box"><div class="dlg-name">${G.esc(name)}</div><div class="dlg-text"></div><div class="dlg-next">►</div></div>
      </div></div>`);
      G.$('#modals').appendChild(d);
      const tx = G.$('.dlg-text', d);
      let i = 0, full = false;
      const plain = String(text).replace(/<[^>]+>/g, '');
      const iv = setInterval(() => { i += 2; tx.textContent = plain.slice(0, i); if (i >= plain.length) { clearInterval(iv); tx.innerHTML = text; full = true; } }, 18);
      d.onclick = () => {
        if (!full) { clearInterval(iv); tx.innerHTML = text; full = true; return; }
        G.sfx('click'); d.classList.add('out'); setTimeout(() => d.remove(), 220); resolve();
      };
    });
  };

  /* ---------- Révélation de créature ---------- */
  G.revealCreature = function (sid, res, title = 'Nouvelle créature !') {
    const sp = G.SPECIES[sid], R = G.RARITY[sp.r], e = res.entry || G.S.coll[sid];
    if (G.RARITY[sp.r].ord >= 2) G.sfx('rare'); else G.sfx('level');
    if (G.RARITY[sp.r].ord >= 3) G.fx.confetti(90);
    return G.choose('', `<div class="reveal r-${sp.r}">
      <div class="rv-title">${title}</div>
      <div class="rv-rays" style="--rc:${R.col}"></div>
      <div class="rv-spr">${G.speciesSVG(sid, e.stage, { shiny: e.shiny })}</div>
      <div class="rv-name" style="color:${R.col}">${e.shiny ? '<x-i class=ic-sparkle></x-i> ' : ''}${G.esc(G.formName(sid, e.stage))}</div>
      <div class="rv-tags"><span class="rtag" style="background:${R.col}">${R.n}</span> ${G.CLASSES[sp.c].ico} ${G.CLASSES[sp.c].n} · ${G.TYPES[sp.t].ico} ${G.TYPES[sp.t].n}</div>
      <div class="rv-info">${res.isNew ? '<span class="newtag">NOUVEAU !</span>' : res.wish ? '<x-i class=ic-wish></x-i> Doublon : +1 Vœu (sert à l\'ascension)' : res.star ? `<x-i class=ic-star></x-i> Étoile +1 (${e.stars}/5)` : '<x-i class=ic-poil></x-i> +15 Poils d\'Or (déjà 5 étoiles)'}</div>
      <div class="rv-desc">${G.esc(sp.d)}</div>
    </div>`, ['Génial !'], null, { cls: 'reveal-wrap' });
  };

  /* ---------- En-tête avec monnaies ---------- */
  G.topbar = function (title, back = true, extra = '') {
    return `<div class="topbar">
      <div class="tb-left">${back ? '<button class="btn-icon" data-back>←</button>' : ''}<div class="tb-title">${title}</div></div>
      <div class="tb-right">${extra}<div class="pill gems" title="Gemmes"><x-i class=ic-gem></x-i> <span data-cur="gems">${G.fmt(G.S.gems)}</span></div><div class="pill poils" title="Poils d'Or"><x-i class=ic-poil></x-i> <span data-cur="poils">${G.fmt(G.S.poils)}</span></div></div>
    </div>`;
  };
  G.bindBack = function (el, fn) { G.$$('[data-back]', el).forEach(b => b.onclick = () => { G.sfx('click'); (fn || G.hub)(); }); };
  G.updateCur = function () {
    G.$$('[data-cur="gems"]').forEach(e => e.textContent = G.fmt(G.S.gems));
    G.$$('[data-cur="poils"]').forEach(e => e.textContent = G.fmt(G.S.poils));
  };

  /* ---------- Carte créature (grilles) ---------- */
  G.cardHTML = function (sid, opt = {}) {
    const sp = G.SPECIES[sid], e = G.S.coll[sid], R = G.RARITY[sp.r];
    if (!e) {
      const seen = Object.keys(G.S.dex.seen).some(k => k.startsWith(sid + '_'));
      return `<div class="ccard locked r-${sp.r}" data-sid="${sid}"><div class="cc-spr">${G.speciesSVG(sid, 0, { silhouette: !seen })}</div><div class="cc-name">${seen ? G.esc(sp.n) : '???'}</div><div class="cc-sub">${sp.secret ? '<x-i class=ic-lock></x-i> Secret' : seen ? 'Vu' : 'Inconnu'}</div></div>`;
    }
    const perk = G.pendingPerk(sid) >= 0, evo = G.canEvolve(sid);
    return `<div class="ccard r-${sp.r} ${opt.sel ? 'sel' : ''} ${e.shiny ? 'shiny' : ''}" data-sid="${sid}">
      ${perk || evo ? `<span class="cc-badge">${evo ? '<x-i class=ic-sparkle></x-i>' : '<x-i class=ic-star></x-i>'}</span>` : ''}
      ${opt.order ? `<span class="cc-order">${opt.order}</span>` : ''}
      <div class="cc-spr">${G.speciesSVG(sid, e.stage, { shiny: e.shiny })}</div>
      <div class="cc-name">${G.esc(G.formName(sid, e.stage))}</div>
      <div class="cc-sub"><span>${G.CLASSES[sp.c].ico}</span><span>${G.TYPES[sp.t].ico}</span><span class="cc-lvl">Niv.${e.lvl}</span></div>
      <div class="cc-stars">${'★'.repeat(e.stars)}<i>${'★'.repeat(5 - e.stars)}</i></div>
      <div class="cc-rar" style="background:${R.col}"></div>
    </div>`;
  };
})(window.G);
