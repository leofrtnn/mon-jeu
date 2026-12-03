/* =========================================================
   CHIBRE QUEST — V13 : LIGNÉES D'ÉVOLUTION UNIQUES
   Chaque Zob a sa propre recette, écrite pour lui seul, qui décrit ses 7 formes.
   Ce fichier ne contient que le moteur (pièces de base : tube, gland, bourses, mains,
   pieds…) ; les recettes sont dans zobs13a.js / zobs13b.js / zobs13c.js.
   ========================================================= */
(function (G) {
  'use strict';
  const r1 = (n) => Math.round(n * 10) / 10;
  const pt = (p) => r1(p[0]) + ' ' + r1(p[1]);
  // taille générale par forme : le bébé est petit, la forme 7 occupe tout le cadre
  const SC = [0.62, 0.72, 0.81, 0.88, 0.94, 1, 1.04];
  const SCF = [0.8, 0.84, 0.88, 0.92, 0.95, 1, 1.04];   // en combat : écart réduit pour que les petites formes restent lisibles
  const rad = (a) => a * Math.PI / 180;

  function seg(p) {
    let d = '';
    for (let i = 1; i < p.length - 1; i++) {
      const m = i === p.length - 2 ? p[i + 1] : [(p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2];
      d += ` Q${pt(p[i])} ${pt(m)}`;
    }
    if (p.length === 2) d += ` L${pt(p[1])}`;
    return d;
  }
  // tube effilé qui suit une ligne de points (cou, tige, queue, tentacule, bras…)
  function tubeD(pts, w) {
    const n = pts.length, W = (i) => typeof w === 'number' ? w : (w.length === n ? w[i] : w[0] + (w[1] - w[0]) * i / (n - 1));
    const L = [], R = [];
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len, hw = W(i) / 2;
      L.push([pts[i][0] + nx * hw, pts[i][1] + ny * hw]); R.push([pts[i][0] - nx * hw, pts[i][1] - ny * hw]);
    }
    const re = r1(W(n - 1) / 2), rs = r1(W(0) / 2);
    return `M${pt(L[0])}${seg(L)} A${re} ${re} 0 0 0 ${pt(R[n - 1])}${seg(R.slice().reverse())} A${rs} ${rs} 0 0 0 ${pt(L[0])} Z`;
  }
  G.tube13 = tubeD;

  function kit(sid, f, lk, opt) {
    const X = G.R13, hsl = X.hsl, u = X.uid(), sp = G.SPECIES[sid];
    let h = lk.h, s = lk.s, l = lk.l;
    if (lk.shiny) { h = 46; s = 95; l = 58; }
    const sil = !!opt.silhouette, SIL = '#0b0614';
    const E = X.ELC[sp.t] || X.ELC.COSMIQUE;
    const K = { sid, f, t: f / 6, ult: f === 6, big: f >= 5, baby: f === 0, u, h, s, l, sil, ec: E, el: sp.t, lk,
      back: '', mid: '', front: '', fx: '', anc: {}, cls: [], breath: 2.4, float: false, shadow: 1 };
    K.v = (arr) => arr[Math.min(f, arr.length - 1)];
    K.c = (col) => sil ? SIL : col;
    K.hue = (dh, ss, ll, a) => sil ? SIL : hsl((h + dh + 720) % 360, ss === undefined ? s : ss, ll === undefined ? l : ll, a);
    K.OL = sil ? '#05020a' : hsl(h, 48, 22);
    K.body = K.c(hsl(h, s, l)); K.D = K.c(hsl(h, s, l - 20)); K.L = K.c(hsl(h, s - 5, l + 16)); K.deep = K.c(hsl(h, s, Math.max(10, l - 32)));
    const gl = hsl(h + 8, s + 8, l + 6), glD = hsl(h + 8, s + 5, l - 14), glL = hsl(h + 8, s, l + 22);
    K.glC = K.c(gl); K.glD = K.c(glD);
    K.B = sil ? SIL : `url(#${u}b)`; K.GL = sil ? SIL : `url(#${u}g)`; K.EL = sil ? SIL : `url(#${u}w)`; K.CORE = sil ? SIL : `url(#${u}c)`;
    K.GOLD = sil ? SIL : `url(#${u}o)`; K.STEEL = sil ? SIL : `url(#${u}m)`;
    K.defs = `<defs><radialGradient id="${u}b" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="${hsl(h, s - 5, l + 16)}"/><stop offset=".55" stop-color="${hsl(h, s, l)}"/><stop offset="1" stop-color="${hsl(h, s, l - 20)}"/></radialGradient>
      <radialGradient id="${u}g" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="${glL}"/><stop offset=".55" stop-color="${gl}"/><stop offset="1" stop-color="${glD}"/></radialGradient>
      <linearGradient id="${u}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${E[2]}"/><stop offset=".6" stop-color="${E[0]}"/><stop offset="1" stop-color="${E[1]}"/></linearGradient>
      <radialGradient id="${u}a" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${E[0]}" stop-opacity=".65"/><stop offset="1" stop-color="${E[1]}" stop-opacity="0"/></radialGradient>
      <radialGradient id="${u}c" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="${E[0]}"/><stop offset="1" stop-color="${E[1]}"/></radialGradient>
      <linearGradient id="${u}o" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffe680"/><stop offset="1" stop-color="#e09a12"/></linearGradient>
      <linearGradient id="${u}m" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#eef3f8"/><stop offset="1" stop-color="#8d9aab"/></linearGradient></defs>`;

    const OL = K.OL;
    K.P = (d, fill, w = 3, ex = '') => `<path d="${d}" fill="${fill}" stroke="${OL}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${ex}/>`;
    K.E = (cx, cy, rx, ry, fill, w = 3, ex = '') => `<ellipse cx="${r1(cx)}" cy="${r1(cy)}" rx="${r1(rx)}" ry="${r1(ry)}" fill="${fill}" stroke="${OL}" stroke-width="${w}" ${ex}/>`;
    K.C = (cx, cy, r, fill, w = 3, ex = '') => K.E(cx, cy, r, r, fill, w, ex);
    K.tube = (pts, w, fill = K.B, sw = 3, ex = '') => K.P(tubeD(pts, w), fill, sw, ex);
    // trait sans contour (reflets, poils, rayures)
    K.line = (pts, col, w = 3, ex = '') => `<path d="M${pt(pts[0])}${seg(pts)}" stroke="${K.c(col)}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${ex}/>`;
    K.shine = (pts, w = 6) => sil ? '' : K.line(pts, '#fff', w, 'opacity=".38"');
    K.g = (cls, content, origin, ex = '') => `<g class="${cls}"${origin ? ` style="transform-origin:${r1(origin[0])}px ${r1(origin[1])}px"` : ''} ${ex}>${content}</g>`;
    K.rot = (a, x, y, content) => `<g transform="rotate(${r1(a)} ${r1(x)} ${r1(y)})">${content}</g>`;
    K.flipX = (content) => `<g transform="translate(240 0) scale(-1 1)">${content}</g>`;
    K.mirror = (fn) => fn(-1) + fn(1);
    // bourses : deux sphères + couture
    K.balls = (cx, cy, r, gap = r * 0.95, fill = K.B, w = 3) => K.E(cx - gap, cy, r, r * 0.92, fill, w) + K.E(cx + gap, cy + 1.5, r * 0.96, r * 0.88, fill, w) +
      (sil ? '' : `<path d="M${r1(cx)} ${r1(cy - r * 0.6)} q 3 ${r1(r * 0.7)} 0 ${r1(r * 1.3)}" stroke="${K.D}" stroke-width="2.4" fill="none" opacity=".5"/>` +
        `<ellipse cx="${r1(cx - gap - r * 0.35)}" cy="${r1(cy - r * 0.4)}" rx="${r1(r * 0.28)}" ry="${r1(r * 0.18)}" fill="#fff" opacity=".35"/>`);
    // gland-tête : forme de gland, sillon, reflet, yeux et bouche du Zob
    K.glans = (cx, cy, rx, ry, o = {}) => {
      const sh = o.shape || 'acorn', eY = cy + (o.eyeDy || 1), eR = o.eR || Math.max(5.5, Math.min(rx, ry * 1.2) * 0.24), fill = o.fill || K.GL;
      let d;
      if (sh === 'dome') d = `M${cx - rx} ${cy + ry * 0.6} C ${cx - rx * 1.05} ${cy - ry * 1.3} ${cx + rx * 1.05} ${cy - ry * 1.3} ${cx + rx} ${cy + ry * 0.6} Q ${cx} ${cy + ry * 0.9} ${cx - rx} ${cy + ry * 0.6} Z`;
      else if (sh === 'bullet') d = `M${cx - rx} ${cy + ry * 0.6} Q ${cx - rx * 1.02} ${cy - ry * 0.6} ${cx} ${cy - ry * 1.35} Q ${cx + rx * 1.02} ${cy - ry * 0.6} ${cx + rx} ${cy + ry * 0.6} Q ${cx} ${cy + ry * 0.95} ${cx - rx} ${cy + ry * 0.6} Z`;
      else if (sh === 'wide') d = `M${cx - rx} ${cy + ry * 0.5} Q ${cx - rx * 1.1} ${cy - ry * 0.9} ${cx - rx * 0.3} ${cy - ry * 1.05} Q ${cx} ${cy - ry * 1.12} ${cx + rx * 0.3} ${cy - ry * 1.05} Q ${cx + rx * 1.1} ${cy - ry * 0.9} ${cx + rx} ${cy + ry * 0.5} Q ${cx} ${cy + ry * 0.85} ${cx - rx} ${cy + ry * 0.5} Z`;
      else d = `M${cx - rx} ${cy + ry * 0.55} Q ${cx - rx * 1.08} ${cy - ry * 1.1} ${cx} ${cy - ry * 1.12} Q ${cx + rx * 1.08} ${cy - ry * 1.1} ${cx + rx} ${cy + ry * 0.55} Q ${cx} ${cy + ry * 0.95} ${cx - rx} ${cy + ry * 0.55} Z`;
      d = d.replace(/-?\d+\.\d+/g, (m) => r1(+m));
      let g = K.P(d, fill, o.w || 3.2);
      if (!sil) {
        g += `<path d="M${r1(cx - rx * 0.92)} ${r1(cy + ry * 0.5)} Q ${cx} ${r1(cy + ry * 0.92)} ${r1(cx + rx * 0.92)} ${r1(cy + ry * 0.5)}" stroke="${o.rim || K.glD}" stroke-width="4" fill="none" opacity=".7"/>`;
        if (sh !== 'bullet') g += `<path d="M${cx} ${r1(cy - ry * 1.08)} v 7" stroke="${OL}" stroke-width="2.4" stroke-linecap="round" opacity=".45"/>`;
        g += `<ellipse cx="${r1(cx - rx * 0.45)}" cy="${r1(cy - ry * 0.55)}" rx="${r1(rx * 0.22)}" ry="${r1(ry * 0.15)}" fill="#fff" opacity=".6" transform="rotate(-25 ${r1(cx - rx * 0.45)} ${r1(cy - ry * 0.55)})"/>`;
        if (!o.noFace) {
          if (!o.noBlush) g += `<ellipse cx="${r1(cx - rx * 0.64)}" cy="${r1(eY + eR + 4)}" rx="${r1(eR * 0.7)}" ry="${r1(eR * 0.45)}" fill="#ff5f8f" opacity=".38"/><ellipse cx="${r1(cx + rx * 0.64)}" cy="${r1(eY + eR + 4)}" rx="${r1(eR * 0.7)}" ry="${r1(eR * 0.45)}" fill="#ff5f8f" opacity=".38"/>`;
          g += G.R13.eyes(o.eyes || lk.eyes || 'round', cx, eY, o.eDX || rx * 0.4, eR, OL, u, gl, o.brow === undefined ? lk.brow : o.brow, h);
          g += G.R13.mouth(o.mouth || lk.mouth || 'smile', cx, cy + ry * (o.mouthY || 0.58), OL, rx);
          if (o.glow) g += `<g class="glow10">${[-1, 1].map(sd => `<circle cx="${r1(cx + sd * (o.eDX || rx * 0.4))}" cy="${r1(eY)}" r="${r1(eR + 5)}" fill="${o.glow}" opacity=".3"/>`).join('')}</g>`;
        }
      }
      if (!o.noAnc && !K.anc.head) K.anc.head = { x: cx, y: cy, rx, ry, rot: o.rot || 0, eR, eDX: o.eDX || rx * 0.4 };
      return o.rot ? K.rot(o.rot, cx, cy, g) : g;
    };
    K.hand = (x, y, r = 9, fill = K.B, anc = true) => { if (anc && !K.anc.hand) K.anc.hand = { x, y }; return K.C(x, y, r, fill, 2.8) + (sil ? '' : `<path d="M${r1(x - r * 0.5)} ${r1(y - r * 0.2)} q ${r1(r * 0.5)} ${r1(-r * 0.5)} ${r1(r)} 0" stroke="${OL}" stroke-width="1.8" fill="none" opacity=".45"/>`); };
    K.foot = (x, y, w = 24, dir = 1, fill = K.B) => { (K.anc.feet = K.anc.feet || []).push({ x, y, dir }); return K.P(`M${r1(x - w / 2)} ${r1(y)} Q ${r1(x - w / 2)} ${r1(y - w * 0.62)} ${r1(x + dir * w * 0.1)} ${r1(y - w * 0.6)} Q ${r1(x + w / 2 + dir * 4)} ${r1(y - w * 0.5)} ${r1(x + w / 2 + dir * 4)} ${r1(y)} Z`, fill, 2.8); };
    K.limb = (x1, y1, x2, y2, w = 12, fill = K.B, bend = 0) => { const mx = (x1 + x2) / 2 + bend, my = (y1 + y2) / 2 - Math.abs(bend) * 0.3; return K.tube([[x1, y1], [mx, my], [x2, y2]], w, fill, 2.8); };
    K.spike = (x, y, ang, len, w = 10, fill = K.c('#fff3d6'), sw = 2.4) => { const a = rad(ang), nx = Math.cos(a + Math.PI / 2) * w / 2, ny = Math.sin(a + Math.PI / 2) * w / 2; return K.P(`M${r1(x + nx)} ${r1(y + ny)} L ${r1(x + Math.cos(a) * len)} ${r1(y + Math.sin(a) * len)} L ${r1(x - nx)} ${r1(y - ny)} Z`, fill, sw); };
    K.star = (x, y, r, fill, n = 5, inner = 0.45, w = 2, rot = -90, ex = '') => K.P(Array.from({ length: n * 2 }, (_, i) => { const a = rad(rot + i * 180 / n), rr = i % 2 ? r * inner : r; return (i ? 'L' : 'M') + r1(x + Math.cos(a) * rr) + ' ' + r1(y + Math.sin(a) * rr); }).join(' ') + ' Z', fill, w, ex);
    K.poly = (x, y, r, n, rot, fill, w = 2.6, ky = 1, ex = '') => K.P(Array.from({ length: n }, (_, i) => { const a = rad(rot + i * 360 / n); return (i ? 'L' : 'M') + r1(x + Math.cos(a) * r) + ' ' + r1(y + Math.sin(a) * r * ky); }).join(' ') + ' Z', fill, w, ex);
    K.flame = (x, y, sz, c1 = K.c('#ffb400'), c2 = K.c('#fff1a8'), cls = 'z13-flick', delay = 0) => `<g class="${cls}" style="transform-origin:${r1(x)}px ${r1(y)}px;animation-delay:${delay}s">${K.P(`M${r1(x - sz * 0.5)} ${r1(y)} Q ${r1(x - sz * 0.62)} ${r1(y - sz * 0.9)} ${r1(x)} ${r1(y - sz * 1.6)} Q ${r1(x + sz * 0.1)} ${r1(y - sz * 0.9)} ${r1(x + sz * 0.3)} ${r1(y - sz * 0.75)} Q ${r1(x + sz * 0.62)} ${r1(y - sz * 0.4)} ${r1(x + sz * 0.5)} ${r1(y)} Q ${r1(x)} ${r1(y + sz * 0.3)} ${r1(x - sz * 0.5)} ${r1(y)} Z`, c1, 2.2)}${sil ? '' : `<path d="M${r1(x - sz * 0.22)} ${r1(y - sz * 0.05)} Q ${r1(x - sz * 0.26)} ${r1(y - sz * 0.6)} ${r1(x)} ${r1(y - sz * 0.92)} Q ${r1(x + sz * 0.28)} ${r1(y - sz * 0.45)} ${r1(x + sz * 0.22)} ${r1(y - sz * 0.05)} Z" fill="${c2}"/>`}</g>`;
    K.leaf = (x, y, len, ang, fill = K.c('#5ccf4a'), w = 2.4) => K.rot(ang, x, y, K.P(`M${r1(x)} ${r1(y)} Q ${r1(x + len * 0.5)} ${r1(y - len * 0.32)} ${r1(x + len)} ${r1(y)} Q ${r1(x + len * 0.5)} ${r1(y + len * 0.32)} ${r1(x)} ${r1(y)} Z`, fill, w) + (sil ? '' : `<path d="M${r1(x + 2)} ${r1(y)} H ${r1(x + len * 0.85)}" stroke="${OL}" stroke-width="1.4" opacity=".5"/>`));
    K.tuft = (x, y, len, ang, col, n = 3, w = 4) => Array.from({ length: n }, (_, i) => { const a = rad(ang + (i - (n - 1) / 2) * 22); return K.line([[x, y], [x + Math.cos(a) * len * 0.55 + 3, y + Math.sin(a) * len * 0.55], [x + Math.cos(a) * len, y + Math.sin(a) * len]], col, w); }).join('');
    K.ring = (cx, cy, rx, ry, col, w = 4, ex = '') => `<ellipse cx="${r1(cx)}" cy="${r1(cy)}" rx="${r1(rx)}" ry="${r1(ry)}" fill="none" stroke="${K.c(col)}" stroke-width="${w}" ${ex}/>`;
    K.twinkle = (x, y, r = 8, col = '#fff', d = 0) => sil ? '' : `<path class="twinkle" style="animation-delay:${d}s" d="M${x} ${y - r} L ${x + r * 0.3} ${y - r * 0.3} L ${x + r} ${y} L ${x + r * 0.3} ${y + r * 0.3} L ${x} ${y + r} L ${x - r * 0.3} ${y + r * 0.3} L ${x - r} ${y} L ${x - r * 0.3} ${y - r * 0.3} Z" fill="${col}"/>`;
    K.hl = (x, y, rx, ry, a = -25) => sil ? '' : `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(rx)}" ry="${r1(ry)}" fill="#fff" opacity=".45" transform="rotate(${a} ${r1(x)} ${r1(y)})"/>`;
    K.neck = (x, y, w) => { K.anc.neck = { x, y, w }; return ''; };
    K.add = (layer, str) => { K[layer] += str; };
    return K;
  }

  // équipement porté : chaque recette déclare où sont la tête, le cou, la main et les pieds
  function gearLayer(K, opt, lk) {
    if (K.sil) return { back: '', front: '' };
    const X = G.R13, GE = opt.gear || {}, H = K.anc.head; let back = '', front = '';
    if (!H) return { back, front };
    const u = K.u, OL = K.OL;
    const top = H.y - H.ry * 1.12, hatT = (GE.tete && GE.tete.k === 'hat') ? GE.tete.v : lk.hat;
    let hd = '';
    if (hatT && hatT !== 'none') hd += X.hat2(hatT, H.x, H.y, H.rx, H.ry, top, OL, u, K.body, K.D, K.L);
    if (GE.tete && GE.tete.k === 'glasses') hd += X.glasses(GE.tete.v, H.x, H.y + 1, H.eDX, H.eR, OL);
    if (GE.tete && GE.tete.k === 'earring') hd += `<circle cx="${r1(H.x - H.rx + 2)}" cy="${r1(H.y + H.ry * 0.35)}" r="7" fill="none" stroke="#ffd23f" stroke-width="3.5"/><circle cx="${r1(H.x - H.rx + 2)}" cy="${r1(H.y + H.ry * 0.35 + 7)}" r="3" fill="#ff5fd0"/>`;
    if (hd) front += H.rot ? K.rot(H.rot, H.x, H.y, hd) : hd;
    const N = K.anc.neck || { x: H.x, y: H.y + H.ry * 0.9, w: H.rx * 1.4 };
    if (GE.cou && GE.cou.k === 'acc') front += X.accessory(GE.cou.v, { cx: N.x, sw: N.w, gcy: N.y - 3, gry: 0, armY: N.y + 12, shaftBottom: N.y + 70, OL, h: K.h, u });
    if (GE.cou && GE.cou.k === 'cape') back += K.P(`M${r1(N.x - N.w / 2)} ${r1(N.y)} Q ${r1(N.x - N.w - 34)} ${r1(N.y + 70)} ${r1(N.x - N.w - 26)} ${r1(N.y + 110)} L ${r1(N.x + N.w + 26)} ${r1(N.y + 110)} Q ${r1(N.x + N.w + 34)} ${r1(N.y + 70)} ${r1(N.x + N.w / 2)} ${r1(N.y)} Z`, lk.shiny ? '#7b1fa2' : '#c0163f', 3);
    const Hd = K.anc.hand || { x: H.x + H.rx + 24, y: H.y + H.ry + 40 };
    if (GE.md) front += `<g class="hand-r">${X.weapon2(GE.md.v, Hd.x, Hd.y, u, OL, 1)}</g>`;
    if (GE.pg && K.anc.feet) K.anc.feet.slice(0, 2).forEach(F => { front += X.shoe(GE.pg.v, F.x, F.y, OL, F.dir, u); });
    return { back, front };
  }

  G.zob13SVG = function (sid, stage, lk, opt = {}) {
    const f = Math.max(0, Math.min(6, stage || 0)), K = kit(sid, f, lk, opt);
    G.Z13[sid](K);
    const gear = gearLayer(K, opt, lk);
    const sc = (opt.fight ? SCF : SC)[f] * (K.scale || 1), u = K.u;
    let under = `<ellipse cx="120" cy="263" rx="${r1((K.float ? 46 : 64) * K.shadow * (0.7 + sc * 0.3))}" ry="${K.float ? 7 : 9}" fill="rgba(0,0,0,${K.float ? 0.2 : 0.3})"/>`;
    if (!K.sil) {
      if (f >= 4 || opt.boss) under += `<circle class="aura" cx="120" cy="${r1(262 - 120 * sc)}" r="${r1(100 + f * 6)}" fill="url(#${u}a)"/>`;
      if (f === 6) under += `<g class="rays10" style="transform-origin:120px ${r1(262 - 122 * sc)}px">${Array.from({ length: 14 }, (_, i) => { const a = rad(i * 360 / 14), b = rad(i * 360 / 14 + 7), cy = 262 - 122 * sc; return `<path d="M120 ${r1(cy)} L ${r1(120 + 180 * Math.cos(a))} ${r1(cy + 180 * Math.sin(a))} L ${r1(120 + 180 * Math.cos(b))} ${r1(cy + 180 * Math.sin(b))} Z" fill="${K.ec[0]}" opacity=".16"/>`; }).join('')}</g>`;
      if (opt.asc > 0) {
        const ac = ['#9aa3b8', '#4fb0ff', '#4fb0ff', '#c065ff', '#c065ff', '#ffb627'][opt.asc];
        under += `<ellipse class="ascring" cx="120" cy="262" rx="78" ry="14" fill="none" stroke="${ac}" stroke-width="${2 + opt.asc}" opacity=".85"/>`;
        if (opt.asc >= 3) under += `<ellipse cx="120" cy="262" rx="92" ry="18" fill="none" stroke="${ac}" stroke-width="2" stroke-dasharray="6 8" opacity=".6" class="ascring2"/>`;
      }
    }
    const inner = gear.back + K.back + K.mid + K.front + gear.front;
    const body = K.float ? `<g class="z13-hover">${inner}</g>` : inner;
    const cls = ['bit', 'z13', 'z13-' + sid, 'f' + f].concat(K.ult ? ['ult'] : [], K.cls, K.sil ? ['sil'] : []).join(' ');
    let vb = '-10 -20 260 290';
    if (opt.portrait && K.anc.head) {   // portrait : cadrage serré sur la tête, quelle que soit la forme
      const H = K.anc.head, hx = 120 + (H.x - 120) * sc, hy = 262 + (H.y - 262) * sc, R = Math.max(H.rx, H.ry) * sc * 1.7 + 6;
      vb = `${r1(hx - R)} ${r1(hy - R * 1.05)} ${r1(R * 2)} ${r1(R * 2)}`; under = '';
    }
    return `<svg class="${cls}${opt.portrait ? ' por13' : ''}" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${K.defs}${under}<g class="bod" transform="translate(120 262) scale(${r1(sc * 100) / 100}) translate(-120 -262)"><g class="squash" style="animation-duration:${K.breath}s">${body}${K.fx}</g></g></svg>`;
  };

  G.Z13 = G.Z13 || {};

  /* ---------- réactions hors combat : toucher un Zob le fait réagir ---------- */
  document.addEventListener('pointerdown', (e) => {
    const svg = e.target.closest && e.target.closest('svg.z13');
    if (!svg || svg.closest('.b-field')) return;
    const host = svg.parentElement; if (!host) return;
    svg.classList.remove('poke13'); void svg.getBoundingClientRect(); svg.classList.add('poke13');
    host.classList.add('expr-happy');
    clearTimeout(svg._p13); svg._p13 = setTimeout(() => { svg.classList.remove('poke13'); host.classList.remove('expr-happy'); }, 900);
  }, { passive: true });
})(window.G);

