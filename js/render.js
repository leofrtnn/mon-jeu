/* =========================================================
   CHIBRE QUEST — Rendu : créatures SVG procédurales, décors, particules
   ========================================================= */
(function (G) {
  'use strict';
  let UID = 0;
  const hsl = (h, s, l, a) => a === undefined ? `hsl(${h},${G.clamp(s, 0, 100)}%,${G.clamp(l, 0, 100)}%)` : `hsla(${h},${G.clamp(s, 0, 100)}%,${G.clamp(l, 0, 100)}%,${a})`;

  /* Apparence finale d'une forme (espèce + évolution) */
  G.lookFor = function (sid, stage, shiny, boss) {
    const sp = (boss && G.BOSSES[sid]) || G.SPECIES[sid] || G.BOSSES[sid];
    let lk = Object.assign({}, sp.lk);
    for (let i = 0; i < (stage || 0); i++) if (sp.evo && sp.evo[i]) Object.assign(lk, sp.evo[i].lk);
    if (stage) lk.scale = 1 + stage * 0.06;
    if (shiny) { lk.shiny = 1; }
    return lk;
  };


  /* ---------- V9 : détails anatomiques qui apparaissent au fil des évolutions ---------- */
  function anatCol(g, dl, ds = 0) { return g.sil ? '#0b0614' : hsl(g.h, g.s + ds, g.l + dl); }
  function anatBack(list, g) {
    const has = (k) => list.includes(k); let o = '';
    const { cx, ballY, ballR, ballDX, sw, shaftTop, shaftBottom, gcx, gcy, grx, gry, OL } = g, top = gcy - gry;
    const sk = `stroke="${OL}" stroke-width="3.5" stroke-linejoin="round"`;
    if (has('tail')) o += `<path d="M${cx + ballDX + ballR * 0.6} ${ballY + 6} C ${cx + ballDX + ballR + 40} ${ballY + 20}, ${cx + ballDX + ballR + 60} ${ballY - 40}, ${cx + ballDX + ballR + 30} ${ballY - 70} C ${cx + ballDX + ballR + 50} ${ballY - 52}, ${cx + ballDX + ballR + 44} ${ballY - 10}, ${cx + ballDX + ballR + 2} ${ballY + 18} Z" fill="${anatCol(g, -6)}" ${sk}/><path d="M${cx + ballDX + ballR + 30} ${ballY - 70} l 14 -6 l -4 14 z" fill="${anatCol(g, 18)}" ${sk}/>`;
    if (has('fins')) { const y = (shaftTop + shaftBottom) / 2; o += `<path d="M${cx - sw / 2 + 2} ${y - 18} L ${cx - sw / 2 - 34} ${y - 30} Q ${cx - sw / 2 - 26} ${y} ${cx - sw / 2 - 30} ${y + 22} L ${cx - sw / 2 + 2} ${y + 14} Z" fill="${anatCol(g, 12, 10)}" ${sk}/><path d="M${cx + sw / 2 - 2} ${y - 18} L ${cx + sw / 2 + 34} ${y - 30} Q ${cx + sw / 2 + 26} ${y} ${cx + sw / 2 + 30} ${y + 22} L ${cx + sw / 2 - 2} ${y + 14} Z" fill="${anatCol(g, 12, 10)}" ${sk}/><path d="M${cx - sw / 2 - 6} ${y - 16} L ${cx - sw / 2 - 22} ${y + 6} M${cx + sw / 2 + 6} ${y - 16} L ${cx + sw / 2 + 22} ${y + 6}" stroke="${OL}" stroke-width="2" opacity=".5"/>`; }
    if (has('crest')) for (let i = 0; i < 5; i++) { const a = -0.9 + i * 0.45, r0 = grx * 0.92, x = gcx + Math.sin(a) * r0, y = gcy - Math.cos(a) * gry * 0.95, tx = gcx + Math.sin(a) * (r0 + 22 + (i === 2 ? 10 : 0)), ty = gcy - Math.cos(a) * (gry + 22 + (i === 2 ? 10 : 0)); o += `<path d="M${x - 8} ${y + 4} L ${tx} ${ty} L ${x + 8} ${y + 4} Z" fill="${anatCol(g, -10, 10)}" ${sk}/>`; }
    if (has('leaves')) o += `<path d="M${gcx} ${top + 4} C ${gcx - 10} ${top - 30}, ${gcx - 44} ${top - 30}, ${gcx - 50} ${top - 14} C ${gcx - 34} ${top - 4}, ${gcx - 14} ${top}, ${gcx} ${top + 4} Z" fill="${g.sil ? '#0b0614' : '#6fd65a'}" ${sk}/><path d="M${gcx} ${top + 4} C ${gcx + 10} ${top - 34}, ${gcx + 40} ${top - 40}, ${gcx + 52} ${top - 24} C ${gcx + 36} ${top - 8}, ${gcx + 16} ${top - 2}, ${gcx} ${top + 4} Z" fill="${g.sil ? '#0b0614' : '#4fbf46'}" ${sk}/><path d="M${gcx} ${top + 2} q -22 -16 -42 -14 M${gcx} ${top + 2} q 22 -20 44 -20" stroke="${OL}" stroke-width="1.6" fill="none" opacity=".5"/>`;
    if (has('embers')) for (let i = 0; i < 3; i++) { const x = gcx - 22 + i * 22, hgt = 30 + (i === 1 ? 16 : 0); o += `<path class="flame" style="animation-delay:${i * 0.17}s" d="M${x - 9} ${top + 10} Q ${x - 12} ${top - hgt * 0.6} ${x} ${top - hgt} Q ${x + 12} ${top - hgt * 0.6} ${x + 9} ${top + 10} Z" fill="${g.sil ? '#0b0614' : i === 1 ? '#ffb400' : '#ff5a1f'}" stroke="${OL}" stroke-width="2.5"/>`; }
    if (has('crystals')) [[-1, -0.3], [1, -0.4], [-1, 0.5]].forEach(([sd, k], i) => { const bx = cx + sd * (ballDX + ballR * 0.55), by = ballY + k * ballR, ln = 22 + i * 6; o += `<path d="M${bx - 7} ${by} L ${bx + sd * ln * 0.7} ${by - ln} L ${bx + 7} ${by + 4} Z" fill="${g.sil ? '#0b0614' : hsl(g.h + 30, 80, 72)}" ${sk}/><path d="M${bx + sd * 2} ${by - 3} L ${bx + sd * ln * 0.55} ${by - ln * 0.8}" stroke="#fff" stroke-width="2" opacity=".7"/>`; });
    if (has('antenna')) o += `<path d="M${gcx - grx * 0.4} ${top + 6} q -8 -30 -20 -44 M${gcx + grx * 0.4} ${top + 6} q 8 -30 20 -44" stroke="${OL}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="${gcx - grx * 0.4 - 20}" cy="${top - 38}" r="7" fill="${g.sil ? '#0b0614' : '#ff4fa3'}" stroke="${OL}" stroke-width="3"/><circle cx="${gcx + grx * 0.4 + 20}" cy="${top - 38}" r="7" fill="${g.sil ? '#0b0614' : '#4ff3ff'}" stroke="${OL}" stroke-width="3"/>`;
    return o;
  }
  function anatFront(list, g) {
    const has = (k) => list.includes(k); let o = '';
    const { cx, sw, shaftTop, shaftBottom, gcx, gcy, grx, gry, armY, OL, ballY, ballR, ballDX } = g, top = gcy - gry;
    const sk = `stroke="${OL}" stroke-width="3" stroke-linejoin="round"`;
    if (has('veins')) o += `<g fill="none" stroke="${anatCol(g, -22, 10)}" stroke-width="3.2" stroke-linecap="round" opacity=".85"><path d="M${cx - sw * 0.18} ${shaftBottom - 10} q -8 -22 2 -40 q 8 -16 -2 -36"/><path d="M${cx + sw * 0.2} ${shaftBottom - 14} q 9 -18 0 -34 q -6 -10 4 -24"/><path d="M${cx - sw * 0.17} ${shaftBottom - 50} q 10 -4 16 -16"/></g>`;
    if (has('plates')) for (let i = 0; i < 3; i++) { const y = armY + 8 + i * Math.max(12, (shaftBottom - armY - 24) / 3); o += `<path d="M${cx - sw / 2 + 1} ${y} Q ${cx} ${y + 10} ${cx + sw / 2 - 1} ${y} L ${cx + sw / 2 - 1} ${y + 7} Q ${cx} ${y + 17} ${cx - sw / 2 + 1} ${y + 7} Z" fill="${g.sil ? '#0b0614' : hsl(g.h, 15, 70)}" ${sk}/>`; }
    if (has('bolts')) [[-0.3, 0.25], [0.3, 0.45], [-0.25, 0.7]].forEach(([dx, k]) => { const x = cx + sw * dx, y = shaftTop + gry + k * (shaftBottom - shaftTop - gry); o += `<circle cx="${x}" cy="${y}" r="4.5" fill="${g.sil ? '#0b0614' : '#c9d3e6'}" stroke="${OL}" stroke-width="2"/><path d="M${x - 2.5} ${y} h5" stroke="${OL}" stroke-width="1.5"/>`; });
    if (has('mane')) { let m = ''; for (let i = 0; i < 9; i++) { const a = Math.PI * (0.05 + i * 0.1125), x = cx + Math.cos(a) * (sw * 0.62 + 8), y = shaftBottom - 12 - Math.sin(a) * 4; m += `<ellipse cx="${cx + (x - cx) * 1}" cy="${y}" rx="11" ry="9" fill="${anatCol(g, -14, -10)}" stroke="${OL}" stroke-width="2.5"/>`; } o += m; }
    if (has('horns')) o += `<path d="M${gcx - grx * 0.55} ${top + 10} C ${gcx - grx * 0.9} ${top - 10}, ${gcx - grx * 1.1} ${top - 28}, ${gcx - grx * 0.8} ${top - 40} C ${gcx - grx * 0.7} ${top - 22}, ${gcx - grx * 0.45} ${top - 8}, ${gcx - grx * 0.25} ${top + 4} Z" fill="${g.sil ? '#0b0614' : '#fff1d6'}" ${sk}/><path d="M${gcx + grx * 0.55} ${top + 10} C ${gcx + grx * 0.9} ${top - 10}, ${gcx + grx * 1.1} ${top - 28}, ${gcx + grx * 0.8} ${top - 40} C ${gcx + grx * 0.7} ${top - 22}, ${gcx + grx * 0.45} ${top - 8}, ${gcx + grx * 0.25} ${top + 4} Z" fill="${g.sil ? '#0b0614' : '#fff1d6'}" ${sk}/>`;
    if (has('eye3')) o += `<ellipse cx="${gcx}" cy="${gcy - gry * 0.52}" rx="7" ry="9" fill="#fff" ${sk}/><circle cx="${gcx}" cy="${gcy - gry * 0.5}" r="4" fill="${g.sil ? '#0b0614' : hsl(g.h + 180, 70, 45)}"/><circle cx="${gcx - 1.5}" cy="${gcy - gry * 0.56}" r="1.6" fill="#fff"/>`;
    if (has('drops')) [[-0.45, 0.3], [0.5, 0.55]].forEach(([dx, k]) => { const x = cx + sw * dx, y = shaftTop + gry + k * (shaftBottom - shaftTop - gry); o += `<path d="M${x} ${y - 8} q 6 9 0 12 q -6 -3 0 -12 z" fill="${g.sil ? '#0b0614' : '#bff4ff'}" stroke="${OL}" stroke-width="1.8"/>`; });
    return o;
  }

  /* ---------- V10 : morphologies propres à chaque Zob ---------- */
  function shaftShape(type, o) {
    const { cx, sw, shaftTop: t, shaftBottom: b, u, OL, dark, light } = o, H = b - t + 4, x0 = cx - sw / 2, x1 = cx + sw / 2, r = sw / 2;
    const st = `fill="url(#${u}s)" stroke="${OL}" stroke-width="4" stroke-linejoin="round"`;
    if (type === 'taper') return `<path d="M${cx - sw * 0.36} ${t + r} Q ${cx - sw * 0.36} ${t} ${cx} ${t} Q ${cx + sw * 0.36} ${t} ${cx + sw * 0.36} ${t + r} L ${x1 + 2} ${b - r * 0.4} Q ${x1 + 2} ${b + 4} ${cx} ${b + 4} Q ${x0 - 2} ${b + 4} ${x0 - 2} ${b - r * 0.4} Z" ${st}/>`;
    if (type === 'bulge') { const m = t + H * 0.55; return `<path d="M${x0 + 4} ${t + r} Q ${x0 + 4} ${t} ${cx} ${t} Q ${x1 - 4} ${t} ${x1 - 4} ${t + r} Q ${x1 + sw * 0.22} ${m} ${x1 - 2} ${b - 6} Q ${x1 - 2} ${b + 4} ${cx} ${b + 4} Q ${x0 + 2} ${b + 4} ${x0 + 2} ${b - 6} Q ${x0 - sw * 0.22} ${m} ${x0 + 4} ${t + r} Z" ${st}/>`; }
    if (type === 'wave') { const a = sw * 0.18; return `<path d="M${x0} ${t + r} Q ${x0} ${t} ${cx} ${t} Q ${x1} ${t} ${x1} ${t + r} C ${x1 + a} ${t + H * 0.4}, ${x1 - a} ${t + H * 0.6}, ${x1} ${b - 4} Q ${x1} ${b + 4} ${cx} ${b + 4} Q ${x0} ${b + 4} ${x0} ${b - 4} C ${x0 - a} ${t + H * 0.6}, ${x0 + a} ${t + H * 0.4}, ${x0} ${t + r} Z" ${st}/>`; }
    let out = `<rect x="${x0}" y="${t}" width="${sw}" height="${H}" rx="${r}" ${st}/>`;
    if (type === 'segment') for (let i = 1; i <= 3; i++) { const y = t + r + (H - r - 10) * i / 4; out += `<path d="M${x0 + 1} ${y} Q ${cx} ${y + 9} ${x1 - 1} ${y}" stroke="${OL}" stroke-width="3" fill="none" opacity=".75"/><path d="M${x0 + 4} ${y + 4} Q ${cx} ${y + 12} ${x1 - 4} ${y + 4}" stroke="${light}" stroke-width="2" fill="none" opacity=".5"/>`; }
    if (type === 'twist') { let sp = ''; for (let i = 0; i < 5; i++) { const y = t + r + i * (H - r) / 5; sp += `<path d="M${x0 - 2} ${y + 14} L ${x1 + 2} ${y}" />`; } out += `<g clip-path="url(#${u}c)" stroke="${dark}" stroke-width="7" opacity=".45">${sp}</g>`; }
    return out;
  }
  function headShape(type, o) {
    const { gcx, gcy, grx, gry, u, OL, top, glD } = o, st = `fill="url(#${u}g)" stroke="${OL}" stroke-width="4" stroke-linejoin="round"`;
    const corona = (k = 1) => `<path d="M${gcx - grx * k + 3} ${gcy + gry * 0.45} Q ${gcx} ${gcy + gry * 1.28} ${gcx + grx * k - 3} ${gcy + gry * 0.45}" stroke="${OL}" stroke-width="3" fill="none" opacity=".8"/>`;
    if (type === 'mushroom') { const R = grx * 1.55, H = gry * 1.05; return `<path d="M${gcx - R} ${gcy + gry * 0.5} Q ${gcx - R} ${gcy - H * 1.25} ${gcx} ${gcy - H * 1.2} Q ${gcx + R} ${gcy - H * 1.25} ${gcx + R} ${gcy + gry * 0.5} Q ${gcx} ${gcy + gry * 0.15} ${gcx - R} ${gcy + gry * 0.5} Z" ${st}/><path d="M${gcx - R + 6} ${gcy + gry * 0.42} Q ${gcx} ${gcy + gry * 0.95} ${gcx + R - 6} ${gcy + gry * 0.42}" stroke="${glD}" stroke-width="6" fill="none" opacity=".7"/>`; }
    if (type === 'pointed') return `<path d="M${gcx - grx} ${gcy + gry * 0.55} Q ${gcx - grx * 1.05} ${gcy - gry * 0.4} ${gcx} ${gcy - gry * 1.65} Q ${gcx + grx * 1.05} ${gcy - gry * 0.4} ${gcx + grx} ${gcy + gry * 0.55} Q ${gcx} ${gcy + gry * 0.9} ${gcx - grx} ${gcy + gry * 0.55} Z" ${st}/>` + corona(0.96);
    if (type === 'bulb') return `<circle cx="${gcx}" cy="${gcy - gry * 0.15}" r="${grx * 1.18}" ${st}/>` + corona(1.05);
    if (type === 'flat') return `<ellipse cx="${gcx}" cy="${gcy + 4}" rx="${grx * 1.32}" ry="${gry * 0.78}" ${st}/>` + corona(1.25);
    if (type === 'heart') return `<path d="M${gcx} ${gcy + gry * 0.9} C ${gcx - grx * 1.5} ${gcy + gry * 0.2}, ${gcx - grx * 1.25} ${gcy - gry * 1.55}, ${gcx} ${gcy - gry * 0.65} C ${gcx + grx * 1.25} ${gcy - gry * 1.55}, ${gcx + grx * 1.5} ${gcy + gry * 0.2}, ${gcx} ${gcy + gry * 0.9} Z" ${st}/>`;
    return `<ellipse cx="${gcx}" cy="${gcy}" rx="${grx}" ry="${gry}" ${st}/>` + corona(1);
  }
  function extraHeads(lk, g, c) {
    const { cx, sw, armY, OL, gcy, grx, gry } = g, n = lk.heads; let o = '';
    const sides = n >= 3 ? [-1, 1] : [lk.headSide || 1];
    for (const sd of sides) {
      const nx = cx + sd * (sw / 2 + 34), ny = gcy + 4, r = grx * 0.62, ry = gry * 0.62;
      o += `<path d="M${cx + sd * sw * 0.2} ${armY + 4} Q ${cx + sd * (sw / 2 + 30)} ${armY - 6} ${nx} ${ny + ry}" stroke="${OL}" stroke-width="${sw * 0.38 + 7}" fill="none" stroke-linecap="round"/><path d="M${cx + sd * sw * 0.2} ${armY + 4} Q ${cx + sd * (sw / 2 + 30)} ${armY - 6} ${nx} ${ny + ry}" stroke="${c.body}" stroke-width="${sw * 0.38}" fill="none" stroke-linecap="round"/>`;
      o += `<ellipse cx="${nx}" cy="${ny}" rx="${r}" ry="${ry}" fill="${c.gl}" stroke="${OL}" stroke-width="3.5"/><path d="M${nx - r + 2} ${ny + ry * 0.4} Q ${nx} ${ny + ry * 1.2} ${nx + r - 2} ${ny + ry * 0.4}" stroke="${OL}" stroke-width="2.4" fill="none" opacity=".8"/>`;
      o += `<circle cx="${nx - r * 0.35}" cy="${ny}" r="4" fill="#fff" stroke="${OL}" stroke-width="1.8"/><circle cx="${nx + r * 0.35}" cy="${ny}" r="4" fill="#fff" stroke="${OL}" stroke-width="1.8"/><circle cx="${nx - r * 0.35 + 1}" cy="${ny + 0.5}" r="2" fill="#140a1c"/><circle cx="${nx + r * 0.35 + 1}" cy="${ny + 0.5}" r="2" fill="#140a1c"/><path d="M${nx - 4} ${ny + ry * 0.5} q 4 3 8 0" stroke="${OL}" stroke-width="2" fill="none"/>`;
    }
    return o;
  }
  // couleurs de l'aboutissement par élément
  const ELC = { CHAUD: ['#ffb400', '#ff4d1f', '#fff1a8'], FROID: ['#6fe3ff', '#2f7bff', '#e6fbff'], POILU: ['#9cff5a', '#2fae4a', '#f3ffd6'], GLUANT: ['#ffd27a', '#b5651d', '#fff2d6'], COSMIQUE: ['#e6ecff', '#8a7dff', '#ffffff'] };
  function tierCols(lk) { const hh = lk.hue10 === undefined ? 260 : lk.hue10, E = ELC[lk.el] || ELC.COSMIQUE; return [hsl(hh + 35, 95, 66), hsl(hh, 75, 48), E[2], hsl(hh + 180, 85, 70)]; }
  function wingPath(type, sd, cx, wy, k, c1, c2, c3, OL) {
    const X = (v) => cx + sd * v, sk = `stroke="${OL}" stroke-width="3.5" stroke-linejoin="round"`;
    switch (type) {
      case 'bat': return `<path d="M${X(16)} ${wy} L ${X(60 * k)} ${wy - 80 * k} L ${X(84 * k)} ${wy - 40 * k} L ${X(120 * k)} ${wy - 70 * k} L ${X(122 * k)} ${wy - 10 * k} L ${X(150 * k)} ${wy - 22 * k} Q ${X(110 * k)} ${wy + 30} ${X(24)} ${wy + 30} Z" fill="${c2}" ${sk}/><path d="M${X(20)} ${wy + 8} L ${X(60 * k)} ${wy - 76 * k} M${X(24)} ${wy + 12} L ${X(118 * k)} ${wy - 64 * k} M${X(26)} ${wy + 18} L ${X(146 * k)} ${wy - 20 * k}" stroke="${c1}" stroke-width="2.5" opacity=".8"/>`;
      case 'fin': return `<path d="M${X(18)} ${wy + 6} C ${X(60 * k)} ${wy - 20}, ${X(100 * k)} ${wy - 110 * k}, ${X(140 * k)} ${wy - 120 * k} C ${X(120 * k)} ${wy - 60 * k}, ${X(110 * k)} ${wy - 10}, ${X(28)} ${wy + 34} Z" fill="${c1}" ${sk} opacity=".92"/>${[0.3, 0.5, 0.7].map(t => `<path d="M${X(24)} ${wy + 20} Q ${X(80 * k)} ${wy - 40 * k * t * 2} ${X((60 + 80 * t) * k)} ${wy - 110 * k * t}" stroke="${c3}" stroke-width="2" fill="none" opacity=".7"/>`).join('')}`;
      case 'flame': return [0, 1, 2].map(i => `<path class="flame" style="animation-delay:${i * 0.15}s" d="M${X(20)} ${wy + 20 - i * 4} Q ${X((60 + i * 22) * k)} ${wy - (40 + i * 25) * k} ${X((100 + i * 22) * k)} ${wy - (90 + i * 10) * k} Q ${X((80 + i * 20) * k)} ${wy - (30 + i * 10) * k} ${X(30)} ${wy + 30} Z" fill="${i === 1 ? c1 : c2}" ${sk}/>`).join('');
      case 'crystal': return [[50, 80], [86, 112], [120, 70], [140, 30]].map(([x, y], i) => `<path d="M${X(22 + i * 6)} ${wy + 16} L ${X(x * k - 12)} ${wy - y * k + 18} L ${X(x * k)} ${wy - y * k} L ${X(x * k + 10)} ${wy - y * k + 26} Z" fill="${i % 2 ? c1 : c3}" ${sk}/>`).join('');
      case 'leaf': return [[-20, 1], [10, 0.8], [40, 0.6]].map(([rot, sc]) => `<g transform="rotate(${sd * rot} ${X(20)} ${wy + 10})"><path d="M${X(20)} ${wy + 10} C ${X(60 * k * sc)} ${wy - 70 * k * sc}, ${X(130 * k * sc)} ${wy - 40 * k * sc}, ${X(140 * k * sc)} ${wy - 4} C ${X(100 * k * sc)} ${wy + 26}, ${X(50 * k * sc)} ${wy + 30}, ${X(20)} ${wy + 10} Z" fill="${c1}" ${sk}/><path d="M${X(22)} ${wy + 10} Q ${X(80 * k * sc)} ${wy - 20 * k} ${X(138 * k * sc)} ${wy - 4}" stroke="${c2}" stroke-width="2.5" fill="none"/></g>`).join('');
      case 'mech': return [0, 1, 2, 3].map(i => `<rect x="${sd > 0 ? X(20 + i * 6) : X(20 + i * 6) - (70 + i * 14) * k}" y="${wy - 18 - i * 18 * k}" width="${(70 + i * 14) * k}" height="${12 * k + 4}" rx="5" fill="${i % 2 ? c2 : c3}" ${sk} transform="rotate(${-sd * (18 + i * 10)} ${X(20)} ${wy})"/>`).join('') + `<circle cx="${X(22)}" cy="${wy}" r="9" fill="${c1}" ${sk}/>`;
      default: return `<path d="M${X(18)} ${wy} C ${X(70 * k)} ${wy - 90 * k}, ${X(130 * k)} ${wy - 60 * k}, ${X(118 * k)} ${wy + 10} C ${X(100 * k)} ${wy - 4}, ${X(96 * k)} ${wy + 22}, ${X(76 * k)} ${wy + 16} C ${X(66 * k)} ${wy + 34}, ${X(46 * k)} ${wy + 26}, ${X(26)} ${wy + 30} Z" fill="${c2}" ${sk} opacity=".95"/><path d="M${X(26)} ${wy + 6} Q ${X(80 * k)} ${wy - 50 * k} ${X(112 * k)} ${wy}" stroke="${c3}" stroke-width="3" fill="none" opacity=".7"/>`;
    }
  }
  function tierBack(lk, g) {
    const { cx, top, ballY, gcx, gcy, grx, OL } = g, [c1, c2, c3, c4] = tierCols(lk); let o = '';
    if (lk.tier >= 7) {
      const my = (top + ballY) / 2;
      o += `<g class="rays10">${Array.from({ length: 12 }, (_, i) => { const a = i * 30; return `<path d="M${cx} ${my} L ${cx + 150 * Math.cos((a - 4) * Math.PI / 180)} ${my + 150 * Math.sin((a - 4) * Math.PI / 180)} L ${cx + 150 * Math.cos((a + 4) * Math.PI / 180)} ${my + 150 * Math.sin((a + 4) * Math.PI / 180)} Z" fill="${c1}" opacity=".18"/>`; }).join('')}</g>`;
      if (lk.halo10 === 'ring') o += `<ellipse cx="${gcx}" cy="${gcy - 32}" rx="${grx + 26}" ry="12" fill="none" stroke="${c3}" stroke-width="6"/><ellipse cx="${gcx}" cy="${gcy - 32}" rx="${grx + 26}" ry="12" fill="none" stroke="${c1}" stroke-width="2.5"/>`;
      else if (lk.halo10 === 'sun') o += `<circle cx="${gcx}" cy="${gcy - 6}" r="${grx + 34}" fill="none" stroke="${c1}" stroke-width="5" stroke-dasharray="6 7" opacity=".9"/>`;
      else o += `<path d="M${gcx - grx - 30} ${gcy + 8} A ${grx + 30} ${grx + 30} 0 0 1 ${gcx + grx + 30} ${gcy + 8}" fill="none" stroke="${c4}" stroke-width="6" opacity=".85"/>`;
    }
    const k = lk.tier >= 7 ? 1.2 : 0.78, wy = g.armY - 6;
    if (lk.wings10) o += wingPath(lk.wingType || 'feather', -1, cx, wy, k, c1, c2, c3, OL) + wingPath(lk.wingType || 'feather', 1, cx, wy, k, c1, c2, c3, OL);
    return o;
  }
  function tierFront(lk, g) {
    const { cx, sw, shaftTop, shaftBottom, gcx, gcy, grx, gry, top, OL } = g, [c1, c2, c3] = tierCols(lk); let o = '';
    // veines lumineuses (forme 6+)
    o += `<g fill="none" stroke="${c1}" stroke-width="2.6" stroke-linecap="round" opacity=".9" class="glow10"><path d="M${cx - sw * 0.12} ${shaftBottom - 8} q -10 -30 4 -56 q 10 -20 -2 -44"/><path d="M${cx + sw * 0.16} ${shaftBottom - 20} q 8 -24 -2 -46"/></g>`;
    if (lk.tier >= 7) {
      // couronne de lumière et orbes
      for (let i = 0; i < 5; i++) { const a = -0.8 + i * 0.4, x = gcx + Math.sin(a) * (grx + 10), y = top - 6 - Math.cos(a) * 10; o += `<path d="M${x - 5} ${y + 6} L ${x} ${y - 16 - (i === 2 ? 10 : 0)} L ${x + 5} ${y + 6} Z" fill="${c3}" stroke="${OL}" stroke-width="2"/>`; }
      o += [[-1, 0.2], [1, 0.4], [-1, 0.75], [1, 0.9]].map(([sd, k], i) => `<circle class="orb10" style="animation-delay:${i * 0.4}s" cx="${cx + sd * (sw / 2 + 40)}" cy="${shaftTop + (shaftBottom - shaftTop) * k}" r="${5 - i * 0.6}" fill="${c1}" stroke="${c3}" stroke-width="2"/>`).join('');
    }
    return o;
  }

  /* ---------- V11 : mutations par lignée (silhouette qui change vraiment de forme en forme) ---------- */
  // lignées : dragon, titan, seraph, bete, kraken, golem ; niveau 1 (forme 3) à 5 (forme 7)
  function mutCols(g) { const { h, s, l } = g; return { dk: hsl(h, s, Math.max(14, l - 20)), md: hsl(h, s, l - 8), lt: hsl(h, s - 5, l + 14), acc: hsl(h + 140, 90, 68), acc2: hsl(h + 170, 95, 78) }; }
  function mutBack(lk, g) {
    const { cx, top, ballY, ballDX, ballR, sw, shaftTop, shaftBottom, gcx, gcy, grx, gry, armY, OL } = g, v = lk.mutLv, C = mutCols(g); let o = '';
    const SO = `stroke="${OL}" stroke-width="3" stroke-linejoin="round"`;
    if (lk.mut === 'dragon' || lk.mut === 'bete') {
      // queue qui s'allonge, pointe en fer de lance (dragon) ou touffe (bête)
      const L = 30 + v * 24, x0 = cx + ballDX * 0.4, y0 = ballY + ballR * 0.5, x1 = x0 + L, y1 = y0 + 18 - v * 9;
      o += `<path d="M${x0} ${y0 - 6} Q ${x0 + L * 0.55} ${y0 + 26} ${x1} ${y1} L ${x1 + 2} ${y1 + 7} Q ${x0 + L * 0.5} ${y0 + 36} ${x0} ${y0 + 8} Z" fill="${C.md}" ${SO}/>`;
      o += lk.mut === 'dragon' ? `<path d="M${x1 - 4} ${y1 - 2} l ${12 + v * 2} ${-10 - v * 2} l ${-2} ${16 + v * 3} l ${-12 - v * 2} ${2} z" fill="${C.acc}" ${SO}/>` : `<path d="M${x1 - 2} ${y1 + 3} q 10 -16 18 -6 q 4 6 -4 12 q 6 6 -2 10 q -8 2 -12 -6 z" fill="${C.lt}" ${SO}/>`;
    }
    if (lk.mut === 'dragon' || lk.mut === 'golem') {
      // crête dorsale : épines de plus en plus nombreuses et grandes
      const n = 2 + v, x = cx - sw / 2 + 2, both = v >= 4;
      for (let i = 0; i < n; i++) { const y = shaftBottom - 14 - i * ((shaftBottom - shaftTop - 10) / n), sz = 10 + v * 4 + (i % 2) * 4; [-1].concat(both ? [1] : []).forEach(sd => { const xx = sd < 0 ? x : cx + sw / 2 - 2, k = -sd; o += lk.mut === 'golem' ? `<path d="M${xx - k * 4} ${y + 7} L ${xx + k * sz} ${y - sz * 0.4} L ${xx + k * sz * 0.2} ${y - sz * 1.1} L ${xx - k * 4} ${y - 6} Z" fill="${C.acc}" ${SO}/>` : `<path d="M${xx - k * 3} ${y + 8} L ${xx + k * sz} ${y - sz * 0.5} L ${xx - k * 3} ${y - 6} Z" fill="${i % 2 ? C.acc : C.dk}" ${SO}/>`; }); }
    }
    if (lk.mut === 'dragon' || lk.mut === 'titan' || (lk.mut === 'bete' && v >= 3)) {
      // cornes : naissent en forme 4, s'allongent et s'enroulent
      if (v >= 2) { const hl = 12 + v * 10; [-1, 1].forEach(sd => { const bx = gcx + sd * grx * 0.55, by = gcy - gry * 0.7; o += `<path d="M${bx - sd * 6} ${by + 4} Q ${bx + sd * (hl * 0.9)} ${by - hl * 0.4} ${bx + sd * (hl * 0.55)} ${by - hl * 1.1} Q ${bx + sd * (hl * 0.25)} ${by - hl * 0.55} ${bx + sd * 6} ${by + 2} Z" fill="${lk.mut === 'titan' ? '#e8eef6' : C.lt}" ${SO}/>`; }); }
    }
    if (lk.mut === 'bete') {
      // crinière en pointes autour de la tête
      const n = 8 + v * 2, R = grx + 8 + v * 6;
      o += `<path d="${Array.from({ length: n }, (_, i) => { const a = Math.PI * (0.95 + 1.1 * i / (n - 1)), r1 = R + (i % 2 ? 8 + v * 2 : 0); return `${i ? 'L' : 'M'}${(gcx + Math.cos(a) * r1).toFixed(1)} ${(gcy + 6 + Math.sin(a) * r1 * 0.95).toFixed(1)}`; }).join(' ')} Z" fill="${C.dk}" ${SO}/>`;
    }
    if (lk.mut === 'kraken') {
      // tentacules qui s'étalent depuis la base
      const n = Math.min(6, 1 + v);
      for (let i = 0; i < n; i++) { const sd = i % 2 ? 1 : -1, k = Math.floor(i / 2), L = 44 + v * 16 + k * 10, x0 = cx + sd * (ballDX + 4), y0 = ballY + 6 - k * 22; o += `<path d="M${x0} ${y0} q ${sd * L * 0.6} ${-12} ${sd * L} ${10} q ${sd * 10} ${10} ${-sd * 2} ${18} q ${-sd * 6} ${-12} ${-sd * L * 0.9} ${-14} z" fill="${i % 2 ? C.md : C.dk}" ${SO}/>`; }
      if (v >= 2) [-1, 1].forEach(sd => { o += `<path d="M${gcx + sd * grx * 0.8} ${gcy} q ${sd * (16 + v * 5)} ${-8} ${sd * (12 + v * 6)} ${-24 - v * 4} q ${-sd * 8} ${10} ${-sd * 12} ${18} z" fill="${C.acc}" ${SO}/>`; });
    }
    if (lk.mut === 'seraph') {
      // petites ailes de plumes dès la forme 3, puis voiles lumineux
      const k = 0.35 + v * 0.1; [-1, 1].forEach(sd => { for (let f = 0; f < 3; f++) o += `<path d="M${cx + sd * sw * 0.3} ${armY + 4} q ${sd * (40 + f * 10) * k * 2} ${-30 + f * 16} ${sd * (66 + f * 6) * k * 2} ${-6 + f * 22} q ${-sd * 18} ${6} ${-sd * (60 + f * 6) * k * 2} ${12 + f * 2} z" fill="${f === 1 ? C.acc2 : '#ffffff'}" ${SO}/>`; });
      if (v >= 1) o += `<ellipse cx="${gcx}" cy="${top - 10 - v * 2}" rx="${grx * 0.8 + v * 3}" ry="${6 + v}" fill="none" stroke="#ffe066" stroke-width="${3 + v * 0.6}"/>`;
    }
    if (lk.mut === 'titan' && v >= 1) {
      // manteau de pierre dans le dos
      o += `<path d="M${cx - sw / 2 - 10 - v * 4} ${armY - 6} L ${cx + sw / 2 + 10 + v * 4} ${armY - 6} L ${cx + sw / 2 + 16 + v * 6} ${shaftBottom + 6} L ${cx - sw / 2 - 16 - v * 6} ${shaftBottom + 6} Z" fill="${C.dk}" ${SO}/>`;
    }
    return o;
  }
  function mutFront(lk, g) {
    const { cx, ballY, ballDX, ballR, sw, shaftTop, shaftBottom, gcx, gcy, grx, gry, armY, OL } = g, v = lk.mutLv, C = mutCols(g); let o = '';
    const SO = `stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"`;
    // marques de couleur sur le corps (comme des taches de pigment) : plus nombreuses à chaque forme
    const marks = [[-0.22, 0.25], [0.18, 0.45], [-0.15, 0.68], [0.2, 0.82], [0.05, 0.12]];
    for (let i = 0; i < Math.min(5, v + 1); i++) { const [dx, k] = marks[i], x = cx + dx * sw, y = shaftTop + (shaftBottom - shaftTop) * k; o += `<path d="M${x - 7} ${y} q 7 -9 14 -3 q -5 2 -7 9 q -3 -4 -7 -6 z" fill="${C.acc}" opacity=".9"/>`; }
    if (lk.mut === 'titan') {
      // épaulières et plastron
      [-1, 1].forEach(sd => { const x = cx + sd * (sw / 2 + 2), r = 12 + v * 4.5; o += `<path d="M${x - r} ${armY + 4} Q ${x} ${armY - r * 1.2} ${x + r} ${armY + 4} Z" fill="#e8eef6" ${SO}/><circle cx="${x}" cy="${armY - 2}" r="2.6" fill="#ffd23f"/>`; if (v >= 3) o += `<path d="M${x + sd * r * 0.2} ${armY - r * 0.7} l ${sd * 6} ${-8 - v * 2} l ${sd * 4} ${8 + v * 2}" fill="#e8eef6" ${SO}/>`; });
      if (v >= 2) o += `<path d="M${cx - sw * 0.38} ${armY + 14} h ${sw * 0.76} l -4 ${22 + v * 4} q ${-sw * 0.34} 10 ${-sw * 0.68} 0 z" fill="#dfe6f0" ${SO}/><path d="M${cx} ${armY + 18} v ${18 + v * 3}" stroke="#ffd23f" stroke-width="3"/>`;
    }
    if (lk.mut === 'golem' && v >= 2) {
      // éclats de cristal sur les épaules
      [-1, 1].forEach(sd => { for (let i = 0; i < Math.min(3, v - 1); i++) { const x = cx + sd * (sw / 2 - 2 + i * 7), y = armY - 2 - i * 4, hgt = 14 + v * 3 - i * 3; o += `<path d="M${x - 5} ${y} L ${x + sd * 2} ${y - hgt} L ${x + 5} ${y} Z" fill="${C.acc2}" ${SO}/>`; } });
    }
    if ((lk.mut === 'bete' || lk.mut === 'dragon') && v >= 3) {
      // griffes aux pieds
      [-1, 1].forEach(sd => { const x = cx + sd * ballDX, y = ballY + ballR - 2; for (let i = -1; i <= 1; i++) o += `<path d="M${x + i * 7 - 3} ${y} l 3 ${8 + v} l 3 ${-8 - v} z" fill="#fff8e6" ${SO}/>`; });
    }
    if (v >= 4) {
      // yeux incandescents
      o += `<g class="glow10" opacity=".7"><circle cx="${gcx - grx * 0.4}" cy="${gcy + 1}" r="11" fill="${C.acc2}" opacity=".35"/><circle cx="${gcx + grx * 0.4}" cy="${gcy + 1}" r="11" fill="${C.acc2}" opacity=".35"/></g>`;
    }
    return o;
  }
  /* ---------- Créature SVG ---------- */
  G.creatureSVG = function (lk, opt = {}) {
    const u = 'zq' + (++UID) + '_';
    const W = lk.w || 1, L = lk.len || 1, BSF = lk.bs || 1;
    let h = lk.h, s = lk.s, l = lk.l;
    if (lk.shiny) { h = 46; s = 95; l = 58; }
    if (opt.silhouette) { h = 260; s = 20; l = 14; }
    const body = hsl(h, s, l), dark = hsl(h, s, l - 20), light = hsl(h, s - 5, l + 16);
    const gl = hsl(h + 8, s + 8, l + 6), glD = hsl(h + 8, s + 5, l - 14), glL = hsl(h + 8, s, l + 22);
    const OL = opt.silhouette ? '#05020a' : hsl(h, 48, 22);
    const GE = opt.gear || {};
    // couches d'équipement : chaque emplacement remplace la partie correspondante du rendu
    if (GE.tete && GE.tete.k === 'hat') lk = Object.assign({}, lk, { hat: GE.tete.v });
    if (GE.cou && GE.cou.k === 'acc') lk = Object.assign({}, lk, { acc: GE.cou.v });
    const ex = (lk.ex || []).slice();
    if (GE.cou && GE.cou.k === 'cape') ex.push('cape');
    const has = (k) => ex.includes(k);

    const cx = 120, ballY = 218;
    const ballR = Math.min(48, 26 * W * BSF);
    const ballDX = ballR * 0.82;
    const sw = 52 * W;
    const shaftBottom = ballY - 6;
    const shaftTop = ballY - 24 - 96 * L;
    const gcx = cx, gcy = shaftTop, grx = sw / 2 + 9 * Math.min(W, 1.3), gry = 27 * Math.min(Math.max(W, 0.85), 1.25);
    const top = gcy - gry;
    const eyeY = gcy + 1, mouthY = gcy + gry * 0.58;
    const eR = 8.5 * G.clamp(W, 0.85, 1.15), eDX = grx * 0.4;
    const armY = Math.min(gcy + gry + 20, shaftBottom - 18);
    const fit = Math.min(1, (262 - 18) / (262 - (top - 30)));
    const scale = (lk.scale || 1) * fit;
    const curve = lk.curve || 0;

    let defs = `<defs>
      <linearGradient id="${u}s" x1="0" x2="1"><stop offset="0" stop-color="${dark}"/><stop offset=".32" stop-color="${light}"/><stop offset=".68" stop-color="${body}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
      <radialGradient id="${u}b" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${light}"/><stop offset=".55" stop-color="${body}"/><stop offset="1" stop-color="${dark}"/></radialGradient>
      <radialGradient id="${u}g" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="${glL}"/><stop offset=".55" stop-color="${gl}"/><stop offset="1" stop-color="${glD}"/></radialGradient>
      <radialGradient id="${u}a" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${lk.shiny ? '#fff3a0' : hsl(h, 90, 70)}" stop-opacity=".75"/><stop offset="1" stop-color="${hsl(h, 90, 60)}" stop-opacity="0"/></radialGradient>
      <linearGradient id="${u}m" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#eef3f8"/><stop offset="1" stop-color="#8d9aab"/></linearGradient>
      <linearGradient id="${u}o" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffe680"/><stop offset="1" stop-color="#e09a12"/></linearGradient>
      <linearGradient id="${u}rim" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".12" stop-color="#fff" stop-opacity="0"/><stop offset=".86" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient>
      <clipPath id="${u}c"><rect x="${cx - sw / 2}" y="${shaftTop}" width="${sw}" height="${shaftBottom - shaftTop + 4}" rx="${sw / 2}"/></clipPath>
    </defs>`;

    let back = '', mid = '', front = '';
    // ombre
    back += `<ellipse cx="${cx}" cy="262" rx="${62 * W}" ry="9" fill="rgba(0,0,0,.32)"/>`;
    if (opt.asc > 0 && !opt.silhouette) {
      const ac = ['#9aa3b8', '#4fb0ff', '#4fb0ff', '#c065ff', '#c065ff', '#ffb627'][opt.asc];
      back += `<ellipse class="ascring" cx="${cx}" cy="262" rx="${78}" ry="14" fill="none" stroke="${ac}" stroke-width="${2 + opt.asc}" opacity=".85"/>`;
      if (opt.asc >= 3) back += `<ellipse cx="${cx}" cy="262" rx="${92}" ry="18" fill="none" stroke="${ac}" stroke-width="2" stroke-dasharray="6 8" opacity=".6" class="ascring2"/>`;
      if (opt.asc >= 5) for (let i = 0; i < 5; i++) back += `<path class="flame" style="animation-delay:${i * 0.15}s" d="M${cx - 80 + i * 40} 262 q -8 -22 0 -40 q 8 18 0 40 Z" fill="${ac}" opacity=".7"/>`;
    }
    // aura
    if (has('aura') || opt.boss) back += `<circle class="aura" cx="${cx}" cy="${(top + ballY) / 2}" r="${110}" fill="url(#${u}a)"/>`;
    const GEO = { cx, top, ballY, ballR, ballDX, sw, shaftTop, shaftBottom, gcx, gcy, grx, gry, armY, OL, h, s, l, sil: !!opt.silhouette, u };
    if (lk.anat && lk.anat.length) back += anatBack(lk.anat, GEO);
    if (lk.mut && lk.mutLv > 0 && !opt.silhouette) back += mutBack(lk, GEO);
    if (lk.tier >= 6) back += tierBack(lk, GEO);
    if (has('speed')) for (let i = 0; i < 4; i++) back += `<path d="M${cx - 70 - i * 6} ${130 + i * 26} h-${40 + i * 10}" stroke="${hsl(h, 90, 75)}" stroke-width="5" stroke-linecap="round" opacity=".7"/>`;
    if (has('wings')) {
      const wy = armY - 10;
      back += `<g fill="#fff" stroke="${OL}" stroke-width="3.5" opacity=".95">
        <path d="M${cx - 18} ${wy} C ${cx - 80} ${wy - 70}, ${cx - 120} ${wy - 20}, ${cx - 105} ${wy + 30} C ${cx - 85} ${wy + 10}, ${cx - 70} ${wy + 30}, ${cx - 55} ${wy + 20} C ${cx - 45} ${wy + 35}, ${cx - 30} ${wy + 25}, ${cx - 18} ${wy + 12}Z"/>
        <path d="M${cx + 18} ${wy} C ${cx + 80} ${wy - 70}, ${cx + 120} ${wy - 20}, ${cx + 105} ${wy + 30} C ${cx + 85} ${wy + 10}, ${cx + 70} ${wy + 30}, ${cx + 55} ${wy + 20} C ${cx + 45} ${wy + 35}, ${cx + 30} ${wy + 25}, ${cx + 18} ${wy + 12}Z"/></g>`;
    }
    if (has('cape')) {
      const cy0 = gcy + gry - 4;
      back += `<path d="M${cx - sw / 2 - 6} ${cy0} Q ${cx - sw - 30} ${ballY + 10} ${cx - sw - 24} ${ballY + 40} L ${cx + sw + 24} ${ballY + 40} Q ${cx + sw + 30} ${ballY + 10} ${cx + sw / 2 + 6} ${cy0} Z" fill="${lk.shiny ? '#7b1fa2' : '#c0163f'}" stroke="${OL}" stroke-width="3.5"/>
      <path d="M${cx - sw / 2 - 2} ${cy0 + 10} Q ${cx} ${cy0 + 22} ${cx + sw / 2 + 2} ${cy0 + 10}" stroke="#ffd23f" stroke-width="5" fill="none"/>`;
    }
    if (has('flames')) {
      for (let i = 0; i < 5; i++) {
        const fx = cx - 70 + i * 35, fy = ballY + 20 - (i % 2) * 18, fh = 60 + (i % 3) * 18;
        back += `<path class="flame" style="animation-delay:${i * 0.13}s" d="M${fx - 14} ${fy} Q ${fx - 18} ${fy - fh * 0.6} ${fx} ${fy - fh} Q ${fx + 18} ${fy - fh * 0.6} ${fx + 14} ${fy} Z" fill="${i % 2 ? '#ffb400' : '#ff5a1f'}" opacity=".85"/>`;
      }
    }
    if (lk.hat === 'afro') back += `<g fill="#3b2314" stroke="${OL}" stroke-width="3">${[[-30, -6], [30, -6], [0, -22], [-20, -28], [20, -28], [-38, 12], [38, 12]].map(([dx, dy]) => `<circle cx="${gcx + dx * W}" cy="${top + 10 + dy}" r="${24 * Math.min(W, 1.2)}"/>`).join('')}</g>`;
    if (lk.hat === 'cowl') back += `<path d="M${gcx - grx - 14} ${gcy + gry + 6} Q ${gcx - grx - 20} ${top - 20} ${gcx} ${top - 26} Q ${gcx + grx + 20} ${top - 20} ${gcx + grx + 14} ${gcy + gry + 6} Z" fill="#241634" stroke="${OL}" stroke-width="3.5"/>`;

    // jambes (V10 : selon la morphologie)
    const lx = ballDX * 0.75;
    if (lk.legs === 'none') mid += `<ellipse cx="${cx}" cy="258" rx="${50 * W}" ry="7" fill="${hsl(h, 80, 70)}" opacity=".35" class="hover10"/>`;
    else if (lk.legs === 'tentacles') { let tt = ''; for (let i = 0; i < 4; i++) { const x0 = cx - ballDX * 0.9 + i * ballDX * 0.6; tt += `<path d="M${x0} ${ballY + ballR - 8} q ${i % 2 ? 14 : -14} 18 ${i % 2 ? -4 : 4} 34 q ${i % 2 ? -10 : 10} 8 ${i % 2 ? 6 : -6} 12"/>`; } mid += `<g stroke="${OL}" stroke-width="13" fill="none" stroke-linecap="round">${tt}</g><g stroke="${dark}" stroke-width="8" fill="none" stroke-linecap="round">${tt}</g>`; }
    else {
    mid += `<g stroke="${OL}" stroke-width="3.5" fill="${dark}">
      <rect x="${cx - lx - 7}" y="${ballY + ballR - 14}" width="14" height="${30 - ballR * 0.1 + 10}" rx="6"/>
      <rect x="${cx + lx - 7}" y="${ballY + ballR - 14}" width="14" height="${30 - ballR * 0.1 + 10}" rx="6"/>
      <ellipse cx="${cx - lx - 6}" cy="${Math.min(258, ballY + ballR + 22)}" rx="15" ry="8" fill="${lk.shiny ? '#8a5a00' : '#3a2a4a'}"/>
      <ellipse cx="${cx + lx + 6}" cy="${Math.min(258, ballY + ballR + 22)}" rx="15" ry="8" fill="${lk.shiny ? '#8a5a00' : '#3a2a4a'}"/></g>`;
    }
    // chaussures (pied gauche à l'écran / pied droit)
    const footY = Math.min(258, ballY + ballR + 22);
    if (GE.pg && !opt.silhouette) mid += shoe(GE.pg.v, cx - lx - 6, footY, OL, -1, u);
    if (GE.pd && !opt.silhouette) mid += shoe(GE.pd.v, cx + lx + 6, footY, OL, 1, u);
    // pattes de crabe
    if (has('crab')) {
      let cl = '';
      for (let i = 0; i < 3; i++) {
        const yy = ballY - 6 + i * 12;
        cl += `<path d="M${cx - ballDX - ballR * 0.5} ${yy} q -26 -14 -40 ${10 + i * 6}" /><path d="M${cx + ballDX + ballR * 0.5} ${yy} q 26 -14 40 ${10 + i * 6}" />`;
      }
      mid += `<g stroke="${OL}" stroke-width="9" fill="none" stroke-linecap="round">${cl}</g><g stroke="${hsl(h, s, l - 8)}" stroke-width="5" fill="none" stroke-linecap="round">${cl}</g>`;
    }
    if (lk.balls === 3) mid += `<circle cx="${cx}" cy="${ballY + ballR * 0.35}" r="${ballR * 0.92}" fill="url(#${u}b)" stroke="${OL}" stroke-width="4"/>`;
    // bourses
    mid += `<g stroke="${OL}" stroke-width="4"><circle cx="${cx - ballDX}" cy="${ballY}" r="${ballR}" fill="url(#${u}b)"/><circle cx="${cx + ballDX}" cy="${ballY}" r="${ballR}" fill="url(#${u}b)"/></g>
      <ellipse cx="${cx - ballDX - ballR * 0.35}" cy="${ballY - ballR * 0.4}" rx="${ballR * 0.25}" ry="${ballR * 0.16}" fill="#fff" opacity=".35"/>
      <ellipse cx="${cx + ballDX - ballR * 0.35}" cy="${ballY - ballR * 0.4}" rx="${ballR * 0.25}" ry="${ballR * 0.16}" fill="#fff" opacity=".35"/>
      <path d="M${cx} ${ballY - ballR * 0.35} Q ${cx - 3} ${ballY + ballR * 0.3} ${cx} ${ballY + ballR * 0.75}" stroke="${OL}" stroke-width="3" fill="none" opacity=".55"/>`;
    if (has('briefs')) {
      mid += `<path d="M${cx - ballDX - ballR - 4} ${ballY - ballR * 0.5} L ${cx + ballDX + ballR + 4} ${ballY - ballR * 0.5} L ${cx + ballDX + ballR} ${ballY + ballR * 0.5} Q ${cx} ${ballY + ballR * 1.2} ${cx - ballDX - ballR} ${ballY + ballR * 0.5} Z" fill="#f4f6ff" stroke="${OL}" stroke-width="4"/>
      <rect x="${cx - ballDX - ballR - 6}" y="${ballY - ballR * 0.55 - 6}" width="${(ballDX + ballR) * 2 + 12}" height="12" rx="5" fill="#3b6dff" stroke="${OL}" stroke-width="3"/>
      <circle cx="${cx + 24}" cy="${ballY + 8}" r="5" fill="#ff6b9d"/><circle cx="${cx - 20}" cy="${ballY + 14}" r="4" fill="#ffd23f"/>`;
    }
    if (has('chest')) {
      const bx = cx - ballDX - ballR - 6, bw = (ballDX + ballR + 6) * 2, by = ballY - ballR * 0.9;
      mid += `<rect x="${bx}" y="${by}" width="${bw}" height="${ballR * 2}" rx="8" fill="#8a4b1d" stroke="${OL}" stroke-width="4"/>
        <path d="M${bx} ${by + 14} h ${bw} M${bx} ${by + ballR * 2 - 14} h ${bw}" stroke="#ffc233" stroke-width="5"/>
        <path d="M${bx + 4} ${by - 2} Q ${cx} ${by - 30} ${bx + bw - 4} ${by - 2}" fill="#a35c25" stroke="${OL}" stroke-width="4"/>
        <path d="M${bx + 8} ${by - 1} ${Array.from({ length: 9 }, (_, i) => `L ${bx + 8 + (i + 0.5) * (bw - 16) / 9} ${by + 10} L ${bx + 8 + (i + 1) * (bw - 16) / 9} ${by - 1}`).join(' ')}" fill="#fff" stroke="${OL}" stroke-width="2"/>
        <rect x="${cx - 9}" y="${by + 18}" width="18" height="20" rx="3" fill="url(#${u}o)" stroke="${OL}" stroke-width="3"/><circle cx="${cx}" cy="${by + 26}" r="3" fill="${OL}"/>`;
    }
    // poils
    if (lk.hair) {
      let hp = '';
      const n = 5 + lk.hair * 4;
      for (let i = 0; i < n; i++) {
        const a = Math.PI * (1.05 + (i / (n - 1)) * 0.9);
        const r0 = sw * 0.62 + (i % 2) * 6;
        const x0 = cx + Math.cos(a) * r0 * 1.4, y0 = shaftBottom - 8 + Math.sin(a) * r0 * 0.5;
        hp += `<path d="M${x0} ${y0} q ${(i % 2 ? 5 : -5)} -9 ${(i % 2 ? -2 : 2)} -16"/>`;
      }
      mid += `<g stroke="${hsl(h, 30, Math.max(8, l - 32))}" stroke-width="3.4" fill="none" stroke-linecap="round">${hp}</g>`;
    }

    // ---- groupe incliné : tige, gland, visage, bras
    let g = '';
    // bras arrière
    const shL = cx - sw / 2 + 5, shR = cx + sw / 2 - 5;
    const handL = [shL - 26, armY + 22], handR = [shR + 26, armY + 12];
    const arm = (x0, y0, x1, y1, qx, qy) => `<path d="M${x0} ${y0} Q ${qx} ${qy} ${x1} ${y1}" stroke="${OL}" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M${x0} ${y0} Q ${qx} ${qy} ${x1} ${y1}" stroke="${body}" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="${x1}" cy="${y1}" r="8" fill="${light}" stroke="${OL}" stroke-width="3.5"/>`;
    g += `<g class="arm-back">${arm(shL, armY, handL[0], handL[1], shL - 22, armY - 4)}${GE.mg && !opt.silhouette ? `<g class="hand-l">${weapon2(GE.mg.v, handL[0], handL[1], u, OL, -1)}</g>` : ''}</g>`;
    if (lk.wpn === 'daggers') g += weapon('dagger', handL[0], handL[1], u, OL, -1);
    if (lk.wpn === 'claws') g += weapon('claw', handL[0], handL[1], u, OL, -1);
    // tige
    if (lk.heads > 1 && !opt.silhouette) g += extraHeads(lk, GEO, { gl, glD, glL, body, dark, light });
    g += shaftShape(lk.shaft, { cx, sw, shaftTop, shaftBottom, u, OL, dark, light, gry });
    g += `<rect x="${cx - sw / 2 + sw * 0.2}" y="${shaftTop + gry}" width="${sw * 0.12}" height="${Math.max(10, shaftBottom - shaftTop - gry - 30)}" rx="${sw * 0.06}" fill="#fff" opacity=".22"/>`;
    g += `<path d="M${cx + sw / 2 - 5} ${shaftTop + gry + 6} V ${shaftBottom - 14}" stroke="${light}" stroke-width="3" stroke-linecap="round" opacity=".55"/>`;
    if (!opt.silhouette) {
      // V8 : volume — ombre portée sous le gland, ombre de contact en bas, liseré de lumière, grain de peau
      g += `<g clip-path="url(#${u}c)"><ellipse cx="${cx}" cy="${shaftTop + gry + 4}" rx="${sw * 0.62}" ry="9" fill="${dark}" opacity=".38"/><ellipse cx="${cx}" cy="${shaftBottom + 2}" rx="${sw * 0.7}" ry="14" fill="${dark}" opacity=".45"/>`
        + `<rect x="${cx - sw / 2}" y="${shaftTop}" width="${sw}" height="${shaftBottom - shaftTop + 4}" fill="url(#${u}rim)"/>`
        + [0.18, 0.42, 0.66, 0.31, 0.77, 0.55].map((k, i) => `<circle cx="${cx - sw * 0.3 + (i % 3) * sw * 0.28}" cy="${shaftTop + gry + 10 + k * (shaftBottom - shaftTop - gry - 20)}" r="${1.2 + (i % 2)}" fill="${dark}" opacity=".22"/>`).join('') + '</g>';
    }
    if (lk.pat && !opt.silhouette) g += pattern(lk.pat, { cx, sw, shaftTop, shaftBottom, gry, armY, u, OL, dark, light, h, s, l });
    if (lk.stageMark && !opt.silhouette) { const n = Math.min(4, lk.stageMark - 1); for (let i = 0; i < n; i++) g += `<path d="M${cx - 9 + i * 0} ${armY + 22 + i * 9} l 9 -6 l 9 6" stroke="${light}" stroke-width="3.2" fill="none" stroke-linecap="round" opacity=".9"/>`; }
    if (lk.spots) g += `<g fill="${dark}" opacity=".55"><ellipse cx="${cx + 8}" cy="${armY + 6}" rx="9" ry="6"/><ellipse cx="${cx - 10}" cy="${armY + 34}" rx="6" ry="5"/><ellipse cx="${cx + 12}" cy="${shaftBottom - 24}" rx="7" ry="4"/></g>`;
    if (has('cyber')) g += `<g stroke="#2d3a4a" stroke-width="2.5" fill="none" opacity=".8"><path d="M${cx - sw / 2 + 6} ${armY + 10} h ${sw - 12}"/><path d="M${cx - sw / 2 + 6} ${armY + 40} h ${sw - 12}"/><path d="M${cx} ${armY + 10} v 30"/></g><g fill="#9fb3c8" stroke="#2d3a4a" stroke-width="1.5"><circle cx="${cx - sw / 2 + 11}" cy="${armY + 25}" r="3"/><circle cx="${cx + sw / 2 - 11}" cy="${armY + 25}" r="3"/></g><circle cx="${cx}" cy="${armY + 60}" r="6" fill="#ff2e4d" class="blink"/>`;
    if (has('spikes')) { for (let i = 0; i < 4; i++) { const yy = gcy + gry + 10 + i * 22; g += `<path d="M${cx - sw / 2 + 2} ${yy} l -16 8 l 16 8 Z" fill="${hsl(h + 30, 70, 55)}" stroke="${OL}" stroke-width="3"/>`; } }
    if (has('bandana')) g += `<path d="M${cx - sw / 2 - 2} ${gcy + gry + 2} L ${cx + sw / 2 + 2} ${gcy + gry + 2} L ${cx} ${gcy + gry + 34} Z" fill="#d6283f" stroke="${OL}" stroke-width="3.5"/><circle cx="${cx - 6}" cy="${gcy + gry + 12}" r="2.5" fill="#fff"/><circle cx="${cx + 7}" cy="${gcy + gry + 16}" r="2.5" fill="#fff"/>`;
    if (lk.acc && !opt.silhouette && lk.acc !== 'earring') g += accessory(lk.acc, { cx, sw, gcy, gry, armY, shaftBottom, OL, h, u });
    // gland
    g += headShape(lk.head, { gcx, gcy, grx, gry, u, OL, top, glD });
    g += `<path d="M${gcx} ${top + 3} v 7" stroke="${OL}" stroke-width="2.6" stroke-linecap="round" opacity=".55"/>`;
    g += `<ellipse cx="${gcx - grx * 0.45}" cy="${gcy - gry * 0.5}" rx="${grx * 0.22}" ry="${gry * 0.16}" fill="#fff" opacity=".55" transform="rotate(-25 ${gcx - grx * 0.45} ${gcy - gry * 0.5})"/>`;
    if (lk.hat === 'cowl') g += `<path fill-rule="evenodd" d="M${gcx - grx - 12} ${gcy + gry + 4} Q ${gcx - grx - 18} ${top - 18} ${gcx} ${top - 22} Q ${gcx + grx + 18} ${top - 18} ${gcx + grx + 12} ${gcy + gry + 4} Q ${gcx} ${gcy + gry - 6} ${gcx - grx - 12} ${gcy + gry + 4} Z M ${gcx - grx + 4} ${gcy + 6} Q ${gcx} ${top - 6} ${gcx + grx - 4} ${gcy + 6} Q ${gcx} ${gcy + gry + 6} ${gcx - grx + 4} ${gcy + 6} Z" fill="#2e1d44" stroke="${OL}" stroke-width="3"/>`;
    // joues
    g += `<ellipse cx="${gcx - grx * 0.66}" cy="${eyeY + 11}" rx="7" ry="4.5" fill="#ff5f8f" opacity=".45"/><ellipse cx="${gcx + grx * 0.66}" cy="${eyeY + 11}" rx="7" ry="4.5" fill="#ff5f8f" opacity=".45"/>`;
    if (lk.pat === 'freckles' && !opt.silhouette) g += `<g fill="${hsl(h, s, l - 25)}" opacity=".6">${[[-0.72, 6], [-0.6, 12], [-0.8, 14], [0.72, 6], [0.6, 12], [0.8, 14]].map(([k, dy]) => `<circle cx="${gcx + grx * k}" cy="${eyeY + dy}" r="1.8"/>`).join('')}</g>`;
    if (lk.pat === 'scar' && !opt.silhouette) g += `<g stroke="${hsl(h, 40, l - 30)}" stroke-width="2.5" stroke-linecap="round"><path d="M${gcx + grx * 0.45} ${gcy - gry * 0.75} L ${gcx + grx * 0.8} ${gcy - gry * 0.05}"/><path d="M${gcx + grx * 0.5} ${gcy - gry * 0.55} l 8 -3 M${gcx + grx * 0.6} ${gcy - gry * 0.35} l 8 -3 M${gcx + grx * 0.7} ${gcy - gry * 0.15} l 8 -3"/></g>`;
    // yeux
    if (!opt.silhouette) g += eyes(lk.eyes || 'round', gcx, eyeY, eDX, eR, OL, u, gl, lk.brow, h);
    else g += `<g fill="#fff" opacity=".85"><text x="${gcx}" y="${eyeY + 10}" text-anchor="middle" font-size="34" font-weight="900" font-family="Lilita One, sans-serif">?</text></g>`;
    if (has('clown')) g += `<circle cx="${gcx}" cy="${eyeY + 12}" r="7" fill="#ff2a3d" stroke="${OL}" stroke-width="2.5"/><circle cx="${gcx - 2}" cy="${eyeY + 10}" r="2" fill="#fff"/>`;
    // bouche
    if (!opt.silhouette) g += mouth(lk.mouth || 'smile', gcx, mouthY, OL, grx);
    if (GE.tete && GE.tete.k === 'glasses' && !opt.silhouette) g += glasses(GE.tete.v, gcx, eyeY, eDX, eR, OL);
    if (GE.tete && GE.tete.k === 'earring' && !opt.silhouette) g += `<circle cx="${gcx - grx + 2}" cy="${gcy + gry * 0.35}" r="7" fill="none" stroke="#ffd23f" stroke-width="3.5"/><circle cx="${gcx - grx + 2}" cy="${gcy + gry * 0.35 + 7}" r="3" fill="#ff5fd0" stroke="${OL}" stroke-width="1.5"/>`;
    if (lk.acc === 'earring' && !opt.silhouette) g += `<circle cx="${gcx - grx + 2}" cy="${gcy + gry * 0.35}" r="7" fill="none" stroke="#ffd23f" stroke-width="3.5"/><circle cx="${gcx - grx + 2}" cy="${gcy + gry * 0.35 + 7}" r="2.5" fill="#fff6b0"/>`;
    if (lk.hat === 'ninja') g += `<path d="M${gcx - grx + 2} ${eyeY + 11} Q ${gcx} ${eyeY + 6} ${gcx + grx - 2} ${eyeY + 11} Q ${gcx + grx * 0.8} ${gcy + gry} ${gcx} ${gcy + gry + 2} Q ${gcx - grx * 0.8} ${gcy + gry} ${gcx - grx + 2} ${eyeY + 11} Z" fill="#1d1430" stroke="${OL}" stroke-width="3"/>`;
    // chapeau
    g += hat2(lk.hat, gcx, gcy, grx, gry, top, OL, u, body, dark, light);
    // bras avant + arme
    g += `<g class="arm-front">${arm(shR, armY, handR[0], handR[1], shR + 24, armY - 10)}`;
    if (GE.md && !opt.silhouette) g += `<g class="hand-r">${weapon2(GE.md.v, handR[0], handR[1], u, OL, 1)}</g>`;
    else if (lk.wpn && lk.wpn !== 'none' && !opt.silhouette) g += weapon(lk.wpn === 'daggers' ? 'dagger' : lk.wpn === 'claws' ? 'claw' : lk.wpn, handR[0], handR[1], u, OL, 1);
    g += `</g>`;

    if (lk.anat && lk.anat.length) g += anatFront(lk.anat, GEO);
    if (lk.mut && lk.mutLv > 0 && !opt.silhouette) g += mutFront(lk, GEO);
    if (lk.tier >= 6 && !opt.silhouette) g += tierFront(lk, GEO);
    mid += `<g class="lean" transform="rotate(${curve} ${cx} ${ballY - 10})">${g}</g>`;
    if (has('stars') || lk.shiny) {
      const pts = [[36, 70], [205, 60], [24, 170], [214, 160], [120, 28]];
      front += pts.map(([x, y], i) => `<path class="twinkle" style="animation-delay:${i * 0.35}s" d="M${x} ${y - 10} L ${x + 3} ${y - 3} L ${x + 10} ${y} L ${x + 3} ${y + 3} L ${x} ${y + 10} L ${x - 3} ${y + 3} L ${x - 10} ${y} L ${x - 3} ${y - 3} Z" fill="${lk.shiny ? '#fff6b0' : '#fff'}"/>`).join('');
    }

    if (opt.rar && !opt.silhouette && 'LMS'.includes(opt.rar)) {
      const col = { L: ['#ffe066', '#fff3b0'], M: ['#ff4d7a', '#ffb3c8'], S: ['#3dffd0', '#b3fff0'] }[opt.rar];
      front += `<g class="orbit">${[0, 120, 240].map((a, i) => { const rr = (a * Math.PI) / 180; return `<circle cx="${cx + Math.cos(rr) * 96}" cy="${150 + Math.sin(rr) * 30}" r="${4 - i * 0.6}" fill="${col[i % 2]}" filter="drop-shadow(0 0 4px ${col[0]})"/>`; }).join('')}</g>`;
    }
    const tf = `translate(${cx} 262) scale(${scale}) translate(${-cx} -262)`;
    const idleDur = (1.9 + ((Math.abs(h * 7 + (lk.w || 1) * 13) % 10) / 10)).toFixed(2);
    const cls = 'bit' + (opt.silhouette ? ' sil' : '');
    return `<svg class="${cls}" viewBox="0 -20 240 290" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${defs}<g class="bod" transform="${tf}"><g class="squash" style="animation-duration:${idleDur}s">${back}${mid}${front}</g></g></svg>`;
  };

  function eyes(type, cx, y, dx, r, OL, u, gl, brow, hue) {
    const xL = cx - dx, xR = cx + dx;
    const white = (x) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${OL}" stroke-width="2.6"/>`;
    const irisC = `hsl(${((hue || 0) + 180) % 360},55%,42%)`;
    const pupil = (x, rr = r * 0.55, ox = 1.5) => `<circle cx="${x + ox}" cy="${y + 1}" r="${rr * 1.12}" fill="${irisC}"/><circle cx="${x + ox}" cy="${y + 1.6}" r="${rr * 1.12}" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="1.4"/><circle cx="${x + ox}" cy="${y + 1}" r="${rr * 0.6}" fill="#140a1c"/><circle cx="${x + ox - rr * 0.38}" cy="${y - rr * 0.38}" r="${rr * 0.36}" fill="#fff"/><circle cx="${x + ox + rr * 0.42}" cy="${y + rr * 0.45}" r="${rr * 0.16}" fill="#fff" opacity=".85"/>`;
    let n = '';
    switch (type) {
      case 'angry': n = white(xL) + white(xR) + pupil(xL) + pupil(xR) + `<path d="M${xL - r - 2} ${y - r - 6} L ${xL + r} ${y - r + 1}" stroke="${OL}" stroke-width="4.5" stroke-linecap="round"/><path d="M${xR + r + 2} ${y - r - 6} L ${xR - r} ${y - r + 1}" stroke="${OL}" stroke-width="4.5" stroke-linecap="round"/>`; break;
      case 'sleepy': n = white(xL) + white(xR) + pupil(xL, r * 0.5) + pupil(xR, r * 0.5) + `<path d="M${xL - r - 1} ${y} A ${r + 1} ${r + 1} 0 0 1 ${xL + r + 1} ${y} Z" fill="${OL}" opacity=".85"/><path d="M${xR - r - 1} ${y} A ${r + 1} ${r + 1} 0 0 1 ${xR + r + 1} ${y} Z" fill="${OL}" opacity=".85"/>`; break;
      case 'cute': n = `<ellipse cx="${xL}" cy="${y}" rx="${r * 0.8}" ry="${r * 1.05}" fill="#1a0f22"/><ellipse cx="${xR}" cy="${y}" rx="${r * 0.8}" ry="${r * 1.05}" fill="#1a0f22"/><circle cx="${xL - 2}" cy="${y - 3.5}" r="3" fill="#fff"/><circle cx="${xR - 2}" cy="${y - 3.5}" r="3" fill="#fff"/><circle cx="${xL + 2.5}" cy="${y + 3}" r="1.5" fill="#fff"/><circle cx="${xR + 2.5}" cy="${y + 3}" r="1.5" fill="#fff"/>`; break;
      case 'glasses': n = white(xL) + white(xR) + pupil(xL) + pupil(xR) + `<g fill="none" stroke="#2b2b3b" stroke-width="3.2"><circle cx="${xL}" cy="${y}" r="${r + 4}"/><circle cx="${xR}" cy="${y}" r="${r + 4}"/><path d="M${xL + r + 4} ${y} L ${xR - r - 4} ${y}"/></g>`; break;
      case 'shades': n = `<path d="M${xL - r - 6} ${y - 6} L ${xR + r + 6} ${y - 6} L ${xR + r + 3} ${y + 4} Q ${xR} ${y + 11} ${xR - r + 1} ${y + 4} L ${cx + 3} ${y - 1} L ${cx - 3} ${y - 1} L ${xL + r - 1} ${y + 4} Q ${xL} ${y + 11} ${xL - r - 3} ${y + 4} Z" fill="#14101f" stroke="${OL}" stroke-width="2"/><path d="M${xL - r} ${y - 3} l 7 0" stroke="#7ad0ff" stroke-width="2.5" stroke-linecap="round"/><path d="M${xR - r} ${y - 3} l 7 0" stroke="#7ad0ff" stroke-width="2.5" stroke-linecap="round"/>`; break;
      case 'monocle': n = white(xL) + white(xR) + pupil(xL) + pupil(xR) + `<circle cx="${xR}" cy="${y}" r="${r + 4}" fill="none" stroke="#e8b800" stroke-width="3"/><path d="M${xR + r + 3} ${y + 3} q 6 18 -4 34" stroke="#e8b800" stroke-width="1.8" fill="none"/><path d="M${xL - r - 2} ${y - r - 5} q ${r} -5 ${r * 2 + 2} 0" stroke="${OL}" stroke-width="3" fill="none" stroke-linecap="round"/>`; break;
      case 'star': n = white(xL) + white(xR) + [xL, xR].map(x => `<path d="M${x} ${y - 6} L ${x + 2} ${y - 2} L ${x + 6} ${y} L ${x + 2} ${y + 2} L ${x} ${y + 6} L ${x - 2} ${y + 2} L ${x - 6} ${y} L ${x - 2} ${y - 2} Z" fill="#ffb800" stroke="#a35f00" stroke-width="1"/>`).join(''); break;
      case 'visor': n = `<rect x="${xL - r - 6}" y="${y - 7}" width="${(dx + r + 6) * 2}" height="14" rx="7" fill="#1a1020" stroke="${OL}" stroke-width="2.5"/><rect class="scan" x="${xL - r - 2}" y="${y - 3}" width="${(dx + r + 2) * 2}" height="6" rx="3" fill="#ff2e4d"/>`; break;
      case 'cyclops': n = `<circle cx="${cx}" cy="${y}" r="${r * 1.5}" fill="#fff" stroke="${OL}" stroke-width="3"/>` + pupil(cx, r * 0.8, 2); break;
      case 'heart': n = [xL, xR].map(x => `<path d="M${x} ${y + 7} C ${x - 14} ${y - 3}, ${x - 7} ${y - 12}, ${x} ${y - 4} C ${x + 7} ${y - 12}, ${x + 14} ${y - 3}, ${x} ${y + 7} Z" fill="#ff3d7f" stroke="${OL}" stroke-width="2.2"/><circle cx="${x - 4}" cy="${y - 4}" r="2" fill="#fff"/>`).join(''); break;
      case 'spiral': n = white(xL) + white(xR) + [xL, xR].map(x => `<path d="M${x} ${y} m -1 0 a 1 1 0 1 1 2 0 a 3 3 0 1 1 -5 0 a 5 5 0 1 1 9 0" stroke="#1a0f22" stroke-width="1.8" fill="none" class="spin-eye"/>`).join(''); break;
      case 'wink': n = white(xL) + pupil(xL) + `<path d="M${xR - 8} ${y + 1} Q ${xR} ${y - 6} ${xR + 8} ${y + 1}" stroke="${OL}" stroke-width="4" fill="none" stroke-linecap="round"/>`; break;
      case 'anime': n = [xL, xR].map(x => `<ellipse cx="${x}" cy="${y}" rx="${r * 0.95}" ry="${r * 1.2}" fill="#fff" stroke="${OL}" stroke-width="2.6"/><ellipse cx="${x + 1}" cy="${y + 1.5}" rx="${r * 0.68}" ry="${r * 0.92}" fill="hsl(${(hue + 180) % 360},70%,45%)"/><ellipse cx="${x + 1}" cy="${y + 2.5}" rx="${r * 0.35}" ry="${r * 0.5}" fill="#120a1a"/><circle cx="${x - 2.5}" cy="${y - 3.5}" r="3" fill="#fff"/><circle cx="${x + 3}" cy="${y + 4.5}" r="1.5" fill="#fff"/>`).join(''); break;
      case 'sad': n = white(xL) + white(xR) + pupil(xL, r * 0.5, 0) + pupil(xR, r * 0.5, 0) + `<path d="M${xL - r} ${y - r - 2} L ${xL + r} ${y - r - 7}" stroke="${OL}" stroke-width="3.5" stroke-linecap="round"/><path d="M${xR + r} ${y - r - 2} L ${xR - r} ${y - r - 7}" stroke="${OL}" stroke-width="3.5" stroke-linecap="round"/><path class="tear" d="M${xR + 3} ${y + r} q -3 6 0 9 q 3 -3 0 -9" fill="#7ad0ff"/>`; break;
      case 'crazy': n = `<circle cx="${xL}" cy="${y - 1}" r="${r * 1.3}" fill="#fff" stroke="${OL}" stroke-width="2.6"/><circle cx="${xR}" cy="${y + 1}" r="${r * 0.75}" fill="#fff" stroke="${OL}" stroke-width="2.6"/><circle cx="${xL + 3}" cy="${y - 2}" r="2.4" fill="#1a0f22"/><circle cx="${xR - 1}" cy="${y + 2}" r="2" fill="#1a0f22"/>`; break;
      case 'tired': n = white(xL) + white(xR) + pupil(xL, r * 0.45) + pupil(xR, r * 0.45) + `<path d="M${xL - r} ${y + r + 2} q ${r} 5 ${r * 2} 0 M${xR - r} ${y + r + 2} q ${r} 5 ${r * 2} 0" stroke="hsl(${hue},40%,30%)" stroke-width="2.4" fill="none" opacity=".7"/>`; break;
      default: n = white(xL) + white(xR) + pupil(xL) + pupil(xR);
    }
    if (gl && ['round', 'angry', 'glasses', 'monocle', 'star', 'anime', 'sad', 'tired', 'cute', 'spiral', 'crazy'].includes(type)) {
      const dl = ((hue * 37) % 50) / 10;
      n += `<g class="lids" style="animation-delay:${dl.toFixed(1)}s">${[xL, xR].map(x => `<ellipse cx="${x}" cy="${y}" rx="${r + 2.5}" ry="${r + 2.5}" fill="${gl}"/><path d="M${x - r - 2} ${y + 1} Q ${x} ${y + 5} ${x + r + 2} ${y + 1}" stroke="${OL}" stroke-width="2.5" fill="none"/>`).join('')}</g>`;
    }
    if (brow === 'thick') n += `<path d="M${xL - r - 2} ${y - r - 4} h ${r * 2 + 2} M${xR - r} ${y - r - 4} h ${r * 2 + 2}" stroke="${OL}" stroke-width="5.5" stroke-linecap="round"/>`;
    if (brow === 'uni') n += `<path d="M${xL - r - 2} ${y - r - 3} Q ${cx} ${y - r - 9} ${xR + r + 2} ${y - r - 3}" stroke="${OL}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    if (brow === 'worried') n += `<path d="M${xL - r} ${y - r - 2} L ${xL + r} ${y - r - 7} M${xR + r} ${y - r - 2} L ${xR - r} ${y - r - 7}" stroke="${OL}" stroke-width="3.5" stroke-linecap="round"/>`;
    const hurt = `<g stroke="${OL}" stroke-width="4" stroke-linecap="round"><path d="M${xL - 6} ${y - 6} L ${xL + 5} ${y} L ${xL - 6} ${y + 6}"/><path d="M${xR + 6} ${y - 6} L ${xR - 5} ${y} L ${xR + 6} ${y + 6}"/></g>`;
    const happy = `<g stroke="${OL}" stroke-width="4.2" stroke-linecap="round" fill="none"><path d="M${xL - 7} ${y + 3} Q ${xL} ${y - 8} ${xL + 7} ${y + 3}"/><path d="M${xR - 7} ${y + 3} Q ${xR} ${y - 8} ${xR + 7} ${y + 3}"/></g>`;
    return `<g class="ex-n">${n}</g><g class="ex-h">${hurt}</g><g class="ex-j">${happy}</g>`;
  }

  function mouth(type, cx, y, OL, grx) {
    let n = '';
    switch (type) {
      case 'grin': n = `<path d="M${cx - 13} ${y - 3} Q ${cx} ${y + 13} ${cx + 13} ${y - 3} Z" fill="#fff" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><path d="M${cx - 12} ${y} L ${cx + 12} ${y}" stroke="${OL}" stroke-width="1.5"/>`; break;
      case 'fangs': n = `<path d="M${cx - 14} ${y - 3} Q ${cx} ${y + 13} ${cx + 14} ${y - 3} Z" fill="#5a1022" stroke="${OL}" stroke-width="3"/><path d="M${cx - 10} ${y - 2} l 3 7 l 3 -7 Z M${cx + 4} ${y - 2} l 3 7 l 3 -7 Z" fill="#fff"/>`; break;
      case 'o': n = `<ellipse cx="${cx}" cy="${y + 2}" rx="6" ry="7" fill="#5a1022" stroke="${OL}" stroke-width="3"/>`; break;
      case 'tongue': n = `<path d="M${cx - 12} ${y - 3} Q ${cx} ${y + 10} ${cx + 12} ${y - 3}" fill="#5a1022" stroke="${OL}" stroke-width="3"/><path d="M${cx - 3} ${y + 2} q 4 14 9 0" fill="#ff6b8a" stroke="${OL}" stroke-width="2.5"/>`; break;
      case 'flat': n = `<path d="M${cx - 9} ${y + 1} L ${cx + 9} ${y + 1}" stroke="${OL}" stroke-width="3.5" stroke-linecap="round"/>`; break;
      case 'mustache': n = `<path d="M${cx - 9} ${y + 3} Q ${cx} ${y + 10} ${cx + 9} ${y + 3}" stroke="${OL}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M${cx} ${y - 5} Q ${cx - 10} ${y - 9} ${cx - 20} ${y - 1} Q ${cx - 24} ${y + 4} ${cx - 28} ${y - 4} Q ${cx - 22} ${y + 6} ${cx - 12} ${y + 2} Q ${cx - 4} ${y} ${cx} ${y - 1} Q ${cx + 4} ${y} ${cx + 12} ${y + 2} Q ${cx + 22} ${y + 6} ${cx + 28} ${y - 4} Q ${cx + 24} ${y + 4} ${cx + 20} ${y - 1} Q ${cx + 10} ${y - 9} ${cx} ${y - 5} Z" fill="#3a2414" stroke="${OL}" stroke-width="1.5"/>`; break;
      case 'beard': n = `<path d="M${cx - grx + 6} ${y - 8} Q ${cx - grx} ${y + 30} ${cx} ${y + 44} Q ${cx + grx} ${y + 30} ${cx + grx - 6} ${y - 8} Q ${cx} ${y + 4} ${cx - grx + 6} ${y - 8} Z" fill="#eef0f4" stroke="${OL}" stroke-width="3"/><path d="M${cx - 8} ${y} Q ${cx} ${y + 6} ${cx + 8} ${y}" stroke="${OL}" stroke-width="3" fill="none" stroke-linecap="round"/>`; break;
      case 'buck': n = `<path d="M${cx - 12} ${y - 2} Q ${cx} ${y + 9} ${cx + 12} ${y - 2}" stroke="${OL}" stroke-width="3.5" fill="none" stroke-linecap="round"/><rect x="${cx - 6}" y="${y + 1}" width="5.5" height="8" rx="1.5" fill="#fff" stroke="${OL}" stroke-width="1.8"/><rect x="${cx + 0.5}" y="${y + 1}" width="5.5" height="8" rx="1.5" fill="#fff" stroke="${OL}" stroke-width="1.8"/>`; break;
      case 'kiss': n = `<path d="M${cx - 7} ${y + 1} Q ${cx - 3} ${y - 5} ${cx} ${y} Q ${cx + 3} ${y - 5} ${cx + 7} ${y + 1} Q ${cx} ${y + 9} ${cx - 7} ${y + 1} Z" fill="#ff3d7f" stroke="${OL}" stroke-width="2.4"/>`; break;
      case 'smug': n = `<path d="M${cx - 10} ${y + 3} Q ${cx + 2} ${y + 6} ${cx + 12} ${y - 4}" stroke="${OL}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`; break;
      case 'toothy': n = `<path d="M${cx - 16} ${y - 4} Q ${cx} ${y + 16} ${cx + 16} ${y - 4} Z" fill="#fff" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>${[-10, -5, 0, 5, 10].map(dx => `<path d="M${cx + dx} ${y - 4} V ${y + 8}" stroke="${OL}" stroke-width="1.3"/>`).join('')}`; break;
      case 'drool': n = `<path d="M${cx - 12} ${y - 3} Q ${cx} ${y + 12} ${cx + 12} ${y - 3} Z" fill="#5a1022" stroke="${OL}" stroke-width="3"/><path class="tear" d="M${cx + 8} ${y + 3} q -3 9 0 12 q 3 -3 0 -12" fill="#bfefff" stroke="${OL}" stroke-width="1"/>`; break;
      default: n = `<path d="M${cx - 11} ${y - 1} Q ${cx} ${y + 10} ${cx + 11} ${y - 1}" stroke="${OL}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
    }
    const hurt = `<path d="M${cx - 11} ${y + 4} q 4 -5 7 0 q 4 5 7 0 q 4 -5 7 0" stroke="${OL}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    const happy = `<path d="M${cx - 13} ${y - 3} Q ${cx} ${y + 16} ${cx + 13} ${y - 3} Z" fill="#5a1022" stroke="${OL}" stroke-width="3"/><path d="M${cx - 5} ${y + 5} q 5 5 10 0" fill="#ff6b8a"/>`;
    const keep = type === 'beard' || type === 'mustache';
    return `<g class="${keep ? '' : 'ex-n'}">${n}</g>${keep ? '' : `<g class="ex-h">${hurt}</g><g class="ex-j">${happy}</g>`}`;
  }

  function pattern(type, o) {
    const { cx, sw, shaftTop, shaftBottom, gry, armY, u, OL, dark, light, h, s, l } = o;
    const x0 = cx - sw / 2, y0 = shaftTop + gry + 4, y1 = shaftBottom;
    const ink = `hsl(${h},${Math.min(100, s + 10)}%,${Math.max(8, l - 28)}%)`;
    let out = '';
    switch (type) {
      case 'stripes': for (let y = y0 + 6; y < y1; y += 17) out += `<rect x="${x0}" y="${y}" width="${sw}" height="7" fill="${ink}" opacity=".35"/>`; break;
      case 'zigzag': { let d = ''; for (let y = y0 + 8; y < y1 - 6; y += 22) { d += `M${x0} ${y}`; for (let x = x0; x <= x0 + sw; x += 10) d += ` L ${x + 5} ${y + ((x - x0) / 10 % 2 ? 6 : -6)}`; } out = `<path d="${d}" stroke="hsl(${(h + 50) % 360},90%,60%)" stroke-width="4" fill="none" opacity=".75"/>`; break; }
      case 'spots': out = [[0.3, 0.15, 7], [0.7, 0.35, 5], [0.35, 0.6, 6], [0.72, 0.78, 8], [0.25, 0.88, 4]].map(([a, b, r]) => `<circle cx="${x0 + sw * a}" cy="${y0 + (y1 - y0) * b}" r="${r}" fill="${ink}" opacity=".45"/>`).join(''); break;
      case 'belly': out = `<ellipse cx="${cx + 3}" cy="${(y0 + y1) / 2 + 6}" rx="${sw * 0.3}" ry="${(y1 - y0) * 0.38}" fill="${light}" opacity=".55"/>`; break;
      case 'hearts': out = [[0.3, 0.2], [0.68, 0.48], [0.35, 0.78]].map(([a, b]) => { const x = x0 + sw * a, y = y0 + (y1 - y0) * b; return `<path d="M${x} ${y + 5} C ${x - 9} ${y - 2}, ${x - 4} ${y - 8}, ${x} ${y - 3} C ${x + 4} ${y - 8}, ${x + 9} ${y - 2}, ${x} ${y + 5} Z" fill="#ff5f9e" opacity=".8"/>`; }).join(''); break;
      case 'scales': for (let y = y0 + 4; y < y1; y += 12) for (let x = x0 + ((y / 12) % 2 ? 0 : 7); x < x0 + sw; x += 14) out += `<path d="M${x} ${y} q 7 9 14 0" stroke="${ink}" stroke-width="2" fill="none" opacity=".5"/>`; break;
      case 'stars': out = [[0.3, 0.25], [0.7, 0.5], [0.4, 0.8]].map(([a, b]) => { const x = x0 + sw * a, y = y0 + (y1 - y0) * b; return `<path d="M${x} ${y - 6} L ${x + 2} ${y - 2} L ${x + 6} ${y} L ${x + 2} ${y + 2} L ${x} ${y + 6} L ${x - 2} ${y + 2} L ${x - 6} ${y} L ${x - 2} ${y - 2} Z" fill="#fff6b0" opacity=".85"/>`; }).join(''); break;
      case 'tattoo': { const x = cx + 2, y = armY + 26; out = `<g opacity=".8"><path d="M${x} ${y + 9} C ${x - 14} ${y}, ${x - 8} ${y - 11}, ${x} ${y - 4} C ${x + 8} ${y - 11}, ${x + 14} ${y}, ${x} ${y + 9} Z" fill="#e0234f" stroke="#1d1430" stroke-width="1.6"/><rect x="${x - 16}" y="${y - 1}" width="32" height="8" rx="2" fill="#fff4d6" stroke="#1d1430" stroke-width="1.2"/><text x="${x}" y="${y + 5.5}" font-size="6.5" text-anchor="middle" font-family="Arial Black, sans-serif" fill="#1d1430">MAMAN</text></g>`; break; }
      default: return '';
    }
    return `<g clip-path="url(#${u}c)">${out}</g>`;
  }

  function accessory(type, o) {
    const { cx, sw, gcy, gry, armY, shaftBottom, OL, h, u } = o;
    const ny = gcy + gry + 3, S = `stroke="${OL}" stroke-width="3" stroke-linejoin="round"`;
    const comp = `hsl(${(h + 170) % 360},75%,55%)`;
    switch (type) {
      case 'scarf': return `<path d="M${cx - sw / 2 - 4} ${ny - 6} Q ${cx} ${ny + 4} ${cx + sw / 2 + 4} ${ny - 6} L ${cx + sw / 2 + 4} ${ny + 6} Q ${cx} ${ny + 16} ${cx - sw / 2 - 4} ${ny + 6} Z" fill="${comp}" ${S}/><path class="scarf-tail" d="M${cx - sw / 2 + 2} ${ny + 6} l -16 30 l 12 4 l 12 -30 Z" fill="${comp}" ${S}/><path d="M${cx - sw / 2 - 2} ${ny + 1} h ${sw + 4}" stroke="#fff" stroke-width="2" opacity=".5" stroke-dasharray="4 4"/>`;
      case 'bowtie': return `<g transform="translate(${cx} ${ny + 6})"><path d="M0 0 L -16 -9 L -16 9 Z M0 0 L 16 -9 L 16 9 Z" fill="${comp}" ${S}/><circle r="5" fill="${comp}" ${S}/></g>`;
      case 'tie': return `<g transform="translate(${cx} ${ny + 2})"><path d="M-6 0 H 6 L 3 6 L 9 40 L 0 50 L -9 40 L -3 6 Z" fill="${comp}" ${S}/><path d="M-5 16 L 6 12 M-6 28 L 7 24" stroke="#fff" stroke-width="2" opacity=".5"/></g>`;
      case 'necklace': return `<path d="M${cx - sw / 2 + 2} ${ny} Q ${cx} ${ny + 26} ${cx + sw / 2 - 2} ${ny}" stroke="#fff" stroke-width="3" fill="none" stroke-dasharray="1 5" stroke-linecap="round"/><path d="M${cx} ${ny + 14} l 6 8 l -6 8 l -6 -8 Z" fill="#7ad0ff" ${S}/>`;
      case 'chain': return `<path d="M${cx - sw / 2 + 2} ${ny} Q ${cx} ${ny + 30} ${cx + sw / 2 - 2} ${ny}" stroke="#ffc233" stroke-width="5" fill="none" stroke-dasharray="5 2"/><circle cx="${cx}" cy="${ny + 22}" r="9" fill="url(#${u}o)" ${S}/><text x="${cx}" y="${ny + 26}" font-size="11" text-anchor="middle" font-family="Arial Black, sans-serif" fill="#6a3d00">Z</text>`;
      case 'medal': return `<path d="M${cx - 8} ${ny} L ${cx - 2} ${armY + 18} L ${cx + 2} ${armY + 18} L ${cx + 8} ${ny}" fill="#2f6bff" ${S}/><circle cx="${cx}" cy="${armY + 24}" r="9" fill="url(#${u}o)" ${S}/><path d="M${cx} ${armY + 19} l 2 4 h 4 l -3 3 l 1 4 l -4 -2 l -4 2 l 1 -4 l -3 -3 h 4 Z" fill="#fff6b0"/>`;
      case 'belt': { const by = shaftBottom - 22; return `<rect x="${cx - sw / 2 - 1}" y="${by}" width="${sw + 2}" height="11" fill="#2b1d1a" ${S}/><rect x="${cx - 8}" y="${by - 2}" width="16" height="15" rx="3" fill="url(#${u}o)" ${S}/>`; }
      case 'collar': return `<rect x="${cx - sw / 2 - 2}" y="${ny - 3}" width="${sw + 4}" height="10" rx="4" fill="#2b1d2a" ${S}/>${[-0.35, 0, 0.35].map(k => `<path d="M${cx + sw * k - 4} ${ny + 7} l 4 9 l 4 -9 Z" fill="#cfd8e3" stroke="${OL}" stroke-width="1.8"/>`).join('')}`;
      case 'flowerlei': return [-0.42, -0.2, 0.02, 0.24, 0.44].map((k, i) => `<circle cx="${cx + sw * k}" cy="${ny + 4 + Math.abs(k) * -10 + 8}" r="6" fill="${['#ff6fa3', '#ffd23f', '#7ad0ff', '#ff8a3d', '#b77bff'][i]}" ${S}/>`).join('');
      default: return '';
    }
  }


  /* ---------- Illustration d'un objet seul (même dessin que sur le Zob) ---------- */
  G.itemSVG = function (id) {
    const I = G.ITEMS[id]; if (!I || !I.lk) return '';
    const [k, v] = I.lk, u = 'it' + (++UID), OL = '#23153f';
    const defs = `<defs><linearGradient id="${u}m" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#eef3f8"/><stop offset="1" stop-color="#8d9aab"/></linearGradient><linearGradient id="${u}o" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffe680"/><stop offset="1" stop-color="#e09a12"/></linearGradient></defs>`;
    let body = '', vb = '0 0 100 100';
    if (k === 'hat') { body = hat2(v, 50, 70, 30, 24, 46, OL, u, '#ffb3c8', '#c26a8a', '#ffe0ec'); vb = '0 -10 100 100'; }
    else if (k === 'weapon') { body = weapon2(v, 50, 86, u, OL, 1); vb = '0 0 100 110'; }
    else if (k === 'acc') { body = `<path d="M28 20 h44 v40 h-44 Z" fill="rgba(255,255,255,.08)"/>` + accessory(v, { cx: 50, sw: 44, gcy: 20, gry: 6, armY: 38, shaftBottom: 92, OL, h: 300, u }); vb = '10 10 80 80'; }
    else if (k === 'cape') { body = `<path d="M36 20 Q 10 70 16 92 L 84 92 Q 90 70 64 20 Z" fill="#c0163f" stroke="${OL}" stroke-width="3.5"/><path d="M38 28 Q 50 36 62 28" stroke="#ffd23f" stroke-width="5" fill="none"/>`; }
    else if (k === 'glasses') { body = glasses(v, 50, 50, 16, 9, OL); vb = '10 20 80 60'; }
    else if (k === 'earring') { body = `<circle cx="50" cy="44" r="14" fill="none" stroke="#ffd23f" stroke-width="6"/><circle cx="50" cy="60" r="6" fill="#ff5fd0" stroke="${OL}" stroke-width="2.5"/>`; }
    else if (k === 'shoe') { body = shoe(v, 50, 66, OL, 1, u); vb = '18 26 64 56'; }
    return `<svg class="iart" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${defs}${body}</svg>`;
  };

  /* ---------- Équipements supplémentaires (calques) ---------- */
  function hat2(type, cx, cy, rx, ry, top, OL, u, body, dark, light) {
    const S = `stroke="${OL}" stroke-width="3.5" stroke-linejoin="round"`;
    switch (type) {
      case 'slip': case 'slipneant': {
        const c = type === 'slip' ? '#f4f6ff' : '#1b1240', b = type === 'slip' ? '#3b6dff' : '#b77bff';
        return `<path d="M${cx - rx - 6} ${cy - ry * 0.35} Q ${cx - rx - 2} ${top - 18} ${cx} ${top - 20} Q ${cx + rx + 2} ${top - 18} ${cx + rx + 6} ${cy - ry * 0.35} L ${cx + rx * 0.45} ${cy - ry * 0.55} Q ${cx} ${top + 6} ${cx - rx * 0.45} ${cy - ry * 0.55} Z" fill="${c}" ${S}/><rect x="${cx - rx - 8}" y="${cy - ry * 0.45}" width="${rx * 2 + 16}" height="9" rx="4" fill="${b}" ${S}/>` + (type === 'slipneant' ? [[-0.4, -0.95], [0.3, -1.1], [0.05, -0.8]].map(([a, bb]) => `<circle cx="${cx + rx * a}" cy="${cy + ry * bb}" r="2.4" fill="#fff6b0"/>`).join('') : `<circle cx="${cx + rx * 0.3}" cy="${top - 6}" r="4" fill="#ff6b9d"/>`);
      }
      case 'unicorn': return `<path d="M${cx - 8} ${top + 4} L ${cx + 6} ${top - 50} L ${cx + 10} ${top + 4} Z" fill="#fff3a0" ${S}/><path d="M${cx - 4} ${top - 8} l 12 -6 M${cx - 1} ${top - 22} l 10 -5 M${cx + 2} ${top - 36} l 7 -4" stroke="#e0a012" stroke-width="2.5"/>`;
      default: return hat(type, cx, cy, rx, ry, top, OL, u, body, dark, light);
    }
  }
  function weapon2(type, x, y, u, OL, dir) {
    const S = `stroke="${OL}" stroke-width="3" stroke-linejoin="round"`;
    switch (type) {
      case 'bracelet': return `<ellipse cx="${x}" cy="${y - 6}" rx="11" ry="5" fill="none" stroke="${OL}" stroke-width="7"/><ellipse cx="${x}" cy="${y - 6}" rx="11" ry="5" fill="none" stroke="#ffc233" stroke-width="4"/>`;
      case 'ring': return `<circle cx="${x}" cy="${y}" r="6" fill="none" stroke="#ffc233" stroke-width="4"/><path class="orb" d="M${x} ${y - 16} l 6 7 l -6 7 l -6 -7 Z" fill="#ff4d7a" ${S}/>`;
      case 'spray': return `<g transform="translate(${x} ${y - 8}) rotate(${dir > 0 ? 12 : -12})"><rect x="-8" y="-26" width="16" height="34" rx="5" fill="#ff5a1f" ${S}/><rect x="-5" y="-34" width="10" height="9" rx="2" fill="#dfe8ff" ${S}/><path d="M-4 -14 h 8" stroke="#ffe066" stroke-width="3"/></g>`;
      case 'dumbbell': return `<g transform="translate(${x} ${y})"><rect x="-22" y="-4" width="44" height="8" rx="3" fill="#a9b8cc" ${S}/><rect x="-28" y="-12" width="10" height="24" rx="3" fill="#ff6fa8" ${S}/><rect x="18" y="-12" width="10" height="24" rx="3" fill="#ff6fa8" ${S}/></g>`;
      case 'spikyshield': return `<g transform="translate(${x + 6 * dir} ${y + 2})"><circle r="22" fill="#5a2a6e" ${S}/>${Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5; return `<path d="M${Math.cos(a) * 20} ${Math.sin(a) * 20} L ${Math.cos(a) * 32} ${Math.sin(a) * 32}" stroke="#1d1430" stroke-width="4" stroke-linecap="round"/>`; }).join('')}<circle r="8" fill="#b77bff" ${S}/></g>`;
      case 'hourglass': return `<g transform="translate(${x} ${y - 14})"><path d="M-12 -18 h 24 M-12 18 h 24" stroke="#8a5a2b" stroke-width="6" stroke-linecap="round"/><path d="M-9 -16 Q 0 0 -9 16 H 9 Q 0 0 9 -16 Z" fill="#dff6ff" ${S}/><path d="M-5 13 Q 0 4 5 13 Z" fill="#ffc233"/></g>`;
      case 'pill': return `<g transform="translate(${x} ${y - 10}) rotate(${dir > 0 ? -35 : 35})"><rect x="-9" y="-22" width="18" height="44" rx="9" fill="#4f8bff" ${S}/><path d="M-9 0 h 18 v 13 a 9 9 0 0 1 -18 0 Z" fill="#fff"/><rect x="-9" y="-22" width="18" height="44" rx="9" fill="none" ${S}/></g>`;
      case 'dentures': return `<g transform="translate(${x} ${y - 8})"><path d="M-18 -4 Q 0 -18 18 -4 Q 0 4 -18 -4 Z" fill="#ff7fa3" ${S}/><path d="M-18 2 Q 0 16 18 2 Q 0 -6 -18 2 Z" fill="#ff7fa3" ${S}/>${[-10, -4, 2, 8].map(dx => `<rect x="${dx}" y="-7" width="5" height="6" rx="1" fill="#fff"/>`).join('')}</g>`;
      case 'woodsword': return weapon('sword', x, y, u, OL, dir).replace(/url\(#\w+m\)/, '#c98b4f');
      case 'goldsword': return weapon('sword', x, y, u, OL, dir).replace(/url\(#\w+m\)/, `url(#${u}o)`);
      case 'woodshield': return `<g transform="translate(${x + 6 * dir} ${y + 4})"><circle r="22" fill="#a86b33" ${S}/><circle r="22" fill="none" stroke="#6b4310" stroke-width="3" stroke-dasharray="4 6"/><circle r="6" fill="#a9b8cc" ${S}/></g>`;
      case 'royalshield': return weapon('shield', x, y, u, OL, dir).replace(/url\(#\w+m\)/, `url(#${u}o)`).replace('#2f6bff', '#c0163f');
      default: return weapon(type, x, y, u, OL, dir);
    }
  }
  function glasses(type, cx, y, dx, r, OL) {
    const xL = cx - dx, xR = cx + dx;
    switch (type) {
      case 'sun': return `<path d="M${xL - r - 6} ${y - 6} L ${xR + r + 6} ${y - 6} L ${xR + r + 3} ${y + 4} Q ${xR} ${y + 11} ${xR - r + 1} ${y + 4} L ${cx + 3} ${y - 1} L ${cx - 3} ${y - 1} L ${xL + r - 1} ${y + 4} Q ${xL} ${y + 11} ${xL - r - 3} ${y + 4} Z" fill="#14101f" stroke="${OL}" stroke-width="2"/><path d="M${xL - r} ${y - 3} l 7 0 M${xR - r} ${y - 3} l 7 0" stroke="#7ad0ff" stroke-width="2.5" stroke-linecap="round"/>`;
      case 'round': return `<g fill="rgba(200,240,255,.25)" stroke="#2b2b3b" stroke-width="3.2"><circle cx="${xL}" cy="${y}" r="${r + 4}"/><circle cx="${xR}" cy="${y}" r="${r + 4}"/></g><path d="M${xL + r + 4} ${y} L ${xR - r - 4} ${y}" stroke="#2b2b3b" stroke-width="3"/>`;
      case 'monocle': return `<circle cx="${xR}" cy="${y}" r="${r + 4}" fill="rgba(255,240,180,.2)" stroke="#e8b800" stroke-width="3"/><path d="M${xR + r + 3} ${y + 3} q 6 18 -4 34" stroke="#e8b800" stroke-width="1.8" fill="none"/>`;
      case 'visor': return `<rect x="${xL - r - 6}" y="${y - 7}" width="${(dx + r + 6) * 2}" height="14" rx="7" fill="#1a1020" stroke="${OL}" stroke-width="2.5"/><rect class="scan" x="${xL - r - 2}" y="${y - 3}" width="${(dx + r + 2) * 2}" height="6" rx="3" fill="#3dffd0"/>`;
      default: return '';
    }
  }
  function shoe(type, x, y, OL, dir, u) {
    const S = `stroke="${OL}" stroke-width="3" stroke-linejoin="round"`;
    const base = (fill, h = 12) => `<path d="M${x - 15} ${y + 5} Q ${x - 17} ${y - h} ${x - 4} ${y - h} L ${x + 4} ${y - h} Q ${x + 10} ${y - 4} ${x + 17} ${y - 2} Q ${x + 20} ${y + 6} ${x + 12} ${y + 7} L ${x - 13} ${y + 7} Z" fill="${fill}" ${S} transform="${dir < 0 ? `translate(${2 * x} 0) scale(-1 1)` : ''}"/>`;
    switch (type) {
      case 'sock': return `<rect x="${x - 9}" y="${y - 26}" width="18" height="24" rx="5" fill="#f4f6ff" ${S}/><path d="M${x - 9} ${y - 20} h 18 M${x - 9} ${y - 14} h 18" stroke="#ff4d7a" stroke-width="3"/>` + base('#f4f6ff', 8);
      case 'sneaker': return base('#3dffd0') + `<path d="M${x - 14} ${y + 5} h 28" stroke="#fff" stroke-width="3"/><circle cx="${x}" cy="${y - 6}" r="2.5" fill="#ff4d7a"/>`;
      case 'boot': return `<rect x="${x - 10}" y="${y - 24}" width="20" height="22" rx="4" fill="#7a4a24" ${S}/>` + base('#7a4a24') + `<path d="M${x - 14} ${y + 5} h 28" stroke="#3b2414" stroke-width="3"/>`;
      case 'sandal': return `<path d="M${x - 16} ${y + 6} h 32" stroke="${OL}" stroke-width="7" stroke-linecap="round"/><path d="M${x - 16} ${y + 6} h 32" stroke="#ffc93c" stroke-width="4" stroke-linecap="round"/><path d="M${x - 6} ${y + 4} l 6 -9 l 6 9" stroke="#ff6a3d" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
      case 'skate': return base('#ff6fa8') + `<path d="M${x - 14} ${y + 11} h 28" stroke="${OL}" stroke-width="3"/><circle cx="${x - 9}" cy="${y + 14}" r="3.5" fill="#ffe066" ${S}/><circle cx="${x + 9}" cy="${y + 14}" r="3.5" fill="#ffe066" ${S}/>`;
      case 'slipper': return base('#ffb3d1', 10) + `<ellipse cx="${x + dir * 4}" cy="${y - 10}" rx="4" ry="9" fill="#ffb3d1" ${S} transform="rotate(${-dir * 20} ${x + dir * 4} ${y - 10})"/><circle cx="${x + dir * 6}" cy="${y - 2}" r="2" fill="${OL}"/>`;
      case 'cowboyboot': return `<path d="M${x - 10} ${y - 26} h 20 l -2 22 h -16 Z" fill="#a86b33" ${S}/>` + base('#a86b33') + `<path d="M${x - 6} ${y - 18} q 6 6 12 0" stroke="#ffc233" stroke-width="2.5" fill="none"/><circle cx="${x - dir * 15}" cy="${y + 4}" r="3" fill="#dfe8ff" ${S}/>`;
      case 'winged': case 'wingedgold': { const c = type === 'winged' ? '#fff' : '#ffd36e'; return base(type === 'winged' ? '#4fc3ff' : '#ffc93c') + `<path d="M${x - dir * 8} ${y - 8} q ${-dir * 14} -16 ${-dir * 22} -8 q ${dir * 8} 2 ${dir * 6} 6 q ${-dir * 10} -2 ${-dir * 14} 4 q ${dir * 8} 0 ${dir * 30} -2 Z" fill="${c}" ${S}/>`; }
      case 'armored': return `<rect x="${x - 11}" y="${y - 24}" width="22" height="22" rx="3" fill="url(#${u}m)" ${S}/>` + base(`url(#${u}m)`) + `<path d="M${x - 11} ${y - 16} h 22 M${x - 11} ${y - 9} h 22" stroke="${OL}" stroke-width="2"/>`;
      case 'void': return base('#1b1240', 10) + `<circle cx="${x - 4}" cy="${y - 2}" r="1.8" fill="#fff6b0"/><circle cx="${x + 6}" cy="${y + 2}" r="1.4" fill="#b77bff"/>`;
      default: return base('#3a2a4a');
    }
  }

  function hat(type, cx, cy, rx, ry, top, OL, u, body, dark, light) {
    const S = `stroke="${OL}" stroke-width="3.5" stroke-linejoin="round"`;
    switch (type) {
      case 'helmet': return `<path d="M${cx - rx - 4} ${cy - ry * 0.15} Q ${cx - rx - 4} ${top - 14} ${cx} ${top - 16} Q ${cx + rx + 4} ${top - 14} ${cx + rx + 4} ${cy - ry * 0.15} Z" fill="url(#${u}m)" ${S}/><rect x="${cx - rx - 6}" y="${cy - ry * 0.32}" width="${rx * 2 + 12}" height="9" rx="4" fill="#aab4c2" ${S}/><path d="M${cx} ${top - 15} q 8 -22 26 -18 q -6 14 -24 20" fill="#e33b4f" ${S}/>`;
      case 'viking': return hat('helmet', cx, cy, rx, ry, top, OL, u).replace(/<path d="M\S+ \S+ q 8 -22[^>]+>/, '') + `<path d="M${cx - rx} ${cy - ry * 0.4} q -26 -6 -24 -42 q 10 22 30 26 Z" fill="#f3ead0" ${S}/><path d="M${cx + rx} ${cy - ry * 0.4} q 26 -6 24 -42 q -10 22 -30 26 Z" fill="#f3ead0" ${S}/>`;
      case 'crown': return `<path d="M${cx - rx + 4} ${top + 10} L ${cx - rx} ${top - 22} L ${cx - rx * 0.5} ${top - 6} L ${cx} ${top - 30} L ${cx + rx * 0.5} ${top - 6} L ${cx + rx} ${top - 22} L ${cx + rx - 4} ${top + 10} Z" fill="url(#${u}o)" ${S}/><circle cx="${cx}" cy="${top}" r="5" fill="#e3193f" stroke="${OL}" stroke-width="2"/><circle cx="${cx - rx * 0.55}" cy="${top + 3}" r="3.5" fill="#2bb5ff"/><circle cx="${cx + rx * 0.55}" cy="${top + 3}" r="3.5" fill="#2bb5ff"/>`;
      case 'wizard': return `<path d="M${cx - rx - 2} ${top + 10} Q ${cx - 6} ${top - 40} ${cx + 30} ${top - 66} Q ${cx + 14} ${top - 30} ${cx + rx + 2} ${top + 10} Z" fill="#4b2fa6" ${S}/><ellipse cx="${cx}" cy="${top + 10}" rx="${rx + 16}" ry="9" fill="#3a2387" ${S}/><path d="M${cx + 2} ${top - 22} l 3 7 l 7 1 l -5 5 l 1 7 l -6 -3 l -6 3 l 1 -7 l -5 -5 l 7 -1 Z" fill="#ffd23f"/>`;
      case 'headband': return `<rect x="${cx - rx}" y="${cy - ry * 0.62}" width="${rx * 2}" height="9" fill="#e5283f" ${S}/><path d="M${cx - rx} ${cy - ry * 0.55} q -18 -2 -30 12 M${cx - rx} ${cy - ry * 0.45} q -14 6 -24 22" stroke="#e5283f" stroke-width="6" stroke-linecap="round" fill="none"/>`;
      case 'ninja': return `<rect x="${cx - rx}" y="${cy - ry * 0.62}" width="${rx * 2}" height="10" fill="#1d1430" ${S}/><path d="M${cx - rx} ${cy - ry * 0.55} q -18 -2 -30 12 M${cx - rx} ${cy - ry * 0.45} q -14 6 -24 22" stroke="#1d1430" stroke-width="6" stroke-linecap="round" fill="none"/><circle cx="${cx}" cy="${cy - ry * 0.52}" r="4" fill="#c0c6d4"/>`;
      case 'tophat': return `<rect x="${cx - rx * 0.62}" y="${top - 46}" width="${rx * 1.24}" height="50" rx="3" fill="#1b1424" ${S}/><rect x="${cx - rx * 0.62}" y="${top - 12}" width="${rx * 1.24}" height="9" fill="#c4163a"/><ellipse cx="${cx}" cy="${top + 4}" rx="${rx + 10}" ry="7" fill="#1b1424" ${S}/>`;
      case 'beret': return `<ellipse cx="${cx - 6}" cy="${top + 2}" rx="${rx + 8}" ry="13" fill="#d12a4a" ${S} transform="rotate(-10 ${cx} ${top})"/><circle cx="${cx - 4}" cy="${top - 11}" r="4" fill="#d12a4a" ${S}/>`;
      case 'halo': return `<ellipse class="halo" cx="${cx}" cy="${top - 18}" rx="${rx * 0.85}" ry="8" fill="none" stroke="#ffe066" stroke-width="6"/><ellipse cx="${cx}" cy="${top - 18}" rx="${rx * 0.85}" ry="8" fill="none" stroke="#fff8c4" stroke-width="2"/>`;
      case 'horns': return `<path d="M${cx - rx * 0.6} ${top + 8} q -18 -10 -12 -40 q 4 22 22 30 Z" fill="#d81f33" ${S}/><path d="M${cx + rx * 0.6} ${top + 8} q 18 -10 12 -40 q -4 22 -22 30 Z" fill="#d81f33" ${S}/>`;
      case 'cap': return `<path d="M${cx - rx - 2} ${cy - ry * 0.25} Q ${cx - rx} ${top - 10} ${cx} ${top - 12} Q ${cx + rx} ${top - 10} ${cx + rx + 2} ${cy - ry * 0.25} Z" fill="#2f7bff" ${S}/><path d="M${cx + rx * 0.2} ${cy - ry * 0.3} Q ${cx + rx + 30} ${cy - ry * 0.45} ${cx + rx + 34} ${cy - ry * 0.12} L ${cx + rx * 0.2} ${cy - ry * 0.12} Z" fill="#1e5bd6" ${S}/><circle cx="${cx}" cy="${top - 11}" r="4" fill="#1e5bd6" ${S}/>`;
      case 'captain': return `<path d="M${cx - rx - 6} ${cy - ry * 0.35} Q ${cx - rx - 12} ${top - 22} ${cx} ${top - 26} Q ${cx + rx + 12} ${top - 22} ${cx + rx + 6} ${cy - ry * 0.35} Z" fill="#fff" ${S}/><rect x="${cx - rx - 4}" y="${cy - ry * 0.5}" width="${rx * 2 + 8}" height="12" fill="#1c2c6b" ${S}/><path d="M${cx - rx} ${cy - ry * 0.2} Q ${cx} ${cy + ry * 0.05} ${cx + rx} ${cy - ry * 0.2}" fill="#111" ${S}/><path d="M${cx} ${top - 14} v 14 M${cx - 6} ${top - 4} q 6 6 12 0 M${cx - 5} ${top - 10} h 10" stroke="#ffc233" stroke-width="3" fill="none"/>`;
      case 'nurse': return `<path d="M${cx - rx * 0.75} ${top + 6} L ${cx - rx * 0.6} ${top - 16} L ${cx + rx * 0.6} ${top - 16} L ${cx + rx * 0.75} ${top + 6} Z" fill="#fff" ${S}/><path d="M${cx - 3} ${top - 13} h 6 v 5 h 5 v 6 h -5 v 5 h -6 v -5 h -5 v -6 h 5 Z" fill="#ff2e4d"/>`;
      case 'mohawk': return `<path d="M${cx - rx * 0.5} ${top + 6} L ${cx - rx * 0.45} ${top - 22} L ${cx - rx * 0.2} ${top - 2} L ${cx - 4} ${top - 34} L ${cx + 8} ${top - 2} L ${cx + rx * 0.32} ${top - 28} L ${cx + rx * 0.5} ${top + 6} Z" fill="#ff2fa0" ${S}/>`;
      case 'afro': return '';
      case 'party': return `<path d="M${cx - 18} ${top + 6} L ${cx + 8} ${top - 52} L ${cx + 24} ${top + 4} Z" fill="#33d6a6" ${S}/><path d="M${cx - 9} ${top - 14} L ${cx + 18} ${top - 12} M${cx - 2} ${top - 32} L ${cx + 14} ${top - 30}" stroke="#ffd23f" stroke-width="5"/><circle cx="${cx + 8}" cy="${top - 54}" r="7" fill="#ff4f8b" ${S}/>`;
      case 'flower': return `<g transform="translate(${cx + rx * 0.7} ${top + 4})">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-10" rx="7" ry="10" fill="#ff7fc3" stroke="${OL}" stroke-width="2.5" transform="rotate(${a})"/>`).join('')}<circle r="6" fill="#ffd23f" stroke="${OL}" stroke-width="2.5"/></g>`;
      case 'antlers': return `<g stroke="#7a4a24" stroke-width="7" stroke-linecap="round" fill="none"><path d="M${cx - rx * 0.5} ${top + 6} q -8 -26 -30 -40 M${cx - rx * 0.5 - 12} ${top - 18} q -16 -2 -22 -14"/><path d="M${cx + rx * 0.5} ${top + 6} q 8 -26 30 -40 M${cx + rx * 0.5 + 12} ${top - 18} q 16 -2 22 -14"/></g>`;
      case 'antenna': return `<g stroke="${OL}" stroke-width="3.5"><path d="M${cx - 10} ${top + 2} L ${cx - 22} ${top - 30}"/><path d="M${cx + 10} ${top + 2} L ${cx + 22} ${top - 30}"/></g><circle class="blink" cx="${cx - 22}" cy="${top - 32}" r="6" fill="#ff3d6e" stroke="${OL}" stroke-width="2.5"/><circle class="blink" style="animation-delay:.5s" cx="${cx + 22}" cy="${top - 32}" r="6" fill="#3dd6ff" stroke="${OL}" stroke-width="2.5"/>`;
      case 'beanie': return `<path d="M${cx - rx - 2} ${cy - ry * 0.25} Q ${cx - rx} ${top - 18} ${cx} ${top - 20} Q ${cx + rx} ${top - 18} ${cx + rx + 2} ${cy - ry * 0.25} Z" fill="#ff8a3d" ${S}/><rect x="${cx - rx - 4}" y="${cy - ry * 0.45}" width="${rx * 2 + 8}" height="12" rx="5" fill="#ffd23f" ${S}/><circle cx="${cx}" cy="${top - 22}" r="9" fill="#fff" ${S}/>`;
      case 'hardhat': return `<path d="M${cx - rx - 2} ${cy - ry * 0.3} Q ${cx - rx} ${top - 14} ${cx} ${top - 16} Q ${cx + rx} ${top - 14} ${cx + rx + 2} ${cy - ry * 0.3} Z" fill="#ffc21a" ${S}/><rect x="${cx - rx - 10}" y="${cy - ry * 0.4}" width="${rx * 2 + 20}" height="8" rx="4" fill="#ffb000" ${S}/><circle cx="${cx}" cy="${top - 4}" r="7" fill="#fffbe0" stroke="${OL}" stroke-width="2.5"/><path d="M${cx} ${top - 4} L ${cx + 90} ${top - 30} L ${cx + 90} ${top + 22} Z" fill="#fff6a8" opacity=".18"/>`;
      case 'cowboy': return `<path d="M${cx - rx - 24} ${top + 4} Q ${cx} ${top + 22} ${cx + rx + 24} ${top + 4} Q ${cx} ${top + 10} ${cx - rx - 24} ${top + 4} Z" fill="#8a5a2b" ${S}/><path d="M${cx - rx * 0.7} ${top + 6} Q ${cx - rx * 0.8} ${top - 30} ${cx} ${top - 24} Q ${cx + rx * 0.8} ${top - 30} ${cx + rx * 0.7} ${top + 6} Z" fill="#a06a36" ${S}/><rect x="${cx - rx * 0.7}" y="${top - 4}" width="${rx * 1.4}" height="7" fill="#3a2414"/>`;
      case 'laurel': return `<g fill="#6ccf4a" stroke="${OL}" stroke-width="2">${[-1, 1].map(sd => [0, 1, 2, 3].map(i => `<ellipse cx="${cx + sd * (rx * 0.9 - i * 7)}" cy="${top + 14 - i * 8}" rx="8" ry="4.5" transform="rotate(${sd * (40 + i * 18)} ${cx + sd * (rx * 0.9 - i * 7)} ${top + 14 - i * 8})"/>`).join('')).join('')}</g>`;
      case 'ears': return `<path d="M${cx - rx + 2} ${top + 10} Q ${cx - rx - 26} ${top + 6} ${cx - rx - 16} ${cy + 26} Q ${cx - rx - 4} ${cy + 14} ${cx - rx + 8} ${top + 18} Z" fill="#8a5a33" ${S}/><path d="M${cx + rx - 2} ${top + 10} Q ${cx + rx + 26} ${top + 6} ${cx + rx + 16} ${cy + 26} Q ${cx + rx + 4} ${cy + 14} ${cx + rx - 8} ${top + 18} Z" fill="#8a5a33" ${S}/>`;
      case 'sombrero': return `<ellipse cx="${cx}" cy="${top + 6}" rx="${rx + 34}" ry="12" fill="#e8b84a" ${S}/><path d="M${cx - rx * 0.6} ${top + 6} Q ${cx - rx * 0.5} ${top - 34} ${cx} ${top - 36} Q ${cx + rx * 0.5} ${top - 34} ${cx + rx * 0.6} ${top + 6} Z" fill="#f0c860" ${S}/><path d="M${cx - rx - 26} ${top + 6} h ${rx * 2 + 52}" stroke="#d6283f" stroke-width="3" stroke-dasharray="6 5"/><path d="M${cx - rx * 0.55} ${top - 4} h ${rx * 1.1}" stroke="#2f9e5a" stroke-width="5"/>`;
      case 'pirate': return `<path d="M${cx - rx - 14} ${top + 8} Q ${cx} ${top - 6} ${cx + rx + 14} ${top + 8} Q ${cx + rx} ${top - 30} ${cx} ${top - 30} Q ${cx - rx} ${top - 30} ${cx - rx - 14} ${top + 8} Z" fill="#1b1424" ${S}/><circle cx="${cx}" cy="${top - 12}" r="7" fill="#fff"/><path d="M${cx - 6} ${top - 3} l 12 -6 M${cx + 6} ${top - 3} l -12 -6" stroke="#fff" stroke-width="2.5"/>`;
      case 'chef': return `<rect x="${cx - rx * 0.7}" y="${top - 10}" width="${rx * 1.4}" height="18" fill="#fff" ${S}/>${[-0.5, 0, 0.5].map(k => `<circle cx="${cx + rx * k}" cy="${top - 22}" r="${rx * 0.42}" fill="#fff" ${S}/>`).join('')}<rect x="${cx - rx * 0.68}" y="${top - 16}" width="${rx * 1.36}" height="10" fill="#fff"/>`;
      case 'santa': return `<path d="M${cx - rx - 2} ${top + 8} Q ${cx} ${top - 50} ${cx + rx + 26} ${top - 6} L ${cx + rx + 2} ${top + 8} Z" fill="#e0233f" ${S}/><rect x="${cx - rx - 6}" y="${top + 2}" width="${rx * 2 + 12}" height="12" rx="6" fill="#fff" ${S}/><circle cx="${cx + rx + 26}" cy="${top - 6}" r="8" fill="#fff" ${S}/>`;
      case 'propeller': return `<path d="M${cx - rx * 0.8} ${top + 8} Q ${cx} ${top - 22} ${cx + rx * 0.8} ${top + 8} Z" fill="#ffd23f" ${S}/><path d="M${cx - rx * 0.4} ${top - 3} Q ${cx} ${top - 14} ${cx + rx * 0.4} ${top - 3}" stroke="#d6283f" stroke-width="6" fill="none"/><rect x="${cx - 2}" y="${top - 22}" width="4" height="10" fill="${OL}"/><g class="prop"><ellipse cx="${cx - 14}" cy="${top - 23}" rx="14" ry="4" fill="#3db5ff" ${S}/><ellipse cx="${cx + 14}" cy="${top - 23}" rx="14" ry="4" fill="#ff4f8b" ${S}/></g>`;
      case 'graduation': return `<path d="M${cx - rx * 0.7} ${top + 4} Q ${cx} ${top + 14} ${cx + rx * 0.7} ${top + 4} L ${cx + rx * 0.7} ${top - 8} L ${cx - rx * 0.7} ${top - 8} Z" fill="#1b1424" ${S}/><path d="M${cx - rx - 12} ${top - 12} L ${cx} ${top - 24} L ${cx + rx + 12} ${top - 12} L ${cx} ${top} Z" fill="#241a34" ${S}/><path d="M${cx + 10} ${top - 14} q 18 4 18 24" stroke="#ffd23f" stroke-width="3" fill="none"/><circle cx="${cx + 28}" cy="${top + 12}" r="4" fill="#ffd23f"/>`;
      case 'bunny': return `<ellipse cx="${cx - 14}" cy="${top - 26}" rx="9" ry="28" fill="#fff" ${S} transform="rotate(-12 ${cx - 14} ${top - 26})"/><ellipse cx="${cx + 14}" cy="${top - 26}" rx="9" ry="28" fill="#fff" ${S} transform="rotate(12 ${cx + 14} ${top - 26})"/><ellipse cx="${cx - 14}" cy="${top - 26}" rx="4" ry="19" fill="#ffb3cf" transform="rotate(-12 ${cx - 14} ${top - 26})"/><ellipse cx="${cx + 14}" cy="${top - 26}" rx="4" ry="19" fill="#ffb3cf" transform="rotate(12 ${cx + 14} ${top - 26})"/>`;
      case 'prepuce': return `<path d="M${cx - rx - 3} ${cy - ry * 0.25} Q ${cx - rx - 2} ${top - 8} ${cx} ${top - 12} Q ${cx + rx + 2} ${top - 8} ${cx + rx + 3} ${cy - ry * 0.25} q -6 6 -12 0 q -6 6 -12 0 q -6 6 -12 0 q -6 6 -12 0 q -6 6 -12 0 q -6 6 -12 0 Z" fill="${body}" ${S}/><path d="M${cx - 6} ${top - 10} q 6 -16 12 0" fill="${body}" ${S}/><path d="M${cx - rx * 0.5} ${top + 4} q 10 4 20 0" stroke="${dark}" stroke-width="2.5" fill="none"/>`;
      default: return '';
    }
  }

  function weapon(type, x, y, u, OL, dir) {
    const S = `stroke="${OL}" stroke-width="3" stroke-linejoin="round"`;
    switch (type) {
      case 'shield': return `<g transform="translate(${x + 6} ${y + 4})"><path d="M-22 -24 L 22 -24 L 22 2 Q 22 22 0 32 Q -22 22 -22 2 Z" fill="url(#${u}m)" ${S}/><path d="M-14 -16 L 14 -16 L 14 2 Q 14 15 0 22 Q -14 15 -14 2 Z" fill="#2f6bff"/><path d="M0 -12 v 26 M -9 -2 h 18" stroke="#ffd23f" stroke-width="4"/></g>`;
      case 'sword': return `<g transform="translate(${x} ${y}) rotate(-20)"><rect x="-4" y="-70" width="8" height="64" fill="url(#${u}m)" ${S}/><rect x="-14" y="-8" width="28" height="7" rx="3" fill="#ffc233" ${S}/><rect x="-3.5" y="-1" width="7" height="16" rx="3" fill="#6a3d1f" ${S}/></g>`;
      case 'axe': return `<g transform="translate(${x} ${y}) rotate(-15)"><rect x="-3.5" y="-58" width="7" height="74" rx="3" fill="#7a4a24" ${S}/><path d="M2 -56 Q 34 -60 34 -34 Q 34 -14 2 -20 Z" fill="url(#${u}m)" ${S}/></g>`;
      case 'dagger': return `<g transform="translate(${x} ${y}) rotate(${dir > 0 ? -35 : 210})"><path d="M-3 -4 L 0 -36 L 3 -4 Z" fill="url(#${u}m)" ${S}/><rect x="-8" y="-5" width="16" height="5" rx="2" fill="#2b2b3b"/><rect x="-2.5" y="0" width="5" height="10" rx="2" fill="#3b2a1a"/></g>`;
      case 'staff': return `<g transform="translate(${x} ${y})"><rect x="-3.5" y="-82" width="7" height="104" rx="3" fill="#8a5a2b" ${S}/><circle class="orb" cx="0" cy="-88" r="11" fill="#6ff0ff" ${S}/><circle cx="-3" cy="-91" r="3.5" fill="#fff"/></g>`;
      case 'wand': return `<g transform="translate(${x} ${y}) rotate(-25)"><rect x="-2.5" y="-40" width="5" height="44" rx="2" fill="#2b1d3a" ${S}/><path class="orb" d="M0 -58 L 4 -48 L 14 -46 L 6 -40 L 8 -30 L 0 -35 L -8 -30 L -6 -40 L -14 -46 L -4 -48 Z" fill="#ffe14d" ${S}/></g>`;
      case 'book': return `<g transform="translate(${x + 4} ${y - 4}) rotate(-8)"><path d="M-20 -14 L 0 -10 L 20 -14 L 20 12 L 0 16 L -20 12 Z" fill="#7b2ff7" ${S}/><path d="M-17 -11 L -1 -7 L -1 12 L -17 9 Z M17 -11 L 1 -7 L 1 12 L 17 9 Z" fill="#fff7e0"/><path d="M-13 -3 h 8 M-13 2 h 8 M5 -3 h 8 M5 2 h 8" stroke="#888" stroke-width="1.5"/></g>`;
      case 'guitar': return `<g transform="translate(${x - 8} ${y + 6}) rotate(-35)"><rect x="-3.5" y="-62" width="7" height="50" fill="#5a3416" ${S}/><rect x="-6" y="-72" width="12" height="12" rx="2" fill="#2b1d3a" ${S}/><path d="M0 -14 C -24 -16 -26 6 -14 10 C -24 22 -12 36 0 32 C 12 36 24 22 14 10 C 26 6 24 -16 0 -14 Z" fill="#ff3d3d" ${S}/><circle cx="0" cy="12" r="5" fill="#1a1020"/></g>`;
      case 'mic': return `<g transform="translate(${x} ${y}) rotate(-20)"><rect x="-3" y="-26" width="6" height="30" rx="2" fill="#2b2b3b" ${S}/><circle cx="0" cy="-32" r="9" fill="url(#${u}m)" ${S}/></g>`;
      case 'flask': return `<g transform="translate(${x + 2} ${y - 6})"><path d="M-5 -20 h 10 v 10 L 16 12 Q 18 20 10 20 H -10 Q -18 20 -16 12 L -5 -10 Z" fill="#c9ffe8" ${S} opacity=".95"/><path d="M-12 6 H 12 L 15 13 Q 15 18 10 18 H -10 Q -15 18 -15 13 Z" fill="#30e09a"/><circle cx="-3" cy="10" r="2.5" fill="#fff"/></g>`;
      case 'hammer': return `<g transform="translate(${x} ${y}) rotate(-20)"><rect x="-3.5" y="-56" width="7" height="72" rx="3" fill="#7a4a24" ${S}/><rect x="-20" y="-72" width="40" height="22" rx="4" fill="url(#${u}m)" ${S}/></g>`;
      case 'trident': return `<g transform="translate(${x} ${y}) rotate(-10)"><rect x="-3" y="-70" width="6" height="92" rx="3" fill="#ffc233" ${S}/><path d="M-16 -66 L -16 -86 L -10 -76 L -6 -70 L 6 -70 L 10 -76 L 16 -86 L 16 -66 Q 0 -60 -16 -66 Z M -3 -70 L 0 -96 L 3 -70 Z" fill="#ffc233" ${S}/></g>`;
      case 'claw': return `<g transform="translate(${x + dir * 6} ${y}) scale(${dir} 1)"><path d="M-6 6 Q 10 16 22 2 Q 30 -14 18 -24 Q 20 -10 8 -8 Q 14 -20 4 -26 Q -12 -18 -6 6 Z" fill="#ff6b3d" ${S}/></g>`;
      case 'lightning': return `<g transform="translate(${x} ${y - 10})"><path class="orb" d="M4 -46 L -14 -8 L -2 -8 L -8 24 L 16 -16 L 4 -16 L 12 -46 Z" fill="#ffe14d" ${S}/></g>`;
      default: return '';
    }
  }


  /* ---------- V12 : ANATOMIES DES FORMES 6 ET 7 ----------
     À la forme 6 (niveau 100) le Zob quitte la silhouette de base : sa lignée lui donne un tout nouveau corps.
     La forme 7 (niveau 200) pousse cette anatomie à son aboutissement. Toujours une bite : gland pour tête, tige, bourses. */
  G.archSVG = function (lk, opt = {}) {
    const u = 'zq' + (++UID) + '_', ult = lk.tier >= 7, A = lk.mut || 'dragon';
    let h = lk.h, s = lk.s, l = lk.l; if (lk.shiny) { h = 46; s = 95; l = 58; }
    const body = hsl(h, s, l), dark = hsl(h, s, l - 20), deep = hsl(h, s, Math.max(10, l - 32)), light = hsl(h, s - 5, l + 16);
    const gl = hsl(h + 8, s + 8, l + 6), glD = hsl(h + 8, s + 5, l - 14), glL = hsl(h + 8, s, l + 22);
    const OL = hsl(h, 48, 22), E = ELC[lk.el] || ELC.COSMIQUE, acc = hsl(h + 140, 90, 66), acc2 = hsl(h + 170, 95, 78);
    const hk = lk.sid12 ? (G.hash(lk.sid12 + 'v12') >>> 0) : (G.hash ? (G.hash(String(lk.h) + A) >>> 0) : 7), V = hk % 3;   // variante propre au Zob
    const P = (d, f, w = 3, extra = '') => `<path d="${d}" fill="${f}" stroke="${OL}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
    const E2 = (cx, cy, rx, ry, f, w = 3, extra = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${OL}" stroke-width="${w}" ${extra}/>`;
    const defs = `<defs><radialGradient id="${u}b" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="${light}"/><stop offset=".55" stop-color="${body}"/><stop offset="1" stop-color="${dark}"/></radialGradient>
      <radialGradient id="${u}g" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="${glL}"/><stop offset=".55" stop-color="${gl}"/><stop offset="1" stop-color="${glD}"/></radialGradient>
      <linearGradient id="${u}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${E[2]}"/><stop offset=".6" stop-color="${E[0]}"/><stop offset="1" stop-color="${E[1]}"/></linearGradient>
      <radialGradient id="${u}a" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${E[0]}" stop-opacity=".7"/><stop offset="1" stop-color="${E[1]}" stop-opacity="0"/></radialGradient>
      <radialGradient id="${u}c" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="${E[0]}"/><stop offset="1" stop-color="${E[1]}"/></radialGradient></defs>`;
    const B = `url(#${u}b)`, GL = `url(#${u}g)`, WG = `url(#${u}w)`, CORE = `url(#${u}c)`;
    // gland-tête : forme de gland, sillon, reflet, yeux et bouche du Zob
    const head = (cx, cy, rx, ry, rot = 0, opts = {}) => {
      const eY = cy + 1, eR = Math.max(6, rx * 0.22);
      let o = `<g transform="rotate(${rot} ${cx} ${cy})">`;
      o += P(`M${cx - rx} ${cy + ry * 0.55} Q ${cx - rx * 1.08} ${cy - ry * 1.1} ${cx} ${cy - ry * 1.12} Q ${cx + rx * 1.08} ${cy - ry * 1.1} ${cx + rx} ${cy + ry * 0.55} Q ${cx} ${cy + ry * 0.95} ${cx - rx} ${cy + ry * 0.55} Z`, GL, 3.2);
      o += `<path d="M${cx - rx * 0.92} ${cy + ry * 0.5} Q ${cx} ${cy + ry * 0.92} ${cx + rx * 0.92} ${cy + ry * 0.5}" stroke="${glD}" stroke-width="4" fill="none" opacity=".7"/>`;
      o += `<path d="M${cx} ${cy - ry * 1.08} v 7" stroke="${OL}" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>`;
      o += `<ellipse cx="${cx - rx * 0.45}" cy="${cy - ry * 0.55}" rx="${rx * 0.22}" ry="${ry * 0.15}" fill="#fff" opacity=".6" transform="rotate(-25 ${cx - rx * 0.45} ${cy - ry * 0.55})"/>`;
      if (!opt.silhouette) {
        o += `<ellipse cx="${cx - rx * 0.62}" cy="${eY + 11}" rx="6" ry="4" fill="#ff5f8f" opacity=".4"/><ellipse cx="${cx + rx * 0.62}" cy="${eY + 11}" rx="6" ry="4" fill="#ff5f8f" opacity=".4"/>`;
        o += eyes(lk.eyes || 'round', cx, eY, rx * 0.4, eR, OL, u, gl, lk.brow, h);
        o += mouth(opts.mouth || lk.mouth || 'smile', cx, cy + ry * 0.55, OL, rx);
        if (ult) o += `<g class="glow10">${[-1, 1].map(sd => `<circle cx="${cx + sd * rx * 0.4}" cy="${eY}" r="${eR + 5}" fill="${acc2}" opacity=".3"/>`).join('')}</g>`;
      }
      return o + '</g>';
    };
    const marks = (pts) => pts.map(([x, y, r = 0]) => `<path d="M${x - 7} ${y} q 7 -9 14 -3 q -5 2 -7 9 q -3 -4 -7 -6 z" fill="${acc}" opacity=".9" transform="rotate(${r} ${x} ${y})"/>`).join('');
    const balls = (x1, x2, y, r) => E2(x1, y, r, r * 0.92, B) + E2(x2, y + 2, r * 0.95, r * 0.88, B) + `<path d="M${(x1 + x2) / 2} ${y - r * 0.6} q 3 ${r * 0.7} 0 ${r * 1.3}" stroke="${dark}" stroke-width="2.4" fill="none" opacity=".5"/>`;
    const claw = (x, y, sd = 1) => [-1, 0, 1].map(i => P(`M${x + i * 6 - 3} ${y} l ${sd * 2 + i} 9 l 3 -9 z`, '#fff8e6', 2)).join('');
    let back = '', mid = '', front = '';
    back += `<ellipse cx="120" cy="264" rx="${ult ? 92 : 78}" ry="10" fill="rgba(0,0,0,.3)"/>`;
    back += `<circle class="aura" cx="120" cy="140" r="${ult ? 132 : 112}" fill="url(#${u}a)"/>`;
    if (ult) back += `<g class="rays10">${Array.from({ length: 14 }, (_, i) => { const a = i * 360 / 14, r1 = a * Math.PI / 180, r2 = (a + 7) * Math.PI / 180; return `<path d="M120 140 L ${120 + 170 * Math.cos(r1)} ${140 + 170 * Math.sin(r1)} L ${120 + 170 * Math.cos(r2)} ${140 + 170 * Math.sin(r2)} Z" fill="${E[0]}" opacity=".16"/>`; }).join('')}</g>`;

    if (A === 'dragon') {
      // ---- DRAGON : cou-tige serpentin, gland-tête à cornes, grandes ailes, queue en fer de lance
      const wing = (sd, k, y0, col) => { const x0 = 120 + sd * 8; return P(`M${x0} ${y0} C ${x0 + sd * 40 * k} ${y0 - 70 * k} ${x0 + sd * 95 * k} ${y0 - 95 * k} ${x0 + sd * 112 * k} ${y0 - 60 * k} L ${x0 + sd * 88 * k} ${y0 - 38 * k} L ${x0 + sd * 100 * k} ${y0 - 12 * k} L ${x0 + sd * 74 * k} ${y0 - 6 * k} L ${x0 + sd * 80 * k} ${y0 + 20 * k} L ${x0 + sd * 52 * k} ${y0 + 14 * k} L ${x0 + sd * 46 * k} ${y0 + 36 * k} Z`, col, 3) + `<path d="M${x0} ${y0} L ${x0 + sd * 112 * k} ${y0 - 60 * k} M${x0} ${y0} L ${x0 + sd * 100 * k} ${y0 - 12 * k} M${x0} ${y0} L ${x0 + sd * 80 * k} ${y0 + 20 * k}" stroke="${deep}" stroke-width="2.2" fill="none" opacity=".6"/>`; };
      if (V !== 2 || ult) { if (ult) back += wing(-1, 1.05, 120, WG) + wing(1, 1.05, 120, WG); back += wing(-1, ult ? 0.85 : 0.95, 138, B) + wing(1, ult ? 0.85 : 0.95, 138, B); }
      if (V === 2) back += P('M40 250 C 10 230 20 170 70 168 C 40 190 40 226 76 238 Z', dark, 3) + P('M200 250 C 236 226 222 176 186 172 C 210 196 206 228 170 240 Z', dark, 3);   // anneaux du serpent
      // queue
      back += P(`M100 226 C 50 240 30 210 40 180 C 46 160 30 150 22 156 L 30 170 C 24 200 50 236 100 238 Z`, B, 3) + P(`M22 156 l -14 -16 l 22 -4 l 4 22 z`, acc, 3);
      // corps : bourses = cuisses, tige = cou
      mid += balls(96, 146, 226, 30);
      mid += P(`M100 212 C 90 160 104 120 128 96 C 140 84 150 80 160 82 L 172 104 C 158 108 146 120 140 140 C 134 168 142 196 148 214 Z`, B, 3.2);
      mid += `<path d="M118 200 C 112 168 118 140 136 116" stroke="${light}" stroke-width="7" fill="none" stroke-linecap="round" opacity=".45"/>`;
      mid += Array.from({ length: 5 }, (_, i) => `<path d="M${126 + i * 5} ${196 - i * 22} q 8 -2 14 4" stroke="${deep}" stroke-width="2.4" fill="none" opacity=".55"/>`).join('');   // écailles du ventre
      mid += [0, 1, 2, 3].map(i => P(`M${104 - i * 2} ${190 - i * 26} l -16 -6 l 14 -10 z`, i % 2 ? acc : dark, 2.4)).join('');   // crête dorsale
      // pattes avant à griffes
      mid += P('M108 236 q -8 18 -18 26 h 22 z', B, 3) + claw(98, 258) + P('M150 238 q 6 16 16 24 h -22 z', B, 3) + claw(152, 258);
      // cornes
      mid += [-1, 1].map(sd => P(`M${168 + sd * 18} 66 C ${168 + sd * 34} 50 ${168 + sd * 40} 30 ${168 + sd * 30} ${ult ? 8 : 18} C ${168 + sd * 28} 34 ${168 + sd * 20} 50 ${168 + sd * 8} 60 Z`, '#fff3d6', 2.6)).join('');
      if (V === 1) mid += [[-1, 96, 92], [1, 206, 128]].map(([sd, x, y]) => P(`M${sd < 0 ? 118 : 150} ${sd < 0 ? 140 : 150} C ${sd < 0 ? 100 : 176} ${sd < 0 ? 120 : 146} ${x - sd * 6} ${y + 26} ${x} ${y + 10} L ${x + sd * 14} ${y + 18} C ${x} ${y + 40} ${sd < 0 ? 124 : 160} ${sd < 0 ? 140 : 168} ${sd < 0 ? 130 : 152} ${sd < 0 ? 158 : 176} Z`, B, 3) + head(x, y, 22, 17, sd * 10, { mouth: 'fangs' })).join('');   // hydre : deux têtes de plus
      if (V === 2) mid += [-1, 1].map(sd => `<path d="M${168 + sd * 14} 92 q ${sd * 26} 4 ${sd * 40} 22" stroke="${acc2}" stroke-width="3" fill="none" stroke-linecap="round"/>`).join('');   // moustaches du serpent céleste
      mid += head(168, 78, 34, 26, 12, { mouth: 'fangs' });
      if (ult) mid += `<g class="flame">${[0, 1, 2].map(i => `<path d="M${200 + i * 8} ${98 + i * 4} q 18 -6 26 4 q -12 2 -26 -4 z" fill="${E[0]}" opacity=".8"/>`).join('')}</g>`;
      front += marks([[124, 176, -20], [136, 140, -30], [150, 210, 10]]);
    } else if (A === 'titan') {
      // ---- TITAN : torse-tige massif, épaulières géantes, poings au sol, petit gland casqué
      if (ult && V !== 2) back += P(`M60 110 L 180 110 L 200 250 L 40 250 Z`, V === 1 ? '#2b2b3a' : '#b8223a', 3) + `<path d="M70 120 L 170 120" stroke="#ffd23f" stroke-width="5"/>`;   // cape
      if (ult && V === 2) back += [-1, 1].map(sd => P(`M${120 + sd * 40} 150 l ${sd * 50} 40 l ${sd * -6} 20 l ${sd * -50} -30 z`, '#8a98ab', 3) + `<path class="flame" d="M${120 + sd * 92} 206 q ${sd * 14} 10 ${sd * 6} 30 q ${sd * -8} -12 ${sd * -6} -30 z" fill="#4ff3ff"/>`).join('');   // mécha : réacteurs
      mid += balls(92, 148, 232, 26);
      mid += P('M80 238 v 24 h 30 v -26 z', dark, 3) + P('M130 236 v 26 h 30 v -24 z', dark, 3);   // jambes
      mid += P('M70 120 Q 66 220 92 236 L 148 236 Q 174 220 170 120 Q 120 104 70 120 Z', B, 3.4);   // torse
      mid += P('M86 150 h 68 l -6 52 q -28 12 -56 0 z', '#e6ecf4', 3) + `<circle cx="120" cy="176" r="${ult ? 13 : 10}" fill="${CORE}" stroke="${OL}" stroke-width="2.6" class="glow10"/>`;   // plastron + cœur
      // bras et poings
      mid += [-1, 1].map(sd => P(`M${120 + sd * 50} 128 C ${120 + sd * 86} 150 ${120 + sd * 92} 196 ${120 + sd * 84} 228 L ${120 + sd * 62} 226 C ${120 + sd * 66} 196 ${120 + sd * 60} 160 ${120 + sd * 44} 146 Z`, B, 3) + E2(120 + sd * 74, 236, 20, 17, B, 3.2) + `<path d="M${120 + sd * 64} 230 h ${sd * 20} M${120 + sd * 64} 238 h ${sd * 20}" stroke="${dark}" stroke-width="2.4"/>`).join('');
      // épaulières à pointes
      mid += [-1, 1].map(sd => P(`M${120 + sd * 30} 126 Q ${120 + sd * 64} ${ult ? 76 : 86} ${120 + sd * 92} 128 Z`, '#e6ecf4', 3.2) + [0, 1, 2].slice(0, ult ? 3 : 2).map(i => P(`M${120 + sd * (52 + i * 14)} ${112 - i * 2} l ${sd * 4} ${-16 - (ult ? 8 : 0)} l ${sd * 8} ${16}`, '#cfd8e4', 2.4)).join('')).join('');
      mid += head(120, 92, 26, 22, 0, { mouth: 'flat' });
      if (V === 0) mid += P('M90 86 Q 120 52 150 86 L 146 76 Q 120 60 94 76 Z', '#cfd8e4', 3) + `<path d="M120 58 v -${ult ? 22 : 12}" stroke="#ff4d5e" stroke-width="7" stroke-linecap="round"/>`;   // chevalier : casque + plumet
      else if (V === 1) mid += P('M88 84 Q 120 56 152 84 L 150 72 Q 120 52 90 72 Z', '#2b2b3a', 3) + P(`M104 64 C 84 40 76 ${ult ? 10 : 24} 96 ${ult ? 0 : 14} C 96 34 106 50 116 60 Z M136 64 C 156 40 164 ${ult ? 10 : 24} 144 ${ult ? 0 : 14} C 144 34 134 50 124 60 Z`, '#ffd23f', 2.6);   // samouraï : kabuto à cornes d'or
      else mid += `<rect x="96" y="84" width="48" height="10" rx="5" fill="#4ff3ff" stroke="${OL}" stroke-width="2.4" class="glow10"/>` + P('M120 66 V 40', 'none', 3) + `<circle cx="120" cy="${ult ? 32 : 38}" r="5" fill="#ff4d5e" stroke="${OL}" stroke-width="2"/>` + [92, 148].map(x => `<circle cx="${x}" cy="130" r="3" fill="#e6ecf4" stroke="${OL}" stroke-width="1.6"/>`).join('');   // mécha : visière et antenne
      if (ult) mid += `<g class="orb10">${[[34, 70], [206, 70], [28, 160], [212, 160]].map(([x, y]) => P(`M${x} ${y - 9} l 9 6 l -3 11 l -12 0 l -3 -11 z`, '#a7b4c6', 2)).join('')}</g>`;
      front += marks([[96, 140, 0], [146, 140, 0], [104, 214, -10]]);
    } else if (A === 'seraph') {
      // ---- SÉRAPHIN : corps-tige élancé en robe, flotte, 2 (puis 3) paires d'ailes, auréoles, bourses en orbes lumineux
      const feather = (sd, k, y0, rot, col) => `<g transform="rotate(${sd * rot} 120 ${y0})">${P(`M${120 + sd * 14} ${y0} C ${120 + sd * 60 * k} ${y0 - 50 * k} ${120 + sd * 110 * k} ${y0 - 40 * k} ${120 + sd * 118 * k} ${y0 - 10 * k} C ${120 + sd * 96 * k} ${y0 - 4 * k} ${120 + sd * 104 * k} ${y0 + 12 * k} ${120 + sd * 84 * k} ${y0 + 14 * k} C ${120 + sd * 70 * k} ${y0 + 30 * k} ${120 + sd * 40 * k} ${y0 + 26 * k} ${120 + sd * 14} ${y0 + 12} Z`, col, 2.6)}${[0.4, 0.6, 0.8].map(t => `<path d="M${120 + sd * 20} ${y0 + 4} L ${120 + sd * 118 * k * t + sd * 10} ${y0 - 30 * k * t}" stroke="${E[1]}" stroke-width="1.6" opacity=".35"/>`).join('')}</g>`;
      const pairs = ult ? [[1.05, 112, 18, '#ffffff'], [0.95, 140, -4, WG], [0.8, 166, -22, '#ffffff']] : [[1, 118, 12, '#ffffff'], [0.82, 150, -14, WG]];
      const bfly = (sd, k, y0, col) => P(`M${120 + sd * 12} ${y0} C ${120 + sd * 70 * k} ${y0 - 90 * k} ${120 + sd * 120 * k} ${y0 - 40 * k} ${120 + sd * 100 * k} ${y0 + 6} C ${120 + sd * 120 * k} ${y0 + 40 * k} ${120 + sd * 70 * k} ${y0 + 70 * k} ${120 + sd * 12} ${y0 + 14} Z`, col, 2.8) + [[60, -30, 9], [84, 6, 7], [58, 34, 6]].map(([dx, dy, r]) => `<circle cx="${120 + sd * dx * k}" cy="${y0 + dy * k}" r="${r * k}" fill="${acc2}" stroke="${OL}" stroke-width="2"/>`).join('');
      if (V === 0) pairs.forEach(([k, y, r, c]) => { back += feather(-1, k, y, r, c) + feather(1, k, y, r, c); });
      else if (V === 1) { back += bfly(-1, ult ? 1.05 : 0.9, 140, WG) + bfly(1, ult ? 1.05 : 0.9, 140, WG); if (ult) back += bfly(-1, 0.6, 186, B) + bfly(1, 0.6, 186, B); }
      else { back += `<circle cx="120" cy="96" r="${ult ? 92 : 76}" fill="${E[2]}" stroke="#ffd23f" stroke-width="5"/>` + Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8; return `<path d="M${120 + Math.cos(a) * (ult ? 96 : 80)} ${96 + Math.sin(a) * (ult ? 96 : 80)} L ${120 + Math.cos(a) * (ult ? 122 : 100)} ${96 + Math.sin(a) * (ult ? 122 : 100)}" stroke="#ffd23f" stroke-width="5" stroke-linecap="round"/>`; }).join('') + [-1, 1].map(sd => `<path d="M${120 + sd * 20} 130 q ${sd * 60} 40 ${sd * 30} 110" stroke="${acc}" stroke-width="8" fill="none" stroke-linecap="round" opacity=".85"/>`).join(''); }
      if (ult) back += `<circle cx="120" cy="70" r="70" fill="none" stroke="#ffe066" stroke-width="4" stroke-dasharray="4 8" class="spin10"/>`;
      mid += P('M98 96 Q 92 180 72 242 Q 120 256 168 242 Q 148 180 142 96 Z', B, 3.2);   // robe-tige
      mid += `<path d="M84 230 q 12 -10 24 0 q 12 10 24 0 q 12 -10 24 0" stroke="${light}" stroke-width="3" fill="none" opacity=".7"/><path d="M120 104 V 236" stroke="#ffe066" stroke-width="4" opacity=".8"/>`;
      mid += [-1, 1].map(sd => `<circle class="orb10" cx="${120 + sd * 26}" cy="256" r="${ult ? 13 : 11}" fill="${CORE}" stroke="${OL}" stroke-width="2.4"/>`).join('');   // bourses-orbes
      mid += [-1, 1].map(sd => P(`M${120 + sd * 20} 112 C ${120 + sd * 44} 130 ${120 + sd * 50} 150 ${120 + sd * 40} 170 L ${120 + sd * 32} 166 C ${120 + sd * 36} 150 ${120 + sd * 30} 134 ${120 + sd * 14} 124 Z`, B, 2.6)).join('');   // bras
      mid += head(120, 78, 30, 24, 0, { mouth: 'smile' });
      [0, 1].slice(0, ult ? 2 : 1).forEach(i => { mid += `<ellipse cx="120" cy="${38 - i * 14}" rx="${32 - i * 8}" ry="${8 - i * 2}" fill="none" stroke="#ffe066" stroke-width="${5 - i}"/>`; });
      front += marks([[120, 150, 0], [108, 196, 15], [132, 210, -15]]);
    } else if (A === 'bete') {
      // ---- BÊTE : fauve à quatre pattes, corps-tige horizontal, gland-tête à crinière, queue touffue
      back += P('M52 168 C 24 150 18 110 34 92 C 40 112 52 126 66 132 Z', B, 3) + P('M34 92 q -14 -18 2 -30 q 2 14 14 14 q -4 10 -16 16 z', acc, 2.6);   // queue
      mid += [70, 96, 150, 172].map((x, i) => P(`M${x - 11} 186 v 56 q 0 18 ${i < 2 ? -6 : 6} 18 h 22 q -6 -6 -6 -18 v -56 z`, i % 2 ? B : dark, 3) + claw(x, 258)).join('');   // pattes
      mid += P('M52 150 C 52 116 100 112 140 118 C 176 122 196 132 196 160 C 196 192 160 200 120 198 C 80 196 52 186 52 150 Z', B, 3.4);   // corps-tige
      mid += `<path d="M70 140 C 100 128 150 128 184 146" stroke="${light}" stroke-width="7" fill="none" stroke-linecap="round" opacity=".45"/>`;
      mid += [0, 1, 2, 3, 4].map(i => P(`M${78 + i * 22} 124 l 8 ${-12 - (ult ? 8 : 0)} l 8 12 z`, i % 2 ? acc : dark, 2.4)).join('');   // dos hérissé
      mid += balls(66, 92, 196, 15);
      // crinière
      const n = ult ? 16 : 12, R = ult ? 62 : 52;
      if (V === 0) mid += P(Array.from({ length: n }, (_, i) => { const a = Math.PI * 2 * i / n, rr = R + (i % 2 ? 14 : 0); return `${i ? 'L' : 'M'}${(184 + Math.cos(a) * rr).toFixed(1)} ${(104 + Math.sin(a) * rr * 0.9).toFixed(1)}`; }).join(' ') + ' Z', ult ? WG : dark, 3);   // lion : crinière
      else if (V === 1) mid += [-1, 1].map(sd => P(`M${184 + sd * 24} 90 C ${184 + sd * 64} 84 ${184 + sd * 70} ${ult ? 40 : 52} ${184 + sd * 52} ${ult ? 24 : 40} C ${184 + sd * 54} 60 ${184 + sd * 40} 76 ${184 + sd * 18} 80 Z`, '#fff3d6', 2.8)).join('');   // taureau : grandes cornes
      else mid += [-1, 1].map(sd => P(`M${184 + sd * 14} 82 l ${sd * 14} ${ult ? -44 : -34} l ${sd * 10} 40 z`, dark, 2.8)).join('') + [0, 1, 2, 3, 4, 5].map(i => P(`M${60 + i * 22} 128 l 10 ${-16 - i % 2 * 6} l 8 14 z`, dark, 2.4)).join('');   // loup : oreilles pointues, échine hérissée
      mid += head(184, 104, 32, 26, 0, { mouth: 'fangs' });
      if (V === 1) mid += `<circle cx="184" cy="128" r="8" fill="none" stroke="#ffd23f" stroke-width="3.5"/>`;   // anneau de nez du taureau
      if (ult) mid += [-1, 1].map(sd => P(`M${184 + sd * 20} 76 l ${sd * 10} -24 l ${sd * -2} 26 z`, '#fff3d6', 2.4)).join('');
      front += marks([[100, 160, 0], [140, 150, 0], [168, 176, 20]]);
    } else if (A === 'kraken') {
      // ---- KRAKEN : énorme gland-dôme, tentacules en couronne, bourses-perles, flaque d'encre
      back += `<ellipse cx="120" cy="256" rx="${ult ? 110 : 96}" ry="14" fill="${deep}" opacity=".55"/>`;
      const nT = V === 1 ? 0 : ult ? 10 : 8;
      if (V === 1) for (let i = 0; i < (ult ? 9 : 7); i++) { const x = 78 + i * (84 / (ult ? 8 : 6)); back += `<path d="M${x} 170 q ${i % 2 ? 12 : -12} 30 0 50 q ${i % 2 ? -12 : 12} 22 ${i % 2 ? 6 : -6} 40" stroke="${i % 2 ? acc : light}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/>`; }   // méduse : filaments
      for (let i = 0; i < nT; i++) { const t = i / (nT - 1), sd = t < 0.5 ? -1 : 1, x0 = 80 + t * 80, L = 60 + Math.abs(t - 0.5) * 80, ex = x0 + sd * L, curl = (i % 2 ? 1 : -1) * 16; back += P(`M${x0 - 8} 190 C ${x0} 230 ${ex - sd * 20} ${250 + curl * 0.3} ${ex} ${236 + curl} q ${sd * 10} -8 ${sd * 4} -20 q ${-sd * 2} 18 ${-sd * 14} 24 C ${ex - sd * 30} ${252} ${x0 + 16} 236 ${x0 + 8} 190 Z`, i % 2 ? B : dark, 2.8) + [0.3, 0.55, 0.8].map(k => `<circle cx="${x0 + (ex - x0) * k}" cy="${206 + 36 * k}" r="3" fill="${light}" opacity=".8"/>`).join(''); }
      mid += [-1, 1].map(sd => `<circle class="orb10" cx="${120 + sd * 22}" cy="214" r="13" fill="#f6f1ff" stroke="${OL}" stroke-width="2.6"/><circle cx="${120 + sd * 22 - 4}" cy="210" r="4" fill="#fff"/>`).join('');   // perles
      mid += P('M88 200 Q 84 160 96 140 L 144 140 Q 156 160 152 200 Q 120 214 88 200 Z', B, 3.2);   // tige-cou
      mid += [-1, 1].map(sd => P(`M${120 + sd * 46} 98 q ${sd * 34} -10 ${sd * 40} -38 q ${-sd * 18} 10 ${-sd * 30} 30 z`, acc, 2.6)).join('');   // nageoires
      if (V === 1) mid += `<ellipse cx="120" cy="104" rx="${ult ? 70 : 62}" ry="${ult ? 62 : 54}" fill="${E[2]}" opacity=".35" stroke="${OL}" stroke-width="2.4"/>`;   // cloche translucide
      if (V === 2) mid += P(`M84 74 L 120 ${ult ? 0 : 14} L 156 74 Z`, B, 3) + [-1, 1].map(sd => P(`M${120 + sd * 20} 34 l ${sd * 30} 4 l ${sd * -20} 20 z`, acc, 2.4)).join('');   // calmar : manteau en pointe
      mid += head(120, 104, ult ? 52 : 46, ult ? 42 : 38, 0, { mouth: 'o' });
      if (ult) mid += `<g class="orb10">${[[44, 60], [196, 54], [30, 120], [212, 118]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/>`).join('')}</g>` + P('M96 60 l 8 -18 l 8 14 l 8 -20 l 8 20 l 8 -14 l 8 18 z', '#ffd23f', 2.4);
      front += marks([[104, 176, 0], [138, 182, 0]]);
    } else {
      // ---- GOLEM : construction de cristal à facettes, cœur lumineux, rochers-bourses, éclats flottants
      const C2 = acc2, C1 = E[0];
      back += [[-1, 0], [1, 0], [-1, 1], [1, 1]].slice(0, ult ? 4 : 2).map(([sd, i]) => P(`M${120 + sd * (36 + i * 16)} ${150 - i * 30} l ${sd * 34} ${-50 - i * 10} l ${sd * 4} 58 z`, i ? C1 : C2, 2.6)).join('');   // éclats du dos
      mid += P('M76 236 l 10 -28 l 28 -6 l 8 30 l -14 14 h -24 z', dark, 3) + P('M126 238 l 6 -30 l 30 2 l 10 26 l -18 18 h -22 z', dark, 3);   // rochers-bourses
      mid += P('M84 214 L 76 150 L 96 104 L 144 104 L 164 150 L 156 214 Z', B, 3.4);   // tige à facettes
      mid += `<path d="M96 104 L 112 150 L 84 214 M144 104 L 128 150 L 156 214 M112 150 H 128" stroke="${deep}" stroke-width="2.4" fill="none" opacity=".55"/>`;
      mid += P(`M110 150 l 10 -16 l 10 16 l -10 16 z`, CORE, 2.6, 'class="glow10"');   // cœur
      mid += [-1, 1].map(sd => P(`M${120 + sd * 40} 118 l ${sd * 30} 10 l ${sd * 6} 40 l ${sd * -8} 30 l ${sd * -20} 0 l ${sd * -4} -30 z`, B, 3) + P(`M${120 + sd * 54} 198 l ${sd * 16} 0 l ${sd * 6} 16 l ${sd * -12} 12 l ${sd * -14} -8 z`, C2, 2.6)).join('');   // bras-rochers + poings de cristal
      mid += [-1, 1].map(sd => P(`M${120 + sd * 26} 106 l ${sd * 8} ${-20 - (ult ? 10 : 0)} l ${sd * 10} 18 z`, C2, 2.4)).join('');
      if (V === 1) mid += `<path d="M90 120 l 14 30 l -10 30 M150 116 l -16 34 l 12 34 M120 186 l -6 20" stroke="#ff9a3c" stroke-width="4" fill="none" stroke-linecap="round" class="glow10"/>`;   // lave : fissures incandescentes
      if (V === 2) mid += head(120, 196, 20, 16, 0, { mouth: 'flat' }) + head(120, 150, 22, 17, 0, { mouth: 'o' });   // totem : visages empilés
      mid += head(120, 82, 30, 24, 0, { mouth: 'flat' });
      mid += P('M96 66 l 24 -16 l 24 16', 'none', 2.6) + `<path d="M98 74 l 22 -12 l 22 12" stroke="${C2}" stroke-width="3" fill="none"/>`;
      if (ult) back += `<g class="orb10">${[[30, 90], [210, 80], [40, 200], [204, 196], [120, 16]].map(([x, y]) => P(`M${x} ${y - 10} l 7 10 l -7 10 l -7 -10 z`, C2, 2)).join('')}</g>`;
      front += marks([[100, 184, 0], [140, 180, 0]]);
    }
    const EL = { CHAUD: (x, y) => `<path class="flame" d="M${x} ${y + 10} q -12 -8 -4 -24 q 2 10 8 8 q -2 -12 8 -20 q 2 18 4 24 q 4 8 -16 12 z" fill="${E[0]}" stroke="${E[1]}" stroke-width="1.6"/>`,
      FROID: (x, y) => `<path d="M${x} ${y - 12} l 4 10 l -4 14 l -4 -14 z M${x - 10} ${y} l 20 0" fill="#e6fbff" stroke="#6fc8ff" stroke-width="2"/>`,
      POILU: (x, y) => `<path d="M${x - 10} ${y + 8} q 4 -20 20 -18 q -4 18 -20 18 z" fill="#8fe06a" stroke="#2f8a3a" stroke-width="1.8"/>`,
      GLUANT: (x, y) => `<path d="M${x - 9} ${y + 6} l 4 -12 l 10 -2 l 6 10 l -6 8 z" fill="#c98a5a" stroke="#6a3a1a" stroke-width="1.8"/>`,
      COSMIQUE: (x, y) => `<circle cx="${x}" cy="${y}" r="6" fill="#fff6c2" stroke="#b08aff" stroke-width="2"/><ellipse cx="${x}" cy="${y}" rx="12" ry="3.5" fill="none" stroke="#b08aff" stroke-width="1.6"/>` };
    const elf = EL[lk.el] || EL.COSMIQUE;
    front += `<g class="orb10">${[[18, 110], [222, 96], [30, 214], [212, 208]].slice(0, ult ? 4 : 2).map(([x, y]) => elf(x, y)).join('')}</g>`;
    if (ult) front += [[34, 54], [206, 46], [20, 150], [222, 140], [120, 6]].map(([x, y], i) => `<path class="twinkle" style="animation-delay:${i * 0.35}s" d="M${x} ${y - 9} L ${x + 3} ${y - 3} L ${x + 9} ${y} L ${x + 3} ${y + 3} L ${x} ${y + 9} L ${x - 3} ${y + 3} L ${x - 9} ${y} L ${x - 3} ${y - 3} Z" fill="#fff"/>`).join('');
    const sc = ult ? 1.3 : 1.18, tf = `translate(120 262) scale(${sc}) translate(-120 -262)`;
    return `<svg class="bit arch12 a-${A}${ult ? ' ult' : ''}" viewBox="-10 -20 260 290" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${defs}<g class="bod" transform="${tf}"><g class="squash" style="animation-duration:2.4s">${back}${mid}${front}</g></g></svg>`;
  };

  /* V12 : cache de rendu — le dessin d'un Zob est long à générer ; on le garde et on renouvelle seulement ses
     identifiants internes (dégradés, découpes) à chaque affichage pour éviter les collisions dans la page. */
  const SVG_CACHE = new Map();
  G.svgCacheStats = { hit: 0, miss: 0 };
  const freshIds = (svg) => { const map = {}; return svg.replace(/zq\d+_/g, (m) => map[m] || (map[m] = 'zq' + (++UID) + '_')); };
  G.speciesSVG = function (sid, stage, opt = {}) {
    const ce = G.S && G.S.coll && G.S.coll[sid];
    let key = null;
    try { key = JSON.stringify([sid, stage, opt, ce ? [ce.stage, ce.evo, ce.items, ce.cos, ce.asc, ce.sf, ce.shiny] : 0, G.S && G.S.inv && ce && ce.items ? Object.values(ce.items).map(iid => { const it = G.S.inv.find(i => i.iid === iid); return it ? it.id + (it.lv || 0) : ''; }) : 0]); } catch (e) { key = null; }
    if (key && SVG_CACHE.has(key)) { G.svgCacheStats.hit++; return freshIds(SVG_CACHE.get(key)); }
    const out = speciesSVG0(sid, stage, opt);
    if (key) { if (SVG_CACHE.size > 400) SVG_CACHE.clear(); SVG_CACHE.set(key, out); G.svgCacheStats.miss++; }
    return out;
  };
  G.svgCacheClear = () => SVG_CACHE.clear();
  function speciesSVG0(sid, stage, opt = {}) {
    const sp = G.SPECIES[sid];
    let lk = G.lookFor(sid, stage, opt.shiny, opt.boss);
    // skin de base neutre : aucun objet porté par défaut (les boss gardent leur tenue)
    if (!opt.boss && G.neutralLook) lk = G.neutralLook(lk);
    const ce = !opt.boss && !opt.silhouette && G.S && G.S.coll && G.S.coll[sid];
    if (ce && opt.plain !== true && opt.gear === undefined && G.gearLook) opt = Object.assign({}, opt, { gear: G.gearLook(ce) });
    if (ce && opt.plain !== true) {
      if (stage === ce.stage) {
        const ev = opt.evo || ce.evo || 1;
        // (V11 : la taille suit la forme dans formLook ; plus d'agrandissement supplémentaire ici)
        lk.ex = (lk.ex || []).slice();
        if (ev >= 4 && !lk.ex.includes('aura')) lk.ex.push('aura');
        if (ev >= 5 && !lk.ex.includes('stars')) lk.ex.push('stars');
        if (ev >= 2) lk.stageMark = ev;
        if (ce.sf && G.SECRET_FORMS[sid] && opt.sf !== false) Object.assign(lk, G.SECRET_FORMS[sid].lk);
      }
      if (opt.asc === undefined) opt = Object.assign({}, opt, { asc: ce.asc || 0 });
    }
    if (opt.cos === undefined && !opt.boss && !opt.silhouette && G.S && G.S.coll[sid]) opt = Object.assign({}, opt, { cos: G.S.coll[sid].cos });
    if (opt.cos) { if (opt.cos.hat && !(opt.gear && opt.gear.tete)) lk.hat = opt.cos.hat; if (opt.cos.dye !== undefined && opt.cos.dye !== null && !lk.shiny) { lk.h = (lk.h + opt.cos.dye) % 360; if (lk.s < 30) lk.s = 60; } }
    // V13 : chaque Zob a sa propre lignée dessinée à la main pour ses 7 formes
    if (G.Z13 && G.Z13[sid] && !opt.boss && G.zob13SVG) return G.zob13SVG(sid, stage, lk, opt);
    // V12 : formes 6 et 7 → anatomie propre à la lignée
    if (lk.tier >= 6 && lk.mut && !opt.silhouette && !opt.boss) return G.archSVG(lk, opt);
    return G.creatureSVG(lk, Object.assign({ rar: sp && !opt.boss ? sp.r : null }, opt));
  }

  /* ---------- Décors de biome ---------- */
  G.biomeBG = function (bi) {
    const b = G.BIOMES[bi] || G.BIOMES[0];
    let deco = '';
    const r = G.seeded(bi * 777 + 3);
    if (b.deco === 'bubbles') {
      for (let i = 0; i < 18; i++) deco += `<circle class="floaty" style="animation-delay:${(r() * 6).toFixed(2)}s;animation-duration:${(6 + r() * 6).toFixed(1)}s" cx="${r() * 100}%" cy="${30 + r() * 70}%" r="${4 + r() * 22}" fill="rgba(200,240,255,.12)" stroke="rgba(220,250,255,.35)" stroke-width="2"/>`;
      deco += `<g opacity=".07">${[8, 38, 68].map(x => `<rect x="${x}%" y="80%" width="24%" height="22%" rx="14" fill="#fff"/><circle cx="${x + 12}%" cy="90%" r="34" fill="none" stroke="#5a3a8f" stroke-width="10"/>`).join('')}</g>`;
    } else if (b.deco === 'hair') {
      for (let i = 0; i < 26; i++) { const x = r() * 100, hgt = 30 + r() * 60; deco += `<path class="sway" style="animation-delay:${(r() * 4).toFixed(2)}s" d="M${x * 10} 1000 C ${x * 10 + 40} ${1000 - hgt * 4} ${x * 10 - 60} ${1000 - hgt * 7} ${x * 10 + 20} ${1000 - hgt * 10}" stroke="rgba(20,60,20,.55)" stroke-width="${6 + r() * 10}" fill="none" stroke-linecap="round"/>`; }
      return wrapBG(b, `<svg class="bgdeco" viewBox="0 0 1000 1000" preserveAspectRatio="none">${deco}</svg>`);
    } else if (b.deco === 'cave') {
      for (let i = 0; i < 14; i++) { const x = i * 7.5 + r() * 4, hh = 8 + r() * 20; deco += `<path d="M${x * 10} 0 L ${x * 10 + 35} 0 L ${x * 10 + 17} ${hh * 10} Z" fill="rgba(30,10,40,.6)"/>`; }
      for (let i = 0; i < 10; i++) deco += `<circle class="floaty" style="animation-delay:${(r() * 5).toFixed(2)}s" cx="${r() * 1000}" cy="${300 + r() * 600}" r="${3 + r() * 5}" fill="rgba(255,150,220,.55)"/>`;
      return wrapBG(b, `<svg class="bgdeco" viewBox="0 0 1000 1000" preserveAspectRatio="none">${deco}</svg>`);
    } else if (b.deco === 'lava') {
      deco += `<path d="M0 1000 L 0 820 Q 150 760 300 830 T 600 810 T 1000 800 L 1000 1000 Z" fill="rgba(255,120,20,.55)" class="lavawave"/>`;
      for (let i = 0; i < 16; i++) deco += `<circle class="ember" style="animation-delay:${(r() * 4).toFixed(2)}s" cx="${r() * 1000}" cy="${700 + r() * 300}" r="${2 + r() * 4}" fill="#ffcf4a"/>`;
      deco += `<path d="M350 1000 L 500 420 L 650 1000 Z" fill="rgba(40,8,4,.5)"/>`;
      return wrapBG(b, `<svg class="bgdeco" viewBox="0 0 1000 1000" preserveAspectRatio="none">${deco}</svg>`);
    } else if (b.deco === 'stars') {
      for (let i = 0; i < 60; i++) deco += `<circle class="twinkle" style="animation-delay:${(r() * 4).toFixed(2)}s" cx="${r() * 100}%" cy="${r() * 100}%" r="${0.6 + r() * 1.8}" fill="#fff"/>`;
      deco += `<circle cx="78%" cy="22%" r="46" fill="#9a6bff" opacity=".55"/><circle cx="86%" cy="24%" r="46" fill="#7a4bdf" opacity=".55"/><circle cx="14%" cy="70%" r="20" fill="#ff7ac8" opacity=".35"/>`;
    }
    return wrapBG(b, `<svg class="bgdeco" width="100%" height="100%">${deco}</svg>`);
  };
  function wrapBG(b, inner) {
    return `<div class="biome-bg" style="--b1:${b.bg[0]};--b2:${b.bg[1]};--b3:${b.bg[2]};--acc:${b.acc}">${inner}</div>`;
  }

  /* ---------- Particules (canvas) ---------- */
  const FX = { parts: [], running: false, cv: null, cx: null };
  G.fx = FX;
  FX.init = function () {
    FX.cv = G.$('#fxc'); FX.cx = FX.cv.getContext('2d');
    const rs = () => { const d = Math.min(2, window.devicePixelRatio || 1); FX.cv.width = innerWidth * d; FX.cv.height = innerHeight * d; FX.cx.setTransform(d, 0, 0, d, 0, 0); };
    rs(); addEventListener('resize', rs);
  };
  FX.burst = function (x, y, o = {}) {
    const n = Math.ceil((o.n || 14) * (G.S && G.S.settings.fx === 0 ? 0.3 : 1)), col = o.color || '#fff';
    for (let i = 0; i < n; i++) {
      const a = o.angle !== undefined ? o.angle + (Math.random() - 0.5) * (o.spread || 1) : Math.random() * Math.PI * 2;
      const sp = (o.speed || 5) * (0.4 + Math.random() * 0.8);
      FX.parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (o.up || 0), life: 1, decay: 0.015 + Math.random() * 0.02 * (o.fast || 1), size: (o.size || 5) * (0.5 + Math.random()), col: Array.isArray(col) ? G.pick(col) : col, shape: o.shape || 'dot', g: o.gravity !== undefined ? o.gravity : 0.15, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3 });
    }
    FX.run();
  };
  FX.confetti = function (n = 80) {
    const cols = ['#ff4f8b', '#ffd23f', '#3dffd0', '#7a6bff', '#ff8a3d', '#6fd3ff'];
    for (let i = 0; i < n; i++) FX.parts.push({ x: Math.random() * innerWidth, y: -20 - Math.random() * 200, vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 3, life: 1, decay: 0.004, size: 6 + Math.random() * 5, col: G.pick(cols), shape: 'rect', g: 0.04, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4 });
    FX.run();
  };
  FX.ring = function (x, y, col) { FX.parts.push({ x, y, vx: 0, vy: 0, life: 1, decay: 0.04, size: 10, col, shape: 'ring', g: 0, grow: 4 }); FX.run(); };
  FX.run = function () {
    if (FX.running) return; FX.running = true;
    const step = () => {
      const c = FX.cx; c.clearRect(0, 0, innerWidth, innerHeight);
      FX.parts = FX.parts.filter(p => p.life > 0);
      for (const p of FX.parts) {
        p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= 0.985; p.life -= p.decay; p.rot += p.vr || 0;
        if (p.grow) p.size += p.grow;
        c.globalAlpha = Math.max(0, p.life);
        c.fillStyle = p.col; c.strokeStyle = p.col;
        if (p.shape === 'dot') { c.beginPath(); c.arc(p.x, p.y, p.size * p.life + 0.5, 0, 6.283); c.fill(); }
        else if (p.shape === 'rect') { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); c.restore(); }
        else if (p.shape === 'star') { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); star(c, p.size); c.restore(); }
        else if (p.shape === 'plus') { c.save(); c.translate(p.x, p.y); const s = p.size; c.fillRect(-s / 2, -s / 6, s, s / 3); c.fillRect(-s / 6, -s / 2, s / 3, s); c.restore(); }
        else if (p.shape === 'ring') { c.lineWidth = 4 * p.life; c.beginPath(); c.arc(p.x, p.y, p.size, 0, 6.283); c.stroke(); }
        else if (p.shape === 'drop') { c.beginPath(); c.ellipse(p.x, p.y, p.size * 0.5, p.size, Math.atan2(p.vy, p.vx) + 1.57, 0, 6.283); c.fill(); }
      }
      c.globalAlpha = 1;
      if (FX.parts.length) requestAnimationFrame(step); else { FX.running = false; c.clearRect(0, 0, innerWidth, innerHeight); }
    };
    requestAnimationFrame(step);
  };
  function star(c, s) { c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? s * 0.45 : s; const a = i * Math.PI / 5 - Math.PI / 2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); }

  G.floatText = function (x, y, text, cls = '') {
    const el = G.h(`<div class="ftext ${cls}" style="left:${x}px;top:${y}px">${text}</div>`);
    G.$('#ftexts').appendChild(el);
    setTimeout(() => el.remove(), G.BATTLE && !G.BATTLE.over ? 2100 : 1300);
  };
  G.centerOf = function (el) { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * 0.45]; };
  G.shake = function (strong) { const a = G.$('#app'); a.classList.remove('shake', 'shake2'); void a.offsetWidth; a.classList.add(strong ? 'shake2' : 'shake'); };
  G.flash = function (col = '#fff') { const f = G.$('#flash'); f.style.background = col; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); };
  /* V13 : pièces de base partagées avec le moteur de lignées (js/zobs13.js) */
  G.R13 = { hsl, ELC, eyes, mouth, hat2, glasses, weapon2, shoe, accessory, uid: () => 'zq' + (++UID) + '_' };
})(window.G);
