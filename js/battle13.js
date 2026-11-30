/* =========================================================
   SLIPLAND V13 — Nouvelle scène de combat
   Composition : 1) frise des tours en haut  2) scène en perspective (alliés à gauche, ennemis à droite,
   formation en profondeur, personnages grands)  3) commandes fixes en bas.
   La logique de combat (combat.js) est inchangée : ce module place, habille et anime.
   ========================================================= */
(function (G) {
  'use strict';
  const esc = (s) => G.esc(s);

  /* ---------- formations : [x %, y % (position des pieds), échelle] ; côté allié, l'ennemi est en miroir ---------- */
  const SLOTS = {
    1: [[28, 84, 1.18]],
    2: [[33, 88, 1.06], [15, 64, 0.94]],
    3: [[35, 92, 1.02], [13, 94, 1.0], [25, 52, 0.86]],
    4: [[36, 93, 1.0], [14, 95, 1.0], [30, 51, 0.84], [10, 53, 0.84]],
    5: [[36, 93, 0.94], [14, 95, 0.94], [30, 50, 0.8], [10, 52, 0.8], [22, 72, 0.84]],
  };
  const BOSS_SLOTS = [[70, 94, 1.7], [91, 52, 0.8], [92, 94, 0.84], [52, 50, 0.78]];
  function layoutSide(box, side) {
    if (!box) return;
    const units = [...box.querySelectorAll(':scope > .unit')];
    const boss = units.find(u => u.classList.contains('boss'));
    let slots;
    if (boss && side === 'B') { slots = units.map((u, i) => u === boss ? BOSS_SLOTS[0] : BOSS_SLOTS[1 + (units.filter(x => x !== boss).indexOf(u) % 3)]); }
    else { const n = Math.min(5, Math.max(1, units.length)); const S = SLOTS[n]; slots = units.map((u, i) => S[i % S.length]); if (side === 'B') slots = slots.map(([x, y, s]) => [100 - x, y, s]); }
    units.forEach((u, i) => {
      const [x, y, s] = slots[i];
      u.style.left = x + '%'; u.style.top = y + '%'; u.style.setProperty('--s', s); u.style.zIndex = String(Math.round(y));
      u.dataset.depth = y < 70 ? 'back' : 'front';
    });
  }
  G.layout13 = function (scr) {
    scr = scr || [...document.querySelectorAll('#screen > .battle-screen:not(.leaving)')].pop(); if (!scr) return;
    layoutSide(scr.querySelector('#sideA'), 'A'); layoutSide(scr.querySelector('#sideB'), 'B');
  };

  /* ---------- icônes de compétences : forme selon l'effet, couleur de l'élément, emblème propre à la compétence ---------- */
  const SKICO = {
    melee: '<path d="M14 40 L34 20 L40 26 L20 46 Z" fill="#fff"/><path d="M33 12 l8 2 2 8 -6 6 -10 -10z" fill="#fff"/><path d="M12 44 l6 6" stroke="#fff" stroke-width="5" stroke-linecap="round"/>',
    claw: '<path d="M14 44 C 20 30 26 20 38 12 M22 48 C 28 34 34 24 46 18 M30 50 C 34 40 40 32 50 28" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>',
    fist: '<rect x="16" y="22" width="26" height="20" rx="8" fill="#fff"/><path d="M20 22 v-6 M26 22 v-7 M32 22 v-7 M38 22 v-6" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M28 42 v8" stroke="#fff" stroke-width="6"/>',
    bolt: '<path d="M33 8 L16 34 H28 L23 54 L44 24 H32 Z" fill="#fff"/>',
    orb: '<circle cx="30" cy="30" r="12" fill="#fff"/><circle cx="30" cy="30" r="20" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="5 5"/>',
    burst: '<path d="M30 6 l5 14 14 -5 -8 13 13 8 -15 3 3 15 -12 -10 -12 10 3 -15 -15 -3 13 -8 -8 -13 14 5z" fill="#fff"/>',
    heal: '<path d="M30 48 C 12 36 10 24 18 18 C 24 14 30 18 30 22 C 30 18 36 14 42 18 C 50 24 48 36 30 48Z" fill="#fff"/><path d="M30 26 v12 M24 32 h12" stroke="var(--k)" stroke-width="4" stroke-linecap="round"/>',
    shield: '<path d="M30 8 L48 16 V30 C 48 42 38 50 30 54 C 22 50 12 42 12 30 V16 Z" fill="#fff"/><path d="M30 14 V48" stroke="var(--k)" stroke-width="3" opacity=".5"/>',
    buff: '<path d="M30 8 L46 28 H36 V50 H24 V28 H14 Z" fill="#fff"/>',
    debuff: '<path d="M30 52 L14 32 H24 V10 H36 V32 H46 Z" fill="#fff"/>',
    status: '<circle cx="30" cy="30" r="16" fill="none" stroke="#fff" stroke-width="5"/><path d="M22 22 l16 16 M38 22 l-16 16" stroke="#fff" stroke-width="5" stroke-linecap="round"/>',
    taunt: '<path d="M12 40 L30 10 L48 40 Z" fill="#fff"/><path d="M30 20 v12" stroke="var(--k)" stroke-width="5" stroke-linecap="round"/><circle cx="30" cy="36" r="2.6" fill="var(--k)"/>',
  };
  G.skillKind = function (sk, cls) {
    if (!sk) return 'melee';
    if (sk.heal) return 'heal';
    if (sk.sh && !sk.p) return 'shield';
    if (sk.t === 'ae' || sk.t === 'r') return 'burst';
    if (!sk.p && (sk.t === 'aa' || sk.t === 's' || sk.t === 'a')) return (sk.st || []).some(s => s[0] === 'provoc') ? 'taunt' : 'buff';
    if (!sk.p && sk.st) return 'status';
    if (sk.a === 'magic' || sk.el && sk.a !== 'melee') return cls === 'MAGE' ? 'orb' : 'bolt';
    return cls === 'ASSASSIN' ? 'claw' : cls === 'BERSERKER' || cls === 'TANK' ? 'fist' : 'melee';
  };
  // plaque : rond (attaque de base), hexagone (compétence), losange (soutien), étoile (compétence puissante)
  function plate(kind, pw, fill) {
    const S = 'stroke="#fff" stroke-width="3" stroke-linejoin="round"';
    if (pw) return `<path d="${Array.from({ length: 16 }, (_, i) => { const a = (i * 22.5 - 90) * Math.PI / 180, r = i % 2 ? 22 : 29; return `${i ? 'L' : 'M'}${(30 + Math.cos(a) * r).toFixed(1)} ${(30 + Math.sin(a) * r).toFixed(1)}`; }).join(' ')}Z" fill="${fill}" ${S}/>`;
    if (kind === 'heal' || kind === 'shield' || kind === 'buff' || kind === 'taunt') return `<path d="M30 2 L58 30 L30 58 L2 30 Z" fill="${fill}" ${S}/>`;
    if (kind === 'melee' || kind === 'fist' || kind === 'claw') return `<circle cx="30" cy="30" r="28" fill="${fill}" ${S}/>`;
    return `<path d="M30 2 L54 16 V44 L30 58 L6 44 V16 Z" fill="${fill}" ${S}/>`;
  }
  G.skillIcon = function (sk, unit) {
    const T = G.TYPES[(sk && sk.el) || (unit && unit.type)] || { col: '#b77bff' };
    const kind = G.skillKind(sk, unit && unit.cls), h = (G.hash(String((sk && (sk.id || sk.n)) || 'x')) >>> 0);
    // emblème propre à la compétence : petit motif sur le pourtour (nombre de pointes et rotation propres)
    const nP = 3 + (h % 5), rot = (h >>> 4) % 360, emb = Array.from({ length: nP }, (_, i) => { const a = (rot + i * 360 / nP) * Math.PI / 180; return `<circle cx="${30 + Math.cos(a) * 25}" cy="${30 + Math.sin(a) * 25}" r="${2 + ((h >>> (i + 3)) % 2)}" fill="#fff" opacity=".85"/>`; }).join('');
    const pw = sk && (sk.cd >= 3 || sk.t === 'ae' || sk.ult);
    return `<svg class="ski13 k-${kind}${pw ? ' pw' : ''}" viewBox="0 0 60 60" style="--k:${T.col}" aria-hidden="true"><defs><radialGradient id="sk${h}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".4" stop-color="${T.col}"/><stop offset="1" stop-color="${T.col}" stop-opacity=".85"/></radialGradient></defs>${plate(kind, pw, `url(#sk${h})`)}${emb}<g transform="translate(30 30) scale(.62) translate(-30 -30)">${SKICO[kind] || SKICO.melee}</g></svg>`;
  };

  /* ---------- habillage du panneau des compétences (rendu par combat.js) ---------- */
  function decorateSkills(box) {
    const B = G.BATTLE; if (!B || !box || box.dataset.deco13 === box.innerHTML.length + '') return;
    const u = B.current; if (!u) return;
    const list = u.skills.filter(k => !k.ult);
    box.querySelectorAll('.skill[data-i]').forEach(btn => {
      const sk = u.skills[+btn.dataset.i] || list[+btn.dataset.i]; if (!sk || btn.querySelector('.ski13')) return;
      const icoHost = btn.querySelector('span, i, x-i');
      const cd = sk.cdLeft > 0 ? sk.cdLeft : 0;
      btn.innerHTML = `${G.skillIcon(sk, u)}<b class="sk13n">${esc(sk.n)}</b>${cd ? `<i class="cd13"><em>${cd}</em></i>` : ''}${sk.cd && !cd ? `<small class="cdt13">${sk.cd} t.</small>` : ''}`;
      void icoHost;
    });
    box.dataset.deco13 = box.innerHTML.length + '';
  }

  /* ---------- chiffres : au-dessus de la tête de la cible, empilés proprement ---------- */
  const _ft = G.floatText, recent = new Map();
  G.floatText = function (x, y, text, cls = '') {
    const scr = [...document.querySelectorAll('#screen > .battle-screen:not(.leaving)')].pop();
    if (!scr || !G.BATTLE || G.BATTLE.over) return _ft.apply(this, arguments);
    // la cible : l'unité la plus proche du point demandé
    let best = null, bd = 1e9;
    scr.querySelectorAll('.unit').forEach(el => { const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * 0.45, d = (cx - x) ** 2 + (cy - y) ** 2; if (d < bd) { bd = d; best = el; } });
    if (!best || bd > 120 * 120) return _ft.apply(this, arguments);
    const sp = best.querySelector('.u-sprite') || best, r = sp.getBoundingClientRect();
    const now = performance.now(), k = best.dataset.uid || 'u';
    const list = (recent.get(k) || []).filter(t => now - t < 650); list.push(now); recent.set(k, list);
    const n = list.length - 1;
    const fx = r.left + r.width / 2 + (n % 2 ? 14 : -14) * Math.min(1, n);
    const fy = Math.max(70, r.top + r.height * 0.18 - n * 24);
    return _ft.call(this, fx, fy, text, cls + ' f13');
  };

  /* ---------- construction de la scène ---------- */
  const _start = G.startBattle;
  G.startBattle = function (opt) {
    const p = _start.apply(this, arguments);
    const scr = [...document.querySelectorAll('#screen > .battle-screen:not(.leaving)')].pop();
    if (!scr) return p;
    scr.classList.add('b13');
    const top = scr.querySelector('.b-top'), q = scr.querySelector('#bQuit');
    if (top && q) top.insertBefore(q, top.firstChild);   // quitter : à gauche, toujours accessible
    // icônes compactes pour les commandes secondaires
    const sp = scr.querySelector('#bSpeed'), jr = scr.querySelector('#bJour'), au = scr.querySelector('#bAuto');
    if (jr) jr.innerHTML = G.icon('scroll');
    if (au) au.innerHTML = `${G.icon('repeat')}<span>AUTO</span>`;
    if (sp) sp.classList.add('spd13');
    // scène : placement en formation + suivi des invocations
    G.layout13(scr);
    const mo = new MutationObserver(() => G.layout13(scr));
    ['#sideA', '#sideB'].forEach(s => { const el = scr.querySelector(s); if (el) mo.observe(el, { childList: true }); });
    // panneau des compétences
    const box = scr.querySelector('#bskills');
    if (box) { const mo2 = new MutationObserver(() => decorateSkills(box)); mo2.observe(box, { childList: true, subtree: false }); }
    p.then(() => { mo.disconnect(); }).catch(() => {});
    return p;
  };
})(window.G);

/* =========================================================
   V13 — Mise en scène des actions : anticipation, compétences puissantes, impacts, soins, K.O., victoire
   ========================================================= */
(function (G) {
  'use strict';
  const esc = (s) => G.esc(s);
  const field = () => { const s = [...document.querySelectorAll('#screen > .battle-screen:not(.leaving)')].pop(); return s && s.querySelector('.b-field'); };
  const pulse = (el, cls, ms) => { if (!el) return; const c = cls.split(' '); el.classList.remove(...c); void el.offsetWidth; el.classList.add(...c); setTimeout(() => el.classList.remove(...c), ms / Math.max(1, G.speedMul * 0.8)); };
  const isPower = (u, sk) => !!(sk.ult || sk.cd >= 3 || sk.t === 'ae' || sk.t === 'r' || sk.fx);
  // effet visuel au point d'impact (anneau + éclats), placé dans la couche des effets
  function ring(el, col, big) {
    const sp = el && (el.querySelector('.u-sprite') || el); if (!sp) return;
    const r = sp.getBoundingClientRect(), host = document.getElementById('ftexts'); if (!host) return;
    const d = document.createElement('div'); d.className = 'imp13' + (big ? ' big' : '');
    d.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height * 0.5}px;--c:${col}`;
    host.appendChild(d); setTimeout(() => d.remove(), 600);
  }
  const KO = ['flop', 'deflate', 'spin', 'pop', 'melt', 'launch'];
  G.koStyle = (sid) => KO[(G.hash(String(sid) + 'ko13') >>> 0) % KO.length];
  G.fx13 = {
    async cast(u, sk, targets, col) {
      if (!u || !u.el) return;
      const power = isPower(u, sk), kind = G.skillKind ? G.skillKind(sk, u.cls) : '';
      if (power) {
        // compétence puissante : scène assombrie, bandeau à la couleur de l'élément, le lanceur se charge
        const f = field(); const dim = document.createElement('div'); dim.className = 'dim13'; if (f) f.appendChild(dim);
        const cut = document.createElement('div'); cut.className = 'cut13 ' + (u.side === 'A' ? 'l' : 'r'); cut.style.setProperty('--c', col);
        cut.innerHTML = `<div class="cut13-spr">${G.speciesSVG(u.sid, u.stage, { plain: u.side !== 'A', boss: u.isBoss })}</div><b>${esc(sk.n)}</b>`;
        if (f) f.appendChild(cut);
        u.el.classList.add('charge13'); G.sfx('power');
        await G.sleep(620);
        u.el.classList.remove('charge13'); dim.classList.add('out'); cut.classList.add('out');
        setTimeout(() => { dim.remove(); cut.remove(); }, 400);
      } else {
        // attaque simple : courte anticipation (recul et ramassé)
        pulse(u.el, 'wind13', 260);
        if (kind === 'heal' || kind === 'shield' || kind === 'buff') G.sfx('special');
        await G.sleep(140);
      }
    },
    impact(t, src, o, dmg) {
      if (!t || !t.el) return;
      const heavy = o.crit || (dmg > t.maxhp * 0.25);
      ring(t.el, o.crit ? '#ffd23f' : (src ? (G.TYPES[src.type] || {}).col : '#fff') || '#fff', heavy);
      t.el.style.setProperty('--kb', t.side === 'A' ? '-1' : '1');
      pulse(t.el, heavy ? 'kb13 heavy' : 'kb13', heavy ? 520 : 380);
      if (heavy) G.sfx('impact');
    },
    healed(t) { if (!t || !t.el) return; pulse(t.el, 'heal13', 800); ring(t.el, '#6dffa0', false); },
    ko(t) {
      if (!t || !t.el) return;
      const st = t.isBoss ? 'pop' : G.koStyle(t.sid);
      t.el.classList.add('ko13', 'ko-' + st);
    },
    result(win, timeUp) {
      const f = field(); if (!f) return;
      const b = document.createElement('div'); b.className = 'res13 ' + (win ? 'win' : timeUp ? 'time' : 'lose');
      b.innerHTML = `<b>${win ? 'VICTOIRE !' : timeUp ? 'FIN DU COMBAT' : 'DÉFAITE...'}</b>${win ? '<i></i><i></i><i></i>' : ''}`;
      f.appendChild(b);
      if (win) f.querySelectorAll('.unit.ally:not(.dead)').forEach((e, i) => { e.style.setProperty('--wd', (i * 0.08) + 's'); e.classList.add('win13'); });
    },
  };
})(window.G);