/* ---------- V13 : titre de lignée et particules d'évolution propres à chaque Zob ---------- */
(function (G) {
  'use strict';
  // [titre de la lignée, couleurs des particules, forme des particules, style de métamorphose]
  G.EVO13 = {
    zboub: ['Lignée du Rempart de Banquise', ['#e4f7ff', '#9bdcff', '#fff'], 'rect', 'grow'],
    popaul: ['Lignée de la Colère Volcanique', ['#ff4d1f', '#ffd23f', '#d10f2b'], 'drop', 'shake'],
    kiki: ['Lignée de la Potion Universelle', ['#7dffb2', '#fff', '#ff3d5e'], 'plus', 'bounce'],
    zizi: ['Lignée de la Lame Invisible', ['#2a2238', '#e8243c', '#fff'], 'rect', 'blink'],
    quequette: ['Lignée des Arcanes Étoilés', ['#c8a8ff', '#ffe066', '#fff'], 'star', 'spin'],
    biroute: ['Lignée du Mur d\'Enceintes', ['#ff3b3b', '#1d1a26', '#ffe066'], 'rect', 'shake'],
    zgeg: ['Lignée du Loup-Garou des Broussailles', ['#4a2e18', '#6cbf3a', '#fff6cc'], 'dot', 'shake'],
    teub: ['Lignée de la Montagne qui Dort', ['#9aa39a', '#6e776f', '#ff6a1f'], 'rect', 'grow'],
    paf: ['Lignée du Dévoreur de Lunes', ['#e4f7ff', '#fff6cc', '#9aa3b8'], 'dot', 'stretch'],
    bistouquette: ['Lignée de l\'Arbre-Mère', ['#5ccf4a', '#ff8ad8', '#fff'], 'drop', 'grow'],
    morpion: ['Lignée de la Reine de la Toison', ['#4a3a20', '#ffd27a', '#f3e7c6'], 'dot', 'bounce'],
    kekette: ['Lignée du Zéro Absolu', ['#e4f7ff', '#a9e4ff', '#fff'], 'star', 'spin'],
    boutdchou: ['Lignée des Grands Câlins', ['#ff8ab8', '#fff', '#ff4d7f'], 'ring', 'bounce'],
    speleo: ['Lignée du Noyau Terrestre', ['#c08aff', '#7ad0ff', '#ffcc33'], 'rect', 'grow'],
    lavazob: ['Lignée du Supervolcan', ['#ff6a1f', '#ffd23f', '#3a2226'], 'drop', 'shake'],
    astrobite: ['Lignée du Big Bang', ['#c8a8ff', '#7ad0ff', '#ffe066'], 'star', 'spin'],
    mandrin: ['Lignée du Grand Casse', ['#ffd23f', '#e09a12', '#ff3d7f'], 'ring', 'blink'],
    bigorneau: ['Lignée du Mur du Son', ['#7dffb2', '#ffe066', '#fff'], 'dot', 'stretch'],
    braquemart: ['Lignée de la Fin des Glaces', ['#cfefff', '#f0c060', '#3a5a8a'], 'rect', 'shake'],
    chibrator: ['Lignée de la Forteresse Oméga', ['#7ad0ff', '#ff2e4d', '#eef3f8'], 'rect', 'blink'],
    pinocchibre: ['Lignée de l\'Arbre à Bobards', ['#c48a4a', '#5ccf4a', '#fff'], 'drop', 'stretch'],
    trique: ['Lignée de la Boule à Facettes', ['#ff8ad8', '#7ad0ff', '#ffe066'], 'star', 'spin'],
    phallussine: ['Lignée de l\'Éclipse Totale', ['#2a2440', '#b98aff', '#e6d6ff'], 'dot', 'blink'],
    vergette: ['Lignée des Ailes Boréales', ['#7dffb2', '#7ad0ff', '#c8a8ff'], 'star', 'grow'],
    engin: ['Lignée de l\'Usine à Baffes', ['#ffcc33', '#b5523a', '#3a3a48'], 'rect', 'shake'],
    zigoto: ['Lignée du Diable en Boîte', ['#ff3d3d', '#3a7bff', '#ffe066'], 'ring', 'bounce'],
    zoblunaire: ['Lignée de la Pierre de Lune', ['#fff6cc', '#e6e0ff', '#1d2550'], 'dot', 'spin'],
    prepuce: ['Lignée de l\'Élasticité Suprême', ['#b07a54', '#e8243c', '#3a7bff'], 'rect', 'stretch'],
    dardevil: ['Lignée du Trône des Enfers', ['#ff4d1f', '#3a1018', '#ffd23f'], 'drop', 'shake'],
    glandalf: ['Lignée du Pèlerin Immortel', ['#fff', '#ffd23f', '#dfe8ff'], 'star', 'grow'],
    burnasse: ['Lignée du Mammouth des Origines', ['#8a6a4a', '#5a3a20', '#4fa3ff'], 'dot', 'grow'],
    chibrosaure: ['Lignée de la Terreur Primordiale', ['#5ccf4a', '#f0e6b0', '#ff8a1f'], 'drop', 'shake'],
    tetedenoeud: ['Lignée du Nœud Infini', ['#9bdcff', '#c8a8ff', '#fff'], 'ring', 'spin'],
    zobert: ['Lignée de la Mitre de Mousse', ['#ffb400', '#fffaf0', '#a8743d'], 'ring', 'bounce'],
    biroutelee: ['Lignée du Dragon Céleste', ['#ffd23f', '#e8243c', '#ff4d1f'], 'drop', 'blink'],
    jeanmichel: ['Lignée de la Statue d\'Or', ['#2f5bd8', '#fff', '#e8243c'], 'rect', 'grow'],
    teubinator: ['Lignée du Jugement Dernier', ['#ff2e4d', '#c9d0da', '#1d1a26'], 'rect', 'blink'],
    maitrezobi: ['Lignée de la Lumière Verte', ['#9cff5a', '#bff3ff', '#fff'], 'dot', 'spin'],
    popol: ['Lignée de la Barbe Immémoriale', ['#f2f2f2', '#6b7a3a', '#ffd23f'], 'dot', 'grow'],
    phallusdivin: ['Lignée du Créateur', ['#ffe066', '#fff', '#4fa3ff'], 'star', 'grow'],
    comete: ['Lignée du Trou Noir', ['#bff3ff', '#c8a8ff', '#fff'], 'star', 'stretch'],
    zeus: ['Lignée du Panthéon', ['#ffe066', '#fffaf0', '#9aa3b8'], 'star', 'shake'],
    bitezilla: ['Lignée de l\'Omégazilla', ['#7dffb2', '#2fae4a', '#ffe066'], 'drop', 'shake'],
    zigounette: ['Lignée du Maître du Temps', ['#ffd23f', '#8f5bff', '#fffaf0'], 'ring', 'spin'],
    zizitop: ['Lignée du Bolide Blues', ['#a8743d', '#7ad0ff', '#e8243c'], 'dot', 'shake'],
    debandade: ['Lignée de l\'Éternel Retour', ['#9a7ac8', '#5a3a8a', '#c8a8ff'], 'drop', 'stretch'],
    zobeclipse: ['Lignée de l\'Horizon des Événements', ['#ffe9a8', '#1d1530', '#ff8ad8'], 'ring', 'blink'],
    braisouille: ['Lignée de la Supernova', ['#ff4d1f', '#ffd23f', '#ff8ad8'], 'star', 'bounce'],
  };
  G.LINEAGE = null;   // les familles partagées de la V12 n'existent plus
})(window.G);
